// Illustrations manga des créateurs de contenu (28/11/2026).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ILLUSTRATIONS_CREATEURS } from '../src/page/illustrations-createurs';
import { apparenceDe } from '../src/page/portrait';
import { defCreateur, enregistrerCreateur } from '../src/page/createurs';

function tailleWebp(chemin: string): [number, number] {
  const b = readFileSync(chemin);
  assert.equal(b.toString('ascii', 8, 12), 'WEBP');
  const type = b.toString('ascii', 12, 16);
  if (type === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (type === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; }
  return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
}

test('chaque créateur illustré a sa carte, sa présentation et son visage aux bons formats', () => {
  const noms = ['christophe', 'cocoach', 'malik', 'quentin', 'resul', 'tengiz'];
  const autres = ['createur-teamwarrior', 'noel-sofiane', 'noel-teamwarrior', 'createur-coachdavilutte', 'noel-coachdavilutte', 'noel-jo', 'noel-rifat', 'noel-ameline', 'noel-stickiflo', 'createur-marwan', 'createur-johnny', 'noel-marwan', 'noel-johnny', 'noel-cocoach-wbc', 'noel-jo-nemea', 'noel-jo-prozis', 'createur-tony', 'createur-micka', 'createur-eric', 'createur-aldric', 'createur-virgil', 'createur-axel', 'createur-manon', 'createur-pedro', 'grand-champion-virgil', 'grand-champion-axel', 'grand-champion-manon']; // nouveaux créateurs 06/12/2026, Manon, Pedro et l'édition Grand Champion 07/12/2026 ; 02/12/2026 ; Jo, Rifat et Améline, StickiFlo 03/12/2026 ; Marwan et Johnny 06/12/2026 (et leurs cartes Noël WBC, avec Cocoach)
  // Cartes créateurs, et leurs versions de la série Noël (02/12/2026 : pleine carte 800 × 1120, dossier noel/).
  assert.deepEqual(Object.keys(ILLUSTRATIONS_CREATEURS).sort(), [...noms.map((n) => `createur-${n}`), ...noms.map((n) => `noel-${n}`), ...autres].sort());
  for (const [id, s] of Object.entries(ILLUSTRATIONS_CREATEURS)) {
    const noel = id.startsWith('noel-');
    assert.equal(s.dossier, noel ? `createurs/${id.replace('noel-', '')}/noel/` : id.startsWith('grand-champion-') ? `createurs/${id.replace('grand-champion-', '')}/grand-champion/` : `createurs/${id.replace('createur-', '')}/`);
    const vertical = tailleWebp(`public/${s.dossier}champion.webp`)[0] < tailleWebp(`public/${s.dossier}champion.webp`)[1];
    assert.deepEqual(tailleWebp(`public/${s.dossier}champion.webp`), noel ? [800, 1120] : vertical ? [1024, 1536] : [1152, 768], id);
    for (const n of s.niveaux) assert.deepEqual(tailleWebp(`public/${s.dossier}${n}.webp`), noel ? [800, 1120] : tailleWebp(`public/${s.dossier}champion.webp`), `${id} ${n}`);
    assert.deepEqual(tailleWebp(`public/${s.dossier}presentation-mini.webp`), [600, 400], id);
    assert.deepEqual(tailleWebp(`public/${s.dossier}visage.webp`), [200, 200], id);
  }
});

test('la carte d\'un créateur montre son illustration, même avec une image notée dans Firebase', () => {
  const cr = { code: 'TENGIZ', nom: 'Tengiz', nation: 'georgie', image: 'https://exemple.fr/photo.png' };
  enregistrerCreateur(cr);
  const a = apparenceDe(defCreateur(cr));
  assert.ok(a.studio);
  assert.match(a.image!, /createurs\/tengiz\/champion\.webp$/);
  assert.match(a.images!.champion!, /createurs\/tengiz\/champion\.webp$/);
  assert.match(a.vignette!, /createurs\/tengiz\/presentation-mini\.webp$/);
  assert.match(a.visage!, /createurs\/tengiz\/visage\.webp$/);
});

test('un créateur sans illustration garde son portrait dessiné', () => {
  const a = apparenceDe(defCreateur({ code: 'INCONNU', nom: 'Inconnu', nation: 'europe', image: '' }));
  assert.equal(a.studio, undefined);
  assert.equal(a.image, undefined);
});

test('Jo (série Noël) : mention et style au féminin', async () => {
  const { trouverLutteur } = await import('../src/moteur/config');
  const jo = trouverLutteur('noel-jo');
  assert.equal(jo.style, 'Lutteuse de pression'); // court, pour tenir sur la carte (03/12/2026)
  assert.match(jo.origine ?? '', /^Lutteuse · France/);
});

test('Rifat (série Noël) : lutteur français du groupe rouge, technicien des ceintures', async () => {
  const { trouverLutteur } = await import('../src/moteur/config');
  const r = trouverLutteur('noel-rifat');
  assert.equal(r.nom, 'Rifat');
  assert.equal(r.familleNoel, 'rouge');
  assert.equal(r.style, 'Technicien des ceintures');
  assert.match(r.origine ?? '', /^Lutteur · France/);
});

test('Améline (série Noël) : lutteuse française du groupe rouge, mention et style au féminin', async () => {
  const { trouverLutteur } = await import('../src/moteur/config');
  const a = trouverLutteur('noel-ameline');
  assert.equal(a.nom, 'Améline');
  assert.equal(a.familleNoel, 'rouge');
  assert.equal(a.style, 'Lutteuse rapide et explosive');
  assert.match(a.origine ?? '', /^Lutteuse · France/);
});

test('édition Grand Champion et Team Boxing Squad (07/12/2026) : chiffres, badge et mention', async () => {
  const { CARTES_GRAND_CHAMPION, CHAMPIONS, BONUS_GRAND_CHAMPION, trouverLutteur } = await import('../src/moteur');
  const { faceSerie } = await import('../src/page/carte-serie');
  const moy = (f: (c: typeof CHAMPIONS[number]) => number) => CHAMPIONS.reduce((n, c) => n + f(c), 0) / CHAMPIONS.length;
  assert.deepEqual(CARTES_GRAND_CHAMPION.map((l) => l.id), ['grand-champion-virgil', 'grand-champion-axel', 'grand-champion-manon']);
  for (const l of CARTES_GRAND_CHAMPION) {
    assert.equal(l.rarete, 'champion');
    assert.equal(l.force, Math.round(moy((c) => c.force) * (1 + BONUS_GRAND_CHAMPION)));
    assert.equal(l.enduranceMax, Math.round(moy((c) => c.enduranceMax) * (1 + BONUS_GRAND_CHAMPION)));
    assert.ok(CHAMPIONS.filter((c) => c.force <= l.force).length >= 6, `${l.id} : au-dessus de la moyenne`);
    assert.equal(trouverLutteur(l.id).id, l.id);
    const h = faceSerie(l, 'champion', { style: null, uid: 't' });
    assert.match(h, /cs-grand-champion/); assert.match(h, /badge-boxing-squad-grand-champion\.webp/); assert.match(h, />Grand Champion</);
  }
  for (const code of ['ALDRIC', 'MANON', 'VIRGIL', 'AXEL']) {
    const d = enregistrerCreateur({ code, nom: code, nation: 'france', image: '' });
    const h = faceSerie(d, 'champion', { style: null, uid: 't' });
    assert.match(h, /badge-boxing-squad\.webp/, code); assert.match(h, />Team Boxing Squad</, code);
  }
  const tony = faceSerie(enregistrerCreateur({ code: 'TONY', nom: 'Sensei Tony', nation: 'france', image: '' }), 'champion', { style: null, uid: 't' });
  assert.match(tony, /badge-createur\.webp/); assert.match(tony, />Creator Collection</);
});
