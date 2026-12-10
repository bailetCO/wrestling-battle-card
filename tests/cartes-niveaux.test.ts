// Les cartes à niveaux du monde ouvert (10/12/2026) : plafond par rareté, gains par niveau, fusion, Coach et
// Lutteurs, équipe du monde, partage de l'expérience, rangement doux, sauvegarde.
// Règles : src/moteur/cartes-niveaux.ts ; lien avec la sauvegarde : src/page/equipe-monde.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CARTES_BEACH, CARTES_CLASSIQUE, CARTES_NOEL, LUTTEURS, REGLES, avecGrade, avecNiveau, bonusCoach, carteDuMonde, equipeMondeNeuve, estCarteCoach, estCombatDuMonde, experienceAuPlafond,
  experiencePourAtteindre, gainsDuNiveau, gradeMaxDe, lireEquipeMonde, niveauCarte, niveauCarteMonde, partagerExperience, personneDe, plafondNiveau, poserCarte,
  progressionCarte, progressionCoach, rangerEquipe, refusPlace, retirerCarte, texteRangement, trouverLutteur, type EtatEquipeMonde, type NiveauCarte,
} from '../src/moteur';
import { defJouee, depuisSauvegarde, nouvelleCollection, type Collection } from '../src/page/collection';
import {
  bonusMonde, contenuEquipeMonde, defCarteMonde, defCombattantMonde, equipeMonde, ficheCarteMonde, ficheCoachMonde, finCombatEquipeMonde, lutteurParDefaut, lutteursDuMonde,
  poserEquipeMonde, prendreDernierGainEquipe, rangementAAnnoncer, rangementVu, reserveMonde, retirerEquipeMonde, texteGainEquipe,
} from '../src/page/equipe-monde';
import { coachDe, equipeDe, monBonusEquipe } from '../src/page/mon-equipe';
import { ficheMonLutteur, reperesLutteur, texteGain } from '../src/page/mon-lutteur';
import { ID_PERSONNAGE, creerPersonnage } from '../src/page/personnage';

const N = REGLES.cartesNiveaux, M = REGLES.monLutteur;
const COMMUNE = LUTTEURS.find((l) => l.rarete === 'commune')!, RARE = LUTTEURS.find((l) => l.rarete === 'rare')!;
const EPIQUE = LUTTEURS.find((l) => l.rarete === 'epique')!, LEGENDAIRE = LUTTEURS.find((l) => l.rarete === 'legendaire')!;
const COACH = 'classique-tony', COACH2 = 'classique-pedro';
const rareteDeBase = (id: string): NiveauCarte => trouverLutteur(id).rarete;
const equipe = (coach: string | null, lutteurs: string[], xp: Record<string, number> = {}): EtatEquipeMonde => ({ coach, lutteurs, xp });

function joueur(cartes: string[] = []): Collection {
  const c = nouvelleCollection();
  c.coach = 'Testeur';
  c.tutorielFini = true;
  assert.equal(creerPersonnage(c, 'usa-explosif', 'usa'), null);
  for (const id of cartes) c.exemplaires[id] = Math.max(1, c.exemplaires[id] ?? 0);
  return c;
}

// ---------- 1. Plafond par rareté, même courbe que Mon lutteur ----------

test('plafond de niveau par rareté : 10 / 15 / 20 / 25 / 30', () => {
  assert.deepEqual(['commune', 'rare', 'epique', 'legendaire', 'champion'].map((r) => plafondNiveau(r as NiveauCarte)), [10, 15, 20, 25, 30]);
});

test('même courbe d’expérience que Mon lutteur', () => {
  assert.equal(niveauCarteMonde(0, 'champion'), 1);
  assert.equal(niveauCarteMonde(M.courbe.premier - 1, 'champion'), 1);
  assert.equal(niveauCarteMonde(M.courbe.premier, 'champion'), 2);
  for (const n of [2, 10, 15, 20, 25, 30]) assert.equal(niveauCarteMonde(experiencePourAtteindre(n), 'champion'), n);
  assert.deepEqual([10, 15, 20, 25, 30].map((n) => experiencePourAtteindre(n)), [1260, 2310, 3610, 5160, 6960]);
  const p = progressionCarte(experiencePourAtteindre(3) + 7, 'commune');
  assert.deepEqual({ niveau: p.niveau, fait: p.fait, aFaire: p.aFaire, max: p.max, plafond: p.plafond }, { niveau: 3, fait: 7, aFaire: M.courbe.premier + 2 * M.courbe.pas, max: false, plafond: 10 });
});

test('au plafond, le niveau ne monte plus, quelle que soit l’expérience', () => {
  assert.equal(niveauCarteMonde(999999, 'commune'), 10);
  assert.equal(niveauCarteMonde(999999, 'legendaire'), 25);
  const p = progressionCarte(999999, 'rare');
  assert.deepEqual([p.niveau, p.max, p.fait, p.aFaire], [15, true, 0, 0]);
});

// ---------- 3. Gain par niveau automatique ----------

test('gain par niveau : +1 Force par niveau, +1 % de Récupération tous les 10 niveaux, +1 Endurance tous les 20', () => {
  assert.deepEqual(gainsDuNiveau(1), { force: 0, recuperation: 0, endurance: 0 });
  assert.deepEqual(gainsDuNiveau(9), { force: 8, recuperation: 0, endurance: 0 });
  assert.deepEqual(gainsDuNiveau(10), { force: 9, recuperation: 0.01, endurance: 0 });
  assert.deepEqual(gainsDuNiveau(20), { force: 19, recuperation: 0.02, endurance: 1 });
  assert.deepEqual(gainsDuNiveau(25), { force: 24, recuperation: 0.02, endurance: 1 });
  assert.deepEqual(gainsDuNiveau(30), { force: 29, recuperation: 0.03, endurance: 1 });
  const d = avecNiveau(LEGENDAIRE, 25);
  assert.deepEqual([d.force, d.recuperation, d.enduranceMax], [LEGENDAIRE.force + 24, Math.round((LEGENDAIRE.recuperation + 0.02) * 100) / 100, LEGENDAIRE.enduranceMax + 1]);
  assert.deepEqual(d.actions, LEGENDAIRE.actions, 'le reste de la carte ne change pas');
});

// ---------- 4. La fusion dans le monde ----------

test('fusion dans le monde : elle relève le plafond et débloque ses actions, son bonus en % ne s’ajoute pas', () => {
  const g = gradeMaxDe(COMMUNE), fusionnee = avecGrade(COMMUNE, g), rarete = niveauCarte(COMMUNE, g);
  assert.notEqual(rarete, 'commune', 'la carte de test change de rareté par fusion');
  assert.ok(fusionnee.force > COMMUNE.force, 'hors du monde, la fusion ajoute son bonus');
  const monde = carteDuMonde(COMMUNE, g, {}, 0, 0);
  const base = COMMUNE.parNiveau?.[rarete] ?? COMMUNE;
  assert.deepEqual([monde.force, monde.recuperation, monde.enduranceMax], [base.force, base.recuperation, base.enduranceMax], 'dans le monde, niveau 1 : les chiffres de la carte, sans le bonus de fusion');
  assert.deepEqual(monde.actionsPossibles, fusionnee.actionsPossibles, 'les actions débloquées par la fusion sont gardées');
  assert.deepEqual(monde.couts, fusionnee.couts);
  assert.equal(monde.niveau, rarete);
  // Le plafond suit la rareté du moment.
  const xp = experiencePourAtteindre(30);
  assert.equal(carteDuMonde(COMMUNE, 1, {}, 0, xp).force, COMMUNE.force + plafondNiveau('commune') - 1);
  assert.equal(carteDuMonde(COMMUNE, g, {}, 0, xp).force, base.force + plafondNiveau(rarete) - 1);
});

test('hors du monde, rien ne change : la carte jouée garde son bonus de fusion et ignore le niveau', () => {
  const c = joueur([COMMUNE.id]);
  const avant = defJouee(c, COMMUNE.id);
  equipeMonde(c).xp[COMMUNE.id] = experiencePourAtteindre(10);
  assert.deepEqual(defJouee(c, COMMUNE.id), avant);
  assert.equal(defCarteMonde(c, COMMUNE.id).force, COMMUNE.force + 9);
});

// ---------- 8. Coachs et Lutteurs ----------

test('sont Coachs seulement les cartes des six personnes à la mention « Coach »', () => {
  const toutes = [...LUTTEURS, ...CARTES_NOEL, ...CARTES_CLASSIQUE, ...CARTES_BEACH];
  const coachs = new Set(toutes.filter((l) => estCarteCoach(l.id)).map((l) => l.nom));
  assert.deepEqual([...coachs].sort(), ['Aldric', 'Coach David', 'Eric', 'Micka', 'Pedro', 'Sensei Tony']);
  for (const l of toutes) assert.equal(estCarteCoach(l.id), l.origine.startsWith('Coach'), `${l.id} : la règle suit la mention écrite sur la carte`);
  for (const code of N.coachs) assert.ok(estCarteCoach(`createur-${code}`), `carte Créateur de ${code}`);
  assert.equal(estCarteCoach('darius'), false);
  assert.equal(estCarteCoach('createur-cocoach'), false);
  assert.equal(estCarteCoach(ID_PERSONNAGE), false);
});

// ---------- 12. Une personne, plusieurs skins ----------

test('une personne, plusieurs skins : un seul niveau par personne', () => {
  for (const id of ['createur-tony', 'classique-tony', 'beach-tony-commune', 'beach-tony-champion']) assert.equal(personneDe(id), 'tony');
  assert.equal(personneDe('noel-coachdavilutte'), 'coachdavilutte');
  assert.equal(personneDe('marque-nemea-darius'), 'darius');
  assert.equal(personneDe('darius'), 'darius');
  assert.equal(personneDe('grand-champion-manon'), 'manon');
  assert.equal(personneDe('usa-7'), 'usa-7', 'un lutteur des 120 est sa propre personne');
  for (const id of N.personnesAPart) assert.equal(personneDe(id), id, 'carte à plusieurs personnes : comptée à part');
});

test('chaque skin garde ses chiffres, le niveau est partagé', () => {
  const c = joueur(['beach-quentin-commune', 'beach-quentin-legendaire']);
  equipeMonde(c).xp.quentin = experiencePourAtteindre(25);
  assert.equal(ficheCarteMonde(c, 'beach-quentin-legendaire').niveau, 25);
  assert.equal(ficheCarteMonde(c, 'beach-quentin-commune').niveau, 10, 'le skin commun reste à son plafond');
  assert.equal(defCarteMonde(c, 'beach-quentin-commune').force, trouverLutteur('beach-quentin-commune').force + 9);
  assert.equal(defCarteMonde(c, 'beach-quentin-legendaire').force, trouverLutteur('beach-quentin-legendaire').force + 24);
});

test('pas deux cartes de la même personne dans l’équipe du monde', () => {
  const e = equipe(null, ['beach-quentin-commune']);
  assert.match(refusPlace(e, null, 'classique-quentin', 5, ID_PERSONNAGE)!, /une personne, une seule place/);
  assert.equal(refusPlace(e, 'beach-quentin-commune', 'classique-quentin', 5, ID_PERSONNAGE), null, 'changer de skin à la même place est permis');
  assert.match(refusPlace(equipe(COACH, []), null, 'beach-tony-rare', 5, ID_PERSONNAGE)!, /Coach/);
});

// ---------- 5. et 7. L'équipe du monde : Mon lutteur + 1 Coach + 5 Lutteurs ----------

test('équipe du monde : une place de Coach pour les cartes Coach, cinq places de Lutteurs pour les autres', () => {
  let e = equipeMondeNeuve();
  assert.match(refusPlace(e, 'coach', COMMUNE.id, 5, ID_PERSONNAGE)!, /réservée aux cartes Coach/);
  assert.match(refusPlace(e, null, COACH, 5, ID_PERSONNAGE)!, /il ne lutte pas/);
  assert.match(refusPlace(e, null, ID_PERSONNAGE, 5, ID_PERSONNAGE)!, /déjà sa place/);
  e = poserCarte(e, 'coach', COACH, 5, ID_PERSONNAGE).etat;
  assert.equal(e.coach, COACH);
  const cinq = LUTTEURS.slice(0, 5).map((l) => l.id);
  for (const id of cinq) e = poserCarte(e, null, id, 5, ID_PERSONNAGE).etat;
  assert.deepEqual(e.lutteurs, cinq);
  assert.equal(N.lutteurs, 5);
  assert.equal(poserCarte(e, null, LUTTEURS[5].id, 5, ID_PERSONNAGE).refus, 'Ton équipe est complète.');
  assert.match(poserCarte(e, null, cinq[0], 5, ID_PERSONNAGE).refus!, /déjà dans ton équipe/);
  e = poserCarte(e, cinq[1], LUTTEURS[5].id, 5, ID_PERSONNAGE).etat;
  assert.equal(e.lutteurs[1], LUTTEURS[5].id, 'la carte remplacée laisse sa place');
  e = poserCarte(e, 'coach', COACH2, 5, ID_PERSONNAGE).etat;
  assert.equal(e.coach, COACH2);
  e = retirerCarte(e, COACH2);
  assert.equal(e.coach, null, 'le coach retiré : Darius reprend la place');
  assert.equal(poserCarte(equipeMondeNeuve(), null, cinq[0], 0, ID_PERSONNAGE).refus, 'Ton équipe est complète.', 'les places fermées ne se remplissent pas');
});

test('le coach ne lutte pas ; Mon lutteur est en tête des lutteurs proposés', () => {
  const c = joueur([COACH, COMMUNE.id, RARE.id]);
  c.equipeMonde = equipe(COACH, [COMMUNE.id, RARE.id]);
  assert.deepEqual(lutteursDuMonde(c), [ID_PERSONNAGE, COMMUNE.id, RARE.id]);
  assert.equal(lutteurParDefaut(c), ID_PERSONNAGE);
  assert.equal(defCombattantMonde(c, COACH), undefined, 'le coach n’est pas un combattant du monde');
  assert.equal(defCombattantMonde(c, EPIQUE.id), undefined, 'une carte hors de l’équipe du monde combat comme ailleurs');
});

test('bonus du coach : +1 % de Force à l’équipe tous les 10 niveaux, 3 % au plus', () => {
  assert.deepEqual([1, 9, 10, 19, 20, 29, 30, 60].map((n) => bonusCoach(n)), [0, 0, 1, 1, 2, 2, 3, 3]);
  const c = joueur([COACH, COMMUNE.id]);
  c.equipeMonde = equipe(COACH, [COMMUNE.id], { tony: experiencePourAtteindre(20) });
  const rarete = trouverLutteur(COACH).rarete;
  assert.equal(ficheCoachMonde(c).niveau, Math.min(20, plafondNiveau(rarete)));
  assert.equal(bonusMonde(c).coach, bonusCoach(Math.min(20, plafondNiveau(rarete))));
  const sans = defCarteMonde(c, COMMUNE.id), avec = defCombattantMonde(c, COMMUNE.id)!;
  assert.equal(avec.force, Math.round(sans.force * (1 + bonusMonde(c).total / 100)));
  assert.equal(defCombattantMonde(c, COMMUNE.id, undefined, false)!.force, sans.force);
});

test('le coach compte pour le bonus d’équipe du monde', () => {
  const memeNation = LUTTEURS.filter((l) => l.nation === trouverLutteur(COACH).nation).slice(0, 1).map((l) => l.id);
  const c = joueur([COACH, ...memeNation]);
  c.equipeMonde = equipe(null, memeNation);
  const sans = bonusMonde(c).equipe;
  c.equipeMonde = equipe(COACH, memeNation);
  assert.ok(bonusMonde(c).equipe > sans, 'deux cartes de la même nation, coach compris : le premier palier');
  assert.equal(bonusMonde(c).equipe, REGLES.equipe.paliers[0].bonus);
});

// ---------- 9. Darius tient la place ----------

test('sans carte Coach, Darius tient la place et monte en niveau comme un Coach', () => {
  const c = joueur([COMMUNE.id]);
  c.equipeMonde = equipe(null, [COMMUNE.id]);
  let f = ficheCoachMonde(c);
  assert.deepEqual([f.darius, f.nom, f.niveau, f.bonus, f.illustration], [true, 'Darius', 1, 0, 'darius']);
  for (let k = 0; k < 126; k++) finCombatEquipeMonde(c, reperesLutteur(c), true, COMMUNE.id); // 126 × 10 = 1 260 : niveau 10
  f = ficheCoachMonde(c);
  assert.equal(f.niveau, 10);
  assert.equal(f.bonus, 1);
  assert.equal(c.equipeMonde!.xp[N.darius.id], 1260);
  assert.equal(c.exemplaires.darius ?? 0, 0, 'aucune carte n’est donnée : Darius tient seulement la place');
  const p = progressionCoach(equipe(null, [], { [N.darius.id]: 999999 }), null);
  assert.deepEqual([p.niveau, p.max], [N.darius.plafond, true]);
});

// ---------- 2. Le partage de l'expérience ----------

test('partage : la carte qui lutte 100 %, les autres lutteurs de l’équipe et le coach 50 %, le Club rien', () => {
  const e = equipe(COACH, [COMMUNE.id, RARE.id]);
  const v = partagerExperience(e, true, COMMUNE.id, rareteDeBase);
  assert.deepEqual(v.gains.map((g) => [g.id, g.role, g.gain]), [[COMMUNE.id, 'lutte', 20], [RARE.id, 'equipe', 10], [COACH, 'coach', 10]]);
  assert.deepEqual(v.etat.xp, { [COMMUNE.id]: 20, [RARE.id]: 10, tony: 10 });
  assert.equal(v.monLutteur, 10, 'Mon lutteur, au bord du tapis : la moitié');
  const d = partagerExperience(e, false, RARE.id, rareteDeBase);
  assert.deepEqual(d.gains.map((g) => g.gain), [4, 8, 4]);
  assert.equal(d.monLutteur, 4);
  assert.equal(v.etat.xp[EPIQUE.id], undefined, 'une carte restée au Club ne gagne rien');
  assert.deepEqual(e.xp, {}, 'l’état de départ n’est pas modifié');
});

test('l’avis de recherche est un combat du monde comme les autres : niveaux du monde et même expérience', () => {
  assert.deepEqual([...N.combats], ['malik', 'gardien', 'rivalMonde', 'coureur', 'toto', 'ileLutteurs', 'avis', 'tour']);
  for (const combat of N.combats) assert.ok(estCombatDuMonde(combat), combat);
  for (const autre of ['carriere', 'classe', 'amis', 'tournoi', 'defiJour', '', null, undefined]) assert.equal(estCombatDuMonde(autre), false, String(autre));
  // Pas de chiffre à lui : l'avis de recherche donne l'expérience de tout combat du monde (REGLES.monLutteur.experience).
  assert.equal('experience' in REGLES.avisRecherche, false);
  const v = partagerExperience(equipe(COACH, [COMMUNE.id, RARE.id]), true, COMMUNE.id, rareteDeBase);
  assert.deepEqual([v.gains.map((g) => g.gain), v.monLutteur], [[M.experience.victoire, M.experience.victoire / 2, M.experience.victoire / 2], M.experience.victoire / 2]);
  // Le lutteur de l'avis de recherche affronte la carte du monde du joueur : ses chiffres suivent son niveau.
  const c = nouvelleCollection();
  c.exemplaires[COMMUNE.id] = 1;
  c.equipeMonde = { coach: null, lutteurs: [COMMUNE.id], xp: {} };
  const niveau1 = defCombattantMonde(c, COMMUNE.id, undefined, false)!;
  c.equipeMonde = { coach: null, lutteurs: [COMMUNE.id], xp: { [personneDe(COMMUNE.id)]: experiencePourAtteindre(10) } };
  const niveau10 = defCombattantMonde(c, COMMUNE.id, undefined, false)!;
  assert.ok(niveau10.force > niveau1.force, 'une carte de niveau 10 est plus forte qu’au niveau 1');
});

test('partage : quand Mon lutteur lutte, il reçoit tout et l’équipe la moitié', () => {
  const r = partagerExperience(equipe(null, [COMMUNE.id]), true, null, rareteDeBase);
  assert.equal(r.monLutteur, 20);
  assert.deepEqual(r.gains.map((g) => [g.role, g.gain, g.darius ?? false]), [['equipe', 10, false], ['coach', 10, true]]);
  assert.equal(partagerExperience(equipe(null, []), false, null, rareteDeBase).monLutteur, 8);
});

test('partage : une carte qui lutte sans être dans l’équipe du monde ne gagne rien', () => {
  const r = partagerExperience(equipe(null, [COMMUNE.id]), true, EPIQUE.id, rareteDeBase);
  assert.equal(r.etat.xp[EPIQUE.id], undefined);
  assert.equal(r.gains.find((g) => g.id === COMMUNE.id)!.gain, 10);
});

test('au plafond, l’expérience en trop n’est pas gardée', () => {
  const haut = experienceAuPlafond('commune');
  const r = partagerExperience(equipe(null, [COMMUNE.id], { [COMMUNE.id]: haut - 5 }), true, COMMUNE.id, rareteDeBase);
  const g = r.gains.find((x) => x.id === COMMUNE.id)!;
  assert.deepEqual([g.gain, g.apres, g.max], [5, 10, true]);
  assert.equal(r.etat.xp[COMMUNE.id], haut);
  const encore = partagerExperience(r.etat, true, COMMUNE.id, rareteDeBase);
  assert.equal(encore.gains.find((x) => x.id === COMMUNE.id)!.gain, 0);
  assert.equal(encore.etat.xp[COMMUNE.id], haut);
  // Une personne montée avec un skin plus rare ne perd rien en luttant avec un skin commun.
  const skin = partagerExperience(equipe(null, ['beach-quentin-commune'], { quentin: 5000 }), true, 'beach-quentin-commune', rareteDeBase);
  assert.equal(skin.etat.xp.quentin, 5000);
});

test('fin d’un combat du monde : l’équipe et Mon lutteur reçoivent leur part, le gain est gardé pour l’écran', () => {
  const c = joueur([COACH, COMMUNE.id, RARE.id, EPIQUE.id]);
  c.equipeMonde = equipe(COACH, [COMMUNE.id, RARE.id]);
  const g = finCombatEquipeMonde(c, reperesLutteur(c), true, COMMUNE.id);
  assert.equal(ficheMonLutteur(c).fait, 10, 'Mon lutteur a regardé : la moitié');
  assert.equal(g.monLutteur!.combat, 10);
  assert.match(texteGain(g.monLutteur), /\+10 d’expérience \(au bord du tapis\)/);
  assert.equal(ficheCarteMonde(c, COMMUNE.id).fait, 20);
  assert.equal(ficheCarteMonde(c, RARE.id).fait, 10);
  assert.equal(ficheCarteMonde(c, EPIQUE.id).fait, 0);
  assert.match(texteGainEquipe(g), new RegExp(`${COMMUNE.nom} \\+20`));
  assert.equal(prendreDernierGainEquipe(), g);
  assert.equal(prendreDernierGainEquipe(), null, 'le gain n’est montré qu’une fois');
  finCombatEquipeMonde(c, reperesLutteur(c), false, ID_PERSONNAGE);
  assert.equal(ficheMonLutteur(c).fait, 18, 'il lutte lui-même : toute l’expérience de la défaite');
  assert.equal(ficheCarteMonde(c, COMMUNE.id).fait, 24);
});

// ---------- 10. et 11. Monde seulement, rangement doux ----------

test('rangement doux : l’équipe du monde est faite depuis « Mon équipe », qui ne change pas', () => {
  const c = joueur([COACH, COACH2, COMMUNE.id, RARE.id, 'beach-quentin-commune', 'classique-quentin']);
  c.equipe = { lutteurs: [COMMUNE.id, COACH, 'beach-quentin-commune'], coach: ID_PERSONNAGE };
  const avant = JSON.stringify(c.equipe), club = JSON.stringify(c.club), bonus = monBonusEquipe(c).total;
  const e = equipeMonde(c);
  assert.equal(e.coach, COACH, 'la carte Coach de l’ancienne équipe prend la place de Coach');
  assert.deepEqual(e.lutteurs, [COMMUNE.id, 'beach-quentin-commune']);
  assert.equal(JSON.stringify(c.equipe), avant, '« Mon équipe » n’est pas touchée');
  assert.equal(JSON.stringify(c.club), club);
  assert.equal(monBonusEquipe(c).total, bonus);
  assert.deepEqual([coachDe(c), equipeDe(c).length], [ID_PERSONNAGE, 3]);
  const lignes = rangementAAnnoncer(c)!;
  assert.ok(lignes.some((l) => /Ton lutteur a sa place à lui/.test(l)));
  assert.ok(lignes.some((l) => /Sensei Tony est ton Coach/.test(l)));
  rangementVu(c);
  assert.equal(rangementAAnnoncer(c), null, 'expliqué une seule fois');
  assert.equal(equipeMonde(c), c.equipeMonde, 'et rangé une seule fois');
});

test('rangement doux : un coach Lutteur passe en tête des Lutteurs, les doublons et le trop-plein restent dans la Collection', () => {
  const cinq = LUTTEURS.filter((l) => l.id !== EPIQUE.id).slice(0, 5).map((l) => l.id);
  const e = rangerEquipe({ coach: EPIQUE.id, lutteurs: [...cinq, COACH, COACH2] }, 5, ID_PERSONNAGE);
  assert.equal(e.coach, COACH);
  assert.deepEqual(e.lutteurs, [EPIQUE.id, ...cinq.slice(0, 4)]);
  assert.deepEqual(e.rangement!.filter((m) => m.vers === 'reste').map((m) => [m.id, m.raison]), [[cinq[4], 'place'], [COACH2, 'coach']]);
  const t = texteRangement(e).join(' ');
  assert.match(t, /une seule place de Coach/);
  assert.match(t, /plus de place de Lutteur/);
  const sansCoach = rangerEquipe({ coach: null, lutteurs: ['beach-quentin-rare', 'classique-quentin'] }, 3, ID_PERSONNAGE);
  assert.deepEqual([sansCoach.coach, sansCoach.lutteurs], [null, ['beach-quentin-rare']]);
  assert.ok(texteRangement(sansCoach).includes(N.textes.darius));
  assert.match(texteRangement(sansCoach).join(' '), /déjà dans l’équipe avec une autre carte/);
});

test('changer l’équipe du monde ne touche ni « Mon équipe » ni le Club', () => {
  const c = joueur([COACH, COMMUNE.id, RARE.id, EPIQUE.id]);
  c.equipe = { lutteurs: [COMMUNE.id], coach: ID_PERSONNAGE };
  equipeMonde(c);
  const avant = JSON.stringify([c.equipe, c.club, c.equipes ?? null]);
  assert.ok(reserveMonde(c, 'coach').includes(COACH));
  assert.ok(!reserveMonde(c, null).includes(COACH), 'une carte Coach n’est pas proposée comme Lutteur');
  assert.ok(!reserveMonde(c, null).includes(ID_PERSONNAGE));
  assert.equal(poserEquipeMonde(c, 'coach', COACH), null);
  assert.equal(poserEquipeMonde(c, null, RARE.id), null);
  assert.equal(poserEquipeMonde(c, COMMUNE.id, EPIQUE.id), null);
  assert.deepEqual(contenuEquipeMonde(c), { coach: COACH, lutteurs: [EPIQUE.id, RARE.id], vides: 1 });
  const pasAMoi = LUTTEURS.find((l) => !(c.exemplaires[l.id] > 0))!.id;
  assert.equal(poserEquipeMonde(c, null, pasAMoi), 'Tu ne possèdes pas cette carte.');
  retirerEquipeMonde(c, RARE.id);
  assert.deepEqual(contenuEquipeMonde(c).lutteurs, [EPIQUE.id]);
  assert.equal(JSON.stringify([c.equipe, c.club, c.equipes ?? null]), avant);
});

// ---------- Sauvegarde ----------

test('sauvegarde : l’équipe du monde est relue avec des valeurs sûres', () => {
  const e = lireEquipeMonde({ coach: COMMUNE.id, lutteurs: [COACH, COMMUNE.id, COMMUNE.id, 'inconnue', 42, 'beach-quentin-rare', 'classique-quentin'], xp: { tony: 50.7, x: -3, y: 'a', z: 1e12, __proto__: 5 }, vu: 'oui' }, (id) => id !== 'inconnue');
  assert.equal(e.coach, null, 'un Lutteur à la place du Coach est écarté');
  assert.deepEqual(e.lutteurs, [COMMUNE.id, 'beach-quentin-rare'], 'ni Coach, ni carte inconnue, ni doublon de carte ou de personne');
  assert.deepEqual(e.xp, { tony: 50, z: experiencePourAtteindre(30) });
  assert.equal(e.vu, false);
  assert.deepEqual(lireEquipeMonde(null, () => true), { coach: null, lutteurs: [], xp: {}, vu: false });
});

test('sauvegarde : l’équipe du monde survit à un aller-retour, et ce qu’elle ne connaît pas est gardé', () => {
  const c = joueur([COACH, COMMUNE.id]);
  c.equipeMonde = { ...equipe(COACH, [COMMUNE.id], { tony: 120, [COMMUNE.id]: 300 }), vu: true };
  const brut = JSON.parse(JSON.stringify(c));
  brut.equipeMonde.formation = { nom: 'plus tard', places: [1, 2] }; // ajouté par une version plus récente
  brut.equipeMonde.xp.nouveau = 77;
  const relu = depuisSauvegarde(brut);
  assert.deepEqual([relu.equipeMonde!.coach, relu.equipeMonde!.lutteurs, relu.equipeMonde!.vu], [COACH, [COMMUNE.id], true]);
  assert.deepEqual(relu.equipeMonde!.xp, { tony: 120, [COMMUNE.id]: 300, nouveau: 77 }, 'le niveau d’une personne inconnue de cette version est gardé');
  const reecrit = JSON.parse(JSON.stringify(depuisSauvegarde(JSON.parse(JSON.stringify(relu)))));
  assert.deepEqual(reecrit.equipeMonde.formation, { nom: 'plus tard', places: [1, 2] });
  assert.equal(depuisSauvegarde(JSON.parse(JSON.stringify(nouvelleCollection()))).equipeMonde, undefined, 'une vieille sauvegarde : l’équipe du monde sera rangée au premier passage');
});

// ---------- 6. Mon lutteur reste le plus fort ----------

test('les chiffres de Mon lutteur sont ceux qui ont été mesurés face à une Légendaire au plafond', () => {
  // « Plus fort qu'une Légendaire au plafond » se mesure par simulation (npx tsx scripts/simuler-cartes-niveaux.ts,
  // résultats dans docs/monde-ouvert/decisions-suite.md). Ce test rappelle de relancer la mesure avant de changer un chiffre.
  assert.deepEqual(M.plafonds, { force: 230, recuperation: 0.58, endurance: 60 });
  assert.deepEqual(M.pas, { force: { points: 1, gain: 5 }, recuperation: { points: 2, gain: 0.01 }, endurance: { points: 4, gain: 1 } });
  assert.deepEqual(N.gains, { forceParNiveau: 1, recuperation: { tousLes: 10, gain: 0.01 }, endurance: { tousLes: 20, gain: 1 } });
  assert.equal(M.niveauMax, plafondNiveau('champion'));
});
