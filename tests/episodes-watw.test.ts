import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { aNouvelEpisode, lienVideoValide, liensLutte, REGLES, type Lutte } from '../src/moteur';

const L = REGLES.primeTime.luttes;

test('Épisodes WATW : seules les adresses https YouTube, Instagram ou TikTok sont acceptées', () => {
  for (const ok of ['https://youtu.be/Ruu88ldgno4', 'https://www.youtube.com/watch?v=abc', 'https://www.instagram.com/p/xyz/', 'https://www.tiktok.com/@wbc/video/1'])
    assert.equal(lienVideoValide(ok), true, ok);
  for (const non of ['http://youtu.be/x', 'https://youtube.com.pirate.fr/x', 'https://exemple.fr', 'youtu.be/x', ''])
    assert.equal(lienVideoValide(non), false, non);
});

test('Épisodes WATW : le documentaire et tous les liens des fiches sont valides ; les épisodes de l’app ont un identifiant connu', () => {
  assert.equal(lienVideoValide(L.documentaire.lien), true);
  const ids = /^(e\d{2}|hs)$/;
  for (const l of L.liste) {
    for (const x of liensLutte(l as Lutte)) assert.equal(lienVideoValide(x), true, `${l.id} : ${x}`);
    for (const w of l.episodes?.watw ?? []) assert.match(w, ids, `${l.id} : ${w}`);
  }
  for (const w of L.watwSansLutte) assert.match(w, ids);
});

test('Épisodes WATW : « Nouvel épisode » tant qu’un lien de la lutte n’a pas été vu sur sa fiche', () => {
  const l = { ...L.liste[0], episodes: { long: 'https://youtu.be/a', court: 'https://www.tiktok.com/@x/video/1' } } as Lutte;
  assert.equal(aNouvelEpisode(l, []), true);
  assert.equal(aNouvelEpisode(l, ['https://youtu.be/a']), true);
  assert.equal(aNouvelEpisode(l, ['https://youtu.be/a', 'https://www.tiktok.com/@x/video/1']), false);
  assert.equal(aNouvelEpisode({ ...L.liste[0], episodes: {} } as Lutte, []), false);
});

test('Épisodes WATW : le documentaire est sur chaque fiche, les liens vus sont gardés dans la sauvegarde', () => {
  assert.match(readFileSync('src/page/ecrans/luttes.ts', 'utf8'), /pt-lm-doc" href="\$\{echap\(L\.documentaire\.lien\)\}"/);
  assert.match(readFileSync('src/page/collection.ts', 'utf8'), /c\.episodesVus = lireLiensVus\(b\.episodesVus\)/);
});
