// Événements cadeau (01/12/2026) : règles du serveur (functions/src/evenements-regles.ts), passage par le
// portefeuille (une seule fois par joueur) et ajout à la collection.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ajouterCredit } from '../functions/src/regles';
import { CADEAUX, ID_CADEAUX, CALENDRIER_AVENT, JOURS_SPECIAUX_AVENT, evenementsAvent, fusionnerEvenements, heureDeParis, libelleCadeau, creditEvenement, evenementActif, idCreditEvenement, nouvelEvenement, tempsRestant, validerEvenement } from '../functions/src/evenements-regles';
import { appliquerPortefeuille, depuisFirestore } from '../src/page/portefeuille';
import { evenementDepuisFirestore, evenementsEnCours, cadeauRecu, statutCadeau } from '../src/page/evenements-en-ligne';
import { nouvelleCollection } from '../src/page/collection';
import { CHAMPIONS, DARIUS } from '../src/moteur';
import { existsSync } from 'node:fs';

const T0 = new Date('2026-12-01T10:00:00Z');

test('14 cadeaux, chacun avec sa bannière dans le jeu (dont 3 de la série Noël)', () => {
  assert.equal(ID_CADEAUX.length, 14);
  for (const id of ID_CADEAUX) assert.ok(existsSync(`public/ui/evenements/evenement-${id}.webp`), id);
});

test('demande d\'événement : cadeau connu, titre obligatoire, 24 h par défaut, quantité bornée, carte pour le pack', () => {
  assert.deepEqual(validerEvenement({ cadeau: 'booster-epique', titre: ' Cadeau 24 h ' }), { cadeau: 'booster-epique', titre: 'Cadeau 24 h', quantite: 1, carte: '', heures: 24 });
  assert.deepEqual(validerEvenement({ cadeau: 'pieces', titre: 'x', heures: 48 }), { cadeau: 'pieces', titre: 'x', quantite: 500, carte: '', heures: 48 });
  assert.deepEqual(validerEvenement({ cadeau: 'pass', titre: 'x', quantite: 7 }), { cadeau: 'pass', titre: 'x', quantite: 7, carte: '', heures: 24 });
  assert.deepEqual(validerEvenement({ cadeau: 'pack-mystere', titre: 'x', carte: 'darius' }), { cadeau: 'pack-mystere', titre: 'x', quantite: 1, carte: 'darius', heures: 24 });
  for (const mauvais of [null, {}, { cadeau: 'voiture', titre: 'x' }, { cadeau: 'pieces' }, { cadeau: 'pieces', titre: 'x', quantite: 0 },
    { cadeau: 'pieces', titre: 'x', quantite: 1.5 }, { cadeau: 'pass', titre: 'x', quantite: 400 }, { cadeau: 'buff-1', titre: 'x', heures: 0 },
    { cadeau: 'buff-1', titre: 'x', heures: 200 }, { cadeau: 'pack-mystere', titre: 'x' }, { cadeau: 'pack-mystere', titre: 'x', carte: '../x' }]) {
    assert.equal(typeof validerEvenement(mauvais), 'string', JSON.stringify(mauvais));
  }
});

test('un événement est en cours entre son début et sa fin, sauf s\'il est arrêté', () => {
  const e = nouvelEvenement({ cadeau: 'buff-5', titre: 'x', quantite: 1, carte: '', heures: 24 }, 'e1', T0);
  assert.equal(e.fin, '2026-12-02T10:00:00.000Z');
  assert.ok(evenementActif(e, new Date('2026-12-01T10:00:00Z')));
  assert.ok(evenementActif(e, new Date('2026-12-02T09:59:59Z')));
  assert.ok(!evenementActif(e, new Date('2026-12-02T10:00:00Z')));
  assert.ok(!evenementActif(e, new Date('2026-12-01T09:00:00Z')));
  assert.ok(!evenementActif({ ...e, arrete: true }, T0));
  assert.equal(tempsRestant(e.fin, new Date('2026-12-01T10:48:00Z')), '23 h 12');
  assert.equal(tempsRestant(e.fin, new Date('2026-12-02T09:15:00Z')), '45 min');
  assert.equal(tempsRestant(e.fin, new Date('2026-12-03T00:00:00Z')), 'terminé');
});

test('chaque cadeau crédite ce qu\'annonce sa publication', () => {
  const c = (cadeau: string, quantite = 1, carte = '') => creditEvenement({ cadeau: cadeau as never, titre: 'Noël', quantite, carte });
  assert.equal(c('booster-classique').classiques, 1);
  assert.equal(c('booster-rare').rares, 1);
  assert.equal(c('booster-epique').epiques, 1);
  assert.deepEqual(c('buff-2').buffs, { 2: 1 });
  assert.equal(c('carte-legendaire').legendaires, 1);
  assert.equal(c('carte-champion').champions, 1);
  assert.equal(c('pieces', 500).pieces, 500);
  assert.equal(c('pass', 3).passJours, 3);
  const pack = c('pack-mystere', 1, 'darius');
  assert.deepEqual([pack.epiques, pack.buffs, pack.cartes], [1, { 5: 1 }, ['darius']]);
  assert.equal(c('pieces', 10).motif, 'Événement : Noël');
  for (const id of ID_CADEAUX) assert.ok(CADEAUX[id].nom);
});

test('le cadeau d\'un événement n\'est donné qu\'une fois au même joueur', () => {
  const e = nouvelEvenement({ cadeau: 'pieces', titre: 'x', quantite: 500, carte: '', heures: 24 }, 'e2', T0);
  let p = ajouterCredit(null, creditEvenement(e), idCreditEvenement(e.id), T0);
  p = ajouterCredit(p, creditEvenement(e), idCreditEvenement(e.id), T0); // deuxième ouverture du jeu
  assert.equal(p.credits.length, 1);
  const col = nouvelleCollection();
  const avant = col.dollars;
  appliquerPortefeuille(col, p);
  appliquerPortefeuille(col, p);
  assert.equal(col.dollars, avant + 500);
  assert.ok(cadeauRecu(col, e));
});

test('la collection reçoit booster classique, buff et carte précise (pack mystère)', () => {
  const col = nouvelleCollection();
  const buffs5 = col.buffs['5'] ?? 0;
  const p = ajouterCredit(null, creditEvenement({ cadeau: 'pack-mystere', titre: 'x', quantite: 1, carte: DARIUS.id }), 'evt-p', T0);
  const p2 = ajouterCredit(p, creditEvenement({ cadeau: 'booster-classique', titre: 'y', quantite: 1, carte: '' }), 'evt-c', T0);
  appliquerPortefeuille(col, p2, () => 0.3);
  assert.equal(col.buffs['5'], buffs5 + 1);
  assert.ok((col.exemplaires[DARIUS.id] ?? 0) >= 1);
  const recues = col.aOuvrir.flatMap((r) => r.boosters);
  assert.equal(recues.length, 3); // booster épique + carte spéciale, puis booster classique
  // Une carte inconnue est ignorée sans rien casser.
  const col2 = nouvelleCollection();
  appliquerPortefeuille(col2, ajouterCredit(null, { pieces: 0, passJours: 0, motif: 'x', cartes: ['inconnue'] }, 'z', T0));
  assert.equal(col2.aOuvrir.length, 0);
});

test('lecture Firestore : nouveaux champs du portefeuille et événements', () => {
  const p = depuisFirestore({ credits: { arrayValue: { values: [{ mapValue: { fields: {
    id: { stringValue: 'evt-1' }, pieces: { integerValue: '0' }, passJours: { integerValue: '0' }, motif: { stringValue: 'Événement : x' }, date: { stringValue: T0.toISOString() },
    classiques: { integerValue: '1' }, buffs: { mapValue: { fields: { 5: { integerValue: '1' } } } }, cartes: { arrayValue: { values: [{ stringValue: CHAMPIONS[0].id }] } },
  } } }] } } } as never);
  assert.deepEqual([p.credits[0].classiques, p.credits[0].buffs, p.credits[0].cartes], [1, { 5: 1 }, [CHAMPIONS[0].id]]);
  const e = evenementDepuisFirestore('projects/x/databases/(default)/documents/evenements/abc', {
    cadeau: { stringValue: 'buff-1' }, titre: { stringValue: 'Cadeau' }, quantite: { integerValue: '1' }, carte: { stringValue: '' },
    debut: { stringValue: '2026-12-01T10:00:00.000Z' }, fin: { stringValue: '2026-12-02T10:00:00.000Z' }, arrete: { booleanValue: false },
  });
  assert.equal(e?.id, 'abc');
  assert.equal(evenementDepuisFirestore('x/y', { cadeau: { stringValue: 'voiture' } }), null);
  assert.deepEqual(evenementsEnCours([e!], new Date('2026-12-01T12:00:00Z')).map((x) => x.id), ['abc']);
  assert.deepEqual(evenementsEnCours([e!], new Date('2026-12-03T12:00:00Z')), []);
});

test('bannière : statut du cadeau pendant tout l\'événement (0.62.1)', () => {
  const e = nouvelEvenement({ cadeau: 'booster-epique', titre: 'Test', quantite: 1, carte: '', heures: 1 }, 'e9', T0);
  const col = nouvelleCollection();
  assert.equal(statutCadeau(col, e, false), 'compte');
  assert.equal(statutCadeau(col, e, true), 'chargement');
  appliquerPortefeuille(col, ajouterCredit(null, creditEvenement(e), idCreditEvenement(e.id), T0));
  assert.equal(statutCadeau(col, e, true), 'a-recuperer');
  const r = col.aOuvrir.find((x) => x.evenement === e.id);
  assert.equal(r?.source, 'evenement');
  assert.equal(r?.cadeau, 'booster-epique'); // pour afficher sa bannière dans « Récompenses à ouvrir »
  col.aOuvrir = col.aOuvrir.filter((x) => x !== r); // ouvert
  assert.equal(statutCadeau(col, e, true), 'recupere');
  // Pièces : depuis la 0.70.0, elles aussi s'ouvrent avec l'animation (rangées dans la boîte).
  const p = nouvelEvenement({ cadeau: 'pieces', titre: 'x', quantite: 500, carte: '', heures: 1 }, 'e10', T0);
  appliquerPortefeuille(col, ajouterCredit(null, creditEvenement(p), idCreditEvenement(p.id), T0));
  assert.equal(statutCadeau(col, p, true), 'a-recuperer');
  const rp = col.aOuvrir.find((x) => x.evenement === p.id);
  assert.equal(rp?.boosters[0].dollars, 500);
  col.aOuvrir = col.aOuvrir.filter((x) => x !== rp);
  assert.equal(statutCadeau(col, p, true), 'recupere');
});

test('libellé de la bannière', () => {
  assert.equal(libelleCadeau({ cadeau: 'pieces', quantite: 500 }), '500 pièces offertes');
  assert.equal(libelleCadeau({ cadeau: 'pass', quantite: 3 }), '3 jours de Pass offerts');
  assert.equal(libelleCadeau({ cadeau: 'booster-epique', quantite: 1 }), 'Un booster épique offert');
  assert.equal(libelleCadeau({ cadeau: 'carte-champion', quantite: 1 }), 'Une carte Champion du Monde offerte');
});

test('calendrier de l\'Avent : 24 jours, jours spéciaux, pièces réparties, 6 h à Paris pendant 24 h', () => {
  const ev = evenementsAvent(2026);
  assert.deepEqual(Object.keys(CALENDRIER_AVENT).map(Number), Array.from({ length: 24 }, (_, i) => i + 1));
  assert.equal(new Set(ev.map((e) => e.id)).size, ev.length, 'identifiants uniques');
  for (const j of JOURS_SPECIAUX_AVENT) assert.ok(CALENDRIER_AVENT[j].length >= 3, `jour ${j} spécial`);
  const pieces = ev.filter((e) => e.cadeau === 'pieces').reduce((t, e) => t + e.quantite, 0);
  assert.equal(pieces, 2500); // 4 × 250 + 10 × 100 + 500 le 24
  assert.equal(ev.filter((e) => e.cadeau === 'pieces' && e.quantite === 500).length, 1); // seulement le 24
  const j1 = ev.filter((e) => e.id.startsWith('avent-2026-12-01'));
  assert.equal(j1[0].debut, '2026-12-01T05:00:00.000Z'); // 6 h à Paris (heure d'hiver)
  assert.equal(j1[0].fin, '2026-12-02T05:00:00.000Z');
  assert.equal(heureDeParis(2026, 7, 1, 6), '2026-07-01T04:00:00.000Z'); // heure d'été
  for (const e of ev) assert.equal(typeof validerEvenement({ cadeau: e.cadeau, titre: e.titre, quantite: e.quantite, carte: e.carte || undefined }), 'object', e.id);
  const pack = ev.find((e) => e.cadeau === 'pack-mystere');
  assert.equal(pack?.carte, 'cocoach');
});

test('calendrier de l\'Avent : en cours au bon moment, arrêté par une fiche de la base', () => {
  const tous = fusionnerEvenements([]);
  assert.deepEqual(evenementsEnCours(tous, new Date('2026-12-05T18:30:00Z')).map((e) => e.id), ['avent-2026-12-05-1', 'avent-2026-12-05-2', 'avent-2026-12-05-3']);
  assert.deepEqual(evenementsEnCours(tous, new Date('2026-12-01T04:59:00Z')), []);
  assert.deepEqual(evenementsEnCours(tous, new Date('2026-12-25T18:00:00Z')), []);
  const arrete = { ...tous.find((e) => e.id === 'avent-2026-12-02-1')!, arrete: true };
  const avec = fusionnerEvenements([arrete]);
  assert.equal(avec.filter((e) => e.id === arrete.id).length, 1);
  assert.deepEqual(evenementsEnCours(avec, new Date('2026-12-02T18:00:00Z')), []);
});

test('pack mystère du 24 : la carte de Cocoach arrive avec ses 4 étoiles', () => {
  const col = nouvelleCollection();
  const pack = evenementsAvent().find((e) => e.cadeau === 'pack-mystere')!;
  appliquerPortefeuille(col, ajouterCredit(null, creditEvenement(pack), idCreditEvenement(pack.id), T0), () => 0.4);
  assert.equal(col.exemplaires.cocoach, 1);
  assert.equal(Object.keys(col.etoiles.cocoach ?? {}).length, 4);
});

test('« Chargement… » bloqué (04/12/2026) : le jeu réessaie seul, de plus en plus espacé, jusqu\'à l\'arrivée du cadeau', async () => {
  const { cadeauEnAttente, delaiRelance } = await import('../src/page/evenements-en-ligne');
  const e = { id: 'evt1', cadeau: 'pieces' as const, titre: 'Cadeau', quantite: 500, carte: '', debut: '2026-12-01T00:00:00Z', fin: '2026-12-02T00:00:00Z', arrete: false };
  const c = nouvelleCollection();
  assert.equal(cadeauEnAttente([e], c, true, T0), true);
  assert.equal(cadeauEnAttente([e], c, false, T0), false); // sans compte : « Connecte-toi », pas d'essai
  c.creditsAppliques.push(idCreditEvenement(e.id));
  assert.equal(cadeauEnAttente([e], c, true, T0), false); // arrivé : plus d'essai
  assert.deepEqual([1, 2, 3, 6, 20].map(delaiRelance), [10_000, 20_000, 30_000, 60_000, 60_000]);
});
