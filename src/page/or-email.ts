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
  for (const nom of ['medaillon', 'ruban', 'rayons', 'cadre', 'cadran', 'voyage-bateau']) racine.style.setProperty(`--oe-img-${nom}`, `url("${BASE}ui/or-email/${nom}.webp")`);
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
