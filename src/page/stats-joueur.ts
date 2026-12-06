// Mes stats et badges du profil (0.93.0, plan validé par Corentin le 05/12/2026), sans affichage.
// Les stats se notent à la fin de chaque combat compté (solo et en ligne) ; les badges sont des succès à
// vie, calculés depuis la collection. Seuils : REGLES.badges (src/moteur/config.ts). Les stats et les
// badges gagnés sont partagés avec les amis (profil publié, functions/src/amis-regles.ts).

import { LUTTEURS, REGLES } from '../moteur';
import { cartesPossedees, cartesTrouvees, type Collection } from './collection';

export interface StatsJoueur {
  serie: number; // victoires de suite en ce moment
  meilleureSerie: number;
  tombes: number; // victoires par tombé
  parCarte: Record<string, number>; // victoires avec chaque carte
  divisionMax: number; // meilleure division en ligne atteinte (0 = Bronze … 5 = Maître)
  clan: boolean; // a déjà fait partie d'un clan
  defis: number; // défis du jour réussis (étape 4)
  dernierJour: string; // dernier jour joué (AAAA-MM-JJ, heure de Paris)
  jours: number; // jours de jeu de suite en ce moment
  meilleursJours: number;
}

export const statsVides = (): StatsJoueur => ({ serie: 0, meilleureSerie: 0, tombes: 0, parCarte: {}, divisionMax: 0, clan: false, defis: 0, dernierJour: '', jours: 0, meilleursJours: 0 });

const entier = (x: unknown, max = 1e9) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? Math.min(max, Math.floor(x)) : 0);
const MAX_CARTES = 200;

// Lecture de la sauvegarde : tout ce qui est abîmé repart à zéro.
export function lireStats(x: unknown): StatsJoueur {
  const s = statsVides();
  if (!x || typeof x !== 'object') return s;
  const b = x as Record<string, unknown>;
  s.serie = entier(b.serie); s.meilleureSerie = Math.max(s.serie, entier(b.meilleureSerie));
  s.tombes = entier(b.tombes); s.divisionMax = entier(b.divisionMax, 5);
  s.clan = b.clan === true; s.defis = entier(b.defis);
  s.dernierJour = typeof b.dernierJour === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(b.dernierJour) ? b.dernierJour : '';
  s.jours = entier(b.jours); s.meilleursJours = Math.max(s.jours, entier(b.meilleursJours));
  if (b.parCarte && typeof b.parCarte === 'object') {
    for (const [id, n] of Object.entries(b.parCarte as Record<string, unknown>).slice(0, MAX_CARTES)) {
      if (/^[\w-]{1,60}$/.test(id) && entier(n) > 0) s.parCarte[id] = entier(n);
    }
  }
  return s;
}

export const statsDe = (c: Collection): StatsJoueur => (c.stats ??= statsVides());

// Le jour d'avant (AAAA-MM-JJ), sans souci de fuseau : calcul en heure universelle sur la date seule.
function veille(jour: string): string {
  const d = new Date(`${jour}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

// Un jour de jeu : la série de jours continue si le dernier jour joué était la veille.
export function noterJour(c: Collection, jour: string) {
  const s = statsDe(c);
  if (s.dernierJour === jour) return;
  s.jours = s.dernierJour === veille(jour) ? s.jours + 1 : 1;
  s.meilleursJours = Math.max(s.meilleursJours, s.jours);
  s.dernierJour = jour;
}

// Fin d'un combat compté : victoire ou défaite (une égalité ne compte pas), carte jouée, tombé.
export function noterResultat(c: Collection, r: { gagne: boolean; carte: string | null; tombe: boolean; jour: string }) {
  const s = statsDe(c);
  noterJour(c, r.jour);
  noterDivision(c);
  if (!r.gagne) { s.serie = 0; return; }
  s.serie++;
  s.meilleureSerie = Math.max(s.meilleureSerie, s.serie);
  if (r.tombe) s.tombes++;
  if (r.carte && (r.carte in s.parCarte || Object.keys(s.parCarte).length < MAX_CARTES)) s.parCarte[r.carte] = (s.parCarte[r.carte] ?? 0) + 1;
}

export function noterDivision(c: Collection) {
  const s = statsDe(c);
  s.divisionMax = Math.max(s.divisionMax, c.classement.division);
}

export const noterClan = (c: Collection) => { statsDe(c).clan = true; };

// La carte avec le plus de victoires (null : aucune victoire notée).
export function cartePreferee(c: Collection): { id: string; victoires: number } | null {
  let m: { id: string; victoires: number } | null = null;
  for (const [id, n] of Object.entries(statsDe(c).parCarte)) if (!m || n > m.victoires) m = { id, victoires: n };
  return m;
}

// Les 12 badges, dans l'ordre de la planche d'images (direction-artistique/icones/PROMPTS_MAJ_0.93.md).
// `ico` : image peinte du badge (planche G1, intégrée le 05/12/2026), dans public/ui/badges/.
export interface Badge { id: string; nom: string; texte: string; ico: string }
const B = REGLES.badges;
export const BADGES: Badge[] = [
  { id: 'premiere_victoire', nom: 'Première victoire', texte: 'Gagne ton premier combat.', ico: 'badges/premiere_victoire' },
  { id: 'cent_victoires', nom: '100 victoires', texte: `Gagne ${B.centVictoires} combats.`, ico: 'badges/cent_victoires' },
  { id: 'cinq_cents_victoires', nom: '500 victoires', texte: `Gagne ${B.cinqCentsVictoires} combats.`, ico: 'badges/cinq_cents_victoires' },
  { id: 'serie_de_feu', nom: 'Série de feu', texte: `Gagne ${B.serieDeFeu} combats de suite.`, ico: 'badges/serie_de_feu' },
  { id: 'roi_du_tombe', nom: 'Roi du tombé', texte: `Gagne ${B.roiDuTombe} combats par tombé.`, ico: 'badges/roi_du_tombe' },
  { id: 'collectionneur', nom: 'Collectionneur', texte: `Trouve ${B.collectionneur} cartes différentes.`, ico: 'badges/collectionneur' },
  { id: 'collection_complete', nom: 'Collection complète', texte: `Trouve les ${LUTTEURS.length} lutteurs.`, ico: 'badges/collection_complete' },
  { id: 'division_or', nom: 'Division Or', texte: 'Atteins la division Or en ligne.', ico: 'badges/division_or' },
  { id: 'champion', nom: 'Champion', texte: 'Termine une carrière.', ico: 'badges/champion' },
  { id: 'clan', nom: 'Clan', texte: 'Rejoins un Pôle Espoir.', ico: 'badges/clan' },
  { id: 'defi_du_jour', nom: 'Défi du jour', texte: 'Réussis un défi du jour.', ico: 'badges/defi_du_jour' },
  { id: 'fidele', nom: 'Fidèle', texte: `Joue ${B.fidele} jours de suite.`, ico: 'badges/fidele' },
];

export function badgesGagnes(c: Collection): string[] {
  const s = statsDe(c);
  const cartes = cartesPossedees(c);
  const ok: Record<string, boolean> = {
    premiere_victoire: c.victoires >= B.premiereVictoire,
    cent_victoires: c.victoires >= B.centVictoires,
    cinq_cents_victoires: c.victoires >= B.cinqCentsVictoires,
    serie_de_feu: s.meilleureSerie >= B.serieDeFeu,
    roi_du_tombe: s.tombes >= B.roiDuTombe,
    collectionneur: cartes >= B.collectionneur,
    collection_complete: cartes >= LUTTEURS.length,
    division_or: Math.max(s.divisionMax, c.classement.division) >= B.division,
    champion: c.carrieres >= B.champion,
    clan: s.clan,
    defi_du_jour: s.defis >= B.defiDuJour,
    fidele: s.meilleursJours >= B.fidele,
  };
  return BADGES.filter((b) => ok[b.id]).map((b) => b.id);
}

// Prochain badge à viser (audit du 05/12/2026, fiche 5) : parmi les badges à compteur pas encore gagnés, celui
// dont le joueur est le plus près (en proportion). null s'il ne reste aucun badge à compteur.
export function prochainBadge(c: Collection): { badge: Badge; a: number; but: number } | null {
  const s = statsDe(c);
  const cartes = cartesPossedees(c);
  const ok = new Set(badgesGagnes(c));
  const compteurs: [string, number, number][] = [
    ['premiere_victoire', c.victoires, B.premiereVictoire], ['cent_victoires', c.victoires, B.centVictoires],
    ['cinq_cents_victoires', c.victoires, B.cinqCentsVictoires], ['serie_de_feu', s.meilleureSerie, B.serieDeFeu],
    ['roi_du_tombe', s.tombes, B.roiDuTombe], ['collectionneur', cartes, B.collectionneur],
    ['collection_complete', cartes, LUTTEURS.length], ['fidele', s.meilleursJours, B.fidele],
  ];
  let m: { badge: Badge; a: number; but: number } | null = null;
  for (const [id, a, but] of compteurs) {
    if (ok.has(id)) continue;
    if (!m || a / but > m.a / m.but) m = { badge: BADGES.find((b) => b.id === id)!, a: Math.min(a, but), but };
  }
  return m;
}

// Ce qui est partagé avec les amis (profil publié) : chiffres courts, validés par le serveur.
export interface StatsPubliques { v: number; s: number; ms: number; ca: number; dm: number; cp: string | null }
export function statsPubliques(c: Collection): StatsPubliques {
  const s = statsDe(c);
  return { v: c.victoires, s: s.serie, ms: s.meilleureSerie, ca: cartesTrouvees(c), dm: Math.max(s.divisionMax, c.classement.division), cp: cartePreferee(c)?.id ?? null };
}
