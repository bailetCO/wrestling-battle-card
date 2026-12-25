// Le Nexus WBC (Corentin, 16/12/2026) : le monde de la porte Online. Règles : src/moteur/nexus.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { lancementNexus, modeDeDepart, modePret, modesDuStand, modesGlissants, MODES_VISIBLES, nexusActif, standNexus, standOuvert, STANDS_NEXUS } from '../src/moteur/nexus';
import { LIEUX } from '../src/monde/lieux';

const N = REGLES.hall.online.nexus;

test('les stands : les modes ouverts, les modes à venir et un socle réservé en « Bientôt »', () => {
  assert.deepEqual(STANDS_NEXUS.map((s) => s.nom), ['Cercle de Poussière', 'Combat de cartes', 'Classement', 'D1 par équipe', 'Main à Main', 'Tapis Libre', 'Ciné-Lutte', 'Dojo de Malik', 'Prochain mode']);
  assert.equal(nexusActif(), true, 'la porte Online ouvre le Nexus');
  for (const id of ['nexus-stand-main-a-main', 'nexus-stand-cine-lutte', 'nexus-socle-2']) {
    assert.equal(standOuvert(id), false, `${id} : « Bientôt »`);
    assert.equal(modeDeDepart(id), null, `${id} : aucun mode à lancer`);
  }
  for (const s of STANDS_NEXUS) if (s.image) assert.ok(readFileSync(new URL(`../public/ui/nexus/${s.image}.webp`, import.meta.url)).length > 0, `illustration de ${s.nom}`);
});

test('les Terrasses : chaque élément regarde le socle, à son étage ; rien ne se chevauche', async () => {
  const { placeSurAnneau, placesNexus } = await import('../src/moteur/nexus');
  assert.deepEqual(placeSurAnneau(0, 10), { x: 0, z: -10, cote: 'sud' }, 'au nord, la porte regarde le sud (le socle)');
  assert.deepEqual(placeSurAnneau(90, 10), { x: 10, z: -0, cote: 'ouest' });
  assert.deepEqual(placeSurAnneau(-90, 10), { x: -10, z: -0, cote: 'est' });
  assert.equal(placeSurAnneau(180, 10).cote, 'nord');
  const P = placesNexus(), E = N.etages;
  const etage = (id: string) => P.find((e) => e.id === id)?.y;
  assert.equal(etage('nexus-stand-duel'), E.arene.haut, 'l’arène en haut');
  for (const id of ['nexus-stand-cartes', 'nexus-stand-classement', 'nexus-stand-d1', 'nexus-stand-main-a-main', 'nexus-stand-tapis-libre', 'nexus-stand-cine-lutte', 'nexus-stand-dojo', 'nexus-socle-2']) assert.equal(etage(id), E.terrasse.haut, `${id} sur la terrasse`);
  for (const id of ['nexus-boutique', 'nexus-vestiaire', 'nexus-reglages', N.sortie.id]) assert.equal(etage(id), 0, `${id} au village`);
  const marge = 0.6, tapis = N.decor.tapis, socle = N.socle;
  for (const [i, a] of P.entries()) {
    for (const b of P.slice(i + 1)) {
      const libre = Math.abs(a.x - b.x) >= (a.l + b.l) / 2 + marge || Math.abs(a.z - b.z) >= (a.p + b.p) / 2 + marge;
      assert.ok(libre, `${a.nom} et ${b.nom} se chevauchent`);
    }
    assert.ok(Math.hypot(a.x, a.z) - Math.max(a.l, a.p) / 2 > socle.rayon + 2, `${a.nom} : loin du socle`);
    for (const t of tapis) assert.ok(Math.hypot(a.x - t.x, a.z - t.z) - Math.max(a.l, a.p) / 2 > t.rayon, `${a.nom} : pas sur un tapis`);
    assert.ok(Math.hypot(a.x, a.z) + Math.max(a.l, a.p) / 2 < E.gradins.de, `${a.nom} : avant les gradins`);
  }
});

test('les étages : un mur de terrasse ne se monte pas, un escalier si ; on peut descendre ; les gradins se gravissent', async () => {
  const { hauteurNexus, pasNexus } = await import('../src/moteur/nexus');
  const E = N.etages;
  assert.equal(hauteurNexus(0, 0), 0, 'la place');
  assert.equal(hauteurNexus(-22, 0.5), E.terrasse.haut, 'la terrasse');
  assert.equal(hauteurNexus(0, -40), E.arene.haut, 'l’arène');
  assert.equal(hauteurNexus(0, 40), 0, 'le village');
  assert.equal(hauteurNexus(40, 0), 0, 'l’extérieur');
  assert.ok(hauteurNexus(E.gradins.de + E.gradins.marches * E.gradins.marche - 0.1, 0) >= E.arene.haut, 'en haut des gradins, plus haut que l’arène');
  const mur = pasNexus({ x: 10.5, z: 10.5 }, { x: 11, z: 11 });
  assert.equal(hauteurNexus(mur.x, mur.z), 0, 'le mur de la terrasse arrête (on glisse le long, en bas)');
  assert.ok(Math.hypot(pasNexus({ x: 7.45, z: 12.9 }, { x: 7.75, z: 13.42 }).x, pasNexus({ x: 7.45, z: 12.9 }, { x: 7.75, z: 13.42 }).z) < N.etages.terrasse.de, 'droit dans le mur (hors escalier) : on reste en bas');
  assert.deepEqual(pasNexus({ x: -22, z: 12 }, { x: -22.5, z: 12.5 }), { x: -22.5, z: 12.5 }, 'sur la terrasse, on marche');
  const haut = { x: 10.9, z: 10.9 }, bas = { x: 10.4, z: 10.4 };
  assert.deepEqual(pasNexus(haut, bas), bas, 'on saute de la terrasse');
  // Monter chaque escalier et chaque marche des gradins par petits pas.
  const monte = (de: [number, number], a: [number, number]) => { let p = { x: de[0], z: de[1] }; for (let k = 1; k <= 60; k++) { const q = { x: de[0] + (a[0] - de[0]) * k / 60, z: de[1] + (a[1] - de[1]) * k / 60 }; p = pasNexus(p, q); } return p; };
  for (const e of E.escaliers) {
    const [h0, h1] = [e.h0, e.h1], depuis: [number, number] = h0 < h1 ? e.de : e.a, vers: [number, number] = h0 < h1 ? e.a : e.de;
    assert.deepEqual(monte(depuis, vers), { x: vers[0], z: vers[1] }, `escalier ${e.de} → ${e.a}`);
  }
  assert.deepEqual(monte([40, 0], [E.gradins.de + E.gradins.marches * E.gradins.marche - 0.2, 0]), { x: E.gradins.de + E.gradins.marches * E.gradins.marche - 0.2, z: 0 }, 'les gradins');
});

test('la route de lumière : de l’arène jusqu’au fond du monde, à plat ; le bord la laisse passer', async () => {
  const { contourNexus, hauteurNexus, pasNexus } = await import('../src/moteur/nexus');
  const { surTerre } = await import('../src/moteur/relief');
  const L = N.etages.route, A = N.etages.arene;
  let p = { x: 0, z: A.z0 + 1 };
  for (let z = A.z0; z >= L.fin + 1; z -= 0.5) p = pasNexus(p, { x: 0, z });
  assert.deepEqual(p, { x: 0, z: L.fin + 1 }, 'on va au bout de la route');
  assert.equal(hauteurNexus(0, L.fin + 1), A.haut, 'à la hauteur de l’arène');
  const t = { contour: contourNexus(), reliefs: [] };
  assert.ok(surTerre(t, 0, L.fin + 1), 'le bout de la route est dans le monde');
  assert.ok(!surTerre(t, L.large, L.fin + 10), 'à côté de la route, au loin : hors du monde');
});

test('les chemins : du socle à chaque lieu par les escaliers, sans jamais monter un mur', async () => {
  const { hauteurNexus, parcoursNexus } = await import('../src/moteur/nexus');
  const lieu = LIEUX[N.lieu];
  for (const b of lieu.objets) {
    if (b.id === N.decor.plan.id || Object.values(N.secrets).some((x) => x.id === b.id)) continue; // les secrets n'ont pas de chemin
    const pts = parcoursNexus(b.porte);
    assert.deepEqual(pts[0], [0, 0], `${b.nom} : part du socle`);
    assert.deepEqual(pts.at(-1), [b.porte.x, b.porte.z], `${b.nom} : finit devant`);
    let h = 0;
    for (let i = 0; i < pts.length - 1; i++) for (let k = 1; k <= 200; k++) {
      const t = k / 200, x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, z = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t, y = hauteurNexus(x, z);
      assert.ok(Math.abs(y - h) <= N.etages.seuil, `${b.nom} : marche de ${(y - h).toFixed(2)} m en (${x.toFixed(1)}, ${z.toFixed(1)})`);
      h = y;
    }
  }
});

test('le combat de cartes : classé (recherche tout de suite), entre amis, contre l’ordinateur', () => {
  const id = 'nexus-stand-cartes';
  assert.deepEqual(modesDuStand(id).map((m) => [m.mode.titre, m.pret]), [['Classé', true], ['Entre amis', true], ['Ordinateur', true]]);
  assert.deepEqual(lancementNexus(id, 'classe'), { ecran: '#amis', direct: true, titre: 'Combat de cartes' });
  assert.equal(lancementNexus(id, 'amis')?.direct, false, 'entre amis : la salle, sans recherche');
  assert.equal(lancementNexus(id, 'ordi')?.ecran, '#rapide', 'l’entraînement contre l’ordinateur');
});

test('Cercle de Poussière : « Entre amis » lance le duel en ligne, « Ordinateur » la lutte de plage ; Classé reste « Bientôt »', () => {
  const id = 'nexus-stand-duel';
  assert.equal(standOuvert(id), true);
  assert.deepEqual(modesDuStand(id).map((m) => [m.mode.id, m.pret]), [['classe', false], ['amis', true], ['ordi', true]]);
  assert.deepEqual(lancementNexus(id, 'amis'), { ecran: '', direct: false, titre: 'Cercle de Poussière', lance: 'duelEclair' });
  assert.equal(lancementNexus(id, 'ordi')?.lance, 'duelPlage');
  assert.equal(lancementNexus(id, 'classe'), null, 'le classé n’ouvre rien');
  assert.equal(modeDeDepart(id), 'amis', 'la fiche s’ouvre sur le premier mode prêt');
  // Les écrans lancés existent et la fiche les branche (src/page/ecrans/monde.ts).
  const monde = readFileSync('src/page/ecrans/monde.ts', 'utf8');
  assert.match(readFileSync('src/page/ecrans/duel-eclair.ts', 'utf8'), /export function ouvrirDuelEclair\(/);
  assert.match(monde, /l\.lance === 'duelEclair'\) return duelDepuisNexus\(b\)[\s\S]*function duelDepuisNexus[\s\S]*?ouvrirDuelEclair\(\)/);
  assert.match(monde, /l\.lance === 'duelPlage'\) return ouvrirDuelPlage\(choisirParmi\(creerHasard\(nouvelleGraine\(\)\), Object\.keys\(REGLES\.combat3d\.duel\.plageMonde\)\)\)/);
  assert.match(monde, /l\.lance === 'duelMalik'\) return malikDepuisNexus\(b\)/);
  assert.match(monde, /l\.lance === 'tapisLibre'\) return ouvrirTapisLibre\(l\.arg === 'folk' \? 'folk' : l\.arg === 'reflexe' \? 'reflexe' : 'libre'\)/);
  assert.ok(Object.keys(REGLES.combat3d.duel.plageMonde).length >= 3, 'trois adversaires sur le sable');
});

test('le Dojo de Malik : un stand sur la terrasse, son duel du jour', () => {
  assert.deepEqual(modesDuStand('nexus-stand-dojo').map((m) => [m.mode.id, m.pret]), [['malik', true]]);
  assert.equal(lancementNexus('nexus-stand-dojo', 'malik')?.lance, 'duelMalik');
});

test('le Tapis Libre : ouvert à tous, en lutte libre ou en Folkstyle ; un mode réservé reste à l’administrateur', () => {
  const id = 'nexus-stand-tapis-libre';
  assert.equal(standOuvert(id), true, 'ouvert aux joueurs (Corentin, 17/12/2026)');
  assert.deepEqual(lancementNexus(id, 'libre'), { ecran: '', direct: false, titre: 'Tapis Libre', lance: 'tapisLibre', arg: 'libre' });
  assert.equal(lancementNexus(id, 'folk')?.arg, 'folk');
  // Le style Réflexe (18/12/2026) : un troisième mode du stand, cité dans sa fiche et par Darius.
  assert.equal(lancementNexus(id, 'reflexe')?.arg, 'reflexe'); assert.deepEqual(modesDuStand(id).map((m) => m.mode.titre), ['Lutte libre', 'Folkstyle', 'Olympique']);
  assert.match(standNexus(id)!.texte, /Olympique/); assert.match(readFileSync('src/moteur/config.ts', 'utf8'), /Trois styles t’y attendent : la lutte libre, le Folkstyle et l’Olympique/);
  assert.match(readFileSync('src/page/ecrans/monde.ts', 'utf8'), /l\.arg === 'reflexe' \? 'reflexe'/);
  assert.equal(modeDeDepart(id), 'libre');
  // La règle du mode réservé : « Bientôt » pour les joueurs, ouvert pour l'administrateur et l'aperçu.
  const reserve = { id: 'x', titre: 'X', ecran: null, direct: false, lance: 'tapisLibre' as const, reserve: true };
  assert.equal(modePret(reserve), false);
  assert.equal(modePret(reserve, true), true);
  // Une seule version de l'écran : la maquette et le jeu utilisent src/page/tapis-libre/.
  assert.match(readFileSync('outils/tapis-libre/main.ts', 'utf8'), /demarrerTapisLibre/);
  assert.match(readFileSync('src/page/ecrans/tapis-libre.ts', 'utf8'), /demarrerTapisLibre/);
  assert.match(readFileSync('src/monde/scene.ts', 'utf8'), /export \{ lancerTapisLibre \}/, 'la scène part avec le module 3D du jeu');
  // Téléphone tourné : l'écran « Remets ton téléphone droit » ne couvre pas le Tapis Libre.
  assert.match(readFileSync('src/page/ecrans/tapis-libre.ts', 'utf8'), /classList\.add\('tl-ouvert'\)[\s\S]*classList\.remove\('tl-ouvert'\)/);
  assert.match(readFileSync('src/page/tapis-libre/tapis-libre.css', 'utf8'), /html\.tl-ouvert #tourner \{ display: none !important; \}/);
});

test('un mode n’ouvre jamais un écran vide ; un stand ou un mode inconnu non plus', () => {
  assert.equal(lancementNexus('nexus-stand-inconnu', 'classe'), null);
  assert.equal(lancementNexus('nexus-stand-cartes', 'inconnu'), null);
  const nav = readFileSync(new URL('../src/page/ecrans/navigation.ts', import.meta.url), 'utf8');
  for (const s of STANDS_NEXUS) for (const m of s.modes) {
    const l = lancementNexus(s.id, m.id);
    if (!l || l.lance) continue; // un écran lancé par son nom : vérifié plus haut
    assert.ok(nav.includes(`h === '${l.ecran}'`), `${s.nom} · ${m.titre} : ${l.ecran} est une adresse du jeu`);
  }
});

test('le lieu du Nexus : le socle, les stands, les bâtiments et la porte du Hall, sans arbres', () => {
  const lieu = LIEUX[N.lieu];
  assert.ok(lieu, 'le Nexus est un lieu du monde');
  assert.equal(lieu.decor, 'nexus');
  assert.equal(lieu.limite, null, 'une place à ciel ouvert');
  const ids = lieu.objets.map((b) => b.id);
  for (const s of STANDS_NEXUS) assert.ok(ids.includes(s.id), s.nom);
  const porte = lieu.objets.find((b) => b.id === N.sortie.id);
  assert.deepEqual(porte?.choix?.map((c) => c.action), ['hall'], 'la porte du Hall ramène au Hall');
  for (const b of lieu.objets) if (b.id !== N.secrets.belvedere.id) assert.ok(Math.hypot(b.porte.x, b.porte.z) < N.etages.gradins.de, `${b.nom} : on peut arriver devant`);
  assert.deepEqual(lieu.depart, { x: 0, z: 0 }, 'on apparaît sur le socle du centre');
  const vest = lieu.objets.find((b) => b.id === 'nexus-vestiaire'), regl = lieu.objets.find((b) => b.id === 'nexus-reglages'), bout = lieu.objets.find((b) => b.id === 'nexus-boutique');
  for (const b of [bout, vest, regl]) {
    assert.deepEqual(b?.choix?.map((c) => c.action), ['nexusRapide', 'nexusEntrer'], `${b?.nom} : « Actions rapides » et « Entrer »`);
    assert.equal(b?.interieur, N.interieurs.salles[b!.id].lieu, `${b?.nom} : sa salle`);
  }
});

test('le départ vers le Nexus : un billet, et le tampon « Online » posé une fois, à part des six guichets', async () => {
  const { billetNexus, embarquerNexus, tamponNexus } = await import('../src/moteur/nexus');
  const { aEmbarque, hallVide, lireHall, nbTampons } = await import('../src/moteur/hall');
  const b = billetNexus('Cocoach');
  assert.equal(b.arrivee, N.billet.arrivee);
  assert.equal(b.coach, 'Cocoach');
  assert.equal(billetNexus('').coach, 'Coach');
  const r = embarquerNexus(hallVide(), '2026-12-17');
  assert.equal(r.pose, true, 'premier départ : le tampon se pose');
  assert.equal(tamponNexus(r.hall), '2026-12-17');
  assert.equal(embarquerNexus(r.hall, '2026-12-18').pose, false, 'ensuite, il reste à sa première date');
  assert.equal(aEmbarque(r.hall), false, 'partir au Nexus n’est pas partir à SBH');
  assert.equal(nbTampons(r.hall), 0, 'les six cases du passeport ne changent pas');
  assert.equal(r.hall.vu, false, 'le passeport n’est pas remis pour autant');
  assert.equal(tamponNexus(lireHall(JSON.parse(JSON.stringify(r.hall)))), '2026-12-17', 'la sauvegarde garde le tampon');
});

test('la porte Online est une destination ouverte à tous : billet puis téléportation, même avant SBH', () => {
  const hall = readFileSync(new URL('../src/page/ecrans/hall.ts', import.meta.url), 'utf8');
  assert.match(hall, /quoi === 'online'\) return nexusActif\(\) \? fenetreDepartNexus\(\) : fenetreOnline\(\)/, 'aucune condition d’embarquement');
  assert.ok(hall.includes('arriverAuNexus()') && hall.includes('nx-teleport'), 'la téléportation mène au Nexus');
  const monde = readFileSync(new URL('../src/page/ecrans/monde.ts', import.meta.url), 'utf8');
  assert.match(monde, /memo\?\.lieu !== REGLES\.hall\.online\.nexus\.lieu && passerParLeHall\(\)/, 'une partie neuve en route vers le Nexus n’est pas renvoyée au Hall');
});

test('les lieux secrets : le Belvédère se gravit depuis les gradins ; les archives et le terminal se trouvent à pied', async () => {
  const { hauteurNexus, pasNexus } = await import('../src/moteur/nexus');
  const Z = N.secrets, E = Z.belvedere.escalier;
  let p = { x: E.de[0], z: E.de[1] };
  assert.equal(hauteurNexus(p.x, p.z), E.h0, 'le petit escalier part du haut des gradins');
  for (let k = 1; k <= 60; k++) p = pasNexus(p, { x: E.de[0] + (E.a[0] - E.de[0]) * k / 60, z: E.de[1] + (E.a[1] - E.de[1]) * k / 60 });
  assert.deepEqual(p, { x: E.a[0], z: E.a[1] }, 'on monte au Belvédère');
  assert.equal(hauteurNexus(Z.belvedere.x, Z.belvedere.z), Z.belvedere.haut, 'le plus haut du Nexus');
  assert.ok(Z.belvedere.haut > N.etages.gradins.marches * N.etages.gradins.monte, 'plus haut que les gradins');
  const lieu = LIEUX[N.lieu];
  for (const id of [Z.belvedere.id, Z.archives.id, Z.jarvis.id]) {
    const b = lieu.objets.find((o) => o.id === id);
    assert.ok(b?.dialogue?.texte, `${id} parle`);
    assert.ok(Math.hypot(b!.porte.x, b!.porte.z) < N.etages.bord, `${id} : dans le monde`);
  }
  const ar = lieu.objets.find((o) => o.id === Z.archives.id)!, je = lieu.objets.find((o) => o.id === Z.jarvis.id)!;
  assert.equal(hauteurNexus(ar.porte.x, ar.porte.z), 0, 'la porte des archives donne sur la place');
  assert.equal(hauteurNexus(je.porte.x, je.porte.z), 0, 'le terminal, au pied de l’arène, dehors');
  assert.ok(je.x < N.etages.arene.x0, 'caché derrière le coin de l’arène');
  assert.equal(lieu.objets.filter((o) => o.choix && o.choix.length > REGLES.monde.choixMax).length, 0, 'jamais plus de 2 choix');
});

test('la lumière des chemins : elle s’allume près du chemin, à son étage, et court vers la destination', async () => {
  const { cheminAllume, eclatsChemin, parcoursNexus } = await import('../src/moteur/nexus');
  const vers = LIEUX[N.lieu].objets.find((o) => o.id === 'nexus-stand-duel')!.porte, pts = parcoursNexus(vers);
  assert.equal(cheminAllume(pts, 0, -5, 0), true, 'sur la place, sur le chemin de l’arène');
  assert.equal(cheminAllume(pts, 8, -5, 0), false, 'à 8 m du chemin');
  const mx = (pts[2][0] + pts[3][0]) / 2, mz = (pts[2][1] + pts[3][1]) / 2; // le morceau du chemin qui traverse la terrasse
  assert.equal(cheminAllume(pts, mx, mz, 3), true, 'sur la terrasse, sur son chemin');
  assert.equal(cheminAllume(pts, mx, mz, 0), false, 'à un autre étage : il ne s’allume pas');
  // La vague avance : le point le plus brillant est un peu plus loin un instant plus tard.
  // Les éclats avancent vers la destination, espacés de `ecart` m, sur toute la longueur.
  const E = N.chemins.eclat, a = eclatsChemin(30, 0.1), b = eclatsChemin(30, 0.2);
  assert.ok(b[0] > a[0], `ils avancent (${a[0].toFixed(2)} → ${b[0].toFixed(2)})`);
  assert.ok(Math.abs(a[1] - a[0] - E.ecart) < 1e-9, 'espacés régulièrement');
  assert.ok(a.every((d) => d >= 0 && d <= 30), 'sur le chemin seulement');
  assert.equal(a.length, Math.floor((30 - a[0]) / E.ecart) + 1);
});

test('un stand avec plus de trois modes les montre dans un menu glissant : deux visibles, on glisse pour les autres', () => {
  assert.equal(MODES_VISIBLES, 2);
  assert.deepEqual([1, 2, 3, 4, 5].map(modesGlissants), [false, false, false, true, true]);
  const css = readFileSync('src/page/nexus.css', 'utf8'), fiche = readFileSync('src/page/ecrans/nexus-fiche.ts', 'utf8');
  assert.match(css, /\.nx-modes\.nx-glisse \{[^}]*overflow-x: auto;[^}]*scroll-snap-type: x mandatory/); assert.match(css, /\.nx-glisse \.nx-mode \{ flex: 0 0 calc\(\(100% - 3px\) \/ 2\); scroll-snap-align: start;/);
  assert.match(fiche, /modesGlissants\(modes\.length\) \? ' nx-glisse' : ''/);
});
