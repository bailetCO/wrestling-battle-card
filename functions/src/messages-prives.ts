// Messages privés entre amis mutuels (Corentin, 04/12/2026). Règles : amis-regles.ts et chat-general-regles.ts.
// Une fonction, « messagePrive », appelée par le jeu avec { action, ... } (compte obligatoire) :
//   envoyer { ami (uid), texte, age15 } : seulement entre amis mutuels (liens amisUid des deux côtés dans la base
//     en direct) ; même filtre que le chat général (plus strict pour les moins de 15 ans) ; un joueur mis en pause
//     dans le chat général l'est aussi ici ; les 50 derniers messages sont gardés.
//   signaler { ami, id } : le message part chez l'administrateur (signalements/, notification).
//   publierProfil { profil } : le joueur range son profil (pseudo, niveau, carte Personnage) dans profilsAmis/<uid>,
//     écrit et lu seulement ici (04/12/2026) ; profil { ami } : rend le profil d'un ami mutuel (« Voir le profil »),
//     ou de n'importe quel joueur pour l'administrateur (fiche d'un joueur, même double vérification qu'ailleurs).
// Firestore : conversations/<uidA_uidB> = { membres, dernier: { de, quand } } et messages/<id> = { de, texte,
// quand } ; écrits seulement ici, lus par les deux membres (firestore.rules).

import { reactionDe } from './reactions-regles.js';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { getFirestore } from 'firebase-admin/firestore';
import { getDatabaseWithUrl } from 'firebase-admin/database';
import { OPTIONS } from './options.js';
import { REGLES } from '../../src/moteur/config.js';
import { estMuet, verifierMessageChat } from './chat-general-regles.js';
import { idConversation, messagesAEffacer, profilAmiValide, uidValide } from './amis-regles.js';
import { notifier } from './signalements.js';
import { estAdminComplet } from './regles.js';

const RTDB = 'https://wrestling-battle-card-default-rtdb.europe-west1.firebasedatabase.app';
const db = () => getFirestore();
const refus = (m: string): never => { throw new HttpsError('failed-precondition', m); };

async function mutuels(a: string, b: string): Promise<boolean> {
  const rtdb = getDatabaseWithUrl(RTDB);
  const [x, y] = await Promise.all([rtdb.ref(`amisUid/${a}/${b}`).get(), rtdb.ref(`amisUid/${b}/${a}`).get()]);
  return x.val() === true && y.val() === true;
}

export const messagePrive = onCall(OPTIONS, async (requete) => {
  const jeton = requete.auth?.token;
  const uid = requete.auth?.uid;
  if (!uid || !jeton || jeton.firebase?.sign_in_provider === 'anonymous') {
    throw new HttpsError('unauthenticated', 'Crée ton compte pour écrire à tes amis (Profil, Plus, « Mon compte »).');
  }
  const d = (requete.data ?? {}) as Record<string, unknown>;
  if (d.action === 'publierProfil') {
    const p = profilAmiValide(d.profil);
    if (!p) refus('Profil invalide.');
    await db().doc(`profilsAmis/${uid}`).set({ ...p, quand: Date.now() });
    return { ok: true };
  }
  const ami = d.ami;
  if (!uidValide(ami)) refus('Ami inconnu.');
  if (d.action === 'profil') {
    const fiche = (await db().doc(`admins/${uid}`).get()).data();
    const admin = estAdminComplet(jeton.email, jeton.email_verified, fiche);
    if (!admin && !(await mutuels(uid, ami as string))) refus('Vous devez être amis tous les deux (chacun dans la liste de l\'autre).');
    const s = await db().doc(`profilsAmis/${ami}`).get();
    return { ok: true, profil: s.exists ? profilAmiValide(s.data()) : null };
  }
  const conv = idConversation(uid, ami as string);
  if (!conv) refus('Ami inconnu.');
  if (!(await mutuels(uid, ami as string))) refus('Vous devez être amis tous les deux (chacun dans la liste de l\'autre).');
  const refConv = db().doc(`conversations/${conv}`);
  const maintenant = Date.now();

  if (d.action === 'envoyer') {
    const refJoueur = db().doc(`chatJoueurs/${uid}`);
    const j = (await refJoueur.get()).data() as { muet?: number; dernierPrive?: number } | undefined;
    if (estMuet(j?.muet, maintenant)) refus('JARVIS t\'a mis en pause dans le chat : tu pourras écrire plus tard.');
    if (maintenant - Number(j?.dernierPrive ?? 0) < REGLES.amisEnLigne.delaiMessageS * 1000) refus('Doucement : attends quelques secondes entre deux messages.');
    // Réaction (0.97.0) : un visage et une phrase de la liste, pas de texte libre.
    const reac = d.reaction === undefined ? null : reactionDe(d.reaction);
    if (d.reaction !== undefined && !reac) refus('Réaction inconnue.');
    const m = reac ? { texte: reac.phrase } : verifierMessageChat(d.texte, d.age15 !== true);
    if (typeof m === 'string') refus(m);
    const texte = (m as { texte: string }).texte;
    await refJoueur.set({ dernierPrive: maintenant }, { merge: true });
    const ref = await refConv.collection('messages').add({ de: uid, texte, quand: maintenant, ...(reac ? { reaction: reac.id } : {}) });
    await refConv.set({ membres: [uid, ami].sort(), dernier: { de: uid, quand: maintenant } });
    // Les 50 derniers seulement.
    const tous = await refConv.collection('messages').orderBy('quand', 'desc').limit(REGLES.amisEnLigne.messagesGardes + 20).get();
    const effacer = messagesAEffacer(tous.docs.map((x) => ({ id: x.id, quand: Number(x.data().quand) })));
    if (effacer.length) { const lot = db().batch(); effacer.forEach((id) => lot.delete(refConv.collection('messages').doc(id))); await lot.commit(); }
    return { ok: true, id: ref.id };
  }

  if (d.action === 'signaler') {
    const id = typeof d.id === 'string' && /^[A-Za-z0-9]{1,40}$/.test(d.id) ? d.id : '';
    if (!id) refus('Message inconnu.');
    const s = await refConv.collection('messages').doc(id).get();
    const m = s.data() as { de?: string; texte?: string } | undefined;
    if (!m || m.de === uid) refus('Tu ne peux signaler que les messages de ton ami.');
    await db().collection('signalements').add({ type: 'message-prive', conversation: conv, message: id, auteur: m!.de, texte: m!.texte, par: uid, quand: maintenant });
    await notifier('Message privé signalé', (m!.texte ?? '').slice(0, 120)).catch(() => undefined);
    return { ok: true };
  }
  refus('Action inconnue.');
});
