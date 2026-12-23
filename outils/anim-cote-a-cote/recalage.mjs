// WBC-ANIM, étape 1 (23/12/2026) : l'essai de recalage des mouvements (SkeletonUtils.retargetClip de Three.js), sans navigateur.
// Pour chaque modèle à squelette : l'écart de pose de repos avec le fichier des mouvements (src/monde/animations/gabarit.glb), le temps
// du recalage de la marche, et l'écart entre la marche jouée comme aujourd'hui (src/monde/animations.ts : chaque piste sur l'os du même
// nom) et la marche recalée (orientation des os copiée dans le monde) : angles des os, hauteur des pieds.
// Les images des modèles sont retirées avant lecture (seuls les os et les formes comptent).
// Mode d'emploi : node outils/anim-cote-a-cote/recalage.mjs [modèle…]   (sans nom : tous les modèles à squelette)
import { readFileSync, readdirSync } from 'node:fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { retargetClip } from 'three/examples/jsm/utils/SkeletonUtils.js';

const DOSSIER = new URL('../../src/monde/', import.meta.url);
/** Le fichier GLB sans ses images (Node n'a pas de quoi les lire). */
function sansImages(octets) {
  const b = Buffer.from(octets), long = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + long).toString());
  delete j.images; delete j.textures; delete j.samplers;
  for (const m of j.materials ?? []) { const p = m.pbrMetallicRoughness ?? {}; delete p.baseColorTexture; delete p.metallicRoughnessTexture; delete m.normalTexture; delete m.occlusionTexture; delete m.emissiveTexture; }
  for (const k of ['extensionsUsed', 'extensionsRequired']) if (j[k]) j[k] = j[k].filter((x) => x !== 'EXT_texture_webp');
  let texte = Buffer.from(JSON.stringify(j)); const pad = (4 - (texte.length % 4)) % 4; texte = Buffer.concat([texte, Buffer.alloc(pad, 0x20)]);
  const reste = b.subarray(20 + long), tete = Buffer.alloc(20);
  tete.writeUInt32LE(0x46546c67, 0); tete.writeUInt32LE(2, 4); tete.writeUInt32LE(12 + 8 + texte.length + reste.length, 8); tete.writeUInt32LE(texte.length, 12); tete.writeUInt32LE(0x4e4f534a, 16);
  const tout = Buffer.concat([tete, texte, reste]); return tout.buffer.slice(tout.byteOffset, tout.byteOffset + tout.length);
}
const lire = (chemin) => new Promise((ok, rate) => new GLTFLoader().parse(sansImages(readFileSync(new URL(chemin, DOSSIER))), '', ok, rate));
const deg = (r) => (r * 180) / Math.PI;

const gabarit = await lire('animations/gabarit.glb'), source = gabarit.scene, marche = gabarit.animations.find((a) => a.name === 'walk');
const osSource = []; source.traverse((o) => { if (o !== source && o.name) osSource.push(o); });
source.skeleton = new THREE.Skeleton(osSource);
const reposSource = new Map(osSource.map((o) => [o.name, o.quaternion.clone()]));
const JAMBES = ['Hips', 'LeftLeg', 'LeftShin', 'LeftFoot', 'RightLeg', 'RightShin', 'RightFoot', 'Spine', 'LeftArm', 'RightArm'];

const noms = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(new URL('modeles/', DOSSIER)).filter((f) => f.endsWith('.glb')).map((f) => f.slice(0, -4));
console.log('modèle · os · écart de repos max (degrés, os) · recalage (ms) · écart marche aujourd’hui / recalée : angle max (degrés), pieds (cm, sur 1,75 m)');
for (const nom of noms) {
  const g = await lire(`modeles/${nom}.glb`); let peau = null; g.scene.traverse((o) => { if (o.isSkinnedMesh && !peau) peau = o; });
  if (!peau) { console.log(`${nom} · sans squelette`); continue; }
  const os = new Map(); for (const b of peau.skeleton.bones) if (!os.has(b.name)) os.set(b.name, b);
  // 1. L'écart de pose de repos (rotation locale de chaque os du même nom).
  let max = 0, pire = '';
  for (const [n, q] of reposSource) { const b = os.get(n); if (!b) continue; const a = deg(b.quaternion.angleTo(q)); if (a > max) { max = a; pire = n; } }
  const taille = (() => { const bo = new THREE.Box3().setFromObject(g.scene); return bo.max.y - bo.min.y; })(), cm = 175 / taille;
  // 2. Le recalage de la marche (copie des orientations dans le monde).
  const t0 = performance.now(); const recalee = retargetClip(peau, source, marche, { hip: 'Hips', fps: 30 }); const ms = performance.now() - t0;
  peau.skeleton.pose();
  // 3. Les deux marches jouées sur le même modèle, image par image.
  const jouer = (clip) => {
    const repos = new Map([...os].map(([n, b]) => [n, [b.position.clone(), b.quaternion.clone()]]));
    const mixeur = new THREE.AnimationMixer(g.scene), pistes = clip.tracks.filter((p) => { const n = p.name.slice(0, p.name.lastIndexOf('.')); return os.has(n) && !p.name.endsWith('.position'); });
    const action = mixeur.clipAction(new THREE.AnimationClip(clip.name, clip.duration, pistes)); action.play();
    const images = [];
    for (let k = 0; k < 30; k++) {
      mixeur.setTime((k / 30) * clip.duration); g.scene.updateMatrixWorld(true);
      images.push({ q: JAMBES.map((n) => os.get(n)?.getWorldQuaternion(new THREE.Quaternion()) ?? null), pieds: ['LeftFoot', 'RightFoot'].map((n) => os.get(n)?.getWorldPosition(new THREE.Vector3()).y ?? 0) });
    }
    action.stop(); mixeur.uncacheRoot(g.scene); for (const [n, [p, q]] of repos) { os.get(n).position.copy(p); os.get(n).quaternion.copy(q); }
    return images;
  };
  const a = jouer(marche), b = jouer(recalee);
  let angle = 0, pied = 0;
  a.forEach((x, k) => { x.q.forEach((q, i) => { if (q && b[k].q[i]) angle = Math.max(angle, deg(q.angleTo(b[k].q[i]))); }); x.pieds.forEach((y, i) => { pied = Math.max(pied, Math.abs(y - b[k].pieds[i]) * cm); }); });
  console.log(`${nom} · ${os.size} · ${max.toFixed(1)} (${pire}) · ${ms.toFixed(1)} · ${angle.toFixed(1)} · ${pied.toFixed(1)}`);
}
