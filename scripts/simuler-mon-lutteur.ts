// Équilibrage de « Mon lutteur » (monde ouvert, 10/12/2026) : son niveau remplace sa rareté dans le monde.
// Usage : npx tsx scripts/simuler-mon-lutteur.ts [combats au hasard] [combats en fort] [cartes de départ]
// On mesure, avec la même méthode que scripts/simuler-personnage.ts (moitié choix au hasard, moitié ordinateur
// fort, contre les 120 lutteurs) :
// 1. les repères : la moyenne de chaque rareté, et la Commune la plus faible ;
// 2. Mon lutteur au niveau 1, puis à plusieurs niveaux avec une répartition équilibrée ;
// 3. Mon lutteur au niveau maximum avec chaque répartition extrême (tout en Force d'abord, etc.), sans puis avec
//    les points des îles : aucune ne doit sortir de la fourchette « entre une Épique et une Légendaire ».
// Les chiffres viennent de REGLES.monLutteur : on les change là, puis on relance ce script.
import { LUTTEURS, REGLES, STATS_LUTTEUR, choixAleatoire, choixFort, creerCombat, creerHasard, jouerTour, pointsMaxSur, statsAvec, type DefLutteur, type PointsLutteur, type StatLutteur } from '../src/moteur';
import { communesIllustrees, defPersonnage, etatPersonnage, actionsAuto } from '../src/page/personnage';

const nombres = process.argv.slice(2).filter((x) => /^\d+$/.test(x)).map(Number);
const N_HASARD = nombres[0] ?? 240, N_FORT = nombres[1] ?? 80, N_SOURCES = nombres[2] ?? 8;
const M = REGLES.monLutteur;

function mesurer(a: DefLutteur, n: number, fort: boolean, graine0: number): number {
  const choisir = fort ? choixFort : choixAleatoire;
  let v = 0;
  for (let k = 0; k < n; k++) {
    const h = creerHasard(graine0 + k);
    const b = LUTTEURS[Math.floor(h() * LUTTEURS.length)];
    const cote = k % 2;
    let e = cote === 0 ? creerCombat(a, b) : creerCombat(b, a);
    while (!e.termine) e = jouerTour(e, choisir(e, 0, h), choisir(e, 1, h), h);
    if (e.vainqueur === cote) v++;
  }
  return v / n;
}
const note = (a: DefLutteur) => (mesurer(a, N_HASARD, false, 1000) + mesurer(a, N_FORT, true, 901000)) / 2;
const pct = (x: number) => `${(x * 100).toFixed(1)} %`;
const moy = (l: number[]) => l.reduce((t, x) => t + x, 0) / l.length;

// 1. Les repères.
console.log(`Combats par mesure : ${N_HASARD} au hasard + ${N_FORT} en fort.`);
console.log('\n## 1. Les repères (cartes du jeu, sans fusion ni buff)');
const reperes: Record<string, number> = {};
for (const r of ['commune', 'rare', 'epique', 'legendaire'] as const) {
  const notes = LUTTEURS.filter((l) => l.rarete === r).map((l) => ({ l, n: note(l) })).sort((x, y) => x.n - y.n);
  reperes[r] = moy(notes.map((x) => x.n));
  console.log(`  ${r} : moyenne ${pct(reperes[r])} (de ${pct(notes[0].n)} à ${pct(notes[notes.length - 1].n)}, ${notes.length} cartes)`);
  if (r === 'commune') {
    const faibles = notes.slice(0, Math.ceil(notes.length / 4));
    reperes.faible = moy(faibles.map((x) => x.n));
    console.log(`  commune faible (le quart le plus faible) : ${pct(reperes.faible)}`);
  }
}

// Mon lutteur : la carte de départ (illustration, style, actions) avec les chiffres de son niveau.
const tous = communesIllustrees();
const sources = tous.filter((_, i) => i % Math.max(1, Math.floor(tous.length / N_SOURCES)) === 0).slice(0, N_SOURCES);
const lutteur = (source: string, points: PointsLutteur): DefLutteur => {
  const s = statsAvec(points);
  return { ...defPersonnage(etatPersonnage(source, 'usa', actionsAuto(source)), 'Test')!, force: s.force, recuperation: s.recuperation, enduranceMax: s.endurance };
};
const mesure = (points: PointsLutteur) => { const l = sources.map((s) => note(lutteur(s.id, points))); return { m: moy(l), min: Math.min(...l), max: Math.max(...l) }; };
// Répartition équilibrée : les points vont à tour de rôle là où il reste le plus de place (en proportion).
function equilibre(n: number): PointsLutteur {
  const p: PointsLutteur = { force: 0, recuperation: 0, endurance: 0 };
  for (let k = 0; k < n; k++) {
    const s = [...STATS_LUTTEUR].filter((x) => p[x] < pointsMaxSur(x)).sort((x, y) => p[x] / pointsMaxSur(x) - p[y] / pointsMaxSur(y))[0];
    if (!s) break;
    p[s]++;
  }
  return p;
}
// Répartition extrême : tout dans la première stat, puis la deuxième, puis la troisième.
function extreme(n: number, ordre: StatLutteur[]): PointsLutteur {
  const p: PointsLutteur = { force: 0, recuperation: 0, endurance: 0 };
  let reste = n;
  for (const s of ordre) { p[s] = Math.min(reste, pointsMaxSur(s)); reste -= p[s]; }
  return p;
}
const texte = (p: PointsLutteur) => { const s = statsAvec(p); return `Force ${s.force}, Récup. ${Math.round(s.recuperation * 100)} %, Endurance ${s.endurance}`; };

console.log(`\n## 2. Mon lutteur, répartition équilibrée (${sources.length} cartes de départ)`);
const pointsAu = (niv: number, iles = 0) => (niv - 1) * M.pointsParNiveau + iles * M.pointsParIle;
for (const niv of [1, 5, 10, 15, 20, 25, M.niveauMax]) {
  const p = equilibre(pointsAu(niv)), r = mesure(p);
  console.log(`  niveau ${niv} (${texte(p)}) : ${pct(r.m)} (de ${pct(r.min)} à ${pct(r.max)} selon la carte de départ)`);
}

console.log(`\n## 3. Niveau ${M.niveauMax}, chaque répartition`);
const ordres: [string, StatLutteur[]][] = [
  ['Force, puis Récup., puis Endurance', ['force', 'recuperation', 'endurance']],
  ['Force, puis Endurance, puis Récup.', ['force', 'endurance', 'recuperation']],
  ['Récup., puis Force, puis Endurance', ['recuperation', 'force', 'endurance']],
  ['Récup., puis Endurance, puis Force', ['recuperation', 'endurance', 'force']],
  ['Endurance, puis Force, puis Récup.', ['endurance', 'force', 'recuperation']],
  ['Endurance, puis Récup., puis Force', ['endurance', 'recuperation', 'force']],
];
let pire = 1, meilleur = 0;
for (const iles of [0, M.iles.length]) {
  const n = pointsAu(M.niveauMax, iles);
  console.log(`  ${iles ? `Avec les ${iles} îles finies` : 'Sans île finie'} : ${n} points`);
  const lignes: [string, PointsLutteur][] = [['Équilibrée', equilibre(n)], ...ordres.map(([nom, o]) => [nom, extreme(n, o)] as [string, PointsLutteur])];
  for (const [nom, p] of lignes) {
    const r = mesure(p);
    pire = Math.min(pire, r.m); meilleur = Math.max(meilleur, r.m);
    console.log(`    ${nom} (${texte(p)}) : ${pct(r.m)} (de ${pct(r.min)} à ${pct(r.max)})`);
  }
}
console.log(`\n## Verdict`);
console.log(`  Niveau maximum : de ${pct(pire)} à ${pct(meilleur)} selon la répartition ; repères : Épique ${pct(reperes.epique)}, Légendaire ${pct(reperes.legendaire)}.`);
