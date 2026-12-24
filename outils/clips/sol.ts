// Le combat au sol du Tapis Libre (Corentin, 24/12/2026 : « repositionner les lutteurs selon la situation »). Deux positions qui
// tournent en boucle et les passages de l'une à l'autre, écrits à la main d'après ses mots et sa vidéo :
//   sol-cote      l'un à plat ventre, l'autre le contrôle de côté, la poitrine sur son dos, un bras autour de la taille ;
//   sol-plaque    l'un sur le dos (genoux pliés, il cherche à ponter), l'autre à plat ventre en travers de sa poitrine, un bras
//                 qui verrouille la tête, l'autre qui appuie sur le bassin ;
//   sol-ceinture  il ceinture et roule avec lui sur le côté : un tour complet, et les deux avancent sur le tapis ;
//   sol-basculer  du ventre au dos ; sol-sortie : du dos au ventre, l'attaquant suit ; sol-ecraser : le pont écrasé ;
//   sol-switch    celui du dessous passe derrière l'autre ;
//   sol-lever     (seul) dos → côté → ventre → sur les mains → à quatre pattes → à genoux → une jambe → la garde.
// Repères : celui du dessous est le « défenseur » du clip, le bassin en (0, 1), la tête vers -z ; l'autre est toujours à sa droite
// de l'image (+x). Pour l'autre côté, le jeu montre le même clip en miroir. Unités : releve.ts.
import type { CorpsCle, PoseEcrite, PoseVideo } from '../../src/moteur/clips-releves';
import { base, ouvertes } from './garde-base';
import { cle, corps, rond, seul, type Main, type Prise } from './releve';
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
const VENTRE_POUSSE = corps(0, 1, { dos: 87, buste: -8, tete: -14, local: true, G: [8, 14, 0, 16], D: [64, 96, 0, 40], bG: [36, 104, 48], bD: [36, 104, 48] });
const COTE = corps(0.27, 1.0, { dos: 66, buste: 26, tete: 4, tourne: -122, G: [-56, -74, 30, 22], D: [30, -86, 50, 24], bG: [60, 80, 5], bD: [60, 95, 10] });
const COTE_PESE = corps(0.24, 1.05, { dos: 71, buste: 26, tete: 2, tourne: -134, G: [-50, -80, 38, 20], D: [32, -86, 50, 26], bG: [60, 80, 5], bD: [60, 95, 10] });
const MAINS_COTE = (de?: number, a?: number): Mains => [{ qui: 'attaquant', main: 'Gauche', cible: 'cuisseGauche', part: 0.05, de, a }, { qui: 'attaquant', main: 'Droit', cible: 'brasGauche', part: 0.3, de, a }];
const SES_MAINS = (de?: number, a?: number): Mains => [{ qui: 'defenseur', main: 'Gauche', cible: 'tapis', part: 0, de, a }, { qui: 'defenseur', main: 'Droit', cible: 'tapis', part: 0, de, a }];
const cote = prise([cle(0, COTE, VENTRE), cle(1.3, COTE_PESE, VENTRE_POUSSE), cle(2.6, COTE, VENTRE)], [...MAINS_COTE(), ...SES_MAINS()]);

// ---------- La position de l'arbitre (Folkstyle) : l'un à quatre pattes, l'autre un genou au sol, un bras autour de la taille ----------
const QUATRE = corps(0, 1, { dos: 78, buste: 4, tete: -22, G: [2, -86, 50, 14], D: [14, -84, 50, 18], bG: [8, 16, 26], bD: [8, 16, 26] });
const QUATRE_BAS = corps(0, 1.01, { dos: 80, buste: 2, tete: -26, G: [0, -86, 50, 15], D: [12, -84, 50, 19], bG: [10, 20, 28], bD: [10, 20, 28] });
const GENOU = corps(0.27, 1.04, { dos: 46, buste: 26, tete: 8, tourne: -118, G: [-26, -76, 30, 20], D: [66, -30, 0, 22], bG: [60, 80, 5], bD: [60, 84, 10] });
const GENOU_BAS = corps(0.26, 1.05, { dos: 49, buste: 26, tete: 6, tourne: -121, G: [-28, -78, 32, 20], D: [68, -32, 0, 22], bG: [60, 80, 5], bD: [60, 84, 10] });
const arbitre = prise([cle(0, GENOU, QUATRE), cle(1.3, GENOU_BAS, QUATRE_BAS), cle(2.6, GENOU, QUATRE)],
  [{ qui: 'attaquant', main: 'Gauche', cible: 'bassin', part: 0.6, leve: 0.02 }, { qui: 'attaquant', main: 'Droit', cible: 'brasGauche', part: 0.8 }, ...SES_MAINS()]);

// ---------- Sur le dos, plaqué ----------
const DOS = corps(0, 1, { dos: 90, roule: 180, buste: 4, tete: 14, local: true, G: [58, 100, 0, 14], D: [50, 88, 0, 20], bG: [60, 80, 40], bD: [40, 95, 30] });
const DOS_PONT = corps(0, 1, { y: 0.14, dos: 97, roule: 180, buste: -8, tete: -6, local: true, G: [48, 104, 0, 16], D: [42, 98, 0, 22], bG: [74, 60, 44], bD: [52, 84, 34] });
const PLAQUE = corps(0.28, 0.84, { dos: 74, buste: 24, tete: 2, tourne: -90, G: [-70, -79, 40, 30], D: [-64, -77, 40, 26], bG: [70, 90, 10], bD: [80, 110, 10] });
const PLAQUE_PESE = corps(0.25, 0.83, { dos: 77, buste: 20, tete: 0, tourne: -97, G: [-74, -80, 40, 32], D: [-60, -78, 40, 30], bG: [70, 90, 10], bD: [80, 110, 10] });
const MAINS_PLAQUE = (de?: number, a?: number): Mains => [{ qui: 'attaquant', main: 'Gauche', cible: 'bassin', part: 0.5, leve: 0.02, de, a }, { qui: 'attaquant', main: 'Droit', cible: 'epaules', part: 0, de, a }];
const plaque = prise([cle(0, PLAQUE, DOS), cle(0.7, PLAQUE_PESE, DOS_PONT), cle(1.3, PLAQUE_PESE, DOS), cle(2.6, PLAQUE, DOS)], MAINS_PLAQUE());

// ---------- La ceinture : les deux roulent ensemble sur le côté, un tour complet, et avancent ----------
export const ROULE_X = 0.69;
/** Les deux corps collés (la poitrine de l'un sur le dos de l'autre), roulés de `tour` degrés vers +x ; `k` : la part du trajet ; `bras` : le bras gauche de
 *  celui du dessous, qui passe au-dessus de sa tête à la fin du tour au lieu de rester coincé. */
const paire = (t: number, tour: number, k: number, bras: [number, number, number] = [54, 88, 26], colle = 0.2): PoseEcrite => {
  const s = Math.sin(tour * RAD), c = Math.cos(tour * RAD), R = 0.1, x = rond(ROULE_X * k), hD = R + Math.max(0, -c) * colle, hA = R + Math.max(0, c) * colle, sous = Math.max(0, -c), haut = Math.max(0, c);
  // Celui qui passe au-dessus cherche le tapis : l'attaquant du genou et du pied, le défenseur (sur le dos) des deux pieds.
  return cle(t,
    corps(rond(x + colle * s * 0.75), 1.05, { y: rond(hA), dos: 90, roule: tour, tourne: -180, buste: 8, tete: 14, local: true, G: [28 + 17 * haut + 40 * sous, 50 - 30 * haut + 48 * sous, 0, 24], D: [22 + 23 * haut + 40 * sous, 44 - 24 * haut + 52 * sous, 0, 22], bG: [62, 74, -2], bD: [62, 74, -2] }),
    corps(rond(x - colle * s * 0.25), 1, { y: rond(hD), dos: 90, roule: tour, buste: 6, tete: 10, local: true, G: [16 - 12 * sous, 26 + 52 * sous, 0, 16 + 6 * sous], D: [24 - 18 * sous, 34 + 44 * sous, 0, 18 + 6 * sous], bG: bras, bD: [54, 88, 26] }));
};
const ceinture = prise([
  cle(0, COTE, VENTRE), paire(0.26, 24, 0.04), paire(0.46, 78, 0.2), paire(0.62, 135, 0.36), paire(0.76, 192, 0.52), paire(0.92, 248, 0.69, [80, 80, 20]), paire(1.09, 304, 0.86, [100, 70, 16]), paire(1.27, 344, 0.97, [70, 90, 24]),
  cle(1.5, decale(tours(reflet(COTE), 360, -360), ROULE_X), decale(tours(reflet(VENTRE), 360), ROULE_X)),
], [{ qui: 'attaquant', main: 'Gauche', cible: 'bassin', part: 0.7, leve: 0.03, de: 0.16, a: 1.26 }, { qui: 'attaquant', main: 'Droit', cible: 'bassin', part: 0.9, leve: 0.03, de: 0.16, a: 1.26 }]);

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
  cle(0.36, corps(0.27, 0.85, { dos: 71, buste: 22, tete: 2, tourne: -90, G: [-62, -76, 40, 32], D: [-54, -76, 40, 28], bG: [70, 90, 10], bD: [80, 110, 10] }),
    corps(0, 1, { y: 0.22, dos: 104, roule: 180, buste: -12, tete: -16, local: true, G: [40, 108, 0, 18], D: [36, 104, 0, 24], bG: [90, 40, 40], bD: [70, 70, 34] })),
  cle(0.62, corps(0.22, 0.84, { dos: 80, buste: 16, tete: 0, tourne: -96, G: [-78, -82, 40, 34], D: [-72, -80, 40, 32], bG: [70, 90, 10], bD: [80, 110, 10] }),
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
export const CLIPS_SOL: Record<string, Prise> = {
  'sol-cote': cote, 'sol-arbitre': arbitre, 'sol-plaque': plaque, 'sol-ceinture': ceinture, 'sol-basculer': basculer, 'sol-sortie': sortie, 'sol-ecraser': ecraser, 'sol-switch': switche, 'sol-lever': lever,
  'simple-jambe-ventre': enVentre(entiere(SJ), { ...V, tour: 1, cote: -1 }), 'simple-jambe-tourner-ventre': enVentre(TOURNER, { ...V, tour: 1, cote: -1 }), 'simple-jambe-renverser-ventre': enVentre(RENVERSER, { ...V, tour: 1, cote: -1 }),
  'double-jambe-ventre': doubleVentre,
};
