// Le menu principal « Prime Time » et la navigation unique (Corentin, 17/12/2026 ; plan : docs/monde-ouvert/plan-menu-principal.md § 6).
// Règles sans affichage : où ramène « Retour », quelle est la page d'avant, comment se présente l'aventure sur le menu.
// Chiffres et textes : REGLES.primeTime (config.ts).
import { REGLES } from './config';

const P = REGLES.primeTime;

/** Les écrans d'où l'on part et où « Retour » ramène : le menu, le monde, le Hall, les modes de cartes. */
export type Base = (typeof P.bases)[number];

export const estBase = (h: string): h is Base => (P.bases as readonly string[]).includes(h);

/** L'adresse veut dire « revenir » (bouton Retour d'une section, fin d'un combat). */
export const estRetour = (h: string): boolean => P.retours.includes(h);

/** La base après avoir demandé l'adresse `h` : une base devient la nouvelle base, une sous-page garde celle d'avant. */
export const baseApres = (h: string, base: Base): Base => (estBase(h) ? h : base);

/**
 * Où mène une adresse qui veut dire « revenir » : à la dernière base (la page d'avant), et à l'ouverture du jeu, au
 * menu principal (« À chaque ouverture : le menu d'abord »). `null` : l'adresse n'est pas un retour, on l'ouvre.
 */
export function adresseDuRetour(h: string, base: Base, ouverture: boolean): Base | null {
  if (!estRetour(h)) return null;
  return ouverture ? P.adresse : base;
}

/**
 * WBC-09 (Corentin, 22/12/2026, choix a) : les écrans qui ne sont pas le jeu de cartes s'ouvrent sans la carte Personnage :
 * Mon lutteur (son onglet Profil propose « Créer ma carte »), le compte, Tapis Libre, Luttes du monde, les mentions légales.
 * « Combat entre amis » aussi quand on y arrive par l'invitation à une salle du tapis (WBC-08). Les écrans du jeu de cartes la
 * demandent toujours d'abord (Corentin, 17/12/2026 : elle vient avec le jeu de cartes).
 */
export const ECRANS_SANS_CARTE_PERSONNAGE: readonly string[] = ['#legal', '#profil', P.lutteur.adresse, P.tapis.adresse, P.luttes.adresse];
export const ouvertSansCartePersonnage = (h: string, invitationTapis: boolean): boolean =>
  ECRANS_SANS_CARTE_PERSONNAGE.includes(h) || (h === '#amis' && invitationTapis);

/** L'aventure telle que la tuile du menu la montre : le chapitre, la mission en cours et l'avancement (0 à 100). */
export interface VueAventure { chapitre: string; numero: number | null; total: number | null; avancement: number; neuve: boolean }

/**
 * `n` : le numéro de la mission en cours, à partir de 1 (Saint-Barth de 1 à finSbh, New York de finSbh + 1 à finUsa,
 * au-delà : l'aventure suivante) ; `neuve` : rien n'est encore fait (« Commencer » au lieu de « Reprendre »).
 */
export function vueAventure(n: number, finSbh: number, finUsa: number, neuve = false): VueAventure {
  const T = P.textes;
  if (n < 1) n = 1;
  if (n <= finSbh) return { chapitre: T.chapitreSbh, numero: n, total: finSbh, avancement: pourcent(n - 1, finSbh), neuve };
  if (n <= finUsa) {
    const k = n - finSbh, total = finUsa - finSbh;
    return { chapitre: T.chapitreUsa, numero: k, total, avancement: pourcent(k - 1, total), neuve };
  }
  return { chapitre: T.chapitreSuite, numero: null, total: null, avancement: 100, neuve };
}
const pourcent = (fait: number, total: number) => (total > 0 ? Math.max(0, Math.min(100, Math.round((fait / total) * 100))) : 0);

/** Couché d'un quart de tour : le téléphone est tenu debout (plus haut que large, et pas plus large que `couchee`). */
export const menuCouche = (largeur: number, hauteur: number): boolean => largeur < hauteur && largeur <= P.couchee;

// ---------- Les chiffres vivants du jeu en ligne (étape 3) ----------

/** Les chiffres en direct : joueurs visibles en ligne (sans moi) et amis connectés ces dernières minutes. */
export interface ChiffresEnLigne { joueurs: number; amis: number; lu: number }

/** Les amis connectés : vus il y a moins de `REGLES.presence.actifMin` minutes. */
export const amisConnectes = (vus: readonly { vu: number }[], maintenant: number): number =>
  vus.filter((a) => maintenant - a.vu < REGLES.presence.actifMin * 60_000).length;

/** Faut-il relire le serveur ? Jamais lu, ou lu il y a au moins `relireS` secondes. */
export const relireEnLigne = (dernier: ChiffresEnLigne | null, maintenant: number): boolean =>
  !dernier || maintenant - dernier.lu >= P.enLigne.relireS * 1000;

/** « 12 joueurs en ligne », « 1 ami » : le nombre et son pluriel. */
export const nombreEnLigne = (modele: string, n: number): string => modele.replace('{n}', String(n)).replace(/\(s\)/g, n > 1 ? 's' : '');

// ---------- Illustrations (lot menu-prime-time, 18/12/2026) ----------

// Le chemin d'une illustration, sous public/ : « prime-time/aventure » → ui/prime-time/aventure.webp ; un nom seul
// (fond provisoire) → ui/fonds/{nom}.webp.
export const cheminImage = (nom: string): string => (nom.includes('/') ? `ui/${nom}.webp` : `ui/fonds/${nom}.webp`);

// L'illustration d'une tuile du menu le jour `jour` (AAAA-MM-JJ) : en décembre, la tuile Événements garde le marché de Noël.
export function imageTuile(id: keyof typeof P.images, jour: string): string {
  const md = jour.slice(5, 10);
  const noel = P.noel.images[id];
  return noel && md >= P.noel.du && md <= P.noel.au ? noel : P.images[id];
}
