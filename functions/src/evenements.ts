// Événements cadeau (01/12/2026, demande de Corentin). Règles : evenements-regles.ts.
//
// evenement : réservé à l'administrateur (même double vérification que « crediter »). Crée un événement
//   (il commence tout de suite), en arrête un avant la fin, ou donne le bilan des cadeaux récupérés
//   (action « bilan », 03/12/2026 : nombre de joueurs et pseudos, pour le tableau de bord).
// reclamer : appelé par le jeu d'un joueur connecté à son compte, à chaque passage par l'accueil. Le serveur
//   ajoute à son portefeuille le cadeau de chaque événement en cours, une seule fois (crédit evt-<id>).

import { randomUUID } from 'node:crypto';
import { HttpsError, onCall, type CallableRequest } from 'firebase-functions/v2/https';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { ajouterCredit, estAdminComplet, type Credit } from './regles.js';
import { bilanEvenements, creditEvenement, evenementActif, evenementsAvent, fusionnerEvenements, idCreditEvenement, joueursParEvenement, nouvelEvenement, validerEvenement, type Evenement } from './evenements-regles.js';
import { OPTIONS } from './options.js';

async function verifierAdmin(requete: CallableRequest) {
  const jeton = requete.auth?.token;
  const fiche = requete.auth ? (await getFirestore().doc(`admins/${requete.auth.uid}`).get()).data() : undefined;
  if (!jeton || !estAdminComplet(jeton.email, jeton.email_verified, fiche)) {
    throw new HttpsError('permission-denied', 'Réservé à l\'administrateur du jeu.');
  }
}

export const evenement = onCall(OPTIONS, async (requete) => {
  await verifierAdmin(requete);
  const data = (requete.data ?? {}) as Record<string, unknown>;
  if (data.action === 'arreter') {
    const id = typeof data.id === 'string' ? data.id : '';
    if (!/^[A-Za-z0-9-]{1,60}$/.test(id)) throw new HttpsError('invalid-argument', 'Événement inconnu.');
    const ref = getFirestore().doc(`evenements/${id}`);
    const programme = evenementsAvent().find((e) => e.id === id); // jour du calendrier de l'Avent
    if ((await ref.get()).exists) await ref.update({ arrete: true });
    else if (programme) await ref.set({ ...programme, arrete: true });
    else throw new HttpsError('not-found', 'Événement inconnu.');
    return { ok: true };
  }
  // Bilan (03/12/2026) : combien de joueurs ont reçu le cadeau de chaque événement, et leurs pseudos.
  if (data.action === 'bilan') {
    const db = getFirestore();
    const porte = (await db.collection('portefeuilles').select('credits').get()).docs
      .map((d) => ({ uid: d.id, credits: ((d.get('credits') ?? []) as { id?: unknown }[]).map((c) => (typeof c?.id === 'string' ? c.id : '')) }));
    const parEvt = joueursParEvenement(porte);
    const uids = [...new Set([...parEvt.values()].flat())];
    const pseudos = new Map<string, string>();
    for (let i = 0; i < uids.length; i += 100) {
      const refs = uids.slice(i, i + 100).map((u) => db.doc(`comptes/${u}`));
      if (refs.length) (await db.getAll(...refs, { fieldMask: ['coach'] })).forEach((d) => { const c = d.get('coach'); if (typeof c === 'string') pseudos.set(d.id, c.slice(0, 40)); });
    }
    const docs = (await db.collection('evenements').get()).docs.map((d) => ({ ...(d.data() as Omit<Evenement, 'id'>), id: d.id }));
    return { ok: true, bilan: bilanEvenements(fusionnerEvenements(docs), parEvt, pseudos, new Date()) };
  }
  const demande = validerEvenement(data);
  if (typeof demande === 'string') throw new HttpsError('invalid-argument', demande);
  const e = nouvelEvenement(demande, randomUUID(), new Date());
  await getFirestore().doc(`evenements/${e.id}`).set(e);
  return { ok: true, evenement: e };
});

export const reclamer = onCall(OPTIONS, async (requete) => {
  const jeton = requete.auth?.token;
  if (!requete.auth || !jeton || jeton.firebase?.sign_in_provider === 'anonymous') {
    throw new HttpsError('unauthenticated', 'Connecte-toi à ton compte pour recevoir les cadeaux des événements.');
  }
  const maintenant = new Date();
  // Les événements pas encore finis (les dates ISO se comparent comme du texte).
  const docs = (await getFirestore().collection('evenements').where('fin', '>', maintenant.toISOString()).get()).docs;
  const base = docs.map((d) => ({ ...(d.data() as Omit<Evenement, 'id'>), id: d.id }));
  const actifs = fusionnerEvenements(base).filter((e) => evenementActif(e, maintenant)); // + calendrier de l'Avent
  if (!actifs.length) return { ok: true, recus: 0 };
  const ref = getFirestore().doc(`portefeuilles/${requete.auth.uid}`);
  const recus = await getFirestore().runTransaction(async (tx) => {
    const avant = await tx.get(ref);
    let p = avant.exists ? (avant.data() as { credits?: Credit[]; passJusqua?: string }) : null;
    let n = 0;
    for (const e of actifs) {
      const id = idCreditEvenement(e.id);
      if (p?.credits?.some((x) => x.id === id)) continue;
      p = ajouterCredit(p, creditEvenement(e), id, maintenant);
      n++;
    }
    if (n) tx.set(ref, { ...p, maj: FieldValue.serverTimestamp() });
    return n;
  });
  return { ok: true, recus };
});
