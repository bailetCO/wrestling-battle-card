// Les corps solides : pendant une action, les deux lutteurs ne se traversent plus (src/moteur/corps-solides.ts).
import test from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { avanceesAction, departReleve, dureeAction, poseAction, type PosePantin } from '../src/moteur/action-monde';
import { actionSolide, boudins, enfoncement, pireEnfoncement, releveSolide, rendreSolide, seCroisent, type Boudin, type MemoireSolide } from '../src/moteur/corps-solides';
import { instantReleve, planReleve, positionsA, type EtapeReleve, type PoseReleve } from '../src/moteur/releve';
import { POSES_RELEVE } from '../src/monde/poses-releve';

const S = REGLES.monde.action.solide;
const DEBOUT: PosePantin = { haut: 0, penche: 0, pieces: {} };
const dur = (nom: string) => !nom.includes('ras');
/** Le pire enfoncement qui compte : les jambes ont le droit de se croiser. */
const choc = (xs: Boudin[], ys: Boudin[]) => { let pire: ReturnType<typeof pireEnfoncement> = null; for (const x of xs) for (const y of ys) { if (seCroisent(x.nom, y.nom)) continue; const e = pireEnfoncement([x], [y]); if (e && (!pire || e.de > pire.de)) pire = e; } return pire; };
const tronc = (p: PosePantin, z: number, face: number) => boudins(p, z, face).filter((b) => dur(b.nom));

test('Corps solides : un lutteur debout mesure une taille, pieds au sol, et a ses 14 boudins (la main avec l’avant-bras, la ligne des épaules en plus)', () => {
  const b = boudins(DEBOUT, 0, 0);
  assert.equal(b.length, 14);
  const haut = Math.max(...b.map((x) => Math.max(x.a[1], x.b[1]) + x.r)), bas = Math.min(...b.map((x) => Math.min(x.a[1], x.b[1]) - x.r));
  assert.ok(Math.abs(haut - 1) < 0.04, `sommet à ${haut}`);
  assert.ok(Math.abs(bas) < 0.03, `pieds à ${bas}`);
});

test('Corps solides : chaque pièce d’une pose fait bouger son boudin (les noms des poses sont bien lus)', () => {
  const repos = boudins(DEBOUT, 0, 0), lien: Record<string, string> = { tete: 'tete', buste: 'buste', brasGauche: 'brasGauche', brasDroit: 'brasDroit', avantBrasGauche: 'avantBrasGauche', avantBrasDroit: 'avantBrasDroit',
    jambeGauche: 'cuisseGauche', jambeDroite: 'cuisseDroit', tibiaGauche: 'tibiaGauche', tibiaDroit: 'tibiaDroit', piedGauche: 'piedGauche', piedDroit: 'piedDroit' };
  for (const [piece, boudin] of Object.entries(lien)) {
    const b = boudins({ haut: 0, penche: 0, pieces: { [piece]: 0.8 } }, 0, 0).find((x) => x.nom === boudin)!, r = repos.find((x) => x.nom === boudin)!;
    assert.ok(Math.hypot(b.b[1] - r.b[1], b.b[2] - r.b[2]) > 0.01, `${piece} ne fait pas bouger ${boudin}`);
  }
  // Une jambe levée vers l'avant : son genou part devant (+z).
  const leve = boudins({ haut: 0, penche: 0, pieces: { jambeDroite: 1 } }, 0, 0).find((x) => x.nom === 'cuisseDroit')!;
  assert.ok(leve.b[2] > 0.15);
});

test('Corps solides : deux boudins qui se croisent s’enfoncent, deux boudins éloignés non', () => {
  const x = { nom: 'x', a: [0, 0, 0] as [number, number, number], b: [0, 1, 0] as [number, number, number], r: 0.1 };
  assert.ok(Math.abs(enfoncement(x, { nom: 'y', a: [-1, 0.5, 0.15], b: [1, 0.5, 0.15], r: 0.1 }).de - 0.05) < 1e-9);
  assert.ok(enfoncement(x, { nom: 'y', a: [-1, 0.5, 0.5], b: [1, 0.5, 0.5], r: 0.1 }).de < 0);
});

test('Corps solides : deux lutteurs debout l’un dans l’autre sont séparés jusqu’au contact, sans plus', () => {
  const pose = { ecart: 0.02, recul: 0, attaquant: DEBOUT, defenseur: DEBOUT };
  assert.ok(choc(tronc(DEBOUT, 0, 0), tronc(DEBOUT, 0.02, Math.PI)), 'au départ ils se traversent');
  const s = rendreSolide(pose);
  assert.ok(s.recule > 0.05 && s.monte < 0.01, `il recule (${s.recule})`);
  assert.equal(choc(tronc(s.pose.attaquant, -s.recule, 0), tronc(s.pose.defenseur, 0.02, Math.PI)), null);
  // Au contact : un cheveu plus près, et ils se traverseraient de nouveau.
  assert.ok(choc(tronc(s.pose.attaquant, -s.recule + 0.04, 0), tronc(s.pose.defenseur, 0.02, Math.PI)));
});

test('Corps solides : deux lutteurs à bonne distance ne sont pas touchés', () => {
  const pose = { ecart: 0.6, recul: 0, attaquant: DEBOUT, defenseur: DEBOUT }, s = rendreSolide(pose);
  assert.ok(Math.abs(s.recule) < 1e-9 && Math.abs(s.monte) < 1e-9 && Math.abs(s.cote) < 1e-9);
  assert.deepEqual(s.pose.attaquant.pieces, {}); assert.deepEqual(s.pose.defenseur.pieces, {});
});

test('Corps solides : un bras tendu dans le buste de l’autre est dégagé, et se pose dessus', () => {
  const bras: PosePantin = { haut: 0, penche: 0, pieces: { brasGauche: 1.5708, brasDroit: 1.5708 } };
  const pose = { ecart: 0.3, recul: 0, attaquant: bras, defenseur: DEBOUT }, s = rendreSolide(pose);
  const mains = boudins(s.pose.attaquant, -s.recule, 0).filter((b) => b.nom.includes('ras'));
  assert.equal(pireEnfoncement(mains, boudins(s.pose.defenseur, 0.3, Math.PI)), null, 'plus rien ne traverse');
  assert.ok(Math.abs((s.pose.attaquant.pieces.brasGauche ?? 0) - 1.5708) + (s.pose.attaquant.pieces.avantBrasGauche ?? 0) > 0.05, 'le bras a bougé');
});

test('Corps solides : pendant toute la double jambe, les corps ne se traversent jamais et aucun bras ne reste planté', () => {
  assert.ok(actionSolide('double-jambe'));
  let brasPire = 0;
  for (let t = 0; t <= dureeAction('double-jambe'); t += 0.02) {
    const s = rendreSolide(poseAction('double-jambe', t, 1)!);
    const a = boudins(s.pose.attaquant, -s.recule, 0), d = boudins(s.pose.defenseur, s.pose.ecart, Math.PI);
    const e = choc(a.filter((b) => dur(b.nom)), d.filter((b) => dur(b.nom)));
    assert.equal(e, null, `t = ${t.toFixed(2)} : ${e?.x} dans ${e?.y} de ${e?.de.toFixed(3)}`);
    assert.ok(s.recule <= 0.5 && s.monte <= 0.5, `t = ${t.toFixed(2)} : repoussé trop loin (${s.recule}, ${s.monte})`);
    // Les bras autour des jambes de l'autre, c'est la prise elle-même : on ne regarde que les bras contre le reste.
    const sansJambes = (bs: Boudin[]) => bs.filter((b) => !/^(cuisse|tibia|pied)/.test(b.nom));
    for (const [xs, ys] of [[a, d], [d, a]]) brasPire = Math.max(brasPire, pireEnfoncement(xs.filter((b) => b.nom.includes('ras')), sansJambes(ys))?.de ?? 0);
  }
  // Pendant la bascule, le bras coincé entre les deux poitrines sort par l'extérieur (l'épaule s'ouvre sur le côté).
  assert.ok(brasPire <= S.tolerance + 0.01, `un bras traverse encore de ${brasPire.toFixed(3)}`);
});

const IMAGE = 1 / 60, membre = (n: string) => /^(cuisse|tibia|pied)/.test(n);
/** Le pire enfoncement des troncs et des bras entre deux lutteurs (jambes contre jambes, et bras autour des jambes : permis). */
function pires(a: Boudin[], d: Boudin[]): { tronc: number; bras: number } {
  let tronc = 0, bras = 0;
  for (const x of a) for (const y of d) {
    if (seCroisent(x.nom, y.nom)) continue;
    const e = enfoncement(x, y).de;
    if (dur(x.nom) && dur(y.nom)) tronc = Math.max(tronc, e); else if (!membre(x.nom) && !membre(y.nom)) bras = Math.max(bras, e);
  }
  return { tronc, bras };
}

test('Corps solides : à 60 images par seconde, rien ne saute d’une image à l’autre pendant la double jambe (le déplacement et les bras glissent)', () => {
  let mem: MemoireSolide | undefined, avant: { d: number[]; bras: Record<string, number> } | null = null, long = 0, suite = 0;
  for (let t = 0; t <= dureeAction('double-jambe'); t += IMAGE) {
    const s = rendreSolide(poseAction('double-jambe', t, 1)!, mem && { ...mem, dt: IMAGE });
    mem = s.memoire;
    const bras = { ...Object.fromEntries(Object.entries(mem.bras.attaquant).map(([k, v]) => ['a' + k, v])), ...Object.fromEntries(Object.entries(mem.bras.defenseur).map(([k, v]) => ['d' + k, v])) };
    if (avant) {
      for (let k = 0; k < 3; k++) assert.ok(Math.abs(mem.d[k] - avant.d[k]) <= S.vitesse * IMAGE + 1e-9, `t = ${t.toFixed(2)} : le corps saute de ${Math.abs(mem.d[k] - avant.d[k]).toFixed(3)}`);
      for (const n of new Set([...Object.keys(bras), ...Object.keys(avant.bras)])) assert.ok(Math.abs((bras[n] ?? 0) - (avant.bras[n] ?? 0)) <= S.vitesseBras * IMAGE + 1e-9, `t = ${t.toFixed(2)} : ${n} saute`);
    }
    avant = { d: [...mem.d], bras };
    // Le prix de la douceur : un bras ou un corps peut rester enfoncé un instant, jamais longtemps ni profondément.
    const p = pires(boudins(s.pose.attaquant, -s.recule, 0), boudins(s.pose.defenseur, s.pose.ecart, Math.PI));
    assert.ok(p.tronc <= 0.04 && p.bras <= 0.09, `t = ${t.toFixed(2)} : enfoncé de ${p.tronc.toFixed(3)} (corps), ${p.bras.toFixed(3)} (bras)`);
    suite = p.bras > 0.035 ? suite + 1 : 0; long = Math.max(long, suite);
  }
  assert.ok(long <= 6, `un bras reste enfoncé ${long} images de suite`);
});

/** Le relevé après la double jambe, comme la scène le joue (src/monde/scene.ts), en tailles : le joueur part de l'origine vers +z. */
function releveDoubleJambe(ecartDepart = 0.5) {
  const duree = dureeAction('double-jambe'), brute = poseAction('double-jambe', duree, ecartDepart)!, s = rendreSolide(brute), av = avanceesAction(s.pose, ecartDepart);
  const pos = positionsA('double-jambe', duree), dA = POSES_RELEVE[pos.attaquant].avance ?? 0, dD = POSES_RELEVE[pos.defenseur].avance ?? 0;
  const face = s.pose.attaquant.tourne ?? 0, jx = s.pose.attaquant.cote ?? 0, jz = av.attaquant - s.recule, pz = ecartDepart - av.defenseur;
  const A = { depart: departReleve({ ...brute.attaquant, cote: s.pose.attaquant.cote }) as PoseReleve, x: jx - Math.sin(face) * dA, z: jz - Math.cos(face) * dA };
  const D = { depart: departReleve(brute.defenseur) as PoseReleve, x: 0, z: pz + dD };
  const plan = planReleve(pos, { attaquant: 0, defenseur: Math.abs(D.z - ecartDepart) });
  const instant = (etapes: EtapeReleve[], qui: typeof A, f: number, place: { x: number; z: number }, t: number) => {
    const i = instantReleve(etapes, t, qui.depart, POSES_RELEVE), vers = f + (i.demiTour ? Math.PI : 0), d = (i.pose.avance ?? 0) * (1 - i.retour);
    return { pose: i.pose, x: qui.x + (place.x - qui.x) * i.retour + Math.sin(vers) * d, z: qui.z + (place.z - qui.z) * i.retour + Math.cos(vers) * d, face: i.demiTour ? vers + Math.PI * i.retour : vers };
  };
  return { plan, depart: { ...s.memoire, d: [0, s.monte, 0] as [number, number, number] }, a: (t: number) => instant(plan.attaquant, A, face, A, t), d: (t: number) => instant(plan.defenseur, D, Math.PI, { x: 0, z: ecartDepart }, t) };
}
type Corps = ReturnType<ReturnType<typeof releveDoubleJambe>['a']>;
const boudinsDe = (c: Corps, pieces = c.pose.pieces, d = [0, 0, 0]) => boudins({ ...c.pose, haut: c.pose.haut + d[1], pieces }, { x: c.x + d[0], z: c.z + d[2], face: c.face, roule: c.pose.roule });

test('Relevé solide : après la double jambe, celui qui s’assoit ne traverse plus celui qui est en travers de lui (Corentin, 11/12/2026)', () => {
  const r = releveDoubleJambe();
  let sans = 0, pousse = 0;
  for (let t = 0; t <= r.plan.fin + 0.2; t += 0.02) {
    const a = r.a(t), d = r.d(t), s = releveSolide(a, d);
    sans = Math.max(sans, pires(boudinsDe(a), boudinsDe(d)).tronc);
    const p = pires(boudinsDe(a, s.attaquant, s.d), boudinsDe(d, s.defenseur));
    assert.ok(p.tronc <= S.tolerance + 1e-3, `t = ${t.toFixed(2)} : les corps se traversent de ${p.tronc.toFixed(3)}`);
    assert.ok(p.bras <= S.tolerance + 0.03, `t = ${t.toFixed(2)} : un bras traverse de ${p.bras.toFixed(3)}`);
    assert.ok(s.d[1] >= 0, 'jamais enfoncé dans le sol');
    assert.ok(Math.hypot(...s.d) <= 0.3, `t = ${t.toFixed(2)} : poussé trop loin (${Math.hypot(...s.d).toFixed(2)})`);
    pousse = Math.max(pousse, Math.hypot(...s.d));
  }
  assert.ok(sans > 0.08, `sans corps solides ils se traversaient (${sans.toFixed(3)}) : le test regarde bien le bon moment`);
  assert.ok(pousse > 0.05, 'l’attaquant est bien soulevé ou poussé par l’autre');
  // Une fois séparés (les deux debout), plus rien n'est changé.
  const fin = releveSolide(r.a(r.plan.fin + 1), r.d(r.plan.fin + 1));
  assert.deepEqual(fin.d, [0, 0, 0]);
});

test('Relevé solide : à 60 images par seconde, le relevé prend la suite de l’action sans saut', () => {
  const r = releveDoubleJambe();
  let mem: MemoireSolide = { ...r.depart, dt: 0 };
  for (let t = 0; t <= r.plan.fin + 0.2; t += IMAGE) {
    const a = r.a(t), d = r.d(t), s = releveSolide(a, d, { ...mem, dt: t ? IMAGE : 0 });
    for (let k = 0; k < 3; k++) assert.ok(Math.abs(s.d[k] - mem.d[k]) <= S.vitesse * IMAGE + 1e-9, `t = ${t.toFixed(2)} : le corps saute`);
    const p = pires(boudinsDe(a, s.attaquant, s.d), boudinsDe(d, s.defenseur));
    assert.ok(p.tronc <= 0.06 && p.bras <= 0.09, `t = ${t.toFixed(2)} : enfoncé de ${p.tronc.toFixed(3)} (corps), ${p.bras.toFixed(3)} (bras)`);
    mem = s.memoire;
  }
  assert.deepEqual(mem.d, [0, 0, 0], 'à la fin, l’attaquant est revenu à sa place');
});

test('Relevé solide : deux lutteurs loin l’un de l’autre ne sont pas touchés', () => {
  const debout = { pose: { haut: 0, penche: 0, pieces: {} }, x: 0, z: 0, face: 0 };
  const s = releveSolide(debout, { ...debout, z: 2, face: Math.PI });
  assert.deepEqual(s.d, [0, 0, 0]); assert.deepEqual(s.attaquant, {}); assert.deepEqual(s.defenseur, {});
});

test('Corps solides : un corps roulé sur le côté a ses boudins couchés au bon endroit (le relevé roule les corps)', () => {
  const couche: PosePantin = { haut: 0.1, penche: Math.PI / 2, pieces: {} };
  const ventre = boudins(couche, { z: 0, face: 0 }), cote = boudins(couche, { z: 0, face: 0, roule: Math.PI / 2 });
  const epaules = (b: Boudin[]) => b.find((x) => x.nom === 'epaules')!;
  assert.ok(Math.abs(epaules(ventre).a[1] - epaules(ventre).b[1]) < 1e-9, 'à plat ventre : les deux épaules à la même hauteur');
  assert.ok(Math.abs(epaules(cote).a[1] - epaules(cote).b[1]) > 0.2, 'sur le côté : une épaule au-dessus de l’autre');
});

test('Corps solides : les trois gestes du bouton sont solides aussi (arraché de tête, hanché, bras à la volée ; Corentin, 11/12/2026)', () => {
  for (const id of ['arrache-tete', 'hanche', 'bras-volee']) {
    assert.ok(actionSolide(id), id);
    let sans = 0;
    for (let t = 0; t <= dureeAction(id); t += 0.02) {
      const brute = poseAction(id, t, 1)!, s = rendreSolide(brute);
      sans = Math.max(sans, choc(tronc(brute.attaquant, 0, 0), tronc(brute.defenseur, brute.ecart, Math.PI))?.de ?? 0);
      const e = choc(tronc(s.pose.attaquant, -s.recule, 0), tronc(s.pose.defenseur, s.pose.ecart, Math.PI));
      // Coincé entre deux pièces (une tête entre deux cuisses), il peut rester un cheveu d'enfoncement : 0,005 taille au plus.
      assert.ok(!e || e.de <= S.tolerance + 0.005, `${id}, t = ${t.toFixed(2)} : ${e?.x} dans ${e?.y} de ${e?.de.toFixed(3)}`);
      // Deux lutteurs debout qui se rentrent dedans reculent : l'attaquant ne décolle que couché sur l'autre.
      const allonge = (q: PosePantin) => Math.abs(Math.sin(q.penche)) > Math.sin(S.couche);
      if (!allonge(brute.attaquant) && !(allonge(brute.defenseur) && brute.defenseur.haut < S.auSol)) assert.ok(s.monte < 1e-9, `${id}, t = ${t.toFixed(2)} : l'attaquant debout décolle de ${s.monte.toFixed(2)}`);
      assert.ok(Math.abs(s.recule) <= 0.5 && s.monte <= 0.2 && s.leve <= 0.3 && Math.abs(s.cote - (brute.attaquant.cote ?? 0)) <= 0.3, `${id}, t = ${t.toFixed(2)} : déplacé trop loin (${s.recule.toFixed(2)}, ${s.monte.toFixed(2)}, ${s.leve.toFixed(2)})`);
    }
    assert.ok(sans > 0.08, `${id} : sans corps solides les corps se traversaient (${sans.toFixed(3)})`);
  }
});

test('Corps solides : celui qui passe par-dessus l’autre est soulevé, ce n’est pas l’attaquant qui est repoussé', () => {
  // Le défenseur à l'horizontale au-dessus de l'attaquant penché, comme au milieu d'une projection.
  const attaquant: PosePantin = { haut: 0, penche: 1.2, pieces: {} }, defenseur: PosePantin = { haut: 0.3, penche: Math.PI / 2, pieces: {} };
  const s = rendreSolide({ ecart: 1.2, recul: 0, attaquant, defenseur });
  assert.ok(s.leve > 0.01, `le défenseur est soulevé (${s.leve.toFixed(3)})`);
  assert.ok(Math.abs(s.recule) < 0.02 && s.monte < 1e-9, `l'attaquant ne bouge pas (${s.recule.toFixed(3)})`);
  assert.equal(choc(tronc(s.pose.attaquant, -s.recule, 0), tronc(s.pose.defenseur, 1.2, Math.PI)), null);
});
