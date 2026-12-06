// Entraînement du jour et Stage de la semaine du pôle (étape 6, choix de Corentin du 04/12/2026), sans affichage :
// utilisé par le jeu ET par le serveur (functions/src/clans.ts), pour que les deux disent la même chose.
//
//   • Entraînement du jour : une quête pour tout le pôle, selon le jour (heure de Paris) : lundi gagner 3 combats,
//     mardi donner 3 cartes au pôle, mercredi faire 1 transfert, jeudi faire 1 fusion, vendredi jouer 2 combats en
//     ligne, samedi finir 1 tournoi par équipe, dimanche gagner 5 combats (chiffres : ENTRAINEMENT_POLE).
//   • Stage de la semaine (lundi → dimanche) : un thème par semaine, en boucle (STAGE_POLE) ; le Stage de nation
//     change de nation chaque fois qu'il revient.
//   • On peut continuer après le but, jusqu'à `plafond` fois le but. Classement : le plus de points, à égalité le
//     premier arrivé. À la fin : les 3 premiers (quête finie) prennent leur récompense de podium, les autres qui ont
//     fini prennent la récompense « pour tous ».

import { CHAMPIONS, ENTRAINEMENT_POLE, NATIONS, STAGE_POLE, type QuetePole, type RecompensePole } from '../moteur';
import { jourDons } from './dons-pole';
import { fonctionVisible, tuileVisible } from './menu';
import type { Collection } from './collection';

// Ce qui fait avancer les quêtes du pôle.
export type EvPole =
  | { type: 'combat'; gagne: boolean; enLigne: boolean; nation: string } // un combat terminé (nation de mon lutteur)
  | { type: 'don' } | { type: 'transfert' } | { type: 'fusion' } | { type: 'tournoiEquipe' };

const HEURE = 3600_000, JOUR = 24 * HEURE;

// Prochain minuit à Paris après cet instant.
export function finDuJour(ms: number): number {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' })
    .formatToParts(new Date(ms)).filter((x) => x.type !== 'literal').map((x) => [x.type, Number(x.value)]));
  return ms - (ms % 1000) + JOUR - (p.hour * 3600 + p.minute * 60 + p.second) * 1000;
}

// Semaine (lundi → dimanche, heure de Paris) : son identifiant (le lundi, « 2026-11-30 ») et son numéro.
export function semainePole(ms: number): { id: string; numero: number; fin: number } {
  const { jour, semaine } = jourDons(ms);
  const depuisLundi = (semaine + 6) % 7;
  const lundi = new Date(`${jour}T00:00:00Z`);
  lundi.setUTCDate(lundi.getUTCDate() - depuisLundi);
  return { id: lundi.toISOString().slice(0, 10), numero: Math.floor(lundi.getTime() / (7 * JOUR)), fin: finDuJour(ms) + (6 - depuisLundi) * JOUR };
}

export interface QueteDuPole { id: string; quete: QuetePole; but: number; fin: number; nom?: string; nation?: string }

export function entrainementDuJour(ms: number): QueteDuPole {
  const { jour, semaine } = jourDons(ms);
  const q = ENTRAINEMENT_POLE.jours[semaine];
  return { id: jour, quete: q.quete, but: q.but, fin: finDuJour(ms) };
}

const NATIONS_STAGE = [...new Set(CHAMPIONS.map((c) => c.nation))];
export function stageDeLaSemaine(ms: number): QueteDuPole {
  const s = semainePole(ms);
  const t = STAGE_POLE.themes[s.numero % STAGE_POLE.themes.length];
  const nation = t.quete === 'victoiresNation' ? NATIONS_STAGE[Math.floor(s.numero / STAGE_POLE.themes.length) % NATIONS_STAGE.length] : undefined;
  return { id: s.id, quete: t.quete, but: t.but, fin: s.fin, nom: t.nom, ...(nation ? { nation } : {}) };
}

// Cet événement fait-il avancer cette quête ?
export function compte(q: QueteDuPole, ev: EvPole): boolean {
  switch (q.quete) {
    case 'victoires': return ev.type === 'combat' && ev.gagne;
    case 'victoiresNation': return ev.type === 'combat' && ev.gagne && ev.nation === q.nation;
    case 'victoiresEnLigne': return ev.type === 'combat' && ev.gagne && ev.enLigne;
    case 'enLigne': return ev.type === 'combat' && ev.enLigne;
    case 'dons': return ev.type === 'don';
    case 'transferts': return ev.type === 'transfert';
    case 'fusions': return ev.type === 'fusion';
    case 'tournoiEquipe': return ev.type === 'tournoiEquipe';
  }
}

// Un événement venu du téléphone, vérifié (le don, lui, est compté par le serveur seulement).
export function verifierEvPole(x: unknown): EvPole | null {
  if (!x || typeof x !== 'object') return null;
  const e = x as Record<string, unknown>;
  if (e.type === 'combat') return typeof e.gagne === 'boolean' && typeof e.enLigne === 'boolean' && typeof e.nation === 'string' && e.nation.length <= 30
    ? { type: 'combat', gagne: e.gagne, enLigne: e.enLigne, nation: e.nation } : null;
  if (e.type === 'transfert' || e.type === 'fusion' || e.type === 'tournoiEquipe') return { type: e.type };
  return null;
}

// Points d'un membre : nombre, moment du dernier point (départage), pseudo.
export interface PointsPole { p: number; q: number; pseudo: string }
export const plafondDe = (q: QueteDuPole, journee: boolean) => q.but * (journee ? ENTRAINEMENT_POLE.plafond : STAGE_POLE.plafond);

// Ajoute un point (sans dépasser le plafond). null si rien ne change.
export function ajouterPoint(avant: PointsPole | undefined, pseudo: string, plafond: number, ms: number): PointsPole | null {
  const p = avant?.p ?? 0;
  if (p >= plafond) return null;
  return { p: p + 1, q: ms, pseudo };
}

export interface LignePole { uid: string; pseudo: string; p: number; fini: boolean; place: number }
export function classerPole(points: Record<string, PointsPole>, but: number): LignePole[] {
  return Object.entries(points).filter(([, x]) => x && x.p > 0)
    .sort(([a, x], [b, y]) => y.p - x.p || x.q - y.q || (a < b ? -1 : 1))
    .map(([uid, x], i) => ({ uid, pseudo: x.pseudo, p: x.p, fini: x.p >= but, place: i + 1 }));
}

// Récompense de chaque membre qui a fini la quête : podium pour les 3 premiers (quête finie), sinon « pour tous ».
export function recompensesPole(lignes: LignePole[], journee: boolean): { uid: string; place: number; r: RecompensePole }[] {
  const cfg = journee ? ENTRAINEMENT_POLE : STAGE_POLE;
  return lignes.filter((l) => l.fini).map((l) => ({ uid: l.uid, place: l.place, r: (l.place <= 3 ? cfg.podium[l.place] : undefined) ?? cfg.tous }));
}

export function texteRecompensePole(r: RecompensePole): string {
  return [r.epiques ? `${r.epiques} booster${r.epiques > 1 ? 's' : ''} épique${r.epiques > 1 ? 's' : ''}` : '', r.rares ? `${r.rares} booster${r.rares > 1 ? 's' : ''} rare${r.rares > 1 ? 's' : ''}` : '', r.pieces ? `${r.pieces} pièces` : '']
    .filter(Boolean).join(' + ');
}

// Quête du pôle impossible pour ce membre (rapport de nuit, P6) : le mode n'est pas encore ouvert pour lui.
// Renvoie la phrase à afficher, ou null.
export function queteFermeePour(c: Collection, quete: QuetePole): string | null {
  if (quete === 'tournoiEquipe' && !(tuileVisible(c, 'tournois') && fonctionVisible(c, 'equipe'))) return 'Pas encore ouvert pour toi : le tournoi par équipe s\'ouvre avec le mode histoire. Les autres membres du pôle peuvent la réussir.';
  if (quete === 'fusions' && !tuileVisible(c, 'fusion')) return 'Pas encore ouvert pour toi : la Fusion s\'ouvre avec le mode histoire. Les autres membres du pôle peuvent la réussir.';
  return null;
}

// Le texte de la quête, pour l'écran et le chat.
export function texteQuetePole(q: QueteDuPole): string {
  const n = q.but;
  const nation = NATIONS.find((x) => x.id === q.nation)?.nom ?? q.nation ?? '';
  switch (q.quete) {
    case 'victoires': return `Gagne ${n} combat${n > 1 ? 's' : ''}`;
    case 'victoiresNation': return `Gagne ${n} combats avec un lutteur ${nation ? `de ${nation}` : 'de la nation de la semaine'}`;
    case 'victoiresEnLigne': return `Gagne ${n} combats en ligne`;
    case 'enLigne': return `Joue ${n} combat${n > 1 ? 's' : ''} en ligne`;
    case 'dons': return `Donne ${n} carte${n > 1 ? 's' : ''} au pôle`;
    case 'transferts': return `Fais ${n} transfert${n > 1 ? 's' : ''} de carte`;
    case 'fusions': return `Fais ${n} fusion${n > 1 ? 's' : ''}`;
    case 'tournoiEquipe': return `Termine ${n} tournoi${n > 1 ? 's' : ''} par équipe`;
  }
}
