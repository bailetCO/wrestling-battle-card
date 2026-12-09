// Annonces de JARVIS dans le chat général (Corentin, 04/12/2026) : les publications Instagram du Kit
// communication, illustrées par leur image (public/annonces/<image>.webp) et réécrites en court avec le ton
// de JARVIS (300 caractères au plus, la limite du chat). Sans affichage : lu par le jeu (tableau de bord) et
// par le serveur (functions/src/chat-general.ts), testé par tests/annonces-chat.test.ts.
// - Publications « programmées » : l'administrateur choisit au tableau de bord la date et l'heure où JARVIS
//   l'annonce (le serveur l'envoie tout seul), ou l'annonce tout de suite.
// - Publications datées (calendrier de l'Avent à 18 h, cadeau de l'Avent à 6 h, heure de France) : envoyées
//   toutes seules par le serveur (tâche « annoncerChat », toutes les 15 minutes).
// Épinglage : les 3 dernières annonces restent en haut du chat, 5 jours au plus (chat-general-regles.ts).

export interface AnnonceChat {
  id: string;
  titre: string; // pour le tableau de bord et le texte alternatif de l'image
  texte: string; // ce que dit JARVIS (300 caractères au plus)
  image: string; // public/annonces/<image>.webp
  lien?: string; // écran du jeu ouvert par le bouton (ex. '#collection')
  bouton?: string; // texte du bouton
  jour?: string; // AAAA-MM-JJ : envoyée toute seule ce jour-là (heure de France)…
  heure?: number; // … à partir de cette heure
}

// Publications Instagram programmées au tableau de bord, dans l'ordre du Kit communication.
export const ANNONCES_BOUTON: AnnonceChat[] = [
  { id: 'classique', titre: 'Collection classique', image: 'classique-post', lien: '#collection', bouton: 'Voir la collection',
    texte: '🏟 Nouveau, coach : la collection classique ! 17 cartes des créateurs et lutteurs de la communauté dans l\'arène WBC, toutes en Épique. Toute l\'année, un booster peut en cacher une : 25 % (classique), 50 % (rare), 75 % (épique). Onglet « Classique ».' },
  { id: 'tournoi-noel', titre: 'Tournoi de Noël', image: 'tournoi-noel-post', lien: '#tournoi-noel', bouton: 'Voir le tournoi',
    texte: '🏆 Le Tournoi de Noël est ouvert ! Inscris ta carte Personnage : tu affronteras les cartes des autres inscrits, jouées par l\'ordinateur, dans le même tableau pour tous. Le premier quart du classement gagne des cartes et des styles Noël 🎁' },
  { id: 'post7-classes', titre: 'Publication 7 · Combats classés et cartes Personnage', image: 'post7-classes-1', lien: '#combat', bouton: 'Combattre',
    texte: '⚔️ Nouveau : les combats classés ! Un appui sur « Lancer la recherche » et tu affrontes un vrai lutteur de ta division. Bronze → Argent → Or → Platine → Diamant → 👑 Maître. Et ta photo peut devenir une vraie carte Personnage, au style Noël ❄️' },
  { id: 'noel-familles', titre: 'Série Noël · Les 4 familles', image: 'noel-familles', lien: '#collection-noel', bouton: 'Voir la série Noël',
    texte: '❄ Série Noël : 4 familles, 4 styles de combat ! 🔵 Bleu = Défense, 🔴 Rouge = Attaque (8 décembre), 🟡 WBC = Feinte (15 décembre), 🟢 Noël = Contre (22 décembre). Chaque carte garde son pays, et toutes ont +3 % d\'endurance, de force et de récupération.' },
  { id: 'beta', titre: 'Annonce de la bêta', image: 'annonce-beta', lien: '#support', bouton: 'Signaler un bug',
    texte: '🚨 La bêta est ouverte à tous, sans code ! C\'est une version de test : si tu tombes sur un bug, dis-le-moi avec le bouton 🐞, c\'est comme ça que le jeu s\'améliore. Bonus : le code créateur COCOACHGAME (Collection › Créateurs) = Cocoach + un booster épique 🎁' },
  { id: 'post1-annonce', titre: 'Publication 1 · L\'annonce', image: 'post1-annonce-1',
    texte: '🤼‍♂️ Bienvenue dans le premier jeu de cartes de lutte olympique ! 5 collections, de vraies actions (double jambe, sprawl, contre, souplesse) et des choix en secret, comme sur le tapis. Partage le jeu à ton partenaire d\'entraînement !' },
  { id: 'post2-ton-lutteur', titre: 'Publication 2 · Crée ton lutteur', image: 'post2-ton-lutteur-v2-1', lien: '#personnage', bouton: 'Mon lutteur',
    texte: '🔥 Et si TU étais une carte du jeu ? Choisis le style, la nation et les actions de ton lutteur : il porte ton nom. Envoie une photo de toi, elle devient une vraie illustration de carte. Objectif : Champion du Monde !' },
  { id: 'post3-comment-on-combat', titre: 'Publication 3 · Comment on gagne un combat', image: 'post3-comment-on-combat-1', lien: '#regles', bouton: 'Les règles',
    texte: '🧠 Les règles en 30 secondes : 2 périodes gagnantes sur 3, des choix en secret, et l\'endurance à gérer. Le tombé gagne tout ! Un doute ? Les règles complètes sont juste ici.' },
  { id: 'post4-collection', titre: 'Publication 4 · Collection et fusion', image: 'post4-collection-1', lien: '#collection', bouton: 'Ma collection',
    texte: '🏆 Commune, rare, épique, légendaire… et Champion du Monde ! Ouvre tes boosters, fusionne tes doubles et complète ta collection. Laquelle tu vises en premier ?' },
  { id: 'post5-clans', titre: 'Publication 5 · Les Pôles Espoir', image: 'post5-clans-1', lien: '#clan', bouton: 'Mon Pôle Espoir',
    texte: '📣 Coachs, créez votre Pôle Espoir ! Comme dans la vraie lutte, il réunit les lutteurs de plusieurs clubs. Chaque semaine, le Championnat par équipe contre les autres pôles, et le meilleur pôle du mois gagne des cartes Champion du Monde.' },
  { id: 'post6-createurs', titre: 'Publication 6 · Challenge ton Créateur', image: 'post6-createurs-1', lien: '#challenges', bouton: 'Les défis',
    texte: '😤 Les créateurs lutte sont dans le jeu… et tu peux les battre ! Entre le code de ton créateur (un booster épique offert), relève ses 4 défis du mois, du « facile » à l\'« expert », et grimpe au classement Challenge.' },
  { id: 'post8-combat-classe', titre: 'Publication 8 · Le combat et le combat classé', image: 'post8-combat-classe-1', lien: '#combat', bouton: 'Combattre',
    texte: '⚔️ Prêt pour le combat classé ? Pas de chance pure : tu lis ton adversaire et tu cherches le tombé. Victoire +25 points, défaite seulement −4. Bronze, Argent, Or, Platine, Diamant… jusqu\'à Maître 👑' },
  { id: 'evt-booster-classique', titre: 'Événement 24 h · Booster classique', image: 'event-01-booster-classique',
    texte: '🎁 Événement 24 h : un booster classique offert ! Connecte-toi avec ton compte avant la fin de l\'événement : ton cadeau arrive tout seul, une bulle te prévient.' },
  { id: 'evt-booster-rare', titre: 'Événement 24 h · Booster rare', image: 'event-02-booster-rare',
    texte: '🎁 Événement 24 h : un booster RARE offert ! Plus de chances de tomber sur une rare… ou mieux 👀 Connecte-toi avec ton compte avant la fin de l\'événement : ton cadeau arrive tout seul.' },
  { id: 'evt-booster-epique', titre: 'Événement 24 h · Booster épique', image: 'event-03-booster-epique',
    texte: '🔥 Événement 24 h : un booster ÉPIQUE offert ! Le plus convoité de la boutique. Connecte-toi avec ton compte avant la fin de l\'événement : ton cadeau arrive tout seul.' },
  { id: 'evt-buff-1', titre: 'Événement 24 h · Buff +1 %', image: 'event-04-buff-1',
    texte: '⚡ Événement 24 h : un buff +1 % offert ! Choisis la carte que tu veux rendre plus forte. Connecte-toi avec ton compte avant la fin de l\'événement : ton cadeau arrive tout seul.' },
  { id: 'evt-buff-2', titre: 'Événement 24 h · Buff +2 %', image: 'event-05-buff-2',
    texte: '⚡ Événement 24 h : un buff +2 % offert ! Ta meilleure carte va prendre du muscle 💪 Connecte-toi avec ton compte avant la fin de l\'événement : ton cadeau arrive tout seul.' },
  { id: 'evt-buff-5', titre: 'Événement 24 h · Buff +5 %', image: 'event-06-buff-5',
    texte: '🔥 Événement 24 h : le buff MAXIMUM +5 % offert ! De quoi faire la différence au classement. Connecte-toi avec ton compte avant la fin de l\'événement : ton cadeau arrive tout seul.' },
  { id: 'evt-carte-legendaire', titre: 'Événement 24 h · Carte légendaire', image: 'event-07-carte-legendaire',
    texte: '🌟 Événement 24 h : une carte LÉGENDAIRE offerte ! Laquelle ? Surprise 🤫 Connecte-toi avec ton compte avant la fin de l\'événement : ton cadeau arrive tout seul.' },
  { id: 'evt-carte-champion', titre: 'Événement 24 h · Carte Champion du Monde', image: 'event-08-carte-champion',
    texte: '👑 Événement 24 h : une carte CHAMPION DU MONDE offerte, la rareté la plus haute du jeu ! Connecte-toi avec ton compte avant la fin de l\'événement : ton cadeau arrive tout seul.' },
  { id: 'evt-pieces', titre: 'Événement 24 h · 500 pièces', image: 'event-09-pieces',
    texte: '💰 Événement 24 h : 500 pièces offertes ! Pour tes boosters, tes buffs ou les cartes du jour. Connecte-toi avec ton compte avant la fin de l\'événement : ton cadeau arrive tout seul.' },
  { id: 'evt-pass', titre: 'Événement 24 h · 3 jours de Pass Lutteur', image: 'event-10-pass',
    texte: '🏆 Événement 24 h : le Pass Lutteur offert pendant 3 jours ! La rangée premium et des quêtes en plus. Connecte-toi avec ton compte avant la fin de l\'événement : ton cadeau arrive tout seul.' },
  { id: 'evt-pack-mystere', titre: 'Événement 24 h · Pack mystère', image: 'event-11-pack-mystere',
    texte: '❓ Événement 24 h : le PACK MYSTÈRE ! Un booster, un buff… et une carte spéciale encore jamais dévoilée. Connecte-toi avec ton compte avant la fin de l\'événement : ton cadeau arrive tout seul.' },
];

// Publications datées, envoyées toutes seules (heure de France) : calendrier de l'Avent (18 h) et cadeau de
// l'Avent (6 h, l'heure où le cadeau s'ouvre dans le jeu). Textes du Kit communication, sans hashtags.
export const ANNONCES_DATEES: AnnonceChat[] = [
  { id: 'avent-01', titre: 'Calendrier de l’Avent · jour 1', jour: '2026-12-01', heure: 18, image: 'avent-jour-01', texte: '🎄 Le calendrier de l\'Avent Wrestling Battle Card commence ! 🎅 Une case par jour jusqu\'à Noël. Chaque jour jusqu\'au 24 décembre, je te dévoile une partie du premier jeu de cartes de lutte olympique. La bêta est déjà ouverte' },
  { id: 'avent-02', titre: 'Calendrier de l’Avent · jour 2', jour: '2026-12-02', heure: 18, image: 'post7-classes-1', texte: 'Jour 2 🎄 Nouveau : les combats classés ⚔️ « Lancer la recherche » et tu affrontes un vrai lutteur de ta division, avec vos collections. Bronze → Argent → Or → Platine → Diamant → 👑 Maître : +25 points par victoire, nouvelle saison chaque mois. Jusqu\'où tu vas monter ?' },
  { id: 'avent-03', titre: 'Calendrier de l’Avent · jour 3', jour: '2026-12-03', heure: 18, image: 'avent-jour-03', texte: 'Jour 3 🃏 5 collections (série de base, créateurs, Noël, classique et ta propre carte) et 5 raretés : commune, rare, épique, légendaire… et Champion du Monde. Laquelle tu veux en premier ? 👇' },
  { id: 'avent-04', titre: 'Calendrier de l’Avent · jour 4', jour: '2026-12-04', heure: 18, image: 'avent-jour-04', texte: 'Jour 4 🎁 Ouvre tes boosters : 5 par jour en Carrière, jusqu\'à 8 en combat classé, et chaque récompense s\'ouvre avec son animation ✨ Les chances de chaque rareté sont affichées dans la boutique : pas de surprise cachée.' },
  { id: 'avent-05', titre: 'Calendrier de l’Avent · jour 5', jour: '2026-12-05', heure: 18, image: 'avent-jour-05', texte: 'Jour 5 🤼 Double jambe, sprawl, ceinture arrière, souplesse… Plus de 15 vraies actions de lutte. Les lutteurs vont se reconnaître 😏' },
  { id: 'avent-06', titre: 'Calendrier de l’Avent · jour 6', jour: '2026-12-06', heure: 18, image: 'avent-jour-06', texte: 'Jour 6 🧠 Toi et ton adversaire choisissez en secret, puis on dévoile. La défense bloque, la feinte trompe, le contre punit. Comme sur le tapis : il faut lire l\'autre.' },
  { id: 'avent-07', titre: 'Calendrier de l’Avent · jour 7', jour: '2026-12-07', heure: 18, image: 'avent-jour-07', texte: 'Jour 7 💨 2 périodes gagnantes sur 3, et une barre d’endurance à 3 zones : verte, tout réussit ; orange, 85 % ; rouge, 60 %. Le cardio compte, même dans le jeu 😅' },
  { id: 'avent-08', titre: 'Calendrier de l’Avent · jour 8', jour: '2026-12-08', heure: 18, image: 'avent-jour-08', texte: 'Jour 8 💥 Mené au score ? Un tombé et c\'est fini. Comme en vrai.' },
  { id: 'avent-09', titre: 'Calendrier de l’Avent · jour 9', jour: '2026-12-09', heure: 18, image: 'avent-jour-09', texte: 'Jour 9 🎨 Chaque action a son illustration : l\'amenée, le contre, le tombé… et l\'arbitre qui lève le bras du vainqueur.' },
  { id: 'avent-10', titre: 'Calendrier de l’Avent · jour 10', jour: '2026-12-10', heure: 18, image: 'avent-jour-10', texte: 'Jour 10 🔥 Crée TON lutteur : son apparence, sa nation, ses actions. Darius, ton coach, t\'accompagne.' },
  { id: 'avent-11', titre: 'Calendrier de l’Avent · jour 11', jour: '2026-12-11', heure: 18, image: 'avent-jour-11', texte: 'Jour 11 🪪 Ton lutteur devient une vraie carte du jeu, à ton nom. Objectif : la faire monter jusqu\'à Champion du Monde.' },
  { id: 'avent-12', titre: 'Calendrier de l’Avent · jour 12', jour: '2026-12-12', heure: 18, image: 'avent-jour-12', texte: 'Jour 12 ✨ Tes doubles ne servent pas à rien : fusionne-les pour faire monter ta carte de rareté.' },
  { id: 'avent-13', titre: 'Calendrier de l’Avent · jour 13', jour: '2026-12-13', heure: 18, image: 'avent-jour-13', texte: 'Jour 13 📖 Le mode Histoire, c\'est 33 quêtes avec Darius. Chaque quête débloque la suivante… jusqu\'où tu iras ?' },
  { id: 'avent-14', titre: 'Calendrier de l’Avent · jour 14', jour: '2026-12-14', heure: 18, image: 'avent-jour-14', texte: 'Jour 14 ✈️ Le tour du monde de la lutte : 12 nations à battre une par une, chacune avec son champion à la fin.' },
  { id: 'avent-15', titre: 'Calendrier de l’Avent · jour 15', jour: '2026-12-15', heure: 18, image: 'avent-jour-15', texte: 'Jour 15 🏆 Tournois en individuel ou par équipe : vise le podium, les médailles et les boosters épiques.' },
  { id: 'avent-16', titre: 'Calendrier de l’Avent · jour 16', jour: '2026-12-16', heure: 18, image: 'avent-jour-16', texte: 'Jour 16 📈 La saison sportive : fais grandir ton club de compétition en compétition… jusqu\'aux Jeux.' },
  { id: 'avent-17', titre: 'Calendrier de l’Avent · jour 17', jour: '2026-12-17', heure: 18, image: 'avent-jour-17', texte: 'Jour 17 🎁 Chaque jour, 3 nouvelles quêtes à minuit, et un calendrier de 7 jours avec un booster rare au bout. Un calendrier dans le calendrier 😄' },
  { id: 'avent-18', titre: 'Calendrier de l’Avent · jour 18', jour: '2026-12-18', heure: 18, image: 'avent-jour-18', texte: 'Jour 18 ⚔️ Défie ton partenaire d\'entraînement en ligne : un code de salle et c\'est parti.' },
  { id: 'avent-19', titre: 'Calendrier de l’Avent · jour 19', jour: '2026-12-19', heure: 18, image: 'avent-jour-19', texte: 'Jour 19 👑 Bronze, Argent, Or, Platine, Diamant, Maître : monte de division chaque mois en combat en ligne. Tout repart de zéro le 1er.' },
  { id: 'avent-20', titre: 'Calendrier de l’Avent · jour 20', jour: '2026-12-20', heure: 18, image: 'avent-jour-20', texte: 'Jour 20 🛡️ Crée ton Pôle Espoir ! Comme dans la vraie lutte, il réunit les lutteurs de plusieurs clubs : jusqu\'à 30 membres, un chat du pôle et un classement des pôles chaque mois.' },
  { id: 'avent-21', titre: 'Calendrier de l’Avent · jour 21', jour: '2026-12-21', heure: 18, image: 'avent-jour-21', texte: 'Jour 21 🔥 Le Championnat par équipe, chaque semaine : l\'équipe du Championnat se forme le lundi et le mardi, chacun joue sa rencontre jusqu\'au dimanche, et le classement tombe le dimanche midi. Ton pôle est prêt ?' },
  { id: 'avent-22', titre: 'Calendrier de l’Avent · jour 22', jour: '2026-12-22', heure: 18, image: 'avent-jour-22', texte: 'Jour 22 🎯 Les créateurs lutte ont leur carte Champion du Monde dans le jeu. Chaque mois, 4 défis pour les battre, du « facile » à l\'« expert ».' },
  { id: 'avent-23', titre: 'Calendrier de l’Avent · jour 23', jour: '2026-12-23', heure: 18, image: 'avent-jour-23', texte: 'Jour 23 🤝 Demain, c\'est le lancement ! Invite tes amis : un booster rare pour chacun, et une carte légendaire au 3e ami.' },
  { id: 'avent-24', titre: 'Calendrier de l’Avent · jour 24', jour: '2026-12-24', heure: 18, image: 'avent-jour-24', texte: '🚨 C\'EST LE JOUR J 🚨 Ton cadeau de Noël est arrivé 🎅 Wrestling Battle Card sort en version officielle ! Gratuit, sur ton téléphone Merci à tous les testeurs de la bêta 🙏 Partage à ton partenaire d\'entraînement 🤼' },
  { id: 'avent-25', titre: 'Calendrier de l’Avent · jour 25', jour: '2026-12-25', heure: 18, image: 'avent-jour-25', texte: '🎄 Joyeux Noël ! Dernier cadeau : suis tes créateurs préférés, Cocoach, Quentin, Christophe, Resul, Tengiz, Malik et le club TEAM WARRIOR 🇷🇪. Leur code créateur est sur leurs réseaux : un booster épique et leur carte Champion du Monde 🎁' },
  { id: 'avent-cadeau-01', titre: 'Cadeau de l’Avent · jour 1', jour: '2026-12-01', heure: 6, image: 'avent-evenement-01', texte: '🎁 Avent jour 1 : un booster classique et 100 pièces offerts ! Connecte-toi avant demain 6 h : il arrive tout seul. 💡 Quand un bouton s\'allume en vert avec « Combo ! », c\'est l\'action qui déclenche un combo.' },
  { id: 'avent-cadeau-02', titre: 'Cadeau de l’Avent · jour 2', jour: '2026-12-02', heure: 6, image: 'avent-evenement-02', texte: '🎁 Avent jour 2 : 250 pièces offertes ! Connecte-toi avant demain 6 h : il arrive tout seul. 💡 Il faut gagner 2 périodes sur 3 : perdre la première n\'est pas grave si tu as gardé de l\'endurance.' },
  { id: 'avent-cadeau-03', titre: 'Cadeau de l’Avent · jour 3', jour: '2026-12-03', heure: 6, image: 'avent-evenement-03', texte: '🎁 Avent jour 3 : un booster rare et 100 pièces offerts ! Connecte-toi avant demain 6 h : il arrive tout seul. 💡 Une feinte réussie donne +2 points à ta prochaine attaque ou à ton prochain contre réussi (pendant 2 tours).' },
  { id: 'avent-cadeau-04', titre: 'Cadeau de l’Avent · jour 4', jour: '2026-12-04', heure: 6, image: 'avent-evenement-04', texte: '🎁 Avent jour 4 : un booster classique offert ! Connecte-toi avant demain 6 h : il arrive tout seul. 💡 Crée ton compte (Mon profil › Compte) : ta progression est sauvegardée et tu reçois les cadeaux des événements.' },
  { id: 'avent-cadeau-05', titre: 'Cadeau de l’Avent · jour 5', jour: '2026-12-05', heure: 6, image: 'avent-evenement-05', texte: '⭐ 🎁 Avent jour 5 : un booster épique, un buff +2 % et 250 pièces offerts ! Connecte-toi avant demain 6 h : il arrive tout seul. 💡 Passe à la Boutique chaque jour : une offre du jour à −20 % et 3 cartes du jour qui changent.' },
  { id: 'avent-cadeau-06', titre: 'Cadeau de l’Avent · jour 6', jour: '2026-12-06', heure: 6, image: 'avent-evenement-06', texte: '🎁 Avent jour 6 : un buff +1 % et 100 pièces offerts ! Connecte-toi avant demain 6 h : il arrive tout seul. 💡 Une grosse attaque à 5 points bloquée par une défense coûte 3 d\'endurance de plus : choisis bien ton moment.' },
  { id: 'avent-cadeau-07', titre: 'Cadeau de l’Avent · jour 7', jour: '2026-12-07', heure: 6, image: 'avent-evenement-07', texte: '🎁 Avent jour 7 : un booster classique offert ! Connecte-toi avant demain 6 h : il arrive tout seul. 💡 Combo Enchaînement aux jambes : Simple jambe puis Double jambe = +1 point et 2 d\'endurance en moins.' },
  { id: 'avent-cadeau-08', titre: 'Cadeau de l’Avent · jour 8', jour: '2026-12-08', heure: 6, image: 'avent-evenement-08', texte: '🎁 Avent jour 8 : un booster rare et 100 pièces offerts ! Connecte-toi avant demain 6 h : il arrive tout seul. 💡 Un tombé réussi met fin au combat tout de suite, même si tu es mené au score.' },
  { id: 'avent-cadeau-09', titre: 'Cadeau de l’Avent · jour 9', jour: '2026-12-09', heure: 6, image: 'avent-evenement-09', texte: '🎁 Avent jour 9 : un buff +1 % offert ! Connecte-toi avant demain 6 h : il arrive tout seul. 💡 Combo Passage arrière amenée au sol : Matraquage puis Ceinture arrière = +2 points.' },
  { id: 'avent-cadeau-10', titre: 'Cadeau de l’Avent · jour 10', jour: '2026-12-10', heure: 6, image: 'avent-evenement-10', texte: '🎁 Avent jour 10 : un buff +2 % et 100 pièces offerts ! Connecte-toi avant demain 6 h : il arrive tout seul. 💡 Challenge ton Créateur : entre le code de ton créateur et relève ses 4 défis du mois pour grimper au classement.' },
  { id: 'avent-cadeau-11', titre: 'Cadeau de l’Avent · jour 11', jour: '2026-12-11', heure: 6, image: 'avent-evenement-11', texte: '🎁 Avent jour 11 : 250 pièces offertes ! Connecte-toi avant demain 6 h : il arrive tout seul. 💡 Égalité en fin de période ? Elle revient au lutteur qui a marqué la plus grosse prise.' },
  { id: 'avent-cadeau-12', titre: 'Cadeau de l’Avent · jour 12', jour: '2026-12-12', heure: 6, image: 'avent-evenement-12', texte: '⭐ 🎁 Avent jour 12 : un booster épique, un buff +5 % et une carte légendaire surprise offerts ! Connecte-toi avant demain 6 h : il arrive tout seul. 💡 Second souffle : une fois par combat, sous 25 d\'endurance, « Souffler » te rend 15 d\'endurance.' },
  { id: 'avent-cadeau-13', titre: 'Cadeau de l’Avent · jour 13', jour: '2026-12-13', heure: 6, image: 'avent-evenement-13', texte: '🎁 Avent jour 13 : un booster rare et 100 pièces offerts ! Connecte-toi avant demain 6 h : il arrive tout seul. 💡 La défense bloque l\'attaque… mais le contre passe à travers la défense.' },
  { id: 'avent-cadeau-14', titre: 'Cadeau de l’Avent · jour 14', jour: '2026-12-14', heure: 6, image: 'avent-evenement-14', texte: '🎁 Avent jour 14 : un booster classique offert ! Connecte-toi avant demain 6 h : il arrive tout seul. 💡 Combo Contre-temps : Sprawl, puis n\'importe quelle attaque au tour suivant… elle ne peut pas rater.' },
  { id: 'avent-cadeau-15', titre: 'Cadeau de l’Avent · jour 15', jour: '2026-12-15', heure: 6, image: 'avent-evenement-15', texte: '🎁 Avent jour 15 : un booster rare et 100 pièces offerts ! Connecte-toi avant demain 6 h : il arrive tout seul. 💡 La Parade bloque l\'attaque et fait perdre 3 d\'endurance à l\'attaquant.' },
  { id: 'avent-cadeau-16', titre: 'Cadeau de l’Avent · jour 16', jour: '2026-12-16', heure: 6, image: 'avent-evenement-16', texte: '🎁 Avent jour 16 : un buff +2 % offert ! Connecte-toi avant demain 6 h : il arrive tout seul. 💡 Combo Esquive et relance : une esquive, puis un contre qui prend l\'attaque = +2 points.' },
  { id: 'avent-cadeau-17', titre: 'Cadeau de l’Avent · jour 17', jour: '2026-12-17', heure: 6, image: 'avent-evenement-17', texte: '🎁 Avent jour 17 : 3 jours de Pass Lutteur et 100 pièces offerts ! Connecte-toi avant demain 6 h : il arrive tout seul. 💡 Garde tes doubles : dans Fusion, un double d\'une nation devient un fragment de la légendaire de cette nation.' },
  { id: 'avent-cadeau-18', titre: 'Cadeau de l’Avent · jour 18', jour: '2026-12-18', heure: 6, image: 'avent-evenement-18', texte: '🎁 Avent jour 18 : un booster classique offert ! Connecte-toi avant demain 6 h : il arrive tout seul. 💡 Le Sprawl rapporte 2 points… et 4 points face à une Double jambe.' },
  { id: 'avent-cadeau-19', titre: 'Cadeau de l’Avent · jour 19', jour: '2026-12-19', heure: 6, image: 'avent-evenement-19', texte: '⭐ 🎁 Avent jour 19 : un booster épique, une carte légendaire surprise et 3 jours de Pass Lutteur offerts ! Connecte-toi avant demain 6 h : il arrive tout seul. 💡 Vision de jeu : tu vois 2 actions de l\'adversaire, dont la vraie, et tu peux changer la tienne.' },
  { id: 'avent-cadeau-20', titre: 'Cadeau de l’Avent · jour 20', jour: '2026-12-20', heure: 6, image: 'avent-evenement-20', texte: '🎁 Avent jour 20 : 250 pièces offertes ! Connecte-toi avant demain 6 h : il arrive tout seul. 💡 10 points d\'écart = supériorité technique : la période est gagnée tout de suite.' },
  { id: 'avent-cadeau-21', titre: 'Cadeau de l’Avent · jour 21', jour: '2026-12-21', heure: 6, image: 'avent-evenement-21', texte: '🎁 Avent jour 21 : un buff +5 % et 100 pièces offerts ! Connecte-toi avant demain 6 h : il arrive tout seul. 💡 La feinte bat le contre et la défense, mais une attaque la fait tomber à l\'eau.' },
  { id: 'avent-cadeau-22', titre: 'Cadeau de l’Avent · jour 22', jour: '2026-12-22', heure: 6, image: 'avent-evenement-22', texte: '🎁 Avent jour 22 : un booster rare offert ! Connecte-toi avant demain 6 h : il arrive tout seul. 💡 Un contre réussi renvoie les points de l\'attaque adverse : parfait contre un lutteur qui attaque tout le temps.' },
  { id: 'avent-cadeau-23', titre: 'Cadeau de l’Avent · jour 23', jour: '2026-12-23', heure: 6, image: 'avent-evenement-23', texte: '🎁 Avent jour 23 : un booster épique et 100 pièces offerts ! Connecte-toi avant demain 6 h : il arrive tout seul. 💡 Avec au moins le double d\'endurance de ton adversaire, une attaque réussie rapporte 2 points de plus.' },
  { id: 'avent-cadeau-24', titre: 'Cadeau de l’Avent · jour 24', jour: '2026-12-24', heure: 6, image: 'avent-evenement-24', texte: '⭐ 🎁 Avent jour 24 : un pack mystère (avec une carte spéciale jamais vue), une carte Champion du Monde surprise et 500 pièces offerts ! Connecte-toi avant demain 6 h : il arrive tout seul. 🎄 Joyeux Noël, le jeu sort officiellement aujourd\'hui !' },
];

export const ANNONCES_CHAT: AnnonceChat[] = [...ANNONCES_BOUTON, ...ANNONCES_DATEES];
export const annonceChat = (id: string) => ANNONCES_CHAT.find((a) => a.id === id);
export const imageAnnonce = (a: Pick<AnnonceChat, 'image'>) => `annonces/${a.image}.webp`;

// Annonces datées à envoyer maintenant : celles du jour (heure de France) dont l'heure est passée.
export const annoncesDues = (jour: string, heure: number) => ANNONCES_DATEES.filter((a) => a.jour === jour && heure >= (a.heure ?? 0));
// Identifiant du message dans le chat (chatGeneral/<id>) : une seule fois par annonce.
export const idMessageAnnonce = (a: Pick<AnnonceChat, 'id'>) => `annonce-${a.id}`;
