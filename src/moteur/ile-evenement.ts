// L'Île d'événement du monde ouvert (Corentin, 08/12/2026). Règles sans affichage.
// On la rejoint par un petit bateau, au Port de l'Île principale, qui n'est là que pendant un événement. Sur l'île,
// un stand par événement, côte à côte : ses forains ne sont là que lorsqu'il est ouvert ; fermé, le stand reste, vide,
// avec son panneau. Plusieurs stands peuvent être ouverts en même temps : les nouveaux remercient ceux qui étaient là
// avant eux, les anciens annoncent les nouveaux. Textes et réglages : REGLES.ileEvenement (config.ts).
import { REGLES } from './config';

export interface StandIle {
  id: string; nom: string; qui: string;
  /** Les événements qui l'ouvrent (noms des événements du monde : noel, nemea, nemea-edition, yalouz). */
  evenements: readonly string[];
  /** Ses forains : l'identifiant de leur personnage sur l'île, et ce qu'ils disent quand le stand est ouvert. */
  persos: Readonly<Record<string, string>>;
  ferme: string;
}
export interface ReglesIle { bateau: readonly string[]; stands: readonly StandIle[] }
const R0: ReglesIle = REGLES.ileEvenement;

/** Le bateau du Port est-il là ? Seulement pendant un événement (`ouverts` : les événements ouverts aujourd'hui). */
export const bateauPresent = (ouverts: readonly string[], R: ReglesIle = R0): boolean => ouverts.some((e) => R.bateau.includes(e));

export const standIleOuvert = (s: StandIle, ouverts: readonly string[]): boolean => s.evenements.some((e) => ouverts.includes(e));
/** Les stands ouverts sur l'île, du plus ancien au plus récent (l'ordre des réglages). */
export const standsIleOuverts = (ouverts: readonly string[], R: ReglesIle = R0): StandIle[] => R.stands.filter((s) => standIleOuvert(s, ouverts));

/** Les forains qui ne sont pas sur l'île aujourd'hui : ceux des stands fermés. */
export const forainsAbsents = (ouverts: readonly string[], R: ReglesIle = R0): string[] =>
  R.stands.filter((s) => !standIleOuvert(s, ouverts)).flatMap((s) => Object.keys(s.persos));

/** Le stand d'un forain, ou celui dont c'est le comptoir (`id` du stand). */
export const standIleDe = (perso: string, R: ReglesIle = R0): StandIle | null => R.stands.find((s) => s.id === perso || perso in s.persos) ?? null;

/** Entre stands ouverts : ceux arrivés avant `s` (il les remercie) et ceux arrivés après (il les annonce). */
export function voisinsIle(s: StandIle, ouverts: readonly string[], R: ReglesIle = R0): { remercie: StandIle[]; annonce: StandIle[] } {
  const la = standsIleOuverts(ouverts, R), rang = la.indexOf(s);
  if (rang < 0) return { remercie: [], annonce: [] };
  return { remercie: la.slice(0, rang), annonce: la.slice(rang + 1) };
}

/** Ce que dit un forain : son texte, ses remerciements aux anciens, son annonce des nouveaux. Rien s'il est absent. */
export function dialogueForain(perso: string, ouverts: readonly string[], R: ReglesIle = R0): string | null {
  const s = standIleDe(perso, R);
  if (!s || !(perso in s.persos) || !standIleOuvert(s, ouverts)) return null;
  const v = voisinsIle(s, ouverts, R);
  const merci = v.remercie.length ? ` Un grand merci à ${v.remercie.map((x) => x.qui).join(', ainsi qu’à ')} pour l’accueil sur l’île !` : '';
  const annonce = v.annonce.length ? ` Du nouveau juste à côté : ${v.annonce.map((x) => x.nom).join(' et ')}. Vas-y de notre part !` : '';
  return `${s.persos[perso]}${merci}${annonce}`;
}

/** Le panneau du comptoir : ouvert ou fermé. */
export function panneauStand(id: string, ouverts: readonly string[], R: ReglesIle = R0): string | null {
  const s = R.stands.find((x) => x.id === id);
  if (!s) return null;
  return standIleOuvert(s, ouverts) ? `${s.nom.charAt(0).toUpperCase()}${s.nom.slice(1)} : ouvert ! Adresse-toi à ${s.qui}.` : s.ferme;
}
