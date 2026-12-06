// Premier combat d'un nouveau joueur : la période guidée par Darius se gagne toujours en suivant ses conseils,
// quel que soit le lutteur de son équipe tiré au hasard.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACTIONS, BAT, REGLES, trouverLutteur, type IdAction } from '../src/moteur';
import { Partie, HUMAIN, ORDI } from '../src/page/partie';
import { equipeDarius, etapesPremierCombat, lutteurRenfort, sceneAvenir, sceneRenfort, sparringDarius } from '../src/page/premier-combat';

const P = REGLES.premierCombat;

test('premier combat : l\'équipe de Darius a des cartes Créateur, tirées par le hasard du jeu', () => {
  const eq = equipeDarius();
  assert.ok(eq.length >= 5, 'au moins 5 lutteurs dans l\'équipe');
  assert.ok(eq.every((id) => id.startsWith('classique-')));
  assert.equal(lutteurRenfort(0), eq[0]);
  assert.equal(lutteurRenfort(0.9999), eq[eq.length - 1]);
  assert.equal(P.familles.length, REGLES.tutoriel.toursCombat, 'tous les tours de la période sont guidés');
});

test('premier combat : chaque conseil bat l\'action de l\'adversaire et appartient au lutteur', () => {
  for (const id of equipeDarius()) {
    const moi = trouverLutteur(id);
    for (const e of etapesPremierCombat(id, sparringDarius())) {
      assert.ok(moi.actions.includes(e.conseil.action), `${id} : ${e.conseil.action} dans son jeu`);
      const fc = ACTIONS[e.conseil.action].famille;
      const fo = ACTIONS[e.ordi.action as IdAction].famille;
      assert.ok(BAT[fc].includes(fo), `${id} : ${fc} doit battre ${fo}`);
      assert.ok(e.texte.includes(ACTIONS[e.conseil.action].nom), 'le texte nomme l\'action à jouer');
    }
  }
});

test('premier combat : en suivant Darius, le joueur gagne la période avec chaque lutteur de l\'équipe', () => {
  const adv = sparringDarius();
  for (const id of equipeDarius()) {
    const etapes = etapesPremierCombat(id, adv);
    const p = new Partie(id, adv, P.graine, 'normal', trouverLutteur(id), etapes.map((e) => e.ordi));
    for (const e of etapes) {
      if (p.etat.termine || p.etat.periode > 1) break;
      const ordi = p.choixOrdi();
      assert.deepEqual(ordi, e.ordi);
      const r = p.resoudre(e.conseil, p.reactionOrdi(e.conseil, ordi), false);
      assert.notEqual(r, 'pileOuFace', `${id} : pas de pile ou face pendant la période guidée`);
    }
    const h = p.etat.joueurs[HUMAIN], o = p.etat.joueurs[ORDI];
    const gagne = p.etat.termine ? p.etat.vainqueur === HUMAIN : h.periodesGagnees > 0 || h.score > o.score;
    assert.ok(gagne, `${id} doit gagner (score ${h.score}-${o.score})`);
  }
});

test('premier combat : Darius nomme le lutteur prêté', () => {
  const id = equipeDarius()[0];
  assert.ok(sceneRenfort(id).some((l) => l.texte.includes(trouverLutteur(id).nom)));
});

test('premier combat : après la victoire, Darius reprend la carte prêtée et explique comment la gagner', () => {
  for (const id of equipeDarius()) {
    const texte = sceneAvenir(id).map((l) => l.texte).join(' ');
    assert.ok(texte.includes(trouverLutteur(id).nom), `${id} : nommé`);
    assert.match(texte, /Instagram/);
    assert.match(texte, /Challenges/);
  }
});

test('premier combat : les fonds des deux scènes existent', async () => {
  const { existsSync } = await import('node:fs');
  const { FOND_AVENIR, FOND_RENFORT } = await import('../src/page/premier-combat');
  for (const f of [FOND_RENFORT, FOND_AVENIR]) assert.ok(existsSync(`public/ui/fonds/${f}.webp`), `${f}.webp manquant`);
});
