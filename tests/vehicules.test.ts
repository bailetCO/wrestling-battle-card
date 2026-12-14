// Les véhicules et leur stand (src/moteur/vehicules.ts ; chiffres et textes : REGLES.monde.vehicules ; Corentin, 14/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { acheterVehicule, appuiVehicule, choisirVehicule, destinationDuLieu, garageDe, garageEssai, offreStand, vehiculeIci, vehiculesDebloques, vehiculesIci, type Garage } from '../src/moteur/vehicules';
import { finirQuete, lireEquipements, skinChoisi } from '../src/moteur/equipements';
import { enQuad, peutRouler, reglerGarage } from '../src/moteur/trottinette';
import { LIEUX } from '../src/monde/lieux';

const V = REGLES.monde.vehicules, NY = LIEUX.newyork, ILE = LIEUX.ile;
const g = (debloques: string[], partout: string[] = [], choisi: string | null = null): Garage => ({ debloques, partout, choisi });

test('les destinations : New York aux USA, l’archipel à Saint-Barth', () => {
  assert.equal(destinationDuLieu(NY), 'usa');
  assert.equal(destinationDuLieu(ILE), 'sbh');
  assert.equal(destinationDuLieu(LIEUX.montagne), 'sbh');
});

test('le stand ne montre que les véhicules débloqués par les quêtes, jamais ceux à venir', () => {
  assert.deepEqual(offreStand(g([])).map((o) => o.id), []);
  assert.deepEqual(offreStand(g(['trottinette'])).map((o) => o.id), ['trottinette']);
  assert.deepEqual(offreStand(g(['trottinette', 'quad'])).map((o) => o.id), ['trottinette', 'quad']);
  assert.deepEqual(offreStand(g(['trottinette', 'quad', 'skate', 'pirogue', 'velo'])).map((o) => o.id), ['trottinette', 'quad', 'skate', 'pirogue'], 'le vélo est à venir');
  assert.ok(offreStand(g(['quad'])).every((o) => o.prix === V.prix && o.prix === 500));
});

test('un véhicule débloqué roule gratuitement dans sa destination, pas ailleurs', () => {
  const d = g(['trottinette', 'quad']);
  assert.deepEqual(vehiculesIci(NY, d), ['trottinette']);
  assert.deepEqual(vehiculesIci(ILE, d), ['quad']);
  assert.deepEqual(vehiculesIci(ILE, g(['trottinette'])), [], 'sans quad, à pied sur l’île');
});

test('acheté au stand (500 pièces), il roule sur toutes les cartes', () => {
  const r = acheterVehicule(g(['trottinette', 'quad']), 'quad', 800);
  assert.ok(r.ok);
  if (!r.ok) return;
  assert.equal(r.pieces, 300);
  assert.deepEqual(r.partout, ['quad']);
  assert.deepEqual(vehiculesIci(NY, g(['trottinette', 'quad'], r.partout)), ['trottinette', 'quad'], 'le quad roule aussi à New York');
  assert.deepEqual(vehiculesIci(ILE, g(['trottinette', 'quad'], ['trottinette'])), ['trottinette', 'quad'], 'la trottinette achetée roule sur l’île');
});

test('le stand refuse : pas assez de pièces (il dit combien il manque), déjà acheté, pas débloqué', () => {
  assert.deepEqual(acheterVehicule(g(['quad']), 'quad', 120), { ok: false, raison: 'pieces', manque: 380 });
  assert.deepEqual(acheterVehicule(g(['quad'], ['quad']), 'quad', 5000), { ok: false, raison: 'deja', manque: 0 });
  assert.deepEqual(acheterVehicule(g(['trottinette']), 'quad', 5000), { ok: false, raison: 'bloque', manque: 0 });
  assert.deepEqual(acheterVehicule(g(['velo']), 'velo', 5000), { ok: false, raison: 'bloque', manque: 0 }, 'un véhicule à venir ne se vend pas');
});

test('jamais de véhicule dans une salle ni sur un pont', () => {
  const tout = g(['trottinette', 'quad'], ['trottinette', 'quad']);
  for (const id of ['club', 'boutique', 'pont-montagne']) assert.deepEqual(vehiculesIci(LIEUX[id], tout), [], `${id} : à pied`);
});

test('le bouton Véhicule : appui court = monter, rester appuyé = choisir', () => {
  assert.equal(appuiVehicule(120), 'court');
  assert.equal(appuiVehicule(V.appuiLongMs - 1), 'court');
  assert.equal(appuiVehicule(V.appuiLongMs), 'long');
});

test('le véhicule choisi est celui que le bouton prend, s’il roule ici', () => {
  const tout = g(['trottinette', 'quad'], ['trottinette', 'quad']);
  assert.equal(vehiculeIci(NY, tout), 'trottinette', 'rien de choisi : le premier');
  assert.equal(vehiculeIci(NY, { ...tout, choisi: 'quad' }), 'quad');
  assert.equal(vehiculeIci(NY, g(['trottinette', 'quad'], [], 'quad')), 'trottinette', 'le quad non acheté ne roule pas à New York');
  assert.equal(choisirVehicule(NY, tout, 'quad'), 'quad');
  assert.equal(choisirVehicule(NY, g(['trottinette']), 'quad'), null, 'on ne choisit pas un véhicule qui ne roule pas ici');
});

test('le bouton de la scène suit le garage : quad choisi à New York une fois acheté', () => {
  reglerGarage(g(['trottinette', 'quad'], ['quad'], 'quad'));
  assert.ok(peutRouler(NY));
  assert.ok(enQuad(NY));
  reglerGarage(g(['trottinette']));
  assert.ok(!peutRouler(ILE));
  assert.ok(!enQuad(NY));
});

test('une allure exclusive de véhicule par quête annexe : la trottinette dorée du courtier', () => {
  const r = finirQuete(undefined, 'trottinette-courtier');
  assert.equal(skinChoisi(r.etat, 'trottinette')?.id, 'trottinette-or');
  assert.ok(skinChoisi(r.etat, 'trottinette')?.exclusif);
});

test('sauvegarde : achats et choix gardés, et rien d’inconnu effacé', () => {
  const e = lireEquipements({ possede: [], skins: [], choisi: {}, quetes: [], partout: ['quad', 'fusee'], vehicule: 'quad', futur: { a: 1 } })!;
  assert.deepEqual(e.partout, ['quad'], 'un véhicule inconnu est écarté de la liste');
  assert.equal(e.vehicule, 'quad');
  assert.deepEqual(e.futur, { a: 1 }, 'un champ d’une version plus récente est gardé');
  assert.deepEqual(garageDe(e, ['quad']), { debloques: ['quad'], partout: ['quad'], choisi: 'quad' });
});

// Le garage d'essai (aperçu d'essai seulement ; Corentin, 15/12/2026).
const SEPT = ['trottinette', 'quad', 'skate', 'pirogue', 'velo', 'buggy', '4x4'];
test('aperçu d’essai : les 7 véhicules, à venir compris, roulent partout', () => {
  const e = garageEssai();
  assert.deepEqual(vehiculesIci(NY, e), SEPT);
  assert.deepEqual(vehiculesIci(ILE, e), SEPT);
  assert.deepEqual(vehiculesIci(LIEUX.montagne, e), SEPT);
  assert.deepEqual(vehiculesIci({ decor: 'pont', limite: undefined } as never, e), [], 'jamais sur un pont');
  assert.equal(vehiculeIci(NY, garageEssai('pirogue')), 'pirogue');
  assert.equal(choisirVehicule(ILE, e, 'skate'), 'skate');
});

test('aperçu d’essai : le stand montre les 7 comme déjà achetés', () => {
  const o = offreStand(garageEssai());
  assert.deepEqual(o.map((x) => x.id), SEPT);
  assert.ok(o.every((x) => x.achete && x.image && x.phrase));
  assert.deepEqual(acheterVehicule(garageEssai(), 'velo', 9999), { ok: false, raison: 'deja', manque: 0 });
});

test('hors essai, rien ne change : les à venir restent cachés même débloqués', () => {
  const d = g(SEPT, SEPT);
  assert.deepEqual(vehiculesIci(NY, d), ['trottinette', 'quad', 'skate', 'pirogue']);
  assert.equal(choisirVehicule(NY, d, 'velo'), null);
  assert.deepEqual(acheterVehicule(g(SEPT), 'buggy', 9999), { ok: false, raison: 'bloque', manque: 0 });
});

// Les véhicules gagnés par une quête annexe (Corentin, 14/12/2026) : le skate (New York) et la pirogue (Saint-Barth).
test('une quête annexe qui donne un véhicule le débloque : le skate à New York, la pirogue à Saint-Barth', () => {
  assert.deepEqual(vehiculesDebloques(undefined, false), ['trottinette'], 'au départ : la trottinette offerte');
  assert.deepEqual(vehiculesDebloques(undefined, true), ['trottinette', 'quad'], 'le quad : mission 15');
  const skate = finirQuete(undefined, 'skate-washington').etat;
  assert.deepEqual(vehiculesDebloques(skate, false), ['trottinette', 'skate']);
  assert.deepEqual(vehiculesIci(NY, g(vehiculesDebloques(skate, false))), ['trottinette', 'skate'], 'le skate roule gratuitement à New York');
  assert.deepEqual(vehiculesIci(ILE, g(vehiculesDebloques(skate, false))), [], 'pas sur l’île sans passer au stand');
  const pirogue = finirQuete(undefined, 'pirogue-pecheur').etat;
  assert.deepEqual(vehiculesIci(ILE, g(vehiculesDebloques(pirogue, false))), ['pirogue'], 'la pirogue est gratuite à Saint-Barth');
  assert.deepEqual(offreStand(g(vehiculesDebloques(pirogue, false))).map((o) => o.id), ['trottinette', 'pirogue'], 'le stand la vend pour toutes les cartes');
  const avecTrott = finirQuete(undefined, 'trottinette-courtier').etat;
  assert.deepEqual(vehiculesDebloques(avecTrott, false), ['trottinette'], 'pas de doublon');
});

test('les quêtes des véhicules : un donneur placé dans le monde, et chaque véhicule gagnable dit où l’avoir', () => {
  const Q = REGLES.equipements.quetes;
  const skate = Q.find((q) => q.id === 'skate-washington'), pirogue = Q.find((q) => q.id === 'pirogue-pecheur');
  assert.equal(skate?.lieu, 'newyork');
  assert.ok(REGLES.monde.newYork.habitants.some((h) => h.id === skate?.perso), 'le skateur est à New York');
  assert.equal(pirogue?.lieu, 'ile');
  assert.ok(ILE.objets.some((b) => b.id === pirogue?.perso), 'le pêcheur est sur l’Île principale');
  for (const o of REGLES.equipements.objets.filter((x) => x.type === 'vehicule' && !x.avenir)) {
    assert.ok(o.skins.every((k) => !k.obtenir.includes('à venir')), `${o.id} : où l’avoir`);
  }
  assert.equal(REGLES.equipements.objets.find((o) => o.id === '4x4')?.nom, '4×4 du rallye');
});
