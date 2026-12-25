// Le plan de New York et sa mini-carte (Corentin, 25/12/2026) : écran ↔ ville, limites du zoom, noms sans chevauchement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { auBord, bornerVue, cadreVille, disposerPlan, glisserVue, pincerVue, quartierDe, reperesVille, repereTouche, seTouchent, versEcran, versVille, vueCentree, vueEntiere, zoneDe, zoomerVue, zoomMin, type EcranPlan, type VuePlan } from '../src/moteur/plan-ville';
import { LIEUX } from '../src/monde/lieux';

const NY = LIEUX.newyork, V = NY.ville!, P = REGLES.monde.newYork.plan, C = cadreVille(V);
const ECRANS: EcranPlan[] = [{ l: 375, h: 440 }, { l: 390, h: 610 }, { l: 440, h: 720 }, { l: 667, h: 270 }, { l: 690, h: 380 }];
const largeur = (t: string, genre: 'quartier' | 'lieu') => t.length * P.tailles[genre] * 0.52; // un peu plus large que Roboto Condensed
const pres = (a: number, b: number, m = 1e-6) => assert.ok(Math.abs(a - b) <= m, `${a} ≠ ${b}`);
const reperes = (o: Partial<Parameters<typeof reperesVille>[1]> = {}) => reperesVille(NY, { caches: new Set(), aFaire: new Set(), mission: null, ...o });

test('écran ↔ ville : l’aller-retour rend le même point ; le nord est en haut', () => {
  const e = ECRANS[0], v: VuePlan = { x: 10, z: -40, k: 2.3 };
  const p = versVille(v, e, versEcran(v, e, { x: -31.5, z: 45 }));
  pres(p.x, -31.5); pres(p.z, 45);
  assert.deepEqual(versEcran(v, e, { x: 10, z: -40 }), { x: e.l / 2, y: e.h / 2 });
  assert.ok(versEcran(v, e, { x: 10, z: -60 }).y < e.h / 2);
});

test('zoom : toute la ville au plus loin, jamais plus près que le maximum, jamais perdu au large', () => {
  for (const e of ECRANS) {
    const v = vueEntiere(e, C), a = versEcran(v, e, { x: C.x, z: C.z }), b = versEcran(v, e, { x: C.x + C.l, z: C.z + C.p });
    assert.ok(a.x >= -0.01 && a.y >= -0.01 && b.x <= e.l + 0.01 && b.y <= e.h + 0.01, 'la ville entière tient dans l’écran');
    pres(v.k, zoomMin(e, C));
    assert.equal(bornerVue({ x: 0, z: 0, k: 999 }, e, C).k, P.zoomMax);
    const loin = bornerVue({ x: 9999, z: -9999, k: P.zoomMax }, e, C), coin = versVille(loin, e, { x: e.l, y: 0 });
    assert.ok(coin.x <= C.x + C.l + 1e-6 && coin.z >= C.z - 1e-6);
  }
});

test('zoomer garde sous le doigt le même endroit ; glisser suit le doigt ; pincer fait les deux', () => {
  const e = ECRANS[2], v: VuePlan = { x: 0, z: 0, k: 3 }, doigt = { x: 300, y: 200 };
  const avant = versVille(v, e, doigt), apres = versVille(zoomerVue(v, 1.5, doigt, e, C), e, doigt);
  pres(avant.x, apres.x); pres(avant.z, apres.z);
  const g = versVille(glisserVue(v, 30, -20, e, C), e, { x: doigt.x + 30, y: doigt.y - 20 });
  pres(avant.x, g.x); pres(avant.z, g.z);
  const p = pincerVue(v, [{ x: 200, y: 300 }, { x: 260, y: 300 }], [{ x: 190, y: 310 }, { x: 280, y: 310 }], e, C);
  pres(p.k, 4.5);
  const milieu = versVille(v, e, { x: 230, y: 300 }), m2 = versVille(p, e, { x: 235, y: 310 });
  pres(milieu.x, m2.x); pres(milieu.z, m2.z);
  assert.equal(vueCentree({ x: 2, z: 30 }, e, C).k, P.zoomMoi);
});

test('au bord : un point trop loin reste montré dans sa direction, à l’intérieur du rectangle', () => {
  const e = { l: 156, h: 104 };
  assert.deepEqual(auBord({ x: 80, y: 50 }, e, 8), { x: 80, y: 50, bord: false });
  const q = auBord({ x: 78, y: -400 }, e, 8);
  assert.equal(q.bord, true); pres(q.x, 78); pres(q.y, 8);
});

test('les quartiers du plan suivent ceux du jeu et couvrent toute la ville', () => {
  const Q = REGLES.monde.newYork.quartiers;
  for (const z of P.zones) assert.ok(z.z2 === 999 || Q.some((q) => q.jusqua === z.z2) || z.z2 === 108, `${z.nom} s’arrête à une limite de quartier`);
  for (const b of V.immeubles) assert.equal(P.zones.filter((q) => b.x >= q.x1 && b.x < q.x2 && b.z >= q.z1 && b.z < q.z2).length, 1, 'un immeuble, un seul quartier');
  const zoneArene = (id: string) => zoneDe(V.immeubles.find((b) => b.arene === id)!).nom;
  assert.deepEqual(Q.map((q) => zoneArene(q.arene.id)), ['Harlem', 'Upper East Side', 'Midtown', 'Greenwich Village', 'Financial District']);
  assert.equal(quartierDe({ x: 0, z: -100 }), 'Central Park');
  assert.equal(new Set(P.zones.map((z) => z.couleur)).size, P.zones.length, 'une couleur par quartier');
});

test('les repères : cinq arènes, six métros, la tour, les lieux ; un élément caché n’y est pas ; la mission passe devant', () => {
  const r = reperes({ mission: 'club', aFaire: new Set(['defi']), caches: new Set(['forge']) });
  assert.equal(r.filter((x) => x.type === 'arene').length, 5);
  assert.equal(r.filter((x) => x.type === 'metro').length, 6);
  assert.equal(r[0].id, 'club'); assert.equal(r[0].mission, true);
  assert.equal(r.find((x) => x.id === 'defi')!.rang, 0);
  assert.ok(!r.some((x) => x.id === 'forge'));
  for (const id of Object.keys(P.lieux)) assert.ok(NY.objets.some((o) => o.id === id), `${id} n’est pas à New York`);
  for (const l of REGLES.monde.newYork.lieux.filter((x) => x.libre)) assert.ok(P.lieux[l.id], `${l.id} n’a pas d’icône sur le plan`);
  for (const i of [P.iconeArene, ...Object.values(P.lieux).map((x) => x.icone)]) assert.ok(existsSync(`public/ui/icones/${i}.webp`), `icône ${i} absente`);
});

test('aucun nom n’en chevauche un autre, ni une icône, à tous les zooms et partout dans la ville', () => {
  const r = reperes({ mission: 'club', aFaire: new Set(['defi', 'lettres', 'vestiaire']) });
  for (const e of ECRANS) for (let k = zoomMin(e, C); k <= P.zoomMax; k *= 1.35) for (const x of [-60, 0, 60]) for (let z = -220; z <= 250; z += 47) {
    const d = disposerPlan(V, r, bornerVue({ x, z, k }, e, C), e, C, largeur, { x: 2, z: 30 });
    const icones = d.reperes.filter((p) => !p.point).map((p) => ({ x: p.x, y: p.y, l: P.icone, h: P.icone }));
    d.noms.forEach((n, i) => {
      assert.ok(n.x - n.l / 2 >= 0 && n.x + n.l / 2 <= e.l && n.y - n.h / 2 >= 0 && n.y + n.h / 2 <= e.h, `${n.texte} sort de l’écran`);
      for (const m of d.noms.slice(i + 1)) assert.ok(!seTouchent(n, m), `${n.texte} touche ${m.texte} (zoom ${k.toFixed(2)})`);
      for (const b of icones) assert.ok(!seTouchent(n, b), `${n.texte} touche une icône (zoom ${k.toFixed(2)})`);
    });
    assert.equal(new Set(d.noms.map((n) => n.id)).size, d.noms.length, 'un nom une seule fois');
  }
});

test('à l’ouverture (téléphone droit) : les neuf quartiers, les cinq arènes et la mission se voient tout de suite', () => {
  for (const e of ECRANS.slice(0, 3)) {
    const d = disposerPlan(V, reperes({ mission: 'club' }), vueEntiere(e, C), e, C, largeur, { x: 2, z: 30 });
    const quartiers = d.noms.filter((n) => n.genre === 'quartier').map((n) => n.texte);
    assert.deepEqual(quartiers.sort(), P.zones.map((z) => z.nom).sort(), `${e.l}×${e.h}`);
    assert.equal(d.reperes.filter((p) => p.repere.type === 'arene' && !p.point).length, 5);
    assert.ok(d.reperes.some((p) => p.repere.mission && !p.point));
  }
});

test('en zoomant, plus de noms apparaissent ; la mission hors de la vue reste montrée au bord', () => {
  const e = ECRANS[1], r = reperes({ mission: 'club' }), noms = (v: VuePlan) => disposerPlan(V, r, v, e, C, largeur).noms.filter((n) => n.genre === 'lieu').length;
  const times = { x: -10, z: 5 };
  const dans = (k: number) => { const v = bornerVue({ ...times, k }, e, C), d = disposerPlan(V, r, v, e, C, largeur); return d.noms.some((n) => n.texte === 'Tableau des quêtes'); };
  assert.equal(dans(zoomMin(e, C)), false); assert.equal(dans(5), true);
  assert.ok(noms(bornerVue({ ...times, k: 3 }, e, C)) >= 5);
  const loin = disposerPlan(V, r, bornerVue({ x: 0, z: 240, k: 5 }, e, C), e, C, largeur).reperes.find((p) => p.repere.mission)!;
  assert.equal(loin.bord, true); assert.ok(loin.y >= 0 && loin.y < P.icone);
});

test('toucher : le repère le plus proche du doigt, ou son nom ; rien dans l’eau', () => {
  const e = ECRANS[1], v = bornerVue({ x: 0, z: 0, k: 4 }, e, C), d = disposerPlan(V, reperes(), v, e, C, largeur);
  const b = d.reperes.find((p) => p.repere.id === 'boutique')!;
  assert.equal(repereTouche(d, { x: b.x + 5, y: b.y - 6 })?.id, 'boutique');
  const nom = d.noms.find((n) => n.id === 'club'); if (nom) assert.equal(repereTouche(d, nom)?.id, 'club');
  assert.equal(repereTouche(disposerPlan(V, reperes(), vueEntiere(e, C), e, C, largeur), { x: 5, y: 5 }), null);
});

test('la mini-carte de ville tient sur le plus petit iPhone ; les autres lieux gardent leur réglage', () => {
  const M = REGLES.monde.miniCarte;
  assert.deepEqual([M.rayon, M.taille, M.periodeMs], [18, 104, 250]);
  assert.ok(M.ville.l > M.taille && M.ville.h >= M.taille && M.ville.metres > M.rayon * 2);
  assert.ok(12 + M.ville.l <= 375 - 128 - 48, 'elle s’arrête avant les ronds de droite (le conseil de JARVIS, à 128 px du bord)');
  assert.ok(P.tailles.lieu >= 12 && P.tailles.quartier >= 12, 'jamais de lettres sous 12 px');
});
