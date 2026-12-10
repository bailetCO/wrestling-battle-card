// Toto, le meilleur ami de Coco (src/moteur/toto.ts) : une île par semaine, une affaire perdue à retrouver, un duel au dojo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { LIEUX } from '../src/monde/lieux';
import { lireObjet } from '../src/moteur';
import { bordDe, collisionner, decorDuLieu } from '../src/moteur/monde';
import { choixToto, defiToto, finToto, idObjetToto, idToto, ileToto, lireToto, majToto, nomAffaireToto, niveauObjetToto, objetPerduToto, objetToto, objetsPerdusToto, persosToto, ramasserToto, suiteToto, texteToto, totoACacher, totoDefie, totoPorte, totoPresent } from '../src/moteur/toto';

// Petites vérifications lisibles, au-dessus de node:assert.
const expect = (v: any, message?: string) => ({
  toContain: (x: any) => assert.ok(v.includes(x), message ?? `${v} ne contient pas ${x}`),
  toMatch: (r: RegExp) => assert.match(String(v), r, message),
  toMatchObject: (o: Record<string, unknown>) => { for (const k of Object.keys(o)) assert.deepEqual(v[k], o[k], message ?? k); },
  toHaveLength: (n: number) => assert.equal(v.length, n, message),
  toBeTruthy: () => assert.ok(v, message),
  toBeLessThan: (n: number) => assert.ok(v < n, message ?? `${v} >= ${n}`),
  toBeGreaterThan: (n: number) => assert.ok(v > n, message ?? `${v} <= ${n}`),
});
const T = REGLES.toto, tout = () => true;
const lundis = Array.from({ length: 12 }, (_, k) => new Date(Date.UTC(2026, 11, 7 + 7 * k)).toISOString().slice(0, 10));

test('Toto : il se cache sur une seule île par semaine, différente de la semaine d’avant', () => {
  const iles = lundis.map((l) => ileToto(l, tout));
  iles.forEach((ile, k) => { expect(T.iles).toContain(ile); if (k) assert.notEqual(ile, iles[k - 1]); });
  assert.equal(new Set(iles).size, T.iles.length); // chaque île a son tour
});
test('Toto : il ne va que sur une île ouverte au joueur', () => {
  for (const l of lundis) expect(ileToto(l, (i) => i === 'ile' || i === 'sable')).toMatch(/^(ile|sable)$/);
  assert.equal(ileToto(lundis[0], () => false), T.iles[0]);
});
test('Toto : il garde la même île et la même histoire toute la semaine, et repart de zéro le lundi', () => {
  const e = majToto(undefined, '2026-12-09', tout);
  assert.equal(majToto(e, '2026-12-13', tout), e); // dimanche de la même semaine
  const parti = suiteToto(e)!;
  assert.equal(majToto(parti, '2026-12-11', tout), parti);
  const suivante = majToto({ ...parti, fini: true }, '2026-12-14', tout);
  expect(suivante).toMatchObject({ semaine: '2026-12-14', etape: 0, fini: false });
  assert.notEqual(suivante.ile, e.ile);
});
test('Toto : il a perdu l’affaire de Coco ; le joueur la cherche, la ramasse, la lui montre, puis le rejoint au dojo', () => {
  let e = majToto(undefined, '2026-12-09', tout);
  // 0 : on le trouve, il avoue. L'affaire n'est pas encore à chercher.
  const premiere = totoPresent(e)!;
  expect(premiere).toMatch(new RegExp(`^toto-${e.ile}-`));
  expect(texteToto(e)).toContain('emprunté');
  assert.equal(choixToto(e), T.textes.aider);
  assert.equal(objetPerduToto(e), null);
  assert.equal(totoPorte(e), false);
  assert.equal(ramasserToto(e, idObjetToto(e.ile, 0)), null);
  // 1 : l'affaire traîne sur l'île, ailleurs ; Toto cherche dans un troisième coin et n'a rien à proposer.
  e = suiteToto(e)!;
  const affaire = objetPerduToto(e)!, cherche = totoPresent(e)!;
  expect(affaire).toMatch(new RegExp(`^toto-objet-${e.ile}-`));
  assert.equal(new Set([premiere.slice(-1), affaire.slice(-1), cherche.slice(-1)]).size, 3); // trois coins différents de l'île
  expect(texteToto(e)).toContain('fin des haricots');
  assert.equal(choixToto(e), null);
  assert.equal(suiteToto(e), null); // on ne passe pas à la suite sans l'avoir trouvée
  assert.equal(ramasserToto(e, 'toto-objet-lune-0'), null);
  expect(totoACacher(e)).toHaveLength(persosToto().length + objetsPerdusToto().length - 2);
  // 2 : ramassée. Elle n'est plus par terre ; Toto n'a pas bougé, il remercie et donne rendez-vous.
  const r = ramasserToto(e, affaire)!;
  expect(r.texte).toContain(nomAffaireToto(e.semaine));
  e = r.etat;
  assert.equal(objetPerduToto(e), null);
  assert.equal(totoPorte(e), true);
  assert.equal(totoPresent(e), cherche);
  expect(texteToto(e)).toContain('dojo');
  assert.equal(choixToto(e), T.textes.rendezVous);
  assert.equal(totoDefie(e), false);
  // 3 : il attend au dojo et défie ; le coach porte l'affaire de Coco pendant le duel.
  e = suiteToto(e)!;
  assert.equal(totoPresent(e), T.dojo);
  assert.equal(totoDefie(e), true);
  assert.equal(suiteToto(e), null);
  assert.equal(defiToto(e).objet, objetToto(e.semaine));
  expect(totoACacher(e)).toHaveLength(persosToto().length + objetsPerdusToto().length - 1);
});
test('Toto : battu, il repart sans l’affaire de Coco ; vainqueur, il la reprend et laisse un lot de consolation ; un seul duel par semaine', () => {
  const debut = majToto(undefined, '2026-12-09', tout), cherche = suiteToto(debut)!;
  const pret = suiteToto(ramasserToto(cherche, objetPerduToto(cherche)!)!.etat)!;
  const gagne = finToto(pret, true), perdu = finToto(pret, false);
  expect(gagne).toMatchObject({ objet: objetToto(pret.semaine), pieces: 0 });
  expect(perdu).toMatchObject({ objet: null, pieces: T.pieces });
  expect(perdu.texte).toContain('semaine prochaine');
  for (const r of [gagne, perdu]) {
    assert.equal(r.etat!.fini, true); assert.equal(totoPresent(r.etat), null); assert.equal(totoPorte(r.etat), false);
    assert.equal(finToto(r.etat, true).objet, null);
    expect(totoACacher(r.etat)).toHaveLength(persosToto().length + objetsPerdusToto().length);
  }
  for (const avant of [debut, cherche]) assert.equal(finToto(avant, true).objet, null); // pas de duel avant le dojo
});
test('Toto : il emprunte une affaire différente chaque semaine, de niveau II, et de niveau III une semaine sur quatre', () => {
  const objets = lundis.map(objetToto);
  objets.forEach((o, k) => {
    expect(lireObjet(o)).toMatchObject({ niveau: niveauObjetToto(lundis[k]), marque: 'nemea' });
    if (k) assert.notEqual(o, objets[k - 1]);
    expect(nomAffaireToto(lundis[k])).toContain('Coco');
  });
  assert.equal(new Set(objets.map((o) => o.split('-')[1])).size, T.objets.length);
  const niveaux = lundis.map(niveauObjetToto);
  assert.equal(niveaux.filter((n) => n === T.objetNiveauRare).length, lundis.length / T.rareToutesLes);
  assert.equal(niveaux.filter((n) => n === T.objetNiveau).length, lundis.length - lundis.length / T.rareToutesLes);
  assert.equal(T.objets[0], 'chaussures');
});
test('Toto : il a trois cachettes par île, sur la terre ferme et loin les unes des autres', () => {
  for (const ile of T.iles) {
    const l = LIEUX[ile], autres = l.objets.filter((o) => !o.id.startsWith('toto-'));
    for (let k = 0; k < T.cachettes; k++) { // l'affaire perdue peut traîner à chaque cachette
      const a = l.objets.find((o) => o.id === idObjetToto(ile, k)), t = l.objets.find((o) => o.id === idToto(ile, k))!;
      expect(a, `${ile} : affaire perdue manquante`).toBeTruthy();
      assert.deepEqual([a!.x, a!.z, a!.trouvaille], [t.x, t.z, true]);
    }
    const c = Array.from({ length: T.cachettes }, (_, k) => l.objets.find((o) => o.id === idToto(ile, k))!);
    c.forEach((o) => {
      expect(o, `${ile} : cachette manquante`).toBeTruthy();
      const p = collisionner({ x: o.x, z: o.z }, autres, bordDe(l), decorDuLieu(l));
      expect(Math.hypot(p.x - o.x, p.z - o.z), `${o.id} : dans un obstacle ou dans l'eau`).toBeLessThan(0.01);
    });
    for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) expect(Math.hypot(c[i].x - c[j].x, c[i].z - c[j].z), `${ile} : cachettes trop proches`).toBeGreaterThan(20);
  }
});
test('Toto : il relit une sauvegarde sans rien inventer', () => {
  assert.equal(lireToto(null), undefined);
  assert.equal(lireToto({ semaine: '2026-12-07', ile: 'lune', etape: 1 }), undefined);
  assert.deepEqual(lireToto({ semaine: '2026-12-07', ile: 'sable', depart: 7, etape: 99, fini: 'oui' }), { semaine: '2026-12-07', ile: 'sable', depart: 1, etape: 3, fini: false });
  // Une sauvegarde de l'ancien scénario (« rencontres ») reprend la semaine au début.
  assert.equal(lireToto({ semaine: '2026-12-07', ile: 'sable', depart: 0, rencontres: 2, fini: false })!.etape, 0);
  // Sa place au dojo existe, dans la Maison du club.
  expect(LIEUX.club.objets.find((o) => o.id === T.dojo), 'Toto au dojo').toBeTruthy();
});
test('Toto : pendant le duel, la carte du joueur porte l’affaire de Coco, sans rien changer à sa collection', async () => {
  const { nouvelleCollection, defJouee, defJoueeAvec, possede } = await import('../src/page/collection');
  const c = nouvelleCollection();
  const carte = Object.keys(c.exemplaires).find((id) => possede(c, id))!;
  const avant = JSON.stringify(c);
  for (const l of lundis.slice(0, T.objets.length)) {
    const avec = defJoueeAvec(c, carte, objetToto(l));
    assert.notDeepEqual(JSON.parse(JSON.stringify(avec)), JSON.parse(JSON.stringify(defJouee(c, carte))), `${objetToto(l)} ne change rien à la carte`);
  }
  assert.equal(JSON.stringify(c), avant);
  assert.deepEqual(defJoueeAvec(c, carte, 'objet-inconnu'), defJouee(c, carte));
});
