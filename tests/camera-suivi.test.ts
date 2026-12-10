import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { LACET_NORD, cameraDuLieu, chuteGlobe, doigtCamera, gesteSurCarte, lacetSuivant, lireReglagesMonde, placeCameraSuivi, rayonGlobe, reglagesMondeDefaut, tournerCamera } from '../src/moteur/camera-suivi';

const S = REGLES.monde.camera.suivi3e, G = REGLES.monde.globe;
const proche = (a: number, b: number, message?: string) => assert.ok(Math.abs(a - b) < 1e-9, message ?? `${a} ≠ ${b}`);

test('Caméra de suivi : par défaut, suivi du dos avec le doigt et planète ; une sauvegarde inconnue reprend ce réglage', () => {
  assert.deepEqual(reglagesMondeDefaut(), { camera: 'libre', forme: 'planete' });
  assert.deepEqual(lireReglagesMonde(undefined), reglagesMondeDefaut());
  assert.deepEqual(lireReglagesMonde({ camera: 'haut', forme: 'plat' }), { camera: 'haut', forme: 'plat' });
  assert.deepEqual(lireReglagesMonde({ camera: 'drone', forme: 7 }), reglagesMondeDefaut());
});

test('Caméra de suivi : dans une maison, la vue reste celle de haut et le monde reste plat', () => {
  assert.equal(cameraDuLieu('libre', true), 'haut');
  assert.equal(cameraDuLieu('dos', false), 'dos');
  assert.equal(rayonGlobe({ camera: 'libre', forme: 'planete' }, true, false), 0);
  assert.equal(rayonGlobe({ camera: 'haut', forme: 'planete' }, false, false), 0, 'vue de haut : monde plat');
});

test('Globe : planète sur les îles, arrondi léger au plus sur les ponts ; plus la boule est petite, plus l’horizon tombe vite', () => {
  assert.equal(rayonGlobe({ camera: 'libre', forme: 'planete' }, false, false), G.rayons.planete);
  assert.equal(rayonGlobe({ camera: 'libre', forme: 'planete' }, false, true), G.rayons.leger);
  assert.equal(rayonGlobe({ camera: 'dos', forme: 'plat' }, false, true), 0, 'un monde plat reste plat sur un pont');
  assert.ok(G.rayons.planete < G.rayons.globe && G.rayons.globe < G.rayons.leger);
  assert.equal(chuteGlobe(30, 0), 0);
  assert.ok(chuteGlobe(30, G.rayons.planete) > chuteGlobe(30, G.rayons.globe));
  proche(chuteGlobe(0, G.rayons.planete), 0, 'sous les pieds du joueur, rien ne bouge');
});

test('Caméra de suivi : le geste « vers le haut » fait avancer droit devant la caméra', () => {
  const nord = gesteSurCarte(3, -5, LACET_NORD); // vue de haut : inchangé
  proche(nord.dx, 3); proche(nord.dy, -5);
  const est = gesteSurCarte(0, -1, Math.PI / 2); // la caméra regarde vers l'est (+x) : « haut » = +x
  proche(est.dx, 1); proche(est.dy, 0);
  const sud = gesteSurCarte(0, -1, 0); // elle regarde vers le sud (+z)
  proche(sud.dx, 0); proche(sud.dy, 1);
  const droite = gesteSurCarte(1, 0, 0); // face au sud, la droite de l'écran est l'ouest (-x)
  proche(droite.dx, -1); proche(droite.dy, 0);
});

test('Caméra de suivi : elle revient derrière le joueur qui part de côté, pas quand il vient vers elle', () => {
  assert.equal(lacetSuivant(1, 2, true, 0.1, 'haut'), LACET_NORD);
  assert.equal(lacetSuivant(1, 2, false, 0.1, 'dos'), 1, 'à l’arrêt, elle ne bouge pas');
  assert.equal(lacetSuivant(1, 2, true, 0.1, 'libre', true), 1, 'tenue par un doigt, elle ne bouge pas');
  const cote = lacetSuivant(0, Math.PI / 2, true, 0.1, 'dos');
  assert.ok(cote > 0 && cote < Math.PI / 2, 'elle tourne vers lui, en douceur');
  proche(lacetSuivant(0, Math.PI, true, 0.1, 'dos'), 0, 'il vient droit vers elle : pas de demi-tour');
  assert.ok(lacetSuivant(0, Math.PI / 2, true, 0.1, 'libre') < cote, 'en mode libre elle revient plus doucement');
  let l = 0; for (let k = 0; k < 600; k++) l = lacetSuivant(l, 1, true, 1 / 60, 'dos');
  assert.ok(Math.abs(l - 1) < 0.02, 'à force, elle est dans son dos');
});

test('Caméra de suivi : le doigt de droite la fait tourner, sans passer sous le sol ni à la verticale', () => {
  assert.equal(doigtCamera('libre', 350, 390), true);
  assert.equal(doigtCamera('libre', 100, 390), false, 'à gauche, le doigt fait marcher');
  assert.equal(doigtCamera('dos', 350, 390), false, 'sans le mode libre, tout l’écran fait marcher');
  const t = tournerCamera(1, S.tangage, 100, 0);
  proche(t.lacet, 1 - 100 * S.sensibilite); proche(t.tangage, S.tangage);
  assert.equal(tournerCamera(0, S.tangage, 0, 99999).tangage, S.tangageMax);
  assert.equal(tournerCamera(0, S.tangage, 0, -99999).tangage, S.tangageMin);
});

test('Caméra de suivi : elle est derrière le joueur, en hauteur, et regarde devant lui', () => {
  const c = placeCameraSuivi({ x: 10, z: 20 }, LACET_NORD, S.tangage); // elle regarde vers le nord (-z)
  proche(c.x, 10); assert.ok(c.z > 20, 'derrière lui (au sud)'); assert.ok(c.y > S.hauteur);
  proche(c.vise.x, 10); assert.ok(c.vise.z < 20, 'elle vise devant lui (au nord)');
  const pres = placeCameraSuivi({ x: 10, z: 20 }, LACET_NORD, S.tangage, 2);
  assert.ok(pres.z - 20 < c.z - 20, 'zoom : plus près');
});
