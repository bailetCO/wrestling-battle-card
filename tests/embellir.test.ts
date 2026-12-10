// Embellir un modèle 3D sans le refaire (src/monde/embellir.ts) : volumes fondus par partie du corps, rendu à
// paliers, contour sombre, tête plus grosse. On fabrique ici un petit personnage de boîtes, comme ceux du circuit 3D.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { REGLES } from '../src/moteur/config';
import { degrade, embellir } from '../src/monde/embellir';

const boite = (l: number, h: number, p: number, couleur: number, y: number, nom = '') => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p), new THREE.MeshStandardMaterial({ color: couleur }));
  m.position.y = y; m.name = nom;
  return m;
};
// Tronc en deux couleurs + un écusson (image), tête en deux volumes, un bras d'un seul volume (comme les modèles livrés).
function bonhomme() {
  const racine = new THREE.Group();
  const corps = new THREE.Group(); corps.name = 'Body'; racine.add(corps);
  corps.add(boite(0.5, 0.6, 0.3, 0x1e478c, 1.1), boite(0.5, 0.3, 0.3, 0xc42629, 0.65));
  const ecusson = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.1), new THREE.MeshStandardMaterial({ map: new THREE.Texture(), transparent: true }));
  ecusson.name = 'ecusson'; corps.add(ecusson);
  const tete = new THREE.Group(); tete.name = 'Head'; tete.position.y = 1.4; corps.add(tete);
  tete.add(boite(0.25, 0.25, 0.25, 0xe09e6d, 0.13), boite(0.27, 0.08, 0.27, 0x3a2315, 0.28));
  corps.add(boite(0.12, 0.6, 0.12, 0xe09e6d, 1.1, 'LeftArm'));
  return racine;
}
const volumes = (o: THREE.Object3D) => { const v: THREE.Mesh[] = []; o.traverse((n) => { if ((n as THREE.Mesh).isMesh) v.push(n as THREE.Mesh); }); return v; };
const triangles = (m: THREE.Mesh) => (m.geometry.index ? m.geometry.index.count : m.geometry.getAttribute('position').count) / 3;
const R = REGLES.monde.modeles;

test('embellir : un seul volume coloré par partie du corps, sans perdre un triangle', () => {
  const avant = bonhomme();
  const nAvant = volumes(avant).filter((m) => m.name !== 'ecusson').reduce((s, m) => s + triangles(m), 0);
  const g = embellir(bonhomme());
  const fondus = volumes(g).filter((m) => m.userData.fondu);
  assert.equal(fondus.length, 3, 'tronc, tête, bras');
  assert.equal(fondus.reduce((s, m) => s + triangles(m), 0), nAvant);
  for (const m of fondus) {
    assert.ok(m.geometry.getAttribute('color'), 'couleur point par point');
    assert.ok((m.material as THREE.MeshToonMaterial).isMeshToonMaterial);
  }
  // Les deux couleurs du tronc sont gardées (bleu puis rouge), point par point.
  const c = fondus.find((m) => m.parent?.name === 'Body' && m.name !== 'LeftArm')!.geometry.getAttribute('color');
  const bleu = new THREE.Color(0x1e478c), rouge = new THREE.Color(0xc42629);
  assert.ok(Math.abs(c.getX(0) - bleu.r) < 1e-6 && Math.abs(c.getZ(0) - bleu.b) < 1e-6);
  assert.ok(Math.abs(c.getX(c.count - 1) - rouge.r) < 1e-6);
  // Le bras, fait d'un seul volume, reste la pièce nommée que le jeu fait bouger.
  assert.ok((g.getObjectByName('LeftArm') as THREE.Mesh).userData.fondu);
});

test('embellir : l’écusson (image) reste tel quel', () => {
  const e = embellir(bonhomme()).getObjectByName('ecusson') as THREE.Mesh;
  assert.ok(e && (e.material as THREE.MeshStandardMaterial).map && !e.userData.fondu);
});

test('embellir : un contour sombre par partie, un peu plus gros que le volume, vu de l’intérieur', () => {
  const g = embellir(bonhomme());
  const traits = volumes(g).filter((m) => m.userData.contour);
  assert.equal(traits.length, 3);
  for (const t of traits) {
    assert.equal((t.material as THREE.Material).side, THREE.BackSide);
    const frere = t.parent!.children.find((x) => x.userData.fondu && !x.name) ?? t.parent!; // le volume fondu de la même partie
    const a = new THREE.Box3().setFromBufferAttribute((frere as THREE.Mesh).geometry.getAttribute('position') as THREE.BufferAttribute).getSize(new THREE.Vector3());
    const b = new THREE.Box3().setFromBufferAttribute(t.geometry.getAttribute('position') as THREE.BufferAttribute).getSize(new THREE.Vector3());
    assert.ok(b.x > a.x && b.y > a.y && b.z > a.z, 'le contour dépasse');
    assert.ok(b.y - a.y < 2 * 2 * R.contour * 1.65 + 1e-6, 'mais de peu');
  }
  assert.equal(volumes(embellir(bonhomme(), { ...R, contour: 0 })).filter((m) => m.userData.contour).length, 0, 'contour à 0 : pas de trait');
});

test('embellir : la tête grossit autour du cou, le reste ne bouge pas', () => {
  const g = embellir(bonhomme());
  const tete = g.getObjectByName('Head')!;
  assert.equal(tete.scale.x, R.tete);
  assert.equal(tete.position.y, 1.4);
  assert.equal(g.getObjectByName('Body')!.scale.x, 1);
});

test('embellir : un modèle compressé (points en nombres entiers) garde sa forme', () => {
  const g = bonhomme();
  const bras = g.getObjectByName('LeftArm') as THREE.Mesh;
  const p = bras.geometry.getAttribute('position');
  // Comme la compression « quantize » : des entiers entre -32767 et 32767, remis à l'échelle par le nœud.
  const entiers = new Int16Array(p.count * 3);
  for (let k = 0; k < p.count; k++) { entiers[3 * k] = Math.round(p.getX(k) / 0.3 * 32767); entiers[3 * k + 1] = Math.round(p.getY(k) / 0.3 * 32767); entiers[3 * k + 2] = Math.round(p.getZ(k) / 0.3 * 32767); }
  bras.geometry.setAttribute('position', new THREE.BufferAttribute(entiers, 3, true));
  bras.scale.setScalar(0.3);
  embellir(g);
  const taille = new THREE.Box3().setFromObject(g.getObjectByName('LeftArm')!.children.length ? g.getObjectByName('LeftArm')! : g).getSize(new THREE.Vector3());
  assert.ok(Math.abs(taille.y - 0.6) < 0.05, `bras de 0,6 de haut, trouvé ${taille.y}`);
});

test('embellir : coupé d’un réglage, le modèle n’est pas touché', () => {
  const g = embellir(bonhomme(), { ...R, actif: false });
  assert.equal(volumes(g).filter((m) => m.userData.fondu || m.userData.contour).length, 0);
  assert.equal(g.getObjectByName('Head')!.scale.x, 1);
});

test('réglages des modèles : des paliers d’ombre croissants, un contour fin, une tête raisonnable', () => {
  assert.ok(R.paliers.length >= 2 && R.paliers.every((v, k) => v > 0 && v <= 1 && (k === 0 || v > R.paliers[k - 1])));
  assert.equal(R.paliers[R.paliers.length - 1], 1, 'la pleine lumière garde la couleur du modèle');
  assert.ok(R.contour >= 0 && R.contour <= 0.02);
  assert.ok(R.tete >= 1 && R.tete <= 1.6);
  const t = degrade(R.paliers);
  assert.equal(t.image.width, R.paliers.length);
  assert.equal(t.magFilter, THREE.NearestFilter, 'des marches nettes, pas un dégradé');
});
