// Photo du joueur sur sa carte Personnage (étape 1, 30/11/2026) : vérifications avant envoi,
// recadrage au format des illustrations, lecture de la fiche Firebase.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur';
import { MOTIFS_REFUS, adresseImage, cadrage, decisionAAnnoncer, lireAVerifier, lirePhoto, verifierEnvoi, versBase64, type EnvoiPhoto } from '../src/page/photos';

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
  assert.deepEqual(p, { statut: 'attente', carte: 'data:image/jpeg;base64,AAA', presentation: null, envoye: Date.parse('2026-11-30T15:00:00Z'), motif: '', verifie: 0 });
  assert.equal(lirePhoto({ statut: { stringValue: 'attente' } }), null);
  // Refusée : les images sont effacées, il reste le motif.
  const r = lirePhoto({ statut: { stringValue: 'refusee' }, motif: { stringValue: MOTIFS_REFUS[0] }, verifie: { timestampValue: '2026-11-30T16:00:00Z' } })!;
  assert.equal(r.carte, null);
  assert.equal(r.motif, MOTIFS_REFUS[0]);
  assert.equal(lirePhoto({ carte: { bytesValue: 'AAA' }, statut: { stringValue: 'publiee' } }), null);
});

test('Photo : la décision est annoncée une seule fois au joueur', () => {
  const p = lirePhoto({ carte: { bytesValue: 'AAA' }, statut: { stringValue: 'acceptee' }, verifie: { timestampValue: '2026-11-30T16:00:00Z' } })!;
  assert.equal(decisionAAnnoncer(p, 0), p);
  assert.equal(decisionAAnnoncer(p, p.verifie), null); // déjà vue
  assert.equal(decisionAAnnoncer(null, 0), null);
  // En attente (nouvel envoi après un refus) : rien à annoncer.
  assert.equal(decisionAAnnoncer({ ...p, statut: 'attente' }, 0), null);
  // Nouvelle décision après une plus ancienne déjà vue : annoncée.
  assert.equal(decisionAAnnoncer({ ...p, statut: 'refusee', verifie: p.verifie + 1000 }, p.verifie)?.statut, 'refusee');
});

test('Photo : fiches à vérifier pour le tableau de bord', () => {
  const v = lireAVerifier({ uid: { stringValue: 'u1' }, statut: { stringValue: 'attente' }, carte: { bytesValue: 'AAA' }, pseudo: { stringValue: 'Coach' }, age15: { booleanValue: false }, parent: { booleanValue: true } });
  assert.deepEqual(v, { uid: 'u1', pseudo: 'Coach', age15: false, parent: true, envoye: 0, format: 'webp', carte: 'AAA', presentation: null });
  assert.equal(lireAVerifier({ uid: { stringValue: 'u1' }, statut: { stringValue: 'acceptee' }, carte: { bytesValue: 'AAA' } }), null);
  assert.ok(MOTIFS_REFUS.every((m) => m.length <= 120)); // limite des règles Firebase
});

test('Photo : Darius a un texte pour chaque montée de rareté (rare, épique, légendaire, Champion du Monde)', async () => {
  const { PROPOSITIONS_RARETE } = await import('../src/page/photos');
  assert.deepEqual(Object.keys(PROPOSITIONS_RARETE), ['rare', 'epique', 'legendaire', 'champion']);
  assert.equal(PROPOSITIONS_RARETE.commune, undefined);
});
