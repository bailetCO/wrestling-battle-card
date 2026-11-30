// Équilibrage du personnage (actions choisies librement) et des buffs (30/11/2026).
// Usage : npx tsx scripts/simuler-personnage.ts [combats au hasard] [combats en fort]
// 1. Personnage : pour chaque carte de départ possible, son jeu d'origine puis la meilleure combinaison
//    de 4 actions trouvée par recherche (on change une action à la fois tant que ça gagne plus).
//    Même graine pour toutes les mesures d'une carte : les comparaisons ne dépendent pas du hasard.
// 2. Personnage aux 5 niveaux (fusion), avec la meilleure combinaison, comparé aux fourchettes.
// 3. Buffs : effet de +3, +6, +15 % (et du plafond 15,5 %) sur des cartes de chaque rareté.
import { ACTIONS, LUTTEURS, TAILLE_DECK, avecGrade, choixAleatoire, choixFort, creerCombat, creerHasard, jouerTour, type DefLutteur, type IdAction } from '../src/moteur';
import { communesIllustrees, defPersonnage, etatPersonnage, verifierActionsPersonnage } from '../src/page/personnage';

const nombres = process.argv.slice(2).filter((x, i, l) => /^\d+$/.test(x) && l[i - 1] !== '--sources').map(Number);
const N_HASARD = nombres[0] ?? 240, N_FORT = nombres[1] ?? 80;
const FOURCHETTES = [[0.425, 0.475], [0.475, 0.525], [0.525, 0.575], [0.575, 0.625], [0.625, 0.675]];
const NIVEAUX = ['commune', 'rare', 'épique', 'légendaire', 'Champion du Monde'];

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
const note = (a: DefLutteur, g = 1) => { const h = mesurer(a, N_HASARD, false, 1000 * g), f = mesurer(a, N_FORT, true, 900000 + 1000 * g); return { h, f, m: (h + f) / 2 }; };
const pct = (x: number) => `${(x * 100).toFixed(1)} %`;
const perso = (source: string, actions: IdAction[]) => defPersonnage(etatPersonnage(source, 'usa', actions), 'Test')!;
// Option --ordinaires : seulement les 15 actions des cartes ordinaires (sans les 5 réservées aux
// Champions du Monde). Option --sources n : seulement n cartes de départ (une sur 48/n), pour aller vite.
const ORDINAIRES = process.argv.includes('--ordinaires');
const TOUTES = (Object.keys(ACTIONS) as IdAction[]).filter((a) => !ORDINAIRES || LUTTEURS.some((l) => l.actions.includes(a)));
const nbSources = Number(process.argv[process.argv.indexOf('--sources') + 1]) || 48;

// 1. Meilleure combinaison par recherche gloutonne.
const resultats: { source: string; origine: number; meilleur: number; deck: IdAction[]; h: number; f: number }[] = [];
const sources = communesIllustrees().filter((_, i, l) => i % Math.max(1, Math.floor(l.length / nbSources)) === 0).slice(0, nbSources);
for (const s of sources) {
  let deck = [...s.actions] as IdAction[];
  const depart = note(perso(s.id, deck));
  let best = depart;
  for (let tour = 0; tour < 4; tour++) {
    let amelioration: { deck: IdAction[]; n: typeof best } | null = null;
    for (let i = 0; i < TAILLE_DECK; i++) for (const a of TOUTES) {
      if (deck.includes(a)) continue;
      const d = deck.map((x, j) => (j === i ? a : x));
      if (verifierActionsPersonnage(s.id, d, TAILLE_DECK)) continue;
      const n = note(perso(s.id, d));
      if (n.m > (amelioration?.n.m ?? best.m) + 0.005) amelioration = { deck: d, n };
    }
    if (!amelioration) break;
    deck = amelioration.deck; best = amelioration.n;
  }
  resultats.push({ source: s.id, origine: depart.m, meilleur: best.m, deck, h: best.h, f: best.f });
  console.error(`${s.id} : origine ${pct(depart.m)} → meilleur ${pct(best.m)} (${deck.join(', ')})`);
}
resultats.sort((a, b) => b.meilleur - a.meilleur);
console.log('\n## 1. Personnage niveau commune (fourchette 42,5 à 47,5 %)');
const moy = (l: number[]) => l.reduce((t, x) => t + x, 0) / l.length;
console.log(`Jeu d'origine : moyenne ${pct(moy(resultats.map((r) => r.origine)))} ; meilleure combinaison : moyenne ${pct(moy(resultats.map((r) => r.meilleur)))}`);
console.log('Les 8 meilleures :');
for (const r of resultats.slice(0, 8)) console.log(`  ${r.source} : ${pct(r.meilleur)} (hasard ${pct(r.h)}, fort ${pct(r.f)}) avec ${r.deck.join(', ')} — origine ${pct(r.origine)}`);
console.log('Les 3 moins bonnes (même optimisées) :');
for (const r of resultats.slice(-3)) console.log(`  ${r.source} : ${pct(r.meilleur)} — origine ${pct(r.origine)}`);

// 2. Le meilleur personnage aux 5 niveaux (et avec le buff maximal).
const top = resultats[0];
console.log(`\n## 2. Le meilleur personnage (${top.source}, ${top.deck.join(', ')}) aux 5 niveaux`);
for (let g = 1; g <= 5; g++) {
  const d = avecGrade(perso(top.source, top.deck), g);
  const n = note(d, g), nb = note(avecGrade(perso(top.source, top.deck), g, {}, 15.5), g);
  const [lo, hi] = FOURCHETTES[g - 1];
  console.log(`  ${NIVEAUX[g - 1]} : ${pct(n.m)} (fourchette ${pct(lo)} à ${pct(hi)}) ; avec 15,5 % de buffs : ${pct(nb.m)}`);
}

// 3. Effet des buffs sur des cartes de chaque rareté.
console.log('\n## 3. Buffs : victoires gagnées (moyenne de 3 cartes par rareté)');
for (const rarete of ['commune', 'rare', 'epique', 'legendaire'] as const) {
  const cartes = LUTTEURS.filter((l) => l.rarete === rarete).slice(0, 3);
  const ligne = [0, 3, 6, 15, 15.5].map((b) => moy(cartes.map((c) => note(avecGrade(c, 1, {}, b), 7).m)));
  console.log(`  ${rarete} : sans buff ${pct(ligne[0])} · +3 % ${pct(ligne[1])} · +6 % ${pct(ligne[2])} · +15 % ${pct(ligne[3])} · plafond 15,5 % ${pct(ligne[4])}`);
}
