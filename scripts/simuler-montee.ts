// La grande montée de la Tour des Champions (250 étages) : la difficulté par tranche d'étages, par simulation
// (Corentin, 10/12/2026). Usage : npx tsx scripts/simuler-montee.ts [combats par tranche]
// Mêmes joueurs types que scripts/simuler-tour.ts. FORT=1 : le joueur joue toujours comme l'ordinateur fort.
// On lit : la chance de gagner un combat à chaque tranche, la chance de réussir « 10 victoires avant 4 défaites »
// à l'étage 200, et la chance de battre un maître d'étage.
import { LUTTEURS, REGLES, avecGrade, carteDuMonde, choixAleatoire, choixFort, choixOrdinateur, creerCombat, creerHasard, experiencePourAtteindre, forceMontee, jouerTour, maitreEtage, type DefLutteur } from '../src/moteur';

const N = Number(process.argv[2]) || 120, M = REGLES.tour.montee;
const profils = [
  { nom: 'débutant (Rare niv. 5)', rarete: 'rare', niveau: 5 },
  { nom: 'confirmé (Épique niv. 12)', rarete: 'epique', niveau: 12 },
  { nom: 'expert (Légendaire niv. 25)', rarete: 'legendaire', niveau: 25 },
] as const;
const pct = (x: number) => `${Math.round(x * 100)} %`.padStart(5);

function combat(moi: DefLutteur, etage: number, graine: number): boolean {
  const h = creerHasard(graine), f = forceMontee(etage), choix = LUTTEURS.filter((l) => l.rarete === f.rarete);
  const adv = avecGrade(f.maitre ? LUTTEURS.find((l) => l.id === maitreEtage(etage))! : choix[graine % choix.length], f.grade);
  let e = creerCombat(moi, adv);
  const fort = process.env.FORT ? true : graine % 2 === 0;
  while (!e.termine) e = jouerTour(e, fort ? choixFort(e, 0, h) : choixAleatoire(e, 0, h), choixOrdinateur(e, 1, h, f.niveau), h);
  return e.vainqueur === 0;
}
/** La chance de réussir `v` victoires avant `d` défaites, avec une chance `p` par combat. */
function serie(p: number, v: number, d: number): number {
  const t: number[][] = Array.from({ length: v + 1 }, () => Array(d + 1).fill(0));
  for (let i = v; i >= 0; i--) for (let j = d; j >= 0; j--) t[i][j] = i === v ? 1 : j === d ? 0 : p * t[i + 1][j] + (1 - p) * t[i][j + 1];
  return t[0][0];
}

for (const p of profils) {
  const cartes = LUTTEURS.filter((l) => l.rarete === p.rarete).slice(0, 6).map((l) => carteDuMonde(l, 1, {}, 0, experiencePourAtteindre(p.niveau)));
  const taux = (etage: number) => { let v = 0; for (let k = 0; k < N; k++) if (combat(cartes[k % cartes.length], etage, etage * 1000 + k)) v++; return v / N; };
  console.log(`\n## ${p.nom}`);
  let avant = 1;
  for (const f of M.forces) { console.log(`  étages ${String(avant).padStart(3)} à ${String(f.jusqua).padStart(3)} : ${pct(taux(f.jusqua))} par combat`); avant = f.jusqua + 1; }
  const g = taux(M.gloire);
  console.log(`  étage ${M.gloire} : ${pct(g)} par combat ; ${M.victoires} victoires avant ${M.defaites} défaites : ${pct(serie(g, M.victoires, M.defaites))}`);
  console.log(`  un maître d'étage (${M.maitres.de} à ${M.maitres.a}) : ${pct(taux(M.maitres.de + 3))} par combat`);
}
