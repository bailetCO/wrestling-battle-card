// F3 (lot F, 22/12/2026) : le Tapis Libre à deux quand l'invité cache son appli (autre appli, écran verrouillé, onglet changé).
// Le défaut : la page cachée n'envoie plus rien (la boucle d'images s'arrête) ; l'hôte gardait la dernière direction de l'invité
// pendant 3 s, et son lutteur, qui marche à 1,9 m/s, sortait du tapis en 1,7 s : un point offert à l'hôte (« Sortie du tapis »).
// Maintenant : (1) en se cachant, l'invité envoie tout de suite « joystick lâché » ; (2) sans nouvelles, son dernier joystick ne
// vaut que `commandeMaxS` (0,3 s), ce qui ne coupe pas une marche voulue quand un message se perd ; (3) l'hôte qui revient
// reprend le combat où il était, sans rattraper d'un coup 0,5 s (le lutteur de l'ami faisait un bond de près de 1 m).
// F3 bis (Corentin, QCM J7 du 22/12/2026) : l'invité parti (il l'a dit) ou muet depuis `alerteS` n'est plus arrêté : l'ordinateur
// joue à sa place. Les garanties restent : il ne sort pas du tapis tout seul, une marche voulue n'est pas coupée.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { creerHasard } from '../src/moteur/hasard';
import { encoderLigne, HoteLibre, InviteLibre, lireMessageInviteLibre, type Profil } from '../src/moteur/tapis-libre-ligne';
import type { Evenement } from '../src/moteur/tapis-libre';

const L = REGLES.combat3d.tapisLibre.ligne;
const profil = (nom: string): Profil => ({ nom, modele: 'aventurier-sport', tag: 'WBC', couleurs: ['#102040', '#f6d27a'], celebration: 'victoire-poings' });
const page = readFileSync(new URL('../src/page/ecrans/tapis-libre-ligne.ts', import.meta.url), 'utf8');

/** L'hôte et l'invité, reliés par un fil qui retarde les messages de l'invité (l'hôte fait tourner les règles). */
function salle(delai = 0.08) {
  const hote = new HoteLibre(profil('Hôte'), creerHasard(7), { mode: 'libre' }), invite = new InviteLibre(profil('Invité'));
  hote.pret(); invite.pret = true;
  const fil: { a: number; texte: string }[] = [];
  const vus: Evenement[] = [];
  const s = { t: 0, joy: { x: 0, z: 0 }, muet: false, perdre: 0 };
  const livrer = () => { while (fil.length && fil[0].a <= s.t) hote.recevoir(lireMessageInviteLibre(fil.shift()!.texte)!, s.t); };
  const envoyer = (m: ReturnType<InviteLibre['message']>) => { if (m) fil.push({ a: s.t + delai, texte: encoderLigne(m) }); };
  const image = (dt = 1 / 60) => {
    s.t += dt;
    livrer();
    const m = invite.message(s.t, s.joy.x, s.joy.z);
    if (m && !s.muet) { if (s.perdre > 0) s.perdre--; else envoyer(m); }
    vus.push(...hote.avancer(s.t, { x: 0, z: 0, touches: [] }));
  };
  const pendant = (sec: number) => { const fin = s.t + sec; while (s.t < fin) image(); };
  // Jusqu'au combat, debout.
  for (let i = 0; i < 60 * 8 && !(hote.phase === 'combat' && hote.etat?.phase === 'debout'); i++) image();
  assert.equal(hote.phase, 'combat');
  const posInvite = () => ({ ...hote.etat!.l[1].pos });
  const ecart = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);
  return { hote, invite, s, vus, image, pendant, posInvite, ecart, envoyer, livrer };
}
const sortiesDe = (vus: Evenement[]) => vus.filter((e) => e.type === 'points' && /Sortie/.test(e.texte ?? '')).length;

describe('F3 : l’invité se tait sans prévenir (réseau coupé, téléphone figé)', () => {
  it('le réglage : 0,3 s, et le silence de 3 s ne sert plus qu’au compte à rebours et à la revanche', () => {
    assert.equal(L.commandeMaxS, 0.3); assert.ok(L.commandeMaxS > 2 / L.envoiInviteHz + 0.02, 'un message perdu ne coupe pas une marche');
    assert.equal(L.silenceS, 3);
  });
  it('il recule puis se tait : son lutteur s’arrête vite, puis l’ordinateur le reprend, et il ne sort pas du tapis', () => {
    const p = salle();
    p.s.joy = { x: -1, z: 0 }; // dans SA vue, il s'éloigne de l'hôte, vers le bord
    p.pendant(0.4);
    p.s.muet = true; // sa page est cachée sans avoir rien dit
    const a = p.posInvite();
    p.pendant(L.alerteS - 0.1); // avant que l'ordinateur prenne la main : arrêté
    const parcouru = p.ecart(a, p.posInvite());
    // Au pire : 1,9 m/s × (0,3 s + le retard du fil + un intervalle d'envoi).
    assert.ok(parcouru < 1.9 * (L.commandeMaxS + 0.08 + 0.1), `parcouru ${parcouru.toFixed(2)} m`);
    assert.equal(p.hote.remplace, false);
    p.pendant(3);
    assert.equal(p.hote.remplace, true); // J7 : muet depuis plus de `alerteS`, l'ordinateur joue à sa place
    assert.equal(sortiesDe(p.vus), 0);
  });
  it('un message perdu ne coupe pas une marche voulue ; deux de suite la font hésiter un dixième de seconde', () => {
    for (const [perdus, part] of [[1, 0.9], [2, 0.75]]) {
      const p = salle();
      p.s.joy = { x: 1, z: 0 }; // vers l'hôte, au centre : pas de bord
      p.pendant(0.2);
      const a = p.posInvite();
      p.s.perdre = perdus;
      p.pendant(0.4);
      const parcouru = p.ecart(a, p.posInvite());
      assert.ok(parcouru > 1.9 * 0.4 * part, `${perdus} perdu(s) : ${parcouru.toFixed(2)} m en 0,4 s`);
    }
  });
});

describe('F3 : l’invité cache son appli', () => {
  it('« je quitte l’appli » part tout de suite : l’ordinateur prend sa place dès que l’hôte le reçoit, sans sortir du tapis', () => {
    const p = salle();
    p.s.joy = { x: -1, z: 0 };
    p.pendant(0.4);
    const m = p.invite.cacher(p.s.t); // ce que fait la page sur visibilitychange / pagehide
    assert.equal(m.cache, true);
    p.envoyer(m);
    p.s.muet = true;
    p.pendant(0.09); // le message traverse le fil (0,08 s)
    assert.equal(p.hote.remplace, true);
    p.pendant(4);
    assert.equal(sortiesDe(p.vus), 0);
  });
  it('le message « caché » garde ses boutons en attente (ils seront rejoués) et porte un joystick neutre', () => {
    const invite = new InviteLibre(profil('Invité'));
    invite.jouer('b:jambes');
    const m = invite.cacher(1);
    assert.equal(m.x, 0);
    assert.equal(m.z, 0);
    assert.deepEqual(m.actes.map((a) => a.cle), ['b:jambes']);
  });
  it('la page envoie ce message sur visibilitychange et pagehide, et retire ses écouteurs en fermant la salle', () => {
    assert.match(page, /document\.addEventListener\('visibilitychange', surVisibilite\)/);
    assert.match(page, /window\.addEventListener\('pagehide', seCacher\)/);
    assert.match(page, /document\.removeEventListener\('visibilitychange', surVisibilite\)/);
    assert.match(page, /window\.removeEventListener\('pagehide', seCacher\)/);
    assert.match(page, /invite\.cacher\(t\)/);
    assert.match(page, /hote!\.cacher\(t\)/); // F3 bis (J9) : l'hôte le dit aussi
  });
});

describe('F3 : l’hôte revient sur l’appli', () => {
  it('le combat reprend où il était, sans bond du lutteur de l’ami', () => {
    const p = salle();
    p.s.joy = { x: 1, z: 0 };
    p.pendant(0.3);
    // L'hôte cache son appli 5 s : ses règles s'arrêtent avec sa page ; l'invité continue d'envoyer.
    const tempsAvant = p.hote.etat!.temps;
    const a = p.posInvite();
    p.s.t += 5;
    p.hote.reprendre(p.s.t); // ce que fait la page en redevenant visible
    p.livrer();
    p.hote.avancer(p.s.t, { x: 0, z: 0, touches: [] });
    assert.ok(p.ecart(a, p.posInvite()) < 0.05, `bond de ${p.ecart(a, p.posInvite()).toFixed(2)} m`);
    assert.ok(Math.abs(p.hote.etat!.temps - tempsAvant) < 1e-9, 'le chrono n’a rien avalé');
  });
  it('la page appelle reprendre quand l’hôte redevient visible', () => {
    assert.match(page, /hote!\.reprendre\(t\)/);
  });
});
