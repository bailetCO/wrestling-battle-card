// Recadreur (1er/12/2026) : la photo glisse derrière un cadre fixe au format de la carte (3:2) et peut être
// agrandie. Servait au joueur avant l'envoi ; depuis le 02/12/2026, sert à l'administrateur pour cadrer
// l'image stylisée qu'il dépose (tableau de bord).

import { REGLES } from '../../moteur';
import { ZOOM_MAX, borner, echelle, placementDepart, rectSource, type Placement } from '../photos';
import { fermerFenetre, ouvrirFenetre } from './combat';

export type Zone = { x: number; y: number; l: number; h: number };

// Recadrage à la main (1er/12/2026, demande de Corentin) : la photo glisse derrière un cadre fixe au
// format de la carte ; ce qui dépasse est assombri (ne sera pas gardé) ; une réglette l'agrandit.
export function recadrer(fichier: File, valider: (zone: Zone) => void, erreur: (message: string) => void, titre = 'Place ta photo', texte = 'Fais glisser ta photo pour la placer dans le cadre. Ce qui est en dehors ne sera pas gardé.') {
  const url = URL.createObjectURL(fichier);
  const f = ouvrirFenetre(`
    <h2>${titre}</h2>
    <p class="note">${texte}</p>
    <div class="recadreur"><img class="rc-img" alt="Ta photo" draggable="false"><div class="rc-cadre" aria-hidden="true"></div></div>
    <label class="rc-zoom">Agrandir <input type="range" min="1" max="${ZOOM_MAX}" step="0.01" value="1" data-zoom></label>
    <div class="fin-boutons"><button class="principal" data-valider-cadre disabled>Valider le cadrage</button><button class="lien" data-annuler-cadre>Annuler</button></div>`);
  const boite = f.querySelector<HTMLElement>('.recadreur')!;
  const img = f.querySelector<HTMLImageElement>('.rc-img')!;
  const cadre = f.querySelector<HTMLElement>('.rc-cadre')!;
  const zoom = f.querySelector<HTMLInputElement>('[data-zoom]')!;
  let p: Placement = { zoom: 1, ox: 0, oy: 0 };
  const mesures = () => {
    const L = boite.clientWidth, cadreL = Math.round(L * 0.86), cadreH = Math.round(cadreL * REGLES.photos.hauteur / REGLES.photos.largeur);
    return { L, H: boite.clientHeight, cadreL, cadreH, fx: Math.round((L - cadreL) / 2), fy: Math.round((boite.clientHeight - cadreH) / 2) };
  };
  const dessiner = () => {
    const m = mesures();
    p = borner(img.naturalWidth, img.naturalHeight, m.cadreL, m.cadreH, p);
    const e = echelle(img.naturalWidth, img.naturalHeight, m.cadreL, m.cadreH, p.zoom);
    Object.assign(cadre.style, { left: `${m.fx}px`, top: `${m.fy}px`, width: `${m.cadreL}px`, height: `${m.cadreH}px` });
    Object.assign(img.style, { left: `${m.fx + p.ox}px`, top: `${m.fy + p.oy}px`, width: `${img.naturalWidth * e}px`, height: `${img.naturalHeight * e}px` });
  };
  img.addEventListener('load', () => {
    const m = mesures();
    p = placementDepart(img.naturalWidth, img.naturalHeight, m.cadreL, m.cadreH);
    dessiner();
    f.querySelector<HTMLButtonElement>('[data-valider-cadre]')!.disabled = false;
  });
  img.addEventListener('error', () => { fermer(); erreur('Cette image n\'a pas pu être lue. Essaie une image en JPEG ou PNG.'); });
  img.src = url;
  // Glisser au doigt ou à la souris.
  let depart: { x: number; y: number; ox: number; oy: number } | null = null;
  boite.addEventListener('pointerdown', (ev) => { depart = { x: ev.clientX, y: ev.clientY, ox: p.ox, oy: p.oy }; boite.setPointerCapture(ev.pointerId); ev.preventDefault(); });
  boite.addEventListener('pointermove', (ev) => { if (!depart) return; p = { ...p, ox: depart.ox + ev.clientX - depart.x, oy: depart.oy + ev.clientY - depart.y }; dessiner(); });
  const lacher = () => { depart = null; };
  boite.addEventListener('pointerup', lacher);
  boite.addEventListener('pointercancel', lacher);
  // Agrandir en gardant le centre du cadre au même endroit de la photo.
  zoom.addEventListener('input', () => {
    const m = mesures();
    const avant = echelle(img.naturalWidth, img.naturalHeight, m.cadreL, m.cadreH, p.zoom);
    const z = Number(zoom.value);
    const apres = echelle(img.naturalWidth, img.naturalHeight, m.cadreL, m.cadreH, z);
    const cx = (m.cadreL / 2 - p.ox) / avant, cy = (m.cadreH / 2 - p.oy) / avant;
    p = { zoom: z, ox: m.cadreL / 2 - cx * apres, oy: m.cadreH / 2 - cy * apres };
    dessiner();
  });
  const fermer = () => { URL.revokeObjectURL(url); fermerFenetre(); };
  f.querySelector('[data-annuler-cadre]')!.addEventListener('click', fermer);
  f.querySelector('[data-valider-cadre]')!.addEventListener('click', () => {
    const m = mesures();
    const zone = rectSource(img.naturalWidth, img.naturalHeight, m.cadreL, m.cadreH, p);
    fermer();
    valider(zone);
  });
}

