// Réactions pendant un combat (0.97.0) : le bouton rond sous le coin rouge, le panneau de choix, la bulle, la réponse de
// l'ordinateur et les réactions de l'ami en ligne (coupables). Règles et liste : src/page/reactions.ts.

import { REACTIONS } from '../../moteur';
import { sauver } from '../collection';
import { choixReactions, montrerBulle, noterEnvoi, peutReagir, reponseOrdi } from '../reactions';
import { S } from './commun';

// Audit du 05/12/2026 (fiche 6) : un rond bleu (secondaire) toujours au même endroit, sous le coin rouge du joueur.
export const boutonReactions = () => (S.tuto ? '' : `<button class="reac-rond" data-reactions aria-label="Réagir"><img src="${import.meta.env?.BASE_URL ?? './'}ui/icones/reactions.webp" alt="" aria-hidden="true"></button>`);

function fermerPanneau() { document.querySelector('.reac-panneau')?.remove(); document.querySelector('.reac-voile')?.remove(); }

function ouvrirPanneau() {
  fermerPanneau();
  const voile = document.createElement('div');
  voile.className = 'reac-voile';
  voile.addEventListener('click', fermerPanneau);
  const p = document.createElement('div');
  p.className = 'reac-panneau';
  p.setAttribute('role', 'dialog');
  p.setAttribute('aria-label', 'Réactions');
  const muet = !!S.collection.reactionsMuettes;
  p.innerHTML = `<header><b>Réagir</b><button class="lien" data-reac-fermer>Fermer</button></header>
    ${choixReactions(S.collection, false)}
    <label class="reac-muet"><input type="checkbox" data-reac-muet ${muet ? 'checked' : ''}> Couper les réactions de ${S.mode === 'ligne' ? 'mon adversaire' : 'l\'ordinateur'}</label>
    <p class="note">D'autres réactions se gagnent avec ton niveau et tes badges (Profil).</p>`;
  p.querySelector('[data-reac-fermer]')?.addEventListener('click', fermerPanneau);
  p.querySelector<HTMLInputElement>('[data-reac-muet]')?.addEventListener('change', (ev) => {
    S.collection.reactionsMuettes = (ev.target as HTMLInputElement).checked || undefined;
    sauver(S.collection);
  });
  p.querySelectorAll<HTMLButtonElement>('[data-reaction]').forEach((b) => b.addEventListener('click', () => {
    fermerPanneau();
    reagir(b.dataset.reaction!);
  }));
  document.body.append(voile, p);
  addEventListener('hashchange', fermerPanneau, { once: true });
}

function reagir(id: string) {
  if (!peutReagir()) return;
  noterEnvoi();
  montrerBulle(id, 'moi');
  if (S.mode === 'ligne') { S.duel?.reagir(id); return; }
  // Contre l'ordinateur : il répond parfois (aléa d'affichage seulement, sans effet sur le combat).
  const r = reponseOrdi(Math.random);
  if (r && !S.collection.reactionsMuettes) setTimeout(() => { if (document.querySelector('main.combat')) montrerBulle(r, 'lui'); }, REACTIONS.ordiRepondDelaiMs);
}

export function brancherReactions(racine: ParentNode) {
  racine.querySelector('[data-reactions]')?.addEventListener('click', ouvrirPanneau);
}

// En ligne : les réactions de l'ami s'affichent (sauf si je les ai coupées).
export function ecouterReactionsAmi() {
  S.duel?.surReactionAmi((rx) => {
    if (S.mode === 'ligne' && !S.collection.reactionsMuettes && document.querySelector('main.combat')) montrerBulle(rx.id, 'lui');
  });
}
