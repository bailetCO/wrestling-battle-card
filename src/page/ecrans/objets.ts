// Objets de lutteur à l'écran (05/12/2026) : fiche de la carte (3 emplacements, poser, retirer), choix d'un
// objet, onglet « Objets » de la Collection, pastilles des miniatures. Règles : src/page/objets.ts.

import { EMPLACEMENTS, EMPLACEMENT_DE, OBJETS_NEMEA, TOUS_LES_OBJETS, demandeCase, estNemea, lireObjet, nomLocal, coutAction, type DefLutteur, type Emplacement } from '../../moteur';
import { defJouee, objetsDe, sauver } from '../collection';
import { NOM_EMPLACEMENT, effetObjet, imageObjet, nbObjets, nomObjet, poserObjet, reglesSerieNemea, retirerObjet, romain, texteSerieNemea } from '../objets';
import { estAdmin } from '../dev';
import { jourDe } from '../club';
import { marquesVisibles } from '../marques';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { acheterObjetStand, objetsAuStand, prixObjetNemea } from '../objets-nemea';
import { S, echap } from './commun';
import { icone } from './icones';

// Icône d'un objet avec son niveau (I, II, III) écrit par le code.
export const iconeObjet = (id: string, classe = 'obj-ico') =>
  `<span class="${classe}${estNemea(id) ? ' nemea' : ''}" data-niveau="${lireObjet(id)?.niveau ?? 1}">${icone(imageObjet(id), 'obj-img')}<b>${romain(lireObjet(id)?.niveau ?? 1)}</b></span>`;

// Petites pastilles des objets posés, sur une miniature de carte.
export function pastillesObjets(id: string): string {
  const ob = objetsDe(S.collection, id);
  if (!ob) return '';
  const ids = EMPLACEMENTS.map((e) => ob[e]).filter((x): x is string => !!x);
  return `<span class="mc-objets" title="${ids.map(nomObjet).join(', ')}">${ids.map((x) => iconeObjet(x, 'obj-ico mini')).join('')}</span>`;
}

// Fiche de la carte : les 3 emplacements, l'objet posé (Changer, Retirer) ou « Poser un objet ».
export function blocObjets(def: DefLutteur): string {
  if (!(S.collection.exemplaires[def.id] > 0)) return '';
  const ob = objetsDe(S.collection, def.id) ?? {};
  const jouee = defJouee(S.collection, def.id);
  const lignes = EMPLACEMENTS.map((e) => {
    const id = ob[e];
    const dispo = TOUS_LES_OBJETS.some((x) => EMPLACEMENT_DE[lireObjet(x)!.sorte] === e && nbObjets(S.collection, x) > 0);
    if (!id) {
      return `<div class="obj-ligne vide"><span class="obj-ico vide" aria-hidden="true">+</span><div><b>${NOM_EMPLACEMENT[e]}</b><small>${dispo ? 'Libre' : 'Libre · aucun objet de ce type pour l’instant'}</small></div>${dispo ? `<button class="secondaire petit-bouton" data-objet-choisir="${e}">Poser</button>` : ''}</div>`;
    }
    const a = e === 'maillot' && ob.case !== undefined ? jouee.actions[ob.case] : undefined;
    const precision = a ? ` · case ${ob.case! + 1} : ${echap(nomLocal(def.nation, a))} (coût ${coutAction(jouee, a)})` : '';
    return `<div class="obj-ligne">${iconeObjet(id)}<div><b>${nomObjet(id)}</b><small>${effetObjet(id)}${precision}</small></div><span class="obj-boutons"><button class="secondaire petit-bouton" data-objet-choisir="${e}">Changer</button><button class="lien petit" data-objet-retirer="${e}">Retirer</button></span></div>`;
  }).join('');
  const serie = texteSerieNemea(ob);
  const badge = serie ? `<p class="obj-serie-nemea"><span class="badge-nemea">Nemea</span> ${serie}</p>` : '';
  return `<section class="bloc-objets"><h3>Objets</h3><p class="note">Un objet par emplacement, retirable à tout moment. Les objets comptent partout, en ligne aussi.</p>${badge}${lignes}</section>`;
}

// Branche les boutons du bloc ; `rafraichir` rouvre la fiche de la carte.
export function brancherObjets(f: HTMLElement, def: DefLutteur, rafraichir: () => void) {
  f.querySelectorAll<HTMLButtonElement>('[data-objet-retirer]').forEach((b) => b.addEventListener('click', () => {
    if (!retirerObjet(S.collection, def.id, b.dataset.objetRetirer as Emplacement)) { sauver(S.collection); rafraichir(); }
  }));
  f.querySelectorAll<HTMLButtonElement>('[data-objet-choisir]').forEach((b) => b.addEventListener('click', () =>
    fenetreChoisirObjet(def, b.dataset.objetChoisir as Emplacement, rafraichir)));
}

function fenetreChoisirObjet(def: DefLutteur, e: Emplacement, rafraichir: () => void) {
  const liste = TOUS_LES_OBJETS.filter((x) => EMPLACEMENT_DE[lireObjet(x)!.sorte] === e && nbObjets(S.collection, x) > 0);
  const f = ouvrirFenetre(`
    <h2>${NOM_EMPLACEMENT[e]}</h2>
    <p class="note">Pour <b>${echap(def.nom)}</b>. L'objet déjà posé revient dans ton inventaire.</p>
    <div class="obj-choix">${liste.map((x) => `<button class="obj-ligne bouton" data-objet="${x}">${iconeObjet(x)}<div><b>${nomObjet(x)} <small>×${nbObjets(S.collection, x)}</small></b><small>${effetObjet(x)}</small></div></button>`).join('')}</div>
    <div class="deck-boutons"><button class="lien" data-fermer>Annuler</button></div>`, true);
  f.querySelectorAll<HTMLButtonElement>('[data-objet]').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.objet!;
    if (demandeCase(lireObjet(id)!)) fenetreChoisirCase(def, id, rafraichir);
    else if (!poserObjet(S.collection, def.id, id)) { sauver(S.collection); rafraichir(); }
  }));
}

// Maillot I ou II : choisir la case d'action (1 à 4) du deck dont le coût baisse.
function fenetreChoisirCase(def: DefLutteur, id: string, rafraichir: () => void) {
  const jouee = defJouee(S.collection, def.id);
  const f = ouvrirFenetre(`
    <h2>${nomObjet(id)}</h2>
    <p class="note">${effetObjet(id)}. Choisis la case :</p>
    <div class="obj-choix">${jouee.actions.slice(0, 4).map((a, k) => `<button class="secondaire" data-case="${k}">Case ${k + 1} : ${echap(nomLocal(def.nation, a))} (coût ${coutAction(jouee, a)})</button>`).join('')}</div>
    <p class="note">Si tu changes les actions de la carte, le maillot reste sur la case : il améliore l'action qui s'y trouve.</p>
    <div class="deck-boutons"><button class="lien" data-fermer>Annuler</button></div>`, true);
  f.querySelectorAll<HTMLButtonElement>('[data-case]').forEach((b) => b.addEventListener('click', () => {
    const pb = poserObjet(S.collection, def.id, id, Number(b.dataset.case));
    if (pb) { b.textContent = pb; return; }
    sauver(S.collection);
    rafraichir();
  }));
}

// Onglet « Objets » de la Collection : l'inventaire par emplacement, et les cartes équipées.
export function contenuObjets(): string {
  const parEmplacement = EMPLACEMENTS.map((e) => {
    const ids = TOUS_LES_OBJETS.filter((x) => EMPLACEMENT_DE[lireObjet(x)!.sorte] === e && nbObjets(S.collection, x) > 0);
    return `<section class="groupe"><h2>${NOM_EMPLACEMENT[e]}</h2>${ids.length
      ? `<div class="obj-inventaire">${ids.map((x) => `<div class="obj-ligne">${iconeObjet(x)}<div><b>${nomObjet(x)} <small>×${nbObjets(S.collection, x)}</small></b><small>${effetObjet(x)}</small></div></div>`).join('')}</div>`
      : '<p class="note">Aucun pour l’instant.</p>'}</section>`;
  }).join('');
  // Objets Nemea : présentés à partir du début de l'événement (aperçu pour l'administrateur avant).
  const aNemea = OBJETS_NEMEA.some((x) => nbObjets(S.collection, x) > 0);
  const nemea = aNemea || marquesVisibles(jourDe(), estAdmin())
    ? `<section class="groupe obj-nemea"><h2><span class="badge-nemea">Nemea</span> Objets Nemea</h2><p class="note">Mêmes effets que les objets classiques, avec un bonus de série quand une carte en porte plusieurs : ${reglesSerieNemea()}. À gagner pendant l'événement Nemea.</p>${aNemea ? '' : `<div class="obj-inventaire">${['nemea-maillot-attaque-1', 'nemea-casque-2', 'nemea-chaussures-3'].map((x) => `<div class="obj-ligne">${iconeObjet(x)}<div><b>${nomObjet(x)}</b><small>${effetObjet(x)}</small></div></div>`).join('')}</div>`}</section>`
    : '';
  const equipees = Object.entries(S.collection.objetsCartes).filter(([id]) => (S.collection.exemplaires[id] ?? 0) > 0);
  return `<section class="groupe obj-intro"><p>Les objets se gagnent pendant les événements (défis, quêtes, Marché de Noël). Pose-les depuis la fiche d'une carte : un maillot, un casque ou des écouteurs, et un outil d'entraînement par carte. Tu peux les retirer à tout moment.</p></section>
    ${nemea}
    ${parEmplacement}
    ${equipees.length ? `<section class="groupe"><h2>Cartes équipées <small>${equipees.length}</small></h2><div class="obj-inventaire">${equipees.map(([id, ob]) => `<button class="obj-ligne bouton" data-carte="${id}"><div><b>${echap(defJouee(S.collection, id).nom)}</b><small>${EMPLACEMENTS.map((e) => ob[e]).filter((x): x is string => !!x).map(nomObjet).join(' · ')}</small></div></button>`).join('')}</div></section>` : ''}`;
}

// Fenêtre « Nouvel objet ! » (accueil) : les objets gagnés depuis la dernière visite, une seule fois.
export function annoncerObjetsNouveaux(): boolean {
  const ids = S.collection.objetsNouveaux;
  if (!ids.length || document.querySelector('.voile, .scene-dialogue, .revelation, .annonce-evt')) return false;
  S.collection.objetsNouveaux = [];
  sauver(S.collection);
  const n = ids.length;
  ouvrirFenetre(`
    <h2>${n > 1 ? `${n} nouveaux objets !` : 'Nouvel objet !'}</h2>
    <p class="note">Récompense${n > 1 ? 's' : ''} d'événement. Pose-les sur tes cartes Lutteur : un maillot, un casque ou des écouteurs, et un outil d'entraînement par carte.</p>
    <div class="obj-choix">${ids.map((x) => `<div class="obj-ligne">${iconeObjet(x)}<div><b>${nomObjet(x)}</b><small>${effetObjet(x)}</small></div></div>`).join('')}</div>
    <div class="deck-boutons"><a class="principal lien-bouton" href="#collection" data-objets-voir data-fermer>Voir mes objets</a><button class="lien" data-fermer>Plus tard</button></div>`, true)
    .querySelector('[data-objets-voir]')?.addEventListener('click', () => ouvrirOngletObjets());
  return true;
}

// Ouvre la Collection sur l'onglet Objets (fixé par la Collection, voir choisirOngletObjets).
let aOuvrir: (() => void) | null = null;
export const surOuvrirObjets = (f: () => void) => { aOuvrir = f; };
const ouvrirOngletObjets = () => aOuvrir?.();

// Stand Nemea (étape 3 Nemea) : les objets Nemea I et II en pièces, pendant l'événement (aperçu administrateur avant).
// `refaire` réaffiche l'écran avec un message.
export function fenetreStandNemea(jour: string, refaire: (msg?: string) => void) {
  const c = S.collection;
  const lignes = objetsAuStand().map((id) => {
    const prix = prixObjetNemea(id)!;
    const ok = c.dollars >= prix;
    return `<div class="obj-ligne">${iconeObjet(id)}<div><b>${nomObjet(id)}${nbObjets(c, id) ? ` <small>×${nbObjets(c, id)}</small>` : ''}</b><small>${effetObjet(id)}</small></div><button class="achat petit-bouton${ok ? '' : ' attenue'}" data-objet-acheter="${id}" ${ok ? '' : 'disabled'}>${prix} ${icone('piece', 'prix-ico')}</button></div>`;
  }).join('');
  const f = ouvrirFenetre(`
    <h2><span class="badge-nemea">Nemea</span> Stand Nemea <small>${icone('piece', 'prix-ico')} ${c.dollars.toLocaleString('fr-FR')}</small></h2>
    <p class="note">Un objet acheté va dans ton inventaire : pose-le depuis la fiche d'une carte. Bonus de série : ${reglesSerieNemea()}. Les objets III se gagnent avec les quêtes Nemea.</p>
    <div class="obj-choix">${lignes}</div>
    <div class="deck-boutons"><button class="lien" data-fermer>Fermer</button></div>`, true);
  f.querySelectorAll<HTMLButtonElement>('[data-objet-acheter]').forEach((b) => b.addEventListener('click', () => {
    const id = b.dataset.objetAcheter!;
    const pb = acheterObjetStand(S.collection, id, jour);
    if (pb) { b.textContent = pb; return; }
    sauver(S.collection);
    fermerFenetre();
    refaire(`${nomObjet(id)} ajouté : pose-le depuis la fiche d'une carte (onglet Objets).`);
  }));
}
