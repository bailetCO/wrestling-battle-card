// Ton club prend vie (src/moteur/club-vivant.ts ; chiffres : REGLES.clubVivant) : les lutteurs du joueur dans la Maison du club.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES, trouverLutteur } from '../src/moteur/config';
import { LIEUX } from '../src/monde/lieux';
import { bordDe, collisionner, decorDuLieu } from '../src/moteur/monde';
import { clubVivantACacher, lutteursAuClub, persosClubVivant, phraseAuClub, rangClubVivant } from '../src/moteur/club-vivant';
import { noterDiscussionCarnet } from '../src/moteur/carnet';

const C = REGLES.clubVivant;

test('Club vivant : l’équipe d’abord, puis l’effectif du Club, sans doublon, cinq lutteurs au plus', () => {
  assert.deepEqual(lutteursAuClub(['a', 'b'], ['b', 'c']), [{ carte: 'a', equipe: true }, { carte: 'b', equipe: true }, { carte: 'c', equipe: false }]);
  assert.equal(lutteursAuClub(['a', 'b', 'c', 'd', 'e'], ['f', 'g']).length, C.places);
  assert.ok(lutteursAuClub(['a', 'b', 'c', 'd', 'e'], ['f']).every((l) => l.equipe));
  assert.deepEqual(lutteursAuClub([], []), []);
  assert.ok(C.places <= 6); // fluidité sur téléphone : 5 ou 6 personnages au plus
});
test('Club vivant : les places vides ne sont pas montrées', () => {
  assert.deepEqual(clubVivantACacher(0), persosClubVivant());
  assert.deepEqual(clubVivantACacher(2), persosClubVivant().slice(2));
  assert.deepEqual(clubVivantACacher(99), []);
});
test('Club vivant : chaque place existe dans la Maison du club, libre et loin des autres personnages', () => {
  const l = LIEUX.club, places = persosClubVivant();
  assert.equal(places.length, C.places);
  places.forEach((id, i) => {
    assert.equal(rangClubVivant(id), i);
    const o = l.objets.find((x) => x.id === id);
    assert.ok(o, `${id} : place manquante dans la Maison du club`);
    // Le tapis est plat : on marche dessus ; les autres éléments sont des obstacles.
    const p = collisionner({ x: o!.x, z: o!.z }, l.objets.filter((x) => x.id !== id), bordDe(l), decorDuLieu(l));
    assert.ok(Math.hypot(p.x - o!.x, p.z - o!.z) < 0.01, `${id} : dans un obstacle ou hors de la salle`);
    for (const autre of l.objets.filter((x) => x.id !== id && x.dialogue && !x.objet)) assert.ok(Math.hypot(autre.x - o!.x, autre.z - o!.z) > 1.4, `${id} trop près de ${autre.id}`);
  });
  assert.equal(rangClubVivant('club-malik'), -1);
});
test('Club vivant : un lutteur à qui on n’a jamais parlé salue ; ensuite il dit une phrase de son style', () => {
  const l = trouverLutteur('afrique-4');
  assert.equal(phraseAuClub(l, undefined), C.textes.salut);
  const apres = phraseAuClub(l, noterDiscussionCarnet(undefined, l.id, 'club'));
  assert.notEqual(apres, C.textes.salut);
  // Un gardien de pont ne répète pas sa menace dans le club du joueur.
  assert.ok((REGLES.carnet.phrases[l.familleSpeciale] as readonly string[]).includes(apres));
  assert.equal(apres, phraseAuClub(l, noterDiscussionCarnet(undefined, l.id, 'club')));
});
