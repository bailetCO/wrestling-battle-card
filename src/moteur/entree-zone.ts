// La zone d'entrée devant une porte (Corentin, 10/12/2026). Règles sans affichage ; chiffres : REGLES.monde.zoneEntree.
// Quand le joueur est tout près d'une porte (celle d'un bâtiment, ou le paillasson vert « Sortir » d'une salle), un
// rond apparaît au sol et se remplit comme une jauge. S'il y reste jusqu'au bout, il passe la porte (le même effet
// que le bouton « Entrer » ou « Sortir », qui reste là). S'il sort du rond, la jauge retombe.
// En arrivant par une porte, on est posé juste devant elle, de l'autre côté : cette porte-là est « désarmée » tant
// que le joueur ne s'en est pas éloigné une fois, sinon il repartirait aussitôt d'où il vient.
import { REGLES } from './config';
import type { Batiment, Position } from './monde';

const Z = REGLES.monde.zoneEntree;

export interface EtatZone {
  porte: string | null; // la porte dont la jauge se remplit (ou retombe)
  charge: number; // la jauge, en secondes passées dans le rond (0 à `duree`)
  desarmee: string | null; // la porte par laquelle on vient d'arriver : inactive tant qu'on ne s'en est pas éloigné
}
export const zoneVide = (): EtatZone => ({ porte: null, charge: 0, desarmee: null });

/** Cet élément a-t-il une zone d'entrée ? Les portes des bâtiments et les sorties des salles (pas les ponts ni les bateaux). */
// Un bâtiment qui ouvre d'abord sa fenêtre (Nexus : « Actions rapides » / « Entrer ») n'a pas de zone : on n'y entre pas en marchant.
export const aUneZone = (b: Pick<Batiment, 'interieur' | 'sortie' | 'choix'>): boolean => (!!b.interieur && !b.choix?.length) || !!b.sortie;

/** La porte dont le rond est sous les pieds du joueur (la plus proche, à moins de `rayon`), sinon null. */
export function porteSousLesPieds(pos: Position, batiments: readonly Batiment[], rayon: number = Z.rayon): Batiment | null {
  let meilleure: Batiment | null = null, dMin = rayon;
  for (const b of batiments) {
    if (!aUneZone(b)) continue;
    const d = Math.hypot(pos.x - b.porte.x, pos.z - b.porte.z);
    if (d <= dMin) { dMin = d; meilleure = b; }
  }
  return meilleure;
}

/** Le joueur vient d'arriver dans un lieu : la porte devant laquelle il est posé ne se réarme que s'il s'en éloigne. */
export function arriverZone(pos: Position, batiments: readonly Batiment[]): EtatZone {
  return { porte: null, charge: 0, desarmee: porteSousLesPieds(pos, batiments, Z.rayon + Z.margeRearme)?.id ?? null };
}

/**
 * Une image de plus (`dt` secondes). `fige` : une fenêtre est ouverte, rien ne se remplit. Renvoie le nouvel état,
 * et `entrer` : l'identifiant de la porte à passer quand la jauge est pleine (une seule fois).
 */
export function avancerZone(e: EtatZone, pos: Position, batiments: readonly Batiment[], dt: number, fige = false): { etat: EtatZone; entrer: string | null } {
  const t = Math.max(0, dt);
  let desarmee = e.desarmee;
  // Réarmement : le joueur s'est éloigné de la porte par laquelle il est arrivé (ou elle n'est plus là).
  if (desarmee) {
    const b = batiments.find((x) => x.id === desarmee);
    if (!b || Math.hypot(pos.x - b.porte.x, pos.z - b.porte.z) > Z.rayon + Z.margeRearme) desarmee = null;
  }
  const dessus = fige ? null : porteSousLesPieds(pos, batiments);
  if (dessus && dessus.id !== desarmee) {
    const charge = (e.porte === dessus.id ? e.charge : 0) + t;
    if (charge >= Z.duree) return { etat: { porte: null, charge: 0, desarmee }, entrer: dessus.id };
    return { etat: { porte: dessus.id, charge, desarmee }, entrer: null };
  }
  // Hors du rond : la jauge retombe vite.
  const charge = Math.max(0, e.charge - t * Z.retombe);
  return { etat: { porte: charge > 0 ? e.porte : null, charge, desarmee }, entrer: null };
}

/** La jauge, de 0 (vide) à 1 (pleine). */
export const jaugeZone = (e: EtatZone): number => Math.min(1, Math.max(0, e.charge / Z.duree));

/** La porte dont il faut montrer le rond au sol : celle devant laquelle est le joueur (bouton affiché), si elle est armée. */
export const zoneMontree = (e: EtatZone, devant: Pick<Batiment, 'id' | 'interieur' | 'sortie' | 'choix'> | null): string | null => (devant && aUneZone(devant) && devant.id !== e.desarmee ? devant.id : null);
