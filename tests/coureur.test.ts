// Le personnage d'événement qui court d'île en île (src/moteur/coureur.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { trouverLutteur } from '../src/moteur';
import { coureurPresent, coureursACacher, debutCoureur, defiCoureur, estCoureur, finCoureur, ileCoureur, ilesCoureur, lireCoureur, persoCoureur, queteCoureurFinie, toutesIlesCoureur } from '../src/moteur/coureur';
import { LIEUX } from '../src/monde/lieux';
import { depuisSauvegarde, nouvelleCollection } from '../src/page/collection';

const R = REGLES.coureur, EV = 'essai-extreme';

test('coureur : hors événement, il n’est nulle part', () => {
  assert.equal(coureurPresent(undefined), null);
  assert.equal(defiCoureur(undefined), null);
  assert.deepEqual(coureursACacher(undefined).sort(), toutesIlesCoureur().map(persoCoureur).sort());
  assert.equal(debutCoureur('inconnu'), undefined);
  assert.equal(nouvelleCollection().coureur, undefined); // rien ne le lance dans le vrai jeu
});

test('coureur : l’événement commence sur la première île de sa course', () => {
  const e = debutCoureur(EV)!;
  assert.deepEqual(e, { evenement: EV, battus: 0 });
  assert.equal(ileCoureur(e), R.evenements[EV].iles[0]);
  assert.equal(coureurPresent(e), 'coureur-ile');
  assert.equal(coureursACacher(e).length, toutesIlesCoureur().length - 1);
  assert.ok(!coureursACacher(e).includes('coureur-ile'));
});

test('coureur : perdu, il reste sur l’île ; gagné, 30 pièces et il file sur l’île suivante, dans l’ordre', () => {
  let e = debutCoureur(EV)!;
  assert.deepEqual(finCoureur(e, false), { etat: e, pieces: 0, quete: false, suivante: null });
  const iles = [...ilesCoureur(e)];
  for (let i = 0; i < iles.length - 1; i++) {
    assert.equal(ileCoureur(e), iles[i]);
    const r = finCoureur(e, true);
    assert.deepEqual({ pieces: r.pieces, quete: r.quete, suivante: r.suivante }, { pieces: 30, quete: false, suivante: iles[i + 1] });
    e = r.etat!;
  }
  assert.equal(coureurPresent(e), persoCoureur(iles[iles.length - 1]));
});

test('coureur : battu sur toutes les îles, la quête cachée est gagnée et il disparaît', () => {
  let e = debutCoureur(EV)!;
  const n = ilesCoureur(e).length;
  for (let i = 0; i < n - 1; i++) e = finCoureur(e, true).etat!;
  const r = finCoureur(e, true);
  assert.deepEqual({ pieces: r.pieces, quete: r.quete, suivante: r.suivante }, { pieces: R.pieces + R.quete.pieces, quete: true, suivante: null });
  assert.ok(queteCoureurFinie(r.etat));
  assert.equal(coureurPresent(r.etat), null);
  assert.equal(defiCoureur(r.etat), null);
  // Fini : plus rien à gagner.
  assert.deepEqual(finCoureur(r.etat, true), { etat: r.etat, pieces: 0, quete: false, suivante: null });
});

test('coureur : chaque île de sa course a son personnage dans le monde, avec son défi, et sa carte existe', () => {
  for (const [id, ev] of Object.entries(R.evenements)) {
    assert.ok(trouverLutteur(ev.carte), `${id} : ${ev.carte}`);
    assert.ok(ev.iles.length >= 2);
    for (const ile of ev.iles) {
      const b = LIEUX[ile]?.objets.find((o) => o.id === persoCoureur(ile));
      assert.ok(b?.coureur, `${id} : pas de coureur sur ${ile}`);
      assert.ok(b!.choix?.some((c) => c.action === 'coureur'));
      assert.equal(LIEUX[ile].limite, null); // une île, pas une salle
    }
  }
  assert.ok(estCoureur('coureur-sable') && !estCoureur('rival-sable'));
  assert.deepEqual(defiCoureur(debutCoureur(EV)), { carte: R.evenements[EV].carte, niveau: R.evenements[EV].niveau, grade: R.evenements[EV].grade, pieces: R.pieces });
});

test('coureur : la sauvegarde le garde, et refuse un événement inconnu ou un nombre faux', () => {
  assert.deepEqual(lireCoureur({ evenement: EV, battus: 2 }), { evenement: EV, battus: 2 });
  assert.deepEqual(lireCoureur({ evenement: EV, battus: 99 }), { evenement: EV, battus: ilesCoureur(debutCoureur(EV)).length });
  assert.deepEqual(lireCoureur({ evenement: EV, battus: -3 }), { evenement: EV, battus: 0 });
  assert.equal(lireCoureur({ evenement: 'inconnu', battus: 1 }), undefined);
  assert.equal(lireCoureur(null), undefined);
  const c = nouvelleCollection();
  c.coureur = { evenement: EV, battus: 3 };
  assert.deepEqual(depuisSauvegarde(JSON.parse(JSON.stringify(c))).coureur, { evenement: EV, battus: 3 });
});
