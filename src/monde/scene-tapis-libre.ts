// La scène du Tapis Libre (combats 3D, lot 5 ; Corentin, 17/12/2026). Affichage seulement : le tapis de lutte dans une salle
// d'entraînement, les deux lutteurs qui se déplacent en garde, les prises relevées sur les vidéos, la caméra en hauteur, de trois
// quarts, qui suit les deux. Les règles : src/moteur/tapis-libre.ts ; l'écran (score, joystick, boutons) est fait par la page.
// La page appelle `montrer(etat, dt)` à chaque image : la scène pose les corps d'après l'état, en fondu d'un geste à l'autre.
import * as THREE from 'three';
import type { Version } from '../moteur/clip-a-deux';
import { REGLES } from '../moteur/config';
import { TAILLE_M, autre, capVers, elanClip, horlogeScene, type EtatTapis, type Qui, type Scene } from '../moteur/tapis-libre';
import { instantsForts } from '../moteur/impact';
import { HAUTEUR_PERSONNAGE } from './modeles';
import { bassinDe, creerLutteur, creerPoussiere, dureeDe, instantDe, poserLutteur, prechargerPrise, rendeur, viderScene, type Lutteur3D, type Posture } from './lutteurs3d';

const C = REGLES.combat3d.tapisLibre, FIN = REGLES.combatBD.hologramme.fin;
/** Un point à l'écran (pixels, depuis le coin du conteneur). */
export interface PointEcran { x: number; y: number }
export interface TapisLance {
  prets: () => Promise<void>;
  /** Montre le combat à cet instant, et dessine. `dt` : les secondes écoulées depuis la dernière image. */
  montrer: (e: EtatTapis, dt: number) => void;
  /** La fin : les deux au centre, l'arbitre lève le bras du gagnant, puis chacun joue sa scène (victoire, défaite). */
  finir: (gagnant: Qui) => void;
  /** Retour au début (revanche). */ recommencer: () => void;
  /** Au-dessus de la tête de chacun, à l'écran. */ tetes: () => [PointEcran, PointEcran];
  /** Sur le tapis, la direction du haut de l'écran : le joystick se lit dans le sens de la caméra. */ avant: () => { x: number; z: number };
  arreter: () => void;
}
const VICTOIRES = ['victoire-poings', 'victoire-bras', 'victoire-appel'], DEFAITES = ['defaite-genoux', 'defaite-effondre'];
const GARDES = ['garde-base', 'garde-avancer'];
const doux = (k: number) => { const c = Math.min(1, Math.max(0, k)); return c * c * (3 - 2 * c); };
function toile(l: number, h: number, peindre: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const t = document.createElement('canvas'); t.width = l; t.height = h; peindre(t.getContext('2d')!);
  const x = new THREE.CanvasTexture(t); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; return x;
}

/** La salle : le tapis (bleu, zone rouge, cercle d'or au centre), son tour de protection, le parquet, les murs et leurs bannières. */
function creerSalle(scene: THREE.Scene, R: number, m: number) {
  scene.background = new THREE.Color(0x0b1f45); scene.fog = new THREE.Fog(0x0b1f45, 30 * m, 70 * m);
  scene.add(new THREE.HemisphereLight(0xe8f0ff, 0x30405e, 1.55));
  const lampe = new THREE.DirectionalLight(0xfff1d6, 2.4);
  lampe.castShadow = true; lampe.shadow.mapSize.set(1024, 1024); lampe.shadow.bias = -0.0006; lampe.shadow.normalBias = 0.02;
  Object.assign(lampe.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 24 }); scene.add(lampe, lampe.target);
  const plat = (g: THREE.BufferGeometry, mat: THREE.Material, y: number) => { const p = new THREE.Mesh(g, mat); p.rotation.x = -Math.PI / 2; p.position.y = y; p.receiveShadow = true; scene.add(p); return p; };
  const mat = (couleur: number, rugueux = 0.85) => new THREE.MeshStandardMaterial({ color: couleur, roughness: rugueux });
  // Le parquet de la salle, puis le tapis posé dessus.
  const bois = toile(256, 256, (g) => { g.fillStyle = '#8c6a44'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? 'rgba(255,225,170,.10)' : 'rgba(60,35,10,.12)'; g.fillRect(0, i * 32, 256, 31); g.fillStyle = 'rgba(40,22,6,.35)'; g.fillRect(0, i * 32 + 31, 256, 1); g.fillRect((i * 97) % 256, i * 32, 1, 32); } });
  bois.wrapS = bois.wrapT = THREE.RepeatWrapping; bois.repeat.set(14, 14);
  plat(new THREE.PlaneGeometry(60 * m, 60 * m), new THREE.MeshStandardMaterial({ map: bois, roughness: 0.7 }), -0.06);
  const cote = (R + 1.6 * m) * 2, socle = new THREE.Mesh(new THREE.BoxGeometry(cote, 0.06, cote), mat(0x123a7c)); socle.position.y = -0.03; socle.receiveShadow = true; scene.add(socle);
  plat(new THREE.PlaneGeometry(cote, cote), mat(0x123a7c), 0.001);
  plat(new THREE.CircleGeometry(R, 72), mat(0xc8303f), 0.003); // la zone rouge (passivité)…
  plat(new THREE.CircleGeometry(R - C.tapis.zoneRougeM * m, 72), mat(0x2467c4), 0.005); // … autour de la surface de lutte
  plat(new THREE.RingGeometry(C.tapis.centreM * m - 0.05, C.tapis.centreM * m + 0.05, 48), new THREE.MeshStandardMaterial({ color: 0xf6d27a, roughness: 0.4, metalness: 0.5 }), 0.007); // le cercle d'or du centre
  plat(new THREE.RingGeometry(R - 0.04, R + 0.04, 72), new THREE.MeshStandardMaterial({ color: 0xf6d27a, roughness: 0.4, metalness: 0.5 }), 0.007);
  // Les murs : émail nuit, une frise d'or, et la bannière du studio au fond.
  const D = 15 * m, H = 7 * m, mur = mat(0x153a78, 1);
  for (const [x, z, a] of [[0, -D, 0], [-D, 0, Math.PI / 2], [D, 0, -Math.PI / 2], [0, D, Math.PI]] as const) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(2 * D, H), mur); p.position.set(x, H / 2 - 0.06, z); p.rotation.y = a; scene.add(p);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(2 * D, 0.22 * m), new THREE.MeshBasicMaterial({ color: 0xe8b64c })); f.position.set(x, 1.15 * m, z); f.rotation.y = a; f.translateZ(0.02); scene.add(f);
  }
  const banniere = toile(1024, 256, (g) => {
    const d = g.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, '#1d4f96'); d.addColorStop(0.5, '#113772'); d.addColorStop(1, '#0a2250'); g.fillStyle = d; g.fillRect(0, 0, 1024, 256);
    g.strokeStyle = '#f6d27a'; g.lineWidth = 10; g.strokeRect(10, 10, 1004, 236);
    g.fillStyle = '#f6d27a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 92px "Roboto Condensed", system-ui, sans-serif'; g.fillText('WRESTLING BATTLE CARD', 512, 104, 940);
    g.fillStyle = '#ffffff'; g.font = '700 44px "Roboto Condensed", system-ui, sans-serif'; g.fillText('SALLE D’ENTRAÎNEMENT · TAPIS LIBRE', 512, 192, 900);
  });
  for (const cote of [-1, 1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(11 * m, 2.75 * m), new THREE.MeshBasicMaterial({ map: banniere })); b.position.set(0, 4 * m, cote * (D - 0.05)); b.rotation.y = cote === 1 ? Math.PI : 0; scene.add(b); }
  // Des fanions or et émail, de chaque côté de la bannière.
  for (let i = 0; i < 12; i++) {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.75 * m, 1.3 * m), new THREE.MeshBasicMaterial({ color: [0xe8b64c, 0x2467c4, 0xc8303f, 0xffffff][i % 4] }));
    f.position.set((i < 6 ? -1 : 1) * (6.6 + (i % 6) * 1.2) * m, 4.3 * m, -D + 0.05); scene.add(f);
    const g = f.clone(); g.position.z = D - 0.05; g.rotation.y = Math.PI; scene.add(g);
  }
  // Des bancs et un râtelier de tapis roulés, pour habiller le fond.
  for (const x of [-9, 9]) { const banc = new THREE.Mesh(new THREE.BoxGeometry(4 * m, 0.45 * m, 0.5 * m), mat(0x6b4a2a)); banc.position.set(x * m, 0.2 * m, -D + 1.2 * m); banc.castShadow = true; scene.add(banc); }
  for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.35 * m, 0.35 * m, 2.2 * m, 14), mat([0x2467c4, 0xc8303f, 0xe8b64c, 0x2467c4][i])); r.rotation.z = Math.PI / 2; r.position.set(-D + 1.6 * m, (0.35 + (i >> 1) * 0.7) * m, (-4 + (i % 2) * 0.75) * m); r.rotation.y = Math.PI / 2; scene.add(r); }
  return { eclairer: (x: number, z: number) => { lampe.position.set(x + 3.5, 9, z + 4.5); lampe.target.position.set(x, 0, z); } };
}

export function lancerTapisLibre(conteneur: HTMLElement, o: { joueur?: string; adversaire?: string; calme?: boolean } = {}): TapisLance {
  const r = rendeur(), T = HAUTEUR_PERSONNAGE, m = T / TAILLE_M, scene = new THREE.Scene(), R = C.tapis.rayonM * m;
  conteneur.append(r.domElement);
  let fini = false;
  const estFini = () => fini, salle = creerSalle(scene, R, m);
  const lutteurs = [creerLutteur(scene, o.joueur ?? 'aventurier-sport', 0xc8402f, estFini), creerLutteur(scene, o.adversaire ?? 'rival', 0x2f62c8, estFini)];
  // Autour : l'arbitre au bord du tapis, l'entraîneur, et deux lutteurs qui s'entraînent au fond.
  const arbitre = creerLutteur(scene, 'arbitre-club', 0x222222, estFini), coach = creerLutteur(scene, 'cocoach', 0x555555, estFini);
  const fond = [creerLutteur(scene, 'mannequin-bleu', 0x2f62c8, estFini), creerLutteur(scene, 'mannequin-rouge', 0xc8402f, estFini)];
  const poussiere = creerPoussiere(scene, 'tapis', 0.07);
  const calme = o.calme ?? !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 200);
  const cadrer = () => { const l = Math.max(1, conteneur.clientWidth), h = Math.max(1, conteneur.clientHeight); r.setSize(l, h, false); camera.aspect = l / h; camera.updateProjectionMatrix(); };
  const taille = new ResizeObserver(cadrer); taille.observe(conteneur); cadrer();

  const AXE_Y = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), v = new THREE.Vector3();
  /** Une posture d'un clip (repère du clip) tournée de `angle` autour de `pivot`, puis posée en `vers` (mètres de la scène). */
  const placer = (p: Posture, pivot: { x: number; z: number }, angle: number, vers: { x: number; z: number }): Posture => {
    q.setFromAxisAngle(AXE_Y, angle);
    return { ...p, pos: new THREE.Vector3(p.pos.x - pivot.x, p.pos.y, p.pos.z - pivot.z).applyQuaternion(q).add(v.set(vers.x, 0, vers.z)), quat: q.clone().multiply(p.quat) };
  };
  const fondre = (a: Posture, b: Posture, k: number): Posture => {
    const pieces: Record<string, number> = {};
    for (const n of new Set([...Object.keys(a.pieces), ...Object.keys(b.pieces)])) pieces[n] = (a.pieces[n] ?? 0) + ((b.pieces[n] ?? 0) - (a.pieces[n] ?? 0)) * k;
    return { pos: a.pos.clone().lerp(b.pos, k), quat: a.quat.clone().slerp(b.quat, k), pieces, doigts: a.doigts.map((d, i) => [d[0] + (b.doigts[i][0] - d[0]) * k, d[1] + (b.doigts[i][1] - d[1]) * k]) as Posture['doigts'] };
  };
  /** Le corps `k` (0 : l'attaquant du clip) à la seconde `t`, posé là où se tient un lutteur : son bassin du départ du clip (`ancre`)
   *  vient sur `pos`, et il regarde vers `cap`. Sans ancre : son bassin à cet instant (il reste sur place). */
  const corps = (action: string, version: Version, t: number, k: 0 | 1, pos: { x: number; z: number }, cap: number, ancre: number | null = null): Posture | null => {
    const I = instantDe(action, version, t); if (!I) return null;
    const A = ancre === null ? I : instantDe(action, version, ancre) ?? I, pivot = bassinDe(A.postures[A.seul ? 0 : k]);
    return placer(I.postures[I.seul ? 0 : k], pivot, cap - (k === 1 && !I.seul ? Math.PI : 0), { x: pos.x * m, z: pos.z * m });
  };
  /** Les deux corps d'une scène, posés entre les deux lutteurs (mêmes repères que les règles : `placesScene`). Rend [lutteur 0, lutteur 1]. */
  const duo = (s: Pick<Scene, 'action' | 'version' | 'meneur' | 'milieu' | 'cap' | 'de'>, tClip: number): [Posture, Posture] | null => {
    const I = instantDe(s.action, s.version, tClip), D = instantDe(s.action, s.version, s.de); if (!I || !D) return null;
    const deux = I.postures.map((p) => placer(p, D, s.cap, { x: s.milieu.x * m, z: s.milieu.z * m })) as [Posture, Posture];
    return s.meneur === 0 ? deux : [deux[1], deux[0]];
  };
  const droit = (pos: { x: number; z: number }, cap: number, pieces: Record<string, number> = {}): Posture => ({ pos: new THREE.Vector3(pos.x * m, 0, pos.z * m), quat: new THREE.Quaternion().setFromAxisAngle(AXE_Y, cap), pieces, doigts: [[0, 0], [0, 0]] });

  // Ce que chaque lutteur montre : sa posture voulue et une clé ; quand la clé change, on passe de l'une à l'autre en fondu.
  let heure = 0;
  const gardeT = [0, 1.3], montre: (Posture | null)[] = [null, null], avant: (Posture | null)[] = [null, null], cle = ['', ''], fonduDe = [0, 0], fonduS = [0.3, 0.3];
  /** La dernière scène jouée (les corps y restent pendant le travail au sol). */
  let derniere: { s: Scene; t: number } | null = null;
  let finDepuis = -1, finAzimut = 0, gagnant: Qui = 0, danses = ['', ''];
  const poseGeste = (e: EtatTapis, j: Qui): { p: Posture | null; cle: string; fondu: number } | null => {
    const l = e.l[j], g = l.geste, cap = capVers(e, j); if (!g) return null;
    const part = Math.min(1, g.age / g.duree);
    if (C.attaques[g.id]) return { p: corps(g.id, 'reussie', elanClip(g.id) * doux(part), 0, l.pos, cap, 0), cle: `elan-${g.id}`, fondu: 0.12 };
    if (g.id === 'feinte') return { p: corps('double-jambe', 'reussie', 0.55 * Math.sin(Math.PI * part), 0, l.pos, cap, 0), cle: 'feinte', fondu: 0.1 };
    if (g.id === 'snap') return { p: corps('poussee-bas', 'reussie', 0.45 * part, 0, l.pos, cap, 0), cle: 'snap', fondu: 0.1 };
    if (g.id === 'post') return { p: corps('poussee-repousser', 'reussie', 0.5 + 1.2 * Math.sin(Math.PI * part) , 0, l.pos, cap, 0.5), cle: 'post', fondu: 0.1 };
    // Le sprawl : celui qui jette ses hanches en arrière est l'attaquant du clip « sprawl ».
    return { p: corps('sprawl', 'reussie', 0.5 + 0.95 * Math.sin((Math.PI / 2) * Math.min(1, part * 1.6)), 0, l.pos, cap, 0.5), cle: 'sprawl', fondu: 0.1 };
  };
  const poser = (j: number, p: Posture | null, c: string, fondu: number) => {
    if (!p) return;
    if (c !== cle[j]) { cle[j] = c; avant[j] = montre[j]; fonduDe[j] = heure; fonduS[j] = fondu; }
    const k = avant[j] && fonduS[j] > 0 ? doux((heure - fonduDe[j]) / fonduS[j]) : 1;
    if (k >= 1) avant[j] = null;
    montre[j] = avant[j] ? fondre(avant[j]!, p, k) : p;
    poserLutteur(lutteurs[j], montre[j]!);
  };

  // La caméra : en hauteur, de trois quarts, toujours du même côté ; elle tourne autour de ce qu'elle regarde.
  const BASE = 0.28, TROIS_QUARTS = 0.28; // le trois-quarts : un peu de biais par rapport à la ligne des deux lutteurs
  const vue = { azimut: BASE, hauteur: 0.44, loin: 9 * m, x: 0, z: 0, y: 0.8 * m, zoom: 1 }; let collee = true;
  const viser = (but: typeof vue, dt: number, vite = 4) => {
    const c = collee || calme ? 1 : 1 - Math.exp(-vite * dt); collee = false;
    const ecart = THREE.MathUtils.euclideanModulo(but.azimut - vue.azimut + Math.PI, 2 * Math.PI) - Math.PI;
    vue.azimut += ecart * c; vue.hauteur += (but.hauteur - vue.hauteur) * c; vue.loin += (but.loin - vue.loin) * c; vue.x += (but.x - vue.x) * c; vue.z += (but.z - vue.z) * c; vue.y += (but.y - vue.y) * c;
    const h = Math.cos(vue.hauteur) * vue.loin;
    camera.position.set(vue.x + Math.sin(vue.azimut) * h, vue.y + Math.sin(vue.hauteur) * vue.loin, vue.z + Math.cos(vue.azimut) * h); camera.lookAt(vue.x, vue.y, vue.z);
  };
  /** L'azimut de côté (perpendiculaire à la ligne des deux), du côté où la caméra est déjà : elle tourne autour d'eux, elle ne passe
   *  jamais de l'autre côté. */
  const deCote = (cap: number) => { const a = cap + Math.PI / 2, e = THREE.MathUtils.euclideanModulo(a - vue.azimut + Math.PI, 2 * Math.PI) - Math.PI; return Math.abs(e) <= Math.PI / 2 ? a : a + Math.PI; };
  const large = () => (camera.aspect < 1 ? 1.75 : 1); // téléphone debout : on recule pour garder les deux à l'image

  const os = [new Map<string, THREE.Object3D>(), new Map<string, THREE.Object3D>()], p3 = new THREE.Vector3();
  const tete = (j: Qui): PointEcran => {
    const L = lutteurs[j], t = os[j];
    if (!t.size && L.pantin) L.g.traverse((x) => { if ((x as THREE.Bone).isBone && !t.has(x.name)) t.set(x.name, x); });
    const h = t.get('Head');
    if (h) { h.getWorldPosition(p3); p3.y += 0.34 * m; } else p3.copy(L.g.position).setY(1.1 * T);
    p3.project(camera);
    return { x: ((p3.x + 1) / 2) * conteneur.clientWidth, y: ((1 - p3.y) / 2) * conteneur.clientHeight };
  };

  // Le fond : l'arbitre et l'entraîneur debout, deux lutteurs qui tournent en garde.
  // L'arbitre suit le combat de près, toujours derrière les lutteurs (du côté opposé à la caméra) : il ne cache rien.
  const lieuArbitre = { x: 0, z: -2.6 };
  const decor = (dt: number, milieu: { x: number; z: number }) => {
    if (finDepuis < 0) {
      const bx = milieu.x / m - Math.sin(vue.azimut + 0.5) * 2.5, bz = milieu.z / m - Math.cos(vue.azimut + 0.5) * 2.5, c = collee ? 1 : 1 - Math.exp(-1.6 * dt);
      lieuArbitre.x += (bx - lieuArbitre.x) * c; lieuArbitre.z += (bz - lieuArbitre.z) * c;
      poserLutteur(arbitre, droit(lieuArbitre, Math.atan2(milieu.x / m - lieuArbitre.x, milieu.z / m - lieuArbitre.z), { ecarteBrasGauche: -0.45, ecarteBrasDroit: -0.45, buste: 0.12 }));
    }
    poserLutteur(coach, droit({ x: -C.tapis.rayonM - 2.2, z: -1.5 }, 1.2, { ecarteBrasGauche: -0.5, ecarteBrasDroit: -0.5 }));
    const t = (heure * 0.8) % dureeDe('garde-tourner', 'reussie'), I = instantDe('garde-tourner', 'reussie', t);
    if (I) I.postures.forEach((p, k) => poserLutteur(fond[k], placer(p, I, 0.9, { x: (C.tapis.rayonM + 3.6) * m, z: -(C.tapis.rayonM + 1.2) * m })));
  };

  const image = (e: EtatTapis, dt: number) => {
    heure += dt;
    const a = e.l[0].pos, b = e.l[1].pos, milieu = { x: ((a.x + b.x) / 2) * m, z: ((a.z + b.z) / 2) * m }, ecart = Math.hypot(b.x - a.x, b.z - a.z) * m;
    // Debout, la caméra tourne doucement autour des deux pour les garder côte à côte, un peu de trois quarts (le joystick suit toujours
    // le sens de l'écran). Tant que l'un est devant l'autre, elle monte : celui de devant ne cache pas celui de derrière.
    const cap0 = Math.atan2(b.x - a.x, b.z - a.z), enFile = ecart > 0.05 ? Math.abs(((b.x - a.x) * Math.sin(vue.azimut) + (b.z - a.z) * Math.cos(vue.azimut)) * m) / ecart : 0;
    let but = { azimut: ecart > 0.3 * m ? deCote(cap0) + TROIS_QUARTS : vue.azimut, hauteur: 0.44 + 0.3 * enFile * enFile, loin: (5.5 * m + ecart * 0.9) * large(), x: milieu.x * 0.9, z: milieu.z * 0.9, y: 0.7 * m, zoom: 1 }, force = 0, tChoc = 0;
    if (finDepuis >= 0) {
      // La fin : au centre, face à la caméra de base ; l'arbitre entre les deux lève le bras du gagnant, puis chacun sa scène.
      const t = heure - finDepuis, face = finAzimut, cote = (j: Qui) => ({ x: (j === 0 ? -1 : 1) * 0.95 * Math.cos(face), z: (j === 0 ? 1 : -1) * 0.95 * Math.sin(face) });
      const bras = (c: string) => ({ [`bras${c}`]: FIN.brasLeve, [`ecarteBras${c}`]: FIN.brasEcarte }), baisses = { ecarteBrasGauche: FIN.brasBaisse, ecarteBrasDroit: FIN.brasBaisse };
      const dedans = (j: Qui) => (j === 0 ? 'Gauche' : 'Droit'); // son bras du côté de l'arbitre
      for (const j of [0, 1] as Qui[]) {
        if (t < 3.4) poser(j, droit(cote(j), face, j === gagnant ? { ...baisses, ...FIN.gagnant, ...(t > 1 ? bras(dedans(j)) : {}) } : { ...baisses, ...(t > 1 ? FIN.perdant : {}) }), t > 1 ? `fin-leve-${j}` : `fin-${j}`, 0.6);
        else { const clip = danses[j], d = dureeDe(clip, 'reussie'), tc = t - 3.4; poser(j, corps(clip, 'reussie', tc < d ? tc : d - 0.35 + 0.35 * Math.cos((tc - d) * 1.7), 0, cote(j), face, 0), `danse-${j}`, 0.5); }
      }
      arbitre.g.visible = t < 4.2;
      poserLutteur(arbitre, droit({ x: -Math.sin(face) * 0.35, z: -Math.cos(face) * 0.35 }, face, t > 1 && t < 3.4 ? { ...baisses, ...bras(dedans(autre(gagnant))) } : baisses));
      but = { azimut: face, hauteur: 0.16, loin: 6.2 * m * large(), x: 0, z: 0, y: 0.95 * m, zoom: 1 };
    } else if (e.phase === 'scene' && e.scene) {
      const s = e.scene, h = horlogeScene(s.action, s.version, s.age, s.de, s.jusqua), deux = duo(s, h.tClip);
      derniere = { s, t: h.tClip };
      if (deux) for (const j of [0, 1]) poser(j, deux[j], `scene-${s.action}-${s.version}-${s.meneur}`, 0.22);
      // La caméra passe de côté, plus près ; pendant le ralenti de la chute, au ras du tapis.
      but = { azimut: deCote(s.cap), hauteur: h.lent ? 0.1 : 0.3, loin: (h.lent ? 4.6 : 6) * m * large(), x: milieu.x, z: milieu.z, y: (h.lent ? 0.55 : 0.75) * m, zoom: 1 };
      const forts = instantsForts(s.action, s.version).filter((x) => x <= h.tClip && x > s.de);
      if (forts.length) { tChoc = forts.at(-1)!; force = Math.max(0, 1 - (h.tClip - tChoc) / 0.6); }
    } else if (e.phase === 'sol' && e.sol && derniere) {
      // Au sol : les corps restent où la prise les a laissés ; un retournement les fait rouler ensemble.
      const deux = duo(derniere.s, derniere.t), s = e.sol;
      if (deux) {
        const tour = s.roule > 0 ? doux(1 - s.roule / C.sol.rouleS) * Math.PI * 2 : 0, dessous = deux[autre(s.dessus)], pivot = bassinDe(dessous);
        const axe = new THREE.Vector3(0, 1, 0).applyQuaternion(dessous.quat).setY(0); if (axe.lengthSq() < 0.01) axe.set(1, 0, 0); axe.normalize();
        const rot = new THREE.Quaternion().setFromAxisAngle(axe, tour), monte = 0.42 * m * Math.sin(tour / 2) ** 2;
        for (const j of [0, 1]) {
          const p = deux[j], pos = p.pos.clone().sub(pivot).applyQuaternion(rot).add(pivot); pos.y += monte;
          // Celui qui tente quelque chose se soulève un peu : on voit qui agit.
          const effort = s.geste?.qui === j ? 0.07 * m * Math.sin(Math.PI * Math.min(1, s.geste.age / s.geste.duree)) : 0; pos.y += effort;
          poser(j, { ...p, pos, quat: rot.clone().multiply(p.quat) }, 'sol', 0.2);
        }
      }
      but = { azimut: deCote(derniere.s.cap), hauteur: 0.34, loin: 5.4 * m * large(), x: milieu.x, z: milieu.z, y: 0.4 * m, zoom: 1 };
    } else {
      // Debout : chacun en garde là où il est, tourné vers l'autre ; il marche s'il se déplace ; ses gestes par-dessus.
      for (const j of [0, 1] as Qui[]) {
        const l = e.l[j], g = poseGeste(e, j);
        if (g) { poser(j, g.p, g.cle, g.fondu); continue; }
        const clip = GARDES[l.allure > 0.15 ? 1 : 0]; gardeT[j] = (gardeT[j] + dt * (l.allure > 0.15 ? 0.7 + l.allure * 0.9 : 1)) % dureeDe(clip, 'reussie');
        poser(j, corps(clip, 'reussie', gardeT[j], j, l.pos, capVers(e, j)), clip, cle[j].startsWith('garde') ? 0.25 : 0.45);
      }
    }
    lutteurs.forEach((l) => { l.g.visible = true; });
    decor(dt, milieu);
    viser(but, dt, e.phase === 'scene' ? 5 : finDepuis >= 0 ? 3.2 : 2.2);
    salle.eclairer(milieu.x, milieu.z);
    poussiere(calme ? 0 : force, tChoc, milieu.x, milieu.z);
    r.render(scene, camera);
  };

  const charger = [...GARDES, 'garde-tourner', ...Object.keys(C.attaques), 'sprawl', 'poussee-bas', 'poussee-repousser', ...VICTOIRES, ...DEFAITES];
  return {
    prets: () => Promise.all([...lutteurs.map((x) => x.charge), ...GARDES.map(prechargerPrise)]).then(() => { for (const c of charger) void prechargerPrise(c); }),
    montrer: image,
    finir: (g) => { gagnant = g; finDepuis = heure; finAzimut = vue.azimut; danses = [0, 1].map((j) => (j === g ? VICTOIRES : DEFAITES)[Math.floor(heure * 7) % (j === g ? VICTOIRES : DEFAITES).length]); },
    recommencer: () => { finDepuis = -1; derniere = null; collee = true; vue.azimut = BASE; arbitre.g.visible = true; cle[0] = cle[1] = ''; avant[0] = avant[1] = null; },
    tetes: () => [tete(0), tete(1)],
    avant: () => ({ x: -Math.sin(vue.azimut), z: -Math.cos(vue.azimut) }),
    arreter: () => { fini = true; taille.disconnect(); viderScene(scene); r.domElement.remove(); },
  };
}
export type { Lutteur3D };
