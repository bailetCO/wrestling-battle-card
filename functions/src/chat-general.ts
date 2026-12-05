// Chat général tenu par JARVIS (Corentin, 04/12/2026). Règles : chat-general-regles.ts.
// Une seule fonction, « chat », appelée par le jeu avec { action, ... } :
//   envoyer { texte, pseudo, age15, equipe?, epingle? } : compte obligatoire (pas de visiteur sans compte).
//     JARVIS répond juste après s'il reconnaît une question sur le jeu (réponses écrites de la page Support).
//     equipe / epingle : seulement l'administrateur (message « Équipe WBC », épinglé ou non).
//   signaler { id } : masqué au 3e joueur ; l'administrateur est prévenu (signalements/ et notification ntfy).
//   supprimer { id } : l'auteur ou l'administrateur.
//   Administrateur : epingler { id, epingle }, muet { uid, duree: '24h' | 'toujours' | 'aucun' }, retablir { id },
//     annonce { annonce } : JARVIS publie tout de suite une annonce du Kit communication (src/page/annonces-chat.ts),
//     avec son image ; une seule fois par annonce (supprimer le message pour la republier).
//     programmer { annonce, quand } (quand = date en ms, ou null pour annuler) : l'annonce partira toute seule ;
//     programmees {} : les annonces programmées et celles déjà parues (pour le tableau de bord).
// Épinglage : les 3 dernières annonces restent en haut, 5 jours au plus (chat-general-regles.ts).
// Tâche « annoncerChat » (toutes les 15 minutes, heure de France) : envoie les annonces programmées dont l'heure
// est passée et les annonces datées du jour (calendrier et cadeau de l'Avent), puis range les épinglés.
// Firestore annoncesProgrammees/<annonce> = { quand } : serveur seulement.
// Firestore : chatGeneral/<id> (lu par les joueurs connectés, écrit seulement ici), chatJoueurs/<uid> (dernier
// message, muet ; serveur seulement), chatMasques/<id> (texte d'un message masqué ; administrateur seulement).

import { REACTIONS } from '../../src/moteur/config.js';
import { reactionDe } from './reactions-regles.js';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { OPTIONS } from './options.js';
import { estAdminComplet } from './regles.js';
import { limiter, type Limites } from './clans-regles.js';
import {
  DELAI_CHAT, DUREE_EPINGLE_ANNONCE, MAX_MESSAGES_CHAT, epinglesVisibles, verifierProgrammation, PSEUDO_EQUIPE, PSEUDO_JARVIS, estMuet, finMuet, peutSupprimerChat, signalerMessage, verifierMessageChat, verifierPseudoChat,
  type MessageChat,
} from './chat-general-regles.js';
import { reponseChatJarvis } from '../../src/page/support.js';
import { ANNONCES_CHAT, annonceChat, annoncesDues, idMessageAnnonce, imageAnnonce, type AnnonceChat } from '../../src/page/annonces-chat.js';
import { notifier } from './signalements.js';

const db = () => getFirestore();
const refus = (m: string): never => { throw new HttpsError('failed-precondition', m); };
const texte = (x: unknown) => (typeof x === 'string' ? x : '');

// Ne garde que les MAX_MESSAGES_CHAT derniers messages (les épinglés restent).
async function nettoyer() {
  const vieux = await db().collection('chatGeneral').orderBy('quand', 'desc').offset(MAX_MESSAGES_CHAT).limit(50).get();
  const lot = db().batch();
  let n = 0;
  vieux.docs.forEach((d) => { if (d.data().epingle !== true) { lot.delete(d.ref); lot.delete(db().doc(`chatSignales/${d.id}`)); n++; } });
  // Réactions de plus d'une heure (0.97.0) : effacées.
  const passees = await db().collection('chatGeneral').where('quand', '<', Date.now() - REACTIONS.dureeChatMs).orderBy('quand', 'desc').limit(100).get();
  passees.docs.forEach((d) => { if (typeof d.data().reaction === 'string' && d.data().epingle !== true) { lot.delete(d.ref); lot.delete(db().doc(`chatSignales/${d.id}`)); n++; } });
  if (n) await lot.commit();
}

// Le message de JARVIS pour une annonce, épinglé 24 h.
const messageAnnonce = (a: AnnonceChat, maintenant: number): MessageChat => ({
  uid: 'jarvis', pseudo: PSEUDO_JARVIS, texte: a.texte, quand: maintenant, type: 'jarvis', epingle: true, epingleJusqua: maintenant + DUREE_EPINGLE_ANNONCE,
  annonce: a.id, image: imageAnnonce(a), ...(a.lien ? { lien: a.lien } : {}), ...(a.bouton ? { bouton: a.bouton } : {}),
});
// Range les épinglés : une annonce plus ancienne que les 3 dernières, ou de plus de 5 jours, quitte le haut.
async function rangerEpingles(maintenant: number) {
  const docs = (await db().collection('chatGeneral').where('epingle', '==', true).get()).docs;
  const garder = new Set(epinglesVisibles(docs.map((d) => ({ ...(d.data() as MessageChat), id: d.id })), maintenant).map((m) => m.id));
  await Promise.all(docs.filter((d) => !garder.has(d.id)).map((d) => d.ref.update({ epingle: false })));
}
// Publie l'annonce (false si déjà dans le chat).
async function publierAnnonce(a: AnnonceChat, maintenant: number): Promise<boolean> {
  try { await db().doc(`chatGeneral/${idMessageAnnonce(a)}`).create(messageAnnonce(a, maintenant)); } catch { return false; }
  await rangerEpingles(maintenant).catch(() => undefined);
  return true;
}
const heureParis = (ms: number) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return { jour: `${p.year}-${p.month}-${p.day}`, heure: Number(p.hour) };
};

export const annoncerChat = onSchedule({ ...OPTIONS, schedule: '*/15 * * * *', timeZone: 'Europe/Paris' }, async () => {
  const maintenant = Date.now();
  // Programmées au tableau de bord, dans l'ordre de leur heure.
  const prog = (await db().collection('annoncesProgrammees').where('quand', '<=', maintenant).get()).docs.sort((x, y) => x.data().quand - y.data().quand);
  for (const d of prog) {
    const a = annonceChat(d.id);
    if (a) await publierAnnonce(a, Date.now());
    await d.ref.delete();
  }
  // Datées (Avent).
  const { jour, heure } = heureParis(maintenant);
  for (const a of annoncesDues(jour, heure)) await publierAnnonce(a, Date.now());
  await rangerEpingles(Date.now());
});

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
    // Réaction (0.97.0) : un visage et une phrase de la liste, pas de texte libre.
    const reac = d.reaction === undefined ? null : reactionDe(d.reaction);
    if (d.reaction !== undefined && !reac) refus('Réaction inconnue.');
    const m = reac ? { texte: reac.phrase } : verifierMessageChat(d.texte, !admin && d.age15 !== true);
    if (typeof m === 'string') refus(m);
    const pseudo = equipe ? PSEUDO_EQUIPE : verifierPseudoChat(d.pseudo, admin);
    if (!pseudo) refus('Pseudo invalide : change-le dans ton profil.');
    const t = (m as { texte: string }).texte;
    const msg: MessageChat = { uid, pseudo: pseudo!, texte: t, quand: maintenant, type: equipe ? 'equipe' : 'joueur', ...(equipe && d.epingle === true ? { epingle: true } : {}), ...(reac ? { reaction: reac.id } : {}) };
    const ref = await db().collection('chatGeneral').add(msg);
    await refJoueur.set({ dernier: maintenant }, { merge: true });
    // JARVIS guide le joueur s'il reconnaît une question sur le jeu.
    const r = equipe || reac ? null : reponseChatJarvis(t);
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
      // Qui a signalé : gardé dans chatSignales/<id>, lu seulement par le serveur (contrôle JARVIS, 04/12/2026).
      // Le message, lu par tous les joueurs, ne garde que le nombre de signalements.
      const refS = db().doc(`chatSignales/${id}`);
      const deja = ((await refS.get()).data()?.par as string[] | undefined) ?? m.signalePar ?? [];
      const r = signalerMessage({ ...m, signalePar: deja }, uid);
      if (typeof r === 'string') refus(r);
      const { signalePar, masque } = r as { signalePar: string[]; masque: boolean };
      await refS.set({ par: signalePar });
      if (masque && !m.masque) {
        await db().doc(`chatMasques/${id}`).set({ texte: m.texte, uid: m.uid, pseudo: m.pseudo, quand: maintenant });
        await ref.update({ signalePar: FieldValue.delete(), nbSignales: signalePar.length, masque: true, texte: '' });
        await notifier('Chat : message masqué', `${m.pseudo} : ${m.texte.slice(0, 120)}`).catch(() => undefined);
      } else await ref.update({ signalePar: FieldValue.delete(), nbSignales: signalePar.length });
      await db().collection('signalements').add({ type: 'chat-general', message: id, auteur: m.uid, pseudoAuteur: m.pseudo, texte: m.texte, par: uid, quand: maintenant });
      return { ok: true, masque };
    }
    if (action === 'supprimer') {
      if (!peutSupprimerChat(m, uid, admin)) refus('Seuls son auteur et l\'équipe du jeu suppriment un message.');
      await ref.delete();
      await db().doc(`chatMasques/${id}`).delete().catch(() => undefined);
      await db().doc(`chatSignales/${id}`).delete().catch(() => undefined);
      return { ok: true };
    }
    if (!admin) refus('Réservé à l\'équipe du jeu.');
    if (action === 'epingler') { await ref.update({ epingle: d.epingle === true }); return { ok: true }; }
    // retablir : le message revient, les signalements sont effacés.
    const cache = (await db().doc(`chatMasques/${id}`).get()).data() as { texte?: string } | undefined;
    await ref.update({ masque: false, signalePar: FieldValue.delete(), nbSignales: 0, texte: cache?.texte ?? m.texte });
    await db().doc(`chatMasques/${id}`).delete().catch(() => undefined);
    await db().doc(`chatSignales/${id}`).delete().catch(() => undefined);
    return { ok: true };
  }

  if (action === 'annonce') {
    if (!admin) refus('Réservé à l\'équipe du jeu.');
    const a = annonceChat(texte(d.annonce));
    if (!a) refus('Annonce inconnue.');
    if (!(await publierAnnonce(a!, maintenant))) refus('Déjà annoncée dans le chat (supprime le message pour la republier).');
    await db().doc(`annoncesProgrammees/${a!.id}`).delete().catch(() => undefined);
    await nettoyer().catch(() => undefined);
    return { ok: true };
  }
  if (action === 'programmer') {
    if (!admin) refus('Réservé à l\'équipe du jeu.');
    const a = annonceChat(texte(d.annonce));
    if (!a) refus('Annonce inconnue.');
    const ref = db().doc(`annoncesProgrammees/${a!.id}`);
    if (d.quand === null) { await ref.delete(); return { ok: true }; }
    const quand = verifierProgrammation(d.quand, maintenant);
    if (quand === null) refus('Choisis une date à venir (90 jours au plus).');
    await ref.set({ quand });
    return { ok: true, quand };
  }
  if (action === 'programmees') {
    if (!admin) refus('Réservé à l\'équipe du jeu.');
    const prog: Record<string, number> = {};
    (await db().collection('annoncesProgrammees').get()).docs.forEach((x) => { prog[x.id] = Number(x.data().quand); });
    const refs = ANNONCES_CHAT.map((a) => db().doc(`chatGeneral/${idMessageAnnonce(a)}`));
    const parues: Record<string, number> = {};
    (await db().getAll(...refs)).forEach((x, i) => { if (x.exists) parues[ANNONCES_CHAT[i].id] = Number(x.data()?.quand ?? 0); });
    return { ok: true, programmees: prog, parues };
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
