// L'écran de choix chez Ludo, le brocanteur (Corentin, QCM du 10/12/2026 ; règles : src/moteur/brocanteur.ts).
// Deux rangées (Exploration, Combats) : on touche les objets de son Sac pour en cocher 4 de chaque (compteurs
// « 2 / 4 »). Les objets du coffre-fort y sont aussi, avec une petite marque « coffre » (Ludo puise dans le coffre).
// « Échanger » ne s'allume qu'une fois le choix complet ; « Choisir pour moi » coche le coffre, les doubles, puis les
// plus anciens. Une confirmation montre les 8 objets donnés, puis `conclure` fait l'échange (fenêtre de récompense).
import { REGLES, categorieObjetRare, choisirPourMoi, compteEchange, iconeObjetCollection, lotsEchange, nomObjetCollection, texteLudo, type ChoixEchange, type EtatObjetsCollection } from '../../moteur';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { echap } from './commun';
import { icone } from './icones';
import { jouer } from '../son';
import { pictoCategorie } from './sac-rares';

/** Ouvre le choix. `conclure` reçoit les objets choisis (nom de code, et d'où ils viennent : Sac ou coffre-fort) une fois l'échange confirmé. */
export function fenetreChoixLudo(e: EtatObjetsCollection, conclure: (choix: ChoixEchange[]) => void, coches: ReadonlySet<number> = new Set()): void {
  const B = REGLES.brocanteur, rangs = compteEchange(e), choisis = new Set(coches);
  // Chaque objet (du Sac, puis du coffre-fort) a sa place dans la liste : deux exemplaires du même objet se cochent séparément.
  const places = lotsEchange(e).map((x, k) => ({ id: x.id, du: x.du, k }));
  const de = (cat: string) => places.filter((x) => categorieObjetRare(x.id) === cat);
  const f = ouvrirFenetre(`
    <h2>${echap(texteLudo('choixTitre'))}</h2>
    <p class="note">${echap(texteLudo('choixNote'))}</p>
    ${rangs.map((c) => `<section class="lc-rang sr-${c.id}" data-ludo-rang="${c.id}">
      <h3>${pictoCategorie(c.id)}<span>${echap(c.nom)}</span><b data-ludo-compte="${c.id}" aria-live="polite">0 / ${c.faut}</b></h3>
      <div class="lc-objets">${de(c.id).map((x) => `<button type="button" class="lc-objet${x.du === 'coffre' ? ' du-coffre' : ''}" data-ludo-objet="${x.k}" data-ludo-du="${x.du}" aria-pressed="false">${icone(iconeObjetCollection(x.id), 'obj-ico')}<span>${echap(nomObjetCollection(x.id))}</span>${x.du === 'coffre' ? `<em>${echap(texteLudo('choixCoffre'))}</em>` : ''}</button>`).join('')}</div>
    </section>`).join('')}
    <p class="note lc-aide">${echap(texteLudo('choixAide'))}</p>
    <div class="lc-boutons">
      <button type="button" class="secondaire" data-ludo-auto>${echap(texteLudo('choixPourMoi'))}</button>
      <button type="button" class="principal" data-ludo-echanger disabled>${echap(texteLudo('choixEchanger'))}</button>
    </div>
    <button type="button" class="lien" data-ludo-annuler>${echap(texteLudo('choixAnnuler'))}</button>`);
  f.dataset.fenetreLudo = '';
  const bouton = f.querySelector<HTMLButtonElement>('[data-ludo-echanger]')!;
  const nb = (cat: string) => de(cat).filter((x) => choisis.has(x.k)).length;
  const maj = () => {
    f.querySelectorAll<HTMLButtonElement>('[data-ludo-objet]').forEach((b) => b.setAttribute('aria-pressed', String(choisis.has(Number(b.dataset.ludoObjet)))));
    for (const c of rangs) {
      const n = nb(c.id), compte = f.querySelector<HTMLElement>(`[data-ludo-compte="${c.id}"]`)!;
      compte.textContent = `${n} / ${c.faut}`;
      compte.classList.toggle('complet', n === c.faut);
      // Rangée complète : ses autres objets s'estompent (on en décoche un pour changer).
      f.querySelector<HTMLElement>(`[data-ludo-rang="${c.id}"]`)!.classList.toggle('complet', n === c.faut);
    }
    bouton.disabled = !rangs.every((c) => nb(c.id) === c.faut);
  };
  f.querySelectorAll<HTMLButtonElement>('[data-ludo-objet]').forEach((b) => b.addEventListener('click', () => {
    const k = Number(b.dataset.ludoObjet), cat = categorieObjetRare(places[k].id);
    if (choisis.has(k)) choisis.delete(k);
    else if (nb(cat) < B.parCategorie) choisis.add(k);
    else return; // rangée déjà complète : il faut d'abord en décocher un
    jouer('pop'); maj();
  }));
  f.querySelector('[data-ludo-auto]')!.addEventListener('click', () => { choisis.clear(); for (const k of choisirPourMoi(e)) choisis.add(k); jouer('pop'); maj(); });
  f.querySelector('[data-ludo-annuler]')!.addEventListener('click', fermerFenetre);
  bouton.addEventListener('click', () => confirmer(e, [...choisis].sort((a, b) => a - b), conclure));
  maj();
}

// La confirmation : les objets donnés, ce qu'on reçoit, « Oui, échanger » ou retour au choix (qui reste coché).
function confirmer(e: EtatObjetsCollection, places: number[], conclure: (choix: ChoixEchange[]) => void): void {
  // Les objets donnés, rangés comme à l'écran de choix : l'Exploration d'abord, puis les Combats.
  const rang = (id: string) => REGLES.brocanteur.accepte.indexOf(categorieObjetRare(id));
  const lots = lotsEchange(e), ids = places.map((k) => ({ id: lots[k].id, du: lots[k].du })).sort((a, b) => rang(a.id) - rang(b.id));
  const f = ouvrirFenetre(`
    <h2>${echap(texteLudo('confirmeTitre'))}</h2>
    <p class="note">${echap(texteLudo('confirme'))}</p>
    <ul class="lc-donnes">${ids.map((x) => `<li class="sr-${categorieObjetRare(x.id)}" data-ludo-du="${x.du}">${icone(iconeObjetCollection(x.id), 'obj-ico')}<span>${echap(nomObjetCollection(x.id))}${x.du === 'coffre' ? ` <em>${echap(texteLudo('choixCoffre'))}</em>` : ''}</span></li>`).join('')}</ul>
    <div class="lc-boutons">
      <button type="button" class="secondaire" data-ludo-retour>${echap(texteLudo('confirmeNon'))}</button>
      <button type="button" class="principal" data-ludo-oui>${echap(texteLudo('confirmeOui'))}</button>
    </div>`);
  f.dataset.fenetreLudoConfirme = '';
  f.querySelector('[data-ludo-retour]')!.addEventListener('click', () => fenetreChoixLudo(e, conclure, new Set(places)));
  f.querySelector('[data-ludo-oui]')!.addEventListener('click', () => { fermerFenetre(); conclure(ids); });
}
