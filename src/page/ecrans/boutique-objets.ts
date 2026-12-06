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
import { acheterObjetNemeaDuJour, acheterObjetStand, objetNemeaDuJour, objetNemeaPris, objetsAuStand, prixObjetNemea } from '../objets-nemea';
import { acheterObjetMarche, objetsAuMarche, prixObjetMarche } from '../objets-noel';
import { passActif } from '../pass';
import { S, echap } from './commun';
import { icone } from './icones';
import { JETON } from './marche-noel';
import { iconeObjet } from './objets';

export type OngletObjets = 'classique' | 'nemea' | 'noel';
let onglet: OngletObjets = 'classique';
// Choisir l'onglet affiché (ex. bouton « Voir » du Marché de Noël, lien du stand Nemea dans la Collection).
export const choisirOngletObjets = (o: OngletObjets) => { onglet = o; };

const dateCourte = (j: string) => new Date(`${j}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).replace(/^1 /, '1er ');
const PIECE = icone('piece', 'prix-ico');

// Stand Nemea ouvert (pendant l'événement, ou aperçu de l'administrateur avant).
const standNemea = (jour: string) => evenementNemeaEnCours(jour) || (jour < EVENEMENT_NEMEA.debut && estAdmin());
// Un onglet est actif seulement pendant son événement.
export function ongletActif(o: OngletObjets, jour: string): boolean {
  if (o === 'classique') return true;
  if (o === 'nemea') return standNemea(jour) || objetNemeaDuJour(jour) !== null;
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
  const id = objetNemeaDuJour(jour)!;
  return `<p class="note"><b>Objet Nemea du week-end</b> : un achat aujourd'hui. Les objets Nemea reviennent un week-end sur deux.</p>
    <div class="obj-choix">${ligne(id, boutonPieces(prixObjetNemea(id)!, 'data-objet-nemea-jour', objetNemeaPris(S.collection, jour)))}</div>`;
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

const NOMS: Record<OngletObjets, string> = { classique: 'Classique', nemea: 'Nemea', noel: '❄ Noël' };
const jj = (j: string) => `${j.slice(8, 10)}/${j.slice(5, 7)}`;
const QUAND: Record<OngletObjets, () => string> = {
  classique: () => '',
  nemea: () => `${jj(EVENEMENT_NEMEA.debut)} → ${jj(EVENEMENT_NEMEA.fin)}`,
  noel: () => `${jj(EVENEMENT_NOEL.debut)} → ${jj(EVENEMENT_NOEL.fin)}`,
};

export function blocBoutiqueObjets(jour: string): string {
  if (!ongletActif(onglet, jour)) onglet = 'classique';
  const boutons = (['classique', 'nemea', 'noel'] as const).map((o) => {
    const actif = ongletActif(o, jour);
    return `<button type="button" role="tab" class="${o === onglet ? 'actif' : ''}${actif ? '' : ' ferme'}" aria-selected="${o === onglet}" data-onglet-objets="${o}" ${actif ? '' : 'disabled'}>${NOMS[o]}${actif ? '' : `<small>${QUAND[o]()}</small>`}</button>`;
  }).join('');
  const contenu = onglet === 'classique' ? contenuClassique(jour) : onglet === 'nemea' ? contenuNemea(jour) : '<div data-objets-noel><p class="note">Chargement…</p></div>';
  return `<section class="bloc boutique-objets" data-boutique-objets>
    <h2 class="ruban">Objets de lutteur</h2>
    <nav class="onglets-classement onglets-objets" role="tablist">${boutons}</nav>
    <p class="note">Un objet acheté va dans ton inventaire : pose-le depuis la fiche d'une carte (Collection).</p>
    ${contenu}
  </section>`;
}

export function brancherBoutiqueObjets(racine: ParentNode, jour: string, refaire: (msg?: string) => void) {
  const succes = (id: string) => refaire(`<p class="succes marge">${echap(nomObjet(id))} ajouté : pose-le depuis la fiche d'une carte (Collection).</p>`);
  const apres = (pb: string | null, id: string) => {
    if (pb) return refaire(`<p class="alerte marge">${echap(pb)}</p>`);
    sauver(S.collection);
    succes(id);
  };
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
  racine.querySelector('[data-objet-nemea-jour]')?.addEventListener('click', () => {
    const id = objetNemeaDuJour(jour)!;
    apres(acheterObjetNemeaDuJour(S.collection, jour), id);
  });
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
