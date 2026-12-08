// Le voyage rapide du monde ouvert (src/moteur/voyage.ts) : la navette, la Carte de l'archipel, le Calendrier des bateaux.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES, calendrierBateau, destinations, escales, gardiensDuPont, peutVoyager, texteCalendrier, PASSAGES } from '../src/moteur';
import { choixDe, collisionner } from '../src/moteur/monde';
import { LIEUX } from '../src/monde/lieux';

const V = REGLES.voyage.escales;
const ouvert = (...ponts: string[]) => Object.fromEntries(ponts.map((p) => [p, gardiensDuPont(p).length]));
const noms = (l: { lieu: string }[]) => l.map((e) => e.lieu);

test('Voyage, réglages : chaque escale est un lieu du monde, son quai existe et tient sur la terre ferme', () => {
  assert.equal(new Set(V.map((e) => e.lieu)).size, V.length);
  for (const e of V) {
    const quai = LIEUX[e.lieu]?.objets.find((o) => o.id === e.quai);
    assert.ok(quai, `${e.lieu} : quai ${e.quai}`);
    assert.equal(LIEUX[e.lieu].nom, e.nom);
    assert.ok(Math.hypot(quai!.porte.x, quai!.porte.z) <= REGLES.monde.rayonIle - REGLES.monde.margeBord, `${e.quai} : hors de l'île`);
    const p = collisionner(quai!.porte, LIEUX[e.lieu].objets);
    assert.ok(Math.hypot(p.x - quai!.porte.x, p.z - quai!.porte.z) < 1e-6, `${e.quai} : sa porte est dans un autre élément`);
    if (e.pont) assert.ok(gardiensDuPont(e.pont).length > 0, `${e.pont} : un pont gardé`);
    if (!e.bateau) assert.deepEqual(choixDe(quai!).map((c) => c.action), ['carte'], `${e.quai} ouvre la Carte`);
  }
});

test('Voyage : la navette ne dessert une île qu’une fois son pont ouvert ; l’Île principale toujours', () => {
  assert.deepEqual(noms(destinations('ile', undefined, false)), []);
  assert.deepEqual(noms(destinations('club', undefined, false)), ['ile'], 'depuis une maison, on peut rentrer au port');
  assert.deepEqual(noms(destinations('ile', { 'pont-competition': 0 }, false)), []);
  assert.deepEqual(noms(destinations('ile', ouvert('pont-competition'), false)), ['competition']);
  assert.deepEqual(noms(destinations('ile', { 'pont-sable': 2 }, false)), [], 'il reste un fantôme sur le pont du Sable');
  assert.deepEqual(noms(destinations('ile', ouvert('pont-sable', 'pont-montagne'), false)), ['montagne', 'sable']);
  assert.deepEqual(noms(destinations('competition', ouvert('pont-competition', 'pont-sociale'), false)), ['ile', 'sociale'], 'jamais là où l’on est déjà');
});

test('Voyage : l’Île d’événement n’est desservie que lorsque le bateau des événements est là', () => {
  assert.deepEqual(noms(destinations('ile', undefined, true)), ['evenement']);
  assert.equal(escales(undefined, false).find((x) => x.escale.lieu === 'evenement')?.etat, 'absent');
  assert.equal(escales(undefined, false).find((x) => x.escale.lieu === 'sable')?.etat, 'pont');
  assert.equal(peutVoyager('ile', 'evenement', undefined, false), null);
  assert.equal(peutVoyager('ile', 'evenement', undefined, true)?.quai, 'evenement-bateau');
  assert.equal(peutVoyager('ile', 'sociale', undefined, true), null, 'pont fermé : pas de voyage');
  assert.equal(peutVoyager('ile', 'ile', ouvert('pont-sociale'), true), null);
  assert.equal(peutVoyager('ile', 'nulle-part', ouvert('pont-sociale'), true), null);
});

test('Calendrier des bateaux : passages en cours (dernier jour compris) et à venir, dans l’ordre des dates', () => {
  const P = [{ nom: 'B', debut: '2027-01-01', fin: '2027-01-15' }, { nom: 'A', debut: '2026-12-01', fin: '2026-12-24' }];
  assert.deepEqual(calendrierBateau('2026-11-30', P), { aQuai: [], aVenir: [P[1], P[0]] });
  assert.deepEqual(calendrierBateau('2026-12-24', P), { aQuai: [P[1]], aVenir: [P[0]] });
  assert.deepEqual(calendrierBateau('2026-12-25', P), { aQuai: [], aVenir: [P[0]] });
  assert.deepEqual(calendrierBateau('2027-01-16', P), { aQuai: [], aVenir: [] });
  for (const p of PASSAGES) assert.ok(p.debut <= p.fin && /^\d{4}-\d\d-\d\d$/.test(p.debut), p.nom);
});

test('Calendrier des bateaux, texte : navettes disponibles, bientôt disponibles, bateau des événements', () => {
  const t = texteCalendrier('2026-12-08', ouvert('pont-montagne'));
  assert.match(t, /Navettes disponibles : Île Montagne\./);
  assert.match(t, /Bientôt disponibles : Île Compétition, Île Sociale et Île du Sable\./);
  assert.match(t, /à quai pour le Marché de Noël \(jusqu’au 24 décembre inclus\)/);
  assert.match(t, /Prochains passages : le stand Nemea, du 26 décembre au 1er janvier et le stand Yalouz, du 1er janvier au 15 janvier\./);
  const rien = texteCalendrier('2027-02-01', undefined);
  assert.match(rien, /Aucune navette pour l’instant\./);
  assert.match(rien, /pas à quai aujourd’hui/);
  assert.doesNotMatch(rien, /Prochains passages/);
  assert.match(texteCalendrier('2027-02-01', ouvert('pont-montagne', 'pont-competition', 'pont-sociale', 'pont-sable')), /Toutes les navettes sont ouvertes/);
});

test('Voyage : le Port propose la Carte de l’archipel et le Calendrier des bateaux', () => {
  const port = LIEUX.ile.objets.find((o) => o.id === 'port')!;
  assert.deepEqual(choixDe(port).map((c) => c.action), ['carte', 'calendrier']);
});

test('Voyage : la navette va sur l’Île des Lutteurs quand les quatre ponts sont ouverts, pas avant', () => {
  const quatre = ['pont-montagne', 'pont-competition', 'pont-sociale', 'pont-sable'];
  assert.equal(noms(destinations('ile', ouvert(...quatre.slice(0, 3)), false)).includes('lutteurs'), false);
  assert.equal(noms(destinations('ile', ouvert(...quatre), false)).includes('lutteurs'), true);
  assert.equal(peutVoyager('ile', 'lutteurs', ouvert(...quatre.slice(1)), false), null);
  assert.match(texteCalendrier('2027-02-01', ouvert('pont-montagne')), /L’Île des Lutteurs : la navette y va quand tous les ponts sont ouverts\./);
  assert.doesNotMatch(texteCalendrier('2027-02-01', ouvert(...quatre)), /L’Île des Lutteurs/);
});

