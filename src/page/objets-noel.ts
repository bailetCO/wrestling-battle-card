// Objets de lutteur pendant l'événement de Noël (Corentin, 05/12/2026) : chaque quête « Gagne 5 combats
// avec… » donne un objet I ou II, chaque quête de la semaine un objet III, le défi du jour réussi un objet I
// tiré d'après la date ; le Marché de Noël vend les objets I et II en jetons. Sans affichage ; chiffres dans
// EVENEMENT_NOEL.objets.
//
// Rattrapage : `donnerObjetsNoel` regarde tout ce qui est déjà réussi (même avant cette version) et donne une
// seule fois chaque objet qui manque. Il est appelé à chaque passage sur l'accueil.

import { EVENEMENT_NOEL as N, REGLES, OBJETS_NOEL, lireObjet } from '../moteur';
import type { Collection } from './collection';
import { lireDefiJour } from './defi-jour-regles';
import { evenementNoelEnCours, jetonsDe } from './noel';
import { gagnerObjet } from './objets';

const OB = N.objets;

// Objet du défi du jour : tiré d'après la date (le même pour tous ce jour-là), parmi les objets du niveau prévu.
export function objetDefiDuJour(jour: string): string {
  const liste = OBJETS_NOEL.filter((id) => lireObjet(id)!.niveau === OB.defiDuJour);
  let h = 7;
  for (const ch of jour) h = (h * 31 + ch.charCodeAt(0)) % 100003;
  return liste[h % liste.length];
}

// Donne les objets des récompenses déjà réussies et pas encore données. Renvoie les objets donnés.
export function donnerObjetsNoel(c: Collection, jour: string): string[] {
  const donnes: string[] = [];
  const donner = (cle: string, id: string | undefined) => {
    if (!id || c.objetsRecus.includes(cle) || !lireObjet(id)) return;
    c.objetsRecus.push(cle);
    gagnerObjet(c, id);
    donnes.push(id);
  };
  for (const q of c.noel.jetonsFaites ?? []) donner(q, OB.quetesJetons[q]);
  for (const s of c.noel.faites) donner(s, OB.semaines[s]);
  const dj = lireDefiJour(c.defiJour);
  if (dj?.reussi && evenementNoelEnCours(dj.jour) && dj.jour <= jour) donner(`defi:${dj.jour}`, objetDefiDuJour(dj.jour));
  if (donnes.length) c.objetsNouveaux = [...c.objetsNouveaux, ...donnes].slice(-50);
  return donnes;
}

// Objets Noël depuis le 06/12/2026 (Corentin) : les récompenses et le Marché donnent des objets « noel-… ».
// Marché de Noël : objets I et II à vendre, avec leur prix en jetons.
export const objetsAuMarche = () => OBJETS_NOEL.filter((id) => OB.marche[lireObjet(id)!.niveau] !== undefined);
export const prixObjetMarche = (id: string) => (lireObjet(id)?.marque === 'noel' ? OB.marche[lireObjet(id)!.niveau] : undefined);

// Achat au Marché : null si c'est fait, sinon la raison.
export function acheterObjetMarche(c: Collection, id: string, jour: string, ouvert: boolean): string | null {
  if (!ouvert || !evenementNoelEnCours(jour)) return 'Le Marché de Noël est fermé.';
  const prix = prixObjetMarche(id);
  if (prix === undefined) return 'Cet objet ne s’achète pas.';
  if ((c.objets[id] ?? 0) >= REGLES.objets.maxInventaire) return 'Tu en as déjà le maximum.';
  if (jetonsDe(c) < prix) return `Il te faut ${prix} jetons (tu as ${jetonsDe(c)} jetons).`;
  c.noel.jetons = jetonsDe(c) - prix;
  gagnerObjet(c, id);
  return null;
}
