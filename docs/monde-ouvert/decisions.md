# WBC Monde ouvert : décisions de Corentin (7 décembre 2026)

Mission : la prochaine grande version de Wrestling Battle Card, en monde ouvert. Plan technique validé le 7 décembre 2026 ; étape 1 (socle) faite et validée par Corentin sur l'aperçu d'essai le 7 décembre 2026 (branche monde-ouvert).
- Diaporama de l'étape 4 (validé) : https://claude.ai/artifact/33ca4d9NqFp11vsCqy5fCU
- Plan technique (validé) : plan-technique.md
- Pièces à joindre, archipel (étape 6) : https://claude.ai/artifact/K7bd9Sv5ESjPeJBZCTc27d
- Validation des images : https://claude.ai/artifact/4BC15hMpsbjbH97PVFbfU1 ; mission de la session locale : generations/monde-ouvert/MISSION.md (branche generations-chrome)
- Aperçu d'essai (page seule, séparée du jeu, même lien à chaque étape) : https://claude.ai/artifact/TFeZA9tQ2LkHK3kqMrkJQY

## Règle d'or : le jeu en ligne n'est pas touché (Corentin, 7 décembre 2026)
- Tant que le projet monde ouvert n'est pas validé et abouti, on ne change ni ne modifie le projet principal Wrestling Battle Card : rien sur main, aucune demande de fusion, aucun impact sur la version en ligne ni sur la version de test, ni sur le travail des autres sessions.
- Le code vit sur la branche monde-ouvert, jamais fusionnée d'ici là ; les déploiements ne se déclenchent que sur main.
- Les essais se font sur l'aperçu d'essai (artifact claude.ai), une page seule sans le jeu, sans Firebase et sans sauvegarde.
- Quand le monde devra ouvrir les écrans du jeu, l'aperçu utilisera une partie fictive, jamais reliée au serveur ni aux vraies sauvegardes.

## Étape 1 : inventaire (validé)
- Tous les onglets, modes et événements existants restent ; chacun devient un lieu, un personnage ou un objet du monde.
- L'onglet Entraînement et la salle d'entraînement de Darius fusionnent.
- La D1 (Championnat par équipe) et le Pôle Espoir sont deux lieux différents.
- Exception à CLAUDE.md acceptée : nouveaux décors au-delà des 13 fonds d'écran existants.

## Étape 2 : références
- Déplacement : My Little Universe (3D vue de dessus inclinée, île par île, un doigt).
- Combat : style Pokémon UNITE, adapté au portrait : grappe de boutons d'action, recharges, jauge d'action spéciale en %, signe visible de l'action adverse à contrer.
- Vidéo YouTube (méthode) : image de référence d'abord, une couche par étape, vérification par Claude dans le navigateur, équilibre jugé par Corentin.
- Principe : interagir avec un lieu ouvre l'écran actuel du jeu ; les écrans sont adaptés plus tard, au cas par cas. (Remplacé depuis par la refonte : voir refonte-fenetres.md.)

## Étape 3 : réponses aux questions
- Style : 3D réaliste, animée, adaptée au style WBC.
- Lutteurs à défier dans le monde : visibles qui se baladent, zones sauvages et hautes herbes (apparition au hasard, attaque), champions de zone.
- Victoire dans le monde : sa carte avec une chance (plus rare = moins probable), objets et fragments, pièces et médailles.
- Combat : temps réel pour les rencontres du monde ; contre l'ordinateur (Carrière, Entraînement, histoire, Défi du jour, tournois), le joueur choisit au début du combat : tour par tour ou temps réel. Contre de vrais joueurs : tour par tour.
- Contrôles : glisser n'importe où sur l'écran, en portrait.
- Ouverture du monde : petit à petit, avec le mode histoire.
- Barre d'onglets et menus actuels : gardés en raccourci. (Remplacé depuis par la refonte : voir refonte-fenetres.md.)
- Autres joueurs dans le monde : pas au début.
- Hors ligne : balade et combats contre l'ordinateur possibles ; le reste affiche « Pas de réseau ».

## Personnage du joueur
- Vraie 3D : squelette commun, animations partagées.
- Pas de génération à partir de la photo du joueur.
- Éditeur de personnage : sexe, corps, visage et éléments du visage, choisis parmi des pièces déjà générées à l'avance, tirées des éléments de production existants (créateurs, Cocoach, Darius).
- Accord de tous les créateurs obtenu (dit par Corentin) : leurs personnages peuvent être utilisés.

## Carte du monde : un archipel
- Plusieurs petites îles selon les modes et activités ; sur chaque île, des petites maisons représentent les modes ou interactions, et des créateurs y attendent le joueur.
- Île principale : club (dojo de l'équipe), maison du lutteur, quêtes, boîte aux lettres, boutique, vestiaire, forge, kiosque du Pass, port (bateaux vers les autres îles).
- Île du Sable (lutte sur sable).
- Île Montagne (entraînement) : salle de Darius, centre du Pôle Espoir, dojos des coachs.
- Île Compétition, jusqu'aux Jeux : tournois, D1, arène classée, Village olympique.
- Île Sociale : amis, chat, créateurs, JARVIS, hautes herbes où des lutteurs attaquent.
- Route des Nations : 12 îlots, un par nation, gardés par leur Champion (la Carrière).
- Île d'événement : n'apparaît que pendant un événement (Noël, Nemea…).
- Répartition des créateurs par île : proposition de JARVIS dans le diaporama (sable : Team Warrior, Jo, Rifat, Améline, Sofiane ; montagne : coachs ; compétition : Virgil, Axel, Manon, Aldric, Stephan ; sociale : créateurs de contenu ; événement : StickiFlo, Marwan, Johnny).

## Règles de cartes : seulement dans le monde ouvert
- Le jeu actuel garde l'ancien modèle (boosters inchangés).
- Dans le monde ouvert : la collection Classique se gagne en Carrière (défi bonus après le Champion d'une nation), puis dans les hautes herbes une fois battue ; les boosters ne proposent que les lutteurs de la série de base déjà battus.

## Équipe du monde, façon Pokémon (Corentin, 7 décembre 2026)
- Équipe : 5 lutteurs + 1 coach.
- Le joueur peut mettre dans son équipe toute carte qu'il possède, sauf celles de la série de base.
- Série de base (les 120 lutteurs des nations) : adversaires (Carrière, hautes herbes…) et cartes à collectionner pour le plaisir ; jamais dans l'équipe.
- Une même personne peut exister dans plusieurs séries (par exemple en carte Créateur et en version Noël) : ce sont des skins différents, avec des statistiques et des actions différentes. Interdit d'avoir deux versions de la même personne dans l'équipe.
- En se baladant dans le monde, le joueur a accès à son sac et aux cartes de son équipe.
- Dojo de l'équipe : la Maison du club ; on y retrouve toute son équipe en personnages 3D pour interagir avec eux, modifier et régler les paramètres des cartes.

## Actions des cartes dans le monde (Corentin, 7 décembre 2026)
- Chaque carte a une action de chaque famille (attaque, défense, contre, feinte) ; l'action spéciale compte comme une 5e action, de la famille de la carte.
- Montée de rareté : la nouvelle action proposée n'a que deux choix : remplacer l'action existante de sa propre famille, ou garder l'action existante. L'action remplacée (ou refusée) n'est plus utilisable.
- Le vieux sage : une petite salle de sport miteuse, cachée (easter egg, trouvée grâce aux indices des dialogues), où un vieux sage fait réapprendre une action oubliée contre un objet rare.

## Guidage et beauté
- Le jeu doit être intuitif : le joueur sait à peu près où aller, comme dans les jeux d'aventure Pokémon, tout en restant beau visuellement.

## Easter eggs
- Les joueurs qui lisent bien les dialogues et les conseils de certains personnages, qui leur indiquent d'aller dans des lieux ou de chercher à des endroits, peuvent trouver des objets, des cartes ou des duels spéciaux cachés. La salle du vieux sage en fait partie.

## Images
- On génère avec ChatGPT tant qu'il fait le travail. Higgsfield (animations, 3D) seulement si besoin : Corentin prendra l'abonnement lui-même à ce moment-là.
- Archipel (image de référence) généré par la session locale et validé par Corentin le 7 décembre 2026.
