// WBC-ANIM, étape 1 (prototype à juger, nuit du 23/12/2026) : l'animation calculée du Tapis Libre, debout, en garde. Trois couches
// par-dessus les clips relevés sur les vidéos (qui ne changent pas) :
//   1. l'animation enregistrée : la garde et la garde qui avance, MÉLANGÉES selon la vitesse (au lieu de passer de l'une à l'autre) ;
//   2. l'animation calculée : le corps penché dans l'accélération, en arrière au freinage ; le pivot (bassin un peu en retard sur le
//      cap, buste et tête d'abord) ; le bassin qui descend ; la respiration (plus rapide après l'effort) ;
//   3. l'interaction : la garde suit l'adversaire (plus basse quand il est près ou fonce, mains qui cherchent le contact) ;
//      quand l'autre lance un geste, il se met en alerte ; quand une feinte l'a trompé, il se jette en défense et on le voit (le
//      sursaut, repris plus lisible à la demande de Corentin, 23/12/2026).
// Ici, seulement des nombres (aucun affichage, aucune règle : on LIT l'état du combat, on n'y écrit jamais). Les pieds (cinématique
// inverse) et les os : src/monde/anim-couches.ts. Les chiffres : REGLES.combat3d.tapisLibre.animCouches.
import { REGLES } from './config';

const K = REGLES.combat3d.tapisLibre.animCouches, VITESSE = REGLES.combat3d.tapisLibre.vitesseMS;

export interface Vec2 { x: number; z: number }
/** Un ressort : sa valeur et sa vitesse. */
export interface Ressort { x: number; v: number }

export const borne = (x: number, a: number, b: number): number => Math.min(b, Math.max(a, x));
/** 0 en `a`, 1 en `b`, en douceur entre les deux (marche aussi avec a > b : 1 en b). */
export const entre = (a: number, b: number, x: number): number => { const k = borne((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
/** L'écart d'angle le plus court de `de` vers `a` (entre −π et π). */
export const ecartAngle = (de: number, a: number): number => { const d = (a - de + Math.PI) % (2 * Math.PI); return (d < 0 ? d + 2 * Math.PI : d) - Math.PI; };
/** Rapproche `x` de `cible` comme un filtre du premier ordre (temps caractéristique `tau`), le même résultat à toutes les cadences. */
export const lisser = (x: number, cible: number, tau: number, dt: number): number => x + (cible - x) * (1 - Math.exp(-dt / Math.max(1e-6, tau)));

/** Un pas de ressort amorti vers `cible` (`omega` : raideur, `zeta` : 1 sans rebond). Découpé en petits pas : stable à toute cadence. */
export function ressort(r: Ressort, cible: number, omega: number, zeta: number, dt: number): void {
  const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;
  for (let i = 0; i < n; i++) { r.v += (omega * omega * (cible - r.x) - 2 * zeta * omega * r.v) * h; r.x += r.v * h; }
}

/** Ce que la couche retient d'un lutteur d'une image à l'autre. */
export interface CoucheLutteur {
  prec: Vec2 | null; vit: Vec2; acc: Vec2;
  /** Le cap montré du bassin (radians, comme `capVers`), les hanches tournées vers où il va, le penché avant/arrière et de côté, la baisse. */
  cap: Ressort | null; hanches: Ressort; penche: Ressort; roule: Ressort; baisse: Ressort;
  /** 0 : garde ; 1 : garde qui avance. `tBase`, `tAvance` : où en est chaque clip (secondes). */ mouvement: number; tBase: number; tAvance: number;
  /** La respiration : sa phase (tours) et l'effort récent (0 à 1). */ souffle: number; effort: number;
  /** Le poids de la couche (0 : les clips seuls ; 1 : tout). */ poids: number;
  /** L'horloge de la couche (secondes). */ heure: number;
  /** Le sursaut : l'alerte (0 à 1), la défense pour rien quand il a mordu à une feinte (0 à 1), depuis quand, son temps « ouvert » d'avant, et depuis quand l'autre n'a plus lancé de geste. */
  alerte: Ressort; mordu: Ressort; depuisMordu: number; morduAvant: number; depuisGeste: number;
}
export const coucheNeuve = (tBase = 0): CoucheLutteur => ({
  prec: null, vit: { x: 0, z: 0 }, acc: { x: 0, z: 0 }, cap: null, hanches: { x: 0, v: 0 }, penche: { x: 0, v: 0 }, roule: { x: 0, v: 0 }, baisse: { x: 0, v: 0 },
  mouvement: 0, tBase, tAvance: 0, souffle: tBase * 0.37, effort: 0, poids: 0, heure: 0,
  alerte: { x: 0, v: 0 }, mordu: { x: 0, v: 0 }, depuisMordu: Infinity, morduAvant: 0, depuisGeste: Infinity,
});

/** Ce que la couche lit du combat, pour un lutteur, à une image. */
export interface EntreeCouche {
  pos: Vec2; /** Vers l'autre (capVers). */ cap: number; adv: Vec2; advVit: Vec2;
  /** L'âge du geste que l'autre vient de lancer (secondes), ou null. */ gesteAdverse: number | null;
  /** Le temps qu'il lui reste « ouvert » après avoir mordu à une feinte (secondes, donné par les règles) ; 0 : il n'a pas mordu. */ mordu: number;
  /** La couche pose ce lutteur à cette image (debout, en garde, sans geste). Sinon elle s'efface. */ actif: boolean;
  dureeBase: number; dureeAvance: number;
}
/** Ce qu'elle rend : de quoi poser le corps (les os des pieds et du buste : src/monde/anim-couches.ts). */
export interface SortieCouche {
  poids: number; /** Le cap du bassin et des pieds. */ cap: number; /** Le buste se tourne de `torsion` vers l'autre, la tête de `tete` en plus. */ torsion: number; tete: number;
  /** Penché vers l'avant (positif) et sur sa droite (positif), radians. */ penche: number; roule: number;
  /** Le bassin descend de (mètres du tapis). */ baisse: number;
  mouvement: number; tBase: number; tAvance: number; /** En reculant, la garde qui avance est jouée à l'envers. */ recule: boolean;
  /** Les bras vers l'avant (radians) et l'ouverture des coudes ; chaque main en plus (gauche, droite). */ bras: number; avantBras: number; touches: [number, number];
  /** L'angle de respiration du buste (radians). */ souffle: number;
  /** Il a mordu à une feinte : le bassin et le pied avant reculent (mètres du tapis), le buste et la tête suivent (radians), les bras se tendent (0 à 1). */
  recul: number; jambe: number; buste: number; hoche: number; tendus: number;
  /** Sa vitesse (m/s) dans le repère du tapis : les pieds se posent là où il va. */ vit: Vec2;
}

export const sortieNeuve = (): SortieCouche => ({
  poids: 0, cap: 0, torsion: 0, tete: 0, penche: 0, roule: 0, baisse: 0, mouvement: 0, tBase: 0, tAvance: 0, recule: false, bras: 0, avantBras: 0, touches: [0, 0], souffle: 0,
  recul: 0, jambe: 0, buste: 0, hoche: 0, tendus: 0, vit: { x: 0, z: 0 },
});
/** Une main qui cherche le contact : un petit geste vers l'avant, à son rythme. */
const touche = (mains: number, hz: number, heure: number, d: number): number => mains * K.mains.touche * Math.max(0, Math.sin(2 * Math.PI * hz * heure + d)) ** 3;

/** Avance la couche d'un lutteur de `dt` secondes et rend sa pose. Ne lit que des nombres : le même résultat pour les mêmes entrées.
 *  `s` : la réponse à remplir (la scène redonne toujours la même, pour ne créer aucun objet à chaque image : étape 1 bis, 23/12/2026). */
export function avancerCouche(c: CoucheLutteur, x: EntreeCouche, dt: number, s: SortieCouche = sortieNeuve()): SortieCouche {
  c.heure += dt;
  // 1. La vitesse et l'accélération, lues sur la place (une place qui saute : un replacement, une prise finie → on repart de zéro).
  const saut = c.prec ? Math.hypot(x.pos.x - c.prec.x, x.pos.z - c.prec.z) : Infinity;
  if (dt > 0 && c.prec && saut <= K.sautM) {
    const rx = (x.pos.x - c.prec.x) / dt, rz = (x.pos.z - c.prec.z) / dt, n = Math.hypot(rx, rz), k = n > K.vitesseMaxMS ? K.vitesseMaxMS / n : 1;
    const vx = lisser(c.vit.x, rx * k, K.vitesseS, dt), vz = lisser(c.vit.z, rz * k, K.vitesseS, dt);
    c.acc.x = lisser(c.acc.x, (vx - c.vit.x) / dt, K.accelS, dt); c.acc.z = lisser(c.acc.z, (vz - c.vit.z) / dt, K.accelS, dt);
    c.vit.x = vx; c.vit.z = vz;
  } else if (saut > K.sautM) { c.vit.x = c.vit.z = 0; c.acc.x = c.acc.z = 0; }
  c.prec ??= { x: 0, z: 0 }; c.prec.x = x.pos.x; c.prec.z = x.pos.z;
  // Le repère du lutteur : devant lui (vers l'autre) et sa droite (le même sens que les rotations de Three.js autour de la verticale).
  const fx = Math.sin(x.cap), fz = Math.cos(x.cap), dx = -Math.cos(x.cap), dz = Math.sin(x.cap);
  const vAvant = c.vit.x * fx + c.vit.z * fz, vCote = c.vit.x * dx + c.vit.z * dz, aAvant = c.acc.x * fx + c.acc.z * fz, aCote = c.acc.x * dx + c.acc.z * dz;
  const vitesse = Math.hypot(c.vit.x, c.vit.z), dist = Math.hypot(x.adv.x - x.pos.x, x.adv.z - x.pos.z);
  // Le poids de la couche : elle entre et sort en fondu.
  c.poids = borne(c.poids + (x.actif ? 1 : -1) * dt / K.poidsS, 0, 1);
  // 2. Le pivot : le bassin suit le cap avec un léger retard ; en pas chassé, il tourne vers où il va ; le buste rattrape vers l'autre.
  if (!c.cap) c.cap = { x: x.cap, v: 0 }; else if (!x.actif && c.poids === 0) { c.cap.x = x.cap; c.cap.v = 0; }
  c.cap.x = x.cap + ecartAngle(x.cap, c.cap.x); // toujours à moins d'un demi-tour du cap voulu
  ressort(c.cap, x.cap, K.cap.omega, K.cap.zeta, dt);
  ressort(c.hanches, borne(vCote * K.hanches.parMS, -K.hanches.max, K.hanches.max), K.hanches.omega, K.hanches.zeta, dt);
  const capBassin = c.cap.x + c.hanches.x, torsion = borne(ecartAngle(capBassin, x.cap), -K.torsionMax, K.torsionMax);
  // Le penché : dans l'accélération ; au freinage (accélération contre la vitesse), en arrière ; un léger rebond à l'arrêt.
  ressort(c.penche, borne(aAvant * K.penche.parMS2, -K.penche.arriereMax, K.penche.avantMax), K.penche.omega, K.penche.zeta, dt);
  ressort(c.roule, borne(aCote * K.roule.parMS2, -K.roule.max, K.roule.max), K.roule.omega, K.roule.zeta, dt);
  // 3. L'interaction : l'autre est près, il fonce sur moi, il lance un geste (alerte), il m'a feinté (mordu).
  // Deux ressorts : jamais de coupure quand le geste finit (l'ancien sursaut tombait net à la fin de la feinte), même s'il est feinté deux fois.
  const S = K.sursaut.mordu;
  c.depuisGeste = x.gesteAdverse !== null ? 0 : c.depuisGeste + dt;
  c.depuisMordu = x.mordu > c.morduAvant + S.relanceS && c.depuisGeste < S.delaiS ? 0 : c.depuisMordu + dt; c.morduAvant = x.mordu;
  ressort(c.alerte, x.gesteAdverse !== null ? 1 : 0, K.sursaut.alerte.omega, K.sursaut.alerte.zeta, dt);
  const tient = c.depuisMordu < S.tenuS ? 0 : 1; ressort(c.mordu, 1 - tient, S.omega[tient], S.zeta[tient], dt);
  const alerte = c.alerte.x, mordu = c.mordu.x;
  const proche = entre(K.baisse.procheM[0], K.baisse.procheM[1], dist);
  const versMoi = dist > 1e-6 ? (x.advVit.x * (x.pos.x - x.adv.x) + x.advVit.z * (x.pos.z - x.adv.z)) / dist : 0; // m/s : l'autre se rapproche
  const frein = vitesse > 0.05 ? Math.max(0, -(c.acc.x * c.vit.x + c.acc.z * c.vit.z) / vitesse) : 0;
  const baisse = borne(proche * K.baisse.procheMax + frein * K.baisse.freinParMS2 + Math.max(0, versMoi) * K.baisse.approcheParMS, 0, K.baisse.max);
  ressort(c.baisse, baisse, K.baisse.omega, K.baisse.zeta, dt);
  // La garde et la garde qui avance, mélangées selon la vitesse ; la garde qui avance, à l'envers en reculant.
  c.mouvement = lisser(c.mouvement, entre(K.mouvement.seuilMS[0], K.mouvement.seuilMS[1], vitesse), K.mouvement.tau, dt);
  const recule = vAvant < -0.25 * vitesse;
  c.tBase = (c.tBase + dt) % Math.max(1e-6, x.dureeBase);
  const tAv = c.tAvance + dt * (recule ? -1 : 1) * (K.cadence[0] + K.cadence[1] * borne(vitesse / VITESSE, 0, 1.5)) * (c.mouvement > 0.01 ? 1 : 0);
  const dA = Math.max(1e-6, x.dureeAvance); // un clip pas encore chargé (durée 0) ne donne pas NaN (relecture de la nuit)
  c.tAvance = ((tAv % dA) + dA) % dA;
  // La respiration : plus rapide et plus ample après l'effort ; l'effort monte vite et retombe en `effortS`.
  const effort = borne(vitesse / VITESSE + (x.gesteAdverse !== null ? 0.5 : 0), 0, 1);
  c.effort = effort > c.effort ? lisser(c.effort, effort, 0.5, dt) : lisser(c.effort, effort, K.souffle.effortS, dt);
  c.souffle = (c.souffle + dt * (K.souffle.hz[0] + (K.souffle.hz[1] - K.souffle.hz[0]) * c.effort)) % 1;
  const souffle = (K.souffle.amp[0] + (K.souffle.amp[1] - K.souffle.amp[0]) * c.effort) * Math.sin(2 * Math.PI * c.souffle);
  // Les mains : de près, les bras montent vers l'autre ; chaque main touche à son rythme (jamais les deux ensemble).
  const mains = entre(K.mains.procheM[0], K.mains.procheM[1], dist) * borne(1 - Math.max(alerte, mordu), 0, 1);
  s.poids = c.poids; s.cap = capBassin; s.torsion = torsion; s.tete = borne(torsion * K.teteDuBuste, -K.teteMax, K.teteMax);
  s.penche = c.penche.x + alerte * K.sursaut.alerte.penche; s.roule = c.roule.x; s.baisse = c.baisse.x + alerte * K.sursaut.alerte.baisse + mordu * S.baisse;
  s.mouvement = c.mouvement; s.tBase = c.tBase; s.tAvance = c.tAvance; s.recule = recule;
  s.bras = mains * K.mains.bras; s.avantBras = mains * K.mains.avantBras; s.tendus = mordu;
  s.recul = mordu * S.recul; s.jambe = mordu * S.jambe; s.buste = mordu * S.buste; s.hoche = mordu * S.tete;
  s.touches[0] = touche(mains, K.mains.hz[0], c.heure, 0); s.touches[1] = touche(mains, K.mains.hz[1], c.heure, 2.1);
  s.souffle = souffle; s.vit.x = c.vit.x; s.vit.z = c.vit.z;
  return s;
}
