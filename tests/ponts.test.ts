// Les ponts et leurs gardiens fantômes (src/moteur/ponts.ts) : un test par règle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES, finGardien, gardienBattu, gardienDe, gardienSuivant, gardiensBattus, gardiensDuPont, gardiensPartis, lireObjet, lirePonts, pontLibre, trouverLutteur } from '../src/moteur';
import { LIEUX } from '../src/monde/lieux';

const PONT = 'pont-montagne';
const [un, deux] = gardiensDuPont(PONT);

test('Pont : 1 à 3 gardiens par pont, chacun avec une carte qui existe et des pièces à gagner', () => {
  for (const [pont, p] of Object.entries(REGLES.ponts)) {
    assert.ok(p.gardiens.length >= 1 && p.gardiens.length <= 3, pont);
    for (const g of p.gardiens) { assert.ok(trouverLutteur(g.carte), g.carte); assert.ok(g.pieces > 0); assert.ok(g.texte.length > 10); }
  }
});

test('Pont : le premier pont est gardé par Tengiz puis Pedro, 40 pièces chacun, un objet I pour le dernier', () => {
  assert.deepEqual(gardiensDuPont(PONT).map((g) => g.perso), ['fantome-tengiz', 'fantome-pedro']);
  assert.deepEqual(gardiensDuPont(PONT).map((g) => g.pieces), [40, 40]);
  assert.equal(un.objetNiveau, undefined);
  assert.equal(deux.objetNiveau, 1);
});

test('Pont : au départ rien n\'est battu, le premier gardien attend', () => {
  assert.equal(gardiensBattus(undefined, PONT), 0);
  assert.equal(gardienSuivant(undefined, PONT)?.perso, un.perso);
  assert.equal(pontLibre(undefined, PONT), false);
  assert.deepEqual(gardiensPartis(undefined), []);
});

test('Pont : une victoire bat le gardien, donne ses pièces, et le suivant attend', () => {
  const r = finGardien(undefined, un.perso, true, () => 0);
  assert.equal(r.pieces, 40);
  assert.equal(r.objet, null);
  assert.equal(gardiensBattus(r.etat, PONT), 1);
  assert.equal(gardienBattu(r.etat, un.perso), true);
  assert.equal(gardienBattu(r.etat, deux.perso), false);
  assert.equal(gardienSuivant(r.etat, PONT)?.perso, deux.perso);
  assert.deepEqual(gardiensPartis(r.etat), [un.perso]);
});

test('Pont : une défaite ne change rien et ne rapporte rien', () => {
  const r = finGardien({ [PONT]: 1 }, deux.perso, false, () => 0);
  assert.deepEqual(r, { etat: { [PONT]: 1 }, pieces: 0, objet: null });
});

test('Pont : le dernier gardien donne en plus un objet classique de niveau I, et le pont est libre', () => {
  for (const h of [0, 0.5, 0.999]) {
    const r = finGardien({ [PONT]: 1 }, deux.perso, true, () => h);
    assert.equal(r.pieces, 40);
    const o = lireObjet(r.objet ?? '');
    assert.ok(o && o.niveau === 1 && !o.marque, String(r.objet));
    assert.equal(pontLibre(r.etat, PONT), true);
    assert.equal(gardienSuivant(r.etat, PONT), null);
  }
});

test('Pont : on ne gagne rien deux fois sur le même gardien, ni en sautant un gardien', () => {
  assert.equal(finGardien({ [PONT]: 1 }, un.perso, true, () => 0).pieces, 0);
  const saut = finGardien(undefined, deux.perso, true, () => 0);
  assert.equal(saut.pieces, 0);
  assert.equal(gardiensBattus(saut.etat, PONT), 0);
});

test('Pont : la lecture d\'une sauvegarde borne les valeurs et ignore les ponts inconnus', () => {
  assert.deepEqual(lirePonts({ [PONT]: 9, autre: 2, x: 'a' }), { [PONT]: 2 });
  assert.deepEqual(lirePonts({ [PONT]: -3 }), { [PONT]: 0 });
  assert.deepEqual(lirePonts(null), {});
});

test('Pont : gardienDe retrouve le pont et la place d\'un fantôme', () => {
  assert.deepEqual({ pont: gardienDe(deux.perso)?.pont, rang: gardienDe(deux.perso)?.rang }, { pont: PONT, rang: 1 });
  assert.equal(gardienDe('club-malik'), null);
});

test('Pont, dans le monde : chaque gardien est posé sur son pont, barre toute la largeur, et le pont mène d\'une île à l\'autre', () => {
  for (const pont of Object.keys(REGLES.ponts)) {
    const lieu = LIEUX[pont];
    assert.ok(lieu?.limite, pont);
    const zs = gardiensDuPont(pont).map((g) => {
      const b = lieu.objets.find((o) => o.id === g.perso);
      assert.ok(b && b.gardien && !b.rond && b.l >= lieu.limite!.l, g.perso);
      return b!.z;
    });
    // dans l'ordre depuis le départ (au sud) : le premier gardien est le plus au sud
    assert.deepEqual(zs, [...zs].sort((a, b) => b - a));
    assert.ok(lieu.depart.z > zs[0]);
    const sorties = lieu.objets.filter((o) => o.vers);
    assert.equal(sorties.length, 2);
    for (const s of sorties) assert.ok(LIEUX[s.vers!.lieu]?.objets.some((o) => o.id === s.vers!.objet && o.vers?.lieu === pont), s.id);
  }
});
