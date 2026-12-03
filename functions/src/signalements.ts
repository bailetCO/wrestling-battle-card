// Signalements de problèmes par les joueurs (02/12/2026). Règles : signalements-regles.ts.
//
// signaler : appelé par le jeu (tout joueur connecté, même sans compte). Vérifie le signalement, l'enregistre
//   dans signalements/<id> (lisible seulement par l'administrateur), un toutes les 2 minutes par joueur, puis
//   prévient Corentin sur son téléphone (application ntfy).
// signalements : la porte d'accès de JARVIS, protégée par une clé (en-tête X-Jarvis-Key).
//   GET  ?statut=nouveau|en-cours|traite&limite=1..20 : les signalements, avec leurs captures (base64).
//   Chaque signalement porte « admin » (03/12/2026, skill /signalement) : vrai seulement si l'auteur est
//   l'administrateur (même double vérification que ses autres pouvoirs : e-mail vérifié + fiche admins/<uid>).
//   Le pseudo, tapé sur le téléphone, ne compte pas : n'importe qui peut prendre le même.
//   Ceux des joueurs restent invisibles (GET) et intouchables (POST) tant que Corentin ne les a pas approuvés
//   (champ « jarvis » = « approuve », posé depuis son tableau de bord).
//   POST { id, statut, note } : change le statut (« en-cours », « traite ») et garde une note de JARVIS.
// Réglages privés (créés à la main dans la console Firebase, jamais dans le dépôt) :
//   reglagesPrives/serveur : { ntfy: "<nom du sujet ntfy>", jarvis: "<clé de JARVIS>" }.
//   Sans ntfy : pas de notification. Sans clé : la porte de JARVIS reste fermée.

import { HttpsError, onCall, onRequest } from 'firebase-functions/v2/https';
import { FieldValue, getFirestore, Timestamp } from 'firebase-admin/firestore';
import { emailRetenu, LIMITES_SIGNALEMENT, memeCle, visiblePourJarvis, STATUTS_SIGNALEMENT, texteNotification, validerSignalement, validerSuivi, type StatutSignalement } from './signalements-regles.js';
import { OPTIONS } from './options.js';
import { estAdminComplet } from './regles.js';

interface ReglagesPrives { ntfy?: string; jarvis?: string }
async function reglagesPrives(): Promise<ReglagesPrives> {
  const d = (await getFirestore().doc('reglagesPrives/serveur').get()).data() ?? {};
  return { ntfy: typeof d.ntfy === 'string' ? d.ntfy : undefined, jarvis: typeof d.jarvis === 'string' ? d.jarvis : undefined };
}

// Notification sur le téléphone de Corentin (application ntfy) ; une erreur ne bloque jamais le signalement.
export async function notifier(titre: string, message: string, lien = 'https://bailetco.github.io/wrestling-battle-card/#tableau'): Promise<void> {
  try {
    const { ntfy } = await reglagesPrives();
    if (!ntfy || !/^[A-Za-z0-9_-]{6,64}$/.test(ntfy)) return;
    // Publication en JSON : accents et émojis passent dans le titre (pas dans un en-tête HTTP).
    await fetch('https://ntfy.sh/', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ topic: ntfy, title: titre, message, click: lien, tags: ['wrestling'] }) });
  } catch { /* pas de notification : tant pis */ }
}

export const signaler = onCall({ ...OPTIONS, memory: '512MiB' }, async (requete) => {
  if (!requete.auth) throw new HttpsError('unauthenticated', 'Connexion au serveur impossible : recharge le jeu et réessaie.');
  const d = validerSignalement((requete.data ?? {}) as Record<string, unknown>);
  if (typeof d === 'string') throw new HttpsError('invalid-argument', d);
  const db = getFirestore();
  const limite = db.doc(`limitesSignalements/${requete.auth.uid}`);
  const ref = db.collection('signalements').doc();
  const compte = requete.auth.token.firebase?.sign_in_provider !== 'anonymous';
  const email = emailRetenu(compte, requete.auth.token.email, d.email);
  const fiche = compte ? (await db.doc(`admins/${requete.auth.uid}`).get()).data() : undefined;
  const admin = compte && estAdminComplet(requete.auth.token.email, requete.auth.token.email_verified, fiche);
  await db.runTransaction(async (tx) => {
    const avant = (await tx.get(limite)).data()?.dernier as Timestamp | undefined;
    if (avant && Date.now() - avant.toMillis() < LIMITES_SIGNALEMENT.delaiS * 1000) {
      throw new HttpsError('resource-exhausted', 'Tu viens d\'envoyer un signalement : attends 2 minutes avant le suivant.');
    }
    tx.set(limite, { dernier: FieldValue.serverTimestamp() });
    tx.set(ref, {
      uid: requete.auth!.uid, compte, admin,
      theme: d.theme, texte: d.texte, sujets: d.sujets, pseudo: d.pseudo, age15: d.age15, email,
      version: d.version, ecranJeu: d.ecranJeu, appareil: d.appareil, ecran: d.ecran, combat: d.combat || null,
      ...(d.capture ? { capture: Buffer.from(d.capture, 'base64') } : {}), ...(d.capture2 ? { capture2: Buffer.from(d.capture2, 'base64') } : {}),
      statut: 'nouveau', note: '', envoye: FieldValue.serverTimestamp(),
    });
  });
  const n = texteNotification(d);
  await notifier(n.titre, n.message);
  return { ok: true, id: ref.id };
});

const base64 = (x: unknown) => (x instanceof Uint8Array ? Buffer.from(x).toString('base64') : null);
const date = (x: unknown) => (x instanceof Timestamp ? x.toDate().toISOString() : null);

export const signalements = onRequest({ ...OPTIONS, memory: '512MiB' }, async (req, res) => {
  const { jarvis } = await reglagesPrives();
  if (!jarvis || !memeCle(String(req.get('x-jarvis-key') ?? ''), jarvis)) { res.status(403).json({ erreur: 'Clé refusée.' }); return; }
  const db = getFirestore();
  if (req.method === 'GET') {
    const statut = (STATUTS_SIGNALEMENT.find((s) => s === req.query.statut) ?? 'nouveau') as StatutSignalement;
    const limite = Math.min(20, Math.max(1, Number(req.query.limite) || 10));
    // Plus large que la limite : ceux des joueurs pas encore approuvés par Corentin sont retirés ensuite.
    const docs = (await db.collection('signalements').where('statut', '==', statut).limit(100).get()).docs;
    // Signalements d'avant le 03/12/2026 (sans « admin ») : auteur administrateur si sa fiche admins/<uid> existe.
    const fiches = new Map<string, Promise<boolean>>();
    const ficheAdmin = (uid: unknown) => {
      if (typeof uid !== 'string' || !uid) return Promise.resolve(false);
      if (!fiches.has(uid)) fiches.set(uid, db.doc(`admins/${uid}`).get().then((f) => f.exists));
      return fiches.get(uid)!;
    };
    const lus = await Promise.all(docs.map(async (doc) => {
      const x = doc.data();
      const admin = typeof x.admin === 'boolean' ? x.admin : x.compte === true && await ficheAdmin(x.uid);
      if (!visiblePourJarvis(admin, x.jarvis)) return null; // joueur pas encore approuvé : invisible pour JARVIS
      return {
        id: doc.id, admin, statut: x.statut, theme: x.theme, sujets: x.sujets ?? [], texte: x.texte, pseudo: x.pseudo, version: x.version, ecranJeu: x.ecranJeu,
        appareil: x.appareil, ecran: x.ecran, combat: x.combat ?? null, note: x.note ?? '', envoye: date(x.envoye),
        capture: base64(x.capture), capture2: base64(x.capture2),
      };
    }));
    res.json({ signalements: lus.filter((x) => x !== null).slice(0, limite) });
    return;
  }
  if (req.method === 'POST') {
    const s = validerSuivi((req.body ?? {}) as Record<string, unknown>);
    if (typeof s === 'string') { res.status(400).json({ erreur: s }); return; }
    const ref = db.doc(`signalements/${s.id}`);
    const x = (await ref.get()).data();
    if (!x) { res.status(404).json({ erreur: 'Signalement inconnu.' }); return; }
    const admin = typeof x.admin === 'boolean' ? x.admin : x.compte === true && (await db.doc(`admins/${x.uid}`).get()).exists;
    if (!visiblePourJarvis(admin, x.jarvis)) { res.status(404).json({ erreur: 'Signalement inconnu.' }); return; } // pas encore approuvé
    await ref.update({ statut: s.statut, note: s.note, suivi: FieldValue.serverTimestamp() });
    res.json({ ok: true });
    return;
  }
  res.status(405).json({ erreur: 'Méthode non prise en charge.' });
});
