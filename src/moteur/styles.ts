// Les styles de lutte des adversaires du monde ouvert (Corentin, 10/12/2026). Aucun affichage ici.
// Un style pèse sur les choix du cerveau (src/moteur/cerveau.ts) sans changer ce qu'il sait : un attaquant attaque
// plus volontiers, un contreur attend, un endurant ménage sa barre… Tous les chiffres et la liste « qui a quel
// style » sont dans REGLES.cerveau (styles, stylesMonde) : on les change sans toucher au code.

import { REGLES } from './config';
import type { DefLutteur } from './types';

export type StyleLutte = 'equilibre' | 'attaquant' | 'contreur' | 'endurant' | 'ruse' | 'technicien' | 'finisseur';
export const STYLES_LUTTE: StyleLutte[] = ['equilibre', 'attaquant', 'contreur', 'endurant', 'ruse', 'technicien', 'finisseur'];

// Le nom d'un style, en clair.
export const nomStyle = (s: StyleLutte): string => REGLES.cerveau.styles[s].nom;

// Ce que le joueur lit sur la fiche de l'adversaire avant un combat du monde (Corentin, 10/12/2026) : un mot simple
// et une courte phrase qui dit comment il lutte.
export const ficheStyle = (s: StyleLutte): { mot: string; phrase: string } => ({ mot: REGLES.cerveau.styles[s].nom, phrase: REGLES.cerveau.styles[s].phrase });

// Le style déduit d'une carte : un mot de son style écrit, sinon la famille de son action spéciale.
export function styleDeLaCarte(def: Pick<DefLutteur, 'style' | 'familleSpeciale'>): StyleLutte {
  const M = REGLES.cerveau.stylesMonde;
  const texte = def.style.toLowerCase();
  return M.parMot.find((m) => texte.includes(m.mot))?.style ?? M.parFamilleSpeciale[def.familleSpeciale];
}

// Le style d'un adversaire du monde ouvert. `qui` : « malik », « rival », « toto », « coureur », ou l'identifiant
// d'un gardien de pont ; sans personnage connu (Île des Lutteurs, avis de recherche) : le style de sa carte.
export function styleAdversaireMonde(qui: string | null, def: Pick<DefLutteur, 'style' | 'familleSpeciale'>): StyleLutte {
  return (qui ? REGLES.cerveau.stylesMonde.personnages[qui] : undefined) ?? styleDeLaCarte(def);
}
