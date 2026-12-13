// L'équipe de départ de la bêta 2.0 (Corentin, 10/12/2026) : une partie neuve de la démo commence avec une équipe
// prête et jouable de la série Classique. Règles : src/moteur/depart-beta.ts ; liste : REGLES.departBeta.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CARTES_CLASSIQUE, REGLES, SERIE_CLASSIQUE, estCarteCoach, personneDe, trouverLutteur, verifierDeck } from '../src/moteur';
import { defautsEquipeDepart, equipeDepartBeta, equipeDepartEnPlace, equipeMondeDepart, monEquipeDepart } from '../src/moteur/depart-beta';
import { nouvelleCollection, possede } from '../src/page/collection';
import { donnerEquipeDepart, motEquipeDepart } from '../src/page/depart-beta';
import { contenuEquipeMonde, defCombattantMonde, lutteursDuMonde, rangementAAnnoncer } from '../src/page/equipe-monde';
import { coachDe, equipeDe } from '../src/page/mon-equipe';
import { ID_PERSONNAGE } from '../src/page/personnage';

const partieNeuve = () => { const c = nouvelleCollection(); c.coach = 'Testeur'; c.histoire.etape = REGLES.histoire.nbEtapes; return c; };

test('Départ de la bêta : un Coach et cinq Lutteurs de la série Classique, ouverts à tous, six personnes différentes', () => {
  const e = equipeDepartBeta();
  assert.deepEqual(defautsEquipeDepart(), []);
  assert.equal(e.lutteurs.length, 5);
  for (const id of [e.coach, ...e.lutteurs]) {
    assert.ok(CARTES_CLASSIQUE.some((l) => l.id === id), id);
    assert.ok(!SERIE_CLASSIQUE.find((x) => x.id === id)?.cachee, `${id} est encore cachée`);
  }
  assert.ok(estCarteCoach(e.coach));
  assert.ok(e.lutteurs.every((id) => !estCarteCoach(id)));
  assert.equal(new Set([e.coach, ...e.lutteurs].map((id) => personneDe(id))).size, 6);
});

test('Départ de la bêta : une équipe variée (nations différentes, les quatre familles d’action spéciale)', () => {
  const e = equipeDepartBeta(), cartes = [e.coach, ...e.lutteurs].map(trouverLutteur);
  assert.equal(new Set(cartes.map((l) => l.nation)).size, 6);
  assert.deepEqual([...new Set(cartes.map((l) => l.familleSpeciale))].sort(), ['attaque', 'contre', 'defense', 'feinte']);
});

test('Départ de la bêta : une liste fausse est repérée (carte cachée, Coach parmi les Lutteurs, doublon, mauvais nombre)', () => {
  const e = equipeDepartBeta();
  assert.ok(defautsEquipeDepart({ coach: 'classique-cocoach', lutteurs: e.lutteurs }).length > 0); // pas un Coach, et en double
  assert.ok(defautsEquipeDepart({ coach: e.coach, lutteurs: [...e.lutteurs.slice(0, 4), 'classique-tony'] }).some((d) => /Coach/.test(d)));
  assert.ok(defautsEquipeDepart({ coach: 'classique-aldric', lutteurs: e.lutteurs }).some((d) => /pas encore ouverte/.test(d)));
  assert.ok(defautsEquipeDepart({ coach: e.coach, lutteurs: e.lutteurs.slice(0, 4) }).some((d) => /5 Lutteurs/.test(d)));
  assert.ok(defautsEquipeDepart({ coach: e.coach, lutteurs: [...e.lutteurs.slice(0, 4), 'japon-1'] }).some((d) => /série Classique/.test(d)));
});

test('Départ de la bêta : la partie neuve possède les six cartes ; « Mon équipe » et l’équipe du monde sont rangées pareil', () => {
  const c = partieNeuve(), avant = { ...c.exemplaires }, e = equipeDepartBeta();
  assert.equal(donnerEquipeDepart(c), true);
  for (const id of [e.coach, ...e.lutteurs]) assert.ok(possede(c, id), id);
  for (const [id, n] of Object.entries(avant)) assert.equal(c.exemplaires[id], n, 'les cartes de départ ordinaires sont gardées');
  assert.deepEqual(equipeDe(c), e.lutteurs);
  assert.equal(coachDe(c), e.coach);
  assert.deepEqual(contenuEquipeMonde(c), { coach: e.coach, lutteurs: e.lutteurs, vides: 0 });
  assert.deepEqual(c.equipeMonde, equipeMondeDepart(ID_PERSONNAGE));
  assert.deepEqual(c.equipe, monEquipeDepart());
  assert.equal(rangementAAnnoncer(c), null); // rien à expliquer : aucune carte n'a été déplacée
});

test('Départ de la bêta : l’équipe est jouable tout de suite dans le monde (cinq lutteurs proposés, chacun avec un deck valable)', () => {
  const c = partieNeuve();
  donnerEquipeDepart(c);
  assert.deepEqual(lutteursDuMonde(c), equipeDepartBeta().lutteurs); // pas encore de Mon lutteur : les cinq Lutteurs
  for (const id of lutteursDuMonde(c)) {
    const def = defCombattantMonde(c, id);
    assert.ok(def && def.force > 0 && def.enduranceMax > 0, id);
    assert.equal(verifierDeck(def!, def!.actions), null, id);
  }
  assert.equal(defCombattantMonde(c, equipeDepartBeta().coach), undefined); // le Coach ne lutte pas dans le monde
});

test('Départ de la bêta : le mot du Hall tant que l’équipe de départ est en place, plus rien ensuite', () => {
  const c = partieNeuve();
  assert.equal(motEquipeDepart(c), ''); // partie sans équipe de départ (ancienne partie) : pas de ligne
  donnerEquipeDepart(c);
  assert.equal(motEquipeDepart(c), REGLES.departBeta.message);
  assert.match(REGLES.departBeta.message, /équipe de la série Classique est prête/);
  assert.ok(REGLES.departBeta.message.length <= 90); // une ligne
  const e = equipeDepartBeta();
  assert.equal(equipeDepartEnPlace({ ...c.equipeMonde!, lutteurs: e.lutteurs.slice(1) }, () => true), false);
  assert.equal(equipeDepartEnPlace(c.equipeMonde, (id) => id !== e.coach), false);
  assert.equal(equipeDepartEnPlace(undefined, () => true), false);
});

test('Départ de la bêta : seulement pour une partie neuve de la démo, jamais sur une partie commencée ni sur la vraie partie', () => {
  const a = readFileSync(new URL('../outils/apercu-jeu/apercu.ts', import.meta.url), 'utf8');
  const neuve = a.slice(a.indexOf('if (!lire(CLE)) {'), a.indexOf('const CLE_COFFRE'));
  assert.match(neuve, /nouvelleCollection\(\)[\s\S]*donnerEquipeDepart\(c\);[\s\S]*ecrire\(CLE/); // dans « pas de sauvegarde »
  assert.equal(a.split('donnerEquipeDepart(').length - 1, 1); // nulle part ailleurs
  assert.ok(a.indexOf("import './rangement'") < a.indexOf("from '../../src/page/depart-beta'")); // le rangement à part d'abord
  // Le vrai jeu ne donne jamais cette équipe : seul l'aperçu l'appelle.
  const main = readFileSync(new URL('../src/page/main.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(main, /depart-beta/);
  assert.match(readFileSync(new URL('../outils/apercu-jeu/rangement.ts', import.meta.url), 'utf8'), /rangement non remplacé/); // le garde-fou du workflow
});
