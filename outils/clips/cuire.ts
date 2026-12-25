// Range chaque prise jouable en clip à deux dans son fichier (combats 3D, lot 0). Usage : npx tsx outils/clips/cuire.ts [prise…]
// → public/clips/<prise>.json. À relancer après un changement des poses (clips-releves.ts) : un test le vérifie.
// Puis, toujours, la table des bassins du Tapis Libre (WBC-06, 22/12/2026) → src/moteur/bassins-cuits.ts : les deux bassins aux
// instants où les règles posent une scène, calculés ici une fois au lieu de l'être pendant le combat (un test vérifie qu'elle est à
// jour). Pour ne refaire QUE cette table (quelques secondes, public/clips n'est pas touché) : npx tsx outils/clips/cuire.ts --bassins
import { writeFileSync, mkdirSync } from 'node:fs';
import { REGLES } from '../../src/moteur/config';
import { ACTIONS } from '../../src/moteur/clips-releves';
import { cuireClip } from '../../src/moteur/clip-fichier';
import { bassinsCalcules, cleBassins, instantsDesScenes, porteCalcule, prisesQuiMarquent } from '../../src/moteur/tapis-libre';

const args = process.argv.slice(2), seulsBassins = args.includes('--bassins'), voulues = args.filter((a) => a !== '--bassins');
if (!seulsBassins) {
  mkdirSync('public/clips', { recursive: true });
  for (const action of Object.keys(ACTIONS).filter((a) => !voulues.length || voulues.includes(a))) {
    const f = cuireClip(action, REGLES.combat3d.fichiers.ecartDepart);
    if (!f) { console.log(`${action} : pas de poses, ignorée`); continue; }
    const texte = JSON.stringify(f) + '\n';
    writeFileSync(`public/clips/${action}.json`, texte);
    console.log(`${action} : ${(texte.length / 1024).toFixed(1)} Ko`);
  }
}

// La table des bassins. Les nombres sont écrits sans perte (JSON.stringify garde chaque double au bit près ; -0 à part).
const t0 = performance.now(), table = new Map<string, number[]>();
for (const [a, v, t] of instantsDesScenes()) {
  const cle = cleBassins(a, v, t), [p, q] = bassinsCalcules(a, v, t), b = [p.x, p.z, q.x, q.z];
  const deja = table.get(cle);
  if (deja && deja.some((x, i) => !Object.is(x, b[i]))) throw new Error(`deux instants différents sur la même clé : ${cle}`);
  if (b.some((x) => !Number.isFinite(x))) throw new Error(`bassin impossible : ${cle} ${b.join(' ')}`);
  table.set(cle, b);
}
const nombre = (x: number) => (Object.is(x, -0) ? '-0' : JSON.stringify(x));
const lignes = [...table.keys()].sort().map((k) => `  ${JSON.stringify(k)}: [${table.get(k)!.map(nombre).join(', ')}],`);
writeFileSync('src/moteur/bassins-cuits.ts', `// Fichier fabriqué par \`npx tsx outils/clips/cuire.ts\` (ou \`… cuire.ts --bassins\` pour ne refaire que lui) : ne pas le modifier à
// la main ; un test vérifie qu'il est à jour (tests/bassins-cuits.test.ts).
// Les bassins des deux lutteurs (x, z de l'attaquant puis du défenseur, en mètres, repère du clip) aux instants où les règles du
// Tapis Libre posent une scène (instantsDesScenes, tapis-libre.ts) : calculés ici une fois, au lieu de l'être au premier usage de
// chaque prise pendant le combat (WBC-06, 22/12/2026). Clé : « prise|issue|seconde du clip à 5 décimales » (cleBassins).
export const BASSINS_CUITS: Readonly<Record<string, readonly [number, number, number, number]>> = {
${lignes.join('\n')}
};
// La seconde du clip où celui qui subit la prise a les deux pieds en l'air, jusqu'à sa chute (porteCalcule) : passé cet instant, une prise
// qui sort du cercle va au bout et compte (Corentin, 24/12/2026). Clé : « prise|issue ».
export const PORTES_CUITES: Readonly<Record<string, number>> = {
${prisesQuiMarquent().map(([a, v]) => `  ${JSON.stringify(`${a}|${v}`)}: ${porteCalcule(a, v)},`).sort().join('\n')}
};
`);
console.log(`bassins : ${lignes.length} instants cuits en ${((performance.now() - t0) / 1000).toFixed(1)} s → src/moteur/bassins-cuits.ts`);
