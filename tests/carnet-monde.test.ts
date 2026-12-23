// La collection dans le monde ouvert, côté sauvegarde (src/page/carnet-monde.ts) : ce que le monde note dans le Carnet,
// la carte gagnée sur le tapis, l'avis de recherche, le booster d'une page d'Album.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARTES_NY, LUTTEURS, REGLES, trouverLutteur } from '../src/moteur/config';
import { chiffresFiche, fantomesDeLaSemaine, idAvis, lundiDe, majAvis, pageAlbum, tamponAlbum } from '../src/moteur';
import { chargerDepuis, nbExemplaires, nouvelleCollection, possede, type Collection } from '../src/page/collection';
import { finCombatAvis, gagnerCarteChampion, lutteurDuPerso, lutteursDuClubVivant, noterCombatMonde, noterObjetTrouve, noterParole, objetsDejaLa, prendreRecompenseAlbum, texteGain } from '../src/page/carnet-monde';

const JOUR = '2026-12-08';
/** Une collection de départ, sans la carte `sauf`. */
function depart(...sauf: string[]): Collection {
  const c = nouvelleCollection();
  for (const id of sauf) delete c.exemplaires[id];
  return c;
}
const epique = LUTTEURS.find((l) => l.rarete === 'epique')!.id, legendaire = 'afrique-4';

test('Monde : parler à un gardien de pont note une discussion sur la fiche du lutteur qu’il joue, avec le nom du pont', () => {
  const c = depart();
  assert.deepEqual(lutteurDuPerso(c, 'fantome-afrique', JOUR), { carte: 'afrique-4', ou: 'pont-sociale' });
  assert.equal(noterParole(c, 'fantome-afrique', JOUR), true);
  const f = chiffresFiche(c.carnet, 'afrique-4');
  assert.equal(f.discussions, 1);
  assert.equal(f.ou, REGLES.carnet.lieux['pont-sociale']);
});
test('Monde : Malik et les fantômes de l’Île des Lutteurs ont aussi leur fiche ; un personnage sans carte n’en a pas', () => {
  const c = depart();
  assert.equal(lutteurDuPerso(c, REGLES.malik.perso, JOUR)?.carte, REGLES.malik.carte);
  const f = fantomesDeLaSemaine(lundiDe(JOUR));
  assert.equal(lutteurDuPerso(c, REGLES.ileLutteurs.persos[2], JOUR)?.carte, f[2].carte);
  assert.equal(lutteurDuPerso(c, 'club-darius', JOUR), null);
  assert.equal(noterParole(c, 'boutique-boosters', JOUR), false);
  assert.equal(c.carnet, undefined); // rien n'est écrit pour rien
});
test('Monde : parler à un personnage suivi par l’Album le note une seule fois', () => {
  const c = depart();
  assert.equal(noterParole(c, 'quentin', JOUR), true);
  assert.equal(noterParole(c, 'quentin', JOUR), false);
  assert.deepEqual(c.carnet?.persos, ['quentin']);
});
test('Monde : les lutteurs du Club vivant sont ceux de l’équipe, et lui parler note une discussion', () => {
  const c = depart();
  const mes = Object.keys(c.exemplaires).filter((id) => c.exemplaires[id] > 0).slice(0, 3);
  c.equipe = { lutteurs: mes, coach: null };
  const presents = lutteursDuClubVivant(c);
  assert.deepEqual(presents.map((l) => l.carte), mes.filter((id) => possede(c, id)).slice(0, presents.length));
  assert.ok(presents.length >= 1 && presents.every((l) => l.equipe));
  assert.deepEqual(lutteurDuPerso(c, `${REGLES.clubVivant.perso}0`, JOUR), { carte: presents[0].carte, ou: 'club' });
  assert.equal(lutteurDuPerso(c, `${REGLES.clubVivant.perso}4`, JOUR), presents[4] ? { carte: presents[4].carte, ou: 'club' } : null);
  noterParole(c, `${REGLES.clubVivant.perso}0`, JOUR);
  assert.equal(chiffresFiche(c.carnet, presents[0].carte).discussions, 1);
});
test('Monde : une défaite est notée, sans rien donner ; la première victoire donne la carte (un exemplaire), une seule fois', () => {
  const c = depart(epique);
  assert.equal(noterCombatMonde(c, epique, false, 'carriere', 'carriere'), null);
  assert.equal(nbExemplaires(c, epique), 0);
  const g = noterCombatMonde(c, epique, true, 'carriere', 'carriere')!;
  assert.equal(g.carte, epique);
  assert.equal(nbExemplaires(c, epique), 1);
  assert.equal(g.battus, 1);
  assert.equal(noterCombatMonde(c, epique, true, 'carriere', 'carriere'), null); // deuxième victoire : plus rien
  assert.equal(nbExemplaires(c, epique), 1);
  const f = chiffresFiche(c.carnet, epique);
  assert.deepEqual([f.combats, f.victoires, f.defaites], [3, 2, 1]);
  assert.ok(texteGain(g, epique).includes(trouverLutteur(epique).nom));
});
test('Monde : battre un lutteur dont on a déjà la carte ne donne pas de double (les boosters gardent ce rôle)', () => {
  const c = depart();
  c.exemplaires[epique] = 1;
  assert.equal(noterCombatMonde(c, epique, true, 'gardien', 'pont-sociale'), null);
  assert.equal(nbExemplaires(c, epique), 1);
});
test('Monde : un Légendaire battu donne des fragments de sa nation, pas sa carte', () => {
  const c = depart(legendaire);
  const avant = c.fragments.afrique ?? 0;
  const g = noterCombatMonde(c, legendaire, true, 'gardien', 'pont-sociale')!;
  assert.equal(g.carte, null);
  assert.equal(g.fragments?.n, REGLES.carnet.carteGagnee.fragmentsLegendaire);
  assert.equal(c.fragments.afrique, avant + REGLES.carnet.carteGagnee.fragmentsLegendaire);
  assert.equal(nbExemplaires(c, legendaire), 0);
  assert.ok(texteGain(g, legendaire).includes('fragments'));
});
test('Monde : un combat contre Malik est noté dans le Carnet, sans carte à la clé', () => {
  const c = depart(REGLES.malik.carte);
  assert.equal(noterCombatMonde(c, REGLES.malik.carte, true, 'malik', 'malik'), null);
  assert.equal(chiffresFiche(c.carnet, REGLES.malik.carte).victoires, 1);
  assert.equal(nbExemplaires(c, REGLES.malik.carte), 0);
});
test('New York : la carte d’un champion entre dans la collection, et le gain dit combien d’exemplaires on a (à montrer au retour dans le monde)', () => {
  const c = nouvelleCollection(), battus = Object.keys(c.carnet?.fiches ?? {}).length;
  for (const l of CARTES_NY) {
    assert.equal(nbExemplaires(c, l.id), 0);
    assert.deepEqual(gagnerCarteChampion(c, l.id), { carte: l.id, fragments: null, battus: 0, exemplaires: 1 }, `${l.id} : une nouvelle carte`);
    assert.equal(gagnerCarteChampion(c, l.id).exemplaires, 2, `${l.id} : un double se dit`);
  }
  assert.equal(Object.keys(c.carnet?.fiches ?? {}).length, battus, 'pas de fiche dans le Carnet : la série « NY » n’y est pas');
  const relue = chargerDepuis(JSON.stringify(c), () => {});
  for (const l of CARTES_NY) assert.equal(nbExemplaires(relue, l.id), 2, `${l.id} : gardée dans la sauvegarde`);
});

test('Avis de recherche : trouvé en lui parlant ; battu, ses pièces et sa carte ; le Carnet note tout', () => {
  const c = depart();
  c.avis = majAvis(undefined, JOUR, () => true, 4)!;
  const carte = c.avis.carte, ex = nbExemplaires(c, carte), pieces = c.dollars;
  assert.deepEqual(lutteurDuPerso(c, idAvis(c.avis.ile), JOUR), { carte, ou: 'avis' });
  noterParole(c, idAvis(c.avis.ile), JOUR);
  assert.equal(c.avis.trouve, true);
  const perdu = finCombatAvis(c, JOUR, false)!;
  assert.deepEqual([perdu.pieces, perdu.gain], [0, null]);
  assert.equal(finCombatAvis(c, JOUR, true), null); // un combat par jour
  const gagne = finCombatAvis(c, '2026-12-09', true)!;
  assert.equal(c.dollars, pieces + REGLES.avisRecherche.pieces);
  assert.equal(gagne.gain?.carte, carte); // semaine d'un Épique
  assert.equal(nbExemplaires(c, carte), ex + 1);
  const f = chiffresFiche(c.carnet, carte);
  assert.deepEqual([f.discussions, f.combats, f.victoires], [1, 2, 1]);
  assert.equal(c.avis.battu, true);
});
test('Album : une page complète donne son booster épique une seule fois, rangé au coffre des récompenses', () => {
  const c = depart(), p = pageAlbum('montagne')!;
  assert.equal(prendreRecompenseAlbum(c, 'montagne', Math.random), false);
  for (const id of p.lutteurs) noterCombatMonde(c, id, true, 'gardien', 'pont-montagne');
  for (const x of p.persos) noterParole(c, x.ids[0], JOUR);
  noterObjetTrouve(c, p.trouvailles[0]);
  c.objetsCollection = { sac: [p.trouvailles[1]], coffre: {} }; // celui-ci est dans le Sac : il compte
  assert.deepEqual(objetsDejaLa(c), [p.trouvailles[1]]);
  const avant = c.aOuvrir.length;
  assert.equal(prendreRecompenseAlbum(c, 'montagne', Math.random), true);
  assert.equal(c.aOuvrir.length, avant + 1);
  assert.equal(c.aOuvrir[avant].boosters[0].type, 'epique');
  assert.equal(prendreRecompenseAlbum(c, 'montagne', Math.random), false);
  assert.equal(c.aOuvrir.length, avant + 1);
  assert.equal(tamponAlbum('montagne', c.carnet, objetsDejaLa(c)), 'dore');
});
test('Sauvegarde : une vieille sauvegarde (sans Carnet ni avis) se relit sans rien inventer', () => {
  const vieille = JSON.parse(JSON.stringify(nouvelleCollection()));
  delete vieille.carnet; delete vieille.avis;
  const c = chargerDepuis(JSON.stringify(vieille), () => {});
  assert.equal(c.carnet, undefined);
  assert.equal(c.avis, undefined);
});
test('Sauvegarde : le Carnet et l’avis de recherche sont gardés, valeurs abîmées corrigées', () => {
  const c = depart(epique);
  noterParole(c, 'fantome-afrique', JOUR);
  noterCombatMonde(c, epique, true, 'carriere', 'carriere');
  c.avis = majAvis(undefined, JOUR, () => true, 4)!;
  const relue = chargerDepuis(JSON.stringify(c), () => {});
  assert.deepEqual(relue.carnet, c.carnet);
  assert.deepEqual(relue.avis, c.avis);
  const brut = JSON.parse(JSON.stringify(c));
  brut.carnet.fiches[epique] = { d: 'x', c: 2, v: 50 };
  brut.avis = { semaine: 'hier' };
  const corrigee = chargerDepuis(JSON.stringify(brut), () => {});
  assert.deepEqual(corrigee.carnet?.fiches[epique], { d: 0, c: 2, v: 2 });
  assert.equal(corrigee.avis, undefined);
});
test('Sauvegarde : les champs qu’elle ne connaît pas (version plus récente) sont recopiés, jamais effacés', () => {
  const brut = JSON.parse(JSON.stringify(nouvelleCollection()));
  brut.champDuFutur = { a: 1 };
  brut.carnet = { fiches: { [epique]: { d: 1, c: 0, v: 0 } }, cartes: [], persos: [], trouvailles: [], pages: [] };
  const c = chargerDepuis(JSON.stringify(brut), () => {});
  assert.deepEqual((c as unknown as Record<string, unknown>).champDuFutur, { a: 1 });
  assert.deepEqual(JSON.parse(JSON.stringify(c)).champDuFutur, { a: 1 });
  assert.equal(c.carnet?.fiches[epique].d, 1);
});

test('Accès : le Carnet et l’Album s’ouvrent au Vestiaire, l’avis de recherche est affiché près du Tableau des quêtes', async () => {
  const { LIEUX } = await import('../src/monde/lieux');
  const { choixDe } = await import('../src/moteur/monde');
  const carnet = LIEUX.vestiaire.objets.find((b) => b.id === 'vestiaire-carnet')!;
  assert.deepEqual(choixDe(carnet).map((c) => c.action), ['carnet', 'album']);
  assert.ok(choixDe(carnet).length <= REGLES.monde.choixMax);
  const avis = LIEUX.ile.objets.find((b) => b.id === 'avis-affiche')!, quetes = LIEUX.ile.objets.find((b) => b.id === 'quetes')!;
  assert.deepEqual(choixDe(avis).map((c) => c.action), ['avisVoir']);
  assert.ok(Math.hypot(avis.x - quetes.x, avis.z - quetes.z) < 5, 'l’affiche est à côté du Tableau des quêtes');
});
