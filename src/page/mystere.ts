// Cadeaux des personnages et quêtes mystère (Corentin, 08/12/2026) : le lien entre les règles
// (src/moteur/quete-mystere.ts) et la sauvegarde du joueur. Sans affichage.
import { recevoirBunker } from '../moteur/corentin';
import {
  ID_DARIUS, NIVEAUX, REGLES, accepterQuete, donnerCadeau, feliciter, fixerMystere, mystereVide, niveauCarte, noterMystere, noterMystereJour,
  queteEnCours, terminerQuete, trouverLutteur, verifierEvenement, type EtatMystere, type Hasard, type QueteMystere,
} from '../moteur';
import { gradeDe, nbEtoiles, nbExemplaires, ouvrirBooster, type Booster, type Collection } from './collection';
import { carteDarius, histoireFinie, legendaireOfferte } from './histoire';
import { gagnerXp } from './mon-lutteur';

export const mystereDe = (c: Collection): EtatMystere => (c.mystere ??= mystereVide());

const niveauDe = (c: Collection, id: string): number => {
  try { return NIVEAUX.indexOf(niveauCarte(trouverLutteur(id), gradeDe(c, id))); } catch { return -1; }
};

// Mon équipe a-t-elle un lutteur de la rareté demandée (épique) ou plus ? La rareté est celle de la carte aujourd'hui
// (une carte montée par la fusion compte).
export function equipeAvecEpique(c: Collection): boolean {
  const min = NIVEAUX.indexOf(REGLES.mystere.rareteMin);
  return !!c.equipe?.lutteurs.some((id) => niveauDe(c, id) >= min);
}

// `n` quêtes d'histoire viennent d'être réussies : elles comptent si Mon équipe a un lutteur épique ou plus.
export function noterMystereHistoire(c: Collection, n: number): boolean {
  return equipeAvecEpique(c) && noterMystere(mystereDe(c), 'histoireEpique', n);
}
// Un palier de saison sportive franchi : il compte pour la quête du gardien et, histoire finie, comme une quête
// d'histoire pour celle de Darius.
export function noterMystereSaison(c: Collection): boolean {
  const a = noterMystere(mystereDe(c), 'palierSaison');
  const b = histoireFinie(c) && noterMystereHistoire(c, 1);
  return a || b;
}
// Le Défi du jour vient d'être réussi (quête du facteur : plusieurs jours d'affilée).
export const noterMystereDefi = (c: Collection, jour: string) => noterMystereJour(mystereDe(c), 'defiJourSuite', jour);

// Cartes possédées au niveau Champion du Monde avec au moins `etoilesMin` étoiles (quête du forgeron).
export function championsEtoiles(c: Collection): number {
  const champion = NIVEAUX.indexOf('champion');
  return Object.keys(c.exemplaires).filter((id) => nbExemplaires(c, id) > 0 && niveauDe(c, id) >= champion && nbEtoiles(c, id) >= REGLES.mystere.etoilesMin).length;
}
// Quêtes réussies dans un événement (Noël : quêtes de la série et quêtes à jetons ; Nemea : quêtes des cartes).
export function quetesEvenementFaites(c: Collection, evenement: string | undefined): number {
  if (evenement === 'noel') return c.noel.faites.length + (c.noel.jetonsFaites?.length ?? 0);
  if (evenement === 'nemea') return c.marques.faites.length;
  return 0;
}

// Met à jour les quêtes mesurées sur l'état du joueur, et abandonne une quête d'événement dont l'événement est
// fini. Renvoie true si quelque chose a changé (à sauvegarder).
export function majMystere(c: Collection, evenements: readonly string[]): boolean {
  const m = mystereDe(c);
  let change = verifierEvenement(m, evenements);
  const q = queteEnCours(m);
  if (q?.compte === 'championsEtoiles') change = fixerMystere(m, 'championsEtoiles', championsEtoiles(c)) || change;
  if (q?.compte === 'quetesEvenement') change = fixerMystere(m, 'quetesEvenement', quetesEvenementFaites(c, m.enCours?.evenement)) || change;
  return change;
}

// Darius félicite : le booster est tiré tout de suite (ses cartes entrent dans la collection).
export function recevoirFelicitation(c: Collection, hasard: Hasard, perso: string): Booster[] | null {
  if (!feliciter(mystereDe(c), c.histoire.etape, perso)) return null;
  return [ouvrirBooster(c, hasard, REGLES.mystere.boosterFelicitation)];
}

// Cadeau de première rencontre d'un personnage.
export function recevoirCadeau(c: Collection, hasard: Hasard, perso: string, evenements: readonly string[]): Booster[] | null {
  if (!donnerCadeau(mystereDe(c), perso, evenements)) return null;
  return [ouvrirBooster(c, hasard, REGLES.mystere.boosterCadeau)];
}

export function accepterQueteMystere(c: Collection, perso: string, evenements: readonly string[] = []): QueteMystere | null {
  const q = accepterQuete(mystereDe(c), perso, evenements, quetesEvenementFaites(c, evenements[0]));
  if (q) majMystere(c, evenements); // une quête mesurée sur l'état du joueur part de ce qu'il a déjà
  return q;
}

// La carte mystère du personnage. Darius : sa carte ; les autres : la carte du créateur qui les incarne
// (`REGLES.mystere.cartes`). Si le joueur l'a déjà : une carte légendaire.
function carteMystere(c: Collection, q: QueteMystere, hasard: Hasard): Booster {
  if (q.perso === 'club-darius' && nbExemplaires(c, ID_DARIUS) === 0) return carteDarius(c, hasard);
  const id = REGLES.mystere.cartes[q.perso];
  if (id && nbExemplaires(c, id) === 0) { c.exemplaires[id] = 1; return { type: 'recompense', cartes: [id], nouvelles: [id] }; }
  return legendaireOfferte(c, hasard);
}

// Quête réussie, le joueur vient chercher sa récompense (chez le personnage, ou à l'endroit prévu) : booster et
// carte mystère.
export function recevoirRecompenseMystere(c: Collection, hasard: Hasard, element: string): { quete: QueteMystere; boosters: Booster[] } | null {
  const q = terminerQuete(mystereDe(c), element);
  if (!q) return null;
  gagnerXp(c, 'quetePersonnage'); // Mon lutteur (monde ouvert) : la quête d'un personnage lui donne de l'expérience
  return { quete: q, boosters: [ouvrirBooster(c, hasard, REGLES.mystere.boosterQuete), carteMystere(c, q, hasard)] };
}

// Le bunker caché (src/moteur/corentin.ts) : Coco remet ses récompenses, une seule fois. La carte créateur si le
// joueur ne l'a pas encore, sinon une carte légendaire (comme pour une carte mystère).
export function recevoirRecompenseBunker(c: Collection, hasard: Hasard): Booster[] | null {
  const e = recevoirBunker(c.corentin, c.histoire.etape);
  if (!e) return null;
  c.corentin = e;
  const B = REGLES.corentin.bunker, boosters: Booster[] = [];
  for (let i = 0; i < B.boosters; i++) boosters.push(ouvrirBooster(c, hasard, B.typeBooster));
  if (nbExemplaires(c, B.carte) === 0) { c.exemplaires[B.carte] = 1; boosters.push({ type: 'recompense', cartes: [B.carte], nouvelles: [B.carte] }); }
  else boosters.push(legendaireOfferte(c, hasard));
  return boosters;
}
