// L'option de test du nouvel accueil (lot A, nuit du 23/12/2026) : éteinte par défaut, l'ancien accueil reste la solution
// de repli. `?accueil=nouveau` dans l'adresse l'allume sur cet appareil (réglage local, rien dans la sauvegarde ni sur le
// serveur), `?accueil=ancien` l'éteint ; le mot est retiré de l'adresse aussitôt lu. L'administrateur a aussi l'interrupteur
// dans Réglages › Jeu (utile sur l'icône de l'écran d'accueil du téléphone, où l'on ne tape pas d'adresse).
import { REGLES } from '../moteur/config';
import { demandeAccueil, memoriserDemande, optionAllumee } from '../moteur/accueil-nouveau';

const N = REGLES.primeTime.accueilNouveau;

/** Lit `?accueil=…` dans l'adresse (une fois par passage), garde le choix sur l'appareil et retire le mot de l'adresse. */
export function lireOptionAccueil(): void {
  try {
    const demande = demandeAccueil(location.search);
    if (!demande) return;
    choisirAccueilNouveau(demande === 'nouveau');
    const u = new URL(location.href);
    u.searchParams.delete(N.parametre);
    history.replaceState(history.state, '', `${u.pathname}${u.search}${u.hash}`);
  } catch { /* navigation privée, adresse illisible : on ne change rien */ }
}

/** Le nouvel accueil est-il allumé sur cet appareil ? Non par défaut. */
export function accueilNouveauActif(): boolean {
  try { return optionAllumee(localStorage.getItem(N.cle)); } catch { return false; }
}

/** Allume ou éteint le nouvel accueil sur cet appareil ; rend le nouvel état. */
export function choisirAccueilNouveau(oui: boolean): boolean {
  try {
    const v = memoriserDemande(oui ? 'nouveau' : 'ancien');
    if (v) localStorage.setItem(N.cle, v); else localStorage.removeItem(N.cle);
  } catch { /* navigation privée */ }
  return accueilNouveauActif();
}
