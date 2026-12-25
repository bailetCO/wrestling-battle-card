// Le combat debout d'un seul tenant (Corentin, 24/12/2026 : « le contact debout » et « l'enchaînement des prises ») : la vraie scène, jouée
// sans écran (tests/scene-sans-ecran.ts). On mesure ce qu'on voit : les sauts entre deux images, les corps qui se traversent, les mains.
import { corpsDe, ecartMax, ecartMoyen, lancerSansEcran, traverse, type Corps } from './scene-sans-ecran';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { attaqueDe, avancer, capVers, tapisNeuf, type Commande, type EtatTapis } from '../src/moteur/tapis-libre';
import { accrocheNeuve, amenerBras, avancerAccroche, busteVersScene, hautGabarit, sensNeuf } from '../src/moteur/contact-debout';
import { subirElan } from '../src/moteur/raccords';
import type { CorpsPose } from '../src/moteur/gardes-perso';
import type { Posture } from '../src/monde/lutteurs3d';
import * as THREE from 'three';

const C = REGLES.combat3d.tapisLibre, K = C.contact, PAS = 1 / 60, RIEN: Commande = { x: 0, z: 0 };
const { S, corps, voulues } = await lancerSansEcran();
const { creerFondu } = await import('../src/monde/fondus');
const placer = (e: EtatTapis, d: number) => { e.l[0].pos = { x: -d / 2, z: 0 }; e.l[1].pos = { x: d / 2, z: 0 }; };
const mediane = (l: number[]) => [...l].sort((a, b) => a - b)[l.length >> 1];
const bout = (c: Corps, nom: string) => c.b.find((b) => b.nom === nom)!;
const cm = (a: ArrayLike<number>, b: ArrayLike<number>) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 100;

/** Le lutteur 1 lance `id` à `d` mètres ; l'autre marche à `marche` (0 : immobile). Rend ce qu'on a vu au passage de l'élan à la prise. */
function attaque(id: string, d: number, marche: number, reussit: boolean) {
  const e = tapisNeuf({ mode: 'libre' }); placer(e, d); if (id === 'ceinture-arriere') { e.l[1].ouvert = 9; e.l[1].dos = true; }
  S.recommencer(); let lance = false, avant: Corps[] = [], avant2: Corps[] = [];
  for (let i = 0; i < 300; i++) {
    const k = capVers(e, 1), c0: Commande = !lance && i > 48 ? { ...RIEN, geste: id } : RIEN, c1: Commande = { x: Math.cos(k) * marche, z: -Math.sin(k) * marche }, g = e.l[0].geste;
    const fin = !!g && !!attaqueDe(g.id) && g.age + PAS >= g.duree; avancer(e, PAS, [c0, c1], () => (fin ? (reussit ? 0 : 0.95) : 0.5)); if (e.l[0].geste) lance = true;
    S.montrer(e, PAS); const c = corps();
    if (e.scene) { const but = [0, 1].map((j) => corpsDe(voulues[j].p)); return { attaquant: ecartMax(avant[0], but[0]).cm, defenseur: ecartMax(avant[1], but[1]).cm, elan: ecartMoyen(avant[0], c[0]) / Math.max(0.01, ecartMoyen(avant2[0], avant[0])), traverse: traverse(c[0], c[1]).cm }; }
    if (lance && !e.l[0].geste) return null;
    avant2 = avant; avant = c;
  }
  return null;
}

test('une attaque d’un seul tenant : l’élan finit là où la prise commence, pour les deux lutteurs', () => {
  const vus: NonNullable<ReturnType<typeof attaque>>[] = [];
  for (const id of Object.keys(C.attaques)) for (const marche of [0, 0.55]) for (const reussit of [true, false]) for (const d of C.attaques[id].famille === 'jambes' ? [1, 1.5, 2.1] : [0.95, 1.2, 1.55]) {
    const r = attaque(id, d, marche, reussit); if (!r) continue;
    assert.ok(r.attaquant <= 5, `${id} à ${d} m : l'attaquant saute de ${r.attaquant.toFixed(1)} cm`);
    assert.ok(r.defenseur <= 10, `${id} à ${d} m : le défenseur saute de ${r.defenseur.toFixed(1)} cm`);
    assert.ok(r.traverse <= 3, `${id} à ${d} m : les corps se traversent de ${r.traverse.toFixed(1)} cm`);
    vus.push(r);
  }
  assert.ok(vus.length > 60, `${vus.length} attaques mesurées`);
  assert.ok(mediane(vus.map((r) => r.elan)) >= 0.7, 'l’élan ne s’arrête pas net quand la prise commence');
});

test('une feinte et une vraie attaque aux deux jambes font entrer l’adversaire de la même façon (rien n’est dévoilé)', () => {
  const vu = (id: string) => { const e = tapisNeuf({ mode: 'libre' }); placer(e, 1.4); S.recommencer(); for (let i = 0; i < 40; i++) { avancer(e, PAS, [RIEN, RIEN], () => 0.5); S.montrer(e, PAS); } const l: string[] = []; avancer(e, PAS, [{ ...RIEN, geste: id }, RIEN], () => 0.5); for (let i = 0; i < 6; i++) { S.montrer(e, PAS); l.push(voulues[1].cle); avancer(e, PAS, [RIEN, RIEN], () => 0.5); } return l; };
  assert.deepEqual(vu('feinte'), vu('double-jambe'));
});

test('de près, en garde, ils s’accrochent : une main sur la nuque, les têtes ne se traversent pas, rien ne tremble', () => {
  for (const d of [0.95, 1, 1.05, 1.1, 1.2, 1.3]) {
    const e = tapisNeuf({ mode: 'libre' }); S.recommencer(); let avant: Corps[] | null = null;
    for (let i = 0; i < 240; i++) {
      placer(e, i < 60 ? Math.min(d, 1.2) : d); S.montrer(e, PAS); const c = corps();
      if (i > 120) {
        assert.ok(traverse(c[0], c[1]).cm <= 2, `à ${d} m : ${traverse(c[0], c[1]).ou} de ${traverse(c[0], c[1]).cm.toFixed(1)} cm`);
        for (const j of [0, 1]) { assert.ok(cm(bout(c[j], 'avantBrasDroit').b, bout(c[1 - j], 'tete').a) < 22, `à ${d} m : la main du lutteur ${j + 1} n'est pas sur la nuque`); assert.ok(ecartMax(avant![j], c[j]).cm < 2, `à ${d} m : il tremble`); }
      }
      avant = c;
    }
  }
});

test('ils marchent l’un vers l’autre, s’accrochent, se lâchent : ni saut, ni corps qui se traversent', () => {
  const e = tapisNeuf({ mode: 'libre' }); S.recommencer(); let avant: Corps[] | null = null;
  for (let i = 0; i < 60 * 20; i++) {
    avancer(e, PAS, [{ x: (i * PAS) % 5 < 3 ? 1 : -1, z: 0 }, RIEN], () => 0.5); S.montrer(e, PAS); const c = corps();
    if (avant && i > 30) for (const j of [0, 1]) for (const n of ['avantBrasGauche', 'avantBrasDroit', 'tete']) { const s = cm(bout(c[j], n).b, bout(avant[j], n).b); assert.ok(s < 11, `${n} saute de ${s.toFixed(1)} cm à ${(i * PAS).toFixed(2)} s`); }
    assert.ok(traverse(c[0], c[1]).cm <= 3, `${traverse(c[0], c[1]).ou} : ${traverse(c[0], c[1]).cm.toFixed(1)} cm`); avant = c;
  }
});

test('en ligne, chez l’invité : deux places trop proches pendant le lissage n’emmêlent pas les corps', () => {
  for (const d of [0.7, 0.8, 0.9]) { const e = tapisNeuf({ mode: 'libre' }); S.recommencer(); placer(e, d); for (let i = 0; i < 90; i++) S.montrer(e, PAS); const c = corps(), t = traverse(c[0], c[1]); assert.ok(t.cm <= 3, `à ${d} m : ${t.ou} ${t.cm.toFixed(1)} cm`); assert.equal(e.l[0].pos.x, -d / 2, 'l’état du combat n’est pas touché'); }
});

test('style Réflexe : chaque geste a son image ; accrochés, la nuque et le matraquage se font sans lâcher ; la jambe est une vraie entrée', () => {
  const vu = (id: string, d: number) => {
    const e = tapisNeuf({ mode: 'reflexe', sol: false, manuel: [true, true] }); placer(e, d); S.recommencer(); for (let i = 0; i < 60; i++) { avancer(e, PAS, [RIEN, RIEN], () => 0.5); S.montrer(e, PAS); }
    avancer(e, PAS, [{ ...RIEN, geste: id }, RIEN], () => 0.5); assert.equal(e.l[0].geste?.id, id, `${id} est parti`); S.montrer(e, PAS); return voulues[0].cle;
  };
  assert.equal(vu('controle-nuque', 1.45), 'controle-nuque'); for (const d of [1.75, 1.05]) assert.equal(vu('controle-jambe', d), 'elan-controle-jambe', 'même accrochés debout, il entre dans les jambes (Corentin, 25/12/2026)');
  assert.match(vu('controle-nuque', 1.05), /^garde/); assert.match(vu('snap', 1.05), /^garde/);
});

test('l’accroche : de près et tenue un instant ; un geste ou la distance la défait, sans clignoter entre les deux seuils', () => {
  const a = accrocheNeuve(), avance = (d: number, s: number, possible = true) => { for (let t = 0; t < s; t += PAS) avancerAccroche(a, d, possible, PAS); };
  avance(1.3, 1); assert.equal(a.poids, 0); avance(1.1, K.delaiS / 2); assert.equal(a.tient, false); avance(1.1, K.prendS + K.delaiS); assert.equal(a.poids, 1);
  avance(1.3, 1); assert.equal(a.poids, 1); avance(1.4, K.lacheS + PAS); assert.equal(a.poids, 0); avance(1.1, 1); avance(1.1, K.lacheS + PAS, false); assert.equal(a.poids, 0);
});

/** La paume, d'après les pièces du corps (calcul à part, avec Three.js : vrille, écart, puis avant). */
function paume(p: CorpsPose, H: ReturnType<typeof hautGabarit>, cote: 0 | 1) {
  const n = cote ? 'Droit' : 'Gauche', sx = cote ? -1 : 1, x = (k: string) => p.pieces[k] ?? 0, M = H.bras[cote], vu = { x: 0, y: 0, z: 0 };
  const v = new THREE.Vector3(M.main.x, M.main.y, M.main.z).applyEuler(new THREE.Euler(-x(`avantBras${n}`), 0, 0)).add(M.bras as THREE.Vector3);
  v.applyEuler(new THREE.Euler(-x(`bras${n}`), sx * x(`vrilleBras${n}`), sx * x(`ecarteBras${n}`), 'XZY')).add(M.epaule as THREE.Vector3); busteVersScene(p, H, v, vu); return vu;
}
const loin = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

test('un bras met bien la paume là où on la veut', () => {
  const T = 1.7, H = hautGabarit(T), n = Math.sin(0.35), but = { x: 0, y: 0, z: 0 };
  for (const cote of [0, 1] as const) for (const [x, y, z] of [[0.02, -0.1, 0.3], [0.1, 0.05, 0.25], [-0.05, 0.1, 0.35], [0, -0.3, 0.1]]) {
    const p: CorpsPose = { pos: { x: 0.3, y: 0.05, z: -0.2 }, quat: { x: n * 0.6, y: n * 0.8, z: 0, w: Math.cos(0.35) }, pieces: { buste: 0.3, tourneBuste: -0.2, inclineBuste: 0.1 } }, e = H.bras[cote].epaule;
    busteVersScene(p, H, { x: e.x + x, y: e.y + y, z: e.z + z }, but); amenerBras(p, H, cote, but, 1, sensNeuf(), 0);
    assert.ok(loin(paume(p, H, cote), but) < 0.004 * T, `côté ${cote}, ${x} ${y} ${z}`);
  }
});

test('un bras suit une cible qui bouge sans jamais claquer, où qu’elle passe devant lui', () => {
  const T = 1.7, H = hautGabarit(T), but = { x: 0, y: 0, z: 0 };
  for (const cote of [0, 1] as const) {
    const sens = sensNeuf(); let avant: ReturnType<typeof paume> | null = null, pire = 0;
    for (let i = 0; i < 1200; i++) {
      const s = i / 60, p: CorpsPose = { pos: { x: 0, y: 0, z: 0 }, quat: { x: 0, y: 0, z: 0, w: 1 }, pieces: {} }, e = H.bras[cote].epaule;
      busteVersScene(p, H, { x: e.x + 0.22 * Math.sin(1.3 * s), y: e.y - 0.05 + 0.25 * Math.sin(0.9 * s), z: e.z + 0.3 + 0.12 * Math.sin(1.7 * s) }, but);
      amenerBras(p, H, cote, but, 1, sens, 0); sens.neuf = false; const vu = paume(p, H, cote); if (avant) pire = Math.max(pire, loin(vu, avant)); avant = vu;
    }
    assert.ok(pire < 0.03, `côté ${cote} : ${(pire * 100).toFixed(1)} cm en une image`);
  }
});

test('de la garde à la prise, un bras ne passe jamais d’un coup de l’autre côté, même à un demi-tour d’écart', () => {
  const T = 1.7, H = hautGabarit(T), but = { x: 0, y: 0, z: 0 }; let pire = 0, demiTours = 0;
  for (const cote of [0, 1] as const) for (const w of [0.3, 0.5, 0.7]) for (let v0 = -3; v0 <= 3; v0 += 0.25) {
    const sens = sensNeuf(), n = cote ? 'Droit' : 'Gauche'; let avant: ReturnType<typeof paume> | null = null;
    for (let i = 0; i < 120; i++) {
      // La garde tourne peu à peu (le bras en arrière, puis vrillé) : elle passe à un demi-tour de la prise.
      const p: CorpsPose = { pos: { x: 0, y: 0, z: 0 }, quat: { x: 0, y: 0, z: 0, w: 1 }, pieces: { [`bras${n}`]: -1.2 - i * 0.012, [`vrilleBras${n}`]: v0 + i * 0.02, [`avantBras${n}`]: 0.8 } }, e = H.bras[cote].epaule;
      busteVersScene(p, H, { x: e.x, y: e.y + 0.1, z: e.z + 0.32 }, but); const c0 = Math.sign(sens.garde.reduce((s, x, k) => s + (k < 4 ? x * sens.vise[k] : 0), 0));
      amenerBras(p, H, cote, but, w, sens, 0); if (!sens.neuf && c0 !== Math.sign(sens.garde.reduce((s, x, k) => s + (k < 4 ? x * sens.vise[k] : 0), 0))) demiTours++;
      sens.neuf = false; const vu = paume(p, H, cote); if (avant) pire = Math.max(pire, loin(vu, avant)); avant = vu;
    }
  }
  assert.ok(demiTours > 0, 'le cas du demi-tour n’est jamais passé'); assert.ok(pire < 0.06, `${(pire * 100).toFixed(1)} cm en une image`);
});

test('les deux lancent la même prise : celui qui la subit a le temps d’y entrer', () => {
  for (const id of ['tour-de-hanche', 'bras-roule', 'simple-jambe']) {
    const e = tapisNeuf({ mode: 'libre', manuel: [true, true] }); placer(e, 1.1); S.recommencer(); let avant: Corps[] = [], pire = 0, scene = 0;
    for (let i = 0; i < 160 && scene < 14; i++) { avancer(e, PAS, [i === 50 ? { ...RIEN, geste: id } : RIEN, i === 54 ? { ...RIEN, geste: id } : RIEN], () => 0.1); S.montrer(e, PAS); const c = corps(); if (e.scene) { scene++; pire = Math.max(pire, ecartMax(avant[1 - e.scene.meneur], c[1 - e.scene.meneur]).cm); } avant = c; }
    assert.ok(scene > 0 && pire < 13, `${id} : ${pire.toFixed(1)} cm en une image`);
  }
});

test('un défenseur qui recule hors de portée revient en garde ; une feinte le fait plier au même rythme que la vraie attaque', () => {
  const e = tapisNeuf({ mode: 'reflexe', manuel: [true, true] }); placer(e, 1.8); const pose = () => e.l[0].geste ? subirElan(e, 1, vu) : null; let vu = false, pris = 0, revenu = false;
  avancer(e, PAS, [{ ...RIEN, geste: 'double-jambe' }, RIEN], () => 0.5);
  for (let i = 0; i < 80 && e.phase === 'debout'; i++) { avancer(e, PAS, [RIEN, { x: 1, z: 0 }], () => 0.5); const s = pose(); if (s) pris++; else if (vu && e.l[0].geste) revenu = true; vu = !!s; }
  assert.equal(e.phase, 'debout'); assert.ok(pris > 0 && revenu, `pris ${pris} images, revenu en garde : ${revenu}`);
  // Même de loin, en Réflexe : il entre à la même image devant les deux.
  for (const d of [2.6, 2.7, 2.8]) {
    const quand = (id: string) => { const f = tapisNeuf({ mode: 'reflexe', manuel: [true, true] }); placer(f, d); avancer(f, PAS, [{ ...RIEN, geste: id }, RIEN], () => 0.5); assert.equal(f.l[0].geste?.id, id); for (let i = 0; i < 16; i++) { if (subirElan(f, 1, false)) return i; avancer(f, PAS, [RIEN, RIEN], () => 0.5); } return -1; };
    assert.ok(Math.abs(quand('feinte') - quand('double-jambe')) <= 1, `à ${d} m : ${quand('feinte')} et ${quand('double-jambe')}`);
  }
  for (const mode of ['libre', 'reflexe'] as const) {
    const fondu = (id: string) => { const f = tapisNeuf({ mode, manuel: [true, true] }); placer(f, 1.4); avancer(f, PAS, [{ ...RIEN, geste: id }, RIEN], () => 0.5); return subirElan(f, 1, false)!; };
    const a = fondu('feinte'), b = fondu('double-jambe'); assert.equal(a.clip, b.clip); assert.ok(Math.abs(a.fondu - b.fondu) < 0.04, `${mode} : ${a.fondu} et ${b.fondu}`);
  }
});

test('un fondu ne retourne jamais un corps d’un coup, même quand la posture quittée tournait vite', () => {
  const P = (a: number): Posture => ({ pos: new THREE.Vector3(), quat: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a), pieces: {}, doigts: [[0, 0], [0, 0]] });
  let pire = 0;
  for (const w0 of [-3, -1, 0, 1, 3]) for (let a0 = 2; a0 < 4.3; a0 += 0.1) for (const w1 of [-4, 0, 4]) {
    const f = creerFondu(1); let t = 0, avant: THREE.Quaternion | null = null; for (let i = 0; i < 10; i++) { t += PAS; f.poser(P(w0 * t), 'a', 0.3, t); }
    const t0 = t; for (let i = 0; i < 30; i++) { t += PAS; const q = f.poser(P(w0 * t0 + a0 + w1 * (t - t0)), 'b', 0.4, t).quat.clone(); if (avant) pire = Math.max(pire, avant.angleTo(q)); avant = q; }
  }
  assert.ok(pire < 0.6, `${((pire * 180) / Math.PI).toFixed(0)}° en une image`);
});

test('montrer le combat ne change rien au combat : le même, avec ou sans image', () => {
  const joue = (montre: boolean) => { const e = tapisNeuf({ mode: 'reflexe', manuel: [true, true] }); let g = 7; const h = () => (g = (g * 16807) % 2147483647) / 2147483647; S.recommencer(); for (let i = 0; i < 60 * 12; i++) { avancer(e, PAS, [{ x: 0.6, z: 0, ...(i % 90 === 60 ? { geste: 'controle-nuque' } : i % 90 === 0 ? { geste: 'double-jambe' } : {}) }, { x: -0.3, z: 0.2 }], h); if (montre) S.montrer(e, PAS); } return JSON.stringify(e); };
  assert.equal(joue(true), joue(false));
});
