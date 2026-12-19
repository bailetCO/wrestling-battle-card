// La fiche de l'adversaire avant le match (Corentin, 19/12/2026) : les règles, sans affichage.
// Quand la montrer, et quelle phrase (le mode sous le « VS », l'enjeu) selon la situation du combat.
// Les textes et la durée sont dans REGLES.primeTime.avantMatch (config.ts). L'écran : src/page/ecrans/avant-match.ts.
import { NATIONS, REGLES } from './config';

const A = REGLES.primeTime.avantMatch;

/** La situation du combat qui va commencer. */
export type ContexteMatch =
  | { type: 'carriere'; nation: string; rang: number; total: number } // rang : 1 pour le premier adversaire de la nation
  | { type: 'revanche'; nation: string; chance: number } // revanche contre le boss d'une nation battue
  | { type: 'perso'; nation: string } // nation rejouée avec la carte Personnage
  | { type: 'entrainement' | 'classe' | 'amis' | 'defiCreateur' | 'defiJour' | 'interclub' | 'combat' };

/** Montrer la fiche ? Jamais pendant un tutoriel, une partie d'essai, un combat auto ni un combat du monde ouvert. */
export function ficheAvantMatchVoulue(o: { tuto: boolean; essai: boolean; auto: boolean; monde: boolean }): boolean {
  return !o.tuto && !o.essai && !o.auto && !o.monde;
}

/** Le code à 3 lettres d'une nation (son blason sur la fiche) ; null pour une nation inconnue. */
export const codeNation = (nation: string): string | null => A.nations[nation]?.[0] ?? null;

/** « la Turquie » (pour les phrases) ; à défaut, le nom de la nation tel quel. */
const nomLong = (nation: string): string => A.nations[nation]?.[1] ?? nomCourt(nation);
/** « Turquie ». */
const nomCourt = (nation: string): string => NATIONS.find((n) => n.id === nation)?.nom ?? nation;

/** Une probabilité en clair : 0,2 → « 1 chance sur 5 ». */
export function chanceEnClair(p: number): string {
  if (!(p > 0)) return '0 chance';
  if (p >= 1) return 'à coup sûr';
  return `1 chance sur ${Math.round(1 / p)}`;
}

const remplir = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (m, k: string) => (k in v ? String(v[k]) : m));

/** Le mode (sous le « VS ») et l'enjeu (une phrase) du combat. */
export function texteAvantMatch(ctx: ContexteMatch): { mode: string; enjeu: string } {
  switch (ctx.type) {
    case 'carriere': {
      const reste = Math.max(0, ctx.total - ctx.rang);
      const v = { nation: nomLong(ctx.nation), reste };
      return { mode: remplir(A.modes.carriere, { nation: nomCourt(ctx.nation) }), enjeu: remplir(reste === 0 ? A.enjeux.boss : A.enjeux.carriere, v) };
    }
    case 'revanche':
      return { mode: remplir(A.modes.revanche, { nation: nomCourt(ctx.nation) }), enjeu: remplir(A.enjeux.revanche, { chance: chanceEnClair(ctx.chance) }) };
    case 'perso':
      return { mode: remplir(A.modes.perso, { nation: nomCourt(ctx.nation) }), enjeu: remplir(A.enjeux.perso, { nation: nomLong(ctx.nation) }) };
    default:
      return { mode: A.modes[ctx.type], enjeu: A.enjeux[ctx.type] };
  }
}
