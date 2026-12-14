// Affiner un maillage (audit vague 4, 13/12/2026). Le monde en boule courbe chaque point du dessin, mais l'intérieur
// d'un triangle reste plat : un très grand triangle (le dessus d'une île, tiré d'un bout de la côte à l'autre)
// s'enfonçait loin sous le sol en se courbant, et la mer apparaissait à travers l'herbe (des « sols turquoise » sur
// plusieurs îles). On coupe donc les grands triangles en deux, par le milieu de leur plus long côté, jusqu'à ce
// qu'aucun côté ne dépasse `max` mètres. Sans affichage : des listes de nombres. Chiffre : REGLES.monde.relief.mailleSol.

/** Une liste de valeurs par sommet (`taille` nombres par sommet : 3 pour une position, 2 pour une coordonnée de texture). */
export interface Attribut { valeurs: number[]; taille: number }

/**
 * Coupe les triangles (trois sommets à la suite, sans index) dont un côté dépasse `max`. `attributs[0]` est la position
 * (x, y, z) ; les autres (normale, texture…) sont mélangés de la même façon au milieu du côté coupé. Rend de nouvelles
 * listes, dans le même ordre ; la surface couverte ne change pas.
 */
export function affinerTriangles(attributs: readonly Attribut[], max: number): Attribut[] {
  // `max` à 0 (ou moins) : pas de découpage (sinon on couperait sans fin).
  if (!(max > 0)) return attributs.map((a) => ({ valeurs: [...a.valeurs], taille: a.taille }));
  const sortie = attributs.map((a) => ({ valeurs: [] as number[], taille: a.taille }));
  const pos = attributs[0], n = pos.valeurs.length / 3;
  // Un sommet : ses valeurs, attribut par attribut.
  const sommet = (i: number) => attributs.map((a) => a.valeurs.slice(i * a.taille, (i + 1) * a.taille));
  const milieu = (a: number[][], b: number[][]) => a.map((v, k) => v.map((x, j) => (x + b[k][j]) / 2));
  const long = (a: number[][], b: number[][]) => Math.hypot(a[0][0] - b[0][0], a[0][1] - b[0][1], a[0][2] - b[0][2]);
  const max2 = max * (1 + 1e-9);
  for (let t = 0; t + 2 < n; t += 3) {
    const pile: number[][][][] = [[sommet(t), sommet(t + 1), sommet(t + 2)]];
    while (pile.length) {
      const [a, b, c] = pile.pop()!;
      const ab = long(a, b), bc = long(b, c), ca = long(c, a), plus = Math.max(ab, bc, ca);
      if (plus <= max2) { for (const s of [a, b, c]) s.forEach((v, k) => sortie[k].valeurs.push(...v)); continue; }
      // On coupe le plus long côté : les deux moitiés gardent le sens du triangle (la face reste tournée du même côté).
      if (plus === ab) { const m = milieu(a, b); pile.push([a, m, c], [m, b, c]); }
      else if (plus === bc) { const m = milieu(b, c); pile.push([a, b, m], [a, m, c]); }
      else { const m = milieu(c, a); pile.push([a, b, m], [m, b, c]); }
    }
  }
  return sortie;
}
