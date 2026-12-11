// Mesure du combat au chrono (tapis 3D) : le joueur simulé contre les niveaux de l'ordinateur.
// Usage : npm run tapis -- [combats par niveau]   (300 par défaut ; graines fixes : deux lancers donnent les mêmes chiffres)
// Cibles de Corentin pour le joueur qui sait jouer : 80 % contre le facile, 60 % contre le normal, 45 % contre le fort.
// Et un combat qui dure : des périodes qui vont le plus souvent au bout de leurs 45 s, une dizaine d'échanges chacune.

import { spawn } from 'node:child_process';
import type { NiveauCerveau } from '../src/moteur/cerveau';
import { REGLES } from '../src/moteur/config';
import { combatTapis, type ResultatTapis } from './outils-mesure-tapis';

const args = process.argv.slice(2);
const n = Number(args.find((x) => /^\d+$/.test(x)) ?? 300);
const NIVEAUX: NiveauCerveau[] = ['facile', 'normal', 'fort', 'expert'];
const CIBLE: Record<string, string> = { facile: '80 %', normal: '60 %', fort: '45 %', expert: '—' };

// Essais de réglage : --reprise=1.5 change REGLES.combatChrono.repriseS pour cette mesure seulement.
const reprise = args.find((x) => x.startsWith('--reprise='));
if (reprise) (REGLES.combatChrono as { repriseS: number }).repriseS = Number(reprise.split('=')[1]);

if (args[0] === '--case') {
  const [, niveau, combats] = args;
  const r: ResultatTapis[] = [];
  for (let i = 0; i < Number(combats); i++) r.push(combatTapis(1000 + i, niveau as NiveauCerveau));
  const moy = (f: (x: ResultatTapis) => number) => r.reduce((s, x) => s + f(x), 0) / r.length;
  console.log(JSON.stringify({
    niveau, victoires: moy((x) => +x.gagne), duree: moy((x) => x.duree), periodes: moy((x) => x.periodes),
    echangesParPeriode: moy((x) => x.echanges) / moy((x) => x.periodes), auTemps: moy((x) => x.auTemps) / moy((x) => x.periodes),
    tombes: moy((x) => +x.tombe), sortiesJ: moy((x) => x.sorties[0]), sortiesO: moy((x) => x.sorties[1]),
    passJ: moy((x) => x.passivites[0]), passO: moy((x) => x.passivites[1]), ratesJ: moy((x) => x.sansReponse[0]), ratesO: moy((x) => x.sansReponse[1]),
    souJ: moy((x) => x.souffles[0]), souO: moy((x) => x.souffles[1]), puniJ: moy((x) => x.soufflesPunis[0]), puniO: moy((x) => x.soufflesPunis[1]),
    lutJ: moy((x) => x.luttes[0]), lutO: moy((x) => x.luttes[1]),
  }));
  process.exit(0);
}

const mesurer = (niveau: string): Promise<Record<string, number>> => new Promise((ok, ko) => {
  const p = spawn(process.execPath, [...process.execArgv, process.argv[1], '--case', niveau, String(n), ...(reprise ? [reprise] : [])]);
  let s = '';
  p.stdout.on('data', (d) => (s += d));
  p.stderr.on('data', (d) => process.stderr.write(d));
  p.on('close', (code) => (code === 0 ? ok(JSON.parse(s)) : ko(new Error(`${niveau} : code ${code}`))));
});

const f = (x: number, d = 1) => x.toFixed(d).replace('.', ',');
const res = await Promise.all(NIVEAUX.map(mesurer));
console.log(`\nCombat au chrono : le joueur simulé contre l'ordinateur (${n} combats par niveau, cartes au hasard des deux côtés ; reprise ${REGLES.combatChrono.repriseS} s)\n`);
console.log('| Niveau | Victoires du joueur | Cible | Durée | Échanges par période | Périodes finies au temps | Combats finis par tombé |');
console.log('|---|---|---|---|---|---|---|');
for (const r of res) console.log(`| ${r.niveau} | ${f(r.victoires * 100)} % | ${CIBLE[r.niveau as unknown as string]} | ${f(r.duree, 0)} s | ${f(r.echangesParPeriode)} | ${f(r.auTemps * 100, 0)} % | ${f(r.tombes * 100, 0)} % |`);
console.log('\nPar combat : points gagnés grâce à une sortie de zone de l\'autre, à sa passivité, et fenêtres de réponse manquées\n');
console.log('| Niveau | Sorties (pour le joueur / pour l\'ordi) | Passivités (pour le joueur / pour l\'ordi) | Réponses manquées (joueur / ordi) |');
console.log('|---|---|---|---|');
for (const r of res) console.log(`| ${r.niveau} | ${f(r.sortiesJ, 2)} / ${f(r.sortiesO, 2)} | ${f(r.passJ, 2)} / ${f(r.passO, 2)} | ${f(r.ratesJ, 2)} / ${f(r.ratesO, 2)} |`);
console.log('\nPar combat : Seconds souffles pris (dont attaqués pendant le souffle) et Luttes jouées\n');
console.log('| Niveau | Second souffle du joueur (dont puni) | Second souffle de l\'ordi (dont puni) | Luttes (joueur / ordi) |');
console.log('|---|---|---|---|');
for (const r of res) console.log(`| ${r.niveau} | ${f(r.souJ, 2)} (${f(r.puniJ, 2)}) | ${f(r.souO, 2)} (${f(r.puniO, 2)}) | ${f(r.lutJ, 2)} / ${f(r.lutO, 2)} |`);
