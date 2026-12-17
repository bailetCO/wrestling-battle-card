// Le Nexus WBC (Corentin, 16/12/2026) : le monde de la porte Online. Règles : src/moteur/nexus.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { lancementNexus, modeDeDepart, modesDuStand, nexusActif, standOuvert, STANDS_NEXUS } from '../src/moteur/nexus';
import { LIEUX } from '../src/monde/lieux';

const N = REGLES.hall.online.nexus;

test('quatre stands : combat de cartes, Cercle de Poussière, D1 par équipe, classement', () => {
  assert.deepEqual(STANDS_NEXUS.map((s) => s.nom), ['Combat de cartes', 'Cercle de Poussière', 'D1 par équipe', 'Classement']);
  assert.equal(nexusActif(), true, 'la porte Online ouvre le Nexus');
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

test('le lieu du Nexus : une place à ciel ouvert, ses quatre stands et la porte du Hall, sans arbres', () => {
  const lieu = LIEUX[N.lieu];
  assert.ok(lieu, 'le Nexus est un lieu du monde');
  assert.equal(lieu.decor, 'nexus');
  assert.equal(lieu.limite, null, 'une place à ciel ouvert');
  assert.ok(Math.hypot(N.taille.l / 2, N.taille.p / 2) <= REGLES.monde.rayonIle + 2, 'la place tient dans le disque où l’on marche');
  const ids = lieu.objets.map((b) => b.id);
  for (const s of STANDS_NEXUS) assert.ok(ids.includes(s.id), s.nom);
  const porte = lieu.objets.find((b) => b.id === N.sortie.id);
  assert.deepEqual(porte?.choix?.map((c) => c.action), ['hall'], 'la porte du Hall ramène au Hall');
  for (const b of lieu.objets) {
    assert.ok(Math.abs(b.porte.x) < N.taille.l / 2 - 1 && Math.abs(b.porte.z) < N.taille.p / 2 - 1, `${b.nom} : on peut arriver devant`);
  }
  assert.ok(Math.abs(lieu.depart.x) < N.taille.l / 2 && Math.abs(lieu.depart.z) < N.taille.p / 2, 'on arrive dans la place');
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
