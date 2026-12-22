// Lot F2.1a (22/12/2026) : les statistiques d'images du compteur de l'administrateur, avec une horloge factice.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { bilanImages, mesureNeuve, noterImage, oublierProchaine, texteDiagnostic, type MesureImages } from '../src/page/mesure-images';

/** Joue `n` images espacées de `ecart` ms à partir de `t`, rend l'heure de la dernière. */
function jouer(m: MesureImages, t: number, n: number, ecart: number): number {
  for (let k = 0; k < n; k++) { t += ecart; noterImage(m, t, ecart); }
  return t;
}

describe('Compteur d’images : les statistiques', () => {
  it('les réglages sont dans REGLES.combat3d.diagnostic', () => {
    assert.equal(REGLES.combat3d.diagnostic.rafraichissementMs, 500);
    assert.deepEqual([...REGLES.combat3d.diagnostic.seuilsMs], [33, 50]);
  });

  it('60 Hz régulier : 60 i/s, médiane et P95 à 17 ms, aucune saccade, écran reconnu à 60 Hz', () => {
    const m = mesureNeuve();
    const t = jouer(m, 0, 600, 1000 / 60);
    const b = bilanImages(m, t);
    assert.equal(b.images, 600);
    assert.equal(b.ipsMoyen, 60);
    assert.equal(b.ipsInstant, 60);
    assert.equal(b.medianeMs, 17);
    assert.equal(b.p95Ms, 17);
    assert.deepEqual(b.partAuDessus, [0, 0]);
    assert.equal(b.perduMs, 0);
    assert.equal(b.frequenceHz, 60);
  });

  it('ProMotion (120 Hz) et économie d’énergie (30 Hz) sont reconnus', () => {
    const a = mesureNeuve(); jouer(a, 0, 240, 1000 / 120);
    assert.equal(bilanImages(a, 2000).frequenceHz, 120);
    const b = mesureNeuve(); jouer(b, 0, 60, 1000 / 30);
    assert.equal(bilanImages(b, 2000).frequenceHz, 30);
  });

  it('des saccades : part au-dessus de 33 et 50 ms, pire image, P95', () => {
    const m = mesureNeuve();
    let t = jouer(m, 0, 90, 1000 / 60);
    t = jouer(m, t, 5, 40); // 5 images à 40 ms (> 33, < 50)
    t = jouer(m, t, 5, 80); // 5 images à 80 ms (> 50)
    const b = bilanImages(m, t);
    assert.equal(b.images, 100);
    assert.deepEqual(b.partAuDessus, [10, 5]);
    assert.equal(b.pireMs, 80);
    assert.equal(b.p95Ms, 41, '95 % des images tiennent en 41 ms (les 5 % restants sont à 80 ms)');
  });

  it('le calcul de secours (le bug WBC-04) : le combat tourne au ralenti, le temps perdu est compté', () => {
    const m = mesureNeuve();
    const t = jouer(m, 0, 10, 200); // ~5 i/s, comme le Mac en calcul de secours
    const b = bilanImages(m, t);
    assert.equal(b.ipsMoyen, 5);
    assert.equal(b.perduMs, 1000, 'au-delà du plafond de 100 ms, 100 ms par image ne sont pas jouées');
    assert.equal(b.p95Ms, 201, 'à 1 ms près (case de 200 à 201 ms)');
  });

  it('une image plus longue que l’histogramme tombe dans la dernière case, sans erreur', () => {
    const m = mesureNeuve();
    noterImage(m, 900, 900);
    const b = bilanImages(m, 900);
    assert.equal(b.p95Ms, REGLES.combat3d.diagnostic.histogrammeMs);
    assert.equal(b.pireMs, 900, 'la pire image garde sa vraie durée');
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
    assert.match(txt, /garde-base : 404/);
    assert.match(txt, /Animation en cours : double-jambe/);
    const derniere = txt.split('\n').at(-1)!;
    assert.match(derniere, /^version=0\.137\.2 build=abc123 canal=test dpr=3 images=60 ips=60 /);
    assert.match(derniere, / prises_ok=3 prises_ko=1 secours=42$/);
  });

  it('sans informations 3D, le texte le dit au lieu d’inventer des chiffres', () => {
    const txt = texteDiagnostic(bilanImages(mesureNeuve(), 0), { version: 'v', build: 'b', canal: 'normal', appareil: 'Mac', dpr: 2 });
    assert.match(txt, /Prises : non mesuré/);
    assert.match(txt, /Calculs de secours : non mesuré/);
    assert.doesNotMatch(txt.split('\n').at(-1)!, /prises_ok|secours=/);
  });
});
