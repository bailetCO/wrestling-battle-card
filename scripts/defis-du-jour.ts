// Défi du jour (0.96.0) : vérifie par simulation que les défis de la liste de Claude (DEFIS_JOUR, config) sont
// faisables sans être trop faciles. Le joueur est joué par l'ordinateur fort (un bon joueur), l'adversaire par
// le niveau du défi. Un défi est bon si le bon joueur le réussit entre `min` et `max` du temps.
// Usage : npx tsx scripts/defis-du-jour.ts [combats par défi] [--chercher]
//   --chercher : propose des défis candidats (tirés au hasard) qui passent la vérification.

import { DEFIS_JOUR, LUTTEURS } from '../src/moteur/config';
import { combatAuto } from '../src/moteur/auto';
import { creerCombat } from '../src/moteur/combat';
import { creerHasard } from '../src/moteur/hasard';
import { conditionRemplie, type DefiJour } from '../src/page/defi-jour-regles';

export function tauxReussite(d: Pick<DefiJour, 'carte' | 'adversaire' | 'niveau' | 'condition'>, n: number, graine = 1): number {
  let ok = 0;
  for (let k = 0; k < n; k++) {
    const depart = creerCombat(d.carte, d.adversaire, { rapide: false });
    const { etat } = combatAuto(depart, graine + k * 7919, [{ niveau: 'fort' }, { niveau: d.niveau }]);
    if (conditionRemplie(d.condition, etat, 0)) ok++;
  }
  return ok / n;
}

const lance = process.argv[1]?.endsWith('defis-du-jour.ts');
if (lance) {
  const args = process.argv.slice(2);
  const n = Number(args.find((x) => /^\d+$/.test(x)) ?? 200);
  if (args.includes('--chercher')) {
    const h = creerHasard(20261205);
    const conds: DefiJour['condition'][] = [{ type: 'victoire' }, { type: 'tombe' }, { type: 'ecart', points: 4 }, { type: 'ecart', points: 6 }, { type: 'sansPeriodePerdue' }];
    let trouves = 0;
    for (let essai = 0; essai < 400 && trouves < 40; essai++) {
      const a = LUTTEURS[Math.floor(h() * LUTTEURS.length)], b = LUTTEURS[Math.floor(h() * LUTTEURS.length)];
      if (a.id === b.id) continue;
      const d = { carte: a.id, adversaire: b.id, niveau: (h() < 0.5 ? 'normal' : 'fort') as 'normal' | 'fort', condition: conds[Math.floor(h() * conds.length)] };
      const t = tauxReussite(d, n);
      if (t >= 0.3 && t <= 0.6) { trouves++; console.log(JSON.stringify({ ...d, taux: Math.round(t * 100) }), `${a.nom} (${a.rarete}) contre ${b.nom} (${b.rarete})`); }
    }
  } else {
    let mauvais = 0;
    for (const d of DEFIS_JOUR) {
      const t = tauxReussite(d, n);
      const ok = t >= 0.25 && t <= 0.65;
      if (!ok) mauvais++;
      console.log(`${ok ? 'OK ' : '!! '} ${d.id.padEnd(8)} ${Math.round(t * 100)} %  ${d.titre}`);
    }
    console.log(mauvais ? `${mauvais} défi(s) hors fourchette` : 'Tous les défis sont dans la fourchette.');
  }
}
