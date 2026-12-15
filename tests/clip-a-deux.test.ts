// Combats 3D, lot 0, étape 2 : le lecteur de clips à deux (src/moteur/clip-a-deux.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { poseAction } from '../src/moteur/action-monde';
import { boudins, enfoncement } from '../src/moteur/corps-solides';
import { VERSIONS, versionDuDuel, clipExiste, dureeClip, imageClip, main, piedsAuSol, poidsMain, pointPiece, poseClip, poserMain, recalage } from '../src/moteur/clip-a-deux';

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

test('debout, l’appui le plus bas touche le tapis ; couché, il repose dessus', () => {
  const garde = poseAction(DJ, 0.45)!.defenseur, p = piedsAuSol({ ...garde, haut: 0.3 });
  const bas = Math.min(...boudins(p, 0, 0).filter((b) => b.nom.startsWith('pied')).flatMap((b) => [b.a[1] - b.r, b.b[1] - b.r]));
  assert.ok(Math.abs(bas) < 1e-9, `pied à ${bas}`);
  // Couché : il repose sur le tapis, qu'il soit tombé d'en haut ou enfoncé (porté : ce sont les corps solides qui le soulèvent).
  for (const haut of [0.5, -0.42]) {
    const couche = piedsAuSol({ ...garde, penche: 1.35, haut });
    const plusBas = Math.min(...boudins(couche, 0, 0).flatMap((b) => [b.a[1] - b.r, b.b[1] - b.r]));
    assert.ok(Math.abs(plusBas) < 1e-9, `couché (haut ${haut}) : il repose sur le tapis (${plusBas})`);
  }
  // À genoux : le genou touche le tapis (pas le pied).
  const genoux = piedsAuSol({ haut: 0, penche: 0, pieces: { jambeGauche: 0.35, tibiaGauche: 1.95, piedGauche: -1.4, jambeDroite: 0.35, tibiaDroit: 1.95, piedDroit: -1.4 } });
  const tibia = boudins(genoux, 0, 0).find((b) => b.nom === 'tibiaGauche')!;
  assert.ok(Math.abs(tibia.a[1] - tibia.r) < 1e-9, 'à genoux, le genou au sol');
});

test('image complète : la version contrée finit avec l’attaquant à plat, la bloquée avec les deux debout', () => {
  const c = imageClip(DJ, 'contree', dureeClip(DJ, 'contree'))!, b = imageClip(DJ, 'bloquee', dureeClip(DJ, 'bloquee'))!;
  assert.ok(c.attaquant.penche > 1.4, 'contrée : l’attaquant est à plat ventre');
  assert.ok(b.attaquant.penche < 0.8 && b.defenseur.penche < 0.8, 'bloquée : les deux sont revenus en garde');
  assert.ok(b.ecart > 1, 'bloquée : ils se sont séparés');
});

test('contrée (Corentin, 14/12) : l’attaquant à plat ventre sur le tapis, le contreur à genoux à côté, les mains sur son dos', () => {
  const f = imageClip(DJ, 'contree', dureeClip(DJ, 'contree'), 1.25)!;
  const A = boudins(f.attaquant, 0, 0), D = boudins(f.defenseur, f.ecart, Math.PI);
  const bas = (bs: typeof A) => Math.min(...bs.map((b) => Math.min(b.a[1], b.b[1]) - b.r));
  assert.ok(Math.abs(bas(A)) < 1e-6, 'l’attaquant repose sur le tapis');
  const genoux = D.filter((b) => b.nom.startsWith('tibia')).map((b) => b.a[1] - b.r);
  assert.ok(genoux.every((g) => Math.abs(g) < 0.01), `le contreur a les genoux au sol (${genoux})`);
  assert.ok(Math.abs(f.defenseur.cote ?? 0) > 0.25, 'il est à côté de lui, pas dessus');
  // Ses deux mains touchent le dos (le haut du buste ou du bassin de l'attaquant, à moins de 6 cm de la surface).
  for (const cote of ['Gauche', 'Droit'] as const) {
    const m = main(f, 'defenseur', cote), dos = A.filter((b) => b.nom === 'buste' || b.nom === 'bassin');
    const d = Math.max(...dos.map((b) => enfoncement({ nom: 'main', a: m, b: m, r: 0 }, b).de));
    assert.ok(d > -0.035, `main ${cote} sur son dos (${d.toFixed(3)})`);
    assert.ok(m[1] > 0.1, `main ${cote} au-dessus de lui, pas sous lui`);
  }
});

test('bloquée (Corentin, 14/12) : le plongeon s’arrête, le défenseur ne se fait pas prendre les jambes et revient en garde', () => {
  const fin = imageClip(DJ, 'bloquee', dureeClip(DJ, 'bloquee'), 1.25)!;
  assert.ok(fin.attaquant.penche < 0.6 && fin.defenseur.penche < 0.6 && fin.ecart > 1.1, 'les deux en garde, face à face');
  // Après la branche, l'attaquant n'avance plus : l'écart ne descend jamais sous celui de la branche.
  const b = imageClip(DJ, 'bloquee', REGLES.combat3d.clips.actions[DJ].branche, 1.25)!.ecart;
  for (let t = 0.7; t <= dureeClip(DJ, 'bloquee'); t += 0.05) assert.ok(imageClip(DJ, 'bloquee', t, 1.25)!.ecart >= b - 0.02, `à ${t.toFixed(2)} s il avance encore`);
});

test('corps solides : à aucun instant les deux corps ne se traversent (les jambes peuvent s’emmêler), et personne ne flotte', () => {
  const jambe = (n: string) => /^(cuisse|tibia|pied)/.test(n), dur = (n: string) => !n.includes('ras');
  for (const v of VERSIONS) for (let t = 0; t <= dureeClip(DJ, v) + 1e-9; t += 0.05) {
    const p = imageClip(DJ, v, t, 1.25)!, A = boudins(p.attaquant, 0, 0), D = boudins(p.defenseur, p.ecart, Math.PI);
    for (const x of A) for (const y of D) {
      if (!dur(x.nom) || !dur(y.nom) || (jambe(x.nom) && jambe(y.nom))) continue;
      assert.ok(enfoncement(x, y).de < REGLES.monde.action.solide.tolerance + 0.002, `${v} à ${t.toFixed(2)} s : ${x.nom} dans ${y.nom}`);
    }
    // Personne ne flotte : chacun touche le tapis (à moins de 10 cm), ou repose sur l'autre (à moins de 3 cm de lui).
    const touche = (X: typeof A, Y: typeof A) => Math.max(...X.flatMap((x) => Y.map((y) => enfoncement(x, y).de))) > -0.03;
    for (const [B, autre] of [[A, D], [D, A]]) {
      const sol = Math.min(...B.map((b) => Math.min(b.a[1], b.b[1]) - b.r)) < 0.1;
      assert.ok(sol || touche(B, autre), `${v} à ${t.toFixed(2)} s : quelqu’un flotte`);
    }
  }
});

test('la version jouée selon l’issue du duel (Corentin, 14/12) : défense = écrasée, même famille sans point = bloquée', () => {
  assert.equal(versionDuDuel('attaque'), 'reussie');
  assert.equal(versionDuDuel('defense'), 'ecrasee');
  assert.equal(versionDuDuel('contre'), 'contree');
  assert.equal(versionDuDuel('memeFamille'), 'bloquee');
  assert.equal(versionDuDuel('rien'), null, 'deux défenses : rien ne se joue');
  for (const i of ['attaque', 'defense', 'contre', 'memeFamille'] as const) assert.ok(VERSIONS.includes(versionDuDuel(i)!), i);
});
