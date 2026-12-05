// Programmes du serveur (Firebase Cloud Functions), étape 8a (29/11/2026).
// Mis en ligne par GitHub (.github/workflows/firebase.yml) avec la version du jeu publiée à 20 h (ou « Publier maintenant »).
//
// crediter : réservé à l'administrateur (compte de Corentin, e-mail vérifié). Ajoute des pièces et/ou
// des jours de pass au portefeuille d'un joueur, retrouvé par son e-mail ; ou (fiche d'un joueur, 04/12/2026)
// n'importe quel cadeau d'événement { cadeau, quantite, carte, motif } à un joueur désigné par son uid. Sert à tout tester avant les
// vrais paiements (étape 8b), puis à dépanner ou offrir des cadeaux. Le portefeuille (Firestore
// portefeuilles/<uid>) n'est écrit que par le serveur ; le jeu le lit et ajoute chaque crédit une fois.

import { randomUUID } from 'node:crypto';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { ajouterCredit, estAdminComplet, validerDemande, type Credit } from './regles.js';
import { OPTIONS } from './options.js';
import { demandeOffre } from './evenements-regles.js';
import { uidValide } from './amis-regles.js';

initializeApp();

export const crediter = onCall(OPTIONS, async (requete) => {
  const jeton = requete.auth?.token;
  // Double vérification (30/11/2026, choix de Corentin) : e-mail vérifié de l'administrateur ET fiche
  // admins/<uid> (créée à la main dans la console Firebase) portant ce même e-mail.
  const fiche = requete.auth ? (await getFirestore().doc(`admins/${requete.auth.uid}`).get()).data() : undefined;
  if (!jeton || !estAdminComplet(jeton.email, jeton.email_verified, fiche)) {
    throw new HttpsError('permission-denied', 'Réservé à l\'administrateur du jeu.');
  }
  const data = (requete.data ?? {}) as Record<string, unknown>;
  const demande = data.cadeau !== undefined ? demandeOffre(data) : validerDemande(data);
  if (typeof demande === 'string') throw new HttpsError('invalid-argument', demande);
  let uid: string;
  if (data.uid !== undefined) {
    if (!uidValide(data.uid)) throw new HttpsError('invalid-argument', 'Joueur inconnu.');
    try { uid = (await getAuth().getUser(data.uid)).uid; } catch { throw new HttpsError('not-found', 'Ce joueur n\'a plus de compte.'); }
  } else {
    const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
    if (!email) throw new HttpsError('invalid-argument', 'Indique l\'e-mail du compte du joueur.');
    try {
      uid = (await getAuth().getUserByEmail(email)).uid;
    } catch {
      throw new HttpsError('not-found', 'Aucun compte avec cet e-mail.');
    }
  }
  const ref = getFirestore().doc(`portefeuilles/${uid}`);
  const p = await getFirestore().runTransaction(async (tx) => {
    const avant = await tx.get(ref);
    const apres = ajouterCredit(avant.exists ? (avant.data() as { credits?: Credit[]; passJusqua?: string }) : null, demande, randomUUID(), new Date());
    tx.set(ref, { ...apres, maj: FieldValue.serverTimestamp() });
    return apres;
  });
  return { ok: true, pieces: demande.pieces, passJours: demande.passJours, passJusqua: p.passJusqua };
});
export { creerPaiement, stripeWebhook } from './paiements.js';
export { clan } from './clans.js';
export { recompenserGuerres } from './guerre.js';
export { createurs } from './createurs.js';
export { evenement, reclamer } from './evenements.js'; // événements cadeau (01/12/2026)
export { signaler, signalements } from './signalements.js'; // signalements des joueurs et porte de JARVIS (02/12/2026)
export { jarvisChat } from './jarvis-chat.js'; // JARVIS dans le jeu, conversation d'aide avec Claude (04/12/2026)
export { compterJoueurs } from './communaute.js'; // nombre de joueurs pour la fenêtre « Communauté » (02/12/2026)
export { tournoi } from './tournoi-noel.js'; // Tournoi de Noël (03/12/2026)
export { chat, annoncerChat } from './chat-general.js'; // chat général tenu par JARVIS (04/12/2026)
export { messagePrive } from './messages-prives.js'; // messages privés entre amis mutuels (04/12/2026)
export { championnat, avancerChampionnats } from './championnat.js'; // championnat par équipe entre joueurs (04/12/2026)
export { recompenserPole } from './pole-entrainement.js'; // Entraînement du jour et Stage de la semaine du pôle (04/12/2026)
export { publierMaintenant } from './publication.js'; // mise à jour du soir (01/12/2026)
