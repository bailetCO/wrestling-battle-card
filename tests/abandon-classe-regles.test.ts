// F4 bis (Corentin, QCM J3 à J6 du 22/12/2026) : les règles d'abandon en classé aux cartes.
// - J3 : appli fermée (ou laissée en arrière-plan, choix (a)) en plein combat classé contre un joueur : « Reprendre » 10 min
//   (réglable), puis −7 au lancement suivant, au retour dans l'appli, ou en touchant « Reprendre » trop tard.
// - J4 : −7 pendant le choix des cartes (déjà fait par la branche de nuit) ; vérification : l'adversaire parti avant de choisir
//   laissait celui qui abandonne bloqué, sans −7.
// - J5 : celui qui reste gagne ses +25 et ses boosters après 5 tours VRAIMENT joués (avant : dès 4).
// - J6 : classé contre l'ordinateur : quitter (bouton) = −10 tout de suite ; appli fermée = −10 au lancement suivant.
import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import {
  delaiRepriseMs, issueClasseCartes, minutesPourReprendre, repriseExpiree, sessionReprise, texteAbandonCompte, texteReprise, toursJoues,
  victoireParAbandonCompte,
} from '../src/page/engagement';
import { effacerClasseOrdi, lireClasseOrdi, marquerClasseOrdi, prendreAnnoncesAbandon, retenirAnnonceAbandon } from '../src/page/abandon-memoire';
import { nouvelleCollection } from '../src/page/collection';
import { combatEnLigne } from '../src/page/classement';
import { changerSession } from '../src/page/firebase';

const lire = (f: string) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
/** Le corps d'une fonction (exportée ou non) d'un texte source, de sa déclaration à la suivante. */
const corps = (src: string, nom: string) => {
  const m = new RegExp(`\\n(export )?(async )?function ${nom}\\(`).exec(src);
  assert.ok(m, nom);
  const j = src.slice(m.index + 10).search(/\n(export )?(async )?function |\n\/\/ ----------/);
  return src.slice(m.index, j < 0 ? undefined : m.index + 10 + j);
};
const MIN = 60_000;
const T0 = 1_766_400_000_000;
const classe = (vu?: number) => ({ code: 'abcd', role: 'hote' as const, cl: true, jeu: true, ...(vu === undefined ? {} : { vu }) });

describe('J5 : la victoire par abandon de l’adversaire, après 5 tours vraiment joués', () => {
  it('le moteur compte aussi le tour en cours : tours joués = tourGlobal − 1', () => {
    assert.equal(toursJoues(1), 0);
    assert.equal(toursJoues(6), 5);
    assert.equal(toursJoues(0), 0);
  });
  it('5 tours joués (réglé dans config.ts) : victoire ; 4 : rien (c’était une victoire avant le 22/12)', () => {
    assert.equal(REGLES.classement.toursJouesVictoireAbandon, 5);
    assert.equal(victoireParAbandonCompte(5), false);
    assert.equal(victoireParAbandonCompte(6), true);
    assert.equal(issueClasseCartes({ abandon: 'ami', vainqueurEstMoi: null, tourGlobal: 5 }), null);
    assert.equal(issueClasseCartes({ abandon: 'ami', vainqueurEstMoi: null, tourGlobal: 6 }), 'victoire');
  });
  it('la liste d’amis suit la même règle, et l’ancien réglage n’existe plus', () => {
    const amis = lire('page/ecrans/amis.ts');
    assert.match(amis, /\(!v\.abandon \|\| victoireParAbandonCompte\(e\.tourGlobal\)\)/);
    for (const f of ['page/ecrans/amis.ts', 'page/engagement.ts', 'moteur/config.ts']) assert.doesNotMatch(lire(f), /toursVictoireAbandon/, f);
  });
});

describe('J3 : « Reprendre » pendant 10 minutes, puis l’abandon (règles sans affichage)', () => {
  it('le délai vient de config.ts (10 min)', () => {
    assert.equal(REGLES.classement.repriseClasseMin, 10);
    assert.equal(delaiRepriseMs(), 10 * MIN);
  });
  it('parti depuis moins de 10 min : on peut reprendre ; plus de 10 min : abandon', () => {
    assert.equal(repriseExpiree(classe(T0), T0 + 9 * MIN), false);
    assert.equal(repriseExpiree(classe(T0), T0 + 10 * MIN), false);
    assert.equal(repriseExpiree(classe(T0), T0 + 10 * MIN + 1), true);
  });
  it('jamais d’abandon sans combat classé commencé, ni pour une session sans heure (version d’avant : datée au lancement)', () => {
    assert.equal(repriseExpiree(null, T0), false);
    assert.equal(repriseExpiree({ ...classe(T0), jeu: false }, T0 + 60 * MIN), false); // salle d'attente ou combat fini
    assert.equal(repriseExpiree({ ...classe(T0), cl: false }, T0 + 60 * MIN), false); // combat entre amis
    assert.equal(repriseExpiree(classe(), T0 + 60 * MIN), false);
  });
  it('le menu montre le temps qui reste (arrondi au-dessus, au moins 1 min)', () => {
    assert.equal(minutesPourReprendre(classe(T0), T0), 10);
    assert.equal(minutesPourReprendre(classe(T0), T0 + 9.5 * MIN), 1);
    assert.equal(minutesPourReprendre(classe(T0), T0 + 4 * MIN + 1), 6);
    assert.equal(minutesPourReprendre(classe(), T0), null);
    assert.equal(texteReprise(classe(T0), T0 + 3 * MIN), 'Combat classé en cours (encore 7 min pour le reprendre)');
    assert.equal(texteReprise({ code: 'wxyz', cl: false }, T0), 'Combat entre amis en cours (salle WXYZ)');
  });
  it('la session reprise (même salle) garde l’heure du dernier passage ; une autre salle repart de zéro', () => {
    assert.equal(sessionReprise(classe(T0), 'abcd', 'hote', true).vu, T0);
    assert.equal('vu' in sessionReprise(classe(T0), 'wxyz', 'hote', true), false);
  });
  it('le message dit combien et pourquoi', () => {
    const j = texteAbandonCompte(false, false);
    assert.match(j.titre, /−7 points/);
    assert.match(j.sousTitre, /plus de 10 minutes/);
    const o = texteAbandonCompte(true, true);
    assert.match(o.titre, /−10 points/);
    assert.match(o.sousTitre, /contre l'ordinateur/);
    assert.match(o.sousTitre, /fermé l'appli/);
    assert.match(texteAbandonCompte(true, false).sousTitre, /plus de 10 minutes/);
  });
});

describe('J3 : la page utilise ces règles', () => {
  const amis = lire('page/ecrans/amis.ts');
  const ab = lire('page/ecrans/abandon-classe.ts');
  const main = lire('page/main.ts');
  it('au lancement, les abandons sont comptés AVANT le premier écran (le menu ne propose pas « Reprendre » trop tard)', () => {
    assert.ok(main.indexOf('verifierAbandonsClasses();') >= 0);
    assert.ok(main.indexOf('verifierAbandonsClasses();') < main.indexOf('\nroute();'));
    assert.match(main, /setTimeout\(\(\) => montrerAbandonEnAttente\(\), \d+\)/);
  });
  it('le retour dans l’appli est surveillé AVANT « Rafraîchir » (qui annulerait le combat sans rien compter)', () => {
    assert.ok(main.indexOf('surveillerAbsenceClasse();') >= 0);
    assert.ok(main.indexOf('surveillerAbsenceClasse();') < main.indexOf('surveillerRafraichir(etatJeu);'));
  });
  it('l’heure du dernier passage n’est notée qu’appli ouverte (en arrière-plan, la reprise partirait trop tard)', () => {
    assert.match(corps(amis, 'rafraichirLigne'), /document\.visibilityState === 'visible'[^\n]*noterVuSession\(/);
    assert.match(corps(ab, 'surveillerAbsenceClasse'), /document\.visibilityState === 'visible'\) noterVuSession\(\)/);
    assert.match(corps(amis, 'noterCombatSession'), /enJeu \? \{ vu: Date\.now\(\) \}/);
  });
  it('« Reprendre » (menu principal et ancien accueil) passe par la règle du délai', () => {
    assert.match(corps(ab, 'reprendreSession'), /repriseExpiree\(x, Date\.now\(\)\)[\s\S]*connecter\(x\.code, x\.role\)/);
    assert.match(lire('page/ecrans/menu-principal.ts'), /faire: \(\) => reprendreSession\(\)/);
    assert.match(lire('page/ecrans/accueil.ts'), /\[data-reprendre\]'\)\?\.addEventListener\('click', \(\) => reprendreSession\(ecranMenu\)\)/);
    assert.doesNotMatch(lire('page/ecrans/menu-principal.ts'), /connecter\(session\.code/);
  });
  it('au retour dans l’appli trop tard : abandon compté, salle quittée, menu', () => {
    const r = corps(ab, 'auRetour');
    assert.match(r, /repriseExpiree\(sessionLigne\(\), maintenant\)/);
    assert.match(r, /abandonSessionExpiree\(\);\s*\n\s*if \(enSalle\) \{ arreterChrono\(\); quitterLigne\(\); ouvrirMenuPrincipal\(\); return; \}/);
  });
  it('relecture : hors de la salle, le retour regarde AUSSI le classé contre l’ordinateur en cours (pas de return avant)', () => {
    const r = corps(ab, 'auRetour');
    const j3 = r.slice(r.indexOf('repriseExpiree'), r.indexOf('combatOrdiEnCours()'));
    assert.doesNotMatch(j3.replace('ouvrirMenuPrincipal(); return; }', ''), /return;/);
    assert.match(r, /fermerQuitterCombat\(\);/); // la fenêtre « Quitter le combat ? » restée ouverte est fermée (bouton retour remis en état)
  });
  it('lancer un autre combat compte l’abandon de l’ancien combat classé commencé (sinon il était effacé sans rien compter)', () => {
    assert.match(corps(amis, 'connecter'), /if \(avant && avant\.code !== code && abandonEnQuittant\(avant\)\) \{\s*\n\s*abandonSessionClassee\(\);\s*\n\s*oublierSession\(\);/);
  });
});

describe('J4 : abandon pendant le choix des cartes, adversaire parti', () => {
  const amis = lire('page/ecrans/amis.ts');
  it('après le temps du choix et une marge (config.ts), l’abandon est compté sur place', () => {
    assert.equal(REGLES.classement.margeAbandonChoixS, 10);
    const s = corps(amis, 'ecranSalle');
    assert.match(s, /const attente = \{ salle: S\.codeSalle, duel: S\.duel \};\s*\n\s*abandonChoix = attente;/);
    assert.match(s, /setTimeout\(\(\) => abandonChoixSansAdversaire\(attente\), \(R_\.chrono\.choixCarte \+ R_\.classement\.margeAbandonChoixS\) \* 1000\)/);
  });
  it('l’attente est liée à CETTE manche : effacée dès sa fin (la fin compte l’abandon), jamais comptée deux fois', () => {
    assert.match(corps(amis, 'rafraichirLigne'), /if \(abandonChoix && abandonChoix\.duel === S\.duel && \(v\.phase === 'fin' \|\| v\.phase === 'combat'\)\) abandonChoix = null;/);
    const c = corps(amis, 'abandonChoixSansAdversaire');
    assert.match(c, /if \(abandonChoix !== attente\) return;/); // une revanche ou une autre salle : rien
    const k = corps(amis, 'compterAbandonChoix');
    assert.match(k, /const cle = `perte-\$\{salle\}-choix`;\s*\n\s*if \(S\.collection\.recompensesEnLigne\.includes\(cle\)\) return;/);
    assert.match(k, /combatEnLigneClassement\(false, false, true\)/);
    assert.match(c, /desengager\(\);\s*\n\s*oublierSession\(\);\s*\n\s*quitterLigne\(\);\s*\n\s*ouvrirMenuPrincipal\(\);/);
  });
  it('relecture : sortir de la salle avant les 40 s compte aussi l’abandon en attente', () => {
    assert.match(corps(amis, 'quitterLigne'), /if \(abandonChoix && abandonChoix\.duel === S\.duel\) \{ const a = abandonChoix; abandonChoix = null; compterAbandonChoix\(a\.salle\); \}/);
  });
});

describe('J6 : classé contre l’ordinateur', () => {
  let m: Map<string, string>;
  beforeEach(() => {
    m = new Map();
    (globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => m.set(k, v), removeItem: (k: string) => m.delete(k) };
  });
  afterEach(() => { delete (globalThis as { localStorage?: unknown }).localStorage; });

  it('la marque du combat en cours : posée, lue, effacée', () => {
    assert.equal(lireClasseOrdi(), null);
    marquerClasseOrdi('ordi-123');
    assert.deepEqual(lireClasseOrdi(), { cle: 'ordi-123' });
    effacerClasseOrdi();
    assert.equal(lireClasseOrdi(), null);
  });
  it('les messages attendent d’être montrés, une seule fois, sans s’écraser (deux abandons au même lancement)', () => {
    retenirAnnonceAbandon({ titre: 'a', sousTitre: 'b' });
    retenirAnnonceAbandon({ titre: 'c', sousTitre: 'd' });
    assert.deepEqual(prendreAnnoncesAbandon(), [{ titre: 'a', sousTitre: 'b' }, { titre: 'c', sousTitre: 'd' }]);
    assert.deepEqual(prendreAnnoncesAbandon(), []);
    m.set('wbc-abandon-annonce', '{"titre":"ancien format"}'); // rien de lisible : rien à montrer, pas d'erreur
    assert.deepEqual(prendreAnnoncesAbandon(), []);
  });
  it('la page pose la marque au début du combat et l’efface à la fin normale, à l’abandon et quand « Rafraîchir » annule', () => {
    const combat = lire('page/ecrans/combat.ts');
    assert.match(corps(combat, 'lancerOrdiEnLigne'), /S\.ordiEnLigne = true;[\s\S]*marquerClasseOrdi\(/);
    assert.match(lire('page/ecrans/fin.ts'), /effacerClasseOrdi\(\);[^\n]*\n\s*combatEnLigneClassement\(gagne, true\);/);
    assert.match(corps(lire('page/ecrans/abandon-classe.ts'), 'abandonClasseOrdi'), /combatEnLigneClassement\(false, true, true\);[\s\S]*effacerClasseOrdi\(\);/);
    assert.match(lire('page/rafraichir.ts'), /if \(etatJeu\(\) === 'combat'\) \{ ecrire\(CLE_ANNULEE, '1'\); effacerClasseOrdi\(\); \}/);
  });
  it('quitter par le bouton (Abandonner, choix de la carte, bouton retour) coûte −10 tout de suite, annoncé', () => {
    assert.match(lire('page/ecrans/combat.ts'), /else if \(S\.ordiEnLigne\) \{[\s\S]{0,200}abandonClasseOrdi\(\);/);
    assert.match(lire('page/ecrans/carriere.ts'), /if \(ordiLigne\) \{\s*\n\s*abandonClasseOrdi\(\);/);
    const q = lire('page/ecrans/quitter-combat.ts');
    assert.match(q, /un abandon \(−\$\{REGLES\.classement\.ordiSiPersonne\.abandon\} points de classement\)/);
    assert.match(q, /const classeOrdi = !tournoi && combatOrdiEnCours\(\);/);
    assert.match(q, /if \(classeOrdi && combatOrdiEnCours\(\)\) abandonClasseOrdi\(\);/); // relecture : pas après une fin normale
  });
  it('appli fermée : au lancement suivant, la marque est effacée AVANT de compter (jamais deux fois)', () => {
    const v = corps(lire('page/ecrans/abandon-classe.ts'), 'verifierAbandonsClasses');
    assert.ok(v.indexOf('effacerClasseOrdi();') >= 0 && v.indexOf('effacerClasseOrdi();') < v.indexOf('combatEnLigneClassement(false, true, true);'));
    assert.match(v, /retenirAnnonceAbandon\(texteAbandonCompte\(true, true\)\)/);
  });
});

describe('Relecture : un abandon compté n’est jamais ignoré par l’anti-triche des 60 s', () => {
  beforeEach(() => changerSession(null));
  it('deux abandons dans la même minute (classé contre l’ordinateur et contre un joueur au même lancement) : les deux comptent', () => {
    const c = nouvelleCollection();
    const t0 = Date.UTC(2026, 11, 22, 12);
    combatEnLigne(c, true, t0); // +25
    combatEnLigne(c, false, t0 + 1000, { victoire: 12, defaite: 10 }, true); // abandon contre l'ordinateur, 1 s après
    combatEnLigne(c, false, t0 + 2000, { victoire: 25, defaite: 7 }, true); // abandon contre un joueur
    assert.equal(c.classement.progression, 25 - 10 - 7);
  });
  it('les victoires gardent l’anti-triche, et une défaite ordinaire aussi', () => {
    const c = nouvelleCollection();
    const t0 = Date.UTC(2026, 11, 22, 12);
    combatEnLigne(c, true, t0);
    assert.equal(combatEnLigne(c, true, t0 + 1000).gain, 0);
    assert.equal(combatEnLigne(c, false, t0 + 2000).gain, 0);
  });
  it('la page passe l’abandon au classement', () => {
    assert.match(lire('page/ecrans/fin.ts'), /defaite: abandon \? perte\.abandon : perte\.defaite \}, abandon\);/);
  });
});
