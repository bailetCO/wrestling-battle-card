// Bouton JARVIS (Corentin, 02/12/2026) : le bouton rond (ex-🐞) montre le visage de JARVIS et ouvre d'abord
// JARVIS (signaler, question, idée, suivi). Sur l'accueil, le joueur peut le déplacer en le faisant glisser :
// il se colle au bord le plus proche et sa place est gardée sur le téléphone. Ailleurs, placement automatique.
// Annonce : une fenêtre où JARVIS se présente, une seule fois, aux joueurs qui ne l'ont pas encore découvert.
// Règles sans affichage (testées : tests/bouton-jarvis.test.ts).

export interface Place { x: number; y: number } // coin haut gauche du bouton, en pixels
export const TAILLE_BOUTON = 34;
export const MARGE_BORD = 6;
export const SEUIL_GLISSER = 8; // pixels : en dessous, c'est un simple appui
export const BAS_RESERVE = 104; // barre des onglets en bas de l'accueil : le bouton ne s'y pose pas

// Un glissement (et pas un appui) dès que le doigt a bougé de SEUIL_GLISSER pixels.
export const estGlisser = (dx: number, dy: number) => Math.hypot(dx, dy) >= SEUIL_GLISSER;

// Au lâcher : collé au bord gauche ou droit le plus proche, sans sortir de l'écran ni couvrir les onglets du bas.
export function collerAuBord(p: Place, largeur: number, hauteur: number, t = TAILLE_BOUTON): Place {
  const x = p.x + t / 2 < largeur / 2 ? MARGE_BORD : Math.max(MARGE_BORD, largeur - t - MARGE_BORD);
  const yMax = Math.max(MARGE_BORD, hauteur - BAS_RESERVE - t);
  return { x, y: Math.round(Math.min(Math.max(p.y, MARGE_BORD), yMax)) };
}

// La place est gardée en proportion de l'écran (elle reste juste si le téléphone tourne ou si la fenêtre change).
export const versProportion = (p: Place, largeur: number, hauteur: number) => ({ cote: p.x + TAILLE_BOUTON / 2 < largeur / 2 ? 'g' : 'd', h: hauteur ? p.y / hauteur : 0 });
export function depuisProportion(v: unknown, largeur: number, hauteur: number): Place | null {
  const o = v as { cote?: unknown; h?: unknown } | null;
  if (!o || (o.cote !== 'g' && o.cote !== 'd') || typeof o.h !== 'number' || !(o.h >= 0 && o.h <= 1)) return null;
  return collerAuBord({ x: o.cote === 'g' ? 0 : largeur, y: o.h * hauteur }, largeur, hauteur);
}

const CLE_PLACE = 'wbc-bouton-jarvis-place';
export function placeGardee(largeur: number, hauteur: number): Place | null {
  try { return depuisProportion(JSON.parse(localStorage.getItem(CLE_PLACE) ?? 'null'), largeur, hauteur); } catch { return null; }
}
export function garderPlace(p: Place, largeur: number, hauteur: number) {
  try { localStorage.setItem(CLE_PLACE, JSON.stringify(versProportion(p, largeur, hauteur))); } catch { /* navigation privée */ }
}

// L'accueil (seul écran où le bouton se déplace).
export const estAccueil = (hash: string) => hash === '' || hash === '#' || hash === '#menu' || hash === '#accueil'; // #accueil : le menu principal (17/12/2026)

// ---------- Annonce : JARVIS se présente ----------

const CLE_DECOUVERT = 'wbc-jarvis-decouvert';
export const jarvisDecouvert = () => { try { return localStorage.getItem(CLE_DECOUVERT) === '1'; } catch { return true; } };
export const noterJarvisDecouvert = () => { try { localStorage.setItem(CLE_DECOUVERT, '1'); } catch { /* navigation privée */ } };

// L'annonce s'ouvre une fois, après le tutoriel et la 1re étape du mode histoire, si JARVIS n'est pas encore découvert
// (annonce déjà vue, « Plus tard », ou page Support déjà ouverte).
export const annonceJarvisAMontrer = (decouvert: boolean, tutorielFini: boolean, etapeHistoire: number) => !decouvert && tutorielFini && etapeHistoire >= 1;

export const PRESENTATION_JARVIS = [
  'Bonjour, coach ! Je suis JARVIS, l\'assistant de Wrestling Battle Card.',
  'Une question sur le jeu, un problème, une idée ? Touche mon visage, dans le petit rond au bord de l\'écran : je réponds aux questions fréquentes, je connais les problèmes déjà repérés et je transmets tes messages à Corentin.',
  'Sur l\'accueil, tu peux faire glisser mon rond où tu veux pour qu\'il ne te gêne pas.',
];
