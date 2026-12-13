// « Mon lutteur » dans le monde ouvert (10/12/2026) : niveau, expérience, points à placer, sauvegarde.
// Règles : src/moteur/mon-lutteur.ts ; lien avec la sauvegarde : src/page/mon-lutteur.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  REGLES, STATS_LUTTEUR, experiencePourAtteindre, experiencePourNiveau, experienceTotale, gagnerExperience, galons, gardiensDuPont, ilesFinies, lireMonLutteur,
  monLutteurNeuf, niveauAAnnoncer, niveauLutteur, noterAnnonce, placerPoints, pointsAPlacer, pointsGagnes, pointsMaxSur, progression, refusPoints, reprendrePoints,
  statsAvec, statsMonLutteur, versProchainGain, type EtatMonLutteur, type PointsLutteur,
} from '../src/moteur';
import { defJouee, depuisSauvegarde, nouvelleCollection, type Collection } from '../src/page/collection';
import { aMonLutteur, annonceFaite, defMonLutteurMonde, ficheMonLutteur, finCombatMonde, gagnerXp, galonEnCombat, niveauNouveau, porteSkin, prendreDernierGain, reperesLutteur, reprendreMesPoints, texteGain, validerPoints } from '../src/page/mon-lutteur';
import { mystereDe, recevoirFelicitation, recevoirRecompenseMystere } from '../src/page/mystere';
import { noterQuete, quetesDuJour, type EvenementQuete } from '../src/page/quetes';
import { ID_PERSONNAGE, creerPersonnage } from '../src/page/personnage';
import { accepterQuete, noterMystere } from '../src/moteur';

const M = REGLES.monLutteur;
const SOURCE = 'usa-explosif';
const pts = (force = 0, recuperation = 0, endurance = 0): PointsLutteur => ({ force, recuperation, endurance });
const auNiveau = (n: number, xp = 0): EtatMonLutteur => ({ ...monLutteurNeuf(), xp: experiencePourAtteindre(n) + xp });
const PONTS_FINIS = Object.fromEntries(M.iles.map((p) => [p, gardiensDuPont(p).length]));

function joueur(): Collection {
  const c = nouvelleCollection();
  c.coach = 'Testeur';
  c.tutorielFini = true;
  assert.equal(creerPersonnage(c, SOURCE, 'usa'), null);
  return c;
}

test('mon lutteur : les chiffres de départ, les plafonds et les pas viennent de REGLES', () => {
  assert.equal(M.niveauMax, 30);
  assert.deepEqual(statsMonLutteur(undefined), { force: M.depart.force, recuperation: M.depart.recuperation, endurance: M.depart.endurance });
  for (const s of STATS_LUTTEUR) assert.ok(M.plafonds[s] > M.depart[s], `${s} : le plafond est au-dessus du départ`);
  assert.equal(M.pointsParNiveau, 2);
});

test('mon lutteur : la courbe des niveaux (100 pour le niveau 2, puis 10 de plus à chaque niveau)', () => {
  assert.equal(experiencePourNiveau(1), 100);
  assert.equal(experiencePourNiveau(2), 110);
  assert.equal(experiencePourNiveau(12), 210, 'du niveau 12 au niveau 13 : 210');
  assert.equal(experiencePourNiveau(M.niveauMax), 0, 'rien après le dernier niveau');
  assert.equal(experiencePourAtteindre(1), 0);
  assert.equal(experiencePourAtteindre(2), 100);
  assert.equal(experiencePourAtteindre(M.niveauMax), 6960, 'niveau 30 : environ 7 000 en tout');
});

test('mon lutteur : le niveau suit l’expérience, de 1 au niveau maximum', () => {
  assert.equal(niveauLutteur(undefined), 1);
  assert.deepEqual(progression(undefined), { niveau: 1, fait: 0, aFaire: 100, max: false });
  assert.deepEqual(progression({ ...monLutteurNeuf(), xp: 99 }), { niveau: 1, fait: 99, aFaire: 100, max: false });
  assert.deepEqual(progression({ ...monLutteurNeuf(), xp: 100 }), { niveau: 2, fait: 0, aFaire: 110, max: false });
  assert.deepEqual(progression(auNiveau(12, 140)), { niveau: 12, fait: 140, aFaire: 210, max: false });
  assert.deepEqual(progression(auNiveau(M.niveauMax)), { niveau: M.niveauMax, fait: 0, aFaire: 0, max: true });
  assert.equal(niveauLutteur({ ...monLutteurNeuf(), xp: 1e9 }), M.niveauMax, 'jamais au-dessus du maximum');
});

test('mon lutteur : chaque source donne son expérience (victoire, défaite, quête du jour, quête d’un personnage)', () => {
  const X = M.experience;
  assert.deepEqual([X.victoire, X.defaite, X.queteJour, X.quetePersonnage, X.ileFinie], [20, 8, 50, 50, 200]);
  for (const source of ['victoire', 'defaite', 'queteJour', 'quetePersonnage'] as const) {
    const r = gagnerExperience(undefined, source);
    assert.equal(r.gain, X[source]);
    assert.equal(r.etat.xp, X[source]);
  }
  assert.ok(X.victoire > X.defaite, 'une victoire rapporte plus qu’une défaite');
  assert.ok(X.defaite > 0, 'un combat perdu compte quand même');
});

test('mon lutteur : un gain d’expérience peut faire passer un niveau (ou plusieurs)', () => {
  const r = gagnerExperience({ ...monLutteurNeuf(), xp: 90 }, 'victoire');
  assert.deepEqual([r.avant, r.apres, r.etat.xp], [1, 2, 110]);
  const s = gagnerExperience({ ...monLutteurNeuf(), xp: 60 }, 'queteJour');
  assert.deepEqual([s.avant, s.apres], [1, 2]);
});

test('mon lutteur : au niveau maximum, l’expérience ne monte plus', () => {
  const e = auNiveau(M.niveauMax);
  const r = gagnerExperience(e, 'victoire');
  assert.equal(r.gain, 0);
  assert.equal(r.etat, e);
});

test('mon lutteur : une île finie (pont libre) donne de l’expérience, une seule fois, déduite des ponts', () => {
  assert.equal(ilesFinies(undefined), 0);
  assert.equal(ilesFinies({ 'pont-montagne': gardiensDuPont('pont-montagne').length }), 1);
  assert.equal(ilesFinies({ 'pont-sable': gardiensDuPont('pont-sable').length - 1 }), 0, 'un gardien reste : l’île n’est pas finie');
  assert.equal(ilesFinies({ 'pont-nations': 1 }), 0, 'la Route des Nations n’est pas une île');
  assert.equal(ilesFinies(PONTS_FINIS), M.iles.length);
  assert.equal(experienceTotale(undefined, 1), M.experience.ileFinie);
  assert.equal(experienceTotale({ ...monLutteurNeuf(), xp: 30 }, 2), 30 + 2 * M.experience.ileFinie);
  assert.equal(niveauLutteur(undefined, 1), 2, '200 d’expérience : niveau 2 (100), pas encore 3 (110 de plus)');
  assert.equal(niveauLutteur(undefined, 2), 4);
});

test('mon lutteur : 2 points par niveau gagné', () => {
  assert.equal(pointsGagnes(undefined), 0);
  assert.equal(pointsGagnes(auNiveau(2)), 2);
  assert.equal(pointsGagnes(auNiveau(13)), 24);
  assert.equal(pointsGagnes(auNiveau(M.niveauMax)), (M.niveauMax - 1) * M.pointsParNiveau);
  assert.equal(pointsAPlacer(auNiveau(13)), 24);
  assert.equal(pointsAPlacer({ ...auNiveau(13), points: pts(10, 6, 6) }), 2);
  assert.equal(pointsGagnes(undefined, 2), 3 * M.pointsParNiveau + 2 * M.pointsParIle, 'deux îles finies : niveau 4, plus les points des îles');
});

test('mon lutteur : un point placé fait monter le chiffre selon son pas, jusqu’au plafond', () => {
  assert.deepEqual(M.pas, { force: { points: 1, gain: 5 }, recuperation: { points: 2, gain: 0.01 }, endurance: { points: 4, gain: 1 } });
  assert.equal(statsAvec(pts(1)).force, M.depart.force + 5);
  assert.equal(statsAvec(pts(0, 1)).recuperation, M.depart.recuperation, 'un point sur deux : pas encore de gain');
  assert.equal(statsAvec(pts(0, 2)).recuperation, 0.46);
  assert.equal(statsAvec(pts(0, 0, 3)).endurance, M.depart.endurance);
  assert.equal(statsAvec(pts(0, 0, 4)).endurance, M.depart.endurance + 1);
  assert.deepEqual(versProchainGain('endurance', 13), { faits: 1, sur: 4 });
  // Tout au plafond, et jamais au-dessus.
  assert.deepEqual([pointsMaxSur('force'), pointsMaxSur('recuperation'), pointsMaxSur('endurance')], [16, 26, 24]);
  assert.deepEqual(statsAvec(pts(16, 26, 24)), { force: M.plafonds.force, recuperation: M.plafonds.recuperation, endurance: M.plafonds.endurance });
  assert.deepEqual(statsAvec(pts(999, 999, 999)), { force: 230, recuperation: 0.58, endurance: 60 });
});

test('mon lutteur : il n’y a pas assez de points pour tout mettre au plafond', () => {
  const pourTout = STATS_LUTTEUR.reduce((t, s) => t + pointsMaxSur(s), 0);
  const max = pointsGagnes(auNiveau(M.niveauMax), M.iles.length);
  assert.equal(pourTout, 66);
  assert.ok(max < pourTout, `${max} points au mieux, il en faudrait ${pourTout}`);
});

test('mon lutteur : placer des points (refus : pas assez de points, plafond, rien à placer)', () => {
  const e = auNiveau(3); // 4 points
  assert.equal(refusPoints(e, 0, pts()), 'Place au moins un point.');
  assert.match(refusPoints(e, 0, pts(5))!, /pas assez de points/);
  assert.equal(refusPoints(e, 0, pts(-1, 2)), 'Répartition impossible.');
  assert.equal(refusPoints(e, 0, pts(1.5)), 'Répartition impossible.');
  const r = placerPoints(e, 0, pts(3, 1));
  assert.equal(r.refus, null);
  assert.deepEqual(r.etat.points, pts(3, 1));
  assert.equal(pointsAPlacer(r.etat), 0);
  assert.deepEqual(statsMonLutteur(r.etat), { force: 165, recuperation: 0.45, endurance: 54 });
  assert.match(placerPoints(r.etat, 0, pts(1)).refus!, /pas assez de points/);
  // Le plafond de la Force : 16 points.
  const fort = { ...auNiveau(M.niveauMax), points: pts(16) };
  assert.match(refusPoints(fort, 0, pts(1))!, /Force : le plafond est atteint/);
  assert.equal(refusPoints(fort, 0, pts(0, 1)), null);
});

test('mon lutteur : les points placés se reprennent gratuitement, quand on veut (Corentin, 10/12/2026)', () => {
  assert.equal(M.reprise, true);
  const e = { ...auNiveau(3), points: pts(2, 1, 1) };
  assert.equal(pointsAPlacer(e), 0);
  const r = reprendrePoints(e);
  assert.equal(r.refus, null);
  assert.deepEqual(r.etat.points, pts());
  // Rien n'est perdu : l'expérience, le niveau et tous les points reviennent dans la réserve, à replacer autrement.
  assert.equal(r.etat.xp, e.xp);
  assert.equal(niveauLutteur(r.etat), 3);
  assert.equal(pointsAPlacer(r.etat), 4);
  assert.deepEqual(statsAvec(r.etat.points), { force: M.depart.force, recuperation: M.depart.recuperation, endurance: M.depart.endurance });
  assert.equal(placerPoints(r.etat, 0, pts(0, 0, 4)).refus, null);
  // Si la règle est fermée un jour : refus, rien ne bouge.
  const s = reprendrePoints(e, { ...M, reprise: false } as unknown as typeof M);
  assert.match(s.refus!, /restent placés/);
  assert.equal(s.etat, e);
});

test('mon lutteur : le cadre « Le galon » en combat, seulement dans le monde et seulement pour lui', () => {
  const c = joueur();
  assert.equal(galonEnCombat(c, ID_PERSONNAGE, true), true);
  assert.equal(galonEnCombat(c, ID_PERSONNAGE, false), false, 'hors du monde : sa carte habituelle, avec sa rareté');
  assert.equal(galonEnCombat(c, 'usa-explosif', true), false, 'une autre carte garde son cadre');
  assert.equal(galonEnCombat(nouvelleCollection(), ID_PERSONNAGE, true), false, 'sans carte Personnage : rien');
});

test('mon lutteur : reprendre ses points dans la sauvegarde, puis les replacer', () => {
  const c = joueur();
  c.monLutteur = { ...auNiveau(4), points: pts(6) };
  assert.equal(ficheMonLutteur(c).points, 0);
  assert.equal(reprendreMesPoints(c), null);
  assert.equal(ficheMonLutteur(c).points, 6);
  assert.deepEqual(ficheMonLutteur(c).places, pts());
  assert.equal(validerPoints(c, pts(0, 6)), null);
  assert.equal(ficheMonLutteur(c).stats.recuperation, 0.48);
});

test('mon lutteur : un niveau gagné est annoncé une seule fois', () => {
  assert.equal(niveauAAnnoncer(undefined), null);
  const e = auNiveau(4);
  assert.equal(niveauAAnnoncer(e), 4);
  const vu = noterAnnonce(e);
  assert.equal(vu.annonce, 4);
  assert.equal(niveauAAnnoncer(vu), null);
  assert.equal(niveauAAnnoncer(vu, 2), 6, 'deux îles finies : de nouveaux niveaux à annoncer');
});

test('mon lutteur : un galon de plus sur son cadre tous les 10 niveaux', () => {
  assert.deepEqual([1, 9, 10, 19, 20, 30].map((n) => galons(n)), [0, 0, 1, 1, 2, 3]);
});

test('mon lutteur : lecture d’une sauvegarde (vieille, abîmée, trichée)', () => {
  assert.deepEqual(lireMonLutteur(undefined), monLutteurNeuf(), 'vieille sauvegarde : niveau 1, aucun point');
  assert.deepEqual(lireMonLutteur('x'), monLutteurNeuf());
  assert.deepEqual(lireMonLutteur({ xp: -5, points: { force: 'a' }, annonce: 99 }), monLutteurNeuf());
  const bon = { xp: experiencePourAtteindre(5) + 12, points: pts(3, 3, 2), annonce: 5 };
  assert.deepEqual(lireMonLutteur(bon), bon);
  // Plus de points que le niveau n'en donne : ramenés à ce qui est permis.
  assert.deepEqual(lireMonLutteur({ xp: 100, points: pts(9, 9, 9), annonce: 2 }).points, pts(2, 0, 0));
  // Au-dessus du plafond d'un chiffre.
  assert.equal(lireMonLutteur({ xp: 1e12, points: pts(99, 0, 0) }).points.force, pointsMaxSur('force'));
  assert.equal(lireMonLutteur({ xp: 1e12 }).xp, experiencePourAtteindre(M.niveauMax), 'expérience bornée');
  // L'annonce ne dépasse jamais le niveau.
  assert.equal(lireMonLutteur({ xp: 100, annonce: 30 }).annonce, 2);
  // Ce que cette version ne connaît pas dans l'état est gardé.
  assert.equal((lireMonLutteur({ xp: 5, futur: { a: 1 } }) as unknown as { futur: { a: number } }).futur.a, 1);
});

test('mon lutteur : la sauvegarde garde son état, une vieille sauvegarde se lit sans erreur, l’inconnu n’est jamais effacé', () => {
  const c = joueur();
  const vieille = JSON.parse(JSON.stringify(c));
  assert.equal(vieille.monLutteur, undefined, 'champ optionnel : absent tant qu’il n’a rien gagné');
  const lue = depuisSauvegarde(vieille);
  assert.equal(lue.monLutteur, undefined);
  assert.deepEqual(ficheMonLutteur(lue).stats, { force: M.depart.force, recuperation: M.depart.recuperation, endurance: M.depart.endurance });
  assert.equal(ficheMonLutteur(lue).niveau, 1);
  assert.equal(ficheMonLutteur(lue).points, 0);
  // Avec un état, des ponts et des champs d'une version plus récente.
  c.monLutteur = { xp: 450, points: pts(2, 1, 0), annonce: 3 };
  c.ponts = { 'pont-montagne': 1 };
  const brut = { ...JSON.parse(JSON.stringify(c)), champFutur: { x: 1 } };
  brut.monLutteur.futur = 'gardé';
  const relue = depuisSauvegarde(brut);
  assert.deepEqual(relue.monLutteur, { xp: 450, points: pts(2, 1, 0), annonce: 3, futur: 'gardé' });
  assert.deepEqual((relue as unknown as { champFutur: unknown }).champFutur, { x: 1 });
  assert.deepEqual(JSON.parse(JSON.stringify(relue)).champFutur, { x: 1 }, 'recopié tel quel à la sauvegarde suivante');
  assert.equal(ficheMonLutteur(relue).niveau, niveauLutteur(relue.monLutteur, 1));
});

test('mon lutteur : sans carte Personnage, rien ne se gagne', () => {
  const c = nouvelleCollection();
  assert.equal(aMonLutteur(c), false);
  assert.equal(gagnerXp(c, 'victoire'), 0);
  assert.equal(c.monLutteur, undefined);
  assert.equal(finCombatMonde(c, reperesLutteur(c), true, true), null);
  assert.equal(niveauNouveau(c), null);
});

test('mon lutteur : dans le monde, ses chiffres sont ceux de son niveau ; hors du monde, rien ne change', () => {
  const c = joueur();
  const dehors = defJouee(c, ID_PERSONNAGE);
  const monde1 = defMonLutteurMonde(c);
  assert.deepEqual([monde1.force, monde1.recuperation, monde1.enduranceMax], [M.depart.force, M.depart.recuperation, M.depart.endurance]);
  assert.deepEqual(monde1.actions, dehors.actions, 'ses actions restent les siennes');
  assert.equal(monde1.id, ID_PERSONNAGE);
  // Sa rareté (fusion) et ses buffs ne comptent pas dans le monde.
  c.exemplaires[ID_PERSONNAGE] = 99;
  c.grades[ID_PERSONNAGE] = 5;
  c.buffsCartes[ID_PERSONNAGE] = 5;
  const champion = defJouee(c, ID_PERSONNAGE);
  assert.ok(champion.enduranceMax > dehors.enduranceMax, 'hors du monde : la fusion et les buffs comptent toujours');
  const monde5 = defMonLutteurMonde(c);
  assert.deepEqual([monde5.force, monde5.recuperation, monde5.enduranceMax], [M.depart.force, M.depart.recuperation, M.depart.endurance]);
  // Ses points placés comptent.
  c.monLutteur = { ...auNiveau(M.niveauMax), points: pts(16, 12, 24) };
  const fort = defMonLutteurMonde(c);
  assert.deepEqual([fort.force, fort.recuperation, fort.enduranceMax], [230, 0.51, 60]);
  // Hors du monde, la carte Personnage n'a pas bougé.
  assert.deepEqual(defJouee(c, ID_PERSONNAGE), champion);
});

test('mon lutteur : ses objets comptent aussi dans le monde', () => {
  const c = joueur();
  c.objets['poids-1'] = 1;
  c.objetsCartes = { [ID_PERSONNAGE]: { outil: 'poids-1' } };
  const avec = defMonLutteurMonde(c);
  assert.equal(avec.force, M.depart.force + REGLES.objets.poids[1]);
});

test('mon lutteur : fin d’un combat du monde (expérience s’il a lutté, île finie, niveau)', () => {
  const c = joueur();
  let avant = reperesLutteur(c);
  const g = finCombatMonde(c, avant, true, true)!;
  assert.deepEqual(g, { gagne: true, combat: 20, iles: 0, avant: 1, apres: 1 });
  assert.equal(texteGain(g), 'Ton lutteur : +20 d’expérience (victoire).');
  assert.deepEqual(prendreDernierGain(), g, 'gardé pour la fenêtre du monde');
  assert.equal(prendreDernierGain(), null, 'montré une seule fois');
  // Une défaite compte aussi.
  avant = reperesLutteur(c);
  assert.equal(finCombatMonde(c, avant, false, true)!.combat, 8);
  assert.equal(c.monLutteur!.xp, 28);
  // Une autre carte a lutté : pas d'expérience de combat.
  avant = reperesLutteur(c);
  assert.equal(finCombatMonde(c, avant, true, false), null);
  assert.equal(c.monLutteur!.xp, 28);
  // Le dernier gardien d'un pont est battu par une autre carte : l'île finie compte quand même.
  avant = reperesLutteur(c);
  c.ponts = { 'pont-montagne': gardiensDuPont('pont-montagne').length };
  const ile = finCombatMonde(c, avant, true, false)!;
  assert.deepEqual([ile.combat, ile.iles, ile.avant, ile.apres], [0, 200, 1, 3]);
  assert.equal(texteGain(ile), 'Ton lutteur : +200 d’expérience (île finie). Il passe niveau 3 !');
  prendreDernierGain();
});

test('mon lutteur : le niveau gagné est annoncé, puis les points se valident', () => {
  const c = joueur();
  c.monLutteur = auNiveau(2);
  assert.equal(niveauNouveau(c), 2);
  annonceFaite(c);
  assert.equal(niveauNouveau(c), null);
  assert.equal(ficheMonLutteur(c).points, 2);
  assert.match(validerPoints(c, pts(3))!, /pas assez/);
  assert.equal(validerPoints(c, pts(1, 1)), null);
  assert.deepEqual(c.monLutteur!.points, pts(1, 1));
  assert.equal(ficheMonLutteur(c).points, 0);
  assert.equal(ficheMonLutteur(c).stats.force, M.depart.force + 5);
});

test('mon lutteur : la quête d’un personnage lui donne de l’expérience', () => {
  const c = joueur();
  const DARIUS = REGLES.mystere.persoFelicitations;
  c.histoire.etape = REGLES.mystere.felicitationToutesLes;
  assert.ok(recevoirFelicitation(c, () => 0.4, DARIUS));
  const q = accepterQuete(mystereDe(c), DARIUS)!;
  assert.equal(recevoirRecompenseMystere(c, () => 0.4, DARIUS), null, 'quête pas finie : rien');
  assert.equal(ficheMonLutteur(c).fait, 0);
  noterMystere(mystereDe(c), 'histoireEpique', q.but);
  assert.ok(recevoirRecompenseMystere(c, () => 0.4, DARIUS));
  assert.equal(c.monLutteur?.xp, M.experience.quetePersonnage);
  assert.equal(recevoirRecompenseMystere(c, () => 0.4, DARIUS), null, 'une seule fois');
  assert.equal(c.monLutteur?.xp, M.experience.quetePersonnage);
});

test('mon lutteur : chaque quête du jour réussie lui donne de l’expérience', () => {
  const c = joueur();
  quetesDuJour(c, '2026-11-25');
  c.quetes.liste = [
    { id: 'gagner-1', param: '', progres: 0, faite: false },
    { id: 'gagner-3', param: '', progres: 0, faite: false },
    { id: 'fort', param: '', progres: 0, faite: false },
  ];
  const victoire: EvenementQuete = { type: 'combat', mode: 'arene', gagne: true, niveau: 'normal', auto: false, tombe: false, ecart: 4, points: 6, nation: 'usa', niveauCarte: 'rare', feintes: 0, contres: 0, champion: false };
  const r = noterQuete(c, victoire, '2026-11-25', () => 0.4);
  assert.equal(r.length, 1, 'une quête réussie');
  assert.equal(c.monLutteur?.xp, M.experience.queteJour);
});

test('skin de combattant : un lutteur porte un skin quand un style est posé et affiché sur sa carte', () => {
  const c = joueur();
  c.exemplaires['usa-defenseur'] = 1;
  assert.equal(porteSkin(c, 'usa-defenseur'), false);
  c.stylesSerie.poses['usa-defenseur'] = 'noel';
  assert.equal(porteSkin(c, 'usa-defenseur'), true);
  c.stylesSerie.ranges = ['usa-defenseur']; // style rangé : il n'est plus porté
  assert.equal(porteSkin(c, 'usa-defenseur'), false);
  c.stylesSerie.poses['usa-technicien'] = 'noel';
  assert.equal(porteSkin(c, 'usa-technicien'), false, 'carte non possédée');
});
