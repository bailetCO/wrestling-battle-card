import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { anecdotePapa, cadeauPapa, ecouterPapa, lirePapa, majPapa, papaACacher, papaDemande, papaPresent, papaVide, persosPapa, type EtatPapa } from '../src/moteur/papa-coco';
import { LIEUX } from '../src/monde/lieux';
import { lireObjet } from '../src/moteur/objets';

const P = REGLES.papaCoco;

test('Papa de Coco : il apparaît après une carrière ou une saison terminée, sur l’île du joueur', () => {
  assert.equal(majPapa(undefined, 0, 0, 'ile'), undefined, 'rien d’accompli : il ne vient pas');
  const a = majPapa(undefined, 1, 0, 'montagne')!;
  assert.equal(a.etat, 'attend'); assert.equal(a.ou, 'montagne'); assert.equal(papaPresent(a), P.emplacements.montagne);
  const b = majPapa(undefined, 0, 1, 'club')!;
  assert.equal(b.ou, P.ileParDefaut, 'un lieu sans emplacement : l’île par défaut');
  assert.equal(majPapa(a, 2, 3, 'ile'), a, 'il attend déjà : rien ne change');
});

test('Papa de Coco : une anecdote, puis rendez-vous à la Maison de Coco, où il offre un booster et un objet', () => {
  const a = majPapa(undefined, 1, 0, 'ile')!;
  assert.equal(anecdotePapa(a), P.anecdotes[0]);
  const e = ecouterPapa(a)!;
  assert.equal(e.etat.etat, 'rendezvous'); assert.equal(e.suite, P.textes.rendezvous); assert.equal(papaPresent(e.etat), P.maison);
  assert.equal(ecouterPapa(e.etat), null, 'on ne l’écoute pas deux fois');
  const c = cadeauPapa(e.etat, () => 0)!;
  assert.equal(c.booster, P.booster); assert.equal(lireObjet(c.objet!)?.niveau, P.objetNiveau);
  assert.equal(c.etat.etat, 'absent'); assert.equal(c.etat.cadeaux, 1); assert.equal(papaPresent(c.etat), null);
  assert.equal(cadeauPapa(c.etat, () => 0), null, 'jamais deux cadeaux pour un rendez-vous');
  assert.equal(cadeauPapa(a, () => 0), null, 'pas de cadeau sans l’avoir écouté');
});

test('Papa de Coco : un cadeau par anecdote, cinq au plus ; ensuite des anecdotes sans cadeau', () => {
  let e: EtatPapa | undefined;
  for (let k = 1; k <= P.cadeaux; k++) {
    e = majPapa(e, k, 0, 'ile')!;
    assert.equal(anecdotePapa(e), P.anecdotes[(k - 1) % P.anecdotes.length]);
    e = cadeauPapa(ecouterPapa(e, 0)!.etat, () => 0.5)!.etat;
  }
  assert.equal(e!.cadeaux, P.cadeaux);
  const suivant = majPapa(e, P.cadeaux + 1, 0, 'ile')!;
  assert.equal(suivant.etat, 'attend', 'il revient quand même');
  const fin = ecouterPapa(suivant)!;
  assert.equal(fin.etat.etat, 'absent'); assert.equal(fin.suite, P.textes.aurevoir);
});

test('Papa de Coco : deux accomplissements en même temps sont fêtés l’un après l’autre', () => {
  let e = majPapa(undefined, 1, 1, 'ile')!;
  assert.equal(e.carrieres, 1); assert.equal(e.saisons, 0);
  e = cadeauPapa(ecouterPapa(e)!.etat, () => 0)!.etat;
  e = majPapa(e, 1, 1, 'sable')!;
  assert.equal(e.etat, 'attend'); assert.equal(e.saisons, 1); assert.equal(e.ou, 'sable');
});

test('Papa de Coco : sa question « Comment tu as connu Coco ? » est posée une seule fois, la réponse est gardée', () => {
  const e: EtatPapa = { ...papaVide(), etat: 'attend', anecdotes: P.connu.apres };
  assert.ok(papaDemande(e));
  const r = ecouterPapa(e, 1)!;
  assert.equal(r.etat.connu, 1); assert.ok(r.suite.startsWith(P.connu.reponses[1]));
  assert.ok(!papaDemande({ ...r.etat, etat: 'attend', anecdotes: P.connu.apres + P.anecdotes.length }));
  assert.equal(P.connu.choix.length, P.connu.reponses.length);
});

test('Papa de Coco : la sauvegarde se relit, et tout ce qui est faux est remis d’aplomb', () => {
  const e: EtatPapa = { carrieres: 2, saisons: 1, etat: 'rendezvous', ou: 'sociale', anecdotes: 3, cadeaux: 2, connu: 0 };
  assert.deepEqual(lirePapa(JSON.parse(JSON.stringify(e))), e);
  assert.deepEqual(lirePapa(null), papaVide());
  assert.deepEqual(lirePapa({ etat: 'x', ou: 'nulle-part', cadeaux: 99, connu: 12 }), { ...papaVide(), cadeaux: P.cadeaux });
});

test('Papa de Coco : chaque emplacement existe dans le monde, et un seul est montré à la fois', () => {
  const tous = Object.values(LIEUX).flatMap((l) => l.objets.map((o) => ({ id: o.id, lieu: l.id })));
  for (const [ile, id] of Object.entries(P.emplacements)) assert.equal(tous.find((o) => o.id === id)?.lieu, ile, `${id} manque sur ${ile}`);
  assert.equal(tous.find((o) => o.id === P.maison)?.lieu, 'corentin', 'il reçoit à la Maison de Coco');
  assert.equal(papaACacher(undefined).length, persosPapa().length, 'absent : aucun emplacement montré');
  const a = majPapa(undefined, 1, 0, 'ile')!;
  assert.deepEqual(persosPapa().filter((p) => !papaACacher(a).includes(p)), [P.emplacements.ile]);
  assert.equal(P.anecdotes.length, 5); assert.equal(P.cadeaux, 5);
});
