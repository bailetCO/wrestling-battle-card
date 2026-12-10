// La fenêtre du sac à dos (monde ouvert, Corentin, 08/12/2026 ; règles : src/page/sac.ts). Le coach et l'équipe du
// joueur ; un appui sur une carte (ou une place vide) montre l'effectif du Club, un appui sur un lutteur fait l'échange.
// Mise en page « La fiche en tête » (Corentin, 10/12/2026) : le bloc Mon lutteur (niveau, expérience, 3 chiffres) en haut,
// puis Mon coach, Mon équipe et le badge « Jouables en 3D », puis les objets. Le rond irisé d'une carte : elle porte un
// skin de combattant (un appui dessus montre la carte en grand, avec son hologramme). La scène 3D viendra plus tard.
import { REGLES, lireObjet, nouveauxObjetsCollection, trouverLutteur } from '../../moteur';
import { blocMonLutteur, fenetreMonLutteur, fenetreSkin, miniMonde, pastilleSkin } from './mon-lutteur';
import { htmlObjetsRares } from './sac-rares';
import { htmlPasseportSac } from './sac-passeport';
import { iconeObjet } from './objets';
import { nomObjet } from '../objets';
import { niveauClub, sauver } from '../collection';
import { contenuSac, echangerSac, reserveSac } from '../sac';
import { jouer } from '../son';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { S, echap } from './commun';
import { ouvrirCarnet } from './collection-monde';

const mini = miniMonde;
// Une place du sac : la carte (un appui : l'échanger) et, si le lutteur porte un skin, sa pastille irisée par-dessus.
const place = (cle: string, id: string, nom: string) => `<span class="sac-place"><button data-sac="${cle}" aria-label="${nom}">${mini(id)}</button>${pastilleSkin(id, true)}</span>`;
const CUBE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/></svg>';

export function fenetreSac(message = ''): void {
  const sac = contenuSac(S.collection), club = niveauClub(S.collection) > 0;
  const utilisables = Object.entries(S.collection.objets).filter(([id, n]) => n > 0 && !!lireObjet(id));
  const f = ouvrirFenetre(`
    <h2>Mon sac à dos</h2>
    <p class="note">${message ? `<b>${echap(message)}</b> ` : ''}${club ? 'Touche une carte pour l’échanger contre un lutteur de ton Club.' : 'Ton Club n’est pas encore ouvert : choisis librement dans ta Collection.'}</p>
    ${blocMonLutteur()}
    <h3 class="sac-titre">Mon coach</h3>
    <div class="liste-recrues choix-lutteur">${sac.coach ? place('coach', sac.coach, 'Changer de coach') : '<button class="place-vide" data-sac="coach">+ Choisir un coach</button>'}</div>
    <h3 class="sac-titre sac-equipe"><span>Mon équipe ${sac.equipe.length} / ${sac.equipe.length + sac.vides}</span><span class="sac-3d">${CUBE}Jouables en 3D</span></h3>
    <div class="liste-recrues choix-lutteur">${sac.equipe.map((id) => place(id, id, `Échanger ${echap(trouverLutteur(id).nom)}`)).join('')}${
      Array.from({ length: sac.vides }, () => '<button class="place-vide" data-sac="">+ Ajouter</button>').join('')}</div>
    <p class="sac-3d-note"><b>Jouables en 3D :</b> ${echap(REGLES.monLutteur.textes.jouables)}</p>
    ${htmlObjetsRares(S.collection.objetsCollection ?? nouveauxObjetsCollection())}
    <h3 class="sac-titre">Objets utilisables ${utilisables.reduce((t, [, n]) => t + n, 0)}</h3>
    <p class="note sac-note">Ils se posent sur un lutteur (3 niveaux) et comptent en combat. Pour les poser : le Râtelier de la Forge.</p>
    ${utilisables.length ? `<ul class="sac-trouvailles utilisables">${utilisables.map(([id, n]) => `<li>${iconeObjet(id)}<span><b>${echap(nomObjet(id))}</b><small>×${n} · objet utilisable</small></span></li>`).join('')}</ul>` : '<p class="note">Aucun pour l’instant.</p>'}
    <button class="secondaire sac-carnet" data-sac-carnet>Carnet des lutteurs</button>
    ${htmlPasseportSac(S.collection.hall, S.collection.coach)}
    <button class="lien" data-sac-fermer>Fermer</button>`, true);
  f.dataset.fenetreSac = '';
  f.querySelector('[data-sac-carnet]')!.addEventListener('click', () => { fermerFenetre(); ouvrirCarnet(); });
  f.querySelector('[data-sac-fermer]')!.addEventListener('click', fermerFenetre);
  f.querySelector('[data-ml-ouvrir]')?.addEventListener('click', () => fenetreMonLutteur(() => fenetreSac()));
  f.querySelectorAll<HTMLButtonElement>('[data-skin]').forEach((b) => b.addEventListener('click', () => fenetreSkin(b.dataset.skin!, () => fenetreSac())));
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
