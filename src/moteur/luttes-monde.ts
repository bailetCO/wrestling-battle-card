// Les Luttes du monde (Corentin, 18/12/2026) : la lutte olympique (Tapis Libre) par défaut, puis les luttes traditionnelles
// du tour du monde WATW. Règles sans affichage ; la liste et les textes : REGLES.primeTime.luttes.
import { REGLES } from './config';

const L = REGLES.primeTime.luttes;
export type Lutte = (typeof L.liste)[number];
export type EtatLutte = 'jouable' | 'bientot' | 'aventure';
export type FiltreLuttes = 'tout' | 'jouables' | 'decouvrir';

/**
 * L'état d'une lutte pour le joueur. `defis` : les luttes qu'il a débloquées (Collection.luttesOuvertes : classé sur le tapis
 * ou mode histoire, 19/12/2026 ; avant : le premier défi réussi dans l'aventure).
 * Jouable : elle a un combat dans le jeu et elle est ouverte (déjà dans le jeu, offerte dès le début, ou défi réussi).
 * Bientôt : ouverte, mais son combat n'existe pas encore. Dans l'aventure : il faut réussir son premier défi.
 */
export function etatLutte(l: Lutte, defis: readonly string[] = []): EtatLutte {
  const ouverte = l.acces !== 'aventure' || defis.includes(l.id);
  if (!ouverte) return 'aventure';
  return l.mode ? 'jouable' : 'bientot';
}

export const filtrerLuttes = (f: FiltreLuttes, defis: readonly string[] = []): Lutte[] =>
  L.liste.filter((l) => f === 'tout' || (f === 'jouables' ? etatLutte(l, defis) === 'jouable' : etatLutte(l, defis) !== 'jouable'));

export const nbJouables = (defis: readonly string[] = []): number => L.liste.filter((l) => etatLutte(l, defis) === 'jouable').length;

export const trouverLutte = (id: string | undefined): Lutte | undefined => L.liste.find((l) => l.id === id);

/** La phrase « Pour la débloquer ». `ouvertes` : les luttes déjà débloquées. */
export function phraseDeblocage(l: Lutte, ouvertes: readonly string[] = []): string {
  if (l.acces === 'jeu') return L.debloquerJeu;
  if (l.acces === 'depart') return L.debloquerDepart;
  if (ouvertes.includes(l.id)) return L.debloquee;
  if (l.classe && l.quete) return L.debloquerDeux.replace('{division}', nomDivisionLutte(l.classe)).replace('{quete}', l.quete);
  return L.debloquerAventure.replace('{ou}', l.ou);
}

const nomDivisionLutte = (id: string) => REGLES.classement.divisions.find((d) => d.id === id)?.nom ?? id;
const rangDivision = (id: string) => REGLES.classement.divisions.findIndex((d) => d.id === id);

/**
 * Ce que le joueur a atteint (19/12/2026) : `etapesFaites`, les quêtes réussies du mode histoire (identifiants) ;
 * `divisionTapis`, la division qu'il vient d'atteindre en montant au classé sur le tapis (-1 : rien de neuf de ce côté).
 */
export interface ProgresLuttes { etapesFaites: readonly string[]; divisionTapis: number }

/** Les luttes que ce progrès débloque et qui ne l'étaient pas encore (dans l'ordre de la liste). */
export function nouvellesLuttes(ouvertes: readonly string[], p: ProgresLuttes): string[] {
  return L.liste.filter((l) => l.acces === 'aventure' && !ouvertes.includes(l.id) && (
    (!!l.histoire && p.etapesFaites.includes(l.histoire)) ||
    (!!l.classe && p.divisionTapis >= 0 && p.divisionTapis >= rangDivision(l.classe))
  )).map((l) => l.id);
}

/** « Nouveau » sur sa carte : débloquée, mais sa fiche n'a pas encore été ouverte. */
export const estNouvelle = (id: string, ouvertes: readonly string[], vues: readonly string[]) => ouvertes.includes(id) && !vues.includes(id);

// ---------- Les épisodes WATW (19/12/2026) ----------

/** Une adresse de vidéo acceptée sur une fiche : https, YouTube, Instagram ou TikTok. */
export function lienVideoValide(lien: string): boolean {
  try {
    const u = new URL(lien);
    return u.protocol === 'https:' && /^(www\.|m\.)?(youtube\.com|youtu\.be|instagram\.com|tiktok\.com)$/.test(u.hostname);
  } catch { return false; }
}

/** Les liens d'épisodes d'une lutte (sans le documentaire, commun à toutes). */
export const liensLutte = (l: Lutte): string[] => [l.episodes?.long, l.episodes?.court, l.episodes?.carrousel].filter((x): x is string => !!x);

/** « Nouvel épisode » : un lien de cette lutte que le joueur n'a pas encore vu sur sa fiche. */
export const aNouvelEpisode = (l: Lutte, vus: readonly string[]): boolean => liensLutte(l).some((x) => !vus.includes(x));

