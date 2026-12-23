// Les cinq arènes de quartier de New York (Corentin, 11/12/2026) : règles dans src/moteur/tour.ts, chiffres dans REGLES.tour.arenes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARTES_NY, LUTTEURS, REGLES, STYLES_LUTTE } from '../src/moteur';
import {
  CHAMPIONS_ARENES, arenesDe, arenesFinies, carteChampion, championArene, championEtage, defiArene, etageChampion, finArene, finMontee, lireTour,
  maitreEtage, monteeOuverte, situationArene, texteArene, texteMonteeFermee, tourNeuve, type EtatTourChampions,
} from '../src/moteur/tour';

const A = REGLES.tour.arenes, M = REGLES.tour.montee, ids = CHAMPIONS_ARENES.map((c) => c.id);
const battre = (e: EtatTourChampions, id: string) => finArene(e, id, true).etat;

test('arènes : cinq champions, un par arène de quartier, chacun son style et ses deux cartes', () => {
  assert.equal(CHAMPIONS_ARENES.length, 5);
  const arenes = REGLES.monde.newYork.quartiers.map((q) => q.arene.id);
  assert.deepEqual(CHAMPIONS_ARENES.map((c) => c.arene).sort(), [...arenes].sort(), 'un champion par arène de la ville');
  assert.equal(new Set(CHAMPIONS_ARENES.map((c) => c.style)).size, 5, 'cinq styles différents');
  for (const c of CHAMPIONS_ARENES) {
    assert.ok((STYLES_LUTTE as string[]).includes(c.style), `${c.nom} : un style connu`);
    assert.equal((REGLES.cerveau.stylesMonde.personnages as Record<string, string>)[c.id], c.style, `${c.nom} lutte dans son style`);
    assert.equal(championArene(c.arene)?.id, c.id);
    for (const r of ['epique', 'legendaire'] as const) {
      const carte = CARTES_NY.find((l) => l.id === carteChampion(c.id, r)), modele = LUTTEURS.find((l) => l.id === c[r]);
      assert.ok(carte && modele, `${c.nom} : sa carte ${r}`);
      assert.equal(modele!.rarete, r, `${c.nom} : son modèle ${r} est bien de cette rareté`);
      assert.equal(carte!.rarete, r); assert.equal(carte!.nom, c.nom); assert.equal(carte!.rareteFixe, true);
      assert.deepEqual([carte!.force, carte!.enduranceMax, carte!.recuperation], [modele!.force, modele!.enduranceMax, modele!.recuperation], 'les chiffres du modèle, sans bonus');
    }
  }
  assert.equal(CARTES_NY.length, 10);
  assert.equal(new Set(CARTES_NY.map((l) => l.id)).size, 10);
});

test('arènes : ordre libre, la force monte avec les victoires, quel que soit le quartier', () => {
  for (const ordre of [ids, [...ids].reverse()]) {
    let e = tourNeuve();
    ordre.forEach((id, rang) => {
      const d = defiArene(e, id)!;
      assert.equal(d.rang, rang);
      assert.deepEqual([d.niveau, d.grade], [A.forces[rang].niveau, A.forces[rang].grade], `le ${rang + 1}e champion battu a la force du rang ${rang + 1}`);
      assert.equal(d.carte, carteChampion(id, 'epique'), 'il lutte avec sa carte Épique');
      e = battre(e, id);
    });
  }
});

test('arènes : première victoire = 100 pièces et la carte Épique ; les cinq = 500 de plus et la grande montée', () => {
  let e = tourNeuve(), total = 0;
  assert.equal(monteeOuverte(e), false);
  assert.match(texteMonteeFermee(e), /0 sur 5/);
  ids.forEach((id, i) => {
    const perdu = finArene(e, id, false);
    assert.deepEqual([perdu.pieces, perdu.carte, perdu.etat], [0, null, e], 'une défaite ne change rien');
    const f = finArene(e, id, true);
    assert.equal(f.carte, carteChampion(id, 'epique'));
    assert.equal(f.pieces, A.pieces.arene + (i === 4 ? A.pieces.toutes : 0));
    assert.equal(f.toutes, i === 4);
    total += f.pieces; e = f.etat;
    assert.equal(monteeOuverte(e), i === 4, 'la grande montée ne s’ouvre qu’à la cinquième');
  });
  assert.equal(total, 1000);
  assert.ok(arenesFinies(e));
  assert.deepEqual(arenesDe(e).battus, ids);
});

test('arènes : une seule revanche dans l’arène, puis le champion attend à son étage de la tour', () => {
  const id = ids[2];
  let e = tourNeuve();
  assert.equal(situationArene(e, id), 'defi');
  e = battre(e, id);
  assert.equal(situationArene(e, id), 'revanche');
  assert.ok(defiArene(e, id), 'la revanche est possible');
  // Avant la revanche, le champion dit ce qu'elle rapporte : des pièces, plus de carte (séance iPhone du 23/12/2026).
  assert.match(texteArene(e, id), new RegExp(`carte Épique est déjà à toi.*rapportera ${A.pieces.revanche} pièces`));
  assert.match(finArene(e, id, true).texte, /gagnée à ta première victoire/);
  assert.equal(finArene(e, id, false).etat, e, 'revanche perdue : elle reste à jouer');
  const f = finArene(e, id, true);
  assert.deepEqual([f.pieces, f.carte], [A.pieces.revanche, null], 'la carte ne se gagne qu’une fois');
  e = f.etat;
  assert.equal(situationArene(e, id), 'tour');
  assert.equal(defiArene(e, id), null, 'plus de combat dans l’arène');
  assert.deepEqual(finArene(e, id, true), { etat: e, pieces: 0, carte: null, toutes: false, texte: '' });
  assert.match(texteArene(e, id), new RegExp(`étage ${etageChampion(id)}`));
  assert.equal(arenesDe(e).battus.length, 1, 'la revanche ne compte pas comme une arène de plus');
});

test('arènes : les champions gardent les étages 245 à 249 ; le sommet reste au Légendaire des États-Unis', () => {
  assert.deepEqual(ids.map(etageChampion), [245, 246, 247, 248, 249]);
  ids.forEach((id, i) => {
    assert.equal(championEtage(245 + i)?.id, id);
    assert.equal(maitreEtage(245 + i), carteChampion(id, 'legendaire'), 'il y lutte avec sa carte Légendaire');
  });
  assert.equal(championEtage(244), null); assert.equal(championEtage(250), null);
  assert.equal(maitreEtage(M.maitres.a), LUTTEURS.find((l) => l.rarete === 'legendaire' && l.nation === REGLES.tour.nationBoss)!.id);
  assert.ok(!maitreEtage(244).startsWith('ny-'));
});

test('arènes : battre un champion à son étage de la tour donne sa carte Légendaire, une seule fois', () => {
  const montee = { etage: 244, classe: true, v: 0, d: 0, maitre: 244, chambre: true, n: 50, vu: '2026-12-10' };
  const e: EtatTourChampions = { ...tourNeuve(), montee };
  const f = finMontee(e, true, 3, '2026-12-11', 0.99);
  assert.equal(f.carte, carteChampion(ids[0], 'legendaire'));
  assert.equal(f.etat.montee!.maitre, 245);
  assert.deepEqual(arenesDe(f.etat).legendaires, [ids[0]]);
  const encore = finMontee({ ...f.etat, montee }, true, 3, '2026-12-12', 0.99);
  assert.ok(!encore.carte, 'pas deux fois la même carte');
  assert.ok(!finMontee({ ...tourNeuve(), montee: { ...montee, maitre: 243 } }, true, 3, '2026-12-11', 0.99).carte, 'un autre maître ne donne pas de carte');
  assert.ok(!finMontee(e, false, -3, '2026-12-11', 0.99).carte, 'perdu : pas de carte');
});

test('arènes : la sauvegarde garde l’avancée et écarte ce qui est faux', () => {
  let e = battre(battre(tourNeuve(), ids[0]), ids[3]);
  e = finArene(e, ids[0], true).etat;
  assert.deepEqual(lireTour(JSON.parse(JSON.stringify(e))).arenes, e.arenes);
  assert.equal(lireTour(tourNeuve()).arenes, undefined);
  const faux = lireTour({ ...tourNeuve(), arenes: { battus: [ids[1], 'inconnu', ids[1], 7], revanches: [ids[2]], legendaires: 'x' } });
  assert.deepEqual(faux.arenes, { battus: [ids[1]], revanches: [], legendaires: [] });
});
