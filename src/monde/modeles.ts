// Les modèles 3D des personnages et des objets du monde (fichiers GLB, src/monde/modeles/). Qui a quel modèle :
// src/moteur/modeles-monde.ts (REGLES.monde.modeles). Un personnage sans modèle garde le bonhomme provisoire.
// Un modèle n'est lu que la première fois qu'un lieu en a besoin : dans le jeu en ligne, chaque modèle est un petit
// fichier à part, publié à côté de monde.js (vite.config.ts) ; dans l'aperçu, tout est dans la page, rien n'est
// téléchargé. Les fichiers sont allégés (docs/monde-ouvert/modeles-3d-etat.md) : positions quantifiées
// (KHR_mesh_quantization) et écusson en WebP (EXT_texture_webp), deux extensions que le chargeur de Three.js connaît.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { REGLES } from '../moteur/config';
import { hauteurModele, modeleDe, MODELE_JOUEUR } from '../moteur/modeles-monde';

export { MODELE_JOUEUR };
// Nom du modèle → de quoi lire son fichier (texte en base 64), seulement quand on le demande.
const FICHIERS = import.meta.glob<string>('./modeles/*.glb', { query: '?inline', import: 'default' });
const NOMS = Object.keys(FICHIERS).map((f) => f.slice('./modeles/'.length, -'.glb'.length));
/** Les modèles rangés dans le jeu (un skin dont le fichier manque n'est pas proposé : src/moteur/skins.ts). */
export const NOMS_MODELES: readonly string[] = NOMS;
export const HAUTEUR_PERSONNAGE = hauteurModele(MODELE_JOUEUR);

export const aUnModele = (id: string) => modeleDe(id, NOMS) !== null;

// Les octets de chaque modèle déjà lu (un personnage présent dans deux lieux ne relit pas son fichier).
const lus = new Map<string, Promise<ArrayBuffer>>();
/** Les modèles déjà lus (pour les essais : rien n'est lu avant d'entrer dans un lieu qui en a besoin). */
export const modelesLus = () => [...lus.keys()].sort();
function octetsDe(nom: string): Promise<ArrayBuffer> {
  let p = lus.get(nom);
  if (!p) {
    p = FICHIERS[`./modeles/${nom}.glb`]().then((donnees) => {
      const texte = atob(donnees.slice(donnees.indexOf(',') + 1));
      const octets = new Uint8Array(texte.length);
      for (let k = 0; k < texte.length; k++) octets[k] = texte.charCodeAt(k);
      return octets.buffer;
    });
    lus.set(nom, p);
    p.catch(() => lus.delete(nom)); // fichier illisible : on réessaiera à la prochaine visite
  }
  return p;
}

/** Le modèle d'un personnage ou d'un objet (une copie neuve à chaque appel). Refusé s'il n'en a pas ou s'il est illisible. */
export function chargerModele(id: string): Promise<THREE.Group> {
  const nom = modeleDe(id, NOMS);
  if (!nom) return Promise.reject(new Error(`pas de modèle : ${id}`));
  return chargerModeleNomme(nom);
}
/** Un modèle par son nom de fichier (le skin du joueur). Refusé s'il n'est pas rangé dans le jeu ou s'il est illisible. */
export function chargerModeleNomme(nom: string): Promise<THREE.Group> {
  if (!NOMS.includes(nom)) return Promise.reject(new Error(`pas de modèle : ${nom}`));
  return octetsDe(nom).then((octets) => new Promise<THREE.Group>((ok, raté) => new GLTFLoader().parse(octets.slice(0), '', (g) => {
    // L'outil 3D laisse parfois son soleil dans le fichier : on ne garde que le personnage.
    const lampes: THREE.Object3D[] = [];
    g.scene.traverse((o) => { if ((o as THREE.Light).isLight) lampes.push(o); });
    lampes.forEach((l) => l.removeFromParent());
    // Un modèle à squelette bouge loin de sa pose de repos (couché, penché) : on ne le cache jamais d'après sa boîte de repos.
    g.scene.traverse((o) => { if ((o as THREE.SkinnedMesh).isSkinnedMesh) o.frustumCulled = false; });
    ok(g.scene);
  }, raté)));
}

/** Le skin ne change que le corps (REGLES.skins.tete) : la tête de `donneur` (le modèle habituel du joueur) remplace celle
 *  de `corps`, posée sur son cou et mise à la taille de ce corps. Rend faux (rien n'est changé) si l'un des deux n'a pas
 *  de pièce « tête ». */
export function grefferTete(corps: THREE.Object3D, donneur: THREE.Object3D): boolean {
  const NOEUD = PIECES.tete.noeud, ancienne = corps.getObjectByName(NOEUD), tete = donneur.getObjectByName(NOEUD);
  if (!ancienne || !tete || !ancienne.parent) return false;
  corps.updateMatrixWorld(true); donneur.updateMatrixWorld(true);
  const taille = (o: THREE.Object3D) => { const b = new THREE.Box3().setFromObject(o); return b.max.y - b.min.y; };
  const pied = (o: THREE.Object3D) => { const b = new THREE.Box3().setFromObject(o); return new THREE.Vector3((b.min.x + b.max.x) / 2, b.min.y, (b.min.z + b.max.z) / 2); };
  const k = taille(corps) / taille(donneur), cou = pied(ancienne), base = pied(tete);
  // Où la tête doit être dans le monde du corps : le bas de la tête du joueur sur le bas de l'ancienne tête.
  const voulue = new THREE.Matrix4().makeTranslation(cou.x, cou.y, cou.z)
    .multiply(new THREE.Matrix4().makeScale(k, k, k))
    .multiply(new THREE.Matrix4().makeTranslation(-base.x, -base.y, -base.z))
    .multiply(tete.matrixWorld);
  const parent = ancienne.parent;
  new THREE.Matrix4().copy(parent.matrixWorld).invert().multiply(voulue).decompose(tete.position, tete.quaternion, tete.scale);
  ancienne.removeFromParent();
  parent.add(tete);
  return true;
}

// ---------- Le pantin : les pièces d'un modèle qu'on fait tourner (action de lutte, marche) ----------
// Les modèles livrés n'ont pas de squelette : six pièces rigides, chacune attachée à son articulation (épaule,
// hanche, cou). Nom générique d'une pièce (REGLES.monde.action.pieces) → nom de la pièce dans le fichier, et son
// sens : une pièce qui pend (bras, jambe) part vers l'avant quand on la tourne à l'envers d'une pièce posée (tête).
// Le gabarit à 15 pièces ajoute ses lignes : le buste (qui plie à la taille, seulement quand le modèle a un bassin
// « Hips » : sur un modèle à six pièces, « Body » est le personnage entier), les avant-bras (positif : le coude plie,
// la main monte vers l'avant), les tibias (positif : le genou plie, le pied part en arrière), les mains et les pieds.
// `axe` 'z' : la pièce s'écarte sur le côté (positif : loin du corps) au lieu de partir vers l'avant ; le même bras a donc
// deux réglages, `brasGauche` (vers l'avant) et `ecarteBrasGauche` (sur le côté), l'écart étant appliqué d'abord.
const PIECES: Record<string, { noeud: string; sens: number; avec?: string; axe?: 'y' | 'z' }> = {
  tete: { noeud: 'Head', sens: 1 },
  brasGauche: { noeud: 'LeftArm', sens: -1 }, brasDroit: { noeud: 'RightArm', sens: -1 },
  jambeGauche: { noeud: 'LeftLeg', sens: -1 }, jambeDroite: { noeud: 'RightLeg', sens: -1 },
  ecarteBrasGauche: { noeud: 'LeftArm', sens: 1, axe: 'z' }, ecarteBrasDroit: { noeud: 'RightArm', sens: -1, axe: 'z' },
  ecarteJambeGauche: { noeud: 'LeftLeg', sens: 1, axe: 'z' }, ecarteJambeDroite: { noeud: 'RightLeg', sens: -1, axe: 'z' },
  buste: { noeud: 'Body', sens: 1, avec: 'Hips' },
  avantBrasGauche: { noeud: 'LeftForeArm', sens: -1 }, avantBrasDroit: { noeud: 'RightForeArm', sens: -1 },
  tibiaGauche: { noeud: 'LeftShin', sens: 1 }, tibiaDroit: { noeud: 'RightShin', sens: 1 },
  mainGauche: { noeud: 'LeftHand', sens: -1 }, mainDroite: { noeud: 'RightHand', sens: -1 },
  piedGauche: { noeud: 'LeftFoot', sens: -1 }, piedDroit: { noeud: 'RightFoot', sens: -1 },
  // La cheville tourne aussi de côté (y) et sur la tranche (z) : la semelle reste à plat quand la jambe s'écarte (clips à deux).
  tournePiedGauche: { noeud: 'LeftFoot', sens: 1, axe: 'y' }, tournePiedDroit: { noeud: 'RightFoot', sens: 1, axe: 'y' },
  // Le buste et la tête tournent (y) et s'inclinent (z) ; un bras ou une jambe tourne sur lui-même (y, après l'écart : le coude ou le genou s'ouvre).
  tourneBuste: { noeud: 'Body', sens: 1, avec: 'Hips', axe: 'y' }, inclineBuste: { noeud: 'Body', sens: 1, avec: 'Hips', axe: 'z' },
  tourneTete: { noeud: 'Head', sens: 1, axe: 'y' }, inclineTete: { noeud: 'Head', sens: 1, axe: 'z' },
  vrilleBrasGauche: { noeud: 'LeftArm', sens: 1, axe: 'y' }, vrilleBrasDroit: { noeud: 'RightArm', sens: -1, axe: 'y' },
  vrilleJambeGauche: { noeud: 'LeftLeg', sens: 1, axe: 'y' }, vrilleJambeDroite: { noeud: 'RightLeg', sens: -1, axe: 'y' },
  roulePiedGauche: { noeud: 'LeftFoot', sens: 1, axe: 'z' }, roulePiedDroit: { noeud: 'RightFoot', sens: 1, axe: 'z' },
};
export interface Pantin { pieces: Record<string, { o: THREE.Object3D; repos: number; sens: number; axe: 'x' | 'y' | 'z' }> }

/** Les phalanges des deux mains d'un modèle à squelette (aucune sur les autres) ; `rang` : 0 la plus proche de la paume. */
export interface Doigts { Gauche: Phalange[]; Droit: Phalange[] }
interface Phalange { o: THREE.Object3D; rang: number; pouce: boolean; montre: boolean }
export function doigtsDe(modele: THREE.Object3D): Doigts {
  const out: Doigts = { Gauche: [], Droit: [] };
  modele.traverse((o) => {
    const m = /^(Left|Right)Hand(Thumb|Index|Middle|Ring|Pinky)([123])$/.exec(o.name);
    if (m) out[m[1] === 'Left' ? 'Gauche' : 'Droit'].push({ o, rang: Number(m[3]) - 1, pouce: m[2] === 'Thumb', montre: m[2] === 'Index' });
  });
  return out;
}
/** Ferme une main (0 : ouverte ; 1 : le poing) : les doigts se replient vers la paume, tournée vers le corps. `index` : de
 *  combien l'index reste tendu (1 : il pointe). */
export function fermerMain(d: Doigts, cote: 'Gauche' | 'Droit', k: number, index = 0) {
  const D = REGLES.combat3d.clips.doigts;
  for (const { o, rang, pouce, montre } of d[cote]) o.rotation.z = (cote === 'Gauche' ? -1 : 1) * D.plis[rang] * k * (pouce ? D.pouce : montre ? 1 - index : 1);
}

/** La pièce d'un modèle par son nom. Sur un modèle à squelette, un maillage peut porter le même nom qu'un os (« Head ») :
 *  c'est l'os qui bouge, on le préfère. */
function noeudDe(modele: THREE.Object3D, nom: string): THREE.Object3D | undefined {
  let trouve: THREE.Object3D | undefined;
  modele.traverse((o) => { if (o.name === nom && (!trouve || ((o as THREE.Bone).isBone && !(trouve as THREE.Bone).isBone))) trouve = o; });
  return trouve;
}

/** Les pièces mobiles d'un modèle (celles qu'il a ; un modèle sans pièces nommées donne un pantin vide, qui bouge d'un bloc). */
export function pantinDe(modele: THREE.Object3D): Pantin {
  const pieces: Pantin['pieces'] = {};
  for (const [nom, p] of Object.entries(PIECES)) {
    const o = p.avec && !noeudDe(modele, p.avec) ? undefined : noeudDe(modele, p.noeud), axe = p.axe ?? 'x';
    if (o && nom.startsWith('vrille') && Math.abs(o.rotation.y) < 1e-4) o.rotation.order = 'XZY'; // sans vrille, rien ne change
    if (o) pieces[nom] = { o, repos: o.rotation[axe], sens: p.sens, axe };
  }
  return { pieces };
}

/** Met chaque pièce à son angle (radians, positif : vers l'avant) ; une pièce non citée revient au repos. */
export function poserPantin(pantin: Pantin, angles: Record<string, number> = {}) {
  for (const [nom, p] of Object.entries(pantin.pieces)) p.o.rotation[p.axe] = p.repos + p.sens * (angles[nom] ?? 0);
}
