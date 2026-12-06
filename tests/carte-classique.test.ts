// Collection classique (03/12/2026) : étape 2, le modèle de carte « classique » (logo WBC, sans Noël) ;
// étape 3, les 12 cartes entrent dans le jeu (données, numéros, boosters, collection, pièces).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CARTES_CLASSIQUE, LUTTEURS, CARTES_NOEL, CHANCES_CLASSIQUE, SERIE_CLASSIQUE, SERIE_NOEL, creerHasard, trouverLutteur } from '../src/moteur';
import { faceSerie } from '../src/page/carte-serie';
import { ILLUSTRATIONS_BASE_CLASSIQUE, ILLUSTRATIONS_CLASSIQUE } from '../src/page/illustrations-createurs';
import { apparenceDe } from '../src/page/portrait';
import { LUTTEURS_CLASSIQUES, TOTAL_CLASSIQUE, habillageClassique, dosDe, numeroSerie, serieDe, texteNumero } from '../src/page/series';
import { carteConnue, depuisSauvegarde, nbExemplaires, nouvelleCollection, ouvrirBooster } from '../src/page/collection';
import { ameliorationNoel, evoluerNoel } from '../src/page/noel';

function tailleWebp(chemin: string): [number, number] {
  const b = readFileSync(chemin);
  assert.equal(b.toString('ascii', 8, 12), 'WEBP');
  const type = b.toString('ascii', 12, 16);
  if (type === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (type === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; }
  return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
}

const carte = (id: string) => trouverLutteur(id);

test('classique : logo WBC, « Classic Collection », petit logo et numéro, et rien de Noël', () => {
  for (const niveau of ['legendaire', 'champion'] as const) {
    const h = faceSerie(carte('classique-jo'), niveau, { style: null, uid: 't' });
    assert.match(h, /class="cs-badge-wbc" src="[^"]*ui\/classique\/badge-wbc\.webp"/);
    assert.match(h, /Classic Collection/);
    assert.match(h, /ui\/classique\/serie-classique\.webp/);
    assert.match(h, /cs-classique/);
    assert.ok(h.includes(texteNumero(numeroSerie('classique-jo', niveau)!)), `${niveau} : numéro affiché`);
    for (const noel of ['cs-neige', 'cs-pere-noel', 'badge-pere-noel', 'Winter', 'cs-bonus', 'serie-noel', 'cs-champion-noel', ' cs-noel']) assert.ok(!h.includes(noel), `${niveau} : ${noel}`);
    assert.ok(h.includes(`createurs/jo/classique/${niveau}.webp`), `${niveau} : image classique`);
  }
  // Champion du Monde : le cadre doré habituel (choix de Corentin, 03/12/2026).
  assert.match(faceSerie(carte('classique-quentin'), 'champion', { style: null, uid: 't' }), /cs-face cs-champion cs-plein/);
});

test('classique : une carte Noël garde exactement son habillage de Noël', () => {
  const h = faceSerie(carte('noel-jo'), 'champion', { style: null, uid: 't' });
  for (const noel of ['cs-champion-noel', 'cs-neige', 'badge-pere-noel.webp', 'Winter Collection', 'cs-bonus', 'serie-noel.webp', 'createurs/jo/noel/champion.webp']) assert.ok(h.includes(noel), noel);
  assert.ok(!h.includes('classique'));
});

test('classique : les 12 personnes ont leurs images classiques, aux bons formats', () => {
  assert.deepEqual(Object.keys(ILLUSTRATIONS_CLASSIQUE).sort(), SERIE_CLASSIQUE.map((c) => c.id).sort());
  for (const [id, s] of Object.entries(ILLUSTRATIONS_CLASSIQUE)) {
    assert.equal(s.dossier, `createurs/${id.replace('classique-', '')}/classique/`);
    const rarete = carte(id).rarete;
    assert.deepEqual(s.niveaux, rarete === 'legendaire' ? ['legendaire', 'champion'] : ['champion'], id);
    for (const n of s.niveaux) assert.deepEqual(tailleWebp(`public/${s.dossier}${n}.webp`), [800, 1120], `${id} ${n}`);
    assert.deepEqual(tailleWebp(`public/${s.dossier}presentation-mini.webp`), [600, 400], id);
    assert.deepEqual(tailleWebp(`public/${s.dossier}visage.webp`), [200, 200], id);
  }
  for (const f of ['badge-wbc', 'serie-classique']) assert.deepEqual(tailleWebp(`public/ui/classique/${f}.webp`), [256, 256], f);
});

test('classique : les mêmes 12 personnes que Noël, avec d\'autres chiffres et d\'autres actions (tableau du 03/12/2026)', () => {
  assert.equal(CARTES_CLASSIQUE.length, 12);
  const modeles = SERIE_CLASSIQUE.map((c) => c.modele);
  assert.equal(new Set(modeles).size, 12, 'un modèle différent par carte');
  // Exception (Corentin, 04/12/2026) : les 12 Légendaires étant tous pris, StickiFlo (Noël) partage le modèle géorgien
  // de la carte classique de Sofiane ; deux collections différentes, et StickiFlo a en plus le bonus Noël.
  // Même exception pour Johnny, Marwan et Cocoach vendeur WBC (groupe WBC, 06/12/2026) : modèles de Rifat, Jo et Améline.
  const partages = new Set(['noel-stickiflo', 'noel-johnny', 'noel-marwan', 'noel-cocoach-wbc', 'noel-jo-nemea', 'noel-jo-prozis']);
  for (const c of SERIE_NOEL) if (!partages.has(c.id)) assert.ok(!modeles.includes(c.modele), `modèle déjà pris par Noël : ${c.modele}`);
  for (const c of SERIE_CLASSIQUE) {
    const cl = carte(c.id); const no = carte(c.noel);
    assert.equal(cl.nom, no.nom); assert.equal(cl.rarete, no.rarete); assert.equal(cl.origine, no.origine);
    assert.ok(!cl.familleNoel, `${c.id} : pas de famille Noël`);
    assert.notDeepEqual([cl.force, cl.enduranceMax, cl.recuperation], [no.force, no.enduranceMax, no.recuperation], `${c.id} : chiffres`);
    assert.notDeepEqual(cl.actions, no.actions, `${c.id} : actions`);
    const base = trouverLutteur(c.modele);
    assert.deepEqual([cl.force, cl.enduranceMax, cl.recuperation, cl.actions, cl.familleSpeciale], [base.force, base.enduranceMax, base.recuperation, base.actions, base.familleSpeciale], `${c.id} : chiffres du modèle, sans bonus`);
    assert.equal(serieDe(c.id), 'classique');
    assert.ok(carteConnue(c.id));
    assert.equal(dosDe(c.id), 'ui/cadres/dos.webp');
  }
  // Les cartes Noël ne bougent pas.
  assert.equal(CARTES_NOEL.length, SERIE_NOEL.filter((c) => c.illustree).length); // une carte en attente d'images n'y est pas encore (06/12/2026)
  assert.ok(CARTES_NOEL.every((l) => l.familleNoel));
});

test('classique : numérotation à part ; les épiques et légendaires de la série de base suivent (114 au total)', () => {
  // 6 Champions (1 numéro) + 6 Légendaires (2) ; puis 24 épiques (3) et 12 légendaires (2) de la série de base.
  assert.equal(TOTAL_CLASSIQUE, 6 + 6 * 2 + 24 * 3 + 12 * 2);
  assert.equal(texteNumero(numeroSerie('classique-cocoach', 'champion')!), '001/114');
  assert.equal(texteNumero(numeroSerie('classique-sofiane', 'legendaire')!), '007/114');
  assert.equal(texteNumero(numeroSerie('classique-sofiane', 'champion')!), '008/114');
  assert.equal(texteNumero(numeroSerie('classique-ameline', 'champion')!), '018/114');
  assert.equal(numeroSerie('classique-cocoach', 'legendaire'), null);
  const vus = new Set<number>();
  for (const l of LUTTEURS_CLASSIQUES) for (const r of ['epique', 'legendaire', 'champion'] as const) {
    const n = numeroSerie(l.id, r);
    if (!n) continue;
    assert.equal(n.serie, 'classique');
    assert.ok(n.numero > 18 && n.numero <= 114 && !vus.has(n.numero)); vus.add(n.numero);
  }
  assert.equal(vus.size, 96);
  assert.equal(LUTTEURS_CLASSIQUES.length, 36);
  // Toujours au modèle classique ; elles restent des cartes de la série de base pour le reste du jeu.
  for (const l of LUTTEURS_CLASSIQUES) { assert.ok(habillageClassique(l.id)); assert.equal(serieDe(l.id), 'base'); }
  assert.ok(!habillageClassique(LUTTEURS.find((l) => l.rarete === 'commune')!.id));
});

test('classique : dans les boosters toute l\'année (1 %, 3 %, 5 %), une au plus, en priorité une carte manquante', () => {
  assert.deepEqual(CHANCES_CLASSIQUE, { classique: 0.01, rare: 0.03, epique: 0.05 });
  const essai = (type: 'classique' | 'rare' | 'epique', jour: string, n = 20000) => {
    const c = nouvelleCollection(); const h = creerHasard(11); let avec = 0;
    for (let i = 0; i < n; i++) {
      const b = ouvrirBooster(c, h, type, jour);
      const nb = b.cartes.filter((id) => id.startsWith('classique-')).length;
      assert.ok(nb <= 1, 'jamais plus d\'une carte classique par booster');
      assert.equal(b.cartes.length, { classique: 3, rare: 5, epique: 8 }[type], 'le booster garde son nombre de cartes');
      if (nb) {
        avec++;
        const fin = b.cartes.at(-1)!.startsWith('noel-') ? b.cartes.at(-2)! : b.cartes.at(-1)!;
        assert.ok(fin.startsWith('classique-'), 's\'ouvre en dernier (avant une éventuelle carte Noël)');
      }
    }
    return avec / n;
  };
  for (const [type, p] of Object.entries(CHANCES_CLASSIQUE) as ['classique' | 'rare' | 'epique', number][]) {
    for (const jour of ['2027-03-15', '2026-12-20']) {
      const f = essai(type, jour);
      assert.ok(f > p * 0.7 && f < p * 1.3, `${type} ${jour} : ${f}`);
    }
  }
  const c = nouvelleCollection(); const h = creerHasard(5);
  for (let i = 0; i < 2500; i++) ouvrirBooster(c, h, 'epique', '2027-03-15');
  assert.ok(CARTES_CLASSIQUE.every((l) => nbExemplaires(c, l.id) >= 1), 'priorité aux manquantes : toutes finissent par sortir');
});

test('classique : gardée par la sauvegarde, et une Légendaire devient Champion avec des pièces (comme Noël)', () => {
  const c = nouvelleCollection();
  c.exemplaires['classique-jo'] = 1;
  c.exemplaires['classique-quentin'] = 1;
  const relue = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.equal(nbExemplaires(relue, 'classique-jo'), 1);
  assert.deepEqual(ameliorationNoel(relue, 'classique-jo'), { type: 'champion', prix: 3000 });
  relue.dollars = 3000;
  assert.equal(evoluerNoel(relue, 'classique-jo'), null);
  assert.equal(relue.dollars, 0);
  assert.equal(ameliorationNoel(relue, 'classique-jo')?.type, 'etoile');
  assert.equal(ameliorationNoel(relue, 'classique-quentin')?.type, 'etoile');
});

test('classique · série de base : nouvelles images aux bons formats, une par rareté atteignable (04/12/2026)', () => {
  const ids = new Set(LUTTEURS_CLASSIQUES.map((l) => l.id));
  for (const [id, s] of Object.entries(ILLUSTRATIONS_BASE_CLASSIQUE)) {
    assert.ok(ids.has(id), `${id} : pas une épique ou légendaire de la série de base`);
    const l = trouverLutteur(id);
    assert.equal(s.dossier, `lutteurs/${l.nation}/${id}/classique/`);
    assert.deepEqual(s.niveaux, l.rarete === 'legendaire' ? ['legendaire', 'champion'] : ['epique', 'legendaire', 'champion'], id);
    for (const n of s.niveaux) assert.deepEqual(tailleWebp(`public/${s.dossier}${n}.webp`), [800, 1120], `${id} ${n}`);
    assert.deepEqual(tailleWebp(`public/${s.dossier}presentation-mini.webp`), [600, 400], id);
    assert.deepEqual(tailleWebp(`public/${s.dossier}visage.webp`), [200, 200], id);
    // La carte affiche bien ses nouvelles images.
    assert.ok(apparenceDe(l).images?.champion?.endsWith(`${s.dossier}champion.webp`), id);
  }
});
