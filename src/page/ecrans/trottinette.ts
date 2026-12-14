// Le bouton Véhicule dans le monde (Corentin, 10/12/2026, puis le stand de véhicules du 14/12/2026 ; règles :
// src/moteur/trottinette.ts et src/moteur/vehicules.ts ; chiffres et textes : REGLES.monde.trottinette et
// REGLES.monde.vehicules ; styles : src/page/trottinette.css et or-email.css). Un rond en bas à droite, sous le pouce :
// - un appui court monte sur le véhicule pris ici, ou en descend ;
// - rester appuyé (`appuiLongMs`) ouvre le choix du véhicule (une rangée de ronds sertis d'or) ; toucher un rond le choisit.
// Il réagit au toucher (pointerdown / pointerup), même quand l'autre pouce fait marcher le coach (leçon du bouton Courir).
// Il n'apparaît que là où un véhicule roule (dehors). L'état n'est pas sauvegardé : on repart toujours à pied.
import { REGLES, appuiVehicule, basculerTrottinette, equipement, garageActuel, peutRouler, vehiculeActuel, vehiculesIci } from '../../moteur';
import { LIEUX } from '../../monde/lieux';

const T = REGLES.monde.trottinette, V = REGLES.monde.vehicules;
const IMG = import.meta.env?.BASE_URL ?? './';
// Les dessins de secours (si l'icône peinte ne charge pas) : une trottinette, un quad, vus de côté.
const ICONE = '<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="24" r="3.4"/><circle cx="25" cy="24" r="3.4"/><path d="M10.5 24h11M25 24 20 6h-5"/></g></svg>';
const ICONE_QUAD = '<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="23" r="4.6"/><circle cx="24" cy="23" r="4.6"/><path d="M12.6 23h6.8M5 16h14l4 5M15 16l2-5h4M21 11l2-3"/></g></svg>';

let bouton: HTMLButtonElement | null = null, choix: HTMLElement | null = null, lieuActuel = '', dessus = false;
let monter: ((oui: boolean) => boolean) | null = null, retenir: ((id: string) => void) | null = null;

/** L'image d'un véhicule : l'icône de son allure choisie (sinon de sa première allure). */
const imageDe = (id: string): string => equipement(id)?.skins[0]?.image ?? '';
const dessin = (id: string): string => `<img class="mt-img" src="${IMG}${imageDe(id)}" alt="" onerror="this.remove()">${id === 'quad' ? ICONE_QUAD : ICONE}`;

function peindre() {
  if (!bouton) return;
  const lieu = LIEUX[lieuActuel], id = vehiculeActuel(lieu) ?? 'trottinette', quad = id === 'quad';
  bouton.hidden = !peutRouler(lieu);
  bouton.classList.toggle('mt-dessus', dessus);
  bouton.setAttribute('aria-pressed', String(dessus));
  bouton.dataset.nom = equipement(id)?.nom ?? T.nom;
  bouton.setAttribute('aria-label', quad ? (dessus ? T.quad.descendre : T.quad.monter) : dessus ? T.descendre : T.monter);
  const d = bouton.querySelector('.mt-dessin');
  if (d && d.getAttribute('data-vehicule') !== id) { d.setAttribute('data-vehicule', id); d.innerHTML = dessin(id); }
  if (bouton.hidden) fermerChoix();
}

/** Le quad vient d'être réparé, un véhicule acheté, ou la sauvegarde change : le bouton se met à jour. */
export const repeindreTrottinette = (): void => peindre();
/** Monter sur le véhicule choisi, ou en descendre, sans toucher le bouton (le défi du skateur) : rend vrai s'il roule. */
export function poserSurVehicule(oui: boolean): boolean { dessus = monter?.(oui) ?? false; peindre(); return dessus; }

function fermerChoix() { choix?.remove(); choix = null; }

/** Le choix du véhicule (rester appuyé) : les véhicules utilisables ici, en ronds ; le véhicule pris est doré. */
function ouvrirChoix() {
  fermerChoix();
  if (!bouton) return;
  const lieu = LIEUX[lieuActuel], liste = vehiculesIci(lieu, garageActuel()), pris = vehiculeActuel(lieu);
  choix = document.createElement('div');
  choix.className = 'monde-garage' + (liste.length > 3 ? ' mg-grille' : '');
  choix.setAttribute('role', 'group');
  choix.setAttribute('aria-label', V.mots.choisir);
  choix.innerHTML = `<b class="mg-titre">${V.mots.choisir}</b>` + liste.map((id) => `<button type="button" class="mg-vehicule${id === pris ? ' mg-pris' : ''}" data-vehicule="${id}" aria-pressed="${id === pris}"><span class="mt-dessin">${dessin(id)}</span><span class="mg-nom">${(equipement(id)?.nom ?? id).split(' ')[0]}</span></button>`).join('');
  choix.addEventListener('pointerdown', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-vehicule]');
    e.stopPropagation();
    if (!b) return fermerChoix();
    const id = b.dataset.vehicule ?? '';
    retenir?.(id);
    if (dessus && monter) { monter(false); dessus = monter(true); } // il change de véhicule sans descendre à pied
    fermerChoix(); peindre();
  });
  bouton.parentElement?.append(choix);
  // Toucher ailleurs referme le choix.
  setTimeout(() => document.addEventListener('pointerdown', fermerChoix, { once: true }), 0);
}

/** Pose le bouton dans la couche du monde. `rouler` : la scène met le joueur sur son véhicule, ou l'en fait descendre,
 *  et rend ce qu'il en est. `choisir` : le joueur a choisi un véhicule (la page le garde dans la sauvegarde). */
export function poserBoutonTrottinette(parent: HTMLElement, rouler: (oui: boolean) => boolean, choisir: (id: string) => void = () => {}): HTMLButtonElement {
  monter = rouler; retenir = choisir;
  bouton = document.createElement('button');
  bouton.type = 'button';
  bouton.className = 'monde-trottinette';
  bouton.innerHTML = '<span class="mt-dessin"></span>';
  bouton.dataset.nom = T.nom;
  let debut = 0, minuteur = 0, long = false;
  bouton.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    debut = performance.now(); long = false;
    clearTimeout(minuteur);
    minuteur = window.setTimeout(() => { long = true; ouvrirChoix(); }, V.appuiLongMs);
  });
  const lacher = () => {
    clearTimeout(minuteur);
    if (!debut) return;
    const duree = performance.now() - debut; debut = 0;
    if (long || appuiVehicule(duree) === 'long') return; // le choix est ouvert : le lâcher ne monte pas
    dessus = rouler(basculerTrottinette(dessus, LIEUX[lieuActuel])); peindre();
  };
  bouton.addEventListener('pointerup', lacher);
  bouton.addEventListener('pointercancel', () => { clearTimeout(minuteur); debut = 0; });
  bouton.addEventListener('contextmenu', (e) => e.preventDefault()); // rester appuyé n'ouvre pas le menu du téléphone
  // Au clavier (Entrée, Espace) : un appui court.
  bouton.addEventListener('click', (e) => { if (e.detail === 0) { dessus = rouler(basculerTrottinette(dessus, LIEUX[lieuActuel])); peindre(); } });
  parent.append(bouton);
  peindre();
  return bouton;
}

/** Le lieu a changé : le bouton apparaît là où un véhicule roule, et le joueur repart à pied. */
export function majBoutonTrottinette(lieu: string) {
  lieuActuel = lieu; dessus = false;
  fermerChoix();
  peindre();
}
