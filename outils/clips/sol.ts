// Le combat au sol du Tapis Libre (Corentin, 24/12/2026 : « repositionner les lutteurs selon la situation »). Deux positions qui
// tournent en boucle et les passages de l'une à l'autre, écrits à la main d'après ses mots et sa vidéo :
//   sol-cote      l'un à plat ventre, l'autre le contrôle de côté, la poitrine sur son dos, un bras autour de la taille ;
//   sol-plaque    l'un sur le dos (genoux pliés, il cherche à ponter), l'autre à plat ventre en travers de sa poitrine, un bras
//                 qui verrouille la tête, l'autre qui appuie sur le bassin ;
//   sol-ceinture  il l'enserre à la taille et monte sur un pont : l'autre passe par-dessus lui, le dos vers le tapis, et retombe à plat ventre
//                 de l'autre côté (Corentin, 25/12/2026) ;
//   sol-basculer  du ventre au dos ; sol-sortie : du dos au ventre, l'attaquant suit ; sol-ecraser : le pont écrasé ;
//   sol-switch    celui du dessous passe derrière l'autre ;
//   sol-tombe     le tombé : les épaules clouées, tout le poids dessus ;
//   les efforts qui échouent (affichage seulement) : sol-pousser, sol-ponter, sol-redresser (celui du dessous veut sortir : l'autre est
//                 soulevé puis le recouche) ; sol-tirer, sol-peser, sol-casser (celui du dessus veut marquer : l'autre résiste) ;
//                 sol-presser (« Pression », aux boutons) ;
//   sol-lever     (seul) dos → côté → ventre → sur les mains → à quatre pattes → à genoux → une jambe → la garde.
// Repères : celui du dessous est le « défenseur » du clip, le bassin en (0, 1), la tête vers -z ; l'autre est toujours à sa droite
// de l'image (+x). Pour l'autre côté, le jeu montre le même clip en miroir. Unités : releve.ts.
import type { CorpsCle, PoseEcrite, PoseVideo } from '../../src/moteur/clips-releves';
import { base, ouvertes } from './garde-base';
import { cle, corps, rond, seul, type Main, type Prise, type Vu } from './releve';
import * as DJ from './double-jambe';
import * as SJ from './simple-jambe';
import { RENVERSER, TOURNER } from './simple-jambe-finitions';

const RAD = Math.PI / 180;
type Mains = { main: Main['main']; qui: Main['qui']; cible: string; part: number; leve?: number; de?: number; a?: number }[];
const prise = (reussie: PoseEcrite[], mains: Mains, solo = false): Prise => ({
  ...(solo ? { solo: true } : {}), auSol: true, branche: 0, meneur: { reussie: solo ? 'attaquant' : 'defenseur' }, effets: { instants: { reussie: [] } }, poses: { reussie },
  mains: mains.map(({ qui, main, cible, part, leve, de, a }) => ({ qui, main, cible, part, de: de ?? -1, a: a ?? 99, fondu: 0.16, ...(leve ? { leve } : {}) })),
});
/** Le même corps, ailleurs sur le côté. */
const decale = (c: CorpsCle, dx: number, dz = 0): CorpsCle => ({ ...c, bassin: [rond(c.bassin[0] + dx), rond(c.bassin[1] + dz)] });
/** Le même corps, roulé de tours en plus (un tour complet ne change pas la pose, mais dit par où il est passé). */
const tours = (c: CorpsCle, roule: number, tourne = 0): CorpsCle => ({ ...c, roule: rond((c.roule ?? 0) + roule * RAD), ...(tourne ? { tourne: rond((c.tourne ?? 0) + tourne * RAD) } : {}) });
/** Le même corps vu dans un miroir (x devient -x) : gauche et droite échangées, le buste et la tête tournés de l'autre côté. */
const reflet = (c: CorpsCle): CorpsCle => {
  const { tourne, roule, ...reste } = c, pieces: Record<string, number> = {};
  for (const [n, v] of Object.entries(c.pieces)) pieces[/Gauche$/.test(n) ? n.replace('Gauche', /jambe/i.test(n) ? 'Droite' : 'Droit') : n.replace(/Droite?$/, 'Gauche')] = /^(tourne|incline)(Buste|Tete)$/.test(n) ? -v : v;
  return { ...reste, bassin: [rond(-c.bassin[0]), c.bassin[1]], ...(tourne ? { tourne: -tourne } : {}), ...(roule ? { roule: -roule } : {}), pieces };
};

// ---------- À plat ventre, contrôlé de côté ----------
const VENTRE = corps(0, 1, { dos: 90, buste: 2, tete: -22, local: true, G: [4, 10, 0, 14], D: [52, 84, 0, 40], bG: [28, 128, 52], bD: [28, 128, 52] });
const COTE = corps(0.27, 1.0, { dos: 66, buste: 26, tete: 4, tourne: -122, G: [-56, -74, 30, 22], D: [30, -86, 50, 24], bG: [60, 80, 5], bD: [60, 95, 10] });
const MAINS_COTE = (de?: number, a?: number): Mains => [{ qui: 'attaquant', main: 'Gauche', cible: 'cuisseGauche', part: 0.05, de, a }, { qui: 'attaquant', main: 'Droit', cible: 'brasGauche', part: 0.3, de, a }];
const SES_MAINS = (de?: number, a?: number): Mains => [{ qui: 'defenseur', main: 'Gauche', cible: 'tapis', part: 0, de, a }, { qui: 'defenseur', main: 'Droit', cible: 'tapis', part: 0, de, a }];
// Le poids (24/12/2026, « le corps entier de l'attaquant réagit ») : celui du dessous pousse le premier ; l'autre est soulevé un instant
// après, il jette les jambes en arrière, hanches basses, et le recouche. Deux poussées différentes par boucle : jamais un métronome.
const VENTRE_RAMASSE = corps(0, 1, { dos: 89, buste: -2, tete: -20, local: true, G: [6, 12, 0, 15], D: [60, 96, 0, 40], bG: [20, 128, 40], bD: [20, 128, 40] });
const VENTRE_MONTE = corps(0, 1, { dos: 81, buste: -14, tete: -18, local: true, G: [10, 14, 0, 16], D: [70, 104, 0, 40], bG: [22, 74, 42], bD: [22, 74, 42] });
const VENTRE_PLAT = corps(0, 1, { dos: 90, buste: 6, tete: -8, local: true, G: [2, 8, 0, 17], D: [44, 72, 0, 42], bG: [52, 96, 56], bD: [52, 96, 56] });
const COTE_LEVE = corps(0.29, 1.01, { dos: 57, buste: 20, tete: -6, tourne: -124, G: [-42, -72, 30, 24], D: [38, -84, 50, 26], bG: [60, 76, 5], bD: [60, 88, 10] });
const COTE_ECRASE = corps(0.25, 1.05, { dos: 76, buste: 22, tete: 8, tourne: -128, G: [-68, -80, 34, 30], D: [-24, -80, 44, 32], bG: [60, 84, 5], bD: [60, 98, 10] });
const cote = prise([
  cle(0, COTE, VENTRE), cle(0.36, corps(0.265, 1.01, { dos: 68, buste: 26, tete: 4, tourne: -123, G: [-55, -75, 32, 22], D: [28, -86, 50, 24], bG: [60, 80, 5], bD: [60, 95, 10] }), VENTRE_RAMASSE),
  cle(0.72, corps(0.28, 1.01, { dos: 61, buste: 22, tete: -2, tourne: -124, G: [-46, -73, 30, 23], D: [36, -85, 50, 25], bG: [60, 78, 5], bD: [60, 90, 10] }), VENTRE_MONTE), cle(0.92, COTE_LEVE, VENTRE_MONTE),
  cle(1.28, COTE_ECRASE, VENTRE_PLAT), cle(1.7, corps(0.25, 1.04, { dos: 72, buste: 25, tete: 5, tourne: -128, G: [-60, -78, 34, 26], D: [4, -84, 48, 28], bG: [60, 82, 5], bD: [60, 96, 10] }), VENTRE_PLAT),
  // La seconde : il ramène un genou pour ramper ; l'autre pivote avec lui et le retient par la taille.
  cle(2.3, corps(0.24, 1.05, { dos: 68, buste: 26, tete: 0, tourne: -134, G: [-48, -78, 38, 20], D: [32, -86, 50, 26], bG: [60, 80, 5], bD: [60, 95, 10] }), corps(0, 0.99, { dos: 86, buste: -6, tete: -16, local: true, G: [12, 20, 0, 16], D: [84, 122, 0, 38], bG: [40, 104, 48], bD: [60, 84, 44] })),
  cle(2.75, corps(0.25, 1.04, { dos: 74, buste: 24, tete: 6, tourne: -130, G: [-58, -80, 36, 24], D: [20, -85, 50, 28], bG: [60, 82, 5], bD: [60, 96, 10] }), corps(0, 1, { dos: 90, buste: 4, tete: -12, local: true, G: [4, 10, 0, 16], D: [60, 92, 0, 42], bG: [44, 112, 52], bD: [48, 104, 52] })),
  cle(3.7, COTE, VENTRE),
], [...MAINS_COTE(), ...SES_MAINS()]);
// Il pousse sur ses mains pour se relever et ne passe pas : l'autre est soulevé, jette les jambes en arrière et l'aplatit de tout son poids.
const pousser = prise([
  cle(0, COTE, VENTRE), cle(0.16, COTE, VENTRE_RAMASSE),
  cle(0.4, corps(0.29, 1.0, { dos: 58, buste: 20, tete: -4, tourne: -122, G: [-40, -72, 30, 24], D: [40, -84, 50, 25], bG: [60, 76, 5], bD: [60, 88, 10] }), corps(0, 1, { dos: 76, buste: -14, tete: -20, local: true, G: [24, 40, 0, 16], D: [84, 118, 0, 36], bG: [16, 44, 36], bD: [16, 44, 36] })),
  cle(0.54, corps(0.29, 1.01, { dos: 51, buste: 18, tete: -10, tourne: -124, G: [-34, -70, 30, 26], D: [36, -84, 50, 28], bG: [60, 74, 5], bD: [60, 84, 10] }), corps(0, 1, { dos: 74, buste: -14, tete: -22, local: true, G: [28, 46, 0, 16], D: [86, 122, 0, 36], bG: [14, 38, 34], bD: [14, 38, 34] })),
  cle(0.8, corps(0.24, 1.05, { dos: 78, buste: 18, tete: 4, tourne: -128, G: [-74, -80, 34, 34], D: [-56, -78, 40, 34], bG: [60, 84, 5], bD: [60, 98, 10] }), corps(0, 1, { dos: 86, buste: -2, tete: -14, local: true, G: [10, 16, 0, 18], D: [60, 90, 0, 42], bG: [46, 88, 52], bD: [46, 88, 52] })),
  cle(0.96, corps(0.24, 1.05, { dos: 79, buste: 20, tete: 8, tourne: -128, G: [-76, -81, 34, 34], D: [-56, -78, 40, 34], bG: [60, 84, 5], bD: [60, 98, 10] }), VENTRE_PLAT),
  cle(1.4, COTE, VENTRE),
], [...MAINS_COTE(), ...SES_MAINS()]);
// Il le ceinture et tire pour le retourner, sans y arriver : l'autre se soulève, écarte une jambe, redescend et l'entraîne avec lui.
const tirer = prise([
  cle(0, COTE, VENTRE), cle(0.2, corps(0.25, 1.02, { dos: 72, buste: 26, tete: 6, tourne: -118, G: [-54, -78, 36, 22], D: [34, -86, 50, 24], bG: [70, 90, 10], bD: [70, 100, 10] }), VENTRE),
  cle(0.48, corps(0.26, 0.99, { dos: 57, buste: 26, tete: -4, tourne: -112, G: [-34, -78, 44, 24], D: [44, -84, 50, 26], bG: [70, 88, 10], bD: [70, 96, 10] }), corps(-0.01, 1, { y: 0.17, dos: 88, roule: -24, buste: 4, tete: -12, local: true, G: [14, 26, 0, 16], D: [34, 44, 0, 56], bG: [40, 116, 48], bD: [60, 70, 60] })),
  cle(0.62, corps(0.26, 0.99, { dos: 56, buste: 26, tete: -8, tourne: -112, G: [-32, -78, 44, 24], D: [46, -84, 50, 26], bG: [70, 88, 10], bD: [70, 96, 10] }), corps(-0.01, 1, { y: 0.165, dos: 88, roule: -20, buste: 2, tete: -14, local: true, G: [12, 22, 0, 18], D: [30, 38, 0, 60], bG: [40, 112, 50], bD: [62, 62, 62] })),
  cle(0.9, corps(0.25, 1.03, { dos: 73, buste: 26, tete: 6, tourne: -120, G: [-58, -78, 36, 24], D: [18, -85, 50, 28], bG: [64, 84, 8], bD: [64, 98, 10] }), corps(0, 1, { dos: 90, buste: 4, tete: -10, local: true, G: [6, 12, 0, 20], D: [40, 60, 0, 54], bG: [44, 104, 54], bD: [52, 90, 56] })),
  cle(1.4, COTE, VENTRE),
], [...MAINS_COTE(-1, 0.3), { qui: 'attaquant', main: 'Gauche', cible: 'bassin', part: 0.7, leve: 0.03, de: 0.16, a: 0.9 }, { qui: 'attaquant', main: 'Droit', cible: 'bassin', part: 0.9, leve: 0.03, de: 0.16, a: 0.9 }, ...MAINS_COTE(0.84), ...SES_MAINS()]);

// Aux boutons (Réflexe), « Pression » : il se soulève un peu et laisse tomber sa poitrine sur son dos ; les bras de l'autre s'écartent.
const presser = prise([
  cle(0, COTE, VENTRE), cle(0.24, corps(0.28, 1.01, { dos: 61, buste: 24, tete: -2, tourne: -123, G: [-46, -74, 32, 24], D: [36, -85, 50, 25], bG: [60, 78, 5], bD: [60, 92, 10] }), VENTRE_RAMASSE),
  cle(0.46, corps(0.24, 1.05, { dos: 79, buste: 20, tete: 8, tourne: -128, G: [-70, -80, 34, 30], D: [24, -86, 50, 27], bG: [60, 84, 5], bD: [60, 98, 10] }), VENTRE_PLAT),
  cle(0.76, corps(0.245, 1.05, { dos: 78, buste: 21, tete: 8, tourne: -128, G: [-70, -80, 34, 30], D: [22, -86, 50, 27], bG: [60, 84, 5], bD: [60, 98, 10] }), VENTRE_PLAT), cle(1.3, COTE, VENTRE),
], [...MAINS_COTE(), ...SES_MAINS()]);

// ---------- La position de l'arbitre (Folkstyle) : l'un à quatre pattes, l'autre un genou au sol, un bras autour de la taille ----------
const QUATRE = corps(0, 1, { dos: 78, buste: 4, tete: -22, G: [2, -86, 50, 14], D: [14, -84, 50, 18], bG: [8, 16, 26], bD: [8, 16, 26] });
const QUATRE_BAS = corps(0, 1.01, { dos: 80, buste: 2, tete: -26, G: [0, -86, 50, 15], D: [12, -84, 50, 19], bG: [10, 20, 28], bD: [10, 20, 28] });
const GENOU = corps(0.27, 1.04, { dos: 46, buste: 26, tete: 8, tourne: -118, G: [-26, -76, 30, 20], D: [66, -30, 0, 22], bG: [60, 80, 5], bD: [60, 84, 10] });
const GENOU_BAS = corps(0.26, 1.05, { dos: 49, buste: 26, tete: 6, tourne: -121, G: [-28, -78, 32, 20], D: [68, -32, 0, 22], bG: [60, 80, 5], bD: [60, 84, 10] });
const MAINS_QUATRE = (de?: number, a?: number): Mains => [{ qui: 'attaquant', main: 'Gauche', cible: 'bassin', part: 0.6, leve: 0.02, de, a }, { qui: 'attaquant', main: 'Droit', cible: 'brasGauche', part: 0.8, de, a }];
// Celui du dessous recule sur ses talons, puis pousse vers l'avant ; l'autre garde la poitrine sur son dos et change d'appui avec lui.
const arbitre = prise([cle(0, GENOU, QUATRE),
  cle(0.7, corps(0.27, 1.08, { dos: 42, buste: 28, tete: 6, tourne: -116, G: [-18, -78, 34, 20], D: [66, -30, 0, 22], bG: [60, 80, 5], bD: [60, 84, 10] }), corps(0, 1.03, { dos: 74, buste: 6, tete: -18, G: [10, -87, 50, 14], D: [22, -85, 50, 18], bG: [6, 14, 30], bD: [10, 18, 26] })),
  cle(1.15, GENOU_BAS, QUATRE_BAS),
  cle(1.75, corps(0.26, 1.05, { dos: 54, buste: 26, tete: 8, tourne: -121, G: [-36, -78, 32, 22], D: [66, -34, 0, 24], bG: [60, 82, 5], bD: [60, 86, 10] }), corps(0, 0.99, { dos: 81, buste: 1, tete: -28, G: [-3, -86, 50, 16], D: [7, -84, 50, 20], bG: [12, 20, 30], bD: [6, 18, 28] })),
  cle(2.2, GENOU_BAS, QUATRE_BAS), cle(3.1, GENOU, QUATRE)],
  [...MAINS_QUATRE(), ...SES_MAINS()]);
// Il pousse pour se redresser : l'autre monte avec lui, puis le ramène au tapis en pesant sur son dos.
const redresser = prise([
  cle(0, GENOU, QUATRE), cle(0.16, GENOU_BAS, QUATRE_BAS),
  cle(0.42, corps(0.27, 1.05, { dos: 36, buste: 22, tete: 2, tourne: -118, G: [-14, -78, 36, 20], D: [72, -20, 0, 22], bG: [60, 80, 5], bD: [60, 84, 10] }), corps(0, 1.01, { dos: 56, buste: 2, tete: -20, G: [16, -86, 50, 15], D: [28, -84, 50, 19], bG: [16, 34, 26], bD: [16, 34, 26] })),
  cle(0.58, corps(0.27, 1.06, { dos: 32, buste: 20, tete: -2, tourne: -118, G: [-10, -78, 36, 20], D: [74, -16, 0, 22], bG: [60, 80, 5], bD: [60, 84, 10] }), corps(0, 1.02, { dos: 52, buste: 0, tete: -18, G: [20, -86, 50, 15], D: [32, -84, 50, 19], bG: [18, 38, 26], bD: [18, 38, 26] })),
  cle(0.88, corps(0.25, 1.05, { dos: 60, buste: 26, tete: 8, tourne: -122, G: [-44, -78, 34, 24], D: [54, -44, 0, 26], bG: [60, 82, 5], bD: [60, 88, 10] }), corps(0, 1.02, { dos: 84, buste: 4, tete: -28, G: [2, -86, 50, 17], D: [14, -84, 50, 21], bG: [14, 34, 32], bD: [14, 34, 32] })),
  cle(1.4, GENOU, QUATRE),
], [...MAINS_QUATRE(), ...SES_MAINS(-1, 0.34), ...SES_MAINS(0.72)]);
// Il pousse pour le mettre à plat : les coudes plient, il tient, et repousse l'autre vers le haut.
const casser = prise([
  cle(0, GENOU, QUATRE), cle(0.18, corps(0.29, 1.07, { dos: 42, buste: 24, tete: 4, tourne: -118, G: [-20, -76, 32, 20], D: [68, -28, 0, 22], bG: [60, 80, 5], bD: [60, 84, 10] }), QUATRE),
  cle(0.44, corps(0.26, 1.02, { dos: 60, buste: 26, tete: 10, tourne: -122, G: [-44, -78, 34, 24], D: [58, -44, 0, 26], bG: [60, 82, 5], bD: [60, 88, 10] }), corps(0, 0.99, { dos: 88, buste: 6, tete: -32, G: [-6, -86, 50, 18], D: [6, -84, 50, 22], bG: [22, 74, 38], bD: [22, 74, 38] })),
  cle(0.6, corps(0.26, 1.02, { dos: 61, buste: 26, tete: 10, tourne: -122, G: [-46, -78, 34, 24], D: [57, -45, 0, 26], bG: [60, 82, 5], bD: [60, 88, 10] }), corps(0, 0.99, { dos: 89, buste: 6, tete: -32, G: [-6, -86, 50, 18], D: [6, -84, 50, 22], bG: [24, 78, 38], bD: [24, 78, 38] })),
  cle(0.92, corps(0.27, 1.05, { dos: 40, buste: 24, tete: 2, tourne: -118, G: [-20, -76, 30, 20], D: [68, -26, 0, 22], bG: [60, 80, 5], bD: [60, 84, 10] }), corps(0, 1.01, { dos: 73, buste: 0, tete: -18, G: [4, -86, 50, 14], D: [16, -84, 50, 18], bG: [4, 10, 25], bD: [4, 10, 25] })),
  cle(1.4, GENOU, QUATRE),
], [...MAINS_QUATRE(), ...SES_MAINS()]);

// ---------- Sur le dos, plaqué ----------
const DOS = corps(0, 1, { dos: 90, roule: 180, buste: 4, tete: 14, local: true, G: [58, 100, 0, 14], D: [50, 88, 0, 20], bG: [60, 80, 40], bD: [40, 95, 30] });
const PLAQUE = corps(0.28, 0.84, { dos: 74, buste: 24, tete: 2, tourne: -90, G: [-70, -79, 40, 30], D: [-64, -77, 40, 26], bG: [70, 90, 10], bD: [80, 110, 10] });
const PLAQUE_PESE = corps(0.25, 0.83, { dos: 77, buste: 20, tete: 0, tourne: -97, G: [-74, -80, 40, 32], D: [-60, -78, 40, 30], bG: [70, 90, 10], bD: [80, 110, 10] });
const MAINS_PLAQUE = (de?: number, a?: number): Mains => [{ qui: 'attaquant', main: 'Gauche', cible: 'bassin', part: 0.5, leve: 0.02, de, a }, { qui: 'attaquant', main: 'Droit', cible: 'epaules', part: 0, de, a }];
// Soulevé par le pont, il recule un pied pour s'élargir ; puis il pousse sur ses orteils, hanches basses, la poitrine sur la sienne.
const PLAQUE_LEVE = corps(0.29, 0.85, { dos: 65, buste: 20, tete: -8, tourne: -92, G: [-56, -68, 34, 36], D: [-48, -70, 38, 32], bG: [70, 84, 10], bD: [80, 104, 10] });
const PLAQUE_ECRASE = corps(0.23, 0.83, { dos: 81, buste: 16, tete: 6, tourne: -97, G: [-79, -83, 40, 38], D: [-73, -81, 40, 36], bG: [70, 92, 10], bD: [80, 112, 10] });
const DOS_PREPARE = corps(0, 1, { dos: 90, roule: 180, buste: 2, tete: 6, local: true, G: [62, 116, 0, 14], D: [56, 106, 0, 20], bG: [64, 74, 42], bD: [44, 90, 32] });
const DOS_GRAND_PONT = corps(0, 1, { y: 0.19, dos: 101, roule: 180, buste: -10, tete: -12, local: true, G: [44, 106, 0, 16], D: [38, 100, 0, 22], bG: [84, 50, 44], bD: [60, 76, 34] });
const DOS_PLAT = corps(0, 1, { dos: 90, roule: 180, buste: 2, tete: 10, local: true, G: [40, 70, 0, 22], D: [32, 58, 0, 26], bG: [58, 64, 56], bD: [48, 72, 48] });
const plaque = prise([
  cle(0, PLAQUE, DOS), cle(0.32, PLAQUE_PESE, DOS_PREPARE), cle(0.62, corps(0.29, 0.845, { dos: 67, buste: 20, tete: -4, tourne: -91, G: [-62, -73, 38, 33], D: [-55, -73, 38, 29], bG: [70, 87, 10], bD: [80, 107, 10] }), DOS_GRAND_PONT),
  cle(0.8, PLAQUE_LEVE, corps(0, 1, { y: 0.17, dos: 100, roule: 180, buste: -9, tete: -10, local: true, G: [45, 105, 0, 16], D: [39, 99, 0, 22], bG: [82, 54, 44], bD: [58, 78, 34] })),
  cle(1.14, PLAQUE_ECRASE, DOS_PLAT), cle(1.42, corps(0.245, 0.83, { dos: 77, buste: 20, tete: 2, tourne: -96, G: [-75, -81, 40, 35], D: [-66, -79, 40, 32], bG: [70, 91, 10], bD: [80, 111, 10] }), DOS_PLAT),
  // La seconde : il se tourne sur une épaule pour glisser dehors ; l'autre suit la tête, pivote et le remet à plat.
  cle(1.95, PLAQUE_PESE, corps(0, 1, { dos: 90, roule: 178, buste: 4, tete: 10, local: true, G: [60, 110, 0, 14], D: [50, 94, 0, 20], bG: [70, 70, 40], bD: [48, 88, 30] })),
  cle(2.3, corps(0.27, 0.82, { dos: 68, buste: 22, tete: -4, tourne: -99, G: [-60, -76, 40, 32], D: [-46, -74, 40, 28], bG: [70, 88, 10], bD: [80, 108, 10] }), corps(-0.02, 1, { y: 0.13, dos: 93, roule: 154, buste: 2, tete: 0, local: true, G: [52, 104, 0, 16], D: [40, 88, 0, 22], bG: [86, 56, 40], bD: [58, 80, 32] })),
  cle(2.72, corps(0.23, 0.81, { dos: 80, buste: 18, tete: 6, tourne: -103, G: [-78, -82, 40, 38], D: [-68, -80, 40, 34], bG: [70, 92, 10], bD: [80, 112, 10] }), corps(-0.01, 1, { dos: 90, roule: 177, buste: 4, tete: 12, local: true, G: [48, 84, 0, 18], D: [42, 74, 0, 22], bG: [62, 72, 48], bD: [46, 84, 40] })),
  cle(3.7, PLAQUE, DOS),
], MAINS_PLAQUE());
// Le tombé : les deux épaules clouées ; il cherche encore un pont, mais seules les hanches montent, et tout le poids reste sur lui.
const tombe = prise([
  cle(0, PLAQUE, DOS), cle(0.18, corps(0.28, 0.845, { dos: 72, buste: 24, tete: 0, tourne: -92, G: [-66, -77, 40, 33], D: [-59, -76, 40, 29], bG: [70, 88, 10], bD: [80, 108, 10] }), DOS),
  cle(0.44, PLAQUE_ECRASE, DOS_PLAT),
  cle(0.8, corps(0.22, 0.83, { dos: 82, buste: 14, tete: 8, tourne: -98, G: [-80, -83, 40, 40], D: [-68, -80, 40, 38], bG: [70, 92, 10], bD: [80, 112, 10] }), corps(0, 1, { y: 0.115, dos: 95, roule: 180, buste: -4, tete: 4, local: true, G: [50, 98, 0, 18], D: [40, 86, 0, 24], bG: [70, 50, 54], bD: [54, 62, 48] })),
  cle(1.12, PLAQUE_ECRASE, DOS_PLAT), cle(1.4, corps(0.225, 0.83, { dos: 82, buste: 14, tete: 8, tourne: -97, G: [-80, -83, 40, 39], D: [-75, -81, 40, 37], bG: [70, 92, 10], bD: [80, 112, 10] }), corps(0, 1, { dos: 90, roule: 180, buste: 2, tete: 12, local: true, G: [28, 46, 0, 26], D: [22, 38, 0, 30], bG: [54, 44, 64], bD: [46, 54, 56] })),
  cle(2.4, PLAQUE_ECRASE, corps(0, 1, { dos: 90, roule: 180, buste: 2, tete: 12, local: true, G: [26, 42, 0, 26], D: [20, 34, 0, 30], bG: [52, 40, 66], bD: [44, 50, 58] })),
], MAINS_PLAQUE());
// Son pont ne suffit pas : il soulève l'autre d'un coup, qui s'élargit, retombe de tout son poids et le recouche.
const ponter = prise([
  cle(0, PLAQUE, DOS), cle(0.16, PLAQUE_PESE, DOS_PREPARE),
  cle(0.42, corps(0.29, 0.85, { dos: 65, buste: 20, tete: -8, tourne: -92, G: [-58, -72, 36, 34], D: [-48, -72, 38, 30], bG: [70, 84, 10], bD: [80, 104, 10] }), corps(0, 1, { y: 0.24, dos: 105, roule: 174, buste: -12, tete: -16, local: true, G: [40, 108, 0, 18], D: [36, 104, 0, 24], bG: [92, 38, 40], bD: [72, 66, 34] })),
  cle(0.56, corps(0.3, 0.855, { dos: 60, buste: 20, tete: -12, tourne: -92, G: [-52, -68, 32, 40], D: [-40, -69, 36, 36], bG: [70, 80, 10], bD: [80, 98, 10] }), corps(0, 1, { y: 0.23, dos: 104, roule: 172, buste: -12, tete: -16, local: true, G: [40, 108, 0, 18], D: [36, 104, 0, 24], bG: [94, 34, 40], bD: [74, 62, 34] })),
  cle(0.86, corps(0.23, 0.83, { dos: 82, buste: 14, tete: 4, tourne: -97, G: [-80, -83, 40, 40], D: [-74, -81, 40, 38], bG: [70, 92, 10], bD: [80, 112, 10] }), DOS_PLAT),
  cle(1.04, PLAQUE_ECRASE, DOS_PLAT), cle(1.4, PLAQUE, DOS),
], MAINS_PLAQUE());
// Il se jette de tout son poids pour le clouer, mais l'autre cadre avec les bras et les hanches et le repousse un instant.
const peser = prise([
  cle(0, PLAQUE, DOS), cle(0.2, corps(0.29, 0.845, { dos: 70, buste: 24, tete: -2, tourne: -92, G: [-58, -76, 40, 32], D: [-50, -75, 40, 30], bG: [70, 88, 10], bD: [80, 106, 10] }), DOS_PREPARE),
  cle(0.44, PLAQUE_ECRASE, DOS_PLAT), cle(0.7, corps(0.305, 0.85, { dos: 67, buste: 21, tete: -6, tourne: -90, G: [-58, -72, 36, 34], D: [-50, -73, 38, 30], bG: [70, 86, 10], bD: [80, 106, 10] }), corps(-0.02, 1, { y: 0.17, dos: 98, roule: 168, buste: -6, tete: -6, local: true, G: [48, 106, 0, 16], D: [40, 98, 0, 22], bG: [88, 44, 40], bD: [66, 68, 34] })),
  cle(1.05, corps(0.26, 0.835, { dos: 77, buste: 20, tete: 2, tourne: -94, G: [-74, -80, 40, 34], D: [-66, -78, 40, 30], bG: [70, 90, 10], bD: [80, 110, 10] }), corps(0, 1, { dos: 90, roule: 179, buste: 4, tete: 10, local: true, G: [50, 88, 0, 16], D: [42, 78, 0, 22], bG: [62, 72, 46], bD: [44, 86, 36] })),
  cle(1.4, PLAQUE, DOS),
], MAINS_PLAQUE());

// ---------- La ceinture en pont : il l'enserre à la taille, monte sur un vrai pont, l'autre passe par-dessus lui, le dos vers le tapis ----------
export const ROULE_X = 0.32;
interface Tour { tour: number; pont: number; /** Le pont de l'autre : il suit la pente du ventre qui le porte. */ pontD?: number; x: number; haut: number; ecart?: number;
  A: Partial<Vu> & Pick<Vu, 'G' | 'D'>; Df: Partial<Vu> & Pick<Vu, 'G' | 'D' | 'bG' | 'bD'> }
/** Les deux corps collés (la poitrine de l'un sur le dos de l'autre) à un instant du tour. `tour` : de combien ils ont roulé (degrés : 90, sur le
 *  côté ; 180, celui du dessous est passé dessus, le ventre vers le ciel) ; `pont` : de 0 (couché) à 1 (hanches hautes, le corps cambré, les
 *  pieds à plat) ; `x` : le bassin de l'attaquant ; `haut` : la hauteur du bassin de celui qui est dessous ; `ecart` : entre les deux bassins. */
const pont = (t: number, { tour, pont, pontD = pont, x, haut, ecart = 0.15, A, Df }: Tour): PoseEcrite => {
  const s = Math.sin(tour * RAD), c = Math.cos(tour * RAD), penche = 90 + 30 * pont, sp = Math.sin(penche * RAD), cp = Math.cos(penche * RAD), monte = 0.13, z = 1.11;
  // Du bassin de l'attaquant à celui de l'autre : devant lui (`ecart`), et un peu plus près de sa tête (`monte`) : ses bras sont à la taille.
  const dx = -s * ecart, dy = -c * sp * ecart + cp * monte, dz = -c * cp * ecart - sp * monte;
  return cle(t,
    corps(rond(x), z, { y: rond(haut + Math.max(0, -dy)), dos: penche, roule: tour, tourne: -180, buste: 6 - 16 * pont, tete: 10 + 6 * pont, local: true, bG: [70, 60, 34], bD: [70, 60, 34], vrilleBras: [-95, -95], ...A }),
    corps(rond(x + dx), rond(z + dz), { y: rond(haut + Math.max(0, dy)), dos: 90 + 24 * pontD, roule: tour, buste: 4 - 8 * pontD, tete: 8 - 4 * pontD, local: true, ...Df }));
};
const PIEDS = [-16, 96, 0, 20], serre = (de: number, a: number, cible: string, part: number, leve: number): Mains => (['Gauche', 'Droit'] as const).map((main) => ({ qui: 'attaquant', main, cible, part, leve, de, a }));
const ceinture = prise([
  cle(0, COTE, VENTRE),
  // Il glisse les bras autour de la taille et se laisse tomber sur son côté, les hanches déjà dessous.
  pont(0.22, { tour: 52, pont: 0, x: 0.22, haut: 0.14, ecart: 0.25, A: { roule: 36, dos: 82, tourne: -152, buste: -4, tete: -24, G: [6, 30, 0, 8], D: [44, 84, 0, 18] }, Df: { roule: 10, G: [4, 10, 0, 16], D: [30, 50, 0, 30], bG: [36, 112, 40], bD: [104, 70, 16] } }),
  pont(0.42, { tour: 92, pont: 0.3, pontD: 0.1, x: 0.21, haut: 0.15, ecart: 0.17, A: { buste: -4, tete: -20, G: [24, 84, 0, -4], D: [14, 74, 0, 22], vrilleJambes: [30, 0] }, Df: { G: [6, 30, 0, -2], D: [10, 40, 0, 14], bG: [44, 76, 6], bD: [112, 50, -8] } }),
  pont(0.6, { tour: 138, pont: 0.9, pontD: 0.7, x: 0.18, haut: 0.22, A: { G: [-6, 92, 0, 12], D: [-14, 92, 0, 22], vrilleJambes: [36, -22] }, Df: { G: [-4, 40, 0, 8], D: [-4, 46, 0, 16], bG: [70, 60, 26], bD: [100, 50, 44] } }),
  pont(0.76, { tour: 184, pont: 1, x: 0.16, haut: 0.24, A: { G: PIEDS, D: PIEDS }, Df: { G: [-10, 46, 0, 18], D: [-6, 54, 0, 16], bG: [104, 44, 50], bD: [104, 44, 50] } }),
  pont(0.92, { tour: 232, pont: 0.85, pontD: 0.6, x: 0.14, haut: 0.22, A: { G: [-14, 92, 0, 22], D: [-6, 92, 0, 12], vrilleJambes: [-22, 36] }, Df: { G: [-4, 46, 0, 16], D: [-4, 40, 0, 8], bG: [100, 50, 44], bD: [70, 60, 26] } }),
  // La retombée : son pied gauche reste au tapis et le porte jusqu'à l'arrivée (sinon il flotterait au-dessus de l'autre).
  pont(1.1, { tour: 268, pont: 0.3, pontD: 0, x: 0.1, haut: 0.15, ecart: 0.17, A: { buste: -4, tete: -20, G: [23, 79, 0, 40], D: [-13, 70, 0, 1], vrilleJambes: [-27, 32] }, Df: { G: [10, 40, 0, 14], D: [6, 30, 0, -2], bG: [112, 50, -8], bD: [44, 76, 6] } }),
  pont(1.29, { tour: 308, pont: 0, x: 0.1, haut: 0.155, ecart: 0.25, A: { roule: 324, dos: 82, tourne: -208, buste: -4, tete: -24, y: 0.293, G: [56, 56, 0, 35], D: [5, 22, 0, -7], vrilleJambes: [-34, -31] }, Df: { roule: 350, G: [30, 50, 0, 30], D: [4, 10, 0, 16], bG: [104, 70, 16], bD: [36, 112, 40] } }),
  cle(1.5, decale(tours(reflet(COTE), 360, -360), ROULE_X), decale(tours(reflet(VENTRE), 360), ROULE_X)),
  // Les mains jointes autour de la taille ; pendant le pont, sur le ventre de l'autre, tourné vers le ciel.
], [...MAINS_COTE(-1, 0.18), ...SES_MAINS(-1, 0.2), ...serre(0.08, 0.62, 'buste', 0.1, 0.14), ...serre(0.46, 1.06, 'buste', 0.1, 0.21), ...serre(0.9, 1.34, 'buste', 0.1, 0.14),
  // L'arrivée : les mains de la position tenue de côté, vues dans un miroir (il est passé de l'autre côté).
  { qui: 'attaquant', main: 'Droit', cible: 'cuisseDroit', part: 0.05, de: 1.3 }, { qui: 'attaquant', main: 'Gauche', cible: 'brasDroit', part: 0.3, de: 1.3 }, ...SES_MAINS(1.24)]);

// ---------- Du ventre au dos : il le retourne et se couche en travers ----------
const BASCULE_X = -0.16;
const basculer = prise([
  cle(0, COTE, VENTRE),
  cle(0.3, corps(0.2, 0.96, { dos: 60, buste: 24, tete: 4, tourne: -112, G: [-46, -72, 34, 22], D: [36, -84, 50, 26], bG: [70, 90, 10], bD: [70, 100, 10] }),
    corps(-0.03, 1, { y: 0.13, dos: 90, roule: -40, buste: 6, tete: 4, local: true, G: [16, 30, 0, 14], D: [40, 60, 0, 24], bG: [70, 80, 30], bD: [40, 100, 30] })),
  cle(0.56, corps(0.14, 0.9, { dos: 66, buste: 22, tete: 4, tourne: -100, G: [-56, -74, 38, 26], D: [-20, -80, 46, 26], bG: [72, 92, 10], bD: [80, 106, 10] }),
    corps(-0.1, 1, { y: 0.14, dos: 90, roule: -106, buste: 6, tete: 10, local: true, G: [40, 66, 0, 14], D: [44, 72, 0, 20], bG: [76, 70, 34], bD: [50, 90, 34] })),
  cle(0.78, corps(0.12, 0.86, { dos: 72, buste: 24, tete: 2, tourne: -92, G: [-66, -78, 40, 28], D: [-52, -78, 42, 26], bG: [70, 90, 10], bD: [80, 110, 10] }),
    corps(-0.15, 1, { dos: 90, roule: -166, buste: 4, tete: 14, local: true, G: [54, 94, 0, 14], D: [50, 86, 0, 20], bG: [64, 78, 40], bD: [44, 94, 30] })),
  cle(1, decale(PLAQUE, BASCULE_X), decale(tours(DOS, -360), BASCULE_X)),
], [...MAINS_COTE(-1, 0.4), ...MAINS_PLAQUE(0.62)]);

// ---------- Du dos au ventre : un pont, il tourne et s'échappe ; l'autre se relève sur les genoux et le suit ----------
const SORTIE_X = -0.18;
const sortie = prise([
  cle(0, PLAQUE, DOS),
  cle(0.24, corps(0.29, 0.85, { dos: 70, buste: 22, tete: 2, tourne: -92, G: [-62, -76, 40, 30], D: [-54, -76, 40, 26], bG: [70, 90, 10], bD: [80, 110, 10] }),
    corps(0, 1, { y: 0.16, dos: 98, roule: 172, buste: -8, tete: -8, local: true, G: [46, 104, 0, 16], D: [40, 98, 0, 22], bG: [80, 50, 40], bD: [60, 70, 34] })),
  cle(0.5, corps(0.26, 0.92, { dos: 58, buste: 20, tete: 0, tourne: -100, G: [-30, -78, 44, 24], D: [10, -84, 50, 24], bG: [66, 80, 10], bD: [70, 90, 10] }),
    corps(-0.08, 1, { y: 0.14, dos: 90, roule: 104, buste: 4, tete: 4, local: true, G: [44, 78, 0, 14], D: [34, 60, 0, 20], bG: [84, 50, 30], bD: [70, 70, 30] })),
  cle(0.72, corps(0.17, 0.97, { dos: 60, buste: 24, tete: 2, tourne: -112, G: [-40, -76, 38, 22], D: [26, -86, 50, 24], bG: [62, 80, 6], bD: [62, 94, 10] }),
    corps(-0.15, 1, { y: 0.12, dos: 90, roule: 40, buste: 4, tete: -6, local: true, G: [20, 34, 0, 14], D: [46, 74, 0, 30], bG: [56, 90, 40], bD: [50, 100, 44] })),
  cle(0.95, decale(COTE, SORTIE_X), decale(VENTRE, SORTIE_X)),
], [...MAINS_PLAQUE(-1, 0.3), ...MAINS_COTE(0.72), ...SES_MAINS(0.84)]);

// ---------- Le pont écrasé : il monte les hanches, l'autre pèse et le recouche ----------
const ecraser = prise([
  cle(0, PLAQUE, DOS),
  cle(0.32, corps(0.29, 0.85, { dos: 65, buste: 18, tete: -4, tourne: -91, G: [-58, -72, 38, 33], D: [-50, -73, 38, 29], bG: [70, 86, 10], bD: [80, 106, 10] }),
    corps(0, 1, { y: 0.22, dos: 104, roule: 180, buste: -12, tete: -16, local: true, G: [40, 108, 0, 18], D: [36, 104, 0, 24], bG: [90, 40, 40], bD: [70, 70, 34] })),
  cle(0.43, corps(0.295, 0.855, { dos: 62, buste: 19, tete: -10, tourne: -92, G: [-52, -68, 34, 38], D: [-42, -70, 36, 34], bG: [70, 82, 10], bD: [80, 100, 10] }),
    corps(0, 1, { y: 0.2, dos: 102, roule: 180, buste: -11, tete: -14, local: true, G: [41, 107, 0, 18], D: [37, 103, 0, 24], bG: [86, 46, 42], bD: [66, 70, 36] })),
  cle(0.66, corps(0.22, 0.84, { dos: 80, buste: 16, tete: 0, tourne: -96, G: [-78, -82, 40, 34], D: [-72, -80, 40, 32], bG: [70, 90, 10], bD: [80, 110, 10] }),
    corps(0, 1, { dos: 90, roule: 180, buste: 2, tete: 10, local: true, G: [34, 60, 0, 24], D: [26, 48, 0, 28], bG: [60, 60, 60], bD: [50, 70, 50] })),
  cle(0.86, corps(0.22, 0.84, { dos: 80, buste: 16, tete: 0, tourne: -96, G: [-78, -82, 40, 34], D: [-72, -80, 40, 32], bG: [70, 90, 10], bD: [80, 110, 10] }),
    corps(0, 1, { dos: 90, roule: 180, buste: 2, tete: 10, local: true, G: [32, 58, 0, 24], D: [24, 46, 0, 28], bG: [56, 60, 62], bD: [46, 70, 52] })),
  cle(1.2, PLAQUE, DOS),
], MAINS_PLAQUE());

// ---------- Se relever, seul : chaque étape sert de point de départ selon l'état du lutteur (ETAPES_LEVER, config.ts) ----------
const garde = ouvertes([base])[0].attaquant;
const lever = prise([
  seul(0, corps(0, 0, { dos: 90, roule: 180, buste: 4, tete: 12, local: true, G: [52, 92, 0, 14], D: [44, 80, 0, 18], bG: [46, 60, 44], bD: [40, 70, 34] })),
  seul(0.3, corps(0.05, 0, { y: 0.13, dos: 90, roule: 95, buste: 8, tete: 6, local: true, G: [50, 84, 0, 10], D: [30, 56, 0, 18], bG: [66, 60, 20], bD: [140, 30, 10] })),
  // Le bras du dessous passe au-dessus de la tête : il ne reste pas coincé sous le corps.
  seul(0.45, corps(0.08, 0, { y: 0.12, dos: 90, roule: 44, buste: 4, tete: -6, local: true, G: [28, 48, 0, 11], D: [22, 40, 0, 17], bG: [58, 84, 26], bD: [165, 30, 0] })),
  // À plat ventre, les mains sous les épaules.
  seul(0.6, corps(0.1, 0, { dos: 90, buste: 0, tete: -18, local: true, G: [10, 16, 0, 12], D: [16, 26, 0, 16], bG: [24, 130, 34], bD: [24, 130, 34] })),
  // Il pousse sur ses mains.
  seul(0.95, corps(0.1, 0, { dos: 74, buste: -16, tete: -24, G: [-66, -78, 20, 14], D: [-58, -80, 24, 16], bG: [6, 24, 26], bD: [6, 24, 26] })),
  seul(1.12, corps(0.1, 0.01, { dos: 84, buste: -8, tete: -25, G: [-34, -84, 36, 14], D: [-24, -83, 38, 15], bG: [6, 18, 27], bD: [6, 18, 27] })),
  // À quatre pattes : les genoux viennent dessous.
  seul(1.3, corps(0.1, 0.02, { dos: 80, buste: 4, tete: -26, G: [2, -86, 50, 14], D: [14, -84, 50, 14], bG: [6, 14, 28], bD: [6, 14, 28] })),
  // Le buste se redresse : à genoux, assis sur les talons.
  seul(1.65, corps(0.1, 0, { dos: 22, buste: 14, tete: -10, G: [50, -84, 50, 14], D: [54, -82, 50, 14], bG: [36, 70, 26], bD: [36, 70, 26] })),
  // Une jambe levée, fléchie, le pied à plat devant.
  seul(2, corps(0.08, 0.1, { dos: 22, buste: 14, tete: -12, G: [0, -84, 50, 12], D: [88, 2, 0, 12], bG: [40, 74, 20], bD: [64, 78, 16] })),
  // Il pousse dessus, l'autre jambe suit.
  seul(2.28, corps(0.04, 0.2, { dos: 46, buste: 18, tete: -34, G: [-24, -66, 30, 12], D: [74, -14, 0, 10], bG: [24, 60, 12], bD: [44, 66, 10] })),
  seul(2.6, { ...garde, bassin: [0, 0.3] }),
], [{ qui: 'attaquant', main: 'Gauche', cible: 'tapis', part: 0, de: 0.62, a: 1.4 }, { qui: 'attaquant', main: 'Droit', cible: 'tapis', part: 0, de: 0.62, a: 1.4 }], true);

// ---------- Une position posée ailleurs ----------
/** Où est celui du dessous : son bassin, de combien il est tourné (degrés ; 0 : la tête vers -z), et de quel côté est l'autre. */
interface Lieu { x: number; z: number; tour: number; cote: 1 | -1 }
/** Une pose écrite autour du bassin (0, 1), posée en `l`. */
const poseEn = (c: CorpsCle, l: Lieu, enPlus = 0): CorpsCle => {
  const p = l.cote === 1 ? c : reflet(c), r = l.tour * RAD, x = p.bassin[0], z = p.bassin[1] - 1;
  return { ...p, bassin: [rond(l.x + x * Math.cos(r) + z * Math.sin(r)), rond(l.z - x * Math.sin(r) + z * Math.cos(r))], tourne: rond((p.tourne ?? 0) + (l.tour + enPlus) * RAD) };
};
/** L'angle le plus proche de `pres` (mêmes orientation, sans faire un tour pour rien). */
const presDe = (c: CorpsCle, pres: number): CorpsCle => ({ ...c, tourne: rond((c.tourne ?? 0) + Math.round((pres - (c.tourne ?? 0)) / (2 * Math.PI)) * 2 * Math.PI) });

// ---------- Le switch : celui du dessous monte à quatre pattes, passe la jambe et finit derrière ; l'autre se retrouve dessous ----------
const FACE = Math.PI; // le repère du défenseur du clip est tourné d'un demi-tour par rapport à celui de l'attaquant
/** L'autre joue le rôle : une pose d'attaquant donnée au défenseur du clip (et l'inverse). */
const role = (c: CorpsCle): CorpsCle => ({ ...c, tourne: rond((c.tourne ?? 0) - FACE) });
const LIEU_SWITCH: Lieu = { x: 0.24, z: 1.02, tour: 24, cote: -1 };
const switche = prise([
  cle(0, COTE, VENTRE),
  cle(0.28, corps(0.27, 1.0, { dos: 62, buste: 24, tete: 0, tourne: -126, G: [-40, -76, 34, 22], D: [28, -86, 50, 24], bG: [60, 80, 5], bD: [60, 90, 10] }),
    corps(-0.04, 1.03, { dos: 74, buste: 2, tete: -14, tourne: 8, G: [10, -84, 50, 16], D: [22, -82, 50, 20], bG: [10, 20, 26], bD: [10, 20, 26] })),
  cle(0.56, corps(0.26, 1.0, { dos: 78, buste: 12, tete: -10, tourne: -140, G: [-40, -80, 40, 20], D: [4, -86, 50, 22], bG: [40, 60, 16], bD: [40, 60, 16] }),
    corps(-0.1, 1.12, { dos: 50, buste: 12, tete: 4, tourne: 34, G: [40, -80, 50, 20], D: [10, -84, 50, 26], bG: [40, 70, 20], bD: [50, 70, 10] })),
  cle(0.82, corps(0.25, 1.01, { dos: 88, buste: 4, tete: -16, tourne: -152, G: [-60, -74, 30, 16], D: [-30, -80, 40, 24], bG: [30, 70, 34], bD: [30, 70, 34] }),
    corps(-0.02, 1.12, { dos: 58, buste: 22, tete: 4, tourne: 62, G: [32, -84, 50, 22], D: [-20, -78, 40, 24], bG: [60, 85, 8], bD: [60, 80, 5] })),
  cle(1.1, presDe(role(poseEn(VENTRE, LIEU_SWITCH)), -152 * RAD), presDe(role(poseEn(COTE, LIEU_SWITCH)), 62 * RAD)),
], [...MAINS_COTE(-1, 0.3), ...SES_MAINS(-1, 0.4), { qui: 'attaquant', main: 'Gauche', cible: 'tapis', part: 0, de: 0.6 }, { qui: 'attaquant', main: 'Droit', cible: 'tapis', part: 0, de: 0.6 }]);
switche.meneur = { reussie: 'attaquant' };

// ---------- La chute à plat ventre des prises à 2 points ----------
/** Celui qui tombe tourne avant de toucher : les bras et les épaules d'abord, le bassin et les jambes ensuite ; l'autre lâche (à `lache`) et
 *  vient se mettre sur son côté. Le début de la prise ne change pas, ni sa durée, ni l'instant du choc. `tour` : la rotation sur lui-même. */
const CHUTE = corps(0, 0, { dos: 0, buste: 0, tete: -14, local: true, G: [14, 26, 0, 14], D: [26, 44, 0, 20], bG: [44, 78, 40], bD: [44, 78, 40] }).pieces;
const melange = (a: Record<string, number>, b: Record<string, number>, k: number) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((n) => [n, rond((a[n] ?? 0) + ((b[n] ?? 0) - (a[n] ?? 0)) * k)]));
function enVentre(source: Prise, o: { lache: number; choc: number; fin: number; tour: 1 | -1; cote: 1 | -1 }): Prise {
  const P = source.poses.reussie as PoseVideo[], avant = P.filter((p) => p.t <= o.lache + 1e-9), chute = P.filter((p) => p.t > o.lache + 1e-9 && p.t <= o.choc + 1e-9), D = P.at(-1)!.defenseur, A0 = P.filter((p) => p.t <= o.choc + 1e-9).at(-1)!.attaquant;
  // Sur le dos (penché de -90°), roulé d'un demi-tour : à plat ventre, la tête du même côté.
  const lieu: Lieu = { x: D.bassin[0], z: D.bassin[1], tour: (D.tourne ?? 0) / RAD - 180, cote: o.cote }, sol = poseEn(VENTRE, lieu), dos = (c: CorpsCle, roule: number): CorpsCle => ({ ...c, penche: rond(-90 * RAD), tourne: D.tourne ?? 0, roule: rond(roule * RAD) });
  const A1 = presDe(poseEn(COTE, lieu), A0.tourne ?? 0), genou = corps(0, 0, { dos: 46, buste: 22, tete: 0, G: [52, -40, 10, 18], D: [16, -84, 50, 16], bG: [50, 76, 12], bD: [50, 76, 12] });
  const tombe = chute.map((p) => {
    const k = (p.t - o.lache) / (o.choc - o.lache), roule = o.tour * 150 * k ** 1.3, pieces = melange(p.defenseur.pieces, CHUTE, Math.min(1, k * 1.5));
    // Les épaules et les bras partent les premiers.
    pieces.tourneBuste = rond((pieces.tourneBuste ?? 0) - o.tour * 38 * RAD * Math.sin(Math.PI * Math.min(1, k * 0.9 + 0.1)));
    return cle(p.t, p.attaquant, { ...p.defenseur, roule: rond(((p.defenseur.roule ?? 0)) + roule * RAD), pieces });
  });
  const m = o.choc + (o.fin - o.choc) * 0.45;
  return {
    auSol: true, branche: 0, meneur: { reussie: 'defenseur' }, effets: source.effets.instants ? { instants: { reussie: source.effets.instants.reussie ?? [] } } : source.effets,
    mains: [...source.mains.filter((x) => (!x.versions || x.versions.includes('reussie')) && x.de < o.lache).map(({ versions: _, ...x }) => ({ ...x, a: Math.min(x.a, rond(o.lache + 0.12)) })),
      ...MAINS_COTE(rond(o.fin - 0.25)).map((x) => ({ fondu: 0.16, ...x, de: x.de!, a: 99 })), ...SES_MAINS(rond(o.choc - 0.05)).map((x) => ({ fondu: 0.16, ...x, de: x.de!, a: 99 }))],
    poses: { reussie: [...avant, ...tombe,
      cle(o.choc + 0.14, A0, dos({ ...sol, pieces: melange(CHUTE, sol.pieces, 0.5) }, o.tour * 176)),
      cle(m, { ...genou, bassin: [rond((A0.bassin[0] + A1.bassin[0]) / 2), rond((A0.bassin[1] + A1.bassin[1]) / 2)], tourne: rond(((A0.tourne ?? 0) + (A1.tourne ?? 0)) / 2) }, dos(sol, o.tour * 180)),
      cle(o.fin, A1, dos(sol, o.tour * 180))] },
  };
}
const entiere = (x: typeof SJ): Prise => ({ branche: 0, mains: x.mains, meneur: x.meneur, effets: x.effets, poses: { reussie: x.poses.reussie } });
// La double jambe à 2 points : il le porte déjà à plat ventre sur l'épaule ; au lieu de le retourner, il le repose à plat ventre devant lui.
const R = DJ.instant.reussie, LIEU_DJ: Lieu = { x: -0.03, z: 1.32, tour: 104, cote: 1 }, sourceDJ = DJ.poses.reussie as PoseVideo[], aDJ = (v: number) => sourceDJ.find((p) => Math.abs(p.t - rond(R(v))) < 1e-6)!.attaquant;
const doubleVentre: Prise = {
  auSol: true, branche: 0, meneur: { reussie: 'defenseur' }, effets: { instants: { reussie: DJ.effets.instants.reussie ?? [] } },
  mains: [...DJ.mains.filter((x) => (!x.versions || x.versions.includes('reussie')) && x.de < R(4.4)).map(({ versions: _, ...x }) => ({ ...x, a: Math.min(x.a, rond(R(4.8))) })),
    ...MAINS_COTE(4.65).map((x) => ({ fondu: 0.16, ...x, de: x.de!, a: 99 })), ...SES_MAINS(rond(R(4.95))).map((x) => ({ fondu: 0.16, ...x, de: x.de!, a: 99 }))],
  poses: { reussie: [...sourceDJ.filter((p) => p.t <= R(4) + 1e-6),
    cle(R(4.4), aDJ(4.4), corps(-0.11, 1.14, { y: 0.68, dos: 104, buste: 6, tete: -16, tourne: 52, roule: -26, local: true, tourneBuste: 14, D: [26, 30, -20, 8], G: [30, 34, -20, 12], bG: [80, 26, 24], bD: [80, 26, 24] })),
    cle(R(4.8), aDJ(4.8), corps(-0.06, 1.3, { y: 0.32, dos: 98, buste: -4, tete: -22, tourne: 88, roule: -10, local: true, tourneBuste: 6, D: [20, 34, 0, 14], G: [24, 38, 0, 16], bG: [66, 40, 36], bD: [66, 40, 36] })),
    cle(R(5.2), aDJ(5.2), { ...poseEn(VENTRE, LIEU_DJ), pieces: melange(CHUTE, VENTRE.pieces, 0.5) }),
    cle(R(5.75), { ...aDJ(5.2), bassin: [0, 0.96], penche: rond(56 * RAD), tourne: rond(-8 * RAD) }, poseEn(VENTRE, LIEU_DJ)),
    cle(R(6.6), poseEn(COTE, LIEU_DJ), poseEn(VENTRE, LIEU_DJ))] },
};
const V = { lache: 4.45, choc: 5.2, fin: 6.1 };
// Celui du dessus garde ses appuis quand l'autre le soulève.
for (const x of [cote, arbitre, plaque, ecraser, tombe, pousser, tirer, ponter, peser, redresser, casser, presser]) x.appuis = true;
export const CLIPS_SOL: Record<string, Prise> = {
  'sol-cote': cote, 'sol-arbitre': arbitre, 'sol-plaque': plaque, 'sol-ceinture': ceinture, 'sol-basculer': basculer, 'sol-sortie': sortie, 'sol-ecraser': ecraser, 'sol-switch': switche, 'sol-lever': lever,
  'sol-tombe': tombe, 'sol-pousser': pousser, 'sol-tirer': tirer, 'sol-presser': presser, 'sol-ponter': ponter, 'sol-peser': peser, 'sol-redresser': redresser, 'sol-casser': casser,
  'simple-jambe-ventre': enVentre(entiere(SJ), { ...V, tour: 1, cote: -1 }), 'simple-jambe-tourner-ventre': enVentre(TOURNER, { ...V, tour: 1, cote: -1 }), 'simple-jambe-renverser-ventre': enVentre(RENVERSER, { ...V, tour: 1, cote: -1 }),
  'double-jambe-ventre': doubleVentre,
};
