// L'option de l'animation calculée du Tapis Libre (WBC-ANIM, étape 1 ; Corentin, 23/12/2026 : « dans la version de test, derrière une
// option éteinte »). Éteinte par défaut et réservée à l'administrateur : son interrupteur est dans Réglages › Jeu (l'icône de l'écran
// d'accueil du téléphone n'a pas de barre d'adresse) ; il prend effet au prochain combat ouvert. Réglage gardé sur l'appareil, rien dans
// la sauvegarde ni sur le serveur. Affichage seulement : les règles du combat ne la connaissent pas.
// Pour les mesures sur le Mac (adresse locale, sans compte) : `?anim=couches` l'allume, `?finition=1` commence par la deuxième finition et
// `?sondePieds` mesure les appuis, le temps de la page.
// La sensation de vitesse d'un geste (src/monde/vitesse-geste.ts) : la traînée, pour tous les joueurs (Corentin, 24/12/2026, au lieu du réglage
// d'essai à trois positions) ; sur le Mac, `?vitesse=normal` ou `?vitesse=etirement` montre les deux autres, pour comparer.
// Les nouvelles prises (Corentin, 25/12/2026 ; src/moteur/prises-choisies.ts) : le même genre d'interrupteur, à part (« Nouvelles prises
// (essai) ») ; sur le Mac, `?prises=essai`.
// Ailleurs, ces mots ne font rien pour un joueur (même porte que ?mesure, src/page/perf-admin.ts).
import { REGLES } from '../moteur/config';
import { CHOIX_ESSAI, type ChoixPrises } from '../moteur/prises-choisies';
import { EFFET_JOUEURS, lireEffetVitesse, type EffetVitesse } from '../moteur/vitesse-geste';
import { adminConnu } from './admin';
import { porteOuverte } from './perf-admin';

const O = REGLES.combat3d.tapisLibre.animCouches.option, P = REGLES.combat3d.prisesChoisies.option;
/** L'adresse au chargement (plusieurs écrans l'effacent avant qu'un combat ne commence). */
const recherche = typeof location === 'undefined' ? '' : location.search;

/** L'administrateur reconnu sur ce téléphone, ou l'adresse locale du Mac. */
const permise = (): boolean => { try { return porteOuverte(adminConnu(), location.hostname); } catch { return false; } };
/** Allumée seulement si le réglage local vaut exactement « 1 » (sa propre règle : le menu, lui, est allumé par défaut). */
const gardee = (cle: string = O.cle): boolean => { try { return localStorage.getItem(cle) === '1'; } catch { return false; } };
const garder = (cle: string, oui: boolean) => { try { if (oui) localStorage.setItem(cle, '1'); else localStorage.removeItem(cle); } catch { /* navigation privée */ } };

/** Ce que demande l'adresse, et rien d'autre : les mots des mesures (`finition` : la première finition montrée, 0 à 9). */
export const demandeAnim = (r: string): { couches: boolean; sondePieds: boolean; finition: number | null } => {
  try { const p = new URLSearchParams(r), f = p.get('finition'); return { couches: p.get('anim') === 'couches', sondePieds: p.has('sondePieds'), finition: f && /^\d$/.test(f) ? Number(f) : null }; } catch { return { couches: false, sondePieds: false, finition: null }; }
};

/** L'interrupteur de Réglages › Jeu : allumé sur cet appareil ? Non par défaut. */
export const animCouchesChoisie = (): boolean => permise() && gardee();
/** Allume ou éteint l'option sur cet appareil ; rend le nouvel état. */
export function choisirAnimCouches(oui: boolean): boolean { garder(O.cle, oui); return animCouchesChoisie(); }
/** Les nouvelles prises, à l'essai : allumées sur cet appareil ? Non par défaut. */
export const prisesEssaiChoisies = (): boolean => permise() && gardee(P.cle);
export function choisirPrisesEssai(oui: boolean): boolean { garder(P.cle, oui); return prisesEssaiChoisies(); }
/** Les animations choisies à montrer : celles de l'essai, ou aucune. */
export function prisesMontrees(): { prises?: ChoixPrises } {
  let adresse = false; try { adresse = new URLSearchParams(recherche).get('prises') === 'essai'; } catch { /* adresse illisible */ }
  return permise() && (adresse || gardee(P.cle)) ? { prises: CHOIX_ESSAI } : {};
}
/** La sensation de vitesse demandée par l'adresse (`?vitesse=normal` : aucune, `null`) ; tout autre mot : celle des joueurs. */
export const demandeVitesse = (r: string): EffetVitesse | null => { try { const v = new URLSearchParams(r).get('vitesse'); return v === 'normal' ? null : lireEffetVitesse(v) ?? EFFET_JOUEURS; } catch { return EFFET_JOUEURS; } };

/** Ce que la page donne à la scène du Tapis Libre : la traînée, et rien d'autre si les options sont éteintes. */
export function optionsAnim(): { couches?: true; sondePieds?: true; finition?: number; vitesse?: EffetVitesse } {
  if (!permise()) return { vitesse: EFFET_JOUEURS };
  const d = demandeAnim(recherche), vitesse = demandeVitesse(recherche);
  return { ...(vitesse ? { vitesse } : {}), ...(d.couches || gardee() ? { couches: true as const } : {}), ...(d.sondePieds ? { sondePieds: true as const } : {}), ...(d.finition !== null ? { finition: d.finition } : {}) };
}
