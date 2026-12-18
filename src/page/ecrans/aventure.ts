// L'écran Aventure « Prime Time » (étape 2, Corentin, 17/12/2026 ; guide de style § 10 ; plan du menu principal, étape 2).
// Quatre cartes de modes (Histoire, Tapis Libre, Lutte de plage, Défi du jour), la rangée des modes de cartes (ce que
// montrait l'ancien accueil du jeu de cartes, qui n'existe plus) et la bande « Les prises » (bientôt). À l'horizontale,
// comme le menu. Quitter un mode lancé d'ici y ramène. Textes et images : REGLES.primeTime.aventure.
import { REGLES } from '../../moteur/config';
import { choisirParmi, creerHasard } from '../../moteur/hasard';
import { cheminImage } from '../../moteur/menu-principal';
import { jouer } from '../son';
import { S, app, echap, nouvelleGraine } from './commun';
import { modesDeCartes } from './accueil';
import { lancerDefiJour, resumeDefiJour } from './defi-jour';
import { ouvrirDuelPlage } from './duel-plage';
import { icone } from './icones';
import { aventure, coucherEcran, ouvrirMenuPrincipal } from './menu-principal';
import { reprendreAventure } from './monde';
import { ouvrirTapisLibre } from './tapis-libre';

const A = REGLES.primeTime.aventure, T = REGLES.primeTime.textes;
const IMG = import.meta.env?.BASE_URL ?? './';
const fond = (nom: string) => `url(${IMG}${cheminImage(nom)})`;

/** Revenir sur l'écran Aventure (fin d'un mode lancé d'ici) : redessiné s'il est déjà à l'adresse. */
export function revenirAventure(): void {
  if (location.hash === A.adresse) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = A.adresse;
}

interface VueCarte { id: string; etiquette: string; titre: string; ligne: string; image: string; jouer: string; ferme: boolean; vif: boolean }

function cartes(): VueCarte[] {
  const av = aventure(), d = resumeDefiJour();
  return A.cartes.map((c) => {
    if (c.id === 'histoire') return { ...c, titre: av.titre, ligne: `${av.chapitre}${av.numero && av.total ? ` · mission ${av.numero}/${av.total}` : ''}`, jouer: av.neuve ? T.commencer : c.jouer, ferme: false, vif: true };
    if (c.id === 'defi') {
      const fait = d.etat === 'fait', ferme = d.etat === 'ferme';
      return { ...c, titre: c.titre ?? '', ligne: fait ? A.defiFait : ferme ? A.defiFerme : `Contre ${d.adversaire}${d.essais ? ` · essai ${d.essais + 1}` : ''}`, ferme: fait || ferme, vif: false };
    }
    return { ...c, titre: c.titre ?? '', ligne: c.ligne ?? '', ferme: false, vif: false };
  });
}

export function ecranAventure(): void {
  const c = S.collection;
  const groupes = modesDeCartes();
  app.innerHTML = `<main class="pt-menu pt-ecran-aventure pt-ecran" aria-label="${echap(A.titre)}">
    <header class="pt-entete">
      <button type="button" class="pt-retour-haut" data-av="menu">${echap(T.retourMenu)}</button>
      <h1 class="pt-titre pt-av-titre">${echap(A.titre)}</h1>
      <span class="pt-vide"></span>
      <span class="pt-pieces">${c.dollars ?? 0} <small>pièces</small></span>
    </header>
    <div class="pt-av-cartes">
      ${cartes().map((k) => `<section class="pt-av-carte${k.ferme ? ' ferme' : ''}" style="--pt-img:${fond(k.image)}" aria-label="${echap(k.titre)}">
        <div class="pt-etiquettes"><span class="${k.vif ? 'pt-vif' : ''}">${echap(k.etiquette)}</span></div>
        <h2 class="pt-titre">${echap(k.titre)}</h2>
        <p>${echap(k.ligne)}</p>
        <button type="button" class="pt-titre ${k.vif ? 'pt-vif-bouton' : 'pt-contour-bouton'}" data-carte="${k.id}"${k.ferme ? ' disabled' : ''}>${echap(k.jouer)} ▸</button>
      </section>`).join('')}
    </div>
    <nav class="pt-av-modes pt-bande-image" style="--pt-img:${fond(A.imageModes)}" aria-label="${echap(A.modes)}">
      <span class="pt-titre pt-av-modes-titre">${echap(A.modes)}</span>
      <div class="pt-av-piste">${groupes.flatMap((g) => g.entrees).map((m) => m.verrou
        ? `<span class="pt-mode verrou">${icone(m.ico, 'pt-mode-ico')}<span><b>${echap(m.nom)}</b><small>${icone('cadenas', 'pt-mode-cadenas')}${echap(m.verrou)}</small></span></span>`
        : `<a class="pt-mode" href="${m.href}">${icone(m.ico, 'pt-mode-ico')}<span><b>${echap(m.nom)}</b><small>${m.detail}</small></span>${m.pastille ? `<i>${m.pastille > 9 ? '9+' : m.pastille}</i>` : ''}</a>`).join('')}</div>
    </nav>
    <footer class="pt-bandeau pt-av-prises pt-bande-image" style="--pt-img:${fond(A.imagePrises)}" aria-label="${echap(A.prises)}">
      <span class="pt-titre pt-bloc-direct pt-bloc-gris">${echap(A.prises)}</span>
      <div class="pt-nouvelles"><span>${echap(A.prisesTexte)}</span></div>
      <span class="pt-bientot">${echap(A.bientot)}</span>
    </footer>
  </main>`;
  const page = app.querySelector<HTMLElement>('.pt-ecran-aventure')!;
  page.querySelector('[data-av="menu"]')!.addEventListener('click', () => { jouer('clic'); ouvrirMenuPrincipal(); });
  page.querySelectorAll<HTMLButtonElement>('[data-carte]').forEach((b) => b.addEventListener('click', () => {
    jouer('clic');
    lancer(b.dataset.carte ?? '');
  }));
  page.querySelectorAll<HTMLAnchorElement>('a.pt-mode').forEach((a) => a.addEventListener('click', () => jouer('clic')));
  coucherEcran(page);
}

function lancer(id: string): void {
  if (id === 'histoire') return reprendreAventure();
  if (id === 'tapis') return ouvrirTapisLibre('libre', undefined, revenirAventure);
  if (id === 'plage') return ouvrirDuelPlage(choisirParmi(creerHasard(nouvelleGraine()), Object.keys(REGLES.combat3d.duel.plageMonde)), revenirAventure); // un des lutteurs du sable
  if (id === 'defi') return lancerDefiJour();
}
