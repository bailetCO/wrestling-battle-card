// J11 (Corentin, QCM du 22/12/2026) : à l'ouverture du Tapis Libre, « Le tapis se déroule… » attend aussi les 38 prises, au plus
// 4 s de plus (REGLES.combat3d.tapisLibre.chargement.prisesMaxS) : aucune prise n'arrive en plein combat (à-coup au premier
// usage), et un réseau lent n'empêche jamais de jouer.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { auPlus } from '../src/page/tapis-libre/attente';

const lire = (f: string) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
const dans = (ms: number, x?: unknown) => new Promise((ok) => setTimeout(() => ok(x), ms));

describe('J11 : attendre les prises, au plus 4 s', () => {
  it('le plafond vient de config.ts (4 s)', () => {
    assert.equal(REGLES.combat3d.tapisLibre.chargement.prisesMaxS, 4);
  });
  it('les prises arrivent avant le plafond : on ouvre dès qu’elles sont là', async () => {
    const t0 = Date.now();
    assert.equal(await auPlus(dans(20), 500), true);
    assert.ok(Date.now() - t0 < 400);
  });
  it('réseau lent : on ouvre au plafond, sans attendre la fin', async () => {
    const t0 = Date.now();
    assert.equal(await auPlus(new Promise(() => undefined), 60), false);
    assert.ok(Date.now() - t0 < 1000);
  });
  it('une prise en échec ne bloque pas et ne fait pas d’erreur', async () => {
    assert.equal(await auPlus(Promise.reject(new Error('404')), 500), true);
  });
  it('les 38 prises : 2 gardes, 1 pivot, 7 attaques, 2 chutes à plat ventre, 9 positions et passages au sol, 7 essais ratés et le tombé, le sprawl, 3 poussées, 3 victoires, 2 défaites', () => {
    assert.equal(Object.keys(REGLES.combat3d.tapisLibre.attaques).length, 7);
    const P = REGLES.combat3d.tapisLibre.solPositions; assert.equal(Object.keys(P.ventre).length + 1 + Object.keys(P.boucles).length + Object.keys(P.mouvements).length, 11);
    const s = lire('monde/scene-tapis-libre.ts');
    assert.match(s, /const VICTOIRES = \['victoire-poings', 'victoire-bras', 'victoire-appel'\], DEFAITES = \['defaite-genoux', 'defaite-effondre'\];/);
    assert.match(s, /const GARDES = \['garde-base', 'garde-avancer'\];/);
    assert.match(s, /const charger = \[\.\.\.GARDES, 'garde-tourner', \.\.\.Object\.keys\(C\.attaques\), \.\.\.Object\.values\(C\.solPositions\.ventre\), 'sol-lever', \.\.\.Object\.values\(C\.solPositions\.boucles\), \.\.\.Object\.values\(C\.solPositions\.mouvements\)\.map\(\(x\) => x\.clip\), \.\.\.clipsEfforts\(\), 'sprawl', 'poussee-bas', 'poussee-bras', 'poussee-repousser', \.\.\.VICTOIRES, \.\.\.DEFAITES\];/);
  });
  it('l’écran du tapis s’ouvre après les gardes PUIS les prises (plafonnées), dans tous les modes', () => {
    const j = lire('page/tapis-libre/jeu.ts');
    assert.match(j, /void scene\.prets\(\)\.then\(\(\) => auPlus\(scene\.toutCharge\?\.\(\) \?\? Promise\.resolve\(\), prisesMax\)\)\.then\(ouvrir, ouvrir\);/);
    assert.match(j, /const prisesMax = REGLES\.combat3d\.tapisLibre\.chargement\.prisesMaxS \* 1000;/);
    assert.doesNotMatch(j, /void scene\.prets\(\)\.then\(ouvrir, ouvrir\);/);
  });
});
