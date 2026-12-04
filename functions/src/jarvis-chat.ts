// JARVIS dans le jeu (04/12/2026) : la fonction « jarvisChat » appelle Claude (Anthropic) pour la conversation
// d'aide de la fenêtre JARVIS. Règles et consignes : jarvis-chat-regles.ts.
// - La clé Anthropic est un secret du serveur (ANTHROPIC_API_KEY, rangé par GitHub au moment de la mise en ligne) :
//   elle n'est jamais dans le jeu. Tant qu'elle n'est pas rangée (valeur « a-definir »), JARVIS répond qu'il
//   n'est pas encore branché.
// - Fiches Firestore (écrites seulement par le serveur) : jarvisChatJoueurs/<uid> (conversations du jour) et
//   jarvisChatJours/<jour> (dépense du jour en dollars, nombre d'appels). Aucun texte de conversation n'est gardé.

import Anthropic from '@anthropic-ai/sdk';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { REGLES } from '../../src/moteur/config.js';
import { OPTIONS } from './options.js';
import { estAdminComplet } from './regles.js';
import {
  SCHEMA_SORTIE, autoriserConversation, consignesJarvis, contexteTechnique, conversationsRestantes, coutDollars,
  jourParis, lireSortie, plafondAtteint, validerChat,
} from './jarvis-chat-regles.js';

const CLE_ANTHROPIC = defineSecret('ANTHROPIC_API_KEY');
const J = REGLES.jarvisChat;
const db = () => getFirestore();
let client: Anthropic | null = null;
const CONSIGNES = consignesJarvis();

export const jarvisChat = onCall({ ...OPTIONS, secrets: [CLE_ANTHROPIC], timeoutSeconds: 60 }, async (requete) => {
  const jeton = requete.auth?.token;
  const uid = requete.auth?.uid;
  if (!uid || !jeton || jeton.firebase?.sign_in_provider === 'anonymous') {
    throw new HttpsError('unauthenticated', 'Crée ton compte pour discuter avec JARVIS (Profil, Plus, « Mon compte »).');
  }
  const cle = CLE_ANTHROPIC.value();
  if (!cle || cle === 'a-definir') throw new HttpsError('failed-precondition', 'JARVIS n\'est pas encore branché. Envoie ton signalement : l\'équipe le lira.');
  const demande = validerChat((requete.data ?? {}) as Record<string, unknown>);
  if (typeof demande === 'string') throw new HttpsError('invalid-argument', demande);
  const fiche = (await db().doc(`admins/${uid}`).get()).data();
  const admin = estAdminComplet(jeton.email, jeton.email_verified, fiche);

  const jour = jourParis(Date.now());
  const refJour = db().doc(`jarvisChatJours/${jour}`);
  const refJoueur = db().doc(`jarvisChatJoueurs/${uid}`);
  const quota = await db().runTransaction(async (tx) => {
    const [j, q] = await Promise.all([tx.get(refJour), tx.get(refJoueur)]);
    if (!admin && plafondAtteint(j.data()?.depense)) return 'JARVIS a beaucoup discuté aujourd\'hui : il se repose jusqu\'à demain. Envoie ton signalement, l\'équipe le lira.';
    const r = autoriserConversation(q.data(), demande.id, jour, admin);
    if (typeof r !== 'string') tx.set(refJoueur, r);
    return r;
  });
  if (typeof quota === 'string') throw new HttpsError('resource-exhausted', quota);

  client ??= new Anthropic({ apiKey: cle, timeout: 45_000, maxRetries: 1 });
  const messages: Anthropic.Beta.BetaMessageParam[] = demande.lignes.map((l, i) => ({
    role: l.qui === 'joueur' ? 'user' : 'assistant',
    content: i === 0 ? `${contexteTechnique(demande)}\n${l.texte}` : l.texte,
  }));
  let reponse: Anthropic.Beta.BetaMessage;
  try {
    reponse = await client.beta.messages.create({
      model: J.modele,
      max_tokens: 2000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default', // si Claude refuse par prudence, un autre modèle reprend la même demande
      system: [{ type: 'text', text: CONSIGNES, cache_control: { type: 'ephemeral' } }],
      output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA_SORTIE } },
      messages,
    });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) throw new HttpsError('resource-exhausted', 'JARVIS est très demandé : réessaie dans une minute.');
    if (e instanceof Anthropic.AuthenticationError) throw new HttpsError('failed-precondition', 'JARVIS n\'est pas encore branché. Envoie ton signalement : l\'équipe le lira.');
    console.error('jarvisChat : appel à Claude impossible', e instanceof Anthropic.APIError ? `${e.status} ${e.message}` : e);
    throw new HttpsError('unavailable', 'JARVIS ne répond pas pour l\'instant. Réessaie dans un moment, ou envoie ton signalement.');
  }
  await refJour.set({ depense: FieldValue.increment(coutDollars(reponse.usage)), appels: FieldValue.increment(1) }, { merge: true });

  const restantes = { conversations: conversationsRestantes(quota, admin), messages: admin ? 99 : Math.max(0, J.messagesParConversation - demande.lignes.filter((l) => l.qui === 'joueur').length) };
  if (reponse.stop_reason === 'refusal') {
    return { reponse: 'Je ne peux pas t\'aider là-dessus, coach. Je peux seulement t\'aider pour le jeu.', resume: '', pret: false, ...restantes };
  }
  const texte = reponse.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('');
  const sortie = lireSortie(texte);
  if (!sortie) throw new HttpsError('unavailable', 'JARVIS s\'est emmêlé dans sa réponse. Réessaie, ou envoie ton signalement.');
  return { ...sortie, ...restantes };
});
