// Défi du jour (0.96.0, plan validé par Corentin le 05/12/2026) : la tuile de l'écran Combat, le lancement et
// la fin du combat. Règles : src/page/defi-jour-regles.ts ; chiffres et liste de Claude : DEFI_JOUR, DEFIS_JOUR.

import { noterMystereDefi } from '../mystere';
import { REGLES, trouverLutteur, type EtatCombat } from '../../moteur';
import { NOM_RARETE } from '../carte';
import { gagnerMedailles, joindreGains, joindreObjets, ouvrirBooster, sauver, type Booster } from '../collection';
import { conditionRemplie, defiDu, estWeekEnd, etatDuJour, listeClaude, partEssai, recompenseDefi, texteCondition, type DefiJour } from '../defi-jour-regles';
import { evenementNoelEnCours, gagnerJetons } from '../noel';
import { objetDefiDuJour } from '../objets-noel';
import { objetDefiNemea } from '../objets-nemea';
import { evenementNemeaEnCours } from '../marques';
import { nomObjet } from '../objets';
import { statsDe } from '../stats-joueur';
import { jourDe } from '../club';
import { estAdmin } from '../dev';
import { S, echap, nouvelleGraine } from './commun';
import { lancerAvecCarte } from './combat';

const BASE = import.meta.env?.BASE_URL ?? './';
export const defiDuJour = () => defiDu(jourDe());
const etat = () => etatDuJour(S.collection.defiJour, jourDe());

function texteGain(jour: string, essai: number): string {
  const r = recompenseDefi(jour, essai, evenementNoelEnCours(jour));
  const p: string[] = [];
  if (r.booster) p.push(`1 booster ${r.booster === 'classique' ? 'classique' : r.booster === 'rare' ? 'rare' : 'épique'}`);
  if (r.medailles) p.push(`${r.medailles} médailles`);
  if (r.pieces) p.push(`${r.pieces} pièces`);
  if (r.jetons) p.push(`${r.jetons} jetons de Noël`);
  // Objet de lutteur du défi réussi pendant les événements (rapport de nuit du 06/12/2026 : il n'était pas affiché).
  if (evenementNoelEnCours(jour)) p.push(`1 objet : ${nomObjet(objetDefiDuJour(jour))}`);
  else if (evenementNemeaEnCours(jour)) p.push(`1 objet Nemea : ${nomObjet(objetDefiNemea(jour))}`);
  return p.join(' + ');
}

// La tuile de l'écran Combat (après les premiers combats, pas pour un tout nouveau joueur).
export function blocDefiJour(): string {
  if (S.collection.combatsOrdi < REGLES.chrono.combatsSansChrono) return '';
  const jour = jourDe();
  const d = defiDuJour();
  const e = etat();
  const carte = trouverLutteur(d.carte), adv = trouverLutteur(d.adversaire);
  const special = d.source === 'special';
  const prochain = e.essais + 1;
  const admin = estAdmin() ? (() => { const l = listeClaude(jour); return `<p class="note">🛠 Liste de Claude : ${l.restants} défi${l.restants > 1 ? 's' : ''} restant${l.restants > 1 ? 's' : ''} · épuisée le ${l.epuiseeLe}${l.restants === 0 ? ' : <b>demande une nouvelle liste à Claude</b>' : ''}.</p>`; })() : '';
  return `<section class="bloc defi-jour${special ? ' special' : ''}${e.reussi ? ' reussi' : ''}" style="--fond-defi:url('${BASE}ui/fonds/entrainement.webp')">
    <img class="defi-darius" src="${BASE}personnages/darius/expressions/${special ? 'mefiant' : 'malin'}.webp" alt="">
    <div class="defi-corps">
      <h2><img class="defi-ico" src="${BASE}ui/icones/defi-jour.webp" alt="" aria-hidden="true">${special ? 'Défi du jour – Spécial' : 'Défi du jour'}${e.reussi ? ' <small>✓ Réussi</small>' : ''}</h2>
      <p class="defi-titre">${echap(d.titre)}</p>
      <p><b>${echap(texteCondition(d.condition))}</b> avec <b>${echap(carte.nom)}</b> (${NOM_RARETE[carte.rarete]}, carte prêtée) contre <b>${echap(adv.nom)}</b>, ordinateur ${d.niveau === 'fort' ? 'fort' : 'normal'}.</p>
      ${e.reussi ? '<p class="note">Reviens demain pour un nouveau défi.</p>'
        : `<p class="note">${estWeekEnd(jour) ? 'Week-end' : 'Aujourd\'hui'} : ${texteGain(jour, prochain)}${prochain > 1 ? ` (essai ${prochain})` : ''}. Moins tu fais d'essais, plus tu gagnes ; le premier essai ne compte pas.</p>
           <button class="principal" data-defi-jour>Relever le défi${e.essais ? ` · essai ${prochain}` : ''}</button>`}
      ${admin}
    </div>
  </section>`;
}

// Monde ouvert (étape B2) : ce que dit le personnage du Défi du jour.
export function resumeDefiJour(): { etat: 'neuf' | 'encours' | 'fait' | 'ferme'; essais: number; adversaire: string; texte: string } {
  const d = defiDuJour(), e = etat();
  const carte = trouverLutteur(d.carte), adv = trouverLutteur(d.adversaire);
  const ouvert = S.collection.combatsOrdi >= REGLES.chrono.combatsSansChrono;
  return {
    etat: !ouvert ? 'ferme' : e.reussi ? 'fait' : e.essais ? 'encours' : 'neuf', essais: e.essais, adversaire: adv.nom,
    texte: `${texteCondition(d.condition)} avec ${carte.nom} (carte prêtée) contre ${adv.nom}.`,
  };
}

export function brancherDefiJour(racine: ParentNode) {
  racine.querySelector('[data-defi-jour]')?.addEventListener('click', () => lancerDefiJour());
}

export function lancerDefiJour() {
  const d = defiDuJour();
  const e = etat();
  if (e.reussi) return;
  S.collection.defiJour = { ...e, essais: e.essais + 1 };
  sauver(S.collection);
  lancerAvecCarte(trouverLutteur(d.carte), d.adversaire, nouvelleGraine(), d.niveau);
  S.defiJour = d;
  S.bonusCeCombat = false; // le bonus du tutoriel reste pour la Carrière
}

// Fin du combat d'un défi du jour : récompense si la condition est remplie, sinon un message.
export function finDefiJour(d: DefiJour, e: EtatCombat, moi: 0 | 1): { paquet: { titre: string; boosters: Booster[]; ouvert: boolean } | null; message: string } {
  const jour = d.jour;
  const st = etatDuJour(S.collection.defiJour, jour);
  if (st.reussi || jour !== jourDe()) return { paquet: null, message: 'Ce défi est déjà fini : un nouveau défi t\'attend demain.' };
  if (!conditionRemplie(d.condition, e, moi)) {
    return { paquet: null, message: e.vainqueur === moi ? `Victoire, mais le défi demande : ${texteCondition(d.condition).toLowerCase()}. Retente ta chance !` : 'Défi raté : retente ta chance, le premier essai ne compte pas.' };
  }
  S.collection.defiJour = { ...st, reussi: true };
  statsDe(S.collection).defis++;
  const r = recompenseDefi(jour, st.essais, evenementNoelEnCours(jour));
  let boosters: Booster[] = r.booster ? [ouvrirBooster(S.collection, Math.random, r.booster)] : [];
  if (r.medailles) boosters = joindreGains(boosters, gagnerMedailles(S.collection, r.medailles));
  if (r.pieces) { S.collection.dollars += r.pieces; boosters = joindreObjets(boosters, [], r.pieces, 'Défi du jour'); }
  if (r.jetons) gagnerJetons(S.collection, r.jetons);
  noterMystereDefi(S.collection, jour); // quête mystère du facteur : plusieurs jours d'affilée
  sauver(S.collection);
  const pc = Math.round(partEssai(st.essais) * 100);
  return {
    paquet: { titre: `Défi du jour réussi${st.essais > 1 ? ` (essai ${st.essais}, ${pc} %)` : ''}${r.jetons ? ` · +${r.jetons} jetons de Noël` : ''}`, boosters, ouvert: false },
    message: '',
  };
}
