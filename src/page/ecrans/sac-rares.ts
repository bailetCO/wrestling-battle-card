// Les objets rares du Sac, rangés par catégorie (Corentin, 10/12/2026 ; règles : src/moteur/objets-rares.ts).
// Pour chaque catégorie (Exploration, Combats, Quêtes des personnages, Événements) : combien le Sac en porte, la
// phrase « où en trouver », puis ses objets. En tête : la progression vers l'échange avec Ludo, le brocanteur.
import { REGLES, collectionDuSac, estObjetQuete, iconeObjetCollection, manqueAuSac, nomObjetCollection, sacParCategorie, type EtatObjetsCollection } from '../../moteur';
import { icone } from './icones';
import { echap } from './commun';

// Pictogrammes provisoires, dessinés en code (en attendant une icône peinte par catégorie).
const PICTOS: Record<string, string> = {
  exploration: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>', // une boussole
  combats: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/><path d="M12 3.5v3M12 17.5v3"/>', // un tapis de lutte
  quetes: '<path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5h-7l-4.5 3.5v-3.5H5A1.5 1.5 0 0 1 3.5 15V7A1.5 1.5 0 0 1 5 5.5z"/><path d="M12 8.5v3.5M12 14.2v.3"/>', // une bulle « ! »
  evenements: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>', // une étoile
};
const picto = (id: string) => `<svg class="sr-picto" viewBox="0 0 24 24" aria-hidden="true">${PICTOS[id] ?? PICTOS.exploration}</svg>`;

// Les objets d'une catégorie, les doubles regroupés (« ×2 »).
function lignes(objets: string[]): string {
  const sortes = [...new Set(objets)];
  return sortes.map((x) => { const n = objets.filter((y) => y === x).length; return `<li>${icone(iconeObjetCollection(x), 'obj-ico')}<span><b>${echap(nomObjetCollection(x))}</b>${n > 1 ? `<small>×${n}</small>` : ''}</span></li>`; }).join('');
}

/** La partie « Objets rares » de la fenêtre du Sac. */
export function htmlObjetsRares(e: EtatObjetsCollection): string {
  const max = REGLES.collectionObjets.sac, n = collectionDuSac(e).length, manque = manqueAuSac(e), quete = e.sac.filter(estObjetQuete);
  const rangs = sacParCategorie(e), cases = rangs.flatMap((c) => c.objets.map(() => c.id));
  return `
    <h3 class="sac-titre">Objets rares</h3>
    <div class="sr-ludo${manque ? '' : ' pret'}" data-sac-ludo>
      <p><b>${n} / ${max}</b> ${manque ? `Encore ${manque} pour l’échange avec Ludo, le brocanteur.` : 'Ton Sac est plein : va voir Ludo, le brocanteur !'}</p>
      <div class="sr-cases" role="img" aria-label="${n} objets rares sur ${max}">${Array.from({ length: max }, (_, i) => `<i${cases[i] ? ` class="sr-${cases[i]}"` : ''}></i>`).join('')}</div>
      <small>Les objets rares ne servent pas en combat. Sac plein : Ludo les échange contre quatre objets utilisables de niveau III.</small>
    </div>
    ${quete.length ? `<ul class="sac-trouvailles">${quete.map((x) => `<li class="quete">${icone(iconeObjetCollection(x), 'obj-ico')}<span><b>${echap(nomObjetCollection(x))}</b><small>À rapporter à la Maman de Coco</small></span></li>`).join('')}</ul>` : ''}
    ${rangs.map((c) => `<section class="sr-cat sr-${c.id}${c.objets.length ? '' : ' vide'}" data-sac-categorie="${c.id}">
      <h4>${picto(c.id)}<span>${echap(c.nom)}</span><b aria-label="${c.objets.length} dans le Sac">${c.objets.length}</b></h4>
      <p class="sr-ou">${echap(c.ou)}</p>
      ${c.objets.length ? `<ul class="sac-trouvailles">${lignes(c.objets)}</ul>` : ''}
    </section>`).join('')}`;
}
