// Les modèles 3D des personnages du monde (fichiers GLB). Ils sont rangés dans le jeu lui-même : rien n'est
// téléchargé. Un personnage sans modèle garde le bonhomme provisoire (voir scene.ts).
import type * as THREE from 'three';
import { REGLES } from '../moteur/config';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import gardien from './modeles/gardien.glb?inline';
import { embellir } from './embellir';

// Identifiant du personnage → son modèle (texte en base 64). Hauteur visée : un peu plus que le bonhomme provisoire (2,15), pour rester lisible sur téléphone.
const MODELES: Record<string, string> = { 'vestiaire-gardien': gardien };
export const HAUTEUR_PERSONNAGE = REGLES.monde.personnage.hauteur;

export const aUnModele = (id: string) => id in MODELES;

/** Le modèle d'un personnage, pieds au sol, mis à la taille des autres personnages. */
export function chargerModele(id: string): Promise<THREE.Group> {
  const texte = atob(MODELES[id].slice(MODELES[id].indexOf(',') + 1));
  const octets = new Uint8Array(texte.length);
  for (let k = 0; k < texte.length; k++) octets[k] = texte.charCodeAt(k);
  return new Promise((ok, raté) => new GLTFLoader().parse(octets.buffer, '', (g) => {
    // L'outil 3D laisse parfois son soleil dans le fichier : on ne garde que le personnage.
    const lampes: THREE.Object3D[] = [];
    g.scene.traverse((o) => { if ((o as THREE.Light).isLight) lampes.push(o); });
    lampes.forEach((l) => l.removeFromParent());
    // Rendu « dessin animé », contour, tête plus grosse, volumes fondus (REGLES.monde.modeles).
    ok(embellir(g.scene));
  }, raté));
}
