// Combat entre amis : deux joueurs simulés, reliés par une salle en mémoire.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { actionsJouables } from '../src/moteur/combat';
import { creerHasard } from '../src/moteur/hasard';
import { REGLES, trouverLutteur } from '../src/moteur/config';
import { Duel, coder, coderSequence, decoder, decoderSequence, resume, type Presence, type Salle } from '../src/page/enligne';
import { sequenceOrdinateur } from '../src/moteur/enchainement';

function salleMemoire() {
  const presences = new Map<string, Presence>();
  const ecouteurs = new Map<string, Set<() => void>>();
  const prevenir = (sauf: string) => {
    for (const [id, fs] of ecouteurs) if (id !== sauf) for (const f of fs) queueMicrotask(f);
  };
  return (id: string): Salle => {
    ecouteurs.set(id, new Set());
    return {
      publier(p) { presences.set(id, JSON.parse(JSON.stringify(p))); prevenir(id); },
      pairs: () => [...presences.entries()].filter(([k]) => k !== id).map(([peer, presence]) => ({ peer, presence: presence as unknown as Record<string, unknown> })),
      surChangement(fn) { ecouteurs.get(id)!.add(fn); return () => ecouteurs.get(id)!.delete(fn); },
      connecte: () => true,
      quitter() { presences.delete(id); prevenir(id); },
    };
  };
}

const attendre = (ms = 2) => new Promise((r) => setTimeout(r, ms));
// Attend qu'une condition soit vraie (au plus `max` ms) : robuste même si l'ordinateur est chargé.
async function attendreQue(cond: () => boolean, max = 60000) {
  const fin = Date.now() + max;
  while (!cond() && Date.now() < fin) await attendre(1);
}

// Diagnostic (28/11/2026) : sur GitHub, un combat entre amis simulé reste parfois bloqué (rare, jamais
// reproduit sur une autre machine). Quand ça arrive, on écrit l'état des deux joueurs dans le journal.
function etatDuel(nom: string, d: Duel): string {
  const v = d.vue as unknown as Record<string, unknown>;
  const e = d.vue.etat;
  const champs = ['phase', 'aChoisir', 'monChoix', 'maSequence', 'initiative', 'pileOuFace', 'amiPresent', 'enchainement', 'infini', 'rapide'];
  return `${nom} : ${JSON.stringify(Object.fromEntries(champs.map((k) => [k, v[k] ?? null])))} tour=${e?.tourGlobal ?? '-'} periode=${e?.periode ?? '-'} tours=${d.vue.tours.length}`;
}
async function attendreFin(a: Duel, b: Duel, partie: number | string) {
  await attendreQue(() => a.vue.phase === 'fin' && b.vue.phase === 'fin');
  if (a.vue.phase !== 'fin' || b.vue.phase !== 'fin') console.log(`BLOCAGE partie ${partie}\n${etatDuel('hôte', a)}\n${etatDuel('invité', b)}`);
}

// Un joueur automatique : choisit au hasard, garde ou change avec l'initiative, annonce au hasard.
// Il réagit à chaque changement, et vérifie aussi régulièrement s'il doit jouer : ainsi, même si
// un changement passe inaperçu quand l'ordinateur est chargé, la partie ne reste jamais bloquée.
// sansFuite : le joueur ne joue jamais la Fuite stratégique (qui finit par une disqualification).
function joueurAuto(d: Duel, graine: number, sansFuite = false) {
  const h = creerHasard(graine);
  const stats = { initiatives: 0, faces: 0 };
  let occupe = false;
  let dernier = ''; // ce à quoi il a déjà répondu (pas de double réponse)
  const agir = () => {
    occupe = false;
    const vv = d.vue;
    if (vv.phase !== 'combat' || !vv.etat) return;
    const cle = `${vv.etat.tourGlobal}:${vv.aChoisir}:${vv.initiative}:${vv.pileOuFace}`;
    if (cle === dernier) return;
    if (vv.aChoisir || vv.initiative || vv.pileOuFace) dernier = cle;
    {
      {
        if (vv.aChoisir) {
          const jouables = actionsJouables(vv.etat, vv.moi).filter((x) => !sansFuite || x !== 'fuite');
          const c = jouables.length ? { action: jouables[Math.floor(h() * jouables.length)] } : { action: 'lutte' as const };
          d.jouer(c);
        } else if (vv.initiative) {
          stats.initiatives++;
          const jouables = actionsJouables(vv.etat, vv.moi);
          d.decider(h() < 0.5 && vv.monChoix ? vv.monChoix : { action: jouables[0] ?? 'lutte' });
        } else if (vv.pileOuFace) {
          stats.faces++;
          d.annoncer(h() < 0.5 ? 'pile' : 'face');
        }
      }
    }
  };
  d.surVue(() => {
    if (occupe) return;
    occupe = true;
    queueMicrotask(agir);
  });
  const veille = setInterval(() => {
    if (d.vue.phase === 'fin') clearInterval(veille);
    else if (!occupe) agir();
  }, 20);
  veille.unref?.();
  return stats;
}

test('codage des choix aller-retour', () => {
  for (const c of [{ action: 'double_jambe' as const, speciale: true }, { action: 'feinte' as const, speciale: false }, { action: 'lutte' as const }]) {
    assert.deepEqual(decoder(coder(c)), c);
  }
});

test('deux amis jouent des combats complets et voient exactement le même combat', async (t) => {
  // Le numéro de combat est tiré par l'hôte avec Math.random : on le rend rejouable ici, sinon
  // une série de combats sans aucun pile ou face fait échouer le test au hasard (vu sur GitHub
  // le 29/11/2026, mise en ligne de la 0.35.1).
  const hasardNumeros = creerHasard(2026);
  t.mock.method(Math, 'random', () => hasardNumeros());
  let initiatives = 0, faces = 0;
  // Au moins 12 combats, et on continue (40 au plus) tant qu'on n'a pas vu de pile ou face et
  // d'initiative : ils dépendent du hasard du combat.
  for (let partie = 0; partie < 40 && (partie < 12 || faces === 0 || initiatives === 0); partie++) {
    const salle = salleMemoire();
    const a = new Duel(salle('a'), 'hote');
    const b = new Duel(salle('b'), 'invite');
    const sa = joueurAuto(a, partie * 2 + 1);
    const sb = joueurAuto(b, partie * 2 + 2);
    await attendre();
    a.choisirLutteur(['usa', 'japon', 'europe-technicien', 'russie-contre'][partie % 4], undefined);
    b.choisirLutteur(['afrique', 'europe', 'japon-contre', 'usa-defenseur'][partie % 4], undefined);
    await attendreQue(() => a.vue.phase === 'fin' && b.vue.phase === 'fin', 20000);
    assert.equal(a.vue.phase, 'fin', `partie ${partie} : l'hôte n'a pas fini`);
    assert.equal(b.vue.phase, 'fin', `partie ${partie} : l'invité n'a pas fini`);
    assert.equal(resume(a.vue.etat!), resume(b.vue.etat!));
    assert.deepEqual(a.vue.etat!.journal, b.vue.etat!.journal);
    assert.equal(a.vue.desaccord || b.vue.desaccord, false);
    initiatives += sa.initiatives + sb.initiatives;
    faces += sa.faces + sb.faces;
    a.fermer(); b.fermer();
  }
  assert.ok(faces > 0, 'au moins un pile ou face');
  assert.ok(initiatives > 0, 'au moins une initiative');
});

test('abandon : l\'ami gagne', async () => {
  const salle = salleMemoire();
  const a = new Duel(salle('a'), 'hote');
  const b = new Duel(salle('b'), 'invite');
  await attendre();
  a.choisirLutteur('usa', undefined);
  b.choisirLutteur('japon', undefined);
  await attendreQue(() => a.vue.phase === 'combat');
  assert.equal(a.vue.phase, 'combat');
  b.abandonner();
  await attendreQue(() => a.vue.phase === 'fin');
  assert.equal(a.vue.phase, 'fin');
  assert.equal(a.vue.abandon, 'ami');
});

test('revanche : nouvelle manche quand les deux la demandent', async () => {
  const salle = salleMemoire();
  const a = new Duel(salle('a'), 'hote');
  const b = new Duel(salle('b'), 'invite');
  await attendre();
  a.choisirLutteur('usa', undefined);
  b.choisirLutteur('japon', undefined);
  await attendreQue(() => a.vue.phase === 'combat' && b.vue.phase === 'combat');
  a.abandonner();
  await attendreQue(() => a.vue.phase === 'fin' && b.vue.phase === 'fin');
  a.revanche();
  b.revanche();
  await attendreQue(() => a.vue.phase === 'choix-lutteur' && b.vue.phase === 'choix-lutteur');
  assert.equal(a.vue.phase, 'choix-lutteur');
  assert.equal(b.vue.phase, 'choix-lutteur');
});

test('revanche (03/12/2026) : un 2e appui annule la demande ; un adversaire parti ne compte plus', async () => {
  const salle = salleMemoire();
  const a = new Duel(salle('a'), 'hote');
  const sb = salle('b');
  const b = new Duel(sb, 'invite');
  await attendre();
  a.choisirLutteur('usa', undefined);
  b.choisirLutteur('japon', undefined);
  await attendreQue(() => a.vue.phase === 'combat' && b.vue.phase === 'combat');
  a.abandonner();
  await attendreQue(() => a.vue.phase === 'fin' && b.vue.phase === 'fin');
  a.revanche();
  await attendreQue(() => b.vue.revancheAmi);
  assert.ok(a.vue.revancheMoi && b.vue.revancheAmi, 'demande vue par l\'adversaire');
  a.revanche();
  await attendreQue(() => !b.vue.revancheAmi);
  assert.ok(!a.vue.revancheMoi && !b.vue.revancheAmi, 'demande annulée pour les deux');
  b.revanche();
  await attendreQue(() => a.vue.revancheAmi);
  assert.equal(a.vue.phase, 'fin', 'une seule demande ne relance rien');
  b.fermer();
  await attendreQue(() => !a.vue.amiPresent);
  assert.equal(a.vue.amiPresent, false, 'adversaire parti');
  assert.equal(a.vue.revancheAmi, false, 'sa demande ne compte plus');
  assert.equal(a.vue.phase, 'fin');
});

test('reprise : un joueur qui recharge la page retrouve le combat et le termine', async () => {
  const salle = salleMemoire();
  const a = new Duel(salle('a'), 'hote');
  let sauvegardeB: Presence | null = null;
  const b = new Duel(salle('b'), 'invite', null, (p) => { sauvegardeB = JSON.parse(JSON.stringify(p)); });
  joueurAuto(a, 1);
  joueurAuto(b, 2);
  await attendre();
  a.choisirLutteur('usa', undefined);
  b.choisirLutteur('japon', undefined);
  await attendreQue(() => (b.vue.etat?.tourGlobal ?? 0) >= 6 || b.vue.phase === 'fin');
  const tourAvant = b.vue.etat!.tourGlobal;
  assert.ok(tourAvant >= 5);
  // L'invité recharge : son ancien duel disparaît, un nouveau repart de la sauvegarde.
  b.fermer();
  await attendre(2);
  const b2 = new Duel(salle('b'), 'invite', sauvegardeB);
  joueurAuto(b2, 3);
  // 02/12/2026 : attendre que le duel repris ait retrouvé le combat (2 ms ne suffisaient pas sur une
  // machine chargée : « Cannot read properties of null (reading 'tourGlobal') » sur GitHub).
  await attendreQue(() => !!b2.vue.etat);
  assert.ok(b2.vue.etat!.tourGlobal >= tourAvant - 1, 'le combat reprend où il en était');
  await attendreQue(() => a.vue.phase === 'fin' && b2.vue.phase === 'fin');
  assert.equal(b2.vue.phase, 'fin');
  assert.deepEqual(a.vue.etat!.journal, b2.vue.etat!.journal);
});

test('le style de carte choisi est transmis à l\'ami', async () => {
  const salle = salleMemoire();
  const a = new Duel(salle('a'), 'hote');
  const b = new Duel(salle('b'), 'invite');
  await attendre();
  a.choisirLutteur('usa', undefined, 2, {}, 3);
  await attendreQue(() => b.vue.amiStyle === 3);
  assert.equal(b.vue.amiStyle, 3);
  assert.equal(a.vue.monStyle, 3);
  a.fermer(); b.fermer();
});

test('combat rapide en ligne : choisi par l\'hôte, joué par les deux ; niveau de compte transmis', async () => {
  const salle = salleMemoire();
  const a = new Duel(salle('a'), 'hote', null, () => undefined, { rapide: true, niveauCompte: 4 });
  const b = new Duel(salle('b'), 'invite', null, () => undefined, { niveauCompte: 2 });
  await attendre();
  a.choisirLutteur('usa', undefined);
  b.choisirLutteur('europe', undefined);
  await attendreQue(() => !!a.vue.etat && !!b.vue.etat);
  assert.equal(b.vue.rapide, true);
  assert.equal(a.vue.etat!.rapide, true);
  assert.equal(b.vue.etat!.rapide, true);
  assert.equal(a.vue.amiNiveau, 2);
  assert.equal(b.vue.amiNiveau, 4);
  a.fermer(); b.fermer();
});

test('combat automatique en ligne : seulement si les deux le demandent, même résultat des deux côtés', async () => {
  // Les deux le demandent : fin directe, même combat.
  const salle = salleMemoire();
  const a = new Duel(salle('a'), 'hote', null, () => undefined, { niveauCompte: 10 });
  const b = new Duel(salle('b'), 'invite', null, () => undefined, { niveauCompte: 3 });
  await attendre();
  a.choisirAuto(true);
  b.choisirAuto(true);
  await attendreQue(() => a.vue.autoAmi && b.vue.autoAmi);
  a.choisirLutteur('usa', undefined);
  b.choisirLutteur('europe', undefined);
  await attendreQue(() => a.vue.phase === 'fin' && b.vue.phase === 'fin');
  assert.equal(a.vue.auto, true);
  assert.equal(b.vue.auto, true);
  assert.ok(a.vue.etat!.termine);
  assert.deepEqual(a.vue.etat!.journal, b.vue.etat!.journal);
  assert.equal(a.vue.tours.length, b.vue.tours.length);
  // Une fois le lutteur choisi, on ne peut plus changer d'avis.
  a.choisirAuto(false);
  assert.equal(a.vue.autoMoi, true);
  a.fermer(); b.fermer();

  // Un seul le demande : combat normal, tour par tour.
  const salle2 = salleMemoire();
  const c = new Duel(salle2('c'), 'hote', null, () => undefined, { niveauCompte: 5 });
  const d = new Duel(salle2('d'), 'invite', null, () => undefined, { niveauCompte: 5 });
  await attendre();
  c.choisirAuto(true);
  c.choisirLutteur('usa', undefined);
  d.choisirLutteur('europe', undefined);
  await attendreQue(() => c.vue.phase === 'combat' && d.vue.phase === 'combat');
  assert.equal(c.vue.phase, 'combat');
  assert.equal(c.vue.auto, false);
  assert.equal(d.vue.autoAmi, true);
  c.fermer(); d.fermer();
});

test('en ligne : le lutteur de test Cocoach ne peut pas être choisi', async () => {
  const { ID_LUTTEUR_TEST } = await import('../src/moteur/config');
  const salle = salleMemoire();
  const a = new Duel(salle('a'), 'hote', null, () => undefined);
  await attendre();
  a.choisirLutteur(ID_LUTTEUR_TEST, undefined);
  await attendre();
  assert.equal(a.vue.monLutteur, null);
  a.fermer();
});

test('en ligne : l\'hôte quitte puis revient avec le code (comme invité) : les rôles se rétablissent et le combat démarre', async () => {
  const salle = salleMemoire();
  const hote = new Duel(salle('a'), 'hote', null, () => undefined);
  const invite = new Duel(salle('b'), 'invite', null, () => undefined);
  await attendreQue(() => hote.vue.amiPresent && invite.vue.amiPresent);
  hote.fermer(); // il quitte la salle
  await attendreQue(() => !invite.vue.amiPresent);
  const revenu = new Duel(salle('c'), 'invite', null, () => undefined); // il revient avec le code
  await attendreQue(() => revenu.vue.amiPresent && invite.vue.amiPresent);
  assert.notEqual(revenu.role, invite.role);
  revenu.choisirLutteur('usa', undefined);
  invite.choisirLutteur('europe', undefined);
  await attendreQue(() => revenu.vue.phase === 'combat' && invite.vue.phase === 'combat');
  assert.equal(revenu.vue.graine, invite.vue.graine);
  revenu.fermer(); invite.fermer();
});

for (const cas of ['une autre action de sa carte', 'une action que sa carte n\'a pas'] as const) {
  test(`triche : un ami qui dévoile ${cas} au lieu de celle envoyée est détecté`, async () => {
    const salle = salleMemoire();
    const a = new Duel(salle('a'), 'hote');
    const vraie = salle('b');
    const deck = trouverLutteur('japon').actions.map((x) => coder({ action: x }));
    const absente = coder({ action: 'german_suplex' });
    // Salle truquée : le choix dévoilé au 1er tour n'est pas celui qui a été envoyé en secret. Le
    // tricheur ment partout : dans son dévoilement ET dans son historique de tours. (S'il ne mentait
    // que dans le dévoilement, l'ami qui lit son historique, quand le tricheur a déjà joué le tour,
    // jouerait la vraie action : rien à détecter, et le test échouait au hasard, 1 fois sur 6.)
    // Selon l'ordre d'arrivée des messages, la triche est vue par l'empreinte (dévoilement) ou par le
    // contrôle de l'état du combat (historique) : dans les deux cas, elle doit être détectée.
    let fausse: number | null = null;
    const truquee: Salle = {
      ...vraie,
      publier(p) {
        const q = JSON.parse(JSON.stringify(p));
        if (q.rev && q.t === 0) {
          fausse ??= cas === 'une autre action de sa carte' ? deck.find((x) => x !== q.rev.c)! : absente;
          q.rev.c = fausse;
        }
        if (fausse !== null && Array.isArray(q.h) && q.h.length > 0) q.h[0] = fausse;
        vraie.publier(q);
      },
    };
    const b = new Duel(truquee, 'invite');
    joueurAuto(a, 1);
    joueurAuto(b, 2);
    await attendre();
    a.choisirLutteur('usa', undefined);
    b.choisirLutteur('japon', undefined);
    await attendreQue(() => a.vue.desaccord, 20000);
    assert.equal(a.vue.desaccord, true);
    a.fermer(); b.fermer();
  });
}

// ---------- Mode Enchaînement entre amis ----------

function joueurAutoSeq(d: Duel, graine: number) {
  const h = creerHasard(graine);
  const stats = { initiatives: 0, faces: 0 };
  let dernier = '';
  const agir = () => {
    const vv = d.vue;
    if (vv.phase !== 'combat' || !vv.etat) return;
    // En Enchaînement, une même séquence peut demander pile ou face plusieurs fois au même joueur
    // (clés « t.0 », « t.1 »…) : la clé de l'annonce attendue entre dans la clé de réponse, sinon
    // la 2e demande ressemble à la 1re, reste sans réponse et la partie se bloque (vu sur GitHub).
    const face = vv.pileOuFace ? (d as unknown as { faceCle: string }).faceCle : '';
    const cle = `${vv.etat.tourGlobal}:${vv.aChoisir}:${!!vv.initiative}:${vv.pileOuFace}:${face}:${vv.tours.length}`;
    if (cle === dernier) return;
    if (vv.aChoisir || vv.initiative || vv.pileOuFace) dernier = cle;
    if (vv.aChoisir) void d.jouerSequence(sequenceOrdinateur(vv.etat, vv.moi, h, 'normal'));
    else if (vv.initiative && vv.maSequence) {
      stats.initiatives++;
      const seq = [...vv.maSequence];
      if (h() < 0.5) seq[seq.length - 1] = { action: 'lutte' }; // change sa dernière action (Lutte : toujours jouable)
      d.deciderSequence(seq);
    } else if (vv.pileOuFace) {
      stats.faces++;
      d.annoncer(h() < 0.5 ? 'pile' : 'face');
    }
  };
  d.surVue(() => queueMicrotask(agir));
  const veille = setInterval(() => {
    if (d.vue.phase === 'fin') clearInterval(veille);
    else agir();
  }, 20);
  veille.unref?.();
  return stats;
}

test('codage d\'une séquence aller-retour', () => {
  const seq = [{ action: 'double_jambe' as const, speciale: true }, { action: 'lutte' as const }, { action: 'souffle' as const }];
  assert.deepEqual(decoderSequence(coderSequence(seq)), seq);
});

test('mode Enchaînement entre amis : combats complets, même combat des deux côtés, initiative et pile ou face', async (t) => {
  // Numéros de combat rejouables (voir le test des combats complets ci-dessus).
  const hasardNumeros = creerHasard(2027);
  t.mock.method(Math, 'random', () => hasardNumeros());
  let initiatives = 0, faces = 0;
  for (let partie = 0; partie < 40 && (partie < 8 || faces === 0 || initiatives === 0); partie++) {
    const salle = salleMemoire();
    const a = new Duel(salle('a'), 'hote', null, undefined, { rapide: partie % 2 === 0, enchainement: true });
    const b = new Duel(salle('b'), 'invite');
    const sa = joueurAutoSeq(a, partie * 2 + 1);
    const sb = joueurAutoSeq(b, partie * 2 + 2);
    await attendre();
    a.choisirLutteur(['usa', 'japon', 'europe-technicien', 'russie-contre'][partie % 4], undefined);
    b.choisirLutteur(['afrique', 'europe', 'japon-contre', 'usa-defenseur'][partie % 4], undefined);
    await attendreFin(a, b, partie);
    assert.equal(a.vue.phase, 'fin', `partie ${partie} : l'hôte n'a pas fini`);
    assert.equal(b.vue.phase, 'fin', `partie ${partie} : l'invité n'a pas fini`);
    assert.equal(a.vue.enchainement && b.vue.enchainement, true);
    assert.equal(a.vue.etat!.enchainement, true);
    assert.deepEqual(a.vue.etat!.journal, b.vue.etat!.journal);
    assert.equal(a.vue.desaccord || b.vue.desaccord, false);
    assert.ok(a.vue.tours.every((t) => t.sequence! >= 1));
    initiatives += sa.initiatives + sb.initiatives;
    faces += sa.faces + sb.faces;
    a.fermer(); b.fermer();
  }
  assert.ok(faces > 0, 'au moins un pile ou face');
  assert.ok(initiatives > 0, 'au moins une initiative');
});

test('mode Enchaînement entre amis : une séquence modifiée après l\'envoi est détectée', async () => {
  const salle = salleMemoire();
  const a = new Duel(salle('a'), 'hote', null, undefined, { rapide: true, enchainement: true });
  const vraie = salle('b');
  const deck = trouverLutteur('japon').actions.map((x) => coder({ action: x }));
  // Le tricheur ment partout : dans son dévoilement ET dans son historique (27/11/2026). S'il ne
  // mentait que dans le dévoilement, l'ami qui lit son historique (quand le tricheur a déjà joué)
  // rejouait la vraie séquence : rien à détecter, et le test échouait au hasard, environ 1 fois sur 8.
  let fausse: number | null = null;
  const truquee: Salle = {
    ...vraie,
    publier(p) {
      const q = JSON.parse(JSON.stringify(p));
      if (q.rev && q.t === 0) {
        // Séquence truquée, toujours différente de la vraie : à l'envers, ou sinon (séquence
        // symétrique) avec une autre dernière action. Avant, un cas rare restait identique.
        const vraieSeq = decoderSequence(q.rev.c);
        let autre = [...vraieSeq].reverse();
        if (coderSequence(autre) === q.rev.c) {
          const der = coder(autre[autre.length - 1]);
          autre = [...autre.slice(0, -1), decoder(deck.find((x) => x !== der)!)];
        }
        fausse ??= coderSequence(autre);
        q.rev.c = fausse;
      }
      if (fausse !== null && Array.isArray(q.h) && q.h.length > 0) q.h[0] = fausse;
      vraie.publier(q);
    },
  };
  const b = new Duel(truquee, 'invite');
  joueurAutoSeq(a, 1);
  joueurAutoSeq(b, 2);
  await attendre();
  a.choisirLutteur('usa', undefined);
  b.choisirLutteur('japon', undefined);
  await attendreQue(() => a.vue.desaccord, 20000);
  assert.equal(a.vue.desaccord, true);
  a.fermer(); b.fermer();
});

test('durée infinie entre amis : le combat va jusqu\'au tombé, même combat des deux côtés', async () => {
  for (let partie = 0; partie < 3; partie++) {
    const salle = salleMemoire();
    const a = new Duel(salle('a'), 'hote', null, undefined, { infini: true, enchainement: partie === 2, epuisement: 30 });
    const b = new Duel(salle('b'), 'invite');
    if (partie === 2) { joueurAutoSeq(a, 5); joueurAutoSeq(b, 6); } else { joueurAuto(a, partie + 1, true); joueurAuto(b, partie + 7, true); }
    await attendre();
    a.choisirLutteur('usa', undefined);
    b.choisirLutteur('japon', undefined);
    await attendreFin(a, b, `infini ${partie}`);
    assert.equal(a.vue.phase, 'fin');
    assert.equal(b.vue.infini, true);
    assert.equal(b.vue.epuisement, 30);
    assert.equal(a.vue.etat!.infini, true);
    assert.equal(b.vue.etat!.epuisementDes, 30);
    assert.equal(a.vue.etat!.finPar, 'tombe');
    assert.deepEqual(a.vue.etat!.journal, b.vue.etat!.journal);
    a.fermer(); b.fermer();
  }
});

// 1er/12/2026 (retour de Corentin) : salle en combat rapide ; l'hôte quitte la salle et revient avec le
// code (donc comme invité). Le joueur resté devient l'hôte et la salle garde ses règles.
test('Salle : l\'hôte part et revient avec le code, le joueur resté garde la salle et ses règles', async () => {
  const salle = salleMemoire();
  const a = new Duel(salle('a'), 'hote', null, undefined, { mode: 'base', rapide: true });
  await attendre(3);
  const b = new Duel(salle('b'), 'invite');
  await attendreQue(() => b.vue.amiPresent && b.vue.rapide);
  assert.equal(b.vue.rapide, true);
  a.fermer(); // l'hôte quitte la salle
  await attendre(5);
  const a2 = new Duel(salle('a2'), 'invite'); // il revient avec le code
  await attendreQue(() => b.role === 'hote' && a2.vue.amiPresent && a2.vue.rapide);
  assert.equal(b.role, 'hote', 'le joueur resté devient responsable de la salle');
  assert.equal(a2.role, 'invite');
  assert.equal(a2.vue.rapide, true, 'les règles de la salle sont gardées');
  assert.equal(b.vue.modeSalle, 'base');
  a2.fermer(); b.fermer();
});

test('Salle : le responsable change les règles avant le choix des lutteurs, pas après', async () => {
  const salle = salleMemoire();
  const a = new Duel(salle('a'), 'hote', null, undefined, { mode: 'base' });
  const b = new Duel(salle('b'), 'invite');
  await attendreQue(() => b.vue.amiPresent && b.vue.modeSalle === 'base');
  assert.equal(b.changerRegles({ mo: 'base', rp: true }), false, 'l\'invité ne peut pas changer les règles');
  assert.equal(a.changerRegles({ mo: 'collection', rp: true, en: true }), true);
  await attendreQue(() => b.vue.rapide && b.vue.enchainement && b.vue.modeSalle === 'collection');
  assert.equal(b.vue.modeSalle, 'collection');
  a.choisirLutteur('europe-10', [...trouverLutteur('europe-10').actions].map((x) => x as never), 1, {}, 0);
  await attendre(5);
  assert.equal(a.changerRegles({ mo: 'base' }), false, 'plus de changement une fois un lutteur choisi');
  a.fermer(); b.fermer();
});

// ---------- Joueur parti en plein combat (01/12/2026) ----------
const delaisCourts = { premier: 40, suivant: 10, facteurSequence: 2, sync: 30, veille: 5000 };

test('joueur parti : le jeu joue à sa place ; à son retour il reprend au tour en cours, même combat des deux côtés', async () => {
  const salle = salleMemoire();
  const a = new Duel(salle('a'), 'hote');
  let sauvegardeB: Presence | null = null;
  const b = new Duel(salle('b'), 'invite', null, (p) => { sauvegardeB = JSON.parse(JSON.stringify(p)); });
  a.delais = delaisCourts;
  joueurAuto(a, 11);
  joueurAuto(b, 12);
  await attendre();
  a.choisirLutteur('usa', undefined);
  b.choisirLutteur('japon', undefined);
  await attendreQue(() => (b.vue.etat?.tourGlobal ?? 0) >= 3 || b.vue.phase === 'fin');
  b.fermer(); // l'invité ferme l'application
  const tourDepart = a.vue.etat!.tourGlobal;
  await attendreQue(() => (a.vue.etat?.tourGlobal ?? 0) >= tourDepart + 3 || a.vue.phase === 'fin', 20000);
  assert.ok(a.vue.etat!.tourGlobal >= tourDepart + 3 || a.vue.phase === 'fin', `le jeu a joué à la place de l'invité : ${etatDuel('hôte', a)} attente=${a.vue.attente} desaccord=${a.vue.desaccord}`);
  assert.equal(a.vue.amiRemplace, true);
  // Il revient (même sauvegarde que s'il rouvrait l'application).
  const b2 = new Duel(salle('b'), 'invite', sauvegardeB);
  // Seul le message de synchronisation est raccourci. Pour juger l'hôte absent, il garde les vrais délais du jeu : l'hôte
  // est là, et sur un ordinateur chargé un simple calcul dépasse parfois 40 ms (15/12/2026).
  b2.delais = { ...b2.delais, sync: delaisCourts.sync };
  await attendreQue(() => b2.vue.attente === 'En attente de synchronisation…', 3000);
  assert.equal(b2.vue.attente, 'En attente de synchronisation…', 'le message s\'affiche au retour');
  joueurAuto(b2, 13);
  await attendreQue(() => a.vue.phase === 'fin' && b2.vue.phase === 'fin', 30000);
  assert.equal(a.vue.phase, 'fin');
  assert.equal(b2.vue.phase, 'fin');
  assert.equal(a.vue.desaccord, false);
  assert.equal(b2.vue.desaccord, false);
  assert.deepEqual(a.vue.etat!.journal, b2.vue.etat!.journal, 'même combat des deux côtés');
  assert.equal(b2.vue.remplace, true, 'l\'invité sait que le jeu a joué à sa place (victoire à moitié des points)');
  assert.equal(a.vue.remplace, false);
});

test('joueur parti pour de bon : le jeu joue à sa place jusqu\'à la fin du combat', async () => {
  const salle = salleMemoire();
  const a = new Duel(salle('a'), 'hote');
  const b = new Duel(salle('b'), 'invite');
  a.delais = delaisCourts;
  joueurAuto(a, 21);
  joueurAuto(b, 22);
  await attendre();
  a.choisirLutteur('russie-contre', undefined);
  b.choisirLutteur('europe', undefined);
  await attendreQue(() => (a.vue.etat?.tourGlobal ?? 0) >= 2 || a.vue.phase === 'fin');
  b.fermer();
  await attendreQue(() => a.vue.phase === 'fin', 30000);
  assert.equal(a.vue.phase, 'fin');
  assert.equal(a.vue.etat!.termine, true);
  assert.equal(a.vue.desaccord, false);
});

test('joueur parti, mode Enchaînement : le jeu compose ses séquences, même combat au retour', async () => {
  const salle = salleMemoire();
  const a = new Duel(salle('a'), 'hote', null, undefined, { enchainement: true });
  let sauvegardeB: Presence | null = null;
  const b = new Duel(salle('b'), 'invite', null, (p) => { sauvegardeB = JSON.parse(JSON.stringify(p)); });
  a.delais = delaisCourts;
  const auto = (d: Duel, g: number) => {
    const h = creerHasard(g);
    const veille = setInterval(() => {
      const v = d.vue;
      if (v.phase === 'fin') return clearInterval(veille);
      if (v.phase !== 'combat' || !v.etat) return;
      if (v.aChoisir) void d.jouerSequence(sequenceOrdinateur(v.etat, v.moi, h, 'normal'));
      else if (v.initiative && v.maSequence) d.deciderSequence(v.maSequence);
      else if (v.pileOuFace) d.annoncer(h() < 0.5 ? 'pile' : 'face');
    }, 5);
    veille.unref?.();
  };
  auto(a, 31);
  auto(b, 32);
  await attendre();
  a.choisirLutteur('usa', undefined);
  b.choisirLutteur('japon', undefined);
  await attendreQue(() => (b.vue.etat?.tourGlobal ?? 0) >= 3 || b.vue.phase === 'fin');
  b.fermer();
  const tourDepart = a.vue.etat!.tourGlobal;
  await attendreQue(() => (a.vue.etat?.tourGlobal ?? 0) >= tourDepart + 6 || a.vue.phase === 'fin', 20000);
  const b2 = new Duel(salle('b'), 'invite', sauvegardeB);
  b2.delais = delaisCourts;
  auto(b2, 33);
  await attendreQue(() => a.vue.phase === 'fin' && b2.vue.phase === 'fin', 30000);
  assert.equal(a.vue.phase, 'fin');
  assert.equal(b2.vue.phase, 'fin');
  assert.equal(b2.vue.desaccord, false);
  assert.deepEqual(a.vue.etat!.journal, b2.vue.etat!.journal);
});

test('joueur parti : un tour joué à sa place et falsifié est détecté à son retour', async () => {
  const salle = salleMemoire();
  const vraie = salle('a');
  // Le téléphone de l'hôte (modifié) change ce que le jeu a joué à la place de l'invité.
  const truquee: Salle = { ...vraie, publier(p) {
    const q = JSON.parse(JSON.stringify(p)) as Presence;
    for (const k of Object.keys(q.rmp ?? {})) q.rmp![k] = q.rmp![k] === LUTTE_CODE ? 0 : LUTTE_CODE;
    vraie.publier(q);
  } };
  const a = new Duel(truquee, 'hote');
  let sauvegardeB: Presence | null = null;
  const b = new Duel(salle('b'), 'invite', null, (p) => { sauvegardeB = JSON.parse(JSON.stringify(p)); });
  a.delais = delaisCourts;
  joueurAuto(a, 41);
  joueurAuto(b, 42);
  await attendre();
  a.choisirLutteur('usa', undefined);
  b.choisirLutteur('japon', undefined);
  await attendreQue(() => (b.vue.etat?.tourGlobal ?? 0) >= 2 || b.vue.phase === 'fin');
  b.fermer();
  const tourDepart = a.vue.etat!.tourGlobal;
  await attendreQue(() => (a.vue.etat?.tourGlobal ?? 0) >= tourDepart + 2 || a.vue.phase === 'fin', 20000);
  const b2 = new Duel(salle('b'), 'invite', sauvegardeB);
  await attendreQue(() => b2.vue.desaccord, 5000);
  assert.equal(b2.vue.desaccord, true, 'la triche est détectée');
});
const LUTTE_CODE = coder({ action: 'lutte' });

// ---------- Un joueur resté en ligne n'est jamais « remplacé » (15/12/2026) ----------
// Avant, le délai partait du début du tour sans regarder qui on attendait : un joueur lent (ou dont l'application
// se réveillait) remplaçait l'ami qui avait déjà joué et qui l'attendait. L'ami perdait son action et, en combat
// classé, la moitié des points de sa victoire. Ici : les vrais délais du jeu, avec une horloge simulée.
async function duelHorloge(surSalleB: (s: Salle) => Salle = (s) => s) {
  const temps = { t: 0 };
  const salle = salleMemoire();
  const a = new Duel(salle('a'), 'hote');
  const b = new Duel(surSalleB(salle('b')), 'invite');
  for (const d of [a, b]) d.horloge = () => temps.t;
  await attendreQue(() => a.vue.amiPresent && b.vue.amiPresent);
  a.choisirLutteur('usa', undefined);
  b.choisirLutteur('japon', undefined);
  await attendreQue(() => a.vue.aChoisir && b.vue.aChoisir);
  const joue = (d: Duel) => d.jouer({ action: actionsJouables(d.vue.etat!, d.moi)[0] });
  return { temps, a, b, joue };
}
const delaiReel = (REGLES.chrono.action + 10) * 1000;

test('joueur lent : l\'ami qui a déjà joué et qui attend n\'est pas remplacé', async () => {
  const { temps, a, b, joue } = await duelHorloge();
  b.delais = { ...b.delais, veille: Infinity }; // son application ne dort pas : il est seulement lent
  temps.t = 5000;
  await joue(a);
  await attendre(10);
  temps.t = delaiReel + 1000;
  await joue(b);
  await attendreQue(() => a.vue.tours.length === 1 && b.vue.tours.length === 1, 3000);
  assert.equal(a.vue.remplace, false, 'l\'hôte avait joué : il garde son action et tous ses points');
  assert.equal(a.vue.tours.length, 1, 'le tour est joué normalement');
  assert.deepEqual(a.vue.etat!.journal, b.vue.etat!.journal);
  a.fermer(); b.fermer();
});

test('téléphone qui se réveille : pas de remplacement sur des informations périmées', async () => {
  let dort = false;
  let vu: ReturnType<Salle['pairs']> = [];
  const { temps, a, b, joue } = await duelHorloge((s) => ({ ...s, pairs: () => (dort ? vu : (vu = s.pairs())) }));
  temps.t = 3000;
  await joue(b); // il choisit, puis verrouille son téléphone
  dort = true;
  temps.t = 5000;
  await joue(a); // l'ami joue aussi, mais l'application endormie ne le sait pas
  temps.t = 60000;
  b.avancer(); // réveil : la minuterie part avant que le réseau ait donné des nouvelles
  await attendre(10);
  assert.equal(a.vue.remplace, false, 'l\'ami resté en ligne n\'est pas remplacé');
  dort = false;
  b.avancer();
  await attendreQue(() => a.vue.tours.length >= 1 && b.vue.tours.length >= 1, 3000);
  assert.equal(a.vue.remplace, false);
  assert.ok(a.vue.tours.length >= 1, 'le combat reprend');
  a.fermer(); b.fermer();
});

test('réseau perdu : celui qui n\'a plus de connexion ne remplace pas son ami', async () => {
  let enLigne = true;
  const { temps, a, b, joue } = await duelHorloge((s) => ({ ...s, connecte: () => enLigne }));
  b.delais = { ...b.delais, veille: Infinity };
  await joue(b);
  enLigne = false;
  temps.t = delaiReel + 1000;
  b.avancer();
  await attendre(10);
  assert.equal(a.vue.remplace, false);
  // Connexion revenue : l'ami a de nouveau tout son délai ; s'il ne joue toujours pas, le jeu joue à sa place.
  enLigne = true;
  temps.t += delaiReel - 1000;
  b.avancer();
  await attendre(10);
  assert.equal(a.vue.remplace, false);
  temps.t += 1000;
  b.avancer();
  await attendreQue(() => a.vue.remplace, 3000);
  assert.equal(a.vue.remplace, true);
  a.fermer(); b.fermer();
});

test('ami qui choisit puis ne répond plus : le jeu joue à sa place, un délai après mon choix', async () => {
  let muet = false; // l'application de l'ami est figée : elle ne publie plus rien
  const { temps, a, b, joue } = await duelHorloge((s) => ({ ...s, publier: (p) => { if (!muet) s.publier(p); } }));
  for (const d of [a, b]) d.delais = { ...d.delais, veille: Infinity };
  await joue(b);
  await attendre(10);
  muet = true;
  temps.t = 10000;
  await joue(a);
  await attendre(10);
  temps.t = 10000 + delaiReel - 1;
  a.avancer();
  assert.equal(a.vue.tours.length, 0, 'il a tout son délai pour répondre');
  temps.t = 10000 + delaiReel;
  a.avancer();
  await attendreQue(() => a.vue.tours.length === 1, 3000);
  assert.equal(a.vue.tours.length, 1, 'le combat continue sans lui');
  a.fermer(); b.fermer();
});
