// Les silhouettes des personnages sans modèle 3D (audit premium 3A) : rôle, couleur, modèle partagé, habits repeints
// (src/moteur/silhouettes.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { roleDe, silhouetteDe, teinteSilhouette, tsv } from '../src/moteur/silhouettes';

const S = REGLES.monde.silhouettes;

test('silhouettes : chaque personnage a le rôle de son métier', () => {
  assert.equal(roleDe('club-lutteur-3'), 'lutteur');
  assert.equal(roleDe('tour-lutteur-forge'), 'lutteur');
  assert.equal(roleDe('tyrell-banks'), 'champion');
  assert.equal(roleDe('club-darius'), 'coach');
  assert.equal(roleDe('boutique-boosters'), 'marchand');
  assert.equal(roleDe('metro-controleuse'), 'service');
  assert.equal(roleDe('papa-sable'), 'famille');
  assert.equal(roleDe('toto-ile-2'), 'famille');
  assert.equal(roleDe('avis-montagne'), 'mystere');
  assert.equal(roleDe('defi'), 'defi');
  assert.equal(roleDe('defi-bonus'), S.defaut, 'une règle sans « - » ne vaut que pour ce nom exact');
  assert.equal(roleDe('ny-courtier'), S.defaut, 'un habitant');
});

test('silhouettes : chaque rôle a sa couleur, toutes différentes', () => {
  const roles = [...Object.keys(S.roles), S.defaut];
  for (const r of roles) assert.equal(typeof S.couleurs[r], 'number', `couleur du rôle ${r}`);
  assert.equal(new Set(roles.map((r) => S.couleurs[r])).size, roles.length);
  assert.equal(silhouetteDe('club-lutteur-0').couleur, S.couleurs.lutteur);
});

test('silhouettes : deux modèles partagés seulement, l’aventurière pour les personnages féminins', () => {
  assert.equal(silhouetteDe('ny-joggeuse').modele, S.femme);
  assert.equal(silhouetteDe('maman-coco').modele, S.femme);
  assert.equal(silhouetteDe('papa-ile').modele, S.homme);
  assert.equal(silhouetteDe('ny-taxi').modele, S.homme);
  assert.ok(Object.values(REGLES.monde.modeles.tenues.base).includes(S.homme) && Object.values(REGLES.monde.modeles.tenues.base).includes(S.femme), 'des modèles déjà dans le jeu');
});

test('silhouettes : la peau, les cheveux et le très sombre gardent leur couleur', () => {
  assert.deepEqual(teinteSilhouette(235, 190, 160, 0x1f4fa8), [235, 190, 160], 'peau claire');
  assert.deepEqual(teinteSilhouette(180, 130, 100, 0x1f4fa8), [180, 130, 100], 'peau dans l’ombre');
  assert.deepEqual(teinteSilhouette(70, 45, 30, 0x1f4fa8), [70, 45, 30], 'cheveux bruns');
  assert.deepEqual(teinteSilhouette(20, 20, 25, 0x1f4fa8), [20, 20, 25], 'presque noir');
});

test('silhouettes : les habits prennent la couleur du rôle, plus sombres là où ils l’étaient', () => {
  const couleur = 0xc0392b, rouge = (couleur >> 16) & 255;
  const haut = teinteSilhouette(40, 60, 170, couleur), pantalon = teinteSilhouette(30, 40, 90, couleur), orange = teinteSilhouette(240, 130, 30, couleur);
  for (const p of [haut, pantalon, orange]) assert.ok(p[0] > p[1] && p[0] > p[2], `rouge du rôle : ${p}`);
  assert.ok(pantalon[0] < haut[0] && haut[0] <= orange[0], 'les plis et les ombres restent');
  assert.ok(orange[0] <= 255 && pantalon[0] >= Math.round(rouge * S.teinte.base) - 1);
});

test('silhouettes : teinte, saturation et clarté', () => {
  assert.deepEqual(tsv(255, 0, 0), { teinte: 0, sat: 1, clarte: 1 });
  assert.deepEqual(tsv(0, 0, 255), { teinte: 240, sat: 1, clarte: 1 });
  assert.equal(tsv(128, 128, 128).sat, 0);
  assert.ok(Math.abs(tsv(255, 128, 0).teinte - 30.1) < 0.2);
});
