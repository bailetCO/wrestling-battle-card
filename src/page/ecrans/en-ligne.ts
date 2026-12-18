// L'écran En ligne « Prime Time » (étape 3, Corentin, 17/12/2026 ; guide de style § 10 ; plan du menu principal, étape 3).
// Combat classé, Duel éclair à deux, Nexus WBC, Entre amis, et « À regarder » (bientôt) ; la rangée des autres modes en
// ligne ; la bande Classements ; les chiffres vivants (joueurs et amis en ligne). À l'horizontale, comme le menu.
// Textes et images : REGLES.primeTime.enLigne.
import { REGLES } from '../../moteur/config';
import { cheminImage, nombreEnLigne, type ChiffresEnLigne } from '../../moteur/menu-principal';
import { DIVISIONS } from '../classement';
import { chiffresConnus, chiffresEnLigne } from '../en-ligne-chiffres';
import { jouer } from '../son';
import { S, app, echap } from './commun';
import { lancerClasseDirect } from './amis';
import { fenetreJoueursEnLigne } from './communaute';
import { ouvrirDuelEclair } from './duel-eclair';
import { icone } from './icones';
import { coucherEcran, ouvrirMenuPrincipal } from './menu-principal';
import { arriverAuNexus } from './monde';
import { tournoiNoelAffiche } from './tournoi-noel';

const E = REGLES.primeTime.enLigne, T = REGLES.primeTime.textes;
const IMG = import.meta.env?.BASE_URL ?? './';
const fond = (nom: string) => `url(${IMG}${cheminImage(nom)})`;

/** « 12 joueurs en ligne · 3 amis » ; vide sans chiffres (pas de réseau, aperçu). */
export function texteChiffres(c: ChiffresEnLigne | null): string {
  if (!c || !c.joueurs) return '';
  return [nombreEnLigne(E.joueurs, c.joueurs), c.amis ? nombreEnLigne(E.amis, c.amis) : ''].filter(Boolean).join(' · ');
}

interface ModeEnLigne { nom: string; detail: string; ico: string; href?: string; faire?: () => void }
function modes(): ModeEnLigne[] {
  const c = S.collection, nbAmis = Object.keys(c.amis ?? {}).length;
  return [
    { nom: 'D1 par équipe', detail: 'Le championnat entre joueurs', ico: 'equipe', href: '#championnat' },
    { nom: 'Mon Pôle Espoir', detail: 'Championnat par équipe, puissance', ico: 'ceinture', href: '#clan' },
    ...(tournoiNoelAffiche() ? [{ nom: 'Tournoi de Noël', detail: 'Le tournoi en ligne', ico: 'tournois', href: '#tournoi-noel' }] : []),
    { nom: 'Mes amis', detail: nbAmis ? `${nbAmis} ami${nbAmis > 1 ? 's' : ''}, messages` : 'Ajoute tes premiers amis', ico: 'social', href: '#social' },
    { nom: 'Joueurs en ligne', detail: 'Ajouter un joueur en ami', ico: 'classement-amis', faire: () => void fenetreJoueursEnLigne() },
  ];
}

export function ecranEnLigne(): void {
  const c = S.collection, div = DIVISIONS[c.classement.division];
  app.innerHTML = `<main class="pt-menu pt-ecran-aventure pt-ecran-enligne pt-ecran" aria-label="${echap(E.titre)}">
    <header class="pt-entete">
      <button type="button" class="pt-retour-haut" data-el="menu">${echap(T.retourMenu)}</button>
      <h1 class="pt-titre pt-av-titre">${echap(E.titre)}</h1>
      <span class="pt-direct-ligne pt-el-chiffres" data-el-chiffres hidden><span class="pt-point"></span><span></span></span>
      <span class="pt-vide"></span>
      <span class="pt-pieces">${c.dollars ?? 0} <small>pièces</small></span>
    </header>
    <div class="pt-av-cartes pt-el-cartes">
      ${E.cartes.map((k, i) => `<section class="pt-av-carte${k.bientot ? ' ferme' : ''}" style="--pt-img:${fond(k.image)}" aria-label="${echap(k.titre)}">
        <div class="pt-etiquettes"><span class="${i === 0 ? 'pt-vif' : ''}">${echap(k.etiquette)}</span></div>
        <h2 class="pt-titre">${echap(k.titre)}</h2>
        <p>${echap(k.ligne)}</p>
        <button type="button" class="pt-titre ${i === 0 ? 'pt-vif-bouton' : 'pt-contour-bouton'}" data-carte="${k.id}"${k.bientot ? ' disabled' : ''}>${echap(k.jouer)}${k.bientot ? '' : ' ▸'}</button>
      </section>`).join('')}
    </div>
    <nav class="pt-av-modes" aria-label="${echap(E.modes)}">
      <span class="pt-titre pt-av-modes-titre">${echap(E.modes)}</span>
      <div class="pt-av-piste">${modes().map((m, i) => m.href
        ? `<a class="pt-mode" href="${m.href}">${icone(m.ico, 'pt-mode-ico')}<span><b>${echap(m.nom)}</b><small>${echap(m.detail)}</small></span></a>`
        : `<button type="button" class="pt-mode" data-mode="${i}">${icone(m.ico, 'pt-mode-ico')}<span><b>${echap(m.nom)}</b><small>${echap(m.detail)}</small></span></button>`).join('')}</div>
    </nav>
    <footer class="pt-bandeau pt-bande-image" style="--pt-img:${fond(E.imageClassements)}">
      <button type="button" class="pt-titre pt-bloc-direct pt-bloc-gris" data-el="classements">${echap(E.classements)}</button>
      <div class="pt-nouvelles"><span>${echap(div?.nom ?? '')} · <b>${c.classement.points} pts</b></span><span>Classement Tous, Amis, Pays et Challenge du mois</span></div>
      <button type="button" class="pt-bientot pt-el-voir" data-el="classements">Voir ▸</button>
    </footer>
  </main>`;
  const page = app.querySelector<HTMLElement>('.pt-ecran-enligne')!;
  const liste = modes();
  page.querySelector('[data-el="menu"]')!.addEventListener('click', () => { jouer('clic'); ouvrirMenuPrincipal(); });
  page.querySelectorAll('[data-el="classements"]').forEach((b) => b.addEventListener('click', () => { jouer('clic'); location.hash = '#classement'; }));
  page.querySelectorAll<HTMLButtonElement>('[data-carte]').forEach((b) => b.addEventListener('click', () => { jouer('clic'); lancer(b.dataset.carte ?? ''); }));
  page.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((b) => b.addEventListener('click', () => { jouer('clic'); liste[Number(b.dataset.mode)]?.faire?.(); }));
  page.querySelectorAll<HTMLAnchorElement>('a.pt-mode').forEach((a) => a.addEventListener('click', () => jouer('clic')));
  coucherEcran(page);
  // Les chiffres vivants : ceux en mémoire tout de suite, puis relus si besoin.
  const poser = (x: ChiffresEnLigne | null) => {
    const z = page.querySelector<HTMLElement>('[data-el-chiffres]');
    const t = texteChiffres(x);
    if (!z || !page.isConnected) return;
    z.hidden = !t;
    z.lastElementChild!.textContent = t;
  };
  poser(chiffresConnus());
  void chiffresEnLigne().then(poser);
}

function lancer(id: string): void {
  if (id === 'classe') { lancerClasseDirect(); location.hash = '#amis'; return; } // la recherche d'un adversaire part tout de suite
  if (id === 'duel') return ouvrirDuelEclair(); // « Quitter » ramène ici (retourDuel)
  if (id === 'nexus') return arriverAuNexus();
  if (id === 'amis') { location.hash = '#amis'; return; }
}
