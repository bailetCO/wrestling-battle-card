// L'Album de l'archipel (Corentin, 10/12/2026 : idée 4 de la maquette « La collection dans le monde ouvert »).
// Règles sans affichage ; chiffres et textes : REGLES.album. Chaque île a sa page : les lutteurs à battre (les gardiens
// du pont qui y mène, et ceux nommés dans la page), les personnages à rencontrer, les trouvailles (les objets cachés
// de l'île). Chaque case remplie est une « vignette ». L'album ne note rien lui-même : il lit le Carnet des lutteurs
// (src/moteur/carnet.ts), qui retient les victoires, les personnages rencontrés et les objets trouvés. Une page
// complète donne un booster, une seule fois, et son tampon doré.
import { REGLES } from './config';
import type { EtatCarnet } from './carnet';

const A = REGLES.album;
interface DefPage { lieu: string; ponts: readonly string[]; lutteurs: readonly string[]; persos: readonly { nom: string; ids: readonly string[] }[] }
export interface PageAlbum { lieu: string; lutteurs: string[]; persos: { nom: string; ids: readonly string[] }[]; trouvailles: string[] }
export interface CasesAlbum { lutteurs: boolean[]; persos: boolean[]; trouvailles: boolean[]; fait: number; total: number; complet: boolean }

/** Les pages de l'album, dans l'ordre. Les lutteurs : les gardiens des ponts de la page (ceux qui barrent vraiment le
 * passage), puis ceux nommés. Les trouvailles : les objets cachés de l'île. */
export function pagesAlbum(pages: readonly DefPage[] = A.pages as readonly DefPage[]): PageAlbum[] {
  const ponts = REGLES.ponts as Record<string, { gardiens: readonly { carte: string; laissePasser?: boolean }[] }>;
  return pages.map((p) => ({
    lieu: p.lieu,
    lutteurs: [...new Set([...p.ponts.flatMap((pont) => (ponts[pont]?.gardiens ?? []).filter((g) => !g.laissePasser).map((g) => g.carte)), ...p.lutteurs])],
    persos: p.persos.map((x) => ({ nom: x.nom, ids: x.ids })),
    trouvailles: REGLES.collectionObjets.caches.filter((c) => c.lieu === p.lieu).map((c) => c.id),
  }));
}
export const pageAlbum = (lieu: string): PageAlbum | null => pagesAlbum().find((p) => p.lieu === lieu) ?? null;

/** Les personnages que l'album suit (leurs identifiants dans le monde) : le Carnet ne note que ceux-là. */
export const persosDeLAlbum = (): Set<string> => new Set(pagesAlbum().flatMap((p) => p.persos.flatMap((x) => x.ids)));

/** Les cases d'une page : remplies ou non. `dejaLa` : les objets que le joueur a déjà (Sac, coffre-fort) comptent comme trouvés. */
export function casesAlbum(page: PageAlbum, e: EtatCarnet | undefined, dejaLa: readonly string[] = []): CasesAlbum {
  const lutteurs = page.lutteurs.map((id) => (e?.fiches[id]?.v ?? 0) > 0);
  const persos = page.persos.map((x) => x.ids.some((id) => e?.persos.includes(id)));
  const trouvailles = page.trouvailles.map((id) => !!e?.trouvailles.includes(id) || dejaLa.includes(id));
  const toutes = [...lutteurs, ...persos, ...trouvailles], fait = toutes.filter(Boolean).length;
  return { lutteurs, persos, trouvailles, fait, total: toutes.length, complet: toutes.length > 0 && fait === toutes.length };
}
/** L'avancement d'une page en pourcentage (arrondi ; 100 seulement quand tout y est). */
export function pourcentAlbum(c: Pick<CasesAlbum, 'fait' | 'total'>): number {
  if (!c.total) return 0;
  return c.fait >= c.total ? 100 : Math.min(99, Math.round((c.fait / c.total) * 100));
}
/** Tout l'album : les vignettes posées, leur total, les pages finies. */
export function totalAlbum(e: EtatCarnet | undefined, dejaLa: readonly string[] = []): { fait: number; total: number; pagesFinies: number; pages: number } {
  const cases = pagesAlbum().map((p) => casesAlbum(p, e, dejaLa));
  return { fait: cases.reduce((n, c) => n + c.fait, 0), total: cases.reduce((n, c) => n + c.total, 0), pagesFinies: cases.filter((c) => c.complet).length, pages: cases.length };
}

/** Le tampon d'une page : « doré » (complète, récompense reçue), « à prendre » (complète, booster à recevoir), sinon « en cours ». */
export function tamponAlbum(lieu: string, e: EtatCarnet | undefined, dejaLa: readonly string[] = []): 'dore' | 'aPrendre' | 'enCours' {
  const p = pageAlbum(lieu);
  if (!p || !casesAlbum(p, e, dejaLa).complet) return 'enCours';
  return e?.pages.includes(lieu) ? 'dore' : 'aPrendre';
}
/** Le joueur prend la récompense d'une page complète : le booster de REGLES.album.recompense, une seule fois par page. */
export function recompenseAlbum(lieu: string, e: EtatCarnet | undefined, dejaLa: readonly string[] = []): { etat: EtatCarnet; booster: string } | null {
  if (!e || tamponAlbum(lieu, e, dejaLa) !== 'aPrendre') return null;
  return { etat: { ...e, pages: [...e.pages, lieu] }, booster: A.recompense };
}
