// Le décor du duel éclair au club (Corentin, 17/12/2026 : « faire un décor du club d'abord ») : la vraie salle du dojo de la Maison du
// club (le même dessin que dans le monde : sol, murs, meubles ; src/monde/meubles.ts et deco.ts), le duel posé sur son tapis, et quelques
// membres du club qui regardent autour. Affichage seulement ; même contrat que la plage (plage-duel.ts) pour la scène du duel.
import * as THREE from 'three';
import { LIEUX } from './lieux';
import { dessinerSalle, fondSalle, type Atelier } from './meubles';
import { creerLutteur } from './lutteurs3d';
import { estPersonnage } from '../moteur/pnj';
import type { PlageDuel } from './plage-duel';

/** Les spectateurs : leur modèle et leur place autour du tapis (angle en tours, distance au-delà du cercle, en mètres). */
const SPECTATEURS: readonly { nom: string; tour: number; loin: number }[] = [
  { nom: 'darius', tour: 0.08, loin: 2.6 }, { nom: 'arbitre-club', tour: 0.36, loin: 2.2 }, { nom: 'aventuriere-sport', tour: 0.62, loin: 2.8 },
];

export function creerClub(scene: THREE.Scene, rayon: number, fini: () => boolean, o: { spectateurs?: boolean } = {}): PlageDuel {
  const lieu = LIEUX.club, tapis = lieu.objets.find((b) => b.id === 'club-tapis')!;
  scene.background = new THREE.Color(fondSalle(lieu)); scene.fog = null;
  scene.add(new THREE.HemisphereLight(0xfff6e8, 0x6b5a48, 1.6));
  const lampe = new THREE.DirectionalLight(0xfff1d6, 2.2);
  lampe.castShadow = true; lampe.shadow.mapSize.set(1024, 1024); lampe.shadow.bias = -0.0006; lampe.shadow.normalBias = 0.02;
  Object.assign(lampe.shadow.camera, { left: -3.6, right: 3.6, top: 3.6, bottom: -3.6, near: 1, far: 24 }); scene.add(lampe, lampe.target);
  const eclairer = (x: number, z: number) => { lampe.position.set(x - 3, 11, z + 4); lampe.target.position.set(x, 0, z); };
  eclairer(0, 0);

  // La salle du monde, déplacée pour que le milieu du tapis soit le milieu du duel.
  const tourne = new THREE.Group(), salle = new THREE.Group(); salle.position.set(-tapis.x, 0, -tapis.z); tourne.add(salle); scene.add(tourne);
  tourne.rotation.y = Math.PI / 2; // un quart de tour : la caméra de côté ne passe ni derrière un mur ni contre un meuble (essai des 4 sens, 17/12)
  const mats = new Map<string, THREE.Material>();
  const A: Atelier = {
    sol: 0,
    mat: (c, r = 0.9, l = 0) => { const k = `${c}-${r}-${l}`; if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: r, emissive: l ? c : 0, emissiveIntensity: l })); return mats.get(k)!; },
    poser: (m, x, y, z, ombres = true) => { m.position.set(x, y, z); m.castShadow = ombres; m.receiveShadow = true; salle.add(m); return m; },
    element: () => {},
    bonhomme: () => {}, // les personnages du monde ne sont pas là : seulement les spectateurs, plus bas
    tapis: () => {}, // le tapis du duel est dessiné à part, à la taille du cercle
  };
  // Sans les personnages du monde, ni ce qui est posé sur le tapis ou tout près (les lutteurs y tournent).
  const libre = rayon + 2.5;
  dessinerSalle(lieu, lieu.objets.filter((b) => !estPersonnage(b) && (b.sortie || Math.hypot(b.x - tapis.x, b.z - tapis.z) > libre)), A);

  // Le tapis du duel : le bleu du club, l'anneau orange de passivité, et le cercle d'or qui se trace au départ.
  const plat = (g: THREE.BufferGeometry, m: THREE.Material, y: number) => { const x = new THREE.Mesh(g, m); x.rotation.x = -Math.PI / 2; x.position.y = y; x.receiveShadow = true; scene.add(x); return x; };
  plat(new THREE.CircleGeometry(rayon + 1.4, 72), new THREE.MeshStandardMaterial({ color: 0x17396f, roughness: 0.85 }), 0.02);
  plat(new THREE.RingGeometry(rayon - 0.55, rayon - 0.05, 72), new THREE.MeshStandardMaterial({ color: 0xf2a33a, roughness: 0.85 }), 0.025);
  plat(new THREE.RingGeometry(rayon * 0.09, rayon * 0.12, 40), new THREE.MeshStandardMaterial({ color: 0xeef2f8, roughness: 0.85 }), 0.025);
  const N = 96, cercles = [[rayon - 0.045, rayon + 0.045, 0xffd166, 1, 0.032], [rayon + 0.08, rayon + 0.11, 0xfff3c4, 0.8, 0.031]].map(([a, b, c, op, y]) => {
    const m = plat(new THREE.RingGeometry(a, b, N, 1), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false }), y); m.renderOrder = 1; return m;
  });

  // Quelques membres du club regardent, debout autour du tapis, tournés vers les lutteurs.
  const caches: THREE.Object3D[] = [];
  if (o.spectateurs !== false) for (const s of SPECTATEURS) {
    const a = s.tour * Math.PI * 2, d = rayon + s.loin, L = creerLutteur(scene, s.nom, 0x8a95a8, fini);
    L.g.position.set(Math.sin(a) * d, 0, Math.cos(a) * d); L.g.rotation.y = a + Math.PI; caches.push(L.g);
  }

  const CLAIR = new THREE.Color(0xfff3c4), ROUGE = new THREE.Color(0xff3b30), vers = new THREE.Vector3(), au = new THREE.Vector3();
  return {
    rayon, eclairer,
    animer: (trace, t, alerte = 0) => {
      for (const [i, c] of cercles.entries()) {
        c.geometry.setDrawRange(0, Math.round(N * Math.min(1, Math.max(0, trace))) * 6);
        if (i === 0) (c.material as THREE.MeshBasicMaterial).color.setHex(0xffd166).lerp(CLAIR, 0.35 + 0.35 * Math.sin(t * 2.2)).lerp(ROUGE, Math.min(1, alerte));
      }
    },
    // Un spectateur entre la caméra et les lutteurs, ou tout contre la caméra : caché.
    degager: (camera, cible, corps) => {
      vers.copy(cible).sub(camera).setY(0); const loin = vers.length(); vers.normalize();
      for (const g of caches) {
        au.copy(g.position).sub(camera).setY(0); const avant = au.dot(vers), cote = Math.abs(au.x * vers.z - au.z * vers.x);
        const contre = au.length() < 1.6 || corps.some((b) => Math.hypot(b.x - g.position.x, b.z - g.position.z) < 0.9);
        g.visible = !contre && !(avant > -1 && avant < loin - 0.4 && cote < 1.4);
      }
    },
  };
}
