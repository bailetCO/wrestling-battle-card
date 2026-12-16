// Le guidage « comme Pokémon » (Corentin, 12/12/2026 ; docs/monde-ouvert/histoire-guidee.md, partie 2). Règles sans
// affichage ; chiffres : REGLES.missions ; textes : montre-textes.ts (MOTS_MISSIONS, SECONDAIRES_MISSIONS).
//
// - Une seule MISSION PRINCIPALE, toujours en haut (étoile dorée). Rien ne la remplace : le colis du jour, les
//   récompenses, Noël et le Championnat deviennent des PASTILLES à côté d'elle (pastillesMonde).
// - Jusqu'à 3 QUÊTES SECONDAIRES SUIVIES (étoiles argentées). Tant que le joueur n'a rien choisi, le jeu suit pour lui
//   les premières disponibles (dans l'ordre de SECONDAIRES) ; il peut en suivre une autre ou en retirer une (montre,
//   Tableau des quêtes). Une quête retirée n'est plus reprise d'office ; une place libre est reprise par la suivante.
// - Les SIGNES au-dessus des têtes : « ! » doré (principale), « ! » argenté (secondaire suivie), « ? » (à rendre :
//   revenir voir quelqu'un). Le « ? » passe avant le « ! » doré, qui passe avant l'argenté.
// - L'état sauvegardé (collection.missions) garde tout ce qu'il ne connaît pas (champs d'une version plus récente).
import { REGLES } from './config';
import { remplirTexte, objectifMontre, type FaitsMontre } from './montre';
import { OBJECTIFS_MONTRE, SECONDAIRES_MISSIONS } from './montre-textes';
import type { VueTraces } from './traces';

const R = REGLES.missions;

export type TypeMission = 'principale' | 'secondaire';
export type Signe = 'principale' | 'secondaire' | 'rendre';
/**
 * Une mission. `cible` : où mène « Y aller » (un élément d'un lieu du monde) ; `perso` : qui porte le signe (par
 * défaut, la cible) ; `rendre` : il faut revenir voir `perso` (signe « ? »).
 */
export interface Mission { id: string; type: TypeMission; titre: string; texte: string; cible: string | null; perso?: string | null; rendre?: boolean }

/** `suivies` : les secondaires choisies, dans l'ordre ; `ecartees` : celles que le joueur ne veut plus suivre ; `replie` : la liste du haut est repliée. */
export interface EtatMissions { suivies: string[]; ecartees: string[]; replie: boolean; [inconnu: string]: unknown }
export const missionsVides = (): EtatMissions => ({ suivies: [], ecartees: [], replie: false });

const ID = /^[a-zA-Z0-9@:_.-]{1,60}$/;
const INTERDITS = new Set(['__proto__', 'constructor', 'prototype']);
const ids = (x: unknown, max: number): string[] => (Array.isArray(x) ? [...new Set(x.filter((v): v is string => typeof v === 'string' && ID.test(v)))].slice(-max) : []);

/** Lecture d'une sauvegarde : valeurs sûres, tailles bornées ; un champ inconnu (version plus récente) est gardé tel quel. */
export function lireMissions(x: unknown): EtatMissions | undefined {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return undefined;
  const b = x as Record<string, unknown>, e: EtatMissions = missionsVides();
  for (const [k, v] of Object.entries(b)) if (!INTERDITS.has(k) && !(k in e) && v !== undefined) e[k] = v;
  e.suivies = ids(b.suivies, R.suiviesGardees);
  e.ecartees = ids(b.ecartees, R.ecarteesMax);
  e.replie = b.replie === true;
  return e;
}

// ---------- La mission principale ----------

/** Les faits qui décident des missions : ceux de la montre, plus quelques personnages du monde. */
export type FaitsMissions = FaitsMontre & {
  /** Une quête mystère en cours (pas encore réussie) : son titre, son objectif, qui l'a confiée. */
  mystereEnCours?: { id: string; titre: string; objectif: string; perso: string } | null;
  /** Le personnage du Défi du jour, tant que le défi n'est pas tenté. */
  defi?: { perso: string; adversaire: string } | null;
  /** Le lutteur de l'avis de recherche, s'il est dans le monde ; le Coureur, s'il est passé. */
  avis?: string | null; coureur?: string | null;
  /** L'Île des Lutteurs (ponts ouverts) : le prochain lutteur de la semaine à battre, et combien il en reste. */
  ileLutteurs?: { perso: string; reste: number } | null;
  /** Les quêtes annexes des équipements disponibles (parachute… ; src/moteur/equipements.ts). */
  equipements?: { id: string; perso: string; titre: string; objectif: string }[];
  /** La mission de Saint-Barth en cours (src/moteur/traces.ts) ; null : Saint-Barth fini ; absent : l'ancienne
   * histoire mène encore (anciens tests, écrans sans monde). Présent, l'ancienne histoire devient une « Leçon ». */
  traces?: VueTraces | null;
};

/**
 * La mission principale : la mission de Saint-Barth en cours (« Sur les traces de Cocoach ») ; sans elle, le premier
 * combat puis l'ancienne histoire ; Saint-Barth fini, la Route des Nations. Jamais un cadeau ni Noël.
 */
export function missionPrincipale(f: Pick<FaitsMissions, 'victoires' | 'histoire' | 'traces'>): Mission {
  const t = f.traces;
  if (t) return { id: `sbh:${t.n}`, type: 'principale', titre: t.titre, texte: t.objectif, cible: t.cible, perso: t.perso, ...(t.rendre ? { rendre: true } : {}) };
  if (t === null) { const r = objectifMontre({ victoires: Math.max(1, f.victoires), histoire: null, cadeau: false, recompenses: 0, tournoiNoel: null, championnat: 0, quete: null }); return { id: r.id, type: 'principale', titre: r.court, texte: r.texte, cible: r.cible, perso: r.cible }; }
  const o = objectifMontre({ victoires: f.victoires, histoire: f.histoire, cadeau: false, recompenses: 0, tournoiNoel: null, championnat: 0, quete: null });
  return { id: o.id, type: 'principale', titre: o.court.replace(/^Histoire : /, ''), texte: o.texte, cible: o.cible, perso: o.cible };
}

// ---------- Les pastilles (ce qui attend, sans prendre la place de la mission) ----------

export interface Pastille { id: 'cadeau' | 'recompense' | 'noel' | 'championnat'; court: string; texte: string; cible: string; nombre: number }
const nombre = (t: string, n: number) => t.replace('{n}', String(n)).replace(/\(s\)/g, n > 1 ? 's' : '');

/** Les pastilles, dans l'ordre : colis du jour, récompenses, Tournoi de Noël, Championnat. */
export function pastillesMonde(f: Pick<FaitsMontre, 'cadeau' | 'recompenses' | 'tournoiNoel' | 'championnat'>): Pastille[] {
  const O = OBJECTIFS_MONTRE, C = REGLES.montre.cibles, p: Pastille[] = [];
  const mettre = (id: Pastille['id'], cle: keyof typeof O, cible: string, n = 0) => p.push({ id, court: nombre(O[cle].court, n), texte: nombre(O[cle].texte, n), cible, nombre: n });
  if (f.cadeau) mettre('cadeau', 'cadeau', C.cadeau);
  if (f.recompenses > 0) mettre('recompense', 'recompense', C.recompense, f.recompenses);
  if (f.tournoiNoel) mettre('noel', f.tournoiNoel === 'combat' ? 'noelCombat' : f.tournoiNoel === 'recompense' ? 'noelRecompense' : 'noelInscription', C.noel);
  if (f.championnat > 0) mettre('championnat', 'championnat', C.championnat, f.championnat);
  return p;
}

// ---------- Les quêtes secondaires ----------

const T = SECONDAIRES_MISSIONS;
const sec = (id: string, cle: keyof typeof T, cible: string | null, mots: Record<string, string> = {}, n = 0, plus: Partial<Mission> = {}): Mission =>
  ({ id, type: 'secondaire', titre: remplirTexte(T[cle].titre, mots), texte: remplirTexte(nombre(T[cle].texte, n), mots), cible, perso: cible, ...plus });
const majuscule = (t: string) => `${t.charAt(0).toUpperCase()}${t.slice(1)}`;

/**
 * Les quêtes secondaires disponibles, dans l'ordre où le jeu les suit d'office : d'abord ce qui est à rendre, puis
 * le pont suivant, Malik, la quête du jour, le Défi du jour, puis les personnages de l'archipel. Rien avant le premier
 * combat gagné.
 */
export function secondairesDisponibles(f: FaitsMissions): Mission[] {
  const l: Mission[] = [];
  if (f.victoires < 1) return l; // avant le premier combat, une seule chose à faire : la mission principale
  const m = f.mystere;
  if (m?.etat === 'reussie') l.push(sec(`mystere:${m.id}`, 'mystereReussie', m.perso, { titre: m.titre }, 0, { rendre: true }));
  else if (f.mystereEnCours) l.push(sec(`mystere:${f.mystereEnCours.id}`, 'mystereEnCours', null, { titre: f.mystereEnCours.titre, objectif: f.mystereEnCours.objectif }, 0, { perso: null }));
  else if (m?.etat === 'proposee') l.push(sec(`mystere:${m.id}`, 'mystereProposee', m.perso, { titre: m.titre }));
  if (f.gardien) l.push(sec(`pont:${f.gardien.perso}`, 'gardien', f.gardien.perso, { gardien: f.gardien.nom, ile: f.gardien.ile }));
  if (f.malik > 0) l.push(sec('malik', 'malik', REGLES.montre.cibles.malik, {}, f.malik));
  if (f.quete) l.push(sec('quete-jour', 'quete', REGLES.montre.cibles.quete, { quete: majuscule(`${f.quete.texte}${f.quete.reste > 1 ? ` (encore ${f.quete.reste})` : ''}`) }));
  if (f.traces !== undefined && f.histoire) l.push(sec(`lecon:${f.histoire.id}`, 'lecon', REGLES.montre.histoire[f.histoire.id] ?? null, { titre: f.histoire.titre, objectif: f.histoire.objectif.replace(/\.$/, '') }));
  if (f.defi) l.push(sec('defi', 'defi', f.defi.perso, { adversaire: f.defi.adversaire }));
  if (f.maman) l.push(sec('maman', 'maman', REGLES.montre.cibles.maman));
  if (f.rival) l.push(sec('rival', 'rival', f.rival.perso, { lieu: f.rival.lieu }));
  if (f.toto) l.push(sec('toto', 'toto', f.toto.perso, { lieu: f.toto.lieu }));
  if (f.papa) l.push(sec('papa', 'papa', f.papa.perso, { lieu: f.papa.lieu }));
  if (f.avis) l.push(sec('avis', 'avis', f.avis));
  if (f.coureur) l.push(sec('coureur', 'coureur', f.coureur));
  // Les 5 lutteurs de l'Île des Lutteurs : une quête secondaire (Corentin, 12/12/2026 : ils ne finissent plus Saint-Barth).
  if (f.ileLutteurs) l.push(sec('ile-lutteurs', 'ileLutteurs', f.ileLutteurs.perso, { reste: String(f.ileLutteurs.reste) }));
  for (const q of f.equipements ?? []) l.push(sec(`equipement:${q.id}`, 'equipement', q.perso, { titre: q.titre, objectif: q.objectif }));
  return l;
}

/** Les secondaires suivies (3 au plus) : celles choisies par le joueur, puis, aux places libres, les suivantes qu'il n'a pas écartées (suivies d'office). */
export function secondairesSuivies(e: EtatMissions | undefined, dispo: readonly Mission[]): Mission[] {
  const choisies = (e?.suivies ?? []).map((id) => dispo.find((m) => m.id === id)).filter((m): m is Mission => !!m);
  const autres = dispo.filter((m) => !choisies.includes(m) && !(e?.ecartees ?? []).includes(m.id));
  return [...choisies, ...autres].slice(0, R.suiviesMax);
}

/**
 * Suivre une quête : elle passe en tête des choix du joueur ; les places restantes gardent les quêtes suivies d'office.
 * Rend le nouvel état, ou un refus : `plein` (le joueur a déjà choisi 3 quêtes), `inconnue` (pas disponible).
 */
export function suivreMission(e: EtatMissions | undefined, id: string, dispo: readonly Mission[]): EtatMissions | 'plein' | 'inconnue' {
  const base = e ?? missionsVides(), choisies = base.suivies.filter((x) => dispo.some((m) => m.id === x));
  if (!dispo.some((m) => m.id === id)) return 'inconnue';
  if (choisies.includes(id)) return base;
  if (choisies.length >= R.suiviesMax) return 'plein';
  return { ...base, suivies: [...choisies, id].slice(-R.suiviesGardees), ecartees: base.ecartees.filter((x) => x !== id) };
}

/** Ne plus suivre une quête : elle quitte la liste et n'y revient plus d'office. */
export function nePlusSuivre(e: EtatMissions | undefined, id: string, _dispo: readonly Mission[] = []): EtatMissions {
  const base = e ?? missionsVides();
  return { ...base, suivies: base.suivies.filter((x) => x !== id), ecartees: [...base.ecartees.filter((x) => x !== id), id].slice(-R.ecarteesMax) };
}

// ---------- Les signes au-dessus des têtes ----------

const RANG: Record<Signe, number> = { rendre: 3, principale: 2, secondaire: 1 };
/** Le signe de chaque personnage ou élément (clé : son identifiant dans le monde). `aussi` : d'autres éléments qui portent le signe de la principale (la porte qui y mène). */
export function signesMissions(principale: Mission | null, suivies: readonly Mission[], aussi: readonly string[] = []): Record<string, Signe> {
  const s: Record<string, Signe> = {};
  const poser = (id: string | null | undefined, signe: Signe) => { if (id && (!s[id] || RANG[signe] > RANG[s[id]])) s[id] = signe; };
  for (const m of [...(principale ? [principale] : []), ...suivies]) poser(m.perso === undefined ? m.cible : m.perso, m.rendre ? 'rendre' : m.type);
  if (principale) for (const id of aussi) poser(id, 'principale');
  return s;
}

/**
 * Le ruban de la mission principale, rangé ou déplié (Corentin, 14/12/2026) : le choix du joueur est gardé (`rangee`),
 * et `vue` retient la dernière mission montrée. Rangé, une mission jamais vue se montre dépliée une fois (`nouvelle`),
 * puis le ruban se range (REGLES.orEmail.mission.nouvelleS). Un état illisible vaut « déplié ».
 */
export interface RubanMission { rangee: boolean; vue?: string }
export function lireRubanMission(brut: unknown): RubanMission {
  const o = brut && typeof brut === 'object' ? (brut as Record<string, unknown>) : {};
  return { ...o, rangee: o.rangee === true, ...(typeof o.vue === 'string' ? { vue: o.vue } : {}) } as RubanMission;
}
export function vueRubanMission(r: RubanMission, id: string): { rangee: boolean; nouvelle: boolean } {
  const nouvelle = r.rangee && !!id && r.vue !== id;
  return { rangee: r.rangee && !nouvelle, nouvelle };
}
/** L'étoile touchée : le ruban passe de rangé à déplié (ou l'inverse) ; la mission affichée est alors vue. */
export function basculerRubanMission(r: RubanMission, id: string, rangeeAffichee: boolean): RubanMission {
  return { ...r, rangee: !rangeeAffichee, vue: id };
}
/** La mission montrée dépliée : elle est vue (le ruban pourra se ranger). */
export function voirRubanMission(r: RubanMission, id: string): RubanMission { return { ...r, vue: id }; }
