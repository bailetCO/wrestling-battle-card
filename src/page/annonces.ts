// Répliques des annonces d'événement (Noël, 02/12/2026), sans affichage : Darius présente l'événement en
// cours, avec ce qui est vrai ce jour-là (quête de la semaine, boutique ouverte ou non). Vérifiées par
// tests/dialogues-a-jour.test.ts (chaque quête de l'événement doit y être présentée).

import { EVENEMENT_NOEL } from '../moteur';
import type { Humeur, Personnage } from './dialogues';
import { queteNoelDu, texteRecompenseNoel } from './noel';

export interface Ligne { qui: Personnage; humeur: Humeur; texte: string }

// Les répliques, avec ce qui est vrai aujourd'hui (quête de la semaine, boutique ouverte ou non).
export function repliquesNoel(jour: string, boutique: boolean): Ligne[] {
  const q = queteNoelDu(jour);
  const fin = new Date(`${EVENEMENT_NOEL.fin}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
  const l: Ligne[] = [
    { qui: 'darius', humeur: 'content', texte: `Coach ! L'arène s'est habillée pour Noël. Jusqu'au ${fin}, il y a de quoi gagner : écoute bien.` },
    { qui: 'darius', humeur: 'malin', texte: 'Nouveau : la série Noël. Les créateurs du jeu en version Noël, en Champions du Monde, dans un nouvel onglet de ta Collection.' },
    { qui: 'darius', humeur: 'content', texte: 'Et le style Noël : de la neige qui tombe et le badge du père Noël, à poser sur la carte de ton choix. Elle le garde pour toujours.' },
    { qui: 'cocoach', humeur: 'arrogant', texte: 'Ma carte de Noël est la plus belle de la série. Essaie de l\'avoir, pour voir.' },
  ];
  if (q) l.push({ qui: 'darius', humeur: 'malin', texte: `Chaque semaine, une quête de Noël. Cette semaine : « ${q.titre} ». À la clé : ${texteRecompenseNoel(q.recompense)}.` });
  l.push({ qui: 'darius', humeur: 'content', texte: `${boutique ? 'La boutique de Noël est ouverte : styles et cartes Noël contre tes pièces. ' : ''}Et le 24 décembre, un booster de Noël t'attend en cadeau. Allez, au travail !` });
  l.push({ qui: 'cocoach', humeur: 'content', texte: 'Joyeux Noël, Coach. On se retrouve sur le tapis : je ne te ferai pas de cadeau !' });
  return l;
}

