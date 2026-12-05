// Réactions (0.97.0, plan validé par Corentin le 05/12/2026) : règles partagées par le serveur et le jeu.
// La liste (visage + phrase) et les chiffres sont dans REACTIONS (src/moteur/config.ts). Dans un chat, une réaction
// est un message dont le texte est sa phrase (les anciennes versions du jeu l'affichent comme un message normal) ;
// elle disparaît au bout d'une heure.

import { REACTIONS, type DefReaction } from '../../src/moteur/config.js';

export const reactionDe = (id: unknown): DefReaction | undefined =>
  typeof id === 'string' ? REACTIONS.liste.find((r) => r.id === id) : undefined;
export const reactionConnue = (id: unknown): id is string => !!reactionDe(id);
// Une réaction de chat reste visible une heure.
export const reactionVisible = (quand: number, maintenant: number) => maintenant - quand < REACTIONS.dureeChatMs;
// Les messages à montrer : tous, sauf les réactions de plus d'une heure.
export const sansReactionsPassees = <T extends { reaction?: string; quand: number }>(l: T[], maintenant: number): T[] =>
  l.filter((m) => !m.reaction || reactionVisible(m.quand, maintenant));
