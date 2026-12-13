// La Tour des Champions universitaires : la difficulté de chaque étage, par simulation (Corentin, 10/12/2026).
// Usage : npx tsx scripts/simuler-tour.ts [combats par étage]
// Trois joueurs types, chacun avec une carte du monde (sans bonus d'équipe ni objet) :
//  - débutant : une carte Rare au niveau 5 ; confirmé : une Épique au niveau 12 ; expert : une Légendaire au niveau 25.
// Le joueur joue « moitié au hasard, moitié comme l'ordinateur fort » (comme scripts/simuler-cartes-niveaux.ts) ;
// l'adversaire joue à la force de l'étage. On lit : la chance de gagner chaque étage, puis la chance d'enchaîner.
import { LUTTEURS, REGLES, adversaireEtage, avecGrade, carteDuMonde, choixAleatoire, choixFort, choixOrdinateur, creerCombat, creerHasard, enduranceDepart, experiencePourAtteindre, forceEtage, jouerTour, type DefLutteur } from '../src/moteur';

const N = Number(process.argv[2]) || 120, T = REGLES.tour;
const profils = [
  { nom: 'débutant (Rare niv. 5)', rarete: 'rare', niveau: 5 },
  { nom: 'confirmé (Épique niv. 12)', rarete: 'epique', niveau: 12 },
  { nom: 'expert (Légendaire niv. 25)', rarete: 'legendaire', niveau: 25 },
] as const;
const pct = (x: number) => `${Math.round(x * 100)} %`.padStart(5);

/** Un combat : rend la victoire du joueur et la part d'Endurance qu'il lui reste. */
function combat(moi: DefLutteur, etage: number, graine: number, part = 1): { gagne: boolean; reste: number } {
  const h = creerHasard(graine), f = forceEtage(etage), adv = avecGrade(LUTTEURS.find((l) => l.id === adversaireEtage(etage, graine))!, f.grade);
  const a = part < 1 ? { ...moi, enduranceMax: enduranceDepart(moi.enduranceMax, part) } : moi;
  let e = creerCombat(a, adv);
  const fort = process.env.FORT ? true : graine % 2 === 0;
  while (!e.termine) e = jouerTour(e, fort ? choixFort(e, 0, h) : choixAleatoire(e, 0, h), choixOrdinateur(e, 1, h, f.niveau), h);
  return { gagne: e.vainqueur === 0, reste: Math.max(0, e.joueurs[0].endurance) / moi.enduranceMax };
}

for (const p of profils) {
  const cartes = LUTTEURS.filter((l) => l.rarete === p.rarete).slice(0, 6).map((l) => carteDuMonde(l, 1, {}, 0, experiencePourAtteindre(p.niveau)));
  console.log(`\n## ${p.nom}`);
  const taux: number[] = [];
  for (let n = 1; n <= T.etages; n++) {
    let v = 0;
    for (let k = 0; k < N; k++) if (combat(cartes[k % cartes.length], n, n * 1000 + k).gagne) v++;
    taux.push(v / N);
  }
  for (let t = 0; t < T.etages / T.palier; t++) {
    const l = taux.slice(t * T.palier, (t + 1) * T.palier);
    console.log(`  étages ${String(t * T.palier + 1).padStart(2)} à ${String((t + 1) * T.palier).padStart(2)} : ${l.map(pct).join(' ')}   (le palier d'une traite : ${pct(l.reduce((a, x) => a * x, 1))})`);
  }
  console.log(`  tableau (5 combats d'affilée) : ${pct(T.tableau.etages.reduce((a, n) => a * taux[n - 1], 1))} de chances de titre ; tours : ${T.tableau.etages.map((n) => pct(taux[n - 1])).join(' ')}`);
  // Sans filet : on joue vraiment la montée, avec l'Endurance qui ne revient qu'en partie.
  const M = Math.max(60, Math.floor(N / 2)), atteints: number[] = [];
  for (let k = 0; k < M; k++) {
    let part = 1, n = 1;
    for (; n <= T.etages; n++) {
      const r = combat(cartes[k % cartes.length], n, 500000 + k * 97 + n, Math.max(T.sansFilet.enduranceMin, part));
      if (!r.gagne) break;
      part = Math.min(1, r.reste + T.sansFilet.recuperation);
    }
    atteints.push(n - 1);
  }
  atteints.sort((a, b) => a - b);
  console.log(`  sans filet : étage atteint, médiane ${atteints[Math.floor(M / 2)]}, meilleur ${atteints[M - 1]}, moyenne ${(atteints.reduce((a, x) => a + x, 0) / M).toFixed(1)}`);
}
