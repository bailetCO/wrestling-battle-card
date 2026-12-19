// Invitations au combat classé (03/12/2026) : fenêtre « Combattre » chez les joueurs libres, premier arrivé.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur';
import { RECHERCHE } from '../src/page/recherche';
import {
  changerInvitations, invitationValable, invitationsActivees, invitationsAMontrer, issuePrise, joueurLibre, type EtatJoueur,
} from '../src/page/invitations-classe';

const T = 1_000_000_000;
const inv = (x: object = {}) => ({ t: T, code: 'abcd', pseudo: 'Léo', d: 2, ...x });

test('chiffres : recherche de 45 secondes, invitation montrée 45 secondes, activée par défaut', () => {
  assert.equal(REGLES.classement.rechercheS, 45);
  assert.equal(RECHERCHE.dureeMs, 45_000);
  assert.deepEqual(REGLES.classement.invitations, { dureeS: 45, activeesParDefaut: true });
});

test('une invitation est valable 45 secondes et doit être bien formée', () => {
  assert.ok(invitationValable(inv(), T + 1000));
  assert.ok(invitationValable(inv(), T + 44_999));
  assert.ok(!invitationValable(inv(), T + 45_000));
  assert.ok(!invitationValable(inv({ code: 'AB12' }), T));
  assert.ok(!invitationValable(inv({ pseudo: 3 }), T));
  assert.ok(!invitationValable(null, T));
});

test('invitations à montrer : pas la mienne, pas les vieilles, pas celles écartées, la plus ancienne d\'abord', () => {
  const toutes = { moi: inv(), a: inv({ t: T + 5000 }), b: inv({ t: T + 1000, code: 'efgh' }), vieux: inv({ t: T - 60_000 }), c: inv({ code: 'zzzz' }) };
  const l = invitationsAMontrer(toutes, 'moi', T + 6000, new Set(['c:zzzz']));
  assert.deepEqual(l.map((x) => x.hote), ['b', 'a']);
  assert.deepEqual(invitationsAMontrer(null, 'moi', T), []);
});

test('l\'hôte lit son inscription : personne, son propre verrou ou un adversaire (et ignore une ancienne salle)', () => {
  assert.deepEqual(issuePrise(null, 'moi', 'abcd'), { etat: 'libre' });
  assert.deepEqual(issuePrise({ uid: 'moi', code: 'abcd', t: 1 }, 'moi', 'abcd'), { etat: 'moi' });
  assert.deepEqual(issuePrise({ uid: 'lui', code: 'abcd', t: 1 }, 'moi', 'abcd'), { etat: 'adversaire', uid: 'lui' });
  assert.deepEqual(issuePrise({ uid: 'lui', code: 'vieu', t: 1 }, 'moi', 'abcd'), { etat: 'libre' });
});

test('jamais de fenêtre pendant un scénario bloquant, ni si le joueur a coupé les invitations', () => {
  const libre: EtatJoueur = { activees: true, accesEnLigne: true, enCombat: false, enSalle: false, enRecherche: false, tuto: false, dialogue: false, recompense: false, fenetre: false, chargement: false };
  assert.ok(joueurLibre(libre));
  for (const k of ['enCombat', 'enSalle', 'enRecherche', 'tuto', 'dialogue', 'recompense', 'fenetre', 'chargement'] as const) assert.ok(!joueurLibre({ ...libre, [k]: true }), k);
  for (const k of ['activees', 'accesEnLigne'] as const) assert.ok(!joueurLibre({ ...libre, [k]: false }), k);
});

test('réglage du Profil : activé par défaut, puis retenu', () => {
  const m = new Map<string, string>();
  (globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => m.set(k, v), removeItem: (k: string) => m.delete(k) };
  assert.equal(invitationsActivees(), true);
  changerInvitations(false);
  assert.equal(invitationsActivees(), false);
  changerInvitations(true);
  assert.equal(invitationsActivees(), true);
  delete (globalThis as { localStorage?: unknown }).localStorage;
});

test('sécurité Firebase : une seule inscription par invitation (premier arrivé), à son propre nom, sur le bon code', () => {
  const r = JSON.parse(readFileSync('firebase/database.rules.json', 'utf8')).rules;
  assert.equal(r.invitations.$hote['.write'], 'auth != null && auth.uid === $hote');
  assert.equal(r.invitations.$hote.t['.validate'], 'newData.isNumber() && newData.val() === now');
  const p = r.invitationsPrises.$hote;
  assert.match(p['.write'], /!data\.exists\(\) && newData\.exists\(\)/); // personne avant moi
  assert.match(p['.write'], /auth\.uid === \$hote && !newData\.exists\(\)/); // seul l'hôte efface
  assert.equal(p.uid['.validate'], 'newData.isString() && newData.val() === auth.uid');
  assert.match(p.code['.validate'], /root\.child\('invitations'\)\.child\(\$hote\)\.child\('code'\)/);
  assert.equal(p['.read'], 'auth != null && auth.uid === $hote');
  assert.equal(p.$autre['.validate'], false);
});

test('écrans : l\'hôte verrouille son invitation avant l\'ordinateur ou la file ; le perdant reste sur sa page', () => {
  const rech = readFileSync('src/page/ecrans/recherche.ts', 'utf8');
  assert.match(rech, /const versOrdinateur = \(\) => partir\(/);
  assert.match(rech, /fermerInvitation\(\)\) === 'adversaire'\) return avecInvite/);
  const fen = readFileSync('src/page/ecrans/invitations-classe.ts', 'utf8');
  assert.match(fen, /Un autre lutteur a été plus rapide/);
  assert.match(fen, /if \(!ok\) return perdue\(\);/);
  assert.match(readFileSync('src/page/ecrans/reglages.ts', 'utf8'), /data-rg-invitations/); // l'écran Réglages (19/12/2026)
});

test('écran de la recherche : 5 illustrations qui défilent (2 de Quentin, 3 de Corentin avec chaussures Nemea), fichiers présents', async () => {
  const { existsSync } = await import('node:fs');
  const { FONDS, FONDS_RECHERCHE } = await import('../src/page/chargement');
  assert.deepEqual(FONDS, ['quentin-bleu', 'quentin-rouge']);
  assert.equal(FONDS_RECHERCHE.length, 5);
  for (const f of FONDS_RECHERCHE) assert.ok(existsSync(`public/ui/chargement/${f}.webp`), f);
  // Depuis le 05/12/2026 : les 5, plus les 2 fonds Nemea quand la collection Marques & Sponsors est visible (tests/marques.test.ts).
  assert.match(readFileSync('src/page/ecrans/recherche.ts', 'utf8'), /fonds: fondsRecherche\(phaseNemeaDuJour\(\)\)/);
});
