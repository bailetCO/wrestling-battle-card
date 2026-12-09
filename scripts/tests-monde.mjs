// Les tests utiles au monde ouvert (Corentin, 10/12/2026) : tous les tests, sauf ceux qui ne concernent que l'ancien
// jeu (liste dans tests/ancien-jeu.txt). Aucun fichier n'est retiré : `npm test` lance toujours tout (l'autre
// discussion Claude Code, sur main, en a besoin). Classement expliqué : docs/monde-ouvert/tests.md.
import { readdirSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const ancien = new Set(readFileSync('tests/ancien-jeu.txt', 'utf8').split('\n').map((l) => l.replace(/#.*/, '').trim()).filter(Boolean));
const fichiers = readdirSync('tests').filter((f) => f.endsWith('.test.ts') && !ancien.has(f.replace('.test.ts', ''))).map((f) => `tests/${f}`);
console.log(`Tests du monde ouvert : ${fichiers.length} fichiers (${ancien.size} de l'ancien jeu laissés de côté).`);
const r = spawnSync('npx', ['tsx', '--test', ...fichiers], { stdio: 'inherit' });
process.exit(r.status ?? 1);
