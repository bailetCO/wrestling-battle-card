// Défi du jour (0.96.0) : règles sans affichage (choix du défi du jour, condition, récompense, essais).
// Chiffres et liste de Claude : DEFI_JOUR et DEFIS_JOUR (src/moteur/config.ts).

import { DEFI_JOUR as D, DEFIS_JOUR, LUTTEURS, type ConditionDefi, type DefDefiJour, type EtatCombat } from '../moteur';
import { creerHasard } from '../moteur/hasard';

export type SourceDefi = 'claude' | 'jeu' | 'special';
export interface DefiJour extends DefDefiJour { source: SourceDefi; jour: string }

const ms = (jour: string) => Date.UTC(+jour.slice(0, 4), +jour.slice(5, 7) - 1, +jour.slice(8, 10));
export const joursDepuis = (jour: string, debut = D.debut) => Math.round((ms(jour) - ms(debut)) / 86_400_000);
const plusJours = (jour: string, n: number) => new Date(ms(jour) + n * 86_400_000).toISOString().slice(0, 10);
export const estWeekEnd = (jour: string) => [0, 6].includes(new Date(ms(jour)).getUTCDay());

// Le texte de la condition (« par tombé », « avec 4 points d'écart »…).
export function texteCondition(c: ConditionDefi): string {
  if (c.type === 'tombe') return 'Gagne par tombé';
  if (c.type === 'ecart') return `Gagne avec au moins ${c.points} points d'écart`;
  if (c.type === 'sansPeriodePerdue') return 'Gagne sans perdre une période';
  return 'Gagne le combat';
}

export function conditionRemplie(c: ConditionDefi, e: EtatCombat, moi: 0 | 1): boolean {
  if (e.vainqueur !== moi) return false;
  const j = e.joueurs[moi], o = e.joueurs[moi === 0 ? 1 : 0];
  if (c.type === 'tombe') return e.finPar === 'tombe';
  if (c.type === 'ecart') return j.score - o.score >= c.points;
  if (c.type === 'sansPeriodePerdue') return o.periodesGagnees === 0;
  return true;
}

// Version plus dure d'un défi de Claude (« Spécial ») : ordinateur fort, condition un cran au-dessus.
export function plusDur(d: DefDefiJour): DefDefiJour {
  const c = d.condition;
  const condition: ConditionDefi = c.type === 'victoire' ? { type: 'ecart', points: 4 } : c.type === 'ecart' ? { type: 'ecart', points: c.points + 2 } : c;
  return { ...d, id: `${d.id}-s`, niveau: 'fort', condition };
}

// Défi fabriqué par le jeu (jours impairs, et en alternance une fois la liste épuisée) : tiré de la date,
// une carte rare ou épique contre une carte de rareté égale ou plus basse, ordinateur normal.
export function defiFabrique(jour: string): DefDefiJour {
  const h = creerHasard(ms(jour) / 86_400_000 + 77);
  const pioche = (r: string[]) => { const l = LUTTEURS.filter((x) => r.includes(x.rarete)); return l[Math.floor(h() * l.length)]; };
  const carte = pioche(['rare', 'epique']);
  const adv = pioche(carte.rarete === 'epique' ? ['rare', 'epique'] : ['commune', 'rare']);
  const conds: ConditionDefi[] = [{ type: 'victoire' }, { type: 'ecart', points: 3 }, { type: 'tombe' }];
  const condition = conds[Math.floor(h() * conds.length)];
  const adversaire = adv.id === carte.id ? LUTTEURS.find((x) => x.id !== carte.id && x.rarete === adv.rarete)!.id : adv.id;
  return { id: `jeu-${jour}`, titre: `${texteCondition(condition)} avec ${carte.nom}`, carte: carte.id, adversaire, niveau: 'normal', condition };
}

// Le défi d'un jour. Jours pairs (depuis D.debut) : la liste de Claude dans l'ordre ; une fois épuisée, ses
// défis en « Spécial ». Jours impairs : un défi fabriqué.
export function defiDu(jour: string, liste: DefDefiJour[] = DEFIS_JOUR): DefiJour {
  const n = Math.max(0, joursDepuis(jour));
  if (n % 2 === 1 || !liste.length) return { ...defiFabrique(jour), source: 'jeu', jour };
  const k = n / 2;
  if (k < liste.length) return { ...liste[k], source: 'claude', jour };
  return { ...plusDur(liste[(k - liste.length) % liste.length]), source: 'special', jour };
}
// Les défis de Claude qui restent, et le jour où la liste sera épuisée (pour prévenir Corentin).
export function listeClaude(jour: string, liste: DefDefiJour[] = DEFIS_JOUR): { restants: number; epuiseeLe: string } {
  const n = Math.max(0, joursDepuis(jour));
  const faits = Math.min(liste.length, Math.floor(n / 2) + 1);
  return { restants: liste.length - faits, epuiseeLe: plusJours(D.debut, 2 * liste.length) };
}

// Part de la récompense selon l'essai réussi (1 = premier essai).
export const partEssai = (essai: number) => D.paliersEssais[Math.min(Math.max(1, essai), D.paliersEssais.length) - 1];

export interface RecompenseDefi { medailles: number; pieces: number; booster: 'classique' | 'rare' | 'epique' | null; jetons: number; part: number }
export function recompenseDefi(jour: string, essai: number, evenement: boolean): RecompenseDefi {
  const part = partEssai(essai);
  const r: RecompenseDefi = { medailles: 0, pieces: 0, booster: null, jetons: 0, part };
  if (estWeekEnd(jour)) r.booster = part >= 1 ? D.weekEnd.booster100 : part >= 0.75 ? D.weekEnd.booster75 : D.weekEnd.boosterSinon;
  else { r.medailles = Math.max(1, Math.round(D.semaine.medailles * part)); r.pieces = Math.round(D.semaine.pieces * part); }
  if (evenement) r.jetons = Math.round(D.jetonsEvenement * part);
  return r;
}

// État dans la sauvegarde : le jour, le nombre d'essais commencés, réussi ou non.
export interface EtatDefiJour { jour: string; essais: number; reussi: boolean }
export function lireDefiJour(x: unknown): EtatDefiJour | undefined {
  const o = x as Partial<EtatDefiJour> | null;
  if (!o || typeof o !== 'object' || typeof o.jour !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(o.jour)) return undefined;
  const essais = typeof o.essais === 'number' && Number.isInteger(o.essais) && o.essais >= 0 ? Math.min(o.essais, 999) : 0;
  return { jour: o.jour, essais, reussi: o.reussi === true };
}
export function etatDuJour(e: EtatDefiJour | undefined, jour: string): EtatDefiJour {
  return e && e.jour === jour ? e : { jour, essais: 0, reussi: false };
}
