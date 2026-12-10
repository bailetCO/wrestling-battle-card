// La bêta publiée à côté du vrai jeu ne touche jamais la vraie sauvegarde (outils/apercu-jeu/rangement.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PREFIXE_BETA, rangementAPart } from '../outils/apercu-jeu/rangement';

function faux(): Storage {
  const m = new Map<string, string>();
  return { get length() { return m.size; }, key: (i: number) => [...m.keys()][i] ?? null, getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, String(v)), removeItem: (k: string) => void m.delete(k), clear: () => m.clear() } as Storage;
}

test('bêta : son rangement ne voit ni ne modifie la vraie sauvegarde', () => {
  const vrai = faux();
  vrai.setItem('wbc-collection-v1', 'VRAIE');
  vrai.setItem('wbc-admin', 'uid');
  const beta = rangementAPart(vrai, PREFIXE_BETA);
  assert.equal(beta.getItem('wbc-collection-v1'), null);
  assert.equal(beta.length, 0);
  beta.setItem('wbc-collection-v1', 'ESSAI');
  beta.setItem('apercu-coffre-v1', '1');
  assert.equal(beta.getItem('wbc-collection-v1'), 'ESSAI');
  assert.equal(vrai.getItem('wbc-collection-v1'), 'VRAIE');
  assert.deepEqual(Object.keys(beta).sort(), ['apercu-coffre-v1', 'wbc-collection-v1']);
  assert.equal(beta.length, 2);
  assert.equal(beta.key(0), 'wbc-collection-v1');
  beta.removeItem('wbc-collection-v1');
  assert.equal(vrai.getItem('wbc-collection-v1'), 'VRAIE');
  beta.clear();
  assert.equal(beta.length, 0);
  assert.equal(vrai.getItem('wbc-collection-v1'), 'VRAIE');
  assert.equal(vrai.getItem('wbc-admin'), 'uid');
  assert.equal(vrai.length, 2);
});
