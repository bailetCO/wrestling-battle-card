// Lit une technique livrée en GLB (« <technique>_A » sur l'attaquant, « <technique>_B » sur l'adversaire ; os aux noms du jeu, sans rotation au
// repos ; l'attaque va vers +x) et la traduit dans les angles des lutteurs du jeu. Sert à livrees.ts. Une donnée, jamais du code.
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { REGLES } from '../../src/moteur/config';
import type { Corps, Livraison } from './livrees';

const P = REGLES.combat3d.clips.gabarit.pivots;
interface Gltf { nodes: { name?: string; translation?: number[]; rotation?: number[]; children?: number[] }[]; animations: { name: string; channels: { sampler: number; target: { node: number; path: string } }[]; samplers: { input: number; output: number }[] }[]; accessors: { bufferView: number; byteOffset?: number; componentType: number; count: number; type: string }[]; bufferViews: { byteOffset?: number }[] }

export function lireGlb(chemin: string, technique: string, NOMS: readonly string[], ips = 30): Livraison {
  const b = readFileSync(chemin), n = b.readUInt32LE(12), g = JSON.parse(b.subarray(20, 20 + n).toString('utf8')) as Gltf, bin = b.subarray(20 + n + 8);
  const lire = (i: number): Float32Array => { const a = g.accessors[i], de = (g.bufferViews[a.bufferView].byteOffset ?? 0) + (a.byteOffset ?? 0), l = a.count * ({ SCALAR: 1, VEC3: 3, VEC4: 4 } as Record<string, number>)[a.type]; if (a.componentType !== 5126) throw new Error('nombres inattendus dans le GLB'); return new Float32Array(bin.buffer.slice(bin.byteOffset + de, bin.byteOffset + de + 4 * l)); };
  const os = g.nodes.map((x) => { const o = new THREE.Object3D(); o.name = x.name ?? ''; if (x.translation) o.position.fromArray(x.translation); if (x.rotation) o.quaternion.fromArray(x.rotation as [number, number, number, number]); return o; });
  g.nodes.forEach((x, i) => x.children?.forEach((c) => os[i].add(os[c])));
  const nomme = new Map(os.map((o) => [o.name, o])), repos = os.map((o) => ({ p: o.position.clone(), q: o.quaternion.clone() })), H = nomme.get('Hips')!, taille = H.position.y / P.bassin;
  // L'attaque va vers +x : on la tourne vers +z.
  const socle = new THREE.Object3D(); socle.rotation.y = -Math.PI / 2; let racine: THREE.Object3D = H; while (racine.parent) racine = racine.parent; socle.add(racine);
  const pistes = ['A', 'B'].map((q) => g.animations.find((a) => a.name === `${technique}_${q}`)!);
  const duree = Math.max(...pistes.flatMap((a) => a.samplers.map((s) => lire(s.input).at(-1)!))), images: [Corps, Corps][] = Array.from({ length: Math.round(duree * ips) + 1 }, () => [[], []] as [Corps, Corps]);
  const I = Object.fromEntries(NOMS.map((x, i) => [x, i])) as Record<string, number>;
  pistes.forEach((a, q) => {
    os.forEach((o, i) => { o.position.copy(repos[i].p); o.quaternion.copy(repos[i].q); });
    const canaux = a.channels.map((c) => ({ o: os[c.target.node], path: c.target.path, t: lire(a.samplers[c.sampler].input), v: lire(a.samplers[c.sampler].output) }));
    let avant: Corps | null = null;
    images.forEach((im, k) => {
      const t = k / ips;
      for (const c of canaux) {
        let i = 0; while (i < c.t.length - 2 && t > c.t[i + 1]) i++;
        const w = c.t.length < 2 ? 0 : Math.min(1, Math.max(0, (t - c.t[i]) / (c.t[i + 1] - c.t[i]))), j = Math.min(i + 1, c.t.length - 1);
        if (c.path === 'translation') c.o.position.fromArray(c.v, i * 3).lerp(new THREE.Vector3().fromArray(c.v, j * 3), w);
        else if (c.path === 'rotation') c.o.quaternion.fromArray(c.v, i * 4).slerp(new THREE.Quaternion().fromArray(c.v, j * 4), w);
      }
      socle.updateMatrixWorld(true);
      avant = im[q] = traduire(nomme, taille, q ? Math.PI : 0, NOMS.length, I, avant);
    });
  });
  return { ips, images };
}

const M = (nomme: Map<string, THREE.Object3D>, n: string) => new THREE.Matrix4().extractRotation(nomme.get(n)!.matrixWorld);
/** Les trois angles de `m` dans l'ordre `ordre`, au plus près de ceux d'avant (deux écritures possibles, et des tours complets). */
function angles(m: THREE.Matrix4, ordre: 'YXZ' | 'XYZ' | 'YXY', avant: number[]): number[] {
  const e = m.elements, choix: number[][] = [];
  if (ordre === 'YXY') { // R = Ry(a)·Rx(b)·Ry(c)
    const cb = Math.min(1, Math.max(-1, e[5])), b = Math.acos(cb), s = Math.sin(b);
    if (s < 1e-4) choix.push([Math.atan2(e[8], e[0]) - (avant[2] ?? 0), cb > 0 ? 0 : Math.PI, avant[2] ?? 0]);
    else { const a = Math.atan2(e[4], e[6]), c = Math.atan2(e[1], -e[9]); choix.push([a, b, c], [a + Math.PI, -b, c + Math.PI]); }
  } else { const r = new THREE.Euler().setFromRotationMatrix(m, ordre); choix.push([r.x, r.y, r.z], ordre === 'XYZ' ? [r.x + Math.PI, Math.PI - r.y, r.z + Math.PI] : [Math.PI - r.x, r.y + Math.PI, r.z + Math.PI]); }
  const pres = choix.map((c) => c.map((x, i) => x - 2 * Math.PI * Math.round((x - avant[i]) / (2 * Math.PI)))), loin = (c: number[]) => c.reduce((t, x, i) => t + Math.abs(x - avant[i]), 0);
  return pres.sort((x, y) => loin(x) - loin(y))[0];
}

/** Un instant d'un corps livré → les angles du jeu : le bassin, le buste et la tête directement ; chaque membre par la place de son coude (ou de
 *  son genou) et de sa main (ou de sa cheville). */
function traduire(nomme: Map<string, THREE.Object3D>, taille: number, face: number, n: number, I: Record<string, number>, avant: Corps | null): Corps {
  const c: Corps = avant ? [...avant] : new Array<number>(n).fill(0), place = (x: string) => nomme.get(x)!.getWorldPosition(new THREE.Vector3()).divideScalar(taille);
  const HIPS = M(nomme, 'Hips'), TRONC = M(nomme, 'Spine'), TETE = M(nomme, 'Head'), Y = (a: number) => new THREE.Matrix4().makeRotationY(a), X = (a: number) => new THREE.Matrix4().makeRotationX(a), Z = (a: number) => new THREE.Matrix4().makeRotationZ(a);
  const [to, pe, ro] = angles(Y(-face).multiply(HIPS), 'YXY', [c[I.tourne], c[I.penche] || 0.2, c[I.roule]]); c[I.tourne] = to; c[I.penche] = pe; c[I.roule] = ro;
  const Q = Y(face + to).multiply(X(pe)).multiply(Y(ro)), hanches = place('LeftLeg').add(place('RightLeg')).multiplyScalar(0.5), pieds = hanches.sub(new THREE.Vector3(0, P.hanche.y, 0).applyMatrix4(Q));
  c[I.cote] = pieds.x; c[I.haut] = pieds.y; c[I.z] = pieds.z;
  const inv = (m: THREE.Matrix4) => m.clone().transpose(), bu = angles(inv(Q).multiply(TRONC), 'XYZ', [c[I.buste], c[I.tourneBuste], c[I.inclineBuste]]); [c[I.buste], c[I.tourneBuste], c[I.inclineBuste]] = bu;
  const BU = Q.clone().multiply(X(bu[0])).multiply(Y(bu[1])).multiply(Z(bu[2])), tt = angles(inv(BU).multiply(TETE), 'XYZ', [c[I.tete], c[I.tourneTete], c[I.inclineTete]]); [c[I.tete], c[I.tourneTete], c[I.inclineTete]] = tt;
  const membre = (R: THREE.Matrix4, sx: number, a: string, b: string, d: string, v1: THREE.Vector3, v2: THREE.Vector3, k: number[], signe: number, plis: [number, number], departs: number[][]) => {
    const dir = (x: string, y: string, l: number) => place(y).sub(place(x)).normalize().applyMatrix4(inv(R)).multiplyScalar(l), coude = dir(a, b, v1.length()), main = coude.clone().add(dir(b, d, v2.length()));
    const cout = (x: number[], ancre: number[] | null) => { const H = X(-x[1]).multiply(Z(sx * x[0])).multiply(Y(sx * x[2])), e = v1.clone().applyMatrix4(H), h = v2.clone().applyMatrix4(X(signe * x[3])).applyMatrix4(H).add(e);
      return e.distanceToSquared(coude) + 2 * h.distanceToSquared(main) + 4e-5 * (x[2] ** 2 + x[0] ** 2) + (ancre ? 1.2e-4 * x.reduce((t, v, i) => t + (v - ancre[i]) ** 2, 0) : 0) + Math.max(0, plis[0] - x[3], x[3] - plis[1]) ** 2; };
    const ancre = avant ? k.map((i) => avant[i]) : null; let mieux: number[] = [], prix = Infinity;
    for (const d0 of ancre ? [ancre] : departs) { // descente à pas décroissants
      let x = [...d0], p = cout(x, ancre);
      for (let pas = 0.3; pas > 2e-4; ) { let bouge = false; for (let i = 0; i < 4; i++) for (const s of [pas, -pas]) { const y = [...x]; y[i] += s; const v = cout(y, ancre); if (v < p) { x = y; p = v; bouge = true; } } if (!bouge) pas /= 2; }
      if (p < prix) { prix = p; mieux = x; }
    }
    k.forEach((i, j) => { c[i] = mieux[j]; });
    return X(-mieux[1]).multiply(Z(sx * mieux[0])).multiply(Y(sx * mieux[2])).multiply(X(signe * mieux[3]));
  };
  for (const [sx, O, C, J] of [[1, 'Left', 'Gauche', 'Gauche'], [-1, 'Right', 'Droit', 'Droite']] as [number, string, string, string][]) {
    membre(BU, sx, `${O}Arm`, `${O}ForeArm`, `${O}Hand`, new THREE.Vector3(sx * (P.coudeX ?? 0), -P.coude, 0), new THREE.Vector3(sx * (P.poignetX ?? 0), -P.poignet, 0), ['ecarteBras', 'bras', 'vrilleBras', 'avantBras'].map((x) => I[x + C]), -1, [0, 2.4], [[-0.4, 1, 0, 1], [-1, 1.5, 0, 1], [0, 0.2, 0, 0.4], [0.2, 2.4, 0, 1], [-0.6, 1.4, 1, 1.5], [-0.6, 1.4, -1, 1.5]]);
    const T = membre(Q, sx, `${O}Leg`, `${O}Shin`, `${O}Foot`, new THREE.Vector3(0, -P.genou, 0), new THREE.Vector3(sx * (P.chevilleX ?? 0), -P.cheville, 0), [I['ecarteJambe' + J], I['jambe' + J], I['vrilleJambe' + J], I['tibia' + C]], 1, [0, 2.6], [[0.15, 0.6, 0, 0.6], [0.2, 1.5, 0, 1.6], [0.6, 1, 0.6, 1.4], [0.6, 1, -0.6, 1.4]]);
    const pi = angles(inv(Q.clone().multiply(T)).multiply(M(nomme, `${O}Foot`)), 'XYZ', [-c[I['pied' + C]], c[I['tournePied' + C]], c[I['roulePied' + C]]]);
    c[I['pied' + C]] = -pi[0]; c[I['tournePied' + C]] = pi[1]; c[I['roulePied' + C]] = pi[2];
  }
  return c;
}
