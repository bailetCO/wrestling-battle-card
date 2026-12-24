// Le son du monde (lot son de l'audit premium du 13/12/2026) : quel bruit pour quel lieu (12A), quelle musique pour quel
// écran (12B), les fondus, le raccord des boucles (src/moteur/ambiance-sonore.ts), et le poids des fichiers son.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { REGLES } from '../src/moteur/config';
import { LIEUX } from '../src/monde/lieux';
import { bornesSon, fondDuLieu, lieuDehors, musiqueVoulue, niveauFondu, pisteMusique, refermerBoucle, transition, type Piste } from '../src/moteur/ambiance-sonore';

const F = REGLES.son.fonds;

test('bruits du monde : la plage le jour, la nuit, la salle de lutte, la ville', () => {
  assert.deepEqual(fondDuLieu('ile', LIEUX, false, 1), { cle: 'fond-plage', volume: F.volume.plage, etouffe: null });
  assert.deepEqual(fondDuLieu('ile', LIEUX, true, 1), { cle: 'fond-nuit', volume: F.volume.nuit, etouffe: null });
  assert.equal(fondDuLieu('sable', LIEUX, false, 1)?.cle, 'fond-plage');
  assert.equal(fondDuLieu('pont-sable', LIEUX, false, 1)?.cle, 'fond-plage'); // un pont : la mer tout autour
  for (const salle of ['club', 'ecole', 'vestiaire', 'lutteur', 'tour']) assert.equal(fondDuLieu(salle, LIEUX, false, 1)?.cle, 'fond-salle', salle);
  assert.equal(fondDuLieu('club', LIEUX, true, 1)?.cle, 'fond-salle'); // la nuit, la salle reste une salle
  assert.deepEqual(fondDuLieu('newyork', LIEUX, false, 1), { cle: 'fond-ville', volume: F.volume.ville, etouffe: null });
});

test('bruits du monde : la ville la nuit est plus calme', () => {
  const jour = fondDuLieu('newyork', LIEUX, false, 1)!, nuit = fondDuLieu('newyork', LIEUX, true, 1)!;
  assert.equal(nuit.cle, 'fond-ville');
  assert.ok(nuit.volume < jour.volume);
});

test('bruits du monde : dans une maison, le dehors étouffé', () => {
  assert.equal(lieuDehors('boutique', LIEUX), 'ile');
  assert.equal(lieuDehors('tour-chambre', LIEUX), 'newyork'); // la chambre → la tour → la ville
  const boutique = fondDuLieu('boutique', LIEUX, false, 1)!;
  assert.equal(boutique.cle, 'fond-plage');
  assert.equal(boutique.etouffe, F.etouffe.filtreHz);
  assert.ok(boutique.volume < F.volume.plage);
  assert.equal(fondDuLieu('forge', LIEUX, true, 1)?.cle, 'fond-nuit');
  assert.equal(fondDuLieu('gare-harlem', LIEUX, false, 1)?.cle, 'fond-ville'); // une station du métro : la ville au-dessus
  assert.equal(fondDuLieu('tour-chambre', LIEUX, false, 1)?.etouffe, F.etouffe.filtreHz);
});

test('bruits du monde : le volume du joueur ; son coupé, silence ; lieu inconnu, l’île', () => {
  assert.equal(fondDuLieu('ile', LIEUX, false, 0.5)?.volume, F.volume.plage * 0.5);
  assert.equal(fondDuLieu('ile', LIEUX, false, 0), null);
  assert.deepEqual(fondDuLieu(null, LIEUX, false, 1), fondDuLieu(F.lieuParDefaut, LIEUX, false, 1));
  assert.deepEqual(fondDuLieu('lieu-inconnu', LIEUX, false, 1), fondDuLieu(F.lieuParDefaut, LIEUX, false, 1));
});

test('bruits du monde : chaque lieu du monde a son bruit, et son fichier existe', () => {
  for (const id of Object.keys(LIEUX)) {
    for (const nuit of [false, true]) {
      const p = fondDuLieu(id, LIEUX, nuit, 1);
      assert.ok(p && p.volume > 0 && p.volume <= 1, id);
      assert.ok(existsSync(`public/${REGLES.son.dossier}${p.cle}.mp3`), `${p.cle} pour ${id}`);
    }
  }
});

test('musique : le combat pendant un combat, rien sur l’écran de fin, le thème du monde ailleurs', () => {
  assert.equal(musiqueVoulue({ combat: true, fin: false }), 'combat');
  assert.equal(musiqueVoulue({ combat: false, fin: true }), null); // la fanfare de victoire joue seule
  assert.equal(musiqueVoulue({ combat: false, fin: false }), 'monde'); // monde ouvert, Hall, menus
});

test('musique : plus basse que les bruitages, coupée avec le son ou la musique', () => {
  assert.deepEqual(pisteMusique('monde', 1), { cle: 'musique-monde', volume: REGLES.son.musique.volume, etouffe: null });
  assert.equal(pisteMusique('combat', 0.5)?.volume, Math.round(REGLES.son.musique.volume * 0.5 * 1000) / 1000);
  assert.equal(pisteMusique('monde', 0), null);
  assert.equal(pisteMusique(null, 1), null);
  for (const [nom, v] of Object.entries(REGLES.son.effets)) assert.ok(REGLES.son.musique.volume < v, `musique plus forte que ${nom}`);
  assert.ok(REGLES.son.musique.victoire <= Math.max(...Object.values(REGLES.son.effets)));
});

test('musique : les trois thèmes ont leur fichier ; d’un écran à l’autre, les thèmes se croisent en fondu', () => {
  for (const f of ['musique-monde', 'musique-combat', 'musique-victoire']) assert.ok(existsSync(`public/${REGLES.son.dossier}${f}.mp3`), f);
  const monde = pisteMusique('monde', 1)!, combat = pisteMusique('combat', 1)!;
  assert.deepEqual(transition(monde, combat).map((o) => o.type), ['arreter', 'lancer']);
  assert.deepEqual(transition(combat, pisteMusique(musiqueVoulue({ combat: false, fin: true }), 1)).map((o) => o.type), ['arreter']);
});

const plage: Piste = { cle: 'fond-plage', volume: 0.35, etouffe: null };
const salle: Piste = { cle: 'fond-salle', volume: 0.3, etouffe: null };
const fondu = { entreeMs: 1500, sortieMs: 1000 };

test('fondus : même piste, rien ; autre lieu, l’ancienne s’éteint pendant que la nouvelle monte', () => {
  assert.deepEqual(transition(plage, { ...plage }, fondu), []);
  assert.deepEqual(transition(null, null, fondu), []);
  assert.deepEqual(transition(null, plage, fondu), [{ type: 'lancer', cle: 'fond-plage', volume: 0.35, etouffe: null, ms: 1500 }]);
  assert.deepEqual(transition(plage, null, fondu), [{ type: 'arreter', ms: 1000 }]);
  assert.deepEqual(transition(plage, salle, fondu), [{ type: 'arreter', ms: 1000 }, { type: 'lancer', cle: 'fond-salle', volume: 0.3, etouffe: null, ms: 1500 }]);
});

test('fondus : même bruit, autre volume ou étouffé (on entre dans une maison) : un réglage en douceur', () => {
  assert.deepEqual(transition(plage, { ...plage, volume: 0.2, etouffe: 650 }, fondu), [{ type: 'regler', volume: 0.2, etouffe: 650, ms: 1500 }]);
  assert.deepEqual(transition(plage, { ...plage, volume: 0.352 }, fondu), []); // écart trop petit pour l'entendre
  assert.equal(transition(plage, salle)[1]!.ms, REGLES.son.fondu.entreeMs); // durées de REGLES par défaut
});

test('fondus : le volume en cours de fondu (en ligne droite)', () => {
  assert.equal(niveauFondu(0, 1, 1000, 0), 0);
  assert.equal(niveauFondu(0, 1, 1000, 250), 0.25);
  assert.equal(niveauFondu(0.8, 0, 1000, 500), 0.4);
  assert.equal(niveauFondu(0, 1, 1000, 1500), 1);
  assert.equal(niveauFondu(0, 1, 1000, -10), 0);
  assert.equal(niveauFondu(0.3, 0.6, 0, 0), 0.6);
});

test('boucle : les silences ajoutés par le décodeur sont retirés', () => {
  const x = new Float32Array([0, 0, 0.0001, 0.2, -0.3, 0.1, 0, 0]);
  assert.deepEqual(bornesSon(x, 0.0005), { debut: 3, fin: 6 });
  assert.deepEqual(bornesSon(new Float32Array(4), 0.0005), { debut: 0, fin: 4 }); // tout silencieux : rien n'est coupé
});

// Une boucle de 10 périodes de sinus (sans couture), suivie de la copie de son début, comme dans fabriquer.sh.
function sinus(longueur: number, periode: number, depart = 0) {
  return Float32Array.from({ length: longueur }, (_, i) => 0.5 * Math.sin((2 * Math.PI * (i + depart)) / periode));
}
const sautMax = (x: Float32Array) => {
  let m = Math.abs(x[0]! - x[x.length - 1]!); // le raccord : la fin rejoint le début
  for (let i = 1; i < x.length; i++) m = Math.max(m, Math.abs(x[i]! - x[i - 1]!));
  return m;
};

test('boucle : refermée sans trou ni clic, même avec des bords abîmés', () => {
  const corps = sinus(1000, 100), n = 50;
  const fichier = new Float32Array(1000 + n);
  fichier.set(corps); fichier.set(corps.subarray(0, n), 1000);
  const pas = sautMax(corps); // le plus grand écart naturel entre deux échantillons
  // Des bords abîmés par le décodeur : un trou au début, un pic à la fin.
  fichier[0] = 0.4; fichier[1] = -0.4; fichier[fichier.length - 1] = 0.9;
  const [r] = refermerBoucle([fichier], n);
  assert.equal(r!.length, 1000);
  assert.ok(sautMax(r!) < pas * 1.5, `saut ${sautMax(r!)} pour ${pas}`);
});

test('boucle : silence du décodeur au début, plusieurs canaux', () => {
  const corps = sinus(1000, 100, 25), n = 50; // commence sur une crête (pas sur un zéro)
  const g = new Float32Array(30 + 1000 + n);
  g.set(corps, 30); g.set(corps.subarray(0, n), 1030);
  const d = g.map((v) => v * 0.5);
  const [a, b] = refermerBoucle([g, d], n);
  assert.equal(a!.length, 1000);
  assert.equal(b!.length, 1000);
  assert.ok(sautMax(a!) < sautMax(corps) * 1.5);
  assert.ok(Math.abs(b![500]! - a![500]! * 0.5) < 1e-6);
});

test('boucle : trop courte pour le recouvrement, rendue telle quelle', () => {
  const x = new Float32Array([0.1, 0.2, 0.3]);
  assert.deepEqual([...refermerBoucle([x], 50)[0]!], [...x]);
  assert.deepEqual(refermerBoucle([], 50), []);
});

test('poids : tous les fichiers son ensemble font moins de 2,5 Mo', () => {
  const dossier = `public/${REGLES.son.dossier}`;
  const total = readdirSync(dossier).reduce((t, f) => t + statSync(`${dossier}${f}`).size, 0);
  assert.ok(total <= 2.5e6, `${(total / 1e6).toFixed(2)} Mo`);
});

test('musique : la tension d’un Tapis Libre ne touche que la musique du combat', () => {
  const combat = pisteMusique('combat', 1)!;
  assert.deepEqual(pisteMusique('combat', 1, null), combat);
  assert.deepEqual(pisteMusique('combat', 1, 1), combat); // tension pleine : la musique d'origine
  const calme = pisteMusique('combat', 1, 0)!;
  assert.equal(calme.cle, 'musique-combat');
  assert.equal(calme.etouffe, REGLES.son.musiqueCombat.filtreBasHz);
  assert.ok(calme.volume < combat.volume);
  assert.deepEqual(pisteMusique('monde', 1, 0), pisteMusique('monde', 1));
  assert.equal(pisteMusique('combat', 0, 0.5), null); // son ou musique coupés
  assert.deepEqual(transition(calme, combat).map((o) => o.type), ['regler']); // le même morceau, en fondu
});
