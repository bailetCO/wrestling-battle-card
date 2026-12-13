// La fenêtre du sac à dos (monde ouvert, Corentin, 08/12/2026). Depuis les cartes à niveaux (10/12/2026) : le Coach et
// les Lutteurs de l'ÉQUIPE DU MONDE (src/page/equipe-monde.ts, à part de « Mon équipe »), avec leur niveau ; un appui
// sur une carte (ou une place vide) ouvre le choix (src/page/ecrans/equipe-monde.ts).
// Mise en page « La fiche en tête » (Corentin, 10/12/2026) : le bloc Mon lutteur (niveau, expérience, 3 chiffres) en haut,
// puis Mon coach, Mon équipe et le badge « Jouables en 3D », puis les objets. Le rond irisé d'une carte : elle porte un
// skin de combattant (un appui dessus montre la carte en grand, avec son hologramme). La scène 3D viendra plus tard.
import { REGLES, lireObjet, nouveauxObjetsCollection } from '../../moteur';
import { blocMonLutteur, fenetreMonLutteur, fenetreSkin } from './mon-lutteur';
import { brancherEquipeMonde, htmlEquipeMonde } from './equipe-monde';
import { htmlObjetsRares } from './sac-rares';
import { htmlCarnetWatw, htmlPasseportSac } from './sac-passeport';
import { championsPasseport, pagesCarnetWatw } from '../traces';
import { iconeObjet } from './objets';
import { nomObjet } from '../objets';
import { niveauClub } from '../collection';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { S, echap } from './commun';
import { ouvrirCarnet } from './collection-monde';

const CUBE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/></svg>';

export function fenetreSac(message = ''): void {
  const club = niveauClub(S.collection) > 0;
  const utilisables = Object.entries(S.collection.objets).filter(([id, n]) => n > 0 && !!lireObjet(id));
  const f = ouvrirFenetre(`
    <h2>Mon sac à dos</h2>
    <p class="note">${message ? `<b>${echap(message)}</b> ` : ''}${club ? 'Touche une carte pour la changer : les Lutteurs viennent de ton Club.' : 'Ton Club n’est pas encore ouvert : choisis librement dans ta Collection.'}</p>
    ${blocMonLutteur()}
    ${htmlEquipeMonde()}
    <p class="sac-3d-note"><span class="sac-3d">${CUBE}Jouables en 3D</span> ${echap(REGLES.monLutteur.textes.jouables)}</p>
    ${htmlObjetsRares(S.collection.objetsCollection ?? nouveauxObjetsCollection())}
    <h3 class="sac-titre">Objets utilisables ${utilisables.reduce((t, [, n]) => t + n, 0)}</h3>
    <p class="note sac-note">Ils se posent sur un lutteur (3 niveaux) et comptent en combat. Pour les poser : le Râtelier de la Forge.</p>
    ${utilisables.length ? `<ul class="sac-trouvailles utilisables">${utilisables.map(([id, n]) => `<li>${iconeObjet(id)}<span><b>${echap(nomObjet(id))}</b><small>×${n} · objet utilisable</small></span></li>`).join('')}</ul>` : '<p class="note">Aucun pour l’instant.</p>'}
    <button class="secondaire sac-carnet" data-sac-carnet>Carnet des lutteurs</button>
    ${htmlPasseportSac(S.collection.hall, S.collection.coach, championsPasseport(S.collection))}
    ${htmlCarnetWatw(pagesCarnetWatw(S.collection))}
    <button class="lien" data-sac-fermer>Fermer</button>`, true);
  f.dataset.fenetreSac = '';
  f.querySelector('[data-sac-carnet]')!.addEventListener('click', () => { fermerFenetre(); ouvrirCarnet(); });
  f.querySelector('[data-sac-fermer]')!.addEventListener('click', fermerFenetre);
  f.querySelector('[data-ml-ouvrir]')?.addEventListener('click', () => fenetreMonLutteur(() => fenetreSac()));
  f.querySelectorAll<HTMLButtonElement>('[data-skin]').forEach((b) => b.addEventListener('click', () => fenetreSkin(b.dataset.skin!, () => fenetreSac())));
  brancherEquipeMonde(f, (m) => fenetreSac(m ?? ''));
}
