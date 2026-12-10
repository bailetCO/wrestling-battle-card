import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { CAMERAS, LACET_NORD, cameraDuLieu, chuteGlobe, doigtCamera, gesteSurCarte, hauteurEcran, lacetSuivant, lireReglagesMonde, placeCameraSuivi, rayonGlobe, reglagesMondeDefaut, retourFini, tangageSuivant, tournerCamera } from '../src/moteur/camera-suivi';

const S = REGLES.monde.camera.suivi3e, G = REGLES.monde.globe;
const proche = (a: number, b: number, message?: string) => assert.ok(Math.abs(a - b) < 1e-9, message ?? `${a} ≠ ${b}`);

test('Caméra de suivi : par défaut, dans le dos et planète ; une sauvegarde inconnue reprend ce réglage, l’ancien « libre » se lit « dos »', () => {
  assert.deepEqual(reglagesMondeDefaut(), { camera: 'dos', forme: 'planete' });
  assert.deepEqual([...CAMERAS], ['haut', 'dos'], 'deux caméras : vue de haut, dans le dos');
  assert.deepEqual(lireReglagesMonde({ camera: 'libre', forme: 'globe' }), { camera: 'dos', forme: 'globe' }, 'ancien réglage sauvegardé');
  assert.deepEqual(lireReglagesMonde({ camera: 'dos', forme: 'leger' }), { camera: 'dos', forme: 'leger' });
  assert.deepEqual(lireReglagesMonde(undefined), reglagesMondeDefaut());
  assert.deepEqual(lireReglagesMonde({ camera: 'haut', forme: 'plat' }), { camera: 'haut', forme: 'plat' });
  assert.deepEqual(lireReglagesMonde({ camera: 'drone', forme: 7 }), reglagesMondeDefaut());
});

test('Caméra de suivi : dans une maison, la vue reste celle de haut et le monde reste plat', () => {
  assert.equal(cameraDuLieu('dos', true), 'haut');
  assert.equal(cameraDuLieu('dos', false), 'dos');
  assert.equal(rayonGlobe({ camera: 'dos', forme: 'planete' }, true, false), 0);
  assert.equal(rayonGlobe({ camera: 'haut', forme: 'planete' }, false, false), 0, 'vue de haut : monde plat');
});

test('Globe : planète sur les îles, arrondi léger au plus sur les ponts ; plus la boule est petite, plus l’horizon tombe vite', () => {
  assert.equal(rayonGlobe({ camera: 'dos', forme: 'planete' }, false, false), G.rayons.planete);
  assert.equal(rayonGlobe({ camera: 'dos', forme: 'planete' }, false, true), G.rayons.leger);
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
  assert.equal(lacetSuivant(1, 2, true, 0.1, 'dos', true), 1, 'tenue par le deuxième doigt, elle ne bouge pas');
  const cote = lacetSuivant(0, Math.PI / 2, true, 0.1, 'dos');
  assert.ok(cote > 0 && cote < Math.PI / 2, 'elle tourne vers lui, en douceur');
  proche(lacetSuivant(0, Math.PI, true, 0.1, 'dos'), 0, 'il vient droit vers elle : pas de demi-tour');
  let l = 0; for (let k = 0; k < 600; k++) l = lacetSuivant(l, 1, true, 1 / 60, 'dos');
  assert.ok(Math.abs(l - 1) < 0.02, 'à force, elle est dans son dos');
});

test('Caméra de suivi : seul un deuxième doigt la fait tourner ; le premier, où qu’il soit, fait marcher', () => {
  assert.equal(doigtCamera('dos', false), false, 'premier doigt : la marche, même à droite de l’écran');
  assert.equal(doigtCamera('dos', true), true, 'un doigt marche déjà : celui-ci tient la caméra');
  assert.equal(doigtCamera('haut', true), false, 'en vue de haut, la caméra ne tourne pas');
  const t = tournerCamera(1, S.tangage, 100, 0);
  proche(t.lacet, 1 - 100 * S.sensibilite); proche(t.tangage, S.tangage);
  assert.equal(tournerCamera(0, S.tangage, 0, 99999).tangage, S.tangageMax);
  assert.equal(tournerCamera(0, S.tangage, 0, -99999).tangage, S.tangageMin);
});

test('Caméra de suivi : le deuxième doigt lâché, elle revient dans le dos du joueur, même à l’arrêt, et reprend son inclinaison', () => {
  assert.equal(lacetSuivant(0, 2, false, 0.1, 'dos', false, false), 0, 'sans retour demandé, à l’arrêt, elle ne bouge pas');
  assert.equal(lacetSuivant(0, 2, false, 0.1, 'dos', true, true), 0, 'tant que le doigt la tient, pas de retour');
  let l = 0, t: number = S.tangageMax;
  assert.equal(retourFini(l, 2, t), false);
  for (let k = 0; k < 240 && !retourFini(l, 2, t); k++) { l = lacetSuivant(l, 2, false, 1 / 60, 'dos', false, true); t = tangageSuivant(t, 1 / 60, true); }
  assert.ok(retourFini(l, 2, t), 'en moins de 4 secondes');
  assert.ok(Math.abs(l - 2) < 0.02 && Math.abs(t - S.tangage) < 0.01);
  assert.equal(tangageSuivant(0.9, 0.1, false), 0.9, 'sans retour, l’inclinaison choisie reste');
});

test('Caméra de suivi : elle est derrière le joueur, en hauteur, et regarde devant lui', () => {
  const c = placeCameraSuivi({ x: 10, z: 20 }, LACET_NORD, S.tangage); // elle regarde vers le nord (-z)
  proche(c.x, 10); assert.ok(c.z > 20, 'derrière lui (au sud)'); assert.ok(c.y > S.hauteur);
  proche(c.vise.x, 10); assert.ok(c.vise.z < 20, 'elle vise devant lui (au nord)');
  const pres = placeCameraSuivi({ x: 10, z: 20 }, LACET_NORD, S.tangage, 2);
  assert.ok(pres.z - 20 < c.z - 20, 'zoom : plus près');
});

test('Caméra de suivi : les pieds du joueur sont au-dessus des 2/5 de l’écran (son pouce ne le cache pas)', () => {
  assert.ok(S.piedsEcran >= 0.42 && S.piedsEcran <= 0.45, 'entre 42 % et 45 % de la hauteur, depuis le bas');
  // Quels que soient l'orientation, l'inclinaison et le zoom : les pieds (au sol, hauteur 0) tombent au même endroit.
  for (const lacet of [0, 1, LACET_NORD]) for (const tangage of [S.tangageMin, S.tangage, S.tangageMax]) for (const zoom of [REGLES.monde.camera.zoomLoin, 1, REGLES.monde.camera.zoomDialogue]) {
    const c = placeCameraSuivi({ x: 10, z: 20 }, lacet, tangage, zoom);
    const h = hauteurEcran(c, c.vise, { x: 10, y: 0, z: 20 });
    assert.ok(Math.abs(h - S.piedsEcran) < 1e-6, `pieds à ${h} de l’écran (lacet ${lacet}, inclinaison ${tangage}, zoom ${zoom})`);
    assert.ok(h > 0.4, 'au-dessus des 2/5');
  }
  // La tête est plus haut que les pieds, et reste dans l'écran.
  const c = placeCameraSuivi({ x: 0, z: 0 }, LACET_NORD, S.tangage);
  const tete = hauteurEcran(c, c.vise, { x: 0, y: REGLES.monde.personnage.hauteur, z: 0 });
  assert.ok(tete > S.piedsEcran && tete < 0.75, `tête à ${tete}`);
});
