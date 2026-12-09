// Les personnages du monde se promènent (src/moteur/pnj.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { creerHasard } from '../src/moteur/hasard';
import { avancerPnj, dansZone, departPnj, pointDansZone, zonePnj, type EtatPnj } from '../src/moteur/pnj';
import { LIEUX } from '../src/monde/lieux';

const P = REGLES.monde.pnj;
const tous = Object.values(LIEUX).flatMap((lieu) => lieu.objets.map((b) => ({ lieu, b })));
const trouver = (id: string) => { const t = tous.find((q) => q.b.id === id); if (!t) throw new Error(id); return t; };
const proche = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
const disque = { x: 0, z: 0, rx: 5, rz: 5, rond: true };

test('pnj : seuls les personnages se promènent — ni les bâtiments, ni les objets, ni JARVIS sur son socle', () => {
  for (const { lieu, b } of tous) {
    const personnage = !!b.dialogue && !b.objet;
    assert.equal(zonePnj(b, lieu) !== null, personnage && b.id !== 'jarvis', b.id);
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
