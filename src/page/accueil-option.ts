// Quel menu principal sur cet appareil : le nouvel accueil (lot A, 23/12/2026), pour tous depuis la 0.141.0 (Corentin,
// 25/12/2026), ou le menu classique si le joueur le préfère : Profil › Menu classique, ou l'interrupteur de Réglages › Jeu, le
// seul chemin pour revenir au nouveau depuis le classique. Réglage local, rien dans la sauvegarde ni sur le serveur.
// `?accueil=ancien` et `?accueil=nouveau` dans l'adresse font la même chose ; le mot est retiré aussitôt lu.
import { REGLES } from '../moteur/config';
import { demandeAccueil, memoriserDemande, nouveauMenuChoisi } from '../moteur/accueil-nouveau';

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

/** Le nouvel accueil est-il allumé sur cet appareil ? Oui par défaut. */
export function accueilNouveauActif(): boolean {
  try { return nouveauMenuChoisi(localStorage.getItem(N.cle)); } catch { return nouveauMenuChoisi(null); }
}

/** Allume ou éteint le nouvel accueil sur cet appareil ; rend le nouvel état. */
export function choisirAccueilNouveau(oui: boolean): boolean {
  try {
    const v = memoriserDemande(oui ? 'nouveau' : 'ancien');
    if (v) localStorage.setItem(N.cle, v); else localStorage.removeItem(N.cle);
  } catch { /* navigation privée */ }
  return accueilNouveauActif();
}
