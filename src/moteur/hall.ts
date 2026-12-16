// Le Hall d'accueil, l'aéroport WBC (Corentin, 10/12/2026). Règles sans affichage ; chiffres et textes : REGLES.hall.
// Le hall est le point d'accueil du jeu : il regroupe les annonces officielles, les mises à jour et les modes de jeu.
// - Six guichets, un par aventure (un mode de jeu). Un seul est ouvert : SBH Adventure, le monde ouvert.
// - Au tout premier lancement, le joueur arrive dans le hall. Ensuite il reprend là où il était ; le hall reste
//   accessible (la piste de l'Île principale, Menus).
// - Le passeport de coach : six cases, un tampon par aventure, posé au premier embarquement avec sa date.
// - Un guichet fermé : sa fiche à la couleur de son enseigne, et JARVIS qui explique.
import { REGLES } from './config';

const H = REGLES.hall;
export type Aventure = (typeof H.aventures)[number];
/** Les six aventures, dans l'ordre des guichets (trois à gauche du hall, trois à droite). */
export const AVENTURES: readonly Aventure[] = H.aventures.map((a) => ({ ...a }));
/**
 * Les aventures en cours de construction (`essai`, comme USA Adventure) : leur guichet n'ouvre que dans l'aperçu
 * d'essai. La page de l'aperçu appelle ceci une fois au lancement ; le vrai jeu ne l'appelle jamais.
 */
let essaiActif = false;
let porte: (id: string) => boolean = () => true;
const reglerOuvertes = (): void => AVENTURES.forEach((a, i) => { (a as { ouverte: boolean }).ouverte = (H.aventures[i].ouverte || (essaiActif && !!a.essai)) && porte(a.id); });
export function ouvrirAventuresEssai(oui: boolean): void { essaiActif = oui; reglerOuvertes(); }
/** L'aventure est-elle sortie (réglages, ou aperçu d'essai) ? Sa porte peut encore être fermée par l'avancée du joueur. */
export const aventureSortie = (id: string): boolean => { const i = H.aventures.findIndex((a) => a.id === id); return i >= 0 && (H.aventures[i].ouverte || (essaiActif && !!H.aventures[i].essai)); };
/**
 * La porte de chaque guichet d'après l'avancée du joueur (les mondes qui s'ouvrent l'un après l'autre :
 * src/moteur/mondes.ts). Une aventure fermée dans les réglages reste fermée ; une aventure ouverte ne l'est que si
 * sa porte l'est aussi. L'écran appelle ceci avant de montrer le hall ou le monde.
 */
export function reglerGuichets(ouverte: (id: string) => boolean): void { porte = ouverte; reglerOuvertes(); }
/** Où l'on arrive en embarquant pour une aventure : le lieu du monde et l'endroit (null : aventure sans carte). */
export const arriveeAventure = (id: string): { lieu: string; x: number; z: number } | null => { const a = H.arrivees[id]; return a ? { lieu: a.lieu, x: a.x, z: a.z } : null; };
/**
 * Ce lieu du monde est-il permis ? La carte d'une aventure dont le guichet est fermé ne l'est pas (une sauvegarde
 * de l'aperçu d'essai ouverte dans le vrai jeu : le joueur réapparaît au point sûr). Les autres lieux le sont.
 */
export function lieuPermis(lieu: string): boolean {
  const a = AVENTURES.find((x) => H.arrivees[x.id]?.lieu === lieu);
  return !a || a.ouverte;
}
export const aventure = (id: string): Aventure | undefined => AVENTURES.find((a) => a.id === id);
/** L'aventure où l'on peut partir aujourd'hui (la première ouverte). */
export const aventureOuverte = (): Aventure => AVENTURES.find((a) => a.ouverte) ?? AVENTURES[0];

/**
 * Ce que la sauvegarde retient du hall. `vu` : le hall a déjà accueilli le joueur (le passeport lui a été remis) ;
 * `tampons` : aventure → jour du premier embarquement (AAAA-MM-JJ) ; `annoncesLues` : les annonces déjà lues.
 */
export interface EtatHall { vu: boolean; tampons: Record<string, string>; annoncesLues: string[] }
export const hallVide = (): EtatHall => ({ vu: false, tampons: {}, annoncesLues: [] });

const JOUR = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[a-z0-9-]{1,24}$/;
/** Lecture d'une sauvegarde. Un tampon d'une aventure inconnue (version plus récente) est gardé tel quel. */
export function lireHall(x: unknown): EtatHall | undefined {
  if (!x || typeof x !== 'object') return undefined;
  const b = x as Record<string, unknown>, tampons: Record<string, string> = {};
  if (b.tampons && typeof b.tampons === 'object') {
    for (const [id, jour] of Object.entries(b.tampons as Record<string, unknown>).slice(0, 40)) if (ID.test(id) && typeof jour === 'string' && JOUR.test(jour)) tampons[id] = jour;
  }
  const lues = Array.isArray(b.annoncesLues) ? [...new Set(b.annoncesLues.filter((a): a is string => typeof a === 'string' && a.length > 0 && a.length <= 60))].slice(-H.annonces.luesMax) : [];
  return { vu: b.vu === true, tampons, annoncesLues: lues };
}

/** Le joueur a-t-il déjà embarqué pour une aventure ouverte ? */
export const aEmbarque = (hall: EtatHall | undefined): boolean => AVENTURES.some((a) => a.ouverte && !!hall?.tampons[a.id]);

/**
 * Où arrive le joueur quand il lance le jeu. `aDejaJoue` : sa sauvegarde garde une place dans le monde ouvert.
 * - Il a déjà embarqué : il reprend là où il était (« monde »).
 * - Joueur d'avant le hall (il a déjà joué, son passeport est vide) : il n'est pas renvoyé au hall, il reprend là
 *   où il était.
 * - Nouvelle partie : le hall.
 */
export function arriveeAuLancement(hall: EtatHall | undefined, aDejaJoue: boolean): 'hall' | 'monde' {
  return aEmbarque(hall) || aDejaJoue ? 'monde' : 'hall';
}

/**
 * La sauvegarde d'un joueur d'avant le hall, mise à jour : il reçoit le tampon de l'aventure ouverte, daté du jour
 * où le jeu le lui donne. Rien à changer : le même état est rendu (pour ne pas sauvegarder pour rien).
 */
export function hallAJour(hall: EtatHall | undefined, aDejaJoue: boolean, jour: string): EtatHall | undefined {
  if (!aDejaJoue || aEmbarque(hall)) return hall;
  const a = aventureOuverte();
  return { ...(hall ?? hallVide()), vu: true, tampons: { ...(hall?.tampons ?? {}), [a.id]: jour } };
}

/** Le hall a accueilli le joueur (son passeport lui a été remis). */
export const hallVu = (hall: EtatHall | undefined): EtatHall => ({ ...(hall ?? hallVide()), vu: true });

/**
 * Embarquer pour une aventure. Guichet fermé ou inconnu : `refus` (une phrase), rien ne change. Guichet ouvert : le
 * tampon est posé au premier embarquement, avec sa date ; les fois suivantes il garde sa première date.
 * `pose` : le tampon vient d'être posé (l'écran le montre).
 */
export function embarquer(hall: EtatHall | undefined, id: string, jour: string): { hall: EtatHall; pose: boolean; refus?: string } {
  const h = hall ?? hallVide(), a = aventure(id);
  if (!a) return { hall: h, pose: false, refus: 'Ce guichet n’existe pas.' };
  if (!a.ouverte) return { hall: h, pose: false, refus: texteGuichetFerme(a) };
  if (h.tampons[a.id]) return { hall: { ...h, vu: true }, pose: false };
  return { hall: { ...h, vu: true, tampons: { ...h.tampons, [a.id]: jour } }, pose: true };
}

/** Les six cases du passeport, dans l'ordre des guichets : l'aventure et le jour de son tampon (null : case vide). */
export function casesPasseport(hall: EtatHall | undefined): { aventure: Aventure; jour: string | null }[] {
  return AVENTURES.map((a) => ({ aventure: a, jour: hall?.tampons[a.id] ?? null }));
}
/** Combien de tampons sur le passeport (parmi les aventures connues). */
export const nbTampons = (hall: EtatHall | undefined): number => casesPasseport(hall).filter((c) => c.jour).length;

const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
/** La date écrite sur un tampon : « 10 déc. » (le jour sans zéro, le mois en court). */
export function dateTampon(jour: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(jour);
  if (!m || !MOIS[Number(m[2]) - 1]) return '';
  return `${Number(m[3])} ${MOIS[Number(m[2]) - 1]}`;
}

// Au milieu d'une phrase : la majuscule du début tombe, sauf pour un sigle (MMA, JJB).
const enPhrase = (t: string) => (/^[A-ZÀ-Ý]{2,}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));
const remplir = (texte: string, a?: Aventure) => texte.replace('{ouverte}', aventureOuverte().nom).replace('{nom}', a?.nom ?? '').replace('{disciplines}', enPhrase(a?.disciplines ?? ''));
/** Ce que dit JARVIS devant un guichet fermé. */
export const texteGuichetFerme = (a: Aventure): string => remplir(H.textes.ferme, a);
/** L'état écrit sur un guichet : « Ouvert » ou « Bientôt ». */
export const etatGuichet = (a: Aventure): string => (a.ouverte ? 'Ouvert' : 'Bientôt');
/** La ligne du passeport sur la fiche d'un guichet : « 1 tampon sur 6 ». */
export function lignePasseport(hall: EtatHall | undefined): string {
  const n = nbTampons(hall);
  return `${n} tampon${n > 1 ? 's' : ''} sur ${AVENTURES.length}`;
}
/** Le conseil de Darius, en bas du hall. */
export const conseilHall = (hall: EtatHall | undefined): string => remplir(aEmbarque(hall) ? H.textes.conseilRetour : H.textes.conseilDepart);
/** Le mot d'accueil de JARVIS, à la première visite. */
export const bienvenueHall = (): string => remplir(H.textes.bienvenue);

/** La carte d'embarquement du guichet ouvert : tout ce que le jeu écrit dessus. */
export function carteEmbarquement(a: Aventure, coach: string): { vol: string; depart: string; nomDepart: string; arrivee: string; nomArrivee: string; coach: string; porte: string; siege: string; mode: string; talon: string } {
  const V = { ...H.vol, ...(H.arrivees[a.id]?.vol ?? {}) };
  return { vol: V.numero, depart: V.depart, nomDepart: V.nomDepart, arrivee: a.code, nomArrivee: V.nomArrivee, coach: coach || 'Coach', porte: V.porte, siege: V.siege, mode: V.mode, talon: `${a.code} · ${V.numero.replace(/\D/g, '')}` };
}

// ---------- Le compteur « joueurs qui ont testé » (Corentin, 10/12/2026) ----------
// Le vrai jeu compte les joueurs qui ont testé la bêta et glisse le chiffre dans l'adresse de la démo
// (…/beta/?testeurs=123). Ici, aucun serveur : on lit ce chiffre, on le garde sur l'appareil, on l'affiche.

/** Un chiffre acceptable : un entier écrit en chiffres, de 1 à `max`. Sinon null (jamais de zéro, jamais d'invention). */
export function chiffreCompteur(v: unknown): number | null {
  const t = typeof v === 'number' ? String(v) : typeof v === 'string' ? v.trim() : '';
  if (!/^\d{1,9}$/.test(t)) return null;
  const n = Number(t);
  return n >= 1 && n <= H.compteur.max ? n : null;
}
/**
 * Le chiffre à montrer : celui de l'adresse s'il est valable (il vient d'arriver du vrai jeu), sinon celui gardé
 * sur l'appareil à une visite précédente, sinon rien (le compteur n'est pas affiché).
 */
export const compteurHall = (dansAdresse: unknown, garde: unknown): number | null => chiffreCompteur(dansAdresse) ?? chiffreCompteur(garde);
/**
 * L'adresse (ce qui suit le « ? ») sans le chiffre du compteur : les autres réglages sont gardés. `chiffre` : ce
 * qui était écrit (null : rien).
 */
export function sansCompteur(recherche: string): { chiffre: string | null; recherche: string } {
  const p = new URLSearchParams(recherche);
  const chiffre = p.get(H.compteur.parametre);
  p.delete(H.compteur.parametre);
  const reste = p.toString();
  return { chiffre, recherche: reste ? `?${reste}` : '' };
}
/** Le chiffre pendant sa montée : de 0 à `cible`, vite puis en ralentissant. `avancement` : de 0 (début) à 1 (fin). */
export function compteurQuiGrimpe(cible: number, avancement: number): number {
  const t = Math.min(1, Math.max(0, avancement));
  return Math.round(cible * (1 - (1 - t) ** 3));
}

// ---------- Les annonces du hall ----------
// Le hall ne réécrit rien : il montre les annonces officielles de JARVIS (celles du chat général,
// src/page/annonces-chat.ts) et les mises à jour (src/page/nouveautes.ts).

interface AnnonceDatee { id: string; jour?: string; heure?: number }
/**
 * Les annonces « à la une » du hall : les premières annonces du Kit communication (`programmees`, dans leur ordre),
 * puis les dernières annonces datées déjà sorties (`datees` : leur jour est passé, ou c'est aujourd'hui et leur
 * heure est passée), la plus récente d'abord.
 */
export function annoncesDuHall<A extends AnnonceDatee>(programmees: readonly A[], datees: readonly A[], jour: string, heure: number): A[] {
  const sorties = datees.filter((a) => !!a.jour && (a.jour < jour || (a.jour === jour && heure >= (a.heure ?? 0))))
    .sort((p, q) => (p.jour! === q.jour! ? (q.heure ?? 0) - (p.heure ?? 0) : p.jour! < q.jour! ? 1 : -1));
  return [...programmees.slice(0, H.annonces.aLaUne), ...sorties.slice(0, H.annonces.datees)];
}
/** Les annonces pas encore lues, parmi celles que le hall montre. */
export const annoncesNonLues = (hall: EtatHall | undefined, ids: readonly string[]): string[] => ids.filter((id) => !hall?.annoncesLues.includes(id));
/** La pastille « non lu » du hall : les annonces pas encore lues, plus les mises à jour pas encore vues. */
export const nonLusHall = (hall: EtatHall | undefined, ids: readonly string[], majsNonVues: number): number => annoncesNonLues(hall, ids).length + Math.max(0, majsNonVues);
/** Le joueur a ouvert les annonces : celles-ci sont lues. Rien de nouveau : le même état est rendu. */
export function lireAnnonces(hall: EtatHall | undefined, ids: readonly string[]): EtatHall | undefined {
  const neuves = annoncesNonLues(hall, ids);
  if (!neuves.length) return hall;
  const h = hall ?? hallVide();
  return { ...h, annoncesLues: [...h.annoncesLues, ...neuves].slice(-H.annonces.luesMax) };
}

// ---------- La porte « Online » (Corentin, 14/12/2026 ; étape 5 des idées iPhone) ----------
// Au fond du Hall, ouverte pour tous, même une partie neuve : le joueur combat en ligne sans passer par l'histoire
// (dans l'histoire, les quêtes en ligne restent secondaires). Elle ouvre les écrans existants des modes en ligne ;
// leurs cadenas du menu de l'ancien jeu (tuiles) ne s'appliquent pas ici.
const O = H.online;
export type ModeOnline = (typeof O.modes)[number];
/** La porte est-elle ouverte ? Toujours, pour tous (choix de Corentin : « ouverte tout de suite »). */
export const porteOnlineOuverte = (): boolean => true;

/** Ce que l'écran sait du championnat (D1) : sa phase lue sur le serveur, ou null (pas lu, ou aucun championnat). */
export interface ChampionnatVu { lu: boolean; phase: 'avant' | 'inscriptions' | 'tour' | 'fini' | null; ouverture?: string | null }
export interface TuileOnline { mode: ModeOnline; actif: boolean; etat: string }

const DATE_D1 = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', weekday: 'long', day: 'numeric', month: 'long' });
/** L'état de la D1 par équipe, en une ligne, et si sa tuile s'ouvre (grisée sans championnat à jouer). */
export function etatD1(c: ChampionnatVu): { actif: boolean; etat: string } {
  const T = O.d1;
  if (!c.lu) return { actif: true, etat: T.chargement };
  if (c.phase === 'inscriptions') return { actif: true, etat: T.inscriptions };
  if (c.phase === 'tour') return { actif: true, etat: T.tour };
  if (c.phase === 'avant') {
    const d = c.ouverture ? new Date(c.ouverture) : null;
    return { actif: false, etat: d && !Number.isNaN(d.getTime()) ? T.avant.replace('{date}', DATE_D1.format(d)) : T.aucun };
  }
  if (c.phase === 'fini') return { actif: false, etat: T.fini };
  return { actif: false, etat: T.aucun };
}

/** Les quatre tuiles de la fenêtre Online, dans l'ordre : combat classé, entre amis, D1 par équipe, classement. */
export function tuilesOnline(c: ChampionnatVu): TuileOnline[] {
  return O.modes.map((mode) => (mode.id === 'd1' ? { mode, ...etatD1(c) } : { mode, actif: true, etat: 'Ouvert' }));
}

/**
 * Après un mode ouvert depuis la porte : cette adresse (croix d'une fenêtre, « Retour », fin d'un combat) ramène-t-elle
 * au Hall plutôt que sur l'île ? `depuisHall` : un mode a été ouvert depuis la porte et le joueur n'est pas revenu au Hall.
 */
export const retourAuHall = (depuisHall: boolean, adresse: string): boolean => depuisHall && (O.retours as readonly string[]).includes(adresse);
