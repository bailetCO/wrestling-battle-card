// Fenêtre « Communauté » (02/12/2026) : paliers, répliques, une fois par jour et à chaque palier franchi.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur';
import { REPLIQUES_COMMUNAUTE, aMontrer, palierDe, texteCommunaute } from '../src/page/communaute';

test('communauté : paliers 100, 250, 500, 1 000, 2 500, 5 000, 10 000, une réplique de Darius et de Cocoach chacun', () => {
  assert.deepEqual(REGLES.communaute.paliers, [0, 100, 250, 500, 1000, 2500, 5000, 10000]);
  assert.equal(REPLIQUES_COMMUNAUTE.length, REGLES.communaute.paliers.length);
  assert.equal(palierDe(1), 0);
  assert.equal(palierDe(99), 0);
  assert.equal(palierDe(100), 1);
  assert.equal(palierDe(999), 3);
  assert.equal(palierDe(1000), 4);
  assert.equal(palierDe(250_000), 7);
  for (const r of REPLIQUES_COMMUNAUTE) {
    assert.ok(r.darius[1].length <= 160 && r.cocoach[1].length <= 160);
    assert.match(r.darius[1] + r.cocoach[1], /parle|partage|mot|invite|envoie|fais tourner|merci/i); // ils encouragent à en parler
  }
  assert.equal(texteCommunaute('Déjà {n} joueurs', 1234), `Déjà ${(1234).toLocaleString('fr-FR')} joueurs`);
});

test('communauté : une fois par jour, et de nouveau dès qu\'un palier est franchi (fêté)', () => {
  assert.deepEqual(aMontrer('2026-12-02', 1, null), { montrer: true, fete: false }); // première fois
  assert.deepEqual(aMontrer('2026-12-02', 1, { jour: '2026-12-02', palier: 1 }), { montrer: false, fete: false }); // déjà vue aujourd'hui
  assert.deepEqual(aMontrer('2026-12-03', 1, { jour: '2026-12-02', palier: 1 }), { montrer: true, fete: false }); // nouveau jour
  assert.deepEqual(aMontrer('2026-12-02', 2, { jour: '2026-12-02', palier: 1 }), { montrer: true, fete: true }); // palier franchi
});

test('communauté : le serveur compte toutes les 10 minutes dans une fiche publique, sans rien de personnel', () => {
  const f = readFileSync(new URL('../functions/src/communaute.ts', import.meta.url), 'utf8');
  assert.match(f, /reglages\/communaute/);
  assert.match(f, /joueurs: joueurs\.data\(\)\.count, enLigne: enLigne\.data\(\)\.count/);
  const r = readFileSync(new URL('../firebase/firestore.rules', import.meta.url), 'utf8');
  assert.match(r.slice(r.indexOf('match /reglages/{id}'), r.indexOf('match /presences/')), /allow read: if true/);
  assert.match(readFileSync(new URL('../.github/workflows/firebase.yml', import.meta.url), 'utf8'), /functions:compterJoueurs/);
});

test('communauté : lien vers le compte Instagram du jeu (sans paramètres de suivi)', async () => {
  const { INSTAGRAM_JEU } = await import('../src/page/communaute');
  assert.equal(INSTAGRAM_JEU, 'https://www.instagram.com/wrestlingbattlecard/');
  assert.match(readFileSync(new URL('../src/page/ecrans/communaute.ts', import.meta.url), 'utf8'), /href="\$\{INSTAGRAM_JEU\}" target="_blank" rel="noopener"/);
});

test('écran d\'ouverture STUDIO COCOACH : durée réglée dans la configuration, image animée en place', () => {
  assert.equal(REGLES.chargement.studioMs, 2200); // 03/12/2026 : ouverture de 5 s au total (logo 2,2 s)
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<div id="studio"[^>]*><div class="st-logo"><img src="\.\/ui\/studio-cocoach-hd\.webp"/);
  assert.match(html, /@keyframes st-allume/); // l'animation est faite par le jeu (allumage puis reflet)
  assert.ok(readFileSync(new URL('../public/ui/studio-cocoach-hd.webp', import.meta.url)).length > 10_000);
});
