// Les poses du relevé (Corentin, 10/12/2026) : les angles des pièces du pantin à chaque temps de la chaîne. Les règles
// (quelle position passe par quels temps, combien de temps, dans quel ordre) sont dans src/moteur/releve.ts ; ici,
// seulement à quoi ressemble chaque temps. Aucun code d'affichage : la scène applique ces angles (src/monde/scene.ts).
//
// Une pose : `penche` : inclinaison du corps entier autour des pieds (radians ; positif : vers l'avant ; 1,57 : à plat
// ventre ; -1,57 : sur le dos) ; `roule` : il tourne sur lui-même, autour de sa longueur (1,57 : sur le côté) ;
// `avance` : où sont ses pieds par rapport à l'endroit où il sera debout (en tailles, vers l'avant) ; `pieces` :
// l'angle de chaque pièce par rapport au corps (positif : vers l'avant). `haut` n'est pas à régler : le corps est posé
// sur le sol à chaque instant (plusBas, src/moteur/releve.ts).
//
// Les pièces ne plient pas (pas de genou ni de coude) : « à genoux » et « un genou au sol » sont rendus avec des jambes
// droites, tirées vers l'arrière ou ouvertes en fente. Un modèle à 15 pièces ajoutera ici ses tibias et ses avant-bras.
//
// « dos » et « cote » se lisent dans le sens du départ (il regarde le ciel) ; à partir de « ventre », dans l'autre sens :
// en roulant, celui qui était sur le dos se retrouve dos à l'autre (le pivot de REGLES.monde.releve).
import type { PoseReleve } from '../moteur/releve';

const DEMI = Math.PI / 2;

export const POSES_RELEVE: Record<string, PoseReleve> = {
  // Sur le dos, bras et jambes posés.
  dos: { haut: 0, penche: -DEMI, roule: 0, avance: 0.48, pieces: { tete: 0.1, brasGauche: 0.1, brasDroit: 0.1, jambeGauche: 0.04, jambeDroite: 0.04 } },
  // Il roule sur le côté gauche : le bras du dessous tendu au-dessus de la tête, l'autre devant lui, la jambe du dessus passée devant.
  cote: { haut: 0, penche: -DEMI, roule: DEMI, avance: 0.48, pieces: { tete: 0.15, brasGauche: 2.85, brasDroit: 2.3, jambeGauche: 0, jambeDroite: 0.45 } },
  // À plat ventre, les mains devant lui, la tête levée.
  ventre: { haut: 0, penche: DEMI, roule: 0, avance: -0.48, pieces: { tete: -0.5, brasGauche: 3.14, brasDroit: 3.14, jambeGauche: 0, jambeDroite: 0 } },
  // À quatre pattes : le dos à plat, les mains sous les épaules, les jambes repliées sous lui.
  'quatre-pattes': { haut: 0, penche: DEMI, roule: 0, avance: -0.62, pieces: { tete: -0.8, brasGauche: DEMI, brasDroit: DEMI, jambeGauche: 0.74, jambeDroite: 0.74 } },
  // À genoux : le buste droit, les jambes derrière lui, les mains sur les cuisses.
  genoux: { haut: 0, penche: 0.05, roule: 0, avance: 0, pieces: { tete: 0, brasGauche: 0.3, brasDroit: 0.3, jambeGauche: -1.13, jambeDroite: -1.13 } },
  // Un genou au sol, un pied d'appui devant : il pousse sur sa jambe avant, une main sur la cuisse.
  'genou-pied': { haut: 0, penche: 0.28, roule: 0, avance: -0.08, pieces: { tete: -0.2, brasGauche: 0.75, brasDroit: -0.2, jambeGauche: 0.5, jambeDroite: -0.5 } },
  debout: { haut: 0, penche: 0, roule: 0, avance: 0, pieces: {} },
  // Assis par terre, les jambes devant lui, les mains en appui derrière.
  assis: { haut: 0, penche: -0.2, roule: 0, avance: -0.3, pieces: { tete: 0.2, brasGauche: -0.45, brasDroit: -0.45, jambeGauche: 1.35, jambeDroite: 1.35 } },
  // La fin de la double jambe (REGLES.monde.action) : l'attaquant à plat ventre en travers de l'autre, poitrine contre
  // poitrine ; il glisse en arrière en roulant sur le ventre (`avance` : il se relèvera près de ses pieds, à côté de l'autre).
  'en-travers': { haut: 0, penche: 1.5, roule: 0, avance: -0.03, pieces: { tete: -0.3, brasGauche: 2.6, avantBrasGauche: 0.3, ecarteBrasGauche: 0.6, brasDroit: 2.6, avantBrasDroit: 0.3, ecarteBrasDroit: 0.6, jambeGauche: 0, tibiaGauche: 0, piedGauche: -1.2, jambeDroite: 0, tibiaDroit: 0, piedDroit: -1.2 } },
  // Celui du dessous, sur le dos, qui le retient ; il s'assoit en s'appuyant sur lui.
  dessous: { haut: 0, penche: -DEMI, roule: 0, avance: 0.2, pieces: { tete: 0.2, brasGauche: 1.5, brasDroit: 1.5, avantBrasGauche: 1.3, avantBrasDroit: 1.3, ecarteBrasGauche: 0.2, ecarteBrasDroit: 0.2, jambeGauche: 0.5, jambeDroite: 0.4, tibiaGauche: 0.8, tibiaDroit: 0.7 } },
  // Allongé sur l'adversaire, les mains sur lui.
  'sur-adversaire': { haut: 0, penche: 1.25, roule: 0, avance: -0.25, pieces: { tete: -0.6, brasGauche: 2.45, brasDroit: 2.45, jambeGauche: -0.1, jambeDroite: -0.1 } },
  // Il pousse sur l'adversaire, les mains sur lui, et déplie ses jambes : les hanches montent, la tête reste en bas.
  appui: { haut: 0, penche: 2.2, roule: 0, avance: -0.28, pieces: { tete: -0.9, brasGauche: 3.1, brasDroit: 3.1, jambeGauche: 1.95, jambeDroite: 1.95 } },
  // Il redresse le haut du corps, les jambes déjà droites, les mains quittent l'adversaire.
  redresse: { haut: 0, penche: 1.0, roule: 0, avance: -0.37, pieces: { tete: -0.5, brasGauche: 1.15, brasDroit: 1.15, jambeGauche: 0.85, jambeDroite: 0.85 } },
};
