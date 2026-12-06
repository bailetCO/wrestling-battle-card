// Clans, étape C1 (29/11/2026) : règles du serveur (functions/src/clans-regles.ts).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  JOUR, MAX_MEMBRES, ajouterMembre, cleNom, codeValide, contientGrosMot, nouveauClan, nouveauCode, peutExclure, peutGerer,
  promouvoir, retirerMembre, roleAffiche, verifierNom, verifierProfil, type Clan,
} from '../functions/src/clans-regles';

const T0 = Date.UTC(2026, 10, 30, 12);
const profil = (n: string) => ({ pseudo: n, idCoach: `id-${n}`, perso: { s: 'usa-explosif' } });

function clanDe(n: number): Clan {
  const c = nouveauClan('u0', 'Les Lutteurs', profil('Coach0'), T0);
  for (let i = 1; i < n; i++) assert.equal(ajouterMembre(c, `u${i}`, profil(`Joueur${i}`), T0 + i * 1000), null);
  return c;
}

test('nom de clan : 3 à 20 caractères, lettres et chiffres, pas de gros mots ; clé sans accents ni espaces', () => {
  assert.equal(verifierNom('Les Lutteurs'), null);
  assert.equal(verifierNom("L'Équipe-Été 2"), null);
  assert.match(verifierNom('ab')!, /3 à 20/);
  assert.match(verifierNom('x'.repeat(21))!, /3 à 20/);
  assert.match(verifierNom('<script>')!, /Lettres/);
  assert.match(verifierNom('--- ')!, /Lettres|3 à 20/);
  assert.equal(verifierNom('Les Putains'), 'Ce nom n\'est pas permis.');
  assert.equal(verifierNom('MeRdE'), 'Ce nom n\'est pas permis.');
  assert.equal(verifierNom(42), 'Choisis un nom de pôle.');
  assert.equal(cleNom('  Les  Écureuils '), 'lesecureuils');
  assert.equal(cleNom('LES-ECUREUILS'), 'lesecureuils'); // même clé : même nom pour le serveur
  assert.ok(contientGrosMot('quel connard'));
  assert.ok(!contientGrosMot('Bonne chance à tous'));
});

test('code du lien d\'invitation : 6 caractères sans O, 0, I ni 1', () => {
  let g = 1;
  const h = () => ((g = (g * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 50; i++) assert.ok(codeValide(nouveauCode(h)));
  assert.ok(!codeValide('ABCDE0'));
  assert.ok(!codeValide('abcdef'));
});

test('profil : pseudo, identifiant, fiche du lutteur obligatoire et bornée', () => {
  assert.deepEqual(verifierProfil(profil('Corentin')), profil('Corentin'));
  assert.match(verifierProfil({ ...profil('Corentin'), perso: null }) as string, /créé ton lutteur/);
  assert.equal(verifierProfil({ ...profil('Co'), pseudo: 'Co' }), 'Pseudo invalide.');
  assert.match(verifierProfil({ ...profil('Corentin'), perso: { x: 'y'.repeat(2000) } }) as string, /trop grande/);
});

test('rôles : Coach, Coach adjoint, Élève après un jour, Stagiaire avant', () => {
  const c = clanDe(3);
  assert.equal(roleAffiche(c.membres.u0, T0), 'Coach');
  assert.equal(roleAffiche(c.membres.u1, T0 + 2000), 'Stagiaire');
  assert.equal(roleAffiche(c.membres.u1, T0 + 1000 + JOUR), 'Élève');
  assert.equal(promouvoir(c, 'u1', 'u2', true), 'Seul le Coach peut nommer des Coachs adjoints.');
  assert.equal(promouvoir(c, 'u0', 'u1', true), null);
  assert.equal(roleAffiche(c.membres.u1, T0), 'Coach adjoint');
  assert.ok(peutGerer(c, 'u0') && peutGerer(c, 'u1') && !peutGerer(c, 'u2'));
  assert.equal(promouvoir(c, 'u0', 'u0', true), 'Choisis un membre du pôle.');
  assert.equal(promouvoir(c, 'u0', 'u1', false), null);
  assert.equal(c.membres.u1.role, 'membre');
});

test('30 membres au plus, une seule fois chacun', () => {
  const c = clanDe(MAX_MEMBRES);
  assert.match(ajouterMembre(c, 'nouveau', profil('Nouveau'), T0)!, /complet/);
  assert.equal(ajouterMembre(clanDe(2), 'u1', profil('Joueur1'), T0), 'Tu fais déjà partie de ce pôle.');
});

test('exclure : le Coach exclut tout le monde, un adjoint seulement les simples membres', () => {
  const c = clanDe(4);
  promouvoir(c, 'u0', 'u1', true);
  assert.equal(peutExclure(c, 'u1', 'u2'), null);
  assert.match(peutExclure(c, 'u1', 'u0')!, /pas le droit/);
  assert.match(peutExclure(c, 'u2', 'u3')!, /pas le droit/);
  assert.equal(peutExclure(c, 'u0', 'u1'), null);
  assert.match(peutExclure(c, 'u0', 'u0')!, /Quitter le pôle/);
  assert.match(peutExclure(c, 'u0', 'inconnu')!, /ne fait pas partie/);
});

test('le Coach part : le rôle passe au plus ancien adjoint, sinon au plus ancien membre ; clan vide dissous', () => {
  const a = clanDe(4);
  promouvoir(a, 'u0', 'u3', true);
  promouvoir(a, 'u0', 'u2', true);
  assert.equal(retirerMembre(a, 'u0'), true);
  assert.equal(a.membres.u2.role, 'coach'); // u2 est un adjoint plus ancien que u3
  const b = clanDe(3);
  assert.equal(retirerMembre(b, 'u0'), true);
  assert.equal(b.membres.u1.role, 'coach'); // aucun adjoint : le plus ancien membre
  const seul = clanDe(1);
  assert.equal(retirerMembre(seul, 'u0'), false);
});

test('chat : messages de 300 caractères, sans gros mots, liens, réseaux sociaux ni numéros', async () => {
  const { verifierMessage, verifierTransfert, contientNumero, peutSupprimer, TAILLE_MESSAGE } = await import('../functions/src/clans-regles');
  assert.deepEqual(verifierMessage('  Salut   le clan !  '), { texte: 'Salut le clan !' });
  assert.equal(verifierMessage('   '), 'Écris un message.');
  assert.match(verifierMessage('x'.repeat(TAILLE_MESSAGE + 1)) as string, /300/);
  assert.match(verifierMessage('quel connard') as string, /interdit/);
  for (const lien of ['va sur https://site.fr', 'www.exemple.com', 'mon-site.com', 'monsite point fr', 'ajoute moi sur snap', 'discord : abc', 'mon insta @lutteur_12']) {
    assert.match(verifierMessage(lien) as string, /liens/, lien);
  }
  for (const num of ['appelle 06 12 34 56 78', '+33612345678', '06.12.34.56.78']) assert.match(verifierMessage(num) as string, /numéros/, num);
  assert.ok(!contientNumero('On a gagné 3 combats sur 5, score 12 à 4'));
  assert.deepEqual(verifierMessage('On a gagné 3 combats sur 5 !'), { texte: 'On a gagné 3 combats sur 5 !' });
  assert.deepEqual(verifierTransfert('georgie-3', 'abcd'), { carte: 'georgie-3', code: 'abcd' });
  assert.equal(verifierTransfert('<b>', 'abcd'), 'Carte invalide.');
  assert.equal(verifierTransfert('usa', 'AB1'), 'Code de salle invalide.');
  const c = clanDe(3);
  promouvoir(c, 'u0', 'u1', true);
  assert.ok(peutSupprimer(c, 'u2', { uid: 'u2' })); // son propre message
  assert.ok(peutSupprimer(c, 'u1', { uid: 'u2' })); // un adjoint
  assert.ok(!peutSupprimer(c, 'u2', { uid: 'u1' }));
});

test('guerre de clan : semaine du lundi au dimanche, heure de Paris', async () => {
  const { semaineDe, bornesSemaine, semaineValide } = await import('../functions/src/clans-regles');
  // Lundi 30/11/2026 à 0 h 30 à Paris = dimanche 29/11 23 h 30 UTC : déjà la nouvelle semaine.
  assert.equal(semaineDe(Date.UTC(2026, 10, 29, 23, 30)), '2026-S49');
  assert.equal(semaineDe(Date.UTC(2026, 10, 29, 22, 30)), '2026-S48'); // dimanche 23 h 30 à Paris
  assert.equal(semaineDe(Date.UTC(2026, 11, 6, 12)), '2026-S49');
  assert.equal(semaineDe(Date.UTC(2027, 0, 1, 12)), '2026-S53'); // vendredi 1er janvier 2027 : dernière semaine de 2026
  assert.equal(semaineDe(Date.UTC(2027, 0, 4, 12)), '2027-S01');
  assert.deepEqual(bornesSemaine(Date.UTC(2026, 11, 3, 12)), { lundi: '2026-11-30', dimanche: '2026-12-06' });
  assert.ok(semaineValide('2026-S49') && !semaineValide('2026-49'));
});

test('Interclub : 10 lutteurs au plus, puis volontaires choisis par le Coach ; un lutteur retiré libère la place', async () => {
  const { proposerLutteur, retirerDeLInterclub, peutRetirerLutteur, choisirVolontaire, interclubDe, MAX_INTERCLUB } = await import('../functions/src/clans-regles');
  const c = clanDe(13);
  for (let i = 0; i < MAX_INTERCLUB; i++) assert.equal(proposerLutteur(c, `u${i}`), 'interclub');
  assert.equal(proposerLutteur(c, 'u10'), 'volontaire');
  assert.equal(proposerLutteur(c, 'u11'), 'volontaire');
  assert.match(proposerLutteur(c, 'u0'), /déjà/);
  assert.match(proposerLutteur(c, 'inconnu'), /partie/);
  assert.match(choisirVolontaire(c, 'u0', 'u11')!, /complète/);
  assert.match(choisirVolontaire(c, 'u5', 'u11')!, /Coach/);
  assert.match(peutRetirerLutteur(c, 'u5', 'u3')!, /Coach/);
  assert.equal(peutRetirerLutteur(c, 'u3', 'u3'), null);
  retirerDeLInterclub(c, 'u3');
  assert.ok(interclubDe(c).includes('u10')); // le plus ancien volontaire prend la place
  assert.deepEqual(c.volontaires, ['u11']);
  retirerMembre(c, 'u4'); // un membre qui quitte le clan sort de l'Interclub, sans remplaçant automatique
  assert.ok(!c.interclub!.includes('u4') && !c.interclub!.includes('u11'));
  assert.equal(interclubDe(c).length, MAX_INTERCLUB - 1);
  assert.equal(choisirVolontaire(c, 'u0', 'u11'), null); // le Coach choisit le remplaçant
  assert.equal(interclubDe(c).length, MAX_INTERCLUB);
  const sansPerso = clanDe(2);
  sansPerso.membres.u1.perso = null;
  assert.match(proposerLutteur(sansPerso, 'u1'), /créé/);
});

test('guerre : points = duels gagnés (+2 si 3 duels gagnés ou plus), résultat vérifié', async () => {
  const { pointsGuerre, verifierResultat, proposerLutteur, semaineInterclub } = await import('../functions/src/clans-regles');
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(pointsGuerre), [0, 1, 2, 5, 6, 7]);
  const c = clanDe(6);
  semaineInterclub(c, '2026-S49');
  for (let i = 0; i < 6; i++) proposerLutteur(c, `u${i}`);
  const ok = { semaine: '2026-S49', gagnes: 3, adversaire: 'Sélection Japon', lutteurs: ['u0', 'u1', 'u2', 'u3', 'u4'] };
  assert.deepEqual(verifierResultat(ok, c, '2026-S49'), { ...ok, points: 5 });
  assert.match(verifierResultat(ok, c, '2026-S50') as string, /terminée/);
  assert.match(verifierResultat({ ...ok, gagnes: 6 }, c, '2026-S49') as string, /invalide/);
  assert.match(verifierResultat({ ...ok, lutteurs: ['u0', 'u0', 'u2', 'u3', 'u4'] }, c, '2026-S49') as string, /5 lutteurs/);
  assert.match(verifierResultat({ ...ok, lutteurs: ['u0', 'u1', 'u2', 'u3', 'x'] }, c, '2026-S49') as string, /5 lutteurs/);
});

test('fin de semaine : classement des clans et récompenses (50 pièces + rare, épique au top 10, une de plus au 1er)', async () => {
  const { classerGuerre, recompenseGuerre } = await import('../functions/src/clans-regles');
  type G = import('../functions/src/clans-regles').GuerreClan;
  const p = (n: number, quand = 1) => ({ pseudo: 'x', points: n, gagnes: n, quand });
  const lignes: G[] = [
    { semaine: 's', clan: 'A', nom: 'A', points: 12, participants: { a: p(7), b: p(5) } },
    { semaine: 's', clan: 'B', nom: 'B', points: 12, participants: { c: p(7), d: p(5), e: p(0) } },
    { semaine: 's', clan: 'C', nom: 'C', points: 14, participants: { f: p(7), g: p(7) } },
    { semaine: 's', clan: 'D', nom: 'D', points: 0, participants: {} },
  ];
  assert.deepEqual(classerGuerre(lignes), [{ clan: 'C', place: 1 }, { clan: 'A', place: 2 }, { clan: 'B', place: 3 }]);
  assert.deepEqual(recompenseGuerre(1), { pieces: 50, rares: 1, epiques: 2 });
  assert.deepEqual(recompenseGuerre(10), { pieces: 50, rares: 1, epiques: 1 });
  assert.deepEqual(recompenseGuerre(11), { pieces: 50, rares: 1, epiques: 0 });
});

test('guerre : seuls les membres de l\'Interclub la jouent, 10 guerres au plus par clan et par semaine', async () => {
  const { proposerLutteur, peutJouerGuerre, MAX_INTERCLUB } = await import('../functions/src/clans-regles');
  const c = clanDe(12);
  for (let i = 0; i < 12; i++) proposerLutteur(c, `u${i}`); // u10 et u11 : volontaires
  assert.equal(peutJouerGuerre(c, 'u0'), null);
  assert.match(peutJouerGuerre(c, 'u10')!, /équipe du Championnat/);
  assert.match(peutJouerGuerre(c, 'u0', { u0: {} })!, /déjà joué/);
  const dix = Object.fromEntries(Array.from({ length: MAX_INTERCLUB }, (_, i) => [`x${i}`, {}]));
  assert.match(peutJouerGuerre(c, 'u1', dix)!, /10 rencontres/);
});

test('semaine de guerre : préparation lundi-mardi, combats mercredi-dimanche midi, puis résultats ; Interclub remis à zéro', async () => {
  const { phaseGuerre, semaineInterclub, interclubDe, inscriptionsOuvertes, proposerLutteur, peutJouerGuerre } = await import('../functions/src/clans-regles');
  const paris = (j: number, h: number, mn = 0) => Date.UTC(2026, 10, 30 + j, h - 1, mn); // hiver : Paris = UTC + 1 ; j = 0 : lundi 30/11
  assert.equal(phaseGuerre(paris(0, 0, 1)), 'preparation');
  assert.equal(phaseGuerre(paris(1, 23, 59)), 'preparation'); // mardi 23 h 59
  assert.equal(phaseGuerre(paris(2, 0, 1)), 'combats'); // mercredi 0 h 01
  assert.equal(phaseGuerre(paris(6, 11, 59)), 'combats'); // dimanche 11 h 59
  assert.equal(phaseGuerre(paris(6, 12, 0)), 'resultats');
  assert.equal(inscriptionsOuvertes(paris(1, 20)), null);
  assert.match(inscriptionsOuvertes(paris(3, 20))!, /fermées/);
  const c = clanDe(6);
  semaineInterclub(c, '2026-S49');
  for (let i = 0; i < 6; i++) proposerLutteur(c, `u${i}`);
  assert.equal(interclubDe(c, '2026-S49').length, 6);
  assert.equal(interclubDe(c, '2026-S50').length, 0); // semaine suivante : plus personne d'inscrit
  assert.match(peutJouerGuerre(c, 'u0', {}, '2026-S49', 'preparation')!, /mercredi/);
  assert.equal(peutJouerGuerre(c, 'u0', {}, '2026-S49', 'combats'), null);
  assert.match(peutJouerGuerre(c, 'u0', {}, '2026-S49', 'resultats')!, /finis/);
  assert.match(peutJouerGuerre(c, 'u0', {}, '2026-S50', 'combats')!, /équipe du Championnat/);
  semaineInterclub(c, '2026-S50');
  assert.deepEqual([c.interclub, c.volontaires], [[], []]);
});

test('classement du mois : une semaine compte dans le mois de son dimanche ; récompenses du top 10', async () => {
  const { moisGuerre, dernierDimancheDuMois, recompenseMois, ajouterAuMois, classerGuerre } = await import('../functions/src/clans-regles');
  assert.equal(moisGuerre(Date.UTC(2026, 10, 30, 12)), '2026-12'); // semaine du 30/11 au 6/12 : décembre
  assert.equal(moisGuerre(Date.UTC(2026, 10, 29, 10)), '2026-11'); // dimanche 29/11 : novembre
  assert.ok(dernierDimancheDuMois(Date.UTC(2026, 11, 27, 11, 5))); // dimanche 27/12 : la semaine suivante finit le 3/1
  assert.ok(!dernierDimancheDuMois(Date.UTC(2026, 11, 20, 11, 5)));
  assert.deepEqual(recompenseMois(1), { champions: 2, legendaires: 0, epiques: 3, pieces: 400 });
  assert.deepEqual(recompenseMois(2), { champions: 1, legendaires: 0, epiques: 2, pieces: 300 });
  assert.deepEqual(recompenseMois(3), { champions: 0, legendaires: 1, epiques: 2, pieces: 200 });
  assert.deepEqual(recompenseMois(10), { champions: 0, legendaires: 0, epiques: 1, pieces: 150 });
  assert.equal(recompenseMois(11), null);
  let m = ajouterAuMois(null, '2026-12', 'A', 'Les A', 'u1', 'Alice', 5, 1);
  m = ajouterAuMois(m, '2026-12', 'A', 'Les A', 'u1', 'Alice', 7, 2);
  m = ajouterAuMois(m, '2026-12', 'A', 'Les A', 'u2', 'Bob', 0, 3);
  assert.equal(m.points, 12);
  assert.deepEqual(m.participants.u1, { pseudo: 'Alice', points: 12, guerres: 2, quand: 1 });
  assert.equal(m.participants.u2.guerres, 1); // 0 point, mais il a joué : il est récompensé
  assert.deepEqual(classerGuerre([m, { ...m, clan: 'B', points: 13 }]).map((x) => x.clan), ['B', 'A']);
});

test('onglet Infos du clan : reprend les vrais chiffres des règles', async () => {
  const { corpsInfosClan } = await import('../src/page/ecrans/clan-infos');
  const t = corpsInfosClan();
  for (const morceau of ['30 membres', '15 ans', 'mardi', 'dimanche midi', 'équipe des créateurs', '2 cartes Champion du Monde', '1 carte légendaire', '50 pièces']) assert.ok(t.includes(morceau), morceau);
});

test('équipe des créateurs : Cocoach + 4 créateurs, le même choix toute la semaine', async () => {
  const { equipeCreateurs, COCOACH } = await import('../functions/src/clans-regles');
  const cr = (code: string) => ({ code, nom: code, nation: 'europe', image: '' });
  const quatre = ['TENGIZ', 'RESUL', 'CHRISTOPHE', 'QUENTIN'].map(cr);
  const e = equipeCreateurs(quatre, '2026-S52')!;
  assert.equal(e.length, 5);
  assert.equal(e[0].code, COCOACH.code);
  assert.deepEqual(e.slice(1).map((x) => x.code).sort(), ['CHRISTOPHE', 'QUENTIN', 'RESUL', 'TENGIZ']);
  const six = [...quatre, cr('ALPHA'), cr('BETA')];
  assert.deepEqual(equipeCreateurs(six, '2026-S52'), equipeCreateurs([...six].reverse(), '2026-S52')); // ordre de lecture sans effet
  assert.equal(equipeCreateurs(quatre.slice(0, 3), '2026-S52'), null); // pas assez de créateurs
});

test('audit S4 : au plus 30 actions de clan par minute, 10 demandes d\'entrée par heure', async () => {
  const { limiter, ACTIONS_PAR_MINUTE, DEMANDES_PAR_HEURE } = await import('../functions/src/clans-regles');
  let l: ReturnType<typeof limiter> | undefined;
  for (let i = 0; i < ACTIONS_PAR_MINUTE; i++) { l = limiter(l as never, 'profil', T0 + i); assert.equal(typeof l, 'object'); }
  assert.match(limiter(l as never, 'profil', T0 + 100) as string, /attends une minute/);
  assert.equal(typeof limiter(l as never, 'profil', T0 + 60_000), 'object'); // nouvelle minute
  let d: ReturnType<typeof limiter> | undefined;
  for (let i = 0; i < DEMANDES_PAR_HEURE; i++) d = limiter(d as never, 'demander', T0 + i * 61_000);
  assert.match(limiter(d as never, 'demander', T0 + 11 * 61_000) as string, /demandes cette heure-ci/);
  assert.equal(typeof limiter(d as never, 'demander', T0 + 3_700_000), 'object'); // une heure après
});

test('audit S6 : une guerre jouée plus vite qu\'un humain est refusée', async () => {
  const { guerreTropRapide, SECONDES_MIN_PAR_TOUR } = await import('../functions/src/clans-regles');
  const rapports = [Array(18).fill({}), Array(20).fill({}), null, Array(10).fill({}), Array(2).fill({})]; // 50 tours
  assert.ok(guerreTropRapide(T0, T0 + 30_000, rapports));
  assert.ok(!guerreTropRapide(T0, T0 + 50 * SECONDES_MIN_PAR_TOUR * 1000, rapports));
  assert.ok(!guerreTropRapide(T0, T0 + 1000, [null, null, null, null, null])); // tout abandonné
});

test('audit S8 : pseudos insultants refusés à la saisie, masqués quand ils viennent d\'un autre joueur', async () => {
  const { pseudoAffichable, verifierProfil, contientGrosMot } = await import('../functions/src/clans-regles');
  const { verifierPseudo } = await import('../src/page/collection');
  const mot = ['con', 'nard'].join('');
  assert.ok(contientGrosMot(mot));
  assert.match(verifierPseudo(`Le${mot}`) ?? '', /pas permis/);
  assert.equal(verifierPseudo('Corentin'), null);
  assert.equal(pseudoAffichable(`${mot}74`), 'Coach');
  assert.equal(pseudoAffichable('Malik'), 'Malik');
  assert.match(verifierProfil({ pseudo: mot, idCoach: 'id-x', perso: { s: 'usa-explosif' } }) as string, /pas permis/);
});

test('T4 (0.70.2) : une rencontre parfaite (5/5) doit avoir pris plus de temps, et la suite est comptée', async () => {
  const { guerreTropRapide, SECONDES_MIN_PAR_TOUR, FACTEUR_PARFAITE, suiteParfaites, PARFAITES_ALERTE } = await import('../functions/src/clans-regles');
  const T0 = 1_000_000;
  const rapports = Array.from({ length: 5 }, () => Array.from({ length: 10 }, () => ({ h: 'attaque' })));
  const juste = T0 + 50 * SECONDES_MIN_PAR_TOUR * 1000; // assez lent pour une rencontre ordinaire
  assert.ok(!guerreTropRapide(T0, juste, rapports, false));
  assert.ok(guerreTropRapide(T0, juste, rapports, true)); // mais trop rapide pour un 5/5
  assert.ok(!guerreTropRapide(T0, T0 + 50 * SECONDES_MIN_PAR_TOUR * FACTEUR_PARFAITE * 1000, rapports, true));
  assert.equal(suiteParfaites(2, 5, 5), 3);
  assert.equal(suiteParfaites(4, 4, 5), 0); // une rencontre non parfaite remet à zéro
  assert.equal(PARFAITES_ALERTE, (await import('../src/page/admin')).PARFAITES_ALERTE); // même seuil des deux côtés
  const { readFileSync } = await import('node:fs');
  assert.match(readFileSync('firebase/firestore.rules', 'utf8'), /match \/alertes\/\{joueur\} \{\s*allow read: if admin\(\);\s*allow write: if false;/);
  assert.match(readFileSync('functions/src/clans.ts', 'utf8'), /guerreTropRapide\(enCours!\.debut, Date\.now\(\), d\.rapports, parfaite\)/);
});

test('invitations au pôle depuis un tournoi (03/12/2026) : refus, limites, invitations valables, coach vérifié', async () => {
  const { refusInvitation, invitationsValables, verifierCoach, INVITATIONS_PAR_JOUR, DUREE_INVITATION, MAX_MEMBRES } = await import('../functions/src/clans-regles');
  const ok = { soiMeme: false, pleins: false, cibleDansPole: false, dejaInvite: false, envoyeesAujourdhui: 0 };
  assert.equal(refusInvitation(ok), null);
  assert.match(refusInvitation({ ...ok, soiMeme: true })!, /toi-même/);
  assert.match(refusInvitation({ ...ok, pleins: true })!, new RegExp(String(MAX_MEMBRES)));
  assert.match(refusInvitation({ ...ok, cibleDansPole: true })!, /déjà partie/);
  assert.match(refusInvitation({ ...ok, dejaInvite: true })!, /déjà une invitation/);
  assert.equal(refusInvitation({ ...ok, envoyeesAujourdhui: INVITATIONS_PAR_JOUR - 1 }), null);
  assert.match(refusInvitation({ ...ok, envoyeesAujourdhui: INVITATIONS_PAR_JOUR })!, /demain/);
  const m = 10 * DUREE_INVITATION;
  const v = invitationsValables({ a: { nom: 'A', de: 'x', quand: m - 1000 }, b: { nom: 'B', de: 'y', quand: m - 10 }, vieux: { nom: 'V', de: 'z', quand: m - DUREE_INVITATION } }, m);
  assert.deepEqual(v.map((x) => x.id), ['b', 'a']); // plus récente d'abord, la trop vieille disparaît
  assert.deepEqual(invitationsValables(undefined, m), []);
  assert.deepEqual(verifierCoach({ pseudo: ' Tony ', idCoach: 'abc123def' }), { pseudo: 'Tony', idCoach: 'abc123def' });
  for (const x of [null, {}, { pseudo: 'To', idCoach: 'abc123def' }, { pseudo: 'Tony', idCoach: 'a/b' }, { pseudo: 'Tony', idCoach: 'abc' }]) assert.equal(verifierCoach(x), null);
});

test('guerre : un renvoi du résultat dit « déjà joué », pas « pas commencée » (06/12/2026)', async () => {
  const { refusEnvoiGuerre } = await import('../functions/src/clans-regles');
  const s = '2026-S49';
  assert.equal(refusEnvoiGuerre({ guerreEnCours: { semaine: s } }, s), null);
  // Une fois comptée, la rencontre en cours est effacée : un renvoi doit lire « déjà joué ».
  assert.match(refusEnvoiGuerre({ guerre: s }, s)!, /déjà joué/);
  assert.match(refusEnvoiGuerre({ guerre: s, guerreEnCours: { semaine: s } }, s)!, /déjà joué/);
  assert.match(refusEnvoiGuerre(undefined, s)!, /pas été commencée/);
  assert.match(refusEnvoiGuerre({ guerre: '2026-S48', guerreEnCours: { semaine: '2026-S48' } }, s)!, /pas été commencée/);
});
