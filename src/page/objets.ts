// Objets de lutteur dans la collection (05/12/2026) : inventaire, poser, retirer, gagner. Sans affichage ;
// règles et effets dans src/moteur/objets.ts, chiffres dans REGLES.objets.

import { EMPLACEMENT_DE, REGLES, demandeCase, lireObjet, type Emplacement } from '../moteur';
import type { Collection } from './collection';

const O = REGLES.objets;

export const nbObjets = (c: Collection, id: string) => c.objets[id] ?? 0;

// Objets gagnés (récompense d'un défi, d'une quête, d'un achat au Marché), rangés dans l'inventaire.
export function gagnerObjet(c: Collection, id: string, n = 1): boolean {
  if (!lireObjet(id) || n <= 0) return false;
  c.objets[id] = Math.min(O.maxInventaire, nbObjets(c, id) + n);
  return true;
}

// Retire l'objet d'un emplacement d'une carte et le remet dans l'inventaire. null si c'est fait.
export function retirerObjet(c: Collection, carte: string, e: Emplacement): string | null {
  const ob = c.objetsCartes[carte];
  const id = ob?.[e];
  if (!ob || !id) return 'Aucun objet à cet emplacement.';
  gagnerObjet(c, id);
  delete ob[e];
  if (e === 'maillot') delete ob.case;
  if (!ob.maillot && !ob.tete && !ob.outil) delete c.objetsCartes[carte];
  return null;
}

// Pose un objet de l'inventaire sur une carte possédée. L'objet déjà à cet emplacement revient dans
// l'inventaire. `kase` : case du deck (0 à 3), obligatoire pour un maillot I ou II. null si c'est fait.
export function poserObjet(c: Collection, carte: string, id: string, kase?: number): string | null {
  const o = lireObjet(id);
  if (!o) return 'Objet inconnu.';
  if (!((c.exemplaires[carte] ?? 0) > 0)) return 'Tu ne possèdes pas cette carte.';
  if (nbObjets(c, id) <= 0) return "Tu n'as pas cet objet.";
  const besoinCase = demandeCase(o);
  if (besoinCase && !(Number.isInteger(kase) && kase! >= 0 && kase! <= 3)) return 'Choisis la case d’action à améliorer.';
  const e = EMPLACEMENT_DE[o.sorte];
  if (c.objetsCartes[carte]?.[e]) retirerObjet(c, carte, e);
  c.objets[id] = nbObjets(c, id) - 1;
  if (c.objets[id] <= 0) delete c.objets[id];
  const ob = (c.objetsCartes[carte] ??= {});
  ob[e] = id;
  if (e === 'maillot') {
    if (besoinCase) ob.case = kase;
    else delete ob.case;
  }
  return null;
}

// Nombre total d'objets du joueur (inventaire + posés), pour l'onglet et les pastilles.
export const totalObjets = (c: Collection) =>
  Object.values(c.objets).reduce((n, k) => n + k, 0) +
  Object.values(c.objetsCartes).reduce((n, ob) => n + (ob.maillot ? 1 : 0) + (ob.tete ? 1 : 0) + (ob.outil ? 1 : 0), 0);
