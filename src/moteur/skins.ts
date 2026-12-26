// Les skins du joueur dans le monde ouvert (Corentin, 10/12/2026). Règles sans affichage.
// Un skin = l'apparence 3D d'une personne réelle du jeu, que le joueur porte à la place de son personnage.
// - Un skin n'est proposé que si le joueur possède une carte de la personne (n'importe laquelle). Il est gratuit.
// - Les skins sont filtrés par le personnage choisi au début (« lutteur » ou « lutteuse »).
// - Un skin dont le modèle 3D n'est pas encore rangé dans le jeu n'est pas proposé.
// - Carte à plusieurs personnes : le skin de celle(s) que le nom de la carte désigne ; une carte d'équipe n'en donne pas.
// - Team Warrior (une équipe) n'a pas de skin. Eric en a deux (tenue officielle, tenue Blackout).
// - Le skin ne change que le personnage en 3D : le buste des bulles de dialogue reste celui du joueur.
// - Si le skin porté n'est plus permis (carte perdue, fichier absent), le joueur retrouve son personnage.
// - Une tenue de nation (src/moteur/tenues-nation.ts) se porte comme un skin, avec le lutteur comme avec la lutteuse.
// La liste et les exceptions : REGLES.skins (config.ts).
import { REGLES } from './config';
import { personneDe } from './cartes-niveaux';
import { modeleAventurier } from './modeles-monde';
import { imageJoueur, type Tenue } from './tenues';
import { decouperModele, modeleNation, nationDeLaCarte, progresNation } from './tenues-nation';
import type { Avatar } from './monde';

const S = REGLES.skins;
const PERSONNES: readonly Skin[] = S.liste;
/** Un skin : une personne réelle, ou une tenue de nation (`nation` ; `sexe` absent : elle va aux deux personnages). */
export interface Skin { id: string; personne: string; modele: string; sexe?: 'lutteur' | 'lutteuse'; nom: string; nation?: string }

/** Les tenues de nation, dans l'ordre des nations du jeu. */
export const SKINS_NATIONS: readonly Skin[] = Object.entries(S.nations.noms).map(([nation, nom]) => ({
  id: `nation-${nation}`, personne: `nation-${nation}`, nation, nom, modele: modeleNation(REGLES.monde.modeles.tenues[S.nations.tenue].lutteur, nation) }));

/** Le modèle 3D d'un skin : celui de la personne ; pour une nation, la tenue du personnage du joueur, repeinte. */
export const modeleDuSkin = (s: Skin, avatar: Avatar | undefined): string =>
  s.nation ? modeleNation(REGLES.monde.modeles.tenues[S.nations.tenue][avatar ?? 'lutteur'], s.nation) : s.modele;

/** Ce qu'il faut savoir du joueur : son personnage, les cartes qu'il possède, les modèles 3D rangés dans le jeu. */
export interface ContexteSkins { avatar: Avatar | undefined; cartes: readonly string[]; fichiers: readonly string[] }

export const trouverSkin = (id: unknown): Skin | undefined => PERSONNES.find((s) => s.id === id) ?? SKINS_NATIONS.find((s) => s.id === id);

/**
 * Cette carte donne-t-elle le skin de la personne ? Ses cartes Créateur, Classique, Noël, Summer… Pour une carte dont
 * l'illustration montre plusieurs personnes : seulement celles que le nom de la carte désigne (`cartesAPlusieurs`).
 */
export const carteDeLaPersonne = (idCarte: string, personne: string): boolean =>
  S.cartesAPlusieurs[idCarte] ? S.cartesAPlusieurs[idCarte].includes(personne) : personneDe(idCarte) === personne;

/** Les skins d'une carte (pour sa fiche) : ceux de sa personne. Aucun pour un lutteur inventé ou une équipe. */
export const skinsDeLaCarte = (idCarte: string): Skin[] => PERSONNES.filter((s) => carteDeLaPersonne(idCarte, s.personne));

/** Pourquoi ce skin n'est pas proposé (null : il l'est). */
export function refusSkin(s: Skin, c: ContexteSkins): 'personnage' | 'carte' | 'modele' | null {
  if (s.sexe && c.avatar !== s.sexe) return 'personnage';
  if (s.nation ? !progresNation(s.nation, c.cartes).complete : !c.cartes.some((id) => carteDeLaPersonne(id, s.personne))) return 'carte';
  if (!c.fichiers.includes(decouperModele(modeleDuSkin(s, c.avatar)).base)) return 'modele';
  return null;
}

/** La tenue de nation d'une carte (pour sa fiche) ; rien pour une personne réelle ou une carte spéciale. */
export const tenueDeLaCarte = (idCarte: string): Skin | undefined => { const n = nationDeLaCarte(idCarte); return n ? SKINS_NATIONS.find((s) => s.nation === n) : undefined; };

/** Les skins de personnes proposés au joueur, dans l'ordre de l'écran (les tenues de nation : SKINS_NATIONS). */
export const skinsProposes = (c: ContexteSkins): Skin[] => PERSONNES.filter((s) => refusSkin(s, c) === null);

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

const modelePorte = (sauve: string | undefined, c: ContexteSkins): string | undefined => { const s = skinPorte(sauve, c); return s ? modeleDuSkin(s, c.avatar) : undefined; };

/**
 * Le modèle 3D du joueur : celui de son skin, sinon l'aventurier ou l'aventurière dans la tenue choisie au casier
 * (`casier`), sinon dans la tenue de la carte (`carte` : carteDuLieu).
 */
export const modeleDuJoueur = (sauve: string | undefined, c: ContexteSkins, carte?: string | null, casier?: string | null): string =>
  modelePorte(sauve, c) ?? modeleAventurier(c.avatar, carte, casier);

/**
 * Le modèle 3D du joueur au Tapis Libre contre l'ordinateur (Corentin, 25/12/2026 : « relier les cartes gagnées avec les skins
 * joués ») : son skin, sinon sa tenue du casier, sinon la tenue de sport (rien choisi : on lutte en tenue de lutte).
 */
export const modeleTapisSolo = (sauve: string | undefined, c: ContexteSkins, casier?: string | null): string =>
  modelePorte(sauve, c) ?? modeleAventurier(c.avatar, null, tenueSolo(casier));

/** La tenue avec laquelle on lutte sans skin : celle du casier, sinon la tenue de sport. */
const tenueSolo = (casier?: string | null): string => (casier && casier in REGLES.monde.modeles.tenueDuCasier ? casier : S.tenueTapis);

/** La photo de sa licence au Tapis Libre (dossier public) : la personne du skin porté, sinon son personnage dans sa tenue. */
export function photoTapisSolo(sauve: string | undefined, c: ContexteSkins, casier?: string | null): string {
  const s = skinPorte(sauve, c);
  return s && !s.nation ? imageSkin(s) : s ? imageJoueur(c.avatar ?? 'lutteur', S.nations.tenue as Tenue) : imageJoueur(c.avatar ?? 'lutteur', tenueSolo(casier) as Tenue);
}

/**
 * Les skins à annoncer quand on ouvre des cartes (Corentin, 25/12/2026) : ceux qu'une NOUVELLE carte permet de porter tout de
 * suite (ou la tenue d'une nation que cette carte complète), chacun une fois. Un double n'annonce rien, ni un skin sans modèle 3D ou réservé à l'autre personnage.
 */
export function skinsAnnonces(cartes: readonly { id: string; nouvelle: boolean }[], c: ContexteSkins): Skin[] {
  return [...PERSONNES, ...SKINS_NATIONS].filter((s) => cartes.some((x) => x.nouvelle && (s.nation ? nationDeLaCarte(x.id) === s.nation : carteDeLaPersonne(x.id, s.personne))) && refusSkin(s, c) === null);
}

/** L'image du skin à l'écran (dossier public) : le visage peint de la personne. */
export const imageSkin = (s: Skin): string => S.images[s.personne] ?? S.image.replace('{personne}', s.personne);
