// F4 (lot F, 22/12/2026) : l'abandon d'un combat classé aux cartes contre un joueur.
// L'enquête a trouvé trois défauts, alors que la règle (abandon −7, Corentin 01/12/2026 ; faille T3 0.69.5) existe déjà :
// - D1 : « Abandonner » ne coûtait jamais de points. Sur un abandon, le moteur n'a pas de vainqueur (le combat ne va pas au bout),
//   et la fin du combat ne comptait la défaite que s'il y avait un vainqueur.
// - D2 : la (re)connexion à la salle réécrivait la session sans la marque « combat classé commencé » (jeu) : le bouton
//   « Abandonner ce combat » de l'écran « Connexion… » (et de la recherche de salle, F5) ne comptait rien.
// - D3 : « Quitter la salle » ne comptait pas l'abandon d'un combat classé commencé (repris, adversaire parti), et la seule sortie
//   qui le comptait vivait dans l'ancien accueil, injoignable depuis le 17/12.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { Duel, type Presence, type Salle, type Vue } from '../src/page/enligne';
import { abandonEnQuittant, issueClasseCartes, sessionReprise } from '../src/page/engagement';

const amis = readFileSync(new URL('../src/page/ecrans/amis.ts', import.meta.url), 'utf8');
/** Le corps d'une fonction d'amis.ts (exportée ou non), de sa déclaration à la suivante. */
const corps = (nom: string) => {
  const m = new RegExp(`\\n(export )?(async )?function ${nom}\\(`).exec(amis);
  assert.ok(m, nom);
  const j = amis.slice(m.index + 10).search(/\n(export )?(async )?function /);
  return amis.slice(m.index, j < 0 ? undefined : m.index + 10 + j);
};

function salleMemoire() {
  const presences = new Map<string, Presence>();
  const ecouteurs = new Map<string, Set<() => void>>();
  const prevenir = (sauf: string) => {
    for (const [id, fs] of ecouteurs) if (id !== sauf) for (const f of fs) queueMicrotask(f);
  };
  return (id: string): Salle => {
    ecouteurs.set(id, new Set());
    return {
      publier(p) { presences.set(id, JSON.parse(JSON.stringify(p))); prevenir(id); },
      pairs: () => [...presences.entries()].filter(([k]) => k !== id).map(([peer, presence]) => ({ peer, presence: presence as unknown as Record<string, unknown> })),
      surChangement(fn) { ecouteurs.get(id)!.add(fn); return () => ecouteurs.get(id)!.delete(fn); },
      connecte: () => true,
      quitter() { presences.delete(id); prevenir(id); },
    };
  };
}
const attendre = (ms = 2) => new Promise((r) => setTimeout(r, ms));
async function attendreQue(cond: () => boolean, max = 20000) {
  const fin = Date.now() + max;
  while (!cond() && Date.now() < fin) await attendre(1);
}
/** Ce que la fin du combat (ecranFinLigne) donne à issueClasseCartes, vu du téléphone `humain`. */
const issueVue = (v: Vue, humain: 0 | 1) => issueClasseCartes({ abandon: v.abandon, vainqueurEstMoi: v.etat!.vainqueur === null ? null : v.etat!.vainqueur === humain, tourGlobal: v.etat!.tourGlobal });

describe('F4 : ce que compte la fin d’un combat classé aux cartes (règle sans affichage)', () => {
  it('D1 : celui qui abandonne, même au premier tour, perd par abandon', () => {
    assert.equal(issueClasseCartes({ abandon: 'moi', vainqueurEstMoi: null, tourGlobal: 1 }), 'abandon');
  });
  it('l’adversaire de celui qui abandonne ne gagne qu’après 5 tours vraiment joués (J5, Corentin, 22/12/2026)', () => {
    // Le moteur compte aussi le tour en cours : tourGlobal 6 = 5 tours joués (avant le 22/12, la victoire venait dès le tour 5).
    assert.equal(REGLES.classement.toursJouesVictoireAbandon, 5);
    assert.equal(issueClasseCartes({ abandon: 'ami', vainqueurEstMoi: null, tourGlobal: 5 }), null);
    assert.equal(issueClasseCartes({ abandon: 'ami', vainqueurEstMoi: null, tourGlobal: 6 }), 'victoire');
  });
  it('sans abandon : victoire, défaite, ou rien si le combat n’a pas de vainqueur', () => {
    assert.equal(issueClasseCartes({ abandon: null, vainqueurEstMoi: true, tourGlobal: 9 }), 'victoire');
    assert.equal(issueClasseCartes({ abandon: null, vainqueurEstMoi: false, tourGlobal: 9 }), 'defaite');
    assert.equal(issueClasseCartes({ abandon: null, vainqueurEstMoi: null, tourGlobal: 9 }), null);
  });
});

describe('F4 : deux vrais duels (salle en mémoire)', () => {
  it('abandon au début du combat : le moteur n’a pas de vainqueur (la cause de D1), l’abandon est quand même compté', async () => {
    const salle = salleMemoire();
    const a = new Duel(salle('a'), 'hote');
    const b = new Duel(salle('b'), 'invite');
    await attendre();
    a.choisirLutteur('usa', undefined);
    b.choisirLutteur('japon', undefined);
    await attendreQue(() => a.vue.phase === 'combat' && b.vue.phase === 'combat');
    b.abandonner();
    await attendreQue(() => a.vue.phase === 'fin' && b.vue.phase === 'fin');
    assert.equal(b.vue.abandon, 'moi');
    assert.equal(b.vue.etat!.vainqueur, null); // pourquoi l'ancienne garde (e.vainqueur !== null) ne comptait rien
    assert.equal(issueVue(b.vue, 1), 'abandon');
    assert.equal(issueVue(a.vue, 0), null); // tour 1 : pas de victoire pour l'adversaire
    a.fermer();
    b.fermer();
  });
  it('« Abandonner le combat » dans la salle, avant que l’adversaire ait choisi sa carte : compté aussi', async () => {
    const salle = salleMemoire();
    const a = new Duel(salle('a'), 'hote', null, () => {}, { mode: 'collection' });
    const b = new Duel(salle('b'), 'invite');
    await attendreQue(() => a.vue.amiPresent && b.vue.amiPresent);
    b.choisirLutteur('japon', undefined); // ce que fait le bouton : la carte par défaut, puis l'abandon
    b.abandonner();
    a.choisirLutteur('usa', undefined);
    await attendreQue(() => a.vue.phase === 'fin' && b.vue.phase === 'fin');
    assert.equal(issueVue(b.vue, 1), 'abandon');
    a.fermer();
    b.fermer();
  });
});

describe('F4 : la session reprise garde la marque « combat classé commencé » (D2)', () => {
  it('même salle : la marque reste, et quitter compte comme un abandon', () => {
    const avant = { code: 'abcd', role: 'hote', cl: true, jeu: true };
    const s = sessionReprise(avant, 'abcd', 'hote', true);
    assert.equal(s.jeu, true);
    assert.equal(abandonEnQuittant(s), true);
  });
  it('une autre salle, ou pas de session avant : pas de marque', () => {
    const avant = { code: 'abcd', role: 'hote', cl: true, jeu: true };
    assert.equal('jeu' in sessionReprise(avant, 'wxyz', 'invite', true), false);
    assert.equal('jeu' in sessionReprise(null, 'abcd', 'invite', true), false);
    assert.equal(abandonEnQuittant(sessionReprise(null, 'abcd', 'invite', true)), false);
  });
});

describe('F4 : la page utilise ces règles', () => {
  it('D2 : connecter et le changement de rôle réécrivent la session avec sessionReprise', () => {
    assert.match(corps('connecter'), /sessionReprise\(avant, code, role, S\.adversaireInconnu\)/);
    assert.doesNotMatch(amis, /JSON\.stringify\(\{ code, role, cl: S\.adversaireInconnu \}\)/);
    assert.match(corps('rafraichirLigne'), /sessionReprise\(sessionLigne\(\), S\.codeSalle, S\.duel\.role, S\.adversaireInconnu\)/);
  });
  it('D1 : la fin du combat compte avec issueClasseCartes (plus de garde sur le vainqueur pour la défaite)', () => {
    const c = corps('ecranFinLigne');
    assert.match(c, /issueClasseCartes\(/);
    assert.doesNotMatch(c, /!gagne && e\.vainqueur !== null/);
    assert.match(c, /combatEnLigneClassement\(false, false, issue === 'abandon'\)/);
  });
  it('D3 : « Quitter la salle » d’un combat classé commencé devient « Abandonner ce combat (−7) », compté', () => {
    const c = corps('ecranSalle');
    assert.match(c, /const abandonSortie = abandonEnQuittant\(sessionLigne\(\)\)/);
    assert.match(c, /Abandonner ce combat \(−\$\{pertesClassement\(false\)\.abandon\} points de classement\)/);
    assert.match(c, /\[data-sortir\][\s\S]{0,400}abandonSessionClassee\(\);[^\n]*\n\s*oublierSession\(\);/);
  });
  it('le chiffre des 5 tours vient de config.ts', () => {
    assert.doesNotMatch(amis, /tourGlobal >= 5/);
  });
});

describe('F4 : un même abandon ne compte jamais deux fois −7 (demande de ChatGPT, 22/12/2026)', () => {
  it('la fin du combat ne compte la perte qu’une fois par salle et par combat (clé perte-…)', () => {
    const c = corps('ecranFinLigne');
    assert.match(c, /const clePerte = `perte-\$\{cle\}`;/);
    assert.match(c, /!S\.collection\.recompensesEnLigne\.includes\(clePerte\)\) \{\s*S\.collection\.recompensesEnLigne = \[\.\.\.S\.collection\.recompensesEnLigne, clePerte\]/);
  });
  it('à la fin du combat, la marque « jeu » tombe : les sorties ne comptent plus rien ensuite (actualisation, reconnexion)', () => {
    assert.match(corps('rafraichirLigne'), /noterCombatSession\(v\.phase === 'combat'\)/);
    const finie = { code: 'abcd', role: 'invite', cl: true, jeu: false };
    assert.equal(abandonEnQuittant(sessionReprise(finie, 'abcd', 'invite', true)), false);
  });
  it('chaque sortie qui compte l’abandon oublie aussitôt la session : un second appui ne trouve plus rien à compter', () => {
    const appels = [...amis.matchAll(/abandonSessionClassee\(\);[^\n]*\n\s*(\S+)/g)].map((m) => m[1]);
    assert.ok(appels.length >= 3, `${appels.length} sorties`);
    for (const suite of appels) assert.equal(suite, 'oublierSession();');
  });
});

