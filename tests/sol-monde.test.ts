// Les détails du sol de l'Île principale (Corentin, 11/12/2026) : on marche dessus, seuls les buissons se contournent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { LIEUX } from '../src/monde/lieux';
import { bordDe, collisionner, dansVueDegagee, decorDuLieu, distanceSegment } from '../src/moteur/monde';
import { aDesDetails, detailsDuSol, zoneSol } from '../src/moteur/sol-monde';
import { distanceRivage, surTerre } from '../src/moteur/relief';

const ILE = LIEUX.ile, T = ILE.terrain!, G = REGLES.monde.relief.sol.ile, D = detailsDuSol(ILE);
const compte = (type: string) => D.filter((d) => d.type === type).length;
const auChemin = (x: number, z: number) => Math.min(...(ILE.chemins ?? []).flatMap((c) => c.slice(1).map((a, i) => distanceSegment(x, z, c[i], a))));

test('Sol : l’Île principale a de l’herbe, des fleurs, des coquillages, des palmes, des galets ; les autres îles aussi, pas les salles ni la ville', () => {
  assert.ok(compte('herbe') > 300 && compte('fleur') > 40 && compte('coquillage') > 40 && compte('palme') > 10 && compte('galet') > 40 && compte('bord') > 100);
  assert.deepEqual(detailsDuSol(ILE), D, 'toujours les mêmes détails aux mêmes endroits');
  assert.equal(aDesDetails(ILE), true);
  for (const id of ['club', 'newyork', 'pont-nations']) { assert.equal(aDesDetails(LIEUX[id]), false, id); assert.deepEqual(detailsDuSol(LIEUX[id]), []); }
  for (const id of ['competition', 'sociale', 'sable', 'lutteurs', 'montagne', 'evenement']) {
    const d = detailsDuSol(LIEUX[id]), l = LIEUX[id];
    assert.ok(d.length > 200, `${id} : ${d.length} détails seulement`);
    for (const x of d) assert.ok(!l.objets.some((b) => Math.abs(x.x - b.x) < b.l / 2 && Math.abs(x.z - b.z) < b.p / 2), `${id} : un détail dans un élément`);
  }
  assert.equal(detailsDuSol(LIEUX.sable).some((d) => d.type === 'fleur'), false, 'pas de fleurs sur le sable');
  assert.equal(zoneSol(ILE, 1, 1), zoneSol(ILE, G.zone - 1, 1));
});

test('Sol : chaque détail est à sa place (herbe sur la terre et hors des chemins, coquillages sur le sable, rien dans une maison)', () => {
  for (const d of D) {
    const ou = `${d.type} en (${d.x.toFixed(1)}, ${d.z.toFixed(1)})`;
    assert.ok(!ILE.objets.some((b) => Math.abs(d.x - b.x) < b.l / 2 && Math.abs(d.z - b.z) < b.p / 2), `${ou} : dans un élément`);
    if (d.type === 'herbe' || d.type === 'fleur' || d.type === 'caillou' || d.type === 'pousse') { assert.ok(surTerre(T, d.x, d.z), `${ou} : hors de la terre`); assert.ok(auChemin(d.x, d.z) >= G.herbe.libre, `${ou} : sur un chemin`); }
    if (d.type === 'coquillage' || d.type === 'bois') { const rive = -distanceRivage(T, d.x, d.z); assert.ok(rive > 0 && rive < REGLES.monde.relief.plage.largeur + 0.5, `${ou} : pas sur le sable (${rive.toFixed(2)})`); }
    if (d.type === 'bord' || d.type === 'terre') assert.ok(auChemin(d.x, d.z) < G.bord.ecart + 0.5, `${ou} : loin de tout chemin`);
  }
});

test('Sol : on marche sur les détails, seuls les buissons se contournent, sans cacher un bâtiment ni boucher un passage', () => {
  const decor = decorDuLieu(ILE), buissons = decor.filter((o) => o.type === 'buisson'), F = REGLES.monde.relief.fourni.ile;
  assert.ok(buissons.length >= 10, `${buissons.length} buissons`);
  for (const b of buissons) {
    assert.equal(b.r, F.buissons.rayon);
    assert.equal(dansVueDegagee(ILE.objets, b.x, b.z, F.vue), false, 'un buisson devant un bâtiment');
    assert.ok(auChemin(b.x, b.z) >= REGLES.monde.relief.libreChemin, 'un buisson sur un chemin');
    for (const o of decor) if (o !== b) assert.ok(Math.hypot(o.x - b.x, o.z - b.z) >= o.r + b.r + 2 * REGLES.monde.rayonPerso, 'on ne passe pas entre un buisson et son voisin');
  }
  // Un détail du sol n'arrête jamais le joueur : s'il n'y a pas d'arbre ni de buisson là, il y reste.
  const durs = decor.filter((o) => o.r > 0);
  for (const d of D.filter((x) => x.type === 'herbe').slice(0, 80)) {
    if (durs.some((o) => Math.hypot(o.x - d.x, o.z - d.z) < o.r + REGLES.monde.rayonPerso + 0.05)) continue;
    const p = collisionner({ x: d.x, z: d.z }, ILE.objets, bordDe(ILE), decor);
    assert.ok(Math.hypot(p.x - d.x, p.z - d.z) < 1e-6, 'une touffe d’herbe repousse le joueur');
  }
});

test('Sol peint (audit 2C) : de petits cailloux et des pousses dans l’herbe, plus serrée qu’avant ; aucune pousse sur l’Île du Sable', () => {
  assert.ok(compte('caillou') > 80 && compte('pousse') > 80, `${compte('caillou')} cailloux, ${compte('pousse')} pousses`);
  assert.ok(compte('herbe') + compte('fleur') > 800, 'l’herbe plus serrée');
  for (const d of D.filter((x) => x.type === 'caillou' || x.type === 'pousse')) assert.equal(d.variante, 0, 'une seule forme : une seule série par zone');
  const sable = detailsDuSol(LIEUX.sable);
  assert.equal(sable.some((d) => d.type === 'pousse'), false);
  assert.ok(sable.some((d) => d.type === 'caillou'), 'des cailloux dans le peu d’herbe du sable');
  // jamais deux détails au même endroit : les cailloux et les pousses prennent des places restées nues
  const places = new Set(D.filter((x) => ['herbe', 'fleur', 'caillou', 'pousse'].includes(x.type)).map((x) => `${x.x.toFixed(3)}/${x.z.toFixed(3)}`));
  assert.equal(places.size, compte('herbe') + compte('fleur') + compte('caillou') + compte('pousse'));
});
