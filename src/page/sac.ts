// Le sac à dos du monde ouvert (Corentin, 08/12/2026). Sans affichage.
// Dans le monde, le joueur porte son coach et son équipe. Il ne peut les échanger que contre les lutteurs de
// l'effectif de son Club : la carte qui sort du sac retourne au Club, à la place de celle qui entre. Tant que le Club
// n'est pas ouvert, il choisit librement dans sa Collection. Cette règle ne vaut que dans le monde : l'écran
// Collection reste libre (à revoir plus tard, décision de Corentin).
// Carte gagnée : s'il reste une place dans l'équipe, le monde propose de l'y ajouter ; sinon, s'il reste une place au
// Club, de l'y mettre ; sinon elle reste simplement dans la Collection.
import { niveauClub, placesClub, possede, recruter, type Collection } from './collection';
import { ajouterEquipe, assurerEquipe, coachDe, equipeDe, placesEquipe, utiliserCarte } from './mon-equipe';
import { ID_PERSONNAGE } from './personnage';

const possedees = (c: Collection): string[] => Object.keys(c.exemplaires).filter((id) => c.exemplaires[id] > 0);

/** Le contenu du sac : le coach, les lutteurs de l'équipe, et les places d'équipe encore vides. */
export function contenuSac(c: Collection): { coach: string | null; equipe: string[]; vides: number } {
  const equipe = equipeDe(c);
  return { coach: coachDe(c), equipe, vides: Math.max(0, placesEquipe(c) - equipe.length) };
}

/** Les cartes contre lesquelles on peut échanger : l'effectif du Club (ou toute la Collection, Club fermé), hors sac. */
export function reserveSac(c: Collection): string[] {
  const pris = new Set([...equipeDe(c), coachDe(c) ?? '']);
  const source = niveauClub(c) > 0 ? [...new Set(c.club)].filter((id) => possede(c, id)) : possedees(c).filter((id) => id !== ID_PERSONNAGE);
  return source.filter((id) => !pris.has(id));
}

/**
 * Échange dans le sac : `nouveau` (une carte de la réserve) prend la `place` touchée — l'id d'un lutteur de l'équipe,
 * 'coach', ou null pour une place vide. La carte sortie retourne au Club, à la place de celle qui entre.
 * Renvoie null si c'est fait, sinon la raison.
 */
export function echangerSac(c: Collection, place: string | 'coach' | null, nouveau: string): string | null {
  const clubOuvert = niveauClub(c) > 0;
  if (!reserveSac(c).includes(nouveau)) return clubOuvert ? 'Ce lutteur n’est pas dans l’effectif de ton Club.' : 'Tu ne possèdes pas cette carte.';
  const ancien = place === 'coach' ? coachDe(c) : place;
  // Le coach du moment est noté avant l'échange : sans ça, un coach « par défaut » changerait tout seul quand une
  // carte sort de l'équipe.
  const eq = assurerEquipe(c);
  eq.coach ??= coachDe(c);
  const refus = utiliserCarte(c, nouveau, place);
  if (refus) return refus;
  if (clubOuvert) {
    const club = [...c.club], i = club.indexOf(nouveau);
    if (i >= 0) {
      if (ancien && possede(c, ancien) && !club.includes(ancien)) club[i] = ancien; else club.splice(i, 1);
    }
    c.club = club;
  }
  return null;
}

/** Une carte gagnée depuis `connues` à proposer au Club : il est ouvert, il lui reste une place, elle n'y est pas. */
export function aProposerAuClub(c: Collection, connues: ReadonlySet<string>): string | null {
  if (niveauClub(c) === 0 || c.club.length >= placesClub(c)) return null;
  const pris = new Set([...c.club, ...equipeDe(c), coachDe(c) ?? '', ID_PERSONNAGE]);
  return possedees(c).find((id) => !connues.has(id) && !pris.has(id)) ?? null;
}

/**
 * Carte gagnée depuis `connues` : où la proposer. D'abord l'équipe, s'il lui reste une place ; sinon le Club, s'il
 * est ouvert et qu'il lui reste une place ; sinon rien (elle est dans la Collection).
 */
export function aProposer(c: Collection, connues: ReadonlySet<string>): { id: string; ou: 'equipe' | 'club' } | null {
  const equipe = equipeDe(c), pris = new Set([...equipe, coachDe(c) ?? '', ID_PERSONNAGE]);
  const nouvelle = possedees(c).find((id) => !connues.has(id) && !pris.has(id));
  if (!nouvelle) return null;
  if (equipe.length < placesEquipe(c)) return { id: nouvelle, ou: 'equipe' };
  const club = aProposerAuClub(c, connues);
  return club ? { id: club, ou: 'club' } : null;
}

/** Les cartes possédées à cet instant (pour repérer ensuite celles qui viennent d'être gagnées). */
export const cartesConnues = (c: Collection): Set<string> => new Set(possedees(c));

/**
 * Plusieurs cartes gagnées d'un coup (Corentin, 10/12/2026) : une seule fenêtre les résume. Chaque carte va, dans
 * l'ordre, dans l'équipe tant qu'il y reste une place, puis au Club tant qu'il y en reste, sinon elle reste dans la
 * Collection. Ne modifie rien : c'est le plan que la fenêtre montre.
 */
export function rangementNouvelles(c: Collection, connues: ReadonlySet<string>): { id: string; ou: 'equipe' | 'club' | 'collection' }[] {
  const equipe = equipeDe(c), pris = new Set([...c.club, ...equipe, coachDe(c) ?? '', ID_PERSONNAGE]);
  let placesE = Math.max(0, placesEquipe(c) - equipe.length);
  let placesC = niveauClub(c) === 0 ? 0 : Math.max(0, placesClub(c) - c.club.length);
  return possedees(c).filter((id) => !connues.has(id) && !pris.has(id)).map((id) => {
    if (placesE > 0) { placesE--; return { id, ou: 'equipe' as const }; }
    if (placesC > 0) { placesC--; return { id, ou: 'club' as const }; }
    return { id, ou: 'collection' as const };
  });
}

/** Applique le plan de `rangementNouvelles` d'un seul geste. Rend le nombre de cartes placées (équipe ou Club). */
export function rangerNouvelles(c: Collection, connues: ReadonlySet<string>): number {
  let n = 0;
  for (const p of rangementNouvelles(c, connues)) {
    if (p.ou === 'collection') continue;
    if (!(p.ou === 'equipe' ? ajouterEquipe(c, p.id) : recruter(c, p.id))) n++;
  }
  return n;
}
