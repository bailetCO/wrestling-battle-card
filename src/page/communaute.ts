// Communauté (02/12/2026, demande de Corentin) : nombre de joueurs ayant joué et en ligne (fiche publique
// reglages/communaute, recalculée par le serveur), paliers et répliques de Darius et Cocoach. Sans affichage.

import { REGLES } from '../moteur';
import { FIREBASE } from './firebase';
import type { Humeur } from './dialogues';

export interface Communaute { joueurs: number; enLigne: number }

// Compte Instagram du jeu (Corentin, 02/12/2026) : « Soutenir le créateur du jeu » dans la fenêtre Communauté.
export const INSTAGRAM_JEU = 'https://www.instagram.com/wrestlingbattlecard/';

// Le palier atteint (index dans REGLES.communaute.paliers).
export function palierDe(joueurs: number): number {
  const P = REGLES.communaute.paliers;
  let i = 0;
  while (i + 1 < P.length && joueurs >= P[i + 1]) i++;
  return i;
}

// Répliques par palier (Darius puis Cocoach) : plus il y a de joueurs, plus ils sont contents. {n} = joueurs.
export const REPLIQUES_COMMUNAUTE: { darius: [Humeur, string]; cocoach: [Humeur, string] }[] = [
  { darius: ['content', 'On est {n} à avoir posé le pied sur le tapis. C\'est le début d\'une grande aventure, Coach !'], cocoach: ['arrogant', 'Plus on sera nombreux, plus j\'aurai d\'adversaires à battre. Parle du jeu autour de toi !'] },
  { darius: ['content', 'Déjà {n} joueurs ! Le club s\'agrandit, et chaque nouveau lutteur rend les combats en ligne plus vivants.'], cocoach: ['content', '{n}… pas mal. Invite tes partenaires d\'entraînement, que je les mette au tapis.'] },
  { darius: ['content', '{n} joueurs ! On remplit les gradins petit à petit. Merci d\'en parler autour de toi.'], cocoach: ['arrogant', 'Ça commence à ressembler à une vraie compétition. Partage le jeu : il me faut du répondant.'] },
  { darius: ['malin', '{n} lutteurs ! Il y a du monde à affronter à toute heure maintenant. C\'est grâce à toi et à ceux qui partagent le jeu.'], cocoach: ['content', '{n} joueurs et je suis toujours le meilleur. Envoie le jeu à ton club : il me faut des challengers.'] },
  { darius: ['content', 'Plus de mille joueurs, Coach ! Je n\'aurais jamais cru voir ça. Continue à faire passer le mot !'], cocoach: ['content', 'Mille ! Bon… je l\'avoue, je suis content. Encore un effort : partage le jeu à tes amis.'] },
  { darius: ['content', '{n} lutteurs dans l\'arène ! On devient une vraie communauté de la lutte.'], cocoach: ['arrogant', 'Les clubs commencent à parler de nous. Montre-leur ce que tu sais faire, et invite-les.'] },
  { darius: ['content', '{n} joueurs ! L\'arène est pleine à craquer. Merci à vous tous !'], cocoach: ['content', 'Cinq mille ! Même moi je n\'ai plus de mots. Allez, partage, on vise les dix mille !'] },
  { darius: ['content', '{n} lutteurs ! On est devenus une grande famille de la lutte. Merci, Coach !'], cocoach: ['arrogant', 'Dix mille… et toujours un seul Cocoach. Fais tourner le jeu, la légende continue !'] },
];

const nombre = (n: number) => n.toLocaleString('fr-FR');
export const texteCommunaute = (t: string, joueurs: number) => t.replace(/\{n\}/g, nombre(joueurs));

// Quand montrer la fenêtre : une fois par jour (jour de Paris), et aussi dès qu'un nouveau palier est franchi.
export function aMontrer(jour: string, palier: number, vu: { jour: string; palier: number } | null): { montrer: boolean; fete: boolean } {
  const fete = !!vu && palier > vu.palier && palier > 0;
  return { montrer: !vu || vu.jour !== jour || fete, fete };
}

// La fiche publique (lisible par tous, sans connexion) ; null si elle n'existe pas encore ou sans réseau.
export async function lireCommunaute(): Promise<Communaute | null> {
  try {
    const r = await fetch(`https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/reglages/communaute`);
    if (!r.ok) return null;
    const f = ((await r.json()) as { fields?: Record<string, { integerValue?: string }> }).fields ?? {};
    const joueurs = Number(f.joueurs?.integerValue ?? NaN), enLigne = Number(f.enLigne?.integerValue ?? NaN);
    return Number.isFinite(joueurs) && joueurs > 0 ? { joueurs, enLigne: Number.isFinite(enLigne) ? enLigne : 0 } : null;
  } catch { return null; }
}
