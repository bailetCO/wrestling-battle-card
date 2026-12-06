// Sauvegarde sur deux appareils (0.70.1, bug B-A) : l'appareil en retard n'écrase rien, il se bloque
// et demande de recharger le jeu (choix de Corentin, 03/12/2026).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { condition, estConflit, vientDAilleurs, type SauvegardeEnLigne } from '../src/page/compte';

const enLigne = (code: string): SauvegardeEnLigne => ({ code, maj: '', resume: { cartes: 0, medailles: 0, victoires: 0, etape: 0, coach: '' } });

test('chaque écriture exige que la sauvegarde du compte soit celle connue par l\'appareil', () => {
  assert.deepEqual(condition('2026-12-03T10:00:00.123456Z'), { updateTime: '2026-12-03T10:00:00.123456Z' });
  assert.deepEqual(condition(''), { exists: false }); // compte sans sauvegarde : seulement s'il n'en a toujours pas
  const src = readFileSync('src/page/compte.ts', 'utf8');
  assert.match(src, /currentDocument: condition\(versionConnue\.version\)/);
  assert.match(src, /if \(!versionConnue \|\| versionConnue\.uid !== s\.uid\) return false/); // jamais d'écriture à l'aveugle
});

test('une écriture refusée par la condition est un conflit, pas une simple coupure réseau', () => {
  assert.ok(estConflit(400, '{"error":{"status":"FAILED_PRECONDITION"}}'));
  assert.ok(estConflit(409, '{"error":{"status":"ALREADY_EXISTS"}}'));
  assert.ok(!estConflit(500, 'FAILED_PRECONDITION'));
  assert.ok(!estConflit(401, '{"error":{"status":"UNAUTHENTICATED"}}'));
});

test('au retour sur le jeu : seule une sauvegarde venue d\'un autre appareil bloque', () => {
  assert.ok(vientDAilleurs(enLigne('B'), 'A', 'A2'));
  assert.ok(!vientDAilleurs(enLigne('A'), 'A', 'A2')); // le compte n'a pas bougé
  assert.ok(!vientDAilleurs(enLigne('A2'), 'A', 'A2')); // déjà à jour
  assert.ok(!vientDAilleurs(enLigne('B'), null, 'A2')); // jamais synchronisé ici : la synchro du lancement décide
  assert.ok(!vientDAilleurs(enLigne(''), 'A', 'A2'));
});

test('l\'appareil en retard est bloqué, puis reprend le compte au rechargement', () => {
  const ecran = readFileSync('src/page/ecrans/compte.ts', 'utf8');
  assert.match(ecran, /quandConflit\(bloquerAppareil\)/);
  // Étape 7 (04/12/2026) : la fenêtre « Rafraîchir » commune, tout de suite, même en combat en ligne.
  assert.match(ecran, /exigerRafraichir\('ailleurs', true\)/);
  const fenetre = readFileSync('src/page/rafraichir.ts', 'utf8');
  assert.match(fenetre, /class="principal" data-rafraichir>Rafraîchir</);
  assert.match(fenetre, /location\.reload\(\)/);
  assert.match(ecran, /if \(etaitPerime\(\) && enLigne\?\.code\) return reprendre\(enLigne\)/);
  assert.match(ecran, /visibilitychange/);
  // Un conflit n'est jamais pris pour une réussite (la chaîne 'conflit' serait « vraie »).
  assert.ok(!/if \(await ecrireEnLigne/.test(ecran));
  assert.match(readFileSync('src/page/style.css', 'utf8'), /\.blocage-appareil \{[^}]*z-index: 10000/);
});

test('scénario : l\'autre appareil a joué, l\'écriture est refusée et plus rien n\'est envoyé', async () => {
  const { creerCompteEmail, ecrireEnLigne, lireEnLigne, appareilPerime, quandConflit } = await import('../src/page/compte');
  const { nouvelleCollection } = await import('../src/page/collection');
  const jetons = (t: string) => ({ localId: 'u-9', idToken: t, refreshToken: `r-${t}`, expiresIn: '3600' });
  const reponses: [number, unknown][] = [
    [200, jetons('t0')], [200, jetons('t1')], // compte créé
    [200, { updateTime: 'V1', fields: {} }], // lecture : version V1
    [200, { writeResults: [{ updateTime: 'V2' }] }], // écriture acceptée : version V2
    [400, { error: { status: 'FAILED_PRECONDITION', message: 'the stored version does not match' } }], // l'autre appareil a écrit V3
  ];
  const conditions: unknown[] = [];
  let i = 0;
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    if (/createAuthUri/.test(String(url))) return new Response('{}', { status: 200 });
    if (/commit/.test(String(url))) conditions.push(JSON.parse(String(init!.body)).writes[0].currentDocument);
    const [statut, corps] = reponses[i++] ?? [500, {}];
    return new Response(JSON.stringify(corps), { status: statut });
  }) as typeof fetch;
  let bloque = 0;
  quandConflit(() => bloque++);
  await creerCompteEmail('x@y.fr', 'secret1');
  await lireEnLigne();
  assert.equal(await ecrireEnLigne(nouvelleCollection()), true);
  assert.equal(await ecrireEnLigne(nouvelleCollection()), 'conflit');
  assert.deepEqual(conditions, [{ updateTime: 'V1' }, { updateTime: 'V2' }]);
  assert.equal(bloque, 1);
  assert.ok(appareilPerime());
  const avant = i;
  assert.equal(await ecrireEnLigne(nouvelleCollection()), false); // bloqué : aucun nouvel envoi
  assert.equal(i, avant);
});
