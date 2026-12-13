// Objets Nemea à l'événement Nemea (étape 3 Nemea, choix de Corentin le 06/12/2026) : quêtes (I, II, III), défi du
// jour, stand en pièces (I 40, II 100), puis stand « édition limitée » après l'événement (tests/edition-limitee.test.ts).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EVENEMENT_NEMEA as E, lireObjet } from '../src/moteur';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';
import { noterMarques } from '../src/page/marques';
import { acheterObjetStand, donnerObjetsNemea, objetDefiNemea, objetsAuStand } from '../src/page/objets-nemea';

function collection() {
  const c = nouvelleCollection();
  c.coach = 'Corentin';
  return c;
}

test('quêtes Nemea : chaque quête a son objet Nemea, I pour les 2 premières, II pour les 2 suivantes, III pour la dernière', () => {
  for (const carte of new Set(E.quetes.map((q) => q.carte))) {
    const niveaux = E.quetes.filter((q) => q.carte === carte).map((q) => lireObjet(E.objets.quetes[q.id])!);
    assert.deepEqual(niveaux.map((o) => o.niveau), [1, 1, 2, 2, 3]);
    assert.ok(niveaux.every((o) => o.marque === 'nemea'));
  }
});

test('quête réussie et défi du jour pendant l\'événement : objets donnés une seule fois, gardés à la sauvegarde', () => {
  const c = collection();
  for (let i = 0; i < 5; i++) noterMarques(c, { type: 'combat', gagne: true, mode: 'arene' } as never, '2026-12-27');
  assert.ok(c.marques.faites.includes('nemea-c1'));
  c.defiJour = { jour: '2026-12-27', essais: 1, reussi: true };
  const donnes = donnerObjetsNemea(c, '2026-12-27');
  assert.deepEqual(donnes.sort(), [E.objets.quetes['nemea-c1'], objetDefiNemea('2026-12-27')].sort());
  assert.equal(lireObjet(objetDefiNemea('2026-12-27'))!.niveau, 1);
  assert.deepEqual(donnerObjetsNemea(c, '2026-12-27'), []);
  assert.deepEqual(donnerObjetsNemea(depuisSauvegarde(JSON.parse(JSON.stringify(c))), '2026-12-27'), []);
  // Défi réussi hors de l'événement : pas d'objet Nemea.
  const d = collection();
  d.defiJour = { jour: '2026-12-20', essais: 1, reussi: true };
  assert.deepEqual(donnerObjetsNemea(d, '2026-12-20'), []);
});

test('stand Nemea : objets I et II en pièces, seulement pendant l\'événement', () => {
  assert.equal(objetsAuStand().length, 20);
  assert.ok(objetsAuStand().every((id) => lireObjet(id)!.marque === 'nemea' && lireObjet(id)!.niveau < 3));
  const c = collection();
  c.dollars = 130;
  assert.equal(acheterObjetStand(c, 'nemea-casque-1', '2026-12-26'), null);
  assert.equal(c.dollars, 130 - E.objets.stand[1]);
  assert.equal(c.objets['nemea-casque-1'], 1);
  assert.match(acheterObjetStand(c, 'nemea-casque-2', '2026-12-26') ?? '', /Il te faut 100 pièces/);
  assert.match(acheterObjetStand(c, 'nemea-casque-3', '2026-12-26') ?? '', /achète pas/);
  assert.match(acheterObjetStand(c, 'casque-1', '2026-12-26') ?? '', /achète pas/);
  assert.match(acheterObjetStand(c, 'nemea-casque-1', '2027-01-02') ?? '', /fermé/);
  assert.match(acheterObjetStand(c, 'nemea-casque-1', '2026-12-25') ?? '', /fermé/);
});

test('chaque objet Nemea a sa propre image (planches N1 à N3, 06/12/2026)', async () => {
  const { existsSync } = await import('node:fs');
  const { NEMEA_ILLUSTRE, imageObjet } = await import('../src/page/objets');
  const { OBJETS_NEMEA } = await import('../src/moteur/objets');
  assert.ok(NEMEA_ILLUSTRE);
  assert.equal(OBJETS_NEMEA.length, 30);
  const vues = new Set<string>();
  for (const id of OBJETS_NEMEA) {
    const img = imageObjet(id);
    assert.match(img, /^objet-nemea-/, id);
    assert.ok(existsSync(`public/ui/icones/${img}.webp`), `${id} : public/ui/icones/${img}.webp manquante`);
    vues.add(img);
  }
  assert.equal(vues.size, 30, 'une image différente par objet et par niveau');
});

test('objets Noël : chaque niveau illustré a sa propre image, les autres gardent celle de l\'objet classique', async () => {
  const { OBJETS_NOEL } = await import('../src/moteur');
  const { imageObjet, NOEL_NIVEAUX_ILLUSTRES } = await import('../src/page/objets');
  const { existsSync } = await import('node:fs');
  for (const id of OBJETS_NOEL) {
    const img = imageObjet(id);
    const illustre = NOEL_NIVEAUX_ILLUSTRES.includes(lireObjet(id)!.niveau);
    assert.equal(img.startsWith('objet-noel-'), illustre, id);
    assert.ok(existsSync(`public/ui/icones/${img}.webp`), `${id} : ${img}.webp manquant`);
  }
});
