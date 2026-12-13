// Mesure la force de chaque style de lutte et de chaque adversaire du monde ouvert (le cerveau, src/moteur/cerveau.ts).
// Usage : npm run styles -- [combats par case]
//
// 1. Par style : le joueur expérimenté simulé contre le cerveau, à chaque niveau, avec ce style (cartes au hasard des
//    deux côtés). Un style doit rester proche du style « équilibré » du même niveau : il change la façon de lutter,
//    pas la force.
// 2. Par personnage : le joueur expérimenté (carte au hasard) contre la carte du personnage, à son niveau, avec son
//    style puis sans (équilibré). L'écart dit ce que le style lui coûte ou lui rapporte.
// Graines fixes : deux lancers donnent les mêmes chiffres.

import { spawn } from 'node:child_process';
import { cpus } from 'node:os';
import { REGLES, avecGrade, trouverLutteur } from '../src/moteur/config';
import { creerHasard, choisirParmi } from '../src/moteur/hasard';
import { LUTTEURS } from '../src/moteur/config';
import { NIVEAUX_CERVEAU, niveauCerveauMonde, type NiveauCerveau } from '../src/moteur/cerveau';
import type { Niveau } from '../src/moteur/ia';
import { STYLES_LUTTE, nomStyle, styleAdversaireMonde, type StyleLutte } from '../src/moteur/styles';
import { combatMonde } from './outils-mesure';

const args = process.argv.slice(2);
const n = Number(args.find((x) => /^\d+$/.test(x)) ?? 1000);
const NIVEAUX: NiveauCerveau[] = NIVEAUX_CERVEAU; // facile, normal, fort, et l'expert (Toto, le dernier gardien)
const pct = (x: number) => `${(x * 100).toFixed(1)} %`;

// Les adversaires du monde ouvert : qui, sa carte, son niveau, le grade de sa carte. Ceux de
// REGLES.cerveau.niveauExpert luttent en expert, quel que soit le niveau écrit sur leur ligne.
interface Adversaire { nom: string; qui: string | null; carte: string; niveau: NiveauCerveau; grade: number }
function adversaires(): Adversaire[] {
  const R = REGLES;
  const liste: Adversaire[] = [];
  for (const niveau of ['facile', 'normal', 'fort'] as Niveau[]) liste.push({ nom: `Malik (${niveau})`, qui: 'malik', carte: R.malik.carte, niveau, grade: 1 });
  for (const p of R.rivalMonde.paliers) liste.push({ nom: `${R.rivalMonde.nom}, le Rival (${p.niveau}, grade ${p.grade})`, qui: 'rival', carte: p.carte, niveau: p.niveau as Niveau, grade: p.grade });
  liste.push({ nom: R.toto.nom, qui: 'toto', carte: R.toto.duel.carte, niveau: R.toto.duel.niveau, grade: R.toto.duel.grade });
  for (const ev of Object.values(R.coureur.evenements)) liste.push({ nom: R.coureur.nom, qui: 'coureur', carte: ev.carte, niveau: ev.niveau as Niveau, grade: ev.grade });
  for (const pont of Object.values(R.ponts)) for (const g of pont.gardiens) liste.push({ nom: g.nom, qui: g.perso, carte: g.carte, niveau: g.niveau as Niveau, grade: g.grade });
  return liste.map((a) => ({ ...a, niveau: niveauCerveauMonde(a.qui, a.niveau as Niveau) }));
}

// ---------- Une case (processus à part) ----------
if (args[0] === '--case') {
  const [, niveau, style, carte, grade, combats] = args;
  const def = carte === '-' ? undefined : avecGrade(trouverLutteur(carte), Number(grade));
  let gagnes = 0;
  for (let i = 0; i < Number(combats); i++) {
    const cartes = def ? ([choisirParmi(creerHasard(77000 + i), LUTTEURS), def] as [typeof def, typeof def]) : undefined;
    if (combatMonde(1000 + i, 'experimente', { cerveau: true, niveau: niveau as NiveauCerveau, style: style as StyleLutte }, cartes).vainqueur === 0) gagnes++;
  }
  console.log(JSON.stringify(gagnes / Number(combats)));
  process.exit(0);
}

function mesurer(niveau: NiveauCerveau, style: StyleLutte, carte = '-', grade = 1): Promise<number> {
  return new Promise((ok, ko) => {
    const p = spawn(process.execPath, [...process.execArgv, process.argv[1], '--case', niveau, style, carte, String(grade), String(n)]);
    let sortie = '';
    p.stdout.on('data', (d) => (sortie += d));
    p.stderr.on('data', (d) => process.stderr.write(d));
    p.on('close', (code) => (code === 0 ? ok(JSON.parse(sortie)) : ko(new Error(`case ${niveau}/${style}/${carte} : code ${code}`))));
  });
}
async function enParallele<T>(taches: (() => Promise<T>)[]): Promise<T[]> {
  const res: T[] = new Array(taches.length);
  let i = 0;
  const ouvrier = async () => { while (i < taches.length) { const k = i++; res[k] = await taches[k](); } };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(cpus().length, 8)) }, ouvrier));
  return res;
}

const parStyle = await enParallele(STYLES_LUTTE.flatMap((s) => NIVEAUX.map((niv) => () => mesurer(niv, s))));
console.log(`\nForce de chaque style : taux de victoire du joueur expérimenté (${n} combats par case, cartes au hasard)\n`);
console.log(`${'Style'.padEnd(12)} | ${NIVEAUX.map((x) => x.padEnd(8)).join(' | ')}`);
STYLES_LUTTE.forEach((s, i) => console.log(`${nomStyle(s).padEnd(12)} | ${NIVEAUX.map((_, k) => pct(parStyle[i * NIVEAUX.length + k]).padEnd(8)).join(' | ')}`));

const liste = adversaires();
const parPerso = await enParallele(liste.flatMap((a) => {
  const style = styleAdversaireMonde(a.qui, avecGrade(trouverLutteur(a.carte), a.grade));
  return [() => mesurer(a.niveau, style, a.carte, a.grade), () => mesurer(a.niveau, 'equilibre', a.carte, a.grade)];
}));
console.log(`\nChaque adversaire du monde : taux de victoire du joueur expérimenté (${n} combats, sa carte tirée au hasard)\n`);
console.log(`${'Adversaire'.padEnd(44)} | ${'Style'.padEnd(10)} | Niveau | Avec son style | Sans style | Écart`);
liste.forEach((a, i) => {
  const style = styleAdversaireMonde(a.qui, avecGrade(trouverLutteur(a.carte), a.grade));
  const avec = parPerso[2 * i], sans = parPerso[2 * i + 1];
  console.log(`${a.nom.padEnd(44)} | ${nomStyle(style).padEnd(10)} | ${a.niveau.padEnd(6)} | ${pct(avec).padEnd(14)} | ${pct(sans).padEnd(10)} | ${((avec - sans) * 100).toFixed(1)} pts`);
});
