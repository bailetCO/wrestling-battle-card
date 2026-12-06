// Annonces de Darius pour la D1 par équipe et l'entraînement du pôle (04/12/2026, demande de Corentin).
// Chacune n'est montrée qu'une fois (clé notée dans scenesVues, comme les scènes du mode histoire) :
// - D1 : quand les inscriptions d'un championnat sont ouvertes et que le joueur n'est pas inscrit (une fois
//   par championnat) ;
// - pôle : la première fois que le joueur, membre d'un pôle, passe à l'accueil ou ouvre Mon pôle.
// Répliques : src/page/annonces.ts (repliquesD1, repliquesPole).

import { REGLES } from '../../moteur';
import { placesEquipe } from '../mon-equipe';
import { repliquesD1, repliquesPole } from '../annonces';
import { championnatLu, dejaLuChamp, lireChampionnat, moiChamp, phaseChamp } from '../championnat-en-ligne';
import { monPole } from '../clan';
import { tuileVisible } from '../menu';
import { S } from './commun';
import { montrerScene } from './progression';

export const CLE_POLE = 'pole-entrainement';
const cleD1 = (id: string) => `d1-${id}`;

// Rien par-dessus une autre fenêtre, ni pendant un tutoriel ou une partie en ligne.
const libre = () => !S.tuto && S.mode !== 'ligne' && !document.querySelector('.voile, .scene-dialogue, .revelation, .annonce-evt, .blocage-appareil');
const surAccueil = () => ['', '#', '#accueil', '#menu'].includes(location.hash);

// Montre l'annonce de la D1 si c'est le moment. Renvoie vrai si elle est montrée.
function d1Maintenant(): boolean {
  const c = championnatLu();
  if (!c || phaseChamp()?.phase !== 'inscriptions' || moiChamp()?.inscrit) return false;
  if (!tuileVisible(S.collection, 'tournois') || S.collection.scenesVues.includes(cleD1(c.id)) || !libre()) return false;
  montrerScene([cleD1(c.id)], repliquesD1(c.titre, c.finInscriptions, REGLES.equipe.places - placesEquipe(S.collection)));
  return true;
}

export function annoncerD1(): boolean {
  if (d1Maintenant()) return true;
  // Championnat pas encore lu : on le lit, puis on réessaie si le joueur est toujours à l'accueil.
  if (!dejaLuChamp()) void lireChampionnat().then(() => { if (surAccueil()) d1Maintenant(); }).catch(() => undefined);
  return false;
}

// L'entraînement du pôle : une fois, aux membres d'un pôle.
export function annoncerPole(depuisPole = false) {
  if (S.collection.scenesVues.includes(CLE_POLE)) return;
  void monPole().then((pole) => {
    if (!pole || S.collection.scenesVues.includes(CLE_POLE) || !libre()) return;
    if (!depuisPole && !surAccueil()) return;
    montrerScene([CLE_POLE], repliquesPole(Date.now()));
  }).catch(() => undefined);
}
