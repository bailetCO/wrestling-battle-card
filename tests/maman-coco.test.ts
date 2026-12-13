// La Maman de Coco et les objets à collectionner (Corentin, 10/12/2026) : le Sac de 5, le coffre-fort, l'objet du
// jour, ses cachettes, ramasser, rapporter, la récompense.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  REGLES, ajouterAuSac, cachetteDuJour, cachetteVisible, cachettesACacher, cachettesDe, estObjetQuete, idCachette, lireMaman,
  lireObjetsCollection, nomObjetCollection, nouveauxObjetsCollection, objetDuJour, queteMaman, ramasser, rendre, retirerDuSac, reprendreDuCoffre, sacPlein, semaineDe,
  texteMaman, toutDeposer, toutesLesCachettes, totalCollection, type ObjetCoco,
} from '../src/moteur';
import { dansSommet, surTerre } from '../src/moteur/relief';
import { LIEUX } from '../src/monde/lieux';

const M = REGLES.mamanCoco, partout = () => true;
const SEMAINE = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13']; // lundi → dimanche

test('Sac : 10 objets au plus ; un de plus envoie le plus ancien au coffre-fort', () => {
  const MAX = REGLES.collectionObjets.sac, ids = Array.from({ length: MAX }, (_, i) => `o${i}`);
  assert.equal(MAX, 10);
  let e = nouveauxObjetsCollection();
  for (const id of ids) e = ajouterAuSac(e, id).etat;
  assert.deepEqual(e.sac, ids);
  assert.ok(sacPlein(e));
  const r = ajouterAuSac(e, 'neuf');
  assert.deepEqual(r.etat.sac, [...ids.slice(1), 'neuf']);
  assert.deepEqual(r.versCoffre, ['o0']);
  assert.deepEqual(r.etat.coffre, { o0: 1 });
  assert.equal(totalCollection(r.etat), MAX + 1);
});

test('Sac : un objet de quête ne prend pas de place et ne part jamais au coffre ; on reprend un objet du coffre', () => {
  let e = nouveauxObjetsCollection();
  for (const id of ['perdu:corde', 'a', 'b', 'c', 'd']) e = ajouterAuSac(e, id, 4).etat;
  assert.deepEqual(e.sac, ['perdu:corde', 'a', 'b', 'c', 'd'], 'l’objet de quête ne compte pas dans les 4 places');
  const r = ajouterAuSac(e, 'e', 4);
  assert.deepEqual(r.etat.sac, ['perdu:corde', 'b', 'c', 'd', 'e'], 'le plus ancien objet de collection part, pas l’objet de quête');
  assert.ok(estObjetQuete('perdu:corde') && !estObjetQuete('coco-corde'));
  assert.deepEqual(ajouterAuSac(r.etat, 'perdu:casque', 4).versCoffre, [], 'un objet de quête entre même dans un Sac plein');
  // Tout déposer : les objets de collection au coffre, l'objet de quête reste.
  const d = toutDeposer(r.etat);
  assert.deepEqual(d.sac, ['perdu:corde']);
  assert.deepEqual(d.coffre, { a: 1, b: 1, c: 1, d: 1, e: 1 });
  assert.equal(retirerDuSac(d, 'absent'), null);
  // Reprendre au coffre : l'objet revient dans le Sac, s'il y a de la place.
  const p = reprendreDuCoffre(d, 'a', 4)!;
  assert.deepEqual(p.sac, ['perdu:corde', 'a']);
  assert.equal(p.coffre.a, undefined);
  assert.equal(reprendreDuCoffre(d, 'absent', 4), null);
  assert.equal(reprendreDuCoffre(r.etat, 'a', 4), null, 'Sac plein : rien ne sort du coffre');
});

test('Sac : la sauvegarde est relue proprement', () => {
  assert.deepEqual(lireObjetsCollection(null), { sac: [], coffre: {} });
  assert.deepEqual(lireObjetsCollection({ sac: ['a', 3, ''], coffre: { a: 2.7, b: -1, c: 'x' } }), { sac: ['a'], coffre: { a: 2 } });
  assert.equal(nomObjetCollection('coco-corde'), 'Corde à sauter de Coco');
  assert.equal(nomObjetCollection('perdu:corde'), 'Corde à sauter de Coco');
});

test('Maman de Coco : 7 objets, un différent chaque jour de la semaine, 4 cachettes chacun', () => {
  assert.equal(M.ordre.length, 7);
  for (const o of M.ordre) assert.equal(cachettesDe(o).length, 4, `${o} : 4 cachettes en tout`);
  assert.equal(toutesLesCachettes().length, 28);
  const objets = SEMAINE.map(objetDuJour);
  assert.equal(new Set(objets).size, 7, 'les 7 objets passent dans la semaine');
  assert.ok(SEMAINE.every((j) => semaineDe(j) === '2026-12-07'));
  assert.equal(semaineDe('2026-12-14'), '2026-12-14');
  assert.equal(objetDuJour('2026-12-09'), objetDuJour('2026-12-09'), 'le même objet toute la journée');
  for (const o of M.ordre) assert.ok(REGLES.collectionObjets.noms[`coco-${o}`], `nom de collection de ${o}`);
});

test('Maman de Coco : chaque cachette est un endroit où l’on peut aller, et chaque objet en a une toujours ouverte', () => {
  const toujours = (lieu: string) => lieu === 'ile' || LIEUX[lieu]?.dehors?.lieu === 'ile';
  for (const o of M.ordre) {
    assert.ok(cachettesDe(o).some((c) => toujours(c.lieu)), `${o} : au moins une cachette sur l’île principale ou dans ses maisons`);
    for (const [k, c] of cachettesDe(o).entries()) {
      const lieu = LIEUX[c.lieu], ou = `${o} n° ${k} (${c.lieu} ${c.x}, ${c.z})`;
      assert.ok(lieu, `${ou} : lieu inconnu`);
      if (lieu.limite) assert.ok(Math.abs(c.x) <= lieu.limite.l / 2 - 0.8 && Math.abs(c.z) <= lieu.limite.p / 2 - 0.8, `${ou} : hors de la salle`);
      else { assert.ok(lieu.terrain && surTerre(lieu.terrain, c.x, c.z), `${ou} : dans l’eau`); assert.ok(!dansSommet(lieu.terrain!, c.x, c.z, 1), `${ou} : dans un sommet`); }
      for (const b of lieu.objets) {
        if (b.id.startsWith('coco-')) continue;
        const dx = Math.max(0, Math.abs(c.x - b.x) - b.l / 2), dz = Math.max(0, Math.abs(c.z - b.z) - b.p / 2);
        assert.ok(Math.hypot(dx, dz) >= 0.8, `${ou} : collé à ${b.id}`);
      }
    }
  }
});

test('Maman de Coco : la cachette du jour est sur un lieu ouvert au joueur', () => {
  const seulementIle = (lieu: string) => lieu === 'ile' || LIEUX[lieu]?.dehors?.lieu === 'ile';
  for (const j of SEMAINE) {
    const o = objetDuJour(j), k = cachetteDuJour(j, seulementIle);
    assert.ok(seulementIle(cachettesDe(o)[k].lieu), `${j} : ${o} caché sur une île fermée`);
    assert.equal(cachetteDuJour(j, partout), cachetteDuJour(j, partout));
  }
});

test('Maman de Coco : chercher, ramasser, rapporter ; pièces et souvenir ; une seule fois par jour', () => {
  let m = queteMaman(undefined, '2026-12-09', partout), sac = nouveauxObjetsCollection();
  assert.equal(m.etat, 'cherche');
  const id = cachetteVisible(m)!;
  assert.equal(id, idCachette(m.objet, m.cachette));
  assert.equal(cachettesACacher(m).length, 27, 'une seule cachette visible');
  assert.ok(texteMaman(m).includes(M.objets[m.objet].nom));
  assert.equal(typeof rendre(m, sac), 'string', 'rien à rendre tant qu’il n’est pas trouvé');
  assert.equal(typeof ramasser(m, sac, 'coco-autre-0'), 'string');
  const r = ramasser(m, sac, id);
  assert.ok(typeof r !== 'string');
  if (typeof r === 'string') return;
  m = r.maman; sac = r.sac;
  assert.deepEqual(sac.sac, [`perdu:${m.objet}`]);
  assert.equal(cachetteVisible(m), null, 'l’objet n’est plus sur la carte');
  assert.equal(cachettesACacher(m).length, 28);
  const fin = rendre(m, sac);
  assert.ok(typeof fin !== 'string');
  if (typeof fin === 'string') return;
  assert.equal(fin.pieces, M.pieces);
  assert.deepEqual(fin.sac.sac, [`coco-${m.objet}`], 'l’objet rendu laisse un souvenir dans le Sac');
  assert.equal(fin.booster, null);
  assert.equal(fin.maman.etat, 'rendu');
  assert.equal(typeof rendre(fin.maman, fin.sac), 'string', 'pas deux fois le même jour');
  assert.equal(queteMaman(fin.maman, '2026-12-09', partout), fin.maman, 'la même quête toute la journée');
  assert.equal(queteMaman(fin.maman, '2026-12-10', partout).etat, 'cherche', 'le lendemain : un nouvel objet');
});

test('Maman de Coco : les 7 objets de la semaine donnent le booster, une seule fois ; la semaine suivante repart de zéro', () => {
  let m: ReturnType<typeof queteMaman> | undefined, sac = nouveauxObjetsCollection(), boosters = 0;
  const rendus: ObjetCoco[] = [];
  for (const j of SEMAINE) {
    m = queteMaman(m, j, partout);
    const r = ramasser(m, sac, cachetteVisible(m)!);
    if (typeof r === 'string') return assert.fail(r);
    const f = rendre(r.maman, r.sac);
    if (typeof f === 'string') return assert.fail(f);
    m = f.maman; sac = f.sac; rendus.push(m.objet);
    if (f.booster) { boosters++; assert.equal(f.booster, M.semaine.booster); assert.equal(j, SEMAINE[6]); }
  }
  assert.equal(boosters, 1);
  assert.equal(new Set(rendus).size, 7);
  assert.equal(sac.sac.length, 7, 'les 7 souvenirs tiennent dans le Sac');
  assert.equal(totalCollection(sac), 7);
  const suivante = queteMaman(m, '2026-12-14', partout);
  assert.deepEqual(suivante.rendus, []);
  assert.equal(suivante.bonus, undefined);
});

test('Maman de Coco : un objet trouvé la veille reste à rendre ; la sauvegarde est relue', () => {
  const m = queteMaman(undefined, '2026-12-09', partout), r = ramasser(m, nouveauxObjetsCollection(), cachetteVisible(m)!);
  if (typeof r === 'string') return assert.fail(r);
  assert.equal(queteMaman(r.maman, '2026-12-10', partout), r.maman, 'la quête attend qu’on rende l’objet');
  assert.deepEqual(lireMaman(JSON.parse(JSON.stringify(r.maman))), r.maman);
  assert.equal(lireMaman({ jour: '2026-12-09', objet: 'inconnu', semaine: 'x' }), undefined);
  assert.equal(lireMaman(null), undefined);
});

test('Maman de Coco : elle se tient sur l’île principale, le coffre-fort est dans la Maison du lutteur, et les 28 cachettes sont posées', async () => {
  const { LIEUX } = await import('../src/monde/lieux');
  const { readFileSync } = await import('node:fs');
  const maman = LIEUX.ile.objets.find((o) => o.id === REGLES.mamanCoco.perso)!;
  assert.deepEqual(maman.choix?.map((c) => c.action), ['mamanRendre']);
  const coffre = LIEUX.lutteur.objets.find((o) => o.id === 'moi-coffre')!;
  assert.equal(coffre.choix?.[0].arg, 'coffre-fort');
  assert.match(readFileSync(new URL('../src/page/ecrans/presentoirs.ts', import.meta.url), 'utf8'), /'coffre-fort': coffreFort/, 'le présentoir du coffre-fort existe');
  const posees = toutesLesCachettes().filter((c) => LIEUX[c.c.lieu]?.objets.some((o) => o.id === c.id && o.trouvaille && o.choix?.[0].action === 'ramasser'));
  assert.equal(posees.length, 28);
});
