// La carte « USA » du hall : New York (Corentin, 10/12/2026). Une grande carte, Manhattan entier en version stylisée.
// Tout est calculé par les règles (src/moteur/ville.ts) d'après les chiffres de REGLES.monde.newYork : le
// quadrillage des rues, les pâtés de maisons, Central Park, Broadway, les bords fermés.
// Les lieux utiles sont ceux de l'archipel, repris tels quels (mêmes identifiants, mêmes fenêtres, mêmes
// intérieurs) : seule leur place change. C'est la base commune des futures cartes.
import { REGLES } from '../moteur/config';
import { arrondir } from '../moteur/relief';
import { construireVille } from '../moteur/ville';
import { CHAMPIONS_ARENES } from '../moteur/tour';
import { stationsMetro } from '../moteur/metro';
import type { Batiment, Lieu } from '../moteur/monde';
import { toitNewYork } from '../moteur/parachute';
import { maison, perso, standVehicules } from './ile-principale';

const V = REGLES.monde.newYork, TOUR = REGLES.tour;
/** Les personnages des missions des USA (src/moteur/traces.ts), dans ce lieu. */
const persosUsa = (lieu: 'newyork' | 'tour'): Batiment[] => REGLES.traces.persosUsa.filter((q) => q.lieu === lieu).map((q) => perso(q.id, q.nom, q.x, q.z, q.cote, q.texte));
export const VILLE_NEW_YORK = construireVille();

/** Un élément de l'archipel repris à New York : le même, à une autre place, sa porte du côté voulu. */
function repris(source: Batiment, e: (typeof V.lieux)[number]): Batiment {
  const pose = maison(source.id, e.nom ?? source.nom, source.ecran, e.x, e.z, source.l, source.p, source.h, e.cote);
  return { ...source, nom: pose.nom, x: e.x, z: e.z, porte: source.plat && source.rond ? { x: e.x, z: e.z } : pose.porte };
}

/** Le hall de la Tour des Champions universitaires : l'hôtesse et les quatre épreuves. On en ressort à New York. */
export function construireHallTour(): Lieu {
  const H = TOUR.hall, X = TOUR.textes, K = TOUR.chambre;
  const choix = (mode: string) => [{ nom: X.combattre, action: 'tourCombat' as const, arg: mode }, { nom: X.equipe, action: 'tourEquipe' as const, arg: mode }];
  return {
    id: TOUR.lieu, nom: TOUR.court, limite: { l: H.l, p: H.p }, depart: { x: 0, z: H.p / 2 - 4 }, dehors: { lieu: 'newyork', objet: TOUR.batiment },
    objets: [
      perso(H.accueil.id, H.accueil.nom, H.accueil.x, H.accueil.z, 'sud', X.accueil),
      ...H.epreuves.map((e) => maison(e.id, e.nom, null, e.x, e.z, e.l, e.p, e.h, 'sud', { dialogue: { qui: e.nom, texte: X[e.mode as 'tableau' | 'etages' | 'sansFilet'] }, objet: true, choix: choix(e.mode) })),
      // L'ascenseur des chambres : fermé sans la clé de l'étage 100 (l'écran du monde ne montre que l'un des deux).
      { ...maison(K.porte.ferme, K.porte.nom, null, K.porte.x, K.porte.z, K.porte.l, K.porte.p, 0.05, 'ouest', { plat: true, dialogue: { qui: K.porte.nom, texte: K.textes.fermee }, objet: true }), porte: { x: K.porte.x, z: K.porte.z } },
      { ...maison(K.porte.id, K.porte.nom, null, K.porte.x, K.porte.z, K.porte.l, K.porte.p, 0.05, 'ouest', { plat: true, interieur: K.lieu }), porte: { x: K.porte.x, z: K.porte.z } },
      maison('sortie', 'Sortie', null, 0, H.p / 2 - 0.2, 1.8, 0.4, 0.05, 'nord', { sortie: true, plat: true }),
      ...persosUsa('tour'),
    ],
  };
}

/** Les six gares du métro : un quai, la contrôleuse devant les barrières (sa phrase et sa roulette : l'écran du monde). */
export function construireGares(): Lieu[] {
  const G = V.metro.gare, K = V.metro.controleuse;
  return stationsMetro(VILLE_NEW_YORK).map((s) => ({
    id: s.gare, nom: `${s.nom} · n° ${s.numero}`, limite: { l: G.l, p: G.p }, depart: { x: 0, z: G.p / 2 - 3.8 }, dehors: { lieu: 'newyork', objet: s.id },
    objets: [
      perso(K.id, K.nom, K.x, -G.p / 2 + K.recul, 'sud', '…'),
      maison('sortie', 'Sortie', null, 0, G.p / 2 - 0.2, 1.8, 0.4, 0.05, 'nord', { sortie: true, plat: true }),
    ],
  }));
}

/** La chambre de l'étage 100 (grande montée) : le lit, la fenêtre, le carnet. On en ressort dans le hall de la tour. */
export function construireChambreTour(): Lieu {
  const C = TOUR.chambre, X = C.textes;
  return {
    id: C.lieu, nom: C.nom, limite: { l: C.l, p: C.p }, depart: { x: 0, z: C.p / 2 - 4 }, dehors: { lieu: TOUR.lieu, objet: C.porte.id },
    objets: [
      maison(C.lit.id, C.lit.nom, null, C.lit.x, C.lit.z, 1.3, 2.2, 0.6, 'est', { dialogue: { qui: C.lit.nom, texte: X.lit }, objet: true }),
      { ...maison(C.vue.id, C.vue.nom, null, C.vue.x, C.vue.z, 1.8, 1.8, 0.05, 'sud', { rond: true, plat: true, dialogue: { qui: C.vue.nom, texte: X.vue }, objet: true }), porte: { x: C.vue.x, z: C.vue.z } },
      // Le carnet : son texte (où en est le joueur) est écrit par l'écran du monde.
      maison(C.carnet.id, C.carnet.nom, null, C.carnet.x, C.carnet.z, 1.9, 0.55, 1.4, 'sud', { dialogue: { qui: C.carnet.nom, texte: '…' }, objet: true }),
      maison('sortie', 'Sortie', null, 0, C.p / 2 - 0.2, 1.8, 0.4, 0.05, 'nord', { sortie: true, plat: true }),
    ],
  };
}

/** Les panneaux « route barrée » : un devant chaque pont et chaque tunnel, trois devant l'autoroute du nord. */
function panneaux(): Batiment[] {
  const P = V.panneaux, v = VILLE_NEW_YORK, dire = (t: string, nom: string) => t.replace('{nom}', nom);
  const un = (id: string, nom: string, x: number, z: number, l: number, p: number, cote: 'sud' | 'est' | 'ouest', texte: string): Batiment =>
    maison(id, nom, null, x, z, l, p, P.h, cote, { dialogue: { qui: nom, texte }, objet: true });
  return [
    ...[...v.ponts, ...v.tunnels].map((q, i) => {
      const pont = q.cote === 1, face = q.x - q.cote * (pont ? V.barrage.pont : V.barrage.tunnel);
      return un(`ny-panneau-${i}`, dire(P.nom, q.nom), face - q.cote * P.recul, q.z + P.cote, P.p, P.l, pont ? 'ouest' : 'est', dire(pont ? P.pont : P.tunnel, q.nom));
    }),
    ...P.autoroute.map((x, i) => un(`ny-panneau-nord-${i}`, P.nomAutoroute, x + P.cote, V.barriere.z + V.barriere.epaisseur / 2 + P.reculAutoroute, P.l, P.p, 'sud', P.autoroute_texte)),
  ];
}

/** Le parachute (14/12/2026 ; src/moteur/parachute.ts) : l'ascenseur du toit, au pied du plus haut gratte-ciel près
 *  de l'héliport, et Darius à côté (sa quête annexe donne la toile WBC ; son texte est écrit par l'écran du monde). */
function toitEtDarius(): Batiment[] {
  const T = REGLES.monde.parachute.toit, t = toitNewYork(VILLE_NEW_YORK.immeubles);
  if (!t) return [];
  return [
    maison(T.id, T.nom, null, t.porte.x, t.porte.z, T.l, T.p, T.h, 'sud', { dialogue: { qui: T.nom, texte: `${Math.round(t.toit.y)} mètres plus haut, tout Manhattan.` }, objet: true, choix: [{ nom: REGLES.monde.parachute.mots.toit, action: 'toit' }] }),
    perso(T.darius.id, T.darius.nom, t.porte.x + T.darius.ecart, t.porte.z + 0.4, 'sud', 'Le toit, Coach. Tu ne regrettes jamais la vue.'),
    // Le stand de véhicules de New York (14/12/2026 ; src/moteur/vehicules.ts), à l'ouest de l'ascenseur du toit.
    standVehicules(REGLES.monde.vehicules.stands.ny.id, t.porte.x + REGLES.monde.vehicules.stands.ny.ecartToit, t.porte.z + 0.4),
  ];
}

/** New York, avec les éléments repris des lieux de l'archipel (`sources` : ces lieux, déjà construits). */
export function construireNewYork(sources: Record<string, Lieu>): Lieu {
  const H = V.heliport;
  const objets: Batiment[] = [
    // L'héliport de la pointe sud : l'hélicoptère et la borne ramènent au Hall d'accueil.
    maison(H.helico.id, H.helico.nom, null, H.helico.x, H.helico.z, H.helico.taille, H.helico.taille, 1.6, 'ouest', { rond: true, choix: [{ nom: 'Retourner au Hall', action: 'hall' }] }),
    maison(H.borne.id, H.borne.nom, null, H.borne.x, H.borne.z, H.borne.l, H.borne.p, H.borne.h, 'nord', { choix: [{ nom: 'Retourner au Hall', action: 'hall' }] }),
    // La Tour des Champions universitaires (règles : src/moteur/tour.ts) : on entre dans son hall.
    maison(TOUR.batiment, TOUR.nom, null, TOUR.place.x, TOUR.place.z, TOUR.place.l, TOUR.place.p, TOUR.place.h, TOUR.place.cote as 'sud', { interieur: TOUR.lieu }),
    ...V.lieux.flatMap((e) => {
      const source = sources[e.de]?.objets.find((b) => b.id === e.id);
      return source ? [repris(source, e)] : [];
    }),
    ...panneaux(),
    // Les habitants : ils parlent de leur quartier et donnent un repère.
    ...V.habitants.map((h) => perso(h.id, h.nom, h.x, h.z, h.cote as 'sud', h.texte)),
    // Les champions de quartier (règles : src/moteur/tour.ts) : chacun devant son arène, sur le trottoir du sud. Son
    // texte et ses choix sont écrits par l'écran du monde.
    ...CHAMPIONS_ARENES.flatMap((c) => {
      const a = VILLE_NEW_YORK.immeubles.find((b) => b.arene === c.arene);
      return a ? [perso(c.id, `${c.nom}, champion de ${c.quartier}`, a.x, a.z + a.p / 2 + V.arene.recul, 'sud', '…')] : [];
    }),
    // Les entrées de métro (règles : src/moteur/metro.ts) : une par arène et une à la tour. On y descend dans sa gare.
    ...stationsMetro(VILLE_NEW_YORK).map((s) => maison(s.id, s.nom, null, s.x, s.z, V.metro.l, V.metro.p, V.metro.h, 'sud', { interieur: s.gare, verbe: `Descendre · ${s.nom}` })),
    ...persosUsa('newyork'),
    ...toitEtDarius(),
  ];
  return {
    id: 'newyork', nom: VILLE_NEW_YORK.nom, decor: 'ville', limite: null, terrain: VILLE_NEW_YORK.terrain, ville: VILLE_NEW_YORK,
    chemins: VILLE_NEW_YORK.allees.map((c) => arrondir(c, false)), // les allées de Central Park, en courbe douce
    depart: VILLE_NEW_YORK.depart, objets,
  };
}
