// Mode développeur : les outils de test (débloquer les cartes, médailles, passer une étape…).
//
// Depuis la 0.37.1 (29/11/2026), ils sont réservés au compte administrateur de Corentin : il faut
// être connecté à ce compte (e-mail vérifié), PUIS ajouter ?dev à l'adresse du jeu une fois (le
// téléphone s'en souvient) ; ?nodev les retire. Avant, ?dev suffisait à n'importe qui.
//
// L'adresse de l'administrateur n'est pas écrite en clair : seule son empreinte est dans le code,
// dans functions/src/regles.ts (ADMINS), partagé avec le serveur (Cloud Functions).
//
// Limite à connaître : ce contrôle se fait dans le téléphone. Il empêche qu'un joueur ouvre les
// outils de test en tapant ?dev, mais pas qu'un tricheur décidé modifie le jeu chez lui : la vraie
// protection des classements et des achats demandera des vérifications sur le serveur.

import { sessionActuelle } from './firebase';
import { estAdmin as adminParEmail } from '../../functions/src/regles';

const CLE = 'wbc-dev';
export { empreinte } from '../../functions/src/regles';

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
  return adminParEmail(j?.email, j?.email_verified);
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
