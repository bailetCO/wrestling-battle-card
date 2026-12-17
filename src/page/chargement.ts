// Écran de chargement (29/11/2026).
// - À l'ouverture du jeu : posé dans index.html pour s'afficher avant le jeu ; finirChargement() le
//   retire en fondu, pas avant REGLES.chargement.ouvertureMs (voulu : donner l'eau à la bouche).
// - Pendant la recherche d'un adversaire en ligne, juste avant un combat et au lancement d'un
//   tournoi : afficherChargement() le recrée par-dessus le jeu.
// Les illustrations défilent en fondu toutes les REGLES.chargement.defilementMs. Le hasard ne sert
// qu'à choisir la première illustration (affichage seulement, sans lien avec les combats).

import { REGLES } from '../moteur';
import { jourParis, prochainePhrase } from './phrases-chargement';
import { evenementNemeaEnCours, evenementNemeaFini, marquesVisibles } from './marques';
import { maintenant } from './heure';
import { textePub } from './stats-marques';
import { estAdmin } from './dev';

const C = REGLES.chargement;
const IMAGES = import.meta.env?.BASE_URL ?? './';
export const FONDS = ['quentin-bleu', 'quentin-rouge'];
// Recherche d'un adversaire classé (03/12/2026, Corentin) : 45 s d'attente, donc 5 illustrations qui défilent,
// les 2 de Quentin et 3 de Corentin (chaussures Nemea) : le coach et son groupe, le jeune lutteur qui entre
// dans la salle de compétition, Cocoach dans son hamac à la plage.
export const FONDS_RECHERCHE = [...FONDS, 'coach-salle', 'jeune-competition', 'cocoach-plage'];
// Fonds Nemea (Corentin, 05/12/2026 ; règle du 06/12/2026) :
// - avant l'événement : cachés (aperçu « pendant l'événement » pour l'administrateur) ;
// - pendant l'événement (EVENEMENT_NEMEA, du début à la fin) : l'ouverture du jeu ne montre qu'eux, la recherche
//   d'adversaire les ajoute à ses fonds ;
// - après l'événement : ils rejoignent pour toujours la liste des fonds actifs (ouverture, avant un combat,
//   recherche d'adversaire), mélangés aux autres.
// + les 7 fonds de Marwan et Johnny (06/12/2026, outils/importer_nemea.py).
export const FONDS_NEMEA = ['nemea-cocoach', 'nemea-darius', 'nemea-marwan-1', 'nemea-marwan-2', 'nemea-johnny-1', 'nemea-johnny-2', 'nemea-duo-arene', 'nemea-duo-stand', 'nemea-trio-cocoach'];
export type PhaseNemea = 'cache' | 'evenement' | 'apres';
export const phaseNemea = (jour: string, admin = false): PhaseNemea =>
  evenementNemeaFini(jour) ? 'apres' : evenementNemeaEnCours(jour) || marquesVisibles(jour, admin) ? 'evenement' : 'cache';
export const fondsOuverture = (p: PhaseNemea) => (p === 'evenement' ? FONDS_NEMEA : p === 'apres' ? [...FONDS, ...FONDS_NEMEA] : FONDS);
export const fondsAvantCombat = (p: PhaseNemea) => (p === 'apres' ? [...FONDS, ...FONDS_NEMEA] : FONDS);
export const fondsRecherche = (p: PhaseNemea) => (p === 'cache' ? FONDS_RECHERCHE : [...FONDS_RECHERCHE, ...FONDS_NEMEA]);
export function phaseNemeaDuJour(): PhaseNemea {
  let admin = false;
  try { admin = estAdmin(); } catch { /* pas encore de session */ }
  return phaseNemea(jourParis(maintenant()), admin);
}
// Mention « Publicité » (15/12/2026) : sur les fonds Nemea, et sur les trois de Corentin où l'on voit des chaussures Nemea.
export const fondPublicitaire = (nom: string) => nom.startsWith('nemea-') || ['coach-salle', 'jeune-competition', 'cocoach-plage'].includes(nom);
function majMention(ecran: HTMLElement, nom: string) {
  let m = ecran.querySelector<HTMLElement>('.ch-pub');
  if (!fondPublicitaire(nom)) { m?.remove(); return; }
  if (m) return;
  m = document.createElement('span');
  m.className = 'ch-pub';
  m.textContent = textePub('nemea');
  ecran.append(m);
}
const adresseFond = (nom: string) => `${IMAGES}ui/chargement/${nom}.webp`;

// Fait défiler les illustrations de l'écran (fondu entre deux images superposées).
function defiler(ecran: HTMLElement, fonds: string[]): ReturnType<typeof setInterval> | null {
  const a = ecran.querySelector<HTMLImageElement>('#chargement-img');
  const depart = a && fonds.find((f) => a.src.includes(`/${f}.webp`));
  if (depart) majMention(ecran, depart);
  if (!a || fonds.length < 2) return null;
  const b = a.cloneNode() as HTMLImageElement;
  b.removeAttribute('id');
  a.classList.add('ch-fond');
  b.classList.add('ch-fond', 'ch-cache');
  a.after(b);
  let i = Math.max(0, fonds.findIndex((f) => a.src.includes(`/${f}.webp`)));
  let visible = a, cache = b;
  return setInterval(() => {
    i = (i + 1) % fonds.length;
    const nom = fonds[i];
    cache.src = adresseFond(nom);
    // Audit B7 (30/11/2026) : le fondu ne commence qu'une fois la nouvelle image prête (avant, il
    // pouvait montrer deux images à moitié, ou une image encore en chargement).
    const [entrant, sortant] = [cache, visible];
    [visible, cache] = [cache, visible];
    void entrant.decode().catch(() => {}).then(() => { entrant.classList.remove('ch-cache'); sortant.classList.add('ch-cache'); majMention(ecran, nom); });
  }, C.defilementMs);
}

// Phrases (1er/12/2026) : une phrase jamais vue au-dessus de la barre, remplacée en fondu toutes les
// REGLES.phrasesChargement.changementMs. Les phrases déjà montrées sont retenues sur le téléphone.
const CLE_VUES = 'wbc-phrases-vues';
export function phraseSuivante(): string | null {
  let vues: string[] = [];
  try { const v = JSON.parse(localStorage.getItem(CLE_VUES) ?? '[]'); if (Array.isArray(v)) vues = v.filter((x) => typeof x === 'string'); } catch { /* rien de retenu */ }
  const r = prochainePhrase(jourParis(Date.now()), vues, Math.random);
  if (!r) return null;
  try { localStorage.setItem(CLE_VUES, JSON.stringify(r.vues)); } catch { /* pas de mémoire : tant pis */ }
  return r.phrase;
}
function phrases(ecran: HTMLElement): ReturnType<typeof setInterval> | null {
  const bas = ecran.querySelector('.ch-bas');
  const premiere = bas ? phraseSuivante() : null;
  if (!bas || !premiere) return null;
  const p = document.createElement('p');
  p.className = 'ch-phrase';
  p.textContent = premiere;
  bas.prepend(p);
  return setInterval(() => {
    const t = phraseSuivante();
    if (!t) return;
    p.classList.add('ch-cache');
    setTimeout(() => { p.textContent = t; p.classList.remove('ch-cache'); }, 300);
  }, REGLES.phrasesChargement.changementMs);
}

// Pourcentage de la barre (03/12/2026) : monte vite puis ralentit à l'approche de 100 %, comme les grands jeux
// mobiles. `ecoule` et `duree` en millisecondes ; 100 % pile à la fin.
export function pourcentChargement(ecoule: number, duree: number): number {
  if (!(duree > 0) || ecoule >= duree) return 100;
  const x = Math.max(0, ecoule) / duree;
  return Math.min(99, Math.floor(100 * (1 - (1 - x) * (1 - x))));
}

// Remplit la barre et écrit le pourcentage dedans. `attendre` : tant qu'il répond vrai, la barre reste à 0 %
// (ouverture : pendant le logo STUDIO COCOACH). `fin` : appelé une fois à 100 %.
function remplirBarre(ecran: HTMLElement, duree: number, attendre: () => boolean = () => false, fin?: () => void) {
  const barre = ecran.querySelector<HTMLElement>('.ch-barre i');
  const texte = ecran.querySelector<HTMLElement>('.ch-pourcent');
  if (!barre) return;
  barre.style.animation = 'none';
  let debut: number | null = null;
  const pas = (t: number) => {
    if (!ecran.isConnected) return;
    if (attendre()) { requestAnimationFrame(pas); return; }
    debut ??= t;
    const p = pourcentChargement(t - debut, duree);
    barre.style.width = `${p}%`;
    if (texte) texte.textContent = `${p}%`;
    if (p < 100) requestAnimationFrame(pas);
    else fin?.();
  };
  requestAnimationFrame(pas);
}

function retirer(ecran: HTMLElement, minuteur: ReturnType<typeof setInterval> | null, minuteurPhrases: ReturnType<typeof setInterval> | null = null) {
  if (minuteur) clearInterval(minuteur);
  if (minuteurPhrases) clearInterval(minuteurPhrases);
  if (ecran.classList.contains('fini')) return;
  ecran.classList.add('fini');
  setTimeout(() => ecran.remove(), 450);
}

// Ouverture du jeu (03/12/2026) : la barre reste à 0 % tant que le logo STUDIO COCOACH est affiché, puis se
// remplit jusqu'à ouvertureMs (5 s depuis l'ouverture) ; l'écran s'efface juste après 100 %.
export function finirChargement() {
  const ecran = document.getElementById('chargement');
  if (!ecran) return;
  const fonds = fondsOuverture(phaseNemeaDuJour());
  const img = ecran.querySelector<HTMLImageElement>('#chargement-img');
  // Le choix au hasard ne sert qu'à l'affichage (sans lien avec les combats).
  if (img && fonds !== FONDS) img.src = adresseFond(fonds[Math.floor(Math.random() * fonds.length)]);
  const minuteur = defiler(ecran, fonds);
  const minuteurPhrases = phrases(ecran);
  const duree = Math.max(500, C.ouvertureMs - C.studioMs - C.studioFonduMs);
  const fermer = () => retirer(ecran, minuteur, minuteurPhrases);
  remplirBarre(ecran, duree, () => !!document.getElementById('studio'), () => setTimeout(fermer, 250));
  // Filet de sécurité : onglet en arrière-plan (les images d'animation y sont suspendues).
  setTimeout(fermer, Math.max(0, C.ouvertureMs + 4000 - performance.now()));
}

export interface Chargement { texte(t: string): void; fermer(): void }

// Écran de chargement par-dessus le jeu. barreMs : durée de remplissage de la barre (null : barre
// qui va et vient, pour une attente de durée inconnue). annuler : bouton « Annuler ».
export function afficherChargement(o: { texte?: string; barreMs?: number | null; annuler?: () => void; fonds?: string[] } = {}): Chargement {
  const fonds = o.fonds ?? fondsAvantCombat(phaseNemeaDuJour());
  document.getElementById('chargement')?.remove();
  const ecran = document.createElement('div');
  ecran.id = 'chargement';
  ecran.setAttribute('role', 'status');
  ecran.setAttribute('aria-label', o.texte ?? 'Chargement');
  const premier = fonds[Math.floor(Math.random() * fonds.length)];
  ecran.innerHTML = `
    <img id="chargement-img" alt="" src="${adresseFond(premier)}" />
    <img class="ch-titre" src="${IMAGES}ui/titre.webp" alt="Wrestling Battle Card" />
    <div class="ch-bas">
      <small data-ch-texte>${o.texte ?? 'Chargement…'}</small>
      ${o.annuler ? '<button type="button" class="ch-annuler">Annuler</button>' : ''}
      <div class="ch-barre${o.barreMs ? '' : ' ch-continue'}"><i></i>${o.barreMs ? '<b class="ch-pourcent">0%</b>' : ''}</div>
    </div>`;
  document.body.append(ecran);
  const minuteur = defiler(ecran, fonds);
  const minuteurPhrases = phrases(ecran);
  if (o.barreMs) remplirBarre(ecran, o.barreMs);
  let ferme = false;
  const h: Chargement = {
    texte: (t) => { const s = ecran.querySelector('[data-ch-texte]'); if (s) s.textContent = t; },
    fermer: () => { if (ferme) return; ferme = true; retirer(ecran, minuteur, minuteurPhrases); },
  };
  ecran.querySelector('.ch-annuler')?.addEventListener('click', () => { h.fermer(); o.annuler?.(); });
  return h;
}

// Juste avant un combat (ou au lancement d'un tournoi) : l'écran reste avantCombatMs. Le combat est
// déjà prêt dessous ; il apparaît quand l'écran s'efface.
export function chargementAvantCombat(texte = 'Le combat va commencer…') {
  const h = afficherChargement({ texte, barreMs: C.avantCombatMs });
  setTimeout(() => h.fermer(), C.avantCombatMs);
}
