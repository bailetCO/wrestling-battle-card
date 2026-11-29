// Règles des crédits du portefeuille (étape 8a, 29/11/2026), sans dépendance : utilisées par les
// Cloud Functions (serveur) et vérifiées par les tests du jeu (tests/portefeuille.test.ts).
//
// Le portefeuille d'un joueur (Firestore portefeuilles/<uid>) n'est écrit QUE par le serveur :
//   { credits: Credit[], passJusqua: string (date ISO, '' si pas de pass) }
// Chaque crédit a un identifiant unique ; le jeu l'ajoute une seule fois à la collection.

export interface Credit { id: string; pieces: number; passJours: number; motif: string; date: string }
export interface DemandeCredit { pieces: number; passJours: number; motif: string }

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
export function ajouterCredit(p: { credits?: Credit[]; passJusqua?: string } | null, d: DemandeCredit, id: string, maintenant: Date) {
  const credits = [...(p?.credits ?? []), { id, ...d, date: maintenant.toISOString() }].slice(-LIMITES.credits);
  return { credits, passJusqua: nouvelleFinPass(p?.passJusqua ?? '', d.passJours, maintenant) };
}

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
