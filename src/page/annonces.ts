// Répliques des annonces d'événement (Noël, 02/12/2026), sans affichage : Darius présente l'événement en
// cours, avec ce qui est vrai ce jour-là (quête de la semaine, boutique ouverte ou non). Vérifiées par
// tests/dialogues-a-jour.test.ts (chaque quête de l'événement doit y être présentée).

import { EVENEMENT_NOEL, GROUPES_NOEL } from '../moteur';
import type { Humeur, Personnage } from './dialogues';
import { queteNoelDu, texteRecompenseNoel } from './noel';

export interface Ligne { qui: Personnage; humeur: Humeur; texte: string }

// Les nouveaux arrivants de la semaine (GROUPES_NOEL) : ceux de cette semaine, et le prochain lundi.
const dateFr = (j: string) => new Date(`${j}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
export function arrivants(jour: string): string {
  const arrive = [...GROUPES_NOEL].reverse().find((g) => jour >= g.devoile);
  const prochain = GROUPES_NOEL.find((g) => jour < g.devoile);
  const debut = arrive ? `Nouveaux venus en Légendaires : ${arrive.court}.` : 'Chaque semaine, de nouveaux lutteurs arrivent en Légendaires.';
  const suite = prochain ? ` Suivants le ${dateFr(prochain.devoile)}.` : '';
  return `${debut}${suite} Fais-les évoluer en Champions du Monde !`;
}

// Les répliques, avec ce qui est vrai aujourd'hui (quête de la semaine, boutique ouverte ou non).
export function repliquesNoel(jour: string, boutique: boolean): Ligne[] {
  const q = queteNoelDu(jour);
  const fin = new Date(`${EVENEMENT_NOEL.fin}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
  const l: Ligne[] = [
    { qui: 'darius', humeur: 'content', texte: `Coach ! L'arène s'est habillée pour Noël. Jusqu'au ${fin}, il y a de quoi gagner : écoute bien.` },
    { qui: 'darius', humeur: 'malin', texte: 'Nouveau : la série Noël, dans un nouvel onglet de ta Collection. Les créateurs du jeu y sont déjà, en Champions du Monde.' },
    { qui: 'darius', humeur: 'content', texte: arrivants(jour) },
    { qui: 'darius', humeur: 'malin', texte: 'Ouvre l\'œil : jusqu\'au 31 décembre, une carte Noël peut se cacher dans tes boosters, même un simple booster classique.' },
    { qui: 'darius', humeur: 'content', texte: 'Et toute l\'année, la collection classique : les mêmes créateurs dans l\'arène WBC, avec d\'autres actions. Elles aussi se cachent dans les boosters (onglet « Classique »).' },
    { qui: 'darius', humeur: 'malin', texte: 'Le Tournoi de Noël : inscris ta carte Personnage (Combat › Tournoi de Noël). En attendant le tableau, entraîne-toi sur un tournoi de 8 cartes, sans récompense, et ajoute les autres inscrits en ami.' },
    { qui: 'darius', humeur: 'content', texte: 'Ta photo est devenue une illustration ? Rends ta carte collectionnable (bloc « Ma photo ») : tes amis la verront dans l\'onglet « Personnage » de leur Collection, toujours à jour.' },
    { qui: 'darius', humeur: 'content', texte: 'Et le style Noël : de la neige qui tombe et le badge du père Noël, à poser sur la carte de ton choix. Elle le garde pour toujours.' },
    { qui: 'cocoach', humeur: 'arrogant', texte: 'Ma carte de Noël est la plus belle de la série. Essaie de l\'avoir, pour voir.' },
  ];
  if (q) l.push({ qui: 'darius', humeur: 'malin', texte: `Chaque semaine, une quête de Noël. Cette semaine : « ${q.titre} ». À la clé : ${texteRecompenseNoel(q.recompense)}.` });
  l.push({ qui: 'darius', humeur: 'content', texte: `${boutique ? 'La boutique de Noël est ouverte : styles et cartes Noël contre tes pièces. ' : ''}Et le 24 décembre, un booster de Noël t'attend en cadeau. Allez, au travail !` });
  l.push({ qui: 'cocoach', humeur: 'content', texte: 'Joyeux Noël, Coach. On se retrouve sur le tapis : je ne te ferai pas de cadeau !' });
  return l;
}

