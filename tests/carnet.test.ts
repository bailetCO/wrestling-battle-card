// Le Carnet des lutteurs et la carte gagnée sur le tapis (src/moteur/carnet.ts ; chiffres : REGLES.carnet).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LUTTEURS, NATIONS, REGLES, trouverLutteur } from '../src/moteur/config';
import {
  avancementPageCarnet, carnetVide, cartesDuCarnet, cartesDuMonde, chiffresFiche, compteursCarnet, dansLeCarnet, enjeuVictoire, etatFiche, ficheEnCouleur,
  ficheOuverte, gainVictoire, lireCarnet, noterCombatCarnet, noterDiscussionCarnet, noterPerso, noterTrouvaille, numeroFiche, pageDeLaFiche, pagesCarnet,
  phraseDuLutteur, tempsFiche,
} from '../src/moteur/carnet';

const K = REGLES.carnet;
const commune = LUTTEURS.find((l) => l.rarete === 'commune')!.id, epique = LUTTEURS.find((l) => l.rarete === 'epique')!.id, legendaire = LUTTEURS.find((l) => l.rarete === 'legendaire')!.id;
const personne = () => false;

test('Carnet : une page par nation (10 lutteurs chacune), puis la page des lutteurs du monde hors des 120', () => {
  const pages = pagesCarnet();
  assert.deepEqual(pages.slice(0, NATIONS.length).map((p) => p.id), NATIONS.map((n) => n.id));
  for (const p of pages.slice(0, NATIONS.length)) assert.equal(p.cartes.length, 10);
  const monde = pages[pages.length - 1];
  assert.equal(monde.id, K.pageMonde.id);
  assert.deepEqual(monde.cartes, cartesDuMonde());
  // Tengiz, Pedro, Cocoach (gardiens) et Malik : leurs cartes ne sont pas dans les 120, ils ont quand même une fiche.
  for (const id of ['classique-tengiz', 'classique-pedro', 'classique-cocoach', 'classique-malik']) assert.ok(monde.cartes.includes(id), id);
  for (const id of monde.cartes) assert.ok(!LUTTEURS.some((l) => l.id === id), `${id} est déjà dans une page de nation`);
});
test('Carnet : chaque fiche a un numéro, de 1 au nombre de fiches, sans doublon', () => {
  const ids = cartesDuCarnet();
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids.length, 120 + cartesDuMonde().length);
  assert.equal(numeroFiche(ids[0]), 1);
  assert.equal(numeroFiche(ids[ids.length - 1]), ids.length);
  assert.equal(numeroFiche('carte-inconnue'), 0);
  assert.equal(dansLeCarnet('carte-inconnue'), false);
  assert.equal(pageDeLaFiche(LUTTEURS[0].id)?.id, LUTTEURS[0].nation);
});
test('Carnet : une fiche est une ombre noire tant qu’on n’a ni parlé au lutteur, ni combattu, ni sa carte', () => {
  assert.equal(etatFiche(undefined, commune), 'inconnu');
  assert.equal(ficheOuverte(undefined, commune, false), false);
  assert.equal(ficheOuverte(carnetVide(), commune, false), false);
});
test('Carnet : parler à un lutteur le « croise » : une discussion de plus, et le lieu de la première rencontre', () => {
  let e = noterDiscussionCarnet(undefined, commune, 'pont-sociale');
  assert.equal(etatFiche(e, commune), 'croise');
  assert.equal(ficheOuverte(e, commune, false), true);
  assert.equal(ficheEnCouleur(e, commune, false), false); // carte grise
  e = noterDiscussionCarnet(e, commune, 'club');
  const c = chiffresFiche(e, commune);
  assert.deepEqual([c.discussions, c.combats, c.victoires, c.defaites], [2, 0, 0, 0]);
  assert.equal(c.ou, K.lieux['pont-sociale']); // le premier lieu reste
});
test('Carnet : un combat perdu l’« affronte » (carte grise), un combat gagné le « bat » (carte en couleur)', () => {
  let e = noterCombatCarnet(undefined, commune, false, 'carriere');
  assert.equal(etatFiche(e, commune), 'affronte');
  assert.equal(ficheEnCouleur(e, commune, false), false);
  e = noterCombatCarnet(e, commune, true, 'carriere');
  e = noterCombatCarnet(e, commune, true, 'carriere');
  assert.equal(etatFiche(e, commune), 'battu');
  assert.equal(ficheEnCouleur(e, commune, false), true);
  const c = chiffresFiche(e, commune);
  assert.deepEqual([c.combats, c.victoires, c.defaites], [3, 2, 1]);
});
test('Carnet : les quatre temps d’une fiche sont indépendants ; avoir la carte ouvre la fiche en couleur', () => {
  assert.deepEqual(tempsFiche(undefined, commune, true), { croise: false, affronte: false, battu: false, carte: true });
  assert.equal(ficheOuverte(undefined, commune, true), true);
  assert.equal(ficheEnCouleur(undefined, commune, true), true);
  const e = noterCombatCarnet(noterDiscussionCarnet(undefined, commune, 'club'), commune, true, 'club');
  assert.deepEqual(tempsFiche(e, commune, false), { croise: true, affronte: true, battu: true, carte: false });
});
test('Carnet : les compteurs du haut (croisés, affrontés, battus, cartes) et l’avancement d’une page', () => {
  let e = noterDiscussionCarnet(undefined, commune, 'club');
  e = noterCombatCarnet(e, epique, false, 'carriere');
  e = noterCombatCarnet(e, legendaire, true, 'carriere');
  const possede = (id: string) => id === commune || id === 'usa-10';
  const n = compteursCarnet(e, possede);
  assert.deepEqual([n.croises, n.affrontes, n.battus, n.cartes, n.total], [1, 2, 1, 2, cartesDuCarnet().length]);
  assert.deepEqual(compteursCarnet(undefined, personne), { croises: 0, affrontes: 0, battus: 0, cartes: 0, total: cartesDuCarnet().length });
  const page = pagesCarnet().find((p) => p.id === trouverLutteur(commune).nation)!;
  const a = avancementPageCarnet(e, page, possede);
  assert.equal(a.total, 10);
  assert.equal(a.ouvertes, page.cartes.filter((id) => possede(id) || !!e.fiches[id]).length);
});
test('Carnet : un gardien dit la phrase de son pont ; les autres lutteurs une phrase de leur style, toujours la même', () => {
  assert.equal(phraseDuLutteur(trouverLutteur('afrique-4')), REGLES.ponts['pont-sociale'].gardiens[0].texte);
  for (const l of LUTTEURS) {
    const p = phraseDuLutteur(l);
    assert.ok(p.length > 5);
    assert.equal(p, phraseDuLutteur(l));
    if (!Object.values(REGLES.ponts).some((x) => x.gardiens.some((g) => g.carte === l.id))) assert.ok((K.phrases[l.familleSpeciale] as readonly string[]).includes(p));
  }
  for (const f of ['attaque', 'defense', 'contre', 'feinte']) assert.ok(K.phrases[f].length >= 2, f);
});
test('Carnet : il relit une sauvegarde sans rien inventer (vieille sauvegarde : carnet vide ; fiche abîmée : ignorée)', () => {
  assert.deepEqual(lireCarnet(undefined), carnetVide());
  assert.deepEqual(lireCarnet('nimporte'), carnetVide());
  const e = lireCarnet({ fiches: { a: { d: 2, c: 3, v: 9, ou: 'club' }, b: { d: -1, c: 'x' }, c: null, __proto__: { d: 1 } }, cartes: ['a', 'a', 4], persos: ['p'], trouvailles: 'x', pages: ['ile'] });
  assert.deepEqual(e.fiches, { a: { d: 2, c: 3, v: 3, ou: 'club' } }); // jamais plus de victoires que de combats
  assert.deepEqual([e.cartes, e.persos, e.trouvailles, e.pages], [['a'], ['p'], [], ['ile']]);
  // Aller et retour : ce qui est écrit se relit à l'identique.
  let f = noterCombatCarnet(noterDiscussionCarnet(undefined, commune, 'club'), commune, true, 'club');
  f = noterTrouvaille(noterPerso(f, 'quentin'), 'cache-sifflet');
  assert.deepEqual(lireCarnet(JSON.parse(JSON.stringify(f))), f);
});
test('Album (mémoire du Carnet) : un personnage rencontré ou un objet trouvé n’est noté qu’une fois', () => {
  const e = noterPerso(noterPerso(undefined, 'quentin'), 'quentin');
  assert.deepEqual(e.persos, ['quentin']);
  const f = noterTrouvaille(noterTrouvaille(e, 'cache-photo'), 'cache-photo');
  assert.deepEqual(f.trouvailles, ['cache-photo']);
  assert.equal(noterPerso(e, 'quentin'), e); // rien ne change : même objet
});

// ---------- La carte se gagne sur le tapis ----------
test('Carte gagnée : la première victoire contre un lutteur du monde donne sa carte (gardien, Carrière, Île des Lutteurs)', () => {
  for (const source of ['gardien', 'carriere', 'ileLutteurs'] as const) {
    assert.equal(enjeuVictoire(undefined, epique, source, false), 'carte');
    const g = gainVictoire(undefined, epique, source, false);
    assert.equal(g.carte, epique);
    assert.equal(g.fragments, null);
    assert.deepEqual(g.etat.cartes, [epique]);
  }
});
test('Carte gagnée : une seule fois par lutteur dans tout le jeu, quelle que soit la source', () => {
  const g = gainVictoire(undefined, commune, 'carriere', false);
  assert.equal(enjeuVictoire(g.etat, commune, 'gardien', false), null);
  const encore = gainVictoire(g.etat, commune, 'gardien', false);
  assert.deepEqual([encore.carte, encore.fragments], [null, null]);
  assert.equal(encore.etat, g.etat);
});
test('Carte gagnée : seulement si elle manque au joueur ; le lutteur est noté quand même (pas de double plus tard)', () => {
  assert.equal(K.carteGagnee.seulementSiManquante, true);
  assert.equal(enjeuVictoire(undefined, epique, 'carriere', true), null);
  const g = gainVictoire(undefined, epique, 'carriere', true);
  assert.deepEqual([g.carte, g.fragments], [null, null]);
  assert.deepEqual(gainVictoire(g.etat, epique, 'carriere', false).carte, null);
});
test('Carte gagnée : garde-fou, un Légendaire battu donne des fragments de sa nation, pas la carte', () => {
  assert.equal(enjeuVictoire(undefined, legendaire, 'gardien', false), 'fragments');
  const g = gainVictoire(undefined, legendaire, 'gardien', false);
  assert.equal(g.carte, null);
  assert.deepEqual(g.fragments, { nation: trouverLutteur(legendaire).nation, n: K.carteGagnee.fragmentsLegendaire });
  // Jamais la carte entière en un combat : moins de fragments qu'il n'en faut pour la légendaire.
  assert.ok(K.carteGagnee.fragmentsLegendaire < REGLES.collection.fragmentsPourLegendaire);
  assert.equal(gainVictoire(g.etat, legendaire, 'gardien', false).fragments, null);
});
test('Carte gagnée : Malik, l’avis de recherche et les autres combats ne donnent rien par cette règle', () => {
  for (const source of ['malik', 'avis'] as const) {
    assert.equal(enjeuVictoire(undefined, epique, source, false), null);
    const g = gainVictoire(undefined, epique, source, false);
    assert.deepEqual([g.carte, g.fragments, g.etat.cartes], [null, null, []]);
  }
});
