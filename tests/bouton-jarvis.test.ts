// Bouton JARVIS (02/12/2026) : déplaçable sur l'accueil (collé au bord, place gardée), annonce une seule fois.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  BAS_RESERVE, MARGE_BORD, PRESENTATION_JARVIS, TAILLE_BOUTON, annonceJarvisAMontrer, collerAuBord, depuisProportion, estAccueil, estGlisser, versProportion,
} from '../src/page/bouton-jarvis';

test('bouton JARVIS : un petit mouvement reste un appui, au-delà c\'est un glissement', () => {
  assert.equal(estGlisser(3, 4), false);
  assert.equal(estGlisser(6, 6), true);
});

test('bouton JARVIS : au lâcher, collé au bord le plus proche, jamais hors de l\'écran ni sur les onglets du bas', () => {
  const L = 390, H = 844;
  assert.deepEqual(collerAuBord({ x: 100, y: 300 }, L, H), { x: MARGE_BORD, y: 300 });
  assert.deepEqual(collerAuBord({ x: 250, y: 300 }, L, H), { x: L - TAILLE_BOUTON - MARGE_BORD, y: 300 });
  assert.equal(collerAuBord({ x: 10, y: -50 }, L, H).y, MARGE_BORD);
  assert.equal(collerAuBord({ x: 10, y: 9999 }, L, H).y, H - BAS_RESERVE - TAILLE_BOUTON);
});

test('bouton JARVIS : place gardée en proportion de l\'écran (téléphone tourné), place abîmée ignorée', () => {
  const v = versProportion({ x: 350, y: 422 }, 390, 844);
  assert.deepEqual(v, { cote: 'd', h: 0.5 });
  assert.deepEqual(depuisProportion(v, 780, 400), collerAuBord({ x: 780, y: 200 }, 780, 400));
  assert.equal(depuisProportion({ cote: 'x', h: 0.5 }, 390, 844), null);
  assert.equal(depuisProportion({ cote: 'g', h: 2 }, 390, 844), null);
  assert.equal(depuisProportion(null, 390, 844), null);
});

test('bouton JARVIS : déplaçable seulement sur l\'accueil', () => {
  for (const h of ['', '#', '#menu']) assert.equal(estAccueil(h), true);
  for (const h of ['#combat', '#support', '#profil']) assert.equal(estAccueil(h), false);
});

test('annonce JARVIS : une fois, après le tutoriel et la 1re étape du mode histoire, si pas encore découvert', () => {
  assert.equal(annonceJarvisAMontrer(false, true, 1), true);
  assert.equal(annonceJarvisAMontrer(true, true, 5), false); // déjà vue, « Plus tard », ou page Support ouverte
  assert.equal(annonceJarvisAMontrer(false, false, 3), false);
  assert.equal(annonceJarvisAMontrer(false, true, 0), false);
  assert.ok(PRESENTATION_JARVIS.length >= 2 && PRESENTATION_JARVIS.join(' ').includes('glisser'));
  // L'annonce est notée vue dès son ouverture, et la page Support compte aussi comme découverte.
  const accueil = readFileSync(new URL('../src/page/ecrans/accueil.ts', import.meta.url), 'utf8');
  assert.match(accueil, /noterJarvisDecouvert\(\);\s*const f = ouvrirFenetre/);
  assert.match(readFileSync(new URL('../src/page/ecrans/support.ts', import.meta.url), 'utf8'), /noterJarvisDecouvert\(\)/);
});
