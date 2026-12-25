// Les positions du combat au sol (Corentin, 24/12/2026 : « repositionner les lutteurs selon la situation »). Règles seulement, sans
// affichage : où est celui du dessous (à plat ventre, sur le dos, à quatre pattes), de quel côté l'autre le tient, et les passages de
// l'une à l'autre (rouler ceinturé, basculer sur le dos, sortir, écraser le pont, switch, se relever). Les scènes sont écrites dans un
// repère commun (outils/clips/sol.ts) : celui du dessous est le « défenseur » du clip, la tête vers -z, l'autre à +x ; de l'autre côté,
// c'est le même clip en miroir. Affichage : src/monde/sol-positions.ts. Chiffres : REGLES.combat3d.tapisLibre.solPositions.
import { clesVideo, courbe, dureeClip, type Version } from './clip-a-deux';
import { REGLES } from './config';
import { empruntDe, placesEmprunt } from './emprunt';
import { autre, bassinsClip, horlogeScene, TAILLE_M, type EtatTapis, type Point, type Qui, type Scene, type Sol } from './tapis-libre';

const K = REGLES.combat3d.tapisLibre.solPositions, RAD = Math.PI / 180;
export type PositionSol = keyof typeof K.boucles;
export type MouvementSol = keyof typeof K.mouvements | 'lever';
/** Là où se tient celui du dessous : son bassin (m) et la direction de sa tête ; `cote` : l'autre est du côté du clip (1) ou en miroir (-1). */
export interface PlaceSol { x: number; z: number; cap: number; cote: 1 | -1 }
/** Ce que l'état du sol sait des corps. */
export interface CorpsSol { pos: PositionSol; place: PlaceSol; /** Le passage en cours. */ mouv: { type: MouvementSol; age: number; duree: number } | null }

/** L'angle ramené entre -π (exclu) et π. */
export const angleSimple = (a: number): number => { const r = Math.atan2(Math.sin(a), Math.cos(a)); return r <= -Math.PI + 1e-9 ? Math.PI : r; };
const passage = (t: MouvementSol) => (t === 'lever' ? null : K.mouvements[t]);
/** Le clip d'un passage, ou de la position tenue. */
export const clipSol = (s: Pick<CorpsSol, 'pos' | 'mouv'>): string => (s.mouv && passage(s.mouv.type)?.clip) || K.boucles[s.pos];
export const dureePassage = (t: MouvementSol, pos: PositionSol): number => { const P = passage(t); return P ? dureeClip(P.clip, 'reussie') / P.vitesse : K.leverS[pos]; };

/** Tous les instants où ces règles lisent des bassins (pour la table cuite). */
export function instantsDuSol(): [string, Version, number][] {
  const fins = (a: string): [string, Version, number][] => [[a, 'reussie', 0], [a, 'reussie', dureeClip(a, 'reussie')]];
  return [...Object.values(K.boucles).map((a): [string, Version, number] => [a, 'reussie', 0]), ...Object.values(K.mouvements).flatMap((x) => fins(x.clip))];
}

/** Un point écrit autour du bassin de celui du dessous (`o`, repère du clip), posé sur le tapis. */
export function versTapis(p: PlaceSol, q: Point, o: Point): Point {
  const a = p.cap - Math.PI, x = (q.x - o.x) * p.cote, z = q.z - o.z;
  return { x: p.x + x * Math.cos(a) + z * Math.sin(a), z: p.z - x * Math.sin(a) + z * Math.cos(a) };
}
/** Celui qui joue l'attaquant du clip en cours : celui du dessus ; pendant un switch, celui qui était dessus. */
export const meneurSol = (s: Pick<Sol, 'dessus'> & Pick<CorpsSol, 'mouv'>): Qui => (s.mouv && passage(s.mouv.type)?.echange ? autre(s.dessus) : s.dessus);

/** Les deux bassins sur le tapis (lutteur 0, puis 1), maintenant : en douceur, de la position tenue à la fin du passage. */
export function placesSol(s: Pick<Sol, 'dessus'> & CorpsSol): [Point, Point] {
  const [a0, d0] = bassinsClip(K.boucles[s.pos], 'reussie', 0), M = s.mouv ? passage(s.mouv.type) : null;
  let A = versTapis(s.place, a0, d0), D = versTapis(s.place, d0, d0);
  if (s.mouv && M) {
    const [, de] = bassinsClip(M.clip, 'reussie', 0), [a1, d1] = bassinsClip(M.clip, 'reussie', dureeClip(M.clip, 'reussie')), x = Math.min(1, s.mouv.age / s.mouv.duree), k = x * x * (3 - 2 * x);
    const vers = (p: Point, q: Point): Point => { const f = versTapis(s.place, q, de); return { x: p.x + (f.x - p.x) * k, z: p.z + (f.z - p.z) * k }; };
    A = vers(A, a1); D = vers(D, d1);
  }
  return meneurSol(s) === 0 ? [A, D] : [D, A];
}

/** La direction de la tête (repère du clip) d'un corps couché à la fin d'une scène. */
function capTeteFin(action: string, version: Version, k: 'attaquant' | 'defenseur'): number {
  const c = clesVideo(action, version).at(-1)![k], a = (k === 'defenseur' ? Math.PI : 0) + (c.tourne ?? 0);
  return Math.sin(c.penche) >= 0 ? a : a + Math.PI;
}
/** La mise en place, à la fin de la scène qui l'a mis au sol : celui du dessous reste où il est tombé, l'autre vient de son côté. */
export function placeApresScene(s: Pick<Scene, 'action' | 'version' | 'meneur' | 'cap'>, dessus: Qui, l: readonly [Point, Point]): PlaceSol {
  const sous = autre(dessus);
  return placeDepuis(l, dessus, capTeteFin(s.action, s.version, sous === s.meneur ? 'attaquant' : 'defenseur') + s.cap);
}
/** La même, la tête de celui du dessous vers `cap` : l'autre est mis du côté où il se trouve déjà. */
export function placeDepuis(l: readonly [Point, Point], dessus: Qui, cap: number): PlaceSol {
  const d = l[autre(dessus)], a = l[dessus], c = angleSimple(cap);
  return { x: d.x, z: d.z, cap: c, cote: -(a.x - d.x) * Math.cos(c) + (a.z - d.z) * Math.sin(c) >= 0 ? 1 : -1 };
}

/** La position où il sera quand le passage en cours sera fini (la même s'il n'y en a pas) : ce que l'écran annonce. */
export const positionAVenir = (s: Pick<CorpsSol, 'pos' | 'mouv'>): PositionSol => ((s.mouv && passage(s.mouv.type)?.fin) || s.pos) as PositionSol;
/** Ce qu'on se rappelle de chacun d'une image à l'autre, pour voir qu'il vient d'essayer. */
export interface MemoireEffort { recharge: number; geste: string | null }
export const memoireEffort = (e: Pick<EtatTapis, 'l'>): MemoireEffort[] => e.l.map((l) => ({ recharge: l.recharge, geste: l.geste?.id ?? null }));
/** Un essai au sol vient d'échouer : la scène à montrer (affichage seulement) et celui qui a poussé. Lu dans l'état, sans rien y changer :
 *  l'invité d'un combat en ligne la voit donc aussi. Null : personne n'a rien raté. */
export function effortRate(avant: readonly MemoireEffort[], e: Pick<EtatTapis, 'l' | 'mode'>, s: Pick<Sol, 'dessus' | 'tombe'> & CorpsSol): { qui: Qui; clip: string } | null {
  if (s.mouv || s.tombe !== undefined) return null;
  for (const qui of [autre(s.dessus), s.dessus]) {
    const g = avant[qui].geste, monte = e.l[qui].recharge - avant[qui].recharge, cote = qui === s.dessus ? 'dessus' : 'dessous';
    if (e.mode === 'reflexe' ? g !== null && g in K.efforts.gestes && !e.l[qui].geste && monte > K.effortGeste : monte > K.effortRate) return { qui, clip: (s.pos === 'ventre' && g && K.efforts.gestes[g]) || K.efforts[s.pos][cote] };
  }
  return null;
}
/** Style Olympique, au sol : un geste vient de partir (il dure presque une seconde avant de réussir ou d'être arrêté). La scène de l'effort se
 *  montre dès l'élan : l'autre voit venir l'attaque sur les corps, pas seulement au signal (25/12/2026). Null : rien ne vient de partir. */
export function effortElan(avant: readonly MemoireEffort[], e: Pick<EtatTapis, 'l' | 'mode'>, s: Pick<Sol, 'dessus' | 'tombe'> & CorpsSol): { qui: Qui; clip: string } | null {
  if (e.mode !== 'reflexe' || s.mouv || s.tombe !== undefined) return null;
  for (const qui of [s.dessus, autre(s.dessus)]) {
    const g = e.l[qui].geste?.id; if (g && g !== avant[qui].geste && g in K.efforts.gestes) return { qui, clip: (s.pos === 'ventre' && K.efforts.gestes[g]) || K.efforts[s.pos][qui === s.dessus ? 'dessus' : 'dessous'] };
  }
  return null;
}
/** Toutes les scènes du poids des corps, à charger avec les autres. */
export const clipsEfforts = (): string[] => [...new Set([K.tombe, ...(['ventre', 'dos', 'quatre'] as const).flatMap((p) => Object.values(K.efforts[p])), ...Object.values(K.efforts.gestes).filter(Boolean)])];
/** Lance un passage (s'il y en avait un, il est d'abord mené à sa fin). Rend sa durée. */
export function mouvoir(s: CorpsSol, type: MouvementSol): number {
  if (s.mouv) finirMouvement(s);
  s.mouv = { type, age: 0, duree: dureePassage(type, s.pos) };
  return s.mouv.duree;
}
/** Le passage est fini : la nouvelle position, et là où elle se tient. */
export function finirMouvement(s: CorpsSol): void {
  const P = s.mouv ? passage(s.mouv.type) : null; s.mouv = null;
  if (!P) return;
  const [, d0] = bassinsClip(P.clip, 'reussie', 0), [a1, d1] = bassinsClip(P.clip, 'reussie', dureeClip(P.clip, 'reussie')), p = s.place;
  s.place = { ...versTapis(p, P.echange ? a1 : d1, d0), cap: angleSimple(p.cap + p.cote * P.tour * RAD), cote: (p.cote * P.cote) as 1 | -1 };
  s.pos = P.fin as PositionSol;
}
/** Fait avancer le passage de `dt` secondes. Rend celui qui vient de finir. */
export function avancerMouvement(s: CorpsSol, dt: number): MouvementSol | null {
  const m = s.mouv; if (!m) return null;
  m.age += dt;
  if (m.age < m.duree - 1e-9) return null;
  finirMouvement(s); return m.type;
}

// ---------- Le bord : le chemin des deux bassins pendant une prise ----------
type Chemin = { ts: number[]; ax: number[]; az: number[]; dx: number[]; dz: number[]; couche: boolean[] };
const chemins = new Map<string, Chemin>();
/** Le chemin écrit des bassins (m, repère du clip ; sans calculer les corps entiers), et si quelqu'un est porté ou couché. */
function cheminDe(action: string, version: Version): Chemin {
  const cle = `${action}|${version}`; let c = chemins.get(cle);
  if (!c) {
    const cles = clesVideo(action, version), col = (f: (p: (typeof cles)[number]) => number) => cles.map(f);
    const T = TAILLE_M, leve = (x: { penche: number; y?: number }) => x.y !== undefined || Math.abs(x.penche) > 1;
    chemins.set(cle, (c = { ts: col((p) => p.t), ax: col((p) => p.attaquant.bassin[0] * T), az: col((p) => p.attaquant.bassin[1] * T), dx: col((p) => p.defenseur.bassin[0] * T), dz: col((p) => p.defenseur.bassin[1] * T), couche: cles.map((p) => leve(p.attaquant) || leve(p.defenseur)) }));
  }
  return c;
}
/** Où en est la prise : les deux bassins sur le tapis (lutteur 0, puis 1) et si les deux tiennent encore debout. Le chemin écrit est
 *  recalé sur les bassins exacts du début et de la fin de la scène. */
export function cheminScene(s: Scene): { places: [Point, Point]; debout: boolean } {
  // Une scène empruntée à une autre prise (le soulevé bloqué) : ils restent au contact, debout, puis se séparent.
  if (empruntDe(s)) return { places: placesEmprunt(s).places, debout: true };
  const c = cheminDe(s.action, s.version), t = horlogeScene(s.action, s.version, s.age, s.de, s.jusqua, s.lent !== false).tClip;
  const lu = (u: number): [Point, Point] => [{ x: courbe(c.ts, c.ax, u), z: courbe(c.ts, c.az, u) }, { x: courbe(c.ts, c.dx, u), z: courbe(c.ts, c.dz, u) }];
  const vrai0 = bassinsClip(s.action, s.version, s.de), vrai1 = bassinsClip(s.action, s.version, s.jusqua), ecrit0 = lu(s.de), ecrit1 = lu(s.jusqua), ici = lu(t), k = s.jusqua > s.de ? (t - s.de) / (s.jusqua - s.de) : 1;
  const m0 = { x: (vrai0[0].x + vrai0[1].x) / 2, z: (vrai0[0].z + vrai0[1].z) / 2 }, cos = Math.cos(s.cap), sin = Math.sin(s.cap);
  const deux = ([0, 1] as const).map((i) => {
    const x = ici[i].x + (vrai0[i].x - ecrit0[i].x) * (1 - k) + (vrai1[i].x - ecrit1[i].x) * k - m0.x, z = ici[i].z + (vrai0[i].z - ecrit0[i].z) * (1 - k) + (vrai1[i].z - ecrit1[i].z) * k - m0.z;
    return { x: s.milieu.x + x * cos + z * sin, z: s.milieu.z - x * sin + z * cos };
  }) as [Point, Point];
  let i = 0; while (i < c.ts.length - 1 && c.ts[i + 1] <= t) i++;
  return { places: s.meneur === 0 ? deux : [deux[1], deux[0]], debout: !c.couche[i] && !c.couche[Math.min(c.ts.length - 1, i + 1)] };
}
