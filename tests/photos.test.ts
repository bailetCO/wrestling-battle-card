// Photo du joueur sur sa carte Personnage (étape 1, 30/11/2026) : vérifications avant envoi,
// recadrage au format des illustrations, lecture de la fiche Firebase.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur';
import { MOTIFS_REFUS, adresseImage, cadrage, decisionAAnnoncer, lireAVerifier, lirePhoto, verifierEnvoi, versBase64, type EnvoiPhoto } from '../src/page/photos';

const img = (n = 1000, format: 'webp' | 'jpeg' = 'webp') => ({ octets: new Uint8Array(n), format });
const base: EnvoiPhoto = { compte: true, accord: true, majeur: true, photo1: img() };

test('Photo : un envoi complet est accepté', () => {
  assert.equal(verifierEnvoi(base), null);
  assert.equal(verifierEnvoi({ ...base, photo2: img(500) }), null);
});

test('Photo : seulement avec un vrai compte', () => {
  assert.match(verifierEnvoi({ ...base, compte: false })!, /Connecte-toi/);
});

test('Photo : il faut une photo, pas trop lourde (originale réduite : 450 Ko au plus)', () => {
  const max = REGLES.photos.original.poidsMax;
  assert.equal(max, 450_000);
  assert.match(verifierEnvoi({ ...base, photo1: null })!, /Choisis une photo/);
  assert.equal(verifierEnvoi({ ...base, photo1: img(max) }), null);
  assert.match(verifierEnvoi({ ...base, photo1: img(max + 1) })!, /trop lourde/);
  assert.match(verifierEnvoi({ ...base, photo2: img(max + 1) })!, /trop lourde/);
  assert.match(verifierEnvoi({ ...base, photo1: img(0) })!, /pas pu être lue/);
  assert.match(verifierEnvoi({ ...base, photo2: img(100, 'jpeg') })!, /même format/);
});

test('Photo envoyée telle quelle : seulement réduite (grand côté 2048), jamais recadrée', async () => {
  const { tailleReduite } = await import('../src/page/photos');
  assert.deepEqual(tailleReduite(3000, 4000, 2048), { l: 1536, h: 2048 }); // en hauteur : proportions gardées
  assert.deepEqual(tailleReduite(4032, 3024, 2048), { l: 2048, h: 1536 });
  assert.deepEqual(tailleReduite(1200, 800, 2048), { l: 1200, h: 800 }); // petite : inchangée
  // Deux originales au maximum tiennent dans une fiche Firebase (1 Mo au plus).
  assert.ok(2 * REGLES.photos.original.poidsMax < 1_000_000);
});

test('Photo : accord obligatoire, et 18 ans ou plus (Corentin, 24/12/2026)', () => {
  assert.match(verifierEnvoi({ ...base, accord: false })!, /Coche la case/);
  assert.match(verifierEnvoi({ ...base, majeur: false })!, /18 ans et plus/);
  assert.match(verifierEnvoi({ ...base, majeur: false, accord: false })!, /18 ans et plus/, 'un mineur lit d\'abord que c\'est fermé');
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
  assert.deepEqual(p, { statut: 'attente', carte: 'data:image/jpeg;base64,AAA', presentation: null, envoye: Date.parse('2026-11-30T15:00:00Z'), motif: '', verifie: 0, ancienne: true, age15: false });
  assert.equal(lirePhoto({ carte: { bytesValue: 'AAA' }, statut: { stringValue: 'acceptee' }, age15: { booleanValue: true } })!.age15, true);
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

test('Photo : fiches du tableau de bord (en attente, acceptées ; originales ou anciennes)', () => {
  const v = lireAVerifier({ uid: { stringValue: 'u1' }, statut: { stringValue: 'attente' }, photo1: { bytesValue: 'AAA' }, photo2: { bytesValue: 'BBB' }, format: { stringValue: 'jpeg' }, pseudo: { stringValue: 'Coach' }, age15: { booleanValue: false }, parent: { booleanValue: true } });
  assert.deepEqual(v, { uid: 'u1', pseudo: 'Coach', majeur: false, age15: false, parent: true, envoye: 0, verifie: 0, stylisee: 0, format: 'jpeg', statut: 'attente', images: ['AAA', 'BBB'], originales: true });
  // Ancienne photo acceptée (filtrée et recadrée à l'envoi) : carte puis présentation, à télécharger aussi.
  const ancienne = lireAVerifier({ uid: { stringValue: 'u2' }, statut: { stringValue: 'acceptee' }, carte: { bytesValue: 'CCC' }, presentation: { bytesValue: 'DDD' }, stylisee: { timestampValue: '2026-12-02T10:00:00Z' } })!;
  assert.deepEqual(ancienne.images, ['CCC', 'DDD']);
  assert.equal(ancienne.originales, false);
  assert.equal(ancienne.stylisee, Date.parse('2026-12-02T10:00:00Z'));
  assert.equal(lireAVerifier({ uid: { stringValue: 'u1' }, statut: { stringValue: 'refusee' } }), null);
  assert.equal(lireAVerifier({ uid: { stringValue: 'u1' }, statut: { stringValue: 'attente' } }), null); // sans image
  assert.ok(MOTIFS_REFUS.every((m) => m.length <= 120)); // limite des règles Firebase
});

test('Photo : nom du fichier téléchargé et ordre des photos acceptées (sans image stylisée d\'abord)', async () => {
  const { nomFichierPhoto, trierPhotosAdmin } = await import('../src/page/photos');
  assert.equal(nomFichierPhoto('Zoé Lutte 974', 1, 'jpeg'), 'zoe-lutte-974-photo-1.jpg');
  assert.equal(nomFichierPhoto('', 2, 'webp'), 'joueur-photo-2.webp');
  const p = (uid: string, stylisee: number, verifie: number) => ({ uid, pseudo: '', majeur: true, age15: true, parent: false, envoye: 0, verifie, stylisee, format: 'jpeg' as const, statut: 'acceptee' as const, images: ['A'], originales: true });
  assert.deepEqual(trierPhotosAdmin([p('a', 5, 1), p('b', 0, 1), p('c', 0, 9)]).map((x) => x.uid), ['c', 'b', 'a']);
});

test('Photo : la photo envoyée telle quelle est lue pour le joueur (2e photo pour la carte, sinon la 1re)', () => {
  const deux = lirePhoto({ photo1: { bytesValue: 'P1' }, photo2: { bytesValue: 'P2' }, format: { stringValue: 'jpeg' }, statut: { stringValue: 'attente' } })!;
  assert.equal(deux.carte, 'data:image/jpeg;base64,P2');
  assert.equal(deux.presentation, 'data:image/jpeg;base64,P1');
  const une = lirePhoto({ photo1: { bytesValue: 'P1' }, format: { stringValue: 'jpeg' }, statut: { stringValue: 'attente' } })!;
  assert.equal(une.carte, 'data:image/jpeg;base64,P1');
  assert.equal(une.presentation, null);
});

test('règles Firestore : photos originales (450 000 octets), image stylisée déposée par l\'administrateur', async () => {
  const { readFileSync } = await import('node:fs');
  const r = readFileSync(new URL('../firebase/firestore.rules', import.meta.url), 'utf8');
  const photos = r.slice(r.indexOf('match /photos/{joueur}'), r.indexOf('match /photosPubliques/'));
  assert.match(photos, /size\(\) <= 450000/);
  // 18 ans et plus (24/12/2026) : exigé à l'envoi, et gardé quand l'administrateur accepte ou refuse.
  assert.match(photos, /d\.majeur == true/);
  assert.equal((photos.match(/'accord', 'majeur', 'age15'/g) ?? []).length, 3);
  assert.match(photos, /hasAll\(\['uid', 'photo1'/);
  assert.match(photos, /affectedKeys\(\)\.hasOnly\(\['stylisee'\]\)/);
  assert.ok(String(REGLES.photos.original.poidsMax) === '450000');
});

test('Photo : Darius a un texte pour chaque montée de rareté (rare, épique, légendaire, Champion du Monde)', async () => {
  const { PROPOSITIONS_RARETE } = await import('../src/page/photos');
  assert.deepEqual(Object.keys(PROPOSITIONS_RARETE), ['rare', 'epique', 'legendaire', 'champion']);
  assert.equal(PROPOSITIONS_RARETE.commune, undefined);
});

test('Photo : copie publique lue pour l\'affichage (2e photo, sinon la première partout)', async () => {
  const { lirePhotoPublique } = await import('../src/page/photos-cartes');
  assert.deepEqual(lirePhotoPublique({ carte: { bytesValue: 'AAA' }, format: { stringValue: 'jpeg' } }), { carte: 'data:image/jpeg;base64,AAA', vignette: 'data:image/jpeg;base64,AAA' });
  assert.deepEqual(lirePhotoPublique({ carte: { bytesValue: 'AAA' }, presentation: { bytesValue: 'BBB' } }), { carte: 'data:image/webp;base64,AAA', vignette: 'data:image/webp;base64,BBB' });
  assert.equal(lirePhotoPublique({}), null);
  assert.equal(lirePhotoPublique(undefined), null);
});

test('Photo : propriétaires des lutteurs d\'une guerre de clan', async () => {
  const { proprietaireGuerre } = await import('../src/page/photos-cartes');
  const g = { uids: ['a', 'b', 'c', 'd', 'e'], uidsEux: ['v', 'w', 'x', 'y', 'z'] };
  assert.equal(proprietaireGuerre(g, 'guerre-moi-0'), 'a');
  assert.equal(proprietaireGuerre(g, 'guerre-eux-4'), 'z');
  assert.equal(proprietaireGuerre({ uids: ['a'] }, 'guerre-eux-0'), null); // ancienne guerre sans les propriétaires adverses
  assert.equal(proprietaireGuerre(g, 'europe-10'), null);
});

test('Photo : une photo acceptée remplace l\'illustration à tous les niveaux, et disparaît quand on la retire', async () => {
  const { PHOTOS_CARTES, apparenceDe } = await import('../src/page/portrait');
  const { trouverLutteur } = await import('../src/moteur');
  const def = { ...trouverLutteur('europe-10'), id: 'photo-test' };
  const sans = apparenceDe(def);
  PHOTOS_CARTES['photo-test'] = { carte: 'data:image/webp;base64,AAA', vignette: 'data:image/webp;base64,BBB' };
  const a = apparenceDe(def);
  assert.deepEqual(Object.values(a.images ?? {}), Array(5).fill('data:image/webp;base64,AAA'));
  assert.equal(a.vignette, 'data:image/webp;base64,BBB');
  delete PHOTOS_CARTES['photo-test'];
  assert.deepEqual(apparenceDe(def), sans);
});

test('Photo : nouvel adversaire, l\'ancienne photo disparaît tout de suite', async () => {
  const { PHOTOS_CARTES } = await import('../src/page/portrait');
  const { appliquerPhoto } = await import('../src/page/photos-cartes');
  const vraiFetch = globalThis.fetch;
  // Firebase simulé : « avec-photo » a une photo, les autres non.
  globalThis.fetch = (async (u: string) => (String(u).includes('avec-photo')
    ? new Response(JSON.stringify({ fields: { carte: { bytesValue: 'AAA' } } }), { status: 200 })
    : new Response('{}', { status: 404 }))) as typeof fetch;
  const fb = await import('../src/page/firebase');
  fb.changerSession({ uid: 'moi', jeton: 'x', renouvellement: 'y', expire: Date.now() + 3600e3 });
  try {
    assert.equal(await appliquerPhoto('personnage-ami', 'avec-photo'), true);
    assert.equal(PHOTOS_CARTES['personnage-ami']?.carte, 'data:image/webp;base64,AAA');
    const p = appliquerPhoto('personnage-ami', 'sans-photo');
    assert.equal(PHOTOS_CARTES['personnage-ami'], undefined); // effacée avant même la réponse
    assert.equal(await p, false);
    assert.equal(await appliquerPhoto('personnage-ami', 'pas un identifiant/../'), false);
  } finally { globalThis.fetch = vraiFetch; fb.changerSession(null); }
});

test('Photo verrouillée après validation : nouvelle photo seulement après une montée de rareté (1er/12/2026)', async () => {
  const { photoVerrouillee, typePhoto } = await import('../src/page/photos');
  assert.equal(photoVerrouillee(1, 0), false); // aucune photo acceptée
  assert.equal(photoVerrouillee(2, 2), true); // acceptée au grade 2, toujours grade 2
  assert.equal(photoVerrouillee(3, 2), false); // la carte a monté de rareté
  // Darius : entraînement pour Commune et Rare, compétition ensuite.
  assert.equal(typePhoto('commune'), 'entrainement');
  assert.equal(typePhoto('rare'), 'entrainement');
  assert.equal(typePhoto('epique'), 'competition');
  assert.equal(typePhoto('legendaire'), 'competition');
  assert.equal(typePhoto('champion'), 'competition');
});

test('Photo : le grade de l\'acceptation est gardé dans la sauvegarde', async () => {
  const { depuisSauvegarde, nouvelleCollection } = await import('../src/page/collection');
  assert.equal(nouvelleCollection().photoGrade, 0);
  assert.equal(depuisSauvegarde({ ...nouvelleCollection(), photoGrade: 3 }).photoGrade, 3);
  assert.equal(depuisSauvegarde({ ...nouvelleCollection(), photoGrade: 'x' }).photoGrade, 0);
});

test('Photo : recadrage à la main (glisser et agrandir), la photo couvre toujours le cadre', async () => {
  const { borner, placementDepart, rectSource } = await import('../src/page/photos');
  // Photo en hauteur 3000 × 4000, cadre de 300 × 200 à l'écran.
  const d = placementDepart(3000, 4000, 300, 200);
  assert.deepEqual(rectSource(3000, 4000, 300, 200, d), { x: 0, y: 500, l: 3000, h: 2000 }); // = cadrage automatique
  // Glissée trop loin vers le bas : bornée au haut de la photo.
  assert.deepEqual(rectSource(3000, 4000, 300, 200, { zoom: 1, ox: 0, oy: 500 }), { x: 0, y: 0, l: 3000, h: 2000 });
  // Glissée trop loin vers le haut : bornée au bas de la photo.
  assert.equal(rectSource(3000, 4000, 300, 200, { zoom: 1, ox: 0, oy: -9999 }).y, 2000);
  // Agrandie 2 fois : une zone 2 fois plus petite.
  const z = rectSource(3000, 4000, 300, 200, { zoom: 2, ox: -150, oy: -100 });
  assert.deepEqual([z.l, z.h], [1500, 1000]);
  // Zoom borné entre 1 et 3.
  assert.equal(borner(3000, 4000, 300, 200, { zoom: 9, ox: 0, oy: 0 }).zoom, 3);
  assert.equal(borner(3000, 4000, 300, 200, { zoom: 0.2, ox: 0, oy: 0 }).zoom, 1);
});

test('Image stylisée : elle couvre toute la carte (mise en page des séries, comme la série Noël), sans recadrage', async () => {
  const { lirePhotoPublique } = await import('../src/page/photos-cartes');
  const { PHOTOS_CARTES, apparenceDe } = await import('../src/page/portrait');
  const { faceSerie } = await import('../src/page/carte-serie');
  const { LUTTEURS } = await import('../src/moteur');
  assert.deepEqual(REGLES.photos.pleine, { largeur: 800, hauteur: 1120 }); // format des cartes Noël (5:7)
  const p = lirePhotoPublique({ carte: { bytesValue: 'S1' }, format: { stringValue: 'webp' }, pleine: { booleanValue: true } })!;
  assert.equal(p.pleine, true);
  assert.equal(p.vignette, p.carte); // la même image sert aussi pour les petits cadres
  assert.equal(lirePhotoPublique({ carte: { bytesValue: 'S1' } })!.pleine, undefined); // ancienne photo : affichage habituel
  const def = { ...LUTTEURS[0], id: 'essai-pleine' };
  PHOTOS_CARTES[def.id] = p;
  try {
    assert.equal(apparenceDe(def).pleineCarte, true);
    for (const n of ['commune', 'rare', 'epique'] as const) {
      const face = faceSerie(def, n, { style: null, uid: 't' });
      assert.match(face, /cs-plein/, `${n} : illustration sur toute la carte`);
      assert.ok(face.includes(p.carte));
    }
  } finally { delete PHOTOS_CARTES[def.id]; }
});

test('Ancienne photo acceptée (avant le 02/12/2026) : Darius demande une fois de la renvoyer, sauf si elle est déjà stylisée', async () => {
  const { doitRenvoyer, TEXTE_RENVOI } = await import('../src/page/photos');
  const lue = (f: Record<string, unknown>) => lirePhoto({ statut: { stringValue: 'acceptee' }, format: { stringValue: 'webp' }, ...f } as never);
  assert.equal(doitRenvoyer(lue({ carte: { bytesValue: 'AAA' } })), true); // ancienne, filtrée et petite
  assert.equal(doitRenvoyer(lue({ carte: { bytesValue: 'AAA' }, stylisee: { timestampValue: '2026-12-03T10:00:00Z' } })), false); // déjà stylisée
  assert.equal(doitRenvoyer(lue({ photo1: { bytesValue: 'P1' } })), false); // nouvelle photo, envoyée telle quelle
  assert.equal(doitRenvoyer(lirePhoto({ carte: { bytesValue: 'AAA' }, statut: { stringValue: 'attente' } })), false); // en attente
  assert.equal(doitRenvoyer(null), false);
  assert.match(TEXTE_RENVOI, /renvoie/);
});
