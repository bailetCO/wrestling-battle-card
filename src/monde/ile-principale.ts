// Monde ouvert, étape 2 : l'Île principale, décrite en données (sans affichage). Déplacer une maison = changer ses
// chiffres ici, sans toucher au reste du code. Repères : x vers l'est, z vers le sud (le port est au sud, la caméra
// regarde vers le nord). Le centre (0, 0) est la place avec le tapis de lutte. Tailles en mètres.
// Disposition inspirée de l'image de référence de l'archipel validée par Corentin le 07/12/2026.

import type { Batiment, Choix, Position } from '../moteur/monde';

type Cote = 'nord' | 'sud' | 'est' | 'ouest';
const ECART_PORTE = 1.1; // la porte est un peu devant le mur

export function maison(id: string, nom: string, ecran: string | null, x: number, z: number, l: number, p: number, h: number, cote: Cote, plus: Partial<Batiment> = {}): Batiment {
  const porte: Position =
    cote === 'sud' ? { x, z: z + p / 2 + ECART_PORTE } :
    cote === 'nord' ? { x, z: z - p / 2 - ECART_PORTE } :
    cote === 'est' ? { x: x + l / 2 + ECART_PORTE, z } :
    { x: x - l / 2 - ECART_PORTE, z };
  return { id, nom, ecran, x, z, l, p, h, porte, ...plus };
}

// Un personnage : il parle (son texte s'affiche dans sa fenêtre) et peut proposer des choix.
export const perso = (id: string, nom: string, x: number, z: number, cote: Cote, texte: string, choix: Choix[] = []): Batiment =>
  maison(id, nom, null, x, z, 0.9, 0.9, 1.8, cote, { rond: true, dialogue: { qui: nom, texte }, ...(choix.length ? { choix } : {}) });

// Couleur de chaque maison (affichage seulement, palette WBC).
export const COULEURS: Record<string, number> = {
  club: 0x17396f, lutteur: 0xc98f62, quetes: 0x7a4f2e, lettres: 0xe8b64c,
  boutique: 0xe5394a, vestiaire: 0x5fb0ff, forge: 0x3a3f4a, kiosque: 0xf2a33a, port: 0x8a6a4a,
  // Personnages (provisoire : une couleur chacun, en attendant leurs modèles).
  'coureur-ile': 0x1fa37a, 'coureur-montagne': 0x1fa37a, 'coureur-competition': 0x1fa37a, 'coureur-sociale': 0x1fa37a, 'coureur-sable': 0x1fa37a,
  'rival-montagne': 0x5b2a86, 'rival-competition': 0x5b2a86, 'rival-sociale': 0x5b2a86, 'rival-sable': 0x5b2a86, 'rival-evenement': 0x5b2a86,
  defi: 0xf2a33a, jarvis: 0x40e0ff, facteur: 0x2f6fd0, quentin: 0xe8b64c, 'club-malik': 0xe5394a, 'club-arbitre': 0x20242c, 'competition-arbitre': 0x20242c, 'competition-commentateur': 0x7a2bd6, 'lutteurs-commentateur': 0x7a2bd6, 'club-darius': 0x17396f,
  'boutique-boosters': 0xe5394a, 'boutique-objets': 0x3fae6b, 'boutique-pieces': 0xe8b64c, 'boutique-transferts': 0x7a5cc9, 'boutique-evenement': 0xc0392b, 'boutique-evenement-2': 0x1f7a4d,
  'vestiaire-gardien': 0x5fb0ff, 'casier-13': 0x6b7280, 'forge-forgeron': 0x3a3f4a,
  'fantome-tengiz': 0x9fe8ff, 'route-cocoach': 0xc8102e, 'evenement-lettres': 0xe8b64c, 'competition-lettres': 0xe8b64c, 'sociale-lettres': 0xe8b64c, 'sable-panneau': 0x7a4f2e,
  'competition-tournois': 0xc8102e, 'competition-championnat': 0x17396f, 'competition-classement': 0xe8b64c, 'competition-saison': 0x3fae6b,
  'sociale-amis': 0x5fb0ff, 'sociale-chat': 0xf2a33a, 'sociale-createurs': 0x7a5cc9, 'sable-christophe': 0xf2a33a, 'montagne-yalouz': 0x14264f, 'montagne-yanis': 0x3f8fd6, 'evenement-tournoi-panneau': 0x7a4f2e,
  'evenement-stand-noel': 0xc8102e, 'evenement-stand-nemea': 0x1a1a1e, 'evenement-stand-yalouz': 0x14264f,
  'evenement-jo': 0x2e8b57, 'evenement-marwan': 0xd4232f, 'evenement-johnny': 0x2a2a2e, 'evenement-yalouz': 0x14264f, 'evenement-yanis': 0x3f8fd6, 'nations-cocoach': 0xc8102e, ecole: 0x3fae6b, 'ecole-eric': 0x8a8f98, 'ecole-tony': 0xc98f62, 'ecole-david': 0xf2a33a, 'ecole-resul': 0x7a5cc9, 'montagne-lettres': 0xe8b64c, 'montagne-panneau': 0x7a4f2e,
};

export const BATIMENTS: Batiment[] = [
  maison('club', 'Maison du club', null, 0, -15, 10, 6, 5.5, 'sud', { interieur: 'club' }),
  maison('lutteur', 'Maison du lutteur', null, -14, -9, 5, 5, 4, 'est', { interieur: 'lutteur' }),
  maison('quetes', 'Tableau des quêtes', '#quetes', -8, 6, 3.2, 0.5, 2.4, 'sud', { verbe: 'Lire' }),
  // Le cadeau du jour (Corentin, 07/12/2026) ; les récompenses à ouvrir sont au Coffre du Vestiaire.
  maison('lettres', 'Boîte aux lettres', null, -4.6, 6.6, 1, 1, 1.6, 'sud', { choix: [{ nom: 'Prendre mon cadeau du jour', action: 'cadeau' }] }),
  maison('boutique', 'Boutique', null, 14, -7, 6, 5, 4, 'ouest', { interieur: 'boutique' }),
  maison('vestiaire', 'Vestiaire', null, 15, 5, 5, 4, 3.5, 'ouest', { interieur: 'vestiaire' }),
  maison('forge', 'Forge', null, -14, 4, 5, 5, 4, 'est', { interieur: 'forge' }),
  // Easter egg (Corentin, 08/12/2026) : un casier cadenassé caché derrière le Vestiaire. Il ne s'ouvre que pour la
  // récompense de la quête mystère du gardien (src/moteur/quete-mystere.ts, `remise`).
  { ...maison('casier-13', 'Casier n° 13', null, 19.2, 5, 0.9, 0.9, 1.9, 'est', {}), objet: true, dialogue: { qui: 'Casier n° 13', texte: 'Un vieux casier cadenassé, oublié derrière le Vestiaire. Le cadenas ne bouge pas.' } },
  maison('kiosque', 'Kiosque du Pass', '#pass', 7, 9, 3.6, 3.6, 3, 'sud', { rond: true, verbe: 'Voir' }),
  // Le Port : la Carte de l'archipel (voyage rapide) et le Calendrier des bateaux (src/moteur/voyage.ts).
  maison('port', 'Port', null, 0, 25, 4, 3, 2.2, 'nord', { choix: [{ nom: 'Carte de l’archipel', action: 'carte' }, { nom: 'Calendrier des bateaux', action: 'calendrier' }] }),
  maison('port-navette', 'Navette', null, -4.6, 26.6, 2.4, 1.2, 1.4, 'nord', { choix: [{ nom: 'Carte de l’archipel', action: 'carte' }] }),
  // L'École des lutteurs (08/12/2026), au nord-est, près du futur chemin de la Route des Nations (à l'est).
  maison('ecole', 'École des lutteurs', null, 20, -14, 5, 4, 3.5, 'sud', { interieur: 'ecole' }),
  // Le pont de l'Île Montagne (08/12/2026), à l'ouest du village, entre la Maison du lutteur et la Forge.
  maison('pont-montagne', 'Pont de l’Île Montagne', null, -26, -2.5, 1.2, 3.4, 3, 'est', { vers: { lieu: 'pont-montagne', objet: 'pont-vers-village' }, verbe: 'Traverser · Pont de l’Île Montagne' }),
  // Le chemin de la Route des Nations (08/12/2026), à l'est du village, sous l'École : le pendant du pont de l'ouest.
  maison('pont-nations', 'Route des Nations', null, 26, -2.5, 1.2, 3.4, 3, 'ouest', { vers: { lieu: 'pont-nations', objet: 'pont-vers-village' }, verbe: 'Prendre · Route des Nations' }),
  // Les ponts des trois autres îles (08/12/2026) : Compétition au sud-ouest, Sociale au sud-est, Sable au nord-ouest.
  maison('pont-competition', 'Pont de l’Île Compétition', null, -15, 22, 3.4, 1.2, 3, 'nord', { vers: { lieu: 'pont-competition', objet: 'pont-vers-village' }, verbe: 'Traverser · Pont de l’Île Compétition' }),
  maison('pont-sociale', 'Pont de l’Île Sociale', null, 15, 22, 3.4, 1.2, 3, 'nord', { vers: { lieu: 'pont-sociale', objet: 'pont-vers-village' }, verbe: 'Traverser · Pont de l’Île Sociale' }),
  maison('pont-sable', 'Pont de l’Île du Sable', null, -11, -24.5, 3.4, 1.2, 3, 'sud', { vers: { lieu: 'pont-sable', objet: 'pont-vers-village' }, verbe: 'Traverser · Pont de l’Île du Sable' }),
  // Le petit bateau de l'Île d'événement (08/12/2026), au ponton du Port : il n'est là que pendant un événement
  // (src/moteur/ile-evenement.ts ; la page le cache le reste du temps).
  maison('port-bateau', 'Bateau des événements', null, 4.6, 26.6, 2.4, 1.2, 1.4, 'nord', { vers: { lieu: 'evenement', objet: 'evenement-bateau' }, verbe: 'Embarquer · Île d’événement' }),
  // Le Rival (src/moteur/rival.ts), près du bateau quand un événement démarre.
  perso('rival-evenement', 'Enzo Varga, le rival', 9.5, 24.6, 'sud', 'Tiens, tiens…', [{ nom: 'Combattre', action: 'rivalMonde' }]),
  // Le personnage d'événement (src/moteur/coureur.ts) : il court autour de l'île pendant son événement.
  { ...perso('coureur-ile', 'Le Coureur', 23, 0, 'ouest', 'Ouf… tu m’as rattrapé !', [{ nom: 'Combattre', action: 'coureur' }]), coureur: true },
  // Étape B2 : les personnages de la place.
  // Le Défi du jour : son personnage change chaque jour (l'adversaire du défi) ; alerte tant qu'il n'est pas tenté.
  perso('defi', 'Défi du jour', 4, 7, 'sud', 'Un nouveau défi chaque jour, Coach.', [{ nom: 'Relever le défi', action: 'defi' }]),
  perso('jarvis', 'JARVIS', 9, 1, 'ouest', 'Bonjour Coach. Un problème, une question, une idée ? Je transmets tout à l’équipe.', [
    { nom: 'Signaler un problème', action: 'probleme' }, { nom: 'Aide et support', ecran: '#support' }]),
  // Le champion de la place : le premier personnage devant le joueur à son arrivée ; il annonce l'Île Compétition.
  perso('quentin', 'Quentin, le champion', 3.2, 11.6, 'ouest', 'Te voilà, Coach ! Moi, c’est Quentin, le champion de la place. Tu vois le port, tout au sud ? La navette relie les îles dont tu as ouvert le pont : bats leurs gardiens une fois, et tu voyageras d’un toucher. Prépare ton équipe !'),
  perso('facteur', 'Resul, le facteur', -8.5, 10.5, 'est', 'Salut Coach, c’est Resul ! Lutteur le matin, facteur toute la journée, et toujours en maillot. Tu veux inviter un ami à jouer ? Je lui porte ton invitation.', [{ nom: 'Inviter un ami', action: 'parrainage' }]),
];

// Ce que la bulle « Entrer » annonce pour une maison sans écran (le port ouvrira les bateaux à l'étape 4).
export const SANS_ECRAN: Record<string, string> = {};

// Départ du personnage : au sud de la place, face au tapis.
export const DEPART: Position = { x: 0, z: 9 };
