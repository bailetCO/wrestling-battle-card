// Marques partenaires : mention « Publicité », accord à part, compteur des stands et bilan.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EMPLACEMENT_DE, REGLES } from '../src/moteur';
import { ECART_VISITE_MS, analyserMarques, marqueDuPerso, marqueDuStand, marquesPortees, nouvelleVisite, textePub } from '../src/page/stats-marques';
import { choisirAccord, choisirMarques, enAttente, enregistrer, ficheParcours, marquesADemander, marquesPermises } from '../src/page/stats';
import { FONDS, FONDS_NEMEA, fondPublicitaire } from '../src/page/chargement';

const stock = new Map<string, string>();
(globalThis as Record<string, unknown>).localStorage = { getItem: (k: string) => stock.get(k) ?? null, setItem: (k: string, v: string) => void stock.set(k, v), removeItem: (k: string) => void stock.delete(k) };

test('accord « marques » : jamais sans l’accord des statistiques ni avant 15 ans, et retirable', () => {
  stock.clear();
  assert.equal(marquesADemander(), false);
  choisirAccord(true, false);
  choisirMarques(true);
  assert.equal(marquesPermises(), false, 'moins de 15 ans');
  choisirAccord(true, true);
  assert.equal(marquesADemander(), true);
  assert.equal(marquesPermises(), false, 'un ancien oui aux statistiques ne suffit pas');
  choisirMarques(true);
  assert.equal(marquesPermises(), true);
  enregistrer(ficheParcours('marque_stand', 'nemea|monde'));
  enregistrer(ficheParcours('ouverture', 'j0|q1|n1|s0'));
  choisirMarques(false);
  assert.equal(enAttente(), 1, 'les fiches des marques en attente sont oubliées, pas les autres');
  assert.equal(marquesADemander(), false);
});

test('une visite toutes les 5 minutes au plus, par marque', () => {
  assert.equal(nouvelleVisite('nemea', 1000), true);
  assert.equal(nouvelleVisite('nemea', 1000 + ECART_VISITE_MS - 1), false);
  assert.equal(nouvelleVisite('yalouz', 2000), true);
  assert.equal(nouvelleVisite('nemea', 1000 + ECART_VISITE_MS), true);
});

test('marques : stands, personnages du monde, objets portés', () => {
  for (const s of REGLES.ileEvenement.stands) for (const id of [s.id, ...Object.keys(s.persos)]) {
    assert.equal(marqueDuPerso(id), s.evenements.map((e) => marqueDuStand(e)).find(Boolean) ?? null, id);
  }
  assert.equal(marqueDuStand('noel'), null);
  assert.equal(marqueDuPerso('jarvis'), null);
  assert.deepEqual(marquesPortees({ [EMPLACEMENT_DE.chaussures]: 'nemea-chaussures-2', [EMPLACEMENT_DE.casque]: 'nemea-casque-1' }), ['nemea|2']);
  assert.deepEqual(marquesPortees(null), []);
  assert.equal(textePub('yalouz'), 'Publicité · Yalouz');
});

test('bilan par marque', () => {
  const f = (uid: string, evenement: string, valeur: string, jour = '2026-12-26') => ({ uid, jour, evenement, valeur });
  const [nemea, yalouz] = analyserMarques([f('A', 'marque_stand', 'nemea|monde'), f('A', 'marque_stand', 'nemea|boutique', '2026-12-27'), f('B', 'marque_stand', 'nemea|monde'),
    f('A', 'marque_achat', 'nemea-casque-1'), f('A', 'marque_combat', 'nemea|1'), f('B', 'marque_stand', 'yalouz|monde')]);
  assert.deepEqual([nemea.visites, nemea.visiteurs, nemea.achats, nemea.acheteurs, nemea.combats, nemea.porteurs], [3, 2, 1, 1, 1, 1]);
  assert.deepEqual(nemea.jours, [['2026-12-26', 2], ['2026-12-27', 1]]);
  assert.deepEqual(nemea.objets, [['nemea-casque-1', 1]]);
  assert.deepEqual([yalouz.visites, yalouz.achats], [1, 0]);
});

test('mention « Publicité » : tous les fonds Nemea, et la page de confidentialité ne promet plus « ni publicité »', () => {
  assert.ok(FONDS_NEMEA.every(fondPublicitaire));
  assert.ok(!FONDS.some(fondPublicitaire));
  const t = readFileSync(new URL('../src/page/confidentialite.ts', import.meta.url), 'utf8'); // textes déplacés le 24/12/2026
  assert.ok(!/ni publicité,/.test(t) && t.includes('ni publicité ciblée'));
  for (const e of ['marque_stand', 'marque_achat', 'marque_combat']) assert.ok(e.length <= 30);
});
