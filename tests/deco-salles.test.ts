// Les salles meublées (Corentin, 10/12/2026 ; données : src/monde/deco.ts) : des salles plus grandes, des meubles qui
// ne gênent rien (on atteint chaque personnage, chaque meuble utile, chaque objet à ramasser et la sortie), et des
// personnages qui ne sont plus rangés en ligne.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { batimentProche, collisionner, type Batiment, type Lieu } from '../src/moteur/monde';
import { estPersonnage, souffle } from '../src/moteur/pnj';
import { LIEUX } from '../src/monde/lieux';
import { GRAND, MEUBLES, MEUBLE_DE, decoDe, emprise, posesEcrites, solidesDe } from '../src/monde/deco';

const SALLES = Object.values(LIEUX).filter((l) => l.limite && l.decor !== 'pont');
// La taille des salles avant le 10/12/2026 (largeur, profondeur).
const AVANT: Record<string, [number, number]> = { club: [16, 12], lutteur: [12, 10], boutique: [12, 10], vestiaire: [12, 10], ecole: [12, 10], corentin: [9, 10], forge: [12, 10] };
const libre = (p: { x: number; z: number }, murs: readonly Batiment[], lieu: Lieu) => { const q = collisionner(p, murs, lieu.limite); return Math.abs(q.x - p.x) < 1e-9 && Math.abs(q.z - p.z) < 1e-9; };

// Tous les points où le joueur peut aller à pied depuis l'entrée (quadrillage de 20 cm, pas en croix).
function accessibles(lieu: Lieu, murs: readonly Batiment[]): { pas: number; vu: Set<string> } {
  const pas = 0.2, cle = (i: number, j: number) => `${i},${j}`;
  const i0 = Math.round(lieu.depart.x / pas), j0 = Math.round(lieu.depart.z / pas), vu = new Set([cle(i0, j0)]), file: [number, number][] = [[i0, j0]];
  while (file.length) {
    const [i, j] = file.pop()!;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = cle(i + di, j + dj);
      if (vu.has(k) || !libre({ x: (i + di) * pas, z: (j + dj) * pas }, murs, lieu)) continue;
      vu.add(k); file.push([i + di, j + dj]);
    }
  }
  return { pas, vu };
}

test('salles : chacune a sa décoration, et elle est plus grande qu’avant (au moins × 1,5 en largeur ou en profondeur)', () => {
  for (const [id, [l, p]] of Object.entries(AVANT)) {
    const lim = LIEUX[id].limite!;
    assert.ok(lim.l >= l * 1.5 && lim.p >= p * 1.5 && lim.l <= l * 2 && lim.p <= p * 2, `${id} : ${lim.l} × ${lim.p} (avant ${l} × ${p})`);
  }
  for (const lieu of SALLES) {
    const d = decoDe(lieu);
    assert.ok(d.poses.length >= 5, `${lieu.id} : ${d.poses.length} meubles seulement`);
    assert.equal(d.poses.length, posesEcrites(lieu).length, `${lieu.id} : un meuble dépasse des murs`);
    assert.ok(new Set(d.poses.map((q) => q.m)).size >= 3, `${lieu.id} : pas assez de meubles différents`);
  }
  // Deux salles ne se ressemblent pas : murs de couleurs différentes.
  const murs = SALLES.map((l) => decoDe(l).bas);
  assert.equal(new Set(murs).size, murs.length, 'deux salles ont le même soubassement');
});

test('salles : le catalogue des meubles est complet (dimensions, nom) et chaque meuble utile a son dessin', () => {
  for (const [id, m] of Object.entries(MEUBLES)) assert.ok(m.nom.length >= 3 && m.l > 0 && m.p > 0 && m.h > 0, id);
  assert.ok(GRAND > 1);
  for (const lieu of SALLES) for (const b of lieu.objets) {
    if (b.sortie || b.plat || b.trouvaille || estPersonnage(b)) continue;
    assert.ok(MEUBLE_DE[b.id], `${lieu.id}/${b.id} : pas de meuble dessiné`);
  }
  const tous = new Set(Object.values(LIEUX).flatMap((l) => l.objets.map((b) => b.id)));
  for (const id of Object.keys(MEUBLE_DE)) assert.ok(tous.has(id), `${id} : élément inconnu`);
});

test('salles : un meuble ne chevauche ni un élément de la salle, ni un autre meuble, ni la sortie', () => {
  for (const lieu of SALLES) {
    const solides = solidesDe(lieu);
    const ecart = (a: Batiment, b: Batiment) => Math.max(Math.abs(a.x - b.x) - (a.l + b.l) / 2, Math.abs(a.z - b.z) - (a.p + b.p) / 2);
    for (const [k, s] of solides.entries()) {
      for (const b of lieu.objets) if (!b.plat || b.sortie) assert.ok(ecart(s, b) >= -1e-9, `${lieu.id} : ${s.id} chevauche ${b.id}`);
      for (const t of solides.slice(k + 1)) assert.ok(ecart(s, t) >= -1e-9, `${lieu.id} : ${s.id} chevauche ${t.id}`);
    }
    // Un tapis de décor ne passe pas sous un élément qu'on utilise (on croirait pouvoir marcher dessus).
    for (const q of decoDe(lieu).poses) {
      const e = emprise(q);
      assert.ok(Math.abs(q.x) + e.l / 2 <= lieu.limite!.l / 2 + 1e-9 && Math.abs(q.z) + e.p / 2 <= lieu.limite!.p / 2 + 1e-9, `${lieu.id} : ${q.m} dépasse`);
    }
  }
});

test('salles : avec les meubles, on atteint à pied chaque personnage, chaque meuble utile, chaque objet à ramasser et la sortie', () => {
  for (const lieu of SALLES) {
    const murs = [...lieu.objets, ...solidesDe(lieu)];
    assert.ok(libre(lieu.depart, murs, lieu), `${lieu.id} : l’arrivée est dans un meuble`);
    assert.equal(batimentProche(lieu.depart, lieu.objets), null, `${lieu.id} : l’arrivée ouvre une fenêtre`);
    const { pas, vu } = accessibles(lieu, murs);
    for (const b of lieu.objets) {
      assert.ok(libre(b.porte, murs, lieu), `${lieu.id}/${b.id} : son point d’accès (${b.porte.x}, ${b.porte.z}) est dans un meuble`);
      // Un point du quadrillage tout proche de son point d'accès est atteint depuis l'entrée.
      const i = Math.round(b.porte.x / pas), j = Math.round(b.porte.z / pas);
      const atteint = [-1, 0, 1].some((di) => [-1, 0, 1].some((dj) => vu.has(`${i + di},${j + dj}`)));
      assert.ok(atteint, `${lieu.id}/${b.id} : on ne peut pas y aller à pied`);
      // L'ascenseur des chambres de la tour, fermé ou ouvert, est au même endroit : l'un remplace l'autre (src/moteur/tour.ts).
      const paire: string[] = [REGLES.tour.chambre.porte.id, REGLES.tour.chambre.porte.ferme];
      assert.equal(batimentProche(b.porte, lieu.objets.filter((o) => o.id === b.id || !paire.includes(o.id) || !paire.includes(b.id)))?.id, b.id, `${lieu.id}/${b.id} : un autre élément répond à sa place`);
      // On passe devant sans se coincer : 30 cm de marge de chaque côté de son point d'accès.
      if (!b.trouvaille) for (const [dx, dz] of [[0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]]) assert.ok(libre({ x: b.porte.x + dx, z: b.porte.z + dz }, murs.filter((o) => o !== b), lieu), `${lieu.id}/${b.id} : point d’accès trop serré`);
    }
    // Les objets à ramasser ne sont pas collés à un meuble (même règle que pour les éléments, tests/maman-coco.test.ts).
    for (const t of lieu.objets.filter((b) => b.trouvaille)) for (const s of solidesDe(lieu)) {
      const dx = Math.max(0, Math.abs(t.x - s.x) - s.l / 2), dz = Math.max(0, Math.abs(t.z - s.z) - s.p / 2);
      assert.ok(Math.hypot(dx, dz) >= 0.8, `${lieu.id}/${t.id} : collé à ${s.id}`);
    }
    // Le couloir de l'entrée est dégagé : de l'arrivée à la sortie, tout droit.
    const sortie = lieu.objets.find((b) => b.sortie)!;
    for (let z = lieu.depart.z; z <= sortie.porte.z; z += 0.2) assert.ok(libre({ x: 0, z }, murs, lieu), `${lieu.id} : l’entrée est encombrée (z = ${z})`);
  }
});

test('salles : les personnages ne sont plus rangés en ligne, et chacun peut bouger un peu', () => {
  for (const lieu of SALLES) {
    const persos = lieu.objets.filter((b) => estPersonnage(b) && !b.trouvaille);
    const murs = [...lieu.objets, ...solidesDe(lieu)];
    for (const b of persos) assert.ok(libre(b, murs.filter((o) => o !== b), lieu), `${lieu.id}/${b.id} est dans un meuble`);
    if (persos.length < 3) continue;
    const etale = (v: number[]) => Math.max(...v) - Math.min(...v);
    assert.ok(etale(persos.map((b) => b.x)) >= 4 && etale(persos.map((b) => b.z)) >= 4, `${lieu.id} : personnages en ligne`);
    // Pas plus de deux personnages à la même profondeur, ni dans la même colonne.
    for (const axe of ['x', 'z'] as const) for (const b of persos) assert.ok(persos.filter((o) => Math.abs(o[axe] - b[axe]) < 0.5).length <= 2, `${lieu.id} : trois personnages alignés (${axe})`);
  }
});

test('salles : le joueur ne traverse pas un meuble, et marche sur un tapis de décor', () => {
  const forge = LIEUX.forge, murs = [...forge.objets, ...solidesDe(forge)];
  const foyer = solidesDe(forge).find((s) => s.id.endsWith('foyer'))!;
  const p = collisionner({ x: foyer.x, z: foyer.z + foyer.p / 2 - 0.1 }, murs, forge.limite);
  assert.ok(p.z >= foyer.z + foyer.p / 2 + REGLES.monde.rayonPerso - 1e-9, 'on entre dans le foyer');
  const ecole = LIEUX.ecole, tapis = decoDe(ecole).poses.find((q) => q.m === 'tapis-lutte')!;
  assert.ok(libre({ x: tapis.x, z: tapis.z + 1 }, [...ecole.objets, ...solidesDe(ecole)], ecole));
  assert.ok(!solidesDe(ecole).some((s) => s.id.includes('tapis')));
});

test('salles : un personnage respire doucement, et pas en même temps que son voisin', () => {
  const S = REGLES.monde.souffle;
  let min = 2, max = 0;
  for (let t = 0; t < S.periode; t += 0.05) {
    const v = souffle(t, 3);
    min = Math.min(min, v.taille); max = Math.max(max, v.taille);
    assert.ok(Math.abs(v.penche) <= S.penche + 1e-9);
  }
  assert.ok(max <= 1 + S.ampli + 1e-9 && min >= 1 - S.ampli - 1e-9 && max - min > S.ampli, 'la respiration reste légère');
  assert.ok(S.ampli <= 0.03 && S.penche <= 0.04, 'un souffle, pas une danse');
  assert.notEqual(souffle(1, 1).taille, souffle(1, 2).taille);
  const a = souffle(1, 1), b = souffle(1 + S.periode * 2, 1);
  assert.ok(Math.abs(a.taille - b.taille) < 1e-9 && Math.abs(a.penche - b.penche) < 1e-9, 'le même souffle revient');
});
