// L'écran « Mon lutteur », étape 1 (maquette validée par Corentin le 18/12/2026).
// Règles : src/moteur/casier.ts ; textes : REGLES.primeTime.lutteur.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES, basculerFavori, casierVide, compteCasier, filtrerCasier, lireFavorisCasier, modeleApercu, objetPorte, objetsCasier, tirerAleatoire, trouverSkin, type Skin } from '../src/moteur';

const L = REGLES.primeTime.lutteur;
const lire = (f: string) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
const cocoach = trouverSkin('cocoach') as Skin;

test('les tenues sont toutes montrées, gagnées ou à gagner, dans l’ordre du casier', () => {
  const o = objetsCasier(undefined, [], null);
  assert.deepEqual(o.map((x) => x.tenue), [...REGLES.tenues.liste]);
  assert.equal(o[0].etat, 'porte', 'la tenue de base est portée au départ');
  assert.ok(o.slice(1).every((x) => x.etat === 'bloque'));
  assert.equal(o[1].condition, REGLES.tenues.conditions.sport, 'une tenue à gagner dit comment la gagner');
});

test('un skin porté remplace la tenue : un seul objet porté', () => {
  const o = objetsCasier({ debloquees: ['aventure', 'sport'], portee: 'sport', aAnnoncer: [] }, [cocoach], 'cocoach');
  assert.equal(o.filter((x) => x.etat === 'porte').length, 1);
  assert.equal(objetPorte(o)?.skin, 'cocoach');
  assert.equal(o.find((x) => x.tenue === 'sport')?.etat, 'gagne');
});

test('les filtres et le compteur', () => {
  const o = objetsCasier({ debloquees: ['aventure', 'sport'], portee: 'aventure', aAnnoncer: [] }, [cocoach], null);
  assert.equal(filtrerCasier(o, 'tout').length, REGLES.tenues.liste.length + 1);
  assert.equal(filtrerCasier(o, 'personnes').length, 1);
  assert.equal(filtrerCasier(o, 'tenues').length, REGLES.tenues.liste.length);
  assert.deepEqual(compteCasier(o), { gagnes: 3, total: REGLES.tenues.liste.length + 1 });
});

test('les célébrations sont les gestes de victoire déjà animés du Tapis Libre', () => {
  // La scène lit la liste de config ; chacune a son fichier, assez long pour toute une provocation à partir de son temps fort.
  assert.match(lire('monde/scene-tapis-libre.ts'), /CELEBRATIONS = REGLES\.primeTime\.lutteur\.celebrations/);
  for (const c of L.celebrations) {
    const f = JSON.parse(readFileSync(`public/clips/${c.id}.json`, 'utf8')) as { ips: number; versions: { reussie: number[][] } };
    assert.ok((f.versions.reussie.length - 1) / f.ips >= (c.debutS ?? 0) + REGLES.combat3d.tapisLibre.reflexe.provocation.dureeS, c.id);
  }
});

test('l’écran est branché : adresse, Prime Time couché, entrée par le rond du coach', () => {
  assert.equal(L.adresse, '#lutteur');
  assert.deepEqual(L.onglets.map((o) => o.id), ['apparence', 'tenues', 'prises', 'celebrations', 'piste', 'boutique', 'profil']);
  const page = lire('page/ecrans/lutteur.ts');
  assert.match(page, /pt-lutteur pt-ecran/);
  assert.match(page, /coucherEcran\(page\)/);
  assert.match(lire('page/ecrans/navigation.ts'), /REGLES\.primeTime\.lutteur\.adresse\) return ecranLutteur\(\)/);
  assert.match(lire('page/ecrans/menu-principal.ts'), /class="pt-coach" href="\$\{REGLES\.primeTime\.lutteur\.adresse\}"/);
});

test('le Menu du mode histoire ouvre la Pause, qui mène au menu Prime Time', () => {
  assert.match(lire('page/ecrans/monde.ts'), /\[data-menus\][^\n]*ouvrirPause\(pauseDuMonde\(\)\)/);
  assert.match(lire('page/pause.ts'), /ouvrirMenuPrincipal\(\)/);
});

// Étape 2, le casier (Corentin, 18/12/2026) : Possédé / Tout, coche, favoris rangés en premier, onglet vide → Boutique,
// le casier du Vestiaire ouvre Mon lutteur.
const deux = { debloquees: ['aventure', 'sport'] as const, portee: 'aventure' as const, aAnnoncer: [] };

test('les favoris passent en tête du casier, dans l’ordre du casier, et ont leur filtre', () => {
  const o = objetsCasier({ ...deux, debloquees: [...deux.debloquees] }, [cocoach], null, ['skin-cocoach', 'tenue-sport']);
  assert.deepEqual(o.slice(0, 2).map((x) => x.id), ['tenue-sport', 'skin-cocoach']);
  assert.deepEqual(filtrerCasier(o, 'favoris').map((x) => x.id), ['tenue-sport', 'skin-cocoach']);
  assert.ok(o.slice(2).every((x) => !x.favori));
});

test('« Possédé » ne garde que ce qui est gagné, quel que soit le filtre', () => {
  const o = objetsCasier({ ...deux, debloquees: [...deux.debloquees] }, [cocoach], null);
  assert.equal(filtrerCasier(o, 'tout', true).length, 3);
  assert.equal(filtrerCasier(o, 'tenues', true).length, 2);
  assert.ok(filtrerCasier(o, 'tout', true).every((x) => x.etat !== 'bloque'));
});

test('l’étoile ajoute ou retire un favori ; un objet à gagner ne peut pas en devenir un', () => {
  const o = objetsCasier({ ...deux, debloquees: [...deux.debloquees] }, [], null);
  const sport = o.find((x) => x.tenue === 'sport')!, bloque = o.find((x) => x.etat === 'bloque')!;
  assert.deepEqual(basculerFavori(undefined, sport), ['tenue-sport']);
  assert.deepEqual(basculerFavori(['tenue-sport'], sport), []);
  assert.deepEqual(basculerFavori([], bloque), []);
});

test('un onglet vide dit pourquoi, et propose la Boutique sauf pour les favoris', () => {
  assert.deepEqual(casierVide('favoris'), { texte: L.vide.favoris, boutique: false });
  assert.equal(casierVide('personnes').boutique, true);
  assert.equal(casierVide('tout').boutique, true);
});

test('la sauvegarde des favoris ne garde que des identifiants sains, sans doublon', () => {
  assert.deepEqual(lireFavorisCasier(['tenue-sport', 'tenue-sport', 'skin-cocoach', 42, '<img>', 'autre-x']), ['tenue-sport', 'skin-cocoach']);
  assert.deepEqual(lireFavorisCasier('nope'), []);
  assert.match(lire('page/collection.ts'), /c\.casierFavoris = lireFavorisCasier\(b\.casierFavoris\)/);
});

test('le casier « Mes tenues » du Vestiaire ouvre Mon lutteur sur Tenues, et « Retour » y ramène', () => {
  assert.match(lire('page/ecrans/monde.ts'), /function fenetreTenues\(\) \{\n  if \(!couche\) return;\n  oterPetite\(\);\n  ouvrirLutteurDepuisVestiaire\(\);/);
  const page = lire('page/ecrans/lutteur.ts');
  assert.match(page, /onglet = 'tenues'; depuisVestiaire = true;/);
  assert.match(page, /if \(depuisVestiaire\) \{ depuisVestiaire = false; location\.hash = '#monde'; \}/);
});

// Étape 3, l'aperçu 3D en direct (Corentin, 18/12/2026).
test('l’aperçu 3D montre le skin porté, sinon le personnage dans la tenue du modèle 3D', () => {
  const M = REGLES.monde.modeles;
  const o = objetsCasier({ debloquees: ['aventure', 'sport', 'beach'], portee: 'beach', aAnnoncer: [] }, [cocoach], null);
  assert.equal(modeleApercu(objetPorte(o), 'lutteuse'), M.tenues.plage.lutteuse);
  assert.equal(modeleApercu(o.find((x) => x.tenue === 'sport'), 'lutteur'), M.tenues.sport.lutteur);
  assert.equal(modeleApercu(undefined, 'lutteur'), M.tenues.base.lutteur);
  const avecSkin = objetsCasier(undefined, [cocoach], 'cocoach');
  assert.equal(modeleApercu(objetPorte(avecSkin), 'lutteur', cocoach.modele), cocoach.modele);
  for (const t of REGLES.tenues.liste) assert.ok(M.tenues[L.apercu.modeleTenue[t]], `la tenue ${t} a son modèle 3D`);
});

test('« Aléatoire » tire un objet gagné autre que celui porté, parmi les favoris s’il y en a deux', () => {
  const etat = { debloquees: ['aventure', 'sport', 'beach'] as ('aventure' | 'sport' | 'beach')[], portee: 'aventure' as const, aAnnoncer: [] };
  const tous = objetsCasier(etat, [cocoach], null);
  for (const h of [0, 0.5, 0.999]) {
    const x = tirerAleatoire(tous, () => h)!;
    assert.notEqual(x.etat, 'porte'); assert.notEqual(x.etat, 'bloque');
  }
  const fav = objetsCasier(etat, [cocoach], null, ['tenue-beach', 'skin-cocoach']);
  for (const h of [0, 0.999]) assert.ok(['tenue-beach', 'skin-cocoach'].includes(tirerAleatoire(fav, () => h)!.id));
  assert.equal(tirerAleatoire(objetsCasier(undefined, [], null), () => 0.3), null, 'rien de gagné à part ce qui est porté');
});

test('l’aperçu 3D est branché : module publié avec le monde, bascules, arrêt en quittant l’écran', () => {
  assert.match(lire('monde/scene.ts'), /export \{ lancerApercuLutteur \} from '\.\/apercu-lutteur'/);
  const page = lire('page/ecrans/lutteur.ts');
  assert.match(page, /data-cadre="\$\{x\}"/);
  assert.match(page, /data-pose="\$\{x\}"/);
  assert.match(page, /tirerAleatoire\(liste, Math\.random\)/);
  assert.match(page, /if \(location\.hash !== L\.adresse\) arreterApercu\(\)/);
});

test('Mon lutteur, étape 5 : la célébration choisie est lue de la sauvegarde (sinon « à tour de rôle »)', async () => {
  const { lireCelebration } = await import('../src/moteur/casier');
  const { REGLES } = await import('../src/moteur/config');
  const id = REGLES.primeTime.lutteur.celebrations[1].id;
  assert.equal(lireCelebration(id), id);
  assert.equal(lireCelebration('danse-inconnue'), undefined);
  assert.equal(lireCelebration(42), undefined);
  assert.equal(lireCelebration('laamb-danse'), 'laamb-danse');
  const ecran = (await import('node:fs')).readFileSync('src/page/ecrans/lutteur.ts', 'utf8');
  assert.match(ecran, /data-celebration="\$\{id\}"/);
  assert.match(ecran, /montrerClips\(`\$\{L\.essaiTitre\} · \$\{c\.nom\}`, \[id\], true\)/); assert.match(ecran, /m\.lancerClip\(hote, \{ attaquant: nom, \.\.\.\(calme \? \{ calme \} : \{ cadre: PC\.cadreApercu \}\) \}\)/);
});
