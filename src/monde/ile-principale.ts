// Monde ouvert, étape 2 : l'Île principale, décrite en données (sans affichage). Déplacer une maison = changer ses
// chiffres ici, sans toucher au reste du code. Repères : x vers l'est, z vers le sud (la caméra regarde vers le
// nord). Tailles en mètres.
// Disposition : la maquette validée par Corentin le 09/12/2026 (outils/maquette-iles), sur la forme de
// Saint-Barthélemy (src/monde/terrains.ts). Le village est sur le plateau du centre, la place et son tapis de
// lutte devant la Maison du club ; le port est dans la rade de l'ouest ; chaque pont part d'une pointe.

import type { Batiment, Choix, Position } from '../moteur/monde';
import { toutesLesCachettes } from '../moteur/maman-coco';
import { REGLES as R0 } from '../moteur/config';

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
/** Un stand de véhicules (Port de l'Île principale, New York) : un stand de foire à auvent, qui ouvre son présentoir. */
export const standVehicules = (id: string, x: number, z: number): Batiment => {
  const V = R0.monde.vehicules;
  return maison(id, V.stands.nom, null, x, z, V.stands.l, V.stands.p, V.stands.h, 'sud', { choix: [{ nom: V.mots.voir, action: 'presentoir', arg: 'vehicules' }] });
};
export const perso = (id: string, nom: string, x: number, z: number, cote: Cote, texte: string, choix: Choix[] = []): Batiment =>
  maison(id, nom, null, x, z, 0.9, 0.9, 1.8, cote, { rond: true, dialogue: { qui: nom, texte }, ...(choix.length ? { choix } : {}) });

// Couleur de chaque maison (affichage seulement, palette WBC).
export const COULEURS: Record<string, number> = {
  ...Object.fromEntries(toutesLesCachettes().map((x) => [x.id, 0xf0c85a])), // les objets perdus de Coco : dorés
  ...Object.fromEntries(R0.collectionObjets.caches.map((x) => [x.id, 0x9ad0ff])), // les petits objets cachés : bleu clair
  ...Object.fromEntries(R0.brocanteur.etals.map((_, k) => [`${R0.brocanteur.perso}-${k}`, 0x2f6b4a])), // le brocanteur : vert bouteille
  'piste-avion': 0xf4f6fb, 'piste-hall': 0x17396f,
  [R0.monde.newYork.metro.controleuse.id]: 0x1f5a8f, // la contrôleuse du métro : bleu uniforme
  club: 0x17396f, corentin: 0xf4e3c1, 'corentin-createur': 0xc8102e, 'bunker-coco': 0xc8102e, lutteur: 0xc98f62, quetes: 0x7a4f2e, lettres: 0xe8b64c,
  boutique: 0xe5394a, vestiaire: 0x5fb0ff, forge: 0x3a3f4a, kiosque: 0xf2a33a, port: 0x8a6a4a,
  // Personnages (provisoire : une couleur chacun, en attendant leurs modèles).
  'coureur-ile': 0x1fa37a, 'coureur-montagne': 0x1fa37a, 'coureur-competition': 0x1fa37a, 'coureur-sociale': 0x1fa37a, 'coureur-sable': 0x1fa37a,
  ...Object.fromEntries(R0.toto.iles.flatMap((i) => [0, 1, 2].map((k) => [`toto-${i}-${k}`, 0x4cd38a]))), 'toto-dojo': 0x4cd38a, // Toto : vert menthe
  ...Object.fromEntries(R0.toto.iles.flatMap((i) => [0, 1, 2].map((k) => [`toto-objet-${i}-${k}`, 0xf0c85a]))), // l'affaire de Coco qu'il a perdue : dorée
  // Les lutteurs du joueur dans son Club : le bleu du club ; le lutteur de l'avis de recherche : gris nuit, comme une ombre.
  ...Object.fromEntries([0, 1, 2, 3, 4].map((k) => [`club-lutteur-${k}`, 0x2a6fdb])), ...Object.fromEntries(R0.avisRecherche.iles.map((i) => [`avis-${i}`, 0x2b3350])),
  'avis-affiche': 0x8a6a3a, 'vestiaire-carnet': 0x17396f,
  'papa-ile': 0x2f6f4f, 'papa-montagne': 0x2f6f4f, 'papa-competition': 0x2f6f4f, 'papa-sociale': 0x2f6f4f, 'papa-sable': 0x2f6f4f, 'papa-maison': 0x2f6f4f,
  'rival-montagne': 0x5b2a86, 'rival-competition': 0x5b2a86, 'rival-sociale': 0x5b2a86, 'rival-sable': 0x5b2a86, 'rival-evenement': 0x5b2a86,
  defi: 0xf2a33a, jarvis: 0x40e0ff, facteur: 0x2f6fd0, quentin: 0xe8b64c, 'club-malik': 0xe5394a, 'club-arbitre': 0x20242c, 'competition-arbitre': 0x20242c, 'competition-commentateur': 0x7a2bd6, 'lutteurs-commentateur': 0x7a2bd6, 'club-darius': 0x17396f,
  'boutique-boosters': 0xe5394a, 'boutique-objets': 0x3fae6b, 'boutique-pieces': 0xe8b64c, 'boutique-transferts': 0x7a5cc9, 'boutique-evenement': 0xc0392b, 'boutique-evenement-2': 0x1f7a4d,
  'vestiaire-gardien': 0x5fb0ff, 'casier-13': 0x6b7280, 'forge-forgeron': 0x3a3f4a, 'vestiaire-casier-iles': 0x2f6fb5, 'maman-coco': 0xd9548a, 'moi-coffre': 0x4a5568, 'forge-ratelier': 0x6b4a2e, 'sociale-mur-amis': 0xb7895a,
  'fantome-tengiz': 0x9fe8ff, 'route-cocoach': 0xc8102e, 'evenement-lettres': 0xe8b64c, 'competition-lettres': 0xe8b64c, 'sociale-lettres': 0xe8b64c, 'sable-panneau': 0x7a4f2e,
  'competition-tournois': 0xc8102e, 'competition-championnat': 0x17396f, 'competition-classement': 0xe8b64c, 'competition-saison': 0x3fae6b,
  'sociale-amis': 0x5fb0ff, 'sociale-chat': 0xf2a33a, 'sociale-createurs': 0x7a5cc9, 'sable-christophe': 0xf2a33a, 'montagne-yalouz': 0x14264f, 'montagne-yanis': 0x3f8fd6, 'evenement-tournoi-panneau': 0x7a4f2e,
  'stand-vehicules-ile': 0x1d4f96, 'stand-vehicules-ny': 0x1d4f96, 'evenement-stand-noel': 0xc8102e, 'evenement-stand-nemea': 0x1a1a1e, 'evenement-stand-yalouz': 0x14264f,
  'evenement-jo': 0x2e8b57, 'evenement-marwan': 0xd4232f, 'evenement-johnny': 0x2a2a2e, 'evenement-yalouz': 0x14264f, 'evenement-yanis': 0x3f8fd6, 'nations-cocoach': 0xc8102e, ecole: 0x3fae6b, 'ecole-eric': 0x8a8f98, 'ecole-tony': 0xc98f62, 'ecole-david': 0xf2a33a, 'ecole-resul': 0x7a5cc9, 'montagne-lettres': 0xe8b64c, 'montagne-panneau': 0x7a4f2e,
};

export const BATIMENTS: Batiment[] = [
  maison('club', 'Maison du club', null, 1.5, 0, 10, 6, 5.5, 'sud', { interieur: 'club' }),
  maison('lutteur', 'Maison du lutteur', null, 7.5, -10.5, 5, 5, 4, 'est', { interieur: 'lutteur' }),
  maison('quetes', 'Tableau des quêtes', null, -12, 5.2, 3.2, 0.5, 2.4, 'sud', { choix: [{ nom: 'Lire mes quêtes', action: 'quetes' }] }),
  // L'avis de recherche de la semaine, affiché à côté des quêtes (règles : src/moteur/avis-recherche.ts).
  maison('avis-affiche', 'Avis de recherche', null, -15.5, 5, 2.2, 0.5, 2.4, 'sud', { choix: [{ nom: 'Lire l’avis de recherche', action: 'avisVoir' }] }),
  // Le cadeau du jour (Corentin, 07/12/2026) ; les récompenses à ouvrir sont au Coffre du Vestiaire.
  maison('lettres', 'Boîte aux lettres', null, -8.4, 5.7, 1, 1, 1.6, 'sud', { choix: [{ nom: 'Prendre mon cadeau du jour', action: 'cadeau' }] }),
  maison('boutique', 'Boutique', null, -24.8, 11.2, 6, 5, 4, 'est', { interieur: 'boutique' }),
  maison('vestiaire', 'Vestiaire', null, -18, 0, 5, 4, 3.5, 'est', { interieur: 'vestiaire' }),
  maison('forge', 'Forge', null, 21, 6, 5, 5, 4, 'ouest', { interieur: 'forge' }),
  // Easter egg (Corentin, 08/12/2026) : un casier cadenassé caché derrière le Vestiaire. Il ne s'ouvre que pour la
  // récompense de la quête mystère du gardien (src/moteur/quete-mystere.ts, `remise`).
  { ...maison('casier-13', 'Casier n° 13', null, -23.4, 0, 0.9, 0.9, 1.9, 'ouest', {}), objet: true, dialogue: { qui: 'Casier n° 13', texte: 'Un vieux casier cadenassé, oublié derrière le Vestiaire. Le cadenas ne bouge pas.' } },
  maison('kiosque', 'Kiosque du Pass', null, -12.8, 12.9, 3.6, 3.6, 3, 'est', { rond: true, choix: [{ nom: 'Voir le Pass Lutteur', action: 'pass' }] }),
  // Le Port : la Carte de l'archipel (voyage rapide) et le Calendrier des bateaux (src/moteur/voyage.ts). Il est au
  // fond de la rade de l'ouest : la Navette à sa gauche, le bateau des événements à sa droite, le ponton entre les deux.
  maison('port', 'Port', null, -42, 2.1, 4, 3, 2.2, 'nord', { choix: [{ nom: 'Carte de l’archipel', action: 'carte' }, { nom: 'Calendrier des bateaux', action: 'calendrier' }] }),
  maison('port-navette', 'Navette', null, -37.7, 6, 2.4, 1.2, 1.4, 'nord', { choix: [{ nom: 'Carte de l’archipel', action: 'carte' }] }),
  // Le stand de véhicules (Corentin, 14/12/2026 ; src/moteur/vehicules.ts) : à côté de la Navette, il vend les véhicules
  // débloqués par les quêtes, pour les utiliser sur toutes les cartes.
  standVehicules(R0.monde.vehicules.stands.ile.id, R0.monde.vehicules.stands.ile.x, R0.monde.vehicules.stands.ile.z),
  // L'École des lutteurs (08/12/2026), au nord-est, près du futur chemin de la Route des Nations (à l'est).
  maison('ecole', 'École des lutteurs', null, 25.5, -18, 5, 4, 3.5, 'sud', { interieur: 'ecole' }),
  // Le pont de l'Île Montagne : à la pointe de l'ouest.
  maison('pont-montagne', 'Pont de l’Île Montagne', null, -64.5, -22.5, 1.2, 3.4, 3, 'est', { vers: { lieu: 'pont-montagne', objet: 'pont-vers-village' }, verbe: 'Traverser · Pont de l’Île Montagne' }),
  // Le chemin de la Route des Nations : à la pointe de l'est.
  maison('pont-nations', 'Route des Nations', null, 64.5, 0, 1.2, 3.4, 3, 'ouest', { vers: { lieu: 'pont-nations', objet: 'pont-vers-village' }, verbe: 'Prendre · Route des Nations' }),
  // Les ponts des trois autres îles : Compétition au nord, Sociale à la pointe du nord-est, Sable à la pointe du sud.
  maison('pont-competition', 'Pont de l’Île Compétition', null, 15.8, -25.5, 3.4, 1.2, 3, 'sud', { vers: { lieu: 'pont-competition', objet: 'pont-vers-village' }, verbe: 'Traverser · Pont de l’Île Compétition' }),
  maison('pont-sociale', 'Pont de l’Île Sociale', null, 42.8, -34.5, 3.4, 1.2, 3, 'sud', { vers: { lieu: 'pont-sociale', objet: 'pont-vers-village' }, verbe: 'Traverser · Pont de l’Île Sociale' }),
  maison('pont-sable', 'Pont de l’Île du Sable', null, -21, 29.5, 3.4, 1.2, 3, 'nord', { vers: { lieu: 'pont-sable', objet: 'pont-vers-village' }, verbe: 'Traverser · Pont de l’Île du Sable' }),
  // Le petit bateau de l'Île d'événement (08/12/2026), au ponton du Port : il n'est là que pendant un événement
  // (src/moteur/ile-evenement.ts ; la page le cache le reste du temps).
  maison('port-bateau', 'Bateau des événements', null, -45.6, 9.6, 2.4, 1.2, 1.4, 'nord', { vers: { lieu: 'evenement', objet: 'evenement-bateau' }, verbe: 'Embarquer · Île d’événement' }),
  // Le Rival (src/moteur/rival.ts), près du bateau quand un événement démarre.
  // Le pêcheur du Port (Corentin, 14/12/2026) : il donne sa pirogue (quête annexe « La pirogue du pêcheur »).
  perso('port-pecheur', 'Le vieux pêcheur', -41.6, 8.8, 'sud', 'Le large, Coach… c’est là qu’on comprend une île. Et le sable, ça se lutte. Une petite lutte de plage ?', [{ nom: 'Lutte de plage', action: 'duelPlage', arg: 'port-pecheur' }]),
  perso('rival-evenement', 'Enzo Varga, le rival', -48, 3.6, 'sud', 'Tiens, tiens…', [{ nom: 'Combattre', action: 'rivalMonde' }]),
  // Le personnage d'événement (src/moteur/coureur.ts) : il court autour de l'île pendant son événement.
  { ...perso('coureur-ile', 'Le Coureur', 60, 0, 'ouest', 'Ouf… tu m’as rattrapé !', [{ nom: 'Combattre', action: 'coureur' }]), coureur: true },
  // La maison de Corentin, à Grand Fond (Corentin, 09/12/2026 ; src/moteur/corentin.ts) : un clin d'œil aux joueurs.
  // La Maman de Coco (Corentin, 10/12/2026 ; règles : src/moteur/maman-coco.ts) : devant la maison de son fils, elle
  // cherche chaque jour une de ses affaires perdues.
  // Le Papa de Coco (src/moteur/papa-coco.ts) : il vient après un grand accomplissement (la page le cache sinon).
  perso('papa-ile', 'Papa de Coco', 23.1, 18, 'sud', 'Attends, je filme !'),
  // Toto (src/moteur/toto.ts) : ses trois cachettes ; la page n'en montre qu'une, la semaine où il est sur cette île.
  perso('toto-ile-0', 'Toto', -44.5, -8.5, 'sud', 'Chuuut !'),
  perso('toto-ile-1', 'Toto', 9.5, 3.5, 'sud', 'Chuuut !'),
  perso('toto-ile-2', 'Toto', 54.5, -4, 'sud', 'Chuuut !'),
  // Le lutteur de l'avis de recherche (src/moteur/avis-recherche.ts) : il n'est là que la semaine où il se cache ici.
  perso('avis-ile', '? ? ?', 15.5, 5.5, 'sud', '…', [{ nom: 'Combattre', action: 'avis' }]),
  perso('maman-coco', 'Maman de Coco', 27.6, 16.5, 'sud', 'Bonjour, Coach !', [{ nom: 'Lui rendre l’objet', action: 'mamanRendre' }]),
  maison('corentin', 'Maison de Corentin', null, 33, 11.4, 4.6, 4, 3.2, 'sud', { interieur: 'corentin' }),
  // Le bunker, derrière le Morne de l'est (Corentin, 10/12/2026). Tant que le mode histoire n'est pas fini : le
  // bunker FERMÉ (sous son rocher et son cocotier) ; on se place devant, sa fenêtre dit qu'il est fermé. Histoire
  // finie : le bunker OUVERT, on entre. Deux éléments au même endroit : la page cache l'un ou l'autre.
  { ...maison(R0.corentin.bunker.rocher, R0.corentin.bunker.nomFerme, null, 55.5, -18.8, 2.4, 2.4, 2.2, 'sud', { rond: true }), objet: true, dialogue: { qui: R0.corentin.bunker.nomFerme, texte: R0.corentin.bunker.indice } },
  maison(R0.corentin.bunker.entree, 'Bunker', null, 55.5, -18.8, 2.4, 2.4, 2.2, 'sud', { rond: true, interieur: 'bunker' }),
  // La piste du Hall WBC (Corentin, 10/12/2026 ; src/moteur/hall.ts, chiffres : REGLES.hall.piste) : une piste courte
  // qui finit au bord de l'eau, un petit avion posé et la borne « Hall WBC ». On s'en approche : « Retourner au Hall ».
  maison(R0.hall.piste.avion.id, R0.hall.piste.avion.nom, null, R0.hall.piste.avion.x, R0.hall.piste.avion.z, R0.hall.piste.avion.taille, R0.hall.piste.avion.taille, 1.6, 'sud', { rond: true, choix: [{ nom: R0.hall.textes.borne, action: 'hall' }] }),
  maison(R0.hall.piste.borne.id, R0.hall.piste.borne.nom, null, R0.hall.piste.borne.x, R0.hall.piste.borne.z, R0.hall.piste.borne.l, R0.hall.piste.borne.p, R0.hall.piste.borne.h, 'sud', { choix: [{ nom: R0.hall.textes.borne, action: 'hall' }] }),
  // Étape B2 : les personnages de la place.
  // Le Défi du jour : son personnage change chaque jour (l'adversaire du défi) ; alerte tant qu'il n'est pas tenté.
  perso('defi', 'Défi du jour', 7.2, 9.9, 'ouest', 'Un nouveau défi chaque jour, Coach.', [{ nom: 'Relever le défi', action: 'defi' }]),
  perso('jarvis', 'JARVIS', 9, 7.8, 'ouest', 'Bonjour Coach. Un problème, une question, une idée ? Je transmets tout à l’équipe.', [
    { nom: 'Signaler un problème', action: 'probleme' }, { nom: 'Aide et support', ecran: '#support' }]),
  // Le champion de la place : le premier personnage devant le joueur à son arrivée ; il annonce l'Île Compétition.
  perso('quentin', 'Quentin, le champion', 4.7, 14.4, 'ouest', 'Te voilà, Coach ! Moi, c’est Quentin, le champion de la place. Tu vois le port, dans la rade de l’ouest ? La navette relie les îles dont tu as ouvert le pont : bats leurs gardiens une fois, et tu voyageras d’un toucher. Prépare ton équipe !'),
  perso('facteur', 'Resul, le facteur', -5.2, 14.7, 'est', 'Salut Coach, c’est Resul ! Lutteur le matin, facteur toute la journée, et toujours en maillot. Tu veux inviter un ami à jouer ? Je lui porte ton invitation.', [{ nom: 'Inviter un ami', action: 'parrainage' }]),
];

// Ce que la bulle « Entrer » annonce pour une maison sans écran (le port ouvrira les bateaux à l'étape 4).
export const SANS_ECRAN: Record<string, string> = {};

// La place du village (pavés et tapis de lutte), sur le plateau, devant la Maison du club.
export const PLACE = { x: 0, z: 13.5, rayon: 4.2, tapis: 2.5 };
// Départ du personnage : au sud de la place, face au tapis.
export const DEPART: Position = { x: 0, z: 20.1 };

// La piste en trois traits : son axe, du nez de l'avion jusqu'au bout côté mer (l'avion est posé au début de la
// piste), et ses deux bords sur toute la longueur (aucun arbre ne pousse donc sur la piste).
const TRAITS_PISTE: [number, number][][] = (() => {
  const P = R0.hall.piste, long = Math.hypot(P.a.x - P.de.x, P.a.z - P.de.z), ux = (P.a.x - P.de.x) / long, uz = (P.a.z - P.de.z) / long;
  const nez = (P.avion.x - P.de.x) * ux + (P.avion.z - P.de.z) * uz + P.avion.taille / 2 + 1.2, bord = P.large / 2 - 0.4;
  const pt = (d: number, t = 0): [number, number] => [Math.round((P.de.x + ux * d - uz * t) * 10) / 10, Math.round((P.de.z + uz * d + ux * t) * 10) / 10];
  return [[pt(nez), pt(long)], [pt(0, -bord), pt(long, -bord)], [pt(0, bord), pt(long, bord)]];
})();

// Les chemins pavés de l'île : ils partent de la place et mènent au port, aux ponts et aux maisons, en suivant le
// relief (dessinés par la scène ; les arbres leur laissent la place). Chaque chemin est une suite de points.
export const CHEMINS: [number, number][][] = [
  // Vers l'ouest : le Vestiaire, la Boutique, le Port, puis le pont de l'Île Montagne à la pointe.
  [[0, 13.5], [-6.8, 9.3], [-15.8, 6.6], [-21.8, 5.2], [-31.5, 2.4], [-36.8, -1.5], [-42, -0.5]],
  [[-15.8, 6.6], [-14.4, 0]], [[-15.8, 6.6], [-20.7, 11.2]], [[-6.8, 9.3], [-12, 7.3]], [[-6.8, 9.3], [-10.1, 12.9]],
  [[-36.8, -1.5], [-40.5, -9], [-49.5, -14.2], [-57, -20.4], [-62.8, -22.5]],
  // Vers le sud : le pont de l'Île du Sable, entre le Morne du sud et la mer.
  [[0, 13.5], [-5.2, 18.6], [-12.6, 21.6], [-17.4, 26.4], [-21, 27.8]],
  // Vers le nord : entre la Maison du club et la Forge, la Maison du lutteur, puis le pont de l'Île Compétition.
  [[0, 13.5], [8.2, 15], [12.9, 11.4], [13.2, -3.8], [14.7, -14.2], [15.8, -23.8]],
  [[13, 6], [17.4, 6]], [[14, -10.5], [11.1, -10.5]], [[0, 13.5], [1.5, 4.1]],
  // Vers le nord-est : l'École des lutteurs, puis le pont de l'Île Sociale.
  [[13.2, -3.8], [21.8, -10.8], [25.5, -13.4], [31.5, -14.4], [33.8, -21.8], [39, -28.5], [42.8, -32.8]],
  // Vers l'est : Grand Fond et la maison de Corentin, puis la Route des Nations à la pointe.
  [[8.2, 15], [18, 14.4], [27, 17.4], [33, 16.4], [42.8, 16.5], [52.5, 10.5], [60, 3.3], [62.8, 0]],
  // Les petites allées jusqu'aux portes de l'École et de la Maison de Corentin (île agrandie, 10/12/2026).
  [[25.5, -13.4], [25.5, -14.9]], [[33, 16.4], [33, 14.5]],
  // La piste du Hall WBC : le bout de chemin jusqu'à la borne, puis les trois traits de la piste (les arbres lui
  // laissent la place ; l'enrobé est dessiné par src/monde/piste.ts).
  R0.hall.piste.acces, ...TRAITS_PISTE,
];
