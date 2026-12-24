# Wrestling Battle Card : le monde ouvert, fiche à lire (personnes et IA)

Fiche d'entrée pour toute personne ou toute IA qui veut donner son avis sur le **monde ouvert** de Wrestling Battle Card
(code, design, stratégie du jeu). Écrite le 10/12/2026 à la demande de Corentin, l'auteur du jeu. Tenue à jour à
chaque étape du chantier.

## 1. En deux phrases

Wrestling Battle Card (WBC) est un jeu de cartes de **lutte olympique** jouable dans le navigateur, sur téléphone
d'abord. Le **monde ouvert** est sa nouvelle version : au lieu d'un accueil à boutons, le joueur promène son coach
dans un archipel des Caraïbes en 3D (vue de dessus), parle aux personnages et entre dans les bâtiments ; chaque
section du jeu (boutique, collection, équipe, club, quêtes, pass…) s'ouvre **sur le monde**, sans changer de page.

## 2. Où le voir

- **Aperçu jouable** (une partie d'essai : coach « Testeur », tout débloqué, 5 000 pièces, coupé de tout serveur) :
  https://claude.ai/artifact/TFeZA9tQ2LkHK3kqMrkJQY (lien public quand Corentin l'a partagé).
- **Le code** : dépôt public https://github.com/bailetco/wrestling-battle-card, **branche `monde-ouvert`**
  (la branche `main` est le jeu actuellement en ligne ; le monde ouvert n'y est pas encore).
- **Photos** (téléphone, 390 × 844) : le dossier [`photos/`](photos/) à côté de cette fiche.

| Photo | Ce qu'on voit |
|---|---|
| 01 à 09 | Les îles : principale (village, place, port), Montagne, Compétition, Sociale, Sable, Lutteurs, Événement ; la carte de l'archipel (navette) |
| 10 à 13 | Les intérieurs : Maison du club, Forge, Vestiaire, École des lutteurs |
| 21 à 27 | Les sections sur le monde : fiche d'une carte, fusion à la Forge, râtelier des objets, mur du club, tableau des quêtes, chemin du Pass, un palier du Pass |

## 3. Le jeu en bref (pour comprendre ce qu'on regarde)

- Le joueur est un **coach** : il collectionne des cartes de lutteurs (120 lutteurs, plusieurs nations, raretés
  commune → rare → épique → légendaire → Champion du Monde), forme une **équipe de 5** + un coach, et combat.
- Un **combat** : des actions de lutte de quatre familles (attaque, défense, contre, feinte ; chaque carte en a une de
  chaque) qui coûtent de l'endurance ; on marque
  des points, on peut gagner par **tombé**. Règles complètes : [`CAHIER_DES_CHARGES.md`](../../CAHIER_DES_CHARGES.md).
- Autour : boosters, fusion des doubles, objets de lutteur (maillot, casque, outil, chaussures), club, clan, pôles,
  quêtes du jour, pass mensuel, tournois, saisons classées, événements (Noël, Nemea…), combats entre amis.

## 4. Le monde ouvert : ce qui est fait

- **Archipel** : une île principale (forme de Saint-Barthélemy, village sur un plateau, port, chemins pavés) et des
  îles reliées par des ponts gardés (on bat un « fantôme » pour passer) ou par une navette. Relief doux, arbres
  des Caraïbes, mer animée, jour et nuit.
- **Personnages** : Darius (le conseiller : objectif du moment en haut de l'écran), Quentin (le facteur), Malik,
  Eric (Vestiaire), Tony (Forge), J.M. (commentateur), Enzo Varga (le rival, qui attend devant la dernière
  nouveauté), le Coureur (événement), les forains Marwan et Johnny, l'arbitre, les professeurs de l'École…
- **Sections sur le monde (étape C)** : le « **présentoir** » (un élément en grand au centre, on glisse pour passer
  au suivant, un ruban de vignettes pour aller vite, l'aide derrière « ? ») sert à la Boutique, la Collection
  (avec un mode classeur 3 × 3), la Forge, le Râtelier des objets. Quand il ne s'y prête pas, un écran dessiné
  pour la section, choisi par Corentin sur maquette : le **tapis** de l'équipe, le **mur des places** et le
  **chemin des paliers** du Club, le **tableau d'affiches** des quêtes, le **chemin du Pass**.
- **Intérieurs** (10/12/2026) : sept salles agrandies et meublées (59 meubles en formes simples, posés par des données),
  personnages répartis près de leur meuble. Les formes seront remplacées par des modèles 3D.
- **À venir** : Profil, Classement, Café des lutteurs (maquettes choisies), d'autres personnages façon jeu d'aventure,
  le Papa de Coco, les types de carte, une Île Casino.

- **Monde 3D vivant** (10/12/2026) : caméra dans le dos du lutteur (un deuxième doigt la fait tourner, elle revient seule), monde
  dessiné en « petite planète », ciel vivant (soleil, lune, nuages, étoiles, mouettes : `src/monde/ciel.ts`), zone d'entrée qui se
  remplit devant les portes, ponts qui disent où ils mènent, et JARVIS en hologramme devant les endroits fermés (`src/moteur/ferme.ts`) ;
  devant le rocher du bunker caché, il garde le mystère (« ça sonne creux »), sans dire comment l'ouvrir.

- **Créateurs en 3D** (10/12/2026) : Eric, Tony, Resul, David, Jo, Quentin, Malik, Christophe, Tengiz, Pedro, Cocoach, Marwan, Johnny, Yalouz et Yanis ont leur modèle 3D
  (six pièces rigides) là où ils apparaissent, et le Casier n° 13 le sien ; chaque modèle n'est lu que dans les lieux qui en ont besoin
  (`src/moteur/modeles-monde.ts`, `REGLES.monde.modeles`, état : [`modeles-3d-etat.md`](modeles-3d-etat.md)).
- **Action de lutte dans le monde** (10/12/2026, premier essai) : le joueur a le modèle 3D de Cocoach ; près d'un personnage qui a son modèle (d'abord Eric, le gardien du
  Vestiaire), le bouton « Double jambe » joue l'action en pantin (1,65 s, elle finit au sol), puis les deux se relèvent par une chaîne de temps
  (`src/moteur/releve.ts`, poses : `src/monde/poses-releve.ts`) : le joueur a la main à 3,0 s et reste là où il s'est relevé, tout est fini à 4,6 s, et le
  personnage dit sa phrase pendant qu'il se relève. Ensuite (`src/moteur/suite-action.ts`) : Malik lance son combat tout de suite avec « Mon lutteur », sans
  fenêtre de choix (la fenêtre reste si le joueur n'a pas créé son lutteur) ; les autres font semblant de vouloir lutter (une garde pour rire et une phrase à eux, puis « encore toi ? », puis ils se lassent).

- **Prendre le dos** (10/12/2026) : dans les combats du monde seulement, une attaque aux jambes esquivée qui donne la Vision de jeu
  fait apparaître 1,5 s un bouton « Prendre le dos +2 » (l'ordinateur le prend aussi, selon son niveau) (`REGLES.priseDeDos`, `src/moteur/combat.ts`, `tests/prise-de-dos.test.ts`).

- **Maman de Coco** (près de la Maison de Corentin) : chaque jour, un objet perdu par son fils à retrouver sur la carte
  (7 objets, 4 cachettes chacun), à ramasser puis à lui rendre contre 40 pièces et l'objet en souvenir.
- **Objets à collectionner** : sans effet en combat ; 10 places dans le Sac, le surplus va au coffre-fort de la Maison du lutteur.
  Dix petits objets sont cachés sur les îles. **Ludo le brocanteur** change d'île chaque semaine : il échange **8 objets
  choisis par le joueur (4 d'Exploration, 4 de Combats ; pris dans le Sac ou au coffre-fort)** contre quatre objets de lutteur de niveau III. Les objets des
  personnages et des événements forment une **collection souvenir**, rangée à part (aucune place, jamais échangée).
  Chaque objet rare a une **catégorie**, l'activité qui le donne (Exploration, Combats, Quêtes des personnages,
  Événements) : le Sac les range par catégorie et dit où en trouver ; Ludo donne un tuyau (`src/moteur/objets-rares.ts`,
  `brocanteur.ts` ; écran de choix : `src/page/ecrans/ludo-choix.ts`).

- **Mon lutteur** (10/12/2026) : dans le monde, la carte Personnage du joueur n'a pas de rareté mais un **niveau**
  (1 à 30). Expérience : combats du monde qu'il lutte lui-même, quêtes, îles finies. 2 points par niveau à placer en
  Force, Récupération ou Endurance, sans pouvoir tout monter (points reprenables gratuitement) ; au niveau 30 il
  dépasse une carte Légendaire. Hors du monde, rien ne change. Carte « Le galon », bloc
  en tête du sac à dos, pastille irisée et hologramme pour un lutteur qui porte un skin (`src/moteur/mon-lutteur.ts`).
- **Cartes à niveaux et équipe du monde** (10/12/2026) : dans le monde, chaque carte a un niveau (plafond selon la
  rareté : 10 / 15 / 20 / 25 / 30), qui ajoute de la Force, puis de la Récupération et de l'Endurance. L'équipe du
  monde est à part de « Mon équipe » : Mon lutteur + 1 Coach (six personnes seulement ; sinon Darius tient la place) +
  5 Lutteurs. Le Coach ne lutte pas et donne de la Force à l'équipe. À chaque combat du monde, celui qui lutte reçoit
  toute l'expérience, les autres la moitié. Une personne, plusieurs skins : un seul niveau
  (`src/moteur/cartes-niveaux.ts`, `src/page/equipe-monde.ts`). L'avis de recherche est un combat du monde comme les
  autres (niveaux et expérience ; liste : `REGLES.cartesNiveaux.combats`). Le tapis « Mon équipe » du monde ouvre
  l'équipe du monde ; l'équipe des tournois s'ouvre par son bouton, en bas de cet écran.
  (`src/moteur/cartes-niveaux.ts`, `src/page/equipe-monde.ts`).
- **Quatre familles** (10/12/2026) : chaque carte du jeu a quatre actions de base de quatre familles différentes
  (attaque, défense, contre, feinte). 34 des 120 lutteurs avaient deux attaques : ils en gardent une, l'autre se
  débloque par la fusion ; leur endurance a été reréglée par simulation. Dans le monde, Malik a toujours une attaque
  aux jambes (`tests/quatre-familles.test.ts`, `src/moteur/malik.ts`).
- **Le lutteur dirigé par le jeu** (10/12/2026) : dans les combats du monde, l'adversaire est dirigé par un « cerveau »
  unique (`src/moteur/cerveau.ts`) qui joue chaque tour à blanc avec les vraies règles avant de choisir. Trois niveaux
  tirés du même cerveau : le fort ne fait pas d'erreur de débutant, le normal en fait parfois, le facile souvent
  (s'entêter, attaquer fatigué, oublier un combo, laisser filer une avance, gaspiller ou oublier l'action spéciale, mal
  lire la Vision de jeu). Il ne triche pas et ne fuit jamais. Réglé par simulation pour qu'un joueur expérimenté gagne
  80 % / 60 % / 45 % des combats (mesuré le 10/12/2026, cartes aux quatre familles : 76,4 / 60,2 / 45,4 % ; le facile est sous sa cible, question posée à Corentin ; le joueur simulé, lui, fuit au dernier
  tour d'une période quand il mène). Un quatrième niveau, **expert**, est le cerveau à pleine puissance (ni retenue, ni
  erreur) : réservé à Toto et au dernier gardien de pont (Levan) ; le joueur expérimenté n'y gagne que 19,3 % des
  combats. Chaque personnage du monde a un style de lutte (attaquant, contreur, endurant, rusé, technicien, finisseur),
  **montré au joueur** sur la fenêtre qui propose le combat : un mot et une courte phrase (`ficheStyle`,
  `REGLES.cerveau.styles`). Hors du monde, l'ancien ordinateur reste en place.
- **Hall d'accueil** (l'aéroport WBC, adresse `#hall`) : le point d'accueil du jeu, une scène à toucher (pas de 3D).
  Six guichets, un par aventure ; un seul est ouvert, SBH Adventure (ce monde ouvert). Le joueur y glisse sa carte
  d'embarquement et arrive sur l'Île principale à côté d'un petit avion (une piste courte au bord de l'eau, d'où l'on
  peut retourner au hall). Le hall montre aussi les annonces officielles et les mises à jour, et remet un **passeport
  de coach** (un tampon par aventure, visible dans le Sac). Nouvelle partie : on commence au hall ; ensuite on reprend
  là où on était.
- **Compteur et équipe de départ** (10/12/2026) : en haut à droite du hall, le nombre de joueurs qui ont testé la bêta
  (compté par le vrai jeu, transmis dans l'adresse ; la démo n'appelle aucun serveur). Une partie neuve de la bêta
  commence avec une équipe prête de la série Classique (`REGLES.departBeta`).
- **Montre connectée** (10/12/2026) : le guide du joueur. À sa première entrée dans le monde, Darius et Cocoach
  l'accueillent (scène en bulles, « Suite » / « Passer »), lui remettent une montre et son premier but (un combat
  contre Malik). Tout le monde voit cette scène d'arrivée une fois, même un joueur qui avait déjà avancé. La montre est un rond sous la mini-carte (à la place du médaillon de Darius) : visage de celui qui
  écrit, pastille de non-lus, petite secousse à l'arrivée d'un message. Son écran : le but du moment et « Y aller »
  (une flèche mène au lieu, aucune fenêtre ne s'ouvre), les conversations par personnage (Darius, Cocoach, JARVIS,
  Malik, le Rival, Toto, les parents de Coco, Corentin, le facteur, les gardiens des ponts) et leur historique. Les
  scènes de l'histoire, réécrites pour le monde, arrivent sur la montre.

## 5. Le code : où regarder

| Sujet | Fichiers |
|---|---|
| Règles du monde, sans affichage (testées) | `src/moteur/monde.ts`, `presentoir.ts`, `relief.ts`, `ponts.ts`, `rival.ts`, `coureur.ts`, `voyage.ts`, `tenues.ts`, `quete-mystere.ts`… |
| Tous les chiffres (un seul fichier) | `src/moteur/config.ts` (objet `REGLES`, partie `monde`) |
| Lieux en données (bâtiments, personnages, choix) | `src/monde/ile-principale.ts`, `src/monde/lieux.ts`, `src/monde/terrains.ts` |
| La scène 3D (Three.js) | `src/monde/scene.ts`, `src/monde/modeles.ts` |
| Les salles : décoration en données, dessin des meubles | `src/monde/deco.ts`, `src/monde/meubles.ts` |
| L'écran du monde (fenêtres, gestes, sections) | `src/page/ecrans/monde.ts` |
| Les présentoirs (contenu de chaque section) | `src/page/ecrans/presentoirs.ts` |
| Écrans dessinés | `tapis-equipe.ts`, `fiche-monde.ts`, `club-monde.ts`, `quetes-monde.ts`, `pass-monde.ts` (dans `src/page/ecrans/`) |
| Mon lutteur (niveau, points, carte « Le galon ») | `src/moteur/mon-lutteur.ts`, `src/page/mon-lutteur.ts`, `src/page/carte-galon.ts`, `src/page/ecrans/mon-lutteur.ts` |
| Cartes à niveaux, équipe du monde | `src/moteur/cartes-niveaux.ts`, `src/page/equipe-monde.ts`, `src/page/ecrans/equipe-monde.ts`, `scripts/simuler-cartes-niveaux.ts` |
| Le lutteur dirigé par le jeu (cerveau, niveau expert, styles de lutte) | `src/moteur/cerveau.ts`, `src/moteur/styles.ts`, `REGLES.cerveau` (`niveaux`, `niveauExpert`, `styles`), `scripts/niveaux.ts`, `scripts/styles.ts`, `scripts/temps-cerveau.ts`, `scripts/outils-mesure.ts` (joueurs simulés) ; tests : `cerveau.test.ts`, `cerveau-expert.test.ts`, `joueur-simule.test.ts`, `styles-lutte.test.ts` ; style montré : `styleCombatMonde` (`src/page/ecrans/combat.ts`), encart `.mc-style` (`src/page/ecrans/monde.ts`) |
| Styles | `src/page/style.css` (préfixes `monde-`, `mp-` présentoir, `cm-` club, `qm-` quêtes, `pa-` pass, `fi-` fiche) |
| Montre connectée (règles, textes, écran) | `src/moteur/montre.ts`, `src/moteur/montre-textes.ts`, `src/page/ecrans/montre.ts`, `src/page/montre.css`, `tests/montre.test.ts` ; robot : `MONTRE=1` |
| Hall d'accueil (aéroport WBC) | `src/moteur/hall.ts` (règles), `src/page/ecrans/hall.ts`, `hall-pictos.ts`, `sac-passeport.ts`, `src/page/hall.css`, `src/monde/piste.ts` |
| Aperçu d'essai et robot | `outils/apercu-jeu/` (`construire.mjs`, `scenes.ts`, `essai.mjs`, `garde-reseau.ts`) ; `AVIS=1` : l'avis de recherche et le tapis « Mon équipe » |
| Tests | `tests/*.test.ts` (`npm run test:monde` : ceux du monde ouvert ; `npm test` : tous) |

Technique : TypeScript + Vite, sans framework ; Three.js pour la 3D ; le hasard passe par une seule fonction (un
combat se rejoue à l'identique). Lancer : `npm install`, puis `npm run test:monde`, `npx tsc --noEmit -p .`,
`node outils/apercu-jeu/construire.mjs` (l'aperçu se construit dans `outils/apercu-jeu/dist/index.html`).

## 6. Les décisions déjà prises (à respecter dans les avis)

- [`decisions.md`](decisions.md) et [`decisions-suite.md`](decisions-suite.md) : tout ce que Corentin a choisi,
  daté. [`CARTE.md`](CARTE.md) : chaque section → sa place dans le monde. [`etape-c-inventaire.md`](etape-c-inventaire.md) :
  l'avancement des sections. [`PASSATION.md`](PASSATION.md) : l'histoire technique du chantier.
- L'historique complet des décisions est dans `docs/monde-ouvert/archives/` : on y cherche par mot (`grep`), sans l'ouvrir en entier.
- Téléphone d'abord (390 × 844 et 390 × 667) ; zones à toucher d'au moins 44 px ; rien ne doit déborder de l'écran.
- Les explications longues vont derrière un « ? » ; le monde reste visible derrière les fenêtres.
- Aucun logo de tiers, pas de photo de vraie personne ; pas de mention de la fédération sans son accord.

## 7. Ce qui nous intéresse dans un avis

1. **Design** : lisibilité sur téléphone, cohérence entre les sections, idées venues des bons jeux mobiles
   (jeux de cartes, jeux d'aventure à la Pokémon) qui resteraient dans le style de WBC.
2. **Stratégie du jeu** : ce qui donne envie de revenir chaque jour, l'équilibre des récompenses, les personnages
   et les quêtes qui rendraient la carte plus vivante.
3. **Code** : simplifications, risques (performances de la 3D sur téléphone, sauvegarde), tests manquants.

Merci d'indiquer pour chaque idée : ce qu'on voit aujourd'hui, ce que vous proposez, pourquoi, et l'effort estimé.

## Journal de bord du studio (10/12/2026)
- `docs/studio/JOURNAL-DE-BORD.md` : identité du studio, façons de travailler, compétences, erreurs et réparations,
  points fragiles, voies d'amélioration, idées. À lire en arrivant, à compléter (entrée datée, on n'efface pas) quand on
  apprend quelque chose ou qu'une erreur est réparée. Depuis le 24/12/2026, l'entrée datée va dans la page de la
  semaine, `docs/studio/journal/`.
