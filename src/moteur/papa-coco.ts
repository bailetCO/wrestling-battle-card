// Le Papa de Coco (Corentin, 09/12/2026). Règles sans affichage ; chiffres et textes : REGLES.papaCoco.
// Toujours une caméra sur lui. Il apparaît après un grand accomplissement (une carrière terminée, une saison
// terminée) et attend sur l'île où le joueur se trouve à ce moment-là. Il raconte une anecdote (dans l'ordre), puis
// donne rendez-vous à la Maison de Coco : là, il offre un booster et un objet. Un cadeau par anecdote (`cadeaux` au
// plus) ; ensuite il revient raconter, sans rendez-vous ni cadeau. Il ne barre jamais le passage.
import { REGLES } from './config';
import type { Hasard } from './hasard';
import { OBJETS_CLASSIQUES, lireObjet } from './objets';

const P = REGLES.papaCoco;
/** `carrieres`, `saisons` : les accomplissements déjà fêtés ; `etat` : absent, il attend sur l'île `ou`, ou il
 * attend à la Maison de Coco (rendez-vous) ; `anecdotes` : racontées ; `cadeaux` : offerts ; `connu` : la réponse du
 * joueur à « Comment tu as connu Coco ? ». */
export interface EtatPapa { carrieres: number; saisons: number; etat: 'absent' | 'attend' | 'rendezvous'; ou: string; anecdotes: number; cadeaux: number; connu?: number }

export const papaVide = (): EtatPapa => ({ carrieres: 0, saisons: 0, etat: 'absent', ou: P.ileParDefaut, anecdotes: 0, cadeaux: 0 });
const entier = (x: unknown) => (typeof x === 'number' && x > 0 ? Math.floor(x) : 0);
const ILES = Object.keys(P.emplacements);

/** Lecture d'une sauvegarde. */
export function lirePapa(x: unknown): EtatPapa {
  if (!x || typeof x !== 'object') return papaVide();
  const o = x as Record<string, unknown>;
  return {
    carrieres: entier(o.carrieres), saisons: entier(o.saisons),
    etat: o.etat === 'attend' || o.etat === 'rendezvous' ? o.etat : 'absent',
    ou: typeof o.ou === 'string' && ILES.includes(o.ou) ? o.ou : P.ileParDefaut,
    anecdotes: entier(o.anecdotes), cadeaux: Math.min(P.cadeaux, entier(o.cadeaux)),
    ...(typeof o.connu === 'number' && P.connu.choix[o.connu] ? { connu: o.connu } : {}),
  };
}

/**
 * Un accomplissement de plus (carrière ou saison terminée) : il vient attendre sur l'île du joueur (`ile` ; une île
 * sans emplacement : l'île par défaut). S'il attend déjà, rien ne change : l'accomplissement sera fêté ensuite.
 * Un seul accomplissement est fêté à la fois.
 */
export function majPapa(e: EtatPapa | undefined, carrieres: number, saisons: number, ile: string): EtatPapa | undefined {
  const etat = e ?? papaVide();
  if (etat.etat !== 'absent') return e;
  if (carrieres > etat.carrieres) return { ...etat, carrieres: etat.carrieres + 1, etat: 'attend', ou: ILES.includes(ile) ? ile : P.ileParDefaut };
  if (saisons > etat.saisons) return { ...etat, saisons: etat.saisons + 1, etat: 'attend', ou: ILES.includes(ile) ? ile : P.ileParDefaut };
  return e;
}

/** Tous ses emplacements (un par île, et celui de la Maison de Coco). */
export const persosPapa = (): string[] => [...Object.values(P.emplacements), P.maison];
/** Où il se tient : sur une île, à la Maison de Coco, ou nulle part (null). */
export const papaPresent = (e: EtatPapa | undefined): string | null =>
  e?.etat === 'attend' ? (P.emplacements as Record<string, string>)[e.ou] ?? null : e?.etat === 'rendezvous' ? P.maison : null;
/** Ses emplacements à ne pas montrer : tous, sauf celui où il attend. */
export const papaACacher = (e: EtatPapa | undefined): string[] => persosPapa().filter((p) => p !== papaPresent(e));

/** L'anecdote qu'il s'apprête à raconter (elles tournent une fois toutes dites). */
export const anecdotePapa = (e: EtatPapa | undefined): string => P.anecdotes[(e?.anecdotes ?? 0) % P.anecdotes.length];
/** Pose-t-il sa question (« Comment tu as connu Coco ? ») avec cette anecdote ? Une seule fois. */
export const papaDemande = (e: EtatPapa | undefined): boolean => e?.connu === undefined && (e?.anecdotes ?? 0) % P.anecdotes.length === P.connu.apres;
/** Reste-t-il un cadeau à offrir après cette anecdote ? */
export const papaInvite = (e: EtatPapa | undefined): boolean => (e?.cadeaux ?? 0) < P.cadeaux;

/**
 * Le joueur l'a écouté (et a répondu à sa question : `reponse`) : s'il lui reste un cadeau, rendez-vous à la Maison
 * de Coco ; sinon il s'en va. null s'il n'attend pas sur une île.
 */
export function ecouterPapa(e: EtatPapa | undefined, reponse?: number): { etat: EtatPapa; suite: string } | null {
  if (e?.etat !== 'attend') return null;
  const invite = papaInvite(e);
  const connu = papaDemande(e) && reponse !== undefined && P.connu.choix[reponse] ? { connu: reponse } : {};
  const mot = 'connu' in connu ? `${P.connu.reponses[reponse!]} ` : '';
  return { etat: { ...e, ...connu, anecdotes: e.anecdotes + 1, etat: invite ? 'rendezvous' : 'absent' }, suite: mot + (invite ? P.textes.rendezvous : P.textes.aurevoir) };
}

/** À la Maison de Coco : son cadeau (un booster et un objet tiré au hasard). null s'il n'y a pas de rendez-vous. */
export function cadeauPapa(e: EtatPapa | undefined, hasard: Hasard): { etat: EtatPapa; booster: typeof P.booster; objet: string | null } | null {
  if (e?.etat !== 'rendezvous' || e.cadeaux >= P.cadeaux) return null;
  const choix = OBJETS_CLASSIQUES.filter((id) => lireObjet(id)?.niveau === P.objetNiveau);
  const objet = choix.length ? choix[Math.min(choix.length - 1, Math.floor(hasard() * choix.length))] : null;
  return { etat: { ...e, etat: 'absent', cadeaux: e.cadeaux + 1 }, booster: P.booster, objet };
}
