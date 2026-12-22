// Lot F2.1d (22/12/2026) : le diagnostic dans la Pause (administrateur) — l'appareil en quelques mots, et le branchement :
// une page DANS la Pause (qui ne se ferme pas), seulement si la porte est ouverte, dans le solo comme à deux.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { appareilCourt } from '../src/page/perf-admin';

const lire = (f: string) => readFileSync(new URL(`../src/page/${f}`, import.meta.url), 'utf8');

describe('Diagnostic : l’appareil en quelques mots, sans rien qui identifie', () => {
  it('iPhone Safari, iPhone Chrome, Mac Chrome, Mac Safari, Android Chrome', () => {
    assert.equal(appareilCourt('Mozilla/5.0 (iPhone; CPU iPhone OS 27_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1'), 'iPhone iOS 27.2 · Safari');
    assert.equal(appareilCourt('Mozilla/5.0 (iPhone; CPU iPhone OS 27_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0 Mobile/15E148 Safari/604.1'), 'iPhone iOS 27.2 · Chrome');
    assert.equal(appareilCourt('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'), 'Mac · Chrome');
    assert.equal(appareilCourt('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Safari/605.1.15'), 'Mac · Safari');
    assert.equal(appareilCourt('Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36'), 'Android · Chrome');
    assert.equal(appareilCourt(''), 'Autre · navigateur inconnu');
  });
});

describe('Diagnostic : branché dans la Pause et dans le combat', () => {
  const pause = lire('pause.ts'), jeu = lire('tapis-libre/jeu.ts');
  it('la Pause ne montre « Diagnostic » que si le mode en fournit un', () => {
    assert.match(pause, /\$\{o\.diagnostic \? `<button type="button" data-pause="diagnostic">/);
  });
  it('la page Diagnostic reste DANS la Pause : elle ne la ferme jamais (sauf « Lancer la séquence de mesure », qui part)', () => {
    const corps = pause.slice(pause.indexOf('function dessinerDiagnostic'), pause.indexOf('/** Le mode repart quand'));
    assert.ok(corps.length > 100);
    // Lot F2.2b : le seul toucher qui ferme la Pause est celui qui lance la séquence (sans « Reprendre » : elle remet le combat en route).
    const mesurer = corps.match(/^.*data-diag="mesurer"\]'\)\?\.addEventListener.*$/m);
    assert.ok(mesurer, 'le bouton de la séquence');
    assert.match(mesurer[0], /fermerPause\(false\); m\(\);/);
    assert.doesNotMatch(corps.replace(mesurer[0], ''), /fermerPause/);
    assert.match(corps, /const d = o\.diagnostic!, D = T\.diagnostic, texte = d\.texte\(\)/, 'texte préparé avant le toucher (Safari)');
    assert.match(corps, /copierTexte\(texte\)/);
  });
  it('la fin de la séquence de mesure ouvre la Pause directement sur le Diagnostic (lot F2.2b)', () => {
    assert.match(pause, /else if \(o\.surDiagnostic && o\.diagnostic\) dessinerDiagnostic\(el, o, false\); else dessinerAccueil\(el, o\);/);
    assert.match(lire('ecrans/tapis-libre.ts'), /\.\.\.\(p\.surDiagnostic \? \{ surDiagnostic: true \} : \{\}\)/);
  });
  it('le combat ne fournit un diagnostic que si la porte est ouverte, en solo comme à deux', () => {
    assert.match(jeu, /const diag = diagnosticPermis\(\) \?/);
    assert.equal((jeu.match(/\.\.\.\(diag \? \{ diagnostic: diag \} : \{\}\)/g) ?? []).length, 2);
  });
  it('les deux pages du Tapis Libre (solo, entre amis) passent le diagnostic à la Pause', () => {
    for (const f of ['ecrans/tapis-libre.ts', 'ecrans/tapis-libre-ligne.ts']) assert.match(lire(f), /diagnostic: diagnosticPause\(p\.diagnostic\)/, f);
  });
  it('une seule fonction de copie dans le jeu (tableau de bord et diagnostic)', () => {
    assert.match(lire('ecrans/tableau.ts'), /import \{ copierTexte \} from '\.\.\/presse-papiers'/);
    assert.doesNotMatch(lire('ecrans/tableau.ts'), /async function copierTexte/);
  });
});
