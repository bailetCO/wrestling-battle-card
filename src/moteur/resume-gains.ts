// Le résumé final d'une ouverture (étape C « Prime Time partout », Corentin, 18/12/2026) : l'écran coupé en 3 colonnes,
// cartes / objets / pièces. QCM de Corentin : les médailles vont avec les pièces ; les styles, cadres, badges, buffs,
// fragments et pass vont tous dans « objets » ; ce résumé sert après toute ouverture (récompenses, boutique, fin de combat).
// Aucune ligne d'affichage ici : le dessin est dans src/page/ecrans/fin.ts.

/** Ce qu'il faut d'un booster pour le résumer (le type complet est dans src/page/collection.ts). */
export interface BoosterResume {
  cartes: readonly string[];
  nouvelles: readonly string[];
  medailles?: number;
  dollars?: number;
  objets?: readonly { icone: string; titre: string; texte?: string }[];
}

export interface CarteResume { id: string; nouvelle: boolean }
export interface ResumeGains {
  cartes: CarteResume[];
  nouvelles: number;
  doubles: number;
  objets: { icone: string; titre: string; texte?: string }[];
  pieces: number;
  medailles: number;
}

const nombre = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);

/** Range tout ce que contiennent les boosters ouverts dans les 3 colonnes. Une carte n'est « nouvelle » qu'une fois. */
export function resumerGains(boosters: readonly BoosterResume[]): ResumeGains {
  const cartes: CarteResume[] = [];
  const dejaNouvelle = new Set<string>();
  for (const b of boosters) {
    const nouvelles = new Set(b.nouvelles);
    for (const id of b.cartes) {
      const nouvelle = nouvelles.has(id) && !dejaNouvelle.has(id);
      if (nouvelle) dejaNouvelle.add(id);
      cartes.push({ id, nouvelle });
    }
  }
  const nouvelles = cartes.filter((c) => c.nouvelle).length;
  return {
    cartes,
    nouvelles,
    doubles: cartes.length - nouvelles,
    objets: boosters.flatMap((b) => [...(b.objets ?? [])]),
    pieces: boosters.reduce((n, b) => n + nombre(b.dollars), 0),
    medailles: boosters.reduce((n, b) => n + nombre(b.medailles), 0),
  };
}

/** « Récompense 2/5 » en tête de l'ouverture quand plusieurs récompenses s'enchaînent ; rien pour une seule. */
export function rangRecompense(k: number, n: number): string {
  return n > 1 ? `Récompense ${Math.min(Math.max(k, 1), n)}/${n}` : '';
}
