// Codes créateurs (28/11/2026) : carte du créateur, une fois par code, sauvegarde, lecture en ligne.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHAMPIONS, REGLES, trouverLutteur } from '../src/moteur';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';
import { COCOACH_CREATEUR, cloturerChallenges, debloquerCreateur, prochainDefi, releverDefi } from '../src/page/challenges';
import { texteCadre } from '../src/page/classement';
import { creerHasard } from '../src/moteur/hasard';
import { changerSession } from '../src/page/firebase';
import { createurValide, defCreateur, lireCode, normaliserCode } from '../src/page/createurs';

const lutteMag = { code: 'LUTTEMAG', nom: 'Lutte Mag', nation: 'japon', image: 'https://exemple.fr/lm.png' };

test('code normalisé et fiche vérifiée', () => {
  assert.equal(normaliserCode(' lutte-mag '), 'LUTTEMAG');
  assert.ok(createurValide(lutteMag));
  assert.ok(!createurValide({ ...lutteMag, nation: 'mars' }));
  assert.ok(!createurValide({ ...lutteMag, image: 'javascript:alert(1)' }));
  assert.ok(!createurValide({ ...lutteMag, code: 'X' }));
});

test('carte du créateur : le Champion du Monde de sa nation, avec son nom', () => {
  const d = defCreateur(lutteMag);
  const ch = CHAMPIONS.find((c) => c.nation === 'japon')!;
  assert.equal(d.id, 'createur-luttemag');
  assert.equal(d.nom, 'Lutte Mag');
  assert.equal(d.rarete, 'champion');
  assert.deepEqual([d.enduranceMax, d.force, d.actions], [ch.enduranceMax, ch.force, ch.actions]);
});

test('entrer un code : le créateur est débloqué avec un booster épique, une seule fois (sa carte se gagne au défi 1)', () => {
  const c = nouvelleCollection();
  const r = debloquerCreateur(c, lutteMag, Math.random)!;
  assert.deepEqual(r.map((b) => b.type), ['epique']);
  assert.equal(c.exemplaires['createur-luttemag'], undefined);
  assert.equal(c.createurSoutenu, 'LUTTEMAG');
  assert.equal(trouverLutteur('createur-luttemag').nom, 'Lutte Mag'); // connue du jeu
  assert.equal(debloquerCreateur(c, lutteMag, Math.random), null);
  assert.ok(debloquerCreateur(c, { ...lutteMag, code: 'TAPIS', nom: 'Le Tapis', nation: 'iran' }, Math.random));
  assert.equal(c.createurSoutenu, 'TAPIS');
});

test('le créateur débloqué reste dans la sauvegarde', () => {
  const c = nouvelleCollection();
  debloquerCreateur(c, lutteMag, Math.random);
  const d = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.deepEqual(d.createurs, [lutteMag]);
});

test('lecture d\'un code en ligne : actif, inconnu, désactivé', async () => {
  changerSession({ uid: 'u', jeton: 't', renouvellement: 'r', expire: Date.now() + 3_600_000 });
  const reponse = (statut: number, champs?: object) => { globalThis.fetch = (async () => new Response(JSON.stringify({ fields: champs }), { status: statut })) as typeof fetch; };
  reponse(200, { nom: { stringValue: 'Lutte Mag' }, nation: { stringValue: 'Japon' }, image: { stringValue: '' }, actif: { booleanValue: true } });
  assert.deepEqual(await lireCode('LUTTEMAG'), { code: 'LUTTEMAG', nom: 'Lutte Mag', nation: 'japon', image: '' });
  reponse(404);
  assert.equal(await lireCode('INCONNU'), null);
  reponse(200, { nom: { stringValue: 'Lutte Mag' }, nation: { stringValue: 'japon' }, actif: { booleanValue: false } });
  assert.equal(await lireCode('LUTTEMAG'), null);
  changerSession(null);
});

test('Challenge ton Créateur : 4 défis dans l\'ordre, sa carte au 1er, points du mois, cadre au 4e, remise à zéro', () => {
  const h = creerHasard(3);
  const c = nouvelleCollection();
  const mois = '2026-12';
  const ok = { gagne: true, tombe: false, periodesPerdues: 1, niveauCarte: 'epique' };
  let t = Date.UTC(2026, 11, 3);
  assert.equal(releverDefi(c, 'COCOACH', 0, ok, mois, h, t), null); // code pas entré
  debloquerCreateur(c, COCOACH_CREATEUR, h);
  const id = 'createur-cocoach';
  assert.notEqual(id, 'cocoach'); // carte à part de la carte secrète des JO
  assert.equal(prochainDefi(c, 'COCOACH', mois), 0);
  assert.equal(releverDefi(c, 'COCOACH', 1, ok, mois, h, t), null); // pas dans l'ordre
  const r0 = releverDefi(c, 'COCOACH', 0, ok, mois, h, (t += 120_000))!;
  assert.ok(r0.carte);
  assert.deepEqual(r0.boosters.map((b) => b.type), ['recompense', 'classique']);
  assert.equal(c.exemplaires[id], 1);
  assert.equal(releverDefi(c, 'COCOACH', 1, ok, mois, h, t + 10_000), null); // trop rapproché
  assert.ok(releverDefi(c, 'COCOACH', 1, ok, mois, h, (t += 120_000)));
  assert.equal(releverDefi(c, 'COCOACH', 2, ok, mois, h, (t += 120_000)), null); // il faut un tombé
  assert.ok(releverDefi(c, 'COCOACH', 2, { ...ok, tombe: true }, mois, h, (t += 120_000)));
  assert.equal(releverDefi(c, 'COCOACH', 3, { ...ok, periodesPerdues: 0 }, mois, h, (t += 120_000)), null); // carte épique : trop forte
  const r3 = releverDefi(c, 'COCOACH', 3, { ...ok, periodesPerdues: 0, niveauCarte: 'rare' }, mois, h, (t += 120_000))!;
  assert.ok(r3.cadre);
  assert.equal(prochainDefi(c, 'COCOACH', mois), null);
  assert.equal(c.challenges.points, 1 + 2 + 3 + 5);
  assert.equal(c.exemplaires[id], 1 + 1 + 1 + 2);
  assert.equal(texteCadre('createur:COCOACH'), 'Créateur · Cocoach');
  // Sauvegarde, puis nouveau mois : tout repart, le mois terminé attend sa récompense.
  const d = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.deepEqual([d.challenges.points, d.challenges.faits.COCOACH], [11, 4]);
  assert.equal(prochainDefi(d, 'COCOACH', '2027-01'), 0);
  assert.deepEqual(d.challenges.enAttente, [{ mois: '2026-12', points: 11 }]);
  const fin = cloturerChallenges(d, '2026-12', true, h)!;
  assert.deepEqual(fin.boosters.filter((b) => b.cartes.length).map((b) => b.type), ['rare', 'epique']); // 5 pts : rare ; Top 10 : épique (11 < 15)
  assert.equal(d.challenges.badge, '2026-12');
  assert.equal(cloturerChallenges(d, '2026-12', true, h), null);
});

test('Instagram des créateurs : un lien propre (sans paramètres de partage) pour chacun', async () => {
  const { lienInstagram, INSTAGRAM_CREATEURS } = await import('../src/page/createurs');
  assert.deepEqual(Object.keys(INSTAGRAM_CREATEURS).sort(), ['CHRISTOPHE', 'COACHDAVILUTTE', 'COCOACH', 'JOHNNY', 'MALIK', 'MARWAN', 'QUENTIN', 'RESUL', 'TENGIZ']);
  assert.equal(lienInstagram('marwan'), 'https://www.instagram.com/yezzamarwane/');
  assert.equal(lienInstagram('malik'), 'https://www.instagram.com/kdrv_74/');
  assert.equal(lienInstagram('COCOACH'), 'https://www.instagram.com/cocoach_wrestling/');
  assert.equal(lienInstagram('coachdavilutte'), 'https://www.instagram.com/coachdavilutte/');
  assert.equal(lienInstagram('INCONNU'), null);
  for (const c of Object.values(INSTAGRAM_CREATEURS)) assert.match(c, /^[a-z0-9._]+$/);
});

test('chasse aux créateurs : compteur, et récompense du mois quand tous les défis de tous les créateurs sont relevés', async () => {
  const { recompenseTousLesCreateurs, createursDebloques, CADRE_CHASSEUR, DEFIS } = await import('../src/page/challenges');
  const { codesCreateursExistants } = await import('../src/page/createurs');
  const existants = codesCreateursExistants([{ code: 'MALIK', nom: 'Malik', nation: 'europe', image: '' }, { code: 'TENGIZ', nom: 'Tengiz', nation: 'georgie', image: '' }]);
  assert.deepEqual(existants, ['COCOACH', 'MALIK', 'TENGIZ']);
  const c = nouvelleCollection();
  const mois = '2026-12';
  c.createurs = [COCOACH_CREATEUR, { code: 'MALIK', nom: 'Malik', nation: 'europe', image: '' }];
  assert.equal(createursDebloques(c, existants), 2);
  c.challenges.mois = mois;
  c.challenges.faits = { COCOACH: DEFIS.length, MALIK: DEFIS.length };
  const h = () => 0.1;
  assert.equal(recompenseTousLesCreateurs(c, existants, mois, h), null); // Tengiz pas encore trouvé
  c.createurs.push({ code: 'TENGIZ', nom: 'Tengiz', nation: 'georgie', image: '' });
  c.challenges.faits.TENGIZ = DEFIS.length - 1;
  assert.equal(recompenseTousLesCreateurs(c, existants, mois, h), null); // un défi manque
  c.challenges.faits.TENGIZ = DEFIS.length;
  const r = recompenseTousLesCreateurs(c, existants, mois, h)!;
  assert.ok(r && r.cadre);
  assert.ok(r.boosters[0].cartes[0].startsWith('champion-'));
  assert.equal(r.boosters.length, 1 + REGLES.challenges.tousLesCreateurs.epiques);
  assert.ok(c.classement.cadres.includes(CADRE_CHASSEUR));
  assert.equal(recompenseTousLesCreateurs(c, existants, mois, h), null); // une fois par mois
  assert.equal(depuisSauvegarde(JSON.parse(JSON.stringify(c))).challenges.tous, mois);
  // Mois suivant : tout repart de zéro.
  assert.equal(recompenseTousLesCreateurs(c, existants, '2027-01', h), null);
});

test('codes secrets : le serveur donne le nom public d\'une fiche, jamais son code', async () => {
  const { codePublic } = await import('../functions/src/createurs-regles');
  assert.equal(codePublic('MLK7XZ', { id: 'Malik' }), 'MALIK');
  assert.equal(codePublic('TENGIZ', {}), 'TENGIZ'); // ancienne fiche sans nom public
});
