// La forme et le relief des îles (Corentin, 09/12/2026), d'après les maquettes validées
// (outils/maquette-iles/iles.json : un test vérifie que les deux disent la même chose). Repères : x vers l'est,
// z vers le sud. Les règles sont dans src/moteur/relief.ts.
import { arrondir, type Terrain } from '../moteur/relief';

// Les tracés des maquettes, à angles vifs.
const TRACES: Record<string, Terrain> = {
  // L'Île principale : la forme de Saint-Barthélemy. Le port est dans la rade de l'ouest (comme Gustavia), le
  // village sur le plateau du centre ; deux mornes à contourner (l'est, comme le Vitet ; le sud, comme Lurin).
  ile: {
    contour: [[-67.5, -24], [-57, -28.5], [-49.5, -18], [-39, -24], [-27, -18], [-18, -6], [-6, -9], [3, -18], [15, -25.5], [27, -30], [42, -36], [54, -27], [63, -15], [66, 0],
      [57, 15], [42, 21], [27, 27], [15, 18], [3, 27], [-9, 21], [-21, 31.5], [-33, 19.5], [-36, 6], [-48, 12], [-52.5, 0], [-60, -9]],
    reliefs: [
      { type: 'sommet', nom: "Morne de l'est", x: 45, z: -10.5, rx: 10.5, rz: 9 },
      { type: 'sommet', nom: 'Morne du sud', x: -19.5, z: 21, rx: 6, rz: 4.5 },
      { type: 'colline', nom: 'Plateau du club', x: 0, z: 9, rx: 19.5, rz: 15, plat: 0.7 },
      { type: 'colline', nom: 'Colline de la pointe', x: -54, z: -18, rx: 9, rz: 6 },
      { type: 'colline', nom: 'Grand Fond', x: 33, z: 12, rx: 12, rz: 7.5 },
      { type: 'colline', nom: "Colline de l'ouest", x: -45, z: 0, rx: 6, rz: 6 },
    ],
  },
  // L'Île Montagne : la forme de Saba, un volcan posé dans la mer. Un grand sommet au centre, qu'on ne gravit pas ;
  // on tourne autour par un chemin en anneau.
  montagne: {
    contour: [[0, -42], [18, -39], [33, -30], [40.5, -12], [42, 6], [36, 24], [21, 36], [3, 40.5], [-15, 37.5], [-30, 28.5], [-39, 12], [-40.5, -6], [-34.5, -24], [-19.5, -37.5]],
    reliefs: [
      { type: 'sommet', nom: 'Le Sommet', x: 1.5, z: -6, rx: 16.5, rz: 15, haut: 16 },
      { type: 'colline', nom: 'Épaule est', x: 25.5, z: 9, rx: 7.5, rz: 9 },
      { type: 'colline', nom: 'Épaule ouest', x: -25.5, z: -6, rx: 7.5, rz: 9 },
      { type: 'colline', nom: 'Creux du village', x: -15, z: 21, rx: 9, rz: 6 },
    ],
  },
  // L'Île Compétition : la forme de la Martinique, tout en longueur. Au nord, le volcan (comme la Pelée) et un massif
  // plus bas (comme les Pitons) : on passe entre les deux. À l'est, la presqu'île (comme la Caravelle).
  competition: {
    contour: [[-12, -63], [6, -66], [18, -57], [21, -42], [36, -34.5], [25.5, -24], [27, -9], [33, 9], [30, 27], [21, 45], [12, 60], [3, 51], [-6, 42], [-18, 36], [-15, 21], [-3, 15], [0, 3], [-12, 0], [-21, -12], [-27, -30], [-24, -48]],
    reliefs: [
      { type: 'sommet', nom: 'Le Volcan', x: -4.5, z: -49.5, rx: 10.5, rz: 9 },
      { type: 'sommet', nom: 'Les Pitons', x: -10.5, z: -22.5, rx: 7.5, rz: 7.5 },
      { type: 'colline', nom: 'Morne du sud-est', x: 19.5, z: 18, rx: 9, rz: 9 },
      { type: 'colline', nom: 'Colline du sud', x: -7.5, z: 33, rx: 6, rz: 4.5 },
    ],
  },
  // L'Île Sociale : la forme de Marie-Galante, la « grande galette », ronde et douce. Une falaise ferme la côte nord ;
  // la Scène des Créateurs est sur le plateau.
  sociale: {
    contour: [[0, -40.5], [16.5, -37.5], [31.5, -25.5], [39, -9], [39, 9], [31.5, 25.5], [16.5, 36], [0, 39], [-16.5, 36], [-31.5, 25.5], [-39, 9], [-39, -9], [-31.5, -25.5], [-16.5, -37.5]],
    reliefs: [
      { type: 'sommet', nom: 'Falaise du nord', x: 0, z: -34.5, rx: 19.5, rz: 4.5 },
      { type: 'colline', nom: 'Le Plateau', x: 0, z: -16.5, rx: 24, rz: 10.5 },
      { type: 'colline', nom: "Butte de l'est", x: 25.5, z: 13.5, rx: 7.5, rz: 6 },
    ],
  },
  // L'Île du Sable : la forme d'Anguilla, longue, fine et plate. Des dunes basses, un seul rocher à contourner.
  sable: {
    contour: [[-66, 12], [-54, 3], [-36, -3], [-15, -9], [6, -15], [27, -18], [48, -21], [66, -18], [60, -9], [42, -3], [24, 3], [9, 6], [-6, 12], [-21, 12], [-33, 18], [-51, 21], [-63, 19.5]],
    reliefs: [
      { type: 'sommet', nom: 'Le Rocher', x: -9, z: -1.5, rx: 6, rz: 4.5 },
      { type: 'colline', nom: "Dunes de l'ouest", x: -45, z: 10.5, rx: 10.5, rz: 4.5 },
      { type: 'colline', nom: "Dunes de l'est", x: 39, z: -12, rx: 12, rz: 4.5 },
    ],
  },
  // L'Île des Lutteurs : la forme de la Guadeloupe, le papillon. L'aile ouest est montagneuse (un volcan, comme la
  // Soufrière) ; l'aile est est plate : les cinq lutteurs de la semaine s'y installent.
  lutteurs: {
    contour: [[-36, -33], [-18, -30], [-9, -15], [-3, -9], [6, -18], [15, -36], [24, -40.5], [33, -24], [45, -9], [61.5, 3], [45, 9], [27, 12], [12, 9], [0, 3], [-9, 9], [-12, 24], [-18, 39], [-30, 46.5], [-42, 39], [-51, 18], [-54, -3], [-48, -21]],
    reliefs: [
      { type: 'sommet', nom: 'Le Volcan', x: -33, z: 22.5, rx: 9, rz: 10.5 },
      { type: 'colline', nom: 'Les Mamelles', x: -33, z: -9, rx: 9, rz: 9 },
      { type: 'colline', nom: "Plateau de l'est", x: 25.5, z: -12, rx: 13.5, rz: 9 },
    ],
  },
  // L'Île d'événement : un îlet de fête, comme l'îlet Pinel. La plage du bateau au sud, deux buttes au nord.
  evenement: {
    contour: [[0, -27], [13.5, -25.5], [24, -15], [27, 0], [21, 15], [9, 24], [-7.5, 25.5], [-19.5, 18], [-27, 4.5], [-25.5, -12], [-15, -24]],
    reliefs: [
      { type: 'sommet', nom: 'Le Rocher', x: -19.5, z: 4.5, rx: 4.5, rz: 4.5 },
      { type: 'colline', nom: 'Butte ouest', x: -12, z: -16.5, rx: 7.5, rz: 6 },
      { type: 'colline', nom: 'Butte est', x: 13.5, z: -15, rx: 7.5, rz: 6 },
    ],
  },
};

// Les terrains du jeu : les mêmes, aux angles arrondis (la côte est une courbe douce). `trace` garde les points de
// la maquette.
export const TERRAINS: Record<string, Terrain> = Object.fromEntries(
  Object.entries(TRACES).map(([id, t]) => [id, { ...t, trace: t.contour, contour: arrondir(t.contour) }]),
);
