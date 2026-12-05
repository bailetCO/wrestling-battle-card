// Vitrine des écrans verrouillés (04/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vitrine } from '../src/page/ecrans/vitrine';

const base = { titre: 'Club fermé', phrase: 'Ouvre à 10', apercu: [['club', 'A'], ['equipe', 'B'], ['tournois', 'C']] as [string, string][], bouton: { href: '#combat', texte: 'Aller combattre' } };

test('vitrine : cadenas, titre, 3 vignettes et bouton jaune', () => {
  const h = vitrine(base);
  assert.match(h, /ui\/icones\/cadenas\.webp/);
  assert.match(h, /<h2>Club fermé<\/h2>/);
  assert.equal((h.match(/vitrine-ico/g) ?? []).length, 3);
  assert.match(h, /class="principal lien-bouton" href="#combat">Aller combattre<\/a>/);
  assert.doesNotMatch(h, /role="meter"/);
});

test('vitrine : jauge or bornée entre 0 et 100 %', () => {
  assert.match(vitrine({ ...base, jauge: { valeur: 6, max: 10, texte: '6 / 10' } }), /width:60%.*6 \/ 10/s);
  assert.match(vitrine({ ...base, jauge: { valeur: 30, max: 10, texte: 'x' } }), /width:100%/);
});

test('vitrine : autre emblème et note facultative', () => {
  const h = vitrine({ ...base, embleme: 'cadeau', note: 'Progression gardée' });
  assert.match(h, /cadeau\.webp/);
  assert.match(h, /<p class="note">Progression gardée<\/p>/);
});
