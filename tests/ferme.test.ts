import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { CAS_FERMES, fermeElement, fermeEscale, fermePont, texteFerme } from '../src/moteur/ferme';
import { gardiensDuPont } from '../src/moteur/ponts';
import { etatEscale, type Escale } from '../src/moteur/voyage';
import { LIEUX } from '../src/monde/lieux';

const F = REGLES.monde.fermes;
const ESCALES: readonly Escale[] = REGLES.voyage.escales;
const court = (nom: string) => nom.split(',')[0].trim(); // JARVIS dit le prénom du gardien, sans son titre
const propre = (t: string) => assert.ok(t.length > 20 && !/[{}]/.test(t) && !/undefined|NaN/.test(t), `texte complet : « ${t} »`);

test('Endroits fermés : chaque cas a ses deux phrases, pourquoi c’est fermé et quoi faire', () => {
  assert.deepEqual(Object.keys(F.textes).sort(), [...CAS_FERMES].sort());
  for (const cas of CAS_FERMES) { assert.ok(F.textes[cas].pourquoi.length > 20, cas); assert.ok(F.textes[cas].quoi.length > 20, cas); }
  assert.ok(F.dureeMs >= 5000, 'le temps de lire avant que la bulle se referme seule');
});

test('Endroits fermés : un pont gardé nomme son gardien, dit combien il en reste, et se tait une fois ouvert', () => {
  const g = gardiensDuPont('pont-sable');
  assert.equal(g.length, 3);
  const debut = fermePont('pont-sable', {}, 'Île du Sable')!;
  assert.equal(debut.cas, 'pont'); assert.equal(debut.pres, g[0].perso, 'JARVIS apparaît à côté du gardien');
  assert.ok(debut.pourquoi.includes(court(g[0].nom)) && debut.pourquoi.includes('Île du Sable'), debut.pourquoi);
  assert.ok(court(g[0].nom).length > 1 && !court(g[0].nom).includes(','));
  assert.ok(debut.quoi.includes('3 gardiens'), debut.quoi);
  propre(texteFerme(debut));
  const dernier = fermePont('pont-sable', { 'pont-sable': 2 }, 'Île du Sable')!;
  assert.ok(dernier.pourquoi.includes(court(g[2].nom)) && dernier.quoi.includes('dernier gardien'));
  assert.equal(fermePont('pont-sable', { 'pont-sable': 3 }, 'Île du Sable'), null, 'pont ouvert : plus rien à dire');
  assert.equal(fermePont('pont-inconnu', {}, 'x'), null);
  // Tous les ponts gardés du jeu : un texte complet tant qu'il reste un gardien.
  for (const pont of Object.keys(REGLES.ponts)) for (let k = 0; k < gardiensDuPont(pont).length; k++) propre(texteFerme(fermePont(pont, { [pont]: k }, 'Île d’en face')!));
});

test('Endroits fermés : sur la Route des Nations, Cocoach laisse passer après un seul combat, gagné ou perdu', () => {
  const f = fermePont('pont-nations', {}, 'Route des Nations')!;
  assert.equal(f.cas, 'route');
  assert.ok(f.pourquoi.includes('Cocoach') && /gagné ou perdu/.test(f.quoi));
  assert.equal(fermePont('pont-nations', { 'pont-nations': 1 }, 'Route des Nations'), null);
});

test('Endroits fermés : le rocher du bunker garde son mystère (« ça sonne creux », sans dire comment l’ouvrir) ; ouvert, il ne dit plus rien', () => {
  const B = REGLES.corentin.bunker, total = REGLES.histoire.nbEtapes;
  const f = fermeElement({ id: B.rocher }, 3)!;
  assert.equal(f.cas, 'bunker'); assert.equal(f.pres, B.rocher);
  const dit = texteFerme(f);
  assert.equal(dit, 'Un gros rocher, un cocotier planté dessus. Bizarre… on dirait que ça sonne creux. Rien ne bouge. Pour l’instant.', 'le texte d’avant, mot pour mot');
  // Le mystère (Corentin, 10/12/2026) : ni l'histoire, ni les quêtes, ni un compte, ni le mot « bunker ».
  assert.ok(!/histoire|quête|bunker|\d/i.test(dit), dit);
  assert.equal(texteFerme(fermeElement({ id: B.rocher }, 0)!), dit, 'le même texte, où qu’en soit le joueur');
  propre(dit);
  assert.equal(fermeElement({ id: B.rocher }, total), null, 'histoire finie : le bunker est ouvert');
  assert.equal(fermeElement({ id: 'forge' }, 0), null, 'une maison ordinaire n’est pas fermée');
});

test('Endroits fermés : une île pas encore reliée dit quel pont ouvrir et qui battre', () => {
  const sable = ESCALES.find((e) => e.lieu === 'sable')!;
  assert.equal(fermeEscale(sable, etatEscale(sable, { 'pont-sable': 3 }, false), { 'pont-sable': 3 }, LIEUX), null, 'île ouverte');
  const f = fermeEscale(sable, etatEscale(sable, { 'pont-sable': 1 }, false), { 'pont-sable': 1 }, LIEUX)!;
  assert.equal(f.cas, 'ile');
  assert.ok(f.pourquoi.includes('Île du Sable'));
  assert.ok(f.quoi.includes(LIEUX['pont-sable'].nom) && f.quoi.includes(court(gardiensDuPont('pont-sable')[1].nom)) && f.quoi.includes('2 gardiens'), f.quoi);
  propre(texteFerme(f));
  // Toutes les escales du jeu, joueur débutant : un texte complet pour chaque île fermée.
  for (const e of ESCALES) { const etat = etatEscale(e, {}, false); if (etat !== 'ouverte') propre(texteFerme(fermeEscale(e, etat, {}, LIEUX)!)); }
});

test('Endroits fermés : l’Île des Lutteurs compte les ponts qui restent, le bateau attend un événement', () => {
  const lutteurs = ESCALES.find((e) => e.ponts)!;
  const ponts = { 'pont-montagne': 1, 'pont-competition': 1 };
  const f = fermeEscale(lutteurs, etatEscale(lutteurs, ponts, false), ponts, LIEUX)!;
  assert.equal(f.cas, 'ileLutteurs');
  assert.ok(f.quoi.includes('2 ponts') && f.quoi.includes(LIEUX['pont-sociale'].nom) && f.quoi.includes(LIEUX['pont-sable'].nom) && !f.quoi.includes(LIEUX['pont-montagne'].nom), f.quoi);
  const bateau = ESCALES.find((e) => e.bateau)!;
  assert.equal(fermeEscale(bateau, etatEscale(bateau, {}, false), {})!.cas, 'bateau');
  assert.equal(fermeEscale(bateau, etatEscale(bateau, {}, true), {}), null, 'pendant un événement, le bateau est là');
});
