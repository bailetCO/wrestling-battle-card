// Mode développeur : les outils de test (débloquer les cartes, médailles, passer une étape…).
//
// Depuis la 0.37.1 (29/11/2026), ils sont réservés au compte administrateur de Corentin : il faut
// être connecté à ce compte (e-mail vérifié), PUIS ajouter ?dev à l'adresse du jeu une fois (le
// téléphone s'en souvient) ; ?nodev les retire. Avant, ?dev suffisait à n'importe qui.
//
// L'adresse de l'administrateur n'est pas écrite en clair : seule son empreinte (calculée par
// empreinte() ci-dessous) est dans le code. Pour ajouter un administrateur : calculer l'empreinte
// de son adresse en minuscules et l'ajouter à ADMINS.
//
// Limite à connaître : ce contrôle se fait dans le téléphone. Il empêche qu'un joueur ouvre les
// outils de test en tapant ?dev, mais pas qu'un tricheur décidé modifie le jeu chez lui : la vraie
// protection des classements et des achats demandera des vérifications sur le serveur.

import { sessionActuelle } from './firebase';

const CLE = 'wbc-dev';
const ADMINS = ['27wbeykkv85']; // Corentin

// Empreinte courte d'un texte (cyrb53) : on ne peut pas retrouver l'adresse à partir d'elle.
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

// Le contenu du jeton de connexion Firebase (e-mail et e-mail vérifié), ou null.
function contenuJeton(jeton: string): { email?: string; email_verified?: boolean } | null {
  try {
    const morceau = jeton.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(morceau.padEnd(Math.ceil(morceau.length / 4) * 4, '=')));
  } catch {
    return null;
  }
}

// Vrai si le joueur connecté est un administrateur (compte connecté, e-mail vérifié, dans ADMINS).
export function estAdmin(): boolean {
  const s = sessionActuelle();
  if (!s?.compte) return false;
  const j = contenuJeton(s.jeton);
  const email = String(j?.email ?? '').trim().toLowerCase();
  return !!email && j?.email_verified === true && ADMINS.includes(empreinte(email));
}

function lireModeDev(): boolean {
  try {
    const p = new URLSearchParams(location.search);
    if (p.has('nodev')) localStorage.removeItem(CLE);
    if (!estAdmin()) return false; // un ancien « ?dev » gardé sur un téléphone ne suffit plus
    if (p.has('dev')) localStorage.setItem(CLE, '1');
    return localStorage.getItem(CLE) === '1';
  } catch {
    return false;
  }
}

export const DEV = typeof location !== 'undefined' && lireModeDev();
