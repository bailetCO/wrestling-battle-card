// Les véhicules et leur stand (Corentin, 14/12/2026 ; plan : docs/monde-ouvert/plan-5-idees-iphone.md § 4). Règles
// sans affichage ; chiffres et textes : REGLES.monde.vehicules ; catalogue (véhicules, allures) : REGLES.equipements.
// - Un véhicule se débloque par une quête de sa destination (le quad : mission 15 de Saint-Barth ; la trottinette :
//   offerte à New York ; le skate : le skateur de Washington Square ; la pirogue : le pêcheur du Port de Saint-Barth).
//   Débloqué, il roule gratuitement dans sa destination.
// - Le stand (Port de l'Île principale, New York) ne vend que les véhicules déjà débloqués : 500 pièces, et le véhicule
//   roule alors sur toutes les cartes. Un véhicule « à venir » (vélo, buggy, 4×4 du rallye) n'est jamais montré.
// - On roule dehors seulement : jamais dans une salle (un lieu à murs) ni sur un pont.
// - Plusieurs véhicules utilisables ici : le joueur choisit (rester appuyé sur le bouton Véhicule) ; sinon le premier.
import { REGLES } from './config';
import type { Lieu } from './monde';
import { equipement, type EtatEquipements } from './equipements';

const V = () => REGLES.monde.vehicules;
type LieuRoule = Pick<Lieu, 'decor' | 'limite'> & { id?: string };

/** Ce que le garage du joueur sait : les véhicules débloqués par les quêtes, ceux achetés au stand (utilisables
 *  partout), et celui qu'il a choisi. */
export interface Garage { debloques: readonly string[]; partout: readonly string[]; choisi?: string | null; essai?: boolean }

// Le garage d'essai (Corentin, 15/12/2026) : dans l'aperçu d'essai seulement (jamais pour les joueurs ni pour le compte
// administrateur de la version de test), tous les véhicules du catalogue, « à venir » compris, sont déjà achetés :
// ils roulent partout et le stand les montre tous comme achetés.
/** Un véhicule visible pour ce garage : jamais un « à venir », sauf dans le garage d'essai. */
const visible = (o: { avenir?: boolean }, g: Garage): boolean => !o.avenir || !!g.essai;
/** Le garage de l'aperçu d'essai : tout débloqué, tout acheté (utilisable partout). */
export function garageEssai(choisi: string | null = null): Garage {
  const tous = tousLesVehicules().map((o) => o.id);
  return { debloques: tous, partout: tous, choisi, essai: true };
}

/** Les véhicules débloqués : la trottinette (offerte), le quad (mission 15 de Saint-Barth, `quad`), et chaque véhicule
 *  reçu par une quête annexe d'équipement (le skate, la pirogue : il est dans `possede`). */
export function vehiculesDebloques(e: EtatEquipements | undefined, quad: boolean): string[] {
  const recus = (e?.possede ?? []).filter((id) => equipement(id)?.type === 'vehicule');
  return [...new Set(['trottinette', ...(quad ? ['quad'] : []), ...recus])];
}

/** Les véhicules du catalogue, dans l'ordre (les « à venir » compris). */
export const tousLesVehicules = () => REGLES.equipements.objets.filter((o) => o.type === 'vehicule');

/** La destination d'un lieu : celles listées (`destinations`), sinon une ville est aux USA, le reste à Saint-Barth. */
export function destinationDuLieu(lieu: LieuRoule | null | undefined): string | null {
  if (!lieu) return null;
  return (lieu.id && (V().destinations as Record<string, string>)[lieu.id]) || (lieu.decor === 'ville' ? 'usa' : 'sbh');
}

/** On roule ici ? Dehors seulement : ni dans une salle, ni sur un pont. */
export const dehorsRoulable = (lieu: LieuRoule | null | undefined): boolean => !!lieu && !lieu.limite && lieu.decor !== 'pont';

/** Les véhicules utilisables ici : achetés au stand (partout), ou débloqués et dans leur destination. */
export function vehiculesIci(lieu: LieuRoule | null | undefined, g: Garage): string[] {
  if (!dehorsRoulable(lieu)) return [];
  const ici = destinationDuLieu(lieu);
  return tousLesVehicules().filter((o) => visible(o, g) && (g.partout.includes(o.id) || (g.debloques.includes(o.id) && o.destination === ici))).map((o) => o.id);
}

/** Le véhicule pris par le bouton ici : celui choisi s'il roule ici, sinon le premier utilisable (null : aucun). */
export function vehiculeIci(lieu: LieuRoule | null | undefined, g: Garage): string | null {
  const l = vehiculesIci(lieu, g);
  return g.choisi && l.includes(g.choisi) ? g.choisi : (l[0] ?? null);
}

/** Un article du stand : un véhicule débloqué, et s'il est déjà utilisable partout. */
export interface OffreStand { id: string; nom: string; phrase: string; image: string; prix: number; achete: boolean }
/** Le stand ne montre que les véhicules débloqués par les quêtes (jamais ceux « à venir »). */
export function offreStand(g: Garage): OffreStand[] {
  return tousLesVehicules().filter((o) => visible(o, g) && g.debloques.includes(o.id))
    .map((o) => ({ id: o.id, nom: o.nom, phrase: o.phrase ?? '', image: o.skins[0]?.image ?? '', prix: V().prix, achete: g.partout.includes(o.id) }));
}

export type RefusStand = 'bloque' | 'deja' | 'pieces';
/** Acheter au stand : le véhicule doit être débloqué, pas déjà acheté, et payé (500 pièces). */
export function acheterVehicule(g: Garage, id: string, pieces: number): { ok: true; partout: string[]; pieces: number } | { ok: false; raison: RefusStand; manque: number } {
  const o = equipement(id);
  if (!o || o.type !== 'vehicule' || !visible(o, g) || !g.debloques.includes(id)) return { ok: false, raison: 'bloque', manque: 0 };
  if (g.partout.includes(id)) return { ok: false, raison: 'deja', manque: 0 };
  if (pieces < V().prix) return { ok: false, raison: 'pieces', manque: V().prix - pieces };
  return { ok: true, partout: [...g.partout, id], pieces: pieces - V().prix };
}

/** Le bouton Véhicule : un appui court monte ou descend ; rester appuyé (`appuiLongMs`) ouvre le choix du véhicule. */
export const appuiVehicule = (ms: number): 'court' | 'long' => (ms >= V().appuiLongMs ? 'long' : 'court');

/** Le choix du véhicule : seulement un véhicule utilisable ici (sinon rien ne change). */
export function choisirVehicule(lieu: LieuRoule | null | undefined, g: Garage, id: string): string | null {
  return vehiculesIci(lieu, g).includes(id) ? id : (g.choisi ?? null);
}

/** Le garage tiré de la sauvegarde des équipements, et des déblocages vus par la page (quêtes). */
export const garageDe = (e: EtatEquipements | undefined, debloques: readonly string[]): Garage => ({ debloques, partout: e?.partout ?? [], choisi: e?.vehicule ?? null });
