// Le petit hologramme de JARVIS devant un endroit fermé (Corentin, 10/12/2026). Il apparaît à côté de l'obstacle
// (un gardien de pont, le rocher du bunker…) avec une bulle qui dit POURQUOI c'est fermé et QUOI faire pour l'ouvrir.
// La bulle se referme d'un toucher, ou seule après REGLES.monde.fermes.dureeMs. Les textes et les règles :
// src/moteur/ferme.ts. La scène 3D (scene.ts, `holo`) le garde à côté de l'obstacle quand la caméra bouge ; sur une
// fenêtre qui couvre le monde (la Carte), il est posé en bas de l'écran (`fixe`),
// par-dessus tout (le bouton rond de JARVIS compris), le temps de sa bulle.
// Son style est posé ici, avec lui (pas dans style.css) : tout l'hologramme tient dans ce fichier.
import { REGLES } from '../../moteur/config';
import type { Ferme } from '../../moteur/ferme';

const F = REGLES.monde.fermes;
const STYLE = `
.monde-holo { position: absolute; left: 0; top: 0; z-index: 6; display: flex; align-items: flex-end; gap: 6px; margin: 0; padding: 0; border: 0; background: none;
  color: #eaf6ff; font: inherit; text-align: left; cursor: pointer; pointer-events: auto; -webkit-tap-highlight-color: transparent; will-change: transform; }
.monde-holo.gauche { flex-direction: row-reverse; }
.monde-holo.fixe { position: fixed; left: 50%; top: auto; bottom: calc(108px + env(safe-area-inset-bottom, 0px)); transform: translateX(-50%); z-index: 950; }
.monde-holo.fixe .mh-bulle { background: #081a34; }
.monde-holo .mh-jarvis { position: relative; flex: none; width: 54px; animation: mh-apparait .45s ease-out both, mh-clignote 2.6s ease-in-out .45s infinite; transform-origin: 50% 100%; }
.monde-holo .mh-jarvis img { display: block; width: 100%; height: auto; opacity: .9; filter: drop-shadow(0 0 7px rgba(110, 215, 255, .95)) brightness(1.12) saturate(1.15); }
.monde-holo .mh-jarvis::before { content: ''; position: absolute; inset: 0; pointer-events: none; mix-blend-mode: screen; opacity: .5;
  background: repeating-linear-gradient(to bottom, rgba(150, 230, 255, .0) 0 3px, rgba(150, 230, 255, .28) 3px 4px); animation: mh-lignes 1.2s linear infinite; }
.monde-holo .mh-jarvis::after { content: ''; position: absolute; left: 50%; bottom: -5px; width: 46px; height: 12px; transform: translateX(-50%); border-radius: 50%;
  background: radial-gradient(closest-side, rgba(120, 220, 255, .85), rgba(120, 220, 255, 0)); }
.monde-holo .mh-bulle { position: relative; display: block; width: min(236px, calc(100vw - 96px)); margin-bottom: 34px; padding: 9px 12px 10px; border-radius: 14px;
  background: rgba(8, 26, 52, .93); border: 1.5px solid rgba(120, 220, 255, .9); box-shadow: 0 0 14px rgba(90, 200, 255, .45), 0 4px 14px rgba(0, 0, 0, .35);
  font-size: 13.5px; line-height: 1.32; animation: mh-bulle .3s ease-out .15s both; }
.monde-holo .mh-bulle b { display: block; margin-bottom: 3px; font-size: 11px; letter-spacing: .08em; color: #7fdcff; }
.monde-holo .mh-pourquoi { display: block; }
.monde-holo .mh-quoi { display: block; margin-top: 5px; color: #ffe7a6; font-weight: 600; }
.monde-holo .mh-fermer { display: block; margin-top: 5px; font-size: 11px; color: rgba(190, 225, 255, .75); text-align: right; }
@keyframes mh-apparait { from { opacity: 0; transform: scaleY(.05) scaleX(1.4); } 60% { opacity: 1; transform: scaleY(1.06) scaleX(.96); } to { opacity: 1; transform: none; } }
@keyframes mh-clignote { 0%, 100% { opacity: 1; } 46% { opacity: .86; } 50% { opacity: .62; } 54% { opacity: .95; } 78% { opacity: .9; } }
@keyframes mh-lignes { from { background-position-y: 0; } to { background-position-y: 8px; } }
@keyframes mh-bulle { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .monde-holo .mh-jarvis, .monde-holo .mh-jarvis::before, .monde-holo .mh-bulle { animation: none; } }
`;

/** La scène tient l'hologramme à côté de l'élément `pres` (ou du joueur) ; null : elle l'oublie. */
export type SuivreHolo = (e: HTMLElement | null, pres?: string | null) => void;

let holo: HTMLElement | null = null, minuterie = 0, suivi: SuivreHolo | null = null;

/** Referme la bulle de JARVIS (si elle est ouverte). */
export function oterHolo(): void {
  if (!holo) return;
  clearTimeout(minuterie);
  suivi?.(null);
  holo.remove();
  holo = null; suivi = null;
}

/** L'hologramme est-il affiché ? */
export const holoOuvert = (): boolean => !!holo;

/**
 * JARVIS apparaît et dit pourquoi c'est fermé et quoi faire. `images` : le dossier des images du jeu.
 * `fixe` : la fenêtre par-dessus laquelle le poser, en bas de l'écran (sinon la scène le tient à côté de l'obstacle, `suivre`).
 */
export function montrerHolo(f: Ferme, images: string, suivre: SuivreHolo | null, fixe: HTMLElement | null = null): void {
  oterHolo();
  if (!document.getElementById('monde-holo-style')) {
    const s = document.createElement('style');
    s.id = 'monde-holo-style'; s.textContent = STYLE;
    document.head.append(s);
  }
  const e = document.createElement('button');
  e.type = 'button';
  e.className = `monde-holo${fixe ? ' fixe' : ''}`;
  e.dataset.cas = f.cas;
  e.setAttribute('aria-label', `JARVIS : ${f.pourquoi} ${f.quoi} Toucher pour fermer.`);
  const jarvis = document.createElement('span'), image = document.createElement('img'), bulle = document.createElement('span');
  jarvis.className = 'mh-jarvis';
  image.src = `${images}personnages/jarvis/pose-${F.pose}.webp`; image.alt = ''; image.width = 54; image.height = 150;
  image.addEventListener('error', () => { jarvis.hidden = true; }); // image absente : la bulle seule
  jarvis.append(image);
  bulle.className = 'mh-bulle';
  for (const [classe, texte, balise] of [['', 'JARVIS', 'b'], ['mh-pourquoi', f.pourquoi, 'span'], ['mh-quoi', f.quoi, 'span'], ['mh-fermer', 'Touche pour fermer', 'span']] as const) {
    const l = document.createElement(balise);
    if (classe) l.className = classe;
    l.textContent = texte;
    bulle.append(l);
  }
  e.append(jarvis, bulle);
  e.addEventListener('click', oterHolo);
  holo = e;
  if (fixe) document.body.append(e); else { suivi = suivre; suivre?.(e, f.pres ?? null); }
  minuterie = window.setTimeout(oterHolo, F.dureeMs);
}
