// Prise en main d'un nouveau joueur (06/12/2026, Corentin : les 5 premières minutes doivent être fluides et rapides).
// Après le premier combat guidé par Darius, les REGLES.priseEnMain.combats combats suivants se jouent sans
// tutoriel, sans Vision de jeu ni fenêtre d'annonce, et la Carrière est mise en avant sur l'accueil. Ils comptent
// qu'ils soient gagnés ou perdus : personne ne reste bloqué. Ensuite, Darius conclut en une bulle et le jeu propose
// de l'installer ; les dialogues, découvertes et annonces reprennent leur cours.
// Les joueurs d'avant (priseEnMain à null) ne sont pas concernés.
// Son premier jour (06/12/2026, Corentin) : une seule fenêtre par retour à l'accueil (la Communauté comprise),
// pas de « Bon retour, tu n'es pas connecté » à chaque ouverture ; on lui propose une fois de créer un compte,
// juste après « Installer le jeu ». Dès le lendemain, tout redevient normal.
import { REGLES } from '../moteur';
import type { Collection } from './collection';
import type { Ligne } from './annonces';

export const CLE_FIN_PRISE_EN_MAIN = 'prise-en-main-finie';

type AvecPriseEnMain = Pick<Collection, 'priseEnMain' | 'scenesVues'>;
type AvecPremierJour = Pick<Collection, 'premierJour'>;

// Le premier combat guidé est fini : la prise en main commence.
// jour : AAAA-MM-JJ à l'heure de Paris.
export function commencerPriseEnMain(c: AvecPriseEnMain & AvecPremierJour, jour: string) {
  c.priseEnMain = REGLES.priseEnMain.combats;
  c.premierJour = jour;
}

// Le joueur en est à son premier jour de jeu (faux pour les joueurs d'avant).
export const estPremierJour = (c: AvecPremierJour, jour: string): boolean => c.premierJour === jour;

export const enPriseEnMain = (c: AvecPriseEnMain): boolean => (c.priseEnMain ?? 0) > 0;

// Un combat joué (gagné ou perdu, hors tutoriel) : un de moins. Vrai si c'était le dernier.
export function compterCombatPriseEnMain(c: AvecPriseEnMain): boolean {
  if (!enPriseEnMain(c)) return false;
  c.priseEnMain = c.priseEnMain! - 1;
  return c.priseEnMain === 0;
}

// La prise en main vient de finir et Darius ne l'a pas encore dit.
export const finPriseEnMainAAnnoncer = (c: AvecPriseEnMain): boolean =>
  c.priseEnMain === 0 && !c.scenesVues.includes(CLE_FIN_PRISE_EN_MAIN);

export const SCENE_FIN_PRISE_EN_MAIN: Ligne[] = [
  { qui: 'darius', humeur: 'content', texte: 'Tu as pris le coup de main, Coach ! Maintenant, tout le jeu s\'ouvre à toi : je te montrerai chaque nouveauté au bon moment.' },
];
