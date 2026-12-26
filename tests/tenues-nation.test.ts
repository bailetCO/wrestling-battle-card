// Les tenues de nation (src/moteur/tenues-nation.ts, src/moteur/skins.ts ; Corentin, QCM du 25/12/2026, réponse 4A).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES, NATIONS, SKINS_NATIONS, cartesDeLaNation, decouperModele, filtrerCasier, lireFavorisCasier, lireSkin, modeleDuJoueur, modeleDuSkin, modeleNation, modeleTapisSolo,
  nationDeLaCarte, objetsCasier, partieTenue, photoTapisSolo, porterSkin, progresNation, repeindre, skinPorte, skinsAnnonces, skinsDeLaCarte, tenueDeLaCarte, trouverSkin, type ContexteSkins } from '../src/moteur';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';
import { encoderLigne, lireMessageInviteLibre, PROFIL_VIDE } from '../src/moteur/tapis-libre-ligne';

const N = REGLES.skins.nations, FICHIERS = ['aventurier-sport', 'aventuriere-sport'];
const ctx = (cartes: readonly string[], avatar: ContexteSkins['avatar'] = 'lutteur', fichiers = FICHIERS): ContexteSkins => ({ avatar, cartes, fichiers });
const japon = cartesDeLaNation('japon');

test('tenues de nation : les 12 nations du jeu ont chacune 10 cartes, trois couleurs et un nom', () => {
  assert.deepEqual(SKINS_NATIONS.map((s) => s.nation), NATIONS.map((n) => n.id));
  for (const n of NATIONS) {
    assert.equal(cartesDeLaNation(n.id).length, 10, n.id);
    assert.equal(N.couleurs[n.id].length, 3, n.id);
    for (const c of N.couleurs[n.id]) assert.match(c, /^#[0-9a-f]{6}$/);
  }
  assert.equal(new Set(Object.values(N.couleurs).map(String)).size, 12, 'deux nations n’ont pas les mêmes couleurs');
});

test('tenues de nation : il faut TOUTES les cartes de la nation, et rien d’autre', () => {
  assert.deepEqual(progresNation('japon', japon.slice(0, 7)), { n: 7, total: 10, complete: false });
  assert.equal(porterSkin(undefined, 'nation-japon', ctx(japon.slice(1))).mis, false, '9 cartes sur 10');
  assert.deepEqual(porterSkin(undefined, 'nation-japon', ctx(japon)), { skin: 'nation-japon', mis: true });
  assert.equal(porterSkin(undefined, 'nation-usa', ctx(japon)).mis, false, 'une nation complète n’ouvre que la sienne');
  assert.equal(progresNation('atlantide', japon).complete, false, 'une nation inconnue n’est jamais complète');
});

test('tenues de nation : le lutteur et la lutteuse la portent, chacun sur sa tenue de sport ; carte perdue : on retrouve son personnage', () => {
  assert.equal(modeleDuJoueur('nation-japon', ctx(japon)), 'aventurier-sport--japon');
  assert.equal(modeleDuJoueur('nation-japon', ctx(japon, 'lutteuse')), 'aventuriere-sport--japon');
  assert.equal(modeleTapisSolo('nation-japon', ctx(japon)), 'aventurier-sport--japon');
  assert.equal(photoTapisSolo('nation-japon', ctx(japon, 'lutteuse')), 'ui/joueur-lutteuse-sport.webp');
  assert.equal(modeleDuSkin(trouverSkin('tony')!, 'lutteur'), 'tony', 'un skin de personne ne change pas');
  assert.equal(skinPorte('nation-japon', ctx(japon.slice(1))), null);
  assert.equal(modeleTapisSolo('nation-japon', ctx(japon.slice(1))), 'aventurier-sport');
  assert.equal(skinPorte('nation-japon', ctx(japon, 'lutteur', [])), null, 'fichier absent');
});

test('tenues de nation : le nom du modèle repeint se compose et se relit ; une nation inconnue garde les couleurs d’origine', () => {
  assert.equal(modeleNation('aventurier-sport', 'iran'), 'aventurier-sport--iran');
  assert.deepEqual(decouperModele('aventurier-sport--iran'), { base: 'aventurier-sport', nation: 'iran' });
  assert.deepEqual(decouperModele('aventurier-sport'), { base: 'aventurier-sport' });
  assert.deepEqual(decouperModele('aventurier-sport--atlantide'), { base: 'aventurier-sport' });
  assert.equal(modeleNation('aventurier-sport', 'constructor'), 'aventurier-sport');
  assert.equal(modeleNation('aventurier-sport'), 'aventurier-sport');
});

test('tenues de nation : la sauvegarde garde celle qu’on porte, et le casier la met en favori', () => {
  assert.equal(lireSkin('nation-iran'), 'nation-iran');
  const c = nouvelleCollection(); c.skin = 'nation-iran';
  assert.equal(depuisSauvegarde(JSON.parse(JSON.stringify(c)))?.skin, 'nation-iran');
  assert.deepEqual(lireFavorisCasier(['skin-nation-iran']), ['skin-nation-iran']);
});

test('tenues de nation : au casier, les 12 sont montrées, avec l’avancée tant que la nation n’est pas complète', () => {
  const o = objetsCasier(undefined, [], 'nation-japon', [], [...japon, ...cartesDeLaNation('iran').slice(0, 4)]);
  const nations = filtrerCasier(o, 'nations');
  assert.equal(nations.length, 12);
  assert.deepEqual(nations.filter((x) => x.etat !== 'bloque').map((x) => [x.skin, x.etat, x.condition]), [['nation-japon', 'porte', 'Nation complète']]);
  assert.equal(nations.find((x) => x.skin === 'nation-iran')?.condition, '4 / 10 cartes');
  assert.equal(filtrerCasier(o, 'personnes').length, 0, 'une nation n’est pas une personne réelle');
  assert.equal(o.filter((x) => x.etat === 'porte').length, 1, 'un seul objet porté');
});

test('tenues de nation : la carte qui complète la nation l’annonce, un double ou une nation incomplète non', () => {
  const derniere = [{ id: japon[9], nouvelle: true }];
  assert.deepEqual(skinsAnnonces(derniere, ctx(japon)).map((s) => s.id), ['nation-japon']);
  assert.deepEqual(skinsAnnonces([{ id: japon[9], nouvelle: false }], ctx(japon)), []);
  assert.deepEqual(skinsAnnonces(derniere, ctx(japon.slice(2))), []);
  assert.equal(tenueDeLaCarte(japon[0])?.id, 'nation-japon');
  assert.equal(tenueDeLaCarte('classique-tony'), undefined);
  assert.equal(nationDeLaCarte('classique-tony'), undefined);
  assert.deepEqual(skinsDeLaCarte(japon[0]), [], 'un lutteur inventé ne donne toujours aucun skin de personne');
});

test('tenues de nation : seule la tenue change de couleur (peau, cheveux, blanc et logo restent)', () => {
  for (const base of ['aventurier-sport', 'aventuriere-sport']) {
    assert.equal(partieTenue(24, 34, 72, base)?.partie, 0, 'marine');
    assert.equal(partieTenue(200, 34, 30, base)?.partie, 1, 'rouge');
    for (const [quoi, c] of Object.entries({ peau: [224, 160, 122], ombre: [150, 95, 66], cheveux: [70, 42, 25], blanc: [240, 240, 240], noir: [0, 0, 0] })) assert.equal(partieTenue(c[0], c[1], c[2], base), null, `${base} : ${quoi}`);
  }
  // Une image de 100 × 100 : un point marine, un rouge sur le tissu, le même rouge dans le logo, un point de peau.
  const image = new Uint8ClampedArray(100 * 100 * 4), poser = (x: number, y: number, c: number[]) => image.set([...c, 255], (y * 100 + x) * 4), lire = (x: number, y: number) => [...image.slice((y * 100 + x) * 4, (y * 100 + x) * 4 + 4)];
  poser(5, 5, [18, 30, 77]); poser(6, 5, [191, 30, 30]); poser(44, 68, [191, 30, 30]); poser(7, 5, [224, 160, 122]);
  repeindre(image, 100, 'aventurier-sport', 'iran');
  const vert = lire(5, 5), blanc = lire(6, 5);
  assert.ok(vert[1] > vert[0] * 2 && vert[1] > vert[2] * 2, `maillot vert : ${vert}`);
  assert.ok(Math.min(...blanc) > 225, `bandes blanches : ${blanc}`);
  assert.deepEqual(lire(44, 68), [191, 30, 30, 255], 'le rouge du logo reste');
  assert.deepEqual(lire(7, 5), [224, 160, 122, 255], 'la peau reste');
});

test('tenues de nation : en ligne, elle voyage à part du modèle (une version d’avant montre la tenue de sport)', () => {
  const code = readFileSync(new URL('../src/page/ecrans/tapis-libre-ligne.ts', import.meta.url), 'utf8');
  assert.match(code, /modele: base, \.\.\.\(nation \? \{ nation \} : \{\}\)/);
  assert.match(code, /modeleNation\(adverse\.modele, adverse\.nation\)/);
  const recu = (nation: string) => lireMessageInviteLibre(encoderLigne({ t: 'i', p: 1, n: 1, moi: { ...PROFIL_VIDE, modele: 'aventurier-sport', nation }, x: 0, z: 0, actes: [], vu: 0, depuis: 0, quitte: false, pret: true, cache: false }))?.moi;
  assert.equal(recu('japon')?.nation, 'japon');
  assert.equal(recu('<b>')?.nation, undefined, 'un texte bizarre est écarté');
});
