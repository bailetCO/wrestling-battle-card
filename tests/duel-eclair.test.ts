// Le Cercle de Poussière (combats 3D, lot 2, étape 1) : les règles du combat éclair.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { creerHasard, type Hasard } from '../src/moteur/hasard';
import { clipExiste, dureeClip, imageClip, versionsDe, VERSIONS } from '../src/moteur/clip-a-deux';
import { anneau, avancer, duelNeuf, gain, justesseDe, marquer, NIVEAUX_DUEL, reprendre, toleranceParfait, toucher, ZONES, type EtatDuel, type Zone } from '../src/moteur/duel-eclair';

const D = REGLES.combat3d.duel, PAS = 1 / 60;
const jusqua = (e: EtatDuel, h: Hasard, ok: (x: EtatDuel) => boolean, max = 60) => { for (let t = 0; t < max && !ok(e); t += PAS) e = avancer(e, PAS, h); assert.ok(ok(e), 'jamais arrivé'); return e; };
const ouvert = (e: EtatDuel, h: Hasard) => jusqua(e, h, (x) => !!x.ouverture);
const auPic = (e: EtatDuel, h: Hasard) => jusqua(ouvert(e, h), h, (x) => !!x.ouverture && x.ouverture.age >= x.ouverture.duree * D.pic);
const fermee = (e: EtatDuel): Zone => ZONES.find((z) => z !== e.ouverture?.zone && z !== e.derniere?.zone)!;

test('chaque zone a ses prises, toutes jouables en 4 versions', () => {
  assert.deepEqual([...ZONES].sort(), ['bras', 'jambes', 'taille', 'tete']);
  for (const z of ZONES) { assert.ok(D.zones[z].length); for (const p of D.zones[z]) { assert.ok(clipExiste(p), p); assert.deepEqual([...versionsDe(p)], [...VERSIONS], p); } }
});

test('l’adversaire découvre une zone après l’autre, jamais deux fois de suite la même, et l’anneau se resserre', () => {
  const h = creerHasard(3); let e = duelNeuf(), avant: Zone | null = null;
  assert.equal(e.ouverture, null);
  for (let k = 0; k < 8; k++) {
    e = ouvert(e, h); const zone = e.ouverture!.zone;
    assert.notEqual(zone, avant); avant = zone;
    assert.ok(Math.abs(anneau(e.ouverture!) - 2) < 0.1);
    const p = auPic(e, h); assert.ok(Math.abs(anneau(p.ouverture!) - 1) < 0.05);
    e = jusqua(p, h, (x) => !x.ouverture);
  }
});

test('au bon moment : deux épaules, 3 points, c’est gagné', () => {
  const h = creerHasard(1), p = auPic(duelNeuf(), h), e = toucher(p, p.ouverture!.zone, h);
  assert.equal(e.echange!.justesse, 'parfait'); assert.equal(e.echange!.version, 'reussie');
  assert.deepEqual(e.score.points, [0, 0]); // les points tombent à l'impact, pas au toucher
  const m = marquer(e); assert.deepEqual(m.score.points, [3, 0]); assert.deepEqual(gain(e.score, m.score), { qui: 0, points: 3 });
  assert.deepEqual(marquer(m), m); // une seule fois
  const f = reprendre(m); assert.equal(f.phase, 'fini'); assert.equal(f.score.vainqueur, 0);
});

test('un peu à côté : mis au sol, 1 point, et on reprend en garde', () => {
  const h = creerHasard(1), p = ouvert(duelNeuf(), h), e = reprendre(toucher(p, p.ouverture!.zone, h));
  assert.deepEqual(e.score.points, [1, 0]); assert.equal(e.phase, 'garde'); assert.equal(e.repos, D.premiereS);
});

test('juste après la fermeture : bloqué, personne ne marque ; plus tard, c’est une faute', () => {
  const h = creerHasard(5), p = ouvert(duelNeuf(), h), z = p.ouverture!.zone, f = jusqua(p, h, (x) => !x.ouverture);
  assert.equal(justesseDe(f, z), 'presque');
  const e = toucher(f, z, h); assert.equal(e.echange!.version, 'bloquee'); assert.deepEqual(reprendre(e).score.points, [0, 0]);
  assert.equal(justesseDe({ ...f, derniere: { zone: z, depuis: D.presqueS + 0.01 } }, z), 'rate');
});

test('sur une zone fermée, la prise ne passe jamais : écrasé ou contré, 1 point contre soi ; parts du niveau respectées', () => {
  for (const [n, N] of NIVEAUX_DUEL.entries()) {
    const h = creerHasard(9), vus: Record<string, number> = {}, total = 4000;
    for (let k = 0; k < total; k++) {
      const e = toucher(duelNeuf(n), ZONES[k % 4], h), v = e.echange!.version, points = reprendre(e).score.points;
      vus[v] = (vus[v] ?? 0) + 1;
      assert.deepEqual(points, v === 'bloquee' ? [0, 0] : [0, 1], v);
    }
    assert.equal(vus.reussie, undefined);
    for (const v of ['ecrasee', 'contree', 'bloquee'] as const) assert.ok(Math.abs(vus[v] / total - N.faute[v]) < 0.03, `${N.nom}, ${v} : ${vus[v] / total}`);
  }
});

test('les prises d’une zone se jouent à tour de rôle', () => {
  const h = creerHasard(2); let e = duelNeuf(); const jouees: string[] = [];
  for (let k = 0; k < 3; k++) { const t = toucher({ ...e, score: duelNeuf().score, phase: 'garde' }, 'jambes', h); jouees.push(t.echange!.action); e = reprendre(t); }
  assert.deepEqual(jouees, ['double-jambe', 'simple-jambe', 'double-jambe']);
});

test('l’adversaire fatigue : le bon moment est plus large à chaque échange, plus étroit aux niveaux forts', () => {
  for (const N of NIVEAUX_DUEL) { for (let i = 1; i < N.parfaitS.length; i++) assert.ok(N.parfaitS[i] > N.parfaitS[i - 1]); assert.ok(N.parfaitS.at(-1)! < N.ouvertureS * Math.min(D.pic, 1 - D.pic)); }
  for (let i = 1; i < NIVEAUX_DUEL.length; i++) { assert.ok(toleranceParfait(duelNeuf(i)) < toleranceParfait(duelNeuf(i - 1))); assert.ok(NIVEAUX_DUEL[i].ouvertureS < NIVEAUX_DUEL[i - 1].ouvertureS); }
});

test('au temps : le plus haut score gagne ; à égalité, le premier qui marque gagne (point en or)', () => {
  const h = creerHasard(4); let e = duelNeuf();
  const devant = jusqua({ ...e, score: { ...e.score, points: [1, 0] } }, h, (x) => x.phase === 'fini');
  assert.equal(devant.score.vainqueur, 0); assert.equal(devant.score.raison, 'temps');
  e = jusqua(e, h, (x) => x.enOr); assert.equal(e.phase, 'garde'); assert.equal(e.temps, 0);
  e = ouvert(e, h); e = reprendre(toucher({ ...e, ouverture: { ...e.ouverture!, age: 0 } }, e.ouverture!.zone, h));
  assert.equal(e.phase, 'fini'); assert.equal(e.score.vainqueur, 0); assert.equal(e.score.raison, 'or');
});

test('point en or : toujours annoncé comme tel, même à 1-1 sur une prise parfaite ou à 2-2', () => {
  const h = creerHasard(8), p = auPic({ ...duelNeuf(), enOr: true, temps: 0 }, h), z = p.ouverture!.zone;
  const parfait = reprendre(toucher({ ...p, score: { ...p.score, points: [1, 1] } }, z, h)); assert.equal(parfait.score.raison, 'or'); assert.deepEqual(parfait.score.points, [4, 1]);
  const tot = reprendre(toucher({ ...p, ouverture: { ...p.ouverture!, age: 0 }, score: { ...p.score, points: [2, 2] } }, z, h)); assert.equal(tot.score.raison, 'or'); assert.equal(tot.score.vainqueur, 0);
});

test('les deux épaules plaquées se voient : une prise parfaite finit toujours sur le dos (jamais la ceinture arrière)', () => {
  const h = creerHasard(1);
  for (const z of ZONES) for (let k = 0; k < 3; k++) {
    const e = toucher({ ...duelNeuf(), ouverture: { zone: z, age: 2.6 * D.pic, duree: 2.6 }, echanges: Array(k).fill({ zone: z }) }, z, h);
    assert.equal(e.echange!.justesse, 'parfait'); const a = e.echange!.action; assert.ok(D.zones[z].includes(a) && D.surLeDos.includes(a), a);
    // Le corps de l'autre, à la fin : couché, la poitrine vers le ciel.
    const p = imageClip(a, 'reussie', dureeClip(a, 'reussie'), 1.25)!.defenseur, ciel = Math.sin(-p.penche) * Math.cos(p.roule ?? 0);
    assert.ok(ciel > 0.7, `${a} : ${ciel.toFixed(2)}`);
  }
});

test('une prise partie avant la fin du temps va au bout, puis l’arbitre tranche', () => {
  const h = creerHasard(6), p = ouvert(duelNeuf(), h), e = avancer(toucher(p, p.ouverture!.zone, h), 99, h);
  assert.equal(e.phase, 'prise'); assert.equal(e.temps, 0);
  const f = reprendre(e); assert.equal(f.phase, 'fini'); assert.equal(f.score.vainqueur, 0);
});

test('rien ne bouge quand ce n’est pas le moment : pendant une prise, après la fin, en entrée', () => {
  const h = creerHasard(1), e = toucher(duelNeuf(), 'tete', h);
  assert.equal(toucher(e, 'bras', h), e); assert.equal(reprendre(duelNeuf()).phase, 'garde'); assert.deepEqual(marquer(duelNeuf()), duelNeuf());
  const f = { ...duelNeuf(), phase: 'fini' as const }; assert.equal(avancer(f, 1, h), f); assert.equal(toucher(f, 'bras', h), f);
  assert.equal(duelNeuf(99).niveau, NIVEAUX_DUEL.length - 1); assert.equal(duelNeuf(-3).niveau, 0);
});

/** Un joueur simulé : il vise la zone ouverte `attente` secondes après le pic, à `bruit` près ; `erreur` : part de mauvaises zones. */
function jouerDuel(niveau: number, graine: number, bruit: number, erreur: number) {
  const h = creerHasard(graine), moi = creerHasard(graine + 1e6); let e = duelNeuf(niveau), vise: number | null = null, vue: object | null = null, echanges = 0;
  for (let t = 0; t < 300 && e.phase !== 'fini'; t += PAS) {
    e = avancer(e, PAS, h);
    if (e.ouverture && vue !== e.ouverture && vise === null) vise = e.ouverture.duree * D.pic + (moi() + moi() - 1) * bruit;
    if (!e.ouverture) { vise = null; continue; }
    if (vise !== null && e.ouverture.age >= Math.max(0.35, vise)) {
      vue = e.ouverture; vise = null; echanges++;
      e = toucher(e, moi() < erreur ? fermee(e) : e.ouverture.zone, h);
      const d = dureeClip(e.echange!.action, e.echange!.version); e = reprendre(avancer(e, d, h));
    }
  }
  assert.equal(e.phase, 'fini');
  return { gagne: e.score.vainqueur === 0, echanges };
}
const taux = (niveau: number, bruit: number, erreur: number) => { const N = 600, r = Array.from({ length: N }, (_, g) => jouerDuel(niveau, g, bruit, erreur)); return { victoires: r.filter((x) => x.gagne).length / N, echanges: r.reduce((s, x) => s + x.echanges, 0) / N }; };

// Au niveau Tranquille, on peut gagner sans trop regarder (un peu plus d'une fois sur deux) : c'est un premier duel.
test('équilibre : toucher n’importe où ne suffit pas, regarder fait gagner, et un duel fait 2 à 4 échanges', () => {
  for (const n of NIVEAUX_DUEL.keys()) {
    const hasardeux = taux(n, 0.5, 0.75), attentif = taux(n, 0.5, 0.2), expert = taux(n, 0.2, 0.05);
    assert.ok(hasardeux.victoires < [0.6, 0.5, 0.45][n], `${n}, au hasard : ${hasardeux.victoires}`);
    assert.ok(attentif.victoires > 0.75, `${n}, attentif : ${attentif.victoires}`);
    assert.ok(expert.victoires > attentif.victoires, `${n}, expert : ${expert.victoires}`);
    assert.ok(attentif.echanges > 1.8 && attentif.echanges < 4, `${n} : ${attentif.echanges} échanges`);
    console.log(NIVEAUX_DUEL[n].nom, 'au hasard', hasardeux, 'attentif', attentif, 'expert', expert);
  }
});
