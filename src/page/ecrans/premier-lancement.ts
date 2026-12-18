// Le premier lancement « Prime Time » (étape 4, Corentin, 17/12/2026 ; guide de style § 10). Après le pseudo : « As-tu déjà
// fait de la lutte ? » (6 réponses), puis le premier entraînement guidé du Tapis Libre avec Cocoach (« Passer l'étape »,
// « Passer le tuto »), puis la récompense (un booster et des pièces) et le rappel des commandes, et « On lutte ! » mène au
// menu principal. La réponse règle le niveau de l'ordinateur et la longueur des explications (src/moteur/premier-lancement.ts) ;
// elle se change dans Réglages (#experience). Textes et chiffres : REGLES.primeTime.premier.
import { REGLES } from '../../moteur/config';
import { reglagesExperience, type IdExperience } from '../../moteur/premier-lancement';
import { cheminImage } from '../../moteur/menu-principal';
import { ouvrirBooster, sauver } from '../collection';
import { jouer } from '../son';
import { S, app, echap } from './commun';
import { coucherEcran, ouvrirMenuPrincipal } from './menu-principal';
import { mettreEnBoite } from './progression';
import { ouvrirTapisLibre } from './tapis-libre';

const P = REGLES.primeTime.premier;
const IMG = import.meta.env?.BASE_URL ?? './';

/** La question. `changer` : depuis Réglages (la réponse change, puis retour au menu, sans entraînement). */
export function ecranPremierLancement(changer = false): void {
  const choisie = S.collection.experienceLutte;
  app.innerHTML = `<main class="pt-menu pt-premier pt-ecran pt-fond-image" style="--pt-fond:url(${IMG}${cheminImage(P.image)});--pt-fond-y:top" aria-label="${echap(P.question)}">
    <header class="pt-entete">
      <span class="pt-titre pt-logo">WBC<i>.</i></span><span class="pt-marque">${echap(REGLES.primeTime.textes.marque)}</span>
      <span class="pt-vide"></span>
      ${changer ? `<button type="button" class="pt-retour-haut" data-pr="retour">${echap(REGLES.primeTime.textes.retourMenu)}</button>` : ''}
    </header>
    <section class="pt-pr-question">
      <div class="pt-etiquettes"><span class="pt-vif">${changer ? echap(P.changer) : 'Bienvenue, coach'}</span></div>
      <h1 class="pt-titre">${echap(P.question)}</h1>
      <p>${echap(P.sous)}</p>
    </section>
    <div class="pt-pr-reponses" role="group" aria-label="${echap(P.question)}">
      ${P.reponses.map((r) => `<button type="button" class="pt-pr-reponse${r.id === choisie ? ' choisie' : ''}" data-reponse="${r.id}">
        <b class="pt-titre">${echap(r.titre)}</b><small>${echap(r.ligne)}</small></button>`).join('')}
    </div>
  </main>`;
  const page = app.querySelector<HTMLElement>('.pt-premier')!;
  page.querySelector('[data-pr="retour"]')?.addEventListener('click', () => { jouer('clic'); ouvrirMenuPrincipal(); });
  page.querySelectorAll<HTMLButtonElement>('[data-reponse]').forEach((b) => b.addEventListener('click', () => {
    jouer('pop');
    S.collection.experienceLutte = b.dataset.reponse as IdExperience;
    sauver(S.collection);
    if (changer) return ouvrirMenuPrincipal();
    lancerPremierEntrainement();
  }));
  coucherEcran(page);
}

/** Le premier entraînement guidé : le Tapis Libre, la bulle de Cocoach, puis la fin du premier lancement. */
export function lancerPremierEntrainement(): void {
  const { court } = reglagesExperience(S.collection.experienceLutte);
  ouvrirTapisLibre('libre', undefined, ouvrirMenuPrincipal, { court, fini: ecranFinPremier });
}

/** La fin : la récompense (une seule fois), le rappel des commandes, « On lutte ! ». */
export function ecranFinPremier(): void {
  const R = P.recompense, c = S.collection;
  const premiereFois = !c.premierEntrainement;
  if (premiereFois) {
    c.premierEntrainement = true;
    c.dollars += R.pieces;
    mettreEnBoite(R.titre, 'quetes', [ouvrirBooster(c, Math.random, R.booster)]);
    sauver(c);
  }
  app.innerHTML = `<main class="pt-menu pt-premier pt-ecran pt-fond-image" style="--pt-fond:url(${IMG}${cheminImage(P.imageFin)})" aria-label="${echap(P.fin.titre)}">
    <header class="pt-entete"><span class="pt-titre pt-logo">WBC<i>.</i></span><span class="pt-marque">${echap(REGLES.primeTime.textes.marque)}</span></header>
    <div class="pt-pr-fin">
      <section class="pt-pr-question">
        <div class="pt-etiquettes"><span class="pt-vif">${echap(P.fin.sur)}</span></div>
        <h1 class="pt-titre">${echap(P.fin.titre)}</h1>
        ${premiereFois ? `<div class="pt-pr-gains"><span><img src="${IMG}ui/icones/cadeau.webp" alt=""><b class="pt-titre">1 booster</b><small>dans tes récompenses</small></span><span><img src="${IMG}ui/icones/piece.webp" alt=""><b class="pt-titre">+${R.pieces}</b><small>pièces</small></span></div>` : ''}
        <button type="button" class="pt-titre pt-vif-bouton" data-pr="lutter">${echap(P.fin.bouton)} ▸</button>
      </section>
      <ul class="pt-pr-commandes" aria-label="Les commandes">
        ${P.commandes.map((k) => `<li><b class="pt-titre">${echap(k.geste)}</b><small>${echap(k.texte)}</small></li>`).join('')}
      </ul>
    </div>
  </main>`;
  const page = app.querySelector<HTMLElement>('.pt-premier')!;
  page.querySelector('[data-pr="lutter"]')!.addEventListener('click', () => { jouer('clic'); ouvrirMenuPrincipal(); });
  coucherEcran(page);
}
