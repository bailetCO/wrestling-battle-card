// « Sur les traces de Cocoach » : les 20 missions de Saint-Barth (src/moteur/traces.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ANCIENNES_SUIVIES, MISSIONS, NB_MISSIONS, REGLES, aLeQuad, avancerTraces, convertirTraces, faitsTracesVides, lireTraces,
  noterFaitTraces, parlerTraces, sbhFini, tracesVides, versCible, vueTraces, type EtatTraces, type FaitsTraces,
  faitsMontreVides, missionPrincipale, secondairesDisponibles,
} from '../src/moteur';
import { LIEUX } from '../src/monde/lieux';
import { ETAPES } from '../src/page/histoire';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';

const elements = new Set(Object.values(LIEUX).flatMap((l) => l.objets.map((o) => o.id)));
const ALIAS = new Set(['ludo', 'rival', 'darius']);
const f = (x: Partial<FaitsTraces> = {}): FaitsTraces => ({ ...faitsTracesVides(), surIle: true, ...x });
const a = (n: number, pas = 0, x: Partial<EtatTraces> = {}): EtatTraces => ({ ...tracesVides(), mission: n, pas, ...x });

test('Traces : 21 missions numérotées de 0 à 20, en 5 actes, une prime chacune', () => {
  assert.equal(NB_MISSIONS, 21);
  MISSIONS.forEach((m, i) => { assert.equal(m.n, i); assert.ok(m.pas.length >= 1); });
  assert.equal(REGLES.traces.primes.length, NB_MISSIONS);
  assert.deepEqual([...new Set(MISSIONS.map((m) => m.acte))], [0, 1, 2, 3, 4, 5]);
});

test('Traces : textes courts, personnages et cibles présents dans le monde, joignables depuis l’île', () => {
  for (const m of MISSIONS) for (const p of m.pas) {
    assert.ok(p.objectif.length <= REGLES.montre.bulleMax, `${m.titre} : objectif trop long`);
    const dialogue = p.dialogue ?? [];
    assert.ok(dialogue.length <= REGLES.montre.repliquesMax, `${m.titre} : dialogue trop long`);
    for (const r of dialogue) {
      assert.ok(r.texte.length <= REGLES.montre.bulleMax, `${m.titre} : « ${r.texte} » trop long`);
      assert.ok(ALIAS.has(r.qui) || elements.has(r.qui), `${m.titre} : ${r.qui} absent du monde`);
    }
    const ou = p.type === 'parler' ? p.perso : p.cible;
    if (!ou || ALIAS.has(ou)) continue;
    if (ou.startsWith('gardien:')) { assert.ok((REGLES.ponts as Record<string, unknown>)[ou.slice(8)], ou); continue; }
    assert.ok(elements.has(ou), `${m.titre} : ${ou} absent du monde`);
    assert.ok(versCible(ou, LIEUX, 'ile'), `${m.titre} : aucun chemin vers ${ou}`);
  }
});

test('Traces : les anciennes quêtes demandées existent dans l’ancienne histoire', () => {
  for (const id of ANCIENNES_SUIVIES) assert.ok(ETAPES.some((e) => e.id === id), id);
});

test('Traces : un pas « faire » réussi passe tout seul, un dialogue attend le joueur', () => {
  // Mission 0 : arrivé sur l'île → mission 1 (Quentin), qui attend qu'on lui parle.
  let r = avancerTraces(a(0), f());
  assert.equal(r.etat.mission, 1);
  assert.deepEqual(r.finies.map((x) => x.n), [0]);
  assert.equal(avancerTraces(r.etat, f({ victoires: 5 })).etat.mission, 1);
  // Le joueur parle à quelqu'un d'autre : rien.
  assert.equal(parlerTraces(r.etat, 'club-malik', f()), null);
  const q = parlerTraces(r.etat, 'quentin', f())!;
  assert.equal(q.dialogue.length, 3);
  assert.equal(q.avancee.etat.mission, 2);
  assert.deepEqual(q.avancee.finies, [{ n: 1, titre: 'Le champion de la place', pieces: REGLES.traces.primes[1] }]);
  // Le premier combat déjà gagné : la tâche passe, il reste à raconter sa victoire à Darius (signe « ? »).
  r = avancerTraces(q.avancee.etat, f({ victoires: 1 }));
  assert.deepEqual([r.etat.mission, r.etat.pas], [2, 1]);
  assert.equal(vueTraces(r.etat)!.rendre, true);
  assert.equal(vueTraces(r.etat)!.perso, 'club-darius');
});

test('Traces : ponts, objet caché, visite, Rival, ancienne quête', () => {
  assert.equal(avancerTraces(a(4), f({ pontsLibres: ['pont-montagne'] })).etat.mission, 5);
  assert.equal(vueTraces(a(4), { 'gardien:pont-montagne': 'fantome-tengiz' })!.cible, 'fantome-tengiz');
  // L'objet caché : seulement quand c'est son tour.
  assert.equal(parlerTraces(a(5, 0), 'montagne-trace', f()), null);
  const t = parlerTraces(a(5, 1), 'montagne-trace', f())!;
  assert.ok(t.dialogue.length > 0);
  assert.deepEqual([t.avancee.etat.mission, t.avancee.etat.pas], [5, 2]);
  assert.equal(vueTraces(a(5, 1))!.perso, null, 'pas de signe sur un objet caché');
  assert.equal(avancerTraces(a(9), f({ visites: ['newyork'] })).etat.mission, 10);
  // Le Rival : une NOUVELLE victoire contre Enzo, comptée depuis le début de la mission.
  const debut = avancerTraces(a(15, 2), f({ rival: 2 }));
  const rival = parlerTraces(a(15, 2), 'forge-forgeron', f({ rival: 2 }))!.avancee.etat;
  assert.equal(debut.etat.mission, 15);
  assert.deepEqual([rival.mission, rival.repere], [16, 2]);
  assert.equal(avancerTraces(rival, f({ rival: 2 })).etat.mission, 16);
  assert.equal(avancerTraces(rival, f({ rival: 3 })).etat.mission, 17);
  // Une ancienne quête réussie pendant la partie est retenue.
  assert.equal(avancerTraces(a(11, 1), f()).etat.mission, 11);
  assert.equal(avancerTraces(noterFaitTraces(a(11, 1), 'fusion'), f()).etat.mission, 12);
  assert.equal(avancerTraces(a(11, 1), f({ anciennes: ['fusion'] })).etat.mission, 12);
});

test('Traces : le quad, Ludo, la fin (bientôt), ce qui s’ouvre', () => {
  assert.equal(aLeQuad(a(15)), false);
  assert.equal(aLeQuad(a(16)), true);
  assert.equal(vueTraces(a(15, 1), { ludo: 'etal-ile' })!.cible, 'etal-ile');
  assert.ok(parlerTraces(a(15, 1), 'etal-ile', f(), { ludo: 'etal-ile' }));
  assert.equal(avancerTraces(a(19), f({ victoires: 99 })).etat.mission, 19);
  assert.equal(sbhFini(a(19)), false);
  assert.equal(sbhFini(a(21)), true);
  assert.equal(vueTraces(a(21)), null);
  const r = avancerTraces(a(6, 1), f({ anciennes: ['club'], pontsLibres: ['pont-competition'] }));
  assert.equal(r.etat.mission, 8);
  assert.deepEqual(r.ouverts, ['tournois']);
});

test('Traces : un joueur converti ne retouche pas la prime d’une tâche déjà faite', () => {
  const c = convertirTraces({ etape: 12, victoires: 30 });
  assert.deepEqual([c.mission, c.converti], [1, true]);
  assert.deepEqual([convertirTraces({ etape: 0, victoires: 0 }).mission, convertirTraces({ etape: 0, victoires: 0 }).converti], [0, false]);
  // Mission 3 (Eric) : le dialogue est neuf, mais le style était déjà réglé.
  const fin2 = parlerTraces({ ...c, mission: 2, pas: 1 }, 'club-darius', f({ victoires: 30, anciennes: ['deck'] }))!;
  assert.equal(fin2.avancee.finies[0].pieces, REGLES.traces.primes[2]);
  assert.equal(fin2.avancee.etat.sansPrime, true);
  const fin3 = parlerTraces(fin2.avancee.etat, 'vestiaire-gardien', f({ victoires: 30, anciennes: ['deck'] }))!;
  assert.deepEqual(fin3.avancee.finies.map((x) => [x.n, x.pieces]), [[3, 0]]);
  // Un joueur neuf, lui, la reçoit.
  const neuf = parlerTraces(a(3), 'vestiaire-gardien', f({ anciennes: ['deck'] }))!;
  assert.deepEqual(neuf.avancee.finies.map((x) => [x.n, x.pieces]), [[3, REGLES.traces.primes[3]]]);
});

test('Traces : sauvegarde (bornes, champs inconnus gardés, conversion)', () => {
  assert.equal(lireTraces(null), undefined);
  const e = lireTraces({ mission: 999, pas: -3, faits: ['fusion', 3, 'toucher:montagne-trace', '<b>'], converti: 'oui', futur: { x: 1 }, __proto__: { y: 1 } })!;
  assert.equal(e.mission, REGLES.traces.missionMax);
  assert.equal(e.pas, 0);
  assert.deepEqual(e.faits, ['fusion', 'toucher:montagne-trace']);
  assert.equal(e.converti, false);
  assert.deepEqual(e.futur, { x: 1 });
  // Une vieille sauvegarde sans traces : convertie (déjà sur l'île), puis relue à l'identique.
  const c = nouvelleCollection();
  c.histoire.etape = 8; c.victoires = 12;
  const b = JSON.parse(JSON.stringify(c));
  delete b.traces;
  const lue = depuisSauvegarde(b);
  assert.equal(lue.traces?.mission, 1);
  assert.equal(lue.traces?.converti, true);
  assert.equal(depuisSauvegarde(JSON.parse(JSON.stringify({ ...lue, traces: { ...lue.traces, mission: 7, nouveau: 'x' } }))).traces?.nouveau, 'x');
  assert.equal(nouvelleCollection().traces?.mission ?? 0, 0);
});

test('Traces : la mission principale suit Saint-Barth ; l’ancienne histoire devient une Leçon secondaire', () => {
  const histoire = { id: 'fusion', titre: 'Montée en puissance', objectif: 'Faire ta première fusion' };
  const vue = vueTraces(a(2, 1))!;
  const p = missionPrincipale({ victoires: 3, histoire, traces: vue });
  assert.deepEqual([p.id, p.titre, p.cible, p.rendre], ['sbh:2', 'Le premier combat', 'club-darius', true]);
  // Saint-Barth fini : la Route des Nations.
  assert.equal(missionPrincipale({ victoires: 3, histoire, traces: null }).cible, REGLES.montre.cibles.route);
  const f = { ...faitsMontreVides(), victoires: 3, histoire };
  const lecon = secondairesDisponibles({ ...f, traces: vue }).find((m) => m.id === 'lecon:fusion')!;
  assert.equal(lecon.titre, 'Leçon : Montée en puissance');
  assert.equal(lecon.cible, REGLES.montre.histoire.fusion);
  assert.equal(secondairesDisponibles(f).some((m) => m.id.startsWith('lecon:')), false, 'sans les missions : pas de leçon');
});

// ---------- Étape 3 : la fin de Saint-Barth (Corentin, 13/12/2026) ----------
import { bunkerOuvertTraces, epreuveCocoach, faitCocoach } from '../src/moteur';
import { championsPasseport, pagesCarnetWatw, recompenseChampion, sommetRecu } from '../src/page/traces';

test('Traces : le bunker s’ouvre après le cocotier tombé ; Cocoach teste au niveau Légendaire, puis Champion du Monde', () => {
  assert.equal(bunkerOuvertTraces(a(18)), false);
  assert.equal(bunkerOuvertTraces(a(19)), true);
  // Mission 19 : on parle à Cocoach, puis l'épreuve (niveau 3), qui ne passe qu'avec la victoire au bunker.
  let e = a(19);
  assert.equal(epreuveCocoach(e), null);
  const r = parlerTraces(e, 'bunker-coco', f());
  assert.ok(r && r.dialogue.length >= 2);
  e = r!.avancee.etat;
  assert.equal(epreuveCocoach(e), 3);
  assert.equal(vueTraces(e)!.perso, 'bunker-coco');
  assert.equal(avancerTraces(e, f()).etat.mission, 19);
  // Mission 20 : battu au niveau 3, on revient voir Cocoach (« ? »), puis le combat de champion (niveau 4).
  const apres19 = avancerTraces(noterFaitTraces(e, faitCocoach(3)), f());
  assert.equal(apres19.etat.mission, 20);
  assert.deepEqual(apres19.finies.map((m) => m.n), [19]);
  assert.ok(apres19.finies[0].pieces > 0);
  assert.equal(vueTraces(apres19.etat)!.rendre, true);
  const r20 = parlerTraces(apres19.etat, 'bunker-coco', f())!;
  assert.equal(epreuveCocoach(r20.avancee.etat), 4);
  // Le combat de champion gagné : le dernier dialogue (le carnet, avec son image), puis Saint-Barth est fini.
  const champion = avancerTraces(noterFaitTraces(r20.avancee.etat, faitCocoach(4)), f()).etat;
  const fin = parlerTraces(champion, 'bunker-coco', f())!;
  assert.equal(fin.image, 'carnet-watw');
  assert.ok(fin.dialogue.some((x) => /Rio/.test(x.texte)));
  assert.equal(sbhFini(fin.avancee.etat), true);
  assert.deepEqual(fin.avancee.finies.map((m) => m.n), [20]);
  assert.equal(vueTraces(fin.avancee.etat), null);
});

test('Traces : un joueur qui avait déjà battu Cocoach dans l’ancienne histoire passe l’épreuve, mais revoit Cocoach', () => {
  const e = parlerTraces(a(19), 'bunker-coco', f())!.avancee.etat;
  const av = avancerTraces(e, f({ anciennes: ['rival-legendaire'] }));
  assert.equal(av.etat.mission, 20);
  assert.equal(pasDeType(av.etat), 'parler');
  // Aucune mission n'attend plus « bientôt ».
  assert.ok(MISSIONS.every((m) => m.pas.every((p) => p.type !== 'faire' || p.tache.type !== 'bientot')));
});
const pasDeType = (e: EtatTraces) => MISSIONS[e.mission].pas[e.pas].type;

test('Traces : le champion de Saint-Barth reçoit la récompense de « Le sommet » une seule fois, le tampon et le carnet', () => {
  const c = nouvelleCollection();
  c.traces = a(20, 2);
  assert.equal(pagesCarnetWatw(c), null);
  assert.deepEqual(championsPasseport(c), []);
  c.traces = a(NB_MISSIONS);
  const avant = c.aOuvrir.length;
  assert.equal(recompenseChampion(c, () => 0), true);
  assert.equal(c.aOuvrir.length, avant + 1);
  assert.equal(c.aOuvrir.at(-1)!.boosters.length, 2);
  assert.equal(sommetRecu(c), true);
  assert.equal(recompenseChampion(c, () => 0), false);
  assert.equal(c.aOuvrir.length, avant + 1);
  assert.deepEqual(championsPasseport(c), ['sbh']);
  const pages = pagesCarnetWatw(c)!;
  assert.equal(pages.length, REGLES.traces.carnet.pages.length);
  assert.deepEqual(pages.filter((p) => p.remplie).map((p) => p.id), ['sbh']);
  assert.ok(pages[0].anecdote);
  // Déjà reçue par l'ancienne quête « Le sommet » : rien de plus.
  const d = nouvelleCollection();
  d.traces = a(NB_MISSIONS);
  d.histoire.etape = ETAPES.length;
  assert.equal(recompenseChampion(d, () => 0), false);
});

test('Missions : les 5 lutteurs de l’Île des Lutteurs deviennent une quête secondaire', () => {
  const l = secondairesDisponibles({ ...faitsMontreVides(), victoires: 3, traces: null, ileLutteurs: { perso: 'fantome-x', reste: 4 } } as Parameters<typeof secondairesDisponibles>[0]);
  const m = l.find((x) => x.id === 'ile-lutteurs');
  assert.ok(m && m.cible === 'fantome-x' && /encore 4/.test(m.texte));
});
