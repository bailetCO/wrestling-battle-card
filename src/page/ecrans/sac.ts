// La fenêtre du sac à dos (monde ouvert, Corentin, 08/12/2026 ; règles : src/page/sac.ts). Le coach et l'équipe du
// joueur ; un appui sur une carte (ou une place vide) montre l'effectif du Club, un appui sur un lutteur fait l'échange.
import { REGLES, estObjetQuete, iconeObjetCollection, lireObjet, nomObjetCollection, trouverLutteur } from '../../moteur';
import { iconeObjet } from './objets';
import { nomObjet } from '../objets';
import { icone } from './icones';
import { NOM_RARETE } from '../carte';
import { niveauClub, sauver } from '../collection';
import { contenuSac, echangerSac, reserveSac } from '../sac';
import { jouer } from '../son';
import { niveauDe } from './accueil';
import { miniCarteLutteur } from './club';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { S, echap } from './commun';
import { ouvrirCarnet } from './collection-monde';

const mini = (id: string) => { const l = trouverLutteur(id); return miniCarteLutteur(l, `${echap(l.origine)} · ${NOM_RARETE[niveauDe(id)]}`, '', niveauDe(id)); };

export function fenetreSac(message = ''): void {
  const sac = contenuSac(S.collection), club = niveauClub(S.collection) > 0, trouvailles = S.collection.objetsCollection?.sac ?? [], rares = trouvailles.filter((x) => !estObjetQuete(x));
  const utilisables = Object.entries(S.collection.objets).filter(([id, n]) => n > 0 && !!lireObjet(id));
  const f = ouvrirFenetre(`
    <h2>Mon sac à dos</h2>
    <p class="note">${message ? `<b>${echap(message)}</b> ` : ''}${club ? 'Touche une carte pour l’échanger contre un lutteur de ton Club.' : 'Ton Club n’est pas encore ouvert : choisis librement dans ta Collection.'}</p>
    <h3 class="sac-titre">Mon coach</h3>
    <div class="liste-recrues choix-lutteur">${sac.coach ? `<button data-sac="coach" aria-label="Changer de coach">${mini(sac.coach)}</button>` : '<button class="place-vide" data-sac="coach">+ Choisir un coach</button>'}</div>
    <h3 class="sac-titre">Mon équipe</h3>
    <div class="liste-recrues choix-lutteur">${sac.equipe.map((id) => `<button data-sac="${id}" aria-label="Échanger ${echap(trouverLutteur(id).nom)}">${mini(id)}</button>`).join('')}${
      Array.from({ length: sac.vides }, () => '<button class="place-vide" data-sac="">+ Ajouter</button>').join('')}</div>
    <h3 class="sac-titre">Objets rares ${rares.length} / ${REGLES.collectionObjets.sac}</h3>
    <p class="note sac-note">Ils ne servent pas en combat. Sac plein : le brocanteur les échange contre quatre objets utilisables de niveau III.</p>
    ${trouvailles.length ? `<ul class="sac-trouvailles">${trouvailles.map((x) => `<li${estObjetQuete(x) ? ' class="quete"' : ''}>${icone(iconeObjetCollection(x), 'obj-ico')}<span><b>${echap(nomObjetCollection(x))}</b><small>${estObjetQuete(x) ? 'À rapporter à la Maman de Coco' : x.startsWith('coco-') ? 'Objet rare · souvenir de la Maman de Coco' : 'Objet rare · trouvé sur la carte'}</small></span></li>`).join('')}</ul>` : '<p class="note">Rien pour l’instant. Cherche les petits objets cachés sur les îles, et aide la Maman de Coco.</p>'}
    <h3 class="sac-titre">Objets utilisables ${utilisables.reduce((t, [, n]) => t + n, 0)}</h3>
    <p class="note sac-note">Ils se posent sur un lutteur (3 niveaux) et comptent en combat. Pour les poser : le Râtelier de la Forge.</p>
    ${utilisables.length ? `<ul class="sac-trouvailles utilisables">${utilisables.map(([id, n]) => `<li>${iconeObjet(id)}<span><b>${echap(nomObjet(id))}</b><small>×${n} · objet utilisable</small></span></li>`).join('')}</ul>` : '<p class="note">Aucun pour l’instant.</p>'}
    <button class="secondaire sac-carnet" data-sac-carnet>Carnet des lutteurs</button>
    <button class="lien" data-sac-fermer>Fermer</button>`, true);
  f.dataset.fenetreSac = '';
  f.querySelector('[data-sac-carnet]')!.addEventListener('click', () => { fermerFenetre(); ouvrirCarnet(); });
  f.querySelector('[data-sac-fermer]')!.addEventListener('click', fermerFenetre);
  f.querySelectorAll<HTMLButtonElement>('[data-sac]').forEach((b) => b.addEventListener('click', () => fenetreReserve(b.dataset.sac === 'coach' ? 'coach' : b.dataset.sac || null)));
}

function fenetreReserve(place: string | 'coach' | null): void {
  const ids = reserveSac(S.collection), club = niveauClub(S.collection) > 0;
  const quoi = place === 'coach' ? 'ton coach' : place ? trouverLutteur(place).nom : 'la place libre';
  const f = ouvrirFenetre(`
    <h2>${club ? 'L’effectif de mon Club' : 'Ma Collection'}</h2>
    <p class="note">${ids.length ? `Qui prend la place de ${echap(quoi)} ?${club && place ? ' La carte remplacée retourne au Club.' : ''}`
      : club ? 'Aucun lutteur disponible dans ton Club. Recrute d’abord à la Maison du club.' : 'Aucune autre carte pour l’instant.'}</p>
    <div class="liste-recrues choix-lutteur">${ids.map((id) => `<button data-reserve="${id}" aria-label="Prendre ${echap(trouverLutteur(id).nom)}">${mini(id)}</button>`).join('')}</div>
    <button class="lien" data-sac-retour>Retour au sac</button>`, true);
  f.dataset.fenetreSacReserve = '';
  f.querySelector('[data-sac-retour]')!.addEventListener('click', () => fenetreSac());
  f.querySelectorAll<HTMLButtonElement>('[data-reserve]').forEach((b) => b.addEventListener('click', () => {
    const refus = echangerSac(S.collection, place, b.dataset.reserve!);
    if (!refus) { sauver(S.collection); jouer('pop'); }
    fenetreSac(refus ?? 'Échange fait.');
  }));
}
