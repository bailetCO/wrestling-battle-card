// Les deux arbitres du monde ouvert (src/moteur/arbitre.ts, textes : src/moteur/reglement-lutte.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES, LECONS_ARBITRE, QUESTIONS_ARBITRE, arbitreRepondu, arbitreVide, lecon, lireArbitre, lireObjet, pageLecons, questionDuJour, recompenseArbitre, repondreArbitre, reponsesDuJour, serieArbitre, type EtatArbitre } from '../src/moteur';
import { alertesMonde } from '../src/moteur/monde';
import { LIEUX } from '../src/monde/lieux';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';

const A = REGLES.arbitre, J = '2026-12-08', DEMAIN = '2026-12-09', APRES = '2026-12-10';
const bonne = (jour: string) => reponsesDuJour(jour).findIndex((r) => r.juste);
const mauvaise = (jour: string) => reponsesDuJour(jour).findIndex((r) => !r.juste);

test('Arbitre, textes : chaque question a 3 réponses différentes, une règle expliquée, et des textes courts', () => {
  assert.ok(QUESTIONS_ARBITRE.length >= 21, 'au moins trois semaines de questions');
  assert.equal(new Set(QUESTIONS_ARBITRE.map((q) => q.question)).size, QUESTIONS_ARBITRE.length);
  for (const q of QUESTIONS_ARBITRE) {
    assert.equal(new Set(q.reponses).size, 3, q.question);
    assert.ok(q.question.endsWith('?') && q.question.length <= 150, q.question);
    assert.ok(q.regle.length > 20 && q.regle.length <= 170 && q.regle.endsWith('.'), q.regle);
    for (const r of q.reponses) assert.ok(r.length <= 80, r);
  }
  assert.ok(LECONS_ARBITRE.length >= 6);
  for (const l of LECONS_ARBITRE) assert.ok(l.titre.length <= 24 && l.texte.length <= 240, l.titre);
});

test('Arbitre : une question par jour, la même pour tous, une nouvelle chaque jour ; la bonne réponse change de place', () => {
  assert.equal(questionDuJour(J), questionDuJour(J));
  assert.notEqual(questionDuJour(J), questionDuJour(DEMAIN));
  const places = new Set<number>(), vues = new Set<string>();
  for (let d = new Date(`${J}T12:00:00Z`), i = 0; i < QUESTIONS_ARBITRE.length; i++, d.setUTCDate(d.getUTCDate() + 1)) {
    const j = d.toISOString().slice(0, 10), r = reponsesDuJour(j);
    vues.add(questionDuJour(j).question);
    assert.equal(r.filter((x) => x.juste).length, 1);
    assert.equal(r.find((x) => x.juste)!.texte, questionDuJour(j).reponses[0]);
    places.add(bonne(j));
  }
  assert.equal(vues.size, QUESTIONS_ARBITRE.length, 'toutes les questions passent avant de revenir');
  assert.equal(places.size, 3);
});

test('Arbitre, récompenses : des pièces qui montent avec la série, plafonnées ; un objet tous les 7 jours', () => {
  assert.deepEqual(recompenseArbitre(0), { pieces: 0, objetNiveau: 0 });
  assert.deepEqual(recompenseArbitre(1), { pieces: A.pieces, objetNiveau: 0 });
  assert.deepEqual(recompenseArbitre(2), { pieces: A.pieces + A.piecesParJour, objetNiveau: 0 });
  assert.deepEqual(recompenseArbitre(7), { pieces: A.piecesMax, objetNiveau: 1 });
  assert.deepEqual(recompenseArbitre(8), { pieces: A.piecesMax, objetNiveau: 0 });
  assert.equal(recompenseArbitre(14).objetNiveau, 1);
  assert.equal(recompenseArbitre(28).objetNiveau, 2);
  for (let s = 1; s < 60; s++) assert.ok(recompenseArbitre(s).pieces <= A.piecesMax && recompenseArbitre(s).pieces >= recompenseArbitre(Math.max(1, s - 1)).pieces);
});

test('Arbitre : bonne réponse jour après jour, la série monte ; une seule réponse par jour', () => {
  const r1 = repondreArbitre(undefined, J, bonne(J), () => 0);
  assert.deepEqual([r1.compte, r1.juste, r1.serie, r1.pieces, r1.objet], [true, true, 1, A.pieces, null]);
  assert.ok(arbitreRepondu(r1.etat, J) && !arbitreRepondu(r1.etat, DEMAIN));
  const encore = repondreArbitre(r1.etat, J, bonne(J), () => 0);
  assert.deepEqual([encore.compte, encore.pieces, encore.objet, encore.etat], [false, 0, null, r1.etat]);
  const r2 = repondreArbitre(r1.etat, DEMAIN, bonne(DEMAIN), () => 0);
  assert.deepEqual([r2.serie, r2.pieces], [2, A.pieces + A.piecesParJour]);
});

test('Arbitre : une mauvaise réponse, ou un jour sans répondre, remet la série à zéro', () => {
  const lance: EtatArbitre = { jour: J, serie: 5, juste: true };
  const rate = repondreArbitre(lance, DEMAIN, mauvaise(DEMAIN), () => 0);
  assert.deepEqual([rate.compte, rate.juste, rate.serie, rate.pieces, rate.objet], [true, false, 0, 0, null]);
  assert.equal(repondreArbitre(rate.etat, APRES, bonne(APRES), () => 0).serie, 1);
  assert.equal(serieArbitre(lance, DEMAIN), 5);
  assert.equal(serieArbitre(lance, APRES), 0, 'un jour manqué');
  assert.equal(repondreArbitre(lance, APRES, bonne(APRES), () => 0).serie, 1);
  assert.equal(repondreArbitre(undefined, J, 99, () => 0).juste, false, 'réponse inconnue : fausse');
});

test('Arbitre : au 7e jour de série, un objet classique de niveau I ; au 28e, de niveau II', () => {
  const r7 = repondreArbitre({ jour: J, serie: 6, juste: true }, DEMAIN, bonne(DEMAIN), () => 0.5);
  assert.equal(r7.serie, 7);
  assert.equal(lireObjet(r7.objet!)?.niveau, 1);
  const r28 = repondreArbitre({ jour: J, serie: 27, juste: true }, DEMAIN, bonne(DEMAIN), () => 0.999);
  assert.equal(lireObjet(r28.objet!)?.niveau, 2);
});

test('Arbitre de l’entraînement : des sujets par pages qui tournent en rond, et des leçons qui s’enchaînent', () => {
  const vus = new Set<number>();
  let p = 0;
  for (let i = 0; i < 10; i++) { const x = pageLecons(p); assert.ok(x.sujets.length >= 1 && x.sujets.length <= A.sujetsParPage); x.sujets.forEach((s) => vus.add(s.rang)); p = x.suivante; }
  assert.equal(vus.size, LECONS_ARBITRE.length, 'tous les sujets sont proposés');
  assert.equal(lecon(0).lecon, LECONS_ARBITRE[0]);
  assert.equal(lecon(LECONS_ARBITRE.length - 1).suivante, 0);
  for (let r = 0; r < LECONS_ARBITRE.length; r++) assert.ok(pageLecons(lecon(r).page).sujets.some((s) => s.rang === r), `leçon ${r} : sa page la contient`);
});

test('Arbitre : les deux personnages sont dans le monde, l’alerte s’éteint une fois la question répondue, et la sauvegarde garde la série', () => {
  assert.ok(LIEUX.competition.objets.some((b) => b.id === A.perso));
  assert.ok(LIEUX.club.objets.some((b) => b.id === A.persoLecon));
  const base = { cadeau: false, aOuvrir: 0 };
  assert.deepEqual(alertesMonde({ ...base, arbitre: true }, LIEUX, 'competition'), [A.perso]);
  assert.deepEqual(alertesMonde({ ...base, arbitre: false }, LIEUX, 'competition'), []);
  assert.deepEqual(lireArbitre(undefined), arbitreVide());
  assert.deepEqual(lireArbitre({ jour: 3, serie: -2, juste: 'oui' }), arbitreVide());
  const c = nouvelleCollection();
  c.arbitre = { jour: J, serie: 4, juste: true };
  assert.deepEqual(depuisSauvegarde(JSON.parse(JSON.stringify(c))).arbitre, { jour: J, serie: 4, juste: true });
  assert.equal(depuisSauvegarde(JSON.parse(JSON.stringify(nouvelleCollection()))).arbitre, undefined);
});
