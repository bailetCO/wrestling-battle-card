// Les mouvements des personnages à squelette (marche, course, attente… ; Corentin, 12/12/2026). Un seul fichier de
// mouvements (src/monde/animations/gabarit.glb, fabriqué par outils/squelette-meshy/animations.py) sert à tous les
// modèles à squelette : ils ont les mêmes os. Quel mouvement et à quelle cadence : src/moteur/animations-monde.ts.
// Un modèle à pièces rigides n'a pas de squelette : il garde son balancement (src/monde/modeles.ts, poserPantin).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { REGLES } from '../moteur/config';
import type { Mouvement } from '../moteur/animations-monde';

const FICHIERS = import.meta.glob<string>('./animations/*.glb', { query: '?inline', import: 'default' });
let lus: Promise<THREE.AnimationClip[]> | null = null;
function mouvements(): Promise<THREE.AnimationClip[]> {
  lus ??= FICHIERS['./animations/gabarit.glb']().then((donnees) => {
    const texte = atob(donnees.slice(donnees.indexOf(',') + 1)), octets = new Uint8Array(texte.length);
    for (let k = 0; k < texte.length; k++) octets[k] = texte.charCodeAt(k);
    return new Promise<THREE.AnimationClip[]>((ok, raté) => new GLTFLoader().parse(octets.buffer, '', (g) => ok(g.animations), raté));
  });
  lus.catch(() => { lus = null; });
  return lus;
}

export interface Animateur {
  /** Joue ce mouvement (fondu depuis le précédent) et avance de `dt` secondes. */
  jouer(m: Mouvement, dt: number): void;
  /** Rend le corps à sa pose de repos : les poses de lutte reprennent la main. Sans effet s'il est déjà arrêté. */
  arreter(): void;
}

/** De quoi animer ce modèle, ou `null` s'il n'a pas de squelette (ou si les mouvements sont illisibles). */
export function animateurDe(modele: THREE.Object3D): Promise<Animateur | null> {
  const os = new Map<string, THREE.Bone>();
  modele.traverse((o) => { if ((o as THREE.Bone).isBone && !os.has(o.name)) os.set(o.name, o as THREE.Bone); });
  const bassin = os.get('Hips');
  if (!bassin) return Promise.resolve(null);
  return mouvements().then((clips) => {
    const repos = bassin.position.clone(), mixeur = new THREE.AnimationMixer(modele), actions = new Map<string, THREE.AnimationAction>();
    for (const clip of clips) {
      // Chaque piste vise son os par son identifiant (un maillage peut porter le même nom qu'un os). Le déplacement du
      // bassin est écrit en fraction de sa hauteur : il est remis à la taille de ce modèle.
      const pistes: THREE.KeyframeTrack[] = [];
      for (const p of clip.tracks) {
        const point = p.name.lastIndexOf('.'), o = os.get(p.name.slice(0, point));
        if (!o) continue;
        const piste = p.clone(); piste.name = o.uuid + p.name.slice(point);
        if (o === bassin && p.name.endsWith('.position')) {
          const v = piste.values;
          for (let k = 0; k < v.length; k += 3) { v[k] = repos.x + v[k] * repos.y; v[k + 1] = repos.y + v[k + 1] * repos.y; v[k + 2] = repos.z + v[k + 2] * repos.y; }
        }
        pistes.push(piste);
      }
      actions.set(clip.name, mixeur.clipAction(new THREE.AnimationClip(clip.name, clip.duration, pistes)));
    }
    let enCours: THREE.AnimationAction | null = null;
    return {
      jouer(m, dt) {
        const a = actions.get(m.clip);
        if (!a) return;
        if (a !== enCours) {
          a.reset().play();
          if (enCours) a.crossFadeFrom(enCours, REGLES.monde.animations.fondu, false);
          enCours = a;
        }
        a.timeScale = m.cadence;
        mixeur.update(dt);
      },
      arreter() { if (enCours) { mixeur.stopAllAction(); enCours = null; } },
    };
  }, () => null);
}
