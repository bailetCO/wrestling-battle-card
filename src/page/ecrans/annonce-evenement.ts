// Écran d'annonce de l'événement en cours (02/12/2026, demande de Corentin) : montré une seule fois, à
// l'accueil, aux joueurs qui ne sont pas encore allés voir l'onglet ❄ Noël de la Collection. Darius
// présente ce qui est nouveau et ce qu'on peut gagner (Cocoach le taquine), puis : 3 cartes de la
// série Noël à gagner, la quête de la semaine, et « Voir l'événement » (onglet Noël de la Collection).
// Illustrations de Corentin (02/12/2026) : fond de l'arène de Noël, bannière de Darius et Cocoach en
// tenue de Noël, portraits de Noël des bulles (PORTRAITS_NOEL dans portrait.ts).

import { PERSONNAGES } from '../dialogues';
import { faceCarte } from '../carte';
import { jourDe } from '../club';
import { sauver } from '../collection';
import { annonceAMontrer, cartesNoelDevoilees, noterAnnonceVue } from '../noel';
import { repliquesBeach, repliquesNemea, repliquesNoel, type Ligne } from '../annonces';
import { annonceBeachAMontrer, cartesBeachVisibles } from '../beach';
import { badgeBeach } from '../carte-serie';
import { CARTES_MARQUES, EVENEMENT_NEMEA } from '../../moteur';
import { annonceNemeaAMontrer, quetesDeCarte } from '../marques';
import { boutiqueNoelOuverte } from '../noel-en-ligne';
import { portraitPersonnage } from '../portrait';
import { blocQueteNoel } from './collection';
import { convertirJetons } from '../noel';
import { annoncer } from './progression';
import { donnerObjetsNoel } from '../objets-noel';
import { donnerObjetsNemea } from '../objets-nemea';
import { mentionPub } from '../stats-marques';
import { annoncerObjetsNouveaux } from './objets';
import { S, echap } from './commun';
import { puissanceDe } from './filtres';

const IMG = import.meta.env?.BASE_URL ?? './';
export const FOND_ANNONCE = 'ui/fonds/evenement-noel.webp';
export const BANNIERE_ANNONCE = 'ui/evenements/annonce-noel.webp';

const bulle = (r: Ligne) => `
  <div class="replique r-${r.qui}">
    <div class="replique-portrait">${portraitPersonnage(r.qui, r.humeur, true)}</div>
    <div class="replique-bulle"><b>${PERSONNAGES[r.qui].nom}</b><p>${echap(r.texte)}</p></div>
  </div>`;

// Montre l'écran s'il le faut. Renvoie vrai s'il est montré.
export function annonceEvenement(): boolean {
  const c = S.collection;
  // Fin de l'événement (0.95.0) : les jetons de Noël qui restent deviennent des pièces, une seule fois.
  const pieces = convertirJetons(c, jourDe());
  if (pieces) { sauver(c); annoncer(`+${pieces} pièces`, '#boutique', 'L\'événement de Noël est fini : tes jetons restants sont devenus des pièces.'); }
  // Objets de lutteur (05/12/2026) : ceux des récompenses déjà réussies, puis la fenêtre « Nouvel objet ! ».
  if (donnerObjetsNoel(c, jourDe()).length + donnerObjetsNemea(c, jourDe()).length) sauver(c);
  if (annoncerObjetsNouveaux()) return true;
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
        <img class="ae-banniere" src="${IMG}${BANNIERE_ANNONCE}" alt="Darius et Cocoach en tenue de Noël" decoding="async">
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

// Annonce de l'événement Nemea (05/12/2026) : une seule fois, pendant l'événement, comme celle de Noël (et jamais en
// même temps). Fond : la salle de compétition (ui/fonds/arene.webp) ; bannière : le fond de chargement de Cocoach.
export function annonceNemea(): boolean {
  const c = S.collection;
  if (!annonceNemeaAMontrer(c.scenesVues, !!c.coach, c.histoire.etape, jourDe()) || document.querySelector('.voile, .scene-dialogue, .revelation, .annonce-evt')) return false;
  noterAnnonceVue(c, 'evt-nemea');
  sauver(c);
  const el = document.createElement('div');
  el.className = 'annonce-evt';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', 'Événement Nemea');
  el.style.setProperty('--fond-annonce', `url(${IMG}ui/fonds/arene.webp)`);
  const fin = new Date(`${EVENEMENT_NEMEA.fin}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).replace(/^1 /, '1er ');
  const cartes = CARTES_MARQUES.map((d) => `<div class="ae-carte">${faceCarte(d, 'epique', { mini: true, puissance: puissanceDe(d, 'epique') })}<small>${quetesDeCarte(c, d.id).length} quêtes</small></div>`).join('');
  el.innerHTML = `
    <div class="ae-cadre">
      <header class="ae-tete"><img src="${IMG}marques/nemea-logo.webp" alt=""><div><small>Événement · jusqu'au ${fin}</small><h2 class="wbc-o">Marques &amp; Sponsors : Nemea</h2>${mentionPub('nemea')}</div></header>
      <img class="ae-banniere" src="${IMG}ui/evenements/nemea-duo.webp" alt="Marwan et Johnny, fondateurs de Nemea, ouvrent le rideau du stand" decoding="async">
      <div class="scene-bulles ae-bulles">${repliquesNemea().map(bulle).join('')}</div>
      <h3 class="ae-sous-titre">À gagner : les 2 cartes Nemea</h3>
      <div class="ae-cartes">${cartes}</div>
      <div class="ae-boutons">
        <a class="principal lien-bouton" href="#collection" data-voir-evt>Voir l'événement</a>
        <button class="lien" data-plus-tard>Plus tard</button>
      </div>
    </div>`;
  el.querySelector('[data-voir-evt]')!.addEventListener('click', () => el.remove());
  el.querySelector('[data-plus-tard]')!.addEventListener('click', () => el.remove());
  document.body.append(el);
  el.scrollTop = 0;
  return true;
}

// Annonce de l'événement Beach Wrestling Summer (07/12/2026) : une seule fois, pendant l'événement, comme celle de Nemea
// (jamais en même temps). Fond : l'arène de plage au coucher du soleil (ui/fonds/evenement-beach.webp, peinte le
// 08/12/2026) ; à gagner : une carte de chaque rareté.
export function annonceBeach(): boolean {
  const c = S.collection;
  if (!annonceBeachAMontrer(c.scenesVues, !!c.coach, c.histoire.etape, jourDe()) || document.querySelector('.voile, .scene-dialogue, .revelation, .annonce-evt')) return false;
  noterAnnonceVue(c, 'evt-beach');
  sauver(c);
  const el = document.createElement('div');
  el.className = 'annonce-evt annonce-beach';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', 'Événement Beach Wrestling Summer');
  el.style.setProperty('--fond-annonce', `url(${IMG}ui/fonds/evenement-beach.webp)`);
  const visibles = cartesBeachVisibles(jourDe());
  const choix = (['rare', 'epique', 'champion'] as const).map((r) => visibles.find((d) => d.rarete === r)).filter((d) => !!d);
  const cartes = choix.map((d) => `<div class="ae-carte">${faceCarte(d, d.rarete, { mini: true, puissance: puissanceDe(d, d.rarete) })}</div>`).join('');
  el.innerHTML = `
    <div class="ae-cadre">
      <header class="ae-tete"><img src="${badgeBeach()}" alt=""><div><small>Événement · Summer Collection</small><h2 class="wbc-o">Beach Wrestling Summer</h2></div></header>
      <div class="scene-bulles ae-bulles">${repliquesBeach().map(bulle).join('')}</div>
      <h3 class="ae-sous-titre">À gagner : les cartes Beach</h3>
      <div class="ae-cartes">${cartes}</div>
      <div class="ae-boutons">
        <a class="principal lien-bouton" href="#collection" data-voir-evt>Voir l'événement</a>
        <button class="lien" data-plus-tard>Plus tard</button>
      </div>
    </div>`;
  el.querySelector('[data-voir-evt]')!.addEventListener('click', () => el.remove());
  el.querySelector('[data-plus-tard]')!.addEventListener('click', () => el.remove());
  document.body.append(el);
  el.scrollTop = 0;
  return true;
}
