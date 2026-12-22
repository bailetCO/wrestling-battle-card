// Malik, l'adversaire d'entraînement du monde ouvert (Corentin, 08/12/2026). Règles sans affichage.
// Le joueur l'affronte au Tapis de la Maison du club. Chaque victoire rapporte des pièces, jusqu'à
// `REGLES.malik.parJour` victoires par jour ; une défaite ne compte pas (on peut retenter). Malik est plus fort à
// chaque victoire de la journée (`paliers`) et repart du premier palier le lendemain.
import { ACTIONS, REGLES, avecGrade, trouverLutteur } from './config';
import type { Niveau } from './ia';
import type { DefLutteur } from './types';

const M = REGLES.malik;

export interface EtatMalik { jour: string; victoires: number }
export interface PalierMalik { niveau: Niveau; grade: number }

export const malikVide = (): EtatMalik => ({ jour: '', victoires: 0 });

/** Lecture d'une sauvegarde : valeurs sûres. */
export function lireMalik(x: unknown): EtatMalik {
  const b = (x ?? {}) as Partial<EtatMalik>;
  const n = typeof b.victoires === 'number' && Number.isFinite(b.victoires) ? Math.floor(b.victoires) : 0;
  return { jour: typeof b.jour === 'string' ? b.jour : '', victoires: Math.max(0, Math.min(M.parJour, n)) };
}

/** Les victoires du jour (zéro si la dernière victoire date d'un autre jour). */
export const victoiresMalik = (e: EtatMalik | undefined, jour: string): number => (e && e.jour === jour ? e.victoires : 0);

/** Les affrontements qu'il reste à gagner aujourd'hui. */
export const restantsMalik = (e: EtatMalik | undefined, jour: string): number => Math.max(0, M.parJour - victoiresMalik(e, jour));

/** La force de Malik pour le prochain affrontement du jour ; rien quand la journée est finie. */
export function palierMalik(e: EtatMalik | undefined, jour: string): PalierMalik | null {
  if (!restantsMalik(e, jour)) return null;
  const p = M.paliers[Math.min(victoiresMalik(e, jour), M.paliers.length - 1)];
  return { niveau: p.niveau as Niveau, grade: p.grade };
}

/** Fin d'un affrontement. Gagné : une victoire de plus et les pièces ; perdu, ou journée finie : rien ne change. */
export function finMalik(e: EtatMalik | undefined, jour: string, gagne: boolean): { etat: EtatMalik; pieces: number } {
  const avant = { jour, victoires: victoiresMalik(e, jour) };
  if (!gagne || avant.victoires >= M.parJour) return { etat: e ?? malikVide(), pieces: 0 };
  return { etat: { jour, victoires: avant.victoires + 1 }, pieces: M.pieces };
}

/** Malik tel qu'il lutte dans le monde, au niveau de carte `grade` : sa carte de collection, avec toujours une attaque
 *  aux jambes. Si son deck n'en a pas, sa première attaque devient `REGLES.malik.attaqueJambes` (les trois autres
 *  actions ne bougent pas : il garde ses quatre familles). La carte de collection, elle, ne change pas. */
export function defMalik(grade: number): DefLutteur {
  const def = avecGrade(trouverLutteur(M.carte), grade);
  const jambes = REGLES.priseDeDos.attaques;
  if (def.actions.some((a) => jambes.includes(a))) return def;
  const i = def.actions.findIndex((a) => ACTIONS[a].famille === 'attaque');
  if (i < 0) return def;
  const actions = [...def.actions];
  actions[i] = M.attaqueJambes;
  return { ...def, actions, actionsPossibles: [...new Set([...actions, ...def.actionsPossibles])] };
}

/** Le niveau du duel éclair contre Malik au club (Corentin, 17/12/2026) : selon ses victoires du jour (REGLES.combat3d.duel.malik). */
export const niveauDuelMalik = (e: EtatMalik | undefined, jour: string): number => {
  const t = REGLES.combat3d.duel.malik;
  return t[Math.min(t.length - 1, victoiresMalik(e, jour))];
};
