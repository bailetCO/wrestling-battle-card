// Le glossaire des prises du combat de cartes (onglet « Prises » de l'écran Réglages, Corentin, 19/12/2026 ; maquette :
// https://claude.ai/artifact/QGzgYVN2vYtoT5bwq2qXD5, section 4). Règles seulement, aucun affichage (l'écran :
// src/page/ecrans/reglages.ts). Tout se lit dans la configuration : ACTIONS (familles, coûts, points), BAT (qui bat qui),
// ACTIONS_POUR_TOUS ; les cas particuliers du duel (src/moteur/combat.ts, fonction duel) sont rappelés ici.
import { ACTIONS, ACTIONS_POUR_TOUS, BAT } from './config';
import type { Famille, IdAction } from './types';

/** L'ordre des familles dans le glossaire. */
export const FAMILLES: readonly Famille[] = ['attaque', 'defense', 'contre', 'feinte'];

/** Un groupe du glossaire : une famille, ou « hors famille » (la Fuite stratégique, qui ne se mesure à rien). */
export type GroupeGlossaire = Famille | 'hors';

/** Les actions jouées sans famille : elles évitent tout, sans gagner ni perdre le duel (combat.ts, `sansFamille`). */
export const SANS_FAMILLE: readonly IdAction[] = ['fuite'];

/** Les familles que bat une famille : BAT, plus le contre qui prend l'attaque (et renvoie ses points). */
export function famillesBattues(f: Famille): Famille[] {
  const liste = [...BAT[f]];
  if (f === 'contre' && !liste.includes('attaque')) liste.push('attaque');
  return FAMILLES.filter((x) => liste.includes(x));
}

/** Les familles qui battent une famille (l'inverse de `famillesBattues`). */
export function famillesGagnantes(f: Famille): Famille[] {
  return FAMILLES.filter((g) => famillesBattues(g).includes(f));
}

// Les duels gagnés à l'intérieur d'une même famille, quelle que soit l'endurance : le Matraquage l'emporte toujours sur le
// Tricotage (combat.ts, fonction duel, 09/12/2026).
const GAGNE_AUSSI: Partial<Record<IdAction, IdAction[]>> = { matraquage: ['tricotage'] };

/** Une entrée du glossaire : ce que la fiche d'une action montre. */
export interface EntreeGlossaire {
  id: IdAction;
  nom: string;
  groupe: GroupeGlossaire;
  cout: number;
  points: number;
  /** Jouable par tous les lutteurs, en plus des 4 actions de leur carte. */
  pourTous: boolean;
  /** Les familles qu'elle bat, et celles qui la battent (vides : hors famille). */
  bat: Famille[];
  battuePar: Famille[];
  /** Les actions de sa famille qu'elle bat toujours, et celles de sa famille qui la battent toujours. */
  batAussi: IdAction[];
  battueAussiPar: IdAction[];
}

/** La fiche d'une action. */
export function entreeGlossaire(id: IdAction): EntreeGlossaire {
  const a = ACTIONS[id];
  const hors = SANS_FAMILLE.includes(id);
  return {
    id, nom: a.nom, groupe: hors ? 'hors' : a.famille, cout: a.cout, points: a.points,
    pourTous: ACTIONS_POUR_TOUS.includes(id),
    bat: hors ? [] : famillesBattues(a.famille),
    battuePar: hors ? [] : famillesGagnantes(a.famille),
    batAussi: [...(GAGNE_AUSSI[id] ?? [])],
    battueAussiPar: (Object.keys(GAGNE_AUSSI) as IdAction[]).filter((x) => GAGNE_AUSSI[x]!.includes(id)),
  };
}

/** Le glossaire entier, rangé par groupe (attaque, défense, contre, feinte, puis hors famille), et dans chaque groupe par
 * coût croissant, puis par nom. Les groupes vides sont retirés. */
export function glossaireCartes(): { groupe: GroupeGlossaire; actions: EntreeGlossaire[] }[] {
  const toutes = (Object.keys(ACTIONS) as IdAction[]).map(entreeGlossaire);
  return ([...FAMILLES, 'hors'] as GroupeGlossaire[])
    .map((groupe) => ({ groupe, actions: toutes.filter((e) => e.groupe === groupe).sort((x, y) => x.cout - y.cout || x.nom.localeCompare(y.nom, 'fr')) }))
    .filter((g) => g.actions.length > 0);
}

/** Un tutoriel court tel que le glossaire le voit : son identifiant, les actions qu'il fait jouer, et s'il peut s'ouvrir. */
export interface TutoPourGlossaire { id: string; actions: readonly IdAction[]; ouvert: boolean }

/**
 * Le tutoriel court qui parle d'une action (bouton « Essayer ») : le premier tutoriel ouvert, dans l'ordre donné, qui la
 * fait jouer. `null` : aucun (l'écran lance alors un combat d'Entraînement au niveau Facile).
 */
export function tutoPourAction(id: IdAction, tutos: readonly TutoPourGlossaire[]): string | null {
  return tutos.find((t) => t.ouvert && t.actions.includes(id))?.id ?? null;
}
