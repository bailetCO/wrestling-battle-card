// La carte « USA » du hall : New York (src/moteur/ville.ts, chiffres : REGLES.monde.newYork). Étape 1 : le terrain.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { TERRAINS } from '../src/monde/terrains';
import { LIEUX } from '../src/monde/lieux';
import { VILLE_NEW_YORK as NY } from '../src/monde/new-york';
const NEW_YORK = LIEUX.newyork;
import { aireContour, construireVille, decorVille, largeurTerre, ruesDe, solVille, solidesVille, vueDegagee, hauteurVue } from '../src/moteur/ville';
import { collisionner, decorDuLieu, bordDe } from '../src/moteur/monde';
import { distanceRivage, hauteurMarche, surTerre } from '../src/moteur/relief';

const V = REGLES.monde.newYork, r = REGLES.monde.rayonPerso;
const solides = [...solidesVille(NY), ...NEW_YORK.objets], decor = decorDuLieu(NEW_YORK);
// Le joueur peut-il se tenir là ? (aucune collision ne le déplace)
const libre = (x: number, z: number) => { const p = collisionner({ x, z }, solides, bordDe(NEW_YORK), decor); return Math.hypot(p.x - x, p.z - z) < 1e-6; };

// Tous les endroits que le joueur peut atteindre à pied depuis l'arrivée (un pas de 1 m, dans les quatre directions).
const PAS = 1;
const atteints = (() => {
  const cle = (i: number, j: number) => `${i},${j}`, vus = new Set<string>(), file: [number, number][] = [];
  const d = NY.depart, i0 = Math.round(d.x / PAS), j0 = Math.round(d.z / PAS);
  vus.add(cle(i0, j0)); file.push([i0, j0]);
  while (file.length) {
    const [i, j] = file.pop()!;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = cle(i + di, j + dj);
      if (vus.has(k) || !libre((i + di) * PAS, (j + dj) * PAS)) continue;
      vus.add(k); file.push([i + di, j + dj]);
    }
  }
  return vus;
})();
const atteint = (x: number, z: number) => atteints.has(`${Math.round(x / PAS)},${Math.round(z / PAS)}`);

test('New York est un lieu du monde : une ville, pas une île', () => {
  assert.deepEqual(Object.keys(LIEUX).slice(-9, -6), ['newyork', 'tour', 'tour-chambre'], 'ajoutés après l’archipel');
  assert.equal(NEW_YORK.decor, 'ville');
  assert.ok(NEW_YORK.ville && NEW_YORK.terrain);
  assert.equal(NEW_YORK.terrain!.quai, V.bordQuai, 'la côte est un quai');
});

test('taille : la carte est au moins aussi grande que tout l’archipel réuni (toutes les îles)', () => {
  const archipel = Object.values(TERRAINS).reduce((s, t) => s + aireContour(t.contour), 0);
  const ville = aireContour(NY.terrain.contour);
  assert.ok(ville >= archipel, `New York ${Math.round(ville)} m², archipel ${Math.round(archipel)} m²`);
  assert.ok(ville <= archipel * 3.5, 'mais pas démesurée : on la traverse à pied');
  const zs = NY.terrain.contour.map(([, z]) => z), long = Math.max(...zs) - Math.min(...zs);
  assert.ok(long / REGLES.monde.vitesseCourse < 90, 'on la traverse en courant en moins d’une minute et demie');
});

test('forme : Manhattan, tout en longueur du nord au sud, et la pointe au sud (Battery Park)', () => {
  const xs = NY.terrain.contour.map(([x]) => x), zs = NY.terrain.contour.map(([, z]) => z);
  const large = Math.max(...xs) - Math.min(...xs), long = Math.max(...zs) - Math.min(...zs);
  assert.ok(long > large * 2.5, 'bien plus longue que large');
  const [g, d] = largeurTerre(NY.terrain.contour, Math.max(...zs) - 12)!;
  assert.ok(d - g < large / 3, 'elle se termine en pointe au sud');
});

test('Central Park : un grand parc au milieu de la largeur, sans rue ni immeuble, entouré d’immeubles', () => {
  const P = NY.parc, xs = NY.terrain.contour.map(([x]) => x);
  assert.ok(Math.abs((P.x1 + P.x2) / 2 - (Math.min(...xs) + Math.max(...xs)) / 2) < 15, 'au milieu, entre l’Hudson et l’East River');
  assert.ok((P.z2 - P.z1) > (P.x2 - P.x1) * 3, 'un long rectangle, comme le vrai');
  assert.ok((P.x2 - P.x1) * (P.z2 - P.z1) > aireContour(NY.terrain.contour) * 0.05, 'un grand parc');
  for (const b of NY.immeubles) assert.ok(b.x + b.l / 2 <= P.x1 || b.x - b.l / 2 >= P.x2 || b.z + b.p / 2 <= P.z1 || b.z - b.p / 2 >= P.z2, 'aucun immeuble dans le parc');
  // Des immeubles sur ses quatre côtés.
  const mz = (P.z1 + P.z2) / 2, mx = (P.x1 + P.x2) / 2;
  assert.ok(NY.immeubles.some((b) => b.x < P.x1 && Math.abs(b.z - mz) < 12), 'à l’ouest');
  assert.ok(NY.immeubles.some((b) => b.x > P.x2 && Math.abs(b.z - mz) < 12), 'à l’est');
  assert.ok(NY.immeubles.some((b) => b.z < P.z1 && Math.abs(b.x - mx) < 15), 'au nord');
  assert.ok(NY.immeubles.some((b) => b.z > P.z2 && Math.abs(b.x - mx) < 15), 'au sud');
  assert.equal(solVille(NY, mx, mz + 30), 'parc');
  assert.ok(NY.arbres.filter((a) => a.x > P.x1 && a.x < P.x2 && a.z > P.z1 && a.z < P.z2).length >= 80, 'de la verdure');
});

test('lieux réels : le parc est au nord de Midtown, les gratte-ciels à leur place, les squares sans immeuble', () => {
  const tour = (nom: string) => NY.immeubles.find((b) => b.nom === nom)!;
  for (const g of V.gratteCiels) assert.ok(tour(g.nom), `${g.nom} est construit`);
  assert.ok(tour('Empire State Building').z > NY.parc.z2, 'l’Empire State est au sud du parc (Midtown)');
  assert.ok(tour('One World Trade Center').z > tour('Empire State Building').z + 100, 'le One World Trade Center est à la pointe sud');
  assert.ok(tour('One World Trade Center').x < 0 && tour('Chrysler Building').x > 0, 'côté ouest, côté est');
  const plusHaut = Math.max(...NY.immeubles.filter((b) => !b.nom).map((b) => b.h));
  assert.ok(tour('Empire State Building').h > plusHaut && tour('One World Trade Center').h > plusHaut, 'ils dominent la ville');
  for (const s of V.squares) assert.equal(solVille(NY, s.x, s.z), 'parc', `${s.nom} est un parc`);
  assert.ok(V.ponts.every((p) => ruesDe().includes(p.z)) && V.tunnels.every((p) => ruesDe().includes(p.z)), 'chaque pont, chaque tunnel est au bout d’une rue');
  assert.ok(NY.ponts.every((p) => p.x > 60) && NY.tunnels.every((p) => p.x < -60), 'les ponts à l’est, les tunnels à l’ouest');
});

test('immeubles : tous sur la terre, à distance de l’eau, et jamais sur une rue ni sur une avenue', () => {
  assert.ok(NY.immeubles.length > 150, `${NY.immeubles.length} immeubles`);
  const demi = V.largeurRue / 2;
  for (const b of NY.immeubles) {
    for (const kx of [-1, 1]) for (const kz of [-1, 1]) {
      const x = b.x + kx * b.l / 2, z = b.z + kz * b.p / 2;
      assert.ok(surTerre(NY.terrain, x, z) && distanceRivage(NY.terrain, x, z) > V.bordQuai + 2 * r + 1, `immeuble (${b.x.toFixed(0)}, ${b.z.toFixed(0)}) trop près de l’eau`);
    }
    for (const a of V.avenues) assert.ok(b.x - b.l / 2 >= a + demi - 1e-6 || b.x + b.l / 2 <= a - demi + 1e-6 || (a >= V.parc.x1 && a <= V.parc.x2 && false), `immeuble sur l’avenue ${a}`);
    for (const z of ruesDe()) assert.ok(b.z - b.p / 2 >= z + demi - 1e-6 || b.z + b.p / 2 <= z - demi + 1e-6, `immeuble sur la rue ${z}`);
    assert.ok(b.h >= 4 && b.l >= 3 && b.p >= 3);
  }
});

test('quartiers : Midtown et la pointe sud sont plus hauts que Harlem et le Village', () => {
  const moyenne = (z1: number, z2: number) => { const l = NY.immeubles.filter((b) => !b.nom && b.z > z1 && b.z < z2); return l.reduce((s, b) => s + b.h, 0) / l.length; };
  assert.ok(moyenne(-36, 54) > moyenne(54, 180) + 5, 'Midtown domine le Village');
  assert.ok(moyenne(180, 300) > moyenne(54, 180) + 5, 'le Financial District aussi');
  assert.ok(moyenne(-36, 54) > moyenne(-300, -180) + 5, 'Harlem est bas');
});

test('on marche partout : l’arrivée est libre, toutes les rues se rejoignent, le parc et les squares aussi', () => {
  assert.ok(libre(NY.depart.x, NY.depart.z), 'l’arrivée n’est pas dans un mur');
  const rues = ruesDe().filter((z) => z > V.barriere.z + 3);
  for (const z of rues) for (const a of V.avenues) {
    const t = largeurTerre(NY.terrain.contour, z);
    if (!t || a < t[0] + 3 || a > t[1] - 3) continue; // ce carrefour serait dans l'eau
    if (a > V.parc.x1 && a < V.parc.x2 && z > V.parc.z1 && z < V.parc.z2) continue; // dans le parc : pas de carrefour
    assert.ok(atteint(a, z), `carrefour (${a}, ${z}) coupé du reste`);
  }
  assert.ok(atteint(-14, -90) && atteint(13, -90) && atteint(0, -48), 'on entre dans Central Park, par ses allées');
  for (const l of NY.lacs) assert.ok(!atteint(l.x, l.z), `${l.nom} : on en fait le tour`);
  for (const s of V.squares) { const q = NY.pates.find((k) => s.x >= k.x1 && s.x <= k.x2 && s.z >= k.z1 && s.z <= k.z2)!; assert.ok(atteint(q.x1 + 1, q.z1 + 1) || atteint(q.x2 - 1, q.z2 - 1), `${s.nom} : on y entre`); }
});

test('bords fermés : ni dans l’eau, ni au nord de l’autoroute barrée, ni par un pont ou un tunnel', () => {
  for (const k of atteints) {
    const [x, z] = k.split(',').map((n) => Number(n) * PAS);
    assert.ok(surTerre(NY.terrain, x, z) && distanceRivage(NY.terrain, x, z) >= V.bordQuai - 1e-6, `(${x}, ${z}) : dans l’eau`);
    assert.ok(z > V.barriere.z, `(${x}, ${z}) : derrière l’autoroute barrée`);
  }
  // Le joueur poussé vers le large, de n'importe où sur la côte, reste sur le quai.
  for (const p of [...NY.ponts, ...NY.tunnels]) {
    const q = collisionner({ x: p.x + p.cote * 6, z: p.z }, solides, bordDe(NEW_YORK), decor);
    assert.ok(surTerre(NY.terrain, q.x, q.z), `${p.nom} : on ne s’y engage pas`);
    // Sa barrière de chantier arrête le joueur avant la rive, sur toute la largeur de la rue.
    for (const dz of [-V.largeurRue / 2, 0, V.largeurRue / 2]) assert.ok(!atteint(p.x - p.cote * 1, p.z + dz), `${p.nom} : on ne passe pas sa barrière`);
  }
  // Derrière l'autoroute, la ville continue (des immeubles au loin), mais on n'y va pas.
  assert.ok(NY.immeubles.some((b) => b.z < V.barriere.z - 10), 'des immeubles au nord de la barrière');
  assert.ok(NY.barriere.l >= Math.max(...NY.terrain.contour.map(([x]) => x)) - Math.min(...NY.terrain.contour.map(([x]) => x)), 'la barrière va d’un bord à l’autre');
});

test('Broadway : la seule avenue en diagonale, libre d’un bout à l’autre, par Madison Square, Times Square et Columbus Circle', () => {
  const tr = V.broadway.trace;
  assert.ok(tr.some(([x, z]) => Math.abs(x - V.parc.x1) < 1 && Math.abs(z - V.parc.z2) < 1), 'elle passe par Columbus Circle, le coin sud-ouest du parc');
  assert.ok(tr[0][0] > tr[tr.length - 1][0] && tr[0][1] > tr[tr.length - 1][1], 'elle monte vers le nord-ouest');
  for (let i = 1; i < tr.length; i++) for (let k = 0; k <= 60; k++) {
    const x = tr[i - 1][0] + ((tr[i][0] - tr[i - 1][0]) * k) / 60, z = tr[i - 1][1] + ((tr[i][1] - tr[i - 1][1]) * k) / 60;
    assert.equal(solVille(NY, x, z), 'chaussee', `Broadway en (${x.toFixed(0)}, ${z.toFixed(0)})`);
    assert.ok(libre(x, z) && atteint(x, z), `Broadway coupée en (${x.toFixed(0)}, ${z.toFixed(0)})`);
    for (const b of NY.immeubles) assert.ok(Math.abs(x - b.x) > b.l / 2 + 2 || Math.abs(z - b.z) > b.p / 2 + 2, 'aucun immeuble sur Broadway');
  }
  const flatiron = NY.immeubles.find((b) => b.nom === 'Flatiron Building')!;
  assert.ok(Math.hypot(flatiron.x - (-6.5), flatiron.z - 63) < 12, 'le Flatiron est au bord de Broadway, à Madison Square');
});

test('lieux utiles : les mêmes éléments que sur l’archipel, avec les mêmes interactions, à leur place dans New York', () => {
  assert.ok(V.lieux.length >= 20);
  for (const e of V.lieux) {
    const source = LIEUX[e.de].objets.find((b) => b.id === e.id), ici = NEW_YORK.objets.find((b) => b.id === e.id);
    assert.ok(source, `${e.id} existe dans ${e.de}`);
    assert.ok(ici, `${e.id} est à New York`);
    for (const cle of ['id', 'ecran', 'interieur', 'choix', 'dialogue', 'vers', 'l', 'p', 'h', 'rond', 'objet'] as const) assert.deepEqual(ici![cle], source![cle], `${e.id} : même ${cle}`);
    assert.ok(Math.hypot(ici!.x - e.x, ici!.z - e.z) < 1e-9 && e.ou.length > 3);
  }
  // Tous les bâtiments de l'Île principale, de l'Île Compétition et de l'Île Sociale où l'on entre ou qui ouvrent une section.
  const utiles = ['ile', 'competition', 'sociale'].flatMap((l) => LIEUX[l].objets.filter((b) => (b.interieur && !['corentin', 'bunker'].includes(b.id)) || (b.ecran && !b.vers)).map((b) => b.id));
  for (const id of utiles) assert.ok(NEW_YORK.objets.some((b) => b.id === id), `${id} manque à New York`);
  assert.ok(!NEW_YORK.objets.some((b) => b.gardien || b.id.endsWith('-navette') || b.id === 'port'), 'ni gardien de pont, ni navette, ni port');
});

test('lieux utiles : aucun n’est dans un immeuble, dans l’eau ou dans le parc, et on arrive à pied devant chaque porte', () => {
  for (const b of NEW_YORK.objets) {
    for (const m of NY.immeubles) assert.ok(Math.abs(b.x - m.x) >= (b.l + m.l) / 2 + 0.5 || Math.abs(b.z - m.z) >= (b.p + m.p) / 2 + 0.5, `${b.id} touche un immeuble`);
    assert.ok(distanceRivage(NY.terrain, b.x, b.z) > 1 && solVille(NY, b.x, b.z) !== 'eau', `${b.id} est sur la terre`);
    assert.ok(b.z > V.barriere.z + 5, `${b.id} est du bon côté de l’autoroute barrée`);
    assert.ok(atteint(b.porte.x, b.porte.z), `${b.id} : on n’arrive pas devant (${b.porte.x.toFixed(1)}, ${b.porte.z.toFixed(1)})`);
    for (const a of NEW_YORK.objets) if (a !== b && !a.plat && !b.plat) assert.ok(Math.abs(a.x - b.x) >= (a.l + b.l) / 2 + 0.3 || Math.abs(a.z - b.z) >= (a.p + b.p) / 2 + 0.3, `${a.id} et ${b.id} se touchent`);
  }
  // L'arrivée : à l'héliport, à la pointe sud, à deux pas de l'hélicoptère et de la borne du Hall.
  const helico = NEW_YORK.objets.find((b) => b.id === V.heliport.helico.id)!, borne = NEW_YORK.objets.find((b) => b.id === V.heliport.borne.id)!;
  assert.ok(Math.hypot(NY.depart.x - helico.x, NY.depart.z - helico.z) < 8 && NY.depart.z > 220);
  for (const b of [helico, borne]) assert.deepEqual(b.choix, [{ nom: 'Retourner au Hall', action: 'hall' }]);
});

test('un quai, pas une plage : le sol ne descend pas vers l’eau', () => {
  const [g] = largeurTerre(NY.terrain.contour, 0)!;
  assert.equal(hauteurMarche(NY.terrain, g - 1, 0), 0);
  const p = collisionner({ x: g - 5, z: 0 }, [], bordDe(NEW_YORK));
  assert.ok(distanceRivage(NY.terrain, p.x, p.z) >= V.bordQuai - 1e-6, 'le joueur reste au sec');
});

test('la ville est toujours la même (rien n’est tiré au sort), et son décor arrête le joueur', () => {
  assert.deepEqual(construireVille(), NY);
  const d = decorVille(NY);
  assert.equal(d.filter((o) => o.type === 'lac').length, V.parc.lacs.length);
  assert.ok(d.filter((o) => o.essence === 'feuillu').length === NY.arbres.length);
  assert.ok(d.every((o) => o.essence !== 'cocotier' && o.essence !== 'palmier'), 'pas de palmier à New York');
});

test('Tour des Champions universitaires : un bâtiment de Midtown qui ouvre sur son hall, d’où l’on ressort à New York', () => {
  const T = REGLES.tour, b = NEW_YORK.objets.find((o) => o.id === T.batiment)!;
  assert.equal(b.interieur, T.lieu);
  assert.ok(b.z > -36 && b.z < 99, 'à Midtown, entre Central Park et Union Square');
  assert.ok(!NY.immeubles.some((i) => Math.abs(i.x - b.x) < (i.l + b.l) / 2 && Math.abs(i.z - b.z) < (i.p + b.p) / 2), 'aucun immeuble à sa place');
  assert.notEqual(solVille(NY, b.porte.x, b.porte.z), 'eau');
  const hall = LIEUX[T.lieu];
  assert.deepEqual(hall.dehors, { lieu: 'newyork', objet: T.batiment });
  // Trois épreuves, chacune avec « Combattre » et « Faire intervenir mon équipe ».
  assert.deepEqual(T.hall.epreuves.map((e) => e.mode), ['tableau', 'etages', 'sansFilet', 'montee']);
  for (const e of T.hall.epreuves) {
    const o = hall.objets.find((x) => x.id === e.id)!;
    assert.deepEqual(o.choix!.map((c) => [c.action, c.arg]), [['tourCombat', e.mode], ['tourEquipe', e.mode]]);
    assert.ok(Math.abs(o.porte.x) < hall.limite!.l / 2 && Math.abs(o.porte.z) < hall.limite!.p / 2, 'on peut s’en approcher');
  }
  assert.ok(hall.objets.some((o) => o.sortie));
});

test('caméra en ville : elle ne recule jamais dans un immeuble, et garde toujours un peu de recul', () => {
  const mur = [{ x: 0, z: 10, l: 8, p: 6 }]; // un immeuble au sud du joueur, de z = 7 à z = 13
  assert.equal(vueDegagee({ x: 0, z: 0 }, { x: 0, z: 5 }, mur), 1, 'rien ne gêne');
  const t = vueDegagee({ x: 0, z: 0 }, { x: 0, z: 10 }, mur, 0.7, 0.2);
  assert.ok(Math.abs(t - (0.67 - 0.07)) < 1e-9, 'arrêtée 0,7 m avant le mur (élargi de 0,3 m)');
  assert.ok(vueDegagee({ x: 4, z: 0 }, { x: 4, z: 10 }, mur) < 1, 'pile dans l’alignement d’un angle : le mur gêne quand même');
  assert.equal(vueDegagee({ x: 0, z: 6.5 }, { x: 0, z: 16 }, mur, 0.7, 0.2), 0.2, 'collé au mur : la part minimale');
  // Empêchée de reculer, elle monte d'autant : elle reste à la même distance du joueur.
  assert.equal(hauteurVue(12, 5, 1), 5);
  for (const k of [0.8, 0.4, 0.14]) assert.ok(Math.abs(Math.hypot(12 * k, hauteurVue(12, 5, k)) - 13) < 1e-9);
  assert.equal(vueDegagee({ x: 20, z: 0 }, { x: 20, z: 12 }, mur), 1, 'un immeuble à côté ne gêne pas');
  // Dans une vraie rue de New York : aucun point du recul n'est dans un immeuble.
  const murs = solidesVille(NY), i = NY.immeubles[40], de = { x: i.x, z: i.z - i.p / 2 - 2 }, vers = { x: i.x, z: i.z }, k = vueDegagee(de, vers, murs);
  const cam = { x: de.x + (vers.x - de.x) * k, z: de.z + (vers.z - de.z) * k };
  assert.ok(k < 1 && !murs.some((m) => Math.abs(cam.x - m.x) < m.l / 2 && Math.abs(cam.z - m.z) < m.p / 2));
});

// Un point libre : sur la terre, hors de tout immeuble, de tout mur et de tout arbre ou lac.
const murs_ = solidesVille(NY), decor_ = decorVille(NY);
const pointLibre = (x: number, z: number, marge = 0.5): boolean =>
  surTerre(NY.terrain, x, z) && !murs_.some((m) => Math.abs(x - m.x) < m.l / 2 + marge && Math.abs(z - m.z) < m.p / 2 + marge)
  && !decor_.some((d) => Math.hypot(x - d.x, z - d.z) < (d.r ?? 0.5) + marge);

test('New York : onze habitants (le skateur compris), chacun à un endroit libre, avec quelque chose à dire, loin des autres éléments', () => {
  const H = V.habitants;
  assert.equal(H.length, 11);
  assert.equal(new Set(H.map((h) => h.id)).size, H.length);
  for (const h of H) {
    const o = NEW_YORK.objets.find((b) => b.id === h.id)!;
    assert.ok(o?.dialogue && o.dialogue.texte.length > 40, h.id);
    assert.ok(pointLibre(o.x, o.z), `${h.id} : dans un mur, un arbre ou l’eau`);
    assert.ok(pointLibre(o.porte.x, o.porte.z, 0.3), `${h.id} : on ne peut pas se mettre devant lui`);
    for (const a of NEW_YORK.objets) if (a !== o) assert.ok(Math.abs(a.x - o.x) > (a.l + o.l) / 2 + 0.5 || Math.abs(a.z - o.z) > (a.p + o.p) / 2 + 0.5, `${h.id} trop près de ${a.id}`);
  }
});

test('New York : un panneau « route barrée » devant chaque pont, chaque tunnel et l’autoroute du nord, côté ville', () => {
  const P = NEW_YORK.objets.filter((b) => b.id.startsWith('ny-panneau-'));
  assert.equal(P.length, V.ponts.length + V.tunnels.length + V.panneaux.autoroute.length);
  for (const p of P) {
    assert.ok(p.dialogue!.texte.includes('route barrée'), p.id);
    assert.ok(!p.dialogue!.texte.includes('{'), p.id);
    assert.ok(pointLibre(p.x, p.z, 0.2), `${p.id} : dans un mur ou dans l’eau`);
    assert.ok(pointLibre(p.porte.x, p.porte.z, 0.3), `${p.id} : on ne peut pas le lire`);
  }
  for (const q of [...V.ponts, ...V.tunnels]) assert.ok(P.some((p) => p.nom.includes(q.nom) && Math.abs(p.z - q.z) < 4), q.nom);
  for (const p of P.filter((x) => x.id.includes('nord'))) assert.ok(p.z > V.barriere.z + 5 && p.z < V.barriere.z + 9, p.id);
});

test('plan C : chaque quartier a ses couleurs et son arène, seule sur son pâté de maisons, dans son quartier', () => {
  const arenes = NY.immeubles.filter((b) => b.arene);
  assert.equal(arenes.length, V.quartiers.length, 'une arène par quartier');
  V.quartiers.forEach((q, i) => {
    assert.ok(q.facades.length >= 2 && q.toit > 0, `${q.nom} : ses couleurs`);
    const a = arenes.find((b) => b.arene === q.arene.id);
    assert.ok(a, `${q.nom} : son arène est posée`);
    assert.equal(a!.quartier, i, `${q.arene.nom} est dans son quartier`);
    assert.equal(a!.nom, q.arene.nom);
    const pate = NY.pates.find((p) => p.arene === q.arene.id)!;
    assert.ok(pate && !pate.square, `${q.arene.nom} : son pâté`);
    assert.equal(NY.immeubles.filter((b) => b.x > pate.x1 && b.x < pate.x2 && b.z > pate.z1 && b.z < pate.z2).length, 1, `${q.arene.nom} est seule sur son pâté`);
    assert.ok(a!.x - a!.l / 2 >= pate.x1 + V.trottoir - 0.01 && a!.z + a!.p / 2 <= pate.z2 - V.trottoir + 0.01, `${q.arene.nom} laisse le trottoir libre`);
  });
  for (const b of NY.immeubles) assert.ok(b.quartier >= 0 && b.quartier < V.quartiers.length, 'chaque immeuble a son quartier');
  assert.equal(new Set(V.quartiers.map((q) => q.arene.id)).size, V.quartiers.length, 'des identifiants différents');
});
