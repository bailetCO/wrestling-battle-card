// Le guidage dans le décor (audit premium 5C, 13/12/2026 ; règles : src/moteur/guidage-monde.ts) : une colonne de
// lumière dorée au-dessus de la destination et un chemin de traces lumineuses au sol. Des lueurs peintes, sans lampe
// ni ombre : trois dessins en tout (la colonne, son anneau, toutes les traces d'un coup), légers pour le téléphone.
import * as THREE from 'three';
import { REGLES } from '../moteur/config';

export interface GuidageDuMonde {
  /** Montre la colonne (`colonne` : son pied au sol, sa hauteur, son éclat, et `pied` : la hauteur d'où part la lumière ; null : rien) et les traces (pied et éclat de chacune). */
  montrer(colonne: { x: number; y: number; z: number; hauteur: number; eclat: number; pied?: number } | null, traces: readonly { x: number; y: number; z: number; eclat: number }[]): void;
  liberer(): void;
}

// Un dégradé : opaque en bas (ou au centre pour une tache ronde), transparent en haut (au bord).
function degrade(rond: boolean): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = rond ? 64 : 4; c.height = 64;
  const g = c.getContext('2d')!;
  const d = rond ? g.createRadialGradient(32, 32, 0, 32, 32, 32) : g.createLinearGradient(0, 64, 0, 0);
  d.addColorStop(0, 'rgba(255,255,255,1)');
  d.addColorStop(rond ? 0.35 : 0.25, 'rgba(255,255,255,0.75)');
  d.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = d; g.fillRect(0, 0, c.width, c.height);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function creerGuidage(scene: THREE.Scene): GuidageDuMonde {
  const G = REGLES.monde.guidage, MAX = Math.ceil(G.traces.longueur / G.traces.pas) + 2;
  const or = new THREE.Color(G.couleur);
  const lueur = (map: THREE.Texture) => new THREE.MeshBasicMaterial({ map, color: or, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const texColonne = degrade(false), texTache = degrade(true);
  const matColonne = lueur(texColonne), matAnneau = lueur(texTache), matTraces = lueur(texTache);
  matColonne.blending = THREE.NormalBlending; // un voile doré (en mode « ajouté », il blanchit sur le ciel du jour)
  // En plein jour, l'exposition de l'image et la brume le pâlissaient en voile blanchâtre (audit vague 4, n° 7) :
  // la colonne garde son or tel quel, plus profond que celui des traces.
  matColonne.color.set(G.colonne.teinte); matColonne.toneMapped = false; matColonne.fog = false;
  matTraces.color.set(0xffffff); // la couleur de chaque trace porte son or et son éclat

  const colonne = new THREE.Mesh(new THREE.CylinderGeometry(G.colonne.rayon, G.colonne.rayon * 1.25, 1, 24, 1, true).translate(0, 0.5, 0), matColonne);
  const anneau = new THREE.Mesh(new THREE.CircleGeometry(G.colonne.anneau, 32).rotateX(-Math.PI / 2), matAnneau);
  const traces = new THREE.InstancedMesh(new THREE.CircleGeometry(G.traces.taille / 2, 16).rotateX(-Math.PI / 2), matTraces, MAX);
  traces.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  traces.setColorAt(0, or); traces.instanceColor!.setUsage(THREE.DynamicDrawUsage);
  traces.frustumCulled = false; // elles suivent le joueur : toujours près de lui
  for (const o of [colonne, anneau, traces]) { o.visible = false; o.renderOrder = 2; scene.add(o); }
  const pose = new THREE.Matrix4(), teinte = new THREE.Color();

  return {
    montrer(c, liste) {
      colonne.visible = anneau.visible = !!c && c.eclat > 0;
      if (c) {
        const pied = Math.min(c.pied ?? 0, c.hauteur - 1);
        colonne.position.set(c.x, c.y + pied, c.z); colonne.scale.set(1, c.hauteur - pied, 1);
        anneau.position.set(c.x, c.y + 0.05, c.z);
        matColonne.opacity = c.eclat; matAnneau.opacity = Math.min(1, c.eclat * 1.3);
      }
      const n = Math.min(MAX, liste.length);
      for (let i = 0; i < n; i++) {
        const t = liste[i];
        pose.makeTranslation(t.x, t.y + 0.06, t.z);
        traces.setMatrixAt(i, pose);
        traces.setColorAt(i, teinte.copy(or).multiplyScalar(t.eclat));
      }
      traces.count = n; traces.visible = n > 0;
      if (n) { traces.instanceMatrix.needsUpdate = true; traces.instanceColor!.needsUpdate = true; }
    },
    liberer() {
      for (const o of [colonne, anneau, traces]) { scene.remove(o); o.geometry.dispose(); }
      traces.dispose();
      for (const m of [matColonne, matAnneau, matTraces]) m.dispose();
      texColonne.dispose(); texTache.dispose();
    },
  };
}
