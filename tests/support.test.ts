// Page Support avec JARVIS (02/12/2026) : questions fréquentes, problèmes connus, choix rapides, suivi.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import {
  CHOIX_RAPIDES, FAQ_SUPPORT, HUMEURS_JARVIS, POSES_JARVIS, PROBLEMES_CONNUS, chercherProblemes, etatPourJoueur, poseJarvis, repliqueChoix, simplifier, visageJarvis,
} from '../src/page/support';
import { THEMES_SIGNALEMENT, validerSignalement } from '../functions/src/signalements-regles';
import { lireMonSignalement } from '../src/page/mes-signalements';
import { fondDe } from '../src/page/fonds';

const publique = (chemin: string) => new URL(`../public/${chemin}`, import.meta.url);

test('support : chaque visage et chaque pose de JARVIS a son image', () => {
  for (const h of HUMEURS_JARVIS) assert.ok(existsSync(publique(visageJarvis(h))), h);
  for (const p of POSES_JARVIS) assert.ok(existsSync(publique(poseJarvis(p))), p);
});

test('support : questions et problèmes connus complets, identifiants uniques, thèmes connus', () => {
  const themes = THEMES_SIGNALEMENT.map((t) => t.id as string);
  assert.ok(FAQ_SUPPORT.length >= 6);
  assert.equal(new Set(FAQ_SUPPORT.map((q) => q.id)).size, FAQ_SUPPORT.length);
  assert.equal(new Set(PROBLEMES_CONNUS.map((p) => p.id)).size, PROBLEMES_CONNUS.length);
  for (const q of FAQ_SUPPORT) assert.ok(q.question.endsWith('?') && q.reponse.length > 20 && HUMEURS_JARVIS.includes(q.humeur), q.id);
  for (const p of PROBLEMES_CONNUS) {
    assert.ok(themes.includes(p.theme) && p.mots.length && p.solution.length > 20 && HUMEURS_JARVIS.includes(p.humeur), p.id);
    for (const m of p.mots) assert.equal(simplifier(m), m, `${p.id} : « ${m} » doit être écrit sans accents ni majuscules`);
  }
  for (const c of CHOIX_RAPIDES) assert.ok(themes.includes(c.theme) && c.theme !== 'idee', c.id);
});

test('support : les mots du joueur font reconnaître un problème connu (accents et majuscules ignorés)', () => {
  assert.equal(chercherProblemes('Le Calendrier de l\'Avent a disparu')[0].id, 'avent');
  assert.equal(chercherProblemes('Écran BLANC au démarrage')[0].id, 'ecran-blanc');
  assert.equal(chercherProblemes('j\'ai payé le pass mais rien reçu')[0].id, 'achat');
  assert.deepEqual(chercherProblemes('rien à voir du tout'), []);
  // Sans description : les problèmes du thème choisi ; le thème départage à mots égaux.
  assert.ok(chercherProblemes('', 'affichage').every((p) => p.theme === 'affichage'));
  assert.ok(chercherProblemes('', 'cartes', 1).length === 1);
  assert.ok(chercherProblemes('', 'textes').length === 0);
  assert.match(repliqueChoix(0), /pas encore/);
  assert.match(repliqueChoix(2), /ressemble/);
});

test('support : une idée comme un problème part sans capture (facultative depuis le 03/12/2026)', () => {
  const base = { sujets: ['combats'], texte: 'Un mode à deux sur le même téléphone', pseudo: 'Coach', age15: false, email: '', version: '0.69.3', ecranJeu: 'support', appareil: 'x', ecran: '390×844', combat: '', capture: '', capture2: '' };
  assert.ok(typeof validerSignalement({ ...base, theme: 'idee' }) !== 'string');
  assert.ok(typeof validerSignalement({ ...base, theme: 'autre' }) !== 'string');
});

test('mes signalements : statut lisible, lecture des champs, règle « chacun lit les siens »', () => {
  assert.equal(etatPourJoueur('nouveau').texte, 'Bien reçu');
  assert.equal(etatPourJoueur('en-cours').texte, 'JARVIS l\'étudie');
  assert.equal(etatPourJoueur('traite').texte, 'Traité');
  const s = lireMonSignalement('projects/p/databases/(default)/documents/signalements/abc', {
    statut: { stringValue: 'traite' }, theme: { stringValue: 'combat' }, texte: { stringValue: 'Bloqué' }, note: { stringValue: 'Corrigé en 0.69.3' }, envoye: { timestampValue: '2026-12-02T10:00:00Z' },
  });
  assert.deepEqual(s, { id: 'abc', theme: 'combat', texte: 'Bloqué', statut: 'traite', note: 'Corrigé en 0.69.3', envoye: Date.parse('2026-12-02T10:00:00Z') });
  assert.equal(lireMonSignalement('x/y', { statut: { stringValue: 'bizarre' } }), null);
  const r = readFileSync(new URL('../firebase/firestore.rules', import.meta.url), 'utf8');
  const bloc = r.slice(r.indexOf('match /signalements/{id}'), r.indexOf('match /signalements/{id}') + 600);
  assert.match(bloc, /allow read: if admin\(\) \|\| \(connecte\(\) && resource\.data\.uid == request\.auth\.uid\);/);
  assert.doesNotMatch(bloc, /allow (create|write|delete)/);
});

test('support : page #support sur le fond léger, lien depuis les Réglages (onglet Compte, 19/12/2026)', () => {
  assert.equal(fondDe('#support'), 'leger');
  const reglages = readFileSync(new URL('../src/page/ecrans/reglages.ts', import.meta.url), 'utf8');
  assert.match(reglages, /href="#support"/);
  const nav = readFileSync(new URL('../src/page/ecrans/navigation.ts', import.meta.url), 'utf8');
  assert.match(nav, /'#support'\) return ecranSupport\(\)/);
});
