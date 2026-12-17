// Le Tapis Libre (combats 3D, lot 5 ; Corentin, 17/12/2026) : la lutte libre en déplacement libre. Une règle, un test.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import type { Hasard } from '../src/moteur/hasard';
import { boudins } from '../src/moteur/corps-solides';
import { dureeClip, imageClip, versionsDe, type Version } from '../src/moteur/clip-a-deux';
import {
  ATTAQUES, PROJECTIONS, avancer, bassinsClip, chanceAttaque, chuteDe, clipPour, distance, dureeScene, elanClip, grandePrete, horlogeScene, peutLancer, placesScene, tapisNeuf, zoneEndurance,
  type Commande, type EtatTapis, type Evenement, type Qui,
} from '../src/moteur/tapis-libre';
import { combatRobot, ROBOTS, serie } from '../src/moteur/tapis-libre-robots';

const C = REGLES.combat3d.tapisLibre, PAS = 1 / 60, RIEN: Commande = { x: 0, z: 0 };
const toujours = (v: number): Hasard => () => v;
/** Deux lutteurs face à face, à `d` mètres. */
const face = (d = 1.6): EtatTapis => { const e = tapisNeuf(); e.l[0].pos = { x: -d / 2, z: 0 }; e.l[1].pos = { x: d / 2, z: 0 }; return e; };
const pas = (e: EtatTapis, h: Hasard, c0: Commande = RIEN, c1: Commande = RIEN) => avancer(e, PAS, [c0, c1], h);
/** Avance jusqu'à ce que `ok` soit vrai (les gestes ne sont demandés qu'au premier pas). */
function jusqua(e: EtatTapis, h: Hasard, ok: (e: EtatTapis) => boolean, max = 60): Evenement[] {
  const ev: Evenement[] = [];
  for (let t = 0; t < max && !ok(e); t += PAS) ev.push(...pas(e, h));
  assert.ok(ok(e), `jamais arrivé (${e.phase})`);
  return ev;
}
const geste = (e: EtatTapis, j: Qui, id: string, h: Hasard = toujours(0.5)) => pas(e, h, j === 0 ? { ...RIEN, geste: id } : RIEN, j === 1 ? { ...RIEN, geste: id } : RIEN);
/** `j` lance `id`, l'autre répond par `defense` à cette part de l'élan ; puis l'élan se termine. */
function echange(e: EtatTapis, id: string, h: Hasard, defense?: string, part = 0.3): Evenement[] {
  const ev = geste(e, 0, id, h), g = e.l[0].geste!;
  assert.ok(g, `${id} est parti`);
  if (defense) { while (g.age / g.duree < part) ev.push(...pas(e, h)); ev.push(...geste(e, 1, defense, h)); }
  ev.push(...jusqua(e, h, (x) => x.phase !== 'debout' || !x.l[0].geste));
  return ev;
}
const finScene = (e: EtatTapis, h: Hasard = toujours(0.5)) => jusqua(e, h, (x) => x.phase !== 'scene');
const points = (ev: Evenement[]) => ev.filter((x) => x.type === 'points').map((x) => `${x.qui}+${x.n} ${x.texte}`);

// ---------- Le départ et les pas ----------
test('le départ : face à face au centre, 0 à 0, 2 périodes de 3 minutes, équilibre et endurance pleins', () => {
  const e = tapisNeuf();
  assert.equal(e.phase, 'debout'); assert.deepEqual(e.score, [0, 0]); assert.equal(e.temps, 180); assert.equal(C.periodes, 2);
  assert.ok(Math.abs(distance(e) - C.depart.ecartM) < 1e-9); assert.equal(e.l[0].equilibre, 100); assert.equal(e.l[1].endurance, 100);
  assert.equal(REGLES.combat3d.styles[C.style].ecart, 10); assert.equal(REGLES.combat3d.styles[C.style].cercleM, C.tapis.rayonM * 2);
});
test('le joystick déplace le lutteur ; fatigué, il va moins vite ; le chrono tourne', () => {
  const e = tapisNeuf(), h = toujours(0.5), x0 = e.l[0].pos.x;
  for (let t = 0; t < 1; t += PAS) pas(e, h, { x: 0, z: 1 });
  assert.ok(Math.abs(e.l[0].pos.z - C.vitesseMS) < 0.05 && e.l[0].pos.x === x0); assert.ok(Math.abs(e.temps - 179) < 0.02);
  const f = tapisNeuf(); f.l[0].endurance = 10;
  for (let t = 0; t < 1; t += PAS) pas(f, h, { x: 0, z: 1 });
  assert.ok(f.l[0].pos.z < e.l[0].pos.z * 0.75);
});
test('on ne traverse pas l’adversaire, et on ne sort pas du tapis tout seul', () => {
  const e = tapisNeuf(), h = toujours(0.5);
  for (let t = 0; t < 4; t += PAS) pas(e, h, { x: 1, z: 0 });
  assert.ok(distance(e) >= C.distance.minM - 1e-6); assert.ok(e.l[0].pos.x < e.l[1].pos.x);
  const f = tapisNeuf();
  for (let t = 0; t < 8; t += PAS) pas(f, h, { x: -1, z: 0 });
  assert.ok(Math.abs(Math.hypot(f.l[0].pos.x, f.l[0].pos.z) - (C.tapis.rayonM - C.tapis.mur)) < 1e-6); assert.deepEqual(f.score, [0, 0]);
});
test('bouger fatigue, la garde immobile rend l’endurance ; trois zones de couleur', () => {
  const e = tapisNeuf(), h = toujours(0.5); e.l[0].endurance = 50; e.l[1].endurance = 50;
  for (let t = 0; t < 2; t += PAS) pas(e, h, { x: 0, z: 1 });
  assert.ok(e.l[0].endurance < 50 && e.l[1].endurance > 50);
  assert.equal(zoneEndurance(100), 'verte'); assert.equal(zoneEndurance(45), 'orange'); assert.equal(zoneEndurance(10), 'rouge');
});

// ---------- Attaquer ----------
test('une attaque ne part qu’à sa distance : les jambes de loin, les projections de près', () => {
  const loin = face(3), moyen = face(1.9), pres = face(1.2);
  assert.ok(!peutLancer(loin, 0, 'double-jambe')); assert.ok(peutLancer(moyen, 0, 'double-jambe')); assert.ok(!peutLancer(moyen, 0, 'tour-de-hanche'));
  for (const p of PROJECTIONS) assert.ok(peutLancer(pres, 0, p), p);
  geste(loin, 0, 'double-jambe'); assert.equal(loin.l[0].geste, null);
});
test('l’amenée au sol réussie : 2 points quand le corps tombe, puis le combat continue au sol, l’attaquant dessus', () => {
  for (const id of ['double-jambe', 'simple-jambe']) {
    const e = face(), h = toujours(0);
    assert.deepEqual(points(echange(e, id, h)), []); assert.equal(e.phase, 'scene'); assert.equal(e.scene!.version, 'reussie'); assert.equal(e.scene!.action, id);
    const avant = jusqua(e, h, (x) => x.score[0] > 0), s = e.scene!;
    assert.deepEqual(points(avant), ['0+2 Amenée au sol']); assert.ok(Math.abs(horlogeScene(s.action, s.version, s.age, s.de, s.jusqua).tClip - chuteDe(s.action, s.version)!) < 0.05, 'au moment de la chute');
    finScene(e, h); assert.equal(e.phase, 'sol'); assert.equal(e.sol!.dessus, 0); assert.deepEqual(e.score, [2, 0]);
  }
});
test('une projection sur le dos vaut 4 points ; la ceinture arrière, qui finit à plat ventre, 2', () => {
  for (const id of PROJECTIONS) { const e = face(1.2), h = toujours(0); echange(e, id, h); assert.deepEqual(points(finScene(e, h)), [id === 'ceinture-arriere' ? '0+2 Amenée au sol' : '0+4 Projection'], id); assert.equal(e.sol!.dessus, 0); }
  // Ce qu'on compte se voit : 4 points seulement si le dos de l'adversaire touche le tapis.
  for (const id of ATTAQUES) assert.equal(C.attaques[id].points >= 4, dosAuSol(id, 'reussie').defenseur < Infinity && C.attaques[id].famille === 'projection', id);
});
test('une attaque ratée est bloquée : pas de point, on reste debout, l’attaquant perd de l’équilibre', () => {
  const e = face(), h = toujours(0.99);
  echange(e, 'double-jambe', h); assert.equal(e.scene!.version, 'bloquee'); assert.equal(e.l[0].equilibre, 100 + C.equilibre.bloquee);
  finScene(e, h); assert.equal(e.phase, 'debout'); assert.deepEqual(e.score, [0, 0]); assert.ok(distance(e) > 1);
  const f = face(1.2); echange(f, 'arrache', h); assert.equal(f.l[0].equilibre, 100 + C.equilibre.projectionBloquee);
});
test('si l’autre s’écarte pendant l’élan, l’attaque part dans le vide', () => {
  const e = face(2.1), h = toujours(0);
  geste(e, 0, 'double-jambe', h);
  while (e.l[0].geste) pas(e, h, RIEN, { x: 1, z: 0 });
  assert.equal(e.phase, 'debout'); assert.equal(e.scene, null); assert.ok(e.l[0].fige > 0); assert.ok(e.l[0].equilibre < 100 + C.equilibre.rateeVide + 5);
  assert.ok(!peutLancer(e, 0, 'sprawl'), 'il ne peut rien lancer tout de suite');
});
test('une attaque passe mieux sur un adversaire déséquilibré, moins bien quand on est fatigué ou déséquilibré', () => {
  const e = face(), plein = chanceAttaque(e, 0, 'double-jambe');
  assert.ok(Math.abs(plein - C.attaques['double-jambe'].chance) < 1e-9);
  e.l[1].equilibre = 20; const bas = chanceAttaque(e, 0, 'double-jambe'); assert.ok(bas > plein + 0.3);
  e.l[0].endurance = 10; assert.ok(chanceAttaque(e, 0, 'double-jambe') < bas);
  e.l[0].endurance = 100; e.l[0].equilibre = 10; assert.ok(chanceAttaque(e, 0, 'double-jambe') < bas);
  // Les projections passent rarement sur un lutteur en équilibre : il faut les préparer.
  for (const p of PROJECTIONS) assert.ok(C.attaques[p].chance < C.attaques['double-jambe'].chance && C.attaques[p].chance + C.attaques[p].parEquilibre > 0.7, p);
});
test('chaque geste coûte de l’endurance', () => {
  const e = face(); geste(e, 0, 'double-jambe'); assert.equal(e.l[0].endurance, 100 - C.attaques['double-jambe'].cout);
  const f = face(); geste(f, 0, 'sprawl'); assert.equal(f.l[0].endurance, 100 - C.couts.sprawl);
});

// ---------- Se défendre ----------
test('le sprawl contre une attaque aux jambes : écrasée, pas de point, le défenseur passe dessus', () => {
  const e = face(), h = toujours(0);
  echange(e, 'double-jambe', h, 'sprawl'); assert.equal(e.scene!.version, 'ecrasee'); assert.ok(e.l[0].equilibre <= 100 + C.equilibre.ecrasee);
  assert.deepEqual(points(finScene(e, h)), []); assert.equal(e.phase, 'sol'); assert.equal(e.sol!.dessus, 1);
});
test('le sprawl au dernier moment (doré) contre la simple jambe : contre, 2 points pour le défenseur', () => {
  const e = face(), h = toujours(0);
  echange(e, 'simple-jambe', h, 'sprawl', 1 - C.defense.orPart + 0.05); assert.equal(e.scene!.version, 'contree');
  assert.deepEqual(points(finScene(e, h)), ['1+2 Contre']); assert.equal(e.sol!.dessus, 1);
  // La double jambe n'a pas de contre jouable : le même geste l'écrase.
  const f = face(); echange(f, 'double-jambe', h, 'sprawl', 1 - C.defense.orPart + 0.05); assert.equal(f.scene!.version, 'ecrasee');
});
test('bloquer contre une projection : bloquée ; au dernier moment : contre', () => {
  const e = face(1.2), h = toujours(0);
  echange(e, 'tour-de-hanche', h, 'post'); assert.equal(e.scene!.version, 'bloquee'); finScene(e, h); assert.equal(e.phase, 'debout'); assert.deepEqual(e.score, [0, 0]);
  const f = face(1.2); echange(f, 'arrache', h, 'post', 1 - C.defense.orPart + 0.05); assert.equal(f.scene!.version, 'contree'); assert.deepEqual(points(finScene(f, h)), ['1+2 Contre']);
});
test('la mauvaise défense : le sprawl n’arrête pas une projection ; bloquer n’arrête les jambes qu’une fois sur deux', () => {
  const e = face(1.2); echange(e, 'tour-de-hanche', toujours(0), 'sprawl'); assert.equal(e.scene!.version, 'reussie');
  const f = face(); echange(f, 'double-jambe', toujours(C.defense.postJambes - 0.01), 'post'); assert.equal(f.scene!.version, 'bloquee');
  const g = face(); let n = 0; echange(g, 'double-jambe', () => (n++ === 0 ? 0.9 : 0), 'post'); assert.equal(g.scene!.version, 'reussie');
});
test('le sprawl à vide coûte de l’équilibre ; bloquer de près repousse l’autre', () => {
  const e = face(); geste(e, 0, 'sprawl'); assert.ok(e.l[0].equilibre <= 100 + C.equilibre.sprawlVide + 1); assert.ok(e.l[0].geste);
  const f = face(1.2), x = f.l[1].pos.x; geste(f, 0, 'post'); assert.ok(Math.abs(f.l[1].pos.x - x - C.recul.postM) < 0.05); assert.ok(f.l[1].equilibre <= 100 + C.equilibre.pousse + 1);
});
test('repoussé hors du tapis : 1 point pour l’autre, puis on reprend au centre', () => {
  const e = tapisNeuf(), h = toujours(0.5); e.l[1].pos = { x: C.tapis.rayonM - 0.2, z: 0 }; e.l[0].pos = { x: C.tapis.rayonM - 1.4, z: 0 };
  assert.deepEqual(points(geste(e, 0, 'post', h)), ['0+1 Sortie du tapis']); assert.equal(e.phase, 'pause');
  jusqua(e, h, (x) => x.phase === 'debout'); assert.ok(Math.abs(e.l[0].pos.x + C.depart.ecartM / 2) < 1e-9 && Math.abs(e.l[1].pos.x - C.depart.ecartM / 2) < 1e-9);
});

// ---------- Préparer ----------
test('la feinte : si l’autre défend, il mord : il perd l’équilibre, reste figé, et l’attaque suivante passe mieux', () => {
  const e = face(), h = toujours(0.5);
  geste(e, 0, 'feinte', h); jusqua(e, h, (x) => !x.l[0].geste);
  const avant = chanceAttaque(e, 0, 'double-jambe'), ev = geste(e, 1, 'sprawl', h);
  assert.ok(ev.some((x) => x.texte === 'Feinte !')); assert.equal(e.l[1].equilibre, 100 + C.equilibre.mordu); assert.ok(e.l[1].fige > 0 && e.l[0].bonus > 0);
  assert.ok(chanceAttaque(e, 0, 'double-jambe') > avant + C.bonusFeinte.chance);
  // Trop tard après la feinte : ce n'est plus mordre.
  const f = face(); geste(f, 0, 'feinte', h); jusqua(f, h, (x) => !x.l[0].geste && x.l[0].feinteS > C.feinte.mordS && x.l[0].feinteS < 9); geste(f, 1, 'sprawl', h); assert.equal(f.l[0].bonus, 0);
});
test('claquer la tête : de près, l’autre perd l’équilibre et ne peut rien lancer un instant', () => {
  const e = face(1.3), h = toujours(0);
  assert.ok(!peutLancer(face(2), 0, 'snap'));
  geste(e, 0, 'snap', h); jusqua(e, h, (x) => x.phase === 'scene');
  assert.equal(e.scene!.action, 'poussee-bas'); assert.equal(e.l[1].equilibre, 100 + C.equilibre.snap);
  finScene(e, h); assert.equal(e.phase, 'debout'); assert.ok(!peutLancer(e, 1, 'sprawl')); assert.deepEqual(e.score, [0, 0]);
  const f = face(1.3); geste(f, 0, 'snap', toujours(0.99)); jusqua(f, toujours(0.99), (x) => !x.l[0].geste); assert.equal(f.phase, 'debout'); assert.ok(f.l[0].equilibre < 100);
});
test('la Grande Prise : la jauge monte avec les réussites ; pleine, la projection passe à coup sûr, même défendue, et vaut 5 points', () => {
  const e = face(), h = toujours(0);
  echange(e, 'double-jambe', h); assert.equal(e.l[0].grande, C.grande.amenee); assert.ok(!grandePrete(e.l[0]));
  const f = face(1.2); f.l[0].grande = C.grande.max; assert.ok(grandePrete(f.l[0]));
  echange(f, 'tour-de-hanche', toujours(0.99), 'post', 0.9); assert.equal(f.scene!.version, 'reussie');
  assert.deepEqual(points(finScene(f, h)), ['0+5 Grande Prise']); assert.equal(f.l[0].grande, 0);
  // Elle ne part pas sur une attaque aux jambes.
  const g = face(); g.l[0].grande = C.grande.max; echange(g, 'double-jambe', toujours(0.99)); assert.equal(g.scene!.version, 'bloquee'); assert.equal(g.l[0].grande, C.grande.max);
});

// ---------- Au sol ----------
const auSol = (dessus: Qui = 0): EtatTapis => { const e = face(0.6); e.phase = 'sol'; e.sol = { dessus, age: 0, geste: null, retournements: 0, roule: 0 }; return e; };
test('au sol, celui du dessus retourne l’autre : 2 points, deux fois au plus, puis l’arbitre les relève', () => {
  const e = auSol(), h = toujours(0);
  assert.ok(peutLancer(e, 0, 'retourner') && !peutLancer(e, 1, 'retourner') && peutLancer(e, 1, 'relever') && !peutLancer(e, 0, 'relever'));
  geste(e, 0, 'retourner', h); assert.deepEqual(points(jusqua(e, h, (x) => x.score[0] > 0)), ['0+2 Retournement']); assert.ok(e.sol!.roule > 0);
  jusqua(e, h, (x) => x.sol!.roule <= 0 && x.l[0].recharge <= 0); geste(e, 0, 'retourner', h); jusqua(e, h, (x) => x.phase === 'debout');
  assert.deepEqual(e.score, [4, 0]); assert.equal(C.sol.retournementsMax, 2);
});
test('au sol, celui du dessous bloque : au dernier moment, le retournement est arrêté', () => {
  const e = auSol(), h = toujours(0);
  geste(e, 0, 'retourner', h); const g = e.sol!.geste!; while (g.age / g.duree < 1 - C.sol.orPart + 0.05) pas(e, h);
  assert.ok(peutLancer(e, 1, 'bloquer')); geste(e, 1, 'bloquer', h); jusqua(e, h, (x) => !x.sol?.geste); assert.deepEqual(e.score, [0, 0]); assert.equal(e.phase, 'sol');
});
test('au sol, celui du dessous se relève : on reprend debout, sans point ; celui du dessus peut le tenir', () => {
  const e = auSol(), h = toujours(0);
  geste(e, 1, 'relever', h); jusqua(e, h, (x) => x.phase === 'debout'); assert.deepEqual(e.score, [0, 0]); assert.ok(distance(e) > 1.2);
  const f = auSol(); geste(f, 1, 'relever', h); const g = f.sol!.geste!; while (g.age / g.duree < 1 - C.sol.orPart + 0.05) pas(f, h);
  geste(f, 0, 'tenir', h); jusqua(f, h, (x) => !x.sol?.geste); assert.equal(f.phase, 'sol');
});
test('au sol, sans action, l’arbitre remet les lutteurs debout', () => {
  const e = auSol(), h = toujours(0.5);
  jusqua(e, h, (x) => x.phase === 'debout'); assert.ok(Math.abs(179.95 - e.temps - C.sol.maxS) < 0.2);
});
test('le tombé : un retournement sur un lutteur dans le rouge peut finir le combat', () => {
  const e = auSol(), h = toujours(0); e.l[1].endurance = 5;
  geste(e, 0, 'retourner', h); jusqua(e, h, (x) => x.phase === 'fin'); assert.equal(e.gagnant, 0); assert.equal(e.fin, 'tombe');
  const f = auSol(); geste(f, 0, 'retourner', h); jusqua(f, h, (x) => x.score[0] > 0); assert.equal(f.phase, 'sol', 'pas de tombé sur un lutteur frais');
});

// ---------- Le temps, la passivité, la victoire ----------
test('la passivité : un avertissement après 30 s debout sans attaquer, puis 1 point pour l’autre ; attaquer remet à zéro', () => {
  const e = face(), h = toujours(0.99); let ev: Evenement[] = [];
  e.l[1].calme = -1000;
  ev = jusqua(e, h, (x) => x.l[0].averti); assert.ok(Math.abs(180 - e.temps - C.passivite.avertiS) < 0.1); assert.ok(ev.some((x) => x.texte === 'Passivité'));
  assert.deepEqual(points(jusqua(e, h, (x) => x.score[1] > 0)), ['1+1 Passivité']); assert.ok(Math.abs(180 - e.temps - C.passivite.avertiS - C.passivite.pointS) < 0.1);
  const f = face(); f.l[0].calme = 29; geste(f, 0, 'double-jambe', h); assert.ok(f.l[0].calme < 0.05);
});
test('la passivité : celui qui recule est compté plus vite, celui qui le poursuit n’est pas compté', () => {
  const e = tapisNeuf(), h = toujours(0.5);
  e.l[0].pos = { x: -1.5, z: 0 }; e.l[1].pos = { x: 1.5, z: 0 };
  for (let t = 0; t < 1; t += PAS) pas(e, h, { x: -0.5, z: 0 }, { x: -0.5, z: 0 });
  assert.ok(Math.abs(e.l[0].calme - C.passivite.fuite) < 0.05); assert.equal(e.l[1].calme, 0);
});
test('10 points d’écart : victoire par supériorité, tout de suite', () => {
  const e = face(1.2), h = toujours(0); e.score = [7, 0];
  echange(e, 'tour-de-hanche', h); jusqua(e, h, (x) => x.phase === 'fin'); assert.equal(e.gagnant, 0); assert.equal(e.fin, 'ecart'); assert.deepEqual(e.score, [11, 0]);
});
test('la fin du temps : deux périodes, puis le plus de points gagne', () => {
  const e = tapisNeuf(), h = toujours(0.5); e.score = [3, 2]; e.temps = 0.05; e.l[0].calme = e.l[1].calme = -1000;
  const ev = jusqua(e, h, (x) => x.periode === 2); assert.ok(ev.some((x) => x.texte === '2e période')); assert.equal(e.phase, 'pause'); assert.equal(e.temps, 180);
  jusqua(e, h, (x) => x.phase === 'debout'); assert.ok(Math.abs(distance(e) - C.depart.ecartM) < 1e-9);
  e.temps = 0.05; jusqua(e, h, (x) => x.phase === 'fin'); assert.equal(e.gagnant, 0); assert.equal(e.fin, 'temps');
});
test('à égalité : la plus grosse prise gagne, puis le dernier point ; à 0-0, le point en or', () => {
  const fin = (e: EtatTapis) => { e.periode = 2; e.temps = 0.01; e.l[0].calme = e.l[1].calme = -1000; pas(e, toujours(0.5)); pas(e, toujours(0.5)); return e; };
  const a = fin(tapisNeuf()); assert.equal(a.phase, 'debout'); assert.ok(a.orPoint);
  a.l[1].pos = { x: C.tapis.rayonM - 0.2, z: 0 }; a.l[0].pos = { x: C.tapis.rayonM - 1.4, z: 0 }; geste(a, 0, 'post'); assert.equal(a.fin, 'or'); assert.equal(a.gagnant, 0);
  const b = tapisNeuf(); b.score = [4, 4]; b.plusGrosse = [2, 4]; b.dernier = 0; fin(b); assert.equal(b.fin, 'criteres'); assert.equal(b.gagnant, 1);
  const c = tapisNeuf(); c.score = [4, 4]; c.plusGrosse = [2, 2]; c.dernier = 0; fin(c); assert.equal(c.gagnant, 0);
});
test('une scène en cours se termine avant la fin de la période', () => {
  const e = face(), h = toujours(0); echange(e, 'double-jambe', h); e.temps = 0.05;
  jusqua(e, h, (x) => x.phase !== 'scene'); assert.deepEqual(e.score, [2, 0]); assert.equal(e.periode, 2);
});

// ---------- Les scènes filmées ----------
const VERSIONS: Version[] = ['reussie', 'bloquee', 'ecrasee', 'contree'];
test('chaque attaque a ses scènes ; elles sont jouées 20 % plus vite, avec un ralenti sur la chute', () => {
  assert.equal(C.vitesse, 1.2);
  for (const id of ATTAQUES) for (const v of VERSIONS) {
    const a = clipPour(id, v); assert.ok(versionsDe(a).includes(v), `${id} ${v} → ${a}`);
    const d = dureeClip(a, v), reel = dureeScene(a, v), c = chuteDe(a, v);
    if (c === null) assert.ok(Math.abs(reel - d / 1.2) < 1e-6, `${id} ${v}`);
    else { assert.ok(reel > d / 1.2 + 0.3, `${id} ${v} : ${reel} pour ${d}`); assert.ok(horlogeScene(a, v, 0.5).lent === false); let lent = 0; for (let t = 0; t < reel; t += 0.01) if (horlogeScene(a, v, t).lent) lent += 0.01; assert.ok(Math.abs(lent - (C.ralenti.avantS * 1.2 / C.ralenti.vitesse + C.ralenti.apresS)) < 0.05, `${id} ${v} : ralenti ${lent}`); }
    assert.ok(Math.abs(horlogeScene(a, v, reel).tClip - d) < 1e-6);
  }
  assert.ok(versionsDe('poussee-bas').includes('reussie'));
});
/** À quel instant le dos de chacun (épaules ou buste, poitrine vers le ciel) touche le tapis (mesure du duel éclair). */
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
test('un contre n’est joué que si celui qui marque ne tombe pas le premier sur le dos', () => {
  for (const id of C.contres) { const t = dosAuSol(clipPour(id, 'contree'), 'contree'); assert.ok(t.defenseur === Infinity || t.defenseur > t.attaquant, `${id} : ${JSON.stringify(t)}`); }
  for (const id of ['double-jambe', 'tour-de-hanche']) { const t = dosAuSol(id, 'contree'); assert.ok(!C.contres.includes(id) && t.defenseur < t.attaquant, id); }
});
test('la scène est posée entre les deux lutteurs, et ils en sortent là où elle finit', () => {
  const e = face(1.6), h = toujours(0); e.l[0].pos = { x: 1, z: -1 }; e.l[1].pos = { x: 1, z: 0.6 };
  echange(e, 'double-jambe', h);
  const s = e.scene!, [a, d] = placesScene(s, 0), b = bassinsClip('double-jambe', 'reussie', s.de), ecart = b[1].z - b[0].z;
  assert.ok(Math.abs(s.de - elanClip('double-jambe')) < 1e-9 && s.de > 0.3, 'la scène repart de la fin de l’élan');
  assert.ok(Math.abs((a.x + d.x) / 2 - 1) < 1e-6 && Math.abs((a.z + d.z) / 2 + 0.2) < 1e-6, 'même milieu'); assert.ok(Math.abs(a.x - d.x) < 0.15 && d.z > a.z, 'même axe');
  assert.ok(Math.abs(d.z - a.z - ecart) < 1e-6);
  finScene(e, h); const [fa, fd] = placesScene(s, s.duree); assert.deepEqual(e.l[0].pos, fa); assert.deepEqual(e.l[1].pos, fd);
  // Quand c'est l'autre qui attaque, les places sont rendues dans l'ordre des lutteurs.
  const f = face(1.6); geste(f, 1, 'double-jambe', h); jusqua(f, h, (x) => x.phase === 'scene'); const [p0, p1] = placesScene(f.scene!, 0); assert.ok(p0.x < p1.x);
});
test('après une scène près du bord, on reprend au centre', () => {
  const e = face(1.6), h = toujours(0.99); e.l[0].pos = { x: 2.4, z: 0 }; e.l[1].pos = { x: 4, z: 0 };
  echange(e, 'double-jambe', h); const ev = finScene(e, h); assert.ok(ev.some((x) => x.type === 'centre')); assert.ok(Math.hypot(e.l[0].pos.x + e.l[1].pos.x, e.l[0].pos.z + e.l[1].pos.z) < 1e-6);
});

// ---------- Des combats entiers, joués par des robots ----------
test('la même graine rejoue le même combat', () => {
  assert.deepEqual(combatRobot('bon', 1, 42), combatRobot('bon', 1, 42));
});
test('aucune façon de jouer sans réfléchir ne gagne presque toujours ; fuir ou ne jamais attaquer fait perdre', () => {
  const N = 40;
  for (const nom of ['doubleSansArret', 'projectionSansArret', 'feinteur', 'claqueur', 'pousseur']) {
    assert.ok(serie(nom, 0, N).victoires <= 0.9, `${nom}, niveau 1`); assert.ok(serie(nom, 1, N).victoires <= 0.65, `${nom}, niveau 2`); assert.ok(serie(nom, 2, N).victoires <= 0.4, `${nom}, niveau 3`);
  }
  for (const nom of ['tortue', 'fuyard', 'pousseur']) for (const niveau of [0, 1, 2]) assert.ok(serie(nom, niveau, N).victoires <= 0.1, `${nom}, niveau ${niveau + 1}`);
  assert.ok(Object.keys(ROBOTS).length >= 10);
});
test('les niveaux : un débutant bat souvent le niveau 1 et rarement le niveau 3 ; un bon joueur gagne le plus souvent ; les combats durent', () => {
  const N = 40, d = [0, 1, 2].map((n) => serie('debutant', n, N)), b = [0, 1, 2].map((n) => serie('bon', n, N));
  assert.ok(d[0].victoires >= 0.5 && d[0].victoires <= 0.9, `débutant, niveau 1 : ${d[0].victoires}`); assert.ok(d[2].victoires <= 0.3, `débutant, niveau 3 : ${d[2].victoires}`);
  assert.ok(d[0].victoires > d[1].victoires && d[1].victoires >= d[2].victoires - 0.1);
  assert.ok(b[0].victoires >= 0.8 && b[2].victoires >= 0.4 && b[2].victoires <= 0.9 && b[0].victoires >= b[2].victoires, `bon : ${b.map((x) => x.victoires)}`);
  for (const s of [...d, ...b]) assert.ok(s.dureeS >= 100 && s.dureeS <= 363, `durée ${s.dureeS}`);
});
