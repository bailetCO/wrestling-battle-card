// Le Rival du monde ouvert (src/moteur/rival.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { creerHasard } from '../src/moteur/hasard';
import { lireObjet } from '../src/moteur/objets';
import { gardiensDuPont } from '../src/moteur/ponts';
import { trouverLutteur } from '../src/moteur';
import { defiRival, estRival, finRival, lireRival, majRival, nouveautes, persosRival, rivalACacher, rivalPresent, rivalVide, texteRival } from '../src/moteur/rival';
import { LIEUX } from '../src/monde/lieux';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';

const R = REGLES.rivalMonde;
const ouvert = (...ponts: string[]) => Object.fromEntries(ponts.map((p) => [p, gardiensDuPont(p).length]));

test('rival : au départ, aucune nouveauté, il n’est nulle part', () => {
  assert.deepEqual(nouveautes({}, []), []);
  const e = majRival(undefined, nouveautes({}, []));
  assert.equal(rivalPresent(e), null);
  assert.deepEqual(rivalACacher(e).sort(), persosRival().sort());
});

test('rival : une île se débloque quand tous les gardiens de son pont sont battus, et il attend sur cette île', () => {
  assert.deepEqual(nouveautes({ 'pont-sable': 2 }, []), []); // il reste un gardien
  assert.deepEqual(nouveautes(ouvert('pont-montagne'), []), ['ile-montagne']);
  const e = majRival(undefined, nouveautes(ouvert('pont-montagne'), []));
  assert.equal(rivalPresent(e), 'rival-montagne');
  assert.ok(!rivalACacher(e).includes('rival-montagne'));
  assert.equal(rivalACacher(e).length, persosRival().length - 1);
  assert.equal(texteRival(e), R.iles[0].texte);
});

test('rival : perdu, il reste ; gagné, il s’en va avec 40 pièces et un objet de niveau I', () => {
  const e = majRival(undefined, ['ile-montagne']);
  const perdu = finRival(e, false, creerHasard(1));
  assert.deepEqual(perdu, { etat: e, pieces: 0, objet: null });
  assert.equal(rivalPresent(perdu.etat), 'rival-montagne');
  const gagne = finRival(e, true, creerHasard(1));
  assert.equal(gagne.pieces, 40);
  assert.equal(lireObjet(gagne.objet!)?.niveau, 1);
  assert.equal(rivalPresent(gagne.etat), null);
  assert.equal(gagne.etat.victoires, 1);
  // Déjà parti : un second « gagné » ne redonne rien.
  assert.deepEqual(finRival(gagne.etat, true, creerHasard(1)), { etat: gagne.etat, pieces: 0, objet: null });
});

test('rival : sans nouveauté, rien ne change (battu, il ne revient pas ; pas battu, il ne bouge pas)', () => {
  const e = majRival(undefined, ['ile-montagne']);
  assert.equal(majRival(e, ['ile-montagne']), e);
  const battu = finRival(e, true, creerHasard(2)).etat;
  assert.equal(rivalPresent(majRival(battu, ['ile-montagne'])), null);
});

test('rival : à la nouveauté suivante il se déplace devant elle, battu ou non', () => {
  const e = majRival(undefined, ['ile-montagne']);
  // Pas battu : il quitte l'Île Montagne pour l'Île Compétition.
  assert.equal(rivalPresent(majRival(e, ['ile-montagne', 'ile-competition'])), 'rival-competition');
  // Battu : il revient défier devant la nouveauté.
  const battu = finRival(e, true, creerHasard(2)).etat;
  const suite = majRival(battu, ['ile-montagne', 'ile-competition']);
  assert.equal(rivalPresent(suite), 'rival-competition');
  assert.equal(suite.victoires, 1);
});

test('rival : un événement qui démarre l’amène près du bateau ; plusieurs nouveautés d’un coup, il va à la dernière', () => {
  assert.deepEqual(nouveautes(ouvert('pont-montagne'), ['noel']), ['ile-montagne', 'evenement-noel']);
  const e = majRival(undefined, ['ile-montagne', 'evenement-noel']);
  assert.equal(rivalPresent(e), 'rival-evenement');
  assert.equal(texteRival(e), R.evenement.texte);
  assert.deepEqual(e.vues, ['ile-montagne', 'evenement-noel']);
  // L'événement fini puis un autre : c'est une nouveauté.
  assert.equal(rivalPresent(majRival(finRival(e, true, creerHasard(3)).etat, ['ile-montagne', 'evenement-nemea'])), 'rival-evenement');
});

test('rival : de plus en plus fort à chaque victoire du joueur, puis le dernier palier', () => {
  for (let v = 0; v < R.paliers.length + 3; v++) {
    const d = defiRival({ ...rivalVide(), victoires: v }), p = R.paliers[Math.min(v, R.paliers.length - 1)];
    assert.deepEqual(d, { carte: p.carte, niveau: p.niveau, grade: p.grade, pieces: R.pieces, objetNiveau: R.objetNiveau });
    assert.ok(trouverLutteur(d.carte), d.carte);
  }
  assert.equal(R.paliers[0].niveau, 'facile');
  assert.equal(R.paliers[R.paliers.length - 1].niveau, 'fort');
});

test('rival : chaque emplacement existe dans le monde, sur la bonne île, avec son défi', () => {
  for (const i of R.iles) {
    assert.ok(gardiensDuPont(i.pont).length > 0, i.pont);
    const lieu = LIEUX[i.id.replace('ile-', '')];
    const b = lieu?.objets.find((o) => o.id === i.perso);
    assert.ok(b, i.perso);
    assert.ok(b!.choix?.some((c) => c.action === 'rivalMonde'));
    assert.ok(i.texte.length > 20);
  }
  assert.ok(LIEUX.ile.objets.some((o) => o.id === R.evenement.perso));
  assert.ok(estRival('rival-sable') && !estRival('fantome-tengiz'));
});

test('rival : la sauvegarde le garde, et refuse les valeurs fausses', () => {
  const e = finRival(majRival(undefined, ['ile-montagne', 'ile-competition']), true, creerHasard(4)).etat;
  assert.deepEqual(lireRival(JSON.parse(JSON.stringify(e))), e);
  assert.deepEqual(lireRival(null), rivalVide());
  assert.deepEqual(lireRival({ vues: ['a', 3, 'a'], ou: 'inconnue', battu: true, victoires: -4 }), { vues: ['a'], ou: null, battu: false, victoires: 0 });
  const c = nouvelleCollection();
  c.rivalMonde = e;
  assert.deepEqual(depuisSauvegarde(JSON.parse(JSON.stringify(c))).rivalMonde, e);
});
