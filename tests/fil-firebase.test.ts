// WBC-RELAIS (23/12/2026) : l'essai du fil Firebase du Tapis à deux. La VRAIE bibliothèque Firebase parle à une base imitée sur la
// machine (outils/fil-firebase/faux-firebase.ts), avec les VRAIES règles du dépôt. Rien ne sort de la machine.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { FileEnvois, MesureFil, demandeFil, filDeSalle, lignesBilan, quantile } from '../src/moteur/fil-essai';
import { creerHasard } from '../src/moteur/hasard';
import { encoderLigne, HoteLibre, InviteLibre, lireMessageHoteLibre, lireMessageInviteLibre, type Profil } from '../src/moteur/tapis-libre-ligne';
import { ouvrirFilFirebase } from '../src/page/fil-firebase';
import { baseLocale } from '../src/page/fil-option';
import type { FilTapis } from '../src/page/tapis-fil';
import { FauxFirebase, jetonEssai, type Reglages } from '../outils/fil-firebase/faux-firebase';

const L = REGLES.combat3d.tapisLibre.ligne, F = L.filFirebase;
const attendre = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function jusqua(vrai: () => boolean, quoi: string, ms = 6000) {
  const fin = Date.now() + ms;
  while (!vrai()) { if (Date.now() > fin) assert.fail(`jamais arrivé : ${quoi}`); await attendre(10); }
}
// Les refus attendus (l'invité avant l'hôte…) sont écrits par la bibliothèque : on les tait ici.
const avertir = console.warn; console.warn = (...a: unknown[]) => { if (!/permission_denied/.test(String(a.join(' ')))) avertir(...a); };

const reglages = { ...F, reessaiS: 0.1, confirmationMaxS: 0.6, battementS: 0.3 };
function ouvrir(s: FauxFirebase, role: 'hote' | 'invite', uid: string, code = 'abcde', plus: Partial<typeof reglages> = {}) {
  const recus: string[] = [];
  const fil = ouvrirFilFirebase({ code, role, base: 'https://essai-default-rtdb.europe-west1.firebasedatabase.app', local: `127.0.0.1:${s.port}`, connexion: async () => ({ uid, jeton: jetonEssai(uid) }), reglages: { ...reglages, ...plus }, texteRefus: F.textes.refuse });
  fil.surMessage((t) => recus.push(t));
  return { fil, recus };
}
async function salle(r: Reglages, essai: (s: FauxFirebase, ouverts: (f: FilTapis) => void) => Promise<void>) {
  const s = await FauxFirebase.ouvrir(r), fils: FilTapis[] = [];
  try { await essai(s, (f) => fils.push(f)); } finally { for (const f of fils) f.fermer(); await attendre(80 + 4 * (r.retardMs ?? 0)); await s.fermer(); }
}

// ---------- L'option ----------

test('l’essai est éteint par défaut : il faut le demander, y avoir droit, et ne pas être en classé', () => {
  assert.equal(demandeFil('?fil=firebase'), 'firebase'); assert.equal(demandeFil('?fil=RELAIS&x=1'), 'relais'); assert.equal(demandeFil('?fil=non'), 'non');
  for (const r of ['', '?fil=', '?fil=oui', '?autre=firebase']) assert.equal(demandeFil(r), null, r);
  for (const memorise of [null, undefined, '', '1', 'oui', 'Firebase']) assert.equal(filDeSalle({ memorise, permis: true, classe: false }), null, String(memorise));
  assert.equal(filDeSalle({ memorise: 'firebase', permis: true, classe: false }), 'firebase');
  assert.equal(filDeSalle({ memorise: 'firebase', permis: false, classe: false }), null, 'un joueur qui tape ?fil=firebase n’a rien');
  assert.equal(filDeSalle({ memorise: 'firebase', permis: true, classe: true }), null, 'classé : l’adversaire est sur le relais');
});

test('sans l’essai, la salle garde le relais public et le jeu n’embarque pas la bibliothèque de la base', () => {
  const salon = readFileSync('src/page/ecrans/tapis-libre-ligne.ts', 'utf8');
  assert.match(salon, /essai === 'firebase' \? filFirebase\(code, role\) : a === 'local' \? filLocal\(code, role, SUJET\) : filRelais\(code, role, perso \? \[perso\] : undefined, SUJET\)/);
  assert.match(salon, /const essai = filEssai\(classe\);/); assert.match(salon, /essai \? filMesure\(brut\) : \{ fil: brut, mesure: null \}/);
  const option = readFileSync('src/page/fil-option.ts', 'utf8');
  assert.match(option, /permis: !versionApercu && \(versionTest \|\| porteOuverte\(false, location\.hostname\)\)/);
  assert.match(option, /import\.meta\.env\?\.DEV \? import\('\.\/fil-firebase'\)/); // en ligne : fil-firebase.js, à part
  const fichiers = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.ts'));
  assert.deepEqual(fichiers.filter((f) => /from 'firebase\/database'/.test(readFileSync(`src/${f}`, 'utf8'))).map((f) => f.replaceAll('\\', '/')), ['page/fil-firebase.ts']);
  assert.match(readFileSync('vite.config.ts', 'utf8'), /moduleMonde\(\), moduleFil\(\)\]/);
});

test('le serveur imité ne peut être que sur la machine elle-même', () => {
  assert.equal(baseLocale('127.0.0.1:9000'), '127.0.0.1:9000'); assert.equal(baseLocale('localhost:9000'), 'localhost:9000');
  for (const v of [null, '', 'exemple.fr:9000', '127.0.0.1.exemple.fr:9000', '127.0.0.1:9000/x', 'http://127.0.0.1:9000']) assert.equal(baseLocale(v), undefined, String(v));
});

// ---------- Les règles ----------

test('règles : la salle n’est lisible et modifiable que par ses deux joueurs', async () => {
  await salle({}, async (s) => {
    const r = s.regles, code = '/sallesTapis/abcde';
    const plein = { sallesTapis: { abcde: { j: { h: 'hote', i: 'invite' }, h: 'état', i: 'commande' } } };
    // Lire : chacun ne lit que le message de l'autre ; personne ne liste les salles.
    assert.ok(r.peutLire(`${code}/h`, 'invite', plein)); assert.ok(r.peutLire(`${code}/i`, 'hote', plein));
    for (const uid of ['curieux', null]) for (const c of ['/', '/sallesTapis', code, `${code}/h`, `${code}/i`, `${code}/j`, `${code}/j/h`]) assert.equal(r.peutLire(c, uid, plein), false, `${uid} lit ${c}`);
    assert.equal(r.peutLire('/sallesTapis', 'hote', plein), false); assert.equal(r.peutLire(code, 'invite', plein), false);
    // Écrire.
    const ecrit = (uid: string | null, avant: object | null, l: [string, string | null | boolean | number][]) => {
      const poser = (o: Record<string, unknown>, p: string[], v: unknown): Record<string, unknown> => ({ ...o, [p[0]]: p.length === 1 ? v : poser((o[p[0]] ?? {}) as Record<string, unknown>, p.slice(1), v) });
      const nettoyer = (o: unknown): unknown => (o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, nettoyer(v)]).filter(([, v]) => v !== null && !(typeof v === 'object' && !Object.keys(v as object).length))) : o);
      const apres = nettoyer(l.reduce((o, [c, v]) => poser(o, c.split('/').filter(Boolean), v), (avant ?? {}) as Record<string, unknown>));
      return r.peutEcrire(l.map(([c]) => c), uid, avant as never, apres as never, Date.now());
    };
    assert.ok(ecrit('hote', null, [[`${code}/j/h`, 'hote'], [`${code}/h`, null]]), 'l’hôte ouvre la salle');
    assert.equal(ecrit('invite', null, [[`${code}/j/i`, 'invite'], [`${code}/i`, null]]), false, 'pas d’invité sans hôte');
    const ouverte = { sallesTapis: { abcde: { j: { h: 'hote' } } } };
    assert.ok(ecrit('invite', ouverte, [[`${code}/j/i`, 'invite'], [`${code}/i`, null]]), 'l’invité entre');
    assert.ok(ecrit('hote', ouverte, [[`${code}/j/i`, 'hote'], [`${code}/i`, null]]), 'le même compte sur deux téléphones (séance de Corentin)');
    assert.equal(ecrit('curieux', ouverte, [[`${code}/j/h`, 'curieux']]), false, 'la place de l’hôte est prise');
    assert.equal(ecrit('curieux', plein, [[`${code}/j/i`, 'curieux']]), false, 'la salle est pleine');
    assert.equal(ecrit('curieux', ouverte, [[`${code}/j/i`, 'invite']]), false, 'on ne prend une place que pour soi');
    assert.ok(ecrit('hote', plein, [[`${code}/h`, 'suite']])); assert.ok(ecrit('invite', plein, [[`${code}/i`, 'suite']]));
    assert.equal(ecrit('invite', plein, [[`${code}/h`, 'faux état']]), false, 'l’invité n’écrit pas à la place de l’hôte');
    assert.equal(ecrit('curieux', plein, [[`${code}/i`, 'fausse commande']]), false); assert.equal(ecrit(null, plein, [[`${code}/i`, 'x']]), false);
    assert.equal(ecrit('hote', plein, [[`${code}/h`, 'x'.repeat(L.tailleMax + 1)]]), false, 'message trop long'); assert.ok(ecrit('hote', plein, [[`${code}/h`, 'x'.repeat(L.tailleMax)]]));
    assert.equal(ecrit('hote', plein, [[`${code}/h`, 12]]), false, 'un texte, rien d’autre'); assert.equal(ecrit('hote', plein, [[`${code}/autre`, 'x']]), false); assert.equal(ecrit('hote', plein, [[`${code}/j/x`, 'hote']]), false);
    for (const mauvais of ['abcd', 'ABCDE', 'abcdef', 'abc1e']) assert.equal(ecrit('hote', null, [[`/sallesTapis/${mauvais}/j/h`, 'hote']]), false, mauvais);
    assert.ok(ecrit('hote', plein, [[`${code}/h`, null], [`${code}/j/h`, null]]), 'chacun efface sa place et son message en partant');
    assert.equal(ecrit('curieux', plein, [[`${code}/h`, null], [`${code}/j/h`, null]]), false);
  });
});

test('règles : les autres salles et files du jeu ne changent pas (relues par le même interprète)', async () => {
  await salle({}, async (s) => {
    const t = Date.now(), r = s.regles;
    assert.ok(r.peutLire('/salles/abcd', 'x', null)); assert.equal(r.peutLire('/salles/abcd', null, null), false); assert.equal(r.peutLire('/salles', 'x', null), false);
    assert.ok(r.peutEcrire(['/salles/abcd/x'], 'x', null, { salles: { abcd: { x: { p: 'a', t } } } }, t)); assert.equal(r.peutEcrire(['/salles/abcd/x'], 'y', null, { salles: { abcd: { x: { p: 'a', t } } } }, t), false);
    assert.equal(r.peutEcrire(['/salles/abcd/x'], 'x', null, { salles: { abcd: { x: { p: 'a', t: t - 1 } } } }, t), false, 'l’heure est celle du serveur');
  });
});

// ---------- La file des envois ----------

test('la file : au plus `enRouteMax` écritures en route, puis seul le dernier message attend', async () => {
  const partis: string[] = [], confirmer: (() => void)[] = []; let t = 0;
  const f = new FileEnvois(2, (x) => { partis.push(x); return new Promise<void>((ok) => confirmer.push(ok)); }, () => t);
  for (const x of ['a', 'b', 'c', 'd', 'e']) f.envoyer(x);
  assert.deepEqual(partis, ['a', 'b']); assert.equal(f.sautes, 2);
  t = 3; assert.equal(f.silence(), 3);
  confirmer[0](); await attendre(1); assert.deepEqual(partis, ['a', 'b', 'e'], 'le plus récent, pas les anciens');
  f.envoyer('g'); assert.equal(f.prendreAttente(), 'g'); assert.equal(f.prendreAttente(), null);
  confirmer[1](); confirmer[2](); await attendre(1); assert.equal(f.silence(), 0);
});

// ---------- Le fil, avec la vraie bibliothèque ----------

test('deux téléphones se parlent, dans les deux sens, et la salle disparaît quand ils partent', async () => {
  await salle({ retardMs: 15 }, async (s, ouvert) => {
    const i = ouvrir(s, 'invite', 'uid-i'); ouvert(i.fil); // l'invité arrive AVANT l'hôte : il attend, sans rien casser
    await attendre(300); assert.equal(i.fil.connecte(), false);
    const h = ouvrir(s, 'hote', 'uid-h'); ouvert(h.fil);
    await jusqua(() => h.fil.connecte() && i.fil.connecte(), 'les deux dans la salle');
    h.fil.envoyer('état 1'); i.fil.envoyer('commande 1');
    await jusqua(() => i.recus.includes('état 1') && h.recus.includes('commande 1'), 'les deux messages');
    for (let n = 2; n <= 6; n++) h.fil.envoyer(`état ${n}`);
    await jusqua(() => i.recus.at(-1) === 'état 6', 'le dernier état');
    assert.deepEqual(i.recus, [...i.recus].sort(), 'dans l’ordre');
    assert.ok(!h.recus.some((x) => x.startsWith('état')), 'on ne reçoit pas ses propres messages');
    h.fil.envoyer('adieu'); h.fil.fermer(); await jusqua(() => i.recus.at(-1) === 'adieu', 'le dernier mot part avant la fermeture');
    i.fil.fermer(); await jusqua(() => s.arbre === null, 'la base est vide');
  });
});

test('un vieux message resté dans la salle n’est pas relu', async () => {
  await salle({}, async (s, ouvert) => {
    s.arbre = { sallesTapis: { abcde: { j: { h: 'uid-h' }, h: 'vieux' } } };
    const h = ouvrir(s, 'hote', 'uid-h'); ouvert(h.fil); await jusqua(() => h.fil.connecte(), 'l’hôte revient');
    const i = ouvrir(s, 'invite', 'uid-i'); ouvert(i.fil); await jusqua(() => i.fil.connecte(), 'l’invité entre');
    await attendre(50); assert.deepEqual(i.recus, []);
  });
});

test('la connexion tombe (Wi-Fi vers 4G) : chacun reprend sa place et le combat continue', async () => {
  await salle({ retardMs: 10 }, async (s, ouvert) => {
    const h = ouvrir(s, 'hote', 'uid-h'), i = ouvrir(s, 'invite', 'uid-i'); ouvert(h.fil); ouvert(i.fil);
    await jusqua(() => h.fil.connecte() && i.fil.connecte(), 'les deux dans la salle');
    s.couper('uid-h'); await jusqua(() => !h.fil.connecte(), 'l’hôte le voit');
    await jusqua(() => h.fil.connecte(), 'l’hôte est revenu', L.absenceS * 1000);
    await jusqua(() => { h.fil.envoyer(`retour ${Date.now()}`); return i.recus.some((x) => x.startsWith('retour')); }, 'l’invité entend l’hôte');
    // Chez Firebase, une vieille connexion peut expirer APRÈS le retour : le serveur efface alors la place reprise.
    s.expirer('uid-i'); assert.equal((s.arbre as { sallesTapis: { abcde: { j: Record<string, string> } } }).sallesTapis.abcde.j.i, undefined);
    await jusqua(() => { i.fil.envoyer(`encore ${Date.now()}`); return h.recus.some((x) => x.startsWith('encore')); }, 'l’hôte entend l’invité, sa place reprise');
  });
});

test('le serveur ne répond plus sans couper (tunnel) : la connexion est refaite avant `absenceS`', async () => {
  assert.ok(F.confirmationMaxS + 2 < L.absenceS);
  await salle({}, async (s, ouvert) => {
    const h = ouvrir(s, 'hote', 'uid-h'), i = ouvrir(s, 'invite', 'uid-i'); ouvert(h.fil); ouvert(i.fil);
    await jusqua(() => h.fil.connecte() && i.fil.connecte(), 'les deux dans la salle');
    const avant = s.compte.clients; s.muet = true;
    for (let n = 0; n < 40; n++) { h.fil.envoyer(`muet ${n}`); await attendre(25); }
    s.muet = false;
    await jusqua(() => s.compte.clients > avant && h.fil.connecte(), 'une nouvelle connexion', L.absenceS * 1000);
    await jusqua(() => { h.fil.envoyer('me revoilà'); return i.recus.includes('me revoilà'); }, 'l’invité entend l’hôte');
  });
});

type Salles = { sallesTapis?: { abcde?: { j?: Record<string, string> } } } | null;
const place = (s: FauxFirebase, r: 'h' | 'i') => (s.arbre as Salles)?.sallesTapis?.abcde?.j?.[r];

test('l’hôte attend seul et le serveur efface sa place sans le lui dire : il la reprend, son ami peut entrer', async () => {
  await salle({}, async (s, ouvert) => {
    s.revoque = false; // Firebase ne dit pas s'il coupe une écoute que les règles ne permettent plus : ici, il ne prévient pas
    const h = ouvrir(s, 'hote', 'uid-h'); ouvert(h.fil); await jusqua(() => h.fil.connecte(), 'l’hôte attend');
    await jusqua(() => { s.expirer('uid-h'); return place(s, 'h') === undefined; }, 'la place effacée');
    await jusqua(() => place(s, 'h') === 'uid-h', 'la place reprise');
    const i = ouvrir(s, 'invite', 'uid-i'); ouvert(i.fil); await jusqua(() => i.fil.connecte(), 'l’ami entre');
    await jusqua(() => { i.fil.envoyer('bonjour'); return h.recus.includes('bonjour'); }, 'l’hôte l’entend');
  });
});

test('l’hôte attend seul et sa connexion meurt sans le dire : elle est refaite', async () => {
  await salle({}, async (s, ouvert) => {
    const h = ouvrir(s, 'hote', 'uid-h'); ouvert(h.fil); await jusqua(() => h.fil.connecte(), 'l’hôte attend');
    const avant = s.compte.clients; s.muet = true; await attendre(1500); s.muet = false;
    await jusqua(() => s.compte.clients > avant && h.fil.connecte(), 'une nouvelle connexion', L.absenceS * 1000);
  });
});

test('une connexion qui revient n’est pas recoupée à cause des messages d’avant la coupure', async () => {
  await salle({ retardMs: 150 }, async (s, ouvert) => {
    const h = ouvrir(s, 'hote', 'uid-h', 'abcde', { confirmationMaxS: 2 }); ouvert(h.fil);
    await jusqua(() => h.fil.connecte(), 'l’hôte est dans la salle');
    s.muet = true; for (let n = 0; n < 8; n++) h.fil.envoyer(`perdu ${n}`);
    await attendre(1700); s.muet = false; const avant = s.compte.clients; s.couper('uid-h'); // le retour tombe après la limite
    await jusqua(() => s.compte.clients > avant && h.fil.connecte(), 'l’hôte est revenu', L.absenceS * 1000);
    await attendre(1200); assert.equal(s.compte.clients, avant + 1, 'une seule nouvelle connexion'); assert.ok(h.fil.connecte());
  });
});

test('quitter pendant qu’on entre ne laisse rien dans la base', async () => {
  await salle({ retardMs: 60 }, async (s) => {
    const h = ouvrir(s, 'hote', 'uid-h');
    await jusqua(() => place(s, 'h') === 'uid-h', 'la place demandée'); assert.equal(h.fil.connecte(), false, 'la réponse est encore en route');
    h.fil.fermer(); await jusqua(() => s.arbre === null, 'la base est vide');
  });
});

test('un intrus qui connaît le code n’entre pas dans une salle pleine ; l’écran d’attente dit pourquoi', async () => {
  await salle({}, async (s, ouvert) => {
    const h = ouvrir(s, 'hote', 'uid-h'), i = ouvrir(s, 'invite', 'uid-i'); ouvert(h.fil); ouvert(i.fil);
    await jusqua(() => h.fil.connecte() && i.fil.connecte(), 'les deux dans la salle');
    const x = ouvrir(s, 'invite', 'uid-x', 'abcde', { reessaiS: 0.02 }); ouvert(x.fil);
    await jusqua(() => !!x.fil.note?.(), 'le refus est dit'); assert.equal(x.fil.note?.(), F.textes.refuse);
    x.fil.envoyer('faux'); h.fil.envoyer('secret'); await jusqua(() => i.recus.includes('secret'), 'l’invité lit');
    assert.deepEqual(x.recus, []); assert.ok(!h.recus.includes('faux')); assert.equal(x.fil.connecte(), false);
  });
});

test('le jeton est renouvelé sans couper le combat', async () => {
  await salle({}, async (s, ouvert) => {
    let n = 0;
    const fil = ouvrirFilFirebase({ code: 'abcde', role: 'hote', base: 'https://essai-default-rtdb.europe-west1.firebasedatabase.app', local: `127.0.0.1:${s.port}`, connexion: async () => ({ uid: 'uid-h', jeton: jetonEssai('uid-h', { tour: ++n }) }), reglages: { ...reglages, jetonVerifieS: 0.1 }, texteRefus: '' });
    ouvert(fil); await jusqua(() => fil.connecte(), 'dans la salle'); const m = n, c = s.compte.clients;
    await jusqua(() => n > m + 2, 'des jetons neufs'); assert.equal(s.compte.clients, c, 'la même connexion'); assert.ok(fil.connecte());
  });
});

// ---------- Un vrai début de combat, et sa mesure ----------

test('un combat passe par le fil Firebase avec 60 ms par trajet : les commandes arrivent à temps, et la mesure le dit', async () => {
  await salle({ retardMs: 60, gigueMs: 20 }, async (s, ouvert) => {
    const P = (nom: string): Profil => ({ nom, modele: 'aventurier-sport', tag: 'WBC', couleurs: ['#102040', '#f6d27a'], celebration: '' });
    const h = ouvrir(s, 'hote', 'uid-h'), i = ouvrir(s, 'invite', 'uid-i'); ouvert(h.fil); ouvert(i.fil);
    const hote = new HoteLibre(P('Hôte'), creerHasard(3), { mode: 'libre' }), invite = new InviteLibre(P('Invité')), mh = new MesureFil(), mi = new MesureFil();
    const t = () => performance.now() / 1000;
    h.fil.surMessage((x) => { mh.recu(x, t()); const m = lireMessageInviteLibre(x); assert.ok(m); hote.recevoir(m, t()); });
    i.fil.surMessage((x) => { mi.recu(x, t()); const m = lireMessageHoteLibre(x); assert.ok(m); invite.recevoir(m, t()); });
    hote.pret(); invite.pret = true;
    let depart = -1, x0 = 0;
    await jusqua(() => {
      hote.avancer(t(), { x: 0, z: 0, touches: [] });
      const a = hote.message(t()), b = invite.message(t(), 1, 0);
      if (a) { const x = encoderLigne(a); mh.envoye(x, t()); h.fil.envoyer(x); }
      if (b && i.fil.connecte()) { const x = encoderLigne(b); mi.envoye(x, t()); i.fil.envoyer(x); }
      if (hote.phase === 'combat' && depart < 0) { depart = t(); mh.commencer(depart); mi.commencer(depart); x0 = hote.etat!.l[1].pos.x; }
      return depart > 0 && t() - depart > 4;
    }, '4 secondes de combat', 15_000);
    const fin = t(), bh = mh.bilan(fin)!, bi = mi.bilan(fin)!;
    assert.ok(Math.abs(hote.etat!.l[1].pos.x - x0) > 0.3, 'le joystick de l’invité fait avancer son lutteur chez l’hôte');
    // Aller-retour : 4 trajets (hôte → serveur → invité → serveur → hôte), soit 240 à 320 ms. Pas de plafond ici : ces tests tournent
    // avant chaque publication, sur une machine de GitHub parfois lente (les vrais délais : outils/fil-firebase/mesurer.ts).
    assert.ok(bh.allerRetour && bh.allerRetour.mediane >= 220, JSON.stringify(bh.allerRetour)); assert.equal(bi.allerRetour, null);
    assert.ok(bh.recus > 3 && bi.recus > 2, `${bh.recus} / ${bi.recus}`); assert.ok(bi.octetsRecus > bh.octetsRecus);
    assert.match(lignesBilan(bh, 'firebase', 'hote').join('\n'), /Mesure · Firebase · téléphone qui invite · 0 min 0\d s\nAller-retour : \d+ ms/);
    assert.equal(lignesBilan(bi, 'relais', 'invite').length, 4);
  });
});

test('la mesure compte les coupures plus longues que ce que vaut une commande', () => {
  assert.equal(quantile([], 0.5), 0); assert.equal(quantile([5, 1, 3], 0.5), 3); assert.equal(quantile([1, 2, 3, 4], 0.95), 4);
  const m = new MesureFil(); assert.equal(m.bilan(1), null);
  m.recu('{"t":"i"}', 0); m.commencer(10);
  for (const t of [10.1, 10.2, 10.6, 10.7, 12]) m.recu('{"t":"i"}', t);
  m.arreter(12.1); m.recu('{"t":"i"}', 20);
  const b = m.bilan(30)!; assert.equal(b.trous, 2); assert.equal(b.pireTrou, 1300); assert.equal(Math.round(b.recus * b.dureeS), 5);
});
