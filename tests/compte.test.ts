// Comptes joueurs (27/11/2026) : création, connexion, Google, sauvegarde en ligne et choix en cas
// de deux sauvegardes différentes. Firebase est simulé (aucun appel réseau réel).

import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { changerSession, sessionActuelle } from '../src/page/firebase';
import { adresseDejaGoogle, ajouterMotDePasse, collectionNeuve, connexionGoogle, creerCompteEmail, decision, ecrireEnLigne, lireEnLigne, messageErreur, resumeDe, type SauvegardeEnLigne } from '../src/page/compte';
import { nouvelleCollection } from '../src/page/collection';
import { exporterSauvegarde } from '../src/page/beta';

type Appel = { url: string; corps: Record<string, unknown> | null; entetes: Record<string, string> };
let appels: Appel[] = [];
// Réponses simulées, dans l'ordre des appels.
// `methodes` : ce que Firebase répond à « quelles façons de se connecter pour cette adresse ? » (createAuthUri).
function simuler(reponses: (Record<string, unknown> | { erreur: string })[], methodes: string[] = []) {
  appels = [];
  let i = 0;
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    if (/createAuthUri/.test(String(url))) return new Response(JSON.stringify({ signinMethods: methodes }), { status: 200 });
    appels.push({ url: String(url), corps: init?.body ? JSON.parse(String(init.body)) : null, entetes: (init?.headers ?? {}) as Record<string, string> });
    const r = reponses[i++] ?? {};
    if ('erreur' in r) return new Response(JSON.stringify({ error: { message: r.erreur } }), { status: 400 });
    return new Response(JSON.stringify(r), { status: 200 });
  }) as typeof fetch;
}
const jetons = (uid: string, t: string) => ({ localId: uid, idToken: t, refreshToken: `r-${t}`, expiresIn: '3600' });

beforeEach(() => changerSession(null));

test('créer un compte e-mail garde l\'identifiant anonyme du téléphone', async () => {
  simuler([jetons('anon-1', 't0'), jetons('anon-1', 't1')]);
  const s = await creerCompteEmail(' coach@exemple.fr ', 'secret1');
  assert.match(appels[0].url, /accounts:signUp/); // connexion anonyme d'abord
  assert.match(appels[1].url, /accounts:update/); // puis liaison de l'e-mail à cet identifiant
  assert.deepEqual(appels[1].corps, { idToken: 't0', email: 'coach@exemple.fr', password: 'secret1', returnSecureToken: true });
  assert.equal(s.uid, 'anon-1');
  assert.deepEqual(sessionActuelle()?.compte, { email: 'coach@exemple.fr', fournisseur: 'password' });
});

test('Google : si le compte Google existe déjà ailleurs, on s\'y connecte', async () => {
  simuler([jetons('anon-2', 't0'), { erreur: 'FEDERATED_USER_ID_ALREADY_LINKED' }, { ...jetons('google-9', 'g1'), email: 'coach@gmail.com' }]);
  const s = await connexionGoogle('jeton-google', 'https://bailetco.github.io/wrestling-battle-card/');
  assert.equal(appels[1].corps?.idToken, 't0'); // essai de liaison avec le compte anonyme
  assert.equal(appels[2].corps?.idToken, undefined); // puis simple connexion
  assert.match(String(appels[2].corps?.postBody), /id_token=jeton-google&providerId=google\.com/);
  assert.equal(s.uid, 'google-9');
  assert.equal(sessionActuelle()?.compte?.email, 'coach@gmail.com');
});

test('un seul compte par adresse : pas de 2e compte e-mail à une adresse qui a déjà un compte Google', async () => {
  assert.equal(adresseDejaGoogle(['google.com']), true);
  assert.equal(adresseDejaGoogle(['password']), false);
  assert.equal(adresseDejaGoogle(undefined), false);
  simuler([jetons('anon-7', 't0')], ['google.com']);
  await assert.rejects(creerCompteEmail('coach@gmail.com', 'secret1'), /COMPTE_GOOGLE/);
  assert.ok(!appels.some((a) => /accounts:update/.test(a.url)), 'aucun compte créé');
  assert.match(messageErreur(new Error('Firebase : COMPTE_GOOGLE')), /connecte-toi avec Google, puis ajoute un mot de passe/);
});

test('compte Google : le mot de passe s\'ajoute au même compte (même identifiant)', async () => {
  changerSession({ uid: 'google-9', jeton: 'g1', renouvellement: 'r', expire: Date.now() + 3_600_000, compte: { email: 'coach@gmail.com', fournisseur: 'google.com' } });
  simuler([{ users: [{ providerUserInfo: [{ providerId: 'google.com' }] }] }, jetons('google-9', 'g2')]);
  await ajouterMotDePasse('secret1');
  assert.match(appels[1].url, /accounts:update/);
  assert.deepEqual(appels[1].corps, { idToken: 'g1', password: 'secret1', returnSecureToken: true });
  assert.equal(sessionActuelle()?.uid, 'google-9');
  assert.deepEqual(sessionActuelle()?.compte, { email: 'coach@gmail.com', fournisseur: 'google.com' });
  // déjà un mot de passe : rien n'est changé
  simuler([{ users: [{ providerUserInfo: [{ providerId: 'google.com' }, { providerId: 'password' }] }] }]);
  await assert.rejects(ajouterMotDePasse('autre12'), /DEJA_MOT_DE_PASSE/);
  assert.equal(appels.length, 1);
});

test('messages d\'erreur en français simple', () => {
  assert.match(messageErreur(new Error('Firebase : EMAIL_EXISTS')), /existe déjà/);
  assert.match(messageErreur(new Error('Firebase : WEAK_PASSWORD : Password should be at least 6 characters')), /6 caractères/);
  assert.match(messageErreur(new Error('Firebase : INVALID_LOGIN_CREDENTIALS')), /incorrect/);
  assert.match(messageErreur(new Error('Failed to fetch')), /connexion internet/);
});

test('sauvegarde en ligne : écrite dans comptes/<identifiant>, avec l\'heure du serveur', async () => {
  simuler([jetons('anon-3', 't0'), jetons('anon-3', 't1'), { updateTime: '2026-12-03T10:00:00Z', fields: {} }, { writeResults: [{ updateTime: '2026-12-03T10:01:00Z' }] }]);
  await creerCompteEmail('a@b.fr', 'secret1');
  const c = nouvelleCollection();
  c.coach = 'Corentin';
  await lireEnLigne(); // 0.70.1 : on n'écrit qu'après avoir lu la sauvegarde du compte
  assert.equal(await ecrireEnLigne(c), true);
  const ecriture = appels[3];
  assert.match(ecriture.url, /documents:commit$/);
  assert.equal(ecriture.entetes.authorization, 'Bearer t1');
  const w = (ecriture.corps!.writes as { update: { name: string; fields: Record<string, { stringValue?: string }> }; updateTransforms: { fieldPath: string }[] }[])[0];
  assert.match(w.update.name, /\/comptes\/anon-3$/);
  assert.equal(w.update.fields.code.stringValue, await exporterSauvegarde(c));
  assert.equal(w.update.fields.coach.stringValue, 'Corentin');
  assert.deepEqual(w.updateTransforms.map((x) => x.fieldPath), ['maj']);
  assert.deepEqual((w as unknown as { currentDocument: unknown }).currentDocument, { updateTime: '2026-12-03T10:00:00Z' });
});

test('sans compte, rien n\'est envoyé', async () => {
  simuler([jetons('anon-4', 't0')]);
  assert.equal(await ecrireEnLigne(nouvelleCollection()), false);
  assert.ok(!appels.some((a) => /commit/.test(a.url)));
});

test('deux sauvegardes : envoyer, reprendre, identiques ou demander au joueur', async () => {
  const local = nouvelleCollection();
  const enLigne = (code: string): SauvegardeEnLigne => ({ code, maj: '', resume: resumeDe(local) });
  assert.equal(await decision(local, null), 'envoyer'); // le compte n'a pas encore de sauvegarde
  assert.equal(await decision(local, enLigne(await exporterSauvegarde(local))), 'identiques');
  const autre = nouvelleCollection();
  autre.victoires = 12;
  assert.ok(collectionNeuve(local));
  assert.equal(await decision(local, enLigne(await exporterSauvegarde(autre))), 'reprendre'); // téléphone neuf
  local.victoires = 3;
  assert.equal(await decision(local, enLigne(await exporterSauvegarde(autre))), 'choisir');
});

test('changer de compte : on prend toujours la collection du nouveau compte, ou une neuve s\'il n\'en a pas', async () => {
  const local = nouvelleCollection();
  local.victoires = 40; // la collection du téléphone appartient à l'ancien compte
  const autre = nouvelleCollection();
  autre.victoires = 2;
  const enLigne = { code: await exporterSauvegarde(autre), maj: '', resume: resumeDe(autre) };
  assert.equal(await decision(local, enLigne, true), 'reprendre'); // jamais « choisir »
  assert.equal(await decision(local, null, true), 'neuf'); // compte sans collection : on ne lui envoie pas celle de l'ancien
  assert.equal(await decision(local, { ...enLigne, code: '' }, true), 'neuf');
});

test('Google sur un nouvel appareil : « déjà lié » arrive sans erreur HTTP, on se connecte quand même au compte', async () => {
  // Réponse réelle de Firebase avec returnIdpCredential : statut 200, errorMessage, pas de jeton.
  simuler([jetons('anon-3', 't0'), { errorMessage: 'FEDERATED_USER_ID_ALREADY_LINKED', email: 'coach@gmail.com', oauthIdToken: 'x' }, { ...jetons('vrai-compte', 'g2'), email: 'coach@gmail.com' }]);
  const s = await connexionGoogle('jeton-google', 'https://bailetco.github.io/wrestling-battle-card/');
  assert.equal(appels.length, 3);
  assert.equal(appels[2].corps?.idToken, undefined);
  assert.equal(s.uid, 'vrai-compte');
  assert.equal(s.jeton, 'g2');
});

test('Google : une réponse sans jeton n\'est jamais prise pour une connexion réussie', async () => {
  simuler([jetons('anon-4', 't0'), { errorMessage: 'INVALID_IDP_RESPONSE' }]);
  await assert.rejects(connexionGoogle('jeton-google', 'https://x/'), /INVALID_IDP_RESPONSE/);
  assert.equal(sessionActuelle()?.compte, undefined);
});

test('une session abîmée (jetons « undefined ») est oubliée au lancement', () => {
  const memoire = new Map<string, string>();
  (globalThis as Record<string, unknown>).localStorage = { getItem: (k: string) => memoire.get(k) ?? null, setItem: (k: string, v: string) => void memoire.set(k, v), removeItem: (k: string) => void memoire.delete(k) };
  changerSession(null); // oublie la session en mémoire
  memoire.set('wbc-firebase', JSON.stringify({ uid: 'undefined', jeton: 'undefined', renouvellement: 'undefined', expire: 0, compte: { email: 'a@b.c', fournisseur: 'google.com' } }));
  assert.equal(sessionActuelle(), null);
  memoire.set('wbc-firebase', JSON.stringify({ uid: 'u1', jeton: 't', renouvellement: 'r', expire: 0 }));
  assert.equal(sessionActuelle()?.uid, 'u1');
  delete (globalThis as Record<string, unknown>).localStorage;
});

test('« Bon retour » : seulement pour un joueur avec une progression, à l\'ouverture normale du jeu', async () => {
  const { doitAccueillirRetour, ouvertureParLien } = await import('../src/page/compte');
  const base = { coach: 'Coco', neuve: false, parLien: false, tuto: false, enLigne: false, hash: '' };
  assert.ok(doitAccueillirRetour(base));
  assert.ok(doitAccueillirRetour({ ...base, hash: '#menu' }));
  assert.ok(!doitAccueillirRetour({ ...base, coach: null })); // appareil neuf : écran Nouveau joueur / J'ai déjà un compte
  assert.ok(!doitAccueillirRetour({ ...base, neuve: true })); // tout nouveau joueur, rien à protéger encore
  assert.ok(!doitAccueillirRetour({ ...base, parLien: true }));
  assert.ok(!doitAccueillirRetour({ ...base, tuto: true }));
  assert.ok(!doitAccueillirRetour({ ...base, enLigne: true }));
  assert.ok(!doitAccueillirRetour({ ...base, hash: '#collection' })); // ouvert sur un écran précis
  assert.ok(ouvertureParLien('?paiement=ok') && ouvertureParLien('?clan=ABCDEF') && ouvertureParLien('?parrain=x&de=Coco'));
  assert.ok(!ouvertureParLien('') && !ouvertureParLien('?dev'));
});
