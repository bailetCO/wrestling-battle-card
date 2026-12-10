// Les catégories des objets rares (Corentin, 10/12/2026) : chaque objet rare a sa catégorie (l'activité qui le
// donne), le Sac les range, Ludo donne un tuyau, et les combats et les événements du monde en donnent aussi.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  REGLES, ajouterAuSac, categorieObjetRare, categoriesManquantes, categoriesObjetsRares, combatsRaresRestants, creerHasard, echanger, gagnerObjetRareCombat,
  gagnerObjetRareEvenement, iconeObjetCollection, lireObjetsCollection, manqueAuSac, nomObjetCollection, nouveauxObjetsCollection, objetsCaches, sacParCategorie,
  texteBrocanteur, tuyauBrocanteur, type EtatObjetsCollection,
} from '../src/moteur';
import { chargerDepuis, nouvelleCollection } from '../src/page/collection';
import { objetRareCombat, objetRareEvenement } from '../src/page/objets-rares';
import { existsSync } from 'node:fs';

const R = REGLES.collectionObjets, G = R.gains, B = REGLES.brocanteur;
const avec = (...ids: string[]): EtatObjetsCollection => ids.reduce((e, id) => ajouterAuSac(e, id).etat, nouveauxObjetsCollection());
const LUNDI = '2026-12-07', MARDI = '2026-12-08', MERCREDI = '2026-12-09', JEUDI = '2026-12-10', LUNDI_SUIVANT = '2026-12-14';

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
  assert.equal(rangs.reduce((t, c) => t + c.objets.length, 0), R.sac - manqueAuSac(e), 'la somme des catégories = la progression vers l’échange');
  assert.deepEqual(categoriesManquantes(e).map((c) => c.id), ['evenements']);
  assert.deepEqual(sacParCategorie(nouveauxObjetsCollection()).map((c) => c.objets.length), [0, 0, 0, 0]);
});

test('Ludo : son dialogue ne change pas ; son tuyau nomme les catégories absentes et dit où chercher', () => {
  const vide = nouveauxObjetsCollection();
  assert.equal(texteBrocanteur(vide), `${B.textes.bonjour} ${B.textes.manque.replace('{n}', String(R.sac))}`);
  const t = tuyauBrocanteur(avec('cache-sifflet', 'coco-corde'));
  assert.match(t, /Combats, Événements/);
  assert.ok(!/Exploration|Quêtes/.test(t.split('Mon tuyau')[0]), 'les catégories présentes ne sont pas citées');
  assert.ok(t.endsWith(R.categories[1].ou), 'le tuyau porte sur la première catégorie absente');
  assert.ok(!/\{/.test(t));
  // Sac varié : il félicite et conseille la catégorie la moins fournie.
  const varie = tuyauBrocanteur(avec('cache-sifflet', 'cache-photo', 'combat-jeton', 'combat-coupe', 'coco-corde', 'coco-casque', 'evenement-plan'));
  assert.ok(varie.startsWith(B.textes.tuyauVarie.split('{ou}')[0]) && varie.endsWith(R.categories[3].ou));
  for (const c of R.categories) assert.ok(B.textes.tuyauManque.replace('{categories}', R.categories.map((x) => x.nom).join(', ')).replace('{ou}', c.ou).length <= 330, `tuyau trop long (${c.id})`);
});

test('Ludo : la catégorie ne change rien à l’échange (dix objets rares, quels qu’ils soient)', () => {
  let e = nouveauxObjetsCollection();
  for (let i = 0; i < R.sac; i++) e = ajouterAuSac(e, 'combat-jeton').etat;
  const r = echanger(e, creerHasard(3));
  assert.ok(typeof r !== 'string' && r.objets.length === 4);
});

test('Combats : une victoire dans le monde donne un objet rare de la catégorie Combats, une fois par jour', () => {
  assert.equal(G.combats.parJour, 1); assert.equal(G.combats.parSemaine, 3);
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

test('Combats : trois objets rares par semaine au plus ; le compte repart le lundi', () => {
  let e = nouveauxObjetsCollection();
  for (const jour of [LUNDI, MARDI, MERCREDI]) { const r = gagnerObjetRareCombat(e, jour, creerHasard(5)); assert.ok(r, jour); e = r!.etat; }
  assert.equal(e.sac.length, 3);
  assert.equal(combatsRaresRestants(e, JEUDI), 0);
  assert.equal(gagnerObjetRareCombat(e, JEUDI, creerHasard(5)), null, 'limite de la semaine');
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

test('Objets rares gagnés : Sac plein, le plus ancien part au coffre-fort, comme pour les autres', () => {
  let e = nouveauxObjetsCollection();
  for (let i = 0; i < R.sac; i++) e = ajouterAuSac(e, 'cache-sifflet').etat;
  const r = gagnerObjetRareCombat(e, LUNDI, creerHasard(1))!;
  assert.deepEqual(r.versCoffre, ['cache-sifflet']);
  assert.equal(r.etat.coffre['cache-sifflet'], 1);
  assert.equal(manqueAuSac(r.etat), 0);
  assert.deepEqual(gagnerObjetRareEvenement(e, 'toto').versCoffre, ['cache-sifflet']);
});

test('Côté page : l’objet rare gagné va dans le Sac du joueur, avec une phrase ; rien quand la limite est atteinte', () => {
  const c = nouvelleCollection();
  const phrase = objetRareCombat(c, LUNDI, creerHasard(1));
  assert.match(phrase, /Objet rare gagné : « .+ », rangé dans ton Sac\./);
  assert.equal(c.objetsCollection?.sac.length, 1);
  assert.equal(objetRareCombat(c, LUNDI, creerHasard(1)), '');
  assert.equal(c.objetsCollection?.sac.length, 1);
  assert.match(objetRareEvenement(c, 'toto'), /Plan griffonné de Toto/);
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

test('Sauvegarde : la collection entière garde les objets rares, leur compte, et les champs qu’elle ne connaît pas', () => {
  const c = nouvelleCollection();
  objetRareCombat(c, LUNDI, creerHasard(1)); objetRareEvenement(c, 'bunker');
  const brut = JSON.parse(JSON.stringify(c));
  brut.champDuFutur = { a: 1 };
  const relue = chargerDepuis(JSON.stringify(brut), () => {});
  assert.deepEqual(relue.objetsCollection, c.objetsCollection);
  assert.deepEqual((relue as unknown as Record<string, unknown>).champDuFutur, { a: 1 });
});
