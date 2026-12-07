// Calcule la « puissance » de chaque carte, à chaque niveau qu'elle peut atteindre (28/11/2026) :
// son pourcentage de victoires contre des adversaires tirés au hasard parmi les 120 lutteurs, moitié
// avec l'ordinateur au hasard, moitié avec l'ordinateur fort (des deux côtés). Note sur 100.
// Écrit src/page/puissances.ts. À relancer après un changement de règles ou de chiffres :
//   npm run puissance            (ou : npm run puissance -- 400 pour plus de combats, plus précis)
// Les combats sont rejouables : mêmes chiffres = mêmes notes.

import { writeFileSync } from 'node:fs';
import { CARTES_CLASSIQUE, CARTES_GRAND_CHAMPION, CARTES_NOEL, CARTES_SPECIALES, CHAMPIONS, LUTTEURS, NIVEAUX, avecGrade, gradeMaxDe, niveauCarte } from '../src/moteur/config';
import { creerCombat, jouerTour } from '../src/moteur/combat';
import { choixAleatoire, choixFort } from '../src/moteur/ia';
import { creerHasard } from '../src/moteur/hasard';
import type { DefLutteur } from '../src/moteur/types';

const n = Number(process.argv.slice(2).find((x) => /^\d+$/.test(x)) ?? 400); // combats par carte et par niveau
const CARTES = [...LUTTEURS, ...CHAMPIONS, ...CARTES_SPECIALES, ...CARTES_NOEL, ...CARTES_CLASSIQUE, ...CARTES_GRAND_CHAMPION]; // cartes Noël puis classiques ajoutées le 03/12/2026 (à la fin : les notes des autres ne bougent pas)

function mesurer(a: DefLutteur, graine: number): number {
  let v = 0;
  for (let k = 0; k < n; k++) {
    const h = creerHasard(graine + k);
    const choisir = k % 4 < 2 ? choixAleatoire : choixFort;
    let j = Math.floor(h() * LUTTEURS.length);
    if (LUTTEURS[j].id === a.id) j = (j + 1) % LUTTEURS.length;
    const cote = k % 2;
    let e = cote === 0 ? creerCombat(a, LUTTEURS[j]) : creerCombat(LUTTEURS[j], a);
    while (!e.termine) e = jouerTour(e, choisir(e, 0, h), choisir(e, 1, h), h);
    if (e.vainqueur === cote) v++;
  }
  return Math.round((100 * v) / n);
}

const lignes: string[] = [];
CARTES.forEach((def, i) => {
  const notes: string[] = [];
  for (let g = 1; g <= gradeMaxDe(def); g++) notes.push(`${niveauCarte(def, g)}: ${mesurer(avecGrade(def, g), 1 + (i * NIVEAUX.length + g) * 10000)}`);
  lignes.push(`  '${def.id}': { ${notes.join(', ')} },`);
  process.stdout.write('.');
});

writeFileSync('src/page/puissances.ts', `// FICHIER GÉNÉRÉ par scripts/puissance.ts (npm run puissance) : ne pas modifier à la main.
// Puissance de chaque carte à chaque niveau atteignable : % de victoires simulées (${n} combats par niveau,
// contre les 120 lutteurs, ordinateur au hasard et ordinateur fort). Actions par défaut, sans étoiles.
import type { NiveauCarte } from '../moteur';

export const PUISSANCES: Record<string, Partial<Record<NiveauCarte, number>>> = {
${lignes.join('\n')}
};
`);
console.log(`\n${CARTES.length} cartes mesurées → src/page/puissances.ts`);
