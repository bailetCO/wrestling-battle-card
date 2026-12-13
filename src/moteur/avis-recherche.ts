// Les avis de recherche (Corentin, 10/12/2026 : idée 5 de la maquette « La collection dans le monde ouvert »).
// Règles sans affichage ; chiffres et textes : REGLES.avisRecherche.
// Chaque semaine (du lundi au dimanche), un lutteur rare est de passage sur une île ouverte au joueur. Son avis de
// recherche est affiché au Tableau des quêtes, en ombre noire. Trois habitants ont chacun un indice (son île, sa
// nation, son style) : ils le donnent la première fois qu'on leur parle dans la semaine. Le lutteur est sur son île
// toute la semaine ; quand le joueur le trouve, il lui parle puis accepte un combat par jour. Battu : des pièces, et
// sa carte s'il est Épique ; un Légendaire (une semaine sur `legendaireToutesLes`) donne des fragments de sa carte.
// Il faut au moins `pontsMin` ponts ouverts : sans île à explorer, pas de chasse.
import { LUTTEURS, REGLES, trouverLutteur } from './config';
import { creerHasard, type Hasard } from './hasard';
import type { Niveau } from './ia';
import { semaineDe } from './maman-coco';

const V = REGLES.avisRecherche;
const ILES: readonly string[] = V.iles;

/** `semaine` : le lundi ; `carte` : le lutteur recherché ; `ile` : où il est ; `informateurs` : les habitants qui ont un
 * indice, dans l'ordre des indices ; `indices` : les rangs des indices déjà reçus ; `trouve` : le joueur lui a parlé ;
 * `joue` : le jour du dernier combat ; `battu` : c'est fini pour la semaine. */
export interface EtatAvis { semaine: string; carte: string; ile: string; informateurs: string[]; indices: number[]; trouve: boolean; joue: string; battu: boolean }

const numero = (semaine: string) => Math.floor(Date.parse(`${semaine}T12:00:00Z`) / (7 * 86_400_000));
const hasardSemaine = (semaine: string, sel: number): Hasard => creerHasard(numero(semaine) * 31 + sel);
const melanger = <T>(l: readonly T[], h: Hasard): T[] => {
  const t = [...l];
  for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(h() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; }
  return t;
};

/** La place du lutteur recherché sur une île (un personnage des lieux du monde). */
export const idAvis = (ile: string): string => `${V.perso}${ile}`;
export const persosAvis = (): string[] => ILES.map(idAvis);
export const estAvis = (perso: string): boolean => persosAvis().includes(perso);

/** Le lutteur de la semaine : un Légendaire une semaine sur `legendaireToutesLes`, sinon un Épique (parmi les 120). */
export function carteAvis(semaine: string): string {
  const n = numero(semaine), legendaire = V.legendaireToutesLes > 0 && n % V.legendaireToutesLes === V.legendaireToutesLes - 1;
  const choix = LUTTEURS.filter((l) => l.rarete === (legendaire ? 'legendaire' : 'epique'));
  return choix[Math.floor(hasardSemaine(semaine, 1)() * choix.length)].id;
}
/** Son île de la semaine : une île ouverte au joueur, tirée au hasard de la semaine. */
export function ileAvis(semaine: string, ouvert: (ile: string) => boolean): string {
  const ouvertes = ILES.filter(ouvert);
  return ouvertes.length ? ouvertes[Math.floor(hasardSemaine(semaine, 2)() * ouvertes.length)] : ILES[0];
}
/** Les habitants qui ont un indice cette semaine : `indices` informateurs des îles ouvertes, tirés au hasard de la semaine. */
export function informateursAvis(semaine: string, ouvert: (ile: string) => boolean): string[] {
  return melanger(V.informateurs.filter((i) => ouvert(i.ile)), hasardSemaine(semaine, 3)).slice(0, V.indices).map((i): string => i.perso);
}

/** Lecture d'une sauvegarde : valeurs sûres, sinon rien (un nouvel avis sera tiré). */
export function lireAvis(x: unknown): EtatAvis | undefined {
  if (!x || typeof x !== 'object') return undefined;
  const o = x as Record<string, unknown>;
  if (typeof o.semaine !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(o.semaine) || typeof o.ile !== 'string' || !ILES.includes(o.ile)) return undefined;
  if (typeof o.carte !== 'string' || !LUTTEURS.some((l) => l.id === o.carte)) return undefined;
  const connus = new Set<string>(V.informateurs.map((i) => i.perso));
  const informateurs = Array.isArray(o.informateurs) ? [...new Set(o.informateurs.filter((p): p is string => typeof p === 'string' && connus.has(p)))].slice(0, V.indices) : [];
  const indices = Array.isArray(o.indices) ? [...new Set(o.indices.filter((i): i is number => Number.isInteger(i) && i >= 0 && i < informateurs.length))] : [];
  return { semaine: o.semaine, carte: o.carte, ile: o.ile, informateurs, indices, trouve: o.trouve === true, joue: typeof o.joue === 'string' ? o.joue : '', battu: o.battu === true };
}

/** L'avis de la semaine. Pas assez de ponts ouverts : aucun avis. Nouvelle semaine : un nouvel avis ; sinon rien ne change. */
export function majAvis(e: EtatAvis | undefined, jour: string, ouvert: (ile: string) => boolean, pontsOuverts: number): EtatAvis | undefined {
  if (pontsOuverts < V.pontsMin) return e && e.semaine === semaineDe(jour) ? e : undefined;
  const semaine = semaineDe(jour);
  if (e?.semaine === semaine) return e;
  return { semaine, carte: carteAvis(semaine), ile: ileAvis(semaine, ouvert), informateurs: informateursAvis(semaine, ouvert), indices: [], trouve: false, joue: '', battu: false };
}

/** Là où il attend (null : pas d'avis, ou déjà battu). */
export const avisPresent = (e: EtatAvis | undefined): string | null => (e && !e.battu ? idAvis(e.ile) : null);
/** Ce qu'il ne faut pas montrer : toutes ses places, sauf celle de la semaine. */
export const avisACacher = (e: EtatAvis | undefined): string[] => persosAvis().filter((p) => p !== avisPresent(e));
/** Son nom dans le monde : inconnu tant que le joueur ne lui a pas parlé. */
export const nomAvis = (e: EtatAvis): string => (e.trouve ? trouverLutteur(e.carte).nom : V.textes.inconnu);

const texteIndice = (e: EtatAvis, rang: number): string => {
  const l = trouverLutteur(e.carte);
  return (V.textes.indices[rang] ?? V.textes.indices[0]).replace('{ile}', V.nomsIles[e.ile] ?? e.ile).replace('{origine}', l.origine).replace('{style}', l.style);
};
/** Le joueur parle à un habitant : s'il a un indice pas encore donné cette semaine, il le donne (une seule fois). */
export function indiceAvis(e: EtatAvis | undefined, perso: string): { etat: EtatAvis; texte: string } | null {
  if (!e || e.battu) return null;
  const rang = e.informateurs.indexOf(perso);
  if (rang < 0 || e.indices.includes(rang)) return null;
  return { etat: { ...e, indices: [...e.indices, rang] }, texte: texteIndice(e, rang) };
}
/** Les indices de l'affiche, dans l'ordre : reçus (leur phrase et qui l'a dite) ou à trouver (à qui aller parler). */
export function indicesAvis(e: EtatAvis): { recu: boolean; texte: string; qui: string }[] {
  return e.informateurs.map((perso, rang) => {
    const qui = V.informateurs.find((i) => i.perso === perso)?.nom ?? perso, recu = e.indices.includes(rang);
    return { recu, qui, texte: recu ? texteIndice(e, rang) : V.textes.aTrouver.replace('{nom}', qui) };
  });
}
/** Les habitants qui ont encore un indice à donner (leur signe d'alerte dans le monde). */
export const informateursEnAttente = (e: EtatAvis | undefined): string[] => (!e || e.battu ? [] : e.informateurs.filter((_, rang) => !e.indices.includes(rang)));

/** Le joueur a trouvé le lutteur et lui parle : son nom apparaît sur l'avis. */
export const trouverAvis = (e: EtatAvis): EtatAvis => (e.trouve ? e : { ...e, trouve: true });
/** Peut-il le défier maintenant ? Sinon pourquoi : déjà battu, ou combat du jour déjà joué. */
export const refusAvisRecherche = (e: EtatAvis | undefined, jour: string): 'absent' | 'battu' | 'dejaJoue' | null => (!e ? 'absent' : e.battu ? 'battu' : e.joue === jour ? 'dejaJoue' : null);
/** Le combat : sa carte, la force de l'ordinateur, les pièces. */
export const defiAvis = (e: EtatAvis): { carte: string; niveau: Niveau; grade: number; pieces: number } => ({ carte: e.carte, niveau: V.niveau as Niveau, grade: V.grade, pieces: V.pieces });
/** La récompense annoncée : sa carte (Épique), ou des fragments (Légendaire). */
export function recompenseAvis(e: EtatAvis): { carte: string | null; fragments: { nation: string; n: number } | null } {
  const l = trouverLutteur(e.carte);
  return l.rarete === 'legendaire' ? { carte: null, fragments: { nation: l.nation, n: V.fragmentsLegendaire } } : { carte: l.id, fragments: null };
}
/** Fin du combat : le combat du jour est joué. Gagné : l'avis est classé, les pièces et la récompense. */
export function finAvis(e: EtatAvis | undefined, jour: string, gagne: boolean): { etat: EtatAvis | undefined; pieces: number; carte: string | null; fragments: { nation: string; n: number } | null } {
  if (!e || refusAvisRecherche(e, jour)) return { etat: e, pieces: 0, carte: null, fragments: null };
  if (!gagne) return { etat: { ...e, trouve: true, joue: jour }, pieces: 0, carte: null, fragments: null };
  return { etat: { ...e, trouve: true, joue: jour, battu: true }, pieces: V.pieces, ...recompenseAvis(e) };
}

/** Les jours qu'il lui reste dans l'archipel (0 : il repart ce soir, le dimanche). */
export function joursRestantsAvis(jour: string): number {
  const d = new Date(`${jour}T12:00:00Z`);
  return 6 - ((d.getUTCDay() + 6) % 7);
}
export function texteDelaiAvis(jour: string): string {
  const n = joursRestantsAvis(jour);
  return n === 0 ? V.textes.delaiZero : n === 1 ? V.textes.delaiUn : V.textes.delai.replace('{n}', String(n));
}
