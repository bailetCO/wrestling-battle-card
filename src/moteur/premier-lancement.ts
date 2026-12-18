// Le premier lancement (étape 4 du menu principal, Corentin, 17/12/2026) : « As-tu déjà fait de la lutte ? », puis le premier
// entraînement guidé du Tapis Libre avec Cocoach. Règles sans affichage ; réponses et chiffres : REGLES.primeTime.premier.
import { REGLES } from './config';

const P = REGLES.primeTime.premier;

export type IdExperience = (typeof P.reponses)[number]['id'];

/** Ce que règle une réponse : le niveau de l'ordinateur proposé d'abord (0 à 2) et les explications courtes de Cocoach. */
export interface ReglagesExperience { niveau: number; court: boolean }

/** La réponse gardée dans la sauvegarde, si elle est connue (sinon : indéfinie). */
export function lireExperience(x: unknown): IdExperience | undefined {
  return P.reponses.some((r) => r.id === x) ? (x as IdExperience) : undefined;
}

/** Les réglages d'une réponse ; sans réponse : un débutant (niveau facile, explications complètes). */
export function reglagesExperience(id: IdExperience | undefined): ReglagesExperience {
  const r = P.reponses.find((x) => x.id === id);
  return r ? { niveau: r.niveau, court: r.court } : { niveau: 0, court: false };
}

/** Le premier lancement attend encore le joueur : pas de réponse, ou le premier entraînement pas encore fini. */
export const premierLancementAFaire = (c: { experienceLutte?: string; premierEntrainement?: boolean }): boolean =>
  !lireExperience(c.experienceLutte) || !c.premierEntrainement;
