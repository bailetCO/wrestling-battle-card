// Choisir un lutteur de son équipe avant un combat du monde ouvert (Cocoach devant la Route des Nations, 08/12/2026).
// Une fenêtre par-dessus le monde : les cartes de « Mon équipe », un appui lance le combat. Pas de bouton pour
// refuser : le combat d'un gardien ne se refuse pas.
import { trouverLutteur } from '../../moteur';
import { NOM_RARETE } from '../carte';
import { coachDe, equipeDe } from '../mon-equipe';
import { niveauDe } from './accueil';
import { miniCarteLutteur } from './club';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { S, echap } from './commun';

/** Les lutteurs proposés : ceux de l'équipe ; équipe vide, le coach du joueur. */
export function lutteursAuChoix(): string[] {
  const equipe = equipeDe(S.collection), coach = coachDe(S.collection);
  return equipe.length ? equipe : coach ? [coach] : [];
}

export function fenetreChoixLutteur(titre: string, texte: string, choisir: (id: string) => void): void {
  const ids = lutteursAuChoix();
  if (ids.length <= 1) return choisir(ids[0] ?? '');
  const f = ouvrirFenetre(`
    <h2>${echap(titre)}</h2>
    <p class="note">${echap(texte)}</p>
    <div class="liste-recrues choix-lutteur">${ids.map((id) => {
      const l = trouverLutteur(id);
      return `<button data-choix-lutteur="${id}" aria-label="Combattre avec ${echap(l.nom)}">${miniCarteLutteur(l, `${echap(l.origine)} · ${NOM_RARETE[niveauDe(id)]}`, '', niveauDe(id))}</button>`;
    }).join('')}</div>`);
  f.dataset.choixLutteur = '';
  f.querySelectorAll<HTMLButtonElement>('[data-choix-lutteur]').forEach((b) => b.addEventListener('click', () => { fermerFenetre(); choisir(b.dataset.choixLutteur!); }));
}
