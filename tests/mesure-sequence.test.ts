// Lot F2.2b (22/12/2026) : le bilan de la séquence de mesure, tranche par tranche, avec une horloge factice. La séquence dure
// 90 s de JEU ; si l'appareil peine, elle prend plus de 90 s réelles, et le bilan dit dans quelle tranche.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { entrerTranche, finirSuivi, gelerTranche, noterTranche, oublierTranche, reelTotal, reelTranche, suiviNeuf, texteTranches, type TrancheVue } from '../src/page/mesure-sequence';

const TRANCHES: TrancheVue[] = [{ nom: 'Garde', debutS: 0, finS: 10 }, { nom: 'Double jambe', debutS: 10, finS: 20 }, { nom: 'Passage au sol', debutS: 20, finS: 30 }];

/** Joue `secondes` de tranche à `hz` images par seconde, à partir de `t` (ms) ; rend l'heure de la dernière image. */
function jouer(s: ReturnType<typeof suiviNeuf>, t: number, secondes: number, hz: number): number {
  const ecart = 1000 / hz;
  for (let k = 0; k < secondes * hz; k++) { t += ecart; noterTranche(s, t, ecart); }
  return t;
}

describe('Séquence de mesure : le bilan par tranche', () => {
  it('chaque tranche compte ses images et son temps réel ; le total compare au temps de jeu', () => {
    const s = suiviNeuf(3);
    let t = 1000;
    entrerTranche(s, 0, t); t = jouer(s, t, 10, 60);
    entrerTranche(s, 1, t); t = jouer(s, t, 20, 10); // la double jambe rame : 10 s de jeu en 20 s réelles
    entrerTranche(s, 2, t); t = jouer(s, t, 10, 60);
    finirSuivi(s, t);
    assert.equal(s.mesures[0].n, 600);
    assert.equal(s.mesures[1].n, 200);
    assert.equal(Math.round(reelTranche(s, 0)!), 10);
    assert.equal(Math.round(reelTranche(s, 1)!), 20);
    assert.equal(Math.round(reelTotal(s)!), 40);
    const texte = texteTranches(TRANCHES, s, t);
    assert.match(texte, /30 s de jeu en 40 s réelles \(×1\.33\)/);
    assert.match(texte, /10–20 s · Double jambe : 20 s réelles · 10 i\/s/);
    assert.match(texte, /t2_reel_s=20 t2_ips=10/);
  });

  it('une tranche ne commence qu’une fois ; rien n’est compté avant la première ni après la fin', () => {
    const s = suiviNeuf(3);
    noterTranche(s, 10, 16); // avant la première tranche
    entrerTranche(s, 0, 100); entrerTranche(s, 0, 500); // la même tranche, plus tard : son début ne bouge pas
    assert.equal(s.debutsMs[0], 100);
    noterTranche(s, 120, 20);
    finirSuivi(s, 200); finirSuivi(s, 900); // la fin ne bouge pas non plus
    noterTranche(s, 220, 20); // après la fin
    assert.equal(s.mesures[0].n, 1);
    assert.equal(s.finMs, 200);
    assert.equal(reelTranche(s, 0), 0.02); // l'écart de la seule image comptée
  });

  it('pas finie : le bilan le dit, et une tranche sautée ou sans image aussi', () => {
    const s = suiviNeuf(3);
    entrerTranche(s, 0, 0); jouer(s, 0, 1, 60);
    entrerTranche(s, 2, 1000); // la tranche 2 n'a jamais été vue (débordement)
    const texte = texteTranches(TRANCHES, s, 1000);
    assert.match(texte, /\(30 s de jeu\) : pas finie/);
    assert.match(texte, /10–20 s · Double jambe : aucune image/);
    assert.equal(Math.round(reelTranche(s, 0)! * 1000) / 1000, 1);
    assert.equal(reelTranche(s, 1), null); // jamais atteinte
    assert.equal(reelTranche(s, 2), 0); // atteinte, mais aucune image encore
    assert.equal(reelTotal(s), null);
  });

  it('relecture : la Pause, l’onglet caché, l’écran verrouillé ne comptent pas ; l’arrêt doré non plus', () => {
    const s = suiviNeuf(1);
    let t = 0;
    entrerTranche(s, 0, t); t = jouer(s, t, 5, 60);
    // 30 s d'écran verrouillé : aucune image, puis la première image du retour (son écart contient l'absence) est oubliée.
    t += 30000; oublierTranche(s); noterTranche(s, t, 30000);
    t = jouer(s, t, 5, 60);
    gelerTranche(s, 160); // l'arrêt doré d'une projection : 0,16 s figées exprès
    finirSuivi(s, t);
    assert.equal(Math.round(reelTotal(s)! * 100) / 100, 9.84); // 10 s d'images, moins les 0,16 s figées
    assert.match(texteTranches([{ nom: 'Garde', debutS: 0, finS: 10 }], s, t), /10 s de jeu en 9\.8 s réelles \(×0\.98\)/);
  });

  it('une tranche hors de la liste est ignorée', () => {
    const s = suiviNeuf(2);
    entrerTranche(s, 5, 0); entrerTranche(s, -1, 0);
    assert.equal(s.courante, -1);
  });
});
