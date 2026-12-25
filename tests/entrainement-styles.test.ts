import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLAGES_DEPART, STYLES_ENTRAINEMENT, lancementEntrainement, lireReglagesEntrainement } from '../src/moteur/entrainement-styles';
import { REGLES } from '../src/moteur/config';

test('Entraînement : les 5 styles, dans l’ordre de la maquette', () => {
  assert.deepEqual([...STYLES_ENTRAINEMENT], ['cartes', 'libre', 'folk', 'reflexe', 'plage']);
});

test('Entraînement : une sauvegarde vide ou abîmée reprend les réglages de départ', () => {
  assert.deepEqual(lireReglagesEntrainement(undefined), REGLAGES_DEPART);
  assert.deepEqual(lireReglagesEntrainement('n’importe quoi'), REGLAGES_DEPART);
  const r = lireReglagesEntrainement({ style: 'sumo', tapisNiveau: 9, reflexeNiveau: -4, plageAdversaire: 'inconnu', plageNiveau: 1.6, guide: 'oui' });
  assert.equal(r.style, 'cartes');
  assert.equal(r.tapisNiveau, REGLES.combat3d.tapisLibre.niveaux.length - 1);
  assert.equal(r.reflexeNiveau, 0);
  assert.equal(r.plageAdversaire, REGLAGES_DEPART.plageAdversaire);
  assert.equal(r.plageNiveau, 2);
  assert.equal(r.guide, false);
});

test('Entraînement : les réglages valides sont gardés', () => {
  const r = lireReglagesEntrainement({ style: 'reflexe', reflexeNiveau: 7, solOlympique: true, adversaireCartes: 'x', plageAdversaire: 'rival-sable' });
  assert.equal(r.style, 'reflexe');
  assert.equal(r.reflexeNiveau, 7);
  assert.equal(r.solOlympique, true);
  assert.equal(r.adversaireCartes, 'x');
  assert.equal(r.plageAdversaire, 'rival-sable');
});

test('Entraînement : ce que « Combattre » lance pour chaque style', () => {
  const r = { ...REGLAGES_DEPART, tapisNiveau: 2, defenseMain: false, guide: true, reflexeNiveau: 5, solOlympique: false };
  assert.deepEqual(lancementEntrainement({ ...r, style: 'cartes', adversaireCartes: 'a' }), { type: 'cartes', adversaire: 'a', conseils: false });
  assert.deepEqual(lancementEntrainement({ ...r, style: 'libre' }), { type: 'tapis', mode: 'libre', niveau: 2, defenseMain: false, sol: true, guide: true, periodesS: null, aideSignal: 1, adversaire: null });
  // Le guide n'existe qu'en lutte libre ; le Réflexe se défend toujours à la main, avec son propre niveau.
  assert.equal((lancementEntrainement({ ...r, style: 'folk' }) as { guide: boolean }).guide, false);
  assert.deepEqual(lancementEntrainement({ ...r, style: 'reflexe' }), { type: 'tapis', mode: 'reflexe', niveau: 5, defenseMain: true, sol: false, guide: false, periodesS: null, aideSignal: 1, adversaire: null });
  assert.deepEqual(lancementEntrainement({ ...r, style: 'plage', plageAdversaire: 'port-pecheur', plageNiveau: 0 }), { type: 'plage', adversaire: 'port-pecheur', niveau: 0, dureeS: null });
});

test('Entraînement, étape 2 : durées, aides et adversaire du tapis', () => {
  const E = REGLES.primeTime.entrainement;
  const r = lireReglagesEntrainement({ style: 'libre', dureeLibre: 2, dureeFolk: 99, aideSignal: true, conseils: true, adversaireTapis: 'aventurier-sport', dureePlage: 1 });
  assert.equal(r.dureeFolk, E.durees.folk.length - 1);
  const l = lancementEntrainement(r) as { periodesS: readonly number[] | null; aideSignal: number; adversaire: { modele: string } | null };
  assert.deepEqual(l.periodesS, E.durees.libre[2][1]);
  assert.equal(l.aideSignal, 1, 'le signal ralenti ne sert qu’au Réflexe');
  assert.equal(l.adversaire?.modele, 'aventurier-sport');
  assert.equal((lancementEntrainement({ ...r, style: 'reflexe' }) as { aideSignal: number }).aideSignal, E.aideSignal);
  assert.equal((lancementEntrainement({ ...r, style: 'plage' }) as { dureeS: number | null }).dureeS, 90);
  assert.equal((lancementEntrainement({ ...r, style: 'cartes' }) as { conseils: boolean }).conseils, true);
  assert.equal(lireReglagesEntrainement({ adversaireTapis: 'inconnu' }).adversaireTapis, '');
});

test('Tapis Libre : la durée choisie remplace celle du style, le signal ralenti n’aide que le joueur', async () => {
  const { tapisNeuf, periodesDuCombat, periodesDe, fenetreDefense } = await import('../src/moteur/tapis-libre');
  const officiel = tapisNeuf({ mode: 'folk' });
  assert.deepEqual(periodesDuCombat(officiel), periodesDe('folk'));
  const court = tapisNeuf({ mode: 'folk', periodesS: [60] });
  assert.equal(court.temps, 60);
  assert.deepEqual(periodesDuCombat(court), [60]);
  const aide = tapisNeuf({ mode: 'reflexe', aideSignal: 1.6 }), sans = tapisNeuf({ mode: 'reflexe' });
  assert.ok(Math.abs(fenetreDefense(aide, 0) - fenetreDefense(sans, 0) * 1.6) < 1e-9);
  assert.equal(fenetreDefense(aide, 1), fenetreDefense(sans, 1));
});

test('Lutte de plage : la durée choisie à l’Entraînement', async () => {
  const { duelNeuf, dureeDuel } = await import('../src/moteur/duel-eclair');
  const { creerHasard } = await import('../src/moteur/hasard');
  const e = duelNeuf(creerHasard(1), { reglement: 'plage', dureeS: 90 });
  assert.equal(e.temps, 90);
  assert.equal(dureeDuel(e), 90);
  assert.equal(dureeDuel(duelNeuf(creerHasard(1), { reglement: 'plage' })), REGLES.combat3d.duel.reglements.plage.dureeS);
});
