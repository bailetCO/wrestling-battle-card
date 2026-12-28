// Les nouveautés de chaque version, montrées une fois aux joueurs après une mise à jour.
// Pour annoncer une mise à jour : changer VERSION (et "version" dans package.json), puis ajouter
// une entrée EN HAUT de la liste, avec 3 à 5 lignes en français simple, du point de vue du joueur.

export const VERSION = '0.157.1';

export type Nouveautes = { version: string; date: string; lignes: string[] };

export const NOUVEAUTES: Nouveautes[] = [
  {
    version: '0.157.1',
    date: '2026-12-28',
    lignes: [
      'Coulisses : la nouvelle prise à l’essai du bouton Impact porte son vrai nom, le Tour de hanche en tête.',
      'Le mouvement ne change pas : mêmes points, mêmes chances.',
    ],
  },
  {
    version: '0.157.0',
    date: '2026-12-28',
    lignes: [
      'Coulisses : une nouvelle prise à l’essai pour l’attaque simple, la Souplesse. Il passe derrière, soulève l’autre et le jette par-dessus lui ; l’autre retombe à plat ventre.',
      'Aussi à l’essai, pour le bouton Impact : le Tour de hanche en tête. Le bras autour du cou, un tour complet, un genou au tapis, et l’autre passe par-dessus. Il prend la place du Bras à la volée.',
      'Bientôt : débloquer ces prises en montant de niveau. L’apparence seulement : mêmes points, mêmes chances.',
    ],
  },
  {
    version: '0.156.0',
    date: '2026-12-26',
    lignes: [
      'Coulisses : une première prise à l’essai pour l’attaque simple, la Double jambe arrière. Il entre dans les jambes, remonte, passe dans le dos et amène l’autre au tapis.',
      'À deux en ligne, si l’autre l’a choisie, tu la vois, avec son nom.',
      'Bientôt : débloquer ces prises en montant de niveau. L’apparence seulement : mêmes points, mêmes chances.',
    ],
  },
  {
    version: '0.155.0',
    date: '2026-12-26',
    lignes: [
      'Coulisses : une deuxième prise à l’essai pour la Grande Prise, le Bras-tête arraché. Il enferme le bras et la tête, part en arrière, jette l’autre par-dessus lui et bascule pour finir dessus.',
      'À deux en ligne, si l’autre l’a choisie, tu la vois, avec son nom.',
      'Bientôt : débloquer ces prises en montant de niveau. L’apparence seulement : mêmes points, mêmes chances.',
    ],
  },
  {
    version: '0.154.0',
    date: '2026-12-26',
    lignes: [
      'Coulisses : une quatrième prise à l’essai pour le bouton Impact, le Bras à la volée. Il pivote, charge l’autre sur son dos et le jette par-dessus l’épaule.',
      'À deux en ligne, si l’autre l’a choisie, tu la vois, avec son nom.',
      'Bientôt : débloquer ces prises en montant de niveau. L’apparence seulement : mêmes points, mêmes chances.',
    ],
  },
  {
    version: '0.153.0',
    date: '2026-12-25',
    lignes: [
      'Réunis les 10 cartes d’une nation : tu gagnes sa tenue, à ses couleurs. Il y en a 12, pour le lutteur et pour la lutteuse.',
      'Tu la portes au Tapis Libre, entre amis et dans le monde. L’apparence seulement : même force, mêmes chances.',
      'Mon lutteur, onglet Tenues, filtre « Nations » : regarde où tu en es (7 / 10 cartes). La fiche de chaque carte te le dit aussi.',
    ],
  },
  {
    version: '0.152.0',
    date: '2026-12-25',
    lignes: [
      'Coulisses : une troisième prise à l’essai pour le bouton Impact, la Double jambe soulevée. Il attrape les deux jambes, soulève et pose sur le dos.',
      'Dans Mon lutteur, l’aperçu 3D ne reste plus vide quand tu en ouvres un deuxième juste après le premier.',
      'Bientôt : débloquer ces prises en montant de niveau. L’apparence seulement : mêmes points, mêmes chances.',
    ],
  },
  {
    version: '0.151.0',
    date: '2026-12-25',
    lignes: [
      'Tapis Libre, « Lutter en solo » : chacune de tes 3 premières victoires du jour te donne un booster, dans les trois styles et à tous les niveaux.',
      'Le bouton « Ouvrir mon booster » est sur l’écran de victoire. Tu préfères une revanche ? Il t’attend.',
      'Un booster gagné contre un ami et pas encore ouvert n’est plus perdu quand tu fermes le jeu.',
    ],
  },
  {
    version: '0.150.0',
    date: '2026-12-25',
    lignes: [
      'Coulisses : l’onglet « Prises » de Mon lutteur est en essai. On y choisira le mouvement de ses boutons au Tapis Libre.',
      'À deux en ligne, si l’autre a choisi un nouveau mouvement, tu vois le vrai, avec son nom.',
      'Bientôt : débloquer ces prises en montant de niveau. L’apparence seulement : mêmes points, mêmes chances.',
    ],
  },
  {
    version: '0.148.0',
    date: '2026-12-25',
    lignes: [
      'Tapis Libre, style Olympique : Contrôle jambe est une vraie entrée dans les jambes. Tu te relèves en gardant sa jambe entre les tiennes.',
      'De là, Single leg finit l’action : 2 points, à coup sûr s’il ne s’est pas dégagé.',
      'Ou touche Impact 2 jambes : tu attrapes sa deuxième jambe, tu le soulèves et tu le mets sur le dos. 4 points, sauf s’il sprawle au signal.',
    ],
  },
  {
    version: '0.147.0',
    date: '2026-12-25',
    lignes: [
      'Tes cartes entrent sur le tapis : gagne la carte d’une personne réelle, porte son skin et lutte avec elle dans « Lutter en solo », dans les trois styles.',
      'À l’ouverture d’un booster, le jeu te dit quand un skin est à toi : touche « Le porter ».',
      'Dans Cartes, sur la fiche d’une personne réelle : « Lutter avec… » te mène droit au tapis.',
      'Un skin change ton apparence, jamais ta force.',
      'Réparé : un combat pouvait se fermer tout seul juste après son ouverture.',
    ],
  },
  {
    version: '0.146.0',
    date: '2026-12-25',
    lignes: [
      'Tapis Libre, style Olympique : Contrôle nuque et Contrôle jambe accrochent vraiment l’adversaire, jusqu’à ta prise ou jusqu’à ce qu’il se dégage (5 secondes au plus).',
      'S’il ne s’est pas dégagé, ton Hanché (nuque) ou ta Single leg (jambe) passe à coup sûr.',
      'Jambe tenue : c’est toi qui diriges, tu peux l’emmener hors du tapis. Accrochés à la nuque : le plus endurant pousse plus fort.',
      'Tu es tenu ? Touche Sprawl ou Contrôle nuque pour te dégager. À la nuque, avec plus d’endurance que lui, tu peux contrer avec ton Hanché.',
    ],
  },
  {
    version: '0.145.1',
    date: '2026-12-25',
    lignes: [
      'Coulisses : dans l’essai des nouvelles prises 3D (option éteinte), le nom affiché est toujours celui du mouvement que l’on voit.',
      'Rien ne change dans tes combats : mêmes prises, mêmes points.',
    ],
  },
  {
    version: '0.145.0',
    date: '2026-12-25',
    lignes: [
      'Mon lutteur › Célébrations : la danse du laamb a sa vraie illustration.',
      'Coulisses : deux nouvelles prises 3D, le renversement arrière et le suplex, sont en essai, cachées derrière une option éteinte ; rien ne change pour toi.',
      'Bientôt : choisir dans Mon lutteur l’animation de tes prises. L’apparence seulement : mêmes points, mêmes chances.',
    ],
  },
  {
    version: '0.144.0',
    date: '2026-12-25',
    lignes: [
      'Olympique : les vraies règles. Deux périodes de 3 minutes, un seul score, victoire à 10 points d’écart ou par tombé.',
      'Olympique : le combat continue maintenant au sol (tu peux toujours l’éteindre avant le combat), et le Switch vaut 1 point.',
      'Au bord du tapis : une prise réussie, lancée dans le cercle, compte même si elle finit dehors.',
      'Folkstyle : si vous sortez du tapis au sol, vous reprenez au sol, au centre, dans la même position.',
      'Lutte libre : plaquer l’adversaire juste après une projection ne donne plus 2 points, mais peut toujours donner le tombé.',
    ],
  },
  {
    version: '0.143.0',
    date: '2026-12-25',
    lignes: [
      'Tapis Libre : passer derrière après une attaque aux jambes arrêtée rapporte enfin des points : 2 en Lutte libre, 3 en Folkstyle, 2 en Olympique avec le sol (Sprawl parfait).',
      'Au sol : la Ceinture en pont roule l’adversaire (2 points). En Folkstyle et en Olympique avec le sol, la Bascule le met sur le dos pour chercher le tombé.',
      'Le style Réflexe s’appelle maintenant Olympique.',
      'Combat entre amis : plus juste et plus fluide pour celui qui rejoint la partie.',
      'New York : une mini-carte lisible et un vrai plan des quartiers, des arènes et des métros. Mon lutteur garde sa posture quand tu changes d’onglet.',
    ],
  },
  {
    version: '0.142.0',
    date: '2026-12-25',
    lignes: [
      'Tapis Libre : la Provocation arrive en Lutte libre et en Folkstyle. Touche le bouton sous ta licence pour danser devant ton adversaire.',
      'Danse jusqu’au bout : ta Grande Prise monte. Attention, tu ne défends pas pendant ce temps (une attaque ou une défense arrête la danse).',
      'Nouvelle célébration offerte : la danse du laamb, celle des lutteurs du Sénégal. Choisis-la dans Mon lutteur › Célébrations.',
    ],
  },
  {
    version: '0.141.0',
    date: '2026-12-25',
    lignes: [
      'Nouveau menu, plus simple : trois grands panneaux (Tapis Libre, Histoire, Luttes du monde) et une barre en bas (Entraînement, Compétition, Cartes, Boutique).',
      'Aucun mode ne disparaît : cadeau du jour, récompenses, club, amis et compte sont dans ton Profil, en haut à droite (un point orange dit que quelque chose t’attend).',
      'Tu préfères l’ancien ? Profil › Menu classique. Pour revenir au nouveau : Réglages › Jeu › Menu simplifié.',
    ],
  },
  {
    version: '0.140.0',
    date: '2026-12-25',
    lignes: [
      'Tapis Libre : après une projection, les lutteurs passent au combat au sol sans temps mort et sans se traverser.',
      'Un Soulevé bloqué se voit enfin : ton lutteur serre, tire deux fois, puis lâche et recule en garde.',
      'Style Réflexe : si tu coupes ta célébration pour attaquer, les bras redescendent en douceur.',
    ],
  },
  {
    version: '0.139.1',
    date: '2026-12-24',
    lignes: [
      '« Confidentialité » est réécrite (onglet « Plus » de ton Profil) : ce que le jeu garde, qui peut le voir, quelles entreprises le reçoivent et comment tout effacer.',
      'Ta photo sur ta carte : pour le moment, l\'envoi est réservé aux joueurs de 18 ans et plus. Les illustrations déjà acceptées restent en place.',
      'L\'écran « Ma photo » dit maintenant que ta photo est transformée avec ChatGPT.',
    ],
  },
  {
    version: '0.139.0',
    date: '2026-12-24',
    lignes: [
      'Tapis Libre : de près, les lutteurs s\'accrochent pour de vrai. Une main sur la nuque, l\'autre sur le bras, front contre front.',
      'Les attaques partent d\'un seul mouvement : ton adversaire entre dans la prise en même temps que toi.',
      'Style Réflexe : le Contrôle nuque et le Contrôle jambe ont enfin leur vrai geste.',
      'Bord du tapis : si tu as déjà soulevé ton adversaire, la prise va au bout et tes points comptent. S\'il esquive et sort, 1 point pour toi (en Folkstyle, un avertissement d\'abord).',
      'Les gestes rapides laissent une traînée.',
    ],
  },
  {
    version: '0.138.1',
    date: '2026-12-24',
    lignes: [
      'Tapis Libre, au sol : les corps ont du poids. Quand celui du dessous pousse pour sortir, l\'autre est soulevé, se rééquilibre et rappuie.',
      'Un essai raté se voit maintenant sur les lutteurs, dans les trois styles de combat.',
      'Garde ton souffle : épuisé, tu pousses moins haut. Les règles et les points ne changent pas.',
    ],
  },
  {
    version: '0.138.0',
    date: '2026-12-24',
    lignes: [
      'Tapis Libre, au sol : les lutteurs se placent selon la situation. Sur le dos, on te plaque ; à plat ventre, on te tient sur le côté ; et on se relève étape par étape.',
      'Le tombé se voit enfin : l\'adversaire est tenu sur le dos le temps que l\'arbitre compte, puis c\'est gagné.',
      'Le retournement devient une vraie roulade : l\'attaquant ceinture l\'autre et ils traversent le tapis ensemble.',
      'Sortie du cercle : la prise s\'arrête, 1 point pour celui qui est encore dedans. Au sol, sortir ne coûte rien : on reprend debout, au centre.',
      'Au Tapis Libre, Cocoach, Pedro et le Rival ont chacun leur garde, la simple jambe est plus vivante, et la musique monte quand le score est serré.',
    ],
  },
  {
    version: '0.137.25',
    date: '2026-12-23',
    lignes: [
      'Duel éclair en ligne : quand tu rejoins la salle d\'un ami, le jeu attend ta défense un peu plus longtemps (une demi-seconde).',
      'Une défense touchée à temps sur ton écran compte plus souvent, même si ton message met du temps à arriver.',
      'Contre l\'ordinateur, rien ne change.',
    ],
  },
  {
    version: '0.137.24',
    date: '2026-12-23',
    lignes: [
      'Duel éclair en ligne : le relais internet ne perd plus une partie de vos messages. L\'écran des deux joueurs est plus régulier.',
      'Contre l\'ordinateur, rien ne change.',
    ],
  },
  {
    version: '0.137.23',
    date: '2026-12-23',
    lignes: [
      'Coulisses : dans l\'animation des lutteurs en essai (option éteinte), celui qui se fait feinter se jette en défense pour rien, et maintenant ça se voit.',
      'Rien ne change dans tes combats.',
    ],
  },
  {
    version: '0.137.22',
    date: '2026-12-23',
    lignes: [
      'Tapis Libre à deux, entre amis et en classé : quand tu rejoins l\'autre joueur, ton lutteur s\'arrête beaucoup moins souvent tout seul.',
      'Avant, le relais internet perdait une partie de tes commandes. Elles arrivent maintenant.',
      'Contre l\'ordinateur, rien ne change.',
    ],
  },
  {
    version: '0.137.21',
    date: '2026-12-23',
    lignes: [
      'Coulisses : dans l\'animation des lutteurs en essai (option éteinte), celui qui subit une feinte ne sursaute plus.',
      'Rien ne change dans tes combats.',
    ],
  },
  {
    version: '0.137.20',
    date: '2026-12-23',
    lignes: [
      'À New York, quand tu bats un champion d\'arène pour la première fois, sa carte Épique s\'affiche maintenant en grand à ton retour dans la ville.',
      'Si tu l\'avais déjà, le jeu te dit combien d\'exemplaires tu possèdes.',
      'Avant une revanche, le champion rappelle qu\'elle rapporte des pièces : sa carte se gagne à la première victoire.',
    ],
  },
  {
    version: '0.137.19',
    date: '2026-12-23',
    lignes: [
      'À New York, les champions des arènes de quartier et les duels des missions (Enzo, Cocoach, le champion universitaire) se jouent maintenant sur le Tapis Libre.',
      'Là-bas, on lutte en Folkstyle, la lutte universitaire américaine : une amenée vaut 3 points, puis tout se joue au sol.',
      'Règles et niveau sont imposés par l\'adversaire ; ce que tu gagnes reste le même qu\'avant.',
      'Les étages de la Tour des Champions et le combat devant la Route des Nations restent en combat de cartes.',
    ],
  },
  {
    version: '0.137.18',
    date: '2026-12-23',
    lignes: [
      'Coulisses : au Tapis Libre, la simple jambe réussie peut se terminer de trois façons ; c\'est en essai, caché derrière la même option éteinte.',
      'Rien ne change dans tes combats.',
    ],
  },
  {
    version: '0.137.17',
    date: '2026-12-23',
    lignes: [
      'Sur les ponts de Saint-Barth, Tengiz et Pedro luttent maintenant sur le Tapis Libre avec leur vrai personnage en 3D.',
      'Leur force et ce que tu gagnes ne changent pas.',
    ],
  },
  {
    version: '0.137.16',
    date: '2026-12-23',
    lignes: [
      'Coulisses : au Tapis Libre, une nouvelle façon d\'animer les lutteurs en garde (appuis, poids, orientation) est en essai, cachée derrière une option éteinte.',
      'Rien ne change dans tes combats.',
    ],
  },
  {
    version: '0.137.15',
    date: '2026-12-23',
    lignes: [
      'À Saint-Barth, les grands combats du monde se jouent maintenant sur le Tapis Libre : les gardiens des ponts, le Rival, Toto et l\'Île des Lutteurs.',
      'Règles et niveau sont imposés par l\'adversaire, en lutte libre ; ce que tu gagnes reste le même qu\'avant.',
      'Toto et les lutteurs de l\'Île ne donnent toujours qu\'un combat : pas de revanche, même perdu.',
      'Devant la Route des Nations, tu luttes toujours en combat de cartes.',
    ],
  },
  {
    version: '0.137.14',
    date: '2026-12-23',
    lignes: [
      'Coulisses : un nouvel accueil du menu est en essai, caché derrière une option éteinte ; rien ne change pour toi.',
      'Coulisses : il prépare un menu plus simple, avec trois grands choix et une barre en bas, que nous testerons d\'abord avec quelques joueurs.',
    ],
  },
  {
    version: '0.137.13',
    date: '2026-12-23',
    lignes: [
      'Coulisses : battre Cocoach champion au bunker, sur le Tapis Libre, compte de nouveau pour le classement « Ordinateur fort ».',
      'Rien d\'autre ne change dans le jeu.',
    ],
  },
  {
    version: '0.137.12',
    date: '2026-12-23',
    lignes: [
      'Le premier toucher dans les menus ne fige plus l\'écran : le son se prépare maintenant pendant la barre de chargement.',
      'Le chargement n\'est pas plus long, et rien ne change si le son est coupé.',
    ],
  },
  {
    version: '0.137.11',
    date: '2026-12-23',
    lignes: [
      'Coulisses : les méthodes de travail du studio sont mises à jour (publication, photos, contrôles avant lancement).',
      'Rien ne change dans le jeu.',
    ],
  },
  {
    version: '0.137.10',
    date: '2026-12-23',
    lignes: [
      'Coulisses : les documents du studio sont remis à jour (séance iPhone, registre des missions).',
      'Rien ne change dans le jeu.',
    ],
  },
  {
    version: '0.137.9',
    date: '2026-12-22',
    lignes: [
      'Tapis Libre : le combat ne se fige plus au coup d\'envoi quand c\'est le tout premier son de ta partie.',
      'Le son se prépare maintenant pendant « Le tapis se déroule… », sans rallonger le chargement.',
      'Tapis Libre : au sol, l\'ordinateur réagit comme un humain ; il ne touche plus à l\'instant où le curseur entre dans sa zone.',
      'Les Règles du tapis expliquent le tombé : dessus, retourne un adversaire épuisé. Garde ton souffle !',
    ],
  },
  {
    version: '0.137.8',
    date: '2026-12-22',
    lignes: [
      'Saint-Barth : l\'épreuve de Cocoach et le combat de champion, au bunker, se jouent maintenant sur le Tapis Libre, en lutte libre.',
      'Ton lutteur y compte un peu : chaque niveau de Mon lutteur lui donne +0,5 % en attaque et en défense (jusqu\'à +10 %). C\'est surtout ton adresse qui gagne.',
      'Perdu ? Demande ta revanche tout de suite. Gagné ? La mission avance, comme avant.',
    ],
  },
  {
    version: '0.137.7',
    date: '2026-12-22',
    lignes: [
      'Mon lutteur : la tenue que tu choisis (Sport ou Beach) habille ton lutteur partout dans le monde ; la tenue d\'aventure suit le monde où tu es.',
      'Saint-Barth : pour finir l\'aventure, il faut battre Cocoach champion ET les cinq lutteurs de l\'Île des Lutteurs dans la même semaine.',
      'Déjà battu les cinq lutteurs de l\'île une semaine ? Cette dernière épreuve est comptée toute seule.',
    ],
  },
  {
    version: '0.137.6',
    date: '2026-12-22',
    lignes: [
      'Entre amis : le bouton « Inviter » envoie un lien ; ton ami le touche et arrive directement dans ta salle (tapis ou cartes).',
      'Tapis Libre : plus d\'écran bloqué au chargement. Si la 3D ne démarre pas, « Réessayer » ou « Retour » ; et « Retour » au bout de 10 s.',
      'Combat classé : quitter le jeu plus de 10 minutes compte comme un abandon (−7) ; contre l\'ordinateur, plus de 5 minutes, −10.',
      'Tapis à deux : si ton ami quitte le jeu, l\'ordinateur lutte à sa place ; partir avant le coup d\'envoi ne compte pour personne.',
      'Un seul message à l\'ouverture du jeu ; Mon lutteur et ton compte s\'ouvrent même sans carte Personnage.',
    ],
  },
  {
    version: '0.137.5',
    date: '2026-12-22',
    lignes: [
      'Tapis Libre : le combat est bien plus fluide, les prises se chargent enfin correctement.',
      'Tapis entre amis : si ton ami cache l\'appli un instant, son lutteur ne part plus tout seul hors du tapis.',
      'Classé aux cartes : abandonner un combat coûte bien −7, comme annoncé.',
      'Entre amis : un code de salle faux affiche « Salle introuvable » au lieu d\'une salle vide.',
    ],
  },
  {
    version: '0.137.4',
    date: '2026-12-22',
    lignes: [
      'Tapis Libre : le joystick ne reste plus bloqué dans une direction.',
      'La pause répond même quand ton pouce est posé sur le joystick.',
      'Entre amis : reprendre une salle ne reste plus coincé sur « Connexion… ».',
    ],
  },
  {
    version: '0.137.3',
    date: '2026-12-22',
    lignes: [
      'Monde : le « + » vert à côté de tes pièces se touche plus facilement.',
      'Son dessin ne change pas, et il ouvre toujours la Boutique.',
    ],
  },
  {
    version: '0.137.2',
    date: '2026-12-19',
    lignes: [
      'Aides à jour : le classé et les salles entre amis se jouent aussi sur le tapis.',
      'Le classement rappelle les deux barèmes : +25 aux cartes, +30 sur le tapis.',
    ],
  },
  {
    version: '0.137.1',
    date: '2026-12-19',
    lignes: [
      'Luttes du monde : le documentaire du tour du monde WATW sur chaque fiche.',
      'Quand un épisode WATW sort, sa lutte affiche « Nouvel épisode ».',
    ],
  },
  {
    version: '0.137.0',
    date: '2026-12-19',
    lignes: [
      'Luttes du monde : débloque les luttes traditionnelles en montant au classé sur le tapis, ou en avançant dans le mode histoire.',
      'Une lutte débloquée le reste pour toujours, même si tu redescends de division.',
      'Chaque nouvelle lutte est annoncée et porte « Nouveau » jusqu’à ce que tu ouvres sa fiche.',
    ],
  },
  {
    version: '0.136.3',
    date: '2026-12-19',
    lignes: [
      'Classé sur le tapis : fermer le jeu en plein combat compte comme un abandon, comme aux cartes.',
      'Ouvrir une autre page pendant un classé contre l’ordinateur compte aussi comme un abandon.',
    ],
  },
  {
    version: '0.136.2',
    date: '2026-12-19',
    lignes: [
      'Nouveau : le combat classé sur le tapis, la lutte olympique avec ton lutteur (victoire +30 au classement).',
      'Personne en ligne ? Tu luttes contre l’ordinateur, plus fort dans les hautes divisions.',
      'Le classé aux cartes reste là, juste en dessous : les deux remplissent le même classement.',
    ],
  },
  {
    version: '0.136.1',
    date: '2026-12-19',
    lignes: [
      'Tapis Libre entre amis : une victoire rapporte maintenant médailles et boosters, et chaque combat fait avancer tes quêtes.',
      'Combat entre amis : « Sur le tapis, avec ton lutteur » à côté des salles de cartes.',
      '« Défier » un ami : choisis sur le tapis ou aux cartes.',
    ],
  },
  {
    version: '0.136.0',
    date: '2026-12-19',
    lignes: [
      'Tapis Libre entre amis : crée une salle, donne le code de 5 lettres à ton ami, et luttez chacun sur votre téléphone.',
      'Choisis le style : lutte libre, Folkstyle ou Réflexe. Chacun vient avec son lutteur, sa tenue et sa célébration.',
      'À la fin, demandez la revanche. Combat d’essai : rien n’est gagné, rien n’est compté.',
    ],
  },
  {
    version: '0.135.20',
    date: '2026-12-19',
    lignes: [
      'Compte : tes connexions liées (Google, e-mail) d’un coup d’œil.',
      'Suppression du compte plus sûre : ce que tu perdrais, le mot SUPPRIMER à écrire, ou simplement te déconnecter.',
    ],
  },
  {
    version: '0.135.19',
    date: '2026-12-19',
    lignes: [
      'Un vrai écran Réglages en onglets : Son, Affichage, Jeu, Compte et Prises.',
      'Onglet Prises : chaque action expliquée (coût, ce qu’elle bat, ce qui la bat), avec un bouton « Essayer ».',
      'Classement en ligne : ta division et tes victoires–défaites de la saison à côté de chaque nom.',
    ],
  },
  {
    version: '0.135.18',
    date: '2026-12-19',
    lignes: [
      'Avant chaque combat de cartes : ta carte face à celle de l’adversaire, et l’enjeu du combat en une phrase.',
      'Fin de combat sur un seul écran : le résultat, tes gains et tes prochaines récompenses, puis Menu, Continuer ou Rejouer.',
      'Le combat tour par tour s’ouvre dans une fenêtre.',
    ],
  },
  {
    version: '0.135.17',
    date: '2026-12-19',
    lignes: [
      'Mon Club a son tag : 3 à 5 lettres devant ton pseudo, à choisir dans Mon lutteur › Profil (un changement par semaine).',
      'Choisis les 2 couleurs de ton club : elles habillent ton tag, ta licence au Tapis Libre et l’écran Mon Club.',
      'Ta carte Personnage, ses quêtes et sa progression sont maintenant dans Mon lutteur, onglet Profil.',
    ],
  },
  {
    version: '0.135.16',
    date: '2026-12-19',
    lignes: [
      'Mon lutteur : l’onglet Piste montre tout ce que ton lutteur peut gagner, et ce qu’il a déjà.',
      'Nouvelle boutique de la semaine : une tenue pas encore gagnée, à acheter en pièces jusqu’au dimanche.',
      'La fin du Pass Lutteur s’affiche en haut de Mon lutteur et sur la tuile Boutique du menu.',
    ],
  },
  {
    version: '0.135.15',
    date: '2026-12-19',
    lignes: [
      'Tapis Libre : à ta victoire, ton lutteur joue la célébration choisie dans Mon lutteur.',
      'Le bouton Provocation joue aussi cette célébration.',
    ],
  },
  {
    version: '0.135.14',
    date: '2026-12-19',
    lignes: [
      'Mon lutteur : choisis ta célébration (les poings serrés, le bras levé, l’appel au public, ou à tour de rôle).',
      '« Essayer » : ton lutteur la joue en 3D, en boucle, avant de la choisir.',
    ],
  },
  {
    version: '0.135.13',
    date: '2026-12-19',
    lignes: [
      'Fusion, Mon Club, Saison et Social : chaque écran tient sur une page, l’essentiel à gauche, le contenu à droite.',
      'Mon profil se range en rubriques (Mes chiffres, Mes réactions, Compte, Réglages, Plus).',
      'Règles : tout sur un écran ; « Toutes les règles en détail » s’ouvre dans une fenêtre.',
    ],
  },
  {
    version: '0.135.12',
    date: '2026-12-19',
    lignes: [
      'Collection : les séries rangées à gauche, les cartes à droite ; seule la liste des cartes défile.',
      '« Mon équipe » s’ouvre au-dessus des cartes, sans quitter la série choisie.',
    ],
  },
  {
    version: '0.135.11',
    date: '2026-12-19',
    lignes: [
      'Tournois : le tournoi individuel et le tournoi par équipe côte à côte, sur un seul écran, sans défiler.',
      'Chaque tournoi garde ses gains, ses boutons « Contre l’ordinateur » et « En ligne », et son tutoriel en bas de sa carte.',
    ],
  },
  {
    version: '0.135.10',
    date: '2026-12-19',
    lignes: [
      'Entraînement : règle la durée de tes combats 3D (du sprint d’1 minute au combat officiel) et choisis ton adversaire sur le tapis parmi les coachs du Nexus.',
      'Nouvelles aides : « Conseils du coach » au combat de cartes (l’action conseillée s’entoure d’or) et « Signal ralenti » en Réflexe.',
    ],
  },
  {
    version: '0.135.9',
    date: '2026-12-19',
    lignes: [
      'Entraînement : choisis ton style à gauche (cartes, lutte libre, Folkstyle, Réflexe, lutte de plage), règle le combat au centre, lis l’essentiel des règles à droite.',
      'Combat de cartes : tu peux maintenant choisir ton adversaire.',
      'Les combats 3D lancés de l’Entraînement partent tout de suite avec tes réglages, et le jeu s’en souvient.',
    ],
  },
  {
    version: '0.135.8',
    date: '2026-12-19',
    lignes: [
      'Entraînement : les réglages sur l’illustration de la salle, ton coach et « Combattre » à droite, sous le pouce.',
      'Quêtes du jour : les trois quêtes côte à côte et les boosters du jour juste dessous, sans défiler.',
      'Pass Lutteur : la bannière à gauche, les paliers rangés de gauche à droite (gratuit en haut, pass en bas).',
    ],
  },
  {
    version: '0.135.7',
    date: '2026-12-19',
    lignes: [
      'Carrière : tout sur un écran, l’adversaire à gauche, son portrait au centre, ton coach et « Combattre » à droite.',
      'Classement : les onglets à gauche, ta division au centre, la semaine et tes scores à droite, sans défiler.',
    ],
  },
  {
    version: '0.135.6',
    date: '2026-12-19',
    lignes: [
      'Mode histoire : tes quêtes en chemin, six par page, de la première à la dernière en suivant la flèche.',
      'Touche une quête du chemin pour la voir en détail à droite, avec Darius.',
    ],
  },
  {
    version: '0.135.5',
    date: '2026-12-18',
    lignes: [
      'Fusion : les filtres de rareté et de série trient à nouveau tes cartes.',
      'Ma collection n’affiche plus que tes cartes ; ton équipe est derrière le lien « Mon équipe ».',
    ],
  },
  {
    version: '0.135.4',
    date: '2026-12-18',
    lignes: [
      'Nexus : le stand du Tapis Libre propose maintenant le style Réflexe, à côté de la lutte libre et du Folkstyle.',
      'Darius te présente les trois styles du Tapis Libre.',
      'Un stand qui a plus de trois modes les range sur une ligne à faire défiler, deux à la fois.',
    ],
  },
  {
    version: '0.135.3',
    date: '2026-12-18',
    lignes: [
      'Mon lutteur : ton lutteur en 3D, qui tourne sur lui-même ; fais-le tourner du doigt.',
      'Regarde-le en entier ou de près, en garde ou détendu.',
      'Le bouton « Aléatoire » te met une tenue au hasard, parmi tes favoris.',
    ],
  },
  {
    version: '0.135.2',
    date: '2026-12-18',
    lignes: [
      'Mon lutteur, onglet Tenues : touche l’étoile d’une tenue ou d’un skin pour le mettre en favori, il passe en tête.',
      'Filtre « Possédé » pour ne voir que ce que tu as gagné, et la coche sur ce que tu portes.',
      'Au Vestiaire du mode histoire, le casier ouvre maintenant Mon lutteur.',
    ],
  },
  {
    version: '0.135.1',
    date: '2026-12-18',
    lignes: [
      'Ton profil, les règles, le tutoriel et le support passent au nouveau style.',
      'Tout le jeu est maintenant au style Prime Time, à l’horizontale.',
    ],
  },
  {
    version: '0.135.0',
    date: '2026-12-18',
    lignes: [
      'Tapis Libre : un troisième style de combat, le Réflexe. Huit boutons, et tu défends toi-même au signal « Maintenant ».',
      'Fais baisser la barre de ton adversaire, puis attaque : Impact 2 jambes, Single leg, Hanché. 10 points pour une période, 2 périodes sur 3.',
      'Treize niveaux d’ordinateur, de 0 à 12, et le glossaire « Prises » pour essayer chaque bouton contre un partenaire.',
      'En option : le sol aux boutons (Échapper, Switch, Bascule…) et le tombé à tenir au joystick.',
      'Tous les combats du Tapis Libre sont plus fluides : l’attaquant fonce vraiment, la caméra reste stable.',
    ],
  },
  {
    version: '0.134.8',
    date: '2026-12-18',
    lignes: [
      'Le combat de cartes se joue à l’horizontale : le score en haut, les cartes à gauche, tes actions à droite.',
      'Entraînement, Carrière et la fin du combat passent aussi au nouveau style.',
      'Menu : la tuile Aventure ne se chevauche plus ; Mon lutteur : ta carte s’affiche en entier.',
    ],
  },
  {
    version: '0.134.7',
    date: '2026-12-18',
    lignes: [
      'Tournois, classements et challenges passent au nouveau style.',
      'Le podium, le tableau du tournoi et les bulles d’aide « ? » sont redessinés.',
    ],
  },
  {
    version: '0.134.6',
    date: '2026-12-18',
    lignes: [
      'Combat entre amis s’ouvre aussi à l’horizontale, au nouveau style.',
      'Mon Club, le pôle et le Social passent au nouveau style.',
    ],
  },
  {
    version: '0.134.5',
    date: '2026-12-18',
    lignes: [
      'Quêtes du jour : tes trois quêtes côte à côte, plus faciles à lire à l’horizontale.',
      'Le Pass Lutteur et la saison passent au nouveau style ; la bannière du pass ne cache plus les récompenses.',
    ],
  },
  {
    version: '0.134.4',
    date: '2026-12-18',
    lignes: [
      'Tous les écrans passent au nouveau style, à l’horizontale : collection, quêtes, pass, club, classements, profil, règles…',
      'Ta collection se feuillette par pages de 12 cartes, sur deux rangées : fais glisser pour voir la suite.',
      'Collection, Fusion et la page de ton lutteur sont mieux rangées à l’horizontale : ton équipe tient sur une ligne, ta collection est ouverte tout de suite.',
    ],
  },
  {
    version: '0.134.3',
    date: '2026-12-18',
    lignes: [
      'Nouvel écran Tapis Libre (touche la grande tuile du menu) : contre l’ordinateur, l’entraînement avec Cocoach et le Défi du jour, réunis au même endroit.',
      'Les Luttes du monde prennent leurs couleurs : les 10 luttes traditionnelles (laamb, sambo, sumo, gouren…) ont leur illustration.',
    ],
  },
  {
    version: '0.134.2',
    date: '2026-12-18',
    lignes: [
      'Nouvel écran Mon lutteur : touche ton nom en haut du menu.',
      'Ton lutteur en pied dans le vestiaire, avec ses tenues et les skins que tu as gagnés : un appui pour les mettre.',
      'Découvre tes célébrations de victoire et ton profil. Bientôt : le teint, les couleurs et le choix de ta célébration.',
      'Toutes les fenêtres (JARVIS, Nouveautés, ton compte, le cadeau du jour…) passent au nouveau style.',
      'Nouveau menu : le Tapis Libre en grand pour lutter tout de suite, et les Luttes du monde à découvrir (sumo, laamb, gouren…).',
    ],
  },
  {
    version: '0.134.1',
    date: '2026-12-18',
    lignes: [
      'Ouverture des boosters dans le nouveau style, à l’horizontale : le même sachet à déchirer, les mêmes cartes à retourner.',
      'Récompenses : « Tout ouvrir » ouvre toutes tes récompenses à la suite, sans revenir à la liste entre deux.',
      'À la fin, un résumé en 3 colonnes : tes cartes, tes objets, tes pièces et médailles.',
    ],
  },
  {
    version: '0.134.0',
    date: '2026-12-17',
    lignes: [
      'Nouveau menu principal, à l’horizontale : l’aventure et ta mission en cours, le jeu en ligne, ta collection, la boutique, les événements et l’entraînement.',
      'Le bouton Menu ouvre partout la même pause : Reprendre, Réglages ou Menu principal. Les menus ne s’empilent plus sur l’aventure.',
      'Nouvel écran Aventure (« Tous les modes » sur la grande tuile) : l’histoire, le Tapis Libre, la lutte de plage et le Défi du jour, puis tous les modes de cartes (Carrière, quêtes, pass, tournois…).',
      'Le cadeau du jour et les récompenses à ouvrir s’annoncent dans le bandeau en bas du menu.',
      'Nouvel écran En ligne : combat classé, duel éclair, Nexus et combat entre amis, avec le nombre de joueurs et d’amis connectés.',
    ],
  },
  {
    version: '0.133.2',
    date: '2026-12-17',
    lignes: [
      'Tapis Libre : le combat a maintenant du son. L’arbitre siffle, les prises claquent et le public réagit aux belles prises.',
      'La musique du combat joue pendant le Tapis Libre. Tu peux la couper dans les réglages (« Musique »).',
    ],
  },
  {
    version: '0.133.1',
    date: '2026-12-17',
    lignes: [
      'Fusion : trie enfin tes cartes ! Filtre par rareté, par série (Base, Classique, Noël, Beach, New York) et cherche un lutteur par son nom.',
      'Avec un filtre, « Tout fusionner » ne fusionne que les cartes affichées.',
      'La Forge montre aussi tes cartes New York.',
    ],
  },
  {
    version: '0.133.0',
    date: '2026-12-17',
    lignes: [
      'Dans le Nexus, Darius t’accueille et te fait visiter : il te montre les stands, l’arène, le Tapis Libre et le village.',
      'Cinq coachs en ligne se promènent sur la place : chacun te défie dans son mode, et ta première victoire du jour contre chacun rapporte 10 pièces.',
      'Sur les tapis de la place, des mannequins d’entraînement enchaînent les prises sous tes yeux.',
    ],
  },
  {
    version: '0.132.0',
    date: '2026-12-17',
    lignes: [
      'Nouveau dans le Nexus : le Tapis Libre ! Déplace ton lutteur au joystick, téléphone à l’horizontale, en lutte libre ou en Folkstyle, contre l’ordinateur.',
      'Le Dojo de Malik ouvre sur la terrasse : ton duel éclair contre Malik, avec les mêmes gains qu’au club.',
      'Au Cercle de Poussière, « Ordinateur » te fait lutter sur le sable contre Christophe, le vieux pêcheur ou Enzo.',
    ],
  },
  {
    version: '0.131.1',
    date: '2026-12-17',
    lignes: [
      'En coulisses : un nouveau combat en 3D se prépare, le Tapis Libre. Tu déplaceras ton lutteur au joystick, téléphone à l’horizontale.',
      'Au programme : la lutte libre et le Folkstyle, un entraînement avec Cocoach, et le travail au sol.',
      'Rien ne change encore dans le jeu : il arrivera par le Nexus.',
    ],
  },
  {
    version: '0.131.0',
    date: '2026-12-17',
    lignes: [
      'Malik t’attend au dojo pour un duel éclair en 3D : touche ses zones dorées au bon moment, défends-toi, enchaîne tes combinaisons.',
      'Au club, le duel se joue en lutte olympique (10 points d’écart ou 1 min 30) ; la lutte de plage reste au choix.',
      'Sur le sable, Christophe, le vieux pêcheur et Enzo te proposent une lutte de plage : 3 points pour gagner.',
      'Tes gains contre Malik ne changent pas : 25 pièces par victoire, 5 fois par jour.',
    ],
  },
  {
    version: '0.130.0',
    date: '2026-12-17',
    lignes: [
      'Nouveau : la porte Online du Hall t’emmène dans le Nexus WBC, un monde virtuel noir et or où chaque mode de combat a son stand.',
      'Billet, tampon « Online » dans ton passeport, puis téléportation : grimpe les terrasses, suis les lignes de lumière, trouve les lieux secrets.',
      'Le Cercle de Poussière s’y joue entre amis, en ligne : crée une salle et donne le code à ton ami.',
      'Boutique, Vestiaire et Réglages : « Actions rapides » pour aller droit au but, ou « Entrer » pour visiter. Et cherche la trappe du club clandestin…',
    ],
  },
  {
    version: '0.129.3',
    date: '2026-12-17',
    lignes: [
      'En coulisses : le duel éclair sur la plage, à deux et chacun sur son téléphone, se prépare pour le mode Online.',
      'Au programme : des prises en combinaison, et une petite vibration quand ton toucher est validé.',
    ],
  },
  {
    version: '0.129.2',
    date: '2026-12-15',
    lignes: [
      'Les stands et les images des marques partenaires portent maintenant la mention « Publicité ».',
      'Au premier stand que tu ouvres, une question, une seule fois : le jeu peut-il compter ta visite, sans ton nom ? Tu peux dire non.',
    ],
  },
  {
    version: '0.129.1',
    date: '2026-12-15',
    lignes: [
      'Monde : approche-toi d’un personnage, son prénom et son rôle s’affichent au-dessus de sa tête.',
      'JARVIS apparaît enfin en hologramme 3D, sur l’Île principale et à Times Square.',
      'Les habitants de New York ont un prénom, chacun en clin d’œil à une lutte traditionnelle du monde : sauras-tu les retrouver ?',
    ],
  },
  {
    version: '0.129.0',
    date: '2026-12-14',
    lignes: [
      'Monde : quand rien n’est devant toi, le gros bouton devient « Sauter » ; saute contre un rocher ou une caisse pour grimper dessus.',
      'Le parachute : deux quêtes (Yalouz sur l’Île Montagne, Darius sur le toit de New York) ; ouvre-le en sautant d’en haut pour planer.',
      'New York : devant les grands immeubles, le bouton « Toit » te monte par l’ascenseur ; « Ascenseur » te redescend.',
      'Véhicules : le stand du Port vend tes véhicules pour toutes les cartes. Gagne le skate (défi du skateur de Washington Square) et la pirogue (le pêcheur du Port), qui va sur la mer et les lacs.',
      'Dans le Hall, la porte « Online » : combat classé, entre amis, D1 par équipe et classement.',
    ],
  },
  {
    version: '0.128.3',
    date: '2026-12-14',
    lignes: [
      'Monde : touche l’étoile de ta mission principale pour ranger la bande en haut de l’écran ; retouche-la pour la revoir.',
      'Ton choix est gardé. Bande rangée, une nouvelle mission se montre quelques secondes, puis se range.',
    ],
  },
  {
    version: '0.128.2',
    date: '2026-12-14',
    lignes: [
      'Marché de Noël WBC, dès le mardi 15 décembre : JO & PROZIS tient le stand gourmand Prozis, avec Améline.',
      'Cocoach ouvre aussi son stand WBC Game : sa carte de Noël rejoint le groupe maillot WBC.',
    ],
  },
  {
    version: '0.128.1',
    date: '2026-12-14',
    lignes: [
      'Série Noël, maillot WBC : dès le mardi 15 décembre, Yalouz et son fils Yanis, nos sponsors, rejoignent Johnny et Marwan au marché de Noël WBC.',
      'Leurs cartes arrivent en Légendaire, puis en Champion du Monde : la foule s\'arrache les articles du stand Yalouz !',
      'Avec leur carte, tu peux aussi prendre l\'apparence de Yalouz ou de Yanis dans le monde (Skins).',
    ],
  },
  {
    version: '0.128.0',
    date: '2026-12-14',
    lignes: [
      'Nouvel écran du monde : la carte de l\'île en haut à gauche, ta mission avec son but écrit en clair, et tes pièces avec un « + » pour la Boutique.',
      'Un gros bouton orange en bas à droite : approche-toi de quelqu\'un et touche « Parler » (ou « Entrer », « Lutter », « Ouvrir »…).',
      'Nouveau bouton « Courir » : allumé, le moindre glissement du doigt te fait courir.',
      'Le Sac et les Quêtes passent en grosses tuiles sous ton pouce gauche ; les Menus sont en haut à droite, à côté de la Montre.',
      'Le clavier ne fait plus apparaître l\'écran « Remets ton téléphone droit ».',
    ],
  },
  {
    version: '0.127.0',
    date: '2026-12-14',
    lignes: [
      'Le monde ouvert se pare d\'or et d\'émail : eau vivante, lumière dorée le matin et le soir, nuit de lune et sol peint au pinceau.',
      'Darius et Cocoach deviennent de vrais personnages 3D, et les promeneurs ont enfin une silhouette humaine.',
      'Le jeu a maintenant ses vrais sons : un fond sonore pour chaque lieu, trois musiques (réglage « Musique ») et de nouveaux bruitages.',
      'Combats plus spectaculaires : tableau télé, gros plans animés, et une fête quand tu réussis une mission.',
      'En arrivant, ta montre t\'envoie voir Quentin, le champion de la place : ta première mission.',
    ],
  },
  {
    version: '0.126.0',
    date: '2026-12-13',
    lignes: [
      'La bêta 2.0 est lancée pour tous : le jeu s\'ouvre maintenant sur le monde ouvert.',
      'L\'aventure de Saint-Barth commence au Hall, avec Darius.',
      'Ta collection de cartes, tes pièces, tes objets, ton club et ton classement sont gardés.',
      'Les modes du jeu de cartes restent ouverts depuis le monde.',
    ],
  },
  {
    version: '0.125.0',
    date: '2026-12-10',
    lignes: [
      'Bêta 2.0 : un petit compteur, à côté de la carte de l\'accueil, montre combien de joueurs ont déjà testé le monde ouvert.',
      'Avant d\'entrer, une fenêtre te rassure : ta collection et ton niveau sont sauvegardés, et te seront réattribués en cadeau le 25 décembre.',
      'Dans la bêta, tu démarres avec une équipe prête de la série Classique : un Coach et cinq Lutteurs.',
    ],
  },
  {
    version: '0.124.3',
    date: '2026-12-10',
    lignes: [
      'Au centre de l\'accueil, la carte « Bêta 2.0 » t\'emmène dans le monde ouvert : touche-la pour l\'essayer.',
      'C\'est une partie d\'essai à part : ta vraie partie n\'est pas touchée.',
    ],
  },
  {
    version: '0.124.2',
    date: '2026-12-10',
    lignes: [
      'Nouveau : teste le monde ouvert, la bêta 2.0 du jeu, depuis la bannière « Nouveau · Bêta 2.0 » de l\'accueil.',
      'C\'est une partie d\'essai à part : ta vraie partie n\'est pas touchée.',
    ],
  },
  {
    version: '0.124.1',
    date: '2026-12-09',
    lignes: [
      'Correction : les vraies chances de trouver une carte de la Collection classique sont de 25 % dans un booster classique, 50 % dans un rare et 75 % dans un épique.',
      'La Collection classique compte 17 cartes, et elles sortent toutes en Épique.',
    ],
  },
  {
    version: '0.124.0',
    date: '2026-12-08',
    lignes: [
      'Boosters : plus de chances de trouver une carte de la Collection classique (25 % dans le classique, 50 % dans le rare, 75 % dans l\'épique).',
      'Une nouvelle série se prépare pour le mois de janvier… Rendez-vous le 1er janvier !',
    ],
  },
  {
    version: '0.123.2',
    date: '2026-12-07',
    lignes: [
      'Petites cartes : le badge de la collection (Noël, Classique, Créateur…) passe à droite, juste sous la bulle de puissance.',
      'Le visage du lutteur est ainsi mieux dégagé sur les cartes à illustration pleine.',
    ],
  },
  {
    version: '0.123.1',
    date: '2026-12-07',
    lignes: [
      'Mon équipe : la liste « Changer » montre maintenant toutes tes cartes, Noël et Classique comprises, et tous les filtres sont visibles.',
      'Cartes à illustration pleine : le récap des chiffres laisse mieux voir l\'image, les chiffres forts restent bien visibles.',
    ],
  },
  {
    version: '0.123.0',
    date: '2026-12-07',
    lignes: [
      'Petites cartes : un récap en bas de chaque carte, avec la force, la récupération et l\'endurance (les meilleurs chiffres brillent en or) et une bulle par action avec son coût.',
      'Mon équipe : touche ton coach ou un lutteur pour voir sa carte ou en changer. La liste se filtre par collection et par rareté.',
      'Carrière plus simple : ton coach et « Combattre » sont juste sous l\'adversaire. Glisse vers la gauche pour les boss à réaffronter.',
      'Accueil : la carte de ton lutteur n\'est plus assombrie sur iPhone, et « Tous les modes » se ferme avec une croix en haut.',
    ],
  },
  {
    version: '0.122.1',
    date: '2026-12-07',
    lignes: [
      'Petites retouches d\'affichage des cartes.',
      'Corrections et préparation des prochaines collections.',
    ],
  },
  {
    version: '0.122.0',
    date: '2026-12-07',
    lignes: [
      'Collection Classique : chaque carte a maintenant 3 illustrations, Épique, Légendaire et Champion du Monde. Elle sort en Épique et monte par la fusion ; tes cartes gardent leur niveau.',
      'Nouvelles cartes classiques : Sensei Tony, Micka, Eric, Pedro et Stephan, dans l\'arène WBC.',
      'Nouvelles cartes Créateur : Sensei Tony, Micka, Eric et Pedro, avec leur code.',
    ],
  },
  {
    version: '0.121.2',
    date: '2026-12-07',
    lignes: [
      'Créateurs : les illustrations des prochaines cartes passent au style peint du jeu.',
      'Petites retouches d\'images.',
    ],
  },
  {
    version: '0.121.1',
    date: '2026-12-06',
    lignes: [
      'Créateurs : de nouvelles cartes se préparent, coachs et champions de sports de combat. Garde l\'œil sur leurs codes !',
      'Correctifs et préparation des prochaines collections.',
    ],
  },
  {
    version: '0.121.0',
    date: '2026-12-06',
    lignes: [
      'Tutoriel illustré : tes cartes à chaque rareté, puis les deux lutteurs face à face avant le combat express.',
      'Mon Club : un blason peint et les paliers du club en route (tournoi par équipe, boosters, saison sportive, niveau maximum).',
      'Tournois : le tableau d\'un tournoi en cours se dessine en arbre, jusqu\'à la ceinture.',
      'Social : boutons « Défier » et « Transfert » sur la ligne de tes amis en ligne. Profil : réglages en interrupteurs.',
      'Combat : la carte d\'action se soulève sous ton doigt, et un flash blanc marque le tombé.',
    ],
  },
  {
    version: '0.120.2',
    date: '2026-12-06',
    lignes: [
      'La D1 et le pôle te disent quand il te manque des places dans Mon équipe, et quand une quête du pôle n\'est pas encore ouverte pour toi.',
      'Quête « Gagner avec un coach de… » : la nation est choisie parmi tes cartes. La quête du bonus d\'équipe demande maintenant le plus gros bonus (+7 %).',
      'Le Défi du jour montre l\'objet à gagner, et le Marché de Noël est annoncé par Darius.',
      'Règles et JARVIS : nouvelles réponses sur l\'endurance, les objets, le Défi du jour, les jetons, les équipes, les réactions et les badges.',
    ],
  },
  {
    version: '0.120.1',
    date: '2026-12-06',
    lignes: [
      'Quêtes uniques débloquées : « Donner une première étoile » n\'arrive plus avant que tu aies une carte au niveau maximum, et ne bloque plus les suivantes.',
      '« Obtenir une carte Champion du Monde » compte aussi une carte montée Champion par fusion, et son bouton mène à la Fusion.',
      'Darius, le mode histoire et le tutoriel parlent de Mon équipe, du vrai bonus d\'équipe et de la barre d\'endurance à 3 zones.',
    ],
  },
  {
    version: '0.120.0',
    date: '2026-12-06',
    lignes: [
      'De retour le lendemain ? Darius t\'accueille et te rappelle ton cadeau du jour et tes récompenses à ouvrir.',
      'Une seule fenêtre à la fois à l\'ouverture du jeu : les rappels attendent leur tour.',
      'Bloqué en Carrière ? Après 2 défaites, Darius te conseille d\'ouvrir tes récompenses pour renforcer ton équipe. Le bouton des récompenses brille quand elles s\'accumulent.',
      'Compte Google : tu peux maintenant y ajouter un mot de passe (Mon compte). C\'est le même compte, avec la même progression.',
    ],
  },
  {
    version: '0.119.0',
    date: '2026-12-06',
    lignes: [
      'Tu ne sais pas quoi faire ? Reste quelques secondes sans toucher l\'écran : le rond de Darius clignote.',
      'Touche-le : Darius te dit en une phrase ce qui t\'attend (cadeau, récompenses, tournoi, mode histoire, quête du jour).',
      'Actif tes 10 premiers jours, puis à rallumer dans Profil → Réglages → Conseils de Darius.',
    ],
  },
  {
    version: '0.118.1',
    date: '2026-12-06',
    lignes: [
      'Nouveaux joueurs : le premier jour, une seule fenêtre à la fois sur l\'accueil.',
      'Le jeu te propose une fois de créer un compte, juste après « Installer le jeu », au lieu de te le rappeler à chaque ouverture ce jour-là.',
      'Les annonces de Noël et de Nemea passent avant celles de la D1 et du pôle.',
    ],
  },
  {
    version: '0.118.0',
    date: '2026-12-06',
    lignes: [
      'Nouveaux joueurs : après le combat avec Darius, tes 2 premiers combats se jouent sans fenêtre ni tutoriel. Gagnés ou perdus, ils comptent.',
      'Pendant ce temps, la Carrière brille sur l\'accueil et le bouton LUTTER y mène directement.',
      'Ensuite, Darius te propose d\'installer le jeu sur ton téléphone, et un bouton « Installer le jeu » reste sur l\'accueil tant qu\'il n\'est pas installé.',
    ],
  },
  {
    version: '0.117.1',
    date: '2026-12-06',
    lignes: [
      'Mode histoire et Pass Lutteur : les quêtes et les paliers se font glisser page par page, et s\'ouvrent là où tu en es.',
      'Boutique : une barre de raccourcis en haut t\'amène directement aux Buffs, aux Pièces, aux Transferts…',
      'Règles : les modes de jeu se lisent un par un, en faisant glisser.',
    ],
  },
  {
    version: '0.117.0',
    date: '2026-12-06',
    lignes: [
      'Nouveaux joueurs : Darius cherche du renfort ! Un de ses lutteurs est blessé : tu prends un lutteur de son équipe et tu joues une période, guidé tour par tour.',
      'Après ta première victoire, Darius t\'explique comment gagner la carte Créateur qu\'il t\'a prêtée, et te voit un avenir : ta salle, puis un club, puis un pôle.',
      'Création de ton lutteur plus rapide : tu choisis son apparence et sa nation, et il reçoit d\'office une action de chaque famille (celles de sa carte). Fini la 4e action à choisir !',
      'Combat : 15 secondes par tour au lieu de 10. Une fois ton action choisie, les 4 actions se grisent jusqu\'au tour suivant (fini les appuis en double).',
      'Les fonds d\'écran des menus s\'affichent à nouveau, et les scènes de Darius ont leur décor.',
    ],
  },
  {
    version: '0.116.2',
    date: '2026-12-06',
    lignes: [
      'Écrans de chargement : les fonds d\'un événement sont à l\'honneur pendant l\'événement.',
      'Une fois l\'événement fini, ils rejoignent les autres fonds de chargement, pour toujours.',
    ],
  },
  {
    version: '0.116.1',
    date: '2026-12-06',
    lignes: [
      'Stats : « Cartes trouvées » compte maintenant toutes les cartes à gagner (Champions du Monde, Noël, Classique…), plus seulement les 120 lutteurs.',
      'Le compteur de cartes de l\'accueil et de la Collection suit le même total.',
    ],
  },
  {
    version: '0.116.0',
    date: '2026-12-06',
    lignes: [
      'Collection : chaque famille de cartes se fait glisser à gauche et à droite, page par page. Fini de descendre tout en bas !',
      'Les boutons qui mènent aux Objets de lutteur affichent la section directement, titre en haut de l\'écran.',
    ],
  },
  {
    version: '0.115.0',
    date: '2026-12-06',
    lignes: [
      'La collection Classique est complète : les 36 lutteurs ont leurs nouvelles illustrations.',
      "Nouveaux visuels pour Erlan Toktosunov (Kirghizistan), les trois lutteurs d'Afrique et les trois d'Europe.",
    ],
  },
  {
    version: '0.114.0',
    date: '2026-12-06',
    lignes: [
      'Marwan et Johnny, fondateurs de Nemea, présentent eux-mêmes leur carte dans l\'annonce de l\'événement.',
      'Leurs bannières en haut de leurs quêtes, dans la Collection (onglet Marques & Sponsors).',
      '7 nouveaux écrans de chargement Nemea pendant l\'événement.',
    ],
  },
  {
    version: '0.113.1',
    date: '2026-12-06',
    lignes: [
      'Les cartes Créateur de Marwan et Johnny ont leur illustration Champion du Monde, en maillot Nemea.',
      'Marwan contrôle son adversaire au sol, Johnny lève le bras de la victoire.',
    ],
  },
  {
    version: '0.113.0',
    date: '2026-12-06',
    lignes: [
      'Les cartes de Marwan et Johnny, fondateurs de Nemea, ont leurs propres illustrations.',
      'Au stand Nemea en Épique, avec les jeunes lutteurs en Légendaire, en pleine finale en Champion du Monde.',
      'Les objets Noël II et III ont leurs propres images : argentés, puis dorés et scintillants.',
    ],
  },
  {
    version: '0.112.1',
    date: '2026-12-06',
    lignes: [
      'Les objets Noël de niveau I ont leurs vraies images : maillots, casque et écouteurs en fourrure, corde en sucre d\'orge.',
      'Les niveaux II et III arrivent bientôt.',
    ],
  },
  {
    version: '0.112.0',
    date: '2026-12-06',
    lignes: [
      'Nouveau : les objets Noël ! Mêmes effets que les objets classiques, avec un bonus de série comme les objets Nemea.',
      'Les quêtes de Noël, le défi du jour et le Marché donnent maintenant des objets Noël. Tes objets déjà gagnés restent à toi.',
    ],
  },
  {
    version: '0.111.0',
    date: '2026-12-06',
    lignes: [
      'Les boosters rares et épiques peuvent maintenant contenir un objet de lutteur !',
      'Booster rare : 30 % de chances (objet I). Booster épique : 50 % (objet I, parfois II).',
    ],
  },
  {
    version: '0.110.0',
    date: '2026-12-06',
    lignes: [
      'Nouveau dans la Boutique : les objets de lutteur ! Chaque jour, 3 objets classiques en pièces (6 avec le Pass Lutteur).',
      'Un onglet par événement : Nemea pendant l\'événement Nemea, Noël pendant Noël (en jetons).',
    ],
  },
  {
    version: '0.109.0',
    date: '2026-12-06',
    lignes: [
      'Les objets Nemea ont maintenant leurs propres images, aux couleurs de la marque : noir, blanc et rouge.',
      'Plus ils montent de niveau, plus ils brillent : finitions argentées au niveau II, aura rouge au niveau III.',
    ],
  },
  {
    version: '0.108.0',
    date: '2026-12-06',
    lignes: [
      'Bientôt, à l\'événement Nemea : les cartes de Marwan et Johnny, les fondateurs de Nemea, avec leur badge « Fondateur Nemea ».',
      'Leurs cartes de la collection Créateurs suivront.',
    ],
  },
  {
    version: '0.107.0',
    date: '2026-12-06',
    lignes: [
      'Événement Nemea (du 26 décembre au 1er janvier) : chaque quête Nemea donne aussi un objet Nemea, jusqu\'au niveau III.',
      'Pendant l\'événement : le stand Nemea vend les objets Nemea I et II en pièces, et le défi du jour réussi donne un objet Nemea.',
      'Après l\'événement, le stand Nemea passe en édition limitée : 3 objets par semaine, au prix doublé, certains en rupture selon les jours.',
    ],
  },
  {
    version: '0.106.0',
    date: '2026-12-06',
    lignes: [
      'Bientôt : 30 objets Nemea à gagner pendant l\'événement Nemea (à partir du 26 décembre), avec un bonus quand une carte en porte plusieurs.',
      'Correction : retirer un objet d\'une carte ne fait plus disparaître ses chaussures.',
    ],
  },
  {
    version: '0.105.2',
    date: '2026-12-06',
    lignes: [
      'Darius retrouve sa force de Champion du Monde avec la nouvelle règle d\'endurance (endurance 72).',
      'Ta carte Darius gagne environ 7 combats de plus sur 100 qu\'hier.',
    ],
  },
  {
    version: '0.105.1',
    date: '2026-12-06',
    lignes: [
      'Collection Classique : nouvelles illustrations pour Arlan, Arsen et Nurlan (Kazakhstan), Almaz et Ermek (Kirghizistan), avec leurs présentations et leurs visages.',
      'Le Kazakhstan est complet : 9 nations sur 12 ont maintenant toutes leurs nouvelles cartes Classique.',
    ],
  },
  {
    version: '0.105.0',
    date: '2026-12-06',
    lignes: [
      'Nouvelle règle d\'endurance : ta barre a 3 zones. Verte, tes actions réussissent toujours ; orange, 85 % ; rouge, 60 %.',
      'Tous les objets ont été rééquilibrés : à niveau égal, chaque objet est aussi fort, quel qu\'il soit.',
      'Le maillot rend de l\'endurance quand ton action réussit, le casque t\'aide en zone rouge, les écouteurs prolongent la zone verte, les chaussures renforcent attaques et contres.',
      'Les lutteurs ont été rééquilibrés pour la nouvelle règle.',
    ],
  },
  {
    version: '0.104.0',
    date: '2026-12-05',
    lignes: [
      'Nouvel emplacement d\'objet : les chaussures de lutte ! Tes attaques ont plus de chances de réussir (+2, +4 ou +6 points).',
      'Chaque carte Lutteur peut maintenant porter 4 objets : maillot, casque ou écouteurs, outil d\'entraînement et chaussures.',
      'Les chaussures I et II sont au Marché de Noël, et le défi du jour peut en donner.',
    ],
  },
  {
    version: '0.103.5',
    date: '2026-12-05',
    lignes: [
      'Tes objets montent en puissance : chaque niveau a son image. Niveau II en argent chromé, niveau III en or avec son aura.',
      'Malik a lui aussi sa nouvelle carte Créateur en pleine carte.',
    ],
  },
  {
    version: '0.103.4',
    date: '2026-12-05',
    lignes: [
      'Cartes Créateur : nouvelles illustrations en pleine carte pour Tengiz, Resul, Christophe, Quentin, TEAM WARRIOR et Coach David.',
      'Nouveau badge « Creator Collection » au centre des cartes Créateur.',
    ],
  },
  {
    version: '0.103.3',
    date: '2026-12-05',
    lignes: [
      'Marché de Noël : le stand des objets de lutteur a son illustration. Maillots, casque, corde et serviette t\'attendent sous la neige !',
      'Touche « Voir » sur la ligne « Objets de lutteur » du Marché pour découvrir tout le stand.',
    ],
  },
  {
    version: '0.103.2',
    date: '2026-12-05',
    lignes: [
      'Les objets de lutteur ont leurs vraies images : maillots, écouteurs, casque, corde, poids et serviette.',
      'Bientôt : une image différente pour les niveaux II et III, pour voir ton objet monter en puissance.',
    ],
  },
  {
    version: '0.103.1',
    date: '2026-12-05',
    lignes: [
      'Les 12 badges du profil ont leurs vraies images : médailles, écussons, ceinture de champion, bannière de clan…',
      'Va voir « Mon profil » : les badges pas encore gagnés restent en gris.',
    ],
  },
  {
    version: '0.103.0',
    date: '2026-12-05',
    lignes: [
      'Nouveau : les objets de lutteur ! Maillots, casques, écouteurs et outils d\'entraînement, en 3 niveaux.',
      'Pose-les depuis la fiche d\'une carte : un maillot, un casque ou des écouteurs, et un outil par carte. Ils se retirent à tout moment.',
      'Ils se gagnent pendant Noël : quêtes « Gagne 5 combats avec… », quêtes de la semaine, défi du jour, et au Marché de Noël.',
      'Tu avais déjà réussi une de ces quêtes ? Ton objet t\'attend sur l\'accueil.',
      'Corrigé : les icônes du bouton Modes ne recouvrent plus le mot « Modes », et les cartes de la fenêtre « Choisir la carte à demander » du pôle s\'affichent avec leur illustration.',
    ],
  },
  {
    version: '0.102.2',
    date: '2026-12-05',
    lignes: [
      'Coach David : son compte Instagram est maintenant dans Collection › Créateurs, comme pour les autres créateurs.',
      'Un appui sur le lien et tu peux le suivre directement.',
    ],
  },
  {
    version: '0.102.1',
    date: '2026-12-05',
    lignes: [
      'Petite correction : la puissance de certaines nouvelles cartes s\'affichait mal.',
      'Elle est maintenant calculée comme pour les autres cartes.',
    ],
  },
  {
    version: '0.102.0',
    date: '2026-12-05',
    lignes: [
      'Le 26 décembre, une nouvelle collection arrive dans ta Collection, avec son événement.',
      'D\'ici là, garde quelques boosters de côté : ils te serviront.',
    ],
  },
  {
    version: '0.101.0',
    date: '2026-12-05',
    lignes: [
      'Les cartes Créateur (TEAM WARRIOR, Coach David, Tengiz, Resul…) ont le même cadre que les autres cartes : l\'illustration sur toute la carte.',
      'Elles portent la mention « Creator Collection ».',
    ],
  },
  {
    version: '0.100.0',
    date: '2026-12-05',
    lignes: [
      'Nouvelles icônes peintes : le jeton de Noël, le Défi du jour, les réactions et tes stats.',
      'Le bouton des réactions (en combat et dans les chats) a maintenant sa propre icône.',
      'Les boutons des tutoriels courts ont l\'icône du livre d\'histoire.',
    ],
  },
  {
    version: '0.99.0',
    date: '2026-12-05',
    lignes: [
      'Combat : le bouton des réactions est maintenant un rond bleu, toujours au même endroit, sous ton coin rouge. Petit « pop » à chaque bulle.',
      'Menu Combat : Carrière, Entraînement, En ligne et Tutoriels ont chacun leur grande tuile illustrée.',
      'Profil : tes stats ressemblent à des trophées, et une jauge dorée montre ton prochain badge.',
    ],
  },
  {
    version: '0.98.0',
    date: '2026-12-05',
    lignes: [
      'Boutique : les boosters restent en couleur même quand il te manque des pièces, pour voir ce que tu peux gagner.',
      'Marché de Noël : une jauge dorée montre combien de jetons tu as déjà pour chaque offre.',
      'Classement : les 6 onglets tiennent maintenant tous dans l\'écran.',
      'Mon équipe : plus court à lire, l\'explication est derrière le bouton « ? ».',
    ],
  },
  {
    version: '0.97.0',
    date: '2026-12-05',
    lignes: [
      'Nouveau : les réactions ! Pendant un combat, touche « 💬 Réagir » : Darius, Cocoach ou JARVIS lancent ta phrase (« Bien joué ! », « On lâche rien ! »…).',
      'Contre l\'ordinateur, il te répond parfois ; en ligne, ton adversaire voit ta réaction. Tu peux couper les siennes.',
      'Dans les chats (général, pôle, amis), touche 😀 pour envoyer une réaction : elle disparaît au bout d\'une heure.',
      '8 réactions offertes, 8 autres à gagner avec ton niveau et tes badges (Profil, « Mes réactions »).',
    ],
  },
  {
    version: '0.96.0',
    date: '2026-12-05',
    lignes: [
      'Nouveau : le Défi du jour, en haut de l\'écran Combat ! Chaque jour, Darius te prête une carte et te lance un défi (gagner par tombé, avec des points d\'écart, sans perdre une période…).',
      'En semaine : médailles et pièces. Le week-end : un booster (épique si tu réussis vite). Pendant l\'événement de Noël : des jetons en plus.',
      'Moins tu fais d\'essais, plus tu gagnes… et le premier essai ne compte pas !',
      'Certains jours, le « Défi du jour – Spécial » : un ancien défi en plus dur.',
    ],
  },
  {
    version: '0.95.0',
    date: '2026-12-05',
    lignes: [
      'Nouvelle monnaie de l\'événement : les jetons de Noël ❄.',
      '10 quêtes « Gagne 5 combats avec… » (ta carte Personnage, une carte Noël, une carte du Japon, une Épique…), toutes visibles dans Collection, onglet ❄ Noël.',
      'La boutique de Noël devient le Marché de Noël : style Noël, carte Noël, booster de Noël et buff +1 %, tout en jetons.',
      'Après Noël, chaque jeton qui te reste devient 2 pièces.',
    ],
  },
  {
    version: '0.94.0',
    date: '2026-12-05',
    lignes: [
      'Jusqu\'à 5 équipes ! Des onglets 1 à 5 au-dessus de « Mon équipe » : l\'équipe 1 est ouverte, les suivantes s\'ouvrent aux niveaux de compte 5, 10, 15 et 20.',
      'Chaque équipe a ses 5 lutteurs et son propre coach. L\'onglet doré est l\'équipe utilisée partout (combats, tournois, « Utiliser » dans la Collection).',
      'Championnat : choisis l\'équipe à inscrire. Seule celle-ci est verrouillée (🏆 sur son onglet), les autres restent libres.',
    ],
  },
  {
    version: '0.93.0',
    date: '2026-12-05',
    lignes: [
      'Mon profil : nouvelle section « Mes stats » avec tes victoires, ta série en cours 🔥, ta meilleure série, tes cartes trouvées, ta meilleure division et ta carte préférée.',
      '12 badges à gagner à vie (première victoire, série de feu, roi du tombé, collectionneur, fidèle…) : touche un badge pour savoir comment l\'obtenir.',
      'Tes amis voient tes stats et tes badges en ouvrant ta fiche (« Voir le profil »).',
    ],
  },
  {
    version: '0.92.1',
    date: '2026-12-05',
    lignes: [
      'Mon équipe : pendant le championnat, toucher ton coach ouvre sa fiche (avant, il ne se passait rien).',
      'La fiche explique que ton coach reste le même jusqu\'à la fin de ton championnat, avec un lien vers le championnat.',
    ],
  },
  {
    version: '0.92.0',
    date: '2026-12-05',
    lignes: [
      'Nouvel écran de combat : l\'arène en fond, et le tapis de lutte encadré au centre pour suivre chaque action.',
      'Le chronomètre est maintenant sous le « VS », entre les deux barres d\'endurance : plus rien ne le cache.',
      'Les 5 dernières secondes, il devient rouge et chaque seconde frappe : « Choisis vite ! » apparaît au milieu de tes actions.',
      'Collection : touche une carte pour voir « Infos » et « Utiliser ». « Utiliser » la place dans ton équipe ou comme coach : touche simplement la carte à remplacer.',
    ],
  },
  {
    version: '0.91.0',
    date: '2026-12-05',
    lignes: [
      'Les mises à jour du jeu arrivent maintenant chaque soir à 20 h : plus de changement en pleine partie dans la journée.',
      'Chaque nouveauté est d\'abord essayée sur une version de test avant d\'arriver chez toi.',
      'Ta sauvegarde est plus solide : elle garde aussi les informations ajoutées par les versions plus récentes du jeu.',
    ],
  },
  {
    version: '0.90.2',
    date: '2026-12-05',
    lignes: [
      'Collection Classique : Jasur, Dilshod et Javokhir (Ouzbékistan) ont leurs nouvelles illustrations, avec leurs présentations et leurs visages.',
      'Sergei Volkov (Russie) a aussi une nouvelle présentation : la Russie est complète.',
    ],
  },
  {
    version: '0.90.1',
    date: '2026-12-05',
    lignes: [
      'Carte en grand : elle s\'affiche un peu plus bas sur iPhone, et la croix pour fermer n\'est plus cachée sous l\'heure et la batterie.',
      'La carte finit aussi au-dessus de la barre du bas de l\'iPhone : tout reste visible en faisant défiler.',
    ],
  },
  {
    version: '0.90.0',
    date: '2026-12-05',
    lignes: [
      'Collection Classique, série de base : 21 lutteurs de 7 nations ont de nouvelles illustrations, toutes différentes, dans l\'arène WBC.',
      'Chaque rareté a sa scène : un moment autour du combat en Épique, l\'action en Légendaire et la victoire en Champion.',
    ],
  },
  {
    version: '0.89.3',
    date: '2026-12-05',
    lignes: [
      'Le bouton JARVIS s\'ouvre tout de suite : plus d\'attente de quelques secondes avant sa fenêtre.',
      'La photo de l\'écran est prise seulement quand tu signales un problème.',
    ],
  },
  {
    version: '0.89.2',
    date: '2026-12-05',
    lignes: [
      'Championnat par équipe : tu peux t\'inscrire avec les cartes des créateurs débloquées par un code (elles étaient refusées avec « Carte inconnue »).',
      'Si une carte n\'est vraiment pas reconnue, le message dit laquelle, pour la remplacer dans Mon équipe.',
      'Accueil : les bannières d\'événements se rangent par importance : d\'abord ce qui est à récupérer, puis les tournois où tu n\'es pas inscrit, les événements en cours, et enfin ceux déjà récupérés.',
    ],
  },
  {
    version: '0.89.1',
    date: '2026-12-04',
    lignes: [
      'Mon équipe : quand tu choisis un lutteur ou ton coach, la carte s\'affiche d\'abord en grand avec ses statistiques. Touche à côté pour revenir au choix.',
      'Un bouton « Ajouter à mon équipe » (ou « Choisir comme coach ») sous la carte valide ton choix. Merci au joueur qui l\'a proposé !',
    ],
  },
  {
    version: '0.89.0',
    date: '2026-12-04',
    lignes: [
      'Nouveau : « Discuter avec JARVIS » dans la fenêtre JARVIS. Il t\'aide pour le jeu et prépare ton signalement (avec un compte, 3 discussions par jour).',
      'Corrigé : après un combat, la flèche retour du Pass Lutteur ramène bien à l\'accueil.',
    ],
  },
  {
    version: '0.88.0',
    date: '2026-12-04',
    lignes: [
      'Mon Club, la Saison, le Pôle Espoir et les Récompenses montrent maintenant ce qui t\'attend quand ils sont encore fermés.',
      'Une jauge or indique ce qu\'il te reste pour ouvrir Mon Club et la Saison.',
    ],
  },
  {
    version: '0.87.0',
    date: '2026-12-04',
    lignes: [
      'Écrans plus clairs : Fusion, Combat, Combat classé, Tournois et Mode histoire n\'affichent plus qu\'une ligne et des pastilles de chiffres.',
      'Le bouton rond « ? » à côté d\'un titre ouvre l\'explication complète.',
    ],
  },
  {
    version: '0.86.0',
    date: '2026-12-04',
    lignes: [
      'Social : « Mes amis » passe tout en haut de l\'onglet Amis.',
      'Nouveau bouton 👤 à côté de tes amis : vois leur niveau et leur carte Personnage en grand, avec votre bilan de combats.',
      'Ton profil (pseudo, niveau, carte) n\'est visible que par tes amis : chacun doit être dans la liste de l\'autre.',
    ],
  },
  {
    version: '0.85.0',
    date: '2026-12-04',
    lignes: [
      'Boutique : chaque jour, 3 Légendaires de la série de base sont en vente directement au niveau Champion du Monde, avec leur illustration Champion (3 000 pièces).',
      'Tu l\'as déjà en Légendaire ? Elle passe Champion. Déjà Champion ? Tu reçois un double pour ses étoiles.',
      'Les 12 Champions du Monde ne se vendent plus : ils se gagnent en fin de saison sportive.',
    ],
  },
  {
    version: '0.84.2',
    date: '2026-12-04',
    lignes: [
      'Accueil : le Grand Championnat par équipe a sa bannière, à côté de celle du Tournoi de Noël. Glisse du doigt pour passer de l\'une à l\'autre.',
      'Elle te dit quoi faire : inscrire ton équipe, jouer ton match du tour ou récupérer ta récompense.',
    ],
  },
  {
    version: '0.84.1',
    date: '2026-12-04',
    lignes: [
      'Accueil : fais glisser ton doigt sur la carte du centre, elle tourne sur elle-même et te montre son dos. Lâche-la, elle revient de face.',
      'Un simple appui sur la carte l\'ouvre toujours, comme avant.',
    ],
  },
  {
    version: '0.84.0',
    date: '2026-12-04',
    lignes: [
      'Ouvre tes boosters du bout du doigt : fais glisser sur le haut du sachet pour le déchirer. La carte la plus rare arrive en dernier.',
      'La fusion devient un vrai moment : tes doubles volent vers la carte, le cadre change de matière et tu vois ton bonus et ta nouvelle action.',
      'Après chaque combat, le score s\'affiche façon télé et trois jauges montrent tes progrès : médailles, quêtes du jour, Pass Lutteur.',
      'Boutique : prix en vert quand tu peux acheter. Partout : des icônes du jeu à la place des emojis, des onglets qui se ressemblent, et JARVIS qui ne cache plus le texte.',
      'Tournoi de Noël : un combat lancé compte, même si tu quittes avant la fin (internet nécessaire pour le lancer). Chat général : personne ne voit qui a signalé un message.',
    ],
  },
  {
    version: '0.83.0',
    date: '2026-12-04',
    lignes: [
      'Darius t\'annonce l\'ouverture des inscriptions de la D1 par équipe : dates, prix, récompenses.',
      'Dans un pôle ? Darius te présente l\'Entraînement du jour et le Stage de la semaine.',
      'JARVIS répond à tes questions sur la D1 et sur les quêtes du pôle.',
    ],
  },
  {
    version: '0.82.0',
    date: '2026-12-04',
    lignes: [
      'Pôle Espoir : Entraînement du jour et Stage de la semaine ! Une quête pour tout le pôle, un classement, et des boosters et pièces pour le podium.',
      'Demande une carte à ton pôle dans le chat (une par jour) : ceux qui te la donnent gagnent des pièces. Choisis ta carte ou ton double dans une nouvelle fenêtre.',
      'Les Champions du Monde s\'échangent entre eux (500 pièces chacun), et chaque fusion coûte maintenant quelques pièces.',
      'Fusion a sa place dans Modes. Dans Mon équipe, « Changer » remplace une carte en deux touches.',
    ],
  },
  {
    version: '0.81.0',
    date: '2026-12-04',
    lignes: [
      'Nouveau : la D1 par équipe 🇫🇷, un championnat entre joueurs ! Inscris Mon équipe, joue tes 5 duels à chaque tour contre l\'équipe d\'un autre coach, attention aux blessures, et vise le podium.',
      'Mon équipe : 5 lutteurs et un coach, en haut de la Collection. Le coach joue tous tes combats solo, et le bonus d\'équipe (même nation, même famille spéciale, même série) donne jusqu\'à +21 % de force.',
      'Amis en ligne : ⚔️ combat amical, 🔄 échange et 💬 message privé à côté du pseudo d\'un ami.',
      'Tes niveau, médailles et pièces restent en haut de tous les onglets, et l\'accueil est réorganisé.',
      'Habiller une carte est plus simple : un toucher choisit le style, les boutons restent visibles en bas.',
    ],
  },
  {
    version: '0.80.1',
    date: '2026-12-04',
    lignes: [
      'Sur iPhone, l\'écran ne zoome plus tout seul (double toucher, ou après avoir écrit dans un champ de texte).',
      'Les champs de texte (pseudo, chat, messages) sont un peu plus lisibles sur iPhone.',
    ],
  },
  {
    version: '0.80.0',
    date: '2026-12-04',
    lignes: [
      'Nouveau look : des icônes peintes remplacent les émojis (JARVIS, Support, événements, podium des tournois, bonus de nation).',
      'Bannières illustrées : la quête de Noël de la semaine, la communauté et le classement « Cette semaine ».',
      'Les cartes « à venir » de Noël et de la collection Classique ont leur image, et le sachet « Récompense » est peint.',
      'Les onglets du Classement et des séries de la Collection ont chacun leur icône.',
      'Fragments, cadres, badges et modes débloqués ont enfin leur propre icône.',
    ],
  },
  {
    version: '0.79.0',
    date: '2026-12-04',
    lignes: [
      'Chat général : JARVIS y annonce les nouveautés du jeu, avec leur image et un bouton pour y aller directement.',
      'Calendrier de l\'Avent : chaque jour, la case du jour (18 h) et le cadeau du jour (6 h) arrivent dans le chat.',
      'Les 3 dernières annonces restent épinglées en haut du chat pendant quelques jours.',
    ],
  },
  {
    version: '0.78.0',
    date: '2026-12-04',
    lignes: [
      'La Collection s\'ouvre sur l\'événement en cours (Noël), et ses onglets vont du plus récent au plus ancien.',
      'Les épiques et légendaires de la série de base rejoignent l\'onglet Classique, avec l\'habillage classique.',
      'Ta photo est devenue une illustration ? Coche « Rendre ma carte collectionnable » : tes amis la voient dans l\'onglet « Personnage » de leur Collection, toujours à jour, avec la mention « Player Collection ».',
      'Nouveau : le chat général, tenu par JARVIS (Social › Chat, ou depuis JARVIS) : infos des événements, discussion entre coachs, et JARVIS répond à tes questions sur le jeu.',
      'Tournois : le bouton « En ligne » s\'allume pendant un événement (Tournoi de Noël en individuel, Championnat par équipe de ton pôle).',
    ],
  },
  {
    version: '0.77.1',
    date: '2026-12-04',
    lignes: [
      'Série Noël : la carte de Sofiane change de décor, place à la lutte sur sable à La Réunion 🇷🇪 !',
      'Une nouvelle carte Noël se prépare dans la forêt enneigée… rendez-vous le 22 décembre 🎅🏻',
    ],
  },
  {
    version: '0.77.0',
    date: '2026-12-03',
    lignes: [
      'Tournoi de Noël : entraîne-toi pendant les inscriptions ! Un tournoi de 8 cartes, avec les mêmes combats et le même classement, sans récompense.',
      'Vois les autres inscrits : ajoute-les en ami, ou invite-les dans ton pôle (Social › Pôle pour accepter une invitation).',
      'Nouveau classement du tournoi : la place d\'abord, puis les tombés, puis les points, puis les périodes jouées (moins, c\'est mieux).',
    ],
  },
  {
    version: '0.76.0',
    date: '2026-12-03',
    lignes: [
      'Nouveau : la collection classique ! 12 cartes des créateurs et lutteurs de la communauté, dans l\'arène WBC, avec de nouvelles poses.',
      'Elles ont leurs propres statistiques et actions, différentes de leur carte Noël.',
      'Toute l\'année, un booster peut en contenir une : 1 % pour un classique, 3 % pour un rare, 5 % pour un épique.',
      'Nouvel onglet « Classique » dans ta Collection. Une Légendaire devient Champion du Monde par la fusion ou avec des pièces.',
    ],
  },
  {
    version: '0.75.8',
    date: '2026-12-03',
    lignes: [
      'Carte Champion du Monde de Rifat retouchée à la demande du lutteur : des bras un peu plus costauds.',
      'Sa carte arrive toujours avec le groupe maillot rouge, le mardi 8 décembre.',
    ],
  },
  {
    version: '0.75.7',
    date: '2026-12-03',
    lignes: [
      'Correction : le jeune lutteur français de la série Noël s\'appelle Rifat (et non Rinat).',
      'Sa carte arrive toujours avec le groupe maillot rouge, le mardi 8 décembre.',
    ],
  },
  {
    version: '0.75.6',
    date: '2026-12-03',
    lignes: [
      'Nouvelle carte de la série Noël : Améline, lutteuse française, dans le groupe maillot rouge (dévoilé le mardi 8 décembre).',
      'Sa carte Légendaire la montre en pleine attaque dans les vagues de La Réunion ; fusionne-la pour sa version Champion du Monde, sous le feu d\'artifice.',
      'Le style de la carte de Jo est raccourci (« Lutteuse de pression ») pour s\'afficher en entier.',
    ],
  },
  {
    version: '0.75.5',
    date: '2026-12-03',
    lignes: [
      'Nouvelle carte de la série Noël : Rifat, jeune lutteur français, dans le groupe maillot rouge (dévoilé le mardi 8 décembre).',
      'Sa carte Légendaire le montre soulevant son adversaire sur le sable de La Réunion ; fusionne-la pour sa version Champion du Monde, médaille d\'or au cou.',
    ],
  },
  {
    version: '0.75.4',
    date: '2026-12-03',
    lignes: [
      'Cartes de vraies personnes (série Noël, Créateurs) : un bouton « Voir son Instagram » dans la fiche de la carte, quand la personne a choisi de partager son compte.',
      'Un appui ouvre son compte Instagram dans un nouvel onglet : de quoi suivre les lutteurs et créateurs de la collection.',
    ],
  },
  {
    version: '0.75.3',
    date: '2026-12-03',
    lignes: [
      'Nouvelle carte de la série Noël : Jo, lutteuse française, dans le groupe maillot rouge (dévoilé le mardi 8 décembre).',
      'Sa carte Légendaire la montre en garde sur le sable de La Réunion ; fusionne-la pour sa version Champion du Monde.',
    ],
  },
  {
    version: '0.75.2',
    date: '2026-12-03',
    lignes: [
      'Fin d\'un combat classé : nouveau bouton « Relancer ? » juste sous le résultat, pour chercher tout de suite un autre adversaire.',
      'Revanche ⚔️🤼‍♂️ : ton bouton scintille quand tu la demandes, et en rouge quand ton adversaire la demande. Appuie une 2e fois pour annuler.',
      'Si ton adversaire quitte la salle, le bouton se grise : « Adversaire parti ».',
      'Toutes les récompenses de Noël (quêtes, Tournoi, Boutique, cadeaux) s\'ouvrent maintenant dans le sachet de Noël rouge et or.',
    ],
  },
  {
    version: '0.75.1',
    date: '2026-12-03',
    lignes: [
      'Le booster de Noël a maintenant son propre sachet rouge et or (récompense du Tournoi de Noël, des quêtes de Noël et du 24 décembre).',
      'Il contient toujours 3 cartes de la série Noël, en priorité celles que tu n\'as pas encore.',
      'Nouveau dans la Boutique de Noël : le booster de Noël, à 10 000 pièces (un par jour).',
    ],
  },
  {
    version: '0.75.0',
    date: '2026-12-03',
    lignes: [
      'Ta carte Personnage prend la place de la carte vedette sur l\'accueil : touche-la pour ouvrir « Mon lutteur ».',
      'Le rond « Lutteur » devient le rond « Saison sportive », pour ne plus avoir deux boutons vers ton lutteur.',
      'Les cartes Noël et ta carte Personnage affichent enfin leur puissance, dans un médaillon doré en haut à droite.',
      'Petites corrections de textes : « 1 tour » (et non « 1 tours ») à la fin d\'un combat.',
    ],
  },
  {
    version: '0.74.2',
    date: '2026-12-03',
    lignes: [
      'Rappel : pour recevoir le cadeau d\'un événement, ouvre le jeu connecté à ton compte pendant que l\'événement est en cours.',
      'Petites améliorations des outils de l\'équipe du jeu.',
    ],
  },
  {
    version: '0.74.1',
    date: '2026-12-03',
    lignes: [
      'Pendant la recherche d\'un adversaire classé, 5 illustrations défilent maintenant pour te faire patienter.',
      '3 nouvelles : le coach et son groupe, le jeune lutteur qui découvre sa première compétition, et Cocoach qui se repose à la plage.',
    ],
  },
  {
    version: '0.74.0',
    date: '2026-12-03',
    lignes: [
      'Combat classé mis en avant : quand un joueur cherche un adversaire, tu vois une petite fenêtre « Combattre » en haut de l\'écran. Le premier qui la touche l\'affronte !',
      'Trop tard ? Tu restes là où tu étais, avec le message « Un autre lutteur a été plus rapide ».',
      'La recherche d\'un adversaire classé dure maintenant 45 secondes avant de proposer l\'ordinateur.',
      'Tu ne veux pas de ces fenêtres ? Décoche « Invitations au combat classé » dans ton Profil.',
    ],
  },
  {
    version: '0.73.0',
    date: '2026-12-03',
    lignes: [
      'Cadeau de Noël : ta carte Personnage passe au style Noël, avec de la neige qui tombe et le badge du père Noël, même sans photo.',
      'Tu préfères l’ancienne version ? Dans « Mon lutteur », choisis « Sans style » sous ta carte, et remets le style Noël quand tu veux.',
    ],
  },
  {
    version: '0.72.0',
    date: '2026-12-03',
    lignes: [
      'Nouvelle ouverture du jeu : le logo s\'allume plus vite avec un halo doré, puis une grosse barre de chargement avec le pourcentage.',
      'Signaler un problème : la capture d\'écran et les sujets à améliorer ne sont plus obligatoires.',
      'Un bouton qui attend un 2e appui pour confirmer devient orange : tu vois tout de suite qu\'il faut appuyer encore.',
      'Les achats en euros affichent « Bientôt disponible » ; le Pass Lutteur s\'achète avec des pièces.',
    ],
  },
  {
    version: '0.71.0',
    date: '2026-12-03',
    lignes: [
      'Nouveau : le Tournoi de Noël en ligne ! Inscris ta carte Personnage et affronte les lutteurs des autres joueurs.',
      'Le premier quart du classement gagne des cartes, des styles ou un booster de Noël ; chaque joueur classé gagne un booster épique.',
      'Sur l\'accueil, glisse la bannière du doigt pour passer d\'un événement à l\'autre.',
    ],
  },
  {
    version: '0.70.2',
    date: '2026-12-03',
    lignes: [
      'Les classements, le Championnat par équipe et les cadeaux du jour sont mieux protégés contre la triche.',
      'Changer la date de ton téléphone ne fait plus arriver les récompenses du jour en avance.',
    ],
  },
  {
    version: '0.70.1',
    date: '2026-12-03',
    lignes: [
      'Tu joues sur deux appareils ? Ta progression ne peut plus être écrasée par celui qui est en retard.',
      'Si tu as joué ailleurs entre-temps, le jeu se met en pause et te demande de le recharger pour retrouver ta collection à jour.',
    ],
  },
  {
    version: '0.70.0',
    date: '2026-12-03',
    lignes: [
      'Toutes tes récompenses s\'ouvrent maintenant avec une animation : pièces, buffs, styles, cadres, badges, fragments…',
      'Nouveau mode ou nouvelle section ? Un écran « Débloqué ! » te le présente, avec un bouton pour y aller.',
      'Carrière : tes 5 premières victoires du jour rapportent chacune un booster, puis 3 pièces par victoire.',
      'Combat classé : jusqu\'à 8 boosters par jour, et un booster RARE toutes les 2 défaites d\'affilée (3 par jour). Plus de consolation en Carrière.',
      'Tes compteurs « Boosters du jour » sont à la fin des Quêtes du jour.',
    ],
  },
  {
    version: '0.69.7',
    date: '2026-12-02',
    lignes: [
      'Nouveau joueur ? Tes 3 premiers combats contre l\'ordinateur se jouent sans chrono : prends le temps de découvrir tes actions.',
      'Les premières minutes de jeu sont plus faciles à prendre en main pour les nouveaux coachs.',
    ],
  },
  {
    version: '0.69.6',
    date: '2026-12-02',
    lignes: [
      'Combat classé : gagne tes 5 boosters du jour ! Un compteur « Boosters du jour en classé » te montre où tu en es. Après, les victoires rapportent toujours médailles et points.',
      'Entre amis : jusqu\'à 3 boosters par jour contre un même ami.',
      'Classement : l\'heure exacte de fin de saison s\'affiche, à l\'heure de ton téléphone.',
    ],
  },
  {
    version: '0.69.5',
    date: '2026-12-02',
    lignes: [
      'Boutique : le tableau des chances montre maintenant les vraies chances d\'obtention (Commune 62 %, Rare 28 %, Épique 9 %, Légendaire 0,3 %).',
      'Classement : quitter depuis l\'accueil un combat classé déjà commencé compte comme un abandon, comme le bouton « Abandonner ».',
    ],
  },
  {
    version: '0.69.4',
    date: '2026-12-02',
    lignes: [
      'Le petit rond porte maintenant le visage de JARVIS : touche-le pour signaler un problème, poser une question ou proposer une idée.',
      'Sur l\'accueil, fais glisser le rond de JARVIS où tu veux : il garde sa place.',
    ],
  },
  {
    version: '0.69.3',
    date: '2026-12-02',
    lignes: [
      'Nouvelle page Support (Profil) : JARVIS, l\'assistant du jeu, répond aux questions fréquentes et connaît la solution des problèmes déjà repérés.',
      'Signaler un problème ou proposer une idée en quelques appuis, puis suivre tes signalements dans « Mes signalements ».',
      'Nouvel écran d\'ouverture STUDIO COCOACH en haute définition.',
    ],
  },
  {
    version: '0.69.2',
    date: '2026-12-02',
    lignes: [
      'Le bouton 🐞 se place tout seul sur chaque écran là où il ne cache ni bouton ni texte.',
      'Signaler un problème : avec un compte, on te répond à l\'adresse de ton compte. Sans compte, un lien pour en créer un.',
    ],
  },
  {
    version: '0.69.1',
    date: '2026-12-02',
    lignes: [
      'Tes signalements 🐞 arrivent plus vite jusqu\'à la correction : merci pour chaque capture envoyée !',
      'Pense à décrire ce que tu faisais juste avant le problème : ça aide beaucoup à le corriger.',
    ],
  },
  {
    version: '0.69.0',
    date: '2026-12-02',
    lignes: [
      'Classements de la semaine : le top 5 en combats classés, en défis créateurs et en progression de ton lutteur gagne un créateur chaque dimanche midi !',
      'Pôles : les membres du top 5 du Championnat de la semaine, et du top 3 du mois, gagnent aussi un créateur.',
      'Vois qui joue en ce moment et ajoute-les en ami depuis la fenêtre de la communauté (ou l’écran Combat).',
      'Quand tu signales un problème avec le 🐞, choisis aussi ce que tu aimerais voir s’améliorer.',
    ],
  },
  {
    version: '0.68.3',
    date: '2026-12-02',
    lignes: [
      'Petite mise à jour en coulisses pour mieux suivre et corriger les problèmes que tu signales avec le 🐞.',
      'Merci à tous ceux qui signalent les bugs : chaque retour aide à améliorer le jeu !',
    ],
  },
  {
    version: '0.68.2',
    date: '2026-12-02',
    lignes: [
      'Suis le jeu sur Instagram depuis la fenêtre de la communauté : c’est le meilleur moyen de soutenir son créateur !',
      'L’étiquette « Combat classé » de l’écran des combats en ligne est de nouveau lisible.',
    ],
  },
  {
    version: '0.68.1',
    date: '2026-12-02',
    lignes: [
      'Chaque jour, découvre combien de lutteurs ont déjà joué et combien sont en ligne : Darius et Cocoach comptent sur toi pour partager le jeu !',
      'Combat classé sans adversaire : l’ordinateur joue une carte de ta collection, à ton niveau, ou le lutteur d’un joueur venu aujourd’hui.',
    ],
  },
  {
    version: '0.68.0',
    date: '2026-12-02',
    lignes: [
      'Le jeu compte maintenant les combats classés lancés et terminés, sans rien de personnel, pour améliorer la recherche d’adversaire.',
      'Un combat classé quitté en route ? Le 🐞 en bas à gauche te permet de nous dire ce qui s’est passé.',
    ],
  },
  {
    version: '0.67.9',
    date: '2026-12-02',
    lignes: [
      'Un problème dans le jeu ? Appuie sur le petit 🐞 en bas à gauche : le jeu prend une capture de l’écran, choisis un thème et décris ce qui se passe.',
      'Le bouton « Modes » prend la place de « Équipe » à côté de LUTTER (ton club reste dans l’onglet Club).',
      'Calendrier de l’Avent : à 6 h, le cadeau du jour s’affiche et se demande tout seul, même si le jeu était resté ouvert.',
    ],
  },
  {
    version: '0.67.8',
    date: '2026-12-02',
    lignes: [
      'Ta photo devient une vraie illustration de carte, dessinée dans le style du jeu (en ce moment, le style Noël), sur toute la carte.',
      'Envoie ta photo telle quelle : plus besoin de la recadrer.',
      'Ta photo avait déjà été acceptée ? Renvoie-la pour avoir ta nouvelle illustration.',
      'Les cartes Noël affichent « Winter Collection », et leur nom ressort mieux.',
      'Correction : avec un style Noël posé, tu peux de nouveau choisir l’illustration de ta carte.',
    ],
  },
  {
    version: '0.67.7',
    date: '2026-12-02',
    lignes: [
      'Sur les cartes Noël, l’étiquette « ❄ Famille · +3 % » prend la couleur de sa famille : Bleu en bleu, Rouge en rouge, WBC game en or, Noël en vert sapin.',
      'Jusqu’au 31 décembre, une carte Noël peut se cacher dans tes boosters : 1 % en classique, 3 % en rare, 5 % en épique.',
      'Coach David est arrivé : entre son code COACHDAVILUTTE dans Collection › Créateurs pour gagner sa carte et un booster épique.',
    ],
  },
  {
    version: '0.67.6',
    date: '2026-12-02',
    lignes: [
      'Nouveau : Coach David, premier coach renommé (France 🇫🇷). Code créateur : COACHDAVILUTTE.',
      'Ton premier défi créateur réussi te donne toujours sa carte (si elle te manque, elle t’attend dans la boîte).',
      'Les cartes Noël ont maintenant les vraies statistiques de leur rareté, avec +3 % d’endurance, de force et de récupération.',
      'Chaque famille Noël a sa spéciale : Bleu Défense, Rouge Attaque, WBC game Feinte, Noël Contre.',
    ],
  },
  {
    version: '0.67.5',
    date: '2026-12-02',
    lignes: [
      'Nouveau : TEAM WARRIOR, le club CLOD 974 de La Réunion 🇷🇪, a sa carte « Team ». Code créateur : TEAMWARRIOR.',
      'Mardi 8 décembre, leur carte Noël « sous les cocotiers » rejoint la série Noël avec celle de Sofiane.',
    ],
  },
  {
    version: '0.67.4',
    date: '2026-12-02',
    lignes: [
      'Plus besoin de code pour entrer dans le jeu : tout le monde peut jouer tout de suite !',
      'Tu as le code COCOACHGAME ? Entre-le comme code créateur (Collection, onglet Créateurs) : il débloque Cocoach et un booster épique.',
    ],
  },
  {
    version: '0.67.3',
    date: '2026-12-02',
    lignes: [
      'Le bouton « Remettre la collection à zéro » disparaît de la Collection : ta progression ne peut plus être effacée par erreur.',
      'Collection, onglet Créateurs : entre directement le code d\'un créateur, et retrouve ceux que tu as débloqués.',
      'Un style Noël à poser ? Ouvre n\'importe quelle carte de ta Collection et touche « Équiper le style Noël ».',
    ],
  },
  {
    version: '0.67.2',
    date: '2026-12-02',
    lignes: [
      '❄ Darius et Cocoach ont sorti leur tenue de Noël : l\'annonce de l\'événement se fait maintenant dans l\'arène décorée.',
      'Mardi 8 décembre, de nouvelles cartes Noël arrivent en maillot rouge, dont celle du lutteur Sofiane.',
      'Les cartes Noël des lutteurs connus portent la mention « Lutteur », celles des créateurs « Créateur ».',
    ],
  },
  {
    version: '0.67.1',
    date: '2026-12-02',
    lignes: [
      '❄ Darius te présente l\'événement de Noël, et un bouton « Noël » sur l\'accueil montre ta quête de la semaine.',
      'Améliore tes cartes de la série Noël avec tes pièces : une étoile dès 500 pièces, et bientôt les Légendaires en Champion du Monde.',
      'De nouveaux créateurs en version Noël arrivent chaque mardi jusqu\'à Noël, par groupe de 6.',
      'La boutique de Noël s\'affiche en premier dans la Boutique, et Darius annonce le combat en ligne dès le début.',
    ],
  },
  {
    version: '0.67.0',
    date: '2026-12-02',
    lignes: [
      '❄ Événement de Noël jusqu\'au 24 décembre : une quête de Noël chaque semaine (onglet ❄ Noël de la Collection) et la nouvelle série de cartes Noël des créateurs.',
      'Style Noël : habille la carte de ton choix (neige qui tombe, badge du père Noël). À gagner en quête, en cadeau ou dans la boutique de Noël.',
      'Nouveau : chaque carte révélée arrive de dos. Touche une fois pour voir la lueur de sa rareté, une deuxième fois pour la retourner !',
      'Le combat en ligne s\'ouvre dès la 2e étape du mode histoire, et ton tout premier combat classé se lance plus vite (15 secondes de recherche).',
      'Combat entre amis : bouton Retour en haut à droite ; la barre du bas reste en place après un partage sur iPhone.',
    ],
  },
  {
    version: '0.65.4',
    date: '2026-12-01',
    lignes: [
      'Combat en ligne : en revenant après avoir fermé l\'application, tu vois bien « En attente de synchronisation… » avant de reprendre au tour en cours.',
      'Correction trouvée par un test réel à deux navigateurs (le message était aussitôt remplacé).',
    ],
  },
  {
    version: '0.65.3',
    date: '2026-12-01',
    lignes: [
      'Nouveau : le jeu compte ses visiteurs et les joueurs en ligne, de façon totalement anonyme (un numéro au hasard, rien sur toi), pour suivre la bêta.',
      'Tout est expliqué dans « Confidentialité », sous « Plus » en bas du menu.',
    ],
  },
  {
    version: '0.65.1',
    date: '2026-12-01',
    lignes: [
      'Le chronomètre continue pendant la Vision de jeu et le pile ou face, avec 5 secondes de plus pour décider.',
      'Écran Combat : nouveau bouton « Combat classé » pour trouver directement un adversaire en ligne.',
      'Carrière : touche « Combattre » pour ouvrir l\'écran du choix de ta carte (30 secondes).',
    ],
  },
  {
    version: '0.65.0',
    date: '2026-12-01',
    lignes: [
      'Combat en ligne : si ton adversaire ferme l\'application, le combat continue, le jeu joue à sa place jusqu\'à son retour.',
      'Tu as fermé l\'application en plein combat ? Rouvre-la : après « En attente de synchronisation… », tu reprends directement au tour en cours.',
      'Si le jeu a joué à ta place, une victoire ne rapporte que la moitié des points de classement.',
    ],
  },
  {
    version: '0.64.1',
    date: '2026-12-01',
    lignes: [
      'Jeu plus sûr : le combat en ligne vérifie tout ce que l\'adversaire envoie.',
      '« Remettre la collection à zéro » demande maintenant une vraie confirmation : fini les effacements par erreur.',
      'Jeu ouvert dans deux onglets : l\'un se met en pause pour ne rien perdre de ta progression.',
      'Corrigé : un combat pouvait rester bloqué après « Quitter le combat ? » puis « Continuer ».',
    ],
  },
  {
    version: '0.64.0',
    date: '2026-12-01',
    lignes: [
      'Chronomètres : 30 secondes pour choisir ta carte une fois le combat lancé, 10 secondes par action (20 pour une séquence). Sinon, le jeu choisit pour toi.',
      'Une fois le combat lancé, on ne peut plus le quitter par erreur : seul le bouton « Abandonner » fait sortir.',
      'En solo, touche « Combattre » quand tu es prêt : le chronomètre démarre à ce moment-là.',
      'Seuls les combats classés (« Trouver un adversaire ») comptent au classement : défaite −4, abandon −7 (contre l\'ordinateur : −7 et −10). Les salles entre amis ne comptent plus.',
    ],
  },
  {
    version: '0.63.2',
    date: '2026-12-01',
    lignes: [
      'Écrans de chargement : une phrase à chaque fois, avec des conseils de combat, des astuces et des anecdotes de lutte.',
      'Jamais deux fois la même tant que tu ne les as pas toutes lues !',
      'C\'est la bêta : merci de jouer, et signale le moindre problème dans le jeu ou sur nos réseaux.',
    ],
  },
  {
    version: '0.63.1',
    date: '2026-12-01',
    lignes: ['Calendrier de l\'Avent : le cadeau du jour s\'ouvre maintenant à 6 h du matin (heure de France) et reste 24 h.', 'Jours spéciaux toujours le 5, le 12, le 19 et le 24 décembre.'],
  },
  {
    version: '0.63.0',
    date: '2026-12-01',
    lignes: [
      'Calendrier de l\'Avent : du 1er au 24 décembre, un cadeau t\'attend chaque jour à partir de 6 h du matin (heure de France), pendant 24 h.',
      'Jours spéciaux le 5, le 12, le 19 et le 24 décembre : plusieurs cadeaux le même jour.',
      'La bannière de l\'accueil montre tous les cadeaux du jour et leur statut.',
    ],
  },
  {
    version: '0.62.2',
    date: '2026-12-01',
    lignes: [
      'Pôle Espoir : le lutteur de chaque joueur s\'affiche avec sa photo acceptée dans la liste des membres.',
      'Même chose dans l\'équipe du Championnat par équipe et au moment de choisir tes 5 lutteurs.',
    ],
  },
  {
    version: '0.62.1',
    date: '2026-12-01',
    lignes: [
      'Événements cadeau : la bannière est maintenant sous ton profil, tout le long de l\'événement, avec l\'état de ton cadeau (Chargement, À récupérer, Déjà récupéré).',
      'Dans « Récompenses à ouvrir », le cadeau d\'un événement s\'affiche avec sa bannière.',
    ],
  },
  {
    version: '0.62.0',
    date: '2026-12-01',
    lignes: [
      'Événements cadeau : pendant un événement, une bannière apparaît en bas de l\'accueil avec le cadeau et le temps restant.',
      'Connecte-toi à ton compte pendant l\'événement : le cadeau arrive tout seul (booster, buff, carte, pièces ou jours de Pass), une seule fois.',
      'Suis @wrestlingbattlecard sur Instagram pour ne rater aucun événement !',
    ],
  },
  {
    version: '0.61.2',
    date: '2026-12-01',
    lignes: [
      'Le clan devient le Pôle Espoir : comme dans la vraie lutte, il réunit les lutteurs de plusieurs clubs et envoie les meilleurs représenter la région.',
      'L\'Interclub et la guerre de clan deviennent le Championnat par équipe : chaque membre de l\'équipe y joue sa rencontre de la semaine.',
      'Classement : nouvel onglet « Puissance » dans « Pôles Espoir », les pôles classés par leur puissance.',
    ],
  },
  {
    version: '0.61.1',
    date: '2026-12-01',
    lignes: [
      'Boutique : les achats en euros affichent « Bientôt dispo » ; ils ouvriront au lancement officiel.',
      'En attendant, tout se gagne en jouant : pièces, boosters et même le Pass Lutteur, échangeable contre des pièces.',
      'Puissance du clan : une jauge par palier (seuil et bonus), visible aussi dans Mon Club avec ta propre contribution.',
    ],
  },
  {
    version: '0.61.0',
    date: '2026-12-01',
    lignes: [
      'Mon Club monte maintenant jusqu\'au niveau 50 : tes médailles font la puissance de ton clan.',
      'Puissance du clan : plus elle est grande, plus votre coffre de la semaine est gros (pièces, puis boosters rare et épique).',
      'En guerre de clan, la puissance donne jusqu\'à +5 % à vos lutteurs.',
    ],
  },
  {
    version: '0.60.0',
    date: '2026-12-01',
    lignes: [
      'Ton lutteur a sa propre Carrière (dans « Mon lutteur ») : 12 nations avec lui seul, puis une mini-saison jusqu\'aux Jeux !',
      'Nouveau classement « Progression personnage » : qui ira le plus loin avec son lutteur ?',
      'Accueil plus clair : touche « Modes » pour retrouver tous les modes, rangés par catégorie.',
      'Saison sportive : l\'étape « Terminer la Carrière » est affichée, et le classement montre ta saison, ton palier et tes nations.',
      'Le jeu reste en mode portrait, et le haut de l\'écran n\'est plus caché par l\'heure ou la caméra.',
    ],
  },
  {
    version: '0.59.0',
    date: '2026-12-01',
    lignes: [
      'La Boutique est ouverte dès le début du jeu.',
      'Ma photo : fais glisser ta photo pour la placer dans le cadre de ta carte, et agrandis-la si besoin.',
      'Ta photo validée reste sur ta carte jusqu\'à sa prochaine montée de rareté : Darius te proposera alors une nouvelle photo.',
      'Combat entre amis : la salle garde ses règles, et son responsable peut les changer avant le choix des lutteurs.',
      'Les boutons pour valider restent visibles en bas de l\'écran.',
    ],
  },
  {
    version: '0.58.6',
    date: '2026-12-01',
    lignes: [
      'Bienvenue dans la démo de Wrestling Battle Card ! Tout se gagne en jouant : les paiements en euros ouvriront au lancement officiel.',
      'Moins de fausses alertes « Oups, un problème » sur certains téléphones.',
    ],
  },
  {
    version: '0.58.5',
    date: '2026-11-30',
    lignes: [
      'Ma photo : la 1re photo est ta photo de profil (petits cadres), la 2e celle de ta carte. Une seule photo sert pour les deux.',
      'Si tu as déjà envoyé deux photos, renvoie-les dans le bon ordre pour qu\'elles soient bien placées.',
    ],
  },
  {
    version: '0.58.4',
    date: '2026-11-30',
    lignes: [
      'Ta carte Personnage s\'affiche directement au style dessiné : ses illustrations sont préparées pendant l\'écran de chargement.',
      'Même chose pour la carte de ton adversaire en ligne ou en guerre de clan, préparée avant le combat.',
    ],
  },
  {
    version: '0.58.3',
    date: '2026-11-30',
    lignes: [
      'Ta carte Personnage prend le style dessiné du jeu : couleurs vives, aplats et traits d\'encre, à chaque rareté.',
      'Ta photo aussi, dès l\'envoi (l\'aperçu te montre le résultat) ; les photos déjà acceptées ne changent pas. Les autres cartes du jeu ne changent pas.',
    ],
  },
  {
    version: '0.58.2',
    date: '2026-11-30',
    lignes: [
      'Corrections : le tableau de bord de l\'équipe du jeu s\'affiche correctement.',
      'Les photos envoyées sont vérifiées plus vite.',
    ],
  },
  {
    version: '0.58.1',
    date: '2026-11-30',
    lignes: [
      'Ta photo sur ta carte dès la création de ton lutteur : Darius te la propose tout de suite.',
      'Le bloc « Ma photo » est aussi dans « Mon lutteur » avant la fin du tutoriel.',
    ],
  },
  {
    version: '0.58.0',
    date: '2026-11-30',
    lignes: [
      'Ta photo sur ta carte ! Dans « Mon lutteur », envoie une photo de toi en compétition (compte connecté).',
      'Chaque photo est vérifiée avant d\'apparaître. Refusée ? Darius te dit pourquoi, et tu peux en envoyer une autre.',
      'Acceptée, elle remplace l\'illustration de ta carte à tous les niveaux, et tes adversaires la voient en ligne et en guerre de clan.',
      'À chaque montée de rareté, Darius te raconte une anecdote et te propose une nouvelle photo.',
    ],
  },
  {
    version: '0.57.0',
    date: '2026-11-30',
    lignes: [
      'Ta carte Personnage devient Champion du Monde à la 12e nation battue, pas avant : chaque nation compte jusqu\'au bout.',
      'Pseudos insultants refusés : ils sont bloqués à la création et remplacés par « Coach » chez les autres joueurs.',
    ],
  },
  {
    version: '0.56.0',
    date: '2026-11-30',
    lignes: [
      'Chasse aux créateurs : combien en as-tu trouvé ? Suis les créateurs de lutte, ils partagent leur code !',
      'Relève tous les défis de tous les créateurs dans le mois : une carte Champion du Monde, 2 boosters épiques et le cadre « Chasseur de créateurs ».',
    ],
  },
  {
    version: '0.55.0',
    date: '2026-11-30',
    lignes: [
      'Buffs moins chers : +1 % à 100 pièces, +2 % à 200, +5 % à 450.',
      'Bouton retour pendant un combat : le jeu te demande avant de quitter. En tournoi, un combat quitté ou rechargé compte comme perdu.',
      'Affichage plus propre : cartes entières en combat sur les petits téléphones, noms longs lisibles, puissance de ton lutteur affichée.',
    ],
  },
  {
    version: '0.54.0',
    date: '2026-11-30',
    lignes: [
      'Économie rééquilibrée pour que l\'aventure dure : booster classique à 15 pièces, Mon Club monte toutes les 10 médailles, pass à 1 000 pièces.',
      'Quêtes du jour : un booster rare chaque jour, et un épique la 1re fois de la semaine.',
      'Ton lutteur : la quête de la semaine lui donne aussi un exemplaire (une fois Champion du Monde, pour ses étoiles).',
      'Cocoach Légendaire est un peu moins redoutable en fin d\'histoire. Ce que tu as déjà gagné est gardé.',
    ],
  },
  {
    version: '0.53.0',
    date: '2026-11-30',
    lignes: [
      'À l\'ouverture du jeu, « Bon retour » te dit si ta progression est bien sauvegardée en ligne.',
      'Pas encore connecté ? Crée ton compte en un geste pour ne jamais perdre ta collection.',
    ],
  },
  {
    version: '0.52.1',
    date: '2026-11-30',
    lignes: [
      'Challenge ton Créateur : un bouton par créateur pour aller voir son Instagram.',
      'Correction : la bulle « Quête réussie » ne recouvre plus tout l\'écran.',
    ],
  },
  {
    version: '0.52.0',
    date: '2026-11-30',
    lignes: [
      'Jeu plus sûr pour la bêta : clans, classements et guerre de clan mieux protégés contre la triche.',
      'Corrections : tournoi avec Mon Club vide, bulle de quête qui cachait le booster (elle s\'affiche maintenant en haut), 4e action de ton lutteur retrouvée après un rechargement.',
      'Recherche en ligne : sans réseau, tu affrontes l\'ordinateur après 30 secondes comme prévu.',
      'Dialogues de Darius et Cocoach retouchés pour une histoire plus cohérente.',
    ],
  },
  {
    version: '0.51.1',
    date: '2026-11-30',
    lignes: [
      'Nouveau créateur : Malik ! Tape son code MALIK dans « Code créateur » et relève ses 4 défis.',
      'Sa carte Champion du Monde a ses propres illustrations.',
    ],
  },
  {
    version: '0.51.0',
    date: '2026-11-30',
    lignes: [
      'Ton lutteur redevient plus fort : choisis librement ses actions parmi les 15 actions ordinaires, sans baisse de ses chiffres.',
      'Guerre de clan : face à l\'équipe de l\'ordinateur, tes adversaires reçoivent un bonus selon le niveau de ton équipe (affiché en haut). Les créateurs restent les boss du mois.',
      'Nouveau fond d\'écran pour Mon lutteur : ton lutteur sous les drapeaux des 12 nations.',
    ],
  },
  {
    version: '0.50.0',
    date: '2026-11-30',
    lignes: [
      'Les actions de Champion du Monde sont réservées aux Champions du Monde : ton lutteur ne peut plus les prendre.',
      'Buffs rééquilibrés : +1, +2 et +5 % (maximum 5 % par carte). Ceux que tu avais sont convertis automatiquement.',
      'Ton clan s\'ouvre maintenant depuis Mon Club. Dans Social, la section Clan sert à en trouver ou en créer un.',
    ],
  },
  {
    version: '0.49.0',
    date: '2026-11-30',
    lignes: [
      'Guerre de clan plus juste : le serveur vérifie chaque duel, impossible de tricher sur le score.',
      'Onze lutteurs changent de nom (Cem Toprakel, Moussa Darsané…) et des illustrations sont plus nettes.',
      'Combat entre amis : deux appuis trop rapides ne causent plus de faux message de désaccord.',
    ],
  },
  {
    version: '0.48.3',
    date: '2026-11-30',
    lignes: [
      'Nouvelle adresse de contact du jeu : WrestlingBatleCard@gmail.com (idées, bugs, questions sur un achat).',
      'Elle s\'affiche dans les mentions légales, les conditions de vente et la page de confidentialité.',
    ],
  },
  {
    version: '0.48.2',
    date: '2026-11-30',
    lignes: [
      'Après un achat : fenêtre « Achat réussi ! », pluie de pièces, compteur qui défile et résumé de ce que tu as acheté.',
      'Le « ! » des quêtes du jour ne s\'affiche plus que s\'il y a du nouveau : une quête réussie ou les nouvelles quêtes du jour.',
    ],
  },
  {
    version: '0.48.1',
    date: '2026-11-30',
    lignes: [
      'L\'accueil tient sur un seul écran : plus besoin de défiler, quelle que soit la taille de ton téléphone.',
      'Un combat à reprendre, des récompenses à ouvrir ou ton compte à créer : le message s\'affiche en bas de l\'accueil, juste au-dessus des onglets.',
    ],
  },
  {
    version: '0.48.0',
    date: '2026-11-30',
    lignes: [
      'Classement des clans : nouvel onglet « Clans » dans Classement (cette semaine, semaine dernière, ce mois-ci).',
      'Fin du mois : cartes Champion du Monde, carte légendaire, boosters et pièces pour les 10 meilleurs clans.',
      'Dernière semaine du mois : tous les clans affrontent l\'équipe des créateurs !',
      'Nouvel onglet « Infos » dans ton clan : tout le fonctionnement des clans expliqué.',
    ],
  },
  {
    version: '0.47.0',
    date: '2026-11-30',
    lignes: [
      'Guerre de clan : inscris ton lutteur à l\'Interclub de ton clan le lundi ou le mardi (10 places, le Coach choisit).',
      'De mercredi à dimanche midi, chaque membre de l\'Interclub joue sa guerre : 5 duels, des points pour le clan.',
      'Dimanche midi : classement des clans, 50 pièces et un booster rare par participant, des boosters épiques pour les meilleurs.',
    ],
  },
  {
    version: '0.46.0',
    date: '2026-11-30',
    lignes: [
      'Nouveaux décors : chaque section du jeu a sa propre illustration (Carrière, Histoire, Tournois, Saison, Clan…).',
      'Darius t\'accueille dans la salle d\'entraînement, et la Saison devient une carte au trésor de l\'Interclub aux Jeux.',
    ],
  },
  {
    version: '0.45.0',
    date: '2026-11-30',
    lignes: [
      'Chat du clan (15 ans et plus) : discute avec ton clan, propose tes doubles en transfert, signale un message gênant.',
      'Les clans fonctionnent maintenant pour de vrai : crée le tien ou rejoins celui de tes amis depuis Social.',
    ],
  },
  {
    version: '0.44.0',
    date: '2026-11-29',
    lignes: [
      'Nouveaux clans (dans Social) : crée le tien ou rejoins celui de tes amis, jusqu\'à 30 coachs. Il faut un compte et ton lutteur.',
      'La Boutique a sa propre page, et Social ne garde que tes amis. Tes pièces restent visibles en haut quand tu fais défiler.',
      'Transfert entre amis : tes doubles se trient, le bouton reste en bas, et une page compare les deux cartes avant d\'accepter.',
      'Combat plus clair : bonus en petites pastilles (touche-les pour leur effet), insignes plus discrets, illustration plus grande.',
      'Nouveaux emblèmes des divisions, et tes buffs se voient directement sur tes cartes dans la Collection.',
    ],
  },
  {
    version: '0.43.1',
    date: '2026-11-29',
    lignes: [
      'Nouvelle icône pour ton lutteur sur l\'accueil : elle passe du bleu au rouge quand tu as réussi les trois quarts de ses quêtes.',
      'Nouvelles icônes pour les buffs +3, +6 et +15 %, dans la boutique et sur tes cartes.',
    ],
  },
  {
    version: '0.43.0',
    date: '2026-11-29',
    lignes: [
      'Crée ton propre lutteur avec Darius : son apparence, sa nation et ses actions. Il porte ton nom !',
      'Nouvel écran « Mon lutteur » : 25 quêtes rien qu\'à lui, des quêtes du jour et de la semaine.',
      'Bats une nation entière avec lui en Carrière pour gagner des exemplaires de sa carte et le faire monter jusqu\'à Champion du Monde.',
      'Nouveaux buffs (+3, +6, +15 %) : gagne-les avec ton lutteur ou achète-les dans la boutique, puis pose-les sur tes cartes (contre l\'ordinateur seulement).',
      'Ton lutteur se joue aussi en ligne, contre tes amis et en classement.',
    ],
  },
  {
    version: '0.42.0',
    date: '2026-11-29',
    lignes: [
      'Fusion animée : ta carte s\'illumine et se transforme sous tes yeux, avec sa nouvelle illustration.',
      'Personnalise tes cartes : dans la collection, touche une carte et choisis son illustration parmi celles que tu as débloquées en fusionnant.',
      'Ton adversaire voit aussi l\'illustration que tu as choisie en combat entre amis.',
      'Collection mieux rangée : dans chaque section, tes cartes vont de la plus puissante à la moins puissante.',
    ],
  },
  {
    version: '0.41.0',
    date: '2026-11-29',
    lignes: [
      'Les combats sont illustrés : chaque action, tombé, sprawl ou passivité a son image, avec l\'arbitre.',
      'Un tour se raconte étape par étape : l\'attaque réussie et ses points, puis la tentative de tombé. Touche l\'image pour passer à la suite.',
      'Des insignes s\'affichent sur l\'image : attaque spéciale (réussie ou ratée), combos et Vision de jeu.',
      'L\'initiative s\'appelle maintenant la Vision de jeu.',
    ],
  },
  {
    version: '0.40.0',
    date: '2026-11-29',
    lignes: [
      'La boutique propose des paquets de pièces, avec jusqu\'à 30 % offerts sur les gros paquets.',
      'Le Pass Lutteur s\'achète aussi en euros, jusqu\'à la fin de la saison.',
      'Paiement sécurisé par Stripe (carte, Apple Pay, Google Pay) : il faut un compte, pour ne jamais perdre ton achat.',
    ],
  },
  {
    version: '0.39.0',
    date: '2026-11-29',
    lignes: [
      'Nouveau : le Pass Lutteur ! Chaque mois, gagne des points en combattant et monte les 30 paliers.',
      'Une rangée de récompenses gratuites pour tout le monde : pièces, boosters, et un booster épique au palier 30.',
      'Avec le pass : une récompense à chaque palier, 3 quêtes du jour en plus et 3 quêtes de la semaine. Il s\'achète aussi avec 500 pièces !',
      'Touche l\'icône du pass à côté de ton pseudo sur l\'accueil pour voir ta progression.',
    ],
  },
  {
    version: '0.38.0',
    date: '2026-11-29',
    lignes: [
      'Les cadeaux de l\'équipe du jeu (pièces, jours de pass) arrivent directement sur ton compte : une bulle te prévient.',
      'Ton profil affiche ton pass mensuel quand tu en as un.',
    ],
  },
  {
    version: '0.37.4',
    date: '2026-11-29',
    lignes: [
      'Un petit guide t\'aide si la connexion avec Google bloque sur ton téléphone.',
      'Déjà un compte ? Récupère ta progression à tout moment, depuis l\'accueil ou ton profil.',
      'Nouveau dans ton profil : « Changer de compte », et « Recharger ma progression » si elle n\'a pas pu se charger.',
    ],
  },
  {
    version: '0.37.3',
    date: '2026-11-29',
    lignes: [
      'Correction : les boutons « Suite » et « Passer » des dialogues étaient cachés par la barre du bas, et on restait bloqué.',
      'Les fenêtres et les annonces passent aussi au-dessus de la barre du bas.',
    ],
  },
  {
    version: '0.37.2',
    date: '2026-11-29',
    lignes: [
      'Ta sauvegarde est mieux protégée : si elle est abîmée, une copie est gardée et le jeu tente de la reprendre.',
      'Créer un compte demande d\'avoir 15 ans ou plus, ou l\'accord d\'un parent.',
      'L\'écran Confidentialité explique mieux par où passent les combats entre amis.',
      'L\'écran de chargement s\'affiche aussi avant chaque combat, au lancement d\'un tournoi et pendant la recherche d\'un adversaire en ligne.',
    ],
  },
  {
    version: '0.37.1',
    date: '2026-11-29',
    lignes: [
      'Les outils de test réservés à l\'équipe du jeu ne sont plus accessibles aux joueurs.',
      'Les classements en ligne sont ainsi mieux protégés contre la triche.',
      'Nouveau logo : « Wrestling Battle Card » en toutes lettres sur l\'écusson de champion.',
    ],
  },
  {
    version: '0.37.0',
    date: '2026-11-29',
    lignes: [
      'Nouveau logo WBC : installe le jeu sur ton écran d\'accueil pour voir la nouvelle icône.',
      'Un écran de chargement à chaque ouverture : Quentin célèbre sa victoire devant la foule.',
      'Quand tu partages le lien du jeu, une nouvelle image apparaît avec le logo et des cartes peintes.',
    ],
  },
  {
    version: '0.36.0',
    date: '2026-11-29',
    lignes: [
      'La collection mondiale est illustrée : les 120 lutteurs des 12 délégations ont maintenant leurs vraies illustrations.',
      'Nouvelles illustrations pour la Géorgie, l\'Azerbaïdjan, la Turquie, l\'Ouzbékistan, le Kazakhstan, le Kirghizistan, l\'Afrique et l\'Europe.',
      'Ces 80 lutteurs changent de nom, mais restent les mêmes cartes : ta collection, tes niveaux et tes fusions sont gardés.',
    ],
  },
  {
    version: '0.35.1',
    date: '2026-11-29',
    lignes: [
      'Accueil : touche ton niveau pour voir combien de médailles il te manque, et ton pseudo pour ouvrir ton profil.',
      'Deux nouveaux boutons sur l\'accueil : ton Classement par division et Challenge ton Créateur.',
      'Le bouton Cadeau récupère directement ta récompense du jour, et l\'ancien menu sous l\'accueil disparaît.',
      'L\'état de la sauvegarde de ton compte est maintenant dans ton profil.',
    ],
  },
  {
    version: '0.35.0',
    date: '2026-11-29',
    lignes: [
      'Nouveau look complet : des cartes peintes avec cadre de rareté et médaillon de puissance ; les Champions du Monde gagnent 4 styles décorés à débloquer.',
      'Un nouvel accueil façon arène : ta carte vedette au centre et un gros bouton LUTTER.',
      'Combats façon télé : tableau de marque, cartes d\'action en couleur, et l\'arbitre qui siffle chaque période et lève le bras du vainqueur.',
      'Boosters en vrais sachets, ouverture carte par carte, et une barre de fusion sous chaque carte de ta collection.',
      'Dans la boutique : une offre du jour à −20 % et 3 cartes du jour à acheter à l\'unité.',
    ],
  },
  {
    version: '0.34.0',
    date: '2026-11-29',
    lignes: [
      'Nouveau look, première étape : couleurs d\'arène, gros boutons en relief et nouvelles icônes.',
      'Une barre d\'onglets en bas de l\'écran : Boutique, Collection, Combat, Club et Social, toujours à portée de pouce.',
      'La monnaie s\'appelle maintenant les pièces, et le dernier palier de la saison s\'appelle Les Jeux.',
    ],
  },
  {
    version: '0.33.1',
    date: '2026-11-28',
    lignes: [
      'Équilibrage de la fusion : chaque niveau gagné donne maintenant +3 % aux stats (+6 % pour le 4e), au lieu de +5 % (+10 %).',
      'Une carte montée par fusion reste récompensée (actions débloquées, stats en plus), sans écraser les cartes qui ont ce niveau de base.',
    ],
  },
  {
    version: '0.33.0',
    date: '2026-11-28',
    lignes: [
      'Combat auto repensé : seulement en Carrière et en tournoi, contre un lutteur déjà battu à la main. Une défaite en auto le bloque jusqu\'à ta prochaine victoire à la main, et 5 combats auto par jour au plus avec le même duo.',
      'Chaque adversaire battu revient plus fort : +2 % d\'endurance et de force par victoire, jusqu\'à +40 %. Sa carte et ses stats sont affichées avant le combat.',
      'Ta Carrière recommence à chaque nouvelle saison, nations remélangées. Il faut la finir pour accéder aux Jeux Olympiques (ou aux championnats du monde).',
      'En tournoi, tu joues avec les lutteurs de Mon Club. Fusion plus compacte avec « Tout fusionner », et la dernière action reste visible avant la fin d\'une période.',
      'Corrections : retour bloqué après une recherche en ligne, cartes mal centrées, ancien pseudo en double au classement, étoile de fusion à confirmer, texte « Touche l\'écran » qui cachait le bas des cartes à l\'ouverture des boosters.',
    ],
  },
  {
    version: '0.32.0',
    date: '2026-11-28',
    lignes: [
      'La Russie, le Japon et l\'Iran ont leurs illustrations officielles : 30 lutteurs de plus, avec une image différente pour chaque niveau de rareté.',
      'Ces 30 lutteurs prennent leurs noms définitifs (Ivan Kotov, Takeshi Kurogane, Kian Rostavari…). Tes cartes, fusions et étoiles restent les mêmes.',
      '40 lutteurs sur 120 sont maintenant illustrés. Les autres nations arrivent bientôt.',
    ],
  },
  {
    version: '0.31.4',
    date: '2026-11-28',
    lignes: [
      'Correction du mode histoire : la quête « Réussir une quête du jour » est validée tout de suite si tu as déjà réussi une quête du jour.',
      'Plus besoin d\'attendre le lendemain : ouvre le menu et ta récompense t\'attend.',
    ],
  },
  {
    version: '0.31.3',
    date: '2026-11-28',
    lignes: [
      'Challenge ton Créateur : touche la flèche d\'un créateur pour réduire ses défis à sa carte et son nom.',
      'Pratique quand tu suis plusieurs créateurs : la page reste lisible.',
      'Le bouton 🃏 à côté d\'un créateur montre sa carte en grand.',
    ],
  },
  {
    version: '0.31.2',
    date: '2026-11-28',
    lignes: [
      'La carte créateur de Cocoach a son illustration officielle, en tenue de l\'équipe de France.',
      'Son visage apparaît aussi dans les petits portraits ronds et les face-à-face.',
    ],
  },
  {
    version: '0.31.1',
    date: '2026-11-28',
    lignes: [
      'Correction : se connecter avec Google sur un nouvel appareil ramène bien ta collection (avant, le message « Connexion impossible » s\'affichait).',
      'Si ta collection ne se charge pas, un bouton « Réessayer » apparaît.',
    ],
  },
  {
    version: '0.31.0',
    date: '2026-11-28',
    lignes: [
      'Nouveau : ton profil ! Touche ton pseudo en haut de l\'accueil pour voir ton compte, tes statistiques, ton pays et ton créateur soutenu, ou changer de pseudo.',
      'Sur un nouvel appareil, le bouton « J\'ai déjà un compte » te rend ta collection et ta progression en un instant.',
      'Sur iPhone, joue depuis l\'icône de l\'écran d\'accueil et crée un compte : ta collection ne se perdra plus.',
    ],
  },
  {
    version: '0.30.0',
    date: '2026-11-28',
    lignes: [
      'Au choix du lutteur, filtre tes cartes par rareté : Commune, Rare, Épique, Légendaire ou Champion.',
      'Nouveau : la puissance ⚡ de chaque lutteur, calculée par l\'ordinateur sur des centaines de combats simulés. Trie tes lutteurs du plus puissant au moins puissant.',
      'Ces filtres sont sur tous les écrans de choix : Carrière, Entraînement, défis, tournois, saison et combats en ligne.',
    ],
  },
  {
    version: '0.29.0',
    date: '2026-11-28',
    lignes: [
      'La carte du créateur Quentin a son illustration manga officielle.',
      'Christophe a un nouveau portrait pour les petits cadres et les face-à-face.',
    ],
  },
  {
    version: '0.28.0',
    date: '2026-11-28',
    lignes: [
      'Les cartes des créateurs Tengiz, Resul et Christophe ont leur illustration manga officielle.',
      'Leur visage apparaît aussi dans les petits portraits ronds et les face-à-face.',
    ],
  },
  {
    version: '0.27.0',
    date: '2026-11-28',
    lignes: [
      'Nouveau : « 🎯 Challenge ton Créateur » ! Entre le code d\'un créateur de contenu lutte et relève ses 4 défis.',
      'Essaie avec le code COCOACH : bats Cocoach pour gagner sa carte de créateur.',
      'Chaque mois, de nouveaux défis, et une division Challenge avec des récompenses et le badge 🎯 Challenger pour le Top 10.',
    ],
  },
  {
    version: '0.26.0',
    date: '2026-11-28',
    lignes: [
      'Les 10 lutteurs des USA ont leurs illustrations officielles : une image différente pour chaque niveau de rareté, de la Commune au Champion du Monde.',
      'Les lutteurs américains prennent leurs noms définitifs (Marcus Stonewell, Tucker Holloway, Darren Westford…). Tes cartes, fusions et étoiles restent les mêmes.',
      'Darius, ton mentor, a un nouveau visage et 7 expressions dans les dialogues. Sa carte secrète Champion du Monde a sa nouvelle illustration.',
      'Les petits portraits ronds montrent maintenant le visage des lutteurs illustrés, plus lisible sur téléphone.',
    ],
  },
  {
    version: '0.25.0',
    date: '2026-11-28',
    lignes: [
      'Nouveau : « ⚡ Trouver un adversaire » dans Combat entre amis. Affronte un joueur en ligne de ta division, sans code !',
      'Personne après 30 secondes ? Tu affrontes l\'ordinateur, et ça compte à moitié pour ta division en ligne.',
      'Un adversaire t\'a plu ? Ajoute-le en ami à la fin du combat.',
    ],
  },
  {
    version: '0.24.0',
    date: '2026-11-28',
    lignes: [
      'Nouveau combo « Feinte et contre » (+2 points) ; deux défenses face à face : rien ne se passe.',
      'À chaque nouvelle période, l\'arbitre siffle le départ entre les deux lutteurs.',
      '« 💨 Plus frais » : quand tu as 2 fois plus d\'endurance que ton adversaire, un badge l\'annonce (ton action passe dans un duel de même famille).',
      'Sous chaque duel, on comprend qui a marqué et pourquoi, même quand les deux lutteurs marquent.',
      'Donner ton avis : le message dit maintenant la vraie raison si l\'envoi est refusé.',
    ],
  },
  {
    version: '0.23.0',
    date: '2026-11-28',
    lignes: [
      'Si tu as accepté les statistiques anonymes, elles nous aident maintenant aussi à repérer les quêtes où les joueurs bloquent, pour les améliorer.',
      'Rien de personnel n\'est envoyé : tout est décrit dans « Plus » → « Confidentialité », et tu peux changer d\'avis à tout moment.',
    ],
  },
  {
    version: '0.22.0',
    date: '2026-11-28',
    lignes: [
      'Après chaque combat, ton prochain objectif s\'affiche, avec un bouton pour y aller.',
      'Quand tu réussis une quête, la bulle t\'annonce déjà la suivante.',
    ],
  },
  {
    version: '0.21.0',
    date: '2026-11-28',
    lignes: [
      'Menu : ton objectif du mode histoire passe en premier, juste sous ton nom.',
      'Nouveaux joueurs : un menu plus simple au tout début (Combat et Collection).',
    ],
  },
  {
    version: '0.20.0',
    date: '2026-11-28',
    lignes: [
      'Nouveau : le défi du créateur ! Dans Social, défie la carte de chaque créateur dont tu as entré le code (ordinateur fort).',
      'Chaque mois, une victoire te rapporte un exemplaire de sa carte et un booster épique.',
      'La première fois, tu gagnes aussi son cadre « Créateur », à poser sur la carte de ton choix.',
    ],
  },
  {
    version: '0.19.0',
    date: '2026-11-28',
    lignes: [
      'Trois classements : 🌐 En ligne, 🤖 Ordinateur fort et 🏅 Saison sportive (Tous, Amis ou Pays).',
      'Ta division ne monte plus qu\'avec les combats en ligne : victoire +25, défaite −15. Chaque mois, tout le monde repart en Bronze.',
      'Les victoires contre l\'ordinateur fort (en jouant toi-même) et ta saison sportive comptent pour toujours.',
      'Mode histoire : une quête passée reste à réussir, avec sa récompense.',
    ],
  },
  {
    version: '0.18.0',
    date: '2026-11-28',
    lignes: [
      'Nouveau mode histoire : 33 quêtes au lieu de 18, dans l\'ordre où tu découvres le jeu.',
      '★ Les quêtes principales te font avancer (Carrière, tournois, divisions, Mon Club, Cocoach) ; les quêtes secondaires te font découvrir chaque fonction.',
      'Plus de récompenses : $, boosters rares et épiques, et deux cartes légendaires.',
      'Tu joues seul ? Les quêtes qui demandent un ami peuvent être passées.',
      'Déjà avancé ? Tu reprends à la bonne quête, et tes menus restent ouverts.',
    ],
  },
  {
    version: '0.17.0',
    date: '2026-11-28',
    lignes: [
      'Fusions : plus une carte est commune, plus il faut d\'exemplaires. Commune → Rare : 5, Rare → Épique : 4, Épique → Légendaire : 3, Légendaire → Champion du Monde : 2.',
      'Étoiles des Champions du Monde : 2 doubles suffisent maintenant (au lieu de 5).',
      'Collection : touche une carte grisée pour la voir en entier et savoir où l\'obtenir.',
      'Histoire : la 1re étape est maintenant « Gagner un combat en Carrière ».',
    ],
  },
  {
    version: '0.16.0',
    date: '2026-11-28',
    lignes: [
      'Nouveau : les codes créateurs ! Entre le code d\'un créateur de contenu lutte (Social, ou « Plus » → « Code créateur »).',
      'Chaque code te donne la carte Champion du Monde du créateur et un booster épique. Collectionne-les tous !',
    ],
  },
  {
    version: '0.15.0',
    date: '2026-11-28',
    lignes: [
      'Nouveau : le booster épique ! 8 cartes, dont au moins 1 épique et 3 rares. En boutique pour 63 $.',
      'Gagne-le aussi en réussissant tes 3 quêtes du jour, en battant une nation en Carrière ou en remportant un tournoi.',
    ],
  },
  {
    version: '0.14.0',
    date: '2026-11-28',
    lignes: [
      'Nouveau : la saison classée ! Monte de 🥉 Bronze à 👑 Maître : chaque victoire remplit ta barre de division, une défaite en ligne la fait un peu baisser.',
      'Une saison dure un mois. À la fin : des boosters selon ta division (jusqu\'à une carte légendaire en Maître) et un cadre de saison à poser sur ta carte préférée.',
      'Le 1er du mois, tu gardes ta division : seule ta barre repart de zéro.',
    ],
  },
  {
    version: '0.13.0',
    date: '2026-11-28',
    lignes: [
      'Combats plus lisibles : la case de chaque action se colore selon son résultat (réussie, ratée, combo, contrée, défendue…).',
      'Fin de période : une PAUSE annonce le score, les périodes gagnées et la meilleure prise. Fin du combat : l\'arbitre lève le bras du vainqueur !',
      'Nouvelle règle : tes actions commencent à rater sous la moitié de ton endurance max (le repère sur la barre), au lieu de 50 pour tout le monde. Les cartes ont été rééquilibrées.',
    ],
  },
  {
    version: '0.12.0',
    date: '2026-11-28',
    lignes: [
      'Grand rééquilibrage des cartes : chaque lutteur est maintenant aussi bon contre un débutant que contre un bon joueur.',
      'Défenseurs « grande réserve d\'énergie » : une Feinte à la place de l\'Attaque, un peu moins d\'endurance.',
      'Explosifs : l\'Attaque à la place de la Double jambe, qui devient leur première action débloquée. Techniciens « feintes et ceintures » et Contre-attaquants patients retouchés aussi.',
      'Si tu avais composé ton propre deck avec une action retirée, cette carte reprend son deck de départ : pense à le refaire dans la Collection.',
    ],
  },
  {
    version: '0.11.0',
    date: '2026-11-28',
    lignes: [
      'Nouveau : les notifications ! Reçois un rappel quand ta récompense du jour est prête, et les grandes nouveautés du jeu.',
      'Active-les ou coupe-les quand tu veux : « Plus » → « Notifications ».',
      'Sur iPhone, installe d\'abord le jeu sur ton écran d\'accueil pour pouvoir les recevoir.',
    ],
  },
  {
    version: '0.10.0',
    date: '2026-11-27',
    lignes: [
      'Nouveau : la Récompense du jour ! Reviens chaque jour pour remplir ton calendrier de 7 jours : des $, des boosters, et un booster rare le 7e jour.',
      'Un jour manqué ne fait rien perdre : tu reprends où tu en étais.',
      'Absent depuis une semaine ? Darius t\'attend avec un booster rare pour ton retour.',
    ],
  },
  {
    version: '0.9.0',
    date: '2026-11-27',
    lignes: [
      'Le jeu a maintenant du son : prises, points, tombé, victoire, ouverture de booster et cartes rares !',
      'Sur Android, le téléphone vibre aussi quand tu marques, quand tu encaisses, au tombé et pour les cartes rares.',
      'Coupe le son d\'un geste avec le bouton 🔊 en combat, ou règle son, volume et vibrations dans « Plus » → « Son et vibrations ».',
    ],
  },
  {
    version: '0.8.0',
    date: '2026-11-27',
    lignes: [
      'Nouveau : invite tes amis ! Bouton « Inviter un ami » dans Social, dans le Classement (onglet Amis) et sous « Plus ».',
      'Ton ami reçoit un booster rare de bienvenue, et toi un booster rare dès qu\'il crée son compte. Au 3e ami : une carte légendaire en bonus !',
      'Vous devenez amis automatiquement : mesure-toi à eux dans le classement Amis.',
    ],
  },
  {
    version: '0.7.0',
    date: '2026-11-27',
    lignes: [
      'Nouveau : le Classement du mois ! Chaque victoire rapporte des points, avec des boosters pour les paliers Bronze, Argent, Or et le Top 10.',
      'Crée ton compte (bouton « Mon compte » sous ton pseudo) : ta collection est sauvegardée en ligne et tu la retrouves sur tous tes appareils.',
      'Partage tes plus beaux moments (tombé, carte légendaire, nation battue…) avec le bouton « Partager ».',
      'Darius devient ton coach, Cocoach ton rival… et deux cartes secrètes sont à débloquer !',
      'Tutoriels guidés, menu plus simple au début, et le jeu se met maintenant à jour tout seul.',
    ],
  },
  {
    version: '0.6.0',
    date: '2026-11-26',
    lignes: [
      'Bienvenue dans la bêta de Wrestling Battle Card ! Merci de tester le jeu.',
      'Installe le jeu sur ton téléphone : bouton « Installer le jeu », sous « Plus » en bas du menu.',
      'Sauvegarde ta collection : bouton « Ma sauvegarde », sous « Plus » en bas du menu, pour la retrouver si tu changes de téléphone.',
      'Les cartes sont encore dessinées provisoirement : les illustrations arrivent bientôt.',
    ],
  },
];
