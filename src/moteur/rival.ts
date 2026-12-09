// Le Rival du monde ouvert (Corentin, 09/12/2026). Règles sans affichage.
// Un seul personnage, qui n'est attaché à aucune île : il apparaît devant la dernière nouveauté du joueur (une île
// qui vient de s'ouvrir, un événement qui démarre) et le défie. Il ne barre pas le passage. Si le joueur perd, il
// reste là ; s'il est battu, il s'en va (pièces et objet gagnés). À la nouveauté suivante, battu ou non, il se
// déplace devant elle. Plus le joueur l'a battu, plus il est fort (`paliers`).
// Tous les chiffres viennent de REGLES.rivalMonde (config.ts).
import { REGLES } from './config';
import type { Hasard } from './hasard';
import type { Niveau } from './ia';
import { OBJETS_CLASSIQUES, lireObjet } from './objets';
import { pontLibre, type EtatPonts } from './ponts';

const R = REGLES.rivalMonde;

/** `vues` : les nouveautés déjà connues ; `ou` : celle devant laquelle il est ; `battu` : il a été battu là (il est parti). */
export interface EtatRival { vues: string[]; ou: string | null; battu: boolean; victoires: number }
export interface DefiRival { carte: string; niveau: Niveau; grade: number; pieces: number; objetNiveau: number }

export const rivalVide = (): EtatRival => ({ vues: [], ou: null, battu: false, victoires: 0 });

/** Lecture d'une sauvegarde : valeurs bornées, rien d'inventé. */
export function lireRival(x: unknown): EtatRival {
  const e = rivalVide();
  if (!x || typeof x !== 'object') return e;
  const o = x as Record<string, unknown>;
  if (Array.isArray(o.vues)) e.vues = [...new Set(o.vues.filter((v): v is string => typeof v === 'string' && v.length <= 60))].slice(0, 200);
  if (typeof o.ou === 'string' && e.vues.includes(o.ou)) e.ou = o.ou;
  e.battu = o.battu === true && e.ou !== null;
  if (typeof o.victoires === 'number' && Number.isFinite(o.victoires)) e.victoires = Math.max(0, Math.min(9999, Math.floor(o.victoires)));
  return e;
}

/** Les nouveautés du joueur, dans l'ordre : les îles dont le pont est ouvert, puis les événements en cours. */
export function nouveautes(ponts: EtatPonts | undefined, evenements: readonly string[]): string[] {
  return [...R.iles.filter((i) => pontLibre(ponts, i.pont)).map((i) => i.id), ...evenements.map((e) => `${R.evenement.id}-${e}`)];
}

/** Du nouveau ? Il se déplace devant la dernière nouveauté (battu ou non, il revient défier). Sinon rien ne change. */
export function majRival(e: EtatRival | undefined, actuelles: readonly string[]): EtatRival {
  const etat = e ?? rivalVide(), neuves = actuelles.filter((n) => !etat.vues.includes(n));
  if (!neuves.length) return etat;
  return { ...etat, vues: [...etat.vues, ...neuves], ou: neuves[neuves.length - 1], battu: false };
}

/** Le personnage (dans les lieux du monde) qui le représente devant cette nouveauté. */
export function persoDeNouveaute(id: string | null): string | null {
  if (!id) return null;
  return R.iles.find((i) => i.id === id)?.perso ?? (id.startsWith(`${R.evenement.id}-`) ? R.evenement.perso : null);
}

/** Tous ses emplacements possibles dans le monde. */
export const persosRival = (): string[] => [...R.iles.map((i) => i.perso), R.evenement.perso];
export const estRival = (perso: string): boolean => persosRival().includes(perso);

/** Là où il attend le joueur ; rien s'il est battu ou s'il n'y a pas encore eu de nouveauté. */
export const rivalPresent = (e: EtatRival | undefined): string | null => (e && !e.battu ? persoDeNouveaute(e.ou) : null);

/** Ses emplacements à ne pas montrer : tous, sauf celui où il attend. */
export const rivalACacher = (e: EtatRival | undefined): string[] => persosRival().filter((p) => p !== rivalPresent(e));

/** Ce qu'il dit pour défier, selon la nouveauté. */
export function texteRival(e: EtatRival | undefined): string {
  const ile = R.iles.find((i) => i.id === e?.ou);
  return ile ? ile.texte : R.evenement.texte;
}

/** Son niveau du moment : de plus en plus fort à chaque fois qu'il est battu. */
export function defiRival(e: EtatRival | undefined): DefiRival {
  const p = R.paliers[Math.min(e?.victoires ?? 0, R.paliers.length - 1)];
  return { carte: p.carte, niveau: p.niveau as Niveau, grade: p.grade, pieces: R.pieces, objetNiveau: R.objetNiveau };
}

/** Fin d'un combat contre lui. Gagné : il s'en va, pièces et objet (classique, de son niveau, au hasard). Perdu : il reste. */
export function finRival(e: EtatRival | undefined, gagne: boolean, hasard: Hasard): { etat: EtatRival; pieces: number; objet: string | null } {
  const etat = e ?? rivalVide();
  if (!gagne || !rivalPresent(etat)) return { etat, pieces: 0, objet: null };
  const choix = OBJETS_CLASSIQUES.filter((id) => lireObjet(id)?.niveau === R.objetNiveau);
  const objet = choix.length ? choix[Math.min(choix.length - 1, Math.floor(hasard() * choix.length))] : null;
  return { etat: { ...etat, battu: true, victoires: etat.victoires + 1 }, pieces: R.pieces, objet };
}
