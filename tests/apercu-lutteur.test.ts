// L'aperçu 3D de Mon lutteur, sans écran : le vrai aperçu (src/monde/apercu-lutteur.ts) et le vrai pantin (src/monde/modeles.ts),
// avec un faux rendu et un lutteur d'essai (des os à la place du fichier 3D). Signalé par Corentin le 25/12/2026 : à chaque
// changement d'onglet, la garde s'ajoutait à elle-même et le lutteur finissait écrasé sur lui-même.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as module_ from 'node:module';
import * as THREE from 'three';
import { REGLES } from '../src/moteur/config';

type Charge = (url: string, contexte: unknown, suite: (url: string, contexte: unknown) => unknown) => unknown;
(module_ as unknown as { registerHooks: (h: { load: Charge }) => void }).registerHooks({
  load: (url, contexte, suite) => {
    if (!/\/src\/monde\/(modeles|apercu-lutteur)\.ts/.test(url)) return suite(url, contexte);
    const x = suite(url, contexte) as { source: unknown };
    return { ...x, source: String(x.source).replace(/import\.meta\.glob(<string>)?\([^)]*\)/, '{}')
      .replace(/function chargerModeleNomme\([^{]*\{/, '$& return globalThis.MODELE_ESSAI();').replace(/new THREE\.WebGLRenderer\([^)]*\)/, 'globalThis.FAUX_RENDU') };
  },
});

const g = globalThis as unknown as Record<string, unknown>, rien = () => undefined;
g.window ??= { devicePixelRatio: 1 };
g.ResizeObserver = class { observe() {} disconnect() {} };
g.requestAnimationFrame = () => 1; g.cancelAnimationFrame = rien;
g.FAUX_RENDU = { setPixelRatio: rien, setSize: rien, render: rien, dispose: rien, domElement: { className: '', style: {}, addEventListener: rien, remove: rien } };

/** Un lutteur d'essai : les os du gabarit, avec un repos qui n'est pas zéro (comme dans les vrais fichiers). */
const REPOS = 0.1;
function lutteurEssai(): THREE.Group {
  const m = new THREE.Group(), os = (nom: string, parent: THREE.Object3D, y: number) => { const b = new THREE.Bone(); b.name = nom; b.position.y = y; b.rotation.set(REPOS, 0, REPOS); parent.add(b); return b; };
  const hanches = os('Hips', m, 0.9), buste = os('Body', hanches, 0.2);
  os('Head', buste, 0.5);
  for (const c of ['Left', 'Right']) {
    os(`${c}Hand`, os(`${c}ForeArm`, os(`${c}Arm`, buste, 0.4), -0.3), -0.25);
    os(`${c}Foot`, os(`${c}Shin`, os(`${c}Leg`, hanches, -0.05), -0.4), -0.4);
  }
  m.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.8, 0.3)));
  return m;
}
const angles = (m: THREE.Object3D) => { const a: Record<string, number[]> = {}; m.traverse((o) => { if ((o as THREE.Bone).isBone) a[o.name] = [o.rotation.x, o.rotation.y, o.rotation.z].map((x) => +x.toFixed(6)); }); return a; };

async function ouvrir(pose: 'match' | 'entrainement') {
  const { lancerApercuLutteur } = await import('../src/monde/apercu-lutteur');
  const m = lutteurEssai();
  g.MODELE_ESSAI = () => Promise.resolve(m);
  const apercu = lancerApercuLutteur({ clientWidth: 300, clientHeight: 400, append: rien } as unknown as HTMLElement, 'essai', { cadre: 'entier', pose });
  await new Promise((r) => setTimeout(r, 0));
  assert.ok(apercu.charge(), 'le lutteur d’essai est chargé');
  return { m, apercu };
}

test('aperçu 3D : le lutteur garde sa pose après 1, 2, 5, 10 et 50 changements d’onglet', async () => {
  for (const pose of ['match', 'entrainement'] as const) {
    const { m, apercu } = await ouvrir(pose), depart = angles(m), hauteur = m.position.y, taille = m.scale.y;
    for (let n = 1; n <= 50; n++) {
      apercu.regler({ cadre: 'entier', pose }); // ce que fait l'écran à chaque onglet
      if ([1, 2, 5, 10, 50].includes(n)) assert.deepEqual(angles(m), depart, `${pose}, après ${n} changement(s) d’onglet`);
    }
    assert.equal(m.position.y, hauteur); assert.equal(m.scale.y, taille);
    apercu.arreter();
  }
});

test('aperçu 3D : Match, Entraînement et Zoom ne laissent rien l’un dans l’autre', async () => {
  const match = await ouvrir('match'), detente = await ouvrir('entrainement');
  const enGarde = angles(match.m), detendu = angles(detente.m);
  assert.notDeepEqual(enGarde, detendu);
  // La garde du jeu, posée une seule fois sur le repos du modèle.
  assert.ok(Math.abs(enGarde.LeftShin[0] - (REPOS + REGLES.combatChrono.ecran.garde.pieces.tibiaGauche)) < 1e-5);
  for (let i = 0; i < 4; i++) {
    match.apercu.regler({ cadre: 'zoom', pose: 'entrainement' });
    assert.deepEqual(angles(match.m), detendu, 'Entraînement : la même pose que s’il s’était ouvert détendu');
    match.apercu.regler({ cadre: 'entier', pose: 'match' });
    assert.deepEqual(angles(match.m), enGarde, 'retour à Match : la garde du départ');
  }
  match.apercu.arreter(); detente.apercu.arreter();
});

// Téléphone tenu debout : l'écran se couche (coucherEcran), ce qui change la taille de la scène. Mesurée avant, la toile gardait
// les proportions de l'écran debout : après un onglet, le lutteur était étiré en largeur, donc écrasé.
test('aperçu 3D : l’écran se couche avant que l’aperçu mesure sa place', () => {
  const page = readFileSync('src/page/ecrans/lutteur.ts', 'utf8');
  const couche = page.indexOf('  coucherEcran(page);'), branche = page.indexOf('  brancherApercu(page, porte);');
  assert.ok(couche > 0 && branche > 0);
  assert.ok(couche < branche, 'coucherEcran passe avant brancherApercu');
});
