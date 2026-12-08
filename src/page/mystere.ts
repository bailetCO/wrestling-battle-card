// Félicitations de Darius et quêtes mystère (Corentin, 08/12/2026) : le lien entre les règles
// (src/moteur/quete-mystere.ts) et la sauvegarde du joueur. Sans affichage.
import { ID_DARIUS, NIVEAUX, REGLES, niveauCarte, trouverLutteur, accepterQuete, feliciter, mystereVide, noterMystere, terminerQuete, type EtatMystere, type Hasard, type QueteMystere } from '../moteur';
import { gradeDe, nbExemplaires, ouvrirBooster, type Booster, type Collection } from './collection';
import { carteDarius, histoireFinie, legendaireOfferte } from './histoire';

export const mystereDe = (c: Collection): EtatMystere => (c.mystere ??= mystereVide());

// Mon équipe a-t-elle un lutteur de la rareté demandée (épique) ou plus ? La rareté est celle de la carte aujourd'hui
// (une carte montée par la fusion compte).
export function equipeAvecEpique(c: Collection): boolean {
  const min = NIVEAUX.indexOf(REGLES.mystere.rareteMin);
  return !!c.equipe?.lutteurs.some((id) => {
    try { return NIVEAUX.indexOf(niveauCarte(trouverLutteur(id), gradeDe(c, id))) >= min; } catch { return false; }
  });
}

// `n` quêtes d'histoire viennent d'être réussies : elles comptent si Mon équipe a un lutteur épique ou plus.
export function noterMystereHistoire(c: Collection, n: number): boolean {
  return equipeAvecEpique(c) && noterMystere(mystereDe(c), 'histoireEpique', n);
}
// Histoire finie : un palier de saison sportive franchi compte comme une quête d'histoire.
export const noterMystereSaison = (c: Collection) => histoireFinie(c) && noterMystereHistoire(c, 1);

// Darius félicite : le booster est tiré tout de suite (ses cartes entrent dans la collection).
export function recevoirFelicitation(c: Collection, hasard: Hasard, perso: string): Booster[] | null {
  if (!feliciter(mystereDe(c), c.histoire.etape, perso)) return null;
  return [ouvrirBooster(c, hasard, REGLES.mystere.boosterFelicitation)];
}

export const accepterQueteMystere = (c: Collection, perso: string) => accepterQuete(mystereDe(c), perso);

// La carte mystère du personnage. Darius : sa carte ; si le joueur l'a déjà (un seul exemplaire possible), une
// carte légendaire à la place.
function carteMystere(c: Collection, q: QueteMystere, hasard: Hasard): Booster {
  if (q.perso === 'club-darius' && nbExemplaires(c, ID_DARIUS) === 0) return carteDarius(c, hasard);
  return legendaireOfferte(c, hasard);
}

// Quête réussie, le joueur revient voir le personnage : booster et carte mystère.
export function recevoirRecompenseMystere(c: Collection, hasard: Hasard, perso: string): { quete: QueteMystere; boosters: Booster[] } | null {
  const q = terminerQuete(mystereDe(c), perso);
  if (!q) return null;
  return { quete: q, boosters: [ouvrirBooster(c, hasard, REGLES.mystere.boosterQuete), carteMystere(c, q, hasard)] };
}
