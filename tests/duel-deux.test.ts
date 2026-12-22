// Le duel éclair à deux, en ligne (Corentin, QCM du 16/12/2026) : les mêmes règles que contre Malik, jouées des deux côtés.
// Le premier qui touche attaque ; l'autre voit le signe 1 s, peut tourner, puis valide ses zones ; la feinte se montre comme un signe ;
// la largeur des zones dépend de la division de chacun. Puis des robots s'affrontent, pour trouver une stratégie qui gagne toujours.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { creerHasard, type Hasard } from '../src/moteur/hasard';
import {
  ATOUTS_MOYENS, avancer, bouger, duelADeux, feinter, grandePrise, lus, niveauDeDivision, peutBouger, peutFeinter, reprendre, toleranceAttaque, toucher, vue, ZONES,
  type Cible, type EtatDuel, type JoueurDuel, type Ouverture,
} from '../src/moteur/duel-eclair';
import type { Cote } from '../src/moteur/combat3d-regles';

const D = REGLES.combat3d.duel, L2 = D.deux, PAS = 1 / 30;
const joueur = (niveau = 1, style: JoueurDuel['style'] = 'technicien'): JoueurDuel => ({ atouts: ATOUTS_MOYENS, style, niveau });
const neuf = (n0 = 1, n1 = 1, graine = 1) => duelADeux(creerHasard(graine), [joueur(n0), joueur(n1, 'attaquant')]);
const toujours = (v: number): Hasard => () => v;
/** Une zone ouverte pour `q`, au moment voulu (part de l'ouverture). */
const ouverte = (e: EtatDuel, q: Cote, cible: Cible, part: number): EtatDuel => {
  const d = [...e.deux!] as typeof e.deux & object; d[q] = { ...d[q], ouverture: { cible, age: part * 2, duree: 2, feinte: false } }; return { ...e, deux: d };
};
/** Le signe va au bout (grâce comprise) ; la combinaison, s'il y en a une, est laissée passer. */
const finSigne = (e: EtatDuel, h: Hasard = toujours(0.5)) => { while (e.phase === 'signe') e = avancer(e, e.signe!.duree + L2.graceS - e.signe!.age + 1e-6, h); return e; };

test('la division donne le niveau : 2 divisions par niveau, chacun garde le sien', () => {
  assert.deepEqual(['bronze', 'argent', 'or', 'platine', 'diamant', 'maitre'].map(niveauDeDivision), [0, 0, 1, 1, 2, 2]);
  const e = neuf(0, 2);
  assert.ok(toleranceAttaque(e, 0) > toleranceAttaque(e, 1), 'le Bronze a un brillant plus large que le Maître, dans le même duel');
  assert.equal(vue(e, 1).niveau, 2);
});

test('les deux voient des zones s\'ouvrir sur l\'autre, en même temps', () => {
  let e = neuf(), h = creerHasard(3), vu = [false, false], ensemble = false;
  for (let t = 0; t < 8; t += PAS) { ensemble ||= !!(e.deux![0].ouverture && e.deux![1].ouverture); e = avancer(lus(e), PAS, h); vu = vu.map((v, q) => v || !!e.deux![q].ouverture); }
  assert.deepEqual(vu, [true, true]); assert.ok(ensemble, 'parfois au même moment');
  assert.equal(e.deux![0].ouverture?.feinte ?? false, false, 'les feintes sont celles des joueurs, jamais tirées au sort');
});

test('le premier qui touche attaque ; l\'autre ne peut plus attaquer pendant le signe', () => {
  let e = ouverte(ouverte(neuf(), 0, 'jambes', 0.68), 1, 'bras', 0.68);
  e = toucher(e, 'jambes', toujours(0.5), 0);
  assert.equal(e.phase, 'signe'); assert.equal(e.signe!.qui, 0); assert.equal(e.signe!.qualite, 'parfaite'); assert.equal(e.signe!.duree, L2.signeS + D.combo.zones * (D.combo.entreS + D.combo.dureeS), 'le signe dure le temps de la combinaison');
  assert.equal(toucher(e, 'bras', toujours(0.5), 1), e, 'trop tard : il est attaqué');
  assert.ok(e.lutteurs[0].endurance < ATOUTS_MOYENS.endurance, 'l\'attaque coûte');
});

test('après le signe, l\'autre valide ses zones : 4 contre une brillante, 2 contre une dorée moyenne', () => {
  let e = finSigne(toucher(ouverte(neuf(), 0, 'jambes', 0.68), 'jambes', toujours(0.5), 0));
  assert.equal(e.phase, 'defense'); assert.equal(e.defense!.cibles.length, D.defenses.parfait); assert.equal(e.echange!.qui, 0);
  e = finSigne(toucher(ouverte(neuf(), 1, 'jambes', 0.95), 'jambes', toujours(0.5), 1));
  assert.equal(e.defense!.cibles.length, D.defenses.moyenne); assert.equal(e.echange!.qui, 1);
});

test('la défense est jugée sur les touchers du défenseur : toutes brillantes contre une dorée, c\'est contré', () => {
  let e = finSigne(toucher(ouverte(neuf(), 1, 'jambes', 0.95), 'jambes', toujours(0.5), 1));
  assert.equal(toucher(e, e.defense!.cibles[0], toujours(0), 1), e, 'l\'attaquant ne valide pas les zones de l\'autre');
  for (let i = 0; i < 2; i++) { const d = e.defense!; e = toucher({ ...e, defense: { ...d, age: d.duree * D.pic } }, d.cibles[d.rang], toujours(0), 0); }
  assert.equal(e.phase, 'scene'); assert.equal(e.echange!.issue, 'contre');
  e = reprendre(e); assert.deepEqual(e.score.points, [1, 0], 'le défenseur marque');
});

test('il laisse passer : la prise de l\'autre passe et marque', () => {
  let e = finSigne(toucher(ouverte(neuf(), 0, 'jambes', 0.95), 'jambes', toujours(0.5), 0));
  while (e.phase === 'defense') e = avancer(e, 0.5, toujours(0));
  assert.equal(e.echange!.issue, 'passe'); assert.deepEqual(reprendre(e).score.points, [1, 0]);
});

test('tourner pendant le signe annule l\'attaque ; au dernier moment, elle part dans le vide', () => {
  const a = toucher(ouverte(neuf(), 0, 'jambes', 0.68), 'jambes', toujours(0.5), 0);
  assert.ok(peutBouger(a, 1)); assert.ok(!peutBouger(a, 0), 'l\'attaquant ne tourne pas pendant son signe');
  const b = bouger(a, toujours(0.5), 1);
  assert.equal(b.phase, 'garde'); assert.ok(b.faits.some((f) => f.type === 'annule' && f.qui === 1));
  assert.ok(!peutBouger(b, 1), 'puis il faut attendre pour tourner de nouveau');
  const sautee = avancer(a, D.combo.entreS + D.combo.dureeS + L2.graceS + 0.01, toujours(0.5)); // la combinaison laissée passer : il lance
  assert.equal(sautee.signe!.combo!.fin, 'sautee');
  const c = bouger(avancer(sautee, sautee.signe!.duree - sautee.signe!.age - D.videS / 2, toujours(0.5)), toujours(0.5), 1);
  assert.equal(c.phase, 'scene'); assert.equal(c.echange!.issue, 'vide'); assert.equal(c.echange!.qui, 0);
});

test('la feinte : il réagit, il mord, et la vraie zone s\'ouvre déjà dorée ; il ne bouge pas, rien', () => {
  const a = feinter(neuf(), toujours(0.1), 0);
  assert.equal(a.phase, 'signe'); assert.ok(a.signe!.feinte); assert.equal(a.signe!.duree, L2.feinteS); assert.ok(!peutFeinter(a, 0));
  assert.equal(vue(a, 1).signe!.feinte, undefined, 'pour l\'autre, une feinte ressemble à un vrai signe');
  for (const reagir of [(e: EtatDuel) => toucher(e, 'bras', toujours(0.5), 1), (e: EtatDuel) => bouger(e, toujours(0.5), 1)]) {
    const m = reagir(a);
    assert.equal(m.phase, 'garde'); assert.ok(m.faits.some((f) => f.type === 'mord' && f.qui === 1));
    const o = m.deux![0].ouverture!; assert.ok(o && o.age >= o.duree * D.rouge, 'la zone est déjà dorée');
    assert.ok(!peutBouger(m, 1), 'il a perdu son tour pour bouger');
  }
  const p = finSigne(a);
  assert.equal(p.phase, 'garde'); assert.ok(p.faits.some((f) => f.type === 'pasMordu')); assert.equal(p.deux![0].ouverture, null);
});

test('la Grande Prise passe à coup sûr, pour l\'un comme pour l\'autre', () => {
  let e = neuf(); e = { ...e, lutteurs: [e.lutteurs[0], { ...e.lutteurs[1], ascendant: 100 }] };
  assert.equal(grandePrise(e, toujours(0), 0), e, 'pas prête pour l\'hôte');
  const g = grandePrise(e, toujours(0), 1);
  assert.equal(g.echange!.qui, 1); assert.equal(g.echange!.issue, 'plaque'); assert.equal(reprendre(g).score.points[1], 3);
});

test('la vue de l\'invité : il est le côté 0 de son écran', () => {
  let e = finSigne(toucher(ouverte(neuf(0, 2), 1, 'jambes', 0.95), 'jambes', toujours(0.5), 1));
  while (e.phase === 'defense') e = avancer(e, 0.5, toujours(0));
  e = reprendre(e);
  const v = vue(e, 1);
  assert.deepEqual(v.score.points, [1, 0]); assert.equal(v.echanges[0].qui, 0); assert.equal(v.echanges[0].scene!.meneur, 0);
  assert.equal(v.lutteurs[0].style, 'attaquant'); assert.equal(v.niveau, 2); assert.equal(v.terrain, -e.terrain);
});

// ---------- Des robots s'affrontent ----------

// `reflexe` : l'écart au bon moment quand on voit l'anneau venir (attaque) ; `reaction` : le temps pour toucher une zone de défense
// qui apparaît n'importe où (moyenne, écart), comme un doigt humain.
// `combo` : la part des attaques où il tente la combinaison (les zones dorées qui suivent la première).
interface Robot { nom: string; reflexe: number; reaction: [number, number]; attaque: boolean; tourne: number; feinte: number; mordu: number; combo?: number }
const BON: Robot = { nom: 'bon', reflexe: 0.05, reaction: [0.5, 0.1], attaque: true, tourne: 0.35, feinte: 0.05, mordu: 0.3 };
const DEBUTANT: Robot = { nom: 'débutant', reflexe: 0.14, reaction: [0.65, 0.15], attaque: true, tourne: 0.1, feinte: 0, mordu: 0.5 };
const PRESSE: Robot = { nom: 'pressé', reflexe: 0.05, reaction: [0.5, 0.1], attaque: true, tourne: 0.1, feinte: 0, mordu: 0.3 }; // touche dès que ça s'ouvre
const TOURNEUR: Robot = { nom: 'tourneur', reflexe: 0.05, reaction: [0.5, 0.1], attaque: true, tourne: 1, feinte: 0, mordu: 1 };
const ATTENTISTE: Robot = { nom: 'attentiste', reflexe: 0.05, reaction: [0.5, 0.1], attaque: false, tourne: 0.35, feinte: 0, mordu: 0.3 };
const FEINTEUR: Robot = { nom: 'feinteur', reflexe: 0.05, reaction: [0.5, 0.1], attaque: true, tourne: 0.35, feinte: 1, mordu: 0.3 };

/** Un duel complet entre deux robots : le vainqueur et la durée (secondes). */
function duel(r: [Robot, Robot], graine: number, niveaux: [number, number] = [1, 1]): { vainqueur: Cote | null; duree: number } {
  const h = creerHasard(graine), b = creerHasard(graine * 7 + 1), gauss = (s: number) => (b() + b() + b() - 1.5) * s * 2;
  let e = duelADeux(h, [joueur(niveaux[0]), joueur(niveaux[1])]), t = 0, scene = 0;
  const vise: [string, number][] = [['', 0], ['', 0]], signeVu: (string | null)[] = [null, null];
  while (e.phase !== 'fini' && t < 200) {
    e = lus(e); t += PAS;
    if (e.phase === 'scene') { scene += PAS; e = avancer(e, PAS, h); if (scene > 2.5) { e = reprendre(e); scene = 0; } continue; } // le chrono tourne
    for (const q of (b() < 0.5 ? [0, 1] : [1, 0]) as Cote[]) { // l'ordre du tour : au hasard, comme deux doigts
      const R = r[q];
      if (e.phase === 'defense' && e.echange!.qui !== q) {
        const d = e.defense!, cle = `d${e.echanges.length}-${d.rang}`;
        if (vise[q][0] !== cle) vise[q] = [cle, Math.max(R.reaction[0] + gauss(R.reaction[1]), d.duree * D.pic + gauss(R.reflexe))];
        if (d.age >= 0 && d.age >= vise[q][1]) e = toucher(e, d.cibles[d.rang], h, q);
      } else if (e.phase === 'signe' && e.signe!.qui === q && e.signe!.combo && !e.signe!.combo.fin) {
        const c = e.signe!.combo, cle = `c${e.echanges.length}-${c.rang}`;
        if (vise[q][0] !== cle) vise[q] = [cle, c.rang === 0 && b() >= (R.combo ?? 0.5) ? Infinity : Math.max(R.reaction[0] + gauss(R.reaction[1]), c.duree * D.pic + gauss(R.reflexe))];
        if (c.age >= 0 && c.age >= vise[q][1]) e = toucher(e, c.cibles[c.rang], h, q);
      } else if (e.phase === 'signe' && e.signe!.qui !== q) {
        const cle = `s${t.toFixed(0)}${e.signe!.plan.cible}${e.echanges.length}`;
        if (signeVu[q] !== cle && e.signe!.age > 0.25) { signeVu[q] = cle; const p = e.signe!.feinte ? R.mordu : R.tourne; if (b() < p && peutBouger(e, q)) e = bouger(e, h, q); }
      } else if (e.phase === 'garde') {
        if (R.feinte && peutFeinter(e, q) && b() < R.feinte * PAS) { e = feinter(e, h, q); continue; }
        const o: Ouverture | null = e.deux![q].ouverture;
        if (!o || !R.attaque) continue;
        const cle = `${o.cible}${o.duree}`;
        if (vise[q][0] !== cle) vise[q] = [cle, R === PRESSE ? 0.05 : o.duree * D.pic + gauss(R.reflexe)];
        if (o.age >= vise[q][1]) e = toucher(e, o.cible, h, q);
      }
    }
    if (e.phase !== 'scene' && e.phase !== 'fini') e = avancer(e, PAS, h);
  }
  return { vainqueur: e.score.vainqueur, duree: t };
}
/** La part des duels gagnés par `r[0]`, en jouant la moitié comme hôte, la moitié comme invité. */
function serie(r: [Robot, Robot], n = 120, niveaux: [number, number] = [1, 1]) {
  let g = 0, duree = 0;
  for (let i = 1; i <= n; i++) {
    const inv = i % 2 === 0, x = duel(inv ? [r[1], r[0]] : r, i, inv ? [niveaux[1], niveaux[0]] : niveaux);
    if (x.vainqueur === (inv ? 1 : 0)) g++; duree += x.duree;
  }
  return { part: g / n, duree: duree / n };
}

test('robots : deux bons joueurs, l\'hôte n\'a pas d\'avantage, et le duel dure', () => {
  let g = 0; for (let i = 1; i <= 200; i++) if (duel([BON, BON], i).vainqueur === 0) g++;
  assert.ok(g > 76 && g < 124, `l'hôte gagne ${g} duels sur 200`);
  const s = serie([BON, BON], 200);
  assert.ok(s.part > 0.38 && s.part < 0.62, `l'hôte gagne ${Math.round(s.part * 100)} %`);
  assert.ok(s.duree > 12 && s.duree < 75, `durée moyenne ${s.duree.toFixed(1)} s`);
});

test('robots : le meilleur gagne souvent, sans gagner à tous les coups', () => {
  const s = serie([BON, DEBUTANT]);
  assert.ok(s.part > 0.65, `le bon joueur gagne ${Math.round(s.part * 100)} %`);
});

test('robots : aucune stratégie simple ne gagne toujours', () => {
  for (const r of [PRESSE, TOURNEUR, ATTENTISTE, FEINTEUR]) {
    const s = serie([r, BON]);
    assert.ok(s.part < 0.65, `${r.nom} gagne ${Math.round(s.part * 100)} % contre un bon joueur`);
  }
  assert.ok(serie([ATTENTISTE, BON]).part < 0.3, 'celui qui n\'attaque jamais perd');
  assert.ok(serie([PRESSE, BON]).part < 0.45, 'toucher trop tôt ne paie pas');
});

test('robots : un Bronze contre un Maître, chacun avec la largeur de sa ligue', () => {
  const memes = serie([BON, BON], 120, [0, 2]);
  assert.ok(memes.part > 0.5, `à niveau de jeu égal, la ligue facile aide (${Math.round(memes.part * 100)} %)`);
});

test('un toucher sur une zone pas ouverte reste une attaque ratée : rien ou une zone pour contrer', () => {
  let e = toucher(neuf(), ZONES[0], toujours(0.5), 0);
  assert.equal(e.signe!.qualite, 'ratee');
  e = finSigne(e, toujours(0.9));
  assert.equal(e.phase, 'scene'); assert.equal(e.echange!.issue, 'bloque');
});
