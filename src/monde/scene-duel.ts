// La scène du Cercle de Poussière (combats 3D, lot 2, étape 1 ; Corentin, 16/12/2026). Affichage seulement : le joueur et son
// adversaire en garde sur la plage, les prises relevées sur les vidéos, la caméra derrière l'épaule du joueur (l'adversaire en
// grand, ses zones sous le doigt), puis de côté pendant la prise. Les règles : src/moteur/duel-eclair.ts ; l'écran (score, zones) est
// fait par la page. D'une scène à l'autre, les corps passent en fondu : ils ne sautent pas.
import * as THREE from 'three';
import { estSolo, type Version } from '../moteur/clip-a-deux';
import { ACTIONS } from '../moteur/clips-releves';
import { REGLES } from '../moteur/config';
import { dureeAvecArrets, horloge, impactA, instantsForts, largeurVue } from '../moteur/impact';
import type { Cible, SceneDuel } from '../moteur/duel-eclair';
import { HAUTEUR_PERSONNAGE } from './modeles';
import { bassinDe, creerLutteur, creerPoussiere, dureeDe, instantDe, poserLutteur, prechargerPrise, rendeur, viderScene, type Posture } from './lutteurs3d';
import { creerPlage } from './plage-duel';
import { creerClub } from './club-duel';

/** Un point d'un lutteur à l'écran (pixels de la page, depuis le coin du conteneur), et la taille d'un mètre à cet endroit. */
export interface PointEcran { x: number; y: number; metre: number }
/** Ce qu'on joue : une scène des règles (duel-eclair.ts) ; `prise` et `lanceur` : celle qui a été lancée, et par qui, si la suite vient d'une autre. */
export interface SceneAJouer extends SceneDuel { prise?: string; lanceur?: 0 | 1 }
export interface DuelLance {
  prets: () => Promise<void>;
  /** Les deux se tiennent en garde (immobiles, ou ils tournent et avancent), jusqu'à la suite. `net` : d'un coup, au bon endroit du
   *  cercle (`terrain` : -1 le joueur au bord, 1 l'adversaire) ; sinon en fondu, là où ils sont. */
  garde: (terrain: number, net?: boolean) => void;
  /** Ils tournent vite l'un autour de l'autre, puis se remettent en garde. */
  tourner: () => void;
  /** L'attaque de `meneur` commence au ralenti et avance jusqu'à la seconde `jusqua` du clip en `duree` secondes ; l'appeler de nouveau
   *  la poursuit. `deFace` : la caméra passe du côté de l'attaquant (le joueur se défend) ; sinon, elle reste derrière l'épaule du
   *  joueur. La suite : `jouer`, qui repart de là. */
  ralentir: (action: string, meneur: 0 | 1, jusqua: number, duree: number, deFace?: boolean) => void;
  /** Joue une scène (ou celle d'un lutteur seul). `impact` : appelée une fois, quand les points tombent ; `depart` : quand elle part
   *  vraiment (son fichier est lu, ou il tarde trop et elle est calculée). `dehors` : celui qui est poussé finit hors du cercle. */
  jouer: (s: SceneAJouer, o?: { impact?: () => void; depart?: () => void; dehors?: boolean }) => Promise<void>;
  /** À combien de mètres les deux sont de la place que veut `terrain` (au-delà d'un pas, mieux vaut couper). */
  loin: (terrain: number) => number;
  /** Au-dessus de la tête du joueur, puis de l'adversaire, à l'écran. */
  tetes: () => [PointEcran, PointEcran];
  /** Les cibles d'un lutteur (0 : le joueur) à l'écran. */
  zones: (qui: 0 | 1) => Record<Cible, PointEcran>;
  /** En garde : la caméra de côté (les deux lutteurs, avant le duel) ou derrière l'épaule du joueur (pour toucher les zones). */
  vue: (v: 'cote' | 'epaule') => void;
  /** Le cercle d'or : 0 effacé, 1 entier ; `alerte` : il rougit quand quelqu'un est au bord (0 à 1). */
  cercle: (trace: number, alerte?: number) => void;
  /** Les pixels cachés en bas de l'écran (une carte posée dessus) : l'image remonte d'autant, en douceur. */
  marge: (bas: number) => void;
  /** Pour les essais : montre l'instant `t` d'une scène, sans la jouer. */
  figer: (action: string, version: Version, t: number, meneur?: 0 | 1) => void;
  groupes: THREE.Object3D[];
  arreter: () => void;
}
const GARDES = ['garde-base', 'garde-tourner', 'garde-base', 'garde-avancer'] as const;
export const estGarde = (action: string) => action.startsWith('garde-');
const doux = (k: number) => { const c = Math.min(1, Math.max(0, k)); return c * c * (3 - 2 * c); };
/** Le temps réel (arrêts sur image et ralentis compris) où un clip atteint la seconde `but`. */
function tempsReel(action: string, version: Version, but: number): number {
  let r = 0; while (horloge(action, version, r).tClip < but - 1e-6 && r < 30) r += 1 / 60;
  return r;
}
/** Quand les points tombent, en temps réel : l'instant écrit (REGLES.combat3d.duel.points), sinon le dernier choc, sinon aux trois quarts. */
export const momentDesPoints = (action: string, version: Version): number =>
  tempsReel(action, version, REGLES.combat3d.duel.points[action]?.[version] ?? instantsForts(action, version).at(-1) ?? dureeDe(action, version) * 0.75);

/** `decor` : la plage de l'Île du Sable, ou le tapis de la Maison du club (Malik, 17/12/2026). */
export function lancerDuel(conteneur: HTMLElement, o: { joueur?: string; adversaire?: string; calme?: boolean; decor?: 'plage' | 'club' } = {}): DuelLance {
  const r = rendeur(), T = HAUTEUR_PERSONNAGE, scene = new THREE.Scene();
  conteneur.append(r.domElement);
  let fini = false;
  // Le cercle est à l'échelle des lutteurs (un corps de 1,75 m dans un cercle de 6 m) : au bord, le pied arrière touche la ligne.
  const rayon = (REGLES.combat3d.styles[REGLES.combat3d.duel.style].cercleM / 2) * (T / 1.75);
  const plage = o.decor === 'club' ? creerClub(scene, rayon, () => fini) : creerPlage(scene, rayon, () => fini);
  const lutteurs = [creerLutteur(scene, o.joueur ?? 'aventurier-beach', 0xc8402f, () => fini), creerLutteur(scene, o.adversaire ?? 'malik', 0x2f62c8, () => fini)];
  const poussiere = creerPoussiere(scene, o.decor === 'club' ? 'tapis' : 'sable', 0.085);
  const calme = o.calme ?? !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  // Au club, un angle plus large : la caméra de côté reste plus près, à l'intérieur de la salle (sinon elle passe derrière un mur).
  const camera = new THREE.PerspectiveCamera(o.decor === 'club' ? 58 : 40, 1, 0.1, 200);
  const cadrer = () => { const l = Math.max(1, conteneur.clientWidth), h = Math.max(1, conteneur.clientHeight); r.setSize(l, h, false); camera.aspect = l / h; camera.updateProjectionMatrix(); };
  const taille = new ResizeObserver(cadrer); taille.observe(conteneur); cadrer();

  // Le repère du duel : chaque scène est écrite autour de son propre milieu, l'attaquant regardant +z ; `cap` et `origine` la posent là
  // où les deux se tiennent. `meneur` : le lutteur qui joue l'attaquant (0 : le joueur).
  type Qui = 0 | 1;
  interface EnCours { action: string; version: Version; meneur: Qui; debut: number; total: number; points: number; boucle: boolean; impact?: (() => void) | null; fin?: () => void;
    /** Au ralenti : la seconde du clip au départ, celle où il s'arrête, et la vitesse. */ lent?: { de: number; jusqua: number; vitesse: number; deFace?: boolean } }
  const AXE_Y = new THREE.Vector3(0, 1, 0), tour = new THREE.Quaternion(), METRES = REGLES.combat3d.duel.terrain.metres;
  let cap = 0; const origine = new THREE.Vector3();
  let scenePrete: EnCours | null = null, fige: number | null = null;
  /** Les postures affichées : le joueur, puis l'adversaire. */
  let courantes: Posture[] = [], avant: Posture[] | null = null, fonduDe = 0, fonduS = 0.3, trace = 0, alerte = 0, rang = 0, collee = true, deCote = false, marge = 0, margeVue = 0;
  // Le temps de la scène : il s'arrête avec l'affichage (page en arrière-plan), comme le chrono du duel.
  let heure = 0, versDehors: { de: THREE.Vector3; u: THREE.Vector3; debut: number } | null = null;
  const enMonde = (p: Posture): Posture => ({ ...p, pos: p.pos.clone().applyQuaternion(tour.setFromAxisAngle(AXE_Y, cap)).add(origine), quat: tour.setFromAxisAngle(AXE_Y, cap).clone().multiply(p.quat) });
  const fondre = (a: Posture, b: Posture, k: number): Posture => {
    const pieces: Record<string, number> = {};
    for (const n of new Set([...Object.keys(a.pieces), ...Object.keys(b.pieces)])) pieces[n] = (a.pieces[n] ?? 0) + ((b.pieces[n] ?? 0) - (a.pieces[n] ?? 0)) * k;
    return { pos: a.pos.clone().lerp(b.pos, k), quat: a.quat.clone().slerp(b.quat, k), pieces, doigts: a.doigts.map((d, i) => [d[0] + (b.doigts[i][0] - d[0]) * k, d[1] + (b.doigts[i][1] - d[1]) * k]) as Posture['doigts'] };
  };
  const milieuDe = () => { const a = bassinDe(courantes[0]), d = bassinDe(courantes[1]); return { x: (a.x + d.x) / 2, z: (a.z + d.z) / 2, face: Math.atan2(d.x - a.x, d.z - a.z) }; };
  /** Le cap d'un corps, même penché : sa ligne d'épaules reste à plat tant qu'il est debout. */
  const lacet = (p: Posture) => { const x = new THREE.Vector3(1, 0, 0).applyQuaternion(p.quat); return Math.atan2(-x.z, x.x); };
  /** Pose le repère pour que la scène, à la seconde `de`, tombe là où les deux sont : même milieu, même axe. `corps` : on s'aligne sur
   *  l'orientation des corps (une prise qui s'enchaîne sur une autre), pas sur la ligne qui les joint. */
  const recaler = (action: string, version: Version, meneur: Qui, de: number, corps = false) => {
    const I = courantes.length === 2 ? instantDe(action, version, de) : null;
    if (!I || I.seul) return;
    const M = milieuDe(), a = bassinDe(I.postures[0]), d = bassinDe(I.postures[1]);
    if (corps) { const e = [0, 1].map((k) => lacet(courantes[meneur === 1 ? 1 - k : k]) - lacet(I.postures[k])); cap = Math.atan2(Math.sin(e[0]) + Math.sin(e[1]), Math.cos(e[0]) + Math.cos(e[1])); }
    else cap = M.face + (meneur === 1 ? Math.PI : 0) - Math.atan2(d.x - a.x, d.z - a.z);
    origine.set(0, 0, 0).sub(new THREE.Vector3(I.x, 0, I.z).applyAxisAngle(AXE_Y, cap)).add(new THREE.Vector3(M.x, 0, M.z));
  };
  const lancer = (x: Partial<EnCours> & { action: string }, fondu: number, de = 0) => {
    const version = x.version ?? 'reussie', deja = de > 0 ? tempsReel(x.action, version, de) : 0;
    versDehors = null; avant = fondu > 0 && courantes.length ? courantes : null; fonduDe = heure; fonduS = fondu; fige = null;
    scenePrete = { meneur: 0, boucle: false, ...x, version, debut: heure - deja, total: dureeAvecArrets(x.action, version, dureeDe(x.action, version)), points: x.impact ? momentDesPoints(x.action, version) : Infinity };
  };
  /** La seconde du clip affichée maintenant. */
  const ici = (s: EnCours): number => (s.lent ? Math.min(s.lent.jusqua, s.lent.de + (heure - s.debut) * s.lent.vitesse) : horloge(s.action, s.version, heure - s.debut).tClip);
  const gardeSuivante = () => { rang = (rang + 1) % GARDES.length; lancer({ action: GARDES[rang], boucle: true }, 0); };
  const enGarde = (fondu: number) => { rang = 0; recaler('garde-base', 'reussie', 0, 0); lancer({ action: 'garde-base', boucle: true }, fondu); };

  const I0 = (s: { action: string }) => s.action.startsWith('victoire-') && !calme && fige === null;
  const visee = new THREE.Vector3(), oeil = new THREE.Vector3(), butOeil = new THREE.Vector3(), butVisee = new THREE.Vector3(), v = new THREE.Vector3(); let glisse = 5, enGardeDepuis = 0;
  const image = (dt: number) => {
    const s = scenePrete;
    if (!s) return;
    let t = fige ?? heure - s.debut;
    if (s.lent) {
      if (s.fin && ici(s) >= s.lent.jusqua - 1e-4) { const f = s.fin; s.fin = undefined; f(); if (scenePrete !== s) return image(dt); }
    } else if (t >= s.total) {
      if (s.boucle) { gardeSuivante(); return image(dt); }
      // Le vainqueur ne se fige pas : ses dernières secondes vont et viennent doucement.
      t = I0(s) ? s.total - 0.35 + 0.35 * Math.cos((t - s.total) * 1.7) : s.total; const f = s.fin; s.fin = undefined; f?.();
      if (scenePrete !== s) return image(dt);
    }
    if (s.impact && t >= s.points) { const f = s.impact; s.impact = null; f(); }
    const eff = s.lent && fige === null ? { tClip: ici(s), zoom: 0, poussiere: 0, secousse: [0, 0] } : impactA(s.action, s.version, t, calme), I = instantDe(s.action, s.version, eff.tClip);
    if (!I) return;
    // Poussés dehors : toute la scène avance vers le bord.
    if (versDehors) { const p = doux((heure - versDehors.debut) / 1.5); origine.copy(versDehors.de).addScaledVector(versDehors.u, p); if (p >= 1) versDehors = null; }
    const k = avant && fige === null ? doux((heure - fonduDe) / fonduS) : 1;
    if (k >= 1) avant = null;
    const monde = I.postures.map(enMonde); if (s.meneur === 1) monde.reverse();
    courantes = monde.map((p, j) => (avant ? fondre(avant[j], p, k) : p));
    courantes.forEach((p, j) => poserLutteur(lutteurs[j], p)); lutteurs.forEach((l, j) => { l.g.visible = !I.seul || j === s.meneur; });
    // La caméra. En garde : derrière le joueur, un peu sur sa gauche, l'adversaire au
    // milieu de l'image. Pendant une prise : de côté, à gauche aussi. Elle ne passe donc jamais de l'autre côté de la ligne des deux.
    const a = bassinDe(courantes[0]), d = bassinDe(courantes[1]), demiV = THREE.MathUtils.degToRad(camera.fov / 2), demiH = Math.atan(Math.tan(demiV) * camera.aspect);
    const milieu = v.set(I.x, 0, I.z).applyQuaternion(tour.setFromAxisAngle(AXE_Y, cap)).add(origine);
    let zoom = 1;
    const defense = !!s.lent?.deFace, garde = estGarde(s.action) || (!!s.lent && s.meneur === 1);
    if (garde && !deCote) {
      const face = Math.atan2(d.x - a.x, d.z - a.z), fx = Math.sin(face), fz = Math.cos(face); // devant : (fx, fz) ; à sa gauche : (fz, -fx)
      // Téléphone debout : le joueur ne cache que le bord droit ; écran large : plus près, les deux se voient en entier.
      const debout = camera.aspect < 0.8, recul = debout ? 4 : 2.6, cote = debout ? 2.15 : 2.2;
      // Quand l'autre attaque, elle passe de son côté, bien sur le flanc (il plonge sur le joueur, il ne doit pas le cacher) : le joueur est
      // presque de face, ses zones à défendre sous le doigt.
      if (defense) { const D = debout ? 6.3 : 4.6, C = debout ? 4.4 : 3.4; butOeil.set(a.x + fx * D + fz * C, 1.75, a.z + fz * D - fx * C); const vers = Math.min(1.15, Math.hypot(d.x - a.x, d.z - a.z) * 0.38); butVisee.set(a.x + fx * vers, 1, a.z + fz * vers); }
      // Il se prépare : de trois quarts, les deux en entier, pour lire son geste et choisir le moment de tourner.
      else if (s.lent && s.meneur === 1) { const R = debout ? 8.2 : 5.6, A = 0.95; butOeil.set(milieu.x + (-fx * Math.cos(A) + fz * Math.sin(A)) * R, 2, milieu.z + (-fz * Math.cos(A) - fx * Math.sin(A)) * R); butVisee.set(milieu.x, debout ? 0.8 : 1, milieu.z); }
      else { butOeil.set(a.x - fx * recul + fz * cote, 1.85, a.z - fz * recul - fx * cote); butVisee.set(d.x - fx * 0.2 - fz * 0.06, debout ? 0.78 : 0.95, d.z - fz * 0.2 + fx * 0.06); }
    } else {
      const S = REGLES.combat3d.clips.solo, [largeur, hauteur] = I.seul ? [S.largeur, S.hauteur] : [5.2, 1.32 * T];
      const loin = Math.max((largeur * largeurVue(s.action, s.version, eff.tClip)) / 2 / Math.tan(demiH), hauteur / 2 / Math.tan(demiV)); zoom = 1 + eff.zoom * (camera.aspect < 0.8 ? 1.2 : 2.5) * (I.seul && marge > 100 ? 0 : 1);
      const flanc = s.meneur === 1 && !I.seul ? -1 : 1; // toujours du même côté des deux, quel que soit celui qui mène
      butOeil.set(0.94 * loin * flanc, 0.95 + 0.2 * loin, 0.34 * loin * flanc).applyQuaternion(tour.setFromAxisAngle(AXE_Y, cap)).add(milieu).setY(0.95 + 0.2 * loin);
      butVisee.copy(milieu).setY(0.46 * T);
    }
    margeVue += (marge - margeVue) * (collee || fige !== null || calme ? 1 : 1 - Math.exp(-6 * dt));
    // Une fois arrivée derrière l'épaule, elle colle aux pas des lutteurs : l'épaule ne vient pas cacher l'adversaire quand ils tournent.
    const suivre = glisse + (garde ? Math.min(16, Math.max(0, heure - enGardeDepuis - 0.7) * 20) : 0), c = collee || fige !== null || calme ? 1 : 1 - Math.exp(-suivre * dt); collee = false;
    // Elle tourne autour de ce qu'elle regarde (angle, distance, hauteur), au lieu de couper tout droit à travers les corps.
    const angle = Math.atan2(oeil.x - visee.x, oeil.z - visee.z), but = Math.atan2(butOeil.x - butVisee.x, butOeil.z - butVisee.z), loinDe = Math.hypot(oeil.x - visee.x, oeil.z - visee.z), loinBut = Math.hypot(butOeil.x - butVisee.x, butOeil.z - butVisee.z);
    const ecart = THREE.MathUtils.euclideanModulo(but - angle + Math.PI, 2 * Math.PI) - Math.PI, A = angle + ecart * c, R = loinDe + (loinBut - loinDe) * c, y = oeil.y + (butOeil.y - oeil.y) * c;
    visee.lerp(butVisee, c); oeil.set(visee.x + Math.sin(A) * R, y, visee.z + Math.cos(A) * R);
    camera.position.copy(visee).lerp(oeil, 1 / zoom); camera.lookAt(visee);
    const px = r.getPixelRatio(); camera.setViewOffset(r.domElement.width, r.domElement.height, eff.secousse[0] * px, (eff.secousse[1] + margeVue / 2) * px, r.domElement.width, r.domElement.height);
    plage.eclairer(milieu.x, milieu.z); plage.degager(camera.position, milieu, [a, d]); plage.animer(trace, calme ? 0 : heure, alerte);
    poussiere(eff.poussiere, eff.tClip, milieu.x, milieu.z);
  };
  let boucle = 0, dernier = performance.now();
  const dessiner = () => { boucle = requestAnimationFrame(dessiner); const m = performance.now(), dt = Math.min(0.1, (m - dernier) / 1000); dernier = m; heure += dt; image(dt); r.render(scene, camera); };

  const ecran = (p: THREE.Vector3): PointEcran => {
    const loin = p.distanceTo(camera.position); p.project(camera);
    return { x: ((p.x + 1) / 2) * conteneur.clientWidth, y: ((1 - p.y) / 2) * conteneur.clientHeight, metre: conteneur.clientHeight / (2 * loin * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) };
  };
  // Les os qui portent les cibles (src/monde/modeles.ts : mêmes noms dans tous les modèles à squelette), et un petit décalage en hauteur.
  // Sans modèle (silhouette), elles sont aux hauteurs d'un corps en garde (`secours`, en tailles).
  const OS: Record<Cible, { os: readonly string[]; haut?: number; secours: number }> = {
    tete: { os: ['Head'], haut: 0.12, secours: 0.85 }, bras: { os: ['RightForeArm'], haut: 0.12, secours: 0.68 }, taille: { os: ['Hips'], haut: -0.06, secours: 0.5 },
    jambes: { os: ['RightShin'], secours: 0.28 }, pression: { os: ['Body', 'Head'], secours: 0.62 }, pivot: { os: ['RightFoot', 'RightShin'], secours: 0.12 },
  };
  const os = [new Map<string, THREE.Object3D>(), new Map<string, THREE.Object3D>()], p3 = new THREE.Vector3(), somme = new THREE.Vector3();
  const osDe = (j: Qui) => { const L = lutteurs[j], m = os[j]; if (!m.size && L.pantin) L.g.traverse((x) => { if ((x as THREE.Bone).isBone && !m.has(x.name)) m.set(x.name, x); }); return m; };
  const cible = (j: Qui, c: { os: readonly string[]; haut?: number; secours: number }): PointEcran => {
    const trouves = c.os.map((n) => osDe(j).get(n)).filter((x): x is THREE.Object3D => !!x);
    if (trouves.length) { somme.set(0, 0, 0); for (const x of trouves) somme.add(x.getWorldPosition(p3)); somme.multiplyScalar(1 / trouves.length); somme.y += c.haut ?? 0; } else somme.copy(lutteurs[j].g.position).setY(c.secours * T);
    return ecran(somme);
  };
  // Quand le joueur se défend, son bras droit est derrière l'attaquant : on montre le gauche.
  const zones = (j: Qui) => Object.fromEntries(Object.entries(OS).map(([z, c]) => [z, cible(j, j === 0 && z === 'bras' ? { ...c, os: ['LeftForeArm'] } : c)])) as Record<Cible, PointEcran>;
  const tetes = () => ([0, 1] as const).map((j) => cible(j, { os: ['Head'], haut: 0.42, secours: 1.05 })) as [PointEcran, PointEcran];
  const loin = (terrain: number) => { if (courantes.length < 2) return Infinity; const M = milieuDe(), c = terrain * METRES; return Math.hypot(M.x - Math.sin(M.face) * c, M.z - Math.cos(M.face) * c); };
  const charger = (action: string) => Promise.race([prechargerPrise(action), new Promise((ok) => setTimeout(ok, 1200))]);

  dessiner();
  return {
    groupes: lutteurs.map((x) => x.g), zones, tetes, loin,
    prets: () => Promise.all([...lutteurs.map((x) => x.charge), ...[...new Set(GARDES)].map(prechargerPrise)]).then(() => undefined),
    garde: (terrain, net) => {
      glisse = 4.5; enGardeDepuis = heure;
      if (net) { cap = 0; origine.set(0, 0, terrain * METRES); collee = true; rang = 0; lancer({ action: 'garde-base', boucle: true }, 0); } else enGarde(0.45);
    },
    tourner: () => {
      if (courantes.length < 2) return;
      recaler('garde-tourner', 'reussie', 0, 0.35);
      lancer({ action: 'garde-tourner', lent: { de: 0.35, jusqua: 1.95, vitesse: 1.7 }, fin: () => enGarde(0.3) }, 0.2);
    },
    ralentir: (action, meneur, jusqua, duree, deFace = false) => {
      const s = scenePrete, suite = s?.lent && s.action === action && s.meneur === meneur, de = suite ? ici(s) : 0;
      if (!suite) recaler(action, 'reussie', meneur, 0);
      glisse = 7;
      if (deFace) { glisse = 8; enGardeDepuis = heure; }
      const vitesse = Math.max(0, jusqua - de) / Math.max(0.1, duree), reste = suite ? avant : null, fd = fonduDe, fs = fonduS;
      lancer({ action, meneur, lent: { de, jusqua, vitesse, deFace } }, suite ? 0 : 0.3);
      if (reste) { avant = reste; fonduDe = fd; fonduS = fs; } // le fondu du départ se termine
    },
    jouer: ({ action, version, meneur, de, prise, lanceur = meneur }, { impact, depart, dehors } = {}) => Promise.all([charger(action), prise && prise !== action ? charger(prise) : null]).then(() => new Promise<void>((ok) => {
      if (fini) return ok();
      depart?.();
      glisse = 5.5;
      // Un lutteur seul (victoire, défaite) : au centre du cercle, d'un coup (la page masque la coupe).
      if (estSolo(action)) { cap = 0; origine.set(0, 0, 0); collee = true; return lancer({ action, version, meneur, impact, fin: ok }, 0); }
      const s = scenePrete;
      // L'attaque a commencé au ralenti, et c'est elle qui continue : elle reprend sa vitesse, sans coupure.
      if (s?.lent && s.action === action && s.meneur === meneur) { const t = ici(s), reste = avant, fd = fonduDe, fs = fonduS; lancer({ action, version, meneur, impact, fin: ok }, 0, Math.max(0.01, t)); if (reste) { avant = reste; fonduDe = fd; fonduS = fs; } if (dehors) sortir(action, version); return; }
      const suite = () => { recaler(action, version, meneur, de, de > 0 && !!prise && prise !== action && meneur === lanceur); lancer({ action, version, meneur, impact, fin: ok }, 0.28, de); if (dehors) sortir(action, version); };
      // La fin vient d'une autre prise filmée : la prise lancée part d'abord, puis la suite s'enchaîne.
      if (prise && prise !== action && de > 0 && !s?.lent) { recaler(prise, 'reussie', lanceur, 0); lancer({ action: prise, meneur: lanceur, lent: { de: 0, jusqua: ACTIONS[prise].branche, vitesse: 1 }, fin: suite }, 0.28); } else suite();
    })),
    vue: (v) => { deCote = v === 'cote'; enGardeDepuis = heure; }, cercle: (t, a = 0) => { trace = t; alerte = a; }, marge: (bas) => { marge = bas; },
    figer: (action, version, t, meneur = 0) => { lancer({ action, version, meneur }, 0); fige = t; image(0); r.render(scene, camera); },
    arreter: () => { fini = true; cancelAnimationFrame(boucle); taille.disconnect(); scenePrete?.fin?.(); viderScene(scene); r.domElement.remove(); },
  };
  /** Celui qui est poussé doit finir dehors : on avance la scène vers le bord, d'un pas au plus. */
  function sortir(action: string, version: Version) {
    const I = instantDe(action, version, dureeDe(action, version))!, d = bassinDe(enMonde(I.postures[1])), a = bassinDe(enMonde(I.postures[0])), u = new THREE.Vector3(d.x - a.x, 0, d.z - a.z).normalize(), manque = plage.rayon + 0.75 - (d.x * u.x + d.z * u.z);
    versDehors = { de: origine.clone(), u: u.multiplyScalar(Math.max(0, Math.min(2.2, manque))), debut: heure };
  }
}
