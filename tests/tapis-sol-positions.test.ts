// Les positions au sol (Corentin, 24/12/2026) : à la fin d'une prise, les deux lutteurs prennent une position qui a du sens au lieu de
// rester dans la dernière pose. 4 points : sur le dos, plaqué en travers ; 2 points : à plat ventre, tenu sur le côté ; la roulade
// ceinturée fait vraiment traverser le tapis ; on se relève par étapes ; et la sortie du tapis (debout : 1 point, prise arrêtée ; au
// sol : rien, on reprend au centre).
import { sonsDe } from '../src/moteur/tapis-libre-sons';
import { describe, it, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { dureeFichier, imageFichier, type FichierClip } from '../src/moteur/clip-fichier';
import { boudins } from '../src/moteur/corps-solides';
import type { PosePantin } from '../src/moteur/action-monde';
import type { Hasard } from '../src/moteur/hasard';
import { avancerMouvement, cheminScene, clipsEfforts, clipSol, dureePassage, mouvoir, placeDepuis, placesSol, positionAVenir, type CorpsSol, type MouvementSol } from '../src/moteur/sol-positions';
import { avancer, clipPour, distance, horlogeScene, instantPorte, margeBord, peutLancer, tapisNeuf, TAILLE_M, viseSol, type Commande, type EtatTapis, type Evenement, type Mode, type Point, type Qui } from '../src/moteur/tapis-libre';
import { etatLisible, miroir } from '../src/moteur/tapis-libre-ligne';

const C = REGLES.combat3d.tapisLibre, P = C.solPositions, PAS = 1 / 60, RIEN: Commande = { x: 0, z: 0 }, toujours = (v: number): Hasard => () => v;
const clip = (a: string) => JSON.parse(readFileSync(new URL(`../public/clips/${a}.json`, import.meta.url), 'utf8')) as FichierClip;
const pas = (e: EtatTapis, h: Hasard, c0: Commande = RIEN, c1: Commande = RIEN) => avancer(e, PAS, [c0, c1], h);
function jusqua(e: EtatTapis, h: Hasard, ok: (e: EtatTapis) => boolean, max = 20): Evenement[] {
  const ev: Evenement[] = [];
  for (let t = 0; t < max && !ok(e); t += PAS) ev.push(...pas(e, h));
  assert.ok(ok(e), `jamais arrivé (${e.phase}, ${JSON.stringify(e.sol?.corps)})`);
  return ev;
}
const face = (d: number, mode: Mode = 'libre', x = 0): EtatTapis => { const e = tapisNeuf({ mode }); e.l[0].pos = { x: x - d / 2, z: 0 }; e.l[1].pos = { x: x + d / 2, z: 0 }; return e; };
/** Le lutteur 0 réussit `id` : on s'arrête quand le combat au sol commence. */
function auSolPar(id: string, mode: Mode = 'libre'): { e: EtatTapis; ev: Evenement[] } {
  const e = face(C.attaques[id].famille === 'jambes' ? 1.45 : 1.2, mode), h = toujours(0), ev = pas(e, h, { ...RIEN, geste: id });
  ev.push(...jusqua(e, h, (x) => x.phase === 'sol')); return { e, ev };
}
/** `j` touche dans son doré (`coeur` : au milieu ; sinon au bord). */
function toucher(e: EtatTapis, j: Qui, coeur: boolean, h: Hasard = toujours(0.5)): Evenement[] {
  const ev = jusqua(e, h, (x) => peutLancer(x, j, 'sol') && viseSol(x, j, PAS) === (coeur ? 'coeur' : 'zone'), 8);
  return [...ev, ...pas(e, h, j === 0 ? { ...RIEN, geste: 'sol' } : RIEN, j === 1 ? { ...RIEN, geste: 'sol' } : RIEN)];
}
const textes = (ev: Evenement[]) => ev.filter((x) => x.texte).map((x) => x.texte), points = (ev: Evenement[]) => ev.filter((x) => x.type === 'points').map((x) => `${x.qui}+${x.n} ${x.texte}`);

// ---------- Après la chute ----------
test('4 points : il tombe sur le dos et y reste, l’autre vient se coucher en travers', () => {
  for (const id of ['tour-de-hanche', 'bras-roule', 'souleve', 'arrache']) {
    const { e, ev } = auSolPar(id), c = e.sol!.corps!;
    assert.deepEqual(points(ev), ['0+4 Projection'], id); assert.equal(c.pos, 'dos', id); assert.equal(clipSol(c), 'sol-plaque');
    assert.ok(textes(ev).includes('Sur le dos !')); assert.ok(!peutLancer(e, 0, 'sol') && !peutLancer(e, 1, 'sol'), 'personne ne touche la jauge pendant qu’il s’installe');
  }
});
test('2 points : il se tourne en tombant et finit à plat ventre, l’autre le tient sur le côté', () => {
  for (const id of ['double-jambe', 'simple-jambe', 'ceinture-arriere']) {
    const { e, ev } = auSolPar(id); assert.deepEqual(points(ev), ['0+2 Amenée au sol'], id);
    assert.equal(e.sol!.corps!.pos, 'ventre', id); assert.equal(clipSol(e.sol!.corps!), 'sol-cote');
  }
  for (const [de, vers] of Object.entries(P.ventre)) {
    const f = clip(vers), D = imageFichier(f, 'reussie', dureeFichier(f, 'reussie'))!.defenseur;
    assert.ok(dosVersLeHaut(D) > 0.6, `${vers} finit sur le ventre (${dosVersLeHaut(D).toFixed(2)})`);
    assert.ok(Math.abs(dureeFichier(f, 'reussie') - dureeFichier(clip(de), 'reussie')) < 1.2, 'à peu près la même durée que la prise');
  }
});
/** 1 : le dos vers le ciel (à plat ventre) ; -1 : le dos au tapis. */
function dosVersLeHaut(p: PosePantin): number { return Math.sin(p.penche) * Math.cos(p.roule ?? 0); }

test('sur le dos : celui du dessous sort en roulant à plat ventre et ça continue ; au cœur de sa zone, il se relève tout de suite', () => {
  const { e } = auSolPar('tour-de-hanche'), h = toujours(0.5), ev = toucher(e, 1, false);
  assert.ok(textes(ev).includes('Sorti !')); assert.equal(e.phase, 'sol'); assert.equal(e.sol!.corps!.mouv!.type, 'sortie');
  jusqua(e, h, (x) => !x.sol?.corps?.mouv, 3); assert.equal(e.sol!.corps!.pos, 'ventre'); assert.equal(e.sol!.dessus, 0); assert.deepEqual(e.score, [4, 0]);
  const f = auSolPar('tour-de-hanche').e, ev2 = toucher(f, 1, true); assert.ok(textes(ev2).includes('Debout !')); assert.equal(f.sol!.corps!.mouv!.type, 'lever');
  assert.ok(Math.abs(f.sol!.corps!.mouv!.duree - P.leverS.dos) < 1e-9); jusqua(f, h, (x) => x.phase === 'debout', 4); assert.ok(distance(f) >= P.ecartLeverM - 0.01, `${distance(f)}`); assert.deepEqual(f.score, [4, 0]);
});
test('sur le dos, lutte libre : le plaquer ne rapporte rien (la projection a déjà compté) ; pas de tombé : il revient à plat ventre, et ça continue (Corentin, 25/12/2026)', () => {
  const { e } = auSolPar('souleve'), h = toujours(0.5), jauge = e.l[0].grande, ev = toucher(e, 0, false); assert.deepEqual(points(ev), []); assert.deepEqual(e.score, [4, 0]); assert.ok(textes(ev).includes('Plaqué !')); assert.ok(e.l[0].grande > jauge);
  assert.deepEqual([sonsDe(ev, 0), sonsDe(ev, 1)].map((s) => s.map((x) => x.nom)), [['marque'], ['encaisse']], 'il s’entend');
  const c = e.sol!.corps!; assert.equal(c.mouv!.type, 'ecraser'); assert.ok(!peutLancer(e, 0, 'sol') && !peutLancer(e, 1, 'sol'));
  const suite = jusqua(e, h, (x) => x.sol?.corps?.mouv?.type === 'sortie', 4); assert.ok(e.sol!.age < C.sol.maxS); assert.ok(textes(suite).includes('À plat ventre'));
  assert.deepEqual(points(toucher(e, 0, false)), ['0+2 Ceinture']); assert.deepEqual(e.score, [6, 0]);
});
test('à plat ventre : la ceinture en pont le fait passer par-dessus lui, en avançant peu, puis il le tient de l’autre côté', () => {
  const { e } = auSolPar('simple-jambe'), h = toujours(0.5), c = e.sol!.corps!, avant = { ...c.place }, ev = toucher(e, 0, false);
  assert.deepEqual(points(ev), ['0+2 Ceinture']); assert.equal(e.sol!.corps!.mouv!.type, 'ceinture');
  let loin = 0, pire = 0, p = e.l.map((l) => ({ ...l.pos }));
  while (c.mouv) { pas(e, h); e.l.forEach((l, i) => { pire = Math.max(pire, Math.hypot(l.pos.x - p[i].x, l.pos.z - p[i].z)); }); p = e.l.map((l) => ({ ...l.pos })); }
  const apres = c; loin = Math.hypot(apres.place.x - avant.x, apres.place.z - avant.z);
  assert.ok(loin > 0.4 && loin <= 0.6, `ils ont avancé de ${loin.toFixed(2)} m`); assert.ok(pire < 0.06, `sans saut (${(pire * 100).toFixed(1)} cm par image)`); assert.equal(apres.place.cote, -avant.cote); assert.equal(apres.pos, 'ventre');
});
test('la ceinture est un vrai pont : hanches hautes, genoux pliés, pieds au tapis, les bras autour de la taille ; l’autre passe dessus, le ventre vers le ciel', () => {
  const f = clip('sol-ceinture'), D = dureeFichier(f, 'reussie'), T = TAILLE_M, G = REGLES.combat3d.clips.gabarit; assert.ok(D <= 1.8, `${D} s`);
  const p = imageFichier(f, 'reussie', D / 2)!, A = boudins(p.attaquant, 0, 0, G), B = boudins(p.defenseur, p.ecart, Math.PI, G), b = (l: typeof A, n: string) => l.find((x) => x.nom === n)!, h = (l: typeof A, n: string) => (b(l, n).a[1] + b(l, n).b[1]) / 2 * T;
  assert.ok(h(A, 'bassin') > 0.4 && h(A, 'bassin') > h(A, 'epaules') + 0.15, `bassin ${h(A, 'bassin').toFixed(2)} m, épaules ${h(A, 'epaules').toFixed(2)} m`);
  for (const c of ['Gauche', 'Droit']) { assert.ok((Math.min(b(A, 'pied' + c).a[1], b(A, 'pied' + c).b[1]) - b(A, 'pied' + c).r) * T < 0.06, `pied ${c} au tapis`); assert.ok(p.attaquant.pieces['tibia' + c] > 1.2, `genou ${c} plié`); }
  assert.ok(dosVersLeHaut(p.attaquant) < -0.7 && dosVersLeHaut(p.defenseur) < -0.7, 'les deux le ventre vers le ciel'); assert.ok(h(B, 'bassin') > h(A, 'bassin') && h(B, 'epaules') > h(A, 'epaules'), 'l’autre est au-dessus');
  const m = (c: string) => b(A, 'avantBras' + c).b; assert.ok(Math.hypot(...m('Gauche').map((x, i) => x - m('Droit')[i])) * T < 0.15, 'les mains jointes'); assert.ok(m('Gauche')[1] * T > h(B, 'epaules'), 'sur le ventre de l’autre');
});
test('Folkstyle : la bascule (au cœur de la zone) met sur le dos, se dégager le ramène à plat ventre, le renversement échange les places', () => {
  const { e } = auSolPar('double-jambe', 'folk'), h = toujours(0.5); toucher(e, 0, true); assert.equal(e.sol!.corps!.mouv!.type, 'basculer');
  jusqua(e, h, (x) => !x.sol!.corps!.mouv, 3); assert.equal(e.sol!.corps!.pos, 'dos'); assert.notEqual(e.sol!.danger, null);
  assert.ok(textes(toucher(e, 1, false)).includes('Dégagé !')); jusqua(e, h, (x) => !x.sol!.corps!.mouv, 3); assert.equal(e.sol!.corps!.pos, 'ventre');
  const { e: f } = auSolPar('double-jambe', 'folk'); f.sol!.age = 4; assert.deepEqual(points(toucher(f, 1, true)), ['1+2 Renversement']); assert.equal(f.sol!.corps!.mouv!.type, 'switch'); assert.equal(f.sol!.dessus, 1);
});

test('lutte libre : projeté sur le dos et pas plaqué à temps, il revient à plat ventre, sans point', () => {
  const { e } = auSolPar('tour-de-hanche'), h = toujours(0.5), score = [...e.score], ev = jusqua(e, h, (x) => x.sol?.corps?.mouv?.type === 'sortie', 6);
  assert.ok(Math.abs(e.sol!.age - P.retourVentreS) < 0.05); assert.ok(textes(ev).includes('À plat ventre')); assert.deepEqual(points(ev), []); assert.deepEqual(e.score, score);
  jusqua(e, h, (x) => !x.sol!.corps!.mouv, 3); assert.equal(e.sol!.corps!.pos, 'ventre'); assert.equal(e.sol!.dessus, 0);
  assert.ok(P.retourVentreS > P.installeS + 2, 'le temps de le plaquer');
});

// ---------- La sortie du tapis ----------
describe('la sortie du tapis (Corentin, 24 et 25/12/2026)', () => {
  /** Une prise aux jambes réussie qui pousse le défenseur dehors : il est à `marge` mètres du bord. */
  const auBord = (marge: number, id = 'double-jambe') => { const e = face(1.45), R = e.l[1].pos.x + margeBord(e.l[1]); e.l[1].pos = { x: R - marge, z: 0 }; e.l[0].pos = { x: R - marge - 1.45, z: 0 }; const h = toujours(0), ev = pas(e, h, { ...RIEN, geste: id }); return { e, h, ev }; };
  it('debout, tout au bord : la prise lancée dedans fait sortir l’un des deux, elle compte, puis retour au centre debout (Corentin, 25/12/2026)', () => {
    for (const id of ['simple-jambe', 'double-jambe']) {
      const { e, h, ev } = auBord(0.1, id); ev.push(...jusqua(e, h, (x) => x.phase === 'replace'));
      assert.deepEqual(points(ev), ['0+2 Amenée au sol'], 'les points de la prise, pas celui de la sortie'); assert.deepEqual(e.score, [2, 0]); assert.ok(textes(ev).includes('Hors du tapis'));
      jusqua(e, h, (x) => x.phase === 'debout', 12); assert.ok(Math.abs(e.l[0].pos.x + e.l[1].pos.x) < 0.2 && Math.abs(distance(e) - C.depart.ecartM) < 0.1, 'au centre');
    }
  });
  /** La prise `id` avance jusqu'à la seconde `t` du clip, loin du bord ; puis tout le tapis glisse : le lutteur le plus à droite est dehors. */
  const horsA = (id: string, t: number, qui: 0 | 1, mode: 'libre' | 'folk' = 'libre') => {
    const e = face(C.attaques[id].famille === 'jambes' ? 1.45 : 1.2, mode), h = toujours(0), ev = pas(e, h, { ...RIEN, geste: id }); ev.push(...jusqua(e, h, (x) => x.phase === 'scene'));
    const s = e.scene!, clip = () => horlogeScene(s.action, s.version, s.age, s.de, s.jusqua, s.lent).tClip;
    ev.push(...jusqua(e, h, () => clip() >= t, 8)); assert.equal(e.phase, 'scene');
    // Le bord est mis juste entre les deux du bon côté.
    const [a, b] = cheminScene(s).places, L = Math.hypot(b.x - a.x, b.z - a.z), R = C.tapis.rayonM, u = qui === 0 ? { x: (a.x - b.x) / L, z: (a.z - b.z) / L } : { x: (b.x - a.x) / L, z: (b.z - a.z) / L };
    const cible = R - C.tapis.piedM + 0.06, p = qui === 0 ? a : b, dx = u.x * cible - p.x, dz = u.z * cible - p.z; s.milieu = { x: s.milieu.x + dx, z: s.milieu.z + dz };
    const avant = [...e.score]; ev.length = 0; ev.push(...jusqua(e, h, (x) => x.phase === 'replace', 6));
    return { e, ev, gain: e.score.map((x, i) => x - avant[i]) };
  };
  it('une prise réussie compte, quel que soit l’instant de la sortie et celui qui sort', () => {
    for (const id of ['souleve', 'tour-de-hanche', 'double-jambe', 'simple-jambe']) for (const qui of [0, 1] as const) for (const t of [1.3, instantPorte(clipPour(id, 'reussie'), 'reussie') + 0.1]) {
      const { ev, gain, e } = horsA(id, t, qui), nom = `${id}, ${qui} sort à ${t}`;
      assert.deepEqual(gain, [C.attaques[id].points, 0], nom); assert.ok(!points(ev).some((x) => x.includes('Sortie')), nom); assert.ok(textes(ev).includes('Hors du tapis'), nom); assert.equal(e.phase, 'replace', nom); assert.equal(e.replace!.sol, null, nom);
    }
  });
  it('en Folkstyle aussi, la prise compte (3 points), et l’on reprend au sol, celui qui l’a réussie dessus', () => {
    const { gain, e } = horsA('tour-de-hanche', 1.3, 0, 'folk'); assert.deepEqual(gain, [3, 0]); assert.equal(e.replace!.sol, 0);
  });
  it('une attaque arrêtée garde la règle du 24/12 : celui qui sort donne 1 point, et le passage derrière ne compte pas', () => {
    for (const [tirages, version] of [[[0.99, 0.99], 'bloquee'], [[0.99, C.auto.contre + 0.01], 'ecrasee']] as const) for (const qui of [0, 1] as const) {
      const e = face(1.45), L = [...tirages], h = () => L.shift() ?? 0.5, ev = pas(e, h, { ...RIEN, geste: 'double-jambe' }); ev.push(...jusqua(e, h, (x) => x.phase === 'scene')); const s = e.scene!; assert.equal(s.version, version);
      const p = cheminScene(s).places[qui], R = C.tapis.rayonM - C.tapis.piedM + 0.06; s.milieu = { x: s.milieu.x + (qui === 0 ? -R : R) - p.x, z: s.milieu.z - p.z };
      ev.push(...jusqua(e, h, (x) => x.phase === 'replace', 6)); assert.deepEqual(points(ev), [`${1 - qui}+1 Sortie du tapis`], `${version}, ${qui} sort`);
    }
  });
  it('loin du bord, la même prise donne ses points et continue au sol', () => {
    const { e, h, ev } = auBord(3); ev.push(...jusqua(e, h, (x) => x.phase !== 'debout' && x.phase !== 'scene')); assert.deepEqual(points(ev), ['0+2 Amenée au sol']); assert.equal(e.phase, 'sol');
  });
  it('une prise qui sort quand le temps est déjà écoulé compte, et la période finit tout de suite, sans « Luttez ! » à 0:00', () => {
    const { e, h, ev } = auBord(0.1, 'simple-jambe'); ev.push(...jusqua(e, h, (x) => x.phase === 'scene')); e.temps = 0.05; ev.push(...jusqua(e, h, (x) => x.phase === 'replace')); assert.deepEqual(points(ev), ['0+2 Amenée au sol']);
    assert.equal(e.periode, 2); assert.ok(e.temps > 0); assert.ok(!jusqua(e, h, (x) => x.phase === 'debout', 12).some((x) => /période/.test(x.texte ?? '')), 'une seule annonce');
  });
  it('une prise où personne ne tombe (tête claquée) : le bord compte jusqu’à la fin du geste', () => {
    const e = face(1.1), R = e.l[0].pos.x - margeBord(e.l[0]), h = toujours(0), ev: Evenement[] = []; e.l[0].pos = { x: R + 0.59, z: 0 }; e.l[1].pos = { x: R + 1.69, z: 0 };
    ev.push(...pas(e, h, { ...RIEN, geste: 'snap' }), ...jusqua(e, h, (x) => x.phase === 'scene', 2), ...jusqua(e, h, (x) => x.phase !== 'scene', 4)); assert.deepEqual(points(ev), ['1+1 Sortie du tapis']);
  });
  it('au sol : une roulade qui sort du cercle ne donne aucun point de sortie, le combat reprend debout au centre', () => {
    const { e } = auSolPar('simple-jambe'), h = toujours(0.5), c = e.sol!.corps!, R = e.l[1].pos.x + margeBord(e.l[1]);
    // La ceinture avance peu : celui qui tient est tout juste dans le cercle, l'autre retombe dehors.
    c.place = { x: -R + 0.51, z: 0, cap: 0, cote: 1 }; [e.l[0].pos, e.l[1].pos] = placesSol({ dessus: 0, ...c }); assert.ok(e.l.every((l) => margeBord(l) > 0), 'dedans au départ');
    const avant = [...e.score], ev = toucher(e, 0, false); let t = 0;
    while (e.phase === 'sol' && t < 3) { ev.push(...pas(e, h)); t += PAS; }
    assert.equal(e.phase, 'replace', 'ils sont sortis'); assert.ok(!points(ev).some((x) => x.includes('Sortie'))); assert.equal(e.score[1], avant[1]);
    assert.ok(points(ev).every((x) => x === '0+2 Ceinture'));
  });
});

// ---------- Se relever ----------
test('se relever prend du temps, plus long depuis le dos, et l’arbitre relève pareil', () => {
  assert.ok(P.leverS.dos > P.leverS.ventre && P.leverS.ventre > P.leverS.quatre); assert.ok(C.replacement.leverDosS > C.replacement.leverS);
  const { e } = auSolPar('tour-de-hanche'), h = toujours(0.5); e.sol!.age = C.sol.maxS - 0.01; jusqua(e, h, (x) => x.phase === 'replace', 3); assert.equal(e.replace!.leve, C.replacement.leverDosS);
  const ou = e.l.map((l) => ({ ...l.pos })); for (let t = 0; t < C.replacement.leverDosS - 0.1; t += PAS) pas(e, h); assert.deepEqual(e.l.map((l) => l.pos), ou, 'ils ne marchent pas avant d’être debout');
});
test('les étapes du relevé : couché, sur les mains, à quatre pattes, à genoux, une jambe, debout ; le bassin monte toujours', () => {
  const f = clip('sol-lever'), T = P.affichage.etapes, B = REGLES.combat3d.clips.gabarit.pivots.bassin, h = T.map((t) => { const p = imageFichier(f, 'reussie', t)!.attaquant; return p.haut + B * Math.cos(p.penche); });
  assert.ok(Math.abs(T.at(-1)! - dureeFichier(f, 'reussie')) < 0.02); for (let i = 3; i < h.length; i++) assert.ok(h[i] >= h[i - 1] - 0.03, `étape ${i} : ${h.map((x) => x.toFixed(2))}`); assert.ok(h.at(-1)! > h[0] + 0.25);
});

// ---------- Les scènes s'enchaînent ----------
const T = TAILLE_M, GABARIT = REGLES.combat3d.clips.gabarit, BASSIN = GABARIT.pivots.bassin;
test('chaque passage commence et finit exactement dans une position tenue : rien ne saute', () => {
  const pose = (a: string, t: number) => { const f = clip(a), x = imageFichier(f, 'reussie', t < 0 ? dureeFichier(f, 'reussie') : t)!; return [x.attaquant, x.defenseur] as const; };
  const ecart = (p: PosePantin, q: PosePantin) => Math.max(Math.abs(p.haut - q.haut) * T, Math.abs(p.penche - q.penche) * 0.1, ...['jambeGauche', 'jambeDroite', 'tibiaGauche', 'tibiaDroit', 'buste'].map((n) => Math.abs((p.pieces[n] ?? 0) - (q.pieces[n] ?? 0)) * 0.1));
  for (const [nom, M] of Object.entries(P.mouvements)) {
    const depart = nom === 'sortie' || nom === 'ecraser' ? 'dos' : 'ventre', [a0, d0] = pose(M.clip, 0), [ba, bd] = pose(P.boucles[depart], 0);
    assert.ok(ecart(a0, ba) < 0.08 && ecart(d0, bd) < 0.08, `${nom} part de « ${depart} » (${ecart(a0, ba).toFixed(3)}, ${ecart(d0, bd).toFixed(3)})`);
    const s: CorpsSol = { pos: depart, place: { x: 0, z: 0, cap: 0.4, cote: 1 }, mouv: null }; mouvoir(s, nom as MouvementSol); assert.ok(Math.abs(s.mouv!.duree - dureePassage(nom as MouvementSol, depart)) < 1e-9);
    const juste = () => placesSol({ dessus: M.echange ? 1 : 0, ...s }); s.mouv!.age = s.mouv!.duree - 1e-6; const fin = juste(); assert.equal(avancerMouvement(s, 1e-3), nom); const apres = placesSol({ dessus: M.echange ? 1 : 0, ...s });
    for (const i of [0, 1]) assert.ok(Math.hypot(fin[i].x - apres[i].x, fin[i].z - apres[i].z) < 0.09, `${nom}, lutteur ${i} : ${Math.hypot(fin[i].x - apres[i].x, fin[i].z - apres[i].z).toFixed(3)} m`);
  }
});
test('personne ne s’enfonce dans le tapis ni ne flotte, dans toutes les scènes du sol', () => {
  const noms = [...Object.values(P.boucles), ...Object.values(P.mouvements).map((x) => x.clip), ...clipsEfforts(), 'sol-lever'];
  for (const a of new Set(noms)) {
    const f = clip(a), D = dureeFichier(f, 'reussie');
    for (let t = 0; t <= D; t += 0.05) for (const k of ['attaquant', 'defenseur'] as const) {
      if (a === 'sol-lever' && k === 'defenseur') continue;
      const p = imageFichier(f, 'reussie', t)![k], bas = Math.min(...boudins(p, 0, 0, GABARIT).flatMap((b) => [b.a[1] - b.r, b.b[1] - b.r])) * T;
      assert.ok(bas > -0.035, `${a}, ${k}, ${t.toFixed(2)} s : ${(bas * 100).toFixed(1)} cm`);
    }
  }
});
test('le côté : l’autre est mis du côté où il se trouve déjà, et les places sont les bassins des scènes', () => {
  for (const cap of [0, 1, 2.5, -2]) for (const cote of [1, -1] as const) {
    const s: CorpsSol = { pos: 'ventre', place: { x: 1, z: -0.5, cap, cote }, mouv: null }, l = placesSol({ dessus: 0, ...s });
    assert.deepEqual(placeDepuis(l, 0, cap).cote, cote); assert.ok(Math.hypot(l[1].x - 1, l[1].z + 0.5) < 1e-9); const d = Math.hypot(l[0].x - l[1].x, l[0].z - l[1].z); assert.ok(d > 0.2 && d < 1, `${d}`);
  }
  assert.ok(BASSIN > 0.3);
});

// ---------- En ligne ----------
test('en ligne : la position au sol voyage, se retourne comme le reste du tapis, et un état abîmé est refusé', () => {
  const { e } = auSolPar('tour-de-hanche'), s = JSON.parse(JSON.stringify(e)) as EtatTapis; assert.ok(etatLisible(s));
  const m = miroir(s), c = e.sol!.corps!.place, d = m.sol!.corps!.place; assert.ok(Math.abs(d.x + c.x) < 1e-9 && Math.abs(d.z + c.z) < 1e-9 && d.cote === c.cote); assert.equal(m.sol!.dessus, 1);
  const r = miroir(m).sol!.corps!.place; assert.ok(Math.abs(r.x - c.x) < 1e-9 && Math.abs(Math.sin(r.cap - c.cap)) < 1e-9 && Math.cos(r.cap - c.cap) > 0.99);
  const [a, b] = placesSol({ dessus: m.sol!.dessus, ...m.sol!.corps! }), v = placesSol({ dessus: e.sol!.dessus, ...e.sol!.corps! }), proche = (p: Point, q: Point) => Math.hypot(p.x + q.x, p.z + q.z) < 1e-6; assert.ok(proche(a, v[1]) && proche(b, v[0]), 'les deux téléphones voient la même scène');
  assert.ok(!etatLisible({ ...s, sol: { ...s.sol, corps: { pos: 'debout', place: c, mouv: null } } } as unknown as EtatTapis)); assert.ok(horlogeScene('double-jambe', 'reussie', 0, 0, 1, false).tClip >= 0);
});

test('l’écran annonce la position qui vient : « Plaquer » seulement s’il va rester sur le dos', () => {
  const s: CorpsSol = { pos: 'dos', place: { x: 0, z: 0, cap: 0, cote: 1 }, mouv: null };
  assert.equal(positionAVenir(s), 'dos');
  mouvoir(s, 'sortie'); assert.deepEqual([s.pos, positionAVenir(s)], ['dos', 'ventre']);
  while (s.mouv) avancerMouvement(s, 1 / 60);
  assert.equal(positionAVenir(s), 'ventre'); mouvoir(s, 'basculer'); assert.equal(positionAVenir(s), 'dos');
});

test('le tombé : basculé sur le dos s’il était à plat ventre, tenu le temps que l’arbitre compte, chrono arrêté, puis c’est fini', () => {
  for (const [prise, mode, points] of [['simple-jambe', 'libre', 4], ['tour-de-hanche', 'libre', 4], ['simple-jambe', 'folk', 7]] as const) {
    const { e } = auSolPar(prise, mode), h = toujours(0), nom = `${prise}, ${mode}`, ev: Evenement[] = [];
    for (let t = 0; t < 15 && e.sol?.tombe === undefined; t += PAS) { e.l[1].endurance = 1; ev.push(...pas(e, h, peutLancer(e, 0, 'sol') ? { ...RIEN, geste: 'sol', vise: mode === 'folk' ? 'coeur' : 'zone' } : RIEN)); }
    assert.ok(e.sol?.tombe !== undefined, `${nom} : pas de tombé`);
    assert.equal(e.phase, 'sol'); assert.equal(positionAVenir(e.sol!.corps!), 'dos', nom); assert.ok(ev.some((x) => x.texte === 'Tombé !')); assert.ok(!ev.some((x) => x.type === 'fin'));
    const temps = e.temps, suite: Evenement[] = []; let dos = 0;
    for (const j of [0, 1] as Qui[]) assert.ok(!peutLancer(e, j, 'sol'), nom);
    assert.ok(etatLisible(JSON.parse(JSON.stringify(e)))); assert.equal(miroir(e).sol!.tombe, e.sol!.tombe);
    while ((e.phase as string) !== 'fin') { suite.push(...pas(e, h, { ...RIEN, geste: 'sol' }, { ...RIEN, geste: 'sol' })); if (e.phase === 'sol' && e.sol!.corps!.pos === 'dos' && !e.sol!.corps!.mouv) dos += PAS; }
    assert.ok(dos > P.tombeS - 0.05, `${nom} : tenu ${dos.toFixed(2)} s sur le dos`); assert.equal(e.temps, temps, 'le chrono est arrêté');
    assert.deepEqual([e.gagnant, e.fin, e.score[0]], [0, 'tombe', points], nom); assert.equal(suite.filter((x) => x.type === 'fin').length, 1); assert.ok(!suite.some((x) => x.type === 'points'));
  }
});
test('le tombé donné à la dernière seconde compte : la fin du temps ne le remplace pas', () => {
  const { e } = auSolPar('tour-de-hanche'), h = toujours(0);
  while (!peutLancer(e, 0, 'sol')) pas(e, h);
  e.l[1].endurance = 1; e.temps = PAS / 2; pas(e, h, { ...RIEN, geste: 'sol', vise: 'zone' });
  assert.ok(e.sol?.tombe !== undefined); jusqua(e, h, (x) => x.phase === 'fin'); assert.equal(e.fin, 'tombe');
});
test('Folkstyle : une fois échappé, le temps pour se relever ne compte plus comme du contrôle', () => {
  const { e } = auSolPar('simple-jambe', 'folk'), h = toujours(0.5); while (!peutLancer(e, 1, 'sol')) pas(e, h);
  const ev: Evenement[] = []; for (let t = 0; t < 12 && e.sol?.corps?.mouv?.type !== 'lever'; t += PAS) ev.push(...pas(e, h, RIEN, peutLancer(e, 1, 'sol') ? { ...RIEN, geste: 'sol', vise: 'zone' } : RIEN));
  assert.ok(points(ev).includes('1+1 Échappement')); const avant = [...e.controle]; jusqua(e, h, (x) => x.phase !== 'sol', 5); assert.deepEqual(e.controle, avant);
});
