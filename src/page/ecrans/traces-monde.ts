// Les dialogues des missions de Saint-Barth (« Sur les traces de Cocoach », règles : src/moteur/traces.ts) : les
// bulles arrivent une à une, comme les scènes de la montre (mêmes styles : .scene-dialogue). Une mission peut montrer
// une image au-dessus des bulles (la vidéo du dernier entraînement de Cocoach, mission 14).
import { REGLES, type Replique } from '../../moteur';
import { LIEUX } from '../../monde/lieux';
import { portraitPersonnage } from '../portrait';
import { jouer } from '../son';
import { echap } from './commun';

const IMG = import.meta.env?.BASE_URL ?? './';
/** Les images des dialogues. La vidéo de Cocoach : en attendant son illustration (lot histoire-sbh.json, Corentin),
 * le fond « Entraînement » ; le carnet WATW que Cocoach confie (mission 20) : le fond « Histoire » (deux des 17
 * illustrations des sections, src/page/fonds.ts). */
const IMAGES: Record<string, string> = { 'video-cocoach': `${IMG}ui/fonds/entrainement.webp`, 'carnet-watw': `${IMG}ui/fonds/histoire.webp` };

const NOMS = new Map(Object.values(LIEUX).flatMap((l) => l.objets.map((o) => [o.id, o.nom.split(',')[0].trim()] as const)));
// Coco, dans le bunker, se présente sous son nom de lutteur : Cocoach (missions 19 et 20).
NOMS.set(REGLES.corentin.bunker.coco, 'Cocoach');
const nomDe = (qui: string): string => (qui === 'darius' ? 'Darius' : qui === 'ludo' ? REGLES.brocanteur.nom.split(',')[0] : NOMS.get(qui) ?? qui);

/**
 * Joue un dialogue de mission. `visage` : l'image du visage d'un élément du monde (null : pas de portrait).
 * `fin` : appelé à la fermeture (dernière bulle ou « Passer »).
 */
export function jouerDialogueTraces(dialogue: readonly Replique[], visage: (qui: string) => string | null, fin: () => void, image?: string): void {
  if (!dialogue.length) { fin(); return; }
  document.querySelector('.scene-dialogue')?.remove();
  const voile = document.createElement('div');
  voile.className = 'scene-dialogue scene-montre scene-traces';
  voile.setAttribute('role', 'dialog');
  voile.setAttribute('aria-modal', 'true');
  voile.setAttribute('aria-label', `Mission : ${nomDe(dialogue[0].qui)}`);
  document.body.append(voile);
  const portrait = (qui: string) => {
    if (qui === 'darius') return portraitPersonnage('darius');
    const v = visage(qui);
    return v ? `<img class="portrait-img" src="${echap(v)}" alt="">` : `<span class="tr-initiale" aria-hidden="true">${echap(nomDe(qui).charAt(0))}</span>`;
  };
  const src = image ? IMAGES[image] : undefined;
  let n = 1;
  const fermer = () => { voile.remove(); fin(); };
  const rendre = () => {
    const finie = n >= dialogue.length;
    voile.innerHTML = `<div class="scene-cadre">
      ${src ? `<img class="tr-image" src="${echap(src)}" alt="">` : ''}
      <div class="scene-bulles">${dialogue.slice(0, n).map((b, i) => `
        <div class="replique ${b.qui === 'darius' ? 'r-darius' : 'r-autre'} ${i === n - 1 ? 'nouvelle' : ''}">
          <div class="replique-portrait">${portrait(b.qui)}</div>
          <div class="replique-bulle"><b>${echap(nomDe(b.qui))}</b><p>${echap(b.texte)}</p></div>
        </div>`).join('')}</div>
      <div class="scene-boutons">
        <button type="button" class="lien" data-passer ${finie ? 'hidden' : ''}>Passer</button>
        <button type="button" class="principal" data-suite>${finie ? 'Continuer' : 'Suite'}</button>
      </div></div>`;
    voile.querySelector('.scene-bulles')!.scrollTop = 1e6;
    voile.querySelector<HTMLButtonElement>('[data-suite]')!.focus();
    voile.querySelector('[data-suite]')!.addEventListener('click', () => { if (finie) fermer(); else { n++; jouer('pop'); rendre(); } });
    voile.querySelector('[data-passer]')!.addEventListener('click', fermer);
  };
  rendre();
}
