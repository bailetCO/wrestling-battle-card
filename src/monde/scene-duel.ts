// La scène du Cercle de Poussière (combats 3D, lot 2, étape 1 ; Corentin, 16/12/2026). Affichage seulement : le joueur et son
// adversaire en garde sur la plage, les prises relevées sur les vidéos, la caméra derrière l'épaule du joueur (l'adversaire en
// grand, ses zones sous le doigt), puis de côté pendant la prise. Les règles : src/moteur/duel-eclair.ts ; l'écran (score, zones) est
// fait par la page. D'une scène à l'autre, les corps passent en fondu : ils ne sautent pas.
import * as THREE from 'three';
import { estSolo, type Version } from '../moteur/clip-a-deux';
import { REGLES } from '../moteur/config';
import { dureeAvecArrets, horloge, impactA, instantsForts, largeurVue } from '../moteur/impact';
import type { Zone } from '../moteur/duel-eclair';
import { HAUTEUR_PERSONNAGE } from './modeles';
import { bassinDe, creerLutteur, creerPoussiere, dureeDe, instantDe, poserLutteur, prechargerPrise, rendeur, viderScene, type Posture } from './lutteurs3d';
import { creerPlage } from './plage-duel';

/** Où est une zone de l'adversaire à l'écran (pixels de la page, depuis le coin du conteneur), et la taille d'un mètre à cet endroit. */
export interface PointEcran { x: number; y: number; metre: number }
export interface DuelLance {
  prets: () => Promise<void>;
  /** Les deux se tiennent en garde (immobiles, ou ils tournent et avancent), jusqu'à la prochaine prise. `net` : sans fondu. */
  garde: (net?: boolean) => void;
  /** Joue une prise (ou une scène du joueur seul). `impact` : appelée une fois, quand les points tombent ; `depart` : quand elle part
   *  vraiment (son fichier est lu, ou il tarde trop et elle est calculée). */
  jouer: (action: string, version: Version, impact?: () => void, depart?: () => void) => Promise<void>;
  /** Un des deux est au bord du cercle : mieux vaut les ramener au centre. */
  auBord: () => boolean;
  /** Au-dessus de la tête du joueur, puis de l'adversaire, à l'écran. */
  tetes: () => [PointEcran, PointEcran];
  zones: () => Record<Zone, PointEcran>;
  /** En garde : la caméra de côté (les deux lutteurs, avant le duel) ou derrière l'épaule du joueur (pour toucher les zones). */
  vue: (v: 'cote' | 'epaule') => void;
  /** Le cercle d'or : 0 effacé, 1 entier. */
  cercle: (trace: number) => void;
  /** Les pixels cachés en bas de l'écran (une carte posée dessus) : l'image remonte d'autant, en douceur. */
  marge: (bas: number) => void;
  /** Pour les essais : montre l'instant `t` d'une scène, sans la jouer. `camera` : sans attendre qu'elle glisse. */
  figer: (action: string, version: Version, t: number) => void;
  groupes: THREE.Object3D[];
  arreter: () => void;
}
const GARDES = ['garde-base', 'garde-tourner', 'garde-base', 'garde-avancer'] as const;
export const estGarde = (action: string) => action.startsWith('garde-');
const doux = (k: number) => { const c = Math.min(1, Math.max(0, k)); return c * c * (3 - 2 * c); };
/** Quand les points tombent, en temps réel : l'instant écrit (REGLES.combat3d.duel.points), sinon le dernier choc, sinon aux trois quarts. */
export function momentDesPoints(action: string, version: Version): number {
  const d = dureeDe(action, version), but = REGLES.combat3d.duel.points[action]?.[version] ?? instantsForts(action, version).at(-1) ?? d * 0.75;
  let r = 0; while (horloge(action, version, r).tClip < but - 1e-6 && r < 30) r += 1 / 60;
  return r;
}

export function lancerDuel(conteneur: HTMLElement, o: { joueur?: string; adversaire?: string; calme?: boolean } = {}): DuelLance {
  const r = rendeur(), T = HAUTEUR_PERSONNAGE, scene = new THREE.Scene();
  conteneur.append(r.domElement);
  let fini = false;
  const plage = creerPlage(scene, REGLES.combat3d.styles[REGLES.combat3d.duel.style].cercleM / 2, () => fini);
  const lutteurs = [creerLutteur(scene, o.joueur ?? 'aventurier-beach', 0xc8402f, () => fini), creerLutteur(scene, o.adversaire ?? 'malik', 0x2f62c8, () => fini)];
  const poussiere = creerPoussiere(scene, 'sable', 0.085);
  const calme = o.calme ?? !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
  const cadrer = () => { const l = Math.max(1, conteneur.clientWidth), h = Math.max(1, conteneur.clientHeight); r.setSize(l, h, false); camera.aspect = l / h; camera.updateProjectionMatrix(); };
  const taille = new ResizeObserver(cadrer); taille.observe(conteneur); cadrer();

  // Le repère du duel : chaque scène est écrite autour de son propre milieu ; `cap` et `origine` la posent là où les deux se tiennent.
  const AXE_Y = new THREE.Vector3(0, 1, 0), tour = new THREE.Quaternion();
  let cap = 0; const origine = new THREE.Vector3();
  let scenePrete: { action: string; version: Version; debut: number; total: number; points: number; boucle: boolean; impact?: (() => void) | null; fin?: () => void } | null = null, fige: number | null = null;
  let avant: Posture[] | null = null, fonduDe = 0, fonduS = 0.3, courantes: Posture[] = [], trace = 0, rang = 0, collee = true, deCote = false, marge = 0, margeVue = 0;
  const enMonde = (p: Posture): Posture => ({ ...p, pos: p.pos.clone().applyQuaternion(tour.setFromAxisAngle(AXE_Y, cap)).add(origine), quat: tour.setFromAxisAngle(AXE_Y, cap).clone().multiply(p.quat) });
  const fondre = (a: Posture, b: Posture, k: number): Posture => {
    const pieces: Record<string, number> = {};
    for (const n of new Set([...Object.keys(a.pieces), ...Object.keys(b.pieces)])) pieces[n] = (a.pieces[n] ?? 0) + ((b.pieces[n] ?? 0) - (a.pieces[n] ?? 0)) * k;
    return { pos: a.pos.clone().lerp(b.pos, k), quat: a.quat.clone().slerp(b.quat, k), pieces, doigts: a.doigts.map((d, i) => [d[0] + (b.doigts[i][0] - d[0]) * k, d[1] + (b.doigts[i][1] - d[1]) * k]) as Posture['doigts'] };
  };
  /** Pose le repère sur les deux lutteurs tels qu'ils sont : au milieu d'eux, le joueur face à l'autre. */
  const recaler = () => {
    if (courantes.length < 2) return;
    const a = bassinDe(courantes[0]), d = bassinDe(courantes[1]); cap = Math.atan2(d.x - a.x, d.z - a.z); origine.set((a.x + d.x) / 2, 0, (a.z + d.z) / 2);
  };
  // Le temps de la scène : il s'arrête avec l'affichage (page en arrière-plan), comme le chrono du duel.
  let heure = 0;
  const lancer = (action: string, version: Version, fondu: number, boucle: boolean, impact?: () => void, fin?: () => void) => {
    avant = fondu > 0 && courantes.length ? courantes : null; fonduDe = heure; fonduS = fondu; fige = null;
    scenePrete = { action, version, debut: heure, total: dureeAvecArrets(action, version, dureeDe(action, version)), points: impact ? momentDesPoints(action, version) : Infinity, boucle, impact, fin };
  };
  const gardeSuivante = () => { rang = (rang + 1) % GARDES.length; lancer(GARDES[rang], 'reussie', 0, true); };

  const I0 = (s: { action: string }) => s.action.startsWith('victoire-') && !calme && fige === null;
  const visee = new THREE.Vector3(), oeil = new THREE.Vector3(), butOeil = new THREE.Vector3(), butVisee = new THREE.Vector3(), v = new THREE.Vector3(); let glisse = 5, enGardeDepuis = 0;
  const image = (dt: number) => {
    const s = scenePrete;
    if (!s) return;
    let t = fige ?? heure - s.debut;
    if (t >= s.total) {
      if (s.boucle) { gardeSuivante(); return image(dt); }
      // Le vainqueur ne se fige pas : ses dernières secondes vont et viennent doucement.
      t = I0(s) ? s.total - 0.35 + 0.35 * Math.cos((t - s.total) * 1.7) : s.total; const f = s.fin; s.fin = undefined; f?.();
      if (scenePrete !== s) return image(dt);
    }
    if (s.impact && t >= s.points) { const f = s.impact; s.impact = null; f(); }
    const eff = impactA(s.action, s.version, t, calme), I = instantDe(s.action, s.version, eff.tClip);
    if (!I) return;
    const k = avant && fige === null ? doux((heure - fonduDe) / fonduS) : 1;
    if (k >= 1) avant = null;
    courantes = I.postures.map(enMonde).map((p, j) => (avant ? fondre(avant[j], p, k) : p));
    courantes.forEach((p, j) => poserLutteur(lutteurs[j], p)); lutteurs[1].g.visible = !I.seul;
    // La caméra. En garde : derrière le joueur, un peu sur sa gauche, l'adversaire au
    // milieu de l'image. Pendant une prise : de côté, à gauche aussi. Elle ne passe donc jamais de l'autre côté de la ligne des deux.
    const a = bassinDe(courantes[0]), d = bassinDe(courantes[1]), demiV = THREE.MathUtils.degToRad(camera.fov / 2), demiH = Math.atan(Math.tan(demiV) * camera.aspect);
    const milieu = v.set(I.x, 0, I.z).applyQuaternion(tour.setFromAxisAngle(AXE_Y, cap)).add(origine);
    let zoom = 1;
    if (estGarde(s.action) && !deCote) {
      const face = Math.atan2(d.x - a.x, d.z - a.z), fx = Math.sin(face), fz = Math.cos(face); // devant : (fx, fz) ; à sa gauche : (fz, -fx)
      // Téléphone debout : le joueur ne cache que le bord droit ; écran large : plus près, les deux se voient en entier.
      const debout = camera.aspect < 0.8, recul = debout ? 4 : 2.6, cote = debout ? 1.85 : 1.95;
      butOeil.set(a.x - fx * recul + fz * cote, 1.85, a.z - fz * recul - fx * cote);
      butVisee.set(d.x - fx * 0.2 - fz * 0.06, debout ? 0.78 : 0.95, d.z - fz * 0.2 + fx * 0.06);
    } else {
      const S = REGLES.combat3d.clips.solo, [largeur, hauteur] = I.seul ? [S.largeur, S.hauteur] : [5.2, 1.32 * T];
      const loin = Math.max((largeur * largeurVue(s.action, s.version, eff.tClip)) / 2 / Math.tan(demiH), hauteur / 2 / Math.tan(demiV)); zoom = 1 + eff.zoom * (camera.aspect < 0.8 ? 1.2 : 2.5) * (I.seul && marge > 100 ? 0 : 1);
      butOeil.set(0.94 * loin, 0.95 + 0.2 * loin, 0.34 * loin).applyQuaternion(tour.setFromAxisAngle(AXE_Y, cap)).add(milieu).setY(0.95 + 0.2 * loin);
      butVisee.copy(milieu).setY(0.46 * T);
    }
    margeVue += (marge - margeVue) * (collee || fige !== null || calme ? 1 : 1 - Math.exp(-6 * dt));
    // Une fois arrivée derrière l'épaule, elle colle aux pas des lutteurs : l'épaule ne vient pas cacher l'adversaire quand ils tournent.
    const suivre = glisse + (estGarde(s.action) ? Math.min(16, Math.max(0, heure - enGardeDepuis - 0.7) * 20) : 0), c = collee || fige !== null || calme ? 1 : 1 - Math.exp(-suivre * dt); collee = false;
    // Elle tourne autour de ce qu'elle regarde (angle, distance, hauteur), au lieu de couper tout droit à travers les corps.
    const angle = Math.atan2(oeil.x - visee.x, oeil.z - visee.z), but = Math.atan2(butOeil.x - butVisee.x, butOeil.z - butVisee.z), loinDe = Math.hypot(oeil.x - visee.x, oeil.z - visee.z), loinBut = Math.hypot(butOeil.x - butVisee.x, butOeil.z - butVisee.z);
    const ecart = THREE.MathUtils.euclideanModulo(but - angle + Math.PI, 2 * Math.PI) - Math.PI, A = angle + ecart * c, R = loinDe + (loinBut - loinDe) * c, y = oeil.y + (butOeil.y - oeil.y) * c;
    visee.lerp(butVisee, c); oeil.set(visee.x + Math.sin(A) * R, y, visee.z + Math.cos(A) * R);
    camera.position.copy(visee).lerp(oeil, 1 / zoom); camera.lookAt(visee);
    const px = r.getPixelRatio(); camera.setViewOffset(r.domElement.width, r.domElement.height, eff.secousse[0] * px, (eff.secousse[1] + margeVue / 2) * px, r.domElement.width, r.domElement.height);
    plage.eclairer(milieu.x, milieu.z); plage.degager(camera.position, milieu, [a, d]); plage.animer(trace, calme ? 0 : heure);
    poussiere(eff.poussiere, eff.tClip, milieu.x, milieu.z);
  };
  let boucle = 0, dernier = performance.now();
  const dessiner = () => { boucle = requestAnimationFrame(dessiner); const m = performance.now(), dt = Math.min(0.1, (m - dernier) / 1000); dernier = m; heure += dt; image(dt); r.render(scene, camera); };

  // Les os de l'adversaire qui portent ses zones (src/monde/modeles.ts : mêmes noms dans tous les modèles à squelette).
  const OS: Record<Zone, readonly string[]> = { tete: ['Head'], bras: ['RightForeArm', 'LeftForeArm', 'RightHand', 'LeftHand'], taille: ['Hips', 'Hips', 'Body'], jambes: ['RightShin'] };
  const os = new Map<string, THREE.Object3D>(), p3 = new THREE.Vector3(), somme = new THREE.Vector3();
  const zones = () => {
    const L = lutteurs[1], out = {} as Record<Zone, PointEcran>;
    if (!os.size && L.pantin) L.g.traverse((x) => { if ((x as THREE.Bone).isBone && !os.has(x.name)) os.set(x.name, x); });
    L.g.updateWorldMatrix(true, true);
    // Sans modèle (silhouette), les zones sont aux hauteurs d'un corps en garde.
    const secours: Record<Zone, number> = { tete: 0.85, bras: 0.68, taille: 0.5, jambes: 0.28 };
    for (const z of Object.keys(OS) as Zone[]) {
      const trouves = OS[z].map((n) => os.get(n)).filter((x): x is THREE.Object3D => !!x);
      if (trouves.length) { somme.set(0, 0, 0); for (const x of trouves) somme.add(x.getWorldPosition(p3)); somme.multiplyScalar(1 / trouves.length); if (z === 'tete') somme.y += 0.12; } else somme.copy(L.g.position).setY(secours[z] * T);
      out[z] = ecran(somme);
    }
    return out;
  };
  const ecran = (p: THREE.Vector3): PointEcran => {
    const loin = p.distanceTo(camera.position); p.project(camera);
    return { x: ((p.x + 1) / 2) * conteneur.clientWidth, y: ((1 - p.y) / 2) * conteneur.clientHeight, metre: conteneur.clientHeight / (2 * loin * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) };
  };
  const tetes = () => lutteurs.map((L) => { let t: THREE.Object3D | null = null; L.g.traverse((x) => { if (!t && (x as THREE.Bone).isBone && x.name === 'Head') t = x; }); const p = t ? (t as THREE.Object3D).getWorldPosition(new THREE.Vector3()) : L.g.position.clone().setY(1.3); p.y += 0.42; return ecran(p); }) as [PointEcran, PointEcran];
  const auBord = () => courantes.some((p) => { const b = bassinDe(p); return Math.hypot(b.x, b.z) > plage.rayon - 0.9; });
  dessiner();
  return {
    tetes, auBord,
    groupes: lutteurs.map((l) => l.g), zones,
    prets: () => Promise.all([...lutteurs.map((l) => l.charge), ...[...new Set(GARDES)].map(prechargerPrise)]).then(() => undefined),
    garde: (net) => { glisse = 4.5; enGardeDepuis = heure; rang = 0; if (net) { cap = 0; origine.set(0, 0, 0); collee = true; } else recaler(); lancer('garde-base', 'reussie', net ? 0 : 0.45, true); },
    jouer: (action, version, impact, depart) => Promise.race([prechargerPrise(action), new Promise((ok) => setTimeout(ok, 1200))]).then(() => new Promise<void>((ok) => {
      if (fini) return ok();
      depart?.();
      // La prise part d'où ils sont. Le joueur seul (victoire, défaite) : au centre du cercle, d'un coup (la page masque la coupe).
      glisse = 5.5;
      if (estSolo(action)) { cap = 0; origine.set(0, 0, 0); collee = true; } else recaler();
      lancer(action, version, estSolo(action) ? 0 : 0.28, false, impact, ok);
    })),
    vue: (v) => { deCote = v === 'cote'; enGardeDepuis = heure; }, cercle: (t) => { trace = t; }, marge: (bas) => { marge = bas; },
    figer: (action, version, t) => { lancer(action, version, 0, false); fige = t; image(0); r.render(scene, camera); },
    arreter: () => { fini = true; cancelAnimationFrame(boucle); taille.disconnect(); scenePrete?.fin?.(); viderScene(scene); r.domElement.remove(); },
  };
}
