// Les équipements et leurs quêtes annexes (src/moteur/equipements.ts, REGLES.equipements ; Corentin, 14/12/2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { autresSkins, choisirSkin, equipementsVides, finirQuete, lireEquipements, possede, queteDisponible, quetesDisponibles, skinChoisi, skinDe } from '../src/moteur/equipements';
import { secondairesDisponibles } from '../src/moteur/missions';

const A = 'parachute-montagne', B = 'parachute-toit';

test('le catalogue : chaque quête donne un équipement et une allure qui existent ; les images sont dans le jeu', async () => {
  const { existsSync } = await import('node:fs');
  for (const q of REGLES.equipements.quetes) {
    assert.ok(REGLES.equipements.objets.some((o) => o.id === q.donne), q.id);
    assert.ok(skinDe(q.skin), q.skin);
  }
  for (const s of REGLES.equipements.objets.flatMap((o) => o.skins)) assert.ok(existsSync(`public/${s.image}`), s.image);
  assert.ok(skinDe('parachute-cocoach')?.exclusif, 'la toile de Cocoach est exclusive');
});

test('Yalouz propose le parachute de Cocoach seulement après « La trace dans la montagne »', () => {
  assert.equal(queteDisponible(undefined, 'montagne-yalouz', 5), null, 'mission 5 en cours');
  assert.equal(queteDisponible(undefined, 'montagne-yalouz', 6)?.id, A);
  assert.equal(queteDisponible(undefined, 'ny-darius-toit', 1)?.id, B, 'Darius, à New York');
  assert.equal(queteDisponible(undefined, 'quentin', 10), null);
});

test('la première quête faite donne le parachute, la seconde la toile de l’autre (dans les deux ordres)', () => {
  for (const [premiere, seconde] of [[A, B], [B, A]]) {
    const r1 = finirQuete(undefined, premiere);
    assert.equal(r1.nouveau, true); assert.ok(possede(r1.etat, 'parachute'));
    const q1 = REGLES.equipements.quetes.find((q) => q.id === premiere)!;
    assert.equal(skinChoisi(r1.etat, 'parachute')?.id, q1.skin, 'sa toile est mise d’office');
    const r2 = finirQuete(r1.etat, seconde);
    assert.equal(r2.nouveau, false, 'il l’avait déjà : seule la toile s’ajoute');
    assert.equal(r2.etat.skins.length, 2);
    assert.equal(skinChoisi(r2.etat, 'parachute')?.id, q1.skin, 'la toile en usage ne change pas toute seule');
    assert.deepEqual(finirQuete(r2.etat, seconde).etat, r2.etat, 'une quête faite ne donne rien deux fois');
    assert.equal(quetesDisponibles(r2.etat, 20).filter((q) => q.donne === 'parachute').length, 0, 'plus de quête de parachute');
  }
});

test('changer de toile : seulement une toile gagnée', () => {
  const e = finirQuete(finirQuete(undefined, A).etat, B).etat;
  assert.deepEqual(autresSkins(e, 'parachute').map((s) => s.id), ['parachute-wbc']);
  const f = choisirSkin(e, 'parachute-wbc')!;
  assert.equal(skinChoisi(f, 'parachute')?.id, 'parachute-wbc');
  const g = finirQuete(undefined, A).etat;
  assert.equal(choisirSkin(g, 'parachute-wbc'), g, 'pas gagnée : rien ne change');
});

test('la sauvegarde garde ce qu’elle ne connaît pas (une version plus récente)', () => {
  const e = lireEquipements({ possede: ['parachute', 'jetpack'], skins: ['parachute-cocoach', 'inconnu'], choisi: { parachute: 'parachute-cocoach', jetpack: 'jet-or' }, quetes: [A, 'autre'], garage: { place: 3 } })!;
  assert.deepEqual(e.possede, ['parachute']);
  assert.deepEqual(e.skins, ['parachute-cocoach']);
  assert.equal(e.choisi.parachute, 'parachute-cocoach');
  assert.equal(e.choisi.jetpack, 'jet-or', 'un équipement inconnu garde son choix');
  assert.deepEqual(e.garage, { place: 3 }, 'un champ inconnu est gardé');
  assert.equal(lireEquipements(null), undefined);
  assert.deepEqual(lireEquipements({}), { ...equipementsVides() });
});

test('les quêtes annexes d’équipement sont des quêtes secondaires', () => {
  const l = secondairesDisponibles({ victoires: 3, equipements: [{ id: A, perso: 'montagne-yalouz', titre: 'Le parachute de Cocoach', objectif: 'Va voir Yalouz.' }] } as never);
  const m = l.find((x) => x.id === `equipement:${A}`);
  assert.ok(m); assert.equal(m.type, 'secondaire'); assert.equal(m.perso, 'montagne-yalouz');
});
