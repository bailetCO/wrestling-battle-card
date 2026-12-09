// La forme et le relief des îles (Corentin, 09/12/2026), d'après les maquettes validées
// (outils/maquette-iles/iles.json : un test vérifie que les deux disent la même chose). Repères : x vers l'est,
// z vers le sud. Les règles sont dans src/moteur/relief.ts.
import type { Terrain } from '../moteur/relief';

export const TERRAINS: Record<string, Terrain> = {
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
};
