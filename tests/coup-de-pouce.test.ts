import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { conseilDarius, coupDePouceActif, joursEntre, type EtatJoueur } from '../src/page/coup-de-pouce';
import { REGLES } from '../src/moteur';

const vide: EtatJoueur = { ecran: '#club', cadeau: false, aOuvrir: 0, tournoiNoel: null, championnat: 0, histoire: null, quete: null };

describe('Coup de pouce de Darius : quand il vient', () => {
  it('pendant les 10 premiers jours, puis plus sans le réglage du Profil', () => {
    assert.equal(REGLES.coupDePouce.joursNouveau, 10);
    assert.equal(joursEntre('2026-12-06', '2026-12-06'), 0);
    assert.equal(coupDePouceActif('2026-12-06', '2026-12-15', 'auto'), true); // 10e jour
    assert.equal(coupDePouceActif('2026-12-06', '2026-12-16', 'auto'), false); // 11e jour
    assert.equal(coupDePouceActif(null, '2026-12-06', 'auto'), false); // jour de départ inconnu
    assert.equal(coupDePouceActif(null, '2026-12-06', 'oui'), true); // rallumé dans le Profil
    assert.equal(coupDePouceActif('2026-12-06', '2026-12-07', 'non'), false); // coupé dans le Profil
  });
  it('après 5 secondes sans activité', () => assert.equal(REGLES.coupDePouce.inactiviteMs, 5000));
});

describe('Coup de pouce de Darius : le conseil', () => {
  const histoire = { titre: 'Ton style', objectif: 'Régler les actions d\'un de tes lutteurs', lien: '#collection', bouton: 'Ouvrir la Collection' };
  it('le cadeau du jour passe avant tout', () => {
    assert.equal(conseilDarius({ ...vide, cadeau: true, aOuvrir: 2, histoire }).bouton, 'Mon cadeau');
  });
  it('puis les récompenses à ouvrir, puis l\'événement où il est inscrit', () => {
    assert.ok(conseilDarius({ ...vide, aOuvrir: 2, tournoiNoel: 'combat' }).texte.includes('2 récompenses'));
    assert.equal(conseilDarius({ ...vide, tournoiNoel: 'combat', histoire }).lien, '#tournoi-noel');
    assert.ok(conseilDarius({ ...vide, championnat: 3, histoire }).texte.includes('3 duels'));
  });
  it('puis le mode histoire, puis l\'inscription au tournoi, puis la quête du jour', () => {
    const h = conseilDarius({ ...vide, histoire, tournoiNoel: 'inscription' });
    assert.ok(h.texte.includes('« Ton style » : régler les actions'));
    assert.equal(h.lien, '#collection');
    assert.equal(conseilDarius({ ...vide, tournoiNoel: 'inscription', quete: { texte: 'Ouvrir 1 booster', reste: 1 } }).bouton, 'M\'inscrire');
    assert.equal(conseilDarius({ ...vide, quete: { texte: 'Réussir 3 feintes en combat', reste: 2 } }).texte, 'Ta quête du jour : réussir 3 feintes en combat (encore 2).');
  });
  it('rien à faire : la Carrière', () => assert.equal(conseilDarius(vide).lien, '#arene'));
  it('déjà sur le bon écran : « Compris », sans lien', () => {
    assert.deepEqual((({ lien, bouton }) => ({ lien, bouton }))(conseilDarius({ ...vide, ecran: '#collection', histoire })), { lien: '', bouton: 'Compris' });
    assert.deepEqual((({ lien, bouton }) => ({ lien, bouton }))(conseilDarius({ ...vide, ecran: '', cadeau: true })), { lien: '', bouton: 'Compris' });
    assert.equal(conseilDarius({ ...vide, ecran: '#menu', cadeau: true }).bouton, 'Compris');
  });
});

import { objectifMonde } from '../src/page/coup-de-pouce';

describe('Monde ouvert : l\'objectif court en haut de l\'écran', () => {
  const histoire = { id: 'deck', titre: 'Ton style', objectif: 'Régler les actions d\'un de tes lutteurs', lien: '#collection', bouton: 'Ouvrir' };
  it('le cadeau du jour d\'abord : il envoie à la Boîte aux lettres, à pied, sans parler de l\'accueil', () => {
    const o = objectifMonde({ ...vide, cadeau: true, aOuvrir: 2, histoire });
    assert.ok(o.court.includes('Boîte aux lettres') && o.texte.includes('Boîte aux lettres'));
    assert.ok(!o.texte.includes('accueil'));
    assert.equal(o.cible, 'lettres');
  });
  it('puis les récompenses à ouvrir (Vestiaire), puis l\'histoire, la quête du jour, et la Carrière par défaut : chaque but a son lieu', () => {
    assert.ok(objectifMonde({ ...vide, aOuvrir: 2, histoire }).court.includes('2 récompenses'));
    assert.equal(objectifMonde({ ...vide, aOuvrir: 2 }).cible, 'vestiaire-coffre'); // à pied, au Coffre du Vestiaire
    assert.ok(objectifMonde({ ...vide, aOuvrir: 2 }).texte.includes('Coffre du Vestiaire'));
    assert.equal(objectifMonde({ ...vide, histoire }).court, 'Histoire : Ton style');
    assert.equal(objectifMonde({ ...vide, histoire }).cible, 'vestiaire-casiers');
    assert.ok(objectifMonde({ ...vide, histoire }).texte.includes('Casiers du Vestiaire'));
    assert.equal(objectifMonde({ ...vide, quete: { texte: 'Gagner', reste: 1 } }).cible, 'quetes');
    assert.equal(objectifMonde(vide).cible, 'nations-entree');
  });
  it('aucun combat gagné : le premier but est le premier combat, chez Malik', () => {
    const o = objectifMonde({ ...vide, cadeau: true, histoire }, 0);
    assert.equal(o.cible, 'club-malik');
    assert.ok(o.texte.includes('Malik'));
  });
  it('on ne parle plus d\'onglet ni de menu : on nomme un lieu', () => {
    for (const e of [{ ...vide, cadeau: true }, { ...vide, aOuvrir: 1 }, { ...vide, tournoiNoel: 'combat' as const }, { ...vide, championnat: 2 }, { ...vide, histoire }, { ...vide, quete: { texte: 'Gagner', reste: 2 } }, vide]) {
      const o = objectifMonde(e);
      assert.doesNotMatch(`${o.court} ${o.texte}`, /onglet|\bmenus?\b|accueil/i);
      assert.ok(o.cible, o.court);
    }
  });
  it('reste court : il tient sur une ligne de téléphone', () => {
    for (const e of [{ ...vide, cadeau: true }, { ...vide, aOuvrir: 12 }, { ...vide, championnat: 3 }, { ...vide, tournoiNoel: 'inscription' as const }, vide]) assert.ok(objectifMonde(e).court.length <= 34, objectifMonde(e).court);
    assert.ok(objectifMonde(vide, 0).court.length <= 34);
  });
});
