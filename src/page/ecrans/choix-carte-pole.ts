// Fenêtre « Choisir ta carte » du chat du pôle (04/12/2026, idée de Corentin inspirée de Clash Royale, au style
// WBC) : deux onglets.
//   • Demande : mes cartes de la rareté permise aujourd'hui (filtres par rareté), avec la jauge de leur prochaine
//     fusion ; on en touche une, puis « Demander ».
//   • Échanger : mes doubles (tri rareté, doubles, nation) ; on en touche un, puis « Proposer en transfert ».
// Règles des demandes : src/page/dons-pole.ts.

import { CARTES_CLASSIQUE, CARTES_NOEL, DONS_POLE, LUTTEURS, PRIX_ECHANGE_CHAMPION, trouverLutteur, type DefLutteur } from '../../moteur';
import { NOM_RARETE } from '../carte';
import { nbExemplaires, prochaineFusion } from '../collection';
import { doublesDe } from '../club';
import { carteDemandable, estChampionEchangeable, raretesDuJour } from '../dons-pole';
import { S, echap } from './commun';
import { fermerFenetre, ouvrirFenetre } from './combat';
import { miniCarteLutteur } from './club';
import { niveauDe } from './accueil';

export type OngletChoix = 'demande' | 'echange';
type Tri = 'rarete' | 'doubles' | 'nation';
const ORDRE = ['commune', 'rare', 'epique', 'legendaire', 'champion'];

interface Actions { demander: (id: string) => Promise<void>; proposer: (id: string) => Promise<void> }

// Bas de la carte : jauge de la prochaine fusion (verte quand elle est possible).
function jaugeFusion(id: string): string {
  const f = prochaineFusion(S.collection, id);
  if (!f) return '<span class="jauge-fusion max">Max</span>';
  const pret = f.doublesDispo >= f.doublesNecessaires;
  const pct = Math.min(100, Math.round((f.doublesDispo / Math.max(1, f.doublesNecessaires)) * 100));
  return `<span class="jauge-fusion ${pret ? 'pret' : ''}" aria-label="${f.doublesDispo} doubles sur ${f.doublesNecessaires} pour la fusion"><i style="width:${pct}%"></i><b>${f.doublesDispo}/${f.doublesNecessaires}</b></span>`;
}

export function fenetreChoixCarte(onglet: OngletChoix, actions: Actions, filtre = 'toutes', tri: Tri = 'rarete', choisi: string | null = null, message = '') {
  const raretes = raretesDuJour(Date.now());
  const rouvrir = (o: Partial<{ onglet: OngletChoix; filtre: string; tri: Tri; choisi: string | null; message: string }>) =>
    fenetreChoixCarte(o.onglet ?? onglet, actions, o.filtre ?? filtre, o.tri ?? tri, o.choisi === undefined ? choisi : o.choisi, o.message ?? '');
  let corps: string, bouton: string;
  if (onglet === 'demande') {
    const toutes: DefLutteur[] = [...LUTTEURS, ...CARTES_NOEL, ...CARTES_CLASSIQUE]
      .filter((l) => carteDemandable(l.id) && raretes.includes(l.rarete) && nbExemplaires(S.collection, l.id) > 0);
    const cartes = toutes.filter((l) => filtre === 'toutes' || l.rarete === filtre)
      .sort((a, b) => ORDRE.indexOf(b.rarete) - ORDRE.indexOf(a.rarete) || a.nom.localeCompare(b.nom));
    const limite = raretes.map((r) => `<b class="r-${r}">${DONS_POLE.quantite[r]} ${NOM_RARETE[r as keyof typeof NOM_RARETE].toLowerCase()}${DONS_POLE.quantite[r] > 1 ? 's' : ''}</b>`).join(' ou ');
    corps = `<div class="bandeau-choix">Aujourd'hui, tu peux demander :<br>${limite}</div>
      <div class="puces tri" role="group" aria-label="Filtrer par rareté">${['toutes', ...raretes].map((r) => `<button class="puce ${filtre === r ? 'actif' : ''}" data-filtre="${r}" aria-pressed="${filtre === r}">${r === 'toutes' ? 'Toutes' : NOM_RARETE[r as keyof typeof NOM_RARETE]}</button>`).join('')}</div>
      ${cartes.length
        ? `<div class="grille-mini miniatures grille-choix">${cartes.map((l) => `<button class="choix-double ${choisi === l.id ? 'pris' : ''}" data-choix="${l.id}" aria-pressed="${choisi === l.id}">${miniCarteLutteur(l, jaugeFusion(l.id), '', niveauDe(l.id))}</button>`).join('')}</div>`
        : '<p class="note">Aucune de tes cartes ne peut être demandée aujourd\'hui avec ce filtre.</p>'}`;
    bouton = choisi ? `<button class="principal" data-valider>Demander ${echap(trouverLutteur(choisi).nom)}</button>` : '<p class="note">Touche la carte que tu veux demander.</p>';
  } else {
    const doubles = Object.entries(doublesDe(S.collection)).map(([id, n]) => ({ l: trouverLutteur(id), n: Number(n) }))
      .sort((a, b) => tri === 'doubles' ? b.n - a.n || a.l.nom.localeCompare(b.l.nom)
        : tri === 'nation' ? a.l.nation.localeCompare(b.l.nation) || a.l.nom.localeCompare(b.l.nom)
          : ORDRE.indexOf(b.l.rarete) - ORDRE.indexOf(a.l.rarete) || a.l.nom.localeCompare(b.l.nom));
    corps = `<div class="bandeau-choix">Propose un de tes doubles : un membre du pôle touche « Je prends » et vous faites le transfert ensemble.<br><small>Un Champion du Monde s'échange seulement contre un autre Champion, ${PRIX_ECHANGE_CHAMPION} pièces chacun.</small></div>
      <div class="puces tri" role="group" aria-label="Trier tes doubles">${(['rarete', 'doubles', 'nation'] as Tri[]).map((t) => `<button class="puce ${tri === t ? 'actif' : ''}" data-tri="${t}" aria-pressed="${tri === t}">${{ rarete: 'Rareté', doubles: 'Doubles', nation: 'Nation' }[t]}</button>`).join('')}</div>
      ${doubles.length
        ? `<div class="grille-mini miniatures grille-choix">${doubles.map(({ l, n }) => `<button class="choix-double ${choisi === l.id ? 'pris' : ''}" data-choix="${l.id}" aria-pressed="${choisi === l.id}">${miniCarteLutteur(l, estChampionEchangeable(l.id) ? `×${n} · ${PRIX_ECHANGE_CHAMPION} 🪙` : `×${n} en trop`, '', niveauDe(l.id))}</button>`).join('')}</div>`
        : '<p class="note">Tu n\'as aucun double pour l\'instant.</p>'}`;
    bouton = choisi ? `<button class="principal" data-valider>Proposer ${echap(trouverLutteur(choisi).nom)} en transfert</button>` : '<p class="note">Touche le double que tu proposes.</p>';
  }
  const f = ouvrirFenetre(`
    <div class="choix-carte-pole">
      <div class="cc-tete"><h2>${onglet === 'demande' ? 'Choisir la carte à demander' : 'Choisir le double à échanger'}</h2><button class="fermer-croix" data-fermer aria-label="Fermer">✕</button></div>
      <nav class="onglets-classement cc-onglets" role="tablist">
        <button class="${onglet === 'demande' ? 'actif' : ''}" role="tab" aria-selected="${onglet === 'demande'}" data-onglet-choix="demande">Demande</button>
        <button class="${onglet === 'echange' ? 'actif' : ''}" role="tab" aria-selected="${onglet === 'echange'}" data-onglet-choix="echange">Échanger</button>
      </nav>
      <div class="cc-corps">${corps}</div>
      <div class="cc-bas">${message ? `<p class="erreur" role="alert">${message}</p>` : ''}${bouton}</div>
    </div>`, true);
  const grille = f.querySelector<HTMLElement>('.cc-corps')!;
  const garderDefilement = (fn: () => void) => { const y = grille.scrollTop; fn(); const g = document.querySelector<HTMLElement>('.cc-corps'); if (g) g.scrollTop = y; };
  f.querySelectorAll<HTMLButtonElement>('[data-onglet-choix]').forEach((b) => b.addEventListener('click', () => rouvrir({ onglet: b.dataset.ongletChoix as OngletChoix, choisi: null, filtre: 'toutes' })));
  f.querySelectorAll<HTMLButtonElement>('[data-filtre]').forEach((b) => b.addEventListener('click', () => rouvrir({ filtre: b.dataset.filtre!, choisi: null })));
  f.querySelectorAll<HTMLButtonElement>('[data-tri]').forEach((b) => b.addEventListener('click', () => rouvrir({ tri: b.dataset.tri as Tri })));
  f.querySelectorAll<HTMLButtonElement>('[data-choix]').forEach((b) => b.addEventListener('click', () =>
    garderDefilement(() => rouvrir({ choisi: choisi === b.dataset.choix ? null : b.dataset.choix! }))));
  const v = f.querySelector<HTMLButtonElement>('[data-valider]');
  v?.addEventListener('click', () => {
    if (!choisi) return;
    v.disabled = true;
    (onglet === 'demande' ? actions.demander(choisi) : actions.proposer(choisi))
      .then(() => fermerFenetre())
      .catch((e) => garderDefilement(() => rouvrir({ message: echap((e as Error).message) })));
  });
}
