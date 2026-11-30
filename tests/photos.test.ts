// Photo du joueur sur sa carte Personnage (étape 1, 30/11/2026) : vérifications avant envoi,
// recadrage au format des illustrations, lecture de la fiche Firebase.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur';
import { adresseImage, cadrage, lirePhoto, verifierEnvoi, versBase64, type EnvoiPhoto } from '../src/page/photos';

const img = (n = 1000, format: 'webp' | 'jpeg' = 'webp') => ({ octets: new Uint8Array(n), format });
const base: EnvoiPhoto = { compte: true, accord: true, age15: true, parent: false, carte: img() };

test('Photo : un envoi complet est accepté', () => {
  assert.equal(verifierEnvoi(base), null);
  assert.equal(verifierEnvoi({ ...base, presentation: img(500) }), null);
});

test('Photo : seulement avec un vrai compte', () => {
  assert.match(verifierEnvoi({ ...base, compte: false })!, /Connecte-toi/);
});

test('Photo : il faut une photo, pas trop lourde', () => {
  assert.match(verifierEnvoi({ ...base, carte: null })!, /Choisis une photo/);
  assert.match(verifierEnvoi({ ...base, carte: img(REGLES.photos.poidsMax + 1) })!, /trop lourde/);
  assert.match(verifierEnvoi({ ...base, presentation: img(REGLES.photos.poidsMax + 1) })!, /trop lourde/);
  assert.match(verifierEnvoi({ ...base, carte: img(0) })!, /pas pu être lue/);
  assert.match(verifierEnvoi({ ...base, presentation: img(100, 'jpeg') })!, /même format/);
});

test('Photo : accord obligatoire, et accord d\'un parent avant 15 ans', () => {
  assert.match(verifierEnvoi({ ...base, accord: false })!, /Coche la case/);
  assert.match(verifierEnvoi({ ...base, age15: false })!, /parent/);
  assert.equal(verifierEnvoi({ ...base, age15: false, parent: true }), null);
});

test('Photo : recadrage au format 3:2, plutôt le haut d\'une photo en hauteur', () => {
  // Photo de téléphone en hauteur (3000 × 4000) : toute la largeur, une bande de 2000 de haut.
  assert.deepEqual(cadrage(3000, 4000, 960, 640, 0.25), { x: 0, y: 500, l: 3000, h: 2000 });
  // Photo en largeur très allongée (4000 × 1000) : toute la hauteur, centrée de côté.
  assert.deepEqual(cadrage(4000, 1000, 960, 640), { x: 1250, y: 0, l: 1500, h: 1000 });
  // Déjà au bon format : rien à couper.
  assert.deepEqual(cadrage(1152, 768, 960, 640), { x: 0, y: 0, l: 1152, h: 768 });
});

test('Photo : octets en texte et adresse d\'image', () => {
  assert.equal(versBase64(new Uint8Array([72, 105])), 'SGk=');
  const gros = new Uint8Array(100_000).fill(65);
  assert.equal(Buffer.from(versBase64(gros), 'base64').length, 100_000);
  assert.equal(adresseImage('jpeg', 'AAA'), 'data:image/jpeg;base64,AAA');
  assert.equal(adresseImage('webp', 'AAA'), 'data:image/webp;base64,AAA');
});

test('Photo : lecture de la fiche Firebase', () => {
  const p = lirePhoto({ carte: { bytesValue: 'AAA' }, format: { stringValue: 'jpeg' }, statut: { stringValue: 'attente' }, envoye: { timestampValue: '2026-11-30T15:00:00Z' } });
  assert.deepEqual(p, { statut: 'attente', carte: 'data:image/jpeg;base64,AAA', presentation: null, envoye: Date.parse('2026-11-30T15:00:00Z') });
  assert.equal(lirePhoto({ statut: { stringValue: 'attente' } }), null);
  assert.equal(lirePhoto({ carte: { bytesValue: 'AAA' }, statut: { stringValue: 'publiee' } }), null);
});
