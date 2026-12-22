// Le joystick du Tapis Libre, sans affichage (ticket WBC-01, 21/12/2026 : « le joystick reste enclenché »).
// Avant : le joystick gardait le doigt qui l'avait touché tant qu'il n'était pas relâché « normalement ». Quand l'iPhone
// perdait ce doigt autrement (notification, doigt glissé hors de l'écran, appli mise de côté), la direction restait
// bloquée, le nouveau doigt était refusé et le lutteur sortait du tapis tout seul.
// Maintenant :
// - un doigt qui se pose prend toujours le joystick (l'ancien, qu'on ne voit plus, ne peut pas être encore dessus) ;
// - les événements d'un ancien doigt sont ignorés (un relâchement en retard n'annule pas le nouvel appui) ;
// - le joystick retient tous les doigts posés sur sa zone : si celui qui commande se lève alors qu'un autre est encore
//   posé (paume, second doigt qui effleure la zone), la main revient à ce dernier, au neutre, et il recommande dès qu'il
//   bouge (relecture du 21/12/2026). Un doigt fantôme ne bouge jamais : il ne peut pas rebloquer une direction ;
// - `neutre` remet tout à zéro, quel que soit le doigt : perte du doigt, appli cachée, pause, fin du combat.

export interface Manche {
  /** Le doigt qui commande le joystick (son identifiant), ou -1 : personne. */
  doigt: number;
  /** Les doigts posés sur la zone du joystick, du plus ancien au plus récent (celui qui commande compris). */
  poses: number[];
  /** La direction, de -1 à 1 sur chaque axe (y vers le haut). */
  x: number;
  y: number;
  /** Le centre du joystick, dans le repère de la page. */
  ox: number;
  oy: number;
}

export interface Point { x: number; y: number }

export const mancheNeuf = (): Manche => ({ doigt: -1, poses: [], x: 0, y: 0, ox: 0, oy: 0 });

/** Le décalage du pouce dessiné (en pixels, limité au rayon) et la direction qui en découle. */
function viser(m: Manche, p: Point, rayon: number): Point {
  let dx = p.x - m.ox, dy = p.y - m.oy;
  const d = Math.hypot(dx, dy);
  if (d > rayon) { dx *= rayon / d; dy *= rayon / d; }
  m.x = dx / rayon; m.y = -dy / rayon;
  return { x: dx, y: dy };
}

/** Un doigt se pose sur le joystick : il le prend, même si un ancien doigt n'a jamais été relâché. Rend le décalage du pouce. */
export function poser(m: Manche, doigt: number, centre: Point, p: Point, rayon: number): Point {
  m.poses = [...m.poses.filter((d) => d !== doigt), doigt];
  m.doigt = doigt; m.ox = centre.x; m.oy = centre.y; m.x = m.y = 0;
  return viser(m, p, rayon);
}

/** Le doigt bouge. Rend le décalage du pouce, ou null si ce n'est pas le doigt qui commande le joystick. */
export function deplacer(m: Manche, doigt: number, p: Point, rayon: number): Point | null {
  if (doigt !== m.doigt || m.doigt === -1) return null;
  return viser(m, p, rayon);
}

/** Le doigt se lève (ou il est perdu). Rend vrai si le joystick revient au neutre, faux si ce n'était pas le doigt qui commande.
 *  S'il reste un doigt posé sur la zone, il reprend la main (au neutre, jusqu'à son prochain mouvement). */
export function lacher(m: Manche, doigt: number): boolean {
  m.poses = m.poses.filter((d) => d !== doigt);
  if (doigt !== m.doigt || m.doigt === -1) return false;
  m.doigt = m.poses.at(-1) ?? -1; m.x = 0; m.y = 0;
  return true;
}

/** Retour au neutre, quel que soit le doigt : appli cachée, pause, fin du combat. Tous les doigts sont oubliés. */
export function neutre(m: Manche): void {
  m.doigt = -1; m.poses = []; m.x = 0; m.y = 0;
}
