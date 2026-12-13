// Les avis de recherche (src/moteur/avis-recherche.ts ; chiffres : REGLES.avisRecherche) : un lutteur rare de passage chaque semaine.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LUTTEURS, REGLES, trouverLutteur } from '../src/moteur/config';
import { LIEUX } from '../src/monde/lieux';
import { bordDe, collisionner, decorDuLieu } from '../src/moteur/monde';
import {
  avisACacher, avisPresent, carteAvis, defiAvis, estAvis, finAvis, idAvis, ileAvis, indiceAvis, indicesAvis, informateursAvis, informateursEnAttente,
  joursRestantsAvis, lireAvis, majAvis, nomAvis, persosAvis, recompenseAvis, refusAvisRecherche, texteDelaiAvis, trouverAvis, type EtatAvis,
} from '../src/moteur/avis-recherche';

const V = REGLES.avisRecherche, tout = () => true;
const lundis = Array.from({ length: 16 }, (_, k) => new Date(Date.UTC(2026, 11, 7 + 7 * k)).toISOString().slice(0, 10));
const LUNDI = '2026-12-07', MARDI = '2026-12-08', DIMANCHE = '2026-12-13';
const avis = (ouvert: (i: string) => boolean = tout): EtatAvis => majAvis(undefined, MARDI, ouvert, 4)!;

test('Avis : aucun avis tant que le joueur n’a pas ouvert assez de ponts', () => {
  assert.equal(majAvis(undefined, MARDI, tout, V.pontsMin - 1), undefined);
  assert.ok(majAvis(undefined, MARDI, tout, V.pontsMin));
});
test('Avis : un lutteur par semaine, du lundi au dimanche ; le même toute la semaine, un nouveau le lundi suivant', () => {
  const a = avis();
  assert.equal(a.semaine, LUNDI);
  assert.equal(majAvis(a, DIMANCHE, tout, 4), a); // rien ne change dans la semaine
  const suivant = majAvis({ ...a, battu: true, trouve: true }, '2026-12-14', tout, 4)!;
  assert.equal(suivant.semaine, '2026-12-14');
  assert.deepEqual([suivant.battu, suivant.trouve, suivant.indices], [false, false, []]);
});
test('Avis : la chasse vise un Épique, et un Légendaire une semaine sur quatre', () => {
  const raretes = lundis.map((l) => trouverLutteur(carteAvis(l)).rarete);
  assert.equal(raretes.filter((r) => r === 'legendaire').length, lundis.length / V.legendaireToutesLes);
  assert.equal(raretes.filter((r) => r === 'epique').length, lundis.length - lundis.length / V.legendaireToutesLes);
  for (const l of lundis) assert.ok(LUTTEURS.some((x) => x.id === carteAvis(l)));
  assert.ok(new Set(lundis.map(carteAvis)).size > lundis.length / 2); // il change vraiment
});
test('Avis : il ne va que sur une île ouverte au joueur', () => {
  for (const l of lundis) assert.match(ileAvis(l, (i) => i === 'ile' || i === 'sable'), /^(ile|sable)$/);
  assert.ok(new Set(lundis.map((l) => ileAvis(l, tout))).size >= 3);
  assert.equal(ileAvis(LUNDI, () => false), V.iles[0]);
});
test('Avis : il a une place sur chaque île, sur la terre ferme, hors de tout obstacle', () => {
  assert.deepEqual(persosAvis(), V.iles.map(idAvis));
  for (const ile of V.iles) {
    const l = LIEUX[ile], o = l.objets.find((x) => x.id === idAvis(ile));
    assert.ok(o, `${ile} : place du lutteur recherché manquante`);
    assert.ok(estAvis(o!.id));
    const p = collisionner({ x: o!.x, z: o!.z }, l.objets.filter((x) => x.id !== o!.id), bordDe(l), decorDuLieu(l));
    assert.ok(Math.hypot(p.x - o!.x, p.z - o!.z) < 0.01, `${o!.id} : dans un obstacle ou dans l'eau`);
  }
});
test('Avis : seule sa place de la semaine est montrée ; battu, il n’est plus nulle part', () => {
  const a = avis();
  assert.equal(avisPresent(a), idAvis(a.ile));
  assert.deepEqual(avisACacher(a), persosAvis().filter((p) => p !== idAvis(a.ile)));
  assert.deepEqual(avisACacher(undefined), persosAvis());
  assert.equal(avisPresent({ ...a, battu: true }), null);
  assert.deepEqual(avisACacher({ ...a, battu: true }), persosAvis());
});
test('Avis : trois habitants des îles ouvertes ont un indice, et chacun existe dans le monde', () => {
  const a = avis();
  assert.equal(a.informateurs.length, V.indices);
  assert.equal(new Set(a.informateurs).size, V.indices);
  const seuls = informateursAvis(LUNDI, (i) => i === 'ile');
  for (const p of seuls) assert.equal(V.informateurs.find((i) => i.perso === p)!.ile, 'ile');
  assert.equal(seuls.length, V.indices); // l'Île principale suffit à fournir les trois
  for (const i of V.informateurs) {
    const lieu = Object.values(LIEUX).find((l) => l.objets.some((o) => o.id === i.perso));
    assert.ok(lieu, `${i.perso} : introuvable dans le monde`);
    assert.equal(lieu!.dehors?.lieu ?? lieu!.id, i.ile);
  }
});
test('Avis : un habitant donne son indice une seule fois ; les autres habitants n’en ont pas', () => {
  const a = avis(), qui = a.informateurs[1];
  assert.equal(indiceAvis(a, 'club-darius'), null);
  const r = indiceAvis(a, qui)!;
  assert.deepEqual(r.etat.indices, [1]);
  assert.equal(indiceAvis(r.etat, qui), null);
  assert.equal(indiceAvis({ ...a, battu: true }, qui), null);
  assert.deepEqual(informateursEnAttente(r.etat), a.informateurs.filter((p) => p !== qui));
  assert.deepEqual(informateursEnAttente({ ...a, battu: true }), []);
});
test('Avis : les trois indices disent son île, sa nation, son style', () => {
  const a = avis(), l = trouverLutteur(a.carte);
  const t = a.informateurs.map((p) => indiceAvis(a, p)!.texte);
  assert.ok(t[0].includes(V.nomsIles[a.ile]));
  assert.ok(t[1].includes(l.origine));
  assert.ok(t[2].includes(l.style));
  for (const x of t) assert.ok(!/\{[a-z]+\}/.test(x), x);
  // Sur l'affiche : un indice pas encore reçu dit à qui aller parler.
  const affiche = indicesAvis(indiceAvis(a, a.informateurs[0])!.etat);
  assert.deepEqual(affiche.map((i) => i.recu), [true, false, false]);
  assert.equal(affiche[0].texte, t[0]);
  assert.ok(affiche[1].texte.includes(affiche[1].qui));
});
test('Avis : son nom reste « ? ? ? » tant que le joueur ne l’a pas trouvé', () => {
  const a = avis();
  assert.equal(nomAvis(a), V.textes.inconnu);
  assert.equal(nomAvis(trouverAvis(a)), trouverLutteur(a.carte).nom);
  assert.equal(trouverAvis(trouverAvis(a)).trouve, true);
});
test('Avis : un combat par jour ; perdu, on retente le lendemain ; gagné, l’avis est classé', () => {
  const a = avis();
  assert.equal(refusAvisRecherche(undefined, MARDI), 'absent');
  assert.equal(refusAvisRecherche(a, MARDI), null);
  const perdu = finAvis(a, MARDI, false);
  assert.deepEqual([perdu.pieces, perdu.carte, perdu.fragments], [0, null, null]);
  assert.equal(refusAvisRecherche(perdu.etat, MARDI), 'dejaJoue');
  assert.equal(finAvis(perdu.etat, MARDI, true).etat, perdu.etat); // le même jour : rien
  assert.equal(refusAvisRecherche(perdu.etat, '2026-12-09'), null);
  const gagne = finAvis(perdu.etat, '2026-12-09', true);
  assert.equal(gagne.pieces, V.pieces);
  assert.equal(refusAvisRecherche(gagne.etat, '2026-12-10'), 'battu');
  assert.equal(finAvis(gagne.etat, '2026-12-10', true).pieces, 0);
  assert.deepEqual(defiAvis(a), { carte: a.carte, niveau: V.niveau, grade: V.grade, pieces: V.pieces });
});
test('Avis : battu, un Épique donne sa carte ; un Légendaire donne des fragments (garde-fou)', () => {
  const epique = { ...avis(), carte: LUTTEURS.find((l) => l.rarete === 'epique')!.id }, leg = { ...avis(), carte: LUTTEURS.find((l) => l.rarete === 'legendaire')!.id };
  assert.deepEqual(recompenseAvis(epique), { carte: epique.carte, fragments: null });
  assert.deepEqual(finAvis(epique, MARDI, true).carte, epique.carte);
  const r = finAvis(leg, MARDI, true);
  assert.equal(r.carte, null);
  assert.deepEqual(r.fragments, { nation: trouverLutteur(leg.carte).nation, n: V.fragmentsLegendaire });
  assert.ok(V.fragmentsLegendaire < REGLES.collection.fragmentsPourLegendaire);
});
test('Avis : le délai affiché (il repart dimanche soir)', () => {
  assert.equal(joursRestantsAvis(LUNDI), 6);
  assert.equal(joursRestantsAvis(DIMANCHE), 0);
  assert.equal(texteDelaiAvis('2026-12-09'), V.textes.delai.replace('{n}', '4'));
  assert.equal(texteDelaiAvis('2026-12-12'), V.textes.delaiUn);
  assert.equal(texteDelaiAvis(DIMANCHE), V.textes.delaiZero);
});
test('Avis : il relit une sauvegarde sans rien inventer', () => {
  assert.equal(lireAvis(null), undefined);
  assert.equal(lireAvis({ semaine: LUNDI, ile: 'lune', carte: 'usa-7' }), undefined);
  assert.equal(lireAvis({ semaine: LUNDI, ile: 'ile', carte: 'inconnue' }), undefined);
  const a = finAvis(indiceAvis(avis(), avis().informateurs[2])!.etat, MARDI, false).etat!;
  assert.deepEqual(lireAvis(JSON.parse(JSON.stringify(a))), a);
  const sale = lireAvis({ ...a, informateurs: [...a.informateurs, 'pirate'], indices: [0, 0, 7, 'x'], trouve: 'oui' })!;
  assert.deepEqual([sale.informateurs, sale.indices, sale.trouve], [a.informateurs, [0], false]);
});
