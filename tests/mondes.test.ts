// Les mondes qui s'ouvrent l'un après l'autre (Corentin, 12/12/2026) : src/moteur/mondes.ts.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import {
  etapesVisite, etatMonde, guichetMonde, invitationMonde, lireMondes, miParcoursSBH, missionsActives, mondeApres, mondeAvant, mondesVides, noterFin, noterVisite, ongletMonde, texteFinAventure, texteGuichetMonde,
} from '../src/moteur/mondes';
import { AVENTURES, aventureSortie, lieuPermis, ouvrirAventuresEssai, reglerGuichets } from '../src/moteur/hall';
import { DECLENCHEURS_MONTRE, faitsMontreVides, messagesDus, montreVide, recevoirMessage, sceneMessage } from '../src/moteur/montre';

const jamais = () => false, mi = (id: string) => id === 'sbh';

test('mondes : Saint-Barth est le premier monde, toujours libre ; New York vient après', () => {
  assert.equal(mondeAvant('sbh'), null);
  assert.equal(mondeAvant('usa'), 'sbh');
  assert.equal(mondeApres('sbh'), 'usa');
  assert.equal(etatMonde('sbh', undefined, jamais), 'libre');
  assert.equal(etatMonde('jjb', undefined, jamais), 'libre'); // hors de la chaîne : la règle ne s'en mêle pas
});

test('mondes : le mi-parcours de Saint-Barth, c\'est deux pages de l\'album des îles complètes', () => {
  assert.equal(REGLES.mondes.pagesMiParcours, 2);
  assert.equal(miParcoursSBH(1), false);
  assert.equal(miParcoursSBH(2), true);
  assert.equal(miParcoursSBH(5), true);
});

test('mondes : fermé, puis invitation au mi-parcours, puis guichet refermé après la visite, puis ouvert à la fin', () => {
  let e = mondesVides();
  assert.equal(etatMonde('usa', e, jamais), 'ferme');
  assert.equal(etatMonde('usa', e, mi), 'invitation');
  assert.equal(invitationMonde(e, mi), 'usa');
  e = noterVisite(e, 'usa', '2026-12-12');
  assert.equal(etatMonde('usa', e, mi), 'attente');
  assert.equal(invitationMonde(e, mi), null);
  assert.equal(noterVisite(e, 'usa', '2026-12-20'), e); // déjà notée : rien ne change
  const fin = noterFin(e, 'sbh', '2026-12-30');
  assert.equal(fin.neuf, true);
  assert.equal(etatMonde('usa', fin.etat, mi), 'ouvert');
  assert.equal(noterFin(fin.etat, 'sbh', '2027-01-05').neuf, false);
  assert.equal(fin.etat.finis.sbh, '2026-12-30');
});

test('mondes : finir Saint-Barth sans avoir fait la visite ouvre quand même New York', () => {
  assert.equal(etatMonde('usa', noterFin(undefined, 'sbh', '2026-12-30').etat, jamais), 'ouvert');
});

test('mondes : le guichet embarque pour la visite et après la fin ; les missions seulement après la fin', () => {
  assert.deepEqual((['libre', 'ferme', 'invitation', 'attente', 'ouvert'] as const).map(guichetMonde), [true, false, true, false, true]);
  assert.deepEqual((['libre', 'ferme', 'invitation', 'attente', 'ouvert'] as const).map(missionsActives), [true, false, false, false, true]);
  assert.deepEqual((['libre', 'ferme', 'invitation', 'attente', 'ouvert'] as const).map(ongletMonde), [true, false, true, true, true]);
});

test('mondes : la règle s\'enchaîne (il faut le mi-parcours d\'un monde ouvert pour débloquer le suivant)', () => {
  const ordre = ['sbh', 'usa', 'jpn'];
  const tous = () => true;
  assert.equal(etatMonde('jpn', mondesVides(), tous, ordre), 'ferme'); // New York n'est encore qu'en visite
  const e = noterFin(undefined, 'sbh', '2026-12-30').etat;
  assert.equal(etatMonde('jpn', e, tous, ordre), 'invitation'); // New York ouvert et à mi-parcours
  assert.equal(etatMonde('jpn', e, (id) => id === 'sbh', ordre), 'ferme');
  assert.equal(etatMonde('jpn', noterFin(e, 'usa', '2027-02-01').etat, jamais, ordre), 'ouvert');
});

test('mondes : la sauvegarde se relit, sans rien inventer', () => {
  assert.equal(lireMondes(null), undefined);
  assert.deepEqual(lireMondes({ visites: { usa: '2026-12-12', 'x!': 'oups' }, finis: { sbh: 'pas un jour', jpn: '2027-03-01' } }), { visites: { usa: '2026-12-12' }, finis: { jpn: '2027-03-01' } });
});

test('mondes : la visite guidée de New York, des bulles courtes, avec le message de Darius et le retour au Hall', () => {
  const e = etapesVisite('usa');
  assert.ok(e.length >= 4 && e.length <= REGLES.montre.repliquesMax);
  for (const x of e) assert.ok(x.texte.length <= REGLES.montre.bulleMax, `bulle trop longue (${x.texte.length}) : ${x.texte}`);
  const tout = e.map((x) => x.texte).join(' ');
  assert.match(tout, /luttes traditionnelles/);
  assert.match(tout, /besoin de toi/);
  assert.match(e.at(-1)!.texte, /Hall/);
  assert.deepEqual(etapesVisite('sbh'), []);
});

test('mondes : JARVIS explique le guichet fermé, puis le guichet refermé', () => {
  assert.match(texteGuichetMonde('ferme', 'USA Adventure') ?? '', /2 pages de l’album/);
  assert.match(texteGuichetMonde('attente', 'USA Adventure') ?? '', /cinq lutteurs de l’Île des Lutteurs/);
  assert.equal(texteGuichetMonde('ouvert', 'USA Adventure'), null);
  assert.match(texteFinAventure('USA Adventure'), /USA Adventure/);
});

test('mondes : la porte du guichet ferme aussi la carte du monde (même dans l\'aperçu d\'essai)', () => {
  const usa = AVENTURES.find((a) => a.id === 'usa')!;
  ouvrirAventuresEssai(true);
  assert.equal(aventureSortie('usa'), true);
  reglerGuichets((id) => guichetMonde(etatMonde(id, mondesVides(), jamais)));
  assert.equal(usa.ouverte, false);
  assert.equal(lieuPermis('newyork'), false);
  reglerGuichets((id) => guichetMonde(etatMonde(id, mondesVides(), mi)));
  assert.equal(usa.ouverte, true);
  assert.equal(lieuPermis('newyork'), true);
  // Dans le vrai jeu, une aventure pas encore sortie reste fermée quelle que soit l'avancée.
  ouvrirAventuresEssai(false);
  assert.equal(usa.ouverte, false);
  assert.equal(aventureSortie('usa'), false);
  reglerGuichets(() => true);
});

test('mondes : Darius appelle une fois sur la montre, et explique comment le rejoindre', () => {
  const d = DECLENCHEURS_MONTRE.find((x) => x.id === 'mondeSuivant')!;
  assert.equal(d.de, 'darius');
  const f = { ...faitsMontreVides(), victoires: 3, mondeSuivant: { id: 'usa', nom: 'USA Adventure' } };
  assert.deepEqual(d.quand(faitsMontreVides()), []);
  const montre = { ...montreVide(), recue: '2026-12-10' };
  assert.deepEqual(messagesDus(undefined, f, [d]), []); // pas de montre, pas d'appel
  const dus = messagesDus(montre, f, [d]);
  assert.equal(dus.length, 1);
  assert.equal(messagesDus(recevoirMessage(montre, dus[0]), f, [d]).length, 0); // une seule fois
  assert.equal(dus[0].message.cible, 'piste-hall');
  const texte = sceneMessage(dus[0].message).map((b) => b.texte).join(' ');
  assert.match(texte, /piste de l’Île principale/);
  assert.match(texte, /guichet USA Adventure/);
});
