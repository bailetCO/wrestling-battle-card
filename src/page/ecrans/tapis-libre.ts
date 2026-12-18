// Le Tapis Libre dans le jeu (combats 3D, lot 5 ; Corentin, 17/12/2026) : lancé par son stand du Nexus, en lutte libre ou en Folkstyle,
// contre l'ordinateur, ouvert à tous (Corentin, 17/12/2026). L'écran et sa logique sont ceux de la maquette (src/page/tapis-libre/) ; le monde s'efface derrière, comme pour un duel,
// et « Retour » ramène devant le stand. Sans gain pour l'instant.
import type { Mode } from '../../moteur/tapis-libre';
import type { TapisLance } from '../../monde/scene-tapis-libre';
import { GABARIT_TAPIS } from '../tapis-libre/gabarit';
import { demarrerTapisLibre } from '../tapis-libre/jeu';
import '../tapis-libre/tapis-libre.css';
import { S, app } from './commun';
import { ecranMonde, majAffichageMonde } from './monde';

interface Module3D { lancerTapisLibre: (c: HTMLElement, o?: { adversaire?: string }) => TapisLance }
// Le module 3D du monde (monde.js), comme pour le duel : le fichier source en développement et dans l'aperçu.
function charger(): Promise<Module3D> {
  if (import.meta.env.DEV || (typeof __CANAL__ !== 'undefined' && __CANAL__ === 'apercu')) return import('../../monde/scene') as Promise<Module3D>;
  return import(/* @vite-ignore */ new URL('./monde.js', document.baseURI).href) as Promise<Module3D>;
}

let enCours: { arreter: () => void } | null = null;

/** Un adversaire choisi (un coach du Nexus) : son modèle 3D, son nom, son niveau, et ce que la fin du combat lui fait dire. */
export interface AdversaireTapis { modele: string; nom: string; niveau: number; fin: (gagne: boolean) => string }

/** Ouvre le Tapis Libre par-dessus le monde (`mode` : les règles proposées d'abord ; `contre` : un adversaire choisi). */
export function ouvrirTapisLibre(mode: Mode = 'libre', contre?: AdversaireTapis): void {
  enCours?.arreter();
  S.tapisLigne = true; // le monde s'efface, comme pour un combat (ecrans/monde.ts)
  majAffichageMonde();
  document.documentElement.classList.add('tl-ouvert'); // on joue à l'horizontale : pas de « Remets ton téléphone droit » (tapis-libre.css)
  app.innerHTML = GABARIT_TAPIS.replace('<main class="tl"', '<main class="tl tl-jeu"');
  const page = app.querySelector<HTMLElement>('main.tl')!;
  let jeu: { arreter: () => void } | null = null, ferme = false;
  const sortir = () => {
    if (ferme) return; ferme = true;
    jeu?.arreter(); enCours = null; S.tapisLigne = false; document.documentElement.classList.remove('tl-ouvert'); window.removeEventListener('hashchange', sortir);
    if (app.querySelector('main.tl')) app.innerHTML = '';
    majAffichageMonde();
  };
  // Le retour : le monde est resté derrière ; on le rouvre s'il le faut.
  const rentrer = () => { sortir(); if (location.hash === '#monde') ecranMonde(); else location.hash = '#monde'; };
  enCours = { arreter: sortir };
  window.addEventListener('hashchange', sortir);
  void charger().then((m) => {
    if (ferme) return;
    jeu = demarrerTapisLibre(page, { scene: (c) => m.lancerTapisLibre(c, contre ? { adversaire: contre.modele } : {}), mode, quitter: rentrer,
      ...(contre ? { nom: contre.nom, niveau: contre.niveau, fin: contre.fin } : {}) });
  }, () => rentrer());
}
