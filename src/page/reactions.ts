// Réactions (0.97.0, plan validé par Corentin le 05/12/2026), côté jeu : celles que le joueur a gagnées, la bulle
// pendant un combat, le choix d'une réaction et son affichage dans les chats. Liste et chiffres : REACTIONS (config) ;
// règles partagées avec le serveur : functions/src/reactions-regles.ts.

import { REACTIONS, type DefReaction } from '../moteur';
import { reactionDe } from '../../functions/src/reactions-regles';
import { niveauCompte, type Collection } from './collection';
import { BADGES, badgesGagnes } from './stats-joueur';
import { jouer } from './son';

const BASE = import.meta.env?.BASE_URL ?? './';
export const imageReaction = (r: DefReaction) => `${BASE}${r.visage}`;
const nomQui = { darius: 'Darius', cocoach: 'Cocoach', jarvis: 'JARVIS' } as const;
// Espace insécable avant « ! ? : » : la ponctuation ne part jamais seule à la ligne.
const phrase = (r: DefReaction) => r.phrase.replace(/ ([!?:])/g, '\u00a0$1');

export function reactionGagnee(c: Collection, r: DefReaction, badges = badgesGagnes(c)): boolean {
  if (!r.gain) return true;
  if ('niveau' in r.gain) return niveauCompte(c) >= r.gain.niveau;
  return badges.includes(r.gain.badge);
}
export function reactionsGagnees(c: Collection): DefReaction[] {
  const b = badgesGagnes(c);
  return REACTIONS.liste.filter((r) => reactionGagnee(c, r, b));
}
export function texteGainReaction(r: DefReaction): string {
  if (!r.gain) return 'Offerte';
  if ('niveau' in r.gain) return `Niveau ${r.gain.niveau}`;
  const id = r.gain.badge;
  return `Badge « ${BADGES.find((x) => x.id === id)?.nom ?? id} »`;
}

// Réaction dans un message de chat (visage + phrase).
export function htmlReactionChat(id: string): string {
  const r = reactionDe(id);
  if (!r) return '';
  return `<span class="reac-chat"><img src="${imageReaction(r)}" alt="${nomQui[r.qui]}" width="44" height="44" loading="lazy"><b>${phrase(r)}</b></span>`;
}

// Le choix d'une réaction : celles gagnées, puis les autres (verrouillées, avec ce qu'il faut pour les gagner).
export function choixReactions(c: Collection, avecVerrouillees = true): string {
  const b = badgesGagnes(c);
  const bouton = (r: DefReaction) => {
    const ok = reactionGagnee(c, r, b);
    return `<button type="button" class="reac-bouton${ok ? '' : ' verrou'}" ${ok ? `data-reaction="${r.id}"` : 'disabled'} title="${ok ? r.phrase : texteGainReaction(r)}">
      <img src="${imageReaction(r)}" alt="" width="40" height="40" loading="lazy"><small>${ok ? phrase(r) : `🔒 ${texteGainReaction(r)}`}</small></button>`;
  };
  const liste = REACTIONS.liste.filter((r) => avecVerrouillees || reactionGagnee(c, r, b));
  return `<div class="reac-choix">${liste.map(bouton).join('')}</div>`;
}

// ---------- Pendant un combat ----------
// La bulle s'affiche au-dessus de l'écran (elle survit aux mises à jour de l'écran du combat).
export function montrerBulle(id: string, cote: 'moi' | 'lui') {
  const r = reactionDe(id);
  if (!r) return;
  document.querySelector(`.reac-bulle.${cote}`)?.remove();
  const el = document.createElement('div');
  el.className = `reac-bulle ${cote}`;
  el.setAttribute('role', 'status');
  el.innerHTML = `<img src="${imageReaction(r)}" alt="${nomQui[r.qui]}" width="56" height="56"><span>${phrase(r)}</span>`;
  document.body.append(el);
  jouer('pop');
  setTimeout(() => el.remove(), REACTIONS.dureeBulleMs);
}

// Réponse de l'ordinateur : parfois, une réaction tirée parmi toutes (aléa d'affichage seulement).
export function reponseOrdi(alea: () => number): string | null {
  if (alea() >= REACTIONS.ordiRepondProba) return null;
  return REACTIONS.liste[Math.floor(alea() * REACTIONS.liste.length)].id;
}

let dernierEnvoi = 0;
export const peutReagir = (maintenant = Date.now()) => maintenant - dernierEnvoi >= REACTIONS.delaiCombatMs;
export const noterEnvoi = (maintenant = Date.now()) => { dernierEnvoi = maintenant; };

// ---------- Dans un chat (général, pôle, amis) ----------
// Un bouton (icône peinte « réactions ») à côté de « Envoyer » ouvre les réactions gagnées ; un toucher envoie la réaction.
export const boutonReacChat = () => `<button type="button" class="secondaire reac-ouvrir" data-reac-chat aria-label="Réagir"><img src="${import.meta.env?.BASE_URL ?? './'}ui/icones/reactions.webp" alt="" aria-hidden="true"></button>`;
export const zoneReacChat = (c: Collection) => `<div class="reac-zone" data-reac-zone hidden>${choixReactions(c, false)}</div>`;
export function brancherReacChat(racine: ParentNode, envoyer: (id: string) => Promise<unknown>) {
  const zone = racine.querySelector<HTMLElement>('[data-reac-zone]');
  racine.querySelector('[data-reac-chat]')?.addEventListener('click', () => { if (zone) zone.hidden = !zone.hidden; });
  zone?.querySelectorAll<HTMLButtonElement>('[data-reaction]').forEach((b) => b.addEventListener('click', async () => {
    zone.querySelectorAll<HTMLButtonElement>('[data-reaction]').forEach((x) => { x.disabled = true; });
    try { await envoyer(b.dataset.reaction!); zone.hidden = true; } finally { zone.querySelectorAll<HTMLButtonElement>('[data-reaction]').forEach((x) => { x.disabled = false; }); }
  }));
}

// Profil : toutes les réactions, gagnées ou à gagner.
export function blocMesReactions(c: Collection): string {
  const n = reactionsGagnees(c).length;
  return `<section class="bloc mes-reactions"><h2>Mes réactions <small>${n}/${REACTIONS.liste.length}</small></h2>
    <p class="note">À envoyer pendant un combat (bouton rond bleu) et dans les chats (bouton à côté de « Envoyer »). Les autres se gagnent avec ton niveau et tes badges.</p>
    ${choixReactions(c)}</section>`;
}
