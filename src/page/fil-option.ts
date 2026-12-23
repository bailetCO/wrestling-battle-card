// WBC-RELAIS (23/12/2026) : l'essai du fil Firebase pour le Tapis à deux, entre amis. ÉTEINT PAR DÉFAUT : sans lui, rien ne change,
// les relais publics restent le chemin normal. `?fil=firebase` l'allume sur cet appareil, `?fil=relais` garde le relais en le
// mesurant (pour comparer), `?fil=non` éteint tout. Seulement dans la version de test (réservée à l'administrateur) et à l'adresse
// locale du Mac : allumé là, il ne suit pas dans le jeu public, où un ami resterait sur le relais. Jamais en classé. Pas de secours par relais : si Firebase échoue, l'écran d'attente le dit.
import { REGLES } from '../moteur/config';
import { demandeFil, filDeSalle, lignesBilan, MesureFil, type FilEssai } from '../moteur/fil-essai';
import { versionApercu, versionTest } from './canal';
import type { Role } from './enligne';
import { FIREBASE, connexion } from './firebase';
import { porteOuverte } from './perf-admin';
import type { FilTapis } from './tapis-fil';

const F = REGLES.combat3d.tapisLibre.ligne.filFirebase;
const lire = (cle: string): string | null => { try { return localStorage.getItem(cle); } catch { return null; } };

/** Lit `?fil=…` dans l'adresse, garde le choix sur l'appareil et retire le mot de l'adresse. */
export function lireOptionFil(): void {
  try {
    const d = demandeFil(location.search);
    if (!d) return;
    if (d === 'non') localStorage.removeItem(F.cle); else localStorage.setItem(F.cle, d);
    const u = new URL(location.href);
    u.searchParams.delete(F.parametre);
    history.replaceState(history.state, '', `${u.pathname}${u.search}${u.hash}`);
  } catch { /* navigation privée, adresse illisible : on ne change rien */ }
}

/** L'essai en cours sur cet appareil pour une salle (null : le chemin normal). */
export const filEssai = (classe: boolean): FilEssai | null =>
  filDeSalle({ memorise: lire(F.cle), permis: !versionApercu && (versionTest || porteOuverte(false, location.hostname)), classe });

type ModuleFil = typeof import('./fil-firebase');
const charger = (): Promise<ModuleFil> => (import.meta.env?.DEV ? import('./fil-firebase')
  : import(/* @vite-ignore */ new URL('./fil-firebase.js', document.baseURI).href) as Promise<ModuleFil>);

/** Le serveur imité des essais sur le Mac : seulement une adresse de la machine elle-même. */
export const baseLocale = (v: string | null): string | undefined => (v && /^(127\.0\.0\.1|localhost):\d{2,5}$/.test(v) ? v : undefined);

/** Le fil Firebase, utilisable tout de suite : la bibliothèque se charge derrière. */
export function filFirebase(code: string, role: Role): FilTapis {
  let vrai: FilTapis | null = null, ecoute: (texte: string) => void = () => undefined, ferme = false, echec = false;
  charger().then((m) => {
    if (ferme) return;
    const local = baseLocale(lire(F.cleBase));
    vrai = m.ouvrirFilFirebase({ code, role, base: FIREBASE.base, ...(local ? { local } : {}), connexion, reglages: F, texteRefus: F.textes.refuse });
    vrai.surMessage((t) => ecoute(t));
  }).catch(() => { echec = true; });
  return {
    envoyer(texte) { vrai?.envoyer(texte); },
    surMessage(fn) { ecoute = fn; },
    connecte: () => !!vrai?.connecte(),
    note: () => (echec ? F.textes.indisponible : vrai?.note?.() ?? null),
    fermer() { ferme = true; vrai?.fermer(); },
  };
}

// Le dernier combat mesuré : le salon l'affiche au retour (à photographier pendant la séance sur deux iPhone).
let dernier: string[] = [];

const heure = () => performance.now() / 1000;
/** Un fil qu'on regarde passer : mêmes messages, comptés pendant le combat. */
export function filMesure(fil: FilTapis): { fil: FilTapis; mesure: MesureFil } {
  const mesure = new MesureFil();
  dernier = []; // une nouvelle salle : la mesure de la précédente ne doit pas tromper
  return {
    mesure,
    fil: {
      envoyer(texte) { if (fil.connecte()) mesure.envoye(texte, heure()); fil.envoyer(texte); },
      surMessage(fn) { fil.surMessage((t) => { mesure.recu(t, heure()); fn(t); }); },
      connecte: () => fil.connecte(),
      note: () => fil.note?.() ?? null,
      fermer() { fil.fermer(); },
    },
  };
}

export const noterMesure = (m: MesureFil, essai: FilEssai, role: Role): void => {
  const b = m.bilan(heure());
  if (b) dernier = lignesBilan(b, essai, role);
};
export const derniereMesure = (): readonly string[] => (filEssai(false) ? dernier : []);
export const TEXTES_FIL = F.textes;
