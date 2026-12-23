# Plan : Prime Time partout (après le menu principal)

Rédigé le 18/12/2026 par la discussion « Menu principal Prime Time », à partir des retours de Corentin sur iPhone.
À lire par la discussion qui reprend ce lot, après `CLAUDE.md` et `docs/studio/JOURNAL-DE-BORD.md`.

## La règle (Corentin, 18/12/2026)

- **Or & Émail seulement pendant qu'on joue au mode histoire** : le monde ouvert, ses dialogues, ses scènes.
- **Tout le reste en Prime Time** : menus, onglets, écrans, fenêtres, ouverture des boosters, récompenses, JARVIS.
- **Le Nexus** garde son style (Minuit Doré, guide § 9) dans son monde et sur sa petite étiquette.
- Écrans **couchés** comme le menu (`coucherEcran`, guide § 10) : un seul écran, qui ne bouge pas quand on tourne le téléphone.
- Guide de style § 10 « Répartition des styles ». Tout besoin non couvert s'ajoute d'abord au guide.

## Ce qui existe déjà en Prime Time

- Le menu principal, la Pause, les écrans Aventure, En ligne, Boutique, le premier lancement, la gélule Admin.
- Les outils : `src/page/prime-time.css` (variables `--pt-…`, marges d'encoche `--pt-sa-…` qui tournent avec l'écran),
  `coucherEcran(el)` et `revenir()` (`src/page/ecrans/menu-principal.ts`), `ouvrirPause` (`src/page/pause.ts`).
  Les rayons d'avant se repeignent sous une classe parente (exemple : `.pt-boutique .bloc …`).

## Ordre choisi par Corentin : C, puis B, puis D

### Étape C : boosters et récompenses

Constaté sur iPhone :
- l'ouverture d'un booster (`revelerPaquet`, `src/page/ecrans/fin.ts`) fonctionne à l'horizontale, mais l'interface autour
  est l'ancienne ;
- la page « Récompenses » (`#recompenses`, `ecranRecompenses`, `src/page/ecrans/progression.ts`) est dans l'ancien style
  et s'affiche debout.

Demandé :
1. **Garder l'image et l'animation du sachet**, mais l'intégrer dans la direction Prime Time : fond nuit, étiquettes,
   boutons « Passer » et consigne au style Prime Time, écran couché.
2. **Enchaîner les récompenses** : depuis le menu (« N récompenses à ouvrir »), ouvrir tous les boosters et toutes les
   récompenses à la suite, sans revenir à la page résumé entre deux.
3. **Un résumé final en Prime Time**, une fois tout ouvert : l'écran coupé en **3 colonnes : cartes / objets / pièces**.
   À demander à Corentin en QCM : où vont les médailles, les styles et les autres gains (dans « objets » ?).

**Fait le 18/12/2026** (branche `claude/prime-time-recompenses`) : guide de style § 10 « Boosters et récompenses ».
QCM de Corentin : médailles avec les pièces, tout le reste dans « objets », le même résumé après toute ouverture. Pas repris :
la bannière d'un événement cadeau en tête de la boîte (l'ancienne page la montrait) ; l'écran de fin de combat autour du
sachet fermé reste dans l'ancien style (étape D, combat de cartes).

### Étape B : fenêtres communes

- **JARVIS** (`fenetreJarvis`, `src/page/ecrans/avis.ts`) : sa fenêtre et ses sous-fenêtres (signaler, discuter, chat
  général, question, idée) en Prime Time quand on l'ouvre hors du mode histoire.
- **Nouveautés** (`fenetreNouveautes`, `src/page/ecrans/beta.ts`).
- Les autres fenêtres qui s'ouvrent depuis le menu : cadeau du jour, compte, installer le jeu, annonces d'événements.
- Fenêtre posée sur un écran couché : elle tourne déjà avec lui (`html.pt-couche body > .voile`) ; garder ce comportement.

**Fait le 18/12/2026** (branche `claude/prime-time-fenetres`) : un seul habillage dans `ouvrirFenetre` couvre JARVIS et ses
sous-fenêtres, Nouveautés, cadeau du jour, compte, installer le jeu et toutes les autres fenêtres ; les annonces d'événements
ont le cadre Prime Time. **Pas fait, à décider par Corentin** : la suppression du compte (le jeu n'en a pas aujourd'hui ; il
faut une fonction serveur, qui ne marchera qu'après la publication du soir) et les connexions liées (le jeu n'a que Google et
e-mail).
**Corrigé le 23/12/2026** : les deux sont **faits** depuis la 0.135.20 (19/12/2026, commit `b5b99275`, « Ajouts Prime Time,
paire 3 »), sans fonction serveur : la fenêtre Compte montre les « Connexions liées » (Google ou e-mail) et « Supprimer mon
compte » (ce qui sera perdu, « Plutôt me déconnecter », puis le mot SUPPRIMER ; la sauvegarde en ligne part d'abord, sinon rien
n'est supprimé ; `src/page/compte.ts`, `src/page/ecrans/compte.ts`). Essai sur iPhone : partie 7 du journal de bord.

### Étape D : tous les écrans

Adresses encore dans l'ancien style (relevé du 18/12/2026, `src/page/ecrans/navigation.ts`) :
`#collection`, `#collection-noel`, `#galerie`, `#fusion`, `#personnage`, `#quetes`, `#pass`, `#saison`, `#recompenses`,
`#club`, `#clan`, `#social`, `#amis`, `#classement`, `#tournois`, `#tournoi-noel`, `#championnat`, `#challenges`,
`#histoire` (le menu des chapitres de cartes), `#combat` et `#arene` (combat de cartes), `#profil`, `#photo`, `#regles`,
`#support`, `#legal`, `#tableau` (administrateur), `#tutoriel`, `#rapide`.

À découper en plusieurs étapes, par familles (proposition à valider par Corentin) :
1. Collection (collection, galerie, fusion, personnage) ;
2. Progression (quêtes, pass, saison, récompenses) ;
3. Ensemble (club, Pôle, social, amis) ;
4. Compétitions (classement, tournois, championnat, challenges) ;
5. Combat de cartes (histoire des cartes, combat, arène, fin de combat) ;
6. Compte et aide (profil, photo, règles, support, mentions légales), puis le tableau de bord.

Pour chaque écran : couché, en-tête Prime Time (« ‹ Retour » / titre / pièces), un écran à la fois, et la barre des
ressources d'avant retirée là où l'en-tête Prime Time la remplace.

## Points connus, pas encore traités

- Le duel contre Malik ne se fige pas pendant la Pause.
- La quête « Récompense du jour » parle encore de « l'accueil ».
- Le défilement au doigt dans un écran couché reste à vérifier sur iPhone.

## Mise à jour du 18/12/2026 : analyse d'un jeu concurrent et nouvel ordre

Corentin a fourni des captures et vidéos d'un jeu concurrent (gardées sur son Mac, hors git). La session locale en a relevé
l'organisation et les mécaniques, sans visuel, nom ni texte. Plan illustré et maquette v2 de « Mon lutteur » :
https://claude.ai/artifact/KPTUGQdeScckpfutD7pQQo

**Choix de Corentin (QCM)** :
- **Finir Prime Time d'abord** : étape B (fenêtres communes), puis D (tous les écrans), puis la suite de Mon lutteur.
- Boutique : rareté **par le temps et par la rareté** (objets « jusqu'au… » renouvelés chaque semaine, et nos raretés gardées).
- Tag de club devant le pseudo : celui de **Mon Club** (sigle de 3 à 5 lettres choisi par le joueur).
- Célébrations : après chaque victoire **et aussi pendant le combat** (bouton « Provocation »).

**Ajouts tirés de l'analyse, à glisser dans les étapes** :
- B : compte avec les connexions liées cochées et une suppression sûre (ce qui sera perdu, un mot à taper, proposer plutôt
  de se déconnecter).
- D : carte de fin de combat (type de victoire, compteur avant la prochaine récompense, Rejouer / Continuer / Menu) ; fiche
  de l'adversaire avant le match (portrait, club contre club, enjeu en une phrase) ; classements (rang, tag, pseudo,
  division, victoires-défaites, filtre Tout / Amis) ; réglages en onglets avec un glossaire des prises et « Essayer ».
- Mon lutteur, ensuite : 2 casier (Possédé / Tout, coche équipé, étoile favori, onglet vide → boutique, casier du Vestiaire) ;
  3 aperçu 3D en direct (moteur de l'hologramme du combat BD, bascules Entier / Zoom et Match / Entraînement, Aléatoire) ;
  4 teint et couleurs (singlet en deux couleurs, chaussures, palette partagée avec Mon Club) ; 5 célébrations (Essayer,
  après victoire, bouton Provocation en combat) ; 6 piste des déblocages et boutique datée, pass avec date de fin ;
  7 profil et tag de Mon Club.
- Plus tard (modèles 3D lourds) : coiffures, visage, carrure, tatouages ; effets de takedown ; mode spectateur ; coach d'analyse.

## Idée de Corentin du 18/12/2026 : la lutte olympique par défaut, puis les luttes du monde (à garder en tête)

- Le **Tapis Libre** (lutte olympique) devient **le mode par défaut** du jeu ; il reprendra le nouveau système de combat
  (`docs/monde-ouvert/prompt-tapis-libre-nouveau-combat.md`).
- Tous les autres modes à venir représentent **les luttes traditionnelles du monde**, chacune avec son gameplay sur ce même
  moteur. C'est le petit plus de WBC. On les retrouve dans l'aventure (défis) et dans le menu Prime Time.
- Chaque lutte a **une fiche** (histoire, comment on gagne, ce qui change dans le jeu) et des **liens vers les épisodes du
  studio WATW** : épisode long YouTube, formats courts (Reels, TikTok, Shorts), carrousel Instagram.
- Maquette (proposition, en attente de validation) : https://claude.ai/artifact/KRcHueoMzuw6zfHZJx9EUc (menu avec la grande
  tuile Tapis Libre et la tuile « Luttes du monde », écran Luttes du monde, fiche d'une lutte). Liste de départ : lutte
  olympique, universitaire, sumo, laamb, lutte à la culotte, gouren, lutte à l'huile, bökh, kurash, chidaoba, sambo, lutte
  de plage (d'après le carnet WATW du jeu et `docs/monde-ouvert/vision-grande-aventure.md`).

**Validé par Corentin le 18/12/2026** (maquette complète v2, même lien : https://claude.ai/artifact/KRcHueoMzuw6zfHZJx9EUc) :
- Menu principal : **le Tapis Libre en grande tuile à gauche** (« Lutter ▸ », le seul bouton orange, lien « Entraînement ▸ ») ;
  au milieu, l'Aventure (« Reprendre ▸ » en contour, « Tous les modes ▸ ») au-dessus d'En ligne ; à droite, **01 Luttes du
  monde** (nouvelle), 02 Ma collection, 03 Boutique, 04 Événements. En-tête et bandeau « En direct » inchangés. L'Entraînement
  (les prises avec Cocoach) passe dans l'écran Tapis Libre (Contre l'ordinateur, Entre amis, Entraînement, Défi du jour).
- Luttes du monde : **toutes les luttes proposées sont gardées** : lutte olympique et lutte de plage (déjà dans le jeu),
  lutte universitaire, sumo, sambo, laamb, lutte à l'huile, bökh, lutte à la culotte, gouren, kurash, chidaoba.
- Déblocage : **le laamb et le sambo sont jouables dès le début, gratuitement et sans condition** (les deux premiers modes
  traditionnels) ; les autres se débloquent en réussissant **leur premier défi dans l'aventure**.
- Chaque lutte : une fiche (comment on gagne, ce qui change dans le jeu, comment la débloquer, Jouer, Défis dans l'aventure)
  et les épisodes WATW (épisode long YouTube, format court, carrousel), liens rangés dans `config.ts`.
- À faire passer à la discussion du Tapis Libre : le moteur commun doit porter ces luttes ; le laamb et le sambo d'abord.

**Étape D, premier lot fait le 18/12/2026** (branche `claude/prime-time-fenetres`) : le nouveau menu (Tapis Libre en grande
tuile, Aventure et En ligne au milieu, 01 Luttes du monde), l'écran `#luttes` et la fiche d'une lutte. Jouables aujourd'hui :
la lutte olympique (Tapis Libre) et la lutte de plage. Le laamb et le sambo sont ouverts mais leur combat n'existe pas encore
(« Bientôt jouable », discussion du Tapis Libre). Illustrations des 10 luttes et de la tuile demandées à la session du Mac
(lot `luttes-du-monde`). **Reste** : l'écran Tapis Libre à 4 cartes (Contre l'ordinateur, Entre amis, Entraînement, Défi du
jour), le suivi des premiers défis réussis dans l'aventure, les liens des épisodes WATW, puis les écrans par familles.

**Étape D, 2e lot (18/12/2026)** : l'écran Tapis Libre à 4 cartes (`#tapis`, `src/page/ecrans/tapis-accueil.ts`,
`REGLES.primeTime.tapis`) ; « Entre amis » reste « Bientôt » tant que le Tapis Libre à deux n'existe pas. Illustrations des
luttes placées au fur et à mesure de leur arrivée (`public/ui/luttes/`, md5 vérifiés).

**Étape D, 3e lot (18/12/2026, QCM de Corentin : « habillage commun d'abord », listes couchées, Collection sur deux lignes)** :
tous les anciens écrans habillés en Prime Time d'un coup (onglets.ts, `.pt-ancien`), couchés ; la Collection en pages de
2 × 6 cartes ; Mon équipe compacte. **Reste**, famille par famille : refaire la mise en page (Collection et fiche d'une carte,
puis Progression, Ensemble, Compétitions, Combat de cartes, Compte et aide) ; vérifier sur iPhone le défilement au doigt dans
un écran couché ; les éléments encore dorés (rubans, onglets de séries) à repeindre au fil des familles.

**Famille Collection (18/12/2026, branche `claude/prime-time-collection`)** : Mon équipe compacte, collection ouverte d'emblée,
Fusion sur 6 colonnes, carte Personnage en deux colonnes, onglets des séries repeints. À noter : deux écrans s'appellent
« Mon lutteur » (`#lutteur`, l'avatar ; `#personnage`, la carte Personnage) : à réunir à l'étape 7 de Mon lutteur (profil).

**Famille Progression (18/12/2026, branche `claude/prime-time-progression`)** : quêtes du jour côte à côte (3 colonnes), cartes
de quête en panneaux sobres (bord orange pour celle en cours, boutons « Aller » en contour), calendrier et lien des récompenses
repeints ; Pass : bannière à hauteur fixe (elle passait sous les récompenses), diamants et rangée du pass en orange, onglets
repeints ; saison verrouillée centrée. Correction commune : les rangées d'un ancien écran gardent la hauteur de leur contenu
(`grid-auto-rows: max-content`), sinon les blocs qui défilent ou rognent s'écrasaient.

**Famille Ensemble (18/12/2026, branche `claude/prime-time-ensemble`)** : « Combat entre amis » (`#amis`) habillé : il affichait
« Remets ton téléphone droit » à l'horizontale (onglets.ts, `PT_SANS_BARRE`) ; son en-tête rangé comme les autres ; club, pôle,
social repeints (rubans et jauges dorés devenus titres et jauges orange, pour tous les anciens écrans). Contrôle au robot : 16
écrans descendus tout en bas, à l'horizontale et couchés, rien de coupé. **Restent bloqués à l'horizontale**, pour la famille
Combat de cartes : les écrans de choix avant combat (`#rapide`, `#arene`, `main.choix`) et la salle d'attente entre amis
(`S.mode === 'ligne'`). Le pôle ouvert n'a pas pu être photographié (il faut un compte connecté) : à voir sur iPhone.

**Famille Compétitions (18/12/2026, branche `claude/prime-time-competitions`)** : bulle « ? » en rond à contour, pastilles
d'information en plaques à liseré de couleur, podium des tournois en panneaux à liseré (or, argent, bronze), double tableau en
barres plates (le joueur en orange, la finale en blanc). Robot : 20 écrans × 2 sens, rien de coupé. Tournoi de Noël et D1 par
équipe demandent le serveur : non photographiés ouverts (à voir sur iPhone).

**Décision du 18/12/2026 (Corentin, maquette https://claude.ai/artifact/7eXcS4VoinzjqTnmCBZr88) : combat en ligne, plan B
« garder et mettre à jour ».** Le combat de cartes en ligne (classé, salles entre amis, invitations, bouton ⚔️ Défier, classement
« En ligne », quêtes en ligne) **reste en place** tant que son remplaçant n'existe pas. Le jour où le Tapis Libre à deux est prêt
(codé par cette discussion, après Prime Time), chaque porte bascule dessus : « Entre amis » avec son personnage, le style choisi
parmi ceux **débloqués par le créateur de la salle** ; le classé avec son personnage **en lutte olympique** ; classement, quêtes
(histoire Argent, Or, Entre amis ; quête du jour ; événements Noël, Néméa, Beach, pôle) et invitations comptent alors le nouveau
combat ; les choix de cartes (« Avec nos collections », « Cartes de base ») disparaissent ce jour-là, en une fois.

**Famille Combat de cartes (18/12/2026, branche `claude/prime-time-combat-cartes`)** : Corentin a d'abord choisi « ne pas y
toucher », puis s'est ravisé : **le combat de cartes se couche, au style Prime Time** (maquette validée :
https://claude.ai/artifact/SGXNh3TA6ZMweLjyEZeBU4). En haut les coins (coach, score) et le tour, les jauges dessous ; à gauche
les cartes (puis le résultat du tour) et « Choisis ton action » ; à droite les actions. Partout couché ; repeint seulement hors
du monde du mode histoire (là, Or & Émail). Écrans de choix (Entraînement, Carrière) et fin de combat couchés aussi.
Contrôlé au robot sur 390×844 (debout, couché par le jeu), 667×375, 844×390 et 932×430, plus un combat rapide joué jusqu'au
bout. Corrigés au passage (retours iPhone) : la tuile Aventure du menu (titre sous les étiquettes) et la carte de Mon lutteur
(rognée en bas). Reste : la salle d'attente entre amis (`S.mode === 'ligne'`) et le combat dans le monde, à voir sur iPhone.

**Famille Compte et aide (18/12/2026, branche `claude/prime-time-compte-aide`)** : profil (statistiques, badges, bouton du
compte), Règles (bandeaux droits au liseré rouge, bleu, orange), bulle de Darius (tutoriel, histoire), support, mentions
légales et tableau de bord repeints. Robot : 29 écrans × 2 sens, rien de coupé. **Toutes les familles de l'étape D sont
faites.** Restent hors robot, à voir sur iPhone : salle d'attente entre amis, combat dans le monde, Tournoi de Noël, D1,
pôle ouvert, tableau de bord avec ses données.

**Mon lutteur, étape 2 : le casier (18/12/2026, branche `claude/mon-lutteur-etape-2`)**. QCM de Corentin : le casier
« Mes tenues » du Vestiaire du monde **ouvre Mon lutteur** sur l'onglet Tenues (« ‹ Retour au Vestiaire » y ramène) ; les
**favoris sont rangés en premier**, avec leur filtre « ★ Favoris ». Fait : filtres Tout / Tenues / Personnes réelles /
Favoris, bascule « Possédé / Tout », coche « ✓ Porté », étoile sur chaque objet gagné, onglet vide qui dit pourquoi et
propose la Boutique (les skins se gagnent avec des cartes). Règles : `src/moteur/casier.ts` ; sauvegarde : `casierFavoris`.
Prochaine : étape 3, l'aperçu 3D en direct.

**Mon lutteur, étape 3 : l'aperçu 3D en direct (18/12/2026, branche `claude/mon-lutteur-etape-3`)**. Le lutteur en 3D
dans la scène de gauche (moteur de l'hologramme du combat BD : `src/monde/apercu-lutteur.ts`, publié dans monde.js) : il
tourne doucement, le doigt le fait tourner ; bascules Entier / Zoom (caméra) et Match / Entraînement (en garde, ou détendu) ;
« Aléatoire » met une tenue ou un skin gagné au hasard (parmi les favoris s'il y en a deux ou plus). La 3D reste vivante
d'un affichage à l'autre et ne se relance que si le modèle change ; elle s'arrête en quittant l'écran ; sans 3D, l'image
reste. Chiffres : `REGLES.primeTime.lutteur.apercu`. Prochaine : étape 4, teint et couleurs.

**Mon lutteur, étape 4 (teint et couleurs) : mise de côté (Corentin, 18/12/2026, QCM après la maquette
https://claude.ai/artifact/9iZTBUMud6kDHJyNDth2Yy).** Essai fait : repeindre la texture 3D par zones reconnues à leur
couleur (singlet, bandes, chaussures, peau) ; net sur la tenue de sport du lutteur, moins sur la lutteuse, teint discret,
images 2D inchangées. Décision : **attendre de meilleurs modèles 3D** (pièces séparées : singlet, bandes, chaussures,
peau), **pas de teint pour l'instant**, couleurs de Mon Club à l'**étape 7** (avec le tag). L'essai est gardé, non fusionné,
sur la branche `claude/mon-lutteur-etape-4` (règles `src/moteur/couleurs-lutteur.ts`, repeint dans `apercu-lutteur.ts`).

**Refonte « une page » (Corentin, 19/12/2026, règles et maquette validées : https://claude.ai/artifact/Q2zjCWbR7XbPcrYyG4AGz9).**
Faits : combat de cartes, mode histoire en chemin, Carrière (trois colonnes), Classement (onglets à gauche, division et liste
au centre, semaine à droite), Entraînement (réglages sur l'illustration à gauche, tutoriels, coach et « Combattre » à
droite ; puis, le 19/12, les 5 styles de combat à gauche, réglages au centre, règles à droite), Quêtes du jour (3 quêtes côte à côte + bandeau des boosters du jour ; récompense du jour, boîtes et règles à
droite), Pass (bannière, palier et onglets à gauche ; échelle couchée de 6 paliers à droite). Tournois (les deux tournois côte à côte, podium à plat, schéma du double tableau dans l'aide « ? »). Collection (séries à gauche, cartes à droite, seule zone qui défile). Fusion (filtres à gauche, cartes à droite),
Club (niveau et paliers à gauche, lutteurs à droite), Saison (route des paliers en deux rangées, du palier 1 en haut à
gauche aux Jeux), Social (onglets à gauche, blocs en deux colonnes), Challenges (tenait déjà), Profil (rubriques : Mes
chiffres, Mes réactions, Compte, Réglages, Plus), Règles (détail dans une fenêtre). **Refonte « une page » terminée le
19/12/2026.** Mon lutteur : étape 5 (célébrations, #302) et étape 6 (piste, boutique de la semaine, fin du pass) faites le 19/12 ; étape 7 (profil, tag et couleurs de Mon Club ; la carte Personnage dans l'onglet Profil) faite le 19/12. Reste l'étape 4 (teint et couleurs du lutteur 3D), en attente de meilleurs modèles.



**Tapis Libre à deux (Corentin, 19/12/2026, QCM)** : ouvert à tous dès la fusion, rien de compté pendant l'essai, chacun avec son
lutteur de Mon lutteur (tenue ou skin, tag de Mon Club, célébration). **Codé par la discussion Tapis Libre** (plan transmis :
moteur à deux sur le modèle de tapis-ligne.ts et duel-ligne.ts, puis la salle à 5 lettres). Cette discussion fera ensuite le
branchement des entrées en ligne (plan B) et des quêtes liées.

**Tapis Libre à deux, étape 3 (19/12/2026, QCM de Corentin)** : 3a (PR #310) : quêtes + récompenses, tapis et cartes côte à côte
entre amis, « Défier » sur le tapis ; 3b : le classé sur le tapis à côté du classé aux cartes (+30), l'ordinateur selon la division.
Les cartes restent partout (choix « côte à côte ») : leur retrait éventuel sera une décision à part.

**Luttes du monde, déblocage (19/12/2026, 0.137.0)** : le premier des deux chemins (division au classé sur le tapis, ou quête du
mode histoire) ouvre la lutte pour toujours ; remplace « le premier défi dans l'aventure ». **Reste** : le combat de chaque lutte (laamb et sambo d'abord, discussion du Tapis Libre).

**Épisodes WATW (19/12/2026, 0.137.1)** : documentaire sur toutes les fiches, liens par lutte (`episodes`, `watw`), « Nouvel épisode »,
alerte du soir si un épisode publié manque.
