// Écran d'annonce de l'événement en cours (02/12/2026, demande de Corentin) : montré une seule fois, à
// l'accueil, aux joueurs qui ne sont pas encore allés voir l'onglet ❄ Noël de la Collection. Darius
// présente ce qui est nouveau et ce qu'on peut gagner (Cocoach le taquine), puis : 3 cartes de la
// série Noël à gagner, la quête de la semaine, et « Voir l'événement » (onglet Noël de la Collection).
// Fond : FOND_ANNONCE (fond « Récompenses » en attendant l'illustration de l'événement).

import { EVENEMENT_NOEL } from '../../moteur';
import type { Humeur, Personnage } from '../dialogues';
import { PERSONNAGES } from '../dialogues';
import { faceCarte } from '../carte';
import { jourDe } from '../club';
import { sauver } from '../collection';
import { annonceAMontrer, cartesNoelDevoilees, noterAnnonceVue, queteNoelDu, texteRecompenseNoel } from '../noel';
import { boutiqueNoelOuverte } from '../noel-en-ligne';
import { portraitPersonnage } from '../portrait';
import { blocQueteNoel } from './collection';
import { S, echap } from './commun';
import { puissanceDe } from './filtres';

const IMG = import.meta.env?.BASE_URL ?? './';
// Fond de l'écran : l'illustration de l'événement quand elle sera livrée (ui/fonds/evenement-noel.webp).
export const FOND_ANNONCE = 'ui/fonds/recompenses.webp';

interface Ligne { qui: Personnage; humeur: Humeur; texte: string }

// Les répliques, avec ce qui est vrai aujourd'hui (quête de la semaine, boutique ouverte ou non).
export function repliquesNoel(jour: string, boutique: boolean): Ligne[] {
  const q = queteNoelDu(jour);
  const fin = new Date(`${EVENEMENT_NOEL.fin}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
  const l: Ligne[] = [
    { qui: 'darius', humeur: 'content', texte: `Coach ! L'arène s'est habillée pour Noël. Jusqu'au ${fin}, il y a de quoi gagner : écoute bien.` },
    { qui: 'darius', humeur: 'malin', texte: 'Nouveau : la série Noël. Les créateurs du jeu en version Noël, en Champions du Monde, dans un nouvel onglet de ta Collection.' },
    { qui: 'darius', humeur: 'content', texte: 'Et le style Noël : de la neige qui tombe et le badge du père Noël, à poser sur la carte de ton choix. Elle le garde pour toujours.' },
    { qui: 'cocoach', humeur: 'arrogant', texte: 'Ma carte de Noël est la plus belle de la série. Essaie de l\'avoir, pour voir.' },
  ];
  if (q) l.push({ qui: 'darius', humeur: 'malin', texte: `Chaque semaine, une quête de Noël. Cette semaine : « ${q.titre} ». À la clé : ${texteRecompenseNoel(q.recompense)}.` });
  l.push({ qui: 'darius', humeur: 'content', texte: `${boutique ? 'La boutique de Noël est ouverte : styles et cartes Noël contre tes pièces. ' : ''}Et le 24 décembre, un booster de Noël t'attend en cadeau. Allez, au travail !` });
  return l;
}

const bulle = (r: Ligne) => `
  <div class="replique r-${r.qui}">
    <div class="replique-portrait">${portraitPersonnage(r.qui, r.humeur, true)}</div>
    <div class="replique-bulle"><b>${PERSONNAGES[r.qui].nom}</b><p>${echap(r.texte)}</p></div>
  </div>`;

// Montre l'écran s'il le faut. Renvoie vrai s'il est montré.
export function annonceEvenement(): boolean {
  const c = S.collection;
  if (!annonceAMontrer(c, jourDe()) || document.querySelector('.voile, .scene-dialogue, .revelation, .annonce-evt')) return false;
  noterAnnonceVue(c, 'evt-noel'); // une seule fois, même si le joueur ferme sans regarder
  sauver(c);
  const el = document.createElement('div');
  el.className = 'annonce-evt';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', 'Événement de Noël');
  el.style.setProperty('--fond-annonce', `url(${IMG}${FOND_ANNONCE})`);
  const cartes = cartesNoelDevoilees(jourDe()).slice(0, 3).map((d) => `<div class="ae-carte">${faceCarte(d, 'champion', { mini: true, puissance: puissanceDe(d, 'champion') })}</div>`).join('');
  const rendre = (boutique: boolean) => {
    const haut = el.scrollTop;
    el.innerHTML = `
      <div class="ae-cadre">
        <header class="ae-tete"><img src="${IMG}ui/noel/serie-noel.webp" alt=""><div><small>Événement · jusqu'au 24 décembre</small><h2 class="wbc-o">Noël sur le tapis</h2></div></header>
        <div class="scene-bulles ae-bulles">${repliquesNoel(jourDe(), boutique).map(bulle).join('')}</div>
        <h3 class="ae-sous-titre">À gagner : les cartes de la série Noël</h3>
        <div class="ae-cartes">${cartes}</div>
        ${blocQueteNoel()}
        <div class="ae-boutons">
          <a class="principal lien-bouton" href="#collection-noel" data-voir-evt>Voir l'événement</a>
          <button class="lien" data-plus-tard>Plus tard</button>
        </div>
      </div>`;
    el.querySelector('[data-voir-evt]')!.addEventListener('click', () => el.remove());
    el.querySelector('[data-plus-tard]')!.addEventListener('click', () => el.remove());
    el.scrollTop = haut;
  };
  rendre(false);
  document.body.append(el);
  (el.querySelector('[data-voir-evt]') as HTMLElement | null)?.focus({ preventScroll: true });
  el.scrollTop = 0; // on commence par le titre et Darius
  // La boutique de Noël : réplique ajoutée si l'administrateur l'a ouverte.
  void boutiqueNoelOuverte().then((ouverte) => { if (ouverte && el.isConnected) rendre(true); });
  return true;
}
