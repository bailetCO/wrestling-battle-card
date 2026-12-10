// Où mène un pont (Corentin, 10/12/2026) : « On voit les ponts mais pas où ils mènent ». Règles sans affichage.
// L'entrée d'un pont, sur une île, mène d'abord au pont lui-même (un lieu à part) ; sa vraie destination est le lieu
// où l'on arrive à l'AUTRE bout du pont. Le nom affiché le dit : « Pont → Île du Sable ». Texte : REGLES.monde.pontVers.
import { REGLES } from './config';
import type { Batiment, Lieu } from './monde';

/**
 * La destination d'une entrée de pont : le nom du lieu où l'on arrive une fois le pont traversé. Null si l'élément
 * n'est pas l'entrée d'un pont entre deux lieux (une porte, un bateau, la Route des Nations, qui garde son nom).
 */
export function destinationPont(b: Pick<Batiment, 'vers'>, lieux: Record<string, Lieu>): string | null {
  const pont = b.vers ? lieux[b.vers.lieu] : undefined;
  if (!b.vers || !pont || pont.decor !== 'pont') return null;
  // L'autre bout : le passage du pont qui n'est pas celui par lequel on y arrive.
  const autre = pont.objets.find((o) => o.id !== b.vers!.objet && (o.vers || (o.plat && !o.dialogue && !o.gardien)));
  // Un bout sans passage vers un autre lieu (la Route des Nations, qui porte déjà le nom de là où elle mène) : rien à ajouter.
  return autre?.vers ? lieux[autre.vers.lieu]?.nom ?? null : null;
}

/** Le joueur est SUR le pont `pont` : le nom du lieu qui est au bout (là où il va, à l'opposé du village). */
export function arriveePont(pont: Lieu, lieux: Record<string, Lieu>): string {
  const bout = pont.objets.find((o) => o.id !== 'pont-vers-village' && (o.vers || (o.plat && !o.dialogue && !o.gardien)));
  return (bout?.vers ? lieux[bout.vers.lieu]?.nom : bout?.nom) ?? pont.nom;
}

/** Le nom affiché au-dessus d'une entrée de pont (« Pont → Île du Sable »), ou null si ce n'en est pas une. */
export function etiquettePont(b: Pick<Batiment, 'vers'>, lieux: Record<string, Lieu>): string | null {
  const ou = destinationPont(b, lieux);
  return ou ? REGLES.monde.pontVers.etiquette.replace('{ou}', ou) : null;
}

/** Le mot du bouton devant une entrée de pont (« Traverser · Pont → Île du Sable »). */
export function verbePont(b: Pick<Batiment, 'vers'>, lieux: Record<string, Lieu>): string | null {
  const e = etiquettePont(b, lieux);
  return e ? REGLES.monde.pontVers.verbe.replace('{pont}', e) : null;
}
