// Le duel éclair à deux, en ligne (Corentin, QCM du 16/12/2026) : le dialogue entre les deux téléphones. Aucun réseau ici : les
// messages passent par un fil simulé, qui peut les retarder ou les perdre.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { creerHasard, type Hasard } from '../src/moteur/hasard';
import { avancer, duelADeux, ATOUTS_MOYENS, type EtatDuel } from '../src/moteur/duel-eclair';
import {
  HoteDuel, InviteDuel, PROFIL_MOYEN, encoderMessageDuel, extrapoler, jouerGeste, lireMessageHoteDuel, lireMessageInviteDuel, pourInvite,
  profilPropre, vuPour, type GesteDuel, type ProfilDuel,
} from '../src/moteur/duel-ligne';
import type { Cote } from '../src/moteur/combat3d-regles';

const D = REGLES.combat3d.duel, G = D.deux, L = G.ligne, PAS = 1 / 30;
const toujours = (v: number): Hasard => () => v;
const PROFIL: ProfilDuel = { ...PROFIL_MOYEN, niveau: 1 };
const neuf = () => duelADeux(creerHasard(5), [PROFIL, PROFIL]);
const avecZone = (e: EtatDuel, q: Cote, age: number, cible: 'jambes' | 'bras' = 'jambes'): EtatDuel => {
  const d = [...e.deux!] as NonNullable<EtatDuel['deux']>; d[q] = { ...d[q], n: d[q].n + 1, ouverture: { cible, age, duree: 2, feinte: false } }; return { ...e, deux: d };
};

// ---------- Ce que voit l'invité, ce que tranche l'hôte ----------

test('un toucher est jugé à l\'âge qu\'il voyait : au bon moment chez lui, brillant chez l\'hôte malgré le retard', () => {
  const pic = 2 * D.pic, e = avecZone(neuf(), 1, pic), vu = vuPour(e, 1, { g: 't', c: 'jambes' })!;
  assert.deepEqual(vu, { k: `o${e.deux![1].n}`, a: pic });
  const chezHote = avecZone(neuf(), 1, pic + 0.2); // le geste a voyagé 0,2 s
  const x = jouerGeste({ ...chezHote, deux: [chezHote.deux![0], { ...chezHote.deux![1], n: e.deux![1].n }] }, 1, { g: 't', c: 'jambes' }, vu, toujours(0.5));
  assert.equal(x.phase, 'signe'); assert.equal(x.signe!.qui, 1); assert.equal(x.signe!.qualite, 'parfaite');
});

test('l\'âge annoncé ne peut être ni dans le futur, ni plus en retard que le décalage permis', () => {
  const e = avecZone(neuf(), 1, 1.5), k = `o${e.deux![1].n}`;
  const tot = jouerGeste(e, 1, { g: 't', c: 'jambes' }, { k, a: 0.2 }, toujours(0.5)); // il prétend avoir touché il y a 1,3 s
  assert.equal(tot.signe!.qualite, 'doree', `ramené à ${1.5 - L.decalageMax} s : plus brillant, encore doré`);
  const futur = jouerGeste(avecZone(neuf(), 1, 0.3), 1, { g: 't', c: 'jambes' }, { k: `o${e.deux![1].n}`, a: 1.36 }, toujours(0.5));
  assert.equal(futur.signe!.qualite, 'ratee', 'il ne peut pas annoncer un âge que la zone n\'a pas encore');
});

test('sa zone s\'est refermée chez l\'hôte pendant que son geste voyageait : il compte quand même', () => {
  const avant = avecZone(neuf(), 1, 1.9), n = avant.deux![1].n, ferme = { n, o: avant.deux![1].ouverture! };
  const e = { ...avant, deux: [avant.deux![0], { ...avant.deux![1], ouverture: null }] } as EtatDuel;
  const x = jouerGeste(e, 1, { g: 't', c: 'jambes' }, { k: `o${n}`, a: 1.6 }, toujours(0.5), ferme);
  assert.equal(x.phase, 'signe'); assert.equal(x.signe!.qualite, 'doree');
  const vieux = jouerGeste({ ...e, deux: [e.deux![0], { ...e.deux![1], n: n + 1 }] } as EtatDuel, 1, { g: 't', c: 'jambes' }, { k: `o${n}`, a: 1.6 }, toujours(0.5), ferme);
  assert.deepEqual(vieux, { ...e, deux: [e.deux![0], { ...e.deux![1], n: n + 1 }] } as EtatDuel, 'une autre zone s\'est ouverte depuis : sans objet');
  assert.equal(vieux.phase, 'garde');
});

test('se défendre de loin : une zone touchée à temps chez lui, arrivée pendant la grâce, est validée', () => {
  let e = jouerGeste(avecZone(neuf(), 0, 2 * D.pic), 0, { g: 't', c: 'jambes' }, null, toujours(0.5));
  while (e.phase === 'signe') e = avancer(e, e.signe!.duree + G.graceS - e.signe!.age + 0.01, toujours(0.5));
  assert.equal(e.phase, 'defense'); assert.equal(e.echange!.qui, 0);
  const d = e.defense!, vu = { k: `d${e.echanges.length}-0`, a: d.duree * D.pic };
  const tard = { ...e, defense: { ...d, age: d.duree + G.graceDefenseS * 0.8 } };
  assert.equal(jouerGeste(tard, 1, { g: 't', c: d.cibles[0] }, vu, toujours(0.5)).defense!.notes[0], 'brillant');
  const rate = jouerGeste(tard, 1, { g: 't', c: d.cibles[0] }, { ...vu, a: d.duree + 0.05 }, toujours(0.5));
  assert.equal(rate.echange!.issue, 'passe', 'touché après la fin de la zone : ratée, la défense s\'arrête et la prise passe');
});

test('l\'invité ne voit ni la zone que l\'hôte vise, ni sa feinte', () => {
  const f = jouerGeste(avecZone(neuf(), 0, 0.5), 0, { g: 'f' }, null, toujours(0.1));
  assert.ok(f.signe!.feinte);
  const p = pourInvite(f);
  assert.equal(p.signe!.feinte, undefined); assert.equal(p.signe!.qualite, undefined); assert.equal(p.deux![0].ouverture, null);
});

test('en attendant le prochain état, l\'invité voit ses zones vieillir, sans rien inventer', () => {
  const e = avecZone(neuf(), 1, 0.5), x = extrapoler(e, 0.3);
  assert.ok(Math.abs(x.deux![1].ouverture!.age - 0.8) < 1e-9); assert.ok(x.temps < e.temps);
  assert.equal(extrapoler(e, 5).deux![1].ouverture!.age, 2, 'jamais au-delà de sa fin');
});

// ---------- Les messages ----------

test('les messages : aller-retour, rien d\'illisible ni de trop fort n\'est cru', () => {
  const inv = new InviteDuel(PROFIL, 'Léa'), m = inv.message(0, true)!;
  assert.deepEqual(lireMessageInviteDuel(encoderMessageDuel(m)), m);
  assert.equal(lireMessageInviteDuel('{"t":"di"'), null);
  assert.equal(lireMessageInviteDuel(encoderMessageDuel({ ...m, actes: [{ id: 1, geste: { g: 't', c: 'nez' as never }, vu: null }] })), null);
  assert.equal(lireMessageInviteDuel('x'.repeat(L.tailleMax + 1)), null);
  const fort = profilPropre({ atouts: { endurance: 999, force: 5, recuperation: 9 }, style: 'contreur', niveau: 7 })!;
  assert.deepEqual(fort, { atouts: { endurance: 130, force: 1.12, recuperation: 1.25 }, style: 'contreur', niveau: 2 });
  assert.equal(profilPropre({ atouts: ATOUTS_MOYENS, style: 'tricheur', niveau: 0 }), null);
  const hote = new HoteDuel(PROFIL, creerHasard(1), 'Corentin'); hote.recevoir(m, 0); hote.avancer(0);
  const h = hote.message(0, true)!, lu = lireMessageHoteDuel(encoderMessageDuel(h))!;
  assert.equal(lu.e.attaqueDans, Infinity); assert.deepEqual(lu.noms, ['Corentin', 'Léa']); assert.equal(lu.phase, 'depart');
  assert.equal(lireMessageHoteDuel(encoderMessageDuel({ ...h, e: { ...h.e, lutteurs: [h.e.lutteurs[0]] as never } })), null);
});

// ---------- Un duel complet sur un fil simulé ----------

interface Robot { reflexe: number; reaction: number; tourne: number }
const BON: Robot = { reflexe: 0.04, reaction: 0.5, tourne: 0.3 }; // un doigt réel (essai de Corentin, 17/12) : 0,5 s pour toucher une zone qui apparaît

/** Deux robots, chacun sur son « téléphone », reliés par un fil : `retard` secondes (aller), `perte` de 0 à 1. */
function partie(retard: number, perte: number, graine = 3, quitter?: { qui: Cote; a: number }) {
  const hote = new HoteDuel(PROFIL, creerHasard(graine), 'H'), invite = new InviteDuel(PROFIL, 'I');
  const fil = creerHasard(graine + 1), b = creerHasard(graine + 2), gauss = (s: number) => (b() + b() + b() - 1.5) * s * 2;
  const versI: { a: number; texte: string }[] = [], versH: { a: number; texte: string }[] = [];
  const poster = (file: typeof versI, texte: string, t: number) => { if (fil() >= perte) file.push({ a: t + retard * (0.7 + 0.6 * fil()), texte }); };
  const livrer = (file: typeof versI, t: number, f: (x: string) => void) => { for (let i = 0; i < file.length;) if (file[i].a <= t) f(file.splice(i, 1)[0].texte); else i++; };
  const vise: [string, number][] = [['', 0], ['', 0]], signe: string[] = ['', ''], scene: number[] = [-1, -1];
  const robot = (e: EtatDuel | null, q: Cote): GesteDuel | null => {
    if (!e) return null;
    if (e.phase === 'defense' && e.echange!.qui !== q) {
      const d = e.defense!, k = `d${e.echanges.length}-${d.rang}`;
      if (vise[q][0] !== k) vise[q] = [k, Math.max(BON.reaction + gauss(0.1), d.duree * D.pic + gauss(BON.reflexe))];
      return d.age >= 0 && d.age >= vise[q][1] ? { g: 't', c: d.cibles[d.rang] } : null;
    }
    if (e.phase === 'signe' && e.signe!.qui !== q) {
      const k = `s${e.echanges.length}-${e.signe!.plan.cible}`;
      if (signe[q] !== k && e.signe!.age > 0.3) { signe[q] = k; if (b() < BON.tourne) return { g: 'b' }; }
      return null;
    }
    const o = e.phase === 'garde' ? e.deux![q].ouverture : null;
    if (!o) return null;
    const k = `o${e.deux![q].n}`;
    if (vise[q][0] !== k) vise[q] = [k, o.duree * D.pic + gauss(BON.reflexe)];
    return o.age >= vise[q][1] ? { g: 't', c: o.cible } : null;
  };
  let t = 0; const joues = [0, 0];
  for (; t < 240; t += PAS) {
    livrer(versH, t, (x) => { const m = lireMessageInviteDuel(x); if (m) hote.recevoir(m, t); });
    livrer(versI, t, (x) => { const m = lireMessageHoteDuel(x); if (m) invite.recevoir(m, t); });
    if (quitter && t >= quitter.a) { if (quitter.qui === 0) hote.quitter(); else invite.quitter(); quitter = undefined; }
    const gh = hote.phase === 'duel' ? robot(hote.etat, 0) : null;
    hote.avancer(t, gh ? [gh] : []); if (gh) joues[0]++;
    if (invite.phase === 'duel') { const gi = robot(invite.etat(t), 1); if (gi) { invite.jouer(gi, t); joues[1]++; } }
    // Les écrans jouent chaque prise 2,5 s.
    const eh = hote.etat, ei = invite.etat(t);
    if (eh?.phase === 'scene') { if (scene[0] < 0) scene[0] = t; if (t - scene[0] > 2.5) hote.sceneFinie(); } else scene[0] = -1;
    if (ei?.phase === 'scene') { if (scene[1] < 0) scene[1] = t; if (t - scene[1] > 2.5) invite.sceneFinie(t); } else scene[1] = -1;
    const mh = hote.message(t); if (mh) poster(versI, encoderMessageDuel(mh), t);
    const mi = invite.message(t); if (mi) poster(versH, encoderMessageDuel(mi), t);
    hote.faits(); invite.faits();
    if (hote.phase === 'fin' && invite.phase === 'fin') break;
  }
  return { hote, invite, t, joues };
}

test('un duel complet entre deux téléphones, avec du retard et des pertes : il se termine, les deux sont d\'accord', () => {
  const attaquants = new Set<Cote>();
  for (const [retard, perte] of [[0.03, 0], [0.12, 0.1], [0.2, 0.2]] as const) {
    const { hote, invite, t } = partie(retard, perte);
    assert.equal(hote.phase, 'fin', `retard ${retard} : fini`); assert.equal(invite.phase, 'fin');
    assert.ok(t < 120, `terminé en ${t.toFixed(0)} s`);
    assert.equal(invite.vainqueur(), hote.vainqueur());
    const e = hote.etat!;
    assert.deepEqual(invite.etat(t)!.score.points, e.score.points);
    for (const x of e.echanges) attaquants.add(x.qui);
  }
  assert.equal(attaquants.size, 2, 'les deux ont attaqué');
});

test('le retard ne pénalise pas l\'invité : ses attaques sont aussi souvent brillantes que celles de l\'hôte', () => {
  const brillantes = [0, 0], total = [0, 0];
  for (let g = 1; g <= 12; g++) {
    const { hote } = partie(0.15, 0.05, g);
    for (const x of hote.etat!.echanges) if (x.cible !== 'pression' && x.issue !== 'vide' && !x.grande) { total[x.qui]++; if (x.qualite === 'parfaite') brillantes[x.qui]++; }
  }
  const p = brillantes.map((b, q) => b / total[q]);
  assert.ok(total[1] > 10 && Math.abs(p[0] - p[1]) < 0.15, `brillantes : hôte ${Math.round(p[0] * 100)} %, invité ${Math.round(p[1] * 100)} %`);
});

test('l\'hôte n\'a pas d\'avantage : à niveau égal, l\'invité gagne autant, même avec du retard', () => {
  let g = 0; for (let i = 1; i <= 40; i++) if (partie(0.12, 0.05, i).hote.vainqueur() === 1) g++;
  assert.ok(g >= 12 && g <= 28, `l'invité gagne ${g} duels sur 40`);
});

test('au délai du vrai relais (0,18 s), l\'invité se défend aussi bien que l\'hôte', () => {
  const arretees = [0, 0], total = [0, 0];
  for (let g = 1; g <= 60; g++) for (const x of partie(0.18, 0, g).hote.etat!.echanges) if (x.issue !== 'vide') { const d = x.qui === 0 ? 1 : 0; total[d]++; if (x.issue !== 'passe') arretees[d]++; }
  const p = arretees.map((a, q) => a / total[q]);
  assert.ok(total[0] > 60 && total[1] > 60 && Math.abs(p[0] - p[1]) < 0.12, `prises arrêtées : hôte ${Math.round(p[0] * 100)} %, invité ${Math.round(p[1] * 100)} %`);
});

test('les deux attaquent presque ensemble : l\'invité qui a touché le premier garde la main', () => {
  const hote = new HoteDuel(PROFIL, creerHasard(2)), invite = new InviteDuel(PROFIL);
  hote.recevoir(invite.message(0, true)!, 0); hote.avancer(0); hote.avancer(L.departS + 0.01);
  let e = hote.etat!; e = avecZone(avecZone(e, 0, 2 * D.pic), 1, 2 * D.pic); hote.etat = e;
  const k = `o${e.deux![1].n}`;
  hote.avancer(L.departS + 0.02, [{ g: 't', c: 'jambes' }]); // l'hôte touche
  assert.equal(hote.etat!.signe!.qui, 0);
  const m = { ...invite.message(1, true)!, n: 99, actes: [{ id: 1, geste: { g: 't', c: 'jambes' } as GesteDuel, vu: { k, a: 2 * D.pic - 0.05 } }] };
  hote.recevoir(m, L.departS + 0.12); hote.avancer(L.departS + 0.12);
  assert.equal(hote.etat!.signe!.qui, 1, 'il avait touché 0,05 s plus tôt : l\'attaque est à lui');
  // Touché après l'hôte : la main reste à l'hôte.
  const h2 = new HoteDuel(PROFIL, creerHasard(2)); h2.recevoir(invite.message(0, true)!, 0); h2.avancer(0); h2.avancer(L.departS + 0.01);
  h2.etat = e; h2.avancer(L.departS + 0.02, [{ g: 't', c: 'jambes' }]);
  h2.recevoir({ ...m, actes: [{ ...m.actes[0], vu: { k, a: 2 * D.pic + 0.05 } }] }, L.departS + 0.12); h2.avancer(L.departS + 0.12);
  assert.equal(h2.etat!.signe!.qui, 0);
});

test('une prise attend la fin sur les deux écrans, mais jamais plus que le maximum', () => {
  const hote = new HoteDuel(PROFIL, creerHasard(2)), invite = new InviteDuel(PROFIL);
  hote.recevoir(invite.message(0, true)!, 0); hote.avancer(0); hote.avancer(L.departS + 0.01);
  hote.etat = { ...hote.etat!, lutteurs: [{ ...hote.etat!.lutteurs[0], ascendant: 100 }, hote.etat!.lutteurs[1]] };
  let t = L.departS + 0.02; hote.avancer(t, [{ g: 'g' }]);
  assert.equal(hote.etat!.phase, 'scene');
  hote.sceneFinie(); t += 3; hote.recevoir({ ...invite.message(t, true)!, n: 50 }, t); hote.avancer(t);
  assert.equal(hote.etat!.phase, 'scene', 'l\'invité joue encore la prise');
  hote.recevoir({ ...invite.message(t, true)!, n: 51, scenes: 1 }, t + 0.1); hote.avancer(t + 0.1);
  assert.notEqual(hote.etat!.phase, 'scene');
});

test('abandon, silence et revanche, comme le combat au chrono', () => {
  const q = partie(0.05, 0, 4, { qui: 1, a: 8 });
  assert.equal(q.hote.vainqueur(), 0); assert.equal(q.hote.abandon, 1);
  const hote = new HoteDuel(PROFIL, creerHasard(2)), invite = new InviteDuel(PROFIL);
  hote.recevoir(invite.message(0, true)!, 0); hote.avancer(0); hote.avancer(L.departS + 0.01);
  hote.avancer(L.departS + L.absenceS + 1);
  assert.equal(hote.phase, 'fin'); assert.equal(hote.vainqueur(), 0, 'l\'invité ne répond plus : l\'hôte gagne');
  // La revanche : les deux la veulent, une nouvelle partie commence.
  const { hote: h, invite: i, t } = partie(0.03, 0, 6);
  h.revanche(); i.revanche(); h.recevoir(i.message(t + 1, true)!, t + 1); h.avancer(t + 1.05);
  assert.equal(h.phase, 'depart'); assert.equal(h.partie, 2); assert.equal(h.etat!.score.points.join(), '0,0');
  i.recevoir(h.message(t + 1.1, true)!, t + 1.1); assert.equal(i.phase, 'depart'); assert.equal(i.partie, 2);
});

// Le relais public (23/12/2026) : broker.emqx.io laisse passer 10 messages par seconde et par téléphone, et jette le reste.
test('aucun téléphone n\'envoie plus que ce que le relais laisse passer, gestes compris', () => {
  for (const ips of [30, 60, 120]) {
    const hote = new HoteDuel(PROFIL, creerHasard(1)), invite = new InviteDuel(PROFIL), partis: [number[], number[]] = [[], []];
    for (let k = 0; k < 20 * ips; k++) {
      const t = k / ips;
      if (k % (ips / 2) === 0) invite.jouer({ g: 'b' }, t);
      const mi = invite.message(t); if (mi) { partis[1].push(t); hote.recevoir(mi, t); }
      hote.avancer(t);
      const mh = hote.message(t); if (mh) { partis[0].push(t); invite.recevoir(mh, t); }
    }
    for (const [q, liste] of partis.entries()) {
      assert.ok(liste.length > 20 * 5, `${liste.length} envois en 20 s`);
      for (const t of liste) { const n = liste.filter((u) => u >= t && u < t + 1 - 1e-6).length; assert.ok(n <= 9, `côté ${q}, ${ips} images/s : ${n} envois en une seconde`); }
    }
  }
});
