// Fusion d'objets à la Forge du monde ouvert (règle validée par Corentin le 08/12/2026). Sans affichage ; chiffres
// dans REGLES.objets.fusion.
// - `exemplaires` objets identiques du sac + des pièces = 1 objet du niveau au-dessus (I → II, II → III).
// - Résultat certain ; rien au-dessus du niveau III.
// - Seuls les objets classiques fusionnent : pas de fusion pour les séries d'événement (Nemea, Noël).
// - Seuls les objets du sac comptent, pas ceux posés sur une carte.
import { REGLES } from './config';
import { idObjet, lireObjet, OBJETS_CLASSIQUES, type NiveauObjet } from './objets';

const F = REGLES.objets.fusion;

export interface FusionObjet { id: string; vers: string; prix: number; possedes: number; possible: boolean }

/** L'objet obtenu en fusionnant celui-ci, ou null s'il ne fusionne pas (niveau III, série d'événement, inconnu). */
export function resultatFusionObjet(id: string): string | null {
  const o = lireObjet(id);
  if (!o || o.marque || o.niveau >= 3) return null;
  return idObjet({ ...o, niveau: (o.niveau + 1) as NiveauObjet });
}

/** Le prix en pièces de la fusion de cet objet, ou null s'il ne fusionne pas. */
export const prixFusionObjet = (id: string): number | null => (resultatFusionObjet(id) ? F.pieces[lireObjet(id)!.niveau] ?? null : null);

/** Pourquoi la fusion est refusée, ou null si elle est possible. `sac` : objets du sac (id → nombre). */
export function refusFusionObjet(sac: Readonly<Record<string, number>>, pieces: number, id: string): string | null {
  const o = lireObjet(id);
  if (!o) return 'Objet inconnu.';
  if (o.marque) return 'Les objets des séries d’événement ne fusionnent pas.';
  const vers = resultatFusionObjet(id), prix = prixFusionObjet(id);
  if (!vers || prix === null) return 'Cet objet est déjà au niveau maximum.';
  const n = sac[id] ?? 0;
  if (n < F.exemplaires) return `Il faut ${F.exemplaires} exemplaires dans ton sac (tu en as ${n}).`;
  if (pieces < prix) return `Il te faut ${prix} pièces (tu as ${pieces} pièces).`;
  if ((sac[vers] ?? 0) >= REGLES.objets.maxInventaire) return 'Tu en as déjà le maximum.';
  return null;
}

/** La fusion : le nouveau sac et les pièces restantes, ou null si elle est refusée. Ne modifie pas `sac`. */
export function fusionnerObjet(sac: Readonly<Record<string, number>>, pieces: number, id: string): { sac: Record<string, number>; pieces: number; vers: string } | null {
  if (refusFusionObjet(sac, pieces, id)) return null;
  const vers = resultatFusionObjet(id)!, apres = { ...sac };
  apres[id] -= F.exemplaires;
  if (apres[id] <= 0) delete apres[id];
  apres[vers] = (apres[vers] ?? 0) + 1;
  return { sac: apres, pieces: pieces - prixFusionObjet(id)!, vers };
}

/** Les objets du sac qui peuvent fusionner un jour (classiques, niveau I ou II), dans l'ordre d'affichage. */
export function fusionsObjets(sac: Readonly<Record<string, number>>, pieces: number): FusionObjet[] {
  return OBJETS_CLASSIQUES.filter((id) => (sac[id] ?? 0) > 0 && resultatFusionObjet(id)).map((id) => ({
    id, vers: resultatFusionObjet(id)!, prix: prixFusionObjet(id)!, possedes: sac[id], possible: refusFusionObjet(sac, pieces, id) === null }));
}
