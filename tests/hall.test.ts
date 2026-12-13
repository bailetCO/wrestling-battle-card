// Le Hall d'accueil, l'aéroport WBC (Corentin, 10/12/2026 ; règles : src/moteur/hall.ts, chiffres : REGLES.hall).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  AVENTURES, REGLES, aEmbarque, annoncesDuHall, annoncesNonLues, arriveeAuLancement, aventure, aventureOuverte, bienvenueHall, carteEmbarquement, casesPasseport,
  conseilHall, dateTampon, embarquer, etatGuichet, hallAJour, hallVide, hallVu, lignePasseport, lireAnnonces, lireHall, nbTampons, nonLusHall, texteGuichetFerme,
} from '../src/moteur';
import { affichageMonde, batimentProche, choixDe, collisionner, decorDuLieu, distanceSegment, bordDe, themeFenetre } from '../src/moteur/monde';
import { dansSommet, distanceRivage, hauteurSol } from '../src/moteur/relief';
import { LIEUX } from '../src/monde/lieux';
import { ANNONCES_BOUTON, ANNONCES_DATEES } from '../src/page/annonces-chat';
import { chargerDepuis, nouvelleCollection } from '../src/page/collection';

const H = REGLES.hall;

// ---------- Les six guichets ----------

test('Hall : six aventures, dans l’ordre des guichets, chacune avec son nom, son code, sa couleur et sa description', () => {
  assert.deepEqual(AVENTURES.map((a) => a.nom), ['SBH Adventure', 'JJB do Brazil Adventure', 'Sénégal Adventure', 'Japan Adventure', 'Russian Adventure', 'USA Adventure']);
  assert.deepEqual(AVENTURES.map((a) => a.code), ['SBH', 'JJB', 'SEN', 'JPN', 'RUS', 'USA']);
  assert.equal(new Set(AVENTURES.map((a) => a.id)).size, 6);
  assert.equal(new Set(AVENTURES.map((a) => a.couleur)).size, 6, 'une couleur par guichet');
  for (const a of AVENTURES) {
    assert.match(a.couleur, /^#[0-9a-f]{6}$/); assert.match(a.fonce, /^#[0-9a-f]{6}$/);
    assert.ok(a.description.length > 5 && a.disciplines.length > 2 && a.picto.length > 2 && a.court.length > 2, a.id);
    assert.ok(!/france/i.test(`${a.nom} ${a.description} ${a.disciplines}`), 'pas le mot « France »');
  }
  assert.deepEqual(AVENTURES.map((a) => a.disciplines), ['Monde ouvert', 'Grappling et JJB', 'Lutte gréco-romaine et beach wrestling', 'Lutte féminine et sumo', 'MMA', 'Lutte libre et folk wrestling']);
});

test('Hall : un seul guichet est ouvert aujourd’hui, SBH Adventure (le monde ouvert) ; les cinq autres disent « Bientôt »', () => {
  assert.deepEqual(AVENTURES.filter((a) => a.ouverte).map((a) => a.id), ['sbh']);
  assert.equal(aventureOuverte().id, 'sbh');
  assert.equal(etatGuichet(aventure('sbh')!), 'Ouvert');
  for (const a of AVENTURES.filter((x) => !x.ouverte)) assert.equal(etatGuichet(a), 'Bientôt');
  assert.equal(aventure('inconnue'), undefined);
});

// ---------- Où arrive le joueur au lancement ----------

test('Hall, lancement : une nouvelle partie arrive dans le hall', () => {
  assert.equal(arriveeAuLancement(undefined, false), 'hall');
  assert.equal(arriveeAuLancement(hallVide(), false), 'hall');
  assert.equal(arriveeAuLancement(hallVu(undefined), false), 'hall', 'hall déjà vu mais jamais embarqué : toujours le hall');
});

test('Hall, lancement : après son premier embarquement, le joueur reprend là où il était', () => {
  const h = embarquer(undefined, 'sbh', '2026-12-10').hall;
  assert.equal(aEmbarque(h), true);
  assert.equal(arriveeAuLancement(h, false), 'monde');
  assert.equal(arriveeAuLancement(h, true), 'monde');
});

test('Hall, lancement : un joueur d’avant le hall n’y est pas renvoyé, et reçoit son tampon SBH', () => {
  assert.equal(arriveeAuLancement(undefined, true), 'monde');
  const h = hallAJour(undefined, true, '2026-12-11')!;
  assert.deepEqual(h.tampons, { sbh: '2026-12-11' });
  assert.equal(h.vu, true);
  // Déjà à jour : le même état (rien à sauvegarder), et la date du tampon ne bouge plus.
  assert.equal(hallAJour(h, true, '2027-01-01'), h);
  // Une nouvelle partie ne reçoit rien d'avance.
  assert.equal(hallAJour(undefined, false, '2026-12-11'), undefined);
});

test('Hall : il prend tout l’écran (le monde 3D s’arrête), comme un combat', () => {
  assert.equal(affichageMonde('#hall', false), 'plein');
});

// ---------- Le passeport de coach ----------

test('Passeport : six cases, dans l’ordre des guichets, vides au départ', () => {
  const cases = casesPasseport(undefined);
  assert.deepEqual(cases.map((c) => c.aventure.id), AVENTURES.map((a) => a.id));
  assert.ok(cases.every((c) => c.jour === null));
  assert.equal(nbTampons(undefined), 0);
  assert.equal(lignePasseport(undefined), '0 tampon sur 6');
});

test('Passeport : le tampon SBH est posé au premier embarquement, avec sa date, et la garde ensuite', () => {
  const un = embarquer(undefined, 'sbh', '2026-12-10');
  assert.equal(un.pose, true); assert.equal(un.refus, undefined);
  assert.deepEqual(un.hall.tampons, { sbh: '2026-12-10' });
  assert.equal(un.hall.vu, true);
  const deux = embarquer(un.hall, 'sbh', '2027-02-01');
  assert.equal(deux.pose, false);
  assert.equal(deux.hall.tampons.sbh, '2026-12-10', 'la date du premier embarquement');
  assert.deepEqual(casesPasseport(deux.hall).map((c) => c.jour), ['2026-12-10', null, null, null, null, null]);
  assert.equal(lignePasseport(deux.hall), '1 tampon sur 6');
  assert.equal(dateTampon('2026-12-10'), '10 déc.');
  assert.equal(dateTampon('2027-03-01'), '1 mars');
  assert.equal(dateTampon('pas une date'), '');
});

test('Passeport : on n’embarque pas à un guichet fermé ou inconnu, aucun tampon n’est posé', () => {
  for (const id of ['bra', 'sen', 'jap', 'rus', 'usa', 'inconnu']) {
    const r = embarquer(undefined, id, '2026-12-10');
    assert.ok(r.refus && r.refus.length > 10, id);
    assert.equal(r.pose, false);
    assert.deepEqual(r.hall.tampons, {});
  }
});

// ---------- Ce que dit un guichet fermé ----------

test('Guichet fermé : JARVIS nomme l’aventure, ce qu’on y pratiquera, le tampon à venir et le vol qui part', () => {
  for (const a of AVENTURES.filter((x) => !x.ouverte)) {
    const t = texteGuichetFerme(a);
    assert.ok(t.includes(a.nom), a.id);
    assert.ok(t.toLowerCase().includes(a.disciplines.toLowerCase()), a.id);
    assert.match(t, /tampon/);
    assert.ok(t.endsWith('SBH Adventure.'), 'il renvoie vers le guichet ouvert');
    assert.ok(!/[{}]/.test(t), 'aucun trou dans la phrase');
  }
  // Dans la phrase, un sigle garde ses majuscules (MMA) ; les autres disciplines perdent celle du début.
  assert.match(texteGuichetFerme(aventure('rus')!), /^Rideau baissé, Coach\. Russian Adventure se prépare : MMA\./);
  assert.match(texteGuichetFerme(aventure('jap')!), /Japan Adventure se prépare : lutte féminine et sumo\./);
  assert.match(texteGuichetFerme(aventure('bra')!), /se prépare : grappling et JJB\./);
});

test('Hall : le conseil de Darius change une fois le premier embarquement fait ; JARVIS accueille à la première visite', () => {
  assert.equal(conseilHall(undefined), 'touche le guichet SBH Adventure pour partir.');
  assert.match(conseilHall(embarquer(undefined, 'sbh', '2026-12-10').hall), /^ton vol SBH Adventure t’attend/);
  assert.match(bienvenueHall(), /passeport/);
  assert.ok(!/[{}]/.test(bienvenueHall() + conseilHall(undefined)));
});

test('Carte d’embarquement : du Hall d’accueil à la piste de l’Île principale, au nom du coach', () => {
  const c = carteEmbarquement(aventureOuverte(), 'Testeur');
  assert.deepEqual(c, { vol: 'WBC 001', depart: 'WBC', nomDepart: 'Hall d’accueil', arrivee: 'SBH', nomArrivee: 'Île principale, la piste', coach: 'Testeur', porte: 'A1', siege: '1A', mode: 'Monde ouvert', talon: 'SBH · 001' });
  assert.equal(carteEmbarquement(aventureOuverte(), '').coach, 'Coach');
});

// ---------- Les annonces du hall ----------

test('Annonces du hall : les premières annonces officielles du Kit, puis la dernière annonce datée déjà sortie', () => {
  const a = annoncesDuHall(ANNONCES_BOUTON, ANNONCES_DATEES, '2026-12-10', 12);
  assert.deepEqual(a.slice(0, H.annonces.aLaUne).map((x) => x.id), ANNONCES_BOUTON.slice(0, H.annonces.aLaUne).map((x) => x.id));
  // Le 10 décembre à midi : le cadeau de l'Avent du jour (6 h) est sorti, pas encore la case du calendrier (18 h).
  assert.deepEqual(a.slice(H.annonces.aLaUne).map((x) => x.id), ['avent-cadeau-10']);
  assert.deepEqual(annoncesDuHall(ANNONCES_BOUTON, ANNONCES_DATEES, '2026-12-10', 18).slice(H.annonces.aLaUne).map((x) => x.id), ['avent-10']);
  // Avant la première annonce datée : seulement les annonces du Kit. Bien après la dernière : la dernière reste.
  assert.equal(annoncesDuHall(ANNONCES_BOUTON, ANNONCES_DATEES, '2026-11-01', 12).length, H.annonces.aLaUne);
  assert.deepEqual(annoncesDuHall(ANNONCES_BOUTON, ANNONCES_DATEES, '2027-06-01', 0).slice(H.annonces.aLaUne).map((x) => x.id), ['avent-25']);
  // Le hall ne réécrit rien : ce sont les annonces du chat général, telles quelles.
  for (const x of a) assert.ok(ANNONCES_BOUTON.includes(x) || ANNONCES_DATEES.includes(x));
});

test('Annonces du hall : la pastille compte ce qui n’est pas lu, et s’éteint une fois les annonces ouvertes', () => {
  const ids = ['classique', 'tournoi-noel', 'avent-10'];
  assert.equal(nonLusHall(undefined, ids, 0), 3);
  assert.equal(nonLusHall(undefined, ids, 2), 5, 'les mises à jour pas encore vues comptent aussi');
  const lu = lireAnnonces(undefined, ids)!;
  assert.deepEqual(annoncesNonLues(lu, ids), []);
  assert.equal(nonLusHall(lu, ids, 0), 0);
  assert.equal(lireAnnonces(lu, ids), lu, 'rien de nouveau : le même état, rien à sauvegarder');
  assert.equal(nonLusHall(lu, [...ids, 'avent-11'], 0), 1, 'une nouvelle annonce rallume la pastille');
  // La sauvegarde ne grossit pas sans fin.
  let h = lu;
  for (let i = 0; i < 200; i++) h = lireAnnonces(h, [`a-${i}`])!;
  assert.equal(h.annoncesLues.length, H.annonces.luesMax);
});

// ---------- La sauvegarde ----------

test('Sauvegarde : le hall (déjà vu, tampons, annonces lues) est gardé ; une vieille sauvegarde se lit sans erreur', () => {
  const c = nouvelleCollection();
  c.hall = { vu: true, tampons: { sbh: '2026-12-10' }, annoncesLues: ['classique'] };
  const relue = chargerDepuis(JSON.stringify(c), () => {});
  assert.deepEqual(relue.hall, { vu: true, tampons: { sbh: '2026-12-10' }, annoncesLues: ['classique'] });
  // Une sauvegarde d'avant le hall : pas de champ, pas d'erreur ; avec une place dans le monde, elle reprend là.
  const vieille = JSON.parse(JSON.stringify(nouvelleCollection())) as Record<string, unknown>;
  delete vieille.hall;
  vieille.position = { lieu: 'ile', x: 3, z: -4 };
  const ancienne = chargerDepuis(JSON.stringify(vieille), () => {});
  assert.equal(ancienne.hall, undefined);
  assert.equal(arriveeAuLancement(ancienne.hall, !!ancienne.position), 'monde');
  assert.deepEqual(hallAJour(ancienne.hall, !!ancienne.position, '2026-12-10')!.tampons, { sbh: '2026-12-10' });
});

test('Sauvegarde : une valeur abîmée est ignorée, le tampon d’une aventure inconnue (version plus récente) est gardé', () => {
  assert.equal(lireHall(null), undefined);
  assert.equal(lireHall('hall'), undefined);
  assert.deepEqual(lireHall({}), hallVide());
  assert.deepEqual(lireHall({ vu: 'oui', tampons: { sbh: '10/12/2026', bra: 12, 'Pas Bon': '2026-12-10', mars: '2031-01-02' }, annoncesLues: ['a', 'a', 7, ''] }),
    { vu: false, tampons: { mars: '2031-01-02' }, annoncesLues: ['a'] });
  // Le tampon inconnu survit à un embarquement, et à un aller-retour par la sauvegarde.
  const h = embarquer(lireHall({ tampons: { mars: '2031-01-02' } }), 'sbh', '2031-01-03').hall;
  assert.deepEqual(h.tampons, { mars: '2031-01-02', sbh: '2031-01-03' });
  const c = nouvelleCollection(); c.hall = h;
  assert.deepEqual(chargerDepuis(JSON.stringify(c), () => {}).hall!.tampons, { mars: '2031-01-02', sbh: '2031-01-03' });
  assert.equal(nbTampons(h), 1, 'le passeport ne compte que les aventures qu’il connaît');
});

test('Sauvegarde : un champ inconnu à côté du hall n’est jamais effacé', () => {
  const brut = { ...JSON.parse(JSON.stringify(nouvelleCollection())), hall: { vu: true, tampons: { sbh: '2026-12-10' }, annoncesLues: [] }, modeFutur: { a: 1 } };
  const reecrit = JSON.parse(JSON.stringify(chargerDepuis(JSON.stringify(brut), () => {})));
  assert.deepEqual(reecrit.modeFutur, { a: 1 });
  assert.deepEqual(reecrit.hall.tampons, { sbh: '2026-12-10' });
});

// ---------- La piste de l'Île principale ----------

const P = H.piste, ILE = LIEUX.ile, T = ILE.terrain!;
const long = Math.hypot(P.a.x - P.de.x, P.a.z - P.de.z), ux = (P.a.x - P.de.x) / long, uz = (P.a.z - P.de.z) / long;
// Les points de la piste (un tous les 50 cm), d'un bord à l'autre.
const surPiste = (): { x: number; z: number }[] => {
  const pts: { x: number; z: number }[] = [];
  for (let s = 0; s <= long; s += 0.5) for (let t = -P.large / 2; t <= P.large / 2; t += 0.5) pts.push({ x: P.de.x + ux * s - uz * t, z: P.de.z + uz * s + ux * t });
  return pts;
};
const avion = ILE.objets.find((o) => o.id === P.avion.id)!, borne = ILE.objets.find((o) => o.id === P.borne.id)!;

test('Piste : courte, à plat, entièrement sur la terre, et elle finit au bord de l’eau', () => {
  assert.ok(long >= 12 && long <= 20, `une piste courte (${long.toFixed(1)} m)`);
  for (const p of surPiste()) {
    assert.ok(distanceRivage(T, p.x, p.z) > 0.5, `la piste déborde de l'île en (${p.x.toFixed(1)}, ${p.z.toFixed(1)})`);
    assert.ok(hauteurSol(T, p.x, p.z) < 0.05, 'la piste est à plat');
    assert.equal(dansSommet(T, p.x, p.z, 1), false);
  }
  assert.ok(distanceRivage(T, P.a.x, P.a.z) < 6, 'le bout de la piste est au bord de l’eau');
});

test('Piste : elle ne déplace ni ne recouvre rien de ce qui existait (maisons, personnages, cachettes, chemins)', () => {
  const autres = ILE.objets.filter((o) => o !== avion && o !== borne);
  for (const p of surPiste()) {
    for (const o of autres) assert.ok(Math.abs(p.x - o.x) > o.l / 2 + 1 || Math.abs(p.z - o.z) > o.p / 2 + 1, `la piste touche ${o.id}`);
    for (const o of autres) assert.ok(Math.hypot(p.x - o.porte.x, p.z - o.porte.z) > 1.5, `la piste passe devant ${o.id}`);
  }
  // Aucun autre chemin ne la traverse.
  const siens = ILE.chemins!.slice(-4);
  for (const c of ILE.chemins!.slice(0, -4)) for (let i = 1; i < c.length; i++) for (const p of surPiste()) assert.ok(distanceSegment(p.x, p.z, c[i - 1], c[i]) > 1, 'un chemin traverse la piste');
  assert.equal(siens.length, 4, 'le chemin de la borne, l’axe de la piste et ses deux bords');
  // Aucun arbre ne pousse dessus.
  for (const o of decorDuLieu(ILE)) for (const p of surPiste()) assert.ok(Math.hypot(o.x - p.x, o.z - p.z) > o.r, `un ${o.essence ?? o.type} sur la piste en (${o.x.toFixed(1)}, ${o.z.toFixed(1)})`);
});

test('Piste : un petit avion posé en début de piste et la borne « Hall WBC » ; les deux proposent « Retourner au Hall »', () => {
  assert.ok(avion && borne);
  // L'avion est sur la piste, près de son début (côté terre) ; la borne est à côté, hors de la piste.
  const le = (o: { x: number; z: number }) => ({ s: (o.x - P.de.x) * ux + (o.z - P.de.z) * uz, t: Math.abs(-(o.x - P.de.x) * uz + (o.z - P.de.z) * ux) });
  assert.ok(le(avion).t < 0.6 && le(avion).s > 1 && le(avion).s < long / 2, 'l’avion est au début de la piste');
  assert.ok(le(borne).t > P.large / 2 + borne.p / 2 && le(borne).t < P.large / 2 + 5, 'la borne est au bord de la piste');
  for (const o of [avion, borne]) {
    assert.deepEqual(choixDe(o), [{ nom: 'Retourner au Hall', action: 'hall' }]);
    // Sa « porte » est libre et c'est bien lui qu'elle ouvre.
    const q = collisionner(o.porte, ILE.objets, T);
    assert.ok(Math.hypot(q.x - o.porte.x, q.z - o.porte.z) < 1e-9, `${o.id} : porte bouchée`);
    assert.equal(batimentProche(o.porte, ILE.objets)?.id, o.id);
    assert.deepEqual(collisionner(o.porte, ILE.objets, bordDe(ILE), decorDuLieu(ILE)), collisionner(o.porte, ILE.objets, bordDe(ILE)), `${o.id} : un arbre devant`);
  }
  assert.equal(themeFenetre(avion)?.matiere, 'ticket');
  assert.deepEqual(themeFenetre(borne), { matiere: 'enseigne', couleur: REGLES.monde.fenetres.enseignes['piste-hall'], icone: 'monde-navette' });
  assert.equal(borne.nom, 'Hall WBC');
});

test('Piste : en arrivant du hall, le joueur apparaît à côté de l’avion, sur un sol libre', () => {
  const a = P.arrivee, d = Math.hypot(a.x - avion.x, a.z - avion.z);
  assert.ok(d > avion.l / 2 + REGLES.monde.rayonPerso && d < 6, `à côté de l'avion (${d.toFixed(1)} m)`);
  assert.ok(distanceRivage(T, a.x, a.z) > 2);
  assert.deepEqual(collisionner(a, ILE.objets, bordDe(ILE), decorDuLieu(ILE)), a, 'rien ne le repousse (ni mur, ni arbre)');
  // Il n'arrive pas le nez sur une fenêtre : aucune porte à portée.
  assert.equal(batimentProche(a, ILE.objets), null);
});

test('Piste : un bout de chemin relie la borne au chemin du Port, et la carte la montre (elle fait partie des chemins de l’île)', () => {
  const [acces, axe] = ILE.chemins!.slice(-4);
  assert.ok(Math.hypot(acces[acces.length - 1][0] - borne.porte.x, acces[acces.length - 1][1] - borne.porte.z) < 0.6, 'le chemin arrive devant la borne');
  const reseau = ILE.chemins!.slice(0, -4);
  assert.ok(reseau.some((c) => c.some((p, i) => i > 0 && distanceSegment(acces[0][0], acces[0][1], c[i - 1], p) < 0.6)), 'il part d’un chemin existant');
  // L'axe de la piste : du nez de l'avion au bout côté mer.
  assert.ok(Math.hypot(axe[1][0] - P.a.x, axe[1][1] - P.a.z) < 0.2);
  assert.ok(Math.hypot(axe[0][0] - avion.x, axe[0][1] - avion.z) > avion.l / 2 + 0.9);
});

// ---------- Le compteur « joueurs qui ont testé » (Corentin, 10/12/2026) ----------
import { chiffreCompteur, compteurHall, compteurQuiGrimpe, sansCompteur } from '../src/moteur';
import { readFileSync } from 'node:fs';

test('Compteur du hall : un chiffre valable est un entier de 1 au plafond ; tout le reste est refusé', () => {
  assert.equal(chiffreCompteur('128'), 128);
  assert.equal(chiffreCompteur(' 7 '), 7);
  assert.equal(chiffreCompteur(128), 128);
  assert.equal(chiffreCompteur(String(H.compteur.max)), H.compteur.max);
  for (const v of ['0', '', '-3', '1.5', '1e3', '12a', '<b>', '99999999999', String(H.compteur.max + 1), null, undefined, NaN, 0, 1.5, {}]) assert.equal(chiffreCompteur(v), null, String(v));
});

test('Compteur du hall : le chiffre de l’adresse d’abord, sinon celui gardé sur l’appareil, sinon rien (pas de zéro trompeur)', () => {
  assert.equal(compteurHall('128', null), 128); // il arrive du vrai jeu
  assert.equal(compteurHall('130', '128'), 130); // le plus récent remplace l'ancien
  assert.equal(compteurHall(null, '128'), 128); // visite suivante, sans chiffre dans l'adresse
  assert.equal(compteurHall('abc', '128'), 128); // adresse abîmée : on garde ce qu'on savait
  assert.equal(compteurHall(null, null), null); // rien de connu : pas de compteur
  assert.equal(compteurHall('0', null), null);
  assert.equal(compteurHall(null, 'n’importe quoi'), null);
});

test('Compteur du hall : le chiffre est retiré de l’adresse après lecture, le reste est gardé', () => {
  assert.equal(H.compteur.parametre, 'testeurs'); // le même nom que dans le vrai jeu
  assert.deepEqual(sansCompteur('?testeurs=128'), { chiffre: '128', recherche: '' });
  assert.deepEqual(sansCompteur('?a=1&testeurs=128&b=2'), { chiffre: '128', recherche: '?a=1&b=2' });
  assert.deepEqual(sansCompteur(''), { chiffre: null, recherche: '' });
  assert.deepEqual(sansCompteur('?a=1'), { chiffre: null, recherche: '?a=1' });
});

test('Compteur du hall : le chiffre grimpe de 0 à sa valeur, sans la dépasser ni redescendre ; animation courte', () => {
  assert.equal(compteurQuiGrimpe(128, 0), 0);
  assert.equal(compteurQuiGrimpe(128, 1), 128);
  assert.equal(compteurQuiGrimpe(128, 3), 128);
  assert.equal(compteurQuiGrimpe(128, -1), 0);
  let avant = 0;
  for (let i = 0; i <= 30; i++) { const n = compteurQuiGrimpe(128, i / 30); assert.ok(n >= avant && n <= 128); avant = n; }
  assert.ok(H.compteur.monteeMs >= 400 && H.compteur.monteeMs <= 2000);
  assert.equal(H.compteur.bulle, 'Nombre de joueurs qui ont testé !');
});

test('Compteur du hall : aucun appel à un serveur, un vrai bouton, et pas d’animation si l’appareil en demande moins', () => {
  const ecran = readFileSync(new URL('../src/page/ecrans/hall.ts', import.meta.url), 'utf8');
  const bloc = ecran.slice(ecran.indexOf('// ---------- Le compteur'), ecran.indexOf('// ---------- Le décor'));
  assert.doesNotMatch(bloc, /fetch\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/);
  assert.match(bloc, /<button type="button" class="hall-compteur"[^>]*aria-label=/);
  assert.match(bloc, /prefers-reduced-motion: reduce/);
  assert.match(bloc, /history\.replaceState/); // le chiffre ne reste pas dans l'adresse
  assert.match(bloc, /if \(testeurs === null\) return '';/); // rien de connu : rien d'affiché
  const css = readFileSync(new URL('../src/page/hall.css', import.meta.url), 'utf8');
  assert.match(css, /\.hall-compteur \{[^}]*min-width: 44px; min-height: 44px;/);
  assert.match(css, /\.hall-compteur \{[^}]*env\(safe-area-inset-top\)[^}]*env\(safe-area-inset-right\)/);
});

test('USA Adventure : guichet fermé pour les joueurs, ouvert seulement dans l’aperçu d’essai', async () => {
  const { ouvrirAventuresEssai, lieuPermis, arriveeAventure } = await import('../src/moteur');
  const usa = aventure('usa')!;
  assert.equal(usa.ouverte, false);
  assert.equal(lieuPermis('newyork'), false, 'une sauvegarde de l’aperçu ouverte dans le vrai jeu : retour au point sûr');
  ouvrirAventuresEssai(true);
  try {
    assert.equal(aventure('usa')!.ouverte, true);
    assert.equal(lieuPermis('newyork'), true);
    assert.equal(aventureOuverte().id, 'sbh', 'l’aventure mise en avant reste la première ouverte');
  } finally { ouvrirAventuresEssai(false); }
  assert.equal(aventure('usa')!.ouverte, false);
  assert.equal(lieuPermis('ile'), true);
  // On arrive à l'héliport de New York, sur un lieu qui existe ; sa carte d'embarquement a son vol à elle.
  const ou = arriveeAventure('usa')!;
  assert.equal(ou.lieu, 'newyork');
  assert.deepEqual({ x: ou.x, z: ou.z }, LIEUX.newyork.depart);
  assert.deepEqual(arriveeAventure('sbh'), { lieu: 'ile', ...REGLES.hall.piste.arrivee });
  assert.notEqual(JSON.stringify(carteEmbarquement(usa, 'Coco')), JSON.stringify(carteEmbarquement(aventure('sbh')!, 'Coco')));
});
