import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { CAMERAS, LACET_NORD, cameraDuLieu, chuteGlobe, doigtCamera, gesteSurCarte, hauteurEcran, lacetSuivant, lireReglagesMonde, placeCameraSuivi, rayonGlobe, reglagesMondeDefaut, retourFini, tangageSuivant, tournerCamera } from '../src/moteur/camera-suivi';

const S = REGLES.monde.camera.suivi3e, G = REGLES.monde.globe;
const proche = (a: number, b: number, message?: string) => assert.ok(Math.abs(a - b) < 1e-9, message ?? `${a} ≠ ${b}`);

test('Caméra de suivi : par défaut, dans le dos et planète ; une sauvegarde inconnue reprend ce réglage, l’ancien « libre » se lit « dos »', () => {
  assert.deepEqual(reglagesMondeDefaut(), { camera: 'dos', forme: 'planete', style: 'nouveau' });
  assert.deepEqual([...CAMERAS], ['haut', 'dos'], 'deux caméras : vue de haut, dans le dos');
  assert.deepEqual(lireReglagesMonde({ camera: 'libre', forme: 'globe' }), { camera: 'dos', forme: 'globe', style: 'nouveau' }, 'ancien réglage sauvegardé : le style prend le réglage par défaut');
  assert.deepEqual(lireReglagesMonde({ camera: 'dos', forme: 'leger', style: 'simple' }), { camera: 'dos', forme: 'leger', style: 'simple' });
  assert.deepEqual(lireReglagesMonde({ camera: 'dos', forme: 'leger', style: 'inconnu' }).style, 'nouveau');
  assert.deepEqual(lireReglagesMonde(undefined), reglagesMondeDefaut());
  assert.deepEqual(lireReglagesMonde({ camera: 'haut', forme: 'plat' }), { camera: 'haut', forme: 'plat', style: 'nouveau' });
  assert.deepEqual(lireReglagesMonde({ camera: 'drone', forme: 7 }), reglagesMondeDefaut());
});

test('Caméra de suivi : dans une maison, la vue reste celle de haut et le monde reste plat', () => {
  assert.equal(cameraDuLieu('dos', true), 'haut');
  assert.equal(cameraDuLieu('dos', false), 'dos');
  assert.equal(rayonGlobe({ camera: 'dos', forme: 'planete', style: 'nouveau' }, true, false), 0);
  assert.equal(rayonGlobe({ camera: 'haut', forme: 'planete', style: 'nouveau' }, false, false), 0, 'vue de haut : monde plat');
});

test('Globe : planète sur les îles, arrondi léger au plus sur les ponts ; plus la boule est petite, plus l’horizon tombe vite', () => {
  assert.equal(rayonGlobe({ camera: 'dos', forme: 'planete', style: 'nouveau' }, false, false), G.rayons.planete);
  assert.equal(rayonGlobe({ camera: 'dos', forme: 'planete', style: 'nouveau' }, false, true), G.rayons.leger);
  assert.equal(rayonGlobe({ camera: 'dos', forme: 'plat', style: 'nouveau' }, false, true), 0, 'un monde plat reste plat sur un pont');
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

// ---------- Le regard ne traverse pas le terrain (Corentin, 10/12/2026, iPhone : la caméra passait sous le sol dans les pentes) ----------
import { cameraDegagee, hauteurSansTraverser, leveeSuivante } from '../src/moteur/camera-suivi';
import { hauteurMarche, resterSurTerrain } from '../src/moteur/relief';
import { LIEUX } from '../src/monde/lieux';

/** De combien le regard (caméra → tête du joueur) passe au-dessus du terrain, au point le plus serré. */
function degagement(cam: { x: number; y: number; z: number }, tete: { x: number; y: number; z: number }, sol: (x: number, z: number) => number): number {
  let bas = Infinity;
  for (let i = 0; i <= 40; i++) { const f = S.regard.depuis + ((1 - S.regard.depuis) * i) / 40; bas = Math.min(bas, tete.y + (cam.y - tete.y) * f - sol(tete.x + (cam.x - tete.x) * f, tete.z + (cam.z - tete.z) * f)); }
  return bas;
}

test('Caméra de suivi : sur le plat, la hauteur prévue ne change pas ; une butte entre la caméra et le joueur la fait monter au-dessus', () => {
  const cam = { x: 0, y: 11, z: -15 }, tete = { x: 0, y: 1.5, z: 0 };
  assert.equal(hauteurSansTraverser(cam, tete, () => 0), 11, 'terrain plat : rien ne change');
  const butte = (_x: number, z: number) => Math.max(0, 12 - 2 * Math.abs(z + 8)); // 12 m de haut, entre les deux
  assert.ok(degagement(cam, tete, butte) < 0, 'sans correction, le regard traverse la butte');
  const y = hauteurSansTraverser(cam, tete, butte);
  assert.ok(y > 11 && degagement({ ...cam, y }, tete, butte) > 0, `la caméra monte (${y}) et voit le joueur`);
  assert.ok(hauteurSansTraverser({ ...cam, y: 40 }, tete, butte) === 40, 'déjà assez haute : jamais plus bas que prévu');
});

test('Caméra de suivi : la levée monte très vite, sans saut, et redescend en douceur', () => {
  const m = leveeSuivante(0, 4, 0.016), d = leveeSuivante(4, 0, 0.016);
  assert.ok(m > 0.5 && m < 4, `montée rapide mais pas d'un coup (${m})`);
  assert.ok(d < 4 && d > 3.5 && 4 - d < m, `descente plus douce que la montée (${d})`);
  let l = 0; for (let i = 0; i < 20; i++) l = leveeSuivante(l, 4, 0.016); // un tiers de seconde
  assert.ok(l > 3.9, `au-dessus en un tiers de seconde (${l})`);
  assert.equal(leveeSuivante(0, 4, 10), 4); assert.equal(leveeSuivante(4, 0, 10), 0);
});

test('Caméra de suivi : partout sur les îles, dans toutes les directions, le regard ne traverse plus le terrain', () => {
  const SOL = 0.88;
  for (const lieu of Object.values(LIEUX)) {
    const t = lieu.terrain;
    if (!t || lieu.limite) continue; // les salles gardent la vue de haut
    const marche = (x: number, z: number) => hauteurMarche(t, x, z), sol = (x: number, z: number) => SOL + marche(x, z); // le terrain dessiné : le relief, puis la pente de la plage
    let vues = 0, avant = 0, hautes = 0;
    for (const [tangage, zoom] of [[S.tangage, 1], [S.tangage, REGLES.monde.camera.zoomLoin], [S.tangageMin, 1], [S.tangageMin, REGLES.monde.camera.zoomLoin], [S.tangageMax, 1]]) {
      for (let x = -90; x <= 90; x += 3) for (let z = -90; z <= 90; z += 3) {
        const r = resterSurTerrain(t, { x, z });
        if (Math.hypot(r.x - x, r.z - z) > 0.01) continue; // hors de l'île
        for (let k = 0; k < 8; k++) {
          const c = placeCameraSuivi({ x, z }, (k * Math.PI) / 4, tangage, zoom), ici = marche(x, z);
          const prevue = Math.max(SOL + ici + c.y, SOL + marche(c.x, c.z) + S.garde), tete = { x, y: SOL + ici + S.regard.tete, z };
          vues++;
          if (degagement({ x: c.x, y: prevue, z: c.z }, tete, sol) < 0) avant++;
          const h = (a: number, b: number) => Math.max(SOL + ici + c.y, SOL + marche(a, b) + S.garde);
          const d = cameraDegagee({ x, z }, c, h, tete, sol), cx = x + (c.x - x) * d.recul, cz = z + (c.z - z) * d.recul;
          assert.ok(d.recul >= S.regard.reculMin - 1e-9 && d.recul <= 1 && d.levee >= 0, 'rapprochement et levée dans leurs bornes');
          if (hauteurSansTraverser({ x: c.x, y: prevue, z: c.z }, tete, sol) === prevue) assert.deepEqual(d, { recul: 1, levee: 0 }, 'vue dégagée : la caméra ne bouge pas');
          if (d.levee > S.regard.leveeMax) hautes++;
          assert.ok(degagement({ x: cx, y: h(cx, cz) + d.levee, z: cz }, tete, sol) >= 0, `${lieu.id} en ${x},${z}, direction ${k}, inclinaison ${tangage}, zoom ${zoom} : le regard traverse le terrain`);
        }
      }
    }
    assert.ok(hautes <= vues / 200, `${lieu.id} : la caméra se rapproche au lieu de monter haut (${hautes} grandes levées sur ${vues} vues)`);
    if (lieu.id === 'ile') assert.ok(vues > 5000 && avant > 100, `île principale : le défaut existait bien avant la correction (${avant} vues sur ${vues})`);
  }
});

test('style du monde : le robot garde le style simple ; en ville, un carré se construit près du joueur et se libère plus loin', async () => {
  const { styleDessine, carreVoulu } = await import('../src/moteur/camera-suivi');
  assert.equal(styleDessine(reglagesMondeDefaut(), false), 'nouveau');
  assert.equal(styleDessine(reglagesMondeDefaut(), true), 'simple');
  assert.equal(styleDessine({ ...reglagesMondeDefaut(), style: 'simple' }, false), 'simple');
  assert.equal(carreVoulu(60, false, 100, 25), 'construire');
  assert.equal(carreVoulu(110, false, 100, 25), null, 'trop loin : il reste en volumes simples');
  assert.equal(carreVoulu(110, true, 100, 25), null, 'entre les deux : on ne touche à rien (pas de va-et-vient)');
  assert.equal(carreVoulu(130, true, 100, 25), 'liberer');
  assert.equal(carreVoulu(60, true, 100, 25), null);
});

test('sécurité fluidité : trois fenêtres lentes de suite font descendre d\'un niveau, jamais remonter', async () => {
  const { fluiditeSuivante } = await import('../src/moteur/camera-suivi');
  const F = REGLES.monde.style.fluidite;
  let f = { niveau: 0, lentes: 0 };
  f = fluiditeSuivante(f, F.seuil - 5); f = fluiditeSuivante(f, F.seuil - 5);
  assert.deepEqual(f, { niveau: 0, lentes: 2 });
  assert.deepEqual(fluiditeSuivante(f, 60), { niveau: 0, lentes: 0 }, 'une fenêtre fluide remet le compte à zéro');
  f = fluiditeSuivante(f, 20);
  assert.deepEqual(f, { niveau: 1, lentes: 0 });
  assert.deepEqual(fluiditeSuivante(f, 60), { niveau: 1, lentes: 0 }, 'on ne remonte pas');
  for (let i = 0; i < 40; i++) f = fluiditeSuivante(f, 5);
  assert.equal(f.niveau, F.niveaux.length - 1, 'jamais au-delà du dernier niveau');
  assert.ok(F.niveaux.every((n, i) => i === 0 || (n.rayon <= F.niveaux[i - 1].rayon && n.ombres <= F.niveaux[i - 1].ombres && n.pixels <= F.niveaux[i - 1].pixels)), 'chaque niveau est plus léger que le précédent');
});
