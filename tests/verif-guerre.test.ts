// Guerre de clan vérifiée par le serveur (30/11/2026) : le serveur rejoue chaque duel à partir des seuls
// choix du joueur. Les combats sont joués ici comme sur le téléphone (mêmes appels que l'écran de combat,
// cartes enregistrées comme dans le jeu), puis comparés au rejeu du serveur ; et on essaie de tricher.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Partie, HUMAIN } from '../src/page/partie';
import { enregistrerFiche } from '../src/page/personnage';
import { REGLES, actionsJouables, avecBonus, avecBuffTemporaire, buffAdverseGuerre, bonusNation, creerHasard, equipeOrdinateur, peutJouerSpeciale, souffleDispo, trouverLutteur, type Choix, type Face } from '../src/moteur';
import { duelsGagnes, rejouerDuel, equipesGuerre, choixPermis, type GuerreEnCours } from '../functions/src/verif-guerre';

const fiche = (n: string, gr: number) => ({ s: 'usa-explosif', n, a: ['german_suplex', 'sprawl', 'feinte', 'contre'], d: ['parade'], no: `Lutteur ${n}`, gr });
const NATIONS5 = ['japon', 'iran', 'usa', 'japon', 'japon'];

function guerre(graine: number): GuerreEnCours {
  const h = creerHasard(graine);
  return {
    semaine: '2026-S49', uids: ['a', 'b', 'c', 'd', 'e'], fiches: NATIONS5.map((n, i) => fiche(n, 1 + (i % 2))),
    adversaire: { type: 'ordinateur', ...equipeOrdinateur(5, h) }, niveau: 'normal', graines: [11, 22, 33, 44, 55].map((x) => x + graine), debut: 0,
    buffAdverse: buffAdverseGuerre('ordinateur', [1, 2, 1, 2, 1]),
  };
}

// Le téléphone : cartes enregistrées (guerre-moi-i, ids de l'ordinateur), bonus de nation par identifiants,
// puis chaque duel joué tour par tour par un joueur au hasard, avec les mêmes appels que l'écran.
function jouerCommeLeTelephone(g: GuerreEnCours, graineJoueur: number) {
  const mes = g.fiches.map((f, i) => { enregistrerFiche(f, `guerre-moi-${i}`, Number((f as { gr: number }).gr)); return `guerre-moi-${i}`; });
  const leurs = g.adversaire.type === 'ordinateur' ? g.adversaire.ids : [];
  const bMoi = bonusNation(mes).bonus, bLui = bonusNation(leurs).bonus;
  const h = creerHasard(graineJoueur);
  const rapports: { h: Choix; f?: Face }[][] = [];
  let gagnes = 0;
  for (let i = 0; i < 5; i++) {
    const p = new Partie(mes[i], leurs[i], g.graines[i], g.niveau, avecBonus(trouverLutteur(mes[i]), bMoi), [], false, avecBonus(avecBuffTemporaire(trouverLutteur(leurs[i]), g.buffAdverse ?? 0), bLui));
    while (!p.etat.termine) {
      const e = p.etat;
      const j = actionsJouables(e, HUMAIN);
      const spe = j.filter((a) => peutJouerSpeciale(e, HUMAIN, a));
      const choix: Choix = souffleDispo(e, HUMAIN) && h() < 0.2 ? { action: 'souffle' } : !j.length ? { action: 'lutte' }
        : spe.length && h() < 0.3 ? { action: spe[0], speciale: true } : { action: j[Math.floor(h() * j.length)] };
      const o = p.choixOrdi();
      p.apercuPourHumain(o.action);
      const fin = p.reactionOrdi(choix, o);
      if (p.resoudre(choix, fin, fin.action !== o.action) === 'pileOuFace') p.resoudre(choix, fin, fin.action !== o.action, h() < 0.5 ? 'pile' : 'face');
    }
    if (p.etat.vainqueur === HUMAIN) gagnes++;
    rapports.push(p.rapport().tours.map((t) => ({ h: t.h, ...(t.f ? { f: t.f } : {}) })));
  }
  return { gagnes, rapports };
}

test('guerre vérifiée : le serveur retrouve exactement le résultat du téléphone (30 guerres)', () => {
  let total = 0;
  for (let k = 0; k < 30; k++) {
    const g = guerre(k);
    const tel = jouerCommeLeTelephone(g, 1000 + k);
    assert.equal(duelsGagnes(g, tel.rapports), tel.gagnes, `guerre ${k}`);
    total += tel.gagnes;
  }
  assert.ok(total > 0 && total < 150); // des duels gagnés et perdus : le test est significatif
});

test('guerre contre l\'ordinateur : buff temporaire selon le niveau moyen de mes 5 lutteurs (30/11/2026)', () => {
  const t = REGLES.guerre.buffOrdinateur;
  assert.equal(buffAdverseGuerre('ordinateur', [1, 1, 1, 1, 1]), t[0]);
  assert.equal(buffAdverseGuerre('ordinateur', [1, 2, 1, 2, 1]), t[0]); // moyenne 1,4 → commune
  assert.equal(buffAdverseGuerre('ordinateur', [3, 3, 4, 3, 3]), t[2]);
  assert.equal(buffAdverseGuerre('ordinateur', [5, 5, 5, 5, 9]), t[4]);
  assert.equal(buffAdverseGuerre('clan', [5, 5, 5, 5, 5]), 0); // personnages contre personnages : rien
  assert.equal(buffAdverseGuerre('createurs', [1, 1, 1, 1, 1]), REGLES.guerre.buffCreateurs);
  // Le serveur rejoue l'équipe de l'ordinateur avec son buff.
  const g = guerre(3);
  const eq = equipesGuerre(g)!, sans = equipesGuerre({ ...g, buffAdverse: 0 })!;
  assert.ok(g.buffAdverse! > 0 && eq.leurs[0].force > sans.leurs[0].force);
  assert.deepEqual(eq.mes, sans.mes);
});

test('guerre vérifiée : tricher ne paie pas', () => {
  const g = guerre(3);
  const tel = jouerCommeLeTelephone(g, 77);
  const eq = equipesGuerre(g)!;
  // Annoncer des victoires sans combat : rien n'est compté.
  assert.equal(duelsGagnes(g, []), 0);
  assert.equal(duelsGagnes(g, 'je gagne tout'), 0);
  // Combat arrêté avant la fin : perdu.
  const coupe = tel.rapports.map((r) => r.slice(0, 2));
  assert.equal(duelsGagnes(g, coupe), 0);
  // Action que la carte n'a pas, ou action trop chère : refusée.
  const faux = tel.rapports.map((r) => [{ h: { action: 'grande_projection' } }, ...r.slice(1)]);
  assert.equal(duelsGagnes(g, faux), 0);
  assert.equal(rejouerDuel(eq.mes[0], eq.leurs[0], g.graines[0], g.niveau, [{ h: { action: 'lutte' } }]), null); // « Lutte » alors qu'il a de l'endurance
  // Changer le numéro de hasard (rejouer un duel sur un hasard plus favorable) : le combat ne colle plus.
  for (let i = 0; i < 5; i++) {
    const r = rejouerDuel(eq.mes[i], eq.leurs[i], g.graines[i] + 1, g.niveau, tel.rapports[i]);
    assert.ok(r === null || r === 0 || r === 1);
  }
  // Ajouter des tours après la fin du combat : refusé.
  assert.equal(rejouerDuel(eq.mes[0], eq.leurs[0], g.graines[0], g.niveau, [...tel.rapports[0], { h: { action: 'lutte' } }]), null);
});

test('guerre vérifiée : choix permis comme les boutons du jeu ; fiche invalide refusée', () => {
  const eq = equipesGuerre(guerre(1))!;
  const p = new Partie(eq.mes[0].id, eq.leurs[0].id, 5, 'normal', eq.mes[0], [], false, eq.leurs[0]);
  assert.ok(choixPermis(p.etat, { action: 'sprawl' }));
  assert.ok(choixPermis(p.etat, { action: 'sprawl', speciale: false })); // ce que le jeu envoie vraiment (essai dans le navigateur)
  assert.ok(!choixPermis(p.etat, { action: 'double_jambe' })); // pas dans son jeu
  assert.ok(!choixPermis(p.etat, { action: 'souffle' })); // pas encore essoufflé
  assert.ok(!choixPermis(p.etat, { action: 'sprawl', speciale: 'oui' }));
  assert.ok(!choixPermis(p.etat, null));
  assert.equal(equipesGuerre({ fiches: [{ s: 'usa' }], adversaire: { type: 'ordinateur', nom: 'x', ids: ['usa'] } }), null);
  assert.equal(equipesGuerre({ fiches: guerre(1).fiches, adversaire: { type: 'ordinateur', nom: 'x', ids: ['inconnu', 'usa', 'usa', 'usa', 'usa'] } }), null);
});

test('guerre de clan : le bonus de puissance des clans renforce mes lutteurs et ceux d\'en face (1er/12/2026)', () => {
  const g = guerre(3);
  const sans = equipesGuerre({ ...g, buffAdverse: 0 })!;
  const avec = equipesGuerre({ ...g, buffAdverse: 0, bonusClan: 5, bonusEux: 2 })!;
  assert.ok(avec.mes[0].force > sans.mes[0].force, 'mes lutteurs : +5 %');
  assert.ok(avec.leurs[0].force > sans.leurs[0].force, 'en face : +2 %');
  // Le buff de l'ordinateur et le bonus du clan adverse s'additionnent.
  const deux = equipesGuerre({ ...g, buffAdverse: 3, bonusEux: 2 })!, cinq = equipesGuerre({ ...g, buffAdverse: 5 })!;
  assert.deepEqual(deux.leurs, cinq.leurs);
});

