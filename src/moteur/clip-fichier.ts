// Les fichiers de prises (combats 3D, lot 0, étape 4 du plan ; Corentin, 14/12/2026). Une prise = un petit fichier à
// part (public/clips/<prise>.json), allégé (20 images par seconde, sans les doigts, angles arrondis) et chargé seulement
// quand on la joue, puis gardé : le jeu ne télécharge que les prises qu'il montre. Sans aucun affichage.
// - cuireClip : calcule une prise (ses 3 versions, mains posées et pieds au sol compris) et la range image par image ;
// - alleger : la même cure pour des mouvements filmés (lot 1) : enlève les doigts, ré-échantillonne, arrondit ;
// - imageFichier : relit un instant du fichier (entre deux images, on mélange) ;
// - cacheClips : chaque prise n'est demandée qu'une fois, même si on la réclame deux fois de suite.
// Chiffres : REGLES.combat3d.fichiers.
import { REGLES } from './config';
import type { PoseAction, PosePantin } from './action-monde';
import { dureeClip, estSolo, imageClip, versionsDe, type Version } from './clip-a-deux';

const F = REGLES.combat3d.fichiers;
/** Un fichier de prise : les noms des valeurs (`champs`) puis, par version, une ligne de valeurs par image. */
export interface FichierClip { v: 1; action: string; ips: number; ecartDepart: number; champs: string[]; versions: Partial<Record<Version, number[][]>> }

const BASE = ['ecart', 'recul'], CORPS = ['haut', 'penche', 'tourne', 'cote', 'roule'];
const arrondi = (x: number, d = F.decimales) => { const k = 10 ** d, r = Math.round(x * k) / k; return r === 0 ? 0 : r; };

/** Un os de doigt (à jeter) ? */
export const estDoigt = (nom: string): boolean => { const n = nom.toLowerCase(); return F.doigts.some((m) => n.includes(m)); };

/**
 * Allège des pistes : garde les champs qui ne sont pas des doigts, ré-échantillonne de `ipsSource` à `ips` images par
 * seconde (en mélangeant les deux images voisines) et arrondit. La dernière image est toujours gardée.
 */
export function alleger(champs: string[], images: number[][], ipsSource: number, ips = F.ips): { champs: string[]; images: number[][] } {
  const garde = champs.map((c, i) => [c, i] as const).filter(([c]) => !estDoigt(c));
  if (!images.length) return { champs: garde.map(([c]) => c), images: [] };
  const duree = (images.length - 1) / ipsSource, n = Math.round(duree * ips), sortie: number[][] = [];
  for (let k = 0; k <= n; k++) {
    const pos = Math.min(images.length - 1, (k / ips) * ipsSource), i = Math.floor(pos), f = pos - i, a = images[i], b = images[Math.min(i + 1, images.length - 1)];
    sortie.push(garde.map(([, j]) => arrondi(a[j] + (b[j] - a[j]) * f)));
  }
  return { champs: garde.map(([c]) => c), images: sortie };
}

/** Calcule et range une prise : toutes ses versions, image par image (`ips` par seconde). */
export function cuireClip(action: string, ecartDepart = 1, ips = F.ips): FichierClip | null {
  const brut: Partial<Record<Version, PoseAction[]>> = {}, pieces = new Set<string>();
  for (const v of versionsDe(action)) {
    const d = dureeClip(action, v), n = Math.ceil(d * ips - 1e-9), poses: PoseAction[] = [];
    for (let k = 0; k <= n; k++) { const p = imageClip(action, v, Math.min(d, k / ips), ecartDepart); if (!p) return null; poses.push(p); }
    for (const p of poses) for (const q of estSolo(action) ? [p.attaquant] : [p.attaquant, p.defenseur]) Object.keys(q.pieces).forEach((x) => pieces.add(x));
    brut[v] = poses;
  }
  const noms = [...pieces].sort(), qui = estSolo(action) ? ['a'] as const : ['a', 'd'] as const;
  const champs = [...BASE, ...qui.flatMap((w) => [...CORPS, ...noms].map((c) => `${w}.${c}`))];
  const ligne = (p: PoseAction) => [p.ecart, p.recul, ...(estSolo(action) ? [p.attaquant] : [p.attaquant, p.defenseur]).flatMap((q) => [q.haut, q.penche, q.tourne ?? 0, q.cote ?? 0, q.roule ?? 0, ...noms.map((c) => q.pieces[c] ?? 0)])];
  const versions: FichierClip['versions'] = {};
  for (const v of versionsDe(action)) versions[v] = alleger(champs, brut[v]!.map(ligne), ips, ips).images;
  return { v: 1, action, ips, ecartDepart, champs: alleger(champs, [], ips).champs, versions };
}

/** La durée d'une version d'après son fichier, en secondes. */
export const dureeFichier = (f: FichierClip, version: Version): number => Math.max(0, ((f.versions[version]?.length ?? 1) - 1) / f.ips);

/** L'instant `t` (secondes) d'une version, relu dans le fichier : la pose des deux lutteurs, comme imageClip. */
export function imageFichier(f: FichierClip, version: Version, t: number): PoseAction | null {
  const images = f.versions[version];
  if (!images?.length) return null;
  const pos = Math.min(images.length - 1, Math.max(0, t * f.ips)), i = Math.floor(pos), k = pos - i, a = images[i], b = images[Math.min(i + 1, images.length - 1)];
  const val = (j: number) => a[j] + (b[j] - a[j]) * k;
  const corps = (w: 'a' | 'd'): PosePantin => {
    const p: PosePantin = { haut: 0, penche: 0, tourne: 0, cote: 0, roule: 0, pieces: {} };
    f.champs.forEach((c, j) => {
      if (!c.startsWith(w + '.')) return;
      const n = c.slice(2);
      if (n === 'haut' || n === 'penche' || n === 'tourne' || n === 'cote' || n === 'roule') p[n] = val(j); else p.pieces[n] = val(j);
    });
    return p;
  };
  return { ecart: val(f.champs.indexOf('ecart')), recul: val(f.champs.indexOf('recul')), attaquant: corps('a'), defenseur: corps('d') };
}

/** Où lire un corps dans une ligne du fichier : la colonne de chaque valeur (cherchée une seule fois par fichier). */
interface Colonnes { haut: number; penche: number; tourne: number; cote: number; roule: number; noms: string[]; cols: number[] }
const colonnes = new WeakMap<FichierClip, Record<'a' | 'd', Colonnes>>();
function colonnesDe(f: FichierClip): Record<'a' | 'd', Colonnes> {
  let c = colonnes.get(f);
  if (!c) {
    const de = (w: 'a' | 'd'): Colonnes => {
      const col = (n: string) => f.champs.indexOf(`${w}.${n}`), pieces = f.champs.map((x, j) => [x, j] as const).filter(([x]) => x.startsWith(`${w}.`) && !CORPS.includes(x.slice(2)));
      return { haut: col('haut'), penche: col('penche'), tourne: col('tourne'), cote: col('cote'), roule: col('roule'), noms: pieces.map(([x]) => x.slice(2)), cols: pieces.map(([, j]) => j) };
    };
    colonnes.set(f, (c = { a: de('a'), d: de('d') }));
  }
  return c;
}
/** Comme `imageFichier`, pour un seul des deux corps, rangé dans `p` : aucun objet créé (l'animation calculée du Tapis Libre lit deux
 *  gardes par lutteur à chaque image ; WBC-ANIM, 23/12/2026). Faux si le fichier n'a pas cette version ou ce corps. */
export function corpsFichier(f: FichierClip, version: Version, t: number, w: 'a' | 'd', p: PosePantin): boolean {
  const images = f.versions[version], c = colonnesDe(f)[w];
  if (!images?.length || c.haut < 0) return false;
  const pos = Math.min(images.length - 1, Math.max(0, t * f.ips)), i = Math.floor(pos), k = pos - i, a = images[i], b = images[Math.min(i + 1, images.length - 1)];
  p.haut = a[c.haut] + (b[c.haut] - a[c.haut]) * k; p.penche = a[c.penche] + (b[c.penche] - a[c.penche]) * k; p.tourne = a[c.tourne] + (b[c.tourne] - a[c.tourne]) * k;
  p.cote = a[c.cote] + (b[c.cote] - a[c.cote]) * k; p.roule = a[c.roule] + (b[c.roule] - a[c.roule]) * k;
  for (let n = 0; n < c.cols.length; n++) { const j = c.cols[n]; p.pieces[c.noms[n]] = a[j] + (b[j] - a[j]) * k; }
  return true;
}

/** Une prise qui n'a pas pu être téléchargée : le dernier message d'erreur et le nombre d'essais (lot F2.1b). */
export interface EchecPrise { action: string; message: string; essais: number }
/** L'état de la réserve, pour le diagnostic de l'administrateur (lot F2.1b, 22/12/2026). */
export interface BilanPrises { pretes: number; enCours: number; echecs: EchecPrise[] }

/** La réserve des prises chargées : `obtenir` ne demande chaque prise qu'une fois (même deux appels à la suite).
 *  Un échec n'est pas gardé en réserve (la prise sera redemandée), mais il est noté pour le diagnostic (lot F2.1b :
 *  avant, une prise en 404 ne laissait aucune trace et ressemblait à une prise jamais demandée). */
export function cacheClips(charger: (action: string) => Promise<FichierClip>) {
  const reserve = new Map<string, Promise<FichierClip>>(), prets = new Map<string, FichierClip>(), echecs = new Map<string, EchecPrise>();
  return {
    obtenir(action: string): Promise<FichierClip> {
      let p = reserve.get(action);
      if (!p) {
        p = charger(action).then((f) => { prets.set(action, f); echecs.delete(action); return f; }, (e) => {
          reserve.delete(action);
          echecs.set(action, { action, message: e instanceof Error ? e.message : String(e), essais: (echecs.get(action)?.essais ?? 0) + 1 });
          throw e;
        });
        reserve.set(action, p);
      }
      return p;
    },
    /** La prise si elle est déjà là (sinon null : on la calcule en direct en attendant). */
    deja: (action: string): FichierClip | null => prets.get(action) ?? null,
    /** Vrai si le dernier téléchargement de cette prise a échoué (et qu'aucun n'a réussi depuis). */
    echoue: (action: string): boolean => echecs.has(action) && !prets.has(action),
    bilan: (): BilanPrises => ({ pretes: prets.size, enCours: [...reserve.keys()].filter((a) => !prets.has(a)).length, echecs: [...echecs.values()].map((x) => ({ ...x })) }),
    vider: () => { reserve.clear(); prets.clear(); echecs.clear(); },
  };
}
