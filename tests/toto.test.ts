// Toto, le meilleur ami de Coco (src/moteur/toto.ts) : une île par semaine, trois rencontres, un duel.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { LIEUX } from '../src/monde/lieux';
import { lireObjet } from '../src/moteur';
import { bordDe, collisionner, decorDuLieu } from '../src/moteur/monde';
import { finToto, fuiteToto, idToto, ileToto, lireToto, majToto, nomAffaireToto, niveauObjetToto, objetToto, persosToto, texteToto, totoACacher, totoDefie, totoPresent } from '../src/moteur/toto';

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
  const trouve = fuiteToto(e)!;
  assert.equal(majToto(trouve, '2026-12-11', tout), trouve);
  const suivante = majToto({ ...trouve, fini: true }, '2026-12-14', tout);
  expect(suivante).toMatchObject({ semaine: '2026-12-14', rencontres: 0, fini: false });
  assert.notEqual(suivante.ile, e.ile);
});
test('Toto : il file deux fois dans une autre cachette de la même île, puis défie', () => {
  let e = majToto(undefined, '2026-12-09', tout);
  const vues = [totoPresent(e)];
  assert.equal(totoDefie(e), false);
  expect(texteToto(e)).toContain('emprunté');
  e = fuiteToto(e)!; vues.push(totoPresent(e));
  expect(texteToto(e)).toContain('fin des haricots');
  e = fuiteToto(e)!; vues.push(totoPresent(e));
  assert.equal(new Set(vues).size, 3);
  vues.forEach((v) => expect(v).toMatch(new RegExp(`^toto-${e.ile}-`)));
  assert.equal(totoDefie(e), true);
  assert.equal(fuiteToto(e), null); // la troisième fois, il ne fuit plus : c'est le duel
  expect(totoACacher(e)).toHaveLength(persosToto().length - 1);
});
test('Toto : il battu, laisse l’affaire de Coco ; vainqueur, donne un lot de consolation ; un seul duel par semaine', () => {
  const pret = fuiteToto(fuiteToto(majToto(undefined, '2026-12-09', tout))!)!;
  const gagne = finToto(pret, true), perdu = finToto(pret, false);
  expect(gagne).toMatchObject({ objet: objetToto(pret.semaine), pieces: 0 });
  expect(perdu).toMatchObject({ objet: null, pieces: T.pieces });
  for (const r of [gagne, perdu]) { assert.equal(r.etat!.fini, true); assert.equal(totoPresent(r.etat), null); assert.equal(finToto(r.etat, true).objet, null); }
  assert.equal(finToto(majToto(undefined, '2026-12-09', tout), true).objet, null); // pas de duel avant la troisième rencontre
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
  assert.equal(lireToto({ semaine: '2026-12-07', ile: 'lune', rencontres: 1 }), undefined);
  assert.deepEqual(lireToto({ semaine: '2026-12-07', ile: 'sable', depart: 7, rencontres: 99, fini: 'oui' }), { semaine: '2026-12-07', ile: 'sable', depart: 1, rencontres: 2, fini: false });
});
