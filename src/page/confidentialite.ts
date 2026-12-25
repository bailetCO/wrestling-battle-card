// Textes de la page « Confidentialité », sans affichage (24/12/2026, choix de Corentin : « La page seulement »).
// Chaque phrase a été vérifiée dans le code. Quand le jeu envoie une donnée de plus, change de service ou efface autrement :
// corriger ici d'abord. tests/confidentialite.test.ts vérifie que chaque service extérieur appelé par le jeu est nommé.
// ⚠ Pas un avis juridique : un professionnel relira avant le lancement officiel (la raison légale de chaque collecte manque).

import { MAX_MESSAGES_CHAT } from '../../functions/src/chat-general-regles';

export const MISE_A_JOUR = '24 décembre 2026';
export const CONTACT = 'WrestlingBatleCard@gmail.com'; // l'adresse du jeu depuis la bêta (la même partout)
const MAIL = `<a href="mailto:${CONTACT}">${CONTACT}</a>`;

/** Toujours visible, en haut de la page. */
export const ESSENTIEL = [
  'Tu peux jouer <b>sans compte</b>, sans donner ton nom ni ton e-mail.',
  'Les autres joueurs peuvent voir <b>ton pseudo</b> : n\'y mets pas ton vrai nom.',
  'Des entreprises font marcher le jeu avec nous et reçoivent certaines données. Elles sont <b>nommées plus bas</b>.',
  'Le jeu ne demande jamais ta position. Il n\'a ni pisteur publicitaire, ni publicité ciblée.',
  `Tu peux demander à <b>tout effacer</b> : écris à ${MAIL}.`,
];

export interface PartieConfidentialite { titre: string; points: string[] }

/** Le détail : une partie se déplie à la fois, la page reste courte sur un téléphone. */
export const PARTIES: PartieConfidentialite[] = [
  {
    titre: 'Ce qui part tout seul',
    points: [
      '<b>Un identifiant tiré au hasard</b>, donné par Firebase (Google) à l\'ouverture du jeu. Il ne dit ni ton nom, ni ton e-mail.',
      '<b>La mesure d\'audience</b> : une fois par jour, « un appareil a ouvert le jeu » ; puis, toutes les 2 minutes, « le jeu est ouvert » et s\'il y a un combat en ligne. Elle utilise un autre numéro tiré au hasard, sans pseudo ni compte. Seule l\'équipe du jeu la lit.',
      '<b>Ta fiche « en ligne »</b>, dès que tu as un pseudo : ton pseudo, ton identifiant de coach, ton niveau, l\'heure et si tu es en combat. Pour te cacher : l\'onglet « Plus » de ton Profil, puis « Me cacher de la liste des joueurs en ligne ».',
      '<b>Ta fiche de lutteur</b>, si tu as créé « Mon lutteur » : ton pseudo et ta carte. L\'ordinateur peut la jouer contre un autre joueur.',
      '<b>Ton profil</b>, si tu as un compte et au moins un ami : pseudo, niveau, carte, badges et résultats. Tes amis peuvent l\'ouvrir.',
      '<b>Le compteur de la bêta 2.0</b> : l\'heure de ton entrée, et si tu as un compte.',
      '<b>Ton adresse internet (IP)</b> : comme sur tout site, les serveurs qui répondent au jeu la reçoivent.',
    ],
  },
  {
    titre: 'Ce que tu choisis d\'envoyer',
    points: [
      '<b>Ton compte</b> : ton e-mail, ou ton compte Google, et la sauvegarde de ta collection. Ton e-mail n\'est jamais montré aux autres joueurs.',
      '<b>Les statistiques de jeu</b> (15 ans et plus, si tu as dit oui) : pour chaque combat, le mode, les lutteurs, le résultat, le score, la durée et les actions ; et quelques étapes de ton parcours. Elles servent à équilibrer le jeu et à voir où les joueurs bloquent.',
      '<b>Les stands des marques</b> (si tu as dit oui) : les stands ouverts, les objets pris et les combats joués avec. Les marques reçoivent seulement des totaux.',
      '<b>Ton avis</b> : tes réponses, ton pseudo et l\'e-mail pour te répondre.',
      '<b>Un signalement</b> : ton texte, tes captures d\'écran, ton pseudo, le type de téléphone, ton dernier combat et l\'e-mail de ton compte si tu en as un, même si tu as moins de 15 ans.',
      '<b>Ta photo</b> (18 ans et plus) : l\'équipe du jeu la transforme en illustration avec ChatGPT. Les autres joueurs voient seulement l\'illustration.',
      '<b>Ta carte collectionnable</b> (si tu coches la case) : tes amis reçoivent ta carte, avec ton pseudo et ton illustration.',
      '<b>La discussion avec JARVIS</b> : JARVIS est une intelligence artificielle (Claude, d\'Anthropic). Tes messages, l\'écran où tu étais et la version du jeu lui sont envoyés. Le jeu ne garde pas la conversation, seulement le résumé si tu envoies un signalement. N\'y écris rien de personnel.',
      '<b>Le chat général, le chat du pôle et les messages privés</b> : ton pseudo et tes messages.',
      '<b>Les notifications</b>, si tu les actives : Google garde un numéro pour joindre ton téléphone.',
      '<b>Un achat</b> : le paiement se fait chez Stripe, qui reçoit l\'e-mail de ton compte. Le jeu garde le produit et le montant, jamais ta carte bancaire.',
      '<b>Un parrainage, une demande d\'ami ou un code créateur</b> : ton pseudo ou ton identifiant de coach, et celui de l\'autre joueur ou le code.',
    ],
  },
  {
    titre: 'Ce que les autres joueurs peuvent voir',
    points: [
      'Ton pseudo, ton niveau et ta présence en ligne, sauf si tu te caches.',
      'Avec un compte : ta place dans les classements, avec ton pseudo, ton pays, ton badge et le tag de ton club.',
      'Ton pôle et ses membres, ta carte « Mon lutteur » et son illustration.',
      'Tes messages du chat général. Ceux du pôle : seulement ses membres. Tes messages privés : seulement ton ami.',
      'Un message signalé est aussi envoyé à l\'équipe du jeu.',
      'Les liens d\'amitié et de parrainage ne sont pas secrets : un autre joueur peut les retrouver.',
    ],
  },
  {
    titre: 'Les combats en ligne',
    points: [
      '<b>Combat de cartes</b> : ton pseudo, ton lutteur et tes choix passent par le serveur du jeu, le temps du combat. S\'il ne répond pas, ils passent par des relais publics.',
      '<b>Combat sur le tapis</b> (Tapis Libre, Duel éclair) : tout passe par des relais publics gratuits, EMQX et HiveMQ. Ton pseudo, ton lutteur, le tag de ton club et tes gestes y circulent.',
      '<b>Public veut dire public</b> : une autre personne peut lire ce qui passe par ces relais, même sans le code de ta salle. Ni ton e-mail ni ta collection n\'y passent.',
    ],
  },
  {
    titre: 'Les entreprises qui reçoivent des données',
    points: [
      '<b>Google</b> (Firebase) : les identifiants, les comptes, les sauvegardes, les fiches, les messages, les photos et les notifications.',
      '<b>GitHub</b> : héberge le jeu et reçoit l\'adresse IP des visiteurs.',
      '<b>Anthropic</b> (Claude) : tes messages à JARVIS, et les signalements que l\'équipe lui confie pour les corriger.',
      '<b>OpenAI</b> (ChatGPT) : ta photo, si tu en envoies une.',
      '<b>Stripe</b> : tes achats et l\'e-mail de ton compte.',
      '<b>ntfy.sh</b> : prévient l\'équipe sur son téléphone, avec ton pseudo et le début d\'un signalement ou d\'un message signalé.',
      '<b>EMQX et HiveMQ</b> : les relais publics des combats en ligne.',
    ],
  },
  {
    titre: 'Où, et combien de temps',
    points: [
      'Les fiches, les sauvegardes et les messages sont sur des serveurs de Google en Europe (Belgique). La connexion au compte est traitée aux États-Unis, d\'après Google.',
      'Les autres entreprises peuvent traiter tes données hors d\'Europe, surtout aux États-Unis.',
      `S'effacent tout seuls : les vieux messages (on garde les ${MAX_MESSAGES_CHAT} derniers du chat général et du chat du pôle, et les 50 derniers entre deux amis).`,
      'Le reste ne s\'efface pas encore tout seul : l\'équipe du jeu s\'en charge. Au plus tard, la mesure d\'audience après 13 mois, et tout le reste 12 mois après la fin de la bêta.',
    ],
  },
  {
    titre: 'Si tu as moins de 18 ans',
    points: [
      'Lis cette page avec un de tes parents. Tu peux jouer sans compte.',
      '<b>Moins de 15 ans</b> : pas de statistiques, pas de chat du pôle, un filtre plus strict dans le chat général. Un de tes parents doit être d\'accord pour créer un compte.',
      '<b>Moins de 18 ans</b> : pas d\'envoi de photo pour le moment. Un de tes parents doit être d\'accord pour un achat.',
      'Si ton illustration est déjà sur ta carte, tu peux la retirer dans « Mon lutteur ».',
      'Le jeu te croit sur parole : il ne vérifie pas ton âge.',
      `<b>Parents</b> : pour voir, corriger ou effacer les données de votre enfant, écrivez à ${MAIL}.`,
    ],
  },
  {
    titre: 'Effacer tes données',
    points: [
      '<b>« Supprimer mes données »</b>, en bas de cette page : efface tes avis et tes statistiques. Pas tes signalements.',
      '<b>« Retirer ma photo »</b>, dans « Mon lutteur » : efface ta photo et ton illustration.',
      '<b>« Supprimer mon compte »</b>, dans « Mon compte » : efface ta sauvegarde en ligne et ta connexion. Restent en ligne : ta photo et ton illustration, tes lignes de classement, tes fiches de joueur, tes amitiés, tes messages et tes signalements.',
      `<b>Pour tout effacer</b> : écris à ${MAIL} avec ton pseudo, avant de supprimer ton compte. On te retrouve plus facilement.`,
    ],
  },
  {
    titre: 'Tes droits',
    points: [
      `Tu peux demander à voir tes données, à les récupérer, à les corriger, à les effacer ou à limiter leur usage. Tu peux aussi t'y opposer, ou retirer ton accord quand tu veux. Écris à ${MAIL}.`,
      'Si notre réponse ne te convient pas, tu peux te plaindre à la CNIL : <a href="https://www.cnil.fr" target="_blank" rel="noopener">www.cnil.fr</a>.',
      '<b>Responsable</b> : Corentin Bailet (Wrestling Battle Card).',
    ],
  },
  {
    titre: 'Les marques dans le jeu',
    points: [
      'Certaines marques partenaires ont un stand, des cartes, des objets ou des images dans le jeu. Le mot « Publicité » et le nom de la marque te le signalent.',
      'Tout le monde voit les mêmes : elles ne sont pas choisies d\'après toi.',
    ],
  },
];
