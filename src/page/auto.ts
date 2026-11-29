// Combat automatique en Carrière et en tournoi, sans affichage (retours de Corentin du 28/11/2026).
// - L'auto n'existe qu'en Carrière et en tournoi (pas en entraînement ni en interclub).
// - Carrière et tournois sont suivis à part. Il faut avoir battu l'adversaire à la main dans ce mode
//   (en tournoi : dans n'importe quel tournoi).
// - Une défaite en auto bloque l'auto contre cet adversaire jusqu'à une victoire à la main.
// - Au plus 5 combats auto par jour pour un même duo (mon lutteur + l'adversaire).
// - Chaque victoire contre un adversaire le renforce : +2 % d'endurance et de force, au plus +40 %.

import { REGLES, type DefLutteur } from '../moteur';
import type { Collection } from './collection';

export type ModeAuto = 'carriere' | 'tournoi';
export interface SuiviAuto {
  battus: string[]; // adversaires battus à la main dans ce mode
  bloques: string[]; // adversaires contre qui l'auto a perdu (bloqué jusqu'à une victoire à la main)
  victoires: Record<string, number>; // fois où chaque adversaire a été battu (renforcement)
}
export interface EtatAuto { carriere: SuiviAuto; tournoi: SuiviAuto; jour: string; duos: Record<string, number> }

const A = REGLES.auto;
export const suiviVide = (): SuiviAuto => ({ battus: [], bloques: [], victoires: {} });
export const autoVide = (): EtatAuto => ({ carriere: suiviVide(), tournoi: suiviVide(), jour: '', duos: {} });

const cleDuo = (moi: string, lui: string) => `${moi}>${lui}`;

// Combats auto déjà joués aujourd'hui par ce duo (le compteur repart de zéro à minuit).
export function autoDuJour(c: Collection, moi: string, lui: string, jour: string): number {
  return c.auto.jour === jour ? c.auto.duos[cleDuo(moi, lui)] ?? 0 : 0;
}

// Pourquoi l'auto est refusé (texte court pour le bouton), ou null s'il est permis.
export function refusAuto(c: Collection, mode: ModeAuto, moi: string, lui: string, jour: string): string | null {
  const s = c.auto[mode];
  if (!s.battus.includes(lui)) return mode === 'tournoi' ? 'bats-le d\'abord à la main en tournoi' : 'bats-le d\'abord à la main';
  if (s.bloques.includes(lui)) return 'perdu en auto : rebats-le à la main';
  if (autoDuJour(c, moi, lui, jour) >= A.parJourParDuo) return `${A.parJourParDuo} combats auto aujourd'hui avec ce lutteur`;
  return null;
}

// Un combat auto commence : il compte dans la limite du jour.
export function compterAuto(c: Collection, moi: string, lui: string, jour: string) {
  if (c.auto.jour !== jour) c.auto = { ...c.auto, jour, duos: {} };
  const k = cleDuo(moi, lui);
  c.auto.duos[k] = (c.auto.duos[k] ?? 0) + 1;
}

// Résultat d'un combat de Carrière ou de tournoi.
export function noterCombatAuto(c: Collection, mode: ModeAuto, lui: string, gagne: boolean, auto: boolean) {
  const s = c.auto[mode];
  if (gagne) {
    s.victoires[lui] = (s.victoires[lui] ?? 0) + 1;
    if (!auto) {
      if (!s.battus.includes(lui)) s.battus.push(lui);
      s.bloques = s.bloques.filter((x) => x !== lui);
    }
  } else if (auto && !s.bloques.includes(lui)) s.bloques.push(lui);
}

// Renforcement d'un adversaire dans un mode : +2 % par victoire, au plus +40 %.
export function renfortDe(c: Collection, mode: ModeAuto, lui: string): number {
  const n = c.auto[mode].victoires[lui] ?? 0;
  return Math.min(A.renfortMax, Math.round(n * A.renfortParVictoire * 1000) / 1000);
}

// L'adversaire renforcé : endurance et force seulement (la récupération ne change pas).
export function defRenforcee(def: DefLutteur, renfort: number): DefLutteur {
  if (!renfort) return def;
  return { ...def, enduranceMax: Math.round(def.enduranceMax * (1 + renfort)), force: Math.round(def.force * (1 + renfort)) };
}

// Lecture d'une sauvegarde : valeurs sûres. `anciensBattus` : l'ancienne liste unique (avant le
// 28/11/2026), recopiée dans les deux modes pour ne rien retirer aux joueurs.
export function lireAuto(brut: unknown, anciensBattus: string[]): EtatAuto {
  const b = (brut && typeof brut === 'object' ? brut : {}) as Record<string, unknown>;
  const ids = (x: unknown) => (Array.isArray(x) ? [...new Set(x.filter((y): y is string => typeof y === 'string'))].slice(0, 500) : []);
  const suivi = (x: unknown): SuiviAuto => {
    const o = (x && typeof x === 'object' ? x : null) as Record<string, unknown> | null;
    if (!o) return { ...suiviVide(), battus: [...anciensBattus] };
    const v = o.victoires && typeof o.victoires === 'object' ? o.victoires as Record<string, unknown> : {};
    return {
      battus: ids(o.battus), bloques: ids(o.bloques),
      victoires: Object.fromEntries(Object.entries(v).filter(([, n]) => typeof n === 'number' && n > 0).slice(0, 500).map(([k, n]) => [k, Math.floor(n as number)])),
    };
  };
  const duos = b.duos && typeof b.duos === 'object' ? Object.fromEntries(Object.entries(b.duos as Record<string, unknown>).filter(([, n]) => typeof n === 'number' && n > 0).slice(0, 500).map(([k, n]) => [k, Math.floor(n as number)])) : {};
  return { carriere: suivi(b.carriere), tournoi: suivi(b.tournoi), jour: typeof b.jour === 'string' ? b.jour : '', duos };
}
