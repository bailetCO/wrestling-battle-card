# L'histoire guidée : Saint-Barth puis le tour du monde de WATW (validée par Corentin le 12/12/2026)

Demande de Corentin (12/12/2026) : une histoire « comme les jeux Pokémon », où le joueur est guidé. Il a toujours
**une mission principale** en vue et **jusqu'à 2 ou 3 quêtes secondaires**. Il sait toujours où aller. Après
Saint-Barth, le joueur suit **le parcours réel de Wrestling Around The World** (WATW, 2013-2016), en gardant les pays
déjà faits dans le jeu, si possible dans l'ordre du voyage.

Page de validation : https://claude.ai/artifact/3iZxLBaaxpZSUw3X3fwjkN

Sources : `vision-grande-aventure.md` (vision validée le 11/12), la page « Les personnages du monde » (idées de
Corentin du 12/12, https://claude.ai/artifact/JCWHzZEua6nZjEFV1JxP4e), le « Journal WATW – Transcription »
(https://claude.ai/artifact/Sah2s79SNmcQcwYuhWQtrQ), le code de `monde-ouvert` au 12/12 (`src/page/histoire.ts`,
`src/moteur/montre.ts`, `src/moteur/mondes.ts`). Rien n'est codé : ce document se valide d'abord.

## 1. Ce qui gêne aujourd'hui (analyse du code au 12/12)

| Problème | Où | Effet pour le joueur |
|---|---|---|
| L'histoire (33 quêtes) parle surtout du jeu de cartes : Carrière, fusion, mode auto, division en ligne. | `histoire.ts` | La mission principale envoie dans un menu, pas à un endroit du monde. |
| Quatre fils d'avancée séparés : les 33 quêtes, l'album des îles (mi-parcours = 2 pages), la fin de SBH (les 5 lutteurs de l'Île des Lutteurs), les quêtes mystère. | `histoire.ts`, `album.ts`, `mondes.ts` | Le joueur ne sait pas lequel suivre ni ce qui fait avancer l'aventure. |
| L'objectif du haut change de sujet : un cadeau, une récompense, Noël ou le championnat passent **avant** l'histoire. | `montre.ts`, `objectifMontre` | La mission principale disparaît dès qu'un cadeau arrive. |
| Certaines quêtes principales sont en ligne (Argent, Or) ou demandent 12 nations en Carrière. | quêtes 10, 14, 22, 25, 28, 30 | Mur de progression, sans lien avec l'île. |
| La quête 20 demande de battre Cocoach, alors que l'histoire dit qu'il a disparu. | `histoire.ts` | Incohérence. |

Ce qui marche déjà et se garde : la bande « objectif » en haut, le bouton « Y aller » qui calcule le chemin
(`versCible`), les gardiens des ponts qui ferment une île avec une raison, la visite guidée de New York par Darius,
la montre et ses bulles.

## 2. Les règles du guidage (pour tout le jeu)

1. **Une seule mission principale**, toujours affichée en haut (étoile dorée). Rien ne la remplace : cadeaux,
   récompenses, Noël et championnat deviennent des pastilles à côté.
2. **Chaque mission principale vise un personnage ou un lieu du monde**, jamais un menu. « Y aller » pose une flèche
   au sol et un point sur la mini-carte. Un test vérifiera que chaque mission principale a sa cible.
3. **Jusqu'à 3 quêtes secondaires suivies** (étoiles argentées), choisies par le joueur dans son carnet. Les autres
   attendent au Tableau des quêtes. Une secondaire ne bloque jamais l'histoire.
4. **Signes au-dessus des têtes** : « ! » doré = mission principale, « ! » argenté = secondaire, « ? » = mission
   à rendre.
5. **Darius appelle à la fin de chaque mission** (bulle de la montre) et annonce la suivante : jamais de temps mort.
6. **Une barrière a toujours une raison dans l'histoire** : un gardien fantôme, un pont fermé, un guichet au rideau
   baissé, un personnage qui dit « pas encore ». Jamais « rien à faire ici » sans indication.
7. **Si le joueur bloque** (adversaire trop fort), Darius propose une piste : Malik à l'entraînement, Toto au club.
8. **Une mission principale dure 5 à 15 minutes.** Le jeu de cartes (style, fusion, combos, enchaînement, étoiles,
   fragments, mode auto) s'apprend par des secondaires courtes, données par les professeurs de l'École et par Tony.
9. **Les quêtes en ligne** (divisions Argent et Or, inviter un ami, combat entre amis) sont toujours secondaires.
10. **Un joueur déjà avancé ne perd rien** : ses quêtes faites sont converties en missions équivalentes, et la
    sauvegarde garde ce qu'elle ne connaît pas (`garderInconnus`).

## 3. Le fil rouge

Le joueur est sélectionné par sa nation pour le Mondial. Darius lui donne un passeport vide et le ticket pour
Saint-Barth, où Cocoach a disparu. À la fin de Saint-Barth, Cocoach lui confie **son vieux carnet de voyage :
« Wrestling Around The World »**. Chaque page est une destination du tour du monde qu'il a fait avec son équipe.
Le joueur refait ce voyage, page après page, tampon après tampon, jusqu'aux Jeux de Rio, où se joue le Mondial.
« Wrestling family », la phrase qui revient dans tout le journal WATW, devient le mot d'ordre de l'aventure.

## 4. Saint-Barth : « Sur les traces de Cocoach » (20 missions principales)

| N° | Acte | Mission principale | Qui, où | Ce qui s'ouvre | Ancienne quête |
|---|---|---|---|---|---|
| 0 | Prologue | Le départ | Darius, au Hall : sélection, passeport, ticket SBH ; Enzo Varga, le Rival, dans l'avion | Saint-Barth | (nouvelle) |
| 1 | 1. L'arrivée | Le champion de la place | Quentin, place du village : « Cocoach est parti sans nouvelles. Son élève Malik est au dojo. » | Le dojo | (nouvelle) |
| 2 | 1 | Le premier combat | Darius te donne la montre, Malik te combat ; premier indice de Cocoach | Les secondaires du dojo | 1 « Premier combat » |
| 3 | 1 | Ton équipe | Eric, au Vestiaire : ton casier, ton équipe, ton style | Le Vestiaire | 2 « Ton style » |
| 4 | 1 | Le premier pont | Tengiz, gardien du pont de la Montagne | Île Montagne | (pont déjà à la q. 3) |
| 5 | 2. Les élèves | La trace dans la montagne | Yalouz et Yanis : Cocoach s'entraînait ici ; trouver son objet caché | 2e indice | (nouvelle) |
| 6 | 2 | Le club sans entraîneur | Darius, au dojo : reprendre le club de Cocoach (10 médailles) | Mon Club | 5 « Ton club » |
| 7 | 2 | Le pont des compétiteurs | Pedro, gardien du pont Compétition | Île Compétition | (pont déjà à la q. 8) |
| 8 | 2 | Le premier tournoi | J.M. commente, l'arbitre arbitre : finir sur le podium | La Boutique | 8 « Premier tournoi » |
| 9 | 2 | L'appel de Darius | Darius, au Hall : visite guidée de New York, puis retour | Aperçu des USA | (mi-parcours existant) |
| 10 | 3. Le réseau | Le pont de la Sociale | Bakary et Jasur, gardiens | Île Sociale | (pont déjà à la q. 10) |
| 11 | 3 | La ceinture de Cocoach | Tony, à la Forge : il a forgé la ceinture de Cocoach ; ta première fusion | La Forge, 3e indice | 12 « Montée en puissance » |
| 12 | 3 | Le pont du Sable | Almaz, Kian et Levan, gardiens | Île du Sable | (pont déjà à la q. 14) |
| 13 | 3 | Le tournoi de la plage | Christophe : gagner un tournoi individuel ; il montre le chemin de Grand Fond | Grand Fond | 16 « Champion du tournoi » |
| 14 | 4. La maison | La maison de Grand Fond | Maman et Papa de Coco : la vidéo du dernier entraînement de Cocoach | 4e indice | (nouvelle) |
| 15 | 4 | Le quad | Ludo trouve les pièces, Tony répare le quad de Cocoach | Le quad | (nouvelle, vision 11/12) |
| 16 | 4 | Le Rival | Enzo Varga barre la route du Village olympique | La route du Village | 20 « Le rival » (Enzo au lieu de Cocoach) |
| 17 | 4 | Le grand projet | Le Village olympique : gagner un tournoi par équipe | Le Village olympique | 18 « Esprit d'équipe » |
| 18 | 5. Le champion | Le cocotier tombé | Quentin : un cocotier est tombé derrière le Morne de l'est | Le bunker | (message existant) |
| 19 | 5 | L'épreuve de Cocoach | Cocoach te teste avant le combat final | Le combat de champion | 32 « Rival de taille » |
| 20 | 5 | Le champion de Saint-Barth | Le combat de champion, au bunker | Tampon SBH, carnet WATW, ticket pour les USA, révélation du Mondial | 33 « Le sommet » |

**Secondaires de Saint-Barth** (le joueur en suit 3 au plus) : l'entraînement de Malik ; les quêtes du jour ; la
Carrière raccourcie à 3 nations (Cocoach, Route des Nations) ; les leçons des professeurs de l'École (combos,
enchaînement, mode auto, étoile, fragment, carte épique, carte Champion du Monde) ; recruter, acheter un booster ;
monter le club au niveau 10 ; battre l'ordinateur fort ; gagner un tournoi sans le tableau des perdants ; les
quêtes en ligne (Argent, Or, inviter un ami, combat entre amis) ; les pages de l'album ; les 5 lutteurs de l'Île des
Lutteurs ; Maman de Coco, Toto, Ludo, l'avis de recherche, le Coureur, les quêtes mystère.

## 5. Le tour du monde après Saint-Barth : le parcours de WATW

Deux tailles de destination :
- **Grande destination** (★) : une carte complète, un mode de combat, un champion, un tampon, une page du carnet.
- **Étape** (◆) : une ville rejointe en train ou en bateau, une lutte locale, un petit champion, un visa. Une séance
  de jeu suffit.

Ordre : celui du voyage WATW, sauf New York, déjà construit et déjà annoncé à Saint-Barth, qui reste en premier.

| Ordre | Destination | Taille | Ce que WATW y a vécu | Lutte du mode | Déjà dans le jeu |
|---|---|---|---|---|---|
| 0 | Saint-Barth (Caraïbes) | ★ | (départ du jeu) | Lutte olympique, combat de cartes | Monde ouvert |
| 1 | USA : New York (et le Canada en secret) | ★ | Mars 2015 : New York, Ohio, finales NCAA ; lutte inuit sur un lac gelé au Canada ; tournoi de Gotham (2018, 2019) | Lutte universitaire, lutte au sol | Nation USA, New York, tour, arènes, métro |
| 1 bis | France : Paris (INSEP), Cluses | ◆ | Déc. 2013 - mars 2014 : lancement de WATW, casting des 15 jeunes, présentation de l'équipe aux championnats à Cluses | Lutte olympique (le départ de WATW) | Nation des créateurs « France » |
| 2 | Suisse : Lausanne et Aarburg | ◆ | Avril 2014 : Musée olympique, la FILA « au grenier » ; août 2015 : lutte à la culotte | Lutte à la culotte (schwingen) | (à faire) |
| 3 | Italie : Ancône | ◆ | Avril 2014 : le premier ferry | (traversée, une halte) | (à faire) |
| 4 | Grèce : Olympie, Athènes | ★ | Avril-mai 2014 : la palestre antique, le match d'Athènes (5-0), le théâtre antique | Lutte antique | (à faire ; images d'Olympie en cours chez JARVIS) |
| 5 | Turquie : Finike, Kirkpinar | ★ | Mai 2014 : 1 000 km pour voir la lutte à l'huile ; Kirkpinar (2018) | Lutte à l'huile | Nation Turquie |
| 6 | Bulgarie : Samokov, Sofia | ◆ | Mai 2014 : Europe cadets, lutte traditionnelle bulgare | Lutte traditionnelle bulgare | (dans « Europe ») |
| 7 | Le train du Nord : Serbie, Hongrie, Pologne, Lituanie, Lettonie, Finlande | ◆ (une carte) | Mai 2014 : l'équipe continue sans Corentin | Une seule carte : un train y mène à six lieux différents, un par pays, chacun avec son combat | (dans « Europe ») |
| 8 | Ouzbékistan : Tachkent | ★ | Sept. 2014 : les Mondiaux, le kourach, le thé, le film au congrès mondial | Kourach | Nation Ouzbékistan |
| 9 | Asie centrale : Kazakhstan, Kirghizistan | ◆ | (pas dans WATW : nations déjà faites) | Luttes des steppes | Nations Kazakhstan, Kirghizistan |
| 10 | Japon : Tokyo | ★ | Déc. 2014 : Asakusa, le quartier des sumos, un lycée ; 2016 : échanges féminins | Sumo, lutte féminine | Nation Japon, essai Tokyo |
| 11 | Azerbaïdjan : Bakou | ★ | Juin 2015 : premiers Jeux européens | Lutte libre et lutte locale | Nation Azerbaïdjan |
| 12 | Caucase : Géorgie, Iran, Daguestan | ◆ | Daguestan (2019) ; Géorgie et Iran : nations déjà faites | Luttes du Caucase et lutte iranienne | Nations Géorgie, Iran |
| 13 | Sénégal : Dakar, Gorée | ★ | Oct. 2015 : tournoi de lutte africaine, lutte sur la plage, invitation de « Rocky Balboa » | Laamb ; champion : **Roky** ; Quentin au tournoi de beach wrestling | Nation Afrique |
| 14 | Bretagne : Brest | ◆ | Avril 2016 : Europe des luttes celtiques | Gouren | (à faire) |
| 15 | Russie : Moscou | ★ | Mai 2016 : fédération, centre de gréco, musée de la lutte | Gréco, sambo, MMA (vision) ; Cocoach allié | Nation Russie |
| 16 | Mongolie : Oulan-Bator, la steppe | ★ | Mai 2016 : chez les nomades, lutte mongole | Lutte mongole | (à faire) |
| 17 | Brésil : Rio | ★ final | Nov. 2015 et août 2016 : les Jeux de Rio, fin de WATW | **Le Mondial** (chaque tour dans une lutte différente) | (à faire) |
| bonus | La Réunion | ◆ | 2018 : séjour WATW | Moringue | Nation des créateurs « Réunion » |

Remarques :
- Les 12 nations de cartes restent toutes : 9 deviennent des destinations ou des étapes, « Europe » est répartie dans
  les étapes européennes.
- Ce parcours remplace la liste du 11/12 (USA, Japon, Russie, Afrique, puis lots Turquie + Mongolie, Iran + Inde,
  Suisse + Bretagne, Brésil). L'Inde n'est pas dans WATW : elle sort, sauf avis contraire de Corentin.
- France (Paris INSEP, Cluses), départ réel de WATW : étape juste après les USA (accord de Corentin du 12/12 pour
  le mot « France » ; logo France Lutte et bande tricolore non couverts par cet accord).

## 6. Le déroulé de chaque grande destination (le même partout, comme une arène Pokémon)

| Pas | Mission principale | Personnage |
|---|---|---|
| 1 | L'arrivée : Darius t'accueille ; Resul t'apporte une lettre qui annonce le mode de combat et l'histoire du lieu | Darius, Resul |
| 2 | Le guide local te fait visiter ; JARVIS t'explique les commandes du monde | Guide local, JARVIS |
| 3 | Le maître local t'apprend le mode de combat | Maître local |
| 4 | Trois épreuves, chacune ouvre la zone suivante (gardien fantôme ou habitant qui barre le chemin) | Champions d'épreuve |
| 5 | Le Rival te barre la route | Enzo Varga |
| 6 | Cocoach te teste | Cocoach |
| 7 | Le champion : tampon, page du carnet WATW (avec l'anecdote de Corentin), ticket suivant | Champion local |

Une étape (◆) : arrivée et lettre de Resul, un combat dans la lutte locale, le petit champion, le visa.

**Les personnages qui suivent le joueur partout** (idées de Corentin du 12/12) :
- Darius guide chaque nouveau monde ; JARVIS explique les commandes et les mises à jour.
- Resul apporte la lettre d'arrivée. Tony ouvre sa Forge quand l'histoire du monde précédent est finie.
- Le Défi du jour, près des vestiaires ; Toto au club, toujours prêt à combattre ; Ludo dans un lieu insolite.
- L'avis de recherche et ses affiches ; le Coureur arrive une fois l'histoire du monde précédent finie.
- Les gardiens fantômes ont leur zone, menée par Christophe, leur chef et boss final ; les 5 lutteurs de la
  semaine ont leur zone.
- J.M. commente les grands combats ; l'arbitre est sur chaque tapis et chaque tournoi.
- Quentin défie le joueur après chaque nouveau style, et se retrouve au Sénégal, au tournoi de beach wrestling.
- Coco appelle le joueur toutes les 3 aventures finies pour un défi dans un style déjà débloqué.
- Yalouz, Yanis, Jo, Marwan et Johnny : dans chaque monde et à la Boutique quand leur événement est actif.
- Corentin, à la maison : les anecdotes WATW du lieu.

## 7. Décisions de Corentin (12/12/2026)

1. **Ordre** : les USA d'abord (déjà construits), puis l'ordre du voyage WATW.
2. **Fin de Saint-Barth** : Cocoach te teste, puis le combat de champion au bunker (tampon, carnet WATW, ticket).
   Les 5 lutteurs de l'Île des Lutteurs deviennent une quête secondaire.
3. **Le train du Nord** : une seule halte, une seule carte ; un train y mène à six lieux différents (Serbie,
   Hongrie, Pologne, Lituanie, Lettonie, Finlande).
4. **Le Canada** : une zone secrète de la destination USA (lutte inuit sur le lac gelé).

5. **La France** : Corentin donne l'accord d'utiliser le mot « France » (12/12). Étape juste après les USA.

**Page validée en entier par Corentin le 12/12/2026.** Prochaine étape : une discussion « Histoire guidée » qui code.

## 7 bis. Véhicules (14/12/2026)

Un véhicule par quête dans chaque destination : la trottinette aux USA (offerte à l'arrivée à New York), le quad à
Saint-Barth (mission 15). Gagné, il est **gratuit dans sa destination** ; le **stand de véhicules** (Port de l'Île
principale, toit de New York, 500 pièces) le rend utilisable **sur toutes les cartes** (dehors seulement). Les
prochaines destinations ajouteront le leur (skate, vélo, buggy, 4×4, pirogue : déjà au catalogue, marqués « à venir »)
et des skins par quêtes annexes. Règles : `src/moteur/vehicules.ts`.

**Mise à jour du 14/12/2026 (QCM de Corentin).** Deux véhicules deviennent gagnables par une quête annexe :
- **Le skate** — « Le défi du skateur » : un jeune skateur de Washington Square (New York) défie le coach de faire le
  tour du square sans tomber (« un lutteur sait tomber ») et lui donne sa planche. Gratuit aux USA.
  Défi réel (14/12/2026) : un tour complet du Tapis des amis sur le skate prêté, en 45 s, sans sortir du square ;
  raté, on peut réessayer (`src/moteur/defi-skate.ts`).
- **La pirogue** — « La pirogue du pêcheur » : le vieux pêcheur du Port de l'Île principale, dès l'arrivée. Cocoach
  venait pêcher avec lui (« Depuis le large, on voit l'île en entier »), ce qui relie la pirogue à la recherche de
  Cocoach. Gratuite à Saint-Barth ; elle va jusqu'à 60 m au large. Une allure « pirogue de Gorée » viendra au Sénégal.
- **Le 4×4 du rallye** (ancien « 4×4 de safari ») : il viendra avec le rallye Paris-Dakar, au Sénégal (étape 13).
- Restent « à venir » : le vélo (Japon, étape 10), le buggy (Russie, étape 15), le 4×4 du rallye (Sénégal, étape 13).

## 8. Avancement du code (discussion « Histoire guidée »)

**Étape 1 : le système de guidage (12/12/2026, fait).** QCM de Corentin du 12/12 : les secondaires se choisissent
dans la montre **et** au Tableau des quêtes ; le « ? » seulement quand l'histoire demande de revenir voir quelqu'un ;
en haut, la mission principale et les secondaires repliables ; l'appel de Darius est une fenêtre qui s'ouvre seule.
- Règles : `src/moteur/missions.ts` (mission principale, pastilles, secondaires disponibles et suivies, signes),
  chiffres `REGLES.missions`, textes `MOTS_MISSIONS` et `SECONDAIRES_MISSIONS` (`montre-textes.ts`), tests
  `tests/missions.test.ts`. `objectifMontre` ne fait plus passer le colis, les récompenses, Noël, le Championnat ni la
  quête du jour devant l'histoire.
- Écran : la bande du haut et les signes (`monde.ts`, `majGuidage` ; `src/monde/scene.ts`, `signes`), la liste
  partagée (`src/page/ecrans/missions-monde.ts`), l'onglet Missions de la montre et du Tableau des quêtes, l'appel de
  Darius (`montre.ts`, `appelDarius`), le point doré de la mini-carte. Styles : `src/page/montre.css`.
- Sauvegarde : `collection.missions` (suivies, écartées, repliée), lue par `lireMissions`, qui garde les champs inconnus.
- Essais : scènes `guidage` et `guidage-appel` ; robot `GUIDAGE=1`.
- En attendant l'étape 2, la mission principale suit encore les 33 quêtes actuelles (cibles de `REGLES.montre.histoire`).

**Étape 2 : les 20 missions de Saint-Barth et la conversion des sauvegardes (13/12/2026, fait).** QCM de Corentin :
les 33 anciennes quêtes deviennent des « Leçons » secondaires ; un joueur qui avait déjà commencé refait l'histoire
nouvelle à partir de la mission 1 en gardant tout ce qui est ouvert, sans recevoir deux fois une prime ; le quad
reste simple en attendant son modèle 3D ; la vidéo de Cocoach (mission 14) aura sa propre illustration.
- Règles : `src/moteur/traces.ts` (missions, pas « parler » et « faire », avancée, conversion), textes et dialogues
  `src/moteur/traces-textes.ts`, chiffres `REGLES.traces` (primes, mission du quad, mission de la visite), tests
  `tests/traces.test.ts`. Les missions 19 et 20 attendent l'étape 3 (« bientôt »).
- Écran : les dialogues des missions (`src/page/ecrans/traces-monde.ts`), le branchement dans le monde
  (`src/page/traces.ts`, `monde.ts` : `fenetreTraces`, `avancerMissionsSbh`), l'appel de Darius à la fin de chaque mission
  (`annoncerMission`), le quad (`trottinette.ts`, `enQuad`), le sac de Cocoach sur la montagne (`REGLES.traces.trace`).
- Sauvegarde : `collection.traces`, lue par `lireTraces` (garde les champs inconnus) ou créée par `convertirTraces`.
- Essais : scènes `traces-sac`, `traces-video`, `traces-quad` ; robot `GUIDAGE=1` (parties 9 à 12).
- En attente : l'illustration de la vidéo et le modèle 3D du quad (page « Pièces à joindre » et session locale) ;
  d'ici là, la vidéo montre le fond `entrainement.webp` et le quad garde la forme de la trottinette.
**Étape 3 : la fin de Saint-Barth (13/12/2026, fait).** QCM de Corentin : l'épreuve est un combat contre Cocoach
au niveau Légendaire ; le champion est Cocoach Champion du Monde ; le carnet WATW est dans le Sac ; la mission 20 finit
Saint-Barth (les 5 lutteurs de l'Île des Lutteurs restent une quête secondaire).
- Mission 18 finie : le bunker s'ouvre (`REGLES.traces.missionBunker`), Cocoach y attend. Mission 19 : il se présente,
  puis le combat au niveau Légendaire (`lancerCocoachBunker`, en BD, en jouant soi-même). Mission 20 : « ? », le combat
  de champion (Champion du Monde), puis le dernier dialogue (le carnet, image provisoire : fond `histoire.webp`).
- À la fin : la récompense de l'ancienne quête « Le sommet » (une légendaire manquante et la carte de Darius, jamais
  deux fois : `recompenseChampion`, `sommetRecu`), le tampon SBH « Champion » du passeport, le carnet de voyage WATW
  dans le Sac (`REGLES.traces.carnet`, une page par destination), Saint-Barth fini (le guichet des USA s'ouvre) et
  l'appel de Darius (`REGLES.traces.fin` : le ticket, le Mondial à Rio).
- Une victoire au bunker compte aussi pour les anciennes quêtes 32 et 33 ; un joueur qui les avait déjà réussies
  passe le combat, mais revoit Cocoach pour la suite.
- Essais : scènes `traces-bunker`, `traces-champion`, `traces-fin` ; robot `GUIDAGE=1` (parties 13 à 15).
- En attente : l'anecdote de Corentin pour la page Saint-Barth (en attendant : une de sa maison) et une illustration
  pour la scène du carnet.

**Les USA : missions 21 à 31 (13/12/2026, fait).** Demande de Corentin : « tout jusqu'à la fin de l'histoire US ».
- Une seule chaîne de missions : Saint-Barth de 0 à 20 (`FIN_SBH`), les USA de 21 à 31 (`FIN_USA`). Nouveaux pas :
  arriver dans un lieu (`lieu`), battre un champion d'arène (`arene`), monter dans la Tour (`tour`), gagner un duel
  d'histoire (`duel`, combat BD `duel`, `lancerDuelTraces`).
- Les personnages ajoutés (`REGLES.traces.persosUsa`) : Enzo Varga (Times Square), Cocoach (Manhattan), Dan Mercer
  et Brody Callahan (Tour des Champions). Ils n'apparaissent que pendant leur mission.
- Fin : 2 boosters épiques (`recompenseChampionUsa`, jamais deux fois), tampon USA « Champion », page USA du carnet,
  aventure USA finie, appel de Darius vers la France.
- Essais : scènes `usa-resul`, `usa-tour`, `usa-rival`, `usa-champion` ; robot `GUIDAGE=1` (parties 16 à 19).
- En attente : la « lutte au sol (temps de contrôle) » annoncée par Dan Mercer n'est qu'un dialogue (règle à décider) ;
  l'anecdote de la page USA (provisoire : mars 2015, NCAA) à confirmer ; les USA restent fermés aux joueurs (essai).

