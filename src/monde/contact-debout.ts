// Le contact debout du Tapis Libre, à l'écran (Corentin, 24/12/2026 : « les lutteurs s'accrochent vraiment avant d'attaquer » ; les nombres :
// src/moteur/contact-debout.ts, REGLES.combat3d.tapisLibre.contact). C'est un filtre, posé en dernier sur ce que la scène montre : quoi que
// jouent les deux corps, il écarte leurs têtes si elles se traversent, puis, quand ils sont près et en garde, il met leurs mains sur l'autre.
// Son poids monte et descend en douceur : il n'a rien à savoir du geste qui suit. Affichage seulement ; les corps et les vecteurs
// sont des objets gardés, remplis de nouveau à chaque image.
import * as THREE from 'three';
import { REGLES } from '../moteur/config';
import { accrocheNeuve, accrocher, avancerAccroche, hautGabarit, pencheContact, pointDeCuisse, sensNeuf, type MesuresBras, type MesuresHaut } from '../moteur/contact-debout';
import { ecartsNeufs, mesuresGabarit, poserGarde, type GardePerso, type MesuresCorps } from '../moteur/gardes-perso';
import { doux } from '../moteur/raccords';
import { TAILLE_M } from '../moteur/tapis-libre';
import { mesurerCorps } from './gardes-perso';
import type { Lutteur3D, Posture } from './lutteurs3d';

const K = REGLES.combat3d.tapisLibre.contact, MAIN = REGLES.combat3d.clips.gabarit.longueurs.main;
const MAINS = ['mainGauche', 'mainDroite'], VRILLES = [['vrilleAvantBrasGauche', 'vrilleMainGauche'], ['vrilleAvantBrasDroit', 'vrilleMainDroite']];
/** Ce qu'on fait sans lâcher : tirer la nuque (matraquage, contrôle nuque) ou prendre la jambe. */
export type GesteTenu = 'nuque' | 'jambe';
/** Une garde sans écart : les pieds restent où ils sont. */
const TELLE: GardePerso = { haut: 0, penche: 0, pieds: REGLES.combat3d.tapisLibre.gardesPerso.commun.appuisClip, talons: [0, 0], pieces: {}, mouvements: [] };
const postureNeuve = (): Posture => ({ pos: new THREE.Vector3(), quat: new THREE.Quaternion(), pieces: {}, doigts: [[0, 0], [0, 0]] });

/** Le haut du corps d'un modèle à squelette, lu dans sa pose de repos ; null : il n'a pas les os qu'il faut. */
export function mesurerHaut(g: THREE.Object3D, T: number): MesuresHaut | null {
  g.updateMatrixWorld(true);
  const os = new Map<string, THREE.Object3D>(); g.traverse((o) => { if ((o as THREE.Bone).isBone && !os.has(o.name)) os.set(o.name, o); });
  const lire = (n: string) => { const o = os.get(n); return o ? g.worldToLocal(o.getWorldPosition(new THREE.Vector3())) : null; };
  const bras = (c: 'Left' | 'Right'): MesuresBras | null => {
    const e = lire(`${c}Arm`), a = lire(`${c}ForeArm`), p = lire(`${c}Hand`); if (!e || !a || !p) return null;
    const main = p.sub(a); main.multiplyScalar(1 + (MAIN * T) / main.length()); // jusqu'à la paume
    return { epaule: e, bras: a.clone().sub(e), main };
  };
  const taille = lire('Body'), cou = lire('Head'), a = bras('Left'), b = bras('Right');
  return taille && cou && a && b ? { taille, cou, bras: [a, b] } : null;
}

/** `m` : unités de la scène par mètre. */
export function creerContact(lutteurs: readonly Lutteur3D[], m: number, calme: boolean) {
  const T = TAILLE_M * m, neutre = mesuresGabarit(T), jambes: [MesuresCorps, MesuresCorps] = [neutre, neutre], hauts: [MesuresHaut, MesuresHaut] = [hautGabarit(T), hautGabarit(T)];
  // Dès que le modèle est là (au repos) : ses vraies mesures. Un modèle sans ces os garde celles du corps de calcul.
  lutteurs.forEach((L, j) => void L.charge.then(() => { if (!L.pantin) return; jambes[j as 0 | 1] = mesurerCorps(L.g) ?? neutre; hauts[j as 0 | 1] = mesurerHaut(L.g, T) ?? hauts[j as 0 | 1]; }, () => undefined));
  const etat = accrocheNeuve(), sens = sensNeuf(), poses: [Posture, Posture] = [postureNeuve(), postureNeuve()], penches = [ecartsNeufs(), ecartsNeufs()], ecarts: [number, number] = [0, 0], duo: [Posture, Posture] = [poses[0], poses[1]];
  const hoche: [number, number] = [0, 0], cuisse: [number, number] = [0, 0], part = [0, 0], jambe: [0 | 1, 0 | 1] = [1, 1], tire = [[0, 0, 0], [0, 0, 0]], A = new THREE.Vector3(), B = new THREE.Vector3();
  let droits = 0, heure = 0, penche = 0;
  return {
    /** Le poids de l'accroche (0 à 1), pour la garde personnelle qui s'efface, et pour les mesures. */
    poids: () => doux(etat.poids),
    /** Ils se tiennent : un matraquage ou un contrôle se fait alors sans lâcher. */
    tient: () => etat.tient && etat.poids > 0.5,
    /**
     * Les deux corps à montrer, d'après ce que la scène voulait. `d` : la distance entre les bassins (m) ; `debout` : le combat est debout ;
     * `garde` : les deux sont en garde, sans geste (ou avec un geste qui se fait sans lâcher : `gestes`, un par lutteur).
     */
    appliquer(p: readonly [Posture, Posture], d: number, debout: boolean, garde: boolean, dt: number, gestes: readonly [GesteTenu | null, GesteTenu | null] = [null, null]): readonly [Posture, Posture] {
      heure += dt; avancerAccroche(etat, d, debout && garde, dt); droits = Math.min(1, Math.max(0, droits + (debout ? dt : -dt) / K.videS));
      const w = doux(etat.poids), v = doux(droits);
      if (w <= 0) sens.neuf = true;
      const loin = v <= 0 || d > K.lacheM + 0.2;
      if (w <= 0 && loin && Math.abs(penche) < 1e-3) { penche = 0; return p; }
      // Ils se poussent : quand l'un appuie, l'autre plie un peu, et les épaules tournent.
      const L = K.lutte, vie = calme ? 0 : w, a = Math.sin(2 * Math.PI * L.hz[0] * heure) * vie, b = Math.sin(2 * Math.PI * L.hz[1] * heure + 1) * vie;
      const suit = 1 - Math.exp(-K.gestes.vif * dt);
      for (let j = 0; j < 2; j++) {
        const moi = gestes[j], lui = gestes[1 - j];
        for (let n = 0; n < 3; n++) tire[j][n] += (((moi ? K.gestes[moi].moi[n] : 0) + (lui ? K.gestes[lui].lui[n] : 0)) * w - tire[j][n]) * suit;
        // La jambe la plus proche, choisie quand il commence à descendre la main.
        if (moi === 'jambe' && part[j] <= 0) { pointDeCuisse(p[1 - j], T, 0, 1, A); pointDeCuisse(p[1 - j], T, 1, 1, B); jambe[j] = A.distanceTo(p[j].pos) < B.distanceTo(p[j].pos) ? 0 : 1; }
        part[j] = Math.min(1, Math.max(0, part[j] + (moi === 'jambe' ? dt : -dt) / K.cuisse.vaS)); cuisse[j] = doux(part[j]);
        ecarts[j] = (j ? -1 : 1) * L.penche * a + tire[j][0]; hoche[j] = K.front.tete * w + tire[j][2];
      }
      // Sans s'accrocher, on ne fait que se redresser, juste ce qu'il faut ; accrochés, on vient jusqu'au contact.
      const serre = w > 0 ? pencheContact(p, hauts, T, K.jeuM * m, K.min, K.max, ecarts, hoche, w) : 0, evite = w < 1 && !loin ? pencheContact(p, hauts, T, K.videM * m, K.min, 0, ecarts, hoche, w) * v : 0, vise = evite + (serre - evite) * w;
      // Jamais plus vite que `vite` : quand le contact passe d'un front à une épaule, le corps y va, il ne saute pas.
      penche += Math.min(K.vite * dt, Math.max(-K.vite * dt, vise - penche)); const k = penche;
      if (w <= 0 && Math.abs(k) < 1e-3) return p;
      for (let j = 0; j < 2; j++) {
        const s = penches[j], x = k + ecarts[j]; s.penche = x; s.haut = -K.bas * w + (j ? -1 : 1) * L.haut * b + tire[j][1];
        s.pieces.tete = hoche[j] - x * K.regard; s.pieces.tourneBuste = L.tourne * b; s.pieces.inclineTete = K.front.cote * w; s.pieces.tourneTete = K.front.tourne * w;
        // Le poids s'installe avec l'écart : rien ne saute quand le filtre commence.
        const plein = Math.max(w, Math.min(1, Math.abs(k) / 0.05)), u = 1 / Math.max(plein, 1e-3); s.penche *= u; s.haut *= u; for (const n in s.pieces) s.pieces[n] *= u;
        poserGarde(p[j], TELLE, s, plein, jambes[j], jambes[j], m, false, poses[j]);
        for (let i = 0; i < 2; i++) { poses[j].doigts[i][0] = p[j].doigts[i][0]; poses[j].doigts[i][1] = p[j].doigts[i][1]; }
      }
      if (w > 0) {
        sens.pas = K.brasVite * dt; accrocher(duo, hauts, T, w, cuisse, jambe, sens);
        for (const P of poses) for (let i = 0; i < 2; i++) {
          const n = MAINS[i]; P.pieces[n] = (P.pieces[n] ?? 0) * (1 - w) + K.mains.poignet[i] * w; P.doigts[i][0] += (K.mains.doigts[i] - P.doigts[i][0]) * w; P.doigts[i][1] *= 1 - w;
          for (const v of VRILLES[i]) if (P.pieces[v]) P.pieces[v] *= 1 - w;
        }
      }
      return duo;
    },
    recommencer() { etat.pres = etat.poids = 0; etat.tient = false; droits = 0; sens.neuf = true; part[0] = part[1] = 0; penche = 0; for (const t of tire) t.fill(0); },
  };
}
