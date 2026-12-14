// Le défi du skateur de Washington Square (src/moteur/defi-skate.ts ; chiffres : REGLES.monde.defiSkate ; Corentin, 14/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { avancerDefi, commencerDefi, progresDefi, QUETE_DEFI_SKATE, type DefiSkate, type FinDefi } from '../src/moteur/defi-skate';

const D = REGLES.monde.defiSkate;
const autour = (a: number, r = 7) => ({ x: D.x + Math.cos(a) * r, z: D.z + Math.sin(a) * r });
/** Fait `n` pas autour du centre, d'un angle `de` à `a`, en `ms` millisecondes. */
function parcourir(de: number, a: number, n: number, ms: number, r = 7): { e: DefiSkate; fin: FinDefi } {
  let e = commencerDefi(0), fin: FinDefi = null;
  for (let i = 0; i <= n && !fin; i++) ({ etat: e, fin } = avancerDefi(e, autour(de + ((a - de) * i) / n, r), (ms * i) / n));
  return { e, fin };
}

test('un tour complet autour du Tapis des amis, à temps : gagné (dans un sens ou dans l’autre)', () => {
  assert.equal(parcourir(0, 2 * Math.PI + 0.1, 60, 30000).fin, 'gagne');
  assert.equal(parcourir(0, -2 * Math.PI - 0.1, 60, 30000).fin, 'gagne');
  assert.equal(REGLES.equipements.quetes.find((q) => q.id === QUETE_DEFI_SKATE)?.donne, 'skate');
});

test('un demi-tour ne suffit pas, et la moitié s’affiche', () => {
  const r = parcourir(0, Math.PI, 30, 10000);
  assert.equal(r.fin, null);
  assert.equal(progresDefi(r.e, 10000).pourcent, 50);
  assert.equal(progresDefi(r.e, 10000).secondes, D.duree - 10);
});

test('trop lent : raté', () => {
  assert.equal(parcourir(0, Math.PI, 30, (D.duree + 1) * 1000).fin, 'temps');
});

test('sortir du square : raté', () => {
  const e = commencerDefi(0);
  assert.equal(avancerDefi(e, autour(0, D.rMax + 1), 100).fin, 'sorti');
});

test('tourner sur place, tout près du centre, ne compte pas', () => {
  assert.equal(parcourir(0, 4 * Math.PI, 80, 20000, D.rMin - 1).fin, null);
  assert.equal(progresDefi(parcourir(0, 4 * Math.PI, 80, 20000, D.rMin - 1).e, 20000).pourcent, 0);
});

test('faire des allers-retours ne compte pas pour un tour', () => {
  let e = commencerDefi(0), fin: FinDefi = null;
  for (let i = 0; i < 40 && !fin; i++) ({ etat: e, fin } = avancerDefi(e, autour(i % 2 ? 1.5 : 0), i * 500));
  assert.equal(fin, null);
  assert.ok(Math.abs(e.tour) < 2);
});
