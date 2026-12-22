// L'écran Tapis Libre (#tapis), étape D du plan « Prime Time partout » (maquette validée par Corentin le 18/12/2026 :
// https://claude.ai/artifact/KRcHueoMzuw6zfHZJx9EUc). Couché, quatre cartes comme l'écran Aventure : Contre l'ordinateur,
// Entre amis (le Tapis Libre à deux, en ligne), Entraînement avec Cocoach, Défi du jour. Textes et images : REGLES.primeTime.tapis.
import { REGLES } from '../../moteur/config';
import { cheminImage } from '../../moteur/menu-principal';
import { jouer } from '../son';
import { S, app, echap } from './commun';
import { lancerDefiJour, resumeDefiJour } from './defi-jour';
import { coucherEcran, revenir } from './menu-principal';
import { ouvrirTapisLibre } from './tapis-libre';
import { ecranSalonTapisLibre } from './tapis-libre-ligne';

const TL = REGLES.primeTime.tapis, A = REGLES.primeTime.aventure;
const IMG = import.meta.env?.BASE_URL ?? './';
const fond = (nom: string) => `url(${IMG}${cheminImage(nom)})`;

/** Revenir sur l'écran Tapis Libre (fin d'un combat lancé d'ici) : redessiné s'il est déjà à l'adresse. */
function revenirTapis(): void {
  if (location.hash === TL.adresse) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = TL.adresse;
}

function cartes() {
  const d = resumeDefiJour();
  return TL.cartes.map((c) => {
    if (c.id !== 'defi') return { ...c, ferme: !!c.bientot };
    const fait = d.etat === 'fait', ferme = d.etat === 'ferme';
    return { ...c, ligne: fait ? A.defiFait : ferme ? A.defiFerme : `Contre ${d.adversaire}${d.essais ? ` · essai ${d.essais + 1}` : ''}`, ferme: fait || ferme };
  });
}

function lancer(id: string): void {
  if (id === 'ordi') return ouvrirTapisLibre('libre', undefined, revenirTapis);
  // L'entraînement guidé part tout de suite (comme au premier lancement), puis on revient ici.
  if (id === 'entrainement') return ouvrirTapisLibre('libre', undefined, revenirTapis, { court: false, fini: revenirTapis });
  if (id === 'defi') return lancerDefiJour();
  // Entre amis : le salon du Tapis Libre à deux (créer une salle ou en rejoindre une), puis on revient ici.
  if (id === 'amis') return ecranSalonTapisLibre(revenirTapis);
}

export function ecranTapis(): void {
  S.partie = null;
  app.innerHTML = `<main class="pt-menu pt-ecran-aventure pt-ecran-tapis pt-ecran" aria-label="${echap(TL.titre)}">
    <header class="pt-entete">
      <button type="button" class="pt-retour-haut" data-tl="retour">‹ Retour</button>
      <h1 class="pt-titre pt-av-titre">${echap(TL.titre)}</h1>
      <span class="pt-vide"></span>
      <span class="pt-pieces">${S.collection.dollars ?? 0} <small>pièces</small></span>
    </header>
    <div class="pt-av-cartes">
      ${cartes().map((k, i) => `<section class="pt-av-carte${k.ferme ? ' ferme' : ''}" style="--pt-img:${fond(k.image)}" aria-label="${echap(k.titre)}">
        <div class="pt-etiquettes"><span class="${i === 0 ? 'pt-vif' : ''}">${echap(k.etiquette)}</span></div>
        <h2 class="pt-titre">${echap(k.titre)}</h2>
        <p>${echap(k.ligne)}</p>
        <button type="button" class="pt-titre ${i === 0 ? 'pt-vif-bouton' : 'pt-contour-bouton'}" data-carte="${k.id}"${k.ferme ? ' disabled' : ''}>${echap(k.jouer)}${k.bientot ? '' : ' ▸'}</button>
      </section>`).join('')}
    </div>
  </main>`;
  const page = app.querySelector<HTMLElement>('.pt-ecran-tapis')!;
  page.querySelector('[data-tl="retour"]')!.addEventListener('click', () => { jouer('clic'); revenir(); });
  page.querySelectorAll<HTMLButtonElement>('[data-carte]').forEach((b) => b.addEventListener('click', () => { jouer('clic'); lancer(b.dataset.carte ?? ''); }));
  coucherEcran(page);
}
