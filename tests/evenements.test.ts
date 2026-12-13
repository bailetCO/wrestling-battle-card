// Événements d'un tour, montrés l'un après l'autre en combat (29/11/2026).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LUTTEURS } from '../src/moteur/config';
import { creerCombat, jouerTour } from '../src/moteur/combat';
import { choixOrdinateur } from '../src/moteur/ia';
import { creerHasard } from '../src/moteur/hasard';
import { ILLUSTRATIONS, evenementsDuTour } from '../src/page/evenements';
import { c } from './outils';

const R = 'Rouge Test', B = 'Bleu Test';
const tete = 'Période 1, tour 3 : X contre Y.';

test('attaque réussie puis tombé raté : deux événements, dans l\'ordre, avec les points de l\'attaque', () => {
  const ev = evenementsDuTour([tete,
    `${R} marque 4 points (Double jambe).`,
    `${R} tente un tombé ! ${B} annonce pile, la pièce tombe sur pile : il s'en sort.`,
  ], R, B, c('double_jambe'), c('defense'));
  assert.deepEqual(ev.map((x) => [x.texte, x.cote, x.points, x.image]), [
    ['AMENÉE !', 'rouge', 4, '02-rouge'],
    ['SAUVÉ !', 'rouge', 0, '15-rouge'],
  ]);
});

test('illustration selon les points de base de l\'attaque, couleur de celui qui la réussit', () => {
  const un = (action: string, pts: number) => evenementsDuTour([tete, `${B} marque ${pts} points (${action}).`], R, B, c('defense'), c('feinte'))[0];
  assert.equal(un('Simple jambe', 2).image, '01-bleu');
  assert.equal(un('German suplex', 5).image, '03-bleu');
  assert.equal(un('German suplex', 5).texte, 'PROJECTION !');
  assert.equal(un('Ceinture arrière', 5).texte, 'AMENÉE !', 'la Ceinture arrière amène au sol, même à 5 points');
  assert.equal(un('Sortie de zone', 1).image, '05-bleu');
});

test('attaque spéciale : insigne « Attaque spéciale » ; ratée dans le vent : insigne « ratée »', () => {
  const ok = evenementsDuTour([tete, `${R} marque 5 points (German suplex).`], R, B, c('german_suplex', true), c('feinte'));
  assert.deepEqual(ok[0].insignes.map((i) => i.id), ['speciale']);
  const rate = evenementsDuTour([tete, `${R} rate son action (précision 0,40) : action dans le vent.`], R, B, c('german_suplex', true), c('feinte'));
  assert.equal(rate[0].image, '04-rouge');
  assert.deepEqual(rate[0].insignes.map((i) => i.id), ['ratee']);
});

test('percée ratée puis défense qui l\'emporte : un seul événement « Bloqué » avec l\'insigne ratée', () => {
  const ev = evenementsDuTour([tete,
    `${R} tente de percer la défense en force, sans succès (40 % de chances).`,
    `La défense de ${B} l'emporte sur l'attaque de ${R}.`,
  ], R, B, c('double_jambe', true), c('defense'));
  assert.equal(ev.length, 1);
  assert.equal(ev[0].image, '07-bleu');
  assert.deepEqual(ev[0].insignes.map((i) => i.id), ['ratee']);
});

test('esquive avec Vision de jeu, combo annoncé avant l\'attaque, tombé et épuisement', () => {
  const esq = evenementsDuTour([tete, `La défense de ${B} l'emporte sur l'attaque de ${R}.`, `${B} esquive et gagne la Vision de jeu pour le prochain tour.`], R, B, c('double_jambe'), c('esquive'));
  assert.equal(esq[0].image, '09-bleu');
  assert.deepEqual(esq[0].insignes.map((i) => i.id), ['vision']);
  const combo = evenementsDuTour([tete, `Combo « Passage arrière amenée au sol » : ${R} enchaîne matraquage et ceinture arrière (+2).`, `${R} marque 6 points (Ceinture arrière).`], R, B, c('ceinture_arriere'), c('defense'));
  assert.equal(combo.length, 1);
  assert.deepEqual(combo[0].insignes.map((i) => [i.id, i.image]), [['Passage arrière amenée au sol', 'combo-passage-dos']]);
  const tombe = evenementsDuTour([tete, `${R} marque 4 points (Double jambe).`, `${R} tente un tombé ! ${B} annonce face, la pièce tombe sur pile : TOMBÉ.`], R, B, c('double_jambe'), c('defense'));
  assert.deepEqual(tombe.map((x) => x.image), ['02-rouge', '14-rouge']);
  const epuise = evenementsDuTour([tete, `${B} est épuisé depuis 3 tours et se fait tomber.`], R, B, c('defense'), c('lutte'));
  assert.deepEqual([epuise[0].image, epuise[0].cote], ['16-rouge', 'rouge']);
});

test('image absente (18 bleue, 21) : l\'annonce écrite seule', () => {
  assert.equal(ILLUSTRATIONS.has('18-bleu'), false);
  const s = evenementsDuTour([tete, `${B} reprend son souffle : +15 d'endurance.`], R, B, c('defense'), { action: 'souffle' });
  assert.deepEqual([s[0].texte, s[0].image], ['SECOND SOUFFLE', null]);
  const f = evenementsDuTour([tete, `${R} est plus frais (2 fois plus d'endurance) : l'attaque l'emporte.`], R, B, c('double_jambe'), c('simple_jambe'));
  assert.equal(f[0].texte, 'PLUS FRAIS !');
});

test('combats simulés : chaque point marqué est montré par un événement, chaque illustration existe', () => {
  let tours = 0;
  for (let g = 1; g <= 60; g++) {
    const h = creerHasard(g);
    const a = LUTTEURS[g % LUTTEURS.length], b = LUTTEURS[(g * 7 + 3) % LUTTEURS.length];
    let e = creerCombat(a.id, b.id);
    while (!e.termine && tours < 100_000) {
      const avant = e.journal.length;
      const ca = choixOrdinateur(e, 0, h, 'normal'), cb = choixOrdinateur(e, 1, h, 'fort');
      const nr = e.joueurs[0].def.nom, nb = e.joueurs[1].def.nom;
      e = jouerTour(e, ca, cb, h);
      if (nr === nb) continue;
      const lignes = e.journal.slice(avant);
      const evts = evenementsDuTour(lignes, nr, nb, ca, cb);
      const marques = (nom: string) => lignes.filter((l) => l.startsWith(`${nom} marque `)).reduce((n, l) => n + Number(l.match(/ marque (\d+)/)![1]), 0);
      const montres = (cote: string) => evts.filter((x) => x.cote === cote).reduce((n, x) => n + x.points, 0);
      assert.equal(montres('rouge'), marques(nr), lignes.join('\n'));
      assert.equal(montres('bleu'), marques(nb), lignes.join('\n'));
      for (const x of evts) if (x.image) assert.ok(ILLUSTRATIONS.has(x.image), x.image);
      tours++;
    }
  }
  assert.ok(tours > 500);
});

test('« plus frais » sans point : l\'arbitre bras à l\'horizontale (22) ; s\'il marque, l\'illustration de son action', () => {
  const sans = evenementsDuTour([tete, `${R} est plus frais (2 fois plus d'endurance) : la défense l'emporte.`], R, B, c('defense'), c('parade'));
  assert.deepEqual(sans.map((x) => [x.texte, x.cote, x.image]), [['PLUS FRAIS !', 'rouge', '22']]);
  const avec = evenementsDuTour([tete,
    `${B} est plus frais (2 fois plus d'endurance) : l'attaque l'emporte.`,
    `${B} marque 4 points (Double jambe).`,
  ], R, B, c('double_jambe'), c('double_jambe'));
  assert.deepEqual(avec.map((x) => [x.texte, x.cote, x.points, x.image]), [['AMENÉE !', 'bleu', 4, '02-bleu']]);
  assert.match(avec[0].detail, /plus frais/);
  // « Personne n'est plus frais » : un blocage, pas un « plus frais ».
  const personne = evenementsDuTour([tete, 'Même famille et personne n\'est plus frais (2 fois plus d\'endurance) : personne ne marque.'], R, B, c('feinte'), c('feinte'));
  assert.deepEqual(personne.map((x) => [x.texte, x.image]), [['BLOCAGE', '22']]);
});

test('Avent : le cadeau de la veille reçu ne rend pas « déjà récupéré » celui du jour (changement à 6 h, heure de France)', async () => {
  const { evenementsAvent } = await import('../functions/src/evenements-regles');
  const { evenementsEnCours, statutCadeau, cadeauRecu } = await import('../src/page/evenements-en-ligne');
  const { nouvelleCollection } = await import('../src/page/collection');
  const tous = evenementsAvent(2026);
  const c = nouvelleCollection();
  // Le joueur a reçu (et ouvert) le cadeau du 1er décembre.
  const jour1 = evenementsEnCours(tous, new Date('2026-12-01T12:00:00Z'));
  assert.ok(jour1.length && jour1.every((e) => e.titre.includes('1 décembre')));
  for (const e of jour1) c.creditsAppliques.push(`evt-${e.id}`);
  assert.ok(jour1.every((e) => statutCadeau(c, e, true) === 'recupere'));
  // Le 2 décembre à 5 h 59 (France) : encore le cadeau du 1er.
  assert.ok(evenementsEnCours(tous, new Date('2026-12-02T04:59:00Z')).every((e) => e.titre.includes('1 décembre')));
  // Le 2 décembre à 6 h (France) : seulement le cadeau du 2, pas encore reçu → à demander, jamais « déjà récupéré ».
  const jour2 = evenementsEnCours(tous, new Date('2026-12-02T05:00:00Z'));
  assert.ok(jour2.length && jour2.every((e) => e.titre.includes('2 décembre')));
  assert.ok(jour2.every((e) => !cadeauRecu(c, e) && statutCadeau(c, e, true) === 'chargement'));
  // Une fois le cadeau du 2 crédité, il est « déjà récupéré ».
  for (const e of jour2) c.creditsAppliques.push(`evt-${e.id}`);
  assert.ok(jour2.every((e) => statutCadeau(c, e, true) === 'recupere'));
});
