// La Carte en grand du monde ouvert (Corentin, 09/12/2026). On touche la mini-carte : l'île entière s'ouvre, avec la
// liste « À faire » (la plus urgente en premier, un bouton « Y aller » guide le joueur) ; un bouton recule jusqu'à
// l'archipel : toutes les îles et leurs liaisons. Trois habillages au choix. Ici : les règles, sans affichage.
import { REGLES } from './config';
import { choixDe, type AFaireMonde, type Batiment, type Lieu, type Position } from './monde';
import type { EtatEscale, Escale } from './voyage';

const C = REGLES.monde.carteGrande;
export type StyleCarte = 'maquette' | 'parchemin' | 'hologramme';
export const lireStyleCarte = (x: unknown): StyleCarte => ((C.styles as readonly unknown[]).includes(x) ? (x as StyleCarte) : (C.defaut as StyleCarte));
/** Le petit bouton de la Carte : il passe au style suivant, en boucle. */
export const styleCarteSuivant = (x: unknown): StyleCarte => { const S = C.styles as readonly StyleCarte[]; return S[(S.indexOf(lireStyleCarte(x)) + 1) % S.length]; };

/** L'île montrée par la Carte et la place du joueur dessus. Dans une maison : l'île où elle se trouve, le joueur à sa
 * porte. Sur un pont : l'île principale, le joueur au départ du pont. */
export function lieuDeCarte(lieux: Record<string, Lieu>, ou: { lieu: string; x: number; z: number }): { lieu: string; joueur: Position | null } {
  const l = lieux[ou.lieu];
  if (!l) return { lieu: 'ile', joueur: null };
  if (!l.limite) return { lieu: l.id, joueur: { x: ou.x, z: ou.z } };
  const dehors = l.dehors ?? (lieux.ile?.objets.some((o) => o.id === l.id) ? { lieu: 'ile', objet: l.id } : null);
  const porte = dehors ? lieux[dehors.lieu]?.objets.find((o) => o.id === dehors.objet) : null;
  if (!dehors || !porte) return { lieu: 'ile', joueur: null };
  // La maison est elle-même dans une maison (le Bunker…) : on remonte jusqu'à l'île.
  return lieux[dehors.lieu]?.limite ? lieuDeCarte(lieux, { lieu: dehors.lieu, x: porte.x, z: porte.z }) : { lieu: dehors.lieu, joueur: { x: porte.porte.x, z: porte.porte.z } };
}

/** Une ligne de la liste « À faire » : où, pourquoi, et son rang d'urgence (0 : le plus urgent). */
export interface AFaireCarte { id: string; nom: string; raison: string; rang: number }
// L'ordre d'urgence : le même que l'objectif du haut de l'écran (cadeau, récompenses), puis ce qui ne dure qu'un jour.
function raisonDe(b: Batiment, e: AFaireMonde, dedans: (id: string) => Batiment[]): { raison: string; rang: number } | null {
  const a = choixDe(b);
  if (e.cadeau && a.some((c) => c.action === 'cadeau')) return { raison: 'Cadeau du jour', rang: 0 };
  if (e.aOuvrir > 0 && a.some((c) => c.action === 'recompenses' || c.ecran === '#recompenses')) return { raison: `${e.aOuvrir} récompense${e.aOuvrir > 1 ? 's' : ''} à ouvrir`, rang: 1 };
  if (e.defi === 'neuf' && a.some((c) => c.action === 'defi')) return { raison: 'Un adversaire à défier aujourd’hui', rang: 2 };
  if (e.persos?.includes(b.id)) return { raison: 'Il t’attend', rang: 3 };
  if (e.arbitre && b.id === REGLES.arbitre.perso) return { raison: 'Question du jour', rang: 4 };
  if ((e.malik ?? 0) > 0 && a.some((c) => c.action === 'malik')) return { raison: 'Entraînement du jour', rang: 5 };
  if (b.interieur) { // une maison : ce qu'il y a de plus urgent à l'intérieur
    const r = dedans(b.interieur).map((x) => raisonDe(x, e, () => [])).filter((x): x is { raison: string; rang: number } => !!x).sort((p, q) => p.rang - q.rang)[0];
    if (r) return { raison: `${r.raison} (à l’intérieur)`, rang: r.rang + 0.5 };
  }
  return null;
}
export function aFaireCarte(e: AFaireMonde, lieux: Record<string, Lieu>, ici: string, caches: ReadonlySet<string> = new Set()): AFaireCarte[] {
  const dedans = (id: string) => lieux[id]?.objets ?? [];
  return (lieux[ici]?.objets ?? []).filter((b) => !caches.has(b.id) && !b.trouvaille)
    .map((b) => ({ b, r: raisonDe(b, e, dedans) })).filter((x): x is { b: Batiment; r: { raison: string; rang: number } } => !!x.r)
    .sort((p, q) => p.r.rang - q.r.rang)
    .map(({ b, r }) => ({ id: b.id, nom: b.nom, raison: r.raison, rang: r.rang }));
}

/** Une île de la vue d'ensemble : où elle est, sa liaison, et si le joueur peut y aller. */
export interface IleArchipel { lieu: string; nom: string; x: number; y: number; taille: number; lien: 'pont' | 'bateau' | 'navette' | null; etat: 'ici' | 'ouverte' | 'fermee'; pourquoi: string }
export function ilesArchipel(etats: readonly { escale: Escale; etat: EtatEscale }[], ici: string): IleArchipel[] {
  return C.archipel.flatMap((a) => {
    const x = etats.find((q) => q.escale.lieu === a.lieu);
    if (!x) return [];
    const etat = a.lieu === ici ? 'ici' as const : x.etat === 'ouverte' ? 'ouverte' as const : 'fermee' as const;
    const pourquoi = etat === 'ici' ? 'Tu es ici.' : etat === 'ouverte' ? 'Touche l’île pour y aller.'
      : x.etat === 'pont' ? 'Ouvre d’abord son pont.' : x.etat === 'ponts' ? 'Quand tous les ponts seront ouverts.' : 'Le bateau des événements n’est pas au port.';
    return [{ lieu: a.lieu, nom: x.escale.nom, x: a.x, y: a.y, taille: a.taille, lien: a.lien, etat, pourquoi }];
  });
}

/** Le cadre d'un tracé (une côte) : pour le dessiner à la bonne échelle. */
export function cadreDe(pts: readonly (readonly [number, number])[]): { x: number; z: number; l: number; p: number } {
  const xs = pts.map((q) => q[0]), zs = pts.map((q) => q[1]), x = Math.min(...xs), z = Math.min(...zs);
  return { x, z, l: Math.max(...xs) - x, p: Math.max(...zs) - z };
}
