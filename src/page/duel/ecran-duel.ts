// L'écran du duel éclair, le Cercle de Poussière (combats 3D, lot 2). Le même pour le duel contre Malik (maquette privée
// outils/cercle-poussiere/) et pour le duel à deux en ligne (src/page/ecrans/duel-eclair.ts) : score, endurance, zones à toucher,
// suite à défendre, gestes, annonces, et la scène 3D (src/monde/scene-duel.ts) qui suit les règles.
//
// L'écran ne connaît pas les règles de l'intérieur : un PILOTE lui donne le duel vu du joueur (il est toujours le côté 0 : rouge, à
// l'avant) et reçoit ses gestes. Contre Malik, le pilote fait tourner les règles sur le téléphone ; en ligne, il passe par le réseau
// (src/moteur/duel-ligne.ts). Ce qui reste à l'appelant : la carte du début et de la fin (choix, salle, revanche).
import { ACTIONS } from '../../moteur/clips-releves';
import { REGLES } from '../../moteur/config';
import {
  anneau, auBord, couleurDe, dureeDefense, dureeDuel, gain, grandePrete, marquer, peutBouger, peutFeinter, toleranceAttaque, toleranceDefense, ZONES, zoneEnduranceDuel,
  type Cible, type Echange, type EtatDuel, type Fait,
} from '../../moteur/duel-eclair';
import type { GesteDuel } from '../../moteur/duel-ligne';
import type { DuelLance } from '../../monde/scene-duel';
import { GABARIT } from './gabarit';
import './duel.css';

const D = REGLES.combat3d.duel;
const PRISE: Record<string, string> = { 'double-jambe': 'Double jambe', 'simple-jambe': 'Simple jambe', souleve: 'Soulevé', 'tour-de-hanche': 'Tour de hanche', 'bras-roule': 'Bras roulé' };
const NOM: Record<Cible, string> = { tete: 'Tête', bras: 'Bras', taille: 'Taille', jambes: 'Jambes', pression: 'Pousse !', pivot: 'Pivote !' };
const CIBLES: Cible[] = [...ZONES, 'pression', 'pivot'];
export const VICTOIRES = ['victoire-bras', 'victoire-poings', 'victoire-appel', 'victoire-sol'], DEFAITES = ['defaite-genoux', 'defaite-dos', 'defaite-effondre'];
/** Tout ce que la scène peut avoir à jouer pendant un duel : à précharger, une prise après l'autre. */
export const PRISES_DU_DUEL = (): string[] => {
  const suites = Object.values(D.prises).flatMap((p) => Object.values(p.scenes ?? {}).filter((s) => s).map((s) => s![0]));
  return [...new Set([...ZONES.flatMap((z) => D.zones[z]), ...suites, 'poussee-repousser', 'poussee-rotation', 'poussee-bras', ...VICTOIRES, ...DEFAITES])];
};
const echapper = (t: string) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const attendre = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));

/** Celui qui mène le duel montré : il donne l'état vu du joueur (côté 0) et reçoit ses gestes. */
export interface PiloteDuel {
  etat(): EtatDuel;
  /** Le temps passe (secondes). Contre Malik, il s'arrête pendant qu'une prise se charge ; en ligne, le réseau tourne toujours. */
  avancer(dt: number): void;
  geste(g: GesteDuel): void;
  /** Ce qui vient de se passer, vu du joueur (à lire une fois). */
  faits(): Fait[];
  /** La prise montrée est finie (contre Malik : on reprend tout de suite ; en ligne : quand les deux écrans l'ont finie). */
  sceneFinie(): void;
  enLigne: boolean;
}
export interface FinDuel { gagne: boolean; passif: boolean; raison: 'temps' | 'defenses' | null; passivites: number; e: EtatDuel }
export interface CarteDuel { sur: string; titre: string; texte: string; bouton: string | null; second?: string | null; regles?: boolean }
export interface OptionsEcran {
  /** Le nom de l'adversaire (Malik, ou l'ami en ligne). */
  adversaire: string;
  /** Lance la scène 3D dans son conteneur (le module 3D est chargé par l'appelant). */
  scene: (conteneur: HTMLElement) => DuelLance;
  /** La fin du duel, après la scène de victoire ou de défaite : l'appelant montre sa carte. */
  fin: (f: FinDuel) => void;
  hasard?: () => number;
  /**
   * Dans le jeu (17/12/2026) : le ✕ pendant le duel ouvre la Pause commune (src/page/pause.ts) au lieu de la question du
   * navigateur ; elle reçoit la phrase (« Quitter le duel ? Malik gagne. ») et de quoi quitter.
   */
  pause?: (p: { phrase: string; quitter: () => void }) => void;
}
export type Etape = 'charge' | 'accueil' | 'depart' | 'garde' | 'signe' | 'combo' | 'attaque' | 'defense' | 'prise' | 'fin';
export interface EcranDuel {
  page: HTMLElement;
  scene: DuelLance;
  el: <T extends HTMLElement = HTMLElement>(nom: string) => T;
  etape: (x: Etape) => void;
  /** Une annonce au milieu de l'écran (vide : on l'efface). */
  dire: (titre: string, sous?: string, ton?: string, duree?: number) => void;
  carte: (c: CarteDuel) => void;
  /** Le gros bouton de la carte, et le second (à gauche). */
  surBouton: (f: () => void) => void;
  surSecond: (f: () => void) => void;
  /** Un groupe de choix sur la carte (styles, niveaux) ; rend la fonction qui remet les boutons à jour. */
  groupe: <T>(nom: 'styles' | 'niveaux', choix: readonly { nom: string; valeur: T }[], actuel: () => T, choisir: (v: T) => void) => () => void;
  /** Le nom de l'adversaire (en ligne, il arrive avec l'ami). */
  nommer: (adversaire: string) => void;
  /** Le duel commence avec ce pilote : le cercle se trace, « Luttez ! ». `premier` : la caméra glisse derrière l'épaule. */
  commencer: (pilote: PiloteDuel, premier?: boolean) => Promise<void>;
  /** Le bouton ✕ : `f` est appelée quand le joueur confirme (`question` : null, sans confirmer). Sans `f`, le bouton disparaît. */
  quitter: (f: (() => void) | null, question?: string | null) => void;
  arreter: () => void;
}

export function monterDuel(page: HTMLElement, o: OptionsEcran): EcranDuel {
  page.classList.add('cp'); page.dataset.etape = 'charge';
  let adversaire = o.adversaire;
  page.innerHTML = GABARIT.replaceAll('{ADV}', echapper(adversaire));
  const el = <T extends HTMLElement = HTMLElement>(nom: string) => page.querySelector(`[data-cp="${nom}"]`) as T;
  const hasard = o.hasard ?? Math.random;
  const points = [el('points0'), el('points1')], temps = el('temps'), annonce = el('annonce'), aide = el('aide'), voile = el('voile'), souffles = [el('souffle0'), el('souffle1')], suite = el('suite'), eclat = el('eclat');
  const bTourner = el<HTMLButtonElement>('tourner'), bFeinter = el<HTMLButtonElement>('feinter'), bGrande = el<HTMLButtonElement>('grande'), bQuitter = el<HTMLButtonElement>('quitter');
  const scene = o.scene(el('scene'));
  let pilote: PiloteDuel | null = null, e: EtatDuel | null = null, arrete = false;
  const etape = (x: Etape) => {
    if (page.dataset.etape === x) return; page.dataset.etape = x; // En défense, sur un petit écran, l'image descend : la tête du joueur reste sous la suite.
    scene.marge(x === 'accueil' || x === 'fin' ? el('carte').offsetHeight - 20 : x === 'prise' ? 70 : x === 'defense' && page.clientHeight < 700 ? -120 : 0);
  };

  // ---------- L'écran ----------
  const boutons = Object.fromEntries(CIBLES.map((z) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'cp-zone'; b.setAttribute('aria-label', NOM[z]); b.innerHTML = `<i></i><u></u><span>${NOM[z]}</span>`;
    // Au premier contact du doigt (pas au relâché) : c'est une question de moment.
    b.addEventListener('pointerdown', (x) => { x.preventDefault(); viser(z); });
    b.addEventListener('keydown', (x) => { if ((x.key === 'Enter' || x.key === ' ') && !x.repeat) { x.preventDefault(); viser(z); } });
    el('zones').append(b);
    return [z, b];
  })) as Record<Cible, HTMLButtonElement>;
  let numero = 0;
  const dire = (titre: string, sous = '', ton = '', duree = 0): number => {
    const n = ++numero;
    annonce.replaceChildren(); annonce.dataset.ton = ton; annonce.classList.remove('montre');
    if (!titre) return n;
    const a = document.createElement('strong'); a.textContent = titre; annonce.append(a);
    if (sous) { const b = document.createElement('em'); b.textContent = sous; annonce.append(b); }
    void annonce.offsetWidth; annonce.classList.add('montre');
    if (duree) setTimeout(() => taire(n), duree);
    return n;
  };
  const taire = (n: number) => { if (n === numero) dire(''); };
  /** Le score montré : celui de l'état, ou un peu en avance quand la prise touche le sable (`montre`). */
  let montre: [number, number] = [0, 0];
  const afficherScore = (s: [number, number] = e?.score.points ?? [0, 0]) => { montre = [...s]; points.forEach((p, i) => { const v = String(s[i]); if (p.textContent !== v) { p.textContent = v; p.classList.remove('gagne'); void p.offsetWidth; if (v !== '0') p.classList.add('gagne'); } }); };
  const ecrire = (x: HTMLElement, t: string) => { if (x.textContent !== t) x.textContent = t; };
  const afficherJauges = () => {
    if (!e) return;
    const s = Math.ceil(e.temps), boite = temps.parentElement!;
    ecrire(temps, e.enOr ? 'Point en or' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`); boite.classList.toggle('presse', !e.enOr && s <= 10); boite.classList.toggle('or', e.enOr);
    souffles.forEach((x, i) => { const l = e!.lutteurs[i], k = l.endurance / l.atouts.endurance; (x.firstElementChild as HTMLElement).style.transform = `scaleX(${k.toFixed(3)})`; x.dataset.zone = zoneEnduranceDuel(l); x.setAttribute('aria-valuenow', String(Math.round(k * 100))); });
    const a = e.lutteurs[0].ascendant, prete = grandePrete(e);
    (bGrande.firstElementChild as HTMLElement).style.transform = `scaleX(${(a / 100).toFixed(3)})`; bGrande.classList.toggle('prete', prete); bGrande.disabled = !prete || e.phase !== 'garde';
    bTourner.disabled = !peutBouger(e); bFeinter.disabled = !peutFeinter(e);
    bTourner.style.setProperty('--reste', `${(100 * e.bougerDans) / D.bougerS}%`); bFeinter.style.setProperty('--reste', `${(100 * e.feinterDans) / D.feinterS}%`);
    const bord = auBord(e); scene.cercle(1, page.dataset.etape === 'prise' ? 0 : Math.max(0, Math.abs(e.terrain) - 0.35) * 0.8 + (bord === null ? 0 : 0.5));
    if (!pilote?.enLigne || page.dataset.etape === 'prise') return;
    // En ligne, le score change à la fin de la prise (quand les deux écrans l'ont finie) : on garde celui montré à l'impact.
    if (e.score.points.some((p, i) => p > montre[i])) afficherScore();
  };
  const jeDefends = () => !!e && e.phase === 'defense' && e.echange?.qui !== 0;
  /** Ma combinaison est en cours : ses zones s'allument sur lui (Corentin, 17/12/2026). */
  const maCombo = () => (e?.phase === 'signe' && e.signe?.qui === 0 && e.signe.combo && !e.signe.combo.fin ? e.signe.combo : null);
  /** Les zones suivent le corps visé ; elles gardent au moins un doigt d'écart entre elles et restent dans l'écran. */
  const placerZones = () => {
    if (!e) return;
    const defense = jeDefends(), combo = maCombo(), P = scene.zones(defense ? 0 : 1), larg = page.clientWidth, haut = page.clientHeight, ECART = 62;
    const visee = defense ? e.defense!.cibles[e.defense!.rang] : combo ? combo.cibles[combo.rang] : e.ouverture?.cible, ou = defense ? e.defense! : combo ?? e.ouverture, tol = defense ? toleranceDefense(e) : toleranceAttaque(e);
    // La pression et le pivot ne se montrent que lorsqu'on peut les toucher, à la place de ce qu'ils couvrent.
    const montrees = CIBLES.filter((z) => (z === 'pression' || z === 'pivot' ? z === visee : !(visee === 'pivot') && !(visee === 'pression' && z === 'bras')));
    const xy = montrees.map((z) => ({ z, x: P[z].x, y: P[z].y, k: Math.min(1.25, Math.max(0.94, P[z].metre / 190)) })), n = xy.length;
    for (let t = 0; t < 12; t++) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const a = xy[i], b = xy[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = ECART * Math.max(a.k, b.k) - d;
      if (m > 0) { const ux = d > 1 ? dx / d : 0, uy = d > 1 ? dy / d : 1; a.x -= ux * m * 0.5; a.y -= uy * m * 0.5; b.x += ux * m * 0.5; b.y += uy * m * 0.5; }
      for (const c of [a, b]) { c.x = Math.min(larg - 36, Math.max(36, c.x)); c.y = Math.min(haut - 130, Math.max(defense ? 172 : 136, c.y)); }
    }
    for (const z of CIBLES) boutons[z].hidden = !montrees.includes(z);
    for (const { z, x, y, k } of xy) {
      const b = boutons[z], ouverte = z === visee && !!ou && ou.age >= 0, u = b.children[1] as HTMLElement;
      b.style.transform = `translate(${Math.min(larg - 36, Math.max(36, x)).toFixed(1)}px, ${Math.min(haut - 130, Math.max(defense ? 172 : 136, y)).toFixed(1)}px) scale(${k.toFixed(3)})`;
      b.classList.toggle('ouverte', ouverte);
      if (ouverte) { b.dataset.couleur = couleurDe(ou!, tol); const a = anneau(ou!); u.style.opacity = String(a >= 1 ? Math.min(1, (2 - a) * 5) : Math.max(0, a)); u.style.transform = `scale(${a >= 1 ? 1 + (a - 1) * 1.5 : 1})`; } else { delete b.dataset.couleur; u.style.opacity = '0'; u.style.transform = 'scale(1)'; }
    }
  };
  /** La suite à défendre : ce qui est fait, ce qui vient. */
  const montrerSuite = () => {
    const d = e?.defense; if (!d) return;
    while (suite.children.length > d.cibles.length) suite.lastElementChild!.remove();
    d.cibles.forEach((z, i) => { const li = suite.children[i] as HTMLElement ?? suite.appendChild(document.createElement('li')); ecrire(li, NOM[z]); li.dataset.note = d.notes[i] ?? (i === d.rang ? 'la' : ''); });
  };
  const noms = [...el('noms').children] as HTMLElement[];
  const placerNoms = () => scene.tetes().forEach((p, i) => { noms[i].style.transform = `translate(-50%, -100%) translate(${Math.min(page.clientWidth - 40, Math.max(40, p.x)).toFixed(1)}px, ${Math.max(60, p.y).toFixed(1)}px)`; });
  // ---------- Le retour du toucher (Corentin, 17/12/2026) : vibration, éclair de couleur, petit son ----------
  const retour = el('retour'), vibreur = el<HTMLLabelElement>('vibreur');
  let son: AudioContext | null = null;
  const sonner = (note: 'dore' | 'brillant' | 'ratee') => {
    try {
      son ??= new AudioContext(); if (son.state === 'suspended') void son.resume();
      const t = son.currentTime, o = son.createOscillator(), g = son.createGain();
      o.type = note === 'ratee' ? 'square' : 'triangle'; o.frequency.setValueAtTime(note === 'ratee' ? 150 : note === 'brillant' ? 1320 : 880, t);
      if (note === 'ratee') o.frequency.exponentialRampToValueAtTime(90, t + 0.14);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(note === 'ratee' ? 0.08 : 0.12, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + (note === 'ratee' ? 0.16 : 0.09));
      o.connect(g).connect(son.destination); o.start(t); o.stop(t + 0.2);
    } catch { /* pas de son : tant pis */ }
  };
  /** Vibre : Android le fait ; sur iPhone (iOS 18), un interrupteur caché donne un petit « tic » au doigt. */
  const vibrer = (note: 'dore' | 'brillant' | 'ratee') => {
    if (typeof navigator.vibrate === 'function') { navigator.vibrate(note === 'ratee' ? [35, 45, 35] : note === 'brillant' ? 28 : 15); return; }
    vibreur.click();
  };
  const NOTE_MOT = { dore: 'Validé', brillant: 'Parfait', ratee: 'Raté' } as const;
  /** Ce que donne un toucher, d'après ce que le joueur voit : la zone, son moment. null : il ne compte pas (une autre zone, entre deux). */
  const noteDuToucher = (z: Cible): 'dore' | 'brillant' | 'ratee' | null => {
    if (!e) return null;
    const combo = maCombo(), d = jeDefends() ? e.defense! : null;
    if (d || combo) { const x = (d ?? combo)!, c = d ? d.cibles[d.rang] : combo!.cibles[combo!.rang]; if (z !== c || x.age < 0) return null; const k = x.age >= x.duree ? 'rouge' : couleurDe(x, d ? toleranceDefense(e) : toleranceAttaque(e)); return k === 'rouge' ? 'ratee' : k; }
    if (e.phase !== 'garde') return null;
    const o = e.ouverture?.cible === z ? e.ouverture : null, k = o && !o.feinte ? couleurDe(o, toleranceAttaque(e)) : 'rouge';
    return k === 'rouge' ? 'ratee' : k;
  };
  const montrerRetour = (z: Cible, note: 'dore' | 'brillant' | 'ratee') => {
    const b = boutons[z], r = b.getBoundingClientRect(), p = page.getBoundingClientRect();
    retour.style.transform = `translate(${(r.left + r.width / 2 - p.left).toFixed(1)}px, ${(r.top + r.height / 2 - p.top).toFixed(1)}px)`;
    retour.dataset.note = note; (retour.firstElementChild as HTMLElement).textContent = NOTE_MOT[note];
    retour.classList.remove('montre'); void retour.offsetWidth; retour.classList.add('montre');
    vibrer(note); sonner(note);
  };
  /** L'éclat doré sur la zone que l'autre prépare (il se voit aussi quand ce n'est qu'une feinte). */
  const eclater = (z: Cible) => {
    const p = scene.zones(0)[z]; if (!p) return;
    eclat.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`; eclat.classList.remove('montre'); void eclat.offsetWidth; eclat.classList.add('montre');
  };

  // ---------- Ce que disent les règles ----------
  const limite = () => (e ? dureeDuel(e) : D.dureeS) * D.passivite.part;
  let passivites = 0, dernierePassivite: 'temps' | 'defenses' | null = null;
  const lui = () => adversaire;
  const FAITS: Record<Fait['type'], (f: Fait) => void> = {
    souffle: () => { dire('À bout de souffle', 'Reste en garde pour récupérer', 'rouge', 1100); souffles[0].classList.remove('vide'); void souffles[0].offsetWidth; souffles[0].classList.add('vide'); },
    feinte: () => { if (e?.phase === 'garde') dire('Feinte !', 'La vraie zone arrive', 'bleu', 700); },
    compris: () => { /* dit avec le résultat de la prise */ },
    mord: (f) => (f.qui === 0 ? dire('Tu as mordu !', 'C’était une feinte', 'bleu', 1000) : dire('Il mord !', 'Profites-en', 'or', 900)),
    pasMordu: (f) => (f.qui === 0 ? dire('Bien vu !', 'Ce n’était qu’une feinte', 'or', 900) : dire('Pas mordu !', 'Il va attaquer', 'bleu', 900)),
    bouge: () => { /* ça se voit */ },
    annule: (f) => (f.qui === 0 ? dire('Bien tourné !', 'Son attaque est annulée', 'or', 1000) : dire('Il a tourné', 'Ton attaque est annulée', 'bleu', 1000)),
    signe: () => {
      const s = e?.signe; if (!s) return;
      if (s.qui === 0) return; // le mien : dit par l'étape « attaque »
      const p = s.plan; dire(p.grande ? 'Sa Grande Prise arrive !' : `${lui()} attaque !`, p.cible === 'pression' ? 'Il veut te sortir : tourne, ou pivote' : peutBouger(e!) ? 'Tourne maintenant, ou défends-toi' : 'Prépare ta défense', 'rouge');
      if (pilote?.enLigne && p.cible !== 'pression') eclater(p.cible);
    },
    or: () => dire('Point en or !', 'Le premier qui marque gagne', 'or', 1600),
    grandePrete: (f) => { if (e?.phase === 'garde') dire(f.qui === 0 ? 'Grande Prise prête !' : `${lui()} prépare sa Grande Prise`, '', f.qui === 0 ? 'or' : 'bleu', 1200); },
    attentionPassivite: (f) => { if (f.qui === 0) dire('Attaque !', `Passivité dans ${Math.round(limite() * 0.3)} secondes`, 'rouge', 1500); },
    bord: (f) => { if (e?.phase === 'garde') dire(f.qui === 0 ? 'Attention au bord !' : 'Il est au bord !', f.qui === 0 ? 'Tourne pour te recentrer' : 'Pousse-le dehors', f.qui === 0 ? 'rouge' : 'or', 1300); },
    passivite: (f) => { if (f.type === 'passivite') { if (f.qui === 0) passivites++; dernierePassivite = f.raison; afficherScore(); dire('Passivité', `${f.qui === 0 ? `1 point pour ${lui()}` : '1 point pour toi'}. ${f.raison === 'temps' ? 'Trop de temps sans attaquer' : 'Trois attaques subies de suite'}`, f.qui === 0 ? 'bleu' : 'or', 2200); } },
  };
  const lireFaits = (): Fait[] => { const f = pilote?.faits() ?? []; for (const x of f) FAITS[x.type](x); return f; };

  // ---------- Le duel ----------
  let partie = 0, partieEnScene = true, apres: Echange | null = null;
  const couper = async (faire: () => void) => { voile.classList.add('plein'); await attendre(190); faire(); await attendre(60); voile.classList.remove('plein'); };
  const arriver = () => { const n = partie; page.classList.add('arrive'); setTimeout(() => { if (n === partie) page.classList.remove('arrive'); }, 700); };
  async function commencer(p: PiloteDuel, premier = false) {
    const n = ++partie; // une revanche lancée pendant une scène : l'ancienne partie s'arrête là
    pilote = p; e = p.etat(); apres = null; passivites = 0; dernierePassivite = null; afficherScore([0, 0]); etape('depart'); afficherJauges(); dire(''); scene.cercle(0); page.classList.remove('arrive');
    if (premier) scene.vue('epaule'); else await couper(() => scene.garde(0, true));
    if (n !== partie) return;
    const t0 = performance.now(); dire('Prêts ?');
    await new Promise<void>((ok) => { const f = () => { const k = (performance.now() - t0) / 1200; scene.cercle(k); if (k < 1 && n === partie) requestAnimationFrame(f); else ok(); }; f(); });
    if (n !== partie) return;
    dire('Luttez !', '', 'or', 900); etape('garde');
  }
  /** Le doigt touche une zone : j'attaque, ou je valide une zone de ma défense. */
  function viser(z: Cible) {
    const ou = page.dataset.etape;
    if (!pilote || (ou !== 'garde' && ou !== 'defense' && ou !== 'combo') || page.classList.contains('arrive')) return;
    const note = noteDuToucher(z); if (note) montrerRetour(z, note);
    const avant = e!; pilote.geste({ g: 't', c: z }); e = pilote.etat();
    if (e !== avant) suivre(avant);
  }
  /** Une attaque qui vient de partir : ce que j'ai touché (contre Malik, la prise part tout de suite ; en ligne, il réagit d'abord). */
  function annoncerMonAttaque(x: { qualite: Echange['qualite']; prise: string; cible: Cible; grande: boolean }, avant: EtatDuel, faits: Fait[]) {
    const nom = PRISE[x.prise] ?? '';
    if (x.grande) dire('Grande Prise !', nom, 'or');
    else if (x.cible === 'pression') dire('Pousse !', '', 'or');
    else if (x.qualite === 'parfaite') dire('Parfait !', nom, 'or');
    else if (x.qualite === 'doree') dire('Bien vu !', nom);
    else dire(faits.some((f) => f.type === 'feinte') ? 'C’était une feinte !' : avant.ouverture?.cible === x.cible ? 'Trop tôt !' : avant.derniere?.cible === x.cible && avant.derniere.depuis <= D.presqueS ? 'Trop tard !' : 'Zone fermée !', nom, 'rouge');
  }
  /** Met l'écran et la scène d'accord avec l'état, après un geste ou le temps qui passe. */
  function suivre(avant: EtatDuel) {
    const faits = lireFaits(), x = e!;
    if (apres && x.phase !== 'scene') { const fin = apres; apres = null; void finDEchange(fin, faits); return; }
    if (x.phase === 'fini' && avant.phase !== 'fini' && avant.phase !== 'scene') return void terminer(faits.some((f) => f.type === 'passivite'));
    if (x.phase === 'signe' && (avant.phase !== 'signe' || avant.signe?.qui !== x.signe?.qui)) {
      const s = x.signe!, p = s.plan.prise;
      if (s.qui === 0) {
        if (s.feinte) { etape('attaque'); dire('Feinte…', 'Va-t-il mordre ?', 'or'); }
        else {
          annoncerMonAttaque({ ...s.plan, qualite: s.qualite ?? 'doree' }, avant, faits);
          if (s.combo && !s.combo.fin) { etape('combo'); const t = annonce.querySelector('em'); if (t) t.textContent = `Enchaîne ${s.combo.cibles.length} zones : les deux épaules`; } else etape('attaque');
          scene.ralentir(p, 0, finDuDebut(p) * 0.4, Number.isFinite(s.duree) ? s.duree : 2);
        }
      }
      else { etape('signe'); scene.ralentir(p, 1, finDuDebut(p) * 0.4, s.duree); }
    }
    // Ma combinaison est finie : on le dit, et l'attaque attend sa suite.
    const avantCombo = avant.phase === 'signe' && avant.signe?.qui === 0 ? avant.signe.combo : null;
    if (avantCombo && !avantCombo.fin && page.dataset.etape === 'combo' && !maCombo()) {
      const fin = x.phase === 'signe' ? x.signe?.combo?.fin : x.echange?.combo ? 'reussie' : null;
      etape('attaque');
      if (fin === 'reussie') dire('Combinaison !', 'Il est fatigué ? Les deux épaules', 'or'); else if (fin === 'ratee') dire('Combinaison ratée', 'Ton attaque est ratée', 'rouge');
    }
    if (x.phase === 'defense' && avant.phase !== 'defense') {
      const d = x.defense!, a = x.echange!;
      if (a.qui === 0) { etape('attaque'); dire('Il se défend…', `${d.cibles.length} zone${d.cibles.length > 1 ? 's' : ''} à valider pour lui`, 'or'); scene.ralentir(a.prise, 0, finDuDebut(a.prise), dureeDefense(d)); }
      else {
        suite.replaceChildren(); etape('defense');
        dire(a.grande ? 'Sa Grande Prise !' : a.qualite === 'ratee' ? 'Il s’est raté !' : a.cible === 'pression' ? 'Pivote !' : 'Défends-toi !', a.qualite === 'ratee' ? 'Touche la zone pour le contrer' : a.cible === 'pression' ? 'Ou tu sors du cercle' : `${d.cibles.length} zone${d.cibles.length > 1 ? 's' : ''} à valider`, a.qualite === 'ratee' ? 'or' : 'rouge');
        scene.ralentir(a.prise, 1, finDuDebut(a.prise), dureeDefense(d), true);
      }
    }
    if (x.phase === 'defense' && x.echange?.qui !== 0) montrerSuite();
    if (x.phase === 'garde' && (avant.phase === 'signe' || avant.phase === 'defense')) { etape('garde'); scene.tourner(); arriver(); }
    else if (x.phase === 'garde' && faits.some((f) => f.type === 'bouge')) { scene.tourner(); arriver(); }
    if (x.phase === 'scene' && avant.phase !== 'scene') jouerEchange(x.echange!, avant, faits);
    afficherJauges();
  }
  /** Ce qu'on dit au départ d'une attaque, puis à l'impact (la fonction rendue). */
  function annoncer(x: Echange, avant: EtatDuel, faits: Fait[]): () => void {
    const moi = x.qui === 0, nom = PRISE[x.prise] ?? '', compris = faits.some((f) => f.type === 'compris');
    if (x.issue === 'vide') { dire('Dans le vide !', moi ? 'Il a tourné au dernier moment' : 'Il est emporté par son élan', moi ? 'bleu' : 'or'); return () => {}; }
    if (moi) {
      // Une attaque ratée part au toucher (on dit pourquoi) ; les autres ont été annoncées au départ (signe, combinaison).
      if (x.grande || (avant.phase !== 'signe' && avant.phase !== 'defense')) annoncerMonAttaque(x, avant, faits);
      else if (x.issue === 'contre') dire('Il te contre !', nom, 'bleu'); else if (x.issue === 'bloque') dire('Bloqué !', nom); else dire(x.issue === 'sortie' ? 'Dehors !' : 'Ça passe !', nom, 'or');
    } else if (x.qualite === 'ratee' && x.issue === 'bloque') dire('Il s’est raté !', nom, 'or');
    else { const r = x.issue; dire(r === 'contre' ? 'Contre !' : r === 'bloque' ? (x.recule === 0 ? 'Tu résistes !' : 'Bien défendu !') : r === 'pivot' ? 'Bien pivoté !' : r === 'sortie' ? 'Il te pousse dehors…' : 'Sa prise passe…', nom, r === 'contre' || r === 'bloque' || r === 'pivot' ? 'or' : 'bleu'); }
    return () => {
      const s = e!.score, m = marquer(e!), g = gain(s, m.score), vu = g ? m.score.points : s.points; afficherScore(vu as [number, number]);
      const pour = g && (g.qui === 0 ? 'or' : 'bleu'), plus = g && `+${g.points}`, fin = m.score.vainqueur === null;
      if (x.issue === 'plaque') dire(plus!, moi ? 'Les deux épaules plaquées !' : `${lui()} te plaque les deux épaules`, pour!);
      else if (x.issue === 'passe') dire(plus!, moi ? (x.qualite === 'parfaite' && fin ? 'Mis au sol. Fatigue-le pour le plaquer' : 'Mis au sol') : `${lui()} te met au sol`, pour!);
      else if (x.issue === 'contre') dire(plus!, moi ? `${lui()} te contre` : 'Tu le contres !', pour!);
      else if (x.issue === 'sortie') dire(plus!, moi ? 'Sorti du cercle !' : 'Tu es sorti du cercle', pour!);
      else if (x.issue === 'pivot') dire('Pivot', 'Les places s’échangent');
      else if (x.issue === 'bloque') dire(moi ? 'Il t’a bloqué !' : 'Bloqué !', moi && compris ? 'Change de zone : il s’y attend' : x.recule === 0 ? (moi ? 'Tu recules vers le bord' : 'Mais tu recules vers le bord') : 'Il recule vers le bord');
    };
  }
  function jouerEchange(x: Echange, avant: EtatDuel, faits: Fait[]) {
    const n = partie; partieEnScene = false; etape('prise'); const impact = annoncer(x, avant, faits);
    void scene.jouer({ ...x.scene!, prise: x.prise === 'poussee-rotation' || x.prise === 'poussee-bras' ? undefined : x.prise, lanceur: x.qui }, { depart: () => { if (n === partie) partieEnScene = true; }, impact: () => { if (n === partie) impact(); }, dehors: x.issue === 'sortie' })
      .then(() => {
        if (n !== partie || !pilote) return;
        // La prise est finie ici. Contre Malik, on reprend tout de suite ; en ligne, quand l'autre écran l'a finie aussi.
        apres = x; pilote.sceneFinie(); const avantFin = e!; e = pilote.etat();
        if (!pilote.enLigne || e.phase !== 'scene') suivre(avantFin); else dire('…', `${lui()} finit de voir la prise`);
      });
  }
  async function finDEchange(x: Echange, faits: Fait[]) {
    const n = partie, f = faits.map((y) => y.type); afficherScore();
    if (e!.phase === 'fini') return terminer(f.includes('passivite'));
    // Encore debout, et à leur place : ils se remettent en garde sans coupure. Sinon, un souffle de sable.
    if ((x.issue === 'bloque' || x.issue === 'vide') && scene.loin(e!.terrain) < 1.1) { scene.garde(e!.terrain); arriver(); } else await couper(() => scene.garde(e!.terrain, true));
    if (n !== partie) return;
    if (!f.includes('passivite') && !f.includes('or')) { const b = auBord(e!); if (b === null) dire(''); else FAITS.bord({ type: 'bord', qui: b }); }
    etape('garde'); afficherJauges();
  }
  /** La fin du duel. `passif` : c'est une passivité qui l'a décidé (on le dit d'abord). */
  async function terminer(passif = false) {
    const x = e!; afficherScore(); afficherJauges(); page.classList.remove('arrive');
    if (passif) { const p = partie; etape('prise'); await attendre(1500); if (p !== partie) return; }
    const n = ++partie, gagne = x.score.vainqueur === 0, liste = gagne ? VICTOIRES : DEFAITES, choix = liste[Math.floor(hasard() * liste.length)];
    afficherScore(); etape('prise');
    dire(gagne ? 'Victoire !' : `${lui()} gagne`, passif ? `Par passivité : ${dernierePassivite === 'temps' ? 'trop de temps sans attaquer' : 'trois attaques subies de suite'}` : x.score.raison === 'or' ? 'Au point en or' : x.score.raison === 'temps' ? 'Au temps' : `${Math.max(...x.score.points)} points`, gagne ? 'or' : 'bleu');
    await attendre(1200); await couper(() => { if (n === partie) void scene.jouer({ action: choix, version: 'reussie', meneur: 0, de: 0 }); });
    await attendre(1900); if (n !== partie) return;
    pilote = null; etape('fin'); dire('');
    o.fin({ gagne, passif, raison: dernierePassivite, passivites, e: x });
  }

  // ---------- La carte, les gestes du bas, le temps ----------
  const regles = el<HTMLDialogElement>('regles');
  el('ouvrir-regles').addEventListener('click', () => regles.showModal()); el('fermer-regles').addEventListener('click', () => regles.close());
  let surBouton = () => {}, surSecond = () => {};
  el('lancer').addEventListener('click', () => surBouton()); el('second').addEventListener('click', () => surSecond());
  const carte = (c: CarteDuel) => {
    ecrire(el('sur'), c.sur); ecrire(el('titre'), c.titre); ecrire(el('texte'), c.texte);
    const b = el<HTMLButtonElement>('lancer'), s = el<HTMLButtonElement>('second');
    b.hidden = c.bouton === null; if (c.bouton) b.textContent = c.bouton;
    s.hidden = !c.second; if (c.second) s.textContent = c.second;
    el('ouvrir-regles').hidden = c.regles === false;
  };
  const groupe = <T,>(nom: 'styles' | 'niveaux', choix: readonly { nom: string; valeur: T }[], actuel: () => T, choisir: (v: T) => void) => {
    const boite = el(nom); boite.replaceChildren();
    const b = choix.map(({ nom: n, valeur }) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = n; x.addEventListener('click', () => { choisir(valeur); montrer(); }); boite.append(x); return x; });
    const montrer = () => b.forEach((x, i) => x.setAttribute('aria-pressed', String(choix[i].valeur === actuel())));
    montrer(); return montrer;
  };
  /** Un geste du bas de l'écran : au premier contact du doigt, et au clavier. */
  const gesteBas = (b: HTMLButtonElement, g: GesteDuel) => {
    const faire = () => { const ou = page.dataset.etape; if (!pilote || b.disabled || (ou !== 'garde' && ou !== 'signe')) return; const avant = e!; pilote.geste(g); e = pilote.etat(); if (e !== avant) suivre(avant); };
    b.addEventListener('pointerdown', (x) => { x.preventDefault(); faire(); }); b.addEventListener('keydown', (x) => { if ((x.key === 'Enter' || x.key === ' ') && !x.repeat) { x.preventDefault(); faire(); } });
  };
  gesteBas(bTourner, { g: 'b' }); gesteBas(bFeinter, { g: 'f' }); gesteBas(bGrande, { g: 'g' });
  let surQuitter: (() => void) | null = null, question: string | null | undefined;
  bQuitter.addEventListener('click', () => {
    if (!surQuitter) return;
    if (question === null) return surQuitter(); // sur la carte d'accueil, le ✕ est un simple retour
    const phrase = question ?? `Quitter le duel ? ${lui()} gagne.`;
    if (o.pause) o.pause({ phrase, quitter: surQuitter });
    else if (confirm(phrase)) surQuitter();
  });

  const conseiller = () => {
    if (!e) return;
    const ou = page.dataset.etape, ouv = e.ouverture, l = e.lutteurs[0];
    ecrire(aide, ou !== 'garde' ? '' : zoneEnduranceDuel(l) === 'rouge' ? 'Souffle : reste en garde.' : e.echanges.filter((x) => x.qui === 0).length < 2 ? (ouv && couleurDe(ouv, toleranceAttaque(e)) === 'rouge' ? 'Attends qu’elle soit dorée…' : 'Touche la zone dorée.') : '');
  };
  let dernier = performance.now();
  const tic = () => {
    if (arrete) return;
    requestAnimationFrame(tic);
    const m = performance.now(), dt = Math.min(0.1, (m - dernier) / 1000); dernier = m;
    const ou = page.dataset.etape;
    if (ou === 'accueil' || ou === 'depart' || ou === 'charge') placerNoms();
    if (!pilote || regles.open) return;
    // En ligne, le réseau tourne toujours ; contre Malik, le duel s'arrête sur les cartes et pendant qu'une prise se charge.
    const enJeu = ou === 'garde' || ou === 'signe' || ou === 'combo' || ou === 'attaque' || ou === 'defense' || (ou === 'prise' && partieEnScene && e!.phase === 'scene');
    if (!pilote.enLigne && !enJeu) return;
    const avant = e!; pilote.avancer(dt); e = pilote.etat();
    if (ou === 'depart' || ou === 'fin') return;
    if (ou === 'prise' && !apres && e.phase === 'scene') { afficherJauges(); return; }
    suivre(avant); conseiller();
    if (e.phase === 'garde' || jeDefends() || maCombo()) placerZones();
  };
  void scene.prets().then(() => { if (!arrete) { scene.vue('cote'); scene.garde(0, true); scene.cercle(0); requestAnimationFrame(tic); } });

  return {
    page, scene, el, etape, dire: (t, s, ton, d) => void dire(t, s, ton, d), carte,
    surBouton: (f) => { surBouton = f; }, surSecond: (f) => { surSecond = f; }, groupe,
    nommer: (a) => { adversaire = a; noms[1].textContent = a; ecrire(page.querySelector('.cp-lui span') as HTMLElement, a); },
    commencer,
    quitter: (f, q) => { surQuitter = f; question = q; bQuitter.hidden = !f; bQuitter.setAttribute('aria-label', q === null ? 'Retour' : 'Quitter le duel'); },
    arreter: () => { arrete = true; partie++; pilote = null; scene.arreter(); },
  };
}

/** Jusqu'où va le début commun d'une prise, avant que sa fin se décide (secondes du clip). */
const finDuDebut = (p: string) => (p === 'poussee-repousser' ? 1.25 : p === 'souleve' ? 0.55 : ACTIONS[p].branche * 0.95); // le soulevé : avant que les corps se croisent

/** Un conseil après une défaite, d'après ce qui a fait perdre des points. */
export function conseilApresDefaite(f: FinDuel): string {
  const perdus = f.e.echanges.filter((x) => x.evenement && (x.issue === 'contre' ? x.qui === 0 : x.qui === 1)), n = (g: (x: Echange) => boolean) => perdus.filter(g).length;
  if (f.passivites) return 'Tu as trop attendu. Attaque dès qu’une zone est dorée.';
  if (n((x) => x.issue === 'sortie')) return 'Tu es sorti du cercle. Près du bord, tourne avant qu’il attaque.';
  if (n((x) => x.qui === 0) >= 2) return 'Il t’a contré. Attends que la zone soit dorée avant de toucher.';
  if (n((x) => x.qui === 1) >= 2) return 'Ses attaques passent. Tourne pendant qu’il se prépare, ou défends zone par zone.';
  return 'Garde du souffle : attaque moins souvent, mais au bon moment.';
}
