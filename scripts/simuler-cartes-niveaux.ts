// Cartes à niveaux du monde ouvert (10/12/2026) : Mon lutteur au niveau maximum reste-t-il plus fort qu'une carte
// Légendaire à son plafond ? Même méthode que scripts/simuler-mon-lutteur.ts (moitié choix au hasard, moitié
// ordinateur fort, contre les 120 lutteurs, sans bonus d'équipe ni objet).
// Usage : npx tsx scripts/simuler-cartes-niveaux.ts [combats au hasard] [combats en fort] [cartes de départ]
// On mesure :
// 1. les cartes du jeu dans le monde : chaque rareté au niveau 1 et à son plafond (sans le bonus de fusion) ;
// 2. une Légendaire fusionnée en Champion du Monde, au niveau 30 (son nouveau plafond) ;
// 3. Mon lutteur au niveau maximum, avec chaque répartition, pour les chiffres « avant » et « après »
//    (`AVANT` ci-dessous : les chiffres du 10/12/2026 au matin ; « après » : REGLES.monLutteur du moment).
import { LUTTEURS, REGLES, STATS_LUTTEUR, carteDuMonde, choixAleatoire, choixFort, creerCombat, creerHasard, experienceAuPlafond, gradeMaxDe, jouerTour, niveauCarte, pointsMaxSur, statsAvec, type DefLutteur, type PointsLutteur, type ReglesMonLutteur, type StatLutteur } from '../src/moteur';
import { communesIllustrees, defPersonnage, etatPersonnage, actionsAuto } from '../src/page/personnage';

const nombres = process.argv.slice(2).filter((x) => /^\d+$/.test(x)).map(Number);
const N_HASARD = nombres[0] ?? 160, N_FORT = nombres[1] ?? 60, N_SOURCES = nombres[2] ?? 8;
const M = REGLES.monLutteur, C = REGLES.cartesNiveaux;
// Les chiffres de Mon lutteur avant ce réglage (pour le tableau avant / après).
const AVANT = { ...M, plafonds: { force: 230, recuperation: 0.57, endurance: 59 }, pas: { force: { points: 1, gain: 5 }, recuperation: { points: 2, gain: 0.01 }, endurance: { points: 6, gain: 1 } } } as unknown as ReglesMonLutteur;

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
const stats = (d: DefLutteur) => `Force ${d.force}, Récup. ${Math.round(d.recuperation * 100)} %, Endurance ${d.enduranceMax}`;

console.log(`Combats par mesure : ${N_HASARD} au hasard + ${N_FORT} en fort.`);
console.log('\n## 1. Les cartes du jeu dans le monde (sans bonus de fusion)');
const reperes: Record<string, number> = {};
for (const r of ['commune', 'rare', 'epique', 'legendaire'] as const) {
  const cartes = LUTTEURS.filter((l) => l.rarete === r);
  const n1 = moy(cartes.map((l) => note(carteDuMonde(l, 1, {}, 0, 0))));
  const haut = cartes.map((l) => carteDuMonde(l, 1, {}, 0, experienceAuPlafond(r)));
  const notes = haut.map(note);
  reperes[r] = moy(notes);
  console.log(`  ${r} (${cartes.length} cartes) : niveau 1 ${pct(n1)} ; niveau ${C.plafonds[r]} (plafond) ${pct(reperes[r])} (de ${pct(Math.min(...notes))} à ${pct(Math.max(...notes))}) ; exemple : ${stats(haut[0])}`);
}
console.log('\n## 2. Une Légendaire fusionnée en Champion du Monde, niveau 30');
{
  const cartes = LUTTEURS.filter((l) => l.rarete === 'legendaire' && niveauCarte(l, gradeMaxDe(l)) === 'champion');
  const notes = cartes.map((l) => note(carteDuMonde(l, gradeMaxDe(l), {}, 0, experienceAuPlafond('champion'))));
  reperes.fusionnee = notes.length ? moy(notes) : 0;
  console.log(notes.length ? `  ${cartes.length} cartes : ${pct(reperes.fusionnee)} (de ${pct(Math.min(...notes))} à ${pct(Math.max(...notes))})` : '  aucune carte Légendaire ne monte en Champion du Monde');
}

const tous = communesIllustrees();
const sources = tous.filter((_, i) => i % Math.max(1, Math.floor(tous.length / N_SOURCES)) === 0).slice(0, N_SOURCES);
function equilibre(n: number, R: ReglesMonLutteur): PointsLutteur {
  const p: PointsLutteur = { force: 0, recuperation: 0, endurance: 0 };
  for (let k = 0; k < n; k++) {
    const s = [...STATS_LUTTEUR].filter((x) => p[x] < pointsMaxSur(x, R)).sort((x, y) => p[x] / pointsMaxSur(x, R) - p[y] / pointsMaxSur(y, R))[0];
    if (!s) break;
    p[s]++;
  }
  return p;
}
function extreme(n: number, ordre: StatLutteur[], R: ReglesMonLutteur): PointsLutteur {
  const p: PointsLutteur = { force: 0, recuperation: 0, endurance: 0 };
  let reste = n;
  for (const s of ordre) { p[s] = Math.min(reste, pointsMaxSur(s, R)); reste -= p[s]; }
  return p;
}
const ordres: [string, StatLutteur[]][] = [
  ['Force, Récup., Endurance', ['force', 'recuperation', 'endurance']], ['Force, Endurance, Récup.', ['force', 'endurance', 'recuperation']],
  ['Récup., Force, Endurance', ['recuperation', 'force', 'endurance']], ['Récup., Endurance, Force', ['recuperation', 'endurance', 'force']],
  ['Endurance, Force, Récup.', ['endurance', 'force', 'recuperation']], ['Endurance, Récup., Force', ['endurance', 'recuperation', 'force']],
];
function monLutteur(nom: string, R: ReglesMonLutteur): { pire: number; meilleur: number } {
  const n = (R.niveauMax - 1) * R.pointsParNiveau;
  console.log(`\n## 3. Mon lutteur niveau ${R.niveauMax}, ${nom} (${n} points ; plafonds ${R.plafonds.force} / ${Math.round(R.plafonds.recuperation * 100)} % / ${R.plafonds.endurance})`);
  let pire = 1, meilleur = 0;
  const lignes: [string, PointsLutteur][] = [['Équilibrée', equilibre(n, R)], ...ordres.map(([t, o]) => [t, extreme(n, o, R)] as [string, PointsLutteur])];
  for (const [t, p] of lignes) {
    const s = statsAvec(p, R);
    const l = sources.map((src) => note({ ...defPersonnage(etatPersonnage(src.id, 'usa', actionsAuto(src.id)), 'Test')!, force: s.force, recuperation: s.recuperation, enduranceMax: s.endurance }));
    const m = moy(l);
    pire = Math.min(pire, m); meilleur = Math.max(meilleur, m);
    console.log(`  ${t} (Force ${s.force}, Récup. ${Math.round(s.recuperation * 100)} %, Endurance ${s.endurance}) : ${pct(m)}`);
  }
  return { pire, meilleur };
}
const avant = monLutteur('avant', AVANT), apres = monLutteur('après (REGLES.monLutteur)', M);
console.log('\n## Verdict');
console.log(`  Légendaire au plafond (niveau ${C.plafonds.legendaire}) : ${pct(reperes.legendaire)} ; Légendaire fusionnée Champion (niveau ${C.plafonds.champion}) : ${pct(reperes.fusionnee)}.`);
console.log(`  Mon lutteur niveau ${M.niveauMax}, avant : de ${pct(avant.pire)} à ${pct(avant.meilleur)} ; après : de ${pct(apres.pire)} à ${pct(apres.meilleur)}.`);
console.log(`  Mon lutteur reste le plus fort : ${apres.pire > Math.max(reperes.legendaire, reperes.fusionnee) ? 'OUI, quelle que soit la répartition' : apres.pire > reperes.legendaire ? 'OUI face à la Légendaire au plafond, NON face à la Légendaire fusionnée Champion' : 'NON'}.`);
