// Buffs (lot D, 29/11/2026) : un buff améliore une carte d'un pourcentage (endurance, force,
// récupération), pour toujours, en plus du bonus de fusion. Plafond par carte : REGLES.buffs.plafond.
// Ils comptent contre l'ordinateur, jamais en ligne. Sans affichage ; chiffres dans REGLES.buffs.

import { REGLES } from '../moteur';
import { buffDe, type Collection } from './collection';

const B = REGLES.buffs;
export type TailleBuff = (typeof B.tailles)[number];

export const estTaille = (t: number): t is TailleBuff => (B.tailles as readonly number[]).includes(t);
export const nbBuffs = (c: Collection, t: TailleBuff) => c.buffs[String(t)] ?? 0;

// Ce qu'il reste de place sous le plafond, sur cette carte.
export const placeBuff = (c: Collection, id: string) => Math.max(0, Math.round((B.plafond - buffDe(c, id)) * 10) / 10);

// Les buffs de l'inventaire qui peuvent encore être posés sur cette carte.
export const buffsPosables = (c: Collection, id: string): TailleBuff[] =>
  B.tailles.filter((t) => nbBuffs(c, t) > 0 && t <= placeBuff(c, id));

// Pose un buff de l'inventaire sur une carte possédée (définitif). null si c'est fait, sinon la raison.
export function poserBuff(c: Collection, id: string, t: number): string | null {
  if (!estTaille(t)) return 'Buff inconnu.';
  if (!((c.exemplaires[id] ?? 0) > 0)) return 'Tu ne possèdes pas cette carte.';
  if (nbBuffs(c, t) <= 0) return `Tu n'as pas de buff +${t} %.`;
  if (t > placeBuff(c, id)) return `Cette carte a déjà +${buffDe(c, id)} % : un buff de +${t} % dépasserait le maximum de +${String(B.plafond).replace('.', ',')} %.`;
  c.buffs[String(t)] = nbBuffs(c, t) - 1;
  c.buffsCartes[id] = Math.round((buffDe(c, id) + t) * 10) / 10;
  return null;
}

// Achat d'un buff avec des pièces, rangé dans l'inventaire. null si c'est fait, sinon la raison.
export function acheterBuff(c: Collection, t: number): string | null {
  if (!estTaille(t)) return 'Buff inconnu.';
  const prix = B.prixPieces[t];
  if (c.dollars < prix) return `Il te manque ${prix - c.dollars} pièces (il en faut ${prix}).`;
  c.dollars -= prix;
  c.buffs[String(t)] = nbBuffs(c, t) + 1;
  return null;
}
