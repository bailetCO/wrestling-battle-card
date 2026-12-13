// Fusion d'objets chez Tony, le forgeron du monde ouvert (Corentin, 08/12/2026) : une fenêtre par-dessus le monde.
// Règles : src/moteur/fusion-objets.ts. Deux temps : la liste des objets du sac, puis une confirmation.
import { REGLES, fusionsObjets, type FusionObjet } from '../../moteur';
import { sauver } from '../collection';
import { fusionnerObjetDuSac, nomObjet, effetObjet } from '../objets';
import { jouer } from '../son';
import { S, echap } from './commun';
import { icone } from './icones';
import { ouvrirFenetre } from './combat';
import { iconeObjet } from './objets';

const F = REGLES.objets.fusion;
const PIECE = () => icone('piece', 'prix-ico');

function ligne(f: FusionObjet): string {
  const manque = f.possedes < F.exemplaires ? `encore ${F.exemplaires - f.possedes}` : S.collection.dollars < f.prix ? 'pièces' : '';
  const bouton = f.possible
    ? `<button class="achat petit-bouton" data-fusion-objet="${f.id}">${f.prix} ${PIECE()}</button>`
    : `<button class="secondaire petit-bouton" disabled>${manque === 'pièces' ? `${f.prix} ${PIECE()}` : `×${f.possedes}/${F.exemplaires}`}</button>`;
  return `<div class="obj-ligne${f.possible ? '' : ' fo-attente'}">${iconeObjet(f.id)}<div><b>${echap(nomObjet(f.id))} <small>×${f.possedes}</small></b><small>${F.exemplaires} → 1 ${echap(nomObjet(f.vers))}</small></div>${bouton}</div>`;
}

function liste(message = ''): void {
  const fusions = fusionsObjets(S.collection.objets, S.collection.dollars);
  const pretes = fusions.filter((f) => f.possible), autres = fusions.filter((f) => !f.possible);
  const corps = fusions.length
    ? `<div class="obj-choix">${[...pretes, ...autres].map(ligne).join('')}</div>`
    : '<p class="note">Ton sac n’a pas encore d’objet à fusionner. Les objets classiques s’achètent à la Boutique et se gagnent en jouant.</p>';
  const f = ouvrirFenetre(`
    <h2>Fusion d’objets</h2>
    <p class="note">${F.exemplaires} objets identiques de ton sac + des pièces = 1 objet du niveau au-dessus (${F.pieces[1]} pièces vers le niveau II, ${F.pieces[2]} pièces vers le niveau III). Les objets posés sur une carte et ceux des séries d’événement ne fusionnent pas.</p>
    <p class="fo-solde">Tes pièces : <b>${S.collection.dollars.toLocaleString('fr-FR')}</b> ${PIECE()}</p>
    ${message}${corps}
    <button class="secondaire" data-fermer>Fermer</button>`, true);
  f.dataset.fusionObjets = '';
  f.querySelectorAll<HTMLButtonElement>('[data-fusion-objet]').forEach((b) => b.addEventListener('click', () => confirmer(b.dataset.fusionObjet!)));
}

function confirmer(id: string): void {
  const x = fusionsObjets(S.collection.objets, S.collection.dollars).find((f) => f.id === id);
  if (!x?.possible) return liste();
  const f = ouvrirFenetre(`
    <h2>Fusionner ?</h2>
    <div class="fo-echange">${iconeObjet(x.id)}<span>×${F.exemplaires}</span><span class="fo-fleche">→</span>${iconeObjet(x.vers)}</div>
    <p><b>${F.exemplaires} ${echap(nomObjet(x.id))}</b> + <b>${x.prix} pièces</b> deviennent <b>1 ${echap(nomObjet(x.vers))}</b>.</p>
    <p class="note">${echap(effetObjet(x.vers))}</p>
    <div class="fo-boutons"><button class="principal" data-fusion-oui>Fusionner</button>
    <button class="secondaire" data-fusion-non>Annuler</button></div>`);
  f.dataset.fusionObjets = '';
  f.querySelector('[data-fusion-non]')?.addEventListener('click', () => liste());
  f.querySelector('[data-fusion-oui]')?.addEventListener('click', () => {
    const pb = fusionnerObjetDuSac(S.collection, id);
    if (pb) return liste(`<p class="alerte marge">${echap(pb)}</p>`);
    sauver(S.collection);
    jouer('pop');
    liste(`<p class="succes marge">${echap(nomObjet(x.vers))} forgé ! Pose-le depuis la fiche d’une carte (Collection).</p>`);
  });
}

export function fenetreFusionObjets(): void { liste(); }
