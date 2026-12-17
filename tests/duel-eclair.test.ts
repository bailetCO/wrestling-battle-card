// Le Cercle de Poussière (combats 3D, lot 2) : les règles du combat éclair, version 2 (retours de Corentin du 16/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES, avecGrade, trouverLutteur } from '../src/moteur/config';
import { creerHasard, type Hasard } from '../src/moteur/hasard';
import { boudins } from '../src/moteur/corps-solides';
import { clipExiste, dureeClip, imageClip, versionsDe, type Version } from '../src/moteur/clip-a-deux';
import {
  anneau, atoutsDeCarte, auBord, avancer, bouger, chanceDoree, coutPrise, couleurDe, duelNeuf, feinter, grandePrise, lus, marquer, NIVEAUX_DUEL, peutBouger, peutFeinter, reprendre,
  scenePour, STYLES_DUEL, toleranceAttaque, toleranceDefense, toucher, ZONES, zoneEnduranceDuel, zonesADefendre, type Cible, type Echange, type EtatDuel, type OptionsDuel, type Zone,
} from '../src/moteur/duel-eclair';

const D = REGLES.combat3d.duel, PAS = 1 / 60, PRISES = ZONES.flatMap((z) => [...D.zones[z]]);
const neuf = (o: OptionsDuel = {}, graine = 1) => duelNeuf(creerHasard(graine), o);
const jusqua = (e: EtatDuel, h: Hasard, ok: (x: EtatDuel) => boolean, max = 120) => { for (let t = 0; t < max && !ok(e); t += PAS) e = avancer(lus(e), PAS, h); assert.ok(ok(e), `jamais arrivé (${e.phase})`); return e; };
/** Une zone ouverte au moment voulu (part de l'ouverture). */
const ouverte = (e: EtatDuel, cible: Cible, part: number, feinte = false): EtatDuel => ({ ...e, ouverture: { cible, age: part * 2, duree: 2, feinte } });
const toujours = (v: number): Hasard => () => v;
/** L'adversaire attaque avec cette qualité : le joueur doit valider `cibles`. */
const attaque = (e: EtatDuel, qualite: Echange['qualite'], cibles: Cible[], prise = 'double-jambe', cible: Cible = 'jambes'): EtatDuel => ({
  ...e, phase: 'defense', ouverture: null, defense: { cibles, rang: 0, age: 0, duree: 1, notes: [] }, echange: { qui: 1, cible, prise, qualite, grande: false, issue: null, scene: null, evenement: null, recule: null },
});
/** Le joueur attaque une zone, puis joue sa combinaison (Corentin, 17/12/2026) : laissée passer (« sautee »), réussie (toutes ses
 *  zones au bon moment, `brillant` : au pic), ou ratée (touchée trop tôt). */
function frapper(e: EtatDuel, cible: Cible, h: Hasard, combo: 'sautee' | 'reussie' | 'brillante' | 'ratee' = 'sautee'): EtatDuel {
  e = toucher(e, cible, h);
  while (e.phase === 'signe' && e.signe?.qui === 0) {
    const c = e.signe.combo!;
    if (combo === 'sautee') { e = avancer(e, c.duree - c.age + 0.01, h); continue; }
    const but = c.duree * (combo === 'ratee' ? 0.1 : combo === 'brillante' ? D.pic : 0.95);
    e = toucher(avancer(e, but - c.age, h), c.cibles[c.rang], h);
  }
  return e;
}
/** Le joueur valide ses zones : 'brillant', 'dore', 'rouge' (trop tôt) ou 'rien' (il laisse passer). */
function defendreAvec(e: EtatDuel, notes: ('brillant' | 'dore' | 'rouge' | 'rien')[], h: Hasard = toujours(0)): EtatDuel {
  for (const n of notes) {
    const d = e.defense!; e = { ...e, defense: { ...d, age: d.duree * (n === 'brillant' ? D.pic : n === 'dore' ? 0.95 : n === 'rouge' ? 0.1 : 0.5) } };
    e = n === 'rien' ? avancer(e, d.duree, h) : toucher(e, d.cibles[d.rang], h);
    if (e.phase !== 'defense') break; // une ratée arrête la défense
  }
  return e;
}

// ---------- Les prises ----------

/** À quel instant le dos (épaules ou buste, poitrine vers le ciel) de chacun touche le sol. */
function dosAuSol(action: string, version: Version): { attaquant: number; defenseur: number } {
  const G = REGLES.combat3d.clips.gabarit, out = { attaquant: Infinity, defenseur: Infinity };
  for (let t = 0; t <= dureeClip(action, version); t += 1 / 30) {
    const im = imageClip(action, version, t, 1.25)!;
    for (const q of ['attaquant', 'defenseur'] as const) {
      const p = im[q], b = boudins(p, 0, 0, G).filter((x) => x.nom === 'buste' || x.nom === 'epaules'), bas = Math.min(...b.map((x) => Math.min(x.a[1], x.b[1]) - x.r));
      if (bas < 0.04 && -Math.sin(p.penche + (p.pieces.buste ?? 0)) * Math.cos(p.roule ?? 0) > 0.35) out[q] = Math.min(out[q], t);
    }
  }
  return out;
}
test('celui qui marque ne tombe jamais le premier sur le dos : dans aucune scène que le duel peut jouer', () => {
  for (const p of PRISES) for (const v of ['reussie', 'ecrasee', 'contree'] as const) {
    const s = scenePour(p, v, 0); if (!s) continue;
    const t = dosAuSol(s.action, s.version), meneurMarque = v === 'reussie' ? s.meneur === 0 : s.meneur === 1; // le meneur de la scène est-il celui qui marque ?
    const marqueur = (s.version === 'reussie') === true ? 'attaquant' : 'defenseur', autre = marqueur === 'attaquant' ? 'defenseur' : 'attaquant';
    assert.ok(t[marqueur] === Infinity || t[marqueur] > t[autre], `${p}, ${v} → ${s.action} ${s.version} : ${JSON.stringify(t)}`);
    if (s.version === 'reussie') assert.ok(meneurMarque, `${p}, ${v} : c’est le bon lutteur qui marque`);
  }
  // Les deux prises retirées à la demande de Corentin.
  for (const p of ['arrache', 'ceinture-arriere']) { assert.ok(!PRISES.includes(p)); assert.ok(dosAuSol(p, 'reussie').attaquant < dosAuSol(p, 'reussie').defenseur); }
});
test('chaque prise du duel : réussie sur le dos, bloquée, et au moins une riposte ; toutes les scènes existent', () => {
  assert.deepEqual([...ZONES].sort(), ['bras', 'jambes', 'taille', 'tete']);
  for (const p of PRISES) {
    assert.ok(D.prises[p], p); assert.ok(dosAuSol(p, 'reussie').defenseur < Infinity, `${p} finit sur le dos`);
    const s = (['reussie', 'bloquee', 'ecrasee', 'contree'] as const).map((v) => scenePour(p, v, 0));
    assert.ok(s[0] && s[1] && (s[2] || s[3]), p);
    for (const x of s) if (x) { assert.ok(clipExiste(x.action) && versionsDe(x.action).includes(x.version), `${x.action} ${x.version}`); assert.ok(x.de < dureeClip(x.action, x.version)); }
  }
  for (const a of ['poussee-repousser', 'poussee-rotation', 'poussee-bras']) assert.ok(clipExiste(a), a);
  assert.equal(scenePour('tour-de-hanche', 'contree', 0)!.meneur, 1); // la riposte : c'est l'autre qui soulève
});

// ---------- Attaquer ----------

test('une zone : rouge, puis dorée, brillante au bon moment, puis dorée ; l’anneau se referme sur le bon moment', () => {
  const o = (part: number) => ({ age: part * 2, duree: 2 });
  assert.deepEqual([0, 0.2, 0.35, 0.4, 0.5, D.pic, 0.8, 0.99].map((x) => couleurDe(o(x), 0.1)), ['rouge', 'rouge', 'rouge', 'dore', 'dore', 'brillant', 'dore', 'dore']);
  assert.ok(Math.abs(anneau(o(0)) - 2) < 1e-9 && Math.abs(anneau(o(D.pic)) - 1) < 1e-9 && anneau(o(0.95)) < 0.3);
});
/** L'adversaire fatigué. */
const fatigue = (e: EtatDuel, endurance = 40): EtatDuel => ({ ...e, lutteurs: [e.lutteurs[0], { ...e.lutteurs[1], endurance }] });
test('brillant : passe toujours, 1 point ; les deux épaules (3 points) : la combinaison réussie sur un lutteur fatigué ; doré : 1 point, souvent ; rouge ou zone fermée : jamais', () => {
  const frais = frapper(ouverte(neuf(), 'jambes', D.pic), 'jambes', toujours(0.999)); assert.equal(frais.echange!.issue, 'passe'); assert.deepEqual(marquer(frais).score.points, [1, 0]); assert.ok(frais.lutteurs[1].endurance < 100);
  assert.equal(frapper(ouverte(fatigue(neuf()), 'jambes', D.pic), 'jambes', toujours(0.999)).echange!.issue, 'passe', 'sans combinaison, jamais les deux épaules');
  assert.equal(frapper(ouverte(neuf(), 'jambes', D.pic), 'jambes', toujours(0.999), 'brillante').echange!.issue, 'passe', 'un lutteur frais protège son dos');
  const b = frapper(ouverte(fatigue(neuf()), 'jambes', D.pic), 'jambes', toujours(0.999), 'brillante');
  assert.equal(b.echange!.issue, 'plaque'); assert.ok(b.echange!.combo); assert.deepEqual(b.score.points, [0, 0]); assert.deepEqual(marquer(b).score.points, [3, 0]);
  const f = reprendre(b); assert.equal(f.phase, 'fini'); assert.equal(f.score.vainqueur, 0);
  assert.equal(frapper(ouverte(fatigue(neuf()), 'jambes', 0.5), 'jambes', toujours(0), 'reussie').echange!.issue, 'plaque', 'une combinaison dorée suffit, s\'il est fatigué');
  const d = frapper(ouverte(neuf(), 'bras', 0.5), 'bras', toujours(0)); assert.equal(d.echange!.issue, 'passe'); assert.deepEqual(reprendre(d).score.points, [1, 0]);
  assert.equal(frapper(ouverte(neuf(), 'bras', 0.5), 'bras', toujours(0.999)).echange!.issue, 'bloque');
  for (const [cible, part] of [['bras', 0.2], ['tete', 0.5]] as const) {
    const rate = frapper(ouverte(neuf(), 'bras', part), cible, toujours(0)), bloque = frapper(ouverte(neuf(), 'bras', part), cible, toujours(0.999));
    assert.equal(rate.echange!.qualite, 'ratee'); assert.equal(rate.echange!.issue, 'contre'); assert.deepEqual(reprendre(rate).score.points, [0, 1]); assert.equal(bloque.echange!.issue, 'bloque');
  }
});
test('la combinaison : ses zones s\'allument l\'une après l\'autre ; une autre zone ne compte pas ; touchée trop tôt, l\'attaque est ratée ; la qualité est la plus basse', () => {
  const a = toucher(ouverte(neuf(), 'jambes', D.pic), 'jambes', toujours(0.5));
  assert.equal(a.phase, 'signe'); assert.equal(a.signe!.qui, 0); assert.equal(a.signe!.combo!.cibles.length, D.combo.zones); assert.notEqual(a.signe!.combo!.cibles[0], 'jambes');
  assert.equal(peutBouger(a), false, 'pendant ma combinaison, je ne tourne pas');
  const c = a.signe!.combo!, pret = avancer(a, c.duree * 0.5 - c.age, toujours(0.5)), autre = ZONES.find((z) => z !== c.cibles[0])!;
  assert.equal(toucher(pret, autre, toujours(0.5)), pret, 'le doigt à côté ne compte pas');
  assert.equal(frapper(ouverte(neuf(), 'jambes', D.pic), 'jambes', toujours(0.999), 'ratee').echange!.qualite, 'ratee');
  assert.equal(frapper(ouverte(neuf(), 'jambes', D.pic), 'jambes', toujours(0.999), 'reussie').echange!.qualite, 'doree', 'brillante puis dorées : dorée');
  assert.equal(frapper(ouverte(neuf(), 'jambes', D.pic), 'jambes', toujours(0.999), 'brillante').echange!.qualite, 'parfaite');
});
test('la chance d’un doré baisse avec la fatigue et le niveau, jamais à zéro ni certaine', () => {
  for (let n = 0; n < NIVEAUX_DUEL.length; n++) {
    const e = neuf({ niveau: n }), l = e.lutteurs[0], avec = (k: number): EtatDuel => ({ ...e, lutteurs: [{ ...l, endurance: k }, e.lutteurs[1]] }), c = [100, 50, 10].map((k) => chanceDoree(avec(k)));
    assert.ok(c[0] > c[1] && c[1] > c[2] && c[2] >= 0.3 && c[0] <= 0.95, `${c}`); if (n) assert.ok(c[0] < chanceDoree(neuf({ niveau: n - 1 })));
  }
});
test('juste après la fermeture : bloqué, jamais contré', () => {
  const e = { ...neuf(), derniere: { cible: 'bras' as Zone, depuis: 0.1 } }; assert.equal(toucher(e, 'bras', toujours(0)).echange!.issue, 'bloque');
  assert.equal(toucher({ ...e, derniere: { cible: 'bras', depuis: D.presqueS + 0.1 } }, 'bras', toujours(0)).echange!.issue, 'contre');
});
test('l’endurance : chaque prise coûte, les grosses plus ; à bout de souffle, on ne peut plus attaquer ; en garde, elle revient', () => {
  const cout = (p: string) => coutPrise(neuf().lutteurs[0], p); assert.ok(cout('simple-jambe') < cout('double-jambe') && cout('double-jambe') < cout('souleve'));
  let e = ouverte(neuf(), 'taille', D.pic); e = toucher(e, 'taille', toujours(0)); assert.equal(e.lutteurs[0].endurance, 100 - cout('souleve'));
  const vide = { ...neuf(), lutteurs: [{ ...neuf().lutteurs[0], endurance: 5 }, neuf().lutteurs[1]] as EtatDuel['lutteurs'] }, t = frapper(ouverte(vide, 'taille', D.pic), 'taille', toujours(0));
  assert.equal(t.phase, 'garde'); assert.equal(t.faits[0].type, 'souffle'); assert.equal(zoneEnduranceDuel(vide.lutteurs[0]), 'rouge');
  assert.ok(avancer(vide, 1, toujours(0.9)).lutteurs[0].endurance > 8); assert.equal(avancer(neuf(), 1, toujours(0.9)).lutteurs[0].endurance, 100);
});
test('il comprend : la zone qu’on attaque toujours s’ouvre moins souvent et moins longtemps ; jamais deux fois de suite la même', () => {
  const h = creerHasard(3), e = { ...neuf(), attaqueDans: 999, lutteurs: [{ ...neuf().lutteurs[0], zones: ['jambes', 'jambes', 'jambes'] as Zone[] }, neuf().lutteurs[1]] as EtatDuel['lutteurs'] };
  const n: Record<string, number> = {}; let avant: Cible | null = null, x: EtatDuel = { ...e };
  for (let k = 0; k < 600; k++) { x = jusqua({ ...x, temps: 40, attaqueDans: 999, ouverture: null, repos: 0, lutteurs: e.lutteurs }, h, (y) => !!y.ouverture); const o = x.ouverture!; assert.notEqual(o.cible, avant); avant = o.cible; n[o.cible] = (n[o.cible] ?? 0) + 1; assert.equal(o.duree < NIVEAUX_DUEL[0].ouvertureS, o.cible === 'jambes'); x = { ...x, derniere: { cible: o.cible, depuis: 1 } }; }
  assert.ok(n.jambes < n.bras * 0.6, JSON.stringify(n));
});

// ---------- Les feintes ----------

test('ses feintes : jamais au premier niveau ; un éclat doré, puis la vraie zone, à un autre endroit', () => {
  assert.equal(NIVEAUX_DUEL[0].feinte, 0);
  const h = creerHasard(11); let e: EtatDuel = { ...neuf({ niveau: 2 }), attaqueDans: 999 }, vues = 0;
  for (let k = 0; k < 400 && vues < 40; k++) {
    e = jusqua({ ...e, temps: 40, ouverture: null, attaqueDans: 999, lutteurs: neuf().lutteurs }, h, (x) => !!x.ouverture); const o = e.ouverture!;
    if (!o.feinte) continue; vues++;
    e = jusqua(e, h, (x) => !x.ouverture); assert.ok(couleurDe({ age: o.duree * D.rouge + D.eclatS - 0.02, duree: o.duree }, 0.05) === 'dore'); // on a vu l'éclat doré
    const t0 = e.temps; e = jusqua(e, h, (x) => !!x.ouverture); assert.ok(t0 - e.temps < 0.4); assert.notEqual(e.ouverture!.cible, o.cible); assert.equal(e.ouverture!.feinte, false);
  }
  assert.equal(vues, 40);
  const t = frapper(ouverte(neuf(), 'bras', D.rouge + 0.03, true), 'bras', toujours(0.999)); assert.equal(t.echange!.qualite, 'ratee'); assert.ok(t.faits.some((f) => f.type === 'feinte'));
});
test('ma feinte : elle coûte ; il mord et s’ouvre tout de suite, ou il attaque plus tôt ; pas deux fois de suite', () => {
  const e = { ...neuf(), attaqueDans: 6 }, oui = feinter(e, toujours(0)), non = feinter(e, toujours(0.99));
  assert.equal(oui.lutteurs[0].endurance, 100 - D.endurance.feinte); assert.ok(oui.ouverture && !oui.ouverture.feinte); assert.equal(oui.faits[0].type, 'mord');
  assert.equal(non.ouverture, null); assert.ok(non.attaqueDans < non.repos); // il attaque avant de découvrir une autre zone
  assert.equal(peutFeinter(oui), false); assert.equal(feinter(oui, toujours(0)), oui);
});

// ---------- Se défendre ----------

test('combien de zones à défendre : 4 contre un brillant, 1 à 3 contre un doré selon la taille ; pour contrer une attaque ratée, 2 ou rien', () => {
  for (const p of PRISES) { assert.equal(zonesADefendre('parfaite', p, toujours(0)), 4); assert.equal(zonesADefendre('ratee', p, toujours(0)), 2); assert.equal(zonesADefendre('ratee', p, toujours(0.99)), 0); }
  assert.deepEqual(['simple-jambe', 'double-jambe', 'souleve'].map((p) => zonesADefendre('doree', p, toujours(0))), [1, 2, 3]);
});
test('contre un doré : tout validé, bloqué ; tout brillant, contré ; une ratée, la défense s\'arrête et il marque', () => {
  const a = (c: Cible[], n: Parameters<typeof defendreAvec>[1]) => defendreAvec(attaque(neuf(), 'doree', c), n), points = (e: EtatDuel) => reprendre(e).score.points;
  const tout = a(['bras', 'tete', 'jambes'], ['dore', 'brillant', 'dore']); assert.equal(tout.echange!.issue, 'bloque'); assert.ok(tout.terrain > 0 && tout.lutteurs[0].ascendant > 0); assert.deepEqual(points(tout), [0, 0]);
  const contre = a(['bras', 'tete'], ['brillant', 'brillant']); assert.equal(contre.echange!.issue, 'contre'); assert.deepEqual(points(contre), [1, 0]);
  for (const rate of ['rouge', 'rien'] as const) { const e = defendreAvec(attaque(neuf(), 'doree', ['bras', 'tete', 'jambes']), ['dore', rate]); assert.equal(e.phase, 'scene', rate); assert.equal(e.echange!.issue, 'passe'); assert.deepEqual(e.defense, null); assert.deepEqual(points(e), [0, 1]); }
  assert.deepEqual(points(a(['bras'], ['rien'])), [0, 1]);
});
test('contre un brillant : quatre zones sans faute, sinon elle passe ; contre une attaque ratée : deux zones pour contrer, et rien à perdre', () => {
  const q: Cible[] = ['bras', 'tete', 'jambes', 'taille'];
  assert.equal(defendreAvec(attaque(neuf(), 'parfaite', q), ['dore', 'dore', 'brillant', 'dore']).echange!.issue, 'bloque');
  assert.deepEqual(reprendre(defendreAvec(attaque(neuf(), 'parfaite', q), ['brillant', 'dore', 'rien'])).score.points, [0, 1]);
  const las = { ...neuf(), lutteurs: [{ ...neuf().lutteurs[0], endurance: 50 }, neuf().lutteurs[1]] as EtatDuel['lutteurs'] };
  const sansCombo = attaque(las, 'parfaite', q), avecCombo: EtatDuel = { ...sansCombo, echange: { ...sansCombo.echange!, combo: true } };
  assert.deepEqual(reprendre(defendreAvec(sansCombo, ['brillant', 'rien'])).score.points, [0, 1], 'sans sa combinaison : 1 point');
  assert.deepEqual(reprendre(defendreAvec(avecCombo, ['brillant', 'rien'])).score.points, [0, 3], 'avec : les deux épaules');
  assert.deepEqual(reprendre(defendreAvec(attaque(neuf(), 'ratee', ['bras', 'tete']), ['dore', 'dore'])).score.points, [1, 0]);
  assert.deepEqual(reprendre(defendreAvec(attaque(neuf(), 'ratee', ['bras', 'tete']), ['dore', 'rien'])).score.points, [0, 0]);
});
test('bouger pendant qu’il se prépare annule son attaque ; au dernier moment, il attaque dans le vide', () => {
  const e: EtatDuel = { ...neuf(), phase: 'signe', signe: { age: 0.3, duree: 1.2, plan: { cible: 'jambes', prise: 'double-jambe', grande: false } }, terrain: -0.9 }, tot = bouger(e, toujours(0.5));
  assert.equal(tot.phase, 'garde'); assert.equal(tot.signe, null); assert.ok(tot.attaqueDans > 3); assert.ok(Math.abs(tot.terrain) < 0.5); assert.equal(tot.faits[0].type, 'annule');
  const tard = bouger({ ...e, signe: { ...e.signe!, age: 1.1 } }, toujours(0.5)); assert.equal(tard.echange!.issue, 'vide'); assert.equal(tard.echange!.scene!.action, 'poussee-bras'); assert.ok(tard.lutteurs[1].endurance < tot.lutteurs[1].endurance);
  assert.deepEqual(reprendre(tard).score.points, [0, 0]); assert.equal(peutBouger(tot), false); assert.equal(bouger(tot, toujours(0)), tot);
  assert.equal(peutBouger(attaque(neuf(), 'doree', ['bras'])), false); // une fois l'attaque partie, trop tard
});
test('se défendre : le doigt sur une autre zone ne compte pas, ni entre deux zones', () => {
  const e = avancer(attaque(neuf(), 'doree', ['bras', 'tete', 'jambes']), 0.5, toujours(0));
  assert.equal(toucher(e, 'tete', toujours(0)), e); assert.equal(toucher(e, 'jambes', toujours(0)), e);
  const v = toucher(e, 'bras', toujours(0)); assert.deepEqual(v.defense!.notes, ['dore']); assert.equal(toucher(v, 'tete', toujours(0)), v, 'entre deux zones');
});
test('une stratégie bête ne gagne pas : tourner à chaque attaque, ou ne jamais attaquer ; et deux passivités ne tombent jamais ensemble', () => {
  const robot = (n: number, graine: number, f: (e: EtatDuel, h: Hasard) => EtatDuel) => { const h = creerHasard(graine); let e = neuf({ niveau: n }, graine); for (let t = 0; t < 400 && e.phase !== 'fini'; t += PAS) { const a = e.score.points; e = avancer(lus(e), PAS, h); assert.ok(e.score.points[0] === a[0] || e.score.points[1] === a[1]); if (e.phase === 'scene') e = reprendre(avancer(e, 4, h)); else if (e.phase !== 'fini') e = f(e, h); } return e.score.vainqueur === 0; };
  const part = (n: number, f: Parameters<typeof robot>[2]) => { let g = 0; for (let k = 1; k <= 300; k++) g += +robot(n, k, f); return g / 300; };
  for (const n of [1, 2]) {
    // Le même attaquant, qui ne se défend jamais : avec et sans tourner à chaque signe.
    const attaquer = (e: EtatDuel, h: Hasard) => (e.phase === 'garde' && e.ouverture && !e.ouverture.feinte && e.ouverture.age > e.ouverture.duree * 0.5 ? toucher(e, e.ouverture.cible, h) : e);
    const tourne = part(n, (e, h) => (e.phase === 'signe' ? bouger(e, h) : attaquer(e, h))), sans = part(n, attaquer);
    const attend = part(n, (e, h) => (e.phase === 'signe' && e.signe!.duree - e.signe!.age < 0.2 ? bouger(e, h) : e));
    console.log(NIVEAUX_DUEL[n].nom, 'sans défendre', sans.toFixed(2), 'en tournant', tourne.toFixed(2), '| ne jamais attaquer', attend.toFixed(2));
    assert.ok(tourne < sans + 0.3 && tourne < [0, 0.95, 0.8][n], `tourner : ${tourne}, sans : ${sans}`); assert.ok(attend < 0.15, `attendre : ${attend}`);
  }
});
test('la Grande Prise de l’adversaire peut partir ; et une vraie zone suit toujours une feinte, même s’il voulait attaquer', () => {
  const plein = { ...neuf(), attaqueDans: 0, lutteurs: [neuf().lutteurs[0], { ...neuf().lutteurs[1], ascendant: 100 }] as EtatDuel['lutteurs'] }, h = creerHasard(5);
  const e = jusqua(plein, h, (x) => x.phase === 'defense'); assert.ok(e.echange!.grande); assert.equal(e.defense!.cibles.length, 4);
  const f = avancer({ ...neuf(), vraie: true, attaqueDans: -1, repos: 0.01, derniere: { cible: 'bras', depuis: 2 } }, PAS, toujours(0.5)); assert.equal(f.phase, 'garde'); assert.ok(f.ouverture && f.ouverture.cible !== 'bras');
});
test('son attaque : il se prépare d’abord, toujours ; puis des zones à valider, jamais deux fois de suite la même', () => {
  const h = creerHasard(21); let defenses = 0;
  for (let g = 0; g < 60; g++) {
    let e = jusqua({ ...neuf({ niveau: g % 3 }, g), ouverture: null }, h, (x) => x.phase !== 'garde'); assert.equal(e.phase, 'signe');
    e = jusqua(e, h, (x) => x.phase !== 'signe'); if (e.phase !== 'defense') { assert.equal(e.phase, 'scene'); assert.equal(e.echange!.qualite, 'ratee'); continue; }
    defenses++; const c = e.defense!.cibles; assert.ok(c.length >= 1 && c.length <= 4); c.forEach((x, i) => i && assert.notEqual(x, c[i - 1]));
    assert.equal(jusqua(e, h, (x) => x.phase !== 'defense').phase, 'scene'); // sans rien faire, la défense finit toujours
  }
  assert.ok(defenses > 30);
});

// ---------- Le bord, la passivité, la Grande Prise ----------

test('au bord : la pression le sort (1 point), ou il pivote et les places s’échangent ; contre moi, le pivot me sauve', () => {
  const e = { ...neuf(), terrain: 0.9 }; assert.equal(auBord(e), 1); assert.equal(auBord(neuf()), null);
  const sorti = frapper(ouverte(e, 'pression', D.pic), 'pression', toujours(0.99)); assert.equal(sorti.echange!.issue, 'sortie'); assert.deepEqual(reprendre(sorti).score.points, [1, 0]); assert.equal(sorti.terrain, 0);
  const rate = frapper(ouverte(e, 'pression', 0.2), 'pression', toujours(0)); assert.equal(rate.echange!.issue, 'pivot'); assert.ok(rate.terrain < 0); assert.equal(rate.echange!.scene!.meneur, 1);
  assert.equal(toucher(e, 'pression', toujours(0)), e); // fermée : rien à toucher
  const moi = attaque({ ...neuf(), terrain: -0.9 }, 'doree', ['pivot'], 'poussee-repousser', 'pression');
  const sauve = defendreAvec(moi, ['dore']); assert.equal(sauve.echange!.issue, 'pivot'); assert.ok(sauve.terrain > 0); assert.equal(sauve.echange!.scene!.meneur, 0);
  assert.deepEqual(reprendre(defendreAvec(moi, ['rien'])).score.points, [0, 1]);
});
test('reculer mène au bord, plus vite contre un presseur', () => {
  const pas = (style: OptionsDuel['style']) => { let e = neuf({ style, adversaire: { atouts: neuf().lutteurs[1].atouts, style: 'technicien' } }), n = 0; while (auBord(e) !== 1 && n < 20) { e = { ...defendreAvec(attaque(e, 'doree', ['bras', 'tete']), ['dore', 'dore']) }; n++; } return n; };
  assert.ok(pas('attaquant') < pas('technicien') + 1 && pas('technicien') <= 3, `${pas('attaquant')} ${pas('technicien')}`);
});
test('passivité : 30 % du temps en garde sans attaquer, en tout ; ou trois attaques subies de suite sans marquer', () => {
  const h = toujours(0.5), limite = D.dureeS * D.passivite.part; assert.equal(limite, 13.5);
  const garde = (e: EtatDuel, s: number) => { const faits: string[] = []; for (let t = 0; t < s; t += PAS) { e = avancer({ ...e, attaqueDans: 99, ouverture: null, repos: 9, lutteurs: [e.lutteurs[0], { ...e.lutteurs[1], inactif: 0, depuis: 0 }] }, PAS, h); faits.push(...e.faits.map((f) => f.type)); e = lus(e); } return { e, faits }; };
  const a = garde(neuf(), 13); assert.ok(a.faits.includes('attentionPassivite')); assert.deepEqual(a.e.score.points, [0, 0]);
  // En cumulé : attaquer n'efface pas le temps déjà perdu, mais les premières secondes qui suivent ne comptent pas.
  const apres = reprendre(frapper(ouverte(a.e, 'bras', 0.5), 'bras', toujours(0.999))); assert.ok(apres.lutteurs[0].inactif > 6.9); assert.equal(garde(apres, 2.9).e.lutteurs[0].inactif, apres.lutteurs[0].inactif);
  assert.deepEqual(garde(apres, 11).e.score.points, [0, 1]);
  const b = garde(a.e, 7); assert.ok(b.faits.includes('passivite')); assert.deepEqual(b.e.score.points, [0, 1]);
  let e = neuf(); for (let k = 0; k < 3; k++) { assert.deepEqual(e.score.points, [0, 0]); e = reprendre(defendreAvec(attaque({ ...e, terrain: 0 }, 'doree', ['bras', 'tete']), ['dore', 'dore'])); } assert.deepEqual(e.score.points, [0, 1]); assert.equal(e.lutteurs[0].subies, 0);
  // Une attaque ratée de l'autre ne compte pas, et attaquer entre-temps remet à zéro.
  let x = neuf(); for (let k = 0; k < 4; k++) x = reprendre(defendreAvec(attaque({ ...x, terrain: 0 }, 'ratee', ['bras']), ['rien'])); assert.deepEqual(x.score.points, [0, 0]);
});
test('la Grande Prise : jauge pleine, elle passe à coup sûr, sur une grosse prise, et vide la jauge', () => {
  const e = neuf(); assert.equal(grandePrise(e, toujours(0)), e);
  const plein = { ...e, lutteurs: [{ ...e.lutteurs[0], ascendant: 100 }, e.lutteurs[1]] as EtatDuel['lutteurs'] };
  for (const v of [0, 0.99]) { const g = grandePrise(plein, toujours(v)); assert.equal(g.echange!.grande, true); assert.equal(D.prises[g.echange!.prise].taille, 'grosse'); assert.deepEqual(marquer(g).score.points, [3, 0]); assert.ok(g.lutteurs[0].ascendant < 100); }
});

// ---------- Les styles et les cartes ----------

test('les trois styles changent vraiment le duel', () => {
  const [P, C, T] = (['attaquant', 'contreur', 'technicien'] as const).map((style) => neuf({ style })); assert.equal(STYLES_DUEL.length, 3);
  assert.ok(toleranceAttaque(T) > toleranceAttaque(P)); assert.ok(toleranceDefense(C) > toleranceDefense(P)); assert.ok(coutPrise(T.lutteurs[0], 'souleve') < coutPrise(P.lutteurs[0], 'souleve'));
  const un = (e: EtatDuel) => defendreAvec(attaque(e, 'doree', ['bras', 'tete']), ['brillant', 'dore']).echange!.issue; assert.equal(un(C), 'contre'); assert.equal(un(T), 'bloque');
});
test('les cartes comptent : force, endurance et récupération, dans des limites raisonnables', () => {
  const malik = trouverLutteur(REGLES.malik.carte);
  for (const g of [1, 2, 3]) { const a = atoutsDeCarte(avecGrade(malik, g)); assert.ok(a.endurance >= 80 && a.endurance <= 130 && a.force >= 0.88 && a.force <= 1.12 && a.recuperation >= 0.75 && a.recuperation <= 1.25, JSON.stringify(a)); }
  const fort = { endurance: 120, force: 1.12, recuperation: 1.2 }; assert.ok(chanceDoree(neuf({ niveau: 2, atouts: fort })) > chanceDoree(neuf({ niveau: 2 }))); assert.equal(neuf({ atouts: fort }).lutteurs[0].endurance, 120);
});

// ---------- La fin, et l'équilibre ----------

test('au temps : le plus haut score gagne ; à égalité, point en or, le premier qui marque gagne', () => {
  const h = creerHasard(4), e = neuf(), devant = avancer({ ...e, temps: 0.01, score: { ...e.score, points: [1, 0] } }, PAS, h);
  assert.equal(devant.phase, 'fini'); assert.equal(devant.score.raison, 'temps');
  const or = avancer({ ...e, temps: 0.01 }, PAS, h); assert.equal(or.phase, 'garde'); assert.equal(or.enOr, true);
  for (const [points, part, raison] of [[[0, 0], 0.5, 'or'], [[1, 1], D.pic, 'or'], [[2, 2], 0.5, 'or']] as const) { const f = reprendre(frapper(ouverte({ ...or, score: { ...or.score, points: [...points] as [number, number] } }, 'bras', part), 'bras', toujours(0))); assert.equal(f.phase, 'fini'); assert.equal(f.score.raison, raison); }
  // Une prise partie avant la fin va au bout, puis l'arbitre tranche.
  const p = avancer(frapper(ouverte(e, 'bras', 0.5), 'bras', toujours(0)), 99, h); assert.equal(p.phase, 'scene'); assert.equal(reprendre(p).phase, 'fini');
});

/** Un joueur simulé : `oeil` (0 à 1) : sa justesse ; `style` ; il attaque, se défend, et bouge parfois. */
function partie(niveau: number, graine: number, oeil: number, style: OptionsDuel['style']) {
  const h = creerHasard(graine), moi = creerHasard(graine + 1e6), malik = atoutsDeCarte(avecGrade(trouverLutteur(REGLES.malik.carte), NIVEAUX_DUEL[niveau].grade));
  let e = duelNeuf(h, { niveau, style, adversaire: { atouts: malik, style: 'attaquant' } }), vise: number | null = null, cle: unknown = null, duree = 0;
  const bruit = () => (moi() + moi() + moi() - 1.5) * 0.9 * (1 - oeil), juste = () => moi() < 0.35 + 0.63 * oeil;
  for (let t = 0; t < 400 && e.phase !== 'fini'; t += PAS) {
    duree = t; e = lus(avancer(e, PAS, h)); assert.ok(Math.abs(e.terrain) <= 1 && e.lutteurs.every((l) => l.endurance >= 0 && l.endurance <= l.atouts.endurance));
    if (e.phase === 'scene') { const s = e.echange!.scene!; e = reprendre(avancer(e, dureeClip(s.action, s.version) - s.de, h)); continue; }
    const z = e.phase === 'defense' ? e.defense! : e.phase === 'garde' ? e.ouverture : null, id = e.phase === 'defense' ? `d${e.echanges.length}-${e.defense!.rang}` : e.ouverture && `o${e.ouverture.cible}${e.ouverture.duree}`;
    if (!z) { cle = null; if (e.phase === 'signe' && moi() < 0.004 * oeil) e = bouger(e, h); continue; }
    if (id !== cle) { cle = id; vise = z.duree * D.pic + bruit(); }
    if (z.age < Math.max(0.28, vise!)) continue;
    const cible = e.phase === 'defense' ? e.defense!.cibles[e.defense!.rang] : e.ouverture!.cible; vise = 1e9;
    if (e.phase === 'garde' && e.ouverture!.feinte && moi() < oeil) continue;
    e = toucher(e, juste() ? cible : choisir(moi, cible), h);
  }
  assert.equal(e.phase, 'fini', 'le duel finit toujours'); return { gagne: e.score.vainqueur === 0, duree, echanges: e.echanges.length, sorties: e.echanges.filter((x) => x.issue === 'sortie').length, siennes: e.echanges.filter((x) => x.qui === 1).length / e.echanges.length, plaques: e.echanges.filter((x) => x.issue === 'plaque').length, raison: e.score.raison };
}
const choisir = (h: Hasard, pas: Cible): Cible => ZONES.filter((z) => z !== pas)[Math.floor(h() * 3)];
test('équilibre : regarder et bien défendre fait gagner, plus dur à chaque niveau ; un duel reste court ; aucun style n’écrase les autres', () => {
  const N = 300, bilan = (n: number, oeil: number, s: OptionsDuel['style']) => { const r = Array.from({ length: N }, (_, g) => partie(n, g + 1, oeil, s)), m = (f: (x: (typeof r)[0]) => number) => r.reduce((a, x) => a + f(x), 0) / N; return { v: m((x) => +x.gagne), duree: m((x) => x.duree), echanges: m((x) => x.echanges), sorties: m((x) => x.sorties), siennes: m((x) => x.siennes), plaques: m((x) => x.plaques) }; };
  for (const n of NIVEAUX_DUEL.keys()) {
    const s = STYLES_DUEL.map((x) => bilan(n, 0.7, x)), debut = bilan(n, 0.25, 'technicien');
    console.log(NIVEAUX_DUEL[n].nom.padEnd(11), 'débutant', debut.v.toFixed(2), '| bon joueur', STYLES_DUEL.map((x, i) => `${x} ${s[i].v.toFixed(2)}`).join(', '), `| ${s[2].echanges.toFixed(1)} échanges, ${s[2].duree.toFixed(0)} s, sorties ${s.map((b) => b.sorties.toFixed(2)).join('/')}, attaques de l’autre ${(100 * s[2].siennes).toFixed(0)} %, plaqués ${s[2].plaques.toFixed(2)}, moyen ${bilan(n, 0.5, 'contreur').v.toFixed(2)}`);
    for (const b of s) { assert.ok(b.v > [0.85, 0.7, 0.5][n] && b.v < [1.01, 0.98, 0.94][n], `${n} : ${b.v}`); assert.ok(b.echanges > 3 && b.echanges < 8 && b.duree < 40 && b.siennes > 0.25 && b.siennes < 0.6, JSON.stringify(b)); }
    assert.ok(Math.max(...s.map((b) => b.v)) - Math.min(...s.map((b) => b.v)) < 0.2, 'styles équilibrés'); assert.ok(debut.v < s[2].v - 0.15, `débutant ${debut.v}`);
  }
});

// La lutte olympique (Corentin, 17/12/2026) : la lutte de plage reste pour le sable et en option ; au club, Malik lutte en olympique.
test('lutte olympique : 2 points la mise au sol ou le contre, 1 la sortie, 4 les deux épaules ; victoire à 10 d\'écart ; 1 min 30', () => {
  const o = (x: Partial<EtatDuel> = {}) => ({ ...neuf({ reglement: 'olympique' }), ...x });
  assert.equal(o().temps, 90); assert.equal(neuf().temps, 45, 'la plage ne change pas');
  const passe = frapper(ouverte(o(), 'jambes', D.pic), 'jambes', toujours(0.999)); assert.deepEqual(reprendre(passe).score.points, [2, 0]);
  const contre = frapper(ouverte(o(), 'bras', 0.2), 'bras', toujours(0)); assert.equal(contre.echange!.issue, 'contre'); assert.deepEqual(reprendre(contre).score.points, [0, 2]);
  const plaque = frapper(ouverte(fatigue(o()), 'jambes', D.pic), 'jambes', toujours(0.999), 'brillante'); assert.deepEqual(reprendre(plaque).score.points, [4, 0]);
  assert.equal(reprendre(plaque).phase, 'garde', 'en olympique, 4 points ne suffisent pas pour gagner');
  const dehors = { ...o(), score: { points: [8, 0] as [number, number], vainqueur: null, raison: null } };
  const fin = reprendre(frapper(ouverte(dehors, 'jambes', D.pic), 'jambes', toujours(0.999)));
  assert.equal(fin.phase, 'fini'); assert.equal(fin.score.vainqueur, 0); assert.equal(fin.score.raison, 'ecart');
  const au = avancer({ ...o(), temps: 0.01, score: { points: [3, 2], vainqueur: null, raison: null } }, PAS, creerHasard(2));
  assert.equal(au.phase, 'fini'); assert.equal(au.score.vainqueur, 0, 'au temps, le plus de points gagne');
});

// La lutte de plage près du sable (Corentin, 17/12/2026) : trois personnages déjà là la proposent.
import { LIEUX } from '../src/monde/lieux';
test('lutte de plage dans le monde : Christophe, le vieux pêcheur et Enzo Varga la proposent ; chacun a un modèle et ses phrases', () => {
  const P = D.plageMonde, tous = Object.values(LIEUX).flatMap((l) => l.objets);
  assert.deepEqual(Object.keys(P).sort(), ['port-pecheur', 'rival-sable', 'sable-christophe']);
  for (const [id, p] of Object.entries(P)) {
    assert.ok(tous.some((b) => b.id === id), `${id} est dans le monde`);
    assert.ok(p.modele && p.gagne && p.perdu && p.niveau >= 0 && p.niveau < NIVEAUX_DUEL.length, id);
  }
  for (const id of ['sable-christophe', 'port-pecheur']) assert.deepEqual(tous.find((b) => b.id === id)!.choix?.map((c) => [c.action, c.arg]), [['duelPlage', id]]);
});
