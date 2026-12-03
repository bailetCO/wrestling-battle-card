// Heure du serveur (0.70.2, faille T8), sans affichage : le jour des récompenses (cadeau quotidien,
// quêtes et boutique de Noël, Pass, boosters du jour…) ne doit pas suivre une date avancée à la main
// sur le téléphone.
// - Au lancement, le jeu lit l'écart entre l'heure du téléphone et celle du serveur (firebase.ts,
//   chargerHeureServeur) ; maintenant() en tient compte.
// - Hors ligne (écart inconnu) : l'heure du téléphone, mais jamais plus de 36 h après la dernière heure du
//   serveur connue sur cet appareil (un saut de date plus grand est refusé).

const CLE = 'wbc-heure-serveur';
export const SAUT_MAX_MS = 36 * 3600 * 1000;

let decalage: number | null = null;

const lire = () => { try { return Number(localStorage.getItem(CLE)) || 0; } catch { return 0; } };

// Écart serveur − téléphone, en millisecondes, lu au lancement.
export function noterHeureServeur(ecart: number, telephone = Date.now()) {
  if (!Number.isFinite(ecart)) return;
  decalage = ecart;
  try { localStorage.setItem(CLE, String(Math.round(telephone + ecart))); } catch { /* navigation privée */ }
}
export const decalageServeur = () => decalage;
// Pour les tests : oublier l'écart connu.
export function oublierHeureServeur() { decalage = null; }

// L'heure à utiliser pour les récompenses.
export function maintenant(telephone = Date.now(), derniereConnue = lire()): number {
  if (decalage !== null) return telephone + decalage;
  if (derniereConnue && telephone > derniereConnue + SAUT_MAX_MS) return derniereConnue + SAUT_MAX_MS;
  return telephone;
}
