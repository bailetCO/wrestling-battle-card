// La séquence officielle de mesure du Tapis Libre (Corentin, 22/12/2026, lot F2.2) : 90 s de lutte libre pilotées par le script,
// toujours identiques, découpées en neuf tranches notées par le directeur créatif. Chaque tranche doit montrer ce que dit la grille.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { avancer, curseurSol, margeBord, distance, zoneSol, type Evenement, type Phase } from '../src/moteur/tapis-libre';
import { avancerMesure, commandesMesure, etatMesure, hasardMesure, jouerMesure, sequenceNeuve, TRANCHES_MESURE } from '../src/moteur/tapis-libre-mesure';

const C = REGLES.combat3d.tapisLibre, M = C.mesure, PAS = 1 / 60;
interface Image { t: number; phase: Phase; x: [number, number]; z: [number, number]; allure: [number, number]; vers: [number, number]; marge: number; d: number; sprawl: boolean; lent: boolean | null; titre: string | null; /** Au sol : le curseur et les deux zones dorées (centre, largeur), tels que la page les dessine, puis l'horloge du sol. */ jauge: number[] | null }
/** La séquence jouée comme la page la joue, pas à pas : le journal et une image de chaque pas. */
function derouler() {
  const e = etatMesure(), s = sequenceNeuve(e), journal: { t: number; ev: Evenement }[] = s.depart.map((ev) => ({ t: 0, ev })), images: Image[] = [];
  let pas = 0;
  while (!s.fini) {
    const ev = avancer(e, PAS, commandesMesure(s, e), hasardMesure(s));
    avancerMesure(s, e, ev, PAS); pas++;
    for (const x of ev) journal.push({ t: s.t, ev: x });
    const [a, b] = e.l;
    images.push({ t: s.t, phase: e.phase, x: [a.pos.x, b.pos.x], z: [a.pos.z, b.pos.z], allure: [a.allure, b.allure], vers: [a.vers, b.vers], marge: Math.min(margeBord(a), margeBord(b)), d: distance(e), sprawl: a.geste?.id === 'sprawl', lent: e.scene ? e.scene.lent ?? false : null, titre: e.scene?.titre ?? null,
      jauge: e.phase === 'sol' ? [curseurSol(e.sol!), zoneSol(e, 0).centre, zoneSol(e, 0).largeur, zoneSol(e, 1).centre, zoneSol(e, 1).largeur, e.sol!.age] : null });
  }
  return { e, s, journal, images, pas };
}
const R = derouler();
/** Les événements (ou les images) d'une tranche, dans sa fenêtre de temps. */
const tranche = (id: string) => { const T = TRANCHES_MESURE.find((x) => x.id === id)!; return { T, ev: R.journal.filter((x) => x.t > T.debutS && x.t <= T.finS).map((x) => x.ev), im: R.images.filter((x) => x.t > T.debutS && x.t <= T.finS) }; };
const scenes = (ev: Evenement[]) => ev.filter((x) => x.type === 'scene').map((x) => `${x.texte} ${x.sous} ${x.qui}`);
const points = (ev: Evenement[]) => ev.filter((x) => x.type === 'points').map((x) => `${x.qui}+${x.n} ${x.texte}`);
const annonces = (ev: Evenement[]) => ev.filter((x) => x.type === 'annonce').map((x) => `${x.texte}${x.sous ? ` · ${x.sous}` : ''}${x.qui !== undefined ? ` (${x.qui})` : ''}`);
/** Le sol amené par la prise se termine sans retournement : l'arbitre relève, retour au centre, signal, « Luttez ! », tout dans la tranche. */
function arbitreRamene(ev: Evenement[]) {
  assert.ok(!points(ev).some((x) => x.includes('Retournement')), 'pas de retournement');
  const a = annonces(ev), i = a.indexOf('Debout ! · L’arbitre relève les lutteurs');
  assert.ok(i >= 0, `l’arbitre relève (${a.join(' / ')})`);
  assert.ok(a.indexOf('Luttez !') > i, 'puis « Luttez ! »');
  assert.ok(ev.some((x) => x.type === 'centre'), 'retour au centre');
}

describe('Tapis Libre : la séquence de mesure (lot F2.2)', () => {
  it('les neuf tranches de la grille, de 8 à 12 s chacune, couvrent les 90 s sans trou', () => {
    assert.deepEqual(TRANCHES_MESURE.map((x) => x.nom), ['Garde', 'Marche et recul', 'Déplacements circulaires', 'Réactivité et feintes', 'Double jambe', 'Simple jambe', 'Tour de hanche', 'Sprawl et contre', 'Passage au sol']);
    TRANCHES_MESURE.forEach((x, i) => { assert.equal(x.debutS, i === 0 ? 0 : TRANCHES_MESURE[i - 1].finS); assert.ok(x.finS - x.debutS >= 8 && x.finS - x.debutS <= 12); });
    assert.equal(TRANCHES_MESURE.at(-1)!.finS, M.dureeS);
  });

  it('deux séquences jouées donnent exactement le même journal, les mêmes positions et le même score', () => {
    const a = jouerMesure(), b = jouerMesure();
    assert.deepEqual(a.journal, b.journal);
    assert.deepEqual(a.score, b.score);
    assert.deepEqual(a.etat, b.etat);
    // Et la séquence de la page (pas à pas) est la même que celle de jouerMesure.
    assert.deepEqual(R.journal, a.journal);
    assert.deepEqual(R.e.l.map((l) => l.pos), a.etat.l.map((l) => l.pos));
  });

  it('aucun Math.random : tout le hasard passe par hasardMesure', () => {
    const vrai = Math.random;
    Math.random = () => { throw new Error('Math.random appelé'); };
    try { assert.deepEqual(jouerMesure().score, R.e.score); } finally { Math.random = vrai; }
  });

  it('elle dure 90 s de jeu (5 400 pas de 1/60 s) et finit, sans fin de combat avant', () => {
    assert.equal(R.pas, Math.round(M.dureeS / PAS));
    assert.ok(R.s.fini); assert.ok(Math.abs(R.s.t - M.dureeS) < 1e-6); assert.equal(R.s.tranche, TRANCHES_MESURE.length - 1);
    assert.ok(R.images.every((x) => x.phase !== 'fin'), 'jamais de phase « fin »');
    assert.ok(!R.journal.some((x) => x.ev.type === 'fin'));
    assert.ok(R.e.temps > 0 && R.e.periode === 1, 'la période n’est pas finie');
    assert.deepEqual(commandesMesure(R.s, R.e), [{ x: 0, z: 0 }, { x: 0, z: 0 }], 'finie : plus aucune commande');
  });

  it('le départ : le coup d’envoi, puis « Luttez ! »', () => {
    assert.deepEqual(R.journal[0], { t: 0, ev: { type: 'signal' } });
    const luttez = R.journal.find((x) => x.ev.texte === 'Luttez !')!;
    assert.ok(Math.abs(luttez.t - C.replacement.signalS) < 0.05);
  });

  it('0–8 s, garde : face à face, immobiles, rien ne se passe', () => {
    const { ev, im } = tranche('garde');
    assert.deepEqual(scenes(ev), []); assert.deepEqual(points(ev), []);
    assert.ok(im.every((x) => x.allure[0] === 0 && x.allure[1] === 0 && Math.abs(x.d - C.depart.ecartM) < 1e-9));
  });

  it('8–17 s, marche et recul : le lutteur 0 avance puis recule, le lutteur 1 recule puis avance', () => {
    const { ev, im } = tranche('marche');
    assert.deepEqual(scenes(ev), []); assert.deepEqual(points(ev), []); assert.deepEqual(annonces(ev), []);
    const avance0 = im.findIndex((x) => x.vers[0] > 0.3), recule0 = im.findIndex((x) => x.vers[0] < -0.3);
    const recule1 = im.findIndex((x) => x.vers[1] < -0.3), avance1 = im.findIndex((x) => x.vers[1] > 0.3);
    assert.ok(avance0 >= 0 && recule0 > avance0, 'le lutteur 0 avance, puis recule');
    assert.ok(recule1 >= 0 && avance1 > recule1, 'le lutteur 1 recule, puis avance');
    const xMax = Math.max(...im.map((x) => x.x[0]));
    assert.ok(xMax - im[0].x[0] > M.marche.ecartM * 0.9, `il marche vraiment (${xMax.toFixed(2)})`);
    assert.ok(im.every((x) => Math.abs(x.d - C.depart.ecartM) < 0.05), 'à distance de garde');
    assert.ok(Math.abs(im.at(-1)!.x[0] - im[0].x[0]) < 0.05, 'revenu à sa place');
  });

  it('17–27 s, déplacements circulaires : les deux tournent autour du centre à ~2 m', () => {
    const { T, ev, im } = tranche('cercle');
    assert.deepEqual(scenes(ev), []); assert.deepEqual(points(ev), []); assert.deepEqual(annonces(ev), []);
    let tour = 0;
    for (let i = 1; i < im.length; i++) { let da = Math.atan2(im[i].z[0], im[i].x[0]) - Math.atan2(im[i - 1].z[0], im[i - 1].x[0]); da -= 2 * Math.PI * Math.round(da / (2 * Math.PI)); tour += da; }
    assert.ok(Math.abs(tour) >= 2 * Math.PI * M.cercle.tours * 0.95, `un tour autour du centre (${(tour / Math.PI).toFixed(2)} π)`);
    const pendant = im.filter((x) => x.t - T.debutS > M.cercle.debutS + 0.5 && x.t - T.debutS < M.cercle.finS);
    assert.ok(pendant.every((x) => Math.abs(x.d - 2 * M.cercle.rayonM) < 0.05 && Math.hypot(x.x[0] + x.x[1], x.z[0] + x.z[1]) < 0.1), 'face à face, à 2 m, de part et d’autre du centre');
    assert.ok(pendant.every((x) => x.allure[0] > 0.2 && x.allure[1] > 0.2), 'ils marchent tout le long');
  });

  it('27–36 s, réactivité et feintes : chacun réussit une feinte, aucune attaque', () => {
    const { ev } = tranche('feintes');
    assert.deepEqual(scenes(ev), []); assert.deepEqual(points(ev), []);
    const feintes = ev.filter((x) => x.type === 'annonce' && x.texte === 'Feinte !').map((x) => x.qui);
    assert.deepEqual(feintes, [0, 1]);
  });

  it('36–46 s, double jambe : le lutteur 0 l’amène au sol, l’arbitre relève, retour au centre', () => {
    const { ev } = tranche('double-jambe');
    assert.deepEqual(scenes(ev), ['Double jambe reussie 0']);
    assert.deepEqual(points(ev), ['0+2 Amenée au sol']);
    arbitreRamene(ev);
  });

  it('46–57 s, simple jambe : le lutteur 1 l’amène au sol, l’arbitre relève, retour au centre', () => {
    const { ev } = tranche('simple-jambe');
    assert.deepEqual(scenes(ev), ['Simple jambe reussie 1']);
    assert.deepEqual(points(ev), ['1+2 Amenée au sol']);
    arbitreRamene(ev);
  });

  it('57–69 s, tour de hanche : le lutteur 0 le projette, 4 points, au ralenti', () => {
    const { ev, im } = tranche('tour-de-hanche');
    assert.deepEqual(scenes(ev), ['Tour de hanche reussie 0']);
    assert.deepEqual(points(ev), ['0+4 Projection']);
    assert.ok(im.some((x) => x.titre === 'Tour de hanche' && x.lent === true), 'la chute au ralenti');
    arbitreRamene(ev);
  });

  it('69–78 s, sprawl et contre : le lutteur 1 attaque aux jambes, le lutteur 0 sprawle au bon moment et contre', () => {
    const { ev, im } = tranche('sprawl-contre');
    assert.ok(C.contres.includes(M.attaques['sprawl-contre'].prise), 'une attaque qui se contre');
    assert.deepEqual(scenes(ev), ['Simple jambe contree 1']);
    assert.deepEqual(points(ev), ['0+2 Contre']);
    const sprawl = im.findIndex((x) => x.sprawl), scene = im.findIndex((x) => x.phase === 'scene');
    assert.ok(sprawl >= 0 && sprawl < scene, 'le sprawl part pendant l’élan de l’attaque');
  });

  it('78–90 s, passage au sol : le lutteur 0, dessus, réussit un retournement ; l’arbitre relève', () => {
    const { ev } = tranche('sol');
    assert.deepEqual(points(ev), ['0+2 Retournement']);
    const a = annonces(ev);
    assert.ok(a.indexOf('Debout ! · L’arbitre relève les lutteurs') >= 0 && a.indexOf('Luttez !') > a.indexOf('Debout ! · L’arbitre relève les lutteurs'));
    assert.equal(R.images.at(-1)!.phase, 'debout', 'on finit debout, en garde');
  });

  it('l’arbitre relève plus tôt sans que rien ne saute à l’écran : le curseur et les zones dorées continuent leur chemin', () => {
    let sauts = 0;
    for (let i = 1; i < R.images.length; i++) {
      const a = R.images[i - 1].jauge, b = R.images[i].jauge, t = R.images[i].t;
      if (!a || !b) continue;
      if (b[5] - a[5] > 1) sauts++; // l'horloge du sol a sauté : l'arbitre relèvera au pas suivant
      assert.ok(Math.abs(b[0] - a[0]) <= C.sol.vitesse * PAS + 1e-9, `curseur à ${t.toFixed(2)} s`);
      // Un toucher (le retournement) déplace la zone : c'est la règle ; ailleurs, les zones ne bougent presque pas.
      if (R.journal.some((x) => x.t === t && x.ev.type === 'points')) continue;
      for (let k = 1; k < 5; k++) assert.ok(Math.abs(b[k] - a[k]) < 1e-3, `zone à ${t.toFixed(2)} s`);
    }
    assert.equal(sauts, M.arbitre.length, 'l’arbitre a relevé plus tôt après chacune des trois prises');
  });

  it('chaque prise tient dans sa tranche : le combat reprend debout avant la tranche suivante', () => {
    for (const id of ['double-jambe', 'simple-jambe', 'tour-de-hanche']) {
      const { T, ev } = tranche(id), luttez = R.journal.filter((x) => x.ev.texte === 'Luttez !' && x.t > T.debutS && x.t <= T.finS);
      assert.equal(luttez.length, 1, id); assert.ok(luttez[0].t < T.finS - 0.3, `${id} : « Luttez ! » à ${luttez[0].t.toFixed(2)} s`);
      assert.ok(ev.some((x) => x.type === 'scene'), id);
    }
  });

  it('aucune sortie de tapis, aucune passivité, jamais de victoire avant la fin', () => {
    const tout = R.journal.map((x) => x.ev);
    assert.ok(!points(tout).some((x) => x.includes('Sortie') || x.includes('Passivité')));
    assert.ok(!annonces(tout).some((x) => x.startsWith('Passivité')));
    assert.ok(R.images.every((x) => x.marge > 0.5), 'toujours loin du bord');
    assert.ok(R.e.l.every((l) => l.passivites === 0 && !l.averti));
  });

  it('le score final : 10 à 2 (écart de 8 : pas de victoire par écart)', () => {
    assert.deepEqual(R.e.score, [10, 2]);
    assert.deepEqual(points(R.journal.map((x) => x.ev)), ['0+2 Amenée au sol', '1+2 Amenée au sol', '0+4 Projection', '0+2 Contre', '0+2 Retournement']);
    assert.ok(Math.abs(R.e.score[0] - R.e.score[1]) < (REGLES.combat3d.styles[C.style].ecart ?? Infinity));
  });
});
