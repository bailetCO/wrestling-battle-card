// Les décors 3D de l'archipel (11/12/2026) : quel élément a quel modèle, et les fichiers rangés dans le jeu.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { LIEUX } from '../src/monde/lieux';
import { arbreDe, decorDe, decorPrevu, decorsUtiles, zoneDecor, balisesDePiste, rocherDe } from '../src/moteur/decors-monde';

const D = REGLES.monde.decors3d, DOSSIER = 'src/monde/modeles/decors';
const FICHIERS = readdirSync(DOSSIER).filter((f) => f.endsWith('.glb')).map((f) => f.slice(0, -4)).sort();
const lire = (nom: string) => { const b = readFileSync(`${DOSSIER}/${nom}.glb`); return { b, j: JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')) as { nodes: { name?: string }[]; images?: unknown[] } }; };

test('Décors 3D : un fichier par décor attendu, ni plus ni moins, de vrais GLB, aucun trop lourd', () => {
  assert.deepEqual(FICHIERS, decorsUtiles());
  assert.equal(FICHIERS.length, 32); // 26 décors de l'île + 6 détails du sol
  for (const nom of FICHIERS) {
    const { b } = lire(nom);
    assert.equal(b.subarray(0, 4).toString(), 'glTF', nom);
    assert.ok(b.length <= D.poidsMax, `${nom} : ${b.length} octets`);
  }
});

test('Décors 3D : chaque bâtiment de la liste existe dans le monde, et reçoit son modèle', () => {
  const partout = new Set(Object.values(LIEUX).flatMap((l) => l.objets.map((o) => o.id)));
  for (const [id, nom] of Object.entries(D.objets)) {
    assert.ok(partout.has(id), `${id} n’est dans aucun lieu`);
    assert.equal(decorDe(id, FICHIERS), nom);
  }
});

test('Décors 3D : toutes les boîtes aux lettres et toutes les navettes ont leur modèle, pas les grands bateaux', () => {
  for (const id of ['lettres', 'competition-lettres', 'sociale-lettres', 'montagne-lettres']) assert.equal(decorPrevu(id), 'boite-lettres', id);
  for (const id of ['port-navette', 'sable-navette', 'lutteurs-navette']) assert.equal(decorPrevu(id), 'navette', id);
  for (const id of ['port-bateau', 'evenement-bateau', 'jarvis', 'club-malik', 'usa-tour']) assert.equal(decorPrevu(id), null, id);
});

test('Décors 3D : si le fichier manque, l’élément garde ses formes simples', () => {
  assert.equal(decorDe('boutique', []), null);
  assert.equal(decorDe('boutique', FICHIERS.filter((f) => f !== 'boutique')), null);
  assert.equal(arbreDe('cocotier', 4.6, []), null);
});

test('Décors 3D : chaque arbre des îles a son modèle, à sa taille ; l’arbre des parcs de la ville n’en a pas', () => {
  for (const [essence, a] of Object.entries(D.arbres)) {
    assert.deepEqual(arbreDe(essence, a.haut, FICHIERS), { modele: a.modele, echelle: 1 }, essence);
    assert.equal(arbreDe(essence, a.haut * 1.5, FICHIERS)?.echelle, 1.5, essence);
  }
  assert.equal(arbreDe('feuillu', 5, FICHIERS), null);
  assert.equal(arbreDe(undefined, 5, FICHIERS), null);
});

test('Décors 3D : les pièces attendues sont dans les fichiers (porte des maisons, tronc et feuillage des arbres)', () => {
  const noms = (nom: string) => lire(nom).j.nodes.map((n) => n.name);
  for (const nom of ['boutique', 'vestiaire', 'forge', 'kiosque', 'ecole', 'maison-club', 'maison-corentin', 'maison-lutteur']) assert.ok(noms(nom).includes('Body') && noms(nom).includes('Door'), nom);
  for (const nom of ['cocotier', 'palmier', 'tamarinier']) assert.ok(noms(nom).includes('Trunk') && noms(nom).includes('Leaves'), nom);
});

test('Décors 3D : les arbres sont rangés par zones', () => {
  assert.equal(zoneDecor(1, 1), zoneDecor(D.zone - 1, D.zone - 1));
  assert.notEqual(zoneDecor(1, 1), zoneDecor(D.zone + 1, 1));
  assert.notEqual(zoneDecor(1, 1), zoneDecor(-1, 1));
});

test('Décors 3D : la piste a ses quatre pièces, un balisage de chaque côté, et le rocher se met à la taille', () => {
  const noms = lire(D.piste.modele).j.nodes.map((n) => n.name);
  for (const piece of ['Windsock', 'Hut', 'Marker', 'Barrier']) assert.ok(noms.includes(piece), piece);
  const P = REGLES.hall.piste, b = balisesDePiste(P.de, P.a, P.large);
  assert.ok(b.length >= 6 && b.length % 2 === 0);
  for (const m of b) { // aucun balisage sur l'enrobé : tous à plus d'une demi-largeur de l'axe
    const long = Math.hypot(P.a.x - P.de.x, P.a.z - P.de.z), ecart = Math.abs(-(m.x - P.de.x) * (P.a.z - P.de.z) + (m.z - P.de.z) * (P.a.x - P.de.x)) / long;
    assert.ok(ecart > P.large / 2, `balisage sur la piste : ${m.x}, ${m.z}`);
  }
  assert.equal(rocherDe(2, [D.rocher.modele])?.echelle, 4 / D.rocher.large);
  assert.equal(rocherDe(2, []), null);
  assert.deepEqual(D.enAttente, []);
});
