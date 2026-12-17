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



## Carte « USA » du hall : New York (Corentin, 10/12/2026, discussion à part, branche `claude/monde-ouvert-usa-map-3xvjmq`)
- **Demande** : pas une île, une grande carte de la taille de tout l'archipel ; New York, un grand parc au centre de Manhattan, des immeubles autour ; tous les bâtiments utiles de l'archipel avec les mêmes interactions (la base commune des futures cartes) ; une tour de combat inspirée des championnats universitaires américains ; bords fermés par des barrières naturelles ou une autoroute barrée ; codes du monde ouvert, fidélité aux lieux réels.
- **Réponses de Corentin (QCM)** : Manhattan entier, stylisé (Hudson à l'ouest, East River à l'est, baie au sud, ponts et tunnels barrés, autoroute barrée au nord) ; la tour s'appelle « Tour des Champions universitaires » (pas de nom ni de logo de marque), à Midtown ; **trois modes au choix dans le hall de la tour** (tableau de 5 combats, un combat par étage sur 30 étages, montée sans filet) ; tous les bâtiments de l'Île principale, de l'Île Compétition et de l'Île Sociale, même sauvegarde, sans ponts à gardiens.
- **Plan en 5 étapes** : 1 le terrain ; 2 le guichet USA (aperçu d'essai) ; 3 les bâtiments utiles ; 4 la tour (chiffres par simulation) ; 5 fin de lot (cartes, montre, dialogues, prompts d'images, séance iPhone).
- **Étape 1 codée (le terrain seul)** : règles `src/moteur/ville.ts`, chiffres `REGLES.monde.newYork`, lieu `src/monde/new-york.ts` (`LIEUX.newyork`), dessin `src/monde/ville3d.ts`, 11 tests (`tests/ville.test.ts`). 206 pâtés de maisons, 381 immeubles (5 quartiers de hauteurs différentes, 5 gratte-ciels à leur place), Central Park (3 lacs, 2 buttes, allées, 108 arbres), 6 squares, 3 ponts et 2 tunnels barrés, l'autoroute barrée du nord. Visible seulement par les scènes d'essai `#scene=newyork` et `#scene=newyork-parc`.
- **À confirmer par Corentin** : la taille (89 000 m², soit 3 fois la surface de terre de toutes les îles réunies, 53 s de course du nord au sud ; un seul jeu de chiffres à changer pour la réduire) ; l'arrivée à Battery Park (pointe sud) ; Broadway en diagonale n'est pas tracé.
- **Pas encore** : aucun bâtiment utile, pas de tour, guichet USA toujours fermé, mini-carte et Carte en grand non adaptées (rond vert), textes des panneaux « route barrée », aucun personnage. Non vérifié : un vrai iPhone (fluidité, caméra dans le dos entre les immeubles).
- **Étapes 2 à 5 codées (10/12/2026)**, après la validation de Corentin (taille et arrivée à Battery Park validées ; Broadway tracée ; trottinette électrique demandée) :
  - **Broadway** : avenue en diagonale d'Union Square à l'angle sud-ouest de Central Park puis au nord-ouest (`REGLES.monde.newYork.broadway`) ; aucun immeuble dessus.
  - **Trottinette électrique** : bouton rond en bas à droite, en ville seulement (`src/moteur/trottinette.ts`, `REGLES.monde.trottinette` : 17 m/s au lieu de 8). On la range en entrant dans un bâtiment.
  - **Guichet USA** : `essai: true` dans `REGLES.hall.aventures` ; fermé pour les joueurs, ouvert seulement dans l'aperçu d'essai (`ouvrirAventuresEssai`, appelé par `outils/apercu-jeu/apercu.ts`). Arrivée à l'héliport de Battery Park (`REGLES.hall.arrivees`), vol « WBC 002 ». L'hélicoptère et la borne ramènent au Hall. Une sauvegarde placée à New York et ouverte dans le vrai jeu ramène au point sûr (`lieuPermis`).
  - **Bâtiments utiles** : 26 éléments repris de l'archipel avec les mêmes identifiants, fenêtres et intérieurs (`REGLES.monde.newYork.lieux`, `construireNewYork`), placés sur des lieux réels (club à Central Park South, boutique sur la 5e Avenue, quêtes et kiosque à Times Square, classement au pied de l'Empire State, Route des Nations au siège des Nations unies, etc.). **Retour sur la bonne carte** : le jeu retient la grande carte d'où le joueur est entré (`depuis` dans la position ; `origineApres`, `sortieVers` dans `src/moteur/position.ts`) et l'y fait ressortir.
  - **Tour des Champions universitaires** (`src/moteur/tour.ts`, `REGLES.tour`, 15 tests) : bâtiment à Midtown, hall avec trois épreuves. Tableau : 5 combats d'affilée, une défaite élimine. Étages : 30 étages, champion des États-Unis tous les 5 étages, une défaite ramène au dernier palier. Sans filet : l'Endurance ne revient qu'en partie (+50 %, au moins 50 % au départ), une défaite renvoie au rez-de-chaussée, record gardé. Chaque combat est un combat du monde (`REGLES.cartesNiveaux.combats`) : expérience pour le lutteur et son équipe. **Chiffres à confirmer** ; simulation : `npx tsx scripts/simuler-tour.ts`.
  - **Cartes** : la mini-carte et la Carte en grand dessinent la ville (pâtés de maisons, parc, lacs, Broadway) ; pas de vue « Archipel » en ville.
  - **Caméra en ville** : elle ne recule jamais dans un immeuble ; empêchée de reculer, elle monte et regarde d'en haut (`vueDegagee`, `hauteurVue`).
- **Reste ouvert** : chiffres de la tour ; images et modèles 3D (page « Pièces à joindre ») ; panneaux « route barrée » sans texte ; habitants et dialogues propres à New York ; la montre et « Y aller » non vérifiés en ville ; ouverture du guichet aux joueurs (décision de Corentin, après la séance iPhone).

### Tour des Champions : la grande montée et les lutteurs des maisons (Corentin, 10/12/2026)

- **Demande** : s'inspirer de la tour de combat d'un dessin animé (règles retrouvées : 251 étages, +10 / −10 étages jusqu'à
  l'étage 190, prime qui grandit, chambre à l'étage 100, plus d'argent à partir de 200, 10 victoires avant 4 défaites pour
  défier un maître d'étage, délai de 90 jours, 21 maîtres aux étages 230 à 250). Seule la partie « 10 victoires, 21 maîtres »
  a été confirmée par une recherche ; le reste vient de la mémoire de Claude. Aucun nom ni personnage repris.
- **Réponses (QCM)** : on garde les trois épreuves et on ajoute la montée en 4e ; 250 étages ; les lutteurs des maisons :
  chacun une fois par semaine ; récompense : de l'or, et parfois un objet.
- **Fait** : 4e épreuve « Le registre de la grande montée » dans le hall ; six lutteurs américains dans les maisons (les
  mêmes maisons servent à l'archipel et à New York), cachés tant que la carte USA est fermée. Détail des règles : cahier des
  charges, « La Tour des Champions universitaires ». 24 tests (`tests/tour-montee.test.ts`).
- **Simulation** (`FORT=1 npx tsx scripts/simuler-montee.ts 200`) : l'étage 200 à la force « ordinateur fort » était presque
  impossible (1 à 2 % de réussir 10 victoires avant 4 défaites, même pour un expert). Passé à « normal, carte de niveau 3 » :
  environ 29 % par tentative pour un expert (Légendaire niv. 25), 11 % pour un confirmé, 1 % pour un débutant. **À confirmer.**
- **Reste** : pas d'illustration propre aux six lutteurs (ils ont le personnage standard du monde) ; la chambre de l'étage 100
  n'est qu'une prime, pas une pièce à visiter.

## Combat 3D : quatre réponses de Corentin (discussion « combat 3D », 10/12/2026, QCM)
- **Animations** : on attend le retour de Higgsfield (essais `3d-combat-lutteur-squelette` et `3d-combat-essai-double-jambe`) ;
  aucune animation de combat posée par le code d'ici là. Remplace « poses à la main » du 09/12.
- **Apparence** : un modèle articulé (gabarit à 15 pièces) par personnage ; pas de mannequin rouge et bleu provisoire.
- **Adversaires** : tous les combats du monde passent en 3D dès la première version, pas Malik seul.
- **Sortie de zone en 3D** : les deux. L'action « Sortie de zone » reste, et sortir du cercle en marchant ou poussé donne
  aussi 1 point, retour au centre. **Remplace, pour le tapis 3D,** « seulement en combat de cartes » du 10/12 (qui reste vrai
  dans le monde hors tapis). Règle nouvelle : détails à préciser en QCM, simulation avant/après, l'ordinateur doit connaître le bord.
- **Ordre choisi** : rien n'est codé tant que les modèles ne sont pas revenus.
- État vérifié le 10/12 au soir : la page https://claude.ai/artifact/67GPJyFMqMfDpcFojS4hRk a été annoncée sur le fil n° 244
  le 10/12 (4 h 36 UTC), puis le gabarit à 15 pièces (7 h 13 UTC : `gardien` et `cocoach` d'abord, puis les 14 créateurs dont
  Malik). Aucune livraison « Modèles 3D » depuis le 08/12, aucune réponse sur le fil.
- À vérifier au retour des modèles : quels adversaires du monde n'ont encore aucune demande au gabarit à 15 pièces (gardiens
  de pont, Toto, Coureur, fantômes, avis de recherche).
- Robot `ACTION=1` (10/12 au soir) : double jambe, relevé, départ direct du combat de Malik et journée finie marchent ;
  « le bouton reste affiché pendant l'animation » vu deux fois (la photo ne montre pas le bouton : robot à vérifier) ;
  « le joueur ne reste pas à un pas du gardien » (0,82 m) vu une fois sur deux.
- **Premier modèle à 15 pièces reçu (essai, 10/12 au soir)** : `aldric-4000.glb`, page https://claude.ai/artifact/LQspaFKNpY9roLsRuqqdAQ
  (transmis par la session de synchronisation à la demande de Corentin). Mesuré avec `mesurer-glb.mjs` : md5 conforme, 340 Ko,
  4 040 triangles, les 15 nœuds du gabarit, ni squelette ni animation (comme prévu : le jeu anime les pièces). **Pliage essayé
  hors du jeu** (photo `photos/aldric-4000-garde.png` : garde de lutte, genoux à 85°, coudes à 110°) : aucun vide aux coudes,
  aux genoux ni aux épaules ; le short dépasse un peu derrière la hanche quand la cuisse monte. Sens des rotations sur X local :
  cuisse vers l'avant = négatif, genou qui plie = positif, torse penché en avant = positif, coude qui plie = négatif.
  Pas encore essayé : dans le jeu, sur téléphone, et à deux corps en contact.

## Combat 3D : les chiffres (Corentin, discussion « combat 3D », 10/12/2026 au soir, QCM)
- Rendu d'Aldric à 15 pièces (4 000 triangles) : **validé**. Correction de Corentin (coach) sur ma pose d'essai : **la garde de
  lutte, c'est une jambe devant et une derrière, les deux légèrement fléchies** (pas pieds côte à côte, pas accroupi). La photo
  `photos/aldric-4000-garde.png` ne montre donc que le pliage des articulations, pas une garde juste.
- **Déroulé : au chrono**, plus de tours. 3 périodes de 45 secondes réelles ; le joueur voit un chrono de 3 minutes qui défile
  en accéléré (× 4) ; **le chrono tourne tout le temps**, aussi pendant la fenêtre de réponse et la cinématique.
- **Recharge d'une touche** : 0,5 s par point de coût, et plus lente selon la zone d'endurance (proposé : verte 0,5 s,
  orange 0,75 s, rouge 1 s par point ; chiffres orange et rouge à confirmer).
- **Fenêtre de réponse** : 1,5 s. **Sans réponse** : comme contre une action ratée ou une feinte, sans coût d'endurance.
- **Distance** : attaque possible seulement à portée (environ 1,5 m) ; lancée de très près (moins de 1 m), la fenêtre de
  réponse tombe à 1 s.
- **Sortie de zone en marchant ou poussé** : un pied hors du cercle = 1 point pour l'autre, retour au centre.
- Conséquence : l'équilibrage du combat de cartes (10 tours) ne vaut plus pour le combat 3D ; simulation à refaire.
- **Ce que voit celui qui répond** : selon le niveau de l'adversaire. Facile : le nom de la technique s'affiche ; normal : le
  début du geste seulement ; fort et expert : un simple signal « il attaque ».
- **Victoire** : comme en cartes, 2 périodes gagnées sur 3 ; 10 points d'écart arrêtent la période.
- **Récupération d'endurance** : en continu, plus vite hors de portée de l'adversaire ; chiffres à régler par simulation.
- **Recharge par zone, confirmée** : 0,5 s par point en zone verte, 0,75 s en orange, 1 s en rouge.
- Pas encore tranché : que fait l'ordinateur sur le tapis (déplacement, moment où il attaque) ; contre qui joue un
  adversaire « expert » ; rayon du cercle.

## Combat 3D, étape 1 : les règles du chrono sont codées, sans affichage (10/12/2026 au soir)
- `src/moteur/combat-chrono.ts`, chiffres dans `REGLES.combatChrono`, 29 tests (`tests/combat-chrono.test.ts`), cahier des
  charges complété. Un échange (technique lancée + réponse) est jugé par `jouerTour` du combat de cartes : toutes les règles
  d'actions restent les mêmes. Trois ajouts au moteur de cartes, sans effet sur lui : option `sansReponse`, `pointHorsTour`,
  `finirPeriodeAuTemps`.
- **Choix pris par Claude, à confirmer par Corentin** : (1) on LANCE une attaque ou une feinte, défenses et contres ne
  servent qu'à répondre ; (2) une technique partie avant la fin du temps va au bout ; (3) tapis de 9 m de diamètre, départ à
  2 m l'un de l'autre, déplacement à 2,5 m/s ; (4) « poussé » = une attaque qui marque fait reculer l'adversaire de 0,5 m ;
  (5) une action jouée à l'écran dure 2,5 s pour toutes ; (6) la passivité des cartes reste (3 échanges sans attaquer).
- Pas fait : l'ordinateur sur le tapis (étape 2), la simulation (étape 3), tout l'affichage (attend les modèles).
- **Durée d'une action à l'écran : 1,8 s au lieu de 2,5 s** (Corentin, 11/12/2026). Remplace le point (5) ci-dessus. Les
  89 scènes de `scenes-combat-validees.md` ont chacune leur durée (4 à 1,5 s, 27 à 2 s, 37 à 2,5 s, 21 à 3 s) : à trancher
  avec Corentin, 1,8 s pour toutes ou chaque scène raccourcie dans la même proportion (2,5 → 1,8).

## Combat 3D, étape 2 : réponses de Corentin (11/12/2026, QCM) — pas encore codé
**L'ordinateur sur le tapis**
- **Déplacement** : selon son style de lutte ET son niveau (les deux comptent).
- **Rythme** : une fois à portée, il attend selon son niveau (proposé : facile 2 à 3 s, normal 1 à 2 s, fort 0,5 à 1 s,
  expert presque tout de suite).
- **Souffler** : en zone rouge, normal, fort et expert reculent hors de portée quelques secondes puis reviennent ; le facile
  jamais. Il ne joue toujours pas l'action « Fuite stratégique ».
- **Le bord** : facile, il n'y fait pas attention et peut sortir seul ; normal, il évite de sortir ; fort et expert, ils
  évitent le bord et cherchent à y pousser le joueur.

**Corrections aux choix pris seul à l'étape 1**
- **Durées à l'écran** : chaque scène validée est raccourcie dans la même proportion (× 0,72) : 1,5 → 1,1 s ; 2 → 1,45 s ;
  2,5 → 1,8 s ; 3 → 2,15 s. Remplace « 1,8 s pour toutes ».
- **Lancer** : **toutes les actions** peuvent être lancées (défenses et contres compris), et **seule l'action qui réussit se
  joue** à l'écran. Remplace « attaques et feintes seulement ». Lecture de Claude, à vérifier à l'usage : la scène montrée
  est celle de l'action gagnante de l'échange ; si aucune ne réussit, rien de spécial ne se joue.
- **Poussé** : une attaque qui marque fait reculer l'adversaire de 0,25 m par point marqué. Remplace « 0,5 m pour toutes ».
- **Passivité** : les deux. 15 s réelles sans lancer d'attaque (1 minute au chrono affiché), ou 3 échanges de suite sans
  attaquer : 1 point pour l'autre.
- Confirmés sans changement (aucune remarque de Corentin) : une technique partie avant la fin du temps va au bout ; tapis de
  9 m, départ à 2 m, déplacement à 2,5 m/s. À lui redemander s'il veut y revenir.

## Combat 3D, étape 2 : codée, sans affichage (11/12/2026)
- Les quatre corrections (durées en proportion, toutes les actions se lancent, recul de 0,25 m par point, passivité au
  temps) sont dans `src/moteur/combat-chrono.ts` ; l'ordinateur sur le tapis dans `src/moteur/cerveau-tapis.ts`, chiffres
  dans `REGLES.combatChrono.ordi`. 60 tests pour le chrono et l'ordinateur ; 1 921 tests verts ; cahier des charges à jour.
- **Défaut trouvé en mesurant, corrigé** : deux lutteurs qui visaient chacun leur distance se dépassaient et repartaient sans
  fin ; aucun échange, seulement des passivités (2 affiches sur 3). Réparé (arrêt en place, ralentissement à l'arrivée) et
  couvert par un test sur les 49 paires de styles.
- **Première mesure, 60 combats ordinateur contre ordinateur par affiche, lutteurs identiques** (à reprendre à l'étape 3) :
  normal Attaquant contre fort Contreur : 17 % de victoires, 54 s, 21 échanges ; facile contre fort (Équilibrés) : 2 %, 41 s,
  17 échanges ; normal Rusé contre normal Endurant : 48 %, 82 s, 19 échanges, 5,6 passivités par combat.
  **À régler** : (1) les périodes finissent le plus souvent par 10 points d'écart en 20 à 25 s, un combat dure 40 à 80 s au
  lieu de 135 ; (2) aucune sortie de zone à pied entre ordinateurs ; (3) les styles qui attendent ou ressortent prennent
  beaucoup de passivités ; (4) un échange toutes les 2,5 s environ, car l'ordinateur répond tout de suite.
- **Choix pris par Claude, à confirmer** : la durée d'une action vient de la famille de l'action qui réussit (en attendant le
  tableau scène par scène) ; l'ordinateur répond sans délai ; le Second souffle et la Lutte ne se jouent pas sur le tapis ;
  le style « attend » patiente 5 s ; souffler dure 3 s.

## Combat 3D, étape 3 : réponses de Corentin (11/12/2026, QCM) — pas encore codé
- **Durée des combats** : ralentir le rythme. On garde les 10 points d'écart ; recharge, hésitation et délai de réponse de
  l'ordinateur sont réglés pour qu'une période aille le plus souvent au bout de ses 45 s (visé : une dizaine d'échanges
  par période, comme les 10 tours des cartes).
- **Délai de réponse de l'ordinateur** : selon son niveau (proposé : facile 0,8 à 1,4 s, et il lui arrive de ne pas répondre
  à temps ; normal 0,5 à 1 s ; fort 0,3 à 0,6 s ; expert 0,2 à 0,4 s). Remplace « il répond tout de suite ».
- **Passivité des styles qui attendent ou ressortent** : la règle des 15 s ne change pas ; l'ordinateur surveille son
  compteur et lance une attaque avant la pénalité (le facile l'oublie parfois). À l'affichage : un avertissement pour le
  joueur quelques secondes avant.
- **Le bord** : plus de recul, 0,4 m par point marqué au lieu de 0,25 m.

## Combat 3D, étape 3 : codée et mesurée, sans affichage (11/12/2026)
- Codé : recul de 0,4 m par point ; temps de réaction de l'ordinateur par niveau ; il évite les deux passivités (15 s, et
  3 échanges sans attaquer) ; une **reprise de 1 s** après chaque échange (personne ne lance, on se replace). Joueur simulé
  du tapis : `scripts/outils-mesure-tapis.ts` ; mesure : `npm run tapis -- 1000`. 1 929 tests verts, 68 pour le tapis.
- **Résultat (1 000 combats par niveau, cartes au hasard)** : facile 75,5 % (cible 80), normal 62,1 % (60), fort 47,0 % (45),
  expert 47,2 % (pas de cible). Combat d'environ 1 minute, 8 à 9 échanges par période, une période sur trois au bout du temps,
  un combat sur trois fini par tombé.
- **Malik sur le tapis** (300 combats par affrontement, carte du joueur au hasard) : 73 %, 65 %, 47 %, 33 %, 22 % de victoires
  du 1er au 5e affrontement du jour.
- **Ce que la mesure a appris, à dire à Corentin** : (1) ralentir le rythme ne fait PAS durer les périodes. En combat de
  cartes aussi, avec les mêmes joueurs, une période dure 8 à 9 tours sur 10, plus de la moitié s'arrêtent à 10 points d'écart
  et presque un combat sur deux finit par tombé : ce sont les règles des actions qui finissent les périodes, pas le temps.
  Essais de reprise de 0 à 2,5 s : durée du combat de 59 à 67 s seulement, et moins d'échanges. Reprise gardée à 1 s.
  Pour des combats plus longs, il faudrait toucher à l'écart de 10 points ou au tombé sur le tapis : à lui de décider.
  (2) Avec un joueur aux réflexes d'humain, le rythme est d'un échange toutes les 4 à 5 s, pas 2,5 s. (3) Le facile reste à
  75 % pour une cible de 80 %, comme en cartes (76 %). (4) Sur le tapis, l'expert n'est pas plus dur que le fort pour le
  joueur simulé (en cartes : 18 % contre 44 %) : sa lecture du jeu sert moins quand l'un lance et l'autre répond. À revoir.
  (5) Le joueur gagne encore 1 à 3 points par combat sur la passivité de l'ordinateur, et 1,6 sortie de zone par combat
  contre le facile.
- **Chiffres changés par Claude pendant le réglage** : reprise 0 → 1 s (nouveau réglage) ; oubli de la passivité : facile
  0,5 → 0,9, normal 0,1 → 0. Rien d'autre.
- **Demande de Corentin (11/12/2026) : des salles de combat en ligne pour essayer le combat 3D avec un ami.** Pas codé. Les
  règles du chrono sont prêtes pour cela (même graine = même combat, état transmissible). Il faut d'abord l'affichage du
  tapis ; ensuite : une salle à code comme le combat entre amis existant (`src/page/enligne.ts`), en temps réel cette fois
  (positions et touches envoyées en continu). Attention : le serveur suit la version des joueurs, donc l'essai en version
  de test ne marchera qu'après une publication du soir, ou sans nouvelle règle serveur.

## Combat 3D, après l'étape 3 : réponses de Corentin (11/12/2026, QCM)
- **Durée** : on garde ainsi (combats d'environ 1 minute, mêmes règles qu'en cartes). À juger sur un vrai téléphone.
- **Facile** : on le laisse à 75 %, comme en cartes.
- **Expert** : le rendre plus dur. **Fait** : il n'attaque plus « presque tout de suite » mais après 0,5 à 1 s, comme le fort
  (celui qui lance le premier se découvre : l'autre répond en connaissant la situation). Joueur simulé : 47,2 % → **38,9 %**
  (1 000 combats). Attendre plus longtemps (1 à 2 s) ne change plus rien (37,8 %). Annoncé à Corentin : « environ 30 % » ;
  les chiffres seuls n'y mènent pas. Pour aller plus bas, il faudrait un expert qui choisit sa réponse en fonction de la
  technique qu'il voit arriver : une nouvelle règle du cerveau, à lui proposer.
- **Suite** : on attend tous les modèles articulés avant tout affichage. Les salles en ligne viendront après l'affichage.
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

### Chambre de l'étage 100, habitants et panneaux de New York (Corentin, 10/12/2026)

- **Demande** : « La chambre de l'étage 100 doit être une pièce à visiter en plus d'une prime » (lu ainsi : la dictée a écrit
  « clim ») ; bilan précédent validé : dialogues des habitants, panneaux, Kit communication à l'ouverture du guichet.
- **Fait** : la chambre (lieu `tour-chambre`, 14 × 12 m : lit, fenêtre, carnet), par « L'ascenseur des chambres » du hall,
  fermé sans la clé ; 10 habitants et 9 panneaux « route barrée » à New York (textes : `REGLES.monde.newYork`).
- **Choix de Claude, à confirmer** : le contenu de la chambre, les dix habitants et leurs phrases.
- **Reste** : le Kit communication WBC (à l'ouverture du guichet USA aux joueurs).


## Essai de style « Tokyo » (Corentin, 10/12/2026, branche `claude/monde-ouvert-usa-map-3xvjmq`) — carte USA en pause
- **Demande** : juger jusqu'où monter en qualité visuelle (esprit dessin animé peint, belle eau, ombres douces, ciel soigné,
  lumière chaude ; on s'inspire d'un niveau de qualité, on ne copie rien), sur un petit quartier fidèle au vrai Tokyo, et
  essayer le format paysage. Sans quêtes ni bâtiments utiles. À part : rien ne change dans l'archipel ni à New York.
- **Réponses (QCM)** : Asakusa ; décors 3D à faire générer : porte et temple, boutiques, mobilier de rue, arbres ; comparaison :
  le même quartier dans les deux styles, avec un bouton.
- **Fait** : page à part `outils/essai-tokyo/` (plan `quartier.ts` + 7 tests `tests/essai-tokyo.test.ts`, formes `formes.ts`,
  rendu `monde.ts`, page `main.ts`/`index.html`, construction `node outils/essai-tokyo/construire.mjs` → un seul fichier de
  767 Ko). Bouton STYLE, panneau ESSAI (couches une à une : décors, sols, eau, ciel, ombres, pétales ; caméra du jeu ou basse ;
  finesse ; « Mesurer la fluidité »), format paysage. Lot de 18 prompts 3D `outils/pieces-a-joindre/lots/3d-tokyo-essai.json`
  (plafond 4,4 Mo au total) ; un modèle reçu déposé dans `outils/essai-tokyo/modeles/tokyo-<nom>.glb` remplace seul la forme
  provisoire. Photos : `docs/monde-ouvert/photos/essai-tokyo/`.
- **Mesures (ordinateur sans carte graphique, donc seulement relatives)** : nouveau style sans ombres ≈ même coût que le style
  actuel ; les ombres douces multiplient le temps par image par 2,5 environ ; eau, ciel, sols peints et pétales coûtent peu.
  La vraie fluidité se mesure sur l'iPhone avec le bouton de la page.
- **Constat** : la caméra du jeu (haute, plongeante) ne montre jamais le ciel en portrait ; une caméra plus basse change plus
  l'image que tout le reste. Décision à prendre par Corentin.
- **Pour retirer l'essai** : supprimer `outils/essai-tokyo/`, `tests/essai-tokyo.test.ts`, le lot `3d-tokyo-essai.json` (et sa
  ligne dans `lots/LISEZ-MOI.md`), `docs/monde-ouvert/photos/essai-tokyo/`. Rien d'autre n'en dépend.
- **Validé par Corentin (10/12/2026, après essai sur son iPhone)** : « Je valide le nouveau style ». Mesure réelle sur
  l'iPhone : 59 à 60 images/s dans les deux styles, y compris devant le temple (160 495 triangles, ombres douces allumées).
  Les ombres douces ne sont donc pas un frein sur son téléphone ; reste à mesurer sur un téléphone plus ancien.
- **Défaut vu sur ses photos** : sur la rive, sous un cerisier, la caméra du jeu passe en vue droite du dessus et le joueur
  devient minuscule (dans les deux styles). À corriger.
- **Réponses de Corentin (QCM, 10/12/2026)** : suite = finir Tokyo d'abord (poser les 18 décors générés, corriger les défauts,
  juger le résultat final avant d'aller plus loin) ; caméra = un bouton pour choisir (basse ou celle du jeu) ; format paysage
  validé.
- **Fait** : bouton rond « VUE » (caméra basse / caméra du jeu). Défaut de la plongée sous les arbres corrigé : un arbre ne
  déplace plus la caméra (`BATIMENTS` seuls la font plonger, `ARBRES` à part) et le joueur caché par un décor reste visible en
  silhouette bleue. Un test de plus (8). Photo : `photos/essai-tokyo/silhouette-arbre.jpg`.

## Aperçu du nouveau style sur l'archipel et New York (Corentin, 10/12/2026, branche `claude/monde-ouvert-usa-map-3xvjmq`)
- **Demande** : « un aperçu du nouveau style sur les USA et sur l'archipel ». **Réponses (QCM)** : ambiance + un coin refait ;
  les deux cartes ensemble.
- **Fait, dans l'aperçu d'essai seulement** (bouton rond « STYLE » à gauche, qui recharge la page ; rien dans le vrai jeu) :
  `outils/apercu-jeu/style-essai.ts`. Ambiance : couleurs chaudes et contrastées, ombres plus fines, mer à vaguelettes et
  reflets, grands sols peints (taches douces). Décors refaits avec les outils de l'essai Tokyo : à New York, immeubles
  (boutiques, auvents, vitres, corniche, réservoir d'eau) et arbres à moins de 62 m de l'héliport, de l'entrée sud du parc et
  de la tour ; sur les îles, tous les arbres (palmiers, cocotiers, cactus, tamariniers) et les maisons où l'on entre.
- **Dans le code du jeu** : un seul crochet, `styleEssai()` dans `src/monde/scene.ts` (deux appels, sans effet quand
  `window.__styleEssai` est absent, donc sans effet pour les joueurs).
- **Mesures** : décor refait ≈ 280 000 triangles à New York (1,4 million au premier essai : rayon réduit, formes simplifiées),
  ≈ 77 000 sur l'Île principale. Images par seconde à mesurer sur l'iPhone (compteur « i/s » en haut à droite).
- **Limites connues** : les maisons refaites perdent leur enseigne ; les bâtiments utiles de New York et les gratte-ciels
  lointains restent en volumes simples ; le ciel est celui du jeu.
- **Pour retirer** : supprimer `outils/apercu-jeu/style-essai.ts`, son bloc dans `apercu.ts`, le crochet `styleEssai` de
  `scene.ts`. Photos : `docs/monde-ouvert/photos/style-essai/`.

## Nouveau style appliqué au monde ouvert (Corentin, 10/12/2026 : « je valide le style, on peut l'appliquer au jeu complet du mode ouvert »)
- **Réponses (QCM)** : nouveau style par défaut + un réglage pour revenir au style simple ; archipel et New York dans un
  seul lot ; intérieurs compris, meubles compris ; le bouton VUE (caméra basse) avec ce lot.
- **Plan en 5 étapes** : 1 le style dans le vrai jeu, avec son réglage ; 2 l'archipel entier (enseignes des maisons,
  rochers, ponts) ; 3 New York entier (détail de près, simple de loin) ; 4 sécurité fluidité (le jeu allège tout seul) ;
  5 intérieurs et meubles, puis fin de lot (robot sur tous les lieux, photos, séance iPhone, Kit communication).
- **Étape 1 faite** : réglage `style` (« nouveau » par défaut, « simple ») dans `ReglagesMonde`, choisi sur la Caméra de
  Corentin (« Changer le style du monde »), gardé dans la sauvegarde (une ancienne sauvegarde prend « nouveau »). Dessin :
  `src/monde/style.ts` (ex-aperçu), outils communs `src/monde/peint.ts` (l'essai Tokyo s'en sert aussi). Le robot de test
  garde le style simple (image légère). Le bouton STYLE de l'aperçu est retiré : le réglage du jeu le remplace.
- **Constat pour le bouton VUE** : le jeu a déjà le choix de caméra (« dans le dos », basse, par défaut ; « vue de haut »)
  sur la Caméra de Corentin. Il reste à ajouter la silhouette du joueur derrière les décors, et à voir avec Corentin s'il
  veut un bouton directement à l'écran.
- **Attention fusion** : `src/monde/scene.ts` est aussi modifié par la discussion « monde ouvert ».
- **Reste** : étapes 2 à 5 (de préférence dans une discussion neuve : celle-ci est très longue).
- **Étape 2 faite (archipel entier)** : les maisons gardent ce qui les fait reconnaître (on ne cache que le mur, le toit et
  la porte du style simple : l'auvent de la Boutique, la forge, les fenêtres du Club, le ponton du Port restent) ; kiosques
  ronds (toit conique, fanions) ; rochers arrondis ; mer vivante et bois peint sur les ponts ; silhouette du joueur derrière
  un décor (`silhouetter`, nouveau style, dehors). Les mêmes règles valent en ville (bâtiments utiles de New York).
  Mesuré : Île principale ≈ 74 000 triangles de décor refait, Île des Lutteurs ≈ 105 000. Photo :
  `photos/style-essai/archipel-etape2.jpg`. Non refaits : stands de foire, panneaux, boîtes aux lettres, sommets,
  entrées de pont, personnages sans modèle.
- **Étapes 3 et 4 faites (New York entier, sécurité fluidité)** : la ville est refaite autour du joueur, carré de 40 m par
  carré (construit à moins de 100 m, rendu aux volumes simples au-delà de 125 m, un carré toutes les 0,12 s au plus) :
  `majVille`, règle `carreVoulu`. Autour de la tour : 15 carrés, ≈ 225 000 triangles. Sécurité : `fluiditeSuivante`, quatre
  niveaux (rayon 100/75/55/40 m, ombres 2048/1024/éteintes, finesse d'image 2/2/1,5/1) ; trois fenêtres de 2 s sous
  40 images/s font descendre d'un niveau, jamais remonter. Mesuré ici (machine sans carte graphique) : de 3-4 à 20 images/s
  en trois niveaux, 225 000 → 103 000 triangles. Pour les photos et mesures : `window.__styleFixe` fige le niveau ;
  `__styleNiveau`, `__styleVille` donnent l'état. Les anciens `rayonVille` et `centresVille` sont retirés.
- **Reste** : étape 5 (intérieurs et meubles), puis fin de lot ; ce qui n'est pas refait dehors (stands, panneaux, sommets,
  entrées de pont, personnages sans modèle, bâtiments à part de New York comme la tour).

## New York : trois maquettes, choix « B + C » (Corentin, 10/12/2026)

Page des maquettes : https://claude.ai/artifact/FfbExjeUMJjBgk1FRhVNyS — plans dans `photos/new-york-maquettes/`
(dessinés par le vrai moteur `construireVille` avec des réglages modifiés ; rien n'est encore changé dans le jeu).

- **A, ajustée** (329 immeubles) : non retenue.
- **B, moitié moins** (170 immeubles au lieu de 338) : **retenue**. Un immeuble par pâté (`lot` 10), rues de 8 m
  (`largeurRue`), 13 petits parcs, un parvis pour chacun des 5 gratte-ciels célèbres, hauteurs réglées (hautes au milieu
  de l'île et face au parc, basses vers les quais). Poids du décor : environ 52 % de l'actuel.
- **C, la ville des cinq arènes** : **retenue, par-dessus B, en deuxième étape**. Cinq quartiers aux toits de couleur,
  une arène et un champion par quartier, une ligne de métro de 6 stations.

Règles de C décidées en QCM :
- Champions : **5 nouveaux personnages** inventés, un par quartier (portraits à générer : page « Pièces à joindre »).
- Ordre : **libre, mais la force monte** — le 1er champion battu est facile, le 5e difficile, quel que soit le quartier.
- Récompense : **les arènes ouvrent la Tour** — la grande montée (250 étages) ne s'ouvre qu'après les cinq arènes.
  Change une règle en place (cahier des charges, « La Tour des Champions universitaires ») : à écrire avec le code.
- Métro : gratuit, **une station s'ouvre quand on y est passé à pied**.

Reste à décider avant de coder C : les noms et styles des 5 champions, les pièces gagnées par arène, ce que devient
un joueur déjà engagé dans la grande montée, l'emplacement exact des arènes et des stations.

### Étape 1 faite : le plan B est dans le jeu (11/12/2026)

- `REGLES.monde.newYork` : `largeurRue` 8, `lot` 10, 8 parcs de quartier en plus, `horizon`, `parvis` ; le moteur
  (`src/moteur/ville.ts`) pose chaque gratte-ciel célèbre seul sur son pâté. 170 immeubles, 5 gratte-ciels nommés.
- Ajustements : l'Empire State est plus étroit (4,5 m) pour laisser la place du lieu « classement » à son pied ; le parc
  de Harlem Est est descendu d'une rangée (on n'y entrait pas tout au nord).
- Vérifié : `tests/ville.test.ts` 18/18, hall / position / trottinette 43/43, robot `LIEU=newyork` sans défaut, sans
  sortie, sans erreur ; photo `photos/new-york-maquettes/plan-b-dans-le-jeu.jpg`. Suite complète : en fin de lot.

### Étape 2, décor : quartiers colorés et cinq arènes (11/12/2026)

- `REGLES.monde.newYork.quartiers` : chaque quartier a ses `facades`, son `toit` et son `arene` (id, nom, place) ;
  `REGLES.monde.newYork.arene` : la taille du bâtiment. Chaque immeuble connaît son `quartier` (`src/moteur/ville.ts`).
- Les arènes : Harlem (10,5 ; −225), Upper East Side (31,5 ; −99, face au parc), Midtown (31,5 ; 45), Village
  (31,5 ; 135 — le pâté de la maquette était pris par le café du Village), Wall Street (10,5 ; 207). Bâtiment bas en
  pierre, bandeau aux couleurs du quartier, toit doré ; en or sur la carte et la mini-carte. Pour l'instant un décor :
  ni porte ni combat (étape 3).
- Vérifié : ville / hall / position / trottinette 62/62 ; photo `photos/new-york-maquettes/plan-c-quartiers-arenes.jpg`.

### Étape 2, champions et série « NY » (11/12/2026)

- **Les cinq champions** (QCM) : Harlem — Tyrell Banks (attaquant) ; Upper East Side — Grace Whitman (technicienne) ;
  Midtown — Jake Morrow (équilibré) ; Village — Lena Santoro (rusée) ; Wall Street — Victor Stern (finisseur).
  Personnages inventés.
- **Fiches personnage 4 vues** : lot `outils/pieces-a-joindre/lots/monde-champions-ny.json`, page
  https://claude.ai/artifact/YVnwv8b7uP4rdjxSyEwtMC ; sorties attendues dans `generations/monde-champions-ny/`.
- **Cartes à collectionner, nouvelle série « NY »** (demande de Corentin : un design nouveau, avec des éléments des
  cartes très illustrées). Trois maquettes : https://claude.ai/artifact/Tj6kGgsyuTi87mKqrfrevn, copie dans
  `direction-artistique/serie-ny/` — 1 scène de quartier, 2 panorama en cinq cartes, 3 plaque de station.
  Choix et règles de ces cartes (comment on les gagne, leurs chiffres) : à décider.
- Suite (QCM) : Corentin garde **l'idée du panorama** (les cinq cartes forment un seul dessin) et demande trois
  nouvelles maquettes centrées sur les détails qui donnent envie de collectionner : 1 « du matin au soir » (l'heure,
  le pigeon caché, le mot du champion, les repères de raccord), 2 « la ligne des champions » (la ligne de métro qui
  continue, le ticket, le plan dans la collection), 3 « nuit de victoire » (le sceau daté de la victoire du joueur,
  l'arène qui brille, les fenêtres qui scintillent). Même lien ; copies `direction-artistique/serie-ny/maquettes-2-panorama.*`.
- **Obtention** (QCM) : la carte d'un champion se gagne **en le battant la première fois** dans son arène, une seule fois.
- **Patron retenu pour la série « NY »** (QCM, 11/12/2026) : « du matin au soir » — le panorama traverse une journée,
  de l'aube à Harlem à minuit à Wall Street — avec **un rappel de l'arène** du champion dans le décor de sa carte,
  **le pigeon caché**, **le mot du champion** et **le reflet brillant**. Non retenu : le sceau daté de la victoire.
  Maquette : `direction-artistique/serie-ny/maquette-retenue.*`.
- Reste à faire pour la série : les 5 illustrations raccordées (prompts à préparer une fois les fiches 4 vues
  générées), le thème « ny » dans `src/page/carte-serie.ts`, les chiffres des cartes, l'écran panorama de la collection.

### Étape 3 : les combats des arènes (11/12/2026)

Décisions de Corentin (QCM) : force comme les paliers de la tour ; 100 pièces par arène + 500 pour les cinq ; une
seule revanche dans l'arène, puis chaque champion attend sur l'une des dernières marches de la tour (étages 245 à 249,
le 250 reste au Légendaire des États-Unis) ; tout le monde passe par les arènes pour la grande montée ; carte Épique
dans l'arène, Légendaire dans la tour.

- Fait : règles et tests (`src/moteur/tour.ts`, `tests/arenes.test.ts`), dix cartes `CARTES_NY`, les cinq champions
  devant leur arène, le dialogue (défi, revanche, rendez-vous), le combat, les récompenses, le registre fermé.
- Les fiches 4 vues des champions ont été générées par la session locale (branche `generations-chrome`, copiées dans
  `generations/monde-champions-ny/`). Prompts des cinq illustrations du panorama : `outils/pieces-a-joindre/lots/serie-ny.json`,
  page https://claude.ai/artifact/RpZXKUJbvBWV3RCQv9tCMv (demandées à la session locale).
- Pas encore fait : le patron « NY » de la carte et l'onglet de la série dans la collection (attendent les
  illustrations) ; le visage et le modèle 3D des champions (ils sont des bonshommes simples) ; la fiche de style avant
  le combat ; l'écran de fin d'un combat d'arène n'a pas été vu de bout en bout (règle testée, écran non joué).
- À confirmer par Corentin : les 80 pièces de la revanche.

### Étape 4 : le métro (11/12/2026)

- Décidé par Corentin : gratuit ; une station s'ouvre une fois visitée à pied ; six stations (les cinq arènes et la tour).
- Choix de Claude (à cause de la règle « deux choix au plus par petite fenêtre ») : le métro est **une ligne**. D'une
  station, on va à la prochaine station ouverte en direction de Harlem ou de Wall Street ; pour traverser la ville, on
  enchaîne (la fenêtre de la station d'arrivée s'ouvre toute seule).
- Bouches de métro : kiosques verts provisoires (pas de modèle 3D dédié), au coin sud-est des pâtés.
- Vérifié : tests du métro (7), essai dans l'aperçu (deux stations visitées, trajet, aucune erreur, aucune sortie
  vers le vrai serveur), robot sur New York.
- Reste : un vrai modèle de bouche de métro ; les stations sur la grande carte ; à confirmer : 80 pièces la revanche.

### Métro, deuxième version : escalier, gare, contrôleuse et roulette (Corentin, 11/12/2026)

- Demande de Corentin (avec quatre photos du métro parisien) : la station est un bâtiment ; le joueur se présente
  devant un escalier qui plonge dans le sol (panneau « Metropolitain » et numéro de la gare) ; dedans, une gare ; devant
  les rails fermés par des protections, une contrôleuse demande où aller, avec une roulette (pas de choix multiples).
- Ses réponses (QCM) : la roulette n'ouvre que les stations visitées (les autres grisées, cadenas) ; quai aux
  couleurs du quartier ; contrôleuse en silhouette simple pour l'instant ; petit trajet animé.
- Fait : la première version (kiosque vert, deux boutons de direction) est remplacée. Photo :
  `photos/new-york-maquettes/metro-escalier-gare-roulette.jpg`.
- Choix de Claude : une station entre au plan quand on y **descend** (et non plus en touchant un kiosque) ; l'escalier
  est étroit (1,1 m) parce que le trottoir à côté de la tour ne laisse que 1,5 m ; entrée inspirée des photos, en
  formes simples, sans copier une entrée existante.
- Reste : l'image de la contrôleuse (fiche 4 vues), un vrai modèle 3D de l'entrée, les stations sur la grande carte.

### Tokyo : les 18 décors 3D reçus sont dans l'essai de style (11/12/2026)

- Reçus de la discussion « Synchronisation JARVIS » (page privée des 44 décors, paquets 6 à 8) : 18 fichiers GLB,
  empreintes md5 vérifiées, 1,9 Mo en tout. Déposés dans `outils/essai-tokyo/modeles/` : ils remplacent les formes du code.
- L'essai lit chaque modèle une seule fois et le dessine en série (une série par pièce et par zone de 30 m).
- Contrôle (photos : `photos/tokyo-18-decors/`) : les 18 s'affichent, à la bonne taille à côté du joueur, bien posés
  et tournés du bon côté ; aucune erreur. Mesure sur 13 vues : 35 à 58 % de triangles en moins qu'avec les formes du
  code, 1 à 38 appels de dessin en plus. La page pèse 3,2 Mo (0,75 Mo avant).
- Remarques : l'immeuble d'angle est plus sombre et plus gris que demandé (beige, fenêtres éclairées) ; les boutiques
  ont les côtés et l'arrière nus (invisible dans la rangée, visible aux deux bouts) ; le sanctuaire, le koban, les
  bancs et les maisons restent des formes du code (pas de modèle demandé).
- Non vérifié ici : les images par seconde sur un vrai iPhone (l'ordinateur de contrôle n'a pas de carte graphique).
- Les 26 décors de l'île principale (paquets 1 à 5) attendent l'accord de Corentin.

## Les 26 décors 3D de l'île principale (11/12/2026)

- Posés dans le jeu : Maison du club, Maison du lutteur, Boutique, Vestiaire, Forge, Kiosque, École, Maison de Corentin, Port,
  tableau des quêtes, boîte aux lettres, bunker (fermé et ouvert), avion, navette, portique des ponts, belvédère (mât, table,
  bornes), balise de sentier, et les quatre arbres (cocotier, palmier, cactus, tamarinier) dessinés en séries par zones de 40 m.
- Réglages dans `REGLES.monde.decors3d` (config.ts) ; fichiers dans `src/monde/modeles/decors/` (allégés : 2,0 Mo au lieu de 3,0).
- Les mêmes modèles servent aux boîtes aux lettres et aux navettes des autres îles. À New York, les maisons restent des
  immeubles : seuls la boîte aux lettres et le tableau des quêtes y sont repris (`enVille`).
- En attente (`enAttente`) : `piste-elements` (manche à air, cabane, bornes) et `rocher`, pas encore posés.
- Mesure (aperçu, 15 vues) : autant de triangles qu'avant (de −19 % à +22 % selon la vue), mais plus d'appels de dessin
  (+0 % à +60 %, +28 % en moyenne). Fluidité réelle sur iPhone à vérifier par Corentin.
- Photos : `docs/monde-ouvert/photos/ile-26-decors/`.

- Revanche à l'arène : 80 pièces, validé par Corentin (11/12/2026).

### Décors de l'île : les deux derniers modèles (11/12/2026)

- `piste-elements` est posé : la cabane « Hall WBC » (pièce Hut, taille 0,8), la manche à air (à 45 % de la piste, déplacée
  car un palmier la cachait), un balisage tous les 4 m de chaque côté, deux tronçons de barrière derrière l'avion.
- `rocher` est branché (dessiné en séries, comme les arbres), mais **aucun lieu du jeu n'a de rocher aujourd'hui** : on ne le
  voit donc nulle part. Il servira dès qu'un lieu en plantera.
- Photos : `docs/monde-ouvert/photos/ile-26-decors/piste-elements.jpg` et `piste-manche-cabane.jpg`.

## Île principale : décor fourni et bâtiments jamais cachés (Corentin, 11/12/2026)

- Demande : « une organisation plus fournie en décors », et « que les bâtiments ne soient pas cachés par un élément du décor ».
  Réponses au QCM : Île principale d'abord ; agrandir seulement si besoin ; densité « fourni » ; directement dans le jeu.
- Fait : 125 éléments de décor au lieu de 68 (64 arbres, 17 rochers à terre, 41 rochers dans l'eau au large du sable, 3 balises
  de sentier — chiffres du moteur). Le nombre d'arbres ne monte pas (65 avant) : le semis est plus serré (un essai tous les
  2,2 m, 2,8 m entre deux troncs), mais la vue dégagée en retire autant. Le « plus fourni » vient donc des 58 rochers.
- Règle « vue dégagée » (`dansVueDegagee`, `REGLES.monde.relief.fourni`) : devant chaque élément, côté porte et côté caméra
  (le sud), aucun arbre sur 7 m ; seulement, parfois, un petit rocher bas. Testée (`tests/decor-fourni.test.ts`).
- L'île n'a pas eu besoin d'être agrandie. Les autres îles ne changent pas tant que celle-ci n'est pas validée.
- Reste vrai : un arbre peut encore passer entre la caméra et le joueur (il apparaît alors en silhouette bleue, comme avant).
- Photos : `docs/monde-ouvert/photos/ile-decor-fourni/` (avant : `ile-26-decors/`).

## Île principale : les détails du sol (Corentin, 11/12/2026)

- Demande : coquillages, palmes de palmier, meilleure fusion entre les chemins de terre et l'herbe, herbes et petits buissons.
  « Seuls les buissons, on doit les contourner ; le reste, on marche dessus, avec un léger relief. »
- Fait (formes simples provisoires, dessinées en séries) : 606 touffes d'herbe, 107 fleurs, 87 coquillages et étoiles de mer,
  14 bois flottés, 127 groupes de galets, 24 palmes tombées, 8 noix de coco, 17 buissons (les seuls qu'on contourne).
  Le long des chemins : 282 touffes d'herbe rase qui débordent, 63 plaques de terre, et une bande de couleur intermédiaire.
- Règles : `src/moteur/sol-monde.ts` (détails) et buissons dans le décor planté ; chiffres `REGLES.monde.relief.sol` et
  `fourni.ile.buissons` ; dessin `src/monde/sol3d.ts`. Tests : `tests/sol-monde.test.ts`.
- Modèles 3D demandés à la discussion locale (lot « Détails du sol », 7 fichiers : coquillages, palme-tombee, herbes, fleurs,
  buissons, galets, bordure-chemin). À brancher à la place des formes provisoires quand ils arrivent.
- Mesure (aperçu, 6 vues, par rapport à avant le sol) : environ +20 % d'appels de dessin et +40 % de triangles. À vérifier sur iPhone.
- Photos : `docs/monde-ouvert/photos/ile-sol/`.

### Détails du sol : les modèles 3D reçus (lot 48, 11/12/2026)

- Reçus de la discussion locale : 7 fichiers GLB (empreintes md5 vérifiées, sans texture, 13 à 41 Ko).
- Branchés (6) : herbes, fleurs, coquillages, palme-tombee (palmes et noix de coco), galets (galets et bois flotté), buissons.
  Réglage : `REGLES.monde.decors3d.sol` (une pièce par variante). Chaque pièce est fondue en une seule forme, dessinée en séries.
- Non retenu (1) : bordure-chemin (barres vertes raides, plaque à angles vifs — la discussion locale l'avait signalé). Le bord
  des chemins garde ma forme simple (herbe rase qui déborde). À redemander si Corentin veut mieux.
- Mesure (6 vues) : mêmes appels de dessin qu'avec les formes provisoires, environ +15 % de triangles en plus.

## Décor fourni et sol : validés et étendus aux autres îles (Corentin, 11/12/2026)

- Corentin : « Le sol me plaît, je valide, et on garde les bordures de chemin comme ça. » Puis : étendre aux autres îles.
- Étendu, avec les mêmes réglages, à : Compétition, Sociale, Sable, Lutteurs, Montagne, Événement. New York ne change pas.
- Île du Sable : peu d'herbe et pas de fleurs (du sable partout).
- Réparé au passage : avec le semis serré, un arbre pouvait se planter sur le tour de l'île du personnage d'événement (entre
  deux points du tracé). Le tour est maintenant gardé libre sur tout son tracé (`surLeTour`).
- Mesure (aperçu) : les autres îles affichent de 160 000 à 480 000 triangles selon la vue ; pas de mesure « avant » sur ces
  îles. Fluidité à vérifier sur iPhone.
- Photos : `docs/monde-ouvert/photos/iles-decor-sol/`.

## Cartes New York : thème de la série (Corentin, 11/12/2026)
- Mots de Corentin : « Je valide les 5 illustrations de New York. Tu peux lancer le thème New York des cartes. »
- Fait : série `ny` (src/page/series.ts), illustrations `public/ny/`, cadre néon et pastille « NY » dessinés en code
  (pas d'image de badge : choix de la discussion, à remplacer par un badge peint si Corentin en veut un), « New York
  Collection », numéros 001/010 à 010/010, filtre « New York ». Test : `tests/serie-ny.test.ts`.
- Écarts connus des illustrations, acceptés : personnages plus petits que demandé, second pigeon sur Grace, Lena sans
  clin d'œil, Victor ne regarde pas par-dessus son épaule.
- Pas encore fait : un onglet « New York » dans la Collection (les cartes gagnées apparaissent dans les listes et
  l'équipe) ; un dos de carte New York. Photo : `docs/monde-ouvert/photos/cartes-ny/theme-new-york.jpg`.
- Robot, tour complet du 11/12 : 3 défauts hors de ce travail (fiche « Mon équipe » au club et au vestiaire ; « Régler
  le monde » de la Caméra de Corentin). La discussion principale annonce en avoir réglé (commit fd7670b6, sa branche).
- Suite (même jour, mots de Corentin : « ajouter l'onglet dans la collection », « préparer un badge peint et un dos de
  carte New York ») : onglet « New York » de la Collection (visible dès qu'une carte New York est gagnée, toujours pour
  l'administrateur : choix de la discussion) ; « où l'obtenir » d'une carte New York. Badge et dos : lot
  `outils/pieces-a-joindre/lots/ny-badge-dos.json`, page https://claude.ai/artifact/8oJe65fXqqbkK1fxgmdBbd, à générer par
  la session locale. En attendant : pastille « NY » en code, dos habituel. Onglet non photographié (même gabarit que Beach).
- Suite (même jour) : badge et dos générés par la session locale (branche generations-chrome, `generations/ny/`), posés
  dans le jeu : `public/ui/ny/badge-ny.webp` (détouré, remplace la pastille « NY ») et `public/ui/ny/dos.webp` (ramené à
  760 × 1064 comme les autres dos : le liseré du haut et du bas est rogné, choix de la discussion). Corentin ne les a
  pas encore commentés. Photo : `docs/monde-ouvert/photos/cartes-ny/badge-et-dos.jpg`.
- Corentin (11/12) : « Le badge et le dos me conviennent. » Validés. Il rassemble les discussions secondaires sur la
  branche monde-ouvert : cette discussion attend son accord avant de fusionner à son tour (ne rien fusionner d'ici là).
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

## Combat 3D : Cocoach équilibré reçu en version provisoire (11/12/2026)
- Annoncé par la discussion « Synchronisation JARVIS » à la demande de Corentin : page privée
  https://claude.ai/artifact/NEEyS5fqDRmekKEBe4bk8E, fichier `cocoach-equilibre-etape1.glb.base64.txt` (md5 du GLB
  3fc3a02c066ef735c4ad85c8997c945c, 549 624 octets). Corentin renverra une version corrigée : prévoir le remplacement.
- **Format différent d'Aldric** : pas 15 pièces rigides mais un corps d'un seul tenant avec squelette (32 os, 6 maillages à
  poids, 8 966 triangles, 1,70 m, une texture, aucune animation). Les 15 noms du gabarit existent tous comme os : des gestes
  écrits par code sur ces 15 noms marcheront donc pour les deux formats. Défauts connus : silhouette mince, pas d'yeux,
  cheveux et barbe déchirés, couleurs pâles, chaussures mal formées.
- Pas ouvert ni essayé dans le jeu par cette discussion : Corentin a choisi d'attendre tous les modèles avant l'affichage.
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

## Combat 3D : quatre choix confirmés par Corentin (11/12/2026, QCM)
- **Expert** : on le laisse à 39 % sur le tapis ; il ne lira pas la technique qui arrive.
- **Reprise** de 1 s après chaque échange : gardée.
- **Déplacement** : 2 m par seconde au lieu de 2,5. **Fait.** Mesure (1 000 combats par niveau) : facile 73,7 %, normal
  62,8 %, fort 48,3 %, expert 39,6 % ; durée et nombre d'échanges inchangés. Le fort s'éloigne de sa cible (45 %) : à
  reprendre au prochain réglage. Trois tests adaptés : ils exigeaient 4 échanges alors qu'un tombé peut finir un combat en
  2 ; ils vérifient maintenant le rythme (au moins un échange toutes les 10 s).
- **Second souffle et Lutte sur le tapis** : Corentin veut les deux. Pas encore codé : plan et questions à lui proposer.
- **Eric le coach reçu** (validé par Corentin) : https://claude.ai/artifact/Kobe8AE9NQwwGwB2v84ppx, GLB de 3,4 Mo en 6
  parties, md5 ac2c7f927e6ea56f9799c548d8f3a7e2. Un seul maillage à squelette, 15 000 triangles, 65 os aux **noms de Meshy**
  (LeftUpLeg = cuisse, LeftLeg = tibia), rotations au repos non nulles (animer par rapport au repos), pas de rotation à
  ajouter au cou. Les autres personnages (lot 41) arriveront dans ce format : c'est donc lui la référence, plus le gabarit
  à 15 pièces. Pas ouvert ni essayé par cette discussion.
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

## Combat 3D, étape 4 : Second souffle et Lutte codés et mesurés, sans affichage (11/12/2026)
- Codé dans `combat-chrono.ts` (`refusSouffler`, `souffler`, `lutteDispo`, état `souffle`), `combat.ts` (`soufflerHorsTour`),
  `cerveau-tapis.ts` (décision `souffler`, il s'écarte avant, il fonce sur celui qui souffle), joueur simulé et rapport
  `npm run tapis` (nouveau tableau : Seconds souffles, punis, Luttes). 1 967 tests verts, 80 pour le tapis.
- **Choix de Claude, à confirmer** : attaqué pendant son souffle, le lutteur reçoit quand même ses 15 d'endurance (règle des
  cartes reprise telle quelle) ; pas de récupération continue pendant les 2 s ; la Lutte ne recharge pas ; une Lutte lancée
  bloque la récupération de son lanceur jusqu'au jugement (elle doit rester sa seule action possible) ; l'ordinateur
  facile ne fonce pas sur un joueur qui souffle ; les 2 s comptent dans la passivité.
- **Mesure (1 000 combats par niveau), avant → après** : facile 73,7 → **78,6 %** (cible 80) ; normal 62,8 → **65,0 %** (60) ;
  fort 48,3 → **48,1 %** (45) ; expert 39,6 → **32,7 %**. Durée et échanges inchangés (environ 1 minute, 8 à 10 par période).
- Par combat : Second souffle du joueur 0,31 à 0,56 fois (puni 0,22 à 0,26 fois contre normal, fort, expert ; jamais contre
  le facile) ; de l'ordinateur 0,53 à 0,59 fois (puni 0,30 à 0,33), **jamais pour le facile** : il hésite 2 à 3 s, le joueur
  lance avant lui, et le Second souffle ne sert pas de réponse. Luttes : 0,02 à 0,05 pour le joueur, 0,12 à 0,21 pour l'ordi.
- **À dire à Corentin** : l'expert devient nettement plus dur (il punit le souffle et prend bien le sien) ; le normal
  (65 %) et le fort (48 %) sont au-dessus de leurs cibles de 5 et 3 points : réglage à proposer, pas fait.

## Combat 3D : les 24 personnages 3D sont livrés (11/12/2026, annonce de la discussion « Synchronisation JARVIS »)
- Page privée https://claude.ai/artifact/6gHJcQmJiMBQFphZhpYf1P (manifeste, md5, parties). Même format qu'Eric (squelette
  Meshy, 15 000 triangles, sans animation) ; Cocoach corrigé (1,75 m) remplace le provisoire. Malik, le rival et
  l'arbitre de club en font partie. Certains n'ont pas tous les os de doigts : cibler les os par nom, tolérer un absent.
- Pas livrés : resul-incognito, micka, yalouz, aventuriere-beach.
- Cette discussion ne les a ni téléchargés ni convertis : la conversion au gabarit à 15 pièces
  (`outils/squelette-meshy/convertir.py`) et leur entrée dans le jeu sont le travail de la discussion « suivi studio ».
  L'attente posée par Corentin pour l'affichage du tapis (« attendre tous les modèles ») est donc presque levée : plan de
  l'affichage à lui proposer.

## Combat 3D, étape 5 (l'écran) : réponses de Corentin sur les commandes (11/12/2026, QCM) — pas encore codé
- **Déplacement** : la manette du monde ouvert (en bas à gauche).
- **Touches** : par famille, puis l'action (réponse dictée, lecture de Claude à confirmer) : quatre boutons de famille
  (attaque, défense, contre, feinte) ; en toucher un ouvre ses actions. **Second souffle et Lutte forment une famille à part**,
  visible seulement quand l'une des deux est disponible.
- **Fenêtre de réponse** : une jauge qui se vide, les réponses possibles s'allument, et ce qu'on sait de l'attaque (nom,
  geste ou signal selon le niveau) s'affiche au-dessus de l'adversaire.
- **Caméra** : fixe pour commencer (de côté, les deux lutteurs à l'écran) ; plus tard, un réglage laissera le joueur choisir
  sa caméra de combat.
## Les trois gestes du bouton rendus solides (11/12/2026, discussion secondaire)
- Accord de Corentin : rendre solides l'arraché de tête, le hanché et le bras à la volée (`solide: true`).
- Trois règles ajoutées à `rendreSolide` : debout on recule sans décoller ; celui qui passe par-dessus est soulevé (`leve`) ;
  on ne pousse jamais l'attaquant à travers l'autre (avant : seulement « jamais vers +z », faux quand il a fait demi-tour).
- `vitesse` 1,2 → 2,4 tailles par seconde (l'entrée au contact des gestes est rapide).
- Mesures image seule : plus aucun corps traversé (reste au plus 0,005 taille, tête coincée entre deux cuisses).
  En mouvement : jusqu'à 0,10 taille un court instant à l'entrée au contact. À reprendre quand Corentin corrige ces scènes.
- Vu sur les photos : à la fin du hanché et du bras à la volée, l'attaquant est maintenant à côté de l'autre, plus dessus ;
  les bras du défenseur au sol pointent vers le haut (dégagés) : à régler avec les poses.

## Combat 3D : choix de l'étape 4 confirmés par Corentin (11/12/2026) ; l'étape 5 (l'écran) se fait dans cette discussion
- Confirmé : attaqué pendant son souffle, le lutteur reçoit quand même son endurance ; pas de récupération normale pendant
  les 2 s ; la Lutte sans recharge. Lecture des touches « par famille, puis l'action » non contredite.

## Combat 3D, étape 5 : l'écran du combat au chrono, première version jouable contre Malik (11/12/2026)
- Fait : `src/monde/tapis.ts` (la 3D, publiée dans monde.js), `src/page/ecrans/combat-tapis.ts` (boucle, manette, touches,
  jauge, chrono), `src/page/tapis.css`, `src/moteur/poses-tapis.ts` (poses par code, testées), `REGLES.combatChrono.ecran`.
  Branchement : `lancerMalik` prépare le combat comme avant ; `demarrer` ouvre le tapis au lieu des cartes. Deux lignes
  seulement dans les fichiers des autres discussions (`scene.ts` : un export ; `essai.mjs` : le mode `TAPIS=1`, et
  `window.__cartes` pour que les anciens modes gardent le combat de cartes).
- Contrôles : 1 980 tests ; `npm run build` ; `TAPIS=1` (combat joué jusqu'à l'écran de fin, aucun défaut) ; `MALIK=1` (cartes,
  aucun défaut). Photos : `docs/monde-ouvert/photos/tapis/`.
- **Choix de Claude, à confirmer par Corentin** : le fond est l'illustration « entraînement » ; le tour bleu du tapis est un
  disque (un carré était coupé en bande sur un téléphone debout) ; la manette est « le doigt posé n'importe où sur le
  tapis » (comme dans le monde) ; la Fuite stratégique est rangée dans « Secours » ; « Prêts ? Luttez ! » avant le départ ;
  l'abandon par la croix demande une confirmation simple.
- **Ce qui manque, connu** : les gestes des actions sont des gestes simples par famille (pas les vraies scènes) ; le Malik
  du jeu est encore l'ancien modèle (le nouveau le remplacera sans rien changer) ; le pile ou face du tombé est tiré au
  sort (pas de choix du joueur) ; pas de son ; le bouton JARVIS flottant peut recouvrir une touche ; l'écran de fin écrit
  « N tours » pour les échanges ; les autres adversaires (rival, gardiens, fantômes…) restent en cartes.
- **Séance iPhone (10 minutes)**, version de test, Maison du club, Malik :
  1. Le combat s'ouvre sur le tapis après le chargement ; « Prêts ? Luttez ! » ; les deux lutteurs sont en garde.
  2. Poser le doigt sur le tapis et glisser : le lutteur suit-il bien le doigt ? Le rond de la manette gêne-t-il ?
  3. Toucher « Attaque » puis une action à portée : la jauge de Malik, puis le geste. Lisible ? Assez rapide ?
  4. Laisser Malik attaquer : a-t-on le temps de toucher une famille puis une action en 1,5 s ?
  5. Rester loin 15 s : l'avertissement de passivité s'affiche-t-il à temps ?
  6. Sortir du cercle exprès : le point et le retour au centre se comprennent-ils ?
  7. Se fatiguer sous 25 d'endurance : la famille « Secours » apparaît ; prendre le Second souffle de loin, puis de près.
  8. Les touches du bas : assez grandes pour le pouce ? Le bouton JARVIS gêne-t-il ?
  9. La fin : l'arbitre, l'écran de fin, les 25 pièces, le retour devant Malik.
  10. La taille du cercle et la place vide entre le tapis et les touches : à resserrer ?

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

## Combat 3D : branche fusionnée dans monde-ouvert ; salles en ligne, réponses de Corentin (11/12/2026, QCM) — pas encore codé
- À la demande de Corentin, `claude/combat-3d-review-u1noi9` a été poussée dans `monde-ouvert` en avance rapide (b1731cca),
  après reprise de monde-ouvert (Cocoach corrigé, Malik et le Rival à squelette : ils prennent bien la garde sur le tapis)
  et contrôle complet (1 981 tests, `TAPIS=1` sans défaut).
- **Salles en ligne du combat au chrono**, réponses : entrée par l'écran « Amis » actuel (code de 4 lettres), puis aussi par
  la Maison du club ; le mode part dans la **version des joueurs, caché** (il ne s'ouvre que pour qui tape le code d'une
  salle créée par l'administrateur) ; **cartes de base pour les deux** ; **aucune récompense** pour l'instant.
- Constat technique (repérage du combat entre amis existant) : il envoie l'état entier à chaque tour par la base temps réel
  de Firebase, avec un relais MQTT en secours ; rien n'est prévu pour 10 à 20 envois par seconde. Le relais MQTT convient au
  temps réel et ne demande aucun changement côté serveur. Plan : le téléphone qui crée la salle arbitre le combat (il fait
  tourner les règles), l'autre envoie ses gestes et reçoit l'état une dizaine de fois par seconde.

## Combat 3D, étape 6, pièce 1 : le dialogue entre les deux téléphones (11/12/2026) — codé, sans écran

- `src/moteur/tapis-ligne.ts` : `HoteTapis` (arbitre, joueur 0), `InviteTapis` (joueur 1), `jouerTouche` (une touche =
  répondre si une technique arrive, sinon lancer), lecture stricte des messages. Aucun réseau dans ce fichier.
- Choix faits seul (à confirmer si besoin) : l'hôte arbitre (pas de serveur) ; 10 états par seconde vers l'invité,
  15 messages par seconde vers l'hôte ; départ après 3 s ; silence 3 s = l'invité s'arrête ; absence 10 s = abandon.
- Mesuré par les tests (deux joueurs simulés) : le combat va au bout avec 0,3 s de retard et 1 message perdu sur 5,
  même résultat des deux côtés ; un message fait au plus 2 600 caractères environ.
- Limite connue : l'hôte a l'avantage du temps de réaction (il voit tout sans retard). À sentir à l'essai à deux.
- Reste : pièce 2 (écran dans « Amis », vue en miroir pour l'invité), pièce 3 (Maison du club, coupures, robot à deux).

## Combat 3D, étape 6, pièce 2 : la salle chrono dans « Combat entre amis » (11/12/2026) — codé, essayé par robot

- `src/page/ecrans/combat-tapis.ts` : l'écran ne sait plus qui mène le combat (`MeneurTapis`) ; contre Malik rien ne
  change. `src/page/ecrans/tapis-ligne.ts` : la salle vue d'un téléphone, l'écran de fin. `src/page/tapis-fil.ts` : le
  fil (relais publics, sujets `wbc/v1/tapis/<code>/h` et `/i`, rien de retenu ; fil local entre deux onglets ; fil du robot).
- Choix faits seul, à confirmer par Corentin : code de 5 lettres pour reconnaître une salle chrono ; chacun joue son
  lutteur du monde en version de base (pas d'écran de choix) ; on voit la famille de la technique adverse ; l'ami a le
  modèle de Malik ; l'écran de fin est une page simple.
- Essais : `essai-ligne.mjs` (deux navigateurs séparés, car le jeu refuse deux onglets du même compte) : combat entier,
  même résultat des deux côtés ; avec 0,3 s de retard et 1 message sur 5 perdu : pareil (91 s) ; l'invité qui quitte :
  l'hôte gagne. Le combat contre Malik (`TAPIS=1`) : sans défaut.
- PAS essayé : les vrais relais publics (bloqués pour le robot) et deux vrais téléphones. Le débit (10 à 15 messages par
  seconde, jusqu'à 2 600 caractères) peut être freiné par un relais public gratuit : à voir au premier essai réel.
- L'ami joue sur la version des joueurs : il ne pourra rejoindre qu'après une publication du soir contenant ce lot.
- Reste (pièce 3) : entrée à la Maison du club, reprise après coupure courte, revanche.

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

## Combat 3D, étape 6 : réponses de Corentin (QCM du 11/12/2026) et pièce 3 — codé

- Réponses : fusion dans monde-ouvert à la fin de la pièce 3 ; carte de chacun « gardée ainsi pour l'instant, à modifier
  quand on ouvrira le jeu aux joueurs » ; technique de l'ami : juste le signal « ! » ; pièce 3 : entrée Maison du club.
- Pièce 3 faite : le Tapis de l'équipe (Maison du club) propose « Combat au chrono avec un ami (essai) » à
  l'administrateur seulement (événement `tapis-ami`, écran du monde) ; alerte « ne répond plus » après 1,5 s de silence ;
  le monde ouvert s'efface pendant la salle chrono (`S.tapisLigne`) et revient à la sortie de l'écran de fin.
- Pas essayé par robot : le choix du Tapis de l'équipe (l'aperçu n'a pas de compte administrateur) ; sa règle a un test.
- Séance iPhone (10 min, à deux, après publication) : 1. Maison du club, Tapis de l'équipe : le second choix est là ;
  2. « Créer une salle chrono » : le code de 5 lettres s'affiche ; 3. l'ami tape le code : 3, 2, 1, Luttez ! ;
  4. chacun se voit à gauche ; 5. le lutteur de l'ami glisse-t-il sans saccade ? ; 6. le « ! » au-dessus de l'ami quand
  il attaque, et la jauge pour répondre : a-t-on le temps ? ; 7. couper le wifi 3 secondes : « ne répond plus », puis
  reprise ; 8. la croix : l'autre voit « Victoire » ; 9. écran de fin et « Retour ».

- Fusion (11/12, accord de Corentin) : origin/monde-ouvert fusionnée dans la branche carte USA (4 conflits, les deux côtés
  gardés : décisions, journal, LISEZ-MOI des lots, scene.ts — `tourner` + `rouler`, caméra de ville + `zoomEssai`), puis
  versée dans monde-ouvert. 2 095 tests réussis. Robot, tour complet : les deux défauts « Mon équipe » ont disparu ; le
  troisième (« Régler le monde ») venait du robot, en retard sur le menu regroupé (forme / style) : contrôle mis à jour.

## Combat 3D : retours de Corentin après l'essai contre Malik (11/12/2026, QCM) — codé

- Accélération : 3 m/s après 1 s de course (QCM : « 3 m/s, net »). `REGLES.combatChrono.course`.
- Poussée au contact : force × endurance du moment ; pousser coûte un peu d'endurance (1 point par seconde, chiffre
  choisi par Claude) ; l'ordinateur pousse dès le niveau normal. `REGLES.combatChrono.poussee`, `ordi.pousse`.
  Chiffres choisis par Claude, à sentir au doigt : contact 0,6 m, recul 1,5 m/s au plus, résistance 60 %, marge 15 %.
- Touches : actions en ronds à icône au-dessus de la famille ; « ! » au-dessus de l'adversaire ; familles en surbrillance.
- Mesure après ces règles (`npm run tapis -- 1000`) : facile 79,1 %, normal 63,7 %, fort 44,5 %, expert 32,1 % (avant :
  78,6 / 65,0 / 48,1 / 32,7). Sorties de zone gagnées par l'ordinateur fort : 0,64 par combat.
- Limite : le joueur simulé ne pousse pas et n'esquive pas la poussée ; l'effet réel sur un humain reste à sentir.

## Combat 3D : analyse des jeux du marché et lot « fluidité » 1-2-3 (11/12/2026) — codé

- Analyse demandée par Corentin (mondes ouverts mobiles, jeux de lutte scénarisés) : 8 pistes proposées. Validées et
  codées : 1 action favorite par famille, 2 impact (arrêt sur image, zoom, sons), 3 recharge en cercle.
- En attente de décision : 4 pas d'élan automatique, 5 réponse parfaite (bonus), 6 coup décisif mis en scène,
  7 corps à corps en phase (lutte en chaîne), 8 combat sans coupure dans le monde.
- Chiffres choisis par Claude : appui long 0,35 s ; arrêt sur image 0,1 s ; effet 0,26 s (`ecran.touches`, `ecran.impact`).
- Non vérifié : les sons et la sensation de l'arrêt sur image (le robot ne les juge pas) ; à sentir sur le téléphone.

## Combat 3D : favorites toujours affichées, temps de réponse +1 s (11/12/2026) — codé

- Demande de Corentin : la favorite de chaque famille est affichée en rond au-dessus de sa famille (un toucher la
  lance) ; toucher la famille ouvre toutes ses actions. L'appui long est supprimé.
- Temps de réponse : 2,5 s (2 s de très près), au lieu de 1,5 s et 1 s (`fenetreS`, `fenetrePresS`).
- Choix de Claude, à confirmer : l'ordinateur facile réagit en 1,6 à 2,4 s (avant 0,8 à 1,4 s), pour qu'il continue de
  rater parfois sa réponse de très près. Mesure sur 1 000 combats : facile 76,7 % (cible 80), normal 63,7 % (60),
  fort 44,5 % (45), expert 32,1 %.

## Nouveau format de combat : le combat à choix, en scènes dessinées (11/12/2026) — idées gardées, rien de codé

- Constat de Corentin : le combat 3D au chrono ne sera jamais au niveau visuel voulu avec nos outils. Il reste de côté
  sur la branche `claude/combat-3d-review-u1noi9` (non versé dans `monde-ouvert`).
- Idée : un combat « à choix », comme les jeux scénarisés. Une scène pose la situation, le joueur choisit, la scène
  dessinée de la technique se joue. En ligne : la même scène de choix chez les deux joueurs, on attend les deux choix ;
  pas de réponse à la fin du temps = action ratée.
- Conseil de Claude, à trancher par Corentin : scènes dessinées à l'avance, mais résultat calculé par les règles
  actuelles (points, endurance, précision) ; quelques combats d'histoire peuvent être entièrement scénarisés.
- Maquettes (page claude.ai « WBC — combat à choix : 5 maquettes », https://claude.ai/artifact/UazhphjwY1A6y9q47yQtkW),
  un style par onglet, cinq planches chacun (le choix, la révélation, la scène, l'attente en ligne, la fin) :
  1. Ronds d'action (sombre et doré, on touche un rond) ;
  2. Bande dessinée (papier, cases, « BAM ! », planche du combat à garder) ;
  3. Cartes en main (on lève une carte, les deux cartes se retournent ensemble) ;
  4. Retransmission TV (bandeau « Direct », commentateur, ralenti, temps forts) ;
  5. Glisser (on glisse la scène vers une famille, puis on touche l'action) ;
  6. BD + glisser (mélange demandé par Corentin).
- **Idée de Corentin : un style de combat par lieu du monde** (USA, Japon, etc.). Chaque pays ou région aurait son
  habillage et sa façon de jouer, piochés parmi ces styles. À répartir plus tard (quel style pour quel lieu).
- Ce qui se fait ailleurs (résumé) : choix au chrono des jeux d'histoire (Telltale, As Dusk Falls, qui permet de couper
  les chronos) ; Sorcery! (combat rejouable) ; Yomi (choix secrets révélés ensemble ; penser à donner des indices sur
  l'adversaire pour que le choix ne soit pas du hasard).

## Combat du monde ouvert : « BD à glisser, ton WBC » validé et bloqué (Corentin, 11/12/2026)

- **Décision** : le combat par défaut du monde ouvert devient le format « BD à glisser », design « ton WBC »
  (onglet « BD à glisser D · Ton WBC » de la page de maquettes, https://claude.ai/artifact/UazhphjwY1A6y9q47yQtkW).
- Les cinq planches : 1 le choix (on glisse la case : haut attaque, bas défense, gauche feinte, droite contre) ;
  2 l'action (les actions de la famille en petites cases à toucher) ; 3 la scène dessinée de la technique (« BAM ! ») ;
  4 l'attente en ligne (même case chez les deux, choix cachés, mèche ; pas de glissé = action ratée) ; 5 la planche
  du combat (les cases jouées, à garder).
- Habillage : fond bleu nuit du jeu, or et orange, Roboto Condensed, cases claires à contour sombre et ombre dorée,
  bandeaux de récit dorés, icônes d'action du jeu.
- **À prévoir dès le départ** : l'habillage doit se décliner selon le lieu du monde (USA, Japon…) et selon le cadre
  (arène, combat dehors, autre style de combat). Donc un « thème de combat » choisi par lieu, pas un style en dur.
- **Gardés en réserve pour plus tard** (mêmes maquettes, un onglet chacun) : 1 ronds d'action, 2 bande dessinée,
  3 cartes en main, 4 retransmission TV, 5 glisser, 6 BD à glisser d'origine, et les designs A manga, B comics pop,
  C ligne claire. Le combat 3D au chrono (tapis, en ligne compris) reste sur la branche `claude/combat-3d-review-u1noi9`.

## Combat BD : les scènes dessinées (Corentin, 11/12/2026) — décidé, production à lancer

- Style : le manga semi-réaliste du jeu. Personnages : un rouge (le joueur) et un bleu (l'adversaire), **quatre types
  de scène** : garçon/garçon, fille/garçon, garçon/fille, fille/fille ; quatre personnages de référence, chacun son
  visage et son allure, même style.
- Illustration (animée par le code) pour les actions ordinaires, **clip vidéo pour les gros moments** ; l'image
  s'affiche d'abord, le clip se joue par-dessus quand il est chargé.
- Outils : ChatGPT (images), Higgsfield (clips à partir des images), Claude (prompts, intégration).
- Pilote : 3 scènes (double jambe réussie, double jambe bloquée par un sprawl, ceinture arrière réussie avec clip).
- Prompts, noms de fichiers et dossier de dépôt : `docs/monde-ouvert/scenes-bd-prompts.md` (remise par document dans le
  dépôt, choix de Corentin).
- Écrit par Claude, à faire relire : la description des quatre personnages et des trois scènes.

## Combat BD : avatars à humeur, combos et spéciales visibles, geste qui lance le combat (Corentin, 11/12/2026) — codé

- Avatar hologramme de chaque joueur dans son coin (nom, points, endurance), avec une humeur : joyeux, énervé, fatigué,
  triste, concentré (`humeurBD`, `REGLES.combatBD.humeur`). Choix de Claude, à confirmer : l'ordre de priorité et
  « mené de 4 points » pour triste. Les vraies expressions dessinées restent à produire.
- Rappels lumineux : « Combo » orange qui pulse, « ★ Spéciale » or qui scintille, pastille sur la famille.
- Défaut corrigé : l'action de lutte (double jambe…) sur Malik ou sur tout combattant lance son combat directement,
  même sans lutteur créé. Avant : Malik seulement, et seulement avec un lutteur créé ; sinon la fenêtre restait.
  Exception gardée : le personnage qui a un cadeau ou une quête à donner d'abord.
- Non vérifié au robot : les autres combattants que Malik (gardiens, Rival, Toto…) ; la règle est la même et testée.

## Combat BD : plus frais en % perdu, ouvertures et verrous (Corentin, 11/12/2026) — codé, combat BD seulement

- **Demande** : comparer l'énergie perdue en pourcentage, et donner du rythme avec des actions qui se préparent ou se bloquent.
- **Choix (QCM)** : 10 points d'écart d'énergie perdue ; grosse attaque (coût 5+) verrouillée sans ouverture, signalée
  comme un combo ou une spéciale avec sa propre couleur (turquoise) ; combat BD seulement ; les 3 personnages 3D de
  JARVIS restent en attente.
- **Règles** : ouverture = feinte ou défense réussie, pour un tour ; défense ratée = pas de feinte ; contre réussi =
  pas de défense en face (remplace « ni contrer ni relancer » en BD) ; un seul verrou à la fois ; combo et spéciale se
  passent d'ouverture. Chiffres : `REGLES.combatBD.regles`.
- **Mesure (300 combats ordinateur contre ordinateur, niveau normal)** : les grosses attaques passent de 16 % à 5 % des
  actions, les combats de 14,6 à 17,3 tours, les tours « même famille sans point » de 3,5 % à 7,2 %. L'ordinateur ne
  prépare pas ses ouvertures exprès : à revoir (lui apprendre, ou faire durer l'ouverture 2 tours) après l'essai sur téléphone.
- **Pas changé** : les autres règles qui comparent l'endurance en points (bonus « deux fois plus d'endurance », tombé,
  German suplex). À décider si on les passe aussi en pourcentage.

## Combat BD : coup de base, recharges, hologramme en pied (Corentin, 12/12/2026) — codé, combat BD seulement

- **Constat** : avec la grosse attaque à préparer, 65 lutteurs sur 120 n'avaient aucune attaque libre. Et les deux
  verrous punissent celui qui vient de perdre le tour : rien ne freinait celui qui frappe fort.
- **Choix (QCM)** : recharge selon la puissance (coût 5-6 : 1 tour ; 7-8 : 2 tours) ; Attaque de base pour tous ; les
  deux verrous gardés, plus 1 tour de recharge pour toute la famille Contre ; hologramme en pied au début et à la fin.
- **Mesure (200 combats ordinateur contre ordinateur, niveau normal)** : combats de 14,7 tours (classique : 14,4) ;
  attaques 41 % des actions, dont **grosses attaques 3 à 4 %** (classique : 16 %) ; contres 11 % (classique : 18 %) ;
  environ 4 combats sur 10 sans aucune grosse attaque. Essayés sans effet net : ouverture qui dure 2 tours, ordinateur
  qui valorise plus l'ouverture (1,5 à 5 points), coup de base à 1 point. L'ordinateur préfère le coup de base, moins
  cher. **À décider après l'essai sur téléphone** : rendre la grosse attaque plus rentable (bonus de points quand elle
  part sur une ouverture), ou pousser l'ordinateur à la jouer quand elle est ouverte.
- **Hologramme** : pas d'image 2D en pied dans le jeu (les images du joueur sont des bustes) ; on réutilise les modèles
  3D du monde. Un adversaire sans modèle 3D garde une silhouette simple : `REGLES.combatBD.persos` dit quel personnage
  du monde montrer pour chaque adversaire.

## Combat BD : légende des cases fermées, lutteurs 3D normaux, arbitre à la fin (Corentin, 12/12/2026) — codé

- **Légende** : chaque action fermée reste visible avec une phrase courte qui dit la cause (verrou, recharge, à préparer, énergie).
- **3D** : Corentin voulait les personnages normaux, pas en hologramme (malentendu sur le mot). Début : en garde, face à
  face. Fin : l'arbitre du club lève le bras du gagnant, le perdant baisse la tête.
- **Fait ensuite** : tous les combats du monde passent en BD avec le personnage 3D de l'adversaire (mannequin bleu s'il
  n'en a pas) ; les trois autres comparaisons d'endurance passent en pourcentage (BD seulement). Images pilotes des
  scènes : validées pour l'instant, à revoir plus tard. **À faire** : poses à affiner sur téléphone.

## Combat BD : bonus d'ouverture, spéciale à préparer, atouts de style (Corentin, 12/12/2026) — codé, combat BD seulement

- **Choix (QCM)** : +2 points pour une grosse attaque réussie sur une ouverture, plafond de 8 points par action ;
  spéciale à préparer par une feinte réussie ; six atouts de style ; la Parade perdante ne marque plus (BD seulement).
- **Mesure (400 combats ordinateur contre ordinateur, niveau normal, avec atouts)** : 16,2 tours par combat ; grosses
  attaques 5,1 % des actions, spéciales 5,4 % ; 3 combats sur 10 sans grosse attaque ; aucune prise au-dessus de 8.
  Victoires par style (hors miroirs) : finisseur 53 %, attaquant 53 %, endurant 51 %, contreur 50 %, rusé 47 %,
  technicien 44 % (une centaine de combats par style : écarts de quelques points non significatifs ; le technicien est à
  surveiller).
- **Ordinateur** : sans coup de pouce il ne jouait ses grosses attaques et ses spéciales que 2 à 3 % du temps (combats de
  19 tours). Il joue maintenant ce qu'il a préparé 65 % (grosse attaque) et 50 % (spéciale) du temps.

## Personnages 3D : Resul incognito et Yalouz (11/12/2026, discussion secondaire)
- Reçus de la discussion locale (page aeb719d2-…) avec l'aventurière de plage. `resul-incognito` (École, forme entière,
  `memePersonne` → resul) et `yalouz` (allégé, remplace son modèle à pièces) branchés : 21 personnages à squelette en jeu.
- `aventuriere-beach` : convertie mais bras déformés après conversion (épaules gonflées, avant-bras fins) : squelette
  réparé à la main côté local, à revoir avec elle avant tout branchement. Reste à livrer : Micka.
- Déplacements (QCM de Corentin, 11/12/2026) : marche, course et interactions, par des animations toutes faites, la même
  marche pour tous les personnages. Une seule série d'animations suffit (tous les modèles ont le même gabarit).

## Les mondes qui s'ouvrent l'un après l'autre (Corentin, 12/12/2026)
- Mots de Corentin : « L'onglet New York, ainsi que les autres à part Saint-Barth, seront disponibles à partir de la moitié
  de l'histoire de Saint-Barth. Darius dit au joueur : si tu veux voyager un peu et visiter les autres, tu peux, mais les
  missions ne seront activées qu'à la fin de l'aventure SBH. » « Chaque monde s'ouvrira l'un après l'autre ; il faut au
  moins réaliser la moitié de l'histoire pour débloquer la carte du monde suivant. » « Quand Darius appelle, il explique
  au lutteur comment le rejoindre. Après la visite du nouveau monde, il ramène le lutteur dans le Hall pour qu'il puisse
  retourner finir ses missions. »
- Réponses aux QCM : le guichet du Hall ET l'onglet de la Collection ; mi-parcours = 2 pages d'île complètes ; fin de
  SBH = battre les 5 lutteurs de l'Île des Lutteurs ; avant la fin, rien que la visite ; après la visite guidée, le
  guichet se referme (pas de visite libre).
- Choix de la discussion (à corriger si besoin) : « un ama de lutteur » compris comme « un groupe de lutteurs » ; la fin
  de SBH est notée la première fois que les cinq lutteurs de la semaine sont battus (l'île recommence chaque semaine) ;
  finir SBH sans avoir fait la visite ouvre quand même New York ; les étapes et les phrases de la visite (REGLES.mondes).
- À savoir : USA Adventure n'est pas sortie pour les joueurs (aperçu d'essai seulement) : la règle est en place, elle
  jouera le jour où le guichet sortira. Scènes d'aperçu : `monde-appel`, `monde-visite`, `monde-attente`.
- Pas fait : un conseil de Darius « finis l'Île des Lutteurs » dans l'objectif du moment ; le mi-parcours de New York
  (à définir quand un troisième monde existera).
## Le joueur est l'aventurier ou l'aventurière, sa tenue suit la carte (Corentin, QCM du 12/12/2026, discussion secondaire)
- Le joueur n'a plus le corps de Cocoach : aventurier (Lutteur) ou aventurière (Lutteuse). Cocoach reste un skin et un
  personnage du monde. L'aventurière de plage : version corrigée par la discussion locale (poids des bras), validée.
- Tenue toute seule selon la carte : sport à New York, maillot de bain à Saint-Barth, base au Japon et ailleurs (une
  tenue « générale » reste à générer). Un skin passe avant. `REGLES.monde.modeles.tenueParCarte` : les identifiants
  `saint-barth` et `japon` sont à confirmer quand ces cartes arriveront (discussion « Carte USA du hall »).
- La carte d'un lieu = son lieu de plein air (`carteDuLieu` suit `dehors`) : dans la Tour ou une gare, on reste en sport.
- À transmettre aux autres discussions (demande de Corentin) : le combat 3D prend le modèle du joueur par
  `modeleJoueurAuDepart`, il suit donc la règle sans changement.
- Animations (marche, course, attente, saluer, parler ; hocher la tête fabriqué à part) : devis en attente côté
  générateur, Corentin décide là-bas. Rien de dépensé.
- Micka (nouvelle génération du 12/12/2026, accord de Corentin) : converti, allégé (250 Ko), rangé dans `enReserve` pour
  son skin (proposé au joueur qui a une carte de Micka) ; pas de personnage du monde. Réserves de la discussion
  locale : 3 doigts par main, cape qui se déforme en se pliant, pas d'écusson.
- Précision de Corentin (12/12/2026) : « Saint-Barth » = l'aventure SBH du Hall, c'est-à-dire tout l'archipel actuel.
  La tenue suit donc l'aventure : SBH → maillot de bain (îles, ponts, salles), USA → sport, Japan → base
  (`tenueParAventure`, `aventureParCarte`, `aventureDefaut`). Le modèle de repli du joueur est l'aventurier de plage.
- À trancher plus tard : les « tenues » du casier (aventure, sport, beach : `REGLES.tenues`, choisies par le joueur,
  elles changent son buste dans les bulles) ne sont plus liées au personnage 3D, qui suit l'aventure.
- Le « lutteur des pièces » du lot devient le Coureur de chaque île (Corentin, QCM du 12/12/2026) : fichier `coureur.glb`
  (allégé, 249 Ko), cinq personnages `coureur-<île>`. Les 30 personnages livrés sont tous placés.
- Fusion (12/12, accord de Corentin) : origin/monde-ouvert récupérée (2 conflits, les deux côtés gardés : décisions, et
  `surLieu` de monde.ts où la visite guidée et la tenue selon l'aventure se touchaient), puis versée dans monde-ouvert.
  2 126 tests réussis ; robot propre (tour complet, puis New York : aucun défaut, aucune sortie, aucune erreur).

## Marche, course et attente animées (Corentin, QCM du 12/12/2026, discussion secondaire)

- Choix de Corentin : les 3 (marche, course, interactions), animations toutes faites, la même marche pour tous.
- Les 6 mouvements sont faits en local par la discussion du générateur, sans crédit (script `cocoach-animations.py`),
  sur le squelette d'origine de Cocoach ; version corrigée validée par Corentin (bras le long du corps, doigts animés).
  `outils/squelette-meshy/animations.py` les traduit sur notre gabarit : `src/monde/animations/gabarit.glb` (416 Ko).
- Branché : attente, marche, course, pour le joueur et les personnages à squelette (`REGLES.monde.animations`).
  Pas encore : saluer, hocher, parler. Limite : aux vitesses du jeu (3,6 et 9,4 m/s) les pieds glissent, la cadence
  est plafonnée à 1,5.
- Gestes branchés (12/12, accord de Corentin) : salut de la main à l'approche (une fois, pause de 30 s), « parle » tant que
  la fenêtre est ouverte ou que la phrase est dite, hochement de tête à la fin. Règle écrite par la discussion
  secondaire, à relire par Corentin sur le film.
- **Histoire guidée et parcours WATW** (12/12) : proposition dans `histoire-guidee.md` (une mission principale, 3 secondaires au plus ; après SBH, le tour du monde de WATW). Champion du Sénégal : Roky. À valider par Corentin.
- **Lancement de la bêta 2.0 pour les joueurs** (Corentin, 13/12) : le jeu s'ouvre sur le monde ouvert, pour tous.
  Joueur existant : l'histoire et l'avancée du monde repartent du début (missions, ponts, album, quêtes du monde) ;
  il garde cartes, pièces, objets, club et classement. L'ancienne avancée est mise de côté dans la sauvegarde, pas
  effacée (retour en arrière possible). Message au retour : la bêta 2.0 est officiellement lancée en phase de test,
  l'aventure de Saint-Barth est sur le point d'être aboutie. Nouveau joueur : directement dans le monde, au début de
  la nouvelle histoire. Les modes du jeu de cartes restent joignables depuis le monde (bâtiments, menu). Chemin :
  version de test d'abord, essai iPhone, puis validation dans le tableau de bord (joueurs à 20 h). État au 13/12 :
  les branches skins, carte USA, combat 3D et histoire guidée sont versées ; 2205 tests réussis, 0 échec ; code,
  cahier et construction OK ; aucun changement serveur nécessaire.
- Corentin (16/12) : les phrases de Darius pendant la visite guidée de New York lui conviennent (REGLES.mondes.visites.usa).
  Mise à jour de la discussion « Carte USA du hall » : monde-ouvert puis main (0.129.1) fusionnées dans sa branche, sans
  conflit, 2 372 tests réussis. À savoir pour elle : le mi-parcours s'ouvre aussi par la mission 9 (appel de Darius), et la
  fin de Saint-Barth est maintenant la mission du champion (discussion « histoire guidée »), plus l'Île des Lutteurs.

## QCM du 17/12/2026 (discussion secondaire du monde ouvert)

- Gestes : on garde comme ça. Phrases de garde du commentateur et de l'arbitre : validées telles quelles.
- Casier « Mes tenues » : il reprend la main. Sport et Beach choisis au casier s'imposent partout ; la tenue d'aventure
  = rien choisi, la tenue suit le monde (interprétation de la discussion : à confirmer par Corentin à l'usage).
- Tenue « générale » pour les autres mondes : à faire générer (demande envoyée à la discussion du générateur).
- Branche remise à jour sur main (0.130.0) et monde-ouvert, sans conflit ; 2 514 tests réussis.
