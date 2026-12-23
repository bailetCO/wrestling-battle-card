// Lot F2.1a (22/12/2026, revu après la relecture du même jour) : les statistiques d'images du compteur de l'administrateur,
// avec une horloge factice, et les pièges de justesse relevés par la relecture (seuils sur les multiples de la période,
// fréquence déduite de la médiane, P95 plafonné, horloge arrondie à la milliseconde comme dans Safari).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { bilanImages, mesureNeuve, noterImage, oublierProchaine, texteDiagnostic, type MesureImages } from '../src/page/mesure-images';

/** Joue `n` images espacées de `ecart` ms à partir de `t`, rend l'heure de la dernière. */
function jouer(m: MesureImages, t: number, n: number, ecart: number): number {
  for (let k = 0; k < n; k++) { t += ecart; noterImage(m, t, ecart); }
  return t;
}
/** Joue des images dont les horodatages sont arrondis à la milliseconde (Safari) ; `retard(k)` : périodes de plus pour l'image k. */
function jouerArrondi(m: MesureImages, n: number, hz: number, retard: (k: number) => number = () => 0): number {
  let vrai = 0, avant = 0;
  for (let k = 0; k < n; k++) { vrai += (1 + retard(k)) * (1000 / hz); const t = Math.floor(vrai); noterImage(m, t, t - avant); avant = t; }
  return avant;
}

describe('Compteur d’images : les statistiques', () => {
  it('les réglages sont dans REGLES.combat3d.diagnostic', () => {
    assert.equal(REGLES.combat3d.diagnostic.rafraichissementMs, 500);
    assert.deepEqual([...REGLES.combat3d.diagnostic.retards], [1.5, 2.5]);
  });

  it('60 Hz régulier : 60 i/s, médiane et P95 au milieu de la case de 16 ms, aucun retard, écran à 60 Hz', () => {
    const m = mesureNeuve();
    const t = jouer(m, 0, 600, 1000 / 60);
    const b = bilanImages(m, t);
    assert.equal(b.images, 600);
    assert.equal(b.ipsMoyen, 60);
    assert.equal(b.ipsInstant, 60);
    assert.equal(b.medianeMs, 16.5);
    assert.equal(b.p95Ms, 16.5);
    assert.equal(b.p95Plafond, false);
    assert.deepEqual(b.partRetard, [0, 0]);
    assert.equal(b.perduMs, 0);
    assert.equal(b.frequenceHz, 60);
  });

  it('horloge arrondie à 1 ms (Safari) : même résultat qu’avec une horloge précise, à la demi-milliseconde près', () => {
    const m = mesureNeuve();
    const t = jouerArrondi(m, 600, 60);
    const b = bilanImages(m, t);
    assert.equal(b.frequenceHz, 60);
    assert.deepEqual(b.partRetard, [0, 0]);
    assert.ok(Math.abs(b.medianeMs - 1000 / 60) <= 1, `médiane ${b.medianeMs}`);
  });

  it('les retards se comptent en images d’écran manquées, sans dépendre de l’arrondi de l’horloge (relecture)', () => {
    // 6 000 images à 60 Hz : une sur 20 manque 1 image d'écran (33,3 ms), une sur 50 en manque 2 (50 ms) → 6 % et 2 %.
    const retard = (k: number) => (k % 50 === 0 ? 2 : k % 20 === 0 ? 1 : 0);
    const precis = mesureNeuve();
    let t = 0;
    for (let k = 0; k < 6000; k++) { const e = (1 + retard(k)) * (1000 / 60); t += e; noterImage(precis, t, e); }
    const arrondi = mesureNeuve();
    jouerArrondi(arrondi, 6000, 60, retard);
    const attendu = (() => { let a = 0, b = 0; for (let k = 0; k < 6000; k++) { if (retard(k) >= 1) a++; if (retard(k) >= 2) b++; } return [100 * a / 6000, 100 * b / 6000].map((x) => Math.round(x * 10) / 10); })();
    assert.deepEqual(bilanImages(precis, t).partRetard, attendu, 'horloge précise (Chrome)');
    assert.deepEqual(bilanImages(arrondi, t).partRetard, attendu, 'horloge arrondie (Safari)');
  });

  it('ProMotion (120 Hz) et économie d’énergie (30 Hz) sont reconnus ; à 30 Hz, des images à l’heure ne sont pas des retards', () => {
    const a = mesureNeuve(); jouer(a, 0, 240, 1000 / 120);
    assert.equal(bilanImages(a, 2000).frequenceHz, 120);
    const b = mesureNeuve(); jouer(b, 0, 60, 1000 / 30);
    const bb = bilanImages(b, 2000);
    assert.equal(bb.frequenceHz, 30);
    assert.deepEqual(bb.partRetard, [0, 0]);
  });

  it('le jeu à 30 i/s sur un écran à 120 Hz : l’écran reste reconnu par ses images les plus rapides', () => {
    const m = mesureNeuve();
    let t = jouer(m, 0, 20, 1000 / 120); // quelques images à l'heure de l'écran
    t = jouer(m, t, 200, 1000 / 30);
    assert.equal(bilanImages(m, t).frequenceHz, 120);
  });

  it('le calcul de secours (WBC-04) : ~5 i/s, ralenti compté, écran inconnu (et pas « 30 Hz »), tout en retard', () => {
    const m = mesureNeuve();
    const t = jouer(m, 0, 10, 200);
    const b = bilanImages(m, t);
    assert.equal(b.ipsMoyen, 5);
    assert.equal(b.perduMs, 1000, 'au-delà du plafond de 100 ms, 100 ms par image ne sont pas jouées');
    assert.equal(b.p95Ms, 200.5);
    assert.equal(b.frequenceHz, null, 'aucune image ne suit l’écran : on ne prétend pas le connaître');
    assert.deepEqual(b.partRetard, [100, 100]);
  });

  it('au-delà de l’histogramme : P95 « au moins » la limite, la pire image garde sa vraie durée', () => {
    const m = mesureNeuve();
    jouer(m, 0, 20, REGLES.combat3d.diagnostic.histogrammeMs + 500);
    const b = bilanImages(m, 100_000);
    assert.equal(b.p95Plafond, true);
    assert.equal(b.p95Ms, REGLES.combat3d.diagnostic.histogrammeMs);
    assert.equal(b.pireMs, REGLES.combat3d.diagnostic.histogrammeMs + 500);
  });

  it('à deux en ligne, pas de « ralenti » (le jeu ne suit pas le plafond du solo)', () => {
    const m = mesureNeuve();
    noterImage(m, 300, 300, undefined, false);
    assert.equal(bilanImages(m, 300).perduMs, 0);
  });

  it('après une pause ou un onglet caché, l’image suivante ne compte pas', () => {
    const m = mesureNeuve();
    let t = jouer(m, 0, 60, 1000 / 60);
    oublierProchaine(m);
    t += 8000; noterImage(m, t, 8000); // la reprise après 8 s de pause
    t = jouer(m, t, 60, 1000 / 60);
    const b = bilanImages(m, t);
    assert.equal(b.images, 120);
    assert.equal(b.pireMs, 16.7);
    assert.equal(b.perduMs, 0);
  });

  it('les écarts absurdes (nuls, négatifs, infinis) sont ignorés', () => {
    const m = mesureNeuve();
    noterImage(m, 0, 0); noterImage(m, 1, -5); noterImage(m, 2, Infinity); noterImage(m, 3, Number.NaN);
    assert.equal(bilanImages(m, 3).images, 0);
    assert.equal(bilanImages(m, 3).frequenceHz, null);
  });

  it('le temps de calcul moyen par partie (règles, 3D, écran)', () => {
    const m = mesureNeuve();
    noterImage(m, 17, 17, { regles: 1, scene: 6, ecran: 2 });
    noterImage(m, 34, 17, { regles: 3, scene: 8, ecran: 2 });
    assert.deepEqual(bilanImages(m, 34).calcul, { regles: 2, scene: 7, ecran: 2 });
    assert.equal(bilanImages(mesureNeuve(), 0).calcul, null);
  });

  it('les images par seconde « instantanées » ne comptent que la dernière seconde', () => {
    const m = mesureNeuve();
    let t = jouer(m, 0, 120, 1000 / 60); // 2 s à 60 i/s
    t = jouer(m, t, 10, 100); // puis 1 s à 10 i/s
    assert.equal(bilanImages(m, t).ipsInstant, 10);
  });
});

describe('Compteur d’images : le texte « Copier le diagnostic »', () => {
  it('lisible, avec les prises en échec et une ligne clé=valeur pour ChatGPT', () => {
    const m = mesureNeuve();
    const t = jouer(m, 0, 60, 1000 / 60);
    const txt = texteDiagnostic(bilanImages(m, t), {
      version: '0.137.2', build: 'abc123', canal: 'test', appareil: 'iPhone', dpr: 3, toile: { largeur: 1688, hauteur: 780 },
      prises: { pretes: 3, enCours: 0, echecs: [{ action: 'garde-base', message: '404' }] }, secours: { attente: 2, apresEchec: 40, ms: 2500 },
      animation: 'double-jambe',
    }, new Date(2026, 11, 22, 10, 0));
    assert.match(txt, /^Diagnostic WBC — /);
    assert.match(txt, /60 i\/s en moyenne/);
    assert.match(txt, /écran 60 Hz/);
    assert.match(txt, /garde-base : 404/);
    assert.match(txt, /Animation en cours : double-jambe/);
    assert.doesNotMatch(txt, /Animation des lutteurs|anim=|anim_ms/, 'sans scène 3D pour le dire, le diagnostic ne devine pas l’état de l’option (WBC-ANIM)');
    const derniere = txt.split('\n').at(-1)!;
    assert.match(derniere, /^version=0\.137\.2 build=abc123 canal=test dpr=3 images=60 ips=60 /);
    assert.match(derniere, / retard1_pct=0 retard2_pct=0 /);
    assert.match(derniere, / hz=60 /);
    assert.match(derniere, / prises_ok=3 prises_ko=1 secours=42$/);
  });

  it('l’animation calculée du Tapis Libre (option WBC-ANIM) : allumée, son temps par image ; éteinte, c’est écrit aussi', () => {
    const i = { version: 'v', build: 'b', canal: 'test', appareil: 'iPhone', dpr: 3 };
    const txt = texteDiagnostic(bilanImages(mesureNeuve(), 0), { ...i, animCalculee: { ms: 30, images: 200 } });
    assert.match(txt, /Animation des lutteurs \(essai\) : allumée · 0.3 ms par image pour les deux lutteurs/);
    assert.match(txt.split('\n').at(-1)!, / anim=1 anim_ms=0\.3$/);
    const eteint = texteDiagnostic(bilanImages(mesureNeuve(), 0), { ...i, animCalculee: null });
    assert.match(eteint, /^Animation des lutteurs \(essai\) : éteinte dans ce combat$/m);
    assert.match(eteint.split('\n').at(-1)!, / anim=0$/); assert.doesNotMatch(eteint, /anim_ms/);
    assert.match(readFileSync(new URL('../src/page/tapis-libre/jeu.ts', import.meta.url), 'utf8'), /animCalculee: s\.couches \?\? null/, 'le combat dit toujours l’état');
  });

  it('P95 plafonné et écran inconnu sont écrits comme tels', () => {
    const m = mesureNeuve();
    jouer(m, 0, 20, REGLES.combat3d.diagnostic.histogrammeMs + 500);
    const txt = texteDiagnostic(bilanImages(m, 100_000), { version: 'v', build: 'b', canal: 'normal', appareil: 'Mac', dpr: 2 });
    assert.match(txt, /médian au moins 1000 ms · P95 au moins 1000 ms/);
    assert.match(txt, /écran inconnu/);
    assert.match(txt.split('\n').at(-1)!, / med_ms=>=1000 p95_ms=>=1000 .* hz=\?( |$)/);
  });

  it('sans informations 3D, le texte le dit au lieu d’inventer des chiffres', () => {
    const txt = texteDiagnostic(bilanImages(mesureNeuve(), 0), { version: 'v', build: 'b', canal: 'normal', appareil: 'Mac', dpr: 2 });
    assert.match(txt, /Prises : non mesuré/);
    assert.match(txt, /Calculs de secours : non mesuré/);
    assert.doesNotMatch(txt.split('\n').at(-1)!, /prises_ok|secours=/);
  });
});
