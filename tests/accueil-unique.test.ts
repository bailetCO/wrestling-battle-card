// WBC-10 (Corentin, 22/12/2026, choix a) : à l'ouverture du jeu, un seul message d'accueil, sur un écran vraiment libre
// (« Rafraîchir » compris) ; les autres fenêtres d'accueil attendent la prochaine ouverture ; les bulles passent après, une par une.
import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { OCCUPE, OUVERTURE_MS, bulleAccueil, ecranLibre, fenetreAccueil, finirOuverture, messageDuJeu, pendantOuverture, reinitialiserAccueil } from '../src/page/accueil-unique';

const lire = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const attendre = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Attend qu'une condition soit vraie (le Mac peut être chargé : pas de délai fixe pour ce qui doit arriver). */
async function attendreQue(f: () => boolean, maxMs = 8000) { const fin = Date.now() + maxMs; while (!f() && Date.now() < fin) await attendre(50); return f(); }

/** Un faux document : ce qui est « à l'écran » est une liste de sélecteurs simples. */
function fauxDocument(present: Set<string>) {
  return { querySelector: (s: string) => (s.split(',').map((x) => x.trim()).some((x) => present.has(x)) ? {} : null) } as unknown as Document;
}

describe('WBC-10 : l’écran vraiment libre', () => {
  it('la fenêtre « Rafraîchir » (blocage-appareil) compte, comme les fenêtres, les scènes et le chargement', () => {
    for (const s of ['.blocage-appareil', '.voile', '.scene-dialogue', '.revelation', '#chargement']) {
      assert.ok(OCCUPE.split(', ').includes(s), s);
      assert.equal(ecranLibre(fauxDocument(new Set([s]))), false, s);
    }
    assert.equal(ecranLibre(fauxDocument(new Set())), true);
  });
});

describe('WBC-10 : une seule fenêtre d’accueil par ouverture', () => {
  beforeEach(() => reinitialiserAccueil());
  it('la première venue passe (et peut se redemander) ; les autres attendent la prochaine ouverture', () => {
    assert.ok(fenetreAccueil('beta2'));
    assert.ok(fenetreAccueil('beta2')); // l'annonce de la bêta qui réessaie garde sa place
    assert.ok(!fenetreAccueil('retour'));
    assert.ok(!fenetreAccueil('photo'));
    reinitialiserAccueil(); // la prochaine ouverture du jeu
    assert.ok(fenetreAccueil('retour'));
  });
  it('« Débloqué ! » pendant l’ouverture compte comme elle ; ensuite, il passe toujours', () => {
    assert.ok(fenetreAccueil('beta2'));
    assert.ok(!messageDuJeu('deblocage'));
    finirOuverture();
    assert.ok(messageDuJeu('deblocage'));
  });
  it('l’ouverture dure au plus 45 s (un joueur qui lutte depuis le menu ne change pas d’adresse)', () => {
    assert.equal(OUVERTURE_MS, 45_000);
    assert.ok(pendantOuverture());
    assert.ok(!pendantOuverture(Date.now() + OUVERTURE_MS + 1));
    assert.ok(fenetreAccueil('photo'));
    assert.ok(messageDuJeu('deblocage', Date.now() + OUVERTURE_MS + 1));
  });
});

describe('WBC-10 : les bulles de l’ouverture', () => {
  const g = globalThis as unknown as { document?: Document };
  beforeEach(() => reinitialiserAccueil());
  it('elles attendent la fin de la fenêtre, puis passent une par une', async () => {
    const present = new Set(['.voile']), vues: string[] = [];
    g.document = fauxDocument(present);
    try {
      bulleAccueil(() => { vues.push('bon retour'); present.add('.bulle-histoire'); });
      bulleAccueil(() => { vues.push('abandon'); present.add('.bulle-histoire'); });
      await attendre(600);
      assert.deepEqual(vues, []); // la fenêtre est encore là
      present.delete('.voile');
      assert.ok(await attendreQue(() => vues.length === 1));
      await attendre(700);
      assert.deepEqual(vues, ['bon retour']); // la deuxième attend que la première soit partie
      present.delete('.bulle-histoire');
      assert.ok(await attendreQue(() => vues.length === 2));
      assert.deepEqual(vues, ['bon retour', 'abandon']);
    } finally { delete g.document; reinitialiserAccueil(); }
  });
  it('après l’ouverture, une bulle s’affiche tout de suite, comme avant', () => {
    let vue = false;
    finirOuverture();
    bulleAccueil(() => { vue = true; });
    assert.ok(vue);
  });
});

describe('WBC-10 : les messages passent par la règle', () => {
  it('l’annonce de la bêta : écran libre, puis la fenêtre d’accueil (sinon, la prochaine ouverture)', () => {
    const s = lire('src/page/ecrans/beta2.ts');
    assert.match(s, /if \(!ecranLibre\(\) \|\| S\.partie \|\| S\.engage\) \{ setTimeout\(annoncerBeta2, 1500\); return; \}\n\s+if \(!fenetreAccueil\('beta2'\)\) return;\n\s+S\.collection\.scenesVues\.unshift\(REPERE\);/);
  });
  it('« Bon retour » : la bulle passe après les fenêtres ; la fenêtre prend la place d’accueil ; l’attente compte « Rafraîchir »', () => {
    const s = lire('src/page/ecrans/retour.ts');
    assert.match(s, /if \(ecranLibre\(\)\) return true;/);
    assert.match(s, /function bulle\(titre: string, texte: string\) \{\n\s+bulleAccueil\(\(\) => \{/);
    assert.match(s, /return bulle\(`Bon retour[^\n]+\n\s+if \(!fenetreAccueil\('retour'\)\) return;/);
  });
  it('la décision sur la photo prend aussi la place d’accueil', () => {
    assert.match(lire('src/page/main.ts'), /annoncerDecisionPhoto\(async \(\) => \(await quandLibre\(\)\) && fenetreAccueil\('photo'\)\)/);
  });
  it('« Débloqué ! » : écran libre, et pendant l’ouverture, seulement s’il reste la place', () => {
    const s = lire('src/page/ecrans/deblocage.ts');
    assert.match(s, /if \(!ecranLibre\(\) \|\| document\.querySelector\('\.fenetre'\)\) return false;/);
    assert.match(s, /if \(!liste\.length\) return false;\n\s+if \(!messageDuJeu\('deblocage'\)\) return false;/);
  });
  it('toutes les bulles du jeu (annoncer) passent par la file de l’ouverture ; quitter le menu finit l’ouverture', () => {
    assert.match(lire('src/page/ecrans/progression.ts'), /export function annoncer\([^)]*\) \{\n[^\n]*\n\s+bulleAccueil\(\(\) => \{/);
    assert.match(lire('src/page/ecrans/navigation.ts'), /if \(!\['', '#', '#menu', REGLES\.primeTime\.adresse\]\.includes\(h\)\) finirOuverture\(\);/);
  });
});
