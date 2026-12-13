// Le combat de l'arène en « Or & Émail » (audit premium 8A et 8C, 13/12/2026) : ce qui se calcule sans la page.
// - la règle en une ligne (le « ? » ouvre le texte entier) ;
// - le point marqué à montrer avec le pack d'impact (qui marque, combien, et si les points peuvent voler au score) ;
// - le moment où l'impact part (quand les deux cartes se sont rejointes, ou après le dernier duel d'une séquence).
// Chiffres et textes : REGLES.affichageCombat.arene (src/moteur/config.ts). Affichage : ecrans/combat.ts et
// or-email-arene.css.
import { REGLES } from '../moteur/config';

const A = REGLES.affichageCombat.arene;

/** Remplit un modèle de texte : « {qui} » devient la valeur de `qui`. Une clé inconnue reste telle quelle. */
export function remplir(modele: string, valeurs: Record<string, string | number>): string {
  return modele.replace(/\{(\w+)\}/g, (tout, cle: string) => (cle in valeurs ? String(valeurs[cle]) : tout));
}

/** La règle du combat en une ligne : tour normal, séquence (Enchaînement) ou nouvelle période. */
export function ligneRegle(sorte: 'tour' | 'sequence' | 'periode', enLigne: boolean, tailleSequence: number): string {
  const T = A.textes;
  if (sorte === 'periode') return T.reglePeriode;
  if (sorte === 'sequence') return remplir(T.regleSequence, { n: tailleSequence });
  return remplir(T.regleTour, { qui: enLigne ? T.ami : T.ordi });
}

/** Les points marqués pendant un tour, d'après son récit (« X marque 2 points (…). ») : [les miens, les siens]. */
export function totauxDuTour(lignes: readonly string[], nomMoi: string, nomLui: string): [number, number] {
  const total = (nom: string) => lignes.filter((l) => l.startsWith(`${nom} marque `))
    .reduce((n, l) => n + Number(l.match(/ marque (\d+)/)?.[1] ?? 0), 0);
  return [total(nomMoi), total(nomLui)];
}

export interface Score { periode: number; scores: readonly [number, number] }

/** Le point marqué à montrer avec le pack d'impact. */
export interface CoupMarque {
  /** Qui marque le plus ce tour-ci (à égalité : moi). */
  camp: 'moi' | 'lui';
  /** Ses points, qui jaillissent de sa carte. */
  points: number;
  /** Vrai : les points volent jusqu'à son score, qui garde `ancien` jusqu'à leur arrivée puis affiche `nouveau`.
   *  Faux (la période vient de changer : le score est reparti de zéro) : l'arrêt sur image et l'éclair seulement. */
  vole: boolean;
  ancien: [number, number];
  nouveau: [number, number];
}

/**
 * Ce qu'il faut montrer après un tour (ou une séquence) : `avant` et `apres` sont les scores [moi, lui] et la période,
 * `lignes` les points lus dans le récit (totauxDuTour). Rien au tombé (il a déjà son flash blanc) ni sans point.
 */
export function coupMarque(avant: Score, apres: Score, lignes: readonly [number, number], tombe = false): CoupMarque | null {
  if (tombe) return null;
  const memePeriode = avant.periode === apres.periode;
  const gain: [number, number] = memePeriode
    ? [Math.max(0, apres.scores[0] - avant.scores[0]), Math.max(0, apres.scores[1] - avant.scores[1])]
    : [lignes[0], lignes[1]];
  if (!gain[0] && !gain[1]) return null;
  const camp = gain[0] >= gain[1] ? 'moi' : 'lui';
  const nouveau: [number, number] = [apres.scores[0], apres.scores[1]];
  return { camp, points: gain[camp === 'moi' ? 0 : 1], vole: memePeriode, ancien: memePeriode ? [avant.scores[0], avant.scores[1]] : nouveau, nouveau };
}

/** Le délai avant l'impact : les cartes se rejoignent ; en séquence, tous les duels se révèlent d'abord. */
export function delaiImpact(nbDuels: number): number {
  return nbDuels > 1 ? (nbDuels - 1) * A.pasSequenceMs + A.impactApresMs : A.impactApresMs;
}
