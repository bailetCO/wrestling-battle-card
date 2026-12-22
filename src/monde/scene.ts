// Monde ouvert : l'affichage en 3D avec Three.js.
// Étape 1 : un personnage simple (capsule bleue) qui marche quand on glisse le doigt, une caméra qui le suit.
// Étape 2 : l'Île principale en volumes simples (src/monde/ile-principale.ts), collisions, noms, bulle d'interaction.
// Étape 3b : des lieux (src/monde/lieux.ts). « Entrer » téléporte dans la salle du bâtiment ; dedans, des meubles et
// des personnages : « Utiliser » ouvre un écran actuel du jeu, « Parler » ouvre une boîte de dialogue, « Sortir » ramène
// devant la porte. Refonte, étape A : « Utiliser » et « Parler » ne dessinent plus rien ici, ils préviennent la page
// (options.ouvrir), qui ouvre la fenêtre d'interaction et fige le personnage (figer). La logique est dans src/moteur/monde.ts (testée) ; les chiffres dans REGLES.monde.
// Dans le jeu, ce fichier est construit à part (monde.js) : un joueur qui n'ouvre pas le monde ne le télécharge pas.

import * as THREE from 'three';
export { lancerHologramme } from './hologramme'; // l'hologramme en pied du combat BD : publié dans le même fichier (monde.js)
export { lancerClip } from './scene-clip'; // Mon lutteur, étape 5 : « Essayer » une célébration (un lutteur seul, clip de victoire)
export { lancerApercuLutteur } from './apercu-lutteur'; // l'aperçu 3D de Mon lutteur (étape 3), dans le même fichier (monde.js)
export { lancerTapis } from './tapis'; // le tapis du combat au chrono : publié dans le même fichier (monde.js)
export { lancerDuel } from './scene-duel'; // le duel éclair, le Cercle de Poussière : publié dans le même fichier (monde.js)
export { prechargerPrise } from './lutteurs3d';
export { lancerTapisLibre } from './scene-tapis-libre'; // le Tapis Libre (lot 5) : publié dans le même fichier (monde.js)
import { actionSolide, releveSolide, rendreSolide, type MemoireSolide } from '../moteur/corps-solides';
import { aUnModele, chargerModele, chargerModeleNomme, grefferTete, HAUTEUR_PERSONNAGE, MODELE_JOUEUR, modelesLus, NOMS_MODELES, pantinDe, poserPantin, type Pantin } from './modeles';
import { balancement, estObjetModele, hauteurModele } from '../moteur/modeles-monde';
import { animateurDe, type Animateur } from './animations';
import { appuiSous, appuyerSauter, auSol, avancerSaut, bloquants, boutonSauter, enLAir, surfaces, type Surface, type Vertical } from '../moteur/saut';
import { boutonToit, ecrase, immeubleDevant, immeubleSous, pointAuPied, pointSurToit, poseEcrase } from '../moteur/toits';
import { aDeLEau, bordEnMer, cameraEnPirogue, lacProche, lacsDuLieu, peutDebarquer, peutDebarquerLac, peutEmbarquer, poseSurRive, rayonEnPirogue, tenirDansLac, tenirEnMer, type LacPirogue } from '../moteur/pirogue';
import { avancerVol, bordEnLAir, boutonVol, garderAltitude, ouvrirParachute, videSous, redescendre, toitNewYork, type BoutonVol } from '../moteur/parachute';
import { gestesSuivants, mouvementDeplacement, mouvementPersonnage, sansGeste, type EtatGestes } from '../moteur/animations-monde';
import { avanceesAction, cadrageAction, cibleAction, departReleve, dureeAction, phaseAction, poseAction } from '../moteur/action-monde';
import { enchaineAuSol, etapesReleve, finReleve, instantPhrase, instantReleve, placeDebout, planReleve, positionsA, type EtapeReleve, type PlanReleve, type PoseReleve } from '../moteur/releve';
import { POSES_RELEVE } from './poses-releve';
import { instantSemblant } from '../moteur/suite-action';
import { poseSemblant } from './poses-semblant';
import { animerStyle, oterStyle, poserStyle, silhouetter } from './style';
import { styleDessine, LACET_NORD, cameraDuLieu, chuteGlobe, doigtCamera, gesteSurCarte, cameraDegagee, lacetSuivant, leveeSuivante, placeCameraSuivi, rayonEnHauteur, rayonGlobe, reglagesMondeDefaut, retourFini, tangageSuivant, tournerCamera, type ReglagesMonde } from '../moteur/camera-suivi';
import { REGLES } from '../moteur/config';
import { avancerPnj, avancerTour, circuitDe, departPnj, departTour, souffle, zonePnj, type EtatPnj, type EtatTour, type ZonePnj } from '../moteur/pnj';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { cielDe, NOMS_CRENEAUX, type Creneau } from '../moteur/ciel';
import { creerCiel } from './ciel';
import { creerNuit } from './nuit';
import { aUneSilhouette, chargerSilhouette } from './silhouettes';
import { creerGuidage } from './guidage';
import { cibleGuidage, eclatColonne, pointGuidage, tracesGuidage } from '../moteur/guidage-monde';
import { cadrageSalle } from '../moteur/cadrage-salle';
import { forceDome, forceLune, forceNuit, lumieresDe } from '../moteur/nuit';
import { azimutAstre, teinteCiel } from '../moteur/ciel-vivant';
import { brumeDe, estMatin } from '../moteur/heure-doree';
import { bancsDePoissons, bulle as bulleDeMer, longueursCote, niveauPlage, poissonDuBanc, refletSoleil, sourcesDeBulles, vague, type Banc } from '../moteur/mer';
import { dentelle, frangeEcume } from './eau';
import { dessinerObjetsLutte } from './objets-lutte';
import { decalerContour, hauteurMarche, hauteurSol, limitePlage, plateforme, rayonTerrain, resterSurTerrain, sentiersDuTerrain, type Terrain } from '../moteur/relief';
import { PLACE } from './ile-principale';
import { etiquettePnj, etiquettesSerreesPnj, glisserSousBoutons, largeurPnj, opacitePnj, appuiBascule, avancerSurIle, batimentProche, gesteCourse, motAction, dansUnBatiment, ecarterIcones, bordDe, collisionner, nouveauPersonnage, ouvreFenetre, placeCamera, rapprocher, rapprocherZoom, zoomVoulu, decalageVue, decorDuLieu, type Decor, verbeDe, type Batiment, type Lieu, type Personnage, cibleAlerte, etiquetteSousBoutons, largeurEtiquette, type ZoneBoutons } from '../moteur/monde';
import { creerHasard } from '../moteur/hasard';
import { etiquettePont, verbePont } from '../moteur/destination-pont';
import { arriverZone, avancerZone, jaugeZone, zoneMontree, zoneVide } from '../moteur/entree-zone';
import { COULEURS } from './ile-principale';
import { LIEUX } from './lieux';
import { solidesDe } from './deco';
import { hauteurVue, objetsToitsVille, solidesVille, vueDegagee } from '../moteur/ville';
import { couleursVehicule, peutRouler, reglerRoulant, vehiculeActuel, vehiculeRoulant } from '../moteur/trottinette';
import { origineApres, sortieVers } from '../moteur/position';
import { dessinerVille } from './ville3d';
import { dessinerSalle, fondSalle } from './meubles';
import { dessinerNexus } from './nexus3d';
import { hauteurNexus, pasNexus } from '../moteur/nexus';
import { dessinerBouche } from './metro3d';
import { arbreDe, balisesDePiste, decorDe, pieceDuSol, rocherDe, zoneDecor } from '../moteur/decors-monde';
import { NOMS_DECORS, chargerDecor, chargerPiece, piecesDecor } from './decors3d';
import { estStation, stationsMetro } from '../moteur/metro';
import { dessinerPiste, estDeLaPiste } from './piste';
import { dessinerSol } from './sol3d';
import { affinerTriangles } from '../moteur/maillage';
import { aDesDetails, detailsDuSol, zoneSol } from '../moteur/sol-monde';

export interface EtatMonde { lieu: string; x: number; z: number; angle?: number; depuis?: string }
// placer : met le personnage à un endroit du lieu actuel (essais). etat : où il est (pour y revenir plus tard).
// figer : une section est ouverte par-dessus le monde, le personnage ne bouge plus et la bulle se cache.
// alertes : les éléments du lieu où quelque chose attend le joueur (signe animé sur leur nom).
export interface MondeLance { arreter: () => void; placer: (x: number, z: number) => void; etat: () => EtatMonde; figer: (oui: boolean) => void; tourner: (autour: number, incline?: number, pres?: number | null) => void; ouvrir: (id: string) => Promise<{ x: number; y: number } | null>; refermer: () => void; nommer: (id: string, nom: string) => void; voyager: (lieu: string, objet: string) => void; feter: () => void; fleche: (oui: boolean) => void; guider: (id: string | null) => void; guide: () => string | null; alertes: (ids: string[]) => void; signes: (s: Record<string, 'principale' | 'secondaire' | 'rendre'>) => void; cacher: (ids: string[]) => void; heure: (date: Date | null) => void; /** La trottinette (src/moteur/trottinette.ts) : on monte ou on descend ; rend vrai si le joueur roule. */ rouler: (oui: boolean) => boolean; /** Le bouton COURIR : allumé, le moindre glissement fait courir (turbo sur la trottinette). */ courir: (oui: boolean) => void; /** Sauter et grimper (essais) : la hauteur du joueur et son état (src/moteur/saut.ts). */ saut: () => Vertical; /** Le parachute (src/moteur/parachute.ts) : le joueur l'a-t-il, et les deux couleurs de sa toile. */ parachute: (oui: boolean, couleurs?: readonly [string, string] | null) => void; /** L'ascenseur du toit de New York : pose le joueur sur le toit (faux : pas ici). */ monterToit: () => boolean; /** La pirogue (src/moteur/pirogue.ts) : pourquoi le dernier appui n'a pas fait monter ou descendre (null : il a marché). */ refusPirogue: () => string | null; regler: (r: ReglagesMonde) => void;
  /** L'action de lutte du joueur (règles : src/moteur/action-monde.ts), puis le relevé des deux (src/moteur/releve.ts). `jouerAction` : la joue sur ce
   * personnage, commandes figées jusqu'à ce que le joueur soit relevé ; rend vrai quand le personnage est relevé lui aussi (faux : impossible). Avec `instant`
   * (essais et photos) : les deux restent posés à cet instant (action puis relevé), jusqu'à `lacherAction`. `parle` : appelée une fois, quand le personnage commence à se relever (sa phrase). `dire` : la phrase du personnage, au-dessus de lui.
   * `faireSemblant` : le personnage prend sa garde pour rire, face au joueur (règles : src/moteur/suite-action.ts ; `instant` : posée à cet instant, pour les photos). */
  jouerAction: (action: string, pnj: string, instant?: number, parle?: () => void) => Promise<boolean>; lacherAction: () => void; etatAction: () => EtatAction; /** Amène un personnage qui se promène ailleurs (Darius pendant sa visite du Nexus) : il s'y promène ensuite. */ amener: (pnj: string, x: number, z: number) => void; dire: (pnj: string, texte: string, ms: number, dessous?: boolean) => void; faireSemblant: (pnj: string, instant?: number) => boolean;
  /** Le skin du joueur (règles : src/moteur/skins.ts). `habiller` : le joueur prend ce modèle 3D (son nom de fichier) ; `modelesRanges` : les modèles rangés dans le jeu. */
  habiller: (modele: string) => void; modelesRanges: () => readonly string[];
  /** L'hologramme de JARVIS (src/page/ecrans/holo-jarvis.ts) : la scène le tient à côté de l'élément `pres` (sinon du joueur) ; null : elle l'oublie. */
  holo: (e: HTMLElement | null, pres?: string | null) => void }
/** Où en est l'action de lutte : le personnage visé (bouton affiché), l'action en cours et son moment, le nombre d'actions finies, le modèle du joueur chargé. */
export interface EtatAction { cible: string | null; enCours: string | null; phase: string | null; jouees: number; modeleJoueur: boolean; replique: string | null; semblant: string | null;
  /** Les modèles 3D : `lus`, les fichiers déjà lus depuis le début ; `poses`, les personnages et objets du lieu dessinés avec leur modèle ; `marche`, ceux qui balancent bras et jambes. */
  modeles: { lus: string[]; poses: string[]; marche: string[]; joueur: string | null; tete: string | null };
  /** Le relevé : le temps en cours de chacun (null : pas commencé ou fini), `main` : le joueur a la main, `debout` : chacun est debout, droit, à sa place. */
  releve: { attaquant: string | null; defenseur: string | null }; main: boolean; debout: { joueur: boolean; pnj: boolean } }
export interface OptionsMonde {
  action?: (pnj: string | null) => void; // un personnage est à portée de l'action de lutte du joueur (ou plus aucun)
  // Le joueur arrive devant un élément qui a une petite fenêtre (meuble, panneau, personnage), ou s'en éloigne
  // (null) : la page affiche ou retire la fenêtre. Les portes et paillassons gardent la bulle, gérée ici.
  devant?: (b: Batiment | null) => void;
  /** Le gros bouton d'action appuyé devant un élément qui a sa fenêtre (un personnage, un objet) : l'ouvrir. */
  ouvrir?: (b: Batiment) => void;
  depart?: EtatMonde | null; // reprendre là où le joueur était
  surLieu?: (nom: string, id: string) => void; // le lieu a changé
  reglages?: ReglagesMonde; // la caméra (haut, dos) et la forme du monde (plat… planète) choisies par le joueur
  // Le modèle 3D du joueur au départ (son skin), choisi parmi les modèles rangés dans le jeu ; rien : son modèle habituel.
  modeleJoueur?: (ranges: readonly string[]) => string;
  caches?: string[]; // les éléments à ne pas montrer dès le départ (un fantôme battu ne réapparaît pas au retour dans le jeu)
  /** Le joueur vient de s'écraser au sol (une chute de haut sans parachute ouvert, src/moteur/toits.ts). */
  ecrase?: () => void;
  /** Le joueur a pris l'ascenseur d'un immeuble (src/moteur/toits.ts) : la page joue son petit son. */
  ascenseur?: () => void;
}

// Couleurs de la direction artistique WBC (fiche de style).
const C = { mer: 0x1f9fb4, merProfonde: 0x0b3b6b, sable: 0xe8d39b, herbe: 0x4f8a5b, tapis: 0x17396f, passivite: 0xf2a33a, blanc: 0xeef2f8, bleuCoin: 0x5fb0ff, rougeCoin: 0xe5394a, ciel: 0x9fd6f0, tronc: 0x7a4f2e, feuillage: 0x2f6b3d, pave: 0xcdb991, toit: 0x5a3b2a, bois: 0x8a6a4a, or: 0xe8b64c, porte: 0x2a1a12, parquet: 0xb08a5a, mur: 0x24365f, nuit: 0x061127, peau: 0xc98f62, vert: 0x4cd38a };
const SOL = 0.88; // hauteur du sol où marche le personnage

/** Le dessus d'une couche de sol, en triangles d'au plus `max` mètres de côté (src/moteur/maillage.ts) ; le dessous
 *  (tourné vers le bas) est retiré. */
function affinerSol(g: THREE.BufferGeometry, max: number): THREE.BufferGeometry {
  const brut = g.index ? g.toNonIndexed() : g, P = brut.getAttribute('position'), N = brut.getAttribute('normal'), U = brut.getAttribute('uv');
  const pos: number[] = [], nor: number[] = [], uv: number[] = [];
  for (let i = 0; i + 2 < P.count; i += 3) {
    if (N.getZ(i) < -0.5) continue; // le dessous de la couche
    for (let k = i; k < i + 3; k++) { pos.push(P.getX(k), P.getY(k), P.getZ(k)); nor.push(N.getX(k), N.getY(k), N.getZ(k)); uv.push(U.getX(k), U.getY(k)); }
  }
  const [p, n, u] = affinerTriangles([{ valeurs: pos, taille: 3 }, { valeurs: nor, taille: 3 }, { valeurs: uv, taille: 2 }], max);
  const fin = new THREE.BufferGeometry();
  fin.setAttribute('position', new THREE.Float32BufferAttribute(p.valeurs, 3));
  fin.setAttribute('normal', new THREE.Float32BufferAttribute(n.valeurs, 3));
  fin.setAttribute('uv', new THREE.Float32BufferAttribute(u.valeurs, 2));
  if (brut !== g) brut.dispose();
  g.dispose();
  return fin;
}

export function lancerMonde(conteneur: HTMLElement, options: OptionsMonde = {}): MondeLance {
  const R = REGLES.monde;
  // ---------- Rendu ----------
  // Image légère pour le robot de test (Corentin, 09/12/2026) : il dessine le monde sans carte graphique. Pour lui
  // seulement (window.__robot, posé par outils/apercu-jeu/essai.mjs) : image deux fois plus petite, sans lissage ni
  // ombres. Les joueurs gardent l'image complète.
  const leger = !!(window as unknown as { __robot?: boolean }).__robot;
  const rendu = new THREE.WebGLRenderer({ antialias: !leger });
  rendu.setPixelRatio(leger ? 0.5 : Math.min(window.devicePixelRatio || 1, 2));
  rendu.shadowMap.enabled = !leger;
  rendu.shadowMap.type = THREE.PCFSoftShadowMap;
  rendu.domElement.className = 'monde-toile';
  conteneur.append(rendu.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(R.camera.champ, 1, 0.1, 400);
  const dome = new THREE.HemisphereLight(0xdff3ff, 0x3a5a3a, 1.1);
  scene.add(dome);
  const soleil = new THREE.DirectionalLight(0xffe2b0, 2.2);
  soleil.castShadow = true;
  soleil.shadow.mapSize.set(1024, 1024);
  const ombre = soleil.shadow.camera;
  ombre.left = -24; ombre.right = 24; ombre.top = 24; ombre.bottom = -24; ombre.near = 1; ombre.far = 100;
  scene.add(soleil, soleil.target);
  const cielVivant = creerCiel(scene); // soleil, lune, nuages, étoiles, mouettes (src/monde/ciel.ts)
  const nuitMonde = creerNuit(scene); // la nuit de lune : lampes devant les portes, chemin de lune sur la mer (src/monde/nuit.ts)
  // Le guidage dans le décor (audit 5C) : colonne dorée sur la destination, traces lumineuses au sol. Fixe si
  // l'appareil demande de réduire les animations.
  const guidageMonde = creerGuidage(scene);
  const reduire = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;

  // ---------- Le ciel (Corentin, 10/12/2026) : le soleil suit la date et l'heure du téléphone (src/moteur/ciel.ts).
  // Dehors, la lumière, les ombres et les couleurs du ciel changent avec lui ; dans une salle, l'éclairage est fixe.
  let dehors = true, heureForcee: Date | null = null, cielVu = 0, creneauVu: Creneau | null = null;
  const versAstre = new THREE.Vector3(-20, 35, 15).normalize();
  const teintes = (t: { ciel: number; astre: number; haut: number; bas: number }) => ({ ciel: new THREE.Color(t.ciel), astre: new THREE.Color(t.astre), haut: new THREE.Color(t.haut), bas: new THREE.Color(t.bas) });
  // La brume au loin (audit 1C) : sa couleur est celle de l'horizon ; elle commence plus près aux heures dorées.
  let brume = brumeDe(1, 0);
  const HORIZON = new THREE.Color();
  const TEINTES = {
    jour: { ciel: new THREE.Color(C.ciel), astre: new THREE.Color(0xffe2b0), haut: new THREE.Color(0xdff3ff), bas: new THREE.Color(0x3a5a3a) },
    // L'heure dorée (audit 1C, 13/12/2026 ; REGLES.monde.ciel.heureDoree) : plus pâle et rose le matin, plus orange le soir.
    matin: teintes(R.ciel.heureDoree.matin), soir: teintes(R.ciel.heureDoree.soir),
    // La nuit de lune (audit 1A, 13/12/2026 ; REGLES.monde.ciel.nuit) : bleue et lisible sur téléphone.
    nuit: { ciel: new THREE.Color(R.ciel.nuit.ciel), astre: new THREE.Color(R.ciel.nuit.lune.couleur), haut: new THREE.Color(R.ciel.nuit.dome.haut), bas: new THREE.Color(R.ciel.nuit.dome.bas) },
  };
  const signeCiel = document.createElement('div');
  signeCiel.className = 'monde-ciel';
  signeCiel.setAttribute('role', 'img');
  conteneur.append(signeCiel);
  // La mer, la nuit (audit 1A) : ses matières prennent une teinte bleu nuit. Relevées à chaque lieu (le style peint a les siennes).
  const MER_NUIT = new THREE.Color(R.ciel.nuit.mer.couleur), TEINTES_MER = new Set([C.mer, C.merProfonde, 0x27a9bd, 0x12508a]);
  let eaux: { m: THREE.MeshStandardMaterial; base: THREE.Color }[] = [];
  const releverEaux = () => {
    eaux.forEach((e) => e.m.color.copy(e.base)); // les matières partagées reprennent leur couleur du jour
    const vues = new Set<THREE.Material>();
    eaux = [];
    decor.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial;
      if (!(o as THREE.Mesh).isMesh || Array.isArray(m) || !m?.isMeshStandardMaterial || vues.has(m) || !TEINTES_MER.has(m.color.getHex())) return;
      vues.add(m); eaux.push({ m, base: m.color.clone() });
    });
  };
  function reglerCiel() {
    const c = cielDe(heureForcee ?? new Date());
    if (c.creneau !== creneauVu) { // l'icône du moment de la journée ; une petite animation quand le créneau change
      const N = NOMS_CRENEAUX[c.creneau], change = creneauVu !== null;
      creneauVu = c.creneau;
      signeCiel.dataset.creneau = c.creneau;
      signeCiel.setAttribute('aria-label', N.nom);
      signeCiel.innerHTML = `<span class="mc-signe">${N.signe}</span><span class="mc-annonce">${N.annonce}</span>`;
      signeCiel.classList.remove('change');
      if (change) { void signeCiel.offsetWidth; signeCiel.classList.add('change'); }
    }
    if (!dehors) { // une salle : ses lampes, toujours les mêmes
      dome.color.copy(TEINTES.jour.haut); dome.groundColor.copy(TEINTES.jour.bas); dome.intensity = 1.1;
      soleil.color.copy(TEINTES.jour.astre); soleil.intensity = 2.2; versAstre.set(-20, 35, 15).normalize();
      return;
    }
    const matin = estMatin(c.heure), J = TEINTES.jour, D = matin ? TEINTES.matin : TEINTES.soir, N = TEINTES.nuit, k = c.lumiere, d = c.dore;
    const ciel = N.ciel.clone().lerp(J.ciel, k).lerp(D.ciel, d * 0.85);
    (scene.background as THREE.Color).copy(ciel);
    // La brume prend la couleur de l'horizon (la lueur claire au ras du ciel, src/monde/ciel.ts) : le loin s'y fond.
    const [hr, hv, hb] = teinteCiel('clair', k, d, matin);
    HORIZON.setRGB(hr, hv, hb, THREE.SRGBColorSpace);
    if (scene.fog) scene.fog.color.copy(ciel).lerp(HORIZON, R.ciel.heureDoree.brume.horizon);
    brume = brumeDe(k, d);
    dome.color.copy(N.haut).lerp(J.haut, k).lerp(D.haut, d * 0.9); // audit 1C : 0,9 (avant 0,7), une lumière plus chaude
    dome.groundColor.copy(N.bas).lerp(J.bas, k).lerp(D.bas, d * 0.9);
    dome.intensity = forceDome(k, d);
    soleil.color.copy(c.astre === 'lune' ? N.astre : J.astre.clone().lerp(D.astre, d));
    soleil.intensity = c.astre === 'lune' ? forceLune(c.force) : 2.2 * c.force * (1 + R.ciel.heureDoree.soleil * d);
    nuitMonde.regler(forceNuit(k), c.astre === 'lune' ? c.force / R.ciel.lune : 0, refletSoleil(c.astre === 'soleil', d, k));
    const nuit = forceNuit(k) * R.ciel.nuit.mer.part; // la mer bleu nuit
    for (const e of eaux) e.m.color.copy(e.base).lerp(MER_NUIT, nuit);
    versAstre.set(c.vers.x, c.vers.y, c.vers.z);
    cielVivant.regler(c, ciel);
    clarteMer = 0.35 + 0.65 * k; // l'écume et les bulles ne brillent pas dans la nuit
  }

  // ---------- La mer vivante (Corentin, 10/12/2026) : poissons, bulles et vague du rivage (règles : src/moteur/mer.ts) ----------
  // Tout est posé dans « decor » (vidé à chaque changement de lieu) et animé à chaque image (animerMer).
  interface MerVive { bancs: { b: Banc; corps: THREE.Mesh[] }[]; bulles: { m: THREE.Mesh; rang: number }[]; ecume: THREE.BufferGeometry; pres: [number, number][]; loin: [number, number][]; ecart: number }
  let mer: MerVive | null = null, clarteMer = 1;
  const matOmbrePoisson = new THREE.MeshBasicMaterial({ color: 0x0c4358, transparent: true, opacity: 0.7, depthWrite: false });
  const matSauteur = new THREE.MeshStandardMaterial({ color: 0xcfe3ee, roughness: 0.35, metalness: 0.3 });
  const matBulle = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, depthWrite: false });
  // L'écume (audit 1B) : une dentelle peinte en code, sur la vague qui monte et sur la frange qui borde toute la plage.
  const DENTELLE = dentelle();
  const matEcume = new THREE.MeshBasicMaterial({ color: 0xffffff, map: DENTELLE, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  // La frange se voit des deux côtés (comme la vague) : ses triangles, construits dans l'ordre du contour, regardent vers
  // le bas sur toutes les îles (revue de la vague 4). Marquée « peinte » : elle n'a pas les taches des grands sols.
  const matFrange = new THREE.MeshBasicMaterial({ color: 0xffffff, map: DENTELLE, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  matFrange.userData.peint = true;
  // La vague : trois rangs, du front (sur le sable) à la traîne (vers le large) ; leur écart (m), leur place dans la
  // dentelle (le front sur la ligne d'écume) et leur éclat.
  const RANGS_VAGUE = [{ apres: 0, v: 0.5, eclat: 0.9 }, { apres: 0.4, v: 0.64, eclat: 0.7 }, { apres: 1.4, v: 1, eclat: 0 }];
  function construireMer(t: Terrain) {
    const M = REGLES.monde.mer, P = REGLES.monde.relief.plage;
    // Un poisson : un fuseau, le nez vers l'avant. Vu du dessus, on voit son ombre sous la surface ; le sauteur est argenté.
    const fuseau = new THREE.ConeGeometry(0.2, 0.85, 6);
    fuseau.rotateX(Math.PI / 2); fuseau.scale(1, 0.4, 1);
    const bancs = bancsDePoissons(t).map((b) => ({ b, corps: Array.from({ length: b.poissons }, (_, r) => {
      const m = new THREE.Mesh(fuseau, r === 0 ? matSauteur.clone() : matOmbrePoisson);
      decor.add(m);
      return m;
    }) }));
    const rond = new THREE.RingGeometry(0.1, 0.16, 14);
    rond.rotateX(-Math.PI / 2);
    const bulles = sourcesDeBulles(t).flatMap((p, k) => [0, 1, 2].map((j) => {
      const m = new THREE.Mesh(rond, matBulle.clone());
      m.position.set(p.x + Math.sin(k * 3 + j * 2.1) * 0.5, 0.03, p.z + Math.cos(k * 5 + j * 1.7) * 0.5);
      decor.add(m);
      return { m, rang: k * 3 + j };
    }));
    // L'écume : un ruban blanc qui suit la côte et se déplace entre deux tracés (près du bord, au large).
    const pres = decalerContour(t.contour, 1), loin = decalerContour(t.contour, P.largeur + M.vague.large + 1), n = pres.length, idx: number[] = [], R = RANGS_VAGUE.length;
    // Le premier point de la côte est répété à la fin (n + 1 colonnes) : la dentelle fait le tour sans se tasser.
    for (let i = 0; i < n; i++) for (let k = 0; k < R - 1; k++) { const a = i * R + k, b = (i + 1) * R + k; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const ecume = new THREE.BufferGeometry(), long = longueursCote(pres), uv: number[] = [];
    for (let i = 0; i <= n; i++) for (const r of RANGS_VAGUE) uv.push(long[i] / M.eau.ecume.motif, r.v);
    ecume.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((n + 1) * R * 3), 3));
    ecume.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array((n + 1) * R * 4), 4));
    ecume.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    ecume.setIndex(idx);
    const ruban = new THREE.Mesh(ecume, matEcume);
    ruban.frustumCulled = false;
    decor.add(ruban);
    // La frange d'écume, immobile, là où l'eau touche le sable (sa dentelle dérive doucement, animerMer).
    const frange = new THREE.Mesh(frangeEcume(t.contour), matFrange);
    frange.renderOrder = 1;
    decor.add(frange);
    mer = { bancs, bulles, ecume, pres, loin, ecart: P.largeur + M.vague.large };
  }
  function animerMer(s: number, jx: number, jz: number) {
    if (!mer) return;
    const M = REGLES.monde.mer;
    for (const { b, corps } of mer.bancs) {
      const vu = Math.hypot(b.x - jx, b.z - jz) < 45; // un banc trop loin du joueur n'est pas animé
      corps.forEach((m, r) => {
        m.visible = vu;
        if (!vu) return;
        const p = poissonDuBanc(b, r, s);
        m.position.set(p.x, 0.04 + p.saut * M.saut.hauteur, p.z);
        m.rotation.set(p.saut ? -0.5 : 0, p.angle, 0);
        if (r === 0) (m.material as THREE.MeshStandardMaterial).color.setHex(p.saut ? 0xcfe3ee : 0x0c4358);
      });
    }
    for (const { m, rang } of mer.bulles) {
      const u = bulleDeMer(rang, s);
      m.scale.setScalar(0.5 + u.taille * 2.2);
      (m.material as THREE.MeshBasicMaterial).opacity = 0.75 * u.visible * clarteMer;
    }
    // L'écume : le bord avant de la vague et sa traîne ; elle pâlit quand la vague se retire.
    const pos = mer.ecume.getAttribute('position') as THREE.BufferAttribute, coul = mer.ecume.getAttribute('color') as THREE.BufferAttribute, n = mer.pres.length, R = RANGS_VAGUE.length;
    for (let i = 0; i <= n; i++) {
      const v = vague(s, 0.5 + 0.5 * Math.sin((i / n) * Math.PI * 2 * 5)), [ax, az] = mer.pres[i % n], [bx, bz] = mer.loin[i % n];
      RANGS_VAGUE.forEach((r, k) => {
        const d = v.distance + r.apres, f = (d - 1) / mer!.ecart;
        pos.setXYZ(i * R + k, ax + (bx - ax) * f, Math.max(0, niveauPlage(d) - 0.02) + 0.03, az + (bz - az) * f);
        coul.setXYZW(i * R + k, clarteMer, clarteMer, clarteMer, r.eclat * v.force);
      });
    }
    pos.needsUpdate = true; coul.needsUpdate = true;
    DENTELLE.offset.x = (s * M.eau.ecume.vitesse) % 1; // la dentelle dérive le long de la côte
    matFrange.color.setScalar(clarteMer);
  }

  // ---------- Outils de construction (tout va dans « decor », vidé à chaque changement de lieu) ----------
  let decor = new THREE.Group();
  let caches = new Set<string>(options.caches ?? []); // éléments à ne pas montrer (fantômes battus)
  let presents: Batiment[] = [];
  let durs: Batiment[] = []; // ce qui arrête le joueur : les éléments présents et, dans une salle, les meubles (deco.ts)
  // Les places libres déjà vérifiées pour les traces du guidage, face au décor qui ne bouge pas (`fixes`) ; les
  // personnages qui se promènent (`mobiles`) changent de place à chaque image : jamais gardés (revue de la vague 4).
  const libresDe = { durs, vues: new Map<number, boolean>(), fixes: [] as Batiment[], mobiles: [] as Batiment[] };
  const visibles = (): Batiment[] => lieu.objets.filter((b) => !caches.has(b.id));
  // Les murs du lieu : les meubles d'une salle (deco.ts), les pâtés de maisons d'une ville (ville.ts, calculés une fois).
  const mursVille = new Map<string, Batiment[]>();
  const mursDe = (l: Lieu): Batiment[] => {
    if (!l.ville) return solidesDe(l);
    // Les réservoirs et cabanons des toits ne sont dessinés (et solides) qu'avec le nouveau style (src/monde/style.ts).
    const nouveau = styleDessine(reglages, leger) === 'nouveau', cle = `${l.id}${nouveau ? ':style' : ''}`;
    if (!mursVille.has(cle)) mursVille.set(cle, [...solidesVille(l.ville), ...(nouveau ? objetsToitsVille(l.ville) : [])]);
    return [...solidesDe(l), ...mursVille.get(cle)!];
  };
  scene.add(decor);
  // ---------- Le monde en boule (règles : src/moteur/camera-suivi.ts) ----------
  // Seul le dessin est courbé : chaque point descend d'autant plus qu'il est loin du joueur (`centre`), comme sur
  // une boule de rayon 1 / `inv` (0 : monde plat). Toutes les matières de la scène reçoivent ce réglage.
  const courbe = { centre: { value: new THREE.Vector2() }, inv: { value: 0 } };
  const courber = (m: THREE.Material) => {
    if (m.userData.courbe) return;
    m.userData.courbe = true;
    m.onBeforeCompile = (prog) => {
      if (!prog.vertexShader.includes('#include <project_vertex>')) return;
      prog.uniforms.uCentre = courbe.centre; prog.uniforms.uInv = courbe.inv;
      prog.vertexShader = 'uniform vec2 uCentre;\nuniform float uInv;\n' + prog.vertexShader.replace('#include <project_vertex>', [
        'vec4 mvPosition = vec4( transformed, 1.0 );',
        '#ifdef USE_BATCHING', 'mvPosition = batchingMatrix * mvPosition;', '#endif',
        '#ifdef USE_INSTANCING', 'mvPosition = instanceMatrix * mvPosition;', '#endif',
        'vec4 pMonde = modelMatrix * mvPosition;',
        'vec2 ecartCentre = pMonde.xz - uCentre;',
        'pMonde.y -= dot( ecartCentre, ecartCentre ) * 0.5 * uInv;',
        'mvPosition = viewMatrix * pMonde;',
        'gl_Position = projectionMatrix * mvPosition;'].join('\n'));
    };
    m.customProgramCacheKey = () => 'courbe';
    m.needsUpdate = true;
  };
  const courberTout = () => scene.traverse((o) => { const m = (o as THREE.Mesh).material; (Array.isArray(m) ? m : m ? [m] : []).forEach(courber); });
  // De combien un point du monde est dessiné plus bas (pour poser un nom ou une flèche au bon endroit de l'écran).
  const chute = (x: number, z: number) => (courbe.inv.value ? chuteGlobe(Math.hypot(x - courbe.centre.value.x, z - courbe.centre.value.y), 1 / courbe.inv.value) : 0);
  // Un disque et un ruban découpés en petits morceaux : une grande surface plate ne peut pas se courber.
  const disque = (r: number) => new THREE.RingGeometry(0, r, 48, Math.max(2, Math.ceil(r / 2)));
  const rubanPlat = (l: number, long: number) => new THREE.PlaneGeometry(l, long, 1, Math.max(1, Math.ceil(long / 2)));

  const mats = new Map<string, THREE.MeshStandardMaterial>();
  const mat = (color: number, rugosite = 0.9, lueur = 0) => {
    const cle = `${color}-${rugosite}-${lueur}`;
    let m = mats.get(cle);
    if (!m) { m = new THREE.MeshStandardMaterial({ color, roughness: rugosite, emissive: lueur ? color : 0, emissiveIntensity: lueur }); mats.set(cle, m); }
    return m;
  };
  // Les volumes de chaque élément du lieu, pour pouvoir l'animer (un coffre qui s'ouvre).
  const volumes = new Map<string, THREE.Mesh[]>();
  let courant: string | null = null;
  // `leve` : la hauteur du sol sous l'élément qu'on est en train de dessiner (île en relief) ; tout ce qui est posé
  // monte d'autant. `haut` : la hauteur du sol du lieu en un point (0 sur une île plate, un pont, une salle).
  let leve = 0;
  const haut = (x: number, z: number) => (lieu.decor === 'nexus' ? hauteurNexus(x, z) : hauteurSol(lieu.terrain, x, z)); // le Nexus : ses étages
  // Là où l'on marche : le relief, et la pente de la plage jusqu'au bord de l'eau (le joueur, les cocotiers du sable).
  // Sur un pont ou un quai qui avance sur la mer, on reste à sa hauteur : on ne descend pas à travers ses planches.
  const marche = (x: number, z: number) => (lieu.decor === 'nexus' || lieu.objets.some((b) => Math.abs(x - b.x) <= b.l / 2 && Math.abs(z - b.z) <= b.p / 2) ? haut(x, z) : hauteurMarche(lieu.terrain, x, z));
  // Le vide sous le joueur en l'air, en regardant aussi quelques mètres devant lui (src/moteur/parachute.ts, videSous).
  const videDevant = (): number => {
    if (vert.etat !== 'air') return vert.y;
    const dx = Math.sin(perso.angle), dz = Math.cos(perso.angle);
    return videSous(vert, marche(perso.x, perso.z), R.parachute.regard.map((d) => marche(perso.x + dx * d, perso.z + dz * d)));
  };
  const poser = (m: THREE.Mesh, x: number, y: number, z: number, ombres = true) => {
    m.position.set(x, y + leve, z); m.castShadow = ombres; m.receiveShadow = true;
    decor.add(m);
    if (courant) volumes.set(courant, [...(volumes.get(courant) ?? []), m]);
    return m;
  };
  const bloc = (l: number, h: number, p: number, color: number, x: number, y: number, z: number, ombres = true) =>
    poser(new THREE.Mesh(new THREE.BoxGeometry(l, h, p), mat(color)), x, y, z, ombres);
  const aplat = (geo: THREE.BufferGeometry, color: number, y: number, x = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat(color, 0.8));
    m.rotation.x = -Math.PI / 2;
    return poser(m, x, y, z, false);
  };
  const tapisLutte = (x: number, z: number, r: number, y: number) => {
    aplat(disque(r), C.tapis, y, x, z);
    aplat(new THREE.RingGeometry(r * 0.72, r * 0.84, 48), C.passivite, y + 0.01, x, z);
    aplat(new THREE.RingGeometry(r * 0.09, r * 0.12, 32), C.blanc, y + 0.01, x, z);
  };
  // Un personnage (provisoire). `holo` : un hologramme (JARVIS), lumineux et à moitié transparent, sur son socle.
  // Les gardiens des ponts et les lutteurs de l'Île des Lutteurs sont des personnages comme les autres (Corentin,
  // 09/12/2026 : « fantôme » était une façon de parler) : jamais transparents.
  // Chaque personnage a un nez : il regarde vers sa « porte », et se tourne vers le joueur quand il approche.
  // `groupe` : le corps du bonhomme provisoire, qu'on déplace d'un bloc. Promenade (src/moteur/pnj.ts) : `b` son
  // élément, `zone` sa zone, `etat` où il en est, `porte` l'écart entre lui et son point d'interaction.
  let tetes: { id: string; x: number; z: number; y: number; nez: THREE.Object3D; face: number; angle: number; corps?: THREE.Object3D; groupe?: THREE.Group;
    b?: Batiment; zone?: ZonePnj; etat?: EtatPnj; tour?: EtatTour; circuit?: { x: number; z: number }[]; porte?: { x: number; z: number }; nom?: THREE.Vector3; nomY?: number; yCorps?: number; pantin?: Pantin; pas?: number; balance?: boolean; anim?: Animateur; allure?: number; gestes?: EtatGestes; silhouette?: boolean }[] = [];
  // Le point d'apparition de chaque personnage : il y revient à chaque arrivée dans le lieu.
  const apparitions = new Map<Batiment, { x: number; z: number; px: number; pz: number }>();
  // Le hasard de la promenade (la fonction unique du jeu, src/moteur/hasard.ts).
  const hasardPnj = creerHasard(Date.now());
  // E : les bonshommes provisoires sont dessinés pour 1,9 de haut, puis mis à la taille des personnages.
  const E = R.personnage.hauteur / 1.9;
  // La hauteur libre sous le linteau d'une entrée de pont : au-dessus de la tête des personnages.
  const PASSAGE = R.personnage.hauteur + R.decor.passage;
  let obstacles: Decor[] = [];
  // Sauter et grimper (src/moteur/saut.ts) : la hauteur du joueur au-dessus du sol, et ce sur quoi il peut se tenir
  // (recalculé quand les éléments présents ou le décor changent).
  let vert: Vertical = auSol();
  let perchoirsVus: { d: Batiment[]; o: Decor[]; s: Surface[] } | null = null;
  const perchoirs = (): Surface[] => {
    if (!perchoirsVus || perchoirsVus.d !== durs || perchoirsVus.o !== obstacles) perchoirsVus = { d: durs, o: obstacles, s: surfaces(durs, obstacles) };
    return perchoirsVus.s;
  };
  // Un objet du décor qui a son modèle 3D (le casier n° 13) : posé au sol, à la hauteur réglée, sa façade tournée
  // vers l'endroit d'où on lui parle. `secours` : le meuble en formes simples, si le modèle est illisible.
  const modelesObjets = new Map<string, { o: THREE.Object3D; porte?: THREE.Object3D; h: number }>();
  const objetModele = (b: Batiment, sol: number, secours: () => void) => {
    const ici = decor, h = hauteurModele(b.id);
    chargerModele(b.id).then((g) => {
      if (ici !== decor) return;
      const boite = new THREE.Box3().setFromObject(g);
      g.scale.setScalar(h / (boite.max.y - boite.min.y));
      g.position.set(b.x, SOL + sol - boite.min.y * g.scale.y, b.z);
      g.rotation.y = Math.atan2(b.porte.x - b.x, b.porte.z - b.z);
      g.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
      ici.add(g);
      modelesObjets.set(b.id, { o: g, porte: g.getObjectByName('Door') ?? undefined, h });
    }).catch(() => { if (ici === decor) secours(); });
  };
  // Un décor 3D de l'archipel (src/monde/decors3d.ts) : posé tel quel, à ses mesures, tourné de `angle`. Avec `id` : c'est
  // un élément du lieu (on peut l'ouvrir, sa porte s'appelle « Door »). `secours` : ses formes simples, si le fichier est illisible.
  const D3 = R.decors3d, aDecor = (nom: string) => NOMS_DECORS.includes(nom);
  const poserDecor3d = (nom: string, x: number, y: number, z: number, angle: number, echelle = 1, id: string | null = null, secours?: () => void, piece?: string) => {
    const ici = decor;
    (piece ? chargerPiece(nom, piece) : chargerDecor(nom)).then((g) => {
      if (ici !== decor) return;
      g.position.set(x, y, z); g.rotation.y = angle; g.scale.setScalar(echelle);
      g.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
      ici.add(g);
      if (id) modelesObjets.set(id, { o: g, porte: g.getObjectByName('Door') ?? undefined, h: new THREE.Box3().setFromObject(g).max.y - y });
    }).catch(() => { if (ici === decor) secours?.(); });
  };
  // Les arbres qui ont un modèle : notés pendant le dessin du lieu, puis dessinés en série (une série par pièce du
  // modèle et par zone), pour que le téléphone ne dessine que les zones à l'écran.
  let arbres3d = new Map<string, { x: number; y: number; z: number; a: number; e: number }[]>();
  const planterArbres3d = () => {
    const ici = decor, liste = arbres3d;
    arbres3d = new Map();
    const pose = new THREE.Matrix4(), q = new THREE.Quaternion(), HAUT = new THREE.Vector3(0, 1, 0);
    for (const [cle, plants] of liste) {
      piecesDecor(cle.split('|')[0]).then((pieces) => {
        if (ici !== decor) return;
        for (const p of pieces) {
          const serie = new THREE.InstancedMesh(p.geo, p.mat, plants.length);
          plants.forEach((t, i) => { pose.compose(new THREE.Vector3(t.x, t.y, t.z), q.setFromAxisAngle(HAUT, t.a), new THREE.Vector3(t.e, t.e, t.e)); serie.setMatrixAt(i, pose.clone().multiply(p.place)); });
          serie.instanceMatrix.needsUpdate = true; serie.computeBoundingSphere();
          serie.castShadow = true; serie.receiveShadow = true;
          ici.add(serie);
        }
      }).catch(() => {});
    }
  };
  const bonhomme = (x: number, z: number, couleur: number, holo = false, face = 0, id = '') => {
    const y = SOL + (holo ? 2 : 1.85) * E, sol = haut(x, z);
    leve = 0; // le personnage suit le sol à chaque image (boucle), pas la levée du dessin
    // Un personnage qui a son modèle 3D : tout le corps se tourne vers le joueur. Modèle illisible : le bonhomme.
    // Sans modèle (et sans être un hologramme) : sa silhouette, le modèle partagé de l'aventurier ou de l'aventurière
    // habillé de la couleur de son rôle (audit 3A ; src/monde/silhouettes.ts). Elle ne sert pas aux actions de lutte.
    const silhouette = !holo && !aUnModele(id) && aUneSilhouette(id);
    if (aUnModele(id) || silhouette) {
      const tete: (typeof tetes)[number] = { id, x, z, y, nez: new THREE.Object3D(), face, angle: face, corps: undefined, silhouette };
      tetes.push(tete);
      const ici = decor;
      (silhouette ? chargerSilhouette(id) : chargerModele(id)).then((g) => {
        const boite = new THREE.Box3().setFromObject(g);
        g.scale.setScalar(HAUTEUR_PERSONNAGE / (boite.max.y - boite.min.y));
        g.position.set(x, SOL - boite.min.y * g.scale.y, z); g.rotation.y = tete.angle;
        tete.yCorps = g.position.y; g.position.y += haut(tete.x, tete.z);
        g.traverse((o) => { o.castShadow = true; });
        g.position.x = tete.x; g.position.z = tete.z;
        g.rotation.order = 'YXZ'; // il se tourne, puis se penche (action de lutte)
        if (holo) { // JARVIS : son modèle en hologramme (REGLES.monde.modeles.hologramme)
          const H = REGLES.monde.modeles.hologramme;
          g.traverse((o) => {
            const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
            if (!(o as THREE.Mesh).isMesh || !m) return;
            const h = m.clone(); h.transparent = true; h.opacity = H.opacite; h.emissive = new THREE.Color(H.lueur); h.emissiveIntensity = H.intensite;
            (o as THREE.Mesh).material = h; o.castShadow = false;
          });
          const socle = new THREE.Mesh(new THREE.CylinderGeometry(H.socle, H.socle * 1.15, 0.12, 24), new THREE.MeshStandardMaterial({ color: 0x26344f, emissive: H.lueur, emissiveIntensity: 0.6, roughness: 0.4 }));
          socle.position.set(0, boite.min.y + 0.06 / g.scale.y, 0); socle.scale.setScalar(1 / g.scale.y); g.add(socle);
        }
        ici.add(g); tete.corps = g; tete.pantin = pantinDe(g);
        animateurDe(g).then((a) => { if (a) tete.anim = a; });
      }).catch(() => { if (ici === decor) { tetes = tetes.filter((t) => t !== tete); bonhomme(x, z, couleur, holo, face); } });
      return;
    }
    // Le corps : un groupe posé à sa place, pour pouvoir le faire marcher.
    const groupe = new THREE.Group();
    groupe.position.set(x, SOL + sol, z);
    decor.add(groupe);
    const grand = (m: THREE.Mesh, h: number, ombres = true) => { m.position.set(0, h * E, 0); m.castShadow = ombres; m.receiveShadow = true; m.scale.setScalar(E); groupe.add(m); return m; };
    const nez = poser(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.2), mat(holo ? 0xe8fbff : C.blanc, 0.6, holo ? 1 : 0)), x, y, z, false);
    nez.scale.setScalar(E);
    tetes.push({ id, x, z, y, nez, face, angle: face, groupe });
    if (holo) {
      const m = new THREE.MeshStandardMaterial({ color: couleur, emissive: couleur, emissiveIntensity: 1.1, transparent: true, opacity: 0.6, roughness: 0.3 });
      grand(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.16, 20), mat(0x26344f, 0.5)), 0.08);
      grand(new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.85, 6, 12), m), 1.05, false);
      grand(new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), m), 2, false);
      return;
    }
    grand(new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.9, 6, 12), mat(couleur, 0.6)), 0.85);
    grand(new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), mat(C.peau, 0.7)), 1.85);
  };

  // ---------- L'Île principale ----------
  function construireIle(lieu: Lieu) {
    dehors = true;
    scene.background = new THREE.Color(C.ciel);
    scene.fog = new THREE.Fog(C.ciel, 60, 140);
    const T = lieu.terrain;
    leve = 0;
    // La mer va au moins à 260 m ; autour d'une ville, plus grande qu'une île, elle va plus loin.
    const large = Math.max(260, (T ? rayonTerrain(T) : 0) + 130);
    aplat(disque(large), C.mer, 0);
    aplat(new THREE.RingGeometry((T ? rayonTerrain(T) : R.rayonIle) + 14, large, 48, 40), C.merProfonde, 0.01);
    const roche = lieu.decor === 'montagne', plage = lieu.decor === 'sable';
    // Une ville (New York, src/monde/ville3d.ts) : son sol quadrillé, ses immeubles, ses parcs, ses bords fermés ; un quai, pas de plage.
    if (T && lieu.ville) dessinerVille(lieu.ville, { sol: SOL, haut, ajouter: (o) => decor.add(o), decor: obstacles });
    else if (T) solEnRelief(T, roche ? 0x7fa56c : plage ? 0xf0dca4 : C.herbe); // une île volcanique : un vert plus sourd
    if (T && !lieu.ville) construireMer(T);
    else {
      poser(new THREE.Mesh(new THREE.CylinderGeometry(R.rayonIle + 2, R.rayonIle + 4, 0.6, 64), mat(C.sable)), 0, 0.3, 0, false);
      poser(new THREE.Mesh(new THREE.CylinderGeometry(R.rayonIle - 4, R.rayonIle - 3, 0.3, 64), mat(roche ? 0x8d949c : plage ? 0xf0dca4 : C.herbe)), 0, 0.72, 0, false);
    }
    // Le décor planté (sommet, rochers, arbres) : la liste du moteur (decorDuLieu), qui sert aussi aux collisions ;
    // calculée une fois par chargement (`obstacles`, dans charger) : elle coûte cher à refaire.
    const plante = obstacles;
    for (const o of plante) {
      if (o.type === 'lac' || o.essence === 'feuillu' || o.type === 'buisson' || o.type === 'lutte') continue; // dessinés en série (la ville ; les buissons avec le sol ; les objets de lutte ci-dessous)
      leve = marche(o.x, o.z);
      const modeleArbre = arbreDe(o.essence, o.haut, NOMS_DECORS);
      if (modeleArbre) { // un arbre qui a son modèle : noté, dessiné en série à la fin
        const cle = `${modeleArbre.modele}|${zoneDecor(o.x, o.z)}`, tour = ((Math.round(o.x * 7 + o.z * 13) % 16) + 16) % 16; // toujours le même pour un même arbre
        arbres3d.set(cle, [...(arbres3d.get(cle) ?? []), { x: o.x, y: SOL + leve, z: o.z, a: (tour / 16) * Math.PI * 2, e: modeleArbre.echelle * (0.92 + (tour % 5) * 0.04) }]);
      } else if (o.type === 'balise' && aDecor(D3.balise)) poserDecor3d(D3.balise, o.x, SOL + leve, o.z, 0, o.haut / 1.61);
      else if (o.essence) arbreCaraibe(o);
      else if (o.type === 'sommet') {
        poser(new THREE.Mesh(new THREE.ConeGeometry(o.taille, o.haut, 7), mat(0x6b7280)), o.x, SOL + o.haut / 2, o.z);
        poser(new THREE.Mesh(new THREE.ConeGeometry(4.5, 5, 7), mat(C.blanc)), o.x, SOL + 18.4, o.z, false);
      } else if (o.type === 'rocher' && rocherDe(o.taille, NOMS_DECORS)) { // un rocher qui a son modèle : en série, comme les arbres
        const r = rocherDe(o.taille, NOMS_DECORS)!, cle = `${r.modele}|${zoneDecor(o.x, o.z)}`, tour = ((Math.round(o.x * 5 + o.z * 11) % 16) + 16) % 16;
        arbres3d.set(cle, [...(arbres3d.get(cle) ?? []), { x: o.x, y: o.mer ? -0.12 : SOL + leve - 0.05, z: o.z, a: (tour / 16) * Math.PI * 2, e: r.echelle }]);
      } else if (o.type === 'rocher') poser(new THREE.Mesh(new THREE.ConeGeometry(o.taille, o.haut, 6), mat(0x6b7280)), o.x, SOL + 1.2, o.z);
      else if (o.type === 'balise') { // le poteau au pied d'un sentier de sommet : une planche fléchée, une marque jaune
        bloc(0.14, o.haut, 0.14, C.tronc, o.x, SOL + o.haut / 2, o.z);
        bloc(o.taille, 0.3, 0.07, C.bois, o.x, SOL + o.haut - 0.35, o.z + 0.1, false);
        bloc(0.22, 0.22, 0.08, C.or, o.x + o.taille / 2 - 0.2, SOL + o.haut - 0.35, o.z + 0.12, false);
        bloc(0.16, 0.12, 0.16, C.or, o.x, SOL + o.haut + 0.06, o.z, false);
      } else {
        poser(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 2.2, 8), mat(C.tronc)), o.x, SOL + 1.1, o.z);
        poser(new THREE.Mesh(new THREE.ConeGeometry(o.taille, o.haut, 10), mat(C.feuillage)), o.x, SOL + 3.4, o.z);
      }
    }
    leve = 0;
    planterArbres3d();
    // Les objets de lutte de l'île (audit 2B) : sacs de frappe, bannières, trophées, vieux tapis… en une seule pièce.
    const lutte = dessinerObjetsLutte(plante, lieu.id, (x, z) => SOL + marche(x, z));
    if (lutte) decor.add(lutte);
    if (T && lieu.id === 'ile') { // la place du village, sur le plateau ; ses chemins suivent le relief
      leve = haut(PLACE.x, PLACE.z);
      aplat(disque(PLACE.rayon), C.pave, SOL + 0.03, PLACE.x, PLACE.z);
      tapisLutte(PLACE.x, PLACE.z, PLACE.tapis, SOL + 0.04);
      leve = 0;
    } else if (T && lieu.place) { // une place pavée et son tapis (l'îlet d'événement)
      leve = haut(lieu.place.x, lieu.place.z);
      aplat(disque(lieu.place.rayon), C.pave, SOL + 0.03, lieu.place.x, lieu.place.z);
      tapisLutte(lieu.place.x, lieu.place.z, lieu.place.tapis, SOL + 0.04);
      leve = 0;
    } else if (!roche && !T) {
      aplat(disque(7.5), C.pave, SOL);
      tapisLutte(0, 0, 5, SOL + 0.01);
    }
    const fondu = REGLES.monde.relief.sol[lieu.id]?.fondu ?? 0;
    if (fondu) { // la bande entre l'herbe et la terre, sous tous les chemins : un seul objet à dessiner
      const bandes: THREE.BufferGeometry[] = [];
      for (const c of lieu.chemins ?? []) for (let i = 1; i < c.length; i++) bandes.push(ruban(c[i - 1][0], c[i - 1][1], c[i][0], c[i][1], 1.7 + 2 * fondu, 0x8fa06c, 0.03, true));
      if (bandes.length) { const m = new THREE.Mesh(mergeGeometries(bandes), new THREE.MeshStandardMaterial({ color: 0x8fa06c, roughness: 0.9, side: THREE.DoubleSide })); m.receiveShadow = true; decor.add(m); }
    }
    for (const c of lieu.chemins ?? []) for (let i = 1; i < c.length; i++) ruban(c[i - 1][0], c[i - 1][1], c[i][0], c[i][1], 1.7); // chemins pavés qui suivent le relief
    if (aDesDetails(lieu)) dessinerSol([...detailsDuSol(lieu, plante), ...plante.filter((o) => o.type === 'buisson').map((o, i) => ({ type: 'buisson' as const, variante: i % 3, x: o.x, z: o.z, angle: i * 1.3, echelle: o.taille }))],
      { y: (x, z) => SOL + marche(x, z), ajouter: (o) => decor.add(o), mat, zone: (x, z) => zoneSol(lieu, x, z), encore: ((ici) => () => ici === decor)(decor),
        piece: (type, v) => { const p = pieceDuSol(type, v, NOMS_DECORS); return p ? chargerPiece(p.modele, p.piece) : null; } }); // herbes, fleurs, coquillages, palmes, buissons
    // Les sentiers des sommets (règles : src/moteur/relief.ts) : un ruban de terre battue qui suit la pente, du pied
    // jusqu'au bord de la plate-forme (dallée par le point de vue).
    if (T) for (const s of sentiersDuTerrain(T)) {
      const pf = plateforme(s.sommet);
      sentier(s.points.filter(([x, z]) => !pf || Math.hypot(x - pf.x, z - pf.z) >= pf.r - 0.4), R.relief.sentier.ruban);
    }
    for (const b of roche || T ? [] : lieu.objets) { // chemins pavés : de la place à chaque porte
      const long = Math.hypot(b.porte.x, b.porte.z) - 7;
      if (long <= 0) continue;
      const ang = Math.atan2(b.porte.x, b.porte.z), milieu = 7 + long / 2;
      const chemin = aplat(rubanPlat(2.2, long + 1), C.pave, SOL + 0.005, Math.sin(ang) * milieu, Math.cos(ang) * milieu);
      chemin.rotation.z = ang;
    }
    for (const b of visibles()) { // un élément caché (rival parti, bateau absent…) n'est pas dessiné
      courant = b.id;
      const couleur = COULEURS[b.id] ?? C.bois;
      leve = niveau(b);
      if (T && leve > 0.05 && !b.vers && Math.max(b.l, b.p) > 1.5) { // sur une pente : un soubassement de pierre
        const bas = leve; leve = 0; courant = null;
        bloc(b.l + 0.3, bas + 0.3, b.p + 0.3, 0x9a9488, b.x, SOL + (bas - 0.3) / 2 - 0.01, b.z);
        leve = bas; courant = b.id;
      }
      if (b.dialogue && !b.objet) { bonhomme(b.x, b.z, COULEURS[b.id] ?? C.rougeCoin, b.id === 'jarvis', Math.atan2(b.porte.x - b.x, b.porte.z - b.z), b.id); continue; }
      if (lieu.ville && estStation(b.id)) { const s = stationsMetro(lieu.ville).find((x) => x.id === b.id); if (s) { dessinerBouche(b, s, { sol: SOL, bloc, poser, mat }); continue; } } // une entrée de métro
      const nomLu = decorDe(b.id, NOMS_DECORS), nomDecor = nomLu && lieu.ville && !D3.enVille.includes(nomLu) ? null : nomLu; // en ville, les maisons de l'île gardent leur forme d'immeuble
      if (nomDecor) { // un élément qui a son décor 3D (maison, boîte aux lettres, navette, avion…)
        const sol = leve, face = Math.atan2(b.porte.x - b.x, b.porte.z - b.z);
        const secours = () => { const avant = [leve, courant] as const; leve = sol; courant = b.id; bloc(b.l, b.h, b.p, couleur, b.x, SOL + b.h / 2, b.z); [leve, courant] = avant; };
        if (b.id.endsWith('-navette')) { // la navette flotte au bout de sa planche, la proue vers le large
          const versZ = Math.sign(Math.round(b.z - b.porte.z)) || 1;
          bloc(1.4, 0.2, 3, C.bois, b.x, SOL - 0.05, b.z + versZ * 1.2, false);
          poserDecor3d(nomDecor, b.x, 0.02, b.z + versZ * (2.7 + D3.navette), versZ > 0 ? 0 : Math.PI, D3.navette, b.id, secours); // la mer est à la hauteur 0
        } else if (estDeLaPiste(b.id)) { // l'avion du Hall WBC : l'enrobé reste dessiné, l'avion est le modèle, le nez vers le bout de piste
          const P = REGLES.hall.piste;
          dessinerPiste(b, { sol: SOL, haut, ajouter: (o) => decor.add(o), mat }, true);
          poserDecor3d(nomDecor, b.x, SOL + sol + 0.07, b.z, Math.atan2(P.a.x - P.de.x, P.a.z - P.de.z), D3.avion, b.id, secours);
        } else poserDecor3d(nomDecor, b.x, SOL + sol, b.z, face, 1, b.id, secours);
        continue;
      }
      if (b.id.endsWith('-bateau') || b.id.endsWith('-navette')) { bateau(b); continue; }
      if (b.id === REGLES.corentin.bunker.rocher || b.id === REGLES.corentin.bunker.entree) { bunker(b, b.id === REGLES.corentin.bunker.entree); continue; }
      if (T && b.id.includes('-belvedere-')) { belvedere(b, T); continue; }
      if (estDeLaPiste(b.id) && aDecor(D3.piste.modele)) { // la cabane « Hall WBC », la manche à air, les balisages et les barrières : les pièces du modèle
        const P = REGLES.hall.piste, long = Math.hypot(P.a.x - P.de.x, P.a.z - P.de.z), ux = (P.a.x - P.de.x) / long, uz = (P.a.z - P.de.z) / long, M = D3.piste.modele;
        const sol = leve, secours = () => { const avant = leve; leve = sol; dessinerPiste(b, { sol: SOL, haut, ajouter: (o) => decor.add(o), mat }); leve = avant; };
        poserDecor3d(M, b.x, SOL + sol, b.z, Math.atan2(b.porte.x - b.x, b.porte.z - b.z), D3.piste.cabane, b.id, secours, 'Hut');
        const cote = Math.sign(-(b.x - P.de.x) * uz + (b.z - P.de.z) * ux) || 1, d = long * D3.piste.manche, t = cote * (P.large / 2 + 1.4), mx = P.de.x + ux * d - uz * t, mz = P.de.z + uz * d + ux * t;
        poserDecor3d(M, mx, SOL + haut(mx, mz), mz, Math.atan2(ux, uz) - Math.PI / 2, 1, null, undefined, 'Windsock');
        for (const m of balisesDePiste(P.de, P.a, P.large)) poserDecor3d(M, m.x, SOL + haut(m.x, m.z), m.z, 0, 1, null, undefined, 'Marker');
        for (let k = 0; k < D3.piste.barrieres; k++) { const dec = (k - (D3.piste.barrieres - 1) / 2) * 2.05, x = P.de.x - ux * 1.4 - uz * dec, z = P.de.z - uz * 1.4 + ux * dec; poserDecor3d(M, x, SOL + haut(x, z), z, Math.atan2(ux, uz) + Math.PI / 2, 1, null, undefined, 'Barrier'); }
        continue;
      }
      if (estDeLaPiste(b.id)) { dessinerPiste(b, { sol: SOL, haut, ajouter: (o) => decor.add(o), mat }); continue; } // la piste du Hall WBC (src/monde/piste.ts)
      if (b.vers) { arche(b); continue; }
      if (b.id === REGLES.monde.newYork.heliport.helico.id) { // l'hélicoptère du Hall WBC, posé sur son héliport
        const x = b.x, z = b.z, y = SOL, bleu = 0x1d3f7a, clair = 0xbfe3ff;
        bloc(b.l + 2.2, 0.08, b.p + 2.2, 0x4a4f5a, x, y + 0.04, z, false); // la dalle
        for (const k of [-1, 1]) bloc(0.3, 0.02, 1.9, C.blanc, x + k * 0.7, y + 0.09, z + 2.1, false); // le « H »
        bloc(1.4, 0.02, 0.3, C.blanc, x, y + 0.09, z + 2.1, false);
        for (const k of [-1, 1]) bloc(0.12, 0.12, 2.4, 0x2a2e38, x + k * 0.6, y + 0.14, z); // les patins
        bloc(1.3, 1.1, 2.1, bleu, x, y + 0.9, z); // la cabine
        bloc(1.1, 0.6, 0.7, clair, x, y + 1.05, z + 1.15, false); // la bulle vitrée
        bloc(0.3, 0.3, 2.2, bleu, x, y + 1.1, z - 2); // la poutre de queue
        bloc(0.1, 0.8, 0.5, 0xf2a93b, x, y + 1.45, z - 2.9, false); // la dérive
        bloc(0.2, 0.35, 0.2, 0x2a2e38, x, y + 1.6, z); // le mât
        bloc(4.4, 0.05, 0.28, 0x2a2e38, x, y + 1.8, z, false); // le rotor
        bloc(0.28, 0.05, 4.4, 0x2a2e38, x, y + 1.8, z, false);
        continue;
      }
      if (b.id === REGLES.tour.batiment) { // la Tour des Champions universitaires : trois volumes en retrait, couronne dorée
        const x = b.x, z = b.z, pierre = 0xd9d2c3, verre = 0x27406e, or = 0xf2a93b;
        const h1 = b.h * 0.5, h2 = b.h * 0.3, h3 = b.h * 0.2;
        bloc(b.l, h1, b.p, pierre, x, SOL + h1 / 2, z);
        bloc(b.l * 0.72, h2, b.p * 0.72, pierre, x, SOL + h1 + h2 / 2, z);
        bloc(b.l * 0.46, h3, b.p * 0.46, pierre, x, SOL + h1 + h2 + h3 / 2, z);
        for (let k = 0; k < 5; k++) { // les bandes vitrées de la façade, sur les quatre côtés
          const dx = (k - 2) * b.l * 0.18, dz = (k - 2) * b.p * 0.18;
          bloc(b.l * 0.09, h1 * 0.86, 0.1, verre, x + dx, SOL + h1 * 0.52, z + b.p / 2 + 0.03, false);
          bloc(b.l * 0.09, h1 * 0.86, 0.1, verre, x + dx, SOL + h1 * 0.52, z - b.p / 2 - 0.03, false);
          bloc(0.1, h1 * 0.86, b.p * 0.09, verre, x + b.l / 2 + 0.03, SOL + h1 * 0.52, z + dz, false);
          bloc(0.1, h1 * 0.86, b.p * 0.09, verre, x - b.l / 2 - 0.03, SOL + h1 * 0.52, z + dz, false);
        }
        bloc(b.l + 0.5, 0.5, b.p + 0.5, or, x, SOL + h1 + 0.25, z, false); // les corniches dorées
        bloc(b.l * 0.72 + 0.4, 0.4, b.p * 0.72 + 0.4, or, x, SOL + h1 + h2 + 0.2, z, false);
        bloc(b.l * 0.46 + 0.4, 0.5, b.p * 0.46 + 0.4, or, x, SOL + b.h + 0.25, z, false);
        bloc(0.35, 5, 0.35, or, x, SOL + b.h + 3, z, false); // la flèche
        bloc(b.l * 0.5, 3.2, 0.5, 0x8c1d2b, x, SOL + 1.6, z + b.p / 2 + 0.2); // le porche rouge de l'entrée, côté rue
        bloc(b.l * 0.56, 0.5, 1.6, or, x, SOL + 3.4, z + b.p / 2 + 0.6, false); // sa marquise dorée
        continue;
      }
      if (b.id.startsWith('ny-panneau-')) { // un panneau « route barrée » : un poteau, une planche rayée orange et blanc
        const enX = b.l >= b.p, large = Math.max(b.l, b.p), fin = 0.08;
        bloc(0.12, b.h, 0.12, 0x5b6470, b.x, SOL + b.h / 2, b.z);
        for (let k = 0; k < 4; k++) {
          const d = (k - 1.5) * large / 4;
          bloc(enX ? large / 4 : fin, 0.55, enX ? fin : large / 4, k % 2 ? C.blanc : 0xf2793b, b.x + (enX ? d : 0), SOL + b.h - 0.3, b.z + (enX ? 0 : d), false);
        }
        continue;
      }
      if (b.id === REGLES.monde.newYork.heliport.borne.id) { // la borne du Hall WBC : un guichet bleu à bandeau doré
        bloc(b.l, b.h, b.p, 0x1d3f7a, b.x, SOL + b.h / 2, b.z);
        bloc(b.l + 0.2, 0.35, b.p + 0.2, 0xf2a93b, b.x, SOL + b.h + 0.17, b.z);
        bloc(b.l * 0.7, b.h * 0.4, 0.06, 0xbfe3ff, b.x, SOL + b.h * 0.6, b.z - b.p / 2 - 0.03, false);
        continue;
      }
      if (b.id.startsWith('evenement-stand-') || b.id.startsWith('stand-vehicules')) { // un stand de foire (et le stand de véhicules) : comptoir, quatre poteaux, auvent rayé à ses couleurs
        bloc(b.l, 1, b.p * 0.6, C.bois, b.x, SOL + 0.5, b.z);
        for (const kx of [-1, 1]) for (const kz of [-1, 1]) bloc(0.18, b.h + 0.4, 0.18, C.tronc, b.x + kx * (b.l / 2 - 0.1), SOL + (b.h + 0.4) / 2, b.z + kz * (b.p / 2 - 0.1));
        for (let i = 0; i < 6; i++) bloc(b.l / 6, 0.12, b.p + 0.8, i % 2 ? C.blanc : couleur, b.x - b.l / 2 + (i + 0.5) * b.l / 6, SOL + b.h + 0.45, b.z, false);
        continue;
      }
      if (b.id === 'quetes' || b.id.endsWith('-panneau')) { // grand panneau en bois sur deux poteaux, feuilles épinglées
        bloc(0.25, 2.4, 0.25, C.tronc, b.x - b.l / 2 + 0.3, SOL + 1.2, b.z);
        bloc(0.25, 2.4, 0.25, C.tronc, b.x + b.l / 2 - 0.3, SOL + 1.2, b.z);
        bloc(b.l, 1.5, 0.2, couleur, b.x, SOL + 1.6, b.z);
        for (let i = 0; i < 4; i++) bloc(0.5, 0.6, 0.05, C.blanc, b.x - 1.1 + i * 0.75, SOL + 1.6 + (i % 2) * 0.2, b.z + 0.13, false);
        continue;
      }
      if (b.id === 'lettres' || b.id.endsWith('-lettres')) { // boîte aux lettres dorée sur un poteau
        bloc(0.18, 1.1, 0.18, C.tronc, b.x, SOL + 0.55, b.z);
        bloc(b.l, 0.7, b.p, couleur, b.x, SOL + 1.35, b.z);
        continue;
      }
      if (estObjetModele(b.id) && aUnModele(b.id)) { // un objet qui a son modèle 3D (le casier n° 13)
        const sol = leve;
        objetModele(b, sol, () => { const avant = [leve, courant] as const; leve = sol; courant = b.id; bloc(b.l, b.h, b.p, couleur, b.x, SOL + b.h / 2, b.z); [leve, courant] = avant; });
        continue;
      }
      if (b.rond) { // kiosque rond, toit conique
        poser(new THREE.Mesh(new THREE.CylinderGeometry(b.l / 2, b.l / 2, b.h, 20), mat(couleur)), b.x, SOL + b.h / 2, b.z);
        poser(new THREE.Mesh(new THREE.ConeGeometry(b.l / 2 + 0.5, 1.6, 20), mat(C.tapis)), b.x, SOL + b.h + 0.8, b.z);
      } else {
        bloc(b.l, b.h, b.p, couleur, b.x, SOL + b.h / 2, b.z);
        const toit = poser(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 1, 1, 4, 1), mat(b.id === 'club' ? C.or : C.toit)), b.x, SOL + b.h + 0.65, b.z);
        toit.scale.set((b.l + 0.4) * Math.SQRT1_2, 1.3, (b.p + 0.4) * Math.SQRT1_2);
        toit.rotation.y = Math.PI / 4;
      }
      const vx = Math.sign(Math.round(b.porte.x - b.x)), vz = Math.sign(Math.round(b.porte.z - b.z));
      poser(new THREE.Mesh(new THREE.BoxGeometry(vx ? 0.1 : 1.3, 2, vz ? 0.1 : 1.3), mat(C.porte, 0.6)),
        b.x + (b.rond ? vx * b.l / 2 : vx * (b.l / 2 + 0.05)), SOL + 1, b.z + (b.rond ? vz * b.l / 2 : vz * (b.p / 2 + 0.05)), false);
      if (b.id === 'boutique') for (let i = 0; i < 6; i++) { // auvent rayé rouge et blanc
        bloc(1, 0.08, b.p * 0.8 / 6, i % 2 ? C.blanc : C.rougeCoin, b.x - b.l / 2 - 0.4, SOL + 3.1, b.z - b.p * 0.4 + (i + 0.5) * b.p * 0.8 / 6, false).rotation.z = -0.35;
      }
      if (b.id === 'forge') {
        poser(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 1.6), mat(0xffa040, 0.9, 1.6)), b.x + b.l / 2 + 0.06, SOL + 2.4, b.z - 1.4, false);
        bloc(0.6, 1.6, 0.6, 0x2a2a2a, b.x - 1.4, SOL + b.h + 1.2, b.z - 1.2);
      }
      if (b.id === 'club') for (const fx of [-3.2, 3.2]) bloc(2.2, 1.6, 0.1, C.bleuCoin, b.x + fx, SOL + 2.6, b.z + b.p / 2 + 0.05, false);
      if (b.id === 'port') { // le ponton et le grand bateau
        leve = 0;
        if (T) { // dans la rade : le ponton part du rivage entre les deux petits bateaux, le grand bateau est au bout
          bloc(1.6, 0.3, 7, C.bois, b.x, SOL - 0.2, b.z + 7.6);
          bloc(4, 1.6, 10, C.blanc, b.x, 0.6, b.z + 16.2);
          bloc(3.2, 1.4, 4, C.tapis, b.x, 2.1, b.z + 15.2);
        } else {
          bloc(3, 0.3, 9, C.bois, b.x + 4, SOL - 0.2, b.z + 4.5);
          bloc(4, 1.6, 10, C.blanc, b.x + 9, 0.6, b.z + 9);
          bloc(3.2, 1.4, 4, C.tapis, b.x + 9, 2.1, b.z + 8);
        }
      }
    }
    leve = 0;
    // La nuit : une lanterne de chaque côté des portes où l'on entre, une flaque de lumière devant (src/monde/nuit.ts).
    nuitMonde.poser(lumieresDe(visibles()), (x, z) => SOL + marche(x, z), (o) => decor.add(o));
  }

  // La hauteur où poser un élément : le point le plus haut du sol sous lui (une maison ne s'enfonce pas dans la pente).
  function niveau(b: Batiment): number {
    if (!lieu.terrain) return 0;
    if (b.vers || Math.max(b.l, b.p) <= 1.5) return haut(b.x, b.z);
    return Math.max(haut(b.x, b.z), ...[-1, 1].flatMap((kx) => [-1, 1].map((kz) => haut(b.x + kx * b.l / 2, b.z + kz * b.p / 2))));
  }

  // Le sol d'une île en relief : la plage (le contour un peu élargi), l'herbe (le contour), puis chaque colline et
  // chaque sommet, modelés d'après la hauteur du sol des règles (src/moteur/relief.ts) : on marche sur ce qu'on voit.
  function solEnRelief(t: Terrain, herbe: number) {
    const trace = <F extends THREE.Path>(f: F, pts: readonly (readonly [number, number])[]): F => { pts.forEach(([x, z], i) => (i ? f.lineTo(x, -z) : f.moveTo(x, -z))); return f; };
    // Une couche de sol : le contour extrudé. Son dessus est affiné (audit vague 4) : tiré d'un bout de la côte à
    // l'autre en grands triangles, il s'enfonçait en se courbant avec le monde en boule et laissait voir la mer à
    // travers l'herbe (src/moteur/maillage.ts). Le dessous, jamais vu, n'est pas dessiné.
    const couche = (pts: readonly (readonly [number, number])[], couleur: number, bas: number, dessus: number, trou?: readonly (readonly [number, number])[]) => {
      const f = trace(new THREE.Shape(), pts);
      if (trou) f.holes.push(trace(new THREE.Path(), trou));
      const m = new THREE.Mesh(affinerSol(new THREE.ExtrudeGeometry(f, { depth: dessus - bas, bevelEnabled: false }), R.relief.mailleSol), mat(couleur));
      m.rotation.x = -Math.PI / 2;
      poser(m, 0, bas, 0, false);
    };
    // Le sable : seulement la bande du bord, sous la lisière de l'herbe (plus besoin d'un grand dessus caché sous l'herbe).
    couche(t.contour, C.sable, 0, SOL - 0.02, decalerContour(t.contour, -1.5));
    couche(decalerContour(t.contour, -0.5), herbe, 0.6, SOL - 0.01);
    // La plage : un ruban de sable qui descend du bord de la terre jusque sous l'eau (on y marche, pieds dans l'eau).
    // Le sable fonce en approchant de l'eau (sable mouillé).
    {
      const rangs = 6, large = -limitePlage() + 0.6, n = t.contour.length, pos: number[] = [], coul: number[] = [], idx: number[] = [];
      const sec = new THREE.Color(C.sable), mouille = new THREE.Color(0xc9ad72), c = new THREE.Color();
      for (let i = 0; i <= rangs; i++) for (const [x, z] of decalerContour(t.contour, (i / rangs) * large)) {
        const h = hauteurMarche(t, x, z);
        pos.push(x, SOL - 0.02 + (i === 0 ? 0 : h), z);
        c.copy(sec).lerp(mouille, Math.min(1, Math.max(0, (-h - REGLES.monde.relief.plage.descente * 0.55) / (REGLES.monde.relief.plage.descente * 0.4))));
        coul.push(c.r, c.g, c.b);
      }
      for (let i = 0; i < rangs; i++) for (let j = 0; j < n; j++) {
        const a = i * n + j, a2 = i * n + ((j + 1) % n), b = a + n, b2 = a2 + n;
        idx.push(a, b, a2, a2, b, b2);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(coul, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      // Le sens du contour change d'une île à l'autre : si le sable regarde vers le bas, on le retourne.
      if (g.getAttribute('normal').getY(0) < 0) { g.setIndex(idx.reverse()); g.computeVertexNormals(); }
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
      m.receiveShadow = true;
      decor.add(m);
    }
    const teinte = new THREE.Color();
    for (const b of t.reliefs) {
      // Un sommet est haut et raide : un maillage plus fin, pour que son sentier colle à la pente.
      const anneaux = b.type === 'sommet' ? 26 : 12, tours = b.type === 'sommet' ? 64 : 44, pos: number[] = [], coul: number[] = [], idx: number[] = [];
      const point = (d: number, a: number) => {
        // Un point qui déborderait dans l'eau est ramené sur la côte.
        const p = resterSurTerrain(t, { x: b.x + Math.cos(a) * b.rx * d, z: b.z + Math.sin(a) * b.rz * d }, 0.5), h = hauteurSol(t, p.x, p.z);
        pos.push(p.x, SOL + 0.02 + h, p.z);
        if (b.type === 'sommet') teinte.set(h < 1.6 ? herbe : h < 5.5 ? 0x7d9550 : 0x9a8468).lerp(new THREE.Color(h < 1.6 ? 0x7d9550 : h < 5.5 ? 0x9a8468 : 0xb7a488), h < 1.6 ? h / 1.6 : h < 5.5 ? (h - 1.6) / 3.9 : Math.min(1, (h - 5.5) / 3.5));
        else teinte.set(herbe).lerp(new THREE.Color(0x8fcf6a), Math.min(1, h / REGLES.monde.relief.colline) * 0.5);
        coul.push(teinte.r, teinte.g, teinte.b);
      };
      point(0, 0);
      for (let i = 1; i <= anneaux; i++) for (let j = 0; j < tours; j++) point(i / anneaux, (j / tours) * Math.PI * 2);
      for (let j = 0; j < tours; j++) idx.push(0, 1 + ((j + 1) % tours), 1 + j);
      for (let i = 1; i < anneaux; i++) for (let j = 0; j < tours; j++) {
        const a = 1 + (i - 1) * tours + j, a2 = 1 + (i - 1) * tours + ((j + 1) % tours), c = a + tours, c2 = a2 + tours;
        idx.push(a, a2, c, a2, c2, c);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(coul, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
      m.receiveShadow = true; // pas d'ombre portée : un relief qui s'ombre lui-même scintille
      decor.add(m);
    }
  }

  // Un sentier de terre battue : un seul ruban qui suit tout son tracé et la pente du sommet, découpé en petits
  // morceaux (un tous les 60 cm : il épouse la pente et se courbe avec le monde en boule). Posé un peu plus haut
  // qu'un chemin pavé : la pente d'un sommet est raide.
  function sentier(pts: readonly (readonly [number, number])[], large: number) {
    const fin: [number, number][] = [], pos: number[] = [], idx: number[] = [];
    pts.forEach(([x, z], i) => {
      if (!i) { fin.push([x, z]); return; }
      const [ax, az] = pts[i - 1], n = Math.max(1, Math.ceil(Math.hypot(x - ax, z - az) / 0.6));
      for (let k = 1; k <= n; k++) fin.push([ax + ((x - ax) * k) / n, az + ((z - az) * k) / n]);
    });
    if (fin.length < 2) return;
    fin.forEach(([x, z], i) => {
      // Le travers du ruban : perpendiculaire à la direction du sentier en ce point (entre le point d'avant et celui d'après).
      const [ax, az] = fin[Math.max(0, i - 1)], [bx, bz] = fin[Math.min(fin.length - 1, i + 1)], l = Math.hypot(bx - ax, bz - az) || 1;
      const nx = (-(bz - az) / l) * large / 2, nz = ((bx - ax) / l) * large / 2;
      pos.push(x - nx, SOL + 0.1 + haut(x - nx, z - nz), z - nz, x + nx, SOL + 0.1 + haut(x + nx, z + nz), z + nz);
      if (i < fin.length - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xc9a66b, roughness: 0.95, side: THREE.DoubleSide }));
    m.receiveShadow = true;
    decor.add(m);
  }

  // Un chemin pavé qui suit le relief, d'un point à un autre.
  function ruban(x1: number, z1: number, x2: number, z2: number, large: number, couleur: number = C.pave, leveRuban = 0.045, sansPoser = false): THREE.BufferGeometry {
    const long = Math.hypot(x2 - x1, z2 - z1), n = Math.max(1, Math.ceil(long / 0.7));
    const nx = (-(z2 - z1) / (long || 1)) * large / 2, nz = ((x2 - x1) / (long || 1)) * large / 2, pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) {
      const x = x1 + ((x2 - x1) * i) / n, z = z1 + ((z2 - z1) * i) / n;
      pos.push(x - nx, SOL + leveRuban + haut(x - nx, z - nz), z - nz, x + nx, SOL + leveRuban + haut(x + nx, z + nz), z + nz);
      if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    if (sansPoser) return g;
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.8, side: THREE.DoubleSide }));
    m.receiveShadow = true;
    decor.add(m);
    return g;
  }

  // Le point de vue d'un sommet (provisoire, en formes simples) : la plate-forme dallée, une rose des vents dorée au
  // sol (on marche dessus), des bornes de pierre tout autour sauf à l'arrivée des sentiers, et un mât à fanion pour
  // repérer le sommet de loin. `leve` est déjà à la hauteur de la plate-forme.
  function belvedere(b: Batiment, t: Terrain) {
    const bosse = t.reliefs.find((r) => r.x === b.x && r.z === b.z), pf = bosse ? plateforme(bosse) : null;
    if (!pf) return;
    aplat(disque(pf.r), 0xb9b2a3, SOL + 0.06, b.x, b.z);
    aplat(new THREE.RingGeometry(0.62, 0.8, 32), C.or, SOL + 0.08, b.x, b.z);
    for (const a of [0, Math.PI / 2]) bloc(1.9, 0.03, 0.12, C.or, b.x, SOL + 0.085, b.z, false).rotation.y = a;
    for (const a of [Math.PI / 4, -Math.PI / 4]) bloc(1.1, 0.03, 0.08, C.blanc, b.x, SOL + 0.083, b.z, false).rotation.y = a;
    const arrivees = sentiersDuTerrain(t).filter((s) => s.sommet === bosse).flatMap((s) => s.points);
    const n = Math.max(8, Math.round(pf.r * 5));
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2, x = b.x + Math.sin(a) * (pf.r + 0.2), z = b.z - Math.cos(a) * (pf.r + 0.2);
      if (arrivees.some(([sx, sz]) => Math.hypot(sx - x, sz - z) < R.relief.sentier.largeur / 2 + 0.35)) continue; // l'arrivée d'un sentier reste ouverte
      if (k === 0) { // au nord : le mât et son fanion
        if (aDecor(D3.belvedere.mat)) poserDecor3d(D3.belvedere.mat, x, SOL + leve, z, 0);
        else { bloc(0.1, 3.2, 0.1, C.tronc, x, SOL + 1.6, z); bloc(0.9, 0.5, 0.04, C.rougeCoin, x + 0.5, SOL + 2.9, z, false); }
      } else if (k === 1 && aDecor(D3.belvedere.table)) poserDecor3d(D3.belvedere.table, x, SOL + leve, z, Math.PI - a); // la table d'orientation, à côté du mât
      else if (aDecor(D3.belvedere.borne)) poserDecor3d(D3.belvedere.borne, x, SOL + leve, z, Math.PI - a);
      else bloc(0.34, 0.55, 0.34, 0x9a9488, x, SOL + 0.275, z).rotation.y = -a;
    }
  }

  // Les arbres des Caraïbes (Corentin, 09/12/2026) : cocotier penché au bord de l'eau, palmier, cactus cierge sur
  // les pentes sèches, tamarinier à la large ramure. `leve` est déjà à la hauteur du sol sous l'arbre.
  function arbreCaraibe(o: Decor) {
    const penche = (((Math.round(o.x * 7 + o.z * 13) % 9) + 9) % 9) / 9 - 0.5; // toujours le même pour un même arbre
    // Toutes les palmes d'une couronne en un seul volume (un arbre = peu d'objets à dessiner).
    const palmes = (x: number, y: number, z: number, n: number, long: number, chute: number, couleur: number) => {
      const lames: THREE.BufferGeometry[] = [];
      for (let i = 0; i < n; i++) {
        const geo = new THREE.BoxGeometry(0.5, 0.05, long);
        geo.translate(0, 0, long / 2);
        geo.rotateX(chute + (i % 2) * 0.22);
        geo.rotateY((i / n) * Math.PI * 2 + penche);
        lames.push(geo);
      }
      const couronne = mergeGeometries(lames);
      lames.forEach((g) => g.dispose());
      poser(new THREE.Mesh(couronne, mat(couleur)), x, y, z);
    };
    if (o.essence === 'cocotier') {
      const dx = penche * 1.6, tronc = poser(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, o.haut, 7), mat(0x9b7a55)), o.x + dx / 2, SOL + o.haut / 2, o.z);
      tronc.rotation.z = -Math.atan2(dx, o.haut);
      palmes(o.x + dx, SOL + o.haut, o.z, 7, 2.5, 0.45, 0x3f9a4f);
      for (const k of [-1, 1]) poser(new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), mat(0x6b4a2b)), o.x + dx + k * 0.22, SOL + o.haut - 0.25, o.z + 0.1, false);
    } else if (o.essence === 'palmier') {
      poser(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 2.4, 8), mat(0x8a6a4a)), o.x, SOL + 1.2, o.z);
      palmes(o.x, SOL + 2.4, o.z, 8, 1.9, 0.1, 0x4faa55);
      palmes(o.x, SOL + 2.5, o.z, 5, 1.4, -0.5, 0x5fbb60);
    } else if (o.essence === 'cactus') {
      const vert = 0x4f8f55;
      poser(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, o.haut, 8), mat(vert)), o.x, SOL + o.haut / 2, o.z);
      poser(new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), mat(vert)), o.x, SOL + o.haut, o.z, false);
      for (const k of [-1, 1]) {
        bloc(0.5, 0.22, 0.22, vert, o.x + k * 0.5, SOL + o.haut * (k > 0 ? 0.5 : 0.62), o.z, false);
        poser(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.8, 7), mat(vert)), o.x + k * 0.72, SOL + o.haut * (k > 0 ? 0.5 : 0.62) + 0.4, o.z);
      }
    } else { // tamarinier : tronc court et noueux, grande ramure aplatie
      poser(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.45, 2.2, 8), mat(C.tronc)), o.x, SOL + 1.1, o.z);
      const ramure = poser(new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), mat(0x3d7f45)), o.x, SOL + 3, o.z);
      ramure.scale.set(o.taille * 1.15, 1.15, o.taille * 1.15);
      const haute = poser(new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), mat(0x4c9550)), o.x + 0.5, SOL + 3.7, o.z - 0.3);
      haute.scale.set(o.taille * 0.7, 0.8, o.taille * 0.7);
    }
  }

  // Le bunker (src/moteur/corentin.ts ; provisoire, en formes simples). Un abri de béton rond, sa dalle de toit,
  // sa porte blindée côté sud (là où le joueur se place). Fermé (avant la fin du mode histoire) : la porte close,
  // un voyant rouge, et sur le toit le gros rocher et son cocotier. `ouvert` (histoire finie) : le rocher a roulé,
  // le cocotier est couché au sol, la porte est grande ouverte sur une lumière chaude, le voyant est vert.
  function bunker(b: Batiment, ouvert: boolean) {
    const sol = leve, beton = 0x8b9098, sombre = 0x6f747c, acier = 0x3a4150, face = b.z + b.l / 2;
    poser(new THREE.Mesh(new THREE.CylinderGeometry(b.l / 2, b.l / 2 + 0.1, 1.9, 20), mat(beton)), b.x, SOL + 0.95, b.z);
    poser(new THREE.Mesh(new THREE.CylinderGeometry(b.l / 2 + 0.22, b.l / 2 + 0.22, 0.22, 20), mat(sombre)), b.x, SOL + 2.01, b.z);
    bloc(1.35, 1.75, 0.34, sombre, b.x, SOL + 0.875, face - 0.1); // l'encadrement de la porte
    const voyant = ouvert ? C.vert : C.rougeCoin;
    poser(new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), mat(voyant, 0.4, 1.4)), b.x + 0.5, SOL + 1.62, face + 0.1, false);
    if (!ouvert) {
      bloc(0.95, 1.5, 0.12, acier, b.x, SOL + 0.75, face + 0.1, false); // la porte blindée, close
      poser(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 8, 20), mat(C.or, 0.4)), b.x, SOL + 0.9, face + 0.19, false); // son volant
      for (const k of [-1, 1]) bloc(0.95, 0.06, 0.14, sombre, b.x, SOL + 0.75 + k * 0.5, face + 0.11, false);
      const rocher = poser(new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), mat(0x7d838c)), b.x - 0.15, SOL + 2.6, b.z - 0.2);
      rocher.scale.set(1, 0.7, 1); rocher.rotation.set(0.1, 0.6, 0);
      leve = sol + 3.1;
      arbreCaraibe({ type: 'arbre', essence: 'cocotier', x: b.x - 0.15, z: b.z - 0.2, r: 0, taille: 1.6, haut: 4 });
      leve = sol;
      return;
    }
    // Ouvert : l'ouverture sombre, une lumière chaude au fond, le battant rabattu sur le côté.
    bloc(0.95, 1.5, 0.1, 0x0c0e12, b.x, SOL + 0.75, face + 0.08, false);
    poser(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.9, 0.04), mat(0xffd27a, 0.6, 1.1)), b.x, SOL + 0.7, face + 0.135, false);
    const battant = bloc(0.95, 1.5, 0.1, acier, b.x - 0.475 - 0.16, SOL + 0.75, face + 0.1 + 0.45, false);
    battant.rotation.y = -1.92;
    // Le rocher a roulé à côté ; le cocotier est couché derrière le bunker (pas en travers du sentier, qui part de
    // l'ouest) : son tronc au sol, ses palmes en éventail au bout.
    const rocher = poser(new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), mat(0x7d838c)), b.x + 2.4, SOL + 0.6, b.z + 0.3);
    rocher.scale.set(1, 0.7, 1); rocher.rotation.set(0.5, 0.6, 0.9);
    const tronc = poser(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.24, 4.2, 7), mat(0x9b7a55)), b.x + 0.6, SOL + 0.24, b.z - 3);
    tronc.rotation.z = -Math.PI / 2; tronc.rotation.y = -0.2;
    for (let i = 0; i < 6; i++) {
      const palme = bloc(0.5, 0.05, 2.2, 0x3f9a4f, b.x + 3, SOL + 0.12 + (i % 2) * 0.06, b.z - 2.5, false);
      palme.rotation.y = 1.9 - i * 0.45;
    }
  }

  // Un petit bateau au bord de l'île (l'Île d'événement) : une passerelle, une coque, un mât et sa voile.
  function bateau(b: Batiment) {
    const versZ = Math.sign(Math.round(b.z - b.porte.z)) || 1; // vers le large
    bloc(1.4, 0.2, 3, C.bois, b.x, SOL - 0.05, b.z + versZ * 1.2, false);
    bloc(2.6, 1, 5, C.blanc, b.x, 0.5, b.z + versZ * 5.2);
    bloc(2.2, 0.3, 4.4, C.rougeCoin, b.x, 1.05, b.z + versZ * 5.2, false);
    bloc(0.16, 4, 0.16, C.tronc, b.x, 3, b.z + versZ * 5.2);
    bloc(0.06, 2.4, 1.8, C.or, b.x, 3.6, b.z + versZ * 6.2, false);
  }

  // L'entrée d'un pont, sur une île : deux poteaux, un linteau doré, et les premières planches vers le large.
  function arche(b: Batiment) {
    const versX = Math.sign(Math.round(b.x - b.porte.x)), versZ = Math.sign(Math.round(b.z - b.porte.z)); // vers le large
    const large = Math.max(b.l, b.p);
    if (aDecor(D3.pont)) poserDecor3d(D3.pont, b.x, SOL + leve, b.z, Math.atan2(versX, versZ)); // le portique, tourné vers le large
    else {
      for (const k of [-1, 1]) bloc(0.4, PASSAGE, 0.4, C.tronc, b.x + (versX ? 0 : k * large / 2), SOL + PASSAGE / 2, b.z + (versZ ? 0 : k * large / 2));
      bloc(versX ? 0.5 : large + 0.6, 0.4, versZ ? 0.5 : large + 0.6, C.or, b.x, SOL + PASSAGE + 0.1, b.z, false);
    }
    bloc(versX ? 12 : large - 0.6, 0.2, versZ ? 12 : large - 0.6, C.bois, b.x + versX * 6, SOL - 0.1, b.z + versZ * 6, false);
    if (etiquettePont(b, LIEUX)) panneauPont(b.x - versX * 1.3 + (versX ? 0 : large / 2 + 1), b.z - versZ * 1.3 + (versZ ? 0 : large / 2 + 1), versX, versZ);
  }

  // Le panneau de bois à l'entrée d'un pont (Corentin, 10/12/2026) : un poteau et une planche taillée en flèche, qui
  // pointe vers le pont (son nom, « Pont → Île du Sable », flotte au-dessus de l'entrée).
  function panneauPont(x: number, z: number, versX: number, versZ: number) {
    bloc(0.2, 2.3, 0.2, C.tronc, x, SOL + 1.15, z);
    const fleche = new THREE.Shape();
    [[-0.95, -0.3], [0.45, -0.3], [0.45, -0.52], [1.15, 0], [0.45, 0.52], [0.45, 0.3], [-0.95, 0.3]].forEach(([a, b], i) => (i ? fleche.lineTo(a, b) : fleche.moveTo(a, b)));
    const planche = new THREE.ExtrudeGeometry(fleche, { depth: 0.12, bevelEnabled: false });
    planche.translate(0, 0, -0.06);
    // Tournée vers le pont, et un peu de biais pour qu'on voie sa face en arrivant.
    const sens = Math.atan2(-versZ, versX);
    poser(new THREE.Mesh(planche, mat(0xd9b27c, 0.8)), x, SOL + 2, z).rotation.y = sens + 0.5;
    const lisere = new THREE.ExtrudeGeometry(fleche, { depth: 0.02, bevelEnabled: false });
    lisere.scale(0.78, 0.6, 1); lisere.translate(0.02, 0, 0.065);
    poser(new THREE.Mesh(lisere, mat(C.or, 0.6)), x, SOL + 2, z, false).rotation.y = sens + 0.5;
    const dos = lisere.clone(); dos.translate(0, 0, -0.15);
    poser(new THREE.Mesh(dos, mat(C.or, 0.6)), x, SOL + 2, z, false).rotation.y = sens + 0.5;
  }

  // ---------- Un pont : des planches au-dessus de la mer, deux rambardes, ses gardiens fantômes ----------
  function construirePont(lieu: Lieu) {
    const { l, p } = lieu.limite!;
    dehors = true;
    scene.background = new THREE.Color(C.ciel);
    scene.fog = new THREE.Fog(C.ciel, 60, 140);
    aplat(disque(220), C.mer, 0);
    bloc(l + 0.6, 0.3, p + 8, C.bois, 0, SOL - 0.15, 0);
    for (let z = -p / 2; z <= p / 2; z += 2) aplat(new THREE.PlaneGeometry(l + 0.6, 0.12), C.tronc, SOL + 0.005, 0, z);
    for (const k of [-1, 1]) {
      bloc(0.15, 0.15, p + 8, C.tronc, k * (l / 2 + 0.25), SOL + 1, 0, false);
      for (let z = -p / 2 - 4; z <= p / 2 + 4; z += 4) bloc(0.25, 1.1, 0.25, C.tronc, k * (l / 2 + 0.25), SOL + 0.55, z);
    }
    for (const b of visibles()) {
      courant = b.id;
      if (b.vers || (b.plat && !b.dialogue)) { // les deux bouts : un paillasson doré et un portique
        aplat(new THREE.PlaneGeometry(b.l, 1), C.or, SOL + 0.01, b.x, b.z);
        for (const k of [-1, 1]) bloc(0.3, PASSAGE, 0.3, C.tronc, k * (l / 2 + 0.25), SOL + PASSAGE / 2, b.z);
        bloc(l + 0.8, 0.35, 0.4, C.or, 0, SOL + PASSAGE + 0.1, b.z, false);
      } else if (b.dialogue) bonhomme(b.x, b.z, COULEURS[b.id] ?? C.blanc, !!b.gardien && !b.vivant, Math.atan2(b.porte.x - b.x, b.porte.z - b.z), b.id);
    }
  }

  // ---------- L'intérieur d'un bâtiment : parquet, trois murs (le quatrième est ouvert vers la caméra), éléments ----------
  function construireSalle(lieu: Lieu) {
    dehors = false;
    scene.background = new THREE.Color(fondSalle(lieu)); // la couleur des murs, pas le vide bleu nuit (audit 2A)
    scene.fog = null;
    // Le sol, les murs, la sortie, les meubles et les personnages : src/monde/meubles.ts (données : src/monde/deco.ts).
    dessinerSalle(lieu, visibles(), {
      sol: SOL, mat, poser, element: (id) => { courant = id; }, tapis: tapisLutte,
      bonhomme: (b) => bonhomme(b.x, b.z, COULEURS[b.id] ?? C.rougeCoin, false, Math.atan2(b.porte.x - b.x, b.porte.z - b.z), b.id),
    });
  }

  // Dans le Nexus, la vue de haut se baisse un peu pour montrer l'horizon et le soleil (Corentin, 17/12/2026).
  // Vers le sud de la place, elle remonte peu à peu à sa hauteur normale : sinon elle entrerait dans les petits bâtiments.
  const cameraNexus = (c: { x: number; y: number; z: number }, vise: { z: number }) => {
    if (lieu.decor !== 'nexus') return c;
    const K = REGLES.hall.online.nexus.decor.camera, k = Math.min(1, Math.max(0, (vise.z - K.remonteDes) / K.remonteSur));
    const v = vise as { x?: number; z: number }, vx = v.x ?? c.x; // elle recule (dézoome) dans l'axe de la vue
    return { x: vx + (c.x - vx) * K.recul, y: c.y * K.recul * (K.hauteur + (1 - K.hauteur) * k), z: vise.z + (c.z - vise.z) * K.recul };
  };
  // Le Nexus WBC (16/12/2026 ; dessin : src/monde/nexus3d.ts) : une place à ciel ouvert, éclairée comme une salle.
  let animNexus: ((t: number, x: number, z: number, y: number) => void) | null = null; // la lumière qui court sur ses chemins
  function construireNexus(lieu: Lieu) {
    dehors = false;
    animNexus = dessinerNexus(lieu, { scene, sol: SOL, mat, poser, ajouter: (o) => decor.add(o), element: (id) => { courant = id; }, rendu }, visibles());
    // Ses personnages (Darius, les coachs en ligne) : leur modèle 3D, comme sur les îles.
    for (const b of visibles()) if (b.dialogue && !b.objet) { courant = b.id; bonhomme(b.x, b.z, COULEURS[b.id] ?? C.rougeCoin, false, Math.atan2(b.porte.x - b.x, b.porte.z - b.z), b.id); }
    courant = null;
  }

  // ---------- Personnage (provisoire : une capsule, et un petit repère qui montre où il regarde) ----------
  const corps = new THREE.Group();
  const capsule = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 1, 6, 12), new THREE.MeshStandardMaterial({ color: C.bleuCoin, roughness: 0.6 }));
  capsule.position.y = 0.9; capsule.castShadow = true;
  const nez = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.3), new THREE.MeshStandardMaterial({ color: C.blanc }));
  nez.position.set(0, 1.35, 0.36);
  corps.add(capsule, nez);
  // La trottinette électrique du joueur (règles : src/moteur/trottinette.ts) : un plateau, deux roues, une colonne et
  // son guidon. Provisoire, en formes simples. Cachée tant qu'il est à pied.
  const trottinette = new THREE.Group();
  {
    const noir = new THREE.MeshStandardMaterial({ color: 0x20242c, roughness: 0.6 }), vif = new THREE.MeshStandardMaterial({ color: C.or, roughness: 0.5 });
    const piece = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; trottinette.add(o); return o; };
    piece(new THREE.BoxGeometry(0.34, 0.07, 1.25), vif, 0, 0.2, 0);
    for (const z of [-0.68, 0.68]) piece(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 14), noir, 0, 0.17, z).rotation.z = Math.PI / 2;
    piece(new THREE.CylinderGeometry(0.045, 0.045, 1.25, 8), noir, 0, 0.8, 0.6).rotation.x = -0.12;
    piece(new THREE.BoxGeometry(0.8, 0.07, 0.07), noir, 0, 1.42, 0.53);
  }
  trottinette.visible = false;
  corps.add(trottinette);
  // Le quad (stand de véhicules, 14/12/2026 ; src/moteur/vehicules.ts) : en formes simples en attendant son modèle 3D :
  // une caisse, une selle, quatre grosses roues, un guidon. Peint aux couleurs de son allure.
  const quad3d = new THREE.Group();
  const caisseQuad = new THREE.MeshStandardMaterial({ color: 0xc8303f, roughness: 0.5 }), detailQuad = new THREE.MeshStandardMaterial({ color: 0xf6d27a, roughness: 0.45 });
  {
    const noir = new THREE.MeshStandardMaterial({ color: 0x20242c, roughness: 0.7 });
    const piece = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; quad3d.add(o); return o; };
    piece(new THREE.BoxGeometry(0.95, 0.32, 1.5), caisseQuad, 0, 0.55, 0);
    piece(new THREE.BoxGeometry(0.5, 0.16, 0.7), noir, 0, 0.78, -0.15);
    piece(new THREE.BoxGeometry(1.05, 0.08, 0.36), detailQuad, 0, 0.74, 0.62);
    for (const x of [-0.55, 0.55]) for (const z of [-0.55, 0.55]) piece(new THREE.CylinderGeometry(0.3, 0.3, 0.26, 14), noir, x, 0.3, z).rotation.z = Math.PI / 2;
    piece(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), noir, 0, 1, 0.5);
    piece(new THREE.BoxGeometry(0.85, 0.06, 0.06), noir, 0, 1.24, 0.5);
  }
  quad3d.visible = false;
  corps.add(quad3d);
  // Les cinq véhicules « à venir » (aperçu d'essai seulement, Corentin, 15/12/2026) : en formes simples comme le quad,
  // peints aux deux couleurs de leur allure (`couleurs[0]` : la caisse, `couleurs[1]` : les détails). La pirogue roule
  // sur la terre ferme dans l'aperçu : c'est voulu, en attendant l'eau.
  const autres: Record<string, { g: THREE.Group; caisse: THREE.MeshStandardMaterial; detail: THREE.MeshStandardMaterial }> = {};
  {
    const noir = new THREE.MeshStandardMaterial({ color: 0x20242c, roughness: 0.7 });
    const faire = (id: string, c0: number, c1: number, dessiner: (p: (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => THREE.Mesh, caisse: THREE.Material, detail: THREE.Material) => void) => {
      const g = new THREE.Group(), caisse = new THREE.MeshStandardMaterial({ color: c0, roughness: 0.5 }), detail = new THREE.MeshStandardMaterial({ color: c1, roughness: 0.45 });
      dessiner((geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; }, caisse, detail);
      g.visible = false; corps.add(g); autres[id] = { g, caisse, detail };
    };
    const roue = (p: (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => THREE.Mesh, r: number, l: number, x: number, y: number, z: number, m: THREE.Material = noir) => { p(new THREE.CylinderGeometry(r, r, l, 16), m, x, y, z).rotation.z = Math.PI / 2; };
    // Skate : une planche relevée aux deux bouts, quatre petites roues.
    faire('skate', 0xe8b64c, 0x113772, (p, caisse, detail) => {
      p(new THREE.BoxGeometry(0.42, 0.05, 1.2), caisse, 0, 0.17, 0);
      for (const z of [-0.66, 0.66]) p(new THREE.BoxGeometry(0.42, 0.05, 0.2), caisse, 0, 0.21, z).rotation.x = z > 0 ? -0.4 : 0.4;
      p(new THREE.BoxGeometry(0.3, 0.012, 0.9), detail, 0, 0.2, 0);
      for (const x of [-0.17, 0.17]) for (const z of [-0.42, 0.42]) roue(p, 0.07, 0.08, x, 0.07, z, detail);
    });
    // Vélo : deux roues, un cadre, une selle, un guidon.
    faire('velo', 0xe5394a, 0xf6d27a, (p, caisse, detail) => {
      for (const z of [-0.62, 0.62]) { const r = p(new THREE.TorusGeometry(0.36, 0.05, 8, 24), noir, 0, 0.38, z); r.rotation.y = Math.PI / 2; }
      p(new THREE.CylinderGeometry(0.045, 0.045, 1.05, 8), caisse, 0, 0.62, 0).rotation.x = Math.PI / 2 - 0.25;
      p(new THREE.CylinderGeometry(0.045, 0.045, 0.62, 8), caisse, 0, 0.62, -0.28).rotation.x = 0.35;
      p(new THREE.CylinderGeometry(0.045, 0.045, 0.75, 8), caisse, 0, 0.75, 0.55).rotation.x = -0.25;
      p(new THREE.BoxGeometry(0.2, 0.07, 0.3), noir, 0, 0.95, -0.38);
      p(new THREE.BoxGeometry(0.7, 0.06, 0.06), detail, 0, 1.12, 0.62);
    });
    // Buggy : un châssis bas, des arceaux, quatre grosses roues.
    faire('buggy', 0x2f6fd0, 0xe8b64c, (p, caisse, detail) => {
      p(new THREE.BoxGeometry(1.0, 0.2, 1.6), caisse, 0, 0.42, 0);
      p(new THREE.BoxGeometry(0.55, 0.22, 0.5), noir, 0, 0.62, -0.2);
      for (const z of [-0.45, 0.15]) {
        for (const x of [-0.42, 0.42]) p(new THREE.CylinderGeometry(0.04, 0.04, 0.8, 8), detail, x, 0.9, z);
        p(new THREE.CylinderGeometry(0.04, 0.04, 0.88, 8), detail, 0, 1.3, z).rotation.z = Math.PI / 2;
      }
      for (const x of [-0.6, 0.6]) for (const z of [-0.6, 0.6]) roue(p, 0.36, 0.3, x, 0.36, z);
    });
    // 4×4 de safari : une caisse haute couleur sable, une galerie sur le toit, quatre roues.
    faire('4x4', 0xd9b26a, 0x7a5416, (p, caisse, detail) => {
      p(new THREE.BoxGeometry(1.15, 0.55, 1.9), caisse, 0, 0.75, 0);
      p(new THREE.BoxGeometry(1.05, 0.4, 0.9), caisse, 0, 1.2, -0.3);
      p(new THREE.BoxGeometry(1.0, 0.06, 0.9), detail, 0, 1.45, -0.3);
      for (const x of [-0.48, 0.48]) p(new THREE.BoxGeometry(0.05, 0.14, 0.9), detail, x, 1.52, -0.3);
      p(new THREE.BoxGeometry(1.0, 0.25, 0.08), detail, 0, 0.6, 0.98);
      for (const x of [-0.62, 0.62]) for (const z of [-0.62, 0.62]) roue(p, 0.34, 0.26, x, 0.34, z);
    });
    // Pirogue : une coque de bois effilée, des bandes d'or, une pagaie.
    faire('pirogue', 0x8a5a2b, 0xe8b64c, (p, caisse, detail) => {
      p(new THREE.SphereGeometry(1, 20, 12), caisse, 0, 0.3, 0).scale.set(0.42, 0.24, 1.3); // la coque, effilée aux deux bouts
      p(new THREE.BoxGeometry(0.5, 0.04, 1.7), noir, 0, 0.5, 0); // le creux de la pirogue
      for (const z of [-0.6, 0, 0.6]) p(new THREE.BoxGeometry(0.82, 0.07, 0.08), detail, 0, 0.42, z);
      const pagaie = p(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 8), caisse, 0.5, 0.85, 0.2); pagaie.rotation.z = 0.9;
      p(new THREE.BoxGeometry(0.06, 0.32, 0.16), detail, 1.05, 0.45, 0.2).rotation.z = 0.9;
    });
  }
  const vifTrottinette = (trottinette.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial;
  /** Montre le véhicule pris ici, peint aux couleurs de son allure ; ou aucun. Il dit aussi au moteur lequel roule
   *  (chaque véhicule a sa vitesse). */
  const montrerVehicule = (oui: boolean) => {
    const id = oui ? vehiculeActuel(lieu) : null, c = id ? couleursVehicule(id) : null;
    reglerRoulant(id);
    quad3d.visible = id === 'quad';
    for (const [k, a] of Object.entries(autres)) {
      a.g.visible = id === k;
      if (id === k && c) { a.caisse.color.set(c[0]); a.detail.color.set(c[1]); }
    }
    trottinette.visible = !!id && id !== 'quad' && !autres[id];
    if (id === 'quad' && c) { caisseQuad.color.set(c[0]); detailQuad.color.set(c[1]); }
    if (id && id !== 'quad' && !autres[id]) vifTrottinette.color.set(c?.[0] ?? C.or);
  };
  // Le parachute (src/moteur/parachute.ts) : une toile en fuseaux de deux couleurs (celles de l'allure choisie) et ses
  // suspentes, au-dessus du joueur. Rangée tant qu'il ne vole pas. Mesures en mètres (le corps est à l'échelle E).
  const voile = new THREE.Group();
  const matsToile = [new THREE.MeshStandardMaterial({ color: C.or, roughness: 0.55, side: THREE.DoubleSide }), new THREE.MeshStandardMaterial({ color: 0x113772, roughness: 0.55, side: THREE.DoubleSide })];
  {
    const T = R.parachute.toile, n = T.fuseaux, r = T.rayon / (R.personnage.hauteur / 1.9), h = T.hauteur / (R.personnage.hauteur / 1.9);
    for (let i = 0; i < n; i++) {
      const f = new THREE.Mesh(new THREE.SphereGeometry(r, 4, 6, (i * 2 * Math.PI) / n, (2 * Math.PI) / n, 0, Math.PI * 0.36), matsToile[i % 2]);
      f.scale.y = 0.55; f.position.y = h; f.castShadow = true; voile.add(f);
    }
    const bord = r * Math.sin(Math.PI * 0.36), basBord = h + r * 0.55 * Math.cos(Math.PI * 0.36), pts: THREE.Vector3[] = [];
    for (let i = 0; i < n; i += 2) { const a = (i * 2 * Math.PI) / n; pts.push(new THREE.Vector3(0, 1.25, 0), new THREE.Vector3(Math.cos(a) * bord, basBord, Math.sin(a) * bord)); }
    voile.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xfff3c4 })));
  }
  voile.visible = false;
  corps.add(voile);
  let aParachute = false; // le joueur a le parachute (src/moteur/equipements.ts ; la page le dit)
  let roule = false; // le joueur est sur sa trottinette
  let refusPirogue: string | null = null; // la pirogue n'a pas pu monter ou descendre : la phrase à montrer
  let lacPirogue: LacPirogue | null = null; // la pirogue est sur un lac de Central Park (sinon en mer)
  const enPirogue = () => roule && vehiculeRoulant() === 'pirogue'; // sur l'eau (src/moteur/pirogue.ts)
  let court = false; // le bouton COURIR est allumé
  corps.scale.setScalar(E);
  corps.position.y = SOL;
  corps.rotation.order = 'YXZ'; // il se tourne, puis se penche (action de lutte)
  scene.add(corps);
  // Le modèle 3D du joueur (Corentin, 10/12/2026 : celui de Cocoach). S'il ne charge pas, la capsule reste.
  // Avec un skin (src/moteur/skins.ts), c'est le modèle de la personne ; `habiller` le change sans quitter le monde.
  let modeleJoueur: THREE.Object3D | null = null, pantinJoueur: Pantin | null = null, animJoueur: Animateur | null = null, yModele = 0, pasJoueur = 0;
  let nomModeleJoueur: string | null = null, teteModeleJoueur: string | null = null, modeleVoulu = '';
  const poserModeleJoueur = (g: THREE.Group, nom: string) => {
    const boite = new THREE.Box3().setFromObject(g);
    g.scale.setScalar(HAUTEUR_PERSONNAGE / (boite.max.y - boite.min.y) / E);
    yModele = -boite.min.y * g.scale.y; g.position.y = yModele;
    g.traverse((o) => { o.castShadow = true; });
    if (modeleJoueur) corps.remove(modeleJoueur);
    pantinJoueur = pantinDe(g); modeleJoueur = g; nomModeleJoueur = nom; animJoueur = null;
    animateurDe(g).then((a) => { if (modeleJoueur === g) animJoueur = a; });
    capsule.visible = false; nez.visible = false;
    corps.add(g);
    silhouetter(g); // nouveau style : le joueur reste visible derrière un décor (src/monde/style.ts)
  };
  const modeleHabituel = REGLES.monde.modeles.joueur;
  /** Le joueur prend ce modèle. S'il ne charge pas : son modèle habituel ; sinon le dessin en place reste. */
  const habiller = (nom: string) => {
    if (nom === modeleVoulu) return;
    modeleVoulu = nom;
    chargerModeleNomme(nom)
      // REGLES.skins.tete : 'skin' = le personnage entier ; 'joueur' = le joueur garde sa tête (modèles à pièces seulement).
      .then((g) => (nom !== modeleHabituel && REGLES.skins.tete === 'joueur'
        ? chargerModele(MODELE_JOUEUR).then((moi) => ({ g, pose: nom, tete: grefferTete(g, moi) ? modeleHabituel : nom }), () => ({ g, pose: nom, tete: nom }))
        : { g, pose: nom, tete: nom }), () => chargerModele(MODELE_JOUEUR).then((g) => ({ g, pose: modeleHabituel, tete: modeleHabituel })))
      .then((r) => { if (modeleVoulu === nom) { poserModeleJoueur(r.g, r.pose); teteModeleJoueur = r.tete; } }) // un autre skin a été choisi entre-temps : on laisse
      .catch(() => { /* le dessin provisoire reste */ });
  };
  habiller(options.modeleJoueur?.(NOMS_MODELES) ?? modeleHabituel);
  // L'action de lutte en cours (règles : src/moteur/action-monde.ts). `ecart`, `angle` : la distance et la direction
  // du joueur vers le personnage au départ ; `instant` : posée à cet instant (essais), sinon elle suit l'horloge.
  // `x`, `z` : la place du joueur au départ. Le relevé (`releve`, posé à la fin de l'action) : le plan des deux, la
  // pose de départ de chacun et l'endroit où il sera debout ; `place` : là où le joueur reste une fois relevé (là où
  // il s'est relevé ; Corentin, 10/12/2026). `libre` : le joueur est relevé, il a repris la main ; le personnage finit
  // de se relever tout seul. `seul` : le personnage n'est plus là. `parle` : appelée une fois, quand le personnage
  // commence à se relever (il dit sa phrase pendant qu'il se relève) ; `dit` : c'est fait.
  let actionJouee: { action: string; tete: (typeof tetes)[number]; debut: number; ecart: number; angle: number; face?: number; x: number; z: number; instant?: number; fin: (ok: boolean) => void; libre?: boolean; seul?: boolean; parle?: () => void; dit?: boolean;
    solide?: { memoire: MemoireSolide; quand: number };
    releve?: { debut: number; plan: PlanReleve; place: { x: number; z: number }; attaquant: { depart: PoseReleve; x: number; z: number }; defenseur: { depart: PoseReleve; x: number; z: number } } } | null = null;
  /** Le joueur n'a pas la main : l'action se joue, ou il se relève. */
  const tenu = () => !!actionJouee && !actionJouee.libre;
  const AXE_X = new THREE.Vector3(1, 0, 0), AXE_Y = new THREE.Vector3(0, 1, 0), quart = new THREE.Quaternion();
  /** Tourne un corps : il fait face à `angle`, se penche de `penche`, et roule sur lui-même de `roule`. */
  const orienter = (o: THREE.Object3D, angle: number, penche: number, roule = 0) => {
    o.quaternion.setFromAxisAngle(AXE_Y, angle).multiply(quart.setFromAxisAngle(AXE_X, penche));
    if (roule) o.quaternion.multiply(quart.setFromAxisAngle(AXE_Y, roule));
  };
  // Pour les essais : un corps est debout (droit, les pièces à peu près au repos).
  const droit = (o: THREE.Object3D | undefined, pantin: Pantin | null | undefined) => !!o && quart.copy(o.quaternion) && AXE_Y.clone().applyQuaternion(quart).y > 0.995 && (!pantin || Object.values(pantin.pieces).every((p) => Math.abs(p.o.rotation[p.axe] - p.repos) < 0.6));
  let dernierPnj: (typeof tetes)[number] | null = null;
  let viseeAction: string | null = null, actionsJouees = 0;
  const decalVue = { x: 0, z: 0 }; // pendant l'action, la vue glisse du joueur vers le personnage qui tombe
  const finirAction = (ok: boolean) => {
    const a = actionJouee;
    if (!a) return;
    actionJouee = null;
    if (!a.libre) { corps.rotation.set(0, perso.angle, 0); if (pantinJoueur) poserPantin(pantinJoueur); }
    if (a.tete.corps) a.tete.corps.rotation.set(0, a.tete.angle, 0);
    if (a.tete.pantin) poserPantin(a.tete.pantin);
    if (ok) actionsJouees++;
    a.fin(ok);
  };
  // La phrase d'un personnage, dans une bulle au-dessus de lui.
  const replique = document.createElement('div');
  replique.className = 'monde-replique';
  replique.hidden = true;
  replique.setAttribute('role', 'status');
  conteneur.append(replique);
  let repliqueDe: { tete: (typeof tetes)[number]; fin: number; dessous?: boolean } | null = null;
  // La garde pour rire d'un personnage (il fait semblant de vouloir lutter) : qui, et depuis quand.
  let semblantDe: { tete: (typeof tetes)[number]; debut: number; instant?: number } | null = null;
  let perso: Personnage = nouveauPersonnage();
  const vise = new THREE.Vector3();
  let solVu = 0; // la hauteur du sol sous le joueur, suivie en douceur par la caméra
  let zoomEssai: number | null = null; // essais : la distance de la caméra de suivi, forcée (photos de poses)
  let approcheCamera = 0; // de combien (0 à 1) la caméra de suivi s'est rapprochée du joueur pour le voir par-dessus une butte
  let leveeCamera = 0; // de combien la caméra de suivi est montée pour que son regard passe au-dessus du terrain
  // La caméra de suivi (règles : src/moteur/camera-suivi.ts). Le robot de test garde la vue de haut et le monde plat
  // (le plus léger), sauf quand il vient essayer cette caméra (window.__robotCamera, posé par essai.mjs : CAMERA=1).
  const S3 = R.camera.suivi3e;
  let reglages: ReglagesMonde = leger && !(window as unknown as { __robotCamera?: boolean }).__robotCamera ? { camera: 'haut', forme: 'plat', style: 'simple' } : options.reglages ?? reglagesMondeDefaut();
  let lacet = LACET_NORD, tangage: number = S3.tangage;
  // Le deuxième doigt, qui tient la caméra. `retour` : il vient d'être lâché, la caméra revient dans le dos du joueur.
  const regard = { actif: false, id: -1, x: 0, y: 0, retour: false };

  // ---------- Lieu actuel, noms flottants, bulle d'interaction, boîte de dialogue ----------
  let lieu: Lieu = LIEUX.ile;
  let etiquettes: { b: Batiment; e: HTMLElement; pos: THREE.Vector3; x: number; y: number; y0: number; pnj?: { nom: string; role: string | null } }[] = [];
  // Le cartouche d'un personnage (prénom en or, petit rôle dessous ; REGLES.monde.etiquette.pnj).
  const remplirPnj = (e: HTMLElement, p: { nom: string; role: string | null }) => {
    e.replaceChildren(Object.assign(document.createElement('b'), { className: 'me-nom', textContent: p.nom }));
    if (p.role) e.append(Object.assign(document.createElement('span'), { className: 'me-role', textContent: p.role }));
  };
  const bulle = document.createElement('button');
  bulle.type = 'button';
  bulle.className = 'monde-bulle';
  bulle.hidden = true;
  conteneur.append(bulle);
  const fleche = document.createElement('div');
  fleche.className = 'monde-fleche';
  fleche.hidden = true;
  fleche.setAttribute('aria-hidden', 'true');
  conteneur.append(fleche);
  let flecheVisible = false;
  // « Y aller » de la Carte en grand : la flèche mène à cet élément jusqu'à ce que le joueur soit devant (ou change de lieu).
  let guide: string | null = null;
  let devant: Batiment | null = null;
  let fige = false;
  // Celui à qui le joueur parle : l'élément devant lui quand la fenêtre s'est ouverte (les gestes : src/moteur/animations-monde.ts).
  let interlocuteur: Batiment | null = null;
  let zoom = 1; // le zoom de la scène (1 = normal), voir zoomVoulu
  let alertes = new Set<string>();
  const noms = new Map<string, string>(); // un nom qui change (le personnage du Défi du jour)
  let fete = 0; // le personnage saute de joie jusqu'à cet instant
  let holoSuivi: { e: HTMLElement; pres: string | null } | null = null; // l'hologramme de JARVIS devant un endroit fermé
  const marquer = () => etiquettes.forEach((t) => t.e.classList.toggle('alerte', alertes.has(t.b.id)));
  // Les signes du guidage au-dessus des têtes (Corentin, 12/12/2026 ; règles : src/moteur/missions.ts) : « ! » doré
  // (mission principale), « ! » argenté (quête secondaire suivie), « ? » (revenir voir quelqu'un). Visibles de plus loin
  // que les noms (REGLES.missions.distanceSigne) ; posés au-dessus du nom quand il est affiché.
  let signes: Record<string, 'principale' | 'secondaire' | 'rendre'> = {};
  let elSignes: { t: (typeof etiquettes)[number]; e: HTMLElement }[] = [];
  const poserSignes = () => {
    elSignes.forEach((x) => x.e.remove());
    elSignes = etiquettes.filter((t) => signes[t.b.id]).map((t) => {
      const e = document.createElement('div'), sorte = signes[t.b.id];
      e.className = `monde-signe signe-${sorte}`;
      e.textContent = sorte === 'rendre' ? '?' : '!';
      e.setAttribute('aria-hidden', 'true');
      e.dataset.signe = t.b.id;
      e.hidden = true;
      conteneur.append(e);
      return { t, e };
    });
  };

  // ---------- Un élément qui s'ouvre (coffre, boîte aux lettres) : il sursaute, son dessus se soulève, une lueur dorée
  // en sort. Il reste ouvert jusqu'à `refermer`. Renvoie l'endroit de l'écran d'où la récompense jaillit.
  // Un objet qui a son modèle 3D (le casier n° 13) : c'est sa porte qui tourne sur sa charnière (`porte`).
  let ouvert: { debut: number; tous: THREE.Mesh[]; dessus: THREE.Mesh; y0: number; lueur: THREE.Mesh; porte?: THREE.Object3D; angle?: number } | null = null;
  function refermer() {
    if (!ouvert) return;
    ouvert.tous.forEach((m) => m.scale.setScalar(1));
    ouvert.dessus.position.y = ouvert.y0;
    ouvert.dessus.rotation.z = 0;
    if (ouvert.porte) ouvert.porte.rotation.y = 0;
    scene.remove(ouvert.lueur);
    ouvert.lueur.geometry.dispose();
    (ouvert.lueur.material as THREE.Material).dispose();
    ouvert = null;
  }
  function ouvrir(id: string): Promise<{ x: number; y: number } | null> {
    refermer();
    const modele = modelesObjets.get(id), tous = modele ? [] : volumes.get(id) ?? [];
    if (!tous.length && !modele) return Promise.resolve(null);
    // Avec un modèle : rien ne se soulève (`dessus` n'est qu'un repère, jamais dessiné, au milieu de l'objet).
    const dessus = modele ? new THREE.Mesh() : tous.reduce((a, m) => (m.position.y > a.position.y ? m : a));
    if (modele) dessus.position.set(modele.o.position.x, modele.o.position.y + modele.h * 0.5, modele.o.position.z);
    const lueur = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffd76a, transparent: true, opacity: 0.9, depthWrite: false }));
    lueur.position.set(dessus.position.x, dessus.position.y + 0.2, dessus.position.z);
    scene.add(lueur);
    ouvert = { debut: performance.now(), tous, dessus, y0: dessus.position.y, lueur, porte: modele?.porte, angle: R.modeles.objets[id]?.ouverture };
    return new Promise((fini) => setTimeout(() => {
      if (!ouvert) return fini(null);
      const p = ouvert.lueur.position.clone().project(camera);
      fini({ x: ((p.x + 1) / 2) * largeur, y: ((1 - p.y) / 2) * hauteur });
    }, R.recompense.ouvertureMs));
  }
  function animerOuverture(maintenant: number) {
    if (!ouvert) return;
    const t = Math.min(1, (maintenant - ouvert.debut) / R.recompense.ouvertureMs);
    const doux = 1 - (1 - t) * (1 - t);
    const saut = 1 + 0.14 * Math.sin(Math.PI * t);
    ouvert.tous.forEach((m) => m.scale.setScalar(m === ouvert!.dessus ? 1 : saut));
    ouvert.dessus.position.y = ouvert.y0 + 0.55 * doux;
    ouvert.dessus.rotation.z = 0.45 * doux;
    if (ouvert.porte) ouvert.porte.rotation.y = (ouvert.angle ?? 0) * doux;
    ouvert.lueur.scale.setScalar(0.3 + 1.5 * doux + (t >= 1 ? 0.12 * Math.sin(maintenant / 260) : 0));
    (ouvert.lueur.material as THREE.MeshBasicMaterial).opacity = 0.9 - 0.45 * doux;
  }

  // Le point visé par la caméra vue de haut. Dans une salle fermée, elle s'arrête avant de montrer le dehors (sous le
  // seuil, au-delà des murs des côtés) : src/moteur/cadrage-salle.ts.
  const cibleVue = (x: number, z: number, zoom: number) => (lieu.limite && lieu.decor !== 'pont' ? cadrageSalle({ x, z }, lieu.limite, zoom, camera.aspect) : { x, z });
  function placer(x: number, z: number) {
    perso = { ...perso, x, z, vitesse: 0 };
    zoom = zoomVoulu(perso, presents, false, !!lieu.limite);
    const t = cibleVue(x, z, zoom), c = cameraNexus(placeCamera(t, zoom), t);
    camera.position.set(c.x, c.y, c.z);
    solVu = marche(x, z);
    camera.position.y += solVu;
    vise.set(t.x, SOL + solVu, t.z);
    courbe.centre.value.set(x, z);
  }
  let reculVille = 1; // la part du recul de la caméra en ville (src/moteur/ville.ts, vueDegagee)
  let origine: string | null = null; // la grande carte d'où le joueur est entré (src/moteur/position.ts)
  function charger(id: string, ou?: { x: number; z: number }) {
    lieu = LIEUX[id] ?? LIEUX.ile;
    origine = origineApres(origine, lieu);
    if (!peutRouler(lieu) || vehiculeRoulant() === 'pirogue') { roule = false; lacPirogue = null; montrerVehicule(false); } // on range le véhicule là où il ne roule pas (la pirogue, à chaque voyage : on arrive à pied)
    // Les personnages qui se sont promenés reviennent à leur point d'apparition.
    for (const b of lieu.objets) {
      const a = apparitions.get(b);
      if (a) { b.x = a.x; b.z = a.z; b.porte = { x: a.px, z: a.pz }; }
      else if (zonePnj(b, lieu) || b.coureur) apparitions.set(b, { x: b.x, z: b.z, px: b.porte.x, pz: b.porte.z });
    }
    presents = visibles();
    durs = [...presents, ...mursDe(lieu)];
    obstacles = decorDuLieu(lieu);
    vert = auSol(); // un nouveau lieu : les pieds sur terre
    // Les matières d'un modèle 3D lui sont propres : on les libère avec lui.
    [...tetes.map((t) => t.corps), ...[...modelesObjets.values()].map((m) => m.o)].forEach((c) => c?.traverse((o) => { const m = (o as THREE.Mesh).material; (Array.isArray(m) ? m : m ? [m] : []).forEach((x) => x.dispose()); }));
    decor.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    scene.remove(decor);
    decor = new THREE.Group();
    scene.add(decor);
    refermer();
    finirAction(false); dernierPnj = null; repliqueDe = null; replique.hidden = true; semblantDe = null;
    volumes.clear(); modelesObjets.clear();
    tetes = [];
    mer = null;
    nuitMonde.poser({ lampes: [], flaques: [] }, () => 0, () => {}); // les lampes du lieu d'avant sont parties avec son décor
    animNexus = null;
    if (lieu.decor === 'pont') construirePont(lieu); else if (lieu.decor === 'nexus') construireNexus(lieu); else if (lieu.limite) construireSalle(lieu); else construireIle(lieu);
    // Le style du monde (réglage du joueur ; src/monde/style.ts) : posé par-dessus le lieu qu'on vient de dessiner.
    if (styleDessine(reglages, leger) === 'nouveau') poserStyle({ rendu, soleil, decor, lieu, volumes, courber, sol: SOL, haut, plantes: obstacles });
    else oterStyle(rendu, soleil);
    releverEaux(); cielVu = 0; // la teinte de la nuit, tout de suite
    courant = null;
    etiquettes.forEach((t) => t.e.remove());
    etiquettes = visibles().filter((b) => !b.sortie && !(b.vers && b.plat)).map((b) => {
      const e = document.createElement('div');
      e.className = 'monde-etiquette';
      const pnj = b.dialogue && !b.objet ? etiquettePnj(b.id, noms.get(b.id) ?? b.nom) : undefined;
      if (pnj) { e.classList.add('parle', 'pnj'); remplirPnj(e, pnj); } else e.textContent = noms.get(b.id) ?? etiquettePont(b, LIEUX) ?? b.nom;
      e.hidden = true;
      conteneur.append(e);
      const y0 = SOL + Math.max(b.h, b.dialogue && !b.objet ? 2.2 * E : 0.6) + (lieu.limite ? 0.7 : 1.1);
      return { b, e, pos: new THREE.Vector3(b.x, y0 + niveau(b), b.z), x: 0, y: 0, y0, pnj };
    });
    // La promenade des personnages : chacun sa zone autour de son point d'apparition.
    for (const t of tetes) {
      const b = lieu.objets.find((o) => o.id === t.id), zone = b ? zonePnj(b, lieu) : null;
      if (!b || (!zone && !b.coureur)) continue;
      t.b = b;
      // Le personnage d'événement fait le tour de l'île ; les autres se promènent dans leur zone.
      if (zone) { t.zone = zone; t.etat = departPnj(b, t.face, hasardPnj); }
      else { t.circuit = circuitDe(lieu.id, lieu); t.tour = departTour(b, t.circuit, hasardPnj); }
      t.porte = { x: b.porte.x - b.x, z: b.porte.z - b.z };
      const et = etiquettes.find((q) => q.b === b);
      t.nom = et?.pos; t.nomY = et?.y0;
    }
    if (devant) options.devant?.(null);
    devant = null; bulle.hidden = true;
    marquer();
    poserSignes();
    perso = { ...nouveauPersonnage(), angle: Math.PI };
    lacet = LACET_NORD; tangage = S3.tangage; regard.actif = false; regard.retour = false;
    courberTout();
    placer((ou ?? lieu.depart).x, (ou ?? lieu.depart).z);
    zoneE = arriverZone(perso, presents); // la porte par laquelle on arrive ne se réarme que si l'on s'en éloigne
    options.surLieu?.(lieu.nom, lieu.id);
  }
  const agir = () => {
    const b = devant;
    if (!b || modeBulle === 'parachute' || modeBulle === 'redescendre') return; // en l'air, le gros bouton sert au parachute
    if (ouvreFenetre(b)) return options.ouvrir?.(b);
    if (b.interieur && LIEUX[b.interieur]) charger(b.interieur);
    else if (b.sortie || b.vers) { // dehors, un pas devant la porte du bâtiment ; ou de l'autre côté d'un passage
      // Entré depuis une grande carte (New York) : on ressort sur elle, devant le même bâtiment.
      const prevue = b.vers ?? lieu.dehors, cible = prevue && sortieVers(prevue, origine, (l, o) => !!LIEUX[l]?.objets.some((x) => x.id === o));
      const dehors = cible && LIEUX[cible.lieu]?.objets.find((o) => o.id === cible.objet);
      if (!cible || !dehors) return charger('ile');
      const dx = dehors.porte.x - dehors.x, dz = dehors.porte.z - dehors.z, d = Math.hypot(dx, dz) || 1;
      charger(cible.lieu, { x: dehors.porte.x + (dx / d) * 1.2, z: dehors.porte.z + (dz / d) * 1.2 });
    }
  };
  bulle.addEventListener('click', agir);
  // Le gros bouton en mode « Sauter » : il réagit dès le toucher (le pouce gauche peut faire marcher en même temps) ;
  // au clavier, le « click » suffit. Un second appui en l'air fait grimper.
  let modeBulle: '' | 'action' | 'saut' | 'parachute' | 'redescendre' = '';
  const S_SAUT = R.saut, BASE = (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? './';
  const PICTO_SAUT = '<svg class="mb-picto" viewBox="0 0 48 48" aria-hidden="true"><path d="M10 38h28" stroke="#fff3c4" stroke-width="4" stroke-linecap="round"/><path d="M14 30c4-14 16-14 20 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M29 22l5 8 6-6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="11" r="4.5" fill="#fff"/></svg>';
  const montrerSauter = () => {
    bulle.innerHTML = `<img class="mb-picto" src="${BASE}${S_SAUT.image}" alt=""><span>${S_SAUT.mot}</span>`;
    bulle.querySelector('img')?.addEventListener('error', (e) => { (e.target as HTMLElement).outerHTML = PICTO_SAUT; }, { once: true });
    bulle.setAttribute('aria-label', S_SAUT.mot);
  };
  // Le parachute : en tombant d'assez haut, le gros bouton devient « Parachute », puis « Redescendre » en vol.
  const P_VOL = R.parachute;
  const PICTO_VOL = '<svg class="mb-picto" viewBox="0 0 48 48" aria-hidden="true"><path d="M6 22a18 14 0 0 1 36 0z" fill="#fff"/><path d="M8 22l16 16 16-16M18 22l6 16 6-16" fill="none" stroke="#fff3c4" stroke-width="2.5"/></svg>';
  const montrerVol = (b: Exclude<BoutonVol, null>) => {
    const mot = b === 'parachute' ? P_VOL.mots.ouvrir : P_VOL.mots.redescendre, img = b === 'parachute' ? P_VOL.images.ouvrir : P_VOL.images.redescendre;
    bulle.innerHTML = `<img class="mb-picto" src="${BASE}${img}" alt=""><span>${mot}</span>`;
    bulle.querySelector('img')?.addEventListener('error', (e) => { (e.target as HTMLElement).outerHTML = PICTO_VOL; }, { once: true });
    bulle.setAttribute('aria-label', mot);
  };
  const sauter = (e: Event) => {
    if (modeBulle !== 'saut' && modeBulle !== 'parachute' && modeBulle !== 'redescendre') return;
    if (fige || roule || tenu()) return;
    if (!appuiBascule(e.type, (e as MouseEvent).detail)) return;
    if (modeBulle === 'parachute') { vert = ouvrirParachute(vert, aParachute, videDevant()); return; }
    if (modeBulle === 'redescendre') { vert = redescendre(vert); return; }
    if (devant) return;
    vert = appuyerSauter(vert, perso, perso.angle, perchoirs());
  };
  bulle.addEventListener('pointerdown', sauter);
  bulle.addEventListener('click', sauter);

  // ---------- Les toits de New York (Corentin, 14/12/2026 ; règles : src/moteur/toits.ts) ----------
  // Devant un grand immeuble, le bouton « Toit » fait monter par l'ascenseur ; sur son toit, « Ascenseur » fait
  // redescendre. Une chute de haut sans parachute ouvert écrase le joueur au sol : il reste allongé, puis se relève.
  const boutonToitEl = document.createElement('button');
  boutonToitEl.type = 'button';
  boutonToitEl.className = 'monde-toit';
  boutonToitEl.hidden = true;
  (conteneur.parentElement ?? conteneur).append(boutonToitEl); // sur l'écran du monde, au-dessus de COURIR
  let modeToit: 'monter' | 'descendre' | null = null;
  let allonge = false; // le corps est (encore un peu) couché après la chute
  let picChute: number | null = null, ecraseDepuis = -Infinity; // la hauteur d'où il tombe ; l'instant de l'écrasement
  const ecraseLa = () => performance.now() - ecraseDepuis < R.toits.chute.dureeMs;
  const montrerToit = (m: 'monter' | 'descendre' | null) => {
    if (m === modeToit) return;
    modeToit = m; boutonToitEl.hidden = !m;
    if (!m) return;
    const M = R.toits[m];
    boutonToitEl.innerHTML = `<img src="${BASE}${M.image}" alt=""><span>${M.mot}</span>`;
    boutonToitEl.setAttribute('aria-label', M.aide);
  };
  const prendreAscenseur = (e: Event) => {
    if (!appuiBascule(e.type, (e as MouseEvent).detail) || fige || !lieu.ville || !modeToit) return;
    const im = lieu.ville.immeubles;
    if (modeToit === 'monter') {
      const b = immeubleDevant(im, perso); if (!b) return;
      const t = pointSurToit(b, perso, durs.filter((d) => d.id.startsWith('ville-toit-'))); // pas dans un réservoir
      perso = { ...perso, x: t.x, z: t.z, vitesse: 0 };
      vert = { etat: 'perche', y: t.y, vy: 0, grimpe: null, secondFait: false };
    } else {
      const b = immeubleSous(im, perso, vert.y); if (!b) return;
      const p = pointAuPied(b, perso);
      perso = { ...perso, x: p.x, z: p.z, vitesse: 0 };
      vert = auSol();
    }
    picChute = null; solVu = marche(perso.x, perso.z) + vert.y;
    montrerToit(null); options.ascenseur?.();
  };
  boutonToitEl.addEventListener('pointerdown', prendreAscenseur);
  boutonToitEl.addEventListener('click', prendreAscenseur);

  // ---------- La zone d'entrée devant une porte (Corentin, 10/12/2026 ; règles : src/moteur/entree-zone.ts) ----------
  // Un rond au sol devant la porte, qui se remplit comme une jauge : plein, le joueur passe la porte (comme le bouton).
  // Le robot de test garde le bouton seul (il se pose sur les portes pour le lire), sauf window.__robotZone.
  const ZE = R.zoneEntree, QUARTIERS = 48;
  const sansZone = leger && !(window as unknown as { __robotZone?: boolean }).__robotZone;
  let zoneE = zoneVide();
  const rondZone = new THREE.Group();
  {
    const plat = (g: THREE.BufferGeometry, couleur: number, opacite: number, y: number) => {
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: couleur, transparent: true, opacity: opacite, depthWrite: false, side: THREE.DoubleSide }));
      m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = 2;
      rondZone.add(m);
      return m;
    };
    plat(new THREE.CircleGeometry(ZE.rayon, QUARTIERS), 0x0a1c3a, 0.28, 0);
    plat(new THREE.RingGeometry(0, ZE.rayon - 0.14, QUARTIERS, 1, Math.PI / 2, -Math.PI * 2), C.vert, 0.75, 0.01).name = 'jauge';
    plat(new THREE.RingGeometry(ZE.rayon - 0.1, ZE.rayon, QUARTIERS), C.or, 0.95, 0.02);
  }
  rondZone.visible = false;
  scene.add(rondZone);
  const jaugeRond = rondZone.getObjectByName('jauge') as THREE.Mesh;
  function animerZone(dt: number, maintenant: number) {
    const z = avancerZone(zoneE, perso, presents, Math.min(dt, 0.25), fige || sansZone);
    zoneE = z.etat;
    const montree = sansZone ? null : zoneMontree(zoneE, devant), b = montree ? presents.find((o) => o.id === montree) : null;
    rondZone.visible = !!b;
    if (b) {
      rondZone.position.set(b.porte.x, SOL + marche(b.porte.x, b.porte.z) + 0.07, b.porte.z);
      rondZone.scale.setScalar(1 + 0.03 * Math.sin(maintenant / 300));
      jaugeRond.geometry.setDrawRange(0, Math.round(jaugeZone(zoneE) * QUARTIERS) * 6);
    }
    const porte = z.entrer ? presents.find((o) => o.id === z.entrer) : null;
    if (porte) { devant = porte; agir(); }
  }

  // ---------- Doigt ----------
  const doigt = { actif: false, x0: 0, y0: 0, x: 0, y: 0, id: -1 };
  const repere = document.createElement('div');
  repere.className = 'monde-repere';
  repere.hidden = true;
  conteneur.append(repere);
  const toile = rendu.domElement;
  const commencer = (id: number, x: number, y: number) => {
    Object.assign(doigt, { actif: true, x0: x, y0: y, x, y, id });
    repere.style.left = `${x}px`; repere.style.top = `${y}px`; repere.hidden = false;
  };
  const finir = () => { doigt.actif = false; repere.hidden = true; };
  // Événements tactiles (téléphones, y compris dans une page intégrée où le défilement autour pourrait voler le geste)
  // et, sans écran tactile, la souris. Écoutés sur toute la zone du monde.
  const tactile = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const surBouton = (t: EventTarget | null) => !!(t as HTMLElement | null)?.closest?.('button, a');
  const tDebut = (e: TouchEvent) => {
    if (surBouton(e.target)) return;
    e.preventDefault();
    // Le premier doigt, où qu'il soit, fait marcher ; hors d'une salle, un deuxième doigt tient la caméra.
    for (const t of Array.from(e.changedTouches)) {
      if (!doigt.actif) commencer(t.identifier, t.clientX, t.clientY);
      else if (!fige && !regard.actif && doigtCamera(cameraDuLieu(reglages.camera, !!lieu.limite), doigt.actif)) Object.assign(regard, { actif: true, id: t.identifier, x: t.clientX, y: t.clientY, retour: false });
    }
  };
  const tBouge = (e: TouchEvent) => {
    if (!doigt.actif && !regard.actif) return;
    e.preventDefault();
    for (const t of Array.from(e.changedTouches)) {
      if (doigt.actif && t.identifier === doigt.id) { doigt.x = t.clientX; doigt.y = t.clientY; }
      else if (regard.actif && t.identifier === regard.id) {
        ({ lacet, tangage } = tournerCamera(lacet, tangage, t.clientX - regard.x, t.clientY - regard.y));
        regard.x = t.clientX; regard.y = t.clientY;
      }
    }
  };
  const tFin = (e: TouchEvent) => { for (const t of Array.from(e.changedTouches)) { if (t.identifier === doigt.id) finir(); if (regard.actif && t.identifier === regard.id) { regard.actif = false; regard.retour = true; } } };
  const appui = (e: PointerEvent) => {
    if (e.pointerType === 'touch' && tactile) return;
    if (doigt.actif || surBouton(e.target)) return;
    toile.setPointerCapture?.(e.pointerId);
    commencer(e.pointerId, e.clientX, e.clientY);
  };
  const glisse = (e: PointerEvent) => { if (doigt.actif && e.pointerId === doigt.id) { doigt.x = e.clientX; doigt.y = e.clientY; } };
  const lache = (e: PointerEvent) => { if (e.pointerId === doigt.id) finir(); };
  const zone = conteneur;
  zone.addEventListener('touchstart', tDebut, { passive: false });
  zone.addEventListener('touchmove', tBouge, { passive: false });
  zone.addEventListener('touchend', tFin);
  zone.addEventListener('touchcancel', tFin);
  zone.addEventListener('pointerdown', appui);
  window.addEventListener('pointermove', glisse);
  window.addEventListener('pointerup', lache);
  window.addEventListener('pointercancel', lache);

  // ---------- Taille de l'écran ----------
  let largeur = 1, hauteur = 1;
  // La place des boutons du haut de l'écran, mesurée de temps en temps (les noms ne passent pas dessous).
  let zoneBoutons: ZoneBoutons = R.etiquette.bandeau, zoneVue = 0;
  const mesurerZone = () => {
    const page = conteneur.parentElement, o = conteneur.getBoundingClientRect();
    const bas = (sel: string) => Math.max(0, ...[...(page?.querySelectorAll<HTMLElement>(sel) ?? [])].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect().bottom - o.top));
    const droite = Math.max(0, ...[...(page?.querySelectorAll<HTMLElement>('.monde-plan, .monde-gain') ?? [])].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect().right - o.left));
    const haut = bas('.monde-objectif, .monde-titre'), boutons = bas('.monde-plan, .monde-gain');
    zoneBoutons = haut || boutons ? { haut: haut || R.etiquette.bandeau.haut, bas: Math.max(boutons, haut), droite: droite || R.etiquette.bandeau.droite } : R.etiquette.bandeau;
    // Le bouton Montre, à droite sous le rond Carte, et les raccourcis rangés dessous : les noms ne passent pas dessous non plus.
    // Seuls comptent ceux qui descendent sous le bandeau (la Montre de l'écran Or & Émail est au-dessus : 14/12/2026).
    const droits = [...(page?.querySelectorAll<HTMLElement>('.monde-montre, .monde-raccourcis > *') ?? [])].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect()).filter((r) => r.bottom - o.top > zoneBoutons.bas);
    if (droits.length) zoneBoutons = { ...zoneBoutons, blocDroit: { gauche: Math.min(...droits.map((r) => r.left)) - o.left, bas: Math.max(...droits.map((r) => r.bottom)) - o.top } };
    // Les quêtes secondaires suivies, à gauche sous la mission principale : un bloc à gauche, pas toute la largeur.
    const suivies = [...(page?.querySelectorAll<HTMLElement>('.monde-suivies > *') ?? [])].filter((e) => e.offsetParent).map((e) => e.getBoundingClientRect());
    if (suivies.length) zoneBoutons = { ...zoneBoutons, blocGauche: { droite: Math.max(...suivies.map((r) => r.right)) - o.left, bas: Math.max(...suivies.map((r) => r.bottom)) - o.top } };
  };
  const ajuster = () => {
    largeur = conteneur.clientWidth || window.innerWidth; hauteur = conteneur.clientHeight || window.innerHeight;
    rendu.setSize(largeur, hauteur);
    camera.aspect = largeur / hauteur;
    camera.updateProjectionMatrix();
  };
  const observateur = new ResizeObserver(ajuster);
  observateur.observe(conteneur);
  ajuster();

  // ---------- Mesure de fluidité ----------
  const ips = document.createElement('div');
  ips.className = 'monde-ips';
  conteneur.append(ips);
  let images = 0, depuis = performance.now();

  // Départ : là où le joueur était, sinon sur l'île.
  const dep = options.depart && LIEUX[options.depart.lieu] ? options.depart : null;
  origine = dep?.depuis && LIEUX[dep.depuis] ? dep.depuis : null;
  charger(dep?.lieu ?? 'ile', dep ? { x: dep.x, z: dep.z } : undefined);

  // ---------- Boucle ----------
  const ecran = new THREE.Vector3();
  let avant = performance.now(), boucle = 0;
  const image = (maintenant: number) => {
    const dt = (maintenant - avant) / 1000;
    avant = maintenant;
    const libre = doigt.actif && !fige && !tenu() && !ecraseLa(); // écrasé au sol : il ne bouge plus le temps de se relever
    // Caméra de suivi : « vers le haut de l'écran » veut dire « droit devant la caméra ».
    const vue = cameraDuLieu(reglages.camera, !!lieu.limite);
    const geste = libre ? gesteSurCarte(doigt.x - doigt.x0, doigt.y - doigt.y0, vue === 'haut' ? LACET_NORD : lacet) : { dx: 0, dy: 0 };
    const pas = court ? gesteCourse(geste.dx, geste.dy) : geste; // COURIR : pleine course à pied, turbo sur la trottinette
    // En l'air ou perché, ce qui est plus bas que ses pieds ne l'arrête plus (src/moteur/saut.ts) ; il grimpe sans avancer.
    // En l'air (saut, chute, parachute), le cœur des sommets ne l'arrête plus et sa hauteur compte depuis le sol qui
    // est sous lui (src/moteur/parachute.ts) : il peut sauter dans le vide du haut d'un sommet ou d'un toit.
    const arrete = bloquants(vert.y, durs, obstacles), enVol = vert.etat === 'vol', solAvant = marche(perso.x, perso.z);
    const surLac = enPirogue() ? lacPirogue : null; // sur un lac : le lac ne l'arrête plus, la rive le garde dedans
    const avantPas = perso;
    if (vert.etat !== 'grimpe') perso = avancerSurIle(perso, pas.dx, pas.dy, dt, arrete.batiments, enLAir(vert) ? bordEnLAir(bordDe(lieu)) : enPirogue() && !surLac ? bordEnMer(bordDe(lieu), lieu.id) : bordDe(lieu), surLac ? arrete.decor.filter((d) => d.x !== surLac.x || d.z !== surLac.z) : arrete.decor, enVol ? 'vol' : roule ? (court ? 'turbo' : true) : false);
    if (lieu.decor === 'nexus' && vert.etat !== 'vol') { const q = pasNexus(avantPas, perso); perso = { ...perso, x: q.x, z: q.z }; } // un mur de terrasse : par l'escalier
    if (surLac) { const q = tenirDansLac(surLac, perso); perso = { ...perso, x: q.x, z: q.z }; }
    vert = garderAltitude(vert, solAvant, marche(perso.x, perso.z));
    if (enVol) { vert = avancerVol(vert, dt, appuiSous(perso, vert.y, perchoirs())).v; }
    else if (vert.etat !== 'sol') { const r = avancerSaut(vert, perso, dt, perchoirs()); vert = r.v; perso = { ...perso, x: r.pos.x, z: r.pos.z }; }
    voile.visible = vert.etat === 'vol';
    { // La chute (src/moteur/toits.ts) : la plus grande hauteur en l'air ; posé sans parachute ouvert, de trop haut : écrasé.
      const ici = marche(perso.x, perso.z) + vert.y;
      if (vert.etat === 'air') picChute = Math.max(picChute ?? ici, ici);
      else if (vert.etat === 'vol') picChute = null;
      else if (picChute !== null) { if (ecrase(picChute - ici, false)) { ecraseDepuis = performance.now(); options.ecrase?.(); } picChute = null; }
    }
    lacet = lacetSuivant(lacet, perso.angle, perso.vitesse > 0, dt, vue, regard.actif, regard.retour);
    tangage = tangageSuivant(tangage, dt, regard.retour && !regard.actif);
    if (regard.retour && retourFini(lacet, perso.angle, tangage)) regard.retour = false;
    const solJoueur = enPirogue() ? (lacPirogue ? R.pirogue.lacs.flotte : R.pirogue.flotte) : marche(perso.x, perso.z); // la pirogue flotte sur l'eau (un lac est au niveau du sol)
    solVu = rapprocher(solVu, solJoueur + vert.y, dt); // la caméra suit le saut en douceur
    corps.position.set(perso.x, SOL + solJoueur + vert.y, perso.z);
    corps.rotation.y = perso.angle;
    { const k = poseEcrase(performance.now() - ecraseDepuis); if (k || allonge) { corps.rotation.x = (-Math.PI / 2) * k; allonge = k > 0; } } // allongé à plat ventre, puis il se relève
    // Un modèle à squelette joue sa marche, sa course ou son attente : il ne sautille pas et ne balance pas ses pièces.
    const animeJoueur = !!animJoueur && !tenu() && !roule;
    const saut = (perso.vitesse && !roule && !animeJoueur ? Math.abs(Math.sin(maintenant / 1000 * perso.vitesse * 2.2)) * 0.12 : 0) + (roule ? 0.24 : 0)
      + (maintenant < fete ? Math.abs(Math.sin((fete - maintenant) / 150)) * 0.55 : 0);
    capsule.position.y = 0.9 + saut;
    if (modeleJoueur) modeleJoueur.position.y = yModele + saut;
    // Le modèle du joueur balance bras et jambes en marchant.
    if (animeJoueur) animJoueur!.jouer(mouvementDeplacement(vert.etat === 'vol' ? 0 : enLAir(vert) ? Math.max(perso.vitesse, R.vitesseCourse) : perso.vitesse), dt); // en l'air : la pose de course ; sous le parachute, suspendu
    else animJoueur?.arreter();
    if (pantinJoueur && !tenu() && !animeJoueur) {
      pasJoueur = perso.vitesse && !roule ? pasJoueur + perso.vitesse * dt * R.personnage.marche.cadence : 0;
      poserPantin(pantinJoueur, balancement(pasJoueur, !!perso.vitesse && !roule)); // sur la trottinette, il se tient droit
    }
    // Le zoom suit ce que fait le joueur : rapproché devant une fenêtre, plus large loin de tout.
    zoom = rapprocherZoom(zoom, zoomVoulu(perso, presents, fige || (!!devant && ouvreFenetre(devant)), !!lieu.limite) / (vert.etat === 'vol' ? R.parachute.camera : 1), dt); // en vol, la vue s'élargit
    // Pendant l'action de lutte, la vue suit les deux lutteurs (elle glisse vers le personnage, puis revient).
    {
      const a = tenu() ? actionJouee : null, cad = cadrageAction(!!a), vite = Math.min(1, dt * 5);
      const vx = a ? (a.tete.x - perso.x) * cad.vers + Math.sin(a.angle) * cad.derriere * HAUTEUR_PERSONNAGE : 0, vz = a ? (a.tete.z - perso.z) * cad.vers + Math.cos(a.angle) * cad.derriere * HAUTEUR_PERSONNAGE : 0;
      decalVue.x += (vx - decalVue.x) * vite; decalVue.z += (vz - decalVue.z) * vite;
      if (!a && Math.hypot(decalVue.x, decalVue.z) < 0.01) decalVue.x = decalVue.z = 0;
    }
    const vu = decalVue.x || decalVue.z ? { ...perso, x: perso.x + decalVue.x, z: perso.z + decalVue.z } : perso;
    if (vue === 'haut') {
      const t = cibleVue(vu.x, vu.z - decalageVue(zoom), zoom), c = cameraNexus(placeCamera(t, zoom), t);
      camera.position.set(rapprocher(camera.position.x, c.x, dt), c.y + solVu, rapprocher(camera.position.z, c.z, dt));
      vise.set(rapprocher(vise.x, t.x, dt), SOL + solVu, rapprocher(vise.z, t.z, dt));
    } else {
      // Derrière le joueur, jamais sous le relief.
      const cp = enPirogue() && zoomEssai === null ? cameraEnPirogue(tangage, zoom) : null; // sur l'eau : moins penchée, plus près
      const c = placeCameraSuivi(vu, lacet, cp?.tangage ?? tangage, cp?.zoom ?? zoomEssai ?? zoom);
      if (lieu.ville) { // en ville, la caméra ne recule pas dans un immeuble : elle se rapproche vite, s'éloigne en douceur
        const libre = vueDegagee(vu, c, mursDe(lieu));
        reculVille = libre < reculVille ? libre : rapprocher(reculVille, libre, dt);
        c.y = hauteurVue(Math.hypot(c.x - vu.x, c.z - vu.z), c.y, reculVille);
        c.x = vu.x + (c.x - vu.x) * reculVille; c.z = vu.z + (c.z - vu.z) * reculVille;
        c.vise.x = vu.x + (c.vise.x - vu.x) * reculVille; c.vise.z = vu.z + (c.vise.z - vu.z) * reculVille; // elle vise plus près du joueur
        camera.position.set(c.x, Math.max(SOL + solVu + c.y, SOL + marche(c.x, c.z) + S3.garde), c.z);
        vise.set(c.vise.x, SOL + solVu + c.vise.y, c.vise.z);
      } else {
        reculVille = 1;
        const prevue = (x: number, z: number) => Math.max(SOL + solVu + c.y, SOL + marche(x, z) + S3.garde);
        // Ni son regard : si une butte la sépare du joueur, elle se rapproche, puis monte au-dessus (très vite), et revient en douceur.
        const tete = { x: vu.x, y: SOL + Math.max(solVu, marche(vu.x, vu.z)) + S3.regard.tete, z: vu.z };
        const degagee = cameraDegagee(vu, c, prevue, tete, (x, z) => SOL + marche(x, z));
        approcheCamera = leveeSuivante(approcheCamera, 1 - degagee.recul, dt);
        leveeCamera = leveeSuivante(leveeCamera, degagee.levee, dt);
        const cx = vu.x + (c.x - vu.x) * (1 - approcheCamera), cz = vu.z + (c.z - vu.z) * (1 - approcheCamera);
        camera.position.set(cx, prevue(cx, cz) + leveeCamera, cz);
        // Rapprochée, elle vise le joueur lui-même (sinon il glisse sous la barre des menus).
        const v = Math.min(1, approcheCamera * S3.regard.viseJoueur);
        vise.set(c.vise.x + (vu.x - c.vise.x) * v, SOL + solVu + c.vise.y + (tete.y - SOL - solVu - c.vise.y) * v, c.vise.z + (vu.z - c.vise.z) * v);
      }
    }
    camera.lookAt(vise);
    // Le monde en boule suit le joueur ; sa courbure change en douceur d'un lieu à l'autre.
    const rayonIci = lieu.decor === 'nexus' ? 0 : rayonEnHauteur(rayonGlobe(reglages, !!lieu.limite, lieu.decor === 'pont'), solVu); // le Nexus reste plat : on voit l'horizon // en haut d'un sommet, on voit plus loin
    const rayon = enPirogue() ? rayonEnPirogue(rayonIci) : rayonIci; // en pirogue, le monde s'aplatit : on voit l'île du large
    courbe.centre.value.set(perso.x, perso.z);
    courbe.inv.value = rapprocher(courbe.inv.value, rayon ? 1 / rayon : 0, dt);
    if (maintenant - cielVu > 500) { cielVu = maintenant; reglerCiel(); }
    animerMer(maintenant / 1000, perso.x, perso.z);
    animNexus?.(maintenant / 1000, perso.x, perso.z, marche(perso.x, perso.z));
    cielVivant.animer(maintenant / 1000, camera, dehors && vue !== 'haut', versAstre, Math.hypot(camera.position.x - perso.x, camera.position.z - perso.z), courbe.inv.value);
    if (scene.fog instanceof THREE.Fog) { // la brume commence au-delà du joueur, quelle que soit la place de la caméra
      const recul = Math.hypot(camera.position.x - perso.x, camera.position.y - SOL, camera.position.z - perso.z);
      scene.fog.near = recul + brume.proche; scene.fog.far = recul + brume.loin;
    }
    nuitMonde.animer(maintenant / 1000, camera, dehors && vue !== 'haut', azimutAstre(versAstre));
    soleil.position.set(perso.x + versAstre.x * 45, versAstre.y * 45, perso.z + versAstre.z * 45);
    soleil.target.position.set(perso.x, 0, perso.z);
    camera.updateMatrixWorld();
    if (performance.now() - zoneVue > 1000) { zoneVue = performance.now(); mesurerZone(); courberTout(); }
    const largeurDe = (t: (typeof etiquettes)[number]) => t.pnj ? largeurPnj(t.pnj, alertes.has(t.b.id)) : largeurEtiquette(t.e.textContent ?? '', alertes.has(t.b.id));
    for (const t of etiquettes) {
      // Un personnage : son cartouche se voit de plus près et s'efface en douceur (REGLES.monde.etiquette.pnj).
      const dist = Math.hypot(perso.x - t.b.x, perso.z - t.b.z), fondu = t.pnj ? opacitePnj(dist) : 1;
      const loin = t.pnj ? fondu <= 0 : dist > R.distanceEtiquette;
      if (t.pnj) t.e.style.opacity = String(fondu);
      ecran.copy(t.pos); ecran.y -= chute(t.pos.x, t.pos.z); ecran.project(camera);
      const visible = !loin && ecran.z < 1 && Math.abs(ecran.x) < 1.1 && Math.abs(ecran.y) < 1.1;
      t.e.hidden = !visible;
      if (!visible) continue;
      // Le nom reste entier à l'écran : il glisse le long du bord quand son élément en est proche.
      const w = largeurDe(t), bord = Math.min(w / 2 + 6, largeur / 2);
      t.x = Math.min(Math.max(((ecran.x + 1) / 2) * largeur, bord), largeur - bord);
      t.y = Math.max(((1 - ecran.y) / 2) * hauteur, 90);
      if (t.pnj) { // sous les boutons du haut, le cartouche glisse juste en dessous au lieu de disparaître
        const y = glisserSousBoutons({ x: t.x, y: t.y, w }, zoneBoutons);
        if (y === null) { t.e.hidden = true; continue; }
        t.y = y;
      } else if (etiquetteSousBoutons({ x: t.x, y: t.y, w }, zoneBoutons)) { t.e.hidden = true; continue; }
      t.e.style.transform = `translate(${t.x}px, ${t.y}px) translate(-50%, -100%)`;
    }
    // Deux noms qui se chevauchent : une icône d'interaction à la place de chacun (Corentin, 08/12/2026).
    const vues = etiquettes.filter((t) => !t.e.hidden);
    const places = etiquettesSerreesPnj(vues.map((t) => ({ x: t.x, y: t.y, w: largeurDe(t), pnj: !!t.pnj, d: Math.hypot(perso.x - t.b.x, perso.z - t.b.z) })));
    vues.forEach((t, k) => { t.e.classList.toggle('serree', places[k] === 'icone'); if (places[k] === 'cache') t.e.hidden = true; });
    const serrees = places.map((p) => p === 'icone');
    // Deux icônes ne se recouvrent pas : elles s'écartent de côté.
    const icones = vues.filter((_, k) => serrees[k]), xIcones = ecarterIcones(icones);
    icones.forEach((t, k) => { if (xIcones[k] !== t.x) t.e.style.transform = `translate(${xIcones[k]}px, ${t.y}px) translate(-50%, -100%)`; });
    // Les signes : au-dessus du nom s'il est affiché, sinon au-dessus de la tête, tant que le joueur n'est pas trop loin.
    for (const { t, e } of elSignes) {
      const dessus = t.pnj && !t.e.classList.contains('serree') ? REGLES.monde.etiquette.pnj.hauteur - 4 : 26; // au-dessus du cartouche, plus haut
      if (!t.e.hidden) { e.hidden = etiquetteSousBoutons({ x: t.x, y: t.y - dessus, w: 30 }, zoneBoutons); e.style.transform = `translate(${Math.round(t.x)}px, ${Math.round(t.y - dessus)}px) translate(-50%, -100%)`; continue; }
      const loin = Math.hypot(perso.x - t.b.x, perso.z - t.b.z) > REGLES.missions.distanceSigne;
      ecran.copy(t.pos); ecran.y += REGLES.missions.signeHaut - chute(t.pos.x, t.pos.z); ecran.project(camera);
      const visible = !loin && ecran.z < 1 && Math.abs(ecran.x) < 1.05 && Math.abs(ecran.y) < 1.05;
      const sx = ((ecran.x + 1) / 2) * largeur, sy = ((1 - ecran.y) / 2) * hauteur;
      // Comme les noms : jamais sous les boutons du haut (mission, Carte, pièces, montre).
      e.hidden = !visible || etiquetteSousBoutons({ x: sx, y: sy, w: 30 }, zoneBoutons);
      if (!e.hidden) e.style.transform = `translate(${Math.round(sx)}px, ${Math.round(sy)}px) translate(-50%, -100%)`;
    }
    // Les personnages se tournent vers le joueur quand il approche, puis reprennent leur place.
    for (const t of tetes) {
      const pres = Math.hypot(perso.x - t.x, perso.z - t.z) < R.distanceRegard;
      // La promenade : il marche dans sa zone, et s'arrête quand le joueur est près de lui ou lui parle.
      if (t.b && ((t.zone && t.etat) || (t.tour && t.circuit))) {
        const b = t.b, gardien = !!b.gardien, arrete = pres || fige || devant === b || actionJouee?.tete === t || semblantDe?.tete === t, pasDeTemps = Math.min(dt, 0.1);
        const corriger = (p: { x: number; z: number }) => collisionner(p, durs.filter((o) => o !== b), bordDe(lieu), obstacles);
        let e: { x: number; z: number; angle: number; marche: boolean };
        if (t.tour && t.circuit) e = t.tour = avancerTour(t.tour, t.circuit, pasDeTemps, arrete, hasardPnj, corriger);
        else e = t.etat = avancerPnj(t.etat!, t.zone!, pasDeTemps, arrete, hasardPnj, gardien ? undefined : corriger);
        if (e.x !== t.x || e.z !== t.z) {
          t.x = e.x; t.z = e.z; t.face = e.angle;
          // Un gardien barre toujours tout son pont : seul son corps se déplace, pas sa barrière ni son point de défi.
          if (!gardien && t.porte) { b.x = e.x; b.z = e.z; b.porte = { x: e.x + t.porte.x, z: e.z + t.porte.z }; }
          if (t.nom) { t.nom.x = e.x; t.nom.z = e.z; if (t.nomY !== undefined) t.nom.y = t.nomY + haut(e.x, e.z); }
        }
        t.allure = e.marche ? (t.tour ? R.pnj.tour.vitesse : R.pnj.vitesse) : 0;
        const saut = e.marche && !t.anim ? Math.abs(Math.sin(maintenant / 1000 * (t.tour ? 11 : 7))) * (t.tour ? 0.12 : 0.07) : 0;
        const ici = haut(t.x, t.z);
        if (t.groupe) t.groupe.position.set(t.x, SOL + ici + saut, t.z);
        if (t.corps && t.yCorps !== undefined) t.corps.position.set(t.x, t.yCorps + ici + saut, t.z);
        // Un personnage qui a son modèle balance bras et jambes en se promenant, comme le joueur (sauf pendant une action de lutte).
        if (t.pantin && !t.anim && actionJouee?.tete !== t && semblantDe?.tete !== t && (e.marche || t.balance)) {
          t.pas = e.marche ? (t.pas ?? 0) + pasDeTemps * R.modeles.pasPnj : 0;
          poserPantin(t.pantin, balancement(t.pas, e.marche));
          t.balance = e.marche;
        }
      }
      // Un personnage à squelette joue sa marche ou son attente (sauf pendant une action de lutte ou sa garde pour rire).
      if (t.anim) {
        if (actionJouee?.tete === t || semblantDe?.tete === t) t.anim.arreter();
        else {
          t.gestes = gestesSuivants(t.gestes ?? sansGeste(), pres, (!!t.b && interlocuteur === t.b) || repliqueDe?.tete === t, maintenant / 1000);
          t.anim.jouer(mouvementPersonnage(t.gestes, t.allure ?? 0), Math.min(dt, 0.1));
        }
      }
      // Dans une salle, chacun respire et se balance un peu (src/moteur/pnj.ts, souffle).
      if (lieu.limite && lieu.decor !== 'pont') {
        const v = souffle(maintenant / 1000, t.id.length * 7 + t.id.charCodeAt(t.id.length - 1)), c = t.groupe ?? t.corps;
        if (c) { c.scale.y = c.scale.x * v.taille; c.rotation.z = v.penche; }
      }
      const vers = pres ? Math.atan2(perso.x - t.x, perso.z - t.z) : t.face;
      t.angle += Math.atan2(Math.sin(vers - t.angle), Math.cos(vers - t.angle)) * Math.min(1, dt * 6);
      t.nez.position.set(t.x + Math.sin(t.angle) * 0.3 * E, t.y + haut(t.x, t.z), t.z + Math.cos(t.angle) * 0.3 * E);
      t.nez.rotation.y = t.angle;
      if (t.corps) t.corps.rotation.y = t.angle;
    }
    // L'action de lutte : les deux modèles sont posés d'après la pose de l'instant (après la boucle des personnages,
    // qui les a tournés et fait respirer). L'action finit au sol ; le relevé prend la suite (src/moteur/releve.ts) :
    // l'attaquant d'abord, appuyé sur l'autre, puis celui du dessous. Le joueur reprend la main dès qu'il est relevé ;
    // le personnage finit seul, revient à sa place, et l'action est finie.
    if (actionJouee) {
      const a = actionJouee, quand = a.instant ?? (maintenant - a.debut) / 1000, T = HAUTEUR_PERSONNAGE, duree = dureeAction(a.action);
      const brute = poseAction(a.action, Math.min(quand, duree), a.ecart / T), c = a.tete.corps, sx = Math.sin(a.angle), sz = Math.cos(a.angle);
      // Corps solides : l'attaquant est arrêté au contact (repoussé, ou soulevé s'il est sur l'autre), les bras se posent au lieu de traverser.
      // D'une image à l'autre rien ne saute (la mémoire de l'image d'avant) ; figé à un instant (essais, photos) : image seule.
      const suite = (quand: number): MemoireSolide | undefined => (a.instant === undefined && a.solide && quand > a.solide.quand ? { ...a.solide.memoire, dt: Math.min(0.1, quand - a.solide.quand) } : undefined);
      const solide = brute && actionSolide(a.action) && !a.releve ? rendreSolide(brute, suite(quand)) : null, pose = solide?.pose ?? brute;
      if (solide) a.solide = { memoire: solide.memoire, quand };
      const parti = !c || !tetes.includes(a.tete);
      if (!pose) finirAction(false);
      else if (parti && a.libre) finirAction(false); // le personnage n'est plus là et le joueur est déjà debout
      else {
        const av = avanceesAction(pose, a.ecart / T);
        if (solide) av.attaquant -= solide.recule;
        // Le décalage de côté de chacun (`cote` de sa pose), en mètres : vers la gauche de l'attaquant.
        const gx = Math.cos(a.angle) * T, gz = -Math.sin(a.angle) * T, ca = pose.attaquant.cote ?? 0, cd = pose.defenseur.cote ?? 0;
        // Où est chacun pendant l'action : le joueur avance depuis sa place, le personnage recule de la sienne.
        const jx = a.x + sx * av.attaquant * T + gx * ca, jz = a.z + sz * av.attaquant * T + gz * ca, px = a.tete.x - sx * av.defenseur * T + gx * cd, pz = a.tete.z - sz * av.defenseur * T + gz * cd;
        // Le relevé commence : à la fin de l'action, ou tout de suite si le personnage n'est plus là (le joueur se relève seul).
        if (!a.releve && (quand >= duree || parti) && !(enchaineAuSol(a.action) && !parti)) {
          const debut = Math.min(quand, duree), pos = positionsA(a.action, debut);
          // L'endroit où chacun sera debout : ses pieds, décalés de ce que dit sa position (`avance`, vers son avant).
          const dA = POSES_RELEVE[pos.attaquant]?.avance ?? 0, dD = POSES_RELEVE[pos.defenseur]?.avance ?? 0;
          // L'attaquant peut finir tourné (hanché : dos à son point de départ) : il se relève dans ce sens-là et le garde.
          const fa = a.angle + (pose.attaquant.tourne ?? 0);
          a.face = fa;
          // Corps solides : le relevé repart de la pose écrite ; ce que le contact y avait changé (soulevé, bras dégagés) continue sans saut.
          if (solide && brute) a.solide = { memoire: { ...solide.memoire, d: [0, solide.monte, 0] }, quand };
          const ecrit = solide && brute ? { attaquant: { ...brute.attaquant, cote: pose.attaquant.cote }, defenseur: brute.defenseur } : pose;
          const attaquant = { depart: departReleve(ecrit.attaquant), x: jx - Math.sin(fa) * dA * T, z: jz - Math.cos(fa) * dA * T }, defenseur = { depart: departReleve(ecrit.defenseur), x: px + sx * dD * T, z: pz + sz * dD * T };
          // Le joueur reste là où il s'est relevé : juste le pas qu'il faut pour ne pas être sur la place du personnage
          // (qui y revient), dans un mur ou dans un meuble.
          const place = collisionner(placeDebout(attaquant, a, parti ? null : a.tete, (a.tete.b?.l ?? 0) / 2 + R.rayonPerso), durs.filter((o) => o !== a.tete.b), bordDe(lieu), obstacles);
          const loin = { attaquant: Math.hypot(attaquant.x - place.x, attaquant.z - place.z), defenseur: Math.hypot(defenseur.x - a.tete.x, defenseur.z - a.tete.z) };
          const seul = etapesReleve(pos.attaquant, { seul: true, distance: loin.attaquant });
          a.seul = parti;
          a.releve = { debut, place, attaquant, defenseur, plan: parti ? { attaquant: seul, defenseur: [], main: finReleve(seul), fin: finReleve(seul) } : planReleve(pos, loin) };
        }
        const r = a.releve, tr = r ? quand - r.debut : -1;
        if (!r && quand >= duree) finirAction(true); // enchaînement au sol : pas de relevé ici, l'action suivante garde la main
        else {
          // Un corps à l'instant du relevé : là où il sera debout, plus l'avancée de sa pose ; puis le retour à sa place.
          type Qui = { depart: PoseReleve; x: number; z: number };
          const instant = (etapes: EtapeReleve[], qui: Qui, face: number, place: { x: number; z: number }) => {
            const i = instantReleve(etapes, tr, qui.depart, POSES_RELEVE), vers = face + (i.demiTour ? Math.PI : 0), d = (i.pose.avance ?? 0) * T * (1 - i.retour);
            return { i, x: qui.x + (place.x - qui.x) * i.retour + Math.sin(vers) * d, z: qui.z + (place.z - qui.z) * i.retour + Math.cos(vers) * d, angle: i.demiTour ? vers + Math.PI * i.retour : vers };
          };
          type Instant = ReturnType<typeof instant>;
          const poser = (o: THREE.Object3D, pantin: Pantin | null | undefined, k: Instant, sol: number, pieces = k.i.pose.pieces, d: [number, number, number] = [0, 0, 0]) => {
            o.position.set(k.x + d[0] * T, sol + (k.i.pose.haut + d[1]) * T, k.z + d[2] * T);
            orienter(o, k.angle, k.i.pose.penche, k.i.pose.roule);
            if (pantin) poserPantin(pantin, pieces);
          };
          const enReleve = !!r && tr >= 0, pnjLa = !!c && !parti;
          const kA = enReleve && !a.libre ? instant(r!.plan.attaquant, r!.attaquant, a.face ?? a.angle, r!.place) : null;
          const kD = enReleve && pnjLa ? instant(r!.plan.defenseur, r!.defenseur, a.angle + Math.PI, a.tete) : null;
          // Relevé solide (Corentin, 11/12/2026) : celui qui s'assoit ou se redresse pousse l'autre au lieu de le traverser.
          const corpsDe = (k: Instant) => ({ pose: k.i.pose, x: k.x / T, z: k.z / T, face: k.angle });
          const contact = kA && kD && actionSolide(a.action) ? releveSolide(corpsDe(kA), corpsDe(kD), suite(quand)) : null;
          if (contact) a.solide = { memoire: contact.memoire, quand };
          const solPnj = (a.tete.yCorps ?? 0) + haut(a.tete.x, a.tete.z);
          // Le joueur (l'attaquant), tant qu'il n'a pas repris la main.
          if (!a.libre) {
            if (r && kA) {
              poser(corps, pantinJoueur, kA, SOL + solJoueur, contact?.attaquant, contact?.d);
              if (kA.i.fini && a.instant === undefined) {
                a.libre = true;
                // Il reste là où il s'est relevé ; la vue, qui suivait les deux lutteurs, glisse vers lui sans à-coup.
                decalVue.x += perso.x - r.place.x; decalVue.z += perso.z - r.place.z;
                perso = { ...perso, x: r.place.x, z: r.place.z, angle: a.face ?? perso.angle };
                corps.position.set(perso.x, SOL + haut(perso.x, perso.z), perso.z); corps.rotation.set(0, perso.angle, 0); if (pantinJoueur) poserPantin(pantinJoueur);
              }
            } else {
              corps.position.set(jx, SOL + solJoueur + pose.attaquant.haut * T, jz);
              orienter(corps, a.angle + (pose.attaquant.tourne ?? 0), pose.attaquant.penche);
              if (pantinJoueur) poserPantin(pantinJoueur, pose.attaquant.pieces);
            }
          }
          // Le personnage (le défenseur).
          if (c && !parti) {
            c.scale.y = c.scale.x;
            a.tete.angle = a.angle + Math.PI;
            if (kD) poser(c, a.tete.pantin, kD, solPnj, contact?.defenseur);
            else {
              c.position.set(px, solPnj + pose.defenseur.haut * T, pz);
              orienter(c, a.angle + Math.PI, pose.defenseur.penche);
              if (a.tete.pantin) poserPantin(a.tete.pantin, pose.defenseur.pieces);
            }
          }
          // Sa phrase : il la dit pendant qu'il se relève (dès qu'il commence à rouler), pas une fois debout.
          if (r && !a.dit && !parti && a.instant === undefined && tr >= instantPhrase(r.plan)) { a.dit = true; a.parle?.(); }
          if (r && a.instant === undefined && tr >= r.plan.fin) {
            if (c && !parti) c.position.set(a.tete.x, solPnj, a.tete.z);
            finirAction(!a.seul);
          }
        }
      }
    }
    // La garde pour rire : le personnage, debout à sa place, fait face au joueur, lève les bras, sautille et change de
    // jambe avant, puis reprend sa pose. Une nouvelle action sur lui, ou son départ, l'arrête.
    if (semblantDe) {
      const s = semblantDe, t = s.tete, c = t.corps, la = !!c && !!t.pantin && tetes.includes(t), i = instantSemblant(s.instant ?? (maintenant - s.debut) / 1000);
      const sol = (t.yCorps ?? 0) + haut(t.x, t.z);
      if (!la || actionJouee?.tete === t) semblantDe = null;
      else if (i.fini) { semblantDe = null; c!.position.set(t.x, sol, t.z); c!.rotation.set(0, t.angle, 0); poserPantin(t.pantin!); }
      else {
        const pose = poseSemblant(i);
        t.angle = Math.atan2(perso.x - t.x, perso.z - t.z);
        c!.position.set(t.x, sol + pose.haut * HAUTEUR_PERSONNAGE, t.z);
        orienter(c!, t.angle, pose.penche);
        poserPantin(t.pantin!, pose.pieces);
      }
    }
    // Le personnage à portée de l'action de lutte du joueur : l'écran montre ou cache son bouton.
    const visee = cibleAction(perso, tetes.map((t) => ({ id: t.id, x: t.x, z: t.z, modele: !!t.corps && !!t.pantin && !t.silhouette })), !!actionJouee, fige);
    if (visee !== viseeAction) { viseeAction = visee; options.action?.(visee); }
    // La phrase d'un personnage : au-dessus de sa tête, entière à l'écran.
    if (repliqueDe) {
      if (maintenant > repliqueDe.fin || !tetes.includes(repliqueDe.tete)) { repliqueDe = null; replique.hidden = true; }
      else {
        const t = repliqueDe.tete, ou = actionJouee?.tete === t && t.corps ? t.corps.position : t; // pendant qu'il se relève : au-dessus de là où il est
        // La bulle vise la TÊTE de celui qui parle (Corentin, 10/12/2026) : couché ou à genoux pendant un relevé, sa
        // tête n'est plus au-dessus de ses pieds. Sans pièce « tête » : au-dessus de là où il est, comme avant.
        const sommet = t.pantin?.pieces.tete?.o;
        if (repliqueDe.dessous) { // la bulle sous lui, à hauteur de la taille, la pointe vers le haut : le centre de l'écran reste libre (visite du Nexus)
          ecran.set(ou.x, SOL + haut(ou.x, ou.z) + HAUTEUR_PERSONNAGE * 0.45, ou.z).project(camera);
          const demi = Math.min(replique.offsetWidth / 2 + 6, largeur / 2), vrai = ((ecran.x + 1) / 2) * largeur;
          const x = Math.min(Math.max(vrai, demi), largeur - demi), bas = hauteur - REGLES.hall.online.nexus.darius.bulleBas - replique.offsetHeight;
          const y = Math.min(Math.max(((1 - ecran.y) / 2) * hauteur + 10, 70), bas);
          replique.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, 0)`;
          replique.style.setProperty('--pointe', `${Math.round(vrai - x)}px`);
        } else {
          if (sommet) { sommet.getWorldPosition(ecran); ecran.y += HAUTEUR_PERSONNAGE * 0.3; ecran.project(camera); }
          else ecran.set(ou.x, SOL + haut(ou.x, ou.z) + HAUTEUR_PERSONNAGE * 1.12 - chute(ou.x, ou.z), ou.z).project(camera);
          const demi = Math.min(replique.offsetWidth / 2 + 6, largeur / 2);
          const vrai = ((ecran.x + 1) / 2) * largeur; // où est sa tête à l'écran : la pointe de la bulle la vise, même si la bulle est retenue au bord
          const x = Math.min(Math.max(vrai, demi), largeur - demi), y = Math.max(((1 - ecran.y) / 2) * hauteur, replique.offsetHeight + zoneBoutons.bas + 8);
          replique.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`;
          replique.style.setProperty('--pointe', `${Math.round(vrai - x)}px`);
        }
      }
    }
    // La flèche d'aide : posée autour du personnage, tournée vers l'élément en alerte le plus proche.
    let guidee = guide ? lieu.objets.find((o) => o.id === guide) ?? null : null;
    if (guide && (!guidee || Math.hypot(guidee.porte.x - perso.x, guidee.porte.z - perso.z) <= REGLES.monde.distancePorte)) { guide = null; guidee = null; }
    const cible = guidee ?? (flecheVisible ? cibleAlerte(perso, lieu.objets, [...alertes]) : null);
    fleche.hidden = !cible;
    if (cible) {
      ecran.set(perso.x, SOL + 1 + solJoueur, perso.z).project(camera);
      const px = ((ecran.x + 1) / 2) * largeur, py = ((1 - ecran.y) / 2) * hauteur;
      ecran.set(cible.porte.x, SOL + 1 - chute(cible.porte.x, cible.porte.z), cible.porte.z).project(camera);
      if (ecran.z > 1) ecran.multiplyScalar(-1); // la cible est derrière la caméra : la flèche pointe quand même vers elle
      const a = Math.atan2(((1 - ecran.y) / 2) * hauteur - py, ((ecran.x + 1) / 2) * largeur - px);
      fleche.style.transform = `translate(${px + Math.cos(a) * R.fleche}px, ${py + Math.sin(a) * R.fleche}px) translate(-50%, -50%) rotate(${a}rad)`;
    }
    // Le guidage dans le décor : une colonne de lumière dorée au-dessus de la destination de la mission principale (ou
    // de l'élément « Y aller »), et des traces lumineuses au sol qui y mènent (src/moteur/guidage-monde.ts).
    {
      const but = fige || tenu() ? null : cibleGuidage(perso, presents, guide, signes), calme = !!reduire?.matches, t = maintenant / 1000;
      if (but) {
        const p = pointGuidage(but), G = R.guidage;
        // Les places déjà vérifiées face au décor fixe sont gardées (au dixième de mètre) : les traces qui contournent un
        // obstacle en essaient plusieurs, et le joueur immobile n'a plus rien à recalculer. Oubliées au changement de
        // lieu. Les personnages qui se promènent sont vérifiés à chaque fois : ils ne laissent ni trou ni trace sous eux.
        if (libresDe.durs !== durs || libresDe.vues.size > 5000) {
          const bougent = new Set(tetes.flatMap((t) => (t.b && !t.b.gardien && (t.zone || t.circuit) ? [t.b] : [])));
          libresDe.durs = durs; libresDe.vues.clear();
          libresDe.fixes = durs.filter((b) => !bougent.has(b)); libresDe.mobiles = durs.filter((b) => bougent.has(b));
        }
        const pareil = (c: { x: number; z: number }, x: number, z: number) => Math.abs(c.x - x) + Math.abs(c.z - z) < 0.01;
        const libre = (x: number, z: number) => {
          const cle = Math.round(x * 10) * 65536 + Math.round(z * 10);
          let ok = libresDe.vues.get(cle);
          if (ok === undefined) { ok = pareil(collisionner({ x, z }, libresDe.fixes, bordDe(lieu), obstacles), x, z); libresDe.vues.set(cle, ok); }
          return ok && !dansUnBatiment({ x, z }, libresDe.mobiles); // sans le bord : il est déjà vérifié avec le décor fixe
        };
        const traces = tracesGuidage(perso, p, t, libre, calme).map((q) => ({ ...q, y: SOL + marche(q.x, q.z) }));
        guidageMonde.montrer({ x: p.x, y: SOL + marche(p.x, p.z), z: p.z, hauteur: lieu.limite && lieu.decor !== 'pont' ? G.colonne.hauteurSalle : G.colonne.hauteur, eclat: eclatColonne(t, calme), pied: p.personnage ? HAUTEUR_PERSONNAGE + G.colonne.dessusTete : 0 }, traces);
      } else guidageMonde.montrer(null, []);
    }
    const proche = fige ? null : tenu() ? devant : batimentProche(perso, presents); // pendant l'action, rien ne change devant lui
    if (proche !== devant) {
      devant = proche;
      const fenetre = !!proche && ouvreFenetre(proche);
      // Le gros bouton orange (écran du monde au plan complet, 14/12/2026) : un seul mot, pour tout ce qui est devant ;
      // la phrase entière (« Parler · Quentin ») reste pour la lecture d'écran.
      if (proche) { bulle.classList.remove('saut'); bulle.textContent = motAction(proche); bulle.setAttribute('aria-label', verbePont(proche, LIEUX) ?? verbeDe(proche)); }
      modeBulle = proche ? 'action' : '';
      options.devant?.(fenetre ? proche : null);
    }
    // Rien devant, dehors, à pied : le gros bouton devient « Sauter » (Corentin, 14/12/2026 ; src/moteur/saut.ts).
    // En tombant de haut avec le parachute : « Parachute » ; en vol : « Redescendre » (src/moteur/parachute.ts).
    const vol = fige ? null : boutonVol(vert, aParachute, videDevant());
    if (!devant || vol || modeBulle === 'parachute' || modeBulle === 'redescendre') {
      const mode = vol ?? (!devant && !fige && boutonSauter(null, lieu, roule) ? 'saut' : '');
      if (mode !== modeBulle) {
        modeBulle = mode;
        if (mode === 'saut') montrerSauter();
        else if (mode === 'parachute' || mode === 'redescendre') montrerVol(mode);
        else if (devant) { bulle.textContent = motAction(devant); bulle.setAttribute('aria-label', verbePont(devant, LIEUX) ?? verbeDe(devant)); modeBulle = 'action'; }
        bulle.classList.toggle('saut', modeBulle !== 'action' && !!mode);
      }
    }
    bulle.hidden = !modeBulle;
    montrerToit(lieu.ville && !fige && !roule && !ecraseLa() ? boutonToit(lieu.ville.immeubles, perso, vert.etat, vert.y) : null);
    animerZone(dt, maintenant);
    if (holoSuivi) { // JARVIS reste à côté de l'obstacle (s'il est à l'écran), sinon à côté du joueur
      const b = holoSuivi.pres ? presents.find((o) => o.id === holoSuivi!.pres) : null;
      let vu = false;
      if (b) { ecran.set(b.x, SOL + haut(b.x, b.z) - chute(b.x, b.z), b.z).project(camera); vu = ecran.z < 1 && Math.abs(ecran.x) < 0.85 && ecran.y > -0.55 && ecran.y < 0.3; }
      if (!vu) ecran.set(perso.x, SOL + solJoueur, perso.z).project(camera);
      // Du côté où il y a de la place ; toujours entier à l'écran, sous les boutons du haut et au-dessus de la barre du bas.
      const px = ((ecran.x + 1) / 2) * largeur, py = ((1 - ecran.y) / 2) * hauteur, gauche = px > largeur / 2, e = holoSuivi.e;
      const l = e.offsetWidth || 300, h = e.offsetHeight || 150;
      const x = Math.min(Math.max(gauche ? px - 44 - l + 54 : px + 44, 6), largeur - l - 6), y = Math.min(Math.max(py - h + 6, zoneBoutons.bas + 8), hauteur - h - 112);
      e.classList.toggle('gauche', gauche);
      e.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    }
    animerOuverture(maintenant);
    animerStyle(performance.now() / 1000, perso.x, perso.z);
    rendu.render(scene, camera);
    images++;
    if (maintenant - depuis >= 1000) { ips.textContent = `${Math.round(images * 1000 / (maintenant - depuis))} i/s`; images = 0; depuis = maintenant; }
    boucle = requestAnimationFrame(image);
  };
  boucle = requestAnimationFrame(image);

  return {
    placer,
    habiller, modelesRanges: () => NOMS_MODELES,
    etat: () => ({ lieu: lieu.id, x: perso.x, z: perso.z, angle: perso.angle, ...(origine && origine !== lieu.id ? { depuis: origine } : {}) }),
    figer(oui: boolean) { if (!oui) interlocuteur = null; else if (!fige) interlocuteur = devant; fige = oui; if (oui) finir(); },
    // Essais : la caméra de suivi se place à cet angle autour du joueur (0 = dans son dos), à cette inclinaison, et y reste.
    tourner(autour: number, incline: number = S3.tangage, pres: number | null = null) { lacet = perso.angle + autour; tangage = incline; zoomEssai = pres; regard.actif = false; regard.retour = false; },
    ouvrir,
    refermer,
    nommer(id: string, nom: string) {
      noms.set(id, nom); const t = etiquettes.find((x) => x.b.id === id);
      if (t?.pnj) { t.pnj = etiquettePnj(id, nom); remplirPnj(t.e, t.pnj); } else if (t) t.e.textContent = nom;
    },
    feter() { fete = performance.now() + 150 * Math.PI * 3; },
    fleche(oui: boolean) { flecheVisible = oui; if (!oui) fleche.hidden = true; },
    guider(id: string | null) { guide = id; },
    guide: () => guide,
    alertes(ids: string[]) { alertes = new Set(ids); marquer(); },
    signes(s: Record<string, 'principale' | 'secondaire' | 'rendre'>) { const avant = JSON.stringify(signes); signes = { ...s }; if (JSON.stringify(signes) !== avant) poserSignes(); },
    // Les éléments à ne plus montrer (un fantôme battu) : le lieu est redessiné s'il en contient un, sans déplacer le joueur.
    // Pour les essais : figer le ciel à une date et une heure (null : l'heure du téléphone).
    heure(date: Date | null) { heureForcee = date; reglerCiel(); },
    rouler(oui: boolean) {
      if (oui && enLAir(vert)) return roule; // pas de véhicule en l'air
      refusPirogue = null;
      const b = bordDe(lieu), M = R.pirogue.mots;
      // La pirogue (src/moteur/pirogue.ts) : on la met à l'eau près du rivage, on n'en descend qu'au bord.
      if (oui && peutRouler(lieu) && vehiculeActuel(lieu) === 'pirogue' && !enPirogue()) {
        const lac = lacProche(lacsDuLieu(lieu.id), perso); // un lac de Central Park, tout près
        lacPirogue = lac;
        if (lac) { const p = tenirDansLac(lac, perso); perso = { ...perso, x: p.x, z: p.z }; roule = true; montrerVehicule(true); vert = auSol(); return roule; }
        if (!aDeLEau(b)) { refusPirogue = M.ailleurs; return roule; }
        if (!peutEmbarquer(b, perso)) { refusPirogue = M.approcher; return roule; }
        const p = tenirEnMer(b, perso, R.pirogue.nord[lieu.id]); perso = { ...perso, x: p.x, z: p.z };
      }
      if (!oui && enPirogue() && lacPirogue) {
        if (!peutDebarquerLac(lacPirogue, perso)) { refusPirogue = M.rivage; return roule; }
        const p = poseSurRive(lacPirogue, perso); perso = { ...perso, x: p.x, z: p.z }; lacPirogue = null;
      } else if (!oui && enPirogue() && aDeLEau(b) && !peutDebarquer(b, perso)) { refusPirogue = M.rivage; return roule; }
      roule = oui && peutRouler(lieu); montrerVehicule(roule); if (roule) vert = auSol(); return roule;
    },
    refusPirogue: () => refusPirogue,
    courir(oui: boolean) { court = oui; },
    saut() { return vert; },
    parachute(oui: boolean, couleurs: readonly [string, string] | null = null) {
      aParachute = oui;
      if (couleurs) couleurs.forEach((c, i) => matsToile[i].color.set(c));
    },
    monterToit() { // l'ascenseur du toit de New York : le joueur est posé sur le toit, perché (src/moteur/parachute.ts)
      if (!lieu.ville) return false;
      const t = toitNewYork(lieu.ville.immeubles);
      if (!t) return false;
      perso = { ...perso, x: t.toit.x, z: t.toit.z, angle: 0, vitesse: 0 };
      vert = { etat: 'perche', y: t.toit.y, vy: 0, grimpe: null, secondFait: false };
      solVu = marche(perso.x, perso.z) + vert.y;
      return true;
    },
    // La caméra et la forme du monde choisies par le joueur (réglage dans la Maison de Coco).
    holo(e: HTMLElement | null, pres: string | null = null) {
      if (holoSuivi && holoSuivi.e !== e) holoSuivi.e.remove();
      holoSuivi = e ? { e, pres } : null;
      if (e) { e.style.transform = 'translate(-999px, -999px)'; conteneur.append(e); }
    },
    jouerAction(action: string, pnj: string, instant?: number, parle?: () => void) {
      const tete = tetes.find((t) => t.id === pnj && t.corps && t.pantin);
      if (instant !== undefined && actionJouee?.instant !== undefined && actionJouee.tete === tete && tete) { actionJouee.instant = instant; actionJouee.action = action; return Promise.resolve(true); }
      if (!tete || actionJouee || !poseAction(action, 0) || cibleAction(perso, [{ id: pnj, x: tete.x, z: tete.z, modele: true }], false, fige && instant === undefined) !== pnj) return Promise.resolve(false);
      finir();
      const angle = Math.atan2(tete.x - perso.x, tete.z - perso.z);
      perso = { ...perso, angle, vitesse: 0 }; // il fait face au personnage, et le reste après l'action
      return new Promise<boolean>((fin) => {
        actionJouee = { action, tete, debut: performance.now(), ecart: Math.hypot(tete.x - perso.x, tete.z - perso.z), angle, x: perso.x, z: perso.z, instant, fin, parle };
        dernierPnj = tete;
        if (instant !== undefined) fin(true);
      });
    },
    lacherAction() { if (actionJouee?.instant !== undefined) finirAction(false); },
    etatAction: () => {
      const a = actionJouee, quand = a ? a.instant ?? (performance.now() - a.debut) / 1000 : 0, r = a?.releve;
      const temps = (e: EtapeReleve[]) => (r && e.length ? instantReleve(e, quand - r.debut, r.attaquant.depart, POSES_RELEVE).etape : null);
      return { cible: viseeAction, enCours: a?.action ?? null, phase: a ? phaseAction(a.action, quand) : null, jouees: actionsJouees, modeleJoueur: !!modeleJoueur, replique: repliqueDe ? replique.textContent : null, semblant: semblantDe?.tete.id ?? null,
        modeles: { lus: modelesLus(), poses: [...tetes.filter((t) => t.corps && t.pantin).map((t) => t.id), ...modelesObjets.keys()], marche: tetes.filter((t) => t.balance || t.allure).map((t) => t.id), joueur: nomModeleJoueur, tete: teteModeleJoueur },
        releve: { attaquant: r && !a?.libre ? temps(r.plan.attaquant) : null, defenseur: r ? temps(r.plan.defenseur) : null }, main: !tenu() && !fige, debout: { joueur: droit(corps, pantinJoueur) && Math.hypot(corps.position.x - (r && !a?.libre ? r.place : perso).x, corps.position.z - (r && !a?.libre ? r.place : perso).z) < 0.01, pnj: !dernierPnj || (droit(dernierPnj.corps, dernierPnj.pantin) && Math.hypot((dernierPnj.corps?.position.x ?? 0) - dernierPnj.x, (dernierPnj.corps?.position.z ?? 0) - dernierPnj.z) < 0.01) } };
    },
    amener(pnj: string, x: number, z: number) {
      const t = tetes.find((o) => o.id === pnj);
      if (!t || !t.zone || !t.etat) return;
      t.zone = { ...t.zone, x, z }; t.etat = { ...t.etat, x, z, cx: x, cz: z, attente: 4, marche: false };
    },
    dire(pnj: string, texte: string, ms: number, dessous = false) {
      const tete = tetes.find((t) => t.id === pnj);
      if (!tete) return;
      replique.textContent = texte; replique.hidden = false; replique.style.transform = 'translate(-999px, -999px)';
      replique.classList.toggle('dessous', dessous); // sous lui, la pointe vers le haut (style.css : .monde-replique.dessous)
      repliqueDe = { tete, fin: performance.now() + ms, dessous };
    },
    faireSemblant(pnj: string, instant?: number) {
      const tete = tetes.find((t) => t.id === pnj && t.corps && t.pantin);
      if (!tete || actionJouee?.tete === tete) return false;
      semblantDe = { tete, debut: performance.now(), instant };
      return true;
    },
    regler(r: ReglagesMonde) {
      const styleChange = r.style !== reglages.style;
      reglages = r; if (r.camera === 'haut') lacet = LACET_NORD; regard.actif = false;
      if (styleChange) charger(lieu.id, { x: perso.x, z: perso.z }); // le lieu est redessiné dans l'autre style, le joueur ne bouge pas
    },
    cacher(ids: string[]) {
      const avant = [...caches].sort().join(), apres = [...ids].sort().join();
      if (avant === apres) return;
      const touche = lieu.objets.some((b) => caches.has(b.id) !== ids.includes(b.id));
      caches = new Set(ids);
      if (touche) charger(lieu.id, { x: perso.x, z: perso.z }); else { presents = visibles(); durs = [...presents, ...mursDe(lieu)]; }
    },
    // Voyage rapide : le joueur arrive devant le quai `objet` du lieu `id`, assez loin pour que la fenêtre du quai
    // ne s'ouvre pas toute seule (plus loin que `distancePorte`).
    voyager(id: string, objet: string) {
      const quai = LIEUX[id]?.objets.find((o) => o.id === objet);
      if (!quai) return;
      origine = null;
      const dx = quai.porte.x - quai.x, dz = quai.porte.z - quai.z, d = Math.hypot(dx, dz) || 1, recul = REGLES.monde.distancePorte + 1;
      charger(id, { x: quai.porte.x + (dx / d) * recul, z: quai.porte.z + (dz / d) * recul });
    },
    arreter() {
      boutonToitEl.remove();
      refermer();
      cielVivant.liberer();
      nuitMonde.liberer(); guidageMonde.liberer();
      holoSuivi?.e.remove();
      cancelAnimationFrame(boucle);
      observateur.disconnect();
      zone.removeEventListener('touchstart', tDebut);
      zone.removeEventListener('touchmove', tBouge);
      zone.removeEventListener('touchend', tFin);
      zone.removeEventListener('touchcancel', tFin);
      zone.removeEventListener('pointerdown', appui);
      window.removeEventListener('pointermove', glisse);
      window.removeEventListener('pointerup', lache);
      window.removeEventListener('pointercancel', lache);
      bulle.removeEventListener('click', agir);
      scene.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
      mats.forEach((m) => m.dispose());
      rendu.dispose();
      finirAction(false);
      toile.remove(); repere.remove(); ips.remove(); signeCiel.remove(); bulle.remove(); fleche.remove(); replique.remove();
      etiquettes.forEach((t) => t.e.remove());
    },
  };
}
