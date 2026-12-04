// Cartes Personnage collectionnables (04/12/2026) : lecture des fiches des amis et règles de sécurité.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { idCarteAmi, lireCarteJoueur, maFiche } from '../src/page/cartes-joueurs';
import { serieDe } from '../src/page/series';
import { LUTTEURS } from '../src/moteur';
import { faceSerie } from '../src/page/carte-serie';
import { PHOTOS_CARTES } from '../src/page/portrait';

const txt = (s: string) => ({ stringValue: s });
const liste = (l: string[]) => ({ arrayValue: { values: l.map(txt) } });
const fiche = { mapValue: { fields: { s: txt('Lutteur'), n: txt('FRA'), a: liste(['a1', 'a2']), d: liste(['d1']), no: txt('Zoé') } } };

test('fiche d\'un ami lue : active, identifiant de coach valide, grade borné', () => {
  const c = lireCarteJoueur('x/cartesJoueurs/u1', { idCoach: txt('abc123xyz'), pseudo: txt('Zoé'), actif: { booleanValue: true }, grade: { integerValue: '9' }, fiche })!;
  assert.equal(c.uid, 'u1');
  assert.equal(c.idCoach, 'abc123xyz');
  assert.equal(c.grade, 5);
  assert.deepEqual(c.fiche.a, ['a1', 'a2']);
  assert.equal(c.fiche.no, 'Zoé');
});

test('fiche inactive, incomplète ou abîmée : ignorée', () => {
  const base = { idCoach: txt('abc123xyz'), pseudo: txt('Zoé'), actif: { booleanValue: true }, fiche };
  assert.equal(lireCarteJoueur('x/u', { ...base, actif: { booleanValue: false } }), null);
  assert.equal(lireCarteJoueur('x/u', { ...base, idCoach: txt('a/b') }), null);
  assert.equal(lireCarteJoueur('x/u', { ...base, pseudo: txt('') }), null);
  assert.equal(lireCarteJoueur('x/u', { ...base, fiche: { mapValue: { fields: {} } } }), null);
  assert.equal(lireCarteJoueur('x/u', undefined), null);
});

test('la carte d\'un ami est rangée dans la série Personnage', () => {
  assert.equal(serieDe(idCarteAmi('abc123xyz')), 'personnage');
});

test('sans carte Personnage complète, rien à publier', () => {
  assert.equal(maFiche({ personnage: null, coach: 'Moi', idCoach: 'abc123xyz' } as never), null);
});

test('règles Firestore : chacun écrit sa carte, l\'accord est vérifié, « autorise » réservé à l\'administrateur', () => {
  const r = readFileSync(new URL('../firebase/firestore.rules', import.meta.url), 'utf8');
  const bloc = r.slice(r.indexOf('match /cartesJoueurs/{joueur}'), r.indexOf('// Combats en ligne classés'));
  assert.match(bloc, /allow read: if connecte\(\)/);
  assert.match(bloc, /request\.auth\.uid == joueur/);
  // Image acceptée, et 15 ans ou plus (sinon autorisation de l'administrateur après l'accord des parents).
  assert.match(bloc, /exists\(\/databases\/\$\(database\)\/documents\/photosPubliques\/\$\(joueur\)\)/);
  assert.match(bloc, /photos\/\$\(joueur\)\)\.data\.get\('age15', false\) == true/);
  // Le joueur ne change jamais « autorise ».
  assert.match(bloc, /get\('autorise', false\) == \(resource == null \? false : resource\.data\.get\('autorise', false\)\)/);
  assert.match(bloc, /request\.resource\.data\.maj == request\.time/);
  // L'administrateur ne touche qu'à « autorise » et « actif » ; retirer l'autorisation désactive la carte.
  assert.match(bloc, /admin\(\) && request\.resource\.data\.diff\(resource\.data\)\.affectedKeys\(\)\.hasOnly\(\['autorise', 'actif'\]\)/);
  assert.match(bloc, /autorise == true \|\| request\.resource\.data\.get\('actif', false\) == false/);
  assert.match(bloc, /allow delete: if \(connecte\(\) && request\.auth\.uid == joueur\) \|\| admin\(\)/);
});

test('modèle personnage : avec une image stylisée, badge Player et « Player Collection » (même en style Noël)', () => {
  const def = { ...LUTTEURS.find((l) => l.rarete === 'commune')!, id: idCarteAmi('abc123xyz') };
  assert.doesNotMatch(faceSerie(def, 'commune', { style: null }), /Player Collection/); // sans image stylisée
  PHOTOS_CARTES[def.id] = { carte: 'data:image/webp;base64,AA', vignette: 'data:image/webp;base64,AA', pleine: true };
  const html = faceSerie(def, 'commune', { style: null });
  assert.match(html, /Player Collection/);
  assert.match(html, /cs-badge-wbc/);
  const noel = faceSerie(def, 'commune', { style: 'noel' });
  assert.match(noel, /Player Collection/);
  assert.match(noel, /cs-pere-noel/);
  assert.doesNotMatch(noel, /cs-badge-wbc/);
  delete PHOTOS_CARTES[def.id];
});
