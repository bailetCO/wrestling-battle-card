// Quêtes journalières : tirage du jour, progression, récompenses, quêtes uniques, changement à 5 $.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { creerHasard } from '../src/moteur/hasard';
import { depuisSauvegarde, nouvelleCollection, type Collection } from '../src/page/collection';
import { QUETES, changerQuete, noterQuete, queteDe, quetesDuJour, type EvenementQuete } from '../src/page/quetes';

const h = creerHasard(4);
const combat = (o: Partial<Extract<EvenementQuete, { type: 'combat' }>> = {}): EvenementQuete => ({
  type: 'combat', mode: 'arene', gagne: true, niveau: 'normal', auto: false, tombe: false, ecart: 4, points: 6,
  nation: 'usa', niveauCarte: 'rare', feintes: 0, contres: 0, champion: false, ...o,
});
const avecNiveau = (medailles: number) => { const c = nouvelleCollection(); c.idCoach = 'coach-test'; c.medailles = medailles; return c; };

test('quêtes : 3 par jour, une facile (ou unique), une moyenne, une difficile, adaptées au niveau', () => {
  for (const m of [0, 30, 60, 150]) {
    const c = avecNiveau(m);
    c.quetes.uniques = QUETES.filter((q) => q.difficulte === 'unique').map((q) => q.id); // plus d'unique
    const l = quetesDuJour(c, '2026-11-25');
    assert.equal(l.length, 3);
    assert.equal(new Set(l.map((q) => q.id)).size, 3);
    for (const q of l) assert.ok(queteDe(q.id).niveauMin <= 1 + Math.floor(m / 15));
    if (m >= 30) assert.deepEqual(l.map((q) => queteDe(q.id).difficulte), ['facile', 'moyenne', 'difficile']);
  }
});

test('quêtes : même jour = mêmes quêtes ; nouveau jour = nouvelles quêtes, les anciennes disparaissent', () => {
  const c = avecNiveau(60);
  const a = quetesDuJour(c, '2026-11-25').map((q) => q.id);
  assert.deepEqual(quetesDuJour(c, '2026-11-25').map((q) => q.id), a);
  c.quetes.liste[1].progres = 1;
  const jours = ['2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29'].map((j) => quetesDuJour(c, j).map((q) => q.id).join());
  assert.ok(jours.some((x) => x !== a.join()));
  assert.ok(c.quetes.liste.every((q) => q.progres === 0));
});

test('quêtes uniques : une par jour tant qu\'il en reste, jamais deux fois ; validée tout de suite si déjà remplie', () => {
  const c = avecNiveau(0);
  c.bonusTutoriel = true; // tutoriel déjà fini : « Finir le tutoriel » se valide dès la première vérification
  const l = quetesDuJour(c, '2026-11-25');
  assert.equal(l[0].id, 'u-tutoriel');
  const r = noterQuete(c, { type: 'etat' }, '2026-11-25', h);
  assert.equal(r.length, 1);
  assert.equal(r[0].boosters.length, 1);
  assert.deepEqual(c.quetes.uniques, ['u-tutoriel']);
  const l2 = quetesDuJour(c, '2026-11-26');
  assert.notEqual(l2[0].id, 'u-tutoriel');
  assert.equal(queteDe(l2[0].id).difficulte, 'unique');
});

test('quêtes : progression, récompenses (5 $ / 10 $ + 1 médaille / booster + 2 médailles) et bonus des 3', () => {
  const c = avecNiveau(60);
  c.quetes.uniques = QUETES.filter((q) => q.difficulte === 'unique').map((q) => q.id);
  quetesDuJour(c, '2026-11-25');
  c.quetes.liste = [
    { id: 'gagner-1', param: '', progres: 0, faite: false },
    { id: 'gagner-3', param: '', progres: 0, faite: false },
    { id: 'fort', param: '', progres: 0, faite: false },
  ];
  const d0 = c.dollars, m0 = c.medailles;
  const r1 = noterQuete(c, combat(), '2026-11-25', h);
  assert.deepEqual(r1.map((x) => x.dollars), [5]);
  noterQuete(c, combat({ gagne: false }), '2026-11-25', h);
  noterQuete(c, combat(), '2026-11-25', h);
  const r3 = noterQuete(c, combat({ niveau: 'fort', auto: true }), '2026-11-25', h); // 3e victoire ; fort mais en auto
  assert.equal(r3.length, 1);
  assert.equal(c.quetes.liste[1].faite, true);
  assert.equal(c.quetes.liste[2].faite, false);
  const r4 = noterQuete(c, combat({ niveau: 'fort' }), '2026-11-25', h);
  assert.equal(r4.length, 2); // quête difficile + bonus
  assert.equal(r4[0].boosters.length, 1);
  assert.equal(r4[1].boosters[0].type, 'epique'); // bonus des 3 quêtes : booster épique depuis le 28/11/2026
  assert.equal(c.medailles - m0, 1 + 2);
  assert.ok(c.dollars - d0 >= 15);
  assert.deepEqual(noterQuete(c, combat(), '2026-11-25', h), []); // plus rien à gagner
  // Audit P2 (30/11/2026) : épique seulement la 1re fois de la semaine, ensuite un booster rare.
  const finirLeJour = (jour: string) => {
    quetesDuJour(c, jour);
    c.quetes.liste = [{ id: 'gagner-1', param: '', progres: 0, faite: false }, { id: 'gagner-3', param: '', progres: 2, faite: false }, { id: 'fort', param: '', progres: 0, faite: false }];
    return noterQuete(c, combat({ niveau: 'fort' }), jour, h).at(-1)!;
  };
  assert.equal(finirLeJour('2026-11-26').boosters[0].type, 'rare'); // même semaine (lundi 23 au dimanche 29)
  assert.equal(finirLeJour('2026-11-30').boosters[0].type, 'epique'); // lundi : nouvelle semaine
  assert.equal(finirLeJour('2026-12-01').boosters[0].type, 'rare');
  assert.equal(depuisSauvegarde(JSON.parse(JSON.stringify(c))).quetes.semaineEpique, c.quetes.semaineEpique);
});

test('quêtes : série « 3 d\'affilée contre le fort » remise à zéro par une défaite', () => {
  const c = avecNiveau(150);
  quetesDuJour(c, '2026-11-25');
  c.quetes.liste = [{ id: 'serie-fort', param: '', progres: 0, faite: false }];
  noterQuete(c, combat({ niveau: 'fort' }), '2026-11-25', h);
  noterQuete(c, combat({ niveau: 'fort' }), '2026-11-25', h);
  noterQuete(c, combat({ niveau: 'fort', gagne: false }), '2026-11-25', h);
  assert.equal(c.quetes.liste[0].progres, 0);
});

test('changer une quête : une fois par jour, 5 pièces, jamais une quête unique', () => {
  const c = avecNiveau(60);
  c.bonusTutoriel = false;
  const l = quetesDuJour(c, '2026-11-25');
  assert.equal(queteDe(l[0].id).difficulte, 'unique');
  c.dollars = 20;
  assert.match(changerQuete(c, '2026-11-25', 0)!, /unique/);
  const avant = l[1].id;
  assert.equal(changerQuete(c, '2026-11-25', 1), null);
  assert.equal(c.dollars, 20 - REGLES.quetes.prixChangement);
  assert.notEqual(c.quetes.liste[1].id, avant);
  assert.equal(queteDe(c.quetes.liste[1].id).difficulte, 'moyenne');
  assert.match(changerQuete(c, '2026-11-25', 2)!, /déjà changé/);
  const d = avecNiveau(60);
  quetesDuJour(d, '2026-11-25');
  d.dollars = 4;
  assert.match(changerQuete(d, '2026-11-25', 2)!, /5 pièces/);
});

test('quêtes gardées dans la sauvegarde', () => {
  const c: Collection = avecNiveau(30);
  quetesDuJour(c, '2026-11-25');
  c.quetes.uniques = ['u-club'];
  const d = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.deepEqual(d.quetes, c.quetes);
});

test('nouvelles quêtes : Enchaînement, combos, chaîne brisée, second souffle, durée infinie', () => {
  const av = (id: string, ev: EvenementQuete) => queteDe(id).avance!(ev, '');
  assert.equal(av('ench-jouer', combat({ enchainement: true, gagne: false })), 1);
  assert.equal(av('ench-jouer', combat()), 0);
  assert.equal(av('combos-3', combat({ combos: 2 })), 2);
  assert.equal(av('chaine-2', combat({ ruptures: 1 })), 1);
  assert.equal(av('souffle-gagne', combat({ souffle: true })), 1);
  assert.equal(av('souffle-gagne', combat({ souffle: true, gagne: false })), 0);
  assert.equal(av('souffle-gagne', combat({ souffle: true, auto: true })), 0);
  assert.equal(av('infini', combat({ infini: true })), 1);
  assert.equal(av('infini', combat({ infini: true, auto: true })), 0);
  assert.equal(av('ench-3', combat({ enchainement: true })), 1);
  assert.equal(av('ench-3', combat({ enchainement: true, gagne: false })), 0);
});

test('quêtes uniques : première action de Champion par fusion, les 4 combos différents', async () => {
  const { LUTTEURS } = await import('../src/moteur/config');
  const c = nouvelleCollection();
  const commune = LUTTEURS.find((l) => l.rarete === 'commune')!;
  c.exemplaires[commune.id] = 1;
  assert.equal(queteDe('u-action-champion').etat!(c), false);
  c.grades[commune.id] = 5; // commune montée Champion du Monde
  assert.equal(queteDe('u-action-champion').etat!(c), true);
  assert.equal(queteDe('u-4-combos').etat!(c), false);
  c.combosVus = ['Passage arrière amenée au sol', 'Contre-temps', 'Enchaînement aux jambes', 'Esquive et relance'];
  assert.equal(queteDe('u-4-combos').etat!(c), true);
  assert.deepEqual(depuisSauvegarde(JSON.parse(JSON.stringify(c))).combosVus, c.combosVus);
});

test('quêtes du rival et de la durée infinie', () => {
  const av = (id: string, ev: EvenementQuete) => queteDe(id).avance!(ev, '');
  assert.equal(av('rival-1', combat({ rival: true })), 1);
  assert.equal(av('rival-1', combat({ rival: true, auto: true })), 0);
  assert.equal(av('tenir-30', combat({ infini: true, tours: 31, gagne: false })), 1);
  assert.equal(av('tenir-30', combat({ infini: true, tours: 25 })), 0);
  assert.equal(av('infini-40', combat({ infini: true, tours: 40 })), 1);
  assert.equal(av('infini-40', combat({ infini: true, tours: 39 })), 0);
  const c = nouvelleCollection();
  assert.equal(queteDe('u-rival-champion').etat!(c), false);
  c.rival.grade = 4;
  assert.equal(queteDe('u-rival-champion').etat!(c), true);
});

test('quête « Faire une fusion » : proposée seulement si une fusion est prête ou presque', async () => {
  const { fusionAPortee } = await import('../src/page/quetes');
  const { nouvelleCollection } = await import('../src/page/collection');
  const c = nouvelleCollection();
  c.exemplaires = { 'europe-7': 3 }; // commune : 5 exemplaires pour passer Rare, il manque 2 doubles
  assert.equal(fusionAPortee(c), false);
  c.exemplaires['europe-7'] = 4; // il manque 1 double : presque prête
  assert.equal(fusionAPortee(c), true);
});

test('« ! » des quêtes du jour : seulement quand il y a du nouveau (nouvelles quêtes, quête réussie)', async () => {
  const { quetesNouvelles, quetesVues, quetesDuJour } = await import('../src/page/quetes');
  const { nouvelleCollection } = await import('../src/page/collection');
  const c = nouvelleCollection();
  quetesDuJour(c, '2026-11-30');
  assert.equal(quetesNouvelles(c), true); // nouvelles quêtes du jour
  quetesVues(c);
  quetesDuJour(c, '2026-11-30');
  assert.equal(quetesNouvelles(c), false); // en cours, rien de nouveau
  quetesDuJour(c, '2026-12-01');
  assert.equal(quetesNouvelles(c), true); // réactualisation du lendemain
});

// Correctif 0.108.1 (atelier de nuit) : la quête unique du jour ne se change pas, une quête impossible bloquait la file.
test('quêtes uniques : « étoile » et « action de Champion » seulement à portée ; une carte montée Champion compte', async () => {
  const { LUTTEURS, gradeMaxDe, niveauCarte } = await import('../src/moteur');
  const c = avecNiveau(15 * 3); // niveau 4 : « étoile » (niv. 2) et « action de Champion » (niv. 3) accessibles
  c.quetes.uniques = ['u-tutoriel', 'u-30-cartes'];
  const unique = quetesDuJour(c, '2026-12-06')[0].id;
  assert.ok(!['u-etoile', 'u-action-champion'].includes(unique), `quête tirée : ${unique}`);
  // Une carte au niveau maximum : l'étoile devient possible (et c'est la première unique restante).
  const l = LUTTEURS.find((x) => niveauCarte(x, gradeMaxDe(x)) === 'champion')!;
  c.exemplaires[l.id] = 2;
  c.grades[l.id] = gradeMaxDe(l);
  c.quetes.jour = '';
  assert.equal(quetesDuJour(c, '2026-12-07')[0].id, 'u-etoile');
  assert.ok(queteDe('u-champion').etat!(c), 'carte montée Champion acceptée');
});

// 0.120.2 (rapport de nuit, P4) : la nation de la quête « Gagner avec un coach de… » est tirée parmi ses cartes.
test('quête nation : tirée parmi les nations de ses cartes', async () => {
  const { LUTTEURS } = await import('../src/moteur/config');
  const turc = LUTTEURS.find((l) => l.nation === 'turquie')!;
  for (let j = 1; j <= 20; j++) {
    const c = avecNiveau(200);
    c.exemplaires = { [turc.id]: 1 };
    const jour = `2026-12-${String(j).padStart(2, '0')}`;
    const q = quetesDuJour(c, jour).find((x) => x.id === 'nation');
    if (q) assert.equal(q.param, 'turquie');
  }
});

// 0.120.2 (rapport de nuit, P7) : la quête unique se valide avec le plus gros bonus d'équipe.
test('quête u-nation-10 : réussie avec le plus gros bonus d\'équipe', async () => {
  const { LUTTEURS } = await import('../src/moteur/config');
  const { ETAPES } = await import('../src/page/histoire');
  const palier = REGLES.equipe.paliers[REGLES.equipe.paliers.length - 1];
  const q = QUETES.find((x) => x.id === 'u-nation-10')!;
  const c = avecNiveau(200);
  c.histoire.etape = ETAPES.length; // toutes les places de Mon équipe ouvertes
  const turcs = LUTTEURS.filter((l) => l.nation === 'turquie').slice(0, palier.cartes);
  assert.equal(turcs.length, palier.cartes);
  for (const l of turcs) c.exemplaires[l.id] = 1;
  c.equipe = { lutteurs: turcs.slice(0, -1).map((l) => l.id), coach: turcs[turcs.length - 1].id };
  assert.equal(q.etat!(c), true);
  c.equipe = { lutteurs: turcs.slice(0, 2).map((l) => l.id), coach: null };
  assert.equal(q.etat!(c), false);
  assert.match(q.texte(''), new RegExp(`\\+${palier.bonus} %`));
});
