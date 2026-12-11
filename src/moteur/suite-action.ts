// Ce qui suit l'action de lutte du joueur dans le monde (Corentin, 10/12/2026). Règles sans affichage.
// « L'action se déclenche, l'autre personne se relève et lance une phrase juste avant de lancer le combat (il est
// possible d'attaquer les PNJ qui ne lancent pas de combat : dans ce cas ils réagissent drôlement et font semblant
// de vouloir lutter). »
//
//   - Qui propose un combat : `genreCombat` (Malik, les gardiens des ponts, le Rival, Toto, le Coureur, les fantômes de
//     l'Île des Lutteurs, le lutteur de l'avis de recherche).
//   - À quelles conditions : `refusCombat` reprend les conditions de chaque combat, telles que sa fenêtre les applique
//     (journée de Malik finie, gardien déjà battu, pas le jour du fantôme…). Aucune récompense, aucun compteur n'est
//     touché ici : le combat se lance ensuite par le chemin habituel (src/page/ecrans/combat.ts), qui les tient.
//   - Ce qu'il fait et ce qu'il dit : `suiteAction`. Sa phrase est dite pendant qu'il se relève (src/moteur/releve.ts) ;
//     le combat se lance une fois qu'il est debout (`attentePhrase`), tout de suite et sans fenêtre de choix
//     (`departDirect`, pour tous les combattants depuis le 11/12/2026).
// Chiffres et textes : REGLES.monde.action (`suite`, `combats`, `semblant`). Les angles de la garde pour rire sont côté
// affichage (src/monde/poses-semblant.ts) ; ici, seulement son déroulé (`instantSemblant`).
import { REGLES } from './config';
import { avisPresent, estAvis, refusAvisRecherche, type EtatAvis } from './avis-recherche';
import { coureurPresent, defiCoureur, estCoureur, type EtatCoureur } from './coureur';
import { refusIle, type EtatIleLutteurs } from './ile-lutteurs';
import { restantsMalik, type EtatMalik } from './malik';
import { modelePrevu } from './modeles-monde';
import { gardienBattu, gardienDe, gardienSuivant, type EtatPonts } from './ponts';
import { estRival, rivalPresent, type EtatRival } from './rival';
import { estToto, totoDefie, totoPresent, type EtatToto } from './toto';

const A = REGLES.monde.action, C = A.combats, F = A.semblant;

/** Les sortes de combat qu'un personnage du monde propose. */
export type GenreCombat = 'malik' | 'gardien' | 'rival' | 'toto' | 'coureur' | 'ile' | 'avis';
/** Ce qu'il faut savoir de la partie pour décider (des morceaux de la sauvegarde, et le jour). */
export interface EtatSuite { jour: string; malik?: EtatMalik; ponts?: EtatPonts; rivalMonde?: EtatRival; toto?: EtatToto; coureur?: EtatCoureur; ileLutteurs?: EtatIleLutteurs; avis?: EtatAvis }
/** La suite de l'action. « combat » : il dit `phrase`, puis son combat se lance. « semblant » : il fait semblant de
 *  vouloir lutter (`pose` : il prend la garde ; faux : il est lassé) ; `raison` : pourquoi son combat ne se lance pas. */
export type Suite = { suite: 'combat'; genre: GenreCombat; phrase: string } | { suite: 'semblant'; phrase: string; pose: boolean; raison: string | null };

/** La sorte de combat que ce personnage propose ; null : il n'en propose jamais. */
export function genreCombat(pnj: string): GenreCombat | null {
  if (pnj === REGLES.malik.perso) return 'malik';
  if (gardienDe(pnj)) return 'gardien';
  if (estRival(pnj)) return 'rival';
  if (estToto(pnj)) return 'toto';
  if (estCoureur(pnj)) return 'coureur';
  if ((REGLES.ileLutteurs.persos as readonly string[]).includes(pnj)) return 'ile';
  if (estAvis(pnj)) return 'avis';
  return null;
}

/**
 * Pourquoi son combat ne peut pas se lancer maintenant ; null : il est disponible (ou il n'en propose pas).
 * Les mêmes conditions que sa fenêtre : Malik a fini sa journée (`fini`) ; le gardien est déjà battu (`battu`) ou un
 * autre garde le pont avant lui (`pasSonTour`) ; le Rival, le Coureur, le lutteur recherché ne sont pas là (`absent`) ;
 * Toto ne défie qu'à sa troisième rencontre (`pasEncore`) ; un fantôme de l'Île des Lutteurs : sa raison du jour.
 */
export function refusCombat(pnj: string, e: EtatSuite): string | null {
  switch (genreCombat(pnj)) {
    case 'malik': return restantsMalik(e.malik, e.jour) > 0 ? null : 'fini';
    case 'gardien': {
      const g = gardienDe(pnj)!;
      if (gardienBattu(e.ponts, pnj)) return 'battu';
      return gardienSuivant(e.ponts, g.pont)?.perso === pnj ? null : 'pasSonTour';
    }
    case 'rival': return rivalPresent(e.rivalMonde) === pnj ? null : 'absent';
    case 'toto': return totoPresent(e.toto) !== pnj ? 'absent' : totoDefie(e.toto) ? null : 'pasEncore';
    case 'coureur': return coureurPresent(e.coureur) === pnj && defiCoureur(e.coureur) ? null : 'absent';
    case 'ile': return refusIle(e.ileLutteurs, e.jour, (REGLES.ileLutteurs.persos as readonly string[]).indexOf(pnj));
    case 'avis': return avisPresent(e.avis) !== pnj ? 'absent' : refusAvisRecherche(e.avis, e.jour);
    default: return null;
  }
}

const tourne = (phrases: readonly string[], fois: number): string => phrases[Math.max(0, Math.floor(fois)) % phrases.length];

/** La phrase qu'il dit juste avant son combat : la sienne, sinon celle de sa sorte de combat (elles tournent). */
export function phraseCombat(pnj: string, genre: GenreCombat, fois = 0): string {
  return tourne(C.phrases[pnj] ?? C.genres[genre].phrases, fois);
}

/** La phrase qui dit pourquoi il ne combat pas. */
export const phraseRefus = (genre: GenreCombat, raison: string): string => C.genres[genre].refus[raison] ?? C.refusDefaut;

/** Les phrases de garde pour rire d'un personnage : celles de sa personne (son modèle), sinon les phrases communes. */
export const phrasesSemblant = (pnj: string): readonly string[] => {
  const modele = modelePrevu(pnj) ?? '';
  return F.phrases[REGLES.monde.modeles.memePersonne[modele] ?? modele] ?? F.defaut;
};

/**
 * Il fait semblant de vouloir lutter. `fois` : combien de fois il a déjà subi l'action depuis que le joueur est dans
 * ce lieu. D'abord ses phrases à lui, dans l'ordre (`propres` : à leur place, la phrase qui dit pourquoi il ne combat
 * pas) ; puis `encore` fois « encore toi ? » ; ensuite il est lassé : une phrase courte, sans la pose.
 */
export function reactionSemblant(pnj: string, fois = 0, propres: readonly string[] = phrasesSemblant(pnj)): { phrase: string; pose: boolean } {
  const n = Math.max(0, Math.floor(fois));
  if (n < propres.length) return { phrase: propres[n], pose: true };
  if (n < propres.length + F.encore) return { phrase: tourne(F.encoreToi, n - propres.length), pose: true };
  return { phrase: tourne(F.lasse, n - propres.length - F.encore), pose: false };
}

/**
 * Ce qui suit l'action sur ce personnage. Il propose un combat et rien ne l'empêche : « combat ». Sinon il fait
 * semblant de vouloir lutter ; si c'est son combat qui n'est pas disponible, sa première phrase dit pourquoi.
 */
export function suiteAction(pnj: string, e: EtatSuite, fois = 0): Suite {
  const genre = genreCombat(pnj);
  if (!genre) return { suite: 'semblant', ...reactionSemblant(pnj, fois), raison: null };
  const raison = refusCombat(pnj, e);
  if (raison === null) return { suite: 'combat', genre, phrase: phraseCombat(pnj, genre, fois) };
  return { suite: 'semblant', ...reactionSemblant(pnj, fois, [phraseRefus(genre, raison)]), raison };
}

/** Le combat ne se lance que si le joueur est resté près du personnage (`distance` en mètres) : il ne le poursuit pas. */
export const combatLance = (distance: number): boolean => distance <= A.suite.portee;

/**
 * Sa fenêtre est ouverte, avec ces choix (leurs actions, dans l'ordre). Un seul choix, et c'est un combat : on le
 * lance tout de suite (rend cette action). Plusieurs choix (« Commencer avec mon lutteur » / « Faire intervenir mon
 * équipe »), ou autre chose à dire d'abord (un cadeau, une quête) : null, le joueur choisit dans la fenêtre.
 */
export const choixDirect = (actions: readonly (string | null | undefined)[]): string | null =>
  actions.length === 1 && actions[0] && A.suite.choixDirects.includes(actions[0]) ? actions[0] : null;

/**
 * Le combat qui part tout de suite, sans la fenêtre de choix « mon lutteur / mon équipe » ni bouton « Commencer »
 * (Corentin, 11/12/2026 : l'action de lutte sur Malik ou sur tout combattant lance son combat, comme si le joueur avait
 * touché « Commencer le combat » ; avant : Malik seulement, et seulement avec un lutteur créé). `actions` : les choix
 * de sa fenêtre. Rend l'action à lancer (le combat avec le lutteur par défaut du joueur) ; null : la fenêtre reste
 * (le personnage a autre chose à dire d'abord, un cadeau, une quête : ce combat n'est pas dans ses choix).
 */
export const departDirect = (actions: readonly (string | null | undefined)[]): string | null =>
  actions.find((a) => !!a && A.suite.avecMonLutteur.includes(a)) ?? null;

/** Le temps qu'il reste à laisser sa phrase à l'écran avant de lancer son combat (ms) : elle a été dite il y a `depuis` ms. */
export const attentePhrase = (depuis: number): number => Math.max(0, A.suite.phraseMs - Math.max(0, depuis));

/** Où en est la garde pour rire à l'instant `t` (secondes). `force` : 0 (au repos) à 1 (en garde) ; `saut` : la hauteur
 *  du sautillement (tailles) ; `fente` : la jambe et le poing avancés, de -1 (droite) à 1 (gauche) ; `fini` : il a repris sa place. */
export interface InstantSemblant { force: number; saut: number; fente: number; fini: boolean }
const doux = (k: number) => k * k * (3 - 2 * k);

/** La garde pour rire : il lève les bras (`entree`), sautille et change de jambe avant, puis baisse les bras (`sortie`). */
export function instantSemblant(t: number): InstantSemblant {
  if (!(t >= 0) || t >= F.duree) return { force: 0, saut: 0, fente: 0, fini: t >= F.duree };
  const force = doux(Math.min(1, t / F.entree, (F.duree - t) / F.sortie)), part = t / F.duree;
  return { force, saut: Math.abs(Math.sin(part * Math.PI * F.sauts)) * F.hauteur * force, fente: Math.sin(part * Math.PI * F.fentes) * force, fini: false };
}
/** La durée de la garde pour rire, en secondes. */
export const dureeSemblant = (): number => F.duree;
