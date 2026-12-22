// Les intérieurs du Nexus WBC (Corentin, 17/12/2026) : « Actions rapides » et « Entrer » devant chaque bâtiment, les
// actions récentes, les salles Minuit Doré et le club clandestin sous le village.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REGLES } from '../src/moteur/config';
import { actionDuChoix, actionsRapides, auNexus, batimentDeSalle, ilYa, lireRecentsNexus, noterRecent } from '../src/moteur/nexus-interieurs';
import { aUneZone } from '../src/moteur/entree-zone';
import { choixDe, ouvreFenetre } from '../src/moteur/monde';
import { hauteurNexus } from '../src/moteur/nexus';
import { LIEUX } from '../src/monde/lieux';

const N = REGLES.hall.online.nexus, I = N.interieurs, H = 3600000;

test('devant un bâtiment : deux boutons, « Actions rapides » et « Entrer », et pas d’entrée en marchant', () => {
  const nexus = LIEUX[N.lieu];
  for (const id of [...N.batiments.map((b) => b.id), N.club.id]) {
    const b = nexus.objets.find((o) => o.id === id)!;
    assert.ok(b, id);
    assert.ok(ouvreFenetre(b), `${id} : sa fenêtre s'ouvre`);
    assert.equal(choixDe(b).length, REGLES.monde.choixMax, `${id} : deux boutons`);
    assert.deepEqual(choixDe(b).map((c) => [c.action, c.arg]), [['nexusRapide', id], ['nexusEntrer', id]]);
    assert.equal(aUneZone(b), false, `${id} : pas de zone d'entrée`);
    assert.equal(b.interieur, I.salles[id].lieu);
  }
  // Ailleurs, rien ne change : une maison de l'île s'ouvre en y entrant.
  const club = LIEUX.ile.objets.find((o) => o.id === 'club')!;
  assert.equal(ouvreFenetre(club), false);
  assert.equal(aUneZone(club), true);
});

test('actions rapides : les 2 essentielles, puis jusqu’à 3 récentes (sans doublon, les plus récentes d’abord)', () => {
  const B = 'nexus-boutique';
  let r = actionsRapides(B, undefined);
  assert.deepEqual(r.essentiels.map((a) => a.id), ['objets', 'pieces']);
  assert.deepEqual(r.recents, []);
  let e = noterRecent(undefined, B, 'mercato', 1 * H);
  e = noterRecent(e, B, 'objets', 2 * H); // essentielle : déjà proposée
  e = noterRecent(e, B, 'boosters', 3 * H);
  e = noterRecent(e, B, 'offre', 4 * H);
  e = noterRecent(e, B, 'buffs', 5 * H);
  e = noterRecent(e, B, 'mercato', 6 * H); // revient en tête
  r = actionsRapides(B, e);
  assert.deepEqual(r.recents.map((x) => x.action.id), ['mercato', 'buffs', 'offre']);
  assert.equal(r.recents[0].quand, 6 * H);
  assert.equal(e[B].filter((x) => x.id === 'mercato').length, 1, 'pas de doublon');
  // Chaque bâtiment a ses propres récentes ; la sauvegarde n'en garde que `garder`.
  assert.deepEqual(actionsRapides('nexus-vestiaire', e).recents, []);
  for (let k = 0; k < 20; k++) e = noterRecent(e, B, `x${k}`, k);
  assert.equal(e[B].length, I.garder);
  assert.deepEqual(actionsRapides('inconnu', e), { essentiels: [], recents: [] });
});

test('« il y a » : à l’instant, minutes, heures, jours', () => {
  assert.equal(ilYa(0, 30000), 'à l’instant');
  assert.equal(ilYa(0, 5 * 60000), 'il y a 5 min');
  assert.equal(ilYa(0, 2 * H + 1), 'il y a 2 h');
  assert.equal(ilYa(0, 75 * H), 'il y a 3 j');
  assert.equal(ilYa(10, 0), 'à l’instant', 'une horloge en arrière ne donne pas de temps négatif');
});

test('un choix (meuble ou action rapide) retrouve son action, pour la noter', () => {
  assert.equal(actionDuChoix('nexus-boutique', { action: 'presentoir', arg: 'mercato' })?.id, 'mercato');
  assert.equal(actionDuChoix('nexus-vestiaire', { ecran: '#personnage' })?.id, 'perso');
  assert.equal(actionDuChoix('nexus-reglages', { action: 'vue', arg: 'camera' })?.id, 'vue');
  assert.equal(actionDuChoix('nexus-reglages', { action: 'vue' }), null, 'la précision compte');
  assert.equal(actionDuChoix('nexus-trappe', { action: 'club', arg: 'paliers' })?.id, 'paliers');
});

test('la sauvegarde des récentes : relue sans planter, rien d’inconnu effacé', () => {
  assert.equal(lireRecentsNexus(null), undefined);
  assert.equal(lireRecentsNexus([1]), undefined);
  const lu = lireRecentsNexus({ 'nexus-boutique': [{ id: 'mercato', quand: 5 }, { id: 3 }, 'x'], 'batiment-futur': [{ id: 'nouveau', quand: 1 }], casse: 4 });
  assert.deepEqual(lu, { 'nexus-boutique': [{ id: 'mercato', quand: 5 }], 'batiment-futur': [{ id: 'nouveau', quand: 1 }] });
});

test('chaque action ouvre quelque chose ; chaque salle a un meuble par action, et ressort devant son bâtiment', () => {
  const actions = new Set<string>(['presentoir', 'tenues', 'nexusSkins', 'son', 'compte', 'notifications', 'vue', 'club', 'equipe']);
  for (const [bat, s] of Object.entries(I.salles)) {
    assert.ok(s.actions.length >= I.essentiels, bat);
    for (const a of s.actions) assert.ok(a.ecran || (a.action && actions.has(a.action)), `${bat}/${a.id}`);
    const salle = LIEUX[s.lieu];
    assert.ok(salle?.limite, `${s.lieu} : une salle`);
    assert.equal(batimentDeSalle(s.lieu), bat);
    assert.ok(auNexus(s.lieu) && auNexus(N.lieu) && !auNexus('ile'));
    assert.deepEqual(salle.dehors, { lieu: N.lieu, objet: bat });
    const ouverts = new Set(salle.objets.flatMap((o) => o.choix ?? []).map((c) => actionDuChoix(bat, c)?.id).filter(Boolean));
    for (const a of s.actions) assert.ok(ouverts.has(a.id), `${s.lieu} : un meuble pour « ${a.nom} »`);
    for (const o of salle.objets) assert.ok((o.choix?.length ?? 0) <= REGLES.monde.choixMax, `${o.id} : deux choix au plus`);
  }
});

test('le club clandestin : une trappe à l’écart dans le village, au niveau de la place, sans chemin tracé', () => {
  const t = LIEUX[N.lieu].objets.find((o) => o.id === N.club.id)!;
  const V = N.etages.village;
  assert.ok(t.x > V.x0 && t.x < V.x1 && t.z > V.z0 && t.z < V.z1, 'dans le village');
  assert.equal(hauteurNexus(t.x, t.z), 0, 'au niveau de la place : la salle est dessous');
  assert.ok(!(N.chemins.principaux as readonly string[]).includes(N.club.id));
  for (const o of LIEUX[N.lieu].objets) if (o !== t) {
    const ecart = Math.max(Math.abs(o.x - t.x) - (o.l + t.l) / 2, Math.abs(o.z - t.z) - (o.p + t.p) / 2);
    assert.ok(ecart > 0.5, `la trappe touche ${o.id}`);
  }
});
