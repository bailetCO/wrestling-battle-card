// Mise à jour du soir (01/12/2026) : « Publier maintenant » (tableau de bord de la version de test).
// Réservé à l'administrateur (double vérification, comme crediter). Note la version comme validée
// (Firestore publication/etat), puis demande à GitHub de lancer la publication tout de suite.
//
// Clé secrète JETON_PUBLICATION (Secret Manager, mise en place par GitHub depuis le secret du même nom,
// voir firebase/LISEZ-MOI.md) : jeton GitHub limité à ce dépôt, droit « Actions : lecture et écriture ».

import { defineSecret } from 'firebase-functions/params';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { estAdminComplet } from './regles.js';
import { demandeGitHub, validerDemandePublication } from './publication-regles.js';
import { OPTIONS } from './options.js';

const JETON = defineSecret('JETON_PUBLICATION');

export const publierMaintenant = onCall({ ...OPTIONS, secrets: [JETON] }, async (requete) => {
  const jeton = requete.auth?.token;
  const fiche = requete.auth ? (await getFirestore().doc(`admins/${requete.auth.uid}`).get()).data() : undefined;
  if (!jeton || !estAdminComplet(jeton.email, jeton.email_verified, fiche)) {
    throw new HttpsError('permission-denied', 'Réservé à l\'administrateur du jeu.');
  }
  const d = validerDemandePublication(requete.data);
  if (typeof d === 'string') throw new HttpsError('invalid-argument', d);
  await getFirestore().doc('publication/etat').set({ valide: d.build, versionValide: d.version, valideLe: FieldValue.serverTimestamp() });
  const cle = JETON.value();
  if (!cle || cle === 'a-definir') {
    throw new HttpsError('failed-precondition', 'Version validée, mais le jeton GitHub n\'est pas encore rangé (voir firebase/LISEZ-MOI.md) : elle sera publiée à 20 h.');
  }
  const g = demandeGitHub();
  const r = await fetch(g.adresse, {
    method: 'POST',
    headers: { authorization: `Bearer ${cle}`, accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', 'user-agent': 'wbc-publication', 'content-type': 'application/json' },
    body: JSON.stringify(g.corps),
  });
  if (r.status !== 204) throw new HttpsError('internal', `Version validée, mais GitHub a refusé de lancer la publication (${r.status}) : elle sera publiée à 20 h.`);
  return { ok: true };
});
