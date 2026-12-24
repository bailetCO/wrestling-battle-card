// L'option de l'animation calculée du Tapis Libre (WBC-ANIM, étape 1 ; Corentin, 23/12/2026 : « dans la version de test, derrière une
// option éteinte »). Éteinte par défaut et réservée à l'administrateur : son interrupteur est dans Réglages › Jeu (l'icône de l'écran
// d'accueil du téléphone n'a pas de barre d'adresse) ; il prend effet au prochain combat ouvert. Réglage gardé sur l'appareil, rien dans
// la sauvegarde ni sur le serveur. Affichage seulement : les règles du combat ne la connaissent pas.
// Pour les mesures sur le Mac (adresse locale, sans compte) : `?anim=couches` l'allume, `?finition=1` commence par la deuxième finition et
// `?sondePieds` mesure les appuis, le temps de la page ; `?vitesse=trainee` ou `?vitesse=etirement` montre l'essai n° 3 (la sensation de
// vitesse d'un geste, src/monde/vitesse-geste.ts), qui a aussi son réglage à trois positions dans Réglages › Jeu.
// Ailleurs, ces mots ne font rien pour un joueur (même porte que ?mesure, src/page/perf-admin.ts).
import { REGLES } from '../moteur/config';
import { optionAllumee } from '../moteur/accueil-nouveau';
import { lireEffetVitesse, type EffetVitesse } from '../moteur/vitesse-geste';
import { adminConnu } from './admin';
import { porteOuverte } from './perf-admin';

const O = REGLES.combat3d.tapisLibre.animCouches.option, OV = REGLES.combat3d.tapisLibre.vitesseGeste.option;
/** L'adresse au chargement (plusieurs écrans l'effacent avant qu'un combat ne commence). */
const recherche = typeof location === 'undefined' ? '' : location.search;

/** L'administrateur reconnu sur ce téléphone, ou l'adresse locale du Mac. */
const permise = (): boolean => { try { return porteOuverte(adminConnu(), location.hostname); } catch { return false; } };
const gardee = (): boolean => { try { return optionAllumee(localStorage.getItem(O.cle)); } catch { return false; } };
const vitesseGardee = (): EffetVitesse | null => { try { return lireEffetVitesse(localStorage.getItem(OV.cle)); } catch { return null; } };

/** Ce que demande l'adresse, et rien d'autre : les mots des mesures (`finition` : la première finition montrée, 0 à 9). */
export const demandeAnim = (r: string): { couches: boolean; sondePieds: boolean; finition: number | null } => {
  try { const p = new URLSearchParams(r), f = p.get('finition'); return { couches: p.get('anim') === 'couches', sondePieds: p.has('sondePieds'), finition: f && /^\d$/.test(f) ? Number(f) : null }; } catch { return { couches: false, sondePieds: false, finition: null }; }
};

/** L'interrupteur de Réglages › Jeu : allumé sur cet appareil ? Non par défaut. */
export const animCouchesChoisie = (): boolean => permise() && gardee();
/** Allume ou éteint l'option sur cet appareil ; rend le nouvel état. */
export function choisirAnimCouches(oui: boolean): boolean {
  try { if (oui) localStorage.setItem(O.cle, '1'); else localStorage.removeItem(O.cle); } catch { /* navigation privée */ }
  return animCouchesChoisie();
}
/** La sensation de vitesse demandée par l'adresse (`?vitesse=trainee`, `?vitesse=etirement`) ; tout autre mot : aucune. */
export const demandeVitesse = (r: string): EffetVitesse | null => { try { return lireEffetVitesse(new URLSearchParams(r).get('vitesse')); } catch { return null; } };
/** Le réglage de Réglages › Jeu, à trois positions : normal (`null`, par défaut), traînée ou étirement. */
export const vitesseChoisie = (): EffetVitesse | null => (permise() ? vitesseGardee() : null);
/** Garde l'effet choisi sur cet appareil (`null` : normal, le réglage est effacé) ; rend le nouvel état. */
export function choisirVitesse(e: EffetVitesse | null): EffetVitesse | null {
  try { if (e) localStorage.setItem(OV.cle, e); else localStorage.removeItem(OV.cle); } catch { /* navigation privée */ }
  return vitesseChoisie();
}

/** Ce que la page donne à la scène du Tapis Libre : rien du tout si les options sont éteintes (la scène est alors celle d'avant). */
export function optionsAnim(): { couches?: true; sondePieds?: true; finition?: number; vitesse?: EffetVitesse } {
  if (!permise()) return {};
  const d = demandeAnim(recherche), vitesse = demandeVitesse(recherche) ?? vitesseGardee();
  return { ...(vitesse ? { vitesse } : {}), ...(d.couches || gardee() ? { couches: true as const } : {}), ...(d.sondePieds ? { sondePieds: true as const } : {}), ...(d.finition !== null ? { finition: d.finition } : {}) };
}
