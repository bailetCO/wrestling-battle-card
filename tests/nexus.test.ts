// Le Nexus WBC (Corentin, 16/12/2026) : le monde de la porte Online. Règles : src/moteur/nexus.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { lancementNexus, modeDeDepart, modesDuStand, nexusActif, standOuvert, STANDS_NEXUS } from '../src/moteur/nexus';
import { LIEUX } from '../src/monde/lieux';

const N = REGLES.hall.online.nexus;

test('les stands : 4 ouverts ou presque, les 3 modes à venir et 2 socles réservés, tous en « Bientôt » sauf les modes existants', () => {
  assert.deepEqual(STANDS_NEXUS.map((s) => s.nom), ['Cercle de Poussière', 'Combat de cartes', 'Classement', 'D1 par équipe', 'Main à Main', 'Tapis Libre', 'Ciné-Lutte', 'Prochain mode', 'Prochain mode']);
  assert.equal(nexusActif(), true, 'la porte Online ouvre le Nexus');
  for (const id of ['nexus-stand-main-a-main', 'nexus-stand-tapis-libre', 'nexus-stand-cine-lutte', 'nexus-socle-1', 'nexus-socle-2']) {
    assert.equal(standOuvert(id), false, `${id} : « Bientôt »`);
    assert.equal(modeDeDepart(id), null, `${id} : aucun mode à lancer`);
  }
  for (const s of STANDS_NEXUS) if (s.image) assert.ok(readFileSync(new URL(`../public/ui/nexus/${s.image}.webp`, import.meta.url)).length > 0, `illustration de ${s.nom}`);
});

test('la Place ronde : chaque élément sur l’anneau regarde le socle ; rien ne se chevauche', async () => {
  const { placeSurAnneau, placesNexus } = await import('../src/moteur/nexus');
  assert.deepEqual(placeSurAnneau(0, 10), { x: 0, z: -10, cote: 'sud' }, 'au nord, la porte regarde le sud (le socle)');
  assert.deepEqual(placeSurAnneau(90, 10), { x: 10, z: -0, cote: 'ouest' });
  assert.deepEqual(placeSurAnneau(-90, 10), { x: -10, z: -0, cote: 'est' });
  assert.equal(placeSurAnneau(180, 10).cote, 'nord');
  const P = placesNexus();
  assert.equal(P.find((e) => e.genre === 'vedette')?.nom, 'Cercle de Poussière', 'l’arène principale');
  assert.ok((P.find((e) => e.id === N.sortie.id)?.z ?? 0) > 20, 'la porte du Hall au sud');
  const marge = 0.6, tapis = N.decor.tapis, socle = N.socle;
  for (const [i, a] of P.entries()) {
    for (const b of P.slice(i + 1)) {
      const libre = Math.abs(a.x - b.x) >= (a.l + b.l) / 2 + marge || Math.abs(a.z - b.z) >= (a.p + b.p) / 2 + marge;
      assert.ok(libre, `${a.nom} et ${b.nom} se chevauchent`);
    }
    assert.ok(Math.hypot(a.x, a.z) - Math.max(a.l, a.p) / 2 > tapis.rayon + socle.rayon, `${a.nom} : loin du centre`);
    assert.ok(Math.hypot(a.x, a.z) + Math.max(a.l, a.p) / 2 <= REGLES.monde.rayonIle, `${a.nom} : dans le disque où l’on marche`);
  }
});

test('le combat de cartes : classé (recherche tout de suite), entre amis, contre l’ordinateur', () => {
  const id = 'nexus-stand-cartes';
  assert.deepEqual(modesDuStand(id).map((m) => [m.mode.titre, m.pret]), [['Classé', true], ['Entre amis', true], ['Ordinateur', true]]);
  assert.deepEqual(lancementNexus(id, 'classe'), { ecran: '#amis', direct: true, titre: 'Combat de cartes' });
  assert.equal(lancementNexus(id, 'amis')?.direct, false, 'entre amis : la salle, sans recherche');
  assert.equal(lancementNexus(id, 'ordi')?.ecran, '#rapide', 'l’entraînement contre l’ordinateur');
});

test('Cercle de Poussière : tant que le duel en ligne n’est pas sur main, tout est « Bientôt » et rien ne s’ouvre', () => {
  const id = 'nexus-stand-duel';
  assert.equal(standOuvert(id), false);
  for (const m of modesDuStand(id)) {
    assert.equal(m.pret, false, `${m.mode.titre} est « Bientôt »`);
    assert.equal(lancementNexus(id, m.mode.id), null, `${m.mode.titre} n’ouvre aucun écran`);
  }
  assert.equal(modeDeDepart(id), 'classe', 'la fiche s’ouvre quand même, sur le premier mode, grisé');
});

test('un mode n’ouvre jamais un écran vide ; un stand ou un mode inconnu non plus', () => {
  assert.equal(lancementNexus('nexus-stand-inconnu', 'classe'), null);
  assert.equal(lancementNexus('nexus-stand-cartes', 'inconnu'), null);
  const nav = readFileSync(new URL('../src/page/ecrans/navigation.ts', import.meta.url), 'utf8');
  for (const s of STANDS_NEXUS) for (const m of s.modes) {
    const l = lancementNexus(s.id, m.id);
    if (!l) continue;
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
  for (const b of lieu.objets) assert.ok(Math.hypot(b.porte.x, b.porte.z) < REGLES.monde.rayonIle - 0.5, `${b.nom} : on peut arriver devant`);
  assert.deepEqual(lieu.depart, { x: 0, z: 0 }, 'on apparaît sur le socle du centre');
  const vest = lieu.objets.find((b) => b.id === 'nexus-vestiaire'), regl = lieu.objets.find((b) => b.id === 'nexus-reglages'), bout = lieu.objets.find((b) => b.id === 'nexus-boutique');
  assert.deepEqual(bout?.choix?.map((c) => c.arg), ['objets', 'pieces'], 'Boutique : ses présentoirs');
  assert.deepEqual(vest?.choix?.map((c) => c.action ?? c.ecran), ['tenues', '#personnage'], 'Vestiaire : tenues et personnage');
  assert.deepEqual(regl?.choix?.map((c) => c.action), ['son', 'compte']);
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
