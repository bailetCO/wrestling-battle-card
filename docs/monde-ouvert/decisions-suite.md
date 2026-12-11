# WBC Monde ouvert : décisions de Corentin (résumé en vigueur)

## À quoi sert ce fichier
Il garde, en version courte, les décisions de Corentin qui s'appliquent encore aujourd'hui pour le monde ouvert. Il complète `decisions.md` et `plan-technique.md`.

- **L'historique complet** (2 200 lignes, du 7 au 10 décembre 2026) est rangé, sans rien effacer, dans `docs/monde-ouvert/archives/decisions-suite-jusqu-au-2026-12-10.md`.
- **Ne lis pas l'archive en entier** : cherche un mot dedans avec `grep -n "mot" docs/monde-ouvert/archives/decisions-suite-jusqu-au-2026-12-10.md`, puis lis seulement les lignes autour.
- **Nouvelles décisions** : on les ajoute à la fin de CE fichier, datées. Quand il dépasse 40 Ko, on déplace les plus anciennes dans une nouvelle archive (dans `archives/`, avec la date dans le nom).
- Ce résumé garde une ligne par décision (la plus récente quand une décision en a remplacé une autre). « (à vérifier) » = doute sur ce qui est encore en vigueur.

## Décisions en vigueur

### Monde et îles
- Style 3D stylisé, proche des illustrations WBC ; règles du monde ouvert gardées pour toute la 1.0 ; la 1.0 sort quand elle est aboutie, Corentin la publie lui-même (08/12).
- Les images ChatGPT d'îles et de maisons sont des maquettes : cohérence de génération obligatoire (bible visuelle) (07/12).
- Équipe du monde : 5 lutteurs + coach, une seule version par personne ; actions : une par famille + la spéciale (07/12).
- Un combat du monde ne se lance que par un dialogue avec un personnage lié à ce combat (style Pokémon) (08/12).
- Entrer dans un bâtiment = nouvelle scène intérieure ; parler = boîte de dialogue ; toujours un moyen visible de revenir au monde (07/12).
- Fenêtre d'action en haut de l'écran, légèrement transparente ; jeu à deux pouces en portrait (08/12).
- Sept îles validées sur maquette (Principale = Saint-Barthélemy, Montagne = Saba, Compétition = Martinique, Sociale = Marie-Galante, Sable = Anguilla, Lutteurs = Guadeloupe, Événement = îlet Pinel) ; arbres des Caraïbes ; reliefs en collines et sommets (09/12).
- Toutes les îles agrandies en 1,5 avec bâtiments plus espacés ; marche 3,6 m/s, course 9,4 m/s (10/12).
- Taille du personnage fixée à 1,8 cm ; zoom normal près d'un bâtiment, x 0,8 au loin, x 1,4 en dialogue ; caméra reculée de 15 % (09/12).
- Sur une île on marche partout : un élément qui change dans le temps (bunker) a deux versions, fermée et ouverte, au même endroit (09/12).
- Sable : on peut marcher jusqu'au bord de l'eau (chevilles) ; contours arrondis ; lumière selon l'heure du téléphone (matin 6-9 h, jour 9-18 h, fin de journée 18-21 h, nuit 21-6 h) ; vrai soleil, une journée du jeu = 4 h réelles ; mer vivante (10/12).
- Caméra par défaut : suivi du dos, un 2e doigt fait tourner, retour dans le dos au lâcher ; monde en « petite planète » ; réglable par la Caméra de Corentin dans sa maison. Ciel vivant dessiné par le code (10/12).
- Ordre d'ouverture calé sur les 33 quêtes de l'histoire : ponts Montagne (q.3), Compétition (q.8), Sociale (q.10), Sable (q.14) ; Boutique q.9, Forge q.12, Village olympique q.24 ; à chaque ouverture un message de Darius puis un petit événement sur la carte. Pendant les essais toutes les îles restent accessibles (08/12).
- Ponts : un gardien par pont (Tengiz Montagne ; Pedro Compétition ; 2 Sociale ; 3 Sable, le dernier en ordinateur fort), 40 à 80 pièces par gardien, objet I ou II au dernier ; on les redéfie après la 1re saison (08/12).
- Cocoach bloque la Route des Nations ; gagné ou perdu, il donne un conseil et le passage s'ouvre (40 pièces si gagné) ; 20 pièces et une astuce à chaque nation battue (08/12).
- Île d'événement : bateau seulement pendant un événement, 3 stands (Noël tenu par Jo en tenue de Noël, Nemea, Yalouz) ; stands qui se chevauchent, sponsors qui s'annoncent et se remercient (08/12).
- Stand Yalouz du 1er au 15 janvier 2027, mêmes objets et prix que Nemea à la marque Yalouz ; stands « édition limitée » : 3 objets par semaine, jamais de cartes, objet en rupture affiché mais non achetable, prix doublé (08/12).
- Voyage rapide : carte + navette entre les îles ; calendrier au Port ; la Carte en grand en style C (Maquette) par défaut, A ou B au choix, liste « À faire » avec « Y aller » (08-09/12).
- Île des Lutteurs : accès par navette une fois les 4 ponts ouverts ; 5 lutteurs, un seul accepte le combat par jour, ordre à trouver ; 40 pièces par victoire ; cadeau des 5 victoires = booster de l'événement en cours ou passé ; rattrapage du week-end = 3 combats ; ils changent chaque lundi ; textes : « lutteurs » (et non « fantômes » ou « rivaux ») (08-09/12).
- Îlot du vieux sage : se débloque en finissant la Carrière 2 fois (reporté, pas fait) (08/12).
- Maison de Corentin (Cocoach) à Grand Fond avec anecdotes ; bunker caché qui s'ouvre à la fin de l'histoire (2 boosters épiques et une carte Coco, une seule fois) ; rocher fermé : JARVIS garde le mystère (« ça sonne creux ») (09-10/12).
- Sentiers en spirale et points de vue au sommet des montagnes ; curiosités gardées (09-10/12).
- Points de sauvegarde : position gardée, automatique, suit le compte (08/12).
- PNJ de 4 sortes (lutteur, combattant, rival, événement), jamais transparents (seul JARVIS est un hologramme) ; tout le monde se promène dans sa zone et s'arrête devant le joueur (09/12).
- Rival unique : Enzo Varga, apparaît devant une nouveauté (île débloquée, événement), récompense = pièces + un objet. Personnage d'événement (Coureur) : file d'île en île une fois battu (09/12).
- Bêta 2.0 : lien depuis le profil (version d'essai séparée, rangement préfixé `beta2:`) ; annonce publique seulement quand les vrais modèles 3D sont intégrés, avec « combats 3D à venir » ; Corentin filme son écran (10/12).
- Combat de monde : refuser = petite croix sur la bulle des choix ; plus d'exception « impossible à refuser » (09/12).
- Sections de l'ancien jeu refaites au design du monde : présentoirs (cadre A, textes longs derrière « ? »), tapis de l'équipe, présentoir à ruban pour Ma collection, tableau d'affiches pour les Quêtes, chemin du Pass ; outils d'ancienne page placés par personnage ou casier (10/12).
- Boutons du monde : mini-carte ronde en haut à droite, infos en haut à gauche, barre de boutons en bas ; Darius et JARVIS sous la mini-carte (09-10/12).
- Intérieurs agrandis et décorés, meubles « à taille humaine » (10/12).
- Casino : mis de côté jusqu'à un jeu jouable en 3D ; jamais d'argent réel, jetons offerts jamais achetables (09/12).
- Types de carte (Lutte libre, Gréco, féminine, Beach) et sous-types en boucle à environ 20 % ; bonus d'équipe de type proposé (à vérifier : jamais codé) (09/12).
- Tests finaux avec Corentin et deux amis ; accord des créateurs pour leurs images ; conformité (probabilités, contrôle parental, mention « Partenaire ») (08/12).

### Objets, quêtes et collection
- Fusion d'objets seulement à la Forge, avec confirmation : I→II = 3 identiques + 25 pièces, II→III = 3 identiques + 75 ; aucun objet d'événement (Nemea, Noël, Yalouz) ne fusionne (08/12).
- Sac de 10 objets à échanger ; surplus au coffre-fort de la Maison du lutteur ; « objet rare » (échange) distinct de « objet utilisable » (09-10/12).
- Objets rares par activité : Exploration, Combats (4 par semaine), Quêtes de personnages, Événements ; Ludo n'échange que Exploration et Combats, 4 + 4 choisis, contre les quatre objets de niveau III ; il puise aussi dans le coffre-fort ; les deux autres catégories forment une collection souvenir (10/12).
- Maman de Coco : un des 7 objets perdus par jour, 4 cachettes par objet, 40 pièces par objet rendu, booster Épique pour la semaine complète ; les objets cachés reviennent chaque semaine (09-10/12).
- Papa de Coco : apparaît après une carrière ou une saison finie, un cadeau par anecdote, 5 au plus (10/12).
- Toto : scénario de l'affaire perdue, duel au dojo du Club, objet de niveau II (III une semaine sur quatre), 30 pièces de consolation (10/12).
- Collection dans le monde : Carnet de 124 fiches, Légendaire battu = 5 fragments (sur 20), Album de 7 pages (un booster Épique par page), avis de recherche (60 pièces, un par jour), Club vivant à 5 lutteurs avec 2 choix (« S'entraîner avec lui », « Voir sa carte ») (08-10/12).
- Arbitre des tournois : question quotidienne sur le règlement, 20 pièces + 10 par jour de série (plafond 80), série stricte ; commentateur J.M. : avis interne validé par Corentin = carte mystère Légendaire une fois ; partage = booster rare + 20 pièces par jour (09/12).
- Sac à dos : coach + équipe échangés contre le Club (25 places, selon son niveau), seulement dans le monde ; carte gagnée proposée d'abord à l'équipe (08/12).
- Mercato saisonnier : un double de Noël contre une carte Classique de même rareté et de même niveau, un échange par jour (08/12).
- Les 3 cartes « Secret » de Cocoach (nouvelle rareté, cadre propre à chacune, un peu plus fortes que Champion du Monde) : styles et chiffres après la refonte du combat ; en attendant le bunker donne la carte Classique (09/12).

### Personnages et modèles 3D
- Visages 3D laissés tels quels (on verra après un mois de retours) ; dans les dialogues, illustrations ChatGPT (12 expressions) ; bulles de dialogue à deux personnages, style B par défaut (08-09/12).
- Rôles : Tony forgeron, Eric gardien du Vestiaire, Jo au comptoir ; Malik 25 pièces par affrontement gagné, 5 par jour, +1 niveau de difficulté à chaque affrontement ; Cocoach devant la Route des Nations (08/12).
- Joueur : choix « Lutteur / Lutteuse » au début ; tenues de sport (1re victoire après le tutoriel) et Beach (1re victoire sur l'Île de Sable, gardiens du pont compris), changées au Vestiaire (09/12).
- Tenues : sport officielle très travaillée, logo WBC partout, sponsors avec leur marque ; professeurs incognito validés (08/12).
- Modèles livrés : volumes de couleur unie, rendu de base préféré par Corentin ; gabarit à 15 pièces rigides articulées pour tous les personnages, poses à la main pour les scènes de combat, budget d'essai environ 50 $ (10/12).
- 16 créateurs et le casier n° 13 branchés ; Marwan, Johnny, Yalouz et Yanis branchés tels quels, avec leurs logos (exception à la règle) ; Micka nulle part ; Cocoach = modèle du joueur, jumeaux : l'aventurier en attendant (10/12).
- Photos de famille : la Maman de Coco a son visage rond provisoire ; Ludo (frère de Corentin) = brocanteur ; jamais de photo de personne réelle dans le dépôt (09/12).
- Eric en tenue Blackout : skin lié à la carte d'Eric (gratuit), changé au casier des tenues et sur la fiche ; sinon Eric en gardien bleu nuit ; son rôle sur une autre île à décider (à vérifier) (10/12).
- Rien ne se code pour un modèle tant qu'il n'est pas livré (Eric Blackout, skins des personnes réelles) (10/12).

### Combats du monde, cerveau et niveaux
- Refonte du combat codée (liste de `combat-changements-2026-12-09.md`) ; Tricotage et Fuite stratégique pour tous ; règle ambiguë = choix le plus logique noté dans `combat-a-confirmer.md` ; équilibrage ajusté par Claude avec avant/après (09-10/12).
- Combat 3D (projet, pas encore jouable : le combat de Malik s’ouvre sur l’écran de cartes, voir `combat-3d-etat.md`) : le joueur se déplace sur le tapis, touches d'actions avec recharge ; premier adversaire d'essai Malik ; poses à la main, 3D par défaut (09/12). Tapis d'essai réservé aux essais, qui deviendra un entraînement libre (10/12).
- Scènes de combat 3D : 82 validées, 7 corrigées ; référence `scenes-combat-validees.md` (10/12).
- Action de lutte dans le monde (double jambe) : sur un personnage qui propose un combat, le combat se lance ; sinon il fait semblant de vouloir lutter ; sur Malik le combat part tout de suite avec Mon lutteur ; relevés plus courts, phrase pendant le relevé, le joueur reste là où il s'est relevé (10/12).
- Prendre le dos après une esquive aux jambes : bouton de 1,5 s, +2 points, seulement dans le monde et si l'esquive a donné la Vision de jeu ; l'ordinateur le fait selon son niveau (facile jamais, normal 1/3, fort 2/3) ; écart de 10 points = période arrêtée tout de suite (10/12).
- Sortie de zone avec point et retour au centre : seulement en combat de cartes, rien dans le monde (10/12).
- Lutteur dirigé par le jeu : un seul cerveau, 3 niveaux + « expert » pour Toto et Levan ; l'adversaire ne fuit jamais ; style de lutte propre à chaque personnage, montré sur sa fiche avant le combat ; cibles joueur expérimenté 60 % normal / 45 % fort ; facile laissé à 76 % ; Rival et Bakary laissés plus durs (10/12).
- Cartes à niveaux (monde seulement) : plafonds 10/15/20/25/30 selon la rareté ; expérience 100 % au lutteur, 50 % aux autres, au coach et à Mon lutteur au bord du tapis ; +1 Force par niveau, +1 % Récup. tous les 10 niveaux, +1 Endurance tous les 20 ; Coachs = les six cartes « Coach », Darius coach monte comme eux, sans bonus d'équipe ; un skin = un style (10/12).
- Mon lutteur : niveau au lieu de rareté seulement dans le monde ; carte « Le galon » aussi en combat ; 2 points par niveau, 30 niveaux ; île finie = +200 d'expérience ; points reprenables gratuitement ; au niveau 30, plus fort qu'une Légendaire ; proposé en premier au choix du lutteur (10/12).
- Équipes libres : les quatre familles ne sont pas obligatoires dans une équipe (10/12).

### Cartes et quatre familles d'actions
- Chaque carte a 4 actions de 4 familles (attaque, défense, contre, feinte) dans tout le jeu ; l'attaque retirée passe dans les déblocages de fusion ; l'Explosif garde la simple jambe ; pas de Tricotage dans les familles ; 34 lutteurs corrigés après simulation (10/12).
- Malik : une attaque aux jambes à chaque affrontement, dans le monde seulement (10/12).
- Série de base : livret de collection non jouable en équipe, à battre en Carrière pour débloquer ses cartes ; communes non jouables dans le monde (08/12).
- Patron des cartes : celui de Noël (voir CLAUDE.md) (02/12).

### Montre connectée
- Darius remet la montre à l'arrivée sur la piste ; elle remplace son médaillon (JARVIS garde le sien) ; tout le monde voit la scène d'arrivée une fois, même un joueur avancé (10/12).
- Textes réécrits pour le monde, sans relecture préalable, ton WBC ; écrivent JARVIS, adversaires, proches, gardiens ; premier but : gagner contre Malik ; « Y aller » pose seulement une flèche (10/12).

### Hall d'accueil et compteur
- Hall d'aéroport style WBC, écran plein, 6 guichets (SBH Adventure seul ouvert) ; maquette 3 « scène à toucher + passeport » ; reprise là où le joueur était ; tampon daté de la mise à jour (10/12).
- Compteur des testeurs : compte tous les joueurs différents, sans exception ; affiché dans le Hall de la démo et près de l'entrée de la bêta sur l'accueil ; fenêtre avant d'entrer (données sauvegardées, cadeau le 25 après la sortie officielle) ; équipe de départ Coach David, Cocoach, Quentin, Malik, Christophe, Ameline (10/12).

### Skins
- Le joueur choisit un skin parmi les personnes réelles : tenue de sport de leur discipline, proposé seulement si le joueur possède la carte (gratuit), filtré par le sexe choisi (femmes : Jo, Améline, Manon) ; StickiFlo oui, Team Warrior non (10/12).
- Skin porté = pastille irisée + hologramme sur la grande carte (10/12).

### Règles de travail et de publication
- Envoi direct sur GitHub, branche `monde-ouvert` seulement : jamais main, jamais de demande de fusion, jamais /publier, rien sur le serveur (08/12) ; exceptions de Corentin : la bêta depuis le profil et le compteur (10/12) ; images générées intégrées et publiées sans redemander ; « dès qu'on est bon je te laisse publier et fusionner » (10/12).
- Questions en QCM ; plan court avant les gros chantiers ; plan et rapport d'abord pour les études (analyse comparative faite) (08-09/12).
- Photos de personnes réelles : jamais dans le dépôt, accord de la personne (09/12).
- Nouvelle règle ou nouveau texte à relire : noté « à confirmer », jamais décidé seul (10/12).

## En attente / à faire
- Robot MERCATO (`MERCATO=1`) : échoue, agit sous l'écran de chargement ; à reprendre.
- Pages de prompts et images manquantes : fiches 4 vues des 9 personnes sans modèle (Aldric, Améline, Axel, Manon, Rifat, Sofiane, Stephan, Virgil, StickiFlo) ; Eric Blackout (lot 3D prêt, pas envoyé) ; visages Papa de Coco, Maman de Coco, Toto ; carte exclusive du bunker et 3 cartes Secret ; Darius en tenue de coach ; hall.webp, 6 tampons, icône d'avion ; icônes de la montre ; cadres et écrans de Mon lutteur.
- Modèles 3D attendus : lots `3d-ile-2` (20), `3d-persos-2` (11), `3d-combat` (3), meubles, belvédère, bunker ouvert et fermé, autres îles.
- Questions ouvertes : « facile qui s'entête » et hauteur du casier n° 13 (sans réponse : on garde l'actuel) ; « Eric sur une autre île » (île et message) ; expert qui prend le dos 2 fois sur 3 ? ; 6 phrases de styles à relire ; « dernier gardien » = Levan ? ; fonds du Carnet, de l'Album et des avis.
- Pas codé : combats 3D en jeu et filière animation ; cartes gagnées dans l'équipe du monde ; skins des personnes réelles et leur écran ; cartes d'événements futurs possédées mais pas jouables ; sortie de zone en 3D ; Île Casino ; îlot du vieux sage ; verrouillage par l'histoire.
- Tutoriel de lancement pour un nouveau joueur, après les modèles 3D et le but du jeu.
- Ville vivante selon le calendrier (5 avatars d'amis/club, bots sinon) : demande le serveur, rien de codé.
- Dialogues avec les deux avatars en 3D animée.
- Rival : nom et portrait faits, carte propre à créer ; Coureur : nom, portrait, carte, vraie récompense.
- Niveau visible sur la fiche d'une carte ; notes de puissance non recalculées ; défis du jour c25 et c26 trop faciles, à revoir.
- À vérifier sur un vrai iPhone (Safari) : fluidité des relevés, caméra à deux doigts, ciel, geste du Hall, rendu des modèles.
- Serveur : règle `betaTesteurs` et total `testeursBeta` partent avec la publication du soir, à contrôler.
- Texte de nouveauté 0.110.0 (« un week-end sur deux ») à revoir ; les 12 astuces de la Route des Nations à faire relire.

## Dernières décisions (10/12/2026)

### Réponses de Corentin aux 60 questions ouvertes (10/12/2026, 12 h 24)
Page : https://claude.ai/artifact/M1cGYY6sXgfwKizGGUKVVa (document `reponses/corentin`). 58 réponses ; sans réponse :
« le facile qui s'entête » et « hauteur du casier n° 13 » → on garde ce qui est en place.
Consigne : « commence à mettre en place les choses […] je veux que tu sois autonome et que tu me fasses un bilan une
fois que le plus gros a été fait ».

**Ce qui est confirmé tel quel** (choix en place) : date « le 25 décembre » ; équipe de départ (Coach David, Cocoach,
Quentin, Malik, Christophe, Ameline), aussi dans l'aperçu ; fenêtre la première fois ; pastille au coin ; joueurs sans
compte comptés par appareil ; ton « WBC » ; but de la montre, rythme et fond ; l'adversaire ne fuit jamais ; débutant à
54 % accepté ; styles par personnage validés ; Carnet 124 fiches ; fonds ; double jambe sur les gardiens, lassitude,
phrases, silhouettes ; relevé par les genoux ; Mon lutteur (5 réponses) ; Hall (7 réponses : images à générer, tampon
à la date de mise à jour, etc.) ; cartes à niveaux : 50 % au bord du tapis, chiffres acceptés, Darius sans bonus
d'équipe, 3 places puis 5, buffs oui ; Eric gardien, profs incognito en modèle habituel, Micka nulle part.

**Ce qui change (à faire)** :
1. Montre : tout le monde voit la scène d'arrivée une fois (même un joueur déjà avancé).
2. Adversaire : un niveau « expert » (cerveau à pleine puissance) pour Toto et le dernier gardien.
3. Adversaire : son style de lutte est montré sur sa fiche avant le combat.
4. Mesures : le joueur simulé « expérimenté » fuit au dernier tour quand il mène ; les trois niveaux sont reréglés
   (cibles 80 / 60 / 45 %).
5. Quatre familles d'actions : toutes les cartes, dans tout le jeu, après simulation d'équilibre ; l'attaque retirée
   est fusionnée ; l'Explosif garde la simple jambe ; pas de Tricotage ; Malik : attaque aux jambes dans le monde.
6. Double jambe sur Malik : le combat part tout de suite avec Mon lutteur, sans fenêtre.
7. Relevés : temps raccourcis ; la phrase est dite pendant qu'il se relève ; le joueur reste là où il s'est relevé
   (note de Corentin : « sauf s'il a réussi à sortir l'adversaire durant son action, ce qui lui rajoute un point et
   les lutteurs sont ramenés au centre » — la sortie de zone et son point : à préciser avec lui avant de coder).
8. Avis de recherche : niveaux du monde et expérience, comme les autres combats du monde.
9. Le tapis « Mon équipe » du monde ouvre l'équipe du monde.
10. Rocher du bunker : on garde le mystère (« ça sonne creux »), JARVIS ne dit plus comment l'ouvrir.

## Quatre réponses de Corentin après le bilan (10/12/2026, QCM)
- **Facile** : on le laisse à 76 % (entêtement inchangé à 75 %). La cible de 80 % n'est plus à poursuivre.
- **Rival et Bakary** : on les laisse plus durs, tels que les nouvelles cartes les ont rendus (Rival facile 73 %, Bakary 49 %).
- **Sortie de zone** (un point, retour au centre) : seulement en combat de cartes. Rien à faire dans le monde : après son action, le joueur reste là où il s'est relevé.
- **Équipes** : libres. Les quatre familles servent à classer les actions, elles ne sont pas obligatoires dans une équipe.

## Eric, nouveau modèle en tenue Blackout (Corentin, 10/12/2026)
- Corentin a envoyé 5 photos d'Eric (face, profils, garde). Demande : un nouveau modèle 3D d'après son vrai physique et
  son équipement (T-shirt, short) avec le logo de la Blackout Academy. D'abord l'image ChatGPT (fiche 4 vues), puis la
  demande de modèle 3D.
- Lot `monde-eric-blackout.json`, page https://claude.ai/artifact/LBK8uu7Re7YHnXqTBmjUxM. Lot 3D prêt, pas encore
  envoyé : `3d-eric-blackout.json` (il attend la fiche 4 vues).
- Règle demandée : « Si le joueur possède la carte ainsi que l'avatar d'Eric, il pourra changer gratuitement le skin. »
  À préciser avec Corentin (quel skin, où il se change) avant de coder. Pas encore dans le jeu.
- Réponses de Corentin (QCM, 10/12/2026) :
  - Le skin Blackout sert **à la carte d'Eric** : le joueur ne peut l'utiliser que s'il a débloqué la carte. **La carte
    suffit** (pas d'avatar à posséder en plus), et le changement est gratuit.
  - Il se change **aux deux endroits** : au casier des tenues du Vestiaire et sur la fiche de la carte.
  - Mots de Corentin : « pour le skin du gardien du vestiaire, il faudrait lui trouver une place utile dans une autre
    île et l'intégrer avec un petit rôle, juste un message informatif pour l'instant ». Lecture de Claude (à confirmer) :
    Eric en tenue Blackout apparaît aussi comme personnage sur une autre île, avec un simple message d'information ;
    le gardien du Vestiaire garde sa tenue bleu nuit. Île et message à proposer quand le modèle sera livré.
  - Rien n'est codé tant que le modèle 3D n'est pas livré.

## Skins des personnes réelles pour le joueur (Corentin, 10/12/2026)
- Demande : générer le modèle 3D de toutes les personnes réelles du jeu ; le joueur, après avoir choisi son sexe de
  départ, pourra choisir un skin parmi elles.
- État : 16 ont déjà leur modèle (Christophe, David, Cocoach, Eric, Jo, Malik, Pedro, Quentin, Resul, Tengiz, Tony,
  Marwan, Johnny, Yalouz, Yanis, Micka). 9 à faire : Aldric, Améline, Axel, Manon, Rifat, Sofiane, Stephan, Virgil,
  StickiFlo. Lot d'images `monde-createurs-3.json` (page https://claude.ai/artifact/Yad4E3WCpQy3dVCWhbVKxr), lot 3D
  prêt `3d-createurs-3.json`, à envoyer quand les fiches 4 vues existent.
- Réponses de Corentin (QCM) : tenue de sport de leur discipline ; un skin n'est proposé que si le joueur **possède la
  carte** de la personne (gratuit) ; les skins sont **filtrés par le sexe choisi** (femmes : Jo, Améline, Manon) ;
  StickiFlo oui, **Team Warrior non** (une équipe reste en carte).
- Pas encore codé. À faire quand les modèles arrivent : le choix du skin (règle dans `src/moteur`, un test par règle),
  son écran, et la sauvegarde du skin porté. StickiFlo : seule référence, une carte de Noël à plusieurs personnes ; une
  photo de lui seul donnerait une meilleure fiche.

## Skins : où on en est (discussion secondaire, 10/12/2026, après-midi)
- Les 9 fiches 4 vues (`generations/monde-createurs/<nom>-sport.png`, branche `generations-chrome`) sont arrivées et
  vérifiées à l'œil : tenue de la discipline, logo WBC seul, 4 vues nettes. Rien à refaire.
- Demande 3D envoyée : page « Prompts 3D — Créateurs, suite » (https://claude.ai/artifact/AmeRUcG6iH4L9wgMf9iyyA), 9 fiches
  au gabarit à 15 pièces articulées, annoncée sur le fil n° 244. Modèles attendus : `aldric.glb`, `ameline.glb`…
- Eric Blackout : sa fiche 4 vues n'est pas encore générée (le lot n'avait pas été annoncé à la session locale ; c'est
  fait, même message). Le lot 3D `3d-eric-blackout.json` est passé au gabarit à 15 pièces ; il part quand Corentin a
  validé la fiche.
- Code des skins : plan proposé à Corentin, en attente de son accord (rien de codé).

## Skins : réponses de Corentin et premier code (discussion secondaire, 10/12/2026, QCM)
- **Qui** : toutes les personnes réelles, sponsors compris (25 personnes ; Team Warrior toujours exclue), chacune dans
  la tenue de son modèle actuel. Eric a deux skins : sa tenue officielle et la tenue Blackout.
- **Quelle carte** : n'importe quelle carte de la personne suffit.
- **Dialogues** : le buste reste celui du joueur ; le skin ne change que le personnage en 3D.
- **Codé** (sans attendre les modèles, accord de Corentin) : règles `src/moteur/skins.ts`, liste `REGLES.skins`,
  sauvegarde du skin porté (`skin`), 11 tests (`tests/skins.test.ts`) ; la rangée « Skins » du casier « Mes tenues » ;
  le personnage 3D du joueur qui change tout de suite (`habiller`, src/monde/scene.ts) et qui est repris au retour.
  Vu à l'écran avec Tony (robot `SKINS=1`, scène d'essai « skins »). **Pas encore** : le bouton sur la fiche de la
  carte, la pastille irisée et l'hologramme sur la grande carte.
- **À faire à l'arrivée des 9 modèles** : les alléger (`alleger-glb.mjs`), les ranger dans `src/monde/modeles/` ; le
  test de `modeles-monde` qui refuse un fichier sans personnage devra accepter les modèles des skins ; le pantin à
  15 pièces (`PIECES`, src/monde/modeles.ts).
- **À confirmer** : les cartes à plusieurs de Jo (stands Nemea et Prozis) et de Cocoach (stand WBC) comptent pour leur
  skin. **À savoir** : Yalouz et Yanis n'ont pas de carte dans le jeu, leur skin ne peut pas encore se débloquer ; le
  skin Cocoach est aujourd'hui le même modèle que le personnage du joueur ; le modèle de Micka est livré mais pas rangé
  dans le jeu (son skin attend).
- **Défaut du robot déjà là avant les skins** (constaté le 10/12, deux passages, avec et sans ce travail) :
  `LIEU=vestiaire` → « vestiaire/vestiaire-gardien → Mon équipe : la carte de la fiche est absente ou recouvre ses
  emplacements ». Non étudié ici (écran de la discussion principale) : à regarder par elle.

## Skins : cartes à plusieurs personnes (Corentin, 10/12/2026)
- Mots de Corentin : « Si une carte a une illustration avec deux personnes dessus, en priorité donner le skin dont le
  nom fait référence à la personne ; si le nom fait référence aux deux, alors le joueur gagne les deux skins. »
- Application : « JO & PROZIS » → Jo seule ; « Cocoach » (stand WBC) → Cocoach ; « StickiFlo » → StickiFlo.
- « TEAM NEMEA » (Jo, Améline, Johnny, Marwan dessinés) : **aucun skin** (QCM), comme Team Warrior.
- Remplace le point « à confirmer » plus haut. Codé : `REGLES.skins.cartesAPlusieurs`, `carteDeLaPersonne`, un test.

## Skins : bouton sur la fiche de la carte (discussion secondaire, 10/12/2026)
- Codé : bloc « Skin du monde » dans le volet « Style et cadre » de la fiche du monde (et sur l'ancienne fiche quand
  le monde est lancé) : `src/page/ecrans/skins.ts`. Vu à l'écran avec Malik ; ajouté au robot `SKINS=1`.
- **Deux sens du mot « skin »** : la ligne « Skin porté = pastille irisée + hologramme sur la grande carte » parle du
  *skin de combattant* d'une carte (un style posé sur la carte, déjà fait par la discussion principale dans
  `mon-lutteur.ts`), pas du skin 3D du joueur. Rien de plus à coder de ce côté pour les skins du joueur.


## Caméra dans les pentes et haut de l'écran (discussion secondaire, 10/12/2026 soir)

- **Signalé par Corentin sur iPhone** (photo non reçue) : caméra sous le sol dans les pentes de l'île principale, deux
  bulles superposées en haut à gauche, texte de Darius coupé.
- **Caméra** : elle n'était jamais sous le sol, mais son regard traversait une butte dans 5 % des vues de l'île
  principale (jusqu'à 6,7 m de terre devant le joueur). Réparé dans `camera-suivi.ts` (`cameraDegagee`,
  `hauteurSansTraverser`, `leveeSuivante`) : elle se rapproche d'abord, monte ensuite, vise le joueur. Un premier essai
  « monter seulement » levait la caméra de 25 m (joueur minuscule) : abandonné après photo. Test : balayage de toutes
  les îles dans `tests/camera-suivi.test.ts`.
- **Haut de l'écran** : l'annonce du ciel (« Le jour se lève ») passait sous la mini-carte et touchait la pastille des
  pièces (petit écran ou beaucoup de pièces) : elle s'affiche maintenant sous la mini-carte. Deux objectifs longs étaient
  coupés par « … » : l'objectif passe sur deux lignes. Contrôle : `node outils/apercu-jeu/essai-haut.mjs` (et `L=320`).
- **À confirmer par Corentin** : sans la photo, ce sont les défauts mesurés ; s'il en voyait d'autres, la renvoyer.
- **Vu au passage, non réparé** : l'étiquette d'alerte d'un personnage peut passer sous le bouton Montre.

## Skins : corps du skin, tête du joueur ; photo iPhone reçue (discussion secondaire, 10/12/2026 soir)

- **Décision de Corentin** : un skin ne change que le corps ; le joueur garde sa tête (`REGLES.skins.tete = 'joueur'`,
  `grefferTete` dans `src/monde/modeles.ts`). Vu à l'écran avec Tony, Malik et Eric (modèles 6 pièces). À revoir sur un
  vrai modèle 15 pièces à la livraison (le nom de la pièce « Head » est le même).
- **Photo iPhone reçue après coup** : les « deux bulles superposées » étaient deux icônes d'interaction « … » de deux
  personnages proches : elles s'écartent maintenant de côté (`ecarterIcones`, test dans `tests/monde.test.ts`). Le « texte
  de Darius coupé » est l'aperçu du message de la montre (`apercuMax`, 58 lettres, « … ») : c'est voulu aujourd'hui ;
  question posée à Corentin (phrase entière / message complet / laisser) : **« Laisser comme ça »**, rien de changé.
- Les réparations du haut de l'écran faites avant la photo (annonce du ciel, objectif sur deux lignes) restent : défauts réels.

## Poses réglées d'après des vidéos modèles (discussion secondaire, 10/12/2026 soir)

- **Demande de Corentin** : trois vidéos de techniques servent de modèles. Vidéo 1 (« Correct Double Leg ») : la double
  jambe. Vidéos 2 et 3 : de petites actions d'ambiance du monde ouvert, face à un personnage, **hors combat** (ni points,
  ni vainqueur). Méthode : découpe ffmpeg serrée (10 à 12,5 images par seconde sur le geste), poses clés décrites, nos
  poses réglées, planche « image de la vidéo / notre pose » montrée avant d'aller plus loin.
- **Fait : la double jambe** (`REGLES.monde.action.actions['double-jambe']`) : 7 poses clés au lieu de 5 (garde basse, pas
  de pénétration, genou au sol, poussée, bascule, au sol). Durée inchangée (1,65 s) ; le moment « renversement » finit à
  1,46 s. Tests de `tests/action-monde.test.ts` mis à jour (nouvelles règles de pose). Robot `ACTION=1` : aucun défaut.
- **Limite connue** : les modèles actuels ont 6 pièces (ni genou ni coude). Le « genou au sol » est donc un grand écart,
  les bras restent tendus. À reprendre avec les modèles à 15 pièces.
- **Vidéos 2 et 3 : poses clés relevées, rien de codé.** Vidéo 2 : prise tête contre tête, il tire vers le bas, l'autre
  plie les mains au sol, roulade avant, sur le dos, l'attaquant se relève poing levé. Vidéo 3 : deux hanchés (prise tête
  et bras, puis bras sous l'aisselle) : il entre la hanche, charge, l'autre passe jambes en l'air, lui finit un genou au
  sol. Attend l'avis de Corentin sur la planche de la double jambe, et ses choix (noms, bouton) avant de coder.
- **Les vidéos ne sont pas dans le dépôt** (contenu d'autres créateurs) : elles ont servi de modèle hors dépôt.
- **Crochet d'essai** : `window.__monde.tourner(angle, inclinaison)` place la caméra de côté (aperçu seulement), pour les
  photos de poses.

## Bouton d'action à trois gestes (discussion secondaire, 10/12/2026 soir)

- **Avis de Corentin sur les planches** : « pas mal pour un début, mais il faut attendre les pantins articulés pour
  vraiment juger ». Il propose d'écrire lui-même le détail de chaque image des vidéos pour mieux régler les poses.
- **Choix de Corentin (QCM)** : le bouton propose **les 3 gestes seulement** (Arraché de tête, Hanché, Bras à la volée ;
  noms validés) ; la Double jambe quitte le bouton du monde et reste pour les scènes de combat ; après un geste sur
  Malik, un gardien, le Rival… : **« Combat comme avant »** (sa phrase, puis son combat) ; images des boutons :
  **dessin simple tout de suite, illustration ensuite**.
- **Fait** : `REGLES.monde.action.proposees` et `actionsProposees()` ; trois boutons ronds à pictogramme
  (`src/page/pictos-geste.ts`, `.monde-actions` dans `src/page/ecrans/monde.ts` et `style.css`), un toucher lance le
  geste ; les poses des trois gestes (`actions['arrache-tete' | 'hanche' | 'bras-volee']`), la rotation du corps
  (`tourne`) ; relevé : le joueur garde le sens où il a fini (`face`), la roulade repart de « sur le dos »
  (`departReleve`). Tests : `tests/action-monde.test.ts` (3 nouveaux), `tests/pictos-geste.test.ts`.
- **Robot `ACTION=1`** : adapté (premier bouton = arraché de tête : le joueur finit debout, à quelques pas ; il revient
  devant Malik avant de recommencer). Les poses figées du relevé s'essaient toujours avec la double jambe.
- **Illustrations des boutons** : lot `outils/pieces-a-joindre/lots/gestes-boutons.json` (une planche 2 × 2, même style
  que les logos d'action : joueur blanc crème, autre doré, plus un « geste surprise »), page
  https://claude.ai/artifact/1NkbbP9BNxx9uuVWXyAhtZ. Sortie : `generations/gestes-boutons/planche-1.png`. À l'arrivée :
  découper (comme `outils/importer_actions.py`) en `public/ui/icones/geste-<id>.webp` et les poser dans les boutons.
- **À reprendre avec les pantins à 15 pièces** : prises serrées (coudes), genou au sol, passage au-dessus de la hanche ;
  l'arraché de tête fait reculer le joueur de plus de 2 m (à resserrer).
- **Illustrations posées (même soir)** : la planche `generations/gestes-boutons/planche-1.png` est arrivée, bonne ;
  découpée par `outils/importer_gestes.py` (grille 2 × 2 : `importer(..., cote=2)`) en
  `public/ui/icones/geste-<id>.webp` (arrache-tete, hanche, bras-volee, surprise). Les boutons montrent l'illustration
  (`illustrationGeste`) ; le dessin en traits reste en secours si l'image ne se charge pas ; un futur geste sans
  illustration montre « surprise ». Fusion dans `monde-ouvert` des trois gestes faite avec l'accord de Corentin.

## Essai de capture de mouvement, puis retour aux poses décrites (discussion secondaire, 10/12/2026 soir)

- **Demande de Corentin** : essayer une animation « quasi réaliste » par capture de mouvement (vidéo de deux lutteurs →
  deux mannequins 3D), à part, sans rien remplacer. Budget maximum : 20 €. Rien dépensé.
- **Outils regardés** (prix lus sur des comparatifs, non vérifiés sur les sites) : DeepMotion (une caméra, plusieurs
  personnes, offre gratuite de 25 crédits), Autodesk Flow Studio (non essayé), PINOC (une seule personne), Move AI (deux
  acteurs en offre entreprise, essai vers 995 $ : écarté), outils libres (licence « recherche » : écartés).
- **Deux essais réels dans DeepMotion** (vidéos de Corentin, hors dépôt) : salle (tenues noires, caméra à la main) et
  plage (caméra posée, shorts de couleurs différentes, geste décomposé). Dans les deux cas : deux squelettes de 52 os
  bien rendus, mais **placés à 1,7 m puis 4 m l'un de l'autre en profondeur**, prises non rendues, porté et projection
  perdus (un mannequin s'envole). Conclusion : une seule caméra donne deux silhouettes séparées, pas une technique de
  lutte au contact. Piste non essayée : chaque lutteur filmé seul.
- **Décision de Corentin** : « on laisse tomber », il décrira lui-même les scènes d'action. Page « Plans des scènes
  d'action » (`outils/plans-action/`, https://claude.ai/artifact/8ta9yCPhSn8WJ1QixY9h6t) : 4 scènes, 23 plans, détails
  modifiables, bouton « Copier » pour renvoyer ses corrections.
- **Question posée à la session locale** (fil n° 244) : ce que le compte Higgsfield permet (modèles plus réalistes,
  squelette, animation, vidéo vers mouvement). Pas de réponse à cette heure.


## Double jambe réglée d'après les descriptions de Corentin (10/12/2026)

- Corentin décrit lui-même les plans des scènes d'action (page « Plans des scènes d'action », `outils/plans-action/`). Son texte fait référence.
- Double jambe : rendu dès maintenant avec les modèles à 6 pièces : mains du défenseur sur les épaules puis sur le dos, jambe arrière de l'attaquant qui passe devant, bras du défenseur qui tape le sol, mains de l'attaquant sur les hanches.
- En attente des modèles à 15 pièces (aucun livré au 10/12) : coudes et genoux pliés, jambe à 90°, genou posé au sol, dos recourbé.

## Mannequin provisoire à 15 pièces pour le joueur et Malik (Corentin, 11/12/2026)

- En attendant les modèles articulés de la discussion locale, le joueur (`mannequin-bleu`) et Malik (`mannequin-rouge`) portent un
  mannequin neutre au gabarit à 15 pièces, fabriqué par `outils/mannequin-15/construire.py`. Le modèle de Malik reste rangé
  (`REGLES.monde.modeles.enReserve`). Retour des vrais skins : remettre `joueur: 'cocoach'` et `'club-malik': 'malik'`.
- Nouvelles pièces des poses : `buste`, `avantBras…`, `tibia…`, `main…`, `pied…` ; sans effet sur un modèle à six pièces.
- Double jambe : premier passage avec coudes, genoux et taille. Les corps ne se bloquent pas entre eux (aucune collision
  simulée : chaque pose est réglée à la main) ; les traversées se corrigent pose par pose. Réglage fin à poursuivre.

## Corps solides : les lutteurs ne se traversent plus (Corentin, 11/12/2026)

- Choix de Corentin (QCM) : « les deux, en deux temps » : d'abord les corps solides sur la double jambe (fait, sur le mannequin),
  ensuite un essai de vraie physique pour la chute finale du défenseur, une fois le premier temps validé.
- Règle : `src/moteur/corps-solides.ts`, chiffres dans `REGLES.monde.action.solide`, tests `tests/corps-solides.test.ts`.
  Une action l'utilise si elle porte `solide: true`. Nouveau réglage de pose : `cote` (décalage sur le côté, tête à côté de la hanche).
- Limites connues : pendant la bascule, un bras coincé entre les deux poitrines s'enfonce encore d'environ 7 % de la taille ;
  les trois gestes d'ambiance ne sont pas encore solides ; les poses de la double jambe restent à régler finement.
- Modèle de Cocoach « maximum de triangles et d'articulations » : annoncé prêt par Corentin, demandé à la discussion locale
  sur le fil n° 244 (dépôt attendu : `generations/modeles-3d/cocoach.glb` sur `generations-chrome`). Il remplacera le mannequin.

## Double jambe réglée plan par plan sur le pantin à 15 pièces (Corentin, 11/12/2026)

- Les six plans de Corentin sont posés avec genoux, coudes, taille et pieds à plat : garde basse, impact (tête à côté de la
  hanche), jambe avant à 90° et jambe arrière qui traîne, jambe arrière qui passe devant avec l'autre genou au sol, bascule,
  puis l'attaquant à genoux sur lui, hanches basses. Outil de réglage : `outils/plans-action/croquis.ts` (croquis de profil).
- Corrigé au passage : la règle des corps solides lisait mal la jambe droite (faute dans le nom de la pièce) ; un test le garde.
- Le relevé compte maintenant les genoux et les coudes pliés pour poser le corps au sol (`plusBas`, src/moteur/releve.ts).
- Reste à faire : mains du plan 4 vraiment derrière les genoux, mains du plan 6 sur les hanches, chute du défenseur (bascule).

## Double jambe : corrections de Corentin sur la planche (11/12/2026)

- Plans 2, 3 et 4 : une main sur chaque jambe par l'extérieur (nouveaux réglages `ecarteBras…` et `ecarteJambe…`, sur tous les modèles).
- Plan 4 : la jambe avant continue de pousser et pose le genou (pied et genou au sol entre ses jambes) ; la jambe arrière vient en
  appui sur le côté de l'adversaire, pied au sol, à peine fléchie.
- Fin : le bleu se jette sur le rouge, poitrine contre poitrine, corps en croix ; le rouge le retient. Positions de fin
  `en-travers` (attaquant) et `dessous` (défenseur). Relevé : celui du dessous d'abord (assis, un genou, debout) en s'appuyant sur
  l'autre, qui roule sur le ventre, repasse à quatre pattes et se relève (`REGLES.monde.releve.dessousDabord`).
- Conséquence : après une double jambe le joueur reprend la main environ 0,4 s plus tard qu'avant.
- Limite connue : pendant la bascule un bras de l'attaquant s'enfonce encore dans l'autre (environ 9 % de la taille) ; au relevé
  les corps ne sont pas solides (le rouge s'assoit à travers le bleu un court instant).

- **La grande aventure** (11/12) : vision complète validée par Corentin, référence dans `vision-grande-aventure.md` : passeport et tampons puis Mondial ; mystère Cocoach à SBH (Cocoach champion de SBH, dans le bunker) ; destinations SBH, USA (lutte au sol), Japon (sumo, lutte féminine), Russie (MMA, coups en seconde mise à jour, ours en lutte seulement), Afrique (sable, eau, compagnon animal) ; ordre imposé, visite libre payante (500 pièces l'aller-retour, 300 le trajet simple) ; un véhicule par destination ; nouveaux modes directement en 3D et réservés à leur destination ; une scène de combat par zone, chute dans l'eau = un point (remplace « sortie de zone seulement en combat de cartes ») ; arbitres à trois niveaux ; destinations futures en lots reliés par un train.

## Cocoach « équilibré » en 3D, version provisoire : essai dans l'aperçu (11/12/2026)

- Reçu de la discussion locale (page privée, fichier `cocoach-equilibre-etape1.glb`, empreinte vérifiée) : un modèle à squelette
  (une peau, 32 os, 8 966 triangles, une texture), et non des pièces rigides. Les 15 noms du gabarit sont des os.
- Essai (non gardé dans le dépôt) : branché à la place du joueur, il joue la double jambe sans changer une pose ; coudes, genoux
  et taille plient. Seul changement de code : quand un maillage et un os portent le même nom (« Head »), le pantin prend l'os.
- À décider avec Corentin avant de le brancher pour de bon : son poids (550 Ko, la limite est 150 Ko par modèle) et la greffe
  de tête des skins, qui ne marche qu'avec des pièces rigides. Défauts connus du fichier : pas d'yeux, mains et visage sans
  géométrie, cheveux et barbe déchirés ; une version corrigée est annoncée.

## Cocoach « équilibré » provisoire branché pour le joueur (11/12/2026, discussion secondaire)
- Décisions de Corentin (QCM) : le brancher tout de suite, l'alléger (limite 300 Ko), un skin = le personnage entier.
- Fichier : `src/monde/modeles/cocoach-equilibre.glb`, 241 Ko (reçu 550 Ko ; allégé par `@gltf-transform/cli optimize`,
  `--compress quantize --texture-compress webp`, sans simplifier ni fusionner : squelette de 32 os intact, 15 os du gabarit).
- Remplacement par la version corrigée : même nom de fichier, même allègement ; le test « modèle à squelette » dit s'il convient.
- `REGLES.monde.modeles.poidsMaxSquelette` (300 Ko) ; `REGLES.skins.tete` = `'skin'` ; `mannequin-bleu` gardé en réserve.
- Défauts connus du provisoire (silhouette mince, pas d'yeux, cheveux et barbe déchirés, couleurs pâles) : attendus, non retouchés ici.

## Eric en 3D branché, traducteur de squelette (11/12/2026, discussion secondaire)
- Décisions de Corentin (QCM) : faire le traducteur maintenant ; poids = détail selon le rôle (650 Ko pour les personnages
  importants, 300 Ko pour les autres).
- `outils/squelette-meshy/convertir.py` : renomme les os (LeftUpLeg → LeftLeg, LeftLeg → LeftShin, Spine02 → Body), met le
  personnage dans la pose de repos du Cocoach, réécrit tous les os sans rotation. Le jeu n'a pas changé d'une ligne.
- `src/monde/modeles/eric.glb` : 3,4 Mo reçus → 614 Ko (peau en 1024, forme intacte, 65 os). Il remplace l'ancien Eric à
  pièces (gardien du Vestiaire, skin). Le fichier reçu reste hors du dépôt (page privée de la discussion locale).
- Lot 41 : même outil pour chaque personnage ; dire pour chacun s'il est « détaillé » (`REGLES.monde.modeles.detailles`).
- Pas encore mesuré : le temps de chargement sur un vrai téléphone avec plusieurs personnages détaillés.

## Relevé solide et bras dégagé pendant la bascule (11/12/2026, discussion secondaire)
- Demande de Corentin : rendre le relevé solide et dégager le bras pendant la bascule.
- Bras : l'épaule peut s'ouvrir sur le côté (troisième façon de bouger). Enfoncement pendant la bascule : de 0,09 taille à 0,02.
- Anti-saut : `rendreSolide` et `releveSolide` reçoivent la mémoire de l'image d'avant (déplacement et bras limités en vitesse).
  Figé à un instant (photos, robot) : image seule, sans mémoire.
- Relevé : `releveSolide` (src/moteur/corps-solides.ts) ; l'attaquant cède, le défenseur garde son mouvement écrit.
  Mesure : sans, les bustes se traversaient de 0,125 taille quand le rouge s'assoit ; avec, contact simple.
- Pas fait : les trois gestes du bouton (toujours sans corps solides) ; la différence de hauteur du sol entre les deux n'est pas comptée.

## Les trois gestes du bouton rendus solides (11/12/2026, discussion secondaire)
- Accord de Corentin : rendre solides l'arraché de tête, le hanché et le bras à la volée (`solide: true`).
- Trois règles ajoutées à `rendreSolide` : debout on recule sans décoller ; celui qui passe par-dessus est soulevé (`leve`) ;
  on ne pousse jamais l'attaquant à travers l'autre (avant : seulement « jamais vers +z », faux quand il a fait demi-tour).
- `vitesse` 1,2 → 2,4 tailles par seconde (l'entrée au contact des gestes est rapide).
- Mesures image seule : plus aucun corps traversé (reste au plus 0,005 taille, tête coincée entre deux cuisses).
  En mouvement : jusqu'à 0,10 taille un court instant à l'entrée au contact. À reprendre quand Corentin corrige ces scènes.
- Vu sur les photos : à la fin du hanché et du bras à la volée, l'attaquant est maintenant à côté de l'autre, plus dessus ;
  les bras du défenseur au sol pointent vers le haut (dégagés) : à régler avec les poses.

## Trois défauts notés, réglés (11/12/2026, discussion secondaire)
- « Mon équipe » au Vestiaire et au club (robot) : ce n'était pas le jeu. Le robot cherchait la carte au patron classique
  (`.cf-face`) alors que la fiche montre aussi des cartes au patron des séries (`.cs-face`). Contrôle corrigé.
- Étiquette sous le bouton Montre : `ZoneBoutons.blocDroit` (bord gauche et bas du bouton, mesurés à l'écran).
- Arraché de tête : fin réécrite (pas de côté, `cote` 0,34 et `tourne` −1,2) ; le joueur finit à 0,1 m de son départ au lieu de −2,2 m.

## Lot des 24 personnages 3D : qui garde toute sa forme (Corentin, QCM du 11/12/2026)
- « Importants » (jusqu'à 650 Ko) : le joueur (Cocoach), les coachs, Malik et les rivaux. Tous les autres : 300 Ko.

## Lot des 24 personnages 3D : les trois premiers branchés (11/12/2026, discussion secondaire)
- C'est cette discussion qui intègre les 24 personnages (Corentin, 11/12/2026) ; la discussion de pilotage ne touche à rien.
- Cocoach corrigé (joueur, fichier `cocoach-equilibre.glb`, 595 Ko), Malik (`malik.glb`, 552 Ko, au club : fin du mannequin
  rouge) et le Rival (`rival.glb`, 554 Ko, ses cinq apparitions `rival-…`). Tous trois « détaillés », sans simplification.
- Les deux mannequins restent rangés (`enReserve`) pour les essais. L'île charge maintenant aussi le modèle du Rival.
- Vu sur les photos : debout et double jambe corrects pour les trois. À surveiller : pieds légèrement pointés vers le bas
  au repos ; Cocoach mesure 1,75 (les autres 1,70). Les 21 autres attendent l'accord de Corentin sur ces photos.

## Lot des 24 personnages 3D : 19 branchés (11/12/2026, discussion secondaire ; photos validées par Corentin)
- Cocoach : un seul fichier `cocoach.glb` (joueur, Cocoach de la Route et des Nations, skin, référence du traducteur) ;
  `cocoach-equilibre.glb` supprimé. Les pieds un peu pointés au repos sont gardés tels quels (Corentin).
- Remplacés par leur modèle à squelette, même nom : christophe, coachdavilutte, jo, johnny, marwan, pedro, quentin,
  resul, tengiz, tony, yanis. Nouveaux : `commentateur` (Compétition, Île des Lutteurs), `arbitre-club` (Compétition,
  club), `eric-incognito` et `tony-incognito` (École ; `memePersonne` : mêmes phrases que la personne).
- « Coachs » compris comme les professeurs de l'École : Eric, Tony, Resul, David (650 Ko, forme entière, texture 1024 ;
  Tony : texture 832 pour passer). Les autres : 300 Ko = texture 512 et forme simplifiée à 40 % des triangles
  (`--simplify-ratio 0.4 --simplify-error 0.003`) ; Jo (texture 384) et Tengiz (448) : `0.35` et `0.008`.
- Phrases de garde écrites pour le commentateur et l'arbitre (2 chacun) : à relire par Corentin.
- Pas branchés, en attente d'une décision : les 5 aventuriers (tenues du joueur ?) et `lutteur-pieces`.
  Non livrés : resul-incognito, micka, yalouz (garde son modèle à pièces), aventuriere-beach.
- Dossier des modèles : 8 Mo (un lieu ne charge que les siens).
