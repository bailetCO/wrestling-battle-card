// Le commentateur du monde ouvert (src/moteur/commentateur.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LUTTEURS, REGLES, astuceCommentateur, avisProposable, cartesAvis, commentateurVide, deposerAvis, estCommentateur, lireCommentateur, noterDiscussion, noterPartage, partagePropose, partageRecompense, refusAvis, remettreCarteAvis, validerAvis } from '../src/moteur';
import { LIEUX } from '../src/monde/lieux';
import { depuisSauvegarde, lireDerniereVictoire, nouvelleCollection } from '../src/page/collection';

const C = REGLES.commentateur, J = '2026-12-09', DEMAIN = '2026-12-10', APRES = '2026-12-11';
const MESSAGE = 'J’aime beaucoup les combats, bravo !';
const rencontre = () => noterDiscussion(undefined, J);
const depose = () => deposerAvis(rencontre(), DEMAIN, 5, MESSAGE).etat;

test('commentateur : il se tient près de l’arbitre des tournois et à l’entrée de l’Île des Lutteurs', () => {
  assert.deepEqual([...C.persos], ['competition-commentateur', 'lutteurs-commentateur']);
  assert.ok(LIEUX.competition.objets.some((o) => o.id === C.persos[0]));
  assert.ok(LIEUX.lutteurs.objets.some((o) => o.id === C.persos[1]));
  assert.ok(estCommentateur('lutteurs-commentateur') && !estCommentateur('competition-arbitre'));
});

test('commentateur : une astuce de combat par jour, la même pour tous, qui change chaque jour', () => {
  assert.equal(astuceCommentateur(J), astuceCommentateur(J));
  assert.notEqual(astuceCommentateur(J), astuceCommentateur(DEMAIN));
  assert.equal(new Set(Array.from({ length: C.astuces.length }, (_, i) => astuceCommentateur(`2026-12-${String(10 + i).padStart(2, '0')}`))).size, C.astuces.length);
});

test('commentateur : la première discussion est datée une seule fois', () => {
  const e = rencontre();
  assert.equal(e.premier, J);
  assert.equal(noterDiscussion(e, DEMAIN).premier, J);
});

test('commentateur : l’avis n’est proposé qu’après la première discussion et le délai', () => {
  assert.equal(avisProposable(undefined, J), false);
  assert.equal(avisProposable(rencontre(), J), false, 'pas le jour de la première discussion');
  assert.equal(avisProposable(rencontre(), DEMAIN), C.delaiAvisJours <= 1);
  assert.equal(avisProposable(rencontre(), APRES), true);
});

test('commentateur : un avis sans note, vide ou trop court n’est pas envoyé', () => {
  const e = rencontre();
  assert.ok(refusAvis(e, APRES, 0, MESSAGE));
  assert.ok(refusAvis(e, APRES, 6, MESSAGE));
  assert.ok(refusAvis(e, APRES, 5, '   '));
  assert.ok(refusAvis(e, APRES, 5, 'ok'));
  assert.equal(deposerAvis(e, APRES, 5, '').depose, false);
  assert.equal(deposerAvis(e, APRES, 5, '').etat.avis, 'non');
  assert.equal(refusAvis(e, APRES, 4, MESSAGE), null);
});

test('commentateur : l’avis se dépose une seule fois et attend la validation', () => {
  const r = deposerAvis(rencontre(), APRES, 4, `  ${MESSAGE}  `);
  assert.equal(r.depose, true);
  assert.deepEqual({ avis: r.etat.avis, note: r.etat.note, message: r.etat.message }, { avis: 'attente', note: 4, message: MESSAGE });
  assert.equal(avisProposable(r.etat, APRES), false);
  assert.equal(deposerAvis(r.etat, APRES, 1, MESSAGE).depose, false);
  assert.equal(remettreCarteAvis(r.etat, () => 0).carte, null, 'pas de carte tant que l’avis n’est pas validé');
});

test('commentateur : tout avis validé donne une carte mystère Légendaire, une seule fois', () => {
  assert.equal(validerAvis(rencontre()).avis, 'non', 'rien à valider sans avis');
  for (const note of [1, 5]) {
    const v = validerAvis(deposerAvis(rencontre(), APRES, note, MESSAGE).etat);
    assert.equal(v.avis, 'valide');
    const r = remettreCarteAvis(v, () => 0.5);
    assert.ok(r.carte && cartesAvis().includes(r.carte));
    assert.equal(LUTTEURS.find((l) => l.id === r.carte)?.rarete, 'legendaire');
    assert.equal(r.etat.avis, 'recu');
    assert.equal(remettreCarteAvis(r.etat, () => 0.5).carte, null);
    assert.equal(validerAvis(r.etat).avis, 'recu');
  }
  assert.ok(remettreCarteAvis(validerAvis(depose()), () => 0.999999).carte);
});

test('commentateur : le partage est proposé une fois l’avis déposé, récompensé une fois par jour', () => {
  assert.equal(partagePropose(rencontre()), false);
  assert.equal(noterPartage(rencontre(), J).pieces, 0);
  const e = depose();
  assert.equal(partageRecompense(e, DEMAIN), true);
  const r = noterPartage(e, DEMAIN);
  assert.deepEqual({ pieces: r.pieces, booster: r.booster }, { pieces: C.partage.pieces, booster: true });
  assert.equal(C.partage.booster, 'rare');
  assert.equal(partagePropose(r.etat), true, 'on peut encore partager');
  assert.deepEqual(noterPartage(r.etat, DEMAIN), { etat: r.etat, pieces: 0, booster: false });
  assert.equal(noterPartage(r.etat, APRES).pieces, C.partage.pieces);
});

test('commentateur : la sauvegarde garde son état, et ne lit que des valeurs sûres', () => {
  const c = nouvelleCollection();
  c.commentateur = noterPartage(depose(), DEMAIN).etat;
  c.derniereVictoire = { lutteur: LUTTEURS[0].id, adversaire: 'Malik', moi: 6, lui: 2, tombe: false };
  const relu = depuisSauvegarde(JSON.parse(JSON.stringify(c)));
  assert.deepEqual(relu.commentateur, c.commentateur);
  assert.deepEqual(relu.derniereVictoire, c.derniereVictoire);
  assert.deepEqual(lireCommentateur({ premier: 'hier', avis: 'gagne', note: 9, message: 3, partage: null }), commentateurVide());
  assert.equal(lireCommentateur({ message: 'x'.repeat(C.messageMax + 50) }).message.length, C.messageMax);
  assert.equal(lireDerniereVictoire({ lutteur: '', adversaire: 'x' }), null);
});
