// Le premier lancement (étape 4 du menu Prime Time, Corentin, 17/12/2026) : « As-tu déjà fait de la lutte ? », puis le premier
// entraînement guidé du Tapis Libre. Règles : src/moteur/premier-lancement.ts ; réponses : REGLES.primeTime.premier.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { lireExperience, premierLancementAFaire, reglagesExperience } from '../src/moteur/premier-lancement';
import { ETAPES, guideNeuf, sauterEtape, texteEtape } from '../src/moteur/tapis-libre-guide';
import { tapisNeuf } from '../src/moteur/tapis-libre';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';

const P = REGLES.primeTime.premier;
const lire = (f: string) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');

test('six réponses, et chacune règle le niveau de l’ordinateur et la longueur des explications (choix de Corentin)', () => {
  assert.equal(P.reponses.length, 6);
  assert.deepEqual(reglagesExperience('jamais'), { niveau: 0, court: false });
  assert.deepEqual(reglagesExperience('fan'), { niveau: 0, court: false });
  assert.deepEqual(reglagesExperience('lutteur'), { niveau: 2, court: true }, 'un lutteur : l’ordinateur difficile et des explications courtes');
  assert.deepEqual(reglagesExperience(undefined), { niveau: 0, court: false }, 'sans réponse : un débutant');
  for (const r of P.reponses) assert.ok(r.niveau >= 0 && r.niveau <= 2, r.id);
  assert.equal(lireExperience('je ne sais pas'), undefined);
  assert.equal(lireExperience('lutte'), 'lutte');
});

test('le premier lancement attend tant qu’il n’y a pas de réponse ou que le premier entraînement n’est pas fini', () => {
  assert.equal(premierLancementAFaire({}), true);
  assert.equal(premierLancementAFaire({ experienceLutte: 'jamais' }), true);
  assert.equal(premierLancementAFaire({ experienceLutte: 'jamais', premierEntrainement: true }), false);
});

test('le guide de Cocoach : une phrase courte pour chaque étape, « Passer l’étape » avance d’une étape puis finit', () => {
  for (let i = 0; i < ETAPES.length; i++) {
    assert.ok(ETAPES[i].court && ETAPES[i].court!.length < ETAPES[i].texte.length, `${ETAPES[i].id} : la phrase courte est plus courte`);
    assert.equal(texteEtape(i, false), ETAPES[i].texte);
    assert.equal(texteEtape(i, true), ETAPES[i].court);
  }
  const g = guideNeuf(tapisNeuf({ mode: 'libre' }));
  sauterEtape(g);
  assert.equal(g.rang, 1);
  for (let i = 0; i < ETAPES.length; i++) sauterEtape(g);
  assert.equal(g.fini, true);
});

test('la sauvegarde garde la réponse et le premier entraînement', () => {
  const c = nouvelleCollection();
  c.experienceLutte = 'combat';
  c.premierEntrainement = true;
  const relue = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.equal(relue.experienceLutte, 'combat');
  assert.equal(relue.premierEntrainement, true);
});

test('après le pseudo : la question, puis le Tapis Libre guidé, avant la carte Personnage ; la réponse se change dans Réglages', () => {
  assert.match(lire('page/ecrans/accueil.ts'), /location\.replace\(R_\.primeTime\.premier\.adresse\)/);
  const nav = lire('page/ecrans/navigation.ts');
  assert.ok(nav.indexOf('primeTime.premier.adresse') < nav.indexOf('doitCreerPersonnage()'), 'la question passe avant la création de la carte Personnage');
  assert.match(lire('page/ecrans/premier-lancement.ts'), /ouvrirTapisLibre\('libre', undefined, ouvrirMenuPrincipal, \{ court, fini: ecranFinPremier \}\)/);
  assert.match(lire('page/ecrans/reglages.ts'), /REGLES\.primeTime\.premier\.modifier/, 'Réglages (onglet Jeu, 19/12/2026) : « Mon expérience de la lutte »');
  assert.match(lire('page/ecrans/tapis-libre.ts'), /niveauTapisLibre\(S\.collection\.experienceLutte, S\.collection\.duels3d \?\? 0\)/, 'le Tapis Libre propose d’abord le niveau de la réponse (prise en main douce)');
  const fin = lire('page/ecrans/premier-lancement.ts');
  assert.match(fin, /premiereFois = !c\.premierEntrainement/, 'la récompense n’est donnée qu’une fois');
  assert.equal(P.recompense.pieces, 50);
  assert.equal(P.recompense.booster, 'classique');
});

import { niveauDuel3d, niveauTapisLibre } from '../src/moteur/premier-lancement';

test('Duels 3D : prise en main douce pour tous, puis un cran de plus seulement pour qui lutte en club (18/12/2026)', () => {
  const n = REGLES.primeTime.premier.duels.priseEnMain;
  // Pendant la prise en main : un débutant a l'adversaire un cran plus facile, les autres son niveau propre (jamais plus fort).
  assert.equal(niveauDuel3d(1, 'jamais', 0), 0);
  assert.equal(niveauDuel3d(0, 'jamais', 0), 0, 'jamais en dessous de Tranquille');
  assert.equal(niveauDuel3d(1, 'lutteur', 0), 1, 'même un lutteur en club n’a pas plus fort au début');
  assert.equal(niveauDuel3d(1, 'combat', n - 1), 1);
  // Après la prise en main : le débutant retrouve le niveau de l'adversaire ; le lutteur en club, un cran de plus, plafonné.
  assert.equal(niveauDuel3d(1, 'jamais', n), 1);
  assert.equal(niveauDuel3d(1, 'lutteur', n), 2);
  assert.equal(niveauDuel3d(2, 'lutteur', n), 2, 'jamais au-delà du dernier niveau');
  assert.equal(niveauDuel3d(1, 'lutte', n), 1, 'qui a arrêté la lutte garde le niveau de l’adversaire');
  assert.equal(niveauDuel3d(1, undefined, 0), 0, 'sans réponse : traité en débutant');
});

test('Tapis Libre : un lutteur en club n’a pas le niveau le plus fort proposé d’emblée', () => {
  const n = REGLES.primeTime.premier.duels.priseEnMain;
  assert.equal(niveauTapisLibre('lutteur', 0), 1);
  assert.equal(niveauTapisLibre('lutteur', n), 2);
  assert.equal(niveauTapisLibre('jamais', 0), 0);
});
