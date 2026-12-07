// Monde ouvert, étape 2 : l'Île principale, décrite en données (sans affichage). Déplacer une maison = changer ses
// chiffres ici, sans toucher au reste du code. Repères : x vers l'est, z vers le sud (le port est au sud, la caméra
// regarde vers le nord). Le centre (0, 0) est la place avec le tapis de lutte. Tailles en mètres.
// Disposition inspirée de l'image de référence de l'archipel validée par Corentin le 07/12/2026.

import type { Batiment, Position } from '../moteur/monde';

type Cote = 'nord' | 'sud' | 'est' | 'ouest';
const ECART_PORTE = 1.1; // la porte est un peu devant le mur

export function maison(id: string, nom: string, ecran: string | null, x: number, z: number, l: number, p: number, h: number, cote: Cote, plus: Partial<Batiment> = {}): Batiment {
  const porte: Position =
    cote === 'sud' ? { x, z: z + p / 2 + ECART_PORTE } :
    cote === 'nord' ? { x, z: z - p / 2 - ECART_PORTE } :
    cote === 'est' ? { x: x + l / 2 + ECART_PORTE, z } :
    { x: x - l / 2 - ECART_PORTE, z };
  return { id, nom, ecran, x, z, l, p, h, porte, ...plus };
}

// Couleur de chaque maison (affichage seulement, palette WBC).
export const COULEURS: Record<string, number> = {
  club: 0x17396f, lutteur: 0xc98f62, quetes: 0x7a4f2e, lettres: 0xe8b64c,
  boutique: 0xe5394a, vestiaire: 0x5fb0ff, forge: 0x3a3f4a, kiosque: 0xf2a33a, port: 0x8a6a4a,
};

export const BATIMENTS: Batiment[] = [
  maison('club', 'Maison du club', null, 0, -15, 10, 6, 5.5, 'sud', { interieur: 'club' }),
  maison('lutteur', 'Maison du lutteur', null, -14, -9, 5, 5, 4, 'est', { interieur: 'lutteur' }),
  maison('quetes', 'Tableau des quêtes', '#quetes', -8, 6, 3.2, 0.5, 2.4, 'sud', { verbe: 'Lire' }),
  // Le cadeau du jour (Corentin, 07/12/2026) ; les récompenses à ouvrir sont au Coffre du Vestiaire.
  maison('lettres', 'Boîte aux lettres', null, -4.6, 6.6, 1, 1, 1.6, 'sud', { choix: [{ nom: 'Prendre mon cadeau du jour', action: 'cadeau' }] }),
  maison('boutique', 'Boutique', null, 14, -7, 6, 5, 4, 'ouest', { interieur: 'boutique' }),
  maison('vestiaire', 'Vestiaire', null, 15, 5, 5, 4, 3.5, 'ouest', { interieur: 'vestiaire' }),
  maison('forge', 'Forge', null, -14, 4, 5, 5, 4, 'est', { interieur: 'forge' }),
  maison('kiosque', 'Kiosque du Pass', '#pass', 7, 9, 3.6, 3.6, 3, 'sud', { rond: true, verbe: 'Voir' }),
  maison('port', 'Port', null, 0, 25, 4, 3, 2.2, 'nord'),
];

// Ce que la bulle « Entrer » annonce pour une maison sans écran (le port ouvrira les bateaux à l'étape 4).
export const SANS_ECRAN: Record<string, string> = { port: 'Les bateaux vers les autres îles arrivent à l’étape 4.' };

// Départ du personnage : au sud de la place, face au tapis.
export const DEPART: Position = { x: 0, z: 9 };
