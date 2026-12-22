// Les mondes qui s'ouvrent l'un après l'autre (Corentin, 12/12/2026). Règles sans affichage ; chiffres et textes :
// REGLES.mondes (config.ts).
// - Les mondes (les aventures du Hall) se suivent dans un ordre (`ordre`). Le premier est toujours ouvert.
// - Mi-parcours du monde en cours (Saint-Barth : `pagesMiParcours` pages de l'album des îles complètes) : Darius
//   appelle le joueur sur sa montre, lui explique comment le rejoindre, et le guichet du monde suivant s'ouvre.
// - À l'arrivée, Darius fait une visite rapide, annonce qu'il aura bientôt besoin du joueur ici, puis le ramène au
//   Hall : le guichet se referme (visite faite), pour que le joueur retourne finir ses missions.
// - Fin de l'aventure du monde en cours (Saint-Barth : la mission du champion, qui demande aussi les cinq lutteurs de
//   l'Île des Lutteurs battus dans une même semaine, une première fois ; Corentin, 22/12/2026, « Les deux ») : le
//   guichet du monde suivant rouvre pour de bon, avec ses arènes, sa tour et ses quêtes.
// - La même règle s'enchaîne : il faut au moins le mi-parcours d'un monde pour débloquer la carte du suivant.
import { REGLES } from './config';

const M = REGLES.mondes;
/** Ce que la sauvegarde retient : monde → jour de sa visite guidée ; monde → jour où son aventure a été finie. */
export interface EtatMondes { visites: Record<string, string>; finis: Record<string, string> }
export const mondesVides = (): EtatMondes => ({ visites: {}, finis: {} });
/**
 * `libre` : le premier monde, ou une aventure hors de la chaîne. `ferme` : pas encore le mi-parcours du monde d'avant.
 * `invitation` : Darius a appelé, le guichet est ouvert pour la visite. `attente` : visite faite, guichet refermé
 * jusqu'à la fin du monde d'avant. `ouvert` : tout est permis.
 */
export type AccesMonde = 'libre' | 'ferme' | 'invitation' | 'attente' | 'ouvert';

const JOUR = /^\d{4}-\d{2}-\d{2}$/, ID = /^[a-z0-9-]{1,24}$/;
const jours = (x: unknown): Record<string, string> => {
  const r: Record<string, string> = {};
  if (x && typeof x === 'object') for (const [id, j] of Object.entries(x as Record<string, unknown>).slice(0, 40)) if (ID.test(id) && typeof j === 'string' && JOUR.test(j)) r[id] = j;
  return r;
};
/** Lecture d'une sauvegarde. Un monde inconnu (version plus récente) est gardé tel quel. */
export function lireMondes(x: unknown): EtatMondes | undefined {
  if (!x || typeof x !== 'object') return undefined;
  const b = x as Record<string, unknown>;
  return { visites: jours(b.visites), finis: jours(b.finis) };
}

/** Le monde d'avant dans la chaîne (null : le premier, ou une aventure hors de la chaîne). */
export function mondeAvant(id: string, ordre: readonly string[] = M.ordre): string | null {
  const i = ordre.indexOf(id);
  return i > 0 ? ordre[i - 1] : null;
}
/** Le monde d'après dans la chaîne (null : le dernier, ou hors de la chaîne). */
export function mondeApres(id: string, ordre: readonly string[] = M.ordre): string | null {
  const i = ordre.indexOf(id);
  return i >= 0 && i < ordre.length - 1 ? ordre[i + 1] : null;
}
/** Le mi-parcours de Saint-Barth : assez de pages de l'album des îles complètes. */
export const miParcoursSBH = (pagesFinies: number): boolean => pagesFinies >= M.pagesMiParcours;

/**
 * Où en est un monde. `mi` : le mi-parcours de chaque monde est-il atteint ? (Saint-Barth : miParcoursSBH.)
 * Un monde fini a forcément passé son mi-parcours.
 */
export function etatMonde(id: string, e: EtatMondes | undefined, mi: (monde: string) => boolean, ordre: readonly string[] = M.ordre): AccesMonde {
  const avant = mondeAvant(id, ordre);
  if (!avant) return 'libre';
  if (e?.finis[avant]) return 'ouvert';
  if (e?.visites[id]) return 'attente';
  // Le monde d'avant doit lui-même être accessible (chaîne) et à mi-parcours.
  const etatAvant = etatMonde(avant, e, mi, ordre);
  return (etatAvant === 'libre' || etatAvant === 'ouvert') && mi(avant) ? 'invitation' : 'ferme';
}
/** Le guichet du Hall laisse-t-il embarquer ? */
export const guichetMonde = (etat: AccesMonde): boolean => etat === 'libre' || etat === 'invitation' || etat === 'ouvert';
/** Les missions du monde (arènes, tour, quêtes) sont-elles actives ? Pendant la visite guidée : non. */
export const missionsActives = (etat: AccesMonde): boolean => etat === 'libre' || etat === 'ouvert';
/** L'onglet du monde dans la Collection : dès que Darius a appelé. */
export const ongletMonde = (etat: AccesMonde): boolean => etat !== 'ferme';

/** Le monde où Darius invite le joueur en ce moment (le premier en « invitation »), sinon null. */
export function invitationMonde(e: EtatMondes | undefined, mi: (monde: string) => boolean, ordre: readonly string[] = M.ordre): string | null {
  return ordre.find((id) => etatMonde(id, e, mi, ordre) === 'invitation') ?? null;
}
/** La visite guidée est faite : le guichet se referme. Déjà notée : le même état est rendu. */
export function noterVisite(e: EtatMondes | undefined, id: string, jour: string): EtatMondes {
  const b = e ?? mondesVides();
  return b.visites[id] ? b : { ...b, visites: { ...b.visites, [id]: jour } };
}
/** L'aventure d'un monde est finie (une fois pour toutes). `neuf` : c'est la première fois. */
export function noterFin(e: EtatMondes | undefined, id: string, jour: string): { etat: EtatMondes; neuf: boolean } {
  const b = e ?? mondesVides();
  return b.finis[id] ? { etat: b, neuf: false } : { etat: { ...b, finis: { ...b.finis, [id]: jour } }, neuf: true };
}

/** Les étapes de la visite guidée d'un monde : où Darius emmène le joueur, et ce qu'il dit. */
export const etapesVisite = (id: string): readonly { x: number; z: number; texte: string }[] => M.visites[id]?.etapes ?? [];
/** Ce que dit JARVIS devant le guichet d'un monde de la chaîne qui n'embarque pas ({nom} : l'aventure). */
export function texteGuichetMonde(etat: AccesMonde, nom: string): string | null {
  const t = etat === 'ferme' ? M.textes.ferme : etat === 'attente' ? M.textes.attente : null;
  return t ? t.replace('{nom}', nom).replace('{pages}', String(M.pagesMiParcours)) : null;
}
/** L'annonce de la fin de l'aventure : le monde suivant est ouvert pour de bon ({nom} : son aventure). */
export const texteFinAventure = (nom: string): string => M.textes.fin.replace('{nom}', nom);
