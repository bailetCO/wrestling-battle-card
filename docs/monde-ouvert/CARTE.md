# Carte du jeu : chaque section → sa place dans le monde

Tenue à jour à chaque étape (dernière mise à jour : 8 décembre 2026, finitions de l'étape B).
À relire avant chaque étape : ce qu'on code doit rester cohérent avec elle.

Légende : **Relié** = on y accède depuis un lieu du monde. **Menus** = seulement par le bouton « ☰ Menus »
(provisoire, jusqu'au sac à dos de l'étape E). **Prévu** = place décidée, pas encore construite.

## Île principale (construite, en volumes simples)

| Lieu du monde | Élément | Section du jeu (adresse) | État |
|---|---|---|---|
| Partout | Objectif en haut de l'écran | Le conseil de Darius, en une ligne ; un appui l'ouvre | Fait |
| Partout | Compteur de pièces, sous l'objectif | Toujours visible ; les pièces gagnées volent vers lui | Fait (B2) |
| Place | Tableau des quêtes | Quêtes du jour (`#quetes`) | Relié |
| Place | Boîte aux lettres | Cadeau du jour (pris sur place, la boîte s'ouvre) | Relié ; alerte quand il attend |
| Place | Kiosque du Pass | Pass Lutteur (`#pass`) | Relié |
| Place | Personnage du Défi du jour | Défi du jour : il porte le nom de l'adversaire du jour, annonce le défi et le lance (combat en plein écran) | Relié (B2) ; alerte tant que le défi n'est pas tenté |
| Place | JARVIS en hologramme | Signaler un problème ; Aide et support (`#support`) | Relié (B2) |
| Partout | La montre connectée (rond sous la mini-carte) | Remise par Darius à l'arrivée ; messages des personnages, but du moment, « Y aller » (flèche vers le lieu) | Fait (10/12/2026) |
| Partout | Bouton rond de JARVIS | N'apparaît que joueur inactif, à gauche du rond de la montre ; une flèche montre alors l'alerte la plus proche | Fait |
| Place | Le facteur | Inviter un ami (parrainage) | Relié (B2) |
| Place | Port | Bateaux vers les autres îles | Prévu (étape E) |
| Place | École des lutteurs | Règles du jeu et tutoriels, avec les coachs Eric, Tony, David et Resul | Prévu (prochaine étape) |
| Maison du club | Bureau du club | Mon club (`#club`) | Relié |
| Maison du club | Tapis de l'équipe | Mon équipe seulement (`#collection`, partie Mon équipe) | Relié (B2) |
| Maison du club | Tableau du club | Paliers du club (`#club`, partie Paliers) | Relié (B2) |
| Maison du club | Darius | Dialogue + conseil du moment | Relié |
| Maison du lutteur | Miroir | Mon lutteur (`#personnage`) | Relié |
| Maison du lutteur | Bureau | Mon profil (`#profil`) ; Mon compte et ma sauvegarde | Relié (B2) |
| Maison du lutteur | Tiroir des réglages | Son et vibrations ; Notifications | Relié |
| Maison du lutteur | Carnet de route | Mode histoire (`#histoire`) | Relié ; carte au trésor à l'étape C |
| Maison du lutteur | Appareil photo | Ma photo (`#photo`) | Relié (B2) |
| Maison du lutteur | Journal | Les dernières nouveautés ; Mentions légales (`#legal`) | Relié (B2) |
| Boutique | Boosters (marchand) | Boutique : Boosters ; Légendaires en Champion | Relié (B3) |
| Boutique | Objets et buffs (marchand) | Boutique : Objets ; Buffs | Relié (B3) |
| Boutique | Offres et pièces (marchand) | Boutique : Offre du jour ; Pièces (achats en euros coupés dans l'aperçu) | Relié (B3) |
| Boutique | Mercato saisonnier (marchand) | Un double de la collection la plus récente (Noël) contre une carte Classique au même niveau, un échange par jour | Fait (08/12) |
| Boutique | Stand d'événement (marchand) | Marché de Noël, Stand Nemea : seulement pendant l'événement | Relié (B3) |
| Vestiaire | Casiers | Collection entière (`#collection`) | Relié |
| Vestiaire | Coffre des récompenses | Récompenses à ouvrir, sur place | Relié ; alerte (aussi sur la porte du Vestiaire) |
| Vestiaire | Le gardien | Mon équipe ; Ma collection | Relié (B3) ; « Mes objets » à l'étape C |
| Forge | Enclume | Fusion des cartes (`#fusion`) | Relié ; coach vétéran plus tard |
| Forge | Le forgeron | Dialogue seul | Relié ; sans image |
| Forge | Tony, le forgeron | Fusion d'objets (nouveau) | Codé le 8 décembre |

## Autres îles (prévues, étape E)

| Île | Sections du jeu | État |
|---|---|---|
| Île Montagne | Entraînement (`#combat`, `#rapide`), Pôle Espoir (`#clan`), dojos des coachs | Menus |
| Île Compétition | Tournois (`#tournois`), D1 / Championnat (`#championnat`), combat classé et Classement (`#classement`), Saison sportive (`#saison`) | Codé le 8 décembre |
| Île Sociale | Combat entre amis (`#amis`), chat et Social (`#social`), Challenge ton Créateur (`#challenges`) | Codé le 8 décembre |
| Route des Nations | Carrière (`#arene`), 12 îlots, un Champion par nation | Chemin et Cocoach codés le 8 décembre |
| Île du Sable | Lutte sur sable (nouveau) | Pont, panneau « Arrive bientôt » et Christophe : codé le 8 décembre |
| Île d'événement | Tournoi de Noël (`#tournoi-noel`), Nemea, marché de Noël, Yalouz | Codé le 8 décembre |

## Pas encore de place décidée

- Règles du jeu et tutoriels (`#regles`, `#tutoriel`) : un bâtiment à créer, **l'École des lutteurs**, avec plusieurs
  professeurs répartis dans le bâtiment, un par tutoriel (Corentin, 8 décembre). Sur l'**Île principale** ;
  prévu à l'étape B (après B3).
- Tableau de bord de l'administrateur (`#tableau`) : restera sans doute hors du monde.

## Ce qui prend tout l'écran (hors fenêtre)

- Les combats (tous les modes), le tutoriel, les combats en ligne : plein écran tant que les combats ne sont
  pas en 3D (Corentin, 7 décembre 2026). Retour au monde au même endroit ensuite.

## Alertes (demande de Corentin, 7 décembre)

Une animation doit prévenir le joueur partout où quelque chose l'attend : récompense, cadeau du jour, événement,
quête, tâche, tournoi, combat en cours.
- Fait : cadeau du jour (Boîte aux lettres), récompenses à ouvrir (Coffre, et porte du Vestiaire), Défi du jour
  renouvelé (son personnage). Règle :
  `alertesMonde` (`src/moteur/monde.ts`).
- À faire, lieu par lieu, quand ils existent : quête du jour réussie (Tableau des quêtes), quête d'histoire (Carnet
  de route), palier du Pass (Kiosque), tournoi ou championnat en cours (Île Compétition), Défi du jour renouvelé
  (son personnage), événement (île ou marchand d'événement).

## Décisions prises (Corentin, 7 décembre)

- La petite fenêtre remplace la bulle : elle apparaît toute seule devant un élément et sert à lancer ou non
  l'interaction (une section, ou le choix entre plusieurs sections). La bulle ne reste que pour Entrer et Sortir.
- Boîte aux lettres = cadeau du jour ; Coffre du Vestiaire = récompenses à ouvrir.
- Tapis de l'équipe = Mon équipe seulement ; Casiers = Collection (à faire à l'étape B).
- Il faudra générer beaucoup d'images et d'objets pour l'habillage du monde (prompts en page « Pièces à joindre »).

## Récompenses (Corentin, 8 décembre)

- Une récompense ou un booster s'ouvre **par-dessus le monde**, qui reste visible derrière ; le personnage est figé
  tant que le joueur ne l'a pas ouverte. Fait : cadeau du jour (Boîte aux lettres), Coffre du Vestiaire.
- Les récompenses gagnées ailleurs (fin de combat, quêtes, club…) vont au Coffre, signalé par l'alerte « ! ».
- Fait (étape B1) : le coffre ou la boîte aux lettres s'ouvre dans le monde (dessus soulevé, lueur dorée), le
  sachet en jaillit, un son court (et une vibration là où le téléphone le permet) ; à la fin, les pièces gagnées
  volent vers un compteur qui apparaît en haut.
- La vérification « le joueur reçoit bien sa récompense après un combat » se fera pendant la restructuration des
  combats (Corentin, 8 décembre).
- En attente d'une règle : un personnage qui donne une récompense dans son dialogue. Le mécanisme est prêt (un
  choix avec une `action`), mais il faut décider qui donne quoi, et combien de fois (question posée à Corentin).
- Plus tard, avec les vrais modèles et objets WBC : confettis quand le sachet contient une carte rare, personnage
  qui lève les bras (aujourd'hui : il saute de joie).
- À faire (étape E) : **une boîte aux lettres ou un point de récupération des récompenses sur chaque île qui s'y
  prête**, pour ne pas obliger à revenir sur l'île principale.

## Décisions du 8 décembre (Corentin)

- Saison sportive : sur l'Île Compétition. La bulle reste pour « Entrer » et « Sortir ».
- Boutique : 4 marchands (boosters ; objets ; tenues ; pièces et offres) et un marchand d'événement.
- Étape B en trois morceaux : B1 récompenses animées (fait) ; B2 personnages de la place et maisons ; B3 Boutique
  et Vestiaire ; puis l'École des lutteurs.

## Règles d'affichage décidées le 8 décembre (Corentin)

- Deux choix au plus par élément ; au-delà, on crée un autre élément ou un autre endroit. Avec deux choix, chacun
  s'affiche comme une bannière (l'illustration de ce qu'il ouvre).
- Deux noms qui se chevauchent à l'écran deviennent chacun une icône d'interaction ; sinon le nom s'affiche.
- Les personnages se tournent vers le joueur quand il approche.

## Personnages qui donnent une récompense, et quêtes mystère (Corentin, 8 décembre ; règle générale)

- Qui : les boss de fin de niveau de la Carrière, les
  personnages d'événement (présents seulement pendant l'événement), et Darius quand le joueur avance dans le jeu.
- Première fois : à la fin de son dialogue, le personnage donne un booster ou la récompense liée.
- Si le joueur lui reparle ensuite, sans quête ni événement en cours avec lui : un dialogue de **quête mystère**.
  Certaines sont des **quêtes easter egg** (5 au plus dans tout le jeu). Une quête mystère se réussit en avançant
  dans le jeu (histoire, niveau, défis, quêtes) et demande de 2 à 5 paliers.

## Décisions du 8 décembre qui touchent la carte

- **École des lutteurs** : sur l'Île principale (Eric : règles ; Tony : tutoriel de base ; David : combos ; Resul :
  tutoriels avancés). Plus tard : Cocoach et 2 ou 3 coachs créateurs par semaine, avec un lien vers leur dernière
  vidéo (avertissement avant tout lien externe).
- **Hautes herbes retirées.** À la place : des zones de **fantômes** (équipes d'autres joueurs qui s'entraînent
  dehors, pêchent ou marchent au bord de l'eau), à défier au tour par tour ; des fantômes sur les passages entre
  deux îles, comme mini-défis pour traverser ; les lutteurs Classique déjà battus se retrouvent dans ces zones.
- **Saison sportive** : sur l'Île Compétition.
- **Fusion d'objets** (Forge, marchand) : validée. I → II = 3 identiques + 25 pièces ; II → III = 3 identiques +
  75 pièces ; résultat certain ; seuls les objets du sac comptent. **Codée le 8 décembre**, avec les réponses de
  Corentin : seulement à la Forge (choix « Fusionner des objets » de Tony, fenêtre par-dessus le monde), avec une
  confirmation, et **pas de fusion pour les séries d'événement** (Nemea, Noël) : seuls les objets classiques
  fusionnent. Règles : `src/moteur/fusion-objets.ts` ; chiffres : `REGLES.objets.fusion`.
- **Série de base** : un livret de collection, cartes non jouables dans l'équipe ; on les débloque en battant
  les lutteurs en Carrière.
- Aussi validés : mode photo, stands partenaires, mode menus intégré au monde (mêmes fenêtres).

## Félicitations de Darius et quête mystère (codé le 8 décembre, premier personnage : Darius)

- Darius (Maison du club) est en alerte toutes les 5 quêtes d'histoire réussies : il donne un **booster rare**.
- Lui reparler ensuite lance sa **quête mystère**. Une seule quête mystère à la fois dans tout le jeu, donc un seul
  personnage à la fois. Elle est rappelée en haut du Tableau des quêtes.
- Un **œuf scintillant** gravite autour du rond de la montre. Après 10 secondes sans
  toucher l'écran, JARVIS le rattrape et le range : l'œuf devient un choix de JARVIS (à la place de « Aide et
  support »), et JARVIS prévient le joueur à sa reprise.
- Quête réussie : alerte sur le personnage, qui remet un **booster épique et sa carte mystère** (Darius : sa carte ;
  s'il l'a déjà, une carte légendaire).

Les 5 quêtes easter egg validées par Corentin (8 décembre) :

| # | Personnage | Quête | État |
|---|---|---|---|
| 1 | Darius | Le premier adversaire : réussir 3 quêtes d'histoire avec un lutteur de rareté épique ou plus dans Mon équipe (histoire finie : un palier de saison sportive compte) | Codé |
| 2 | Le facteur | La lettre perdue : relever le Défi du jour 3 jours d'affilée. Il la propose juste après son premier dialogue (où il donne un booster) | Codé |
| 3 | Le forgeron | Le marteau du champion : lui montrer deux cartes Champion du Monde à 3 étoiles (au moins 3 étoiles au total sur la carte, confirmé) | Codé |
| 4 | Le gardien | Le casier n° 13 : franchir 3 paliers de la saison sportive en cours, puis prendre la récompense dans un casier caché à l'extérieur du bâtiment (casier « easter egg », verrouillé jusqu'à la quête réussie). Le casier est derrière le Vestiaire, sur l'Île principale | Codé |
| 5 | Le forain | L'invité surprise : pendant un événement, finir 4 quêtes de cet événement. Si l'événement se termine avant, la quête est perdue et reproposée quand l'événement de la marque revient (confirmé) | Codé |

Comment les autres personnages proposent leur quête (Corentin, 8 décembre) : la première fois qu'on leur parle,
ils donnent un booster. Le forgeron, le gardien et le forain proposent ensuite leur quête quand le joueur revient
après s'être éloigné assez pour qu'ils ne soient plus visibles à l'écran ; le facteur la propose juste après la fin
de son premier dialogue.

Détails pris en codant, confirmés par Corentin le 8 décembre :
- Le cadeau de première rencontre est un **booster rare** (Corentin, 8 décembre).
- La proposition de quête offre deux choix : « Accepter la quête mystère » ou « **Plus tard** ». « Plus tard » rend
  au personnage sa fenêtre habituelle jusqu'à ce que le joueur change de lieu (sinon la quête cacherait ses
  services tant qu'une autre quête mystère est refusée).
- Carte mystère : **la carte du créateur qui incarne le personnage** (Corentin, 8 décembre ; codé) : la carte
  Classique de Resul, de Tony et d'Eric, et la carte Nemea de Marwan pour le stand d'événement
  (`REGLES.mystere.cartes`). Déjà possédée : une carte légendaire à la place.
- Le forain ne donne son cadeau et ne propose sa quête que pendant un événement.

## Créateurs en personnages (Corentin, 8 décembre ; pas encore codé)

Les créateurs (coachs et lutteurs) deviennent des personnages du monde, avec leur avatar et une action :

| Créateur | Rôle dans le monde |
|---|---|
| Resul | Le facteur : un lutteur facteur, toujours en maillot de lutte « version facteur » |
| Tony | Le forgeron : de gros bras, il peut assembler n'importe quel objet |
| Eric | Le gardien du Vestiaire : le pilier de la salle, il la tient propre et belle ; ancien coach, il gère une grosse structure monégasque, BOA Blackout Academy Monaco |
| Jo | Une vendeuse de la Boutique (bandages et soins d'un lutteur blessé, à voir avec la refonte des combats) |
| Marwan, Johnny | Sponsors ; forains du stand d'événement à Noël |
| Yalouz, Yanis | Sponsors ; forains du stand d'événement en janvier |
| Malik | Adversaire d'entraînement |
| Quentin | Le champion de la place : on lui parle au début, il annonce l'Île Compétition |
| Tengiz | Un adversaire fantôme qui se promène partout sur la carte |
| Pedro | Fantôme ; il pêche sous les cocotiers |
| David | Personnage du Pôle |
| Christophe | L'École des lutteurs |
| Mika | Boss de la Carrière : première nation et sixième nation (plus fort, mais jouable et gagnable) |
| Cocoach | Base de personnage (profil déjà décidé) |

Étape 1 codée le 8 décembre : le facteur s'appelle Resul, le forgeron Tony, le gardien Eric, Jo tient le comptoir
« Objets et buffs », et le stand d'événement a deux forains côte à côte, Marwan et Johnny (mêmes choix ; la quête
mystère du stand est confiée par Marwan). Chacun montre son visage (illustration déjà dans le jeu) dans sa fenêtre.
Yalouz et Yanis remplaceront les forains pendant l'événement Yalouz (pas encore codé).
Étape 2 (codée le 8 décembre) : **Quentin, le champion** est sur la place, près du point de départ, et annonce
l'Île Compétition ; il est en alerte tant que le joueur ne lui a pas parlé une première fois
(`REGLES.mystere.premierContact`). **Malik, l'entraînement** attend dans la Maison du club, près du tapis : le joueur
l'affronte avec son coach (celui de Mon équipe) contre la carte Classique de Malik. Chaque **victoire** rapporte
25 pièces, jusqu'à 5 par jour ; une défaite ne compte pas (on retente). Il monte en puissance à chaque victoire du
jour : ordinateur facile, normal, fort, puis fort avec sa carte Légendaire, puis fort avec sa carte Champion du Monde ;
tout repart de zéro le lendemain (`REGLES.malik`, règles dans `src/moteur/malik.ts`). Ces combats ne comptent ni pour
la Carrière ni pour les jetons ; ils comptent pour les quêtes comme un combat rapide. Malik et la Maison du club
sont en alerte tant qu'il reste des affrontements à gagner aujourd'hui.
**Stand « édition limitée » Nemea** (codé le 8 décembre) : hors événement, Marwan et Johnny proposent « Édition
limitée Nemea » : 3 objets par semaine au prix doublé, 1 en vente et 2 en rupture un jour, 2 en vente et 1 en rupture
le lendemain, un exemplaire de chaque par semaine (détails dans le cahier des charges, « Objets Nemea »). Ouvert à
partir du 2 janvier 2027 ; visible d'avance dans l'aperçu d'essai. Le cadeau et la quête mystère des forains restent
liés aux vrais événements. Yalouz : même stand quand son événement existera.
Validé, pas encore codé : Mika, Christophe, David (quand la Carrière, l'École et le Pôle auront leur lieu).

**Ponts et fantômes** (Corentin, 08/12/2026 ; règles `src/moteur/ponts.ts`, chiffres `REGLES.ponts`, tests
`tests/ponts.test.ts`) : chaque île est reliée au village par un pont, qui est un lieu à part (une passerelle
nord-sud ; une seule île chargée à la fois). Au milieu, 1 à 3 **fantômes** barrent toute la largeur, dans l'ordre :
s'approcher lance leur dialogue puis le combat, **impossible à refuser** (fenêtre sans croix). Le joueur joue avec son
coach contre la carte du fantôme. Victoire : le fantôme disparaît pour de bon, ses pièces sont gagnées (et un objet
classique tiré au hasard pour certains). Défaite ou combat quitté : retour au début du pont, on peut réessayer tout
de suite. Premier pont : **Pont de l'Île Montagne**, à l'ouest du village (entre la Maison du lutteur et la Forge),
gardé par un seul fantôme, **Tengiz** (ordinateur facile, 40 pièces et un objet de niveau I) : ce pont s'ouvre dès
le premier jour. Pedro et les autres fantômes garderont les ponts suivants. L'**Île Montagne** n'a pour l'instant que son sol, une boîte aux lettres (récompenses à ouvrir) et un
panneau. Pendant les essais, le pont est ouvert d'emblée ; le verrouillage par l'histoire et la revanche des fantômes
(après la première saison, puis à chaque saison) viendront ensuite. Ces combats ne comptent ni pour la Carrière ni
pour les jetons ; ils comptent pour les quêtes comme un combat rapide.

## Route des Nations et Cocoach (codé le 8 décembre)

**Route des Nations et Cocoach** (Corentin, 08/12/2026) : un chemin part de l'est du village, sous l'École des lutteurs. Au milieu, **Cocoach** barre le passage une seule fois : dialogue puis combat impossible à refuser. Le joueur **choisit son lutteur dans son équipe** (équipe vide : son coach) et affronte la carte Classique de Cocoach (ordinateur facile). **Gagné ou perdu, Cocoach donne un conseil et s'écarte pour de bon** ; 40 pièces seulement si le combat est gagné, pas de nouveau combat. Au bout du chemin, l'entrée de la Route ouvre la **Carrière**. Ensuite Cocoach attend près de l'entrée : à **chaque nation battue en Carrière**, il félicite le joueur une fois, avec **20 pièces par nation** et **une astuce de jeu** (une par nation, 12 en tout). Chiffres et textes : `REGLES.ponts['pont-nations']` et `REGLES.routeNations` ; règles : `src/moteur/ponts.ts` et `src/moteur/route-nations.ts`.

## Île d'événement (codé le 8 décembre)

**Île d'événement** (Corentin, 08/12/2026) : on la rejoint par un **petit bateau au Port** de l'Île principale, qui n'est là que pendant un événement (Noël, Nemea, Yalouz ; l'édition limitée Nemea, hors événement, ne le fait pas venir ; toujours là dans l'aperçu d'essai). Sur l'île : une boîte aux lettres, le panneau du **Tournoi de Noël** (il ouvre l'écran du tournoi), le bateau du retour, et **un stand par événement**, côte à côte : le **Marché de Noël** tenu par **Jo en tenue de Noël**, le **stand Nemea** (Marwan et Johnny), le **stand Yalouz** (Yalouz et Yanis). Les forains ne sont là que si leur stand est ouvert ; fermé, le comptoir reste, vide, avec son panneau « De retour au prochain événement ». Chaque forain n'ouvre que le rayon de son stand. **Entre stands ouverts, les nouveaux remercient ceux qui étaient là avant eux et les anciens annoncent les nouveaux** (ordre d'arrivée : Noël, Nemea, Yalouz). Les forains de la Boutique (Marwan et Johnny) **restent aussi à la Boutique** (choix de Corentin : « les deux »). Textes et réglages : `REGLES.ileEvenement` ; règles : `src/moteur/ile-evenement.ts` ; tests : `tests/ile-evenement.test.ts`. Le Tournoi de Noël a besoin du serveur : il n'est pas jouable dans l'aperçu d'essai.

Essai : `ILE_EVENEMENT=1 node outils/apercu-jeu/essai.mjs`. Reste : les modèles 3D (Jo en tenue de Noël, Yalouz, Yanis),
un décor de fête plus riche, et le Tournoi de Noël posé sur le grand tapis.

## Sac à dos (codé le 8 décembre)

**Le sac à dos, l'effectif du Club et l'équipe** (Corentin, 08/12/2026). Trois étages : la **Collection** (toutes mes cartes), l'**effectif de Mon Club** (les lutteurs que j'y ai recrutés) et le **sac à dos** (mon coach et mon équipe, que je porte dans le monde). Dans le monde, le bouton « Sac », à côté de « Carte », montre le coach et l'équipe ; un appui sur une carte ou sur une place vide ouvre l'effectif du Club, et le lutteur choisi prend la place : **on n'échange que contre un lutteur du Club**, et la carte sortie retourne au Club à la place de celle qui entre (une place vide : la carte quitte simplement le Club). Tant que le Club n'est pas ouvert, on choisit librement dans la Collection. Cette règle **ne vaut que dans le monde** : l'écran Collection reste libre (à analyser plus tard). **Effectif du Club : 25 places au plus**, par le niveau du Club : une par niveau jusqu'au niveau 10, puis une tous les 2 niveaux du niveau 12 au niveau 40. **Équipe** : un coach et 3 lutteurs au départ ; la 4e et la 5e place s'ouvrent par **deux chemins**, la quête d'histoire (« Premier tournoi », « Conquête ») ou le niveau du Club (3 et 6). **Carte gagnée** dans le monde : s'il reste une place dans l'équipe, le jeu propose de l'y ajouter (« Ajouter à mon équipe » ou « Plus tard ») ; sinon, s'il reste une place au Club, de l'y mettre (« Mettre au Club ») ; sinon elle reste simplement dans la Collection. Un paquet qui donne plusieurs cartes nouvelles les propose l'une après l'autre. **Avant un combat du monde** (fantôme de pont, Malik) : « Commencer avec mon coach » ou « Faire intervenir mon équipe » (on choisit alors un lutteur de l'équipe) ; Cocoach garde son choix d'équipe. Chiffres : `REGLES.club.placesMax`, `placesEnPlus`, `REGLES.equipe.niveauxClubPlaces` ; règles : `src/page/sac.ts`, `src/page/mon-equipe.ts`, `src/page/collection.ts`.

Essai : `SAC=1 node outils/apercu-jeu/essai.mjs`.

## L'Île des Lutteurs (étape 1 commencée le 8 décembre)

**L'Île des Lutteurs, la ville vivante** (Corentin, 08/12/2026). Une dernière île qui change avec le temps. **Accès** : par la navette, une fois les quatre ponts ouverts (Montagne, Compétition, Sociale, Sable) ; le Calendrier du Port et la Carte de l'archipel l'annoncent. **Codé** : l'île, son quai, sa boîte aux lettres, son panneau (il rappelle la règle et le compte de la semaine) et **les cinq fantômes de la semaine** (règles : `src/moteur/ile-lutteurs.ts`). Cinq fantômes sont présents toute la semaine et changent chaque lundi ; pour l'instant ce sont des bots (pseudo fictif et habillage tirés au hasard parmi les fantômes des ponts), plus tard les avatars des amis et du club du joueur (pseudo affiché, chacun peut refuser d'apparaître). **Du lundi au vendredi**, un seul fantôme accepte le combat chaque jour, dans un ordre secret tiré au hasard chaque semaine : le joueur fait le tour pour le trouver, sans indice (les autres répondent « pas aujourd'hui »). **Un seul combat par jour** : perdu, la journée est passée. **Le week-end**, rattrapage : 3 combats en tout (gagnés ou perdus), contre les fantômes pas encore battus, au choix. Force comme Malik : elle monte à chaque victoire de la semaine (tranquille, sérieux, à fond, puis carte Légendaire, puis Champion du Monde). Le joueur combat avec son coach ou une carte de son équipe. **Gains** : 40 pièces par fantôme battu ; les cinq battus dans la semaine : une **carte mystère** (une carte au hasard de la collection Classique : les cartes Classique, et les Épiques et Légendaires de la série de base) et un booster de l'événement en cours ou passé (aujourd'hui le booster de Noël), à ouvrir à la boîte aux lettres de l'île. Pas de revanche, pas de jetons d'événement. **À planifier** : l'avant-première des cartes d'un événement futur. Ensuite : le rendez-vous de la semaine, le décor de saison, puis les vrais joueurs (serveur, hors de la branche d'essai). Chiffres : `REGLES.ileLutteurs`, `REGLES.voyage.escales` (accès).

Scènes d'essai : « L'Île des Lutteurs » (`#scene=lutteurs`) et « le dernier fantôme » (`#scene=lutteurs-cadeau`, quatre battus). Essai du robot : `LUTTEURS=1`.

## Scènes d'essai de l'aperçu (codées le 8 décembre)

Des points de sauvegarde pour les essais (idée de Corentin, 08/12/2026) : chaque scène règle la partie fictive de l'aperçu et amène tout droit à un lieu ou à une situation (devant un fantôme, dans le club, équipe complète avant un booster, tous les ponts ouverts…). **Aperçu seulement** : `outils/apercu-jeu/scenes.ts` n'est pas dans le jeu. Une adresse par scène (`#scene=<id>`) ; la liste s'ouvre par Menus → « Scènes d'essai » (ou `#scenes`). Ajouter une scène : une ligne dans `SCENES`. Essai : `SCENES=1 node outils/apercu-jeu/essai.mjs`. L'essai général, qui parcourt tout à pied, reste nécessaire : un raccourci ne voit pas un défaut qui se trouve sur le trajet.

Vitesse (8 décembre) : marche 3 m/s, course 7,5 m/s, course dès 55 px de glissement.

## Noms et boutons du haut (codé le 8 décembre)

**Les noms et les boutons du haut** (Corentin, 08/12/2026) : un nom du monde ne passe jamais sous les boutons du haut de l'écran (Menus, objectif, Carte, Sac, pièces) ; là, il est caché, et revient dès que son élément redescend à l'écran (la flèche d'aide continue de montrer un élément en alerte). Règle : `etiquetteSousBoutons` (`src/moteur/monde.ts`), chiffres : `REGLES.monde.etiquette.bandeau`. Le robot d'essai le contrôle à chaque photo. La croix de la fenêtre « Nouvelle carte » vaut « Plus tard ». Un fantôme battu est caché dès le retour dans le jeu.

## Sauvegarde de la position (codée le 8 décembre)

**Sauvegarde automatique de la position** (Corentin, 08/12/2026). Le jeu note tout seul où est le joueur dans le monde (lieu et endroit) : à chaque changement de lieu, quand il quitte le monde (combat) ou le jeu (autre application, écran éteint), et toutes les 30 secondes s'il s'est éloigné d'au moins 2 mètres. Un petit signal « Position sauvegardée », en bas à gauche, prévient le joueur (changement de lieu et note régulière). **Au retour dans le jeu, il réapparaît au même endroit** ; sur un pont, les fantômes battus le restent, il se retrouve donc **devant le fantôme suivant**. Si le lieu n'est plus accessible (bateau des événements reparti, pont pas ouvert, lieu inconnu de la version), il réapparaît au **quai de l'Île principale**. La position fait partie de la sauvegarde du joueur : elle suivra son compte sur un autre appareil une fois le monde relié au serveur (pas sur la branche d'essai). Chiffres : `REGLES.monde.position` ; règles : `src/moteur/position.ts`.

Essai : `POSITION=1 node outils/apercu-jeu/essai.mjs`.

## Voyage rapide (codé le 8 décembre)

**Voyage rapide : la navette, la Carte de l'archipel et le Calendrier des bateaux** (Corentin, 08/12/2026). Une navette (un bateau) relie les îles. Elle dessert une île **dès que le joueur a ouvert son pont** (tous ses fantômes battus) : le pont ne se marche qu'une fois. L'Île principale est toujours desservie ; l'Île d'événement seulement quand le bateau des événements est là. On voyage d'un toucher sur la **Carte de l'archipel**, qu'on ouvre de trois façons : le bouton « Carte » toujours à l'écran, le quai « Navette » de chaque île, ou le Port de l'Île principale. La Carte ne propose jamais l'île où l'on est déjà, et annonce les îles pas encore desservies. Le joueur arrive devant le quai de l'île choisie. Au Port, le **Calendrier des bateaux** annonce les navettes disponibles, celles qui le seront bientôt (pont à ouvrir), et les passages du bateau des événements : ceux en cours (avec leur dernier jour) et les prochains (avec leurs dates). Réglages : `REGLES.voyage` ; règles : `src/moteur/voyage.ts`.

Essai : `VOYAGE=1 node outils/apercu-jeu/essai.mjs`.

## Les deux arbitres (codé le 8 décembre)

**Les deux arbitres du monde ouvert** (Corentin, 08/12/2026). **L'arbitre des tournois**, devant la Salle des tournois de l'Île Compétition, pose **une question par jour** sur le vrai règlement de la lutte (la même pour tous les joueurs, trois réponses proposées). Bonne réponse : 20 pièces, puis 10 de plus par jour de série (bonnes réponses d'affilée, jour après jour), au plus 80 pièces ; tous les 7 jours de série, un objet classique de niveau I en plus (de niveau II à partir de 28 jours). Mauvaise réponse, ou un jour sans répondre : rien, et la série repart de zéro. Une seule réponse par jour ; quand on lui reparle ensuite, il rappelle la question et explique la règle. **L'arbitre du club**, au dojo de la Maison du club, apprend le règlement : neuf sujets, proposés trois par trois, chaque leçon propose la suivante. Les trois réponses du quiz et les quatre boutons des sujets sont une exception voulue à la limite de deux choix par fenêtre. Les questions et les leçons (`src/moteur/reglement-lutte.ts`) sont **à relire par Corentin** et à revoir quand le règlement change. Chiffres : `REGLES.arbitre` ; règles : `src/moteur/arbitre.ts`.

Essai : `ARBITRE=1 node outils/apercu-jeu/essai.mjs`.

## Ponts et îles Compétition, Sociale, Sable (codé le 8 décembre)

**Ponts et îles Compétition, Sociale et du Sable** (Corentin, 08/12/2026) : trois nouveaux ponts partent de l'Île principale, de plus en plus durs. **Pont de l'Île Compétition** (sud-ouest) : Pedro en fantôme (ordinateur normal, 60 pièces et un objet de niveau I). **Pont de l'Île Sociale** (sud-est) : deux fantômes, les champions d'Afrique et d'Ouzbékistan de la Carrière, Bakary N'Dale puis Jasur Rakhimel (normal, 60 pièces chacun, un objet de niveau I au dernier). **Pont de l'Île du Sable** (nord-ouest) : trois fantômes, les champions du Kirghizistan, d'Iran et de Géorgie, Almaz Terekov, Kian Rostavari puis Levan Kvaratskhelia (80 pièces chacun, le dernier en ordinateur fort, un objet de niveau II au dernier). Sur l'**Île Compétition** : la Salle des tournois, le Stade du Championnat, la Tour du Classement, le Village de la Saison sportive. Sur l'**Île Sociale** : le Tapis des amis, le Café des lutteurs (chat), la Scène des Créateurs (Challenge ton Créateur). Sur l'**Île du Sable** : le panneau « Arrive bientôt » et Christophe, le guide de l'île. Sur l'**Île Montagne** : Yalouz et Yanis donnent des conseils. Pendant les essais, tous les ponts sont accessibles d'emblée ; le verrouillage par l'histoire viendra ensuite. L'îlot du vieux sage est reporté. Chiffres : `REGLES.ponts` ; lieux : `src/monde/lieux.ts`.

Essai : `ILES=1 node outils/apercu-jeu/essai.mjs`.

## Mercato saisonnier (codé le 8 décembre)

À la Boutique, rayon « Mercato saisonnier » (le marchand du même nom y mène). Un double d'une carte de la collection la plus récente (aujourd'hui : Noël) contre une carte choisie dans la collection Classique (hors cartes cachées) ; on garde toujours au moins un exemplaire de la carte donnée ; la carte Classique arrive **au niveau du double** (Légendaire ou Champion du Monde) : nouvelle, elle arrive à ce niveau ; possédée plus bas, elle monte à ce niveau ; possédée à ce niveau ou plus haut, on reçoit un exemplaire en plus ; **un échange par jour** (`REGLES.mercato.parJour`). Règles : `src/moteur/mercato.ts`, tests : `tests/mercato.test.ts`.
L'ancien transfert (3 offres par jour) a disparu. Essai : `MERCATO=1 node outils/apercu-jeu/essai.mjs` ; dans l'aperçu, la partie
fictive a deux cartes de Noël en double pour essayer.

## Stand Yalouz (codé le 8 décembre)

Du **1er au 15 janvier 2027 inclus**, les objets à la
marque Yalouz (les mêmes 30 que Nemea : mêmes effets, même bonus de série, `REGLES.objets.serieYalouz`) ; le stand
vend les niveaux I et II aux prix du stand Nemea (40 et 100 pièces, `REGLES.stands.yalouz`), pas de III ; ils ne
fusionnent pas. Onglet « Yalouz » des Objets de la Boutique ; dans le monde, les forains proposent « Stand Yalouz ».
Plusieurs stands peuvent être ouverts en même temps : les sponsors déjà là annoncent les nouveaux (codé chez les
forains), les nouveaux remercient les anciens (règle `voisinsDuStand`, dialogues de Yalouz et Yanis à écrire avec
l'Île d'événement). Jamais plus de 2 stands proposés par un forain. Règles : `src/moteur/stands.ts`, tests :
`tests/stands.test.ts`. En attendant leurs illustrations, les objets Yalouz prennent l'image de l'objet classique
dans un cadre noir et or. Dans l'aperçu d'essai, le stand est ouvert en avance.
Essai : `YALOUZ=1 node outils/apercu-jeu/essai.mjs`. Reste : les 30 illustrations d'objets Yalouz (prompts à préparer),
Yalouz et Yanis à leur stand sur l'Île d'événement.

## Questions ouvertes (à poser à Corentin)

1. Quêtes mystère : confirmer les détails pris en codant (ci-dessus) ; répartition des autres créateurs.
2. Mercato saisonnier : répondu et codé (voir plus haut).
3. Technique pour l'habillage du monde en 3D : modèles 3D, ou illustrations posées dans le décor ?
