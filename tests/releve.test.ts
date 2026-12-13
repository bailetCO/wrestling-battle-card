import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { dureeAction, poseAction } from '../src/moteur/action-monde';
import { chaineReleve, dureeRetour, enchaineAuSol, etapesReleve, finAppui, finReleve, instantPhrase, instantReleve, mainRendue, placeDebout, planReleve, plusBas, positionsA, positionsDeFin, retourner } from '../src/moteur/releve';
import { POSES_RELEVE } from '../src/monde/poses-releve';

const V = REGLES.monde.releve, A = REGLES.monde.action, DJ = 'double-jambe';
const proche = (a: number, b: number, message?: string) => assert.ok(Math.abs(a - b) < 1e-9, message ?? `${a} ≠ ${b}`);
const DEBOUT = { haut: 0, penche: 0, pieces: {} };
// Une pose clé, posée sur le sol (le départ d'un relevé est la pose où il est vraiment).
const posee = (p: typeof DEBOUT) => ({ ...p, haut: -plusBas(p) });

test('Relevé : sur le dos, six temps : sur le côté, à plat ventre, à quatre pattes, à genoux, un genou et un pied, debout', () => {
  assert.deepEqual(chaineReleve('dos'), ['dos', 'cote', 'ventre', 'quatre-pattes', 'genoux', 'genou-pied', 'debout']);
});

test('Relevé : sur l’adversaire, il s’appuie sur lui pour déplier ses jambes, redresse le haut du corps, puis est debout', () => {
  assert.deepEqual(chaineReleve('sur-adversaire'), ['sur-adversaire', 'appui', 'redresse', 'debout']);
});

test('Relevé : une seule chaîne ; chaque position y entre à sa place et finit debout', () => {
  assert.deepEqual(chaineReleve('cote'), ['cote', 'ventre', 'quatre-pattes', 'genoux', 'genou-pied', 'debout']);
  assert.deepEqual(chaineReleve('ventre'), ['ventre', 'quatre-pattes', 'genoux', 'genou-pied', 'debout']);
  assert.deepEqual(chaineReleve('quatre-pattes'), ['quatre-pattes', 'genoux', 'genou-pied', 'debout']);
  assert.deepEqual(chaineReleve('genoux'), ['genoux', 'genou-pied', 'debout']);
  assert.deepEqual(chaineReleve('genou-pied'), ['genou-pied', 'debout']);
  assert.deepEqual(chaineReleve('debout'), ['debout']);
  assert.deepEqual(chaineReleve('assis'), ['assis', 'genou-pied', 'debout'], 'assis : il ramène un pied sous lui');
  assert.deepEqual(chaineReleve('inconnue'), ['debout'], 'position inconnue : debout');
  for (const p of positionsDeFin()) {
    const c = chaineReleve(p);
    assert.equal(c.at(-1), 'debout', p);
    assert.equal(new Set(c).size, c.length, `${p} : un temps répété`);
    const suite = c.slice(V.positions[p].avant.length);
    assert.deepEqual(suite, V.chaine.slice(V.chaine.indexOf(suite[0])), `${p} : la fin n’est pas la chaîne commune`);
  }
});

test('Relevé : sans adversaire sous lui, celui qui était dessus se relève comme à plat ventre', () => {
  assert.deepEqual(chaineReleve('sur-adversaire', true), chaineReleve('ventre'));
  assert.deepEqual(chaineReleve('dos', true), chaineReleve('dos'), 'les autres positions ne changent pas');
});

test('Relevé : chaque temps a sa durée et sa pose ; les positions des actions sont connues', () => {
  for (const p of positionsDeFin()) for (const id of chaineReleve(p)) {
    assert.ok(V.temps[id] > 0 && V.temps[id] <= 1, `durée du temps ${id}`);
    assert.ok(POSES_RELEVE[id], `pose du temps ${id}`);
    for (const nom of Object.keys(POSES_RELEVE[id].pieces)) assert.ok((A.pieces as readonly string[]).includes(nom), `pièce inconnue : ${nom}`);
  }
  for (const a of Object.values(A.actions)) for (const ph of a.phases) for (const p of [ph.attaquant, ph.defenseur]) assert.ok(V.positions[p], `position inconnue : ${p}`);
  assert.ok(V.appuis.every((id) => chaineReleve('sur-adversaire').includes(id)));
  assert.ok(V.chaine.includes(V.pivot));
});

test('Relevé : les temps se suivent, chacun dure ce que dit le réglage', () => {
  const e = etapesReleve('dos', { debut: 2 });
  assert.equal(e[0].debut, 2);
  e.forEach((x, k) => { proche(x.fin - x.debut, V.temps[x.id]); if (k) proche(x.debut, e[k - 1].fin); });
  proche(finReleve(e), 2 + chaineReleve('dos').reduce((n, id) => n + V.temps[id], 0));
  assert.equal(finReleve([]), 0);
});

test('Relevé : une fois debout, il revient à sa place en marchant ; s’il y est déjà, pas de retour', () => {
  assert.equal(dureeRetour(0), 0);
  proche(dureeRetour(V.retour.vitesse * 2), 2);
  assert.equal(dureeRetour(0.1), V.retour.min, 'jamais moins que le minimum');
  assert.equal(etapesReleve('ventre').at(-1)!.id, 'debout');
  const e = etapesReleve('ventre', { distance: V.retour.vitesse });
  assert.deepEqual(e.slice(-2).map((x) => x.id), ['debout', 'retour']);
  proche(e.at(-1)!.fin - e.at(-1)!.debut, 1);
});

// Les mètres du monde, pour la double jambe : la taille d'un personnage, l'écart entre le joueur debout et la place du
// personnage (leurs deux rayons), et le chemin du personnage pour revenir à sa place (son recul, puis l'avancée de sa pose).
const T = REGLES.monde.personnage.hauteur, ECART = 0.45 + REGLES.monde.rayonPerso;
const RECUL = (A.actions[DJ].poses.at(-1)!.recul + (POSES_RELEVE.dos.avance ?? 0)) * T;

test('Relevé raccourci (Corentin, 10/12/2026) : le joueur reprend la main environ 3 s après le bouton, tout est fini vers 4,5 s', () => {
  // Le joueur reste là où il s'est relevé : il ne fait que le pas qui l'écarte de la place du personnage.
  const plan = planReleve({ attaquant: 'sur-adversaire', defenseur: 'dos' }, { attaquant: ECART, defenseur: RECUL });
  const main = dureeAction(DJ) + plan.main, fin = dureeAction(DJ) + plan.fin;
  assert.ok(main >= 2.8 && main <= 3.2, `le joueur reprend la main à ${main.toFixed(2)} s`);
  assert.ok(fin >= 4.3 && fin <= 4.7, `tout est fini à ${fin.toFixed(2)} s`);
  // Sans devenir saccadé : aucun temps de la chaîne ne dure moins d'un quart de seconde (le premier appui excepté).
  for (const id of [...V.chaine.slice(1), 'appui', 'redresse', 'assis']) assert.ok(V.temps[id] >= 0.25, `${id} : ${V.temps[id]} s`);
});

test('Relevé : le personnage dit sa phrase pendant qu’il se relève (quand il commence à rouler), pas une fois debout', () => {
  const plan = planReleve({ attaquant: 'sur-adversaire', defenseur: 'dos' }, { attaquant: ECART, defenseur: RECUL });
  const quand = instantPhrase(plan);
  proche(quand, finAppui(plan.attaquant)); // l'autre ne pèse plus sur lui : il commence à rouler, et il parle
  proche(quand, plan.defenseur[1].debut);
  assert.equal(plan.defenseur[1].id, 'cote');
  assert.ok(quand < plan.defenseur.find((x) => x.id === 'debout')!.fin && quand < plan.fin, 'bien avant d’être debout');
  assert.ok(plan.fin - quand >= 1.5, 'il a le temps de la dire en se relevant');
  // Personne ne se relève (enchaînement au sol) : pas d'instant.
  assert.equal(instantPhrase(planReleve({ attaquant: 'sur-adversaire', defenseur: 'dos' }, undefined, true)), 0);
});

test('Relevé : le joueur reste là où il s’est relevé, il ne recule plus jusqu’à son point de départ', () => {
  const depart = { x: 0, z: 0 }, perso = { x: 3, z: 0 };
  // Loin de la place du personnage : il ne bouge pas.
  assert.deepEqual(placeDebout({ x: 1.5, z: 0.2 }, depart, perso, 0.9), { x: 1.5, z: 0.2 });
  // Le personnage n'est plus là : il reste où il est, même sur sa place.
  assert.deepEqual(placeDebout({ x: 3, z: 0 }, depart, null, 0.9), { x: 3, z: 0 });
  // Relevé sur la place du personnage (le cas de la double jambe) : juste le pas qu'il faut, vers son point de départ.
  const p = placeDebout({ x: 3, z: 0 }, depart, perso, 0.9);
  proche(p.x, 2.1); proche(p.z, 0);
  proche(Math.hypot(p.x - perso.x, p.z - perso.z), 0.9);
  assert.ok(Math.hypot(p.x - depart.x, p.z - depart.z) > 2, 'il n’est pas revenu à son point de départ');
  // De biais : toujours sur la ligne entre le personnage et son point de départ.
  const q = placeDebout({ x: 2, z: 2 }, { x: 0, z: 0 }, { x: 2, z: 2 }, 1);
  proche(Math.hypot(q.x - 2, q.z - 2), 1); proche(q.x, q.z);
  // Parti de tout près : il ne dépasse jamais son point de départ.
  assert.deepEqual(placeDebout({ x: 3, z: 0 }, { x: 2.5, z: 0 }, perso, 0.9), { x: 2.5, z: 0 });
});

test('Relevé : l’attaquant d’abord ; celui du dessous attend que l’autre ne pèse plus sur lui', () => {
  const plan = planReleve({ attaquant: 'sur-adversaire', defenseur: 'dos' }, { attaquant: 2, defenseur: 1.5 });
  const appui = finAppui(plan.attaquant);
  proche(appui, V.temps['sur-adversaire'] + V.temps.appui);
  assert.deepEqual(plan.defenseur.slice(0, 2).map((e) => e.id), ['dos', 'cote']);
  assert.equal(plan.defenseur[0].debut, 0, 'il s’installe sur le dos tout de suite');
  proche(plan.defenseur[1].debut, appui, 'il ne roule pas avant');
  assert.ok(plan.defenseur[0].fin <= appui);
  assert.ok(finReleve(plan.attaquant) < finReleve(plan.defenseur), 'l’attaquant est debout le premier');
  const debout = (e: { id: string; fin: number }[]) => e.find((x) => x.id === 'debout')!.fin;
  assert.ok(debout(plan.attaquant) < debout(plan.defenseur));
  // Personne sur lui : il n'attend pas.
  const seuls = planReleve({ attaquant: 'debout', defenseur: 'dos' });
  proche(seuls.defenseur[1].debut, seuls.defenseur[0].fin);
});

test('Relevé : le joueur reprend la main dès qu’il est relevé, sans attendre l’autre, et en moins de 4 secondes', () => {
  // De près comme du plus loin possible (la distance du bouton).
  for (const metres of [1, A.distance]) {
    const plan = planReleve({ attaquant: 'sur-adversaire', defenseur: 'dos' }, { attaquant: metres, defenseur: 1.5 });
    proche(plan.main, finReleve(plan.attaquant));
    proche(plan.fin, finReleve(plan.defenseur));
    assert.ok(plan.main < plan.fin);
    const total = dureeAction(DJ) + plan.main;
    assert.ok(total <= 4, `le joueur attend ${total.toFixed(2)} s`);
    assert.ok(dureeAction(DJ) + plan.fin <= 5, `tout dure ${(dureeAction(DJ) + plan.fin).toFixed(2)} s`);
    assert.equal(mainRendue(DJ, total - 0.01, plan), false);
    assert.equal(mainRendue(DJ, total, plan), true);
    assert.equal(mainRendue(DJ, 0, plan), false);
  }
});

test('Relevé : enchaînement au sol : l’attaquant ne se relève pas (aucune action ne le fait aujourd’hui)', () => {
  assert.equal(V.enchainements.length, 0);
  assert.equal(enchaineAuSol(DJ), false);
  V.enchainements.push(DJ);
  try { assert.equal(enchaineAuSol(DJ), true); } finally { V.enchainements.pop(); }
  assert.deepEqual(planReleve({ attaquant: 'sur-adversaire', defenseur: 'dos' }, { attaquant: 1, defenseur: 1 }, true), { attaquant: [], defenseur: [], main: 0, fin: 0 });
});

test('Relevé : la position de chacun selon le moment où l’action s’arrête', () => {
  assert.deepEqual(positionsA(DJ, 0.1), { attaquant: 'debout', defenseur: 'debout' });
  assert.deepEqual(positionsA(DJ, 0.6), { attaquant: 'genou-pied', defenseur: 'debout' });
  assert.deepEqual(positionsA(DJ, 1), { attaquant: 'en-travers', defenseur: 'dessous' });
  assert.deepEqual(positionsA(DJ, dureeAction(DJ)), { attaquant: 'en-travers', defenseur: 'dessous' }, 'à la fin');
  assert.deepEqual(positionsA('inconnue', 1), { attaquant: 'debout', defenseur: 'debout' });
});

test('Relevé : il part de la pose où il est, passe par chaque temps, et finit debout, droit', () => {
  const fin = poseAction(DJ, dureeAction(DJ))!;
  for (const [position, depart] of [['dessous', fin.defenseur], ['en-travers', fin.attaquant]] as const) {
    const e = etapesReleve(position, { distance: 1.5 });
    const d = instantReleve(e, 0, depart, POSES_RELEVE);
    proche(d.pose.penche, depart.penche); proche(d.pose.haut, depart.haut, `${position} : pas de saut au départ`);
    assert.deepEqual(d.pose.pieces, depart.pieces);
    assert.equal(d.etape, e[0].id);
    for (const x of e) if (x.id !== 'retour') {
      const i = instantReleve(e, x.fin - 1e-9, depart, POSES_RELEVE), voulue = POSES_RELEVE[x.id];
      assert.equal(i.etape, x.id);
      assert.ok(Math.abs(Math.abs(i.pose.penche) - Math.abs(voulue.penche)) < 1e-6, `${position} : au temps ${x.id}`);
      for (const [nom, angle] of Object.entries(voulue.pieces)) assert.ok(Math.abs(i.pose.pieces[nom] - angle) < 1e-6, `${x.id} : ${nom}`);
    }
    for (const t of [finReleve(e), finReleve(e) + 3]) {
      const f = instantReleve(e, t, depart, POSES_RELEVE);
      assert.equal(f.fini, true); assert.equal(f.etape, null);
      proche(f.pose.penche, 0); proche(f.pose.haut, 0); proche(f.pose.roule ?? 0, 0); proche(f.pose.avance ?? 0, 0); proche(f.retour, 1);
      assert.ok(Object.values(f.pose.pieces).every((a) => a === 0));
    }
  }
  assert.equal(instantReleve([], 1, DEBOUT, POSES_RELEVE).fini, true, 'rien à faire : fini');
});

test('Relevé : celui qui était sur le dos roule face au sol ; il se relève donc dos à l’autre, et se retourne en revenant', () => {
  const e = etapesReleve('dos', { distance: 1 }), depart = POSES_RELEVE.dos, quand = (id: string) => e.find((x) => x.id === id)!;
  assert.equal(instantReleve(e, quand('cote').fin - 0.01, depart, POSES_RELEVE).demiTour, false, 'jusqu’au côté : sens du départ');
  assert.equal(instantReleve(e, quand('ventre').debut + 0.01, depart, POSES_RELEVE).demiTour, true);
  assert.equal(instantReleve(e, quand('debout').fin - 0.01, depart, POSES_RELEVE).demiTour, true);
  // Sur le côté, la même pose se lit dans les deux sens : pas de saut au pivot.
  const avant = instantReleve(e, quand('cote').fin - 1e-7, depart, POSES_RELEVE).pose, apres = instantReleve(e, quand('ventre').debut + 1e-7, depart, POSES_RELEVE).pose;
  const r = retourner(avant);
  assert.ok(Math.abs(r.penche - apres.penche) < 1e-4 && Math.abs(r.roule! - apres.roule!) < 1e-4 && Math.abs(r.avance! - apres.avance!) < 1e-4 && Math.abs(avant.haut - apres.haut) < 1e-4);
  // À plat ventre au départ : pas de demi-tour.
  const v = etapesReleve('ventre');
  assert.ok(v.every((x) => !instantReleve(v, x.fin - 0.01, POSES_RELEVE.ventre, POSES_RELEVE).demiTour));
});

test('Relevé : à chaque instant le point le plus bas du corps touche le sol : ni pied ni main dessous, personne en l’air', () => {
  const fin = poseAction(DJ, dureeAction(DJ))!;
  const departs: Record<string, typeof DEBOUT> = { dessous: fin.defenseur, 'en-travers': fin.attaquant };
  for (const position of positionsDeFin()) {
    const depart = departs[position] ?? posee(POSES_RELEVE[position]), e = etapesReleve(position, { distance: 1 }), debut1 = e[0].fin;
    for (let t = 0; t <= finReleve(e) + 0.1; t += 1 / 60) {
      const i = instantReleve(e, t, depart, POSES_RELEVE);
      if (i.etape === 'retour') continue; // il marche : un pied se lève
      const bas = i.pose.haut + plusBas(i.pose);
      // Pendant le premier temps, l'écart de la pose de départ (posée par l'action) s'efface.
      assert.ok(Math.abs(bas) < (t < debut1 ? 0.05 : 1e-9), // 0,05 : la pose de fin écarte les bras, ce que ce calcul ne compte pas
        `${position} à ${t.toFixed(2)} s (${i.etape}) : le plus bas est à ${bas.toFixed(3)} taille du sol`);
    }
  }
});

test('Relevé : le mouvement est continu, sans à-coup, pour toutes les positions', () => {
  const fin = poseAction(DJ, dureeAction(DJ))!;
  const departs: Record<string, typeof DEBOUT> = { dessous: fin.defenseur, 'en-travers': fin.attaquant };
  for (const position of positionsDeFin()) {
    const depart = departs[position] ?? posee(POSES_RELEVE[position]), e = etapesReleve(position, { distance: 1.5, attente: 0.75 });
    for (let t = 0; t < finReleve(e); t += 1 / 60) {
      const a = instantReleve(e, t, depart, POSES_RELEVE), b = instantReleve(e, t + 1 / 60, depart, POSES_RELEVE);
      if (a.demiTour !== b.demiTour) continue; // le pivot : la même pose, lue dans l'autre sens (testé plus haut)
      assert.ok(Math.abs(a.pose.penche - b.pose.penche) < 0.12 && Math.abs(a.pose.haut - b.pose.haut) < 0.06 && Math.abs((a.pose.roule ?? 0) - (b.pose.roule ?? 0)) < 0.12 && Math.abs((a.pose.avance ?? 0) - (b.pose.avance ?? 0)) < 0.04,
        `${position} : saut à ${t.toFixed(2)} s (${a.etape})`);
    }
  }
});

test('Relevé : les poses clés ressemblent à ce qu’elles disent', () => {
  const P = POSES_RELEVE, quart = Math.PI / 2;
  proche(P.dos.penche, -quart); proche(P.cote.penche, -quart); proche(P.cote.roule!, quart, 'sur le côté : un quart de tour sur lui-même');
  proche(P.ventre.penche, quart); proche(P['quatre-pattes'].penche, quart);
  // À quatre pattes : les mains sous les épaules, le dos plus haut qu'à plat ventre.
  proche(P['quatre-pattes'].pieces.brasGauche, quart);
  assert.ok(-plusBas(P['quatre-pattes']) > -plusBas(P.ventre) + 0.2);
  // À genoux : le buste droit, les hanches basses, les deux jambes derrière.
  assert.ok(Math.abs(P.genoux.penche) < 0.2 && P.genoux.pieces.jambeGauche < -0.9 && P.genoux.pieces.jambeDroite < -0.9);
  const hanche = (p: typeof DEBOUT) => -plusBas(p) + V.gabarit.hanche * Math.cos(p.penche);
  assert.ok(hanche(P.genoux) < 0.35, 'à genoux : hanches basses');
  // Un genou et un pied : une jambe devant, l'autre derrière, les hanches plus hautes qu'à genoux, plus basses que debout.
  assert.ok(P['genou-pied'].pieces.jambeGauche > 0.3 && P['genou-pied'].pieces.jambeDroite < -0.3);
  assert.ok(hanche(P['genou-pied']) > hanche(P.genoux) && hanche(P['genou-pied']) < hanche(DEBOUT));
  // Appuyé sur l'adversaire : les jambes dépliées (droites sous les hanches), les hanches hautes, les mains plus basses que les épaules.
  const jambe = P.appui.pieces.jambeGauche - P.appui.penche;
  assert.ok(Math.abs(jambe) < 0.4, 'jambes presque droites sous lui');
  assert.ok(hanche(P.appui) > hanche(P['sur-adversaire']) + 0.3, 'les hanches montent');
  assert.ok(P.appui.penche > quart, 'la tête reste en bas');
  assert.ok(P.redresse.penche < P.appui.penche && P.redresse.penche > 0, 'puis il redresse le haut du corps');
  // La fin de la double jambe : l'attaquant « en travers », celui du dessous sur le dos.
  const fin = poseAction(DJ, dureeAction(DJ))!;
  proche(fin.attaquant.penche, P['en-travers'].penche);
  assert.ok(Math.abs(fin.defenseur.penche - P.dessous.penche) < 1e-3);
});

test('Relevé : après la double jambe, celui du dessous se relève d’abord en s’appuyant sur l’autre, qui roule sur le ventre puis repasse à quatre pattes (Corentin, 11/12/2026)', () => {
  assert.deepEqual(chaineReleve('dessous'), ['dessous', 'assis', 'genou-pied', 'debout']);
  assert.deepEqual(chaineReleve('en-travers'), ['en-travers', 'ventre', 'quatre-pattes', 'genoux', 'genou-pied', 'debout']);
  const plan = planReleve({ attaquant: 'en-travers', defenseur: 'dessous' }, { attaquant: 1, defenseur: 1 });
  const quand = (e: typeof plan.attaquant, id: string) => e.find((x) => x.id === id)!;
  assert.equal(plan.defenseur[0].debut, 0);
  // L'attaquant commence à rouler quand l'autre commence à s'asseoir, pas avant.
  proche(quand(plan.attaquant, 'ventre').debut, quand(plan.defenseur, 'assis').debut);
  // Celui du dessous est debout le premier ; le joueur reprend la main quand il est debout à son tour.
  assert.ok(quand(plan.defenseur, 'debout').fin < quand(plan.attaquant, 'debout').fin);
  proche(plan.main, finReleve(plan.attaquant));
  proche(instantPhrase(plan), quand(plan.defenseur, 'assis').debut);
  // Les autres fins d'action ne changent pas : l'attaquant d'abord.
  const autre = planReleve({ attaquant: 'sur-adversaire', defenseur: 'dos' }, { attaquant: 1, defenseur: 1 });
  assert.ok(autre.attaquant[1].debut < autre.defenseur[1].debut);
});
