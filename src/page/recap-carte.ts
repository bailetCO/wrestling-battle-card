// Récap sur les petites cartes (Corentin, 07/12/2026), sans affichage : la brillance de chaque chiffre
// (force, récupération, endurance) d'après sa place parmi les 120 lutteurs, et les bulles d'actions
// (famille et coût en endurance). Les parts sont dans config.ts (REGLES.collection.recapPart…).

import { ACTIONS, LUTTEURS, REGLES, coutAction, type DefLutteur } from '../moteur';

export type Brillance = 0 | 1 | 2; // 0 normal, 1 brille un peu, 2 brille fort
export type StatRecap = 'force' | 'recup' | 'endurance';

const valeur = (l: DefLutteur, s: StatRecap) => (s === 'force' ? l.force : s === 'recup' ? Math.round(l.recuperation * 100) : l.enduranceMax);
const aLaPart = (v: number[], part: number) => { const t = [...v].sort((a, b) => a - b); return t[Math.min(t.length - 1, Math.floor(t.length * part))]; };

export function seuilsRecap(cartes: DefLutteur[] = LUTTEURS): Record<StatRecap, { leger: number; fort: number }> {
  const R = REGLES.collection;
  const pour = (s: StatRecap) => { const v = cartes.map((l) => valeur(l, s)); return { leger: aLaPart(v, R.recapPartLeger), fort: aLaPart(v, R.recapPartFort) }; };
  return { force: pour('force'), recup: pour('recup'), endurance: pour('endurance') };
}
const SEUILS = seuilsRecap();

export function brillance(v: number, s: StatRecap, seuils = SEUILS): Brillance {
  return v >= seuils[s].fort ? 2 : v >= seuils[s].leger ? 1 : 0;
}

export interface Recap {
  stats: { stat: StatRecap; texte: string; brillance: Brillance }[];
  actions: { famille: string; cout: number }[];
}
export function recapCarte(def: DefLutteur): Recap {
  const stats = (['force', 'recup', 'endurance'] as StatRecap[]).map((s) => {
    const v = valeur(def, s);
    return { stat: s, texte: String(Math.round(v)), brillance: brillance(v, s) };
  });
  return { stats, actions: def.actions.map((a) => ({ famille: ACTIONS[a].famille, cout: coutAction(def, a) })) };
}
