import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { estNouvelle, etatLutte, nouvellesLuttes, phraseDeblocage, trouverLutte, REGLES } from '../src/moteur';
import { ETAPES } from '../src/page/histoire';

const rang = (id: string) => REGLES.classement.divisions.findIndex((d) => d.id === id);
const rien = { etapesFaites: [] as string[], divisionTapis: -1 };

test('Luttes du monde : chaque lutte de l’aventure a ses deux chemins (une division, une vraie quête du mode histoire)', () => {
  const ids = ETAPES.map((e) => e.id);
  for (const l of REGLES.primeTime.luttes.liste.filter((x) => x.acces === 'aventure')) {
    assert.ok(l.classe && rang(l.classe) > 0, `${l.id} : division`);
    assert.ok(l.histoire && ids.includes(l.histoire), `${l.id} : quête ${l.histoire}`);
    assert.equal(ETAPES.find((e) => e.id === l.histoire)!.titre, l.quete, `${l.id} : titre de la quête`);
  }
});

test('Luttes du monde : le classé sur le tapis débloque selon la division atteinte (Argent : universitaire ; Or : + sumo et kurash)', () => {
  assert.deepEqual(nouvellesLuttes([], rien), []);
  assert.deepEqual(nouvellesLuttes([], { etapesFaites: [], divisionTapis: rang('argent') }), ['universitaire']);
  assert.deepEqual(nouvellesLuttes(['universitaire'], { etapesFaites: [], divisionTapis: rang('or') }), ['sumo', 'kurash']);
  assert.equal(nouvellesLuttes([], { etapesFaites: [], divisionTapis: rang('maitre') }).length, 8);
});

test('Luttes du monde : le mode histoire débloque par sa quête ; une lutte ouverte le reste (redescendre ne la referme pas)', () => {
  assert.deepEqual(nouvellesLuttes([], { etapesFaites: ['nations-1', 'podium'], divisionTapis: -1 }), ['universitaire', 'sumo']);
  assert.deepEqual(nouvellesLuttes(['universitaire', 'sumo'], { etapesFaites: ['nations-1', 'podium'], divisionTapis: 0 }), []);
  const sumo = trouverLutte('sumo')!;
  assert.equal(etatLutte(sumo, []), 'aventure');
  assert.equal(etatLutte(sumo, ['sumo']), 'bientot'); // débloquée : son combat arrive bientôt
  assert.match(phraseDeblocage(sumo), /division Or au classé sur le tapis.*« Premier tournoi »/);
  assert.equal(phraseDeblocage(sumo, ['sumo']), REGLES.primeTime.luttes.debloquee);
});

test('Luttes du monde : « Nouveau » tant que la fiche n’a pas été ouverte', () => {
  assert.equal(estNouvelle('sumo', ['sumo'], []), true);
  assert.equal(estNouvelle('sumo', ['sumo'], ['sumo']), false);
  assert.equal(estNouvelle('sumo', [], []), false);
});

test('Luttes du monde : branchées sur le mode histoire, la montée au classé sur le tapis, le lancement et la sauvegarde', () => {
  assert.match(readFileSync('src/page/ecrans/progression.ts', 'utf8'), /verifierLuttes\(-1, 5200\)/);
  assert.match(readFileSync('src/page/ecrans/tapis-libre-ligne.ts', 'utf8'), /if \(c\.classement\.division > avant\) verifierLuttes\(c\.classement\.division, 9500\)/);
  assert.match(readFileSync('src/page/main.ts', 'utf8'), /verifierLuttes\(\)/);
  assert.match(readFileSync('src/page/collection.ts', 'utf8'), /c\.luttesOuvertes = lireIdsLuttes\(b\.luttesOuvertes\)/);
});
