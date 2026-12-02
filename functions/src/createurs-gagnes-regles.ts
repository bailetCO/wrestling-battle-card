// Créateurs gagnés aux classements (02/12/2026) : règles sans Firebase, partagées par le serveur et les tests.

export const TOP_SEMAINE = 5;
export const TOP_POLES_SEMAINE = 5;
export const TOP_POLES_MOIS = 3;
export const CLASSEMENTS_SEMAINE = [
  { champ: 'enLigne', nom: 'combats classés' },
  { champ: 'challenge', nom: 'Challenge ton Créateur' },
  { champ: 'perso', nom: 'progression du Personnage' },
] as const;

// Le top N d'une liste de lignes (score > 0), départagé par l'heure de mise à jour (le premier arrivé).
export function topN<T extends { score: number; maj: number }>(l: T[], n: number): T[] {
  return l.filter((x) => x.score > 0).sort((a, b) => b.score - a.score || a.maj - b.maj).slice(0, n);
}

