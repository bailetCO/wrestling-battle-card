// Objets de lutteur (Corentin, 05/12/2026) : un objet par emplacement (maillot, tête, outil), 3 niveaux,
// retirables ; effets sur les coûts, la précision et les statistiques ; sauvegarde ; code en ligne.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OBJETS_CLASSIQUES, OBJETS_NEMEA, REGLES, TOUS_LES_OBJETS, bonusSerieNemea, estNemea, idObjet, avecChaussures, avecObjets, chanceReussite, codeObjets, coutAction, lireObjet, objetsDuCode, precisionDe, trouverLutteur, zoneEndurance, chanceDuTour, creerCombat, jouerTour } from '../src/moteur';
import { defJouee, depuisSauvegarde, nouvelleCollection } from '../src/page/collection';
import { existsSync } from 'node:fs';
import { c, toujours } from './outils';
import { NIVEAUX_ILLUSTRES, gagnerObjet, nomObjet, texteSerieNemea, imageObjet, poserObjet, retirerObjet, totalObjets } from '../src/page/objets';

const ID = 'iran-9'; // deck : Ceinture arrière 6, Parade 3, Contre 6, Feinte 3

function collection() {
  const c = nouvelleCollection();
  c.coach = 'Corentin';
  c.exemplaires[ID] = 1;
  return c;
}

test('catalogue : 12 maillots (4 familles × 3 niveaux) et 18 objets de tête, d’outil et chaussures, puis les 30 Nemea, les 30 Noël et les 30 Yalouz', () => {
  assert.equal(OBJETS_CLASSIQUES.length, 30);
  assert.equal(TOUS_LES_OBJETS.length, 120);
  assert.deepEqual(lireObjet('chaussures-2'), { sorte: 'chaussures', niveau: 2 });
  assert.deepEqual(lireObjet('maillot-contre-2'), { sorte: 'maillot', famille: 'contre', niveau: 2 });
  assert.deepEqual(lireObjet('casque-3'), { sorte: 'casque', niveau: 3 });
  assert.equal(lireObjet('maillot-contre-4'), null);
  assert.equal(lireObjet('chapeau-1'), null);
});

test('maillot I et II : l\'action de la case choisie rend de l\'endurance quand elle réussit (coût inchangé)', () => {
  const def = trouverLutteur(ID);
  const O = REGLES.objets;
  const d = avecObjets(def, { maillot: 'maillot-attaque-2', case: 2 });
  assert.deepEqual(d.enduranceRendue, { contre: O.maillotCase[2] });
  assert.equal(coutAction(d, 'contre'), coutAction(def, 'contre'));
  // En combat : le contre passe son tirage, il rend son endurance.
  const sans = jouerTour(creerCombat(def, def), c('contre'), c('parade'), toujours(0));
  const avec = jouerTour(creerCombat(d, def), c('contre'), c('parade'), toujours(0));
  assert.ok(Math.abs(avec.joueurs[0].endurance - sans.joueurs[0].endurance - O.maillotCase[2]) < 1e-9);
});

test('maillot III : toutes les actions de sa famille rendent de l\'endurance', () => {
  const def = trouverLutteur(ID);
  const d = avecObjets(def, { maillot: 'maillot-contre-3' });
  assert.equal(d.enduranceRendue?.contre, REGLES.objets.maillotFamille[3]);
  assert.equal(d.enduranceRendue?.ceinture_arriere, undefined);
});

test('outils : corde +endurance, poids +force, serviette +récupération', () => {
  const def = trouverLutteur(ID);
  assert.equal(avecObjets(def, { outil: 'corde-3' }).enduranceMax, def.enduranceMax + REGLES.objets.corde[3]);
  assert.equal(avecObjets(def, { outil: 'poids-2' }).force, def.force + REGLES.objets.poids[2]);
  assert.equal(avecObjets(def, { outil: 'serviette-1' }).recuperation, Math.round((def.recuperation + REGLES.objets.serviette[1]) * 1000) / 1000);
});

test('tête : le casque relève la chance en zone rouge, les écouteurs font descendre la zone verte', () => {
  const def = trouverLutteur(ID);
  const max = def.enduranceMax;
  const P = REGLES.precision;
  const aZero = precisionDe(0);
  assert.equal(chanceReussite(aZero, max), P.chanceRouge);
  const casque = avecObjets(def, { tete: 'casque-3' });
  assert.ok(Math.abs(chanceReussite(aZero, max, casque) - (P.chanceRouge + REGLES.objets.casque[3])) < 1e-9);
  assert.equal(chanceReussite(precisionDe(max * 0.5), max, casque), P.chanceOrange); // zone orange : pas d'effet
  const ecouteurs = avecObjets(def, { tete: 'ecouteurs-3' });
  const juste = (P.zoneVerte - REGLES.objets.ecouteurs[3] / 2) * max; // sous la zone verte normale, au-dessus de la nouvelle
  assert.equal(zoneEndurance(juste, max), 'orange');
  assert.equal(zoneEndurance(juste, max, ecouteurs), 'verte');
  assert.equal(chanceReussite(precisionDe(juste), max, ecouteurs), 1);
  // Pleine endurance : toujours 100 %.
  assert.equal(chanceReussite(precisionDe(max), max, casque), 1);
});

test('poser, remplacer, retirer : l’objet revient dans l’inventaire', () => {
  const c = collection();
  gagnerObjet(c, 'maillot-contre-2');
  gagnerObjet(c, 'maillot-contre-3');
  gagnerObjet(c, 'corde-1');
  assert.match(poserObjet(c, ID, 'maillot-contre-2') ?? '', /case/);
  assert.equal(poserObjet(c, ID, 'maillot-contre-2', 2), null);
  assert.deepEqual(c.objetsCartes[ID], { maillot: 'maillot-contre-2', case: 2 });
  assert.equal(c.objets['maillot-contre-2'], undefined);
  assert.equal(defJouee(c, ID).enduranceRendue?.contre, REGLES.objets.maillotCase[2]);
  // Un seul maillot : le nouveau remplace l'ancien, qui revient dans l'inventaire.
  assert.equal(poserObjet(c, ID, 'maillot-contre-3'), null);
  assert.deepEqual(c.objetsCartes[ID], { maillot: 'maillot-contre-3' });
  assert.equal(c.objets['maillot-contre-2'], 1);
  assert.equal(poserObjet(c, ID, 'corde-1'), null);
  assert.equal(totalObjets(c), 3);
  assert.equal(retirerObjet(c, ID, 'maillot'), null);
  assert.equal(retirerObjet(c, ID, 'outil'), null);
  assert.equal(c.objetsCartes[ID], undefined);
  assert.equal(totalObjets(c), 3);
  assert.match(poserObjet(c, 'usa', 'corde-1') ?? '', /possèdes pas/);
  assert.match(poserObjet(c, ID, 'casque-1') ?? '', /pas cet objet/);
});

test('sauvegarde : objets gardés, objets et cartes inconnus écartés', () => {
  const c = collection();
  gagnerObjet(c, 'casque-2', 2);
  poserObjet(c, ID, 'casque-2');
  const brut = JSON.parse(JSON.stringify(c));
  brut.objets['chapeau-1'] = 3;
  brut.objetsCartes['carte-inconnue'] = { tete: 'casque-1' };
  brut.objetsCartes['usa'] = { maillot: 'maillot-attaque-1' }; // maillot I sans case : écarté
  const r = depuisSauvegarde(brut);
  assert.deepEqual(r.objets, { 'casque-2': 1 });
  assert.deepEqual(r.objetsCartes, { [ID]: { tete: 'casque-2' } });
});

test('code en ligne : aller-retour, et rien de faux accepté', () => {
  const ob = { maillot: 'maillot-defense-1', case: 3, tete: 'ecouteurs-3', outil: 'poids-2' };
  assert.equal(codeObjets(ob), 'maillot-defense-1@3|ecouteurs-3|poids-2');
  assert.deepEqual(objetsDuCode(codeObjets(ob)), ob);
  assert.deepEqual(objetsDuCode('||corde-2'), { outil: 'corde-2' });
  assert.equal(objetsDuCode('casque-1|corde-1|'), null); // casque à la place du maillot, corde à la tête
  assert.equal(objetsDuCode(42), null);
  assert.equal(codeObjets(null), undefined);
});

test('Noël : objets des quêtes déjà réussies donnés une seule fois (rattrapage), défi du jour, Marché', async () => {
  const { donnerObjetsNoel, objetDefiDuJour, acheterObjetMarche, objetsAuMarche } = await import('../src/page/objets-noel');
  const c = collection();
  c.noel.jetonsFaites = ['jn-perso', 'jn-contre'];
  c.noel.faites = ['noel-s1'];
  c.defiJour = { jour: '2026-12-05', essais: 2, reussi: true };
  const donnes = donnerObjetsNoel(c, '2026-12-05');
  assert.deepEqual(donnes.sort(), ['noel-corde-1', 'noel-maillot-attaque-3', 'noel-maillot-contre-2', objetDefiDuJour('2026-12-05')].sort());
  assert.equal(lireObjet(objetDefiDuJour('2026-12-05'))!.marque, 'noel'); // objets Noël depuis le 06/12/2026
  assert.equal(c.objetsNouveaux.length, 4);
  assert.deepEqual(donnerObjetsNoel(c, '2026-12-05'), []); // pas deux fois
  assert.equal(lireObjet(objetDefiDuJour('2026-12-06'))!.niveau, 1);
  // Sauvegarde : récompenses déjà données gardées.
  const r = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.deepEqual(donnerObjetsNoel(r, '2026-12-05'), []);
  // Marché : I et II seulement, en jetons.
  assert.equal(objetsAuMarche().length, 20);
  assert.ok(!objetsAuMarche().some((id) => lireObjet(id)!.niveau === 3));
  assert.ok(objetsAuMarche().every((id) => lireObjet(id)!.marque === 'noel'));
  c.noel.jetons = 200;
  assert.equal(acheterObjetMarche(c, 'noel-casque-1', '2026-12-05', true), null);
  assert.equal(c.noel.jetons, 50);
  assert.match(acheterObjetMarche(c, 'noel-casque-2', '2026-12-05', true) ?? '', /350 jetons/);
  assert.match(acheterObjetMarche(c, 'noel-casque-3', '2026-12-05', true) ?? '', /achète pas/);
  assert.match(acheterObjetMarche(c, 'casque-1', '2026-12-05', true) ?? '', /achète pas/); // plus d'objets classiques au Marché
  assert.match(acheterObjetMarche(c, 'noel-casque-1', '2026-12-26', true) ?? '', /fermé/);
});

test('Noël : les objets classiques déjà reçus restent, la récompense n\'est pas donnée deux fois', async () => {
  const { donnerObjetsNoel } = await import('../src/page/objets-noel');
  const c = collection();
  // Joueur qui avait reçu l'ancien objet classique de la quête « ta carte Personnage » (avant le 06/12/2026).
  c.objets['corde-1'] = 1;
  c.objetsRecus.push('jn-perso');
  c.noel.jetonsFaites = ['jn-perso'];
  assert.deepEqual(donnerObjetsNoel(c, '2026-12-05'), []);
  assert.equal(c.objets['corde-1'], 1);
  assert.equal(c.objets['noel-corde-1'], undefined);
});

test('objets Noël : mêmes effets que les classiques, nom « Noël », bonus de série comme Nemea', async () => {
  const { nomObjet, textesSerie } = await import('../src/page/objets');
  assert.deepEqual(lireObjet('noel-maillot-feinte-2'), { sorte: 'maillot', famille: 'feinte', niveau: 2, marque: 'noel' });
  assert.equal(nomObjet('noel-corde-3'), 'Corde à sauter Noël III');
  const def = trouverLutteur(ID);
  const classique = avecObjets(def, { tete: 'casque-2', outil: 'poids-1' });
  const noel = avecObjets(def, { tete: 'noel-casque-2', outil: 'noel-poids-1' });
  const S = REGLES.objets.serieNoel;
  assert.equal(noel.enduranceMax, classique.enduranceMax + S[0].endurance);
  assert.equal(noel.force, classique.force + S[0].force);
  assert.equal(noel.bonusZoneRouge, classique.bonusZoneRouge);
  assert.match(textesSerie({ tete: 'noel-casque-2', outil: 'noel-poids-1' })[0].texte, /Série Noël \(2 objets\)/);
  // 2 Nemea + 2 Noël : chaque collection donne son bonus de 2 objets.
  const mix = avecObjets(def, { tete: 'noel-casque-2', outil: 'noel-poids-1', pieds: 'nemea-chaussures-1', maillot: 'nemea-maillot-attaque-3' });
  const base = avecObjets(def, { tete: 'casque-2', outil: 'poids-1', pieds: 'chaussures-1', maillot: 'maillot-attaque-3' });
  assert.equal(mix.enduranceMax, base.enduranceMax + S[0].endurance + REGLES.objets.serieNemea[0].endurance);
});

test('Championnat par équipe : les objets envoyés sont vérifiés (objets inconnus écartés)', async () => {
  const { verifierCarte } = await import('../src/page/championnat');
  const def = trouverLutteur(ID);
  const r = verifierCarte({ id: ID, gr: 1, et: {}, dk: [...def.actions], ob: 'maillot-contre-2@2|casque-1|' });
  assert.ok(typeof r !== 'string');
  assert.equal((r as { ob?: string }).ob, 'maillot-contre-2@2|casque-1|');
  const faux = verifierCarte({ id: ID, gr: 1, et: {}, dk: [...def.actions], ob: 'maillot-contre-9@2|chapeau-1|' });
  assert.ok(typeof faux !== 'string' && !('ob' in faux));
});

test('chaque objet a son image (niveau I, puis II et III quand leurs planches sont arrivées)', () => {
  for (const id of TOUS_LES_OBJETS) {
    const img = imageObjet(id);
    assert.ok(existsSync(`public/ui/icones/${img}.webp`), `image manquante : ${img}`);
    const n = lireObjet(id)!.niveau;
    if (n > 1 && NIVEAUX_ILLUSTRES.includes(n)) assert.ok(img.endsWith(`-${n}`));
  }
});

test('chaussures : +2/+4/+6 points de réussite sur les attaques seulement, 4e emplacement, code en ligne', () => {
  const def = trouverLutteur(ID);
  const avec = avecObjets(def, { pieds: 'chaussures-2' });
  assert.equal(avec.precisionAttaque, REGLES.objets.chaussures[2]);
  assert.equal(avecChaussures(0.5, avec, 'attaque'), 0.5 + REGLES.objets.chaussures[2]);
  assert.equal(avecChaussures(0.5, avec, 'defense'), 0.5);
  assert.equal(avecChaussures(0.99, avec, 'attaque'), 1);
  assert.equal(avecChaussures(0.5, def, 'attaque'), 0.5);
  // En zone verte, déjà 100 % ; en zone rouge, l'attaque gagne les points des chaussures.
  assert.equal(chanceDuTour(def.enduranceMax, avec, 'attaque'), 1);
  assert.ok(Math.abs(chanceDuTour(0, avec, 'attaque') - (REGLES.precision.chanceRouge + REGLES.objets.chaussures[2])) < 1e-9);
  assert.equal(chanceDuTour(0, avec, 'defense'), REGLES.precision.chanceRouge);
  // 4 objets sur la même carte
  const quatre = { maillot: 'maillot-contre-3', tete: 'casque-1', outil: 'corde-2', pieds: 'chaussures-3' };
  assert.equal(codeObjets(quatre), 'maillot-contre-3|casque-1|corde-2|chaussures-3');
  assert.deepEqual(objetsDuCode(codeObjets(quatre)), quatre);
  // les anciens codes à 3 parties restent valides, et un code sans chaussures n'a pas de 4e partie
  assert.deepEqual(objetsDuCode('|casque-1|corde-2'), { tete: 'casque-1', outil: 'corde-2' });
  assert.equal(codeObjets({ tete: 'casque-1' }), '|casque-1|');
  // des chaussures ne vont pas ailleurs, et rien d'autre ne va aux pieds
  assert.equal(objetsDuCode('chaussures-1||'), null);
  assert.equal(objetsDuCode('|||corde-1'), null);
});

test('objets Nemea : mêmes effets que les classiques, nom « Nemea », identifiants relus', () => {
  assert.deepEqual(lireObjet('nemea-maillot-contre-2'), { sorte: 'maillot', famille: 'contre', niveau: 2, marque: 'nemea' });
  assert.deepEqual(lireObjet('nemea-casque-3'), { sorte: 'casque', niveau: 3, marque: 'nemea' });
  assert.equal(lireObjet('nemea-chapeau-1'), null);
  assert.equal(lireObjet('nemea-nemea-casque-1'), null);
  for (const id of OBJETS_NEMEA) assert.equal(idObjet(lireObjet(id)!), id);
  assert.ok(estNemea('nemea-poids-1') && !estNemea('poids-1'));
  assert.equal(nomObjet('nemea-casque-2'), 'Casque Nemea II');
  // Un seul objet Nemea : pas de bonus de série, même effet que l'objet classique.
  const d = trouverLutteur(ID);
  assert.deepEqual(avecObjets(d, { tete: 'nemea-casque-2' }), avecObjets(d, { tete: 'casque-2' }));
  assert.deepEqual(avecObjets(d, { maillot: 'nemea-maillot-contre-1', case: 2 }), avecObjets(d, { maillot: 'maillot-contre-1', case: 2 }));
});

test('objets Nemea : bonus de série (2 objets, puis 4 objets), le palier le plus haut seulement', () => {
  const d = trouverLutteur(ID);
  const [p2, p4] = REGLES.objets.serieNemea;
  assert.equal(bonusSerieNemea({ tete: 'nemea-casque-1' }), null);
  assert.equal(bonusSerieNemea({ tete: 'casque-1', outil: 'corde-1' }), null);
  const deux = { tete: 'nemea-casque-1', outil: 'nemea-poids-1', pieds: 'chaussures-1' };
  assert.deepEqual(bonusSerieNemea(deux), { nb: 2, endurance: p2.endurance, force: p2.force });
  const classique = avecObjets(d, { tete: 'casque-1', outil: 'poids-1', pieds: 'chaussures-1' });
  const avec2 = avecObjets(d, deux);
  assert.equal(avec2.enduranceMax, classique.enduranceMax + p2.endurance);
  assert.equal(avec2.force, classique.force + p2.force);
  const quatre = { maillot: 'nemea-maillot-attaque-3', tete: 'nemea-casque-1', outil: 'nemea-poids-1', pieds: 'nemea-chaussures-1' };
  const sans = avecObjets(d, { maillot: 'maillot-attaque-3', tete: 'casque-1', outil: 'poids-1', pieds: 'chaussures-1' });
  const avec4 = avecObjets(d, quatre);
  assert.equal(avec4.enduranceMax, sans.enduranceMax + p4.endurance);
  assert.equal(avec4.force, sans.force + p4.force);
  assert.match(texteSerieNemea(quatre)!, /4 objets/);
  assert.equal(texteSerieNemea({ tete: 'nemea-casque-1' }), null);
});

test('objets Nemea : code en ligne (le plus long passe), sauvegarde, chaussures gardées en retirant le reste', () => {
  const quatre = { maillot: 'nemea-maillot-attaque-1', case: 3, tete: 'nemea-ecouteurs-3', outil: 'nemea-serviette-3', pieds: 'nemea-chaussures-3' };
  assert.deepEqual(objetsDuCode(codeObjets(quatre)), quatre);
  const c = collection();
  gagnerObjet(c, 'nemea-chaussures-2');
  gagnerObjet(c, 'nemea-casque-1');
  assert.equal(poserObjet(c, ID, 'nemea-chaussures-2'), null);
  assert.equal(poserObjet(c, ID, 'nemea-casque-1'), null);
  assert.equal(retirerObjet(c, ID, 'tete'), null);
  assert.equal(c.objetsCartes[ID]?.pieds, 'nemea-chaussures-2'); // avant : les chaussures disparaissaient
  const relue = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.equal(relue.objets['nemea-casque-1'], 1);
  assert.equal(relue.objetsCartes[ID]?.pieds, 'nemea-chaussures-2');
});
