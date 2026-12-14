# Les 5 idées notées sur iPhone (Corentin, 14/12/2026) : plan décidé

Source : `IDEES.md` (branche `monde-ouvert`), partie « Monde ouvert : corrections et améliorations notées sur iPhone ».
Branche de travail : `claude/beautiful-cori-vkhp6x`. Réponses de Corentin aux QCM du 14/12/2026 (soir).
Règles communes : chiffres dans `src/moteur/config.ts`, logique dans `src/moteur` (sans affichage), un test par règle,
style « Or & Émail » (`docs/studio/GUIDE-DE-STYLE.md`), boutons du monde sur `pointerdown` (leçon de l'étape 1).

## 1. Courir — FAIT (commit du 14/12)
Interrupteur au toucher ; pleine course dès le petit glissement ; éteint à chaque ouverture du jeu ; turbo sur la
trottinette (pleine vitesse et × 1,3).

## 2. Sauter et grimper
- **Bouton** : le gros bouton orange devient « Sauter » quand rien n'est devant le joueur (pas de 4e bouton).
- **Saut** : 1 m de haut ; on franchit buissons, petits rochers, barrières.
- **Grimper** : un second appui en l'air ; jusqu'à 3 m : rochers, toits bas des maisons et stands, murets et
  barrières, arbres.
- **Mouvement** : saut simple d'abord (arc du corps avec la pose de course ; montée rapide pour grimper). Une vraie
  animation viendra plus tard.

## 3. Le parachute — FAIT (14/12, branche claude/beautiful-cori-vkhp6x)
- Choix tranchés la nuit : toit = One World Trade Center (48 m), porte « Ascenseur du toit » au pied, Darius à côté
  (au sol, pas sur le toit) ; quête Yalouz = toile Cocoach (rouge et or, exclusive), quête Darius = toile WBC (or et bleu) ;
  changer de toile = reparler à celui qui l'a donnée (pas encore d'écran dans le Sac) ; pas de véhicule en l'air ;
  « Redescendre » = descente rapide 9 m/s ; trottinette et quad déjà inscrits au catalogue pour l'étape 4.
- **Décollage** : depuis le haut des sommets à sentier, et depuis le toit d'un gratte-ciel de New York (porte
  « Toit »). Sauter dans le vide depuis là fait apparaître le bouton Parachute.
- **Obtention** : par une quête, à deux endroits (le premier fait le donne ; l'autre donne un skin exclusif) :
  Yalouz et Yanis au sommet de l'Île Montagne (le parachute de Cocoach), Darius sur le toit de New York.
- **Vol long** : descente lente (environ 1 m/s), le doigt dirige ; pendant le vol, Sauter devient « Redescendre » :
  il atterrit, le parachute se range, il remarche, court et saute normalement.
- **Ouvert aux skins et améliorations** : Corentin veut que le joueur cherche les quêtes annexes qui donnent des
  véhicules, des améliorations et des skins exclusifs, drôles et sympas. Le catalogue est pensé pour en ajouter.
- **Images** : générées avec Higgsfield (style Or & Émail), sur le compte de Corentin.

## 4. Le stand de véhicules — FAIT (14/12, branche claude/beautiful-cori-vkhp6x)
- Deux stands : au **Port de l'Île principale** et à **New York** ; 500 pièces le véhicule.
- Il vend seulement les véhicules **déjà débloqués par les quêtes** (décision du 14/12). Un véhicule gagné par sa
  quête est **gratuit dans sa destination** ; l'acheter au stand permet de l'utiliser **sur toutes les cartes** (là
  où l'on peut rouler : dehors, jamais dans une salle ni sur un pont).
- Plusieurs véhicules : on change en **restant appuyé** sur le bouton Véhicule, ou dans les menus et réglages.
- Existant : trottinette (USA, offerte), quad (mission 15 de SBH). Les autres (skate, vélo, buggy, 4×4, pirogue)
  viendront avec leurs destinations ; le catalogue est prêt pour eux et pour leurs skins.
- **Choix tranchés pendant la nuit** (Corentin dormait) :
  - Stands : une échoppe de foire à auvent bleu, au Port (à côté de la navette) et sur le toit-terrasse de New York,
    à côté de l'ascenseur. Fenêtre = présentoir comme la Boutique (on glisse d'un véhicule à l'autre, prix 500).
  - Débloqués : la trottinette dès que New York est ouvert ; le quad après la mission 15. Les véhicules « à venir »
    (skate, vélo, buggy, 4×4, pirogue) sont dans le catalogue mais jamais montrés.
  - Appui long = **500 ms** (`REGLES.monde.vehicules.appuiLongMs`) : une petite fenêtre « Choisir mon véhicule »
    s'ouvre au-dessus du bouton. Appui court = monter / descendre. L'image du bouton suit le véhicule choisi.
  - Quad en 3D : une forme simple (caisse rouge et or, 4 roues, guidon), en attendant un vrai modèle.
  - Skin drôle : la **trottinette dorée de champion**, quête annexe du courtier de New York (« ny-courtier »).
  - Sauvegarde : `equipements.partout` (véhicules achetés) et `equipements.vehicule` (le choisi).
- **Parachute réparé** : au sommet, le dessus est presque plat ; un saut d'un mètre retombait avant d'être à 6 m du
  sol. Le jeu mesure maintenant le vide **devant** le joueur (à 3, 6 et 9 m) : le bouton vient à chaque saut vers la
  pente (4 sur 4 dans l'aperçu).
- **Tous les véhicules dans l'aperçu** (Corentin, 15/12 : QCM « Aperçu seulement », « Les ajouter quand même »,
  « Déjà tous achetés ») : dans l'aperçu d'essai seulement, les 7 véhicules sont achetés et roulent partout ; le
  choix (appui long) les montre en grille de 4 ; chacun a sa vitesse, sa forme 3D simple et son icône. La pirogue
  roule sur terre pour l'instant. Hors aperçu, rien ne change (les « à venir » restent cachés).

## 5. La zone « Online » au Hall — FAIT (14/12, branche claude/beautiful-cori-vkhp6x)
- Choix tranchés la nuit : porte centrée devant la baie vitrée, au bout de l'allée dorée ; combat classé = recherche
  lancée tout de suite ; D1 grisée sans championnat (date du prochain si connue) ; sortir d'un mode ramène au Hall
  (mémoire de la page seulement : un rechargement reprend le cours normal) ; un joueur pas encore parti sur l'île voit
  le mode en page seule, un joueur déjà parti le voit en fenêtre par-dessus le monde (comme les annonces) ; pas de
  pastille sur la porte pour l'instant.
- Une **porte « Online »** au fond du Hall ; elle ouvre une fenêtre Or & Émail avec les modes en ligne :
  **combat classé, combat entre amis, D1 par équipe, classement**.
- **Ouverte tout de suite**, sans passer par l'histoire. Dans l'histoire, les quêtes en ligne restent secondaires.
- Rappel : le serveur suit la version des joueurs ; ce qui a besoin du serveur ne marche en test qu'après la
  publication du soir.

## Fin du lot
Tests, robot, aperçu iPhone, envoi sur la branche ; rapport en diaporama claude.ai pour Corentin (nouveautés,
fonctionnement, intégration, comment tester, ce qui reste à décider) ; séance iPhone de 10 minutes.
