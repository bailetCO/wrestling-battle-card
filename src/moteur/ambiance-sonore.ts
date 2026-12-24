// Le son du monde, sans affichage ni haut-parleur (lot son de l'audit premium du 13/12/2026) : quel bruit du monde pour
// quel lieu (12A), quelle musique pour quel écran (12B), les fondus d'une piste à l'autre, et le raccord des boucles. Les haut-parleurs (Web Audio) sont dans
// src/page/son.ts, le chef d'orchestre (qui regarde l'écran) dans src/page/orchestre.ts ; les chiffres dans REGLES.son.

import { REGLES } from './config';
import { sonDeLaTension } from './musique-combat';

/** Les bruits du monde : la plage le jour (vagues, mouettes), la nuit (vagues douces, grillons), une salle de lutte
 *  (rumeur, tapis), la ville (rumeur de New York). Fichiers : public/sons/fond-<nom>.mp3. */
export type FondSonore = 'plage' | 'nuit' | 'salle' | 'ville';

/** Une piste en boucle : son fichier (public/sons/<cle>.mp3), son volume (0 à 1), et le filtre qui l'étouffe (en Hz :
 *  le bruit du dehors entendu depuis une maison) ou null. */
export interface Piste { cle: string; volume: number; etouffe: number | null }

/** Ce qu'un lieu du monde dit de lui pour le son : son décor (une ville…) et la porte qui mène dehors (une salle). */
export interface LieuSonore { decor?: string; dehors?: { lieu: string } }

/** Le lieu en plein air autour d'un lieu : on ressort par les portes (une maison → son île ; une station → la ville). */
export function lieuDehors(id: string, lieux: Readonly<Record<string, LieuSonore>>): string {
  let ici = id;
  for (let i = 0; i < 8 && lieux[ici]?.dehors; i++) ici = lieux[ici]!.dehors!.lieu;
  return ici;
}

const arrondi = (v: number) => Math.round(v * 1000) / 1000;

/** Le bruit du monde d'un lieu (12A). Une salle de lutte : la rumeur de la salle. La ville : sa rumeur (plus calme la
 *  nuit). Une île, un pont : les vagues et les mouettes, ou la nuit. Les autres intérieurs (maisons, boutique, stations)
 *  laissent entendre le dehors, étouffé. `volume` : le volume du joueur (0 à 1). Rien si le son est coupé. */
export function fondDuLieu(id: string | null, lieux: Readonly<Record<string, LieuSonore>>, nuit: boolean, volume: number): Piste | null {
  const F = REGLES.son.fonds;
  if (volume <= 0) return null;
  const ici = id && lieux[id] ? id : F.lieuParDefaut;
  if (F.salles.includes(ici)) return { cle: 'fond-salle', volume: arrondi(volume * F.volume.salle), etouffe: null };
  const dehors = lieuDehors(ici, lieux);
  const ville = lieux[dehors]?.decor === 'ville';
  const fond: FondSonore = ville ? 'ville' : nuit ? 'nuit' : 'plage';
  const interieur = dehors !== ici;
  const v = volume * F.volume[fond] * (ville && nuit ? F.villeNuit : 1) * (interieur ? F.etouffe.volume : 1);
  return { cle: `fond-${fond}`, volume: arrondi(v), etouffe: interieur ? F.etouffe.filtreHz : null };
}

/** Les thèmes en boucle (12B) : le monde et le Hall (léger, ensoleillé, caribéen-sportif), le combat (énergique).
 *  Fichiers : public/sons/musique-<nom>.mp3 ; la fanfare de victoire (musique-victoire) se joue une fois. */
export type Musique = 'monde' | 'combat';
/** Ce que l'écran montre, pour la musique : un combat en cours (y compris l'arbitre), ou l'écran de fin de combat. */
export interface EcranSonore { combat: boolean; fin: boolean }

/** La musique d'un écran : le thème du combat pendant un combat ; rien sur l'écran de fin (la fanfare de victoire y joue
 *  seule) ; partout ailleurs (monde ouvert, Hall, menus), le thème du monde. */
export function musiqueVoulue(e: EcranSonore): Musique | null {
  if (e.combat) return 'combat';
  if (e.fin) return null;
  return 'monde';
}

/** La piste d'une musique au volume du joueur (`volume` : 0 à 1 ; 0 si le son ou la musique est coupé). `tension` : où en
 *  est un combat du Tapis Libre (0 à 1, src/moteur/musique-combat.ts) ; elle feutre et baisse la seule musique du combat.
 *  `null` (les autres combats, le monde, les menus) : le son d'origine. */
export function pisteMusique(m: Musique | null, volume: number, tension: number | null = null): Piste | null {
  if (!m || volume <= 0) return null;
  const s = m === 'combat' && tension !== null ? sonDeLaTension(tension) : null;
  return { cle: `musique-${m}`, volume: arrondi(volume * REGLES.son.musique.volume * (s?.volume ?? 1)), etouffe: s?.etouffe ?? null };
}

/** Un ordre pour le haut-parleur d'une piste en boucle : en lancer une (fondu d'entrée depuis le silence), régler celle
 *  qui joue (fondu vers un autre volume ou un autre filtre), ou l'arrêter (fondu de sortie, puis silence). */
export type Ordre =
  | { type: 'lancer'; cle: string; volume: number; etouffe: number | null; ms: number }
  | { type: 'regler'; volume: number; etouffe: number | null; ms: number }
  | { type: 'arreter'; ms: number };

/** Pour passer de la piste qui joue à la piste voulue : rien si c'est la même ; un réglage en fondu si seul le volume ou
 *  le filtre change ; sinon la piste qui joue s'éteint en fondu pendant que la nouvelle monte (les deux se croisent). */
export function transition(joue: Piste | null, voulue: Piste | null, fondu: { entreeMs: number; sortieMs: number } = REGLES.son.fondu): Ordre[] {
  if (joue && voulue && joue.cle === voulue.cle) {
    if (Math.abs(joue.volume - voulue.volume) < 0.005 && joue.etouffe === voulue.etouffe) return [];
    return [{ type: 'regler', volume: voulue.volume, etouffe: voulue.etouffe, ms: fondu.entreeMs }];
  }
  const ordres: Ordre[] = [];
  if (joue) ordres.push({ type: 'arreter', ms: fondu.sortieMs });
  if (voulue) ordres.push({ type: 'lancer', cle: voulue.cle, volume: voulue.volume, etouffe: voulue.etouffe, ms: fondu.entreeMs });
  return ordres;
}

/** Le volume au cours d'un fondu en ligne droite, de `de` à `vers` en `ms` millisecondes, `ecoule` ms après son début. */
export function niveauFondu(de: number, vers: number, ms: number, ecoule: number): number {
  if (ms <= 0 || ecoule >= ms) return vers;
  if (ecoule <= 0) return de;
  return de + (vers - de) * (ecoule / ms);
}

/** Les vrais bords d'un son décodé (indices du premier et du dernier échantillon + 1) : sans le silence numérique que
 *  certains décodeurs MP3 ajoutent au début et à la fin. */
export function bornesSon(x: ArrayLike<number>, seuil: number = REGLES.son.boucle.seuilSilence): { debut: number; fin: number } {
  let debut = 0, fin = x.length;
  while (debut < fin && Math.abs(x[debut]!) <= seuil) debut++;
  while (fin > debut && Math.abs(x[fin - 1]!) <= seuil) fin--;
  return debut < fin ? { debut, fin } : { debut: 0, fin: x.length };
}

/** Referme une boucle (12A, 12B). Les fichiers en boucle finissent par une copie de leur début (`n` échantillons, ajoutée
 *  par outils/sons/fabriquer.sh) : elle est fondue dans le début, puis retirée. Rejouée en boucle, la piste n'a ni trou
 *  ni clic au raccord, même si le décodeur a abîmé ou allongé les bords. Les silences des bords sont d'abord retirés. */
export function refermerBoucle(canaux: readonly Float32Array[], n: number, seuil: number = REGLES.son.boucle.seuilSilence): Float32Array[] {
  if (!canaux.length) return [];
  let debut = Infinity, fin = 0;
  for (const c of canaux) { const b = bornesSon(c, seuil); debut = Math.min(debut, b.debut); fin = Math.max(fin, b.fin); }
  const taille = fin - debut;
  if (n <= 0 || taille <= 3 * n) return canaux.map((c) => c.slice(debut, fin));
  return canaux.map((c) => {
    const sortie = c.slice(debut, fin - n);
    for (let i = 0; i < n; i++) {
      const w = (i + 0.5) / n; // le début monte pendant que la copie de la fin s'éteint
      sortie[i] = c[debut + i]! * w + c[fin - n + i]! * (1 - w);
    }
    return sortie;
  });
}
