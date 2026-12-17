// Range chaque prise jouable en clip à deux dans son fichier (combats 3D, lot 0). Usage : npx tsx outils/clips/cuire.ts [prise…]
// → public/clips/<prise>.json. À relancer après un changement des poses (clips-releves.ts) : un test le vérifie.
import { writeFileSync, mkdirSync } from 'node:fs';
import { REGLES } from '../../src/moteur/config';
import { ACTIONS } from '../../src/moteur/clips-releves';
import { cuireClip } from '../../src/moteur/clip-fichier';

mkdirSync('public/clips', { recursive: true });
const voulues = process.argv.slice(2);
for (const action of Object.keys(ACTIONS).filter((a) => !voulues.length || voulues.includes(a))) {
  const f = cuireClip(action, REGLES.combat3d.fichiers.ecartDepart);
  if (!f) { console.log(`${action} : pas de poses, ignorée`); continue; }
  const texte = JSON.stringify(f) + '\n';
  writeFileSync(`public/clips/${action}.json`, texte);
  console.log(`${action} : ${(texte.length / 1024).toFixed(1)} Ko`);
}
