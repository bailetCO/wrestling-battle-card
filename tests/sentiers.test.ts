// Les sentiers des sommets (Corentin, 10/12/2026) : chaque sommet se gravit par un ou deux sentiers, jusqu'à une
// plate-forme et son point de vue ; hors du sentier, son cœur reste infranchissable. Règles : src/moteur/relief.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { TERRAINS } from '../src/monde/terrains';
import { LIEUX, VUES_SOMMETS } from '../src/monde/lieux';
import { avancerSurIle, batimentProche, bordDe, collisionner, decorDuLieu, distanceSegment, themeFenetre, type Personnage, type Position } from '../src/moteur/monde';
import { contournerSommets, dansSommet, distanceRivage, hauteurSol, nombreSentiers, plateforme, sentiersDuTerrain, surSentier, surTerre, tenirSurTerrain, tracerSentier, type Bosse, type Terrain } from '../src/moteur/relief';
import { rayonEnHauteur } from '../src/moteur/camera-suivi';
import { atteignables } from './outils-monde';

const R = REGLES.monde, S = R.relief.sentier, K = R.relief.coeurSommet;
const ILES = ['ile', 'montagne', 'competition', 'sociale', 'sable', 'lutteurs', 'evenement'];
// Une île carrée toute simple : un grand sommet au milieu, son sentier part de l'est ; un sommet sans sentier au sud.
const grand: Bosse = { type: 'sommet', nom: 'Grand', x: 0, z: 0, rx: 12, rz: 10, sentiers: [90] };
const carre: Terrain = { contour: [[-40, -40], [40, -40], [40, 40], [-40, 40]], reliefs: [grand, { type: 'sommet', nom: 'Fermé', x: 0, z: 28, rx: 6, rz: 6 }] };
const dansCoeur = (b: Bosse, x: number, z: number, marge = 0) => Math.hypot((x - b.x) / (b.rx * K + marge), (z - b.z) / (b.rz * K + marge)) < 1;
const sommetsDe = (id: string) => TERRAINS[id].reliefs.filter((b) => b.type === 'sommet');
// Les endroits qu'on atteint à pied depuis l'arrivée de chaque île (calculés une fois).
const acces = new Map<string, ReturnType<typeof atteignables>>();
const va = (id: string, p: Position, pres?: number) => { if (!acces.has(id)) acces.set(id, atteignables(LIEUX[id])); return acces.get(id)!(p, pres); };

test('sentiers : un seul pour un petit sommet, deux pour un grand (seuil dans REGLES)', () => {
  assert.equal(nombreSentiers({ ...grand, rx: 30, rz: S.deuxDes - 0.5 }), 1);
  assert.equal(nombreSentiers({ ...grand, rx: 30, rz: S.deuxDes }), 2);
  // Dans le jeu : chaque sommet de chaque île a le nombre de sentiers que veut la règle.
  let n = 0;
  for (const id of ILES) for (const b of sommetsDe(id)) { n++; assert.equal(b.sentiers?.length, nombreSentiers(b), `${id}, ${b.nom}`); }
  assert.ok(n >= 9, 'les neuf sommets de l’archipel se gravissent, celui de l’Île Montagne compris');
  assert.equal(sommetsDe('montagne').find((b) => b.nom === 'Le Sommet')?.sentiers?.length, 2);
});

test('sentiers : le tracé part du pied, au bord du sommet et hors de son cœur, et monte sans jamais redescendre jusqu’au centre', () => {
  const pts = tracerSentier(grand, 90);
  assert.deepEqual(pts[0], [Math.round(grand.rx * S.pied * 100) / 100, 0], 'le pied est au cap demandé (90 = à l’est), un peu avant le bord');
  assert.deepEqual(pts[pts.length - 1], [0, 0]);
  assert.equal(dansCoeur(grand, pts[0][0], pts[0][1], R.rayonPerso), false);
  let avant = -1;
  for (let i = 0; i < pts.length; i++) {
    const h = hauteurSol(carre, pts[i][0], pts[i][1]);
    assert.ok(h >= avant - 1e-9, `le sentier redescend au point ${i}`);
    avant = h;
    if (i) assert.ok(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) <= S.pas * 1.6, 'deux points du tracé sont proches');
  }
  // Il tourne autour du sommet (la pente est plus douce que tout droit) : il est plus long que la ligne droite.
  const long = pts.reduce((s, p, i) => s + (i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
  assert.ok(long > grand.rx * S.pied * 1.05);
});

test('sentiers : on marche dans le couloir du sentier, même au cœur du sommet ; à côté, le cœur reste infranchissable', () => {
  const pts = tracerSentier(grand, 90), demi = S.largeur / 2;
  for (const [x, z] of pts) assert.deepEqual(tenirSurTerrain(carre, { x, z }), { x, z }, `(${x}, ${z}) est sur le sentier`);
  const milieu = pts[Math.round(pts.length / 2)];
  assert.equal(dansCoeur(grand, milieu[0], milieu[1]), true, 'le milieu du sentier est bien dans le cœur');
  assert.equal(surSentier(carre, milieu[0], milieu[1]), true);
  assert.equal(dansSommet(carre, milieu[0], milieu[1]), false, 'un sentier ne compte pas comme le cœur du sommet');
  // De l'autre côté du sommet (à l'ouest), loin du sentier : repoussé hors du cœur, comme avant.
  const p = contournerSommets(carre, { x: -8, z: 0.3 });
  assert.equal(dansCoeur(grand, p.x, p.z, R.rayonPerso - 1e-6), false);
  assert.ok(p.x < -grand.rx * K, 'on ressort du côté où l’on était');
  assert.equal(surSentier(carre, -8, 0.3), false);
  assert.equal(dansSommet(carre, -8, 0.3), true);
  // Un pas de côté hors du couloir, au cœur du sommet : ramené au bord du couloir (on longe le sentier, sans saut).
  const [ax, az] = pts[Math.round(pts.length / 2) - 1], [bx, bz] = milieu, l = Math.hypot(bx - ax, bz - az);
  const dehors = { x: bx - ((bz - az) / l) * (demi + 0.3), z: bz + ((bx - ax) / l) * (demi + 0.3) };
  const q = contournerSommets(carre, dehors);
  assert.ok(Math.hypot(q.x - dehors.x, q.z - dehors.z) < 0.45, 'ramené de 0,3 m, pas projeté au pied du sommet');
  assert.equal(surSentier(carre, q.x, q.z), true);
  assert.deepEqual(contournerSommets(carre, q), q, 'une fois ramené, il ne bouge plus');
});

test('sentiers : un sommet sans sentier reste entièrement infranchissable, sans plate-forme', () => {
  const ferme = carre.reliefs[1];
  assert.equal(plateforme(ferme), null);
  const q = tenirSurTerrain(carre, { x: 0.2, z: 28.1 });
  assert.equal(dansCoeur(ferme, q.x, q.z, R.rayonPerso - 1e-6), false);
  assert.equal(hauteurSol(carre, 0, 28), R.relief.sommet, 'il monte jusqu’à sa pointe');
  assert.ok(hauteurSol(carre, 1, 28) < R.relief.sommet);
});

test('plate-forme : tout en haut, un rond plat où l’on tient debout ; plus petite sur un petit sommet', () => {
  const pf = plateforme(grand)!;
  assert.deepEqual(pf, { x: 0, z: 0, r: S.plateforme });
  const haut = hauteurSol(carre, 0, 0);
  for (let a = 0; a < 6.28; a += 0.4) {
    const x: number = Math.sin(a) * pf.r * 0.97, z: number = Math.cos(a) * pf.r * 0.97;
    assert.equal(hauteurSol(carre, x, z), haut, 'la plate-forme est plate');
    assert.deepEqual(tenirSurTerrain(carre, { x, z }), { x, z }, 'on y tient debout');
  }
  assert.ok(hauteurSol(carre, pf.r + 2, 0) < haut, 'après la plate-forme, la pente');
  const petit = plateforme({ ...grand, rx: 5, rz: 5 })!;
  assert.equal(petit.r, 5 * S.partPlateforme);
  assert.ok(petit.r >= 1.6, 'il reste la place de se tenir devant le point de vue');
});

test('sentiers : jamais de saut ni de piège : en marchant dans tous les sens depuis le haut, on reste sur le sentier ou on sort du cœur', () => {
  const dt = 1 / 30, pasMaxi = R.vitesseCourse * dt;
  for (let cap = 0; cap < 360; cap += 20) {
    let p: Personnage = { x: 0, z: -1, angle: 0, vitesse: 0 };
    const dx = Math.sin((cap * Math.PI) / 180) * 100, dy = -Math.cos((cap * Math.PI) / 180) * 100;
    for (let i = 0; i < 240; i++) {
      const q = avancerSurIle(p, dx, dy, dt, [], carre);
      assert.ok(Math.hypot(q.x - p.x, q.z - p.z) <= pasMaxi * 2 + 1e-6, `cap ${cap} : un saut de ${Math.hypot(q.x - p.x, q.z - p.z).toFixed(2)} m`);
      assert.ok(surSentier(carre, q.x, q.z, 1e-6) || !dansCoeur(grand, q.x, q.z, R.rayonPerso - 1e-6), `cap ${cap} : dans le cœur, hors du sentier`);
      p = q;
    }
  }
});

// Fait marcher le joueur le long d'un tracé, d'un point au suivant, sur la vraie île (maisons, personnages, arbres).
function suivre(id: string, pts: readonly (readonly [number, number])[]): Position {
  const l = LIEUX[id], decor = decorDuLieu(l), bord = bordDe(l);
  let p: Personnage = { x: pts[0][0], z: pts[0][1], angle: 0, vitesse: 0 };
  for (const [cx, cz] of pts.slice(1)) {
    for (let i = 0; i < 200 && Math.hypot(cx - p.x, cz - p.z) > 0.5; i++) p = avancerSurIle(p, (cx - p.x) * 1000, (cz - p.z) * 1000, 1 / 30, l.objets, bord, decor);
  }
  return p;
}

test('îles : chaque sentier se monte à pied jusqu’au point de vue, et se redescend depuis n’importe lequel de ses points', () => {
  for (const id of ILES) {
    const l = LIEUX[id], T = l.terrain!, decor = decorDuLieu(l), sentiers = sentiersDuTerrain(T);
    assert.equal(sentiers.length, sommetsDe(id).reduce((n, b) => n + nombreSentiers(b), 0), id);
    for (const s of sentiers) {
      const b = s.sommet, pf = plateforme(b)!, ou = `${id}, ${b.nom}`;
      const vue = l.objets.find((o) => o.id.includes('-belvedere-') && o.x === b.x && o.z === b.z)!;
      // Le tracé est libre tout du long (rien ne repousse le joueur), jusqu'en haut.
      const libres = s.points;
      for (const [x, z] of libres) {
        const q = collisionner({ x, z }, l.objets, bordDe(l), decor);
        assert.ok(Math.hypot(q.x - x, q.z - z) < 1e-6, `${ou} : sentier bouché en (${x}, ${z})`);
      }
      // La montée : du pied, on arrive devant le point de vue.
      const enHaut = suivre(id, libres);
      assert.equal(batimentProche(enHaut, l.objets)?.id, vue.id, `${ou} : la montée n’arrive pas au point de vue`);
      assert.ok(Math.hypot(enHaut.x - pf.x, enHaut.z - pf.z) <= pf.r + 0.6);
      // La descente : depuis chaque point du sentier, on revient au pied.
      for (let k = libres.length - 1; k > 0; k -= 3) {
        const enBas = suivre(id, libres.slice(0, k + 1).reverse());
        assert.ok(Math.hypot(enBas.x - s.points[0][0], enBas.z - s.points[0][1]) <= 0.5, `${ou} : coincé en redescendant depuis le point ${k}`);
      }
    }
  }
});

test('îles : le pied de chaque sentier est sur la terre ferme, hors du cœur, libre, et on y arrive à pied depuis l’arrivée de l’île', () => {
  for (const id of ILES) {
    const l = LIEUX[id], T = l.terrain!;
    for (const s of sentiersDuTerrain(T)) {
      const [x, z] = s.points[0], ou = `${id}, ${s.sommet.nom} : pied (${x}, ${z})`;
      assert.ok(surTerre(T, x, z) && distanceRivage(T, x, z) >= 3, `${ou} trop près de l’eau`);
      assert.equal(dansCoeur(s.sommet, x, z, R.rayonPerso), false, `${ou} dans le cœur`);
      for (const o of l.objets) if (!o.plat) assert.ok(Math.hypot(o.x - x, o.z - z) > Math.max(o.l, o.p) / 2 + R.rayonPerso + 0.5, `${ou} contre ${o.id}`);
      assert.ok(va(id, { x, z }), `${ou} : on n’y arrive pas à pied`);
      // … et de là, on arrive en haut (devant le point de vue).
      const vue = l.objets.find((o) => o.id.includes('-belvedere-') && o.x === s.sommet.x && o.z === s.sommet.z)!;
      assert.ok(va(id, vue.porte), `${ou} : le point de vue n’est pas atteint`);
    }
  }
});

test('îles : le reste du cœur de chaque sommet reste infranchissable (on ne coupe pas à travers)', () => {
  for (const id of ILES) {
    const T = LIEUX[id].terrain!;
    for (const b of sommetsDe(id)) {
      let dedans = 0, fermes = 0;
      for (let x = b.x - b.rx; x <= b.x + b.rx; x += 0.7) for (let z = b.z - b.rz; z <= b.z + b.rz; z += 0.7) {
        if (!dansCoeur(b, x, z)) continue;
        dedans++;
        if (surSentier(T, x, z)) continue;
        fermes++;
        const p = tenirSurTerrain(T, { x, z });
        assert.ok(Math.hypot(p.x - x, p.z - z) > 1e-6, `${id}, ${b.nom} : on tient en (${x.toFixed(1)}, ${z.toFixed(1)}), hors du sentier`);
      }
      assert.ok(fermes / dedans > 0.45, `${id}, ${b.nom} : le sentier prend ${(100 - (100 * fermes) / dedans).toFixed(0)} % du cœur`);
    }
  }
});

test('îles : chaque sommet a son point de vue, posé sur la plate-forme, avec un petit texte qui le nomme', () => {
  for (const id of ILES) {
    const l = LIEUX[id], T = l.terrain!, vues = l.objets.filter((o) => o.id.includes('-belvedere-'));
    assert.equal(vues.length, sommetsDe(id).length, id);
    assert.deepEqual(Object.keys(VUES_SOMMETS[id] ?? {}).sort(), sommetsDe(id).map((b) => b.nom).sort(), `${id} : un texte par sommet`);
    for (const b of sommetsDe(id)) {
      const pf = plateforme(b)!, v = vues.find((o) => o.x === pf.x && o.z === pf.z);
      assert.ok(v, `${id}, ${b.nom} : pas de point de vue`);
      const nom = b.nom.replace(/'/g, '’');
      assert.equal(v.nom, `Point de vue · ${nom}`);
      assert.ok(v.objet && v.dialogue && v.dialogue.texte.includes(nom.replace(/^(Le|La|Les) /, '')), `${id}, ${b.nom} : le texte ne nomme pas le sommet`);
      assert.ok(v.dialogue.texte.length > 30 && v.dialogue.texte.length <= 190, `${id}, ${b.nom} : texte trop long ou trop court`);
      assert.equal(themeFenetre(v)?.matiere, 'bois');
      // On se tient devant lui sur la plate-forme, tout en haut du sommet.
      assert.ok(Math.hypot(v.porte.x - pf.x, v.porte.z - pf.z) <= pf.r && v.plat, `${id}, ${b.nom} : on ne tient pas devant le point de vue`);
      assert.ok(pf.r <= R.distancePorte + 0.5, 'sa fenêtre s’ouvre (presque) partout sur la plate-forme');
      assert.equal(hauteurSol(T, v.porte.x, v.porte.z), hauteurSol(T, b.x, b.z));
      assert.equal(dansSommet(T, v.x, v.z, 1), false);
    }
  }
});

test('îles : sommets agrandis (Corentin, 10/12/2026) : plus larges et plus hauts qu’avant, toujours sur la terre', () => {
  // Les tailles d'avant : [demi-largeur est-ouest, demi-largeur nord-sud, hauteur].
  const avant: Record<string, Record<string, [number, number, number]>> = {
    ile: { "Morne de l'est": [10.5, 9, 9], 'Morne du sud': [6, 4.5, 6.75] }, montagne: { 'Le Sommet': [16.5, 15, 16] },
    competition: { 'Le Volcan': [10.5, 9, 9], 'Les Pitons': [7.5, 7.5, 9] }, sociale: { 'Falaise du nord': [19.5, 4.5, 6.75] },
    sable: { 'Le Rocher': [6, 4.5, 6.75] }, lutteurs: { 'Le Volcan': [9, 10.5, 9] }, evenement: { 'Le Rocher': [4.5, 4.5, 6.75] },
  };
  for (const id of ILES) for (const b of sommetsDe(id)) {
    const [rx, rz, h] = avant[id][b.nom], T = TERRAINS[id];
    assert.ok(b.rx >= rx && b.rz >= rz && b.rx * b.rz >= rx * rz * 1.3, `${id}, ${b.nom} : pas plus large`);
    assert.ok(hauteurSol(T, b.x, b.z) >= h * 1.2, `${id}, ${b.nom} : pas plus haut (${hauteurSol(T, b.x, b.z)})`);
    assert.ok(surTerre(T, b.x, b.z) && distanceRivage(T, b.x, b.z) > 4, `${id}, ${b.nom} : son centre est trop près de l’eau`);
  }
});

test('îles : rien ne pousse sur un sentier ni sur une plate-forme, et une balise marque le pied de chaque sentier', () => {
  for (const id of ILES) {
    const l = LIEUX[id], T = l.terrain!, decor = decorDuLieu(l), sentiers = sentiersDuTerrain(T), balises = decor.filter((o) => o.type === 'balise');
    for (const o of decor) if (o.type !== 'balise') assert.equal(surSentier(T, o.x, o.z, o.r + R.rayonPerso), false, `${id} : un arbre sur un sentier en (${o.x.toFixed(1)}, ${o.z.toFixed(1)})`);
    assert.equal(balises.length, sentiers.length, id);
    sentiers.forEach((s) => {
      const [x, z] = s.points[0], b = balises.find((o) => o.nom === s.sommet.nom && Math.abs(Math.hypot(o.x - x, o.z - z) - S.balise) < 1e-6);
      assert.ok(b, `${id}, ${s.sommet.nom} : pas de balise au pied`);
      assert.ok(surTerre(T, b.x, b.z) && distanceRivage(T, b.x, b.z) > 1, `${id}, ${s.sommet.nom} : balise dans l’eau`);
      assert.equal(surSentier(T, b.x, b.z, b.r + R.rayonPerso - 0.3), false, `${id}, ${s.sommet.nom} : la balise bouche le sentier`);
      for (const o of l.objets) if (!o.plat) assert.ok(Math.hypot(o.x - b.x, o.z - b.z) > Math.max(o.l, o.p) / 2 + b.r + 2 * R.rayonPerso, `${id}, ${s.sommet.nom} : balise contre ${o.id}`);
      for (const c of l.chemins ?? []) for (let i = 1; i < c.length; i++) assert.ok(distanceSegment(b.x, b.z, c[i - 1], c[i]) > b.r + 0.9, `${id}, ${s.sommet.nom} : balise sur un chemin pavé`);
    });
  }
});

test('vue d’en haut : en mode planète, le monde s’aplatit quand on monte, pour voir l’île et la mer depuis un sommet', () => {
  const A = R.globe.altitude;
  assert.equal(rayonEnHauteur(100, 0), 100);
  assert.equal(rayonEnHauteur(100, A.des), 100, 'en bas d’une pente, rien ne change');
  assert.equal(rayonEnHauteur(100, A.des + A.par), 200, 'le rayon de la boule double tous les « par » mètres');
  assert.ok(rayonEnHauteur(100, 15) > rayonEnHauteur(100, 8));
  assert.equal(rayonEnHauteur(0, 15), 0, 'monde plat : il reste plat');
});
