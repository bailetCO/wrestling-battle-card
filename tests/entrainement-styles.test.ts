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
  const r = lireReglagesEntrainement({ style: 'reflexe', reflexeNiveau: 7, reflexeSol: true, adversaireCartes: 'x', plageAdversaire: 'rival-sable' });
  assert.equal(r.style, 'reflexe');
  assert.equal(r.reflexeNiveau, 7);
  assert.equal(r.reflexeSol, true);
  assert.equal(r.adversaireCartes, 'x');
  assert.equal(r.plageAdversaire, 'rival-sable');
});

test('Entraînement : ce que « Combattre » lance pour chaque style', () => {
  const r = { ...REGLAGES_DEPART, tapisNiveau: 2, defenseMain: false, guide: true, reflexeNiveau: 5, reflexeSol: false };
  assert.deepEqual(lancementEntrainement({ ...r, style: 'cartes', adversaireCartes: 'a' }), { type: 'cartes', adversaire: 'a' });
  assert.deepEqual(lancementEntrainement({ ...r, style: 'libre' }), { type: 'tapis', mode: 'libre', niveau: 2, defenseMain: false, sol: true, guide: true });
  // Le guide n'existe qu'en lutte libre ; le Réflexe se défend toujours à la main, avec son propre niveau.
  assert.equal((lancementEntrainement({ ...r, style: 'folk' }) as { guide: boolean }).guide, false);
  assert.deepEqual(lancementEntrainement({ ...r, style: 'reflexe' }), { type: 'tapis', mode: 'reflexe', niveau: 5, defenseMain: true, sol: false, guide: false });
  assert.deepEqual(lancementEntrainement({ ...r, style: 'plage', plageAdversaire: 'port-pecheur', plageNiveau: 0 }), { type: 'plage', adversaire: 'port-pecheur', niveau: 0 });
});
