// Événements cadeau (01/12/2026, demande de Corentin) : pendant une durée choisie (24 h par défaut), tout
// joueur connecté à son compte qui ouvre le jeu reçoit un cadeau, une seule fois. Règles sans dépendance :
// utilisées par le serveur (functions/src/evenements.ts) et par le jeu (affichage, tests).
//
// Un événement est rangé dans Firestore evenements/<id>, écrit seulement par le serveur et lisible par tous
// (pour la bannière de l'accueil) : { cadeau, titre, quantite, carte, debut, fin, arrete }.
// Le cadeau passe par le portefeuille (crédit « evt-<id> ») : le même identifiant ne peut pas être ajouté
// deux fois, donc un joueur ne reçoit jamais deux fois le même événement.

import type { DemandeCredit } from './regles.js';

export type IdCadeau =
  | 'booster-classique' | 'booster-rare' | 'booster-epique'
  | 'buff-1' | 'buff-2' | 'buff-5'
  | 'carte-legendaire' | 'carte-champion'
  | 'pieces' | 'pass' | 'pack-mystere';

// Nom affiché et quantité par défaut (pièces, jours de pass) de chaque cadeau. L'image de la bannière est
// public/ui/evenements/evenement-<id>.webp (créées le 30/11/2026, même style que les publications).
export const CADEAUX: Record<IdCadeau, { nom: string; quantite?: { defaut: number; max: number; unite: string } }> = {
  'booster-classique': { nom: 'Un booster classique' },
  'booster-rare': { nom: 'Un booster rare' },
  'booster-epique': { nom: 'Un booster épique' },
  'buff-1': { nom: 'Un buff +1 %' },
  'buff-2': { nom: 'Un buff +2 %' },
  'buff-5': { nom: 'Un buff +5 %' },
  'carte-legendaire': { nom: 'Une carte légendaire' },
  'carte-champion': { nom: 'Une carte Champion du Monde' },
  pieces: { nom: 'Des pièces', quantite: { defaut: 500, max: 100_000, unite: 'pièces' } },
  pass: { nom: 'Des jours de Pass Lutteur', quantite: { defaut: 3, max: 31, unite: 'jours de pass' } },
  'pack-mystere': { nom: 'Le pack mystère (booster épique, buff +5 % et une carte spéciale)' },
};
export const ID_CADEAUX = Object.keys(CADEAUX) as IdCadeau[];
export const estCadeau = (x: unknown): x is IdCadeau => typeof x === 'string' && x in CADEAUX;

export const LIMITES_EVENEMENT = { titre: 60, heuresDefaut: 24, heuresMax: 168 } as const;

export interface Evenement { id: string; cadeau: IdCadeau; titre: string; quantite: number; carte: string; debut: string; fin: string; arrete: boolean }
export interface DemandeEvenement { cadeau: IdCadeau; titre: string; quantite: number; carte: string; heures: number }

const ID_CARTE = /^[a-z0-9][a-z0-9-]{0,59}$/;

// Vérifie une demande de l'écran administrateur : renvoie la demande propre ou un message d'erreur.
export function validerEvenement(d: unknown): DemandeEvenement | string {
  if (!d || typeof d !== 'object') return 'Demande vide.';
  const o = d as Record<string, unknown>;
  if (!estCadeau(o.cadeau)) return 'Choisis un cadeau.';
  const cadeau = o.cadeau;
  const titre = typeof o.titre === 'string' ? o.titre.trim().slice(0, LIMITES_EVENEMENT.titre) : '';
  if (!titre) return 'Indique un titre (les joueurs le voient sur la bannière).';
  const heures = o.heures === undefined || o.heures === '' ? LIMITES_EVENEMENT.heuresDefaut : Number(o.heures);
  if (!Number.isInteger(heures) || heures < 1 || heures > LIMITES_EVENEMENT.heuresMax) return `Durée : un nombre d'heures entier entre 1 et ${LIMITES_EVENEMENT.heuresMax}.`;
  const q = CADEAUX[cadeau].quantite;
  let quantite = 1;
  if (q) {
    quantite = o.quantite === undefined || o.quantite === '' ? q.defaut : Number(o.quantite);
    if (!Number.isInteger(quantite) || quantite < 1 || quantite > q.max) return `Quantité : un nombre entier entre 1 et ${q.max} ${q.unite}.`;
  }
  let carte = '';
  if (cadeau === 'pack-mystere') {
    carte = typeof o.carte === 'string' ? o.carte.trim() : '';
    if (!ID_CARTE.test(carte)) return 'Choisis la carte spéciale du pack mystère.';
  }
  return { cadeau, titre, quantite, carte, heures };
}

// L'événement créé à partir d'une demande valide : il commence tout de suite.
export function nouvelEvenement(d: DemandeEvenement, id: string, maintenant: Date): Evenement {
  return { id, cadeau: d.cadeau, titre: d.titre, quantite: d.quantite, carte: d.carte, debut: maintenant.toISOString(), fin: new Date(maintenant.getTime() + d.heures * 3_600_000).toISOString(), arrete: false };
}

export const evenementActif = (e: Pick<Evenement, 'debut' | 'fin' | 'arrete'>, maintenant: Date) =>
  !e.arrete && new Date(e.debut) <= maintenant && maintenant < new Date(e.fin);

// Identifiant du crédit d'un événement : le même pour tous les passages du joueur (une seule fois).
export const idCreditEvenement = (idEvenement: string) => `evt-${idEvenement}`;

// Ce que l'événement crédite au portefeuille du joueur.
export function creditEvenement(e: Pick<Evenement, 'cadeau' | 'titre' | 'quantite' | 'carte'>): DemandeCredit {
  const base: DemandeCredit = { pieces: 0, passJours: 0, motif: `Événement : ${e.titre}`.slice(0, 100), cadeau: e.cadeau };
  switch (e.cadeau) {
    case 'booster-classique': return { ...base, classiques: 1 };
    case 'booster-rare': return { ...base, rares: 1 };
    case 'booster-epique': return { ...base, epiques: 1 };
    case 'buff-1': return { ...base, buffs: { 1: 1 } };
    case 'buff-2': return { ...base, buffs: { 2: 1 } };
    case 'buff-5': return { ...base, buffs: { 5: 1 } };
    case 'carte-legendaire': return { ...base, legendaires: 1 };
    case 'carte-champion': return { ...base, champions: 1 };
    case 'pieces': return { ...base, pieces: e.quantite };
    case 'pass': return { ...base, passJours: e.quantite };
    case 'pack-mystere': return { ...base, epiques: 1, buffs: { 5: 1 }, cartes: [e.carte] };
  }
}

// Temps restant affiché sur la bannière : « 23 h 12 », « 45 min », « moins d'une minute ».
export function tempsRestant(fin: string, maintenant: Date): string {
  const ms = new Date(fin).getTime() - maintenant.getTime();
  if (!(ms > 0)) return 'terminé';
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 1) return 'moins d\'une minute';
  const h = Math.floor(minutes / 60), m = minutes % 60;
  if (h >= 48) return `${Math.floor(h / 24)} jours`;
  return h ? `${h} h ${String(m).padStart(2, '0')}` : `${m} min`;
}

// « 500 pièces offertes », « Un booster épique offert »…
export function libelleCadeau(e: Pick<Evenement, 'cadeau' | 'quantite'>): string {
  if (e.cadeau === 'pieces') return `${e.quantite} pièces offertes`;
  if (e.cadeau === 'pass') return `${e.quantite} jour${e.quantite > 1 ? 's' : ''} de Pass offert${e.quantite > 1 ? 's' : ''}`;
  if (e.cadeau === 'pack-mystere') return 'Le pack mystère offert';
  const nom = CADEAUX[e.cadeau].nom;
  return `${nom} offert${nom.startsWith('Une') ? 'e' : ''}`;
}

