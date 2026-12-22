// « Bon retour » (30/11/2026, demande de Corentin) : à l'ouverture du jeu (application ou navigateur),
// un joueur qui a déjà une progression sur cet appareil voit tout de suite si elle est protégée.
// - Connecté et sauvegarde réussie : une petite bulle « Bon retour, <pseudo> ! · Connecté, sauvegardé ».
// - Connecté mais sauvegarde en échec : fenêtre « Réessayer » / « Jouer ».
// - Pas connecté : fenêtre « Créer un compte » / « J'ai déjà un compte » / « Jouer quand même » (rappelée
//   à chaque ouverture où rien d'autre n'a été montré : une fenêtre à la fois, 06/12/2026).
// Un appareil neuf garde l'écran « Nouveau joueur / J'ai déjà un compte » (beta.ts). Rien ne s'affiche à
// l'ouverture par un lien (paiement, clan, parrainage, invitation), en combat en ligne ou au tutoriel,
// ni pour un tout nouveau joueur (aucune progression encore).

import { collectionNeuve, compteActuel, doitAccueillirRetour } from '../compte';
import { estPremierJour } from '../prise-en-main';
import { jourParis } from '../phrases-chargement';
import { rappelCompteAuPlusTard } from '../lendemain';
export { ouvertureParLien } from '../compte';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { S, echap } from './commun';
import { bulleAccueil, ecranLibre, fenetreAccueil } from '../accueil-unique';
import { etatSynchro, fenetreCompte, premiereSynchro, rechargerProgression } from './compte';

const DELAI_BULLE_MS = 1800;

// Attend qu'aucune autre fenêtre (Quoi de neuf, choix de sauvegarde…) ne soit ouverte.
export async function quandLibre(): Promise<boolean> {
  for (let i = 0; i < 240; i++) {
    if (ecranLibre()) return true; // WBC-10 : « Rafraîchir » et les autres blocages comptent aussi
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

function bulle(titre: string, texte: string) {
  bulleAccueil(() => { // WBC-10 : après les fenêtres, une bulle à la fois
    document.querySelector('.bulle-histoire')?.remove();
    const b = document.createElement('div');
    b.className = 'bulle-histoire bulle-retour';
    b.setAttribute('role', 'status');
    b.innerHTML = `<b>${echap(titre)}</b><span>${echap(texte)}</span>`;
    document.body.append(b);
    b.addEventListener('click', () => b.remove());
    setTimeout(() => b.remove(), DELAI_BULLE_MS);
  });
}

// Une fenêtre à la fois (06/12/2026) : note si une autre fenêtre (scène, annonce…) s'ouvre pendant cette ouverture.
function surveillerFenetres(): () => boolean {
  let vu = false;
  const o = new MutationObserver((ms) => {
    for (const m of ms) for (const n of m.addedNodes) if (n instanceof HTMLElement && n.matches('.voile, .scene-dialogue')) vu = true;
  });
  o.observe(document.body, { childList: true });
  return () => { o.disconnect(); return vu || !!document.querySelector('.voile, .scene-dialogue'); };
}

const ATTENTE_ACCUEIL_MS = 500; // le temps que l'accueil montre sa propre fenêtre, s'il en a une

export async function accueillirRetour(parLien: boolean) {
  const c = S.collection;
  if (!doitAccueillirRetour({ coach: c.coach, neuve: collectionNeuve(c), parLien, tuto: S.tuto, enLigne: S.mode === 'ligne', hash: location.hash, premierJour: estPremierJour(c, jourParis(Date.now())) })) return;
  const autreFenetre = surveillerFenetres();
  const compte = compteActuel();
  if (compte) await premiereSynchro.catch(() => {});
  if (!(await quandLibre()) || S.mode === 'ligne' || S.tuto) return;
  if (!compte) {
    await new Promise((r) => setTimeout(r, ATTENTE_ACCUEIL_MS));
    // Déjà une fenêtre à cette ouverture : le rappel attend la prochaine.
    if (rappelCompteAuPlusTard(autreFenetre(), false) || !(await quandLibre())) return;
    if (!['', '#', '#menu', '#accueil'].includes(location.hash)) return; // parti jouer entre-temps : la prochaine fois
  } else autreFenetre();
  const pseudo = S.collection.coach ?? 'Coach';
  if (compte && etatSynchro !== 'echec') return bulle(`Bon retour, ${pseudo} !`, `☁ Connecté (${compte.email}) · progression sauvegardée en ligne`);
  if (!fenetreAccueil('retour')) return; // WBC-10 : une autre fenêtre d'accueil est déjà passée : la prochaine ouverture
  const f = compte
    ? ouvrirFenetre(`
      <h2>Bon retour, ${echap(pseudo)} !</h2>
      <p class="retour-etat alerte-douce">⚠ Connecté (${echap(compte.email)}), mais <b>la sauvegarde en ligne n'a pas marché</b>. Vérifie ta connexion internet.</p>
      <div class="fin-boutons"><button class="principal" data-reessayer>Réessayer</button><button class="lien" data-jouer>Jouer</button></div>`, false)
    : fenetreSansCompte(`Bon retour, ${pseudo} !`);
  brancherRetour(f);
}

// Fenêtre « tu n'es pas connecté » : à chaque ouverture, et une fois à la fin de la prise en main (titre à part).
function fenetreSansCompte(titre: string, intro = '') {
  return ouvrirFenetre(`
      <h2>${echap(titre)}</h2>${intro ? `
      <p>${echap(intro)}</p>` : ''}
      <p class="retour-etat alerte-douce">⚠ <b>Tu n'es pas connecté :</b> ta progression n'est gardée que sur cet appareil. Si tu vides ton navigateur ou changes de téléphone, elle est perdue.</p>
      <p>Connecte-toi : elle sera sauvegardée en ligne automatiquement, et tu la retrouveras partout.</p>
      <div class="fin-boutons"><button class="principal" data-creer-compte>Créer un compte</button><button class="secondaire" data-me-connecter>J'ai déjà un compte</button><button class="lien" data-jouer>Jouer quand même</button></div>`, false);
}

// Fin de la prise en main (06/12/2026) : une seule proposition de compte le premier jour, après « Installer le jeu ».
export function proposerCompte() {
  if (compteActuel() || S.mode === 'ligne' || S.tuto) return;
  brancherRetour(fenetreSansCompte('Garde ta progression', 'Ton lutteur et tes cartes méritent d\'être à l\'abri.'));
}

function brancherRetour(f: HTMLElement) {
  f.querySelector('[data-jouer]')?.addEventListener('click', () => fermerFenetre());
  f.querySelector('[data-reessayer]')?.addEventListener('click', () => { fermerFenetre(); void rechargerProgression(); });
  f.querySelector('[data-creer-compte]')?.addEventListener('click', () => fenetreCompte());
  f.querySelector('[data-me-connecter]')?.addEventListener('click', () => fenetreCompte('', true));
}
