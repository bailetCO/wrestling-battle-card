// Le diagnostic de la Pause, côté page (lot F2.1d, 22/12/2026) : ce que le combat ne sait pas (la version du jeu, sa
// construction, son canal, l'appareil) et l'interrupteur du compteur. Le combat (src/page/tapis-libre/jeu.ts) fournit le reste
// (images, prises, calculs de secours) ; la Pause (src/page/pause.ts) l'affiche et le copie.
import { VERSION } from './nouveautes';
import { BUILD } from './mise-a-jour';
import { CANAL } from './canal';
import { appareilCourt, interrupteurAllume, reglerCompteur } from './perf-admin';
import type { DiagnosticPause } from './pause';
import type { InfosDiagnostic } from './mesure-images';

export type BaseDiagnostic = Pick<InfosDiagnostic, 'version' | 'build' | 'canal' | 'appareil'>;

export const baseDiagnostic = (): BaseDiagnostic => ({
  version: VERSION, build: BUILD, canal: CANAL, appareil: appareilCourt(typeof navigator === 'undefined' ? '' : navigator.userAgent),
});

/** La page « Diagnostic » de la Pause pour ce combat, ou rien (porte fermée : le combat n'en fournit pas). */
export function diagnosticPause(d?: { texte: (base: BaseDiagnostic) => string; mesurer?: () => void }): DiagnosticPause | undefined {
  if (!d) return undefined;
  return { texte: () => d.texte(baseDiagnostic()), allume: interrupteurAllume, regler: reglerCompteur, ...(d.mesurer ? { mesurer: d.mesurer } : {}) };
}
