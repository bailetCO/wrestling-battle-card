// Combats 3D, lot 0, étape 1 (Corentin, 14/12/2026 ; docs/monde-ouvert/plan-combats-3d.md) : les règles communes aux
// nouveaux combats (Cercle de Poussière, Main à Main, Tapis Libre), sans aucun affichage. Tous les chiffres sont dans
// REGLES.combat3d. Pas de hasard ici : ce sont les règles de l'arbitre.
import { REGLES } from './config';

export type Style = keyof typeof REGLES.combat3d.styles & string;
export type Cote = 0 | 1; // 0 : le joueur (rouge), 1 : l'adversaire (bleu)
const autre = (c: Cote): Cote => (c === 0 ? 1 : 0);

export const STYLES = Object.keys(REGLES.combat3d.styles) as Style[];
export const regleDe = (style: Style) => {
  const r = REGLES.combat3d.styles[style];
  if (!r) throw new Error(`style inconnu : ${style}`);
  return r;
};

// ---------- Le score et la victoire, selon le style ----------

export interface Score { points: [number, number]; vainqueur: Cote | null; raison: string | null }
export const scoreDepart = (): Score => ({ points: [0, 0], vainqueur: null, raison: null });

// Ce qui arrive sur le tapis. `qui` : celui qui sort ou qui tombe ; `auteur` : celui qui projette ou qui marque.
// `epaules` : combien d'épaules du projeté touchent le sol (0, 1 ou 2).
export type Evenement =
  | { type: 'sortie'; qui: Cote }
  | { type: 'chute'; qui: Cote }
  | { type: 'projection'; auteur: Cote; epaules: 0 | 1 | 2 }
  | { type: 'points'; auteur: Cote; points: number };

/** Le score après un événement. Un combat fini ne bouge plus. */
export function appliquer(style: Style, s: Score, e: Evenement): Score {
  if (s.vainqueur !== null) return s;
  const r = regleDe(style);
  const gagne = (c: Cote, raison: string): Score => ({ ...s, vainqueur: c, raison });
  const marque = (c: Cote, n: number, raison: string): Score => {
    const points: [number, number] = [...s.points];
    points[c] += n;
    if (r.victoirePoints !== null && points[c] >= r.victoirePoints) return { points, vainqueur: c, raison: 'score' };
    if (r.ecart !== null && points[c] - points[autre(c)] >= r.ecart) return { points, vainqueur: c, raison: 'ecart' };
    return { points, vainqueur: null, raison };
  };
  switch (e.type) {
    case 'sortie':
    case 'chute': {
      const regle = e.type === 'sortie' ? r.sortie : r.chute;
      if (regle.type === 'perd') return gagne(autre(e.qui), e.type);
      if (regle.type === 'point') return marque(autre(e.qui), regle.points, e.type);
      return s;
    }
    case 'projection': {
      const gain = r.projection[e.epaules];
      if (gain === 'gagne') return gagne(e.auteur, 'projection');
      return marque(e.auteur, gain, 'projection');
    }
    case 'points':
      return marque(e.auteur, e.points, 'points');
  }
}

/** Au temps : le plus haut score gagne ; à égalité, personne (le jeu décide de la suite). */
export function finAuTemps(s: Score): Score {
  if (s.vainqueur !== null || s.points[0] === s.points[1]) return s;
  return { ...s, vainqueur: s.points[0] > s.points[1] ? 0 : 1, raison: 'temps' };
}

/** Une prise aux jambes n'existe pas en gréco-romaine. */
export const prisePermise = (style: Style, auxJambes: boolean): boolean => !auxJambes || regleDe(style).jambes;

// ---------- La jauge d'ascendant et la Grande Prise ----------

export type GesteAscendant = 'priseReussie' | 'contreReussi' | 'priseSubie' | 'bakk';
/** La jauge après un geste, gardée entre 0 et le maximum. */
export function ascendantApres(jauge: number, geste: GesteAscendant): number {
  const A = REGLES.combat3d.ascendant;
  return Math.min(A.max, Math.max(0, jauge + A[geste]));
}
export const grandePrisePrete = (jauge: number): boolean => jauge >= REGLES.combat3d.ascendant.max;
/** Lancer la Grande Prise vide la jauge ; pas pleine, elle ne part pas (null). */
export const lancerGrandePrise = (jauge: number): number | null => (grandePrisePrete(jauge) ? 0 : null);

// ---------- Le signal quand l'autre attaque ----------

export type ZoneEndurance = 'verte' | 'orange' | 'rouge';
/**
 * Or : on peut contrer ou esquiver. Rouge : on ne peut que s'échapper. Rouge quand on est épuisé et sans ascendant ; une
 * grosse prise (`pointsPrise` au moins `grossePrise`) ne se contre presque jamais : or seulement si le tirage (un
 * nombre de 0 à 1, donné par la fonction de hasard unique) tombe sous `chanceOrGrosse`.
 */
export function signalDefense(zone: ZoneEndurance, ascendant: number, pointsPrise = 0, tirage = 1): 'or' | 'rouge' {
  const S = REGLES.combat3d.signal;
  if (zone === 'rouge' && ascendant < S.ascendantMin) return 'rouge';
  if (pointsPrise >= S.grossePrise && tirage >= S.chanceOrGrosse) return 'rouge';
  return 'or';
}

// ---------- Le passeport de tournée ----------

export interface Tampon { style: Style; adversaire: string; jour: string }
export type Passeport = Tampon[];

/** Une victoire, un tampon (le jour : AAAA-MM-JJ, donné par l'appelant). */
export const tamponner = (p: Passeport, style: Style, adversaire: string, jour: string): Passeport => [...p, { style, adversaire, jour }];
export const victoiresDuStyle = (p: Passeport, style: Style): number => p.filter((t) => t.style === style).length;
/** Le niveau de maîtrise d'un style, de 0 à 5. */
export function niveauMaitrise(p: Passeport, style: Style): number {
  const n = victoiresDuStyle(p, style);
  return REGLES.combat3d.passeport.niveaux.filter((v) => n >= v).length;
}
/** Le maître d'un style n'accepte le combat qu'après la défaite de ses disciples (adversaires différents, du style). */
export function maitreOuvert(p: Passeport, style: Style, disciples: readonly string[]): boolean {
  const battus = new Set(p.filter((t) => t.style === style).map((t) => t.adversaire));
  return disciples.length >= REGLES.combat3d.passeport.disciples && disciples.every((d) => battus.has(d));
}
