// Entraînement du jour et Stage de la semaine du pôle (étape 6, 04/12/2026) : le jeu envoie ses événements au
// serveur (action « progresPole » de la fonction « clan ») et lit les fiches du pôle. Règles : entrainement-pole.ts.

import { actionClan, lireDoc, monPole } from './clan';
import { entrainementDuJour, stageDeLaSemaine, type EvPole, type PointsPole, type QueteDuPole } from './entrainement-pole';

// Un événement du jeu : envoyé seulement si le joueur est dans un pôle ; sans réseau, il est perdu (pas grave).
export function noterPole(ev: EvPole) {
  void monPole().then((p) => (p ? actionClan('progresPole', { ev }) : null)).catch(() => undefined);
}

export interface FicheLue { q: QueteDuPole; points: Record<string, PointsPole> }
// Les deux quêtes en cours du pôle, avec les points de ses membres.
export async function lireFichesPole(clan: string, ms = Date.now()): Promise<{ jour: FicheLue; semaine: FicheLue }> {
  const lire = async (q: QueteDuPole, suffixe: string): Promise<FicheLue> => {
    const d = await lireDoc(`entrainementsPole/${clan}_${q.id}_${suffixe}`).catch(() => null);
    return { q, points: (d?.points ?? {}) as Record<string, PointsPole> };
  };
  const [jour, semaine] = await Promise.all([lire(entrainementDuJour(ms), 'j'), lire(stageDeLaSemaine(ms), 's')]);
  return { jour, semaine };
}
