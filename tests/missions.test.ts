// Le guidage « comme Pokémon » (Corentin, 12/12/2026 ; règles : src/moteur/missions.ts ; chiffres : REGLES.missions ;
// doc : docs/monde-ouvert/histoire-guidee.md, partie 2). Un test par règle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MOTS_MISSIONS, REGLES, basculerRubanMission, lireRubanMission, voirRubanMission, vueRubanMission, SECONDAIRES_MISSIONS, faitsMontreVides, lireMissions, missionPrincipale, missionsVides, nePlusSuivre, pastillesMonde, secondairesDisponibles,
  secondairesSuivies, signesMissions, suivreMission, versCible, type FaitsMissions, type Mission,
} from '../src/moteur';
import { LIEUX } from '../src/monde/lieux';
import { ETAPES } from '../src/page/histoire';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';

const R = REGLES.missions;
const faits = (f: Partial<FaitsMissions> = {}): FaitsMissions => ({ ...faitsMontreVides(), victoires: 3, ...f });
const histoire = { id: 'fusion', titre: 'Montée en puissance', objectif: 'Faire ta première fusion' };
// Un monde chargé de quêtes secondaires (plus de 3).
const charge = faits({
  histoire, malik: 2, quete: { texte: 'gagner 2 combats', reste: 2 }, maman: true, rival: { perso: 'rival-montagne', lieu: 'sur l’Île Montagne' },
  gardien: { perso: 'pont-montagne-tengiz', nom: 'Tengiz', ile: 'l’Île Montagne' }, defi: { perso: 'defi', adversaire: 'Ivan' },
});
const elements = new Set(Object.values(LIEUX).flatMap((l) => l.objets.map((o) => o.id)));

// ---------- La mission principale ----------

test('Une seule mission principale : premier combat, puis l’histoire, sinon la Route des Nations', () => {
  assert.equal(missionPrincipale(faits({ victoires: 0, histoire })).cible, 'club-malik');
  const m = missionPrincipale(faits({ histoire }));
  assert.equal(m.type, 'principale');
  assert.equal(m.titre, 'Montée en puissance'); // le mot « Histoire : » ne sert plus : l'étoile dorée le dit
  assert.equal(m.cible, 'forge-enclume');
  assert.equal(missionPrincipale(faits()).cible, 'nations-entree');
});

test('Rien ne remplace la mission principale : colis, récompenses, Noël, Championnat deviennent des pastilles', () => {
  const f = faits({ histoire, cadeau: true, recompenses: 2, tournoiNoel: 'combat', championnat: 3 });
  assert.equal(missionPrincipale(f).titre, 'Montée en puissance');
  const p = pastillesMonde(f);
  assert.deepEqual(p.map((x) => x.id), ['cadeau', 'recompense', 'noel', 'championnat']);
  assert.equal(p[0].cible, 'lettres');
  assert.equal(p[1].nombre, 2);
  assert.match(p[1].court, /2 récompenses/);
  assert.match(p[3].court, /3 duels/);
  assert.deepEqual(pastillesMonde(faits()), []);
  assert.match(pastillesMonde(faits({ tournoiNoel: 'inscription' }))[0].court, /inscris-toi/);
  for (const x of p) assert.ok(elements.has(x.cible), `${x.id} : ${x.cible} n'est pas dans le monde`);
});

test('Chaque mission principale vise un personnage ou un lieu du monde, jamais un menu (toutes les étapes de l’histoire)', () => {
  const cibles = [missionPrincipale(faits({ victoires: 0 })), missionPrincipale(faits()),
    ...ETAPES.map((e) => missionPrincipale(faits({ histoire: { id: e.id, titre: e.titre, objectif: e.objectif } })))];
  for (const m of cibles) {
    assert.ok(m.cible, `${m.titre} n'a pas de cible`);
    assert.ok(elements.has(m.cible!), `${m.titre} : ${m.cible} n'est pas un élément du monde`);
    assert.ok(versCible(m.cible, LIEUX, 'ile'), `${m.titre} : aucun chemin depuis l'île`);
  }
});

// ---------- Les quêtes secondaires ----------

test('Secondaires disponibles : chacune a un titre, un texte et (sauf une quête mystère en cours) une cible du monde', () => {
  const d = secondairesDisponibles(charge);
  assert.deepEqual(d.map((m) => m.id), ['pont:pont-montagne-tengiz', 'malik', 'quete-jour', 'defi', 'maman', 'rival']);
  for (const m of d) {
    assert.equal(m.type, 'secondaire');
    assert.ok(m.titre && m.texte && !/\{/.test(m.titre + m.texte), m.id);
  }
  assert.match(d.find((m) => m.id === 'malik')!.texte, /encore 2 victoires payées/);
  assert.match(d.find((m) => m.id === 'quete-jour')!.texte, /^Gagner 2 combats \(encore 2\)\./);
  assert.match(d[0].texte, /Tengiz garde le pont de l’Île Montagne/);
  // Avant le premier combat gagné : aucune secondaire (Malik est alors la mission principale).
  assert.deepEqual(secondairesDisponibles({ ...charge, victoires: 0 }), []);
  // Les cibles fixes existent dans le monde.
  for (const m of secondairesDisponibles(faits({ malik: 1, quete: { texte: 'x', reste: 1 }, maman: true }))) assert.ok(elements.has(m.cible!), m.id);
});

test('La quête mystère : proposée (« ! » argenté), en cours (sans cible), réussie (« ? » : à rendre), toujours en tête', () => {
  const proposee = secondairesDisponibles(faits({ malik: 1, mystere: { etat: 'proposee', perso: 'facteur', id: 'q1', titre: 'Le colis' } }));
  assert.equal(proposee[0].id, 'mystere:q1');
  assert.equal(proposee[0].cible, 'facteur');
  const enCours = secondairesDisponibles(faits({ mystereEnCours: { id: 'q1', titre: 'Le colis', objectif: 'Gagner 3 combats', perso: 'facteur' } }))[0];
  assert.equal(enCours.cible, null);
  assert.equal(enCours.texte, 'Gagner 3 combats.');
  const reussie = secondairesDisponibles(faits({ mystere: { etat: 'reussie', perso: 'facteur', id: 'q1', titre: 'Le colis' } }))[0];
  assert.equal(reussie.rendre, true);
  assert.equal(signesMissions(null, [reussie]).facteur, 'rendre');
});

test('3 secondaires suivies au plus ; sans choix du joueur, le jeu suit les premières disponibles', () => {
  const d = secondairesDisponibles(charge);
  assert.equal(R.suiviesMax, 3);
  assert.deepEqual(secondairesSuivies(undefined, d).map((m) => m.id), ['pont:pont-montagne-tengiz', 'malik', 'quete-jour']);
  assert.deepEqual(secondairesSuivies(missionsVides(), []), []);
});

test('Suivre et ne plus suivre : les choix du joueur passent en tête, une quête retirée ne revient pas d’office', () => {
  const d = secondairesDisponibles(charge); // pont, malik, quete-jour, defi, maman, rival
  assert.equal(suivreMission(undefined, 'nimporte', d), 'inconnue');
  let e = suivreMission(undefined, 'rival', d);
  assert.ok(typeof e === 'object');
  assert.deepEqual(secondairesSuivies(e, d).map((m) => m.id), ['rival', 'pont:pont-montagne-tengiz', 'malik']); // les places restantes : suivies d'office
  e = nePlusSuivre(e, 'malik', d);
  assert.deepEqual(secondairesSuivies(e, d).map((m) => m.id), ['rival', 'pont:pont-montagne-tengiz', 'quete-jour']); // Malik écarté ne revient pas
  for (const id of ['maman', 'defi']) { const x = suivreMission(e, id, d); assert.ok(typeof x === 'object'); e = x; }
  assert.deepEqual(secondairesSuivies(e, d).map((m) => m.id), ['rival', 'maman', 'defi']);
  assert.equal(suivreMission(e, 'quete-jour', d), 'plein'); // 3 choisies : il faut en retirer une
  assert.equal(suivreMission(e, 'rival', d), e); // déjà suivie : rien ne change
  // Malik revient s'il est choisi à nouveau (il n'est plus écarté).
  const re = suivreMission(nePlusSuivre(e, 'rival', d), 'malik', d);
  assert.ok(typeof re === 'object' && !re.ecartees.includes('malik'));
  // Une quête choisie qui se termine (plus disponible) laisse sa place à la suivante.
  assert.deepEqual(secondairesSuivies(e, d.filter((m) => m.id !== 'rival')).map((m) => m.id), ['maman', 'defi', 'pont:pont-montagne-tengiz']);
});

// ---------- Les signes au-dessus des têtes ----------

test('Signes : « ! » doré pour la principale, « ! » argenté pour une secondaire suivie, « ? » pour une mission à rendre', () => {
  const p: Mission = { id: 'p', type: 'principale', titre: 'P', texte: '', cible: 'club-malik' };
  const s1: Mission = { id: 's1', type: 'secondaire', titre: 'S', texte: '', cible: 'maman-coco' };
  const s2: Mission = { id: 's2', type: 'secondaire', titre: 'S', texte: '', cible: 'club-malik' }; // même personne que la principale
  const r: Mission = { id: 'r', type: 'secondaire', titre: 'R', texte: '', cible: 'facteur', rendre: true };
  const enCours: Mission = { id: 'm', type: 'secondaire', titre: 'M', texte: '', cible: null, perso: null };
  assert.deepEqual(signesMissions(p, [s1, s2, r, enCours], ['porte-club']), { 'club-malik': 'principale', 'maman-coco': 'secondaire', facteur: 'rendre', 'porte-club': 'principale' });
  // Le « ? » passe avant tout.
  assert.equal(signesMissions(p, [{ ...r, cible: 'club-malik' }])['club-malik'], 'rendre');
  assert.deepEqual(signesMissions(null, []), {});
});

// ---------- Les textes ----------

test('Textes du guidage : courts, sans accolade oubliée, sans parler d’onglet ni de menu', () => {
  for (const t of Object.values(MOTS_MISSIONS)) assert.doesNotMatch(t, /\bmenus?\b|onglet/i, t);
  for (const t of Object.values(SECONDAIRES_MISSIONS)) {
    assert.ok(t.titre.length <= 40, t.titre);
    assert.doesNotMatch(t.texte, /\bmenus?\b|onglet/i, t.texte);
  }
});

// ---------- La sauvegarde ----------

test('Sauvegarde : lue avec des valeurs sûres et bornées ; une valeur abîmée est ignorée', () => {
  assert.equal(lireMissions(undefined), undefined);
  assert.equal(lireMissions('x'), undefined);
  assert.equal(lireMissions([1]), undefined);
  const e = lireMissions({ suivies: ['malik', 'malik', 3, '<b>', 'rival'], ecartees: Array.from({ length: 99 }, (_, i) => `q${i}`), replie: 'oui' })!;
  assert.deepEqual(e.suivies, ['malik', 'rival']);
  assert.equal(e.ecartees.length, R.ecarteesMax);
  assert.equal(e.replie, false);
  assert.equal(lireMissions({ replie: true })!.replie, true);
});

test('Sauvegarde : un champ ajouté par une version plus récente est gardé, pas effacé (garderInconnus)', () => {
  const e = lireMissions({ suivies: ['malik'], principale: { id: 'sbh-3', etape: 2 }, __proto__: { pirate: 1 } })!;
  assert.deepEqual(e.principale, { id: 'sbh-3', etape: 2 });
  assert.equal((e as Record<string, unknown>).pirate, undefined);
  // Dans la collection entière : l'aller-retour garde le guidage, et ce qu'il ne connaît pas.
  const c = nouvelleCollection();
  const brut = JSON.parse(JSON.stringify({ ...c, missions: { suivies: ['rival'], ecartees: ['malik'], replie: true, futur: [1, 2] }, champFutur: 'ok' }));
  const relue = depuisSauvegarde(brut);
  assert.deepEqual(relue.missions?.suivies, ['rival']);
  assert.deepEqual(relue.missions?.futur, [1, 2]);
  assert.equal((relue as unknown as Record<string, unknown>).champFutur, 'ok');
  assert.equal(depuisSauvegarde(JSON.parse(JSON.stringify(c))).missions, undefined);
});

test('Ruban de mission : l\'étoile le range et le déplie, une nouvelle mission se montre dépliée une fois', () => {
  const vide = lireRubanMission(null);
  assert.deepEqual(vueRubanMission(vide, 'sbh:1'), { rangee: false, nouvelle: false }); // au départ : déplié
  const rangee = basculerRubanMission(vide, 'sbh:1', false); // l'étoile touchée : rangé
  assert.deepEqual(vueRubanMission(rangee, 'sbh:1'), { rangee: true, nouvelle: false });
  assert.deepEqual(vueRubanMission(lireRubanMission(JSON.parse(JSON.stringify(rangee))), 'sbh:1').rangee, true); // gardé
  // Une nouvelle mission : dépliée une fois, puis vue, et le ruban se range de nouveau.
  assert.deepEqual(vueRubanMission(rangee, 'sbh:2'), { rangee: false, nouvelle: true });
  const vue = voirRubanMission(rangee, 'sbh:2');
  assert.deepEqual(vueRubanMission(vue, 'sbh:2'), { rangee: true, nouvelle: false });
  // Retouchée : dépliée, et elle le reste pour les missions suivantes.
  const depliee = basculerRubanMission(vue, 'sbh:2', true);
  assert.deepEqual(vueRubanMission(depliee, 'sbh:3'), { rangee: false, nouvelle: false });
  // Illisible : déplié ; un champ inconnu (version plus récente) est gardé.
  assert.equal(lireRubanMission({ rangee: 'oui' }).rangee, false);
  assert.equal((basculerRubanMission(lireRubanMission({ rangee: true, futur: 1 }), 'x', true) as unknown as { futur: number }).futur, 1);
  assert.ok(REGLES.orEmail.mission.nouvelleS > 0);
});
