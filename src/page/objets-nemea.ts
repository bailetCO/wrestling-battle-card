// Objets Nemea pendant et après l'événement Nemea (étape 3 Nemea, choix de Corentin le 06/12/2026). Sans affichage ;
// chiffres dans EVENEMENT_NEMEA.objets.
// - Chaque quête Nemea donne un objet Nemea (I, II ou III) en plus de l'exemplaire de sa carte.
// - Un défi du jour réussi pendant l'événement donne un objet Nemea I, tiré d'après la date.
// - Le stand Nemea vend les objets Nemea I et II en pièces pendant l'événement.
// - Après l'événement : le stand « édition limitée » (3 objets par semaine, prix doublé, certains en rupture).
// Rattrapage : `donnerObjetsNemea` donne une seule fois chaque objet des récompenses déjà réussies ; il est appelé à
// chaque passage sur l'accueil, comme pour Noël.

import { EVENEMENT_NEMEA as E, OBJETS_NEMEA, REGLES, lireObjet, achatsEdition, afficheEdition, editionOuverte, noterAchatEdition, prixEdition, refusEdition, type ObjetEdition } from '../moteur';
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

function payer(c: Collection, id: string, prix = prixObjetNemea(id)): string | null {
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

// ---------- Stand « édition limitée » (après l'événement) ----------
// Règles dans src/moteur/edition-limitee.ts ; remplace l'objet Nemea du week-end (Corentin, 08/12/2026).

const EL = OB.editionLimitee;
// `apercu` : l'aperçu d'essai du monde ouvert montre le stand avant son ouverture, pour l'essayer.
export const editionNemeaOuverte = (jour: string, apercu = false): boolean =>
  editionOuverte(EL, jour, E) || (apercu && jour < EL.depuis && !evenementNemeaEnCours(jour));
export const afficheNemea = (jour: string): ObjetEdition[] => afficheEdition(EL, objetsAuStand(), jour, 'nemea');
export const prixEditionNemea = (id: string): number | undefined => { const p = prixObjetNemea(id); return p === undefined ? undefined : prixEdition(EL, p); };
export const editionNemeaPrise = (c: Collection, jour: string, id: string): boolean => achatsEdition(c.editions?.nemea, jour, id) >= EL.parRotation;

// Achat à l'édition limitée : null si c'est fait, sinon la raison.
export function acheterEditionNemea(c: Collection, id: string, jour: string, apercu = false): string | null {
  if (!editionNemeaOuverte(jour, apercu)) return 'Le stand édition limitée est fermé.';
  const refus = refusEdition(EL, afficheNemea(jour), c.editions?.nemea, jour, id);
  if (refus) return refus;
  const pb = payer(c, id, prixEditionNemea(id));
  if (pb) return pb;
  c.editions = { ...c.editions, nemea: noterAchatEdition(c.editions?.nemea, jour, id) };
  return null;
}
