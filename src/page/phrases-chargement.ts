// Phrases des écrans de chargement (1er/12/2026, validées par Corentin) : conseils, astuces, anecdotes
// et message de la bêta, une à la fois au-dessus de la barre, tirées au hasard sans jamais revenir tant
// que tout le registre n'a pas été montré (tour mémorisé sur le téléphone). Du 1er au 24 décembre :
// phrases de la bêta ; à partir du 25 décembre, elles sont remplacées par l'annonce de la version
// officielle. Dates et rythme : REGLES.phrasesChargement (config.ts). Ce fichier n'affiche rien.

import { REGLES } from '../moteur';

const P = REGLES.phrasesChargement;

export const PHRASES_BETA = [
  'Bienvenue dans la bêta de Wrestling Battle Card ! Merci de faire partie des premiers coachs.',
  'Le jeu est en bêta : un bug ? Signale-le avec le bouton « Signaler » dans le jeu.',
  'Merci de jouer à la bêta ! Chaque retour nous aide à construire le jeu avec vous.',
  'Un souci, une idée ? Écris-nous sur nos réseaux ou signale-le dans le jeu.',
  'Bêta en cours : certains chiffres peuvent encore changer pour équilibrer le jeu.',
  'Merci, Coach ! Sans vos signalements, la version finale du 25 décembre ne serait pas la même.',
];

export const PHRASES_LANCEMENT = [
  'La version officielle de Wrestling Battle Card est là ! Merci d\'être de l\'aventure.',
  'Merci aux coachs de la bêta : vos signalements ont construit cette version officielle.',
  'Bienvenue dans la version officielle : de nouveaux coachs arrivent, montre-leur qui commande !',
  'Un problème ? Le bouton « Signaler » reste là, et nos réseaux aussi.',
  'Le jeu continuera de grandir avec vos idées : partage-les sur nos réseaux.',
  'Invite tes amis à découvrir la version officielle avec un combat en direct.',
];

export const PHRASES_JEU = [
  // Conseils de combat
  'L\'attaque bat la feinte, la défense bat l\'attaque, le contre bat la défense, la feinte bat le contre.',
  'Une feinte sur une défense fait perdre de l\'endurance à l\'adversaire, et peut te donner la Vision de jeu.',
  'Avec la Vision de jeu, tu vois deux actions possibles de ton adversaire : l\'une est la bonne.',
  'Plus ton endurance baisse, plus tes actions risquent de rater. Garde du souffle !',
  'Sous 25 d\'endurance, « Souffler » te rend 15 points une fois par combat… mais gare à l\'attaque d\'en face.',
  'Deux actions de la même famille ? Le lutteur le plus frais l\'emporte.',
  '10 points d\'écart dans une période : supériorité technique, la période est gagnée.',
  'Un tombé réussi termine le combat tout de suite, quel que soit le score.',
  'Il faut gagner 2 périodes sur 3 pour remporter le match.',
  'Égalité à la fin d\'une période ? Elle revient à celui qui a marqué la plus grosse prise.',
  'Appuie longtemps sur une action pour voir son effet et son combo.',
  'Varie tes actions : un adversaire qui te lit trop bien te contrera.',
  'Le contre renvoie les points de l\'attaque… s\'il ne rate pas.',
  'Chaque carte a son style : lis ses actions avant de choisir ton équipe.',
  // Astuces du jeu
  'Fusionne tes doubles pour faire monter une carte de rareté et débloquer ses actions.',
  'Un buff rend une carte plus forte pour toujours, même après une fusion.',
  'Ton lutteur personnel grandit avec toi : chaque fusion le rapproche du titre de Champion du Monde.',
  'Envoie une photo de toi : une fois acceptée, elle devient l\'illustration de ta carte.',
  'En tournoi par équipe, même nation, même famille d\'action spéciale ou même série : chaque groupe donne un bonus à toute l\'équipe.',
  'Les quêtes du jour rapportent des pièces : passe les voir à chaque visite.',
  'Chaque victoire rapporte des médailles à ton club, et ton club monte de niveau.',
  'Au niveau 10 de ton club, la Saison sportive s\'ouvre : de l\'interclub jusqu\'aux Jeux.',
  'Rejoins un Pôle Espoir : sa puissance donne un coffre chaque semaine et un bonus en Championnat par équipe.',
  'Le Championnat par équipe se prépare le lundi et le mardi : inscris ton lutteur à temps !',
  'La dernière semaine du mois, ton Pôle Espoir affronte l\'équipe des créateurs.',
  'Invite tes amis avec un code de salle pour un combat en direct.',
  // Anecdotes de lutte
  'La lutte était déjà aux Jeux olympiques de l\'Antiquité, en 708 avant J.-C.',
  'Des tombes égyptiennes de Beni Hassan, vieilles de 4 000 ans, montrent déjà des prises de lutte.',
  'En lutte gréco-romaine, il est interdit de saisir les jambes de l\'adversaire.',
  'En lutte libre, les attaques aux jambes sont permises : c\'est le style le plus joué au monde.',
  'Un combat de lutte se dispute sur un cercle de 9 mètres de diamètre.',
  'La lutte féminine est entrée aux Jeux olympiques en 2004, à Athènes.',
  'Le Cubain Mijaín López a gagné 5 titres olympiques de suite en gréco-romaine, de 2008 à 2024.',
  'Le Russe Alexandre Kareline est resté invaincu pendant 13 ans en gréco-romaine.',
];

// Jour à Paris (AAAA-MM-JJ) : les dates du registre suivent l'heure française.
export const jourParis = (ms: number) => new Date(ms).toLocaleDateString('fr-CA', { timeZone: 'Europe/Paris' });

// Les phrases du moment : rien avant le début ; bêta jusqu'à la fin de la bêta ; lancement ensuite.
export function registre(jour: string): string[] {
  if (jour < P.debut) return [];
  return [...PHRASES_JEU, ...(jour <= P.finBeta ? PHRASES_BETA : PHRASES_LANCEMENT)];
}

// Tire une phrase jamais vue dans ce tour (`vues` : phrases déjà montrées). Quand tout a été vu, un
// nouveau tour commence (sans redonner tout de suite la dernière phrase montrée).
export function prochainePhrase(jour: string, vues: readonly string[], hasard: () => number): { phrase: string; vues: string[] } | null {
  const tout = registre(jour);
  if (!tout.length) return null;
  let deja = vues.filter((v) => tout.includes(v));
  let reste = tout.filter((p) => !deja.includes(p));
  if (!reste.length) {
    const derniere = deja[deja.length - 1];
    deja = [];
    reste = tout.length > 1 ? tout.filter((p) => p !== derniere) : tout;
  }
  const phrase = reste[Math.min(reste.length - 1, Math.floor(hasard() * reste.length))];
  return { phrase, vues: [...deja, phrase] };
}
