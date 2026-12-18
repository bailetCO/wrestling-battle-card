// Monde ouvert, étape 1 (socle) : déplacement du personnage au doigt, sans affichage.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EVENEMENT_NEMEA, EVENEMENT_NOEL, REGLES } from '../src/moteur/config';
import { avancer, ecartAngle, intention, nouveauPersonnage, placeCamera, rapprocher, rapprocherZoom, resterSurIle, zoomVoulu, decalageVue, decorDuLieu, collisionner as heurter, avancerSurIle as marcher, bordDe as bordDuLieu } from '../src/moteur/monde';

const R = REGLES.monde;
const proche = (a: number, b: number, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} ≠ ${b}`);

test('un simple appui (glissement trop court) ne fait pas bouger', () => {
  assert.equal(intention(R.glisserMin - 1, 0).vitesse, 0);
  const p = avancer(nouveauPersonnage(), 3, 2, 0.05);
  assert.deepEqual([p.x, p.z, p.vitesse], [0, 0, 0]);
});

test('petit glissement = marche, grand glissement = course, jamais plus vite que la course', () => {
  proche(intention(R.glisserMin, 0).vitesse, R.vitesseMarche);
  proche(intention(R.glisserCourse, 0).vitesse, R.vitesseCourse);
  proche(intention(R.glisserCourse * 5, 0).vitesse, R.vitesseCourse);
  const milieu = intention((R.glisserMin + R.glisserCourse) / 2, 0).vitesse;
  assert.ok(milieu > R.vitesseMarche && milieu < R.vitesseCourse);
});

test('glisser vers le haut de l\'écran fait aller vers le nord (z diminue), vers la droite vers l\'est', () => {
  const haut = avancer(nouveauPersonnage(), 0, -100, 0.1);
  assert.ok(haut.z < 0);
  proche(haut.x, 0);
  proche(haut.z, -R.vitesseCourse * 0.1);
  const droite = avancer(nouveauPersonnage(), 100, 0, 0.1);
  assert.ok(droite.x > 0);
});

test('lâcher le doigt arrête le personnage', () => {
  const p = avancer(avancer(nouveauPersonnage(), 100, 0, 0.1), 0, 0, 0.1);
  assert.equal(p.vitesse, 0);
  proche(p.x, R.vitesseCourse * 0.1);
});

test('le personnage reste sur l\'île, à la marge du bord de l\'eau', () => {
  let p = nouveauPersonnage();
  for (let i = 0; i < 400; i++) p = avancer(p, 100, 0, R.pasMax);
  proche(Math.hypot(p.x, p.z), R.rayonIle - R.margeBord, 1e-6);
  assert.deepEqual(resterSurIle({ x: 1, z: 2 }), { x: 1, z: 2 });
});

test('un temps d\'image très long (téléphone qui rame) est coupé à pasMax', () => {
  const p = avancer(nouveauPersonnage(), 100, 0, 5);
  proche(p.x, R.vitesseCourse * R.pasMax);
  assert.equal(avancer(nouveauPersonnage(), 100, 0, -1).x, 0);
});

test('le personnage se tourne vers où il va, sans dépasser rotationMax par seconde', () => {
  // Départ face au sud (angle 0), on part vers le nord : demi-tour de π.
  const p = avancer(nouveauPersonnage(), 0, -100, 0.05);
  proche(Math.abs(p.angle), R.rotationMax * 0.05);
  let q = nouveauPersonnage();
  for (let i = 0; i < 20; i++) q = avancer(q, 100, 0, 0.05); // vers l'est
  proche(q.angle, Math.PI / 2);
  proche(ecartAngle(3, -3), 2 * Math.PI - 6);
});

test('caméra : derrière et au-dessus du personnage, elle le rattrape en douceur sans le dépasser', () => {
  assert.deepEqual(placeCamera({ x: 2, z: 3 }), { x: 2, y: R.camera.hauteur, z: 3 + R.camera.recul });
  const v = rapprocher(0, 10, 0.05);
  assert.ok(v > 0 && v < 10);
  assert.ok(rapprocher(0, 10, 10) <= 10);
  assert.equal(rapprocher(4, 4, 0.05), 4);
});

// ---------- Étape 2 : l'Île principale ----------
import { avancerSurIle, batimentProche, collisionner, dansUnBatiment, type Batiment } from '../src/moteur/monde';
import { BATIMENTS, DEPART } from '../src/monde/ile-principale';
import { LIEUX } from '../src/monde/lieux';
import { themeFenetre, MATIERES_FENETRE, EXPRESSIONS_MONDE, EXPRESSIONS_SUITE, HUMEURS_BASE, HUMEURS_MONDE, HUMEURS_SUITE, humeurDuTexte, humeurMontree, couleursBulle, couleursJoueur, lireAvatar, lireStyleBulles, selonAvatar, nomEtRole, duoDe, lireRencontres, dejaRencontre } from '../src/moteur/monde';
import { existsSync, readdirSync } from 'node:fs';
import { verbeDe, bordDe } from '../src/moteur/monde';
import { dansSommet, distanceRivage, sentiersDuTerrain, surTerre } from '../src/moteur/relief';

const bloc: Batiment = { id: 'b', nom: 'Bloc', ecran: '#x', x: 0, z: 0, l: 4, p: 2, h: 3, porte: { x: 0, z: 2.1 } };
const rond: Batiment = { id: 'r', nom: 'Rond', ecran: '#y', x: 10, z: 0, l: 4, p: 4, h: 3, rond: true, porte: { x: 10, z: 3 } };

test('le personnage ne traverse pas une maison : il est repoussé par le mur le plus proche', () => {
  const p = collisionner({ x: 0.2, z: 0.9 }, [bloc]); // tout près du mur sud
  proche(p.x, 0.2);
  proche(p.z, 1 + R.rayonPerso);
  const q = collisionner({ x: 1.9, z: 0 }, [bloc]); // tout près du mur est
  proche(q.x, 2 + R.rayonPerso);
  assert.deepEqual(collisionner({ x: 5, z: 5 }, [bloc]), { x: 5, z: 5 }); // loin : rien ne change
});

test('une maison ronde (kiosque) repousse aussi le personnage', () => {
  const p = collisionner({ x: 11, z: 0 }, [rond]);
  proche(Math.hypot(p.x - 10, p.z), 2 + R.rayonPerso, 1e-9);
});

test('en marchant droit vers une maison, on s\'arrête contre le mur sans entrer', () => {
  let p = { ...nouveauPersonnage(), x: 0, z: 6 };
  for (let i = 0; i < 60; i++) p = avancerSurIle(p, 0, -100, 0.05, [bloc]);
  proche(p.z, 1 + R.rayonPerso, 1e-6);
});

test('la bulle « Entrer » : seulement près d\'une porte, et la porte la plus proche gagne', () => {
  assert.equal(batimentProche({ x: 0, z: 2.5 }, [bloc, rond])?.id, 'b');
  assert.equal(batimentProche({ x: 0, z: 2.1 + R.distancePorte + 0.1 }, [bloc]), null);
  const deux = [bloc, { ...bloc, id: 'c', porte: { x: 1, z: 2.1 } }];
  assert.equal(batimentProche({ x: 0.9, z: 2.1 }, deux)?.id, 'c');
});

test('Île principale : chaque maison est sur l\'île, a un nom, et sa porte est atteignable', () => {
  const ids = new Set<string>();
  for (const b of BATIMENTS) {
    assert.ok(!ids.has(b.id), `id en double : ${b.id}`); ids.add(b.id);
    assert.ok(b.nom.length > 0);
    // Sur la terre : chaque coin d'une maison ; un pont, un quai ou un bateau touchent la côte.
    const T = LIEUX.ile.terrain!, quai = !!b.vers || b.id.startsWith('port');
    if (quai) assert.ok(distanceRivage(T, b.x, b.z) > -1, `${b.id} est au large`);
    else for (const kx of [-1, 1]) for (const kz of [-1, 1]) assert.ok(distanceRivage(T, b.x + kx * b.l / 2, b.z + kz * b.p / 2) > 0.5, `${b.id} déborde de l'île`);
    assert.equal(dansSommet(T, b.x, b.z, 1), false, `${b.id} est dans un sommet`);
    const porte = collisionner(b.porte, BATIMENTS, T);
    proche(porte.x, b.porte.x, 1e-9); // la porte n'est dans aucune maison
    proche(porte.z, b.porte.z, 1e-9);
    // Le rocher du bunker et son entrée sont au même endroit : l'un remplace l'autre (src/moteur/corentin.ts).
    const paire: string[] = [REGLES.corentin.bunker.rocher, REGLES.corentin.bunker.entree];
    const presents = BATIMENTS.filter((o) => o.id === b.id || !paire.includes(o.id) || !paire.includes(b.id));
    assert.equal(batimentProche(b.porte, presents)?.id, b.id, `la porte de ${b.id} ouvre ${b.id}`);
  }
});

test('lieux : chaque élément mène quelque part (écran existant, intérieur existant, sortie ou dialogue)', () => {
  const ECRANS = ['#club', '#profil', '#quetes', '#recompenses', '#boutique', '#collection', '#fusion', '#pass', '#personnage', '#histoire', '#photo', '#legal', '#support', '#regles', '#tutoriel', '#arene', '#tournoi-noel', '#tournois', '#championnat', '#classement', '#saison', '#amis', '#social', '#challenges'];
  const tous = Object.values(LIEUX).flatMap((l) => l.objets);
  for (const c of tous.flatMap((b) => b.choix ?? [])) {
    assert.ok(c.nom.length > 0 && (c.ecran || c.action), `choix « ${c.nom} » : ni écran ni action`);
    if (c.ecran) assert.ok(ECRANS.includes(c.ecran), `choix « ${c.nom} » → ${c.ecran}`);
    assert.ok(!c.partie || c.ecran, `choix « ${c.nom} » : une partie sans écran`);
  }
  for (const lieu of Object.values(LIEUX)) for (const b of lieu.objets) {
    if (b.ecran) assert.ok(ECRANS.includes(b.ecran), `${b.id} → ${b.ecran}`);
    if (b.interieur) assert.ok(LIEUX[b.interieur], `${b.id} → intérieur ${b.interieur}`);
    if (b.vers) assert.ok(LIEUX[b.vers.lieu]?.objets.some((o) => o.id === b.vers!.objet), `${b.id} → passage vers ${b.vers.lieu}/${b.vers.objet}`);
    assert.ok(b.ecran || b.interieur || b.sortie || b.vers || b.dialogue || b.choix?.length || b.id === 'port', `${b.id} ne mène nulle part`);
    assert.ok(verbeDe(b).length > 0);
  }
});

test('intérieurs : une sortie qui ramène devant le bon bâtiment, des éléments entre les murs, des portes atteignables', () => {
  for (const lieu of Object.values(LIEUX)) {
    if (!lieu.limite) continue;
    if (lieu.decor !== 'pont') { // un pont n'a pas de sortie : ses deux bouts sont des passages (tests/ponts.test.ts)
      assert.equal(lieu.objets.filter((b) => b.sortie).length, 1, `${lieu.id} : une sortie`);
      const dehors = LIEUX[lieu.dehors!.lieu].objets.find((b) => b.id === lieu.dehors!.objet);
      assert.equal(dehors?.interieur, lieu.id);
    }
    for (const b of lieu.objets) {
      assert.ok(Math.abs(b.x) + b.l / 2 <= lieu.limite.l / 2 + 1e-9 && Math.abs(b.z) + b.p / 2 <= lieu.limite.p / 2 + 1e-9, `${lieu.id}/${b.id} dépasse les murs`);
      const porte = collisionner(b.porte, lieu.objets, lieu.limite);
      proche(porte.x, b.porte.x, 1e-9); proche(porte.z, b.porte.z, 1e-9);
      // L'ascenseur des chambres de la tour, fermé ou ouvert, est au même endroit : l'un remplace l'autre (src/moteur/tour.ts).
      const paireTour: string[] = [REGLES.tour.chambre.porte.id, REGLES.tour.chambre.porte.ferme];
      assert.equal(batimentProche(b.porte, lieu.objets.filter((o) => o.id === b.id || !paireTour.includes(o.id) || !paireTour.includes(b.id)))?.id, b.id, `${lieu.id} : la porte de ${b.id}`);
    }
    assert.deepEqual(collisionner(lieu.depart, lieu.objets, lieu.limite), lieu.depart);
    assert.equal(batimentProche(lieu.depart, lieu.objets), null, `${lieu.id} : départ loin de toute bulle`);
  }
});

test('intérieur : on ne traverse pas les murs, et on marche sur un tapis', () => {
  const club = LIEUX.club;
  const p = collisionner({ x: 50, z: -50 }, club.objets, club.limite);
  proche(p.x, club.limite!.l / 2 - R.rayonPerso); proche(p.z, -club.limite!.p / 2 + R.rayonPerso);
  const tapis = club.objets.find((b) => b.plat && !b.sortie)!;
  assert.deepEqual(collisionner({ x: tapis.x, z: tapis.z }, club.objets, club.limite), { x: tapis.x, z: tapis.z });
});

test('Île principale : le départ est libre et ne touche aucune porte', () => {
  assert.deepEqual(collisionner(DEPART, BATIMENTS, LIEUX.ile.terrain), DEPART);
  assert.equal(batimentProche(DEPART, BATIMENTS), null);
});

// ---------- Refonte « tout dans le monde », étape A : la fenêtre d'interaction ----------
import { affichageMonde, choixDe, ouvreFenetre } from '../src/moteur/monde';

test('fenêtre : une porte et un paillasson agissent tout de suite, tout le reste ouvre une fenêtre', () => {
  assert.equal(ouvreFenetre({ ...bloc, interieur: 'club' }), false);
  assert.equal(ouvreFenetre({ ...bloc, sortie: true }), false);
  assert.equal(ouvreFenetre(bloc), true);
  assert.equal(ouvreFenetre({ ...bloc, ecran: null, dialogue: { qui: 'A', texte: 'B' } }), true);
});

test('fenêtre : les choix d\'un élément sont sa liste, sinon un seul choix vers son écran ; un simple dialogue n\'en a pas', () => {
  assert.deepEqual(choixDe({ ...bloc, verbe: 'Acheter' }), [{ nom: 'Acheter', ecran: '#x' }]);
  assert.deepEqual(choixDe(bloc), [{ nom: 'Ouvrir', ecran: '#x' }]);
  const liste = [{ nom: 'Un', ecran: '#a' }, { nom: 'Deux', ecran: '#b' }];
  assert.deepEqual(choixDe({ ...bloc, choix: liste }), liste);
  assert.deepEqual(choixDe({ ...bloc, ecran: null, dialogue: { qui: 'A', texte: 'B' } }), []);
  assert.deepEqual(choixDe({ ...bloc, interieur: 'club' }), []);
});

test('fenêtre : dans tous les lieux, chaque élément relié à un écran propose au moins un choix', () => {
  for (const lieu of Object.values(LIEUX)) for (const b of lieu.objets) {
    if (b.ecran && ouvreFenetre(b)) assert.ok(choixDe(b).length > 0, `${lieu.id}/${b.id}`);
    for (const c of choixDe(b)) assert.ok(c.nom.length > 0 && (c.ecran?.startsWith('#') || !!c.action) && !(c.ecran && c.action), `${lieu.id}/${b.id}`);
  }
});

test('affichage : une section s\'ouvre dans la fenêtre, le retour à l\'accueil ramène au monde, un combat prend tout l\'écran', () => {
  assert.equal(affichageMonde('#monde', false), 'monde');
  assert.equal(affichageMonde('', false), 'monde');
  assert.equal(affichageMonde('#', false), 'monde');
  assert.equal(affichageMonde('#collection', false), 'fenetre');
  assert.equal(affichageMonde('#boutique', false), 'plein', 'la boutique Prime Time aussi (étape 5, 18/12/2026)');
  assert.equal(affichageMonde('#menu', false), 'plein', 'les modes de cartes ne se posent plus sur le monde (17/12/2026)');
  assert.equal(affichageMonde('#accueil', false), 'plein', 'le menu principal non plus');
  assert.equal(affichageMonde('#arene', true), 'plein');
  assert.equal(affichageMonde('#monde', true), 'plein');
});

import { alertesMonde, choixDisponibles, cibleAlerte, etiquetteSousBoutons, etiquettesSerrees, largeurEtiquette, piecesEnVol } from '../src/moteur/monde';

test('Boîte aux lettres : elle donne le cadeau du jour, et ne le propose plus une fois pris', () => {
  const boite = LIEUX.ile.objets.find((b) => b.id === 'lettres')!;
  assert.deepEqual(choixDisponibles(boite, { cadeau: true, aOuvrir: 0 }).map((c) => c.action), ['cadeau']);
  assert.deepEqual(choixDisponibles(boite, { cadeau: false, aOuvrir: 3 }), []);
  // Un choix vers une section reste toujours proposé.
  assert.equal(choixDisponibles(bloc, { cadeau: false, aOuvrir: 0 }).length, 1);
});

test('alertes : rien à récupérer, aucun signe', () => {
  for (const id of Object.keys(LIEUX)) assert.deepEqual(alertesMonde({ cadeau: false, aOuvrir: 0 }, LIEUX, id), []);
});

test('alertes : le cadeau du jour s\'annonce sur la Boîte aux lettres', () => {
  assert.deepEqual(alertesMonde({ cadeau: true, aOuvrir: 0 }, LIEUX, 'ile'), ['lettres']);
});

test('alertes : des récompenses à ouvrir s\'annoncent sur le Coffre, et sur la porte du Vestiaire vue de l\'île', () => {
  assert.deepEqual(alertesMonde({ cadeau: false, aOuvrir: 2 }, LIEUX, 'vestiaire'), ['vestiaire-coffre']);
  assert.deepEqual(alertesMonde({ cadeau: false, aOuvrir: 2 }, LIEUX, 'ile'), ['vestiaire']);
  assert.deepEqual(alertesMonde({ cadeau: true, aOuvrir: 2 }, LIEUX, 'ile').sort(), ['lettres', 'vestiaire']);
  assert.deepEqual(alertesMonde({ cadeau: true, aOuvrir: 2 }, LIEUX, 'club'), []);
});

test('Coffre du Vestiaire : il ouvre les récompenses sur place, et ne propose rien quand il est vide', () => {
  const coffre = LIEUX.vestiaire.objets.find((b) => b.id === 'vestiaire-coffre')!;
  assert.deepEqual(choixDisponibles(coffre, { cadeau: false, aOuvrir: 2 }).map((c) => c.action), ['recompenses']);
  assert.deepEqual(choixDisponibles(coffre, { cadeau: true, aOuvrir: 0 }), []);
  assert.equal(coffre.ecran, null); // plus de liste à part : tout s'ouvre dans le monde
});

test('pièces en vol : aucune sans gain, au moins quelques-unes pour un petit gain, jamais trop', () => {
  const R = REGLES.monde.recompense;
  assert.equal(piecesEnVol(0), 0);
  assert.equal(piecesEnVol(-5), 0);
  assert.equal(piecesEnVol(1), R.piecesMin);
  assert.equal(piecesEnVol(R.parPiece * (R.piecesMin + 2)), R.piecesMin + 2);
  assert.equal(piecesEnVol(100000), R.piecesMax);
});

// ---------- Étape B2-B3 : personnages de la place, des maisons, marchands ----------
test('Défi du jour : proposé tant qu\'il n\'est pas réussi, signalé tant qu\'il n\'est pas tenté', () => {
  const defi = BATIMENTS.find((b) => b.id === 'defi')!;
  const e = { cadeau: false, aOuvrir: 0 };
  assert.equal(choixDisponibles(defi, { ...e, defi: 'neuf' }).length, 1);
  assert.equal(choixDisponibles(defi, { ...e, defi: 'encours' }).length, 1);
  assert.equal(choixDisponibles(defi, { ...e, defi: 'fait' }).length, 0);
  assert.equal(choixDisponibles(defi, { ...e, defi: 'ferme' }).length, 0);
  assert.ok(alertesMonde({ ...e, defi: 'neuf' }, LIEUX, 'ile').includes('defi'));
  assert.ok(!alertesMonde({ ...e, defi: 'encours' }, LIEUX, 'ile').includes('defi'));
  assert.ok(!alertesMonde({ ...e, defi: 'fait' }, LIEUX, 'ile').includes('defi'));
});

test('marchand d\'événement : son stand n\'est proposé que pendant l\'événement', () => {
  const m = LIEUX.boutique.objets.find((b) => b.id === 'boutique-evenement')!;
  const e = { cadeau: false, aOuvrir: 0 };
  assert.deepEqual(choixDisponibles(m, e), []);
  assert.deepEqual(choixDisponibles(m, { ...e, evenements: ['noel'] }).map((c) => c.nom), ['Marché de Noël']);
  assert.equal(choixDisponibles(m, { ...e, evenements: ['noel', 'nemea'] }).length, 2);
});

test('Boutique : quatre marchands, chacun ouvre un rayon différent de la boutique', () => {
  const marchands = LIEUX.boutique.objets.filter((b) => b.dialogue && !b.id.startsWith('boutique-evenement') && !b.id.startsWith('tour-lutteur')); // le lutteur de la tour n'est pas un marchand
  assert.equal(marchands.length, 4);
  // Un rayon : une partie de la page Boutique, ou (étape C) son présentoir posé sur le monde.
  const rayons = marchands.flatMap((b) => choixDe(b).map((c) => c.partie ?? c.arg ?? c.action));
  assert.ok(rayons.every((r) => !!r));
  assert.equal(new Set(rayons).size, rayons.length);
});

test('Stand d\'événement : deux forains côte à côte, qui proposent la même chose', () => {
  const forains = LIEUX.boutique.objets.filter((b) => b.id.startsWith('boutique-evenement'));
  assert.equal(forains.length, 2);
  assert.deepEqual(choixDe(forains[0]), choixDe(forains[1]));
  assert.ok(forains.every((b) => b.dialogue), 'ce sont des personnages');
  assert.ok(Math.hypot(forains[0].x - forains[1].x, forains[0].z - forains[1].z) < 2.5, 'ils se tiennent côte à côte');
});

test('Stand d\'événement : les deux forains parlent d\'une seule voix (une fenêtre « Marwan et Johnny », un buste de chaque côté)', () => {
  const forains = LIEUX.boutique.objets.filter((b) => b.id.startsWith('boutique-evenement'));
  const duo = duoDe(forains[0].id);
  assert.ok(duo);
  assert.equal(duo, duoDe(forains[1].id), 'le même duo pour les deux');
  assert.equal(duo!.nom, 'Marwan et Johnny');
  assert.deepEqual(duo!.noms, ['Marwan', 'Johnny'], 'chaque nom s’écrit sous son illustration');
  for (const d of REGLES.monde.duos) for (const n of d.noms) assert.ok(d.nom.includes(n), `${n} dans le nom commun`);
  assert.deepEqual(duo!.ids, forains.map((b) => b.id), 'Marwan à gauche, Johnny à droite');
  assert.equal(forains[0].dialogue!.texte, forains[1].dialogue!.texte, 'la même phrase quand le stand est fermé');
  assert.equal(duoDe('boutique-boosters'), null, 'un marchand seul garde sa fenêtre');
  for (const d of REGLES.monde.duos) for (const id of d.ids) assert.ok(Object.values(LIEUX).some((l) => l.objets.some((b) => b.id === id)), `duo : ${id} n'existe pas`);
});

test('Maison du club : le Tapis n\'ouvre que Mon équipe ; la Collection entière est aux Casiers', () => {
  const tapis = LIEUX.club.objets.find((b) => b.id === 'club-tapis')!;
  // Étape C : « Mon équipe » s'ouvre sur le monde (le tapis de l'équipe), plus dans l'ancienne page.
  // Le combat au chrono à deux (essai, 11/12/2026) : un second choix, réservé à l'administrateur (événement « tapis-ami »).
  assert.deepEqual(choixDe(tapis).map((c) => [c.action, c.ecran, c.evenement]), [['equipe', undefined, undefined], [undefined, '#amis', 'tapis-ami']]);
  assert.deepEqual(choixDisponibles(tapis, { cadeau: false, aOuvrir: 0 }).map((c) => c.action), ['equipe'], 'un joueur ne voit que Mon équipe');
  assert.equal(choixDisponibles(tapis, { cadeau: false, aOuvrir: 0, evenements: ['tapis-ami'] }).length, 2);
  const casiers = LIEUX.vestiaire.objets.find((b) => b.id === 'vestiaire-casiers')!;
  assert.deepEqual(choixDe(casiers).map((c) => [c.action, c.arg, c.ecran]), [['presentoir', 'collection', undefined]]); // la collection s'affiche sur le monde (étape C)
});

// ---------- Finitions de l'étape B ----------
test('petite fenêtre : jamais plus de choixMax choix par élément', () => {
  // Les choix d'événement ne sont proposés que pendant leur événement : on compte, jour après jour, ceux qui sont
  // ouverts ensemble (Noël, stand Nemea puis son édition limitée, stand Yalouz qui chevauche l'édition Nemea).
  const N = EVENEMENT_NOEL, M = EVENEMENT_NEMEA, E = M.objets.editionLimitee, Y = REGLES.stands.yalouz;
  const ouverts = (j: string) => new Set([
    ...(j >= N.debut && j <= N.fin ? ['noel'] : []), ...(j >= M.debut && j <= M.fin ? ['nemea'] : []),
    ...(j >= E.depuis && !(j >= M.debut && j <= M.fin) ? ['nemea-edition'] : []), ...(j >= Y.debut && j <= Y.fin ? ['yalouz'] : [])]);
  for (let d = new Date('2026-11-25T12:00:00Z'); d < new Date('2027-03-01T12:00:00Z'); d.setUTCDate(d.getUTCDate() + 1)) {
    const j = d.toISOString().slice(0, 10), o = ouverts(j);
    for (const lieu of Object.values(LIEUX)) for (const b of lieu.objets) {
      const n = choixDe(b).filter((c) => !c.evenement || o.has(c.evenement)).length;
      assert.ok(n <= REGLES.monde.choixMax, `${lieu.id}/${b.id} : ${n} choix le ${j}`);
    }
  }
});

test('étiquettes : deux noms qui se chevauchent deviennent des icônes, les autres gardent leur nom', () => {
  const w = largeurEtiquette('Boosters');
  assert.ok(largeurEtiquette('Boosters', true) > w); // le signe d'alerte prend de la place
  const h = REGLES.monde.etiquette.hauteur;
  assert.deepEqual(etiquettesSerrees([{ x: 100, y: 200, w }, { x: 100 + w - 4, y: 205, w }, { x: 320, y: 200, w }]), [true, true, false]);
  assert.deepEqual(etiquettesSerrees([{ x: 100, y: 200, w }, { x: 100, y: 200 + h + 1, w }]), [false, false]); // l'un au-dessus de l'autre
  assert.deepEqual(etiquettesSerrees([{ x: 100, y: 200, w }]), [false]);
});

test('flèche d\'aide : vers l\'alerte la plus proche, pas quand on est déjà devant, pas sans alerte', () => {
  const lettres = BATIMENTS.find((b) => b.id === 'lettres')!, defi = BATIMENTS.find((b) => b.id === 'defi')!;
  assert.equal(cibleAlerte({ x: 0, z: 0 }, BATIMENTS, []), null);
  assert.equal(cibleAlerte({ x: lettres.porte.x - 6, z: lettres.porte.z }, BATIMENTS, ['lettres', 'defi'])?.id, 'lettres');
  assert.equal(cibleAlerte({ x: defi.porte.x + 5, z: defi.porte.z }, BATIMENTS, ['lettres', 'defi'])?.id, 'defi');
  assert.equal(cibleAlerte(lettres.porte, BATIMENTS, ['lettres']), null);
});

test('École des lutteurs : quatre professeurs, chacun ouvre des règles ou un tutoriel qui existe', () => {
  const ecole = LIEUX.ecole;
  assert.equal(LIEUX.ile.objets.find((b) => b.interieur === 'ecole')?.nom, 'École des lutteurs');
  const profs = ecole.objets.filter((b) => b.dialogue && !b.id.startsWith('tour-lutteur')); // le lutteur de la tour n'est pas un professeur
  assert.equal(profs.length, 4);
  const TUTOS_COURTS = ['combos', 'enchainement', 'infini', 'arene', 'individuel', 'equipe', 'amis'];
  for (const p of profs) {
    assert.ok(p.choix && p.choix.length >= 1 && p.choix.length <= R.choixMax, p.id);
    for (const c of p.choix!) assert.ok(c.ecran === '#regles' || c.ecran === '#tutoriel' || (c.action === 'tuto' && TUTOS_COURTS.includes(c.tuto ?? '')), `${p.id} : ${c.nom}`);
  }
  // les règles, le tutoriel de base, les combos, et deux tutoriels avancés
  assert.deepEqual(profs.flatMap((p) => p.choix!.map((c) => c.ecran ?? c.tuto)).sort(), ['#regles', '#tutoriel', 'combos', 'enchainement', 'infini']);
});

// ---------- La Route des Nations (Cocoach, 08/12/2026) ----------
test('Route des Nations : un chemin part de l\'île, Cocoach le barre, et l\'entrée au bout ouvre la Carrière', () => {
  const entree = BATIMENTS.find((b) => b.id === 'pont-nations');
  assert.deepEqual(entree?.vers, { lieu: 'pont-nations', objet: 'pont-vers-village' });
  const route = LIEUX['pont-nations'];
  const gardien = route.objets.find((o) => o.id === 'route-cocoach'), bout = route.objets.find((o) => o.id === 'nations-entree'), coach = route.objets.find((o) => o.id === 'nations-cocoach');
  assert.ok(gardien?.gardien && gardien.vivant, 'Cocoach barre le passage, et ce n\'est pas un fantôme');
  assert.equal(gardien!.l, route.limite!.l, 'il barre toute la largeur');
  assert.equal(bout?.ecran, '#arene');
  assert.ok(bout!.z < gardien!.z && gardien!.z < route.depart.z, 'on rencontre Cocoach avant l\'entrée');
  assert.deepEqual(coach?.choix, [{ nom: 'Parler à Cocoach', action: 'nations' }]);
  assert.ok(Math.abs(coach!.x) + 0.45 <= route.limite!.l / 2 && Math.abs(coach!.x) - 0.45 > 0.6, 'Cocoach attend sur le côté, sans boucher le chemin');
});

// ---------- L'Île d'événement (08/12/2026) ----------
test('Île d\'événement : un bateau y mène depuis le Port et en revient ; trois comptoirs, leurs forains devant', () => {
  const quai = BATIMENTS.find((b) => b.id === 'port-bateau'), fete = LIEUX.evenement;
  assert.deepEqual(quai?.vers, { lieu: 'evenement', objet: 'evenement-bateau' });
  assert.deepEqual(fete.objets.find((o) => o.id === 'evenement-bateau')?.vers, { lieu: 'ile', objet: 'port-bateau' });
  for (const s of REGLES.ileEvenement.stands) {
    const comptoir = fete.objets.find((o) => o.id === s.id);
    assert.ok(comptoir?.objet && comptoir.dialogue, `${s.id} : un comptoir avec son panneau`);
    for (const id of Object.keys(s.persos)) {
      const f = fete.objets.find((o) => o.id === id);
      assert.ok(f?.dialogue && !f.objet, `${id} : un personnage`);
      assert.ok(f!.choix!.length >= 1 && f!.choix!.every((c) => (s.evenements as readonly string[]).includes(c.evenement ?? '')), `${id} ne propose que son stand`);
      assert.ok(Math.hypot(f!.x - comptoir!.porte.x, f!.z - comptoir!.porte.z) > 1.5, `${id} ne cache pas le panneau de son comptoir`);
    }
  }
  // sur l'île : tout est sur la terre ferme, et aucune porte n'est dans un autre élément
  for (const b of fete.objets) {
    assert.ok(surTerre(fete.terrain!, b.porte.x, b.porte.z) && distanceRivage(fete.terrain!, b.porte.x, b.porte.z) >= REGLES.monde.margeBord, `${b.id} : porte hors de l'île`);
    const porte = collisionner(b.porte, fete.objets, bordDe(fete));
    assert.ok(Math.hypot(porte.x - b.porte.x, porte.z - b.porte.z) < 1e-6, `${b.id} : sa porte est dans un autre élément`);
  }
});

// ---------- Îles Compétition, Sociale et du Sable (08/12/2026) ----------
test('Îles reliées : chaque pont part de l\'Île principale et mène à son île, qui a un pont de retour', () => {
  for (const [pont, ile] of [['pont-competition', 'competition'], ['pont-sociale', 'sociale'], ['pont-sable', 'sable'], ['pont-montagne', 'montagne']]) {
    assert.deepEqual(BATIMENTS.find((b) => b.id === pont)?.vers, { lieu: pont, objet: 'pont-vers-village' }, pont);
    const arrivee = LIEUX[pont].objets.find((o) => o.id === 'pont-vers-arrivee')!.vers!;
    assert.equal(arrivee.lieu, ile);
    assert.equal(LIEUX[ile].objets.find((o) => o.id === arrivee.objet)?.vers?.lieu, pont, `${ile} : pont de retour`);
  }
});

test('Îles reliées : Compétition et Sociale ouvrent leurs écrans ; le Sable annonce « Arrive bientôt » ; Yalouz et Yanis conseillent sur la Montagne', () => {
  const ecrans = (id: string) => LIEUX[id].objets.map((o) => o.ecran).filter(Boolean).sort();
  assert.deepEqual(ecrans('competition'), ['#championnat', '#classement', '#saison', '#tournois']);
  assert.deepEqual(ecrans('sociale'), ['#amis', '#challenges', '#social']);
  assert.deepEqual(ecrans('sable'), []);
  assert.match(LIEUX.sable.objets.find((o) => o.id === 'sable-panneau')!.dialogue!.texte, /Arrive bientôt/);
  assert.ok(LIEUX.sable.objets.find((o) => o.id === 'sable-christophe')?.dialogue);
  for (const id of ['montagne-yalouz', 'montagne-yanis']) assert.ok((LIEUX.montagne.objets.find((o) => o.id === id)?.dialogue?.texte.length ?? 0) > 40, id);
  // sur chaque île : tout est sur la terre ferme, et aucune porte n'est dans un autre élément
  for (const id of ['competition', 'sociale', 'sable', 'montagne']) for (const b of LIEUX[id].objets) {
    const T = LIEUX[id].terrain; // une île en relief : sa vraie forme ; sinon l'ancien disque
    if (T) assert.ok(surTerre(T, b.porte.x, b.porte.z) && distanceRivage(T, b.porte.x, b.porte.z) >= REGLES.monde.margeBord, `${b.id} : porte hors de l'île`);
    else assert.ok(Math.hypot(b.porte.x, b.porte.z) <= REGLES.monde.rayonIle - REGLES.monde.margeBord, `${b.id} : porte hors de l'île`);
    const porte = collisionner(b.porte, LIEUX[id].objets, bordDe(LIEUX[id]));
    assert.ok(Math.hypot(porte.x - b.porte.x, porte.z - b.porte.z) < 1e-6, `${b.id} : sa porte est dans un autre élément`);
  }
});

test('Monde : un nom ne passe pas sous les boutons du haut de l’écran (Menus, objectif, Carte, Sac, pièces)', () => {
  const E = REGLES.monde.etiquette, Z = E.bandeau, w = 120, libre = E.hauteur + Z.marge;
  // Sous le bandeau du haut, sur toute la largeur : caché.
  assert.equal(etiquetteSousBoutons({ x: 320, y: Z.haut + libre - 1, w }), true);
  assert.equal(etiquetteSousBoutons({ x: 320, y: Z.haut + libre, w }), false); // à droite des boutons : visible
  // À la hauteur de Carte / Sac / pièces : caché à gauche, visible à droite.
  assert.equal(etiquetteSousBoutons({ x: 100, y: Z.bas + libre - 1, w }), true);
  assert.equal(etiquetteSousBoutons({ x: Z.droite + w / 2 + Z.marge, y: Z.bas + libre - 1, w }), false);
  // Plus bas : toujours visible.
  assert.equal(etiquetteSousBoutons({ x: 100, y: Z.bas + libre, w }), false);
  // La zone mesurée à l'écran remplace les chiffres par défaut.
  assert.equal(etiquetteSousBoutons({ x: 100, y: 300, w }, { haut: 100, bas: 400, droite: 250 }), true);
  // Les quêtes secondaires suivies (12/12/2026) : un bloc à gauche ; à droite de lui, les noms restent visibles.
  const zone = { haut: 100, bas: 120, droite: 120, blocGauche: { droite: 200, bas: 300 } };
  assert.equal(etiquetteSousBoutons({ x: 150, y: 250, w: 60 }, zone), true);
  assert.equal(etiquetteSousBoutons({ x: 330, y: 250, w: 60 }, zone), false);
  assert.equal(etiquetteSousBoutons({ x: 150, y: 300 + libre, w: 60 }, zone), false);
});

test('Monde, zoom de la scène : normal près d’un élément, plus large loin de tout, rapproché en dialogue', () => {
  const C = R.camera, maison = [{ x: 0, z: 0, l: 4, p: 4 }];
  assert.deepEqual([C.zoomLoin, C.zoomDialogue], [0.8, 1.4]);
  assert.equal(zoomVoulu({ x: 0, z: 2 + C.distanceBatiment - 0.1 }, maison, false), 1);
  assert.equal(zoomVoulu({ x: 0, z: 2 + C.distanceBatiment + 0.1 }, maison, false), C.zoomLoin);
  assert.equal(zoomVoulu({ x: 50, z: 50 }, maison, true), C.zoomDialogue);
  assert.equal(zoomVoulu({ x: 0, z: 3 }, maison, true), C.zoomDialogue);
  assert.equal(zoomVoulu({ x: 50, z: 50 }, [], false, true), 1, 'dans une salle : normal');
  // Même angle de vue à tous les zooms : la caméra avance ou recule sur la même ligne.
  const n = placeCamera({ x: 2, z: 3 }), d = placeCamera({ x: 2, z: 3 }, C.zoomDialogue);
  assert.ok(Math.abs(d.y / (d.z - 3) - n.y / (n.z - 3)) < 1e-9);
  assert.ok(Math.abs(d.y - n.y / C.zoomDialogue) < 1e-9);
  // En dialogue, la vue remonte vers le nord ; pas au zoom normal ni au zoom large.
  assert.deepEqual([decalageVue(1), decalageVue(C.zoomLoin), decalageVue(C.zoomDialogue)], [0, 0, C.decalageDialogue]);
  // Le zoom change en douceur, sans dépasser sa cible.
  const z = rapprocherZoom(1, C.zoomDialogue, 0.016);
  assert.ok(z > 1 && z < C.zoomDialogue);
  assert.equal(rapprocherZoom(1, 1, 0.5), 1);
});

test('Monde : les personnages sont grands, et la caméra a reculé de 15 % en gardant son angle (Corentin, 09/12/2026)', () => {
  assert.deepEqual([R.camera.recul, R.camera.hauteur], [15, 19.6]);
  assert.ok(Math.abs(R.camera.recul / R.camera.hauteur - 13 / 17) < 0.002); // même angle de vue qu'avant
  assert.equal(R.personnage.hauteur, 3.2);
});

test('Monde, décor : le joueur ne traverse ni les arbres, ni les rochers, ni le sommet', () => {
  const r = R.rayonPerso;
  for (const id of ['ile', 'lutteurs', 'montagne', 'competition', 'sociale', 'sable']) {
    const lieu = LIEUX[id], decor = decorDuLieu(lieu);
    assert.ok(decor.length > 5, `${id} : pas de décor`);
    for (const o of decor) {
      if (o.r <= 0) continue; // on marche dessus : le vieux tapis, le cercle de plage (objets-lutte.test.ts), les rochers en mer
      const p = heurter({ x: o.x + 0.1, z: o.z }, lieu.objets, bordDe(lieu), decor);
      assert.ok(Math.hypot(p.x - o.x, p.z - o.z) >= o.r + r - 1e-6, `${id} : on entre dans un ${o.type}`);
    }
    // Le décor ne bouche ni le départ, ni aucune porte.
    assert.deepEqual(heurter(lieu.depart, lieu.objets, bordDe(lieu), decor), heurter(lieu.depart, lieu.objets, bordDe(lieu)));
    for (const b of lieu.objets) assert.deepEqual(heurter(b.porte, lieu.objets, bordDe(lieu), decor), heurter(b.porte, lieu.objets, bordDe(lieu)), `${id} : le décor bouche ${b.id}`);
  }
  assert.ok(LIEUX.montagne.terrain!.reliefs.some((b) => b.type === 'sommet'), 'le volcan de l’Île Montagne est un sommet du relief');
  // L'Île du Sable : des cocotiers, et des cactus au pied du Rocher ; rien d'autre (à part la balise du sentier du
  // Rocher, depuis qu'il se gravit : Corentin, 10/12/2026), et ses trois objets de lutte (audit 2B, 13/12/2026).
  assert.ok(decorDuLieu(LIEUX.sable).length > 5 && decorDuLieu(LIEUX.sable).every((o) => o.type === 'balise' || o.type === 'rocher' || o.type === 'buisson' || o.type === 'lutte' || o.essence === 'cocotier' || o.essence === 'cactus'));
  assert.deepEqual(decorDuLieu(LIEUX.club), [], 'pas de décor planté dans une salle');
  // En marchant droit sur un arbre, on est arrêté puis on glisse autour.
  const arbre = decorDuLieu(LIEUX.ile)[0];
  let p = { x: arbre.x, z: arbre.z + 4, angle: 0, vitesse: 0 };
  for (let i = 0; i < 80; i++) p = marcher(p, 0, -100, 0.05, [], null, [arbre]);
  assert.ok(Math.hypot(p.x - arbre.x, p.z - arbre.z) >= arbre.r + r - 1e-6);
});

test('Monde, entrées de pont : le linteau passe au-dessus de la tête des personnages', () => {
  assert.ok(R.decor.passage >= 1);
});

test('Monde, portraits de dialogue : six expressions par personnage, toutes dans le jeu', () => {
  assert.deepEqual([...HUMEURS_BASE], ['neutre', 'content', 'surpris', 'defi', 'decu', 'rire']);
  assert.deepEqual([...HUMEURS_SUITE], ['explique', 'malicieux', 'fier', 'encourage', 'fatigue', 'pensif']);
  for (const qui of EXPRESSIONS_SUITE) { assert.ok(EXPRESSIONS_MONDE.includes(qui)); for (const h of HUMEURS_SUITE) assert.ok(existsSync(`public/createurs/${qui}/expressions/${h}.webp`), `${qui} : ${h} manque`); }
  for (const qui of EXPRESSIONS_MONDE) for (const h of HUMEURS_BASE) assert.ok(existsSync(`public/createurs/${qui}/expressions/${h}.webp`), `${qui} : ${h} manque`);
  // Toute planche importée est déclarée (sinon le jeu ne la montrerait pas).
  const importes = readdirSync('public/createurs').filter((d) => existsSync(`public/createurs/${d}/expressions/neutre.webp`)).sort();
  assert.deepEqual([...EXPRESSIONS_MONDE].sort(), importes);
});

test('Monde, portraits de dialogue : la liste des mots-clés est bien formée, et le repli tant que la planche 2 manque', () => {
  const H = REGLES.monde.humeurs;
  // Chaque expression (sauf neutre) a sa liste de mots, une seule fois.
  assert.deepEqual(H.map((r) => r.humeur).sort(), HUMEURS_MONDE.filter((h) => h !== 'neutre').sort());
  const vus = new Set<string>();
  for (const r of H) {
    assert.ok(r.mots.length >= 5, `${r.humeur} : trop peu de mots`);
    for (const m of r.mots) { assert.equal(m, m.toLowerCase()); assert.ok(!/[’‘]/.test(m), m); assert.ok(!vus.has(m), `${m} en double`); vus.add(m); }
    // Une expression de base n'a pas de repli ; une expression ajoutée se replie sur une expression de base.
    const base = (HUMEURS_BASE as readonly string[]).includes(r.humeur);
    assert.equal(r.repli === null, base, r.humeur);
    if (r.repli) assert.ok((HUMEURS_BASE as readonly string[]).includes(r.repli));
  }
  assert.equal(humeurMontree('inconnu', 'content'), null);
  assert.equal(humeurMontree('tony', 'content'), 'content');
  for (const h of HUMEURS_SUITE) {
    const voulu = EXPRESSIONS_SUITE.includes('tony') ? h : H.find((r) => r.humeur === h)!.repli;
    assert.equal(humeurMontree('tony', h), voulu);
  }
});

test('Monde, portraits de dialogue : l’expression suit la phrase', () => {
  assert.equal(humeurDuTexte(undefined), 'neutre');
  assert.equal(humeurDuTexte('Ici Eric. Cette salle, je la tiens propre et belle.'), 'neutre');
  assert.equal(humeurDuTexte('Cinq sur cinq, bravo Coach ! Je suis rincé pour aujourd’hui.'), 'fatigue');
  assert.equal(humeurDuTexte('Bonne réponse, tout à l’heure.'), 'fier');
  assert.equal(humeurDuTexte('Halte, Coach. Moi, c’est Tengiz. Personne ne traverse ce pont sans m’avoir battu.'), 'defi');
  assert.equal(humeurDuTexte('Moi, c’est Malik. Affrontement 1 sur 5 : je suis tranquille.'), 'defi');
  assert.equal(humeurDuTexte('Te voilà, Coach ! Moi, c’est Quentin.'), 'surpris');
  assert.equal(humeurDuTexte('Chut ! Tu ne m’as pas vu ici, Coach.'), 'malicieux');
  assert.equal(humeurDuTexte('Tengiz a gagné cette fois.'), 'decu');
  // Les six expressions ajoutées.
  assert.equal(humeurDuTexte('Ce n’est pas ça, Coach. La règle : deux points. Ta série repart de zéro.'), 'encourage');
  assert.equal(humeurDuTexte('Tu t’es trompé tout à l’heure, ça arrive.'), 'encourage');
  assert.equal(humeurDuTexte('Bien joué, Coach : tu m’as battu cette semaine.'), 'fier');
  assert.equal(humeurDuTexte('Tu l’as fait, Coach ! « Série » : quête mystère réussie.'), 'fier');
  assert.equal(humeurDuTexte('Pas aujourd’hui, Coach. Un seul d’entre nous combat chaque jour : à toi de trouver lequel.'), 'malicieux');
  assert.equal(humeurDuTexte('Je suis l’arbitre du club. Quel point du règlement de la lutte veux-tu apprendre ?'), 'pensif');
  assert.equal(humeurDuTexte('La Route des Nations est devant toi, Coach. J’aurai quelques pièces et un conseil pour la suite.'), 'explique');
  assert.equal(humeurDuTexte('Bien vu, Coach : aujourd’hui, c’est moi qui combats ! Me battre : 40 pièces.'), 'defi');
  assert.equal(humeurDuTexte('Le stand est ouvert, Coach ! Profites-en.'), 'content');
  assert.equal(humeurDuTexte('Notre stand est fermé, Coach.'), 'decu');
  assert.equal(humeurDuTexte('Un nouveau visage à la Forge. Moi, c’est Tony. Tiens, prends ça.'), 'surpris');
  // Les sept gardiens de pont ont tous l'air de défi.
  for (const g of Object.values(REGLES.ponts).flatMap((x) => (x as { gardiens?: readonly { texte?: string }[] }).gardiens ?? [])) if (g.texte && !/devant toi/.test(g.texte)) assert.equal(humeurDuTexte(g.texte), 'defi', g.texte);
  // Chaque personnage du monde qui parle a une phrase d'accueil : elle donne toujours une des six expressions.
  for (const l of Object.values(LIEUX)) for (const b of l.objets) if (b.dialogue) assert.ok(HUMEURS_MONDE.includes(humeurDuTexte(b.dialogue.texte)));
});


test('Monde, personnage du joueur : Lutteur ou Lutteuse, et les phrases s’accordent', () => {
  assert.deepEqual([...REGLES.monde.avatars], ['lutteur', 'lutteuse']);
  assert.equal(lireAvatar('lutteuse'), 'lutteuse');
  assert.equal(lireAvatar('autre'), undefined); // sauvegarde abîmée : pas encore choisi, la question est reposée
  assert.equal(lireAvatar(undefined), undefined);
  assert.equal(selonAvatar('lutteur', 'prêt', 'prête'), 'prêt');
  assert.equal(selonAvatar('lutteuse', 'prêt', 'prête'), 'prête');
  assert.equal(selonAvatar(undefined, 'il', 'elle'), 'il');
  for (const a of REGLES.monde.avatars) assert.ok(existsSync(`public/ui/joueur-${a}.webp`), `portrait de ${a} absent`);
});

test('Monde, bulles de dialogue : style sombre par défaut, vif au choix, une couleur par personnage', () => {
  assert.equal(lireStyleBulles(undefined), 'sombre');
  assert.equal(lireStyleBulles('vif'), 'vif');
  assert.equal(lireStyleBulles('rose'), 'sombre');
  const hex = /^#[0-9a-f]{6}$/;
  // Chaque personnage qui a ses portraits a sa couleur de bulle.
  for (const qui of EXPRESSIONS_MONDE) { assert.ok(qui in REGLES.monde.bulles.couleurs, `${qui} : pas de couleur de bulle`); for (const c of couleursBulle(qui)) assert.match(c, hex); }
  assert.deepEqual([...couleursBulle('inconnu')], [...REGLES.monde.bulles.defaut3]);
  assert.deepEqual([...couleursBulle(null)], [...REGLES.monde.bulles.defaut3]);
  // La bulle de réponse : la couleur du personnage du joueur ; verte en style vif.
  assert.notDeepEqual([...couleursJoueur('lutteur', 'sombre')], [...couleursJoueur('lutteuse', 'sombre')]);
  assert.deepEqual([...couleursJoueur(undefined, 'sombre')], [...couleursJoueur('lutteur', 'sombre')]);
  assert.deepEqual([...couleursJoueur('lutteuse', 'vif')], [...REGLES.monde.bulles.joueurVif]);
});

test('Monde, sauvegarde : le personnage et le style de bulle sont gardés, une valeur inconnue est ignorée', async () => {
  const { depuisSauvegarde } = await import('../src/page/collection');
  const base = JSON.parse(JSON.stringify(depuisSauvegarde({})));
  const c = depuisSauvegarde({ ...base, avatar: 'lutteuse', bulles: 'vif' });
  assert.equal(c.avatar, 'lutteuse');
  assert.equal(c.bulles, 'vif');
  const d = depuisSauvegarde({ ...base, avatar: 'robot', bulles: 'rose' });
  // Une valeur inconnue (version plus récente du jeu) n'est jamais effacée de la sauvegarde, mais le jeu ne s'en sert pas.
  assert.equal(d.avatar, 'robot');
  assert.equal(lireAvatar(d.avatar), undefined);
  assert.equal(lireStyleBulles(d.bulles), 'sombre');
});

test('Monde, bulles : le rôle du personnage n’est présenté qu’à la première rencontre', () => {
  assert.deepEqual(nomEtRole('Resul, le facteur'), { nom: 'Resul', role: 'Le facteur' });
  assert.deepEqual(nomEtRole('Malik, l’entraînement'), { nom: 'Malik', role: 'L’entraînement' });
  assert.deepEqual(nomEtRole('Cocoach'), { nom: 'Cocoach', role: null });
  assert.deepEqual(nomEtRole('Darius, '), { nom: 'Darius, ', role: null });
  assert.equal(dejaRencontre(undefined, 'Resul, le facteur'), false);
  assert.equal(dejaRencontre(['Resul, le facteur'], 'Resul, le facteur'), true);
  // Resul le facteur et Resul le professeur : deux rôles, chacun présenté une fois.
  assert.equal(dejaRencontre(['Resul, le facteur'], 'Resul, le professeur'), false);
  // Sauvegarde abîmée : on ne garde que des noms, sans doublon.
  assert.deepEqual(lireRencontres(['a', 'a', 3, '', 'b']), ['a', 'b']);
  assert.deepEqual(lireRencontres('rien'), []);
});

test('fenêtres d’interaction : chaque objet a sa matière, chaque bâtiment son enseigne, un personnage n’a pas de thème', () => {
  const de = (lieu: string, id: string) => themeFenetre(LIEUX[lieu].objets.find((o) => o.id === id)!);
  assert.equal(de('ile', 'lettres')?.matiere, 'lettre');
  assert.equal(de('lutteurs', 'lutteurs-panneau')?.matiere, 'bois');
  assert.equal(de('ile', 'port-navette')?.matiere, 'ticket');
  assert.equal(de('vestiaire', 'vestiaire-coffre')?.matiere, 'coffre');
  assert.equal(de('vestiaire', 'vestiaire-tenues')?.matiere, 'casier');
  assert.deepEqual(de('ile', 'boutique'), { matiere: 'enseigne', couleur: REGLES.monde.fenetres.enseignes.boutique, icone: 'boutique' });
  assert.equal(de('competition', 'competition-arbitre'), null);
  assert.equal(de('lutteurs', 'lutteurs-fantome-1'), null);
  // Tout élément qui n'est pas un personnage a un thème connu, et son icône existe dans le jeu.
  for (const lieu of Object.values(LIEUX)) for (const o of lieu.objets) {
    const t = themeFenetre(o);
    if (!t) continue;
    assert.ok(MATIERES_FENETRE.includes(t.matiere));
    if (t.matiere === 'enseigne') assert.match(t.couleur ?? '', /^#[0-9a-f]{6}$/);
    if (t.icone) assert.ok(existsSync(`public/ui/icones/${t.icone}.webp`), `${o.id} : icône ${t.icone} absente`);
  }
});

test('Îles en relief, cocotiers de plage : tout autour de l’île, sur le sable hors de la terre, loin des ponts et des quais', () => {
  const P = REGLES.monde.relief.cocotiersPlage;
  for (const id of ['ile', 'montagne', 'competition', 'sociale', 'sable', 'lutteurs', 'evenement']) {
    const l = LIEUX[id], T = l.terrain!, plage = decorDuLieu(l).filter((o) => o.essence === 'cocotier' && !surTerre(T, o.x, o.z));
    assert.ok(plage.length >= 10, `${id} : ${plage.length} cocotiers de plage`);
    for (const o of plage) {
      assert.ok(-distanceRivage(T, o.x, o.z) >= P.dehors * 0.7, `${id} : un cocotier trop près du bord de la terre`);
      // le joueur marche sur le sable : il passe entre deux cocotiers de plage
      for (const a of plage) if (a !== o) assert.ok(Math.hypot(a.x - o.x, a.z - o.z) > o.r + a.r + 2 * R.rayonPerso, `${id} : deux cocotiers de plage ferment le passage`);
      for (const b of l.objets) assert.ok(Math.hypot(o.x - b.x, o.z - b.z) >= P.libre, `${id} : un cocotier contre ${b.id}`);
    }
  }
});

test('Îles en relief, chemins : chaque chemin reste sur la terre, hors des maisons et des sommets, et aucun arbre ne pousse dessus', () => {
  for (const id of ['montagne', 'competition', 'sociale', 'sable', 'lutteurs', 'evenement']) {
    const l = LIEUX[id], murs = l.objets.filter((b) => !b.dialogue && !b.vers), decor = decorDuLieu(l);
    for (const c of l.chemins!) for (let i = 1; i < c.length; i++) {
      const [ax, az] = c[i - 1], [bx, bz] = c[i], n = Math.ceil(Math.hypot(bx - ax, bz - az));
      for (let k = 0; k <= n; k++) {
        const p = { x: ax + ((bx - ax) * k) / n, z: az + ((bz - az) * k) / n };
        const q = collisionner(p, murs, l.terrain!);
        assert.ok(Math.hypot(q.x - p.x, q.z - p.z) < 0.5, `${id} : chemin bouché en (${p.x.toFixed(1)}, ${p.z.toFixed(1)})`);
        for (const o of decor) assert.ok(Math.hypot(o.x - p.x, o.z - p.z) > o.r + 0.9, `${id} : un arbre sur le chemin en (${p.x.toFixed(1)}, ${p.z.toFixed(1)})`);
      }
    }
    // Chaque lieu où l'on entre, le pont et la navette ont leur chemin. Le point de vue d'un sommet a le sien : son
    // sentier (Corentin, 10/12/2026 ; tests/sentiers.test.ts vérifie qu'on le monte à pied).
    const sentiers = sentiersDuTerrain(l.terrain!).map((s) => s.points);
    if (id !== 'montagne') for (const b of l.objets.filter((o) => o.vers || o.ecran || o.id.endsWith('-navette') || (o.objet && o.dialogue))) {
      assert.ok([...l.chemins!, ...sentiers].some((c) => c.some(([x, z]) => Math.hypot(x - b.porte.x, z - b.porte.z) < 0.6)), `${b.id} n'a pas de chemin`);
    }
  }
});

test('Île principale, chemins : chaque chemin reste sur la terre, hors des maisons et des sommets, et aucun arbre ne pousse dessus', () => {
  const ile = LIEUX.ile, T = ile.terrain!, murs = ile.objets.filter((b) => !b.dialogue && !b.vers), decor = decorDuLieu(ile);
  assert.ok((ile.chemins ?? []).length >= 8);
  for (const c of ile.chemins!) for (let i = 1; i < c.length; i++) {
    const [ax, az] = c[i - 1], [bx, bz] = c[i], n = Math.ceil(Math.hypot(bx - ax, bz - az));
    for (let k = 0; k <= n; k++) {
      const p = { x: ax + ((bx - ax) * k) / n, z: az + ((bz - az) * k) / n };
      const q = collisionner(p, murs, T);
      assert.ok(Math.hypot(q.x - p.x, q.z - p.z) < 0.5, `chemin bouché en (${p.x.toFixed(1)}, ${p.z.toFixed(1)})`);
      for (const o of decor) assert.ok(Math.hypot(o.x - p.x, o.z - p.z) > o.r + 0.9, `un arbre sur le chemin en (${p.x.toFixed(1)}, ${p.z.toFixed(1)})`);
    }
  }
  // Chaque pont, le port et chaque maison où l'on entre a son chemin.
  for (const b of ile.objets.filter((o) => (o.vers || o.interieur || o.id === 'port') && !o.id.startsWith('bunker') && o.id !== 'port-bateau')) {
    assert.ok(ile.chemins!.some((c) => c.some(([x, z]) => Math.hypot(x - b.porte.x, z - b.porte.z) < 0.6)), `${b.id} n'a pas de chemin`);
  }
});

// --- Combats proposés dans un dialogue : croix « Refuser » et bouton provisoire « Passer (victoire) » ---
import { combatDuChoix, combatPassable, combatPropose } from '../src/moteur/monde';
test('combat d’un choix : reconnu avec le coach comme avec l’équipe, rien pour un choix ordinaire', () => {
  assert.equal(combatDuChoix('gardien'), 'gardien');
  assert.equal(combatDuChoix('gardienEquipe'), 'gardien');
  assert.equal(combatDuChoix('ileLutteursEquipe'), 'ileLutteurs');
  assert.equal(combatDuChoix('quetes'), null);
  assert.equal(combatDuChoix('equipe'), null);
  assert.equal(combatDuChoix(undefined), null);
});
test('fenêtre de combat : celle dont un choix lance un combat ; le Défi du jour se refuse mais ne se passe pas', () => {
  assert.equal(combatPropose([{ action: 'rivalMonde' }, { action: 'rivalMondeEquipe' }]), 'rivalMonde');
  assert.equal(combatPropose([{ action: 'quetes' }, {}]), null);
  assert.equal(combatPassable(combatPropose([{ action: 'malik' }])), true);
  assert.equal(combatPassable(combatPropose([{ action: 'defi' }])), false);
  assert.equal(combatPassable(null), false);
});

// --- Mini-carte ronde : le joueur au centre, un point lointain ramené sur le bord ---
import { pointMiniCarte } from '../src/moteur/monde';
test('mini-carte : le joueur est au centre, un point proche est à l’échelle, un point lointain reste sur le bord', () => {
  const j = { x: 5, z: -3 };
  assert.deepEqual(pointMiniCarte(j, j, 18, 100), { x: 50, y: 50, bord: false });
  const pres = pointMiniCarte(j, { x: 14, z: -3 }, 18, 100); // 9 m à l'est : à mi-rayon, à droite
  assert.equal(pres.x, 75); assert.equal(pres.y, 50); assert.equal(pres.bord, false);
  const loin = pointMiniCarte(j, { x: 5, z: 97 }, 18, 100); // 100 m au sud : sur le bord, en bas
  assert.equal(loin.bord, true); assert.equal(Math.round(loin.x), 50); assert.equal(Math.round(loin.y), 100);
});

test('île en relief : on marche jusqu’au bout de l’île, bien au-delà du disque des îles sans relief', () => {
  // L'Île principale va jusqu'à 66 m de son centre : le joueur doit pouvoir marcher du départ jusqu'au bunker.
  const l = LIEUX.ile;
  let p = { x: 50, z: 14, angle: 0, vitesse: 0 };
  for (let i = 0; i < 30; i++) p = marcher(p, 100, 0, 1 / 30, [], bordDuLieu(l));
  assert.ok(p.x > 55 && Math.hypot(p.x, p.z) > R.rayonIle, `arrêté à ${Math.hypot(p.x, p.z).toFixed(1)} m du centre`);
});

import { directionMiniCarte } from '../src/moteur/monde';
test('mini-carte : la mini-flèche montre où le personnage regarde (nord en haut)', () => {
  const pres = (a: { x: number; y: number }, x: number, y: number) => assert.ok(Math.abs(a.x - x) < 1e-9 && Math.abs(a.y - y) < 1e-9);
  pres(directionMiniCarte(0), 0, 1); // il regarde vers le sud : la flèche pointe vers le bas
  pres(directionMiniCarte(Math.PI / 2), 1, 0); // vers l'est : à droite
  pres(directionMiniCarte(Math.PI), 0, -1); // vers le nord : en haut
});

// ---------- Les icônes d'interaction ne se recouvrent pas (Corentin, iPhone, 10/12/2026 : deux bulles superposées) ----------
test('Icônes d’interaction : deux icônes qui se touchent s’écartent de côté, les autres ne bougent pas', async () => {
  const { ecarterIcones } = await import('../src/moteur/monde');
  const pas = REGLES.monde.etiquette.icone;
  assert.deepEqual(ecarterIcones([{ x: 100, y: 200 }, { x: 300, y: 200 }]), [100, 300], 'loin : rien ne bouge');
  assert.deepEqual(ecarterIcones([{ x: 100, y: 200 }, { x: 104, y: 200 + pas }]), [100, 104], 'l’une sous l’autre, sans se toucher : rien ne bouge');
  const [a, b] = ecarterIcones([{ x: 110, y: 240 }, { x: 118, y: 255 }]); // la photo : deux personnages côte à côte
  assert.ok(b - a >= pas - 1e-9, `écartées d'au moins ${pas} px (${b - a})`);
  assert.ok(Math.abs((a + b) / 2 - 114) < 1e-9, 'autour de leur milieu');
  const trois = ecarterIcones([{ x: 100, y: 200 }, { x: 102, y: 205 }, { x: 104, y: 210 }]);
  assert.ok(trois[1] - trois[0] >= pas - 0.5 && trois[2] - trois[1] >= pas - 0.5, `trois icônes : aucune ne recouvre sa voisine (${trois})`);
  assert.deepEqual(ecarterIcones([]), []);
});

test('Monde : un nom ne passe pas non plus sous le bouton Montre, à droite sous le rond Carte (Corentin, 11/12/2026)', () => {
  const E = REGLES.monde.etiquette, Z = E.bandeau, w = 120, libre = E.hauteur + Z.marge;
  // Le bouton Montre, mesuré à l'écran : son bord gauche et son bas (écran de 390 de large).
  const zone = { ...Z, blocDroit: { gauche: 330, bas: 200 } };
  const y = 190; // une étiquette dont le haut est à la hauteur du bouton
  assert.ok(y - libre >= Z.bas, 'le cas regardé est bien sous l’ancienne zone');
  assert.equal(etiquetteSousBoutons({ x: 330, y, w }, zone), true, 'elle touche le bouton : cachée');
  assert.equal(etiquetteSousBoutons({ x: 330 - w / 2 - Z.marge - 1, y, w }, zone), false, 'à gauche du bouton : visible');
  assert.equal(etiquetteSousBoutons({ x: 330, y: 200 + libre, w }, zone), false, 'sous le bouton : visible');
  assert.equal(etiquetteSousBoutons({ x: 330, y, w }, Z), false, 'sans bouton Montre mesuré : rien ne change');
});

// Revue des corrections de la vague 4 (14/12/2026) : les traces du guidage vérifient les promeneurs à part, sans le bord
// du lieu. `dansUnBatiment` dit la même chose que `collisionner` (déplacé ou non), même loin du centre d'une grande île
// (l'ancien bord rond de 29 m faisait disparaître les traces au-delà).
test('Monde : dansUnBatiment suit les règles de collisionner, sur toute la surface des grandes îles', () => {
  let loin = 0, dedans = 0;
  for (const id of ['ile', 'competition', 'sociale', 'montagne', 'sable', 'lutteurs']) {
    const l = LIEUX[id], bord = bordDe(l);
    for (let x = -70; x <= 70; x += 1.3) for (let z = -70; z <= 70; z += 1.3) {
      const p = { x, z }, seul = collisionner(p, [], bord);
      if (seul.x !== x || seul.z !== z) continue; // hors de l'île : le bord seul le déplace
      const c = collisionner(p, l.objets, bord), bouge = c.x !== x || c.z !== z;
      assert.equal(dansUnBatiment(p, l.objets), bouge, `${id} (${x.toFixed(1)}, ${z.toFixed(1)})`);
      if (Math.hypot(x, z) > 29) loin++;
      if (bouge) dedans++;
    }
    assert.equal(dansUnBatiment({ x: 60, z: 60 }, []), false, `${id} : sans personne, tout est libre`);
  }
  assert.ok(loin > 500 && dedans > 50, `points loin du centre : ${loin}, dans un élément : ${dedans}`);
});
