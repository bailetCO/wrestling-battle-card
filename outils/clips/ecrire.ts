// Écrit dans src/moteur/config.ts les poses des prises relevées sur vidéo (lot 1). Usage : npx tsx outils/clips/ecrire.ts
// Puis : npx tsx outils/clips/cuire.ts. Les angles en degrés sont dans outils/clips/<prise>.ts ; ce fichier les traduit.
// Une nouvelle prise : son fichier, sa ligne dans PRISES, et ses deux repères dans config.ts (REGLES.combat3d.clips.actions).
import { readFileSync, writeFileSync } from 'node:fs';
import * as doubleJambe from './double-jambe';
import * as simpleJambe from './simple-jambe';

const PRISES = { 'double-jambe': doubleJambe, 'simple-jambe': simpleJambe };
const js = (o: unknown): string => Array.isArray(o) ? `[${o.map(js).join(', ')}]` : o && typeof o === 'object'
  ? `{ ${Object.entries(o).map(([k, v]) => `${k}: ${js(v)}`).join(', ')} }` : typeof o === 'string' ? `'${o}'` : String(Object.is(o, -0) ? 0 : o);
const P = '          ', fichier = 'src/moteur/config.ts';
let s = readFileSync(fichier, 'utf8');
for (const [prise, { branche, mains, poses }] of Object.entries(PRISES)) {
  const texte = [`${P}branche: ${branche},`, `${P}mains: [`, ...mains.map((m) => `${P}  ${js(m)},`), `${P}],`, `${P}poses: {`,
    ...Object.entries(poses).flatMap(([v, cles]) => [`${P}  ${v}: [`, ...cles.map((c) => `${P}    { t: ${c.t}, attaquant: ${js(c.attaquant)},\n${P}      defenseur: ${js(c.defenseur)} },`), `${P}  ],`]), `${P}},`].join('\n');
  const debut = `// <${prise} : écrit par outils/clips/ecrire.ts>\n`, fin = `${P}// </${prise}>`, i = s.indexOf(debut), j = s.indexOf(fin);
  if (i < 0 || j < 0) throw new Error(`${prise} : repères introuvables dans config.ts`);
  s = s.slice(0, i + debut.length) + texte + '\n' + s.slice(j);
  console.log(`config.ts : ${prise} écrite`);
}
writeFileSync(fichier, s);
