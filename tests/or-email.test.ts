// « Or & Émail » (audit premium du 13/12/2026) : le texte qui s'écrit et le titre du lieu.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pasMachine, titreLieuAMontrer } from '../src/page/or-email';
import { REGLES } from '../src/moteur/config';

const M = REGLES.orEmail.machine;

test('le texte qui s’écrit tient toujours dans la durée maximale, sans aller plus vite que le pas minimum', () => {
  assert.equal(pasMachine(0), 0);
  assert.equal(pasMachine(20), M.pasMs); // court : le pas normal
  for (const n of [50, 120, 400, 2000]) {
    const pas = pasMachine(n);
    assert.ok(pas >= M.pasMinMs && pas <= M.pasMs, `pas ${pas} pour ${n} lettres`);
    if (n * M.pasMinMs <= M.dureeMaxMs) assert.ok(n * pas <= M.dureeMaxMs + 1, `${n} lettres en ${n * pas} ms`);
  }
});

test('le titre d’un lieu ne revient pas à chaque passage de porte', () => {
  const vus = new Map<string, number>();
  assert.equal(titreLieuAMontrer(vus, 'club', 1000, 60_000), true);
  assert.equal(titreLieuAMontrer(vus, 'club', 30_000, 60_000), false); // aller-retour rapide : pas de nouveau titre
  assert.equal(titreLieuAMontrer(vus, 'ile', 30_000, 60_000), true); // un autre lieu : oui
  assert.equal(titreLieuAMontrer(vus, 'club', 62_000, 60_000), true); // longtemps après : de nouveau
});

test('film de fête et intro (audit 9C, 14B) : les vidéos sont rangées dans le jeu, légères', async () => {
  const { existsSync, statSync } = await import('node:fs');
  for (const f of [REGLES.orEmail.filmFete.fichier, REGLES.orEmail.intro.fichier]) {
    const chemin = `public/ui/videos/${f}.mp4`;
    assert.ok(existsSync(chemin), chemin);
    assert.ok(statSync(chemin).size < 1_000_000, `${chemin} : moins de 1 Mo`);
  }
  assert.deepEqual([...REGLES.orEmail.filmFete.niveaux], ['legendaire', 'champion']);
});
