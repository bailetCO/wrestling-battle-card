// Combat au chrono à deux, en ligne (Corentin, 11/12/2026) : le dialogue entre les deux téléphones. Aucun réseau ici :
// les messages passent par un fil simulé, qui peut les retarder ou les perdre.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { phaseChrono, type EtatChrono, type Point } from '../src/moteur/combat-chrono';
import { deciderTapis, memoireTapis } from '../src/moteur/cerveau-tapis';
import { creerHasard } from '../src/moteur/hasard';
import {
  HoteTapis, InviteTapis, choixDeCle, cleDeChoix, encoderMessage, jouerTouche, lireMessageHote, lireMessageInvite,
} from '../src/moteur/tapis-ligne';
import type { Joueur } from '../src/moteur/types';
import { creerCombatChrono } from '../src/moteur/combat-chrono';
import { c, testeur, toujours } from './outils';

const L = REGLES.combatChrono.ligne;
const A = 'usa-explosif', B = 'usa-explosif';
const IMMOBILE: Point = { x: 0, z: 0 };

/** Deux joueurs simulés (le cerveau « normal » du tapis) reliés par un fil : `retard` secondes, `perte` de 0 à 1. */
function partie(retard: number, perte: number, graine = 7, dureeMax = 400) {
  const hote = new HoteTapis(A, creerHasard(graine)), invite = new InviteTapis(B);
  const fil = creerHasard(graine + 1), cerveau = creerHasard(graine + 2);
  const versInvite: { a: number; texte: string }[] = [], versHote: { a: number; texte: string }[] = [];
  let mem = [memoireTapis(), memoireTapis()], t = 0, envoyes = 0, perdus = 0, plusLong = 0;
  const dt = 1 / 30;
  const decider = (e: EtatChrono | null, j: Joueur) => {
    if (!e) return { vitesse: IMMOBILE, touches: [] as string[] };
    const d = deciderTapis(e, j, 'normal', null, mem[j], dt, cerveau);
    mem[j] = d.memoire;
    const choix = d.repondre ?? d.lancer;
    return { vitesse: d.vitesse, touches: d.souffler ? ['souffle'] : choix ? [cleDeChoix(choix)] : [] };
  };
  const poster = (file: typeof versHote, texte: string) => {
    envoyes++; plusLong = Math.max(plusLong, texte.length);
    if (fil() < perte) perdus++; else file.push({ a: t + retard * (0.5 + fil()), texte });
  };
  const livrer = (file: typeof versHote, recevoir: (texte: string) => void) => {
    for (let i = 0; i < file.length;) if (file[i].a <= t) recevoir(file.splice(i, 1)[0].texte); else i++;
  };
  for (; t < dureeMax && hote.phase !== 'fin'; t += dt) {
    livrer(versHote, (x) => { const m = lireMessageInvite(x); if (m) hote.recevoir(m, t); });
    livrer(versInvite, (x) => { const m = lireMessageHote(x); if (m) invite.recevoir(m, t); });
    const moi = hote.phase === 'combat' ? decider(hote.etat, 0) : { vitesse: IMMOBILE, touches: [] };
    hote.avancer(t, moi);
    const lui = invite.phase === 'combat' ? decider(invite.etat(t), 1) : { vitesse: IMMOBILE, touches: [] };
    for (const cle of lui.touches) invite.jouer(cle);
    const mi = invite.message(t, lui.vitesse); if (mi) poster(versHote, encoderMessage(mi));
    const mh = hote.message(t); if (mh) poster(versInvite, encoderMessage(mh));
  }
  // Le dernier état finit par arriver (l'hôte le répète) : ici on le remet en main propre.
  invite.recevoir(lireMessageHote(encoderMessage(hote.message(t, true)!))!, t);
  return { hote, invite, t, envoyes, perdus, plusLong };
}

// Le relais public (23/12/2026) : broker.emqx.io laisse passer 10 messages par seconde et par téléphone, et jette le reste.
describe('Combat en ligne sur le tapis : la limite du relais', () => {
  it('aucun téléphone n\'envoie plus que ce que le relais laisse passer, touches comprises', () => {
    for (const ips of [30, 60, 120]) {
      const hote = new HoteTapis(A, creerHasard(1)), invite = new InviteTapis(B), partis: [number[], number[]] = [[], []];
      for (let k = 0; k < 20 * ips; k++) {
        const t = k / ips;
        if (k % (ips / 2) === 0) invite.jouer('souffle');
        const mi = invite.message(t, { x: 1, z: 0 }); if (mi) { partis[1].push(t); hote.recevoir(mi, t); }
        hote.avancer(t, { vitesse: IMMOBILE, touches: [] });
        if (hote.message(t)) partis[0].push(t);
      }
      for (const [j, max] of [[0, 10], [1, 9]] as const) {
        assert.ok(partis[j].length > 20 * 5, `${partis[j].length} envois en 20 s`);
        for (const t of partis[j]) { const n = partis[j].filter((u) => u >= t && u < t + 1 - 1e-6).length; assert.ok(n <= max, `joueur ${j}, ${ips} images/s : ${n} envois en une seconde`); }
      }
    }
  });
});

describe('Combat en ligne sur le tapis : les chiffres', () => {
  it('sont dans REGLES.combatChrono.ligne', () => {
    assert.equal(L.envoiHoteHz, 10);
    assert.equal(L.envoiInviteHz, 9);
    assert.equal(L.silenceS, 3);
    assert.equal(L.absenceS, 10);
    assert.equal(L.departS, 3);
  });
});

describe('Combat en ligne sur le tapis : une touche', () => {
  const face = () => { const e = creerCombatChrono(testeur({ nom: 'A' }), testeur({ nom: 'B' })); e.pos = [{ x: -0.6, z: 0 }, { x: 0.6, z: 0 }]; return e; };
  it('a un nom qui se relit', () => {
    assert.deepEqual(choixDeCle(cleDeChoix(c('attaque_base'))), { action: 'attaque_base' });
    assert.deepEqual(choixDeCle('attaque_base*'), { action: 'attaque_base', speciale: true });
    assert.equal(choixDeCle('dos'), 'dos');
    assert.equal(choixDeCle('n-importe-quoi'), null);
    assert.equal(choixDeCle('constructor'), null);
  });
  it('lance quand rien n\'arrive, répond quand une technique arrive', () => {
    const H = toujours(0);
    const a = jouerTouche(face(), 0, 'attaque_base', H);
    assert.equal(a.refus, null);
    assert.equal(phaseChrono(a.etat), 'fenetre');
    const b = jouerTouche(a.etat, 1, 'defense', H);
    assert.equal(b.refus, null);
    assert.equal(b.etat.echange, null);
  });
  it('refuse en disant pourquoi, sans rien changer', () => {
    const e = creerCombatChrono(testeur(), testeur()); // trop loin l'un de l'autre
    const r = jouerTouche(e, 0, 'attaque_base', toujours(0));
    assert.ok(r.refus);
    assert.equal(r.etat, e);
    assert.ok(jouerTouche(e, 1, 'dos', toujours(0)).refus);
  });
});

describe('Combat en ligne sur le tapis : les messages', () => {
  it('un message illisible ou trafiqué est ignoré', () => {
    for (const x of ['', 'bonjour', '[]', '{"t":"i"}', '{"t":"i","n":1,"carte":"a","v":{"x":"1","z":0},"actes":[]}',
      '{"t":"i","n":1,"carte":"a","v":{"x":0,"z":0},"actes":[{"id":1,"cle":"tricher"}]}', '{"t":"i","n":1,"carte":"a","v":{"x":0,"z":0},"actes":[{"id":1.5,"cle":"dos"}]}',
      `{"t":"i","n":1,"carte":"a","v":{"x":0,"z":0},"actes":[],"z":"${'x'.repeat(L.tailleMax)}"}`]) assert.equal(lireMessageInvite(x), null, x);
    for (const x of ['', '{}', '{"t":"h","n":1}', '{"t":"h","n":1,"ack":0,"dans":0,"jn":0,"phase":"combat","cartes":["a","b"],"jf":[],"refus":null,"abandon":null,"e":{}}']) assert.equal(lireMessageHote(x), null, x);
  });
  it('un bon message fait l\'aller-retour', () => {
    const m = { t: 'i' as const, n: 3, carte: B, nom: '', quitte: false, v: { x: 0.123456, z: -1 }, actes: [{ id: 1, cle: 'souffle' }] };
    assert.deepEqual(lireMessageInvite(encoderMessage(m)), { ...m, v: { x: 0.123, z: -1 } });
  });
  it('une carte refusée par l\'hôte n\'ouvre pas le combat', () => {
    const hote = new HoteTapis(A, creerHasard(1), (carte) => carte === 'usa-explosif');
    hote.recevoir({ t: 'i', n: 1, carte: 'carte-volee', nom: '', quitte: false, v: IMMOBILE, actes: [] }, 0);
    assert.equal(hote.phase, 'attente');
    assert.equal(hote.message(0), null);
    hote.recevoir({ t: 'i', n: 2, carte: B, nom: '', quitte: false, v: IMMOBILE, actes: [] }, 0.1);
    assert.equal(hote.phase, 'depart');
  });
});

describe('Combat en ligne sur le tapis : le combat', () => {
  it('attend l\'invité, puis compte avant le départ', () => {
    const hote = new HoteTapis(A, creerHasard(1));
    hote.avancer(0, { vitesse: { x: 2, z: 0 }, touches: [] });
    assert.equal(hote.phase, 'attente');
    hote.recevoir({ t: 'i', n: 1, carte: B, nom: '', quitte: false, v: IMMOBILE, actes: [] }, 1);
    const x0 = hote.etat!.pos[0].x;
    hote.avancer(1 + L.departS / 2, { vitesse: { x: 2, z: 0 }, touches: [] });
    assert.equal(hote.phase, 'depart');
    assert.equal(hote.etat!.pos[0].x, x0); // personne ne bouge avant le départ
    assert.ok(Math.abs(hote.message(1 + L.departS / 2)!.dans - L.departS / 2) < 1e-9);
    hote.avancer(1 + L.departS, { vitesse: IMMOBILE, touches: [] });
    assert.equal(hote.phase, 'combat');
  });

  it('se joue jusqu\'au bout, et les deux téléphones voient le même résultat', () => {
    const p = partie(0.08, 0);
    assert.equal(p.hote.phase, 'fin');
    assert.equal(p.invite.phase, 'fin');
    const h = p.hote.etat!.combat, i = p.invite.etat(p.t)!.combat;
    assert.ok(h.termine);
    assert.deepEqual(i.joueurs.map((l) => [l.score, l.periodesGagnees]), h.joueurs.map((l) => [l.score, l.periodesGagnees]));
    assert.equal(p.invite.vainqueur(), p.hote.vainqueur());
    assert.equal(i.journal.length, h.journal.length);
    assert.deepEqual(i.journal.slice(-L.journalFin), h.journal.slice(-L.journalFin));
    assert.equal(i.joueurs[1].def.id, B); // les fiches des cartes sont remises à l'arrivée
    assert.ok(h.journal.length > 10, 'les deux joueurs ont vraiment combattu');
  });

  it('tient avec du retard et un message perdu sur cinq', () => {
    const p = partie(0.3, 0.2, 11);
    assert.ok(p.perdus > 50);
    assert.ok(p.hote.etat!.combat.termine);
    assert.equal(p.hote.abandon, null);
    assert.equal(p.invite.vainqueur(), p.hote.vainqueur());
    const actions = p.hote.etat!.combat.journal.length;
    assert.ok(actions > 10, `l'invité joue malgré les pertes (${actions} lignes)`);
  });

  it('un message reste petit', () => {
    const p = partie(0.05, 0, 3);
    assert.ok(p.plusLong < L.tailleMax * 0.7, `${p.plusLong} caractères`);
  });

  it('une action reçue plusieurs fois n\'est jouée qu\'une fois', () => {
    const hote = new HoteTapis(A, creerHasard(1));
    hote.recevoir({ t: 'i', n: 1, carte: B, nom: '', quitte: false, v: IMMOBILE, actes: [] }, 0);
    hote.avancer(L.departS, { vitesse: IMMOBILE, touches: [] });
    hote.etat!.pos = [{ x: -0.6, z: 0 }, { x: 0.6, z: 0 }];
    const acte = { id: 1, cle: 'simple_jambe' };
    hote.recevoir({ t: 'i', n: 2, carte: B, nom: '', quitte: false, v: IMMOBILE, actes: [acte] }, L.departS);
    hote.recevoir({ t: 'i', n: 3, carte: B, nom: '', quitte: false, v: IMMOBILE, actes: [acte] }, L.departS);
    hote.avancer(L.departS + 0.05, { vitesse: IMMOBILE, touches: [] });
    assert.equal(hote.etat!.echange?.attaquant, 1);
    const m = hote.message(L.departS + 0.05, true)!;
    assert.equal(m.ack, 1);
    assert.equal(m.refus, null);
    hote.recevoir({ t: 'i', n: 4, carte: B, nom: '', quitte: false, v: IMMOBILE, actes: [acte] }, L.departS + 0.1); // encore, en retard
    hote.avancer(L.departS + 0.1, { vitesse: IMMOBILE, touches: [] });
    assert.equal(hote.message(L.departS + 0.1, true)!.refus, null); // rejouée, elle aurait été refusée
  });

  it('l\'invité répète son action tant que l\'hôte ne l\'a pas reçue, puis l\'oublie', () => {
    const hote = new HoteTapis(A, creerHasard(1)), invite = new InviteTapis(B);
    hote.recevoir(invite.message(0, IMMOBILE)!, 0);
    invite.jouer('souffle');
    assert.equal(invite.message(1, IMMOBILE)!.actes.length, 1);
    assert.equal(invite.message(2, IMMOBILE)!.actes.length, 1);
    hote.avancer(L.departS, { vitesse: IMMOBILE, touches: [] });
    hote.recevoir(invite.message(L.departS, IMMOBILE)!, L.departS);
    hote.avancer(L.departS + 0.05, { vitesse: IMMOBILE, touches: [] });
    invite.recevoir(hote.message(L.departS + 0.05, true)!, L.departS + 0.05);
    assert.equal(invite.message(L.departS + 1, IMMOBILE)!.actes.length, 0);
  });

  it('un vieux message arrivé en retard est ignoré', () => {
    const hote = new HoteTapis(A, creerHasard(1)), invite = new InviteTapis(B);
    hote.recevoir(invite.message(0, IMMOBILE)!, 0);
    const vieux = hote.message(0, true)!;
    hote.avancer(L.departS, { vitesse: IMMOBILE, touches: [] });
    invite.recevoir(hote.message(L.departS, true)!, L.departS);
    invite.recevoir(vieux, L.departS + 0.1);
    assert.equal(invite.phase, 'combat');
  });

  it('entre deux états, le chrono de l\'invité continue de tourner', () => {
    const hote = new HoteTapis(A, creerHasard(1)), invite = new InviteTapis(B);
    hote.recevoir(invite.message(0, IMMOBILE)!, 0);
    hote.avancer(L.departS, { vitesse: IMMOBILE, touches: [] });
    invite.recevoir(hote.message(L.departS, true)!, L.departS);
    const r = invite.etat(L.departS)!.reste;
    assert.ok(Math.abs(invite.etat(L.departS + 0.4)!.reste - (r - 0.4)) < 1e-9);
    assert.ok(Math.abs(invite.etat(L.departS + 30)!.reste - (r - 1)) < 1e-9); // jamais plus d'une seconde inventée
  });

  it('un invité qui se tait ne bouge plus, puis perd par abandon', () => {
    const hote = new HoteTapis(A, creerHasard(1));
    hote.recevoir({ t: 'i', n: 1, carte: B, nom: '', quitte: false, v: IMMOBILE, actes: [] }, 0);
    let t = 0;
    const jusqua = (fin: number) => { for (; t < fin; t += 0.1) hote.avancer(t, { vitesse: IMMOBILE, touches: [] }); };
    jusqua(L.departS);
    const d = t; // son dernier message : il recule
    hote.recevoir({ t: 'i', n: 2, carte: B, nom: '', quitte: false, v: { x: 1, z: 0 }, actes: [] }, d);
    jusqua(d + 0.5);
    const x1 = hote.etat!.pos[1].x;
    jusqua(d + L.silenceS);
    const x2 = hote.etat!.pos[1].x;
    assert.ok(x2 > x1, 'il avançait encore');
    jusqua(d + L.silenceS + 2);
    assert.ok(Math.abs(hote.etat!.pos[1].x - x2) < 0.25, 'il s\'est arrêté');
    assert.equal(hote.phase, 'combat');
    jusqua(d + L.absenceS + 1);
    assert.equal(hote.phase, 'fin');
    assert.equal(hote.abandon, 1);
    assert.equal(hote.vainqueur(), 0);
  });

  it('l\'hôte qui quitte donne la victoire à l\'invité ; un hôte muet est signalé', () => {
    const hote = new HoteTapis(A, creerHasard(1)), invite = new InviteTapis(B);
    hote.recevoir(invite.message(0, IMMOBILE)!, 0);
    hote.quitter();
    invite.recevoir(hote.message(0, true)!, 0.1);
    assert.equal(invite.phase, 'fin');
    assert.equal(invite.vainqueur(), 1);
    assert.equal(invite.hotePerdu(1), false);
    assert.ok(Math.abs(invite.silence(2.1) - 2) < 1e-9);
    assert.equal(new InviteTapis(B).silence(50), 0); // rien reçu encore : pas d'alerte
    assert.ok(Math.abs(hote.silence(4) - 4) < 1e-9);
    assert.equal(invite.hotePerdu(0.1 + L.absenceS + 1), true);
  });

  it('l\'invité qui quitte donne la victoire à l\'hôte ; les noms voyagent, nettoyés', () => {
    const hote = new HoteTapis(A, creerHasard(1), () => true, 'Coach A'), invite = new InviteTapis(B, 'Ami\n<b>' + 'x'.repeat(40));
    hote.recevoir(lireMessageInvite(encoderMessage(invite.message(0, IMMOBILE)!))!, 0);
    invite.recevoir(lireMessageHote(encoderMessage(hote.message(0, true)!))!, 0);
    assert.equal(invite.noms[0], 'Coach A');
    assert.equal(hote.nomInvite.length, 24);
    assert.ok(!hote.nomInvite.includes('\n'));
    invite.quitter();
    assert.equal(invite.vainqueur(), 0);
    hote.recevoir(invite.message(1, IMMOBILE, true)!, 1);
    assert.equal(hote.phase, 'fin');
    assert.equal(hote.vainqueur(), 0);
    invite.recevoir(hote.message(1, true)!, 1.1);
    assert.equal(invite.phase, 'fin');
  });
});
