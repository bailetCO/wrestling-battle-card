// L'Entraînement à plusieurs styles (Corentin, 19/12/2026, maquette : https://claude.ai/artifact/FN8mDYogdkdRYxstfrEz7V).
// Les réglages retenus pour chaque style (lus d'une sauvegarde, toujours ramenés dans les bornes), et ce que « Combattre » lance.
// Sans affichage : l'écran est dans src/page/ecrans/entrainement.ts.
import { REGLES } from './config';

export type StyleEntrainement = 'cartes' | 'libre' | 'folk' | 'reflexe' | 'plage';
export const STYLES_ENTRAINEMENT: readonly StyleEntrainement[] = REGLES.primeTime.entrainement.styles.map((s) => s.id);

export interface ReglagesEntrainement {
  style: StyleEntrainement;
  /** Combat de cartes : l'adversaire choisi (null : au hasard). */ adversaireCartes: string | null;
  /** Lutte libre et Folkstyle : 0 facile, 1 normal, 2 fort. */ tapisNiveau: number;
  /** Lutte libre et Folkstyle : la défense à la main (sinon automatique). */ defenseMain: boolean;
  /** Lutte libre : l'entraînement guidé par Cocoach au lieu du combat. */ guide: boolean;
  /** Réflexe : de 0 à 12. */ reflexeNiveau: number;
  /** Olympique : avec la lutte au sol. Allumée par défaut depuis le 25/12/2026 ; l'ancien réglage (« reflexeSol », éteint d'office) n'est plus lu. */ solOlympique: boolean;
  /** Lutte de plage : le personnage du sable. */ plageAdversaire: string;
  /** Lutte de plage : 0 facile, 1 normal, 2 fort. */ plageNiveau: number;
  /** Étape 2 : la durée choisie (rang dans REGLES.primeTime.entrainement.durees / dureesPlage ; 0 : l'officielle). */
  dureeLibre: number; dureeFolk: number; dureeReflexe: number; dureePlage: number;
  /** Combat de cartes : les conseils du coach (l'action conseillée surlignée). */ conseils: boolean;
  /** Réflexe : le signal ralenti. */ aideSignal: boolean;
  /** Le tapis : le coach du Nexus contre qui lutter ('' : l'ordinateur). */ adversaireTapis: string;
}

const T = REGLES.combat3d.tapisLibre;
const NB_REFLEXE = T.reflexe.niveaux.length;
const PLAGE = REGLES.primeTime.entrainement.plage.map(([id]) => id);

export const REGLAGES_DEPART: ReglagesEntrainement = {
  style: 'cartes', adversaireCartes: null, tapisNiveau: 0, defenseMain: false, guide: false,
  reflexeNiveau: T.reflexe.niveauDepart, solOlympique: T.reflexe.sol, plageAdversaire: PLAGE[0], plageNiveau: 1,
  dureeLibre: 0, dureeFolk: 0, dureeReflexe: 0, dureePlage: 0, conseils: false, aideSignal: false, adversaireTapis: '',
};
const EN = REGLES.primeTime.entrainement;
const TAPIS_ADV = EN.adversairesTapis.map(([m]) => m);

const entier = (v: unknown, min: number, max: number, defaut: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, Math.round(v))) : defaut;
const booleen = (v: unknown, defaut: boolean) => (typeof v === 'boolean' ? v : defaut);

/** Les réglages d'une sauvegarde : ce qui manque ou sort des bornes reprend sa valeur de départ. */
export function lireReglagesEntrainement(brut: unknown): ReglagesEntrainement {
  const b = (brut && typeof brut === 'object' ? brut : {}) as Record<string, unknown>, d = REGLAGES_DEPART;
  return {
    style: STYLES_ENTRAINEMENT.includes(b.style as StyleEntrainement) ? (b.style as StyleEntrainement) : d.style,
    adversaireCartes: typeof b.adversaireCartes === 'string' && b.adversaireCartes ? b.adversaireCartes : null,
    tapisNiveau: entier(b.tapisNiveau, 0, T.niveaux.length - 1, d.tapisNiveau),
    defenseMain: booleen(b.defenseMain, d.defenseMain),
    guide: booleen(b.guide, d.guide),
    reflexeNiveau: entier(b.reflexeNiveau, 0, NB_REFLEXE - 1, d.reflexeNiveau),
    solOlympique: booleen(b.solOlympique, d.solOlympique),
    plageAdversaire: PLAGE.includes(b.plageAdversaire as string) ? (b.plageAdversaire as string) : d.plageAdversaire,
    plageNiveau: entier(b.plageNiveau, 0, REGLES.combat3d.duel.niveaux.length - 1, d.plageNiveau),
    dureeLibre: entier(b.dureeLibre, 0, EN.durees.libre.length - 1, 0),
    dureeFolk: entier(b.dureeFolk, 0, EN.durees.folk.length - 1, 0),
    dureeReflexe: entier(b.dureeReflexe, 0, EN.durees.reflexe.length - 1, 0),
    dureePlage: entier(b.dureePlage, 0, EN.dureesPlage.length - 1, 0),
    conseils: booleen(b.conseils, d.conseils),
    aideSignal: booleen(b.aideSignal, d.aideSignal),
    adversaireTapis: TAPIS_ADV.includes(b.adversaireTapis as string) ? (b.adversaireTapis as string) : d.adversaireTapis,
  };
}

/** Ce que « Combattre » lance avec ces réglages. */
export type LancementEntrainement =
  | { type: 'cartes'; adversaire: string | null; conseils: boolean }
  | { type: 'tapis'; mode: 'libre' | 'folk' | 'reflexe'; niveau: number; defenseMain: boolean; sol: boolean; guide: boolean;
      /** null : la durée officielle du style. */ periodesS: readonly number[] | null; /** 1 : sans aide. */ aideSignal: number;
      /** Le modèle du coach du Nexus et son nom (null : l'ordinateur). */ adversaire: { modele: string; nom: string } | null }
  | { type: 'plage'; adversaire: string; niveau: number; /** null : la durée officielle. */ dureeS: number | null };

export function lancementEntrainement(r: ReglagesEntrainement): LancementEntrainement {
  if (r.style === 'cartes') return { type: 'cartes', adversaire: r.adversaireCartes, conseils: r.conseils };
  if (r.style === 'plage') return { type: 'plage', adversaire: r.plageAdversaire, niveau: r.plageNiveau, dureeS: EN.dureesPlage[r.dureePlage][1] };
  const reflexe = r.style === 'reflexe';
  const rang = r.style === 'libre' ? r.dureeLibre : r.style === 'folk' ? r.dureeFolk : r.dureeReflexe;
  const adv = EN.adversairesTapis.find(([m]) => m === r.adversaireTapis && m);
  return {
    type: 'tapis', mode: r.style, niveau: reflexe ? r.reflexeNiveau : r.tapisNiveau,
    // Réflexe : la défense est toujours à la main ; l'entraînement guidé n'existe qu'en lutte libre.
    defenseMain: reflexe || r.defenseMain, sol: reflexe ? r.solOlympique : true, guide: r.style === 'libre' && r.guide,
    periodesS: EN.durees[r.style][rang][1], aideSignal: reflexe && r.aideSignal ? EN.aideSignal : 1,
    adversaire: adv ? { modele: adv[0], nom: adv[1] } : null,
  };
}
