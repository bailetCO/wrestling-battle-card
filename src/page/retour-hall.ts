// La porte « Online » du Hall (Corentin, 14/12/2026) : un mode en ligne ouvert depuis la porte ramène au Hall quand on
// en sort (croix, « Retour », fin du combat), pas sur l'île. La règle est dans src/moteur/hall.ts (retourAuHall) ;
// ici, seulement la mémoire de la page (rien n'est sauvegardé : un rechargement reprend le cours normal du jeu).
let depuis = false;
export const noterDepuisHall = (): void => { depuis = true; };
export const oublierDepuisHall = (): void => { depuis = false; };
export const depuisHall = (): boolean => depuis;
