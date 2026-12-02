// Créateurs gagnés aux classements (02/12/2026) : pour chaque créateur à offrir (crédit « createurs »), le jeu
// débloque un créateur que le joueur n'a pas encore (au hasard parmi les créateurs actifs) : sa carte et un
// booster épique, comme son code ; s'il les a tous, un booster épique. Rangé dans la boîte à récompenses.

import type { Hasard } from '../moteur';
import { debloquerCreateur } from './challenges';
import { ouvrirBooster, type Booster, type Collection } from './collection';
import { lireCreateursActifs, type Createur } from './createurs';

export function offrirCreateursAvec(c: Collection, actifs: Createur[], hasard: Hasard): string[] {
  const noms: string[] = [];
  while (c.createursAOffrir > 0) {
    const manquants = actifs.filter((cr) => !c.createurs.some((x) => x.code === cr.code));
    const cr = manquants.length ? manquants[Math.min(manquants.length - 1, Math.floor(hasard() * manquants.length))] : null;
    const boosters: Booster[] = (cr ? debloquerCreateur(c, cr, hasard) : null) ?? [ouvrirBooster(c, hasard, 'epique')];
    c.aOuvrir.push({ titre: cr ? `Créateur gagné au classement : ${cr.nom}` : 'Classement : booster épique (tu as déjà tous les créateurs)', source: 'classement', boosters });
    noms.push(cr ? cr.nom : 'un booster épique');
    c.createursAOffrir--;
  }
  return noms;
}

// Avec la liste des créateurs du serveur ; rien si elle ne répond pas (on réessaiera plus tard).
export async function offrirCreateurs(c: Collection, hasard: Hasard = Math.random): Promise<string[]> {
  if (!c.createursAOffrir) return [];
  let actifs: Createur[];
  try { actifs = await lireCreateursActifs(); } catch { return []; }
  return offrirCreateursAvec(c, actifs, hasard);
}
