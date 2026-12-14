// « Or & Émail » (docs/studio/GUIDE-DE-STYLE.md) : ce que la feuille de style ne sait pas faire seule.
// - Les images du style, en variables CSS (le chemin du jeu change entre la version des joueurs et celle de test).
// - Le texte qui s'écrit (audit premium 4A, 13/12/2026) : la dernière réplique d'une scène, la bulle d'un personnage du
//   monde. Le texte entier est dans la page dès le début (lecteurs d'écran, taille de la bulle) : seule sa couleur se
//   révèle, lettre après lettre, en moins d'une seconde et demie. Un appui sur la bulle l'écrit d'un coup. Rien ne bouge
//   pour qui a demandé moins d'animations.
import { REGLES } from '../moteur/config';

const BASE = import.meta.env?.BASE_URL ?? './';

/** Pose les variables des images du style sur la page. */
export function poserImagesOrEmail(racine: HTMLElement = document.documentElement): void {
  for (const nom of ['medaillon', 'ruban', 'rayons', 'cadre', 'cadran', 'voyage-bateau', 'bouton-action']) racine.style.setProperty(`--oe-img-${nom}`, `url("${BASE}ui/or-email/${nom}.webp")`);
}

/** Les textes qui s'écrivent : la nouvelle réplique d'une scène, la bulle d'un personnage du monde. */
const CIBLES = '.replique.nouvelle .replique-bulle p, .monde-carte.mc-bulles .mc-bulle > p';
const vus = new WeakSet<Element>();

/** Le délai entre deux lettres, pour que tout le texte tienne dans la durée maximale (règle dans config.ts). */
export function pasMachine(longueur: number): number {
  const M = REGLES.orEmail.machine;
  return longueur ? Math.max(M.pasMinMs, Math.min(M.pasMs, M.dureeMaxMs / longueur)) : 0;
}

function ecrire(p: HTMLElement): void {
  if (vus.has(p)) return;
  vus.add(p);
  // Seulement un texte simple (pas de lien ni de mise en forme à l'intérieur), assez long pour que ça se voie.
  if (p.children.length || (p.textContent ?? '').length < REGLES.orEmail.machine.longueurMin) return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const texte = p.textContent ?? '';
  const montre = document.createElement('span'), reste = document.createElement('span');
  reste.className = 'oe-reste';
  reste.textContent = texte;
  p.replaceChildren(montre, reste);
  const pas = pasMachine(texte.length), debut = performance.now();
  let fini = false;
  const finir = () => { if (fini) return; fini = true; p.textContent = texte; p.removeEventListener('pointerdown', finir); };
  // Un appui sur la bulle écrit tout d'un coup (sans empêcher le reste : le bouton « Suite » marche comme avant).
  p.closest('.replique-bulle, .mc-bulle')?.addEventListener('pointerdown', finir, { once: true });
  const tour = () => {
    if (fini || !p.isConnected) return;
    const n = Math.min(texte.length, Math.floor((performance.now() - debut) / pas) + 1);
    if (n >= texte.length) return finir();
    montre.textContent = texte.slice(0, n);
    reste.textContent = texte.slice(n);
    requestAnimationFrame(tour);
  };
  requestAnimationFrame(tour);
}

/** Surveille la page : chaque nouvelle bulle s'écrit. À appeler une fois, au démarrage. */
export function demarrerOrEmail(): void {
  poserImagesOrEmail();
  if (typeof MutationObserver === 'undefined') return;
  let prevu = false;
  new MutationObserver(() => {
    if (prevu) return;
    prevu = true;
    queueMicrotask(() => { prevu = false; document.querySelectorAll<HTMLElement>(CIBLES).forEach(ecrire); });
  }).observe(document.body, { childList: true, subtree: true });
}

// ---------- Le rideau doré (audit 11A) ----------
// Entre le monde et une section (Menus, Hall, retour au monde) : deux volets émail sertis d'or se ferment sur le
// médaillon, l'écran change derrière, puis ils s'ouvrent. Le même partout. Un seul à la fois.
let rideauEnCours = false;

/** Ferme le rideau, fait `changer` (l'écran change derrière), puis rouvre. Sans animation : `changer` tout de suite. */
export function rideau(changer: () => void): void {
  const R = REGLES.orEmail.rideau;
  if (rideauEnCours || typeof document === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { changer(); return; }
  rideauEnCours = true;
  const v = document.createElement('div');
  v.className = 'oe-rideau';
  v.setAttribute('aria-hidden', 'true');
  v.style.setProperty('--oe-ferme', `${R.fermeMs}ms`);
  v.style.setProperty('--oe-ouvre', `${R.ouvreMs}ms`);
  v.innerHTML = '<i class="oe-volet oe-g"></i><i class="oe-volet oe-d"></i><i class="oe-sceau"></i>';
  document.body.append(v);
  void v.offsetWidth; // le navigateur pose les volets ouverts avant de les fermer
  v.classList.add('ferme');
  const rouvrir = () => {
    v.classList.replace('ferme', 'ouvre');
    window.setTimeout(() => { v.remove(); rideauEnCours = false; }, R.ouvreMs + 60);
  };
  window.setTimeout(() => {
    try { changer(); } finally { window.setTimeout(() => requestAnimationFrame(rouvrir), R.tenuMs); }
  }, R.fermeMs);
}

// ---------- Le titre du lieu sur un ruban (audit 11C) ----------
const lieuxVus = new Map<string, number>();

/** Vrai si le titre du lieu doit s'afficher : pas déjà montré pour ce lieu il y a moins de `revoirApresMs`. */
export function titreLieuAMontrer(vus: Map<string, number>, id: string, maintenant: number, revoirApresMs: number = REGLES.orEmail.titreLieu.revoirApresMs): boolean {
  const avant = vus.get(id);
  if (avant !== undefined && maintenant - avant < revoirApresMs) return false;
  vus.set(id, maintenant);
  return true;
}

/** En entrant dans un lieu : son nom en grand, sur le ruban orange, comme un titre de chapitre. */
export function annoncerLieu(parent: HTMLElement, nom: string, id: string): void {
  if (!nom || !titreLieuAMontrer(lieuxVus, id, Date.now())) return;
  parent.querySelector('.oe-titre-lieu')?.remove();
  const t = document.createElement('div');
  t.className = 'oe-titre-lieu';
  t.setAttribute('role', 'status');
  t.style.setProperty('--oe-duree', `${REGLES.orEmail.titreLieu.dureeMs}ms`);
  const r = document.createElement('span');
  r.className = 'oe-ruban';
  r.textContent = nom;
  r.style.setProperty('--n', String(nom.length));
  t.append(r);
  parent.append(t);
  window.setTimeout(() => t.remove(), REGLES.orEmail.titreLieu.dureeMs + 100);
}

// ---------- Le pack d'impact (audit 7A) ----------

export interface Impact {
  /** La case qui se fige puis se relâche (la technique du combat). */
  cible: HTMLElement;
  /** Ce qui tremble (la page du combat). */
  secouer?: HTMLElement | null;
  /** Les points marqués : ils jaillissent de la case et volent jusqu'au score. */
  points?: number;
  /** Le score qui les reçoit ; `arrivee` est appelée quand ils l'atteignent (y écrire le nouveau score). */
  vers?: HTMLElement | null;
  arrivee?: () => void;
  /** Qui marque : moi (rouge, mon coin), lui (bleu, le coin adverse). */
  camp?: 'moi' | 'lui';
}

/** Le moment fort d'un point marqué : arrêt sur image, éclair, secousse, points qui volent au score (chiffres : REGLES.orEmail.impact). */
export function impact(o: Impact): void {
  const I = REGLES.orEmail.impact;
  const fini = () => { o.arrivee?.(); o.vers?.classList.remove('oe-recu'); void o.vers?.offsetWidth; o.vers?.classList.add('oe-recu'); };
  if (typeof document === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { o.arrivee?.(); return; }
  const racine = document.documentElement;
  racine.style.setProperty('--oe-arret', `${I.arretMs}ms`);
  o.cible.classList.remove('oe-frappe'); void o.cible.offsetWidth; o.cible.classList.add('oe-frappe');
  const eclair = document.createElement('div');
  eclair.className = 'oe-eclair'; eclair.setAttribute('aria-hidden', 'true');
  eclair.style.animationDuration = `${I.eclairMs}ms`;
  document.body.append(eclair);
  setTimeout(() => eclair.remove(), I.eclairMs + 40);
  if (o.secouer) {
    const s = o.secouer;
    s.style.setProperty('--oe-secousse', `${I.secoussePx}px`);
    s.style.animation = `oe-secousse ${I.secousseMs}ms linear ${I.arretMs}ms both`;
    setTimeout(() => { s.style.animation = ''; }, I.arretMs + I.secousseMs + 30);
  }
  if (!o.points) { setTimeout(fini, I.arretMs); return; }
  const r = o.cible.getBoundingClientRect();
  const pts = document.createElement('b');
  pts.className = `oe-points${o.camp === 'lui' ? ' lui' : ''}`; pts.setAttribute('aria-hidden', 'true');
  pts.textContent = `+${o.points}`;
  const x = r.left + r.width / 2, y = r.top + r.height * 0.42;
  pts.style.left = `${x}px`; pts.style.top = `${y}px`;
  const v = o.vers?.getBoundingClientRect();
  pts.style.setProperty('--dx', `${v ? v.left + v.width / 2 - x : 0}px`);
  pts.style.setProperty('--dy', `${v ? v.top + v.height / 2 - y : -120}px`);
  pts.style.animation = `oe-points ${I.pointsMs}ms cubic-bezier(.3, .7, .4, 1) ${I.arretMs}ms both`;
  document.body.append(pts);
  setTimeout(() => { pts.remove(); fini(); }, I.arretMs + I.pointsMs);
}

// ---------- La fête d'une mission accomplie (audit 9A) ----------

export interface Fete {
  /** Le mot du ruban (« Mission accomplie »). */
  ruban: string;
  /** Ce qui est fêté (le titre de la mission). */
  titre: string;
  /** Les pièces gagnées (0 : pas de ligne de gain). */
  gain?: number;
  /** Appelée quand la fête se montre (le bruitage). */
  debut?: () => void;
  /** Appelée quand la fête s'efface (les pièces peuvent alors voler jusqu'au compteur). */
  fin?: () => void;
}

/**
 * Rayons dorés qui tournent, médaillon, ruban, titre et gain, en plein écran ; un toucher l'abrège. Rend sa durée totale.
 * Posée tout de suite mais cachée tant que l'écran de chargement est là (retour d'un combat) : l'appel de Darius, qui
 * attend qu'il n'y ait plus de fête à l'écran, passe donc toujours après.
 */
export function feter(o: Fete): number {
  const F = REGLES.orEmail.fete;
  const calme = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  document.querySelector('.oe-fete')?.remove();
  const el = document.createElement('div');
  el.className = 'oe-fete';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  const rayons = document.createElement('div');
  rayons.className = 'of-rayons'; rayons.setAttribute('aria-hidden', 'true');
  const medaillon = document.createElement('img');
  medaillon.className = 'of-medaillon'; medaillon.src = `${BASE}ui/or-email/medaillon.webp`; medaillon.alt = '';
  const ruban = document.createElement('p');
  ruban.className = 'of-ruban oe-ruban'; ruban.textContent = o.ruban; ruban.style.setProperty('--n', String(o.ruban.length));
  const titre = document.createElement('p');
  titre.className = 'of-titre'; titre.textContent = o.titre;
  el.append(rayons, medaillon, ruban, titre);
  if (o.gain) {
    const gain = document.createElement('p');
    gain.className = 'of-gain'; gain.textContent = `+${o.gain} `;
    const mot = document.createElement('small'); mot.textContent = F.pieces;
    gain.append(mot); el.append(gain);
  }
  el.classList.add('of-attente');
  document.body.append(el);
  let parti = false, minuteur = 0;
  const partir = () => {
    if (parti) return;
    parti = true;
    window.clearTimeout(minuteur);
    el.style.setProperty('--oe-sortie', `${F.sortieMs}ms`); el.classList.add('of-sortie');
    window.setTimeout(() => { el.remove(); o.fin?.(); }, calme ? 0 : F.sortieMs);
  };
  const duree = calme ? F.dureeCalmeMs : F.dureeMs;
  const demarrer = () => {
    if (!el.isConnected) return;
    if (document.getElementById('chargement')) { window.setTimeout(demarrer, 200); return; }
    el.classList.remove('of-attente');
    o.debut?.();
    minuteur = window.setTimeout(partir, duree);
    el.addEventListener('pointerdown', partir);
  };
  demarrer();
  return duree + (calme ? 0 : F.sortieMs);
}

// ---------- L'intro du premier lancement (audit 14B) ----------
let introEnCours = false;
/** Au tout premier lancement : l'arrivée en navette à Saint-Barth (vidéo et titre), puis `fin`. « Passer » l'abrège ;
 *  sans animation (réglage du téléphone), pour le robot d'essai ou si la vidéo manque : `fin` tout de suite. */
export function introNavette(fin: () => void): void {
  const I = REGLES.orEmail.intro;
  const robot = typeof window !== 'undefined' && !!(window as unknown as { __robot?: boolean }).__robot;
  if (introEnCours) return;
  if (typeof document === 'undefined' || robot || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { fin(); return; }
  introEnCours = true;
  const v = document.createElement('div');
  v.className = 'oe-intro';
  v.setAttribute('role', 'dialog');
  v.setAttribute('aria-label', I.titre);
  v.innerHTML = `<video src="${BASE}ui/videos/${I.fichier}.mp4" muted playsinline preload="auto" aria-hidden="true"></video>`
    + `<p class="oe-ruban oi-titre" style="--n:${I.titre.length}"></p><button type="button" class="oi-passer">${I.passer}</button>`;
  v.querySelector('.oi-titre')!.textContent = I.titre;
  document.body.append(v);
  const minuteurs: number[] = [];
  let fini = false;
  const finir = () => {
    if (fini) return;
    fini = true;
    minuteurs.forEach((m) => window.clearTimeout(m));
    v.style.setProperty('--oe-sortie', `${I.sortieMs}ms`); v.classList.add('oi-sortie');
    window.setTimeout(() => { v.remove(); introEnCours = false; }, I.sortieMs);
    fin();
  };
  const video = v.querySelector('video')!;
  video.addEventListener('ended', finir, { once: true });
  video.addEventListener('error', finir, { once: true });
  v.querySelector('.oi-passer')!.addEventListener('click', finir, { once: true });
  // Comme la fête (audit 9A) : l'intro attend que l'écran de chargement soit parti pour commencer.
  const lancer = () => {
    if (fini) return;
    if (document.getElementById('chargement')) { minuteurs.push(window.setTimeout(lancer, 200)); return; }
    video.play().catch(finir);
    minuteurs.push(window.setTimeout(() => v.classList.add('oi-titre-vu'), I.titreMs), window.setTimeout(finir, I.maxMs));
  };
  lancer();
}
