// Le bilan de la séquence de mesure (lot F2.2b, 22/12/2026), sans affichage : pour chaque tranche de la grille de ChatGPT
// (src/moteur/tapis-libre-mesure.ts), les images (./mesure-images.ts) et le temps réel qu'elle a pris. La séquence dure 90 s
// de JEU (des pas fixes de 1/60 s, identiques à chaque passage) : si l'appareil peine, le jeu tourne au ralenti (le plafond de
// 0,1 s par image) et les 90 s de jeu prennent plus de 90 s réelles. Ce temps réel, tranche par tranche, dit où ça coince.
// Comme le compteur, rien ne quitte le téléphone : le texte se copie à la main depuis la Pause (Réglages › Diagnostic).
import { bilanImages, mesureNeuve, noterImage, type Calcul, type MesureImages } from './mesure-images';

/** Une tranche, telle que le moteur la décrit (seuls ces champs servent ici). */
export interface TrancheVue { nom: string; debutS: number; finS: number }

export interface SuiviTranches {
  /** Les images de chaque tranche. */
  mesures: MesureImages[];
  /** L'heure réelle (ms) où chaque tranche a commencé (null : pas encore atteinte). */
  debutsMs: (number | null)[];
  /** L'heure réelle (ms) de la fin de la séquence (null : pas finie). */
  finMs: number | null;
  /** La tranche en cours (-1 : avant la première). */
  courante: number;
}

export const suiviNeuf = (n: number): SuiviTranches => ({ mesures: Array.from({ length: n }, mesureNeuve), debutsMs: new Array<number | null>(n).fill(null), finMs: null, courante: -1 });

/** Le jeu vient d'entrer dans la tranche `i`, à l'heure réelle `quand` (ms). Une tranche ne commence qu'une fois. */
export function entrerTranche(s: SuiviTranches, i: number, quand: number): void {
  if (i === s.courante || i < 0 || i >= s.mesures.length) return;
  s.courante = i;
  if (s.debutsMs[i] === null) s.debutsMs[i] = quand;
}

/** Une image affichée pendant la tranche en cours (mêmes arguments que noterImage). Rien avant la première tranche ni après la fin. */
export function noterTranche(s: SuiviTranches, quand: number, ecartMs: number, calcul?: Calcul): void {
  if (s.courante < 0 || s.finMs !== null) return;
  noterImage(s.mesures[s.courante], quand, ecartMs, calcul);
}

/** La séquence est finie à l'heure réelle `quand` (ms). */
export function finirSuivi(s: SuiviTranches, quand: number): void { if (s.finMs === null) s.finMs = quand; }

/** Le temps réel (s) passé dans la tranche `i` : jusqu'au début de la suivante, ou jusqu'à la fin (null : pas encore connu). */
export function reelTranche(s: SuiviTranches, i: number): number | null {
  const debut = s.debutsMs[i];
  if (debut === null) return null;
  const fin = s.debutsMs.slice(i + 1).find((x): x is number => x !== null) ?? s.finMs;
  return fin === null ? null : (fin - debut) / 1000;
}

/** Le temps réel (s) de toute la séquence (null : pas finie ou pas commencée). */
export function reelTotal(s: SuiviTranches): number | null {
  const debut = s.debutsMs.find((x): x is number => x !== null);
  return debut === undefined || s.finMs === null ? null : (s.finMs - debut) / 1000;
}

const un = (x: number) => Math.round(x * 10) / 10;

/** Le texte du bilan, à coller sous le diagnostic : une ligne par tranche, puis une ligne clé=valeur facile à relire. */
export function texteTranches(tranches: readonly TrancheVue[], s: SuiviTranches, maintenant: number): string {
  const total = reelTotal(s), jeuS = tranches.length ? tranches[tranches.length - 1].finS - tranches[0].debutS : 0;
  const lignes = [total === null
    ? `Séquence de mesure (${jeuS} s de jeu) : pas finie`
    : `Séquence de mesure : ${jeuS} s de jeu en ${un(total)} s réelles (×${(total / jeuS).toFixed(2)})`];
  const cle: string[] = [];
  if (total !== null) cle.push(`seq_reel_s=${un(total)}`);
  tranches.forEach((t, i) => {
    const r = reelTranche(s, i), m = s.mesures[i];
    if (!m.n) { lignes.push(`${t.debutS}–${t.finS} s · ${t.nom} : aucune image`); return; }
    const b = bilanImages(m, maintenant);
    const med = `${b.medianePlafond ? 'au moins ' : ''}${b.medianeMs} ms`, p95 = `${b.p95Plafond ? 'au moins ' : ''}${b.p95Ms} ms`;
    lignes.push(`${t.debutS}–${t.finS} s · ${t.nom} : ${r === null ? '?' : un(r)} s réelles · ${b.ipsMoyen} i/s · médian ${med} · P95 ${p95} · pire ${b.pireMs} ms · retards ${b.partRetard[0]} %`);
    const k = `t${i + 1}`;
    cle.push(`${k}_reel_s=${r === null ? '?' : un(r)}`, `${k}_ips=${b.ipsMoyen}`, `${k}_med_ms=${b.medianePlafond ? '>=' : ''}${b.medianeMs}`, `${k}_pire_ms=${b.pireMs}`);
  });
  lignes.push(cle.join(' '));
  return lignes.join('\n');
}
