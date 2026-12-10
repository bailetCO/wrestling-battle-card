// La Tour des Champions universitaires (Corentin, 10/12/2026). Règles sans affichage ; chiffres et textes : REGLES.tour.
// À New York (carte « USA » du hall). Trois épreuves, au choix dans le hall de la tour :
//  - le tableau : 5 combats d'affilée, comme un tournoi ; une défaite élimine, on repart du premier tour ;
//  - les étages : 30 étages, un combat par étage, un champion tous les 5 étages ; une défaite fait redescendre au
//    dernier palier atteint (l'étage qui suit le dernier champion battu) ;
//  - sans filet : la montée d'une traite ; l'Endurance ne revient qu'en partie entre deux combats ; une défaite
//    renvoie au rez-de-chaussée ; le jeu garde le record.
// Chaque combat est un combat du monde : l'expérience va au lutteur et à son équipe (src/moteur/cartes-niveaux.ts).
import { LUTTEURS, REGLES } from './config';
import { creerHasard } from './hasard';
import type { Niveau } from './ia';

const T = REGLES.tour;
export type ModeTour = 'tableau' | 'etages' | 'sansFilet';
export const MODES_TOUR: readonly ModeTour[] = ['tableau', 'etages', 'sansFilet'];

/**
 * `etage` : le prochain étage à gagner (épreuve des étages) ; `sommet` : le sommet a été atteint ;
 * `tableau` : le tableau en cours (`rang` : le prochain tour, de 0 à 4 ; `graine` : le tirage de ses adversaires) ;
 * `titres` : les tableaux gagnés ; `filet` : la montée sans filet en cours (`etage` : le prochain étage ;
 * `endurance` : la part d'Endurance qu'il reste, de 0 à 1) ; `record` : le plus haut étage gagné sans filet.
 */
export interface EtatTourChampions {
  etage: number; sommet: boolean;
  tableau: { rang: number; graine: number } | null; titres: number;
  filet: { etage: number; endurance: number; graine: number } | null; record: number;
}
export const tourNeuve = (): EtatTourChampions => ({ etage: 1, sommet: false, tableau: null, titres: 0, filet: null, record: 0 });

const entier = (x: unknown, min: number, max: number): number | null => (typeof x === 'number' && Number.isInteger(x) && x >= min && x <= max ? x : null);
/** Lecture d'une sauvegarde : des valeurs sûres, sinon une tour neuve. */
export function lireTour(x: unknown): EtatTourChampions {
  if (!x || typeof x !== 'object') return tourNeuve();
  const o = x as Record<string, unknown>, t = o.tableau as Record<string, unknown> | null, f = o.filet as Record<string, unknown> | null;
  const rang = t && typeof t === 'object' ? entier(t.rang, 0, T.tableau.tours.length - 1) : null, graineT = t && typeof t === 'object' ? entier(t.graine, 0, 2 ** 31) : null;
  const etF = f && typeof f === 'object' ? entier(f.etage, 1, T.etages) : null, graineF = f && typeof f === 'object' ? entier(f.graine, 0, 2 ** 31) : null;
  const endu = f && typeof f === 'object' && typeof f.endurance === 'number' && Number.isFinite(f.endurance) ? Math.min(1, Math.max(0, f.endurance)) : 1;
  return {
    etage: entier(o.etage, 1, T.etages) ?? 1, sommet: o.sommet === true,
    tableau: rang !== null && graineT !== null ? { rang, graine: graineT } : null, titres: entier(o.titres, 0, 1e6) ?? 0,
    filet: etF !== null && graineF !== null ? { etage: etF, endurance: endu, graine: graineF } : null, record: entier(o.record, 0, T.etages) ?? 0,
  };
}

/** Cet étage est-il celui d'un champion (boss) ? Un tous les `palier` étages. */
export const estBoss = (etage: number): boolean => etage % T.palier === 0;
/** Le palier d'un étage : l'étage où l'on retombe après une défaite (1, 6, 11…). */
export const palierDe = (etage: number): number => Math.floor((Math.min(Math.max(etage, 1), T.etages) - 1) / T.palier) * T.palier + 1;
/** La force de l'adversaire d'un étage : force de l'ordinateur, niveau de fusion de sa carte, sa rareté. */
export function forceEtage(etage: number): { niveau: Niveau; grade: number; rarete: string; boss: boolean } {
  const e = Math.min(Math.max(etage, 1), T.etages), tr = T.tranches[Math.min(T.tranches.length - 1, Math.floor((e - 1) / T.palier))], boss = estBoss(e);
  const f = boss ? tr.boss : tr;
  return { niveau: f.niveau as Niveau, grade: f.grade, rarete: f.rarete, boss };
}
/**
 * L'adversaire d'un étage : une carte de la rareté de l'étage, tirée d'après la `graine` (toujours la même pour un
 * même tirage). Un champion (boss) est un lutteur des États-Unis quand il en existe un de cette rareté.
 */
export function adversaireEtage(etage: number, graine: number): string {
  const f = forceEtage(etage), h = creerHasard(graine * 131 + etage * 17 + 7);
  const rares = LUTTEURS.filter((l) => l.rarete === f.rarete), pays = f.boss ? rares.filter((l) => l.nation === T.nationBoss) : [];
  const choix = pays.length ? pays : rares.length ? rares : LUTTEURS;
  return choix[Math.floor(h() * choix.length)].id;
}

/** Le prochain combat d'une épreuve : son étage, son adversaire, sa force ; au tableau, le nom du tour. */
export interface DefiTour { mode: ModeTour; etage: number; carte: string; niveau: Niveau; grade: number; boss: boolean; tour: string; endurance: number }
export function defiTour(e: EtatTourChampions, mode: ModeTour, graineNeuve = 1): DefiTour {
  if (mode === 'tableau') {
    const t = e.tableau ?? { rang: 0, graine: graineNeuve }, etage = T.tableau.etages[t.rang], f = forceEtage(etage);
    // Au tableau, pas de champion imposé avant la finale : la force est celle de l'étage, le tirage celui du tableau.
    return { mode, etage, carte: adversaireEtage(etage, t.graine + t.rang), niveau: f.niveau, grade: f.grade, boss: t.rang === T.tableau.tours.length - 1, tour: T.tableau.tours[t.rang], endurance: 1 };
  }
  if (mode === 'sansFilet') {
    const c = e.filet ?? { etage: 1, endurance: 1, graine: graineNeuve }, f = forceEtage(c.etage);
    return { mode, etage: c.etage, carte: adversaireEtage(c.etage, c.graine), niveau: f.niveau, grade: f.grade, boss: f.boss, tour: nomEtage(c.etage), endurance: Math.max(T.sansFilet.enduranceMin, c.endurance) };
  }
  const f = forceEtage(e.etage);
  return { mode, etage: e.etage, carte: adversaireEtage(e.etage, 0), niveau: f.niveau, grade: f.grade, boss: f.boss, tour: nomEtage(e.etage), endurance: 1 };
}
/** Le nom d'un étage : « Étage 7 sur 30 », ou « Champion de l'étage 10 ». */
export const nomEtage = (etage: number): string => (estBoss(etage) ? T.textes.boss : T.textes.etage).replace('{n}', String(etage)).replace('{total}', String(T.etages));

/** Le joueur commence une épreuve (tableau ou sans filet) : son tirage est noté, pour que l'adversaire annoncé soit celui du combat. */
export function commencerTour(e: EtatTourChampions, mode: ModeTour, graine: number): EtatTourChampions {
  const g = Math.abs(Math.floor(graine)) % 2 ** 31;
  if (mode === 'tableau' && !e.tableau) return { ...e, tableau: { rang: 0, graine: g } };
  if (mode === 'sansFilet' && !e.filet) return { ...e, filet: { etage: 1, endurance: 1, graine: g } };
  return e;
}
/** Le joueur abandonne une montée en cours : le tableau repart du premier tour ; sans filet, l'étage atteint compte pour le record. */
export function abandonnerTour(e: EtatTourChampions, mode: ModeTour): EtatTourChampions {
  if (mode === 'tableau') return { ...e, tableau: null };
  if (mode === 'sansFilet') return { ...e, filet: null, record: Math.max(e.record, (e.filet?.etage ?? 1) - 1) };
  return e;
}

export interface FinTour { etat: EtatTourChampions; pieces: number; texte: string; fini: boolean }
const dire = (t: string, v: Record<string, string | number>) => Object.entries(v).reduce((s, [k, x]) => s.replace(`{${k}}`, String(x)), t);
/**
 * La fin d'un combat de la tour. `reste` : la part d'Endurance qu'il reste au lutteur du joueur (de 0 à 1), utile
 * sans filet. Rend le nouvel état, les pièces gagnées, la phrase du résultat, et `fini` (l'épreuve s'arrête là).
 */
export function finTour(e: EtatTourChampions, mode: ModeTour, gagne: boolean, reste = 1): FinTour {
  const X = T.textes;
  if (mode === 'tableau') {
    const t = e.tableau ?? { rang: 0, graine: 1 }, tour = T.tableau.tours[t.rang], dernier = t.rang >= T.tableau.tours.length - 1;
    if (!gagne) return { etat: { ...e, tableau: null }, pieces: 0, texte: dire(X.elimine, { tour }), fini: true };
    if (dernier) return { etat: { ...e, tableau: null, titres: e.titres + 1 }, pieces: T.tableau.pieces.titre, texte: dire(X.titre, { pieces: T.tableau.pieces.titre }), fini: true };
    return { etat: { ...e, tableau: { ...t, rang: t.rang + 1 } }, pieces: T.tableau.pieces.combat, texte: dire(X.tourGagne, { tour, pieces: T.tableau.pieces.combat }), fini: false };
  }
  if (mode === 'sansFilet') {
    const c = e.filet ?? { etage: 1, endurance: 1, graine: 1 }, n = c.etage;
    if (!gagne) {
      const record = Math.max(e.record, n - 1), mieux = record > e.record;
      return { etat: { ...e, filet: null, record }, pieces: 0, texte: `${dire(X.filetChute, { n })}${mieux ? ` ${dire(X.filetRecord, { n: record })}` : ''}`, fini: true };
    }
    if (n >= T.etages) {
      const pieces = T.sansFilet.pieces.etage + T.pieces.sommet;
      return { etat: { ...e, filet: null, record: T.etages }, pieces, texte: dire(X.filetSommet, { pieces }), fini: true };
    }
    const endurance = Math.min(1, Math.max(0, reste) + T.sansFilet.recuperation);
    return { etat: { ...e, filet: { ...c, etage: n + 1, endurance } }, pieces: T.sansFilet.pieces.etage, texte: dire(X.filetMonte, { n, pieces: T.sansFilet.pieces.etage }), fini: false };
  }
  const n = e.etage;
  if (!gagne) { const palier = palierDe(n); return { etat: { ...e, etage: palier }, pieces: 0, texte: palier < n ? dire(X.chute, { n, palier }) : '', fini: false }; }
  if (n >= T.etages) {
    const pieces = T.pieces.boss + (e.sommet ? 0 : T.pieces.sommet); // la prime du sommet : une seule fois
    return { etat: { ...e, etage: palierDe(T.etages), sommet: true }, pieces, texte: dire(X.sommet, { pieces }), fini: true };
  }
  const boss = estBoss(n), pieces = boss ? T.pieces.boss : T.pieces.etage;
  return { etat: { ...e, etage: n + 1 }, pieces, texte: dire(boss ? X.bossBattu : X.monte, { n, pieces }), fini: false };
}

/** L'Endurance de départ d'un combat sans filet : la part qu'il reste, jamais sous le minimum, jamais sous 1 point. */
export const enduranceDepart = (max: number, part: number): number => Math.max(1, Math.round(max * Math.min(1, Math.max(T.sansFilet.enduranceMin, part))));

/** Ce que le hall de la tour affiche pour une épreuve : où en est le joueur. */
export function resumeTour(e: EtatTourChampions, mode: ModeTour): string {
  const X = T.textes;
  if (mode === 'tableau') return dire(X.titres, { n: e.titres });
  if (mode === 'sansFilet') return e.record ? dire(X.record, { n: e.record }) : X.pasDeRecord;
  return e.sommet ? X.sommetAtteint : dire(X.etage, { n: e.etage, total: T.etages });
}
