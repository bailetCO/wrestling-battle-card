// Collection Marques & Sponsors et événement Nemea (Corentin, 05/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { BONUS_FONDATEUR, CARTES_MARQUES, EVENEMENT_NEMEA as E, LUTTEURS, SERIE_MARQUES, estFondateur, trouverLutteur, gradeMaxDe, REGLES } from '../src/moteur';
import { nouvelleCollection, nbExemplaires, carteConnue } from '../src/page/collection';
import { lireMarques, marquesVisibles, noterMarques, quetesDeCarte, evenementNemeaEnCours } from '../src/page/marques';
import { numeroSerie, refusStyle, serieDe, stylesVides, TOTAL_MARQUES } from '../src/page/series';
import { ILLUSTRATIONS_MARQUES } from '../src/page/illustrations-createurs';
import { FONDS, FONDS_NEMEA, FONDS_RECHERCHE, fondsAvantCombat, fondsOuverture, fondsRecherche, phaseNemea } from '../src/page/chargement';
import type { EvenementQuete } from '../src/page/quetes';

const combat = (o: Partial<Extract<EvenementQuete, { type: 'combat' }>> = {}): EvenementQuete => ({
  type: 'combat', mode: 'rapide', gagne: true, niveau: 'normal' as never, auto: false, tombe: false, ecart: 3, points: 5,
  nation: 'europe', niveauCarte: 'commune', feintes: 0, contres: 0, champion: false, lutteur: 'europe-4', ...o,
});
const PENDANT = '2026-12-28';

test('les 4 cartes Nemea : Épiques, statistiques et actions de leur modèle ; fondateurs un peu plus forts', () => {
  assert.deepEqual(SERIE_MARQUES.map((c) => [c.id, c.nom, c.modele]), [
    ['marque-nemea-darius', 'Le Stand de Darius', 'europe-puissant'],
    ['marque-nemea-cocoach', 'Nemea Stand', 'turquie-3'],
    ['marque-nemea-marwan', 'Marwan', 'ouzbekistan-6'],
    ['marque-nemea-johnny', 'Johnny', 'georgie-1'],
  ]);
  assert.deepEqual(SERIE_MARQUES.filter((c) => estFondateur(c.id)).map((c) => c.id), ['marque-nemea-marwan', 'marque-nemea-johnny']);
  assert.equal(trouverLutteur('marque-nemea-marwan').origine, 'Nemea Creator');
  for (const c of SERIE_MARQUES) {
    const d = trouverLutteur(c.id);
    const m = LUTTEURS.find((l) => l.id === c.modele)!;
    assert.equal(m.rarete, 'epique', 'modèle épique');
    assert.equal(d.rarete, 'epique');
    assert.equal(gradeMaxDe(d), 3, 'Épique → Légendaire → Champion du Monde');
    const bonus = estFondateur(c.id) ? BONUS_FONDATEUR.endurance : 0;
    assert.deepEqual([d.force, d.enduranceMax, d.recuperation, d.actions], [m.force, m.enduranceMax + bonus, m.recuperation, m.actions]);
    assert.equal(serieDe(c.id), 'marques');
    assert.ok(carteConnue(c.id), 'acceptée par la sauvegarde');
    // Fondateurs : images en cours de génération (lot nemea-fondateurs) ; les autres cartes doivent avoir les leurs.
    if (!ILLUSTRATIONS_MARQUES[c.id]) { assert.ok(estFondateur(c.id), `${c.id} : images manquantes`); continue; }
    for (const n of ['epique', 'legendaire', 'champion', 'presentation-mini', 'visage']) assert.ok(existsSync(`public/marques/${c.id.slice(7)}/${n}.webp`), `${c.id} : ${n}`);
  }
  assert.ok(existsSync('public/marques/nemea-logo.webp'), 'logo Nemea au centre de la carte');
  assert.ok(existsSync('public/ui/icones/marques.webp'), 'icône de l\'onglet');
});

test('numérotation : 3 illustrations par carte, 12 en tout', () => {
  assert.equal(TOTAL_MARQUES, 12);
  assert.deepEqual(numeroSerie('marque-nemea-darius', 'epique'), { serie: 'marques', numero: 1, total: 12 });
  assert.deepEqual(numeroSerie('marque-nemea-cocoach', 'champion'), { serie: 'marques', numero: 6, total: 12 });
  assert.deepEqual(numeroSerie('marque-nemea-johnny', 'champion'), { serie: 'marques', numero: 12, total: 12 });
});

test('les cartes Marques gardent leur habillage : pas de style Noël', () => {
  const st = stylesVides(); st.stock.noel = 1;
  assert.ok(refusStyle(st, 'noel', 'marque-nemea-darius', true));
});

test('événement Nemea : 26 décembre → 1er janvier, 5 quêtes par carte', () => {
  assert.equal(E.debut, '2026-12-26');
  assert.equal(E.fin, '2027-01-01');
  assert.ok(!evenementNemeaEnCours('2026-12-25') && evenementNemeaEnCours('2026-12-26') && evenementNemeaEnCours('2027-01-01') && !evenementNemeaEnCours('2027-01-02'));
  for (const c of CARTES_MARQUES) assert.equal(E.quetes.filter((q) => q.carte === c.id).length, 5);
  // 5 exemplaires : de quoi monter une Épique Champion du Monde (3, puis 3 avec le premier restant).
  const F = REGLES.fusion.exemplairesParNiveau;
  assert.ok(5 >= F.epique + F.legendaire - 1);
  assert.equal(new Set(E.quetes.map((q) => q.id)).size, E.quetes.length);
});

test('visible dès le début de l\'événement ; avant, seulement l\'administrateur (aperçu)', () => {
  assert.equal(marquesVisibles('2026-12-25'), false);
  assert.equal(marquesVisibles('2026-12-25', true), true);
  assert.equal(marquesVisibles('2026-12-26'), true);
  assert.equal(marquesVisibles('2027-03-01'), true, 'la collection reste après l\'événement');
});

test('une quête réussie donne un exemplaire de sa carte, une seule fois ; rien hors de l\'événement', () => {
  const c = nouvelleCollection();
  assert.deepEqual(noterMarques(c, combat(), '2026-12-25'), [], 'avant le début');
  assert.equal(c.marques.progres['nemea-c1'] ?? 0, 0);
  let gains = 0;
  for (let i = 0; i < 4; i++) gains += noterMarques(c, combat(), PENDANT).length;
  assert.equal(gains, 0);
  assert.equal(c.marques.progres['nemea-c1'], 4);
  const g = noterMarques(c, combat(), PENDANT);
  assert.deepEqual(g.map((x) => x.carte), ['marque-nemea-cocoach'], '5e victoire : la quête de Cocoach');
  assert.deepEqual(g[0].boosters[0].nouvelles, ['marque-nemea-cocoach']);
  assert.equal(nbExemplaires(c, 'marque-nemea-cocoach'), 1);
  for (let i = 0; i < 5; i++) noterMarques(c, combat(), PENDANT); // jusqu'à 10 victoires : la quête de Darius
  assert.equal(nbExemplaires(c, 'marque-nemea-darius'), 1);
  assert.equal(nbExemplaires(c, 'marque-nemea-cocoach'), 1, 'la quête faite ne redonne rien');
  assert.deepEqual(noterMarques(c, combat(), '2027-01-02'), [], 'après la fin');
});

test('types de quêtes : en ligne, victoires en ligne, tombés, boosters, fusions, carte Nemea', () => {
  const c = nouvelleCollection();
  noterMarques(c, combat({ mode: 'enLigne', gagne: false }), PENDANT);
  assert.equal(c.marques.progres['nemea-c2'], 1, 'combat en ligne perdu : compte quand même');
  assert.equal(c.marques.progres['nemea-d2'] ?? 0, 0, 'mais pas comme victoire en ligne');
  noterMarques(c, combat({ mode: 'enLigne', tombe: true }), PENDANT);
  assert.equal(c.marques.progres['nemea-d2'], 1);
  assert.equal(c.marques.progres['nemea-d3'], 1, 'victoire par tombé');
  noterMarques(c, { type: 'booster', n: 2 }, PENDANT);
  assert.equal(c.marques.progres['nemea-c4'], 2);
  assert.equal(c.marques.progres['nemea-d4'], 2);
  noterMarques(c, { type: 'fusion', etoile: false }, PENDANT);
  assert.ok(c.marques.faites.includes('nemea-c3'), '1 fusion');
  noterMarques(c, combat({ lutteur: 'europe-4' }), PENDANT);
  assert.equal(c.marques.progres['nemea-c5'] ?? 0, 0, 'carte ordinaire');
  noterMarques(c, combat({ lutteur: 'marque-nemea-darius' }), PENDANT);
  assert.equal(c.marques.progres['nemea-c5'], 1, 'avec une carte Nemea');
  assert.equal(quetesDeCarte(c, 'marque-nemea-cocoach').filter((q) => q.faite).length, 1);
});

test('les 20 quêtes réussies : 5 exemplaires de chaque carte', () => {
  const c = nouvelleCollection();
  for (let i = 0; i < 20; i++) {
    noterMarques(c, combat({ mode: 'enLigne', tombe: true, lutteur: 'marque-nemea-cocoach' }), PENDANT);
    noterMarques(c, { type: 'booster', n: 1 }, PENDANT);
  }
  noterMarques(c, { type: 'fusion', etoile: false }, PENDANT);
  noterMarques(c, { type: 'fusion', etoile: false }, PENDANT);
  assert.equal(c.marques.faites.length, 20);
  assert.equal(nbExemplaires(c, 'marque-nemea-marwan'), 5);
  assert.equal(nbExemplaires(c, 'marque-nemea-johnny'), 5);
  assert.equal(nbExemplaires(c, 'marque-nemea-cocoach'), 5);
  assert.equal(nbExemplaires(c, 'marque-nemea-darius'), 5);
});

test('sauvegarde des quêtes Nemea : seulement les quêtes connues, nombres entiers', () => {
  const e = lireMarques({ progres: { 'nemea-c1': 3, 'inconnue': 9, 'nemea-d1': -2, 'nemea-d2': 1.5 }, faites: ['nemea-c3', 'nemea-c3', 'pirate', 4] });
  assert.deepEqual(e, { progres: { 'nemea-c1': 3 }, faites: ['nemea-c3'] });
  assert.deepEqual(lireMarques(null), { progres: {}, faites: [] });
});

test('fonds de chargement Nemea : un des deux à l\'ouverture, ajoutés à la recherche d\'adversaire', () => {
  assert.deepEqual(fondsOuverture('cache'), FONDS);
  assert.deepEqual(fondsOuverture('evenement'), FONDS_NEMEA);
  assert.deepEqual(fondsRecherche('evenement'), [...FONDS_RECHERCHE, ...FONDS_NEMEA]);
  assert.deepEqual(fondsRecherche('cache'), FONDS_RECHERCHE);
  // Après l'événement (06/12/2026) : les fonds Nemea rejoignent la liste des fonds actifs, mélangés aux autres.
  assert.deepEqual(fondsOuverture('apres'), [...FONDS, ...FONDS_NEMEA]);
  assert.deepEqual(fondsAvantCombat('apres'), [...FONDS, ...FONDS_NEMEA]);
  assert.deepEqual(fondsRecherche('apres'), [...FONDS_RECHERCHE, ...FONDS_NEMEA]);
  assert.deepEqual(fondsAvantCombat('evenement'), FONDS);
  assert.equal(phaseNemea('2026-12-25'), 'cache');
  assert.equal(phaseNemea('2026-12-25', true), 'evenement', 'aperçu administrateur');
  assert.equal(phaseNemea(E.debut), 'evenement');
  assert.equal(phaseNemea(E.fin), 'evenement');
  assert.equal(phaseNemea('2027-01-02'), 'apres');
  assert.equal(phaseNemea('2027-01-02', true), 'apres');
  for (const f of FONDS_NEMEA) assert.ok(existsSync(`public/ui/chargement/${f}.webp`), f);
});

test('annonce Nemea : une seule fois, pendant l\'événement, après la première étape du mode histoire', async () => {
  const { annonceNemeaAMontrer } = await import('../src/page/marques');
  assert.equal(annonceNemeaAMontrer([], true, 1, PENDANT), true);
  assert.equal(annonceNemeaAMontrer(['evt-nemea'], true, 1, PENDANT), false, 'déjà vue');
  assert.equal(annonceNemeaAMontrer([], true, 1, '2026-12-25'), false, 'avant');
  assert.equal(annonceNemeaAMontrer([], false, 1, PENDANT), false, 'pas encore de coach');
});

test('puissance des cartes Nemea : celle de leur modèle, à chaque rareté (avant : « · »)', async () => {
  const { puissanceDe } = await import('../src/page/ecrans/filtres');
  for (const c of SERIE_MARQUES) for (const n of ['epique', 'legendaire', 'champion'] as const) {
    const p = puissanceDe(trouverLutteur(c.id), n);
    assert.equal(typeof p, 'number', `${c.id} ${n}`);
    assert.equal(p, puissanceDe(trouverLutteur(c.modele), n));
  }
});

test('fondateur pas encore illustré : il prend les images de son modèle, jamais une carte noire', async () => {
  const { apparenceDe } = await import('../src/page/portrait');
  const { ILLUSTRATIONS_MARQUES } = await import('../src/page/illustrations-createurs');
  const { CARTES_MARQUES, SERIE_MARQUES } = await import('../src/moteur');
  for (const def of CARTES_MARQUES) {
    const a = apparenceDe(def);
    assert.ok(a.images?.epique, `${def.id} : pas d'image Épique`);
    if (!ILLUSTRATIONS_MARQUES[def.id]) {
      const modele = SERIE_MARQUES.find((c) => c.id === def.id)!.modele;
      assert.ok(a.images.epique.includes(`/${modele}/`), `${def.id} : images du modèle ${modele}`);
    }
  }
});

test('fondateurs Nemea illustrés : Marwan et Johnny ont leurs propres images (06/12/2026)', async () => {
  const { apparenceDe } = await import('../src/page/portrait');
  const { CARTES_MARQUES } = await import('../src/moteur');
  const { existsSync } = await import('node:fs');
  for (const q of ['marwan', 'johnny']) {
    const def = CARTES_MARQUES.find((c) => c.id === `marque-nemea-${q}`)!;
    assert.ok(!!apparenceDe(def).images?.epique?.includes(`/nemea-${q}/`), q);
    for (const f of ['epique', 'legendaire', 'champion', 'presentation-mini', 'visage']) assert.ok(existsSync(`public/marques/nemea-${q}/${f}.webp`), `${q} : ${f}`);
  }
});

test('cartes Créateur de Marwan et Johnny : leur image Champion du Monde (06/12/2026)', async () => {
  const { ILLUSTRATIONS_CREATEURS } = await import('../src/page/illustrations-createurs');
  const { existsSync } = await import('node:fs');
  for (const q of ['marwan', 'johnny']) {
    assert.equal(ILLUSTRATIONS_CREATEURS[`createur-${q}`]?.dossier, `createurs/${q}/`, q);
    for (const f of ['champion', 'presentation-mini', 'visage']) assert.ok(existsSync(`public/createurs/${q}/${f}.webp`), `${q} : ${f}`);
  }
});

test('scènes Nemea : Marwan et Johnny parlent avec leurs 7 expressions, bannières et fonds présents (06/12/2026)', async () => {
  const { existsSync } = await import('node:fs');
  const { portraitPersonnage, HUMEURS_FONDATEURS } = await import('../src/page/portrait');
  const { PERSONNAGES } = await import('../src/page/dialogues');
  const { repliquesNemea } = await import('../src/page/annonces');
  for (const q of ['marwan', 'johnny'] as const) {
    assert.equal(PERSONNAGES[q].role, 'Fondateur de Nemea');
    for (const h of HUMEURS_FONDATEURS) assert.ok(existsSync(`public/personnages/${q}/expressions/${h}.webp`), `${q} ${h}`);
    assert.match(portraitPersonnage(q, 'decu'), new RegExp(`personnages/${q}/expressions/decu\\.webp`));
    assert.match(portraitPersonnage(q, 'arrogant'), /expressions\/neutre\.webp/); // humeur qu'il n'a pas : neutre
    assert.ok(repliquesNemea().some((r) => r.qui === q), `${q} parle dans l'annonce`);
  }
  for (const r of repliquesNemea().filter((l) => l.qui === 'marwan' || l.qui === 'johnny')) assert.ok(HUMEURS_FONDATEURS.includes(r.humeur), r.texte);
  for (const b of ['duo', 'marwan', 'johnny', 'trio-cocoach']) assert.ok(existsSync(`public/ui/evenements/nemea-${b}.webp`), b);
});
