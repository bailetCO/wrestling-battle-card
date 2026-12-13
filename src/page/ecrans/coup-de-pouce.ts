// Coup de pouce de Darius (Corentin, 06/12/2026) : sur un écran de menu (ceux qui portent la barre d'onglets),
// après REGLES.coupDePouce.inactiviteMs sans toucher l'écran, un petit rond de Darius clignote en bas à droite.
// Il ne vient qu'une fois par écran (il revient en changeant d'écran). Un appui ouvre un court conseil de Darius
// sur ce que le joueur a à faire (règles : src/page/coup-de-pouce.ts). Jamais pendant un combat, le tutoriel,
// ni par-dessus une fenêtre ou une scène déjà ouverte.
import { REGLES } from '../../moteur';
import { CLE_COUP_DE_POUCE, conseilDarius, coupDePouceActif, type EtatJoueur, type ReglageCoupDePouce } from '../coup-de-pouce';
import { jourDe } from '../club';
import { recompenseDisponible } from '../quotidien';
import { queteDe, quetesDuJour } from '../quetes';
import { ETAPES, histoireFinie } from '../histoire';
import { actionAFaire } from '../tournoi-noel-en-ligne';
import { duelsJoues, moiChamp } from '../championnat-en-ligne';
import { sessionActuelle } from '../firebase';
import { portraitPersonnage } from '../portrait';
import { S, app, echap } from './commun';
import { ecranAvecOnglets } from './onglets';

export function reglageCoupDePouce(): ReglageCoupDePouce {
  try {
    const v = localStorage.getItem(CLE_COUP_DE_POUCE);
    return v === 'oui' || v === 'non' ? v : 'auto';
  } catch { return 'auto'; }
}
export function changerReglageCoupDePouce(v: ReglageCoupDePouce) {
  try { localStorage.setItem(CLE_COUP_DE_POUCE, v); } catch { /* navigation privée */ }
}
// Son premier jour de jeu ; sinon (joueur d'avant le 06/12/2026, ou combat guidé quitté) le premier jour où ce
// téléphone a vu le coup de pouce : tous les joueurs ont ainsi leurs 10 jours.
const CLE_DEPUIS = 'wbc-coup-de-pouce-depuis';
function depuis(): string {
  if (S.collection.premierJour) return S.collection.premierJour;
  try {
    const v = localStorage.getItem(CLE_DEPUIS);
    if (v && /^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
    localStorage.setItem(CLE_DEPUIS, jourDe());
  } catch { /* navigation privée */ }
  return jourDe();
}
export const coupDePouceEnMarche = () => coupDePouceActif(depuis(), jourDe(), reglageCoupDePouce());

// Ce que Darius sait du joueur à cet instant.
export function etatJoueur(): EtatJoueur {
  const c = S.collection;
  const jour = jourDe();
  const etape = histoireFinie(c) ? null : ETAPES[c.histoire.etape];
  const q = quetesDuJour(c, jour).find((x) => !x.faite);
  const def = q ? queteDe(q.id) : undefined;
  const champ = moiChamp()?.match ? duelsJoues().filter((x) => !x).length : 0;
  let noel: EtatJoueur['tournoiNoel'] = null;
  try { noel = actionAFaire(sessionActuelle()?.uid ?? null); } catch { /* pas encore lu */ }
  return {
    ecran: location.hash,
    cadeau: recompenseDisponible(c, jour),
    aOuvrir: c.aOuvrir.length,
    tournoiNoel: noel,
    championnat: champ,
    histoire: etape ? { id: etape.id, titre: etape.titre, objectif: etape.objectif, lien: etape.lien, bouton: etape.bouton } : null,
    quete: q && def ? { texte: def.texte(q.param), reste: Math.max(1, def.but - q.progres) } : null,
  };
}

// Écran de menu libre : barre d'onglets visible, aucun combat, aucune fenêtre ouverte.
function ecranLibre(): boolean {
  const main = app.querySelector('main');
  if (!main || !ecranAvecOnglets([...main.classList])) return false;
  if (S.partie || S.engage || S.tuto || S.mode === 'ligne' || !S.collection.coach) return false;
  return !document.querySelector('.scene-dialogue, .voile, .fenetre, .revelation, .conseil-darius');
}

let bouton: HTMLButtonElement | null = null;
let minuteur = 0;
let dejaVenu = false; // déjà apparu sur l'écran affiché

function cacher() { bouton?.remove(); bouton = null; }

function montrer() {
  if (dejaVenu || bouton || !coupDePouceEnMarche() || !ecranLibre()) return;
  dejaVenu = true;
  bouton = document.createElement('button');
  bouton.type = 'button';
  bouton.className = 'coup-de-pouce';
  bouton.setAttribute('aria-label', 'Un conseil de Darius');
  bouton.innerHTML = portraitPersonnage('darius', 'content');
  bouton.addEventListener('click', () => { cacher(); ouvrirConseil(); });
  document.body.append(bouton);
  // Accueil (Corentin, 06/12/2026) : juste au-dessus de la carte « Mon lutteur ». Ailleurs : en bas à droite.
  const carte = app.querySelector('.lb-carte')?.getBoundingClientRect();
  if (carte && carte.width && carte.top > 60) {
    const t = 44;
    bouton.classList.add('sur-carte');
    bouton.style.left = `${Math.round(carte.left + carte.width / 2 - t / 2)}px`;
    bouton.style.top = `${Math.round(carte.top - t + 8)}px`; // posé sur le haut de la carte, sous le bandeau de l'Avent
  }
}

function relancer() {
  clearTimeout(minuteur);
  minuteur = window.setTimeout(montrer, REGLES.coupDePouce.inactiviteMs);
}

function ouvrirConseil() {
  const c = conseilDarius(etatJoueur());
  const voile = document.createElement('div');
  voile.className = 'scene-dialogue conseil-darius';
  voile.setAttribute('role', 'dialog');
  voile.setAttribute('aria-modal', 'true');
  voile.setAttribute('aria-label', 'Conseil de Darius');
  voile.innerHTML = `<div class="scene-cadre">
    <div class="scene-bulles">
      <div class="replique r-darius nouvelle">
        <div class="replique-portrait">${portraitPersonnage('darius', 'content')}</div>
        <div class="replique-bulle"><b>Darius</b><p>${echap(c.texte)}</p></div>
      </div></div>
    <div class="scene-boutons">
      ${c.lien ? '<button class="lien" data-plus-tard>Plus tard</button>' : ''}
      <button class="principal" data-y-aller>${echap(c.bouton)}</button>
    </div></div>`;
  document.body.append(voile);
  const fermer = () => { voile.remove(); relancer(); };
  voile.querySelector('[data-plus-tard]')?.addEventListener('click', fermer);
  voile.querySelector('[data-y-aller]')!.addEventListener('click', () => {
    voile.remove();
    if (c.lien && c.lien !== location.hash) location.hash = c.lien;
  });
  voile.querySelector<HTMLButtonElement>('[data-y-aller]')!.focus();
}

export function demarrerCoupDePouce() {
  // Toute activité cache le rond (sauf un appui dessus) et relance l'attente.
  const activite = (ev: Event) => {
    if (bouton && ev.target instanceof Node && bouton.contains(ev.target)) return;
    cacher();
    relancer();
  };
  for (const t of ['pointerdown', 'keydown', 'wheel', 'touchstart']) window.addEventListener(t, activite, { passive: true, capture: true });
  window.addEventListener('scroll', activite, { passive: true, capture: true });
  // Nouvel écran : le rond peut revenir une fois.
  window.addEventListener('hashchange', () => { dejaVenu = false; cacher(); relancer(); });
  relancer();
}
