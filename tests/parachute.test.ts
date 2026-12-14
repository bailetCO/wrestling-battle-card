// Le parachute (src/moteur/parachute.ts, chiffres : REGLES.monde.parachute ; Corentin, 14/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { auSol, type Vertical } from '../src/moteur/saut';
import { avancerVol, bordEnLAir, boutonVol, garderAltitude, ouvrirParachute, raccourciDarius, redescendre, toitNewYork, vitesseVol } from '../src/moteur/parachute';
import { intention } from '../src/moteur/monde';
import { LIEUX } from '../src/monde/lieux';

const P = REGLES.monde.parachute;
const enChute = (y: number): Vertical => ({ etat: 'air', y, vy: -2, grimpe: null, secondFait: false });

test('le bouton Parachute : seulement en tombant d’assez haut, et si le joueur a le parachute', () => {
  assert.equal(boutonVol(enChute(P.hauteurMin + 1), true), 'parachute');
  assert.equal(boutonVol(enChute(P.hauteurMin - 1), true), null, 'trop bas : pas de parachute');
  assert.equal(boutonVol(enChute(P.hauteurMin + 1), false), null, 'sans parachute : rien');
  assert.equal(boutonVol({ ...auSol(), etat: 'perche', y: 40 }, true), null, 'debout sur un toit : il faut d’abord sauter');
  assert.equal(boutonVol(auSol(), true), null);
});

test('ouvert, il plane : descente lente, et le bouton devient « Redescendre »', () => {
  const v = ouvrirParachute(enChute(20), true);
  assert.equal(v.etat, 'vol');
  assert.equal(boutonVol(v, true), 'redescendre');
  const r = avancerVol(v, 0.05);
  assert.ok(Math.abs(v.y - r.v.y - P.descente * 0.05) < 1e-9, `descend de ${P.descente} m/s`);
  assert.ok(P.descente <= 1.2, 'un vol long : environ 1 m/s');
  assert.equal(ouvrirParachute(enChute(2), true).etat, 'air', 'trop bas : il ne s’ouvre pas');
});

test('Redescendre : il descend vite, se pose, et le parachute se range', () => {
  let v = redescendre(ouvrirParachute(enChute(20), true));
  assert.equal(boutonVol(v, true), null, 'plus de bouton pendant la descente rapide');
  let atterri = false, n = 0;
  while (!atterri && n++ < 1000) { const r = avancerVol(v, 0.05); v = r.v; atterri = r.atterri; }
  assert.ok(atterri);
  assert.ok(n * 0.05 <= 20 / P.descenteRapide + 0.2, 'il arrive vite au sol');
  assert.deepEqual(v, auSol(), 'au sol : il remarche, court et saute normalement');
});

test('posé sur un toit, il y reste perché ; toucher le sol seul suffit aussi à atterrir', () => {
  const v = ouvrirParachute(enChute(10), true);
  const toit = avancerVol({ ...v, y: 4.02 }, 0.05, 4);
  assert.equal(toit.atterri, true); assert.equal(toit.v.etat, 'perche'); assert.equal(toit.v.y, 4);
  const sol = avancerVol({ ...v, y: 0.01 }, 0.05, 0);
  assert.equal(sol.atterri, true); assert.equal(sol.v.etat, 'sol');
});

test('en l’air, sa hauteur compte depuis le sol qui est sous lui (sauter du haut d’un sommet)', () => {
  const v = garderAltitude(enChute(1), 24, 14);
  assert.equal(v.y, 11, 'la pente descend de 10 m : il est 10 m plus haut au-dessus d’elle');
  assert.equal(boutonVol(v, true), 'parachute');
  assert.deepEqual(garderAltitude(auSol(), 24, 14), auSol(), 'au sol, il suit le relief');
});

test('en l’air, le cœur des sommets ne l’arrête plus ; la côte, si', () => {
  const t = LIEUX.montagne.terrain!;
  const b = bordEnLAir(t);
  assert.ok(b && 'contour' in b);
  assert.equal(b.contour, t.contour, 'la même côte');
  assert.ok(t.reliefs.some((r) => r.type === 'sommet'));
  assert.ok(!b.reliefs.some((r) => r.type === 'sommet'));
  assert.equal(bordEnLAir(t), b, 'calculé une fois');
  assert.equal(bordEnLAir(null), null);
});

test('en vol, le doigt le dirige à la vitesse du vol', () => {
  assert.equal(vitesseVol(1), P.vitesse);
  assert.equal(vitesseVol(0), P.vitesseMin);
  assert.equal(intention(0, -300, 'vol').vitesse, P.vitesse);
  assert.equal(intention(0, 0, 'vol').vitesse, 0, 'sans doigt, il descend tout droit');
});

test('New York : l’ascenseur du toit est au pied d’un grand gratte-ciel, près de l’héliport', () => {
  const ny = LIEUX.newyork;
  const t = toitNewYork(ny.ville!.immeubles);
  assert.ok(t);
  assert.ok(t.toit.y >= P.toit.hautMin && t.toit.y - 1 >= P.hauteurMin, 'assez haut pour le parachute');
  assert.ok(ny.objets.some((o) => o.id === P.toit.id && o.choix?.some((c) => c.action === 'toit')), 'l’ascenseur propose de monter');
  assert.ok(ny.objets.some((o) => o.id === P.toit.darius.id), 'Darius est à côté');
  assert.ok(Math.abs(t.toit.x - t.immeuble.x) <= t.immeuble.l / 2 && Math.abs(t.toit.z - t.immeuble.z) <= t.immeuble.p / 2, 'posé sur le toit');
});

test('sauter du haut d’un sommet : le vide devant compte, le bouton Parachute apparaît dès le saut', async () => {
  const { videSous } = await import('../src/moteur/parachute');
  const { hauteurSol } = await import('../src/moteur/relief');
  const { TERRAINS } = await import('../src/monde/terrains');
  // Le haut du Sommet de l'Île Montagne est presque plat : juste après le saut, il n'est qu'à 1 m au-dessus du sol…
  const t = TERRAINS.montagne, s = t.reliefs.find((r) => r.nom === 'Le Sommet')!;
  const v = { ...auSol(), etat: 'air' as const, y: 1, vy: 0 };
  const ici = hauteurSol(t, s.x, s.z), devant = P.regard.map((d) => hauteurSol(t, s.x, s.z - 3 - d)); // vers le nord, hors du sentier
  assert.ok(v.y < P.hauteurMin, 'sous ses pieds, pas encore assez de vide');
  // … mais devant lui, la pente plonge : le vide suffit, le bouton est là tout de suite.
  assert.ok(videSous(v, ici, devant) >= P.hauteurMin);
  assert.equal(boutonVol(v, true, videSous(v, ici, devant)), 'parachute');
  // Sur un sol plat, regarder devant ne change rien.
  assert.equal(videSous(v, 0, [0, 0, 0]), 1);
  assert.equal(boutonVol(v, true, videSous(v, 0, [0, 0, 0])), null);
});

test('le raccourci de test vers Darius : seulement pour l’administrateur ou dans l’aperçu, et il mène à New York', () => {
  assert.equal(raccourciDarius(false, false), null, 'un joueur ne le voit jamais');
  const r = raccourciDarius(true, false);
  assert.deepEqual(r, raccourciDarius(false, true));
  assert.equal(r?.lieu, 'newyork');
  assert.ok(LIEUX.newyork.objets.some((o) => o.id === r?.objet), 'Darius est bien à New York');
});
