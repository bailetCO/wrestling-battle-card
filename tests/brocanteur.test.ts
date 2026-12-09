// Le brocanteur et les petits objets cachés (Corentin, 09/12/2026) : le Sac plein contre quatre objets de niveau III.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  EMPLACEMENTS, EMPLACEMENT_DE, REGLES, ajouterAuSac, cachesACacher, creerHasard, echanger, estEtal, estObjetCache, etalDeLaSemaine, etalsACacher, idEtal,
  lireObjet, lireObjetsCollection, manqueAuSac, nouveauxObjetsCollection, objetsCaches, ramasserCache, texteBrocanteur, tousLesEtals, type EtatObjetsCollection,
} from '../src/moteur';
import { collisionner, bordDe, batimentProche } from '../src/moteur/monde';
import { dansSommet, distanceRivage, surTerre } from '../src/moteur/relief';
import { LIEUX } from '../src/monde/lieux';

const B = REGLES.brocanteur, MAX = REGLES.collectionObjets.sac, partout = () => true;
const plein = (): EtatObjetsCollection => {
  let e = nouveauxObjetsCollection();
  for (let i = 0; i < MAX; i++) e = ajouterAuSac(e, `coco-corde`).etat;
  return e;
};

test('Brocanteur : il faut un Sac plein (10 objets de collection) ; il dit combien il en manque', () => {
  const vide = nouveauxObjetsCollection();
  assert.equal(manqueAuSac(vide), MAX);
  assert.equal(typeof echanger(vide, creerHasard(1)), 'string');
  assert.match(texteBrocanteur(vide), new RegExp(`il t’en manque ${MAX}`));
  let e = vide;
  for (let i = 0; i < MAX - 1; i++) e = ajouterAuSac(e, 'coco-casque').etat;
  assert.equal(manqueAuSac(e), 1);
  assert.match(texteBrocanteur(e), /un seul objet/);
  e = ajouterAuSac(e, 'perdu:corde').etat;
  assert.equal(manqueAuSac(e), 1, 'l’objet de quête ne compte pas');
  assert.equal(texteBrocanteur(plein()), B.textes.pret);
});

test('Brocanteur : l’échange donne quatre objets de niveau III, un par emplacement ; seul le Sac repart à zéro', () => {
  let e = plein();
  e = { ...ajouterAuSac(e, 'perdu:corde').etat, coffre: { 'coco-casque': 3 }, trouves: ['cache-sifflet'] };
  const r = echanger(e, creerHasard(7));
  assert.ok(typeof r !== 'string');
  if (typeof r === 'string') return;
  assert.equal(r.objets.length, 4);
  assert.deepEqual(r.objets.map((id) => EMPLACEMENT_DE[lireObjet(id)!.sorte]), EMPLACEMENTS);
  assert.ok(r.objets.every((id) => lireObjet(id)!.niveau === 3 && !lireObjet(id)!.marque), 'des objets classiques de niveau III');
  assert.deepEqual(r.etat.sac, ['perdu:corde'], 'le Sac ne garde que l’objet de quête');
  assert.deepEqual(r.etat.coffre, { 'coco-casque': 3 }, 'le coffre-fort ne bouge pas');
  assert.deepEqual(r.etat.trouves, ['cache-sifflet'], 'les objets cachés déjà ramassés cette semaine ne reviennent pas avant lundi');
  assert.equal(typeof echanger(r.etat, creerHasard(7)), 'string', 'pas deux fois avec le même Sac');
  assert.deepEqual(echanger(e, creerHasard(7)), r, 'même hasard, même échange');
});

test('Brocanteur : un étal par semaine, dans un lieu ouvert ; les autres étals sont cachés', () => {
  assert.ok(B.etals.length >= 4);
  const k = etalDeLaSemaine('2026-12-09', partout);
  assert.equal(etalDeLaSemaine('2026-12-07', partout), k, 'le même toute la semaine (lundi → dimanche)');
  assert.equal(etalDeLaSemaine('2026-12-13', partout), k);
  const semaines = Array.from({ length: 20 }, (_, i) => etalDeLaSemaine(new Date(Date.UTC(2026, 11, 7 + 7 * i)).toISOString().slice(0, 10), partout));
  assert.ok(new Set(semaines).size >= 3, 'il change de lieu d’une semaine à l’autre');
  for (let i = 0; i < 20; i++) assert.equal(B.etals[etalDeLaSemaine(new Date(Date.UTC(2026, 11, 7 + 7 * i)).toISOString().slice(0, 10), (l) => l === 'ile')].lieu, 'ile', 'seule l’île principale ouverte : il y reste');
  const caches = etalsACacher('2026-12-09', partout);
  assert.equal(caches.length, B.etals.length - 1);
  assert.ok(!caches.includes(idEtal(k)) && estEtal(idEtal(k)) && !estEtal('maman-coco'));
  assert.ok(B.etals.some((e) => e.lieu === 'ile'), 'un étal sur l’île principale, toujours ouverte');
});

test('Objets cachés : 10, à ramasser une fois par semaine chacun ; ils vont dans le Sac et reviennent le lundi', () => {
  const S1 = '2026-12-07', S2 = '2026-12-14';
  const caches = objetsCaches();
  assert.equal(caches.length, 10);
  assert.equal(new Set(caches.map((c) => c.id)).size, 10);
  for (const c of caches) assert.ok(REGLES.collectionObjets.noms[c.id], `nom de ${c.id}`);
  let e = nouveauxObjetsCollection();
  const r = ramasserCache(e, caches[0].id, S1);
  assert.ok(typeof r !== 'string');
  if (typeof r === 'string') return;
  e = r.etat;
  assert.deepEqual(e.sac, [caches[0].id]);
  assert.deepEqual(cachesACacher(e, S1), [caches[0].id], 'ramassé : il disparaît de la carte');
  assert.equal(typeof ramasserCache(e, caches[0].id, S1), 'string', 'pas deux fois la même semaine');
  assert.equal(typeof ramasserCache(e, 'coco-corde-0', S1), 'string');
  // Le lundi suivant : tous reviennent, et se ramassent de nouveau.
  assert.deepEqual(cachesACacher(e, S2), []);
  const r2 = ramasserCache(e, caches[0].id, S2);
  assert.ok(typeof r2 !== 'string');
  if (typeof r2 !== 'string') { assert.deepEqual(r2.etat.sac, [caches[0].id, caches[0].id]); assert.deepEqual(r2.etat.trouves, [caches[0].id]); assert.equal(r2.etat.semaine, S2); }
  assert.ok(estObjetCache(caches[0].id) && !estObjetCache('coco-corde'));
  assert.deepEqual(lireObjetsCollection(JSON.parse(JSON.stringify(e))), e, 'la sauvegarde garde les objets trouvés');
  assert.deepEqual(lireObjetsCollection({ sac: [], coffre: {}, semaine: S1, trouves: ['inconnu', caches[1].id, caches[1].id] }), { sac: [], coffre: {}, semaine: S1, trouves: [caches[1].id] });
  // Les 10 remplissent le Sac : le brocanteur peut échanger.
  let tout = nouveauxObjetsCollection();
  for (const c of caches) { const x = ramasserCache(tout, c.id, S1); if (typeof x !== 'string') tout = x.etat; }
  assert.equal(manqueAuSac(tout), 0);
});

test('Objets cachés et étals : posés dans le monde, sur la terre, libres d’accès, loin du reste', () => {
  const poses = [...objetsCaches().map((c) => ({ id: c.id, lieu: c.lieu, action: 'ramasser' })), ...tousLesEtals().map((x) => ({ id: x.id, lieu: x.e.lieu, action: 'brocanteurEchanger' }))];
  for (const p of poses) {
    const L = LIEUX[p.lieu], b = L?.objets.find((o) => o.id === p.id);
    assert.ok(b, `${p.id} : absent de ${p.lieu}`);
    if (!b) continue;
    assert.equal(b.trouvaille, true);
    assert.equal(b.choix?.[0].action, p.action);
    const T = L.terrain!;
    for (const pt of [{ x: b.x, z: b.z }, b.porte]) {
      assert.ok(surTerre(T, pt.x, pt.z) && distanceRivage(T, pt.x, pt.z) >= REGLES.monde.margeBord, `${p.id} : dans l’eau ou au bord`);
      assert.ok(!dansSommet(T, pt.x, pt.z, 1), `${p.id} : dans un sommet`);
    }
    const porte = collisionner(b.porte, L.objets, bordDe(L));
    assert.ok(Math.hypot(porte.x - b.porte.x, porte.z - b.porte.z) < 1e-6, `${p.id} : sa porte est dans un autre élément`);
    assert.equal(batimentProche(b.porte, L.objets)?.id, p.id, `${p.id} : sa porte ouvre autre chose`);
    for (const o of L.objets) if (o.id !== p.id) assert.ok(Math.hypot(o.x - b.x, o.z - b.z) - Math.max(o.l, o.p) / 2 >= 2, `${p.id} : collé à ${o.id}`);
  }
});
