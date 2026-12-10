// Compteur « joueurs qui ont testé la bêta 2.0 » (Corentin, 10/12/2026). Règles sans affichage ni réseau.
//
// Comment ça marche, en bref :
//  1. une personne touche l'entrée de la bêta : le jeu dépose UNE fiche à son identifiant
//     (betaTesteurs/<identifiant> : l'heure du serveur, et « vrai compte » oui ou non ; aucun nom). Les règles du
//     serveur refusent une deuxième fiche, une fiche au nom d'un autre, et toute modification ;
//  2. le serveur compte les fiches toutes les 10 minutes (avec la Communauté) et range le total dans une fiche
//     publique que lui seul peut écrire ;
//  3. le jeu lit ce total, le montre près de l'entrée de la bêta et le glisse dans le lien (…/beta/?testeurs=123).
//     La démo, elle, ne parle à aucun serveur : elle lit seulement ce chiffre dans son adresse.
// Tout le monde compte (Corentin, 10/12/2026 : « plus d'exception ») : l'administrateur et les comptes d'essai aussi.
// Réseau et mémoire du téléphone : src/page/beta-testeurs.ts. Serveur : functions/src/communaute.ts.

import { REGLES } from './config';

// Un chiffre acceptable : entier, de 0 à REGLES.betaTesteurs.max. Sinon null (jamais de chiffre inventé).
export function chiffreValide(v: unknown): number | null {
  const n = typeof v === 'number' ? v : typeof v === 'string' && /^\d{1,9}$/.test(v.trim()) ? Number(v.trim()) : NaN;
  return Number.isInteger(n) && n >= 0 && n <= REGLES.betaTesteurs.max ? n : null;
}

export interface QuiClique {
  uid: string | null; // identifiant du joueur sur ce téléphone (null : pas encore de connexion, même invisible)
  compteUid: string | null; // l'identifiant que ce téléphone sait déjà compté (null : aucun)
}

// Faut-il déposer la fiche ? Oui, une seule fois par identifiant (un joueur = 1, même s'il revient). Sans
// identifiant encore, oui aussi : la connexion invisible se fait au moment de l'envoi.
export const aCompter = (q: QuiClique): boolean => !q.uid || q.compteUid !== q.uid;

// Le chiffre montré et glissé dans le lien. `serveur` : dernier total connu et l'heure de son calcul ; `compteLe` :
// heure où ce joueur a été compté (0 = pas compté). S'il vient d'être compté et que le serveur n'a pas encore
// recompté, on l'ajoute (il se voit dans le chiffre). Rien de connu, ou zéro : null (aucun compteur, pas de zéro).
export function chiffreATransmettre(serveur: { total: number; maj: number } | null, compteLe = 0): number | null {
  const total = serveur ? chiffreValide(serveur.total) : null;
  const moi = compteLe > 0 && (!serveur || compteLe > serveur.maj) ? 1 : 0;
  const n = Math.min(REGLES.betaTesteurs.max, (total ?? 0) + moi);
  return n > 0 ? n : null;
}

// L'adresse de la bêta avec le chiffre (les autres paramètres et l'ancre sont gardés ; un ancien chiffre est remplacé).
export function lienAvecChiffre(adresse: string, chiffre: number | null): string {
  const [avantAncre, ancre] = adresse.split('#', 2);
  const [chemin, requete = ''] = avantAncre.split('?', 2);
  const p = new URLSearchParams(requete);
  p.delete(REGLES.betaTesteurs.parametre);
  const n = chiffreValide(chiffre);
  if (n !== null && n > 0) p.set(REGLES.betaTesteurs.parametre, String(n));
  const q = p.toString();
  return chemin + (q ? `?${q}` : '') + (ancre !== undefined ? `#${ancre}` : '');
}

// Vrai si ce lien (adresse complète) mène à la bêta, quels que soient ses paramètres et son ancre.
export function memeLien(lien: string, beta: string): boolean {
  try {
    const a = new URL(lien), b = new URL(beta);
    return a.origin === b.origin && a.pathname === b.pathname;
  } catch { return false; }
}

// Le chiffre pendant sa montée : de 0 à `cible`, vite au début puis en ralentissant. `avancement` : de 0 (début) à 1 (fin).
export function chiffreQuiGrimpe(cible: number, avancement: number): number {
  const t = Math.min(1, Math.max(0, avancement));
  return Math.round(cible * (1 - (1 - t) ** 3));
}

// Première fois : la fenêtre d'explication avant d'entrer. Ensuite : on entre tout de suite (rappel dans la bulle).
export const fenetreAMontrer = (dejaVue: boolean): boolean => !dejaVue;

// Côté serveur : le total publié. `tous` : toutes les fiches ; `vraisComptes` : celles d'un vrai compte.
// Selon REGLES.betaTesteurs.sansCompte, on publie l'un ou l'autre. Jamais négatif, jamais au-dessus du plafond.
export function totalPublie(tous: number, vraisComptes: number, sansCompte: boolean = REGLES.betaTesteurs.sansCompte): number {
  const n = Math.floor(sansCompte ? tous : vraisComptes);
  return Number.isFinite(n) ? Math.min(REGLES.betaTesteurs.max, Math.max(0, n)) : 0;
}
