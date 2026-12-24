// Le poids des corps au sol (24/12/2026) : un essai raté se voit. Celui du dessous pousse, tout le corps de l'attaquant est soulevé, il se
// rééquilibre et rappuie ; puis la position reprend. Affichage seulement : ni les règles ni les points ne changent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as module_ from 'node:module';
import { REGLES } from '../src/moteur/config';
import { dureeFichier, imageFichier, type FichierClip } from '../src/moteur/clip-fichier';
import { boudins } from '../src/moteur/corps-solides';
import type { PosePantin } from '../src/moteur/action-monde';
import type { Hasard } from '../src/moteur/hasard';
import { avancerMouvement, clipsEfforts, effortRate, memoireEffort, mouvoir, type PositionSol } from '../src/moteur/sol-positions';
import { avancer, mettreAuSol, peutLancer, tapisNeuf, TAILLE_M, type Commande, type EtatTapis, type Mode, type Qui } from '../src/moteur/tapis-libre';
import type { Posture } from '../src/monde/lutteurs3d';

// Les modèles 3D (.glb) ne se chargent que dans le navigateur : ici, seule la taille du personnage compte.
type Charge = (url: string, contexte: unknown, suite: (url: string, contexte: unknown) => unknown) => unknown;
(module_ as unknown as { registerHooks: (h: { load: Charge }) => void }).registerHooks({
  load: (url, contexte, suite) => (/\/src\/monde\/modeles\.ts/.test(url) ? { format: 'module', shortCircuit: true, source: 'export const HAUTEUR_PERSONNAGE = 1.7, NOMS_MODELES = [], chargerModeleNomme = null, pantinDe = null, poserPantin = null;' }
    // Les vrais fichiers des scènes, comme sur un téléphone (pas le calcul de secours).
    : /\/src\/monde\/lutteurs3d\.ts/.test(url) ? ((x) => ({ ...x, source: String(x.source).replaceAll('import.meta.env.BASE_URL', '"/"') }))(suite(url, contexte) as { source: unknown }) : suite(url, contexte)),
});
globalThis.fetch = (async (u: string) => new Response(readFileSync(new URL(`../public${u}`, import.meta.url)))) as unknown as typeof fetch;
const { creerSolPositions } = await import('../src/monde/sol-positions'), { bassinDe, enFichier, instantDe, prechargerPrise } = await import('../src/monde/lutteurs3d');

const C = REGLES.combat3d.tapisLibre, P = C.solPositions, E = P.efforts, G = REGLES.combat3d.clips.gabarit, PAS = 1 / 60, RIEN: Commande = { x: 0, z: 0 }, toujours = (v: number): Hasard => () => v;
const POSITIONS: PositionSol[] = ['ventre', 'dos', 'quatre'];
const CLIPS = [...clipsEfforts(), ...Object.values(P.boucles), ...Object.values(P.mouvements).map((x) => x.clip), 'sol-lever'];
await Promise.all(CLIPS.map(prechargerPrise)); for (const a of CLIPS) assert.ok(enFichier(a), a);
const clip = (a: string) => JSON.parse(readFileSync(new URL(`../public/clips/${a}.json`, import.meta.url), 'utf8')) as FichierClip;
/** Les hauteurs (cm) d'une scène, toutes les 0,05 s : épaules des deux, et les genoux ou les pieds de celui du dessus. */
function hauteurs(a: string) {
  const f = clip(a), D = dureeFichier(f, 'reussie'), r: { t: number; dessus: number; dessous: number; bassin: number; appui: number }[] = [];
  const y = (p: PosePantin, nom: string) => { const b = boudins(p, 0, 0, G).find((x) => x.nom === nom)!; return ((b.a[1] + b.b[1]) / 2) * TAILLE_M * 100; };
  for (let t = 0; t <= D + 1e-6; t += 0.05) {
    const x = imageFichier(f, 'reussie', t)!, jambes = boudins(x.attaquant, 0, 0, G).filter((b) => /^(cuisse|tibia|pied)/.test(b.nom));
    r.push({ t, dessus: y(x.attaquant, 'epaules'), dessous: y(x.defenseur, 'epaules'), bassin: y(x.defenseur, 'bassin'), appui: Math.min(...jambes.flatMap((b) => [b.a[1] - b.r, b.b[1] - b.r])) * TAILLE_M * 100 });
  }
  return r;
}
const haut = (r: ReturnType<typeof hauteurs>, k: 'dessus' | 'dessous' | 'bassin') => r.reduce((a, b) => (b[k] > a[k] ? b : a));

// ---------- Les scènes ----------
test('chaque essai raté part de la position tenue et y revient exactement', () => {
  const pose = (a: string, t: number) => { const f = clip(a), x = imageFichier(f, 'reussie', t < 0 ? dureeFichier(f, 'reussie') : t)!; return [x.attaquant, x.defenseur]; };
  const ecart = (p: PosePantin, q: PosePantin) => Math.max(Math.abs(p.haut - q.haut) * TAILLE_M, Math.abs(p.penche - q.penche) * 0.1, ...['jambeGauche', 'jambeDroite', 'tibiaGauche', 'tibiaDroit', 'buste'].map((n) => Math.abs((p.pieces[n] ?? 0) - (q.pieces[n] ?? 0)) * 0.1));
  const paires: [string, PositionSol][] = [...POSITIONS.flatMap((p) => Object.values(E[p]).map((a) => [a, p] as [string, PositionSol])), ['sol-presser', 'ventre']];
  for (const [a, p] of paires) for (const t of [0, -1]) { const x = pose(a, t), b = pose(P.boucles[p], 0); [0, 1].forEach((i) => assert.ok(ecart(x[i], b[i]) < 0.08, `${a}, ${t ? 'fin' : 'début'}, corps ${i} : ${ecart(x[i], b[i]).toFixed(3)}`)); }
  assert.ok(P.boucles.dos && ecart(pose(P.tombe, 0)[0], pose(P.boucles.dos, 0)[0]) < 0.08);
});
test('celui du dessous pousse : l’attaquant est soulevé juste après lui, puis il rappuie', () => {
  for (const p of POSITIONS) {
    const r = hauteurs(E[p].dessous), pousse = haut(r, p === 'dos' ? 'bassin' : 'dessous'), leve = haut(r, 'dessus');
    assert.ok(leve.dessus - r[0].dessus > (p === 'quatre' ? 8 : 15), `${p} : soulevé de ${(leve.dessus - r[0].dessus).toFixed(1)} cm`); assert.ok(leve.t >= pousse.t - 0.06 && leve.t - pousse.t < 0.3, `${p} : lui ${pousse.t.toFixed(2)} s, l’attaquant ${leve.t.toFixed(2)} s`);
    assert.ok(Math.min(...r.filter((x) => x.t > leve.t).map((x) => x.dessus)) < r[0].dessus + 2, `${p} : il rappuie`);
  }
  // Même sans essai, la position tenue vit : il pousse un peu, l'autre suit.
  for (const [p, cm] of [['dos', 12], ['ventre', 10], ['quatre', 5]] as const) { const r = hauteurs(P.boucles[p]); assert.ok(haut(r, 'dessus').dessus - Math.min(...r.map((x) => x.dessus)) > cm, p); }
});
test('soulevé, celui du dessus garde un genou ou un pied au tapis', () => {
  for (const a of [...clipsEfforts(), ...Object.values(P.boucles)]) for (const x of hauteurs(a)) assert.ok(x.appui < 6 && x.appui > -3.5, `${a}, ${x.t.toFixed(2)} s : ${x.appui.toFixed(1)} cm`);
});
test('le tombé : les épaules restent clouées au tapis', () => { const r = hauteurs(P.tombe); assert.ok(haut(r, 'dessous').dessous - r[0].dessous < 4); assert.ok(r.at(-1)!.dessous <= r[0].dessous); });

// ---------- Voir l'essai raté dans l'état ----------
const auSol = (mode: Mode, pos: PositionSol): EtatTapis => { const e = tapisNeuf({ mode }); mettreAuSol(e, 0, toujours(0.5)); e.sol!.corps = { pos, place: { x: 0, z: 0, cap: 0.4, cote: 1 }, mouv: null }; return e; };
const commande = (j: Qui, c: Partial<Commande>): [Commande, Commande] => (j === 0 ? [{ ...RIEN, ...c }, RIEN] : [RIEN, { ...RIEN, ...c }]);
/** On avance d'un pas et on regarde si un essai a raté. */
function pas(e: EtatTapis, c: [Commande, Commande], h: Hasard = toujours(0.5)) { const avant = memoireEffort(e); avancer(e, PAS, c, h); return e.phase === 'sol' ? effortRate(avant, e, { dessus: e.sol!.dessus, tombe: e.sol!.tombe, ...e.sol!.corps! }) : null; }
function essai(e: EtatTapis, j: Qui, vise: 'hors' | 'zone') { for (let t = 0; t < 3 && !peutLancer(e, j, 'sol'); t += PAS) assert.equal(pas(e, [RIEN, RIEN]), null); assert.ok(peutLancer(e, j, 'sol')); return pas(e, commande(j, { geste: 'sol', vise })); }
test('un essai hors du doré montre la scène de sa position ; un essai réussi, aucune', () => {
  for (const mode of ['libre', 'folk'] as Mode[]) for (const p of POSITIONS) for (const j of [0, 1] as Qui[]) {
    const e = auSol(mode, p), score = [...e.score]; assert.deepEqual(essai(e, j, 'hors'), { qui: j, clip: E[p][j === 0 ? 'dessus' : 'dessous'] }, `${mode}, ${p}, ${j}`); assert.deepEqual(e.score, score);
    for (let t = 0; t < 1; t += PAS) assert.equal(pas(e, [RIEN, RIEN]), null, 'une seule fois');
    const f = auSol(mode, p); assert.equal(essai(f, j, 'zone'), null, `${mode}, ${p}, ${j} : réussi`);
  }
});
test('aux boutons (Réflexe) : une attaque défendue et la Pression se voient ; une défense dans le vide, une feinte ou une attaque réussie, non', () => {
  const jouer = (j: Qui, id: string, defense: string | null, h: number, pos: PositionSol = 'ventre') => {
    const e = tapisNeuf({ mode: 'reflexe', manuel: [true, true] }); mettreAuSol(e, 0, toujours(0.5)); e.sol!.corps = { pos, place: { x: 0, z: 0, cap: 0.4, cote: 1 }, mouv: null };
    for (let t = 0; t < 2 && !peutLancer(e, j, id); t += PAS) pas(e, [RIEN, RIEN]); assert.ok(peutLancer(e, j, id), id);
    const vus: string[] = []; let x = pas(e, commande(j, { geste: id }), toujours(h)), pare = false;
    for (let t = 0; t < 2.5 && e.phase === 'sol' && !e.sol!.corps!.mouv; t += PAS) { if (x) vus.push(`${x.qui} ${x.clip}`); const g = e.l[j].geste, c = !pare && defense && g && g.age / g.duree > 0.8 ? commande(j === 0 ? 1 : 0, { geste: defense }) : ([RIEN, RIEN] as [Commande, Commande]); if (c[0].geste || c[1].geste) pare = true; x = pas(e, c, toujours(h)); }
    return vus;
  };
  assert.deepEqual(jouer(1, 'sol-echapper', 'sol-retenir', 0.99), ['1 sol-pousser']); assert.deepEqual(jouer(0, 'sol-bascule', 'sol-verrou', 0.99), ['0 sol-tirer']);
  assert.deepEqual(jouer(0, 'sol-pression', null, 0), ['0 sol-presser']); assert.deepEqual(jouer(0, 'sol-pression', null, 0.99), ['0 sol-presser']);
  assert.deepEqual(jouer(0, 'sol-pression', null, 0, 'quatre'), ['0 sol-casser'], 'l’essai du glossaire part à quatre pattes');
  assert.deepEqual(jouer(1, 'sol-echapper', null, 0.99), []); assert.deepEqual(jouer(1, 'sol-feinte', null, 0.99), []); assert.deepEqual(jouer(1, 'sol-verrou', null, 0.99), []);
});
test('en ligne : une recharge qui bouge un peu entre deux messages ne montre rien', () => {
  const e = auSol('libre', 'dos'), s = { dessus: 0 as Qui, ...e.sol!.corps! }; e.l[1].recharge = 0.5; const avant = memoireEffort(e); e.l[1].recharge = 0.75; assert.equal(effortRate(avant, e, s), null);
  e.l[1].recharge = 1.35; assert.deepEqual(effortRate(avant, e, s), { qui: 1, clip: 'sol-ponter' }); assert.equal(effortRate(avant, e, { ...s, tombe: 1 }), null, 'pas pendant le tombé');
});

// ---------- À l'écran ----------
/** Tous les boudins d'un corps, là où on le voit (mètres) : les pieds et les bras comptent autant que le bassin. */
const corpsDe = (p: Posture) => boudins({ haut: 0, penche: 0, pieces: p.pieces } as PosePantin, 0, 0, G).map((b) => { const v = (x: readonly number[]) => p.pos.clone().set(x[0] * TAILLE_M, x[1] * TAILLE_M, x[2] * TAILLE_M).applyQuaternion(p.quat).add(p.pos).toArray(); return { nom: b.nom, r: b.r * TAILLE_M, a: v(b.a), b: v(b.b) }; });
const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
function ecran(pos: PositionSol, mode: Mode = 'libre') {
  const e = auSol(mode, pos), montre = instantDe(P.boucles[pos], 'reussie', 0)!.postures.map((p) => ({ ...p, pos: p.pos.clone(), quat: p.quat.clone() })), sol = creerSolPositions(1), d = { e, montre, sol, heure: 0, haut: 0, tour: 0, saut: 0, membre: 0, ou: '', bas: 0 };
  return Object.assign(d, { voir(s: number) {
    for (let t = 0; t < s; t += PAS) {
      if (e.sol!.corps!.mouv) avancerMouvement(e.sol!.corps!, PAS); for (const l of e.l) l.recharge = Math.max(0, l.recharge - PAS);
      const avant = JSON.stringify(e), x = sol.sol(e, montre, (d.heure += PAS)); assert.ok(x); assert.equal(JSON.stringify(e), avant, 'l’affichage ne change rien aux règles');
      x.forEach((p: Posture, j: number) => { d.tour = Math.max(d.tour, p.quat.angleTo(montre[j].quat)); d.saut = Math.max(d.saut, bassinDe(p).distanceTo(bassinDe(montre[j]))); const B = corpsDe(p), A = corpsDe(montre[j]); B.forEach((b, i) => { const v = Math.max(dist(b.a, A[i].a), dist(b.b, A[i].b)); if (v > d.membre) { d.membre = v; d.ou = `${b.nom} du lutteur ${j}, à ${d.heure.toFixed(2)} s`; } d.bas = Math.min(d.bas, b.a[1] - b.r, b.b[1] - b.r); }); montre[j] = p; }); d.haut = Math.max(d.haut, bassinDe(montre[1]).y);
    }
    return d;
  } });
}
/** Le même, déjà installé : les sauts se comptent à partir d'ici. */
const installe = (pos: PositionSol, s: number) => { const d = ecran(pos).voir(s) as ReturnType<typeof ecran>; d.tour = d.saut = d.haut = d.membre = d.bas = 0; return d; };
test('à l’écran : l’essai raté se joue, sans saut, puis la position reprend, même s’il est coupé par un autre essai ou par un passage', () => {
  for (const pos of POSITIONS) for (const [un, deux] of [[1, null], [0, null], [1, 0], [0, 1]] as [Qui, Qui | null][]) for (const apres of [0.15, 0.5, 0.9]) {
    const d = installe(pos, 2.3); d.e.l[un].recharge = C.sol.rateS; d.voir(apres); if (deux !== null) d.e.l[deux].recharge = C.sol.rateS; d.voir(2.5);
    assert.ok(d.tour < 0.25, `${pos}, ${un} puis ${deux} après ${apres} s : ${d.tour.toFixed(2)} rad en une image`); assert.ok(d.saut < 0.05, `${pos}, ${un} puis ${deux} après ${apres} s : ${d.saut.toFixed(3)} m en une image`);
  }
  for (const apres of [0.2, 0.5, 0.9]) { const d = installe('dos', 1); d.e.l[1].recharge = C.sol.rateS; d.voir(apres); mouvoir(d.e.sol!.corps!, 'sortie'); d.voir(2); assert.ok(d.tour < 0.5 && d.saut < 0.12, `coupé par la sortie après ${apres} s : ${d.tour.toFixed(2)} rad, ${d.saut.toFixed(3)} m`); }
});
test('à l’écran : ni un pied ni un bras ne saute, et personne ne s’enfonce, frais ou épuisé, d’un côté comme de l’autre', () => {
  for (const pos of POSITIONS) for (const endurance of [C.endurance.max, 0]) for (const cote of [1, -1] as const) for (const j of [0, 1] as Qui[]) {
    const d = ecran(pos); d.e.sol!.corps!.place.cote = cote; for (const l of d.e.l) l.endurance = endurance; d.voir(1.2); d.membre = d.bas = 0;
    d.voir(2.6); const nom = `${pos}, endurance ${endurance}, côté ${cote}`; assert.ok(d.membre < 0.07, `${nom}, tenu : ${(d.membre * 100).toFixed(1)} cm en une image (${d.ou})`);
    d.membre = 0; d.e.l[j].recharge = C.sol.rateS; d.voir(2); assert.ok(d.membre < 0.11, `${nom}, essai de ${j} : ${(d.membre * 100).toFixed(1)} cm en une image (${d.ou})`); assert.ok(d.bas > -0.035, `${nom}, essai de ${j} : ${(d.bas * 100).toFixed(1)} cm sous le tapis`);
  }
});
test('à l’écran : frais, il soulève l’autre plus haut qu’épuisé', () => {
  const pont = (endurance: number) => { const d = installe('dos', 0.2); d.e.l[1].endurance = endurance; d.e.l[1].recharge = C.sol.rateS; d.voir(1); return d.haut; };
  const frais = pont(C.endurance.max), use = pont(0), repos = ecran('dos').voir(0.1).haut; assert.ok(frais - repos > 0.12, `${(frais - repos).toFixed(2)} m`); assert.ok(use - repos > 0.05 && use < frais - 0.04, `${use.toFixed(2)} contre ${frais.toFixed(2)} m`);
});
test('à l’écran : pendant le tombé, il est cloué au lieu de refaire le pont', () => {
  const d = installe('dos', 1); d.e.sol!.tombe = 2.4; d.voir(0.3); d.haut = 0; d.voir(2.4); const repos = ecran('dos').voir(0.1).haut; assert.ok(d.haut - repos < 0.09, `${(d.haut - repos).toFixed(2)} m`); assert.ok(d.tour < 0.25 && d.saut < 0.05);
});
test('réseau lent : une scène d’essai dont le fichier manque n’est pas jouée, au lieu d’être calculée pendant le combat', () => {
  const s = readFileSync(new URL('../src/monde/sol-positions.ts', import.meta.url), 'utf8'); assert.match(s, /const pret = \(clip: string\) => enFichier\(clip\) \|\| !enFichier\(clipSol\(c\)\)/);
});
test('les scènes d’essai se chargent avec les autres, avant le combat', () => {
  assert.match(readFileSync(new URL('../src/monde/scene-tapis-libre.ts', import.meta.url), 'utf8'), /const charger = \[[^\n]*\.\.\.clipsEfforts\(\)/);
  assert.equal(new Set(clipsEfforts()).size, 8); for (const a of clipsEfforts()) assert.ok(dureeFichier(clip(a), 'reussie') > 1, a);
});
