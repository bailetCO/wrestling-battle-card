// Le brocanteur et les petits objets cachés (Corentin, 09/12/2026). L'échange (QCM du 10/12/2026) : 4 objets
// d'Exploration et 4 de Combats, choisis par le joueur, contre quatre objets de niveau III.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  EMPLACEMENTS, EMPLACEMENT_DE, REGLES, ajouterAuSac, cachesACacher, choisirPourMoi, choixValide, compteEchange, creerHasard, echanger, estEchangeable, estEtal,
  estObjetCache, estSouvenir, etalDeLaSemaine, etalsACacher, idEtal, lireObjet, lireObjetsCollection, manqueAuSac, manqueEnMots, nouveauxObjetsCollection, objetsCaches,
  progressionEchange, ramasserCache, sacPlein, texteBrocanteur, texteLudo, totalEchange, tousLesEtals, tuyauBrocanteur, type EtatObjetsCollection,
} from '../src/moteur';
import { collisionner, bordDe, batimentProche } from '../src/moteur/monde';
import { dansSommet, distanceRivage, surTerre } from '../src/moteur/relief';
import { LIEUX } from '../src/monde/lieux';

const B = REGLES.brocanteur, MAX = REGLES.collectionObjets.sac, N = B.parCategorie, partout = () => true;
const EXPLO = ['cache-sifflet', 'cache-medaille', 'cache-photo', 'cache-carnet', 'cache-lettre'], COMBATS = ['combat-sablier', 'combat-jeton', 'combat-coupe', 'combat-jeton', 'combat-sablier'];
const avec = (...ids: string[]): EtatObjetsCollection => ids.reduce((e, id) => ajouterAuSac(e, id).etat, nouveauxObjetsCollection());
/** Un Sac prêt pour l'échange : 5 objets d'Exploration, 5 de Combats (un de plus que demandé dans chaque catégorie). */
const pret = (): EtatObjetsCollection => avec(...EXPLO, ...COMBATS);
const CHOIX = [...EXPLO.slice(0, N), ...COMBATS.slice(0, N)];

test('Brocanteur : il n’accepte que les objets d’Exploration et de Combats, 4 de chaque (8 en tout)', () => {
  assert.deepEqual(B.accepte, ['exploration', 'combats']);
  assert.equal(N, 4); assert.equal(totalEchange(), 8);
  for (const id of B.accepte) assert.ok(REGLES.collectionObjets.categories.some((c) => c.id === id), id);
  for (const id of [...EXPLO, ...COMBATS]) assert.ok(estEchangeable(id) && !estSouvenir(id), id);
  for (const id of ['coco-corde', 'coco-casque', 'evenement-plan', 'evenement-dossard', 'evenement-cadenas']) assert.ok(estSouvenir(id) && !estEchangeable(id), id);
  assert.ok(!estEchangeable('perdu:corde') && !estSouvenir('perdu:corde'), 'l’objet de quête n’est ni l’un ni l’autre');
});

test('Brocanteur : il faut 4 objets d’Exploration ET 4 de Combats ; il dit combien il en manque par catégorie', () => {
  const vide = nouveauxObjetsCollection();
  assert.equal(manqueAuSac(vide), 2 * N);
  assert.equal(typeof echanger(vide, CHOIX, creerHasard(1)), 'string');
  assert.match(texteBrocanteur(vide), /Il te manque encore 4 objets d’Exploration et 4 de Combats\./);
  assert.match(texteBrocanteur(vide), /Exploration et de Combats : 4 de chaque/, 'il dit ce qu’il prend');
  // Trois d'Exploration, un de Combats.
  const e = avec('cache-sifflet', 'cache-photo', 'cache-sifflet', 'combat-jeton');
  assert.deepEqual(compteEchange(e).map((c) => [c.id, c.objets.length, c.faut, c.manque]), [['exploration', 3, 4, 1], ['combats', 1, 4, 3]]);
  assert.equal(progressionEchange(e), 'Exploration 3 / 4 · Combats 1 / 4');
  assert.equal(manqueEnMots(e), '1 objet d’Exploration et 3 de Combats');
  assert.equal(manqueAuSac(e), 4);
  // Une seule catégorie en retard : elle seule est citée.
  const presque = avec(...EXPLO, 'combat-jeton', 'combat-coupe', 'combat-sablier');
  assert.equal(manqueEnMots(presque), '1 objet de Combats');
  assert.ok(texteBrocanteur(presque).endsWith('Il te manque encore 1 objet de Combats.'));
  // Dix objets d'une seule catégorie (un Sac plein) ne suffisent pas.
  const dix = avec(...Array.from({ length: MAX }, () => 'combat-jeton'));
  assert.equal(manqueAuSac(dix), N);
  assert.equal(typeof echanger(dix, Array.from({ length: 8 }, () => 'combat-jeton'), creerHasard(1)), 'string');
  // Prêt : plus rien ne manque, il invite à choisir.
  assert.equal(manqueAuSac(pret()), 0);
  assert.equal(texteBrocanteur(pret()), texteLudo('pret'));
  assert.equal(progressionEchange(pret()), 'Exploration 4 / 4 · Combats 4 / 4', 'la progression s’arrête à ce qu’il demande');
  for (const t of [texteBrocanteur(vide), texteBrocanteur(e), texteBrocanteur(pret())]) { assert.ok(!/[{}]/.test(t), t); assert.ok(t.length <= 340, `dialogue trop long (${t.length})`); }
});

test('Brocanteur : les souvenirs (Quêtes des personnages, Événements) et l’objet de quête ne comptent pas pour l’échange', () => {
  const e = avec(...EXPLO.slice(0, 3), ...COMBATS.slice(0, 3), 'coco-corde', 'coco-casque', 'evenement-plan', 'evenement-cadenas', 'perdu:corde');
  assert.equal(manqueAuSac(e), 2, 'il manque toujours un objet de chaque catégorie acceptée');
  assert.equal(typeof echanger(e, [...EXPLO.slice(0, 3), 'coco-corde', ...COMBATS.slice(0, 3), 'evenement-plan'], creerHasard(1)), 'string');
});

test('Brocanteur : le joueur choisit ses objets ; un mauvais choix est refusé (nombre, catégorie, objet absent, doublon en trop)', () => {
  const e = pret();
  assert.ok(choixValide(e, CHOIX));
  assert.ok(choixValide(e, [...CHOIX].reverse()), 'l’ordre ne compte pas');
  assert.ok(choixValide(e, [...EXPLO.slice(1, 5), ...COMBATS.slice(1, 5)]), 'n’importe lesquels, pas seulement les plus anciens');
  assert.ok(!choixValide(e, CHOIX.slice(0, 7)), 'sept objets');
  assert.ok(!choixValide(e, [...CHOIX, 'cache-lettre']), 'neuf objets');
  assert.ok(!choixValide(e, [...EXPLO.slice(0, 5), ...COMBATS.slice(0, 3)]), '5 + 3');
  assert.ok(!choixValide(e, [...EXPLO.slice(0, 3), 'cache-gourde', ...COMBATS.slice(0, 4)]), 'un objet qui n’est pas dans le Sac');
  assert.ok(!choixValide(e, ['cache-sifflet', 'cache-sifflet', 'cache-photo', 'cache-carnet', ...COMBATS.slice(0, 4)]), 'deux fois un objet présent une seule fois');
  assert.ok(!choixValide(e, [...EXPLO.slice(0, 4), 'combat-coupe', 'combat-coupe', 'combat-jeton', 'combat-jeton']), 'deux coupes : le Sac n’en a qu’une');
  const souvenir = avec(...EXPLO, ...COMBATS, 'coco-corde');
  assert.ok(!choixValide(souvenir, [...EXPLO.slice(0, 3), 'coco-corde', ...COMBATS.slice(0, 4)]), 'un souvenir ne se donne pas');
  const refus = echanger(e, CHOIX.slice(0, 7), creerHasard(1));
  assert.equal(refus, texteLudo('refus'));
  assert.ok(typeof refus === 'string' && !/[{}]/.test(refus));
});

test('Brocanteur : l’échange donne quatre objets de niveau III, un par emplacement ; seuls les 8 objets choisis partent', () => {
  let e = avec('coco-corde', ...EXPLO, 'evenement-plan', ...COMBATS, 'coco-corde');
  e = { ...ajouterAuSac(e, 'perdu:corde').etat, coffre: { 'coco-casque': 3, 'cache-sifflet': 1 }, trouves: ['cache-sifflet'] };
  const r = echanger(e, CHOIX, creerHasard(7));
  assert.ok(typeof r !== 'string');
  if (typeof r === 'string') return;
  assert.equal(r.objets.length, 4);
  assert.deepEqual(r.objets.map((id) => EMPLACEMENT_DE[lireObjet(id)!.sorte]), EMPLACEMENTS);
  assert.ok(r.objets.every((id) => lireObjet(id)!.niveau === 3 && !lireObjet(id)!.marque), 'des objets classiques de niveau III');
  assert.deepEqual(r.etat.sac, ['coco-corde', 'cache-lettre', 'evenement-plan', 'combat-sablier', 'coco-corde', 'perdu:corde'],
    'restent : les objets non choisis, les souvenirs et l’objet de quête, dans leur ordre');
  assert.equal(e.sac.length - r.etat.sac.length, 8);
  assert.deepEqual(r.etat.coffre, { 'coco-casque': 3, 'cache-sifflet': 1 }, 'le coffre-fort ne bouge pas');
  assert.deepEqual(r.etat.trouves, ['cache-sifflet'], 'les objets cachés déjà ramassés cette semaine ne reviennent pas avant lundi');
  assert.equal(typeof echanger(r.etat, CHOIX, creerHasard(7)), 'string', 'pas deux fois avec les mêmes objets');
  assert.deepEqual(echanger(e, CHOIX, creerHasard(7)), r, 'même hasard, même échange');
  assert.equal(e.sac.length, 14, 'l’état de départ n’est pas modifié');
  // Deux exemplaires du même objet : en donner un laisse l'autre (le plus ancien part).
  const d = avec('cache-sifflet', 'cache-photo', 'cache-sifflet', 'cache-carnet', 'cache-lettre', ...COMBATS.slice(0, 4));
  const rd = echanger(d, ['cache-sifflet', 'cache-photo', 'cache-carnet', 'cache-lettre', ...COMBATS.slice(0, 4)], creerHasard(2));
  assert.ok(typeof rd !== 'string' && rd.etat.sac.join() === 'cache-sifflet');
});

test('Brocanteur : « Choisir pour moi » prend d’abord les doubles, puis les plus anciens, 4 par catégorie', () => {
  // Exploration : sifflet (0), photo (1), sifflet (2), carnet (3), lettre (4), photo (5) → doubles : 0 et 1 ; puis 2 et 3.
  // Combats : jeton (7), coupe (8), sablier (9), jeton (10), jeton (11) → doubles : 7 et 10 ; puis 8 et 9.
  // (Sac écrit à la main : 11 objets échangeables, comme une sauvegarde venue d'ailleurs ; le choix doit rester juste.)
  const e2: EtatObjetsCollection = { coffre: {}, sac: ['cache-sifflet', 'cache-photo', 'cache-sifflet', 'cache-carnet', 'cache-lettre', 'cache-photo', 'coco-corde', 'combat-jeton', 'combat-coupe', 'combat-sablier', 'combat-jeton', 'combat-jeton'] };
  const places = choisirPourMoi(e2);
  assert.deepEqual(places, [0, 1, 2, 3, 7, 8, 9, 10]);
  assert.ok(choixValide(e2, places.map((k) => e2.sac[k])), 'sa proposition est un choix valable');
  // Sans double : les quatre plus anciens de chaque catégorie.
  assert.deepEqual(choisirPourMoi(pret()), [0, 1, 2, 3, 5, 6, 7, 8]);
  // Pas assez d'objets : il propose ce qu'il y a, jamais un souvenir ni l'objet de quête.
  const peu = avec('coco-corde', 'cache-sifflet', 'perdu:casque', 'combat-jeton', 'evenement-plan');
  assert.deepEqual(choisirPourMoi(peu), [1, 3]);
  assert.deepEqual(choisirPourMoi(nouveauxObjetsCollection()), []);
});

test('Brocanteur : son tuyau dit ce qu’il ne prend pas et pourquoi, puis où chercher la catégorie la plus en retard', () => {
  const cat = (id: string) => REGLES.collectionObjets.categories.find((c) => c.id === id)!;
  const t = tuyauBrocanteur(avec('cache-sifflet', 'cache-photo', 'cache-carnet', 'combat-jeton', 'coco-corde'));
  assert.ok(t.startsWith(B.textes.tuyauRefus), 'd’abord ce qu’il ne prend pas');
  assert.match(t, /souvenirs des personnages et des événements/);
  assert.match(t, /Il te manque 3 objets de Combats\. Mon tuyau : /);
  assert.ok(t.endsWith(cat('combats').ou));
  // À égalité : la première catégorie ; une seule en retard : celle-là.
  assert.ok(tuyauBrocanteur(nouveauxObjetsCollection()).endsWith(cat('exploration').ou));
  assert.match(tuyauBrocanteur(avec('combat-jeton', 'combat-jeton', 'combat-jeton', 'combat-jeton')), /Il te manque 4 objets d’Exploration\. Mon tuyau : /);
  // Rien ne manque : il invite à choisir.
  assert.ok(tuyauBrocanteur(pret()).endsWith(texteLudo('tuyauPret')));
  for (const e of [nouveauxObjetsCollection(), pret(), avec('cache-sifflet')]) { const x = tuyauBrocanteur(e); assert.ok(!/[{}]/.test(x)); assert.ok(x.length <= 340, `tuyau trop long (${x.length})`); }
  // Tous ses textes se remplissent sans laisser d'accolade.
  for (const k of Object.keys(B.textes) as (keyof typeof B.textes)[]) assert.ok(!/\{(n|total)\}/.test(texteLudo(k)), k);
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
  // Les 10 remplissent le Sac, mais ne suffisent plus pour l'échange : il faut aussi 4 objets de Combats.
  let tout = nouveauxObjetsCollection();
  for (const c of caches) { const x = ramasserCache(tout, c.id, S1); if (typeof x !== 'string') tout = x.etat; }
  assert.ok(sacPlein(tout));
  assert.equal(manqueAuSac(tout), B.parCategorie);
  assert.deepEqual(compteEchange(tout).map((c) => c.manque), [0, B.parCategorie]);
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
