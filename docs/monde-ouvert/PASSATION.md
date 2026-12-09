# Monde ouvert : dossier de passation (7 décembre 2026)

Pour la session Claude Code qui reprend le chantier. Écrit par JARVIS (session précédente), à la demande
de Corentin. À tenir à jour à la fin de chaque étape.

À lire aussi, dans ce dossier :
- `decisions.md` et `decisions-suite.md` : tout ce que Corentin a décidé.
- `plan-technique.md` : le plan validé, en 17 étapes.
- `CARTE.md` : la carte du jeu (chaque section → sa place dans le monde), à tenir à jour à chaque étape.
- `refonte-fenetres.md` : sa dernière demande (« tout dans le monde »), la mission en cours.

## 1. Règle d'or (aucune exception)

Mots de Corentin : « Tant que ce projet n'est pas validé et a abouti, il ne faut pas changer, ni modifier le
projet principal Wrestling Battle Card », et l'essayer « sans toucher l'application qui est déjà en ligne ni
interagir avec les prochaines versions de l'autre application ».

- Code uniquement sur la branche `monde-ouvert`. Rien sur main, aucune demande de fusion, jamais `/publier`.
- CLAUDE.md demande de fusionner origin/main dans sa branche quand main avance : c'est permis (main n'est
  pas modifié), tests relancés ensuite. L'inverse est interdit.
- Aucun impact sur le jeu en ligne, sa version de test, ni le serveur (Firebase).
- Les essais se font sur l'aperçu séparé : le vrai jeu avec une partie fictive (coach « Testeur », tout
  débloqué, 5 000 pièces), coupé du serveur par `outils/apercu-jeu/garde-reseau.ts`.
- Les essais automatiques bloquent en plus tout le réseau extérieur (voir `outils/apercu-jeu/essai.mjs`).
  Incident du 7 décembre : un essai lancé avant ces protections a joint le vrai serveur une fois. Ne jamais
  retirer ni contourner ces blocages.
- Les achats en euros (pièces, Pass) restent désactivés dans l'aperçu (accord de Corentin).
- Demander « Je lance ? » avant d'envoyer sur GitHub et avant de mettre à jour l'aperçu.

## 2. Où en est le code

Fait sur `monde-ouvert` (étapes 1 à 3 du plan, validées par Corentin sur son iPhone 12 Pro) :
- Monde 3D avec Three.js, construit à part (`monde.js`, extension `moduleMonde` de `vite.config.ts`), chargé
  seulement sur `#monde`. Dans le jeu : réservé à l'administrateur. Dans l'aperçu : ouvert.
- Règles sans affichage : `src/moteur/monde.ts` ; chiffres : `REGLES.monde` dans `src/moteur/config.ts` ;
  tests : `tests/monde.test.ts`.
- Lieux en données : `src/monde/ile-principale.ts` (bâtiments, couleurs, départ) et `src/monde/lieux.ts`
  (île + intérieurs : club, lutteur, boutique, vestiaire, forge).
- Affichage : `src/monde/scene.ts` (`lancerMonde`), écran `src/page/ecrans/monde.ts`, routes dans
  `src/page/ecrans/navigation.ts`, styles `monde-*` dans `src/page/style.css`.
- Interactions : Entrer/Sortir (change de scène, tout de suite) ; Parler et Utiliser ouvrent la petite
  fenêtre (étape A de la refonte, ci-dessous).
- **Étape A de la refonte : faite le 7 décembre (à valider par Corentin sur son iPhone).**
  - Le monde vit dans sa propre couche (`.monde`, posée dans la page à côté de `#app`) : il ne s'arrête plus
    quand une section s'ouvre. `src/page/ecrans/monde.ts` gère tout : la petite fenêtre (`ouvrirPetite`,
    `fenetreDe`), la section en fenêtre (classe `monde-fenetre` sur la page : `#app` est posé par-dessus le
    monde, sous la barre `.monde-entete` avec le nom et la croix), et `majAffichageMonde`, appelée à chaque
    changement d'adresse et à chaque écran redessiné.
  - Règles (testées) dans `src/moteur/monde.ts` : `ouvreFenetre`, `choixDe` (les choix d'un élément : sa
    liste `choix`, sinon un seul choix vers son `ecran`), `affichageMonde` (monde / fenêtre / plein écran).
    Tailles : `REGLES.monde.fenetre`.
  - Une fois entré dans le monde, toute adresse du jeu s'ouvre en fenêtre ; l'accueil (`#`) ramène au monde
    (c'est ce que font la croix et les boutons « Retour » des sections) ; un combat (aussi tutoriel, combat
    en ligne) prend tout l'écran et arrête la 3D, puis on retrouve le monde au même endroit.
  - Plus de barre d'onglets ni de bouton « ↩ Monde ». « ☰ Menus » ouvre les menus dans la fenêtre. La barre
    des pièces et médailles est rangée en haut de la fenêtre.
  - La scène 3D ne dessine plus de dialogue : elle prévient la page (`options.ouvrir`) et se fige (`figer`).
  - **Finitions de l'étape A (7 décembre, décisions de Corentin)** : la petite fenêtre remplace la bulle (la
    scène prévient la page par `options.devant`, la page l'affiche sans figer le personnage ; la bulle ne reste
    que pour Entrer/Sortir) ; Boîte aux lettres = cadeau du jour (`action: 'cadeau'` dans un choix,
    `choixDisponibles`) ; alertes animées (`alertesMonde`, `Lance.alertes`) ; objectif en haut (`objectifMonde`
    dans `src/page/coup-de-pouce.ts`) ; bouton JARVIS visible en haut à droite ; croix de 44 px ; animations
    d'ouverture. Fenêtre « modale » (conseil de Darius, objectif) : seule à figer le personnage.
  - **Récompenses par-dessus le monde (8 décembre)** : `revelerPaquet` (fin.ts) n'a pas changé ; dans le monde,
    son fond devient transparent (fin de style.css) et la page du monde (`majAffichageMonde`) surveille
    `body > .revelation` pour figer le personnage, ôter la petite fenêtre et couper le rond de Darius. Coffre du
    Vestiaire : `action: 'recompenses'` → `ouvrirRecompensesALaSuite` (progression.ts). L'écran `#recompenses`
    existe toujours (Menus, autres écrans du jeu) mais le monde n'y mène plus. L'aperçu pose une fois deux
    récompenses fictives au Coffre (`apercu-coffre-v1`). Pour qu'un personnage donne une récompense : ajouter une
    valeur d'`action` dans `Choix` et son cas dans `agir`.
  - **Étape B1 (8 décembre)** : `recompenseSurPlace` (page du monde) : `Lance.ouvrir(id)` anime l'élément dans la
    scène (les volumes de chaque élément sont gardés dans `volumes`) et renvoie sa place à l'écran, posée en
    `--rev-x` / `--rev-y` pour l'animation `monde-jaillit` du sachet ; `finRecompense` referme l'élément et fait
    voler les pièces (`piecesEnVol`, `.monde-gain`, `.monde-piece`). Chiffres : `REGLES.monde.recompense`.
    Essais : le rendu sans carte graphique est trop lent pour contrôler une animation au quart de seconde ;
    l'essai appelle `window.__monde.ouvrir` pour la photo du coffre ouvert.
  - **Étapes B2 et B3 (8 décembre)** : un personnage = `perso(...)` (ile-principale.ts) avec un texte et des
    `choix`. `Choix` a gagné `partie` (sélecteur de la partie d'écran à montrer : la page du monde y fait défiler
    `#app` une fois la section dessinée), `evenement` et d'autres `action` (`ActionMonde`) ; leur effet est dans
    `agir` (page du monde). `AFaireMonde` porte aussi `defi` et `evenements`. Les fenêtres du jeu (`body > .voile`)
    figent le personnage comme une récompense. Le personnage du Défi du jour : `resumeDefiJour` (defi-jour.ts),
    `Lance.nommer`. Compteur de pièces permanent : `.monde-gain`. L'essai lit `data-action` sur les boutons ;
    il n'essaie pas le bouton du défi (il lance un combat).
  - **Félicitations de Darius et quête mystère (8 décembre)** : règles dans `src/moteur/quete-mystere.ts`
    (chiffres : `REGLES.mystere`), lien avec la sauvegarde dans `src/page/mystere.ts` (champ `mystere` de la
    collection, facultatif), affichage dans `monde.ts` (`fenetreMystere`, actions `felicitation`, `mystere`,
    `mystereRecompense`, `oeuf` ; œuf `.monde-oeuf` et note `.monde-note` dans `brancherCoupDePouce`), bloc
    `blocMystere` du Tableau des quêtes. La quête avance dans `progression.ts` (`etapesValidees`, `palierValide`).
    Alerte d'un personnage : `AFaireMonde.persos`. Ajouter une quête : une ligne dans `REGLES.mystere.quetes`
    (et un nouveau `compte` à noter là où l'événement se produit). Essai : `MYSTERE=1 node outils/apercu-jeu/essai.mjs`
    (l'aperçu expose `window.__mystere(n)` pour faire avancer la quête sans jouer).
  - **Quêtes mystère 2 à 5 (8 décembre)** : facteur, forgeron, gardien, forain (`persosCadeau`). Cadeau de
    première rencontre (`cadeauDu`, action `cadeauPerso`), proposition après avoir perdu le personnage de vue
    (`perduDeVue`, `noterEloignement`, veille d'une seconde dans `monde.ts`), « Plus tard » (`mysterePlusTard`,
    oublié au changement de lieu), remise dans un autre élément (`remise: 'casier-13'`, `lieuRemise`). Le casier
    est un élément `objet: true` : il a un texte mais on ne lui dessine pas de bonhomme. Les compteurs sont notés
    dans `src/page/mystere.ts` (`noterMystereDefi`, `championsEtoiles`, `noterMystereSaison`,
    `quetesEvenementFaites`). Dans l'essai, `ecarterMystere` prend le cadeau et répond « Plus tard » pour que le
    tour habituel continue.
  - **Créateurs en personnages, étape 1 (8 décembre)** : noms et textes dans `src/monde/ile-principale.ts` et
    `src/monde/lieux.ts` (`STAND_EVENEMENT` : les choix partagés par les deux forains, `boutique-evenement` et
    `boutique-evenement-2`), visages dans `monde.ts` (`VISAGES`, `visageDe`, champ `visage` de la petite fenêtre :
    il remplace l'image du haut). Répartition complète et suite : CARTE.md, « Créateurs en personnages ».
  - Une fenêtre du jeu ouverte dans le monde (celle de JARVIS…) efface le rond de Darius, le bouton JARVIS et la flèche.
  - **Finitions de l'étape B (8 décembre)** : `choixMax` (test : aucun élément n'a plus de 2 choix) ; bannières
    des choix (`fondDuChoix`, classe `mc-banniere`) ; étiquettes en icône quand elles se chevauchent
    (`etiquettesSerrees`, classe `serree`) ; nez des personnages qui suit le joueur (`tetes` dans la scène) ;
    `Lance.fleche` et `cibleAlerte` ; classe `monde-conseil` sur `body` quand le rond de Darius est là (le
    bouton JARVIS n'est visible dans le monde qu'à ce moment). L'aperçu ne doit jamais ouvrir `fenetreCompte`
    (elle charge la connexion Google : l'essai l'a détecté et bloqué).
  - Pour l'étape B : donner à un élément de `lieux.ts` une liste `choix: [{ nom, ecran }]` suffit pour que sa
    fenêtre propose plusieurs choix ; l'essai automatique les parcourt tout seul.
  - Imparfait, dit à Corentin : les sections sont celles du plein écran, posées telles quelles (redessin à
    l'étape C) ; les lieux sans illustration propre (Comptoir, Casiers, Enclume, Bureau) montrent le fond
    « léger » commun ; le marchand et le forgeron n'ont pas d'image (à générer plus tard, accord de Corentin) ;
    le titre de la fenêtre reste celui du lieu d'où l'on vient quand on change de rubrique dedans ; le bouton
    JARVIS est visible dans le monde mais reste à sa place habituelle quand une section est ouverte ; les
    annonces du jeu (« Quoi de neuf ? », scènes du mode histoire, JARVIS) s'ouvrent par-dessus la fenêtre ;
    certains textes des sections parlent encore de « l'accueil ».
- Le doigt : événements tactiles natifs sur toute la zone, avec `preventDefault` (sinon le personnage ne
  bouge pas dans la page d'aperçu sur iPhone). Ne pas revenir en arrière là-dessus.
- Aperçu : `outils/apercu-jeu/` (`construire.mjs`, `apercu.ts`, `garde-reseau.ts`, `paquets.ts`,
  `images.py` qui range les images en paquets `p-*.txt`). L'ancien `outils/apercu-monde/` ne sert plus.

### Refonte du combat (nuit du 9 au 10 décembre 2026)
- Codée en entier sur `monde-ouvert` d'après la liste de Corentin (`combat-changements-2026-12-09.md`) : moteur, écran de combat, aide, tutoriels, ordinateur fort, équilibrage, défis du jour. Un test par règle : `tests/refonte-combat.test.ts`.
- **À relire avec Corentin** : `combat-a-confirmer.md` (les choix pris quand une règle était ambiguë).
- Reste : cartes Secret de Cocoach (styles et chiffres), textes de Darius à relire, slides du Kit communication (à la publication).

## 3. La mission : la refonte « tout dans le monde »

L'ancien jeu (menus, onglets) ne sert plus que de référence : quels menus existent, quelles actions sont
possibles. Le joueur ne quitte plus vraiment le monde. Refonte presque complète, en réutilisant les
fonctions et les illustrations existantes. Plan validé par Corentin, une étape à la fois :

**A. La fenêtre d'interaction (FAITE, voir section 2).** Toucher la bulle ouvre une petite fenêtre par-dessus le monde, qui reste
visible derrière : nom du lieu ou du personnage, illustration existante, liste des choix. Un choix ouvre sa
section dans cette même fenêtre, avec une croix pour revenir au monde. Plus de barre d'onglets ni d'écran
plein. D'abord, chaque choix affiche la section actuelle du jeu dans la fenêtre (tout est relié tout de
suite) ; le redessin vient à l'étape C.

**B. Les quatre bâtiments réaménagés**, selon la liste de Corentin (`refonte-fenetres.md`) :
- Maison du club : Bureau (niveau du club, inscriptions des tournois par équipe), Tableau (paliers et quêtes
  du club, menu glissant), Tapis (mes lutteurs, « Info » / « Changer »), Darius (conseil, où aller,
  événements, quêtes spéciales).
- Maison du lutteur : Miroir (mon lutteur, sa carte ; plus tard le style 3D), Bureau (profil), Carnet de
  route (carte au trésor avec une croix et des étapes : le mode histoire).
- Boutique : **4 marchands** (validé) : Boosters et offre du jour ; Objets et buffs ; Champions et
  transferts ; Pièces. Plus un marchand d'événement, temporaire, au style de l'événement.
- Forge : coach vétéran à l'enclume (fusion des cartes) ; un marchand pour la fusion d'objets (étape D).
- Intermédiaires proposés pour ce qui n'est pas encore relié (proposition de JARVIS, pas contestée) :
  appareil photo près du Miroir (Ma photo) ; tiroir du Bureau (réglages, son, compte, sauvegarde) ; journal
  sur le Bureau (nouveautés, mentions légales) ; JARVIS en hologramme sur la place (support, signalement) ;
  facteur près de la Boîte aux lettres (parrainage) ; Boîte aux lettres (récompense du jour) ; vendeur du
  Kiosque (Pass Lutteur) ; casiers et gardien du Vestiaire (Collection, Mon équipe, Objets). Carrière,
  tournois, D1, classé, Saison, Pôle, amis, chat, créateurs, Noël, Nemea : sur les autres îles (étape E).

**C. Les fenêtres redessinées** en vraies fenêtres « monde » : club, tapis de l'équipe, carte au trésor,
marchands.

**D. La fusion d'objets** (nouveau mode). **Codée le 8 décembre** (seulement à la Forge, avec confirmation, objets
classiques seulement : pas de fusion pour les séries d'événement). Règle validée par Corentin :
- I → II : 3 objets identiques + 25 pièces. II → III : 3 objets identiques + 75 pièces.
- Identiques = même objet et même série (les objets Nemea et Noël fusionnent entre eux et gardent leur
  bonus de série).
- Résultat certain, rien au-dessus de III. Seuls les objets du sac comptent (pas ceux posés sur une carte).
- À vérifier : aujourd'hui les objets III ne s'achètent pas ; la fusion ouvre un chemin vers eux (9 objets
  I). Contrôler l'équilibre (`scripts/equilibrer-objets.ts`, `REGLES.equilibreObjets`).

**E. Retour au plan** : les 7 îles et le bateau, bouton sprint, mini-carte (un appui l'ouvre en grand :
position, objectifs), menu « sac à dos » (Équipe, Sac, Carte, Quêtes, Réglages) à la place du bouton Menus,
guidage, bancs et pêche, easter eggs, puis la suite de `plan-technique.md`.

## 4. Tester avant de montrer (demande expresse de Corentin)

Il veut éviter les corrections prévisibles. Avant de lui montrer quoi que ce soit :
1. `npm test` : tout passe (1296 tests après le relief de toutes les îles, la maison de Corentin, le bunker et les chemins).
2. `node outils/apercu-jeu/construire.mjs`.
3. `python3 -m http.server 5288 -d outils/apercu-jeu/dist &` puis l'essai (taille iPhone, tactile, réseau
   bloqué), selon ce que l'étape touche (demande de Corentin : tester intelligemment) :
   - `FUSION=1 node outils/apercu-jeu/essai.mjs` : la fusion d'objets chez Tony (une fusion) ;
   - `SCENES=1 node outils/apercu-jeu/essai.mjs` : les scènes d'essai (points de sauvegarde de l'aperçu, `scenes.ts`) ;
     les essais SAC, ARBITRE, MALIK, YALOUZ, MERCATO, EDITION, FUSION et ILES s'en servent (`allerScene`) pour arriver
     tout droit ; l'essai général, PONT, NATIONS et ILE_EVENEMENT gardent la marche (ils vérifient le trajet) ;
   - `POSITION=1 node outils/apercu-jeu/essai.mjs` : la sauvegarde de la position (quitter, revenir au même endroit) ;
   - `SAC=1 node outils/apercu-jeu/essai.mjs` : le sac à dos (échange avec le Club, coach ou équipe au combat) ;
   - `VOYAGE=1 node outils/apercu-jeu/essai.mjs` : le voyage rapide (carte, navette, calendrier des bateaux) ;
   - `ARBITRE=1 node outils/apercu-jeu/essai.mjs` : les deux arbitres (leçons au dojo, question du jour) ;
   - `ILES=1 node outils/apercu-jeu/essai.mjs` : les ponts et les îles Compétition, Sociale et du Sable ;
   - `ILE_EVENEMENT=1 node outils/apercu-jeu/essai.mjs` : l'Île d'événement (bateau, stands, forains) ;
   - `NATIONS=1 node outils/apercu-jeu/essai.mjs` : la Route des Nations (Cocoach, choix du lutteur, un combat, félicitations) ;
   - `YALOUZ=1 node outils/apercu-jeu/essai.mjs` : le stand Yalouz chez le forain (un achat) ;
   - `MERCATO=1 node outils/apercu-jeu/essai.mjs` : le Mercato saisonnier de la Boutique (un échange) ;
   - `EDITION=1 node outils/apercu-jeu/essai.mjs` : le stand « édition limitée » Nemea (un achat) ;
   - `PONT=1 node outils/apercu-jeu/essai.mjs` : le pont de l'Île Montagne (entrée, défi de Tengiz impossible à fermer,
     un combat joué, retour, pont libre, Île Montagne, retour au village) : 3 à 5 min.
   - `LUTTEURS=1 node outils/apercu-jeu/essai.mjs` : l'Île des Lutteurs (tour des cinq fantômes, un seul accepte en
     semaine, panneau, un combat joué jusqu'au bout sur la scène « le dernier fantôme »). Le robot joue mal et perd
     presque toujours : la victoire et le cadeau sont couverts par `tests/ile-lutteurs.test.ts`.
   - `MALIK=1 node outils/apercu-jeu/essai.mjs` : Malik (fenêtre, un combat joué jusqu'au bout, pièces, 5/5, journée
     finie) ;
   - `LIEU=boutique node outils/apercu-jeu/essai.mjs` : un seul lieu (ile, club, lutteur, boutique, vestiaire,
     forge), 1 à 2 minutes. C'est l'essai normal avant de montrer.
   - `COMBAT_SEUL=1 node outils/apercu-jeu/essai.mjs` : le combat et le retour au monde, 2 minutes.
   - `node outils/apercu-jeu/essai.mjs` : tout (15 minutes, la 3D est calculée sans carte graphique). Seulement
     quand du code partagé a changé (navigation, scène, sauvegarde, style général).
   L'essai parcourt tout seul les éléments de `lieux.ts`, contrôle les images cassées, ce qui déborde de l'écran
   et les boutons de moins de 44 px, et s'arrête en erreur s'il trouve un défaut (liste « defauts »).
   Tests d'un seul fichier : `npx tsx --test tests/monde.test.ts` (le projet n'utilise pas Vitest).
4. Regarder les photos : rien de coupé, caché ou illisible ; « sorties » et « erreurs » vides.
5. Corriger, puis refaire 1 à 4.
Point connu : l'essai liste des fichiers « manquants » (demandés en direct avant que les paquets d'images
ne répondent : titre, icônes, fonds, plaques du récap, version.json). Vérifié à l'étape A : les images
s'affichent quand même (l'essai contrôle les images cassées des fenêtres, aucune) ; rien à corriger.

Ensuite seulement : ce qui a changé, ce qui a été testé, les photos, ce qui reste imparfait (franchement),
et comment essayer.

## 5. L'aperçu de Corentin

- Lien (toujours le même) : https://claude.ai/artifact/TFeZA9tQ2LkHK3kqMrkJQY
  (identifiant d4992964-6ff9-456e-8f20-40facf56e781).
- Mise à jour : publier `outils/apercu-jeu/dist/` sur ce même lien, en mode « patch ». Quand les images
  n'ont pas changé, `index.html` suffit ; sinon aussi `packs.json` et les `p-*.txt`. Lire d'abord la
  version en ligne pour donner la bonne version de base.
- Si la session ne peut pas publier sur ce lien : le dire à Corentin, ne pas créer une autre page sans son
  accord.

## 6. Avec Corentin

- Il n'est pas développeur : français simple, réponses courtes (il lit sur téléphone).
- Plan court d'abord, accord, puis une étape à la fois. Règle ambiguë : poser la question.
- Terminer chaque réponse par la liste « Reste à faire ».
- Dire tout de suite ses erreurs, et comment les réparer.

## Décisions du 8 décembre (détail dans decisions-suite.md)

- 3D stylisée ; règles du monde ouvert pour toute la 1.0 ; série de base en livret (non jouable dans l'équipe) ;
  la 1.0 sort quand elle est aboutie, publiée par Corentin ; tests finaux par Corentin et deux amis.
- Validés : fantômes, mode photo, stands partenaires, École des lutteurs (Île principale), mode menus intégré au
  monde, Saison sportive sur l'Île Compétition, fusion d'objets. Hautes herbes retirées (zones de fantômes à la place).
- Bêta : 10 jours de Pass gratuits pour tous les joueurs de la bêta ; profils Cocoach et Jo comme base de
  personnage pour les anciens joueurs qui ont un compte (éditeur, phase 6).
- Plan en 6 phases proposé par JARVIS (option B), en attente de validation : Île principale finie ; pilote 3D en
  parallèle ; règles du monde ; archipel ; temps réel ; habillage et finitions.
- Essais : `REPRISE=1 node outils/apercu-jeu/essai.mjs` repart du dernier point de sauvegarde validé.

## 7. En attente chez Corentin

- Rôle demandé à Claude (7 décembre) : développeur principal et responsable qualité, jeu « 10/10 sur
  téléphone » ; contredire Corentin quand une idée nuit au jeu. Appareil de référence : iPhone 12 Pro, portrait,
  Safari. À chaque fin d'étape : incohérences sous forme de questions, et 3 améliorations au plus (impact,
  effort), sans rien appliquer sans accord. Tenir `CARTE.md` à jour.

- Valider ou modifier les 7 images d'îles : https://claude.ai/artifact/4BC15hMpsbjbH97PVFbfU1 (ce sont des
  maquettes de référence, pas les décors finaux ; garder la cohérence entre maisons, îles et personnages).
- Liste d'easter eggs à lui proposer, dont la cachette du vieux sage et son objet rare.
- Répartition des 21 lutteurs Classique entre les 12 Champions ; premier booster du monde ; créateurs par île.
- Facultatif : protéger la branche dans GitHub ; effacer la fiche « Testeur » dans Firebase
  (`joueursEnLigne`), laissée par l'incident.

- Info de Corentin (7 décembre) : il a pris l'abonnement Higgsfield (compte cocoachwrestling@gmail.com),
  pour les images et vidéos à générer.

## 8. Autres liens

- Diaporama validé : https://claude.ai/artifact/33ca4d9NqFp11vsCqy5fCU
- Pièces à joindre (prompts de l'archipel) : https://claude.ai/artifact/K7bd9Sv5ESjPeJBZCTc27d
- Images générées : branche `generations-chrome`, `generations/monde-ouvert/` (voir MISSION.md là-bas).
