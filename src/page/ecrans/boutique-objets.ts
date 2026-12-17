// Boutique « Objets de lutteur » (Corentin, 06/12/2026), dans la Boutique : un onglet par collection d'objets.
// - Classique (toute l'année) : les objets du jour en pièces (3, ou 6 avec le Pass Lutteur), un achat par objet.
// - Nemea : le stand pendant l'événement Nemea (aperçu administrateur avant), puis l'objet Nemea du week-end
//   les week-ends de retour.
// - Noël : les objets en jetons de Noël, pendant l'événement, quand le Marché de Noël est ouvert.
// Un onglet n'est actif que pendant son événement. Logique : src/page/boutique-objets.ts, objets-nemea.ts,
// objets-noel.ts ; chiffres : REGLES.objets.boutique, EVENEMENT_NEMEA.objets, EVENEMENT_NOEL.objets.

import { EVENEMENT_NEMEA, EVENEMENT_NOEL, REGLES } from '../../moteur';
import { acheterObjetClassique, objetClassiquePris, objetsDuJour, prixObjetClassique } from '../boutique-objets';
import { sauver } from '../collection';
import { estAdmin } from '../dev';
import { evenementNemeaEnCours } from '../marques';
import { evenementNoelEnCours, jetonsDe } from '../noel';
import { boutiqueNoelOuverte } from '../noel-en-ligne';
import { effetObjet, nbObjets, nomObjet, reglesSerie, reglesSerieNemea } from '../objets';
import { acheterEditionNemea, acheterObjetStand, afficheNemea, editionNemeaOuverte, editionNemeaPrise, objetsAuStand, prixEditionNemea, prixObjetNemea } from '../objets-nemea';
import { versionApercu } from '../canal';
import { STAND_YALOUZ, acheterObjetYalouz, objetsYalouz, prixObjetYalouz, standYalouzOuvert } from '../stand-yalouz';
import { acheterObjetMarche, objetsAuMarche, prixObjetMarche } from '../objets-noel';
import { passActif } from '../pass';
import { S, echap } from './commun';
import { icone } from './icones';
import { JETON } from './marche-noel';
import { iconeObjet } from './objets';
import { marqueDuStand, mentionPub } from '../stats-marques';
import { noterAchatStand, noterVisiteStand } from './stats';

export type OngletObjets = 'classique' | 'nemea' | 'noel' | 'yalouz';
let onglet: OngletObjets = 'classique';
// Choisir l'onglet affiché (ex. bouton « Voir » du Marché de Noël, lien du stand Nemea dans la Collection).
export const choisirOngletObjets = (o: OngletObjets) => { onglet = o; };

const dateCourte = (j: string) => new Date(`${j}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).replace(/^1 /, '1er ');
const PIECE = icone('piece', 'prix-ico');

// Stand Nemea ouvert (pendant l'événement, ou aperçu de l'administrateur avant).
// L'onglet Nemea : le stand pendant l'événement, l'édition limitée après (prix doublé, objets en rupture), sinon
// l'aperçu du stand pour l'administrateur avant l'événement. Rien : onglet fermé.
export function modeNemea(jour: string): 'stand' | 'edition' | null {
  if (evenementNemeaEnCours(jour)) return 'stand';
  if (editionNemeaOuverte(jour, versionApercu)) return 'edition';
  return jour < EVENEMENT_NEMEA.debut && estAdmin() ? 'stand' : null;
}
const standNemea = (jour: string) => modeNemea(jour) === 'stand';
// Un onglet est actif seulement pendant son événement.
export function ongletActif(o: OngletObjets, jour: string): boolean {
  if (o === 'classique') return true;
  if (o === 'nemea') return modeNemea(jour) !== null;
  if (o === 'yalouz') return standYalouzOuvert(jour, versionApercu);
  return evenementNoelEnCours(jour);
}

const ligne = (id: string, bouton: string) => `<div class="obj-ligne">${iconeObjet(id)}<div><b>${nomObjet(id)}${nbObjets(S.collection, id) ? ` <small>×${nbObjets(S.collection, id)}</small>` : ''}</b><small>${effetObjet(id)}</small></div>${bouton}</div>`;
const boutonPieces = (prix: number, attr: string, pris: boolean) => {
  if (pris) return '<button class="secondaire petit-bouton" disabled>Acheté</button>';
  const ok = S.collection.dollars >= prix;
  return `<button class="achat petit-bouton${ok ? '' : ' attenue'}" ${attr} ${ok ? '' : 'disabled'}>${prix} ${PIECE}</button>`;
};

function contenuClassique(jour: string): string {
  const pass = passActif(S.collection);
  const B = REGLES.objets.boutique;
  const lignes = objetsDuJour(jour, pass).map((id) => ligne(id, boutonPieces(prixObjetClassique(id)!, `data-objet-classique="${id}"`, objetClassiquePris(S.collection, jour, id)))).join('');
  return `<p class="note">${pass ? `Pass Lutteur : ${B.parJourPass} objets aujourd'hui.` : `${B.parJour} objets aujourd'hui, ${B.parJourPass} avec le <a class="lien" href="#pass">Pass Lutteur</a>.`} Chacun s'achète une fois. Nouveaux objets demain. Les objets III se gagnent avec les événements.</p>
    <div class="obj-choix">${lignes}</div>`;
}

function contenuNemea(jour: string): string {
  if (standNemea(jour)) {
    const avant = jour < EVENEMENT_NEMEA.debut;
    const lignes = objetsAuStand().map((id) => ligne(id, boutonPieces(prixObjetNemea(id)!, `data-objet-stand="${id}"`, false))).join('');
    return `<p class="note"><b>Stand Nemea</b> jusqu'au ${dateCourte(EVENEMENT_NEMEA.fin)}${avant ? ' <small>(aperçu administrateur)</small>' : ''}. Bonus de série : ${reglesSerieNemea()}. Les objets III se gagnent avec les quêtes Nemea.</p>
      <div class="obj-choix">${lignes}</div>`;
  }
  const E = EVENEMENT_NEMEA.objets.editionLimitee;
  const lignes = afficheNemea(jour).map((o) => o.enVente
    ? ligne(o.id, boutonPieces(prixEditionNemea(o.id)!, `data-objet-edition="${o.id}"`, editionNemeaPrise(S.collection, jour, o.id)))
    : `<div class="obj-rupture">${ligne(o.id, '<button class="secondaire petit-bouton" disabled>En rupture</button>')}</div>`).join('');
  return `<p class="note"><b>Édition limitée Nemea</b> : les derniers objets de l'événement, ${E.aLaffiche} par semaine, au prix doublé. Certains sont en rupture selon les jours : repasse demain ! Un exemplaire de chaque par semaine, nouveaux objets lundi.${jour < E.depuis ? ' <small>(aperçu d\'essai)</small>' : ''}</p>
    <div class="obj-choix">${lignes}</div>`;
}

// Onglet Noël : rempli quand on sait si le Marché est ouvert (lecture en ligne).
function contenuNoel(ouvert: boolean): string {
  if (!ouvert) return '<p class="note">Les objets de Noël arrivent avec l\'ouverture du Marché de Noël.</p>';
  const c = S.collection;
  const lignes = objetsAuMarche().map((id) => {
    const prix = prixObjetMarche(id)!;
    const ok = jetonsDe(c) >= prix;
    return ligne(id, `<button class="achat petit-bouton${ok ? '' : ' attenue'}" data-objet-noel="${id}" ${ok ? '' : 'disabled'}>${prix} ${JETON}</button>`);
  }).join('');
  return `<p class="note">En jetons de Noël (${JETON} ${jetonsDe(c).toLocaleString('fr-FR')}), jusqu'au ${dateCourte(EVENEMENT_NOEL.fin)}. Bonus de série : ${reglesSerie('noel')}. Les objets III se gagnent avec les quêtes de la semaine.</p>
    <div class="obj-choix">${lignes}</div>`;
}

// Stand Yalouz (du 1er au 15 janvier 2027) : les objets Yalouz I et II en pièces, mêmes prix que le stand Nemea.
function contenuYalouz(jour: string): string {
  const avant = jour < STAND_YALOUZ.debut;
  const lignes = objetsYalouz().map((id) => ligne(id, boutonPieces(prixObjetYalouz(id)!, `data-objet-yalouz="${id}"`, false))).join('');
  return `<p class="note"><b>Stand Yalouz</b> du ${dateCourte(STAND_YALOUZ.debut)} au ${dateCourte(STAND_YALOUZ.fin)} inclus${avant ? ' <small>(ouvert en avance dans l’aperçu d’essai)</small>' : ''}. Bonus de série : ${reglesSerie('yalouz')}.</p>
    <div class="obj-choix">${lignes}</div>`;
}

const NOMS: Record<OngletObjets, string> = { classique: 'Classique', nemea: 'Nemea', noel: '❄ Noël', yalouz: 'Yalouz' };
const jj = (j: string) => `${j.slice(8, 10)}/${j.slice(5, 7)}`;
const QUAND: Record<OngletObjets, () => string> = {
  classique: () => '',
  nemea: () => `${jj(EVENEMENT_NEMEA.debut)} → ${jj(EVENEMENT_NEMEA.fin)}`,
  noel: () => `${jj(EVENEMENT_NOEL.debut)} → ${jj(EVENEMENT_NOEL.fin)}`,
  yalouz: () => `${jj(STAND_YALOUZ.debut)} → ${jj(STAND_YALOUZ.fin)}`,
};

export function blocBoutiqueObjets(jour: string): string {
  if (!ongletActif(onglet, jour)) onglet = 'classique';
  const boutons = (['classique', 'nemea', 'noel', 'yalouz'] as const).map((o) => {
    const actif = ongletActif(o, jour);
    return `<button type="button" role="tab" class="${o === onglet ? 'actif' : ''}${actif ? '' : ' ferme'}" aria-selected="${o === onglet}" data-onglet-objets="${o}" ${actif ? '' : 'disabled'}>${NOMS[o]}${actif ? '' : `<small>${QUAND[o]()}</small>`}</button>`;
  }).join('');
  const contenu = onglet === 'classique' ? contenuClassique(jour) : onglet === 'nemea' ? contenuNemea(jour) : onglet === 'yalouz' ? contenuYalouz(jour) : '<div data-objets-noel><p class="note">Chargement…</p></div>';
  return `<section class="bloc boutique-objets" data-boutique-objets>
    <h2 class="ruban">Objets de lutteur</h2>
    <nav class="onglets-classement onglets-objets" role="tablist">${boutons}</nav>
    <p class="note">Un objet acheté va dans ton inventaire : pose-le depuis la fiche d'une carte (Collection).</p>
    ${marqueDuStand(onglet) ? mentionPub(marqueDuStand(onglet)!) : ''}
    ${contenu}
  </section>`;
}

export function brancherBoutiqueObjets(racine: ParentNode, jour: string, refaire: (msg?: string) => void) {
  const succes = (id: string) => refaire(`<p class="succes marge">${echap(nomObjet(id))} ajouté : pose-le depuis la fiche d'une carte (Collection).</p>`);
  const apres = (pb: string | null, id: string) => {
    if (pb) return refaire(`<p class="alerte marge">${echap(pb)}</p>`);
    sauver(S.collection);
    if (marqueDuStand(onglet)) noterAchatStand(id);
    succes(id);
  };
  const marque = marqueDuStand(onglet);
  if (marque && ongletActif(onglet, jour)) noterVisiteStand(marque, 'boutique');
  racine.querySelectorAll<HTMLButtonElement>('[data-onglet-objets]').forEach((b) => b.addEventListener('click', () => {
    choisirOngletObjets(b.dataset.ongletObjets as OngletObjets);
    const y = window.scrollY; refaire(); window.scrollTo(0, y);
  }));
  racine.querySelectorAll<HTMLButtonElement>('[data-objet-classique]').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.objetClassique!;
    apres(acheterObjetClassique(S.collection, jour, id, passActif(S.collection)), id);
  }));
  racine.querySelectorAll<HTMLButtonElement>('[data-objet-stand]').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.objetStand!;
    // Aperçu administrateur avant l'événement : on montre le stand, l'achat reste fermé.
    apres(acheterObjetStand(S.collection, id, jour), id);
  }));
  racine.querySelectorAll<HTMLButtonElement>('[data-objet-yalouz]').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.objetYalouz!;
    apres(acheterObjetYalouz(S.collection, id, jour, versionApercu), id);
  }));
  racine.querySelectorAll<HTMLButtonElement>('[data-objet-edition]').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.objetEdition!;
    apres(acheterEditionNemea(S.collection, id, jour, versionApercu), id);
  }));
  const zone = racine.querySelector<HTMLElement>('[data-objets-noel]');
  if (zone) void boutiqueNoelOuverte().then((ouvert) => {
    if (!zone.isConnected) return;
    zone.innerHTML = contenuNoel(ouvert);
    zone.querySelectorAll<HTMLButtonElement>('[data-objet-noel]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.objetNoel!;
      apres(acheterObjetMarche(S.collection, id, jour, true), id);
    }));
  });
}
