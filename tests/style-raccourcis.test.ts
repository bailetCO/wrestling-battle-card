// La barre de raccourcis collée (Boutique) reste devant ce qui défile dessous, sans transparence
// (bug signalé par Corentin le 08/12/2026 : les chiffres des petites cartes passaient par-dessus les onglets).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/page/style.css', import.meta.url), 'utf8');
const regle = (selecteur: string) => css.match(new RegExp(`(?:^|\\n)${selecteur.replace(/[.[\]]/g, '\\$&')} \\{([^}]*)\\}`))?.[1] ?? '';
const z = (bloc: string) => Number(bloc.match(/z-index:\s*(\d+)/)?.[1] ?? 0);

test('Raccourcis collés : devant toutes les parties d’une carte, sous la barre des ressources', () => {
  const barre = z(regle('.raccourcis'));
  // toutes les règles qui posent un z-index sur une partie de carte (récap, badge, pied, objets, buff…)
  const cartes = [...css.matchAll(/(?:^|\n)([^{}\n]*(?:recap-|cs-|\.mc-|mini-carte|carte-face)[^{}\n]*)\{([^}]*z-index:\s*\d+[^}]*)\}/g)].map((m) => ({ sel: m[1].trim(), z: z(m[2]) }));
  assert.ok(cartes.length >= 5, 'aucune partie de carte trouvée dans la feuille de style');
  for (const c of cartes) assert.ok(barre > c.z, `${c.sel} (z-index ${c.z}) passe devant les raccourcis (z-index ${barre})`);
  assert.ok(barre < 40, 'les raccourcis doivent rester sous la barre des ressources (z-index 40)');
});

test('Raccourcis collés : fond plein, sans transparence', () => {
  const fond = regle('.raccourcis').match(/background:\s*([^;]+);/)?.[1] ?? '';
  assert.equal(fond, 'var(--nuit)', `fond des raccourcis : ${fond}`);
});
