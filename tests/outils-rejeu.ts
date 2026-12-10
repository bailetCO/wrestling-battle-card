// Outil des tests de non-régression de l'ordinateur : joue un combat entier contre l'ordinateur par la classe Partie
// (le même chemin que l'écran de combat), avec un joueur simulé au hasard, et rend une empreinte du récit.

import { LUTTEURS } from '../src/moteur/config';
import { combatAuto } from '../src/moteur/auto';
import { actionsHorsFuite, creerCombat } from '../src/moteur/combat';
import { sequenceOrdinateur } from '../src/moteur/enchainement';
import { creerHasard } from '../src/moteur/hasard';
import { choixAleatoire, type Niveau } from '../src/moteur/ia';
import type { StyleLutte } from '../src/moteur/styles';
import type { Choix } from '../src/moteur/types';
import { HUMAIN, Partie } from '../src/page/partie';

// Empreinte courte d'un texte (FNV-1a, 32 bits).
export function empreinte(texte: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < texte.length; i++) { h ^= texte.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export interface OptionsRejeu { rapide?: boolean; enchainement?: boolean; infini?: boolean; monde?: boolean; style?: StyleLutte; expert?: boolean }

// Un combat complet contre l'ordinateur. Le joueur simulé a son propre hasard (tiré de la graine) : il ne dérange pas
// celui du combat. `partie` est rendue pour les tests qui veulent son rapport.
export function combatContreOrdi(graine: number, niveau: Niveau, o: OptionsRejeu = {}): { partie: Partie; empreinte: string } {
  const t = creerHasard(graine ^ 0x9e3779b9);
  const a = LUTTEURS[Math.floor(t() * LUTTEURS.length)], b = LUTTEURS[Math.floor(t() * LUTTEURS.length)];
  const p = new Partie(a.id, b.id, graine, niveau, a, [], !!o.rapide, b, !!o.enchainement, !!o.infini, undefined, !!o.monde, o.style ?? null, !!o.expert);
  let garde = 0;
  while (!p.etat.termine && garde++ < 400) {
    if (o.enchainement) {
      const seqH = sequenceOrdinateur(p.etat, HUMAIN, t, 'normal');
      const seqO = p.sequenceOrdi();
      const finale = p.reactionSequenceOrdi(seqH, seqO);
      let faces: ('pile' | 'face')[] = [];
      while (p.resoudreSequence(seqH, finale, false, faces) === 'pileOuFace') faces = [...faces, 'pile'];
      continue;
    }
    const moi: Choix = actionsHorsFuite(p.etat, HUMAIN).length ? choixAleatoire(p.etat, HUMAIN, t) : { action: 'lutte' };
    const ordi = p.choixOrdi();
    p.apercuPourHumain(ordi.action);
    const final = p.reactionOrdi(moi, ordi);
    if (p.resoudre(moi, final, false) === 'pileOuFace') p.resoudre(moi, final, false, 'pile');
    if (p.occasionDos() === HUMAIN && t() < 0.5) p.prendreLeDos(300);
    else p.dosOrdi();
  }
  const e = p.etat;
  return { partie: p, empreinte: empreinte(`${e.journal.join('\n')}|${e.vainqueur}|${e.finPar}|${e.tourGlobal}`) };
}

// Un combat automatique (les deux camps dirigés par l'ordinateur ; le second mélange normal et fort).
export function empreinteAuto(graine: number, niveau: Niveau): string {
  const t = creerHasard(graine ^ 0x51ed270b);
  const a = LUTTEURS[Math.floor(t() * LUTTEURS.length)], b = LUTTEURS[Math.floor(t() * LUTTEURS.length)];
  const r = combatAuto(creerCombat(a, b, { rapide: true }), graine, [{ niveau }, { chanceFort: 0.5 }]);
  return empreinte(`${r.etat.journal.join('\n')}|${r.etat.vainqueur}`);
}

// Les empreintes de référence : 40 combats par mode et par niveau, graines fixes.
export const MODES_HORS_MONDE: Record<string, OptionsRejeu> = {
  classique: {}, rapide: { rapide: true }, enchainement: { rapide: true, enchainement: true }, infini: { rapide: true, infini: true },
};
export function empreintesHorsMonde(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [nom, o] of Object.entries(MODES_HORS_MONDE)) for (const niv of ['facile', 'normal', 'fort'] as const) {
    let s = '';
    for (let g = 1; g <= 40; g++) s += combatContreOrdi(g * 7919 + 13, niv, o).empreinte;
    out[`${nom}-${niv}`] = empreinte(s);
  }
  for (const niv of ['facile', 'normal', 'fort'] as const) {
    let s = '';
    for (let g = 1; g <= 40; g++) s += empreinteAuto(g * 104729 + 7, niv);
    out[`auto-${niv}`] = empreinte(s);
  }
  return out;
}
