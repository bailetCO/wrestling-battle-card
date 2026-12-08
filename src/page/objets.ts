// Objets de lutteur dans la collection (05/12/2026) : inventaire, poser, retirer, gagner. Sans affichage ;
// règles et effets dans src/moteur/objets.ts, chiffres dans REGLES.objets.

import { fusionnerObjet, refusFusionObjet, EMPLACEMENT_DE, MARQUES_OBJET, PALIERS_SERIE, REGLES, bonusSerie, demandeCase, lireObjet, type Emplacement, type Famille, type MarqueObjet, type ObjetsCarte, type SorteObjet } from '../moteur';
import type { Collection } from './collection';

const O = REGLES.objets;

export const nbObjets = (c: Collection, id: string) => c.objets[id] ?? 0;

// Objets gagnés (récompense d'un défi, d'une quête, d'un achat au Marché), rangés dans l'inventaire.
export function gagnerObjet(c: Collection, id: string, n = 1): boolean {
  if (!lireObjet(id) || n <= 0) return false;
  c.objets[id] = Math.min(O.maxInventaire, nbObjets(c, id) + n);
  return true;
}

// Fusion d'objets à la Forge (src/moteur/fusion-objets.ts) : null si c'est fait, sinon la raison. Les objets posés
// sur une carte ne sont pas dans le sac : ils ne comptent pas.
export function fusionnerObjetDuSac(c: Collection, id: string): string | null {
  const refus = refusFusionObjet(c.objets, c.dollars, id);
  if (refus) return refus;
  const r = fusionnerObjet(c.objets, c.dollars, id)!;
  c.objets = r.sac;
  c.dollars = r.pieces;
  c.objetsNouveaux = [...c.objetsNouveaux, r.vers].slice(-50);
  return null;
}

// Retire l'objet d'un emplacement d'une carte et le remet dans l'inventaire. null si c'est fait.
export function retirerObjet(c: Collection, carte: string, e: Emplacement): string | null {
  const ob = c.objetsCartes[carte];
  const id = ob?.[e];
  if (!ob || !id) return 'Aucun objet à cet emplacement.';
  gagnerObjet(c, id);
  delete ob[e];
  if (e === 'maillot') delete ob.case;
  if (!ob.maillot && !ob.tete && !ob.outil && !ob.pieds) delete c.objetsCartes[carte];
  return null;
}

// Pose un objet de l'inventaire sur une carte possédée. L'objet déjà à cet emplacement revient dans
// l'inventaire. `kase` : case du deck (0 à 3), obligatoire pour un maillot I ou II. null si c'est fait.
export function poserObjet(c: Collection, carte: string, id: string, kase?: number): string | null {
  const o = lireObjet(id);
  if (!o) return 'Objet inconnu.';
  if (!((c.exemplaires[carte] ?? 0) > 0)) return 'Tu ne possèdes pas cette carte.';
  if (nbObjets(c, id) <= 0) return "Tu n'as pas cet objet.";
  const besoinCase = demandeCase(o);
  if (besoinCase && !(Number.isInteger(kase) && kase! >= 0 && kase! <= 3)) return 'Choisis la case d’action à améliorer.';
  const e = EMPLACEMENT_DE[o.sorte];
  if (c.objetsCartes[carte]?.[e]) retirerObjet(c, carte, e);
  c.objets[id] = nbObjets(c, id) - 1;
  if (c.objets[id] <= 0) delete c.objets[id];
  const ob = (c.objetsCartes[carte] ??= {});
  ob[e] = id;
  if (e === 'maillot') {
    if (besoinCase) ob.case = kase;
    else delete ob.case;
  }
  return null;
}

// Nombre total d'objets du joueur (inventaire + posés), pour l'onglet et les pastilles.
export const totalObjets = (c: Collection) =>
  Object.values(c.objets).reduce((n, k) => n + k, 0) +
  Object.values(c.objetsCartes).reduce((n, ob) => n + (ob.maillot ? 1 : 0) + (ob.tete ? 1 : 0) + (ob.outil ? 1 : 0) + (ob.pieds ? 1 : 0), 0);

// ---------- Textes (affichage) ----------

const ROMAIN = ['', 'I', 'II', 'III'];
const NOM_SORTE: Record<SorteObjet, string> = { maillot: 'Maillot', ecouteurs: 'Écouteurs', casque: 'Casque', corde: 'Corde à sauter', poids: 'Poids lesté', serviette: 'Serviette mouillée', chaussures: 'Chaussures' };
const NOM_FAMILLE_OBJET: Record<Famille, string> = { attaque: 'Attaque', defense: 'Défense', contre: 'Contre', feinte: 'Feinte' };
export const NOM_EMPLACEMENT: Record<Emplacement, string> = { maillot: 'Maillot', tete: 'Écouteurs ou casque', outil: "Outil d'entraînement", pieds: 'Chaussures' };
export const romain = (n: number) => ROMAIN[n] ?? '';

export const NOM_MARQUE: Record<MarqueObjet, string> = { nemea: 'Nemea', noel: 'Noël', yalouz: 'Yalouz' };

export function nomObjet(id: string): string {
  const o = lireObjet(id);
  if (!o) return id;
  return `${NOM_SORTE[o.sorte]}${o.famille ? ` ${NOM_FAMILLE_OBJET[o.famille]}` : ''}${o.marque ? ` ${NOM_MARQUE[o.marque]}` : ''} ${ROMAIN[o.niveau]}`;
}

// Bonus de série Nemea : le texte des paliers, et celui atteint par une carte (null s'il n'y en a pas).
const texteBonus = (p: { endurance: number; force: number }) => [p.endurance ? `endurance +${p.endurance}` : '', p.force ? `force +${p.force}` : ''].filter(Boolean).join(', ');
export const reglesSerie = (k: MarqueObjet) => PALIERS_SERIE[k].map((p) => `${p.objets} objets ${NOM_MARQUE[k]} : ${texteBonus(p)}`).join(' · ');
export const reglesSerieNemea = () => reglesSerie('nemea');
// Bonus de série atteints par une carte, une ligne par collection (Nemea, Noël).
export function textesSerie(ob: ObjetsCarte | null | undefined): { marque: MarqueObjet; texte: string }[] {
  return MARQUES_OBJET.flatMap((k) => {
    const b = bonusSerie(ob, k);
    return b ? [{ marque: k, texte: `Série ${NOM_MARQUE[k]} (${b.nb} objets) : ${texteBonus(b)}` }] : [];
  });
}
export const texteSerieNemea = (ob: ObjetsCarte | null | undefined) => textesSerie(ob).find((t) => t.marque === 'nemea')?.texte ?? null;

// Icône de l'objet (public/ui/icones/objet-….webp) : une par sorte, une par famille pour les maillots.
// Une image par niveau (Corentin, 05/12/2026) : niveau I = `objet-<nom>.webp`, niveaux II et III =
// `objet-<nom>-2.webp` / `-3.webp`. Tant que les planches d'un niveau ne sont pas arrivées, ce niveau garde l'image
// du niveau I (ajouter le niveau à NIVEAUX_ILLUSTRES quand ses 9 images sont dans public/ui/icones/).
export const NIVEAUX_ILLUSTRES: readonly number[] = [1, 2, 3]; // planches O1, O3, O4 (05/12/2026)
// Objets Nemea : en attendant leurs images (planches N1 à N3), ils prennent l'image de l'objet classique, dans
// un cadre noir et rouge (classe « nemea » de iconeObjet). Passer NEMEA_ILLUSTRE à true quand elles sont arrivées
// (public/ui/icones/objet-nemea-….webp).
export const NEMEA_ILLUSTRE = true; // planches N1 à N3 arrivées (06/12/2026, session de génération locale)
// Objets Noël : les niveaux de NOEL_NIVEAUX_ILLUSTRES ont leurs images (public/ui/icones/objet-noel-….webp, planches
// X1 à X3, lot noel-objets) ; les autres gardent l'image de l'objet classique dans un cadre rouge et vert (classe
// « noel » de iconeObjet). Ajouter le niveau quand sa planche est découpée.
export const NOEL_NIVEAUX_ILLUSTRES: readonly number[] = [1, 2, 3]; // planches X1, X2 et X3 découpées (06/12/2026)
// Objets Yalouz : planches Y1 à Y3 découpées (08/12/2026, outils/importer_objets_yalouz.py) :
// public/ui/icones/objet-yalouz-….webp.
export const YALOUZ_ILLUSTRE = true;
export const imageObjet = (id: string) => {
  const o = lireObjet(id);
  if (o?.marque === 'yalouz' && YALOUZ_ILLUSTRE) return `objet-yalouz-${o.sorte === 'maillot' ? `maillot-${o.famille}` : o.sorte}${o.niveau > 1 ? `-${o.niveau}` : ''}`;
  if (o?.marque === 'noel' && NOEL_NIVEAUX_ILLUSTRES.includes(o.niveau)) return `objet-noel-${o.sorte === 'maillot' ? `maillot-${o.famille}` : o.sorte}${o.niveau > 1 ? `-${o.niveau}` : ''}`;
  if (o?.marque === 'nemea' && NEMEA_ILLUSTRE) return `objet-nemea-${o.sorte === 'maillot' ? `maillot-${o.famille}` : o.sorte}${o.niveau > 1 ? `-${o.niveau}` : ''}`;
  const base = `objet-${o ? (o.sorte === 'maillot' ? `maillot-${o.famille}` : o.sorte) : 'maillot-attaque'}`;
  return o && o.niveau > 1 && NIVEAUX_ILLUSTRES.includes(o.niveau) ? `${base}-${o.niveau}` : base;
};

const pct = (x: number) => `${Math.round(x * 100)}`;
const nb = (x: number) => String(Math.round(x * 100) / 100).replace('.', ',');
export function effetObjet(id: string): string {
  const o = lireObjet(id);
  if (!o) return '';
  const n = o.niveau;
  switch (o.sorte) {
    case 'maillot':
      return O.maillotCase[n] > 0
        ? `L'action de la case de ton choix rend ${nb(O.maillotCase[n])} d'endurance quand elle réussit`
        : `Toutes les actions ${NOM_FAMILLE_OBJET[o.famille!]} rendent ${nb(O.maillotFamille[n])} d'endurance quand elles réussissent`;
    case 'ecouteurs': return `La zone verte (100 % de réussite) dure ${pct(O.ecouteurs[n])} % d'endurance de plus`;
    case 'casque': return `Chance de réussite en zone rouge +${pct(O.casque[n])} points`;
    case 'corde': return `Endurance +${nb(O.corde[n])}`;
    case 'poids': return `Force +${O.poids[n]}`;
    case 'serviette': return `Récupération +${pct(O.serviette[n])} points`;
    case 'chaussures': return `Attaques et contres en zone orange ou rouge : réussite +${pct(O.chaussures[n])} points`;
  }
}

// Ce qu'un événement donne (animation d'ouverture, fenêtre « Nouvel objet ! »).
export const objetGagneObjet = (id: string) => ({ icone: imageObjet(id), titre: nomObjet(id), texte: effetObjet(id) });
