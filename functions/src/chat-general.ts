// Chat général tenu par JARVIS (Corentin, 04/12/2026). Règles : chat-general-regles.ts.
// Une seule fonction, « chat », appelée par le jeu avec { action, ... } :
//   envoyer { texte, pseudo, age15, equipe?, epingle? } : compte obligatoire (pas de visiteur sans compte).
//     JARVIS répond juste après s'il reconnaît une question sur le jeu (réponses écrites de la page Support).
//     equipe / epingle : seulement l'administrateur (message « Équipe WBC », épinglé ou non).
//   signaler { id } : masqué au 3e joueur ; l'administrateur est prévenu (signalements/ et notification ntfy).
//   supprimer { id } : l'auteur ou l'administrateur.
//   Administrateur : epingler { id, epingle }, muet { uid, duree: '24h' | 'toujours' | 'aucun' }, retablir { id }.
// Firestore : chatGeneral/<id> (lu par les joueurs connectés, écrit seulement ici), chatJoueurs/<uid> (dernier
// message, muet ; serveur seulement), chatMasques/<id> (texte d'un message masqué ; administrateur seulement).

import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { getFirestore } from 'firebase-admin/firestore';
import { OPTIONS } from './options.js';
import { estAdminComplet } from './regles.js';
import { limiter, type Limites } from './clans-regles.js';
import {
  DELAI_CHAT, MAX_MESSAGES_CHAT, PSEUDO_EQUIPE, PSEUDO_JARVIS, estMuet, finMuet, peutSupprimerChat, signalerMessage, verifierMessageChat, verifierPseudoChat,
  type MessageChat,
} from './chat-general-regles.js';
import { reponseChatJarvis } from '../../src/page/support.js';
import { notifier } from './signalements.js';

const db = () => getFirestore();
const refus = (m: string): never => { throw new HttpsError('failed-precondition', m); };
const texte = (x: unknown) => (typeof x === 'string' ? x : '');

// Ne garde que les MAX_MESSAGES_CHAT derniers messages (les épinglés restent).
async function nettoyer() {
  const vieux = await db().collection('chatGeneral').orderBy('quand', 'desc').offset(MAX_MESSAGES_CHAT).limit(50).get();
  const lot = db().batch();
  let n = 0;
  vieux.docs.forEach((d) => { if (d.data().epingle !== true) { lot.delete(d.ref); n++; } });
  if (n) await lot.commit();
}

export const chat = onCall(OPTIONS, async (requete) => {
  const jeton = requete.auth?.token;
  const uid = requete.auth?.uid;
  if (!uid || !jeton || jeton.firebase?.sign_in_provider === 'anonymous') {
    throw new HttpsError('unauthenticated', 'Crée ton compte pour écrire dans le chat (Profil, Plus, « Mon compte »).');
  }
  const d = (requete.data ?? {}) as Record<string, unknown>;
  const action = texte(d.action);
  const fiche = (await db().doc(`admins/${uid}`).get()).data();
  const admin = estAdminComplet(jeton.email, jeton.email_verified, fiche);
  const refLimites = db().doc(`limitesChat/${uid}`);
  const limites = limiter((await refLimites.get()).data() as Partial<Limites> | undefined, action, Date.now());
  if (typeof limites === 'string') throw new HttpsError('resource-exhausted', limites);
  await refLimites.set(limites);
  const maintenant = Date.now();
  const refJoueur = db().doc(`chatJoueurs/${uid}`);

  if (action === 'envoyer') {
    const equipe = d.equipe === true;
    if (equipe && !admin) refus('Réservé à l\'équipe du jeu.');
    const j = (await refJoueur.get()).data() as { dernier?: number; muet?: number } | undefined;
    if (!admin && estMuet(j?.muet, maintenant)) refus('JARVIS t\'a mis en pause dans le chat : tu pourras écrire plus tard.');
    if (!admin && maintenant - Number(j?.dernier ?? 0) < DELAI_CHAT) refus('Doucement : attends quelques secondes entre deux messages.');
    const m = verifierMessageChat(d.texte, !admin && d.age15 !== true);
    if (typeof m === 'string') refus(m);
    const pseudo = equipe ? PSEUDO_EQUIPE : verifierPseudoChat(d.pseudo);
    if (!pseudo) refus('Pseudo invalide : change-le dans ton profil.');
    const t = (m as { texte: string }).texte;
    const msg: MessageChat = { uid, pseudo: pseudo!, texte: t, quand: maintenant, type: equipe ? 'equipe' : 'joueur', ...(equipe && d.epingle === true ? { epingle: true } : {}) };
    const ref = await db().collection('chatGeneral').add(msg);
    await refJoueur.set({ dernier: maintenant }, { merge: true });
    // JARVIS guide le joueur s'il reconnaît une question sur le jeu.
    const r = equipe ? null : reponseChatJarvis(t);
    if (r) {
      const rep: MessageChat = { uid: 'jarvis', pseudo: PSEUDO_JARVIS, texte: r, quand: maintenant + 1, type: 'jarvis', cite: { pseudo: pseudo!, texte: t.slice(0, 120) } };
      await db().collection('chatGeneral').add(rep);
    }
    await nettoyer().catch(() => undefined);
    return { ok: true, id: ref.id, jarvis: !!r };
  }

  const id = texte(d.id);
  if (['signaler', 'supprimer', 'epingler', 'retablir'].includes(action)) {
    if (!/^[A-Za-z0-9]{1,40}$/.test(id)) refus('Message inconnu.');
    const ref = db().doc(`chatGeneral/${id}`);
    const s = await ref.get();
    if (!s.exists) refus('Ce message n\'existe plus.');
    const m = s.data() as MessageChat;
    if (action === 'signaler') {
      const r = signalerMessage(m, uid);
      if (typeof r === 'string') refus(r);
      const { signalePar, masque } = r as { signalePar: string[]; masque: boolean };
      if (masque && !m.masque) {
        await db().doc(`chatMasques/${id}`).set({ texte: m.texte, uid: m.uid, pseudo: m.pseudo, quand: maintenant });
        await ref.update({ signalePar, masque: true, texte: '' });
        await notifier('Chat : message masqué', `${m.pseudo} : ${m.texte.slice(0, 120)}`).catch(() => undefined);
      } else await ref.update({ signalePar });
      await db().collection('signalements').add({ type: 'chat-general', message: id, auteur: m.uid, pseudoAuteur: m.pseudo, texte: m.texte, par: uid, quand: maintenant });
      return { ok: true, masque };
    }
    if (action === 'supprimer') {
      if (!peutSupprimerChat(m, uid, admin)) refus('Seuls son auteur et l\'équipe du jeu suppriment un message.');
      await ref.delete();
      await db().doc(`chatMasques/${id}`).delete().catch(() => undefined);
      return { ok: true };
    }
    if (!admin) refus('Réservé à l\'équipe du jeu.');
    if (action === 'epingler') { await ref.update({ epingle: d.epingle === true }); return { ok: true }; }
    // retablir : le message revient, les signalements sont effacés.
    const cache = (await db().doc(`chatMasques/${id}`).get()).data() as { texte?: string } | undefined;
    await ref.update({ masque: false, signalePar: [], texte: cache?.texte ?? m.texte });
    await db().doc(`chatMasques/${id}`).delete().catch(() => undefined);
    return { ok: true };
  }

  if (action === 'muet') {
    if (!admin) refus('Réservé à l\'équipe du jeu.');
    const cible = texte(d.uid);
    if (!/^[A-Za-z0-9_-]{1,128}$/.test(cible) || cible === 'jarvis') refus('Joueur inconnu.');
    const fin = finMuet(d.duree, maintenant);
    if (fin === null) refus('Durée inconnue.');
    await db().doc(`chatJoueurs/${cible}`).set({ muet: fin }, { merge: true });
    return { ok: true };
  }
  refus('Action inconnue.');
});
