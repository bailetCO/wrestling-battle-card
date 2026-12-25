// L'affichage du combat au sol (Corentin, 24/12/2026 ; règles : src/moteur/sol-positions.ts, scènes : outils/clips/sol.ts). Les règles
// disent où est celui du dessous, de quel côté l'autre le tient et quel passage se joue ; ici, on place les deux corps, on fait venir
// l'attaquant à sa place en contournant l'autre (jamais d'un saut, jamais à travers lui), et chacun se relève par étapes selon son
// état : sur le dos il roule, à plat ventre il pousse sur ses mains, puis à quatre pattes, à genoux, une jambe, debout.
import * as THREE from 'three';
import { REGLES } from '../moteur/config';
import { boudins } from '../moteur/corps-solides';
import { clipSol, effortElan, effortRate, memoireEffort, meneurSol, type MemoireEffort } from '../moteur/sol-positions';
import { capVers, type EtatTapis, type Point, type Qui, type Sol } from '../moteur/tapis-libre';
import { HAUTEUR_PERSONNAGE } from './modeles';
import { bassinDe, dureeDe, enFichier, instantDe, type Posture } from './lutteurs3d';

const POS = REGLES.combat3d.tapisLibre.solPositions, A = POS.affichage, T = HAUTEUR_PERSONNAGE, Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0);
const LEVER = 'sol-lever', borne = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), doux = (x: number) => { const k = borne(x); return k * k * (3 - 2 * k); };
const court = (de: number, a: number) => THREE.MathUtils.euclideanModulo(a - de + Math.PI, 2 * Math.PI) - Math.PI;
const mele = (a: number, b: number, k: number) => a + (b - a) * k;

const ASSIS = 1.05, MEMBRES = /^(bras|avantBras|ecarteBras|vrilleBras|jambe|tibia|ecarteJambe)/;
/** Une posture en trois angles : où va la tête (`a`), de combien le corps est penché (`p`), de combien il est roulé (`r`). */
interface Angles { a: number; p: number; r: number }
const tmpQ = new THREE.Quaternion(), tmpV = new THREE.Vector3();
function anglesDe(q: THREE.Quaternion): Angles {
  const u = tmpV.copy(Y).applyQuaternion(q), p = Math.acos(borne(u.y, -1, 1)), a = Math.hypot(u.x, u.z) > 1e-4 ? Math.atan2(u.x, u.z) : 0;
  const reste = tmpQ.setFromAxisAngle(X, -p).multiply(new THREE.Quaternion().setFromAxisAngle(Y, -a)).multiply(q);
  const r = court(0, 2 * Math.atan2(reste.y, reste.w));
  // Assis ou debout, penché en arrière : le même corps, compté depuis l'avant (il se redresse au lieu de faire demi-tour sur lui-même).
  return p < ASSIS && Math.abs(r) > Math.PI / 2 ? { a: a + Math.PI, p: -p, r: court(Math.PI, r) } : { a, p, r };
}
const quatDe = ({ a, p, r }: Angles) => new THREE.Quaternion().setFromAxisAngle(Y, a).multiply(tmpQ.setFromAxisAngle(X, p)).multiply(new THREE.Quaternion().setFromAxisAngle(Y, r));
/** Où regarde ce corps (couché : vers où va sa tête). */
const versOu = (x: Angles) => (Math.abs(x.p) > 0.7 ? (x.p > 0 ? x.a : x.a + Math.PI) : x.a + x.r);
/** Le point le plus bas du corps (mètres de la scène), pour qu'il ne s'enfonce ni ne flotte pendant un fondu. */
function plusBas(p: Posture, x: Angles): number {
  let bas = Infinity;
  for (const b of boudins({ haut: p.pos.y / T, penche: x.p, tourne: x.a, roule: x.r, pieces: p.pieces }, 0, 0, REGLES.combat3d.clips.gabarit)) bas = Math.min(bas, b.a[1] - b.r, b.b[1] - b.r);
  return bas * T;
}
/** La même posture dans un miroir (x devient -x) : gauche et droite échangées. */
const SIGNES = /^(tourne|incline)(Buste|Tete)$|^(tourne|roule)Pied/;
const autreMain = (n: string) => (/Gauche$/.test(n) ? n.replace(/Gauche$/, /jambe|main/i.test(n) ? 'Droite' : 'Droit') : n.replace(/Droite?$/, 'Gauche'));
export function miroirPosture(p: Posture): Posture {
  const pieces: Record<string, number> = {};
  for (const n in p.pieces) pieces[autreMain(n)] = SIGNES.test(n) ? -p.pieces[n] : p.pieces[n];
  return { pos: new THREE.Vector3(-p.pos.x, p.pos.y, p.pos.z), quat: new THREE.Quaternion(p.quat.x, -p.quat.y, -p.quat.z, p.quat.w), pieces, doigts: [p.doigts[1], p.doigts[0]] };
}

/** Entre la pose de départ d'une scène et la pose `p` : `k` (1 : toute la poussée ; moins : un lutteur fatigué pousse moins haut). */
function attenuer(p0: Posture, p: Posture, k: number): Posture {
  if (k >= 1) return p;
  const pieces: Record<string, number> = {}; for (const n of new Set([...Object.keys(p0.pieces), ...Object.keys(p.pieces)])) pieces[n] = mele(p0.pieces[n] ?? 0, p.pieces[n] ?? 0, k);
  const x: Posture = { pos: p0.pos.clone().lerp(p.pos, k), quat: p0.quat.clone().slerp(p.quat, k), pieces, doigts: p.doigts };
  x.pos.y += mele(plusBas(p0, anglesDe(p0.quat)), plusBas(p, anglesDe(p.quat)), k) - plusBas(x, anglesDe(x.quat));
  return x;
}

/** Un déplacement en cours : la posture d'où il part, et son heure. */
interface Trajet { de: Posture; angles: Angles; bas: number; depuis: number; duree: number; tour: boolean; /** De combien il tourne et roule jusqu'au but, suivis d'une image à l'autre (le but peut bouger). */ cap: number; roule: number; par: { angles: Angles; pieces: Record<string, number> } | null }
interface Lever { t0: number; vers: number; bassin: THREE.Vector3; depuis: number; /** Les bassins de la scène, au départ et à la fin. */ b0: THREE.Vector3; bF: THREE.Vector3; /** Au moins ce temps-là (s) : sa place est loin. */ auMoins: number }

export function creerSolPositions(m: number) {
  let signe = '', debutBoucle = 0, deboutDepuis = 0;
  // Un essai raté se voit : sa scène, depuis quand, et la force de celui qui pousse.
  let effort: { clip: string; depuis: number; force: number } | null = null, memoire: MemoireEffort[] | null = null; const elanVu: [boolean, boolean] = [false, false];
  const forceDe = (e: EtatTapis, j: Qui) => mele(A.force[0], A.force[1], borne(e.l[j].endurance / REGLES.combat3d.tapisLibre.endurance.max));
  const enBas = [false, false];
  const trajets: (Trajet | null)[] = [null, null], levers: (Lever | null)[] = [null, null];
  const partir = (j: Qui, montre: Posture, but: Posture, heure: number, tour: boolean) => {
    const angles = anglesDe(montre.quat), b = anglesDe(but.quat), loin = bassinDe(montre).distanceTo(bassinDe(but)) / m;
    const angle = Math.abs(court(angles.a, b.a)) * Math.sin(b.p) + Math.abs(angles.p - b.p) + Math.abs(court(angles.r, b.r));
    // Un grand déplacement se fait à quatre pattes, pas en se relevant.
    const I = tour && loin + angle > A.parDe ? instantDe(LEVER, 'reussie', A.parT) : null, q = I?.postures[0], x = q && anglesDe(q.quat);
    // Un bras ou une jambe qui a beaucoup à tourner prend son temps aussi, même si le corps ne bouge presque pas.
    let membre = 0; for (const n of new Set([...Object.keys(montre.pieces), ...Object.keys(but.pieces)])) if (MEMBRES.test(n)) membre = Math.max(membre, Math.abs((montre.pieces[n] ?? 0) - (but.pieces[n] ?? 0)));
    const duree = borne(Math.max(A.fonduS + loin * A.fonduParM + angle * A.fonduParRad, membre * A.fonduParMembre), I ? A.parS : A.fonduS, A.fonduMaxS);
    trajets[j] = { de: montre, angles, bas: plusBas(montre, angles), depuis: heure, duree, tour, cap: court(angles.a, b.a), roule: court(angles.r, b.r), par: q && x ? { angles: { ...x, a: angles.a + court(angles.a, b.a) / 2 }, pieces: q.pieces } : null };
  };
  /** La posture voulue `but`, rejointe depuis celle du trajet. `autour` : le bassin de l'autre, qu'il contourne. */
  const rejoindre = (j: Qui, but: Posture, heure: number, autour: THREE.Vector3 | null): Posture => {
    const t = trajets[j]; if (!t) return but;
    const x = (heure - t.depuis) / t.duree; if (x >= 1) { trajets[j] = null; return but; }
    const k = doux(x), b = anglesDe(but.quat), pieces: Record<string, number> = {};
    // Le but tourne pendant qu'on le rejoint : l'écart le suit par petits pas (recalculé à neuf, il changeait de sens au demi-tour).
    const cap = (t.cap += court(t.angles.a + t.cap, b.a)), roule = (t.roule += court(t.angles.r + t.roule, b.r));
    // Une courbe qui passe près de la pose de passage (`par`), s'il y en a une.
    const par = t.par, courbe3 = (u: number, v: number | null | undefined, w: number) => (v == null ? mele(u, w, k) : mele(mele(u, v, k), mele(v, w, k), k));
    const vers = (u: number, v: number) => u + court(u, v), r1 = t.angles.r + roule;
    const angles: Angles = { a: courbe3(t.angles.a, par?.angles.a, t.angles.a + cap), p: courbe3(t.angles.p, par?.angles.p, b.p), r: courbe3(t.angles.r, par && vers(t.angles.r, par.angles.r), r1) };
    // Il plie d'abord les genoux et ne les déplie qu'à la fin : il passe assis sur ses talons, pas debout.
    const [plies, deplie] = A.genoux, genou = (u: number, v: number, w: number) => (x < plies ? mele(u, v, doux(x / plies)) : mele(v, w, doux((x - deplie) / (1 - deplie))));
    for (const n of new Set([...Object.keys(t.de.pieces), ...Object.keys(but.pieces), ...Object.keys(par?.pieces ?? {})])) {
      const u = t.de.pieces[n] ?? 0, w = but.pieces[n] ?? 0;
      pieces[n] = par && n.startsWith('tibia') ? genou(u, par.pieces[n] ?? 0, w) : courbe3(u, par && (par.pieces[n] ?? 0), w);
    }
    const p0 = bassinDe(t.de), p1 = bassinDe(but), ici = p0.clone().lerp(p1, k);
    if (autour && t.tour) {
      // Il contourne l'autre : l'angle tourne par le plus court, et il s'écarte un peu au milieu du chemin.
      const a0 = Math.atan2(p0.x - autour.x, p0.z - autour.z), a1 = Math.atan2(p1.x - autour.x, p1.z - autour.z), da = court(a0, a1), milieu = Math.sin(Math.PI * k);
      const r0 = Math.hypot(p0.x - autour.x, p0.z - autour.z), r1 = Math.hypot(p1.x - autour.x, p1.z - autour.z), r = mele(r0, r1, k) + milieu * A.contourM * m * borne(Math.abs(da) / 1.2), a = a0 + da * k;
      ici.x = autour.x + Math.sin(a) * r; ici.z = autour.z + Math.cos(a) * r;
      // Ses genoux et ses mains avancent l'un après l'autre.
      const chemin = p0.distanceTo(p1) / m + Math.abs(da) * 0.4, pas = Math.sin(x * Math.PI * 2 * Math.max(1, Math.round(chemin / A.pasM))) * milieu * borne(chemin / 0.5) * A.pasRad;
      for (const [n, s] of [['jambeGauche', 1], ['jambeDroite', -1], ['brasGauche', -0.7], ['brasDroit', 0.7]] as const) pieces[n] = (pieces[n] ?? 0) + s * pas;
    }
    const quat = quatDe(angles), doigts = t.de.doigts.map((d, i) => [mele(d[0], but.doigts[i][0], k), mele(d[1], but.doigts[i][1], k)]) as Posture['doigts'];
    const p: Posture = { pos: ici.sub(tmpV.set(0, bassinDe({ ...but, pos: new THREE.Vector3() }).length(), 0).applyQuaternion(quat)), quat, pieces, doigts };
    // Ni enfoncé ni flottant : le point le plus bas suit celui du départ, puis celui de l'arrivée.
    p.pos.y += mele(t.bas, plusBas(but, b), k) - plusBas(p, angles);
    return p;
  };

  /** Un clip du sol, posé là où sont les corps. Rend [celui qui joue l'attaquant, celui du dessous]. */
  const deuxCorps = (clip: string, t: number, place: { x: number; z: number; cap: number; cote: 1 | -1 }, force = 1): [Posture, Posture] | null => {
    const I = instantDe(clip, 'reussie', t), D = instantDe(clip, 'reussie', 0); if (!I || !D) return null;
    const o = bassinDe(D.postures[1]), q = new THREE.Quaternion().setFromAxisAngle(Y, place.cap - Math.PI);
    return I.postures.map((x, i) => {
      const y = attenuer(D.postures[i], x, force), p = place.cote === 1 ? y : miroirPosture(y);
      return { ...p, pos: new THREE.Vector3(p.pos.x - o.x * place.cote, p.pos.y, p.pos.z - o.z).applyQuaternion(q).add(tmpV.set(place.x * m, 0, place.z * m)), quat: q.clone().multiply(p.quat) };
    }) as [Posture, Posture];
  };

  /** L'étape du relevé qui ressemble le plus à ce corps : la hauteur du bassin, le corps droit ou couché, la poitrine vers le haut ou le bas. */
  const traits = (p: Posture) => { const x = anglesDe(p.quat); return [bassinDe(p).y / (0.5 * T), Math.cos(x.p), -Math.cos(x.r) * Math.sin(x.p)]; };
  let etapes: { t: number; v: number[] }[] | null = null;
  const etapeDe = (p: Posture): number => {
    etapes ??= A.etapes.map((t) => ({ t, v: traits(instantDe(LEVER, 'reussie', t)!.postures[0]) }));
    const v = traits(p); let mieux = etapes[0], d = Infinity;
    for (const x of etapes) { const y = Math.hypot(x.v[0] - v[0], x.v[1] - v[1], x.v[2] - v[2]); if (y < d) { d = y; mieux = x; } }
    return mieux.t;
  };
  /** Il se relève : `x` (0 à 1), la part du temps donné ; il finit en `pos`, tourné vers `cap`. */
  const lever = (j: Qui, montre: Posture, x: number, dureeS: number, pos: Point, cap: number, heure: number): Posture | null => {
    const fin = dureeDe(LEVER, 'reussie');
    const neuf = !levers[j];
    if (!levers[j]) {
      const t0 = etapeDe(montre), D = instantDe(LEVER, 'reussie', t0), F = instantDe(LEVER, 'reussie', fin); if (!D || !F) return null;
      levers[j] = { t0, vers: versOu(anglesDe(montre.quat)), bassin: bassinDe(montre), depuis: x, b0: bassinDe(D.postures[0]), bF: bassinDe(F.postures[0]), auMoins: 0.35 }; trajets[j] = null;
      // Presque debout mais loin de sa place : il prend le temps d'y aller, il ne glisse pas d'un coup.
      const N = levers[j]!, total = new THREE.Vector3(N.bF.x - N.b0.x, 0, N.bF.z - N.b0.z).applyQuaternion(new THREE.Quaternion().setFromAxisAngle(Y, cap));
      N.auMoins = Math.max(0.35, (1.5 * Math.hypot(pos.x * m - N.bassin.x - total.x, pos.z * m - N.bassin.z - total.z)) / m / (1 - A.tourneDe) / A.leverMS);
    }
    const L = levers[j]!, reste = fin - L.t0;
    // Celui qui part de plus loin prend tout son temps ; l'autre est debout avant lui.
    const part = reste <= 0 ? 1 : borne(((x - L.depuis) * dureeS) / Math.max(0.35, Math.min(dureeS * (1 - L.depuis), Math.max(L.auMoins, reste * A.leverRythme)))), t = L.t0 + reste * part;
    const I = instantDe(LEVER, 'reussie', t); if (!I) return null;
    // Il se tourne et rejoint sa place surtout en se relevant (à partir des quatre pattes).
    const k = reste <= 0 ? doux((x * dureeS) / 0.4) : doux((part - A.tourneDe) / (1 - A.tourneDe)), vers = L.vers + court(L.vers, cap) * k, q = new THREE.Quaternion().setFromAxisAngle(Y, vers);
    const p0 = I.postures[0], b = bassinDe(p0), { b0, bF } = L;
    // Le clip avance un peu en se relevant (les pieds restent en place) ; l'écart avec sa place finale est rattrapé en route.
    const avance = new THREE.Vector3(b.x - b0.x, 0, b.z - b0.z).applyQuaternion(q), total = new THREE.Vector3(bF.x - b0.x, 0, bF.z - b0.z).applyQuaternion(new THREE.Quaternion().setFromAxisAngle(Y, cap));
    const but = new THREE.Vector3(L.bassin.x, 0, L.bassin.z).add(avance).add(new THREE.Vector3(pos.x * m - L.bassin.x - total.x, 0, pos.z * m - L.bassin.z - total.z).multiplyScalar(k));
    const p: Posture = { ...p0, pos: new THREE.Vector3(p0.pos.x - b.x, p0.pos.y, p0.pos.z - b.z).applyQuaternion(q).add(but), quat: q.clone().multiply(p0.quat) };
    if (neuf) partir(j, montre, p, heure, false);
    return rejoindre(j, p, heure, null);
  };

  return {
    /** Les deux corps pendant le combat au sol (lutteur 0, puis 1). `montre` : ce que l'on voit d'eux juste avant. `arrive` : la prise vient
     *  de le mettre au tapis et la scène n'est pas finie : le sol tel qu'il sera (src/moteur/raccords.ts). */
    sol(e: EtatTapis, montre: readonly (Posture | null)[], heure: number, arrive: Pick<Sol, 'dessus' | 'corps' | 'tombe'> | null = null): [Posture, Posture] | null {
      const s = arrive ?? e.sol!, c = s.corps; if (!c || !montre[0] || !montre[1]) return null;
      if (c.mouv?.type === 'lever') {
        const x = c.mouv.age / c.mouv.duree, deux = ([0, 1] as const).map((j) => lever(j, montre[j]!, x, c.mouv!.duree, e.l[j].pos, capVers(e, j), heure));
        signe = 'lever'; effort = null; memoire = null; return deux[0] && deux[1] ? (deux as [Posture, Posture]) : null;
      }
      levers[0] = levers[1] = null;
      // Réseau lent : la scène d'un essai (ou du tombé) dont le fichier n'est pas arrivé n'est pas jouée, la position continue.
      const pret = (clip: string) => enFichier(clip) || !enFichier(clipSol(c)), tombe = s.tombe !== undefined && !c.mouv && pret(POS.tombe);
      const cle = `${s.dessus}|${c.pos}|${c.place.cote}|${c.mouv?.type ?? ''}|${tombe}`, nouveau = cle !== signe;
      if (nouveau) { signe = cle; debutBoucle = heure; effort = null; }
      // Un geste part (style Olympique), ou il a poussé et ça n'est pas passé : on le voit, et l'autre réagit de tout son corps ; puis la position reprend.
      const S = { dessus: s.dessus, tombe: s.tombe, ...c }, elan = !nouveau && memoire ? effortElan(memoire, e, S) : null;
      let rate = elan ?? (nouveau || !memoire || effort ? null : effortRate(memoire, e, S));
      if (elan) elanVu[elan.qui] = true; else if (rate && elanVu[rate.qui]) rate = null; // sa poussée a déjà été montrée au départ du geste : une seule fois
      for (const j of [0, 1] as Qui[]) if (!e.l[j].geste) elanVu[j] = false;
      const essai = !!rate && pret(rate.clip);
      if (rate && essai) effort = { clip: rate.clip, depuis: heure, force: forceDe(e, rate.qui) };
      memoire = arrive ? null : memoireEffort(e);
      const fini = !!effort && heure - effort.depuis >= dureeDe(effort.clip, 'reussie'); if (fini) { debutBoucle = effort!.depuis + dureeDe(effort!.clip, 'reussie'); effort = null; }
      const clip = effort?.clip ?? (tombe ? POS.tombe : clipSol(c)), D = dureeDe(clip, 'reussie');
      const t = effort ? heure - effort.depuis : c.mouv ? Math.min(1, c.mouv.age / c.mouv.duree) * D : tombe ? Math.min(D, heure - debutBoucle) : (heure - debutBoucle) % D;
      const corps = deuxCorps(clip, t, c.place, effort ? effort.force : c.mouv || tombe ? 1 : forceDe(e, s.dessus === 0 ? 1 : 0)); if (!corps) return null;
      const meneur = meneurSol({ dessus: s.dessus, mouv: c.mouv }), deux = (meneur === 0 ? corps : [corps[1], corps[0]]) as [Posture, Posture];
      if (nouveau || essai || fini) for (const j of [0, 1] as Qui[]) partir(j, montre[j]!, deux[j], heure, nouveau && !tombe && j === meneur && !c.mouv);
      const sous: Qui = meneur === 0 ? 1 : 0, dessous = rejoindre(sous, deux[sous], heure, null), dessus = rejoindre(meneur, deux[meneur], heure, bassinDe(dessous));
      return meneur === 0 ? [dessus, dessous] : [dessous, dessus];
    },
    /** Ils se relèvent pendant le replacement (chrono arrêté) : null si l'attente n'est pas un relevé. */
    replacer(e: EtatTapis, montre: readonly (Posture | null)[], heure: number): [Posture, Posture] | null {
      const r = e.replace; if (!r?.leve || r.attente <= 0 || !montre[0] || !montre[1]) return null;
      // Il était peut-être déjà en train de se relever (le temps vient de finir) : il continue depuis ce que l'on voit.
      if (signe !== 'replace') { signe = 'replace'; levers[0] = levers[1] = null; }
      const x = 1 - r.attente / r.leve, deux = ([0, 1] as const).map((j) => lever(j, montre[j]!, x, r.leve!, e.l[j].pos, capVers(e, j), heure));
      return deux[0] && deux[1] ? (deux as [Posture, Posture]) : null;
    },
    /** Le combat reprend debout alors qu'un corps est encore au tapis (une attaque écrasée, par exemple) : il se relève vite, par les
     *  mêmes étapes, sans rien changer aux règles. Null : il est déjà debout, ou il lance un geste. */
    debout(e: EtatTapis, j: Qui, montre: readonly (Posture | null)[], heure: number, dureeS: number = A.deboutS): Posture | null {
      if (signe !== 'debout') { const leve = signe === 'lever' || signe === 'replace'; this.hors(); signe = 'debout'; deboutDepuis = heure; for (const i of [0, 1]) enBas[i] = !leve && !!montre[i] && etapeDe(montre[i]!) < A.deboutDe; }
      const x = (heure - deboutDepuis) / dureeS;
      if (!enBas[j] || x >= 1 || e.l[j].geste || !montre[j]) { enBas[j] = false; return null; }
      return lever(j, montre[j]!, x, dureeS, e.l[j].pos, capVers(e, j), heure);
    },
    /** Ni au sol ni en train de se relever : on oublie tout. */
    hors() { if (signe) { signe = ''; effort = null; memoire = null; elanVu[0] = elanVu[1] = false; levers[0] = levers[1] = null; trajets[0] = trajets[1] = null; } },
  };
}
