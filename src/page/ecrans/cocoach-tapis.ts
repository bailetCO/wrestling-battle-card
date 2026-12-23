// Cocoach au bunker sur le Tapis Libre (D1, étape 1 ; Corentin, QCM du 22/12/2026 : 1 a, 2 a, 4 a ; plan :
// docs/monde-ouvert/plan-d1-tapis-libre.md). L'épreuve (mission 19) et le combat de champion (mission 20) de Saint-Barth se jouent
// sur le tapis, en lutte libre, au lieu du combat BD : mon lutteur (sa tenue du casier) contre Cocoach.
// - Sa force est imposée par la mission (REGLES.combat3d.tapisLibre.monde.cocoach) : ni le choix des règles ni celui du niveau.
// - Le socle commun des combats du monde sur le tapis (avantage de Mon lutteur, modèle 3D, revanche, gains communs) :
//   ./monde-tapis.ts (étape 2, nuit du 23/12/2026) ; ses gains propres : finCocoachTapis.
// - Les gains ne changent pas : ceux de son combat BD (src/page/ecrans/fin.ts, branche « cocoachBunker »). Ni pièces ni
//   expérience de Mon lutteur, comme avant. Perdu : « Revanche » ou ✕. Gagné : pas de revanche. Quitter ne compte pas.
import { COCOACH_RIVAL, REGLES } from '../../moteur';
import { reglageCocoachTapis } from '../../moteur/tapis-monde';
import { finCocoachTapis, ouvrirCombatMondeTapis } from './monde-tapis';

/** « Combattre Cocoach » (ou « Le combat de champion ») au bunker : le Tapis Libre, en lutte libre, par-dessus le monde. */
export function ouvrirCocoachTapis(grade: number): void {
  const r = reglageCocoachTapis(grade);
  ouvrirCombatMondeTapis({ combat: 'cocoach', perso: 'bunker-coco', nom: COCOACH_RIVAL.nom, niveau: r.niveau, sortie: REGLES.combat3d.tapisLibre.monde.cocoach.sortie, fin: (f) => finCocoachTapis(grade, f) });
}
