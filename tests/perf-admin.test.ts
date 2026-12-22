// Lot F2.1c (22/12/2026) : la porte et l'interrupteur du compteur de performances, et son branchement dans le combat.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CLE_PERF, lireInterrupteur, porteOuverte } from '../src/page/perf-admin';

/** Un stockage factice (comme localStorage). */
function stock(init: Record<string, string> = {}) {
  const m = new Map(Object.entries(init));
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); }, m };
}

describe('Compteur de performances : qui le voit', () => {
  it('l’administrateur, partout', () => {
    assert.equal(porteOuverte(true, 'bailetco.github.io'), true);
  });
  it('un joueur, jamais (version des joueurs, version de test, adresse réseau)', () => {
    assert.equal(porteOuverte(false, 'bailetco.github.io'), false);
    assert.equal(porteOuverte(false, '172.20.10.2'), false);
  });
  it('l’adresse locale du Mac, pour les mesures de Claude (choix de Corentin)', () => {
    for (const h of ['localhost', '127.0.0.1', '[::1]']) assert.equal(porteOuverte(false, h), true, h);
  });
});

describe('Compteur de performances : l’interrupteur', () => {
  it('éteint par défaut', () => {
    assert.equal(lireInterrupteur('', stock()), false);
  });
  it('?perf l’allume et le garde sur ce téléphone ; ?noperf l’éteint', () => {
    const s = stock();
    assert.equal(lireInterrupteur('?perf', s), true);
    assert.equal(s.m.get(CLE_PERF), '1');
    assert.equal(lireInterrupteur('', s), true, 'gardé au lancement suivant');
    assert.equal(lireInterrupteur('?noperf', s), false);
    assert.equal(s.m.has(CLE_PERF), false);
  });
  it('stockage absent ou refusé : éteint, sans erreur', () => {
    assert.equal(lireInterrupteur('?perf', null), false);
    const refuse = { getItem: () => { throw new Error('refusé'); }, setItem: () => { throw new Error('refusé'); }, removeItem: () => { throw new Error('refusé'); } };
    assert.equal(lireInterrupteur('?perf', refuse), false);
  });
  it('rien dans la sauvegarde du joueur : une clé à part', () => {
    assert.equal(CLE_PERF, 'wbc-perf');
    assert.notEqual(CLE_PERF, 'wbc-collection-v1');
  });
});

describe('Compteur de performances : branché dans le combat du Tapis Libre', () => {
  const jeu = readFileSync(new URL('../src/page/tapis-libre/jeu.ts', import.meta.url), 'utf8');
  it('éteint pour tous (null) sauf si compteurAllume(), ou pour la séquence de mesure (lot F2.2b, réservée à la porte ouverte)', () => {
    assert.match(jeu, /const perfNeuf = \(\) => \(\{ m: mesureNeuve\(\)/);
    assert.match(jeu, /let perf = compteurAllume\(\) \? perfNeuf\(\) : null;/);
    // Ailleurs, le compteur ne s'allume que dans la séquence de mesure, et elle ne part que par la porte de l'administrateur.
    assert.equal((jeu.match(/perf = perfNeuf\(\)/g) ?? []).length, 1);
    assert.match(jeu, /function mesurer\(\) \{[\s\S]{0,300}if \(!perf\) perf = perfNeuf\(\);/);
    assert.match(jeu, /const diag = diagnosticPermis\(\) \? \{ texte: \(base: BaseDiagnostic\) => texteDuCombat\(base\), \.\.\.\(o\.ligne \? \{\} : \{ mesurer: \(\) => mesurer\(\) \}\) \} : undefined;/);
  });
  it('l’écart brut est lu AVANT le plafond de 0,1 s', () => {
    assert.match(jeu, /brut = maintenant - dernier, dt = Math\.min\(0\.1, brut \/ 1000\)/);
  });
  it('seulement le combat qui se joue : ni accueil, ni pause, ni onglet caché ; à deux, ni attente ni compte à rebours', () => {
    assert.match(jeu, /const compter = \(o\.ligne \? phaseLigneVue === 'combat' : page\.dataset\.etape === 'combat' && !enPause\) && !document\.hidden;/);
    assert.match(jeu, /const calcul = \{ regles: tRegles - maintenant, scene: tScene - tRegles, ecran: performance\.now\(\) - tScene \};/);
    assert.match(jeu, /if \(compter\) \{ noterImage\(perf\.m, maintenant, brut, calcul, !o\.ligne\); if \(suivi\) noterTranche\(suivi, maintenant, brut, calcul\); \}/);
    assert.match(jeu, /else \{ oublierProchaine\(perf\.m\); if \(suivi && suivi\.courante >= 0\) oublierProchaine\(suivi\.mesures\[suivi\.courante\]\); \}/);
  });
  it('la 3D ne compte que pendant les images mesurées, et tout repart de zéro à chaque combat (relecture)', () => {
    assert.match(jeu, /noter3D\(compter\)/);
    assert.match(jeu, /d\.attente \+= s\.secours\.attente - p\.secours\.attente/);
    for (const ou of [/function depart\([^)]*\) \{[\s\S]{0,300}perfRepartir\(\)/, /function essayer\([^)]*\) \{[\s\S]{0,300}perfRepartir\(\)/, /function departLigne\(\) \{\s*partie\+\+; perfRepartir\(\)/]) assert.match(jeu, ou);
    assert.match(jeu, /visibilitychange', \(\) => \{ dernier = performance\.now\(\); if \(perf\) oublierProchaine\(perf\.m\); \}/);
  });
});
