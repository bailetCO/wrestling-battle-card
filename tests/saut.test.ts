// Sauter et grimper dans le monde ouvert (src/moteur/saut.ts, chiffres : REGLES.monde.saut ; Corentin, 14/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { appuiSous, appuyerSauter, auSol, avancerSaut, bloquants, boutonSauter, peutSauter, priseDevant, surfaces, type Vertical } from '../src/moteur/saut';
import type { Batiment, Decor } from '../src/moteur/monde';
import { collisionner } from '../src/moteur/monde';
import { LIEUX } from '../src/monde/lieux';

const S = REGLES.monde.saut, DT = 1 / 60;
const rocher = (x: number, z: number, haut: number, r = 1): Decor => ({ type: 'rocher', x, z, r, taille: r, haut });
const maison = (x: number, z: number, h: number, extra: Partial<Batiment> = {}): Batiment => ({ id: 'm', nom: 'Maison', ecran: null, x, z, l: 2, p: 2, h, porte: { x, z: z + 1.5 }, ...extra });
// Joue des images jusqu'à ce que le joueur ne soit plus en l'air (ou au plus 5 s). Rend la hauteur la plus haute atteinte.
const jouer = (v: Vertical, pos = { x: 0, z: 0 }, liste = surfaces([], [])) => {
  let max = v.y;
  for (let i = 0; i < 300 && v.etat !== 'sol' && v.etat !== 'perche'; i++) { ({ v, pos } = avancerSaut(v, pos, DT, liste)); max = Math.max(max, v.y); }
  return { v, pos, max };
};

test('un appui : un saut d’environ 1 m, puis il retombe au sol', () => {
  const v = appuyerSauter(auSol(), { x: 0, z: 0 }, 0, []);
  assert.equal(v.etat, 'air');
  const r = jouer(v);
  assert.ok(Math.abs(r.max - S.hauteur) < 0.1, `hauteur ${r.max}`);
  assert.equal(r.v.etat, 'sol'); assert.equal(r.v.y, 0);
});

test('en l’air, un buisson (0,9 m) n’arrête plus le joueur ; au sol, il l’arrête', () => {
  const buisson: Decor = { type: 'buisson', x: 0, z: 1, r: 0.6, taille: 1, haut: 0.9 };
  assert.equal(bloquants(0, [], [buisson]).decor.length, 1);
  assert.equal(bloquants(0.95, [], [buisson]).decor.length, 0);
  const pos = collisionner({ x: 0, z: 1 }, [], null, bloquants(0.95, [], [buisson]).decor);
  assert.deepEqual(pos, { x: 0, z: 1 }, 'il passe au-dessus');
});

test('second appui en l’air : il grimpe sur un rocher de 3 m ou moins, devant lui', () => {
  const liste = surfaces([], [rocher(0, 1.5, 2.5)]);
  let v = appuyerSauter(auSol(), { x: 0, z: 0 }, 0, liste); // angle 0 : il regarde vers +z
  v = appuyerSauter(v, { x: 0, z: 0 }, 0, liste);
  assert.equal(v.etat, 'grimpe');
  const r = jouer(v, { x: 0, z: 0 }, liste);
  assert.equal(r.v.etat, 'perche'); assert.equal(r.v.y, 2.5);
  assert.ok(Math.hypot(r.pos.x, r.pos.z - 1.5) < 1, 'il est sur le dessus');
});

test('plus haut que 3 m : on ne grimpe pas', () => {
  const liste = surfaces([], [rocher(0, 1.5, S.grimperMax + 0.5)]);
  assert.equal(priseDevant({ x: 0, z: 0 }, 0, 0.5, liste), null);
  let v = appuyerSauter(auSol(), { x: 0, z: 0 }, 0, liste);
  v = appuyerSauter(v, { x: 0, z: 0 }, 0, liste);
  assert.equal(v.etat, 'air', 'le second appui ne fait rien');
  assert.equal(jouer(v, { x: 0, z: 0 }, liste).v.etat, 'sol');
});

test('un seul second appui par saut', () => {
  let v = appuyerSauter(auSol(), { x: 0, z: 0 }, 0, []);
  v = appuyerSauter(v, { x: 0, z: 0 }, 0, []);
  assert.ok(v.secondFait);
  const encore = appuyerSauter(v, { x: 0, z: 0 }, 0, surfaces([], [rocher(0, 1.5, 2)]));
  assert.equal(encore.etat, 'air');
});

test('on grimpe aussi sur un toit bas, un muret et un arbre (jusqu’à ses branches basses)', () => {
  const toit = surfaces([maison(0, 2, 2.6)], []);
  assert.ok(priseDevant({ x: 0, z: 0 }, 0, 0.5, toit));
  const haute = surfaces([maison(0, 2, 5)], []);
  assert.equal(priseDevant({ x: 0, z: 0 }, 0, 0.5, haute), null, 'une grande maison ne se grimpe pas');
  const arbre = surfaces([], [{ type: 'arbre', essence: 'palmier', x: 0, z: 1, r: 0.5, taille: 1.6, haut: 3.4 }]);
  assert.equal(arbre[0].haut, S.brancheArbre);
  assert.ok(priseDevant({ x: 0, z: 0 }, 0, 0.5, arbre));
  const cactus = surfaces([], [{ type: 'arbre', essence: 'cactus', x: 0, z: 1, r: 0.6, taille: 1, haut: 2 }]);
  assert.equal(cactus.length, 0, 'pas de cactus');
});

test('on ne grimpe pas sur un personnage, un gardien ou un pont', () => {
  const liste = surfaces([maison(0, 1, 1.8, { dialogue: { qui: 'x', texte: 'y' } }), maison(3, 1, 1.8, { gardien: true }), maison(6, 1, 1, { vers: { lieu: 'a', objet: 'b' } })], []);
  assert.equal(liste.length, 0);
});

test('perché, il retombe en quittant le dessus', () => {
  const liste = surfaces([], [rocher(0, 0, 2, 1)]);
  let v: Vertical = { etat: 'perche', y: 2, vy: 0, grimpe: null, secondFait: false };
  ({ v } = avancerSaut(v, { x: 0, z: 0.5 }, DT, liste));
  assert.equal(v.etat, 'perche', 'toujours dessus');
  ({ v } = avancerSaut(v, { x: 0, z: 3 }, DT, liste));
  assert.equal(v.etat, 'air', 'il a quitté le dessus');
  assert.equal(jouer(v, { x: 0, z: 3 }, liste).v.etat, 'sol');
  assert.equal(appuiSous({ x: 0, z: 0.5 }, 2, liste), 2);
  assert.equal(appuiSous({ x: 0, z: 0.5 }, 1, liste), 0, 'un dessus au-dessus des pieds ne porte pas');
});

test('perché, on peut ressauter ; ce qui est sous ses pieds ne l’arrête pas', () => {
  const liste = surfaces([], [rocher(0, 0, 2, 1)]);
  const v = appuyerSauter({ etat: 'perche', y: 2, vy: 0, grimpe: null, secondFait: false }, { x: 0, z: 0 }, 0, liste);
  assert.equal(v.etat, 'air');
  assert.equal(jouer(v, { x: 0, z: 0 }, liste).v.y, 2, 'il retombe sur le rocher');
  assert.equal(bloquants(2, [], [rocher(0, 0, 2, 1)]).decor.length, 0);
});

test('pas de saut dans une salle ni sur un véhicule ; le bouton dit Sauter quand rien n’est devant', () => {
  assert.ok(peutSauter(LIEUX.ile, false));
  assert.ok(!peutSauter(LIEUX.club, false), 'dans une salle');
  assert.ok(!peutSauter(LIEUX.ile, true), 'sur la trottinette ou le quad');
  assert.ok(boutonSauter(null, LIEUX.ile, false));
  assert.ok(!boutonSauter(maison(0, 0, 2), LIEUX.ile, false), 'quelque chose devant : son action');
  assert.equal(S.mot, 'Sauter');
});

test('à New York, les immeubles gardent leur vraie hauteur : on ne grimpe pas dessus', async () => {
  const { solidesVille } = await import('../src/moteur/ville');
  const ny = LIEUX.newyork.ville!;
  const murs = solidesVille(ny);
  assert.ok(murs.filter((m) => m.id.startsWith('ville-immeuble')).every((m) => m.h > S.grimperMax));
});
