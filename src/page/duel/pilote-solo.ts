// Le pilote du duel contre l'ordinateur (Malik) : les règles tournent sur le téléphone (src/moteur/duel-eclair.ts), sans réseau.
import { avancer, bouger, feinter, grandePrise, lus, reprendre, toucher, type EtatDuel, type Fait } from '../../moteur/duel-eclair';
import type { Hasard } from '../../moteur/hasard';
import type { GesteDuel } from '../../moteur/duel-ligne';
import type { PiloteDuel } from './ecran-duel';

export interface PiloteSolo extends PiloteDuel {
  /** Pour les essais : changer l'état, ou le hasard. */
  mettre: (x: Partial<EtatDuel>) => void;
  tirer: (h: Hasard) => void;
}
export function piloteSolo(depart: EtatDuel, hasard: Hasard): PiloteSolo {
  let e = depart, h = hasard;
  return {
    enLigne: false,
    etat: () => e,
    avancer: (dt) => { e = avancer(e, dt, h); },
    geste: (g: GesteDuel) => { e = g.g === 't' ? toucher(e, g.c, h) : g.g === 'b' ? bouger(e, h) : g.g === 'f' ? feinter(e, h) : grandePrise(e, h); },
    faits: (): Fait[] => { const f = e.faits; e = lus(e); return f; },
    sceneFinie: () => { e = reprendre(e); },
    mettre: (x) => { e = { ...e, ...x }; },
    tirer: (x) => { h = x; },
  };
}
