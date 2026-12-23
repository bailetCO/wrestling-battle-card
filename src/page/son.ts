// Sons et vibrations (27/11/2026). Vibrations : Android seulement (les iPhone ne les permettent pas aux pages web).
// Réglages propres à l'appareil (pas dans la sauvegarde) : son oui/non, volume, vibrations oui/non, musique oui/non.
// Sons premium (audit du 13/12/2026, 12C) : les bruitages sont de vrais sons courts (public/sons/<nom>.mp3, volumes dans
// REGLES.son.effets), téléchargés en arrière-plan après le premier toucher. Tant qu'un fichier n'est pas là (hors ligne,
// premier lancement), le son d'arcade fabriqué par le navigateur (Web Audio, plus bas) le remplace.
// Bruits du monde (12A) et musique (12B) : des pistes en boucle, lancées et croisées en fondu par le chef d'orchestre
// (src/page/orchestre.ts) ; la fanfare de victoire se joue une fois, à la fin d'un combat gagné.

import { REGLES } from '../moteur/config';
import { niveauFondu, refermerBoucle, transition, type Piste } from '../moteur/ambiance-sonore';

export type NomSon =
  | 'clic' | 'action' | 'marque' | 'encaisse' | 'bloque' | 'rate' | 'periode' | 'alerte'
  | 'tombe' | 'victoire' | 'defaite' | 'niveau' | 'palier'
  | 'booster' | 'gain' | 'pop' | 'commune' | 'rare' | 'epique' | 'legendaire' | 'champion'
  | 'sifflet' | 'foule'; // le Tapis Libre (17/12/2026) : sons fabriqués par le navigateur, en attendant de vrais fichiers

export type NomVibration = 'marque' | 'encaisse' | 'tombe' | 'victoire' | 'defaite' | 'carteRare';

// `son` coupe tout (bruitages, bruits du monde, musique) ; `musique` ne coupe que la musique (12B).
export interface Reglages { son: boolean; volume: number; vibrations: boolean; musique: boolean }
const CLE = 'wbc-son';
const DEFAUT: Reglages = { son: true, volume: 0.7, vibrations: true, musique: true };

export function reglages(): Reglages {
  try {
    const r = JSON.parse(localStorage.getItem(CLE) ?? 'null') as Partial<Reglages> | null;
    if (!r) return { ...DEFAUT };
    return {
      son: typeof r.son === 'boolean' ? r.son : DEFAUT.son,
      volume: typeof r.volume === 'number' && r.volume >= 0 && r.volume <= 1 ? r.volume : DEFAUT.volume,
      vibrations: typeof r.vibrations === 'boolean' ? r.vibrations : DEFAUT.vibrations,
      musique: typeof r.musique === 'boolean' ? r.musique : DEFAUT.musique,
    };
  } catch { return { ...DEFAUT }; }
}
export function changerReglages(r: Partial<Reglages>) {
  const n = { ...reglages(), ...r };
  try { localStorage.setItem(CLE, JSON.stringify(n)); } catch { /* navigation privée */ }
  return n;
}
export const vibrationsPossibles = () => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

// ---------- Le haut-parleur ----------

let ctx: AudioContext | null = null;
function contexte(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!C) return null;
  ctx ??= new C();
  if (ctx.state !== 'running' && !enFond()) void ctx.resume().catch(() => {});
  return ctx;
}
const enFond = () => typeof document !== 'undefined' && document.hidden;
/**
 * WBC-11 (gel de départ du Tapis Libre, 22/12/2026) : ouvre le haut-parleur à l'avance, pendant un écran de chargement.
 * Le créer bloque la page d'un coup (0,6 s mesurées sur le Mac) ; d'habitude, c'est au premier toucher du joueur dans les menus
 * (brancherDeblocage). Si personne n'a encore touché l'écran (adresse ?mesure, lien direct vers un combat), il se créait au
 * premier son, le coup d'envoi : le combat gelait au départ. Rien si le son est coupé, ni s'il est déjà ouvert. Le navigateur
 * peut le garder en attente jusqu'au premier toucher : brancherDeblocage le relance alors.
 */
export function preparerSon() {
  const r = reglages();
  if (r.son && r.volume > 0) contexte();
}
/**
 * Son au premier toucher (23/12/2026, suite de WBC-11) : le haut-parleur s'ouvre pendant l'écran de chargement du jeu, et plus
 * au premier toucher dans les menus, qui gelait (0,8 s mesurées sur le Mac, `outils/mesure-son/premier-toucher.mjs`).
 * Pas pendant le logo STUDIO COCOACH : le gel retarderait la fin du logo, donc tout le chargement. On attend que le logo soit
 * parti et que la barre soit dessinée : la barre avance selon l'horloge, un gel la fait sauter sans rallonger le chargement.
 * Rien si l'écran de chargement est déjà parti (le premier toucher l'ouvrira, comme avant) ni si le son est coupé. Le
 * navigateur le garde en attente jusqu'au premier toucher : sur iPhone, ce toucher le relance et joue un son vide
 * (brancherDeblocage), comme avant.
 */
export function preparerSonAuChargement(
  ecranPresent = () => !!document.getElementById('chargement'),
  logoPresent = () => !!document.getElementById('studio'),
  apresDessin: (f: () => void) => void = (f) => requestAnimationFrame(() => setTimeout(f, 0)),
) {
  const essayer = () => {
    if (!ecranPresent()) return;
    if (logoPresent()) { apresDessin(essayer); return; } // une image plus tard (environ 2 s de logo en tout)
    preparerSon();
  };
  apresDessin(essayer);
}

// ---------- Fichiers son (12C) ----------

const DOSSIER = `${import.meta.env?.BASE_URL ?? './'}${REGLES.son.dossier}`;
// Un fichier : en cours de téléchargement, décodé, ou en échec (on réessaie plus tard : le réseau peut revenir).
const tampons = new Map<string, Promise<AudioBuffer | null> | AudioBuffer | number>();
const REESSAI_MS = 60_000;

/** Le son décodé d'un fichier de public/sons/, s'il est déjà prêt (sinon le téléchargement commence). */
function tamponPret(cle: string): AudioBuffer | null {
  const t = tampons.get(cle);
  if (t instanceof AudioBuffer) return t;
  if (t === undefined || (typeof t === 'number' && Date.now() - t > REESSAI_MS)) void chargerSon(cle);
  return null;
}
/** Télécharge et décode un fichier son (une seule fois). */
export function chargerSon(cle: string): Promise<AudioBuffer | null> {
  const deja = tampons.get(cle);
  if (deja instanceof AudioBuffer) return Promise.resolve(deja);
  if (deja instanceof Promise) return deja;
  const a = contexte();
  if (!a || typeof fetch !== 'function') return Promise.resolve(null);
  const p = fetch(`${DOSSIER}${cle}.mp3`)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
    .then((octets) => new Promise<AudioBuffer>((ok, ko) => { void a.decodeAudioData(octets, ok, ko)?.catch?.(ko); }))
    .then((b) => { tampons.set(cle, b); return b; })
    .catch(() => { tampons.set(cle, Date.now()); return null; });
  tampons.set(cle, p);
  return p;
}

function jouerTampon(a: AudioContext, b: AudioBuffer, volume: number, quand: number) {
  const src = a.createBufferSource();
  src.buffer = b;
  const g = a.createGain();
  g.gain.value = volume;
  src.connect(g).connect(a.destination);
  src.start(quand);
}

// ---------- Pistes en boucle : les bruits du monde (12A) et la musique (12B) ----------
// Une boucle est téléchargée une fois (les octets restent, quelques centaines de Ko), décodée et refermée quand elle sert
// (src/moteur/ambiance-sonore.ts, refermerBoucle), puis oubliée quand elle se tait (le son décodé est gros).

export type Canal = 'fond' | 'musique';
interface Joue { piste: Piste; src: AudioBufferSourceNode; gain: GainNode; filtre: BiquadFilterNode; rampe: { de: number; vers: number; t0: number; ms: number } }
const canaux: Record<Canal, Joue | null> = { fond: null, musique: null };
const octets = new Map<string, Promise<ArrayBuffer | null> | ArrayBuffer | number>();
const boucles = new Map<string, Promise<AudioBuffer | null> | AudioBuffer>();
const SANS_FILTRE = 20000;

function telecharger(cle: string): Promise<ArrayBuffer | null> {
  const deja = octets.get(cle);
  if (deja instanceof ArrayBuffer) return Promise.resolve(deja);
  if (deja instanceof Promise) return deja;
  if (typeof deja === 'number' && Date.now() - deja < REESSAI_MS) return Promise.resolve(null);
  if (typeof fetch !== 'function') return Promise.resolve(null);
  const p = fetch(`${DOSSIER}${cle}.mp3`)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
    .then((b) => { octets.set(cle, b); return b; })
    .catch(() => { octets.set(cle, Date.now()); return null; });
  octets.set(cle, p);
  return p;
}
async function preparerBoucle(a: AudioContext, cle: string): Promise<AudioBuffer | null> {
  const o = await telecharger(cle);
  const d = o && await new Promise<AudioBuffer | null>((ok) => { void a.decodeAudioData(o.slice(0), ok, () => ok(null))?.catch?.(() => ok(null)); });
  if (!d) { boucles.delete(cle); return null; }
  const n = Math.round((REGLES.son.boucle.recouvrementMs / 1000) * d.sampleRate);
  const lus = Array.from({ length: d.numberOfChannels }, (_, i) => d.getChannelData(i));
  const refermes = refermerBoucle(lus, n);
  const b = a.createBuffer(refermes.length, refermes[0]!.length, d.sampleRate);
  refermes.forEach((c, i) => b.getChannelData(i).set(c));
  boucles.set(cle, b);
  return b;
}
/** La boucle prête à jouer, ou null (son téléchargement commence). */
function bouclePrete(a: AudioContext, cle: string): AudioBuffer | null {
  const b = boucles.get(cle);
  if (b instanceof AudioBuffer) return b;
  if (!b) boucles.set(cle, preparerBoucle(a, cle));
  return null;
}
const enUsage = (cle: string) => Object.values(canaux).some((j) => j?.piste.cle === cle);

function fondre(a: AudioContext, j: Joue, vers: number, ms: number) {
  const now = a.currentTime;
  const de = niveauFondu(j.rampe.de, j.rampe.vers, j.rampe.ms, (now - j.rampe.t0) * 1000);
  j.gain.gain.cancelScheduledValues(now);
  j.gain.gain.setValueAtTime(de, now);
  j.gain.gain.linearRampToValueAtTime(vers, now + ms / 1000);
  j.rampe = { de, vers, t0: now, ms };
}
function etouffer(a: AudioContext, j: Joue, hz: number | null, ms: number) {
  j.filtre.frequency.cancelScheduledValues(a.currentTime);
  j.filtre.frequency.setTargetAtTime(hz ?? SANS_FILTRE, a.currentTime, ms / 3000);
}
function lancerBoucle(a: AudioContext, b: AudioBuffer, piste: Piste, ms: number): Joue {
  const src = a.createBufferSource();
  src.buffer = b;
  src.loop = true;
  const filtre = a.createBiquadFilter();
  filtre.type = 'lowpass';
  filtre.frequency.value = piste.etouffe ?? SANS_FILTRE;
  const gain = a.createGain();
  gain.gain.value = 0;
  src.connect(filtre).connect(gain).connect(a.destination);
  src.start();
  const j: Joue = { piste, src, gain, filtre, rampe: { de: 0, vers: 0, t0: a.currentTime, ms: 0 } };
  fondre(a, j, piste.volume, ms);
  return j;
}
function eteindre(a: AudioContext, j: Joue, ms: number) {
  fondre(a, j, 0, ms);
  try { j.src.stop(a.currentTime + ms / 1000 + 0.05); } catch { /* déjà arrêtée */ }
  const cle = j.piste.cle;
  setTimeout(() => { if (!enUsage(cle)) boucles.delete(cle); }, ms + 2000); // le son décodé est libéré
}

/** Met un canal sur la piste voulue (ou le silence), en fondu. Appelé sans cesse par le chef d'orchestre : ne fait rien
 *  si c'est déjà la bonne piste. Rien ne joue avant le premier toucher. */
export function reglerCanal(canal: Canal, voulue: Piste | null) {
  const a = ctx;
  if (!a || !debloque) return;
  const j = canaux[canal];
  for (const o of transition(j?.piste ?? null, voulue)) {
    if (o.type === 'arreter' && j) { canaux[canal] = null; eteindre(a, j, o.ms); }
    else if (o.type === 'regler' && j) { fondre(a, j, o.volume, o.ms); etouffer(a, j, o.etouffe, o.ms); j.piste = { ...j.piste, volume: o.volume, etouffe: o.etouffe }; }
    else if (o.type === 'lancer') { const b = bouclePrete(a, o.cle); if (b) canaux[canal] = lancerBoucle(a, b, { cle: o.cle, volume: o.volume, etouffe: o.etouffe }, o.ms); }
  }
}

/** Télécharge un fichier en boucle à l'avance (sans le décoder : il ne prend de la mémoire qu'en jouant). */
export function prechargerBoucle(cle: string) { void telecharger(cle); }

// La fanfare de victoire (12B) : une fois, sur l'écran de fin (la musique du combat s'y tait). Si le fichier arrive trop
// tard (premier combat, réseau lent), elle ne joue pas : la fête est passée.
const FANFARE = 'musique-victoire';
export function fanfare(apres = 0) {
  const r = reglages();
  const a = ctx;
  if (!a || !debloque || !r.son || !r.musique || r.volume <= 0) return;
  const demande = Date.now();
  void chargerSon(FANFARE).then((b) => {
    if (!b || Date.now() - demande > REGLES.son.musique.fanfareTropTardMs) return;
    jouerTampon(a, b, reglages().volume * REGLES.son.musique.victoire, a.currentTime + 0.01 + Math.max(0, apres - (Date.now() - demande) / 1000));
  });
}

// ---------- Premier toucher (iPhone) ----------
// Les iPhone ne laissent une page faire du son qu'après un geste du joueur : au premier toucher, le haut-parleur est
// ouvert (un son vide), puis les bruitages se téléchargent en arrière-plan. Rien n'est téléchargé au démarrage du jeu.
let debloque = false;
const ecouteursDeblocage: (() => void)[] = [];
/** Vrai une fois que le joueur a touché l'écran (le son peut jouer). */
export const sonDebloque = () => debloque;
/** Appelé une fois le son débloqué (tout de suite s'il l'est déjà). */
export function quandDebloque(f: () => void) { if (debloque) f(); else ecouteursDeblocage.push(f); }
function debloquer() {
  const a = contexte();
  if (!a) return;
  if (!debloque) {
    try { const src = a.createBufferSource(); src.buffer = a.createBuffer(1, 1, 22050); src.connect(a.destination); src.start(0); } catch { /* rien */ }
    debloque = true;
    setTimeout(prechargerEffets, REGLES.son.effetsApresMs);
    for (const f of ecouteursDeblocage.splice(0)) f();
  }
}
// Les bruitages, l'un après l'autre (petits fichiers : quelques dizaines de kilo-octets en tout).
function prechargerEffets() {
  const noms = Object.keys(REGLES.son.effets);
  const suivant = (): void => { const n = noms.shift(); if (n) void chargerSon(n).then(suivant); };
  suivant();
}
/** Le premier toucher ouvre le son ; à chaque retour dans le jeu, le son reprend (et se tait quand le jeu passe derrière). */
export function brancherDeblocage(racine: Document = document) {
  const toucher = () => { debloquer(); if (ctx && ctx.state !== 'running' && !enFond()) void ctx.resume().catch(() => {}); };
  for (const ev of ['pointerdown', 'touchend', 'keydown']) racine.addEventListener(ev, toucher, { capture: true, passive: true });
  racine.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (racine.hidden) void ctx.suspend().catch(() => {});
    else if (debloque) void ctx.resume().catch(() => {});
  });
}

// ---------- Le son d'arcade (secours) ----------

type Forme = OscillatorType;
// Une note : fréquence (Hz), début et durée (s), forme, volume, glissement de fréquence à la fin.
interface Note { f: number; t: number; d: number; forme?: Forme; v?: number; vers?: number }
// Un bruit (souffle, impact) : début, durée, volume, filtre.
interface Bruit { t: number; d: number; v?: number; filtre?: number; bruit: true }

const NOTE = (n: number) => 440 * 2 ** ((n - 69) / 12); // numéro MIDI → Hz
const arpege = (base: number, intervalles: number[], pas: number, d: number, forme: Forme = 'square', v = 0.25): Note[] =>
  intervalles.map((i, k) => ({ f: NOTE(base + i), t: k * pas, d, forme, v }));

const SONS: Record<NomSon, (Note | Bruit)[]> = {
  clic: [{ f: 1200, t: 0, d: 0.03, forme: 'square', v: 0.08 }],
  action: [{ f: 520, t: 0, d: 0.06, forme: 'triangle', v: 0.2, vers: 780 }],
  marque: [...arpege(72, [0, 4, 7], 0.06, 0.09, 'square', 0.22)],
  encaisse: [{ bruit: true, t: 0, d: 0.18, v: 0.5, filtre: 600 }, { f: 160, t: 0, d: 0.2, forme: 'sawtooth', v: 0.25, vers: 70 }],
  bloque: [{ bruit: true, t: 0, d: 0.08, v: 0.25, filtre: 1500 }, { f: 220, t: 0, d: 0.08, forme: 'square', v: 0.1 }],
  rate: [{ f: 400, t: 0, d: 0.18, forme: 'triangle', v: 0.15, vers: 200 }],
  periode: [{ f: NOTE(76), t: 0, d: 0.25, forme: 'square', v: 0.2 }, { f: NOTE(76), t: 0.32, d: 0.4, forme: 'square', v: 0.2 }],
  alerte: [{ f: 880, t: 0, d: 0.08, forme: 'square', v: 0.12 }, { f: 660, t: 0.12, d: 0.12, forme: 'square', v: 0.12 }],
  tombe: [{ bruit: true, t: 0, d: 0.4, v: 0.7, filtre: 300 }, { f: 90, t: 0, d: 0.45, forme: 'sine', v: 0.6, vers: 40 }, ...arpege(67, [0, 5, 9, 12], 0.08, 0.16, 'square', 0.22).map((n) => ({ ...n, t: n.t + 0.35 }))],
  victoire: [...arpege(72, [0, 4, 7, 12], 0.11, 0.14, 'square', 0.22), { f: NOTE(84), t: 0.44, d: 0.5, forme: 'square', v: 0.22 }, { f: NOTE(76), t: 0.44, d: 0.5, forme: 'triangle', v: 0.18 }],
  defaite: [...arpege(67, [0, -2, -5], 0.2, 0.22, 'triangle', 0.22), { f: NOTE(58), t: 0.6, d: 0.6, forme: 'triangle', v: 0.22, vers: NOTE(55) }],
  niveau: [...arpege(76, [0, 7, 12, 16, 19], 0.07, 0.12, 'square', 0.18)],
  palier: [...arpege(79, [0, 4, 7, 12], 0.09, 0.2, 'triangle', 0.25), { f: NOTE(91), t: 0.36, d: 0.6, forme: 'sine', v: 0.2 }],
  booster: [{ bruit: true, t: 0, d: 0.35, v: 0.35, filtre: 3000 }, { f: 300, t: 0, d: 0.3, forme: 'sine', v: 0.15, vers: 1200 }],
  gain: [{ f: NOTE(88), t: 0, d: 0.06, forme: 'square', v: 0.15 }, { f: NOTE(93), t: 0.07, d: 0.18, forme: 'square', v: 0.15 }],
  // Bulle de réaction (audit du 05/12/2026, fiche 6) : un petit « pop » court et doux.
  pop: [{ f: 420, t: 0, d: 0.07, forme: 'sine', v: 0.22, vers: 900 }],
  // Le sifflet de l'arbitre : deux notes aiguës très proches qui battent (la bille), un souffle par-dessus.
  sifflet: [{ f: 2850, t: 0, d: 0.34, forme: 'sine', v: 0.2 }, { f: 2910, t: 0, d: 0.34, forme: 'sine', v: 0.16 }, { bruit: true, t: 0, d: 0.3, v: 0.05, filtre: 6000 }],
  // Le public : une clameur qui monte puis retombe (souffles graves et médiums superposés).
  foule: [{ bruit: true, t: 0, d: 1.3, v: 0.16, filtre: 900 }, { bruit: true, t: 0.12, d: 1.0, v: 0.12, filtre: 1800 }, { bruit: true, t: 0.3, d: 0.7, v: 0.07, filtre: 3200 }],
  commune: [{ f: NOTE(79), t: 0, d: 0.15, forme: 'triangle', v: 0.2 }],
  rare: [...arpege(79, [0, 7], 0.08, 0.2, 'triangle', 0.22)],
  epique: [...arpege(76, [0, 4, 7, 11], 0.07, 0.25, 'triangle', 0.22)],
  legendaire: [{ bruit: true, t: 0, d: 0.5, v: 0.2, filtre: 5000 }, ...arpege(72, [0, 4, 7, 12, 16, 19], 0.07, 0.3, 'square', 0.18)],
  champion: [{ bruit: true, t: 0, d: 0.3, v: 0.5, filtre: 400 }, ...arpege(67, [0, 7, 12, 16, 19, 24], 0.08, 0.35, 'sawtooth', 0.16), { f: NOTE(91), t: 0.5, d: 0.9, forme: 'square', v: 0.16 }],
};

export function jouer(nom: NomSon, apres = 0) {
  const r = reglages();
  if (!r.son || r.volume <= 0) return;
  const a = contexte();
  if (!a) return;
  const t0 = a.currentTime + 0.01 + apres;
  const fichier = nom in REGLES.son.effets ? tamponPret(nom) : null;
  if (fichier) return jouerTampon(a, fichier, r.volume * REGLES.son.effets[nom], t0);
  arcade(a, nom, r.volume, t0);
}

// Le son d'arcade (secours) : des notes et des souffles fabriqués par le navigateur.
function arcade(a: AudioContext, nom: NomSon, volume: number, t0: number) {
  const sortie = a.createGain();
  sortie.gain.value = volume;
  sortie.connect(a.destination);
  for (const n of SONS[nom]) {
    const g = a.createGain();
    const v = n.v ?? 0.2, debut = t0 + n.t, fin = debut + n.d;
    g.gain.setValueAtTime(0.0001, debut);
    g.gain.exponentialRampToValueAtTime(v, debut + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, fin);
    g.connect(sortie);
    if ('bruit' in n) {
      const taille = Math.ceil(a.sampleRate * n.d);
      const tampon = a.createBuffer(1, taille, a.sampleRate);
      const d = tampon.getChannelData(0);
      for (let k = 0; k < taille; k++) d[k] = Math.random() * 2 - 1;
      const src = a.createBufferSource();
      src.buffer = tampon;
      const filtre = a.createBiquadFilter();
      filtre.type = 'lowpass';
      filtre.frequency.value = n.filtre ?? 1000;
      src.connect(filtre).connect(g);
      src.start(debut);
      src.stop(fin);
    } else {
      const o = a.createOscillator();
      o.type = n.forme ?? 'square';
      o.frequency.setValueAtTime(n.f, debut);
      if (n.vers) o.frequency.exponentialRampToValueAtTime(n.vers, fin);
      o.connect(g);
      o.start(debut);
      o.stop(fin + 0.02);
    }
  }
}

// ---------- Vibrations ----------

const MOTIFS: Record<NomVibration, number[]> = {
  marque: [25],
  encaisse: [60],
  tombe: [120, 60, 220],
  victoire: [40, 50, 40, 50, 120],
  defaite: [250],
  carteRare: [30, 40, 30, 40, 90],
};
export function vibrer(nom: NomVibration) {
  if (!reglages().vibrations || !vibrationsPossibles()) return;
  try { navigator.vibrate(MOTIFS[nom]); } catch { /* refusé */ }
}

// Son de la carte révélée, selon sa rareté (et vibration à partir d'épique).
export function sonCarte(rarete: 'commune' | 'rare' | 'epique' | 'legendaire' | 'champion') {
  jouer(rarete);
  if (rarete !== 'commune' && rarete !== 'rare') vibrer('carteRare');
}

// Un son de fin une seule fois par combat (l'écran de fin est redessiné après un booster).
const finsJouees = new Set<string>();
export function sonFin(cle: string, gagne: boolean, tombe: boolean) {
  if (finsJouees.has(cle)) return;
  finsJouees.add(cle);
  jouer(gagne ? 'victoire' : 'defaite', tombe ? 0.6 : 0.15);
  if (gagne) fanfare(REGLES.son.musique.fanfareApres[tombe ? 'tombe' : 'points']); // la foule, puis la fanfare (12B)
  vibrer(gagne ? 'victoire' : 'defaite');
}

// Petit clic sur les boutons, tuiles et liens d'écran (les boutons d'action de combat ont leur son).
export function brancherClics(racine: Document = document) {
  racine.addEventListener('click', (ev) => {
    const el = (ev.target as Element | null)?.closest?.('button, a.tuile, a.retour, summary, [data-vue]');
    if (!el || (el as HTMLButtonElement).disabled) return;
    jouer(el.matches('[data-action]') ? 'action' : 'clic');
  }, { capture: true });
}
