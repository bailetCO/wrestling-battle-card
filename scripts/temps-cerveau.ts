// Temps de réflexion du cerveau (src/moteur/cerveau.ts) : combien de millisecondes pour choisir une action.
// Lancer : npx tsx scripts/temps-cerveau.ts [combats]   (200 par défaut, graines fixes)
// Mesuré sur l'ordinateur qui lance le script : un téléphone est plus lent (compter 3 à 5 fois plus).

import { NIVEAUX_CERVEAU } from '../src/moteur/cerveau';
import { combatMonde } from './outils-mesure';

const n = Number(process.argv[2] ?? 200);
// Un premier passage à blanc : le moteur JavaScript est plus lent sur ses toutes premières décisions.
for (let i = 0; i < 20; i++) combatMonde(1 + i, 'experimente', { cerveau: true, niveau: 'fort' });

console.log(`\nTemps d'une décision du cerveau, en millisecondes (${n} combats par niveau)\n`);
console.log('Niveau | Décisions | Moyenne | 99 sur 100 sous | Pire cas');
for (const niveau of NIVEAUX_CERVEAU) {
  const ms: number[] = [];
  for (let i = 0; i < n; i++) ms.push(...combatMonde(5000 + i, 'experimente', { cerveau: true, niveau }, undefined, true).msDecisions);
  ms.sort((a, b) => a - b);
  const moyenne = ms.reduce((s, x) => s + x, 0) / ms.length;
  console.log(`${niveau.padEnd(6)} | ${String(ms.length).padEnd(9)} | ${moyenne.toFixed(2).padEnd(7)} | ${ms[Math.floor(ms.length * 0.99)].toFixed(2).padEnd(15)} | ${ms[ms.length - 1].toFixed(2)}`);
}
