// Cartes Créateur (Corentin, 05/12/2026) : même patron que les séries (illustration sur toute la carte),
// thème « Creator Collection », à la place de l'ancien cadre rouge et or.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ajouterCarteCreateur } from '../src/moteur/createur';
import { faceCarte, brancherStylesSerie } from '../src/page/carte';
import { faceSerie } from '../src/page/carte-serie';

const teamWarrior = ajouterCarteCreateur({ code: 'TEAMWARRIOR', nom: 'TEAM WARRIOR', nation: 'reunion' })!;
const coachDavid = ajouterCarteCreateur({ code: 'COACHDAVILUTTE', nom: 'Coach David', nation: 'france' })!;

test('créateur : patron des séries, illustration pleine carte, « Creator Collection »', () => {
  for (const d of [teamWarrior, coachDavid]) {
    const h = faceCarte(d, 'champion', { uid: 't' });
    assert.match(h, /cs-face cs-champion cs-plein/, d.nom);
    assert.ok(!h.includes('cf-face') && !h.includes('ui/cadres/'), `${d.nom} : plus d'ancien cadre`);
    assert.match(h, /Creator Collection/);
    assert.match(h, /class="cs-badge-wbc"/);
    assert.match(h, /cs-createur/);
    assert.ok(h.includes(`createurs/${d.id.replace('createur-', '')}/champion.webp`), `${d.nom} : son illustration`);
    for (const x of ['cs-neige', 'badge-pere-noel', 'Winter', 'Classic Collection', 'Player Collection']) assert.ok(!h.includes(x), `${d.nom} : ${x}`);
  }
});

test('créateur : avec le style Noël posé, père Noël et neige, mais toujours « Creator Collection »', () => {
  brancherStylesSerie((id) => (id === teamWarrior.id ? 'noel' : null));
  try {
    const h = faceCarte(teamWarrior, 'champion', { uid: 't' });
    for (const x of ['cs-neige', 'badge-pere-noel.webp', 'Creator Collection']) assert.ok(h.includes(x), x);
    assert.ok(!h.includes('cs-badge-wbc'));
  } finally { brancherStylesSerie(() => null); }
});

test('créateur : une carte Noël ou classique garde son thème', () => {
  assert.ok(!faceSerie({ ...teamWarrior, id: 'noel-teamwarrior' }, 'champion', { style: null, uid: 't' }).includes('Creator Collection'));
});
