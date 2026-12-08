// Série Beach Wrestling Summer et son événement de janvier (Corentin, 07/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CARTES_BEACH, CHAMPIONS, EVENEMENT_BEACH as E, LUTTEURS, RARETES_BEACH, SERIE_BEACH, SERIE_CLASSIQUE, beachCachee, creerHasard,
  entreeBeach, gradeMaxDe, idBeach, trouverLutteur,
} from '../src/moteur';
import { carteConnue, cartesATrouver, nbExemplaires, nouvelleCollection, ouvrirBooster, prochaineFusion } from '../src/page/collection';
import {
  acheterBoosterBeach, annonceBeachAMontrer, beachVisible, boosterBeach, carteBeachEnBooster, cartesBeachVisibles, definirFinBeach,
  evenementBeachEnCours, lireBeach, noterBeach, quetesBeach, quetesBeachOuvertes,
} from '../src/page/beach';
import { numeroSerie, refusStyle, serieDe, stylesVides, TOTAL_BEACH } from '../src/page/series';
import { repliquesBeach } from '../src/page/annonces';
import type { EvenementQuete } from '../src/page/quetes';

const combat = (o: Partial<Extract<EvenementQuete, { type: 'combat' }>> = {}): EvenementQuete => ({
  type: 'combat', mode: 'rapide', gagne: true, niveau: 'normal' as never, auto: false, tombe: false, ecart: 3, points: 5,
  nation: 'europe', niveauCarte: 'commune', feintes: 0, contres: 0, champion: false, lutteur: 'europe-4', ...o,
} as EvenementQuete);
const AVANT = '2026-12-20';
const PENDANT = '2027-01-20';

test('beach : 24 personnes, 120 cartes séparées, ids uniques, raretés fixes', () => {
  assert.equal(SERIE_BEACH.length, 24);
  assert.equal(new Set(SERIE_BEACH.map((e) => e.nom)).size, 24);
  assert.equal(CARTES_BEACH.length, 120);
  assert.equal(new Set(CARTES_BEACH.map((l) => l.id)).size, 120);
  // Les 21 personnes de la série classique, StickiFlo, Johnny et Marwan.
  for (const cl of SERIE_CLASSIQUE) assert.ok(SERIE_BEACH.some((e) => e.classique === cl.id), cl.id);
  for (const nom of ['stickiflo', 'johnny', 'marwan']) assert.ok(SERIE_BEACH.some((e) => e.nom === nom), nom);
  for (const e of SERIE_BEACH) for (const r of RARETES_BEACH) {
    const d = trouverLutteur(idBeach(e.nom, r));
    assert.equal(d.rarete, r);
    assert.ok(d.rareteFixe);
    assert.equal(gradeMaxDe(d), 1, 'pas de montée de rareté');
    assert.equal(serieDe(d.id), 'beach');
    assert.ok(carteConnue(d.id), 'acceptée par la sauvegarde');
    assert.equal(entreeBeach(d.id), e);
  }
  assert.equal(trouverLutteur('beach-johnny-rare').origine, 'Nemea Creator');
  assert.equal(trouverLutteur('beach-marwan-epique').nom, 'Marwan');
});

test('beach : statistiques d\'une vraie carte de la même rareté (sans bonus)', () => {
  for (const e of SERIE_BEACH) for (const r of RARETES_BEACH) {
    const m = [...CHAMPIONS, ...LUTTEURS].find((x) => x.id === e.modeles[r]);
    assert.ok(m, `${e.nom} ${r} : modèle ${e.modeles[r]} introuvable`);
    assert.equal(m.rarete, r, `${e.nom} ${r} : modèle de la bonne rareté`);
    if (r === 'champion') assert.ok(CHAMPIONS.includes(m), 'Champion du Monde de la nation');
    const d = trouverLutteur(idBeach(e.nom, r));
    assert.deepEqual([d.force, d.enduranceMax, d.recuperation, d.actions, d.nation], [m.force, m.enduranceMax, m.recuperation, m.actions, m.nation]);
  }
  // Épique et Légendaire : les modèles de la carte classique de la personne.
  for (const e of SERIE_BEACH.filter((x) => x.classique)) {
    const cl = SERIE_CLASSIQUE.find((x) => x.id === e.classique)! as unknown as { modeles?: Record<string, string>; modele?: string };
    if (cl.modeles) for (const r of ['epique', 'legendaire'] as const) if (cl.modeles[r]) assert.equal(e.modeles[r], cl.modeles[r], `${e.nom} ${r}`);
  }
});

test('beach : numérotation propre 001/120', () => {
  assert.equal(TOTAL_BEACH, 120);
  const nums = CARTES_BEACH.map((l) => numeroSerie(l.id, l.rarete)!.numero);
  assert.deepEqual([...nums].sort((a, b) => a - b), Array.from({ length: 120 }, (_, i) => i + 1));
});

test('beach : dates (1er janvier 2027, pas de fin fixe, fin par l\'administrateur), aperçu administrateur', () => {
  assert.equal(E.debut, '2027-01-01');
  assert.ok(!('fin' in E), 'pas de date de fin fixe');
  definirFinBeach(null);
  assert.ok(!evenementBeachEnCours('2026-12-31'));
  assert.ok(evenementBeachEnCours('2027-01-01'));
  assert.ok(evenementBeachEnCours('2027-06-30'), 'continue tant que l\'administrateur ne l\'a pas terminé');
  assert.ok(evenementBeachEnCours('2027-02-10', '2027-02-11'));
  assert.ok(!evenementBeachEnCours('2027-02-11', '2027-02-11'), 'terminé à partir du jour choisi');
  assert.ok(!beachVisible(AVANT) && beachVisible(AVANT, true) && beachVisible(PENDANT));
  assert.equal(cartesBeachVisibles(AVANT).length, 0);
  assert.equal(cartesBeachVisibles(AVANT, true).length, 120);
});

test('beach : cartes des personnes cachées invisibles pour un joueur (visibles pour l\'administrateur)', () => {
  const cachees = CARTES_BEACH.filter((l) => beachCachee(l.id));
  for (const nom of ['aldric', 'virgil', 'axel', 'manon']) {
    const cl = SERIE_CLASSIQUE.find((x) => x.id === `classique-${nom}`)!;
    assert.equal(beachCachee(idBeach(nom, 'rare')), !!cl.cachee, nom);
  }
  const joueur = cartesBeachVisibles(PENDANT).map((l) => l.id);
  for (const l of cachees) assert.ok(!joueur.includes(l.id), l.id);
  assert.equal(cartesBeachVisibles(PENDANT, true).length, 120);
  assert.ok(!cartesATrouver(true, true).some((l) => beachCachee(l.id)), 'pas comptées dans les cartes à trouver');
  // Jamais gagnées, même par l'administrateur.
  const c = nouvelleCollection(); const h = creerHasard(3);
  for (let i = 0; i < 300; i++) { const b = boosterBeach(c, 'epique', h, PENDANT)!; for (const id of b.cartes) assert.ok(!beachCachee(id), id); }
});

test('beach : pas de montée de rareté par la fusion (étoiles seulement sur la carte Champion)', () => {
  const c = nouvelleCollection();
  for (const r of RARETES_BEACH) c.exemplaires[idBeach('cocoach', r)] = 10;
  for (const r of ['commune', 'rare', 'epique', 'legendaire'] as const) assert.equal(prochaineFusion(c, idBeach('cocoach', r)), null, r);
  assert.equal(prochaineFusion(c, idBeach('cocoach', 'champion'))?.type, 'etoile');
});

test('beach : dans les boosters ordinaires pendant l\'événement (25/50/75 %), une au plus, en dernier, jamais Champion', () => {
  definirFinBeach(null);
  assert.deepEqual(E.dansBoosters.chances, { classique: 0.25, rare: 0.5, epique: 0.75 });
  for (const t of ['classique', 'rare', 'epique'] as const) assert.equal(E.dansBoosters.poids[t].champion, 0);
  const essai = (type: 'classique' | 'rare' | 'epique', jour: string, n = 6000) => {
    const c = nouvelleCollection(); const h = creerHasard(7); let avec = 0;
    for (let i = 0; i < n; i++) {
      const b = ouvrirBooster(c, h, type, jour);
      const beach = b.cartes.filter((id) => id.startsWith('beach-'));
      assert.ok(beach.length <= 1);
      assert.equal(b.cartes.length, { classique: 3, rare: 5, epique: 8 }[type]);
      if (beach.length) {
        avec++;
        assert.equal(b.cartes.at(-1), beach[0], 's\'ouvre en dernier');
        assert.notEqual(trouverLutteur(beach[0]).rarete, 'champion');
        assert.ok(!beachCachee(beach[0]));
      }
    }
    return avec / n;
  };
  for (const [t, p] of Object.entries(E.dansBoosters.chances) as ['classique' | 'rare' | 'epique', number][]) {
    const f = essai(t, PENDANT);
    assert.ok(f > p * 0.85 && f < p * 1.15, `${t} : ${f}`);
    assert.equal(essai(t, AVANT, 500), 0, 'jamais avant l\'événement');
  }
  // Fin par l'administrateur : plus de cartes Beach.
  definirFinBeach('2027-01-15');
  assert.equal(essai('epique', PENDANT, 500), 0);
  definirFinBeach(null);
  // Hors événement : pas de tirage en plus (le reste du hasard ne change pas).
  const h = creerHasard(1);
  assert.equal(carteBeachEnBooster(nouvelleCollection(), 'epique', h, AVANT), null);
  assert.equal(h(), creerHasard(1)());
});

test('beach : chevauchement avec Nemea le 1er janvier : les deux événements ne se gênent pas', () => {
  const c = nouvelleCollection(); const h = creerHasard(9);
  for (let i = 0; i < 2000; i++) {
    const b = ouvrirBooster(c, h, 'classique', '2027-01-01');
    assert.equal(b.cartes.length, 3);
    assert.ok(b.cartes.filter((id) => id.startsWith('beach-')).length <= 1);
    assert.ok(b.cartes.filter((id) => id.startsWith('classique-')).length <= 1);
  }
});

test('beach : priorité aux cartes manquantes', () => {
  const c = nouvelleCollection(); const h = creerHasard(4);
  const vus = new Set<string>();
  for (let i = 0; i < 24; i++) { const id = carteBeachEnBooster(c, 'classique', () => 0, PENDANT); assert.ok(id); vus.add(id); c.exemplaires[id] = 1; }
  void h;
  assert.ok(vus.size >= 20, 'pas de double tant qu\'il manque des cartes communes');
});

test('beach : trois boosters Beach à la boutique (cartes + bonus objets ou buffs), Beach épique avec une Épique garantie', () => {
  const B = E.boosters;
  assert.deepEqual([B.classique.cartes, B.classique.bonus, B.rare.cartes, B.rare.bonus, B.epique.cartes, B.epique.bonus], [1, 2, 3, 4, 5, 6]);
  assert.ok(B.classique.prix < B.rare.prix && B.rare.prix < B.epique.prix);
  for (const t of ['classique', 'rare', 'epique'] as const) {
    const c = nouvelleCollection(); const h = creerHasard(12);
    c.dollars = 0;
    assert.equal(typeof acheterBoosterBeach(c, t, h, PENDANT), 'string', 'pas assez de pièces');
    c.dollars = B[t].prix * 400;
    assert.equal(typeof acheterBoosterBeach(c, t, h, AVANT), 'string', 'pas avant l\'événement');
    let champions = 0;
    for (let i = 0; i < 400; i++) {
      const avant = c.dollars;
      const b = acheterBoosterBeach(c, t, h, PENDANT);
      assert.ok(typeof b !== 'string');
      assert.equal(avant - c.dollars, B[t].prix);
      assert.equal(b.serie, 'beach');
      assert.equal(b.cartes.length, B[t].cartes);
      assert.ok(b.cartes.every((id) => id.startsWith('beach-')));
      assert.ok((b.objets ?? []).length <= B[t].bonus && (b.objets ?? []).length >= B[t].bonus - 1, 'bonus objets ou buffs');
      if (t === 'epique') assert.ok(b.cartes.some((id) => ['epique', 'legendaire', 'champion'].includes(trouverLutteur(id).rarete)), 'Épique garantie');
      champions += b.cartes.filter((id) => trouverLutteur(id).rarete === 'champion').length;
    }
    if (t === 'classique') assert.equal(champions, 0);
    const buffs = Object.values(c.buffs).reduce((a, b) => a + b, 0);
    const objets = Object.values(c.objets).reduce((a, b) => a + b, 0);
    assert.ok(buffs > 0 && objets > 0, `${t} : des buffs (${buffs}) et des objets (${objets})`);
  }
});

test('beach : quêtes de l\'événement, la dernière donne un Champion du Monde', () => {
  definirFinBeach(null);
  assert.ok(E.quetes.length >= 10 && E.quetes.length <= 14);
  assert.equal(E.quetes.at(-1)!.rarete, 'champion');
  assert.equal(new Set(E.quetes.map((q) => q.id)).size, E.quetes.length);
  for (const q of E.quetes) assert.ok(q.des >= E.debut);
  assert.equal(quetesBeachOuvertes(AVANT).length, 0);
  const c = nouvelleCollection(); const h = creerHasard(2);
  // 3 victoires : la quête « Gagne 3 combats » donne une carte commune.
  let gains = [] as ReturnType<typeof noterBeach>;
  for (let i = 0; i < 3; i++) gains = [...gains, ...noterBeach(c, combat(), '2027-01-01', h)];
  const q1 = gains.find((g) => g.titre === E.quetes[0].titre)!;
  assert.ok(q1);
  assert.equal(trouverLutteur(q1.carte).rarete, E.quetes[0].rarete);
  assert.equal(nbExemplaires(c, q1.carte), 1);
  assert.ok(!noterBeach(c, combat(), AVANT, h).length, 'rien avant l\'événement');
  // La dernière quête, ouverte plus tard : un Champion du Monde Beach.
  const der = E.quetes.at(-1)!;
  c.beach.progres[der.id] = der.but - 1;
  const g = noterBeach(c, combat({ lutteur: q1.carte }), der.des, h).find((x) => x.titre === der.titre);
  assert.ok(g);
  assert.equal(trouverLutteur(g.carte).rarete, 'champion');
  assert.ok(quetesBeach(c, der.des).find((q) => q.id === der.id)!.faite);
  // Sauvegarde : seulement les quêtes connues.
  assert.deepEqual(lireBeach({ progres: { [der.id]: 3, inconnue: 5 }, faites: [der.id, 'x'] }), { progres: { [der.id]: 3 }, faites: [der.id] });
});

test('beach : annonce de Darius une fois, pendant l\'événement, avec chaque quête', () => {
  definirFinBeach(null);
  assert.ok(!annonceBeachAMontrer([], true, 1, AVANT));
  assert.ok(annonceBeachAMontrer([], true, 1, PENDANT));
  assert.ok(!annonceBeachAMontrer(['evt-beach'], true, 1, PENDANT));
  const textes = repliquesBeach().map((r) => r.texte);
  for (const t of textes) assert.ok(t.length <= 170, t);
  for (const q of E.quetes) assert.ok(textes.join(' ').includes(q.titre), q.titre);
  assert.ok(textes.join(' ').includes('1er janvier'));
});

test('beach : les cartes Beach gardent leur habillage (pas de style Noël)', () => {
  const st = stylesVides(); st.stock.noel = 1;
  assert.ok(refusStyle(st, 'noel', 'beach-cocoach-rare', true));
});
