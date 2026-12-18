// La boutique « Prime Time » (étape 5 du menu principal, Corentin, 17/12/2026 : couchée, refaite en onglets, les skins « à gagner »).
// Un onglet par rayon : À la une (la bannière de l'événement, les plus populaires), Offre du jour, Boosters, Objets, Buffs,
// Pièces, Champions, Mercato, À gagner. Les rayons et leurs achats sont ceux d'avant (club.ts : blocBoosters…, brancherBoutique) :
// mêmes prix, mêmes vérifications. Textes : REGLES.primeTime.boutique.
import { REGLES } from '../../moteur/config';
import { cheminImage } from '../../moteur/menu-principal';
import { jouer } from '../son';
import { S, app, echap } from './commun';
import { blocBoosters, blocBoostersBeach, blocBoutiqueDuJour, blocBuffs, blocChampions, blocMercato, blocPieces, brancherBoutique } from './club';
import { blocBoutiqueObjets } from './boutique-objets';
import { prendreSectionDemandee } from './defiler';
import { icone } from './icones';
import { coucherEcran, revenir } from './menu-principal';
import { jourDe, offreDuJour, offrePrise } from '../club';
import { visuelPaquet } from './fin';

const B = REGLES.primeTime.boutique, T = REGLES.primeTime.textes;
type Onglet = (typeof B.onglets)[number]['id'];
const IMG = import.meta.env?.BASE_URL ?? './';
let onglet: Onglet = 'une';

/** Ouvre la boutique sur un onglet (depuis un autre écran). */
export function ouvrirBoutique(o: Onglet = 'une'): void {
  onglet = o;
  if (location.hash === B.adresse) ecranBoutique(); else location.hash = B.adresse;
}

// « Les plus populaires » : de grandes cartes qui achètent directement (mêmes boutons qu'au rayon) ou ouvrent leur onglet.
function populaires(): string {
  const c = S.collection, jour = jourDe(), o = offreDuJour(jour), prise = offrePrise(c, jour);
  const E = REGLES.economie;
  // `visuel` : une image du jeu (chemin) ou le paquet dessiné (HTML).
  const carte = (visuel: string, etiquette: string, titre: string, ligne: string, bouton: string, attrs: string, ok = true) => `<article class="pt-bt-carte">
    ${visuel.trim().startsWith('<') ? `<div class="pt-bt-paquet">${visuel}</div>` : `<img src="${IMG}${visuel}" alt="" loading="lazy">`}
    <div class="pt-etiquettes"><span>${echap(etiquette)}</span></div>
    <h3 class="pt-titre">${echap(titre)}</h3><p>${ligne}</p>
    <button type="button" class="pt-titre pt-contour-bouton" ${attrs}${ok ? '' : ' disabled'}>${bouton}</button>
  </article>`;
  const prix = (n: number) => `${n} ${icone('piece', 'prix-ico')}`;
  const paquet = (t: 'classique' | 'rare' | 'epique') => visuelPaquet({ type: t, cartes: Array(REGLES.collection.boosters[t].cartes).fill(''), nouvelles: [] });
  return [
    carte(paquet(o.type), 'Aujourd’hui', 'Offre du jour', `Booster ${o.type === 'epique' ? 'épique' : o.type === 'rare' ? 'rare' : 'classique'} à −${Math.round(E.offreDuJour.reduction * 100)}\u00a0%`, prise ? 'Acheté ✓' : prix(o.prix), 'data-offre-jour', !prise && c.dollars >= o.prix),
    carte(paquet('rare'), 'Booster', 'Booster rare', `${REGLES.collection.boosters.rare.cartes} cartes, une rare au moins`, prix(E.prixBooster.rare), 'data-acheter="rare"', c.dollars >= E.prixBooster.rare),
    carte(paquet('epique'), 'Booster', 'Booster épique', `${REGLES.collection.boosters.epique.cartes} cartes, une épique garantie`, prix(E.prixBooster.epique), 'data-acheter="epique"', c.dollars >= E.prixBooster.epique),
    carte('ui/icones/malle-pieces.webp', 'Pièces', 'Des pièces', 'Les packs de pièces', 'Voir ▸', 'data-bt-onglet="pieces"'),
    carte('ui/or-email/quad.webp', 'À gagner', 'Skins', 'Véhicules et parachutes de l’aventure', 'Voir ▸', 'data-bt-onglet="gagner"'),
  ].join('');
}

// « À gagner » : les skins des équipements (véhicules, parachutes) et où les gagner ; rien ne s'achète.
function aGagner(): string {
  const miens = new Set(S.collection.equipements?.skins ?? []);
  const skins = REGLES.equipements.objets.flatMap((o) => o.skins.map((k) => ({ ...k, objet: o.nom })));
  return `<p class="pt-bt-note">${echap(B.gagnerTexte)}</p>
    <div class="pt-bt-grille">${skins.map((k) => `<article class="pt-bt-carte pt-bt-skin${miens.has(k.id) ? ' gagne' : ''}">
      <img src="${IMG}${k.image}" alt="" loading="lazy">
      <div class="pt-etiquettes"><span>${echap(k.objet)}</span></div>
      <h3 class="pt-titre">${echap(k.nom)}</h3>
      <p>${miens.has(k.id) ? echap(B.gagne) : echap(k.obtenir)}</p>
    </article>`).join('')}</div>
    <p class="pt-bt-note">${echap(B.gagnerLutteurs)}</p>`;
}

function contenu(o: Onglet): string {
  const jour = jourDe();
  switch (o) {
    case 'une': return `<div data-boutique-noel class="pt-bt-banniere"></div>
      <section class="pt-bt-une" style="--pt-img:url(${IMG}${cheminImage(B.banniere.image)})" aria-label="${echap(B.banniere.titre)}">
        <div class="pt-etiquettes"><span class="pt-vif">${echap(B.banniere.etiquette)}</span></div>
        <h2 class="pt-titre">${echap(B.banniere.titre)}</h2><p>${echap(B.banniere.ligne)}</p>
        <button type="button" class="pt-titre pt-vif-bouton" data-bt-onglet="boosters">${echap(B.banniere.bouton)} ▸</button>
      </section>
      <h2 class="pt-titre pt-bt-titre">${echap(B.populaires)}</h2><div class="pt-bt-rangee">${populaires()}</div>`;
    case 'jour': return blocBoutiqueDuJour();
    case 'boosters': return blocBoosters() + blocBoostersBeach(jour);
    case 'objets': return blocBoutiqueObjets(jour);
    case 'buffs': return blocBuffs();
    case 'pieces': return blocPieces();
    case 'champions': return blocChampions();
    case 'mercato': return blocMercato();
    case 'gagner': return aGagner();
  }
}

export function ecranBoutique(message = ''): void {
  S.partie = null;
  // Une partie demandée par un autre écran (le « + » des pièces, le stand Nemea…) : son onglet.
  const demandee = prendreSectionDemandee();
  const versOnglet = demandee ? (B.sections[demandee] as Onglet | undefined) : undefined;
  if (versOnglet) onglet = versOnglet;
  const c = S.collection;
  app.innerHTML = `<main class="pt-menu pt-boutique pt-ecran" aria-label="${echap(B.titre)}">
    <header class="pt-entete">
      <button type="button" class="pt-retour-haut" data-bt="retour">‹ Retour</button>
      <h1 class="pt-titre pt-av-titre">${echap(B.titre)}</h1>
      <span class="pt-vide"></span>
      <span class="pt-pieces">${c.dollars ?? 0} <small>pièces</small></span>
    </header>
    <nav class="pt-bt-onglets" role="tablist" aria-label="Rayons de la boutique">
      ${B.onglets.map((x) => `<button type="button" role="tab" aria-selected="${x.id === onglet}" data-bt-onglet="${x.id}">${echap(x.nom)}</button>`).join('')}
    </nav>
    <section class="pt-bt-contenu" role="tabpanel">
      ${message}
      ${contenu(onglet)}
    </section>
  </main>`;
  const page = app.querySelector<HTMLElement>('.pt-boutique')!;
  page.querySelector('[data-bt="retour"]')!.addEventListener('click', () => { jouer('clic'); revenir(); });
  page.querySelectorAll<HTMLElement>('[data-bt-onglet]').forEach((b) => b.addEventListener('click', () => {
    jouer('clic');
    onglet = b.dataset.btOnglet as Onglet;
    ecranBoutique();
  }));
  // Les achats : ceux des rayons d'avant, branchés sur ce qui est affiché ; après un achat, la boutique se redessine.
  brancherBoutique(page, (m = '') => ecranBoutique(m));
  coucherEcran(page);
  void T;
}
