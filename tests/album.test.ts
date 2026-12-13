// L'Album de l'archipel (src/moteur/album.ts ; chiffres : REGLES.album) : une page par île, un booster par page complète.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { LIEUX } from '../src/monde/lieux';
import { casesAlbum, pageAlbum, pagesAlbum, persosDeLAlbum, pourcentAlbum, recompenseAlbum, tamponAlbum, totalAlbum } from '../src/moteur/album';
import { carnetVide, noterCombatCarnet, noterPerso, noterTrouvaille, type EtatCarnet } from '../src/moteur/carnet';

const A = REGLES.album;
/** Un carnet où toute la page d'une île est remplie. */
function pleine(lieu: string, e: EtatCarnet = carnetVide()): EtatCarnet {
  const p = pageAlbum(lieu)!;
  for (const id of p.lutteurs) e = noterCombatCarnet(e, id, true, 'x');
  for (const x of p.persos) e = noterPerso(e, x.ids[0]);
  for (const id of p.trouvailles) e = noterTrouvaille(e, id);
  return e;
}

test('Album : sept pages, une par île de l’archipel, dans l’ordre', () => {
  assert.deepEqual(pagesAlbum().map((p) => p.lieu), ['ile', 'montagne', 'competition', 'sociale', 'sable', 'lutteurs', 'evenement']);
  for (const p of pagesAlbum()) assert.ok(LIEUX[p.lieu], `île inconnue : ${p.lieu}`);
});
test('Album : les lutteurs à battre d’une île sont les gardiens du pont qui y mène (Malik sur l’Île principale)', () => {
  assert.deepEqual(pageAlbum('sociale')!.lutteurs, ['afrique-4', 'ouzbekistan-3']);
  assert.deepEqual(pageAlbum('sable')!.lutteurs, ['kirghizistan-1', 'iran-2', 'georgie-2']);
  assert.deepEqual(pageAlbum('montagne')!.lutteurs, ['classique-tengiz']);
  assert.deepEqual(pageAlbum('ile')!.lutteurs, ['classique-malik']);
});
test('Album : les trouvailles d’une île sont ses objets cachés', () => {
  for (const p of pagesAlbum()) assert.deepEqual(p.trouvailles, REGLES.collectionObjets.caches.filter((c) => c.lieu === p.lieu).map((c) => c.id));
  assert.equal(pagesAlbum().reduce((n, p) => n + p.trouvailles.length, 0), REGLES.collectionObjets.caches.length);
});
test('Album : chaque personnage à rencontrer existe dans le monde, sur l’île de sa page (ou dans une de ses maisons)', () => {
  for (const p of pagesAlbum()) {
    assert.ok(p.persos.length > 0, `${p.lieu} : aucun personnage`);
    for (const x of p.persos) for (const id of x.ids) {
      const lieu = Object.values(LIEUX).find((l) => l.objets.some((o) => o.id === id));
      assert.ok(lieu, `${id} : introuvable dans le monde`);
      assert.equal(lieu!.dehors?.lieu ?? lieu!.id, p.lieu, `${id} n'est pas sur ${p.lieu}`);
    }
  }
  assert.ok(persosDeLAlbum().has('quentin'));
});
test('Album : une case se remplit quand le lutteur est battu, le personnage rencontré, l’objet trouvé', () => {
  const p = pageAlbum('sociale')!;
  let e = noterCombatCarnet(undefined, 'afrique-4', false, 'pont-sociale'); // affronté, pas battu : la case reste vide
  assert.deepEqual(casesAlbum(p, e).lutteurs, [false, false]);
  e = noterCombatCarnet(e, 'afrique-4', true, 'pont-sociale');
  e = noterPerso(e, 'toto-sociale-2'); // Toto compte, quelle que soit sa cachette
  e = noterTrouvaille(e, p.trouvailles[0]);
  const c = casesAlbum(p, e);
  assert.deepEqual([c.lutteurs, c.persos, c.trouvailles[0]], [[true, false], [true], true]);
  assert.equal(c.fait, 3);
  assert.equal(c.total, p.lutteurs.length + p.persos.length + p.trouvailles.length);
  assert.equal(c.complet, false);
});
test('Album : un objet caché que le joueur a déjà (Sac, coffre-fort) compte comme trouvé', () => {
  const p = pageAlbum('montagne')!;
  assert.equal(casesAlbum(p, undefined, [p.trouvailles[0]]).trouvailles[0], true);
  assert.equal(casesAlbum(p, undefined).trouvailles[0], false);
});
test('Album : le pourcentage d’une île ; 100 % seulement quand tout y est', () => {
  assert.equal(pourcentAlbum({ fait: 0, total: 14 }), 0);
  assert.equal(pourcentAlbum({ fait: 7, total: 14 }), 50);
  assert.equal(pourcentAlbum({ fait: 199, total: 200 }), 99);
  assert.equal(pourcentAlbum({ fait: 14, total: 14 }), 100);
  assert.equal(pourcentAlbum({ fait: 0, total: 0 }), 0);
});
test('Album : le total de l’archipel additionne les vignettes de toutes les pages', () => {
  const vide = totalAlbum(undefined);
  assert.equal(vide.fait, 0);
  assert.equal(vide.pages, 7);
  assert.equal(vide.total, pagesAlbum().reduce((n, p) => n + p.lutteurs.length + p.persos.length + p.trouvailles.length, 0));
  const e = pleine('montagne');
  const t = totalAlbum(e);
  assert.equal(t.pagesFinies, 1);
  assert.equal(t.fait, casesAlbum(pageAlbum('montagne')!, e).total);
});
test('Album : une page complète donne un booster épique, une seule fois, puis le tampon doré', () => {
  assert.equal(A.recompense, 'epique');
  assert.equal(tamponAlbum('montagne', undefined), 'enCours');
  assert.equal(recompenseAlbum('montagne', carnetVide()), null);
  const e = pleine('montagne');
  assert.equal(tamponAlbum('montagne', e), 'aPrendre');
  const r = recompenseAlbum('montagne', e)!;
  assert.equal(r.booster, 'epique');
  assert.equal(tamponAlbum('montagne', r.etat), 'dore');
  assert.equal(recompenseAlbum('montagne', r.etat), null); // jamais deux fois
  assert.equal(recompenseAlbum('sociale', r.etat), null); // une autre page, pas finie
});
