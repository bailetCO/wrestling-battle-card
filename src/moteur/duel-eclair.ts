// Le Cercle de Poussière (combats 3D, lot 2 ; Corentin, 16/12/2026) : le combat éclair, sans affichage. Version 2 : les deux attaquent,
// l'endurance compte, on peut bouger, feinter, sortir l'autre du cercle, et lancer une Grande Prise.
//
// Le duel est écrit pour deux côtés (0 : le joueur, 1 : l'adversaire) : une attaque a une QUALITÉ (ratée, dorée, brillante), et elle
// demande à l'autre un nombre de zones à valider. Contre l'ordinateur, sa défense est tirée au sort ; en ligne, ce seront les vrais
// touchers de l'autre joueur, jugés par les mêmes fonctions.
//
// L'état ne contient que des données. L'appelant fait passer le temps (`avancer`), transmet les gestes (`toucher`, `bouger`,
// `feinter`, `grandePrise`), joue la scène demandée (`echange.scene`), puis appelle `marquer` à l'impact et `reprendre` à la fin.
// Ce qui vient de se passer est dans `faits` (l'écran les lit puis les oublie). Le hasard est donné par l'appelant (hasard.ts).
// Chiffres : REGLES.combat3d.duel ; points et victoire : combat3d-regles.ts (lutte de plage).
import { REGLES } from './config';
import { choisirParmi, type Hasard } from './hasard';
import { appliquer, finAuTemps, scoreDepart, type Cote, type Evenement, type Score, type ZoneEndurance } from './combat3d-regles';
import type { Version } from './clip-a-deux';

const D = REGLES.combat3d.duel;
export type Zone = keyof typeof D.zones;
/** Ce qu'on peut toucher : une zone du corps, ou près du bord, la pression (le sortir) et le pivot (se recentrer). */
export type Cible = Zone | 'pression' | 'pivot';
export type StyleDuel = keyof typeof D.styles;
/** Le règlement du duel : la lutte de plage, ou la lutte olympique (Corentin, 17/12/2026). */
export type Reglement = keyof typeof D.reglements;
export const REGLEMENTS = Object.keys(D.reglements) as Reglement[];
export const ZONES = Object.keys(D.zones) as Zone[];
export const STYLES_DUEL = Object.keys(D.styles) as StyleDuel[];
export const NIVEAUX_DUEL = D.niveaux;
const autre = (c: Cote): Cote => (c === 0 ? 1 : 0);
const borner = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

// ---------- Les lutteurs ----------

/** Ce qu'une carte apporte au duel. */
export interface Atouts { endurance: number; force: number; recuperation: number }
/** Les atouts d'une carte du jeu, ramenés à l'échelle du duel (100 d'endurance, 1 de force et de récupération pour une carte moyenne). */
export const atoutsDeCarte = (c: { enduranceMax: number; force: number; recuperation: number }): Atouts => ({
  endurance: Math.round(borner((c.enduranceMax / 56) * 100, 80, 130)), force: borner(c.force / 165, 0.88, 1.12), recuperation: borner(c.recuperation / 0.42, 0.75, 1.25),
});
export const ATOUTS_MOYENS: Atouts = { endurance: 100, force: 1, recuperation: 1 };
export interface LutteurDuel {
  atouts: Atouts; style: StyleDuel; endurance: number;
  /** La jauge de la Grande Prise (0 à 100). */ ascendant: number;
  /** Secondes de garde sans attaquer, en cumulé sur tout le duel (remis à zéro par une passivité). */ inactif: number;
  /** Secondes de garde depuis sa dernière attaque : les premières ne comptent pas. */ depuis: number;
  /** Attaques subies de suite sans marquer ni attaquer. */ subies: number;
  /** Ses dernières zones attaquées. */ zones: Zone[];
}
/** La zone de couleur d'un lutteur (mêmes seuils que les autres combats : REGLES.precision). */
export function zoneEnduranceDuel(l: LutteurDuel): ZoneEndurance {
  const k = l.endurance / l.atouts.endurance;
  return k >= REGLES.precision.zoneVerte ? 'verte' : k < REGLES.precision.zoneRouge ? 'rouge' : 'orange';
}
const fatigue = (l: LutteurDuel) => D.fatigue[zoneEnduranceDuel(l)];
/** Les chiffres du niveau d'un côté : à deux, celui de sa division ; contre l'ordinateur, le niveau choisi. */
const niv = (e: Pick<EtatDuel, 'niveau' | 'deux'>, q: Cote) => D.niveaux[e.deux ? e.deux[q].niveau : e.niveau];
/** Le rythme des zones qui s'ouvrent : à deux, le même pour les deux joueurs (seule la largeur dépend de la division). */
const rythme = (e: Pick<EtatDuel, 'niveau' | 'deux'>, q: Cote) => (e.deux ? D.niveaux[D.deux.rythme] : niv(e, q));
const S = (l: LutteurDuel) => D.styles[l.style];

// ---------- L'état ----------

/** Une zone qui s'ouvre : rouge, puis dorée, dorée brillante au bon moment, puis dorée jusqu'à la fin. */
export interface Ouverture { cible: Cible; age: number; duree: number; feinte: boolean }
export type Couleur = 'rouge' | 'dore' | 'brillant';
export type Qualite = 'ratee' | 'doree' | 'parfaite';
/** La défense du joueur : les zones à valider, celle en cours, et ce qu'il a déjà fait. */
export interface Defense { cibles: Cible[]; rang: number; age: number; duree: number; notes: (Couleur | 'ratee')[] }
/** Ce que l'écran doit jouer : une prise filmée, sa version, qui la mène, à partir de quelle seconde du clip. */
export interface SceneDuel { action: string; version: Version; meneur: Cote; de: number }
export type Issue = 'passe' | 'plaque' | 'bloque' | 'contre' | 'vide' | 'sortie' | 'pivot';
export interface Echange {
  qui: Cote; cible: Cible; prise: string; qualite: Qualite; grande: boolean; issue: Issue | null; scene: SceneDuel | null; evenement: Evenement | null;
  /** Il a perdu du terrain : bloqué. */ recule: Cote | null;
  /** La combinaison réussie : la prise vise les deux épaules. */ combo?: boolean;
}
/** La combinaison de l'attaquant (Corentin, 17/12/2026) : les zones dorées qui suivent la première, sur l'autre. `fin` : réussie
 *  (toutes validées), sautée (la première laissée passer), ratée (une touchée trop tôt, ou laissée passer après la première). */
export interface Combo { cibles: Zone[]; rang: number; age: number; duree: number; notes: Couleur[]; fin: 'reussie' | 'sautee' | 'ratee' | null }
export type Fait = { type: 'souffle' | 'feinte' | 'compris' | 'mord' | 'pasMordu' | 'bouge' | 'annule' | 'signe' | 'or' | 'grandePrete' | 'attentionPassivite' | 'bord' } & { qui: Cote } | { type: 'passivite'; qui: Cote; raison: 'temps' | 'defenses' };
/** L'attaque que l'adversaire prépare. */
export interface Plan { cible: Zone | 'pression'; prise: string; grande: boolean; /** Malik : sa combinaison réussira. */ combo?: boolean }
export interface EtatDuel {
  niveau: number;
  /** Lutte de plage (3 points pour gagner) ou lutte olympique (10 points d'écart). */ reglement: Reglement;
  /** La durée choisie à l'Entraînement (sinon celle du règlement). */ dureeS?: number;
  /** garde ; signe : l'adversaire se prépare ; defense : on valide ses zones ; scene : la prise se joue ; fini. */
  phase: 'garde' | 'signe' | 'defense' | 'scene' | 'fini';
  temps: number; enOr: boolean; score: Score; lutteurs: [LutteurDuel, LutteurDuel];
  ouverture: Ouverture | null;
  /** Une feinte vient de se refermer : la prochaine zone est la vraie. */ vraie: boolean;
  repos: number; derniere: { cible: Cible; depuis: number } | null;
  /** L'adversaire se prépare : son âge, sa durée (secondes), et la prise qu'il va lancer (son corps la trahit). À deux : `qui` attaque,
   *  avec la qualité de son toucher ; `feinte` : ce n'est qu'une feinte (jamais montré à l'autre, voir `vue`). */
  signe: { age: number; duree: number; plan: Plan; qui?: Cote; qualite?: Qualite; feinte?: boolean; combo?: Combo | null } | null;
  defense: Defense | null;
  echange: Echange | null; marque: boolean; echanges: Echange[];
  /** -1 : le joueur a le bord dans le dos ; 1 : l'adversaire. */ terrain: number;
  /** Avant la prochaine attaque de l'adversaire ; avant de pouvoir bouger ou feinter de nouveau (secondes). */
  attaqueDans: number; bougerDans: number; feinterDans: number;
  faits: Fait[];
  /** À deux, en ligne : ce que chacun voit s'ouvrir sur l'autre, et ses propres délais (null : contre l'ordinateur). */
  deux: [CoteDeux, CoteDeux] | null;
}
/** Un côté du duel à deux : son niveau (celui de sa division), la zone ouverte sur l'autre, ses délais. */
export interface CoteDeux { niveau: number; /** Combien de zones se sont ouvertes pour lui (le numéro de la dernière). */ n: number; ouverture: Ouverture | null; repos: number; derniere: { cible: Cible; depuis: number } | null; bougerDans: number; feinterDans: number }
export interface OptionsDuel { reglement?: Reglement; /** Durée choisie à l'Entraînement (19/12/2026). */ dureeS?: number; niveau?: number; style?: StyleDuel; atouts?: Atouts; adversaire?: { atouts: Atouts; style: StyleDuel } }
const lutteur = (atouts: Atouts, style: StyleDuel): LutteurDuel => ({ atouts, style, endurance: atouts.endurance, ascendant: 0, inactif: 0, depuis: 0, subies: 0, zones: [] });
export function duelNeuf(hasard: Hasard, o: OptionsDuel = {}): EtatDuel {
  const niveau = borner(o.niveau ?? 0, 0, D.niveaux.length - 1);
  return {
    niveau, reglement: o.reglement ?? 'plage', ...(o.dureeS ? { dureeS: Math.max(15, o.dureeS) } : {}),
    phase: 'garde', temps: o.dureeS ? Math.max(15, o.dureeS) : D.reglements[o.reglement ?? 'plage'].dureeS, enOr: false, score: scoreDepart(),
    lutteurs: [lutteur(o.atouts ?? ATOUTS_MOYENS, o.style ?? 'technicien'), lutteur(o.adversaire?.atouts ?? ATOUTS_MOYENS, o.adversaire?.style ?? 'attaquant')],
    ouverture: null, vraie: false, repos: D.premiereS, derniere: null, signe: null, defense: null, echange: null, marque: false, echanges: [], terrain: 0,
    attaqueDans: entre(D.niveaux[niveau].attaqueS, hasard), bougerDans: 0, feinterDans: 0, faits: [], deux: null,
  };
}
const entre = ([a, b]: readonly number[], h: Hasard) => a + h() * (b - a);
const changer = (e: EtatDuel, qui: Cote, x: Partial<LutteurDuel>): EtatDuel => { const l: [LutteurDuel, LutteurDuel] = [...e.lutteurs]; l[qui] = { ...l[qui], ...x }; return { ...e, lutteurs: l }; };
const depenser = (e: EtatDuel, qui: Cote, n: number) => changer(e, qui, { endurance: borner(e.lutteurs[qui].endurance - n, 0, e.lutteurs[qui].atouts.endurance) });
const dire = (e: EtatDuel, ...f: Fait[]): EtatDuel => ({ ...e, faits: [...e.faits, ...f] });
/** Les faits lus par l'écran : on les oublie. */
export const lus = (e: EtatDuel): EtatDuel => (e.faits.length ? { ...e, faits: [] } : e);
function monter(e: EtatDuel, qui: Cote, n: number): EtatDuel {
  const l = e.lutteurs[qui], a = borner(l.ascendant + n, 0, 100), x = changer(e, qui, { ascendant: a });
  return a >= 100 && l.ascendant < 100 ? dire(x, { type: 'grandePrete', qui }) : x;
}
/** `qui` recule vers son bord. Un presseur fait reculer plus fort. */
function reculer(e: EtatDuel, qui: Cote, n: number): EtatDuel {
  const k = n * (S(e.lutteurs[autre(qui)]).pousse ?? 1), terrain = borner(e.terrain + (qui === 1 ? k : -k), -1, 1), x = { ...e, terrain };
  return auBord(x) !== null && auBord(e) !== auBord(x) ? dire(x, { type: 'bord', qui }) : x;
}
/** Celui qui a le bord du cercle dans le dos (null : personne). */
export const auBord = (e: Pick<EtatDuel, 'terrain'>): Cote | null => (e.terrain >= D.terrain.bord ? 1 : e.terrain <= -D.terrain.bord ? 0 : null);

// ---------- Les zones et leurs couleurs ----------

/** À `tolerance` secondes près autour du bon moment : brillant. */
export function couleurDe(o: Pick<Ouverture, 'age' | 'duree'>, tolerance: number): Couleur {
  if (Math.abs(o.age - o.duree * D.pic) <= tolerance) return 'brillant';
  return o.age < o.duree * D.rouge ? 'rouge' : 'dore';
}
/** Où en est l'anneau : 1 quand il touche la zone (le bon moment) ; avant, plus de 1 ; après, moins de 1. */
export const anneau = (o: Pick<Ouverture, 'age' | 'duree'>): number => { const k = o.age / (o.duree * D.pic); return k <= 1 ? 2 - k : Math.max(0, 1 - (o.age - o.duree * D.pic) / (o.duree * (1 - D.pic))); };
/** La largeur du brillant pour attaquer : le niveau, la fatigue, le style. */
export const toleranceAttaque = (e: EtatDuel, qui: Cote = 0): number => niv(e, qui).parfaitS * fatigue(e.lutteurs[qui]) * (S(e.lutteurs[qui]).parfait ?? 1);
/** … et pour se défendre. */
export const toleranceDefense = (e: EtatDuel, qui: Cote = 0): number => niv(e, qui).parfaitS * 1.1 * fatigue(e.lutteurs[qui]) * (S(e.lutteurs[qui]).defense ?? 1);
export const coutPrise = (l: LutteurDuel, prise: string): number => { const p = D.prises[prise]; return Math.round(p.cout * (p.taille === 'grosse' ? S(l).grosse ?? 1 : 1)); };
/** La chance qu'une prise dorée passe, contre l'ordinateur. */
export const chanceDoree = (e: EtatDuel, qui: Cote = 0): number => borner(D.niveaux[e.niveau].passe * fatigue(e.lutteurs[qui]) * Math.sqrt(e.lutteurs[qui].atouts.force / e.lutteurs[autre(qui)].atouts.force) / (zoneEnduranceDuel(e.lutteurs[autre(qui)]) === 'rouge' ? 0.8 : 1), 0.3, 0.95);
/** Combien de zones l'autre doit valider : beaucoup contre une prise brillante, selon sa taille si elle est dorée, une ou aucune si elle est ratée. */
export const zonesADefendre = (qualite: Qualite, prise: string, hasard: Hasard): number =>
  qualite === 'parfaite' ? D.defenses.parfait : qualite === 'doree' ? D.defenses[D.prises[prise].taille] : hasard() < D.defenses.ratee ? D.defenses.contre : 0;

// ---------- Les scènes ----------

/** La scène filmée d'une prise pour une issue ; null : elle n'existe pas sans que celui qui marque tombe le premier. */
export function scenePour(prise: string, version: Version, meneur: Cote): SceneDuel | null {
  const r = D.prises[prise].scenes?.[version];
  if (r === null) return null;
  if (!r) return { action: prise, version, meneur, de: 0 };
  return { action: r[0], version: r[1], meneur: r[3] ? autre(meneur) : meneur, de: r[2] };
}
const geste = (action: string, meneur: Cote, de = 0): SceneDuel => ({ action, version: 'reussie', meneur, de });

// ---------- Le temps qui passe ----------

/** Le temps passe. Le chrono tourne toujours, mais une prise partie va au bout. */
export function avancer(e: EtatDuel, dt: number, hasard: Hasard): EtatDuel {
  if (e.phase === 'fini' || dt <= 0) return e;
  const temps = e.enOr ? 0 : Math.max(0, e.temps - dt);
  let x: EtatDuel = { ...e, temps };
  if (e.phase === 'scene') return x;
  if (e.phase === 'defense') return avancerDefense(x, dt, hasard);
  if (temps <= 0 && !e.enOr) return auTemps(x);
  if (e.deux) return avancerDeux(x, dt, hasard);
  // En garde, on récupère, et on pourra de nouveau bouger et feinter.
  x = { ...x, bougerDans: Math.max(0, e.bougerDans - dt), feinterDans: Math.max(0, e.feinterDans - dt) };
  for (const q of [0, 1] as const) x = depenser(x, q, -D.endurance.parS * x.lutteurs[q].atouts.recuperation * dt);
  if (e.phase === 'signe' && e.signe!.qui === JOUEUR) {
    // La combinaison du joueur : Malik attend ; finie, l'attaque est jugée.
    const combo = avancerCombo(e.signe!.combo!, dt), y = { ...x, signe: { ...e.signe!, combo } };
    return combo.fin ? jugerCombo(y, hasard) : y;
  }
  if (e.phase === 'signe') {
    const age = e.signe!.age + dt;
    return age < e.signe!.duree ? { ...x, signe: { ...e.signe!, age } } : attaqueAdverse(x, hasard);
  }
  // La passivité : trop de temps en garde sans attaquer, en cumulé.
  const limite = dureeDuel(x) * D.passivite.part;
  for (const q of [0, 1] as const) {
    const l = x.lutteurs[q], depuis = l.depuis + dt, avant = l.inactif, inactif = depuis > D.passivite.graceS ? avant + dt : avant; x = changer(x, q, { inactif, depuis });
    if (avant < limite * 0.7 && inactif >= limite * 0.7) x = dire(x, { type: 'attentionPassivite', qui: q });
    if (inactif >= limite) { x = passivite(x, q, 'temps'); if (x.phase === 'fini') return x; break; } // jamais les deux à la fois
  }
  x = { ...x, attaqueDans: x.attaqueDans - dt, derniere: e.derniere && { ...e.derniere, depuis: e.derniere.depuis + dt } };
  if (e.ouverture) {
    const o = { ...e.ouverture, age: e.ouverture.age + dt }, fin = o.feinte ? o.duree * D.rouge + D.eclatS : o.duree;
    if (o.age < fin) return { ...x, ouverture: o };
    // Une feinte : la vraie zone vient tout de suite, ailleurs.
    if (o.feinte) return dire({ ...x, ouverture: null, vraie: true, repos: D.apresFeinteS, derniere: { cible: o.cible, depuis: D.presqueS + 1 } }, { type: 'feinte', qui: 1 });
    return { ...x, ouverture: null, repos: entre(D.niveaux[e.niveau].entreS, hasard), derniere: { cible: o.cible, depuis: o.age - fin } };
  }
  // L'adversaire se prépare : jamais pendant qu'une de ses zones est ouverte.
  if (x.attaqueDans <= 0 && !x.vraie) { // après une feinte, la vraie zone d'abord
    const plan = preparer(x, hasard);
    if (plan) return dire({ ...x, phase: 'signe', signe: { age: 0, duree: D.niveaux[e.niveau].signeS * (plan.grande ? 1.25 : 1), plan } }, { type: 'signe', qui: 1 });
    x = { ...x, attaqueDans: entre(D.niveaux[e.niveau].attaqueS, hasard) }; // à bout de souffle : il attend
  }
  const repos = e.repos - dt;
  return repos > 0 ? { ...x, repos } : { ...x, repos: 0, vraie: false, ouverture: ouvrir(x, hasard, x.vraie) };
}
/** La prochaine zone découverte : jamais la même que la précédente, et moins souvent (et moins longtemps) celles qu'on attaque tout le temps. */
function ouvrir(e: EtatDuel, hasard: Hasard, sure = false, q: Cote = 0): Ouverture {
  const N = rythme(e, q), derniere = e.deux ? e.deux[q].derniere : e.derniere;
  if (!sure && auBord(e) === autre(q) && derniere?.cible !== 'pression' && hasard() < D.terrain.pression) return { cible: 'pression', age: 0, duree: N.ouvertureS, feinte: false };
  const vues = (z: Zone) => e.lutteurs[q].zones.filter((v) => v === z).length, libres = ZONES.filter((z) => z !== derniere?.cible);
  const poids = libres.map((z) => 1 / (1 + vues(z))), total = poids.reduce((a, b) => a + b, 0);
  let n = hasard() * total, i = 0; while (i < libres.length - 1 && n >= poids[i]) n -= poids[i++];
  // À deux, les feintes sont celles de l'autre joueur, jamais tirées au sort.
  return { cible: libres[i], age: 0, duree: N.ouvertureS * (1 - D.adaptation.parFois * vues(libres[i])), feinte: !sure && !e.deux && hasard() < N.feinte };
}
/** Le temps est écoulé : le plus haut score gagne ; à égalité, le prochain point décide (point en or). */
function auTemps(e: EtatDuel): EtatDuel {
  const s = finAuTemps(e.score);
  return s.vainqueur === null ? dire({ ...e, enOr: true, temps: 0 }, { type: 'or', qui: 0 }) : finir(e, s);
}
const finir = (e: EtatDuel, score: Score): EtatDuel => ({ ...e, score, phase: 'fini', ouverture: null, signe: null, defense: null });
/** La durée du duel (secondes) : celle de son règlement. */
export const dureeDuel = (e: Pick<EtatDuel, 'reglement'> & { dureeS?: number }): number => e.dureeS ?? D.reglements[e.reglement ?? 'plage'].dureeS;
/** Un événement de l'arbitre ; au point en or, le premier qui marque a gagné. */
function compter(e: EtatDuel, v: Evenement): Score {
  const R = D.reglements[e.reglement ?? 'plage'], p = R.points, lui = (c: Cote) => autre(c);
  // En lutte olympique, chaque événement vaut ses points (la mise au sol 2, la sortie 1, les deux épaules 4).
  const ev: Evenement = !p ? v : v.type === 'sortie' ? { type: 'points', auteur: lui(v.qui), points: p.sortie } : v.type === 'chute' ? { type: 'points', auteur: lui(v.qui), points: p.chute }
    : v.type === 'projection' ? { type: 'points', auteur: v.auteur, points: v.epaules === 2 ? p.plaque : p.chute } : v;
  const score = appliquer(R.style as Parameters<typeof appliquer>[0], e.score, ev), s = e.enOr ? finAuTemps(score) : score;
  return e.enOr && s.vainqueur !== null ? { ...s, raison: 'or' } : s;
}
function passivite(e: EtatDuel, qui: Cote, raison: 'temps' | 'defenses'): EtatDuel {
  const score = compter(e, { type: 'points', auteur: autre(qui), points: 1 }), x = dire({ ...changer(e, qui, { inactif: 0, depuis: 0, subies: 0 }), score }, { type: 'passivite', qui, raison });
  return score.vainqueur !== null ? finir(x, score) : x;
}

// ---------- Attaquer ----------

const JOUEUR: Cote = 0, ADVERSAIRE: Cote = 1;
/** Une attaque part : elle coûte, le temps de garde repart, et l'autre s'en souvient. */
function lancer(e: EtatDuel, qui: Cote, zone: Zone | null, cout: number): EtatDuel {
  const l = e.lutteurs[qui];
  return changer(depenser(e, qui, cout), qui, { depuis: 0, subies: 0, zones: zone ? [...l.zones, zone].slice(-D.adaptation.memoire) : l.zones });
}
const enScene = (e: EtatDuel, echange: Echange): EtatDuel => ({ ...e, phase: 'scene', ouverture: null, derniere: null, signe: null, defense: null, echange, marque: false, echanges: [...e.echanges, echange] });
/** Le joueur touche une cible. En garde : il attaque ; en défense : il valide la zone demandée. Rien ne change si ce n'est pas le moment. */
export function toucher(e: EtatDuel, cible: Cible, hasard: Hasard, qui: Cote = JOUEUR): EtatDuel {
  if (e.deux) return toucherDeux(e, qui, cible, hasard);
  if (e.phase === 'defense') return valider(e, cible, hasard);
  if (e.phase === 'signe' && e.signe?.qui === JOUEUR) { const x = toucherCombo(e, cible, toleranceAttaque(e)); return x.signe?.combo?.fin ? jugerCombo(x, hasard) : x; }
  if (e.phase !== 'garde') return e;
  const o = e.ouverture?.cible === cible ? e.ouverture : null;
  if (cible === 'pivot' || (cible === 'pression' && !o)) return e;
  const moi = e.lutteurs[0], prise = cible === 'pression' ? 'poussee-repousser' : D.zones[cible][e.echanges.filter((x) => x.qui === 0 && x.cible === cible).length % D.zones[cible].length];
  const cout = cible === 'pression' ? D.endurance.pression * (S(moi).pression ?? 1) : coutPrise(moi, prise);
  if (moi.endurance < cout) return dire(e, { type: 'souffle', qui: 0 });
  const couleur = o ? couleurDe(o, toleranceAttaque(e)) : null, qualite: Qualite = !o || couleur === 'rouge' || o.feinte ? 'ratee' : couleur === 'brillant' ? 'parfaite' : 'doree';
  if (cible === 'pression') return presser(lancer(e, JOUEUR, null, cout), qualite, hasard);
  let x = lancer(e, JOUEUR, cible, cout);
  if (x.lutteurs[0].zones.filter((z) => z === cible).length === 2) x = dire(x, { type: 'compris', qui: 1 });
  if (o?.feinte) x = dire(x, { type: 'feinte', qui: 1 });
  const presque = !o && e.derniere?.cible === cible && e.derniere.depuis <= D.presqueS;
  // Une prise touchée à temps : la combinaison s'allume sur lui (Malik attend) ; ratée : elle est jugée tout de suite.
  if (qualite !== 'ratee') return { ...x, phase: 'signe', ouverture: null, signe: { age: 0, duree: Infinity, plan: { cible, prise, grande: false }, qui: JOUEUR, qualite, combo: comboNeuf(cible, hasard) } };
  return juger(x, JOUEUR, cible, prise, qualite, false, presque, hasard);
}
/** La combinaison du joueur est finie : son attaque est jugée, avec la qualité de toutes ses zones. */
function jugerCombo(e: EtatDuel, hasard: Hasard): EtatDuel {
  const s = e.signe!, c = s.combo!;
  return juger({ ...e, signe: null }, JOUEUR, s.plan.cible as Zone, s.plan.prise, qualiteAvecCombo(s.qualite!, c), c.fin === 'reussie', false, hasard);
}
/** Contre l'ordinateur, une attaque du joueur est jugée aux dés : dorée, elle passe souvent ; ratée, il peut la contrer. */
function juger(e: EtatDuel, qui: Cote, cible: Zone, prise: string, qualite: Qualite, combo: boolean, presque: boolean, hasard: Hasard): EtatDuel {
  const passe = qualite === 'parfaite' || (qualite === 'doree' && hasard() < chanceDoree(e));
  return resoudre(e, qui, cible, prise, qualite, false, passe ? 'passe' : qualite === 'ratee' && !presque && hasard() < D.niveaux[e.niveau].contre ? 'contre' : 'bloque', hasard, combo);
}

// ---------- La combinaison (Corentin, 17/12/2026) ----------

const C = D.combo;
/** Les zones dorées qui suivent la première : jamais deux fois de suite la même. */
function comboNeuf(premiere: Zone, hasard: Hasard): Combo {
  const cibles: Zone[] = [];
  while (cibles.length < C.zones) cibles.push(choisirParmi(hasard, ZONES.filter((z) => z !== (cibles.at(-1) ?? premiere))));
  return { cibles, rang: 0, age: -C.entreS, duree: C.dureeS, notes: [], fin: null };
}
/** Le temps passe sur la combinaison : la première laissée passer, elle est sautée ; une suivante, elle est ratée. */
function avancerCombo(c: Combo, dt: number, grace = 0): Combo {
  if (c.fin) return c;
  const age = c.age + dt;
  return age < c.duree + grace ? { ...c, age } : { ...c, age, fin: c.rang === 0 ? 'sautee' : 'ratee' };
}
/** Un toucher pendant la combinaison : une autre zone ne compte pas ; trop tôt (rouge), elle est ratée. */
function toucherCombo(e: EtatDuel, cible: Cible, tolerance: number): EtatDuel {
  const s = e.signe!, c = s.combo;
  if (!c || c.fin || c.age < 0 || cible !== c.cibles[c.rang]) return e;
  const note = c.age >= c.duree ? 'rouge' : couleurDe(c, tolerance), notes = [...c.notes, note]; // à deux, arrivé pendant la grâce mais touché trop tard : ratée
  const combo: Combo = note === 'rouge' ? { ...c, notes, fin: 'ratee' } : notes.length >= c.cibles.length ? { ...c, notes, fin: 'reussie' } : { ...c, notes, rang: c.rang + 1, age: -C.entreS };
  return { ...e, signe: { ...s, combo } };
}
/** La qualité finale d'une attaque avec sa combinaison : la plus basse de ses zones ; ratée si la combinaison l'est. */
export function qualiteAvecCombo(q: Qualite, c: Combo | null | undefined): Qualite {
  if (!c || c.fin === 'sautee' || c.fin === null) return q;
  if (c.fin === 'ratee') return 'ratee';
  return q === 'parfaite' && c.notes.every((n) => n === 'brillant') ? 'parfaite' : 'doree';
}
/** L'attaque est jugée : la scène à jouer, les points, le terrain. `combo` : la combinaison est réussie (elle vise les deux épaules). */
function resoudre(e: EtatDuel, qui: Cote, cible: Zone, prise: string, qualite: Qualite, grande: boolean, issue: 'passe' | 'bloque' | 'contre', hasard: Hasard, combo = false): EtatDuel {
  const lui = autre(qui), A = D.ascendant, T = D.terrain;
  let x = e, scene: SceneDuel | null, evenement: Evenement | null = null, vraie: Issue = issue;
  if (issue === 'passe') {
    // Les deux épaules : la combinaison réussie sur un lutteur fatigué (un lutteur frais protège son dos), ou la Grande Prise.
    const plaque = grande || (combo && zoneEnduranceDuel(x.lutteurs[lui]) !== 'verte'); vraie = plaque ? 'plaque' : 'passe';
    evenement = plaque ? { type: 'projection', auteur: qui, epaules: 2 } : { type: 'chute', qui: lui };
    scene = scenePour(prise, 'reussie', qui); x = { ...monter(monter(depenser(x, lui, D.endurance.subie), qui, qualite === 'parfaite' ? A.parfait : A.dore), lui, A.subie), terrain: x.terrain * T.passe };
    x = reculer(x, lui, T.gagne);
  } else if (issue === 'contre') {
    // Le contre : une des ripostes filmées où celui qui marque ne tombe pas le premier.
    const choix = (['ecrasee', 'contree'] as const).map((v) => scenePour(prise, v, qui)).filter((s): s is SceneDuel => !!s);
    scene = choisirParmi(hasard, choix); evenement = { type: 'chute', qui };
    x = { ...depenser(monter(x, lui, A.contre * (S(x.lutteurs[lui]).ascendant ?? 1)), qui, D.endurance.ratee), terrain: x.terrain * T.passe };
    x = reculer(x, qui, T.gagne);
  } else {
    if (qui === JOUEUR && !e.deux) x = monter(x, lui, A.defense); // à deux, la défense est jugée par jugerDefense
    scene = scenePour(prise, 'bloquee', qui); x = reculer(depenser(x, qui, D.endurance.ratee), qui, T.bloque);
  }
  // Attaqué pour de bon, sans marquer : il subit.
  if (qualite !== 'ratee') x = changer(x, lui, { subies: issue === 'contre' ? 0 : x.lutteurs[lui].subies + 1 });
  return enScene(x, { qui, cible, prise, qualite, grande, issue: vraie, scene, evenement, recule: issue === 'bloque' ? qui : null, combo });
}
/** Près du bord, le joueur le pousse dehors (ou l'autre pivote, et les places s'échangent). */
function presser(e: EtatDuel, qualite: Qualite, hasard: Hasard): EtatDuel {
  const dehors = qualite === 'parfaite' || (qualite === 'doree' && hasard() < (1 - D.niveaux[e.niveau].pivot) * fatigue(e.lutteurs[0]));
  return bordJoue(e, JOUEUR, qualite, dehors);
}
function bordJoue(e: EtatDuel, pousseur: Cote, qualite: Qualite, dehors: boolean): EtatDuel {
  const pousse = autre(pousseur);
  const x = dehors ? { ...monter(e, pousseur, D.ascendant.dore), terrain: 0 } : { ...e, terrain: -e.terrain * D.terrain.pivot };
  return enScene(x, { qui: pousseur, cible: 'pression', prise: dehors ? 'poussee-repousser' : 'poussee-rotation', qualite, grande: false, issue: dehors ? 'sortie' : 'pivot', scene: dehors ? geste('poussee-repousser', pousseur) : geste('poussee-rotation', pousse, pousseur === 1 ? 0.5 : 0), evenement: dehors ? { type: 'sortie', qui: pousse } : null, recule: null });
}

/** La Grande Prise est prête (jauge pleine, et assez de souffle). */
export const grandePrete = (e: EtatDuel, qui: Cote = 0): boolean => e.lutteurs[qui].ascendant >= 100 && e.lutteurs[qui].endurance >= D.endurance.grande;
/** À deux, elle ne se lance qu'en garde ; contre l'ordinateur, seul le joueur la lance (la sienne passe par le signe). */
const GROSSES = ZONES.filter((z) => D.zones[z].some((p) => D.prises[p].taille === 'grosse'));
/** Le joueur lance sa Grande Prise : une grosse prise, brillante, qui vide la jauge. */
export function grandePrise(e: EtatDuel, hasard: Hasard, qui: Cote = JOUEUR): EtatDuel {
  if (e.phase !== 'garde' || !grandePrete(e, qui) || (!e.deux && qui !== JOUEUR)) return e;
  const zone = choisirParmi(hasard, GROSSES);
  return resoudre(changer(lancer(e, qui, null, D.endurance.grande), qui, { ascendant: 0 }), qui, zone, D.zones[zone][0], 'parfaite', true, 'passe', hasard);
}

// ---------- Bouger et feinter ----------

export const peutBouger = (e: EtatDuel, qui: Cote = JOUEUR): boolean => e.deux
  ? (e.phase === 'garde' || (e.phase === 'signe' && e.signe!.qui !== qui)) && e.deux[qui].bougerDans <= 0 && e.lutteurs[qui].endurance >= D.endurance.bouger
  : (e.phase === 'garde' || (e.phase === 'signe' && e.signe!.qui !== JOUEUR)) && e.bougerDans <= 0 && e.lutteurs[0].endurance >= D.endurance.bouger;
/** Le joueur tourne : les deux se déplacent. Si l'autre se préparait, son attaque est annulée ; au dernier moment, elle part dans le vide. */
export function bouger(e: EtatDuel, hasard: Hasard, qui: Cote = JOUEUR): EtatDuel {
  if (e.deux) return bougerDeux(e, qui, hasard);
  if (!peutBouger(e)) return e;
  const N = D.niveaux[e.niveau], T = D.terrain;
  let x: EtatDuel = { ...depenser(e, JOUEUR, D.endurance.bouger), bougerDans: D.bougerS, ouverture: null, derniere: e.ouverture ? { cible: e.ouverture.cible, depuis: D.presqueS + 1 } : e.derniere, repos: D.reposS + 0.5, terrain: e.terrain * T.bouger };
  if (e.phase === 'garde') return dire(x, { type: 'bouge', qui: 0 });
  const vide = e.signe!.duree - e.signe!.age <= D.videS;
  // Il a voulu attaquer : ce n'est pas de la passivité.
  x = { ...depenser(changer(x, ADVERSAIRE, { depuis: 0 }), ADVERSAIRE, vide ? D.endurance.vide : D.endurance.ratee), signe: null, phase: 'garde', attaqueDans: entre(N.attaqueS, hasard) };
  if (!vide) return dire(x, { type: 'annule', qui: 0 });
  // Dans le vide : il est emporté par son élan, et on s'est replacé.
  x = monter({ ...x, terrain: 0 }, JOUEUR, D.ascendant.vide);
  return enScene(x, { qui: 1, cible: 'bras', prise: 'poussee-bras', qualite: 'ratee', grande: false, issue: 'vide', scene: geste('poussee-bras', JOUEUR, 1.3), evenement: null, recule: null });
}
export const peutFeinter = (e: EtatDuel, qui: Cote = JOUEUR): boolean => e.phase === 'garde' && (e.deux ? e.deux[qui].feinterDans : e.feinterDans) <= 0 && e.lutteurs[qui].endurance >= D.endurance.feinte;
/** Le joueur feinte : l'autre mord et découvre une zone tout de suite (jamais une feinte), ou il ne mord pas et attaque plus tôt. */
export function feinter(e: EtatDuel, hasard: Hasard, qui: Cote = JOUEUR): EtatDuel {
  if (e.deux) return feinterDeux(e, qui, hasard);
  if (!peutFeinter(e)) return e;
  const x: EtatDuel = { ...depenser(e, JOUEUR, D.endurance.feinte), feinterDans: D.feinterS };
  if (hasard() >= D.niveaux[e.niveau].mord) { const attaqueDans = Math.min(x.attaqueDans, 0.7); return dire({ ...x, ouverture: null, vraie: false, repos: attaqueDans + 0.6, attaqueDans }, { type: 'pasMordu', qui: 1 }); }
  const o = ouvrir({ ...x, derniere: e.ouverture ? { cible: e.ouverture.cible, depuis: 9 } : e.derniere }, hasard, true);
  return dire({ ...x, vraie: false, ouverture: { ...o, duree: o.duree * 1.15 }, repos: 0, attaqueDans: Math.max(x.attaqueDans, 2.5) }, { type: 'mord', qui: 1 });
}

// ---------- L'adversaire attaque, le joueur se défend ----------

/** Ce que l'ordinateur va tenter : le sortir s'il est au bord, sinon une prise qu'il peut payer (null : à bout de souffle). */
function preparer(e: EtatDuel, hasard: Hasard): Plan | null {
  if (auBord(e) === 0 && hasard() < D.terrain.pression) return { cible: 'pression', prise: 'poussee-repousser', grande: false };
  const lui = e.lutteurs[1], grande = grandePrete(e, 1), payable = (p: string) => coutPrise(lui, p) <= lui.endurance, possibles = ZONES.filter((z) => (grande ? GROSSES.includes(z) : D.zones[z].some(payable)));
  if (!possibles.length) return null;
  const neuves = possibles.filter((z) => z !== lui.zones.at(-1)), cible = choisirParmi(hasard, neuves.length ? neuves : possibles);
  return { cible, prise: choisirParmi(hasard, grande ? D.zones[cible].slice(0, 1) : D.zones[cible].filter(payable)), grande, combo: !grande && hasard() < C.ordi[e.niveau] * fatigue(lui) };
}
/** L'attaque préparée part : sa qualité est tirée (elle baisse avec la fatigue), puis le joueur a ses zones à valider. */
function attaqueAdverse(e: EtatDuel, hasard: Hasard): EtatDuel {
  const N = D.niveaux[e.niveau], lui = e.lutteurs[1], { cible, prise, grande, combo } = e.signe!.plan, suivante = { ...e, attaqueDans: entre(N.attaqueS, hasard) };
  if (cible === 'pression') return defendre(lancer(suivante, ADVERSAIRE, null, D.endurance.pression), { cible, prise, qualite: 'doree', grande }, ['pivot'], 1.2);
  const n = hasard(), parfait = N.qualite.parfait * fatigue(lui), dore = N.qualite.dore * Math.sqrt(fatigue(lui)), qualite: Qualite = grande || n < parfait ? 'parfaite' : n < parfait + dore ? 'doree' : 'ratee';
  const x = changer(lancer(suivante, ADVERSAIRE, cible, grande ? D.endurance.grande : coutPrise(lui, prise)), ADVERSAIRE, grande ? { ascendant: 0 } : {});
  const combien = zonesADefendre(qualite, prise, hasard), cibles: Cible[] = [];
  while (cibles.length < combien) cibles.push(choisirParmi(hasard, ZONES.filter((z) => z !== cibles.at(-1))));
  // Ratée et rien à contrer : simplement bloquée.
  const reussie = !!combo && qualite !== 'ratee';
  return cibles.length ? defendre(x, { cible, prise, qualite, grande, combo: reussie }, cibles, qualite === 'parfaite' ? N.brillantS : 1) : resoudre(x, ADVERSAIRE, cible, prise, qualite, grande, 'bloque', hasard);
}
function defendre(e: EtatDuel, a: Pick<Echange, 'cible' | 'prise' | 'qualite' | 'grande' | 'combo'>, cibles: Cible[], k: number, defenseur: Cote = JOUEUR): EtatDuel {
  // En ligne, chaque zone dure un peu plus (Corentin, 17/12/2026).
  const l = e.lutteurs[defenseur], duree = niv(e, defenseur).defenseS * k * Math.sqrt(fatigue(l)) * (S(l).defense ?? 1) * (e.deux ? L2.defense : 1);
  return { ...e, phase: 'defense', signe: null, ouverture: null, derniere: null, defense: { cibles, rang: 0, age: -D.defenses.entreeS, duree, notes: [] }, echange: { qui: autre(defenseur), ...a, issue: null, scene: null, evenement: null, recule: null }, marque: false };
}
/** Combien de temps dure la défense, au plus (secondes) : l'écran ralentit l'attaque d'autant. */
export const dureeDefense = (d: Defense): number => D.defenses.entreeS + d.cibles.length * (d.duree + D.defenses.entreS);
/** Celui qui se défend : l'autre que l'attaquant (contre l'ordinateur, toujours le joueur). */
const defenseurDe = (e: EtatDuel): Cote => (e.echange ? autre(e.echange.qui) : JOUEUR);
function avancerDefense(e: EtatDuel, dt: number, hasard: Hasard): EtatDuel {
  const d = e.defense!, age = d.age + dt;
  return age < d.duree + (e.deux ? L2.graceDefenseS : 0) ? { ...e, defense: { ...d, age } } : noter(e, 'ratee', hasard);
}
/** Une zone de défense touchée : la bonne zone, pas trop tôt, elle est validée. Une autre zone ne compte pas (Corentin, 17/12/2026). */
function valider(e: EtatDuel, cible: Cible, hasard: Hasard): EtatDuel {
  const d = e.defense!;
  if (d.age < 0 || d.cibles[d.rang] !== cible) return e; // entre deux zones, ou le doigt à côté
  if (d.age >= d.duree) return noter(e, 'ratee', hasard); // à deux : arrivé pendant la grâce, mais touché trop tard
  const c = couleurDe(d, toleranceDefense(e, defenseurDe(e)));
  return noter(e, c === 'rouge' ? 'ratee' : c, hasard);
}
/** Une zone notée. Ratée (trop tôt, ou le temps passé) : la défense s'arrête là (Corentin, 17/12/2026). */
function noter(e: EtatDuel, note: Couleur | 'ratee', hasard: Hasard): EtatDuel {
  const d = e.defense!, notes = [...d.notes, note], x = depenser(e, defenseurDe(e), note === 'ratee' ? D.endurance.defenseRatee : D.endurance.defense), fini = note === 'ratee' || notes.length >= d.cibles.length;
  return fini ? jugerDefense({ ...x, defense: { ...d, notes } }, hasard) : { ...x, defense: { ...d, notes, rang: d.rang + 1, age: -D.defenses.entreS } };
}
/** La défense est finie. Toutes validées : bloqué (toutes brillantes contre une dorée : contré). Une ratée : la prise passe ; contre une
 *  attaque ratée, il ne contre pas, simplement bloquée. */
function jugerDefense(e: EtatDuel, hasard: Hasard): EtatDuel {
  const { notes } = e.defense!, a = e.echange!, ratee = notes.includes('ratee'), def = autre(a.qui), moi = S(e.lutteurs[def]);
  if (a.cible === 'pression') return bordJoue(e, a.qui, a.qualite, ratee);
  const regler = (issue: 'passe' | 'bloque' | 'contre', x = e) => resoudre(x, a.qui, a.cible as Zone, a.prise, a.qualite, a.grande, issue, hasard, !!a.combo);
  const brillantes = notes.filter((n) => n === 'brillant').length;
  if (a.qualite === 'ratee') return regler(ratee ? 'bloque' : 'contre');
  if (ratee) return regler('passe');
  if (a.qualite === 'doree' && (brillantes === notes.length || (moi.contreDore && brillantes > 0))) return regler('contre');
  return regler('bloque', monter(e, def, D.ascendant.defense * (moi.ascendant ?? 1)));
}

// ---------- La scène se joue ----------

/** Les points de l'échange tombent (au moment de l'impact). Une seule fois. */
export function marquer(e: EtatDuel): EtatDuel {
  if (e.phase !== 'scene' || !e.echange || e.marque) return e;
  return { ...e, marque: true, score: e.echange.evenement ? compter(e, e.echange.evenement) : e.score };
}
/** Ce qu'un événement a rapporté : à qui, et combien de points (null : rien). */
export function gain(avant: Score, apres: Score): { qui: Cote; points: number } | null {
  const d = ([0, 1] as const).map((c) => apres.points[c] - avant.points[c]), qui = d[0] > 0 ? 0 : d[1] > 0 ? 1 : null;
  return qui === null ? null : { qui, points: d[qui] };
}
/** La scène est finie : on compte (si ce n'est fait), puis passivité, retour en garde, ou fin du duel. */
export function reprendre(e: EtatDuel): EtatDuel {
  if (e.phase !== 'scene') return e;
  const m = marquer(e);
  if (m.score.vainqueur !== null) return finir(m, m.score);
  // L'initiative passe : une attaque du joueur qui n'a pas marqué, ou un adversaire mené au score, et il riposte vite.
  const I = D.initiative, riposte = m.echange?.qui === 0 && (!m.echange.evenement || m.score.points[0] > m.score.points[1]);
  let x: EtatDuel = { ...m, phase: 'garde', echange: null, marque: false, ouverture: null, derniere: null, repos: D.premiereS, attaqueDans: riposte ? Math.min(m.attaqueDans, I.riposteS) : Math.max(m.attaqueDans, I.auMoinsS) };
  if (x.deux) x = { ...x, deux: x.deux.map((c) => ({ ...c, ouverture: null, derniere: null, repos: D.premiereS })) as [CoteDeux, CoteDeux] };
  for (const q of [0, 1] as const) if (x.phase === 'garde' && x.lutteurs[q].subies >= D.passivite.defenses) x = passivite(x, q, 'defenses');
  return x.phase === 'garde' && x.temps <= 0 && !x.enOr ? auTemps(x) : x;
}

// ---------- À deux, en ligne (Corentin, QCM du 16/12/2026) ----------
//
// Les mêmes règles, jouées par deux joueurs : chacun voit des zones s'ouvrir sur l'autre (selon le niveau de sa propre division) ; le
// premier qui touche attaque. Son attaque ne se juge pas aux dés : l'autre voit le signe (`deux.signeS`), peut tourner, puis valide ses
// zones (4 contre une brillante, 1 à 3 contre une dorée, 0 ou 1 contre une ratée). Une feinte se montre comme un signe : s'il réagit, il
// mord. Chaque geste dit qui le fait (`qui`) ; l'hôte fait tourner ces règles et tire seul le hasard (voir le réseau du duel).

const L2 = D.deux;
/** Le niveau du duel pour une division du classement (Bronze et Argent : Tranquille ; Or et Platine : Sérieux ; Diamant et Maître : Redoutable). */
export const niveauDeDivision = (division: string): number => L2.divisions[division] ?? 0;
export interface JoueurDuel { atouts: Atouts; style: StyleDuel; niveau: number }
const coteNeuf = (niveau: number): CoteDeux => ({ niveau: borner(niveau, 0, D.niveaux.length - 1), n: 0, ouverture: null, repos: D.premiereS, derniere: null, bougerDans: 0, feinterDans: 0 });
/** Un duel à deux : `joueurs[0]` est l'hôte, `joueurs[1]` l'invité. */
export function duelADeux(hasard: Hasard, joueurs: [JoueurDuel, JoueurDuel]): EtatDuel {
  const e = duelNeuf(hasard, { niveau: joueurs[0].niveau, atouts: joueurs[0].atouts, style: joueurs[0].style, adversaire: joueurs[1] });
  return { ...e, attaqueDans: Infinity, deux: [coteNeuf(joueurs[0].niveau), coteNeuf(joueurs[1].niveau)] };
}
const changerCote = (e: EtatDuel, q: Cote, x: Partial<CoteDeux>): EtatDuel => { const d = [...e.deux!] as [CoteDeux, CoteDeux]; d[q] = { ...d[q], ...x }; return { ...e, deux: d }; };

function avancerDeux(e: EtatDuel, dt: number, hasard: Hasard): EtatDuel {
  // En garde (et pendant un signe), on récupère, et les délais pour bouger et feinter passent.
  let x = e;
  for (const q of [0, 1] as const) {
    const c = x.deux![q];
    x = changerCote(depenser(x, q, -D.endurance.parS * x.lutteurs[q].atouts.recuperation * dt), q, { bougerDans: Math.max(0, c.bougerDans - dt), feinterDans: Math.max(0, c.feinterDans - dt) });
  }
  if (e.phase === 'signe') {
    // L'attaquant fait sa combinaison pendant que l'autre voit le signe ; finie plus tôt, le signe s'arrête plus tôt (jamais avant `signeS`).
    const s = e.signe!, age = s.age + dt, avant = s.combo, combo = avant && avancerCombo(avant, dt, L2.graceS);
    const duree = combo?.fin && !avant!.fin ? Math.max(L2.signeS, age + D.videS) : s.duree; // l'autre garde un dernier instant pour tourner
    return age < duree + L2.graceS ? { ...x, signe: { ...s, age, duree, combo } } : signeFini(x, hasard); // la grâce : un geste de l'autre téléphone, parti à temps, arrive encore
  }
  // La passivité, comme contre l'ordinateur.
  const limite = dureeDuel(x) * D.passivite.part;
  for (const q of [0, 1] as const) {
    const l = x.lutteurs[q], depuis = l.depuis + dt, avant = l.inactif, inactif = depuis > D.passivite.graceS ? avant + dt : avant; x = changer(x, q, { inactif, depuis });
    if (avant < limite * 0.7 && inactif >= limite * 0.7) x = dire(x, { type: 'attentionPassivite', qui: q });
    if (inactif >= limite) { x = passivite(x, q, 'temps'); if (x.phase === 'fini') return x; break; }
  }
  // Les zones qui s'ouvrent sur l'autre, pour chacun.
  for (const q of [0, 1] as const) {
    const c = x.deux![q], derniere = c.derniere && { ...c.derniere, depuis: c.derniere.depuis + dt };
    if (c.ouverture) {
      const o = { ...c.ouverture, age: c.ouverture.age + dt };
      x = o.age < o.duree ? changerCote(x, q, { ouverture: o, derniere }) : changerCote(x, q, { ouverture: null, repos: entre(rythme(x, q).entreS, hasard), derniere: { cible: o.cible, depuis: o.age - o.duree } });
      continue;
    }
    const repos = c.repos - dt;
    x = changerCote(x, q, { repos: Math.max(0, repos), derniere });
    if (repos <= 0) x = changerCote(x, q, { ouverture: ouvrir(x, hasard, false, q), n: c.n + 1 });
  }
  return x;
}
/** Le signe est fini : la feinte s'arrête là (il n'a pas mordu) ; la vraie attaque demande ses zones à l'autre. */
function signeFini(e: EtatDuel, hasard: Hasard): EtatDuel {
  const s = e.signe!, att = s.qui!, def = autre(att), garde: EtatDuel = { ...e, phase: 'garde', signe: null };
  if (s.feinte) return dire(garde, { type: 'pasMordu', qui: def });
  const { cible, prise, grande } = s.plan, qualite = qualiteAvecCombo(s.qualite!, s.combo), a = { cible, prise, qualite, grande, combo: s.combo?.fin === 'reussie' };
  if (cible === 'pression') return qualite === 'ratee' ? bordJoue(garde, att, qualite, false) : defendre(e, a, ['pivot'], qualite === 'parfaite' ? niv(e, def).brillantS * L2.brillant : 1.2, def);
  const combien = zonesADefendre(qualite, prise, hasard), cibles: Cible[] = [];
  while (cibles.length < combien) cibles.push(choisirParmi(hasard, ZONES.filter((z) => z !== cibles.at(-1))));
  return cibles.length ? defendre(e, a, cibles, qualite === 'parfaite' ? niv(e, def).brillantS * L2.brillant : 1, def) : resoudre(garde, att, cible, prise, qualite, grande, 'bloque', hasard);
}
/** `qui` touche : en garde, il attaque (le premier qui touche) ; en défense, il valide sa zone ; pendant une feinte de l'autre, il mord. */
function toucherDeux(e: EtatDuel, qui: Cote, cible: Cible, hasard: Hasard): EtatDuel {
  if (e.phase === 'defense') return defenseurDe(e) === qui ? valider(e, cible, hasard) : e;
  if (e.phase === 'signe' && e.signe!.qui === qui) return toucherCombo(e, cible, toleranceAttaque(e, qui));
  if (e.phase === 'signe') return e.signe!.feinte && e.signe!.age < e.signe!.duree ? mordre(e, qui, hasard) : e;
  if (e.phase !== 'garde') return e;
  const c = e.deux![qui], o = c.ouverture?.cible === cible ? c.ouverture : null;
  if (cible === 'pivot' || (cible === 'pression' && !o)) return e;
  const moi = e.lutteurs[qui], prise = cible === 'pression' ? 'poussee-repousser' : D.zones[cible][e.echanges.filter((x) => x.qui === qui && x.cible === cible).length % D.zones[cible].length];
  const cout = cible === 'pression' ? D.endurance.pression * (S(moi).pression ?? 1) : coutPrise(moi, prise);
  if (moi.endurance < cout) return dire(e, { type: 'souffle', qui });
  const couleur = o ? couleurDe(o, toleranceAttaque(e, qui)) : null, qualite: Qualite = !o || couleur === 'rouge' ? 'ratee' : couleur === 'brillant' ? 'parfaite' : 'doree';
  let x = changerCote(lancer(e, qui, cible === 'pression' ? null : cible, cout), qui, { ouverture: null, derniere: { cible, depuis: 0 } });
  if (cible !== 'pression' && x.lutteurs[qui].zones.filter((z) => z === cible).length === 2) x = dire(x, { type: 'compris', qui: autre(qui) });
  // Touchée à temps (pas la pression) : la combinaison s'allume, et le signe dure le temps qu'il faut pour la jouer.
  const combo = qualite !== 'ratee' && cible !== 'pression' ? comboNeuf(cible, hasard) : null;
  const duree = combo ? L2.signeS + C.zones * (C.entreS + C.dureeS) : L2.signeS;
  return dire({ ...x, phase: 'signe', signe: { age: 0, duree, plan: { cible, prise, grande: false }, qui, qualite, combo } }, { type: 'signe', qui });
}
/** Il a réagi à une feinte : il perd son tour pour bouger, et la vraie zone s'ouvre pour l'attaquant, déjà dorée. */
function mordre(e: EtatDuel, qui: Cote, hasard: Hasard): EtatDuel {
  const att = e.signe!.qui!;
  let x = changerCote({ ...e, phase: 'garde', signe: null }, qui, { bougerDans: Math.max(e.deux![qui].bougerDans, D.bougerS), ouverture: null });
  const o = ouvrir(x, hasard, true, att), duree = o.duree * L2.mordDuree;
  x = changerCote(x, att, { ouverture: { ...o, duree, age: duree * D.rouge }, repos: 0, n: x.deux![att].n + 1 });
  return dire(x, { type: 'mord', qui });
}
/** `qui` tourne : les deux se déplacent et les zones se referment. Pendant le signe de l'autre : son attaque est annulée, ou part
 *  dans le vide au dernier moment ; si ce n'était qu'une feinte, il a mordu. */
function bougerDeux(e: EtatDuel, qui: Cote, hasard: Hasard): EtatDuel {
  if (!peutBouger(e, qui) || (e.signe && e.signe.age >= e.signe.duree)) return e; // pendant la grâce : trop tard pour tourner
  let x = depenser(e, qui, D.endurance.bouger);
  if (e.phase === 'signe' && e.signe!.feinte) return mordre(x, qui, hasard);
  const ferme = (q: Cote) => { const o = x.deux![q].ouverture; x = changerCote(x, q, { ouverture: null, repos: D.reposS + 0.5, derniere: o ? { cible: o.cible, depuis: D.presqueS + 1 } : x.deux![q].derniere }); };
  ferme(0); ferme(1);
  x = changerCote({ ...x, terrain: e.terrain * D.terrain.bouger }, qui, { bougerDans: D.bougerS });
  if (e.phase === 'garde') return dire(x, { type: 'bouge', qui });
  const att = e.signe!.qui!, vide = e.signe!.duree - e.signe!.age <= D.videS;
  x = { ...depenser(changer(x, att, { depuis: 0 }), att, vide ? D.endurance.vide : D.endurance.ratee), signe: null, phase: 'garde' };
  if (!vide) return dire(x, { type: 'annule', qui });
  x = monter({ ...x, terrain: 0 }, qui, D.ascendant.vide);
  return enScene(x, { qui: att, cible: 'bras', prise: 'poussee-bras', qualite: 'ratee', grande: false, issue: 'vide', scene: geste('poussee-bras', qui, 1.3), evenement: null, recule: null });
}
/** `qui` feinte : l'autre voit un signe (et l'éclat doré) pendant `deux.feinteS`. */
function feinterDeux(e: EtatDuel, qui: Cote, hasard: Hasard): EtatDuel {
  if (!peutFeinter(e, qui)) return e;
  const cible = choisirParmi(hasard, ZONES), x = changerCote(depenser(e, qui, D.endurance.feinte), qui, { feinterDans: D.feinterS });
  return dire({ ...x, phase: 'signe', signe: { age: 0, duree: L2.feinteS, plan: { cible, prise: D.zones[cible][0], grande: false }, qui, qualite: 'ratee', feinte: true } }, { type: 'signe', qui });
}

// ---------- Ce que voit chacun ----------

const echangeVu = (x: Echange, inv: (c: Cote) => Cote): Echange => ({
  ...x, qui: inv(x.qui), recule: x.recule === null ? null : inv(x.recule), scene: x.scene && { ...x.scene, meneur: inv(x.scene.meneur) },
  evenement: x.evenement && ('qui' in x.evenement ? { ...x.evenement, qui: inv(x.evenement.qui) } : { ...x.evenement, auteur: inv(x.evenement.auteur) }),
});
/** Le duel vu par `qui`, comme s'il était le joueur (côté 0) : c'est ce que son écran affiche. Ses zones, ses délais, son niveau ; la
 *  feinte de l'autre ne se distingue pas d'un vrai signe. Contre l'ordinateur, le duel tel quel. */
export function vue(e: EtatDuel, qui: Cote): EtatDuel {
  if (!e.deux) return e;
  const c = e.deux[qui], inv = (k: Cote): Cote => (qui === 0 ? k : autre(k));
  const signe = e.signe && (e.signe.qui === qui ? e.signe : { ...e.signe, feinte: undefined, qualite: undefined });
  const v: EtatDuel = { ...e, niveau: c.niveau, ouverture: c.ouverture, repos: c.repos, derniere: c.derniere, bougerDans: c.bougerDans, feinterDans: c.feinterDans, signe: signe && { ...signe, qui: inv(signe.qui!) } };
  if (qui === 0) return v;
  return {
    ...v, lutteurs: [e.lutteurs[1], e.lutteurs[0]], terrain: -e.terrain, deux: [e.deux[1], e.deux[0]],
    score: { ...e.score, points: [e.score.points[1], e.score.points[0]], vainqueur: e.score.vainqueur === null ? null : inv(e.score.vainqueur) },
    echange: e.echange && echangeVu(e.echange, inv), echanges: e.echanges.map((x) => echangeVu(x, inv)), faits: e.faits.map((f) => ({ ...f, qui: inv(f.qui) })),
  };
}
