// Les chiffres vivants du jeu en ligne (menu principal et écran En ligne, étape 3, 17/12/2026) : les joueurs visibles en
// ligne et les amis connectés. Lus au plus toutes les REGLES.primeTime.enLigne.relireS secondes ; un échec (pas de réseau,
// pas de compte) rend null et les chiffres ne s'affichent pas. Règles : src/moteur/menu-principal.ts.
import { amisConnectes, relireEnLigne, type ChiffresEnLigne } from '../moteur/menu-principal';
import { lireAmisVus } from './amis-en-ligne';
import { lireJoueursEnLigne } from './joueurs-en-ligne';
import { S } from './ecrans/commun';
import { versionApercu } from './canal';

let dernier: ChiffresEnLigne | null = null;
let enCours: Promise<ChiffresEnLigne | null> | null = null;

/** Les derniers chiffres lus (sans rien relire), ou null. */
export const chiffresConnus = (): ChiffresEnLigne | null => dernier;

/** Les chiffres en direct : ceux en mémoire s'ils sont récents, sinon relus. */
export function chiffresEnLigne(): Promise<ChiffresEnLigne | null> {
  if (versionApercu) return Promise.resolve(null); // l'aperçu d'essai est coupé du serveur
  const maintenant = Date.now();
  if (!relireEnLigne(dernier, maintenant)) return Promise.resolve(dernier);
  enCours ??= (async () => {
    try {
      const [joueurs, vus] = await Promise.all([lireJoueursEnLigne(maintenant), Object.keys(S.collection.amis ?? {}).length ? lireAmisVus(S.collection) : Promise.resolve({})]);
      dernier = { joueurs: joueurs.length, amis: amisConnectes(Object.values(vus), maintenant), lu: maintenant };
      return dernier;
    } catch { return dernier; } finally { enCours = null; }
  })();
  return enCours;
}
