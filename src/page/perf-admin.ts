// La porte du compteur de performances (lot F2.1c, 22/12/2026, choix de Corentin) : visible seulement de l'administrateur
// (son e-mail, comme le compteur i/s du monde) et sur l'adresse locale du Mac (pour les mesures de Claude, sans compte),
// éteint par défaut. L'interrupteur vit sur ce téléphone (localStorage 'wbc-perf'), jamais dans la sauvegarde : il
// s'allume avec ?perf dans l'adresse (ou depuis la Pause, lot F2.1d) et s'éteint avec ?noperf.
import { estAdmin } from './dev';

export const CLE_PERF = 'wbc-perf';
const HOTES_LOCAUX = ['localhost', '127.0.0.1', '[::1]'];

/** La porte : l'administrateur, ou l'adresse locale du Mac. */
export const porteOuverte = (admin: boolean, hote: string): boolean => admin || HOTES_LOCAUX.includes(hote);

type Stockage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** L'interrupteur : ?perf l'allume, ?noperf l'éteint, sinon ce que le téléphone a gardé. Jamais d'erreur (stockage refusé : éteint). */
export function lireInterrupteur(recherche: string, stockage: Stockage | null): boolean {
  try {
    const p = new URLSearchParams(recherche);
    if (p.has('noperf')) stockage?.removeItem(CLE_PERF);
    else if (p.has('perf')) stockage?.setItem(CLE_PERF, '1');
    return stockage?.getItem(CLE_PERF) === '1';
  } catch {
    return false;
  }
}

const stockage = (): Stockage | null => { try { return typeof localStorage === 'undefined' ? null : localStorage; } catch { return null; } };

/** La porte est-elle ouverte ici (pour montrer l'interrupteur dans la Pause) ? */
export const diagnosticPermis = (): boolean => typeof location !== 'undefined' && porteOuverte(estAdmin(), location.hostname);

/** ?perf / ?noperf lus UNE fois, au chargement de la page : plusieurs écrans effacent l'adresse avant qu'un combat ne commence
 *  (relecture du 22/12/2026), et un ?noperf resté dans l'adresse ne doit pas éteindre le compteur rallumé depuis la Pause. */
let intention: string | null = typeof location === 'undefined' ? null : location.search;

/** Le compteur est-il allumé (porte ouverte ET interrupteur allumé) ? */
export function compteurAllume(): boolean {
  if (!diagnosticPermis()) return false;
  const allume = lireInterrupteur(intention ?? '', stockage());
  intention = null;
  return allume;
}

/** ?mesure (lot F2.2b, 22/12/2026) : la séquence de mesure de 90 s s'ouvre tout de suite, sans passer par les menus (pour les
 *  mesures de Claude sur le Mac). Lu UNE fois, au chargement ; seulement si la porte est ouverte (administrateur, ou adresse
 *  locale du Mac). Un joueur qui tape ?mesure n'y gagne rien. */
export const veutMesure = (recherche: string): boolean => { try { return new URLSearchParams(recherche).has('mesure'); } catch { return false; } };
/** La porte de ?mesure : demandée ET porte ouverte (sinon rien, et la demande est oubliée). */
export const mesureOuverte = (demandee: boolean, permis: boolean): boolean => demandee && permis;
let mesureVoulue = typeof location !== 'undefined' && veutMesure(location.search);
export function mesureDemandee(): boolean {
  const oui = mesureOuverte(mesureVoulue, diagnosticPermis());
  mesureVoulue = false;
  return oui;
}
/** L'adresse sans ?mesure, avec #mesure (pour ne pas relancer la séquence au rechargement ; les autres paramètres restent). */
export function adresseSansMesure(href: string): string {
  const u = new URL(href);
  u.searchParams.delete('mesure');
  u.hash = 'mesure';
  return `${u.pathname}${u.search}${u.hash}`;
}

/** Allume ou éteint le compteur sur ce téléphone (sans effet si la porte est fermée). */
export function reglerCompteur(oui: boolean): void {
  if (!diagnosticPermis()) return;
  try { if (oui) stockage()?.setItem(CLE_PERF, '1'); else stockage()?.removeItem(CLE_PERF); } catch { /* stockage refusé : reste éteint */ }
}

/** L'interrupteur tel qu'il est gardé sur ce téléphone (pour la Pause), sans relire l'adresse. */
export const interrupteurAllume = (): boolean => { try { return stockage()?.getItem(CLE_PERF) === '1'; } catch { return false; } };

/** L'appareil en quelques mots, pour le diagnostic (« iPhone · Safari », « Mac · Chrome »…). Rien d'identifiant. */
export function appareilCourt(ua: string): string {
  const quoi = /iPad/.test(ua) ? 'iPad' : /iPhone/.test(ua) ? 'iPhone' : /Android/.test(ua) ? 'Android' : /Macintosh|Mac OS X/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : 'Autre';
  const ios = ua.match(/OS (\d+)[_.](\d+)/);
  const nav = /CriOS|Chrome\//.test(ua) && !/Edg\//.test(ua) ? 'Chrome' : /FxiOS|Firefox\//.test(ua) ? 'Firefox' : /Edg\//.test(ua) ? 'Edge' : /Safari\//.test(ua) ? 'Safari' : 'navigateur inconnu';
  return `${quoi}${ios && (quoi === 'iPhone' || quoi === 'iPad') ? ` iOS ${ios[1]}.${ios[2]}` : ''} · ${nav}`;
}
