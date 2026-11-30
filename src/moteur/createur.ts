// La carte d'un créateur de contenu (28/11/2026) : le Champion du Monde de sa nation, avec son nom.
// Dans le moteur (sans affichage) pour que le serveur de la guerre de clan la reconstruise aussi.

import { CHAMPIONS } from './config';
import type { DefLutteur } from './types';

export interface FicheCreateur { code: string; nom: string; nation: string; image?: string }

export const idCarteCreateur = (code: string) => `createur-${code.toLowerCase()}`;

export function defCreateur(cr: FicheCreateur): DefLutteur {
  const ch = CHAMPIONS.find((c) => c.nation === cr.nation)!;
  return { ...ch, id: idCarteCreateur(cr.code), nom: cr.nom.trim(), origine: 'Créateur', actions: [...ch.actions], actionsPossibles: [...ch.actionsPossibles], deblocages: [...ch.deblocages] };
}
