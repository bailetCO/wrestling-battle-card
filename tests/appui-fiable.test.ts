// Lot F1 (22/12/2026) : la pause et les choix au sol répondent au second doigt, même pouce posé sur le joystick.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DELAI_CLIC_FANTOME_MS, surAppui } from '../src/page/appui-fiable';

const ev = (type: string, o: { pointerId?: number; pointerType?: string } = {}) => Object.assign(new Event(type), o);
const doigt = (type: string, id: number) => ev(type, { pointerId: id, pointerType: 'touch' });

function banc() {
  const bouton = new EventTarget();
  let t = 1000, n = 0;
  const debrancher = surAppui(bouton, () => { n++; }, () => t);
  return { bouton, avancer: (ms: number) => { t += ms; }, appuis: () => n, debrancher };
}

describe('Appui fiable : un bouton qui répond au second doigt', () => {
  it('le bug : pouce sur le joystick, Safari n’envoie pas de clic pour le second doigt ; le bouton répond quand même', () => {
    const b = banc();
    // Aucun « click » n'arrive : seulement le toucher du second doigt (id 2), le pouce (id 1) restant posé ailleurs.
    b.bouton.dispatchEvent(doigt('pointerdown', 2));
    b.bouton.dispatchEvent(doigt('pointerup', 2));
    assert.equal(b.appuis(), 1);
  });

  it('un seul appui même si Safari envoie aussi le clic juste après le toucher', () => {
    const b = banc();
    b.bouton.dispatchEvent(doigt('pointerdown', 1));
    b.bouton.dispatchEvent(doigt('pointerup', 1));
    b.avancer(40);
    b.bouton.dispatchEvent(ev('click'));
    assert.equal(b.appuis(), 1);
  });

  it('un doigt qui glisse sur le bouton depuis ailleurs ne déclenche rien', () => {
    const b = banc();
    b.bouton.dispatchEvent(doigt('pointerup', 3)); // posé ailleurs (le joystick, l'arène), levé sur le bouton
    assert.equal(b.appuis(), 0);
  });

  it('un toucher annulé par le système (geste de l’iPhone) ne déclenche rien', () => {
    const b = banc();
    b.bouton.dispatchEvent(doigt('pointerdown', 4));
    b.bouton.dispatchEvent(doigt('pointercancel', 4));
    b.bouton.dispatchEvent(doigt('pointerup', 4));
    assert.equal(b.appuis(), 0);
  });

  it('souris et clavier : le clic habituel marche toujours, y compris juste après un ancien toucher passé le délai', () => {
    const b = banc();
    b.bouton.dispatchEvent(ev('pointerdown', { pointerId: 1, pointerType: 'mouse' }));
    b.bouton.dispatchEvent(ev('pointerup', { pointerId: 1, pointerType: 'mouse' }));
    b.bouton.dispatchEvent(ev('click'));
    assert.equal(b.appuis(), 1, 'la souris passe par le clic, une seule fois');
    b.bouton.dispatchEvent(doigt('pointerdown', 2)); b.bouton.dispatchEvent(doigt('pointerup', 2));
    b.avancer(DELAI_CLIC_FANTOME_MS + 1);
    b.bouton.dispatchEvent(ev('click')); // touche Entrée bien plus tard
    assert.equal(b.appuis(), 3);
  });

  it('débrancher retire toutes les écoutes', () => {
    const b = banc();
    b.debrancher();
    b.bouton.dispatchEvent(doigt('pointerdown', 1)); b.bouton.dispatchEvent(doigt('pointerup', 1)); b.bouton.dispatchEvent(ev('click'));
    assert.equal(b.appuis(), 0);
  });
});

describe('Appui fiable : le Tapis Libre l’utilise pour les boutons touchés pendant le mouvement', () => {
  const jeu = readFileSync(new URL('../src/page/tapis-libre/jeu.ts', import.meta.url), 'utf8');
  it('la pause, les choix au sol et les boutons du tutoriel passent par surAppui', () => {
    assert.match(jeu, /surAppui\(id\('pause'\)/);
    assert.match(jeu, /#position button[\s\S]{0,120}surAppui\(/);
    assert.match(jeu, /surAppui\(id\('guide-passer'\)/);
    assert.match(jeu, /surAppui\(bEtape/);
    assert.doesNotMatch(jeu, /id\('pause'\)\.addEventListener\('click'/);
  });
});
