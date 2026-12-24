// Le chef d'orchestre du son (lot son de l'audit premium du 13/12/2026). Il regarde l'écran régulièrement
// (REGLES.son.veilleMs) et règle les pistes en boucle (règles : src/moteur/ambiance-sonore.ts) :
// - 12A, le bruit du monde : dans le monde ouvert, le fond du lieu où se trouve le joueur, la nuit plus calme ; il
//   s'éteint en fondu quand on quitte le monde (combat, autre écran) et se croise avec le suivant quand on change de lieu.
// - 12B, la musique : le thème du combat pendant un combat, rien sur l'écran de fin (la fanfare de victoire y joue,
//   src/page/son.ts, sonFin), le thème du monde partout ailleurs (monde ouvert, Hall, menus). Réglage « Musique ».
//   Pendant un Tapis Libre, la musique du combat monte avec le combat (src/page/musique-combat.ts).
// Rien ne joue avant le premier toucher (règle des iPhone) ; le jeu en arrière-plan, tout se tait (src/page/son.ts).

import { LIEUX } from '../monde/lieux';
import { fondDuLieu, musiqueVoulue, pisteMusique, type EcranSonore } from '../moteur/ambiance-sonore';
import { REGLES } from '../moteur/config';
import { tensionMusique } from './musique-combat';
import { chargerSon, prechargerBoucle, quandDebloque, reglages, reglerCanal } from './son';

// Les écrans de combat (combat de cartes, arbitre, combat BD, combat sur le tapis, Tapis Libre pendant un combat) et l'écran de fin.
const COMBAT = '.combat, .moment-arbitre, .combat-bd, .combat-tapis, .tl.tl-combat';
function ecranSonore(): EcranSonore {
  const m = document.querySelector('#app > main');
  return { combat: !!m?.matches(COMBAT), fin: !!m?.matches('.fin') };
}

let demarre = false;

/** `lieu` : le lieu du monde ouvert où se trouve le joueur (null tant que le monde ne l'a pas dit). */
export function demarrerOrchestre(lieu: () => string | null) {
  if (demarre || typeof document === 'undefined') return;
  demarre = true;
  let precharge = false;
  const accorder = () => {
    if (document.hidden) return;
    const r = reglages();
    const volume = r.son ? r.volume : 0;
    const dansMonde = document.body.classList.contains('dans-monde');
    const nuit = document.querySelector<HTMLElement>('.monde-ciel')?.dataset.creneau === 'nuit';
    reglerCanal('fond', dansMonde ? fondDuLieu(lieu(), LIEUX, nuit, volume) : null);
    const musique = musiqueVoulue(ecranSonore());
    reglerCanal('musique', pisteMusique(musique, r.musique ? volume : 0, tensionMusique()));
    // Pendant le thème du monde, la musique du combat et la fanfare se téléchargent (prêtes pour le prochain combat).
    if (!precharge && musique === 'monde' && r.musique && volume > 0) {
      precharge = true;
      setTimeout(() => { prechargerBoucle('musique-combat'); void chargerSon('musique-victoire'); }, REGLES.son.musique.prechargerApresMs);
    }
  };
  quandDebloque(() => { accorder(); setInterval(accorder, REGLES.son.veilleMs); });
}
