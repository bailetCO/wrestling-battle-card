// Deux clins d'œil de l'Île principale (Corentin, 09/12/2026). Aucune image ici : seulement les règles.
// - La maison de Grand Fond : Corentin, le créateur du jeu (sous les traits de Cocoach), y raconte une anecdote de
//   sa carrière, une différente à chaque fois qu'on lui en demande une autre, puis il recommence au début.
// - Le bunker caché : derrière le Morne de l'est, à moitié sous un rocher surmonté d'un cocotier. Tant que le mode
//   histoire n'est pas fini, on voit le bunker FERMÉ (on se place devant, la porte reste close). Histoire finie,
//   le rocher roule, le cocotier tombe et le bunker est OUVERT : on y entre. À l'intérieur,
//   Coco félicite le joueur et lui remet ses récompenses, une seule fois.
// Textes et chiffres : REGLES.corentin.
import { REGLES } from './config';

// `anecdotes` : combien il en a déjà raconté ; `bunker` : les récompenses du bunker sont reçues.
export interface EtatCorentin { anecdotes: number; bunker: boolean }

export function lireCorentin(brut: unknown): EtatCorentin {
  const b = (brut ?? {}) as Partial<EtatCorentin>;
  return { anecdotes: Number.isInteger(b.anecdotes) && b.anecdotes! > 0 ? b.anecdotes! : 0, bunker: b.bunker === true };
}

// L'anecdote à raconter maintenant, et son rang (1 = la première).
export function anecdote(e: EtatCorentin | undefined): { texte: string; rang: number; total: number } {
  const A = REGLES.corentin.anecdotes, i = (e?.anecdotes ?? 0) % A.length;
  return { texte: A[i], rang: i + 1, total: A.length };
}

// Le joueur en demande une autre.
export function anecdoteSuivante(e: EtatCorentin | undefined): EtatCorentin {
  const a = lireCorentin(e);
  return { ...a, anecdotes: a.anecdotes + 1 };
}

// Le bunker s'ouvre quand toutes les quêtes du mode histoire sont réussies.
export function bunkerOuvert(etapeHistoire: number): boolean {
  return etapeHistoire >= REGLES.histoire.nbEtapes;
}

// Ce qu'il faut cacher sur l'île : le bunker ouvert tant que l'histoire n'est pas finie, le bunker fermé ensuite.
export function bunkerACacher(etapeHistoire: number): string[] {
  return [bunkerOuvert(etapeHistoire) ? REGLES.corentin.bunker.rocher : REGLES.corentin.bunker.entree];
}

// Les récompenses attendent-elles le joueur ? (histoire finie, et pas encore reçues)
export function recompenseBunkerDue(e: EtatCorentin | undefined, etapeHistoire: number): boolean {
  return bunkerOuvert(etapeHistoire) && !e?.bunker;
}

// Le joueur les reçoit : null si elles ne sont pas dues (jamais deux fois).
export function recevoirBunker(e: EtatCorentin | undefined, etapeHistoire: number): EtatCorentin | null {
  if (!recompenseBunkerDue(e, etapeHistoire)) return null;
  return { ...lireCorentin(e), bunker: true };
}

// Le mot de fin d'histoire : le messager de la place glisse l'indice tant que les récompenses attendent.
export function indiceBunker(e: EtatCorentin | undefined, etapeHistoire: number, perso: string): string | null {
  return perso === REGLES.corentin.bunker.messager && recompenseBunkerDue(e, etapeHistoire) ? REGLES.corentin.bunker.texteMessager : null;
}
