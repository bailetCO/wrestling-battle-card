// Monde ouvert, étape 3b : les lieux (l'Île principale et l'intérieur de ses bâtiments), en données, sans affichage.
// Entrer dans un bâtiment téléporte dans sa salle ; dedans, chaque élément (meuble, personnage) ouvre un écran actuel
// du jeu ou un dialogue ; le paillasson fait ressortir devant la porte. Repères d'une salle : centre (0, 0), le fond
// au nord (z négatif), la sortie au sud (vers la caméra). Tailles en mètres.

import type { Batiment, Lieu } from '../moteur/monde';
import { BATIMENTS, DEPART, maison } from './ile-principale';

const sortie = (p: number): Batiment => maison('sortie', 'Sortie', null, 0, p / 2 - 0.2, 1.8, 0.4, 0.05, 'nord', { sortie: true, plat: true });
const perso = (id: string, nom: string, x: number, z: number, cote: 'sud' | 'est' | 'ouest', texte: string): Batiment =>
  maison(id, nom, null, x, z, 0.9, 0.9, 1.8, cote, { rond: true, dialogue: { qui: nom, texte } });

function salle(id: string, nom: string, l: number, p: number, objets: Batiment[]): Lieu {
  return { id, nom, limite: { l, p }, objets: [...objets, sortie(p)], depart: { x: 0, z: 1 }, dehors: { lieu: 'ile', objet: id } };
}

export const LIEUX: Record<string, Lieu> = {
  ile: { id: 'ile', nom: 'Île principale', limite: null, objets: BATIMENTS, depart: DEPART },
  club: salle('club', 'Maison du club · le dojo', 16, 12, [
    maison('club-bureau', 'Bureau du club', '#club', -5, -4.6, 3, 1.2, 1.1, 'sud', { verbe: 'Gérer' }),
    maison('club-tapis', 'Tapis de l’équipe', '#collection', 4.5, -2.5, 4.4, 4.4, 0.05, 'sud', { rond: true, plat: true, verbe: 'Voir mon équipe' }),
    perso('club-darius', 'Darius', 0, -4.8, 'sud', 'Bienvenue au dojo. C’est ici que ton équipe s’entraîne. Et tends l’oreille en voyage : on raconte qu’un vieux sage tient une salle miteuse, quelque part dans l’archipel…'),
  ]),
  lutteur: salle('lutteur', 'Maison du lutteur', 12, 10, [
    maison('moi-miroir', 'Miroir', '#personnage', -4, -4.6, 2, 0.4, 2.2, 'sud', { verbe: 'Me regarder' }),
    maison('moi-bureau', 'Bureau', '#profil', 2.5, -4.3, 3, 1.2, 1, 'sud', { verbe: 'Ouvrir mon profil' }),
    maison('moi-carnet', 'Carnet de route', '#histoire', 5.5, 0, 0.6, 2.4, 1.6, 'ouest', { verbe: 'Lire' }),
  ]),
  boutique: salle('boutique', 'Boutique', 12, 10, [
    maison('boutique-comptoir', 'Comptoir', '#boutique', 1.5, -3.6, 6, 1.2, 1.1, 'sud', { verbe: 'Acheter' }),
    perso('boutique-marchand', 'Le marchand', -4.6, -2, 'est', 'Boosters, objets, buffs : tout est au comptoir. Repasse chaque jour, l’offre change à minuit.'),
  ]),
  vestiaire: salle('vestiaire', 'Vestiaire', 12, 10, [
    maison('vestiaire-casiers', 'Casiers', '#collection', 0, -4.5, 8, 0.8, 2.2, 'sud', { verbe: 'Ouvrir ma collection' }),
    // Les récompenses gagnées ailleurs (combats, quêtes) attendent ici ; elles s'ouvrent à la suite, par-dessus le monde.
    maison('vestiaire-coffre', 'Coffre des récompenses', null, 5, 0, 1.2, 1.2, 0.9, 'ouest', { choix: [{ nom: 'Ouvrir mes récompenses', action: 'recompenses' }] }),
  ]),
  forge: salle('forge', 'Forge', 12, 10, [
    maison('forge-enclume', 'Enclume', '#fusion', -1.5, -3.2, 1.6, 1, 1, 'sud', { verbe: 'Fusionner' }),
    perso('forge-forgeron', 'Le forgeron', 4, -3, 'ouest', 'Apporte-moi tes doubles : cinq communes font une rare. Plus la carte est rare, moins il en faut.'),
  ]),
};
