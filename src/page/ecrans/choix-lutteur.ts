// Choisir un lutteur de son équipe avant un combat du monde ouvert (Cocoach devant la Route des Nations, 08/12/2026).
// Une fenêtre par-dessus le monde : Mon lutteur et les Lutteurs de l'équipe du monde, un appui lance le combat. Pas de bouton pour
// refuser : le combat d'un gardien ne se refuse pas.
import { trouverLutteur } from '../../moteur';
import { lutteursDuMonde } from '../equipe-monde';
import { coachDe } from '../mon-equipe';
import { miniMonde, pastilleSkin } from './mon-lutteur';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { S, echap } from './commun';

/**
 * Les lutteurs proposés (cartes à niveaux, Corentin, 10/12/2026) : Mon lutteur en tête, puis les Lutteurs de l'équipe
 * du monde ; le Coach ne lutte pas. Sans lutteur ni équipe du monde : le coach de « Mon équipe », comme avant.
 */
export function lutteursAuChoix(): string[] {
  const ids = lutteursDuMonde(S.collection), coach = coachDe(S.collection);
  return ids.length ? ids : coach ? [coach] : [];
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
