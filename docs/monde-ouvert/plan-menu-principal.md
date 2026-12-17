# Plan : menu principal, modes rangés et premier match (d'après l'analyse de SKRAP)

Écrit le 17/12/2026 par la discussion de pilotage, à la demande de Corentin, à partir de 6 captures et 2 vidéos d'écran
de **SKRAP – Lutte Arcade** (jeu mobile concurrent, App Store). But : reprendre ce qui marche dans son **organisation**
(menu, rangement des modes, premier match) et **faire mieux**, en restant WBC.

**Règle du studio** : on s'inspire de la structure et des mécaniques, on ne copie pas le jeu. Ni son nom, ni ses
images, ni ses textes, ni ses noms de modes. Tout reste en « Or & Émail » (`docs/studio/GUIDE-DE-STYLE.md`), avec nos
personnages, nos cartes et nos mots, en français.

## 1. Ce que fait SKRAP (relevé des captures et des vidéos)

### Menu principal (téléphone à l'horizontale)
- En haut : le logo, puis « Connecte-toi pour jouer » avec 5 boutons de connexion rapide (Game Center, Apple, Google,
  Discord, téléphone ou e-mail).
- **Deux grandes tuiles** avec une image 3D du jeu : **Solo** (« Carrière · Sans fin · Match libre ») et
  **Multijoueur** (« Classé ouvert maintenant · 3 en recherche » : le sous-titre est **vivant**).
- **Quatre tuiles moyennes** : Casier (ton look), Boutique (skins, pièces), Esports (finales à regarder),
  Tutoriel (les coups).
- **Barre du bas** : Coach, Classements, Replays, Quoi de neuf (point rouge), Paramètres (étiquette « Nouveau »), Plus.
- Décor de fond animé (la salle, la foule, de la neige pour Noël).

### Écran Solo
- **4 cartes verticales côte à côte**, chacune avec une **étiquette** en haut (Histoire, Nouveau, Survie,
  Entraînement), une image, un titre, un sous-titre, et un bouton **Jouer** sur la carte choisie (cadre doré).
- **Carrière** (« Crée ton lutteur · du club des enfants jusqu'aux Jeux d'été ») ; **l'histoire d'un lutteur réel**,
  verrouillée et **payante (24,99 €)** ; **Sans fin**, verrouillé (« termine le collège en Carrière ») ; **Match libre**
  (niveau de l'ordinateur et salle choisis).
- Une **bande en bas** : « Mouvements : comment marche chaque mouvement · essaie-le à l'entraînement ».

### Écran Multijoueur
- 4 cartes : **Classé** (1 contre 1 en ligne, « 1 en recherche », « Grimper le classement »), un **mode Nouveau**
  (jusqu'à 8 contre 8), un mode **En direct** (« Regarder en direct » quand on ne peut pas jouer), **Amis** (1 contre
  1 avec un ami, ou héberger un tapis privé).
- Une bande en bas : **Classements** (Classé, Carrière, Sans fin et plus).

### Boutique
- Onglets en haut (Moments forts, Pass, …), et « Connecte-toi pour acheter ».
- Une **bannière** pour l'histoire payante, avec une bande-annonce et les objets « à gagner dans l'histoire ».
- **Top skins** et **Top célébrations** en grandes cartes illustrées, avec leur prix en pièces.

### Premier lancement et premier match
- **Une question d'abord** (« 1 sur 2 ») : « As-tu déjà fait de la lutte ? », avec 6 réponses (jamais, famille ou
  amis, je lutte, j'ai lutté, BJJ ou MMA, fan). Le jeu adapte **le nom des mouvements et la façon de les enseigner**.
- Puis **« Ton premier match »** : un vrai match contre un partenaire d'entraînement, guidé en **5 étapes**
  (Bouger, Tir, Sprawl, Snap, Gagne-le). Un panneau à gauche montre « Étape x sur 5 », la consigne et le bouton
  concerné, avec « Passer l'étape » et « Passer le tuto ». Un conseil en orange s'ajoute quand le joueur bloque.
- Fin : « Tu as gagné ton premier match » (durée 1:39), le **rappel des commandes**, et un bouton « On lutte ! ».

### Le match
- Score en haut (« Toi » contre l'adversaire), Pause, bouton **Provocation**, joystick à gauche, **8 boutons** à
  droite (un gros bouton Tir, Sprawl, Single, Lancer, Fake, Snap, Post, Ankle), une barre d'équilibre au-dessus des
  lutteurs, et de grands mots à l'écran (« Lutter », « Takedown », « Double leg »).

### Ses points faibles (là où on fait mieux)
- Rien à collectionner : pas de cartes ni de progression de collection.
- Pas de monde à explorer : tout passe par des menus.
- **L'histoire est payante** ; chez nous, l'aventure est gratuite.
- Textes à moitié en anglais (« Skip step », « then », « or ») ; chez nous, tout est en français.
- 8 boutons en même temps : chargé pour un débutant. Notre Tapis Libre en a 3 gros, avec une défense automatique.

## 2. Ce que nous avons déjà (17/12/2026)
- **Monde ouvert** (Saint-Barth, histoire guidée, New York) ouvert par défaut depuis la bêta 2.0.
- **Nexus WBC** (monde Online en 3D) : duel éclair entre amis, Dojo de Malik, lutte de plage, Tapis Libre, coachs en
  ligne, visite de Darius.
- **Tapis Libre** : lutte libre en 3D, Folkstyle, et un **premier combat guidé en 10 étapes avec Cocoach**.
- **Le jeu de cartes** : collection, fusion, Carrière, tournois, classé, pôles, événements, boutique, pass.
- Le jeu se tient **debout** (portrait), sauf le Tapis Libre qui se joue à l'horizontale.

## 3. Plan d'ajustement (une étape à la fois, avec l'accord de Corentin)

### Étape 1 : le menu principal
À l'ouverture du jeu, un **menu principal** au lieu d'arriver directement dans le monde.
- Deux grandes tuiles : **Aventure** (le monde ouvert et l'histoire : « Chapitre 1 · Saint-Barth », la mission en
  cours) et **En ligne** (le Nexus et les combats en ligne, avec un sous-titre vivant : « 3 amis en ligne », « 12
  joueurs dans le Nexus », l'événement du jour).
- Quatre tuiles moyennes (proposition) : **Ma collection** (cartes et lutteur), **Boutique**, **Événements**
  (tournois, Défi du jour, marché de Noël), **Entraînement** (les prises).
- La barre du bas : Classements, Quoi de neuf (point rouge), Réglages, Plus. Elle reprend nos menus existants.
- La connexion au compte reste là où elle est ; un rappel discret « Connecte-toi pour sauvegarder » si besoin.
- Le fond : une scène 3D vivante du monde (Saint-Barth, ou le Nexus le soir), décorée selon la saison.
- Un joueur qui revient dans une partie en cours peut garder un bouton « Reprendre l'aventure » bien visible.

### Étape 2 : l'écran Aventure (le mode histoire rangé en cartes)
Des **cartes verticales**, avec une étiquette, une image, un titre, un sous-titre et un bouton Jouer, comme
l'organisation montrée, mais à nous :
- **Histoire** : l'aventure de Saint-Barth puis le tour du monde WATW (chapitre et mission en cours).
- **Tapis Libre** : le combat libre, le Folkstyle.
- **Duel éclair** : contre Malik au dojo ou sur la plage.
- **Défis** ou un mode « Survie » à inventer : **verrouillé** avec sa condition (« Termine l'acte 2 de Saint-Barth »).
- Une ligne « **Modes de cartes** » : Carrière, tournois, entraînement de cartes. Nos modes historiques ne disparaissent
  pas.
- Une bande en bas : **Les prises** (chaque prise expliquée avec son animation 3D et un bouton « Essayer »).

### Étape 3 : l'écran En ligne
- Cartes : **Classé** (avec le nombre de joueurs en recherche), **Duel éclair à deux**, **Nexus** (le monde en
  ligne), **Entre amis** (salle privée à code).
- Une carte « **À regarder** » pour les combats de nos pôles ou des tournois, quand ce sera possible.
- Une bande en bas : **Classements**.
- Cette étape remplace la fenêtre de la porte Online (4 tuiles) par un écran plus clair, ou la complète.

### Étape 4 : le premier lancement
- **Une question** : « As-tu déjà fait de la lutte ? » (jamais, je lutte, j'ai lutté, j'ai de la famille ou des amis
  qui luttent, je fais un autre sport de combat, je suis fan). Elle règle le vocabulaire (noms français ou anglais des
  prises, explications plus ou moins détaillées) et le niveau de départ de l'ordinateur. Chiffres et textes dans
  `config.ts`, la règle testée.
- Puis **le premier match** : le combat guidé de Tapis Libre avec Cocoach, branché ici, avec « Passer l'étape »,
  « Passer le tuto », le rappel des commandes à la fin, et une récompense (une carte, des pièces).

### Étape 5 : la boutique
- Des onglets clairs, une grande bannière pour l'événement du moment (Noël), et des rangées « Les plus populaires » en
  grandes cartes illustrées (skins, célébrations, objets, boosters).
- Les achats en euros restent comme aujourd'hui.

### Pour faire mieux que l'original
- Les sous-titres vivants partout : les amis en ligne, la mission en cours, l'événement du jour, le temps restant.
- Les cartes WBC sont présentes partout : la carte du lutteur sur le menu, les boosters gagnés dans l'aventure.
- L'aventure reste gratuite ; la boutique vend du style, pas l'histoire.
- Tout en français, avec la voix de JARVIS et de Darius pour guider.
- Le menu se joue à l'horizontale (choix de Corentin), comme Tapis Libre.

## 4. Décisions de Corentin (17/12/2026)
- **À l'horizontale** : le menu principal (et les écrans Aventure et En ligne) se jouent téléphone couché, comme
  Tapis Libre : si le téléphone est tenu debout, la page se couche d'un quart de tour. Les tuiles sont côte à côte.
- **À chaque ouverture** : le menu d'abord, avec un gros bouton « Reprendre l'aventure » (la mission en cours).
- **Les 4 tuiles moyennes** : Ma collection, Boutique, Événements, Entraînement.
- **Direction visuelle « Prime Time »** (choisie le 17/12/2026 parmi 3 maquettes : Or & Émail, Minuit Doré, Prime Time ;
  page https://claude.ai/artifact/BQZD1VP4g1eJbZ6tVXqr6H) : l'allure d'une retransmission sportive télévisée. Fond encre
  `#0A0E17`, panneaux `#151B28`, texte blanc et gris `#9AA3B5`, **une seule couleur vive : l'orange du tapis `#FF6A1A`**
  (texte encre dessus), point « en direct » rouge `#FF3B47`, vert `#4BD37B` pour « en ligne ». Titres en **Barlow
  Condensed** italique 800-900 en majuscules, texte en **Inter** ; chiffres tabulaires. Grande tuile Aventure à gauche
  (titre de la mission, barre d'avancement, « Reprendre ▸ » orange), tuile En ligne avec chiffres vivants, 4 tuiles
  numérotées 01 à 04, et un **bandeau « En direct »** en bas (scores des pôles, Défi du jour) avec Classements, Nouveautés,
  Réglages. Avant de coder : l'ajouter à `docs/studio/GUIDE-DE-STYLE.md` (nouvelle section), et décider avec Corentin si
  Prime Time s'étend ensuite au reste du jeu.
- **Illustrations** : 21 à générer (lot `outils/pieces-a-joindre/lots/menu-prime-time.json`, page
  https://claude.ai/artifact/FZZzbWTSvfStXGF7Jwo2aq), sorties dans `generations/menu-prime-time/`. On réutilise l'illustration
  du marché de Noël (`public/ui/fonds/evenement-noel.webp`) pour la tuile Événements en décembre, et celle de l'entraînement
  (`public/ui/fonds/entrainement.webp`) pour la tuile Entraînement.
- **Lancement plus tard**, quand les autres chantiers sont fusionnés. Reste à décider à ce moment-là : l'ordre des
  étapes 2 à 5.

## 5. Publier sur l'App Store (question de Corentin)
Oui, c'est possible quand le jeu sera abouti. Aujourd'hui, WBC est une application web (on l'ouvre dans le navigateur
et on l'ajoute à l'écran d'accueil). Pour l'App Store et Google Play :
- **L'emballer** dans une vraie application (outil Capacitor : le même code, rien à réécrire).
- **Un compte développeur Apple** (99 $ par an, au nom de Corentin ou de sa société) ; Google Play : 25 $ une fois.
- **Les achats** de biens numériques (pièces, pass, boosters) doivent passer par les achats Apple (commission de 15 %
  pour une petite entreprise) ; Google pareil sur Android.
- **Les règles d'Apple** à respecter :
  - « Se connecter avec Apple » obligatoire si on propose déjà Google ;
  - supprimer son compte depuis le jeu ;
  - fiche de confidentialité ;
  - classement par âge. Attention aux joueurs de moins de 15 ans et aux photos.
- **Une relecture d'Apple** de quelques jours à chaque nouvelle version. Notre publication du soir resterait possible
  pour le contenu, mais les grosses mises à jour de l'application passeraient par Apple.
- Conseil : en faire un lot à part quand la bêta est stable, en commençant par Google Play (plus simple), puis l'App
  Store.
