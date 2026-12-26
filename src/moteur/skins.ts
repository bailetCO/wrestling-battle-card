// Les skins du joueur dans le monde ouvert (Corentin, 10/12/2026). Règles sans affichage.
// Un skin = l'apparence 3D d'une personne réelle du jeu, que le joueur porte à la place de son personnage.
// - Un skin n'est proposé que si le joueur possède une carte de la personne (n'importe laquelle). Il est gratuit.
// - Les skins sont filtrés par le personnage choisi au début (« lutteur » ou « lutteuse »).
// - Un skin dont le modèle 3D n'est pas encore rangé dans le jeu n'est pas proposé.
// - Carte à plusieurs personnes : le skin de celle(s) que le nom de la carte désigne ; une carte d'équipe n'en donne pas.
// - Team Warrior (une équipe) n'a pas de skin. Eric en a deux (tenue officielle, tenue Blackout).
// - Le skin ne change que le personnage en 3D : le buste des bulles de dialogue reste celui du joueur.
// - Si le skin porté n'est plus permis (carte perdue, fichier absent), le joueur retrouve son personnage.
// La liste et les exceptions : REGLES.skins (config.ts).
import { REGLES } from './config';
import { personneDe } from './cartes-niveaux';
import { modeleAventurier } from './modeles-monde';
import { imageJoueur, type Tenue } from './tenues';
import type { Avatar } from './monde';

const S = REGLES.skins;
export type Skin = (typeof S.liste)[number];

/** Ce qu'il faut savoir du joueur : son personnage, les cartes qu'il possède, les modèles 3D rangés dans le jeu. */
export interface ContexteSkins { avatar: Avatar | undefined; cartes: readonly string[]; fichiers: readonly string[] }

export const trouverSkin = (id: unknown): Skin | undefined => S.liste.find((s) => s.id === id);

/**
 * Cette carte donne-t-elle le skin de la personne ? Ses cartes Créateur, Classique, Noël, Summer… Pour une carte dont
 * l'illustration montre plusieurs personnes : seulement celles que le nom de la carte désigne (`cartesAPlusieurs`).
 */
export const carteDeLaPersonne = (idCarte: string, personne: string): boolean =>
  S.cartesAPlusieurs[idCarte] ? S.cartesAPlusieurs[idCarte].includes(personne) : personneDe(idCarte) === personne;

/** Les skins d'une carte (pour sa fiche) : ceux de sa personne. Aucun pour un lutteur inventé ou une équipe. */
export const skinsDeLaCarte = (idCarte: string): Skin[] => S.liste.filter((s) => carteDeLaPersonne(idCarte, s.personne));

/** Pourquoi ce skin n'est pas proposé (null : il l'est). */
export function refusSkin(s: Skin, c: ContexteSkins): 'personnage' | 'carte' | 'modele' | null {
  if (c.avatar !== s.sexe) return 'personnage';
  if (!c.cartes.some((id) => carteDeLaPersonne(id, s.personne))) return 'carte';
  if (!c.fichiers.includes(s.modele)) return 'modele';
  return null;
}

/** Les skins proposés au joueur, dans l'ordre de l'écran. */
export const skinsProposes = (c: ContexteSkins): Skin[] => S.liste.filter((s) => refusSkin(s, c) === null);

/** Lecture d'une sauvegarde : un skin connu, ou rien. */
export const lireSkin = (x: unknown): string | undefined => trouverSkin(x)?.id;

/** Le skin vraiment porté : celui de la sauvegarde s'il est encore permis, sinon aucun (null). */
export function skinPorte(sauve: string | undefined, c: ContexteSkins): Skin | null {
  const s = trouverSkin(sauve);
  return s && refusSkin(s, c) === null ? s : null;
}

/** Le joueur met un skin (ou l'enlève avec null). Gratuit ; refusé si le skin n'est pas proposé. */
export function porterSkin(sauve: string | undefined, id: string | null, c: ContexteSkins): { skin: string | undefined; mis: boolean } {
  if (id === null) return { skin: undefined, mis: true };
  const s = trouverSkin(id);
  return s && refusSkin(s, c) === null ? { skin: s.id, mis: true } : { skin: sauve, mis: false };
}

/**
 * Le modèle 3D du joueur : celui de son skin, sinon l'aventurier ou l'aventurière dans la tenue choisie au casier
 * (`casier`), sinon dans la tenue de la carte (`carte` : carteDuLieu).
 */
export const modeleDuJoueur = (sauve: string | undefined, c: ContexteSkins, carte?: string | null, casier?: string | null): string =>
  skinPorte(sauve, c)?.modele ?? modeleAventurier(c.avatar, carte, casier);

/**
 * Le modèle 3D du joueur au Tapis Libre contre l'ordinateur (Corentin, 25/12/2026 : « relier les cartes gagnées avec les skins
 * joués ») : son skin, sinon sa tenue du casier, sinon la tenue de sport (rien choisi : on lutte en tenue de lutte).
 */
export const modeleTapisSolo = (sauve: string | undefined, c: ContexteSkins, casier?: string | null): string =>
  skinPorte(sauve, c)?.modele ?? modeleAventurier(c.avatar, null, tenueSolo(casier));

/** La tenue avec laquelle on lutte sans skin : celle du casier, sinon la tenue de sport. */
const tenueSolo = (casier?: string | null): string => (casier && casier in REGLES.monde.modeles.tenueDuCasier ? casier : S.tenueTapis);

/** La photo de sa licence au Tapis Libre (dossier public) : la personne du skin porté, sinon son personnage dans sa tenue. */
export function photoTapisSolo(sauve: string | undefined, c: ContexteSkins, casier?: string | null): string {
  const s = skinPorte(sauve, c);
  return s ? imageSkin(s) : imageJoueur(c.avatar ?? 'lutteur', tenueSolo(casier) as Tenue);
}

/**
 * Les skins à annoncer quand on ouvre des cartes (Corentin, 25/12/2026) : ceux qu'une NOUVELLE carte permet de porter tout de
 * suite, chacun une fois. Un double n'annonce rien, ni un skin sans modèle 3D ou réservé à l'autre personnage.
 */
export function skinsAnnonces(cartes: readonly { id: string; nouvelle: boolean }[], c: ContexteSkins): Skin[] {
  return S.liste.filter((s) => cartes.some((x) => x.nouvelle && carteDeLaPersonne(x.id, s.personne)) && refusSkin(s, c) === null);
}

/** L'image du skin à l'écran (dossier public) : le visage peint de la personne. */
export const imageSkin = (s: Skin): string => S.images[s.personne] ?? S.image.replace('{personne}', s.personne);
