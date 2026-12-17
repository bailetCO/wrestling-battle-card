// Séries de cartes et styles (étape 1, 02/12/2026, décisions de Corentin ; sans affichage).
// - Séries : Base (les 120 lutteurs, les 12 Champions du Monde, Darius et Cocoach), Personnage (la carte
//   Personnage ; bientôt une 2e possible), Créateurs (cartes des codes créateurs), Noël (❄ : versions Noël
//   des créateurs, SERIE_NOEL dans config.ts), Classique (collection classique, SERIE_CLASSIQUE, 03/12/2026).
// - Numéro de série : un numéro par ILLUSTRATION (une par rareté atteignable, de la rareté de départ de
//   la carte jusqu'au Champion du Monde), dans l'ordre : nation, lutteur, rareté ; puis les Champions du
//   Monde et les cartes à part. Série Noël : numérotation à part, dans l'ordre de SERIE_NOEL.
// - Styles : un style de série (aujourd'hui « noel ») se pose sur une carte choisie par le joueur et
//   l'habille pour toujours. La carte reste dans sa série (affichée habillée) et apparaît aussi à la fin
//   de la série du style. Une carte ne reçoit pas le style de sa propre série.

import { CARTES_NY, CARTES_SPECIALES, CHAMPIONS, LUTTEURS, RARETES_BEACH, SERIE_BEACH, idBeach, SERIE_MARQUES, NATIONS, NIVEAUX, POIDS_LUTTEURS, SERIE_CLASSIQUE, SERIE_NOEL, STYLE_NOEL_PERSONNAGE, TAILLE_SERIE_NOEL, type NiveauCarte } from '../moteur';
import { ID_ADVERSE, ID_PERSONNAGE } from './personnage';

export type IdSerie = 'base' | 'personnage' | 'createurs' | 'noel' | 'classique' | 'marques' | 'grandchampion' | 'beach' | 'ny';
// Ordre et noms courts des séries dans les boutons de filtre (Ma collection, Mon équipe, Fusion).
export const SERIES_ORDRE: IdSerie[] = ['base', 'classique', 'createurs', 'noel', 'personnage', 'marques', 'beach', 'ny', 'grandchampion'];
export const NOM_SERIE_FILTRE: Record<IdSerie, string> = { base: 'Base', personnage: 'Mon lutteur', createurs: 'Créateurs', noel: 'Noël', classique: 'Classique', marques: 'Marques', beach: 'Beach', ny: 'New York', grandchampion: 'Grand Champion' };
export type IdStyle = 'noel';
export const STYLES: IdStyle[] = ['noel'];
export const SERIE_DU_STYLE: Record<IdStyle, IdSerie> = { noel: 'noel' };

export const SERIES: { id: IdSerie; nom: string }[] = [
  { id: 'base', nom: 'Série de base' },
  { id: 'personnage', nom: 'Mon lutteur' },
  { id: 'createurs', nom: 'Créateurs' },
  { id: 'noel', nom: 'Noël' },
  { id: 'classique', nom: 'Classique' },
  { id: 'marques', nom: 'Marques & Sponsors' }, // 05/12/2026 (Nemea)
];

// Série de base habillée en classique (Corentin, 03/12/2026) : les 24 épiques et 12 légendaires de la série de
// base prennent le modèle classique partout (logo WBC, « Classic Collection ») en gardant leur illustration, et
// rejoignent l'onglet et la numérotation de la collection classique. Elles restent des cartes de la série de base
// pour tout le reste (boosters, fusion, améliorations) : seuls l'habillage, le numéro et l'onglet changent.
export const LUTTEURS_CLASSIQUES = LUTTEURS.filter((l) => l.rarete === 'epique' || l.rarete === 'legendaire');
const IDS_LUTTEURS_CLASSIQUES = new Set(LUTTEURS_CLASSIQUES.map((l) => l.id));
export const baseClassique = (id: string) => IDS_LUTTEURS_CLASSIQUES.has(id);

export function serieDe(id: string): IdSerie {
  if (id === ID_PERSONNAGE || id === ID_ADVERSE || id.startsWith(`${ID_PERSONNAGE}-`)) return 'personnage';
  if (id.startsWith('noel-')) return 'noel';
  if (id.startsWith('classique-')) return 'classique';
  if (id.startsWith('marque-')) return 'marques';
  if (id.startsWith('createur-')) return 'createurs';
  if (id.startsWith('grand-champion-')) return 'grandchampion'; // édition Grand Champion (07/12/2026)
  if (id.startsWith('beach-')) return 'beach'; // Beach Wrestling Summer (07/12/2026)
  if (CARTES_NY.some((c) => c.id === id)) return 'ny'; // champions de quartier de New York (11/12/2026)
  return 'base';
}

// Carte au modèle classique : la collection classique et la série de base habillée. Toujours classique : le
// style Noël ne s'y pose pas (Corentin, 03/12/2026).
export const habillageClassique = (id: string) => serieDe(id) === 'classique' || baseClassique(id);

// Raretés illustrées d'une carte : de sa rareté de départ jusqu'au Champion du Monde.
const raretesDe = (rarete: NiveauCarte) => NIVEAUX.slice(NIVEAUX.indexOf(rarete));

// Série de base : clé « id|rareté » → numéro (1, 2, …).
const NUMEROS_BASE = (() => {
  const m = new Map<string, number>();
  let n = 0;
  for (const nation of NATIONS) {
    for (const l of LUTTEURS.filter((x) => x.nation === nation.id && !baseClassique(x.id))) for (const r of raretesDe(l.rarete)) m.set(`${l.id}|${r}`, ++n);
  }
  for (const l of [...CHAMPIONS, ...CARTES_SPECIALES]) for (const r of raretesDe(l.rarete)) m.set(`${l.id}|${r}`, ++n);
  return m;
})();
export const TOTAL_BASE = NUMEROS_BASE.size;

// Série Noël : 1 numéro pour un Champion du Monde, 2 pour une Légendaire (Légendaire puis Champion).
const NUMEROS_NOEL = (() => {
  const m = new Map<string, number>();
  let n = 0;
  for (const c of SERIE_NOEL) for (const r of raretesDe(c.rarete)) m.set(`${c.id}|${r}`, ++n);
  return m;
})();
// Total prévu quand la série est complète : les cartes déjà listées, plus les suivantes en Légendaire (2 chacune).
export const TOTAL_NOEL = NUMEROS_NOEL.size + Math.max(0, TAILLE_SERIE_NOEL - SERIE_NOEL.length) * 2;

// Collection classique (Corentin, 03/12/2026) : même règle, dans l'ordre de SERIE_CLASSIQUE, puis les épiques et
// légendaires de la série de base (ordre nation, lutteur, rareté) ; le total est le nombre d'illustrations déjà là
// (il s'ajuste tout seul à chaque carte ajoutée).
const NUMEROS_CLASSIQUE = (() => {
  const m = new Map<string, number>();
  let n = 0;
  for (const c of SERIE_CLASSIQUE) for (const r of raretesDe('epique')) m.set(`${c.id}|${r}`, ++n); // 3 niveaux (07/12/2026)
  for (const nation of NATIONS) {
    for (const l of LUTTEURS_CLASSIQUES.filter((x) => x.nation === nation.id)) for (const r of raretesDe(l.rarete)) m.set(`${l.id}|${r}`, ++n);
  }
  return m;
})();
export const TOTAL_CLASSIQUE = NUMEROS_CLASSIQUE.size;

// Collection Marques & Sponsors (05/12/2026) : même règle, dans l'ordre de SERIE_MARQUES (Épique, Légendaire, Champion).
const NUMEROS_MARQUES = (() => {
  const m = new Map<string, number>();
  let n = 0;
  for (const c of SERIE_MARQUES) for (const r of raretesDe('epique')) m.set(`${c.id}|${r}`, ++n);
  return m;
})();
export const TOTAL_MARQUES = NUMEROS_MARQUES.size;

// Série Beach Wrestling Summer (07/12/2026) : une carte = une illustration, dans l'ordre de SERIE_BEACH (personne, puis
// commune, rare, épique, légendaire, champion) : 001/120.
const NUMEROS_BEACH = (() => {
  const m = new Map<string, number>();
  let n = 0;
  for (const e of SERIE_BEACH) for (const r of RARETES_BEACH) m.set(`${idBeach(e.nom, r)}|${r}`, ++n);
  return m;
})();
export const TOTAL_BEACH = NUMEROS_BEACH.size;

// Série New York (11/12/2026) : une carte = une illustration, dans l'ordre de CARTES_NY (champion, puis Épique,
// Légendaire) : 001/010.
const NUMEROS_NY = new Map(CARTES_NY.map((c, i) => [`${c.id}|${c.rarete}`, i + 1]));
export const TOTAL_NY = NUMEROS_NY.size;

// Numéro de l'illustration d'une carte à une rareté (null : pas de numéro, ex. carte Personnage ou créateur).
export function numeroSerie(id: string, rarete: NiveauCarte): { serie: IdSerie; numero: number; total: number } | null {
  const serie = baseClassique(id) ? 'classique' : serieDe(id);
  if (serie === 'base') { const n = NUMEROS_BASE.get(`${id}|${rarete}`); return n ? { serie, numero: n, total: TOTAL_BASE } : null; }
  if (serie === 'noel') { const n = NUMEROS_NOEL.get(`${id}|${rarete}`); return n ? { serie, numero: n, total: TOTAL_NOEL } : null; }
  if (serie === 'marques') { const n = NUMEROS_MARQUES.get(`${id}|${rarete}`); return n ? { serie, numero: n, total: TOTAL_MARQUES } : null; }
  if (serie === 'beach') { const n = NUMEROS_BEACH.get(`${id}|${rarete}`); return n ? { serie, numero: n, total: TOTAL_BEACH } : null; }
  if (serie === 'ny') { const n = NUMEROS_NY.get(`${id}|${rarete}`); return n ? { serie, numero: n, total: TOTAL_NY } : null; }
  if (serie === 'classique') { const n = NUMEROS_CLASSIQUE.get(`${id}|${rarete}`); return n ? { serie, numero: n, total: TOTAL_CLASSIQUE } : null; }
  return null;
}
export const texteNumero = (n: { numero: number; total: number }) => `${String(n.numero).padStart(3, '0')}/${String(n.total).padStart(3, '0')}`;

// Dos de carte de chaque série (Corentin, 02/12/2026) : une série sans dos à elle prend le dos habituel.
// C'est la série de la carte qui compte (une carte habillée du style Noël garde le dos de sa série).
const DOS_SERIE: Partial<Record<IdSerie, string>> = { noel: 'ui/noel/dos.webp', ny: 'ui/ny/dos.webp' };
export const DOS_DEFAUT = 'ui/cadres/dos.webp';
export const dosDe = (id: string): string => DOS_SERIE[serieDe(id)] ?? DOS_DEFAUT;

// Catégorie de poids d'un lutteur (null pour les cartes sans catégorie : Personnage, créateurs…).
export const poidsDe = (id: string): number | null => POIDS_LUTTEURS[id] ?? null;

// ---------- Styles du joueur (sauvegarde) ----------

export interface EtatStyles {
  stock: Partial<Record<IdStyle, number>>; // styles gagnés, pas encore posés
  poses: Record<string, IdStyle>; // carte → style posé (pour toujours : un style posé est consommé)
  // Cartes dont le style posé est rangé (Corentin, 02/12/2026) : la carte le garde et peut le remettre,
  // mais affiche à la place un style de carte débloqué (Champion du Monde) ou aucun style.
  ranges?: string[];
  // Style offert à la carte Personnage (03/12/2026) : à annoncer par une fenêtre de Darius (une fois).
  offertAAnnoncer?: boolean;
}
export const stylesVides = (): EtatStyles => ({ stock: {}, poses: {} });

// Lecture d'une sauvegarde : seulement des styles connus et des nombres entiers positifs.
export function lireStyles(x: unknown): EtatStyles {
  const s = stylesVides();
  if (!x || typeof x !== 'object') return s;
  const o = x as { stock?: unknown; poses?: unknown };
  if (o.stock && typeof o.stock === 'object') {
    for (const st of STYLES) {
      const v = (o.stock as Record<string, unknown>)[st];
      if (typeof v === 'number' && Number.isInteger(v) && v > 0) s.stock[st] = Math.min(v, 999);
    }
  }
  if (o.poses && typeof o.poses === 'object') {
    for (const [carte, st] of Object.entries(o.poses as Record<string, unknown>)) {
      if (carte === '__proto__' || !STYLES.includes(st as IdStyle)) continue;
      // Carte devenue classique (03/12/2026) : le style déjà posé revient dans le stock, pour ne pas le perdre.
      if (habillageClassique(carte)) gagnerStyle(s, st as IdStyle);
      else s.poses[carte] = st as IdStyle;
    }
  }
  if (Array.isArray((o as { ranges?: unknown }).ranges)) {
    const r = ((o as { ranges: unknown[] }).ranges).filter((c): c is string => typeof c === 'string' && !!s.poses[c]);
    if (r.length) s.ranges = [...new Set(r)];
  }
  if ((o as { offertAAnnoncer?: unknown }).offertAAnnoncer === true && s.poses[ID_PERSONNAGE]) s.offertAAnnoncer = true;
  return s;
}

// Style affiché sur la carte : le style posé, sauf s'il est rangé.
export const styleDe = (e: EtatStyles, carte: string): IdStyle | null => (e.ranges?.includes(carte) ? null : e.poses[carte] ?? null);
// La carte possède ce style (posé), qu'il soit affiché ou rangé.
export const stylePose = (e: EtatStyles, carte: string): IdStyle | null => e.poses[carte] ?? null;
// Affiche ou range le style posé d'une carte (il reste à elle dans les deux cas).
export function afficherStylePose(e: EtatStyles, carte: string, afficher: boolean) {
  if (!e.poses[carte]) return;
  const r = (e.ranges ?? []).filter((c) => c !== carte);
  if (!afficher) r.push(carte);
  if (r.length) e.ranges = r; else delete e.ranges;
}

export function gagnerStyle(e: EtatStyles, style: IdStyle, n = 1) {
  e.stock[style] = Math.min(999, (e.stock[style] ?? 0) + n);
}

// Pourquoi ce style ne peut pas aller sur cette carte (null : c'est possible).
export function refusStyle(e: EtatStyles, style: IdStyle, carte: string, possede: boolean): string | null {
  if (!(e.stock[style] ?? 0)) return 'Tu n\'as pas de style à poser.';
  if (!possede) return 'Tu ne possèdes pas cette carte.';
  if (serieDe(carte) === SERIE_DU_STYLE[style]) return 'Cette carte a déjà ce style : elle fait partie de sa série.';
  if (habillageClassique(carte)) return 'Les cartes classiques gardent toujours leur habillage.';
  if (serieDe(carte) === 'marques') return 'Les cartes Marques & Sponsors gardent toujours leur habillage.';
  if (serieDe(carte) === 'beach') return 'Les cartes Beach gardent toujours leur habillage.';
  if (serieDe(carte) === 'ny') return 'Les cartes New York gardent toujours leur habillage.';
  if (e.poses[carte]) return 'Cette carte a déjà ce style.';
  return null;
}

// Pose un style sur une carte (définitif) : un style du stock en moins.
export function poserStyle(e: EtatStyles, style: IdStyle, carte: string, possede: boolean): string | null {
  const refus = refusStyle(e, style, carte, possede);
  if (refus) return refus;
  e.stock[style] = (e.stock[style] ?? 0) - 1;
  if (!e.stock[style]) delete e.stock[style];
  e.poses[carte] = style;
  return null;
}

// Cartes habillées d'un style : montrées à la fin de la série du style.
export const cartesHabillees = (e: EtatStyles, style: IdStyle) => Object.keys(e.poses).filter((c) => e.poses[c] === style);

// Style Noël offert à la carte Personnage (Corentin, 03/12/2026) : pendant STYLE_NOEL_PERSONNAGE, une carte
// Personnage sans style reçoit le style Noël, sans toucher au stock. Une seule fois : un style déjà posé
// (affiché ou rangé avec « Sans style ») n'est jamais reposé. `annoncer` : l'ancien joueur verra une fenêtre.
export function offrirStylePersonnage(e: EtatStyles, aPersonnage: boolean, jour: string, annoncer: boolean): boolean {
  if (!aPersonnage || jour < STYLE_NOEL_PERSONNAGE.debut || jour > STYLE_NOEL_PERSONNAGE.fin) return false;
  if (e.poses[ID_PERSONNAGE]) return false;
  e.poses[ID_PERSONNAGE] = 'noel';
  if (annoncer) e.offertAAnnoncer = true;
  return true;
}
