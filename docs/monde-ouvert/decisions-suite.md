# WBC Monde ouvert : décisions de Corentin (résumé en vigueur)

## À quoi sert ce fichier
Il garde, en version courte, les décisions de Corentin qui s'appliquent encore aujourd'hui pour le monde ouvert. Il complète `decisions.md` et `plan-technique.md`.

- **L'historique complet** (2 200 lignes, du 7 au 10 décembre 2026) est rangé, sans rien effacer, dans `docs/monde-ouvert/archives/decisions-suite-jusqu-au-2026-12-10.md`.
- **Ne lis pas l'archive en entier** : cherche un mot dedans avec `grep -n "mot" docs/monde-ouvert/archives/decisions-suite-jusqu-au-2026-12-10.md`, puis lis seulement les lignes autour.
- **Nouvelles décisions** : on les ajoute à la fin de CE fichier, datées. Quand il dépasse 40 Ko, on déplace les plus anciennes dans une nouvelle archive (dans `archives/`, avec la date dans le nom).
- Ce résumé garde une ligne par décision (la plus récente quand une décision en a remplacé une autre). « (à vérifier) » = doute sur ce qui est encore en vigueur.
- **Ajout du 22/12/2026** : les ajouts du 10 au 22/12 sont rangés à leur tour, mot pour mot, dans `docs/monde-ouvert/archives/decisions-suite-du-2026-12-10-au-2026-12-22.md` (chercher avec `grep -n`) ; leurs décisions encore en vigueur sont résumées en bas de ce fichier, chacune avec sa ligne d'archive.
- **Ajout du 23/12/2026** : les décisions du 7 au 10/12 et la liste « En attente » du 10/12 sont rangées à leur tour, mot pour mot, dans `docs/monde-ouvert/archives/decisions-suite-resume-du-2026-12-07-au-2026-12-10.md` (chercher avec `grep -n`) ; un résumé par thème reste à leur place, juste en dessous.

## Décisions du 7 au 10/12/2026 (résumé du rangement du 23/12/2026)

**Historique rangé (23/12/2026, le fichier dépassait 40 Ko).** Les deux plus anciennes parties de ce fichier, « Décisions en
vigueur » (décisions du 7 au 10/12/2026, une ligne chacune) et « En attente / à faire » (liste du 10/12/2026), sont dans
`docs/monde-ouvert/archives/decisions-suite-resume-du-2026-12-07-au-2026-12-10.md`, mot pour mot (lignes 12 à 123 d'avant ce
rangement, 17 Ko) : ne pas l'ouvrir en entier, y chercher un mot avec `grep -n`. Ces décisions restent en vigueur, sauf quand
une décision plus récente, plus bas dans ce fichier, les remplace. Ce qu'on y trouve, pour savoir quel mot chercher :
- Monde et îles : les sept îles et leur taille, ponts à gardiens et ordre d'ouverture par les quêtes, caméra, lumière selon l'heure, PNJ, Rival Enzo Varga, maison de Cocoach et bunker, voyage rapide, Île des Lutteurs, Île d'événement, Casino mis de côté.
- Objets, quêtes et collection : Forge et fusion d'objets, sac et coffre-fort, Ludo, Maman et Papa de Coco, Toto, Carnet, Album, avis de recherche, arbitre et commentateur, sac à dos, mercato, cartes « Secret ».
- Personnages et modèles 3D : rôles (Tony, Eric, Jo, Malik, Cocoach), tenues du joueur, modèles livrés, créateurs branchés, photos de famille.
- Combats du monde, cerveau et niveaux : refonte du combat, prise de dos, cerveau unique (3 niveaux + expert), cartes à niveaux, Mon lutteur (30 niveaux), équipes libres.
- Cartes et quatre familles d'actions ; Montre connectée ; Hall d'accueil et compteur des testeurs ; Skins (premières règles, complétées plus bas).
- Règles de travail et de publication du 8 au 10/12 (branche `monde-ouvert`, QCM, photos de personnes réelles, « à confirmer ») : les règles actuelles sont dans CLAUDE.md.
- En attente / à faire (10/12) : robot MERCATO, prompts et images manquants, modèles 3D attendus, questions ouvertes, ce qui n'était pas codé, essais sur iPhone, serveur ; liste du 10/12, à revérifier avant de s'en servir.

**Historique rangé (22/12/2026, Studio · Organisation ; décision n° 29 de Corentin, question 10 « Ranger les deux »).** Les
ajouts du 10 au 22/12/2026 (lignes 123 à 1316 d'avant le rangement, 119 Ko) sont dans
`docs/monde-ouvert/archives/decisions-suite-du-2026-12-10-au-2026-12-22.md`, mot pour mot : ne pas l'ouvrir en entier, y
chercher un mot avec `grep -n`. Les décisions encore en vigueur de cette période sont résumées ci-dessous, une ligne chacune.

## Décisions du 10 au 22/12/2026 encore en vigueur (résumé du rangement du 22/12/2026)

Source : `docs/monde-ouvert/archives/decisions-suite-du-2026-12-10-au-2026-12-22.md` (« l. N » = ligne de l'archive). Une ligne par décision de Corentin ; la plus récente quand une décision en a remplacé une autre.

### Skins et personnage du joueur
- Skins pour toutes les personnes réelles, sponsors compris (25), Team Warrior exclue ; n'importe quelle carte de la personne suffit ; Eric a deux skins (tenue officielle et Blackout) (10/12 ; archive l. 86-88)
- Dans les dialogues, le buste reste celui du joueur ; le skin ne change que le personnage en 3D (10/12 ; l. 89)
- Carte à plusieurs personnes : le skin de la personne dont le nom est cité ; si le nom cite les deux, les deux skins ; « TEAM NEMEA » : aucun skin (10/12 ; l. 107-110)
- Un skin = le personnage entier, tête comprise (11/12 ; l. 766), ce qui remplace « le joueur garde sa tête » (l. 320)
- Le joueur est l'aventurier ou l'aventurière (« Lutteur / Lutteuse »), plus le corps de Cocoach, qui reste un skin et un personnage du monde ; l'aventurière de plage corrigée est validée (12/12 ; l. 1140-1142)
- La tenue suit l'aventure du Hall : SBH (tout l'archipel actuel) maillot de bain, USA sport, Japan base ; la carte d'un lieu = son lieu de plein air ; une tenue « générale » reste à générer (12/12 ; l. 1143-1146, 1154-1156, 1197)
- Casier « Mes tenues » : il reprend la main ; Sport et Beach choisis s'imposent partout, « tenue d'aventure » = la tenue suit le monde (17/12 ; l. 1195-1196) ; confirmé par Corentin le 22/12 : « Oui, partout » (D4, voir en bas)
- Micka : modèle livré, rangé en réserve pour son skin seulement, pas de personnage du monde (12/12 ; l. 1151)

### Personnages 3D et animations
- Poids des modèles selon le rôle : « importants » (le joueur, les coachs/professeurs, Malik, les rivaux) jusqu'à 650 Ko, tous les autres 300 Ko (11/12 ; l. 788, 889)
- Les 24 personnages livrés : photos validées ; les pieds un peu pointés de Cocoach sont gardés tels quels ; Eric coach reçu validé (11/12 ; l. 781, 938-939)
- Le « lutteur des pièces » devient le Coureur de chaque île (`coureur-<île>`) ; les 30 personnages livrés sont tous placés (12/12 ; l. 1159-1160)
- Animations toutes faites : marche, course, interactions, la même marche pour tous ; salut à l'approche, « parle » pendant la phrase, hochement à la fin acceptés ; « gestes : on garde comme ça » ; phrases de garde du commentateur et de l'arbitre validées telles quelles (11-17/12 ; l. 1121, 1167, 1174, 1194)
- Capture de mouvement : « on laisse tomber » (essais DeepMotion sans résultat) ; Corentin décrit lui-même les plans des scènes d'action, son texte fait référence (10/12 ; l. 690, 699)
- Le bouton d'action du monde ne propose que 3 gestes (Arraché de tête, Hanché, Bras à la volée) ; la Double jambe n'y est plus ; après un geste sur un combattant : « Combat comme avant » ; illustrations des boutons posées (10/12 ; l. 655-658, 672-676)
- Corps solides (les lutteurs ne se traversent plus) en deux temps, puis essai de vraie physique pour la chute finale ; les trois gestes rendus solides (11/12 ; l. 714, 841)

### Combat BD (combat par défaut du monde)
- Le combat par défaut du monde ouvert est le format « BD à glisser, ton WBC » (haut attaque, bas défense, gauche feinte, droite contre ; cases ; attente en ligne à choix cachés) ; les autres maquettes restent en réserve (11/12 ; l. 1025-1037)
- Le thème de combat se choisit par lieu du monde (USA, Japon…) et selon le cadre, jamais en dur (11/12 ; l. 1017, 1033)
- Scènes dessinées : manga semi-réaliste du jeu, un rouge (joueur) et un bleu (adversaire), 4 types de scène (garçon/garçon, fille/garçon, garçon/fille, fille/fille) ; illustration animée par le code pour les actions ordinaires, clip vidéo pour les gros moments ; pilote de 3 scènes ; prompts dans `scenes-bd-prompts.md` (11/12 ; l. 1041-1049)
- Énergie comparée en pourcentage perdu, écart de 10 points ; grosse attaque (coût 5+) verrouillée sans ouverture (turquoise) ; ouverture = feinte ou défense réussie pour un tour ; recharge selon la puissance (coût 5-6 : 1 tour, 7-8 : 2 tours) ; Attaque de base pour tous ; 1 tour de recharge pour la famille Contre (11-12/12 ; l. 1066-1071, 1081-1083)
- +2 points pour une grosse attaque réussie sur une ouverture, plafond de 8 par action ; spéciale à préparer par une feinte réussie ; six atouts de style ; la Parade perdante ne marque plus (12/12 ; l. 1105-1106)
- Tous les combats du monde passent en BD avec le personnage 3D normal de l'adversaire (mannequin bleu s'il n'en a pas), pas en hologramme ; l'arbitre du club lève le bras du gagnant ; images pilotes validées « pour l'instant » (12/12 ; l. 1097-1101)
- Avatars à humeur (joyeux, énervé, fatigué, triste, concentré), « Combo » orange et « ★ Spéciale » or visibles : choix de Claude, ordre de priorité à confirmer (11/12 ; l. 1055-1057) (à vérifier)
- Avis de recherche : niveaux du monde et expérience comme les autres combats du monde ; le tapis « Mon équipe » du monde ouvre l'équipe du monde (10/12 ; l. 33-34)

### Combat 3D au chrono (mis de côté le 11/12, à garder pour un futur combat 3D)
- Constat de Corentin : le combat 3D au chrono n'atteindra jamais le niveau visuel voulu avec nos outils ; il reste de côté sur la branche `claude/combat-3d-review-u1noi9` (11/12 ; l. 1002) ; confirmé le 22/12 : il reste de côté, les combats principaux du monde se jouent en Tapis Libre (D1, voir en bas)
- Règles décidées : 3 périodes de 45 s réelles (chrono affiché 3 min en accéléré, il tourne tout le temps) ; recharge par point de coût 0,5 s verte, 0,75 s orange, 1 s rouge ; toutes les actions peuvent être lancées et seule l'action qui réussit se joue ; sortie du cercle = 1 point pour l'autre et retour au centre ; passivité : 15 s sans attaquer ou 3 échanges de suite = 1 point (10-11/12 ; l. 154, 178-191, 222-227) (à vérifier)
- Réglages décidés : poussé de 0,4 m par point marqué ; déplacement 2 m/s, accélération 3 m/s ; fenêtre de réponse 2,5 s (2 s de très près) ; durée des scènes × 0,72 ; Second souffle et Lutte voulus sur le tapis ; durée d'environ 1 minute gardée ; facile laissé vers 75 %, expert plus dur gardé (11/12 ; l. 220, 257, 287-289, 774-780, 973, 994) (à vérifier)
- Ordinateur sur le tapis : déplacement selon son style ET son niveau ; il souffle en zone rouge (jamais le facile) ; le facile ne fait pas attention au bord, le fort et l'expert y poussent le joueur (11/12 ; l. 211-217) (à vérifier)
- Commandes : manette du monde en bas à gauche, quatre familles puis l'action, favorite de chaque famille toujours affichée en rond, Second souffle et Lutte dans une famille à part, caméra fixe de côté (11/12 ; l. 832-839, 993) (à vérifier)
- Salles en ligne du combat au chrono : entrée par « Amis » puis la Maison du club, cachées dans la version des joueurs, cartes de base pour les deux, aucune récompense (11/12 ; l. 904-905, 954) (à vérifier)
- Analyse des jeux du marché : pistes 1 (favorite), 2 (impact) et 3 (recharge en cercle) validées ; 4 à 8 en attente de décision (11/12 ; l. 985-987) (à vérifier)

### Carte USA et New York
- Manhattan entier, stylisé ; « Tour des Champions universitaires » sans nom ni logo de marque, à Midtown, trois modes au choix dans le hall ; tous les bâtiments de l'Île principale, Compétition et Sociale, même sauvegarde, sans ponts à gardiens (10/12 ; l. 117)
- Taille et arrivée à Battery Park validées ; Broadway tracée ; trottinette électrique (bouton rond en ville, 17 m/s) ; ouverture du guichet USA aux joueurs : décision de Corentin après la séance iPhone (10/12 ; l. 120, 122, 130) ; confirmé le 22/12 : après la séance iPhone, avec le Kit communication, à une publication du soir (D3, voir en bas)
- Tour : 4e épreuve « grande montée » de 250 étages ; les lutteurs des maisons, chacun une fois par semaine ; récompense or et parfois un objet ; chiffres de l'étage 200 (« normal, carte de niveau 3 », environ 29 % pour un expert) à confirmer (10/12 ; l. 138-145) (à vérifier)
- La chambre de l'étage 100 est une pièce à visiter, pas seulement une prime (contenu choisi par Claude, à confirmer) (10/12 ; l. 331-335) (à vérifier)
- Plan « B + C » retenu : B = moitié moins d'immeubles (170) ; C = ville des cinq arènes (un quartier, une arène et un champion chacun) ; champions inventés, ordre libre mais la force monte (le 1er battu est facile, le 5e difficile) ; les arènes ouvrent la grande montée ; métro gratuit (10/12 ; l. 424-436)
- Les cinq champions : Tyrell Banks (Harlem), Grace Whitman (Upper East Side), Jake Morrow (Midtown), Lena Santoro (Village), Victor Stern (Wall Street) ; carte gagnée en battant le champion la première fois dans son arène, une seule fois (11/12 ; l. 462-465, 476)
- Arènes : force comme les paliers de la tour ; 100 pièces par arène + 500 pour les cinq ; revanche unique dans l'arène à 80 pièces (validé), puis chaque champion attend aux étages 245 à 249 (le 250 reste au Légendaire des États-Unis) ; carte Épique dans l'arène, Légendaire dans la tour (11/12 ; l. 486-489, 553)
- Métro : escalier qui plonge dans le sol puis gare, contrôleuse en silhouette et roulette qui n'ouvre que les stations visitées (les autres grisées, cadenas), quai aux couleurs du quartier, petit trajet animé ; six stations (les cinq arènes et la tour) (11/12 ; l. 503, 514-518)
- Série de cartes « NY » : patron « du matin au soir » (panorama de cinq cartes, rappel de l'arène, pigeon caché, mot du champion, reflet brillant) ; les 5 illustrations, le badge peint et le dos validés ; onglet « New York » de la Collection (11/12 ; l. 477-479, 611, 621, 630)
- Six lutteurs américains dans les maisons (mêmes maisons que l'archipel), cachés tant que la carte USA est fermée ; 10 habitants et 9 panneaux « route barrée » (choix de Claude à confirmer) ; Kit communication WBC à l'ouverture du guichet USA (10/12 ; l. 140-141, 334-336) (à vérifier)

### Mondes qui s'ouvrent, grande aventure et histoire guidée
- Grande aventure validée : passeport et tampons puis Mondial ; mystère Cocoach à SBH ; destinations SBH, USA (lutte au sol), Japon (sumo, lutte féminine), Russie (MMA), Afrique (sable, eau, compagnon animal) ; ordre imposé, visite libre payante (500 pièces l'aller-retour, 300 le trajet simple) ; un véhicule par destination ; chute dans l'eau = un point ; référence `vision-grande-aventure.md` (11/12 ; l. 744)
- Chaque monde s'ouvre l'un après l'autre à la moitié de l'histoire du précédent (guichet du Hall ET onglet de la Collection) ; Darius explique comment rejoindre, puis ramène au Hall ; avant la fin de SBH, visite seulement et pas de visite libre ; les phrases de Darius de la visite guidée de New York conviennent (12-16/12 ; l. 1123-1132, 1187)
- Le mi-parcours s'ouvre aussi par la mission 9 (appel de Darius) et la fin de Saint-Barth est la mission du champion, plus l'Île des Lutteurs (16/12 ; l. 1189-1190), ce qui remplace « 5 lutteurs battus » (l. 1130) ; corrigé le 22/12 : « Les deux », la mission du champion ET battre les 5 lutteurs de l'Île des Lutteurs (D2, voir en bas)
- Histoire guidée et parcours WATW : une mission principale, 3 secondaires au plus, puis le tour du monde de WATW ; champion du Sénégal : Roky ; proposition dans `histoire-guidee.md` (12/12 ; l. 1177) (à vérifier)
- Lancement de la bêta 2.0 pour les joueurs : le jeu s'ouvre sur le monde ouvert, pour tous ; le joueur existant garde cartes, pièces, objets, club et classement, mais l'histoire et l'avancée du monde repartent du début (l'ancienne avancée est mise de côté, pas effacée) ; nouveau joueur directement dans le monde ; chemin : version de test, essai iPhone, validation dans le tableau de bord (13/12 ; l. 1178-1186)

### Style visuel du monde, îles et décors
- Nouveau style (couleurs chaudes, ombres douces, mer vivante, décors peints) validé après essai sur iPhone (59-60 images/s) puis appliqué à tout le monde ouvert (archipel, New York, intérieurs et meubles) : par défaut, avec un réglage pour revenir au style simple (10/12 ; l. 358, 387-388)
- Essai « Tokyo » (Asakusa) : format paysage validé, bouton VUE (caméra basse ou celle du jeu) ; suite décidée : finir Tokyo d'abord (poser les 18 décors, corriger les défauts, juger avant d'aller plus loin) ; carte USA mise en pause (10/12 ; l. 339, 363-364) ; confirmé le 22/12 : « À finir », poser les 18 décors puis Corentin juge (D5, voir en bas)
- Île principale plus fournie (125 éléments de décor) et bâtiments jamais cachés par un décor (règle « vue dégagée ») ; île non agrandie (11/12 ; l. 565-571)
- Détails du sol (herbes, fleurs, coquillages, palmes, galets, bois flotté, buissons) : seuls les buissons se contournent, le reste se marche ; « Le sol me plaît, je valide » ; bordures de chemin gardées telles quelles ; décor fourni et sol étendus aux autres îles (Sable : peu d'herbe, pas de fleurs), New York inchangé (11/12 ; l. 578, 599-602)
- Haut de l'écran : « Laisser comme ça » pour l'aperçu coupé du message de la montre (58 lettres) (10/12 ; l. 326)

### Méthode de travail
- Consigne d'autonomie : « commence à mettre en place les choses […] je veux que tu sois autonome et que tu me fasses un bilan une fois que le plus gros a été fait » (10/12 ; l. 10-11)

### Réponses de Corentin du 22/12/2026 (séance 4, vers 13 h heure de Saint-Barth ; studio-commun, décisions n° 43 à 47)
- D1 · Combat du monde : « j'aimerais que les combat principaux sot en mode tapis libre puis les autres mode sont intégrer par des petits défis ou missions secondaire ». Nouvelle direction : les combats principaux du monde ouvert se jouent en Tapis Libre ; les autres modes deviennent des petits défis ou des missions secondaires. Le combat 3D au chrono reste de côté sur sa branche (22/12 ; n° 43)
- D2 · Fin de Saint-Barth : « Les deux » : la mission du champion ET battre les 5 lutteurs de l'Île des Lutteurs (22/12 ; n° 44)
- D3 · Guichet USA : « Après séance iPhone » : il s'ouvre aux joueurs après la séance iPhone de Corentin, avec le Kit communication, à une publication du soir ; il reste fermé d'ici là (22/12 ; n° 45)
- D4 · Casier des tenues : « Oui, partout » : Sport et Beach choisis s'imposent partout ; « tenue d'aventure » = la tenue suit le monde. Le code existe sur la branche `monde-ouvert` (commit `46fcc457`), pas encore dans main (22/12 ; n° 46)
- D5 · Essai « Tokyo » : « À finir » : poser les 18 décors, puis Corentin juge (22/12 ; n° 47)

### Vérification dans le code après les réponses n° 43 à 47 (22/12/2026, version 0.137.6 ; rien n'est corrigé sans l'accord de Corentin)
- D1 · Aujourd'hui, les 10 sortes de combats du monde se jouent en combat BD (`REGLES.combatBD.adversaires`, `src/moteur/config.ts`) ; le Tapis Libre se lance depuis le menu principal, le premier lancement, l'Entraînement, les Luttes du monde, le Tapis à deux, le classé sur le tapis et le Nexus (son stand, et les cinq coachs à défier, 10 pièces par jour chacun) ; aucun combat de l'archipel ni de New York ne s'y joue. La réponse change le plan du 14/12 (`plan-combats-3d.md` : le Tapis-Échiquier devait remplacer l'affichage du combat BD). Plan proposé et questions à Corentin : `plan-d1-tapis-libre.md` (en attente de ses réponses)
- D2 · Écart : le jeu finit Saint-Barth à la seule mission 20 (le champion, Cocoach au bunker : `finSbh: 20`, `terminerMissionsSbh` dans `src/page/ecrans/monde.ts`, `finAventureSBH` dans `src/page/ecrans/mondes.ts`) ; les 5 lutteurs de l'Île des Lutteurs ne sont pas demandés. Deux commentaires disent encore « les cinq lutteurs » (`src/moteur/mondes.ts`, en tête, et `REGLES.mondes`). Correction proposée, en attente de l'accord : il faut les deux, dans n'importe quel ordre (les 5 battus dans une même semaine, la règle actuelle de l'île) ; un joueur qui a déjà fini Saint-Barth le garde
- D3 · Rien à changer avant la séance iPhone de Corentin. Ensuite : les slides du Kit communication (/publier, étape 4c), puis `ouverte: true` pour l'aventure `usa` du Hall (`src/moteur/config.ts`, aujourd'hui `ouverte: false, essai: true`), à une publication du soir
- D4 · Écart : dans main, le personnage 3D garde la tenue du monde (`modeleAventurier`, `src/moteur/modeles-monde.ts`) ; la tenue choisie au casier ne change que le buste des bulles de dialogue. La règle (`tenueDuCasier`) existe seulement sur la branche `monde-ouvert` (commit `46fcc457`), à refaire sur main et à brancher sur l'écran actuel du casier (`src/page/ecrans/lutteur.ts`, `skins.ts`) : une petite étape, en attente de l'accord
- D5 · Précision : les 18 décors de Tokyo sont déjà posés depuis le 11/12 (commit `d0d6ec68`, dans main ; archive l. 526-536). Ce qui reste pour finir : l'immeuble d'angle trop sombre et gris (voulu beige, fenêtres éclairées) ; les côtés et l'arrière nus des boutiques, visibles aux deux bouts de la rangée ; le sanctuaire, le koban, les bancs et les maisons encore dessinés par le code (aucun modèle demandé) ; les images par seconde jamais mesurées sur iPhone avec les 18 décors (page de 3,2 Mo) ; puis le jugement de Corentin (`node outils/essai-tokyo/construire.mjs` fabrique la page à essayer)

### Plan D1 validé (Corentin, 22/12/2026, QCM de `plan-d1-tapis-libre.md`)
- Réponses mot pour mot : « 1. A / 2. A / 3. A et B quand le jeu sera à jour, en ajout additionnel de petits défis et quêtes hebdomadaire ou quaotidienne / 4. a »
- Tapis Libre pour les combats de l'histoire et les grands adversaires (missions, gardiens, Rival, Toto, Île des Lutteurs, champions) ; avis de recherche, Coureur, duels de maison, Malik et plage en petits défis ; le niveau de Mon lutteur donne un petit avantage plafonné sur le tapis ; le combat BD reste pour les petits défis ; le Tapis-Échiquier plus tard, « quand le jeu sera à jour », pour de nouveaux petits défis et des quêtes de la semaine ou du jour ; début après le lot A, par l'essai sur Cocoach au bunker (22/12)
- D2 et D4 : « oui corrige les écart D2 et D4 » (22/12) : il faut la mission du champion ET les 5 lutteurs de l'Île des Lutteurs battus dans une même semaine, dans n'importe quel ordre ; la tenue choisie au casier s'impose partout
- D2 et D4 corrigés le 22/12/2026 (demande de fusion n° 331, version de test seulement après fusion) : D2, dans la mission 20, l'étape « Dernière épreuve » (les cinq lutteurs de l'Île des Lutteurs dans la même semaine) suit le combat de champion, avant le carnet ; déjà faite, elle passe toute seule ; la semaine complète est retenue pour toujours ; un joueur qui avait déjà fini la mission 20 garde Saint-Barth fini. D4, `tenueDuCasier` (config.ts) et `modeleAventurier` : Sport et Beach s'imposent partout, le personnage change dès l'appui dans « Mon lutteur ». Texte nouveau à relire par Corentin : l'objectif « Dernière épreuve : bats les cinq lutteurs de l’Île des Lutteurs dans la même semaine. »
- D1 avancé (22/12/2026 au soir) : Corentin a lancé D1 tout de suite, avant le lot A (nouvel accueil, pas encore commencé), par la discussion Studio · Organisation ; le plan disait « après le lot A ». On garde la ligne du plan validé, corrigée ici
- D1, étape 1, QCM du 22/12/2026 au soir (réponses recommandées) : l'avantage du niveau de Mon lutteur vaut dans les combats du monde sur le tapis seulement (le Tapis Libre du menu, l'Entraînement, le Tapis à deux et le classé restent « adresse seule ») ; +0,5 % en attaque et en défense par niveau au-dessus du 1, au plus +10 % ; Cocoach imposé par la mission (lutte libre ; niveau 2 du tapis pour l'épreuve, niveau 3 pour le champion ; ni règles ni niveau à choisir). Fait dans la version de test 0.137.8 (branche `claude/d1-tapis-libre-609e09`), gains inchangés ; les étapes 2 et 3 attendent le jugement de Corentin sur iPhone
- D1, textes du bunker pour le tapis (QCM du 23/12/2026, réponses recommandées) : mission 19 « Bats Cocoach sur le tapis du bunker, en lutte libre. » ; Cocoach, mission 20 : « Le vrai combat : cette fois, je ne retiens rien. Celui qui gagne est le champion de Saint-Barth. » ; objectif du champion : « Le combat de champion : bats Cocoach à pleine puissance, sur le tapis du bunker. » (remplacent « niveau Légendaire » et « Champion du Monde », niveaux du combat de cartes)
- Séance iPhone de D1, étape 1 (23/12/2026) : « test tout marche » ; Cocoach champion plaque trop vite au sol. QCM : l'ordinateur au sol réagit en temps humain, « partout » ; puis « Au bord, libre + Folkstyle » (0,2 s, il appuie juste avant que le curseur sorte de sa zone) ; puis « Accepter plus facile » (niveau 2 nettement plus facile, pas de compensation) ; le tombé expliqué « Règles + Cocoach »
- Accords de nuit (23/12/2026 vers 1 h 45, Saint-Barth, relayés par la discussion de suivi) : « D1 étape 2 » à juger sur une branche, rendu fini ou presque, rien fusionné ; « Vert et invisible » ; lot A « En parallèle » ; désaccord avec ChatGPT : « Le plus prudent ». Étape 2 faite sur `claude/d1-etape2`
- D1, étape 2, 23/12/2026 (matin) : « fusionne Saint-Barth d'abord, garde New York sur la branche » : gardiens des ponts, Rival, Toto et Île des Lutteurs sur le Tapis Libre dans la version de test 0.137.15 ; les arènes de New York et les duels des USA (Folkstyle) restent en combat BD, leur passage attend sur `claude/d1-etape2` (#343). Cocoach devant la Route des Nations reste en combat de cartes (il fait choisir une carte de l'équipe ; désaccord de la réunion 6 tranché par « Le plus prudent »)
- D1, 23/12/2026 (matin), « je valide toute tes question et prend le choix de tes recommendation » (relayé par la discussion pilote) : adversaires sans modèle 3D : lutteur générique gardé, liste des modèles à demander dans `docs/monde-ouvert/modeles-3d-adversaires.md`, 0 crédit avant un prix ; Route des Nations : combat de cartes, avec le choix de la carte
- D1, 23/12/2026 (matin), « Oui » à « J'allume les vrais modèles de Tengiz et Pedro sur le tapis (0 crédit) ? » : fait en version 0.137.17 pour les gardiens de leurs deux ponts ; les autres adversaires sans modèle gardent le lutteur générique
