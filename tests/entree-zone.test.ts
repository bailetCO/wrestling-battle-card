import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import type { Batiment } from '../src/moteur/monde';
import { arriverZone, aUneZone, avancerZone, jaugeZone, porteSousLesPieds, zoneMontree, zoneVide, type EtatZone } from '../src/moteur/entree-zone';
import { LIEUX } from '../src/monde/lieux';

const Z = REGLES.monde.zoneEntree;
const el = (id: string, x: number, z: number, plus: Partial<Batiment> = {}): Batiment => ({ id, nom: id, ecran: null, x, z: z - 2, l: 4, p: 4, h: 3, porte: { x, z }, ...plus });
const forge = el('forge', 0, 0, { interieur: 'forge' }), club = el('club', 20, 0, { interieur: 'club' });
const pont = el('pont', 0, 10, { vers: { lieu: 'pont', objet: 'x' } }), panneau = el('quetes', 10, 10);
const TOUS = [forge, club, pont, panneau];
// Le joueur reste `s` secondes au même endroit, image par image.
const rester = (e: EtatZone, pos: { x: number; z: number }, s: number, fige = false) => {
  let entrer: string | null = null;
  for (let t = 0; t < s - 1e-9 && !entrer; t += 1 / 60) ({ etat: e, entrer } = avancerZone(e, pos, TOUS, 1 / 60, fige));
  return { etat: e, entrer };
};

test('Zone d’entrée : seules les portes des bâtiments et les sorties des salles en ont une', () => {
  assert.equal(aUneZone(forge), true);
  assert.equal(aUneZone({ sortie: true }), true);
  assert.equal(aUneZone(pont), false, 'un pont garde son bouton « Traverser »');
  assert.equal(aUneZone(panneau), false);
  assert.equal(porteSousLesPieds({ x: 0.5, z: 0.5 }, TOUS)?.id, 'forge');
  assert.equal(porteSousLesPieds({ x: 0, z: Z.rayon + 0.1 }, TOUS), null, 'hors du rond');
  assert.equal(porteSousLesPieds({ x: 0, z: 10 }, TOUS), null, 'devant un pont : pas de zone');
  assert.ok(Z.rayon < REGLES.monde.distancePorte, 'le rond est plus petit que la distance où le bouton apparaît');
});

test('Zone d’entrée : la jauge se remplit en une seconde environ, puis le joueur entre', () => {
  assert.ok(Z.duree >= 0.8 && Z.duree <= 1.5);
  const moitie = rester(zoneVide(), { x: 0, z: 0.3 }, Z.duree / 2);
  assert.equal(moitie.entrer, null);
  assert.equal(moitie.etat.porte, 'forge');
  assert.ok(Math.abs(jaugeZone(moitie.etat) - 0.5) < 0.05, `à mi-temps, la jauge est à moitié : ${jaugeZone(moitie.etat)}`);
  const fin = rester(moitie.etat, { x: 0, z: 0.3 }, Z.duree);
  assert.equal(fin.entrer, 'forge');
  assert.equal(jaugeZone(fin.etat), 0, 'la jauge repart de zéro');
});

test('Zone d’entrée : si le joueur sort du rond, la jauge retombe ; une fenêtre ouverte l’arrête', () => {
  const dedans = rester(zoneVide(), { x: 0, z: 0 }, Z.duree * 0.8).etat;
  const dehors = rester(dedans, { x: 0, z: 5 }, 0.1);
  assert.equal(dehors.entrer, null);
  assert.ok(jaugeZone(dehors.etat) < jaugeZone(dedans), 'elle retombe');
  assert.equal(jaugeZone(rester(dedans, { x: 0, z: 5 }, Z.duree).etat), 0, 'jusqu’à zéro');
  assert.equal(rester(dedans, { x: 0, z: 5 }, Z.duree).etat.porte, null);
  // Revenu dans le rond, il faut de nouveau tout le temps.
  assert.equal(rester(rester(dedans, { x: 0, z: 5 }, Z.duree).etat, { x: 0, z: 0 }, Z.duree * 0.9).entrer, null);
  // Une fenêtre ouverte (joueur figé) : rien ne se remplit.
  assert.equal(rester(zoneVide(), { x: 0, z: 0 }, Z.duree * 3, true).entrer, null);
  // Passer d'une porte à une autre : la jauge ne se transmet pas.
  const autre = avancerZone({ porte: 'forge', charge: Z.duree * 0.9, desarmee: null }, { x: 20, z: 0 }, TOUS, 1 / 60);
  assert.equal(autre.entrer, null); assert.equal(autre.etat.porte, 'club'); assert.ok(jaugeZone(autre.etat) < 0.1);
});

test('Zone d’entrée : en sortant d’un bâtiment, sa porte ne se réarme que quand le joueur s’en est éloigné une fois', () => {
  const arrivee = arriverZone({ x: 0, z: 1.2 }, TOUS); // posé juste devant la porte, comme après « Sortir »
  assert.equal(arrivee.desarmee, 'forge');
  assert.equal(zoneMontree(arrivee, forge), null, 'le rond n’est pas montré tant qu’elle est désarmée');
  const reste = rester(arrivee, { x: 0, z: 0.2 }, Z.duree * 3);
  assert.equal(reste.entrer, null, 'il ne rentre pas aussitôt, même sur le rond');
  assert.equal(jaugeZone(reste.etat), 0);
  // Une autre porte, elle, marche tout de suite.
  assert.equal(rester(arrivee, { x: 20, z: 0 }, Z.duree + 0.1).entrer, 'club');
  // Il s'éloigne (plus loin que le rond et sa marge), puis revient : la zone est réarmée.
  const loin = avancerZone(reste.etat, { x: 0, z: Z.rayon + Z.margeRearme + 0.2 }, TOUS, 1 / 60).etat;
  assert.equal(loin.desarmee, null);
  assert.equal(zoneMontree(loin, forge), 'forge');
  assert.equal(rester(loin, { x: 0, z: 0.2 }, Z.duree + 0.1).entrer, 'forge');
  // Arrivé loin de toute porte : rien de désarmé.
  assert.equal(arriverZone({ x: 50, z: 50 }, TOUS).desarmee, null);
});

test('Zone d’entrée : dans le vrai monde, on arrive toujours désarmé devant la porte qu’on vient de passer', () => {
  let portes = 0;
  for (const lieu of Object.values(LIEUX)) {
    for (const b of lieu.objets.filter((o) => o.interieur)) {
      const salle = LIEUX[b.interieur!];
      if (!salle) continue;
      portes++;
      // Entrer : on arrive au point de départ de la salle. Si la sortie est sous les pieds, elle est désarmée.
      const sortie = salle.objets.find((o) => o.sortie);
      assert.ok(sortie, `${salle.id} : une sortie`);
      const dedans = arriverZone(salle.depart, salle.objets);
      if (porteSousLesPieds(salle.depart, salle.objets)) assert.equal(dedans.desarmee, sortie!.id, `${salle.id} : la sortie est désarmée à l’arrivée`);
      assert.equal(rester(dedans, salle.depart, 0).entrer, null);
      let e = dedans, sorti: string | null = null;
      for (let k = 0; k < 180 && !sorti; k++) ({ etat: e, entrer: sorti } = avancerZone(e, salle.depart, salle.objets, 1 / 60));
      assert.equal(sorti, null, `${salle.id} : on ne ressort pas tout seul en restant où l’on arrive`);
      // Sortir : on est posé 1,2 m devant la porte du bâtiment (scene.ts, agir).
      const dx = b.porte.x - b.x, dz = b.porte.z - b.z, d = Math.hypot(dx, dz) || 1;
      const devant = { x: b.porte.x + (dx / d) * 1.2, z: b.porte.z + (dz / d) * 1.2 };
      // Un bâtiment du Nexus ouvre d'abord sa fenêtre (« Actions rapides » / « Entrer ») : il n'a pas de zone d'entrée.
      if (b.choix?.length) assert.equal(arriverZone(devant, lieu.objets).desarmee, null, `${b.id} : pas de zone, sa fenêtre s'ouvre`);
      else assert.equal(arriverZone(devant, lieu.objets).desarmee, b.id, `${b.id} : désarmée quand on en sort`);
    }
  }
  assert.ok(portes >= 5, `${portes} bâtiments où l’on entre`);
});
