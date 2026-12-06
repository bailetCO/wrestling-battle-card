// Boutique d'objets de lutteur, onglet Classique (Corentin, 06/12/2026). Sans affichage ; chiffres dans
// REGLES.objets.boutique.
// - Chaque jour, des objets classiques I et II en pièces, tirés d'après la date (les mêmes pour tous).
// - 3 objets par jour, 6 avec le Pass Lutteur (les 3 premiers sont les mêmes avec ou sans pass).
// - Chaque objet s'achète une fois par jour. Les objets III ne s'achètent pas.

import { OBJETS_CLASSIQUES, REGLES, lireObjet } from '../moteur';
import type { Collection } from './collection';
import { gagnerObjet } from './objets';

const B = () => REGLES.objets.boutique;

// Objets classiques qui peuvent être vendus (ceux dont le niveau a un prix).
export const objetsVendables = () => OBJETS_CLASSIQUES.filter((id) => B().prix[lireObjet(id)!.niveau] !== undefined);
export const prixObjetClassique = (id: string): number | undefined => {
  const o = lireObjet(id);
  return o && !o.marque ? B().prix[o.niveau] : undefined;
};

// Mélange tiré d'après la date : le même ordre pour tous ce jour-là.
function melangeDuJour(jour: string, liste: string[]): string[] {
  let h = 7;
  for (const ch of `objets-${jour}`) h = (h * 31 + ch.charCodeAt(0)) % 2_147_483_647;
  const t = [...liste];
  for (let i = t.length - 1; i > 0; i--) {
    h = (h * 48_271) % 2_147_483_647;
    const j = h % (i + 1);
    [t[i], t[j]] = [t[j], t[i]];
  }
  return t;
}

// Les objets du jour : `parJour` sans le pass, `parJourPass` avec.
export function objetsDuJour(jour: string, avecPass: boolean): string[] {
  return melangeDuJour(jour, objetsVendables()).slice(0, avecPass ? B().parJourPass : B().parJour);
}

export const objetClassiquePris = (c: Collection, jour: string, id: string) => c.boutique.jour === jour && (c.boutique.objets ?? []).includes(id);

// Achat d'un objet du jour : null si c'est fait, sinon la raison.
export function acheterObjetClassique(c: Collection, jour: string, id: string, avecPass: boolean): string | null {
  if (!objetsDuJour(jour, avecPass).includes(id)) return 'Cet objet n’est pas en boutique aujourd’hui.';
  if (objetClassiquePris(c, jour, id)) return 'Déjà acheté aujourd’hui : reviens demain !';
  const prix = prixObjetClassique(id)!;
  if ((c.objets[id] ?? 0) >= REGLES.objets.maxInventaire) return 'Tu en as déjà le maximum.';
  if (c.dollars < prix) return `Il te faut ${prix} pièces (tu as ${c.dollars} pièces).`;
  c.dollars -= prix;
  gagnerObjet(c, id);
  if (c.boutique.jour !== jour) c.boutique = { jour, offre: false, cartes: [] };
  c.boutique.objets = [...(c.boutique.objets ?? []), id];
  return null;
}
