// Règles des crédits du portefeuille (étape 8a, 29/11/2026), sans dépendance : utilisées par les
// Cloud Functions (serveur) et vérifiées par les tests du jeu (tests/portefeuille.test.ts).
//
// Le portefeuille d'un joueur (Firestore portefeuilles/<uid>) n'est écrit QUE par le serveur :
//   { credits: Credit[], passJusqua: string (date ISO, '' si pas de pass) }
// Chaque crédit a un identifiant unique ; le jeu l'ajoute une seule fois à la collection.

// rares / epiques (étape C3, 30/11/2026) : boosters offerts (récompenses de la guerre de clan).
// champions / legendaires (étape C4) : cartes offertes (récompenses du mois de la guerre de clan).
// classiques / buffs / cartes (01/12/2026, événements cadeau) : boosters classiques offerts, buffs à poser
// (« 1 », « 2 », « 5 » : nombre de chaque) et cartes précises (identifiants), ajoutés une fois par le jeu.
// stylesNoel / cartesNoel (02/12/2026, série Noël) : styles Noël à poser et cartes de la série Noël au hasard.
export interface CadeauxCredit { rares?: number; epiques?: number; champions?: number; legendaires?: number; classiques?: number; buffs?: Record<string, number>; cartes?: string[]; cadeau?: string; stylesNoel?: number; cartesNoel?: number; createurs?: number } // createurs : créateurs à débloquer (classements, 02/12/2026)
export interface Credit extends CadeauxCredit { id: string; pieces: number; passJours: number; motif: string; date: string; passFin?: string }
export interface DemandeCredit extends CadeauxCredit { pieces: number; passJours: number; motif: string }

export const LIMITES = { pieces: 100_000, passJours: 366, motif: 100, credits: 500 } as const;

const entier = (v: unknown, max: number) => (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= max ? v : null);

// Vérifie une demande de crédit (venue de l'écran administrateur) : renvoie la demande propre ou un message d'erreur.
export function validerDemande(d: unknown): DemandeCredit | string {
  if (!d || typeof d !== 'object') return 'Demande vide.';
  const o = d as Record<string, unknown>;
  const pieces = entier(o.pieces ?? 0, LIMITES.pieces);
  if (pieces === null) return `Pièces : un nombre entier entre 0 et ${LIMITES.pieces}.`;
  const passJours = entier(o.passJours ?? 0, LIMITES.passJours);
  if (passJours === null) return `Jours de pass : un nombre entier entre 0 et ${LIMITES.passJours}.`;
  if (!pieces && !passJours) return 'Rien à créditer : indique des pièces ou des jours de pass.';
  const motif = typeof o.motif === 'string' ? o.motif.trim().slice(0, LIMITES.motif) : '';
  if (!motif) return 'Indique un motif (par exemple « Cadeau » ou « Remboursement »).';
  return { pieces, passJours, motif };
}

// Nouvelle fin du pass : les jours s'ajoutent à la fin actuelle si le pass court encore, sinon à maintenant.
export function nouvelleFinPass(actuelle: string, jours: number, maintenant: Date): string {
  if (!jours) return actuelle;
  const fin = actuelle ? new Date(actuelle) : null;
  const depart = fin && !Number.isNaN(fin.getTime()) && fin > maintenant ? fin : maintenant;
  return new Date(depart.getTime() + jours * 86_400_000).toISOString();
}

// Ajoute un crédit au portefeuille (sans le modifier) : les plus anciens sont oubliés au-delà de la limite
// (le jeu garde de son côté la liste des crédits déjà appliqués).
// Un crédit déjà présent (même identifiant : un paiement Stripe signalé deux fois) n'est pas ajouté.
// passFin (achat du pass en euros) : le pass court au moins jusqu'à cette date.
export function ajouterCredit(p: { credits?: Credit[]; passJusqua?: string } | null, d: DemandeCredit & { passFin?: string }, id: string, maintenant: Date) {
  const existants = p?.credits ?? [];
  if (existants.some((x) => x.id === id)) return { credits: existants, passJusqua: p?.passJusqua ?? '' };
  const { passFin, ...reste } = d;
  const credit: Credit = { id, ...reste, date: maintenant.toISOString(), ...(passFin ? { passFin } : {}) };
  const credits = [...existants, credit].slice(-LIMITES.credits);
  let passJusqua = nouvelleFinPass(p?.passJusqua ?? '', d.passJours, maintenant);
  if (passFin && (!passJusqua || new Date(passFin) > new Date(passJusqua))) passJusqua = passFin;
  return { credits, passJusqua };
}

// ---------- Boutique en euros (étape 8b, 29/11/2026, choix de Corentin) ----------
// Les prix sont décidés ICI, par le serveur : le jeu ne fait qu'envoyer l'identifiant du produit.
// Taux de base : 100 pièces = 1 € ; bonus sur les gros paquets. Le pass en euros dure jusqu'à la fin
// de la saison (le mois, heure de Paris), comme le pass acheté avec des pièces.
export interface Produit { id: string; nom: string; centimes: number; pieces: number; pass: boolean; bonus: number }
export const PRODUITS: Record<string, Produit> = {
  'pieces-100': { id: 'pieces-100', nom: '100 pièces', centimes: 99, pieces: 100, pass: false, bonus: 0 },
  'pieces-550': { id: 'pieces-550', nom: '550 pièces', centimes: 499, pieces: 550, pass: false, bonus: 10 },
  'pieces-1200': { id: 'pieces-1200', nom: '1 200 pièces', centimes: 999, pieces: 1200, pass: false, bonus: 20 },
  'pieces-2600': { id: 'pieces-2600', nom: '2 600 pièces', centimes: 1999, pieces: 2600, pass: false, bonus: 30 },
  pass: { id: 'pass', nom: 'Pass Lutteur (saison en cours)', centimes: 499, pieces: 0, pass: true, bonus: 0 },
};
export const FUSEAU = 'Europe/Paris';

// Fin de la saison en cours : le 1er du mois suivant à minuit, heure de Paris (date ISO).
export function finDeSaison(maintenant: Date, fuseau = FUSEAU): string {
  const parties = (d: Date) => Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: fuseau, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' })
    .formatToParts(d).filter((x) => x.type !== 'literal').map((x) => [x.type, Number(x.value)]));
  const ici = parties(maintenant);
  const annee = ici.month === 12 ? ici.year + 1 : ici.year;
  const mois = ici.month === 12 ? 1 : ici.month + 1;
  // Minuit local : on part de minuit UTC et on retire l'écart du fuseau à cet instant.
  const approx = new Date(Date.UTC(annee, mois - 1, 1));
  const p = parties(approx);
  const ecart = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - approx.getTime();
  return new Date(approx.getTime() - ecart).toISOString();
}

// Ce qu'un produit payé crédite au portefeuille.
export function creditProduit(produit: Produit, maintenant: Date): DemandeCredit & { passFin?: string } {
  return produit.pass
    ? { pieces: 0, passJours: 0, motif: 'Achat : Pass Lutteur', passFin: finDeSaison(maintenant) }
    : { pieces: produit.pieces, passJours: 0, motif: `Achat : ${produit.nom}` };
}

// Lit une session de paiement Stripe confirmée (« checkout.session.completed ») : à qui créditer, quoi.
// null si la session n'est pas payée ou ne vient pas du jeu.
export function lireSession(s: { id?: string; payment_status?: string; client_reference_id?: string | null; metadata?: Record<string, string> | null } | null | undefined): { id: string; uid: string; produit: Produit } | null {
  if (!s?.id || s.payment_status !== 'paid') return null;
  const uid = s.client_reference_id || s.metadata?.uid || '';
  const produit = PRODUITS[s.metadata?.produit ?? ''];
  if (!uid || !produit) return null;
  return { id: s.id, uid, produit };
}

// Adresse de retour autorisée après le paiement (jamais une adresse choisie librement par un tricheur).
export const RETOURS_AUTORISES = ['https://bailetco.github.io/wrestling-battle-card/', 'http://localhost:5173/', 'http://localhost:4173/'];
export const retourValide = (u: unknown) => typeof u === 'string' && RETOURS_AUTORISES.some((r) => u.startsWith(r)) && u.length < 300;

// ---------- Administrateurs ----------
// Empreinte courte d'une adresse e-mail (cyrb53) : on ne peut pas retrouver l'adresse à partir d'elle.
// Pour ajouter un administrateur : calculer l'empreinte de son adresse en minuscules et l'ajouter à ADMINS.
export const ADMINS = ['27wbeykkv85']; // Corentin

export function empreinte(texte: string): string {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < texte.length; i++) {
    const c = texte.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

// Un administrateur : adresse vérifiée dont l'empreinte est dans ADMINS.
export const estAdmin = (email: unknown, verifie: unknown) =>
  typeof email === 'string' && verifie === true && ADMINS.includes(empreinte(email.trim().toLowerCase()));

// Rôle administrateur complet (30/11/2026, double vérification) : l'e-mail vérifié reconnu ci-dessus ET
// une fiche admins/<uid> dans Firestore (créée à la main dans la console) dont le champ « email » est
// ce même e-mail. Les règles Firestore (firebase/firestore.rules, admin()) exigent la même fiche.
export const ficheAdminValide = (email: unknown, fiche: unknown) =>
  typeof email === 'string' && !!fiche && typeof fiche === 'object'
  && typeof (fiche as { email?: unknown }).email === 'string'
  && (fiche as { email: string }).email.trim().toLowerCase() === email.trim().toLowerCase();
export const estAdminComplet = (email: unknown, verifie: unknown, fiche: unknown) => estAdmin(email, verifie) && ficheAdminValide(email, fiche);
