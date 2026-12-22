// WBC-09 (Corentin, 22/12/2026, choix a) : le profil ne renvoie plus à la création de la carte Personnage. Les écrans qui ne
// sont pas le jeu de cartes s'ouvrent sans elle ; ceux du jeu de cartes la demandent toujours d'abord (règle du 17/12/2026).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ECRANS_SANS_CARTE_PERSONNAGE, REGLES, ouvertSansCartePersonnage } from '../src/moteur';

const lire = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const P = REGLES.primeTime;

describe('WBC-09 : les écrans ouverts sans la carte Personnage', () => {
  it('Mon lutteur (et son onglet Profil), le compte, Tapis Libre, Luttes du monde, les mentions légales', () => {
    assert.equal(P.lutteur.adresse, '#lutteur'); assert.equal(P.tapis.adresse, '#tapis'); assert.equal(P.luttes.adresse, '#luttes');
    for (const h of ['#lutteur', '#profil', '#tapis', '#luttes', '#legal']) assert.ok(ouvertSansCartePersonnage(h, false), h);
    assert.equal(ECRANS_SANS_CARTE_PERSONNAGE.length, 5);
  });
  it('les écrans du jeu de cartes la demandent toujours d’abord', () => {
    for (const h of ['#collection', '#fusion', '#combat', '#arene', '#rapide', '#personnage', '#quetes', '#pass', '#histoire', '#amis']) {
      assert.ok(!ouvertSansCartePersonnage(h, false), h);
    }
  });
  it('« Combat entre amis » s’ouvre sans elle seulement pour une invitation à une salle du tapis (WBC-08)', () => {
    assert.ok(ouvertSansCartePersonnage('#amis', true));
    assert.ok(!ouvertSansCartePersonnage('#collection', true));
  });
  it('la navigation applique la règle, avec le code d’invitation du tapis en attente', () => {
    const nav = lire('src/page/ecrans/navigation.ts');
    assert.match(nav, /if \(doitCreerPersonnage\(\) && !S\.tuto && S\.mode !== 'ligne' && !ouvertSansCartePersonnage\(h, codeTapisValide\(lienSalleEnAttente\(\) \?\? ''\)\)\) \{/);
    assert.doesNotMatch(nav, /h !== '#legal'\) \{ poserFond\('carriere'\)/);
  });
  it('sans carte, l’onglet Profil de Mon lutteur propose de la créer (rien ne casse)', () => {
    const l = lire('src/page/ecrans/lutteur.ts');
    assert.match(l, /S\.collection\.personnage \? `<section class="pt-ml-perso">\$\{contenuPersonnage\(\)\}<\/section>`/);
    assert.match(l, /href="#personnage">\$\{echap\(L\.carte\)\} ▸<\/a>/);
    assert.match(l, /if \(onglet === 'profil' && S\.collection\.personnage\) brancherPersonnage\(\);/);
  });
});
