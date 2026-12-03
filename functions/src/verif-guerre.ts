// Vérification des combats de la guerre de clan par le serveur (30/11/2026, choix de Corentin) : le
// serveur ne croit plus le score envoyé par le téléphone. Au début de la guerre, il tire lui-même les
// numéros de hasard des 5 duels et fixe les deux équipes ; à la fin, il REJOUE chaque duel avec les
// vraies règles du jeu (src/moteur, src/page/partie.ts) à partir des seuls choix du joueur : les coups
// de l'ordinateur, le hasard et le résultat sont recalculés ici. Un choix impossible (action que la
// carte n'a pas, endurance insuffisante…) ou un combat inachevé compte comme un duel perdu.

import { Partie } from '../../src/page/partie.js';
import { defDepuisFiche } from '../../src/page/personnage.js';
import {
  LUTTEURS, actionsJouables, avecBonus, avecBuffTemporaire, bonusNationDe, defCreateur, peutJouerSpeciale, souffleDispo,
  type Choix, type DefLutteur, type EtatCombat, type Face, type IdAction, type Niveau,
} from '../../src/moteur/index.js';

export type AdversaireGuerre =
  | { type: 'clan'; nom: string; fiches: unknown[]; uids?: string[] } // uids : propriétaires (photo de leur carte, 30/11/2026)
  | { type: 'createurs'; nom: string; createurs: { code: string; nom: string; nation: string; image: string }[] }
  | { type: 'ordinateur'; nom: string; ids: string[] };

// Ce que le serveur fixe au début de la guerre (gardé dans joueursClan/<uid>.guerreEnCours).
export interface GuerreEnCours {
  semaine: string;
  uids: string[]; // propriétaires de mes 5 lutteurs, dans l'ordre des duels
  fiches: unknown[]; // leurs fiches de personnage (avec leur grade « gr ») au début de la guerre
  adversaire: AdversaireGuerre;
  niveau: Niveau;
  graines: number[]; // numéro de hasard de chaque duel
  debut: number;
  buffAdverse?: number; // % : buff temporaire de l'équipe adverse (ordinateur), fixé au début (30/11/2026)
  bonusClan?: number; // % : bonus de puissance de mon clan, sur mes 5 lutteurs (1er/12/2026)
  bonusEux?: number; // % : bonus de puissance du clan adverse (guerre contre un autre clan)
}

export interface TourJoueur { h: Choix; f?: Face }

const grade = (f: unknown) => Number((f as { gr?: unknown } | null)?.gr) || 1;

// Les deux équipes de la guerre (bonus de nation compris), comme le jeu les construit. null si une
// carte n'est pas valide.
export function equipesGuerre(g: Pick<GuerreEnCours, 'fiches' | 'adversaire' | 'buffAdverse' | 'bonusClan' | 'bonusEux'>): { mes: DefLutteur[]; leurs: DefLutteur[] } | null {
  const mes = g.fiches.map((f, i) => defDepuisFiche(f, `guerre-moi-${i}`, grade(f)));
  const a = g.adversaire;
  const leurs = a.type === 'clan' ? a.fiches.map((f, i) => defDepuisFiche(f, `guerre-eux-${i}`, grade(f)))
    : a.type === 'createurs' ? a.createurs.map((cr) => defCreateur(cr))
    : a.ids.map((id) => LUTTEURS.find((l) => l.id === id) ?? null);
  if (mes.some((d) => !d) || leurs.some((d) => !d)) return null;
  const bonus = (l: DefLutteur[]) => bonusNationDe(l.map((d) => d.nation)).bonus;
  const bMoi = bonus(mes as DefLutteur[]), bLui = bonus(leurs as DefLutteur[]);
  // Buffs temporaires de la guerre (en % sur endurance, force, récupération) : l'ordinateur (buffAdverse),
  // et la puissance des clans (1er/12/2026). Le jeu fait exactement le même calcul (ecrans/tournois.ts).
  const buffLui = (Number(g.buffAdverse) || 0) + (Number(g.bonusEux) || 0);
  const buffMoi = Number(g.bonusClan) || 0;
  return { mes: (mes as DefLutteur[]).map((d) => avecBonus(avecBuffTemporaire(d, buffMoi), bMoi)), leurs: (leurs as DefLutteur[]).map((d) => avecBonus(avecBuffTemporaire(d, buffLui), bLui)) };
}

// Le choix du joueur est-il permis à ce moment du combat (comme les boutons du jeu) ?
export function choixPermis(e: EtatCombat, h: unknown): h is Choix {
  if (!h || typeof h !== 'object') return false;
  const c = h as { action?: unknown; speciale?: unknown };
  const jouables = actionsJouables(e, 0);
  if (c.action === 'lutte') return jouables.length === 0 && !c.speciale;
  if (c.action === 'souffle') return souffleDispo(e, 0) && !c.speciale;
  if (typeof c.action !== 'string') return false;
  if (c.speciale === true) return peutJouerSpeciale(e, 0, c.action as IdAction);
  return (c.speciale === undefined || c.speciale === false) && jouables.includes(c.action as IdAction); // le jeu écrit « speciale: false »
}

// Rejoue un duel (le joueur est le joueur 0) : 0 si le joueur gagne, 1 si l'ordinateur gagne, null si
// les choix envoyés ne mènent pas à la fin du combat ou sont impossibles.
export function rejouerDuel(moi: DefLutteur, lui: DefLutteur, graine: number, niveau: Niveau, tours: unknown): 0 | 1 | null {
  const e = rejouerCombat(moi, lui, graine, niveau, tours);
  return e ? (e.vainqueur === 0 ? 0 : e.vainqueur === 1 ? 1 : null) : null;
}

// Même rejeu, mais renvoie l'état final du combat (Tournoi de Noël, 03/12/2026 : points et tours) ; null si
// les choix envoyés sont impossibles ou ne mènent pas à la fin du combat.
export function rejouerCombat(moi: DefLutteur, lui: DefLutteur, graine: number, niveau: Niveau, tours: unknown): EtatCombat | null {
  if (!Array.isArray(tours) || tours.length > 500) return null;
  const p = new Partie(moi.id, lui.id, graine, niveau, moi, [], false, lui);
  for (const t of tours as TourJoueur[]) {
    if (p.etat.termine || !t || !choixPermis(p.etat, t.h)) return null;
    const h: Choix = t.h.speciale ? { action: t.h.action, speciale: true } : { action: t.h.action };
    const face = t.f === 'pile' || t.f === 'face' ? t.f : undefined;
    // Même ordre que l'écran de combat : l'ordinateur choisit, aperçu de l'initiative, réaction, tour.
    const o = p.choixOrdi();
    p.apercuPourHumain(o.action);
    const final = p.reactionOrdi(h, o);
    if (p.resoudre(h, final, final.action !== o.action, face) === 'pileOuFace') return null;
  }
  return p.etat.termine ? p.etat : null;
}

// Les duels gagnés, recalculés : un duel sans enregistrement valide compte comme perdu.
export function duelsGagnes(g: GuerreEnCours, rapports: unknown): number | null {
  const eq = equipesGuerre(g);
  if (!eq) return null;
  const r = Array.isArray(rapports) ? rapports : [];
  let gagnes = 0;
  for (let i = 0; i < g.graines.length; i++) {
    if (r[i] && rejouerDuel(eq.mes[i], eq.leurs[i], g.graines[i], g.niveau, r[i]) === 0) gagnes++;
  }
  return gagnes;
}
