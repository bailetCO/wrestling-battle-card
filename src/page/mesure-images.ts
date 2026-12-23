// Les statistiques d'images du compteur de l'administrateur (lot F2.1a, 22/12/2026 ; revu après la relecture du même jour),
// sans affichage. On lui donne l'écart entre deux images (en ms, AVANT le plafond de 0,1 s du jeu) et, si on l'a, le temps
// de calcul de l'image découpé en trois (règles, 3D, écran). Il en tire les images par seconde, le temps par image (moyen,
// médian, P95, pire), la part des images en retard (en images d'écran manquées), le temps perdu au ralenti et la fréquence
// de l'écran. Il vit côté page seulement : en ligne, la page et le moteur 3D (monde.js) ont chacun leur copie des modules
// partagés, un compteur rangé dans un module commun existerait en double sans le dire.
// Aucune donnée ne quitte le téléphone : rien dans la sauvegarde, rien dans les statistiques envoyées au serveur.
// Points de justesse (relecture du 22/12/2026) :
// - les retards se comptent entre deux multiples de la période d'écran (1,5 et 2,5 périodes), jamais pile dessus ;
// - la fréquence de l'écran vient des images les plus rapides (5e centile), pas de la médiane : un jeu à 5 i/s sur un écran
//   à 60 Hz n'est pas annoncé « écran 30 Hz » ; elle reste inconnue (null) quand aucune image ne suit l'écran ;
// - médiane et P95 rendent le milieu de leur case d'1 ms (Safari arrondit l'horloge à la milliseconde) ; au-delà de
//   l'histogramme, le bilan dit « au moins » (plafond) au lieu d'un faux chiffre.
import { REGLES } from '../moteur/config';

const D = REGLES.combat3d.diagnostic;

export interface Calcul { regles: number; scene: number; ecran: number }

export interface MesureImages {
  n: number;
  sommeMs: number;
  pireMs: number;
  /** Temps réel non joué : au-dessus du plafond, le jeu solo avance de 0,1 s seulement (le combat tourne au ralenti). */
  perduMs: number;
  /** Cases d'1 ms : la case i va de i à i+1 ms ; la dernière reçoit tout ce qui dépasse. */
  histo: number[];
  /** Les horodatages des dernières images (pour les images par seconde instantanées). */
  recentes: number[];
  /** Le temps de calcul cumulé par partie, et le nombre d'images où on l'a eu. */
  calcul: Calcul & { n: number };
  /** La prochaine image ne compte pas (reprise après une pause, un onglet caché : l'écart n'a pas de sens). */
  ignorerProchaine: boolean;
}

export const mesureNeuve = (): MesureImages => ({
  n: 0, sommeMs: 0, pireMs: 0, perduMs: 0, histo: new Array(D.histogrammeMs + 1).fill(0),
  recentes: [], calcul: { regles: 0, scene: 0, ecran: 0, n: 0 }, ignorerProchaine: false,
});

/** L'image de `t` est-elle dans la dernière fenêtre avant `maintenant` ? (Un centième de ms de marge : l'image pile au bord
 *  d'une seconde à 60 i/s, calculée en virgule flottante, ne doit pas compter tantôt dedans, tantôt dehors.) */
const dansFenetre = (t: number, maintenant: number) => t > maintenant - D.fenetreInstantMs + 0.01;

/** Après une pause, un onglet caché, un nouveau combat : la prochaine image ne compte pas. */
export function oublierProchaine(m: MesureImages): void { m.ignorerProchaine = true; }

/** Une image affichée à `quand` (ms), `ecartMs` après la précédente. `ralenti` : compter le temps perdu au-delà du plafond
 *  (vrai en solo ; faux à deux, où le jeu ne suit pas ce plafond). */
export function noterImage(m: MesureImages, quand: number, ecartMs: number, calcul?: Calcul, ralenti = true): void {
  if (m.ignorerProchaine) { m.ignorerProchaine = false; return; }
  if (!(ecartMs > 0) || !Number.isFinite(ecartMs)) return;
  m.n++; m.sommeMs += ecartMs; m.pireMs = Math.max(m.pireMs, ecartMs);
  if (ralenti && ecartMs > D.plafondMs) m.perduMs += ecartMs - D.plafondMs;
  m.histo[Math.min(D.histogrammeMs, Math.floor(ecartMs))]++;
  m.recentes.push(quand);
  while (m.recentes.length && !dansFenetre(m.recentes[0], quand)) m.recentes.shift();
  if (calcul) { m.calcul.regles += calcul.regles; m.calcul.scene += calcul.scene; m.calcul.ecran += calcul.ecran; m.calcul.n++; }
}

/** La valeur (ms) sous laquelle tombe la part `q` des images (0,05 ; 0,5 : médiane ; 0,95 : P95) : le milieu de sa case
 *  d'1 ms ; `plafond` si elle tombe dans la dernière case (alors c'est « au moins » histogrammeMs). */
function quantile(m: MesureImages, q: number): { ms: number; plafond: boolean } {
  if (!m.n) return { ms: 0, plafond: false };
  const cible = Math.max(1, Math.ceil(q * m.n));
  let cumul = 0;
  for (let i = 0; i < m.histo.length; i++) {
    cumul += m.histo[i];
    if (cumul >= cible) return i === D.histogrammeMs ? { ms: D.histogrammeMs, plafond: true } : { ms: i + 0.5, plafond: false };
  }
  return { ms: D.histogrammeMs, plafond: true };
}

/** La fréquence d'écran (Hz) la plus proche de la période `ms`, si elle en est assez proche ; sinon null (inconnue). */
function frequenceDe(ms: number): number | null {
  if (!(ms > 0)) return null;
  const f = D.frequencesHz.reduce((a, x) => (Math.abs(1000 / x - ms) < Math.abs(1000 / a - ms) ? x : a), D.frequencesHz[0] as number);
  return Math.abs(ms - 1000 / f) <= D.toleranceEcran * (1000 / f) ? f : null;
}

export interface BilanImages {
  images: number;
  ipsInstant: number;
  ipsMoyen: number;
  moyenneMs: number;
  medianeMs: number;
  /** Vrai si la médiane dépasse l'histogramme : medianeMs veut dire « au moins ». */
  medianePlafond: boolean;
  p95Ms: number;
  /** Vrai si le P95 dépasse l'histogramme : p95Ms veut dire « au moins ». */
  p95Plafond: boolean;
  pireMs: number;
  /** Part des images en retard d'au moins 1 puis 2 images d'écran, en % (seuils : REGLES.combat3d.diagnostic.retards). */
  partRetard: number[];
  perduMs: number;
  /** La fréquence de l'écran déduite des images les plus rapides, ou null si on ne peut pas la connaître. */
  frequenceHz: number | null;
  /** Temps de calcul moyen par image (ms), ou null si on ne l'a pas. */
  calcul: Calcul | null;
}

const arrondi = (x: number, d = 1) => Math.round(x * 10 ** d) / 10 ** d;

/** `maintenant` : pour les images par seconde instantanées (les images de la dernière seconde). */
export function bilanImages(m: MesureImages, maintenant: number): BilanImages {
  const moyenne = m.n ? m.sommeMs / m.n : 0, mediane = quantile(m, 0.5), p95 = quantile(m, 0.95);
  const instant = m.recentes.filter((t) => dansFenetre(t, maintenant)).length * (1000 / D.fenetreInstantMs);
  const rapide = quantile(m, D.partEcran), frequenceHz = rapide.plafond ? null : frequenceDe(rapide.ms);
  // Les retards se lisent en périodes de l'écran ; écran inconnu : on suppose 60 Hz (le cas de tous les téléphones visés).
  const periode = 1000 / (frequenceHz ?? 60);
  const partRetard = D.retards.map((k) => {
    let au = 0;
    for (let i = 0; i < m.histo.length; i++) if (i + 0.5 > k * periode) au += m.histo[i];
    return m.n ? arrondi((100 * au) / m.n) : 0;
  });
  return {
    images: m.n, ipsInstant: instant, ipsMoyen: m.n ? arrondi(1000 / moyenne) : 0, moyenneMs: arrondi(moyenne), medianeMs: mediane.ms, medianePlafond: mediane.plafond,
    p95Ms: p95.ms, p95Plafond: p95.plafond, pireMs: arrondi(m.pireMs), partRetard, perduMs: Math.round(m.perduMs), frequenceHz,
    calcul: m.calcul.n ? { regles: arrondi(m.calcul.regles / m.calcul.n, 2), scene: arrondi(m.calcul.scene / m.calcul.n, 2), ecran: arrondi(m.calcul.ecran / m.calcul.n, 2) } : null,
  };
}

/** Ce que le diagnostic sait de l'appareil, du jeu et de la 3D (rempli par la page ; les compteurs 3D viennent de la scène). */
export interface InfosDiagnostic {
  version: string;
  build: string;
  canal: string;
  appareil: string;
  dpr: number;
  toile?: { largeur: number; hauteur: number };
  /** Les prises : téléchargées, en cours, en échec (avec le message). */
  prises?: { pretes: number; enCours: number; echecs: { action: string; message: string }[] };
  /** Les calculs de secours des poses PENDANT les images mesurées : en attendant un téléchargement, après un échec, et leur
   *  temps total (ms). */
  secours?: { attente: number; apresEchec: number; ms: number };
  /** L'animation (la prise) en cours, si on la connaît. */
  animation?: string;
  /** L'animation calculée du Tapis Libre (WBC-ANIM) dans CE combat : allumée, son temps (ms) et ses images, un compte par lutteur ;
   *  éteinte : null, dit en toutes lettres pour ne pas confondre deux mesures (séance iPhone du 23/12/2026) ; inconnue : absente. */
  animCalculee?: { ms: number; images: number } | null;
}

/** Le texte copié par « Copier le diagnostic » : lisible par Corentin, et une dernière ligne clé=valeur facile à relire. */
export function texteDiagnostic(b: BilanImages, i: InfosDiagnostic, quand = new Date()): string {
  const [r1, r2] = b.partRetard;
  const echecs = i.prises?.echecs ?? [];
  const p95 = `${b.p95Plafond ? 'au moins ' : ''}${b.p95Ms} ms`, med = `${b.medianePlafond ? 'au moins ' : ''}${b.medianeMs} ms`;
  const animMs = i.animCalculee ? Math.round((i.animCalculee.ms / Math.max(1, i.animCalculee.images)) * 200) / 100 : undefined;
  const lignes = [
    `Diagnostic WBC — ${quand.toLocaleString('fr-FR')}`,
    `Version ${i.version} (${i.build}, ${i.canal}) · ${i.appareil} · dpr ${i.dpr}${i.toile ? ` · toile ${i.toile.largeur}×${i.toile.hauteur}` : ''}`,
    `Images : ${b.images} · ${b.ipsMoyen} i/s en moyenne (${b.ipsInstant} à l'instant) · écran ${b.frequenceHz ? `${b.frequenceHz} Hz` : 'inconnu'}`,
    `Temps par image : moyen ${b.moyenneMs} ms · médian ${med} · P95 ${p95} · pire ${b.pireMs} ms`,
    `Retards : ${r1} % des images manquent au moins 1 image d'écran · ${r2} % au moins 2 · ralenti ${b.perduMs} ms`,
    b.calcul ? `Calcul par image : règles ${b.calcul.regles} ms · 3D ${b.calcul.scene} ms · écran ${b.calcul.ecran} ms` : 'Calcul par image : non mesuré',
    i.prises ? `Prises : ${i.prises.pretes} prêtes · ${i.prises.enCours} en cours · ${echecs.length} en échec${echecs.length ? ` (${echecs.map((e) => `${e.action} : ${e.message}`).join(' ; ')})` : ''}` : 'Prises : non mesuré',
    i.secours ? `Calculs de secours pendant la mesure : ${i.secours.attente} en attente · ${i.secours.apresEchec} après échec · ${Math.round(i.secours.ms)} ms en tout` : 'Calculs de secours : non mesuré',
    ...(i.animation ? [`Animation en cours : ${i.animation}`] : []),
    ...(i.animCalculee === undefined ? [] : [`${REGLES.combat3d.tapisLibre.animCouches.option.interrupteur} : ${i.animCalculee ? `allumée · ${animMs} ms par image pour les deux lutteurs` : 'éteinte dans ce combat'}`]),
  ];
  const cle: [string, string | number | null | undefined][] = [
    ['version', i.version], ['build', i.build], ['canal', i.canal], ['dpr', i.dpr], ['images', b.images], ['ips', b.ipsMoyen],
    ['moy_ms', b.moyenneMs], ['med_ms', `${b.medianePlafond ? '>=' : ''}${b.medianeMs}`], ['p95_ms', `${b.p95Plafond ? '>=' : ''}${b.p95Ms}`], ['pire_ms', b.pireMs], ['retard1_pct', r1], ['retard2_pct', r2],
    ['ralenti_ms', b.perduMs], ['hz', b.frequenceHz ?? '?'], ['regles_ms', b.calcul?.regles], ['scene_ms', b.calcul?.scene], ['ecran_ms', b.calcul?.ecran],
    ['prises_ok', i.prises?.pretes], ['prises_ko', i.prises ? echecs.length : undefined], ['secours', i.secours ? i.secours.attente + i.secours.apresEchec : undefined],
    ['anim', i.animCalculee === undefined ? undefined : i.animCalculee ? 1 : 0], ['anim_ms', animMs],
  ];
  lignes.push(cle.filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => `${k}=${v}`).join(' '));
  return lignes.join('\n');
}
