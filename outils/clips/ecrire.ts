// Écrit dans src/moteur/clips-releves.ts les poses des prises relevées sur vidéo (lot 1). Usage : npx tsx outils/clips/ecrire.ts
// Puis : npx tsx outils/clips/cuire.ts. Les angles en degrés sont dans outils/clips/<prise>.ts ; ce fichier les traduit.
// Une nouvelle prise : son fichier, sa ligne dans PRISES, et ses deux repères dans clips-releves.ts. Les effets vont dans config.ts (REGLES.combat3d.impact).
import { readFileSync, writeFileSync } from 'node:fs';
import * as doubleJambe from './double-jambe';
import * as simpleJambe from './simple-jambe';
import { TOURNER, RENVERSER } from './simple-jambe-finitions';
import * as ceintureArriere from './ceinture-arriere';
import * as arrache from './arrache';
import * as tourDeHanche from './tour-de-hanche';
import * as brasRoule from './bras-roule';
import * as sprawl from './sprawl';
import * as pousseeTirer from './poussee-tirer';
import * as pousseeRotation from './poussee-rotation';
import * as pousseeRepousser from './poussee-repousser';
import * as pousseeSubir from './poussee-subir';
import * as pousseeBras from './poussee-bras';
import * as pousseeBas from './poussee-bas';
import * as souleve from './souleve';
import * as gardeBase from './garde-base';
import * as gardeAvancer from './garde-avancer';
import * as gardeTourner from './garde-tourner';
import * as entreeSalut from './entree-salut';
import * as entreeBras from './entree-bras';
import * as entreeDoigt from './entree-doigt';
import * as entreeRoue from './entree-roue';
import * as entreeDoubleRoue from './entree-double-roue';
import * as victoireBras from './victoire-bras';
import * as victoireSol from './victoire-sol';
import * as victoirePoings from './victoire-poings';
import * as victoireAppel from './victoire-appel';
import * as victoireAcrobatie from './victoire-acrobatie';
import * as defaiteDos from './defaite-dos';
import * as defaiteGenoux from './defaite-genoux';
import * as defaiteEffondre from './defaite-effondre';
import * as sumoShiko from './sumo-shiko';
import * as sumoShikoHaut from './sumo-shiko-haut';
import * as sumoDepart from './sumo-depart';
import * as sumoPoussees from './sumo-poussees';
import * as laambEntree from './laamb-entree';
import * as laambDanse from './laamb-danse';
import * as laambFrappe from './laamb-frappe';
import { CLIPS_SOL } from './sol';
import type { Effets, Prise } from './releve';

const PRISES: Record<string, Prise> = { 'double-jambe': doubleJambe, 'simple-jambe': simpleJambe, 'simple-jambe-tourner': TOURNER, 'simple-jambe-renverser': RENVERSER, 'ceinture-arriere': ceintureArriere, 'arrache': arrache, 'tour-de-hanche': tourDeHanche, 'bras-roule': brasRoule, 'sprawl': sprawl, 'poussee-tirer': pousseeTirer, 'poussee-rotation': pousseeRotation, 'poussee-repousser': pousseeRepousser, 'poussee-subir': pousseeSubir, 'poussee-bras': pousseeBras, 'poussee-bas': pousseeBas, 'souleve': souleve, 'garde-base': gardeBase, 'garde-avancer': gardeAvancer, 'garde-tourner': gardeTourner, 'entree-salut': entreeSalut, 'entree-bras': entreeBras, 'entree-doigt': entreeDoigt, 'entree-roue': entreeRoue, 'entree-double-roue': entreeDoubleRoue, 'victoire-bras': victoireBras, 'victoire-sol': victoireSol, 'victoire-poings': victoirePoings, 'victoire-appel': victoireAppel, 'victoire-acrobatie': victoireAcrobatie, 'defaite-dos': defaiteDos, 'defaite-genoux': defaiteGenoux, 'defaite-effondre': defaiteEffondre, 'sumo-shiko': sumoShiko, 'sumo-shiko-haut': sumoShikoHaut, 'sumo-depart': sumoDepart, 'sumo-poussees': sumoPoussees, 'laamb-entree': laambEntree, 'laamb-danse': laambDanse, 'laamb-frappe': laambFrappe,
  // Le combat au sol (24/12/2026) : ses positions et ses passages, tous dans sol.ts.
  ...CLIPS_SOL };
const js = (o: unknown): string => Array.isArray(o) ? `[${o.map(js).join(', ')}]` : o && typeof o === 'object'
  ? `{ ${Object.entries(o).map(([k, v]) => `${k}: ${js(v)}`).join(', ')} }` : typeof o === 'string' ? `'${o}'` : String(Object.is(o, -0) ? 0 : o);
const P = '    ', fichier = 'src/moteur/clips-releves.ts', reglages = 'src/moteur/config.ts';
let s = readFileSync(fichier, 'utf8');
for (const [prise, { solo, auSol, appuis, branche, mains, meneur, poses }] of Object.entries(PRISES)) {
  const texte = [...(solo ? [`${P}solo: true,`] : []), ...(auSol ? [`${P}auSol: true,`] : []), ...(appuis ? [`${P}appuis: true,`] : []), `${P}branche: ${branche},`, `${P}meneur: ${js(meneur)},`, `${P}mains: [`, ...mains.map((m) => `${P}  ${js(m)},`), `${P}],`, `${P}poses: {`,
    ...Object.entries(poses).flatMap(([v, cles]) => [`${P}  ${v}: [`, ...cles.map((c) => `${P}    { t: ${c.t}, attaquant: ${js(c.attaquant)}${c.defenseur ? `,\n${P}      defenseur: ${js(c.defenseur)}` : ''} },`), `${P}  ],`]), `${P}},`].join('\n');
  const debut = `// <${prise} : écrit par outils/clips/ecrire.ts>\n`, fin = `${P}// </${prise}>`; let i = s.indexOf(debut), j = s.indexOf(fin);
  if (i < 0 && prise in CLIPS_SOL) { s = s.replace(/\n\} as Record<string, ActionClip>;/, `\n  '${prise}': {\n${P}${debut}${fin}\n  },\n} as Record<string, ActionClip>;`); i = s.indexOf(debut); j = s.indexOf(fin); }
  if (i < 0 || j < 0) throw new Error(`${prise} : repères introuvables dans ${fichier}`);
  s = s.slice(0, i + debut.length) + texte + '\n' + s.slice(j);
  console.log(`${fichier} : ${prise} écrite`);
}
writeFileSync(fichier, s);
s = readFileSync(reglages, 'utf8');
// Les effets (impacts, ralentis, vues élargies) : un tableau par effet, une ligne par prise.
const E = '      ', debutE = '// <effets : écrit par outils/clips/ecrire.ts>\n', a = s.indexOf(debutE), b = s.indexOf(`${E}// </effets>`);
if (a < 0 || b < 0) throw new Error('effets : repères introuvables dans config.ts');
const tableau = (nom: keyof Effets, type: string) => [`${E}${nom}: {`, ...Object.entries(PRISES).filter(([, x]) => x.effets[nom]).map(([prise, x]) => `${E}  '${prise}': ${js(x.effets[nom])},`), `${E}} as Record<string, Record<string, ${type}>>,`];
s = s.slice(0, a + debutE.length) + [...tableau('instants', 'number[]'), ...tableau('ralentis', '[number, number, number][]'), ...tableau('vues', '[number, number, number][]')].join('\n') + '\n' + s.slice(b);
writeFileSync(reglages, s);
