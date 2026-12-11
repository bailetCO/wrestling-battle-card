// Le décor fourni de l'Île principale (Corentin, 11/12/2026) : plus d'arbres et de rochers, et aucun bâtiment caché.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { LIEUX } from '../src/monde/lieux';
import { dansVueDegagee, decorDuLieu } from '../src/moteur/monde';
import { distanceRivage, surTerre } from '../src/moteur/relief';

const F = REGLES.monde.relief.fourni, ILE = LIEUX.ile, G = F.ile, D = decorDuLieu(ILE);

test('Décor fourni : aucun arbre devant un bâtiment de l’Île principale (côté porte et côté caméra)', () => {
  for (const o of D.filter((x) => x.type === 'arbre')) assert.equal(dansVueDegagee(ILE.objets, o.x, o.z, G.vue), false, `un ${o.essence} cache un élément, en (${o.x.toFixed(1)}, ${o.z.toFixed(1)})`);
  // Devant un bâtiment, seuls de petits rochers bas sont permis.
  for (const o of D.filter((x) => x.type === 'rocher' && !x.mer && dansVueDegagee(ILE.objets, x.x, x.z, G.vue))) assert.ok(o.haut <= 1, 'un gros rocher devant un bâtiment');
});

test('Décor fourni : la vue dégagée suit la porte et le sud', () => {
  const b = { ...ILE.objets[0], x: 0, z: 0, l: 4, p: 4, porte: { x: 4, z: 0 } }, vue = { marge: 1, profondeur: 6 };
  assert.equal(dansVueDegagee([b], 0, 5, vue), true, 'au sud, devant la caméra');
  assert.equal(dansVueDegagee([b], 6, 0, vue), true, 'devant la porte (à l’est)');
  assert.equal(dansVueDegagee([b], -6, 0, vue), false, 'derrière (à l’ouest)');
  assert.equal(dansVueDegagee([b], 0, -5, vue), false, 'au nord');
  assert.equal(dansVueDegagee([b], 0, 12, vue), false, 'trop loin');
});

test('Décor fourni : l’Île principale est bien plus fournie, avec des rochers à terre et dans l’eau', () => {
  const arbres = D.filter((o) => o.type === 'arbre'), terre = D.filter((o) => o.type === 'rocher' && !o.mer), mer = D.filter((o) => o.mer);
  assert.ok(D.length >= 110, `${D.length} éléments seulement`);
  assert.ok(arbres.length >= 55 && terre.length >= 10 && mer.length >= 20);
  for (const o of mer) { // dans l'eau, après le sable, loin des ponts et des quais, sans gêner la marche
    assert.equal(surTerre(ILE.terrain!, o.x, o.z), false);
    assert.ok(-distanceRivage(ILE.terrain!, o.x, o.z) > REGLES.monde.relief.plage.largeur + REGLES.monde.relief.plage.eau, 'un rocher sur la plage');
    assert.equal(o.r, 0);
  }
});

test('Décor fourni : étendu aux autres îles en relief (validé par Corentin), avec la même règle de vue dégagée', () => {
  const ILES = ['ile', 'competition', 'sociale', 'sable', 'lutteurs', 'montagne', 'evenement'];
  assert.deepEqual(Object.keys(F), ILES);
  for (const id of ILES) {
    const l = LIEUX[id], d = decorDuLieu(l);
    assert.ok(d.some((o) => o.type === 'rocher' && !o.mer) && d.some((o) => o.mer) && d.some((o) => o.type === 'buisson'), `${id} : il manque des rochers ou des buissons`);
    for (const o of d.filter((x) => x.type === 'arbre' || x.type === 'buisson')) assert.equal(dansVueDegagee(l.objets, o.x, o.z, F[id].vue), false, `${id} : un ${o.essence ?? o.type} cache un élément, en (${o.x.toFixed(1)}, ${o.z.toFixed(1)})`);
    for (const o of d.filter((x) => x.mer)) assert.equal(surTerre(l.terrain!, o.x, o.z), false, `${id} : un rocher de mer sur la terre`);
  }
  assert.equal(decorDuLieu(LIEUX.newyork).some((o) => o.type === 'rocher' || o.type === 'buisson'), false, 'New York ne change pas');
});
