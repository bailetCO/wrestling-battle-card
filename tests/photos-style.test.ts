// Filtre « style carte » des photos des joueurs (30/11/2026).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { styliserCarte } from '../src/page/photos-style';

const L = 60, H = 40;
function image(f: (x: number, y: number) => [number, number, number]): Uint8ClampedArray {
  const d = new Uint8ClampedArray(L * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) { const [r, g, b] = f(x, y); d.set([r, g, b, 255], (y * L + x) * 4); }
  return d;
}
const px = (d: Uint8ClampedArray, x: number, y: number) => Array.from(d.slice((y * L + x) * 4, (y * L + x) * 4 + 4));

test('un contour net reçoit un trait d\'encre sombre ; une zone unie n\'en a pas', () => {
  const d = image((x) => (x < L / 2 ? [240, 235, 225] : [120, 120, 125]));
  styliserCarte(d, L, H);
  const somme = (p: number[]) => p[0] + p[1] + p[2];
  const bord = px(d, L / 2, H / 2), loin = px(d, 8, H / 2), bleu = px(d, L - 8, H / 2);
  assert.ok(somme(bord) < somme(bleu) - 60 && somme(bord) < somme(loin) - 300, `trait attendu au bord : ${bord} (côté bleu ${bleu})`);
  assert.ok(loin[0] + loin[1] + loin[2] > 400, `pas de trait dans la zone claire : ${loin}`);
});

test('dégradé ramené à quelques aplats ; transparence et taille inchangées', () => {
  const d = image((x) => [x * 4, x * 4, x * 4]);
  styliserCarte(d, L, H, { saturation: 1, contraste: 1, niveaux: 7, lissage: 1, seuilTrait: 200, encre: 0, vignette: 0, chaleur: 0 });
  const ligne = new Set(Array.from({ length: L - 10 }, (_, i) => px(d, i + 5, H / 2)[1]));
  assert.ok(ligne.size <= 8, `trop de teintes : ${ligne.size}`);
  assert.equal(d.length, L * H * 4);
  assert.ok(Array.from({ length: L * H }, (_, p) => d[p * 4 + 3]).every((a) => a === 255));
});

test('couleurs plus vives : un rouge terne devient plus saturé', () => {
  const d = image(() => [170, 110, 105]);
  styliserCarte(d, L, H, { saturation: 1.3, contraste: 1.1, niveaux: 7, lissage: 3, seuilTrait: 24, encre: 0.8, vignette: 0, chaleur: 0 });
  const [r, g] = px(d, L / 2, H / 2);
  assert.ok(r - g > 60, `écart rouge/vert ${r - g}`);
});
