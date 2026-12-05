import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { REACTIONS, REGLES } from '../src/moteur';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';
import { reactionGagnee, reactionsGagnees, reponseOrdi } from '../src/page/reactions';
import { reactionConnue, reactionDe, sansReactionsPassees } from '../functions/src/reactions-regles';
import { BADGES } from '../src/page/stats-joueur';
import { lirePresence, presenceVide } from '../src/page/enligne';

test('Réactions : 16 en tout, 8 offertes, chaque visage existe, chaque badge demandé existe', () => {
  assert.equal(REACTIONS.liste.length, 16);
  assert.equal(new Set(REACTIONS.liste.map((r) => r.id)).size, 16);
  assert.equal(REACTIONS.liste.filter((r) => !r.gain).length, 8);
  for (const r of REACTIONS.liste) {
    assert.ok(existsSync(`public/${r.visage}`), `image manquante : ${r.visage}`);
    if (r.gain && 'badge' in r.gain) assert.ok(BADGES.some((b) => b.id === (r.gain as { badge: string }).badge), r.id);
  }
  assert.ok(reactionConnue('darius-bravo'));
  assert.ok(!reactionConnue('<script>'));
  assert.equal(reactionDe('jarvis-rire')?.phrase, 'Ha ha !');
});

test('Réactions : les 8 de départ, puis celles gagnées au niveau et aux badges', () => {
  const c = nouvelleCollection();
  assert.equal(reactionsGagnees(c).length, 8);
  const facile = REACTIONS.liste.find((r) => r.id === 'darius-facile')!;
  assert.ok(!reactionGagnee(c, facile));
  c.medailles = 4 * REGLES.compte.medaillesParNiveau; // niveau 5
  assert.ok(reactionGagnee(c, facile));
  assert.equal(reactionsGagnees(c).length, 9);
});

test('Réactions : dans un chat, elles disparaissent au bout d\'une heure', () => {
  const t = 10_000_000;
  const l = [
    { id: 'a', quand: t - 2 * 3_600_000, texte: 'vieux message' },
    { id: 'b', quand: t - 2 * 3_600_000, texte: 'Ha ha !', reaction: 'jarvis-rire' },
    { id: 'c', quand: t - 10 * 60_000, texte: 'Ha ha !', reaction: 'jarvis-rire' },
  ];
  assert.deepEqual(sansReactionsPassees(l, t).map((m) => m.id), ['a', 'c']);
});

test('Réactions : en ligne, la réaction passe dans la présence (et rien d\'autre)', () => {
  const p = { ...presenceVide('hote'), rx: { n: 3, id: 'cocoach-gg' } };
  assert.deepEqual(lirePresence(JSON.parse(JSON.stringify(p)))?.rx, { n: 3, id: 'cocoach-gg' });
  assert.equal(lirePresence({ ...presenceVide('hote'), rx: { n: 1, id: '<img onerror=x>' } })?.rx, undefined);
  assert.equal(lirePresence({ ...presenceVide('hote') })?.rx, undefined);
});

test('Réactions : l\'ordinateur répond parfois ; le choix « couper » est gardé', () => {
  assert.equal(reponseOrdi(() => 0.99), null);
  assert.ok(reactionConnue(reponseOrdi(() => 0.1)));
  const c = nouvelleCollection();
  c.reactionsMuettes = true;
  assert.equal(depuisSauvegarde(JSON.parse(JSON.stringify(c))).reactionsMuettes, true);
  assert.equal(depuisSauvegarde(JSON.parse(JSON.stringify(nouvelleCollection()))).reactionsMuettes, undefined);
});
