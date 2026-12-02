// Combat classé sans adversaire (02/12/2026) : l'ordinateur pioche parmi ma collection et les Personnages du jour.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lirePersonnagePublic, piocheOrdi, tirer, type PersonnagePublic } from '../src/page/adversaires-ordi';

const perso = (uid: string): PersonnagePublic => ({ uid, fiche: { s: 'europe-1', n: 'france', a: ['attaque_base', 'parade', 'feinte', 'contre'], d: [], no: uid } as never, grade: 2 });

test('pioche de l\'ordinateur : ma collection (sauf ma carte jouée) et les Personnages des autres, sans priorité', () => {
  const p = piocheOrdi(['usa', 'japon', 'russie'], 'usa', [perso('moi'), perso('zoe'), perso('max')], 'moi');
  assert.deepEqual(p.map((t) => (t.type === 'carte' ? t.id : t.p.uid)), ['japon', 'russie', 'zoe', 'max']);
  // Tirage uniforme : chaque entrée a la même chance.
  const vus = new Map<string, number>();
  for (let i = 0; i < 4000; i++) { const t = tirer(p, Math.random)!; const k = t.type === 'carte' ? t.id : t.p.uid; vus.set(k, (vus.get(k) ?? 0) + 1); }
  for (const n of vus.values()) assert.ok(n > 800 && n < 1200, String(n));
  assert.equal(tirer([], Math.random), null);
  assert.equal(tirer(p, () => 0.9999)!.type, 'personnage');
});

test('fiche publique lue depuis Firestore ; fiche incomplète ignorée ; grade borné', () => {
  const f = { fiche: { mapValue: { fields: { s: { stringValue: 'europe-1' }, n: { stringValue: 'france' }, a: { arrayValue: { values: [{ stringValue: 'parade' }] } }, d: { arrayValue: {} }, no: { stringValue: 'Zoé' } } } }, grade: { integerValue: '9' } };
  const p = lirePersonnagePublic('projects/x/documents/personnagesPublics/uid42', f)!;
  assert.equal(p.uid, 'uid42');
  assert.equal(p.fiche.no, 'Zoé');
  assert.equal(p.grade, 5);
  assert.equal(lirePersonnagePublic('a/b', {}), null);
});

test('règles Firestore : chacun dépose seulement sa fiche, lue par les joueurs connectés', () => {
  const r = readFileSync(new URL('../firebase/firestore.rules', import.meta.url), 'utf8');
  const bloc = r.slice(r.indexOf('match /personnagesPublics/{joueur}'), r.indexOf('// Combats en ligne classés'));
  assert.match(bloc, /request\.auth\.uid == joueur/);
  assert.match(bloc, /hasOnly\(\['s', 'n', 'a', 'd', 'no'\]\)/);
  assert.match(bloc, /allow read: if connecte\(\)/);
  const c = readFileSync(new URL('../src/page/ecrans/combat.ts', import.meta.url), 'utf8');
  assert.match(c, /defPossede\(S\.collection, idOrdi, false\)/); // ma carte à mon niveau, sans buffs
});
