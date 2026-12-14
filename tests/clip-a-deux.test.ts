// Combats 3D, lot 0, étape 2 : le lecteur de clips à deux (src/moteur/clip-a-deux.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { poseAction } from '../src/moteur/action-monde';
import { boudins } from '../src/moteur/corps-solides';
import { VERSIONS, clipExiste, dureeClip, imageClip, main, piedsAuSol, poidsMain, pointPiece, poseClip, poserMain, recalage } from '../src/moteur/clip-a-deux';

const C = REGLES.combat3d.clips, DJ = 'double-jambe', B = C.actions[DJ].branche;
const ecartMax = (a: object, b: object): number => {
  const va = JSON.stringify(a).match(/-?\d+(\.\d+)?(e-?\d+)?/g)!.map(Number), vb = JSON.stringify(b).match(/-?\d+(\.\d+)?(e-?\d+)?/g)!.map(Number);
  return Math.max(...va.map((x, i) => Math.abs(x - (vb[i] ?? 0))));
};

test('la double jambe est un clip à deux, en 3 versions de durée raisonnable', () => {
  assert.ok(clipExiste(DJ));
  assert.equal(clipExiste('inconnue'), false);
  for (const v of VERSIONS) { const d = dureeClip(DJ, v); assert.ok(d > B && d < 3, `${v} : ${d} s`); }
});

test('version réussie = les poses de l’action du monde ; les autres la suivent jusqu’à la branche', () => {
  for (const t of [0, 0.3, 0.6, 1.2]) assert.deepEqual(poseClip(DJ, 'reussie', t), poseAction(DJ, t));
  for (const v of ['bloquee', 'contree'] as const) {
    assert.deepEqual(poseClip(DJ, v, B * 0.9), poseAction(DJ, B * 0.9), v);
    assert.ok(ecartMax(poseClip(DJ, v, B + 0.002)!, poseClip(DJ, v, B)!) < 0.02, `${v} : saut à la branche`);
    assert.ok(ecartMax(poseClip(DJ, v, 1.3)!, poseClip(DJ, 'reussie', 1.3)!) > 0.2, `${v} : pareille que la réussie après la branche`);
  }
});

test('aucun saut d’une image à l’autre (30 images par seconde), dans chaque version', () => {
  for (const v of VERSIONS) {
    const fin = dureeClip(DJ, v);
    let avant = imageClip(DJ, v, 0)!;
    for (let t = 1 / 30; t <= fin; t += 1 / 30) {
      const ici = imageClip(DJ, v, t)!;
      assert.ok(Math.abs(ici.ecart - avant.ecart) < 0.15, `${v} à ${t.toFixed(2)} s : l’écart saute`);
      assert.ok(Math.abs(ici.attaquant.penche - avant.attaquant.penche) < 0.4, `${v} à ${t.toFixed(2)} s : l’attaquant bascule d’un coup`);
      avant = ici;
    }
  }
});

test('le recalage : part de la place réelle et rejoint celle du clip en recalS secondes', () => {
  assert.deepEqual(recalage(2, 1.25, 0.4, 0), { ecart: 2, cap: 0.4 });
  const fin = recalage(2, 1.25, 0.4, C.recalS);
  assert.ok(Math.abs(fin.ecart - 1.25) < 1e-9 && Math.abs(fin.cap) < 1e-9);
  const mi = recalage(2, 1.25, 0.4, C.recalS / 2);
  assert.ok(mi.ecart < 2 && mi.ecart > 1.25);
});

test('IK : la main de l’attaquant se pose sur la cuisse de l’autre à l’impact', () => {
  const pose = poseClip(DJ, 'reussie', 0.66)!, cible = pointPiece(pose, 'defenseur', 'cuisseDroit', 0.75)!;
  const avant = Math.hypot(...main(pose, 'attaquant', 'Gauche').map((x, i) => x - cible[i]));
  const p = poserMain(pose, 'attaquant', 'Gauche', cible);
  const apres = Math.hypot(...main(pose, 'attaquant', 'Gauche', p).map((x, i) => x - cible[i]));
  assert.ok(apres < avant, `${apres} ≥ ${avant}`);
  const R = REGLES.monde.action.solide.rayons; // la main touche la cuisse : à moins de son épaisseur + celle de l'avant-bras de l'axe
  assert.ok(apres < R.cuisse + R.avantBras, `la main reste à ${apres.toFixed(3)} taille de la cuisse`);
  for (const n of Object.keys(p.pieces)) if (n.includes('Droit') || !n.includes('ras')) assert.equal(p.pieces[n], pose.attaquant.pieces[n], `${n} a bougé`);
});

test('IK : une cible hors de portée ne casse rien (bras dans ses bornes)', () => {
  const pose = poseClip(DJ, 'reussie', 0)!, p = poserMain(pose, 'attaquant', 'Gauche', [0, 5, 10]);
  const [a, b] = C.ik.bornes.bras;
  assert.ok(p.pieces.brasGauche >= a && p.pieces.brasGauche <= b);
});

test('les mains se posent et se lèvent en douceur', () => {
  const m = { de: 1, a: 2, fondu: 0.2 };
  assert.equal(poidsMain(m, 0.9), 0);
  assert.equal(poidsMain(m, 1.5), 1);
  assert.ok(poidsMain(m, 1.05) > 0 && poidsMain(m, 1.05) < 1);
  assert.equal(poidsMain(m, 2.1), 0);
});

test('debout, le pied le plus bas touche le tapis', () => {
  const garde = poseAction(DJ, 0.45)!.defenseur, p = piedsAuSol({ ...garde, haut: 0.3 });
  const bas = Math.min(...boudins(p, 0, 0).filter((b) => b.nom.startsWith('pied')).flatMap((b) => [b.a[1] - b.r, b.b[1] - b.r]));
  assert.ok(Math.abs(bas) < 1e-9, `pied à ${bas}`);
  const couche = { ...garde, penche: 1.5708, haut: 0.5 };
  assert.deepEqual(piedsAuSol(couche), couche, 'couché en l’air (porté) : on ne touche à rien');
  const enfonce = piedsAuSol({ ...garde, penche: 1.35, haut: -0.42 });
  const plusBas = Math.min(...boudins(enfonce, 0, 0).flatMap((b) => [b.a[1] - b.r, b.b[1] - b.r]));
  assert.ok(Math.abs(plusBas) < 1e-9, `couché, jamais sous le tapis (${plusBas})`);
});

test('image complète : la version contrée finit avec l’attaquant à plat, la bloquée avec les deux debout', () => {
  const c = imageClip(DJ, 'contree', dureeClip(DJ, 'contree'))!, b = imageClip(DJ, 'bloquee', dureeClip(DJ, 'bloquee'))!;
  assert.ok(c.attaquant.penche > 1.4, 'contrée : l’attaquant est à plat ventre');
  assert.ok(b.attaquant.penche < 0.8 && b.defenseur.penche < 0.8, 'bloquée : les deux sont revenus en garde');
  assert.ok(b.ecart > 1, 'bloquée : ils se sont séparés');
});
