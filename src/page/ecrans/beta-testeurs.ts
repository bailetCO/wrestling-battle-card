// Compteur « joueurs qui ont testé la bêta 2.0 » (Corentin, 10/12/2026) : l'affichage dans le vrai jeu.
//  - un petit compteur près de l'entrée de la bêta (accueil) : le chiffre grimpe, un appui ouvre une bulle ;
//  - au premier appui sur l'entrée de la bêta : une fenêtre d'explication, puis « Entrer dans la bêta » ;
//  - le chiffre est glissé dans le lien (…/beta/?testeurs=123) et le joueur est compté une fois, en arrière-plan.
// Un seul écouteur pour tout le jeu : les écrans n'ont qu'à poser compteurBetaHtml() à côté de leur lien.
// Règles : src/moteur/beta-testeurs.ts ; réseau et mémoire : ../beta-testeurs.ts.

import { REGLES } from '../../moteur';
import { chiffreQuiGrimpe, fenetreAMontrer, memeLien } from '../../moteur/beta-testeurs';
import { CANAL, adresseBeta } from '../canal';
import { chiffreBeta, compterEntreeBeta, fenetreBetaVue, lienBeta, lireTotalBeta, noterFenetreBetaVue, reprendreFicheBeta } from '../beta-testeurs';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { echap } from './commun';

const R = REGLES.betaTesteurs;
const nombre = (n: number) => n.toLocaleString('fr-FR');
const actif = () => CANAL === 'normal' || CANAL === 'test'; // la démo et l'aperçu ne comptent rien, n'appellent aucun serveur

// Le petit compteur, à poser à côté de l'entrée de la bêta (jamais dedans : deux cibles séparées).
// Vide tant qu'aucun chiffre n'est connu.
export function compteurBetaHtml(): string {
  return `<span class="beta-compteur-place" data-beta-place>${bouton()}</span>`;
}
function bouton(): string {
  const n = actif() ? chiffreBeta() : null;
  if (n === null) return '';
  return `<button type="button" class="beta-compteur" data-beta-compteur="${n}" aria-expanded="false" aria-label="${echap(R.aria.replace('{n}', nombre(n)))}"><span class="beta-compteur-pastille"><span aria-hidden="true">👥</span><b data-beta-chiffre>${nombre(n)}</b></span></button>`;
}
// Le chiffre a changé pendant que l'écran est affiché : les compteurs déjà posés sont remplis de nouveau.
function rafraichir() {
  document.querySelectorAll<HTMLElement>('[data-beta-place]').forEach((p) => { p.innerHTML = bouton(); });
}

let dejaGrimpe = false; // la montée ne se joue qu'une fois par ouverture du jeu (l'accueil se redessine souvent)

// Fait grimper le chiffre de 0 à sa valeur (sauf si le joueur a demandé moins d'animations).
function grimper(bouton: HTMLElement) {
  const cible = Number(bouton.dataset.betaCompteur);
  if (!(cible > 0) || dejaGrimpe) return;
  dejaGrimpe = true;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let debut = 0;
  const pas = (t: number) => {
    // L'accueil se redessine souvent : on écrit dans le compteur affiché à cet instant.
    const b = document.querySelector<HTMLElement>(`[data-beta-compteur="${cible}"] [data-beta-chiffre]`);
    if (!b) { dejaGrimpe = false; return; } // le joueur a changé d'écran : la montée se jouera à son retour
    // Tant que l'écran de chargement couvre l'accueil, le chiffre attend à 0 : la montée doit être vue.
    if (document.getElementById('chargement')) { b.textContent = '0'; requestAnimationFrame(pas); return; }
    debut ||= t;
    const a = (t - debut) / R.monteeMs;
    b.textContent = nombre(chiffreQuiGrimpe(cible, a));
    if (a < 1) requestAnimationFrame(pas);
  };
  requestAnimationFrame(pas);
}

let minuteur = 0;
function fermerBulle() {
  clearTimeout(minuteur);
  document.querySelector('.beta-bulle')?.remove();
  document.querySelectorAll('[data-beta-compteur][aria-expanded="true"]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
}

// La bulle : « Nombre de joueurs qui ont testé ! », et le rappel discret une fois la fenêtre vue.
function ouvrirBulle(bouton: HTMLElement) {
  fermerBulle();
  const bulle = document.createElement('span');
  bulle.className = 'beta-bulle';
  bulle.setAttribute('role', 'status');
  bulle.innerHTML = `<b>${echap(R.bulle)}</b>${fenetreBetaVue() ? `<small>${echap(R.rappel)}</small>` : ''}`;
  bouton.appendChild(bulle);
  bouton.setAttribute('aria-expanded', 'true');
  minuteur = window.setTimeout(fermerBulle, R.bulleMs);
}

// Entrer dans la bêta : le joueur est compté (en arrière-plan) et le lien reçoit le chiffre du moment.
function entrer(a: HTMLAnchorElement) {
  compterEntreeBeta();
  a.href = lienBeta(a.getAttribute('href') ?? adresseBeta());
}

// La fenêtre d'explication (première fois) : ce que deviennent les données du joueur, puis entrer ou rester.
function fenetreAvantBeta(href: string) {
  noterFenetreBetaVue();
  ouvrirFenetre(`
    <h2>${echap(R.fenetre.titre)}</h2>
    ${R.fenetre.lignes.map((l) => `<p>${echap(l)}</p>`).join('')}
    <div class="fin-boutons beta-fenetre-boutons">
      <a class="principal lien-bouton" href="${echap(href)}" data-beta-entrer>${echap(R.fenetre.entrer)}</a>
      <button class="secondaire" data-fermer>${echap(R.fenetre.rester)}</button>
    </div>`, true);
}

function surAppui(e: MouseEvent) {
  try {
    const cible = e.target as Element | null;
    const compteur = cible?.closest?.('[data-beta-compteur]') as HTMLElement | null;
    if (compteur) { // le compteur n'ouvre jamais la bêta
      e.preventDefault(); e.stopPropagation();
      if (compteur.getAttribute('aria-expanded') === 'true') fermerBulle(); else ouvrirBulle(compteur);
      return;
    }
    if (document.querySelector('.beta-bulle')) fermerBulle(); // un appui ailleurs referme la bulle
    const a = cible?.closest?.('a[href]') as HTMLAnchorElement | null;
    if (!a || !memeLien(a.href, new URL(adresseBeta(), location.href).href)) return;
    if (a.hasAttribute('data-beta-entrer') || !fenetreAMontrer(fenetreBetaVue())) { entrer(a); if (a.hasAttribute('data-beta-entrer')) setTimeout(fermerFenetre, 0); return; }
    e.preventDefault(); e.stopPropagation();
    fenetreAvantBeta(a.getAttribute('href') ?? adresseBeta());
  } catch { /* quoi qu'il arrive, le lien s'ouvre comme avant */ }
}

// Un compteur vient d'être posé à l'écran (signalé par sa petite animation d'arrivée) : son chiffre grimpe.
function surArrivee(e: AnimationEvent) {
  if (e.animationName === 'beta-compteur-arrive') grimper(e.target as HTMLElement);
}

// À l'ouverture du jeu : écoute des appuis, lecture du total (sans ralentir l'accueil), fiche restée en attente.
export function brancherCompteurBeta() {
  if (!actif() || typeof document === 'undefined') return;
  document.addEventListener('click', surAppui, true);
  document.addEventListener('animationstart', surArrivee, true);
  void lireTotalBeta().then((change) => { if (change) rafraichir(); });
  reprendreFicheBeta();
}
