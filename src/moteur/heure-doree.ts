// L'heure dorée (Corentin, audit premium 1C du 13/12/2026) : le matin et le soir, une lumière chaude (plus pâle et
// rose le matin, plus orange le soir) et une légère brume au loin. Aucun dessin ici : quelle teinte prendre et où
// commence la brume. Chiffres : REGLES.monde.ciel.heureDoree ; dessin : src/monde/scene.ts (reglerCiel).
import { REGLES } from './config';

const borne = (v: number) => Math.min(1, Math.max(0, v));

/** Le matin (avant midi, heures du jeu) : la lumière dorée du matin ; sinon celle du soir. */
export const estMatin = (heure: number): boolean => heure < 12;

/** Les teintes dorées du moment : celles du matin ou du soir. */
export function teintesDorees(heure: number): { ciel: number; astre: number; haut: number; bas: number } {
  const H = REGLES.monde.ciel.heureDoree;
  return estMatin(heure) ? H.matin : H.soir;
}

/** La brume au loin : où elle commence et où elle couvre tout, en mètres au-delà du joueur. De la nuit au jour selon
 *  `lumiere`, puis vers la brume plus proche de l'heure dorée selon `dore` (de 0 à 1). */
export function brumeDe(lumiere: number, dore: number): { proche: number; loin: number } {
  const B = REGLES.monde.ciel.heureDoree.brume, k = borne(lumiere), d = borne(dore);
  const entre = (a: number, b: number, t: number) => a + (b - a) * t;
  const proche = entre(entre(B.nuit.proche, B.jour.proche, k), B.dore.proche, d);
  const loin = entre(entre(B.nuit.loin, B.jour.loin, k), B.dore.loin, d);
  return { proche, loin };
}
