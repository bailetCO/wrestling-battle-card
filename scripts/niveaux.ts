// Mesure le taux de victoire d'un joueur simulé contre les 3 niveaux de l'ordinateur.
// Usage : npm run niveaux -- [combats par case] [--hors-monde] [--sans-fuite]
//
// 1. Combats du MONDE OUVERT (le cerveau, src/moteur/cerveau.ts) : trois joueurs simulés (au hasard, à habitudes,
//    expérimenté : voir scripts/outils-mesure.ts) contre les trois niveaux, AVANT (l'ancien ordinateur dans le même
//    combat) et APRÈS (le cerveau). Cibles de Corentin (10/12/2026) pour le joueur expérimenté : 80 % / 60 % / 45 %.
//    Puis le niveau « expert » (le cerveau à pleine puissance : Toto, le dernier gardien), sans cible.
//    Le joueur expérimenté fuit au dernier tour d'une période quand il mène ; --sans-fuite : l'ancien joueur
//    expérimenté, qui défendait seulement (pour comparer).
// 2. Avec --hors-monde : le tableau d'origine (ancien ordinateur, combats hors du monde), qui n'a pas changé.
// Les cartes sont tirées au hasard des deux côtés ; les graines sont fixes (1000, 1001…) : deux lancers donnent les
// mêmes chiffres.

import { spawn } from 'node:child_process';
import { cpus } from 'node:os';
import { LUTTEURS, REGLES, ACTIONS } from '../src/moteur/config';
import { actionsJouables, apercuInitiative, creerCombat, jouerTour, souffleDispo } from '../src/moteur/combat';
import { choixAleatoire, choixFort, choixOrdinateur, reactionOrdinateur, reagirInitiative, type Niveau } from '../src/moteur/ia';
import { creerHasard, choisirParmi, type Hasard } from '../src/moteur/hasard';
import type { Choix, EtatCombat, Famille, Joueur } from '../src/moteur/types';
import type { NiveauCerveau } from '../src/moteur/cerveau';
import { NOM_PROFIL, PROFILS, reglerProfil, tauxVictoire, type Profil } from './outils-mesure';

const args = process.argv.slice(2);
const n = Number(args.find((x) => /^\d+$/.test(x)) ?? 2000);
const NIVEAUX: Niveau[] = ['facile', 'normal', 'fort'];
const pct = (x: number) => `${(x * 100).toFixed(1)} %`;
const sansFuite = args.includes('--sans-fuite');
if (sansFuite) reglerProfil({ fuir: false });

// ---------- Une case (lancée dans un processus à part, pour mesurer plusieurs cases en même temps) ----------
if (args[0] === '--case') {
  const [, profil, niveau, qui, combats] = args;
  console.log(JSON.stringify({ profil, niveau, qui, taux: tauxVictoire(Number(combats), profil as Profil, { cerveau: qui === 'cerveau', niveau: niveau as NiveauCerveau }) }));
  process.exit(0);
}

interface Case { profil: Profil; niveau: NiveauCerveau; qui: 'ancien' | 'cerveau'; taux: number }
function mesurerCase(profil: Profil, niveau: NiveauCerveau, qui: 'ancien' | 'cerveau'): Promise<Case> {
  return new Promise((ok, ko) => {
    const p = spawn(process.execPath, [...process.execArgv, process.argv[1], '--case', profil, niveau, qui, String(n), ...(sansFuite ? ['--sans-fuite'] : [])]);
    let sortie = '';
    p.stdout.on('data', (d) => (sortie += d));
    p.stderr.on('data', (d) => process.stderr.write(d));
    p.on('close', (code) => (code === 0 ? ok(JSON.parse(sortie)) : ko(new Error(`case ${profil}/${niveau}/${qui} : code ${code}`))));
  });
}

async function tableauMonde() {
  const aFaire: [Profil, NiveauCerveau, 'ancien' | 'cerveau'][] = [];
  for (const qui of ['ancien', 'cerveau'] as const) for (const niveau of NIVEAUX) for (const profil of PROFILS) aFaire.push([profil, niveau, qui]);
  for (const profil of PROFILS) aFaire.push([profil, 'expert', 'cerveau']); // l'expert n'existe que pour le cerveau
  const faites: Case[] = [];
  let i = 0;
  const ouvrier = async () => { while (i < aFaire.length) { const c = aFaire[i++]; faites.push(await mesurerCase(...c)); } };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(cpus().length, 8)) }, ouvrier));
  const taux = (profil: Profil, niveau: NiveauCerveau, qui: string) => faites.find((c) => c.profil === profil && c.niveau === niveau && c.qui === qui)!.taux;
  const cible: Record<Niveau, string> = { facile: '80 %', normal: '60 %', fort: '45 %' };
  console.log(`\nCombats du monde ouvert : taux de victoire du JOUEUR simulé (${n} combats par case, cartes au hasard des deux côtés)`);
  console.log('avant = l\'ancien ordinateur ; après = le cerveau ; cible = pour le joueur expérimenté');
  console.log(sansFuite ? 'joueur expérimenté SANS la Fuite (ancien joueur simulé)\n' : 'le joueur expérimenté fuit au dernier tour d\'une période quand il mène ; l\'adversaire ne fuit jamais\n');
  console.log(`Niveau     | ${PROFILS.map((p) => `Joueur ${NOM_PROFIL[p]} (avant → après)`.padEnd(36)).join(' | ')} | Cible`);
  for (const niveau of NIVEAUX) {
    console.log(`${niveau.padEnd(10)} | ${PROFILS.map((p) => `${pct(taux(p, niveau, 'ancien'))} → ${pct(taux(p, niveau, 'cerveau'))}`.padEnd(36)).join(' | ')} | ${cible[niveau]}`);
  }
  // L'expert : le cerveau à pleine puissance (REGLES.cerveau.niveauExpert : Toto, le dernier gardien). Pas d'« avant ».
  console.log(`${'expert'.padEnd(10)} | ${PROFILS.map((p) => `— → ${pct(taux(p, 'expert', 'cerveau'))}`.padEnd(36)).join(' | ')} | aucune (pleine puissance)`);
}

// ---------- Le tableau d'origine : ancien ordinateur, hors du monde (inchangé) ----------

type ProfilAncien = 'hasard' | 'habitudes' | 'experimente';
function choixJoueurAncien(e: EtatCombat, j: Joueur, h: Hasard, profil: ProfilAncien, prefere: Famille): Choix {
  if (souffleDispo(e, j) && e.joueurs[j].endurance < REGLES.ia.seuilSouffle) return { action: 'souffle' };
  if (profil === 'hasard') return choixAleatoire(e, j, h);
  if (profil === 'experimente') return choixFort(e, j, h);
  const jouables = actionsJouables(e, j);
  const favoris = jouables.filter((a) => ACTIONS[a].famille === prefere);
  if (favoris.length && h() < 0.5) return { action: choisirParmi(h, favoris), speciale: false };
  return choixAleatoire(e, j, h);
}

function mesurerAncien(profil: ProfilAncien, niveau: Niveau, rapide = false): number {
  let gagnes = 0;
  const familles: Famille[] = ['attaque', 'defense', 'contre', 'feinte'];
  for (let i = 0; i < n; i++) {
    const h = creerHasard(1000 + i);
    const a = choisirParmi(h, LUTTEURS), b = choisirParmi(h, LUTTEURS);
    const prefere = choisirParmi(h, familles);
    let e = creerCombat(a, b, { rapide });
    while (!e.termine) {
      let moi = choixJoueurAncien(e, 0, h, profil, prefere);
      let ordi = choixOrdinateur(e, 1, h, niveau);
      if (apercuInitiative(e, 0, ordi.action, h)) {
        moi = profil === 'experimente' ? reactionOrdinateur(e, 0, moi, ordi, h, 'fort') : reagirInitiative(e, 0, moi, h, 'normal');
      }
      if (apercuInitiative(e, 1, moi.action, h)) ordi = reactionOrdinateur(e, 1, ordi, moi, h, niveau);
      e = jouerTour(e, moi, ordi, h);
    }
    if (e.vainqueur === 0) gagnes++;
  }
  return gagnes / n;
}

function tableauHorsMonde() {
  console.log(`\nHors du monde ouvert, ancien ordinateur (${n} combats par case, cartes au hasard des deux côtés)\n`);
  console.log('Ordinateur | Joueur au hasard | Joueur à habitudes | Joueur expérimenté | Visé');
  const vise: Record<Niveau, string> = { facile: '≈ 70 % (débutant)', normal: '≈ 50 %', fort: '≈ 40 % (expérimenté)' };
  for (const niv of NIVEAUX) {
    console.log(`${niv.padEnd(10)} | ${pct(mesurerAncien('hasard', niv)).padEnd(16)} | ${pct(mesurerAncien('habitudes', niv)).padEnd(18)} | ${pct(mesurerAncien('experimente', niv)).padEnd(18)} | ${vise[niv]}`);
  }
  console.log(`\nCombat rapide, ordinateur normal : joueur au hasard ${pct(mesurerAncien('hasard', 'normal', true))}`);
}

if (args.includes('--hors-monde')) tableauHorsMonde();
else await tableauMonde();
