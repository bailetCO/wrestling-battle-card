// L'équipe de départ de la bêta 2.0 (Corentin, 10/12/2026) : le lien entre les règles (src/moteur/depart-beta.ts)
// et la sauvegarde. Sans affichage. Appelé seulement pour une partie NEUVE de la démo (outils/apercu-jeu/apercu.ts).
import { REGLES } from '../moteur';
import { defautsEquipeDepart, equipeDepartBeta, equipeDepartEnPlace, equipeMondeDepart, monEquipeDepart } from '../moteur/depart-beta';
import { possede, type Collection } from './collection';
import { ID_PERSONNAGE } from './personnage';

/**
 * Donne l'équipe de départ à une partie neuve : les six cartes classiques entrent dans la collection (une de
 * chaque, sans retirer les cartes déjà là), « Mon équipe » et l'équipe du monde sont rangées pareil. Si la liste de
 * la config est fausse, rien n'est fait (la partie démarre comme avant). Rend vrai si l'équipe a été donnée.
 */
export function donnerEquipeDepart(c: Collection): boolean {
  if (defautsEquipeDepart().length) return false;
  const e = equipeDepartBeta();
  for (const id of [e.coach, ...e.lutteurs]) c.exemplaires[id] = Math.max(1, c.exemplaires[id] ?? 0);
  c.equipe = monEquipeDepart(e);
  c.equipeMonde = equipeMondeDepart(ID_PERSONNAGE, e);
  return true;
}

/** La ligne du Hall à la première visite (« ton équipe est prête »), ou '' si l'équipe de départ n'est pas en place. */
export const motEquipeDepart = (c: Collection): string => (equipeDepartEnPlace(c.equipeMonde, (id) => possede(c, id)) ? REGLES.departBeta.message : '');
