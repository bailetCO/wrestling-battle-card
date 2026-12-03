// Classements de la semaine (Corentin, 02/12/2026) : du lundi au dimanche midi (heure de France), points
// gagnés en combat classé, points des défis créateurs, et progression de la carte Personnage. Le top 5 de
// chaque classement gagne un créateur (fonction du serveur, dimanche 12 h 05). Publication :
// semaines/<semaine>/joueurs/<identifiant>.

import { semaineDe } from '../../functions/src/clans-regles';
import { maintenant as heureJeu } from './heure'; // 0.70.2, T8
import type { Collection } from './collection';
import { scorePerso } from './personnage-quetes';

export interface EtatSemaine { id: string; enLigne: number; challenge: number; persoDebut: number }
export const semaineVide = (): EtatSemaine => ({ id: '', enLigne: 0, challenge: 0, persoDebut: 0 });

// Nouvelle semaine : les scores repartent de zéro ; la progression du Personnage part de son score actuel.
export function majSemaine(c: Collection, maintenant = heureJeu()): EtatSemaine {
  const id = semaineDe(maintenant);
  if (c.semaine.id !== id) c.semaine = { id, enLigne: 0, challenge: 0, persoDebut: scorePerso(c) };
  return c.semaine;
}
// Points gagnés (ou perdus) cette semaine ; jamais sous zéro.
export function noterSemaine(c: Collection, quoi: 'enLigne' | 'challenge', points: number, maintenant = heureJeu()) {
  const s = majSemaine(c, maintenant);
  s[quoi] = Math.max(0, s[quoi] + Math.round(points));
}
export const scoresSemaine = (c: Collection, maintenant = heureJeu()) => {
  const s = majSemaine(c, maintenant);
  return { id: s.id, enLigne: s.enLigne, challenge: s.challenge, perso: Math.max(0, scorePerso(c) - s.persoDebut) };
};

export function lireSemaine(x: unknown): EtatSemaine {
  const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
  const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
  return { id: typeof o.id === 'string' && /^\d{4}-S\d{2}$/.test(o.id) ? o.id : '', enLigne: n(o.enLigne), challenge: n(o.challenge), persoDebut: n(o.persoDebut) };
}
