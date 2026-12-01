// Écran de chargement (29/11/2026).
// - À l'ouverture du jeu : posé dans index.html pour s'afficher avant le jeu ; finirChargement() le
//   retire en fondu, pas avant REGLES.chargement.ouvertureMs (voulu : donner l'eau à la bouche).
// - Pendant la recherche d'un adversaire en ligne, juste avant un combat et au lancement d'un
//   tournoi : afficherChargement() le recrée par-dessus le jeu.
// Les illustrations défilent en fondu toutes les REGLES.chargement.defilementMs. Le hasard ne sert
// qu'à choisir la première illustration (affichage seulement, sans lien avec les combats).

import { REGLES } from '../moteur';
import { jourParis, prochainePhrase } from './phrases-chargement';

const C = REGLES.chargement;
const IMAGES = import.meta.env?.BASE_URL ?? './';
export const FONDS = ['quentin-bleu', 'quentin-rouge'];
const adresseFond = (nom: string) => `${IMAGES}ui/chargement/${nom}.webp`;

// Fait défiler les illustrations de l'écran (fondu entre deux images superposées).
function defiler(ecran: HTMLElement): ReturnType<typeof setInterval> | null {
  const a = ecran.querySelector<HTMLImageElement>('#chargement-img');
  if (!a || FONDS.length < 2) return null;
  const b = a.cloneNode() as HTMLImageElement;
  b.removeAttribute('id');
  a.classList.add('ch-fond');
  b.classList.add('ch-fond', 'ch-cache');
  a.after(b);
  let i = Math.max(0, FONDS.findIndex((f) => a.src.includes(f)));
  let visible = a, cache = b;
  return setInterval(() => {
    i = (i + 1) % FONDS.length;
    cache.src = adresseFond(FONDS[i]);
    // Audit B7 (30/11/2026) : le fondu ne commence qu'une fois la nouvelle image prête (avant, il
    // pouvait montrer deux images à moitié, ou une image encore en chargement).
    const [entrant, sortant] = [cache, visible];
    [visible, cache] = [cache, visible];
    void entrant.decode().catch(() => {}).then(() => { entrant.classList.remove('ch-cache'); sortant.classList.add('ch-cache'); });
  }, C.defilementMs);
}

// Phrases (1er/12/2026) : une phrase jamais vue au-dessus de la barre, remplacée en fondu toutes les
// REGLES.phrasesChargement.changementMs. Les phrases déjà montrées sont retenues sur le téléphone.
const CLE_VUES = 'wbc-phrases-vues';
function phraseSuivante(): string | null {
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

function retirer(ecran: HTMLElement, minuteur: ReturnType<typeof setInterval> | null, minuteurPhrases: ReturnType<typeof setInterval> | null = null) {
  if (minuteur) clearInterval(minuteur);
  if (minuteurPhrases) clearInterval(minuteurPhrases);
  ecran.classList.add('fini');
  setTimeout(() => ecran.remove(), 450);
}

// Ouverture du jeu : l'écran de index.html reste au moins ouvertureMs, puis s'efface.
export function finirChargement() {
  const ecran = document.getElementById('chargement');
  if (!ecran) return;
  const barre = ecran.querySelector<HTMLElement>('.ch-barre i');
  if (barre) barre.style.animationDuration = `${C.ouvertureMs}ms`;
  const minuteur = defiler(ecran);
  const minuteurPhrases = phrases(ecran);
  const reste = Math.max(0, C.ouvertureMs - performance.now());
  setTimeout(() => retirer(ecran, minuteur, minuteurPhrases), reste);
}

export interface Chargement { texte(t: string): void; fermer(): void }

// Écran de chargement par-dessus le jeu. barreMs : durée de remplissage de la barre (null : barre
// qui va et vient, pour une attente de durée inconnue). annuler : bouton « Annuler ».
export function afficherChargement(o: { texte?: string; barreMs?: number | null; annuler?: () => void } = {}): Chargement {
  document.getElementById('chargement')?.remove();
  const ecran = document.createElement('div');
  ecran.id = 'chargement';
  ecran.setAttribute('role', 'status');
  ecran.setAttribute('aria-label', o.texte ?? 'Chargement');
  const premier = FONDS[Math.floor(Math.random() * FONDS.length)];
  ecran.innerHTML = `
    <img id="chargement-img" alt="" src="${adresseFond(premier)}" />
    <img class="ch-titre" src="${IMAGES}ui/titre.webp" alt="Wrestling Battle Card" />
    <div class="ch-bas">
      <div class="ch-barre${o.barreMs ? '' : ' ch-continue'}"><i${o.barreMs ? ` style="animation-duration:${o.barreMs}ms"` : ''}></i></div>
      <small data-ch-texte>${o.texte ?? 'Chargement…'}</small>
      ${o.annuler ? '<button type="button" class="ch-annuler">Annuler</button>' : ''}
    </div>`;
  document.body.append(ecran);
  const minuteur = defiler(ecran);
  const minuteurPhrases = phrases(ecran);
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
