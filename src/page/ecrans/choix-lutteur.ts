// Choisir un lutteur de son équipe avant un combat du monde ouvert (Cocoach devant la Route des Nations, 08/12/2026).
// Une fenêtre par-dessus le monde : les cartes de « Mon équipe », un appui lance le combat. Pas de bouton pour
// refuser : le combat d'un gardien ne se refuse pas.
import { trouverLutteur } from '../../moteur';
import { aMonLutteur } from '../mon-lutteur';
import { ID_PERSONNAGE } from '../personnage';
import { coachDe, equipeDe } from '../mon-equipe';
import { miniMonde, pastilleSkin } from './mon-lutteur';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { S, echap } from './commun';

/**
 * Les lutteurs proposés : Mon lutteur d'abord (Corentin, 10/12/2026 : dans le monde, le joueur peut toujours faire
 * combattre son personnage, avec les chiffres de son niveau), puis ceux de l'équipe ; équipe vide, le coach du joueur.
 */
export function lutteursAuChoix(): string[] {
  const equipe = equipeDe(S.collection), coach = coachDe(S.collection);
  const base = equipe.length ? equipe : coach ? [coach] : [];
  return aMonLutteur(S.collection) && !base.includes(ID_PERSONNAGE) ? [ID_PERSONNAGE, ...base] : base;
}

export function fenetreChoixLutteur(titre: string, texte: string, choisir: (id: string) => void): void {
  const ids = lutteursAuChoix();
  if (ids.length <= 1) return choisir(ids[0] ?? '');
  const f = ouvrirFenetre(`
    <h2>${echap(titre)}</h2>
    <p class="note">${echap(texte)}</p>
    <div class="liste-recrues choix-lutteur">${ids.map((id) => {
      const l = trouverLutteur(id);
      return `<span class="sac-place"><button data-choix-lutteur="${id}" aria-label="Combattre avec ${echap(l.nom)}">${miniMonde(id)}</button>${pastilleSkin(id)}</span>`;
    }).join('')}</div>`);
  f.dataset.choixLutteur = '';
  f.querySelectorAll<HTMLButtonElement>('[data-choix-lutteur]').forEach((b) => b.addEventListener('click', () => { fermerFenetre(); choisir(b.dataset.choixLutteur!); }));
}
