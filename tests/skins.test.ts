// Les skins du joueur dans le monde ouvert (src/moteur/skins.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { REGLES, CARTES_SPECIALES, CARTES_NOEL, CARTES_CLASSIQUE, CARTES_GRAND_CHAMPION, CARTES_MARQUES, CARTES_BEACH, LUTTEURS, CHAMPIONS,
  carteDeLaPersonne, lireSkin, modeleDuJoueur, modeleTapisSolo, photoTapisSolo, skinsAnnonces, porterSkin, refusSkin, skinPorte, skinsDeLaCarte, skinsProposes, trouverSkin, type ContexteSkins } from '../src/moteur';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';

const S = REGLES.skins;
const FICHIERS = readdirSync(new URL('../src/monde/modeles/', import.meta.url)).filter((f) => f.endsWith('.glb')).map((f) => f.slice(0, -4));
const TOUS = S.liste.map((s) => s.modele); // comme si tous les modèles étaient livrés
const ctx = (avatar: ContexteSkins['avatar'], cartes: string[], fichiers: readonly string[] = TOUS): ContexteSkins => ({ avatar, cartes, fichiers });
const ids = (c: ContexteSkins) => skinsProposes(c).map((s) => s.id);

test('skins : sans carte de la personne, aucun skin n’est proposé', () => {
  assert.deepEqual(ids(ctx('lutteur', [])), []);
  assert.deepEqual(ids(ctx('lutteur', ['usa-1', 'champion-iran'])), [], 'un lutteur inventé ne donne aucun skin');
  assert.equal(refusSkin(trouverSkin('tony')!, ctx('lutteur', [])), 'carte');
});

test('skins : une seule carte de la personne suffit, n’importe laquelle', () => {
  for (const carte of ['classique-tony', 'beach-tony-commune', 'beach-tony-champion']) assert.deepEqual(ids(ctx('lutteur', [carte])), ['tony'], carte);
  assert.deepEqual(ids(ctx('lutteur', ['noel-stickiflo'])), ['stickiflo'], 'StickiFlo : sa carte de Noël');
  assert.deepEqual(ids(ctx('lutteur', ['grand-champion-axel'])), ['axel']);
  assert.deepEqual(ids(ctx('lutteur', ['marque-nemea-marwan'])), ['marwan']);
  assert.ok(!carteDeLaPersonne('noel-johnny', 'jo'), 'Johnny n’est pas Jo');
});

test('skins : carte à plusieurs personnes : le skin de celle que le nom désigne ; une carte d’équipe n’en donne pas', () => {
  assert.deepEqual(ids(ctx('lutteuse', ['noel-jo-prozis'])), ['jo'], '« JO & PROZIS » : Jo seule (Améline est dessinée, pas nommée)');
  assert.deepEqual(ids(ctx('lutteur', ['noel-cocoach-wbc'])), ['cocoach']);
  assert.deepEqual(ids(ctx('lutteur', ['noel-stickiflo'])), ['stickiflo'], '« StickiFlo » : lui seul');
  for (const avatar of ['lutteur', 'lutteuse'] as const) assert.deepEqual(ids(ctx(avatar, ['noel-jo-nemea'])), [], '« TEAM NEMEA » : une équipe, aucun skin');
  assert.deepEqual(skinsDeLaCarte('noel-jo-nemea'), []);
  // Une carte dont le nom désignerait deux personnes donnerait les deux skins.
  const S2 = REGLES.skins.cartesAPlusieurs;
  S2['carte-essai'] = ['tony', 'rifat'];
  try { assert.deepEqual(ids(ctx('lutteur', ['carte-essai'])), ['tony', 'rifat']); } finally { delete S2['carte-essai']; }
  assert.ok(!carteDeLaPersonne('noel-johnny', 'jo'), 'Johnny n’est pas Jo');
});

test('skins : filtrés par le personnage choisi (femmes : Jo, Améline, Manon)', () => {
  const cartes = ['classique-jo', 'classique-ameline', 'classique-manon', 'classique-tony', 'classique-rifat'];
  assert.deepEqual(ids(ctx('lutteuse', cartes)), ['jo', 'ameline', 'manon']);
  assert.deepEqual(ids(ctx('lutteur', cartes)), ['tony', 'rifat']);
  assert.deepEqual(ids(ctx(undefined, cartes)), [], 'personnage pas encore choisi : rien');
  assert.deepEqual(S.liste.filter((s) => s.sexe === 'lutteuse').map((s) => s.id), ['jo', 'ameline', 'manon']);
  assert.equal(refusSkin(trouverSkin('jo')!, ctx('lutteur', cartes)), 'personnage');
});

test('skins : un skin dont le modèle 3D n’est pas livré n’est pas proposé', () => {
  assert.deepEqual(ids(ctx('lutteur', ['classique-tony', 'classique-rifat'], ['tony'])), ['tony']);
  assert.equal(refusSkin(trouverSkin('rifat')!, ctx('lutteur', ['classique-rifat'], ['tony'])), 'modele');
});

test('skins : Eric a deux skins avec la même carte ; Team Warrior n’en a pas', () => {
  assert.deepEqual(ids(ctx('lutteur', ['classique-eric'])), ['eric', 'eric-blackout']);
  assert.deepEqual(ids(ctx('lutteur', ['classique-eric'], ['eric'])), ['eric'], 'la tenue Blackout attend son modèle');
  assert.deepEqual(ids(ctx('lutteur', ['classique-teamwarrior', 'noel-teamwarrior', 'beach-teamwarrior-rare'])), []);
  assert.ok(S.liste.every((s) => !(S.sansSkin as readonly string[]).includes(s.personne)));
  assert.deepEqual(skinsDeLaCarte('classique-eric').map((s) => s.id), ['eric', 'eric-blackout']);
  assert.deepEqual(skinsDeLaCarte('classique-teamwarrior'), []);
  assert.deepEqual(skinsDeLaCarte('usa-1'), []);
});

test('skins : mettre un skin est gratuit, seulement s’il est proposé ; on peut l’enlever', () => {
  const c = ctx('lutteur', ['classique-tony']);
  assert.deepEqual(porterSkin(undefined, 'tony', c), { skin: 'tony', mis: true });
  assert.deepEqual(porterSkin('tony', 'rifat', c), { skin: 'tony', mis: false }, 'pas la carte : refusé, on garde l’ancien');
  assert.deepEqual(porterSkin('tony', 'jo', c), { skin: 'tony', mis: false });
  assert.deepEqual(porterSkin('tony', 'inconnu', c), { skin: 'tony', mis: false });
  assert.deepEqual(porterSkin('tony', null, c), { skin: undefined, mis: true });
});

test('skins : le modèle du joueur suit le skin porté, et revient à son personnage si le skin n’est plus permis', () => {
  const c = ctx('lutteur', ['classique-tony']);
  assert.equal(modeleDuJoueur(undefined, c), REGLES.monde.modeles.joueur);
  assert.equal(modeleDuJoueur(undefined, c, 'newyork'), 'aventurier-sport', 'sans skin : la tenue de la carte');
  assert.equal(modeleDuJoueur(undefined, ctx('lutteuse', []), 'newyork'), 'aventuriere-sport');
  assert.equal(modeleDuJoueur('tony', c), 'tony');
  assert.equal(modeleDuJoueur('tony', ctx('lutteur', [])), REGLES.monde.modeles.joueur, 'carte perdue');
  assert.equal(modeleDuJoueur('tony', ctx('lutteur', ['classique-tony'], [])), REGLES.monde.modeles.joueur, 'fichier absent');
  assert.equal(skinPorte('tony', ctx('lutteuse', ['classique-tony'])), null, 'personnage changé');
  assert.equal(modeleDuJoueur('eric-blackout', ctx('lutteur', ['beach-eric-rare'])), 'eric-blackout');
});

test('skins : la liste est cohérente (un identifiant unique, une vraie carte pour chaque personne ; Yalouz et Yanis depuis leur carte Noël du 15/12/2026)', () => {
  assert.equal(new Set(S.liste.map((s) => s.id)).size, S.liste.length);
  assert.equal(new Set(S.liste.map((s) => s.personne)).size, 25, '25 personnes réelles');
  const cartes = [...LUTTEURS, ...CHAMPIONS, ...CARTES_SPECIALES, ...CARTES_NOEL, ...CARTES_CLASSIQUE, ...CARTES_GRAND_CHAMPION, ...CARTES_MARQUES, ...CARTES_BEACH].map((l) => l.id);
  const sansCarte = [...new Set(S.liste.filter((s) => !cartes.some((id) => carteDeLaPersonne(id, s.personne))).map((s) => s.personne))];
  assert.deepEqual(sansCarte, [], 'chaque skin a sa carte (Yalouz et Yanis : leur carte Noël)');
  for (const [id, personnes] of Object.entries(S.cartesAPlusieurs)) { assert.ok(cartes.includes(id), id); for (const p of personnes) assert.ok(S.liste.some((s) => s.personne === p), `${id} : ${p}`); }
});

test('skins : avec les modèles rangés dans le jeu aujourd’hui, et toutes les cartes', () => {
  const cartes = [...CARTES_SPECIALES, ...CARTES_NOEL, ...CARTES_CLASSIQUE, ...CARTES_GRAND_CHAMPION, ...CARTES_MARQUES, ...CARTES_BEACH].map((l) => l.id);
  const attendus = (sexe: string) => S.liste.filter((s) => s.sexe === sexe && FICHIERS.includes(s.modele)).map((s) => s.id);
  assert.deepEqual(ids(ctx('lutteur', cartes, FICHIERS)), attendus('lutteur'));
  assert.deepEqual(ids(ctx('lutteuse', cartes, FICHIERS)), attendus('lutteuse'));
  assert.ok(ids(ctx('lutteur', cartes, FICHIERS)).includes('tony') && ids(ctx('lutteuse', cartes, FICHIERS)).includes('jo'));
});

test('skins : la sauvegarde garde le skin porté, et n’efface pas un skin qu’elle ne connaît pas', () => {
  const c = nouvelleCollection();
  c.skin = 'tony';
  assert.equal(depuisSauvegarde(JSON.parse(JSON.stringify(c))).skin, 'tony');
  assert.equal(depuisSauvegarde(JSON.parse(JSON.stringify(nouvelleCollection()))).skin, undefined);
  assert.equal(lireSkin('skin-du-futur'), undefined);
  const futur = depuisSauvegarde({ ...JSON.parse(JSON.stringify(c)), skin: 'skin-du-futur' });
  assert.equal(futur.skin, 'skin-du-futur', 'gardé tel quel pour une version plus récente');
  assert.equal(skinPorte(futur.skin, ctx('lutteur', ['classique-tony'])), null, 'mais pas porté');
  assert.equal(modeleDuJoueur(futur.skin, ctx('lutteur', ['classique-tony'])), REGLES.monde.modeles.joueur);
});

test('skins : chaque skin qui a une carte a son image à l’écran', async () => {
  const { existsSync } = await import('node:fs');
  const { imageSkin } = await import('../src/moteur');
  for (const s of S.liste) assert.ok(existsSync(new URL(`../public/${imageSkin(s)}`, import.meta.url)), imageSkin(s));
});

test('Skins : un skin est le personnage entier, tête comprise (Corentin, 11/12/2026 : les modèles à squelette n’ont plus de tête détachable)', () => {
  assert.equal(REGLES.skins.tete, 'skin');
});

test('Tapis Libre contre l’ordinateur : le skin porté, sinon la tenue choisie, sinon la tenue de sport', () => {
  const c = ctx('lutteur', ['classique-tony'], FICHIERS);
  assert.equal(modeleTapisSolo('tony', c), 'tony');
  assert.equal(modeleTapisSolo('tony', c, 'beach'), 'tony', 'le skin passe avant la tenue');
  assert.equal(modeleTapisSolo(undefined, c), 'aventurier-sport', 'rien choisi : comme avant');
  assert.equal(modeleTapisSolo(undefined, c, 'aventure'), 'aventurier-sport', 'la tenue d’aventure veut dire rien choisi');
  assert.equal(modeleTapisSolo(undefined, c, 'beach'), 'aventurier-beach');
  assert.equal(modeleTapisSolo('tony', ctx('lutteuse', ['classique-tony'], FICHIERS)), 'aventuriere-sport', 'skin plus permis : sa lutteuse');
  // La photo de la licence suit le lutteur que l'on voit.
  assert.equal(photoTapisSolo('tony', c), 'createurs/tony/classique/visage.webp');
  assert.equal(photoTapisSolo(undefined, c), 'ui/joueur-lutteur-sport.webp');
  assert.equal(photoTapisSolo(undefined, ctx('lutteuse', [], FICHIERS), 'beach'), 'ui/joueur-lutteuse-beach.webp');
});

test('ouvrir un booster annonce le skin d’une nouvelle carte, une fois, jamais pour un double ni un skin impossible à porter', () => {
  const noms = (l: { id: string; nouvelle: boolean }[], c: ContexteSkins) => skinsAnnonces(l, c).map((s) => s.id);
  const c = ctx('lutteur', ['classique-tony', 'classique-malik', 'noel-malik', 'classique-jo', 'classique-rifat', 'usa-1'], FICHIERS);
  assert.deepEqual(noms([{ id: 'classique-tony', nouvelle: true }, { id: 'usa-1', nouvelle: true }], c), ['tony']);
  assert.deepEqual(noms([{ id: 'classique-malik', nouvelle: true }, { id: 'noel-malik', nouvelle: true }], c), ['malik'], 'une seule fois');
  assert.deepEqual(noms([{ id: 'classique-tony', nouvelle: false }], c), [], 'un double');
  assert.deepEqual(noms([{ id: 'classique-jo', nouvelle: true }], c), [], 'réservé à la lutteuse');
  assert.deepEqual(noms([{ id: 'classique-rifat', nouvelle: true }], { ...c, fichiers: FICHIERS.filter((f) => f !== 'rifat') }), [], 'pas de modèle 3D');
});

test('un combat 3D en cours n’est jamais effacé par un écran qui se redessine tout seul', async () => {
  const { readFileSync } = await import('node:fs');
  const lire = (f: string) => readFileSync(new URL(`../src/page/ecrans/${f}.ts`, import.meta.url), 'utf8');
  for (const f of ['photo', 'compte', 'portefeuille', 'evenements']) assert.match(lire(f), /S\.tapisLigne/, `${f}.ts regarde si un combat est en cours`);
});
