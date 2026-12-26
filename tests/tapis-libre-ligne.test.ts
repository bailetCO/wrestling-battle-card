// Le Tapis Libre à deux, en ligne : les règles du dialogue entre les deux téléphones (src/moteur/tapis-libre-ligne.ts).
// Les deux téléphones sont simulés ici, avec un fil qui retarde et perd des messages. Aucun réseau.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { creerHasard, type Hasard } from '../src/moteur/hasard';
import { avancer, distance, peutLancer, tapisNeuf, signalDefense, viseSol, type EtatTapis, type Evenement, type Mode } from '../src/moteur/tapis-libre';
import {
  CLE_REVANCHE, cleValide, commandeDeCle, encoderLigne, etatLisible, faitInvite, HoteLibre, InviteLibre, lireMessageHoteLibre, lireMessageInviteLibre, miroir, textePropre,
  type Profil,
} from '../src/moteur/tapis-libre-ligne';

const L = REGLES.combat3d.tapisLibre.ligne;
const profil = (nom: string): Profil => ({ nom, modele: 'aventurier-sport', tag: 'WBC', couleurs: ['#102040', '#f6d27a'], celebration: 'victoire-poings' });

/** Un joueur simulé : il regarde SON écran (il est le lutteur 0), avance vers l'autre et touche ses boutons. */
function robot(h: Hasard, invite: boolean) {
  let repos = 0;
  return (e: EtatTapis | null, dt: number): { x: number; z: number; cle?: string } => {
    repos -= dt;
    if (!e) return { x: 0, z: 0 };
    const a = e.l[0].pos, b = e.l[1].pos, d = distance(e), x = d > 1.1 ? (b.x - a.x) / d : 0, z = d > 1.1 ? (b.z - a.z) / d : 0;
    const toucher = (cle: string) => { repos = 0.2; return { x, z, cle }; };
    if (repos > 0) return { x, z };
    if (e.phase === 'choix') return e.choix?.qui === 0 ? toucher('g:choix-debout') : { x, z };
    if (e.mode === 'reflexe') {
      const s = signalDefense(e, 0);
      if (s?.maintenant && !s.faux) return toucher(`r:${s.bouton}`);
      if (e.phase === 'sol') return h() < 0.1 ? toucher(h() < 0.5 ? 'r:impact' : 'r:single') : { x, z };
      if (e.phase === 'debout' && d <= 2.6 && peutLancer(e, 0, 'double-jambe') && h() < 0.08) return toucher('r:impact');
      return { x, z };
    }
    if (e.phase === 'sol') { const v = viseSol(e, 0, 0); return v !== 'hors' && peutLancer(e, 0, 'sol') ? toucher(invite ? `s:${v}` : 'g:sol') : { x, z }; }
    if (e.phase === 'debout' && d <= 2 && h() < 0.05) return toucher(h() < 0.7 ? 'b:jambes' : 'b:projection');
    return { x, z };
  };
}

/** Deux téléphones reliés par un fil qui retarde (`delai`) et perd (`perte`) des messages. */
function salle(mode: Mode, o: { delai?: number; perte?: number; graine?: number; sol?: boolean; prets?: boolean } = {}) {
  const graine = o.graine ?? 1, delai = o.delai ?? 0.08, perte = o.perte ?? 0, bruit = creerHasard(graine + 5);
  const hote = new HoteLibre(profil('Hôte'), creerHasard(graine), { mode, sol: o.sol }), invite = new InviteLibre(profil('Invité'));
  if (o.prets !== false) { hote.pret(); invite.pret = true; }
  const rH = robot(creerHasard(graine + 1), false), rI = robot(creerHasard(graine + 2), true);
  const versHote: { a: number; texte: string }[] = [], versInvite: { a: number; texte: string }[] = [];
  const vusHote: Evenement[] = [], vusInvite: Evenement[] = [];
  const s = { t: 0, hote, invite, vusHote, vusInvite, tailleMax: 0, inviteMuet: false, hoteMuet: false, robots: true };
  const passe = () => bruit() >= perte;
  const image = (dt = 1 / 60) => {
    s.t += dt;
    while (versHote.length && versHote[0].a <= s.t) { const m = lireMessageInviteLibre(versHote.shift()!.texte); assert.ok(m, 'message de l’invité lisible'); hote.recevoir(m, s.t); }
    while (versInvite.length && versInvite[0].a <= s.t) { const m = lireMessageHoteLibre(versInvite.shift()!.texte); assert.ok(m, 'message de l’hôte lisible'); invite.recevoir(m, s.t); }
    const ci = s.robots ? rI(invite.phase === 'combat' ? invite.etat(s.t) : null, dt) : { x: 0, z: 0 };
    if (ci.cle) invite.jouer(ci.cle);
    vusInvite.push(...invite.evenements());
    const mi = invite.message(s.t, ci.x, ci.z);
    if (mi && !s.inviteMuet && passe()) versHote.push({ a: s.t + delai, texte: encoderLigne(mi) });
    const ch = s.robots ? rH(hote.phase === 'combat' ? hote.etat : null, dt) : { x: 0, z: 0 };
    vusHote.push(...hote.avancer(s.t, { x: ch.x, z: ch.z, touches: ch.cle ? [ch.cle] : [] }));
    const mh = hote.message(s.t);
    if (mh && !s.hoteMuet && passe()) { const texte = encoderLigne(mh); s.tailleMax = Math.max(s.tailleMax, texte.length); versInvite.push({ a: s.t + delai, texte }); }
  };
  const jusqua = (fini: () => boolean, maxS: number) => { const fin = s.t + maxS; while (!fini() && s.t < fin) image(); return fini(); };
  return { ...s, s, image, jusqua };
}

test('les boutons : seuls les noms connus passent ; un bouton devient le geste de la situation', () => {
  for (const cle of ['r:impact', 'r:sprawl', 'b:jambes', 'b:preparer', 'g:sol', 'g:provocation', 'g:choix-dessus', 's:zone', 's:coeur', CLE_REVANCHE]) assert.ok(cleValide(cle), cle);
  for (const cle of ['', 'impact', 'r:', 'r:inconnu', 'g:double-jambe', 'g:fin', 's:partout', 'x:autre', 'r:impact:1', '__proto__:x']) assert.ok(!cleValide(cle), cle);
  const p = salle('reflexe'); p.jusqua(() => p.hote.phase === 'combat' && p.hote.etat?.phase === 'debout', 10);
  const e = p.hote.etat!;
  assert.equal(commandeDeCle(e, 0, 'r:impact').geste, 'double-jambe');
  assert.deepEqual(commandeDeCle(e, 1, 's:coeur'), { geste: 'sol', vise: 'coeur' });
  assert.deepEqual(commandeDeCle(e, 1, 'g:double-jambe'), {});
});

test('le miroir : l’invité se voit à gauche ; deux miroirs rendent le combat d’origine ; ce qu’il lit est ce que vit son lutteur', () => {
  for (const mode of ['libre', 'folk', 'reflexe'] as Mode[]) {
    const p = salle(mode, { graine: 3, sol: true }); let vus = 0;
    for (let i = 0; i < 60 * 90; i++) {
      p.image();
      const e = p.hote.etat;
      if (!e || i % 7) continue;
      const m = miroir(e); vus++;
      const rond = (x: unknown) => JSON.parse(JSON.stringify(x, (k, v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.round((k === 'cap' ? Math.cos(v) + 2 * Math.sin(v) : v) * 1e7) / 1e7 : v))) as unknown; // un cap et le même un tour plus loin : la même direction
      assert.deepEqual(rond(miroir(m)), rond(e));
      assert.ok(Math.abs(distance(m) - distance(e)) < 1e-9);
      assert.deepEqual(m.score, [e.score[1], e.score[0]]);
      assert.ok(Math.abs(m.l[0].pos.x + e.l[1].pos.x) < 1e-9 && Math.abs(m.l[0].pos.z + e.l[1].pos.z) < 1e-9);
      assert.deepEqual(signalDefense(m, 0), signalDefense(e, 1));
      for (const g of ['double-jambe', 'feinte', 'sol', 'provocation']) assert.equal(peutLancer(m, 0, g), peutLancer(e, 1, g), g);
    }
    assert.ok(vus > 100);
  }
});

test('une annonce parle à celui qui la lit : « Tu » pour l’un, « Il » pour l’autre, et le ton suit', () => {
  const f = faitInvite({ type: 'annonce', texte: 'Feinte !', sous: 'Il a mordu : attaque !', sous1: 'Tu as mordu', ton: 'or', ton1: 'rouge', qui: 0 });
  assert.deepEqual(f, { type: 'annonce', texte: 'Feinte !', sous: 'Tu as mordu', ton: 'rouge', qui: 1 });
  assert.deepEqual(faitInvite({ type: 'points', qui: 1, n: 4, texte: 'Sur le dos' }), { type: 'points', qui: 0, n: 4, texte: 'Sur le dos' });
  // Dans un vrai combat : ce que l'invité lit n'est jamais adressé à l'autre.
  const tu = (x: Evenement) => /\b(Tu|Ton|Ta|toi)\b/.test(`${x.texte ?? ''} ${x.sous ?? ''}`);
  let tuHote = 0, tuInvite = 0;
  for (const mode of ['folk', 'reflexe'] as Mode[]) for (const graine of [11, 12]) {
    const p = salle(mode, { graine, sol: true }); p.jusqua(() => p.hote.phase === 'fin' && p.invite.phase === 'fin', 900);
    tuHote += p.vusHote.filter(tu).length; tuInvite += p.vusInvite.filter(tu).length;
    for (const x of p.vusHote) assert.ok(!('ton1' in x) && !('texte1' in x) && !('sous1' in x));
    // Une même annonce n'est jamais « Tu » pour les deux à la fois.
    p.vusHote.forEach((x, i) => { const y = p.vusInvite[i]; if (y && x.type === 'annonce' && x.texte === y.texte && x.sous === y.sous) assert.ok(!tu(x) || /Touche|Contre/.test(x.sous ?? ''), `${x.texte} / ${x.sous}`); });
  }
  assert.ok(tuHote > 0 && tuInvite > 0, `${tuHote} ${tuInvite}`);
});

for (const mode of ['libre', 'folk', 'reflexe'] as Mode[]) {
  test(`un combat entier à deux en ${mode}, avec du retard et des messages perdus : il se termine, les deux lisent le même résultat`, () => {
    for (const graine of [1, 2, 3]) {
      const p = salle(mode, { graine, delai: 0.12, perte: 0.15, sol: graine === 2 });
      assert.ok(p.jusqua(() => p.hote.phase === 'fin' && p.invite.phase === 'fin', 900), `fini (graine ${graine})`);
      const e = p.hote.etat!, g = p.hote.vainqueur();
      assert.ok(g === 0 || g === 1); assert.equal(p.hote.abandon, null);
      assert.equal(p.invite.vainqueur(), g === 0 ? 1 : 0); // chacun dans sa vue
      const vue = p.invite.etat(p.s.t)!;
      assert.deepEqual(vue.score, [e.score[1], e.score[0]]);
      // Les événements : la fin est lue une seule fois par l'invité, et il a vu des points tomber.
      assert.equal(p.vusInvite.filter((x) => x.type === 'fin').length, 1);
      assert.equal(p.vusInvite.find((x) => x.type === 'fin')!.qui, g === 0 ? 1 : 0);
      if (e.score[0] + e.score[1] > 0) assert.ok(p.vusInvite.some((x) => x.type === 'points'));
      assert.ok(p.s.tailleMax < L.tailleMax, `message de ${p.s.tailleMax} caractères`);
    }
  });
}

test('sans perte, l’invité lit exactement les mêmes événements que l’hôte, dans l’ordre, chacun de son côté', () => {
  const p = salle('reflexe', { graine: 4, delai: 0.05 });
  assert.ok(p.jusqua(() => p.hote.phase === 'fin' && p.invite.phase === 'fin', 900));
  for (let i = 0; i < 30; i++) p.image();
  assert.equal(p.vusInvite.length, p.vusHote.length);
  p.vusHote.forEach((x, i) => { const y = p.vusInvite[i]; assert.equal(y.type, x.type); if (x.qui !== undefined) assert.equal(y.qui, x.qui === 0 ? 1 : 0); if (x.n !== undefined) assert.equal(y.n, x.n); });
});

test('le compte à rebours : rien ne se joue avant le signal ; le style est celui choisi par le créateur', () => {
  const p = salle('folk'); p.s.robots = false;
  assert.equal(p.hote.phase, 'attente'); assert.equal(p.hote.message(0, true), null); // personne à qui parler
  p.jusqua(() => p.hote.phase === 'depart', 2);
  assert.equal(p.hote.etat!.mode, 'folk'); assert.deepEqual(p.hote.etat!.manuel, [false, false]);
  const d0 = p.hote.dans(p.s.t); assert.ok(d0 > L.departS - 0.3 && d0 <= L.departS);
  p.invite.jouer('b:jambes'); const avant = JSON.stringify(p.hote.etat);
  for (let i = 0; i < 60; i++) p.image();
  assert.equal(JSON.stringify(p.hote.etat), avant); assert.ok(p.hote.dans(p.s.t) < d0 - 0.9);
  assert.ok(p.jusqua(() => p.hote.phase === 'combat', L.departS + 1));
  assert.ok(p.jusqua(() => p.invite.phase === 'combat', 1));
  assert.deepEqual(p.invite.profils.map((x) => x.nom), ['Invité', 'Hôte']);
  const r = salle('reflexe', { sol: true }); r.jusqua(() => r.hote.phase === 'combat', 10);
  assert.deepEqual(r.hote.etat!.manuel, [true, true]); assert.equal(r.hote.etat!.solActif, true);
  assert.notEqual(r.hote.etat!.replace?.rebours, true); // pas de second compte à rebours
});

test('un bouton répété dix fois par le réseau n’est joué qu’une fois ; un vieux message est ignoré', () => {
  const p = salle('reflexe'); p.s.robots = false;
  p.jusqua(() => p.hote.phase === 'combat' && p.hote.etat?.phase === 'debout', 10);
  p.invite.jouer('g:provocation');
  const m = lireMessageInviteLibre(encoderLigne(p.invite.message(p.s.t, 0, 0, true)!))!;
  let provocations = 0;
  for (let i = 0; i < 10; i++) { p.hote.recevoir({ ...m, n: m.n + i }, p.s.t); provocations += p.hote.avancer(p.s.t += 1 / 60, { x: 0, z: 0, touches: [] }).filter((x) => x.texte === 'Provocation').length; }
  assert.equal(provocations, 1);
  const x0 = p.hote.etat!.l[1].pos.x;
  p.hote.recevoir({ ...m, n: 1, x: 1, z: 0, actes: [] }, p.s.t); // en retard : son joystick d'alors ne compte plus
  for (let i = 0; i < 30; i++) p.hote.avancer(p.s.t += 1 / 60, { x: 0, z: 0, touches: [] });
  assert.ok(Math.abs(p.hote.etat!.l[1].pos.x - x0) < 0.05);
});

test('le joystick de l’invité est dans sa vue : « vers l’autre » le rapproche bien de l’hôte', () => {
  const p = salle('libre'); p.s.robots = false;
  p.jusqua(() => p.hote.phase === 'combat' && p.hote.etat?.phase === 'debout', 10);
  const d0 = distance(p.hote.etat!), vue = p.invite.etat(p.s.t)!;
  assert.ok(vue.l[0].pos.x < vue.l[1].pos.x); // il se voit à gauche
  for (let i = 0; i < 40; i++) { p.s.t += 1 / 60; p.hote.recevoir(lireMessageInviteLibre(encoderLigne(p.invite.message(p.s.t, 1, 0, true)!))!, p.s.t); p.hote.avancer(p.s.t, { x: 0, z: 0, touches: [] }); }
  assert.ok(distance(p.hote.etat!) < d0 - 0.3);
});

test('coupure : invité muet, l’ordinateur joue à sa place (J7) ; 10 s, il a quitté, sans signal de départ (J9 : une coupure)', () => {
  const p = salle('libre'); p.s.robots = false;
  p.jusqua(() => p.hote.phase === 'combat' && p.hote.etat?.phase === 'debout', 10);
  // Il avançait quand la connexion a coupé.
  p.hote.recevoir(lireMessageInviteLibre(encoderLigne(p.invite.message(p.s.t, 1, 0, true)!))!, p.s.t);
  p.s.inviteMuet = true;
  for (let i = 0; i < 60 * (L.silenceS + 0.2); i++) p.image();
  assert.equal(p.hote.phase, 'combat'); assert.ok(p.hote.silence(p.s.t) > L.alerteS);
  assert.equal(p.hote.remplace, true); // F3 bis (J7, 22/12/2026) : avant, son lutteur s'arrêtait
  for (let i = 0; i < 60 * (L.absenceS - L.silenceS); i++) p.image();
  assert.equal(p.hote.phase, 'fin'); assert.equal(p.hote.abandon, 1); assert.equal(p.hote.vainqueur(), 0);
  assert.equal(p.hote.finPar, 'coupure'); // il n'a rien dit : une coupure de réseau, pas un départ (J9)
  // L'invité, lui, continue de recevoir l'hôte : il apprend qu'il a été compté absent.
  assert.equal(p.invite.abandon, 0); assert.equal(p.invite.vainqueur(), 1);
});

test('coupure côté hôte : l’invité le voit (« ne répond plus »), puis la connexion est perdue', () => {
  const p = salle('reflexe'); p.jusqua(() => p.invite.phase === 'combat', 10);
  p.s.hoteMuet = true;
  for (let i = 0; i < 60 * 2; i++) p.image();
  assert.ok(p.invite.silence(p.s.t) > L.alerteS); assert.ok(!p.invite.hotePerdu(p.s.t));
  // L'image se fige : les chronos n'avancent pas plus que prévu, les positions ne sont pas inventées.
  const a = p.invite.etat(p.s.t)!, b = p.invite.etat(p.s.t + 5)!;
  assert.deepEqual(a.l.map((l) => l.pos), b.l.map((l) => l.pos)); assert.ok(a.temps - b.temps <= 1e-9);
  for (let i = 0; i < 60 * L.absenceS; i++) p.image();
  assert.ok(p.invite.hotePerdu(p.s.t));
});

test('entre deux messages, l’invité voit avancer les passages au sol et les relevés ; pendant le tombé, son chrono est arrêté', () => {
  const p = salle('libre'); p.jusqua(() => p.invite.phase === 'combat', 10);
  const voir = (change: (e: EtatTapis) => void) => { const e = structuredClone(p.hote.etat!); change(e); (p.invite as unknown as { recu: EtatTapis }).recu = e; const t = (p.invite as unknown as { recuA: number }).recuA; return [p.invite.etat(t + 0.02)!, p.invite.etat(t + 0.05)!] as const; };
  const sol = (tombe?: number) => (e: EtatTapis) => { e.phase = 'sol'; e.scene = null; e.sol = { dessus: 0, age: 0, centres: [0.5, 0.5], retournements: 0, roule: 1, danger: null, corps: { pos: 'ventre', place: { x: 0, z: 0, cap: 0, cote: 1 }, mouv: { type: 'ceinture', age: 0.3, duree: 1.5 } }, ...(tombe === undefined ? {} : { tombe }) } as unknown as EtatTapis['sol']; };
  const ecart = (x: number, y: number) => Math.abs(y - x - 0.03) < 1e-6;
  let [a, b] = voir(sol()); assert.ok(ecart(a.sol!.corps!.mouv!.age, b.sol!.corps!.mouv!.age)); assert.ok(ecart(b.temps, a.temps));
  [a, b] = voir(sol(1)); assert.ok(ecart(a.sol!.corps!.mouv!.age, b.sol!.corps!.mouv!.age)); assert.equal(a.temps, b.temps);
  [a, b] = voir((e) => { e.phase = 'replace'; e.scene = null; e.sol = null; e.replace = { cibles: [{ x: -1, z: 0 }, { x: 1, z: 0 }], attente: 0.9, leve: 1.3, signal: 1, arrives: false, sol: null } as EtatTapis['replace']; });
  assert.ok(ecart(b.replace!.attente, a.replace!.attente));
});
test('deux versions du jeu : le combat ne part pas, chacun le sait ; il part quand le bon jeu arrive', () => {
  const sans = (texte: string) => { const { p: _p, ...o } = JSON.parse(texte) as Record<string, unknown>; return JSON.stringify(o); };
  const hote = new HoteLibre(profil('Hôte'), creerHasard(1), { mode: 'libre' }), invite = new InviteLibre(profil('Invité')); hote.pret(); invite.pret = true;
  // Un invité d'avant (sans numéro) : pas de départ, pas de réponse (il lit « salle introuvable »).
  hote.recevoir(lireMessageInviteLibre(sans(encoderLigne(invite.message(0, 0, 0, true)!)))!, 0); hote.avancer(0.1, { x: 0, z: 0, touches: [] });
  assert.ok(hote.autreVersion); assert.equal(hote.phase, 'attente'); assert.equal(hote.message(0.1, true), null);
  // Une version d'après : pas de départ non plus, mais elle reçoit une réponse, donc elle le sait aussi.
  hote.recevoir({ ...invite.message(0.2, 0, 0, true)!, p: L.protocole + 1 }, 0.2); hote.avancer(0.3, { x: 0, z: 0, touches: [] });
  assert.ok(hote.autreVersion); assert.equal(hote.phase, 'attente'); const rep = hote.message(0.3, true); assert.ok(rep);
  // L'invité à jour devant un hôte d'avant.
  invite.recevoir(lireMessageHoteLibre(sans(encoderLigne(rep)))!, 0.4); assert.ok(invite.autreVersion); assert.equal(invite.reglage, null);
  // Le bon jeu : tout repart.
  hote.recevoir(lireMessageInviteLibre(encoderLigne(invite.message(0.5, 0, 0, true)!))!, 0.5); hote.avancer(0.6, { x: 0, z: 0, touches: [] }); assert.ok(!hote.autreVersion); assert.equal(hote.phase, 'depart');
  invite.recevoir(lireMessageHoteLibre(encoderLigne(hote.message(0.7, true)!))!, 0.7); assert.ok(!invite.autreVersion); assert.ok(invite.reglage);
});
test('un relevé ou un tombé abîmé en route : l’état est refusé (l’affichage ne saurait pas le lire)', () => {
  const p = salle('libre'); p.jusqua(() => p.invite.phase === 'combat', 10); const e = structuredClone(p.hote.etat!) as unknown as Record<string, unknown>;
  e.scene = null; e.sol = null; e.phase = 'replace'; const replace = { cibles: [{ x: -1, z: 0 }, { x: 1, z: 0 }], attente: 0.9, signal: 1, arrives: false, sol: null };
  for (const [leve, ok] of [[undefined, true], [1.9, true], ['x', false], [{}, false], [-1, false]] as const) { e.replace = { ...replace, ...(leve === undefined ? {} : { leve }) }; assert.equal(etatLisible(e), ok, String(leve)); }
  e.replace = null; e.phase = 'sol'; const sol = { dessus: 0, age: 0, centres: [0.5, 0.5], retournements: 0, roule: 0, danger: null };
  for (const [tombe, ok] of [[1.2, true], ['x', false], [null, false]] as const) { e.sol = { ...sol, tombe }; assert.equal(etatLisible(e), ok, String(tombe)); }
});
test('quitter : celui qui quitte pendant le combat perd, dans la vue de chacun', () => {
  const a = salle('libre'); a.jusqua(() => a.invite.phase === 'combat', 10);
  a.invite.quitter(); assert.equal(a.invite.vainqueur(), 1);
  a.jusqua(() => a.hote.phase === 'fin', 2);
  assert.equal(a.hote.abandon, 1); assert.equal(a.hote.vainqueur(), 0); assert.ok(a.hote.inviteParti);
  const b = salle('libre'); b.jusqua(() => b.invite.phase === 'combat', 10);
  b.hote.quitter(); assert.equal(b.hote.vainqueur(), 1);
  b.jusqua(() => b.invite.phase === 'fin', 2);
  assert.equal(b.invite.abandon, 1); assert.equal(b.invite.vainqueur(), 0);
});

test('style Réflexe : le retard du réseau est rendu à la fenêtre de défense de l’invité, jamais plus que le plafond', () => {
  const vite = salle('reflexe', { delai: 0.02 }); vite.jusqua(() => vite.hote.phase === 'combat' && vite.hote.etat?.phase === 'debout', 10);
  const lent = salle('reflexe', { delai: 0.1 }); lent.jusqua(() => lent.hote.phase === 'combat' && lent.hote.etat?.phase === 'debout', 10);
  const tresLent = salle('reflexe', { delai: 0.6 }); tresLent.jusqua(() => tresLent.hote.phase === 'combat' && tresLent.hote.etat?.phase === 'debout', 15);
  const pv = vite.hote.fenetrePlusInvite(), pl = lent.hote.fenetrePlusInvite();
  assert.ok(pv > 0.04 && pv < 0.15, String(pv)); // un aller et retour de 0,04 s, et l'attente entre deux images : rien de plus (25/12/2026)
  assert.ok(pl > 0.2 && pl < 0.35, String(pl)); // 0,2 s d'aller et retour
  assert.equal(tresLent.hote.fenetrePlusInvite(), L.fenetrePlusMaxS);
  assert.deepEqual(lent.hote.etat!.fenetrePlus, [0, pl]); // l'hôte, lui, n'a pas de retard
  assert.equal(miroir(lent.hote.etat!).fenetrePlus![0], pl); // l'invité voit son signal s'allumer plus tôt
  assert.equal(salle('libre').hote.fenetrePlusInvite(), 0);
});

test('la revanche part quand les deux la demandent : nouveau combat, compte à rebours, événements remis à zéro ; jamais après un départ', () => {
  const p = salle('reflexe', { graine: 6 });
  assert.ok(p.jusqua(() => p.hote.phase === 'fin' && p.invite.phase === 'fin', 900));
  p.s.robots = false; const lus = p.vusInvite.length;
  p.hote.avancer(p.s.t, { x: 0, z: 0, touches: [CLE_REVANCHE] });
  for (let i = 0; i < 30; i++) p.image();
  assert.equal(p.hote.phase, 'fin'); assert.deepEqual(p.invite.revanche, [false, true]); // l'invité voit que l'hôte la demande
  p.invite.jouer(CLE_REVANCHE);
  assert.ok(p.jusqua(() => p.hote.phase === 'depart', 2)); assert.equal(p.hote.partie, 2);
  assert.deepEqual(p.hote.etat!.score, [0, 0]);
  assert.ok(p.jusqua(() => p.invite.phase === 'combat', L.departS + 2)); assert.equal(p.invite.partie, 2);
  assert.equal(p.vusInvite.slice(lus).filter((x) => x.type === 'fin').length, 0); // la fin du premier combat n'est pas rejouée
  // Après un départ : pas de revanche.
  const q = salle('libre'); q.jusqua(() => q.invite.phase === 'combat', 10); q.s.robots = false;
  q.invite.quitter(); q.jusqua(() => q.hote.phase === 'fin', 2);
  q.hote.avancer(q.s.t, { x: 0, z: 0, touches: [CLE_REVANCHE] });
  for (let i = 0; i < 60; i++) q.image();
  assert.equal(q.hote.phase, 'fin'); assert.equal(q.hote.partie, 1);
});

test('rien n’est cru sur parole : messages trop longs, boutons inconnus, joystick trop fort, noms à rallonge', () => {
  const inv = new InviteLibre({ nom: `Zed\u0007${'x'.repeat(80)}`, modele: '../../secret', tag: 'TROPLONGTAG', couleurs: ['rouge', '#12ab9F'], celebration: 'c' });
  const bon = inv.message(0, 3, 4, true)!;
  const lu = lireMessageInviteLibre(encoderLigne(bon))!;
  assert.ok(Math.abs(Math.hypot(lu.x, lu.z) - 1) < 1e-6); assert.equal(lu.moi.nom.length, L.nomMax); assert.ok(!lu.moi.nom.includes('\u0007'));
  assert.equal(lu.moi.modele, ''); assert.equal(lu.moi.tag.length, 8); assert.deepEqual(lu.moi.couleurs, ['', '#12ab9F']);
  assert.equal(lireMessageInviteLibre(JSON.stringify({ ...bon, actes: [{ id: 1, cle: 'g:double-jambe' }] })), null);
  assert.equal(lireMessageInviteLibre(JSON.stringify({ ...bon, actes: Array.from({ length: L.actesMax + 1 }, (_, i) => ({ id: i + 1, cle: 'r:impact' })) })), null);
  assert.equal(lireMessageInviteLibre(JSON.stringify({ ...bon, x: 'gauche' })), null);
  assert.equal(lireMessageInviteLibre(`${' '.repeat(L.tailleMax)}{}`), null);
  for (const t of ['', 'null', '[]', '{"t":"h"}', '{"t":"i"}']) { assert.equal(lireMessageInviteLibre(t), null); assert.equal(lireMessageHoteLibre(t), null); }
  const p = salle('folk'); p.jusqua(() => p.hote.phase === 'combat', 10);
  const m = p.hote.message(p.s.t, true)!, texte = encoderLigne(m);
  assert.ok(lireMessageHoteLibre(texte));
  const casse = (f: (o: Record<string, unknown>) => void) => { const o = JSON.parse(texte) as Record<string, unknown>; f(o); return lireMessageHoteLibre(JSON.stringify(o)); };
  assert.equal(casse((o) => { o.phase = 'ailleurs'; }), null);
  assert.equal(casse((o) => { (o.e as { l: unknown[] }).l.pop(); }), null);
  assert.equal(casse((o) => { (o.e as { mode: string }).mode = 'catch'; }), null);
  assert.equal(casse((o) => { o.f = [{ type: 'script' }]; }), null);
  assert.equal(casse((o) => { o.f = [{ type: 'annonce', texte: 'x'.repeat(500), ton: 'vert' }]; })!.f[0].texte!.length, 80);
  assert.equal(textePropre('  <b>Zed</b>\n '), '<b>Zed</b>'); // l'écran échappe ; ici on coupe et on nettoie seulement
  // Un nombre « sans fin » du moteur (jamais feinté) fait l'aller et retour sans casser l'état.
  assert.ok(lireMessageHoteLibre(texte)!.e!.l[0].feinteS > 1e6);
});

test('le compte à rebours ne part que lorsque les deux écrans sont prêts (la scène 3D de chacun est chargée)', () => {
  const p = salle('reflexe', { prets: false, sol: true }); p.s.robots = false;
  for (let i = 0; i < 120; i++) p.image();
  assert.equal(p.hote.phase, 'attente'); assert.equal(p.hote.profilInvite?.nom, 'Invité'); // ils se voient déjà
  assert.deepEqual(p.invite.reglage, { mode: 'reflexe', sol: true }); assert.equal(p.invite.profils[1].nom, 'Hôte'); // l'invité connaît le style et son adversaire
  p.hote.pret();
  for (let i = 0; i < 60; i++) p.image();
  assert.equal(p.hote.phase, 'attente');
  p.invite.pret = true;
  assert.ok(p.jusqua(() => p.hote.phase === 'depart', 1));
});

test('un conseil de défense (« Touche Sprawl au signal ») n’est lu que par celui qui devait défendre', () => {
  let conseils = 0;
  for (const graine of [21, 22, 23]) {
    const p = salle('reflexe', { graine }); p.jusqua(() => p.hote.phase === 'fin' && p.invite.phase === 'fin', 900);
    p.vusHote.forEach((x, i) => {
      const y = p.vusInvite[i];
      if (!y || x.type !== 'annonce' || !/^(Pas de |Trop tôt|Mauvais bouton)/.test(x.texte ?? '')) return;
      conseils++;
      // `qui` : celui qui devait défendre. Lui lit le conseil ; l'autre lit seulement le titre.
      assert.equal(!!x.sous, x.qui === 0, `${x.texte} / ${x.sous}`); assert.equal(!!y.sous, y.qui === 0, `${y.texte} / ${y.sous}`);
    });
  }
  assert.ok(conseils > 0);
});

test('l’écran à deux : les boutons partent par leur nom, l’invité joint ce qu’il a visé au sol, la salle ouvre « Entre amis »', async () => {
  const { readFileSync } = await import('node:fs');
  const jeu = readFileSync('src/page/tapis-libre/jeu.ts', 'utf8'), salon = readFileSync('src/page/ecrans/tapis-libre-ligne.ts', 'utf8');
  assert.match(jeu, /if \(!o\.ligne\) return demander\(commandeDeCle\(e, 0, cle\)\.geste \?\? null\);/); // contre l'ordinateur : rien ne change
  assert.match(jeu, /cle === 'g:sol' && o\.ligne\.invite \? `s:\$\{viseSol\(e, 0, 0\)\}` : cle/);
  assert.match(jeu, /if \(o\.ligne\) \{ if \(gel > 0\) gel -= dt; imageLigne\(dt\); \}/); // à deux, le combat ne se fige jamais sur un seul téléphone
  assert.match(jeu, /const lancer = \(\) => \(o\.ligne \? void touchesLigne\.push\(CLE_REVANCHE\) : depart\(false\)\);/);
  assert.doesNotMatch(jeu, /demander\((?!commandeDeCle)/); // plus aucun bouton ne court-circuite `appuyer`
  assert.match(salon, /filRelais\(code, role, perso \? \[perso\] : undefined, SUJET\)/); assert.match(salon, /const SUJET = 'tapislibre'/);
  assert.match(salon, /joueur: modeleNation\(profil\.modele, profil\.nation\)/); assert.match(salon, /fin: \(_gagne, info\) => \{/); assert.match(salon, /compterFin\(code, partieVue, x\.gagne, x\.raison, maintenant\(\) - debut, nomAdverse, info\)/); // étape 3 : la fin compte (une fois par partie)
  assert.match(salon, /adverse\.nom && adverse\.nom !== 'Toi' \? adverse\.nom : classe \? 'Ton adversaire' : 'Ton ami'/);
});

// Le relais public (23/12/2026) : broker.emqx.io laisse passer 10 messages par seconde et par téléphone, et jette le reste.
const LIMITE_RELAIS = 10;
/** Les heures d'envoi d'un joueur pendant 20 s, `ips` images par seconde, en touchant un bouton de temps en temps. */
function envois(ips: number, message: (t: number) => object | null, toucher: () => void): number[] {
  const l: number[] = [];
  for (let k = 0; k < 20 * ips; k++) { if (k % (ips / 2) === 0) toucher(); if (message(k / ips)) l.push(k / ips); }
  return l;
}

test('aucun téléphone n’envoie plus que ce que le relais laisse passer, boutons touchés compris', () => {
  assert.ok(L.envoiInviteHz <= LIMITE_RELAIS - 1, 'l’invité garde une marge'); assert.ok(L.envoiHoteHz <= LIMITE_RELAIS);
  for (const ips of [30, 60, 120]) {
    const p = salle('libre'); p.s.robots = false; assert.ok(p.jusqua(() => p.hote.phase === 'combat', 20)); const t0 = p.s.t;
    const invite = envois(ips, (t) => p.invite.message(t0 + 1 + t, 1, 0), () => p.invite.jouer('b:jambes')), hote = envois(ips, (t) => p.hote.message(t0 + 1 + t), () => undefined);
    for (const [nom, l, max] of [['invité', invite, LIMITE_RELAIS - 1], ['hôte', hote, LIMITE_RELAIS]] as const) {
      assert.ok(l.length > 20 * 5, `${nom} à ${ips} images/s : ${l.length} envois en 20 s`);
      for (const t of l) { const n = l.filter((u) => u >= t && u < t + 1 - 1e-6).length; assert.ok(n <= max, `${nom} à ${ips} images/s : ${n} envois en une seconde`); }
    }
  }
});

test('à travers le relais et sa limite, une marche de l’invité n’est jamais coupée', () => {
  const p = salle('libre'); p.s.robots = false; assert.ok(p.jusqua(() => p.hote.phase === 'combat', 20));
  let seconde = -1, passes = 0, dernier = 0, pire = 0;
  for (const t of envois(60, (x) => p.invite.message(p.s.t + 1 + x, 1, 0), () => p.invite.jouer('b:jambes'))) {
    if (Math.floor(t) !== seconde) { seconde = Math.floor(t); passes = 0; }
    if (++passes > LIMITE_RELAIS) continue; // jeté par le relais
    pire = Math.max(pire, t - dernier); dernier = t;
  }
  assert.ok(pire < L.commandeMaxS, `${pire.toFixed(2)} s sans commande : son lutteur s’arrête`);
});

test('à l’écran de l’invité, personne ne traverse l’autre, même collés avec beaucoup de retard ; deux images au même instant ne cassent rien', () => {
  for (const [delai, gigue] of [[0.1, 0.1], [0.2, 0], [0.25, 0.1]]) {
    const bruit = creerHasard(4), hote = new HoteLibre(profil('Hôte'), creerHasard(1), { mode: 'libre' }), invite = new InviteLibre(profil('Invité')); hote.pret(); invite.pret = true;
    const versHote: { a: number; texte: string }[] = [], versInvite: { a: number; texte: string }[] = []; let t = 0, dH = 0, dI = 0, avant: { x: number; z: number } | null = null, pire = 0, images = 0;
    for (let k = 0; k < 60 * 14; k++) {
      t += 1 / 60;
      while (versHote.length && versHote[0].a <= t) hote.recevoir(lireMessageInviteLibre(versHote.shift()!.texte)!, t);
      while (versInvite.length && versInvite[0].a <= t) invite.recevoir(lireMessageHoteLibre(versInvite.shift()!.texte)!, t);
      const e = invite.phase === 'combat' ? invite.etat(t) : null; let c = { x: 0, z: 0 };
      if (e) { const d = distance(e) || 1; c = { x: (e.l[1].pos.x - e.l[0].pos.x) / d, z: (e.l[1].pos.z - e.l[0].pos.z) / d }; }
      const mi = invite.message(t, c.x, c.z); if (mi) { dH = Math.max(dH, t + delai + gigue * bruit()); versHote.push({ a: dH, texte: encoderLigne(mi) }); }
      if (e?.phase === 'debout') {
        const p = invite.places(e, t, 1 / 60, c); images++; if (k % 50 === 0) invite.places(e, t, 0, c); // la même image deux fois
        assert.ok(p.every((q) => Number.isFinite(q.x) && Number.isFinite(q.z)), 'une place lisible');
        assert.ok(Math.hypot(p[1].x - p[0].x, p[1].z - p[0].z) > 0.6, `ils se traversent (retard ${delai} s)`);
        if (avant) pire = Math.max(pire, Math.hypot(p[0].x - avant.x, p[0].z - avant.z)); avant = { ...p[0] };
      } else avant = null;
      hote.avancer(t, { x: 0, z: 0, touches: [] }); const mh = hote.message(t); if (mh) { dI = Math.max(dI, t + delai + gigue * bruit()); versInvite.push({ a: dI, texte: encoderLigne(mh) }); }
    }
    assert.ok(images > 300, String(images)); assert.ok(pire < 0.15, `retard ${delai} s : un bond de ${pire.toFixed(2)} m`);
  }
});
test('Accrochage en ligne (0.146.0) : chacun voit le bon lutteur tenu, et un état mal formé est refusé', () => {
  for (const [id, prise, d] of [['controle-nuque', 'tour-de-hanche', 1.2], ['controle-jambe', 'simple-jambe', 1.7]] as const) {
    const e = tapisNeuf({ mode: 'reflexe', manuel: [true, true] }), h = () => 0.5, rien = { x: 0, z: 0 };
    e.l[0].pos = { x: -d / 2, z: 0 }; e.l[1].pos = { x: d / 2, z: 0 };
    avancer(e, 1 / 60, [{ ...rien, geste: id }, rien], h); for (let i = 0; i < 90 && !e.accroche; i++) avancer(e, 1 / 60, [rien, rien], h);
    assert.equal(e.accroche?.qui, 0); assert.ok(etatLisible(e));
    const m = miroir(e); assert.equal(m.accroche?.qui, 1); assert.equal(signalDefense(m, 0)!.maintenant, true, 'l’invité tenu voit son bouton de défense'); assert.deepEqual(miroir(m).accroche, e.accroche);
    for (const faux of [null, {}, { ...e.accroche, qui: 2 }, { ...e.accroche, par: 'toString' }, { ...e.accroche, age: 'x' }, { ...e.accroche, effort: 'x' }]) assert.equal(etatLisible({ ...e, accroche: faux } as unknown as EtatTapis), false, JSON.stringify(faux));
    e.l[0].recharge = 0; avancer(e, 1 / 60, [{ ...rien, geste: prise }, rien], h); assert.ok(e.l[0].geste!.acquis); assert.ok(etatLisible(e)); assert.deepEqual(miroir(miroir(e)).l[0].geste, e.l[0].geste);
    if (id === 'controle-jambe') { assert.equal(typeof e.l[0].geste!.tenait, 'number'); (e.l[0].geste as unknown as { tenait: unknown }).tenait = 'x'; assert.equal(etatLisible(e), false); }
  }
});
