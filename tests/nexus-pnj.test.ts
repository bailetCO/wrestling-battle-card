// Les personnages du Nexus WBC (Corentin, 17/12/2026) : Darius présente le Nexus (accueil + visite), cinq coachs en ligne se
// promènent sur la place et défient chacun dans son mode (prime de la première victoire du jour), des robots luttent sur les tapis.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { bordDe, choixDe, collisionner } from '../src/moteur/monde';
import { hauteurNexus } from '../src/moteur/nexus';
import { lirePrimesNexus, phraseFin, primeNexus, promeneur, VISITE_NEXUS } from '../src/moteur/nexus-pnj';
import { modelePrevu, modelesUtiles } from '../src/moteur/modeles-monde';
import { estPersonnage, zonePnj } from '../src/moteur/pnj';
import { LIEUX } from '../src/monde/lieux';

const N = REGLES.hall.online.nexus, P = N.promeneurs, lieu = LIEUX[N.lieu];

test('Darius : sur la place, il propose sa visite ; chaque arrêt est un endroit libre du Nexus', () => {
  const d = lieu.objets.find((o) => o.id === N.darius.id)!;
  assert.ok(d && estPersonnage(d), 'Darius parle');
  assert.deepEqual(choixDe(d).map((c) => [c.action, c.arg]), [['nexusVisite', '0']]);
  assert.equal(modelePrevu(d.id), 'darius');
  assert.equal(VISITE_NEXUS.length, 6);
  for (const e of VISITE_NEXUS) {
    const p = collisionner(e, lieu.objets, bordDe(lieu));
    assert.ok(Math.abs(p.x - e.x) < 1e-9 && Math.abs(p.z - e.z) < 1e-9, `arrêt (${e.x}, ${e.z}) dans un élément`);
    assert.ok(Math.hypot(e.x, e.z) < N.etages.gradins.de, 'avant les gradins');
    assert.ok(e.texte.length > 40);
    // Darius vient se placer devant le joueur, à un endroit libre, au même étage.
    const d2 = { x: e.x + N.darius.pres.dx, z: e.z + N.darius.pres.dz }, q = collisionner(d2, lieu.objets.filter((o) => o.id !== N.darius.id), bordDe(lieu));
    assert.ok(Math.abs(q.x - d2.x) < 1e-9 && Math.abs(q.z - d2.z) < 1e-9, `Darius (${d2.x}, ${d2.z}) dans un élément`);
    assert.equal(hauteurNexus(d2.x, d2.z), hauteurNexus(e.x, e.z), 'Darius au même étage que le joueur');
  }
  // Il parle dans sa bulle (comme les personnages du monde), pas dans une fenêtre.
  assert.match(readFileSync('src/page/ecrans/monde.ts', 'utf8'), /enCours\?\.amener\(D\.id, e\.x \+ D\.pres\.dx, e\.z \+ D\.pres\.dz\);\n  enCours\?\.dire\(D\.id, e\.texte, D\.bulleMs, true\)/);
  // Sa bulle passe sous lui, la pointe vers le haut : le centre de l'écran reste visible.
  assert.match(readFileSync('src/monde/scene.ts', 'utf8'), /if \(repliqueDe\.dessous\)/);
  assert.match(readFileSync('src/page/nexus.css', 'utf8'), /\.monde-replique\.dessous::after \{ top: -8px;/);
  // L'accueil et la visite sont branchés dans l'écran du monde.
  const monde = readFileSync('src/page/ecrans/monde.ts', 'utf8');
  assert.match(monde, /auNexus\(c, id\); setTimeout\(\(\) => accueilNexus\(id\)/);
  assert.match(monde, /case 'nexusVisite': return etapeNexus/);
});

test('les coachs en ligne : cinq avatars de joueur, cinq modes différents, un bouton chacun', () => {
  assert.equal(P.liste.length, 5);
  const modes = P.liste.map((p) => (p.defi.type === 'tapis' ? `tapis-${p.defi.mode}` : p.defi.type === 'duel' ? `duel-${p.defi.reglement}` : 'cartes'));
  assert.deepEqual([...modes].sort(), ['cartes', 'duel-olympique', 'duel-plage', 'tapis-folk', 'tapis-libre']);
  const avatars = new Set(Object.values(REGLES.monde.modeles.tenues).flatMap((t) => [t.lutteur, t.lutteuse]));
  for (const p of P.liste) {
    const b = lieu.objets.find((o) => o.id === p.id)!;
    assert.ok(b && estPersonnage(b), p.nom);
    assert.deepEqual(choixDe(b).map((c) => [c.action, c.arg]), [['nexusDefi', p.id]]);
    assert.ok(avatars.has(p.modele), `${p.nom} : un avatar de joueur (pas le visage d'une vraie personne)`);
    assert.equal(modelePrevu(p.id), p.modele);
    assert.ok(modelesUtiles().includes(p.modele));
    if (p.defi.type !== 'cartes') assert.ok(p.defi.niveau >= 0 && p.defi.niveau <= 2);
  }
  assert.equal(new Set(P.liste.map((p) => p.nom)).size, 5);
});

test('les coachs se promènent sur la place sans marcher sur les tapis, le socle ni un autre élément', () => {
  for (const p of P.liste) {
    const b = lieu.objets.find((o) => o.id === p.id)!, z = zonePnj(b, lieu)!;
    assert.ok(z, `${p.nom} se promène`);
    assert.ok(Math.hypot(z.x, z.z) + z.rx < N.etages.terrasse.de - 1, `${p.nom} : reste sur la place`);
    assert.ok(Math.hypot(z.x, z.z) - z.rx > N.socle.rayon + 1, `${p.nom} : loin du socle`);
    for (const t of N.decor.tapis) assert.ok(Math.hypot(z.x - t.x, z.z - t.z) > t.rayon + z.rx + 0.5, `${p.nom} : pas sur un tapis`);
    for (const o of lieu.objets) if (o !== b) {
      const dx = Math.max(0, Math.abs(z.x - o.x) - o.l / 2), dz = Math.max(0, Math.abs(z.z - o.z) - o.p / 2);
      assert.ok(Math.hypot(dx, dz) > z.rx + 0.4, `${p.nom} : sa promenade touche ${o.id}`);
    }
    assert.equal(hauteurNexus(z.x, z.z), 0);
  }
});

test('la prime : la première victoire du jour contre chaque coach, pas une défaite, pas deux fois', () => {
  const j = '2026-12-17';
  let r = primeNexus(undefined, 'nexus-kai', j, false);
  assert.equal(r.pieces, 0, 'une défaite ne rapporte rien');
  r = primeNexus(r.etat, 'nexus-kai', j, true);
  assert.equal(r.pieces, P.gain);
  assert.equal(primeNexus(r.etat, 'nexus-kai', j, true).pieces, 0, 'pas deux fois le même jour');
  assert.equal(primeNexus(r.etat, 'nexus-lena', j, true).pieces, P.gain, 'chaque coach a sa prime');
  assert.equal(primeNexus(r.etat, 'nexus-kai', '2026-12-18', true).pieces, P.gain, 'le lendemain, de nouveau');
  assert.equal(primeNexus(r.etat, 'inconnu', j, true).pieces, 0);
  assert.match(phraseFin('nexus-kai', true, P.gain), /10 pièces/);
  assert.match(phraseFin('nexus-kai', true, 0), /Kaï_Sprawl/);
  assert.equal(phraseFin('nexus-kai', false, 0), P.perdu);
  assert.deepEqual(lirePrimesNexus({ 'nexus-kai': j, futur: '2027-01-02', casse: 3, faux: 'hier' }), { 'nexus-kai': j, futur: '2027-01-02' });
  assert.equal(lirePrimesNexus([1]), undefined);
  assert.equal(promeneur('nexus-deck')?.defi.type, 'cartes');
});

test('les robots : deux mannequins par tapis, des prises qui existent', () => {
  const R = N.robots;
  assert.deepEqual(R.modeles, ['mannequin-rouge', 'mannequin-bleu']);
  for (const m of R.modeles) assert.ok(modelesUtiles().includes(m));
  for (const a of [R.garde, ...R.prises]) assert.ok(existsSync(`public/clips/${a}.json`), `prise ${a}`);
  assert.ok(R.pauseS > 0);
  assert.match(readFileSync('src/monde/nexus3d.ts', 'utf8'), /animerRobots\(t\)/);
});

test('pendant la visite de Darius, les autres boutons sont cachés, puis reviennent', () => {
  const monde = readFileSync('src/page/ecrans/monde.ts', 'utf8'), css = readFileSync('src/page/nexus.css', 'utf8');
  // La classe est posée tant que la barre de Darius a des boutons, et retirée avec elle (fin de visite, « Plus tard », départ du Nexus).
  assert.match(monde, /couche\?\.classList\.toggle\('monde-visite', boutons\.length > 0\);\n  document\.body\.classList\.toggle\('nexus-visite', boutons\.length > 0\);/);
  assert.match(monde, /if \(!e\) \{[^\n]*\n    barreDarius\(\[\]\)/);
  for (const c of ['bouton-bug', 'monde-bulle', 'monde-ciel', 'monde-holo', 'monde-test-darius', 'monde-raccourcis', 'monde-menus-rond']) assert.ok(css.includes(`.${c}`), c);
  assert.match(css, /\.monde-visite > :not\(#monde-scene\):not\(\.nx-darius\)/);
});

