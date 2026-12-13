// Le chef d'orchestre du son (lot son de l'audit premium du 13/12/2026). Il regarde l'écran régulièrement
// (REGLES.son.veilleMs) et règle les pistes en boucle :
// - 12A, le bruit du monde : dans le monde ouvert, le fond du lieu où se trouve le joueur (src/moteur/ambiance-sonore.ts),
//   la nuit plus calme ; il s'éteint en fondu quand on quitte le monde (combat, autre écran) et se croise avec le
//   suivant quand on change de lieu.
// Rien ne joue avant le premier toucher (règle des iPhone) ; le jeu en arrière-plan, tout se tait (src/page/son.ts).

import { LIEUX } from '../monde/lieux';
import { fondDuLieu } from '../moteur/ambiance-sonore';
import { REGLES } from '../moteur/config';
import { quandDebloque, reglages, reglerCanal } from './son';

let demarre = false;

/** `lieu` : le lieu du monde ouvert où se trouve le joueur (null tant que le monde ne l'a pas dit). */
export function demarrerOrchestre(lieu: () => string | null) {
  if (demarre || typeof document === 'undefined') return;
  demarre = true;
  const accorder = () => {
    if (document.hidden) return;
    const r = reglages();
    const volume = r.son ? r.volume : 0;
    const dansMonde = document.body.classList.contains('dans-monde');
    const nuit = document.querySelector<HTMLElement>('.monde-ciel')?.dataset.creneau === 'nuit';
    reglerCanal('fond', dansMonde ? fondDuLieu(lieu(), LIEUX, nuit, volume) : null);
  };
  quandDebloque(() => { accorder(); setInterval(accorder, REGLES.son.veilleMs); });
}
