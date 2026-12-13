// Les objets rares du Sac (Corentin, 10/12/2026 ; règles : src/moteur/objets-rares.ts, objets-collection.ts).
// Deux parties, clairement à part (QCM du 10/12/2026) : « À échanger chez Ludo » (Exploration, Combats : la
// progression « Exploration 3 / 4 · Combats 1 / 4 », puis leurs objets), et la « Collection souvenir » (Quêtes des
// personnages, Événements : Ludo ne les prend pas, ils n'occupent aucune place). Pour chaque catégorie : combien le
// Sac en porte, la phrase « où en trouver », puis ses objets.
import { REGLES, compteEchange, echangeablesDuSac, estObjetQuete, iconeObjetCollection, manqueAuSac, nomObjetCollection, progressionEchange, sacParCategorie, souvenirsDuSac, texteLudo, type EtatObjetsCollection, type RangCategorie } from '../../moteur';
import { icone } from './icones';
import { echap } from './commun';

// Pictogrammes provisoires, dessinés en code (en attendant une icône peinte par catégorie).
const PICTOS: Record<string, string> = {
  exploration: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>', // une boussole
  combats: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/><path d="M12 3.5v3M12 17.5v3"/>', // un tapis de lutte
  quetes: '<path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5h-7l-4.5 3.5v-3.5H5A1.5 1.5 0 0 1 3.5 15V7A1.5 1.5 0 0 1 5 5.5z"/><path d="M12 8.5v3.5M12 14.2v.3"/>', // une bulle « ! »
  evenements: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>', // une étoile
};
/** Le pictogramme d'une catégorie (aussi pour l'écran de choix de Ludo). */
export const pictoCategorie = (id: string) => `<svg class="sr-picto" viewBox="0 0 24 24" aria-hidden="true">${PICTOS[id] ?? PICTOS.exploration}</svg>`;

// Les objets d'une catégorie, les doubles regroupés (« ×2 »).
function lignes(objets: string[]): string {
  const sortes = [...new Set(objets)];
  return sortes.map((x) => { const n = objets.filter((y) => y === x).length; return `<li>${icone(iconeObjetCollection(x), 'obj-ico')}<span><b>${echap(nomObjetCollection(x))}</b>${n > 1 ? `<small>×${n}</small>` : ''}</span></li>`; }).join('');
}

const section = (c: RangCategorie, compte: string) => `<section class="sr-cat sr-${c.id}${c.objets.length ? '' : ' vide'}" data-sac-categorie="${c.id}">
      <h4>${pictoCategorie(c.id)}<span>${echap(c.nom)}</span><b aria-label="${c.objets.length} dans le Sac">${compte}</b></h4>
      <p class="sr-ou">${echap(c.ou)}</p>
      ${c.objets.length ? `<ul class="sac-trouvailles">${lignes(c.objets)}</ul>` : ''}
    </section>`;

/** La partie « Objets rares » de la fenêtre du Sac. */
export function htmlObjetsRares(e: EtatObjetsCollection): string {
  const max = REGLES.collectionObjets.sac, manque = manqueAuSac(e), quete = e.sac.filter(estObjetQuete);
  const rangs = sacParCategorie(e), compte = compteEchange(e), accepte = (id: string) => compte.some((c) => c.id === id);
  const souvenirs = souvenirsDuSac(e).length, auCoffre = compte.reduce((t, c) => t + c.auCoffre, 0);
  return `
    <h3 class="sac-titre">Objets rares</h3>
    ${quete.length ? `<ul class="sac-trouvailles">${quete.map((x) => `<li class="quete">${icone(iconeObjetCollection(x), 'obj-ico')}<span><b>${echap(nomObjetCollection(x))}</b><small>À rapporter à la Maman de Coco</small></span></li>`).join('')}</ul>` : ''}
    <div class="sr-bloc sr-echange${manque ? '' : ' pret'}" data-sac-ludo>
      <h4 class="sr-bloc-titre">${echap(texteLudo('sacEchange'))}</h4>
      <p class="sr-prog" data-sac-progression>${echap(progressionEchange(e))}</p>
      <div class="sr-jauges">${compte.map((c) => { const n = Math.min(c.objets.length, c.faut); return `<div class="sr-jauge sr-${c.id}" role="img" aria-label="${echap(c.nom)} : ${n} sur ${c.faut}">${Array.from({ length: c.faut }, (_, i) => `<i${i < n ? ' class="plein"' : ''}></i>`).join('')}</div>`; }).join('')}</div>
      <small>${echap(manque ? texteLudo('sacRegle') : texteLudo('sacPret'))}</small>
      ${auCoffre ? `<small data-sac-coffre>${echap(auCoffre === 1 ? texteLudo('sacCoffreUn') : texteLudo('sacCoffre', { coffre: auCoffre }))}</small>` : ''}
      <small data-sac-places>${echap(texteLudo('sacPlaces', { a: echangeablesDuSac(e).length, max }))}</small>
      ${rangs.filter((c) => accepte(c.id)).map((c) => section(c, `${c.objets.length}`)).join('')}
    </div>
    <div class="sr-bloc sr-souvenirs" data-sac-souvenirs>
      <h4 class="sr-bloc-titre">${echap(texteLudo('souvenirs'))} <b>${souvenirs}</b></h4>
      <small>${echap(texteLudo('souvenirsNote'))}</small>
      ${rangs.filter((c) => !accepte(c.id)).map((c) => section(c, `${c.objets.length}`)).join('')}
    </div>`;
}
