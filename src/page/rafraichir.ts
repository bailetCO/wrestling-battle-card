// Fenêtre « Rafraîchir » obligatoire (étape 7, Corentin, 04/12/2026) : un tapis propre avant chaque combat.
// Elle s'ouvre quand le jeu peut être en retard :
//   • nouvelle version en ligne (elle remplace le rechargement silencieux de mise-a-jour.ts) ;
//   • retour dans le jeu après plus de RAFRAICHIR.absenceMin minutes ailleurs (téléphone verrouillé, autre appli) ;
//   • connexion revenue après une coupure de plus de RAFRAICHIR.coupureSec secondes ;
//   • partie jouée sur un autre appareil (ecrans/compte.ts).
// Un seul bouton, « Rafraîchir » ; on ne peut pas la fermer autrement. Jamais au milieu d'un combat en ligne :
// elle attend la fin (retour au menu). Un combat contre l'ordinateur en cours est annulé (ni gagné ni perdu).

import { RAFRAICHIR } from '../moteur';
import { effacerClasseOrdi } from './abandon-memoire';

export type RaisonRafraichir = 'version' | 'absence' | 'connexion' | 'ailleurs';
export type EtatJeu = 'libre' | 'combat' | 'enLigne';

// ---------- Règles (sans affichage, testées) ----------

export const absenceTropLongue = (cacheA: number | null, revenuA: number) =>
  cacheA !== null && revenuA - cacheA > RAFRAICHIR.absenceMin * 60_000;
export const coupureTropLongue = (perdueA: number | null, revenueA: number) =>
  perdueA !== null && revenueA - perdueA > RAFRAICHIR.coupureSec * 1000;

// La plus importante de deux raisons (la fenêtre n'en montre qu'une).
const ORDRE: RaisonRafraichir[] = ['ailleurs', 'version', 'connexion', 'absence'];
export const raisonPrioritaire = (a: RaisonRafraichir | null, b: RaisonRafraichir) => (a && ORDRE.indexOf(a) < ORDRE.indexOf(b) ? a : b);

export const TEXTES: Record<RaisonRafraichir, { titre: string; texte: string }> = {
  version: { titre: 'Nouvelle version disponible', texte: 'Le jeu a été mis à jour. Rafraîchis pour profiter des nouveautés.' },
  absence: { titre: 'Bon retour !', texte: 'Tu étais parti un moment : rafraîchis pour retrouver le jeu à jour avant ton prochain combat.' },
  connexion: { titre: 'La connexion est revenue', texte: 'Tu as été coupé d\'internet un moment : rafraîchis pour que tout soit à jour.' },
  ailleurs: { titre: 'Ta collection a changé ailleurs', texte: 'Tu as joué avec ton compte sur un autre appareil. Pour ne rien perdre, rafraîchis pour retrouver ta collection à jour. Ce qui a été fait ici depuis n\'est pas gardé.' },
};

// ---------- Fenêtre ----------

const CLE_ANNULEE = 'wbc-maj-partie-annulee'; // lue par partieAnnulee() (mise-a-jour.ts)
const ecrire = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* navigation privée */ } };

let etatJeu: () => EtatJeu = () => 'libre';
let enAttente: RaisonRafraichir | null = null; // vue pendant un combat en ligne : montrée au retour au menu
let avantRafraichir: (() => void) | null = null;

// Demande la fenêtre. `immediat` : même pendant un combat en ligne (autre appareil : rien ne doit s'enregistrer).
export function exigerRafraichir(raison: RaisonRafraichir, immediat = false, avant?: () => void) {
  if (avant) avantRafraichir = avant;
  if (!immediat && etatJeu() === 'enLigne') { enAttente = raisonPrioritaire(enAttente, raison); return; }
  montrer(raisonPrioritaire(enAttente, raison));
}

// Retour au menu : la fenêtre attendait la fin d'un combat en ligne.
export function rafraichirEnAttente() {
  if (enAttente && etatJeu() !== 'enLigne') montrer(enAttente);
}

function montrer(raison: RaisonRafraichir) {
  enAttente = null;
  const deja = document.querySelector<HTMLElement>('.fenetre-rafraichir');
  if (deja) { if (raisonPrioritaire(deja.dataset.raison as RaisonRafraichir, raison) === deja.dataset.raison) return; deja.parentNode?.removeChild(deja); }
  // Le combat contre l'ordinateur est annulé (ni gagné ni perdu) ; un classé contre l'ordinateur aussi : sa marque s'efface, le
  // rechargement ne le compte pas comme un abandon (F4 bis, J6).
  if (etatJeu() === 'combat') { ecrire(CLE_ANNULEE, '1'); effacerClasseOrdi(); }
  const t = TEXTES[raison];
  const base = import.meta.env?.BASE_URL ?? './';
  const d = document.createElement('div');
  d.className = 'blocage-appareil fenetre-rafraichir';
  d.dataset.raison = raison;
  d.setAttribute('role', 'alertdialog');
  d.setAttribute('aria-modal', 'true');
  d.setAttribute('aria-labelledby', 'titre-rafraichir');
  d.innerHTML = `<div class="blocage-boite">
    ${raison === 'ailleurs' ? `<img class="blocage-image" src="${base}ui/compte/deux-appareils.webp" alt="" aria-hidden="true">` : '<div class="rafraichir-ico" aria-hidden="true">🔄</div>'}
    <h2 id="titre-rafraichir">${t.titre}</h2>
    <p>${t.texte}</p>
    <button class="principal" data-rafraichir>Rafraîchir</button>
  </div>`;
  d.querySelector('[data-rafraichir]')!.addEventListener('click', () => {
    avantRafraichir?.();
    history.replaceState(null, '', location.pathname + location.search); // retour à l'accueil
    location.reload();
  });
  document.body.appendChild(d);
  d.querySelector<HTMLButtonElement>('[data-rafraichir]')!.focus();
}

// Surveillance de l'absence et de la connexion (une fois, au lancement).
export function surveillerRafraichir(etat: () => EtatJeu) {
  etatJeu = etat;
  let cacheA: number | null = null;
  let perdueA: number | null = typeof navigator !== 'undefined' && navigator.onLine === false ? Date.now() : null;
  const revenir = () => { if (absenceTropLongue(cacheA, Date.now())) exigerRafraichir('absence'); cacheA = null; };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') cacheA ??= Date.now(); else revenir(); });
  window.addEventListener('pagehide', () => { cacheA ??= Date.now(); });
  window.addEventListener('pageshow', (ev) => { if (ev.persisted) revenir(); });
  window.addEventListener('offline', () => { perdueA ??= Date.now(); });
  window.addEventListener('online', () => { if (coupureTropLongue(perdueA, Date.now())) exigerRafraichir('connexion'); perdueA = null; });
}
