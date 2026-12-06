// Jetons de Noël et Marché de Noël (0.95.0, plan validé par Corentin le 05/12/2026) : quêtes « Gagne 5
// combats avec… » (toutes visibles), solde de jetons et Marché (dans la Boutique, à la place de la boutique de
// Noël en pièces). Logique : src/page/noel.ts ; chiffres : EVENEMENT_NOEL.jetons.

import { EVENEMENT_NOEL as N } from '../../moteur';
import { acheterMarche, boosterNoelAchete, evenementNoelEnCours, jetonsDe, marquerNoel, prixMarche, progresJetons, queteJetonsFaite, type AchatMarche, type QueteJetons } from '../noel';
import { joindreObjets, objetStyleNoel, sauver } from '../collection';
import { S, echap } from './commun';
import { annoncer } from './progression';

const BASE = import.meta.env?.BASE_URL ?? './';
// Jeton de Noël : icône peinte de la planche G2 (0.100.0).
export const JETON = `<img class="jeton-noel" src="${BASE}ui/icones/jeton-noel.webp" alt="" aria-hidden="true" decoding="async">`;
const fin = () => new Date(`${N.fin}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });

export function annoncerJetons(finies: QueteJetons[]) {
  if (!finies.length) return;
  const n = finies.reduce((a, q) => a + q.jetons, 0);
  sauver(S.collection);
  annoncer(`+${n} jetons de Noël !`, '#boutique', `Quête réussie : gagne 5 combats avec ${finies.map((q) => q.titre).join(', ')}`, 'À dépenser au Marché de Noël (Boutique)');
}

export function blocQuetesJetons(jour: string): string {
  if (!evenementNoelEnCours(jour)) return '';
  const c = S.collection;
  const lignes = N.jetons.quetes.map((q) => {
    const fait = queteJetonsFaite(c, q.id);
    const n = Math.min(q.but, progresJetons(c, q.id));
    return `<li class="qj${fait ? ' faite' : ''}"><span class="qj-corps"><b>Gagne ${q.but} combats avec ${echap(q.titre)}</b>
      <span class="qn-jauge"><i style="width:${Math.round((n / q.but) * 100)}%"></i></span><small>${fait ? '✓ Réussie' : `${n}/${q.but}`}</small></span>
      <span class="qj-gain">${JETON}<b>${q.jetons}</b></span></li>`;
  }).join('');
  return `<section class="bloc quetes-jetons" style="--fond-noel:url('${BASE}ui/fonds/evenement-noel.webp')">
    <h2>${JETON} Jetons de Noël <small>${jetonsDe(c).toLocaleString('fr-FR')} jetons</small></h2>
    <p class="note">Chaque quête rapporte des jetons, à dépenser au <a class="lien" href="#boutique">Marché de Noël</a> jusqu'au ${fin()}. Ensuite, chaque jeton qui reste devient ${N.jetons.piecesParJeton} pièces.</p>
    <ul class="liste-qj">${lignes}</ul></section>`;
}

// Offre encore trop chère (audit visuel du 05/12/2026, fiche 1) : bouton vert atténué et petite jauge dorée
// « 120 / 150 » (le chemin, pas le manque ; plus de rouge).
export const jaugeMarche = (a: number, prix: number, bouton: string) =>
  `<span class="prix-jauge">${bouton}<span class="pj-barre" aria-hidden="true"><i style="width:${Math.min(100, Math.round((a / prix) * 100))}%"></i></span><small>${a.toLocaleString('fr-FR')} / ${prix.toLocaleString('fr-FR')}</small></span>`;

// Le Marché (dans la Boutique), quand l'administrateur l'a ouvert. refaire : réafficher la Boutique.
export function blocMarche(jour: string): string {
  const c = S.collection;
  const offre = (quoi: AchatMarche, titre: string, texte: string, image: string) => {
    const pris = quoi === 'booster' && boosterNoelAchete(c, jour);
    const prix = prixMarche(quoi);
    const ok = jetonsDe(c) >= prix;
    return `<div class="offre-noel"><img src="${image}" alt=""><span><b>${titre}</b><small>${texte}</small></span>
      ${pris ? '<button class="secondaire petit-bouton" disabled>Acheté</button>'
        : ok ? `<button class="achat petit-bouton" data-marche="${quoi}">${prix} ${JETON}</button>`
        : jaugeMarche(jetonsDe(c), prix, `<button class="achat petit-bouton attenue" data-marche="${quoi}" disabled>${prix} ${JETON}</button>`)}</div>`;
  };
  return `<section class="bloc boutique-noel marche-noel" style="--fond-noel:url('${BASE}ui/fonds/evenement-noel.webp')">
    <h2><img class="titre-serie" src="${BASE}ui/noel/serie-noel.webp" alt=""> Marché de Noël <small>${JETON} ${jetonsDe(c).toLocaleString('fr-FR')}</small></h2>
    <p class="note">Tout se paie en jetons de Noël (quêtes « Gagne 5 combats avec… » dans Collection, onglet ❄ Noël). Jusqu'au ${fin()}.</p>
    ${offre('style', 'Style Noël', 'Neige et père Noël sur la carte de ton choix (Collection, onglet Noël).', `${BASE}ui/noel/badge-pere-noel.webp`)}
    ${offre('carte', 'Carte de la série Noël', 'Une carte Noël au hasard, si possible une nouvelle.', `${BASE}ui/noel/serie-noel.webp`)}
    ${offre('booster', 'Booster de Noël', `${N.cartesBooster} cartes Noël différentes, en priorité des nouvelles. Un par jour.`, `${BASE}ui/boosters/noel.webp`)}
    <div class="offre-noel"><img class="stand-objets" src="${BASE}ui/noel/stand-objets.webp" alt=""><span><b>Objets de lutteur</b><small>Maillots, casques, écouteurs, outils d'entraînement (niveaux I et II), dans la boutique d'objets, onglet Noël.</small></span><button class="achat petit-bouton" data-marche-objets>Voir</button></div>
    ${offre('buff', 'Buff +1 %', 'Un buff de +1 % de statistiques à poser sur une carte (définitif).', `${BASE}ui/icones/buff-1.webp`)}
  </section>`;
}

export function brancherMarche(racine: ParentNode, jour: string, refaire: (msg?: string) => void, reveler: (titre: string, boosters: ReturnType<typeof marquerNoel>, suite: () => void) => void) {
  racine.querySelectorAll<HTMLButtonElement>('[data-marche]').forEach((b) => b.addEventListener('click', () => {
    b.disabled = true;
    const quoi = b.dataset.marche as AchatMarche;
    const r = acheterMarche(S.collection, quoi, jour, true, Math.random);
    if ('erreur' in r) { refaire(`<p class="erreur marge">${echap(r.erreur)}</p>`); return; }
    sauver(S.collection);
    if (r.booster) reveler('Marché de Noël', [r.booster], () => refaire());
    else if (quoi === 'style') reveler('Marché de Noël', marquerNoel(joindreObjets([], [objetStyleNoel(1)])), () => refaire('<p class="succes marge">Style Noël ajouté : pose-le sur la carte de ton choix dans Collection, onglet ❄ Noël.</p>'));
    else refaire('<p class="succes marge">Buff +1 % ajouté : pose-le sur une carte depuis sa fiche (Collection).</p>');
  }));
}

