// La vraie scène du Tapis Libre, sans navigateur ni carte graphique : on y joue un combat avec les vraies règles et les vrais fichiers des
// prises, et on lit où sont les deux corps à chaque image. Les modèles 3D (.glb) ne se chargent que dans le navigateur : les mesures sont
// faites sur les corps de calcul du jeu (gabarit). À importer avant tout module de src/monde.
import { readFileSync } from 'node:fs';
import * as module_ from 'node:module';
import * as THREE from 'three';
import { REGLES } from '../src/moteur/config';
import { boudins, enfoncement, type Boudin } from '../src/moteur/corps-solides';
import type { PosePantin } from '../src/moteur/action-monde';
import type { Posture } from '../src/monde/lutteurs3d';
import type { OptionsScene, TapisLance } from '../src/monde/scene-tapis-libre';
import { TAILLE_M } from '../src/moteur/tapis-libre';

type Charge = (url: string, contexte: unknown, suite: (url: string, contexte: unknown) => unknown) => unknown;
const HAUT = 1.7, m = HAUT / TAILLE_M, G = REGLES.combat3d.clips.gabarit;
(module_ as unknown as { registerHooks: (h: { load: Charge }) => void }).registerHooks({
  load: (url, contexte, suite) => {
    if (/\/src\/monde\/modeles\.ts/.test(url)) return { format: 'module', shortCircuit: true, source: `export const HAUTEUR_PERSONNAGE = ${HAUT}, NOMS_MODELES = [], chargerModeleNomme = null, pantinDe = null, poserPantin = null, chargerModele = null;` };
    if (/\/src\/monde\/animations\.ts/.test(url)) return { format: 'module', shortCircuit: true, source: 'export const animateurDe = async () => null;' };
    if (!/\/src\/monde\/.*\.ts/.test(url)) return suite(url, contexte);
    const x = suite(url, contexte) as { source: unknown };
    return { ...x, source: String(x.source).replaceAll('import.meta.env.BASE_URL', '"/"').replace('L.g.position.copy(p.pos);', 'L.g.userData.posture = p; L.g.position.copy(p.pos);').replace(/(const poser\s*=[^{]*\{\s*if\s*\(!p\)\s*return;)/, '$1 globalThis.VOULUE?.(j, p, c);').replace(/new THREE\.WebGLRenderer\(\{[^}]*\}\)/, 'globalThis.FAUX_RENDU') };
  },
});
const g = globalThis as unknown as Record<string, unknown>, rien = () => undefined;
const ctx = new Proxy({}, { get: (_t, n) => (n === 'createLinearGradient' || n === 'createRadialGradient' ? () => ({ addColorStop: rien }) : rien), set: () => true });
const canevas = () => ({ width: 1, height: 1, getContext: () => ctx, style: {}, remove: rien, className: '', addEventListener: rien });
let dessinee: THREE.Scene | null = null;
g.document = { createElement: canevas, createElementNS: canevas }; g.window ??= { devicePixelRatio: 1 }; g.ResizeObserver = class { observe() {} disconnect() {} };
g.FAUX_RENDU = { setPixelRatio: rien, getPixelRatio: () => 1, setSize: rien, shadowMap: {}, domElement: canevas(), info: { render: { calls: 0, triangles: 0 } }, render: (s: THREE.Scene) => { dessinee = s; } };
g.fetch = async (u: string) => new Response(readFileSync(new URL(`../public${u}`, import.meta.url)));

/** Un corps montré : ses boudins (bouts et rayons) et son bassin, en mètres. */
export interface Corps { b: Boudin[]; bassin: THREE.Vector3; posture: Posture }
const v = new THREE.Vector3();
export function corpsDe(p: Posture): Corps {
  const f = (a: ArrayLike<number>): [number, number, number] => { v.set(a[0], a[1], a[2]).multiplyScalar(HAUT).applyQuaternion(p.quat).add(p.pos).divideScalar(m); return [v.x, v.y, v.z]; };
  return { posture: p, bassin: new THREE.Vector3(0, G.pivots.bassin * HAUT, 0).applyQuaternion(p.quat).add(p.pos).divideScalar(m), b: boudins({ haut: 0, penche: 0, tourne: 0, roule: 0, pieces: p.pieces } as PosePantin, 0, 0, G).map((x) => ({ ...x, a: f(x.a), b: f(x.b), r: (x.r * HAUT) / m })) };
}
const loin = (a: ArrayLike<number>, b: ArrayLike<number>) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Le plus grand déplacement d'un bout du corps entre deux poses (cm), et lequel. */
export function ecartMax(a: Corps, b: Corps): { cm: number; nom: string } {
  let p = { cm: 0, nom: '' }; a.b.forEach((x, i) => { const d = Math.max(loin(x.a, b.b[i].a), loin(x.b, b.b[i].b)) * 100; if (d > p.cm) p = { cm: d, nom: x.nom }; }); return p;
}
/** Le déplacement moyen du corps entre deux poses (cm). */
export const ecartMoyen = (a: Corps, b: Corps): number => (a.b.reduce((s, x, i) => s + (loin(x.a, b.b[i].a) + loin(x.b, b.b[i].b)) / 2, 0) / a.b.length) * 100;
const bras = (n: string) => /ras/.test(n), jambe = (n: string) => /^(cuisse|tibia|pied)/.test(n);
/** De combien les deux corps se traversent (cm) : têtes, troncs et jambes (pas les bras, ni les jambes entre elles). */
export function traverse(A: Corps, B: Corps): { cm: number; ou: string } {
  let p = { cm: 0, ou: '' };
  for (const x of A.b) for (const y of B.b) { if (bras(x.nom) || bras(y.nom) || (jambe(x.nom) && jambe(y.nom))) continue; const e = enfoncement(x, y).de * 100; if (e > p.cm) p = { cm: e, ou: `${x.nom}/${y.nom}` }; }
  return p;
}
/** `voulues` : la posture visée par chaque lutteur à la dernière image, et sa clé (avant le fondu). */
export interface SceneSansEcran { S: TapisLance; corps: () => [Corps, Corps]; voulues: { p: Posture; cle: string }[] }
export async function lancerSansEcran(o: OptionsScene = {}): Promise<SceneSansEcran> {
  const voulues: { p: Posture; cle: string }[] = []; g.VOULUE = (j: number, p: Posture, cle: string) => { voulues[j] = { p, cle }; };
  const { lancerTapisLibre } = await import('../src/monde/scene-tapis-libre');
  const S = lancerTapisLibre({ append: rien, clientWidth: 800, clientHeight: 400 } as unknown as HTMLElement, o); await S.prets(); await S.toutCharge?.();
  return { S, voulues, corps: () => dessinee!.children.filter((x) => (x as THREE.Group).isGroup).slice(0, 2).map((x) => corpsDe(x.userData.posture as Posture)) as [Corps, Corps] };
}
