// Le ciel du monde ouvert : heure du jeu, vrai soleil selon la date, créneaux, ombres (src/moteur/ciel.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { cielDe, heureDuJeu, jourDeLAnnee, NOMS_CRENEAUX, type Creneau } from '../src/moteur/ciel';

const le = (mois: number, jour: number, h: number, min = 0) => new Date(2026, mois - 1, jour, h, min, 0);
// L'heure réelle qui donne une heure du jeu voulue, dans la première journée de jeu (de 0 h à 4 h réelles).
const aHeureJeu = (mois: number, jour: number, heureJeu: number) => { const m = (heureJeu / 24) * REGLES.monde.ciel.dureeJourHeures * 60; return le(mois, jour, Math.floor(m / 60), Math.round(m % 60)); };

test('ciel : une journée du jeu dure 4 h réelles (six journées par jour)', () => {
  assert.equal(REGLES.monde.ciel.dureeJourHeures, 4);
  assert.equal(heureDuJeu(le(12, 10, 0)), 0);
  assert.equal(heureDuJeu(le(12, 10, 2)), 12); // midi du jeu
  assert.equal(heureDuJeu(le(12, 10, 4)), 0); // une nouvelle journée commence
  assert.equal(heureDuJeu(le(12, 10, 14)), 12);
  assert.ok(Math.abs(heureDuJeu(le(12, 10, 21, 30)) - 9) < 1e-9);
});

test('ciel : le soleil se lève à l’est, passe au sud en hiver et se couche à l’ouest', () => {
  const matin = cielDe(aHeureJeu(12, 10, 7.5)), midi = cielDe(aHeureJeu(12, 10, 12)), soir = cielDe(aHeureJeu(12, 10, 16.5));
  assert.ok(matin.azimut > 90 && matin.azimut < 150, `matin : ${matin.azimut}`);
  assert.ok(Math.abs(midi.azimut - 180) < 1, `midi : ${midi.azimut}`);
  assert.ok(soir.azimut > 210 && soir.azimut < 270, `soir : ${soir.azimut}`);
  // Les ombres partent à l'opposé du soleil : vers l'ouest le matin (x négatif), vers le nord à midi, vers l'est le soir.
  assert.ok(matin.vers.x > 0 && soir.vers.x < 0, 'le soleil est à l’est le matin, à l’ouest le soir');
  assert.ok(midi.vers.z > 0, 'à midi en hiver, le soleil est au sud');
  assert.ok(midi.hauteur > matin.hauteur && midi.hauteur > soir.hauteur);
});

test('ciel : vrai soleil selon la date — journées plus courtes et soleil plus bas en décembre qu’en juin', () => {
  const dec = cielDe(aHeureJeu(12, 21, 12)), juin = cielDe(aHeureJeu(6, 21, 12));
  assert.ok(dec.coucher - dec.lever < 11.2 && dec.coucher - dec.lever > 10.6, `décembre : ${dec.coucher - dec.lever} h`);
  assert.ok(juin.coucher - juin.lever > 12.8 && juin.coucher - juin.lever < 13.4, `juin : ${juin.coucher - juin.lever} h`);
  assert.ok(Math.abs(dec.hauteur - (90 - 17.9 - 23.44)) < 0.6, `décembre : ${dec.hauteur}°`);
  assert.ok(juin.hauteur > 84, `juin : ${juin.hauteur}° (presque au zénith)`);
  assert.equal(jourDeLAnnee(le(1, 1, 0)), 1);
  assert.equal(jourDeLAnnee(le(12, 31, 0)), 365);
});

test('ciel : quatre créneaux dans l’ordre — matin, jour, soir, nuit — calés sur le lever et le coucher', () => {
  const C = REGLES.monde.ciel.creneaux, { lever, coucher } = cielDe(le(12, 10, 0));
  const a = (h: number) => cielDe(aHeureJeu(12, 10, h)).creneau;
  assert.equal(a(lever - C.aube - 0.3), 'nuit');
  assert.equal(a(lever + 0.2), 'matin');
  assert.equal(a(lever + C.matin + 0.2), 'jour');
  assert.equal(a(12), 'jour');
  assert.equal(a(coucher - C.soir + 0.2), 'soir');
  assert.equal(a(coucher + C.crepuscule + 0.3), 'nuit');
  assert.equal(a(0.5), 'nuit');
  const suite: Creneau[] = [];
  for (let h = 0; h < 24; h += 0.1) { const c = a(h); if (suite[suite.length - 1] !== c) suite.push(c); }
  assert.deepEqual(suite, ['nuit', 'matin', 'jour', 'soir', 'nuit']);
  for (const c of ['matin', 'jour', 'soir', 'nuit'] as const) assert.ok(NOMS_CRENEAUX[c].nom && NOMS_CRENEAUX[c].annonce && NOMS_CRENEAUX[c].signe);
});

test('ciel : la lumière monte et descend en douceur ; les ombres s’allongent quand le soleil est bas, sans jamais être sans fin', () => {
  const K = REGLES.monde.ciel;
  let avant = cielDe(aHeureJeu(12, 10, 0));
  assert.equal(avant.lumiere, 0);
  assert.equal(avant.astre, 'lune');
  for (let h = 0.1; h < 24; h += 0.1) {
    const c = cielDe(aHeureJeu(12, 10, h));
    assert.ok(Math.abs(c.lumiere - avant.lumiere) < 0.2, `pas de saut de lumière à ${h.toFixed(1)} h`);
    assert.ok(c.force >= 0 && c.force <= 1 && c.dore >= 0 && c.dore <= 1);
    if (c.astre !== avant.astre) assert.ok(c.force < 0.05 && avant.force < 0.05, `le soleil et la lune se relaient dans le noir (${h.toFixed(1)} h)`);
    assert.ok(Math.abs(Math.hypot(c.vers.x, c.vers.y, c.vers.z) - 1) < 1e-9);
    assert.ok(c.vers.y >= Math.sin((K.hauteurMin * Math.PI) / 180) - 1e-9, 'l’astre qui éclaire ne descend pas sous la hauteur minimale');
    avant = c;
  }
  const matin = cielDe(aHeureJeu(12, 10, 7.5)), midi = cielDe(aHeureJeu(12, 10, 12));
  assert.ok(matin.vers.y < midi.vers.y, 'ombres plus longues le matin qu’à midi');
  assert.equal(midi.lumiere, 1);
  assert.equal(midi.dore, 0);
  assert.ok(matin.dore > 0.3, `lumière dorée le matin : ${matin.dore}`);
  assert.ok(cielDe(aHeureJeu(12, 10, 0)).force <= K.lune);
});
