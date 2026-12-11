# Combats en 3D : ce qui est prêt, ce qui manque, par où commencer (10/12/2026)

Le projet (décision du 9 décembre, `decisions-suite.md`) : le joueur se déplace sur un tapis ; quatre actions et
l'action spéciale sur des touches, avec un temps de rechargement lié à l'endurance ; quand une technique part,
l'adversaire a un court instant pour répondre ; chaque couple d'actions a sa cinématique ; sortir du cercle donne
1 point. Premier adversaire d'essai : Malik. « On commence avec les bonshommes simples. »

## Ce qui est prêt

- **Les règles** : le moteur du combat (`src/moteur/combat.ts`) est sans affichage et testé ; la refonte du
  9 décembre est codée. Le combat 3D n'est qu'une nouvelle façon de le montrer et de choisir ses actions.
- **Les dessins de référence** (branche `generations-chrome`, `generations/combat-3d/`) : le tapis vu de dessus,
  le lutteur rouge et le lutteur bleu (fiches 4 vues), 20 planches de techniques en 3 étapes.
- **La scène 3D** du monde (Three.js, caméra, lumière, ombres) et le chargement d'un modèle GLB (`src/monde/modeles.ts`).
- **Un premier pantin animé par le code** (10/12/2026) : dans le monde, le joueur (modèle de Cocoach) fait une double jambe sur
  Eric, le gardien du Vestiaire. Cinq poses clés en données (`REGLES.monde.action`), interpolées par `src/moteur/action-monde.ts`,
  appliquées aux six pièces rigides par `src/monde/modeles.ts` (`pantinDe`, `poserPantin`). Les noms de pièces sont génériques :
  c'est la base des cinématiques « trois poses par technique » de l'ordre conseillé ci-dessous. Essai : `ACTION=1` du robot.
- **Le relevé, en une chaîne réutilisable** (10/12/2026) : après l'action, chacun se relève par une suite de temps (sur le dos →
  côté → à plat ventre → à quatre pattes → à genoux → un genou et un pied → debout ; l'attaquant : appui sur l'adversaire →
  haut du corps → debout). Règles, durées et ordre : `src/moteur/releve.ts` et `REGLES.monde.releve` ; angles des poses :
  `src/monde/poses-releve.ts`. **Pour une scène de combat** (`scenes-combat-validees.md`) : donner à chaque phase de l'action la
  position de chacun (`attaquant`, `defenseur` dans `REGLES.monde.action.actions`), puis `planReleve` (deux lutteurs) ou
  `etapesReleve(position)` (un seul) et `instantReleve` à chaque image ; une nouvelle position de fin = une ligne dans
  `positions` (ses temps à elle, puis l'endroit où elle rejoint la chaîne) et, s'il le faut, une pose de plus. Le corps est posé
  sur le sol par le calcul (`plusBas`) : une pose ne règle que ses angles. Une action suivie d'un enchaînement au sol se déclare
  dans `enchainements` : pas de relevé, l'attaquant garde son animation.
- **La suite d'une action, selon le personnage** (10/12/2026) : `src/moteur/suite-action.ts`. Un personnage qui propose un
  combat (Malik, gardiens, Rival, Toto, Coureur, fantômes, avis de recherche) dit sa phrase puis lance ce combat par le chemin
  de son dialogue, s'il est disponible (`refusCombat` reprend les conditions de chaque combat) ; les autres font semblant de
  vouloir lutter : une **garde pour rire** (`instantSemblant` pour le déroulé, `src/monde/poses-semblant.ts` pour les angles),
  réutilisable comme pose d'attente d'un lutteur dans une scène de combat (bras levés, sautillements, changement de jambe).
  **Pour le combat 3D** : c'est le point d'entrée « monde → combat ». Aujourd'hui le combat s'ouvre sur l'écran de cartes ;
  quand la scène 3D existera, c'est `combatApresAction` (`src/page/ecrans/monde.ts`) qui la lancera sur place.
- **Le lot Higgsfield « Combat 3D, essais »** (`outils/pieces-a-joindre/lots/3d-combat.json`, 3 fiches), prêt à envoyer.
  Corrigé le 10/12/2026 au soir : ce lot a bien été publié et annoncé sur le fil n° 244 le 10/12 ; pas encore livré.
  Les choix de Corentin pour la suite (attendre les modèles, tous les adversaires, sortie de zone) : `decisions-suite.md`,
  « Combat 3D : quatre réponses de Corentin ».

## Ce qui manque

1. **Un lutteur qui plie.** Les modèles livrés ont six pièces rigides (bras et jambes d'un seul bloc) : assez pour
   marcher, pas pour une garde ni une prise. Il faut des coudes, des genoux, une taille. L'essai de double jambe du
   10/12 le montre : la garde est un grand écart, les corps se traversent au sol ; au relevé, « à genoux » et « un genou au
   sol » se font jambes droites, et le corps remonte un peu trop quand une jambe passe sous lui.
2. **Savoir ce que l'outil sait faire.** Aucun modèle livré n'a de squelette ni d'animation. Une recherche sur le
   web dit que Higgsfield propose le squelette et l'animation de personnage dans son extension Blender ; **je n'ai pas
   pu le vérifier** (site inaccessible d'ici) et rien ne dit qu'il sait animer deux corps en contact. D'où l'essai en
   trois fiches, de la plus sûre à la plus incertaine :
   - `lutteur-pieces` : un pantin de 15 pièces nommées, pivots aux articulations. Même fabrication que ce qui a déjà
     été livré : très probable. Le jeu l'anime par code.
   - `lutteur-squelette` : le même, avec un squelette et une animation « Garde ». Nous dit si squelette et animation
     s'exportent en GLB.
   - `essai-double-jambe` : deux lutteurs, une animation de 3 secondes d'après la planche. Nous dit si les
     19 autres techniques peuvent être générées, ou s'il faut les poser à la main dans le code.
3. **Le code du combat 3D** : rien n'est écrit (scène du tapis, déplacement, touches et rechargement, fenêtre de
   réponse, cinématiques, sortie de zone, bascule 2D / 3D).
4. **Les règles propres à la 3D** à faire trancher par Corentin (QCM) : durée de la fenêtre de réponse, durée du
   rechargement par point d'endurance, ce que change la position sur le tapis, que fait l'ordinateur.
5. **Mon lutteur en 3D** : comment un lutteur du sac à dos devient un modèle (proposition : le lutteur d'essai, teint
   aux couleurs de la carte ; à valider).

## Ordre conseillé

Oui, on peut commencer tout de suite avec des mannequins provisoires : c'était la consigne du 9 décembre, et les
règles ne dépendent pas des modèles.

1. **Maintenant, sans attendre les modèles** : la scène du tapis (disque plat avec `tapis.png`), deux pantins de
   formes simples construits par code **avec les 15 mêmes pièces et les mêmes noms** que la fiche `lutteur-pieces`,
   le déplacement, les touches, le rechargement, la fenêtre de réponse, la sortie de zone, branchés sur le moteur
   existant, contre Malik. Quand le vrai modèle arrive, il remplace le pantin sans toucher au reste.
2. **En parallèle** : envoyer le lot « Combat 3D, essais ».
3. **Trois poses par technique** (les 3 étapes des planches), d'abord pour 4 techniques (Double jambe, Sprawl,
   Défense, Contre), enchaînées en douceur par le jeu : la cinématique minimale.
4. **Au retour de l'essai** : si l'animation à deux marche, on commande les 19 autres ; sinon on continue par poses
   dans le code, avec le pantin à 15 pièces.
5. Ensuite : les 16 autres techniques, Mon lutteur, puis le choix 2D / 3D au début du combat.
