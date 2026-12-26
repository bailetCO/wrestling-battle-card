// La scène du Tapis Libre (combats 3D, lot 5 ; Corentin, 17/12/2026). Affichage seulement : le tapis de lutte dans une salle
// d'entraînement, les deux lutteurs qui se déplacent en garde, les prises relevées sur les vidéos, la caméra en hauteur, de trois
// quarts, qui suit les deux, l'arbitre toujours au fond, les éclats sur les lutteurs. Les règles : src/moteur/tapis-libre.ts ; l'écran (score, joystick, boutons) est fait par la page.
// La page appelle `montrer(etat, dt)` à chaque image : la scène pose les corps d'après l'état, en fondu d'un geste à l'autre.
import * as THREE from 'three';
import type { Version } from '../moteur/clip-a-deux';
import { REGLES } from '../moteur/config';
import { TAILLE_M, attaqueDe, autre, capVers, clipPour, elanClip, horlogeScene, montee, tenueDe, type EtatTapis, type Qui, type Scene } from '../moteur/tapis-libre';
import { instantsForts } from '../moteur/impact';
import { lacherEmprunt, tirageEmprunt } from '../moteur/emprunt';
import { arriveeSol, doux, entreeDe, subirElan, viserPrise } from '../moteur/raccords';
import { animateurDe, type Animateur } from './animations';
import { creerCouches, creerSondePieds } from './anim-couches';
import { clipsDesFinitions, creerFinitions } from '../moteur/finitions';
import { clipChoisi, clipsChoisis, type ChoixPrises } from '../moteur/prises-choisies';
import { HAUTEUR_PERSONNAGE } from './modeles';
import { creerContact, type GesteTenu } from './contact-debout';
import { creerFondu } from './fondus';
import { creerGardesPerso } from './gardes-perso';
import { creerVitesseGeste, type EffetVitesse } from './vitesse-geste';
import { poserPriseChoisie } from './prise-montree';
import { creerSolPositions } from './sol-positions';
import { clipSol, clipsEfforts } from '../moteur/sol-positions';
import { bassinDe, creerLutteur, creerPoussiere, dureeDe, enFichier, gardeDans, instantDe, mesuresPrises, poserLutteur, prechargerPrise, rendeur, viderScene, type Lutteur3D, type Posture } from './lutteurs3d';
import type { BilanPrises } from '../moteur/clip-fichier';

const CHOISIES = REGLES.combat3d.prisesChoisies, C = REGLES.combat3d.tapisLibre, POS = C.solPositions, RACCORDS = C.raccords, FIN = REGLES.combatBD.hologramme.fin;
/** Un point à l'écran (pixels, depuis le coin du conteneur). */
export interface PointEcran { x: number; y: number }
export interface TapisLance {
  prets: () => Promise<void>;
  /** Toutes les prises ont fini de se charger (réussies ou en échec), après `prets` (lot F2.2b : la séquence de mesure lancée
   *  par ?mesure les attend). Facultatif, comme `mesures`. */
  toutCharge?: () => Promise<void>;
  /** Montre le combat à cet instant, et dessine. `dt` : les secondes écoulées depuis la dernière image. */
  montrer: (e: EtatTapis, dt: number) => void;
  /** Un éclat sur un lutteur : or (réussi), rouge (raté ou subi), bleu (bloqué). */
  effet: (qui: Qui, ton: string) => void;
  /** L'adversaire à prendre maintenant : un anneau d'or pulse sous lui (`null` : personne). */
  briller: (qui: Qui | null) => void;
  /** Une prise réussie : l'arrêt doré, l'éclaboussure, le coup de projecteur, selon le niveau (1 à 3 ; `niveauEffet` des règles). */
  impact: (qui: Qui, niveau: number) => void;
  /** Là où la prise vient de tomber, à l'écran (pour les effets de la page). */
  lieuImpact: () => PointEcran;
  /** L'arbitre fait signe de lutter. */
  signal: () => void;
  /** La fin : les deux au centre, l'arbitre lève le bras du gagnant, puis chacun joue sa scène (victoire, défaite). */
  finir: (gagnant: Qui, choisie?: string) => void;
  /** La célébration que joue ce lutteur quand il provoque (une des scènes de victoire). */ celebrer?: (qui: Qui, clip: string) => void;
  /** Retour au début (revanche). */ recommencer: () => void;
  /** Au-dessus de la tête de chacun, à l'écran. */ tetes: () => [PointEcran, PointEcran];
  /** Sur le tapis, la direction du haut de l'écran : le joystick se lit dans le sens de la caméra. */ avant: () => { x: number; z: number };
  arreter: () => void;
  /** Le diagnostic de l'administrateur (lot F2.1b, 22/12/2026) : prises, calculs de secours, rendu, toile. Facultatif : les
   *  autres scènes qui suivent cette forme (le Nexus, la maquette, les tests) n'ont pas à le fournir. La page le lit par la
   *  scène, jamais par un module partagé : en ligne, monde.js a sa propre copie des modules. */
  mesures?: () => MesuresScene;
}
/** Ce que la scène 3D sait de ses performances (lot F2.1b). Les compteurs sont CUMULÉS depuis le chargement de la 3D (et
 *  communs au Nexus, au duel…) : la page en garde une valeur de départ et ne retient que la différence pendant les images
 *  qu'elle mesure (relecture du 22/12/2026). */
export interface MesuresScene {
  prises: BilanPrises;
  secours: { attente: number; apresEchec: number; ms: number };
  /** Le temps total passé à envoyer le dessin (r.render, en ms) et le nombre d'images dessinées par cette scène ; le dernier
   *  nombre d'appels et de triangles dessinés. */
  rendu: { ms: number; images: number; appels: number; triangles: number };
  toile: { largeur: number; hauteur: number };
  dpr: number;
  /** WBC-ANIM (en essai) : le temps passé dans l'animation calculée (ms, cumulé) et ses images ; absent quand elle est éteinte. */
  couches?: { ms: number; images: number; pas: number };
}
/** Les célébrations (config : primeTime.lutteur.celebrations) : à la victoire, et au bouton Provocation. */
const CELEBRATIONS = REGLES.primeTime.lutteur.celebrations, VICTOIRES = CELEBRATIONS.map((c) => c.id);
/** L'instant du clip où elle commence ici (une danse longue commence à son temps fort). */
const debutDe = (clip: string): number => CELEBRATIONS.find((c) => c.id === clip)?.debutS ?? 0;
/** De combien il est tourné de côté dans son clip (radians), à retirer pour qu'il regarde devant lui. */
const coteDe = (clip: string): number => THREE.MathUtils.degToRad(CELEBRATIONS.find((c) => c.id === clip)?.tourneDeg ?? 0);
const DEFAITES = ['defaite-genoux', 'defaite-effondre'];
const GARDES = ['garde-base', 'garde-avancer'];
/** Les prises attendues avant d'ouvrir (`prets`) : les gardes, et la garde qui tourne du décor (les deux lutteurs du fond, montrés
 *  à chaque image dès la carte d'accueil). Sans elle, sur un réseau lent, sa pose serait calculée en direct à chaque image (WBC-06). */
const PREMIERES = [...GARDES, 'garde-tourner', 'sol-lever'];
function toile(l: number, h: number, peindre: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const t = document.createElement('canvas'); t.width = l; t.height = h; peindre(t.getContext('2d')!);
  const x = new THREE.CanvasTexture(t); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; return x;
}

/** La salle : le tapis (bleu, zone rouge, cercle d'or au centre), son tour de protection, le parquet, les murs et leurs bannières. */
function creerSalle(scene: THREE.Scene, R: number, m: number) {
  scene.background = new THREE.Color(0x0b1f45); scene.fog = new THREE.Fog(0x0b1f45, 30 * m, 70 * m);
  const ciel = new THREE.HemisphereLight(0xe8f0ff, 0x30405e, 1.55); scene.add(ciel);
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
  const FOND = new THREE.Color(0x0b1f45), NOIR = new THREE.Color(0x01040c);
  return {
    eclairer: (x: number, z: number) => { lampe.position.set(x + 3.5, 9, z + 4.5); lampe.target.position.set(x, 0, z); },
    /** Baisse les lumières de la salle (0 : normales ; 1 : presque éteintes). */
    assombrir: (k: number) => { ciel.intensity = 1.55 * (1 - 0.9 * k); lampe.intensity = 2.4 * (1 - 0.7 * k); (scene.background as THREE.Color).copy(FOND).lerp(NOIR, k); scene.fog!.color.copy(scene.background as THREE.Color); },
  };
}

/** `couches` : l'animation calculée en garde (WBC-ANIM, en essai) ; `sondePieds` : la mesure des appuis. Absents : éteints, la scène est
 *  exactement celle d'avant (c'est la page qui les allume, src/page/anim-option.ts : administrateur seulement). */
export interface OptionsScene {
  joueur?: string; adversaire?: string; calme?: boolean; couches?: boolean; sondePieds?: boolean;
  /** WBC-ANIM, étape 2 (avec `couches`) : la première finition montrée (0 par défaut), pour les films. */ finition?: number;
  /** La sensation de vitesse d'une prise (en essai, éteinte par défaut) : traînée ou étirement (src/monde/vitesse-geste.ts). */ vitesse?: EffetVitesse;
  /** L'entraîneur du bord (D1 : un autre que Cocoach quand c'est lui l'adversaire). */
  coach?: string;
  /** L'animation choisie pour chaque bouton (src/moteur/prises-choisies.ts) : la mienne, et celle de l'adversaire en ligne. Absente : les prises d'origine. */
  prises?: ChoixPrises; prisesAdverses?: ChoixPrises;
}
export function lancerTapisLibre(conteneur: HTMLElement, o: OptionsScene = {}): TapisLance {
  const r = rendeur(), T = HAUTEUR_PERSONNAGE, m = T / TAILLE_M, scene = new THREE.Scene(), R = C.tapis.rayonM * m;
  conteneur.append(r.domElement);
  let fini = false;
  const estFini = () => fini, salle = creerSalle(scene, R, m);
  const lutteurs = [creerLutteur(scene, o.joueur ?? 'aventurier-sport', 0xc8402f, estFini), creerLutteur(scene, o.adversaire ?? 'rival', 0x2f62c8, estFini)];
  // Autour : l'arbitre au bord du tapis, l'entraîneur, et deux lutteurs qui s'entraînent au fond.
  const arbitre = creerLutteur(scene, 'arbitre-club', 0x222222, estFini), coach = creerLutteur(scene, o.coach ?? 'cocoach', 0x555555, estFini);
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

  // WBC-ANIM (en essai, éteinte par défaut) : l'animation calculée en garde (src/monde/anim-couches.ts). Elle relit les deux gardes dans
  // des postures gardées ; si leur fichier manque, par le chemin ordinaire.
  const couches = o.couches ? creerCouches(lutteurs, m, (clip, t, j, pos, cap, dans) => (gardeDans(clip, 'reussie', t, j, pos.x * m, pos.z * m, cap, dans) ? dans : corps(clip, 'reussie', t, j, pos, cap))) : null;
  const sonde = o.sondePieds ? creerSondePieds(lutteurs, m) : null, actifs = [false, false], dureesGardes: [number, number] = [0, 0];

  // Les gardes personnelles et la sensation de vitesse : chacune dans son fichier.
  const gardesPerso = creerGardesPerso([o.joueur ?? 'aventurier-sport', o.adversaire ?? 'rival'], lutteurs, m), vitesse = creerVitesseGeste(scene, lutteurs, m, o.vitesse);
  // Le contact debout : le dernier filtre avant de poser les corps (têtes qui ne se traversent pas, mains sur l'autre).
  const contact = creerContact(lutteurs, m, calme), PERSO = C.contact.perso;
  const perso = (j: Qui, p: Posture | null, clip: string, t: number): Posture | null => (p && gardesPerso ? gardesPerso.appliquer(j, p, clip, t, 1 - PERSO * contact.poids()) : p);

  // Ce que chaque lutteur montre : sa posture voulue et une clé ; quand la clé change, on passe de l'une à l'autre en fondu.
  let heure = 0;
  const gardeT = [0, 1.3], montre: (Posture | null)[] = [null, null], cle = ['', ''], fondus = [creerFondu(m), creerFondu(m)];
  const sol = creerSolPositions(m);
  // Les finitions d'une prise (WBC-ANIM, étape 2, même option) : la scène montrée est celle des règles, avec le clip de la finition.
  const chargees = new Set<string>(), finitions = o.couches ? creerFinitions(o.finition ?? 0, (x) => chargees.has(x)) : null;
  const montree: Pick<Scene, 'action' | 'version' | 'meneur' | 'milieu' | 'cap' | 'de'> = { action: '', version: 'reussie', meneur: 0, milieu: { x: 0, z: 0 }, cap: 0, de: 0 };
  const aMontrer = (s: Scene): typeof montree => {
    if (!finitions) return s;
    montree.action = s.tenue ? s.action : finitions.clip(s); /* partie d'une jambe tenue : le même mouvement continue */ montree.version = s.version; montree.meneur = s.meneur; montree.milieu = s.milieu; montree.cap = s.cap; montree.de = s.de;
    return montree;
  };
  /** Le clip choisi pour cette scène, s'il est chargé ; décidé à la première image de la scène : il ne change plus avant la suivante. */
  let choisie: string | null = null, decidee = false;
  const priseChoisie = (e: EtatTapis): string | null => {
    if (e.phase !== 'scene' || !e.scene) { decidee = false; return null; }
    if (!decidee) { const x = clipChoisi(e.scene.meneur === 0 ? o.prises : o.prisesAdverses, e.mode, e.scene); choisie = x && enFichier(x) ? x : null; decidee = true; }
    return choisie;
  };
  let finDepuis = -1, finAzimut = 0, finCoupe = false, gagnant: Qui = 0, danses = ['', ''];
  // La marche (retour au centre, arbitre) : le mouvement « marche » commun aux modèles à squelette, quand il est là.
  const marcheurs: (Animateur | null)[] = [null, null, null], MARCHE = REGLES.monde.animations.marche;
  [...lutteurs, arbitre].forEach((L, k) => void L.charge.then(() => animateurDe(L.g)).then((a) => { if (!fini) marcheurs[k] = a; }, () => undefined));
  const marcher = (k: number, vitesseMS: number, dt: number) => marcheurs[k]?.jouer({ clip: MARCHE.clip, cadence: Math.min(1.5, Math.max(0.7, vitesseMS / MARCHE.vitesse)) }, dt);
  const bougeait = [false, false], capMarche = [0, 0], placeAvant: ({ x: number; z: number } | null)[] = [null, null];
  const versAngle = (de: number, a: number, k: number) => de + (THREE.MathUtils.euclideanModulo(a - de + Math.PI, 2 * Math.PI) - Math.PI) * k;

  const provocs = [VICTOIRES[0], VICTOIRES[0]];
  /** Accrochés, un matraquage ou un contrôle (style Réflexe) se fait sans lâcher : la garde continue, l'accroche tire. */
  /** La jambe tenue (accrochage du Contrôle jambe, style Réflexe) : il l'attrape, se relève et la garde entre ses jambes ; les deux corps
   *  viennent du même instant du même clip. Il plie un peu sur place, davantage en marchant. La prise qui part de là (Single leg, Impact) finit
   *  de le relever, puis joue sa suite, sans jamais lâcher la jambe. */
  const jambeTenue = (e: EtatTapis): readonly [Posture, Posture] | null => {
    if (e.phase !== 'debout') return null;
    const a = e.accroche, j: Qui | null = a ? a.qui : e.l[0].geste?.tenait !== undefined ? 0 : e.l[1].geste?.tenait !== undefined ? 1 : null; if (j === null) return null;
    const T = a ? C.reflexe.controles[a.par].tenue : tenueDe(e.l[j].geste!.id); if (!T || !enFichier(T.clip)) return null;
    const g = a ? null : e.l[j].geste!, marche = Math.min(1, e.l[j].allure * 1.7), k = g ? Math.min(1, g.age / g.duree) : 0;
    let clip = T.clip, t = 0; const S = g ? T.suites[g.id] : null;
    if (S) { const reste = Math.max(0, T.gardeS - g!.tenait!), x = k * (reste + S.aS); if (x < reste) t = g!.tenait! + x; else { clip = S.clip; t = x - reste; } if (!enFichier(clip)) return null; }
    else { t = montee(T, a!.age); const pose = Math.min(1, Math.max(0, a!.age - T.prendS / T.vite[0] - (T.gardeS - T.prendS) / T.vite[1]) / 0.5); t -= pose * (T.souffle[0] + (T.souffle[1] - T.souffle[0]) * marche) * (0.5 - 0.5 * Math.cos(heure * (2.6 + 5 * marche))); }
    const I = instantDe(clip, 'reussie', t); if (!I) return null;
    const [ba, bd] = I.postures.map(bassinDe), p = e.l[j].pos, q = e.l[autre(j)].pos;
    const deux = duo({ action: clip, version: 'reussie', meneur: j, milieu: { x: (p.x + q.x) / 2, z: (p.z + q.z) / 2 }, cap: Math.atan2(q.x - p.x, q.z - p.z) - Math.atan2(bd.x - ba.x, bd.z - ba.z), de: t }, t);
    // La scène d'une prise est posée sur celui qui la subit : pendant l'élan, les deux y vont peu à peu.
    if (deux && S) { const b = bassinDe(deux[autre(j)]), w = doux(k), dx = (q.x * m - b.x) * w, dz = (q.z * m - b.z) * w; for (const x of deux) { x.pos.x += dx; x.pos.z += dz; } }
    return deux;
  };
  const tenu = (e: EtatTapis, j: Qui): GesteTenu | null => { const id = e.accroche?.qui === j ? e.accroche.par : e.l[j].geste?.id; return !contact.tient() ? null : id === 'snap' || id === 'controle-nuque' ? 'nuque'  : id === 'controle-jambe' && !enFichier(C.reflexe.controles[id].tenue!.clip) ? 'jambe' : null; }; // (la jambe : seulement tant que ses mouvements ne sont pas arrivés)
  const poseGeste = (e: EtatTapis, j: Qui): { p: Posture | null; cle: string; fondu: number } | null => {
    const l = e.l[j], g = l.geste, cap = capVers(e, j); if (!g) return null;
    const part = Math.min(1, g.age / g.duree);
    // L'élan : le début de la prise ; c'est la place donnée par les règles qui avance (l'attaquant fonce), pas le clip.
    // Il tourne et s'approche peu à peu, pour finir là où la scène de la prise commence (src/moteur/raccords.ts).
    // Le Contrôle jambe entre dans les jambes comme la Single leg (Corentin, 25/12/2026 ; avant : une main sur la cuisse, sans lâcher la garde).
    const entree = entreeDe(g.id);
    if (attaqueDe(entree)) {
      const v = viserPrise(e, entree, part), pos = { x: l.pos.x + Math.sin(cap) * v.avance, z: l.pos.z + Math.cos(cap) * v.avance };
      return { p: corps(clipPour(entree, 'reussie'), 'reussie', elanClip(entree) * part, 0, pos, cap + v.tourne), cle: `elan-${g.id}`, fondu: RACCORDS.gardeElanS };
    }
    // La Provocation : sa célébration, depuis le début.
    if (g.id === 'provocation') { const de = debutDe(provocs[j]); return { p: corps(provocs[j], 'reussie', Math.min(de + g.age, dureeDe(provocs[j], 'reussie')), 0, l.pos, cap - coteDe(provocs[j]), de), cle: 'provocation', fondu: 0.18 }; }
    if (g.id === 'feinte') return { p: corps('double-jambe', 'reussie', RACCORDS.feinteS * Math.sin(Math.PI * part), 0, l.pos, cap, 0), cle: 'feinte', fondu: 0.1 };
    if (g.id === 'snap') return { p: corps('poussee-bas', 'reussie', 0.45 * part, 0, l.pos, cap, 0), cle: 'snap', fondu: 0.1 };
    if (g.id === 'tirade') return { p: corps('poussee-bras', 'reussie', 0.5 * part, 0, l.pos, cap, 0), cle: 'tirade', fondu: 0.1 };
    if (g.id === 'post') return { p: corps('poussee-repousser', 'reussie', 0.5 + 1.2 * Math.sin(Math.PI * part), 0, l.pos, cap, 0.5), cle: 'post', fondu: 0.1 };
    // Style Réflexe : il va chercher la nuque (24/12/2026 : on voyait un sprawl à la place).
    if (g.id === 'controle-nuque') return { p: corps('poussee-bas', 'reussie', RACCORDS.nuqueS * doux(part * 1.25), 0, l.pos, cap, 0), cle: 'controle-nuque', fondu: 0.12 };
    // Le sprawl : celui qui jette ses hanches en arrière est l'attaquant du clip « sprawl ».
    return { p: corps('sprawl', 'reussie', 0.5 + 0.95 * Math.sin((Math.PI / 2) * Math.min(1, part * 1.6)), 0, l.pos, cap, 0.5), cle: 'sprawl', fondu: 0.1 };
  };
  const poser = (j: number, p: Posture | null, c: string, fondu: number) => {
    if (!p) return;
    // Une provocation coupée par un geste : ses bras sont levés, ils prennent le temps de redescendre.
    if (cle[j] === 'provocation' && c !== cle[j]) fondu = Math.max(fondu, RACCORDS.provocS);
    // Il lâche une prise bloquée (src/moteur/emprunt.ts) : les bras se desserrent, ils ne sautent pas en garde.
    const lache = c !== cle[j] ? Object.keys(RACCORDS.emprunt).find((id) => cle[j].startsWith(`scene-${id}-bloquee-`)) : undefined; if (lache) fondu = Math.max(fondu, RACCORDS.emprunt[lache].desserreS);
    montre[j] = fondus[j].poser(p, c, fondu, heure); cle[j] = c;
  };

  // La caméra : en hauteur, de trois quarts, toujours du même côté ; elle tourne autour de ce qu'elle regarde.
  const ZONE_MORTE = 0.32, BASE = 0.28, TROIS_QUARTS = 0.28; // le trois-quarts : un peu de biais par rapport à la ligne des deux lutteurs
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

  // Les éclats (Corentin, 17/12) : le corps du lutteur s'illumine un instant et un anneau s'ouvre à ses pieds (pas de rayon de lumière
  // autour de lui : seul son avatar brille). Or : réussi ;
  // rouge : raté ou subi ; bleu : bloqué (le bouclier). Et l'anneau d'or sous l'adversaire à prendre maintenant (« il brille »).
  const TONS: Record<string, number> = { or: 0xffd166, rouge: 0xff4654, bleu: 0x6fb0ff };
  const anneauDe = (couleur: number) => { const a = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.66, 48), new THREE.MeshBasicMaterial({ color: couleur, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); a.rotation.x = -Math.PI / 2; a.position.y = 0.02; a.renderOrder = 2; scene.add(a); return a; };
  const eclats = [0, 1].map(() => ({ anneau: anneauDe(0xffffff), depuis: -9, couleur: 0xffffff, matieres: null as THREE.MeshStandardMaterial[] | null, origines: [] as { c: THREE.Color; i: number }[] }));
  const halo = anneauDe(0xffc23a); halo.geometry.dispose(); halo.geometry = new THREE.RingGeometry(0.56, 0.68, 48); (halo.material as THREE.MeshBasicMaterial).blending = THREE.NormalBlending; let brille: Qui | null = null;
  const ECLAT = C.effets.eclat, ECLAT_S = ECLAT.anneauS;
  const animerEclats = () => {
    eclats.forEach((x, j) => {
      const L = lutteurs[j], age = heure - x.depuis, k = age < ECLAT_S ? 1 - age / ECLAT_S : 0, kc = Math.max(0, 1 - age / ECLAT.corpsS);
      if (!x.matieres && L.pantin) { const vus = new Set<THREE.MeshStandardMaterial>(); L.g.traverse((o) => { const mm = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (mm && (mm as THREE.MeshStandardMaterial).emissive) vus.add(mm); }); x.matieres = [...vus]; x.origines = x.matieres.map((mm) => ({ c: mm.emissive.clone(), i: mm.emissiveIntensity })); }
      x.matieres?.forEach((mm, n) => { if (kc > 0) { mm.emissive.setHex(x.couleur); mm.emissiveIntensity = ECLAT.corpsForce * kc; } else { mm.emissive.copy(x.origines[n].c); mm.emissiveIntensity = x.origines[n].i; } });
      const mat = x.anneau.material as THREE.MeshBasicMaterial; mat.opacity = calme ? 0 : k * 0.9; x.anneau.visible = k > 0;
      if (k > 0 && montre[j]) { const b = bassinDe(montre[j]!), g = doux(age / ECLAT_S); x.anneau.position.set(b.x, 0.02, b.z); x.anneau.scale.setScalar((0.7 + 1.3 * g) * m); }
    });
    const hm = halo.material as THREE.MeshBasicMaterial; halo.visible = brille !== null && !!montre[brille ?? 0];
    if (halo.visible) { const b = bassinDe(montre[brille!]!); halo.position.set(b.x, 0.02, b.z); halo.scale.setScalar((1.05 + (calme ? 0 : 0.12 * Math.sin(heure * 7))) * m); hm.opacity = 0.75; }
  };

  // ---------- Une prise réussie (Corentin, 17/12 : « plus surprenant, plus travaillé ») ----------
  // L'arrêt doré : la salle s'assombrit, une onde d'or s'ouvre sur le tapis. L'éclaboussure : des giclées d'or et de la couleur de
  // celui qui marque jaillissent et retombent en taches. Le coup de projecteur (grosses prises) : un projecteur, de la poussière d'or
  // qui monte, la caméra qui tourne autour de la chute. Les chiffres : REGLES.combat3d.tapisLibre.effets.
  const EF = C.effets, COULEURS = [0xe5394a, 0x3f86ea];
  const coup = { depuis: -99, niveau: 0, qui: 0 as Qui, x: 0, z: 0 };
  const ondes = [0, 1].map((k) => { const a = new THREE.Mesh(new THREE.RingGeometry(k ? 0.9 : 0.72, 1, 64), new THREE.MeshBasicMaterial({ color: k ? 0xfff3c4 : 0xffb82e, transparent: true, opacity: 0, depthWrite: false, blending: k ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false })); a.rotation.x = -Math.PI / 2; a.position.y = 0.03; a.renderOrder = 2; a.visible = false; scene.add(a); return a; });
  const GOUTTES = Math.max(...EF.gouttes), boule = new THREE.SphereGeometry(1, 8, 6), tache = new THREE.CircleGeometry(1, 14);
  const gouttes = Array.from({ length: GOUTTES }, () => { const g = new THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>(boule, new THREE.MeshBasicMaterial({ color: 0xffc23a, transparent: true, opacity: 0, depthWrite: false, fog: false })); g.visible = false; g.renderOrder = 2; scene.add(g); return { g, v: new THREE.Vector3(), pose: -1, taille: 0.05 }; });
  const projecteur = new THREE.SpotLight(0xfff1d0, 0, 0, 0.42, 0.55, 0); projecteur.position.set(0, 7 * m, 0); scene.add(projecteur, projecteur.target);
  const N_OR = 70, orPos = new Float32Array(N_OR * 3), orGeo = new THREE.BufferGeometry(); orGeo.setAttribute('position', new THREE.BufferAttribute(orPos, 3));
  const poudre = new THREE.Points(orGeo, new THREE.PointsMaterial({ color: 0xffd166, size: 0.06 * m, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); poudre.frustumCulled = false; poudre.visible = false; scene.add(poudre);
  /** L'enveloppe d'un effet : il monte vite, tient, puis s'en va (0 à 1). */
  const enveloppe = (age: number, duree: number, monte = 0.06, part = 0.45) => (age < 0 || age > duree ? 0 : age < monte ? age / monte : age > duree - part ? (duree - age) / part : 1);
  const frapper = (qui: Qui, niveau: number) => {
    const n = Math.max(1, Math.min(3, Math.round(niveau))), a = montre[0] ? bassinDe(montre[0]) : null, b = montre[1] ? bassinDe(montre[1]) : null;
    coup.depuis = heure; coup.niveau = n; coup.qui = qui; coup.x = a && b ? (a.x + b.x) / 2 : 0; coup.z = a && b ? (a.z + b.z) / 2 : 0;
    // Les giclées partent en gerbe du point de chute : moitié or, moitié de la couleur de celui qui marque.
    gouttes.forEach((x, i) => {
      if (i >= EF.gouttes[n] || calme) { x.g.visible = false; return; }
      const cap = (i * 2.399) % (Math.PI * 2), elan = (1.6 + ((i * 37) % 17) / 17 * 2.6) * (0.7 + 0.2 * n) * m, haut = (2 + ((i * 53) % 13) / 13 * 2.8) * m;
      x.v.set(Math.sin(cap) * elan, haut, Math.cos(cap) * elan); x.pose = -1; x.taille = (0.035 + ((i * 29) % 11) / 11 * 0.05) * m;
      x.g.geometry = boule; x.g.rotation.set(0, 0, 0); x.g.position.set(coup.x, 0.25 * m, coup.z); x.g.scale.setScalar(x.taille); x.g.visible = true;
      const mat = x.g.material as THREE.MeshBasicMaterial; mat.color.setHex(i % 2 ? COULEURS[qui] : i % 4 ? 0xffc23a : 0xfff3c4); mat.opacity = 1;
    });
    for (let i = 0; i < N_OR; i++) { const cap = i * 2.399, r = (0.3 + ((i * 31) % 19) / 19 * 1.7) * m; orPos.set([coup.x + Math.sin(cap) * r, ((i * 17) % 23) / 23 * 1.6 * m, coup.z + Math.cos(cap) * r], i * 3); }
  };
  const animerCoup = (dt: number) => {
    const n = coup.niveau, age = heure - coup.depuis, sombre = n ? enveloppe(age, EF.sombreS[n]) : 0;
    salle.assombrir(EF.sombre[n] * sombre);
    // L'onde d'or : deux anneaux qui s'ouvrent, le second un peu en retard.
    ondes.forEach((o, k) => { const t = (age - k * 0.07) / 0.55, vu = n > 0 && t > 0 && t < 1 && !calme; o.visible = vu; if (vu) { o.position.set(coup.x, 0.03, coup.z); o.scale.setScalar(0.3 * m + EF.ondeM[n] * m * (1 - (1 - t) ** 3)); (o.material as THREE.MeshBasicMaterial).opacity = (1 - t) * (k ? 0.6 : 0.95); } });
    // Les giclées : en l'air, elles tombent ; au tapis, elles s'écrasent en taches qui sèchent.
    for (const x of gouttes) {
      if (!x.g.visible) continue;
      const mat = x.g.material as THREE.MeshBasicMaterial;
      if (x.pose < 0) {
        x.v.y -= 11 * m * dt; x.g.position.addScaledVector(x.v, dt);
        if (x.g.position.y <= 0.012) { x.pose = heure; x.g.position.y = 0.012 + (x.taille % 0.01); x.g.geometry = tache; x.g.rotation.x = -Math.PI / 2; x.g.scale.set(x.taille * 2.6, x.taille * (1.6 + (x.taille * 97) % 2), 1); x.g.rotation.z = x.taille * 400; }
      } else { const t = (heure - x.pose) / 2.4; mat.opacity = t < 0.5 ? 0.9 : Math.max(0, 0.9 * (1 - (t - 0.5) / 0.5)); if (t >= 1) x.g.visible = false; }
    }
    // Le projecteur : sa lumière sur les lutteurs (pas de faisceau visible : Corentin, 17/12), la poussière d'or qui monte.
    const scene3 = n >= 2 && EF.projecteur[n] ? enveloppe(age, EF.sombreS[n], 0.12, 0.5) : 0;
    projecteur.intensity = 5.5 * scene3; projecteur.position.set(coup.x, 7 * m, coup.z); projecteur.target.position.set(coup.x, 0, coup.z);
    poudre.visible = scene3 > 0 && !calme;
    if (poudre.visible) { for (let i = 0; i < N_OR; i++) orPos[i * 3 + 1] += (0.25 + (i % 5) * 0.08) * m * dt; (orGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true; (poudre.material as THREE.PointsMaterial).opacity = 0.9 * scene3; }
    return scene3;
  };

  // Le fond : l'entraîneur, deux lutteurs qui tournent en garde. Et l'arbitre : toujours sur le tapis, à distance des lutteurs,
  // toujours derrière eux pour la caméra (jamais devant) ; il marche pour suivre le combat, et fait signe de lutter.
  const lieuArbitre = { x: 0.8, z: -2.6 }; let capArbitre = 0, signalDepuis = -9;
  const SIGNAL_S = C.replacement.signalS;
  const decor = (dt: number, milieu: { x: number; z: number }) => {
    if (finDepuis < 0) {
      // Sa place : derrière les deux, de côté, à 3 m ; jamais hors du tapis.
      let bx = milieu.x / m - Math.sin(vue.azimut + 0.7) * 3.1, bz = milieu.z / m - Math.cos(vue.azimut + 0.7) * 3.1;
      const rr = Math.hypot(bx, bz), max = C.tapis.rayonM - 0.5; if (rr > max) { bx *= max / rr; bz *= max / rr; }
      const dx = bx - lieuArbitre.x, dz = bz - lieuArbitre.z, d = Math.hypot(dx, dz), pas = Math.min(d, 2.6 * dt), bouge = d > 0.25 && dt > 0;
      if (collee) { lieuArbitre.x = bx; lieuArbitre.z = bz; } else if (d > 0.05) { lieuArbitre.x += (dx / d) * pas; lieuArbitre.z += (dz / d) * pas; }
      const face = Math.atan2(milieu.x / m - lieuArbitre.x, milieu.z / m - lieuArbitre.z), signe = heure - signalDepuis;
      capArbitre = versAngle(capArbitre, bouge ? Math.atan2(dx, dz) : face, collee ? 1 : 1 - Math.exp(-8 * dt));
      // Le signe de lutter : le bras levé, puis abattu entre les deux.
      const bras: Record<string, number> = signe < SIGNAL_S ? { brasDroit: signe < SIGNAL_S * 0.6 ? 2.9 : 1.35, ecarteBrasDroit: 0.1 } : {};
      poserLutteur(arbitre, droit(lieuArbitre, signe < SIGNAL_S ? face : capArbitre, { ecarteBrasGauche: -0.45, ecarteBrasDroit: -0.45, ...bras }));
      if (bouge && signe >= SIGNAL_S) marcher(2, 2.2, dt); else marcheurs[2]?.arreter();
      // S'il se retrouve du côté de la caméra (elle a tourné vite), on ne le montre pas tant qu'il n'est pas repassé derrière.
      const devant = (lieuArbitre.x - milieu.x / m) * Math.sin(vue.azimut) + (lieuArbitre.z - milieu.z / m) * Math.cos(vue.azimut);
      arbitre.g.visible = devant < 0.6;
    } else marcheurs[2]?.arreter();
    poserLutteur(coach, droit({ x: -C.tapis.rayonM - 2.2, z: -1.5 }, 1.2, { ecarteBrasGauche: -0.5, ecarteBrasDroit: -0.5 }));
    const t = (heure * 0.8) % dureeDe('garde-tourner', 'reussie'), I = instantDe('garde-tourner', 'reussie', t);
    if (I) I.postures.forEach((p, k) => poserLutteur(fond[k], placer(p, I, 0.9, { x: (C.tapis.rayonM + 3.6) * m, z: -(C.tapis.rayonM + 1.2) * m })));
  };

  /** En ligne, chez l'invité, le lissage des places peut rapprocher un instant les deux corps plus que les règles : on les écarte à l'image. */
  const ecarter = (e: EtatTapis): EtatTapis => {
    if (e.phase !== 'debout') return e;
    const a = e.l[0].pos, b = e.l[1].pos, dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), manque = (C.distance.minM - d) / 2; if (manque < 0.005 || d < 1e-3) return e;
    const x = (dx / d) * manque, z = (dz / d) * manque; return { ...e, l: [{ ...e.l[0], pos: { x: a.x - x, z: a.z - z } }, { ...e.l[1], pos: { x: b.x + x, z: b.z + z } }] };
  };
  const image = (etat: EtatTapis, dt: number) => {
    heure += dt; const e = ecarter(enFichier('souleve') ? lacherEmprunt(etat) : etat);
    const a = e.l[0].pos, b = e.l[1].pos, milieu = { x: ((a.x + b.x) / 2) * m, z: ((a.z + b.z) / 2) * m }, ecart = Math.hypot(b.x - a.x, b.z - a.z) * m;
    // Debout, la caméra tourne doucement autour des deux pour les garder côte à côte, un peu de trois quarts (le joystick suit toujours
    // le sens de l'écran). Tant que l'un est devant l'autre, elle monte : celui de devant ne cache pas celui de derrière.
    const cap0 = Math.atan2(b.x - a.x, b.z - a.z), enFile = ecart > 0.05 ? Math.abs(((b.x - a.x) * Math.sin(vue.azimut) + (b.z - a.z) * Math.cos(vue.azimut)) * m) / ecart : 0;
    // Fluidité (18/12/2026) : la caméra ne tourne que si les deux sortent d'une zone de `ZONE_MORTE` radians ; elle ne se balance plus à chaque pas.
    const voulu = deCote(cap0) + TROIS_QUARTS, dAz = THREE.MathUtils.euclideanModulo(voulu - vue.azimut + Math.PI, 2 * Math.PI) - Math.PI;
    let but = { azimut: ecart > 0.3 * m && Math.abs(dAz) > ZONE_MORTE ? voulu - Math.sign(dAz) * ZONE_MORTE : vue.azimut, hauteur: 0.44 + 0.3 * enFile * enFile, loin: (5.5 * m + ecart * 0.9) * large(), x: milieu.x * 0.9, z: milieu.z * 0.9, y: 0.7 * m, zoom: 1 }, force = 0, tChoc = 0;
    const marche = [false, false];
    if (finitions && e.phase !== 'scene') finitions.hors();
    const choix = priseChoisie(e);
    // (Le clip du sol n'est pas encore arrivé : la prise va au bout de sa scène, on ne calcule rien en plus pendant qu'elle se joue.)
    let arrive = finDepuis < 0 && e.phase === 'scene' && e.scene ? arriveeSol(e, choix ?? aMontrer(e.scene).action) : null; if (arrive && !enFichier(clipSol(arrive.corps))) arrive = null;
    if ((e.phase === 'scene' && !arrive) || e.phase === 'fin') sol.hors();
    if (couches) { actifs[0] = actifs[1] = false; dureesGardes[0] = dureeDe(GARDES[0], 'reussie'); dureesGardes[1] = dureeDe(GARDES[1], 'reussie'); }
    if (finDepuis >= 0) {
      // La fin : au centre, face à la caméra ; l'arbitre entre les deux lève le bras du gagnant, puis chacun sa scène.
      const t = heure - finDepuis, face = finAzimut, cote = (j: Qui) => ({ x: (j === 0 ? -1 : 1) * 0.95 * Math.cos(face), z: (j === 0 ? 1 : -1) * 0.95 * Math.sin(face) });
      const bras = (c: string) => ({ [`bras${c}`]: FIN.brasLeve, [`ecarteBras${c}`]: FIN.brasEcarte }), baisses = { ecarteBrasGauche: FIN.brasBaisse, ecarteBrasDroit: FIN.brasBaisse };
      const dedans = (j: Qui) => (j === 0 ? 'Gauche' : 'Droit'); // son bras du côté de l'arbitre
      for (const j of [0, 1] as Qui[]) {
        if (t < 3.4) poser(j, droit(cote(j), face, j === gagnant ? { ...baisses, ...FIN.gagnant, ...(t > 1 ? bras(dedans(j)) : {}) } : { ...baisses, ...(t > 1 ? FIN.perdant : {}) }), t > 1 ? `fin-leve-${j}` : `fin-${j}`, finCoupe && t < 1 ? 0 : 0.6);
        else { const clip = danses[j], d = dureeDe(clip, 'reussie'), de = debutDe(clip), tc = de + t - 3.4; poser(j, corps(clip, 'reussie', tc < d ? tc : d - 0.35 + 0.35 * Math.cos((tc - d) * 1.7), 0, cote(j), face - coteDe(clip), de), `danse-${j}`, 0.5); }
      }
      arbitre.g.visible = t < 4.2;
      poserLutteur(arbitre, droit({ x: -Math.sin(face) * 0.35, z: -Math.cos(face) * 0.35 }, face, t > 1 && t < 3.4 ? { ...baisses, ...bras(dedans(autre(gagnant))) } : baisses));
      but = { azimut: face, hauteur: 0.16, loin: 6.2 * m * large(), x: 0, z: 0, y: 0.95 * m, zoom: 1 };
    } else if (e.phase === 'scene' && e.scene) {
      const s = e.scene, h = horlogeScene(s.action, s.version, s.age, s.de, s.jusqua, s.lent !== false), aVoir = aMontrer(s), auSol = arrive && sol.sol(e, montre, heure, arrive);
      // Une prise bloquée sans scène à elle : on montre la vraie prise, qui ne monte pas (src/moteur/emprunt.ts).
      const tire = tirageEmprunt(s), tirage = tire && enFichier(tire.action) ? tire : null, deux = auSol ? null : choix ? poserPriseChoisie(choix, s, h.tClip, m) : tirage ? duo(tirage, tirage.t) : duo(aVoir, h.tClip), jouee = choix ?? tirage?.action ?? s.action;
      // Il est tombé : ils partent tout de suite vers leur position au sol, sur la lancée de la prise.
      if (auSol) for (const j of [0, 1]) poser(j, auSol[j], 'sol', RACCORDS.arriveeFonduS);
      if (deux) for (const j of [0, 1]) poser(j, deux[j], `scene-${jouee}-${s.version}-${s.meneur}`, s.tenue ? RACCORDS.elanPriseS : choix ? CHOISIES.fonduS : (s.de > 0 || tirage) && ((j === s.meneur && cle[j] === `elan-${jouee}`) || cle[j] === `subit-${clipPour(jouee, 'reussie')}`) ? RACCORDS.elanPriseS : 0.22);
      // La caméra passe de côté, plus près ; pendant le ralenti de la chute, au ras du tapis.
      // La caméra reste large et à sa place pendant une prise ordinaire ; pour une grosse prise (4 points, contre, Grande Prise), elle
      // passe de côté, plus près, et au ras du tapis pendant le ralenti de la chute.
      if (s.lent !== false) but = { azimut: deCote(s.cap), hauteur: h.lent ? 0.1 : 0.3, loin: (h.lent ? 4.6 : 6) * m * large(), x: milieu.x, z: milieu.z, y: (h.lent ? 0.55 : 0.75) * m, zoom: 1 };
      else but = { ...but, loin: Math.min(but.loin, 6.6 * m * large()) };
      const forts = instantsForts(s.action, s.version).filter((x) => x <= h.tClip && x > s.de);
      if (forts.length) { tChoc = forts.at(-1)!; force = Math.max(0, 1 - (h.tClip - tChoc) / 0.6); }
    } else if (e.phase === 'sol' && e.sol) {
      // Au sol : la position tenue ou le passage en cours, et l'attaquant qui vient à sa place (src/monde/sol-positions.ts).
      const deux = sol.sol(e, montre, heure); if (deux) for (const j of [0, 1]) poser(j, deux[j], 'sol', 0);
      but = { azimut: deCote(e.sol.corps && e.sol.corps.mouv?.type !== 'lever' ? e.sol.corps.place.cap : cap0), hauteur: 0.5, loin: 4.5 * m * large(), x: milieu.x, z: milieu.z, y: 0.35 * m, zoom: 1 };
      // Le tombé : la caméra se rapproche tant que l'autre est tenu sur le dos, au ras du tapis (plus haut si elle est derrière celui du dessus).
      if (e.sol.tombe !== undefined) {
        const V = POS.affichage.tombeCamera, dessus = e.l[e.sol.dessus].pos, derriere = (dessus.x - milieu.x / m) * Math.sin(but.azimut) + (dessus.z - milieu.z / m) * Math.cos(but.azimut) > 0;
        but = { ...but, hauteur: V.hauteur[derriere ? 1 : 0], loin: V.loin * m * large(), y: V.y * m };
      }
    } else if ((e.phase === 'replace' && e.replace) || e.phase === 'choix') {
      // Le replacement : ils se relèvent s'il le faut, puis marchent vers leur marque (jamais de saut), et se font face en garde.
      // Folkstyle, le choix de la position : ils se relèvent et attendent debout.
      const R = e.replace ?? { attente: 1 }, leves = sol.replacer(e, montre, heure);
      for (const j of [0, 1] as Qui[]) {
        const l = e.l[j], pa = placeAvant[j], dx = pa ? l.pos.x - pa.x : 0, dz = pa ? l.pos.z - pa.z : 0, bouge = l.allure > 0 && Math.hypot(dx, dz) > 1e-5;
        // Il se relève par étapes, selon son état (sur le dos, à plat ventre, à genoux…).
        const releve = leves ? leves[j] : e.phase === 'choix' ? sol.debout(e, j, montre, heure, C.replacement.leverS) : null;
        if (releve) { capMarche[j] = capVers(e, j); poser(j, releve, 'sol', 0); continue; }
        if (R.attente > 0) { capMarche[j] = capVers(e, j); gardeT[j] = (gardeT[j] + dt) % dureeDe('garde-base', 'reussie'); poser(j, corps('garde-base', 'reussie', gardeT[j], j, l.pos, capMarche[j]), 'leve', 0.8); continue; }
        if (bouge) { capMarche[j] = versAngle(capMarche[j], Math.atan2(dx, dz), 1 - Math.exp(-9 * dt)); marche[j] = true; poser(j, droit(l.pos, capMarche[j], { ecarteBrasGauche: -0.45, ecarteBrasDroit: -0.45 }), 'marche', 0.5); continue; }
        capMarche[j] = versAngle(capMarche[j], capVers(e, j), 1 - Math.exp(-9 * dt));
        gardeT[j] = (gardeT[j] + dt) % dureeDe('garde-base', 'reussie'); poser(j, corps('garde-base', 'reussie', gardeT[j], j, l.pos, capMarche[j]), 'garde-base', 0.4);
      }
      but = { ...but, hauteur: 0.4, loin: (6.4 * m + ecart * 0.7) * large() };
    } else {
      // Debout : chacun en garde là où il est, tourné vers l'autre ; il marche s'il se déplace ; ses gestes par-dessus.
      const tenue = jambeTenue(e);
      for (const j of [0, 1] as Qui[]) {
        if (tenue) { poser(j, tenue[j], 'jambe-tenue', 0.28); continue; }
        const l = e.l[j], g = poseGeste(e, j);
        const releve = sol.debout(e, j, montre, heure);
        if (g && !tenu(e, j)) { poser(j, g.p, g.cle, g.fondu); continue; }
        if (releve) { poser(j, releve, 'sol', 0); continue; }
        // L'autre attaque : il entre dans la prise en même temps que lui (seulement si le fichier de la prise est là).
        const subi = subirElan(e, j, cle[j].startsWith('subit-'));
        if (subi && enFichier(subi.clip)) { poser(j, corps(subi.clip, 'reussie', subi.t, 1, l.pos, capVers(e, j) + subi.tourne), `subit-${subi.clip}`, subi.fondu); continue; }
        const p = couches?.garde(j, e, dt, dureesGardes);
        if (p) { poser(j, perso(j, p, 'garde-couches', heure), 'garde-couches', cle[j].startsWith('garde') ? 0.3 : 0.5); actifs[j] = true; continue; }
        // Il se déplace : la garde qui avance ; en reculant, elle est jouée à l'envers (les pieds reculent) ; sa cadence suit sa vitesse.
        // Un petit seuil d'arrêt différent du seuil de départ : la garde ne clignote pas entre deux clips.
        bougeait[j] = l.allure > (bougeait[j] ? 0.08 : 0.18);
        const clip = GARDES[bougeait[j] ? 1 : 0], long = dureeDe(clip, 'reussie'), sens = bougeait[j] && l.vers < -0.25 * l.allure ? -1 : 1;
        gardeT[j] = THREE.MathUtils.euclideanModulo(gardeT[j] + dt * sens * (bougeait[j] ? 0.55 + l.allure * 1.05 : 1), long);
        poser(j, perso(j, corps(clip, 'reussie', gardeT[j], j, l.pos, capVers(e, j)), clip, gardeT[j]), clip, cle[j].startsWith('garde') ? 0.3 : 0.5);
      }
    }
    if (montre[0] && montre[1]) {
      const debout = e.phase === 'debout' && finDepuis < 0, tires: [GesteTenu | null, GesteTenu | null] = [tenu(e, 0), tenu(e, 1)], libre = (j: Qui) => (!e.l[j].geste || !!tires[j]) && cle[j].startsWith('garde'), vus = contact.appliquer(montre as [Posture, Posture], ecart / m, debout, debout && libre(0) && libre(1), dt, tires);
      for (const j of [0, 1]) poserLutteur(lutteurs[j], vus[j]);
    } else for (const j of [0, 1]) if (montre[j]) poserLutteur(lutteurs[j], montre[j]!);
    if (couches) { couches.apres(0, e, dt, actifs[0]); couches.apres(1, e, dt, actifs[1]); }
    sonde?.(e, dt);
    vitesse?.image(e, dt);
    for (const j of [0, 1]) { placeAvant[j] = { ...e.l[j].pos }; if (marche[j]) marcher(j, C.replacement.vitesseMS, dt); else marcheurs[j]?.arreter(); }
    lutteurs.forEach((l) => { l.g.visible = true; });
    decor(dt, milieu);
    animerEclats();
    // Une grosse prise : la caméra tourne autour de la chute, au ras du tapis, tant que le projecteur est allumé.
    const feu = animerCoup(dt);
    if (feu > 0 && finDepuis < 0 && !calme) { const n = coup.niveau, t = Math.min(1, (heure - coup.depuis) / EF.sombreS[n]); but = { ...but, azimut: but.azimut + THREE.MathUtils.degToRad(EF.tourDeg[n]) * doux(t), hauteur: 0.12, loin: 4.4 * m * large(), y: 0.5 * m }; }
    // La caméra suit doucement debout ; elle ne va vite que pour une grosse prise.
    viser(but, dt, e.phase === 'scene' ? (e.scene?.lent !== false ? 5 : 1.6) : finDepuis >= 0 ? 3.2 : 1.5);
    salle.eclairer(milieu.x, milieu.z);
    poussiere(calme ? 0 : force, tChoc, milieu.x, milieu.z);
    const t0 = performance.now();
    r.render(scene, camera);
    if (dessin.n === 0) performance.mark('wbc:tapis-premier-rendu'); // WBC-11 : repère sans affichage
    dessin.ms += performance.now() - t0; dessin.n++;
  };
  /** Le temps passé à envoyer le dessin (lot F2.1b) : deux lectures d'horloge par image (environ une microseconde, pour
   *  tous les joueurs ; assumé, relecture du 22/12/2026), rien d'autre. */
  const dessin = { ms: 0, n: 0 };

  const charger = [...GARDES, 'garde-tourner', ...Object.keys(C.attaques), ...Object.values(C.solPositions.ventre), 'sol-lever', ...Object.values(C.solPositions.boucles), ...Object.values(C.solPositions.mouvements).map((x) => x.clip), ...clipsEfforts(), 'sprawl', 'poussee-bas', 'poussee-bras', 'poussee-repousser', ...VICTOIRES, ...DEFAITES];
  // Toutes les prises en arrière-plan, après les gardes ; `toutCharge` attend leur fin (réussie ou non : WBC-04).
  let tout: Promise<unknown> = new Promise(() => undefined);
  return {
    prets: () => Promise.all([...lutteurs.map((x) => x.charge), ...PREMIERES.map(prechargerPrise)]).then(() => { tout = Promise.allSettled([...charger.map(prechargerPrise), ...(finitions ? clipsDesFinitions().map((x) => prechargerPrise(x).then((oui) => { if (oui) chargees.add(x); })) : []), ...Object.values(C.reflexe.controles).flatMap((K) => (K.tenue ? [K.tenue.clip, ...Object.values(K.tenue.suites).map((x) => x.clip)] : [])).map(prechargerPrise), ...[o.prises, o.prisesAdverses].flatMap((c) => (c ? clipsChoisis(c) : [])).map(prechargerPrise)]); }),
    toutCharge: () => tout.then(() => undefined),
    montrer: image,
    effet: (qui, ton) => { if (TONS[ton] === undefined) return; const x = eclats[qui]; x.depuis = heure; x.couleur = TONS[ton]; (x.anneau.material as THREE.MeshBasicMaterial).color.setHex(TONS[ton]); },
    briller: (qui) => { brille = qui; },
    impact: frapper,
    lieuImpact: () => { p3.set(coup.x, 0.45 * m, coup.z).project(camera); return { x: ((p3.x + 1) / 2) * conteneur.clientWidth, y: ((1 - p3.y) / 2) * conteneur.clientHeight }; },
    signal: () => { signalDepuis = heure; },
    celebrer: (qui, clip) => { if (VICTOIRES.includes(clip)) provocs[qui] = clip; },
    // Encore au tapis : une coupe franche vers le centre, comme à la télévision (sinon ils y volent couchés).
    finir: (g, choisie) => { for (const x of eclats) x.depuis = -9; gagnant = g; finDepuis = heure; finAzimut = vue.azimut; finCoupe = montre.some((p) => !!p && bassinDe(p).y < POS.affichage.coucheT * T); if (finCoupe) collee = true; brille = null; danses = [0, 1].map((j) => (j === g ? VICTOIRES : DEFAITES)[Math.floor(heure * 7) % (j === g ? VICTOIRES : DEFAITES).length]); if (choisie && VICTOIRES.includes(choisie)) danses[g] = choisie; },
    recommencer: () => { couches?.remettre(); vitesse?.recommencer(); finitions?.recommencer(); sol.hors(); coup.depuis = -99; coup.niveau = 0; for (const x of gouttes) x.g.visible = false; finDepuis = -1; collee = true; vue.azimut = BASE; arbitre.g.visible = true; brille = null; cle[0] = cle[1] = ''; montre[0] = montre[1] = null; for (const f of fondus) f.recommencer(); contact.recommencer(); placeAvant[0] = placeAvant[1] = null; },
    tetes: () => [tete(0), tete(1)],
    avant: () => ({ x: -Math.sin(vue.azimut), z: -Math.cos(vue.azimut) }),
    arreter: () => { fini = true; taille.disconnect(); viderScene(scene); r.domElement.remove(); },
    mesures: () => ({
      ...mesuresPrises(),
      rendu: { ms: dessin.ms, images: dessin.n, appels: r.info.render.calls, triangles: r.info.render.triangles },
      toile: { largeur: r.domElement.width, hauteur: r.domElement.height },
      dpr: r.getPixelRatio(),
      ...(couches ? { couches: couches.mesures() } : {}),
    }),
  };
}
export type { Lutteur3D };
