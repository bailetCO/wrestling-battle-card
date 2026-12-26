// Les vignettes des tenues de nation : le portrait de sport du joueur, repeint comme son modèle 3D (src/moteur/tenues-nation.ts), sur
// les couleurs de la nation avec son petit drapeau. Un portrait n'est repeint qu'une fois.
import { imageJoueur, repeindre, type Skin } from '../moteur';
import { REGLES } from '../moteur/config';
import type { Nation } from '../moteur/types';
import { COULEURS_NATION, drapeauSVG } from './portrait';

const COTE = 192; // la vignette fait 104 px de large, deux fois plus sur un écran fin
const IMG = import.meta.env?.BASE_URL ?? './';
const faites = new Map<string, HTMLCanvasElement>();

export function vignetteNation(s: Skin, avatar: 'lutteur' | 'lutteuse'): string {
  const c = COULEURS_NATION[s.nation as Nation];
  return `<span class="pt-ml-nation" style="--n1:${c.fond};--n2:${c.fond2}"><canvas width="${COTE}" height="${COTE}" data-portrait-nation="${avatar}:${s.nation}" aria-hidden="true"></canvas>${drapeauSVG(s.nation as Nation)}</span>`;
}

/** Dessine les portraits des vignettes de cette page (à appeler après l'avoir affichée). */
export function dessinerVignettesNation(racine: ParentNode): void {
  const toiles = [...racine.querySelectorAll<HTMLCanvasElement>('[data-portrait-nation]')];
  for (const avatar of new Set(toiles.map((t) => t.dataset.portraitNation!.split(':')[0]))) {
    const image = new Image();
    image.onload = () => toiles.forEach((toile) => {
      const cle = toile.dataset.portraitNation!, [a, nation] = cle.split(':');
      if (a !== avatar) return;
      let faite = faites.get(cle);
      if (!faite) {
        faite = document.createElement('canvas'); faite.width = faite.height = COTE;
        const t = faite.getContext('2d', { willReadFrequently: true })!;
        t.drawImage(image, 0, 0, COTE, COTE);
        const p = t.getImageData(0, 0, COTE, COTE);
        repeindre(p.data, COTE, 'portrait', nation);
        t.putImageData(p, 0, 0);
        faites.set(cle, faite);
      }
      toile.getContext('2d')!.drawImage(faite, 0, 0);
    });
    image.src = `${IMG}${imageJoueur(avatar, REGLES.skins.nations.tenue as 'sport')}`;
  }
}
