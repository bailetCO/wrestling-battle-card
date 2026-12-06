// Premier combat d'un nouveau joueur (06/12/2026, demande de Corentin : les 5 premières minutes doivent être
// fluides). Darius cherche du renfort : un de ses lutteurs s'est blessé. Le joueur prend un lutteur de son
// équipe (une carte Créateur tirée au hasard) et joue UNE période contre le sparring-partner de la salle,
// guidé à chaque tour par Darius. Tous les tours sont écrits à l'avance (choix de l'adversaire et conseil),
// et les tests vérifient que le joueur gagne toujours en suivant les conseils. Sans affichage.

import { ACTIONS, LUTTEURS, REGLES, trouverLutteur, type Choix, type DefLutteur, type Famille, type IdAction } from '../moteur';
import { etapeArene } from './arene';
import { ILLUSTRATIONS_CLASSIQUE } from './illustrations-createurs';
import { nouvelleCollection } from './collection';
import type { EtapeGuidee } from './aide';
import type { Ligne } from './annonces';

const P = REGLES.premierCombat;

// Famille qui bat chaque famille jouée par l'adversaire (l'attaque bat la feinte, la défense bat l'attaque,
// la feinte bat la défense).
const PARADE: Partial<Record<Famille, Famille>> = { attaque: 'defense', defense: 'feinte', feinte: 'attaque' };

// Action « de base » d'une famille (hors spéciale) dans un jeu d'actions, la moins chère d'abord.
function actionDe(def: DefLutteur, famille: Famille): IdAction | null {
  const ids = def.actions.filter((a) => ACTIONS[a].famille === famille);
  return ids.sort((a, b) => ACTIONS[a].cout - ACTIONS[b].cout)[0] ?? null;
}

const familles = (def: DefLutteur) => (['attaque', 'defense', 'feinte'] as Famille[]).every((f) => actionDe(def, f));

// L'équipe de Darius : les cartes Créateur de la collection Classique qui ont une attaque, une défense et une
// feinte (pour que chaque conseil soit jouable).
export function equipeDarius(): string[] {
  return Object.keys(ILLUSTRATIONS_CLASSIQUE).filter((id) => {
    try { return familles(trouverLutteur(id)); } catch { return false; }
  });
}

// Le sparring-partner : le premier adversaire de la Carrière s'il a une attaque, une défense et une feinte ;
// sinon la première carte commune qui les a (les choix écrits à l'avance doivent être dans son jeu).
export function sparringDarius(): string {
  const premier = etapeArene(nouvelleCollection()).adversaire;
  if (premier && familles(trouverLutteur(premier))) return premier;
  return LUTTEURS.find((l) => l.rarete === 'commune' && familles(l))!.id;
}

// Un lutteur de l'équipe, tiré avec le hasard du jeu (tirage entre 0 et 1).
export const lutteurRenfort = (tirage: number): string => {
  const eq = equipeDarius();
  return eq[Math.min(eq.length - 1, Math.floor(tirage * eq.length))];
};

const nomAction = (id: IdAction) => ACTIONS[id].nom;

// Les tours guidés de la période : l'adversaire suit P.familles, le conseil est l'action du joueur qui la bat.
export function etapesPremierCombat(idMoi: string, idAdversaire: string): EtapeGuidee[] {
  const moi = trouverLutteur(idMoi);
  const adv = trouverLutteur(idAdversaire);
  const prenom = adv.nom.split(' ')[0];
  return P.familles.map((f, i) => {
    const jouee = actionDe(adv, f)!;
    const conseil = actionDe(moi, PARADE[f]!)!;
    const ordi: Choix = { action: jouee };
    const nom = `<b>${nomAction(conseil)}</b>`;
    const debut = i === 0 ? `${prenom} va attaquer (dans un vrai combat, tu ne verras pas son choix). ` : '';
    const texte = f === 'attaque'
      ? `${debut || `${prenom} attaque. `}La <b>Défense bloque l'Attaque</b> : choisis ${nom}.`
      : f === 'defense'
        ? `Il se met en défense. La <b>Feinte bat la Défense</b> : choisis ${nom}.`
        : `Il tente une feinte. L'<b>Attaque bat la Feinte</b> : attaque avec ${nom} !`;
    return { ordi, conseil: { action: conseil, speciale: false }, texte };
  });
}

// Fonds d'écran des deux scènes (public/ui/fonds/) : la salle de Darius, puis l'illustration
// « Tu as de l'avenir » (salle → club → pôle, générée par Corentin le 06/12/2026).
export const FOND_RENFORT = 'entrainement';
export const FOND_AVENIR = 'avenir';

// Les deux scènes de Darius, avant et après la période.
export function sceneRenfort(idMoi: string): Ligne[] {
  const nom = trouverLutteur(idMoi).nom;
  return [
    { qui: 'darius', humeur: 'content', texte: 'Bienvenue, Coach ! Tu tombes bien : un de mes lutteurs s\'est blessé à l\'entraînement, et il me manque du renfort dans ma salle.' },
    { qui: 'darius', humeur: 'malin', texte: `Prends ${nom} et fais une période contre mon sparring-partner. Je te guide, tour par tour.` },
  ];
}

// Après la période (06/12/2026, Corentin) : la carte prêtée n'est pas donnée. Darius explique comment la gagner :
// trouver le code du créateur sur son Instagram, puis le battre dans la tuile Challenges.
export function sceneAvenir(idPrete: string): Ligne[] {
  const nom = trouverLutteur(idPrete).nom;
  return [
    { qui: 'darius', humeur: 'vainqueur', texte: 'Quelle période ! Tu as le sens du tapis, Coach.' },
    { qui: 'darius', humeur: 'malin', texte: `${nom} retourne dans mon équipe : c'est la carte d'un Créateur. Tu la veux ? Trouve son code sur son Instagram, puis bats-le dans la tuile « Challenges » dès qu'elle s'ouvre.` },
    { qui: 'darius', humeur: 'content', texte: 'Je le vois : tu as de l\'avenir. Ouvre ta salle, puis un club, puis un pôle. Je t\'aiderai à chaque étape.' },
  ];
}
