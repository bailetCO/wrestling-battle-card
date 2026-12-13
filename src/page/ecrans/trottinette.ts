// Le bouton de la trottinette électrique dans le monde (Corentin, 10/12/2026 ; règles : src/moteur/trottinette.ts ;
// chiffres et textes : REGLES.monde.trottinette ; styles : src/page/trottinette.css). Un rond en bas à droite, sous
// le pouce : un appui pour monter, un appui pour descendre. Il n'apparaît que là où l'on peut rouler (une ville,
// dehors). L'état n'est pas sauvegardé : on repart toujours à pied.
import { REGLES, basculerTrottinette, enQuad, peutRouler } from '../../moteur';
import { LIEUX } from '../../monde/lieux';

const T = REGLES.monde.trottinette;
// Le dessin du bouton (provisoire, en attendant l'icône illustrée) : une trottinette vue de côté.
const ICONE = '<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="24" r="3.4"/><circle cx="25" cy="24" r="3.4"/><path d="M10.5 24h11M25 24 20 6h-5"/></g></svg>';

// Le quad (provisoire, en attendant son icône illustrée) : un quad vu de côté, grosses roues.
const ICONE_QUAD = '<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="23" r="4.6"/><circle cx="24" cy="23" r="4.6"/><path d="M12.6 23h6.8M5 16h14l4 5M15 16l2-5h4M21 11l2-3"/></g></svg>';

let bouton: HTMLButtonElement | null = null, lieuActuel = '', dessus = false;

function peindre() {
  if (!bouton) return;
  bouton.hidden = !peutRouler(LIEUX[lieuActuel]);
  bouton.classList.toggle('mt-dessus', dessus);
  bouton.setAttribute('aria-pressed', String(dessus));
  const quad = enQuad(LIEUX[lieuActuel]);
  bouton.dataset.nom = quad ? T.quad.nom : T.nom;
  bouton.setAttribute('aria-label', quad ? (dessus ? T.quad.descendre : T.quad.monter) : dessus ? T.descendre : T.monter);
  const dessin = bouton.querySelector('.mt-dessin');
  if (dessin && dessin.getAttribute('data-quad') !== String(quad)) { dessin.setAttribute('data-quad', String(quad)); dessin.innerHTML = quad ? ICONE_QUAD : ICONE; }
}

/** Le quad vient d'être réparé, ou la sauvegarde change : le bouton se met à jour. */
export const repeindreTrottinette = (): void => peindre();

/** Pose le bouton dans la couche du monde. `rouler` : la scène met le joueur sur sa trottinette, ou l'en fait descendre, et rend ce qu'il en est. */
export function poserBoutonTrottinette(parent: HTMLElement, rouler: (oui: boolean) => boolean): HTMLButtonElement {
  bouton = document.createElement('button');
  bouton.type = 'button';
  bouton.className = 'monde-trottinette';
  bouton.innerHTML = `<span class="mt-dessin">${ICONE}</span>`;
  bouton.dataset.nom = T.nom;
  bouton.addEventListener('click', () => { dessus = rouler(basculerTrottinette(dessus, LIEUX[lieuActuel])); peindre(); });
  parent.append(bouton);
  peindre();
  return bouton;
}

/** Le lieu a changé : le bouton apparaît dans une ville, et le joueur repart à pied. */
export function majBoutonTrottinette(lieu: string) {
  lieuActuel = lieu; dessus = false;
  peindre();
}
