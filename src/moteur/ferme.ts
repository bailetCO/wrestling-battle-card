// Les endroits fermés du monde ouvert (Corentin, 10/12/2026) : POURQUOI c'est fermé, et QUOI faire pour l'ouvrir.
// Règles sans affichage ; tous les textes : REGLES.monde.fermes. C'est JARVIS, en hologramme, qui le dit au joueur
// (src/page/ecrans/holo-jarvis.ts) quand il bute sur l'endroit ou touche son bouton.
//
// Recensement des endroits fermés tant que le joueur n'a pas avancé :
// - `pont` : un pont gardé. Ses gardiens barrent toute la largeur tant qu'ils ne sont pas battus (src/moteur/ponts.ts).
// - `route` : la Route des Nations, barrée une seule fois par Cocoach (gagné ou perdu, il s'écarte).
// - `bunker` : le gros rocher au cocotier, fermé tant que le mode histoire n'est pas fini (src/moteur/corentin.ts).
//   Lui garde son mystère (Corentin, 10/12/2026) : JARVIS dit seulement que « ça sonne creux », pas comment l'ouvrir.
// - `ile` : une île qu'on voit sur la Carte ou au Calendrier du Port, pas encore reliée par la navette : son pont n'est pas ouvert.
// - `ileLutteurs` : l'Île des Lutteurs, où la navette ne va qu'une fois les quatre ponts ouverts.
// - `bateau` : l'Île d'événement, quand le bateau des événements n'est pas au port (aucun événement en cours).
// Les autres refus du monde ont déjà leur réponse, dite par un personnage : stand d'événement fermé (son panneau),
// Défi du jour avant les premiers combats, fantôme de l'Île des Lutteurs qui ne combat pas aujourd'hui.
import { REGLES } from './config';
import { bunkerOuvert } from './corentin';
import type { Batiment, Lieu } from './monde';
import { gardienSuivant, gardiensBattus, gardiensDuPont, pontLibre, type EtatPonts } from './ponts';
import type { Escale, EtatEscale } from './voyage';

export type CasFerme = 'pont' | 'route' | 'bunker' | 'ile' | 'ileLutteurs' | 'bateau';
export interface Ferme { cas: CasFerme; pourquoi: string; quoi: string; /** l'élément à côté duquel JARVIS apparaît (sinon : à côté du joueur) */ pres?: string }

const F = REGLES.monde.fermes;
const remplir = (texte: string, mots: Record<string, string | number>): string => texte.replace(/\{(\w+)\}/g, (_, m: string) => String(mots[m] ?? ''));
const faire = (cas: CasFerme, mots: Record<string, string | number>, pres?: string): Ferme => ({ cas, pourquoi: remplir(F.textes[cas].pourquoi, mots), quoi: remplir(F.textes[cas].quoi, mots), ...(pres ? { pres } : {}) });
/** Le nom court d'un gardien (« Almaz, le gardien » → « Almaz »). */
const court = (nom: string) => nom.split(',')[0].trim();
const pluriel = (n: number, un: string, plusieurs: string) => (n > 1 ? `${n} ${plusieurs}` : un);

/** La phrase entière que dit JARVIS. */
export const texteFerme = (f: Ferme): string => `${f.pourquoi} ${f.quoi}`;

/** Les gardiens qu'il reste à battre sur ce pont, dans l'ordre. */
const restants = (ponts: EtatPonts | undefined, pont: string) => gardiensDuPont(pont).slice(gardiensBattus(ponts, pont));

/**
 * Le joueur est sur un pont : est-il encore gardé ? `destination` : le nom du lieu au bout du pont.
 * Null quand le pont est libre.
 */
export function fermePont(pont: string, ponts: EtatPonts | undefined, destination: string): Ferme | null {
  const g = gardienSuivant(ponts, pont);
  if (!g) return null;
  const reste = restants(ponts, pont).length;
  if (g.laissePasser) return faire('route', { gardien: court(g.nom), ou: destination }, g.perso);
  return faire('pont', { gardien: court(g.nom), ou: destination, reste: pluriel(reste, 'c’est le dernier gardien', 'gardiens à battre, l’un après l’autre') }, g.perso);
}

/** Le joueur est devant cet élément du monde : est-il fermé ? (le rocher du bunker). Null sinon. */
export function fermeElement(b: Pick<Batiment, 'id'>, etapeHistoire: number): Ferme | null {
  if (b.id !== REGLES.corentin.bunker.rocher || bunkerOuvert(etapeHistoire)) return null;
  return faire('bunker', {}, b.id); // il garde son mystère : JARVIS ne dit pas comment l'ouvrir
}

/** Une île de la Carte ou de la navette que le joueur ne peut pas encore rejoindre. Null quand elle est ouverte. */
export function fermeEscale(escale: Escale, etat: EtatEscale, ponts: EtatPonts | undefined, lieux: Record<string, Lieu> = {}): Ferme | null {
  if (etat === 'ouverte') return null;
  if (etat === 'absent') return faire('bateau', { ou: escale.nom });
  if (etat === 'ponts') {
    const fermes = (escale.ponts ?? []).filter((p) => !pontLibre(ponts, p));
    return faire('ileLutteurs', { ou: escale.nom, reste: pluriel(fermes.length, 'il t’en reste un', 'ponts restent fermés'), ponts: fermes.map((p) => lieux[p]?.nom ?? p).join(', ') });
  }
  const pont = escale.pont ?? '', g = gardienSuivant(ponts, pont), reste = restants(ponts, pont).length;
  return faire('ile', { ou: escale.nom, pont: lieux[pont]?.nom ?? 'son pont', gardien: g ? court(g.nom) : 'son gardien', reste: pluriel(reste, 'un seul gardien', 'gardiens') });
}

/** Tous les cas recensés (pour les essais : chaque cas a ses deux phrases). */
export const CAS_FERMES: readonly CasFerme[] = ['pont', 'route', 'bunker', 'ile', 'ileLutteurs', 'bateau'];
