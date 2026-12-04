// Annonces de JARVIS dans le chat général (04/12/2026) : textes, images, liens, dates.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ANNONCES_BOUTON, ANNONCES_CHAT, ANNONCES_DATEES, annoncesDues, imageAnnonce, idMessageAnnonce } from '../src/page/annonces-chat';
import { TAILLE_MESSAGE, estEpingle, epinglesVisibles, imageAnnonceValide, lienAnnonceValide, verifierProgrammation, DUREE_EPINGLE_ANNONCE, PROGRAMMATION_MAX } from '../functions/src/chat-general-regles';

test('chaque annonce : texte court, image présente et sûre, lien vers un écran du jeu', () => {
  const ids = new Set<string>();
  for (const a of ANNONCES_CHAT) {
    assert.ok(!ids.has(a.id), `annonce en double : ${a.id}`); ids.add(a.id);
    assert.ok(a.texte.length > 20 && a.texte.length <= TAILLE_MESSAGE, `${a.id} : ${a.texte.length} caractères`);
    assert.ok(!/#\w|lien en bio|\[/.test(a.texte), `${a.id} : hashtag, « lien en bio » ou [crochets] à retirer`);
    assert.ok(imageAnnonceValide(imageAnnonce(a)), `${a.id} : nom d'image`);
    assert.ok(existsSync(`public/${imageAnnonce(a)}`), `${a.id} : image manquante`);
    if (a.lien) assert.ok(lienAnnonceValide(a.lien) && a.bouton, `${a.id} : lien ou bouton`);
    assert.ok(idMessageAnnonce(a).length <= 40, `${a.id} : identifiant trop long pour le chat`);
  }
});

test('le calendrier de l\'Avent part chaque jour, du 1er au 25 à 18 h, le cadeau du 1er au 24 à 6 h', () => {
  for (let j = 1; j <= 25; j++) {
    const jour = `2026-12-${String(j).padStart(2, '0')}`;
    assert.deepEqual(annoncesDues(jour, 5).map((a) => a.id), [], `${jour} 5 h`);
    assert.deepEqual(annoncesDues(jour, 6).map((a) => a.id), j <= 24 ? [`avent-cadeau-${jour.slice(-2)}`] : []);
    assert.equal(annoncesDues(jour, 18).length, j <= 24 ? 2 : 1);
  }
  assert.deepEqual(annoncesDues('2026-12-26', 23), []);
  assert.ok(ANNONCES_DATEES.every((a) => a.jour && typeof a.heure === 'number'));
  assert.ok(ANNONCES_BOUTON.every((a) => !a.jour));
});

test('les 3 dernières annonces restent épinglées, 5 jours au plus ; un épinglé à la main reste', () => {
  const t = 1_000_000;
  const J = 24 * 3_600_000;
  assert.equal(DUREE_EPINGLE_ANNONCE, 5 * J);
  const an = (n: number, age: number) => ({ id: `a${n}`, annonce: `a${n}`, epingle: true, quand: t - age, epingleJusqua: t - age + DUREE_EPINGLE_ANNONCE });
  const main = { id: 'm', epingle: true, quand: t - 10 * J };
  const vus = epinglesVisibles([an(1, 4 * J), an(2, 3 * J), an(3, 2 * J), an(4, J), main, an(5, 6 * J)], t).map((m) => m.id);
  assert.deepEqual(vus, ['a4', 'a3', 'a2', 'm']);
  assert.ok(estEpingle({ epingle: true, epingleJusqua: t + DUREE_EPINGLE_ANNONCE }, t + 3_600_000));
  assert.ok(!estEpingle({ epingle: true, epingleJusqua: t + DUREE_EPINGLE_ANNONCE }, t + DUREE_EPINGLE_ANNONCE));
  assert.ok(estEpingle({ epingle: true }, t * 1000));
  assert.ok(!estEpingle({}, t));
});

test('seules les images d\'annonce et les écrans du jeu sont acceptés', () => {
  assert.ok(!imageAnnonceValide('https://site.com/a.webp'));
  assert.ok(!imageAnnonceValide('annonces/../x.webp'));
  assert.ok(!lienAnnonceValide('https://site.com'));
  assert.ok(!lienAnnonceValide('javascript:alert(1)'));
  assert.ok(lienAnnonceValide('#collection'));
});

test('une annonce se programme dans le futur, 90 jours au plus', () => {
  const t = 1_700_000_000_000;
  assert.equal(verifierProgrammation(t + 3_600_000, t), t + 3_600_000);
  assert.equal(verifierProgrammation(t - 3_600_000, t), null);
  assert.equal(verifierProgrammation(t + PROGRAMMATION_MAX + 1, t), null);
  assert.equal(verifierProgrammation('demain', t), null);
});
