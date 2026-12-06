// Équilibre des objets « un niveau = une puissance » (Corentin, 06/12/2026).
// Pour chaque objet, mesure le gain de victoires qu'il apporte (deux lutteurs forts, combats automatiques,
// mêmes tirages avec et sans l'objet) et cherche le chiffre de config.ts qui vise le gain de son niveau.
// Le script ne modifie rien : il affiche les chiffres conseillés, à recopier dans REGLES.objets.
//
//   npm run equilibrer-objets              (tous les objets ; environ 30 minutes)
//   npm run equilibrer-objets -- casque    (un seul objet)
//   COMBATS=10 npm run equilibrer-objets   (combats par paire de lutteurs ; plus = plus précis, plus long)
//   npm run equilibrer-objets -- --verifier (mesure seulement les chiffres actuels, sans rien chercher)

import { ACTIONS, LUTTEURS, REGLES, avecObjets, combatAuto, coutAction, creerCombat, type DefLutteur, type ObjetsCarte } from '../src/moteur';

const O = REGLES.objets as unknown as Record<string, number[]>;
const CIBLE = REGLES.equilibreObjets.gainVise; // points de victoire visés par niveau (I, II, III)
const N = Number(process.env.COMBATS ?? 8);
const ech = LUTTEURS.filter((_, i) => i % 6 === 0).slice(0, 20);
const adv = LUTTEURS.filter((_, i) => i % 6 === 3).slice(0, 20);

// Taux de victoire (en %) des lutteurs de l'échantillon, transformés par f.
function taux(f: (d: DefLutteur) => DefLutteur): number {
  let v = 0, t = 0;
  for (const d of ech) for (const o of adv) for (let k = 0; k < N; k++) {
    const a = k % 2 === 0; const moi = f(d);
    const { etat } = combatAuto(creerCombat(a ? moi : o, a ? o : moi), 500 + k * 7919 + t, [{ niveau: 'fort' }, { niveau: 'fort' }]);
    t++;
    if (etat.vainqueur != null && (etat.vainqueur === 0) === a) v++;
  }
  return (100 * v) / t;
}

// Ce qu'un joueur choisirait : le maillot sur sa case la plus chère, ou de la famille qui lui fait gagner le plus.
function meilleureCase(d: DefLutteur): number {
  let m = 0;
  d.actions.forEach((a, i) => { if (coutAction(d, a) > coutAction(d, d.actions[m])) m = i; });
  return m;
}
function meilleureFamille(d: DefLutteur): string {
  const total: Record<string, number> = {};
  for (const a of new Set([...d.actions, ...d.actionsPossibles])) total[ACTIONS[a].famille] = (total[ACTIONS[a].famille] ?? 0) + 1;
  return Object.entries(total).filter(([f]) => ['attaque', 'defense', 'contre', 'feinte'].includes(f)).sort((x, y) => y[1] - x[1])[0][0];
}
function objetPour(sorte: string, n: number, d: DefLutteur): ObjetsCarte {
  if (sorte === 'maillot') return O.maillotCase[n] > 0 ? { maillot: `maillot-attaque-${n}`, case: meilleureCase(d) } : { maillot: `maillot-${meilleureFamille(d)}-${n}` };
  if (sorte === 'casque' || sorte === 'ecouteurs') return { tete: `${sorte}-${n}` };
  if (sorte === 'chaussures') return { pieds: `chaussures-${n}` };
  return { outil: `${sorte}-${n}` };
}

// Réglage cherché pour chaque sorte : le tableau de config.ts, les bornes, entier ou non.
const REGLAGES: Record<string, { cle: string | ((n: number) => string); min: number; max: number; entier: boolean }> = {
  maillot: { cle: (n) => (n < 3 ? 'maillotCase' : 'maillotFamille'), min: 0, max: 4, entier: false },
  casque: { cle: 'casque', min: 0, max: 0.4, entier: false },
  ecouteurs: { cle: 'ecouteurs', min: 0, max: REGLES.precision.zoneVerte - REGLES.precision.zoneRouge, entier: false },
  chaussures: { cle: 'chaussures', min: 0, max: 0.4, entier: false },
  corde: { cle: 'corde', min: 0, max: 10, entier: false },
  poids: { cle: 'poids', min: 0, max: 150, entier: true },
  serviette: { cle: 'serviette', min: 0, max: 0.4, entier: false },
};

const base = taux((d) => d);
const gain = (sorte: string, n: number) => taux((d) => avecObjets(d, objetPour(sorte, n, d))) - base;
const arrondi = (x: number) => Math.round(x * 1000) / 1000;
console.log(`Sans objet : ${base.toFixed(1)} % de victoires. Gains visés : I +${CIBLE[0]}, II +${CIBLE[1]}, III +${CIBLE[2]}.`);

const verifier = process.argv.includes('--verifier');
const choix = process.argv.slice(2).filter((a) => !a.startsWith('--'));
for (const sorte of Object.keys(REGLAGES).filter((s) => !choix.length || choix.includes(s))) {
  const R = REGLAGES[sorte];
  const cle = (n: number) => (typeof R.cle === 'string' ? R.cle : R.cle(n));
  if (verifier) {
    console.log(`${sorte} : ${[1, 2, 3].map((n) => `${'I'.repeat(n)} ${O[cle(n)][n]} → +${gain(sorte, n).toFixed(1)}`).join(' · ')}`);
    continue;
  }
  const conseil: number[] = [0];
  const mesures: string[] = [];
  for (const n of [1, 2, 3]) {
    let bas = R.min, haut = R.max, g = 0;
    for (let i = 0; i < (R.entier ? 7 : 6); i++) {
      const milieu = R.entier ? Math.round((bas + haut) / 2) : (bas + haut) / 2;
      O[cle(n)][n] = milieu;
      g = gain(sorte, n);
      if (g < CIBLE[n - 1]) bas = milieu; else haut = milieu;
      if (R.entier && haut - bas <= 1) break;
    }
    const v = R.entier ? haut : arrondi((bas + haut) / 2);
    O[cle(n)][n] = v;
    g = gain(sorte, n);
    conseil.push(v);
    mesures.push(`${'I'.repeat(n)} +${g.toFixed(1)}`);
  }
  console.log(`${sorte} : [${conseil.join(', ')}]  (${mesures.join(' · ')})${sorte === 'maillot' ? ' — I et II : maillotCase, III : maillotFamille' : ''}`);
}
