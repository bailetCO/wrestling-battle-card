// Le ciel du monde ouvert (Corentin, 10/12/2026) : le soleil suit la date et l'heure du téléphone. Une journée du
// jeu dure `dureeJourHeures` heures réelles (4 h : six journées de jeu par jour). Le soleil est le vrai soleil des
// Caraïbes à la date du jour : il se lève à l'est, passe au sud (ou presque au zénith en été) et se couche à
// l'ouest ; les journées sont plus courtes en hiver. Aucune image ici : seulement les règles. Chiffres : REGLES.monde.ciel.
import { REGLES } from './config';

export type Creneau = 'matin' | 'jour' | 'soir' | 'nuit';

export interface Ciel {
  heure: number; // l'heure du jeu, de 0 à 24 (12 = le soleil au plus haut)
  lever: number; coucher: number; // les heures du jeu où le soleil se lève et se couche, ce jour-là
  creneau: Creneau;
  azimut: number; // où est le soleil, en degrés depuis le nord, dans le sens des aiguilles (90 = est, 180 = sud, 270 = ouest)
  hauteur: number; // sa hauteur au-dessus de l'horizon, en degrés (négative la nuit)
  lumiere: number; // la part de jour, de 0 (nuit noire) à 1 (plein jour), en douceur à l'aube et au crépuscule
  dore: number; // la part de lumière dorée (soleil bas), de 0 à 1
  astre: 'soleil' | 'lune'; // ce qui éclaire et fait les ombres
  force: number; // la force de cet astre, de 0 à 1 (elle passe par 0 quand le soleil cède la place à la lune)
  // La direction vers l'astre (x vers l'est, y vers le haut, z vers le sud) : les ombres partent à l'opposé.
  vers: { x: number; y: number; z: number };
}

const RAD = Math.PI / 180;
const borne = (v: number) => Math.min(1, Math.max(0, v));
const lisse = (v: number) => { const t = borne(v); return t * t * (3 - 2 * t); };

/** L'heure du jeu (0 à 24) : l'heure réelle du téléphone, accélérée (une journée de jeu toutes les 4 h). */
export function heureDuJeu(date: Date): number {
  const D = REGLES.monde.ciel.dureeJourHeures;
  const reel = date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;
  return ((reel % D) / D) * 24;
}

/** Le rang du jour dans l'année (1 = 1er janvier). */
export function jourDeLAnnee(date: Date): number {
  return Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(date.getFullYear(), 0, 0)) / 86400000);
}

/** Le ciel à une date et une heure du téléphone. */
export function cielDe(date: Date): Ciel {
  const K = REGLES.monde.ciel, lat = K.latitude * RAD;
  const heure = heureDuJeu(date);
  // L'inclinaison du soleil selon la saison (+23,44° au solstice de juin, −23,44° à celui de décembre).
  const decl = -23.44 * RAD * Math.cos((2 * Math.PI * (jourDeLAnnee(date) + 10)) / 365);
  const demiJour = Math.acos(-Math.tan(lat) * Math.tan(decl)) / RAD / 15; // en heures
  const lever = 12 - demiJour, coucher = 12 + demiJour;
  const h = (heure - 12) * 15 * RAD; // l'angle du soleil depuis midi
  const sinHaut = Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(h);
  const hauteur = Math.asin(sinHaut) / RAD;
  // Vers l'est, vers le nord : la direction du soleil à plat.
  const est = -Math.cos(decl) * Math.sin(h), nord = Math.cos(lat) * Math.sin(decl) - Math.sin(lat) * Math.cos(decl) * Math.cos(h);
  const azimut = (Math.atan2(est, nord) / RAD + 360) % 360;
  const C = K.creneaux;
  const creneau: Creneau = heure >= lever - C.aube && heure < lever + C.matin ? 'matin'
    : heure >= lever + C.matin && heure < coucher - C.soir ? 'jour'
      : heure >= coucher - C.soir && heure < coucher + C.crepuscule ? 'soir' : 'nuit';
  const lumiere = lisse((hauteur + K.penombre) / (2 * K.penombre));
  const dore = lumiere * borne(1 - (hauteur - K.dore[0]) / (K.dore[1] - K.dore[0]));
  // Le soleil éclaire tant qu'il fait un peu jour ; ensuite la lune, à l'opposé dans le ciel.
  const astre = hauteur > -K.penombre ? 'soleil' : 'lune';
  const force = astre === 'soleil' ? lumiere : lisse((-hauteur - K.penombre) / K.penombre) * K.lune;
  // Un astre trop bas ferait des ombres sans fin : on ne descend pas sous `hauteurMin`.
  const haut = Math.max(K.hauteurMin, astre === 'soleil' ? hauteur : -hauteur) * RAD, a = (astre === 'soleil' ? azimut : azimut + 180) * RAD;
  return { heure, lever, coucher, creneau, azimut, hauteur, lumiere, dore, astre, force,
    vers: { x: Math.sin(a) * Math.cos(haut), y: Math.sin(haut), z: -Math.cos(a) * Math.cos(haut) } };
}

/** Le nom d'un créneau, et la phrase annoncée quand on y entre. */
export const NOMS_CRENEAUX: Record<Creneau, { nom: string; annonce: string; signe: string }> = {
  matin: { nom: 'Matin', annonce: 'Le jour se lève', signe: '🌅' },
  jour: { nom: 'Jour', annonce: 'Le soleil est haut', signe: '☀️' },
  soir: { nom: 'Soir', annonce: 'Le soir tombe', signe: '🌇' },
  nuit: { nom: 'Nuit', annonce: 'La nuit est là', signe: '🌙' },
};
