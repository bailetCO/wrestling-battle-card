// L'Île des Lutteurs, la ville vivante du monde ouvert (Corentin, 08/12/2026). Règles sans affichage.
// Cinq fantômes de lutteurs s'installent sur l'île chaque lundi, pour la semaine. Du lundi au vendredi, un seul
// accepte le combat chaque jour, dans un ordre tiré au hasard que le joueur doit trouver lui-même (il fait le tour ;
// les autres répondent « pas aujourd'hui »). Un seul combat par jour : perdu, la journée est passée. Le week-end,
// rattrapage : `rattrapages` combats en tout, contre les fantômes pas encore battus, au choix. Chaque victoire
// rapporte des pièces ; les cinq battus dans la semaine : le cadeau de la semaine (une carte mystère de la collection
// Classique et un booster d'événement). Les fantômes sont plus forts à
// chaque victoire de la semaine, comme Malik. Ce sont les avatars des amis et du club du joueur ; sans eux (et dans
// l'aperçu d'essai, coupé du serveur), des bots habillés au hasard avec les fantômes déjà créés.
// Réglages : REGLES.ileLutteurs (config.ts).
import { CARTES_CLASSIQUE, LUTTEURS, REGLES } from './config';
import { creerHasard, type Hasard } from './hasard';
import type { Niveau } from './ia';
import { gardiensDuPont } from './ponts';

const I = REGLES.ileLutteurs;

export interface EtatIleLutteurs { semaine: string; battus: number[]; joue: string; rattrapages: number; recompense: boolean }
export interface FantomeIle { perso: string; pseudo: string; carte: string }
export type RefusIle = 'battu' | 'pasAujourdhui' | 'dejaJoue' | 'rattrapageFini';

const date = (jour: string): Date => { const [a, m, j] = jour.split('-').map(Number); return new Date(Date.UTC(a, m - 1, j)); };
const iso = (d: Date): string => d.toISOString().slice(0, 10);

/** Le jour de la semaine : 0 = lundi … 4 = vendredi, 5 = samedi, 6 = dimanche. */
export const jourDeSemaine = (jour: string): number => (date(jour).getUTCDay() + 6) % 7;
/** Le lundi de la semaine de ce jour (AAAA-MM-JJ) : il nomme la semaine. */
export const lundiDe = (jour: string): string => { const d = date(jour); d.setUTCDate(d.getUTCDate() - jourDeSemaine(jour)); return iso(d); };
export const estWeekend = (jour: string): boolean => jourDeSemaine(jour) >= 5;

export const ileVide = (semaine = ''): EtatIleLutteurs => ({ semaine, battus: [], joue: '', rattrapages: 0, recompense: false });

/** L'état de la semaine en cours : celui de la sauvegarde s'il est de cette semaine, sinon une semaine neuve. */
export const semaineIle = (e: EtatIleLutteurs | undefined, jour: string): EtatIleLutteurs => (e && e.semaine === lundiDe(jour) ? e : ileVide(lundiDe(jour)));

/** Lecture d'une sauvegarde : valeurs sûres. */
export function lireIleLutteurs(x: unknown): EtatIleLutteurs {
  const b = (x ?? {}) as Partial<EtatIleLutteurs>;
  const n = I.persos.length;
  const battus = Array.isArray(b.battus) ? [...new Set(b.battus.filter((i): i is number => Number.isInteger(i) && i >= 0 && i < n))] : [];
  const r = typeof b.rattrapages === 'number' && Number.isFinite(b.rattrapages) ? Math.floor(b.rattrapages) : 0;
  return {
    semaine: typeof b.semaine === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(b.semaine) ? b.semaine : '',
    battus, joue: typeof b.joue === 'string' ? b.joue : '', rattrapages: Math.max(0, Math.min(I.rattrapages, r)), recompense: b.recompense === true,
  };
}

const melanger = <T>(l: readonly T[], h: Hasard): T[] => {
  const t = [...l];
  for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(h() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; }
  return t;
};
const hasardSemaine = (semaine: string, sel: number): Hasard => creerHasard(Number(semaine.replaceAll('-', '')) * 7 + sel);

/** Les habillages possibles d'un bot : les cartes des fantômes déjà créés (ceux des ponts). */
export const habillagesIle = (): string[] => [...new Set(Object.keys(REGLES.ponts).flatMap((p) => gardiensDuPont(p)).filter((g) => !g.laissePasser).map((g) => g.carte))];

/** Les cinq fantômes de la semaine (des bots : un pseudo et un habillage tirés au hasard, les mêmes toute la semaine). */
export function fantomesDeLaSemaine(semaine: string): FantomeIle[] {
  const h = hasardSemaine(semaine, 1);
  const pseudos = melanger(I.pseudos, h), cartes = melanger(habillagesIle(), h);
  return I.persos.map((perso, i) => ({ perso, pseudo: pseudos[i % pseudos.length], carte: cartes[i % cartes.length] }));
}

/** L'ordre secret de la semaine : quel fantôme accepte le combat le lundi, le mardi… le vendredi. */
export const ordreDeLaSemaine = (semaine: string): number[] => melanger(I.persos.map((_, i) => i), hasardSemaine(semaine, 2));

/** Le fantôme qui accepte le combat aujourd'hui (du lundi au vendredi) ; aucun le week-end (rattrapage au choix). */
export const fantomeDuJour = (jour: string): number | null => (estWeekend(jour) ? null : ordreDeLaSemaine(lundiDe(jour))[jourDeSemaine(jour)]);

/** Le joueur peut-il défier ce fantôme aujourd'hui ? Sinon, pourquoi. */
export function refusIle(e: EtatIleLutteurs | undefined, jour: string, i: number): RefusIle | null {
  const s = semaineIle(e, jour);
  if (s.battus.includes(i)) return 'battu';
  if (estWeekend(jour)) return s.rattrapages >= I.rattrapages ? 'rattrapageFini' : null;
  if (fantomeDuJour(jour) !== i) return 'pasAujourdhui';
  return s.joue === jour ? 'dejaJoue' : null;
}

/** Les combats de rattrapage qu'il reste ce week-end (zéro en semaine). */
export const rattrapagesRestants = (e: EtatIleLutteurs | undefined, jour: string): number => (estWeekend(jour) ? Math.max(0, I.rattrapages - semaineIle(e, jour).rattrapages) : 0);

/** La force du prochain fantôme : elle monte à chaque victoire de la semaine, comme Malik. */
export function palierIle(e: EtatIleLutteurs | undefined, jour: string): { niveau: Niveau; grade: number } {
  const p = I.paliers[Math.min(semaineIle(e, jour).battus.length, I.paliers.length - 1)];
  return { niveau: p.niveau as Niveau, grade: p.grade };
}

/** Les cartes de la collection Classique (son onglet) : les cartes Classique, et les Épiques et Légendaires de la série de base. */
export const cartesMystereIle = (): string[] => [...CARTES_CLASSIQUE.map((l) => l.id), ...LUTTEURS.filter((l) => l.rarete === 'epique' || l.rarete === 'legendaire').map((l) => l.id)];
/** La carte mystère du cadeau de la semaine : une carte au hasard de la collection Classique (Corentin, 08/12/2026). */
export const carteMystereIle = (hasard: Hasard): string => { const l = cartesMystereIle(); return l[Math.min(l.length - 1, Math.floor(hasard() * l.length))]; };

/**
 * Fin d'un combat contre le fantôme `i`. Le combat du jour (ou un rattrapage du week-end) est compté, gagné ou perdu.
 * Gagné : le fantôme est battu pour la semaine, et les pièces. `cadeau` : les cinq sont battus, le cadeau de la
 * semaine est à remettre (une seule fois).
 */
export function finIle(e: EtatIleLutteurs | undefined, jour: string, i: number, gagne: boolean): { etat: EtatIleLutteurs; pieces: number; cadeau: boolean } {
  const s = semaineIle(e, jour);
  if (refusIle(s, jour, i)) return { etat: s, pieces: 0, cadeau: false };
  const etat: EtatIleLutteurs = { ...s, joue: jour, rattrapages: s.rattrapages + (estWeekend(jour) ? 1 : 0), battus: gagne ? [...s.battus, i] : s.battus };
  const cadeau = gagne && etat.battus.length >= I.persos.length && !s.recompense;
  return { etat: cadeau ? { ...etat, recompense: true } : etat, pieces: gagne ? I.pieces : 0, cadeau };
}
