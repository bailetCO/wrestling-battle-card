// JARVIS dans le jeu (04/12/2026) : envoi de la conversation d'aide à la fonction « jarvisChat » du serveur, qui
// appelle Claude. Règles : functions/src/jarvis-chat-regles.ts ; chiffres : REGLES.jarvisChat.

import { FIREBASE, connexion } from './firebase';
import type { LigneChat } from '../../functions/src/jarvis-chat-regles';

const FONCTIONS = `https://europe-west1-${FIREBASE.projectId}.cloudfunctions.net`;

export interface ReponseJarvis { reponse: string; resume: string; pret: boolean; conversations: number; messages: number }

export const nouvelleConversation = () => (globalThis.crypto?.randomUUID?.() ?? `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`).toLowerCase();

// Réponse de JARVIS, ou le message d'erreur à montrer au joueur.
export async function discuterAvecJarvis(id: string, lignes: LigneChat[], ecran: string, version: string): Promise<ReponseJarvis | string> {
  try {
    const s = await connexion();
    const r = await fetch(`${FONCTIONS}/jarvisChat`, {
      method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` },
      body: JSON.stringify({ data: { id, lignes, ecran, version } }),
    });
    const rep = (await r.json().catch(() => ({}))) as { result?: ReponseJarvis; error?: { message?: string } };
    if (r.ok && rep.result?.reponse) return rep.result;
    return rep.error?.message ?? (r.status === 404 ? 'JARVIS n\'est pas encore en ligne. Envoie ton signalement : l\'équipe le lira.' : 'JARVIS ne répond pas pour l\'instant. Réessaie dans un moment.');
  } catch {
    return 'Pas de connexion internet. Réessaie dans un moment.';
  }
}
