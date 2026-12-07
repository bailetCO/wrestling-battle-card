# WBC Monde ouvert : plan technique (validé par Corentin le 7 décembre 2026)

En mots simples, pour Corentin. Décisions : decisions.md ; diaporama validé : https://claude.ai/artifact/33ca4d9NqFp11vsCqy5fCU ; pièces à joindre de l'archipel : https://claude.ai/artifact/K7bd9Sv5ESjPeJBZCTc27d ; validation des images : https://claude.ai/artifact/4BC15hMpsbjbH97PVFbfU1 ; aperçu d'essai : https://claude.ai/artifact/TFeZA9tQ2LkHK3kqMrkJQY

**Règle d'or** : le projet principal n'est pas touché tant que le monde ouvert n'est pas validé et abouti. Code sur la branche monde-ouvert, jamais fusionnée d'ici là ; essais sur l'aperçu d'essai (partie fictive, coupé du serveur).

**Depuis la refonte « tout dans le monde »** (refonte-fenetres.md, PASSATION.md) : l'ordre de travail passe d'abord par les étapes A à D de la refonte, puis reprend ce plan à l'étape 4.

## Choix de Corentin (7 décembre 2026)
- Personnages : vraie 3D (modèles créés depuis les illustrations, squelette commun, animations partagées).
- Style : 3D réaliste, animée, adaptée au style WBC.
- Règles de cartes : le jeu actuel garde l'ancien modèle ; les nouvelles règles ne valent que dans le monde ouvert.
- Collection Classique : un lutteur Classique apparaît en défi bonus une fois le Champion d'une nation battu (Route des Nations).
- Équipe du monde façon Pokémon : 5 lutteurs + coach, toute carte possédée sauf la série de base, jamais deux versions de la même personne ; sac et équipe accessibles partout ; dojo de l'équipe dans la Maison du club.
- Actions : une action par famille (attaque, défense, contre, feinte) + l'action spéciale en 5e action ; à la montée de rareté, la nouvelle action remplace celle de sa famille ou est refusée ; vieux sage caché pour réapprendre contre un objet rare.
- Images : ChatGPT d'abord ; Higgsfield seulement si besoin (animations, 3D), abonnement pris par Corentin à ce moment-là.
- Guidage intuitif façon Pokémon, et easter eggs cachés dans les dialogues.
- Moteur : Three.js.

## 1. Les choix techniques

### Moteur 3D : Three.js
Gratuit, léger, marche avec Vite et TypeScript. La 3D est construite à part (monde.js) et chargée seulement à l'ouverture du monde.

### Personnages en vraie 3D
- Un seul squelette pour tous : une animation faite une fois (marche, garde, double jambe, sprawl…) sert à tout le monde.
- ChatGPT fait les dessins de face et de profil ; il ne fabrique pas de modèle 3D. Pour passer du dessin au modèle 3D et pour les animations, il faudra un outil d'image vers 3D (Higgsfield ou équivalent), seulement à partir de l'étape 15. Le prix est annoncé avant chaque génération ; rien n'est payé sans l'accord de Corentin, et c'est lui qui paie.
- L'éditeur du joueur échange des morceaux sur ce squelette : corps, tête, cheveux, barbe, teint.
- Chaque modèle est vérifié avant d'entrer dans le jeu : taille, pieds au sol, poids léger pour le téléphone.

### Le monde
- Un archipel : on ne charge qu'une île à la fois (plus une île au loin, en simple décor).
- Les îles sont décrites dans des fichiers de données (où est chaque maison, chaque chemin, chaque zone d'herbes, chaque cachette) : on déplace une maison sans toucher au code.
- Les images ChatGPT de l'archipel servent de cible : Claude compare le monde à ces images à chaque étape.

### Guidage : savoir où aller, comme dans Pokémon
- Un objectif toujours visible en haut de l'écran, court, tiré de la quête en cours ou du coup de pouce de Darius.
- Au-dessus des personnages qui ont quelque chose à dire, un signe (« ! » quête, « ? » conseil) ; une étoile au-dessus de la maison de l'objectif.
- Une petite flèche au bord de l'écran quand l'objectif est hors de vue ; un chemin lumineux au sol seulement les premières minutes, puis en option.
- La carte de l'archipel (bouton) montre où l'on est, les îles ouvertes et l'objectif.
- Les décors guident eux aussi : chemins pavés, lumière plus chaude sur les portes, ponts et bateaux bien visibles.

### Easter eggs : récompenser ceux qui lisent les dialogues
- Des personnages glissent un indice dans leurs dialogues ; à l'endroit indiqué : un objet, une carte, un duel spécial, ou un lieu caché (la salle du vieux sage).
- Liste dans un fichier de données : indice, personnage, île, endroit, récompense, condition. Ajouter un secret = ajouter une ligne.
- Chaque secret ne se trouve qu'une fois par joueur ; compteur « Secrets trouvés : 3/12 » dans le Profil, sans dire où.
- Corentin choisit les indices, les cachettes et les récompenses ; une première liste lui est proposée.

### Équipe du monde, façon Pokémon
- **Composition** : 5 lutteurs + 1 coach, comme « Mon équipe » aujourd'hui.
- **Qui peut entrer** : toute carte possédée, sauf la série de base (les 120 lutteurs des nations restent adversaires et cartes de collection).
- **Une personne, une place** : chaque carte reçoit l'identifiant de la personne qu'elle représente (par exemple le code du créateur). Les versions d'une même personne (Créateur, Noël, Classique, Beach…) gardent leurs propres statistiques et actions, mais l'équipe refuse une deuxième version de la même personne, avec un message clair.
- **En se baladant** : un bouton « Sac » (objets du joueur) et un bouton « Équipe » (les 6 cartes, leurs actions, leur état) toujours accessibles dans le monde, comme le menu de Pokémon.
- **Le dojo de l'équipe** : la Maison du club (Île principale). On y retrouve toute son équipe en personnages 3D : on leur parle, on règle leurs cartes (actions, objets, place dans l'équipe, coach), on recrute (Mon Club actuel).

### Actions des cartes dans le monde
- **Cinq actions par carte** : une action de chaque famille (attaque, défense, contre, feinte), plus l'action spéciale, comptée comme une 5e action de la famille spéciale de la carte. C'est exactement la grappe de boutons du combat en temps réel : 4 boutons autour du gros bouton Spéciale.
- **Apprendre une action (comme Pokémon)** : à chaque montée de rareté, la carte propose sa nouvelle action. Deux choix seulement : l'accepter, et elle remplace l'action de sa propre famille ; ou la refuser, et on garde l'ancienne. L'action remplacée ou refusée n'est plus jouable et rejoint la liste des « actions oubliées » de la carte, gardée dans la sauvegarde.
- **Le vieux sage** : une petite salle de sport miteuse, cachée (easter egg). Contre un objet rare, il fait réapprendre une action oubliée, à la place de l'action actuelle de la même famille (qui devient oubliée à son tour). Rien n'est jamais perdu définitivement.
- Règles testées : toujours une action par famille et une action spéciale ; une action ne remplace que sa famille ; une action oubliée reste récupérable.
- Le jeu actuel (hors monde) ne change pas : ces règles ne s'appliquent qu'à l'équipe du monde.

### Performances sur téléphone
- Objectif : fluide sur un téléphone moyen. Peu de lumières, ombres légères, qualité qui baisse toute seule si le téléphone peine (réglage « Qualité » dans le Profil).
- Claude vérifie lui-même à chaque étape : il ouvre le monde dans un navigateur, fait marcher le personnage, prend des photos ; la vraie mesure de fluidité se fait sur le téléphone de Corentin (iPhone 12 Pro).

### Combat en temps réel
- Un nouveau « chef d'orchestre » dans le dossier du moteur (sans affichage) : le temps avance par petits pas réguliers. L'adversaire arme une action, une fenêtre de réponse s'ouvre, puis les règles actuelles « qui bat qui » décident.
- Mêmes chiffres dans config.ts, même fonction de hasard : un combat se rejoue à l'identique. Un test par règle.
- Le tour par tour actuel n'est pas touché.

### Sauvegarde
- La sauvegarde actuelle reçoit une partie « monde » : île et position, lutteurs battus, rencontres, champions de zone, easter eggs trouvés, sac, équipe du monde, actions de chaque carte et actions oubliées, morceaux du personnage. Elle garde tout ce qu'elle ne connaît pas (garderInconnus).
- Hors ligne : tout est d'abord gardé sur le téléphone, puis envoyé au compte en ligne, comme aujourd'hui.

### Serveur
- Rien de nouveau au début : le monde et ses rencontres tournent sur le téléphone.
- Plus tard seulement : voir les autres joueurs dans le monde.

## 2. Étapes courtes du monde ouvert

Branche monde-ouvert, essais sur l'aperçu d'essai. Chaque étape montre un résultat visible, testé par Claude dans le navigateur, puis validé par Corentin. Les étapes 1 à 14 se font en volumes simples : aucun abonnement nécessaire avant l'étape 15.

1. **Socle** (fait) : une île plate, un personnage simple (capsule), glisser pour marcher, caméra qui suit, compteur de fluidité.
2. **Île principale en volumes simples** (fait) : maisons en blocs, chemins, collisions, bulle « Entrer ».
3. **Toutes les maisons de l'Île principale** (fait) : raccourci des menus, coup de pouce de Darius, partie fictive pour ouvrir les vrais écrans dans l'aperçu.
4. **Le bateau et les 7 îles** en volumes simples, une île chargée à la fois, toutes les maisons branchées. À ce stade, tout le jeu est jouable depuis le monde.
5. **Guidage** : objectif en haut, signes « ! » et « ? », étoile sur la maison visée, flèche au bord de l'écran, carte de l'archipel.
6. **Ouverture par le mode histoire** : îles et maisons verrouillées, « Débloqué ! » en bateau qui accoste.
7. **Sauvegarde du monde et hors ligne.**
8. **Personnages non joueurs** : Darius, Cocoach, JARVIS, les créateurs à leur place, avec leurs dialogues et défis existants.
9. **Équipe du monde (règles)** : 5 lutteurs + coach, cartes autorisées, une seule version par personne, cinq actions par carte, apprentissage d'action à la montée de rareté (accepter ou refuser), actions oubliées.
10. **Sac, menu Équipe et dojo de l'équipe** dans la Maison du club : l'équipe en personnages, réglage des cartes.
11. **Rencontres et règles de cartes du monde** : lutteurs qui se baladent, hautes herbes, champions de zone, d'abord avec le combat tour par tour actuel ; Classique en défi bonus après chaque Champion de nation puis dans les hautes herbes ; boosters du monde limités aux lutteurs de la série de base déjà battus. (Répartition des 21 lutteurs Classique et contenu du tout premier booster : à décider.)
12. **Easter eggs**, dont la salle cachée du vieux sage. Première liste proposée, choisie par Corentin.
13. **Moteur du combat en temps réel** (logique et tests, sans affichage).
14. **Écran du combat en temps réel** en portrait (4 boutons de famille autour du bouton Spéciale), et choix « tour par tour / temps réel » contre l'ordinateur.
15. **Squelette, animations et éditeur de personnage** (sexe, corps, visage, éléments du visage) : premier besoin d'un outil 3D.
16. **Habillage** : vrais modèles 3D, textures, lumière d'arène, île par île, d'après les images ChatGPT validées.
17. **Finitions** : sons, tutoriel du monde, réglage de qualité, équilibre des combats joué par Corentin, puis validation finale du projet par Corentin avant toute fusion dans le jeu.
