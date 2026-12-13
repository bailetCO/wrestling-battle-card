// Ce qui suit la double jambe du joueur sur un personnage du monde (Corentin, 10/12/2026 ; règles :
// src/moteur/suite-action.ts). Un personnage qui propose un combat le lance, s'il est disponible ; les autres font
// semblant de vouloir lutter.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { LIEUX } from '../src/monde/lieux';
import { poseSemblant, GARDE_SEMBLANT } from '../src/monde/poses-semblant';
import { idAvis } from '../src/moteur/avis-recherche';
import { persoCoureur } from '../src/moteur/coureur';
import { fantomeDuJour, lundiDe } from '../src/moteur/ile-lutteurs';
import { modelePrevu, modelesUtiles } from '../src/moteur/modeles-monde';
import { combatDuChoix } from '../src/moteur/monde';
import { persosRival } from '../src/moteur/rival';
import { ETAPE_DUEL_TOTO } from '../src/moteur/toto';
import { attentePhrase, choixDirect, combatLance, departDirect, dureeSemblant, genreCombat, instantSemblant, phraseCombat, phraseRefus, phrasesSemblant, reactionSemblant, refusCombat, suiteAction, type EtatSuite } from '../src/moteur/suite-action';

const A = REGLES.monde.action, C = A.combats, F = A.semblant, M = REGLES.malik;
const JOUR = '2026-12-09', SAMEDI = '2026-12-12'; // un mercredi, un samedi
const e = (plus: Partial<EtatSuite> = {}): EtatSuite => ({ jour: JOUR, ...plus });
const TOUS = Object.values(LIEUX).flatMap((l) => l.objets.map((o) => o.id));

test('Suite : la liste exacte des personnages qui proposent un combat (Malik, gardiens, Rival, Toto, Coureur, fantômes, avis)', () => {
  assert.equal(genreCombat('club-malik'), 'malik');
  for (const pont of Object.values(REGLES.ponts)) for (const g of pont.gardiens) assert.equal(genreCombat(g.perso), 'gardien', g.perso);
  for (const p of persosRival()) assert.equal(genreCombat(p), 'rival', p);
  assert.equal(genreCombat(REGLES.toto.dojo), 'toto');
  assert.equal(genreCombat(persoCoureur('ile')), 'coureur');
  for (const p of REGLES.ileLutteurs.persos) assert.equal(genreCombat(p), 'ile', p);
  assert.equal(genreCombat(idAvis('ile')), 'avis');
  // Chaque sorte de combat a ses phrases ; tout personnage d'un lieu qui propose un combat a donc une phrase.
  for (const id of TOUS) { const g = genreCombat(id); if (g) assert.ok(phraseCombat(id, g).length > 0, id); }
  for (const g of ['malik', 'gardien', 'rival', 'toto', 'coureur', 'ile', 'avis']) assert.ok(C.genres[g]?.phrases.length, g);
});

test('Suite : les personnages sans combat (Quentin, Resul, Jo, Christophe, David, Tony, Eric, Cocoach de la Route des Nations, forains, équipementiers…)', () => {
  for (const id of ['quentin', 'facteur', 'boutique-objets', 'evenement-jo', 'sable-christophe', 'ecole-david', 'forge-forgeron', 'ecole-tony', 'vestiaire-gardien', 'ecole-eric', 'ecole-resul',
    'nations-cocoach', 'boutique-evenement', 'boutique-evenement-2', 'evenement-marwan', 'evenement-johnny', 'montagne-yalouz', 'montagne-yanis', 'evenement-yalouz', 'evenement-yanis', 'club-darius', 'jarvis']) {
    assert.equal(genreCombat(id), null, id);
    assert.equal(refusCombat(id, e()), null, id);
    const s = suiteAction(id, e());
    assert.equal(s.suite, 'semblant', id);
    assert.ok(s.suite === 'semblant' && s.pose && s.raison === null && s.phrase.length > 0, id);
  }
});

test('Suite : Malik lance son combat tant qu’il lui reste un affrontement du jour ; journée finie, il fait semblant et dit pourquoi', () => {
  assert.deepEqual(suiteAction('club-malik', e()), { suite: 'combat', genre: 'malik', phrase: C.genres.malik.phrases[0] });
  assert.equal(refusCombat('club-malik', e({ malik: { jour: JOUR, victoires: M.parJour - 1 } })), null);
  const fini = e({ malik: { jour: JOUR, victoires: M.parJour } });
  assert.equal(refusCombat('club-malik', fini), 'fini');
  assert.deepEqual(suiteAction('club-malik', fini), { suite: 'semblant', phrase: C.genres.malik.refus.fini, pose: true, raison: 'fini' });
  // Le lendemain, il repart de zéro.
  assert.equal(refusCombat('club-malik', { ...fini, jour: '2026-12-10' }), null);
});

test('Suite : un gardien de pont lance son combat ; déjà battu, ou pas encore son tour, il ne le lance pas', () => {
  assert.deepEqual(suiteAction('fantome-tengiz', e()), { suite: 'combat', genre: 'gardien', phrase: C.phrases['fantome-tengiz'][0] });
  assert.equal(refusCombat('fantome-tengiz', e({ ponts: { 'pont-montagne': 1 } })), 'battu');
  assert.equal(suiteAction('fantome-tengiz', e({ ponts: { 'pont-montagne': 1 } })).suite, 'semblant');
  // Sur un pont à plusieurs gardiens : seul le prochain à battre combat.
  const [premier, second] = REGLES.ponts['pont-sociale'].gardiens;
  assert.equal(refusCombat(premier.perso, e()), null);
  assert.equal(refusCombat(second.perso, e()), 'pasSonTour');
  assert.equal(refusCombat(second.perso, e({ ponts: { 'pont-sociale': 1 } })), null);
  assert.equal(refusCombat(premier.perso, e({ ponts: { 'pont-sociale': 1 } })), 'battu');
  const s = suiteAction(second.perso, e());
  assert.ok(s.suite === 'semblant' && s.phrase === C.genres.gardien.refus.pasSonTour);
});

test('Suite : Cocoach barre la Route des Nations une seule fois ; ensuite il fait semblant (et l’autre Cocoach n’a pas de combat)', () => {
  assert.deepEqual(suiteAction('route-cocoach', e()), { suite: 'combat', genre: 'gardien', phrase: C.phrases['route-cocoach'][0] });
  const apres = suiteAction('route-cocoach', e({ ponts: { 'pont-nations': 1 } }));
  assert.ok(apres.suite === 'semblant' && apres.raison === 'battu' && apres.pose);
  assert.equal(genreCombat(REGLES.routeNations.perso), null);
});

test('Suite : le Rival, le Coureur et le lutteur recherché ne combattent que là où ils sont', () => {
  const [ici, ailleurs] = REGLES.rivalMonde.iles;
  const rival = { vues: [], ou: ici.id, battu: false, victoires: 0 };
  assert.equal(refusCombat(ici.perso, e({ rivalMonde: rival })), null);
  assert.equal(refusCombat(ailleurs.perso, e({ rivalMonde: rival })), 'absent');
  assert.equal(refusCombat(ici.perso, e({ rivalMonde: { ...rival, battu: true } })), 'absent');
  assert.equal(refusCombat(ici.perso, e()), 'absent');
  const coureur = { evenement: Object.keys(REGLES.coureur.evenements)[0], battus: 0 };
  assert.equal(refusCombat(persoCoureur('ile'), e({ coureur })), null);
  assert.equal(refusCombat(persoCoureur('montagne'), e({ coureur })), 'absent');
  assert.equal(refusCombat(persoCoureur('ile'), e({ coureur: { ...coureur, battus: 99 } })), 'absent');
  const avis = { semaine: lundiDe(JOUR), carte: 'usa', ile: 'ile', informateurs: [], indices: [], trouve: true, joue: '', battu: false };
  assert.equal(refusCombat(idAvis('ile'), e({ avis })), null);
  assert.equal(refusCombat(idAvis('montagne'), e({ avis })), 'absent');
  assert.equal(refusCombat(idAvis('ile'), e({ avis: { ...avis, joue: JOUR } })), 'dejaJoue', 'un combat par jour');
  assert.equal(refusCombat(idAvis('ile'), e({ avis: { ...avis, battu: true } })), 'absent', 'battu : il est parti');
  assert.equal(phraseRefus('avis', 'dejaJoue'), C.genres.avis.refus.dejaJoue);
  assert.equal(phraseRefus('rival', 'absent'), C.refusDefaut, 'pas de phrase à lui : la phrase commune');
});

test('Suite : Toto ne défie qu’à la troisième rencontre, au dojo, une seule fois', () => {
  const toto = { semaine: lundiDe(JOUR), ile: 'ile', depart: 0, etape: ETAPE_DUEL_TOTO, fini: false };
  assert.equal(refusCombat(REGLES.toto.dojo, e({ toto })), null);
  assert.equal(refusCombat(REGLES.toto.dojo, e({ toto: { ...toto, fini: true } })), 'absent');
  assert.equal(refusCombat('toto-ile-0', e({ toto: { ...toto, etape: 0 } })), 'pasEncore');
  const s = suiteAction('toto-ile-0', e({ toto: { ...toto, etape: 0 } }));
  assert.ok(s.suite === 'semblant' && s.phrase === C.genres.toto.refus.pasEncore);
});

test('Suite : sur l’Île des Lutteurs, seul le fantôme du jour combat, une fois par jour ; le week-end, le rattrapage', () => {
  const persos = REGLES.ileLutteurs.persos, duJour = fantomeDuJour(JOUR)!, autre = (duJour + 1) % persos.length;
  assert.equal(suiteAction(persos[duJour], e()).suite, 'combat');
  assert.equal(refusCombat(persos[autre], e()), 'pasAujourdhui');
  const joue = { semaine: lundiDe(JOUR), battus: [], joue: JOUR, rattrapages: 0, recompense: false };
  assert.equal(refusCombat(persos[duJour], e({ ileLutteurs: joue })), 'dejaJoue');
  assert.equal(refusCombat(persos[duJour], e({ ileLutteurs: { ...joue, joue: '', battus: [duJour] } })), 'battu');
  assert.equal(refusCombat(persos[autre], e({ jour: SAMEDI })), null);
  assert.equal(refusCombat(persos[autre], e({ jour: SAMEDI, ileLutteurs: { ...joue, rattrapages: REGLES.ileLutteurs.rattrapages } })), 'rattrapageFini');
  for (const raison of ['battu', 'pasAujourdhui', 'dejaJoue', 'rattrapageFini']) assert.notEqual(phraseRefus('ile', raison), C.refusDefaut, raison);
});

test('Suite : le combat ne se lance que si le joueur est resté près du personnage', () => {
  assert.ok(combatLance(0) && combatLance(A.suite.portee));
  assert.ok(!combatLance(A.suite.portee + 0.1));
  assert.ok(A.suite.portee > A.distance, 'celui qui vient de faire l’action est à portée');
  assert.ok(A.suite.phraseMs >= 1200 && A.suite.phraseMs <= 2000, 'la phrase d’avant combat reste lisible environ 1,5 s');
});

test('Suite : un seul choix de combat dans la fenêtre : lancé tout de suite ; un choix à faire (lutteur ou équipe) : la fenêtre reste', () => {
  assert.equal(choixDirect(['gardien']), 'gardien');
  assert.equal(choixDirect(['toto']), 'toto');
  assert.equal(choixDirect(['malik', 'malikEquipe']), null, 'Malik : « avec mon coach » ou « mon équipe », le joueur choisit');
  assert.equal(choixDirect(['rivalMonde', 'rivalMondeEquipe']), null);
  assert.equal(choixDirect(['cadeauPerso']), null, 'il a autre chose à dire : rien n’est lancé à la place du joueur');
  assert.equal(choixDirect([]), null);
  assert.equal(choixDirect([undefined]), null);
  // Les choix de combat des lieux sont bien connus (un gardien, Malik).
  const actions = new Set(Object.values(LIEUX).flatMap((l) => l.objets.flatMap((o) => (o.choix ?? []).map((c) => c.action))));
  for (const a of ['malik', 'gardien']) assert.ok(actions.has(a as never) && A.suite.choixDirects.includes(a), a);
  // Chacun est bien un combat du monde (la même liste que la petite croix « Refuser » des fenêtres), jamais un choix « …Equipe ».
  for (const a of A.suite.choixDirects) assert.equal(combatDuChoix(a), a, a);
});

test('Semblant : chaque créateur qui a son modèle a ses phrases à lui (2 ou 3), courtes ; les autres ont les phrases communes', () => {
  const personnes = modelesUtiles().filter((m) => !(m in REGLES.monde.modeles.objets) && Object.values(REGLES.monde.modeles.personnages).includes(m));
  // Ceux qui ne font semblant qu'une fois leur combat indisponible (Malik, le Rival, le Coureur, Tengiz, Pedro) n'ont pas besoin de phrases à eux.
  const toujoursCombat = new Set(['malik', 'rival', 'coureur', 'tengiz', 'pedro']);
  const memes = REGLES.monde.modeles.memePersonne; // une autre tenue de la même personne : les phrases de la personne
  for (const [tenue, personne] of Object.entries(memes)) assert.ok(personnes.includes(tenue) && F.phrases[personne], `${tenue} → ${personne}`);
  for (const m of personnes) if (!toujoursCombat.has(m) && !(m in memes)) assert.ok(F.phrases[m]?.length >= 2 && F.phrases[m].length <= 3, `phrases de ${m}`);
  for (const m of Object.keys(F.phrases)) assert.ok(personnes.includes(m), `${m} n’est le modèle de personne`);
  const toutes = [...Object.values(F.phrases).flat(), ...F.defaut, ...F.encoreToi, ...F.lasse, C.refusDefaut, ...Object.values(C.phrases).flat(), ...Object.values(C.genres).flatMap((g) => [...g.phrases, ...Object.values(g.refus)])];
  for (const p of toutes) assert.ok(p.length >= 12 && p.length <= 90, `phrase trop longue ou vide : ${p}`);
  assert.equal(new Set(toutes).size, toutes.length, 'aucune phrase en double');
  assert.equal(phrasesSemblant('vestiaire-gardien'), F.phrases.eric);
  assert.equal(phrasesSemblant('ecole-eric'), F.phrases.eric, 'la même personne, où qu’elle soit (tenue incognito)');
  assert.equal(phrasesSemblant('club-darius'), F.phrases.darius, 'Darius a son modèle (audit 3C) : ses phrases à lui');
  assert.equal(phrasesSemblant('tour-coach'), F.defaut, 'sans modèle : les phrases communes');
  assert.equal(modelePrevu('boutique-evenement'), 'marwan');
});

test('Semblant : ses phrases dans l’ordre, puis « encore toi ? », puis il est lassé (plus de pose)', () => {
  const n = F.phrases.quentin.length;
  for (let k = 0; k < n; k++) assert.deepEqual(reactionSemblant('quentin', k), { phrase: F.phrases.quentin[k], pose: true });
  for (let k = 0; k < F.encore; k++) {
    const r = reactionSemblant('quentin', n + k);
    assert.ok(r.pose && F.encoreToi.includes(r.phrase), `encore toi (${k})`);
  }
  const lasse = reactionSemblant('quentin', n + F.encore);
  assert.ok(!lasse.pose && F.lasse.includes(lasse.phrase));
  assert.ok(!reactionSemblant('quentin', 50).pose, 'il reste lassé');
  assert.ok(F.encore >= 1 && F.encoreToi.some((p) => /encore/i.test(p)));
  // Un combat indisponible : la phrase qui dit pourquoi, puis la même suite.
  const fini = e({ malik: { jour: JOUR, victoires: M.parJour } });
  assert.ok(F.encoreToi.includes(suiteAction('club-malik', fini, 1).phrase));
  const fin = suiteAction('club-malik', fini, 1 + F.encore);
  assert.ok(fin.suite === 'semblant' && !fin.pose && fin.raison === 'fini');
});

test('Semblant : la garde pour rire monte, sautille, change de jambe, puis redescend ; elle a une fin', () => {
  assert.deepEqual(instantSemblant(-1), { force: 0, saut: 0, fente: 0, fini: false });
  assert.deepEqual(instantSemblant(0), { force: 0, saut: 0, fente: 0, fini: false });
  assert.deepEqual(instantSemblant(dureeSemblant()), { force: 0, saut: 0, fente: 0, fini: true });
  assert.ok(instantSemblant(F.entree).force === 1 && instantSemblant(F.duree / 2).force === 1);
  assert.ok(instantSemblant(F.duree - F.sortie / 2).force < 1);
  let sautMax = 0, gauche = false, droite = false;
  for (let t = 0; t < F.duree; t += 0.02) {
    const i = instantSemblant(t);
    assert.ok(i.force >= 0 && i.force <= 1 && i.saut >= 0 && i.saut <= F.hauteur + 1e-9 && Math.abs(i.fente) <= 1, `à ${t}`);
    sautMax = Math.max(sautMax, i.saut); gauche ||= i.fente > 0.5; droite ||= i.fente < -0.5;
  }
  assert.ok(sautMax > F.hauteur * 0.9 && gauche && droite, 'il sautille et change de jambe avant');
  assert.ok(F.duree >= 1.5 && F.duree <= 3.5 && F.duree * 1000 <= A.repliqueMs, 'sa phrase reste affichée pendant toute la garde');
});

test('Semblant : la pose (six pièces rigides) : bras levés, une jambe devant ; au repos quand la garde est finie', () => {
  const garde = poseSemblant({ force: 1, saut: 0.02, fente: 1, fini: false });
  assert.ok(garde.pieces.brasGauche > 1 && garde.pieces.brasDroit > 0.8, 'les deux bras levés devant lui');
  assert.ok(garde.pieces.jambeGauche > 0.2 && garde.pieces.jambeDroite < -0.2, 'une petite fente');
  assert.equal(garde.haut, 0.02);
  const autre = poseSemblant({ force: 1, saut: 0, fente: -1, fini: false });
  assert.ok(autre.pieces.jambeDroite > 0.2 && autre.pieces.brasDroit > autre.pieces.brasGauche, 'il change de jambe avant et de poing haut');
  const repos = poseSemblant(instantSemblant(dureeSemblant()));
  assert.equal(repos.haut, 0); assert.equal(repos.penche, 0);
  for (const [nom, angle] of Object.entries(repos.pieces)) assert.equal(Math.abs(angle), 0, nom);
  for (const nom of Object.keys(garde.pieces)) assert.ok((A.pieces as readonly string[]).includes(nom), `pièce inconnue : ${nom}`);
  assert.ok(GARDE_SEMBLANT.bras + GARDE_SEMBLANT.poing < Math.PI / 2 + 0.2, 'les bras ne passent pas derrière la tête');
});

test('Suite : la double jambe sur Malik lance le combat tout de suite avec « Mon lutteur », sans la fenêtre de choix (Corentin, 10/12/2026)', () => {
  const fenetre = LIEUX.club.objets.find((o) => o.id === M.perso)!.choix!.map((c) => c.action);
  assert.deepEqual(fenetre, ['malik', 'malikEquipe'], 'sa fenêtre a les deux choix');
  assert.equal(choixDirect(fenetre), null, 'deux choix : sans cette règle, la fenêtre resterait');
  assert.equal(departDirect(fenetre), 'malik', 'le combat part tout de suite');
  assert.deepEqual(A.suite.avecMonLutteur, A.suite.choixDirects, 'tous les combattants (Corentin, 11/12/2026)');
});

test('Suite : l’action lance le combat de tout combattant, même sans lutteur créé ; rien n’est sauté s’il a autre chose à dire', () => {
  assert.equal(departDirect(['malik', 'malikEquipe']), 'malik', 'sans lutteur créé aussi : le combattant par défaut');
  assert.equal(departDirect(['cadeauPerso']), null, 'un cadeau d’abord : sa fenêtre');
  assert.equal(departDirect(['mystere', 'mysterePlusTard']), null, 'une quête d’abord : sa fenêtre');
  assert.equal(departDirect([]), null);
  for (const a of ['gardien', 'rivalMonde', 'toto', 'coureur', 'ileLutteurs', 'avis']) assert.equal(departDirect([a, `${a}Equipe`]), a, a);
});

test('Suite : la phrase est dite pendant le relevé ; une fois debout, le combat part dès qu’elle a été vue assez longtemps', () => {
  assert.equal(attentePhrase(0), A.suite.phraseMs);
  assert.equal(attentePhrase(A.suite.phraseMs - 400), 400);
  assert.equal(attentePhrase(A.suite.phraseMs), 0, 'dite depuis assez longtemps : tout de suite');
  assert.equal(attentePhrase(60000), 0);
  assert.equal(attentePhrase(-50), A.suite.phraseMs);
  assert.ok(A.repliqueMs >= A.suite.phraseMs, 'la phrase reste à l’écran au moins ce temps-là');
});
