// Allège un modèle GLB à pièces rigides (créateurs du monde, casier n° 13) sans toucher à ses articulations.
// Usage : node alleger-glb.mjs entree.glb sortie.glb     puis : node mesurer-glb.mjs sortie.glb
//
// Ce que ça fait (10/12/2026) : l'écusson passe de PNG à WebP, les positions sont quantifiées. Un fichier de
// 170 à 440 Ko descend à 60 à 125 Ko, même image à l'écran (comparée pièce par pièce, au repos et en pose de marche).
//
// ATTENTION : la commande toute faite « gltf-transform optimize --compress quantize … » CASSE les pivots. La
// quantification écrit sa mise à l'échelle sur le nœud qui porte le maillage : « Head », « LeftArm »… se retrouvent
// au milieu de leur pièce au lieu du cou ou de l'épaule, et le bras tourne autour de son coude. Ici, on descend
// d'abord chaque maillage dans un nœud enfant (« Head_mesh »…) : le nœud nommé garde sa place, donc son pivot.
// tests/modeles-monde.test.ts vérifie le résultat (six pièces, pivots intacts, extensions lisibles par le jeu).
//
// Les bibliothèques ne sont pas dans le dépôt (elles ne servent qu'ici). Dans un dossier de travail hors du dépôt :
//   npm i @gltf-transform/cli      (apporte core, extensions, functions et sharp)
// puis lancer ce fichier depuis ce dossier (ou le copier dedans).
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, quantize, textureCompress } from '@gltf-transform/functions';
import sharp from 'sharp';

const [entree, sortie] = process.argv.slice(2);
if (!entree || !sortie) { console.error('Usage : node alleger-glb.mjs entree.glb sortie.glb'); process.exit(1); }
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(entree);
for (const n of doc.getRoot().listNodes()) {
  const m = n.getMesh();
  if (!m) continue;
  n.setMesh(null);
  n.addChild(doc.createNode(`${n.getName()}_mesh`).setMesh(m));
}
await doc.transform(dedup(), prune(), weld(), textureCompress({ encoder: sharp, targetFormat: 'webp' }), quantize());
await io.write(sortie, doc);
