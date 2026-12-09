// La forme et le relief des îles (Corentin, 09/12/2026), d'après les maquettes validées
// (outils/maquette-iles/iles.json : un test vérifie que les deux disent la même chose). Repères : x vers l'est,
// z vers le sud. Les règles sont dans src/moteur/relief.ts.
import { arrondir, type Terrain } from '../moteur/relief';

// Les tracés des maquettes, à angles vifs.
const TRACES: Record<string, Terrain> = {
  // L'Île principale : la forme de Saint-Barthélemy. Le port est dans la rade de l'ouest (comme Gustavia), le
  // village sur le plateau du centre ; deux mornes à contourner (l'est, comme le Vitet ; le sud, comme Lurin).
  ile: {
    contour: [[-45, -16], [-38, -19], [-33, -12], [-26, -16], [-18, -12], [-12, -4], [-4, -6], [2, -12], [10, -17], [18, -20], [28, -24], [36, -18], [42, -10], [44, 0],
      [38, 10], [28, 14], [18, 18], [10, 12], [2, 18], [-6, 14], [-14, 21], [-22, 13], [-24, 4], [-32, 8], [-35, 0], [-40, -6]],
    reliefs: [
      { type: 'sommet', nom: "Morne de l'est", x: 30, z: -7, rx: 7, rz: 6 },
      { type: 'sommet', nom: 'Morne du sud', x: -13, z: 14, rx: 4, rz: 3 },
      { type: 'colline', nom: 'Plateau du club', x: 0, z: 6, rx: 13, rz: 10, plat: 0.7 },
      { type: 'colline', nom: 'Colline de la pointe', x: -36, z: -12, rx: 6, rz: 4 },
      { type: 'colline', nom: 'Grand Fond', x: 22, z: 8, rx: 8, rz: 5 },
      { type: 'colline', nom: "Colline de l'ouest", x: -30, z: 0, rx: 4, rz: 4 },
    ],
  },
  // L'Île Montagne : la forme de Saba, un volcan posé dans la mer. Un grand sommet au centre, qu'on ne gravit pas ;
  // on tourne autour par un chemin en anneau.
  montagne: {
    contour: [[0, -28], [12, -26], [22, -20], [27, -8], [28, 4], [24, 16], [14, 24], [2, 27], [-10, 25], [-20, 19], [-26, 8], [-27, -4], [-23, -16], [-13, -25]],
    reliefs: [
      { type: 'sommet', nom: 'Le Sommet', x: 1, z: -4, rx: 11, rz: 10, haut: 16 },
      { type: 'colline', nom: 'Épaule est', x: 17, z: 6, rx: 5, rz: 6 },
      { type: 'colline', nom: 'Épaule ouest', x: -17, z: -4, rx: 5, rz: 6 },
      { type: 'colline', nom: 'Creux du village', x: -10, z: 14, rx: 6, rz: 4 },
    ],
  },
  // L'Île Compétition : la forme de la Martinique, tout en longueur. Au nord, le volcan (comme la Pelée) et un massif
  // plus bas (comme les Pitons) : on passe entre les deux. À l'est, la presqu'île (comme la Caravelle).
  competition: {
    contour: [[-8, -42], [4, -44], [12, -38], [14, -28], [24, -23], [17, -16], [18, -6], [22, 6], [20, 18], [14, 30], [8, 40], [2, 34], [-4, 28], [-12, 24], [-10, 14], [-2, 10], [0, 2], [-8, 0], [-14, -8], [-18, -20], [-16, -32]],
    reliefs: [
      { type: 'sommet', nom: 'Le Volcan', x: -3, z: -33, rx: 7, rz: 6 },
      { type: 'sommet', nom: 'Les Pitons', x: -7, z: -15, rx: 5, rz: 5 },
      { type: 'colline', nom: 'Morne du sud-est', x: 13, z: 12, rx: 6, rz: 6 },
      { type: 'colline', nom: 'Colline du sud', x: -5, z: 22, rx: 4, rz: 3 },
    ],
  },
  // L'Île Sociale : la forme de Marie-Galante, la « grande galette », ronde et douce. Une falaise ferme la côte nord ;
  // la Scène des Créateurs est sur le plateau.
  sociale: {
    contour: [[0, -27], [11, -25], [21, -17], [26, -6], [26, 6], [21, 17], [11, 24], [0, 26], [-11, 24], [-21, 17], [-26, 6], [-26, -6], [-21, -17], [-11, -25]],
    reliefs: [
      { type: 'sommet', nom: 'Falaise du nord', x: 0, z: -23, rx: 13, rz: 3 },
      { type: 'colline', nom: 'Le Plateau', x: 0, z: -11, rx: 16, rz: 7 },
      { type: 'colline', nom: "Butte de l'est", x: 17, z: 9, rx: 5, rz: 4 },
    ],
  },
  // L'Île du Sable : la forme d'Anguilla, longue, fine et plate. Des dunes basses, un seul rocher à contourner.
  sable: {
    contour: [[-44, 8], [-36, 2], [-24, -2], [-10, -6], [4, -10], [18, -12], [32, -14], [44, -12], [40, -6], [28, -2], [16, 2], [6, 4], [-4, 8], [-14, 8], [-22, 12], [-34, 14], [-42, 13]],
    reliefs: [
      { type: 'sommet', nom: 'Le Rocher', x: -6, z: -1, rx: 4, rz: 3 },
      { type: 'colline', nom: "Dunes de l'ouest", x: -30, z: 7, rx: 7, rz: 3 },
      { type: 'colline', nom: "Dunes de l'est", x: 26, z: -8, rx: 8, rz: 3 },
    ],
  },
  // L'Île des Lutteurs : la forme de la Guadeloupe, le papillon. L'aile ouest est montagneuse (un volcan, comme la
  // Soufrière) ; l'aile est est plate : les cinq lutteurs de la semaine s'y installent.
  lutteurs: {
    contour: [[-24, -22], [-12, -20], [-6, -10], [-2, -6], [4, -12], [10, -24], [16, -27], [22, -16], [30, -6], [41, 2], [30, 6], [18, 8], [8, 6], [0, 2], [-6, 6], [-8, 16], [-12, 26], [-20, 31], [-28, 26], [-34, 12], [-36, -2], [-32, -14]],
    reliefs: [
      { type: 'sommet', nom: 'Le Volcan', x: -22, z: 15, rx: 6, rz: 7 },
      { type: 'colline', nom: 'Les Mamelles', x: -22, z: -6, rx: 6, rz: 6 },
      { type: 'colline', nom: "Plateau de l'est", x: 17, z: -8, rx: 9, rz: 6 },
    ],
  },
  // L'Île d'événement : un îlet de fête, comme l'îlet Pinel. La plage du bateau au sud, deux buttes au nord.
  evenement: {
    contour: [[0, -18], [9, -17], [16, -10], [18, 0], [14, 10], [6, 16], [-5, 17], [-13, 12], [-18, 3], [-17, -8], [-10, -16]],
    reliefs: [
      { type: 'sommet', nom: 'Le Rocher', x: -13, z: 3, rx: 3, rz: 3 },
      { type: 'colline', nom: 'Butte ouest', x: -8, z: -11, rx: 5, rz: 4 },
      { type: 'colline', nom: 'Butte est', x: 9, z: -10, rx: 5, rz: 4 },
    ],
  },
};

// Les terrains du jeu : les mêmes, aux angles arrondis (la côte est une courbe douce). `trace` garde les points de
// la maquette.
export const TERRAINS: Record<string, Terrain> = Object.fromEntries(
  Object.entries(TRACES).map(([id, t]) => [id, { ...t, trace: t.contour, contour: arrondir(t.contour) }]),
);
