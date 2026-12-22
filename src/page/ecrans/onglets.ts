// Refonte visuelle v1 (29/11/2026), étape 1 : barre d'onglets du bas (Boutique, Collection, Combat
// agrandi, Club, Social) avec les icônes de public/ui/icones/. Elle est posée hors de #app (les écrans
// remplacent le contenu de #app), et ne s'affiche que sur l'accueil et les écrans de rubrique : jamais
// pendant un combat, en fin de combat, au choix du lutteur ni sur les écrans de départ.
// Un onglet pas encore ouvert par le mode histoire porte un cadenas et dit quand il s'ouvre.

import { coucherEcran } from './menu-principal';
import { REGLES } from '../../moteur';
import { tuileVisible, type IdTuile } from '../menu';
import { S, app } from './commun';
import { icone } from './icones';
import { barreRessources, bulleNiveau } from './accueil';


interface Onglet { id: string; nom: string; icone: string; adresse: string; tuile: IdTuile; actifSur: string[] }
const ONGLETS: Onglet[] = [
  // Boutique ouverte dès le début (1er/12/2026, demande de Corentin) : même déblocage que Combat (quête 0) ;
  // la quête 9 « La boutique » reste une simple quête d'achat de booster.
  { id: 'boutique', nom: 'Boutique', icone: 'boutique', adresse: '#boutique', tuile: 'combat', actifSur: ['#boutique'] },
  { id: 'collection', nom: 'Collection', icone: 'collection', adresse: '#collection', tuile: 'collection', actifSur: ['#collection', '#galerie', '#fusion', '#collection-noel'] },
  { id: 'combat', nom: 'Combat', icone: 'combat', adresse: '#', tuile: 'combat', actifSur: ['', '#', '#menu', '#combat'] },
  { id: 'club', nom: 'Club', icone: 'club', adresse: '#club', tuile: 'club', actifSur: ['#club'] },
  { id: 'social', nom: 'Social', icone: 'social', adresse: '#social', tuile: 'social', actifSur: ['#social', '#amis'] },
];

const BARRE_DU_BAS = false as boolean;
// Écrans qui portent la barre (classe de leur <main>).
const AVEC_ONGLETS = ['menu', 'sous-menu', 'galerie'];
export const ecranAvecOnglets = (classes: string[]) => classes.some((c) => AVEC_ONGLETS.includes(c));

export function barreOnglets(hash: string): string {
  return ONGLETS.map((o) => {
    const ouvert = tuileVisible(S.collection, o.tuile);
    const actif = o.actifSur.includes(hash);
    const quete = REGLES.menu.etapeTuile[o.tuile] + 1;
    return ouvert
      ? `<a class="onglet${o.id === 'combat' ? ' onglet-combat' : ''}${actif ? ' actif' : ''}" href="${o.adresse}"${actif ? ' aria-current="page"' : ''}>${icone(o.icone, 'onglet-ico')}<span>${o.nom}</span></a>`
      : `<button type="button" class="onglet verrouille" data-verrou="${quete}" aria-label="${o.nom} : s'ouvre à la quête ${quete} du mode histoire">${icone(o.icone, 'onglet-ico')}${icone('cadenas', 'onglet-cadenas')}<span>${o.nom}</span></button>`;
  }).join('');
}

let nav: HTMLElement | null = null;
let haut: HTMLElement | null = null; // barre des ressources, en haut (étape 1, 04/12/2026)

function majHaut(visible: boolean) {
  if (!visible) { haut?.remove(); haut = null; return; }
  if (!haut) {
    haut = document.createElement('div');
    haut.className = 'barre-ressources';
    haut.addEventListener('click', (ev) => {
      const b = (ev.target as HTMLElement).closest<HTMLElement>('[data-lb-niveau]');
      if (b) bulleNiveau(b);
    });
    document.body.prepend(haut);
  }
  const html = barreRessources();
  if (haut.dataset.html !== html) { haut.innerHTML = html; haut.dataset.html = html; }
}

// Prime Time partout, étape D (Corentin, 18/12/2026 : « habillage commun d'abord ») : les anciens écrans (collection, quêtes,
// club, classements, profil…) passent tous en Prime Time d'un coup : couchés comme le menu, l'en-tête Prime Time (« ‹ Retour »,
// titre, pièces) à la place de la barre des ressources, couleurs et boutons repeints (prime-time.css, .pt-ancien). Hors du
// monde du mode histoire et du Hall, qui gardent Or & Émail. Les familles sont ensuite refaites une par une.
function habiller(main: HTMLElement): void {
  if (main.classList.contains('pt-ancien')) return;
  main.classList.add('pt-menu', 'pt-ecran', 'pt-ancien');
  const entete = main.querySelector<HTMLElement>(':scope > .entete, :scope > header.titre');
  if (entete && !entete.querySelector('.pt-pieces')) entete.insertAdjacentHTML('beforeend', `<span class="pt-pieces">${S.collection.dollars ?? 0} <small>pièces</small></span>`);
  coucherEcran(main);
}

// Écrans habillés en Prime Time sans avoir jamais eu la barre des ressources (famille Ensemble, 18/12/2026 : « Combat entre
// amis » affichait « Remets ton téléphone droit » à l'horizontale, faute d'être un écran Prime Time).
// Famille Combat de cartes (Corentin, 18/12/2026 : le combat lui-même reste debout, « ne pas y toucher ») : les écrans de
// choix avant le combat (Entraînement, Carrière : main.choix) et la fin de combat (main.fin) se couchent comme les autres.
// Ils s'habillent même avec une partie en mémoire ou en ligne : le combat lui-même est un main.combat, jamais habillé.
const PT_SANS_BARRE = ['amis', 'choix', 'fin'];

function maj() {
  const main = app.querySelector('main');
  const classes = main ? [...main.classList] : [];
  const base = !!main && !S.partie && S.mode !== 'ligne' && !!S.collection.coach;
  const ancien = base && ecranAvecOnglets(classes);
  const horsMonde = !document.body.classList.contains('dans-monde') && !document.body.classList.contains('dans-hall');
  // Le combat de cartes couché (Corentin, 18/12/2026, maquette validée) : partout ; repeint en Prime Time hors du monde du
  // mode histoire (là, il garde Or & Émail, seule la disposition change).
  if (main && classes.includes('combat') && !classes.includes('pt-ecran')) {
    main.classList.add('pt-ecran', 'pt-combat-couche');
    if (horsMonde) main.classList.add('pt-combat');
    coucherEcran(main);
  }
  const autour = !!main && !!S.collection.coach && classes.some((c) => PT_SANS_BARRE.includes(c));
  const pt = (ancien || autour) && horsMonde;
  if (pt) habiller(main!);
  const visible = ancien && !pt;
  document.body.classList.toggle('avec-onglets', visible);
  majHaut(visible);
  // La barre du bas (Boutique · Collection · Combat · Club · Social) n'existe plus (Corentin, 17/12/2026, menu Prime Time) :
  // chaque écran garde son bouton « Retour », le menu principal mène au reste. La barre des ressources du haut reste.
  if (!visible || !BARRE_DU_BAS) { nav?.remove(); nav = null; return; }
  if (!nav) {
    nav = document.createElement('nav');
    nav.className = 'barre-onglets';
    nav.setAttribute('aria-label', 'Rubriques');
    nav.addEventListener('click', (ev) => {
      const b = (ev.target as HTMLElement).closest<HTMLButtonElement>('[data-verrou]');
      if (!b) return;
      const bulle = document.createElement('p');
      bulle.className = 'onglet-bulle';
      bulle.setAttribute('role', 'status');
      bulle.textContent = `S'ouvre à la quête ${b.dataset.verrou} du mode histoire.`;
      nav?.querySelector('.onglet-bulle')?.remove();
      nav?.append(bulle);
      setTimeout(() => bulle.remove(), 2500);
    });
    document.body.append(nav);
  }
  const html = barreOnglets(location.hash);
  if (nav.dataset.html !== html) { nav.innerHTML = html; nav.dataset.html = html; }
}

// Suit chaque changement d'écran (les écrans réécrivent #app) et chaque changement d'adresse.
export function demarrerOnglets() {
  new MutationObserver(() => maj()).observe(app, { childList: true });
  window.addEventListener('hashchange', () => maj());
  // Pièces et médailles changent parfois sans que l'écran soit redessiné (achat, cadeau du serveur).
  setInterval(() => { if (haut) majHaut(true); }, 1000);
  maj();
}
