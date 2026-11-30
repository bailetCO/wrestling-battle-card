// Carte Personnage en ligne (29/11/2026) : sa fiche est envoyée à l'autre téléphone, qui la vérifie et
// la reconstruit ; les deux voient exactement le même combat. Jamais de buff en ligne.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { actionsJouables } from '../src/moteur/combat';
import { creerHasard } from '../src/moteur/hasard';
import { trouverLutteur } from '../src/moteur';
import { Duel, resume, type Presence, type Salle } from '../src/page/enligne';
import { ID_ADVERSE, ID_PERSONNAGE, defDepuisFiche, enregistrerAdverse, type FichePerso } from '../src/page/personnage';
import { ILLUSTRATIONS_STUDIO } from '../src/page/illustrations-studio';

function salleMemoire() {
  const presences = new Map<string, Presence>();
  const ecouteurs = new Map<string, Set<() => void>>();
  const prevenir = (sauf: string) => { for (const [id, fs] of ecouteurs) if (id !== sauf) for (const f of fs) queueMicrotask(f); };
  return (id: string): Salle => {
    ecouteurs.set(id, new Set());
    return {
      publier(p) { presences.set(id, JSON.parse(JSON.stringify(p))); prevenir(id); },
      pairs: () => [...presences.entries()].filter(([k]) => k !== id).map(([peer, presence]) => ({ peer, presence: presence as unknown as Record<string, unknown> })),
      surChangement(fn) { ecouteurs.get(id)!.add(fn); return () => ecouteurs.get(id)!.delete(fn); },
      connecte: () => true,
      quitter() { presences.delete(id); prevenir(id); },
    };
  };
}
const attendre = (ms = 2) => new Promise((r) => setTimeout(r, ms));
async function attendreQue(cond: () => boolean, max = 20000) { const fin = Date.now() + max; while (!cond() && Date.now() < fin) await attendre(1); }
function joueurAuto(d: Duel, graine: number) {
  const h = creerHasard(graine);
  const agir = () => {
    const v = d.vue;
    if (v.phase !== 'combat' || !v.etat) return;
    if (v.aChoisir) { const j = actionsJouables(v.etat, v.moi); d.jouer(j.length ? { action: j[Math.floor(h() * j.length)] } : { action: 'lutte' }); }
    else if (v.initiative) d.decider(v.monChoix ?? { action: 'lutte' });
    else if (v.pileOuFace) d.annoncer(h() < 0.5 ? 'pile' : 'face');
  };
  d.surVue(() => queueMicrotask(agir));
  const veille = setInterval(() => { if (d.vue.phase === 'fin') clearInterval(veille); else agir(); }, 20);
  veille.unref?.();
}

const FICHE_A: FichePerso = { s: 'usa-explosif', n: 'japon', a: ['german_suplex', 'sprawl', 'feinte', 'contre'], d: ['double_jambe'], no: 'Corentin' };
const FICHE_B: FichePerso = { s: 'japon', n: 'iran', a: ['simple_jambe', 'esquive', 'feinte', 'relance'], d: [], no: 'Ami' };

test('fiche reçue : vérifiée, reconstruite d\'après la commune, illustration sous un identifiant à part', () => {
  const d = defDepuisFiche(FICHE_A, ID_ADVERSE, 2)!;
  const s = trouverLutteur('usa-explosif');
  assert.deepEqual([d.id, d.nom, d.nation, d.enduranceMax, d.force], [ID_ADVERSE, 'Corentin', 'japon', Math.round(s.enduranceMax * 0.95), Math.round(s.force * 0.95)]);
  assert.deepEqual(d.deblocages, ['double_jambe']);
  assert.deepEqual(defDepuisFiche(FICHE_A, ID_ADVERSE, 1)!.deblocages, []); // pas plus d'actions que son niveau
  // Fiches trichées ou abîmées : refusées.
  for (const f of [null, 'x', { ...FICHE_A, s: 'usa' }, { ...FICHE_A, a: ['defense', 'parade', 'esquive', 'feinte'] }, { ...FICHE_A, a: ['german_suplex', 'sprawl', 'feinte'] }]) assert.equal(defDepuisFiche(f, ID_ADVERSE), null);
  assert.equal(defDepuisFiche({ ...FICHE_A, no: 'x'.repeat(40) }, ID_ADVERSE)!.nom.length, 16);
  assert.ok(enregistrerAdverse(FICHE_A));
  assert.equal(trouverLutteur(ID_ADVERSE).nom, 'Corentin');
  assert.equal(ILLUSTRATIONS_STUDIO[ID_ADVERSE], ILLUSTRATIONS_STUDIO['usa-explosif']);
});

for (const [titre, choixB] of [['personnage contre une carte normale', null], ['deux personnages face à face', FICHE_B]] as const) {
  test(`en ligne, ${titre} : les deux téléphones voient le même combat`, async (t) => {
    const hn = creerHasard(42);
    t.mock.method(Math, 'random', () => hn());
    const salle = salleMemoire();
    const a = new Duel(salle('a'), 'hote');
    const b = new Duel(salle('b'), 'invite');
    joueurAuto(a, 1); joueurAuto(b, 2);
    await attendre();
    a.choisirLutteur(ID_PERSONNAGE, undefined, 1, {}, 0, undefined, FICHE_A);
    if (choixB) b.choisirLutteur(ID_PERSONNAGE, undefined, 1, {}, 0, undefined, choixB);
    else b.choisirLutteur('afrique', undefined);
    await attendreQue(() => a.vue.phase === 'fin' && b.vue.phase === 'fin');
    assert.equal(a.vue.phase, 'fin');
    assert.equal(b.vue.phase, 'fin');
    assert.equal(resume(a.vue.etat!), resume(b.vue.etat!));
    assert.deepEqual(a.vue.etat!.journal, b.vue.etat!.journal);
    assert.equal(a.vue.desaccord || b.vue.desaccord, false);
    // Chez l'invité, le personnage de l'hôte est connu sous l'identifiant à part.
    assert.equal(b.vue.amiLutteur, ID_ADVERSE);
    assert.equal(b.vue.etat!.joueurs[0].def.nom, 'Corentin');
    a.fermer(); b.fermer();
  });
}

test('sans fiche valide, le personnage n\'est pas choisi', async () => {
  const salle = salleMemoire();
  const a = new Duel(salle('a'), 'hote');
  await attendre();
  a.choisirLutteur(ID_PERSONNAGE, undefined);
  assert.equal(a.vue.monLutteur ?? null, null);
  a.choisirLutteur(ID_PERSONNAGE, undefined, 1, {}, 0, undefined, { ...FICHE_A, s: 'usa' });
  await attendre();
  assert.equal(a.vue.monLutteur ?? null, null);
  a.fermer();
});

// Régression (30/11/2026) : deux appuis rapides sur deux actions différentes. Avant, l'empreinte
// publiée était celle du 1er choix et le choix dévoilé le 2e : faux « désaccord » chez l'ami
// (le test « deux téléphones » ci-dessus échouait environ 1 fois sur 5 pour cette raison).
test('en ligne : deux appuis rapides sur deux actions, seul le premier compte, pas de désaccord', async (t) => {
  const hn = creerHasard(7);
  t.mock.method(Math, 'random', () => hn());
  const salle = salleMemoire();
  const a = new Duel(salle('a'), 'hote');
  const b = new Duel(salle('b'), 'invite');
  const doubleAppui = (d: Duel, graine: number) => {
    const h = creerHasard(graine);
    const agir = () => {
      const v = d.vue;
      if (v.phase !== 'combat' || !v.etat) return;
      if (v.aChoisir) {
        const j = actionsJouables(v.etat, v.moi);
        const x = j.length ? j[Math.floor(h() * j.length)] : 'lutte';
        const y = j.length > 1 ? j.find((k) => k !== x)! : x;
        void d.jouer({ action: x }); void d.jouer({ action: y }); // deux appuis dans la même fraction de seconde
      } else if (v.initiative) d.decider(v.monChoix ?? { action: 'lutte' });
      else if (v.pileOuFace) d.annoncer(h() < 0.5 ? 'pile' : 'face');
    };
    d.surVue(() => queueMicrotask(agir));
    const veille = setInterval(() => { if (d.vue.phase === 'fin') clearInterval(veille); else agir(); }, 20);
    veille.unref?.();
  };
  doubleAppui(a, 3); doubleAppui(b, 4);
  await attendre();
  a.choisirLutteur(ID_PERSONNAGE, undefined, 1, {}, 0, undefined, FICHE_A);
  b.choisirLutteur(ID_PERSONNAGE, undefined, 1, {}, 0, undefined, FICHE_B);
  await attendreQue(() => a.vue.phase === 'fin' && b.vue.phase === 'fin');
  assert.equal(a.vue.phase, 'fin');
  assert.equal(resume(a.vue.etat!), resume(b.vue.etat!));
  assert.equal(a.vue.desaccord || b.vue.desaccord, false);
  a.fermer(); b.fermer();
});
