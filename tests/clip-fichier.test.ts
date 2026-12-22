// Les fichiers de prises (combats 3D, lot 0, étape 4 du plan).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { ACTIONS } from '../src/moteur/clips-releves';
import { alleger, cacheClips, cuireClip, dureeFichier, estDoigt, imageFichier, type FichierClip } from '../src/moteur/clip-fichier';
import { dureeClip, imageClip, VERSIONS } from '../src/moteur/clip-a-deux';

const F = REGLES.combat3d.fichiers, E = F.ecartDepart;

test('les doigts sont jetés, le reste gardé', () => {
  assert.ok(estDoigt('mixamorig:LeftHandIndex1') && estDoigt('pouceDroit') && estDoigt('Thumb_02'));
  assert.ok(!estDoigt('avantBrasGauche') && !estDoigt('tete') && !estDoigt('LeftHand'));
  const r = alleger(['tete', 'indexGauche', 'buste'], [[1, 9, 2], [3, 9, 4]], 20);
  assert.deepEqual(r.champs, ['tete', 'buste']);
  assert.deepEqual(r.images, [[1, 2], [3, 4]]);
});

test('alléger : de 60 à 20 images par seconde, arrondi, la dernière image gardée', () => {
  const images = Array.from({ length: 61 }, (_, i) => [i / 60 + 0.00004]); // 1 seconde à 60 i/s
  const r = alleger(['x'], images, 60, 20);
  assert.equal(r.images.length, 21);
  assert.equal(r.images[10][0], 0.5);
  assert.equal(r.images[20][0], 1);
});

test('cuire puis relire : la même pose que le calcul direct (à l’arrondi près), pour les 4 versions', () => {
  const f = cuireClip('double-jambe', E)!;
  assert.ok(f, 'la double jambe se cuit');
  for (const v of VERSIONS) {
    assert.ok(Math.abs(dureeFichier(f, v) - dureeClip('double-jambe', v)) <= 1 / F.ips + 1e-9, `${v} : durée`);
    for (const t of [0, 0.5, 1.0, 1.4, 2.2, 2.9]) {
      const a = imageFichier(f, v, t)!, b = imageClip('double-jambe', v, t, E)!;
      // Entre deux images, on mélange : l'écart reste petit (les poses bougent doucement en 1/20 s).
      for (const [x, y] of [[a.attaquant, b.attaquant], [a.defenseur, b.defenseur]] as const) {
        assert.ok(Math.abs(x.haut - y.haut) < 0.05 && Math.abs(x.penche - y.penche) < 0.12, `${v} à ${t} s : corps`);
        for (const n of Object.keys(y.pieces)) assert.ok(Math.abs((x.pieces[n] ?? 0) - y.pieces[n]) < 0.25, `${v} à ${t} s : ${n}`);
      }
    }
  }
});

test('le fichier rangé dans public/clips est à jour (sinon : npx tsx outils/clips/cuire.ts)', () => {
  for (const action of Object.keys(ACTIONS)) {
    const disque = JSON.parse(readFileSync(`public/clips/${action}.json`, 'utf8')) as FichierClip;
    assert.deepEqual(disque, JSON.parse(JSON.stringify(cuireClip(action, E))), action);
    assert.ok(JSON.stringify(disque).length < 170_000, `${action} : fichier léger` /* 4 fois moins une fois compressé */);
  }
});

test('la réserve ne demande chaque prise qu’une fois, et redemande après un échec', async () => {
  let appels = 0, rate = true;
  const faux = { v: 1, action: 'x', ips: 20, ecartDepart: 1, champs: [], versions: {} } as FichierClip;
  const c = cacheClips(async () => { appels++; if (rate) { rate = false; throw new Error('réseau'); } return faux; });
  await assert.rejects(c.obtenir('x'));
  assert.equal(c.deja('x'), null);
  const [a, b] = await Promise.all([c.obtenir('x'), c.obtenir('x')]);
  assert.equal(a, b);
  assert.equal(appels, 2);
  assert.equal(c.deja('x'), faux);
});

// Lot F2.1b (22/12/2026) : le diagnostic de l'administrateur voit les prises en échec (avant, un 404 ne laissait aucune trace).
test('la réserve note les prises en échec, avec le message et le nombre d’essais, et les oublie après un succès', async () => {
  let rate = 2;
  const faux = { v: 1, action: 'x', ips: 20, ecartDepart: 1, champs: [], versions: {} } as FichierClip;
  const c = cacheClips(async (a) => { if (a === 'x' && rate > 0) { rate--; throw new Error(`prise ${a} : 404`); } return faux; });
  assert.deepEqual(c.bilan(), { pretes: 0, enCours: 0, echecs: [] });
  const enCours = c.obtenir('y');
  assert.equal(c.bilan().enCours, 1, 'téléchargement en cours');
  await enCours;
  await assert.rejects(c.obtenir('x'));
  await assert.rejects(c.obtenir('x'));
  assert.equal(c.echoue('x'), true);
  assert.equal(c.echoue('y'), false);
  assert.deepEqual(c.bilan(), { pretes: 1, enCours: 0, echecs: [{ action: 'x', message: 'prise x : 404', essais: 2 }] });
  await c.obtenir('x'); // le réseau revient
  assert.equal(c.echoue('x'), false);
  assert.deepEqual(c.bilan(), { pretes: 2, enCours: 0, echecs: [] });
  c.vider();
  assert.deepEqual(c.bilan(), { pretes: 0, enCours: 0, echecs: [] });
});

test('le diagnostic des prises est branché : calcul de secours compté, scène du Tapis Libre qui le rend à la page', () => {
  const lire = (f: string) => readFileSync(new URL(`../src/monde/${f}`, import.meta.url), 'utf8');
  const l = lire('lutteurs3d.ts'), s = lire('scene-tapis-libre.ts');
  assert.match(l, /prises\.echoue\(action\)\) secours\.apresEchec\+\+; else secours\.attente\+\+/);
  assert.match(l, /export const mesuresPrises/);
  assert.match(s, /mesures\?: \(\) => MesuresScene/);
  assert.match(s, /mesures: \(\) => \(\{\s*\.\.\.mesuresPrises\(\)/);
});
