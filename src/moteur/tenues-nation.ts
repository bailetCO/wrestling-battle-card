// Les tenues de nation (Corentin, QCM du 25/12/2026, réponse 4A) : les 120 lutteurs inventés donnent la tenue de leur nation
// quand toutes les cartes de la nation sont réunies. Règles sans affichage.
// - Pas de nouveau modèle 3D : la tenue de sport du joueur, repeinte aux couleurs de la nation (le marine, le rouge et l'orange de
//   l'image du modèle prennent ses trois couleurs ; la peau, les cheveux, les yeux et l'or des coutures ne bougent pas).
// - Un modèle repeint s'écrit « aventurier-sport--japon » : le fichier, puis la nation.
// - Couleurs et textes : REGLES.skins.nations (config.ts). L'apparence change, jamais la force.
import { LUTTEURS, NATIONS, REGLES } from './config';

const N = REGLES.skins.nations, SEPARE = '--';

/** Le nom du modèle repeint aux couleurs d'une nation (sans nation connue : le modèle tel quel). */
export const modeleNation = (modele: string, nation?: string): string => (nation && Object.hasOwn(N.couleurs, nation) ? `${modele}${SEPARE}${nation}` : modele);

/** « aventurier-sport--japon » → le fichier à lire et la nation (inconnue : le modèle garde ses couleurs). */
export function decouperModele(nom: string): { base: string; nation?: string } {
  const i = nom.indexOf(SEPARE);
  if (i < 0) return { base: nom };
  const nation = nom.slice(i + SEPARE.length);
  return Object.hasOwn(N.couleurs, nation) ? { base: nom.slice(0, i), nation } : { base: nom.slice(0, i) };
}

const CARTES = new Map(NATIONS.map((n) => [n.id as string, LUTTEURS.filter((l) => l.nation === n.id).map((l) => l.id)]));
/** Les cartes à réunir pour la tenue d'une nation (les mêmes que sa page du Carnet). */
export const cartesDeLaNation = (nation: string): readonly string[] => CARTES.get(nation) ?? [];
/** La nation d'un lutteur inventé ; rien pour une personne réelle ou une carte spéciale. */
export const nationDeLaCarte = (idCarte: string): string | undefined => LUTTEURS.find((l) => l.id === idCarte)?.nation;
/** Où en est le joueur : « 7 / 10 cartes ». */
export function progresNation(nation: string, cartes: readonly string[]): { n: number; total: number; complete: boolean } {
  const l = cartesDeLaNation(nation), n = l.filter((id) => cartes.includes(id)).length;
  return { n, total: l.length, complete: l.length > 0 && n === l.length };
}

// ---------- Repeindre l'image d'un modèle ----------

const rvb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const part = (x: number, [de, a]: readonly [number, number]) => Math.min(1, Math.max(0, (x - de) / (a - de)));

/** De quelle partie de la tenue vient ce point (0 : maillot, 1 : bandes, 2 : liseré), et à quel point le repeindre (0 à 1 : les
 *  bords fondus gardent un peu de leur couleur) ; null : ni l'un ni l'autre (peau, cheveux, blanc, noir). */
export function partieTenue(r: number, v: number, b: number, base = 'tous'): { partie: number; force: number } | null {
  const max = Math.max(r, v, b), d = max - Math.min(r, v, b);
  if (!d) return null;
  const h = (max === r ? ((v - b) / d + 6) % 6 : max === v ? (b - r) / d + 2 : (r - v) / d + 4) * 60;
  const parties = N.parties[base] ?? N.parties.tous;
  for (let i = 0; i < parties.length; i++) {
    const p = parties[i], [de, a] = p.teinte;
    if (!(de <= a ? h >= de && h <= a : h >= de || h <= a)) continue;
    const force = part(d / max, p.vivacite) * part(max / 255, p.clarte);
    return force > 0 ? { partie: i, force } : null;
  }
  return null;
}

/** Repeint l'image d'un modèle (points rouge, vert, bleu, transparence) aux couleurs d'une nation, sur place. */
export function repeindre(points: Uint8ClampedArray, largeur: number, base: string, nation: string): void {
  const couleurs = N.couleurs[nation]?.map(rvb);
  if (!couleurs) return;
  const hauteur = points.length / 4 / largeur, logo = N.logos[base], [sombre, clair] = N.ombre, parties = N.parties[base] ?? N.parties.tous;
  for (let i = 0; i < points.length; i += 4) {
    const p = partieTenue(points[i], points[i + 1], points[i + 2], base);
    if (!p) continue;
    if (p.partie && logo) {
      const x = ((i / 4) % largeur) / largeur, y = Math.floor(i / 4 / largeur) / hauteur;
      if (x >= logo[0] && y >= logo[1] && x <= logo[2] && y <= logo[3]) continue;
    }
    const { reference, douceur } = parties[p.partie];
    const lumiere = Math.min(clair, Math.max(sombre, (Math.max(points[i], points[i + 1], points[i + 2]) / 255 / reference) ** douceur));
    for (let k = 0; k < 3; k++) points[i + k] += p.force * (Math.min(255, couleurs[p.partie][k] * lumiere) - points[i + k]);
  }
}
