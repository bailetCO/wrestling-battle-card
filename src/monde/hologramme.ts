// Les lutteurs en 3D du combat BD (Corentin, 12/12/2026), en entier, avec leur modèle normal (le skin du joueur, le
// personnage adverse). Début : en garde, face à face. Fin : l'arbitre lève la main du gagnant, le perdant baisse la
// tête. Affichage seulement. Construit avec le monde (monde.js). (Le fichier garde son premier nom, « hologramme ».)

import * as THREE from 'three';
import { REGLES } from '../moteur/config';
import { chargerModeleNomme, HAUTEUR_PERSONNAGE, NOMS_MODELES, pantinDe, poserPantin } from './modeles';

const H = REGLES.combatBD.hologramme, GARDE = REGLES.combatChrono.ecran.garde;

export interface HologrammeLance {
  /** Pour les essais : les modèles chargés (false : la silhouette de secours). */
  modeles: () => [boolean, boolean];
  arreter: () => void;
}

/** Ouvre l'hologramme dans `conteneur`. `choisir` : parmi les modèles 3D rangés dans le jeu, le nom de fichier de celui
 *  de chaque lutteur (le joueur à gauche, l'adversaire à droite ; null : la silhouette de secours). */
export function lancerHologramme(
  conteneur: HTMLElement, choisir: (ranges: readonly string[]) => [string | null, string | null],
  fin: { gagnant: 0 | 1; arbitre: string | null } | null = null,
): HologrammeLance {
  const leger = !!(window as unknown as { __robot?: boolean }).__robot;
  const rendu = new THREE.WebGLRenderer({ antialias: !leger, alpha: true });
  rendu.setPixelRatio(leger ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  rendu.domElement.className = 'bd-holo-toile';
  conteneur.append(rendu.domElement);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8fa5, 2));
  const lampe = new THREE.DirectionalLight(0xffffff, 2);
  lampe.position.set(0, 4, 6);
  scene.add(lampe);

  const lutteurs = ([0, 1] as const).map((j) => {
    const g = new THREE.Group();
    const secours = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, HAUTEUR_PERSONNAGE - 0.52, 4, 12), new THREE.MeshStandardMaterial({ color: 0x9fdcff }));
    secours.position.y = HAUTEUR_PERSONNAGE / 2;
    g.add(secours);
    g.position.x = (j === 0 ? -1 : 1) * (fin ? H.fin.ecart : H.ecart) / 2;
    scene.add(g);
    return { g, secours, charge: false };
  });
  // La pose de chacun. Début : en garde. Fin : le gagnant lève le bras du côté de l'arbitre, le perdant baisse la tête.
  const dedans = (j: number) => (j === 0 ? 'Gauche' : 'Droit'); // le bras tourné vers le milieu, face à la caméra
  const baisses = { ecarteBrasGauche: H.fin.brasBaisse, ecarteBrasDroit: H.fin.brasBaisse }; // les bras le long du corps
  const leve = (cote: string) => ({ [`bras${cote}`]: H.fin.brasLeve, [`ecarteBras${cote}`]: H.fin.brasEcarte });
  const poseDe = (j: 0 | 1): Record<string, number> => (!fin ? GARDE.pieces : j === fin.gagnant ? { ...baisses, ...H.fin.gagnant, ...leve(dedans(j)) } : { ...baisses, ...H.fin.perdant });
  // L'arbitre, au milieu, lève le bras du gagnant (fin du combat seulement).
  const arbitre = new THREE.Group();
  if (fin) { arbitre.position.set(0, 0, H.fin.arbitreRecul); scene.add(arbitre); }
  let fini = false;
  choisir(NOMS_MODELES).forEach((nom, j) => nom && void chargerModeleNomme(nom).then((m) => {
    if (fini) return;
    const boite = new THREE.Box3().setFromObject(m), h = boite.max.y - boite.min.y;
    if (h > 0.01) m.scale.multiplyScalar(HAUTEUR_PERSONNAGE / h);
    m.position.y = -new THREE.Box3().setFromObject(m).min.y;
    m.traverse((x) => { if ((x as THREE.Mesh).isMesh) x.frustumCulled = false; });
    poserPantin(pantinDe(m), poseDe(j as 0 | 1));
    lutteurs[j].g.remove(lutteurs[j].secours);
    lutteurs[j].g.add(m);
    lutteurs[j].charge = true;
  }, () => { /* pas de modèle : la silhouette reste */ }));

  if (fin?.arbitre) void chargerModeleNomme(fin.arbitre).then((m) => {
    if (fini) return;
    const boite = new THREE.Box3().setFromObject(m), h = boite.max.y - boite.min.y;
    if (h > 0.01) m.scale.multiplyScalar(HAUTEUR_PERSONNAGE / h);
    m.position.y = -new THREE.Box3().setFromObject(m).min.y;
    m.traverse((x) => { if ((x as THREE.Mesh).isMesh) x.frustumCulled = false; });
    poserPantin(pantinDe(m), { ...baisses, ...leve(dedans(1 - fin.gagnant)) }); // son bras du côté du gagnant
    arbitre.add(m);
  }, () => { /* pas d'arbitre : les deux lutteurs suffisent */ });

  // La caméra, de face : elle recule juste assez pour que les deux lutteurs tiennent en entier.
  const camera = new THREE.PerspectiveCamera(H.champ, 1, 0.1, 60);
  const cadrer = () => {
    const l = Math.max(1, conteneur.clientWidth), h = Math.max(1, conteneur.clientHeight);
    rendu.setSize(l, h, false);
    camera.aspect = l / h;
    const demiV = THREE.MathUtils.degToRad(H.champ / 2), demiH = Math.atan(Math.tan(demiV) * camera.aspect);
    const haut = HAUTEUR_PERSONNAGE * (fin ? H.fin.margeHaut : H.marge), large = ((fin ? H.fin.ecart : H.ecart) + H.carrure) * H.marge;
    const d = Math.max(haut / 2 / Math.tan(demiV), large / 2 / Math.tan(demiH));
    camera.position.set(0, HAUTEUR_PERSONNAGE / 2, d);
    camera.lookAt(0, HAUTEUR_PERSONNAGE / 2, 0);
    camera.updateProjectionMatrix();
  };
  const taille = new ResizeObserver(cadrer);
  taille.observe(conteneur);
  cadrer();

  const AXE_Y = new THREE.Vector3(0, 1, 0), AXE_X = new THREE.Vector3(1, 0, 0), q = new THREE.Quaternion();
  let image = 0;
  const depart = performance.now();
  const dessiner = () => {
    image = requestAnimationFrame(dessiner);
    const t = (performance.now() - depart) / 1000;
    // Chacun tourné vers l'autre, de trois quarts, avec un léger balancement (l'hologramme « flotte »).
    lutteurs.forEach((L, j) => {
      const sens = j === 0 ? 1 : -1;
      if (fin) {
        // Face à la caméra, à peine tournés vers le milieu ; le gagnant sautille, le perdant reste immobile.
        L.g.rotation.y = sens * H.fin.tourne;
        L.g.position.y = j === fin.gagnant ? Math.abs(Math.sin(t * H.fin.sautVitesse)) * H.fin.saut : 0;
        return;
      }
      L.g.quaternion.setFromAxisAngle(AXE_Y, sens * (H.troisQuarts + Math.sin(t * H.balanceVitesse + j) * H.balance)).multiply(q.setFromAxisAngle(AXE_X, GARDE.penche));
      L.g.position.y = GARDE.haut + Math.sin(t * 1.7 + j * 2) * H.flotte;
    });
    rendu.render(scene, camera);
  };
  dessiner();

  return {
    modeles: () => [lutteurs[0].charge, lutteurs[1].charge],
    arreter: () => {
      fini = true;
      cancelAnimationFrame(image);
      taille.disconnect();
      scene.traverse((x) => {
        const m = x as THREE.Mesh;
        if (!m.isMesh) return;
        m.geometry.dispose();
        for (const mat of Array.isArray(m.material) ? m.material : [m.material]) mat.dispose();
      });
      rendu.dispose();
      rendu.domElement.remove();
    },
  };
}
