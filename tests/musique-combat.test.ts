// La musique qui monte avec le combat (essai n° 4, 23/12/2026) : la tension selon le temps et le score affichés, le filtre et
// le volume qu'elle donne, les transitions sans saut (src/moteur/musique-combat.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { adoucir, sonDeLaTension, tensionDuCombat, type CombatEcoute } from '../src/moteur/musique-combat';
import { ecartDe, tapisNeuf } from '../src/moteur/tapis-libre';

const M = REGLES.son.musiqueCombat;
const etat = (o: Partial<CombatEcoute> = {}): CombatEcoute => ({ ...tapisNeuf({ mode: o.mode ?? 'libre' }), ...o });
/** La tension de lutte libre (2 périodes de 3 min) à `ecoule` secondes, avec ce score. */
const libre = (ecoule: number, score: [number, number]) => tensionDuCombat(etat({ periode: ecoule < 180 ? 1 : 2, temps: ecoule < 180 ? 180 - ecoule : 360 - ecoule, score }));

test('au coup d’envoi, la tension est nulle : la musique commence feutrée', () => {
  for (const mode of ['libre', 'folk', 'reflexe'] as const) assert.equal(tensionDuCombat(tapisNeuf({ mode })), 0, mode);
  assert.deepEqual(sonDeLaTension(0), { etouffe: M.filtreBasHz, volume: M.volumeBas });
});

test('serré : elle monte avec le temps et devient pleine dans les dernières secondes', () => {
  const t = [0, 60, 120, 180, 240, 300, 330].map((s) => libre(s, [3, 2]));
  for (let i = 1; i < t.length; i++) assert.ok(t[i]! > t[i - 1]!, `${i} : ${t}`);
  assert.ok(t[5]! < 0.75);
  assert.equal(libre(360 - M.finPleinS, [3, 2]), 1);
  assert.equal(libre(359, [4, 4]), 1);
});

test('à sens unique : elle reste basse jusqu’au bout', () => {
  for (let s = 0; s <= 360; s += 5) assert.ok(libre(s, [8, 0]) < 0.35, `${s} s`);
  for (let s = 30; s <= 360; s += 30) assert.ok(libre(s, [8, 0]) < libre(s, [2, 2]), `${s} s`);
});

test('pas de montée finale à la fin d’une période qui ne peut pas finir le combat', () => {
  assert.ok(libre(175, [1, 1]) < 0.4);
});

test('point en or : tension pleine, la musique d’origine', () => {
  assert.equal(tensionDuCombat(etat({ orPoint: true, temps: 60 })), 1);
  assert.deepEqual(sonDeLaTension(1), { etouffe: null, volume: 1 });
});

test('l’écart est rapporté à celui qui donne la victoire dans le style', () => {
  const fin = (mode: 'libre' | 'folk') => tensionDuCombat(etat({ mode, periode: mode === 'folk' ? 3 : 2, temps: 0, score: [ecartDe(mode)! - 1, 0] }));
  assert.ok(Math.abs(fin('libre') - M.avantLaFin * (M.sensUnique + (1 - M.sensUnique) / ecartDe('libre')!)) < 1e-9);
  assert.ok(fin('folk') < fin('libre')); // 14 points d'avance sur 15 : encore plus loin d'un combat serré que 9 sur 10
});

test('style Réflexe : une période qui peut finir le combat a sa montée finale', () => {
  const P = REGLES.combat3d.tapisLibre.reflexe.periodesS;
  const e = (manches: [number, number], score: [number, number]) => tensionDuCombat(etat({ mode: 'reflexe', periode: 2, temps: 5, manches, score }));
  assert.ok(P.length === 3);
  assert.equal(e([1, 0], [4, 5]), 1);
  assert.ok(e([0, 0], [4, 5]) < 0.75);
  assert.ok(e([1, 0], [9, 0]) < 0.3);
});

test('des périodes choisies à l’Entraînement comptent pour la durée', () => {
  const e = tapisNeuf({ periodesS: [60] });
  e.temps = 30;
  assert.ok(Math.abs(tensionDuCombat(e) - 0.5 * M.avantLaFin) < 1e-9);
});

test('transitions : à vitesse limitée, sans dépasser, plusieurs secondes de bas en haut', () => {
  assert.equal(adoucir(0, 1, 1), M.vitesseParS);
  assert.equal(adoucir(1, 0, 1), 1 - M.vitesseParS);
  assert.equal(adoucir(0.5, 0.51, 1), 0.51);
  assert.equal(adoucir(0.5, 1, -1), 0.5);
  assert.ok(1 / M.vitesseParS >= 8);
});

test('paliers : le volume et le filtre montent sans jamais faire un pas qui s’entend', () => {
  let avant = sonDeLaTension(0);
  for (let i = 1; i <= 1000; i++) {
    const s = sonDeLaTension(i / 1000);
    assert.ok(s.volume >= avant.volume);
    assert.ok(20 * Math.log10(s.volume / avant.volume) < 0.5, `volume à ${i / 1000}`);
    assert.ok((s.etouffe ?? M.filtreHautHz) >= (avant.etouffe ?? M.filtreHautHz));
    assert.ok((s.etouffe ?? M.filtreHautHz) / (avant.etouffe ?? M.filtreHautHz) < 1.2, `filtre à ${i / 1000}`); // moins d'un tiers d'octave
    avant = s;
  }
  // Entre deux regards du chef d'orchestre, la tension ne franchit qu'un palier.
  assert.ok((M.vitesseParS * REGLES.son.veilleMs) / 1000 <= M.palier);
});
