// Le Tapis Libre joué par des robots : la part de victoires de chaque façon de jouer contre l'ordinateur, par niveau.
// Usage : npx tsx scripts/tapis-libre.ts [combats] [libre|folk|reflexe]
import { REGLES } from '../src/moteur/config';
import { ROBOTS, serie } from '../src/moteur/tapis-libre-robots';
const n = Number(process.argv[2] ?? 60), mode = process.argv[3] === 'folk' ? 'folk' : process.argv[3] === 'reflexe' ? 'reflexe' : 'libre';
for (const nom of Object.keys(ROBOTS).filter((x) => (mode === 'reflexe') === x.startsWith('reflexe'))) {
  const l = REGLES.combat3d.tapisLibre.niveaux.map((_, niv) => { const s = serie(nom, niv, n, 1, mode); return `N${niv + 1} ${(s.victoires * 100).toFixed(0).padStart(3)} % (${s.points[0].toFixed(1)}-${s.points[1].toFixed(1)}, ${s.dureeS.toFixed(0)} s, ${Object.entries(s.fins).map(([k, v]) => `${k} ${v}`).join(' ')})`; });
  console.log(nom.padEnd(20), l.join(' | '));
}
