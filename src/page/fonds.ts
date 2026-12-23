// Fonds d'écran des sections (30/11/2026) : une illustration par section, posée derrière l'écran
// (public/ui/fonds/<nom>.webp), avec un voile sombre pour garder le texte lisible (style.css,
// body[data-fond]). Accueil et combat gardent leurs propres fonds ; Fin de combat et Mentions légales
// restent sans illustration (choix de Corentin). Prompts : direction-artistique/fonds-ecrans/.

import { REGLES } from '../moteur/config';

const PAR_ADRESSE: Record<string, string> = {
  '#combat': 'entrainement', '#rapide': 'entrainement', '#arene': 'carriere',
  '#histoire': 'histoire', '#tournois': 'tournois', '#saison': 'saison', '#amis': 'amis',
  '#challenges': 'createurs', '#club': 'club', '#clan': 'clan', '#pass': 'pass',
  '#championnat': 'tournois', // championnat entre joueurs (04/12/2026)
  '#recompenses': 'recompenses', '#quetes': 'recompenses', '#classement': 'classement',
  // Mon lutteur et sa création (Corentin, 30/11/2026) : le lutteur seul sous les drapeaux des 12 nations.
  '#personnage': 'carriere', '#photo': 'carriere',
  // La collection dans le monde ouvert (Corentin, 10/12/2026) : des fenêtres posées sur le monde, pas des adresses.
  '@carnet': 'carriere', '@trophee': 'arene', '@album': 'histoire', '@avis': 'recompenses',
  // La montre connectée (Corentin, 10/12/2026) : les messages de Darius, de Cocoach et des gens de l'archipel.
  '@montre': 'histoire',
  // Fond léger commun : écrans remplis de cartes et de listes.
  '#collection': 'leger', '#galerie': 'leger', '#fusion': 'leger', '#collection-noel': 'leger', '#profil': 'leger',
  '#tableau': 'leger', '#support': 'leger', '#social': 'leger', '#boutique': 'leger', '#regles': 'leger', '#tutoriel': 'leger',
  // Les quatre rubriques du nouvel accueil (lot A, 23/12/2026) : Entraînement, Compétition (tournois), Cartes (arène), Profil
  // (carrière, comme Mon lutteur). Choix provisoires de la nuit, à confirmer par Corentin (REGLES.primeTime.accueilNouveau).
  ...Object.fromEntries(REGLES.primeTime.accueilNouveau.rubriques.map((r) => [r.adresse, r.fond])),
};

// Le fond de l'adresse (#collection…), ou null si l'écran n'en a pas.
export const fondDe = (adresse: string): string | null => PAR_ADRESSE[adresse] ?? null;

export function poserFond(nom: string | null) {
  const b = document.body;
  if (!nom) { delete b.dataset.fond; b.style.removeProperty('--fond-ecran'); return; }
  if (b.dataset.fond === nom) return;
  b.dataset.fond = nom;
  b.style.setProperty('--fond-ecran', `url(${import.meta.env?.BASE_URL ?? './'}ui/fonds/${nom}.webp)`);
}
