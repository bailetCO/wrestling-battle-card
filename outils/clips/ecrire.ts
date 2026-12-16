// Écrit dans src/moteur/config.ts les poses d'une prise relevées sur vidéo (lot 1). Usage : npx tsx outils/clips/ecrire.ts
// Puis : npx tsx outils/clips/cuire.ts. Les angles en degrés sont dans outils/clips/<prise>.ts ; ce fichier les traduit.
import { readFileSync, writeFileSync } from 'node:fs';
import { branche, mains, poses } from './double-jambe';

const js = (o: unknown): string => Array.isArray(o) ? `[${o.map(js).join(', ')}]` : o && typeof o === 'object'
  ? `{ ${Object.entries(o).map(([k, v]) => `${k}: ${js(v)}`).join(', ')} }` : typeof o === 'string' ? `'${o}'` : String(Object.is(o, -0) ? 0 : o);
const P = '          ';
const texte = [`${P}branche: ${branche},`, `${P}mains: [`, ...mains.map((m) => `${P}  ${js(m)},`), `${P}],`, `${P}poses: {`,
  ...Object.entries(poses).flatMap(([v, cles]) => [`${P}  ${v}: [`, ...cles.map((c) => `${P}    { t: ${c.t}, attaquant: ${js(c.attaquant)},\n${P}      defenseur: ${js(c.defenseur)} },`), `${P}  ],`]), `${P}},`].join('\n');
const fichier = 'src/moteur/config.ts', debut = '// <double-jambe : écrit par outils/clips/ecrire.ts>\n', fin = `${P}// </double-jambe>`;
const s = readFileSync(fichier, 'utf8'), i = s.indexOf(debut), j = s.indexOf(fin);
if (i < 0 || j < 0) throw new Error('repères introuvables dans config.ts');
writeFileSync(fichier, s.slice(0, i + debut.length) + texte + '\n' + s.slice(j));
console.log('config.ts : double-jambe écrite');
