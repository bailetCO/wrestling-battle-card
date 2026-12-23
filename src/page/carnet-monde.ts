// La collection dans le monde ouvert (Corentin, 10/12/2026) : ce qui relie les règles (src/moteur/carnet.ts,
// album.ts, avis-recherche.ts, club-vivant.ts) à la sauvegarde du joueur. Aucun affichage ici (testé : tests/carnet-monde.test.ts).
import {
  REGLES, avisPresent, dansLeCarnet, fantomesDeLaSemaine, finAvis, gainVictoire, gardienDe, lundiDe, lutteursAuClub, noterCombatCarnet, noterDiscussionCarnet,
  noterPerso, noterTrouvaille, persosDeLAlbum, rangClubVivant, recompenseAlbum, trouverAvis, trouverLutteur, type FicheCarnet, type SourceCombat,
} from '../moteur';
import { nbExemplaires, niveauClub, ouvrirBooster, possede, type Collection, type TypeBooster } from './collection';
import { equipeDe } from './mon-equipe';

const PERSOS_ALBUM = persosDeLAlbum();

/** Les lutteurs présents dans la Maison du club : l'équipe, puis l'effectif du Club (s'il est ouvert). */
export function lutteursDuClubVivant(c: Collection): { carte: string; equipe: boolean }[] {
  return lutteursAuClub(equipeDe(c), niveauClub(c) > 0 ? c.club.filter((id) => possede(c, id)) : []);
}

/** Le lutteur que joue un personnage du monde, et où : un gardien de pont, Malik, un fantôme de l'Île des Lutteurs, le
 * lutteur de l'avis de recherche, un lutteur du joueur dans son Club. Rien pour les autres personnages. */
export function lutteurDuPerso(c: Collection, perso: string, jour: string): { carte: string; ou: string } | null {
  const g = gardienDe(perso);
  if (g) return { carte: g.gardien.carte, ou: g.pont };
  if (perso === REGLES.malik.perso) return { carte: REGLES.malik.carte, ou: 'malik' };
  const rangIle = (REGLES.ileLutteurs.persos as readonly string[]).indexOf(perso);
  if (rangIle >= 0) { const f = fantomesDeLaSemaine(lundiDe(jour))[rangIle]; return f ? { carte: f.carte, ou: 'lutteurs' } : null; }
  if (c.avis && avisPresent(c.avis) === perso) return { carte: c.avis.carte, ou: 'avis' };
  const rangClub = rangClubVivant(perso);
  if (rangClub >= 0) { const l = lutteursDuClubVivant(c)[rangClub]; return l ? { carte: l.carte, ou: 'club' } : null; }
  return null;
}

/** Le joueur parle à un personnage du monde : le Carnet note la discussion avec le lutteur (s'il en joue un), l'Album
 * note le personnage (s'il le suit), et le lutteur de l'avis de recherche est « trouvé ». Rend vrai si la sauvegarde a changé. */
export function noterParole(c: Collection, perso: string, jour: string): boolean {
  let change = false;
  const l = lutteurDuPerso(c, perso, jour);
  if (l && dansLeCarnet(l.carte)) { c.carnet = noterDiscussionCarnet(c.carnet, l.carte, l.ou); change = true; }
  if (PERSOS_ALBUM.has(perso) && !c.carnet?.persos.includes(perso)) { c.carnet = noterPerso(c.carnet, perso); change = true; }
  if (c.avis && avisPresent(c.avis) === perso && !c.avis.trouve) { c.avis = trouverAvis(c.avis); change = true; }
  return change;
}

/** Un objet caché est ramassé : l'Album le garde en mémoire. */
export function noterObjetTrouve(c: Collection, objet: string): void { c.carnet = noterTrouvaille(c.carnet, objet); }

export interface GainCarnet { carte: string | null; fragments: { nation: string; n: number; total: number } | null; battus: number;
  /** Une carte hors du Carnet (les champions de New York) : le nombre d'exemplaires après le gain ; absent : une carte du Carnet. */
  exemplaires?: number }
/**
 * La carte d'un champion de New York (série « NY », hors du Carnet) : l'Épique dans son arène, la Légendaire à son étage de la tour.
 * Un exemplaire de plus ; rend le gain à montrer au retour dans le monde (23/12/2026 : la carte arrivait sans être montrée).
 */
export function gagnerCarteChampion(c: Collection, carte: string): GainCarnet {
  c.exemplaires[carte] = nbExemplaires(c, carte) + 1;
  return { carte, fragments: null, battus: 0, exemplaires: nbExemplaires(c, carte) };
}
/**
 * Un combat contre un lutteur du monde est fini. Le Carnet le note ; une première victoire peut donner sa carte (un
 * exemplaire de plus) ou des fragments (Légendaire). Rend ce qui est gagné, ou null si rien.
 */
export function noterCombatMonde(c: Collection, carte: string, gagne: boolean, source: SourceCombat, ou: string): GainCarnet | null {
  if (!dansLeCarnet(carte)) return null;
  c.carnet = noterCombatCarnet(c.carnet, carte, gagne, ou);
  if (!gagne) return null;
  const g = gainVictoire(c.carnet, carte, source, possede(c, carte));
  c.carnet = g.etat;
  return donner(c, g.carte, g.fragments);
}
function donner(c: Collection, carte: string | null, fragments: { nation: string; n: number } | null): GainCarnet | null {
  if (!carte && !fragments) return null;
  if (carte) c.exemplaires[carte] = nbExemplaires(c, carte) + 1;
  if (fragments) c.fragments[fragments.nation] = (c.fragments[fragments.nation] ?? 0) + fragments.n;
  const battus = Object.values<FicheCarnet>(c.carnet?.fiches ?? {}).filter((f) => f.v > 0).length;
  return { carte, fragments: fragments ? { ...fragments, total: c.fragments[fragments.nation] } : null, battus };
}

/** Fin du combat contre le lutteur de l'avis de recherche : le Carnet note le combat, l'avis donne ses pièces et sa récompense. */
export function finCombatAvis(c: Collection, jour: string, gagne: boolean): { pieces: number; gain: GainCarnet | null; carte: string } | null {
  const avant = c.avis;
  if (!avant) return null;
  const r = finAvis(avant, jour, gagne);
  if (r.etat === avant) return null; // combat refusé (déjà joué aujourd'hui, ou déjà battu)
  c.avis = r.etat;
  c.dollars += r.pieces;
  c.carnet = noterCombatCarnet(c.carnet, avant.carte, gagne, 'avis');
  return { pieces: r.pieces, gain: donner(c, r.carte, r.fragments), carte: avant.carte };
}

/** La phrase d'un gain, pour l'écran de fin de combat. */
export function texteGain(g: GainCarnet, carte: string): string {
  const T = REGLES.carnet.textes, nom = trouverLutteur(carte).nom;
  if (g.carte) return `Carte gagnée : ${T.gagneCarte.replace('{nom}', nom)}`;
  if (g.fragments) return T.gagneFragments.replace('{n}', String(g.fragments.n)).replace('{nom}', nom).replace('{a}', String(g.fragments.total)).replace('{total}', String(REGLES.collection.fragmentsPourLegendaire));
  return '';
}

/** Le joueur prend le booster d'une page complète de l'Album : il part au coffre des récompenses (une fois par page). */
export function prendreRecompenseAlbum(c: Collection, lieu: string, hasard: () => number): boolean {
  const r = recompenseAlbum(lieu, c.carnet, objetsDejaLa(c));
  if (!r) return false;
  c.carnet = r.etat;
  c.aOuvrir.push({ titre: 'Album de l’archipel : une page complète', source: 'quetes', boosters: [ouvrirBooster(c, hasard, r.booster as TypeBooster)] });
  return true;
}
/** Les objets cachés que le joueur a déjà sur lui ou chez lui (ils comptent comme trouvés dans l'Album). */
export const objetsDejaLa = (c: Collection): string[] => [...(c.objetsCollection?.sac ?? []), ...Object.keys(c.objetsCollection?.coffre ?? {}).filter((id) => (c.objetsCollection?.coffre[id] ?? 0) > 0)];
