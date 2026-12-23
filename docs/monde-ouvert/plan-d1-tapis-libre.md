# Plan D1 : le Tapis Libre devient le combat principal du monde (proposition du 22/12/2026)

**État : proposition, en attente des réponses de Corentin.** Rien n'est codé. Ce plan s'écrit une étape à la fois, avec
son accord à chaque étape (CLAUDE.md).

**État au 22/12/2026 au soir** (corrige la ligne ci-dessus et « le travail commence après le lot A », gardées) : plan validé.
Corentin a avancé D1 avant le lot A (nouvel accueil, pas encore commencé) et l'a lancé par la discussion Studio · Organisation.
**Étape 1 faite** dans la version de test (0.137.8, branche `claude/d1-tapis-libre-609e09`) : Cocoach au bunker se joue sur le
Tapis Libre. Choix de Corentin pour cette étape (QCM du soir, réponses recommandées) : l'avantage du niveau de Mon lutteur vaut
dans les combats du monde sur le tapis seulement ; +0,5 % en attaque et en défense par niveau au-dessus du 1, au plus +10 % ;
Cocoach imposé par la mission (lutte libre, niveau 2 du tapis pour l'épreuve, niveau 3 pour le champion). Les étapes 2 et 3
attendent son jugement sur iPhone.

**État au 23/12/2026 (nuit)** : séance iPhone de l'étape 1 faite (« test tout marche » ; le sol corrigé, #337). **Étape 2 faite sur la
branche `claude/d1-etape2`**, à juger, non fusionnée (accords de nuit de Corentin : « D1 étape 2 », « Vert et invisible » ne
s'applique pas, c'est visible) : gardiens, Rival, Toto, Île des Lutteurs, arènes de New York et duels des USA (Folkstyle) sur le
Tapis Libre. L'étape 3 (petits défis, Darius, quêtes, Kit communication) attend son jugement.
Puis (23/12/2026, matin) : « fusionne Saint-Barth d'abord, garde New York sur la branche » : **Saint-Barth fusionné** (gardiens,
Rival, Toto, Île des Lutteurs) dans la version de test 0.137.15 ; les arènes de New York et les duels des USA (Folkstyle) restent
sur `claude/d1-etape2` (#349), à juger.
Puis (23/12/2026, après-midi) : séance iPhone de Saint-Barth « C'est bon », et « Oui » pour New York : **arènes de New York et duels
des USA (Folkstyle) sur le Tapis Libre dans la version de test 0.137.19** (#349). Difficulté mesurée avant (cahier des charges,
« Temps humain au sol ») : aucun chiffre changé. L'étape 3 attend toujours.

**Réponses de Corentin (22/12/2026, dans la discussion qui a écrit ce plan)** : « 1. A / 2. A / 3. A et B quand le jeu sera à
jour, en ajout additionnel de petits défis et quêtes hebdomadaire ou quaotidienne / 4. a ». Donc :
- 1 (a) : les combats de l'histoire et les grands adversaires passent au Tapis Libre ; le reste devient petits défis (tableau ci-dessous).
- 2 (a) : le niveau de Mon lutteur donne un petit avantage plafonné sur le tapis ; l'adresse reste la clé.
- 3 (a) puis (b) : le combat BD reste tel quel pour les petits défis ; le Tapis-Échiquier se fera plus tard, « quand le jeu
  sera à jour », en plus, pour de nouveaux petits défis et des quêtes de la semaine ou du jour.
- 4 (a) : après le lot A, en commençant par l'essai sur le seul combat de Cocoach au bunker.
Plan validé ; le travail commence après le lot A. Rien n'est codé à cette date.

## La décision

Corentin, 22/12/2026 vers 13 h Saint-Barth (studio-commun, décision n° 43, question D1 `mo-combat-3d`) :
« j'aimerais que les combat principaux sot en mode tapis libre puis les autres mode sont intégrer par des petits défis ou
missions secondaire ».

## Ce qui existe aujourd'hui (version 0.137.6)

- **Les combats du monde** se jouent tous en **combat BD** (glisser une case, règles du combat de cartes), avec Mon lutteur
  ou une carte de l'équipe du monde : 10 sortes, `REGLES.combatBD.adversaires` (`src/moteur/config.ts`), lancés par
  `src/page/ecrans/combat.ts` (`lancerCocoachBunker`, `lancerGardien`, `lancerRivalMonde`, `lancerToto`, `lancerFantomeIle`,
  `lancerTour`, `lancerAreneQuartier`, `lancerAvis`, `lancerCoureur`, duels des missions des USA).
- **Malik** et la **plage** : déjà en **duel éclair** 3D (17/12/2026).
- **Le Tapis Libre** (lutte libre, Folkstyle, Réflexe ; adversaire de 3 niveaux, 13 en Réflexe) : menu principal, premier
  lancement, Entraînement, Luttes du monde, Tapis à deux, classé sur le tapis, Nexus. C'est l'adresse du joueur qui gagne :
  aucune carte ni aucun niveau de Mon lutteur n'y entre. Mesuré à 60 images/s sur le Mac (lot F, version construite) ;
  le gel de départ (WBC-11, environ 0,65 s) reste à corriger.
- **Le plan du 14/12** (`plan-combats-3d.md`) prévoyait l'inverse : le Tapis-Échiquier (lot 3, jamais commencé) devait
  remplacer l'affichage du combat BD dans le monde, puis le combat BD disparaître. La réponse D1 change cette direction.

## Ce que je propose (réponses recommandées du QCM)

| Combat du monde | Demain |
|---|---|
| Missions de l'histoire : Cocoach au bunker (missions 19-20), duels des USA (Enzo, Cocoach, le champion universitaire) | Tapis Libre |
| Gardiens des ponts, Rival, Toto | Tapis Libre |
| Île des Lutteurs (elle compte pour finir Saint-Barth, réponse D2) | Tapis Libre |
| Champions des arènes de New York et de la Tour | Tapis Libre |
| Avis de recherche, Coureur, duels de maison de la Tour | Petits défis (combat BD, tel quel) |
| Malik, plage | Petits défis (duel éclair, tel quel) |
| Nouveaux petits défis | Une table de cartes au club (combat de cartes), un défi Réflexe au Dojo de Malik |

- À Saint-Barth, la lutte libre ; aux USA, le **Folkstyle** (la lutte universitaire américaine).
- **Gains inchangés** : chaque combat du monde rapporte ce qu'il rapporte aujourd'hui (pièces, expérience, avancée des missions).
- **Hors du monde, rien ne change** : la Carrière, les tournois, le championnat et le classé aux cartes restent en cartes.
- Le Tapis-Échiquier (lot 3 du plan du 14/12) est mis de côté sans date ; le combat BD reste pour les petits défis.

## L'ordre et la taille

1. **Un essai sur un seul combat** (1 à 2 soirées) : Cocoach au bunker (missions 19 et 20) sur le Tapis Libre, dans la version
   de test ; tests, robot du monde, puis Corentin juge sur iPhone.
2. **Les autres combats principaux** (3 à 4 soirées) : gardiens, Rival, Toto, Île des Lutteurs, puis New York en Folkstyle.
3. **Les petits défis et missions secondaires** (2 à 3 soirées) : chaque autre mode à sa place dans le monde, les phrases de
   Darius, les quêtes, le cahier des charges et les slides du Kit communication (grosse mise à jour, CLAUDE.md).

Environ 6 à 9 soirées en tout. Proposé **après le lot A** (nouvel accueil), qui suit le lot F (ordre du 22/12/2026).
La branche `claude/combat-3d-review-u1noi9` (combat 3D au chrono) n'est pas touchée.

## Les questions à Corentin (QCM)

**1 · Quels combats passent sur le Tapis Libre ?**
- [ ] (a) **recommandé** : les combats de l'histoire et les grands adversaires (missions, gardiens, Rival, Toto, Île des
  Lutteurs, champions) ; le reste devient petits défis (tableau ci-dessus).
- [ ] (b) Tous les combats du monde, sans exception.
- [ ] (c) Tout le jeu, même hors du monde (Carrière, tournois, classé) : un chantier beaucoup plus gros.

**2 · Sur le tapis, ton lutteur compte-t-il ?**
- [ ] (a) **recommandé** : un peu. Le niveau de Mon lutteur donne un petit avantage plafonné (réglé dans config.ts) ;
  c'est surtout ton adresse qui gagne.
- [ ] (b) Non : seule ton adresse compte, l'adversaire a juste son niveau.
- [ ] (c) Beaucoup : la carte choisie donne ses chiffres au lutteur du tapis (le plus long à faire).

**3 · Le combat BD et le Tapis-Échiquier du plan du 14/12 ?**
- [ ] (a) **recommandé** : le combat BD reste tel quel pour les petits défis ; le Tapis-Échiquier est mis de côté sans date.
- [ ] (b) Faire quand même le Tapis-Échiquier, pour les petits défis.
- [ ] (c) Retirer le combat BD du monde ; les petits défis se font en duel éclair, en Réflexe et en cartes.

**4 · Quand, et par où commencer ?**
- [ ] (a) **recommandé** : après le lot A, par l'essai sur un seul combat (Cocoach au bunker), puis les étapes 2 et 3.
- [ ] (b) Le même découpage, mais tout de suite après le lot F, avant le lot A.
- [ ] (c) Tout en une seule grosse étape.
