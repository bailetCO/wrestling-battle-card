// Le nouvel accueil (lot A du dossier WBC-Menu, 23/12/2026), le menu de tous depuis la 0.141.0 (Corentin, 25/12/2026).
// Le menu classique reste au choix du joueur ; chaque destination de l'ancien accueil reste joignable ; chaque tuile mène à un écran
// actuel du jeu (une adresse que la navigation connaît, ou une action que l'écran sait faire) ; « Retour » ramène à la rubrique.
// Règles : src/moteur/accueil-nouveau.ts ; écran : src/page/ecrans/accueil-nouveau.ts ; option : src/page/accueil-option.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { ACTIONS_ACCUEIL, demandeAccueil, estRubrique, lireCible, memoriserDemande, nouveauMenuChoisi, rubriqueDe } from '../src/moteur/accueil-nouveau';
import { adresseDuRetour, baseApres, estBase } from '../src/moteur/menu-principal';
import { fondDe } from '../src/page/fonds';

const P = REGLES.primeTime, N = P.accueilNouveau;
const lire = (f: string) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
const existe = (f: string) => existsSync(new URL(`../public/${f}`, import.meta.url));
const tuiles = N.rubriques.flatMap((r) => r.tuiles.map((t) => ({ ...t, rubrique: r.id })));

// Les adresses que la navigation ouvre (src/page/ecrans/navigation.ts) : celles écrites en clair, et celles de REGLES.primeTime.
function adressesConnues(): Set<string> {
  const nav = lire('page/ecrans/navigation.ts');
  const ecrites = [...nav.matchAll(/h === '(#[a-z0-9-]+)'/g)].map((m) => m[1]);
  return new Set([...ecrites, P.adresse, P.aventure.adresse, P.enLigne.adresse, P.lutteur.adresse, P.luttes.adresse, P.tapis.adresse, P.reglagesEcran.adresse, ...N.rubriques.map((r) => r.adresse)]);
}

test('le nouveau menu est celui de tous : seul le réglage « 0 » (menu classique choisi) l’éteint', () => {
  assert.equal(nouveauMenuChoisi(null), true, 'un joueur qui n’a rien choisi');
  assert.equal(nouveauMenuChoisi(undefined), true);
  for (const v of ['1', '', 'true', 'nouveau']) assert.equal(nouveauMenuChoisi(v), true, `« ${v} » : l’essai d’avant (« 1 ») reste allumé`);
  assert.equal(nouveauMenuChoisi('0'), false);
});

test('?accueil=ancien donne le menu classique, ?accueil=nouveau ramène au nouveau, le reste ne change rien', () => {
  assert.equal(demandeAccueil('?accueil=nouveau'), 'nouveau');
  assert.equal(demandeAccueil('?x=1&accueil=NOUVEAU'), 'nouveau');
  assert.equal(demandeAccueil('?accueil=ancien'), 'ancien');
  for (const r of ['', '?', '?accueil=', '?accueil=oui', '?salle=abcde', '?mesure']) assert.equal(demandeAccueil(r), null, r);
  assert.equal(memoriserDemande('nouveau'), null, 'le menu par défaut : rien à retenir');
  assert.equal(memoriserDemande('ancien'), '0');
  assert.equal(nouveauMenuChoisi(memoriserDemande('nouveau')), true);
  assert.equal(nouveauMenuChoisi(memoriserDemande('ancien')), false);
});

test('l’option suit l’adresse sur l’appareil et le mot quitte l’adresse', async () => {
  const stock = new Map<string, string>();
  const g = globalThis as Record<string, unknown>;
  const avant = { localStorage: g.localStorage, location: g.location, history: g.history };
  let remplacee = '';
  g.localStorage = { getItem: (k: string) => stock.get(k) ?? null, setItem: (k: string, v: string) => void stock.set(k, v), removeItem: (k: string) => void stock.delete(k) };
  g.history = { state: null, replaceState: (_s: unknown, _t: string, u: string) => { remplacee = u; } };
  try {
    const { accueilNouveauActif, choisirAccueilNouveau, lireOptionAccueil } = await import('../src/page/accueil-option');
    g.location = { search: '', href: 'https://exemple.test/wbc/#accueil' };
    lireOptionAccueil();
    assert.equal(accueilNouveauActif(), true, 'le nouveau menu sans rien demander');
    assert.equal(remplacee, '', 'adresse sans le mot : rien à retirer');
    g.location = { search: '?accueil=ancien&salle=abcde', href: 'https://exemple.test/wbc/?accueil=ancien&salle=abcde#accueil' };
    lireOptionAccueil();
    assert.equal(accueilNouveauActif(), false);
    assert.equal(remplacee, '/wbc/?salle=abcde#accueil', 'les autres mots de l’adresse (invitation) restent');
    assert.equal(stock.get(N.cle), '0', 'le choix du menu classique est retenu sur l’appareil');
    g.location = { search: '?accueil=nouveau', href: 'https://exemple.test/wbc/?accueil=nouveau' };
    lireOptionAccueil();
    assert.equal(accueilNouveauActif(), true);
    assert.equal(stock.has(N.cle), false, 'le nouveau menu : le réglage local est effacé');
    assert.equal(choisirAccueilNouveau(false), false);
    assert.equal(choisirAccueilNouveau(true), true);
    g.localStorage = { getItem: () => { throw new Error('navigation privée'); } };
    assert.equal(accueilNouveauActif(), true, 'réglage illisible (navigation privée) : le menu de tous');
  } finally {
    Object.assign(g, avant);
  }
});

test('le menu principal montre le nouvel accueil, ou le menu classique si le joueur l’a choisi', () => {
  const menu = lire('page/ecrans/menu-principal.ts');
  assert.match(menu, /if \(accueilNouveauActif\(\)\) return ecranAccueilNouveau\(toutesLesAlertes\(\)\);/);
  const nav = lire('page/ecrans/navigation.ts');
  assert.match(nav, /if \(estRubrique\(h\)\) \{\s*if \(!accueilNouveauActif\(\)\) \{ location\.replace\(REGLES\.primeTime\.adresse\); return; \}/, 'menu classique : une rubrique ramène au menu');
  assert.match(nav, /lireOptionAccueil\(\);/);
});

test('quatre rubriques, chacune une base : « Retour » d’un écran ouvert depuis elle y ramène', () => {
  assert.deepEqual(N.rubriques.map((r) => r.id), ['entrainement', 'competition', 'cartes', 'profil']);
  for (const r of N.rubriques) {
    assert.ok(estRubrique(r.adresse) && rubriqueDe(r.adresse) === r);
    assert.ok(estBase(r.adresse), `${r.adresse} est une base`);
    const base = baseApres(r.adresse, P.adresse);
    assert.equal(baseApres('#collection', base), r.adresse, 'une sous-page garde la rubrique comme base');
    assert.equal(adresseDuRetour('#', base, false), r.adresse);
  }
  assert.equal(estRubrique('#accueil'), false);
  assert.equal(rubriqueDe('#rubrique-inconnue'), undefined);
  assert.ok(N.barre.some((b) => b.cible === '#rubrique-entrainement') && N.profil === '#rubrique-profil');
});

test('chaque tuile mène à un écran actuel : une adresse connue de la navigation, ou une action que l’écran sait faire', () => {
  const connues = adressesConnues(), ecran = lire('page/ecrans/accueil-nouveau.ts');
  for (const t of tuiles) {
    const c = lireCible(t.cible);
    if (c.type === 'adresse') assert.ok(connues.has(c.adresse), `${t.rubrique}/${t.id} : ${c.adresse} inconnue de la navigation`);
    else {
      assert.ok((ACTIONS_ACCUEIL as readonly string[]).includes(c.action), `${t.rubrique}/${t.id} : action ${c.action}`);
      if (!t.bientot) assert.ok(ecran.includes(`case '${c.action}':`), `${t.rubrique}/${t.id} : l’écran ne sait pas faire ${c.action}`);
    }
  }
  for (const b of N.barre) assert.ok(connues.has(b.cible), `barre ${b.id} : ${b.cible}`);
  assert.ok(connues.has(N.profil));
});

test('aucune destination de l’ancien accueil ne disparaît', () => {
  const ecran = lire('page/ecrans/accueil-nouveau.ts');
  const cibles = new Set([...tuiles.map((t) => t.cible), ...N.barre.map((b) => b.cible)]);
  // Ce que montrait l'ancien accueil (menu-principal.ts) : tuiles, liens du bandeau, en-tête.
  for (const h of ['#tapis', '#aventure', '#enligne', '#collection', '#boutique', '#tournois', '#classement', '#lutteur', '#recompenses']) assert.ok(cibles.has(h), h);
  assert.ok(cibles.has('action:nouveautes') && cibles.has('action:cadeau') && cibles.has('action:compte'));
  // Sur l'accueil même : Lutter (même fonction), Entre amis, Histoire (même reprise), Luttes du monde, Réglages, JARVIS, Admin.
  assert.match(ecran, /sur\('solo', \(\) => ouvrirTapisLibre\('libre', undefined, ouvrirMenuPrincipal\)\)/);
  assert.match(ecran, /sur\('amis', \(\) => \{ location\.hash = '#amis'; \}\)/);
  assert.match(ecran, /sur\('histoire', \(\) => reprendreAventure\(\)\)/);
  assert.match(ecran, /sur\('luttes', \(\) => \{ location\.hash = P\.luttes\.adresse; \}\)/);
  assert.match(ecran, /sur\('reglages', \(\) => \{ location\.hash = P\.reglagesEcran\.adresse; \}\)/);
  assert.match(ecran, /htmlAdmin\(\)\}\$\{htmlJarvis\(\)\}/);
  // Les modes de cartes et d'en ligne de l'écran Aventure (accueil.ts, modesDeCartes) restent tous joignables.
  for (const h of ['#combat', '#quetes', '#pass', '#histoire', '#arene', '#saison', '#fusion', '#challenges', '#club', '#clan', '#social']) assert.ok(cibles.has(h), h);
  assert.ok(cibles.has('action:classe') && cibles.has('action:nexus') && cibles.has('action:defi') && cibles.has('action:plage'));
});

test('ouvrir une rubrique ne lance rien : pas de recherche de classé, pas d’achat, pas de récompense', () => {
  const ecran = lire('page/ecrans/accueil-nouveau.ts');
  assert.ok(!ecran.includes('lancerClasseDirect'), 'la tuile Classé ouvre les salles sans lancer de recherche');
  // Les actions ne partent que d'un toucher sur une tuile (ouvrirTuile, branché sur « click »), jamais au dessin de l'écran.
  const corps = ecran.slice(ecran.indexOf('export function ecranRubrique'), ecran.indexOf('function ouvrirTuile'));
  for (const f of ['reclamerQuotidien(', 'lancerDefiJour(', 'ouvrirTapisLibre(', 'arriverAuNexus(', 'fenetreCompte(']) assert.ok(!corps.includes(f), f);
  assert.ok(!ecran.includes('acheter'), 'aucun achat depuis l’accueil');
});

test('les tuiles « bientôt » et verrouillées restent visibles, éteintes, avec leur raison', () => {
  const bientot = tuiles.filter((t) => t.bientot).map((t) => t.id);
  assert.deepEqual(bientot.sort(), ['prises', 'regarder']);
  const ecran = lire('page/ecrans/accueil-nouveau.ts');
  assert.match(ecran, /if \(m\?\.verrou\) return \{ \.\.\.base, ligne: `\$\{icone\('cadenas', 'pt-na-cadenas'\)\}\$\{echap\(m\.verrou\)\}`, ferme: true, verrou: true \};/);
  assert.match(ecran, /\$\{v\.ferme \? ' disabled' : ''\}/);
});

test('icônes et fonds : des fichiers du jeu (aucune image de la maquette)', () => {
  for (const t of tuiles) assert.ok(existe(`ui/icones/${t.ico}.webp`), `icône ${t.ico}`);
  for (const r of N.rubriques) {
    assert.ok(existe(`ui/fonds/${r.fond}.webp`), `fond ${r.fond}`);
    assert.equal(fondDe(r.adresse), r.fond, 'le fond vient de src/page/fonds.ts');
  }
  for (const id of ['tapis', 'aventure', 'luttes'] as const) assert.ok(existe(`ui/${P.images[id]}.webp`), P.images[id]);
  const ecran = lire('page/ecrans/accueil-nouveau.ts');
  assert.ok(!/data:image|Pour-Claude|WBC-Menu\.html/.test(ecran), 'rien du prototype dans le jeu');
});

test('chaque rubrique : des identifiants uniques, des titres et des lignes', () => {
  for (const r of N.rubriques) {
    const ids = r.tuiles.map((t) => t.id);
    assert.equal(new Set(ids).size, ids.length, r.id);
    for (const t of r.tuiles) assert.ok(t.titre && t.ligne && t.ico && t.cible, `${r.id}/${t.id}`);
  }
});

test('depuis le menu classique, chaque joueur peut revenir au nouveau : l’interrupteur de Réglages › Jeu est là pour tous', () => {
  const reglages = lire('page/ecrans/reglages.ts');
  assert.match(reglages, /\n\s*\$\{bascule\('data-rg-accueil', [^\n]*accueilNouveauActif\(\)\)\}/, 'sans condition d’administrateur');
  assert.match(reglages, /'\[data-rg-accueil\]', \(\) => choisirAccueilNouveau\(!accueilNouveauActif\(\)\)/);
  assert.match(reglages, /\$\{adminConnu\(\) \? bascule\('data-rg-anim'/, 'l’animation des lutteurs, elle, reste à l’administrateur');
  const ancien = tuiles.find((t) => t.cible === 'action:ancien');
  assert.ok(ancien?.ligne.includes('Réglages › Jeu'), 'la tuile dit où retrouver le nouveau menu');
});
