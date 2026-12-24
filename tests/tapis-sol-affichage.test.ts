// L'affichage du sol (relecture du 24/12/2026) : quand un passage en coupe un autre, ou quand le temps finit pendant un relevé, les corps
// continuent depuis ce que l'on voit : jamais un demi-tour ni un recul d'une image à l'autre. En ligne, l'invité voit la même chose que
// l'hôte entre deux messages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as module_ from 'node:module';
import { REGLES } from '../src/moteur/config';
import { mouvoir, avancerMouvement, type CorpsSol, type MouvementSol } from '../src/moteur/sol-positions';
import { tapisNeuf, type EtatTapis, type Sol } from '../src/moteur/tapis-libre';
import type { Posture } from '../src/monde/lutteurs3d';

// Les modèles 3D (.glb) ne se chargent que dans le navigateur : ici, seule la taille du personnage compte.
type Charge = (url: string, contexte: unknown, suite: (url: string, contexte: unknown) => unknown) => unknown;
(module_ as unknown as { registerHooks: (h: { load: Charge }) => void }).registerHooks({
  load: (url, contexte, suite) => (/\/src\/monde\/modeles\.ts/.test(url) ? { format: 'module', shortCircuit: true, source: 'export const HAUTEUR_PERSONNAGE = 1.7, NOMS_MODELES = [], chargerModeleNomme = null, pantinDe = null, poserPantin = null;' } : suite(url, contexte)),
});
const { creerSolPositions } = await import('../src/monde/sol-positions'), { bassinDe, instantDe } = await import('../src/monde/lutteurs3d');

const PAS = 1 / 60, P = REGLES.combat3d.tapisLibre.solPositions;
function depart(): { e: EtatTapis; montre: Posture[]; sol: ReturnType<typeof creerSolPositions>; heure: number } {
  const e = tapisNeuf({ mode: 'folk' }), corps: CorpsSol = { pos: 'ventre', place: { x: 0, z: 0, cap: 0.3, cote: 1 }, mouv: null };
  e.phase = 'sol'; e.sol = { dessus: 0, age: 0, centres: [0.5, 0.5], retournements: 0, roule: 0, depuis: 0, danger: null, dangers: 0, calme: 0, averti: false, depart: false, corps } as Sol;
  e.l[0].pos = { x: -0.65, z: 0 }; e.l[1].pos = { x: 0.65, z: 0 };
  return { e, montre: instantDe(P.boucles.ventre, 'reussie', 0)!.postures.map((p) => ({ ...p, pos: p.pos.clone(), quat: p.quat.clone() })), sol: creerSolPositions(1), heure: 0 };
}
type D = ReturnType<typeof depart>;
/** Une image de plus. Rend le plus grand demi-tour (radians) et le plus grand déplacement du bassin depuis l'image d'avant. */
function image(d: D, voir: () => [Posture, Posture] | null): { tour: number; saut: number } {
  d.heure += PAS; const x = voir(); assert.ok(x); let tour = 0, saut = 0;
  x.forEach((p, j) => { tour = Math.max(tour, p.quat.angleTo(d.montre[j].quat)); saut = Math.max(saut, bassinDe(p).distanceTo(bassinDe(d.montre[j]))); d.montre[j] = p; });
  return { tour, saut };
}
const auSol = (d: D, s: number) => { let pire = { tour: 0, saut: 0 }; for (let t = 0; t < s; t += PAS) { avancerMouvement(d.e.sol!.corps!, PAS); const x = image(d, () => d.sol.sol(d.e, d.montre, d.heure)); pire = { tour: Math.max(pire.tour, x.tour), saut: Math.max(pire.saut, x.saut) }; } return pire; };

test('un passage qui en coupe un autre : aucun corps ne se retourne d’un coup', () => {
  for (const [un, deux] of [['basculer', 'sortie'], ['sortie', 'basculer'], ['ceinture', 'switch']] as [MouvementSol, MouvementSol][]) for (const apres of [0.1, 0.2, 0.3, 0.45, 0.7]) {
    const d = depart(); auSol(d, 1); if (un === 'sortie') { mouvoir(d.e.sol!.corps!, 'basculer'); auSol(d, 2); }
    mouvoir(d.e.sol!.corps!, un); auSol(d, apres); mouvoir(d.e.sol!.corps!, deux);
    const { tour, saut } = auSol(d, 2); assert.ok(tour < 0.5, `${un} coupé par ${deux} après ${apres} s : ${tour.toFixed(2)} rad en une image`); assert.ok(saut < 0.12, `${un} coupé par ${deux} après ${apres} s : ${saut.toFixed(2)} m en une image`);
  }
});
test('le temps finit pendant qu’ils se relèvent : ils continuent, sans retomber au tapis', () => {
  for (const apres of [0.5, 0.9, 1.3]) {
    const d = depart(); auSol(d, 1); mouvoir(d.e.sol!.corps!, 'lever'); auSol(d, apres);
    const leve = REGLES.combat3d.tapisLibre.replacement.leverS, haut = bassinDe(d.montre[1]).y;
    d.e.phase = 'replace'; d.e.sol = null; d.e.replace = { cibles: [{ x: -0.65, z: 0 }, { x: 0.65, z: 0 }], attente: leve, leve, signal: 1, arrives: false } as unknown as EtatTapis['replace'];
    let pire = 0, bas = haut;
    for (; d.e.replace!.attente > PAS; d.e.replace!.attente -= PAS) { pire = Math.max(pire, image(d, () => d.sol.replacer(d.e, d.montre, d.heure)).saut); bas = Math.min(bas, bassinDe(d.montre[1]).y); }
    assert.ok(pire < 0.06, `coupé après ${apres} s : ${pire.toFixed(2)} m en une image`); assert.ok(bas > haut - 0.12, `coupé après ${apres} s : le bassin redescend de ${(haut - bas).toFixed(2)} m`);
    assert.ok(bassinDe(d.montre[1]).y > 0.6, 'debout à la fin');
  }
});
