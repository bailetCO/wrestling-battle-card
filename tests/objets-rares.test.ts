// Les catégories des objets rares (Corentin, 10/12/2026) : chaque objet rare a sa catégorie (l'activité qui le
// donne), le Sac les range, Ludo donne un tuyau, et les combats et les événements du monde en donnent aussi.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  REGLES, ajouterAuSac, lotsEchange, categorieObjetRare, categoriesManquantes, categoriesObjetsRares, choisirPourMoi, collectionDuSac, combatsRaresRestants, compteEchange, creerHasard,
  echangeablesDuSac, echanger, estEchangeable, estSouvenir, gagnerObjetRareCombat, gagnerObjetRareEvenement, iconeObjetCollection, lireObjetsCollection, manqueAuSac,
  nomObjetCollection, nouveauxObjetsCollection, objetsCaches, reprendreDuCoffre, sacParCategorie, sacPlein, souvenirsDuSac, toutDeposer, type EtatObjetsCollection,
} from '../src/moteur';
import { chargerDepuis, nouvelleCollection } from '../src/page/collection';
import { objetRareCombat, objetRareEvenement } from '../src/page/objets-rares';
import { existsSync } from 'node:fs';

const R = REGLES.collectionObjets, G = R.gains, B = REGLES.brocanteur;
const avec = (...ids: string[]): EtatObjetsCollection => ids.reduce((e, id) => ajouterAuSac(e, id).etat, nouveauxObjetsCollection());
const LUNDI = '2026-12-07', MARDI = '2026-12-08', MERCREDI = '2026-12-09', JEUDI = '2026-12-10', VENDREDI = '2026-12-11', LUNDI_SUIVANT = '2026-12-14';

test('Catégories : quatre activités (Exploration, Combats, Quêtes des personnages, Événements), chacune avec son nom et sa phrase « où en trouver »', () => {
  assert.deepEqual(categoriesObjetsRares().map((c) => c.id), ['exploration', 'combats', 'quetes', 'evenements']);
  assert.deepEqual(categoriesObjetsRares().map((c) => c.nom), ['Exploration', 'Combats', 'Quêtes des personnages', 'Événements']);
  for (const c of R.categories) { assert.ok(c.ou.length > 20 && c.ou.length <= 190, `phrase de ${c.id}`); assert.ok(c.prefixe.endsWith('-')); }
  assert.equal(new Set(R.categories.map((c) => c.prefixe)).size, R.categories.length);
  assert.ok(R.categories.some((c) => c.id === R.categorieCaches));
});

test('Catégories : chaque objet rare existant reçoit la sienne, selon son origine', () => {
  for (const c of objetsCaches()) assert.equal(categorieObjetRare(c.id), 'exploration', c.id); // trouvé sur la carte
  for (const o of REGLES.mamanCoco.ordre) assert.equal(categorieObjetRare(`coco-${o}`), 'quetes', o); // souvenir de la Maman de Coco
  for (const id of G.combats.objets) assert.equal(categorieObjetRare(id), 'combats', id);
  for (const id of Object.values(G.evenements)) assert.equal(categorieObjetRare(id), 'evenements', id);
  // Tout objet nommé a une catégorie connue, un nom et une icône qui existe.
  const ids = categoriesObjetsRares().map((c) => c.id);
  for (const id of Object.keys(R.noms)) {
    assert.ok(ids.includes(categorieObjetRare(id)), id);
    assert.ok(existsSync(`public/ui/icones/${iconeObjetCollection(id)}.webp`), `icône de ${id}`);
  }
  for (const id of [...G.combats.objets, ...Object.values(G.evenements)]) assert.notEqual(nomObjetCollection(id), id, `nom de ${id}`);
});

test('Catégories : une nouvelle cachette se range dans Exploration sans autre réglage, quel que soit son nom', () => {
  const caches = R.caches as unknown as { id: string; lieu: string; x: number; z: number }[];
  caches.push({ id: 'combat-faux-ami', lieu: 'montagne', x: 0, z: 0 }, { id: 'sommet-edelweiss', lieu: 'montagne', x: 1, z: 1 });
  try {
    assert.equal(categorieObjetRare('combat-faux-ami'), 'exploration', 'une cachette est toujours de l’Exploration');
    assert.equal(categorieObjetRare('sommet-edelweiss'), 'exploration');
  } finally { caches.splice(caches.length - 2, 2); }
  assert.equal(categorieObjetRare('objet-d-une-version-future'), 'exploration', 'objet inconnu : rangé quand même');
});

test('Sac par catégorie : toutes les catégories dans l’ordre, le compte de chacune, l’objet de quête à part', () => {
  const e = avec('cache-sifflet', 'coco-corde', 'cache-photo', 'perdu:casque', 'combat-jeton', 'cache-sifflet');
  const rangs = sacParCategorie(e);
  assert.deepEqual(rangs.map((c) => [c.id, c.objets.length]), [['exploration', 3], ['combats', 1], ['quetes', 1], ['evenements', 0]]);
  assert.deepEqual(rangs[0].objets, ['cache-sifflet', 'cache-photo', 'cache-sifflet']);
  assert.equal(rangs.reduce((t, c) => t + c.objets.length, 0), collectionDuSac(e).length, 'la somme des catégories = tous les objets rares du Sac');
  assert.equal(rangs[0].objets.length + rangs[1].objets.length, echangeablesDuSac(e).length, 'Exploration + Combats = les places prises');
  assert.deepEqual(categoriesManquantes(e).map((c) => c.id), ['evenements']);
  assert.deepEqual(sacParCategorie(nouveauxObjetsCollection()).map((c) => c.objets.length), [0, 0, 0, 0]);
});

test('Deux familles : les objets échangeables (Exploration, Combats) et la collection souvenir (Quêtes des personnages, Événements)', () => {
  const e = avec('cache-sifflet', 'coco-corde', 'combat-jeton', 'perdu:casque', 'evenement-plan', 'cache-photo', 'coco-corde');
  assert.deepEqual(echangeablesDuSac(e), ['cache-sifflet', 'combat-jeton', 'cache-photo']);
  assert.deepEqual(souvenirsDuSac(e), ['coco-corde', 'evenement-plan', 'coco-corde']);
  assert.equal(echangeablesDuSac(e).length + souvenirsDuSac(e).length, collectionDuSac(e).length, 'tout objet rare est dans une famille, et une seule');
  // Chaque objet nommé est dans une seule des deux familles, selon sa catégorie.
  for (const id of Object.keys(R.noms)) {
    assert.notEqual(estEchangeable(id), estSouvenir(id), id);
    assert.equal(estEchangeable(id), B.accepte.includes(categorieObjetRare(id)), id);
  }
  assert.ok(estEchangeable('objet-d-une-version-future'), 'objet inconnu : rangé en Exploration, donc avec les échangeables');
});

test('Places du Sac : seuls les objets échangeables les occupent ; les souvenirs n’en prennent aucune', () => {
  let e = nouveauxObjetsCollection();
  for (let i = 0; i < 25; i++) { const r = ajouterAuSac(e, i % 2 ? 'coco-corde' : 'evenement-plan'); assert.deepEqual(r.versCoffre, [], 'un souvenir ne pousse rien au coffre'); e = r.etat; }
  assert.equal(souvenirsDuSac(e).length, 25, 'pas de limite pour la collection souvenir');
  assert.ok(!sacPlein(e), '25 souvenirs : le Sac a encore toutes ses places');
  for (let i = 0; i < R.sac; i++) { const r = ajouterAuSac(e, i % 2 ? 'cache-sifflet' : 'combat-jeton'); assert.deepEqual(r.versCoffre, []); e = r.etat; }
  assert.ok(sacPlein(e));
  assert.equal(echangeablesDuSac(e).length, R.sac);
});

test('Sac plein : un objet échangeable de plus envoie au coffre le plus ancien objet ÉCHANGEABLE, jamais un souvenir', () => {
  let e = avec('coco-corde', 'evenement-plan'); // les deux plus anciens objets du Sac sont des souvenirs
  for (let i = 0; i < R.sac; i++) e = ajouterAuSac(e, i ? 'cache-photo' : 'cache-sifflet').etat;
  const r = ajouterAuSac(e, 'combat-coupe');
  assert.deepEqual(r.versCoffre, ['cache-sifflet']);
  assert.deepEqual(r.etat.coffre, { 'cache-sifflet': 1 });
  assert.deepEqual(souvenirsDuSac(r.etat), ['coco-corde', 'evenement-plan'], 'les souvenirs restent dans la vitrine');
  assert.equal(echangeablesDuSac(r.etat).length, R.sac);
  // Un souvenir de plus dans un Sac plein : rien ne bouge.
  const s = ajouterAuSac(r.etat, 'coco-casque');
  assert.deepEqual(s.versCoffre, []);
  assert.deepEqual(s.etat.coffre, { 'cache-sifflet': 1 });
});

test('Coffre-fort : un souvenir se reprend toujours ; un objet échangeable seulement s’il reste une place', () => {
  let e = nouveauxObjetsCollection();
  for (let i = 0; i < R.sac; i++) e = ajouterAuSac(e, 'cache-photo').etat;
  e = { ...e, coffre: { 'coco-corde': 1, 'cache-sifflet': 1 } };
  assert.equal(reprendreDuCoffre(e, 'cache-sifflet'), null, 'Sac plein : l’objet échangeable reste au coffre');
  const r = reprendreDuCoffre(e, 'coco-corde');
  assert.ok(r && r.sac.includes('coco-corde') && r.coffre['coco-corde'] === undefined, 'le souvenir revient dans la vitrine');
  // « Tout déposer » range au coffre les deux familles ; l'objet de quête reste.
  const d = toutDeposer(avec('cache-sifflet', 'coco-corde', 'perdu:casque', 'evenement-plan'));
  assert.deepEqual(d.sac, ['perdu:casque']);
  assert.deepEqual(d.coffre, { 'cache-sifflet': 1, 'coco-corde': 1, 'evenement-plan': 1 });
});

test('Ludo : dix objets rares d’une seule catégorie ne suffisent plus (il en faut 4 d’Exploration et 4 de Combats)', () => {
  let e = nouveauxObjetsCollection();
  for (let i = 0; i < R.sac; i++) e = ajouterAuSac(e, 'combat-jeton').etat;
  assert.equal(typeof echanger(e, Array.from({ length: 8 }, () => 'combat-jeton'), creerHasard(3)), 'string');
  for (const id of ['cache-sifflet', 'cache-photo', 'cache-carnet', 'cache-lettre']) e = { ...e, sac: [...e.sac.slice(1), id] };
  const r = echanger(e, ['cache-sifflet', 'cache-photo', 'cache-carnet', 'cache-lettre', 'combat-jeton', 'combat-jeton', 'combat-jeton', 'combat-jeton'], creerHasard(3));
  assert.ok(typeof r !== 'string' && r.objets.length === 4);
  assert.ok(typeof r !== 'string' && r.etat.sac.join() === 'combat-jeton,combat-jeton');
});

test('Combats : une victoire dans le monde donne un objet rare de la catégorie Combats, une fois par jour', () => {
  assert.equal(G.combats.parJour, 1); assert.equal(G.combats.parSemaine, 4);
  const e0 = nouveauxObjetsCollection();
  assert.equal(combatsRaresRestants(e0, LUNDI), 1);
  const r = gagnerObjetRareCombat(e0, LUNDI, creerHasard(1));
  assert.ok(r);
  if (!r) return;
  assert.ok((G.combats.objets as readonly string[]).includes(r.objet));
  assert.deepEqual(r.etat.sac, [r.objet]);
  assert.equal(gagnerObjetRareCombat(r.etat, LUNDI, creerHasard(2)), null, 'pas deux le même jour');
  assert.ok(gagnerObjetRareCombat(r.etat, MARDI, creerHasard(2)), 'le lendemain : de nouveau un');
  // Le hasard choisit l'objet : tous peuvent sortir.
  const vus = new Set(Array.from({ length: 60 }, (_, i) => gagnerObjetRareCombat(e0, LUNDI, creerHasard(i + 1))!.objet));
  assert.equal(vus.size, G.combats.objets.length);
});

test('Combats : quatre objets rares par semaine au plus (de quoi faire un échange chez Ludo) ; le compte repart le lundi', () => {
  let e = nouveauxObjetsCollection();
  for (const jour of [LUNDI, MARDI, MERCREDI, JEUDI]) { const r = gagnerObjetRareCombat(e, jour, creerHasard(5)); assert.ok(r, jour); e = r!.etat; }
  assert.equal(e.sac.length, 4);
  assert.equal(e.sac.length, B.parCategorie, 'une semaine de victoires = les objets de Combats d’un échange');
  assert.equal(combatsRaresRestants(e, VENDREDI), 0);
  assert.equal(gagnerObjetRareCombat(e, VENDREDI, creerHasard(5)), null, 'limite de la semaine');
  assert.equal(combatsRaresRestants(e, LUNDI_SUIVANT), 1);
  const r = gagnerObjetRareCombat(e, LUNDI_SUIVANT, creerHasard(5));
  assert.deepEqual(r?.etat.combats, { semaine: LUNDI_SUIVANT, n: 1, jour: LUNDI_SUIVANT, duJour: 1 });
});

test('Événements : le duel de Toto, le Coureur battu partout et le bunker donnent chacun leur objet rare', () => {
  let e = nouveauxObjetsCollection();
  for (const s of ['toto', 'coureur', 'bunker'] as const) { const r = gagnerObjetRareEvenement(e, s); assert.equal(r.objet, G.evenements[s]); e = r.etat; }
  assert.deepEqual(sacParCategorie(e).map((c) => c.objets.length), [0, 0, 0, 3]);
  assert.equal(e.combats, undefined, 'les événements ne touchent pas à la limite des combats');
});

test('Objets rares gagnés : Sac plein, un objet de Combats pousse le plus ancien au coffre-fort ; un objet d’Événement ne pousse rien', () => {
  let e = nouveauxObjetsCollection();
  for (let i = 0; i < R.sac; i++) e = ajouterAuSac(e, 'cache-sifflet').etat;
  const r = gagnerObjetRareCombat(e, LUNDI, creerHasard(1))!;
  assert.deepEqual(r.versCoffre, ['cache-sifflet']);
  assert.equal(r.etat.coffre['cache-sifflet'], 1);
  assert.ok(sacPlein(r.etat));
  assert.equal(manqueAuSac(r.etat), B.parCategorie - 1, 'neuf objets d’Exploration et un de Combats : il manque trois objets de Combats');
  const ev = gagnerObjetRareEvenement(e, 'toto');
  assert.deepEqual(ev.versCoffre, [], 'un souvenir ne prend pas de place');
  assert.equal(echangeablesDuSac(ev.etat).length, R.sac);
  assert.deepEqual(souvenirsDuSac(ev.etat), [G.evenements.toto]);
});

test('Côté page : l’objet rare gagné va dans le Sac du joueur, avec une phrase ; rien quand la limite est atteinte', () => {
  const c = nouvelleCollection();
  const phrase = objetRareCombat(c, LUNDI, creerHasard(1));
  assert.match(phrase, /Objet rare gagné : « .+ », rangé dans ton Sac\./);
  assert.equal(c.objetsCollection?.sac.length, 1);
  assert.equal(objetRareCombat(c, LUNDI, creerHasard(1)), '');
  assert.equal(c.objetsCollection?.sac.length, 1);
  assert.match(objetRareEvenement(c, 'toto'), /Plan griffonné de Toto », rangé dans ta Collection souvenir/);
  assert.deepEqual(sacParCategorie(c.objetsCollection!).map((x) => x.objets.length), [0, 1, 0, 1]);
});

test('Sauvegarde : une vieille sauvegarde (sans catégories ni compte des combats) se lit sans erreur, ses objets retrouvent leur catégorie', () => {
  const vieille: EtatObjetsCollection = { sac: ['cache-sifflet', 'coco-corde', 'perdu:casque'], coffre: { 'coco-casque': 2 }, semaine: LUNDI, trouves: ['cache-sifflet'] };
  const e: EtatObjetsCollection = lireObjetsCollection(JSON.parse(JSON.stringify(vieille)));
  assert.deepEqual(e, vieille);
  assert.equal(e.combats, undefined);
  assert.deepEqual(sacParCategorie(e).map((c) => c.objets), [['cache-sifflet'], [], ['coco-corde'], []]);
  assert.ok(gagnerObjetRareCombat(e, LUNDI, creerHasard(1)), 'elle peut gagner son objet rare de combat');
  // Le compte des combats fait l'aller-retour ; abîmé, il est ignoré ou nettoyé.
  const g = gagnerObjetRareCombat(e, LUNDI, creerHasard(1))!.etat;
  assert.deepEqual(lireObjetsCollection(JSON.parse(JSON.stringify(g))), g);
  assert.equal(lireObjetsCollection({ sac: [], coffre: {}, combats: 'n’importe quoi' }).combats, undefined);
  assert.equal(lireObjetsCollection({ sac: [], coffre: {}, combats: { semaine: 12 } }).combats, undefined);
  assert.deepEqual(lireObjetsCollection({ sac: [], coffre: {}, combats: { semaine: LUNDI, n: -4, jour: 'hier', duJour: 2.7 } }).combats, { semaine: LUNDI, n: 0, jour: '', duJour: 2 });
});

test('Sauvegarde : un vieux Sac plein d’objets de toutes catégories est réparti sans rien perdre (échangeables d’un côté, souvenirs de l’autre)', () => {
  // Un Sac de l'ancienne règle : 10 objets, quels qu'ils soient, plus l'objet de quête ; un coffre déjà garni.
  const sac = ['coco-corde', 'cache-sifflet', 'evenement-plan', 'combat-jeton', 'coco-casque', 'cache-photo', 'combat-coupe', 'evenement-dossard', 'coco-corde', 'cache-sifflet', 'perdu:maillot'];
  const vieille = { sac, coffre: { 'coco-lunettes': 2, 'cache-gourde': 1 }, champInconnu: 1 };
  const e = lireObjetsCollection(JSON.parse(JSON.stringify(vieille)));
  assert.deepEqual(e.sac, sac, 'la liste du Sac est gardée telle quelle, dans son ordre');
  assert.deepEqual(e.coffre, vieille.coffre);
  assert.deepEqual(echangeablesDuSac(e), ['cache-sifflet', 'combat-jeton', 'cache-photo', 'combat-coupe', 'cache-sifflet']);
  assert.deepEqual(souvenirsDuSac(e), ['coco-corde', 'evenement-plan', 'coco-casque', 'evenement-dossard', 'coco-corde']);
  assert.equal(echangeablesDuSac(e).length + souvenirsDuSac(e).length + 1, sac.length, 'rien n’est perdu');
  assert.ok(!sacPlein(e), 'l’ancien Sac « plein » retrouve cinq places : ses souvenirs n’en prennent plus');
  assert.deepEqual(compteEchange(e).map((c) => [c.id, c.objets.length, c.auCoffre, c.manque]), [['exploration', 4, 1, 0], ['combats', 2, 0, 2]], 'la gourde du coffre compte pour Ludo ; les lunettes (souvenir) non');
  assert.equal(typeof echanger(e, sac.slice(0, 8), creerHasard(1)), 'string', 'l’ancien échange « dix objets quels qu’ils soient » n’a plus cours');
  // Le prochain objet ramassé ne chasse rien : il reste des places.
  assert.deepEqual(ajouterAuSac(e, 'cache-lettre').versCoffre, []);
  assert.deepEqual(choisirPourMoi(e).map((k) => lotsEchange(e)[k].id), ['cache-sifflet', 'combat-jeton', 'cache-photo', 'combat-coupe', 'cache-sifflet', 'cache-gourde'], 'aucun souvenir proposé à Ludo');
  // Dans la collection entière : l'aller-retour ne change rien au Sac, et les champs inconnus restent.
  const c = nouvelleCollection();
  const brut = JSON.parse(JSON.stringify(c));
  brut.objetsCollection = { sac, coffre: vieille.coffre }; brut.champDuFutur = 'gardé';
  const relue = chargerDepuis(JSON.stringify(brut), () => {});
  assert.deepEqual(relue.objetsCollection, { sac, coffre: vieille.coffre });
  assert.equal((relue as unknown as Record<string, unknown>).champDuFutur, 'gardé');
});

test('Sauvegarde : la collection entière garde les objets rares, leur compte, et les champs qu’elle ne connaît pas', () => {
  const c = nouvelleCollection();
  objetRareCombat(c, LUNDI, creerHasard(1)); objetRareEvenement(c, 'bunker');
  const brut = JSON.parse(JSON.stringify(c));
  brut.champDuFutur = { a: 1 };
  const relue = chargerDepuis(JSON.stringify(brut), () => {});
  assert.deepEqual(relue.objetsCollection, c.objetsCollection);
  assert.deepEqual((relue as unknown as Record<string, unknown>).champDuFutur, { a: 1 });
});
