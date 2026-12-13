// Quatre familles (décision de Corentin, 10/12/2026) : chaque lutteur jouable a quatre actions de base de quatre
// familles différentes (attaque, défense, contre, feinte). Les deux actions pour tous (Tricotage, Fuite) ne comptent pas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTIONS, CARTES_BEACH, CARTES_CLASSIQUE, CARTES_GRAND_CHAMPION, CARTES_MARQUES, CARTES_NOEL, CARTES_SPECIALES, CHAMPIONS,
  COCOACH_RIVAL, LUTTEURS, LUTTEUR_TEST, NIVEAUX, REGLES, avecGrade, gradeMaxDe, trouverLutteur,
} from '../src/moteur/config';
import { defMalik } from '../src/moteur/malik';
import type { DefLutteur, IdAction } from '../src/moteur/types';

const FAMILLES = ['attaque', 'contre', 'defense', 'feinte'];
const familles = (actions: IdAction[]) => actions.map((a) => ACTIONS[a].famille).sort();
const TOUTES: DefLutteur[] = [...LUTTEURS, ...CHAMPIONS, ...CARTES_SPECIALES, COCOACH_RIVAL, LUTTEUR_TEST, ...CARTES_NOEL, ...CARTES_CLASSIQUE,
  ...CARTES_GRAND_CHAMPION, ...CARTES_MARQUES, ...CARTES_BEACH];

test('quatre familles : les 120 lutteurs ont une action de chaque famille', () => {
  assert.equal(LUTTEURS.length, 120);
  for (const l of LUTTEURS) assert.deepEqual(familles(l.actions), FAMILLES, `${l.nom} (${l.id}) : ${l.actions.join(', ')}`);
});

test('quatre familles : toutes les cartes jouables du jeu, à chacun de leurs niveaux', () => {
  assert.ok(TOUTES.length > 300, `${TOUTES.length} cartes`);
  for (const l of TOUTES) {
    assert.deepEqual(familles(l.actions), FAMILLES, `${l.nom} (${l.id}) : ${l.actions.join(', ')}`);
    // Les cartes qui changent d'actions en montant (série Classique) : à chaque niveau atteint par la fusion.
    for (let g = 1; g <= gradeMaxDe(l); g++) {
      const d = avecGrade(l, g);
      assert.deepEqual(familles(d.actions), FAMILLES, `${l.nom} (${l.id}) au niveau ${d.niveau} : ${d.actions.join(', ')}`);
    }
    for (const n of NIVEAUX) {
      const p = l.parNiveau?.[n];
      if (p) assert.deepEqual(familles(p.actions), FAMILLES, `${l.nom} (${l.id}) au niveau ${n}`);
    }
  }
});

test('quatre familles : l\'action sortie du deck reste sur la carte (elle se débloque par la fusion)', () => {
  const sorties: Record<string, IdAction> = {
    'Explosif, enchaîne les attaques aux jambes': 'attaque_base', 'Technicien, feintes et ceintures': 'attaque_base',
    'Explosif, feintes et bras roulés': 'bras_roule', 'Puissant et athlétique': 'bras_roule',
  };
  let n = 0;
  for (const l of LUTTEURS) {
    const a = sorties[l.style];
    if (!a) continue;
    n++;
    assert.ok(!l.actions.includes(a) && l.deblocages.includes(a), `${l.nom} : ${a} dans les actions à débloquer`);
    assert.equal(new Set([...l.actions, ...l.deblocages]).size, 8, `${l.nom} : 8 actions différentes`);
  }
  assert.equal(n, 34);
  // Les deux styles « Explosif » gardent la Simple jambe.
  for (const l of LUTTEURS) if (l.style.startsWith('Explosif')) assert.ok(l.actions.includes('simple_jambe'), l.nom);
});

test('quatre familles : dans le monde, Malik a toujours une attaque aux jambes, sans toucher à sa carte', () => {
  const jambes = REGLES.priseDeDos.attaques;
  const carte = trouverLutteur(REGLES.malik.carte);
  for (const p of REGLES.malik.paliers) {
    const d = defMalik(p.grade);
    assert.ok(d.actions.some((a) => jambes.includes(a)), `grade ${p.grade} : ${d.actions.join(', ')}`);
    assert.deepEqual(familles(d.actions), FAMILLES, `grade ${p.grade}`);
    assert.ok(d.actions.every((a) => d.actionsPossibles.includes(a)));
  }
  // Au premier niveau, sa German suplex devient la Double jambe, au coût habituel ; le reste de sa carte ne bouge pas.
  const avant = avecGrade(carte, 1), monde = defMalik(1);
  assert.deepEqual(avant.actions, ['german_suplex', 'defense', 'matraquage', 'contre']);
  assert.deepEqual(monde.actions, [REGLES.malik.attaqueJambes, 'defense', 'matraquage', 'contre']);
  assert.equal(monde.enduranceMax, avant.enduranceMax);
  assert.equal(monde.force, avant.force);
  assert.equal(monde.couts?.[REGLES.malik.attaqueJambes], undefined);
  // Sa carte de collection est intacte.
  assert.ok(!avecGrade(trouverLutteur(REGLES.malik.carte), 1).actions.includes(REGLES.malik.attaqueJambes));
});
