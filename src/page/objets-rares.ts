// Les objets rares gagnés en combat et aux événements du monde ouvert (Corentin, 10/12/2026 ; règles :
// src/moteur/objets-rares.ts). Ici : on les range dans le Sac du joueur et on rend la phrase à lui montrer.
import { estSouvenir, gagnerObjetRareCombat, gagnerObjetRareEvenement, nomObjetCollection, nouveauxObjetsCollection, type GainObjetRare, type SourceEvenement } from '../moteur';
import type { Collection } from './collection';

function ranger(c: Collection, r: GainObjetRare | null): string {
  if (!r) return '';
  c.objetsCollection = r.etat;
  return ` Objet rare gagné : « ${nomObjetCollection(r.objet)} », rangé dans ${estSouvenir(r.objet) ? 'ta Collection souvenir (dans ton Sac)' : 'ton Sac'}.${r.versCoffre.length ? ' Ton Sac était plein : le plus ancien part au coffre-fort de ta maison.' : ''}`;
}
/** Victoire contre un lutteur du monde : l'objet rare du jour, s'il en reste un à gagner. Rend la phrase (ou rien). */
export const objetRareCombat = (c: Collection, jour: string, hasard: () => number): string =>
  ranger(c, gagnerObjetRareCombat(c.objetsCollection ?? nouveauxObjetsCollection(), jour, hasard));
/** Un événement terminé (Toto, le Coureur, le bunker) : son objet rare. Rend la phrase. */
export const objetRareEvenement = (c: Collection, source: SourceEvenement): string =>
  ranger(c, gagnerObjetRareEvenement(c.objetsCollection ?? nouveauxObjetsCollection(), source));
