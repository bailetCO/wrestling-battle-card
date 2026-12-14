// Le ciel vivant du monde ouvert (Corentin, 10/12/2026) : un dégradé de ciel, le soleil ou la lune du côté d'où
// vient la lumière (les ombres partent à l'opposé), des nuages en volumes simples qui dérivent, des étoiles qui
// scintillent la nuit, quelques mouettes qui tournent au loin. Tout est dessiné par le code (aucune image à charger)
// et très léger : environ 1 500 triangles, aucun traitement d'image.
// Règles (où est chaque chose, à quel instant) : src/moteur/ciel-vivant.ts. Chiffres : REGLES.monde.ciel.vivant.
//
// Le monde est dessiné en boule (scene.ts, `courber`) ; le ciel, lui, n'est PAS courbé : ses matières sont marquées
// `userData.courbe` d'avance, `courberTout` les laisse donc tranquilles. À la place, tout le ciel est rangé dans la
// « bande » visible au-dessus de l'horizon de la boule (voir ciel-vivant.ts), et suit la caméra.
// En vue de haut ou dans une salle, on ne voit pas le ciel : il est caché (rien à dessiner).

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { REGLES } from '../moteur/config';
import type { Ciel } from '../moteur/ciel';
import { azimutAstre, bandeCiel, eclatEtoiles, elevationCiel, etoile, horizonGlobe, mouette, mouettesVisibles, nuage, placeAstre, teinteCiel } from '../moteur/ciel-vivant';
import { estMatin } from '../moteur/heure-doree';

export interface CielVivant {
  /** Le moment de la journée a changé : couleurs, astre, étoiles. `horizon` : la couleur du bas du ciel (celle de la brume). */
  regler: (c: Ciel, horizon: THREE.Color) => void;
  /** À chaque image. `visible` : dehors, en caméra de suivi. `recul` : distance à plat entre la caméra et le joueur ; `courbure` : 1 / rayon de la boule (0 : monde plat). */
  animer: (s: number, camera: THREE.PerspectiveCamera, visible: boolean, vers: { x: number; y: number; z: number }, recul: number, courbure: number) => void;
  liberer: () => void;
}

const LOIN = 330; // la distance du fond du ciel (la caméra voit jusqu'à 400)

export function creerCiel(scene: THREE.Scene): CielVivant {
  const V = REGLES.monde.ciel.vivant;
  const groupe = new THREE.Group();
  groupe.visible = false;
  scene.add(groupe);
  const matieres: THREE.Material[] = [], formes: THREE.BufferGeometry[] = [];
  // Une matière du ciel : jamais courbée avec le monde, jamais voilée par la brume. `devant` : un volume plein (astre,
  // nuage), qui cache ce qui est derrière lui dans le ciel ; les autres (fond, halos, étoiles) ne cachent rien.
  const garder = <M extends THREE.Material>(m: M, devant = false): M => { m.userData.courbe = true; (m as unknown as { fog: boolean }).fog = false; m.depthWrite = devant; matieres.push(m); return m; };
  const forme = <G extends THREE.BufferGeometry>(g: G): G => { formes.push(g); return g; };
  const couleur = (t: [number, number, number]) => new THREE.Color().setRGB(t[0], t[1], t[2], THREE.SRGBColorSpace);

  // ---------- Le dégradé : une grande boule vue de l'intérieur, plus claire à l'horizon, avec la lueur de l'astre ----------
  const u = {
    uHorizon: { value: new THREE.Color(0x9fd6f0) }, uZenith: { value: new THREE.Color(0x3f97df) }, uClair: { value: new THREE.Color(0xe6f6ff) },
    uLueur: { value: new THREE.Color(0xffe2b0) }, uAstre: { value: new THREE.Vector3(0, 1, 0) }, uBas: { value: 0 }, uEtendue: { value: 0.4 }, uForce: { value: 0 },
  };
  const voute = new THREE.Mesh(forme(new THREE.SphereGeometry(LOIN + 40, 24, 16)), garder(new THREE.ShaderMaterial({
    uniforms: u, side: THREE.BackSide, depthTest: false,
    vertexShader: 'varying vec3 vDir;\nvoid main() { vDir = normalize( position ); gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }',
    fragmentShader: [
      'uniform vec3 uHorizon; uniform vec3 uZenith; uniform vec3 uClair; uniform vec3 uLueur; uniform vec3 uAstre; uniform float uBas; uniform float uEtendue; uniform float uForce;',
      'varying vec3 vDir;',
      'void main() {',
      '  vec3 d = normalize( vDir );',
      '  float h = ( d.y - uBas ) / uEtendue;', // 0 : sur l'horizon de la boule ; 1 : en haut de la bande
      '  vec3 c = mix( uHorizon, uZenith, smoothstep( 0.0, 1.25, h ) );',
      '  c = mix( c, uClair, 0.55 * exp( -6.0 * max( h, 0.0 ) ) * step( -0.05, h ) );', // la lueur claire, juste au-dessus de l'horizon
      '  c += uLueur * uForce * pow( max( dot( d, uAstre ), 0.0 ), 60.0 );', // le halo autour du soleil ou de la lune
      '  gl_FragColor = vec4( c, 1.0 );',
      '  #include <colorspace_fragment>',
      '}'].join('\n'),
  })));
  voute.renderOrder = -10; voute.frustumCulled = false;
  groupe.add(voute);

  // ---------- Le soleil et la lune : des disques tournés vers la caméra ----------
  const plein = (m: THREE.MeshBasicMaterial) => garder(m, !m.transparent);
  const rond = forme(new THREE.CircleGeometry(1, 20));
  const soleil = new THREE.Group(), lune = new THREE.Group();
  const matSoleil = plein(new THREE.MeshBasicMaterial({ color: 0xfff3c4 }));
  const matHalo = plein(new THREE.MeshBasicMaterial({ color: 0xffe9a8, transparent: true, opacity: 0.13 }));
  // Les rayons : huit pointes autour du disque, qui tournent très lentement.
  const pointes: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 8; i++) {
    const p = new THREE.BufferGeometry();
    p.setAttribute('position', new THREE.Float32BufferAttribute([-0.16, 1.22, 0, 0.16, 1.22, 0, 0, i % 2 ? 1.62 : 1.9, 0], 3));
    p.rotateZ((i / 8) * Math.PI * 2);
    pointes.push(p);
  }
  const rayons = new THREE.Mesh(forme(mergeGeometries(pointes)), matSoleil);
  pointes.forEach((p) => p.dispose());
  const halo = new THREE.Mesh(rond, matHalo);
  halo.scale.setScalar(2.1); halo.position.z = -0.5;
  soleil.add(halo, rayons, new THREE.Mesh(rond, matSoleil));
  const matLune = plein(new THREE.MeshBasicMaterial({ color: 0xeef2ff }));
  const matCratere = plein(new THREE.MeshBasicMaterial({ color: 0xc3cbe6 }));
  const matHaloLune = plein(new THREE.MeshBasicMaterial({ color: 0x9db4ff, transparent: true, opacity: REGLES.monde.ciel.nuit.lune.halo }));
  const haloLune = new THREE.Mesh(rond, matHaloLune);
  haloLune.scale.setScalar(2.2); haloLune.position.z = -0.5;
  lune.add(haloLune, new THREE.Mesh(rond, matLune));
  for (const [x, y, r] of [[-0.3, 0.32, 0.22], [0.36, -0.08, 0.16], [-0.12, -0.42, 0.27], [0.22, 0.5, 0.1]]) {
    const c = new THREE.Mesh(rond, matCratere);
    c.position.set(x, y, 0.3); c.scale.setScalar(r);
    lune.add(c);
  }
  // L'ordre du dessin : le fond, puis l'astre, ses détails, et enfin les nuages qui passent devant.
  [soleil, lune].forEach((g) => g.children.forEach((m, k) => { m.renderOrder = -9 + k * 0.1; }));
  groupe.add(soleil, lune);

  // ---------- Les nuages : quelques boules à facettes soudées, claires dessus, grises dessous ----------
  const matNuage = plein(new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true }));
  const formesNuage = Array.from({ length: V.nuages.formes }, (_, f) => {
    const boules = [[0, 0, 0, 1], [-0.95, -0.12, 0.1, 0.7], [0.9, -0.1, -0.1, 0.78], [0.35 - f * 0.3, 0.42, 0.05, 0.62 + f * 0.06], [-1.6 + f * 0.2, -0.22, 0, 0.42], [1.55, -0.2, 0.1, 0.36 + f * 0.08]].slice(0, 4 + f % 3).map(([x, y, z, r]) => {
      const b = new THREE.IcosahedronGeometry(r, 0);
      b.scale(1, 0.62, 0.8); b.translate(x, y, z);
      return b;
    });
    const g = mergeGeometries(boules);
    boules.forEach((b) => b.dispose());
    // Chaque facette a sa teinte, selon qu'elle regarde le ciel ou le sol : l'allure « taillée » du monde.
    const pos = g.getAttribute('position'), teintes = new Float32Array(pos.count * 3), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i < pos.count; i += 3) {
      a.fromBufferAttribute(pos, i); b.fromBufferAttribute(pos, i + 1); c.fromBufferAttribute(pos, i + 2);
      const haut = b.sub(a).cross(c.sub(a)).normalize().y, t = 0.8 + 0.2 * Math.min(1, Math.max(0, haut * 0.9 + 0.55));
      for (let k = 0; k < 3; k++) teintes.set([t, t, Math.min(1, t + 0.03)], (i + k) * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(teintes, 3));
    return forme(g);
  });
  const nuages = Array.from({ length: V.nuages.nombre }, (_, rang) => {
    const m = new THREE.Mesh(formesNuage[nuage(rang, 0).forme], matNuage);
    m.frustumCulled = false; m.renderOrder = -5;
    groupe.add(m);
    return m;
  });

  // ---------- Les étoiles : des points, par groupes qui scintillent chacun à son tour ----------
  // Posées sur un tour de rond de hauteur 1 : le groupe est ensuite étiré pour remplir la bande de ciel.
  const etoiles = Array.from({ length: V.etoiles.groupes }, (_, g) => {
    const pts: number[] = [];
    for (let rang = 0; rang < V.etoiles.nombre; rang++) { const e = etoile(rang); if (e.groupe === g) pts.push(Math.sin(e.azimut), e.place, Math.cos(e.azimut)); }
    const geo = forme(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    const p = new THREE.Points(geo, garder(new THREE.PointsMaterial({ color: g === 1 ? 0xcfe0ff : 0xffffff, size: g === 0 ? 3 : 2.2, sizeAttenuation: false, transparent: true, opacity: 0 })));
    p.frustumCulled = false;
    groupe.add(p);
    return p;
  });

  // ---------- Les mouettes : deux ailes (deux triangles) qui battent ----------
  const matMouette = plein(new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }));
  const aile = (cote: number) => { const g = forme(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.32, 0, 0, -0.3, cote * 1.5, 0, -0.12], 3)); return g; };
  const ailes = [aile(-1), aile(1)];
  const mouettes = Array.from({ length: V.mouettes.nombre }, () => {
    const corps = new THREE.Group(), g = new THREE.Mesh(ailes[0], matMouette), d = new THREE.Mesh(ailes[1], matMouette);
    corps.add(g, d);
    groupe.add(corps);
    return { corps, g, d };
  });

  let lumiere = 1, hauteurAstre = 60, astre: 'soleil' | 'lune' = 'soleil', force = 1;
  // Le point du ciel à l'azimut `a` et à l'élévation `e`, à la distance `d` de la caméra.
  const versCiel = (cam: THREE.Vector3, a: number, e: number, d: number, vers: THREE.Vector3) => vers.set(cam.x + Math.sin(a) * Math.cos(e) * d, cam.y + Math.sin(e) * d, cam.z + Math.cos(a) * Math.cos(e) * d);

  return {
    regler(c, horizon) {
      lumiere = c.lumiere; hauteurAstre = c.astre === 'soleil' ? c.hauteur : -c.hauteur; astre = c.astre; force = c.force;
      u.uHorizon.value.copy(horizon);
      const matin = estMatin(c.heure); // l'heure dorée du matin, plus pâle et plus rose que celle du soir (audit 1C)
      u.uZenith.value.copy(couleur(teinteCiel('zenith', c.lumiere, c.dore, matin)));
      u.uClair.value.copy(couleur(teinteCiel('clair', c.lumiere, c.dore, matin)));
      matNuage.color.copy(couleur(teinteCiel('nuage', c.lumiere, c.dore, matin)));
      // Le soleil rougit en descendant ; la lueur du ciel prend sa couleur.
      matSoleil.color.setHex(0xfff3c4).lerp(new THREE.Color(0xff8a4a), c.dore * 0.8);
      matHalo.color.copy(matSoleil.color);
      u.uLueur.value.copy(c.astre === 'soleil' ? matSoleil.color : matHaloLune.color);
      u.uForce.value = c.astre === 'soleil' ? 0.28 * c.force : 0.5 * c.force;
      matMouette.color.setScalar(0.45 + 0.55 * c.lumiere);
    },
    animer(s, camera, visible, vers, recul, courbure) {
      groupe.visible = visible;
      if (!visible) return;
      const cam = camera.position, rayon = courbure > 1e-6 ? 1 / courbure : 0;
      const horizon = horizonGlobe(cam.y, recul, rayon), bande = bandeCiel(rayon);
      voute.position.copy(cam);
      u.uBas.value = Math.sin(-horizon); u.uEtendue.value = Math.sin(bande);
      // L'astre : du côté d'où vient la lumière, à sa place dans la bande.
      const a = azimutAstre(vers), e = elevationCiel(placeAstre(hauteurAstre), horizon, bande), taille = Math.tan(V.astre.taille) * LOIN;
      u.uAstre.value.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
      const montre = astre === 'soleil' ? soleil : lune;
      soleil.visible = astre === 'soleil' && force > 0.02; lune.visible = astre === 'lune' && force > 0.02;
      versCiel(cam, a, e, LOIN, montre.position);
      montre.lookAt(cam);
      montre.scale.setScalar(taille * (astre === 'soleil' ? 1 : 0.9));
      rayons.rotation.z = s * 0.05;
      halo.scale.setScalar(2.1 + 0.1 * Math.sin(s * 0.8));
      // Les nuages dérivent.
      nuages.forEach((m, rang) => {
        const n = nuage(rang, s), d = LOIN * 0.72, el = elevationCiel(n.place, horizon, bande);
        versCiel(cam, n.azimut, el, d, m.position);
        m.rotation.y = n.azimut;
        m.scale.setScalar((Math.tan(n.taille / 2) * d) / 1.6);
      });
      // Les étoiles : la bande étirée autour de la caméra.
      const bas = Math.tan(-horizon) * LOIN, haut = Math.tan(-horizon + bande * 1.5) * LOIN;
      etoiles.forEach((p, g) => {
        const eclat = eclatEtoiles(g, s, lumiere);
        p.visible = eclat > 0.01;
        if (!p.visible) return;
        (p.material as THREE.PointsMaterial).opacity = eclat;
        p.position.set(cam.x, cam.y + bas, cam.z);
        p.scale.set(LOIN, haut - bas, LOIN);
      });
      // Les mouettes tournent au loin.
      const jour = mouettesVisibles(lumiere);
      mouettes.forEach((m, rang) => {
        m.corps.visible = jour;
        if (!jour) return;
        const o = mouette(rang, s), d = LOIN * 0.4;
        versCiel(cam, o.azimut, elevationCiel(o.place, horizon, bande), d, m.corps.position);
        // Elle vole le long de son cercle (vu de la caméra) : son nez suit son cap.
        m.corps.rotation.set(0, o.azimut + Math.PI / 2 + (Math.cos(o.cap) > 0 ? 0 : Math.PI), 0);
        m.corps.scale.setScalar(1.9);
        m.g.rotation.z = -o.aile * 0.55; m.d.rotation.z = o.aile * 0.55;
      });
    },
    liberer() {
      scene.remove(groupe);
      formes.forEach((g) => g.dispose());
      matieres.forEach((m) => m.dispose());
    },
  };
}
