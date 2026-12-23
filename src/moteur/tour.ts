// La Tour des Champions universitaires (Corentin, 10/12/2026). Règles sans affichage ; chiffres et textes : REGLES.tour.
// À New York (carte « USA » du hall). Trois épreuves, au choix dans le hall de la tour :
//  - le tableau : 5 combats d'affilée, comme un tournoi ; une défaite élimine, on repart du premier tour ;
//  - les étages : 30 étages, un combat par étage, un champion tous les 5 étages ; une défaite fait redescendre au
//    dernier palier atteint (l'étage qui suit le dernier champion battu) ;
//  - sans filet : la montée d'une traite ; l'Endurance ne revient qu'en partie entre deux combats ; une défaite
//    renvoie au rez-de-chaussée ; le jeu garde le record.
// Chaque combat est un combat du monde : l'expérience va au lutteur et à son équipe (src/moteur/cartes-niveaux.ts).
import { LUTTEURS, REGLES } from './config';
import { creerHasard } from './hasard';
import type { Niveau } from './ia';
import { semaineDe } from './maman-coco';
import { OBJETS_CLASSIQUES, lireObjet } from './objets';

const T = REGLES.tour, M = T.montee, H = T.habitants;
const JOUR = /^\d{4}-\d\d-\d\d$/;
export type ModeTour = 'tableau' | 'etages' | 'sansFilet' | 'montee';
export const MODES_TOUR: readonly ModeTour[] = ['tableau', 'etages', 'sansFilet', 'montee'];

/**
 * `etage` : le prochain étage à gagner (épreuve des étages) ; `sommet` : le sommet a été atteint ;
 * `tableau` : le tableau en cours (`rang` : le prochain tour, de 0 à 4 ; `graine` : le tirage de ses adversaires) ;
 * `titres` : les tableaux gagnés ; `filet` : la montée sans filet en cours (`etage` : le prochain étage ;
 * `endurance` : la part d'Endurance qu'il reste, de 0 à 1) ; `record` : le plus haut étage gagné sans filet.
 */
export interface EtatTourChampions {
  etage: number; sommet: boolean;
  tableau: { rang: number; graine: number } | null; titres: number;
  filet: { etage: number; endurance: number; graine: number } | null; record: number;
  /** La grande montée de 250 étages (absente tant que le joueur ne l'a pas commencée). */
  montee?: EtatMontee;
  /** Les lutteurs de la tour croisés dans les maisons : la semaine (son lundi) du dernier combat contre chacun. */
  duels?: Record<string, string>;
  /** Les arènes de quartier de New York (absent tant qu'aucun champion n'est battu). */
  arenes?: EtatArenes;
}
/**
 * Les arènes : `battus` : les champions battus, dans l'ordre des premières victoires ; `revanches` : ceux qui ont
 * aussi perdu leur revanche ; `legendaires` : ceux qui ont remis leur carte Légendaire, à leur étage de la tour.
 */
export interface EtatArenes { battus: string[]; revanches: string[]; legendaires: string[] }
/**
 * La grande montée : `etage` : où est le joueur ; `classe` : son combat de classement est gagné ; `v`, `d` : ses
 * victoires et ses défaites à l'étage 200 ; `maitre` : l'étage dont il est le maître (0 : aucun) ; `chambre` : il a
 * reçu sa chambre ; `n` : ses combats joués (le tirage des adversaires) ; `vu` : le jour de son dernier combat.
 */
export interface EtatMontee { etage: number; classe: boolean; v: number; d: number; maitre: number; chambre: boolean; n: number; vu: string }
export const tourNeuve = (): EtatTourChampions => ({ etage: 1, sommet: false, tableau: null, titres: 0, filet: null, record: 0 });

const entier = (x: unknown, min: number, max: number): number | null => (typeof x === 'number' && Number.isInteger(x) && x >= min && x <= max ? x : null);
/** Lecture d'une sauvegarde : des valeurs sûres, sinon une tour neuve. */
export function lireTour(x: unknown): EtatTourChampions {
  if (!x || typeof x !== 'object') return tourNeuve();
  const o = x as Record<string, unknown>, t = o.tableau as Record<string, unknown> | null, f = o.filet as Record<string, unknown> | null;
  const rang = t && typeof t === 'object' ? entier(t.rang, 0, T.tableau.tours.length - 1) : null, graineT = t && typeof t === 'object' ? entier(t.graine, 0, 2 ** 31) : null;
  const etF = f && typeof f === 'object' ? entier(f.etage, 1, T.etages) : null, graineF = f && typeof f === 'object' ? entier(f.graine, 0, 2 ** 31) : null;
  const endu = f && typeof f === 'object' && typeof f.endurance === 'number' && Number.isFinite(f.endurance) ? Math.min(1, Math.max(0, f.endurance)) : 1;
  const m = o.montee as Record<string, unknown> | undefined, etM = m && typeof m === 'object' ? entier(m.etage, 1, M.etages) : null;
  const montee: EtatMontee | null = m && etM !== null ? {
    etage: etM, classe: m.classe === true, v: entier(m.v, 0, M.victoires) ?? 0, d: entier(m.d, 0, M.defaites) ?? 0,
    maitre: entier(m.maitre, M.maitres.de, M.maitres.a) ?? 0, chambre: m.chambre === true, n: entier(m.n, 0, 1e7) ?? 0, vu: typeof m.vu === 'string' && JOUR.test(m.vu) ? m.vu : '',
  } : null;
  const connus = new Set<string>(H.liste.map((h) => h.id));
  const duels = o.duels && typeof o.duels === 'object' ? Object.fromEntries(Object.entries(o.duels as Record<string, unknown>).filter((x): x is [string, string] => connus.has(x[0]) && typeof x[1] === 'string' && JOUR.test(x[1]))) : null;
  const ar = o.arenes as Record<string, unknown> | undefined, ids = new Set<string>(T.arenes.champions.map((c) => c.id));
  const liste = (x: unknown): string[] => (Array.isArray(x) ? [...new Set(x.filter((i): i is string => typeof i === 'string' && ids.has(i)))] : []);
  const battus = ar && typeof ar === 'object' ? liste(ar.battus) : [];
  const arenes: EtatArenes | null = battus.length ? { battus, revanches: liste(ar!.revanches).filter((i) => battus.includes(i)), legendaires: liste(ar!.legendaires).filter((i) => battus.includes(i)) } : null;
  return {
    etage: entier(o.etage, 1, T.etages) ?? 1, sommet: o.sommet === true,
    tableau: rang !== null && graineT !== null ? { rang, graine: graineT } : null, titres: entier(o.titres, 0, 1e6) ?? 0,
    filet: etF !== null && graineF !== null ? { etage: etF, endurance: endu, graine: graineF } : null, record: entier(o.record, 0, T.etages) ?? 0,
    ...(montee ? { montee } : {}), ...(duels && Object.keys(duels).length ? { duels } : {}), ...(arenes ? { arenes } : {}),
  };
}

/** Cet étage est-il celui d'un champion (boss) ? Un tous les `palier` étages. */
export const estBoss = (etage: number): boolean => etage % T.palier === 0;
/** Le palier d'un étage : l'étage où l'on retombe après une défaite (1, 6, 11…). */
export const palierDe = (etage: number): number => Math.floor((Math.min(Math.max(etage, 1), T.etages) - 1) / T.palier) * T.palier + 1;
/** La force de l'adversaire d'un étage : force de l'ordinateur, niveau de fusion de sa carte, sa rareté. */
export function forceEtage(etage: number): { niveau: Niveau; grade: number; rarete: string; boss: boolean } {
  const e = Math.min(Math.max(etage, 1), T.etages), tr = T.tranches[Math.min(T.tranches.length - 1, Math.floor((e - 1) / T.palier))], boss = estBoss(e);
  const f = boss ? tr.boss : tr;
  return { niveau: f.niveau as Niveau, grade: f.grade, rarete: f.rarete, boss };
}
/**
 * L'adversaire d'un étage : une carte de la rareté de l'étage, tirée d'après la `graine` (toujours la même pour un
 * même tirage). Un champion (boss) est un lutteur des États-Unis quand il en existe un de cette rareté.
 */
export function adversaireEtage(etage: number, graine: number): string {
  const f = forceEtage(etage), h = creerHasard(graine * 131 + etage * 17 + 7);
  const rares = LUTTEURS.filter((l) => l.rarete === f.rarete), pays = f.boss ? rares.filter((l) => l.nation === T.nationBoss) : [];
  const choix = pays.length ? pays : rares.length ? rares : LUTTEURS;
  return choix[Math.floor(h() * choix.length)].id;
}

/** Le prochain combat d'une épreuve : son étage, son adversaire, sa force ; au tableau, le nom du tour. */
export interface DefiTour { mode: ModeTour; etage: number; carte: string; niveau: Niveau; grade: number; boss: boolean; tour: string; endurance: number }
export function defiTour(e: EtatTourChampions, mode: ModeTour, graineNeuve = 1): DefiTour {
  if (mode === 'montee') return defiMontee(e);
  if (mode === 'tableau') {
    const t = e.tableau ?? { rang: 0, graine: graineNeuve }, etage = T.tableau.etages[t.rang], f = forceEtage(etage);
    // Au tableau, pas de champion imposé avant la finale : la force est celle de l'étage, le tirage celui du tableau.
    return { mode, etage, carte: adversaireEtage(etage, t.graine + t.rang), niveau: f.niveau, grade: f.grade, boss: t.rang === T.tableau.tours.length - 1, tour: T.tableau.tours[t.rang], endurance: 1 };
  }
  if (mode === 'sansFilet') {
    const c = e.filet ?? { etage: 1, endurance: 1, graine: graineNeuve }, f = forceEtage(c.etage);
    return { mode, etage: c.etage, carte: adversaireEtage(c.etage, c.graine), niveau: f.niveau, grade: f.grade, boss: f.boss, tour: nomEtage(c.etage), endurance: Math.max(T.sansFilet.enduranceMin, c.endurance) };
  }
  const f = forceEtage(e.etage);
  return { mode, etage: e.etage, carte: adversaireEtage(e.etage, 0), niveau: f.niveau, grade: f.grade, boss: f.boss, tour: nomEtage(e.etage), endurance: 1 };
}
/** Le nom d'un étage : « Étage 7 sur 30 », ou « Champion de l'étage 10 ». */
export const nomEtage = (etage: number): string => (estBoss(etage) ? T.textes.boss : T.textes.etage).replace('{n}', String(etage)).replace('{total}', String(T.etages));

/** Le joueur commence une épreuve (tableau ou sans filet) : son tirage est noté, pour que l'adversaire annoncé soit celui du combat. */
export function commencerTour(e: EtatTourChampions, mode: ModeTour, graine: number): EtatTourChampions {
  const g = Math.abs(Math.floor(graine)) % 2 ** 31;
  if (mode === 'tableau' && !e.tableau) return { ...e, tableau: { rang: 0, graine: g } };
  if (mode === 'sansFilet' && !e.filet) return { ...e, filet: { etage: 1, endurance: 1, graine: g } };
  return e;
}
/** Le joueur abandonne une montée en cours : le tableau repart du premier tour ; sans filet, l'étage atteint compte pour le record. */
export function abandonnerTour(e: EtatTourChampions, mode: ModeTour): EtatTourChampions {
  if (mode === 'tableau') return { ...e, tableau: null };
  if (mode === 'sansFilet') return { ...e, filet: null, record: Math.max(e.record, (e.filet?.etage ?? 1) - 1) };
  return e;
}

export interface FinTour { etat: EtatTourChampions; pieces: number; texte: string; fini: boolean; objet?: string | null; carte?: string | null }
const dire = (t: string, v: Record<string, string | number>) => Object.entries(v).reduce((s, [k, x]) => s.replace(`{${k}}`, String(x)), t);
/**
 * La fin d'un combat de la tour. `reste` : la part d'Endurance qu'il reste au lutteur du joueur (de 0 à 1), utile
 * sans filet. Rend le nouvel état, les pièces gagnées, la phrase du résultat, et `fini` (l'épreuve s'arrête là).
 */
export function finTour(e: EtatTourChampions, mode: ModeTour, gagne: boolean, reste = 1, plus: { ecart?: number; jour?: string; tirage?: number } = {}): FinTour {
  const X = T.textes;
  if (mode === 'montee') return finMontee(e, gagne, plus.ecart ?? 0, plus.jour ?? '', plus.tirage ?? 1);
  if (mode === 'tableau') {
    const t = e.tableau ?? { rang: 0, graine: 1 }, tour = T.tableau.tours[t.rang], dernier = t.rang >= T.tableau.tours.length - 1;
    if (!gagne) return { etat: { ...e, tableau: null }, pieces: 0, texte: dire(X.elimine, { tour }), fini: true };
    if (dernier) return { etat: { ...e, tableau: null, titres: e.titres + 1 }, pieces: T.tableau.pieces.titre, texte: dire(X.titre, { pieces: T.tableau.pieces.titre }), fini: true };
    return { etat: { ...e, tableau: { ...t, rang: t.rang + 1 } }, pieces: T.tableau.pieces.combat, texte: dire(X.tourGagne, { tour, pieces: T.tableau.pieces.combat }), fini: false };
  }
  if (mode === 'sansFilet') {
    const c = e.filet ?? { etage: 1, endurance: 1, graine: 1 }, n = c.etage;
    if (!gagne) {
      const record = Math.max(e.record, n - 1), mieux = record > e.record;
      return { etat: { ...e, filet: null, record }, pieces: 0, texte: `${dire(X.filetChute, { n })}${mieux ? ` ${dire(X.filetRecord, { n: record })}` : ''}`, fini: true };
    }
    if (n >= T.etages) {
      const pieces = T.sansFilet.pieces.etage + T.pieces.sommet;
      return { etat: { ...e, filet: null, record: T.etages }, pieces, texte: dire(X.filetSommet, { pieces }), fini: true };
    }
    const endurance = Math.min(1, Math.max(0, reste) + T.sansFilet.recuperation);
    return { etat: { ...e, filet: { ...c, etage: n + 1, endurance } }, pieces: T.sansFilet.pieces.etage, texte: dire(X.filetMonte, { n, pieces: T.sansFilet.pieces.etage }), fini: false };
  }
  const n = e.etage;
  if (!gagne) { const palier = palierDe(n); return { etat: { ...e, etage: palier }, pieces: 0, texte: palier < n ? dire(X.chute, { n, palier }) : '', fini: false }; }
  if (n >= T.etages) {
    const pieces = T.pieces.boss + (e.sommet ? 0 : T.pieces.sommet); // la prime du sommet : une seule fois
    return { etat: { ...e, etage: palierDe(T.etages), sommet: true }, pieces, texte: dire(X.sommet, { pieces }), fini: true };
  }
  const boss = estBoss(n), pieces = boss ? T.pieces.boss : T.pieces.etage;
  return { etat: { ...e, etage: n + 1 }, pieces, texte: dire(boss ? X.bossBattu : X.monte, { n, pieces }), fini: false };
}

/** L'Endurance de départ d'un combat sans filet : la part qu'il reste, jamais sous le minimum, jamais sous 1 point. */
export const enduranceDepart = (max: number, part: number): number => Math.max(1, Math.round(max * Math.min(1, Math.max(T.sansFilet.enduranceMin, part))));

/** Ce que le hall de la tour affiche pour une épreuve : où en est le joueur. */
export function resumeTour(e: EtatTourChampions, mode: ModeTour): string {
  const X = T.textes;
  if (mode === 'montee') return resumeMontee(e);
  if (mode === 'tableau') return dire(X.titres, { n: e.titres });
  if (mode === 'sansFilet') return e.record ? dire(X.record, { n: e.record }) : X.pasDeRecord;
  return e.sommet ? X.sommetAtteint : dire(X.etage, { n: e.etage, total: T.etages });
}

// ---------- La grande montée (250 étages) ----------

export const monteeNeuve = (): EtatMontee => ({ etage: 1, classe: false, v: 0, d: 0, maitre: 0, chambre: false, n: 0, vu: '' });
const monteeDe = (e: EtatTourChampions): EtatMontee => e.montee ?? monteeNeuve();
/** La force d'un adversaire de la grande montée, selon l'étage (un maître d'étage : une Légendaire au plus haut niveau). */
export function forceMontee(etage: number): { niveau: Niveau; grade: number; rarete: string; maitre: boolean } {
  if (etage >= M.maitres.de) return { niveau: M.maitres.niveau as Niveau, grade: M.maitres.grade, rarete: M.maitres.rarete, maitre: true };
  const f = M.forces.find((x) => etage <= x.jusqua) ?? M.forces[M.forces.length - 1];
  return { niveau: f.niveau as Niveau, grade: f.grade, rarete: f.rarete, maitre: false };
}
/** Le maître d'un étage (230 à 250) : toujours le même ; celui du dernier étage est le Légendaire des États-Unis. */
export function maitreEtage(etage: number): string {
  const l = LUTTEURS.filter((x) => x.rarete === M.maitres.rarete), usa = l.find((x) => x.nation === T.nationBoss);
  if (etage >= M.maitres.a && usa) return usa.id;
  const champion = championEtage(etage);
  if (champion) return carteChampion(champion.id, 'legendaire');
  const autres = l.filter((x) => x !== usa);
  return (autres.length ? autres : l)[(Math.max(M.maitres.de, etage) - M.maitres.de) % (autres.length || l.length)].id;
}
/** L'étage du maître que le joueur peut défier maintenant (0 : pas encore). Un maître défie celui de l'étage au-dessus. */
export function maitreADefier(m: EtatMontee): number {
  if (m.maitre >= M.maitres.a) return M.maitres.a; // le champion remet son étage en jeu, pour l'honneur
  if (m.maitre) return m.maitre + 1;
  return m.classe && m.etage >= M.gloire && m.v >= M.victoires ? M.maitres.de : 0;
}
function defiMontee(e: EtatTourChampions): DefiTour {
  const m = monteeDe(e), X = T.textes, cible = maitreADefier(m);
  if (cible) { const f = forceMontee(cible); return { mode: 'montee', etage: cible, carte: maitreEtage(cible), niveau: f.niveau, grade: f.grade, boss: true, tour: dire(X.etiquetteMaitre, { n: cible }), endurance: 1 }; }
  const etage = m.classe ? m.etage : 1, f = forceMontee(etage), choix = LUTTEURS.filter((l) => l.rarete === f.rarete);
  const carte = (choix.length ? choix : LUTTEURS)[Math.floor(creerHasard(m.n * 977 + etage * 31 + 5)() * (choix.length || LUTTEURS.length))].id;
  return { mode: 'montee', etage, carte, niveau: f.niveau, grade: f.grade, boss: false, tour: m.classe ? dire(X.etiquetteMontee, { n: etage }) : X.etiquetteClassement, endurance: 1 };
}
/** L'objet gagné d'après un tirage (de 0 à 1) : une chance `chance`, parmi les objets classiques du niveau donné. */
function objetTire(tirage: number, regle: { chance: number; niveau: number }): string | null {
  if (!(tirage < regle.chance)) return null;
  const choix = OBJETS_CLASSIQUES.filter((id) => lireObjet(id)?.niveau === regle.niveau);
  return choix.length ? choix[Math.min(choix.length - 1, Math.floor((tirage / regle.chance) * choix.length))] : null;
}
/** L'étage où le combat de classement envoie le joueur, selon son écart de points. */
export const etageClassement = (ecart: number): number => (M.classement.find((c) => ecart >= c.ecart) ?? M.classement[M.classement.length - 1]).etage;
/** Les pièces d'une victoire à un étage (aucune à partir de l'étage 200 : on y lutte pour la gloire). */
export const piecesMontee = (etage: number): number => (etage >= M.gloire ? 0 : Math.round(etage * M.pieces.parEtage));
/**
 * La fin d'un combat de la grande montée. `ecart` : les points du joueur moins ceux de l'adversaire ; `jour` : la
 * date du combat ; `tirage` : un nombre de 0 à 1 pour l'objet (étage 200 et maîtres).
 */
export function finMontee(e: EtatTourChampions, gagne: boolean, ecart: number, jour: string, tirage: number): FinTour {
  const X = T.textes, avant = monteeDe(e), m: EtatMontee = { ...avant, n: avant.n + 1, vu: jour }, rendre = (etat: EtatMontee, pieces: number, texte: string, fini = false, objet: string | null = null): FinTour => ({ etat: { ...e, montee: etat }, pieces, texte, fini, objet });
  const renvoi = (etat: EtatMontee, debut: string): FinTour => rendre({ ...etat, etage: M.retour, v: 0, d: 0 }, 0, `${debut} ${dire(X.renvoye, { n: M.retour })}`);
  // Le combat de classement.
  if (!m.classe) {
    if (!gagne) return rendre(m, 0, X.classePerdu);
    const n = etageClassement(ecart), pieces = piecesMontee(n);
    return rendre({ ...m, classe: true, etage: n }, pieces, dire(X.classe, { n, pieces }));
  }
  // Le défi d'un maître d'étage.
  const cible = maitreADefier(avant);
  if (cible) {
    if (!gagne) {
      if (avant.maitre) return rendre(m, 0, dire(X.maitrePerdu, { n: cible })); // un maître garde son étage
      const d = m.d + 1;
      return d >= M.defaites ? renvoi(m, dire(X.maitrePerdu, { n: cible })) : rendre({ ...m, d }, 0, `${dire(X.maitrePerdu, { n: cible })} ${dire(X.gloirePerdu, { d, total: M.defaites })}`);
    }
    const objet = objetTire(tirage, M.objet);
    if (cible >= M.maitres.a) {
      const pieces = avant.maitre >= M.maitres.a ? 0 : M.pieces.sommet; // la prime du champion : une seule fois
      return rendre({ ...m, etage: cible, maitre: cible }, pieces, pieces ? dire(X.champion, { pieces }) : dire(X.maitreBattu, { n: cible }), true, objet);
    }
    // Un champion de quartier, à son étage : il remet sa carte Légendaire, une seule fois.
    const champion = championEtage(cible), ar = arenesDe(e), don = !!champion && !ar.legendaires.includes(champion.id);
    const fin = rendre({ ...m, etage: cible, maitre: cible, v: 0, d: 0 }, 0, dire(X.maitreBattu, { n: cible }) + (don ? dire(A.textes.legendaire, { nom: champion!.nom }) : ''), false, objet);
    return don ? { ...fin, etat: { ...fin.etat, arenes: { ...ar, legendaires: [...ar.legendaires, champion!.id] } }, carte: carteChampion(champion!.id, 'legendaire') } : fin;
  }
  // L'étage 200 : la gloire.
  if (m.etage >= M.gloire) {
    if (!gagne) { const d = m.d + 1; return d >= M.defaites ? renvoi(m, dire(X.gloirePerdu, { d, total: M.defaites })) : rendre({ ...m, d }, 0, dire(X.gloirePerdu, { d, total: M.defaites })); }
    const v = m.v + 1;
    return rendre({ ...m, v }, 0, `${dire(X.gloireGagne, { v, total: M.victoires })}${v >= M.victoires ? ` ${dire(X.defiPret, { n: M.maitres.de })}` : ''}`, false, objetTire(tirage, M.objet));
  }
  // Les étages 1 à 190.
  if (!gagne) { const n = Math.max(M.plancher, m.etage - M.pas); return rendre({ ...m, etage: n }, 0, dire(n < m.etage ? X.monteePerdu : X.monteePlancher, { de: m.etage, n })); }
  const n = Math.min(M.gloire, m.etage + M.pas), cle = n >= M.chambre.etage && !m.chambre, pieces = piecesMontee(m.etage) + (cle ? M.chambre.pieces : 0);
  const texte = [dire(X.monteeGagne, { de: m.etage, n, pieces: piecesMontee(m.etage) }), cle ? dire(X.chambre, { pieces: M.chambre.pieces }) : '', n >= M.gloire ? dire(X.gloire, { v: M.victoires, d: M.defaites }) : ''].filter(Boolean).join(' ');
  return rendre({ ...m, etage: n, chambre: m.chambre || cle, v: 0, d: 0 }, pieces, texte);
}
const joursEntre = (a: string, b: string): number => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86_400_000);
/**
 * À l'étage 200, il faut lutter au moins une fois tous les `delaiJours` jours : sinon la tour renvoie à l'étage 190
 * (un maître d'étage garde son étage). Rend le nouvel état et la phrase, ou null si rien ne change.
 */
export function absenceMontee(e: EtatTourChampions, jour: string): { etat: EtatTourChampions; texte: string } | null {
  const m = e.montee;
  if (!m || m.maitre || m.etage < M.gloire || !JOUR.test(m.vu) || !JOUR.test(jour)) return null;
  const jours = joursEntre(m.vu, jour);
  if (jours <= M.delaiJours) return null;
  return { etat: { ...e, montee: { ...m, etage: M.retour, v: 0, d: 0, vu: jour } }, texte: dire(T.textes.absent, { jours, n: M.retour }) };
}
function resumeMontee(e: EtatTourChampions): string {
  const m = monteeDe(e), X = T.textes;
  if (!m.classe) return X.classementAFaire;
  if (m.maitre >= M.maitres.a) return X.etatChampion;
  if (m.maitre) return dire(X.etatMaitre, { n: m.maitre });
  return m.etage >= M.gloire ? dire(X.etatGloire, { v: m.v, vt: M.victoires, d: m.d, dt: M.defaites }) : dire(X.etatMontee, { n: m.etage });
}

// ---------- Les lutteurs de la tour dans les maisons ----------

export type HabitantTour = (typeof H.liste)[number];
export const HABITANTS_TOUR: readonly HabitantTour[] = H.liste;
export const habitantTour = (id: string | null | undefined): HabitantTour | null => H.liste.find((h) => h.id === id) ?? null;
/** Ce qu'il ne faut pas montrer : tous, tant que la carte USA n'est pas ouverte. */
export const habitantsTourACacher = (carteOuverte: boolean): string[] => (carteOuverte ? [] : H.liste.map((h) => h.id));
/** Accepte-t-il un combat ? Une fois par semaine (du lundi au dimanche), gagné ou perdu. */
export const duelTourDisponible = (e: EtatTourChampions | undefined, id: string, jour: string): boolean => !!habitantTour(id) && e?.duels?.[id] !== semaineDe(jour);
/** Le combat : sa carte, à la force de son étage dans la grande montée. */
export function defiHabitantTour(id: string): { carte: string; niveau: Niveau; grade: number } | null {
  const h = habitantTour(id);
  if (!h) return null;
  const f = forceMontee(h.etage);
  return { carte: h.carte, niveau: f.niveau, grade: f.grade };
}
/** Ce qu'il dit : son étage, son anecdote, et s'il veut bien lutter cette semaine. */
export function texteHabitantTour(e: EtatTourChampions | undefined, id: string, jour: string): string {
  const h = habitantTour(id);
  if (!h) return '';
  const X = H.textes;
  return `${dire(h.etage >= M.maitres.de ? X.maitre : X.etage, { n: h.etage })} ${h.anecdote} ${duelTourDisponible(e, id, jour) ? X.dispo : X.attente}`;
}
/** La fin du combat : la semaine est notée (gagné ou perdu). Gagné : des pièces, et parfois un objet (`tirage` : de 0 à 1). */
export function finDuelTour(e: EtatTourChampions | undefined, id: string, jour: string, gagne: boolean, tirage: number): { etat: EtatTourChampions; pieces: number; objet: string | null } {
  const etat = e ?? tourNeuve();
  if (!duelTourDisponible(etat, id, jour)) return { etat, pieces: 0, objet: null };
  const suite = { ...etat, duels: { ...(etat.duels ?? {}), [id]: semaineDe(jour) } };
  return gagne ? { etat: suite, pieces: H.pieces, objet: objetTire(tirage, H.objet) } : { etat: suite, pieces: 0, objet: null };
}

// ---------- La chambre de l'étage 100 ----------

const C = T.chambre;
/** Le joueur a-t-il la clé de sa chambre (remise à l'étage 100 de la grande montée) ? */
export const chambreOuverte = (e: EtatTourChampions | undefined): boolean => !!e?.montee?.chambre;
/** Dans le hall : sans la clé on ne voit que l'ascenseur fermé, avec la clé que l'ascenseur qui monte. */
export const chambreACacher = (e: EtatTourChampions | undefined): string[] => [chambreOuverte(e) ? C.porte.ferme : C.porte.id];
/** Le carnet de la chambre : où en est le joueur dans les quatre épreuves. */
export function carnetChambre(e: EtatTourChampions | undefined): string {
  const t = e ?? tourNeuve(), X = C.textes;
  return dire(X.carnet, { montee: resumeMontee(t), n: monteeDe(t).n, titres: dire(X.tableau, { n: t.titres }), record: t.record ? dire(X.recordOui, { n: t.record }) : X.recordNon });
}


// ---------- Les cinq arènes de quartier de New York (Corentin, 11/12/2026) ----------

const A = T.arenes;
export type ChampionArene = (typeof A.champions)[number];
export const CHAMPIONS_ARENES: readonly ChampionArene[] = A.champions;
/** Le champion d'une arène (par l'identifiant de l'arène ou par le sien). */
export const championArene = (id: string | null | undefined): ChampionArene | null => A.champions.find((c) => c.arene === id || c.id === id) ?? null;
/** Sa carte de la série « NY » : l'Épique (gagnée dans l'arène) ou la Légendaire (gagnée dans la tour). */
export const carteChampion = (id: string, rarete: 'epique' | 'legendaire'): string => `ny-${id}-${rarete}`;
/** L'étage de la grande montée où il attend, une fois sa revanche jouée : un champion par étage, sous le sommet. */
export const etageChampion = (id: string): number => A.etage + Math.max(0, A.champions.findIndex((c) => c.id === id));
/** Le champion de quartier qui garde cet étage de la grande montée (null : un autre maître). */
export function championEtage(etage: number): ChampionArene | null { const i = etage - A.etage; return i >= 0 && i < A.champions.length ? A.champions[i] : null; }
export const arenesDe = (e: EtatTourChampions | undefined): EtatArenes => e?.arenes ?? { battus: [], revanches: [], legendaires: [] };
/** Les cinq champions sont-ils battus ? C'est ce qui ouvre le registre de la grande montée. */
export const arenesFinies = (e: EtatTourChampions | undefined): boolean => arenesDe(e).battus.length >= A.champions.length;
export const monteeOuverte = arenesFinies;
/** La phrase du registre fermé (où en est le joueur). */
export const texteMonteeFermee = (e: EtatTourChampions | undefined): string => dire(A.textes.monteeFermee, { n: arenesDe(e).battus.length, total: A.champions.length });
/** Où en est le joueur avec ce champion : le premier combat (`defi`), sa seule revanche, ou rendez-vous dans la tour. */
export function situationArene(e: EtatTourChampions | undefined, id: string): 'defi' | 'revanche' | 'tour' | null {
  const c = championArene(id), a = arenesDe(e);
  if (!c) return null;
  return !a.battus.includes(c.id) ? 'defi' : !a.revanches.includes(c.id) ? 'revanche' : 'tour';
}
/** Le combat dans l'arène : sa carte Épique, à une force qui monte avec les champions déjà battus (null : il est parti dans la tour). */
export function defiArene(e: EtatTourChampions | undefined, id: string): { champion: string; carte: string; niveau: Niveau; grade: number; rang: number } | null {
  const c = championArene(id), ou = situationArene(e, id);
  if (!c || !ou || ou === 'tour') return null;
  const rang = Math.min(A.forces.length - 1, arenesDe(e).battus.length), f = A.forces[rang];
  return { champion: c.id, carte: carteChampion(c.id, 'epique'), niveau: f.niveau as Niveau, grade: f.grade, rang };
}
/** Ce que dit le champion devant son arène. */
export function texteArene(e: EtatTourChampions | undefined, id: string): string {
  const c = championArene(id), ou = situationArene(e, id);
  if (!c || !ou) return '';
  return dire(A.textes[ou], { mot: c.mot, n: etageChampion(c.id), pieces: A.pieces.revanche });
}
/**
 * La fin d'un combat d'arène. Première victoire : des pièces et sa carte Épique ; la cinquième arène ajoute la prime
 * et ouvre la grande montée. Revanche gagnée : des pièces, et il part dans la tour. Perdu : rien ne change.
 */
export function finArene(e: EtatTourChampions | undefined, id: string, gagne: boolean): { etat: EtatTourChampions; pieces: number; carte: string | null; toutes: boolean; texte: string } {
  const etat = e ?? tourNeuve(), c = championArene(id), ou = situationArene(etat, id), a = arenesDe(etat), X = A.textes;
  if (!c || !ou || ou === 'tour') return { etat, pieces: 0, carte: null, toutes: false, texte: '' };
  if (!gagne) return { etat, pieces: 0, carte: null, toutes: false, texte: dire(X.perdu, { nom: c.nom }) };
  if (ou === 'revanche') return { etat: { ...etat, arenes: { ...a, revanches: [...a.revanches, c.id] } }, pieces: A.pieces.revanche, carte: null, toutes: false, texte: dire(X.revancheGagnee, { nom: c.nom, n: etageChampion(c.id), pieces: A.pieces.revanche }) };
  const battus = [...a.battus, c.id], toutes = battus.length >= A.champions.length, carte = carteChampion(c.id, 'epique');
  return {
    etat: { ...etat, arenes: { ...a, battus } }, pieces: A.pieces.arene + (toutes ? A.pieces.toutes : 0), carte, toutes,
    texte: dire(X.gagne, { nom: c.nom, pieces: A.pieces.arene, carte: `${c.nom} (Épique)` }) + (toutes ? dire(X.toutes, { pieces: A.pieces.toutes }) : ''),
  };
}
