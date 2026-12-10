// La montre connectée (Corentin, 10/12/2026 ; règles : src/moteur/montre.ts, textes : montre-textes.ts,
// chiffres : REGLES.montre). Un test par règle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CORRESPONDANTS, DECLENCHEURS_MONTRE, GUIDES_MONTRE, HORS_FAITS_MONTRE, MESSAGES_MONTRE, MOTS_MONTRE, OBJECTIFS_MONTRE, REGLES, SCENES_MONTRE,
  apercuMessage, conversationsMontre, dernierNonLu, faitsMontreVides, lireMessage, lireMontre, messagesDus, montreRecue, montreVide, nonLusMontre, objectifMontre,
  rattraperAccueil, recevoirMessage, remettreMontre, remplirTexte, sceneMessage, signalerMontre, versCible, type EtatMontre, type FaitsMontre,
} from '../src/moteur';
import { LIEUX } from '../src/monde/lieux';
import { SCENES } from '../src/page/dialogues';
import { ETAPES } from '../src/page/histoire';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';

const M = REGLES.montre, J = '2026-12-10', LUNDI = '2026-12-07';
const faits = (f: Partial<FaitsMontre> = {}): FaitsMontre => ({ ...faitsMontreVides(J, LUNDI), ...f });
const neuve = () => remettreMontre(undefined, faits(), false);
// Fait arriver tout ce qui est dû, un message à la fois, comme l'écran.
const toutRecevoir = (e: EtatMontre, f: FaitsMontre): EtatMontre => { let etat = e; for (let i = 0; i < 80; i++) { const [a] = messagesDus(etat, f); if (!a) break; etat = recevoirMessage(etat, a); } return etat; };
const cles = (e: EtatMontre) => e.messages.map((m) => m.cle);

// ---------- La remise ----------

test('Remise : sans montre, rien n’arrive ; Darius la remet avec la scène d’accueil et le premier but', () => {
  assert.equal(montreRecue(undefined), false);
  assert.deepEqual(messagesDus(undefined, faits({ victoires: 5 })), []);
  assert.deepEqual(messagesDus(montreVide(), faits({ victoires: 5 })), []);
  const e = neuve();
  assert.equal(montreRecue(e), true);
  assert.equal(e.recue, J);
  assert.deepEqual(cles(e), ['accueil']);
  assert.equal(e.messages[0].lu, false);
  assert.equal(e.messages[0].cible, M.cibles.accueil, 'la scène d’accueil mène au premier but');
  const scene = sceneMessage(e.messages[0]);
  assert.ok(scene.some((b) => b.qui === 'darius') && scene.some((b) => b.qui === 'cocoach'), 'Darius et Cocoach accueillent le joueur');
  assert.ok(scene.some((b) => /montre/i.test(b.texte)), 'la montre est remise dans la scène');
});

test('Remise : une seule fois (la remettre de nouveau ne change rien)', () => {
  const e = neuve();
  assert.equal(remettreMontre(e, faits({ victoires: 9 }), true), e);
});

test('Remise à un nouveau joueur : la première scène de l’histoire n’arrive pas en plus de l’accueil', () => {
  const e = toutRecevoir(neuve(), faits({ victoires: 1, scenes: ['h0'] }));
  assert.ok(!cles(e).includes('histoire@h0'));
  assert.ok(cles(e).includes('premiereVictoire'));
});

test('Remise à un joueur qui avait déjà avancé : la même scène d’arrivée que tout le monde, et rien de passé n’est rejoué', () => {
  const f = faits({ victoires: 40, pieces: 900, medailles: 60, cartes: 30, equipe: 2, fusion: true, ponts: 2, recompenses: 1, scenes: ['h12'],
    gardien: { perso: 'fantome-afrique', nom: 'Bakary', ile: 'l’Île Sociale' }, rival: { perso: 'rival-montagne', lieu: 'sur l’Île Montagne' } });
  const e = remettreMontre(undefined, f, true, ['h0', 'h1', 'h12']);
  assert.deepEqual(cles(e), ['accueil'], 'la scène d’arrivée, pas un accueil court');
  assert.deepEqual(sceneMessage(e.messages[0]), sceneMessage(neuve().messages[0]), 'la même scène que pour un nouveau joueur');
  assert.equal(e.messages[0].lu, false);
  assert.equal(e.partis.retrouvailles, undefined, 'l’accueil court n’est plus envoyé');
  assert.deepEqual(messagesDus(e, f), [], 'aucune scène passée ne revient');
  // Sa scène en cours, s'il ne l'a pas encore vue, reste son but : elle arrive.
  const e2 = remettreMontre(undefined, f, true, ['h0', 'h1']);
  assert.deepEqual(messagesDus(e2, f).map((a) => a.message.cle), ['histoire@h12']);
  // Ce qui devient vrai APRÈS la remise arrive normalement.
  assert.deepEqual(messagesDus(e, { ...f, scenes: ['h13'] }).map((a) => a.message.cle), ['histoire@h13']);
});

test('Remise à un joueur qui avait déjà avancé : les messages du jour restent d’actualité', () => {
  const f = faits({ victoires: 40, cadeau: true, malik: 3 });
  const e = remettreMontre(undefined, f, true);
  assert.deepEqual(messagesDus(e, f).map((a) => a.message.texte), ['colis', 'malik']);
});

test('Scène d’arrivée : celui qui avait reçu la montre avec l’ancien accueil court la voit une fois, à son retour', () => {
  // Sa montre d'avant : l'accueil court, des messages, des déclencheurs, et des choses qu'une version plus récente y a mises.
  const avant = { recue: '2026-12-09', messages: [{ cle: 'retrouvailles', texte: 'retrouvailles', version: 0, de: 'darius', jour: '2026-12-09', lu: true }, { cle: 'futur', texte: 'texte-inconnu', version: 3, de: 'inconnu', jour: '2026-12-09', lu: false, plus: 1 }],
    partis: { retrouvailles: '2026-12-09', premiereVictoire: '2026-12-09', 'futur@x': '2026-12-09' }, champFutur: { a: 1 } } as unknown as EtatMontre;
  const apres = rattraperAccueil(avant, J)!;
  assert.deepEqual(cles(apres), ['retrouvailles', 'futur', 'accueil']);
  const scene = apres.messages.at(-1)!;
  assert.equal(scene.lu, false);
  assert.equal(scene.cible, M.cibles.accueil);
  assert.deepEqual(sceneMessage(scene), sceneMessage(neuve().messages[0]), 'la scène d’arrivée de tout le monde');
  assert.equal(apres.partis.accueil, J);
  // Rien n'est effacé : ni ses messages, ni ses déclencheurs, ni ce que cette version ne connaît pas.
  assert.deepEqual(apres.messages.slice(0, 2), avant.messages);
  assert.deepEqual({ ...apres.partis, accueil: undefined }, { ...avant.partis, accueil: undefined });
  assert.deepEqual((apres as unknown as { champFutur: unknown }).champFutur, { a: 1 });
  assert.equal(apres.recue, '2026-12-09', 'la montre n’est pas remise une deuxième fois');
  assert.deepEqual(messagesDus(apres, faits({ victoires: 3 })).map((a) => a.message.cle).filter((c) => c === 'premiereVictoire'), [], 'rien de passé n’est rejoué');
  // Une seule fois.
  assert.equal(rattraperAccueil(apres, '2026-12-11'), null);
});

test('Scène d’arrivée : rien à rattraper sans montre, ni pour celui qui l’a déjà vue ; sa marque ne s’efface jamais', () => {
  assert.equal(rattraperAccueil(undefined, J), null);
  assert.equal(rattraperAccueil(montreVide(), J), null, 'pas encore de montre : c’est la remise qui joue la scène');
  assert.equal(rattraperAccueil(neuve(), J), null);
  assert.equal(rattraperAccueil(remettreMontre(undefined, faits({ victoires: 9 }), true), J), null);
  // Beaucoup de déclencheurs partis ensuite : la marque de la scène reste (sinon elle serait rejouée).
  let e = neuve();
  for (let k = 0; k < M.partisMax + 20; k++) e = recevoirMessage(e, { message: { cle: `essai@${k}`, texte: 'ferme', version: 0, de: 'jarvis', jour: J }, parti: [`essai@${k}`, J] });
  assert.equal(e.partis.accueil, J);
  assert.equal(rattraperAccueil(e, J), null);
});

// ---------- La boîte de messages ----------

test('Boîte : un message reçu est non lu ; le lire le marque, une seule fois', () => {
  const e = neuve();
  assert.equal(nonLusMontre(e), 1);
  assert.equal(nonLusMontre(undefined), 0);
  assert.equal(dernierNonLu(e)?.cle, 'accueil');
  const lu = lireMessage(e, 'accueil');
  assert.equal(nonLusMontre(lu), 0);
  assert.equal(dernierNonLu(lu), null);
  assert.equal(lireMessage(lu, 'accueil'), lu, 'déjà lu : même état');
  assert.equal(lireMessage(lu, 'inconnu'), lu);
  assert.equal(e.messages[0].lu, false, 'l’état d’avant n’est pas modifié');
});

test('Boîte : le même message n’est jamais rangé deux fois', () => {
  const e = lireMessage(neuve(), 'accueil'), f = faits({ victoires: 1 });
  const [a] = messagesDus(e, f);
  const une = recevoirMessage(e, a), deux = recevoirMessage(une, a);
  assert.equal(deux.messages.filter((m) => m.cle === a.message.cle).length, 1);
});

test('Boîte : l’historique est borné, les plus anciens s’effacent', () => {
  let e = neuve();
  for (let i = 0; i < M.historiqueMax + 25; i++) e = recevoirMessage(e, { message: { cle: `essai@${i}`, texte: 'malik', version: 0, de: 'malik', jour: J }, parti: [`essai@${i}`, J] });
  assert.equal(e.messages.length, M.historiqueMax);
  assert.equal(e.messages[e.messages.length - 1].cle, `essai@${M.historiqueMax + 24}`);
  assert.ok(!cles(e).includes('accueil'));
  assert.ok(Object.keys(e.partis).length <= M.partisMax);
});

test('Boîte : les conversations, par correspondant, la plus récente d’abord, avec leurs non-lus', () => {
  const f = faits({ victoires: 2, malik: 3, cadeau: true });
  const e = toutRecevoir(lireMessage(neuve(), 'accueil'), f);
  const c = conversationsMontre(e);
  assert.equal(c.reduce((n, x) => n + x.messages.length, 0), e.messages.length);
  assert.equal(c[0].de, e.messages[e.messages.length - 1].de);
  const darius = c.find((x) => x.de === 'darius')!;
  assert.equal(darius.nom, 'Darius');
  assert.equal(darius.nonLus, darius.messages.filter((m) => !m.lu).length);
  assert.ok(c.some((x) => x.de === 'malik') && c.some((x) => x.de === 'facteur'));
  assert.deepEqual(conversationsMontre(undefined), []);
});

// ---------- Les déclencheurs ----------

test('Déclencheurs : tant qu’aucun combat n’est gagné, seule la scène d’accueil existe (un but à la fois)', () => {
  const f = faits({ cadeau: true, malik: 3, pieces: 500, fusion: true, cartes: 20, maman: true, nouveautes: 2, scenes: ['h0'], gardien: { perso: 'fantome-tengiz', nom: 'Tengiz', ile: 'l’Île Montagne' } });
  assert.deepEqual(messagesDus(neuve(), f), []);
});

test('Déclencheurs : la première victoire fait écrire Darius et Cocoach, une seule fois', () => {
  const e = neuve(), f = faits({ victoires: 1 });
  const [a] = messagesDus(e, f);
  assert.equal(a.message.cle, 'premiereVictoire');
  assert.equal(a.message.de, 'darius');
  const apres = recevoirMessage(e, a);
  assert.ok(!messagesDus(apres, f).some((x) => x.message.cle === 'premiereVictoire'));
  assert.ok(!messagesDus(apres, faits({ victoires: 30 })).some((x) => x.message.cle === 'premiereVictoire'));
});

test('Déclencheurs : chaque moment clé a son message, son correspondant et sa cible', () => {
  const cas: [string, Partial<FaitsMontre>, string, string][] = [
    ['recompense', { recompenses: 1 }, 'darius', 'vestiaire-coffre'],
    ['equipe', { victoires: 1, cartes: 6, equipe: 1 }, 'darius', 'club-tapis'],
    ['fusion', { victoires: 1, fusion: true }, 'darius', 'forge-enclume'],
    ['boutique', { victoires: 1, pieces: M.seuils.piecesBoutique }, 'cocoach', 'boutique-boosters'],
    ['club', { medailles: REGLES.club.medaillesOuverture }, 'darius', 'club-bureau'],
    ['premierPont', { ponts: 1 }, 'darius', M.cibles.premierPont],
    ['route', { victoires: M.seuils.route }, 'cocoach', 'nations-entree'],
    ['corentin', { victoires: M.seuils.corentin }, 'corentin', 'corentin-createur'],
  ];
  for (const [id, f, de, cible] of cas) {
    const a = messagesDus(neuve(), faits(f)).find((x) => x.message.cle === id);
    assert.ok(a, `${id} : le message part`);
    assert.equal(a.message.de, de, `${id} : son correspondant`);
    assert.equal(a.message.cible, cible, `${id} : sa cible`);
    assert.ok(sceneMessage(a.message).length > 0, `${id} : il a un texte`);
  }
  // L'équipe déjà complète, ou pas assez de cartes : pas de message.
  assert.ok(!messagesDus(neuve(), faits({ victoires: 1, cartes: 6, equipe: 5 })).some((x) => x.message.cle === 'equipe'));
  assert.ok(!messagesDus(neuve(), faits({ victoires: 1, cartes: 1, equipe: 0 })).some((x) => x.message.cle === 'equipe'));
});

test('Déclencheurs : Malik et le facteur écrivent une fois par jour, pas deux', () => {
  const f = faits({ victoires: 1, malik: 3, cadeau: true });
  const e = toutRecevoir(neuve(), f);
  assert.ok(cles(e).includes(`malik@${J}`) && cles(e).includes(`colis@${J}`));
  assert.equal(e.messages.find((m) => m.cle === `malik@${J}`)!.cible, 'club-malik');
  assert.equal(e.messages.find((m) => m.cle === `colis@${J}`)!.cible, 'lettres');
  assert.deepEqual(messagesDus(e, f), [], 'le même jour : plus rien');
  const demain = messagesDus(e, { ...f, jour: '2026-12-11' }).map((a) => a.message.cle);
  assert.deepEqual(demain, ['colis@2026-12-11', 'malik@2026-12-11']);
  // Plus de combat à faire contre Malik, cadeau déjà pris : ils n'écrivent pas.
  assert.deepEqual(messagesDus(e, { ...f, jour: '2026-12-11', malik: 0, cadeau: false }), []);
});

test('Déclencheurs : Toto, la Maman de Coco et JARVIS (nouveautés) écrivent une fois par semaine', () => {
  const f = faits({ victoires: M.seuils.proches, maman: true, nouveautes: 1, toto: { perso: 'toto-ile-0', lieu: 'sur l’Île principale' } });
  const e = toutRecevoir(neuve(), f);
  for (const id of ['toto', 'maman', 'nouveautes']) assert.ok(cles(e).includes(`${id}@${LUNDI}`), id);
  assert.match(sceneMessage(e.messages.find((m) => m.texte === 'toto')!)[0].texte, /l’Île principale/);
  assert.ok(!messagesDus(e, { ...f, jour: '2026-12-12' }).some((a) => ['toto', 'maman', 'nouveautes'].includes(a.message.texte)), 'la même semaine : rien');
  const suivante = messagesDus(e, { ...f, jour: '2026-12-14', semaine: '2026-12-14' }).map((a) => a.message.texte);
  for (const id of ['toto', 'maman', 'nouveautes']) assert.ok(suivante.includes(id), `${id} : la semaine suivante`);
});

test('Déclencheurs : le Rival provoque une fois par endroit, le Papa de Coco aussi', () => {
  const ici = faits({ rival: { perso: 'rival-montagne', lieu: 'sur l’Île Montagne' }, papa: { perso: 'papa-ile', lieu: 'sur l’Île principale' } });
  const e = toutRecevoir(neuve(), ici);
  const r = e.messages.find((m) => m.cle === 'rival@rival-montagne')!;
  assert.equal(r.de, 'rival');
  assert.equal(r.cible, 'rival-montagne');
  assert.ok(sceneMessage(r).some((b) => b.texte.includes('l’Île Montagne')));
  assert.equal(e.messages.find((m) => m.cle === 'papa@papa-ile')!.de, 'papa');
  assert.deepEqual(messagesDus(e, { ...ici, jour: '2026-12-20', semaine: '2026-12-14' }), [], 'au même endroit : il n’écrit plus');
  assert.deepEqual(messagesDus(e, { ...ici, rival: { perso: 'rival-sable', lieu: 'sur l’Île du Sable' } }).map((a) => a.message.cle), ['rival@rival-sable']);
});

test('Déclencheurs : un gardien écrit quand son pont peut être tenté, une fois par gardien', () => {
  const tengiz = { perso: 'fantome-tengiz', nom: 'Tengiz', ile: 'l’Île Montagne' };
  assert.deepEqual(messagesDus(neuve(), faits({ gardien: tengiz })), [], 'pas avant la première victoire');
  const e = toutRecevoir(neuve(), faits({ victoires: M.seuils.pont, gardien: tengiz }));
  const m = e.messages.find((x) => x.cle === 'gardien@fantome-tengiz')!;
  assert.equal(m.de, 'gardien');
  assert.equal(m.cible, 'fantome-tengiz');
  assert.match(sceneMessage(m)[0].texte, /Tengiz/);
  const suivant = messagesDus(e, faits({ victoires: 4, ponts: 1, gardien: { perso: 'fantome-pedro', nom: 'Pedro', ile: 'l’Île Compétition' } })).find((a) => a.message.de === 'gardien')!;
  assert.equal(suivant.message.cle, 'gardien@fantome-pedro');
  const bulles = sceneMessage(suivant.message).map((b) => b.texte).join(' ');
  assert.ok(bulles.includes('Pedro') && bulles.includes('l’Île Compétition') && !bulles.includes('{'));
});

test('Déclencheurs : la quête mystère proposée puis réussie, une fois par quête', () => {
  const q = { perso: 'club-darius', id: 'q1', titre: 'Le secret du dojo' };
  const e = toutRecevoir(neuve(), faits({ mystere: { ...q, etat: 'proposee' } }));
  assert.equal(e.messages.find((m) => m.cle === 'mystere@q1')!.cible, 'club-darius');
  const e2 = toutRecevoir(e, faits({ mystere: { ...q, etat: 'reussie' } }));
  assert.match(sceneMessage(e2.messages.find((m) => m.cle === 'mystereReussie@q1')!)[0].texte, /Le secret du dojo/);
  assert.deepEqual(messagesDus(e2, faits({ mystere: { ...q, etat: 'reussie' } })), []);
});

test('Déclencheurs : une scène de l’histoire arrive quand son étape devient l’étape en cours, une seule fois', () => {
  const e = toutRecevoir(neuve(), faits({ victoires: 1, scenes: ['h1'] }));
  const m = e.messages.find((x) => x.cle === 'histoire@h1')!;
  assert.equal(m.texte, 'scene:h1');
  assert.deepEqual(sceneMessage(m), [...SCENES_MONTRE.h1]);
  assert.ok(!messagesDus(e, faits({ victoires: 2, scenes: ['h1'] })).some((a) => a.message.cle === 'histoire@h1'));
  assert.deepEqual(messagesDus(e, faits({ victoires: 1, scenes: ['h1', 'cle-inconnue'] })).filter((a) => a.message.texte.startsWith('scene:')), [], 'une scène sans texte n’arrive pas');
  // Saison ouverte : deux scènes en cours, les deux arrivent.
  const deux = messagesDus(e, faits({ victoires: 1, scenes: ['hfin', 's0'] })).map((a) => a.message.cle);
  assert.ok(deux.includes('histoire@hfin') && deux.includes('histoire@s0'));
});

test('Déclencheurs : l’ordre de priorité est celui de la liste, et les identifiants sont uniques', () => {
  const f = faits({ victoires: 3, recompenses: 1, malik: 2, cadeau: true, pieces: 100 });
  const ordre = messagesDus(neuve(), f).map((a) => DECLENCHEURS_MONTRE.findIndex((d) => d.id === a.parti[0].split('@')[0]));
  assert.deepEqual(ordre, [...ordre].sort((a, b) => a - b));
  assert.equal(new Set(DECLENCHEURS_MONTRE.map((d) => d.id)).size, DECLENCHEURS_MONTRE.length);
});

test('JARVIS : un endroit fermé le fait écrire, la première fois seulement ; rien sans montre', () => {
  assert.equal(signalerMontre(undefined, 'ferme', J), null);
  assert.equal(signalerMontre(montreVide(), 'ferme', J), null);
  const e = signalerMontre(neuve(), 'ferme', J)!;
  const m = e.messages.find((x) => x.cle === 'ferme')!;
  assert.equal(m.de, 'jarvis');
  assert.equal(signalerMontre(e, 'ferme', '2026-12-11'), null);
  assert.equal(signalerMontre(e, 'nimporte', J), null);
});

// ---------- Le but du moment et « Y aller » ----------

test('But du moment : un seul à la fois, dans l’ordre annoncé', () => {
  const histoire = { id: 'fusion', titre: 'Montée en puissance', objectif: 'Faire ta première fusion' };
  const tout = faits({ victoires: 3, cadeau: true, recompenses: 2, tournoiNoel: 'combat', championnat: 3, histoire, quete: { texte: 'Réussir 3 feintes', reste: 2 } });
  assert.equal(objectifMontre({ ...tout, victoires: 0 }).id, 'premierCombat');
  assert.equal(objectifMontre({ ...tout, victoires: 0 }).cible, 'club-malik');
  assert.equal(objectifMontre(tout).id, 'cadeau');
  assert.equal(objectifMontre(tout).cible, 'lettres');
  const r = objectifMontre({ ...tout, cadeau: false });
  assert.equal(r.cible, 'vestiaire-coffre');
  assert.equal(r.court, '2 récompenses au Vestiaire');
  assert.equal(objectifMontre({ ...tout, cadeau: false, recompenses: 1 }).court, '1 récompense au Vestiaire');
  assert.equal(objectifMontre({ ...tout, cadeau: false, recompenses: 0 }).id, 'noelCombat');
  assert.match(objectifMontre({ ...tout, cadeau: false, recompenses: 0, tournoiNoel: null }).court, /3 duels/);
  const h = objectifMontre({ ...tout, cadeau: false, recompenses: 0, tournoiNoel: 'inscription', championnat: 0 });
  assert.equal(h.court, 'Histoire : Montée en puissance');
  assert.equal(h.cible, 'forge-enclume');
  assert.ok(h.texte.startsWith('Faire ta première fusion.') && h.texte.includes('Forge'));
  assert.equal(objectifMontre({ ...tout, cadeau: false, recompenses: 0, tournoiNoel: 'inscription', championnat: 0, histoire: null }).id, 'noelInscription');
  const q = objectifMontre({ ...tout, cadeau: false, recompenses: 0, tournoiNoel: null, championnat: 0, histoire: null });
  assert.equal(q.cible, 'quetes');
  assert.match(q.texte, /réussir 3 feintes \(encore 2\)/);
  assert.equal(objectifMontre(faits({ victoires: 1 })).cible, 'nations-entree');
});

test('« Y aller » : la flèche vise la cible si elle est là, sinon la porte, la sortie ou le pont qui y mène', () => {
  assert.equal(versCible('lettres', LIEUX, 'ile'), 'lettres');
  assert.equal(versCible('club-malik', LIEUX, 'ile'), 'club', 'la porte de la Maison du club');
  assert.equal(versCible('club-malik', LIEUX, 'club'), 'club-malik');
  assert.equal(versCible('lettres', LIEUX, 'club'), 'sortie');
  assert.equal(versCible('vestiaire-coffre', LIEUX, 'forge'), 'sortie', 'd’une salle à une autre : on sort d’abord');
  assert.equal(versCible('nations-entree', LIEUX, 'ile'), 'pont-nations');
  assert.equal(versCible('fantome-tengiz', LIEUX, 'ile'), 'pont-montagne');
  assert.equal(versCible('competition-tournois', LIEUX, 'ile'), 'pont-competition');
  assert.equal(versCible('club-bureau', LIEUX, 'competition'), 'competition-pont', 'retour vers l’Île principale par le pont');
  assert.equal(versCible('evenement-tournoi-panneau', LIEUX, 'ile'), 'port-bateau');
  assert.equal(versCible('inconnu', LIEUX, 'ile'), null);
  assert.equal(versCible(null, LIEUX, 'ile'), null);
  assert.equal(versCible('lettres', LIEUX, 'lieu-inconnu'), null);
});

test('« Y aller » : toutes les cibles des messages et des buts existent dans le monde, et on peut y aller à pied depuis l’île', () => {
  const cibles = [...Object.values(M.cibles), ...Object.values(M.histoire)];
  for (const c of cibles) assert.ok(versCible(c, LIEUX, 'ile'), `cible introuvable ou sans chemin : ${c}`);
  for (const e of ETAPES) assert.ok(M.histoire[e.id], `quête de l’histoire sans cible : ${e.id}`);
});

// ---------- Les textes ----------

type Bulles = readonly { qui: string; texte: string }[];
const scenes = (): [string, Bulles][] => [
  ...Object.entries(MESSAGES_MONTRE).flatMap(([id, versions]) => versions.map((s, i): [string, Bulles] => [`${id} (${i + 1})`, s])),
  ...Object.entries(SCENES_MONTRE).map(([id, s]): [string, Bulles] => [`scène ${id}`, s]),
];

test('Textes : chaque déclencheur et chaque message hors faits a son texte', () => {
  for (const d of DECLENCHEURS_MONTRE) if (d.id !== 'histoire') assert.ok(MESSAGES_MONTRE[d.id]?.length, `déclencheur sans texte : ${d.id}`);
  for (const id of Object.keys(HORS_FAITS_MONTRE)) assert.ok(MESSAGES_MONTRE[id]?.length, `message sans texte : ${id}`);
  const connus = new Set([...DECLENCHEURS_MONTRE.map((d) => d.id), ...Object.keys(HORS_FAITS_MONTRE)]);
  for (const id of Object.keys(MESSAGES_MONTRE)) assert.ok(connus.has(id.split(':')[0]), `texte sans déclencheur : ${id}`);
});

test('Textes : chaque scène de l’ancienne version (128 répliques) a sa version réécrite pour le monde', () => {
  for (const cle of Object.keys(SCENES)) assert.ok(SCENES_MONTRE[cle]?.length, `scène non réécrite : ${cle}`);
  for (const cle of Object.keys(SCENES_MONTRE)) assert.ok(SCENES[cle], `scène inconnue de l’ancienne version : ${cle}`);
  for (const e of ETAPES) assert.ok(GUIDES_MONTRE[e.id], `guide non réécrit : ${e.id}`);
});

test('Textes : bulles courtes, scènes courtes, jamais vides', () => {
  for (const [nom, s] of scenes()) {
    assert.ok(s.length >= 1 && s.length <= M.repliquesMax, `${nom} : ${s.length} bulles`);
    for (const b of s) {
      assert.ok(b.texte.trim().length > 0, `${nom} : bulle vide`);
      assert.ok(b.texte.length <= M.bulleMax, `${nom} : bulle de ${b.texte.length} caractères (${b.texte})`);
      assert.ok(Object.prototype.hasOwnProperty.call(CORRESPONDANTS, b.qui), `${nom} : correspondant inconnu ${b.qui}`);
    }
  }
  for (const g of Object.values(GUIDES_MONTRE)) assert.ok(g.length <= M.bulleMax, `guide trop long : ${g}`);
});

test('Textes : on nomme les lieux du monde, jamais un onglet ni un menu ; pas de mots interdits', () => {
  const tous = [...scenes().flatMap(([, s]) => s.map((b) => b.texte)), ...Object.values(GUIDES_MONTRE), ...Object.values(OBJECTIFS_MONTRE).flatMap((o) => [o.court, o.texte]), ...Object.values(MOTS_MONTRE)];
  for (const t of tous) {
    assert.doesNotMatch(t, /onglet|\bmenus?\b|en bas de l’écran|sur l’accueil|Touche « (Carrière|Combat|Boutique|Collection)/i, t);
    assert.doesNotMatch(t, /\bFrance\b|fédération|\bFFL/i, t);
    assert.doesNotMatch(t, /'/, `apostrophe droite : ${t}`);
  }
});

test('Textes : les mots à remplacer le sont tous, et l’aperçu est court', () => {
  assert.equal(remplirTexte('Je suis {lieu}, viens.', { lieu: 'sur l’Île Montagne' }), 'Je suis sur l’Île Montagne, viens.');
  assert.equal(remplirTexte('Je suis {lieu}, viens.'), 'Je suis, viens.');
  const a = apercuMessage({ texte: 'accueil', version: 0 });
  assert.ok(a.length <= M.apercuMax && a.endsWith('…') && a.startsWith('Bienvenue'));
  assert.equal(apercuMessage({ texte: 'texte-inconnu', version: 0 }), '');
  assert.deepEqual(sceneMessage({ texte: 'texte-inconnu', version: 3 }), []);
  // Un message à plusieurs versions : la version demandée, sans jamais déborder.
  const n = MESSAGES_MONTRE.malik.length;
  assert.deepEqual(sceneMessage({ texte: 'malik', version: n + 1 }), [...MESSAGES_MONTRE.malik[1]]);
});

// ---------- La sauvegarde ----------

test('Sauvegarde : la montre fait l’aller-retour ; une valeur abîmée est ignorée', () => {
  const e = toutRecevoir(lireMessage(neuve(), 'accueil'), faits({ victoires: 2, malik: 1, rival: { perso: 'rival-montagne', lieu: 'sur l’Île Montagne' } }));
  assert.deepEqual(lireMontre(JSON.parse(JSON.stringify(e))), e);
  assert.equal(lireMontre(null), undefined);
  assert.equal(lireMontre('montre'), undefined);
  assert.equal(lireMontre({}), undefined);
  const abime = lireMontre({ recue: 'hier', messages: [{ cle: 'ok', texte: 'malik', de: 'malik', jour: J, lu: 1, version: -4 }, { cle: 'x y', texte: 'malik', de: 'malik' }, 7, null, { cle: 'a', texte: 'b' }], partis: { bon: J, 'mau vais': J, long: 'x'.repeat(40) } })!;
  assert.equal(abime.recue, '');
  assert.deepEqual(abime.messages, [{ cle: 'ok', texte: 'malik', version: 0, de: 'malik', jour: J, lu: false }]);
  assert.deepEqual(abime.partis, { bon: J });
});

test('Sauvegarde : un correspondant ou un texte ajouté par une version plus récente est gardé, pas effacé', () => {
  const futur = { recue: J, messages: [{ cle: 'arbitre@1', texte: 'arbitre-salut', version: 2, de: 'arbitre', jour: J, lu: false }], partis: { 'arbitre@1': J } };
  const lu = lireMontre(futur)!;
  assert.deepEqual(JSON.parse(JSON.stringify(lu)), futur);
  assert.equal(conversationsMontre(lu)[0].nom, 'arbitre');
  assert.deepEqual(sceneMessage(lu.messages[0]), []);
});

test('Sauvegarde : une collection sans montre reste sans montre ; avec, elle est relue ; les champs inconnus restent gardés', () => {
  const c = nouvelleCollection();
  assert.equal(c.montre, undefined);
  assert.equal(depuisSauvegarde(JSON.parse(JSON.stringify(c))).montre, undefined);
  const e = neuve();
  const relu = depuisSauvegarde({ ...JSON.parse(JSON.stringify(c)), montre: e, champDuFutur: { a: 1 } });
  assert.deepEqual(relu.montre, e);
  assert.deepEqual(JSON.parse(JSON.stringify(relu)).champDuFutur, { a: 1 });
});
