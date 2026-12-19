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
  /** Réflexe : avec la lutte au sol. */ reflexeSol: boolean;
  /** Lutte de plage : le personnage du sable. */ plageAdversaire: string;
  /** Lutte de plage : 0 facile, 1 normal, 2 fort. */ plageNiveau: number;
}

const T = REGLES.combat3d.tapisLibre;
const NB_REFLEXE = T.reflexe.niveaux.length;
const PLAGE = REGLES.primeTime.entrainement.plage.map(([id]) => id);

export const REGLAGES_DEPART: ReglagesEntrainement = {
  style: 'cartes', adversaireCartes: null, tapisNiveau: 0, defenseMain: false, guide: false,
  reflexeNiveau: T.reflexe.niveauDepart, reflexeSol: T.reflexe.sol, plageAdversaire: PLAGE[0], plageNiveau: 1,
};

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
    reflexeSol: booleen(b.reflexeSol, d.reflexeSol),
    plageAdversaire: PLAGE.includes(b.plageAdversaire as string) ? (b.plageAdversaire as string) : d.plageAdversaire,
    plageNiveau: entier(b.plageNiveau, 0, REGLES.combat3d.duel.niveaux.length - 1, d.plageNiveau),
  };
}

/** Ce que « Combattre » lance avec ces réglages. */
export type LancementEntrainement =
  | { type: 'cartes'; adversaire: string | null }
  | { type: 'tapis'; mode: 'libre' | 'folk' | 'reflexe'; niveau: number; defenseMain: boolean; sol: boolean; guide: boolean }
  | { type: 'plage'; adversaire: string; niveau: number };

export function lancementEntrainement(r: ReglagesEntrainement): LancementEntrainement {
  if (r.style === 'cartes') return { type: 'cartes', adversaire: r.adversaireCartes };
  if (r.style === 'plage') return { type: 'plage', adversaire: r.plageAdversaire, niveau: r.plageNiveau };
  const reflexe = r.style === 'reflexe';
  return {
    type: 'tapis', mode: r.style, niveau: reflexe ? r.reflexeNiveau : r.tapisNiveau,
    // Réflexe : la défense est toujours à la main ; l'entraînement guidé n'existe qu'en lutte libre.
    defenseMain: reflexe || r.defenseMain, sol: reflexe ? r.reflexeSol : true, guide: r.style === 'libre' && r.guide,
  };
}
