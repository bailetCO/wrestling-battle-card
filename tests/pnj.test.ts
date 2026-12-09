// Les personnages du monde se promènent (src/moteur/pnj.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { creerHasard } from '../src/moteur/hasard';
import { avancerPnj, avancerTour, circuitDe, dansZone, departPnj, departTour, pointDansZone, zonePnj, type EtatPnj, type EtatTour } from '../src/moteur/pnj';
import { bordDe, collisionner, decorDuLieu } from '../src/moteur/monde';
import { toutesIlesCoureur } from '../src/moteur/coureur';
import { LIEUX } from '../src/monde/lieux';

const P = REGLES.monde.pnj;
const tous = Object.values(LIEUX).flatMap((lieu) => lieu.objets.map((b) => ({ lieu, b })));
const trouver = (id: string) => { const t = tous.find((q) => q.b.id === id); if (!t) throw new Error(id); return t; };
const proche = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
const disque = { x: 0, z: 0, rx: 5, rz: 5, rond: true };

test('pnj : seuls les personnages se promènent — ni les bâtiments, ni les objets, ni JARVIS sur son socle', () => {
  for (const { lieu, b } of tous) {
    const personnage = !!b.dialogue && !b.objet;
    assert.equal(zonePnj(b, lieu) !== null, personnage && b.id !== 'jarvis' && !b.coureur, b.id); // le coureur a son tour de l'île
  }
  assert.ok((P.fixes as readonly string[]).includes('jarvis'));
});

test('pnj : un gardien de pont marche sur toute la largeur du pont, sans quitter sa ligne', () => {
  const gardiens = tous.filter((q) => q.b.gardien);
  assert.ok(gardiens.length > 0);
  for (const { lieu, b } of gardiens) {
    const z = zonePnj(b, lieu)!;
    assert.equal(z.rond, false);
    assert.equal(z.x, 0);
    proche(z.rx, lieu.limite!.l / 2 - P.margePont);
    assert.equal(z.rz, P.profondeurPont);
  }
});

test('pnj : un rival de l’Île des Lutteurs a un disque de 4 m, Malik reste sur son tapis', () => {
  const rivaux = tous.filter((q) => q.b.fantome);
  assert.ok(rivaux.length > 0);
  for (const { lieu, b } of rivaux) assert.deepEqual(zonePnj(b, lieu), { x: b.x, z: b.z, rx: 4, rz: 4, rond: true });
  const malik = trouver('club-malik');
  assert.equal(zonePnj(malik.b, malik.lieu)!.rx, 1.8);
});

test('pnj : les autres ont 2 m dehors, 1 m dans une salle', () => {
  for (const { lieu, b } of tous) {
    const z = zonePnj(b, lieu);
    if (!z || b.gardien || b.fantome || b.id in P.tapis) continue;
    assert.equal(z.rx, lieu.limite ? 1 : 2, b.id);
  }
});

test('pnj : il ne sort jamais de sa zone, il marche puis fait des pauses', () => {
  for (const id of ['club-malik', tous.find((q) => q.b.gardien)!.b.id, tous.find((q) => q.b.fantome)!.b.id]) {
    const { lieu, b } = trouver(id), zone = zonePnj(b, lieu)!, hasard = creerHasard(7);
    let e = departPnj(b, 0, hasard), marches = 0, pauses = 0, loin = 0;
    for (let i = 0; i < 6000; i++) {
      e = avancerPnj(e, zone, 0.05, false, hasard);
      assert.ok(dansZone(e, zone), id);
      if (e.marche) marches++; else pauses++;
      loin = Math.max(loin, Math.hypot(e.x - b.x, e.z - b.z));
    }
    assert.ok(marches > 100 && pauses > 100 && loin > 0.5, `${id} ${marches} ${pauses} ${loin}`);
  }
});

test('pnj : il avance à la vitesse réglée, vers l’endroit choisi', () => {
  const e: EtatPnj = { x: 0, z: 0, cx: 3, cz: 0, attente: 0, marche: true, angle: 0 };
  const s = avancerPnj(e, disque, 0.5, false, creerHasard(1));
  proche(s.x, P.vitesse * 0.5);
  assert.equal(s.z, 0);
  assert.equal(s.marche, true);
  proche(s.angle, Math.PI / 2);
});

test('pnj : quand le joueur approche, il s’arrête sur place, puis reprend son chemin', () => {
  const e: EtatPnj = { x: 1, z: 1, cx: 3, cz: 0, attente: 0, marche: true, angle: 0 };
  const s = avancerPnj(e, disque, 0.5, true, creerHasard(1));
  assert.deepEqual(s, { ...e, marche: false });
  assert.equal(avancerPnj(s, disque, 0.5, false, creerHasard(1)).marche, true);
});

test('pnj : arrivé, il fait une pause de 2 à 6 secondes, puis choisit un nouvel endroit dans sa zone', () => {
  const hasard = creerHasard(3);
  const arrive = avancerPnj({ x: 2.99, z: 0, cx: 3, cz: 0, attente: 0, marche: true, angle: 0 }, disque, 0.1, false, hasard);
  assert.equal(arrive.x, 3);
  assert.equal(arrive.marche, false);
  assert.ok(arrive.attente >= P.pause[0] && arrive.attente <= P.pause[1]);
  const reparti = avancerPnj({ ...arrive, attente: 0.01 }, disque, 0.1, false, hasard);
  assert.equal(reparti.marche, true);
  assert.ok(dansZone({ x: reparti.cx, z: reparti.cz }, disque));
});

test('pnj : bloqué par un mur, il s’arrête et attend avant de repartir ailleurs', () => {
  const e: EtatPnj = { x: 0, z: 0, cx: 3, cz: 0, attente: 0, marche: true, angle: 0 };
  const s = avancerPnj(e, disque, 0.1, false, creerHasard(1), () => ({ x: 0, z: 0 }));
  assert.equal(s.x, 0);
  assert.equal(s.marche, false);
  assert.ok(s.attente > 0);
});

test('pnj : le point tiré au hasard est toujours dans la zone, et le même hasard redonne la même promenade', () => {
  const rond = { x: 2, z: -1, rx: 3, rz: 3, rond: true }, rect = { x: 0, z: 4, rx: 2.5, rz: 0.3, rond: false };
  const h = creerHasard(11);
  for (let i = 0; i < 300; i++) { assert.ok(dansZone(pointDansZone(rond, h), rond)); assert.ok(dansZone(pointDansZone(rect, h), rect)); }
  const marche = (graine: number) => { const hz = creerHasard(graine); let e = departPnj({ x: 2, z: -1 }, 0, hz); for (let i = 0; i < 500; i++) e = avancerPnj(e, rond, 0.05, false, hz); return e; };
  assert.deepEqual(marche(5), marche(5));
});

// ---------- Le personnage d'événement : son tour de l'île ----------
const T = P.tour;
const jamais = () => 0.5; // ni repos, ni demi-tour

test('tour : sur chaque île de sa course, il boucle son tour complet dans les deux sens, malgré bâtiments, arbres et rochers', () => {
  for (const id of toutesIlesCoureur()) {
    const lieu = LIEUX[id], decor = decorDuLieu(lieu), circuit = circuitDe(id, lieu), n = circuit.length;
    const autres = lieu.objets.filter((o) => !o.coureur && !o.trouvaille); // les trouvailles sont cachées, sauf celle du jour
    assert.ok(n >= 8, id);
    // Le temps laissé suit la longueur du tour (une île longue demande plus de 90 s), avec de la marge pour les obstacles.
    const longueur = circuit.reduce((s, p, i) => s + Math.hypot(p.x - circuit[(i + 1) % n].x, p.z - circuit[(i + 1) % n].z), 0);
    const limite = Math.max(90, (longueur / T.vitesse) * 1.5);
    for (const sens of [1, -1] as const) {
      let e: EtatTour = { x: circuit[0].x, z: circuit[0].z, vers: (sens + n) % n, sens, repos: 0, marche: false, angle: 0 };
      let etapes = 0, t = 0;
      while (t < limite && etapes < n) {
        const s = avancerTour(e, circuit, 1 / 30, false, jamais, (p) => collisionner(p, autres, bordDe(lieu), decor));
        assert.equal(s.sens, sens, `${id} : demi-tour forcé (coincé) en ${e.x.toFixed(1)}, ${e.z.toFixed(1)}`);
        assert.ok(Math.hypot(s.x - e.x, s.z - e.z) <= (T.vitesse / 30) * 3, 'pas de bond (un obstacle peut le repousser un peu)');
        if (s.vers !== e.vers) etapes++;
        e = s; t += 1 / 30;
      }
      assert.equal(etapes, n, `${id} (sens ${sens}) : tour pas bouclé en ${Math.round(limite)} s`);
    }
  }
});

test('tour : il part de l’étape la plus proche de son point d’apparition, dans un sens tiré au hasard', () => {
  const circuit = circuitDe('ile-sans-trace');
  const a = departTour({ x: 22, z: 0 }, circuit, () => 0.1), b = departTour({ x: 22, z: 0 }, circuit, () => 0.9);
  assert.deepEqual([a.x, a.z].map((v) => Math.round(v)), [22, 0]);
  assert.equal(a.sens, 1);
  assert.equal(b.sens, -1);
  assert.notEqual(a.vers, b.vers);
});

test('tour : de temps en temps il se repose 2 à 5 secondes, ou fait demi-tour', () => {
  const circuit = circuitDe('competition'), depart = departTour({ x: 22, z: 0 }, circuit, () => 0.1);
  const repos = avancerTour(depart, circuit, 0.1, false, () => 0); // tirage tout en bas : repos
  assert.equal(repos.marche, false);
  assert.ok(repos.repos >= T.repos[0] && repos.repos <= T.repos[1]);
  assert.equal(avancerTour(repos, circuit, 0.5, false, jamais).x, repos.x); // il ne bouge pas pendant son repos
  const demi = avancerTour(depart, circuit, 0.1, false, () => 0.9999); // tirage tout en haut : demi-tour
  assert.equal(demi.sens, -1);
  // Sur une longue course au hasard : les deux arrivent, et il court la plupart du temps.
  const h = creerHasard(21);
  let e = depart, pauses = 0, demis = 0, courses = 0;
  for (let i = 0; i < 30 * 600; i++) { const s = avancerTour(e, circuit, 1 / 30, false, h); if (s.sens !== e.sens) demis++; if (s.repos > 0 && e.repos === 0) pauses++; if (s.marche) courses++; e = s; }
  assert.ok(pauses > 10 && demis > 5, `${pauses} repos, ${demis} demi-tours en 10 minutes`);
  assert.ok(courses > 30 * 600 * 0.6);
});

test('tour : il s’arrête quand le joueur est près de lui, et repart ensuite', () => {
  const circuit = circuitDe('competition');
  const e = avancerTour(departTour({ x: 22, z: 0 }, circuit, () => 0.1), circuit, 0.1, false, jamais);
  assert.equal(e.marche, true);
  const arrete = avancerTour(e, circuit, 0.1, true, jamais);
  assert.deepEqual(arrete, { ...e, marche: false });
  assert.equal(avancerTour(arrete, circuit, 0.1, false, jamais).marche, true);
});

test('tour : plus rapide que la marche du joueur, plus lent que sa course (on peut le rattraper)', () => {
  assert.ok(T.vitesse > REGLES.monde.vitesseMarche && T.vitesse < REGLES.monde.vitesseCourse);
});
