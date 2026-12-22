// WBC-08 (Corentin, 22/12/2026, choix a) : « Inviter » dans une salle entre amis (tapis et cartes) envoie un lien ?salle=CODE ;
// l'ami qui le touche entre directement dans la salle (après la création de son lutteur s'il n'a jamais joué).
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { codeDansAdresse, codeLienValide, inviterSalle, lienSalle, texteApresInvitation, texteInvitation } from '../src/page/lien-salle';

const lire = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const I = REGLES.primeTime.tapis.entreAmis.invitation;

describe('WBC-08 : le lien d’invitation', () => {
  it('un code de salle entre amis : 4 lettres (cartes) ou 5 (tapis)', () => {
    assert.ok(codeLienValide('abcd')); assert.ok(codeLienValide('abcde'));
    for (const faux of ['abc', 'abcdef', 'ab1d', 'ABCD', '']) assert.ok(!codeLienValide(faux), faux);
  });
  it('le lien : l’adresse du jeu et le code en majuscules', () => {
    assert.equal(lienSalle('abcde', 'https://exemple.fr/wrestling-battle-card/'), 'https://exemple.fr/wrestling-battle-card/?salle=ABCDE');
  });
  it('au lancement, le code est lu puis retiré de l’adresse (les autres paramètres et l’écran restent)', () => {
    assert.deepEqual(codeDansAdresse('https://exemple.fr/wbc/?salle=ABCDE#accueil'), { code: 'abcde', present: true, propre: '/wbc/#accueil' });
    assert.deepEqual(codeDansAdresse('https://exemple.fr/wbc/?parrain=12&salle=wxyz'), { code: 'wxyz', present: true, propre: '/wbc/?parrain=12' });
    assert.deepEqual(codeDansAdresse('https://exemple.fr/wbc/?salle=AB12'), { code: null, present: true, propre: '/wbc/' }); // retiré, sans effet
    assert.deepEqual(codeDansAdresse('https://exemple.fr/wbc/#menu'), { code: null, present: false, propre: '/wbc/#menu' });
  });
  it('le message envoyé dit le mode et le code', () => {
    assert.match(texteInvitation('abcde', 'tapis'), /sur le tapis.*ABCDE/);
    assert.match(texteInvitation('wxyz', 'cartes'), /aux cartes.*WXYZ/);
  });
  it('après « Inviter » : rien si le partage s’est fait ou a été fermé ; un mot si le lien est copié ou si rien ne marche', () => {
    assert.equal(texteApresInvitation('partage', 'abcd'), '');
    assert.equal(texteApresInvitation('annule', 'abcd'), '');
    assert.equal(texteApresInvitation('copie', 'abcd'), I.copie);
    assert.match(texteApresInvitation('echec', 'abcd'), /ABCD/);
  });
});

describe('WBC-08 : « Inviter »', () => {
  const avec = async (nav: object, f: () => Promise<void>) => {
    const avant = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
    const g = globalThis as unknown as Record<string, unknown>;
    g.requestAnimationFrame ??= () => 0; // le recalage de la barre du bas après le partage (recaler.ts)
    g.location ??= { origin: 'https://exemple.fr', pathname: '/wbc/' }; // l'adresse du jeu, pour le lien
    Object.defineProperty(globalThis, 'navigator', { value: nav, configurable: true });
    try { await f(); } finally { if (avant) Object.defineProperty(globalThis, 'navigator', avant); }
  };
  it('le menu de partage du téléphone reçoit le message et le lien', async () => {
    let recu: ShareData | null = null;
    await avec({ share: async (d: ShareData) => { recu = d; } }, async () => {
      assert.equal(await inviterSalle('abcde', 'tapis'), 'partage');
    });
    assert.match(String(recu!.url), /\?salle=ABCDE$/);
    assert.match(String(recu!.text), /ABCDE/);
  });
  it('menu de partage fermé : rien n’est copié', async () => {
    let copie = false;
    await avec({ share: async () => { throw Object.assign(new Error('fermé'), { name: 'AbortError' }); }, clipboard: { writeText: async () => { copie = true; } } }, async () => {
      assert.equal(await inviterSalle('abcd', 'cartes'), 'annule');
    });
    assert.equal(copie, false);
  });
  it('sans menu de partage : le message et le lien sont copiés ; sans copie possible : « echec »', async () => {
    let copie = '';
    await avec({ clipboard: { writeText: async (t: string) => { copie = t; } } }, async () => {
      assert.equal(await inviterSalle('abcd', 'cartes'), 'copie');
    });
    assert.match(copie, /aux cartes.*\?salle=ABCD$/);
    await avec({}, async () => { assert.equal(await inviterSalle('abcd', 'cartes'), 'echec'); });
  });
});

describe('WBC-08 : les écrans', () => {
  it('au lancement, un lien d’invitation ouvre « Combat entre amis »', () => {
    assert.match(lire('src/page/main.ts'), /if \(lireLienSalle\(\)\) history\.replaceState\(history\.state, '', '#amis'\);/);
  });
  it('un joueur pas encore prêt y est conduit en arrivant au menu', () => {
    assert.match(lire('src/page/ecrans/navigation.ts'), /if \(h === REGLES\.primeTime\.adresse && lienSalleEnAttente\(\)\) \{ location\.replace\('#amis'\); return; \}/);
  });
  it('« Combat entre amis » entre dans la salle du lien, une seule fois (5 lettres : le tapis ; 4 : les cartes)', () => {
    const s = lire('src/page/ecrans/amis.ts');
    assert.match(s, /const lien = prendreLienSalle\(\);\n\s+if \(lien && codeTapisValide\(lien\)\) return ouvrirSalleTapisLibre\(lien, 'invite'\);\n\s+if \(lien && codeValide\(lien\)\) \{ S\.adversaireInconnu = false; connecter\(lien, 'invite'\); \}/);
    assert.match(s, /prendreLienSalle\(\); \/\/ WBC-08 : une invitation reçue sur cette version ne peut pas servir ici/);
  });
  it('salle de cartes : « Inviter » seulement seul dans la salle, jamais au classé', () => {
    const s = lire('src/page/ecrans/amis.ts');
    assert.match(s, /inviter = !v\.amiPresent && !sessionLigne\(\)\?\.cl && !!S\.salleActive\?\.connecte\(\)/);
    assert.match(s, /void inviterSalle\(code, 'cartes'\)/);
  });
  it('salle du tapis : « Inviter » sous le code, pour celui qui a créé la salle, jamais au classé', () => {
    const s = lire('src/page/ecrans/tapis-libre-ligne.ts');
    assert.match(s, /\$\{hote && !classe \? `<button type="button" class="pt-titre pt-vif-bouton tll-inviter" data-tll="inviter">/);
    assert.match(s, /void inviterSalle\(code, 'tapis'\)/);
  });
});
