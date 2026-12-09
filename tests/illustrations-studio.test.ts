// Illustrations officielles WBC Studio : les 10 lutteurs de collection USA et Darius Westrell (28/11/2026).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { CHAMPIONS, COCOACH, DARIUS, LUTTEURS, avecGrade, niveauCarte, trouverLutteur } from '../src/moteur';
import { ILLUSTRATIONS_STUDIO, PERSONNAGES_STUDIO } from '../src/page/illustrations-studio';
import { APPARENCE, apparenceDe, portraitPersonnage, portraitSVG } from '../src/page/portrait';
import { SCENES } from '../src/page/dialogues';
import { depuisSauvegarde, gradeDe, nbExemplaires } from '../src/page/collection';

const NIVEAUX = ['commune', 'rare', 'epique', 'legendaire', 'champion'];
const registre = JSON.parse(readFileSync('direction-artistique/studio/registre-illustrations.json', 'utf8'));
// Écarts de nom validés par Corentin (studio → jeu), par exemple les renommages du 30/11/2026.
const ecarts: Record<string, { studio: string; jeu: string }> = JSON.parse(readFileSync('direction-artistique/studio/reglages.json', 'utf8')).noms;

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
  assert.deepEqual([m.enduranceMax, m.force, m.recuperation], [67, 150, 0.31]); // endurance rééquilibrée le 10/12/2026 (refonte du combat)
  assert.equal(registre.lutteurs.usa.sources.legendaire.scenario, 'L03');
  assert.equal(registre.lutteurs.usa.sources.champion.scenario, 'CH03');
  // Carte ouverte : l'illustration du niveau atteint (Légendaire, puis Champion après fusion).
  assert.match(portraitSVG(m, 't', { scene: true }), /lutteurs\/usa\/usa\/(classique\/)?legendaire\.webp/);
  const champ = avecGrade(m, 2);
  assert.equal(niveauCarte(m, 2), 'champion');
  assert.match(portraitSVG(champ, 't', { scene: true }), /lutteurs\/usa\/usa\/(classique\/)?champion\.webp/);
  // Petits cadres : la présentation légère, chargée seulement quand elle s'affiche.
  const petit = portraitSVG(m, 't');
  assert.match(petit, /presentation-mini\.webp/);
  assert.match(petit, /loading="lazy"/);
  // Plus petites vignettes : le visage seul.
  assert.match(portraitSVG(m, 't', { visage: true }), /usa\/(classique\/)?visage\.webp/);
  // Image de partage : la grande illustration du niveau.
  assert.match(portraitSVG(champ, 't', { grand: true }), /champion\.webp/);
});

const USA: [string, string, string, Record<string, string>][] = [
  ['usa-7', 'Tucker Holloway', 'epique', { epique: 'E03', legendaire: 'L02', champion: 'CH01' }],
  ['usa-6', 'Mason Blackridge', 'epique', { epique: 'E03', legendaire: 'L02', champion: 'CH02' }],
  ['usa-9', 'Jaylen Brooks', 'rare', { rare: 'R03', epique: 'E02', legendaire: 'L02', champion: 'CH02' }],
  ['usa-5', 'Caleb Ashford', 'rare', { rare: 'R02', epique: 'E01', legendaire: 'L01', champion: 'CH02' }],
  ['usa-4', 'Cameron Ashfield', 'rare', { rare: 'R01', epique: 'E02', legendaire: 'L01', champion: 'CH01' }],
  ['usa-defenseur', 'Tyler Monroe', 'commune', { commune: 'C02', rare: 'R03', epique: 'E02', legendaire: 'L01', champion: 'CH01' }],
  ['usa-explosif', 'Logan Steelvern', 'commune', { commune: 'C03', rare: 'R02', epique: 'E01', legendaire: 'L01', champion: 'CH02' }],
  ['usa-8', 'Jayden Crosswell', 'commune', { commune: 'C01', rare: 'R01', epique: 'E02', legendaire: 'L02', champion: 'CH01' }],
  ['usa-10', 'Darren Westford', 'commune', { commune: 'C03', rare: 'R01', epique: 'E01', legendaire: 'L02', champion: 'CH02' }],
];

test('les 9 autres lutteurs USA : nom définitif, rareté de départ et scénario de chaque niveau', () => {
  for (const [id, nom, rarete, scenarios] of USA) {
    const l = trouverLutteur(id)!;
    assert.equal(l.nom, nom);
    assert.equal(l.rarete, rarete);
    const e = registre.lutteurs[id];
    assert.deepEqual(Object.fromEntries(Object.entries(e.sources).filter(([n]) => n !== 'presentation').map(([n, s]) => [n, (s as { scenario: string }).scenario])), scenarios, id);
    assert.equal(e.sources.presentation.scenario, 'PRE');
    for (const n of Object.keys(scenarios)) assert.match(portraitSVG(avecGrade(l, NIVEAUX.indexOf(n) - NIVEAUX.indexOf(rarete) + 1), 't', { scene: true }), new RegExp(`${id}/(classique/)?${n}\\.webp`), `${id} ${n}`);
  }
  // usa-10 : le studio a renommé Darius Westford en Darren Westford (V3.3), images inchangées.
  assert.equal(registre.lutteurs['usa-10'].nom_studio, 'Darren Westford');
  assert.equal(registre.lutteurs['usa-10'].historique_noms[0].avant, 'Darius Westford');
  assert.equal(Object.keys(ILLUSTRATIONS_STUDIO).filter((i) => i.startsWith('usa')).length, 10);
  // Aucune image en double : chaque source a sa propre empreinte.
  const empreintes = Object.values(registre.lutteurs).flatMap((e) => Object.values((e as { sources: Record<string, { sha256: string }> }).sources).map((s) => s.sha256));
  assert.equal(new Set(empreintes).size, empreintes.length);
});

test('Darius Westrell : personnage spécial hors collection, carte Champion du Monde et 7 expressions', () => {
  assert.equal(DARIUS.nom, 'Darius Westrell');
  assert.equal(DARIUS.rarete, 'champion');
  assert.ok(!LUTTEURS.some((l) => l.id === 'darius'), 'pas dans la collection des 120');
  assert.equal(ILLUSTRATIONS_STUDIO.darius, undefined);
  const s = PERSONNAGES_STUDIO.darius;
  assert.deepEqual(s.niveaux, ['champion'], 'seule la carte Champion du Monde est affichée');
  assert.deepEqual(tailleWebp(`public/${s.dossier}champion.webp`), [1024, 1536]);
  assert.deepEqual(tailleWebp(`public/${s.dossier}presentation-mini.webp`), [400, 600]);
  assert.deepEqual(tailleWebp(`public/${s.dossier}visage.webp`), [200, 200]);
  for (const n of ['commune', 'rare', 'epique', 'legendaire']) assert.ok(!existsSync(`public/${s.dossier}${n}.webp`), n);
  for (const h of ['neutre', 'content', 'malin', 'vaincu', 'vainqueur', 'arrogant', 'mefiant']) {
    assert.deepEqual(tailleWebp(`public/${s.dossier}expressions/${h}.webp`), [512, 512], h);
    assert.match(portraitPersonnage('darius', h as 'neutre'), new RegExp(`darius/expressions/${h}\\.webp`));
  }
  assert.equal(registre.speciaux.darius.sources.champion.scenario, 'CH01');
  assert.equal(APPARENCE.darius.pleine, APPARENCE.darius.image, 'carte et pleine illustration : un seul fichier');
  assert.match(portraitSVG(DARIUS, 't', { scene: true }), /personnages\/darius\/champion\.webp/);
  assert.match(portraitSVG(DARIUS, 't', { visage: true }), /darius\/visage\.webp/);
  // Chaque réplique du mentor a une expression connue (les textes ne changent pas).
  const repliques = Object.values(SCENES).flat().filter((r) => r.qui === 'darius');
  assert.ok(repliques.length >= 80);
  for (const r of repliques) assert.ok(['neutre', 'content', 'malin', 'vaincu', 'vainqueur', 'arrogant', 'mefiant'].includes(r.humeur ?? 'neutre'), r.texte);
  // Plus aucun lien vers les anciennes images provisoires.
  for (const f of ['src/page/portrait.ts', 'src/page/carte.ts']) assert.doesNotMatch(readFileSync(f, 'utf8'), /darius\/(coach|carte)/);
});

test('les autres personnages ne changent pas : Cocoach, le Champion USA, les autres délégations', () => {
  const a = apparenceDe(COCOACH);
  assert.equal(a.studio, undefined);
  assert.equal(a.vignette, undefined);
  assert.doesNotMatch(portraitSVG(COCOACH, 't'), /lutteurs\/|personnages\/|loading=/);
  assert.match(portraitSVG(COCOACH, 't'), /cocoach\/cartes\/champion\.webp/);
  assert.match(portraitPersonnage('cocoach', 'malin'), /cocoach\/expressions\/malin\.webp/);
  const champUsa = CHAMPIONS.find((c) => c.id === 'champion-usa')!;
  assert.equal(champUsa.nom, 'Brody Callahan');
  assert.doesNotMatch(portraitSVG(champUsa, 't', { visage: true }), /<img/);
  assert.equal(PERSONNAGES_STUDIO.cocoach, undefined);
  // Depuis l'intégration mondiale (0.36.0), les 12 délégations sont livrées : tous les lutteurs ont leur visage.
  for (const l of LUTTEURS) assert.match(portraitSVG(l, 't', { visage: true }), new RegExp(`${l.id}/(classique/)?visage\\.webp`), l.id);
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

test('Russie, Japon, Iran : les 30 lutteurs illustrés, noms du studio, 120 lutteurs de collection au total', () => {
  for (const nation of ['russie', 'japon', 'iran']) {
    const ls = LUTTEURS.filter((l) => l.nation === nation);
    assert.equal(ls.length, 10, nation);
    for (const l of ls) {
      const s = ILLUSTRATIONS_STUDIO[l.id];
      assert.ok(s, `${l.id} illustré`);
      assert.equal(s.dossier, `lutteurs/${nation}/${l.id}/`);
      assert.equal(registre.lutteurs[l.id].nom_studio, l.nom, `${l.id} : nom du studio`);
      assert.equal(registre.lutteurs[l.id].rarete_de_depart, l.rarete);
      assert.match(portraitSVG(l, 't', { scene: true }), new RegExp(`${l.id}/(classique/)?${l.rarete}\\.webp`));
      assert.match(portraitSVG(l, 't', { visage: true }), new RegExp(`${l.id}/(classique/)?visage\\.webp`));
    }
  }
  assert.equal(Object.keys(ILLUSTRATIONS_STUDIO).length, 120);
  // Les Champions du Monde des nations restent dessinés (protégés).
  for (const id of ['champion-russie', 'champion-japon', 'champion-iran']) {
    const c = CHAMPIONS.find((x) => x.id === id);
    if (c) assert.doesNotMatch(portraitSVG(c, 't', { visage: true }), /<img/, id);
  }
});

test('intégration mondiale (0.36.0) : les 80 lutteurs des 8 dernières délégations, illustrés avec les noms du studio', () => {
  const nations = ['georgie', 'azerbaidjan', 'turquie', 'ouzbekistan', 'kazakhstan', 'kirghizistan', 'afrique', 'europe'];
  for (const nation of nations) {
    const ls = LUTTEURS.filter((l) => l.nation === nation);
    assert.equal(ls.length, 10, nation);
    for (const l of ls) {
      const s = ILLUSTRATIONS_STUDIO[l.id];
      assert.ok(s, `${l.id} illustré`);
      assert.equal(s.dossier, `lutteurs/${nation}/${l.id}/`);
      // Nom du studio, sauf écart validé (alors : nom du studio d'un côté, nom du jeu de l'autre).
      const e = ecarts[l.id];
      assert.equal(registre.lutteurs[l.id].nom_studio, e ? e.studio : l.nom, `${l.id} : nom du studio`);
      assert.equal(registre.lutteurs[l.id].nom_jeu, l.nom, `${l.id} : nom du jeu`);
      if (e) assert.equal(e.jeu, l.nom, `${l.id} : écart validé`);
      assert.equal(registre.lutteurs[l.id].rarete_de_depart, l.rarete);
      assert.match(portraitSVG(l, 't', { scene: true }), new RegExp(`${l.id}/(classique/)?${l.rarete}\\.webp`));
    }
  }
  // Non-régression : afrique-10 (origine « Côte d'Ivoire », avec apostrophe) est bien illustré.
  const a10 = LUTTEURS.find((l) => l.id === 'afrique-10')!;
  assert.equal(a10.nom, 'Moussa Darsané'); // renommé le 30/11/2026 (3e « Amadou »)
  assert.equal(a10.origine, "Côte d'Ivoire");
  // Tous les noms restent différents.
  assert.equal(new Set(LUTTEURS.map((l) => l.nom)).size, LUTTEURS.length);
});
