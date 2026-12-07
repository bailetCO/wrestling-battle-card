// La carte d'un créateur de contenu (28/11/2026) : le Champion du Monde de sa nation, avec son nom.
// Dans le moteur (sans affichage) pour que le serveur de la guerre de clan la reconstruise aussi.

import { CARTES_SPECIALES, CHAMPIONS, NATION_DE_JEU, mentionCarte } from './config';
import type { DefLutteur } from './types';

export interface FicheCreateur { code: string; nom: string; nation: string; image?: string }

export const idCarteCreateur = (code: string) => `createur-${code.toLowerCase()}`;

// Créateurs qui sont un club / une équipe (Corentin, 02/12/2026) : mention « Team » au lieu de « Créateur ».
export const EQUIPES_CREATEURS = ['TEAMWARRIOR'];
// Pays d'affichage d'un créateur qui n'est pas une nation du jeu (NATIONS_CREATEURS dans config.ts).
export const PAYS_CREATEURS: Record<string, string> = { TEAMWARRIOR: 'reunion', COACHDAVILUTTE: 'france' };
// Coachs renommés (02/12/2026) : mention « Coach ».
export const COACHS_CREATEURS = ['COACHDAVILUTTE', 'TONY', 'MICKA', 'ERIC', 'ALDRIC', 'PEDRO'];
// Combattants de MMA champions (Corentin, 06/12/2026) : mention « MMA Champion ».
export const MMA_CREATEURS = ['VIRGIL', 'AXEL', 'MANON'];

export function defCreateur(cr: FicheCreateur): DefLutteur {
  // Nation de créateur (ex. « reunion » dans la fiche Firebase) : statistiques de sa nation de jeu, pays écrit sur la carte.
  const code = cr.code.toUpperCase();
  const pays = NATION_DE_JEU[cr.nation] ? cr.nation : PAYS_CREATEURS[code];
  const nation = NATION_DE_JEU[cr.nation] ?? cr.nation;
  const ch = CHAMPIONS.find((c) => c.nation === nation)!;
  return { ...ch, id: idCarteCreateur(cr.code), nom: cr.nom.trim(), origine: mentionCarte(EQUIPES_CREATEURS.includes(code) ? 'Team' : COACHS_CREATEURS.includes(code) ? 'Coach' : MMA_CREATEURS.includes(code) ? 'MMA Champion' : 'Créateur', pays), actions: [...ch.actions], actionsPossibles: [...ch.actionsPossibles], deblocages: [...ch.deblocages] };
}

// Rend la carte d'un créateur connue (trouverLutteur) : utilisé par le jeu (code entré) ET par le serveur du
// championnat par équipe (créateurs actifs), pour qu'il accepte et joue ces cartes (signalement du 05/12/2026 :
// « Carte inconnue. » à l'inscription). Sans effet si elle l'est déjà ; null si sa nation n'a pas de Champion.
export function ajouterCarteCreateur(cr: FicheCreateur): DefLutteur | null {
  const id = idCarteCreateur(cr.code);
  const deja = CARTES_SPECIALES.find((l) => l.id === id);
  if (deja) return deja;
  const nation = NATION_DE_JEU[cr.nation] ?? cr.nation;
  if (!CHAMPIONS.some((c) => c.nation === nation)) return null;
  const def = defCreateur(cr);
  CARTES_SPECIALES.push(def);
  return def;
}
