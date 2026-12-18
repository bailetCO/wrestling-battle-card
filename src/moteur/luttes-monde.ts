// Les Luttes du monde (Corentin, 18/12/2026) : la lutte olympique (Tapis Libre) par défaut, puis les luttes traditionnelles
// du tour du monde WATW. Règles sans affichage ; la liste et les textes : REGLES.primeTime.luttes.
import { REGLES } from './config';

const L = REGLES.primeTime.luttes;
export type Lutte = (typeof L.liste)[number];
export type EtatLutte = 'jouable' | 'bientot' | 'aventure';
export type FiltreLuttes = 'tout' | 'jouables' | 'decouvrir';

/**
 * L'état d'une lutte pour le joueur. `defis` : les luttes dont il a réussi le premier défi dans l'aventure.
 * Jouable : elle a un combat dans le jeu et elle est ouverte (déjà dans le jeu, offerte dès le début, ou défi réussi).
 * Bientôt : ouverte, mais son combat n'existe pas encore. Dans l'aventure : il faut réussir son premier défi.
 */
export function etatLutte(l: Lutte, defis: readonly string[] = []): EtatLutte {
  const ouverte = l.acces !== 'aventure' || defis.includes(l.id);
  if (!ouverte) return 'aventure';
  return l.mode ? 'jouable' : 'bientot';
}

export const filtrerLuttes = (f: FiltreLuttes, defis: readonly string[] = []): Lutte[] =>
  L.liste.filter((l) => f === 'tout' || (f === 'jouables' ? etatLutte(l, defis) === 'jouable' : etatLutte(l, defis) !== 'jouable'));

export const nbJouables = (defis: readonly string[] = []): number => L.liste.filter((l) => etatLutte(l, defis) === 'jouable').length;

export const trouverLutte = (id: string | undefined): Lutte | undefined => L.liste.find((l) => l.id === id);

/** La phrase « Pour la débloquer ». */
export function phraseDeblocage(l: Lutte): string {
  if (l.acces === 'jeu') return L.debloquerJeu;
  if (l.acces === 'depart') return L.debloquerDepart;
  return L.debloquerAventure.replace('{ou}', l.ou);
}
