// Le Mercato saisonnier (Corentin, 08/12/2026). Règles sans affichage.
// Le joueur donne un double d'une carte de la collection la plus récente (aujourd'hui : Noël) et choisit une carte de
// la collection Classique. Il garde toujours au moins un exemplaire de la carte donnée. La carte Classique arrive au
// niveau du double donné (Légendaire ou Champion du Monde) : nouvelle, elle arrive à ce niveau ; possédée à un niveau
// plus bas, elle monte à ce niveau ; possédée à ce niveau ou plus haut, le joueur reçoit un exemplaire en plus.
// Un échange par jour (REGLES.mercato.parJour). Les cartes Classique cachées ne sont pas proposées.
import { CARTES_CLASSIQUE, CARTES_NOEL, NIVEAUX, REGLES, SERIE_CLASSIQUE, gradeMaxDe } from './config';
import type { DefLutteur } from './types';

/** Échanges faits aujourd'hui. */
export interface EtatMercato { jour: string; faits: number }
export interface ReglesMercato { parJour: number }
/** Ce que le Mercato lit et change dans la sauvegarde. */
export interface CartesMercato { exemplaires: Record<string, number>; grades: Record<string, number> }

/** Les cartes qu'on peut donner : la collection la plus récente. */
export const CARTES_MERCATO_DONNEES: readonly DefLutteur[] = CARTES_NOEL;
/** Les cartes qu'on peut choisir : la collection Classique ouverte aux joueurs. */
export const CARTES_MERCATO_CHOIX: readonly DefLutteur[] =
  CARTES_CLASSIQUE.filter((l) => !SERIE_CLASSIQUE.find((x) => x.id === l.id)?.cachee);

export function lireMercato(x: unknown): EtatMercato {
  const b = x as { jour?: unknown; faits?: unknown } | null;
  if (!b || typeof b.jour !== 'string' || typeof b.faits !== 'number' || !Number.isFinite(b.faits)) return { jour: '', faits: 0 };
  return { jour: b.jour, faits: Math.max(0, Math.floor(b.faits)) };
}

/** Échanges encore possibles ce jour-là. */
export const echangesRestants = (e: EtatMercato | undefined, jour: string, R: ReglesMercato = REGLES.mercato): number =>
  Math.max(0, R.parJour - (e && e.jour === jour ? e.faits : 0));

/** Les cartes de la collection récente que le joueur a en double (au moins 2 exemplaires). */
export const doublesMercato = (c: CartesMercato, donnees: readonly DefLutteur[] = CARTES_MERCATO_DONNEES): DefLutteur[] =>
  donnees.filter((l) => (c.exemplaires[l.id] ?? 0) >= 2);

/** Le grade d'une carte quand elle est au niveau (rareté) d'une autre, borné à ce qu'elle peut atteindre. */
export function gradeAuNiveau(carte: DefLutteur, niveau: DefLutteur['rarete']): number {
  const g = NIVEAUX.indexOf(niveau) - NIVEAUX.indexOf(carte.rarete) + 1;
  return Math.max(1, Math.min(gradeMaxDe(carte), g));
}

/** Ce que le joueur recevrait en donnant `donne` contre `recoit` : carte nouvelle, carte qui monte, ou un exemplaire. */
export function apercuMercato(c: CartesMercato, donne: DefLutteur, recoit: DefLutteur): { effet: 'nouvelle' | 'monte' | 'exemplaire'; niveau: DefLutteur['rarete'] } {
  const cible = gradeAuNiveau(recoit, donne.rarete);
  const niveau = NIVEAUX[NIVEAUX.indexOf(recoit.rarete) + cible - 1];
  if ((c.exemplaires[recoit.id] ?? 0) <= 0) return { effet: 'nouvelle', niveau };
  return { effet: Math.min(gradeMaxDe(recoit), c.grades[recoit.id] ?? 1) < cible ? 'monte' : 'exemplaire', niveau };
}

export type ResultatMercato =
  | { erreur: string }
  | { erreur?: undefined; cartes: CartesMercato; etat: EtatMercato; effet: 'nouvelle' | 'monte' | 'exemplaire'; niveau: DefLutteur['rarete'] };

/** Fait l'échange, sans toucher à ce qu'on lui donne. `effet` dit ce que le joueur a reçu. */
export function echangerMercato(c: CartesMercato, e: EtatMercato | undefined, jour: string, donne: string, recoit: string,
  R: ReglesMercato = REGLES.mercato, donnees: readonly DefLutteur[] = CARTES_MERCATO_DONNEES, choix: readonly DefLutteur[] = CARTES_MERCATO_CHOIX): ResultatMercato {
  const d = donnees.find((l) => l.id === donne);
  const r = choix.find((l) => l.id === recoit);
  if (!d) return { erreur: 'Cette carte ne s’échange pas au Mercato.' };
  if (!r) return { erreur: 'Cette carte n’est pas proposée au Mercato.' };
  if (echangesRestants(e, jour, R) <= 0) return { erreur: 'Tu as déjà fait ton échange du jour. Reviens demain !' };
  if ((c.exemplaires[donne] ?? 0) < 2) return { erreur: 'Il te faut un double de cette carte.' };
  const exemplaires = { ...c.exemplaires, [donne]: c.exemplaires[donne] - 1 };
  const grades = { ...c.grades };
  const { effet, niveau } = apercuMercato(c, d, r);
  if (effet === 'exemplaire') exemplaires[recoit] = (exemplaires[recoit] ?? 0) + 1;
  else { exemplaires[recoit] = Math.max(1, exemplaires[recoit] ?? 0); grades[recoit] = gradeAuNiveau(r, d.rarete); }
  return { cartes: { exemplaires, grades }, etat: { jour, faits: (e && e.jour === jour ? e.faits : 0) + 1 }, effet, niveau };
}
