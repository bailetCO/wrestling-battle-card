// Combats 3D : le lecteur de clips à deux (src/moteur/clip-a-deux.ts), poses relevées sur les vidéos (lot 1).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { ACTIONS } from '../src/moteur/clips-releves';
import { boudins as boudinsDe, enfoncement } from '../src/moteur/corps-solides';
import { VERSIONS, versionDuDuel, versionsDe, clesVideo, clipExiste, courbe, dureeClip, estSolo, imageClip, main, poidsMain, pointPiece, poseClip, poserMain, recalage, type Version } from '../src/moteur/clip-a-deux';

const C = REGLES.combat3d.clips, G = C.gabarit, DJ = 'double-jambe', SJ = 'simple-jambe', PRISES = Object.keys(ACTIONS);
const boudins = (p: Parameters<typeof boudinsDe>[0], z: number, face: number) => boudinsDe(p, z, face, G);
const bas = (bs: ReturnType<typeof boudins>) => Math.min(...bs.map((b) => Math.min(b.a[1], b.b[1]) - b.r));
const ecartMax = (a: object, b: object): number => {
  const va = JSON.stringify(a).match(/-?\d+(\.\d+)?(e-?\d+)?/g)!.map(Number), vb = JSON.stringify(b).match(/-?\d+(\.\d+)?(e-?\d+)?/g)!.map(Number);
  return Math.max(...va.map((x, i) => Math.abs(x - (vb[i] ?? 0))));
};

test('chaque prise relevée est un clip à deux, en 4 versions de durée raisonnable', () => {
  assert.ok(clipExiste(DJ) && clipExiste(SJ));
  assert.equal(clipExiste('inconnue'), false);
  for (const p of PRISES) for (const v of versionsDe(p)) { const d = dureeClip(p, v); assert.ok(d > ACTIONS[p].branche && d < (p === 'laamb-danse' ? 15 : 7.5), `${p}, ${v} : ${d} s`); }
});

test('les quatre versions suivent la réussie jusqu’à la branche, sans saut, puis chacune la sienne', () => {
  for (const p of PRISES) for (const v of versionsDe(p).filter((x) => x !== 'reussie')) {
    const B = ACTIONS[p].branche;
    assert.deepEqual(clesVideo(p, v).filter((c) => c.t <= B), clesVideo(p, 'reussie').filter((c) => c.t <= B), `${p}, ${v}`);
    assert.ok(ecartMax(poseClip(p, v, B + 0.002)!, poseClip(p, v, B)!) < 0.03, `${p}, ${v} : saut à la branche`);
    assert.ok(ecartMax(poseClip(p, v, B + 0.9)!, poseClip(p, 'reussie', B + 0.9)!) > 0.2, `${p}, ${v} : pareille que la réussie après la branche`);
  }
});

test('la courbe passe par chaque pose, ne la dépasse jamais et ne s’arrête pas en route', () => {
  const ts = [0, 1, 2, 4], vs = [0, 1, 3, 3];
  ts.forEach((t, i) => assert.ok(Math.abs(courbe(ts, vs, t) - vs[i]) < 1e-9));
  for (let t = 0, avant = -1e-9; t <= 4; t += 0.05) { const v = courbe(ts, vs, t); assert.ok(v >= avant - 1e-9 && v <= 3 + 1e-9, `à ${t}`); avant = v; }
  assert.ok(courbe(ts, vs, 1.05) - courbe(ts, vs, 0.95) > 0.05, 'elle ne s’arrête pas sur la pose du milieu');
  assert.equal(courbe(ts, vs, 9), 3);
});

test('aucun saut d’une image à l’autre (30 images par seconde), dans chaque version', () => {
  for (const prise of PRISES) if (!estSolo(prise)) for (const v of versionsDe(prise)) {
    const fin = dureeClip(prise, v);
    // Les vrais endroits du corps (bassin, tête, mains) : pendant une roulade, la place des pieds change vite sans que rien ne saute.
    const lieux = (p: NonNullable<ReturnType<typeof imageClip>>) => [...boudinsDe(p.attaquant, 1 + p.recul - p.ecart, 0, G), ...boudinsDe(p.defenseur, 1 + p.recul, Math.PI, G)].filter((x) => /^(bassin|tete|avantBras)/.test(x.nom));
    let avant = imageClip(prise, v, 0)!, places = lieux(avant);
    for (let t = 1 / 30; t <= fin; t += 1 / 30) {
      const ici = imageClip(prise, v, t)!, la = lieux(ici);
      la.forEach((x, i) => { const d = Math.hypot(...x.b.map((c, k) => c - places[i].b[k])); assert.ok(d < (x.nom.startsWith('avantBras') ? 0.2 : 0.15), `${prise}, ${v} à ${t.toFixed(2)} s : ${x.nom} saute de ${d.toFixed(2)}`); });
      places = la;
      assert.ok(Math.abs(ici.attaquant.penche - avant.attaquant.penche) < 0.4, `${prise}, ${v} à ${t.toFixed(2)} s : l’attaquant bascule d’un coup`);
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
  const pose = poseClip(DJ, 'reussie', 1.42)!, cible = pointPiece(pose, 'defenseur', 'cuisseDroit', 0.45)!;
  const avant = Math.hypot(...main(pose, 'attaquant', 'Gauche').map((x, i) => x - cible[i]));
  const p = poserMain(pose, 'attaquant', 'Gauche', cible);
  const apres = Math.hypot(...main(pose, 'attaquant', 'Gauche', p).map((x, i) => x - cible[i]));
  assert.ok(apres < avant, `${apres} ≥ ${avant}`);
  const R = G.rayons; // la main touche la cuisse : à moins de son épaisseur + celle de l'avant-bras de l'axe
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

test('personne n’est posé au-dessus ni au-dessous du tapis : le point le plus bas le touche, sauf quand il est porté', () => {
  for (const prise of PRISES) for (const v of versionsDe(prise)) for (let t = 0; t <= dureeClip(prise, v); t += 0.1) {
    const p = poseClip(prise, v, t, 1.25)!;
    for (const q of [p.attaquant, p.defenseur]) assert.ok(bas(boudins(q, 0, 0).filter((b) => !b.nom.includes('ras'))) > -1e-6, `${prise}, ${v} à ${t.toFixed(1)} s : sous le tapis`);
  }
  const garde = poseClip(DJ, 'reussie', 0, 1.25)!;
  for (const q of [garde.attaquant, garde.defenseur]) assert.ok(Math.abs(bas(boudins(q, 0, 0))) < 1e-6, 'en garde, les pieds au tapis');
});

test('réussie (vidéo 7708, 0:09) : il le décolle du tapis, le porte à hauteur d’épaule, puis l’autre finit sur le dos', () => {
  const haut = (t: number) => bas(boudins(imageClip(DJ, 'reussie', t, 1.25)!.defenseur, 0, 0));
  assert.ok(haut(1.4) < 0.02, 'encore au sol à la saisie');
  assert.ok(Math.max(...[2.4, 2.5, 2.6, 2.7, 2.8].map(haut)) > 0.3, 'porté en l’air');
  const fin = imageClip(DJ, 'reussie', dureeClip(DJ, 'reussie'), 1.25)!, D = boudins(fin.defenseur, 0, 0);
  assert.ok(bas(D) < 0.03 && D.find((b) => b.nom === 'buste')!.b[1] < 0.2, 'le dos au tapis');
  // Pendant tout le portage, ses deux mains tiennent les cuisses (ou le bassin) de l'autre.
  for (let t = 1.5; t <= 3.1; t += 0.1) for (const cote of ['Gauche', 'Droit'] as const) {
    const p = imageClip(DJ, 'reussie', t, 1.25)!, m = main(p, 'attaquant', cote);
    const d = Math.max(...boudins(p.defenseur, p.ecart, Math.PI).filter((b) => /cuisse|bassin/.test(b.nom)).map((b) => enfoncement({ nom: 'main', a: m, b: m, r: G.rayons.avantBras }, b).de));
    assert.ok(d > -0.05, `main ${cote} dans le vide à ${t.toFixed(1)} s (${d.toFixed(3)})`);
  }
});

test('écrasée (vidéo 7708, 0:34) : l’attaquant finit à quatre pattes, les mains au tapis, le défenseur dans son dos', () => {
  const f = imageClip(DJ, 'ecrasee', dureeClip(DJ, 'ecrasee'), 1.25)!;
  assert.ok(f.attaquant.penche > 1.3, 'à quatre pattes');
  for (const cote of ['Gauche', 'Droit'] as const) assert.ok(main(f, 'attaquant', cote)[1] < 0.06, `main ${cote} au tapis`);
  assert.ok(Math.abs(f.defenseur.tourne ?? 0) > 2, 'le défenseur est passé derrière, tourné dans le même sens que lui');
});

test('contrée (vidéo 7708, 0:58) : le défenseur le fait passer par-dessus lui, et finit dessus, l’attaquant sur le dos', () => {
  const f = imageClip(DJ, 'contree', dureeClip(DJ, 'contree'), 1.25)!, A = boudins(f.attaquant, 0, 0), D = boudins(f.defenseur, f.ecart, Math.PI);
  const h = (bs: typeof A) => bs.find((b) => b.nom === 'buste')!.b[1];
  assert.ok(Math.abs(bas(A)) < 0.03, 'l’attaquant repose sur le tapis');
  assert.ok(h(D) > h(A) + 0.1, 'le défenseur est au-dessus');
  assert.ok(Math.abs(f.attaquant.roule ?? 0) > 3, 'l’attaquant a roulé sur le dos');
});

test('bloquée (vidéo 7708, 0:23) : il s’étale pour l’arrêter, puis les deux se relèvent en garde, séparés', () => {
  const fin = imageClip(DJ, 'bloquee', dureeClip(DJ, 'bloquee'), 1.25)!;
  assert.ok(fin.attaquant.penche < 0.6 && fin.defenseur.penche < 0.6 && fin.ecart > 1.1, 'les deux en garde, face à face');
  for (let t = 0; t <= dureeClip(DJ, 'bloquee'); t += 0.1) assert.ok(boudins(imageClip(DJ, 'bloquee', t, 1.25)!.defenseur, 0, 0).find((b) => b.nom === 'buste')!.a[1] > 0.2, `à ${t.toFixed(1)} s : le défenseur tombe`);
});

// ---------- La simple jambe (vidéos 7709 et 1112) ----------

/** De combien la main touche une pièce de l'autre (négatif : elle est à cette distance, en tailles). */
const touche = (prise: string, v: Version, t: number, qui: 'attaquant' | 'defenseur', cote: 'Gauche' | 'Droit', pieces: RegExp): number => {
  const p = imageClip(prise, v, t, 1.25)!, m = main(p, qui, cote), autre = qui === 'attaquant' ? boudins(p.defenseur, p.ecart, Math.PI) : boudins(p.attaquant, 0, 0);
  return Math.max(...autre.filter((b) => pieces.test(b.nom)).map((b) => enfoncement({ nom: 'main', a: m, b: m, r: G.rayons.avantBras }, b).de));
};

test('simple jambe réussie (0:04) : il tient la jambe droite jusqu’à la chute, l’autre finit sur le dos, lui debout', () => {
  // Une main peut glisser de la cuisse à la cheville (vers 2,8 s), jamais les deux à la fois.
  for (let t = 1.6; t <= 5.1; t += 0.1) { const d = Math.max(...(['Gauche', 'Droit'] as const).map((c) => touche(SJ, 'reussie', t, 'attaquant', c, /(cuisse|tibia)Droit/))); assert.ok(d > -0.06, `jambe lâchée à ${t.toFixed(1)} s (${d.toFixed(3)})`); }
  const pied = (t: number) => boudins(imageClip(SJ, 'reussie', t, 1.25)!.defenseur, 0, 0).find((b) => b.nom === 'piedDroit')!.a[1];
  for (const t of [2.65, 3, 3.5, 4.1]) assert.ok(pied(t) > 0.12, `le pied tenu est au tapis à ${t} s`);
  const f = imageClip(SJ, 'reussie', dureeClip(SJ, 'reussie'), 1.25)!, D = boudins(f.defenseur, 0, 0), A = boudins(f.attaquant, 0, 0);
  assert.ok(D.find((b) => b.nom === 'buste')!.b[1] < 0.2 && bas(D) < 0.03, 'le dos au tapis');
  assert.ok(A.find((b) => b.nom === 'bassin')!.a[1] > 0.45, 'l’attaquant est debout');
});

test('simple jambe écrasée (0:33) : l’attaquant finit à quatre pattes, le défenseur derrière lui, côté caméra', () => {
  const f = imageClip(SJ, 'ecrasee', dureeClip(SJ, 'ecrasee'), 1.25)!, A = boudins(f.attaquant, 0, 0), D = boudins(f.defenseur, f.ecart, Math.PI), m = (bs: typeof A) => bs.find((b) => b.nom === 'bassin')!.a;
  assert.ok(f.attaquant.penche > 1.3 && f.defenseur.penche < 0.6, 'l’un couché vers l’avant, l’autre redressé');
  for (const cote of ['Gauche', 'Droit'] as const) assert.ok(main(f, 'attaquant', cote)[1] < 0.06, `main ${cote} au tapis`);
  assert.ok(m(D)[2] < m(A)[2] - 0.1 && m(D)[0] > m(A)[0], 'derrière lui, et devant pour la caméra');
});

test('simple jambe contrée (1:16) : la roue passe par les mains, puis il projette et finit au-dessus', () => {
  const tete = (t: number) => { const D = boudins(imageClip(SJ, 'contree', t, 1.25)!.defenseur, 0, 0); return D.find((b) => b.nom === 'bassin')!.a[1] - D.find((b) => b.nom === 'tete')!.b[1]; };
  assert.ok(Math.max(tete(3.6), tete(3.7), tete(3.8)) > 0.2, 'la tête en bas');
  for (const t of [3.6, 3.7, 3.8]) assert.ok(Math.min(...(['Gauche', 'Droit'] as const).map((c) => main(imageClip(SJ, 'contree', t, 1.25)!, 'defenseur', c)[1])) < 0.07, `les mains portent à ${t} s`);
  for (let t = 2.4; t <= 3.3; t += 0.1) assert.ok(touche(SJ, 'contree', t, 'attaquant', 'Droit', /(cuisse|tibia|pied)Droit/) > -0.06, `cheville lâchée à ${t.toFixed(1)} s`);
  const f = imageClip(SJ, 'contree', dureeClip(SJ, 'contree'), 1.25)!, h = (bs: ReturnType<typeof boudins>) => bs.find((b) => b.nom === 'buste')!.b[1];
  assert.ok(h(boudins(f.attaquant, 0, 0)) < 0.2 && h(boudins(f.defenseur, 0, 0)) > h(boudins(f.attaquant, 0, 0)) + 0.1, 'l’attaquant sur le dos, le défenseur au-dessus');
});

test('simple jambe bloquée (0:19) : les deux se relèvent en garde, séparés', () => {
  const f = imageClip(SJ, 'bloquee', dureeClip(SJ, 'bloquee'), 1.25)!;
  assert.ok(f.attaquant.penche < 0.6 && f.defenseur.penche < 0.6 && f.ecart > 1.1);
});

test('corps solides : à aucun instant les deux corps ne se traversent (les jambes peuvent s’emmêler), et personne ne flotte', () => {
  const jambe = (n: string) => /^(cuisse|tibia|pied)/.test(n), dur = (n: string) => !n.includes('ras');
  for (const prise of PRISES) if (!estSolo(prise)) for (const v of versionsDe(prise)) for (let t = 0; t <= dureeClip(prise, v) + 1e-9; t += 0.05) {
    const p = imageClip(prise, v, t, 1.25)!, A = boudins(p.attaquant, 0, 0), D = boudins(p.defenseur, p.ecart, Math.PI);
    for (const x of A) for (const y of D) {
      if (!dur(x.nom) || !dur(y.nom) || (jambe(x.nom) && jambe(y.nom))) continue;
      assert.ok(enfoncement(x, y).de < REGLES.monde.action.solide.tolerance + 0.002, `${prise}, ${v} à ${t.toFixed(2)} s : ${x.nom} dans ${y.nom}`);
    }
    // Personne ne flotte : chacun touche le tapis (à moins de 10 cm), ou repose sur l'autre, ou est tenu par lui (à moins de 6 cm de lui).
    const touche = (X: typeof A, Y: typeof A) => Math.max(...X.flatMap((x) => Y.map((y) => enfoncement(x, y).de))) > -0.05;
    for (const [B, autre] of [[A, D], [D, A]]) {
      const sol = Math.min(...B.map((b) => Math.min(b.a[1], b.b[1]) - b.r)) < 0.1;
      assert.ok(sol || touche(B, autre), `${prise}, ${v} à ${t.toFixed(2)} s : quelqu’un flotte`);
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
