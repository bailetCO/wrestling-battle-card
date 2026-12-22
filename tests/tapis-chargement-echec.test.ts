// WBC-05 (Corentin, 22/12/2026) : l'écran « Le tapis se déroule… » n'est jamais sans sortie. « Retour » au bout de 10 s ; si la
// 3D ne démarre pas, un message clair avec « Réessayer » et « Retour » ; à deux, partir avant le coup d'envoi ne compte rien.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { GABARIT_TAPIS } from '../src/page/tapis-libre/gabarit';
import { garderChargement } from '../src/page/tapis-libre/garde-chargement';
import { resultatLigne, bilanTapisDeux, type VueFinLigne } from '../src/moteur/tapis-deux-compte';
import { issueClasseTapis } from '../src/moteur/classe-tapis';

const lire = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const C = REGLES.combat3d.tapisLibre.chargement;

/** Un faux écran de chargement : juste ce que la garde touche. */
class Element {
  hidden = false; textContent = ''; private ecoutes: (() => void)[] = [];
  addEventListener(_type: string, f: () => void) { this.ecoutes.push(f); }
  click() { for (const f of this.ecoutes) f(); }
}
function ecran(etape = 'charge') {
  const el: Record<string, Element> = {};
  for (const n of ['charge-texte', 'charge-titre', 'charge-echec', 'charge-boutons', 'charge-reessayer', 'charge-retour']) el[n] = new Element();
  el['charge-titre'].hidden = el['charge-echec'].hidden = el['charge-boutons'].hidden = el['charge-reessayer'].hidden = true;
  const page = { dataset: { etape } as Record<string, string>, querySelector: (s: string) => el[s.slice(1)] ?? null };
  return { page: page as unknown as HTMLElement, el, dataset: page.dataset };
}
const attendre = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe('WBC-05 : le réglage et l’écran', () => {
  it('« Retour » au bout de 10 s, et les deux messages d’échec', () => {
    assert.equal(C.sortieS, 10);
    assert.equal(C.echec.titre, 'Le tapis ne s’ouvre pas');
    assert.match(C.echec.texte, /n’arrive pas à afficher la 3D/);
    assert.match(C.echec.texteReseau, /connexion/);
  });
  it('l’écran de chargement porte le texte, le message caché et les deux boutons du tapis', () => {
    assert.match(GABARIT_TAPIS, /id="charge-texte"><span>Le tapis se déroule…<\/span>/);
    assert.match(GABARIT_TAPIS, /<h2 id="charge-titre" hidden>/);
    assert.match(GABARIT_TAPIS, /class="tl-gemme" id="charge-reessayer" hidden>Réessayer</);
    assert.match(GABARIT_TAPIS, /class="tl-secondaire" id="charge-retour">Retour</);
    assert.match(GABARIT_TAPIS, /id="charge-boutons" hidden/);
  });
  it('les éléments cachés le restent malgré leur mise en page (sinon les boutons seraient toujours là)', () => {
    assert.match(lire('src/page/tapis-libre/tapis-libre.css'), /\.tl-charge \[hidden\] \{ display: none; \}/);
  });
});

describe('WBC-05 : la garde du chargement', () => {
  it('encore en chargement au bout du délai : « Retour » apparaît, pas « Réessayer » ; le texte reste', async () => {
    const { page, el } = ecran();
    const g = garderChargement(page, { retour: () => {}, reessayer: () => {} }, 15);
    assert.equal(el['charge-boutons'].hidden, true);
    await attendre(40);
    assert.equal(el['charge-boutons'].hidden, false);
    assert.equal(el['charge-reessayer'].hidden, true);
    assert.equal(el['charge-texte'].hidden, false);
    g.arreter();
  });
  it('le tapis s’est ouvert avant le délai : rien n’apparaît', async () => {
    const { page, el, dataset } = ecran();
    garderChargement(page, { retour: () => {}, reessayer: () => {} }, 15);
    dataset.etape = 'accueil';
    await attendre(40);
    assert.equal(el['charge-boutons'].hidden, true);
  });
  it('la 3D ne démarre pas : le titre, la phrase, « Réessayer » et « Retour », le texte de chargement caché', () => {
    const { page, el, dataset } = ecran();
    const g = garderChargement(page, { retour: () => {}, reessayer: () => {} }, 60_000);
    g.echec();
    assert.equal(el['charge-texte'].hidden, true);
    assert.equal(el['charge-titre'].textContent, C.echec.titre);
    assert.equal(el['charge-echec'].textContent, C.echec.texte);
    assert.equal(el['charge-boutons'].hidden, false);
    assert.equal(el['charge-reessayer'].hidden, false);
    assert.equal(dataset.echec, '3d');
    assert.equal(dataset.etape, 'charge');
  });
  it('le fichier du tapis n’arrive pas : la phrase parle de la connexion', () => {
    const { page, el, dataset } = ecran();
    garderChargement(page, { retour: () => {}, reessayer: () => {} }, 60_000).echec(undefined, 'reseau');
    assert.equal(el['charge-echec'].textContent, C.echec.texteReseau);
    assert.equal(dataset.echec, 'reseau');
  });
  it('« Retour » et « Réessayer » ne servent qu’une fois (deux appuis rapides ne rouvrent pas deux fois)', () => {
    let retours = 0, essais = 0;
    const a = ecran(), ga = garderChargement(a.page, { retour: () => retours++, reessayer: () => essais++ }, 60_000);
    ga.echec(); a.el['charge-retour'].click(); a.el['charge-retour'].click(); a.el['charge-reessayer'].click();
    assert.equal(retours, 1); assert.equal(essais, 0);
    const b = ecran(), gb = garderChargement(b.page, { retour: () => retours++, reessayer: () => essais++ }, 60_000);
    gb.echec(); b.el['charge-reessayer'].click(); b.el['charge-reessayer'].click();
    assert.equal(essais, 1);
  });
  it('le tapis fermé : un échec qui arrive après ne montre plus rien', () => {
    const { page, el } = ecran();
    const g = garderChargement(page, { retour: () => {}, reessayer: () => {} }, 60_000);
    g.arreter(); g.echec();
    assert.equal(el['charge-boutons'].hidden, true);
    assert.equal(el['charge-texte'].hidden, false);
  });
});

describe('WBC-05 : les écrans du tapis rattrapent l’échec', () => {
  it('seul, contre l’ordinateur, entraînement et mesure : la scène refusée et le module absent montrent le message', () => {
    const s = lire('src/page/ecrans/tapis-libre.ts');
    assert.match(s, /const garde = garderChargement\(page, \{ retour: rentrer, reessayer: \(\) => ouvrirTapisLibre\(mode, contre, retour, guideDirect, reglages\) \}\)/);
    assert.match(s, /try \{ jeu = demarrerTapisLibre\(page, \{/);
    assert.match(s, /\} catch \(erreur\) \{ garde\.echec\(erreur\); \}/);
    assert.match(s, /\(erreur\) => garde\.echec\(erreur, 'reseau'\)\);/);
    assert.match(s, /garde\.arreter\(\); jeu\?\.arreter\(\);/);
    assert.doesNotMatch(s, /\}, \(\) => rentrer\(\)\);/); // plus de retour muet quand le module ne vient pas
  });
  it('à deux : même chose ; « Retour » quitte la salle, « Réessayer » rouvre le tapis sans doubler le battement', () => {
    const s = lire('src/page/ecrans/tapis-libre-ligne.ts');
    assert.match(s, /garde = garderChargement\(page, \{ retour: \(\) => quitter\(\), reessayer: ouvrirTapis \}\);/);
    assert.match(s, /function ouvrirTapis\(\) \{\n\s+clearInterval\(battement\); garde\?\.arreter\(\);/);
    assert.match(s, /try \{ jeu = demarrerTapisLibre\(page, \{/);
    assert.match(s, /\} catch \(erreur\) \{ garde\?\.echec\(erreur\); \}/);
    assert.match(s, /\(erreur\) => garde\?\.echec\(erreur, 'reseau'\)\);/);
    assert.match(s, /clearInterval\(battement\); garde\?\.arreter\(\); window\.removeEventListener\('hashchange', partir\);/);
  });
});

describe('WBC-05 : à deux, partir avant le coup d’envoi ne compte rien, pour personne', () => {
  const vue = (x: Partial<VueFinLigne>): VueFinLigne => ({ hote: false, classe: true, commencee: false, finPar: null, vainqueurEstMoi: false, hotePerdu: false, hoteCache: false, revenuTard: false, ...x });
  it('l’invité touche « Retour » pendant le chargement : l’hôte ne gagne rien (classé et entre amis)', () => {
    for (const classe of [true, false]) {
      const r = resultatLigne(vue({ hote: true, classe, finPar: 'quitte', vainqueurEstMoi: true }));
      assert.deepEqual(r, { gagne: true, raison: 'coupure' });
      assert.equal(issueClasseTapis({ ...r, dureeS: 600 }).issue, null);
      assert.equal(bilanTapisDeux({ ...r, dureeS: 600 }).recompense, false);
    }
  });
  it('l’hôte touche « Retour » : l’invité ne gagne rien, l’hôte ne perd rien', () => {
    assert.deepEqual(resultatLigne(vue({ finPar: 'quitte', vainqueurEstMoi: true })), { gagne: true, raison: 'coupure' });
    assert.deepEqual(resultatLigne(vue({ hote: true, finPar: 'quitte', vainqueurEstMoi: false })), { gagne: false, raison: 'coupure' });
  });
  it('après le coup d’envoi, la règle ne change pas : quitter reste un abandon', () => {
    assert.deepEqual(resultatLigne(vue({ hote: true, finPar: 'quitte', vainqueurEstMoi: true, commencee: true })), { gagne: true, raison: 'abandon' });
    assert.deepEqual(resultatLigne(vue({ finPar: 'parti', commencee: true })), { gagne: true, raison: 'abandon' });
  });
});
