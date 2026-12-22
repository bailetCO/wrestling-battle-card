import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { LIEUX } from '../src/monde/lieux';
import { balancement, carteDuLieu, estObjetModele, modeleAventurier, hauteurModele, modeleDe, modelePrevu, modelesDuLieu, modelesUtiles, MODELE_JOUEUR, PIECES_ARTICULEES, PIECES_OBJET, PIECES_PERSONNAGE } from '../src/moteur/modeles-monde';

const M = REGLES.monde.modeles, DOSSIER = 'src/monde/modeles';
const FICHIERS = readdirSync(DOSSIER).filter((f) => f.endsWith('.glb')).map((f) => f.slice(0, -4)).sort();
/** Le contenu d'un fichier GLB (sa partie texte) : nœuds, images, extensions. */
function lire(nom: string) {
  const b = readFileSync(`${DOSSIER}/${nom}.glb`);
  assert.equal(b.subarray(0, 4).toString(), 'glTF', `${nom} : un vrai fichier GLB`);
  const j = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')) as {
    nodes: { name?: string; translation?: number[]; rotation?: number[]; scale?: number[]; mesh?: number; children?: number[] }[];
    images?: { mimeType: string }[]; extensionsRequired?: string[]; skins?: unknown[]; animations?: unknown[] };
  return { octets: b.length, j };
}

test('Modèles 3D : chaque créateur branché a son modèle, là où il apparaît', () => {
  const attendus: Record<string, string> = {
    'vestiaire-gardien': 'eric', 'forge-forgeron': 'tony', facteur: 'resul', 'ecole-david': 'coachdavilutte', 'boutique-objets': 'jo',
    quentin: 'quentin', 'club-malik': 'malik', 'rival-montagne': 'rival', 'rival-evenement': 'rival', 'sable-christophe': 'christophe', 'fantome-tengiz': 'tengiz', 'fantome-pedro': 'pedro',
    'nations-cocoach': 'cocoach', 'route-cocoach': 'cocoach',
  };
  for (const [id, nom] of Object.entries(attendus)) assert.equal(modeleDe(id, FICHIERS), nom, id);
  assert.equal(modeleDe(MODELE_JOUEUR, FICHIERS), 'aventurier-beach', 'le modèle de repli du joueur : l’aventurier de l’archipel');
});

test('Modèles 3D : Eric, Tony et Resul portent leur tenue incognito à l’École ; Jo au Marché de Noël garde son modèle habituel en attendant la sienne', () => {
  assert.equal(modeleDe('ecole-eric', FICHIERS), 'eric-incognito');
  assert.equal(modeleDe('ecole-tony', FICHIERS), 'tony-incognito');
  assert.equal(modeleDe('ecole-resul', FICHIERS), 'resul-incognito');
  assert.equal(modeleDe('evenement-jo', FICHIERS), 'jo');
  assert.equal(modeleDe('competition-commentateur', FICHIERS), 'commentateur');
  assert.equal(modeleDe('club-arbitre', FICHIERS), 'arbitre-club');
});

test('Modèles 3D : un personnage sans modèle garde sa silhouette', () => {
  for (const id of ['tour-coach', 'papa-ile', 'maman-coco', 'inconnu']) {
    assert.equal(modelePrevu(id), null, id);
    assert.equal(modeleDe(id, FICHIERS), null, id);
  }
});

test('Modèles 3D : si le fichier du modèle manque, repli sur la silhouette (ou le meuble en formes simples)', () => {
  assert.equal(modelePrevu('forge-forgeron'), 'tony');
  assert.equal(modeleDe('forge-forgeron', FICHIERS.filter((f) => f !== 'tony')), null);
  assert.equal(modeleDe('forge-forgeron', []), null);
  assert.equal(modeleDe('casier-13', []), null);
  assert.equal(modeleDe(MODELE_JOUEUR, []), null, 'le joueur garde sa capsule');
});

test('Modèles 3D : chaque personnage de la liste existe dans un lieu du monde', () => {
  const partout = new Set(Object.values(LIEUX).flatMap((l) => l.objets.map((o) => o.id)));
  for (const id of [...Object.keys(M.personnages), ...Object.keys(M.objets)]) assert.ok(partout.has(id), `${id} n’est dans aucun lieu`);
});

test('Modèles 3D : un fichier par modèle utile, ni plus ni moins, et aucun trop lourd', () => {
  assert.deepEqual(FICHIERS, modelesUtiles());
  for (const nom of FICHIERS) assert.ok(lire(nom).octets <= limiteDe(nom), `${nom} : ${lire(nom).octets} octets`);
});

test('Modèles 3D : Marwan, Johnny, Yalouz et Yanis sont branchés tels quels, là où ils apparaissent (exception de Corentin, ces quatre fichiers seulement)', () => {
  assert.deepEqual([...M.ecussonsPartenaires].sort(), ['johnny', 'marwan', 'yalouz', 'yanis']);
  for (const nom of M.ecussonsPartenaires) assert.ok(FICHIERS.includes(nom), `${nom} est rangé dans ${DOSSIER}`);
  const voulu: Record<string, string> = { 'boutique-evenement': 'marwan', 'evenement-marwan': 'marwan', 'boutique-evenement-2': 'johnny', 'evenement-johnny': 'johnny',
    'montagne-yalouz': 'yalouz', 'evenement-yalouz': 'yalouz', 'montagne-yanis': 'yanis', 'evenement-yanis': 'yanis' };
  for (const [id, nom] of Object.entries(voulu)) assert.equal(modeleDe(id, FICHIERS), nom, id);
});

test('Modèles 3D : un modèle « sans modèle » n’est pas rangé ; Micka est rangé pour son skin, sans personnage du monde', () => {
  for (const nom of M.sansModele) {
    assert.ok(!FICHIERS.includes(nom), `${nom} ne doit pas être dans ${DOSSIER}`);
    assert.ok(!Object.values(M.personnages).includes(nom), `${nom} ne doit être branché nulle part`);
  }
  assert.deepEqual(M.sansModele, []);
  assert.ok(FICHIERS.includes('micka') && M.enReserve.includes('micka') && !Object.values(M.personnages).includes('micka'));
});

test('Modèles 3D : un personnage a ses six pièces, chacune attachée à son articulation (pivot gardé après l’allègement)', () => {
  for (const nom of new Set([M.joueur, ...Object.values(M.personnages)])) {
    if (lire(nom).j.nodes.some((x) => x.name === 'Hips')) continue; // gabarit à 15 pièces ou squelette : tests suivants
    const { j } = lire(nom), noeud = (n: string) => j.nodes.find((x) => x.name === n);
    for (const piece of PIECES_PERSONNAGE) assert.ok(noeud(piece), `${nom} : pièce ${piece}`);
    const corps = noeud('Body')!;
    for (const piece of PIECES_PERSONNAGE.filter((p) => p !== 'Body')) {
      const n = noeud(piece)!;
      assert.ok((corps.children ?? []).includes(j.nodes.indexOf(n)), `${nom} : ${piece} est attaché au corps`);
      assert.ok(!n.scale && !n.rotation && n.mesh === undefined, `${nom} : ${piece} garde son articulation intacte (ni échelle, ni rotation, maillage dans un nœud enfant)`);
      assert.ok(n.translation, `${nom} : ${piece} a un pivot`);
    }
    // Les pivots : le cou au milieu et plus haut que les épaules, elles-mêmes plus hautes que les hanches ; gauche et droite en miroir.
    const [tete, bg, bd, jg, jd] = ['Head', 'LeftArm', 'RightArm', 'LeftLeg', 'RightLeg'].map((p) => noeud(p)!.translation!);
    assert.ok(Math.abs(tete[0]) < 1e-6 && tete[1] > bg[1] && bg[1] > jg[1] && jg[1] > 0.5, `${nom} : hauteurs des pivots`);
    assert.ok(Math.abs(bg[0] + bd[0]) < 1e-6 && Math.abs(jg[0] + jd[0]) < 1e-6 && bg[0] > jg[0] && jg[0] > 0, `${nom} : pivots en miroir`);
    assert.ok(!j.skins?.length && !j.animations?.length, `${nom} : ni squelette ni animation`);
  }
});

test('Modèles 3D : le mannequin provisoire a les 15 pièces du gabarit, chacune portée par la bonne et sur son articulation', () => {
  assert.equal(M.personnages['club-malik'], 'malik');
  assert.ok(M.enReserve.includes('mannequin-rouge') && M.enReserve.includes('mannequin-bleu'), 'les mannequins restent rangés pour les essais');
  for (const nom of ['mannequin-bleu', 'mannequin-rouge']) {
    const { j } = lire(nom), noeud = (n: string) => j.nodes.find((x) => x.name === n);
    assert.equal(Object.keys(PIECES_ARTICULEES).length, 15);
    for (const [piece, parent] of Object.entries(PIECES_ARTICULEES)) {
      const n = noeud(piece);
      assert.ok(n, `${nom} : pièce ${piece}`);
      assert.ok(!n.scale && !n.rotation && n.mesh === undefined && n.translation, `${nom} : ${piece} garde son articulation intacte`);
      if (parent) assert.ok((noeud(parent)!.children ?? []).includes(j.nodes.indexOf(n)), `${nom} : ${piece} est porté par ${parent}`);
    }
    // Les mesures du gabarit : cuisse 0,42, tibia 0,40, bras 0,28, avant-bras 0,25 ; gauche et droite en miroir.
    const y = (p: string) => noeud(p)!.translation![1], x = (p: string) => noeud(p)!.translation![0];
    assert.ok(Math.abs(y('LeftShin') + 0.42) < 1e-4 && Math.abs(y('LeftFoot') + 0.40) < 1e-4 && Math.abs(y('LeftForeArm') + 0.28) < 1e-4 && Math.abs(y('LeftHand') + 0.25) < 1e-4, `${nom} : longueurs`);
    for (const p of ['Arm', 'Leg']) assert.ok(Math.abs(x('Left' + p) + x('Right' + p)) < 1e-6 && x('Left' + p) > 0, `${nom} : ${p} en miroir`);
    assert.ok(!j.skins?.length && !j.animations?.length, `${nom} : ni squelette ni animation`);
  }
});

/** La limite de poids d'un fichier : modèle à pièces, modèle à squelette, ou personnage important (détail selon le rôle). */
function limiteDe(nom: string): number {
  if (!(lire(nom).j as { skins?: unknown[] }).skins?.length) return M.poidsMax;
  return M.detailles.includes(nom) ? M.poidsMaxDetaille : M.poidsMaxSquelette;
}

test('Modèles 3D : un modèle à squelette a les 15 os du gabarit, sans rotation au repos, et reste sous la limite de son rôle', () => {
  const squelettes = FICHIERS.filter((nom) => (lire(nom).j as { skins?: unknown[] }).skins?.length);
  assert.ok(['eric', 'malik', 'rival', M.joueur].every((n) => squelettes.includes(n)), `modèles à squelette : ${squelettes.join(', ')}`);
  for (const nom of M.detailles) assert.ok(squelettes.includes(nom), `${nom} est dit « détaillé » sans être un modèle à squelette`);
  assert.ok(M.poidsMax < M.poidsMaxSquelette && M.poidsMaxSquelette < M.poidsMaxDetaille);
  for (const nom of squelettes) {
    const { j, octets } = lire(nom) as ReturnType<typeof lire> & { j: { skins?: { joints: number[] }[] } };
    assert.ok(octets <= limiteDe(nom), `${nom} : ${octets} octets`);
    const os = new Set((j.skins as { joints: number[] }[]).flatMap((s) => s.joints));
    // Aucun os n'est tourné au repos, pas seulement les 15 : un os intermédiaire tourné fausserait ceux qu'il porte.
    for (const k of os) assert.ok(!j.nodes[k].rotation && !j.nodes[k].scale, `${nom}, os ${j.nodes[k].name} : ni rotation ni échelle au repos`);
    for (const [piece, parent] of Object.entries(PIECES_ARTICULEES)) {
      const k = j.nodes.findIndex((x, n) => x.name === piece && os.has(n));
      assert.ok(k >= 0, `${nom} : os ${piece}`);
      // Porté par la bonne pièce, directement ou par des os intermédiaires (dos, cou, épaule).
      if (parent) { let p = k, vu = false; for (let n = 0; n < 5 && !vu; n++) { p = j.nodes.findIndex((x) => (x.children ?? []).includes(p)); vu = p >= 0 && j.nodes[p].name === parent; } assert.ok(vu, `${nom} : ${piece} est porté par ${parent}`); }
    }
    assert.ok(!j.animations?.length, `${nom} : aucune animation`);
  }
});

test('Modèles 3D : le casier n° 13 a son corps et sa porte, sur sa charnière', () => {
  assert.ok(estObjetModele('casier-13'));
  assert.ok(!estObjetModele('vestiaire-gardien'));
  const { j } = lire(M.objets['casier-13'].modele);
  for (const piece of PIECES_OBJET) assert.ok(j.nodes.some((n) => n.name === piece), piece);
  const porte = j.nodes.find((n) => n.name === 'Door')!;
  assert.ok(porte.translation && porte.translation[0] > 0.2 && !porte.scale && porte.mesh === undefined, 'la charnière est sur l’arête droite');
  assert.ok(M.objets['casier-13'].ouverture > 1 && M.objets['casier-13'].ouverture < Math.PI);
});

test('Modèles 3D : seules des extensions que le chargeur du jeu sait lire sont exigées', () => {
  const lisibles = ['KHR_mesh_quantization', 'EXT_texture_webp'];
  for (const nom of FICHIERS) {
    const { j } = lire(nom);
    for (const e of j.extensionsRequired ?? []) assert.ok(lisibles.includes(e), `${nom} : extension ${e}`);
    for (const i of j.images ?? []) assert.equal(i.mimeType, 'image/webp', `${nom} : écusson en WebP`);
  }
});

test('Modèles 3D : la hauteur à l’écran est celle des personnages, ou celle réglée pour l’objet', () => {
  assert.equal(hauteurModele('quentin'), REGLES.monde.personnage.hauteur);
  assert.equal(hauteurModele(MODELE_JOUEUR), REGLES.monde.personnage.hauteur);
  assert.equal(hauteurModele('casier-13'), M.objets['casier-13'].hauteur);
  assert.ok(M.objets['casier-13'].hauteur < REGLES.monde.personnage.hauteur, 'le casier ne dépasse pas un personnage');
});

test('Modèles 3D : un lieu ne charge que les modèles de ses personnages', () => {
  const de = (lieu: string) => modelesDuLieu(LIEUX[lieu].objets.map((o) => o.id), FICHIERS);
  assert.deepEqual(de('vestiaire'), ['eric']);
  assert.deepEqual(de('forge'), ['tony']);
  assert.deepEqual(de('club'), ['arbitre-club', 'darius', 'malik']);
  assert.deepEqual(de('ecole'), ['coachdavilutte', 'eric-incognito', 'resul-incognito', 'tony-incognito']);
  assert.deepEqual(de('ile'), ['casier-13', 'coureur', 'jarvis', 'quentin', 'resul', 'rival']);
  assert.deepEqual(modelesDuLieu(['tour-coach', 'papa-ile'], FICHIERS), []);
  assert.deepEqual(modelesDuLieu(['vestiaire-gardien', 'vestiaire-gardien'], FICHIERS), ['eric'], 'pas de doublon');
});

test('Modèles 3D : en marchant, bras et jambes se balancent en opposition ; à l’arrêt, tout revient au repos', () => {
  const A = REGLES.monde.personnage.marche;
  assert.deepEqual(balancement(1, false), {});
  const b = balancement(Math.PI / 2, true);
  assert.ok(Math.abs(b.jambeGauche - A.jambes) < 1e-9 && Math.abs(b.jambeDroite + A.jambes) < 1e-9);
  assert.ok(Math.abs(b.brasGauche + A.bras) < 1e-9 && Math.abs(b.brasDroit - A.bras) < 1e-9, 'le bras part à l’opposé de la jambe du même côté');
  const zero = balancement(0, true);
  for (const v of Object.values(zero)) assert.ok(Math.abs(v) < 1e-9);
  assert.ok(REGLES.monde.modeles.pasPnj > 0);
});

test('Joueur : aventurier ou aventurière selon le choix du début, dans la tenue de l’aventure', () => {
  // SBH Adventure (l'archipel de Saint-Barth, tous les lieux sauf ceux d'une autre aventure) : maillot de bain.
  for (const carte of ['ile', 'montagne', 'sable', 'competition', 'pont-sable', 'evenement', null, undefined]) {
    assert.equal(modeleAventurier('lutteur', carte), 'aventurier-beach', String(carte));
    assert.equal(modeleAventurier('lutteuse', carte), 'aventuriere-beach', String(carte));
  }
  assert.equal(modeleAventurier(undefined, 'ile'), 'aventurier-beach', 'pas encore choisi : l’aventurier');
  assert.equal(modeleAventurier('lutteur', 'newyork'), 'aventurier-sport');
  assert.equal(modeleAventurier('lutteuse', 'newyork'), 'aventuriere-sport');
  assert.equal(M.tenueParAventure.jap, 'base', 'Japan Adventure : la tenue de base');
  assert.equal(M.joueur, modeleAventurier(undefined, null), 'le modèle de repli est celui de l’archipel');
});

test('Joueur : la carte d’un lieu est le lieu de plein air où il se trouve ; chaque tenue a ses deux fichiers', () => {
  assert.equal(carteDuLieu('newyork', LIEUX), 'newyork');
  assert.equal(carteDuLieu('tour', LIEUX), 'newyork', 'dans la Tour, on est toujours à New York');
  assert.equal(carteDuLieu('gare-midtown', LIEUX), 'newyork');
  assert.equal(carteDuLieu('vestiaire', LIEUX), 'ile');
  assert.equal(carteDuLieu('inconnu', LIEUX), 'inconnu');
  assert.equal(carteDuLieu(null, LIEUX), null);
  const aventures = REGLES.hall.aventures.map((a) => a.id);
  assert.ok(M.tenues[M.tenueDefaut] && aventures.includes(M.aventureDefaut));
  for (const [aventure, tenue] of Object.entries(M.tenueParAventure)) assert.ok(aventures.includes(aventure) && M.tenues[tenue], `${aventure} → ${tenue}`);
  for (const [carte, aventure] of Object.entries(M.aventureParCarte)) assert.ok(LIEUX[carte] && !LIEUX[carte].dehors && aventures.includes(aventure), `${carte} → ${aventure}`);
  for (const t of Object.values(M.tenues)) for (const f of [t.lutteur, t.lutteuse]) assert.ok(FICHIERS.includes(f) && M.detailles.includes(f), f);
});

test('tenue du joueur : celle choisie au casier s\'impose partout, la tenue d\'aventure laisse le monde décider (17/12 et 22/12/2026)', () => {
  assert.equal(modeleAventurier('lutteur', 'ile', 'sport'), 'aventurier-sport');
  assert.equal(modeleAventurier('lutteuse', 'newyork', 'beach'), 'aventuriere-beach');
  assert.equal(modeleAventurier('lutteur', 'newyork', 'aventure'), 'aventurier-sport');
  assert.equal(modeleAventurier('lutteur', 'ile', 'aventure'), 'aventurier-beach');
  assert.equal(modeleAventurier('lutteur', 'ile', null), 'aventurier-beach');
  assert.equal(modeleAventurier('lutteuse', 'newyork'), 'aventuriere-sport');
  for (const [casier, tenue] of Object.entries(M.tenueDuCasier)) assert.ok((REGLES.tenues.liste as readonly string[]).includes(casier) && casier !== REGLES.tenues.defaut && M.tenues[tenue], `${casier} → ${tenue}`);
});
