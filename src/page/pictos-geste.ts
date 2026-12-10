// Les pictogrammes des gestes du bouton d'action du monde (Corentin, 10/12/2026) : un dessin simple par geste, à la
// place du texte. Blanc : le joueur ; doré : l'autre personnage. Les vraies illustrations les remplaceront
// (prompts : outils/pieces-a-joindre/lots/gestes-boutons.json).
const tete = (x: number, y: number, c: string) => `<circle cx="${x}" cy="${y}" r="4.2" fill="${c}" stroke="none"/>`;
const trait = (d: string, c: string) => `<path d="${d}" stroke="${c}"/>`;
const B = '#fff', O = '#ffd24a';
const DESSINS: Record<string, string> = {
  // Arraché de tête : il tire la tête de l'autre vers le bas.
  'arrache-tete': tete(31, 12, B) + trait('M32 16 L35 30 M35 30 L30 44 M35 30 L41 44 M32 19 L23 25', B)
    + tete(22, 29, O) + trait('M19 27 L9 23 M9 23 L5 44 M9 23 L13 44 M17 27 L17 40', O) + trait('M25 35 L25 44 M21.5 40.5 L25 44 L28.5 40.5', B),
  // Hanché : l'autre passe par-dessus sa hanche, jambes en l'air.
  hanche: tete(10, 21, B) + trait('M13 23 L25 31 M25 31 L20 44 M25 31 L30 44 M15 24 L25 19', B)
    + tete(38, 29, O) + trait('M35 27 L21 20 M21 20 L12 8 M21 20 L22 5 M33 26 L33 36', O),
  // Bras à la volée : il enroule le bras, l'autre vole au-dessus de lui.
  'bras-volee': tete(13, 20, B) + trait('M14 24 L17 35 M17 35 L9 44 M17 35 L25 39 L25 44 M14 26 L27 23', B)
    + tete(34, 28, O) + trait('M33 24 L30 12 M30 12 L39 5 M30 12 L23 5 M32 22 L27 23', O),
};

/** Le dessin en traits d'un geste (image SVG), en secours de son illustration ; un rond plein pour un geste sans dessin. */
export function pictoGeste(action: string): string {
  const dessin = DESSINS[action] ?? `<circle cx="24" cy="24" r="8" fill="${B}" stroke="none"/>`;
  return `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${dessin}</svg>`;
}
/** Les gestes qui ont leur dessin en traits (contrôlé par un test : aucun bouton sans dessin de secours). */
export const gestesDessines = (): string[] => Object.keys(DESSINS);

// Les illustrations des boutons (planche du lot gestes-boutons, découpée par outils/importer_gestes.py) :
// public/ui/icones/geste-<id>.webp. Un geste qui n'a pas encore la sienne montre « surprise » (un point d'interrogation).
const ILLUSTRES = ['arrache-tete', 'hanche', 'bras-volee'];
/** Le fichier de l'illustration d'un geste, depuis la racine des images du jeu. */
export const imageGeste = (action: string): string => `ui/icones/geste-${ILLUSTRES.includes(action) ? action : 'surprise'}.webp`;
/** Ce que montre le bouton d'un geste : son illustration (`base` : la racine des images). Si elle ne se charge pas,
 *  l'écran met le dessin en traits à sa place (`pictoGeste`). */
export const illustrationGeste = (action: string, base: string): string => `<img src="${base}${imageGeste(action)}" alt="" draggable="false">`;
