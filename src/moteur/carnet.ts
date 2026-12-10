// Le Carnet des lutteurs et la carte gagnée sur le tapis (Corentin, 10/12/2026 : idées 1 et 2 de la maquette « La
// collection dans le monde ouvert »). Règles sans affichage ; chiffres et textes : REGLES.carnet.
//
// Le Carnet. Le coach tient un carnet : chaque lutteur y a sa fiche, d'abord en ombre noire. Elle se remplit en quatre
// temps : croisé (on lui a parlé), affronté, battu, carte (sa carte est dans la collection). Le carnet compte, pour
// chaque lutteur, les discussions, les combats et les victoires (les défaites : combats moins victoires), et retient
// où on l'a vu la première fois. Une page par nation (les 120 lutteurs) et une page « Archipel » pour les lutteurs du
// monde dont la carte n'est pas dans les 120 (Tengiz, Pedro, Cocoach, Malik).
//
// La carte se gagne sur le tapis. La première victoire contre un lutteur du monde (gardien d'un pont, adversaire de
// la Carrière, fantôme de l'Île des Lutteurs) donne sa carte : une seule fois par lutteur dans tout le jeu, et
// seulement si elle manque au joueur. Garde-fou : un Légendaire donne des fragments de sa carte, pas la carte.
import { LUTTEURS, NATIONS, REGLES, trouverLutteur } from './config';
import type { DefLutteur } from './types';
import type { Gardien } from './ponts';

const K = REGLES.carnet;
const GARDIENS: readonly Gardien[] = Object.values(REGLES.ponts as Record<string, { gardiens: readonly Gardien[] }>).flatMap((p) => p.gardiens);

/** Une fiche : `d` discussions, `c` combats, `v` victoires, `ou` : où on l'a vu la première fois (clé de REGLES.carnet.lieux). */
export interface FicheCarnet { d: number; c: number; v: number; ou?: string }
/** `fiches` : par carte de lutteur ; `cartes` : les lutteurs dont la victoire a déjà donné la carte (ou les fragments) ;
 * `persos` et `trouvailles` : les personnages rencontrés et les objets cachés trouvés (l'Album de l'archipel) ;
 * `pages` : les pages de l'Album déjà récompensées. */
export interface EtatCarnet { fiches: Record<string, FicheCarnet>; cartes: string[]; persos: string[]; trouvailles: string[]; pages: string[] }
/** D'où vient un combat du monde (pour la carte gagnée) ; les autres valeurs ne donnent jamais de carte. */
export type SourceCombat = 'gardien' | 'carriere' | 'ileLutteurs' | 'malik' | 'avis';
export type EtatFiche = 'inconnu' | 'croise' | 'affronte' | 'battu';

export const carnetVide = (): EtatCarnet => ({ fiches: {}, cartes: [], persos: [], trouvailles: [], pages: [] });

const entier = (x: unknown, max = 99_999): number => (typeof x === 'number' && Number.isFinite(x) && x > 0 ? Math.min(max, Math.floor(x)) : 0);
const textes = (x: unknown, max: number): string[] => (Array.isArray(x) ? [...new Set(x.filter((t): t is string => typeof t === 'string' && t.length > 0 && t.length <= 60))].slice(0, max) : []);
const INTERDITS = new Set(['__proto__', 'constructor', 'prototype']);

/** Lecture d'une sauvegarde : valeurs sûres. Une vieille sauvegarde (sans carnet) rend un carnet vide ; une fiche
 * abîmée est ignorée ; les victoires ne dépassent jamais les combats. */
export function lireCarnet(x: unknown): EtatCarnet {
  const e = carnetVide();
  if (!x || typeof x !== 'object') return e;
  const b = x as Record<string, unknown>;
  if (b.fiches && typeof b.fiches === 'object') {
    for (const [id, f] of Object.entries(b.fiches as Record<string, unknown>).slice(0, 400)) {
      if (INTERDITS.has(id) || id.length > 60 || !f || typeof f !== 'object') continue;
      const o = f as Record<string, unknown>, c = entier(o.c), fiche: FicheCarnet = { d: entier(o.d), c, v: Math.min(c, entier(o.v)) };
      if (typeof o.ou === 'string' && o.ou.length <= 40) fiche.ou = o.ou;
      if (fiche.d || fiche.c) e.fiches[id] = fiche;
    }
  }
  e.cartes = textes(b.cartes, 400); e.persos = textes(b.persos, 200); e.trouvailles = textes(b.trouvailles, 200); e.pages = textes(b.pages, 40);
  return e;
}

const ficheDe = (e: EtatCarnet | undefined, carte: string): FicheCarnet => e?.fiches[carte] ?? { d: 0, c: 0, v: 0 };
const avecFiche = (e: EtatCarnet | undefined, carte: string, f: FicheCarnet): EtatCarnet => { const base = e ?? carnetVide(); return { ...base, fiches: { ...base.fiches, [carte]: f } }; };

/** Le joueur parle à un lutteur : une discussion de plus ; la première rencontre retient l'endroit. */
export function noterDiscussionCarnet(e: EtatCarnet | undefined, carte: string, ou: string): EtatCarnet {
  const f = ficheDe(e, carte);
  return avecFiche(e, carte, { ...f, d: f.d + 1, ou: f.ou ?? ou });
}
/** Un combat contre un lutteur est fini : un combat de plus, et une victoire s'il est gagné. */
export function noterCombatCarnet(e: EtatCarnet | undefined, carte: string, gagne: boolean, ou: string): EtatCarnet {
  const f = ficheDe(e, carte);
  return avecFiche(e, carte, { ...f, c: f.c + 1, v: f.v + (gagne ? 1 : 0), ou: f.ou ?? ou });
}

/** Où en est une fiche : inconnu (ombre noire), croisé, affronté ou battu. La carte possédée se lit à part. */
export function etatFiche(e: EtatCarnet | undefined, carte: string): EtatFiche {
  const f = ficheDe(e, carte);
  return f.v > 0 ? 'battu' : f.c > 0 ? 'affronte' : f.d > 0 ? 'croise' : 'inconnu';
}
/** Les quatre temps de la fiche, chacun allumé ou non. */
export function tempsFiche(e: EtatCarnet | undefined, carte: string, possede: boolean): { croise: boolean; affronte: boolean; battu: boolean; carte: boolean } {
  const f = ficheDe(e, carte);
  return { croise: f.d > 0, affronte: f.c > 0, battu: f.v > 0, carte: possede };
}
/** Une fiche est « ouverte » (plus d'ombre noire) dès qu'on a croisé ou affronté le lutteur, ou qu'on a sa carte. */
export const ficheOuverte = (e: EtatCarnet | undefined, carte: string, possede: boolean): boolean => possede || etatFiche(e, carte) !== 'inconnu';
/** La carte de la fiche est en couleur quand le lutteur est battu, ou que sa carte est dans la collection ; grise sinon. */
export const ficheEnCouleur = (e: EtatCarnet | undefined, carte: string, possede: boolean): boolean => possede || etatFiche(e, carte) === 'battu';
/** Les chiffres d'une fiche. */
export function chiffresFiche(e: EtatCarnet | undefined, carte: string): { discussions: number; combats: number; victoires: number; defaites: number; ou: string | null } {
  const f = ficheDe(e, carte);
  return { discussions: f.d, combats: f.c, victoires: f.v, defaites: f.c - f.v, ou: f.ou && K.lieux[f.ou] ? K.lieux[f.ou] : null };
}

// ---------- Les pages ----------
export interface PageCarnet { id: string; nom: string; cartes: string[] }
const DANS_LES_120 = new Set(LUTTEURS.map((l) => l.id));
/** Les lutteurs du monde dont la carte n'est pas dans les 120 : les gardiens des ponts et Malik. */
export function cartesDuMonde(): string[] {
  return [...new Set([...GARDIENS.map((g) => g.carte), REGLES.malik.carte])].filter((id) => !DANS_LES_120.has(id));
}
/** Les pages du carnet : une par nation (dans l'ordre des nations, les lutteurs dans l'ordre de la collection), puis « Archipel ». */
export function pagesCarnet(): PageCarnet[] {
  const nations = NATIONS.map((n) => ({ id: n.id as string, nom: n.nom, cartes: LUTTEURS.filter((l) => l.nation === n.id).map((l) => l.id) }));
  const monde = cartesDuMonde();
  return monde.length ? [...nations, { id: K.pageMonde.id, nom: K.pageMonde.nom, cartes: monde }] : nations;
}
/** Toutes les fiches du carnet, dans l'ordre : le numéro d'une fiche est sa place dans cette liste (n° 001…). */
export const cartesDuCarnet = (): string[] => pagesCarnet().flatMap((p) => p.cartes);
export const numeroFiche = (carte: string): number => cartesDuCarnet().indexOf(carte) + 1;
export const dansLeCarnet = (carte: string): boolean => numeroFiche(carte) > 0;
/** La page d'une fiche. */
export const pageDeLaFiche = (carte: string): PageCarnet | null => pagesCarnet().find((p) => p.cartes.includes(carte)) ?? null;

/** Les quatre compteurs du haut du carnet (sur les fiches du carnet seulement). */
export function compteursCarnet(e: EtatCarnet | undefined, possede: (carte: string) => boolean): { croises: number; affrontes: number; battus: number; cartes: number; total: number } {
  const ids = cartesDuCarnet();
  const n = (f: (t: ReturnType<typeof tempsFiche>) => boolean) => ids.filter((id) => f(tempsFiche(e, id, possede(id)))).length;
  return { croises: n((t) => t.croise), affrontes: n((t) => t.affronte), battus: n((t) => t.battu), cartes: n((t) => t.carte), total: ids.length };
}
/** L'avancement d'une page : ses fiches ouvertes. */
export function avancementPageCarnet(e: EtatCarnet | undefined, page: PageCarnet, possede: (carte: string) => boolean): { ouvertes: number; total: number } {
  return { ouvertes: page.cartes.filter((id) => ficheOuverte(e, id, possede(id))).length, total: page.cartes.length };
}

// ---------- Ce que dit un lutteur ----------
const empreinte = (s: string): number => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
/** Sa phrase : celle du gardien qu'il est sur un pont, sinon une phrase de son style de lutte (toujours la même). */
export function phraseDuLutteur(l: Pick<DefLutteur, 'id' | 'familleSpeciale'>): string {
  const gardien = GARDIENS.find((g) => g.carte === l.id);
  if (gardien) return gardien.texte;
  const liste: readonly string[] = K.phrases[l.familleSpeciale] ?? K.phrases.attaque;
  return liste[empreinte(l.id) % liste.length];
}

// ---------- La carte se gagne sur le tapis ----------
export interface GainVictoire { etat: EtatCarnet; carte: string | null; fragments: { nation: string; n: number } | null }
/** Ce que la victoire met en jeu (à montrer avant le combat) : « carte », « fragments », ou rien. */
export function enjeuVictoire(e: EtatCarnet | undefined, carte: string, source: SourceCombat, possede: boolean): 'carte' | 'fragments' | null {
  if (!(K.carteGagnee.sources as readonly string[]).includes(source) || e?.cartes.includes(carte)) return null;
  const l = trouverLutteur(carte);
  if (l.rarete === 'legendaire') return possede && K.carteGagnee.seulementSiManquante ? null : 'fragments';
  if (l.rarete === 'champion') return null; // un Champion du Monde ne se donne jamais
  return possede && K.carteGagnee.seulementSiManquante ? null : 'carte';
}
/**
 * Une victoire contre un lutteur du monde. La première (par lutteur, pour une source qui en donne) : sa carte, ou des
 * fragments s'il est Légendaire. Le lutteur est alors noté : il ne donnera plus rien, même si le joueur avait déjà sa carte.
 * `possede` : le joueur a déjà sa carte (elle ne lui manque pas : rien n'est donné).
 */
export function gainVictoire(e: EtatCarnet | undefined, carte: string, source: SourceCombat, possede: boolean): GainVictoire {
  const base = e ?? carnetVide();
  if (!(K.carteGagnee.sources as readonly string[]).includes(source) || base.cartes.includes(carte)) return { etat: base, carte: null, fragments: null };
  const enjeu = enjeuVictoire(base, carte, source, possede), etat = { ...base, cartes: [...base.cartes, carte] };
  if (enjeu === 'carte') return { etat, carte, fragments: null };
  if (enjeu === 'fragments') return { etat, carte: null, fragments: { nation: trouverLutteur(carte).nation, n: K.carteGagnee.fragmentsLegendaire } };
  return { etat, carte: null, fragments: null };
}

// ---------- L'Album : personnages rencontrés, objets trouvés ----------
/** Le joueur parle à un personnage du monde (noté une fois). */
export function noterPerso(e: EtatCarnet | undefined, perso: string): EtatCarnet {
  const base = e ?? carnetVide();
  return base.persos.includes(perso) ? base : { ...base, persos: [...base.persos, perso] };
}
/** Le joueur ramasse un objet caché (noté une fois, même si l'objet repart ensuite chez le brocanteur). */
export function noterTrouvaille(e: EtatCarnet | undefined, objet: string): EtatCarnet {
  const base = e ?? carnetVide();
  return base.trouvailles.includes(objet) ? base : { ...base, trouvailles: [...base.trouvailles, objet] };
}
