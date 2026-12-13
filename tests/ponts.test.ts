// Les ponts et leurs gardiens fantômes (src/moteur/ponts.ts) : un test par règle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES, type ReglesPonts, finGardien, gardienBattu, gardienDe, gardienSuivant, gardiensBattus, gardiensDuPont, gardiensPartis, lireObjet, lirePonts, pontLibre, trouverLutteur } from '../src/moteur';
import { LIEUX } from '../src/monde/lieux';

// Un pont d'essai à deux gardiens, pour les règles d'ordre (le premier pont du jeu n'en a qu'un).
const PONT = 'pont-essai';
const R: ReglesPonts = { [PONT]: { gardiens: [
  { perso: 'essai-un', nom: 'Un', carte: 'classique-tengiz', niveau: 'facile', grade: 1, pieces: 40, texte: 'Premier gardien du pont.' },
  { perso: 'essai-deux', nom: 'Deux', carte: 'classique-pedro', niveau: 'normal', grade: 1, pieces: 40, objetNiveau: 1, texte: 'Second gardien du pont.' },
] } };
const [un, deux] = gardiensDuPont(PONT, R);

test('Pont : 1 à 3 gardiens par pont, chacun avec une carte qui existe et des pièces à gagner', () => {
  for (const [pont, p] of Object.entries(REGLES.ponts)) {
    assert.ok(p.gardiens.length >= 1 && p.gardiens.length <= 3, pont);
    for (const g of p.gardiens) { assert.ok(trouverLutteur(g.carte), g.carte); assert.ok(g.pieces > 0); assert.ok(g.texte.length > 10); }
  }
});

test('Pont de l\'Île Montagne : un seul fantôme, Tengiz, facile, 40 pièces et un objet I', () => {
  const g = gardiensDuPont('pont-montagne');
  assert.deepEqual(g.map((x) => [x.perso, x.niveau, x.pieces, x.objetNiveau]), [['fantome-tengiz', 'facile', 40, 1]]);
  const r = finGardien(undefined, 'fantome-tengiz', true, () => 0.5);
  assert.equal(r.pieces, 40);
  assert.equal(lireObjet(r.objet ?? '')?.niveau, 1);
  assert.equal(pontLibre(r.etat, 'pont-montagne'), true);
});

test('Pont : au départ rien n\'est battu, le premier gardien attend', () => {
  assert.equal(gardiensBattus(undefined, PONT, R), 0);
  assert.equal(gardienSuivant(undefined, PONT, R)?.perso, un.perso);
  assert.equal(pontLibre(undefined, PONT, R), false);
  assert.deepEqual(gardiensPartis(undefined, R), []);
});

test('Pont : une victoire bat le gardien, donne ses pièces, et le suivant attend', () => {
  const r = finGardien(undefined, un.perso, true, () => 0, R);
  assert.equal(r.pieces, 40);
  assert.equal(r.objet, null);
  assert.equal(gardiensBattus(r.etat, PONT, R), 1);
  assert.equal(gardienBattu(r.etat, un.perso, R), true);
  assert.equal(gardienBattu(r.etat, deux.perso, R), false);
  assert.equal(gardienSuivant(r.etat, PONT, R)?.perso, deux.perso);
  assert.deepEqual(gardiensPartis(r.etat, R), [un.perso]);
});

test('Pont : une défaite ne change rien et ne rapporte rien', () => {
  const r = finGardien({ [PONT]: 1 }, deux.perso, false, () => 0, R);
  assert.deepEqual(r, { etat: { [PONT]: 1 }, pieces: 0, objet: null, passe: false, conseil: null });
});

test('Pont : le dernier gardien donne en plus un objet classique de niveau I, et le pont est libre', () => {
  for (const h of [0, 0.5, 0.999]) {
    const r = finGardien({ [PONT]: 1 }, deux.perso, true, () => h, R);
    assert.equal(r.pieces, 40);
    const o = lireObjet(r.objet ?? '');
    assert.ok(o && o.niveau === 1 && !o.marque, String(r.objet));
    assert.equal(pontLibre(r.etat, PONT, R), true);
    assert.equal(gardienSuivant(r.etat, PONT, R), null);
  }
});

test('Pont : on ne gagne rien deux fois sur le même gardien, ni en sautant un gardien', () => {
  assert.equal(finGardien({ [PONT]: 1 }, un.perso, true, () => 0, R).pieces, 0);
  const saut = finGardien(undefined, deux.perso, true, () => 0, R);
  assert.equal(saut.pieces, 0);
  assert.equal(gardiensBattus(saut.etat, PONT, R), 0);
});

test('Pont : la lecture d\'une sauvegarde borne les valeurs et ignore les ponts inconnus', () => {
  assert.deepEqual(lirePonts({ 'pont-montagne': 9, autre: 2, x: 'a' }), { 'pont-montagne': 1 });
  assert.deepEqual(lirePonts({ 'pont-montagne': -3 }), { 'pont-montagne': 0 });
  assert.deepEqual(lirePonts(null), {});
});

test('Pont : gardienDe retrouve le pont et la place d\'un fantôme', () => {
  assert.deepEqual({ pont: gardienDe(deux.perso, R)?.pont, rang: gardienDe(deux.perso, R)?.rang }, { pont: PONT, rang: 1 });
  assert.equal(gardienDe('fantome-tengiz')?.pont, 'pont-montagne');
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
    // deux passages vers une île ; la Route des Nations n'en a qu'un : son autre bout ouvre la Carrière
    const sorties = lieu.objets.filter((o) => o.vers);
    assert.equal(sorties.length + lieu.objets.filter((o) => o.plat && o.ecran).length, 2);
    for (const s of sorties) assert.ok(LIEUX[s.vers!.lieu]?.objets.some((o) => o.id === s.vers!.objet && o.vers?.lieu === pont), s.id);
  }
});

test('Ponts des îles, réglages : de plus en plus durs (1, 2 puis 3 fantômes), cartes qui existent, un objet au dernier', async () => {
  const { trouverLutteur } = await import('../src/moteur');
  const P = REGLES.ponts;
  assert.deepEqual([P['pont-competition'], P['pont-sociale'], P['pont-sable']].map((p) => p.gardiens.length), [1, 2, 3]);
  assert.equal(P['pont-competition'].gardiens[0].carte, 'classique-pedro');
  for (const id of ['pont-competition', 'pont-sociale', 'pont-sable'] as const) {
    const g = P[id].gardiens as readonly { carte: string; pieces: number; objetNiveau?: number; perso: string }[];
    for (const x of g) { assert.ok(trouverLutteur(x.carte), x.carte); assert.match(x.perso, /^fantome-/); }
    assert.ok(g[g.length - 1].objetNiveau, `${id} : le dernier fantôme donne un objet`);
    assert.ok(g.slice(0, -1).every((x) => !x.objetNiveau), `${id} : seul le dernier donne un objet`);
  }
  const sable = P['pont-sable'].gardiens;
  assert.equal(sable[2].niveau, 'fort');
  assert.ok(sable.every((g) => g.pieces === 80) && P['pont-sociale'].gardiens.every((g) => g.pieces === 60));
  // aucun personnage n'est gardien de deux ponts
  const tous = Object.values(P).flatMap((p) => p.gardiens.map((g) => g.perso));
  assert.equal(new Set(tous).size, tous.length);
});
