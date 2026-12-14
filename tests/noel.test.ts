// Événement de Noël (étape 3 des séries, 02/12/2026) : quête de la semaine, boutique de Noël,
// cadeaux d'événement (style, carte, booster du 24) et sauvegarde.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARTES_NOEL, EVENEMENT_NOEL } from '../src/moteur/config';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';
import { acheterNoel, evenementNoelEnCours, lireNoel, noterNoel, queteNoelDu } from '../src/page/noel';
import { ajouterCredit } from '../functions/src/regles';
import { CALENDRIER_AVENT, creditEvenement } from '../functions/src/evenements-regles';
import { appliquerPortefeuille } from '../src/page/portefeuille';

const T0 = new Date('2026-12-02T10:00:00Z');
const victoire = { type: 'combat', mode: 'arene', gagne: true, niveau: null, auto: false, tombe: false, ecart: 0 } as never;
const defaite = { type: 'combat', mode: 'arene', gagne: false, niveau: null, auto: false, tombe: false, ecart: 0 } as never;
const enLigne = { type: 'combat', mode: 'enLigne', gagne: true, niveau: null, auto: false, tombe: false, ecart: 0 } as never;

test('Noël : une quête par semaine, du 1er au 24 décembre, sans trou', () => {
  assert.ok(evenementNoelEnCours('2026-12-01') && evenementNoelEnCours('2026-12-24'));
  assert.ok(!evenementNoelEnCours('2026-11-30') && !evenementNoelEnCours('2026-12-25'));
  for (let j = 1; j <= 24; j++) assert.ok(queteNoelDu(`2026-12-${String(j).padStart(2, '0')}`), `jour ${j}`);
  assert.equal(queteNoelDu('2026-12-25'), null);
  assert.equal(queteNoelDu('2026-12-08')!.id, 'noel-s2');
});

test('quête 1 : victoires comptées, défaites non ; 1 carte Noël, 1 style, 200 pièces, une seule fois', () => {
  const c = nouvelleCollection();
  const p0 = c.dollars;
  for (let i = 0; i < 9; i++) assert.equal(noterNoel(c, victoire, '2026-12-03', () => 0), null);
  assert.equal(noterNoel(c, defaite, '2026-12-03', () => 0), null);
  const g = noterNoel(c, victoire, '2026-12-03', () => 0)!;
  assert.equal(g.boosters.length, 1);
  assert.ok(g.boosters[0].cartes[0].startsWith('noel-'));
  assert.equal(c.stylesSerie.stock.noel, 1);
  assert.equal(c.dollars, p0 + 200);
  assert.equal(noterNoel(c, victoire, '2026-12-03', () => 0), null); // déjà réussie
  assert.equal(c.stylesSerie.stock.noel, 1);
  assert.equal(c.dollars, p0 + 200);
});

test('quête 2 : booster de Noël de 3 cartes différentes (nouvelles d\'abord) et 200 pièces', () => {
  const c = nouvelleCollection();
  c.exemplaires['noel-cocoach'] = 1;
  const p0 = c.dollars;
  const g = noterNoel(c, { type: 'booster', n: 6 } as never, '2026-12-10', () => 0)!;
  assert.equal(g.boosters.length, 1);
  const cartes = g.boosters[0].cartes;
  assert.equal(cartes.length, 3);
  assert.equal(new Set(cartes).size, 3);
  assert.ok(!cartes.includes('noel-cocoach'));
  assert.deepEqual(g.boosters[0].nouvelles, cartes);
  assert.equal(c.dollars, p0 + 200);
});

test('quête 3 : seulement les victoires en ligne ; 1 style, 2 boosters épiques, 300 pièces', () => {
  const c = nouvelleCollection();
  const p0 = c.dollars;
  assert.equal(noterNoel(c, victoire, '2026-12-16', () => 0), null);
  assert.equal(c.noel.progres['noel-s3'] ?? 0, 0);
  let g = null;
  for (let i = 0; i < 5; i++) g = noterNoel(c, enLigne, '2026-12-16', () => 0.5);
  // 03/12/2026 : sachet de Noël (style + pièces) en premier, puis les 2 épiques.
  assert.equal(g!.boosters.length, 3);
  assert.equal(g!.boosters[0].serie, 'noel');
  assert.ok(g!.boosters.slice(1).every((b) => b.type === 'epique'));
  assert.equal(c.stylesSerie.stock.noel, 1);
  assert.equal(c.dollars, p0 + 300);
});

test('quête 4 : 1 carte Noël (nouvelle si possible), 2 styles, 1 booster de Noël', () => {
  const c = nouvelleCollection();
  for (const l of CARTES_NOEL) c.exemplaires[l.id] = 1; // il les a toutes : une carte au hasard quand même
  let g = null;
  for (let i = 0; i < 6; i++) g = noterNoel(c, victoire, '2026-12-23', () => 0);
  assert.equal(g!.boosters.length, 2);
  assert.equal(g!.boosters[0].cartes.length, 1);
  assert.equal(g!.boosters[1].cartes.length, 3);
  assert.equal(c.stylesSerie.stock.noel, 2);
});

test('boutique de Noël : fermée, trop chère, puis achat d\'un style et d\'une carte', () => {
  const c = nouvelleCollection();
  c.dollars = EVENEMENT_NOEL.prixStyle + EVENEMENT_NOEL.prixCarte;
  assert.ok('erreur' in acheterNoel(c, 'style', '2026-12-05', false, () => 0));
  assert.ok('erreur' in acheterNoel(c, 'style', '2026-12-26', true, () => 0));
  assert.ok(!('erreur' in acheterNoel(c, 'style', '2026-12-05', true, () => 0)));
  assert.equal(c.stylesSerie.stock.noel, 1);
  const r = acheterNoel(c, 'carte', '2026-12-05', true, () => 0);
  assert.ok('booster' in r && r.booster!.cartes[0].startsWith('noel-'));
  assert.equal(c.dollars, 0);
  assert.match((acheterNoel(c, 'style', '2026-12-05', true, () => 0) as { erreur: string }).erreur, /500 pièces/);
});

test('sauvegarde Noël : relue telle quelle, valeurs abîmées ignorées', () => {
  const c = nouvelleCollection();
  noterNoel(c, victoire, '2026-12-03', () => 0);
  assert.deepEqual(depuisSauvegarde(JSON.parse(JSON.stringify(c))).noel, { progres: { 'noel-s1': 1 }, faites: [] });
  assert.deepEqual(lireNoel({ progres: { 'noel-s1': -2, inconnu: 4, 'noel-s2': 3 }, faites: ['noel-s1', 'triche', 3] }), { progres: { 'noel-s2': 3 }, faites: ['noel-s1'] });
  assert.deepEqual(depuisSauvegarde({}).noel, { progres: {}, faites: [] });
});

test('cadeaux d\'événement Noël : style, carte, et booster du 24 (3 cartes Noël)', () => {
  const c = (cadeau: string) => creditEvenement({ cadeau: cadeau as never, titre: 'Noël', quantite: 1, carte: '' });
  assert.equal(c('style-noel').stylesNoel, 1);
  assert.equal(c('carte-noel').cartesNoel, 1);
  assert.equal(c('booster-noel').cartesNoel, 3);
  assert.equal(c('booster-noel').stylesNoel, undefined);
  assert.ok(JSON.stringify(CALENDRIER_AVENT).includes('booster-noel'));
  const col = nouvelleCollection();
  const p = ajouterCredit(null, c('booster-noel'), 'evt-noel-24', T0);
  const recus = appliquerPortefeuille(col, p, () => 0);
  assert.equal(recus.length, 1);
  assert.equal(col.aOuvrir.at(-1)!.boosters.length, 1); // un seul paquet
  assert.equal(CARTES_NOEL.filter((l) => (col.exemplaires[l.id] ?? 0) > 0).length, 3); // 3 cartes différentes
});

test('annonce de l\'événement : une fois, pendant Noël, après le tout début du jeu, plus après l\'onglet Noël', async () => {
  const { annonceAMontrer, noterAnnonceVue } = await import('../src/page/noel');
  const c = nouvelleCollection();
  c.coach = 'Test';
  c.histoire.etape = 0;
  assert.equal(annonceAMontrer(c, '2026-12-05'), false); // pas pendant le tout premier combat
  c.histoire.etape = 3;
  assert.equal(annonceAMontrer(c, '2026-11-30'), false); // pas avant l'événement
  assert.equal(annonceAMontrer(c, '2026-12-05'), true);
  noterAnnonceVue(c, 'evt-noel');
  assert.equal(annonceAMontrer(c, '2026-12-05'), false);
  assert.deepEqual(c.scenesVues.filter((k) => k === 'evt-noel'), ['evt-noel']);
});

test('18 nouveaux créateurs Noël : 3 groupes de 6 maillots, dévoilés les 8, 15 et 22 décembre', async () => {
  const { GROUPES_NOEL, PAR_GROUPE_NOEL, TAILLE_SERIE_NOEL, SERIE_NOEL } = await import('../src/moteur/config');
  const { devoileeLe, cartesNoelDevoilees } = await import('../src/page/noel');
  assert.deepEqual(GROUPES_NOEL.map((g) => [g.id, g.devoile]), [['rouge', '2026-12-08'], ['wbc', '2026-12-15'], ['noel', '2026-12-22']]);
  assert.equal(GROUPES_NOEL.length * PAR_GROUPE_NOEL, TAILLE_SERIE_NOEL - 6);
  // Au plus 6 cartes par groupe (sans les cartes gardées pour l'easter egg, sorties de la série le 07/12/2026) ;
  // les 6 créateurs actuels sont toujours dévoilés.
  for (const g of GROUPES_NOEL) assert.ok(SERIE_NOEL.filter((c) => c.groupe === g.id && c.attente !== 'easter egg').length <= PAR_GROUPE_NOEL, g.id);
  assert.ok(devoileeLe('noel-cocoach', '2026-12-01'));
  assert.equal(cartesNoelDevoilees('2026-12-02').length, 6);
});

test('série Noël : étoiles achetées 500 / 1 000 / 1 500 pièces, jamais sur une autre série', async () => {
  const { ameliorationNoel, etoileNoel, evoluerNoel, prixEtoileNoel } = await import('../src/page/noel');
  const c = nouvelleCollection();
  c.exemplaires['noel-quentin'] = 1;
  const a = ameliorationNoel(c, 'noel-quentin');
  assert.equal(a?.type, 'etoile'); // déjà Champion du Monde : des étoiles
  assert.match(evoluerNoel(c, 'noel-quentin')!, /ne peut pas/);
  const action = (a as { actions: string[] }).actions[0] as never;
  c.dollars = 2999;
  assert.equal(prixEtoileNoel(c, 'noel-quentin', action), 500);
  assert.equal(etoileNoel(c, 'noel-quentin', action), null);
  assert.equal(prixEtoileNoel(c, 'noel-quentin', action), 1000);
  assert.equal(etoileNoel(c, 'noel-quentin', action), null);
  assert.match(etoileNoel(c, 'noel-quentin', action)!, /1500 pièces/); // 1 499 pièces restantes
  c.dollars += 1;
  assert.equal(etoileNoel(c, 'noel-quentin', action), null);
  assert.equal(c.dollars, 0);
  assert.equal(c.etoiles['noel-quentin'][action], 3);
  assert.match(etoileNoel(c, 'noel-quentin', action)!, /3 étoiles/);
  // Une carte de la série de base ne s'achète pas avec des pièces.
  c.exemplaires['usa'] = 1;
  assert.equal(ameliorationNoel(c, 'usa'), null);
});

test('Sofiane (groupe maillot rouge) : dévoilé le 8 décembre, Légendaire, Champion du Monde pour 3 000 pièces', async () => {
  const { cartesNoelDevoilees, ameliorationNoel, evoluerNoel } = await import('../src/page/noel');
  const { gradeDe } = await import('../src/page/collection');
  assert.ok(!cartesNoelDevoilees('2026-12-07').some((l) => l.id === 'noel-sofiane'));
  assert.ok(cartesNoelDevoilees('2026-12-08').some((l) => l.id === 'noel-sofiane'));
  const c = nouvelleCollection();
  c.exemplaires['noel-sofiane'] = 1;
  assert.deepEqual(ameliorationNoel(c, 'noel-sofiane'), { type: 'champion', prix: 3000 });
  c.dollars = 2999;
  assert.match(evoluerNoel(c, 'noel-sofiane')!, /3000 pièces/);
  c.dollars = 3000;
  assert.equal(evoluerNoel(c, 'noel-sofiane'), null);
  assert.equal(gradeDe(c, 'noel-sofiane'), 2);
  assert.equal(c.dollars, 0);
  assert.equal(ameliorationNoel(c, 'noel-sofiane')?.type, 'etoile');
});

test('créateurs de la série Noël : créateurs de contenu (« Créateur ») et lutteurs connus (« Lutteur » ou « Légende de la lutte »)', async () => {
  const { SERIE_NOEL, CARTES_NOEL } = await import('../src/moteur/config');
  for (const c of SERIE_NOEL) {
    assert.ok(['contenu', 'lutteur', 'equipe', 'coach', 'sponsor'].includes(c.categorie), c.id);
    if (c.categorie === 'contenu') assert.equal(c.mention, undefined, `${c.id} : la mention ne sert qu'aux lutteurs connus`);
    const carte = CARTES_NOEL.find((l) => l.id === c.id);
    if (carte) assert.ok(carte.origine.startsWith(c.categorie === 'contenu' ? 'Créateur' : c.categorie === 'equipe' ? 'Team' : c.categorie === 'coach' ? 'Coach' : c.categorie === 'sponsor' ? 'Sponsor' : c.mention ?? 'Lutteur'), c.id);
  }
  assert.equal(CARTES_NOEL.find((l) => l.id === 'noel-sofiane')!.origine, 'Lutteur');
  assert.equal(CARTES_NOEL.find((l) => l.id === 'noel-quentin')!.origine, 'Créateur');
});

test('TEAM WARRIOR : nation Réunion 🇷🇪 écrite sur ses cartes, statistiques de la nation de jeu', async () => {
  const { CARTES_NOEL, CHAMPIONS } = await import('../src/moteur/config');
  const { defCreateur } = await import('../src/moteur/createur');
  const noel = CARTES_NOEL.find((l) => l.id === 'noel-teamwarrior')!;
  assert.equal(noel.origine, 'Team · Réunion 🇷🇪');
  const cr = defCreateur({ code: 'TEAMWARRIOR', nom: 'TEAM WARRIOR', nation: 'europe' });
  assert.equal(cr.origine, 'Team · Réunion 🇷🇪');
  assert.equal(cr.force, CHAMPIONS.find((c) => c.nation === 'europe')!.force);
  // Fiche Firebase avec nation « reunion » : reconnue, mêmes statistiques, même mention.
  const { createurValide } = await import('../src/page/createurs');
  assert.ok(createurValide({ code: 'TEAMWARRIOR', nom: 'TEAM WARRIOR', nation: 'reunion', image: '' }));
  const cr2 = defCreateur({ code: 'TEAMWARRIOR', nom: 'TEAM WARRIOR', nation: 'reunion' });
  assert.equal(cr2.origine, 'Team · Réunion 🇷🇪');
  assert.equal(cr2.force, cr.force);
  assert.ok(!createurValide({ code: 'XX1', nom: 'X', nation: 'atlantide', image: '' }));
});

test('Coach David (COACHDAVILUTTE) : mention « Coach · France 🇫🇷 », statistiques d\'Europe', async () => {
  const { defCreateur } = await import('../src/moteur/createur');
  const { createurValide } = await import('../src/page/createurs');
  assert.ok(createurValide({ code: 'COACHDAVILUTTE', nom: 'Coach David', nation: 'france', image: '' }));
  assert.equal(defCreateur({ code: 'COACHDAVILUTTE', nom: 'Coach David', nation: 'france' }).origine, 'Coach · France 🇫🇷');
  assert.equal(defCreateur({ code: 'COACHDAVILUTTE', nom: 'Coach David', nation: 'europe' }).origine, 'Coach · France 🇫🇷');
});

test('premier défi d\'un créateur réussi = sa carte ; rattrapage dans la boîte si elle manque', async () => {
  const { rattraperCartesCreateurs } = await import('../src/page/challenges');
  const c = nouvelleCollection();
  c.createurs = [{ code: 'MALIK', nom: 'Malik', nation: 'europe', image: '' }, { code: 'QUENTIN', nom: 'Quentin', nation: 'europe', image: '' }];
  c.challenges.faits = { MALIK: 1 }; // défi réussi, carte absente
  const r = rattraperCartesCreateurs(c);
  assert.deepEqual(r.map((x) => x.nom), ['Malik']);
  assert.equal(c.exemplaires['createur-malik'], 1);
  assert.deepEqual(rattraperCartesCreateurs(c), []); // une seule fois
  assert.equal(c.exemplaires['createur-quentin'] ?? 0, 0); // pas de défi réussi : rien
});

test('série Noël : statistiques et actions de leur rareté, un modèle différent pour chaque carte', async () => {
  const { CARTES_NOEL, SERIE_NOEL, CHAMPIONS, LUTTEURS } = await import('../src/moteur/config');
  // Yalouz et Yanis (14/12/2026) reprennent les modèles des cartes easter egg : TEAM NEMEA (jamais dévoilée) et Cocoach
  // WBC Game (dévoilée finalement le 15/12, Corentin, 14/12/2026). Exceptions : la carte easter egg, et Yanis / Cocoach WBC.
  const modeles = SERIE_NOEL.filter((c) => c.attente !== 'easter egg' && c.id !== 'noel-yanis').map((c) => c.modele);
  assert.equal(new Set(modeles).size, modeles.length, 'deux cartes Noël ont le même modèle');
  for (const c of SERIE_NOEL) {
    if (c.modele === 'cocoach') continue;
    const m = [...CHAMPIONS, ...LUTTEURS].find((x) => x.id === c.modele);
    assert.ok(m, `${c.id} : modèle inconnu`);
    assert.equal(m!.rarete, c.rarete, `${c.id} : modèle d'une autre rareté`);
  }
  // Deux cartes Noël peuvent avoir les mêmes actions (Corentin, 03/12/2026 : il n'y a pas assez de Légendaires aux
  // actions différentes), jamais le même modèle (contrôlé plus haut) : leurs chiffres restent différents.
  const chiffres = CARTES_NOEL.map((l) => `${l.rarete}:${l.force}:${l.enduranceMax}:${l.recuperation}:${[...l.actions].sort().join(',')}`);
  assert.equal(new Set(chiffres).size, CARTES_NOEL.length, 'deux cartes Noël sont identiques');
  // Des actions en double sont permises dans la série, mais pas dans une même famille (Corentin, 04/12/2026).
  for (const f of new Set(CARTES_NOEL.map((l) => l.familleNoel))) {
    const jeux = CARTES_NOEL.filter((l) => l.familleNoel === f).map((l) => [...l.actions].sort().join(','));
    assert.equal(new Set(jeux).size, jeux.length, `famille ${f} : deux cartes ont les mêmes actions`);
  }
  assert.ok(CARTES_NOEL.find((l) => l.id === 'noel-sofiane')!.force !== CARTES_NOEL.find((l) => l.id === 'noel-teamwarrior')!.force);
});

test('série Noël : +3 % d\'endurance, de force et de récupération sur le modèle', async () => {
  const { CARTES_NOEL, LUTTEURS, BONUS_SERIE_NOEL } = await import('../src/moteur/config');
  assert.equal(BONUS_SERIE_NOEL, 0.03);
  const sofiane = CARTES_NOEL.find((l) => l.id === 'noel-sofiane')!;
  const modele = LUTTEURS.find((l) => l.id === 'azerbaidjan-1')!;
  assert.equal(sofiane.force, Math.round(modele.force * 1.03));
  assert.equal(sofiane.enduranceMax, Math.round(modele.enduranceMax * 1.03));
  assert.ok(sofiane.recuperation > modele.recuperation);
});

test('familles de la série Noël : même spéciale par famille, deck de départ valide, nation affichée inchangée', async () => {
  const { CARTES_NOEL, FAMILLES_NOEL, verifierDeck } = await import('../src/moteur/config');
  for (const l of CARTES_NOEL) {
    assert.ok(l.familleNoel && FAMILLES_NOEL[l.familleNoel], l.id);
    assert.equal(l.familleSpeciale, FAMILLES_NOEL[l.familleNoel!].speciale, l.id);
    assert.equal(verifierDeck(l, l.actions), null, `${l.id} : il faut une action de sa spéciale`);
  }
  assert.equal(CARTES_NOEL.find((l) => l.id === 'noel-quentin')!.familleNoel, 'bleu');
  assert.equal(CARTES_NOEL.find((l) => l.id === 'noel-sofiane')!.familleNoel, 'rouge');
  assert.equal(CARTES_NOEL.find((l) => l.id === 'noel-teamwarrior')!.origine, 'Team · Réunion 🇷🇪');
});

test('étiquette « ❄ Famille · +3 % » aux couleurs de sa famille (4 couleurs différentes)', async () => {
  const { FAMILLES_NOEL } = await import('../src/moteur/config');
  const { etiquetteFamille } = await import('../src/page/carte-serie');
  const fonds = new Set<string>();
  for (const [id, f] of Object.entries(FAMILLES_NOEL)) {
    const html = etiquetteFamille(id);
    assert.ok(html.includes(f.couleurs.fond[1]) && html.includes(`color:${f.couleurs.texte}`), id);
    assert.ok(html.includes(`❄ ${f.nom} · +3 %`), id);
    fonds.add(f.couleurs.fond[1]);
  }
  assert.equal(fonds.size, 4);
  assert.ok(etiquetteFamille(undefined).includes(FAMILLES_NOEL.bleu.couleurs.fond[1]));
});

test('cartes Noël dans les boosters : une chance par booster (1 %, 3 %, 5 %), seulement en décembre, en priorité une carte manquante', async () => {
  const { EVENEMENT_NOEL, creerHasard } = await import('../src/moteur');
  const { nouvelleCollection, ouvrirBooster, nbExemplaires } = await import('../src/page/collection');
  const { cartesNoelDevoilees } = await import('../src/page/noel');
  const D = EVENEMENT_NOEL.dansBoosters;
  assert.deepEqual(D.chances, { classique: 0.01, rare: 0.03, epique: 0.05 });
  assert.equal(D.fin, '2026-12-31');
  const essai = (type: 'classique' | 'rare' | 'epique', jour: string, n = 20000) => {
    const c = nouvelleCollection(); const h = creerHasard(7); let avecNoel = 0;
    for (let i = 0; i < n; i++) {
      const b = ouvrirBooster(c, h, type, jour);
      const nb = b.cartes.filter((id) => id.startsWith('noel-')).length;
      assert.ok(nb <= 1, 'jamais plus d\'une carte Noël par booster');
      assert.equal(b.cartes.length, { classique: 3, rare: 5, epique: 8 }[type], 'le booster garde son nombre de cartes');
      if (nb) { avecNoel++; assert.ok(b.cartes.at(-1)!.startsWith('noel-'), 'la carte Noël s\'ouvre en dernier'); }
    }
    return avecNoel / n;
  };
  for (const [type, p] of Object.entries(D.chances) as ['classique' | 'rare' | 'epique', number][]) {
    const f = essai(type, '2026-12-20');
    assert.ok(f > p * 0.7 && f < p * 1.3, `${type} : ${f}`);
    assert.equal(essai(type, '2027-01-01', 2000), 0, `${type} : plus rien après le 31 décembre`);
    assert.equal(essai(type, '2026-11-30', 2000), 0, `${type} : rien avant le 1er décembre`);
  }
  // Le 31 décembre compte encore ; avant le 8 décembre, seules les cartes dévoilées (pas Sofiane) peuvent sortir.
  assert.ok(essai('epique', '2026-12-31', 4000) > 0);
  const c = nouvelleCollection(); const h = creerHasard(3); const vues = new Set<string>();
  for (let i = 0; i < 6000; i++) for (const id of ouvrirBooster(c, h, 'epique', '2026-12-05').cartes) if (id.startsWith('noel-')) vues.add(id);
  const devoilees = cartesNoelDevoilees('2026-12-05').map((l) => l.id);
  assert.ok([...vues].every((id) => devoilees.includes(id)) && !vues.has('noel-sofiane'));
  // Priorité aux cartes manquantes : toutes les cartes dévoilées finissent par sortir.
  assert.equal(vues.size, devoilees.length);
  assert.ok(devoilees.every((id) => nbExemplaires(c, id) >= 1));
});

test('StickiFlo (03/12/2026) : lutteur connu du Pôle Nord, groupe maillot de Noël (22 décembre), ❄ 013 puis 014/042', async () => {
  const { numeroSerie } = await import('../src/page/series');
  const { SERIE_NOEL, GROUPES_NOEL } = await import('../src/moteur/config');
  const c = CARTES_NOEL.find((l) => l.id === 'noel-stickiflo')!;
  assert.equal(c.origine, 'Lutteur · Pôle Nord 🎅🏻');
  assert.equal(c.familleNoel, 'noel');
  assert.equal(SERIE_NOEL.find((x) => x.id === 'noel-stickiflo')!.groupe, 'noel');
  assert.equal(GROUPES_NOEL.find((g) => g.id === 'noel')!.devoile, '2026-12-22');
  assert.deepEqual([numeroSerie('noel-stickiflo', 'legendaire')?.numero, numeroSerie('noel-stickiflo', 'champion')?.numero], [19, 20]); // après Jo, Rifat et Améline
});

test('groupe WBC : Johnny, Marwan et Cocoach WBC Game cachés jusqu\'au mardi 15 décembre ; TEAM NEMEA gardée pour un easter egg (07/12 et 14/12/2026)', async () => {
  const { CARTES_NOEL } = await import('../src/moteur/config');
  const { cartesNoelDevoilees } = await import('../src/page/noel');
  const { numeroSerie } = await import('../src/page/series');
  for (const id of ['noel-johnny', 'noel-marwan', 'noel-cocoach-wbc', 'noel-jo-nemea']) {
    const c = CARTES_NOEL.find((l) => l.id === id)!;
    assert.equal(c.familleNoel, 'wbc', id);
    assert.equal(c.familleSpeciale, 'feinte', id);
    assert.ok(!cartesNoelDevoilees('2026-12-14').some((l) => l.id === id), `${id} caché avant le 15`);
    const easter = id === 'noel-jo-nemea';
    assert.equal(cartesNoelDevoilees('2026-12-15').some((l) => l.id === id), !easter, `${id} ${easter ? 'jamais dévoilé (easter egg)' : 'dévoilé le 15'}`);
  }
  // Yalouz et Yanis prennent les places 25 à 28 (07/12/2026), puis Cocoach WBC Game et JO & PROZIS (dévoilées le
  // 15/12) ; TEAM NEMEA, l'easter egg, en dernier (14/12/2026).
  assert.deepEqual(['noel-johnny', 'noel-marwan', 'noel-yalouz', 'noel-yanis', 'noel-cocoach-wbc', 'noel-jo-prozis', 'noel-jo-nemea'].flatMap((id) => ['legendaire', 'champion'].map((r) => numeroSerie(id, r as 'legendaire' | 'champion')?.numero)), [21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34]);
});

test('sponsors Yalouz (Corentin, 07/12/2026) : Yalouz père et Yanis, « Sponsor · France 🇫🇷 », groupe WBC dévoilé le 15 décembre', async () => {
  const { CARTES_NOEL, SERIE_NOEL, FAMILLES_NOEL } = await import('../src/moteur/config');
  const { cartesNoelDevoilees } = await import('../src/page/noel');
  for (const [id, nom] of [['noel-yalouz', 'Yalouz'], ['noel-yanis', 'Yanis']]) {
    const c = CARTES_NOEL.find((l) => l.id === id)!;
    assert.equal(c.nom, nom);
    assert.equal(c.origine, 'Sponsor · France 🇫🇷');
    assert.equal(c.rarete, 'legendaire');
    assert.equal(c.familleNoel, 'wbc');
    assert.ok(c.actions.some((a) => a === FAMILLES_NOEL.wbc.speciale), `${id} : une action de feinte (famille WBC)`);
    assert.ok(!SERIE_NOEL.find((x) => x.id === id)!.attente, `${id} : pas en attente`);
    assert.ok(!cartesNoelDevoilees('2026-12-14').some((l) => l.id === id), `${id} caché avant le 15`);
    assert.ok(cartesNoelDevoilees('2026-12-15').some((l) => l.id === id), `${id} dévoilé le 15`);
  }
  // Groupe WBC visible des joueurs (14/12/2026) : Johnny, Marwan, Yalouz, Yanis, Cocoach WBC Game, JO & PROZIS.
  assert.deepEqual(cartesNoelDevoilees('2026-12-15').filter((l) => l.familleNoel === 'wbc').map((l) => l.id), ['noel-johnny', 'noel-marwan', 'noel-yalouz', 'noel-yanis', 'noel-cocoach-wbc', 'noel-jo-prozis']);
});

test('nouvelles cartes Noël (groupe WBC) : puissance minimum et 3 points d\'écart au plus (Corentin, 06/12/2026)', async () => {
  const { SERIE_NOEL, PUISSANCE_NOEL: P } = await import('../src/moteur/config');
  const { PUISSANCES } = await import('../src/page/puissances');
  const groupe = SERIE_NOEL.filter((c) => c.groupe === 'wbc' && c.illustree).map((c) => c.id);
  assert.ok(groupe.length >= 2);
  for (const niv of ['legendaire', 'champion'] as const) {
    const notes = groupe.map((id) => PUISSANCES[id][niv]!);
    for (const [k, id] of groupe.entries()) assert.ok(notes[k] >= P[niv], `${id} ${niv} : ${notes[k]} < ${P[niv]}`);
    assert.ok(Math.max(...notes) - Math.min(...notes) <= P.ecartMax, `${niv} : écart ${notes.join(' / ')}`);
  }
});

test('JO & PROZIS : accord de Prozis confirmé (Corentin, 14/12/2026), dévoilée le 15 décembre avec le groupe WBC', async () => {
  const { CARTES_NOEL, SERIE_NOEL } = await import('../src/moteur/config');
  const { cartesNoelDevoilees, devoileeLe } = await import('../src/page/noel');
  const c = CARTES_NOEL.find((l) => l.id === 'noel-jo-prozis')!;
  assert.equal(c.nom, 'JO & PROZIS');
  assert.equal(c.familleNoel, 'wbc');
  assert.equal(SERIE_NOEL.find((x) => x.id === 'noel-jo-prozis')!.attente, undefined);
  assert.ok(!devoileeLe('noel-jo-prozis', '2026-12-14'));
  assert.ok(devoileeLe('noel-jo-prozis', '2026-12-15'));
  assert.ok(cartesNoelDevoilees('2026-12-31').some((l) => l.id === 'noel-jo-prozis'));
});

test('nouveaux créateurs (06/12/2026) : mention « Coach » pour les 4 coachs, « MMA Champion » pour Virgil et Axel', async () => {
  const { defCreateur } = await import('../src/moteur/createur');
  for (const code of ['TONY', 'MICKA', 'ERIC', 'ALDRIC', 'PEDRO']) assert.equal(defCreateur({ code, nom: code, nation: 'france' }).origine, 'Coach · France 🇫🇷', code);
  for (const code of ['VIRGIL', 'AXEL', 'MANON']) assert.equal(defCreateur({ code, nom: code, nation: 'france' }).origine, 'MMA Champion · France 🇫🇷', code);
});
