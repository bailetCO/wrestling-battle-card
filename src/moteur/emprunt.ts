// Une prise bloquée qui n'a pas sa propre scène (Corentin, 24/12/2026 : « l'enchaînement des prises »). Le soulevé bloqué emprunte, dans les
// règles, la scène de la double jambe bloquée (REGLES.combat3d.tapisLibre.scenes) : même durée, mêmes places à la fin, rien n'y change. Mais
// la montrer ramenait l'attaquant plus d'un mètre en arrière d'un coup. Ici, ce qu'on montre à la place : il serre et tire, l'autre
// s'alourdit, il tire encore, puis il lâche et recule en garde jusqu'à sa place. Nombres seulement, tirés de l'état du combat (l'invité
// en ligne voit la même chose). Chiffres : REGLES.combat3d.tapisLibre.raccords.emprunt.
import { REGLES } from './config';
import { autre, bassinsClip, distanceEntree, elanClip, placesFin, placesScene, type EtatTapis, type Point, type Scene } from './tapis-libre';

const C = REGLES.combat3d.tapisLibre, K = C.raccords.emprunt;
type Empruntee = Pick<Scene, 'action' | 'version' | 'meneur' | 'milieu' | 'cap' | 'de' | 'jusqua' | 'age' | 'duree' | 'lent'>;
/** L'attaque qui se joue vraiment, si la scène est empruntée à une autre prise (elle est alors prise à son début) ; sinon `null`. */
export function empruntDe(s: Pick<Scene, 'action' | 'version' | 'de'>): string | null {
  if (s.de > 0) return null;
  for (const id in K) if ((C.scenes[id] as Record<string, string | undefined> | undefined)?.[s.version] === s.action) return id;
  return null;
}
/** Il serre et tire encore : la prise à montrer, posée sur le défenseur, et sa seconde. `null` : il a lâché, ou la scène n'est pas empruntée. */
export function tirageEmprunt(s: Empruntee): (Pick<Scene, 'action' | 'version' | 'meneur' | 'milieu' | 'cap' | 'de'> & { t: number }) | null {
  const id = empruntDe(s); return id && s.age < K[id].lacheS ? tirage(s, id, s.age) : null;
}
function tirage(s: Empruntee, id: string, age: number): NonNullable<ReturnType<typeof tirageEmprunt>> {
  const k = K[id], de = elanClip(id), [ba, bd] = bassinsClip(id, 'reussie', de), [a, d] = depart(s), cap = Math.atan2(d.x - a.x, d.z - a.z) - Math.atan2(bd.x - ba.x, bd.z - ba.z);
  const demi = tourne({ x: (bd.x - ba.x) / 2, z: (bd.z - ba.z) / 2 }, cap);
  const serre = 1 - (1 - Math.min(1, age / k.serreS)) ** 2, tire = Math.sin(Math.PI * k.essais * Math.max(0, (age - k.serreS) / (k.lacheS - k.serreS))) ** 2;
  return { action: id, version: 'reussie', meneur: s.meneur, milieu: { x: d.x - demi.x, z: d.z - demi.z }, cap, de, t: de + (k.tient - de) * serre + k.monte * tire };
}
const tourne = (p: Point, cap: number): Point => ({ x: p.x * Math.cos(cap) + p.z * Math.sin(cap), z: -p.x * Math.sin(cap) + p.z * Math.cos(cap) });
/** Les deux bassins pendant qu'il tire (l'attaquant, puis le défenseur), là où on les voit. Deux instants seulement sont lus, tous deux
 *  dans la table cuite (bassins-cuits.ts) : le début de la prise et la saisie ; entre les deux, ils glissent de l'un à l'autre. */
function bassinsTirage(s: Empruntee, id: string, age: number): [Point, Point] {
  const T = tirage(s, id, age), k = K[id], A = bassinsClip(id, 'reussie', T.de), B = bassinsClip(id, 'reussie', k.tient), w = Math.min(1, (T.t - T.de) / (k.tient - T.de));
  const m = { x: (A[0].x + A[1].x) / 2, z: (A[0].z + A[1].z) / 2 };
  return A.map((a, i) => { const p = tourne({ x: a.x + (B[i].x - a.x) * w - m.x, z: a.z + (B[i].z - a.z) * w - m.z }, T.cap); return { x: T.milieu.x + p.x, z: T.milieu.z + p.z }; }) as [Point, Point];
}
/** Les deux bassins quand la scène commence (l'attaquant du clip, puis le défenseur) : au contact, l'autre à sa place. */
function depart(s: Empruntee): [Point, Point] {
  const p = placesScene(s as Scene, 0), a = p[s.meneur], d = p[autre(s.meneur)], l = Math.hypot(a.x - d.x, a.z - d.z) || 1, m = Math.max(C.distance.minM, distanceEntree(empruntDe(s)!));
  return [{ x: d.x + ((a.x - d.x) / l) * m, z: d.z + ((a.z - d.z) / l) * m }, d];
}
/** Où ils sont vraiment pendant une scène empruntée (lutteur 0, puis 1) : au contact, puis chacun rejoint sa place. `vite` : leur vitesse (m/s). */
export function placesEmprunt(s: Empruntee): { places: [Point, Point]; vite: [number, number] } {
  const id = empruntDe(s)!, k = K[id], [a, d] = bassinsTirage(s, id, Math.min(s.age, k.lacheS)), fin = placesFin(s as Scene), T = Math.max(0.1, s.duree - k.lacheS), x = Math.min(1, Math.max(0, (s.age - k.lacheS) / T)), v = k.elan, w = v * x * (2 - x) + (1 - v) * x * x * (3 - 2 * x), dw = v * 2 * (1 - x) + (1 - v) * 6 * x * (1 - x);
  const un = (p: Point, q: Point): [Point, number] => [{ x: p.x + (q.x - p.x) * w, z: p.z + (q.z - p.z) * w }, s.age < k.lacheS ? 0 : (Math.hypot(q.x - p.x, q.z - p.z) * dw) / T];
  const A = un(a, fin[s.meneur]), D = un(d, fin[autre(s.meneur)]), l = s.meneur === 0 ? [A, D] : [D, A];
  return { places: [l[0][0], l[1][0]], vite: [l[0][1], l[1][1]] };
}
/** Il a lâché : le combat tel qu'on le montre, debout, chacun reculant en garde vers sa place (les règles, elles, finissent la scène). */
export function lacherEmprunt(e: EtatTapis): EtatTapis {
  const s = e.scene; if (e.phase !== 'scene' || !s || !empruntDe(s) || s.age < K[empruntDe(s)!].lacheS) return e;
  const { places, vite } = placesEmprunt(s);
  return { ...e, phase: 'debout', scene: null, l: e.l.map((l, j) => ({ ...l, geste: null, pos: places[j], allure: vite[j], vers: -vite[j] })) as EtatTapis['l'] };
}
