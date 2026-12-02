// Envoi d'un signalement au serveur (fonction « signaler », 02/12/2026). Règles : functions/src/signalements-regles.ts.

import { FIREBASE, connexion } from './firebase';

const FONCTIONS = `https://europe-west1-${FIREBASE.projectId}.cloudfunctions.net`;

export async function envoyerSignalement(data: Record<string, unknown>): Promise<string | null> {
  try {
    const s = await connexion();
    const r = await fetch(`${FONCTIONS}/signaler`, {
      method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify({ data }),
    });
    const rep = (await r.json().catch(() => ({}))) as { result?: { ok: boolean }; error?: { message?: string } };
    if (r.ok && rep.result?.ok) return null;
    return rep.error?.message ?? (r.status === 404 ? 'Le serveur des signalements n\'est pas encore en ligne.' : 'L\'envoi n\'a pas marché. Réessaie dans un moment.');
  } catch {
    return 'Pas de connexion internet. Réessaie dans un moment.';
  }
}

// Bouton 🐞 sur chaque écran : affiché sauf si le joueur l'a masqué (réglage gardé sur le téléphone).
const CLE = 'wbc-bouton-bug';
export const boutonBugMasque = () => { try { return localStorage.getItem(CLE) === 'non'; } catch { return false; } };
export const masquerBoutonBug = (masquer: boolean) => { try { if (masquer) localStorage.setItem(CLE, 'non'); else localStorage.removeItem(CLE); } catch { /* navigation privée */ } };
