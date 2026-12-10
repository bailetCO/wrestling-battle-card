// Les modèles 3D des personnages du monde (fichiers GLB). Ils sont rangés dans le jeu lui-même : rien n'est
// téléchargé. Un personnage sans modèle garde le bonhomme provisoire (voir scene.ts).
import type * as THREE from 'three';
import { REGLES } from '../moteur/config';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import gardien from './modeles/gardien.glb?inline';
import cocoach from './modeles/cocoach.glb?inline';

// Identifiant du personnage → son modèle (texte en base 64). Hauteur visée : un peu plus que le bonhomme provisoire (2,15), pour rester lisible sur téléphone.
/** Le modèle du joueur (Corentin, 10/12/2026) : celui de Cocoach. Ce n'est pas un personnage du lieu. */
export const MODELE_JOUEUR = '@joueur';
const MODELES: Record<string, string> = { 'vestiaire-gardien': gardien, [MODELE_JOUEUR]: cocoach };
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
    ok(g.scene);
  }, raté));
}

// ---------- Le pantin : les pièces d'un modèle qu'on fait tourner (action de lutte, marche) ----------
// Les modèles livrés n'ont pas de squelette : six pièces rigides, chacune attachée à son articulation (épaule,
// hanche, cou). Nom générique d'une pièce (REGLES.monde.action.pieces) → nom de la pièce dans le fichier, et son
// sens : une pièce qui pend (bras, jambe) part vers l'avant quand on la tourne à l'envers d'une pièce posée (tête).
// Un modèle à 15 pièces ajoutera ici ses lignes (avant-bras, tibias…) : rien d'autre ne change.
const PIECES: Record<string, { noeud: string; sens: number }> = {
  tete: { noeud: 'Head', sens: 1 },
  brasGauche: { noeud: 'LeftArm', sens: -1 }, brasDroit: { noeud: 'RightArm', sens: -1 },
  jambeGauche: { noeud: 'LeftLeg', sens: -1 }, jambeDroite: { noeud: 'RightLeg', sens: -1 },
};
export interface Pantin { pieces: Record<string, { o: THREE.Object3D; repos: number; sens: number }> }

/** Les pièces mobiles d'un modèle (celles qu'il a ; un modèle sans pièces nommées donne un pantin vide, qui bouge d'un bloc). */
export function pantinDe(modele: THREE.Object3D): Pantin {
  const pieces: Pantin['pieces'] = {};
  for (const [nom, p] of Object.entries(PIECES)) {
    const o = modele.getObjectByName(p.noeud);
    if (o) pieces[nom] = { o, repos: o.rotation.x, sens: p.sens };
  }
  return { pieces };
}

/** Met chaque pièce à son angle (radians, positif : vers l'avant) ; une pièce non citée revient au repos. */
export function poserPantin(pantin: Pantin, angles: Record<string, number> = {}) {
  for (const [nom, p] of Object.entries(pantin.pieces)) p.o.rotation.x = p.repos + p.sens * (angles[nom] ?? 0);
}
