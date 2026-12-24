// WBC-ANIM, étape 1 (23/12/2026) : le côté affichage de l'animation calculée du Tapis Libre, debout, en garde (les nombres :
// src/moteur/anim-couches.ts ; les chiffres : REGLES.combat3d.tapisLibre.animCouches). Éteinte par défaut : la page l'allume
// (src/page/anim-option.ts, réservé à l'administrateur). Affichage seulement : la scène lit l'état du combat, rien ici n'y écrit.
// - garde() : la pose de la garde (les deux clips mélangés), penchée, tournée, baissée, avec les bras qui suivent l'autre ;
// - apres() : une fois le corps posé, les pieds accrochent le tapis et font des pas (cinématique inverse à deux os : cuisse, tibia),
//   le bassin glisse vers le pied posé, le buste respire.
// Fluidité sur téléphone (demande du pilote, 23/12/2026) : rien n'est créé à chaque image. Les vecteurs, les poses et les réponses
// sont des objets gardés et remplis de nouveau ; seule l'entrée en garde en crée (une pose neuve, voir `garde`).
import * as THREE from 'three';
import { REGLES } from '../moteur/config';
import { avancerCouche, coucheNeuve, sortieNeuve, type CoucheLutteur, type EntreeCouche, type SortieCouche } from '../moteur/anim-couches';
import { autre, capVers, type EtatTapis, type Qui } from '../moteur/tapis-libre';
import type { Lutteur3D, Posture } from './lutteurs3d';

const K = REGLES.combat3d.tapisLibre.animCouches, P = K.pieds;
interface Jambe { cuisse: THREE.Object3D; genou: THREE.Object3D; pied: THREE.Object3D; orteil: THREE.Object3D | null; /** La hauteur de contact des orteils voulue par le clip (lissée : le penché du corps ne les enfonce pas). */ bas: number | null;
  /** Où le pied est posé (compte seulement si `pose`). */ ancre: THREE.Vector3; pose: boolean;
  /** Le pas en cours (compte seulement si `enPas`) : de `de` à `vers`, `t` de 0 à 1. */ enPas: boolean; de: THREE.Vector3; vers: THREE.Vector3; t: number;
  /** L'image en cours : la cheville du clip et la hauteur de la cheville pied posé. */ anime: THREE.Vector3; sol: number }
interface Os { jambes: [Jambe, Jambe]; buste: THREE.Object3D[]; tete: THREE.Object3D | null; /** Les os que le pantin ne remet pas en entier à chaque image (tibias : seulement x ; buste : jamais), et leur repos. */ repos: [THREE.Object3D, THREE.Quaternion][] }

export interface Couches {
  /** La pose de garde de `j` (à donner à `poser`) ; `durees` : celles des deux gardes. La même pose est remplie à chaque image tant
   *  qu'il reste en garde ; une pose neuve à chaque entrée en garde (la scène garde l'ancienne pendant ses fondus). */
  garde(j: Qui, e: EtatTapis, dt: number, durees: readonly [number, number]): Posture | null;
  /** Après la pose de l'image (les deux lutteurs, toujours) : pieds, bassin, respiration. `actif` : `garde` a posé ce lutteur. */
  apres(j: Qui, e: EtatTapis, dt: number, actif: boolean): void;
  remettre(): void;
  /** Le temps passé dans la couche (ms), le nombre d'images et de pas des pieds (pour la mesure du coût et des appuis). */
  mesures(): { ms: number; images: number; pas: number };
}

const AXE_X = new THREE.Vector3(1, 0, 0), AXE_Y = new THREE.Vector3(0, 1, 0), AXE_Z = new THREE.Vector3(0, 0, 1);
/** La posture d'un clip de garde de `j`, son bassin à sa place (`pos`, mètres du tapis), tourné vers `cap` : rangée dans `dans` (ou une autre, si le
 *  fichier de la garde manque), ou null. */
export type LireGarde = (clip: string, t: number, j: Qui, pos: { x: number; z: number }, cap: number, dans: Posture) => Posture | null;
const va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3(), w1 = new THREE.Vector3(), w2 = new THREE.Vector3(), w3 = new THREE.Vector3(), w4 = new THREE.Vector3(), w5 = new THREE.Vector3(), w6 = new THREE.Vector3(), w7 = new THREE.Vector3(), devantLui = new THREE.Vector3(), but = new THREE.Vector3(), cible = new THREE.Vector3();
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qp = new THREE.Quaternion(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), qPied = new THREE.Quaternion(), qCap = new THREE.Quaternion();
const acosB = (x: number) => Math.acos(Math.min(1, Math.max(-1, x)));

/** Tourne un os de `r` (rotation dans le repère du monde, autour de lui-même). */
function tournerMonde(o: THREE.Object3D, r: THREE.Quaternion) {
  o.getWorldQuaternion(qa); o.parent!.getWorldQuaternion(qp);
  // nouvelle rotation locale = parent⁻¹ · r · monde
  o.quaternion.copy(qp.invert().multiply(r).multiply(qa));
}

/** La cinématique inverse à deux os (cuisse, tibia) : le pied (la cheville) va sur `vise`, le genou plie dans son plan, vers `devant`
 *  s'il est tendu. La semelle garde son orientation d'avant. Méthode analytique (loi des cosinus) : quelques microsecondes. */
export function deuxOs(cuisse: THREE.Object3D, genou: THREE.Object3D, pied: THREE.Object3D, vise: THREE.Vector3, devant: THREE.Vector3) {
  pied.getWorldQuaternion(qPied);
  cuisse.getWorldPosition(va); genou.getWorldPosition(vb); pied.getWorldPosition(vc);
  const lab = va.distanceTo(vb), lcb = vb.distanceTo(vc), eps = 1e-4 * (lab + lcb), lat = Math.min(lab + lcb - eps, Math.max(eps, va.distanceTo(vise)));
  const ac = w1.subVectors(vc, va).normalize(), ab = w2.subVectors(vb, va).normalize();
  const ba = w4.subVectors(va, vb).normalize(), bc = w5.subVectors(vc, vb).normalize(), at = w3.subVectors(vise, va).normalize();
  const ac_ab0 = acosB(ac.dot(ab)), ba_bc0 = acosB(ba.dot(bc)), ac_at0 = acosB(ac.dot(at));
  const ac_ab1 = acosB((lcb * lcb - lab * lab - lat * lat) / (-2 * lab * lat)), ba_bc1 = acosB((lat * lat - lab * lab - lcb * lcb) / (-2 * lab * lcb));
  const axe0 = w6.crossVectors(ac, ab);
  if (axe0.lengthSq() < 1e-8) axe0.crossVectors(ac, devant); // jambe tendue : le genou plie vers l'avant
  axe0.normalize();
  const axe1 = w7.crossVectors(ac, at);
  q0.setFromAxisAngle(axe0, ac_ab1 - ac_ab0); q1.setFromAxisAngle(axe0, ba_bc1 - ba_bc0);
  if (axe1.lengthSq() > 1e-10) q2.setFromAxisAngle(axe1.normalize(), ac_at0); else q2.identity();
  tournerMonde(genou, q1);
  tournerMonde(cuisse, qb.copy(q2).multiply(q0));
  cuisse.updateMatrixWorld(true);
  // La semelle : la même orientation qu'avant (elle ne suit pas le tibia).
  genou.getWorldQuaternion(qp); pied.quaternion.copy(qp.invert().multiply(qPied)); pied.updateMatrixWorld(true);
}

/** La rotation locale de repos d'un os, lue dans la pose d'origine du squelette (sa propre rotation s'il n'en fait pas partie). */
function reposDe(peau: THREE.SkinnedMesh | null, o: THREE.Object3D): THREE.Quaternion {
  const sq = peau?.skeleton, i = sq ? sq.bones.indexOf(o as THREE.Bone) : -1;
  if (!sq || i < 0) return o.quaternion.clone();
  const k = o.parent ? sq.bones.indexOf(o.parent as THREE.Bone) : -1, monde = sq.boneInverses[i].clone().invert();
  const local = k >= 0 ? sq.boneInverses[k].clone().multiply(monde) : monde, q = new THREE.Quaternion();
  local.decompose(new THREE.Vector3(), q, new THREE.Vector3());
  return q;
}

function osDe(L: Lutteur3D): Os | null | undefined {
  if (!L.pantin) return undefined; // pas encore chargé
  const os = new Map<string, THREE.Object3D>();
  L.g.traverse((o) => { if ((o as THREE.Bone).isBone && !os.has(o.name)) os.set(o.name, o); });
  const jambe = (c: string): Jambe | null => {
    const cuisse = os.get(`${c}Leg`), genou = os.get(`${c}Shin`), pied = os.get(`${c}Foot`);
    return cuisse && genou && pied && genou.parent === cuisse && pied.parent === genou ? { cuisse, genou, pied, orteil: os.get(`${c}Toe`) ?? null, bas: null,
      ancre: new THREE.Vector3(), pose: false, enPas: false, de: new THREE.Vector3(), vers: new THREE.Vector3(), t: 0, anime: new THREE.Vector3(), sol: 0 } : null;
  };
  const g = jambe('Left'), d = jambe('Right');
  if (!g || !d) return null;
  // Les os à remettre au repos à chaque image : leur rotation de repos est lue dans la pose d'origine du squelette (`boneInverses`),
  // jamais dans la pose du moment (qui peut être celle d'une marche ou d'une correction).
  const buste = ['Spine01', 'Spine'].map((n) => os.get(n)).filter((o): o is THREE.Object3D => !!o);
  let peau: THREE.SkinnedMesh | null = null;
  L.g.traverse((o) => { if ((o as THREE.SkinnedMesh).isSkinnedMesh && !peau) peau = o as THREE.SkinnedMesh; });
  const repos: [THREE.Object3D, THREE.Quaternion][] = [g.genou, d.genou, ...buste].map((o) => [o, reposDe(peau, o)]);
  return { jambes: [g, d], buste, tete: os.get('Head') ?? null, repos };
}

/** Mélange les postures `a` (0) et `b` (1) dans `sortie`. */
function melangerDans(a: Posture, b: Posture, k: number, sortie: Posture): void {
  for (const n in a.pieces) sortie.pieces[n] = a.pieces[n] + ((b.pieces[n] ?? 0) - a.pieces[n]) * k;
  for (const n in b.pieces) if (a.pieces[n] === undefined) sortie.pieces[n] = b.pieces[n] * k;
  sortie.pos.copy(a.pos).lerp(b.pos, k); sortie.quat.copy(a.quat).slerp(b.quat, k);
  for (let i = 0; i < 2; i++) for (let n = 0; n < 2; n++) sortie.doigts[i][n] = a.doigts[i][n] + (b.doigts[i][n] - a.doigts[i][n]) * k;
}
function copierDans(a: Posture, sortie: Posture): void {
  for (const n in a.pieces) sortie.pieces[n] = a.pieces[n];
  sortie.pos.copy(a.pos); sortie.quat.copy(a.quat);
  for (let i = 0; i < 2; i++) for (let n = 0; n < 2; n++) sortie.doigts[i][n] = a.doigts[i][n];
}
/** Les bras d'un lutteur qui se jette en défense (config, `sursaut.mordu.membres`) : la pièce gauche, la droite, l'angle visé. */
const BRAS_TENDUS = Object.entries(K.sursaut.mordu.membres).map(([n, vise]) => [`${n}Gauche`, `${n}${/ain$/.test(n) ? 'Droite' : 'Droit'}`, vise] as const);
const postureNeuve = (): Posture => ({ pos: new THREE.Vector3(), quat: new THREE.Quaternion(), pieces: {}, doigts: [[0, 0], [0, 0]] });
const plus = (pieces: Record<string, number>, n: string, x: number) => { pieces[n] = (pieces[n] ?? 0) + x; };
const entreeNeuve = (): EntreeCouche => ({ pos: { x: 0, z: 0 }, cap: 0, adv: { x: 0, z: 0 }, advVit: { x: 0, z: 0 }, gesteAdverse: null, mordu: 0, actif: false, dureeBase: 1, dureeAvance: 1 });

/** La réponse d'un lutteur que la couche ne pose pas : calculée (ses nombres suivent le combat), jamais lue. */
const muette = sortieNeuve();

/** `m` : mètres de la scène par mètre du tapis ; `lireGarde` : les deux gardes, là où se tient chaque lutteur. */
export function creerCouches(lutteurs: Lutteur3D[], m: number, lireGarde: LireGarde): Couches {
  const etats: CoucheLutteur[] = [coucheNeuve(0), coucheNeuve(1.3)], sorties: SortieCouche[] = [sortieNeuve(), sortieNeuve()], sortie = [false, false];
  const os: (Os | null | undefined)[] = [undefined, undefined], cout = { ms: 0, images: 0, pas: 0 };
  const lire = (j: Qui) => (os[j] === undefined ? (os[j] = osDe(lutteurs[j])) : os[j]);
  const dejaPasse = [-1, -1], chute = [0, 0], posee = [0, 0]; // `posee` : depuis combien de secondes la couche pose ce lutteur, sans interruption
  // Remplis de nouveau à chaque image : ce que la couche lit du combat, les deux gardes lues, la pose rendue.
  const entrees = [entreeNeuve(), entreeNeuve()], lueA = postureNeuve(), lueB = postureNeuve(), poses: (Posture | null)[] = [null, null];
  const entrer = (j: Qui, e: EtatTapis, actif: boolean, geste: number | null, base: number, avance: number): EntreeCouche => {
    const x = entrees[j];
    x.pos = e.l[j].pos; x.cap = capVers(e, j); x.adv = e.l[autre(j)].pos; x.advVit = etats[autre(j)].vit; x.gesteAdverse = geste; x.mordu = e.l[j].ouvertPar === 'feinte' ? e.l[j].ouvert : 0; x.actif = actif; x.dureeBase = base; x.dureeAvance = avance;
    return x;
  };
  const lacher = (o: Os) => { for (let n = 0; n < 2; n++) o.jambes[n].pose = o.jambes[n].enPas = false; };
  return {
    garde(j, e, dt, durees) {
      const t0 = performance.now(), l = e.l[j], a = e.l[autre(j)];
      const s = avancerCouche(etats[j], entrer(j, e, true, a.geste ? a.geste.age : null, durees[0], durees[1]), dt, sorties[j]);
      sortie[j] = true; dejaPasse[j] = etats[j].heure;
      const A = lireGarde('garde-base', s.tBase, j, l.pos, s.cap, lueA), B = s.mouvement > 0.01 ? lireGarde('garde-avancer', s.tAvance, j, l.pos, s.cap, lueB) : null;
      if (!A && !B) { cout.ms += performance.now() - t0; return null; }
      const p = (poses[j] ??= postureNeuve()), w = s.poids, pieces = p.pieces;
      for (const n in pieces) pieces[n] = 0;
      if (A && B) melangerDans(A, B, s.mouvement, p); else copierDans((A ?? B)!, p);
      // Le buste et la tête rattrapent vers l'autre ; les bras montent vers lui ; chaque main touche à son tour.
      plus(pieces, 'tourneBuste', s.torsion * w); plus(pieces, 'tourneTete', s.tete * w);
      plus(pieces, 'brasGauche', (s.bras + s.touches[0]) * w); plus(pieces, 'brasDroit', (s.bras + s.touches[1]) * w);
      plus(pieces, 'avantBrasGauche', (s.avantBras - s.touches[0] * 0.8) * w); plus(pieces, 'avantBrasDroit', (s.avantBras - s.touches[1] * 0.8) * w);
      // Il a mordu à une feinte : le buste plonge, la tête reste levée vers l'autre, les bras vont vers leur pose de sprawl.
      if (s.tendus !== 0) {
        plus(pieces, 'buste', s.buste * w); plus(pieces, 'tete', s.hoche * w);
        for (const [g, d, vise] of BRAS_TENDUS) { plus(pieces, g, (vise - (pieces[g] ?? 0)) * s.tendus * w); plus(pieces, d, (vise - (pieces[d] ?? 0)) * s.tendus * w); }
      }
      // Le corps penché (autour des pieds, comme un vrai appui), dans le repère de son bassin.
      qa.setFromAxisAngle(AXE_Y, s.cap); qb.setFromAxisAngle(AXE_X, s.penche * w).multiply(q0.setFromAxisAngle(AXE_Z, s.roule * w));
      qCap.copy(qa).multiply(qb).multiply(qa.invert()); p.quat.premultiply(qCap);
      // Le bassin : il descend ; pendant un pas, il glisse vers le pied posé et creuse.
      const pos = p.pos; pos.y -= s.baisse * m * w; chute[j] = s.baisse * m * w;
      pos.x -= Math.sin(s.cap) * s.recul * m * w; pos.z -= Math.cos(s.cap) * s.recul * m * w;
      const o = lire(j);
      if (o) for (let n = 0; n < 2; n++) {
        const jb = o.jambes[n]; if (!jb.enPas) continue;
        const autreJ = o.jambes[1 - n], creux = P.creuxM * m * Math.sin(Math.PI * jb.t) * w; pos.y -= creux; chute[j] += creux;
        if (autreJ.pose) { w1.subVectors(autreJ.ancre, pos).setY(0); const d = w1.length(); if (d > 1e-6) pos.addScaledVector(w1, (Math.min(d, P.bassinM * m) / d) * Math.sin(Math.PI * jb.t) * w); }
      }
      cout.ms += performance.now() - t0;
      return p;
    },
    apres(j, e, dt, actif) {
      const t0 = performance.now(), c = etats[j];
      if (!actif) {
        // Pas posé par la couche à cette image : elle s'efface (et ses nombres continuent de suivre le combat). Le bassin n'est plus
        // baissé par elle : les pieds ne doivent pas en tenir compte (relecture de la nuit). Sa prochaine pose sera neuve : la scène
        // garde peut-être celle-ci pour un fondu.
        chute[j] = 0; poses[j] = null; posee[j] = 0;
        if (dejaPasse[j] !== c.heure) avancerCouche(c, entrer(j, e, false, null, 1, 1), dt, muette);
      }
      dejaPasse[j] = -1; if (actif) posee[j] += dt;
      const o = lire(j), s = sorties[j], L = lutteurs[j];
      // Le tibia : le pantin ne remet que son pli (x) ; le buste : jamais. On les remet au repos avant de corriger (sinon ça s'additionne),
      // à chaque image, même quand la couche n'a encore rien posé (relecture de la nuit).
      if (o) for (let n = 0; n < o.repos.length; n++) { const b = o.repos[n][0], q = o.repos[n][1]; if (b === o.jambes[0].genou || b === o.jambes[1].genou) { const x = b.rotation.x; b.quaternion.copy(q); b.rotation.x = x; } else b.quaternion.copy(q); }
      if (!o || !sortie[j] || !L.pantin) { cout.ms += performance.now() - t0; return; }
      const w = c.poids;
      if (w <= 0) { lacher(o); return; } // effacée : cette image ne compte pas dans le temps par image
      L.g.updateMatrixWorld(true);
      const devant = devantLui.set(Math.sin(s.cap), 0, Math.cos(s.cap));
      for (let n = 0; n < 2; n++) {
        const jb = o.jambes[n]; jb.pied.getWorldPosition(jb.anime);
        // La hauteur de la cheville pied posé : celle où les orteils touchent le tapis comme le voulait le clip (les gardes sont sur la
        // pointe des pieds), le corps baissé par la couche compris : la semelle ne s'enfonce pas plus qu'avant.
        // De retour d'une prise ou du sol, le corps se relève encore (le fondu de la scène) : elle suit le clip tel quel. Ensuite elle
        // descend vite et remonte lentement (un pied que le clip lève pour avancer ne la relève pas) : jamais un pied qui reste en l'air.
        const orteil = jb.orteil ? jb.orteil.getWorldPosition(w1).y : jb.anime.y, voulu = orteil + chute[j];
        jb.bas = jb.bas === null || !actif || posee[j] < P.solEntreeS ? voulu : jb.bas + (voulu - jb.bas) * (1 - Math.exp(-dt / (voulu < jb.bas ? P.solBasS : P.solS)));
        jb.sol = jb.bas + (jb.anime.y - orteil);
      }
      // Il a mordu à une feinte : son pied avant (celui du clip le plus près de l'autre) vise plus loin en arrière, puis revient ; il y va d'un pas.
      if (Math.abs(s.jambe) > 1e-3) {
        const g = o.jambes[0].anime, d = o.jambes[1].anime, n = (g.x - d.x) * devant.x + (g.z - d.z) * devant.z > 0 ? 0 : 1;
        o.jambes[n].anime.addScaledVector(devant, -s.jambe * m * w);
      }
      // Les pieds : posés, ils accrochent le tapis ; quand le corps s'éloigne trop d'un pied, il fait un pas (un pied à la fois).
      for (let n = 0; n < 2; n++) {
        const jb = o.jambes[n], F = jb.anime, h = jb.sol;
        if (!jb.pose || !actif) { jb.ancre.copy(F).setY(h); jb.pose = true; jb.enPas = false; }
        but.set(s.vit.x, 0, s.vit.z).multiplyScalar(P.avanceS * m).add(F).setY(h);
        if (jb.enPas) {
          jb.vers.lerp(but, Math.min(1, dt * 12)); jb.t = Math.min(1, jb.t + dt / P.dureeS);
          if (jb.t >= 1) { jb.ancre.copy(jb.vers); jb.enPas = false; }
        } else if (!o.jambes[1 - n].enPas) {
          // Un pas quand le corps s'est éloigné du pied posé, ou quand la jambe d'appui arrive presque tendue.
          const hanche = jb.cuisse.getWorldPosition(w1), longueur = hanche.distanceTo(jb.genou.getWorldPosition(w2)) + w2.distanceTo(F);
          // (seulement si c'est l'ancrage qui tend la jambe, pas le clip lui-même : sinon le pied piétinerait sur place)
          const dAncre = hanche.distanceTo(w3.copy(jb.ancre).setY(h)), dClip = hanche.distanceTo(w3.copy(F).setY(h));
          const tendue = dAncre > P.tenduMax * longueur && dAncre > dClip + 0.01 * m;
          if (tendue || Math.hypot(F.x - jb.ancre.x, F.z - jb.ancre.z) > P.seuilM * m) { jb.de.copy(jb.ancre); jb.vers.copy(but); jb.t = 0; jb.enPas = true; cout.pas++; }
        }
      }
      for (let n = 0; n < 2; n++) {
        const jb = o.jambes[n];
        // Pendant le pas : de `de` à `vers`, levé au milieu ; sinon, sur son ancre.
        if (jb.enPas) cible.copy(jb.de).lerp(jb.vers, jb.t * jb.t * (3 - 2 * jb.t)).setY(jb.sol + P.hautM * m * Math.sin(Math.PI * jb.t)); else cible.copy(jb.ancre).setY(jb.sol);
        deuxOs(jb.cuisse, jb.genou, jb.pied, cible.lerp(jb.anime, 1 - w), devant);
      }
      // La respiration : le buste se soulève, la tête compense (le regard reste sur l'autre).
      const r = s.souffle * w;
      for (let i = 0; i < o.buste.length; i++) o.buste[i].quaternion.multiply(q1.setFromAxisAngle(AXE_X, -r * (i === 0 ? 0.6 : 0.4)));
      if (o.tete) o.tete.quaternion.multiply(q1.setFromAxisAngle(AXE_X, r * 0.8));
      cout.ms += performance.now() - t0; cout.images++;
    },
    remettre() { etats[0] = coucheNeuve(0); etats[1] = coucheNeuve(1.3); sortie[0] = sortie[1] = false; posee[0] = posee[1] = 0; poses[0] = poses[1] = null; for (const o of os) if (o) { lacher(o); o.jambes[0].bas = o.jambes[1].bas = null; } },
    mesures: () => ({ ...cout }),
  };
}

/** La sonde des pieds (adresse ?sondePieds, seulement pour les mesures : src/page/anim-option.ts ; mesure de la nuit du 23/12/2026, avant comme après) : debout, sans geste, le pied
 *  d'appui (celui dont les orteils sont les plus bas) glisse-t-il sur le tapis (cm par seconde) ? et à quelle hauteur sont ses
 *  orteils (cm) ? Lue par `window.__sondePieds`. */
export function creerSondePieds(lutteurs: Lutteur3D[], m: number) {
  const os: (Os | null | undefined)[] = [undefined, undefined], avant: ({ n: number; p: THREE.Vector3 } | null)[] = [null, null];
  const b = { secondes: 0, glisseCm: 0, appuiS: 0, orteilsCm: 0, orteilsMinCm: Infinity };
  (window as unknown as { __sondePieds: typeof b }).__sondePieds = b;
  return (e: EtatTapis, dt: number) => {
    if (e.phase !== 'debout' || dt <= 0) { avant[0] = avant[1] = null; return; }
    b.secondes += dt;
    for (const j of [0, 1] as Qui[]) {
      if (e.l[j].geste) { avant[j] = null; continue; }
      const o = os[j] === undefined ? (os[j] = osDe(lutteurs[j])) : os[j];
      if (!o) continue;
      lutteurs[j].g.updateMatrixWorld(true);
      const bas = o.jambes.map((jb) => (jb.orteil ?? jb.pied).getWorldPosition(new THREE.Vector3())), n = bas[0].y <= bas[1].y ? 0 : 1, p = bas[n], cm = 100 / m;
      b.orteilsCm += p.y * cm * dt; b.orteilsMinCm = Math.min(b.orteilsMinCm, p.y * cm);
      const q = avant[j];
      if (q && q.n === n) { b.glisseCm += Math.hypot(p.x - q.p.x, p.z - q.p.z) * cm; b.appuiS += dt; }
      avant[j] = { n, p };
    }
  };
}
