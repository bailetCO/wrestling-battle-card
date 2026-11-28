// Illustrations officielles WBC Studio : les 9 lutteurs de collection USA (28/11/2026).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { CHAMPIONS, COCOACH, DARIUS, LUTTEURS, avecGrade, niveauCarte, trouverLutteur } from '../src/moteur';
import { ILLUSTRATIONS_STUDIO } from '../src/page/illustrations-studio';
import { apparenceDe, portraitSVG } from '../src/page/portrait';
import { depuisSauvegarde, gradeDe, nbExemplaires } from '../src/page/collection';

const NIVEAUX = ['commune', 'rare', 'epique', 'legendaire', 'champion'];
const registre = JSON.parse(readFileSync('direction-artistique/studio/registre-illustrations.json', 'utf8'));

// Dimensions d'un fichier WebP (en-tête VP8 / VP8L / VP8X), sans bibliothèque.
function tailleWebp(chemin: string): [number, number] {
  const b = readFileSync(chemin);
  assert.equal(b.toString('ascii', 0, 4), 'RIFF');
  assert.equal(b.toString('ascii', 8, 12), 'WEBP');
  const type = b.toString('ascii', 12, 16);
  if (type === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (type === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; }
  return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
}

test('chaque lutteur illustré existe une seule fois dans le jeu, avec une image par niveau dès sa rareté de départ', () => {
  for (const [id, s] of Object.entries(ILLUSTRATIONS_STUDIO)) {
    assert.equal(LUTTEURS.filter((l) => l.id === id).length, 1, id);
    const l = trouverLutteur(id)!;
    assert.deepEqual(s.niveaux, NIVEAUX.slice(NIVEAUX.indexOf(l.rarete)), `${id} : niveaux`);
    for (const n of s.niveaux) assert.deepEqual(tailleWebp(`public/${s.dossier}${n}.webp`), [1152, 768], `${id} ${n}`);
    assert.deepEqual(tailleWebp(`public/${s.dossier}presentation-mini.webp`), [600, 400], `${id} présentation`);
    assert.deepEqual(tailleWebp(`public/${s.dossier}visage.webp`), [200, 200], `${id} visage`);
    assert.equal(registre.lutteurs[id].nom_jeu, l.nom, `${id} : nom noté dans le registre`);
    for (const n of NIVEAUX.slice(0, NIVEAUX.indexOf(l.rarete))) assert.ok(!existsSync(`public/${s.dossier}${n}.webp`), `${id} : pas d'image ${n}`);
    assert.ok(registre.lutteurs[id], `${id} : dans le registre`);
    assert.ok(!existsSync(`public/${s.dossier}reference.webp`) && !existsSync(`public/${s.dossier}reference.png`), `${id} : jamais de fiche REF`);
  }
});

test('Marcus Stonewell (usa) : nom, chiffres inchangés, illustration selon le niveau', () => {
  const m = trouverLutteur('usa')!;
  assert.equal(m.nom, 'Marcus Stonewell');
  assert.equal(m.rarete, 'legendaire');
  assert.deepEqual([m.enduranceMax, m.force, m.recuperation], [67, 150, 0.31]);
  assert.equal(registre.lutteurs.usa.sources.legendaire.scenario, 'L03');
  assert.equal(registre.lutteurs.usa.sources.champion.scenario, 'CH03');
  // Carte ouverte : l'illustration du niveau atteint (Légendaire, puis Champion après fusion).
  assert.match(portraitSVG(m, 't', { scene: true }), /lutteurs\/usa\/usa\/legendaire\.webp/);
  const champ = avecGrade(m, 2);
  assert.equal(niveauCarte(m, 2), 'champion');
  assert.match(portraitSVG(champ, 't', { scene: true }), /lutteurs\/usa\/usa\/champion\.webp/);
  // Petits cadres : la présentation légère, chargée seulement quand elle s'affiche.
  const petit = portraitSVG(m, 't');
  assert.match(petit, /presentation-mini\.webp/);
  assert.match(petit, /loading="lazy"/);
  // Plus petites vignettes : le visage seul.
  assert.match(portraitSVG(m, 't', { visage: true }), /usa\/visage\.webp/);
  // Image de partage : la grande illustration du niveau.
  assert.match(portraitSVG(champ, 't', { grand: true }), /champion\.webp/);
});

const USA: [string, string, string, Record<string, string>][] = [
  ['usa-6', 'Mason Blackridge', 'epique', { epique: 'E03', legendaire: 'L02', champion: 'CH02' }],
  ['usa-9', 'Jaylen Brooks', 'rare', { rare: 'R03', epique: 'E02', legendaire: 'L02', champion: 'CH02' }],
  ['usa-5', 'Caleb Ashford', 'rare', { rare: 'R02', epique: 'E01', legendaire: 'L01', champion: 'CH02' }],
  ['usa-4', 'Cameron Ashfield', 'rare', { rare: 'R01', epique: 'E02', legendaire: 'L01', champion: 'CH01' }],
  ['usa-defenseur', 'Tyler Monroe', 'commune', { commune: 'C02', rare: 'R03', epique: 'E02', legendaire: 'L01', champion: 'CH01' }],
  ['usa-explosif', 'Logan Steelvern', 'commune', { commune: 'C03', rare: 'R02', epique: 'E01', legendaire: 'L01', champion: 'CH02' }],
  ['usa-8', 'Jayden Crosswell', 'commune', { commune: 'C01', rare: 'R01', epique: 'E02', legendaire: 'L02', champion: 'CH01' }],
  ['usa-10', 'Darren Westford', 'commune', { commune: 'C03', rare: 'R01', epique: 'E01', legendaire: 'L02', champion: 'CH02' }],
];

test('les 8 autres lutteurs USA : nom définitif, rareté de départ et scénario de chaque niveau', () => {
  for (const [id, nom, rarete, scenarios] of USA) {
    const l = trouverLutteur(id)!;
    assert.equal(l.nom, nom);
    assert.equal(l.rarete, rarete);
    const e = registre.lutteurs[id];
    assert.deepEqual(Object.fromEntries(Object.entries(e.sources).filter(([n]) => n !== 'presentation').map(([n, s]) => [n, (s as { scenario: string }).scenario])), scenarios, id);
    assert.equal(e.sources.presentation.scenario, 'PRE');
    for (const n of Object.keys(scenarios)) assert.match(portraitSVG(avecGrade(l, NIVEAUX.indexOf(n) - NIVEAUX.indexOf(rarete) + 1), 't', { scene: true }), new RegExp(`${id}/${n}\\.webp`), `${id} ${n}`);
  }
  // usa-10 : le studio l'appelle Darius Westford, le jeu Darren Westford (décision documentée).
  assert.equal(registre.lutteurs['usa-10'].nom_studio, 'Darius Westford');
  assert.equal(registre.lutteurs['usa-10'].ecart_nom.jeu, 'Darren Westford');
  // Aucune image en double : chaque source a sa propre empreinte.
  const empreintes = Object.values(registre.lutteurs).flatMap((e) => Object.values((e as { sources: Record<string, { sha256: string }> }).sources).map((s) => s.sha256));
  assert.equal(new Set(empreintes).size, empreintes.length);
});

test('les autres personnages ne changent pas : Darius, Cocoach, le Champion USA, Tucker Holloway', () => {
  for (const def of [DARIUS, COCOACH]) {
    const a = apparenceDe(def);
    assert.equal(a.studio, undefined);
    assert.equal(a.vignette, undefined);
    assert.doesNotMatch(portraitSVG(def, 't'), /lutteurs\/|loading=/);
  }
  assert.equal(DARIUS.nom, 'Darius Westrell');
  assert.match(portraitSVG(DARIUS, 't'), /darius\/carte\.webp/);
  assert.match(portraitSVG(COCOACH, 't'), /cocoach\/cartes\/champion\.webp/);
  const champUsa = CHAMPIONS.find((c) => c.id === 'champion-usa')!;
  assert.equal(champUsa.nom, 'Brody Callahan');
  assert.doesNotMatch(portraitSVG(champUsa, 't'), /<img/);
  const tucker = trouverLutteur('usa-7')!;
  assert.equal(tucker.nom, 'Tucker Holloway');
  assert.doesNotMatch(portraitSVG(tucker, 't', { visage: true }), /<img/);
  assert.equal(ILLUSTRATIONS_STUDIO['usa-7'], undefined);
  assert.equal(ILLUSTRATIONS_STUDIO.darius, undefined);
  // Les autres délégations n'ont encore aucune illustration du studio.
  for (const l of LUTTEURS.filter((x) => x.nation !== 'usa')) assert.doesNotMatch(portraitSVG(l, 't', { visage: true }), /<img/, l.id);
});

test('une vraie sauvegarde de la version publique 0.22.0 se relit : Marcus garde sa fusion Champion', () => {
  const { collection } = JSON.parse(readFileSync('tests/donnees/sauvegarde-0.22.0.json', 'utf8'));
  assert.ok(!JSON.stringify(collection).includes('Briggs'), 'la sauvegarde ne contient pas les noms');
  const c = depuisSauvegarde(collection);
  assert.equal(nbExemplaires(c, 'usa'), 1);
  assert.equal(gradeDe(c, 'usa'), 2);
  assert.equal(niveauCarte(trouverLutteur('usa')!, gradeDe(c, 'usa')), 'champion');
  assert.equal(nbExemplaires(c, 'usa-4'), 1);
  assert.deepEqual(Object.keys(c.exemplaires).sort(), Object.keys(collection.exemplaires).sort());
});
