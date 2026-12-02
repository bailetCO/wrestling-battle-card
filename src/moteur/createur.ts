// La carte d'un créateur de contenu (28/11/2026) : le Champion du Monde de sa nation, avec son nom.
// Dans le moteur (sans affichage) pour que le serveur de la guerre de clan la reconstruise aussi.

import { CHAMPIONS, mentionCarte } from './config';
import type { DefLutteur } from './types';

export interface FicheCreateur { code: string; nom: string; nation: string; image?: string }

export const idCarteCreateur = (code: string) => `createur-${code.toLowerCase()}`;

// Créateurs qui sont un club / une équipe (Corentin, 02/12/2026) : mention « Team » au lieu de « Créateur ».
export const EQUIPES_CREATEURS = ['TEAMWARRIOR'];
// Pays d'affichage d'un créateur qui n'est pas une nation du jeu (NATIONS_CREATEURS dans config.ts).
export const PAYS_CREATEURS: Record<string, string> = { TEAMWARRIOR: 'reunion' };

export function defCreateur(cr: FicheCreateur): DefLutteur {
  const ch = CHAMPIONS.find((c) => c.nation === cr.nation)!;
  return { ...ch, id: idCarteCreateur(cr.code), nom: cr.nom.trim(), origine: mentionCarte(EQUIPES_CREATEURS.includes(cr.code.toUpperCase()) ? 'Team' : 'Créateur', PAYS_CREATEURS[cr.code.toUpperCase()]), actions: [...ch.actions], actionsPossibles: [...ch.actionsPossibles], deblocages: [...ch.deblocages] };
}
