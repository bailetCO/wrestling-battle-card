// Objets Nemea pendant et après l'événement Nemea (étape 3 Nemea, choix de Corentin le 06/12/2026). Sans affichage ;
// chiffres dans EVENEMENT_NEMEA.objets.
// - Chaque quête Nemea donne un objet Nemea (I, II ou III) en plus de l'exemplaire de sa carte.
// - Un défi du jour réussi pendant l'événement donne un objet Nemea I, tiré d'après la date.
// - Le stand Nemea vend les objets Nemea I et II en pièces pendant l'événement.
// - Après l'événement, un week-end sur deux, la boutique propose un objet Nemea du jour (un achat par jour).
// Rattrapage : `donnerObjetsNemea` donne une seule fois chaque objet des récompenses déjà réussies ; il est appelé à
// chaque passage sur l'accueil, comme pour Noël.

import { EVENEMENT_NEMEA as E, OBJETS_NEMEA, REGLES, lireObjet } from '../moteur';
import type { Collection } from './collection';
import { lireDefiJour } from './defi-jour-regles';
import { evenementNemeaEnCours } from './marques';
import { gagnerObjet } from './objets';

const OB = E.objets;

// Nombre tiré de la date (le même pour tous ce jour-là).
function hacher(texte: string): number {
  let h = 7;
  for (const ch of texte) h = (h * 31 + ch.charCodeAt(0)) % 100003;
  return h;
}

// Objet Nemea du défi du jour (événement en cours).
export function objetDefiNemea(jour: string): string {
  const liste = OBJETS_NEMEA.filter((id) => lireObjet(id)!.niveau === OB.defiDuJour);
  return liste[hacher(jour) % liste.length];
}

// Donne les objets des récompenses Nemea déjà réussies et pas encore données. Renvoie les objets donnés.
export function donnerObjetsNemea(c: Collection, jour: string): string[] {
  const donnes: string[] = [];
  const donner = (cle: string, id: string | undefined) => {
    if (!id || c.objetsRecus.includes(cle) || !lireObjet(id)) return;
    c.objetsRecus.push(cle);
    gagnerObjet(c, id);
    donnes.push(id);
  };
  for (const q of c.marques.faites) donner(q, OB.quetes[q]);
  const dj = lireDefiJour(c.defiJour);
  if (dj?.reussi && evenementNemeaEnCours(dj.jour) && dj.jour <= jour) donner(`defi-nemea:${dj.jour}`, objetDefiNemea(dj.jour));
  if (donnes.length) c.objetsNouveaux = [...c.objetsNouveaux, ...donnes].slice(-50);
  return donnes;
}

// ---------- Stand Nemea (pendant l'événement) ----------

export const objetsAuStand = () => OBJETS_NEMEA.filter((id) => OB.stand[lireObjet(id)!.niveau] !== undefined);
export const prixObjetNemea = (id: string): number | undefined => (lireObjet(id)?.marque === 'nemea' ? OB.stand[lireObjet(id)!.niveau] : undefined);

function payer(c: Collection, id: string): string | null {
  const prix = prixObjetNemea(id);
  if (prix === undefined) return 'Cet objet ne s’achète pas.';
  if ((c.objets[id] ?? 0) >= REGLES.objets.maxInventaire) return 'Tu en as déjà le maximum.';
  if (c.dollars < prix) return `Il te faut ${prix} pièces (tu as ${c.dollars} pièces).`;
  c.dollars -= prix;
  gagnerObjet(c, id);
  return null;
}

// Achat au stand : null si c'est fait, sinon la raison.
export function acheterObjetStand(c: Collection, id: string, jour: string): string | null {
  if (!evenementNemeaEnCours(jour)) return 'Le stand Nemea est fermé.';
  if (!objetsAuStand().includes(id)) return 'Cet objet ne s’achète pas.';
  return payer(c, id);
}

// ---------- Retours dans la boutique (après l'événement) ----------

const JOUR_MS = 86_400_000;
// Week-end de retour : samedi ou dimanche, à partir de `depuis` (un samedi), une semaine sur `toutesLesSemaines`.
export function weekEndNemea(jour: string): boolean {
  const ecart = Math.round((Date.parse(`${jour}T12:00:00Z`) - Date.parse(`${OB.retours.depuis}T12:00:00Z`)) / JOUR_MS);
  if (!(ecart >= 0)) return false;
  return ecart % 7 <= 1 && Math.floor(ecart / 7) % OB.retours.toutesLesSemaines === 0;
}

// L'objet Nemea du jour dans la boutique (I ou II, le même pour tous), ou null hors des week-ends de retour.
export function objetNemeaDuJour(jour: string): string | null {
  if (!weekEndNemea(jour)) return null;
  const liste = objetsAuStand();
  return liste[hacher(`boutique-${jour}`) % liste.length];
}

export const objetNemeaPris = (c: Collection, jour: string) => c.boutique.jour === jour && c.boutique.objetNemea === true;

// Achat de l'objet Nemea du jour : null si c'est fait, sinon la raison.
export function acheterObjetNemeaDuJour(c: Collection, jour: string): string | null {
  const id = objetNemeaDuJour(jour);
  if (!id) return 'Pas d’objet Nemea en boutique aujourd’hui.';
  if (objetNemeaPris(c, jour)) return 'Déjà acheté aujourd’hui : reviens au prochain week-end Nemea !';
  const pb = payer(c, id);
  if (pb) return pb;
  if (c.boutique.jour !== jour) c.boutique = { jour, offre: false, cartes: [] };
  c.boutique.objetNemea = true;
  return null;
}
