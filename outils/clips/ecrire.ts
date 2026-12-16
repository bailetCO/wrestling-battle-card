// Écrit dans src/moteur/config.ts les poses des prises relevées sur vidéo (lot 1). Usage : npx tsx outils/clips/ecrire.ts
// Puis : npx tsx outils/clips/cuire.ts. Les angles en degrés sont dans outils/clips/<prise>.ts ; ce fichier les traduit.
// Une nouvelle prise : son fichier, sa ligne dans PRISES, et ses deux repères dans config.ts (REGLES.combat3d.clips.actions).
import { readFileSync, writeFileSync } from 'node:fs';
import * as doubleJambe from './double-jambe';
import * as simpleJambe from './simple-jambe';
import type { Effets, Prise } from './releve';

const PRISES: Record<string, Prise> = { 'double-jambe': doubleJambe, 'simple-jambe': simpleJambe };
const js = (o: unknown): string => Array.isArray(o) ? `[${o.map(js).join(', ')}]` : o && typeof o === 'object'
  ? `{ ${Object.entries(o).map(([k, v]) => `${k}: ${js(v)}`).join(', ')} }` : typeof o === 'string' ? `'${o}'` : String(Object.is(o, -0) ? 0 : o);
const P = '          ', fichier = 'src/moteur/config.ts';
let s = readFileSync(fichier, 'utf8');
for (const [prise, { branche, mains, meneur, poses }] of Object.entries(PRISES)) {
  const texte = [`${P}branche: ${branche},`, `${P}meneur: ${js(meneur)},`, `${P}mains: [`, ...mains.map((m) => `${P}  ${js(m)},`), `${P}],`, `${P}poses: {`,
    ...Object.entries(poses).flatMap(([v, cles]) => [`${P}  ${v}: [`, ...cles.map((c) => `${P}    { t: ${c.t}, attaquant: ${js(c.attaquant)},\n${P}      defenseur: ${js(c.defenseur)} },`), `${P}  ],`]), `${P}},`].join('\n');
  const debut = `// <${prise} : écrit par outils/clips/ecrire.ts>\n`, fin = `${P}// </${prise}>`, i = s.indexOf(debut), j = s.indexOf(fin);
  if (i < 0 || j < 0) throw new Error(`${prise} : repères introuvables dans config.ts`);
  s = s.slice(0, i + debut.length) + texte + '\n' + s.slice(j);
  console.log(`config.ts : ${prise} écrite`);
}
// Les effets (impacts, ralentis, vues élargies) : un tableau par effet, une ligne par prise.
const E = '      ', debutE = '// <effets : écrit par outils/clips/ecrire.ts>\n', a = s.indexOf(debutE), b = s.indexOf(`${E}// </effets>`);
if (a < 0 || b < 0) throw new Error('effets : repères introuvables dans config.ts');
const tableau = (nom: keyof Effets, type: string) => [`${E}${nom}: {`, ...Object.entries(PRISES).filter(([, x]) => x.effets[nom]).map(([prise, x]) => `${E}  '${prise}': ${js(x.effets[nom])},`), `${E}} as Record<string, Record<string, ${type}>>,`];
s = s.slice(0, a + debutE.length) + [...tableau('instants', 'number[]'), ...tableau('ralentis', '[number, number, number][]'), ...tableau('vues', '[number, number, number][]')].join('\n') + '\n' + s.slice(b);
writeFileSync(fichier, s);
