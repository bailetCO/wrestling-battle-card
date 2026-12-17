// Le Nexus WBC (Corentin, 16/12/2026) : le monde virtuel de la porte Online du Hall, où chaque mode de combat a son
// stand. Règles sans affichage ; chiffres et textes : REGLES.hall.online.nexus. Style : GUIDE-DE-STYLE § 9.
// - Un stand montre sa fiche (aperçu), puis le joueur choisit son mode : Classé, Entre amis, Ordinateur…
// - Un mode sans adresse (`ecran: null`) est « Bientôt » : il est grisé et n'ouvre jamais un écran vide.
import { REGLES } from './config';
import { hallVide, type EtatHall } from './hall';

const N = REGLES.hall.online.nexus;
export type StandNexus = (typeof N.stands)[number];
export type ModeNexus = StandNexus['modes'][number];

/** Le Nexus remplace-t-il la fenêtre des tuiles derrière la porte Online ? */
export const nexusActif = (): boolean => N.actif;
export const STANDS_NEXUS: readonly StandNexus[] = N.stands;
export const estStandNexus = (id: string): boolean => N.stands.some((s) => s.id === id);
export const standNexus = (id: string): StandNexus | undefined => N.stands.find((s) => s.id === id);

/** Un mode est prêt quand il a un écran à ouvrir. */
export const modePret = (m: ModeNexus): boolean => typeof m.ecran === 'string' && m.ecran.startsWith('#') && m.ecran.length > 1;

/** Les modes d'un stand, chacun avec son état : prêt, ou « Bientôt ». */
export function modesDuStand(id: string): { mode: ModeNexus; pret: boolean }[] {
  return (standNexus(id)?.modes ?? []).map((mode) => ({ mode, pret: modePret(mode) }));
}

/** Le mode choisi à l'ouverture de la fiche : le premier prêt, sinon le premier (tout est « Bientôt »). */
export function modeDeDepart(id: string): string | null {
  const m = modesDuStand(id);
  return (m.find((x) => x.pret) ?? m[0])?.mode.id ?? null;
}

/** Le stand a-t-il au moins un mode prêt ? Sinon toute sa fiche est « Bientôt ». */
export const standOuvert = (id: string): boolean => modesDuStand(id).some((m) => m.pret);

/**
 * Ce que lance « Entrer » : l'écran du mode et s'il faut chercher tout de suite un adversaire (le classé).
 * null : stand ou mode inconnu, ou mode « Bientôt » : rien ne s'ouvre.
 */
export function lancementNexus(standId: string, modeId: string): { ecran: string; direct: boolean; titre: string } | null {
  const s = standNexus(standId), m = s?.modes.find((x) => x.id === modeId);
  if (!s || !m || !modePret(m)) return null;
  return { ecran: m.ecran as string, direct: m.direct, titre: s.nom };
}

// ---------- Le départ vers le Nexus (Corentin, 17/12/2026) : billet, tampon « Online », téléportation ----------
const B = N.billet;
/** Le billet du Nexus : tout ce que le jeu écrit dessus. */
export function billetNexus(coach: string): { vol: string; depart: string; nomDepart: string; arrivee: string; nomArrivee: string; coach: string; porte: string; siege: string; mode: string; talon: string } {
  return { vol: B.vol, depart: B.depart, nomDepart: B.nomDepart, arrivee: B.arrivee, nomArrivee: B.nomArrivee, coach: coach || 'Coach', porte: B.porte, siege: B.siege, mode: B.mode, talon: `${B.arrivee} · ${B.vol.replace(/\D/g, '')}` };
}
/**
 * Partir vers le Nexus : le tampon « Online » se pose au premier départ, daté du jour. Il est rangé à part des six
 * guichets : il ne compte pas comme un embarquement d'aventure (le joueur n'est pas « parti » à SBH).
 */
export function embarquerNexus(hall: EtatHall | undefined, jour: string): { hall: EtatHall; pose: boolean } {
  const h = hall ?? hallVide(), id = N.tampon.id;
  if (h.tampons[id]) return { hall: h, pose: false };
  return { hall: { ...h, tampons: { ...h.tampons, [id]: jour } }, pose: true };
}
/** Le jour du tampon « Online » (null : jamais parti vers le Nexus). */
export const tamponNexus = (hall: EtatHall | undefined): string | null => hall?.tampons[N.tampon.id] ?? null;

// ---------- La Place ronde (Corentin, 17/12/2026) : où se trouve chaque élément ----------
export type Cote = 'nord' | 'sud' | 'est' | 'ouest';
/**
 * Un point de l'anneau : `angle` en degrés (0 = le nord, 90 = l'est), `rayon` en mètres depuis le socle. `cote` : le
 * côté de l'élément qui regarde le socle (sa porte), arrondi au plus proche des quatre (les éléments restent droits).
 */
export function placeSurAnneau(angle: number, rayon: number): { x: number; z: number; cote: Cote } {
  const a = (angle * Math.PI) / 180, x = Math.round(Math.sin(a) * rayon * 100) / 100, z = Math.round(-Math.cos(a) * rayon * 100) / 100;
  const cote: Cote = Math.abs(x) > Math.abs(z) ? (x < 0 ? 'est' : 'ouest') : z < 0 ? 'sud' : 'nord';
  return { x, z, cote };
}
/** Un élément de la place : sa place, sa taille (tournée selon son côté), son genre et le motif de son chemin. */
export interface PlaceNexus { id: string; nom: string; genre: 'stand' | 'vedette' | 'socle' | 'batiment' | 'porte'; x: number; z: number; l: number; p: number; h: number; cote: Cote; chemin: string }
const taille = (t: { l: number; p: number; h: number }, cote: Cote) => (cote === 'est' || cote === 'ouest' ? { l: t.p, p: t.l, h: t.h } : { l: t.l, p: t.p, h: t.h });
/** Tous les éléments de l'anneau : stands (et emplacements réservés), petits bâtiments, porte du Hall. */
export function placesNexus(): PlaceNexus[] {
  const A = N.anneau.rayon, out: PlaceNexus[] = [];
  for (const s of N.stands) {
    const genre = s.vedette ? 'vedette' : s.petit ? 'socle' : 'stand', t = s.vedette ? N.vedette : s.petit ? { l: 3, p: 3, h: 1.6 } : N.stand;
    const p = placeSurAnneau(s.angle, s.vedette ? N.vedette.rayon : A);
    out.push({ id: s.id, nom: s.nom, genre, x: p.x, z: p.z, ...taille(t, p.cote), cote: p.cote, chemin: s.chemin });
  }
  for (const b of N.batiments) {
    const p = placeSurAnneau(b.angle, A);
    out.push({ id: b.id, nom: b.nom, genre: 'batiment', x: p.x, z: p.z, ...taille(N.batiment, p.cote), cote: p.cote, chemin: b.chemin });
  }
  const S = N.sortie, p = placeSurAnneau(S.angle, S.rayon);
  out.push({ id: S.id, nom: S.nom, genre: 'porte', x: p.x, z: p.z, l: S.l, p: S.p, h: S.h, cote: p.cote, chemin: S.chemin });
  return out;
}
/** L'illustration d'un stand (public/ui/nexus/), s'il en a une. */
export const imageStand = (id: string): string | null => standNexus(id)?.image ?? null;
