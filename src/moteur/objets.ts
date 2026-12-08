// Objets de lutteur (Corentin, 05/12/2026) : gagnés aux événements, posés sur une carte Lutteur, retirables.
// Quatre emplacements, un objet chacun : maillot, tête (écouteurs ou casque), outil d'entraînement (corde à
// sauter, poids lesté ou serviette mouillée) et chaussures (05/12/2026). Chaque objet a 3 niveaux. Sans affichage ; chiffres dans
// REGLES.objets. Ils comptent partout (ordinateur, en ligne, tournois).

import { ACTIONS, REGLES } from './config';
import type { DefLutteur, Famille, IdAction } from './types';

const O = REGLES.objets;

export type SorteObjet = 'maillot' | 'ecouteurs' | 'casque' | 'corde' | 'poids' | 'serviette' | 'chaussures';
export type Emplacement = 'maillot' | 'tete' | 'outil' | 'pieds';
export type NiveauObjet = 1 | 2 | 3;
// Collections d'objets à bonus de série (Nemea, puis Noël le 06/12/2026) ; les objets classiques n'en ont pas.
export type MarqueObjet = 'nemea' | 'noel' | 'yalouz';
export const MARQUES_OBJET: MarqueObjet[] = ['nemea', 'noel', 'yalouz'];

export interface Objet {
  sorte: SorteObjet;
  niveau: NiveauObjet;
  famille?: Famille; // maillot seulement
  marque?: MarqueObjet; // objet Nemea ou Noël : même effet que l'objet classique, plus le bonus de série
}

// Objets posés sur une carte. `case` : case du deck (0 à 3) choisie pour un maillot de niveau I ou II.
export interface ObjetsCarte {
  maillot?: string;
  case?: number;
  tete?: string;
  outil?: string;
  pieds?: string;
}

export const FAMILLES_OBJET: Famille[] = ['attaque', 'defense', 'contre', 'feinte'];
export const EMPLACEMENT_DE: Record<SorteObjet, Emplacement> = {
  maillot: 'maillot', ecouteurs: 'tete', casque: 'tete', corde: 'outil', poids: 'outil', serviette: 'outil', chaussures: 'pieds',
};
export const EMPLACEMENTS: Emplacement[] = ['maillot', 'tete', 'outil', 'pieds'];

// Identifiant d'un objet : « maillot-contre-2 », « casque-1 », « corde-3 » ; objet Nemea : « nemea-casque-1 ».
export const idObjet = (o: Objet) =>
  `${o.marque ? `${o.marque}-` : ''}${o.sorte === 'maillot' ? `maillot-${o.famille}-${o.niveau}` : `${o.sorte}-${o.niveau}`}`;

export function lireObjet(id: string): Objet | null {
  const m0 = MARQUES_OBJET.find((k) => id.startsWith(`${k}-`));
  const x = m0 ? id.slice(m0.length + 1) : id;
  const marque = m0 ? { marque: m0 } : {};
  const m = /^maillot-(attaque|defense|contre|feinte)-([123])$/.exec(x);
  if (m) return { sorte: 'maillot', famille: m[1] as Famille, niveau: Number(m[2]) as NiveauObjet, ...marque };
  const n = /^(ecouteurs|casque|corde|poids|serviette|chaussures)-([123])$/.exec(x);
  return n ? { sorte: n[1] as SorteObjet, niveau: Number(n[2]) as NiveauObjet, ...marque } : null;
}

// Objets classiques (12 maillots, puis tête, outils et chaussures), dans l'ordre d'affichage.
export const OBJETS_CLASSIQUES: string[] = [
  ...FAMILLES_OBJET.flatMap((f) => O.niveaux.map((n) => idObjet({ sorte: 'maillot', famille: f, niveau: n }))),
  ...(['ecouteurs', 'casque', 'corde', 'poids', 'serviette', 'chaussures'] as const).flatMap((s) => O.niveaux.map((n) => idObjet({ sorte: s, niveau: n }))),
];
// Objets Nemea : les mêmes 30, marqués Nemea (gagnés à l'événement Nemea à partir du 26/12/2026).
export const OBJETS_NEMEA: string[] = OBJETS_CLASSIQUES.map((id) => `nemea-${id}`);
// Objets Noël (Corentin, 06/12/2026) : les mêmes 30, marqués Noël (récompenses de l'événement de Noël).
export const OBJETS_NOEL: string[] = OBJETS_CLASSIQUES.map((id) => `noel-${id}`);
// Objets Yalouz (Corentin, 08/12/2026) : les mêmes 30, à la marque Yalouz (stand Yalouz du 1er au 15 janvier 2027).
export const OBJETS_YALOUZ: string[] = OBJETS_CLASSIQUES.map((id) => `yalouz-${id}`);
export const TOUS_LES_OBJETS: string[] = [...OBJETS_CLASSIQUES, ...OBJETS_NEMEA, ...OBJETS_NOEL, ...OBJETS_YALOUZ];
export const estNemea = (id: string | undefined) => !!id && lireObjet(id)?.marque === 'nemea';
export const estNoel = (id: string | undefined) => !!id && lireObjet(id)?.marque === 'noel';
export const marqueObjet = (id: string | undefined): MarqueObjet | undefined => (id ? lireObjet(id)?.marque : undefined);

// Paliers du bonus de série de chaque collection (REGLES.objets.serieNemea, serieNoel).
export const PALIERS_SERIE: Record<MarqueObjet, readonly { objets: number; endurance: number; force: number }[]> = { nemea: O.serieNemea, noel: O.serieNoel, yalouz: O.serieYalouz };

// Bonus de série d'une collection sur une carte : le palier le plus haut atteint, ou null.
export function bonusSerie(ob: ObjetsCarte | null | undefined, marque: MarqueObjet): { nb: number; endurance: number; force: number } | null {
  const v = objetsCarteValides(ob);
  const nb = v ? EMPLACEMENTS.filter((e) => marqueObjet(v[e]) === marque).length : 0;
  const palier = [...PALIERS_SERIE[marque]].reverse().find((p) => nb >= p.objets);
  return palier ? { nb, endurance: palier.endurance, force: palier.force } : null;
}
export const bonusSerieNemea = (ob: ObjetsCarte | null | undefined) => bonusSerie(ob, 'nemea');

// Le maillot I ou II agit sur une case du deck : il faut la choisir en le posant.
export const demandeCase = (o: Objet) => o.sorte === 'maillot' && O.maillotCase[o.niveau] > 0;

// Objets posés valides : objets connus, au bon emplacement, case 0 à 3 pour un maillot I ou II.
export function objetsCarteValides(v: unknown): ObjetsCarte | null {
  if (!v || typeof v !== 'object') return null;
  const b = v as Record<string, unknown>;
  const r: ObjetsCarte = {};
  for (const e of EMPLACEMENTS) {
    const id = b[e];
    const o = typeof id === 'string' ? lireObjet(id) : null;
    if (o && EMPLACEMENT_DE[o.sorte] === e) r[e] = id as string;
  }
  if (r.maillot && demandeCase(lireObjet(r.maillot)!)) {
    const k = b.case;
    if (typeof k === 'number' && Number.isInteger(k) && k >= 0 && k <= 3) r.case = k;
    else delete r.maillot;
  }
  return r.maillot || r.tete || r.outil || r.pieds ? r : null;
}

// La carte avec ses objets : à appliquer APRÈS le deck (le maillot I/II vise une case du deck).
export function avecObjets(def: DefLutteur, objets: ObjetsCarte | null | undefined): DefLutteur {
  const ob = objetsCarteValides(objets);
  if (!ob) return def;
  const r: DefLutteur = { ...def };
  if (ob.maillot) {
    const m = lireObjet(ob.maillot)!;
    // Endurance rendue quand l'action réussit (06/12/2026, choix de Corentin ; avant : coût baissé).
    const surCase = O.maillotCase[m.niveau];
    const surFamille = O.maillotFamille[m.niveau];
    const rendue: Partial<Record<IdAction, number>> = { ...(r.enduranceRendue ?? {}) };
    if (surCase > 0 && ob.case !== undefined) {
      const a = r.actions[ob.case];
      if (a) rendue[a] = (rendue[a] ?? 0) + surCase;
    }
    if (surFamille > 0) {
      const liste = [...new Set([...r.actions, ...r.actionsPossibles])];
      for (const a of liste) if (ACTIONS[a].famille === m.famille) rendue[a] = (rendue[a] ?? 0) + surFamille;
    }
    r.enduranceRendue = rendue;
  }
  if (ob.tete) {
    const t = lireObjet(ob.tete)!;
    if (t.sorte === 'casque') r.bonusZoneRouge = (r.bonusZoneRouge ?? 0) + O.casque[t.niveau];
    else r.zoneVerteEnPlus = (r.zoneVerteEnPlus ?? 0) + O.ecouteurs[t.niveau];
  }
  if (ob.outil) {
    const o = lireObjet(ob.outil)!;
    if (o.sorte === 'corde') r.enduranceMax += O.corde[o.niveau];
    else if (o.sorte === 'poids') r.force += O.poids[o.niveau];
    else r.recuperation = Math.round((r.recuperation + O.serviette[o.niveau]) * 1000) / 1000;
  }
  if (ob.pieds) r.precisionAttaque = (r.precisionAttaque ?? 0) + O.chaussures[lireObjet(ob.pieds)!.niveau];
  // Chaque collection donne son propre bonus de série (2 Nemea + 2 Noël : les deux bonus de 2 objets).
  for (const k of MARQUES_OBJET) {
    const serie = bonusSerie(ob, k);
    if (serie) {
      r.enduranceMax += serie.endurance;
      r.force += serie.force;
    }
  }
  return r;
}

// Code court pour le combat en ligne et les équipes (« ob ») : « maillot-contre-2@1|casque-1|corde-3|chaussures-2 »
// (4e partie facultative : les anciens codes à 3 parties restent valides).
export function codeObjets(ob: ObjetsCarte | null | undefined): string | undefined {
  const v = objetsCarteValides(ob);
  if (!v) return undefined;
  return [v.maillot ? `${v.maillot}${v.case !== undefined ? `@${v.case}` : ''}` : '', v.tete ?? '', v.outil ?? '', v.pieds ?? ''].join('|').replace(/\|$/, '');
}

export function objetsDuCode(code: unknown): ObjetsCarte | null {
  if (typeof code !== 'string' || code.length > 120) return null;
  const [m = '', tete = '', outil = '', pieds = ''] = code.split('|');
  const [maillot, k] = m.split('@');
  return objetsCarteValides({ maillot: maillot || undefined, case: k === undefined ? undefined : Number(k), tete: tete || undefined, outil: outil || undefined, pieds: pieds || undefined });
}
