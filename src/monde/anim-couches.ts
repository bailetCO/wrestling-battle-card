// WBC-ANIM, étape 1 (prototype à juger, nuit du 23/12/2026) : le côté affichage de l'animation calculée du Tapis Libre, debout, en
// garde (les nombres : src/moteur/anim-couches.ts ; les chiffres : REGLES.combat3d.tapisLibre.animCouches). Allumée seulement par
// l'adresse ?anim=couches. Affichage seulement : la scène lit l'état du combat, rien ici n'y écrit.
// - garde() : la pose de la garde (les deux clips mélangés), penchée, tournée, baissée, avec les bras qui suivent l'autre ;
// - apres() : une fois le corps posé, les pieds accrochent le tapis et font des pas (cinématique inverse à deux os : cuisse, tibia),
//   le bassin glisse vers le pied posé, le buste respire.
import * as THREE from 'three';
import { REGLES } from '../moteur/config';
import { avancerCouche, coucheNeuve, type CoucheLutteur, type SortieCouche } from '../moteur/anim-couches';
import { autre, capVers, type EtatTapis, type Qui } from '../moteur/tapis-libre';
import type { Lutteur3D, Posture } from './lutteurs3d';

const K = REGLES.combat3d.tapisLibre.animCouches, P = K.pieds;
/** Allumée par l'adresse (prototype à juger : jamais pour les joueurs tant que Corentin n'a pas décidé). */
export const couchesDemandees = (): boolean => typeof location !== 'undefined' && /[?&]anim=couches\b/.test(location.search);

interface Pas { de: THREE.Vector3; vers: THREE.Vector3; t: number }
interface Jambe { cuisse: THREE.Object3D; genou: THREE.Object3D; pied: THREE.Object3D; orteil: THREE.Object3D | null; /** La hauteur de contact des orteils voulue par le clip (lissée : le penché du corps ne les enfonce pas). */ bas: number | null; ancre: THREE.Vector3 | null; pas: Pas | null }
interface Os { jambes: [Jambe, Jambe]; buste: THREE.Object3D[]; tete: THREE.Object3D | null; /** Les os que le pantin ne remet pas en entier à chaque image (tibias : seulement x ; buste : jamais), et leur repos. */ repos: [THREE.Object3D, THREE.Quaternion][] }

export interface Couches {
  /** La pose de garde de `j` (à donner à `poser`). `corps(clip, t, cap)` : la posture d'un clip de garde là où il se tient. */
  garde(j: Qui, e: EtatTapis, dt: number, corps: (clip: string, t: number, cap: number) => Posture | null, durees: [number, number]): Posture | null;
  /** Après la pose de l'image (les deux lutteurs, toujours) : pieds, bassin, respiration. `actif` : `garde` a posé ce lutteur. */
  apres(j: Qui, e: EtatTapis, dt: number, actif: boolean): void;
  remettre(): void;
  /** Le temps passé dans la couche (ms), le nombre d'images et de pas des pieds (pour la mesure du coût et des appuis). */
  mesures(): { ms: number; images: number; pas: number };
}

const AXE_X = new THREE.Vector3(1, 0, 0), AXE_Y = new THREE.Vector3(0, 1, 0), AXE_Z = new THREE.Vector3(0, 0, 1);
const va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3(), w1 = new THREE.Vector3(), w2 = new THREE.Vector3(), w3 = new THREE.Vector3();
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qp = new THREE.Quaternion(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), qPied = new THREE.Quaternion();
const acosB = (x: number) => Math.acos(Math.min(1, Math.max(-1, x)));

/** Tourne un os de `r` (rotation dans le repère du monde, autour de lui-même). */
function tournerMonde(o: THREE.Object3D, r: THREE.Quaternion) {
  o.getWorldQuaternion(qa); o.parent!.getWorldQuaternion(qp);
  // nouvelle rotation locale = parent⁻¹ · r · monde
  o.quaternion.copy(qp.invert().multiply(r).multiply(qa));
}

/** La cinématique inverse à deux os (cuisse, tibia) : le pied (la cheville) va sur `cible`, le genou plie dans son plan, vers `devant`
 *  s'il est tendu. La semelle garde son orientation d'avant. Méthode analytique (loi des cosinus) : quelques microsecondes. */
export function deuxOs(cuisse: THREE.Object3D, genou: THREE.Object3D, pied: THREE.Object3D, cible: THREE.Vector3, devant: THREE.Vector3) {
  pied.getWorldQuaternion(qPied);
  cuisse.getWorldPosition(va); genou.getWorldPosition(vb); pied.getWorldPosition(vc);
  const lab = va.distanceTo(vb), lcb = vb.distanceTo(vc), eps = 1e-4 * (lab + lcb), lat = Math.min(lab + lcb - eps, Math.max(eps, va.distanceTo(cible)));
  const ac = w1.subVectors(vc, va).normalize(), ab = w2.subVectors(vb, va).normalize();
  const ba = new THREE.Vector3().subVectors(va, vb).normalize(), bc = new THREE.Vector3().subVectors(vc, vb).normalize(), at = w3.subVectors(cible, va).normalize();
  const ac_ab0 = acosB(ac.dot(ab)), ba_bc0 = acosB(ba.dot(bc)), ac_at0 = acosB(ac.dot(at));
  const ac_ab1 = acosB((lcb * lcb - lab * lab - lat * lat) / (-2 * lab * lat)), ba_bc1 = acosB((lat * lat - lab * lab - lcb * lcb) / (-2 * lab * lcb));
  const axe0 = new THREE.Vector3().crossVectors(ac, ab);
  if (axe0.lengthSq() < 1e-8) axe0.crossVectors(ac, devant); // jambe tendue : le genou plie vers l'avant
  axe0.normalize();
  const axe1 = new THREE.Vector3().crossVectors(ac, at);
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
    return cuisse && genou && pied && genou.parent === cuisse && pied.parent === genou ? { cuisse, genou, pied, orteil: os.get(`${c}Toe`) ?? null, bas: null, ancre: null, pas: null } : null;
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

const melanger = (a: Posture, b: Posture, k: number): Posture => {
  const pieces: Record<string, number> = {};
  for (const n of new Set([...Object.keys(a.pieces), ...Object.keys(b.pieces)])) pieces[n] = (a.pieces[n] ?? 0) + ((b.pieces[n] ?? 0) - (a.pieces[n] ?? 0)) * k;
  return { pos: a.pos.clone().lerp(b.pos, k), quat: a.quat.clone().slerp(b.quat, k), pieces, doigts: a.doigts.map((d, i) => [d[0] + (b.doigts[i][0] - d[0]) * k, d[1] + (b.doigts[i][1] - d[1]) * k]) as Posture['doigts'] };
};

/** `m` : mètres de la scène par mètre du tapis. */
export function creerCouches(lutteurs: Lutteur3D[], m: number): Couches {
  const etats: CoucheLutteur[] = [coucheNeuve(0), coucheNeuve(1.3)], sorties: (SortieCouche | null)[] = [null, null];
  const os: (Os | null | undefined)[] = [undefined, undefined], cout = { ms: 0, images: 0, pas: 0 };
  const lire = (j: Qui) => (os[j] === undefined ? (os[j] = osDe(lutteurs[j])) : os[j]);
  const dejaPasse = [-1, -1], chute = [0, 0];
  // Le pas d'un pied : de `de` à `vers`, levé au milieu.
  const surPas = (p: Pas, h: number, sortie: THREE.Vector3) => {
    const k = p.t * p.t * (3 - 2 * p.t);
    return sortie.copy(p.de).lerp(p.vers, k).setY(h + P.hautM * m * Math.sin(Math.PI * p.t));
  };
  return {
    garde(j, e, dt, corps, durees) {
      const t0 = performance.now(), l = e.l[j], a = e.l[autre(j)];
      const s = avancerCouche(etats[j], { pos: l.pos, cap: capVers(e, j), adv: a.pos, advVit: etats[autre(j)].vit, gesteAdverse: a.geste ? a.geste.age : null, actif: true, dureeBase: durees[0], dureeAvance: durees[1] }, dt);
      sorties[j] = s; dejaPasse[j] = etats[j].heure;
      const A = corps('garde-base', s.tBase, s.cap), B = s.mouvement > 0.01 ? corps('garde-avancer', s.tAvance, s.cap) : null;
      const p0 = A && B ? melanger(A, B, s.mouvement) : A ?? B;
      if (!p0) { cout.ms += performance.now() - t0; return null; }
      const w = s.poids, pieces = { ...p0.pieces }, plus = (n: string, x: number) => { pieces[n] = (pieces[n] ?? 0) + x * w; };
      // Le buste et la tête rattrapent vers l'autre ; les bras montent vers lui ; chaque main touche à son tour.
      plus('tourneBuste', s.torsion); plus('tourneTete', s.tete);
      plus('brasGauche', s.bras + s.touches[0]); plus('brasDroit', s.bras + s.touches[1]);
      plus('avantBrasGauche', s.avantBras - s.touches[0] * 0.8); plus('avantBrasDroit', s.avantBras - s.touches[1] * 0.8);
      // Le corps penché (autour des pieds, comme un vrai appui), dans le repère de son bassin.
      qa.setFromAxisAngle(AXE_Y, s.cap); qb.setFromAxisAngle(AXE_X, s.penche * w).multiply(q0.setFromAxisAngle(AXE_Z, s.roule * w));
      const quat = qa.clone().multiply(qb).multiply(qa.clone().invert()).multiply(p0.quat);
      // Le bassin : il descend ; pendant un pas, il glisse vers le pied posé et creuse.
      const pos = p0.pos.clone(); pos.y -= s.baisse * m * w; chute[j] = s.baisse * m * w;
      const o = lire(j);
      if (o) for (const [n, jb] of o.jambes.entries()) if (jb.pas) {
        const autreJ = o.jambes[1 - n], creux = P.creuxM * m * Math.sin(Math.PI * jb.pas.t) * w; pos.y -= creux; chute[j] += creux;
        if (autreJ.ancre) { w1.subVectors(autreJ.ancre, pos).setY(0); const d = w1.length(); if (d > 1e-6) pos.addScaledVector(w1, (Math.min(d, P.bassinM * m) / d) * Math.sin(Math.PI * jb.pas.t) * w); }
      }
      cout.ms += performance.now() - t0;
      return { pos, quat, pieces, doigts: p0.doigts };
    },
    apres(j, e, dt, actif) {
      const t0 = performance.now(), c = etats[j];
      if (!actif) {
        // Pas posé par la couche à cette image : elle s'efface (et ses nombres continuent de suivre le combat). Le bassin n'est plus
        // baissé par elle : les pieds ne doivent pas en tenir compte (relecture de la nuit).
        chute[j] = 0;
        if (dejaPasse[j] !== c.heure) avancerCouche(c, { pos: e.l[j].pos, cap: capVers(e, j), adv: e.l[autre(j)].pos, advVit: etats[autre(j)].vit, gesteAdverse: null, actif: false, dureeBase: 1, dureeAvance: 1 }, dt);
      }
      dejaPasse[j] = -1;
      const o = lire(j), s = sorties[j], L = lutteurs[j];
      // Le tibia : le pantin ne remet que son pli (x) ; le buste : jamais. On les remet au repos avant de corriger (sinon ça s'additionne),
      // à chaque image, même quand la couche n'a encore rien posé (relecture de la nuit).
      if (o) for (const [b, q] of o.repos) { if (b === o.jambes[0].genou || b === o.jambes[1].genou) { const x = b.rotation.x; b.quaternion.copy(q); b.rotation.x = x; } else b.quaternion.copy(q); }
      if (!o || !s || !L.pantin) { cout.ms += performance.now() - t0; return; }
      const w = c.poids;
      if (w <= 0) { for (const jb of o.jambes) { jb.ancre = null; jb.pas = null; } cout.ms += performance.now() - t0; cout.images++; return; }
      L.g.updateMatrixWorld(true);
      const devant = new THREE.Vector3(Math.sin(s.cap), 0, Math.cos(s.cap));
      // Les pieds : posés, ils accrochent le tapis ; quand le corps s'éloigne trop d'un pied, il fait un pas (un pied à la fois).
      const anime = o.jambes.map((jb) => jb.pied.getWorldPosition(new THREE.Vector3()));
      // La hauteur de la cheville pied posé : celle où les orteils touchent le tapis comme le voulait le clip (les gardes sont sur la
      // pointe des pieds), le corps baissé par la couche compris : la semelle ne s'enfonce pas plus qu'avant.
      const sol = o.jambes.map((jb, n) => {
        const orteil = jb.orteil ? jb.orteil.getWorldPosition(new THREE.Vector3()).y : anime[n].y, voulu = orteil + chute[j];
        jb.bas = jb.bas === null || !actif ? voulu : jb.bas + (voulu - jb.bas) * (1 - Math.exp(-dt / P.solS));
        return jb.bas + (anime[n].y - orteil);
      });
      o.jambes.forEach((jb, n) => {
        const F = anime[n], autreJ = o.jambes[1 - n];
        const h = sol[n];
        if (!jb.ancre || !actif) { jb.ancre = F.clone().setY(h); jb.pas = null; }
        const but = F.clone().addScaledVector(new THREE.Vector3(s.vit.x, 0, s.vit.z), P.avanceS * m).setY(h);
        if (jb.pas) {
          jb.pas.vers.lerp(but, Math.min(1, dt * 12)); jb.pas.t = Math.min(1, jb.pas.t + dt / P.dureeS);
          if (jb.pas.t >= 1) { jb.ancre!.copy(jb.pas.vers); jb.pas = null; }
        } else if (!autreJ.pas) {
          // Un pas quand le corps s'est éloigné du pied posé, ou quand la jambe d'appui arrive presque tendue.
          const hanche = jb.cuisse.getWorldPosition(w1), longueur = hanche.distanceTo(jb.genou.getWorldPosition(w2)) + w2.distanceTo(F);
          // (seulement si c'est l'ancrage qui tend la jambe, pas le clip lui-même : sinon le pied piétinerait sur place)
          const dAncre = hanche.distanceTo(w3.copy(jb.ancre).setY(h)), dClip = hanche.distanceTo(w3.copy(F).setY(h));
          const tendue = dAncre > P.tenduMax * longueur && dAncre > dClip + 0.01 * m;
          if (tendue || Math.hypot(F.x - jb.ancre.x, F.z - jb.ancre.z) > P.seuilM * m) { jb.pas = { de: jb.ancre.clone(), vers: but, t: 0 }; cout.pas++; }
        }
      });
      o.jambes.forEach((jb, n) => {
        const cible = jb.pas ? surPas(jb.pas, sol[n], new THREE.Vector3()) : jb.ancre!.clone().setY(sol[n]);
        cible.lerp(anime[n], 1 - w);
        deuxOs(jb.cuisse, jb.genou, jb.pied, cible, devant);
      });
      // La respiration : le buste se soulève, la tête compense (le regard reste sur l'autre).
      const r = s.souffle * w;
      for (const [i, b] of o.buste.entries()) b.quaternion.multiply(q1.setFromAxisAngle(AXE_X, -r * (i === 0 ? 0.6 : 0.4)));
      if (o.tete) o.tete.quaternion.multiply(q1.setFromAxisAngle(AXE_X, r * 0.8));
      cout.ms += performance.now() - t0; cout.images++;
    },
    remettre() { etats.splice(0, 2, coucheNeuve(0), coucheNeuve(1.3)); sorties[0] = sorties[1] = null; for (const o of os) if (o) for (const jb of o.jambes) { jb.ancre = null; jb.pas = null; jb.bas = null; } },
    mesures: () => ({ ...cout }),
  };
}

/** La sonde des pieds (adresse ?sondePieds, mesure de la nuit du 23/12/2026, avant comme après) : debout, sans geste, le pied
 *  d'appui (celui dont les orteils sont les plus bas) glisse-t-il sur le tapis (cm par seconde) ? et à quelle hauteur sont ses
 *  orteils (cm) ? Lue par `window.__sondePieds`. */
export const sondeDemandee = (): boolean => typeof location !== 'undefined' && /[?&]sondePieds\b/.test(location.search);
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
