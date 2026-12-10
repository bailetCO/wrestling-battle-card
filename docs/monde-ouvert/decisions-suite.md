# WBC Monde ouvert : décisions de Corentin, suite (7 décembre 2026, après-midi)

Complète decisions.md et plan-technique.md.

## État
- Étapes 1 (socle), 2 (Île principale) et 3 (vrais écrans derrière les portes) faites sur la branche monde-ouvert et validées par Corentin sur l'aperçu d'essai.
- Aperçu d'essai (même lien) : https://claude.ai/artifact/TFeZA9tQ2LkHK3kqMrkJQY. Depuis l'étape 3, il contient le vrai jeu avec une partie fictive (coach « Testeur », tout débloqué, 5 000 pièces), coupé du serveur : garde réseau dans la page (outils/apercu-jeu/garde-reseau.ts) et images rangées en paquets (outils/apercu-jeu/images.py, paquets.ts). Construction : node outils/apercu-jeu/construire.mjs, puis publication de dist/ (index.html, packs.json, p-*.txt).
- Incident du 7 décembre (16 h 10) : un essai automatique de JARVIS, lancé avant la garde réseau, a pu joindre le vrai serveur une fois (session anonyme, une fiche de visite du jour, une fiche « en ligne » au pseudo « Testeur », visible 5 minutes au plus). Corrigé : la garde bloque tout autre site, et les essais bloquent aussi le réseau de leur côté.

## Images : ce ne sont que des maquettes, cohérence obligatoire
- Les images ChatGPT de l'archipel et des îles sont des maquettes de référence, pas les décors finaux.
- Garder la cohérence de génération de chaque maison, de chaque île et de chaque personnage, pour éviter les incohérences entre les scènes : une « bible visuelle » (fiche par maison et par personnage : forme, couleurs, matières, vues de face et de profil), l'image de l'archipel jointe à chaque génération, et les mêmes fiches réutilisées pour les modèles 3D.

## Nouvelles interactions demandées
- S'asseoir sur les bancs ou les chaises, à côté de personnages avec qui on peut interagir.
- Pêcher pour le plaisir ; une prise réussie donne des objets du jeu.
- Un bouton sprint pour se déplacer plus vite sur les îles.
- Une mini-carte ; un appui l'ouvre en grand : carte du jeu, position du joueur, objectifs en cours et objectifs à venir.

## Distinguer les actions (demande de Corentin)
- Entrer dans un bâtiment = nouvelle scène à l'intérieur, avec des éléments en lien avec lesquels interagir.
- Parler = boîte de dialogue.
- Toujours un moyen visible de revenir au monde.

## Rappels de règles déjà prises
- Équipe du monde : 5 lutteurs + coach, toute carte possédée sauf la série de base, une seule version par personne ; sac et équipe accessibles partout ; dojo de l'équipe dans la Maison du club.
- Actions : une par famille + la spéciale en 5e ; à la montée de rareté, la nouvelle action remplace celle de sa famille ou est refusée ; vieux sage caché (easter egg) pour réapprendre contre un objet rare.

# Décisions du 8 décembre 2026 (Corentin, avec JARVIS)

Diaporama /pbstrat : https://claude.ai/artifact/Q9pN7tW2GWD9L6U8cyeb5R (plan en 6 phases proposé, en attente de
validation).

## Décisions
- 3D stylisée, proche des illustrations WBC (et non « réaliste »).
- Règles du monde ouvert gardées pour toute la 1.0 (plus deux modèles en parallèle).
- Série de base : rangée dans un livret de collection unique par joueur (cartes non jouables dans l'équipe) ; le
  joueur affronte ces lutteurs en Carrière et débloque les cartes qui lui manquent en les battant.
- Date : la 1.0 sort quand elle est aboutie ; Corentin la publie lui-même.
- Accord des créateurs pour toute utilisation de leurs images et vidéos (dit par Corentin).
- Nouveautés validées : fantômes (équipes d'autres joueurs à défier), mode photo, stands partenaires, École des
  lutteurs (règles et tutoriels ; Cocoach + 2 ou 3 coachs créateurs par semaine, qui renvoient vers leur dernière
  vidéo ou actu).
- Tests finaux : Corentin et deux amis, sur leurs différents appareils.
- Mode menus : oui, mais intégré au monde ouvert (mêmes fenêtres), pour ne pas faire bugger les interfaces.
- Conformité : JARVIS ajoute ce qu'il faut (probabilités affichées, contrôle parental, mention « Partenaire »,
  fantômes et photos limités au pseudo et à l'équipe avec réglage pour se cacher, avertissement avant les liens
  externes de l'École, registre des accords d'image, textes légaux mis à jour ; relecture juridique conseillée).
- GitHub : question posée ; recommandation de JARVIS = un seul dépôt (branche monde-ouvert jusqu'à la 1.0), à valider.
- Ordre de travail : à réorganiser par JARVIS après la prochaine réflexion de la session Claude Code ;
  proposition = option B, 6 phases (Île principale finie ; pilote 3D en parallèle ; règles du monde ; archipel ;
  temps réel ; habillage et finitions).

## Complément du 8 décembre
1. Joueurs de la bêta : 10 jours de Pass gratuits pour tous les joueurs de la bêta (anciens et nouveaux) ; les
   anciens joueurs qui ont un compte ont accès aux profils Cocoach et Jo comme base pour personnaliser leur
   personnage (éditeur, phase 6).
2. École des lutteurs (règles et tutoriels) : sur l'Île principale. Avis de la session Claude Code : phase 1 pour le
   bâtiment et ses professeurs (Eric : règles ; Tony : tutoriel de base ; David : combos ; Resul : tutoriels
   avancés), car ils ouvrent des écrans qui existent déjà ; les coachs créateurs de la semaine et leurs liens
   externes en phase 6, avec l'avertissement de conformité.
3. Hautes herbes retirées du plan. À la place, aux mêmes endroits : des zones où des fantômes (équipes d'autres
   joueurs) s'entraînent en extérieur, pêchent ou marchent au bord de l'eau, à défier au tour par tour ; et des
   fantômes sur les passages entre deux îles, comme mini-défis pour traverser. Les lutteurs Classique déjà battus
   se retrouvent dans ces zones, à la place des hautes herbes.
4. Saison sportive : sur l'Île Compétition.
5. Fusion d'objets validée telle que proposée : I → II = 3 objets identiques + 25 pièces ; II → III = 3 identiques
   + 75 pièces ; identiques = même objet et même série (Nemea et Noël gardent leur bonus) ; résultat certain ; rien
   au-dessus de III ; seuls les objets du sac comptent. Équilibre contrôlé avant de coder (voir PASSATION.md).

## Modèles 3D (8 décembre)
- Corentin choisit de vrais modèles 3D. Son abonnement Higgsfield a un outil « 3D Jutsu » (scènes 3D décrites en
  texte, export GLB). À essayer sur un personnage avant de générer les autres ; fiches personnages (4 vues) :
  https://claude.ai/artifact/QamefDVaqkzHj5k6EgmyNB.

## Tranché le 8 décembre au soir (Corentin)
- Quête mystère de Darius : « réussis 3 quêtes d'histoire avec, dans ton équipe, un lutteur de rareté épique ou
  plus » (les communes, série de base, ne seront plus jouables). Histoire finie : un palier de saison sportive compte.
- Mercato saisonnier : collection la plus récente = Noël ; le joueur choisit sa carte dans la collection Classique.
- Quêtes des autres personnages : un booster au premier dialogue ; le forgeron, le gardien et le forain proposent
  leur quête quand le joueur revient après les avoir perdus de vue ; le facteur juste après son premier dialogue.
- Créateurs en personnages : générer les avatars des créateurs (coachs et lutteurs) pour en faire des personnages
  qui ont une action. Tony = forgeron ; Eric = gardien du Vestiaire ; Jo = une vendeuse de la Boutique (bandages et
  soins quand un lutteur est blessé, à voir avec la refonte des combats) ; les autres : à proposer par Claude.
- Premier modèle 3D reçu (3D Jutsu, le gardien) : 111 Ko, 2 848 triangles, sans texture, pièces nommées (tête,
  bras, jambes). Assez léger pour le téléphone ; essai d'intégration à faire dans l'aperçu.
- Déplacements et interactions du monde : validés par Corentin après essai. La petite fenêtre d'action (devant un
  personnage ou un objet) se pose en haut de l'écran, très légèrement transparente : le jeu se joue à deux pouces,
  en portrait, surtout dans les deux tiers bas ; un choix dans cette fenêtre est un appui occasionnel.
- Réponses de Corentin (8 décembre, suite) : fenêtre d'action un peu plus transparente, et davantage quand elle est
  haute ; « 3 étoiles » = au moins 3 étoiles au total ; cadeau de première rencontre = booster rare ; carte mystère
  = la carte du créateur qui incarne le personnage ; quête du forain reproposée quand l'événement de la marque
  revient ; « Plus tard » gardé. Rôles de tous les créateurs : tableau dans CARTE.md.
- Plan « créateurs en personnages » validé (8 décembre) : Jo au comptoir des objets et bonus ; deux forains côte à
  côte ; Quentin s'ajoute (Darius reste le guide) ; Malik donne des pièces chaque jour, jusqu'à 5 affrontements, et
  monte en puissance à chaque nouvelle série d'affrontements (détails à préciser avant de coder).
- Nemea (Marwan, Johnny) et Yalouz (Yalouz, Yanis) : chacun son stand « édition limitée » chez les marchands, avec
  des produits en rupture et les produits de leur dernier événement, prix doublé (détails à préciser avant de coder).
- Circuit 3D : lot « Prompts 3D — Créateurs du monde » (16 fiches), https://claude.ai/artifact/DJCW842HGsrGe1PvPD7Vs3.
- Tenues des créateurs refusées (Corentin, 8 décembre) : elles collent à leur métier mais n'ont aucun design de
  marque. Il veut des tenues stylisées au thème du jeu, avec des designs « qui en jettent ». Les deux lots (page
  « Pièces à joindre » des créateurs et « Prompts 3D — Créateurs du monde ») sont en pause en attendant la refonte.
- Précisions de Corentin (8 décembre) : Malik donne 25 pièces par affrontement gagné, 5 affrontements par jour ; il
  devient plus fort à chaque affrontement de la journée et repart de zéro le lendemain. Stands « édition limitée »
  de Nemea et de Yalouz : objets de lutteur et cartes de leur événement ; un produit « en rupture » est affiché
  mais ne peut pas être acheté ; prix doublé par rapport au prix pendant leur événement. Pas encore codé.
- Tenues validées (Corentin, 8 décembre) : tenue de sport officielle très travaillée ; logo WBC sur tout le monde,
  certains restent sobres (petit rappel) ; les sponsors portent leur marque ; Eric porte l'écusson de la Blackout
  Academy (logo fourni par Corentin, jamais dans le dépôt). Page « Pièces à joindre » relancée en version 2 ; le
  lot 3D reste en pause jusqu'à la validation des nouvelles fiches 4 vues.
- Corentin (8 décembre) : Malik « plus fort » = +1 niveau de difficulté à chaque affrontement ; étape 1 du plan
  créateurs validée et codée ; le lot 3D sera relancé par Claude dès que les fiches ChatGPT sont bonnes ; le casier
  n° 13 passe par le même circuit (fiche ChatGPT, puis modèle 3D envoyé avec les personnages). La session locale est
  prévenue par GitHub (note n° 244 et section « Message pour la session locale » du LISEZ-MOI des lots).
- Corentin (8 décembre, étape 2) : Malik : seules les victoires comptent ; montée en puissance validée (facile,
  normal, fort, fort + Légendaire, fort + Champion du Monde) ; Mika, Christophe et David attendent que leur lieu
  existe ; Quentin est en alerte tant qu'on ne lui a pas parlé. Choix de Claude à confirmer : le joueur affronte
  Malik avec son coach (Mon équipe) ; Malik est placé à gauche du tapis. Lot 3D : à lancer personne par personne dès
  qu'il y a au moins 2 images par personne.
- Corentin (8 décembre) : Malik avec le coach : validé ; ses combats hors Carrière et jetons : validé ; alerte sur
  Malik et la Maison du club tant qu'il reste des affrontements : validé et codé.
- Corentin (8 décembre), stands « édition limitée » : 3 objets à l'affiche par semaine (changés le lundi) ; un jour
  sur deux 1 en vente et 2 en rupture, l'autre jour 2 en vente et 1 en rupture ; un exemplaire de chaque par semaine ;
  seulement des objets (pas de cartes) ; Yalouz quand son événement existera ; la règle « objet Nemea un week-end sur
  deux » est remplacée par ce stand ; ouverture le 2 janvier 2027, visible avant dans l'aperçu seulement. Choix de
  Claude : les objets en vente tournent de jour en jour parmi les 3. À revoir : la nouveauté déjà publiée (0.110.0)
  annonce encore « un week-end sur deux » (`src/page/nouveautes.ts`), texte d'historique laissé tel quel.
- Corentin (8 décembre), à faire APRÈS les ajouts complexes en cours (pas maintenant) : une étude des bases du
  jeu. Regarder ce qui se fait déjà et ce qui marche (autres jeux de cartes et jeux mobiles), trouver les liens avec
  ce qui est déjà en place dans WBC, et proposer des applications logiques pour le projet. Rapport d'abord, rien de
  codé avant son accord. Périmètre (réponse de Corentin le 8 décembre) : tout, c'est-à-dire les règles du combat, la boucle
  du joueur (ce qu'il fait chaque jour et ce qui le fait revenir) et le monde ouvert.
- Corentin (8 décembre), pour la suite (pas maintenant) : **dans le monde, un combat ne se lance plus que par un
  dialogue avec un personnage lié à ce combat**, à la manière de Pokémon. Carrière : chaque lutteur à affronter
  apparaît dans le monde l'un après l'autre, quand celui du palier précédent est battu. Fantômes : quand on
  s'approche, un dialogue se lance, puis le combat. À préparer : la liste des liens logiques entre les personnages
  et chaque type de combat ou d'événement de combat (Carrière, défi du jour, entraînement, combat classé, entre amis,
  tournois, interclubs, défis des créateurs…). Plan court à proposer avant de coder. Malik et le personnage du Défi
  du jour suivent déjà ce principe.
- Corentin (8 décembre), précisions pour la suite : **fantômes** : dès que le fantôme a repéré le joueur et que
  son dialogue se lance, il est impossible de refuser le combat. **Personnages de décor** : ajouter des personnages
  qui n'ont que des dialogues simples, du style informations sur le jeu et sur la lutte dans le monde (pas de
  combat, pas de choix).
- Corentin (8 décembre) : l'événement du stand Yalouz débute le **1er janvier** (2027). À préciser avant de coder :
  sa date de fin, ses objets et ses prix, et le chevauchement avec le dernier jour de l'événement Nemea (1er janvier).
- Lot 3D relancé au fil de l'eau (ids en -v3) : Resul, Tony, Jo, Johnny, Marwan, Quentin envoyés à la session locale.
- Corentin (8 décembre), fusion d'objets : seulement à la Forge ; confirmation avant de fusionner ; pas de fusion
  pour les séries d'événement (lu par Claude comme : aucun objet Nemea ou Noël ne fusionne, à aucun niveau). À
  regarder avec lui : le prix d'un objet III par ce chemin (3 objets II à 80 pièces en boutique + 75 = 315 pièces).
- Corentin (8 décembre, suite) : prix d'un objet III par fusion validé (315 pièces au total) ; lecture confirmée, aucun
  objet Nemea ou Noël ne fusionne ; même règle pour les objets des futurs événements (stand Yalouz compris).
- Corentin (8 décembre, commentaire sur le diaporama de l'archipel) : la répartition des îles, de leurs bâtiments et de
  leurs lieux est validée. Chaque île est reliée par un passage à pied (mot dicté : « canton », forme à lui faire
  préciser), accessible seulement quand l'histoire en donne l'accès. L'Île d'événement se rejoint par un petit
  bateau qui n'apparaît que pendant les événements.
- Corentin (8 décembre, commentaire sur le diaporama) : sur l'Île du Sable, ajouter des fantômes de la collection
  Beach Wrestling.
- Corentin (8 décembre, commentaire sur le diaporama) : pendant les essais, toutes les îles sont accessibles
  directement, pour aller plus vite ; le verrouillage par la progression du mode histoire sera remis ensuite.
- Corentin (8 décembre, commentaire sur le diaporama), place des derniers personnages : Christophe sur l'Île du
  Sable, guide de l'île, défiable une fois tous les défis de l'île réalisés (easter egg) ; Yalouz et Yanis sur l'île
  de l'entraînement (Île Montagne), ils donnent des conseils au joueur ; Cocoach bloque la route de la Carrière au
  début, puis informe et félicite le joueur à chaque début de nouvelle nation.
- Corentin (8 décembre, commentaire sur le diaporama) : plan du village validé. École des lutteurs : pas loin du
  chemin qui mène à l'île de la Carrière (Route des Nations). Lien entre les îles : un pont, avec 1 à 3 lutteurs
  placés au centre qui bloquent le passage (dialogue puis combat, pièces et objets en récompense). On les bat une
  fois au premier passage ; on peut les redéfier après avoir fini la première saison, puis à chaque nouvelle saison.
  À lui faire préciser : ces lutteurs sont-ils les fantômes (Tengiz, Pedro) ; montant des récompenses.
- Corentin (8 décembre) confirme : « île entraînement » = Île Montagne ; le lien entre les îles est bien un pont.
- Corentin (8 décembre) : les lutteurs des ponts sont les fantômes — Tengiz, Pedro et d'autres, pris parmi les
  adversaires déjà créés pour la Carrière. Récompenses des ponts (pièces, objets) : équilibre laissé à Claude, à
  proposer dans le plan court des ponts.
- Corentin (8 décembre) : l'ordre d'ouverture des îles et des bâtiments suit l'ordre de l'histoire. À chaque
  déblocage : un message de Darius, puis un petit événement sur la carte qui situe la nouvelle zone débloquée.
- Corentin (8 décembre) : premier pont = Île Montagne, gardé par Tengiz puis Pedro (« Lise » dans son message, lu
  par Claude comme Tengiz) ; récompenses validées : 40 pièces par fantôme, un objet classique de niveau I au dernier.
  Ordre d'ouverture des îles calé sur les 33 quêtes de l'histoire : proposé par Claude, en attente de son accord.
- Corentin (8 décembre, suite) :
  - Pont de l'Île Montagne : un seul fantôme (Tengiz, facile) ; Pedro et les autres iront sur les ponts suivants.
  - Cocoach bloque la route de la Carrière ; elle se débloque après l'avoir combattu, gagné ou perdu, et il donne
    alors un conseil.
  - Île du Sable : pour l'instant, un panneau « Arrive bientôt ».
  - Ordre d'ouverture confirmé (calé sur les 33 quêtes de l'histoire) :
    au départ la place, la Maison du lutteur, l'École des lutteurs, Cocoach devant la Route des Nations ;
    après le combat contre Cocoach : la Route des Nations, le Vestiaire, la boîte aux lettres ;
    quête 3 (entraînement) : pont de l'Île Montagne ; quête 4 : Tableau des quêtes ; quête 5 : Maison du club ;
    quête 8 : pont de l'Île Compétition ; quête 9 : Boutique et Kiosque du Pass ; quête 10 : pont de l'Île Sociale ;
    quête 12 : Forge ; quête 14 : pont de l'Île du Sable ; quête 24 : Village olympique et Saison sportive.
    Île d'événement : le petit bateau, pendant un événement, une fois la Boutique ouverte.
    À chaque ouverture : message de Darius, puis petit événement sur la carte.
  - Étapes suivantes confirmées : École des lutteurs, puis Mercato saisonnier.
- Corentin (8 décembre, commentaire sur le diaporama) : les îles se placent autour de l'île centrale. Le bâtiment du
  vieux sage est sur une petite île à part, qui se débloque ; un bateau y emmène depuis l'île de l'entraînement
  (Île Montagne). À lui faire préciser : ce qui débloque cet îlot.
- Corentin (8 décembre) : stand Yalouz, du 1er janvier au 15 janvier 2027. Restent à fixer : ses objets et leurs prix.
- Corentin (8 décembre, suite) :
  - Stand Yalouz : le 15 janvier 2027 est le dernier jour d'ouverture. Mêmes objets et mêmes prix que Nemea, avec la
    marque Yalouz.
  - Plusieurs stands d'événement peuvent être ouverts en même temps (les événements se chevauchent). Dans les
    dialogues, les sponsors qui partent annoncent les nouveaux, et les nouveaux remercient les anciens de leur travail.
  - Mercato saisonnier : plan confirmé (un double de Noël contre une carte Classique de même rareté, un échange par
    jour, l'ancien transfert disparaît de la Boutique).
  - Mercato, niveau de la carte reçue (réponse de Corentin, 08/12) : **même niveau que le double** (un double
    Légendaire donne la carte Classique en Légendaire, un double Champion du Monde en Champion du Monde ; déjà
    possédée à ce niveau ou plus haut : un exemplaire en plus). Codé le 08/12.
  - Îlot du vieux sage : il se débloque en finissant la Carrière 2 fois (2 cycles complets).
- Corentin (8 décembre, fin d'après-midi) :
  - L'**analyse comparative** (étude des bases du jeu, jeux existants) se place **juste après l'étape 4** du plan
    technique (toutes les îles posées et reliées), avant le verrouillage par l'histoire.
  - Plan du **stand Yalouz** validé (1er au 15 janvier 2027 inclus, objets Nemea à la marque Yalouz, mêmes prix,
    stands qui se chevauchent, sponsors qui s'annoncent et se remercient).
  - Page de validation des 17 images de référence (Validé / À modifier, retours à copier) :
    https://claude.ai/artifact/2nymA9JEHQY5Rd6FLgmrTp
  - Tenues « incognito » des professeurs de l'École (Eric, Tony, Resul) : lot
    `outils/pieces-a-joindre/lots/monde-incognito.json`, page https://claude.ai/artifact/YWUwEt49SoKnu12DhULAgU ;
    sorties attendues `generations/monde-createurs/<nom>-incognito.png`.
  - Bug corrigé : la barre des onglets de la Boutique passait derrière les cartes (test `tests/style-raccourcis.test.ts`).
  - Les 17 images de référence (fiches 4 vues version 2 : 16 créateurs et le casier n° 13) sont **toutes validées**
    par Corentin, sans retouche. Transmis à la session locale (fil GitHub n° 244) : le lot 3D peut partir en entier.
  - Prompts des 30 objets Yalouz (3 planches de 10) : lot `outils/pieces-a-joindre/lots/yalouz-objets.json`, page
    https://claude.ai/artifact/3G51654UDqUmxSGzLPxoSa. Une fois les planches arrivées : les découper en
    `public/ui/icones/objet-yalouz-….webp` et brancher `imageObjet` (comme Nemea).
  - **Cocoach devant la Route des Nations** (réponses de Corentin du 8 décembre) : adversaire = sa carte Classique ;
    le joueur choisit son lutteur dans son équipe ; gagné ou perdu, un conseil et le passage s'ouvre (40 pièces si
    gagné) ; à chaque nation battue, 20 pièces et une astuce de jeu. Codé : chemin `pont-nations` à l'est du village,
    essai `NATIONS=1 node outils/apercu-jeu/essai.mjs`. Les 12 astuces sont dans `REGLES.routeNations.astuces` :
    à faire relire par Corentin.

## Idées en attente

- **Dialogues avec les deux avatars** (Corentin, 8 décembre) — **à faire une fois les modèles 3D générés**.
  Quand un dialogue se lance : afficher à l'écran l'avatar du joueur et celui du personnage à qui il parle, avec
  leur échange et les choix possibles. Une petite croix permet, une fois la discussion terminée, soit de revenir au
  monde, soit de faire l'un des choix proposés. Réponses de Corentin (8 décembre) : avatars en **3D animée** ;
  les combats impossibles à refuser (Tengiz, Cocoach) **restent sans croix** ; dialogue en **plusieurs bulles qui se
  suivent** quand c'est nécessaire. Plan court à lui proposer avant de coder.
- **Une dernière ville, vivante selon le calendrier** (Corentin, 8 décembre) — idée en attente, rien de codé.
  Une dernière ville (île) qui change avec le temps : selon la période de l'année, elle accueille des évènements,
  des fantômes et des bâtiments différents. But : que les joueurs aient plaisir à y revenir chaque jour et chaque
  semaine pour découvrir ce qui est apparu. À rapprocher de l'Île d'événement (bateau, forains selon le calendrier)
  et à étudier dans l'analyse comparative. Plan court et questions à lui proposer avant de coder.
  Précision de Corentin (8 décembre, soir) : cette ville sera surtout animée par **cinq fantômes qui sont les avatars
  de vrais joueurs du jeu**. Par défaut, l'avatar du joueur est choisi entre une fille et un garçon, attribué
  automatiquement au début du jeu ; ces deux avatars sont **à créer, au thème de WBC, en mode aventurier** (prompts à
  lui proposer en page « Pièces à joindre »). Questions à lui poser avant de coder : quels joueurs deviennent
  fantômes (amis, club, classement, hasard), avec quelle équipe, à quel rythme ils changent, et l'accord des joueurs
  pour apparaître chez les autres (pseudo affiché ou non).

## Objets Yalouz illustrés (8 décembre)

- Les 3 planches (Y1 à Y3) sont découpées en 30 icônes par `outils/importer_objets_yalouz.py` (fond gris rendu
  transparent, 128 px) : `public/ui/icones/objet-yalouz-….webp`, branchées par `YALOUZ_ILLUSTRE` (src/page/objets.ts).
- Cadre des objets Yalouz : fond clair, bleu marine à liseré blanc (les objets sont bleu marine), à la place du noir et or.
- Rappel : Yalouz doit valider les visuels avant la publication aux joueurs.

## Tenues incognito validées (8 décembre)

- Corentin valide les 3 tenues incognito des professeurs de l'École, sans retouche : Eric (béret, petites lunettes),
  Sensei Tony (blouse blanche trop petite, casquette), Resul (toge de diplômé, lunettes noires). Page de validation :
  https://claude.ai/artifact/FyRDZjSSukHEaFAd1NqmVR. Images : `generations/monde-createurs/<nom>-incognito.png`
  (branche generations-chrome). Transmis à la session locale (fil GitHub n° 244) pour les modèles 3D.
- Corentin valide aussi les 30 images des objets Yalouz (la validation de la marque Yalouz reste à obtenir).

## Île d'événement (8 décembre)

- Réponses de Corentin : les forains sont **à la Boutique et sur l'île** (« les deux ») ; les dialogues de Yalouz et
  Yanis sont écrits par Claude, validés d'avance (il y reviendra si besoin) ; le Marché de Noël est tenu par
  **Jo en tenue de Noël**.
- Codé : bateau au Port pendant les événements, île avec trois stands, forains présents seulement si leur stand est
  ouvert, remerciements et annonces entre sponsors. Essai : `ILE_EVENEMENT=1 node outils/apercu-jeu/essai.mjs`.
- À demander plus tard : image de référence 4 vues de Jo en tenue de Noël (pour son modèle 3D).

## Ponts et îles Compétition, Sociale, Sable (8 décembre)

- Réponses de Corentin : chiffres des fantômes validés (Compétition : Pedro, normal, 60 pièces et un objet I ;
  Sociale : 2 fantômes, 60 pièces chacun, objet I au dernier ; Sable : 3 fantômes, 80 pièces chacun, le dernier en
  ordinateur fort, objet II au dernier) ; les lutteurs de la Carrière sont choisis par Claude (les champions des cinq
  premières nations : Afrique, Ouzbékistan, Kirghizistan, Iran, Géorgie) ; le pont du Sable a ses trois fantômes et
  mène au panneau « Arrive bientôt » ; l'îlot du vieux sage est reporté.
- Codé : les trois ponts, les trois îles, Yalouz et Yanis sur l'Île Montagne. Essai : `ILES=1 node outils/apercu-jeu/essai.mjs`.
- L'étape 4 du plan technique (îles reliées) est faite, sauf l'îlot du vieux sage et le verrouillage par l'histoire.
  Étape suivante décidée par Corentin : l'analyse comparative (rapport d'abord, rien de codé sans accord).
- Demande d'image envoyée à la session locale (fil n° 244) : Jo en tenue de Noël, lot `monde-evenement.json`.

## Les deux arbitres et l'analyse comparative (8 décembre, soir)

- Demande de Corentin : un arbitre « dans le bâtiment des tournois » qui pose une question par jour sur le vrai
  règlement (cadeau en pièces et objets selon les bonnes réponses d'affilée, récompenses calculées par Claude ; il
  explique la règle quand on lui reparle), et un arbitre « dans la salle d'entraînement » avec un dialogue à
  plusieurs choix pour apprendre le règlement. Envoi sur GitHub et mise à jour de l'aperçu autorisés d'avance.
- Choix de Claude, à confirmer : la Salle des tournois n'a pas d'intérieur, l'arbitre est donc **devant** elle ; il
  n'y a pas encore de salle d'entraînement, l'arbitre des leçons est donc au **dojo de la Maison du club**, à côté de
  Malik (il déménagera quand l'Entraînement ouvrira sur l'Île Montagne). Trois réponses par question.
- Récompenses : 20 pièces, +10 par jour de série, plafond 80 ; un objet I tous les 7 jours, II à partir de 28.
- Les 26 questions et les 9 leçons sont à relire par Corentin (il est coach) : `src/moteur/reglement-lutte.ts`.
- Analyse comparative : rapport dans `docs/monde-ouvert/analyse-comparative.md` (5 questions pour Corentin, rien de
  codé sans son accord).

## Réponses de Corentin à l'analyse comparative (8 décembre, soir)

1. **Voyage rapide : oui, les deux.** Une carte, et un nouveau bateau qui relie les îles, joignable sur la carte.
   Codé : navette, bouton « Carte », quais, Port. Essai : `VOYAGE=1 node outils/apercu-jeu/essai.mjs`.
2. **Calendrier : oui.** Il annonce les navettes disponibles et bientôt disponibles. Codé au Port.
3. **Série de l'arbitre : stricte** (retour à zéro après une erreur ou un jour manqué). Rien à changer.
4. **Ville vivante : rythme validé** comme base du plan (un fantôme par jour, un rendez-vous par semaine, un décor
   par saison).
5. **Fantômes-avatars : les amis et le club du joueur.** S'il n'y en a aucun : des bots, avec un habillage tiré au
   hasard parmi les fantômes déjà créés.
6. **Page « Pièces à joindre » des deux avatars aventuriers : oui.** Lot `monde-avatars.json`, page :
   https://claude.ai/artifact/5KphXd9Qcz1KmqmySeEhT1 (sorties : `generations/monde-avatars/aventuriere.png`,
   `aventurier.png`).

À savoir pour la ville vivante : montrer les avatars des amis et du club demande de lire leurs données sur le
serveur. La règle d'or interdit de toucher au serveur depuis cette branche, et l'aperçu en est coupé : dans
l'aperçu, la ville ne pourra montrer que des bots. Plan court à proposer à Corentin avant de coder.

## Le sac à dos (8 décembre, soir)

- Idée de Corentin : dans son sac à dos, le joueur a son coach et son équipe ; il ne peut les échanger que contre
  le stock de lutteurs de son Club, « ça donne un dynamisme au club ». L'effectif du Club passe de 10 à 25 places.
- Ses réponses : la règle vaut **seulement dans le monde** pour l'instant (à analyser plus tard pour l'écran
  Collection) ; les places du Club se gagnent **par le niveau du Club** (répartition laissée à Claude : une par
  niveau jusqu'à 10, puis une tous les 2 niveaux du 12e au 40e) ; avant l'ouverture du Club, un coach et 3 lutteurs,
  puis jusqu'à 5 avec les niveaux du Club (3 et 6), **en gardant aussi** les deux quêtes d'histoire (deux chemins) ;
  les lutteurs du Club ne sont pas les mêmes que ceux de l'équipe (échange) ; bouton à côté de la carte ; carte
  gagnée proposée au Club ; avant un combat du monde, « commencer avec mon coach » ou « faire intervenir un membre
  de l'équipe ».
- Codé. Essai : `SAC=1 node outils/apercu-jeu/essai.mjs`.
- Précision de Corentin (8 décembre, soir) : une carte gagnée se propose d'abord **à l'équipe** s'il y a de la place,
  sinon elle va dans la Collection ; Claude garde en plus la proposition au Club quand l'équipe est complète (réponse
  « oui » du même soir). Le robot d'essai se donne un booster (`window.__booster`, aperçu seulement) pour le vérifier.
- **Ces règles changent aussi le jeu hors du monde** (25 places au Club, places d'équipe par le niveau du Club) :
  à relire au moment d'une éventuelle fusion, et à annoncer aux joueurs.
- Avatars aventuriers : les deux images sont livrées par la session locale sur sa branche
  (`generations/monde-avatars/aventuriere.png`, `aventurier.png`) ; à valider par Corentin avant la 3D.


## Deux idées notées (Corentin, 8 décembre, nuit) — pas encore codées

- **Points de sauvegarde** : garder la position du joueur ; quand il revient dans le jeu, il réapparaît au même
  endroit si possible. **Codé le 8 décembre.** Réponses de Corentin : sauvegarde automatique avec un
  signal qui prévient le joueur ; sur un pont, devant le fantôme suivant ; même endroit sur un autre appareil : oui
  (la position est dans la sauvegarde du joueur, elle suivra le compte quand le monde sera relié au serveur).
  Les essais du robot qui rechargent la page repartent désormais de la position notée.
- **Tutoriel de lancement, plus tard** : reprendre la scène du tout premier lancement pour un nouveau joueur, qui
  doit être guidé et découvrir le concept et la façon de jouer. À faire après les modèles 3D et le but du jeu
  (partie 5 de l'analyse), pour ne pas le refaire deux fois.

## Façon de travailler, vitesse et scènes d'essai (Corentin, 8 décembre, nuit)

- **Envoi sur GitHub** : « Ne garde plus rien en local : quand c'est prêt, envoie directement sur GitHub » (branche
  monde-ouvert uniquement ; jamais main, jamais de demande de fusion, jamais /publier : inchangé).
- **Vitesse** : marche 3, course 7,5, course dès 55 px ; Corentin teste et dira s'il faut plus.
- **Scènes d'essai** : oui, avec un accès direct pour lui. Codé dans l'aperçu (Menus → « Scènes d'essai »).
- La génération 3D a repris côté session locale (17 fiches) ; on intègre quand les modèles arrivent sur main.

## L'Île des Lutteurs : réponses de Corentin au plan (8 décembre, nuit)

1. Accès par la navette, une fois les quatre ponts ouverts : **oui**. Codé.
2. Les cinq fantômes sont présents toute la semaine et changent chaque lundi. « On peut combattre chaque fantôme dans
   un ordre aléatoirement défini (1/jour), le joueur doit trouver l'ordre de lui-même. Cadeaux une fois les 5 battus
   dans l'ordre : une carte mystère et un booster de saison. Rattrapage du week-end : peut combattre 2 fantômes non
   gagnés pour essayer d'atteindre les 5 victoires. »
3. 40 pièces par fantôme battu : oui ; la récompense des cinq est celle du point 2 (plus de booster rare).
4. Force : comme Malik.
5. Nom : **L'Île des Lutteurs**.
6. Vrais joueurs plus tard : pseudo affiché, et chacun peut refuser d'apparaître : oui aux deux.

Questions posées à Corentin avant de coder le combat (règle ambiguë, on ne devine pas) : ce que veut dire « trouver
l'ordre » (un seul fantôme accepte le défi chaque jour, ou n'importe lequel mais la récompense demande le bon ordre) ;
ce qui se passe après une défaite ; « carte mystère » et « booster de saison » (ni l'un ni l'autre n'existe sous ce
nom pour l'île) ; le rattrapage (2 fantômes en tout sur le week-end, ou 2 par jour).

## L'Île des Lutteurs : précisions de Corentin (8 décembre, nuit) et ce qui est codé

1. « Trouver l'ordre » : **première lecture**. Un seul fantôme accepte le combat chaque jour ; les autres répondent
   « pas aujourd'hui ». Aucun indice : le joueur fait le tour.
2. Après une défaite : la journée est passée, **rattrapage du week-end**.
3. Rattrapage : **3 fantômes sur le week-end** (et non plus 2). Codé : 3 combats en tout, gagnés ou perdus.
4. Cadeau des cinq victoires : **un booster de l'événement en cours ou passé**. Codé avec le booster de Noël.
   « Si un événement futur arrive et qu'il est déjà codé et illustré, permet de débloquer en exclusivité les nouvelles
   cartes, qui seront jouables une fois la nouvelle collection officiellement dispo pour tous les joueurs » : **pas
   codé**, c'est une nouvelle règle (cartes possédées mais pas encore jouables) à planifier à part.

Reste à préciser : la « carte mystère » du cadeau (une carte au hasard ? celle d'un des cinq fantômes ?) ; si un combat
de rattrapage perdu compte bien dans les 3 (codé ainsi).

## Visages des personnages : 3D de loin, illustration dans les dialogues (Corentin, 8 décembre, nuit)

Constat de Corentin sur les premiers modèles 3D : « on ne reconnaît pas les traits du visage ». Décision :
- Les modèles 3D restent **tels quels** (silhouette, tenue, coiffure). Les visages 3D : « on verra après la publication
  officielle et les retours après un mois ». Transmis à la session locale (issue #244).
- Dans les **dialogues**, on garde les illustrations ChatGPT : une planche de **6 expressions** en buste (neutre,
  content, surpris, défi, déçu, rire) et **2 ou 3 poses en pied** par personnage, en commençant par ceux qui parlent déjà
  dans le monde. Lot `outils/pieces-a-joindre/lots/monde-expressions.json`, page
  https://claude.ai/artifact/2XfVSrKMn8LktGwgTiNPuJ.
- À coder quand les planches arrivent : découpe, portrait plus grand dans la fenêtre de dialogue, expression selon la phrase.
- Taille du personnage à l'écran : proposition de passer d'environ 1,1 cm à 2 cm en marche, et de rapprocher la caméra
  devant un personnage (2,5 à 3 cm). **En attente de l'accord de Corentin** (photos comparatives proposées).

Carte mystère (Corentin, 8 décembre, nuit) : « une carte au hasard parmi la collection classique ». Codé : tirage au
hasard, sans priorité aux cartes manquantes, dans l'onglet Classique (cartes Classique, Épiques et Légendaires de la
série de base). Comparatif de taille du personnage envoyé à Corentin (1,1 / 1,5 / 2 / 2,5 cm) : choix en attente.

Taille du personnage (Corentin, 9 décembre) : « je bloque 1,8 cm ». Codé : caméra rapprochée (`REGLES.monde.camera`,
recul 7,6 et hauteur 9,9 au lieu de 13 et 17), même angle de vue. Les noms des éléments proches du bord restent entiers
à l'écran. Le rapprochement devant un personnage n'est pas décidé. Carte mystère : l'onglet Classique complet, confirmé.
Planches de Resul (expressions et poses) reçues sur `generations-chrome` : conformes, la grille se découpe en 6 cases
512 × 512. Les autres personnages peuvent être générés avec les mêmes prompts.

Taille et zoom, correction (Corentin, 9 décembre) : il ne voulait pas d'une caméra rapprochée (« tu as zoomé l'écran »),
mais des personnages plus grands dans la même vue. Puis : « on fixe la taille à 1,8 pour le personnage et l'écran de la
scène sera interactive : proche de bâtiment, zoom normal ; lorsqu'il s'éloigne des bâtiments, dézoom x 0,8 ; lorsqu'il
interagit ou en dialogue, zoom x 1,4 ». Codé ainsi (caméra remise à 13 / 17, `REGLES.monde.personnage.hauteur` 3,2).
Lecture retenue : tous les personnages grandissent, pas seulement le joueur ; « proche » = à moins de 6 d'un élément.

Corentin (9 décembre) valide les deux choix (tous les personnages grandissent ; « proche » = à moins de 6) et demande :
que la tête du joueur ne traverse pas la barre des entrées de pont (codé : entrées rehaussées), et des collisions avec
les arbres et les éléments de décor, présents et à venir (codé : liste unique `decorDuLieu`, dessin et collisions).


Corentin (9 décembre) : « Ok lance les portraits dans les dialogues ». Codé : portrait d'expression dans les fenêtres
de dialogue pour les 9 personnages dont la planche est arrivée ; expression choisie d'après la phrase. Restent à
importer quand leurs planches arrivent : Pedro, Cocoach, Marwan, Johnny (relancer `outils/importer_expressions.py`
et compléter `EXPRESSIONS_MONDE`). Les planches de poses en pied ne servent pas encore.

Corentin (9 décembre) : « faire une liste des mots clés des dialogues et les répartir par expression (si besoin ajouter
suffisamment d'expressions) ; si besoin créer de nouvelles images ». Codé : liste `REGLES.monde.humeurs`, 12 expressions
(6 ajoutées : explique, malicieux, fier, encourage, fatigué, pensif), repli tant que la planche 2 manque. 13 fiches
« 6 expressions de plus » ajoutées au lot `monde-expressions.json` (même page). Les 4 planches 1 manquantes (Pedro,
Cocoach, Marwan, Johnny) : la session locale s'en charge. Idée en attente de ses réponses : dialogues en bulle de
discussion, personnage détouré posé sur la bulle (plan proposé, 3 questions posées).

Corentin (9 décembre), dialogues en bulles : personnage qui parle à gauche (oui), « mon personnage s'affiche à droite
dans une bulle de réponse avec les choix ». Maquette codée (portraits détourés, deux bulles), aperçu en ligne pas encore
mis à jour. Sans réponse pour l'instant : couleurs (gardé bleu nuit et doré), personnages sans planche (visage rond sur
la bulle), bâtiments sans personnage (ancienne fenêtre), avatar du joueur (aventurier par défaut, non validé).

Corentin (9 décembre) : la maquette des bulles « me plaît beaucoup » ; il demande des variantes où la couleur de la
bulle suit le personnage (4 variantes photographiées, choix en attente). Les 13 premières planches sont toutes
importées ; deuxième planche de Resul importée. 20 fiches ajoutées au lot pour les 10 personnages sans planche
(Darius, Bakary, Jasur, Almaz, Kian, Levan, Yalouz, Yanis, aventurier, aventurière) : à l'import, prévoir leur dossier
(ils ne sont pas dans public/createurs). Restent sans image du tout : les deux arbitres. Décision : le personnage du
joueur est fixé par un choix au début de l'aventure (le sexe : aventurier ou aventurière), puis d'autres tenues à
débloquer plus tard (plan à valider avant de coder).

Corentin (9 décembre) : style de bulle B (sombre, couleur du personnage) par défaut, C (vif) au choix dans les paramètres
du profil ; choix du personnage « Lutteur » / « Lutteuse » avec les deux portraits côte à côte, modifiable, posé aussi
aux joueurs déjà lancés, « il » / « elle » permis. Codé. Il veut aussi une fiche pour les arbitres et un nouveau PNJ :
le commentateur (il commentera les actions du « nouveau style de matchs » du monde ouvert, et sera devant certains lieux
de combat pour donner une astuce). 9 fiches ajoutées (fiche personnage + 2 planches pour l'arbitre des tournois,
l'arbitre du club, le commentateur). Le commentateur n'est pas encore placé dans le monde : plan à proposer (quels
lieux, quelles astuces), et « nouveau style de matchs » à préciser avec Corentin. 8 deuxièmes planches importées.

Corentin (9 décembre), tenues du joueur : le personnage change de tenue. Quatre tenues à générer : deux tenues de sport
(Lutteur, Lutteuse), accessibles après la première victoire qui suit le tutoriel (personnalisables Yalouz ou Nemea plus
tard) ; deux tenues Beach Wrestling, accessibles après la première victoire sur l'île « Summer » (lutte sur sable) :
garçon en maillot de bain, couronne de fleurs portée en bandoulière ; fille en brassière, collier de fleurs. 4 fiches
ajoutées au lot (sorties `generations/monde-avatars/<aventurier|aventuriere>-<sport|beach>.png`). Rien n'est codé :
plan à proposer (où l'on change de tenue, règles de déblocage). À confirmer : « île Summer » = l'Île de Sable ?

Corentin (9 décembre, soir) :
- Bulles : le rôle n'est affiché qu'à la première bulle, « comme une section au-dessus » ; ensuite le nom seul. Codé
  (onglet au-dessus de la bulle, première rencontre gardée dans la sauvegarde).
- Arbitre : il enverra des photos (tenue, et traits physiques) : PAS REÇUES dans la discussion. À redemander ; jamais de
  photo de personne réelle dans le dépôt, et accord de la personne si ses traits sont repris.
- Commentateur : personnage afro-américain, stylisé pour le jeu (fiche mise à jour). Lieux : près de l'arbitre des
  tournois et à l'entrée de l'Île des Lutteurs. Toujours content et enthousiaste d'assister aux combats. Il propose de
  laisser un avis sur l'app ; easter egg : si le jeu est noté 5 étoiles, une carte mystère Légendaire (une seule fois).
  Les autres fois : partager un moment fort sur ses réseaux → un booster rare et 20 pièces, une fois par jour.
  NON CODÉ : questions posées (récompenser seulement le 5 étoiles ; comment savoir que le partage est fait).
- Nouveau style de combat (gros chantier, NON CODÉ, plan à valider) : combats en 3D. Le joueur se déplace vraiment sur
  un tapis de lutte ; des touches pour les 4 actions et l'action spéciale, chacune avec un temps de rechargement lié à
  son coût en endurance. Quand une technique est lancée, les autres touches se verrouillent un court instant pour
  laisser l'adversaire choisir sa réponse (pas de réponse : la technique réussit). Les règles d'actions restent celles
  du modèle actuel, puis seront ajustées pour la 3D. Chaque couple (action du joueur 1 + action du joueur 2) a sa
  cinématique, puis retour au déplacement libre. Sortie du cercle (seul, ou poussé par une technique) : la règle du
  1 point de sortie s'applique, et ça se voit. But : un vrai appui pour les jeunes lutteurs et les abonnés, pour
  apprendre les règles et le style de la lutte.

Corentin (9 décembre, nuit) :
- « Fantôme » était une façon de parler : ce ne sont pas des fantômes, et ils ne doivent pas être transparents (codé :
  seul JARVIS reste un hologramme). Ce sont des PNJ à interaction, de quatre sortes : lutteur, combattant, rival,
  événement. Ils peuvent se déplacer librement dans une zone autour de leur point d'apparition (ceux d'un pont ne
  quittent pas le pont). Chaque PNJ est attaché à une île, sauf le rival (il apparaît là où il y a du nouveau : lieu
  débloqué, certaines quêtes ou missions) et les PNJ d'événement (déplacement lié à l'événement ; exemple : événement
  « entraînement sportif extrême », un PNJ court d'île en île, le joueur doit l'affronter sur chaque île pour gagner la
  quête easter egg de l'événement ; un PNJ de ce style à chaque événement, avec de nouvelles actions ou d'anciennes
  recyclées). NON CODÉ (sauf la transparence) : plan à valider, et mot à choisir pour remplacer « fantôme » dans les textes.
- Arbitre : photos reçues dans la discussion (jamais mises dans le dépôt). Tenue sobre toute noire (polo, écusson
  orange, pantalon noir, ceinture brune, « ARBITRE » dans le dos), avec quelques touches WBC, pas forcément le logo.
  Fiches mises à jour, traits décrits en mots (personnage inventé). Accord de la personne à confirmer avant toute
  ressemblance voulue.
- Commentateur : avis INTERNE au jeu (stats et retours). Récompense seulement si le message est bienveillant et
  constructif ; insulte, message vide ou hors sujet : pas de récompense, et on ne lui dit rien. Partage : ok pour la
  récompense à l'ouverture de la fenêtre de partage, une fois par jour. NON CODÉ (qui juge le message : à trancher).
- Combat 3D : au début le joueur a le choix (3D par défaut), puis 3D seul. Premier adversaire d'essai : Malik. On
  commence avec les bonshommes simples. Prompts ChatGPT prêts (lot `combat-3d.json`, 23 fiches : tapis, 2 lutteurs
  d'essai, 20 planches techniques), page https://claude.ai/artifact/8zboxyvYv5eSknbyVunfEk. Les prompts Higgsfield
  (modèles 3D et animations) viendront quand les deux fiches des lutteurs d'essai seront générées (elles sont à joindre).

Corentin (9 décembre, nuit, suite) : questions en QCM désormais ; marche à suivre (et lien) quand il doit déposer une
image. « Fantôme » remplacé dans les textes : « gardien » sur les ponts, « rival » sur l'Île des Lutteurs (les
identifiants du code gardent `fantome`). L'arbitre de la photo a donné son accord : sa fiche demande sa photo, que
Corentin joint lui-même dans ChatGPT (jamais dans le dépôt ni sur la page). Avis du commentateur : Corentin les reçoit
en notification dans sa boîte aux lettres et les valide ; un signal part aussi vers l'app JARVIS (session locale, qui
lit un dépôt GitHub). Demande le serveur : hors de cette branche.

Corentin (9 décembre, QCM) :
- Ordre : on code d'abord le commentateur, puis les tenues, puis le combat 3D.
- Avis du commentateur : la carte mystère Légendaire est donnée pour TOUT avis validé par Corentin (pas seulement le
  5 étoiles), une seule fois.
- Tenues : « Île Summer » = l'Île de Sable. Tenue de sport : première victoire après le tutoriel, tout combat compte.
  Tenue Beach : première victoire sur l'Île de Sable. Chaque tenue a ses expressions (2 planches par tenue). On change
  de tenue au Vestiaire.
- Photo de l'arbitre : cette session n'a pas accès au Drive. Corentin joint lui-même la photo dans ChatGPT avec la
  fiche « L'arbitre des tournois », puis envoie l'image obtenue dans la discussion.

Corentin (9 décembre, QCM du commentateur) : plan validé. La demande d'avis ne vient qu'après la fin de la première
discussion et un petit délai, pour que le joueur revienne plus tard (codé : le lendemain, `delaiAvisJours`). Avis :
étoiles + message. Validation simulée dans l'aperçu (validé tout seul à la visite suivante). Moment fort au choix du
joueur : dernière victoire, meilleure carte, niveau de coach. CODÉ (src/moteur/commentateur.ts). RESTE : brancher
l'envoi et la validation de l'avis sur le serveur (hors de cette branche) ; son portrait et ses expressions (fiches
prêtes dans la page des prompts) ; son nom, s'il doit en avoir un.

Tenues (9 décembre) : CODÉ (src/moteur/tenues.ts, casier « Mes tenues » au Vestiaire, scène d'essai `tenues`).
RESTE : les 4 images des tenues (fiches `tenue-sport-*` et `tenue-beach-*` de la page des prompts) à détourer en
`public/ui/joueur-<lutteur|lutteuse>-<sport|beach>.webp`, et leurs planches d'expressions. À TRANCHER : aucun combat
n'existe encore sur l'Île du Sable, donc la tenue Beach ne peut pas encore se gagner (question posée à Corentin).
Nom du commentateur : trois prénoms proposés à Corentin.

Corentin (9 décembre, QCM) : le commentateur s'appelle J.M. ; les gardiens du pont du Sable comptent pour la tenue
Beach en attendant les combats sur l'île ; importer les nouvelles images de la session locale. Page « Système de
combat » créée à sa demande (outils/systeme-combat, https://claude.ai/artifact/8QhKwYNKP5nMpCCTSTvZLP) : il y modifie
actions, combos et effets, coche des propositions, et colle le résumé dans la discussion.

Corentin (9 décembre, fenêtres d'interaction) : refonte au thème de l'élément. Choix sur maquettes : style B (matière
de l'objet) pour les objets, enseigne à la couleur du bâtiment pour les bâtiments, image du haut retirée et remplacée
par une icône (une ancienne si elle existe, sinon une nouvelle). CODÉ avec les icônes existantes. RESTE : icônes à
créer pour les éléments sans icône (panneau, navette/bateau/pont, casier n° 13…), à demander par page de prompts.

9 décembre (suite) : aperçu en ligne mis à jour avec les fenêtres au thème. Importés : bustes des 4 tenues (sport et
Beach, lutteur et lutteuse), portrait de J.M., portrait et expressions de l'arbitre du club (outils/importer_bustes.py).
Icônes manquantes : lot `monde-icones.json` (16 icônes), page https://claude.ai/artifact/ESPnEqG2JhJXGCNd6pAWp6.
RESTE : découper la planche d'icônes à son arrivée et la brancher (`REGLES.monde.fenetres.icones`) ; expressions de
J.M. et des tenues ; buste du joueur qui change d'expression.

Corentin (9 décembre, personnages qui se déplacent, QCM) : tout le monde bouge ; zone selon le type (gardien : toute
la largeur du pont ; Île des Lutteurs : 4 m ; Malik : son tapis ; autres : 2 m dehors, 1 m dedans) ; le personnage
s'arrête et regarde le joueur qui approche. CODÉ, étape 1 (src/moteur/pnj.ts, tests/pnj.test.ts, branché dans
src/monde/scene.ts ; la barrière d'un gardien ne bouge pas, seul son corps marche). RESTE (plans à valider) : le
rival qui apparaît là où il y a du nouveau ; le personnage d'événement qui court d'île en île.
À SAVOIR : le robot complet (`node outils/apercu-jeu/essai.mjs` sans SCENES=1) s'arrête dès le départ sur la fenêtre
« Qui es-tu, Coach ? » (déjà le cas avant la promenade) ; l'essai par scènes (SCENES=1 LUTTEURS=1) passe sans défaut.

Corentin (9 décembre, QCM rival et personnage d'événement) : aperçu en ligne mis à jour avec la promenade.
- Rival : un seul personnage, nouveau (nom et portrait à créer, fiche de prompt à préparer). Il apparaît devant une
  nouveauté, défie le joueur, et reste là si le joueur perd ; à la nouveauté suivante, il se déplace devant elle.
- Personnage d'événement : battu sur une île, il file sur la suivante ; en attendant, il court sur l'île en faisant
  son tour complet (il peut changer de sens ou se reposer de temps en temps).
- Essai : un événement fictif dans une scène de l'aperçu (rien dans le vrai calendrier).
NON CODÉ : plan présenté à Corentin, accord attendu.

Corentin (9 décembre, QCM suite) : nouveautés du Rival pour commencer = une île débloquée, un événement qui démarre ;
récompense = pièces + un objet ; ordre = Rival puis personnage d'événement. RIVAL CODÉ (src/moteur/rival.ts,
tests/rival.test.ts, scènes d'essai `rival` et `rival-evenement`). RESTE : son nom, son portrait et ses expressions
(fiche de prompt à préparer), sa carte (il emprunte `classique-axel` sous le nom « Le Rival ») ; le mot « rival »
désigne aussi les cinq adversaires de la semaine de l'Île des Lutteurs : à clarifier avec Corentin.

PERSONNAGE D'ÉVÉNEMENT CODÉ (9 décembre) : src/moteur/coureur.ts (la quête), src/moteur/pnj.ts (le tour de l'île),
tests/coureur.test.ts et tests/pnj.test.ts, scènes d'essai `coureur`, `coureur-defi`, `coureur-dernier`. Événement
FICTIF « Entraînement extrême » : rien ne le lance dans le vrai jeu (aucun code ne crée `collection.coureur` hors des
scènes de l'aperçu). RESTE, à décider avec Corentin avant un vrai événement : son nom, son portrait, sa carte et ses
actions (nouvelles ou recyclées), la vraie récompense de la quête cachée, les dates, et ce qui se passe si une île
de sa course n'est pas encore ouverte au joueur. Dans l'aperçu, une fois une scène du Coureur ouverte, il reste dans
la partie fictive jusqu'à la scène « Repartir d'une partie fictive neuve ».

Corentin (9 décembre, QCM) : aperçu à mettre à jour ; 3 noms et 3 looks à lui proposer pour le Rival ; les cinq
adversaires de l'Île des Lutteurs ne s'appellent plus « rivaux » mais « lutteurs » (fait : textes de l'île, du
panneau et de fin de combat). « Rival » est réservé au nouveau personnage.

Corentin (9 décembre, QCM) : le Rival s'appelle Enzo Varga, le prodige (jeune surdoué arrogant, cheveux noirs plaqués
en arrière, veste de survêtement violette et or, sourire en coin). Nom mis dans le jeu (`REGLES.rivalMonde.nom`).
Page de prompts : lot `monde-rival.json` (fiche 4 vues + 2 planches d'expressions),
https://claude.ai/artifact/9CJwZ9xSxFbNjy45VPurj8. Aperçu en ligne à jour avec le Rival et le Coureur (version
1796795827-6a6d, avant le nom d'Enzo). RESTE : importer ses images à leur arrivée (visage, expressions,
`EXPRESSIONS_MONDE`, VISAGES des cinq `rival-*`), sa propre carte de combat.

Corentin (9 décembre, message « Système de combat — mes changements ») :
- Sa liste de changements de combat est rangée telle quelle dans docs/monde-ouvert/combat-changements-2026-12-09.md,
  avec 12 points à trancher. RIEN N'EST CODÉ : QCM d'abord, puis règle par règle avec tests et équilibrage.
- Zoom : « légèrement trop zoomé dans l'ensemble », la taille du personnage par rapport au décor lui plaît. FAIT :
  caméra reculée de 15 % (recul 15, hauteur 19,6, même angle), ce qui vaut pour tous les zooms (près d'un élément,
  loin de tout, salle, dialogue).
- Reliefs sur les îles, et formes inspirées des Caraïbes (Île principale = Saint-Barthélemy) : NON CODÉ, plan à
  valider. La planche des 16 icônes est arrivée sur generations-chrome (generations/monde-icones/planche.png) : à
  découper et brancher.

Corentin (9 décembre, QCM îles, reliefs, combat) :
- Aperçu en ligne mis à jour (zoom arrière, Enzo Varga), version 1796796652-179d.
- Formes des îles : maquette vue du dessus à valider avant de coder, en s'inspirant aussi du relief des vraies îles.
  Modèles : Île principale = Saint-Barthélemy ; Montagne = Saba ; Compétition = Martinique ; Sociale = Marie-Galante ;
  Sable = Anguilla ; Lutteurs = Guadeloupe ; Événement = un îlet type Pinel. Bâtiments et personnages : replacés sur
  la maquette (à valider).
- Reliefs : d'abord le code (hauteur du sol, pentes, personnage qui monte et descend), les modèles 3D ensuite.
  Style retenu : collines + sommets (des sommets et falaises où on ne marche pas, qui dessinent des passages).
- Combat : les 12 réponses sont dans combat-changements-2026-12-09.md. Tricotage : « les deux ensemble » (nouvelle
  action feinte coût 2, deux réussites d'affilée = 1 point puis coût +1, remis à 2 à chaque période ; ET après un
  Tricotage réussi la Sortie de zone coûte 1 de moins, raté elle coûte 3, et le tricoteur perd 2, 5 puis 10
  d'endurance à chaque réussite).
- ORDRE : les îles avant le combat ; le combat ensuite, par lots, avec mesure d'équilibre.

Maquettes des îles (9 décembre) : page https://claude.ai/artifact/Aqnv5YJXx3wJExVYLXaMM9 (outil
outils/maquette-iles : iles.json + construire.py). Corentin coche « Cette île me va » ou écrit ses remarques, puis
colle le texte « Copier mes remarques ». RIEN N'EST CODÉ pour les formes ni le relief : attendre sa validation.
Ensuite : 1) relief dans le moteur (hauteur du sol, collines, sommets à contourner, contour de l'île à la place du
cercle), 2) scène 3D (sol en relief, personnage qui monte et descend), 3) bâtiments replacés, 4) modèles 3D.

Icônes du monde (9 décembre) : planche reçue (generations-chrome, generations/monde-icones/planche.png), découpée
par outils/importer_icones_monde.py en 16 icônes `public/ui/icones/monde-<nom>.webp`, branchées dans
`REGLES.monde.fenetres.icones` (panneau, lettres, navette et bateaux, ponts, carte au Port, casier, tenue, enclume,
école, miroir, photo, carnet, journal). Le ticket de bateau montre maintenant son icône. Pas encore utilisées :
calendrier, micro (J.M.), sifflet (arbitre).

Corentin (9 décembre, « Maquettes des îles — mes remarques ») : LES SEPT ÎLES SONT VALIDÉES (formes, reliefs, places).
Ajouts demandés :
- Île principale, vers Grand Fond : une petite maison, celle de Corentin (c'est là qu'il habite), clin d'œil aux
  joueurs. On y retrouve Corentin, le créateur du jeu, qui raconte quelques anecdotes sur sa carrière. Première
  anecdote donnée : « Wrestling Around The World », en 2014 : un tour du monde pour découvrir les luttes
  traditionnelles, avec une équipe de 15 jeunes lutteurs français, David le coach et François le vice-président.
- Île principale : un bunker caché sous un rocher-cocotier, qui tombe au sol quand le joueur a fini le mode histoire.
  Pour l'instant on entre dans le bunker, où Coco annonce « C'est en cours de construction ! Bravo et félicitations
  pour ton parcours, merci de faire partie de la team », et donne des récompenses : 2 boosters épiques et la carte
  créateur Cocoach.
- Les arbres de chaque île doivent être des Caraïbes : palmiers, cocotiers, cactus, tamariniers.
Images d'Enzo Varga arrivées sur generations-chrome (fiche, 2 planches d'expressions).

## Relief des îles — étape 1 : les règles (09/12/2026)
- `src/moteur/relief.ts` : contour de l'île (à la place du cercle), hauteur du sol (collines 2,2 ; sommets 9, pente douce), sommets à contourner (cœur = 60 % de l'ellipse), personnage ramené sur la terre à la marge du rivage. Chiffres : `REGLES.monde.relief`.
- `tests/relief.test.ts` (10) : vérifie aussi les 7 maquettes (`outils/maquette-iles/iles.json`) : tout est sur la terre et hors des sommets.
- Pas encore branché dans le jeu : étape 2 = Île principale (sol en relief, bâtiments replacés, ponts, circuit du Coureur).
- Enzo Varga : buste et 12 expressions importés (`public/createurs/rival/`), bulle violet et or.

## Relief des îles — étape 2 : l'Île principale branchée (09/12/2026)
- Réponses de Corentin (QCM) : île en grand (environ 90 de long), **Corentin de la maison = Cocoach** (rien à dessiner), récompense du bunker **une seule fois**, anecdotes : je rédige, il corrige.
- `src/monde/terrains.ts` (forme de Saint-Barthélemy), `Lieu.terrain`, `bordDe(lieu)` pour les déplacements, `circuitDe(id, lieu)` (tour qui longe la côte, étapes poussées hors des maisons), arbres des Caraïbes (`decorDuLieu`, `Decor.essence`).
- Écarts avec la maquette d'origine, reportés dans `iles.json` (un test compare jeu et maquette) : plateau du club agrandi (0, 6, 13 × 10, dessus plat à 70 %) pour porter le club et la place ; Forge en (14, 4) (la baie du sud passait trop près) ; Vestiaire en (-12, 0) ; Boutique en (-16.5, 6) ; Kiosque en (-8.5, 8.6) ; Port en (-27.5, 3) sur la côte sud de la rade ; ponts reculés jusqu'à avoir leur entrée sur la terre.
- Un petit sommet est moins haut (hauteur × demi-largeur / 6) : le Morne du sud ne fait plus l'aiguille.
- Scène : sol = plage (contour + 2,6) et herbe (contour − 0,5) extrudées, une bosse modelée par relief, chemins pavés en rubans qui suivent le sol (village seulement), soubassement de pierre sous les maisons en pente.
- Reste : les six autres îles (même méthode, une par une) ; maison de Corentin à Grand Fond ; bunker caché ; chemins vers le port et les ponts ; page des maquettes à republier (plateau et positions à jour).

## Maison de Corentin et bunker caché (09/12/2026)
- `src/moteur/corentin.ts`, `REGLES.corentin`, sauvegarde `corentin`, `tests/corentin.test.ts` (7).
- Maison en (22, 7.6) à Grand Fond, salle `corentin`, personnage `corentin-createur` (visage de Cocoach).
- Bunker en (37, -12.5), derrière le Morne de l'est : `bunker-rocher` avant la fin de l'histoire, `bunker` après (la page cache l'un ou l'autre, `bunkerACacher`) ; salle `bunker`, personnage `bunker-coco`.
- Choix pris sans question, à confirmer par Corentin : carte = `classique-cocoach` ; si déjà possédée, une légendaire à la place ; pas de signe d'alerte sur le bunker (il reste caché).
- Corrigé au passage : sur une île, un élément caché (Rival parti, Coureur absent, bateau des événements absent) était quand même dessiné.
- Scènes d'essai : `corentin`, `bunker-rocher`, `bunker`, `bunker-coco`.

## Réponses de Corentin et finitions de l'Île principale (09/12/2026)
- Aperçu en ligne mis à jour (version 1796800725-7f9f) avec l'île en relief.
- Bunker : **un mot de fin d'histoire** (pas de signe d'alerte) : `REGLES.corentin.bunker.motFin` sous le titre du Mode histoire terminé, et Quentin le répète (`indiceBunker`).
- Carte de Coco : Corentin veut **une carte exclusive au bunker**. En attendant son illustration, la carte Classique de Cocoach reste en place (provisoire). À faire : page de prompts, puis la carte (nom, rareté, chiffres : QCM).
- Suite choisie : **peaufiner l'Île principale** avant les autres îles.
- Fait : `CHEMINS` (src/monde/ile-principale.ts, `Lieu.chemins`) vers le port, les ponts et les maisons ; arbres plus nombreux, écartés des chemins ; palmes d'un arbre fondues en un seul volume ; Boutique en (-16.5, 7.5) pour laisser passer le chemin de l'ouest ; Port en (-28, 1.4), Navette (-25.1, 4), bateau des événements (-30.4, 6.4), ponton et grand bateau dans l'axe ; tour de l'île tracé dans `REGLES.monde.pnj.tour.circuits.ile` (il contourne le Port par le nord).

## Les 3 cartes « Secret » de Cocoach (Corentin, 09/12/2026)
- Corentin veut les **3 thèmes** proposés : « Coco dans le bunker », « Coco bâtisseur », « Coco tour du monde ».
- **Nouvelle rareté, la plus rare : « Secret »** (en anglais), avec **un cadre différent pour chacune des 3 cartes**, le plus beau du jeu, en lien avec la carte.
- **Une par secret** : bunker → « Coco dans le bunker » ; maison de Corentin, toutes les anecdotes écoutées → « Coco tour du monde » ; « Coco bâtisseur » plus tard (quand le bunker aura du contenu).
- **Un peu plus fortes que Champion du Monde**, **un style de combat par carte** : à proposer à Corentin (plan + QCM) puis équilibrage, avant de coder.
- Prompts : lot `outils/pieces-a-joindre/lots/secret-cocoach.json`, page https://claude.ai/artifact/CD1W6DiD7uygKghSyg4fLz (3 illustrations, 3 cadres).
- En attendant : le bunker donne toujours la carte Classique de Cocoach (provisoire).
- Aperçu en ligne : version 1796801364-db28 (chemins, port, indice du bunker).

## Île Montagne en relief (09/12/2026)
- `TERRAINS.montagne` (Saba) ; `Bosse.haut` : une hauteur propre (le volcan : 16 m). Plus de tracé à la main pour son tour de l'île : il est calculé le long de la côte.
- Chemin en anneau (`CHEMINS_MONTAGNE`, calculé à 5 m du rivage) et bout de chemin depuis le pont ; les chemins sont dessinés pour toute île en relief.
- Éléments replacés d'après la maquette : pont (2, 26), navette (10.5, 24), boîte aux lettres (-4.5, 17), panneau (6.5, 18.5), Yalouz (-10, 13), Yanis (8, 14), Rival (-3.5, 20.5), Coureur (24, 0).
- Arbres : écart minimal de 3,2 m entre deux arbres, rien à moins de 2,6 m du rivage ni à moins de 2 m du cœur d'un sommet (sinon le joueur pouvait se retrouver poussé dans un arbre).

## Île Compétition en relief (09/12/2026)
- `TERRAINS.competition` (Martinique) : île en longueur, le Volcan et les Pitons au nord (on passe entre les deux), la presqu'île à l'est.
- Lieux replacés d'après la maquette : pont (8, 37.5) à la pointe sud, navette (2.5, 31.5), boîte aux lettres (11, 29), Salle des tournois (10, 0) avec J.M. et l'arbitre devant, Village de la Saison (-4.5, -5), Stade du Championnat (7, -23), Tour du Classement (19.5, -22, réduite à 4 × 4 pour tenir sur la presqu'île). Rival (5, 27), Coureur (16, 12).
- Chemins (`CHEMINS_COMPETITION`) : un chemin remonte l'île du pont au Stade, avec un bout vers la navette, la Saison et la Tour.
- Tour du Coureur : tracé à la main (`circuits.competition`) à partir du tour calculé : il ne s'engage pas sur la presqu'île (trop étroite, il y faisait des allers-retours) et passe entre le Village de la Saison et la côte.
- Tests : le temps laissé au Coureur pour boucler suit la longueur du tour ; « tout est sur la terre ferme » regarde la vraie forme des îles en relief.

## Îles Sociale, du Sable et des Lutteurs en relief (09/12/2026)
Corentin : « Les 3, applique-toi et fais en sorte de placer les bâtiments pour donner vie aux îles et un intérêt à les explorer. »
- **Sociale** (Marie-Galante) : pont au sud, le Tapis des amis et le Café se font face au centre, la Scène des Créateurs sur le plateau du nord ; la falaise ferme la côte nord (le Coureur passe derrière, tracé `circuits.sociale`).
- **Sable** (Anguilla) : pont au milieu de la côte sud, navette à l'ouest, panneau et Christophe au centre, à l'est du Rocher ; le chemin file vers l'est jusqu'au chantier de l'arène puis la pointe. Que des cocotiers (et des cactus au pied du Rocher).
- **Lutteurs** (Guadeloupe) : la navette arrive au passage entre les deux ailes ; J.M. à l'entrée de l'aile est, les cinq lutteurs dispersés autour d'un chemin en boucle ; l'aile ouest est la montagne : le col, puis un chemin qui contourne le volcan jusqu'à la source chaude.
- **Curiosités** (nouveau, premier jet des textes à faire relire par Corentin) : deux panneaux à lire par île, au bout d'un chemin — l'arbre à palabres et le point de vue (Sociale), le chantier de l'arène et la pointe (Sable), le point de vue du col et la source chaude (Lutteurs). Fonction `panneau()` de `src/monde/lieux.ts` ; un identifiant qui finit par `-panneau` est dessiné en panneau de bois.
- **Cocotiers de plage** (toutes les îles en relief) : plantés sur le sable, à 1,3 m après le bord de la terre, un tous les 6,5 m (un sur quatre manque), aucun à moins de 4,5 m d'un élément. Le joueur ne peut pas les toucher (`REGLES.monde.relief.cocotiersPlage`).

## Îlet d'événement en relief (09/12/2026)
- `TERRAINS.evenement` (îlet Pinel) : le bateau accoste sur la plage du sud ; une place pavée avec le tapis du tournoi au centre (`Lieu.place`, nouveau) ; les trois stands en arc au nord (Noël à l'ouest, Nemea au fond entre les deux buttes, Yalouz à l'est) ; le Rocher à l'ouest se contourne.
- Toutes les îles sont maintenant en relief.

## Programme de la nuit du 9 au 10 décembre (QCM, réponses de Corentin)
- Aperçu en ligne : mis à jour avec les îles Sociale, du Sable et des Lutteurs. Curiosités : « Bonne idée, garde-les ».
- « Je vais dormir, lance tout ce que tu peux lancer » : **îlet d'événement puis toute la refonte du combat**, lot par lot, avec tests et équilibrage.
- **Tricotage et Fuite stratégique : pour tous les lutteurs** (actions de base).
- **Équilibrage : Claude ajuste les chiffres des cartes et montre l'avant/après.**
- **Règle ambiguë : choix le plus logique, noté dans une liste « à confirmer »** (`docs/monde-ouvert/combat-a-confirmer.md`).
- Cartes Secret de Cocoach : styles et chiffres **après** la refonte du combat.

## Refonte du combat codée (nuit du 9 au 10 décembre 2026)
- Toute la liste de Corentin (`combat-changements-2026-12-09.md`) est dans le moteur (`src/moteur/combat.ts`, chiffres dans `REGLES` de `config.ts`), avec un test par règle (`tests/refonte-combat.test.ts`). Résumé des règles : cahier des charges, « Refonte du combat (09/12/2026) ».
- Choix pris sur les règles ambiguës : `combat-a-confirmer.md` (35 lignes, à relire avec Corentin).
- Deux actions pour tous (`ACTIONS_POUR_TOUS`) : Tricotage et Fuite stratégique ; `actionsJouables` les ajoute aux 4 de la carte, `actionsHorsFuite` sert à l'ordinateur (il ne fuit jamais).
- Actions bloquées au tour suivant : champ `interdit` du lutteur (actions, familles, ou « seulement ces familles »), posé par l'action adverse, valable un tour.
- Écran de combat : boutons Tricotage et Fuite sous les 4 actions, pastille « 🚫 Bloquée », compte des fuites.
- Ordinateur fort réglé (habitudes 0,5 ; feinte 3). Endurances des 120 lutteurs et des Champions recalées par simulation ; défis du jour recalés.
- **À la publication** : le combat en ligne oppose deux téléphones qui rejouent le même combat ; les deux doivent avoir les nouvelles règles (elles arrivent ensemble à la publication du soir). Rien à changer côté serveur (il ne joue pas le combat).

## Rendu du monde : consignes de Corentin (10/12/2026) — à faire, plan en attente de son accord
- **Éléments 3D à générer** : bâtiments et objets avec de jolis détails, si possible **plus détaillés que les personnages** générés ; pour le décor (arbres, rochers…), trouver l'équilibre pour un rendu à la hauteur du jeu.
- **Contours** : arrondir les angles des îles, du sable et des autres zones encore faites de lignes droites (sauf si la génération 3D Higgsfield le fait).
- **Marcher sur le sable** : le joueur n'est plus arrêté au bord de l'herbe ; la limite est au bord de l'eau, il peut y mettre les pieds.
- **Mer vivante** : poissons, bulles et vagues animés, visibles par le joueur.
- **Lumière et ombres** : le soleil suit l'heure du téléphone ; 3 ambiances (jour, nuit, matin / fin de journée).
- **Réponses de Corentin (QCM, 10/12)** : ordre = sable et eau, contours arrondis, lumière selon l'heure, mer vivante ; dans l'eau **jusqu'aux chevilles** ; contours **arrondis maintenant** ; heures **fixes** : matin 6 h–9 h, jour 9 h–18 h, fin de journée 18 h–21 h, nuit 21 h–6 h, passage en douceur.
- **Étape 1 faite (sable et eau)** : `pentePlage`, `hauteurMarche`, `limitePlage` (`src/moteur/relief.ts`), chiffres `REGLES.monde.relief.plage` ; le ruban de sable en pente est dessiné dans `solEnRelief` (`src/monde/scene.ts`). Restent les étapes 2, 3 et 4.
- **Étape 2 faite (contours arrondis)** : `arrondir` (`src/moteur/relief.ts`), appliqué aux contours (`TERRAINS`, le tracé de la maquette reste dans `trace`) et aux chemins pavés (`courbes`, `src/monde/lieux.ts`). Les arbres laissent aussi libre le tracé à la main du tour d'île.

## Nouvelles demandes de Corentin (10/12/2026, après l'étape 1) — plan à valider
- **Sections au design du monde ouvert** (c'est l'étape C de la refonte) : après un choix, plus de renvoi vers les pages « basiques » de l'ancien jeu. Les anciennes sections, onglets et pages à liste sont adaptés ou remplacés pour s'intégrer à l'écran du monde, comme l'ouverture d'un booster (écran verrouillé tant qu'on est dans la fenêtre). Chaque élément garde son fonctionnement. Si une section est floue : demander à Corentin et décomposer.
- **Icône du moment de la journée** (matin, jour, soir, nuit), avec une petite animation à chaque changement de créneau.
- **Ombres** : proposer une carte générale avec la position des îles ; sur chaque île, l'ombre et son orientation dépendent du créneau, ajustées selon la montée ou la descente du soleil. Repères : nord, sud, est, ouest de chaque île, date et heure du téléphone.
- **Réponses de Corentin (2e QCM, 10/12)** : inventaire des sections d'abord, puis la lumière ; ombres montrées directement dans le jeu ; **vrai soleil selon la date, et une journée du jeu = 4 h réelles** ; aperçu en ligne mis à jour.
- **Inventaire de l'étape C fait** : `etape-c-inventaire.md` (22 sections, méthode proposée, à valider).
- **Étape 3 faite (lumière)** : `src/moteur/ciel.ts` (`cielDe`, `heureDuJeu`, créneaux), `REGLES.monde.ciel` ; dans la scène, `reglerCiel` (toutes les demi-secondes) règle le soleil ou la lune, les ombres, le ciel et la brume ; pastille `.monde-ciel`. Pour les essais : `window.__monde.heure(date)` fige le ciel. Reste l'étape 4 (mer vivante), puis l'étape C.
- **Étape 4 faite (mer vivante)** : `src/moteur/mer.ts` (`bancsDePoissons`, `poissonDuBanc`, `sourcesDeBulles`, `bulle`, `vague`), `REGLES.monde.mer` ; dans la scène, `construireMer` et `animerMer`. Les 4 étapes du rendu sont faites ; reste l'étape C (sections au design du monde), méthode à valider par Corentin.
- **Étape C, cadre retenu (QCM du 10/12, sur 2 maquettes)** : **A, le présentoir** — le monde s'assombrit derrière, un seul élément en grand au centre, on glisse pour passer au suivant, prix dessous, pastilles ; les textes longs sont **derrière un bouton « ? »**. Première section : la Boutique des boosters.
- **Étape C, première section faite** : `fenetrePresentoir` (générique : titre, articles, pastilles, aide) et `fenetrePresentoirBoosters` dans `src/page/ecrans/monde.ts` ; règles `src/moteur/presentoir.ts` ; styles `.monde-presentoir`, `.mp-*` ; le choix « Boosters » de la Boutique a l'action `boosters` (plus `ecran`). Pour une nouvelle section : fabriquer ses articles et appeler `fenetrePresentoir`.
- **QCM du 10/12 (après le présentoir des Boosters)** : modèle validé, on continue ; ordre choisi par Corentin : reste de la Boutique, Collection et équipe, Forge et Club, Quêtes et Pass. Aperçu en ligne mis à jour avec le présentoir.
- **Présentoirs Champions, Buffs, Offres du jour (10/12)** : même modèle que les Boosters, un fichier commun (`src/page/ecrans/presentoirs.ts`). Restent à la Boutique : Objets de lutteur, Pièces (euros, coupé dans l'aperçu), Mercato, stands d'événement. Défaut ancien vu par le robot, non traité : deux forains côte à côte (« mauvais nom »).
- **Reste de la Boutique en présentoirs (10/12)** : Objets, stands d'événement (Nemea, édition limitée, Yalouz, Marché de Noël en jetons), Pièces (fermé : « Bientôt disponible ») et Mercato en deux étapes avec confirmation. Le présentoir sait maintenant : une autre monnaie que les pièces, un bouton sans prix (étape), une question avant de faire, un rayon vide (une phrase). Plus aucun choix du monde n'ouvre `#boutique`. Suite prévue : Collection et équipe, Forge et Club, Quêtes et Pass.
- **QCM du 10/12 (forains)** : « une seule fenêtre à deux, et dans les dialogues la bulle affiche les deux personnes, une à droite, une à gauche ». Fait : duo « Marwan et Johnny » (`REGLES.monde.duos`, `duoDe`). Le « mauvais nom » du robot venait en fait du rôle séparé du nom (« Marwan, le forain » → « Marwan »), pas d'une fenêtre qui s'ouvrait pour le voisin. Aperçu en ligne : « pas maintenant » (reste à la version avec le présentoir des Boosters).

- **QCM du 10/12 (Collection et équipe, sur 4 maquettes)** : Mon équipe = **« Le tapis »** (les 5 lutteurs autour du tapis, coach dessous, bonus en pastilles, équipes 1 à 5 en onglets ; on touche un lutteur pour le voir ou le remplacer). Ma collection = **présentoir à ruban** en affichage principal (une carte en grand, ruban de petites cartes en bas, filtres en haut) **+ un petit bouton « classeur »** qui affiche la collection en classeur (9 cartes par page, on tourne les pages). Fiche d’une carte : **à refaire tout de suite**, maquette d’abord. Consigne générale : si le présentoir ne se prête pas à une section, proposer une ou deux autres idées en maquette avant de coder.
- **Tapis de l'équipe fait (10/12)** : `tapis-equipe.ts` (dessin), `fenetreEquipe` (monde.ts), présentoir « equipe-choix » à ruban et filtres. La fiche d'une carte s'ouvre encore dans l'ancienne fenêtre (elle sait maintenant redessiner le monde au lieu de l'ancienne page) : à refaire, maquette d'abord. Reste : Ma collection (présentoir à ruban + bouton classeur), Casiers du Vestiaire.

- **QCM du 10/12 (fiche et aperçu)** : fiche d’une carte = **idée 2 « La carte équipée »** (la carte au centre, ses 4 emplacements d’objets autour, le buff en pastille, les boutons dessous). Tapis de l’équipe validé tel quel. Aperçu en ligne : mise à jour acceptée (Boutique en présentoirs, forains à deux, tapis de l’équipe).
- **Fait le 10/12** : fiche « carte équipée » (commit c27fdfa8) ; Ma collection en présentoir à ruban + bouton classeur (9 cartes par page). Robot du Club : le défaut « fenêtre loin de tout » vient du point d'éloignement du robot (à côté de Malik), pas du jeu ; à régler dans le robot.
- **QCM du 10/12 (Club, outils, aperçu)** : Club = « un mélange des deux » (le mur des places en écran principal, le chemin du club derrière « Paliers »). Outils de l'ancienne page Collection (mes objets, code créateur, cartes des amis, habiller un style) : réponse de Corentin, mot pour mot : « Chacun a sa place et sur une île, on ne peut pas accéder, placer un casier pour y avoir accès ». Lecture de Claude (à confirmer avant de coder) : chaque outil va à l'endroit qui lui correspond ; si cet endroit est sur une île où le joueur ne peut pas aller, un casier y donne accès ailleurs. Aperçu en ligne : mis à jour (collection, fiche, Forge).
- **QCM du 10/12 (Quêtes, Pass, outils)** : Quêtes = idée 1 « le tableau d'affiches » (fait). Pass = « un mélange des deux » : le chemin du pass en écran principal (Gratuit à gauche, Pass à droite), et toucher un palier l'ouvre en grand comme un présentoir (fait le 10/12 : chemin par pages de 6 paliers, onglet « Quêtes du pass », « Tout prendre », « Débloquer le pass » avec des pièces ; palier en grand avec « Récupérer » et le ruban des paliers). Outils de l'ancienne Collection : lecture confirmée par Corentin (« Oui, c'est ça ») : chaque outil à son endroit (objets à la Forge, code créateur à la Scène des Créateurs, cartes des amis au Tapis des amis) ; si cet endroit est sur une île que le joueur n'a pas encore ouverte, un casier du Vestiaire y donne accès en attendant.
- **QCM du 10/12 (outils, suite)** : aperçu en ligne mis à jour (Club, Quêtes, Pass). Objets = « un râtelier à part » dans la Forge ; code créateur = « un personnage devant la Scène » (lequel : à demander) ; cartes des amis = « un mur de cartes » à côté du Tapis ; casier = « un seul casier » (le Casier des îles). Faits le 10/12, sauf le personnage. Suite demandée : « fais les deux » (outils, puis Profil, Classement, Café en maquettes avec les questions).
- **QCM du 10/12 (Maman de Coco, objets à collectionner, partage, tests)** :
  - La Maman de Coco (personnage de la semaine, humour : elle range le bazar de son fils) se tient près de la
    **Maison de Corentin**. Chaque jour, une quête : retrouver un des 7 objets perdus de Coco (corde à sauter,
    casque, écouteurs, chaussures de lutte, chapeau de paille, maillot de la salle d'entraînement, lunettes
    connectées pour filmer ses séances). **4 cachettes en tout par objet** dans l'archipel (le maillot près d'une
    zone d'entraînement, de combat ou de la plage…). On le ramasse (Sac), on le lui rapporte : **pièces + une copie
    de l'objet en collection**.
  - Objets à collectionner, sans effet : Sac de 5 objets au plus ; au-delà, ils vont tout seuls au **coffre-fort de
    la Maison du lutteur**. Des petits objets cachés (easter eggs) ; un **nouveau brocanteur** échange la collection
    complète contre **les 4 objets de niveau III** ; seul le **contenu du sac** repart à zéro (c'est lui qu'on échange).
  - Partage : lien public de l'aperçu (Corentin le fait, bouton Partager) + fiche `POUR-LES-IA.md` (faite).
  - Tests : aucun fichier retiré (l'autre discussion en a besoin) ; `npm run test:monde` sans les 2 tests de l'ancien
    jeu (fait). Ordre : partage et tests d'abord (faits), puis Maman de Coco, easter eggs et brocanteur, nouveau
    casier (autre modèle que le n° 13), page de personnages façon Pokémon.
  - Maquettes : Profil = **mélange** (licence en haut, vitrine des trophées dessous) ; Classement = **mélange**
    (étages de la Tour en écran principal, podium derrière « Classements de la semaine ») ; Café = **les tables du
    café** ; personnage devant la Scène des Créateurs (code créateur) = **Cocoach**.

## Maman de Coco et objets à collectionner (QCM du 10/12/2026, réponses de Corentin)
- Lieu : près de la **Maison de Corentin**. Cachettes : **4 en tout par objet**. Récompense : **pièces + l'objet en collection**.
- Sac de 5 objets, surplus au coffre-fort de la Maison du lutteur. Marchand : **un nouveau brocanteur**.
- Brocanteur (à coder) : « La collection complète donne les quatre objets de niveau trois, seul le sac à dos repart à zéro
  au niveau des objets, c'est ça qu'on échange ».
- Confirmé par Corentin (QCM du 10/12) : 40 pièces par objet rendu, booster Épique pour la semaine complète.
- Brocanteur : **il se déplace**, un lieu différent chaque semaine (QCM du 10/12).

## Trois nouveaux chantiers demandés par Corentin (09/12/2026) — à faire après l'en-cours
Ordre choisi (QCM) : **finir d'abord l'en-cours** (Maman de Coco avec le visage de sa maman, brocanteur avec son frère
Ludo, objets cachés), puis ces trois chantiers. Un plan court avant chacun.

### 1. Types de carte
- Chaque lutteur a un **type** (Lutte libre, Gréco-romaine, Lutte féminine, Beach Wrestling) et un **sous-type**
  (Explosif, Défensif, Stratégique, Technique, Contrôle). En combat, un type face à un autre donne un bonus ou un malus.
- QCM : sous-types **en boucle, effet marqué (environ 20 %)** ; chaque sous-type en domine un et en craint un.
- QCM : remplir les types par **les deux** moyens : une partie des 120 lutteurs passe en Gréco (répartition à proposer
  à Corentin), et de nouvelles cartes pour le reste. Déjà là : deux féminines (Jo et Améline) ; les cartes Beach ont
  été créées dans une autre discussion.
- Proposition de Claude, à valider : les types servent aussi de **bonus d'équipe** (plusieurs lutteurs du même type),
  pour pousser à collectionner.
- Repères trouvés : Pokémon TCG Pocket (faiblesse = +20 fixe, boucle simple), Fire Emblem Heroes (triangle à ±20 %,
  cartes neutres), EA FC Ultimate Team (bonus d'équipe sans malus). Mise en garde : un avantage trop fort rend le
  combat joué d'avance ; à vérifier par simulation (skill /equilibrage).

### 2. Île Casino
- **Mise de côté (Corentin, 09/12/2026)** : à développer seulement quand le jeu sera jouable en 3D avec ses personnages et ses décors.
- Un grand casino : un couloir, quatre salles. Jamais d'argent réel ; récompenses en pièces ou en objets.
  1. **Blackjack** : on entre avec des jetons offerts ; récompense quand on multiplie sa mise par 5, 10, puis 20.
  2. **Paires** : 20 cartes face cachée ; tout retourner = un palier ; 3 paliers = une récompense.
  3. **Rouge ou noir** : le croupier tire une carte ; 3 victoires d'affilée = une récompense.
  4. **QCM** sur le jeu, la lutte et la vie de Cocoach : 5 bonnes réponses = une série validée et un cadeau.
- Les jetons s'échangent contre des pièces, **sauf la mise de départ offerte**. QCM : jetons **offerts chaque jour,
  jamais achetables**.
- Un croupier par salle (images à générer : prompts via une page « Pièces à joindre »).
- Tout est construit, mais l'île reste **fermée** : seuls les profils vérifiés par Corentin (amis avec lui) y entrent.

### 3. Papa de Coco
- Toujours une caméra sur lui. Il apparaît après un grand accomplissement (fin de carrière, fin de saison, fin d'une
  partie du mode histoire) et attend près du dernier lieu du joueur.
- Son dialogue : une anecdote, puis il propose de le retrouver à la Maison de Coco. Anecdotes de Corentin :
  « Je n'ai pas raté une compétition de mon fils depuis ses 5 ans jusqu'à ses 21 ans ! » ; « Je suis son premier fan,
  mais ne lui dis pas, c'est un secret » ; « Le sport c'est bien, mais les études aussi : il faut trouver le bon
  équilibre pour performer dans les deux » ; « Si tu te donnes à fond et que tu vis ton projet, alors tu es sur le bon
  chemin » ; « Comment tu as connu Coco ? » (choix : réseaux / app WBC / dans la vraie vie).
- À la Maison de Coco, après ce premier dialogue : il offre un **booster rare et un objet**.

## Photos de famille pour les personnages (Corentin, 09/12/2026)
- Corentin a envoyé des photos de sa maman (accord donné pour son image) : la Maman de Coco prend son visage.
- Son frère Ludo (accord donné) : il devient le brocanteur.
- Les photos ne vont jamais dans le dépôt : elles sont sur la page « Pièces à joindre » (pièces `@page/`).

## Brocanteur : règle précisée par Corentin (09/12/2026)
- « Contre la collection complète d'objets possédés dans le sac du joueur (le sac doit être rempli, max 10 objets), il
  donne les quatre objets de niveau III ; seuls les objets de collection dans le sac du joueur repartent à zéro. »
- Choix de Claude, à confirmer : les quatre objets sont un par emplacement, tirés au hasard parmi les objets classiques ;
  l'objet de quête ne prend pas de place dans le Sac.
- QCM du 09/12 : les objets cachés **reviennent chaque semaine**. Consigne de Corentin : dans le Sac, différencier
  « objet utilisable » (les objets à 3 niveaux, posés sur un lutteur) et « objet rare » (échange avec le brocanteur,
  souvenirs de la Maman…). Fait : deux listes séparées dans le Sac, et le mot « objet rare » dans tous les textes.

## Refuser ou passer un combat ; boutons du monde ; robot (Corentin, 09/12/2026)
- **Refuser** : petite croix en haut à droite de la bulle des choix de toute fenêtre qui propose un combat. Combat non
  lancé, le joueur n'avance pas (début du pont devant un fantôme). Remplace « impossible à refuser, sans croix ».
- **Passer (victoire)** : bouton provisoire, aperçu d'essai seulement (`combat-passe.ts`), mêmes récompenses qu'une
  victoire. Tant que le mode combat n'a pas son nouveau modèle, on ne lance pas les combats.
- **Boutons du monde** : choix de Corentin parmi trois planches = mélange B + C. En haut à droite, la mini-carte ronde
  (elle ouvre la Carte) avec le jour / la nuit dessus ; en haut à gauche, les informations (lieu, pièces, objectif) ;
  en bas, la barre de boutons sous le pouce (Menus, Sac, Quêtes…).
- **Robot de test** : à accélérer (image légère, attentes sur condition au lieu de pauses fixes, combats passés, photos
  seulement en cas de défaut). Pas de contrôle général avant que le jeu soit plus abouti (modèles 3D intégrés).
- **Robot accéléré, fait (09/12/2026)** : île 20 min → 66 s, maisons 25 à 65 s, essais avec combat 9 à 17 s. Causes
  trouvées : une lecture qui attendait 30 s à chaque élément (la plus grosse), l'image du monde trop lourde sans carte
  graphique (3 → 60 images/s avec l'image légère du robot, `window.__robot`), les combats joués en entier. Les
  personnages se promènent : le robot lit leur place en direct (`window.__porte`). Réglages en tête de `essai.mjs`.

## La Carte en grand (Corentin, 09/12/2026)

- Demande : toucher la carte ouvre l'île entière, avec un recul maximum pour voir tout l'archipel et ses liens.
- Trois planches proposées ; choix : **le style C (Maquette) par défaut**, avec un petit bouton pour passer à A
  (Parchemin) ou B (Hologramme), réglable aussi dans le Profil. Le choix est gardé (`carteStyle` de la sauvegarde).
- Sous le plan de l'île : la liste « À faire », la plus urgente d'abord, avec un bouton **« Y aller »** qui guide le
  joueur (flèche vers l'endroit). Une maison se montre « (à l'intérieur) » : la flèche mène à sa porte.
- Vue Archipel : île ouverte = on y va en la touchant ; île fermée = cadenas et raison. Un quai ouvre cette vue.
- Code : règles dans `src/moteur/carte-monde.ts` (tests `tests/carte-monde.test.ts`), affichage dans
  `src/page/ecrans/carte-monde.ts`, chiffres dans `REGLES.monde.carteGrande`.
- Robot : `VOYAGE=1` contrôle la carte (île, archipel, île fermée, bouton de style, voyages). Son contrôle du retour
  au port lit maintenant la vraie place du port (l'ancienne place codée en dur était fausse).
- À venir : décors de la carte à générer (cadre, papier, illustrations d'îles), par une page « Pièces à joindre ».

## Les images de la Maman de Coco branchées (Corentin, 09/12/2026)

- Son visage et ses 6 expressions (planche arrivée sur `generations-chrome`, découpée par
  `outils/importer_expressions.py maman-coco`) : `public/createurs/maman-coco/expressions/`. Elle a sa couleur de
  bulle (bordeaux) et son portrait dans sa fenêtre.
- Les 2 objets de Coco sans image ont leur icône : chapeau de paille (`objet-chapeau-coco`) et lunettes connectées
  (`objet-lunettes-coco`).
- **Corrigé le soir même (Corentin)** : ce visage ne ressemble pas à sa maman. Le personnage est gardé pour un futur
  PNJ : ses 6 expressions sont rangées dans `public/createurs/voisine/expressions/` (nom de travail « voisine », bulle
  bordeaux), sans personnage posé dans le monde pour l'instant. La Maman de Coco retrouve son petit visage rond en
  attendant sa vraie image.
- Prompts de la maman réécrits d'après ses photos (blonde, cheveux mi-longs ondulés lâchés, peau hâlée, yeux clairs,
  lunettes rondes écaille et vert portées sur le nez ; plus de chignon) : fiches `monde-maman-coco-v2` et
  `expressions-maman-coco-v2` du lot `monde-maman-coco.json`, page mise à jour. Génération à relancer.

## On marche partout sur une île (Corentin, 09/12/2026)

- « Sur les îles le joueur doit pouvoir se déplacer partout, pas de zone bloquée à cause d'un événement (bunker) : il
  faut générer deux versions de l'élément (fermé / ouvert). Le joueur peut donc explorer toute l'île mais comprend
  qu'il y a quelque chose qui devrait changer dans le temps. »
- État du jeu : c'est déjà le cas pour le bunker (rocher au cocotier, puis entrée, au même endroit ; rien n'est fermé
  autour). Règle écrite dans le cahier des charges pour tous les futurs éléments.
- Images : fiches `bunker-ferme` et `bunker-ouvert` ajoutées au lot `monde-carte.json` (groupe « Éléments qui
  changent »), sorties `generations/monde-carte/bunker-ferme.png` et `bunker-ouvert.png`.
- À faire pour chaque nouvel élément lié au temps (bateau des événements, Île Casino, Papa de Coco…) : prévoir ses deux
  versions dès sa création.

## Le Papa de Coco est dans le jeu (Corentin, 10/12/2026)

- QCM : il apparaît après **une carrière terminée ou une saison terminée** (pas après le mode histoire) ; cadeau
  « à chaque accomplissement, 5 anecdotes max, après anecdote tout court » : un cadeau par anecdote, 5 au plus.
- Plan validé par Corentin. Choix de Claude, à confirmer : l'objet offert est un objet de lutteur de niveau I tiré au
  hasard ; les accomplissements d'avant la mise à jour comptent (un joueur qui a déjà fini une carrière le voit venir).
- Code : règles `src/moteur/papa-coco.ts` (tests `tests/papa-coco.test.ts`), chiffres et textes `REGLES.papaCoco`,
  six emplacements (`papa-ile`, `papa-montagne`, `papa-competition`, `papa-sociale`, `papa-sable`, `papa-maison`), la
  page n'en montre qu'un. Sauvegarde : `papaCoco`.
- Sans image pour l'instant (petit visage rond). À décider : son visage (inventé, ou celui du papa de Corentin avec
  son accord et ses photos), puis une fiche sur la page « La famille de Coco ».

## Île principale agrandie en 1,5 (Corentin, 10/12/2026)

- Demande : « augmenter la taille des îles de 1,5 et replacer les bâtiments pour qu'ils soient un peu plus espacés,
  pareil pour les personnages ». Avis de Claude donné avant, accord de Corentin : l'île principale d'abord.
- Fait avec `outils/agrandir-ile.py ile 1.5` (à lancer une seule fois par île) : côte, reliefs, bâtiments,
  personnages, place, départ, chemins, cachettes de la Maman de Coco, objets cachés, maquette. À la main ensuite :
  chaque chemin raccordé à sa porte (deux petites allées ajoutées : École, Maison de Corentin), le pont du Sable
  rapproché de la côte, le tracé du tour du Coureur agrandi (`REGLES.monde.pnj.tour.circuits.ile`).
- Vitesses : marche 3 → 3,6 m/s, course 7,5 → 9,4 m/s (toutes les îles ; les autres îles paraissent donc un peu plus
  rapides en attendant leur agrandissement).
- Robot : son endroit « loin de tout » de l'île est passé à (0, 20) ; il connaît les deux choix du Papa de Coco.
- Reste : les six autres îles, après validation de Corentin sur l'île principale.

## Toto est dans le jeu (Corentin, 10/12/2026)

- Demande de Corentin : son meilleur ami Toto se cache de Coco, dont il a emprunté les chaussures préférées. Trois rencontres sur la même
  île (emprunt, « fin des haricots », duel), une île par semaine, à tour de rôle.
- Réponses de Corentin au QCM : tout se joue sur une île la même semaine ; l'objet à gagner change chaque semaine, du même niveau ; si Toto
  gagne, un petit lot de consolation (30 pièces). Toto est d'accord pour son image (photos sur la page de son lot, jamais dans le dépôt).
- Règles : `src/moteur/toto.ts`, chiffres et textes `REGLES.toto`, sauvegarde `collection.toto`, test `tests/toto.test.ts` (8 règles).
- Cachettes : 3 par île (`toto-<île>-0…2`), à plus de 20 pas les unes des autres, hors du tour du Coureur. La page n'en montre qu'une.
- Pas de signe sur lui (il se cache) : il n'est pas dans les alertes de la mini-carte.
- Simplification : l'objet « tombé au sol » est donné directement à la fin du duel (pas d'objet à ramasser par terre).
- En attente des images (lot `monde-toto.json`) : son visage dans les dialogues, sa fiche 3D, sa carte de lutteur (le duel prend pour
  l'instant la carte modèle `classique-stephan`, à son nom), l'icône des Chaussures de Coco.
- Aperçu : le bouton « Passer (victoire) » marche aussi pour Toto. Robot : il sait le faire fuir (`totoFuite`).

## Caméra de suivi et monde en boule (Corentin, 10/12/2026)
- Choix de Corentin après la maquette (https://claude.ai/artifact/EzGEWMiQfM7S8Z88JJG8Fn) : par défaut caméra C (suivi du dos + doigt
  à droite pour tourner) et monde « petite planète ». Réglage par un objet : la Caméra de Corentin, dans sa maison.
- Règles sans affichage : `src/moteur/camera-suivi.ts` (tests : `tests/camera-suivi.test.ts`). Affichage : `src/monde/scene.ts`
  (`courber` : chaque matière descend ses points selon leur distance au joueur ; les grands aplats sont découpés en petits morceaux).
- Intérieurs : vue de haut, plat. Ponts : « léger » au plus. Les noms et la flèche de guidage suivent la courbure.
- Robot (`essai.mjs`) : par défaut vue de haut et monde plat (le plus rapide). `CAMERA=1` lui fait essayer la caméra de suivi et la
  planète. Essai fait une fois le 10/12 sur l'île principale : 0 défaut, 0 erreur.
- Limites connues : la caméra peut traverser un arbre ou un mur (le lutteur est alors caché) ; pas encore essayé au doigt sur un
  vrai téléphone ; la mini-carte garde le nord en haut.

## Toto : niveau de l'objet (Corentin, 10/12/2026)
- Réponse au QCM : niveau II, et niveau III une semaine sur quatre (`REGLES.toto.objetNiveau`, `objetNiveauRare`, `rareToutesLes`).

## Les six autres îles agrandies en 1,5 (Corentin, 10/12/2026)

- Îles : Montagne, Compétition, Sociale, Sable, Île des Lutteurs, Île d'événement (toutes celles où l'on marche
  dehors). Les ponts et les salles ne changent pas.
- Fait avec `outils/agrandir-ile.py <île> 1.5`, étendu pour ces îles (une seule fois par île) : côte, reliefs,
  chemins, bâtiments, personnages (Toto, Papa de Coco, Rival, Coureur compris), panneaux, départ, cachettes de la
  Maman de Coco, objets cachés, étals du brocanteur, tours du Coureur tracés à la main (Compétition, Sociale),
  maquette (`iles.json`, sans changer sa mise en forme). Les tailles (bâtiments, tapis, hauteur des sommets) restent.
- À la main ensuite, île par île : les bouts de chemins recalés sur les portes (une porte reste à la même distance
  de son bâtiment, alors que le chemin, lui, s'est allongé).
  - Montagne : le bout de chemin du pont ; le chemin en anneau passe de 5 à 7,5 m de la côte (même place sur la carte).
  - Compétition : pont, navette, Salle des tournois, Stade, Tour du Classement, Village de la Saison.
  - Sociale : pont, navette, Tapis des amis, Café, Scène des Créateurs, arbre à palabres, point de vue.
  - Sable : pont, navette, panneau « Lutte sur sable », chantier de l'arène, pointe.
  - Lutteurs : navette, panneau de l'île, boîte aux lettres, point de vue du col, source chaude.
  - Événement : le tapis du tournoi garde sa taille ; les cinq chemins repartent du bord du tapis jusqu'aux portes.
    Les forains restent collés à leur comptoir.
- Robot de l'aperçu : ses repères « loin de tout » de chaque île multipliés aussi (pas relancé dans cette étape).
- Les arbres se replantent tout seuls (plus nombreux, l'île est plus grande). Aucun pont ni quai n'a eu besoin
  d'être rapproché de la côte.
- À regarder à l'écran : chaque île (le rendu n'a pas été vu, seulement les tests) ; la pente du Sommet de l'Île
  Montagne, plus douce (même hauteur, base plus large) ; le tour du Coureur, 1,5 fois plus long à la même vitesse.


## Bêta 2.0 ouverte depuis le profil (Corentin, 10/12/2026)
- Décision de Corentin (QCM) : il lève la règle d'or **pour ce seul point**. Un onglet « Nouveauté » du profil mène à la bêta du monde
  ouvert. Version choisie : « version d'essai séparée » (la même que l'aperçu : partie d'essai, coupée du serveur, achats coupés).
  Qui la voit : l'administrateur seul pour l'instant, qui partage le lien (« un lien secret »). Pas de liste sur le serveur.
- Côté jeu en ligne (branche `claude/blissful-ride-na3loe`, demande de fusion vers main validée par Corentin) : le bloc du profil,
  et `.github/workflows/pages.yml` qui construit `monde-ouvert` avec `BETA=1 node outils/apercu-jeu/construire.mjs` dans `…/beta/`
  à chaque publication du site. Une bêta qui ne se construit pas ne bloque jamais la publication du jeu.
- Côté monde ouvert : `outils/apercu-jeu/rangement.ts`. La bêta est sur le même site que le vrai jeu, donc le même rangement du
  navigateur : avec `BETA=1`, tout ce qu'elle range reçoit le préfixe `beta2:` ; si ce rangement à part ne peut pas être installé,
  elle ne démarre pas. Test : `tests/rangement-beta.test.ts`. Le garde réseau reste en place (aucun autre site joignable).
- La bêta se met à jour quand le site est republié (fusion sur main, ou publication du soir), avec le dernier état de `monde-ouvert`.
- Le reste de la règle d'or ne change pas : pas d'autre modification de main, pas de /publier, rien sur le serveur.

## Toto, nouveau scénario : l'affaire perdue (Corentin, 10/12/2026)
- Demande de Corentin : Toto a emprunté les chaussures de Coco et les a perdues ; le joueur les cherche sur l'île (posées et visibles
  seulement pendant l'événement), les ramasse, retrouve Toto qui cherche ailleurs, puis le rejoint pour un duel où il joue son
  personnage équipé des chaussures. Gagné : il les garde. Perdu : Toto les reprend (pièces seulement). Chaque semaine, un nouvel objet.
- Réponses au QCM : le duel a lieu **au dojo du Club** ; les autres rendez-vous (plage, carrière, combat classé non compté) : plus tard.
- Fait : `EtatToto.etape` (0 trouvé, 1 on cherche, 2 ramassée, 3 duel au dojo) remplace `rencontres` (une ancienne sauvegarde reprend
  la semaine au début). Les trois cachettes d'une île servent à tour de rôle : Toto, l'affaire (`toto-objet-<île>-<k>`), Toto qui cherche.
  `toto-dojo` : sa place dans la Maison du club. `defJoueeAvec` (collection.ts) : la carte du coach avec l'objet prêté pour un combat.
- Choix de Claude à confirmer : le duel se joue toujours avec le coach (plus de « faire intervenir mon équipe ») ; l'affaire ramassée
  n'entre dans la collection qu'en cas de victoire (avant, le joueur la « porte », sans la voir dans son Sac).


## Annonce de la bêta 2.0 et collection dans le monde ouvert (Corentin, 10/12/2026)
- Brouillon de l'annonce préparé par un sous-agent : `docs/monde-ouvert/annonce-beta2/annonce.md` (angle, 8 slides, description,
  script du Reel de 26 s) et les deux scripts qui refont les captures et les slides. Rien n'est publié.
- Réponses de Corentin : publier **quand les vrais modèles 3D sont intégrés** ; dire **« combats 3D à venir »** ; pour le Reel,
  **Corentin filme son écran**. À refaire avant publication : la slide 4 (nouveau scénario de Toto) et toutes les captures.
- Collection de cartes dans le monde ouvert : 5 idées en maquettes (https://claude.ai/artifact/XByRrXK9Cbdgyyq6Me8KD9) : Carnet des
  lutteurs (croisé, affronté, battu, carte), la carte se gagne sur le tapis, le club prend vie, l'Album de l'archipel, les avis de
  recherche. Corentin : « je valide toutes les idées et j'en apporte d'autres dans mon prochain message ». Rien n'est codé : attendre son message.


## Sentiers des sommets, points de vue et bunker fermé (Corentin, 10/12/2026)
- Demande de Corentin : monter sur les montagnes pour voir de plus haut, par un petit chemin ; agrandir les montagnes et
  leurs sommets ; des objets rares pourront y apparaître ; le bunker se voit fermé avant la fin de l'histoire (on se
  place devant, il reste fermé), ouvert après.
- **Sentiers** : un par petit sommet, deux par grand (seuil : 10 m de demi-largeur). Chaque sentier est une spirale :
  il part d'une balise au pied, tourne de 110° autour du sommet en montant, et arrive sur la plate-forme. On choisit
  seulement la direction du pied (`sentiers` dans `src/monde/terrains.ts`, en degrés : 0 nord, 90 est, 180 sud,
  270 ouest) ; le tracé se calcule tout seul. Hors du couloir (2,6 m), le cœur du sommet reste fermé.
- **Sommets agrandis** : les neuf sommets (tailles avant → après dans le cahier des charges). Aucun bâtiment, chemin,
  pont, quai, circuit du Coureur ni cachette n'a été déplacé : ce sont les centres des sommets qui ont été décalés de
  1 à 3 m quand il fallait garder un passage. La maquette (`iles.json`) suit.
- **Points de vue** : un par sommet (`VUES_SOMMETS`, `src/monde/lieux.ts`), posé à plat sur la plate-forme ; la fenêtre
  s'ouvre en arrivant en haut. Textes à relire par Corentin.
- **Cachettes rares** : 22 emplacements dans `REGLES.collectionObjets.cachettesRares`, rien de branché (voir le cahier).
- **Bunker** : l'ancien « Rocher au cocotier » devient le « Bunker fermé » (même identifiant `bunker-rocher`, même
  place, même mécanisme : on cache l'un ou l'autre selon l'histoire). Deux dessins simples dans `scene.ts`.
- **Défaut corrigé au passage** : sur les îles en relief, le joueur était retenu dans un rond de 29 m autour du centre
  (la limite des anciennes îles rondes), alors que les îles agrandies vont jusqu'à 66 m : le port, les ponts et le
  bunker n'étaient pas atteignables à pied. La côte seule arrête maintenant le joueur (`avancerSurIle`, test dans
  `tests/monde.test.ts`).
- **Tests changés** (`tests/monde.test.ts`) : le décor de l'Île du Sable accepte la balise de sentier (nouveau décor) ;
  le « chemin » qui mène à un point de vue de sommet peut être son sentier.
- **Modèles 3D à prévoir** (en attendant : formes simples) : belvédère, balise de sentier, bunker fermé, bunker ouvert.
- **Pas fait** : le robot de l'aperçu (`outils/apercu-jeu`) n'a pas été relancé ni mis à jour (il décrit encore
  `bunker-rocher` comme un rocher) ; les cachettes de Toto n'ont pas bougé (`toto-ile-2` est maintenant à 5 m d'un
  sentier du Morne de l'est, toujours libre et atteignable).
- **À regarder à l'écran** : les sommets des îles Compétition, Sociale, Lutteurs et événement ; les fenêtres du point
  de vue et du bunker fermé dans le vrai jeu ; la fluidité sur téléphone.

## Retours de Corentin sur iPhone, 13 points (10/12/2026)
- **Fait par Claude** : (4) la croix d'un dialogue est posée dans le coin et le texte la contourne ; (9) le jour d'aujourd'hui ressort dans la semaine des Quêtes (liseré doré, case plus haute), récompense prise ou non ; (10) plusieurs cartes gagnées d'un coup = une seule fenêtre « N nouvelles cartes » qui dit où va chacune (équipe d'abord, puis Club, sinon Collection) avec « Tout ranger » / « Plus tard » (`rangementNouvelles`, `rangerNouvelles` dans `src/page/sac.ts`) ; une seule carte : la fenêtre d'avant ; (1) barre du bas habillée avec les images générées (`outils/importer_boutons_monde.py` → `public/ui/monde/*.webp`, `public/ui/icones/bouton-*.webp`) ; (2) prompts des logos d'action : lot `outils/pieces-a-joindre/lots/actions-icones.json`, page https://claude.ai/artifact/QEJG23ySHEW4gPsXgUAC6H (2 planches de 16).
- **Confié à des agents (branches à part, relues puis fusionnées ici)** : (3) zone d'entrée sous les pieds, (8) hologramme de JARVIS devant ce qui est fermé, (11) destination des ponts, (12) caméra au deuxième doigt seulement et personnage remonté, (13) ciel vivant ; (6) intérieurs plus grands et décorés ; (7) objets rares par activité (QCM : « Par activité ») ; la collection dans le monde ouvert, les cinq idées d'un coup (QCM).
- **(5) Mon lutteur** (niveau au lieu de rareté, skin en hologramme) : QCM « Maquette d'abord ». Maquette : https://claude.ai/artifact/VqUmH2Ff7geVnRYv1akUxx. À trancher par Corentin (5 questions en bas de page). Attention : la carte Personnage a déjà une rareté qui monte avec la Carrière (cahier des charges) : la question 3 de la maquette règle ce point.
- Images posées mais pas encore branchées : `cartouche`, `bouton`, `bulle` (public/ui/monde) et les icônes `bouton-plan/fermer/passer/courir/soleil/lune/pieces/coffre/etal/gourde/strap/parler/alerte`.


## Objets rares par activité (Corentin, 10/12/2026)
Demande de Corentin : « Le joueur doit pouvoir collectionner des objets rares permettant d'être échangés avec le brocanteur
(chaque objet rare a sa catégorie à laquelle il est rattaché, c'est sa quête ou tâche). » Choix dans le QCM : par activité,
catégories Exploration, Combats, Quêtes des personnages, Événements ; le Sac les range et dit où en trouver.
- **La catégorie se lit sur le nom de code de l'objet** (`cache-…`, `combat-…`, `coco-…`, `evenement-…`), pas dans la
  sauvegarde. Pourquoi : une vieille sauvegarde n'a rien à convertir, et on ne peut pas se tromper de catégorie en donnant un objet.
  Un objet de la liste des cachettes est toujours rangé dans Exploration, quel que soit son nom : une cachette ajoutée en
  montagne par un autre chantier n'a besoin d'aucun réglage. Un objet inconnu (version plus récente) va aussi dans Exploration.
- **Deux catégories n'avaient aucune source : Combats et Événements.** Sources ajoutées, les plus simples possibles :
  - Combats : la première victoire du jour contre un lutteur du monde (gardien de pont, Malik, Enzo Varga, Île des Lutteurs),
    3 par semaine au plus. Trois objets : Sablier de combat, Jeton de face-à-face, Petite coupe de vainqueur.
  - Événements : le duel de Toto joué (1 par semaine, gagné ou perdu : c'est d'avoir aidé Toto qui compte), le Coureur battu
    sur toutes ses îles (1 par événement), le bunker de Coco (une fois). Trois objets : Plan griffonné de Toto, Dossard du
    Coureur, Cadenas du bunker. Aucune limite à régler : ces événements ne se terminent qu'une fois.
  - Le Défi du jour n'a pas été retenu : il n'est pas (encore) un combat du monde ouvert.
- **Économie.** Avant : 10 cachettes + 7 souvenirs = 17 objets rares par semaine au plus, soit 1,7 échange (≈ 7 objets de
  niveau III). Après : + 3 (combats) + 1 (Toto) = 21 par semaine au plus, soit 2,1 échanges (≈ 8 objets de niveau III),
  pour un joueur qui fait tout, tous les jours. Hausse voulue petite ; les deux chiffres sont dans `REGLES.collectionObjets.gains.combats`.
- **Ludo : un bouton « Un tuyau, Ludo ? »** plutôt qu'une phrase de plus dans son dialogue, déjà long sur un téléphone.
  Son dialogue ne change pas d'un mot.
- **Pas de bonus pour un Sac varié** : c'est une nouvelle règle, à choisir par Corentin (proposition dans le rapport de l'agent).
  L'échange reste : dix objets rares, quels qu'ils soient.
- **Images** : pictogrammes de catégorie dessinés en code (boussole, tapis, bulle, étoile) ; les six nouveaux objets
  empruntent des icônes existantes (sablier, VS, coupe, carte, éclair, cadenas) en attendant leurs illustrations.
- Fichiers : `src/moteur/objets-rares.ts` (règles), `src/page/objets-rares.ts` (don au joueur), `src/page/ecrans/sac-rares.ts`
  (le Sac), `tests/objets-rares.test.ts` (13 tests).

## Mon lutteur et Hall d'accueil (Corentin, 10/12/2026, soir)
- **Mon lutteur, QCM sur la maquette** (https://claude.ai/artifact/VqUmH2Ff7geVnRYv1akUxx) : carte « Le galon » ; progression « Expérience + points » (2 points à répartir par niveau, bonus par île finie) ; le niveau remplace la rareté **seulement dans le monde ouvert** (hors du monde, rien ne change) ; skin = pastille irisée sur la petite carte, silhouette 3D sur la carte en grand ; sac à dos « la fiche en tête » (scène 3D plus tard). Construction confiée à un agent.
- **Hall d'accueil** (demande de Corentin) : une nouvelle carte, un grand hall d'aéroport style WBC, plat (sans planète), qui regroupe annonces officielles, mises à jour et modes de jeu. 6 guichets : SBH Adventure (monde ouvert, archipel de Saint-Barth, le seul ouvert), JJB do Brazil Adventure (grappling et JJB), Sénégal Adventure (gréco et beach wrestling), Japan Adventure (lutte féminine et sumo), Russian Adventure (MMA), USA Adventure (lutte libre et folk wrestling). Trois maquettes demandées avant tout code ; Corentin en validera une.
- Objets rares : proposition non codée de l'agent, à faire choisir : bonus « Sac varié » chez Ludo (A : +50 pièces ; B : choisir un des quatre objets de niveau III ; C : rien).
- **Hall d'accueil, QCM du 10/12** (maquettes : https://claude.ai/artifact/YSrCtFqiNjUW6LDH6FeEGv) : maquette **3, la scène à toucher + le passeport** (Corentin : « on garde la 1 et la 2 pour plus tard si le jeu fait un carton ») ; au retour dans le jeu, le joueur reprend **là où il était** (premier lancement : dans le hall ; le hall reste accessible) ; du hall à l'Île principale : **un avion sur une piste** (à ajouter sur l'île) ; passeport de coach et tampons : **tout de suite, dans le Sac**.
- Logos d'action peints (planches générées par Corentin) : découpés par `outils/importer_actions.py` en `public/ui/icones/action-<id>.webp` (23 actions, étoile, spéciale, 4 familles, 4 stats) ; posés sur l'écran « Étoile » de la Forge ; pas encore sur les cartes (à juger : lisibilité en tout petit).

## Intérieurs vivants (Corentin, 10/12/2026)
- Demande de Corentin, devant l'École des lutteurs sur son iPhone : « Je trouve le bâtiment petit à l'intérieur et il n'y a pas de
  déco, les personnages sont rangés en ligne, ce n'est pas vivant, il faudra corriger et améliorer. » Fait pour toutes les salles.
- Fait : salles agrandies (Club 28 × 22, École 22 × 18, Forge / Vestiaire 22 × 16, Boutique 24 × 16, Maison du lutteur 20 × 16,
  Maison de Corentin 16 × 16), murs de 5 m à soubassement de couleur, 59 meubles en formes simples (`src/monde/meubles.ts`) posés
  par des données (`src/monde/deco.ts`), personnages répartis près de leur meuble, respiration légère, sortie plus visible.
- Choix de Claude, à confirmer par Corentin :
  - **Les meubles sont à la taille des personnages** (3,20 m dans le monde) : le catalogue est écrit « à taille humaine » puis grossi
    de 1,6 (`GRAND`). Sans cela un comptoir arrivait aux genoux. Les futurs modèles 3D se commandent donc à taille humaine.
  - **Les objets perdus de Coco n'ont pas bougé**, sauf les écouteurs de la Maison du lutteur (de 2 / 2,8 à 5,6 / −5,6, au pied du
    lit) : à leur ancienne place, on les ramassait en entrant. Les salles ont grandi autour d'eux et les meubles les évitent.
  - **Les marchands sont derrière leur comptoir** : leur point de parole est de l'autre côté du meuble (`derriere`, dans lieux.ts).
  - **L'enclume se prend par l'ouest** et **la sortie n'a pas de linteau** : vu d'en haut, le joueur cachait l'enclume et le linteau
    cachait le joueur.
  - **Le bunker** garde sa taille (un autre chantier y travaille) : quelques caisses et lampes, posées par rapport à ses murs.
  - **Dans une salle, la caméra reste la vue de haut** (règle déjà en place : `cameraDuLieu`) : rien n'a changé là.
  - Une salle est dessinée en peu de morceaux (tous les meubles d'une même couleur fondus en un volume) pour rester à 60 images
    par seconde sur iPhone. La vraie mesure reste à faire sur le téléphone.
- À venir : remplacer les formes par des modèles 3D (un prompt par meuble, d'après la liste de `deco.ts`).

## Ludo : ce qu'il échange (QCM de Corentin, 10/12/2026, nuit)
- Corentin : « Ludo ne récupère pas les catégories d'objets liées à d'autres personnages ou événements. »
- Ludo n'accepte que les objets rares d'**Exploration** et de **Combats**. L'échange se fait contre **8 objets** : le joueur en **choisit lui-même 4 d'Exploration et 4 de Combats**.
- Les objets de **Quêtes des personnages** et d'**Événements** sont rangés **à part** (ils ne prennent pas de place dans le Sac et ne partent jamais) : une **collection souvenir**, sans autre rôle pour l'instant.
- Le bonus « Sac varié » proposé par l'agent n'a donc plus d'objet.
- Bêta 2.0 : demande de fusion n° 247 fusionnée sur main à la demande de Corentin (« Oui fusionne la bêta 2.0 »).

## La collection dans le monde ouvert : les 5 idées sont codées (Corentin, 10/12/2026)
Corentin a validé les 5 idées de la maquette et demandé de tout construire d'un coup. Quand la maquette montrait déjà
quelque chose, c'est elle qui a gagné. Les choix faits sans lui, à valider (les règles sont dans le cahier des charges) :
- **Le Carnet compte 124 fiches** : les 120 lutteurs, plus une page « Archipel » pour Tengiz, Pedro, Cocoach et Malik
  (question 3 de la maquette, restée sans réponse). Enzo Varga, Toto et le Coureur n'ont pas de fiche : ils jouent la
  carte d'un autre lutteur sous leur propre nom.
- **Un Légendaire battu donne 5 fragments** (sur 20), pas sa carte (question 2 de la maquette, sans réponse ; c'est la
  piste prudente écrite sur la maquette). Conséquence : sur la maquette, Jasur donnait sa carte ; dans le jeu, Jasur
  et Bakary sont Légendaires, ils donnent des fragments. Tengiz et Pedro (Épiques) donnent leur carte.
- **La carte n'est donnée que si elle manque**, à la première victoire, une seule fois par lutteur. En Carrière, cela
  peut donner une à une les cartes Communes, Rares et Épiques qui manquent : à surveiller pour l'équilibre des boosters.
- **Malik ne donne pas sa carte** (on l'affronte 5 fois par jour) ; un Champion du Monde non plus.
- **Club vivant** : 5 lutteurs au plus (l'équipe, puis l'effectif). Leur fenêtre a **trois choix**, comme sur la
  maquette : c'est une exception à la règle « deux choix au plus par élément ». « S'entraîner avec lui » lance un
  affrontement contre Malik joué avec ce lutteur (mêmes 5 affrontements par jour). Pas encore fait : les couleurs de
  nation des lutteurs en 3D, leur portrait rond dans la fenêtre, le bandeau « Mon club : N cartes ».
- **Album** : 7 pages. Les personnages comptés sont ceux qu'on peut toujours rencontrer (habitants) et Toto ; Enzo, le
  Papa de Coco et le Coureur ne comptent pas (ils ne sont pas toujours là). Récompense : un booster Épique par page
  (7 en tout dans le jeu), une seule fois. La page de l'Île d'événement ne se remplit que pendant un événement.
- **Avis de recherche** : une semaine sur quatre le lutteur est Légendaire (10 fragments) ; sinon Épique (sa carte,
  même si le joueur l'a déjà : c'est alors un double). 60 pièces par victoire. Un combat par jour.
- **Accès** : pour ne pas dépasser deux choix par élément ni changer les Casiers et le Tableau des quêtes, deux
  éléments nouveaux : « Carnet des lutteurs » au Vestiaire (Carnet, Album) et l'affiche « Avis de recherche » à côté du
  Tableau des quêtes. Ils sont dessinés comme de simples blocs en attendant leurs modèles 3D.
- **Fonds** : Carnet = illustration Carrière, Album = Histoire, avis = Récompenses, carte gagnée = Arène
  (`src/page/fonds.ts`). À confirmer par Corentin.
- **Sauvegarde** : deux champs nouveaux et facultatifs (`carnet`, `avis`). Une ancienne sauvegarde se lit sans eux ;
  les champs inconnus sont toujours gardés (testé).

## Modèles 3D : état, lots à envoyer, rendu gardé (10/12/2026)
- **Constat** : seuls les 16 créateurs et le casier n° 13 avaient été envoyés et livrés (08/12). Le lot de l'île, publié le
  10/12, n'avait jamais été annoncé sur le fil n° 244. Inventaire complet : `docs/monde-ouvert/modeles-3d-etat.md`.
- **Qualité** : les modèles livrés sont des volumes de couleur unie assemblés par programme (1 900 triangles, aucun
  squelette), parce que nos prompts l'exigeaient. Essais côté jeu (aplats, contour, grosse tête, tête illustrée)
  montrés à Corentin : **il préfère le rendu de base**, validé tel quel. Le code d'essai a été retiré.
- **Décision de Corentin** : lancer la génération. Lots écrits : `3d-ile-essai.json` (7 fiches, le rocher au cocotier
  en sort), `3d-ile-2.json` (20), `3d-combat.json` (3 essais), `3d-persos-2.json` (11). Bâtiments à 3 000 triangles.
- **Choix faits sans lui** : un seul lutteur de combat, que le jeu teint en rouge ou en bleu ; le tapis et la piste
  sont dessinés par le jeu ; le belvédère est livré en trois petits objets (sa plate-forme change de taille à chaque
  sommet) ; `construire-3d.py` sait découper une vue d'une planche (« #k/n »).
- **Pas fait** : compression des GLB (mesurée : 357 Ko → 108 Ko sur un modèle, à brancher avec les 16 créateurs) ;
  lots des autres îles et des meubles ; aucun code de combat 3D (plan : `docs/monde-ouvert/combat-3d-etat.md`).

## Ludo : l'échange « 4 + 4 » est en place (agent, 10/12/2026)
Ce qui est fait, d'après le QCM ci-dessus.
- **Règles** (`src/moteur/brocanteur.ts`, `objets-collection.ts` ; chiffres dans `REGLES.brocanteur` : `accepte`,
  `parCategorie: 4`) : Ludo ne prend que l'Exploration et les Combats ; le joueur choisit 4 objets de chaque ; seuls ces
  8 objets partent ; la récompense ne change pas (quatre objets de niveau III, un par emplacement).
- **Écrans** : chez Ludo, un écran de choix (deux rangées, compteurs « 2 / 4 », « Choisir pour moi », « Échanger » allumé
  seulement quand c'est complet, confirmation, puis la fenêtre de récompense). Dans le Sac : « À échanger chez Ludo »
  d'un côté, « Collection souvenir » de l'autre.

Choix faits par l'agent (à valider ou à changer) :
1. **Les places du Sac** (`sac: 10`) ne comptent plus que les objets à échanger. Au-delà de 10, c'est toujours **le plus
   ancien objet à échanger** qui part au coffre-fort : même règle qu'avant, mais un souvenir n'est plus jamais poussé
   dehors et ne pousse plus rien.
2. **La Collection souvenir n'a pas de limite** dans le Sac et rien n'en part tout seul. Pourquoi : c'est une vitrine,
   on veut la voir entière ; et un ancien Sac qui mélangeait tout garde ainsi tous ses objets au même endroit, sans
   déplacement surprise. Les doubles s'affichent regroupés (« ×3 »), donc la vitrine fait 10 lignes au plus (7 affaires
   de Coco + 3 objets d'événement). Autre réglage possible, non retenu : un seul exemplaire par souvenir dans la
   vitrine, les doubles au coffre-fort.
3. **La sauvegarde ne change pas** : une seule liste `sac`, la famille se lit sur la catégorie de l'objet. Rien à
   convertir, rien à perdre, et une version plus ancienne du jeu relit la sauvegarde sans souci.
4. **« Choisir pour moi »** : d'abord les doubles (on garde l'exemplaire le plus récent de chaque sorte), puis les plus
   anciens.
5. **Son tuyau** conseille la catégorie la plus en retard (à égalité : l'Exploration). Un objet inconnu (venu d'une
   version plus récente) est rangé en Exploration, comme avant : il compte donc parmi les objets à échanger.
6. « Vider mon Sac » (coffre-fort) continue de tout ranger, souvenirs compris ; un souvenir se reprend toujours du coffre.

**Rythme de l'échange, avant / après** (gains actuels : Exploration 10 cachettes par semaine ; Combats 1 par jour, 3 par
semaine ; Maman de Coco 1 par jour ; Toto 1 par semaine).
- Avant (10 objets, quels qu'ils soient) : un joueur qui fait tout réunissait environ 21 objets par semaine, soit
  **2 échanges par semaine** (8 objets de niveau III) ; un joueur qui ne fait que fouiller : 1 échange par semaine.
- Après : l'Exploration ne freine pas (10 par semaine pour 4 demandés) ; ce sont les **Combats** qui fixent le rythme :
  3 par semaine pour 4 demandés. Premier échange possible **le 8e jour** (lundi de la 2e semaine), puis **3 échanges
  toutes les 4 semaines** (12 objets de niveau III en 4 semaines, contre 32 au mieux avant, ou 16 pour un fouilleur).
- **Proposition (pas codée, à décider par Corentin)** : passer `gains.combats.parSemaine` de 3 à **4** : un échange par
  semaine tout rond, en quatre jours de victoire. Plus généreux : 5 par semaine (un échange par semaine, avec un jour
  de marge). L'échange resterait de toute façon plus rare qu'avant, ce qui va dans le sens de la décision.
- **Point d'attention** : un joueur qui ramasse les 10 cachettes d'un coup remplit ses 10 places ; ses objets de Combats
  les plus anciens peuvent alors partir au coffre-fort (il faut les y reprendre avant d'aller voir Ludo). Si c'est
  gênant à l'usage, deux pistes : pousser d'abord au coffre la catégorie la plus fournie, ou laisser Ludo puiser aussi
  dans le coffre-fort.

## Monde 3D vivant : caméra à deux doigts, ciel, zone d'entrée, ponts, endroits fermés (Corentin, 10/12/2026)
Demandes de Corentin après l'essai sur iPhone (ses numéros 12, 13, 3, 11, 8). Faites par un sous-agent, un commit par point.
- **12, caméra.** On ne tourne plus la caméra avec le pouce droit : le premier doigt, où qu'il soit, fait marcher ; seul un
  deuxième doigt fait tourner. Lâché, la caméra revient dans le dos (même à l'arrêt) et reprend son inclinaison. Deux réglages
  restent : « Vue de haut » et « Dans mon dos » ; l'ancien « libre » d'une sauvegarde se lit « dos » (`lireReglagesMonde`).
  Cadrage : les pieds à 43,5 % de la hauteur de l'écran depuis le bas (`piedsEcran`). Choix de Claude : la caméra ne bouge pas, c'est
  son regard qui descend ; le point visé est calculé à partir de `piedsEcran`, donc le cadrage tient à tous les zooms et inclinaisons.
- **13, ciel.** Le monde étant dessiné en boule, la caméra regarde vers le bas : un soleil à sa vraie hauteur serait toujours hors
  de l'écran. Choix de Claude : le ciel n'est pas courbé, il est rangé dans la « bande » de ciel visible au-dessus de l'horizon de la
  boule (`src/moteur/ciel-vivant.ts`). L'azimut du soleil et de la lune est le vrai (celui de la lumière : les ombres partent à
  l'opposé) ; seule leur hauteur est ramenée dans la bande (bas le matin et le soir, haut à midi). Tout est dessiné par le code :
  dégradé (une boule et un petit programme de couleur), 14 nuages en facettes, 320 étoiles en 3 groupes, 5 mouettes de deux
  triangles. Environ 1 500 triangles, pas de traitement d'image. Caché en vue de haut et dans les salles.
  À voir sur le téléphone : la fluidité (non mesurable ici, rendu sans carte graphique).
- **3, zone d'entrée.** Rond de 1,3 m devant la porte, jauge d'1 s, retombée 3 fois plus rapide, réarmement à plus de 1,9 m.
  Choix de Claude : la zone vaut pour les portes des bâtiments et les sorties des salles, pas pour les ponts ni les bateaux (ils
  gardent leur bouton seul) ; le rond n'est montré que quand la porte est armée ; le robot de test garde le bouton seul
  (`window.__robotZone` pour essayer la zone), sinon ses essais, qui se posent sur les portes, entreraient tout seuls.
- **11, ponts.** Le nom vient des données (`destinationPont` suit le pont jusqu'à son autre bout) : aucun nom recopié à la main,
  un pont ajouté plus tard est couvert par le test. La Route des Nations garde son nom et son bouton « Prendre ».
- **8, endroits fermés.** Recensement dans `src/moteur/ferme.ts`. Choix de Claude : JARVIS utilise son image existante
  (`public/personnages/jarvis/pose-presente.webp`, déjà un hologramme bleu), avec un clignotement et des lignes de balayage en CSS ;
  pour un pont gardé il apparaît à l'arrivée sur le pont (le gardien lui-même ouvre toujours sa fenêtre de défi quand on le
  touche) ; devant le rocher du bunker il remplace la petite fenêtre d'indice (le texte dit maintenant quoi faire : finir le mode
  histoire) ; sur la Carte de l'archipel il s'ajoute au petit mot déjà affiché. À confirmer par Corentin : le rocher du bunker
  perd un peu de son mystère (avant : « on dirait que ça sonne creux »), puisque JARVIS dit clairement comment l'ouvrir.

## Réponses de Corentin aux choix des agents (QCM, 10/12/2026)
- Lutteur légendaire du monde battu : **5 fragments** (pas la carte entière).
- Objets de Combats : **4 par semaine** (au lieu de 3), pour un échange chez Ludo par semaine.
- **Ludo puise aussi dans le coffre-fort** : le joueur n'a pas à reprendre ses objets.
- Lutteurs du club dans le dojo : **2 choix + la croix** (« S'entraîner avec lui », « Voir sa carte ») ; « Mon équipe » reste au Tapis.
- Qualité 3D : Corentin garde le **rendu de base** des modèles (ni contour, ni tête illustrée) ; génération lancée (fil n° 244).
- Premier essai du chantier combat : l'action **double jambe**, mon personnage avec le modèle de **Cocoach**, sur le gardien du Vestiaire.

## Mon lutteur : niveau, expérience, hologramme, sac à dos (Corentin, 10/12/2026)

Réponses de Corentin au QCM : carte « Le galon » ; progression « Expérience + points » ; le niveau remplace la rareté
dans le monde ouvert seulement ; skin en pastille irisée + hologramme sur la grande carte ; sac « la fiche en tête ».

- **Les chiffres de la maquette ont été changés**, après simulation (`scripts/simuler-mon-lutteur.ts`, 160 combats
  contre l'ordinateur au hasard + 60 contre l'ordinateur fort, par carte de départ, contre les 120 lutteurs).
  Maquette (150 / 36 % / 46, plafonds 240 / 60 % / 66, +3 / +1 % / +1 par point) : 11 % de victoires au niveau 1,
  75 à 80 % au niveau 30. Cause : la Force pèse très peu (150 → 240 ≈ +4 points de victoire), la Récupération
  ≈ +1 point par 1 %, l'Endurance ≈ +3 points par point.
- **Chiffres retenus** (`REGLES.monLutteur`) : départ Force 150, Récup. 45 %, Endurance 54 ; plafonds 230, 55 %, 57 ;
  Force 1 point = +5, Récup. 3 points = +1 %, Endurance 10 points = +1 ; 2 points par niveau, 30 niveaux, 58 points
  pour 76 à placer. Mesuré : niveau 1 = 41,0 % (commune faible 38,6 %, communes 45,8 %) ; niveau 30 = 55,3 % à 61,1 %
  selon la répartition (Épique 56,1 %, Légendaire 61,9 %). Niveaux 5, 10, 15, 20, 25 en répartition équilibrée :
  43,7 %, 45,8 %, 50,1 %, 49,8 %, 51,8 %.
- **Île finie : de l'expérience (+200), pas de point.** Avec 1 point par île (62 points), la meilleure répartition
  montait à 63,8 %, au-dessus d'une Légendaire. `pointsParIle` reste dans REGLES (0) pour le rouvrir.
- **« Île finie » = son pont libéré** (Montagne, Compétition, Sociale, Sable). L'expérience des îles se déduit des
  ponts ouverts : rien à stocker, rien compté deux fois, et un joueur qui a déjà ouvert des ponts les retrouve.
- **L'expérience d'un combat ne va qu'au lutteur qui lutte** : si le joueur envoie une autre carte, Mon lutteur ne
  gagne rien (sauf l'île finie). Un combat abandonné ne donne rien.
- **Quêtes** : +50 pour une quête du jour finie (où qu'elle soit finie) et +50 pour une quête d'un personnage du monde.
- **Dans le monde, ni fusion ni buff** sur Mon lutteur ; ses actions, son deck, ses objets et le bonus d'équipe restent.
- **Points validés = définitifs** (choix le plus prudent ; `REGLES.monLutteur.reprise`, les règles savent déjà les
  reprendre si Corentin préfère).
- **Mon lutteur est proposé en premier** dans « Choisis ton lutteur », même s'il n'est ni le coach ni dans l'équipe.
- **Porter un skin** = un style de série posé et affiché, ou un style de carte Champion. L'hologramme est aussi sur la
  fiche d'une carte du monde.
- **Pas fait, à décider** : l'écran de combat montre encore le cadre classique (« Commune », médaillon de puissance)
  pour Mon lutteur ; ses chiffres, eux, sont bien ceux du niveau.
- **Images dessinées en code en attendant** (liste de la maquette, à générer) : 1 cadre « Le galon » 1024 × 1536
  transparent ; 2 écusson de niveau 256 × 256 (4 paliers) ; 3 barre d'expérience 480 × 48 (vide, pleine) ; 4 icônes
  Force, Récupération, Endurance, Point 192 × 192 ; 5 badge Mon lutteur 256 × 256 ; 6 écran « Niveau gagné »
  1024 × 1024 ; 7 pastille holographique 256 × 256 transparent ; 8 socle et faisceau d'hologramme 512 × 768 fond noir ;
  9 texture irisée 512 × 512 répétable ; 10 fiche de chaque skin 1024 × 1536 ; 11 badge « Jouable en 3D » 192 × 192 ;
  12 fond de scène 3D (peut-être rien) ; 13 bouton « + » et jeton de point 192 × 192 ; 14 modèle 3D Lutteur / Lutteuse
  en tenue de combat (fiche 4 vues, × 2).
- Fichiers : `src/moteur/mon-lutteur.ts`, `src/page/mon-lutteur.ts`, `src/page/carte-galon.ts`,
  `src/page/ecrans/mon-lutteur.ts`, `tests/mon-lutteur.test.ts` (24 tests), scènes d'aperçu `mon-lutteur`,
  `mon-lutteur-niveau`, `mon-lutteur-gardien`, `mon-lutteur-max`.

## Ludo : il puise dans le coffre-fort ; 4 objets de Combats par semaine (QCM de Corentin, 10/12/2026)
Deux réponses de Corentin aux points laissés ouverts ci-dessus.
- « **Ludo puise aussi dans le coffre-fort** » : pour l'échange, Ludo compte les objets d'Exploration et de Combats du
  Sac ET du coffre-fort. Le joueur n'a plus à reprendre ses objets au coffre (le « point d'attention » ci-dessus est
  réglé). Les compteurs (dialogue, Sac, écran de choix) valent Sac + coffre ; le Sac dit combien de ces objets sont au
  coffre. L'écran de choix montre les objets du coffre avec une petite marque « coffre ». « Choisir pour moi » prend
  d'abord dans le coffre, puis les doubles du Sac, puis les plus anciens. L'échange retire l'objet du Sac s'il y a été
  choisi, sinon du coffre. Les souvenirs ne bougent toujours pas, dans le Sac comme au coffre.
- « **4 par semaine** » : `REGLES.collectionObjets.gains.combats.parSemaine` passe de 3 à 4. Rythme : **un échange par
  semaine**, en quatre jours de victoire (au lieu de 3 échanges en 4 semaines).

Choix faits par l'agent :
- Pour une même sorte d'objet, l'écran de choix montre **au plus 4 exemplaires du coffre** (Ludo n'en prend jamais plus
  de 4 par catégorie) : un coffre très garni ne noie pas l'écran.
- « Choisir pour moi » commence par le coffre parce que ces objets-là ne servent à rien d'autre ; le Sac garde ainsi
  ses objets, et ses places, le plus longtemps possible. Conséquence : les 10 places du Sac ne sont plus un frein à
  l'échange, seulement la limite de ce qu'on porte sur soi.
- La pastille du bouton Sac continue de compter les places prises du Sac (pas le coffre).
- Le dialogue de Ludo a été un peu raccourci pour dire « du Sac comme du coffre-fort » sans déborder.

## Hall d'accueil : ce qui est construit (agent, 10/12/2026)
Règles complètes : CAHIER_DES_CHARGES.md, « Le Hall d'accueil, l'aéroport WBC ». Ici : les choix faits en construisant, et ce qui reste.
- **Le hall est un écran plein, pas un lieu en 3D** : adresse `#hall`. Quand il s'affiche, le monde en 3D s'arrête (mémoire du
  téléphone libérée), comme pour un combat. Il vient avec le monde ouvert (administrateur et aperçu d'essai).
- **« Joueur d'avant le hall » = sa sauvegarde garde une place dans le monde ouvert** (`position`). Il n'est pas renvoyé au
  hall et reçoit le tampon SBH daté du jour de la mise à jour (la vraie date de son premier jour n'est pas connue).
- **Deux façons de quitter le hall** : glisser la carte au guichet (on arrive à côté de l'avion), ou Menus → « Retourner sur
  l'île » (on revient là où on était), proposé seulement après un premier embarquement.
- **Les Menus du hall sont courts** (retour sur l'île, son, notifications, compte) : les modes de jeu de SBH Adventure
  restent sur l'île. Les boutons 🐞 et « coup de pouce » sont cachés dans le hall, comme dans le monde.
- **Annonces montrées** : les 2 premières annonces du Kit communication et la dernière annonce datée sortie
  (`REGLES.hall.annonces`). Le bouton d'une annonce (« Voir la collection »…) n'apparaît qu'après un premier embarquement :
  avant, le joueur n'a pas encore choisi son personnage. Les mises à jour ne sont marquées « vues » qu'avec « Tout lire ».
- **Guichets élargis par rapport à la maquette** : trois guichets de même largeur par mur, pour que chacun fasse au moins
  44 px à toucher sur un iPhone de 390 px (dans la maquette, les deux du fond faisaient 31 et 25 px).
- **La piste** : dans la plaine du nord-ouest, entre la rade du Port et la baie du nord (centre −30,5 ; −10, tournée de 30°).
  Les palmiers sont tenus à l'écart parce que l'axe et les deux bords de la piste sont déclarés comme des chemins.
  Tests de position : `tests/hall.test.ts` (sur la terre, à plat, près de l'eau, rien de recouvert, aucun arbre dessus).
- **Fichiers** : `src/moteur/hall.ts` (règles), `src/page/ecrans/hall.ts` (écran), `hall-pictos.ts` (pictogrammes),
  `sac-passeport.ts` (passeport du Sac), `src/page/hall.css` (styles, préfixes `hall-` et `hp-`), `src/monde/piste.ts` (3D),
  `tests/hall.test.ts` (22 tests). Robot : `HALL=1 node outils/apercu-jeu/essai.mjs`.
- **Images à générer (ChatGPT), en attendant tout est dessiné en code** :
  - `public/ui/hall/hall.webp`, 1080 × 2160 (1 de large pour 2 de haut). Le hall vu de face, en perspective : trois guichets
    sur le mur de gauche et trois sur le mur de droite, une grande baie vitrée au fond (mer turquoise, un îlot, un petit
    avion à hélice), verrière et poutres au plafond, sol brillant avec une allée dorée au centre. Le guichet le plus proche à
    gauche est ouvert et éclairé (un agent derrière le comptoir) ; les cinq autres ont le rideau baissé. **À laisser vides**
    (surface unie et sombre) : les six panneaux d'enseigne au-dessus des guichets, et un grand panneau suspendu en haut au
    centre : le jeu y écrit lui-même les enseignes, les cadenas et les départs. Le tiers bas de l'image : seulement du sol
    (la barre du bas et le conseil de Darius passent dessus). Ni texte, ni logo, ni drapeau, ni personne réelle.
    Repères, en % de l'image (largeur ; hauteur) : mur de gauche de 0 à 36 %, baie du fond de 36 à 64 % et de 28 à 45 % de la
    hauteur, mur de droite de 64 à 100 % ; panneau suspendu de 22 à 78 % et de 7 à 22 % ; borne des mises à jour vers 68 % ; 54 %.
  - Six tampons du passeport, 512 × 512, fond transparent, un par aventure (`public/ui/hall/tampon-sbh.webp`, `-bra`, `-sen`,
    `-jap`, `-rus`, `-usa`) : tampon rond à l'encre, à la couleur de l'aventure, avec son pictogramme. Pas encore branchés.
  - `public/ui/icones/monde-avion.webp`, 256 × 256 : petit avion à hélice blanc et or, style des icônes du monde. En attendant,
    la fenêtre de la piste et sa pastille sur la Carte empruntent l'icône de la navette (un bateau).
  - Plus tard : un modèle 3D du petit avion et du terminal (ils sont faits de blocs).
- **À vérifier sur un vrai téléphone** : le geste « glisser » au doigt, et la piste en vue de suivi (monde en boule) : sur les
  photos du robot, le sol proche du rivage y paraît turquoise, au Port comme à la piste.

## Action de lutte dans le monde : la double jambe sur le gardien (agent, 10/12/2026)
Demande de Corentin : « Mon personnage a une action de lutte choisie, réalisable n'importe où sur les îles ou dans les lieux, sur
les PNJ. Chaque PNJ réagit selon son style ; si le PNJ proposait un combat, l'action lance directement le moteur de combat. »
Premier pas, volontairement petit : un seul modèle de joueur, une seule action, un seul personnage.
- **Fait.** Le joueur est affiché avec le modèle 3D de Cocoach (`src/monde/modeles/cocoach.glb`, 209 Ko ; la capsule reste si le
  modèle ne charge pas ; le rendu des modèles n'est pas touché). Près d'Eric, le gardien du Vestiaire (le seul personnage qui a un
  modèle), le bouton « Double jambe » apparaît ; l'action dure 2,5 s, commandes figées ; Eric dit ensuite une phrase.
- **Règles et chiffres.** `src/moteur/action-monde.ts` (aucun affichage, 18 tests) et `REGLES.monde.action`. L'animation est une
  suite de 7 poses clés écrites en données ; le jeu passe de l'une à l'autre en douceur.
- **Choix de Claude, faits seul (à confirmer par Corentin) :**
  - *Pantin à noms génériques.* Les poses parlent de `tete`, `brasGauche`, `brasDroit`, `jambeGauche`, `jambeDroite` ; le lien
    avec les pièces du fichier (Head, LeftArm…) est dans `src/monde/modeles.ts` (`PIECES`). Un modèle à 15 pièces (fiche
    `lutteur-pieces`) ajoutera ses lignes et ses angles dans les poses, sans toucher au reste. Les deux modèles livrés ont leurs
    pièces déjà attachées aux articulations (épaule, hanche, cou) : aucune correction de pivot n'a été nécessaire.
  - *Longueurs en « tailles ».* Les distances des poses sont en hauteurs de personnage (1 = 3,2 m dans le monde), pour ne pas
    dépendre du modèle ni de sa taille à l'écran.
  - *Il prend sa distance d'abord.* Devant Eric, le joueur est à 1,5 m, trop près pour plonger avec un corps de 3,2 m : la pose
    de garde le place à 0,85 taille (il recule d'un pas si besoin), puis il entre. À la fin, chacun revient exactement à sa place.
  - *La vue suit l'action.* Le gardien tombe en arrière, hors de l'écran si la vue reste sur le joueur : pendant l'action, la vue
    glisse vers lui (`cadrage`), puis revient.
  - *Le bouton.* Rouge, en bas à gauche, au-dessus de la barre du bas (52 px de haut ; plus haut que « Position sauvegardée » et
    que la bulle « Entrer », pour ne jamais les couvrir), à part des fenêtres. La fenêtre d'Eric
    s'écarte quand on lance l'action et revient quand on s'éloigne puis revient (comme avec sa croix).
  - *La réaction.* Une bulle au-dessus de la tête du personnage (3,5 s), pas une fenêtre : rien à fermer. Deux styles pour montrer
    le principe : « maître » (Eric, 3 phrases qui tournent) et « surpris » (tous les autres, par défaut).
  - *Rien n'est gagné ni sauvegardé.* L'action est gratuite, sans récompense, et le compteur qui fait tourner les phrases repart de
    zéro à chaque ouverture du jeu : la sauvegarde n'est pas touchée.
  - *La marche.* Le modèle du joueur balance bras et jambes en marchant (pantin, `REGLES.monde.personnage.marche`). Non demandé :
    sans cela il glissait raide sur le sol. À retirer si Corentin préfère.
- **Prévu, pas branché : « le PNJ proposait un combat → l'action lance le combat ».** La règle existe et est testée
  (`suiteAction`, liste `REGLES.monde.action.combats`, vide). Elle n'est pas reliée à l'écran : aucun personnage qui propose un
  combat (Malik, gardiens des ponts, lutteurs de l'île) n'a de modèle 3D, donc rien ne permettait de l'essayer. Pour la brancher :
  mettre le personnage dans `combats`, et dans `lancerAction` (`src/page/ecrans/monde.ts`) déclencher le choix de combat de sa
  fenêtre à la fin de l'animation.
- **Défauts connus (franchement).** Les pièces ne plient pas : la garde est un grand écart, le relevé du gardien est une planche
  qui se redresse ; au plongeon et au sol, les corps se traversent (bras et jambes passent les uns dans les autres) ; les bras
  d'Eric restent écartés. Dans une salle étroite, le gardien peut tomber dans un meuble ou un mur : rien ne l'en empêche.
  La fluidité n'est pas mesurable ici (rendu sans carte graphique).
- **Idée d'avenir, à ne pas coder maintenant (Corentin).** Le joueur choisira son action de lutte ; elle sera utilisable sur
  tous les personnages, chacun réagissant selon son style. Ce qu'il faudra : un modèle par personnage, d'autres actions en poses
  clés, un style par personnage dans `REGLES.monde.action.styles`, et l'endroit où le joueur choisit son action.
- **Robot.** `ACTION=1 node outils/apercu-jeu/essai.mjs` : bouton absent de loin, présent de près (taille, place, rien dessous),
  animation jouée jusqu'au bout, doigt sans effet pendant, phrase du gardien, le joueur repart, deuxième phrase différente.

## Darius et JARVIS sous la mini-carte (Corentin, 10/12/2026)
- Demande de Corentin : « Redesigner le bouton Darius et JARVIS pour qu'ils apparaissent sous la mini-carte, de façon cohérente avec le thème. »
- Fait : deux médaillons au liseré doré de la mini-carte, chacun avec son étiquette dorée (« Jarvis », « Darius »), posés sous la mini-carte. Ils apparaissent toujours ensemble, après 5 s sans toucher l'écran. JARVIS ne gravite plus autour de Darius ; l'œuf de la quête mystère tourne autour du médaillon de Darius. Le compteur d'images (essais) est descendu dessous.
- Cartes à niveaux (QCM du 10/12) : la rareté fixe le plafond de niveau ; dans le monde ouvert d'abord ; toute l'équipe gagne de l'expérience à chaque combat ; maquette avant tout code (https://claude.ai/artifact/TgfrkGBH2aaaBTogATeEhD). Scènes de combat 3D à valider : https://claude.ai/artifact/Ej3jcLBXWFbhphDAicg3fQ.

## Mon lutteur, deuxième réglage : plus fort au niveau 30, points reprenables, galon en combat (Corentin, 10/12/2026)

Trois réponses de Corentin au QCM du rapport précédent.

- **« Plus fort au niveau 30 »** : au niveau maximum, Mon lutteur doit être au-dessus d'une Légendaire. Le niveau 1
  et le prix d'un point de Force ne changent pas ; la Récupération et l'Endurance montent plus haut et coûtent moins.
  Avant : plafonds 230 / 55 % / 57, Récup. 3 points = +1 %, Endurance 10 points = +1, 76 points pour tout monter.
  Après : plafonds 230 / 57 % / 59, Récup. 2 points = +1 %, Endurance 6 points = +1, 70 points pour tout monter
  (toujours 58 points au niveau 30). Mesure (`npx tsx scripts/simuler-mon-lutteur.ts 160 60 8`, répartition équilibrée) :

  | Niveau | 1 | 5 | 10 | 15 | 20 | 25 | 30 |
  |---|---|---|---|---|---|---|---|
  | Avant | 41,0 % | 43,7 % | 45,8 % | 50,1 % | 49,8 % | 51,8 % | 56,9 % |
  | Après | 41,0 % | 43,7 % | 49,5 % | 53,2 % | 55,1 % | 63,0 % | 66,5 % |

  Niveau 30 selon la répartition : avant 55,3 % à 61,1 % ; après 65,1 % (Force puis Récupération) à 69,6 %
  (Récupération puis Endurance). Repères inchangés : commune faible 38,6 %, communes 45,8 %, Épique 56,1 %,
  Légendaire 61,9 %. Aucune répartition ne dépasse 70 %, et la moins bonne reste au-dessus d'une Légendaire.
- **« Points reprenables gratuitement »** : `REGLES.monLutteur.reprise` passe à vrai. Bouton « Reprendre mes points »
  sous les boutons de l'écran des points (visible quand des points sont placés et qu'aucun point n'est en cours de
  pose), confirmation « Non, je les garde » / « Oui, reprendre ». Tous les points reviennent d'un coup dans la
  réserve ; on ne reprend pas un seul chiffre. Tant qu'ils ne sont pas replacés, le lutteur a ses chiffres de départ.
- **« Cadre Le galon en combat »** : la carte du face-à-face (début de période) et celle de l'écran de victoire. Les
  toutes petites cartes du récit des tours et le portrait du bandeau du haut ne changent pas. L'illustration vide
  de l'aperçu disparaît du même coup (la carte « Le galon » sait trouver l'illustration du personnage).
- **Confirmé sans changement** : l'expérience d'un combat ne va à Mon lutteur que s'il lutte lui-même.
- Tests : `tests/mon-lutteur.test.ts`, 26 tests.

## Réponses transmises par les pages (Corentin, 10/12/2026)

- **Scènes de combat 3D** : 82 scènes validées, 7 corrigées (1 jambe 2 jambe, Attaque, Bras roulé, Ceinture arrière,
  Tirade de bras, Tour de hanche, Esquive aux jambes). Le texte validé des 89 scènes est dans
  `docs/monde-ouvert/scenes-combat-validees.md` : c'est la référence des animations. Proposition en attente de
  confirmation : après une esquive aux jambes, un bouton éphémère pour prendre le dos et marquer 2 points.
- **Cartes à niveaux** (maquette https://claude.ai/artifact/TgfrkGBH2aaaBTogATeEhD), les 12 choix :
  1. Plafond de niveau par rareté : 10 / 15 / 20 / 25 / 30.
  2. Partage de l'expérience : celui qui lutte 100 %, les autres lutteurs de l'équipe, le coach et Mon lutteur s'il
     ne lutte pas 50 %. Cartes restées au Club : rien.
  3. Gain par niveau automatique : +1 Force par niveau, +1 % Récup. tous les 10 niveaux, +1 Endurance tous les 20.
  4. Fusion dans le monde : elle relève le plafond et débloque ses actions ; son bonus en % ne s'ajoute pas au niveau.
  5. Mon lutteur : une place à lui, en tête (Mon lutteur + 1 Coach + 5 Lutteurs).
  6. Mon lutteur niveau 30 reste plus fort qu'une Légendaire au plafond (à mesurer par simulation avant de coder).
  7. Coach : au bord du tapis, compte pour le bonus d'équipe, prend sa part d'expérience, et donne +1 % de Force à
     l'équipe tous les 10 niveaux du coach (3 % au plus). Il ne lutte pas.
  8. Sont Coachs seulement les six cartes qui portent la mention « Coach » : Coach David, Sensei Tony, Micka, Eric,
     Aldric, Pedro. Note de Corentin : « Darius est offert par défaut dans un skin tenue de coach WBC, short de sport
     et débardeur, avec un carnet de notes » (image à faire).
  9. Sans carte Coach : Darius tient la place.
  10. La règle Coach / Lutteur vaut dans le monde ouvert seulement.
  11. Équipes déjà formées : le jeu range en douceur, une seule fois, et l'explique ; rien n'est retiré.
  12. Une personne, plusieurs skins : chaque skin garde ses chiffres (changer de skin change le style de lutte).
- Rien de tout cela n'est encore codé.
- Réponses au QCM qui a suivi (10/12/2026) : le bouton éphémère « prendre le dos, 2 points » après une esquive aux
  jambes est retenu **dans le monde ouvert seulement** ; **Darius coach monte en niveau comme un Coach** (expérience
  et +1 % de Force tous les 10 niveaux, 3 % au plus) ; accord pour coder les cartes à niveaux en trois étapes
  (règles et tests, simulation « Mon lutteur reste le plus fort », écrans de l'équipe et rangement doux).

## Tapis d'essai des scènes de combat (Corentin, 10/12/2026)

- Demande : tester les actions avec Cocoach face au gardien, qui attend sur un tapis et réagit selon la technique
  choisie (« si je simule un sprawl réussi de sa part, il le fait »).
- Réponses au QCM : **un lieu à part, réservé aux essais** ; premier lot = **une scène de chaque famille** (attaque,
  défense, contre, feinte, combo, tombé…) ; l'outil deviendra **plus tard un « entraînement libre » pour les joueurs**
  (pour l'instant, aperçu seulement).
- Principe : un panneau « ma technique » + « sa réponse », bouton « Jouer », la scène validée se joue en quatre temps
  (`scenes-combat-validees.md`), puis les deux se relèvent. Aucun point, endurance ni récompense.
- À lancer après la fusion des relevés (mêmes fichiers).

## Prendre le dos après une esquive aux jambes : codé, monde ouvert seulement (Corentin, 10/12/2026)

- **Demande de Corentin** (scène « Attaque aux jambes vs Esquive ») : « Rouge finit à quatre pattes, Bleu est déjà
  retourné vers lui (possibilité à Bleu de prendre le dos et marquer 2 points (un petit bouton éphémère si Bleu bien
  positionné)) ». Confirmé : dans le monde ouvert seulement.
- **Fait.** Quand une Simple jambe, une Double jambe ou un 1 jambe 2 jambe (normal ou spécial) est esquivé dans un
  combat du monde, celui qui a esquivé voit le bouton « Prendre le dos +2 » pendant 1,5 s, dans la case du tour,
  juste au-dessus des actions (52 px de haut, rouge au liseré doré comme le bouton « Double jambe » du monde, un
  liseré qui se vide). Touché à temps : +2, la ligne du récit, le score, l'image du passage arrière (déjà en ligne,
  aucune nouvelle image). Sinon rien. Les effets de l'Esquive ne changent pas.
- **Comment un combat du monde se reconnaît.** Il n'y avait pas de drapeau commun (seulement un repère par
  adversaire : `S.malik`, `S.gardien`…, posé après le lancement). Ajout d'une option explicite `monde`, éteinte par
  défaut : les sept lanceurs du monde (Malik, Île des Lutteurs, avis de recherche, gardiens, Rival, Toto, Coureur)
  la lèvent, `lancer` la passe à la Partie, qui la passe au moteur (`creerCombat(…, { monde: true })`). Hors du
  monde, l'état du combat et son rapport n'ont aucun champ en plus : tout reste strictement identique.
- **Choix prudents, à confirmer par Corentin** (questions posées en QCM) :
  1. « Si Bleu bien positionné » : retenu le plus simple, l'occasion existe à chaque esquive aux jambes réussie.
  2. L'adversaire dirigé par l'ordinateur ne prend pas le dos (`REGLES.priseDeDos.chanceOrdi` à 0).
  3. Les 2 points comptent tout de suite, mais l'écart de 10 points n'est constaté qu'à la fin du tour suivant ;
     pas d'occasion quand le tour a fini la période ou le combat.
- **Constat utile** : Malik (German suplex, Défense, Matraquage, Contre) n'a aucune attaque aux jambes : le bouton
  n'apparaît jamais contre lui. Il apparaît contre le Rival (1 jambe 2 jambe), et contre tout adversaire du monde qui
  a une Simple jambe, une Double jambe ou un 1 jambe 2 jambe, à condition que le lutteur du joueur ait l'Esquive.
- **Chiffres** : `REGLES.priseDeDos`. **Règle** : `src/moteur/combat.ts`. **Tests** : `tests/prise-de-dos.test.ts`
  (23 tests : occasion dans le monde seulement et sur attaque aux jambes esquivée seulement, +2 si saisie, rien si
  délai passé, rien hors du monde, combat rejoué à l'identique).
- **Vu à l'écran** (aperçu local, 390 × 844, réseau bloqué, combat contre le Rival avec une carte qui a l'Esquive) :
  le bouton apparaît, disparaît seul après le délai sans rien changer au score ; touché, le score passe de 0 à 2 et le
  récit ajoute « marque 2 points · il passe dans le dos après son esquive ».

## Se relever après une action de lutte (Corentin, 10/12/2026 ; fait par un agent)

Demande de Corentin, après avoir essayé la double jambe (« très bien ! ») : « Il faut simuler aussi la manière dont les personnages
se relèvent (sur le dos : il roule sur le côté puis à plat ventre puis à 4 pattes puis à genoux puis un genou au sol un pied
d'appui puis se redresse debout ; sur l'adversaire qui est à plat ventre (s'il enchaîne au sol garder son animation de base)
s'appuie sur l'adversaire pour déplier ses jambes puis redresse le haut de son corps jusqu'à être debout ; si d'autres situations
non traitées existent leur trouver une logique de mouvement) ».

- **Fait.** Une seule chaîne de temps (`REGLES.monde.releve.chaine`) : dos → côté → à plat ventre → à quatre pattes → à genoux →
  un genou et un pied → debout. La double jambe s'arrête maintenant au sol (1,65 s) ; le relevé prend la suite.
- **Positions de fin recensées, et leur relevé** (`REGLES.monde.releve.positions`) :

  | Position | Quand, aujourd'hui | Relevé |
  |---|---|---|
  | sur le dos | celui qui subit la double jambe (renversement, au sol) | les six temps |
  | sur l'adversaire | l'attaquant à la fin de la double jambe | appui sur lui (jambes dépliées) → haut du corps → debout |
  | sur l'adversaire, sans adversaire | le personnage n'est plus là | comme à plat ventre |
  | un genou et un pied | l'attaquant arrêté pendant son plongeon | il pousse sur sa jambe → debout |
  | debout | action arrêtée pendant l'approche | il se redresse |
  | sur le côté, à plat ventre, à quatre pattes, à genoux | aucune action n'y finit encore (prêtes pour les scènes de combat) | la chaîne, à partir de ce temps |
  | assis | aucune action n'y finit encore | il ramène un pied sous lui → un genou et un pied → debout |
  | changement de lieu pendant l'action ou le relevé | le décor est reconstruit | tout le monde debout tout de suite (le personnage n'est plus affiché) |

- **Ordre et durées.** L'attaquant d'abord ; celui du dessous s'installe sur le dos et attend que l'autre ne pèse plus sur lui
  (fin du temps « appui », 0,75 s), puis roule. Une fois debout, chacun revient à sa place en marchant. Le joueur reprend la main
  dès qu'il est relevé : mesuré par le robot, **4,2 s** après le bouton (avant : 2,5 s) ; tout est fini à **6,4 s**, et Eric dit
  alors sa phrase.
- **Choix de Claude, faits seul (à confirmer par Corentin) :**
  - *Le joueur n'attend pas Eric.* Il reprend la main dès qu'il est debout à sa place ; Eric finit de se relever seul. Le bouton
    « Double jambe » ne revient que lorsqu'Eric est debout.
  - *Chacun revient à sa place.* L'attaquant se relève au-dessus d'Eric, puis recule jusqu'à l'endroit d'où il est parti ; Eric se
    relève là où il est tombé (au milieu de son corps), dos au joueur puisqu'il a roulé, puis se retourne en revenant.
  - *Le corps est posé sur le sol par le calcul.* À chaque instant, le point le plus bas (pied, main, hanche, épaule ou tête, d'après
    des proportions réglées dans `gabarit`) touche le sol : ni pied dessous, ni personne en l'air. Un test le vérifie pour toutes
    les positions.
  - *Assis rejoint « un genou et un pied »*, et non « à quatre pattes » : c'est le geste le plus court.
- **Limites connues (franchement).** Les pièces ne plient pas : « à quatre pattes » ressemble à une planche haute, « à genoux » a
  les jambes droites tirées en arrière, « un genou au sol » est une fente ; quand une jambe passe sous le corps, il remonte d'une
  vingtaine de centimètres puis redescend. Les corps se traversent encore (la jambe d'Eric dans le joueur quand il roule). Dans
  une salle, Eric peut tomber et se relever dans un meuble. Les pieds glissent un peu d'un temps à l'autre.
- **Robot.** `ACTION=1 node outils/apercu-jeu/essai.mjs` suit maintenant le relevé : les temps de chacun dans l'ordre, l'instant où
  le joueur reprend la main (et qu'il peut bouger pendant qu'Eric se relève), les deux debout à leur place à la fin.
- **Tests.** `tests/releve.test.ts` (16 tests), `tests/action-monde.test.ts` mis à jour.

## Combats 3D et lutteur autonome : étude et page de décision (Corentin, 10/12/2026)

- Demande : « les combats doivent être la partie la plus réussie du jeu » ; chercher les bibliothèques de mouvements
  pour animer les personnages 3D ; prévoir un lutteur dirigé par le jeu, autonome, en 3 niveaux de difficulté.
- Étude (recherche web, aucune page officielle lue : prix et licences à vérifier avant tout achat) : aucune
  bibliothèque ne propose de lutte olympique à deux corps ; le frein principal est l'absence de coude et de genou
  (modèles en 6 pièces rigides) ; proposition : squelette d'environ 22 os avec une quinzaine de pièces rigides, puis
  filière « vidéos de Corentin → capture de mouvement → nettoyage Blender/Cascadeur », avec repli sur des poses à la
  main d'après la vidéo ; premier essai sur la double jambe.
- État de l'ordinateur en combat (`src/moteur/ia.ts`, `REGLES.ia`) : 3 niveaux, aucun ne lit le score, la période ni
  les tours restants ; facile et normal jouent au hasard ; aucun style par personnage ; mesures `npm run niveaux`
  antérieures à la refonte du 09/12.
- Page de décision (14 questions, réponses dans `reponses/corentin`) : https://claude.ai/artifact/HMrLpvi2fBsTzXoiWCBMXN
  (slug 847b807f-7414-47e8-a5b2-e1f3a3c0b951). Rien n'est codé tant que Corentin n'a pas répondu.

## Prendre le dos : les réponses de Corentin au QCM (10/12/2026)

- **« Si Bleu bien positionné »** : le bouton n'apparaît que si l'esquive a donné la **Vision de jeu** à celui qui
  esquive. C'est le tirage 1 fois sur 2 qui existait déjà : il n'y a pas de second tirage. Réglage
  `REGLES.priseDeDos.condition` (« vision » ; « toujours » rend l'ancien comportement). La condition vaut aussi pour
  l'ordinateur.
- **L'ordinateur qui esquive** prend le dos selon son niveau : facile jamais, normal 1 fois sur 3, fort 2 fois sur 3
  (`REGLES.priseDeDos.chanceOrdi`, par la fonction unique du hasard ; aucun tirage au niveau facile ni sans occasion).
  Le joueur le voit : ligne du récit, +2 au score adverse, image du passage arrière en bleu. La prise de dos de
  l'ordinateur est notée dans le rapport du combat : il se rejoue à l'identique (testé sur 400 combats par niveau).
- **Durée** : 1,5 s, inchangée.
- **Écart de 10 points** : si les 2 points font 10 d'écart, la période s'arrête **tout de suite** (joueur comme
  ordinateur). La règle de fin de période par écart n'est pas recopiée : elle est sortie dans une seule fonction
  (`finParEcart`, `src/moteur/combat.ts`) qui sert à la fin de chaque tour (combat classique et combat rapide) et à
  la prise de dos ; les autres combats se déroulent exactement comme avant (mêmes lignes de récit). À l'écran, la
  pause de fin de période habituelle s'affiche après l'appui.
- **Correction d'un constat du rapport précédent** : Malik a bien une Double jambe, mais seulement quand sa carte
  est Légendaire ou Champion du Monde (affrontements 4 et 5 du jour). Aux affrontements 1 à 3 (carte Épique : German
  suplex, Défense, Matraquage, Contre), il n'a aucune attaque aux jambes.
- **Qui peut prendre le dos du joueur aujourd'hui** (adversaires du monde qui ont l'Esquive) : Jasur (pont de l'Île
  Sociale) et Almaz (pont de l'Île du Sable), niveau normal ; leurs habillages sur l'Île des Lutteurs ; et le lutteur
  de l'avis de recherche quand sa carte a l'Esquive.
- **Tests** : `tests/prise-de-dos.test.ts`, 36 tests.
- **Vu à l'écran** (aperçu local, 390 × 844, réseau bloqué) : contre Almaz, niveau normal, l'ordinateur esquive une
  Simple jambe et prend le dos (6 - 6 devient 6 - 8, « Almaz Terekov marque 2 points · il passe dans le dos après son
  esquive », image du passage arrière en bleu). L'arrêt de la période sur l'écart de 10 points n'a pas été vu à
  l'écran (situation trop rare à provoquer sans tricher) : il est couvert par les tests.
- **Inventaire demandé par Corentin** (rapport seul, aucune carte modifiée) : les cartes et adversaires qui n'ont pas
  les quatre familles d'action (attaque, défense, contre, feinte), avec une proposition pour chacun. Remis au
  coordinateur ; rien n'est décidé.

## Cartes à niveaux : les trois étapes sont codées (agent, 10/12/2026)

Dans le monde ouvert seulement. Chiffres : `REGLES.cartesNiveaux` ; règles : `src/moteur/cartes-niveaux.ts` ; lien avec
la sauvegarde : `src/page/equipe-monde.ts` ; écrans : `src/page/ecrans/equipe-monde.ts` (sac à dos, fin de combat).

- **Étape 1, règles et tests** (26 tests, `tests/cartes-niveaux.test.ts`) : plafonds 10 / 15 / 20 / 25 / 30, courbe de
  Mon lutteur, gains automatiques, fusion sans son bonus en %, Coachs (six personnes) et Lutteurs, équipe du monde à
  part (`equipeMonde` dans la sauvegarde), partage 100 % / 50 %, Darius coach, rangement doux, une personne = un niveau.
- **Étape 2, mesure** (`npx tsx scripts/simuler-cartes-niveaux.ts 160 60 8`) : Mon lutteur n'était plus devant.

  | | Avant | Après |
  |---|---|---|
  | Chiffres de Mon lutteur (plafonds Force / Récup. / Endurance) | 230 / 57 % / 59 | 230 / 58 % / 60 |
  | Prix de l'Endurance | 6 points = +1 | 4 points = +1 |
  | Points pour tout monter (58 au niveau 30) | 70 | 66 |
  | Mon lutteur niveau 30, la moins bonne répartition | 65,1 % | 69,4 % |
  | Mon lutteur niveau 30, répartition équilibrée | 66,5 % | 70,1 % |
  | Mon lutteur niveau 30, la meilleure répartition | 69,6 % | 71,8 % |
  | Légendaire au plafond (niveau 25) | 66,2 % | 66,2 % |
  | Légendaire fusionnée Champion du Monde (niveau 30) | 68,5 % | 68,5 % |

  Niveaux 1, 5, 10, 15, 20, 25, 30 en répartition équilibrée : avant 41,0 / 43,7 / 49,5 / 53,2 / 55,1 / 63,0 / 66,5 % ;
  après 41,0 / 43,7 / 50,1 / 53,1 / 61,6 / 66,4 / 70,1 %. Repères des cartes dans le monde (niveau 1 puis plafond) :
  Communes 45,8 → 47,8 % ; Rares 50,4 → 51,9 % ; Épiques 56,1 → 62,0 % ; Légendaires 61,9 → 66,2 %. Le niveau 1 et le
  prix de la Force et de la Récupération ne changent pas. Non mesuré : un Champion du Monde de naissance au niveau 30.
- **Étape 3, écrans** : le sac à dos montre l'équipe du monde (Coach ou Darius, Lutteurs, niveaux, barres) ; la fin
  d'un combat du monde montre « Expérience de l'équipe » ; Darius explique le rangement une seule fois.
- **Choix prudents faits par l'agent, à confirmer** (QCM dans le rapport) : Mon lutteur au bord du tapis reçoit 50 %
  (décision 2 ; avant : rien, `partage.monLutteurAuBord`) ; les buffs comptent dans le monde comme avant ; les places
  de Lutteurs s'ouvrent comme celles de « Mon équipe » ; Darius coach ne compte pas pour le bonus d'équipe et a son
  propre niveau (clé `darius-coach`), même si le joueur a aussi la carte Darius ; les cartes à plusieurs personnes
  comptent à part ; l'avis de recherche ne donne toujours pas d'expérience (comme avant) ; le tapis « Mon équipe » du
  monde règle toujours l'équipe des tournois, pas celle du monde.
- **Image manquante** : Darius « tenue de coach WBC, short de sport, débardeur, carnet de notes » (l'illustration
  actuelle de Darius est utilisée, en rond, dans le sac).
- **Pas fait** : regrouper les skins d'une personne dans la Collection (choix du skin affiché, objets rendus) ; une
  carte gagnée est toujours proposée à « Mon équipe », pas à l'équipe du monde ; niveau visible sur la fiche d'une carte.


## La montre connectée : le guide du joueur dans le monde (Corentin, 10/12/2026)

- Constat : les quelque 128 répliques de Darius et Cocoach de l'ancienne version (`src/page/dialogues.ts`) ne se
  jouent pas dans le monde ; le joueur n'y est pas guidé (pas d'accueil à l'arrivée, conseils qui parlent de menus).
- Demande de Corentin : un objet « montre connectée » qui sert d'interface de dialogue avec Darius, Cocoach et
  d'autres personnages, et qui tient le joueur informé.
- Réponses au QCM : **Darius remet la montre à l'arrivée sur la piste** ; **elle remplace le médaillon de Darius**
  (JARVIS garde le sien) ; les scènes sont **réécrites pour le monde, sans relecture préalable** (« je te fais
  confiance, inspire-toi des scénarios de jeu qui marchent et que les joueurs aiment, en gardant le ton WBC, les
  anecdotes et les infos ») ; peuvent écrire : **JARVIS, les adversaires, les proches, les gardiens des ponts**.

## Combats 3D et lutteur autonome : les 14 réponses de Corentin (10/12/2026)

Page https://claude.ai/artifact/HMrLpvi2fBsTzXoiWCBMXN, réponses lues dans `reponses/corentin`.

- **Squelette** : « Oui on refait les personnages sur ce gabarit, préviens au plus vite la session locale. » Fait :
  gabarit à 15 pièces rigides articulées (Hips ; Body, Head ; LeftArm, LeftForeArm, LeftHand et le côté droit ;
  LeftLeg, LeftShin, LeftFoot et le côté droit), pivots sur les articulations, longueurs communes à tous, sans
  squelette skinné. Message posté sur le fil n° 244 (commentaire 7578342710) ; il remplace la consigne « six pièces »
  des fiches de personnages. Ordre demandé : gardien et Cocoach, puis les 14 créateurs, puis le reste.
- **Filière** : **poses à la main** pour les scènes de combat. Note : « On pourra acheter des mouvements de catch et
  des danses / emotes que le personnage pourra faire quand il faut dans le jeu » (plus tard, licence à vérifier).
- **Tournage** : oui mais plus tard ; adultes seulement ; 2 ou 3 téléphones posés. Les vidéos serviront de modèle.
- **Budget** : environ 50 $ pour l'essai, puis on décide ; prix exacts à donner avant tout achat.
- **Où se jouent les scènes** : sur le tapis d'essai d'abord, puis dans les combats du monde ouvert.
- **Passer l'animation** : un réglage « normal ou rapide », modifiable quand le joueur veut.
- **Lutteur dirigé par le jeu** : un seul cerveau qui connaît toutes les règles, en 3 niveaux ; le facile fait des
  erreurs de débutant qui ont du sens ; cibles pour un joueur qui sait jouer : **80 % / 60 % / 45 %** de victoires
  contre facile / normal / fort ; un style de lutte pour chaque personnage du monde ; dans le monde ouvert d'abord.
- **Ordre** : les deux chantiers en même temps.

## Les créateurs en 3D dans le monde, et le casier n° 13 (Corentin, 10/12/2026)

- Demande de Corentin : brancher les créateurs livrés le 8 décembre (16 personnages en six pièces rigides, et le casier
  n° 13) à la place de leur silhouette, avec la même marche et les mêmes réactions que les modèles déjà branchés.
- **Branchés** (11 créateurs, 15 emplacements) : Eric (Vestiaire, École), Tony (Forge, École), Resul (facteur, École),
  David (École), Jo (Boutique, Marché de Noël), Quentin, Malik, Christophe (Île du Sable), Tengiz et Pedro (ponts),
  Cocoach (Route des Nations, avant et après son combat ; c'est aussi le modèle du joueur). Le **casier n° 13** remplace
  son meuble derrière le Vestiaire.
- **Eric** : le « gardien » du premier essai (`gardien.glb`) est retiré ; Eric porte son modèle livré partout.
- **Pas branchés, et pourquoi** :
  - **Marwan, Johnny** : l'écusson de leur modèle est l'emblème **Nemea** ; **Yalouz, Yanis** : le monogramme **YZ**.
    La consigne de la mission interdit de ranger dans le dépôt un modèle qui porte le logo d'un tiers. Ce sont des
    marques partenaires déjà présentes dans le jeu (cartes, stands) : la décision revient à Corentin. Les fichiers
    allégés sont prêts hors du dépôt ; les brancher = copier le fichier et ajouter une ligne dans `REGLES.monde.modeles`.
  - **Micka** : aucun personnage du monde ne le représente aujourd'hui.
- **En attendant leur tenue** : les professeurs « incognito » (E., T., R.) et Jo au Marché de Noël portent leur modèle
  habituel. Leurs modèles à part (incognito, tenue de Noël) ne sont pas livrés. À confirmer par Corentin.
- **Allègement** : 4,1 Mo livrés → 1,6 Mo (17 fichiers) ; 1,19 Mo dans le dépôt (12 fichiers). Le réglage essayé le
  matin (`gltf-transform optimize --compress quantize`) cassait les articulations (le pivot de chaque pièce partait au
  milieu de la pièce) : remplacé par `outils/pieces-a-joindre/alleger-glb.mjs`. Vérifié fichier par fichier : pivots
  identiques, image identique (repos et pose de marche, quatre angles).
- **Chargement à la demande** : un modèle n'est lu que la première fois qu'un lieu en a besoin. En ligne, chaque modèle
  devient un fichier à part (`monde-<nom>-….js`) à côté de `monde.js` (extension `moduleMonde` de `vite.config.ts`).
  Mesuré dans l'aperçu : à l'arrivée sur l'Île principale, 4 modèles lus (Cocoach, Quentin, Resul, le casier) ; les
  autres au fil des lieux.
- **Marche** : un personnage qui a son modèle balance bras et jambes en se promenant (même règle que le joueur,
  `balancement` dans `src/moteur/modeles-monde.ts`).
- **Double jambe** : le bouton apparaît maintenant près de tous ces personnages (y compris Malik et les gardiens de
  pont, qui proposent un combat). Ils répondent par la phrase « surpris » ; lancer leur combat à la place reste prévu,
  pas branché (`REGLES.monde.action.combats`).
- **Casier n° 13** : 2,6 m (réglable, `REGLES.monde.modeles.objets`), sa porte tourne quand il s'ouvre.
- **Non vérifié** : le rendu sur un vrai iPhone (Safari) ; l'écusson est en WebP, format que le jeu utilise déjà
  partout, mais l'essai n'a été fait que dans Chrome. Cocoach après son combat (même modèle, même code) n'a pas été vu
  à l'écran. L'ouverture de la porte du casier (récompense de la quête mystère) n'a pas été jouée par le robot.
- **Robot** (aperçu final, réseau bloqué) : `LIEU=ile`, `LIEU=club`, `LIEU=ecole`, `LIEU=vestiaire`, `ACTION=1` et
  `MALIK=1` passent, sans défaut, sans sortie réseau, sans erreur. La double jambe sur Eric (son nouveau modèle) se
  joue jusqu'au bout : main rendue à 4,26 s, tout fini à 6,46 s.
- **Tests** : `tests/modeles-monde.test.ts` (13 tests). Photos : dossier de travail de l'agent (`agent-createurs/photos/`).

## Créateurs 3D : réponses de Corentin (10/12/2026)

- **Marwan, Johnny (emblème Nemea), Yalouz, Yanis (monogramme « YZ »)** : « les brancher tels quels ». Choix fait par
  Corentin en connaissance de cause (l'option précisait « seulement si tu as l'accord de Nemea et de Yalouz/Yanis ») :
  exception à la règle « pas de logo de tiers dans le dépôt », pour ces quatre écussons seulement.
- **Double jambe sur un personnage qui propose un combat** (Malik, gardiens des ponts…) : l'action se joue, l'autre se
  relève, dit une phrase, puis **son combat se lance**. Sur un personnage sans combat : il réagit de façon drôle et
  **fait semblant de vouloir lutter**.
- **Joueur et Cocoach jumeaux** : on laisse en attendant l'aventurier.

## Compteur « joueurs qui ont testé la bêta » (Corentin, 10/12/2026)

- Demande : un petit compteur où l'on voit le chiffre grimper ; au toucher, une bulle « nombre de joueurs qui ont
  testé ! » ; compter les visites de la démo, sans le compte de Corentin ni les comptes testeurs de Claude.
- Contrainte : la démo (…/beta/) est coupée du serveur et ne connaît aucun compte.
- Réponses au QCM : on compte **dans le vrai jeu, au clic sur la bannière « Bêta 2.0 »** (exception explicite à la
  règle « rien ne touche le serveur ni main », pour ce compteur seulement : une règle serveur et une fusion sur main
  seront nécessaires) ; on compte **les joueurs différents** ; le compteur s'affiche **dans le Hall de la démo**.
- Principe retenu : le vrai jeu compte et transmet le chiffre à la démo dans le lien de la bannière ; la démo reste
  coupée du serveur.

## Consignes de Corentin avant la nuit (10/12/2026)

- **Images** : « Pour les designs et illustrations qui seront générés par la suite, je t'autorise à les publier et les
  fusionner pour qu'on ait en direct les rendus sur le jeu. » Compris ainsi (interprétation de Claude) : dès qu'une
  image générée arrive, elle est intégrée dans `monde-ouvert` et l'aperçu est mis à jour, sans redemander.
- **Compteur** : « Plus d'exception pour les comptes Claude et le mien, le compteur compte toutes les personnes qui ont
  testé. » Il s'affiche aussi **près de l'entrée de la bêta sur l'accueil**, avant de cliquer, en plus du Hall.
- **Au clic sur la bêta 2.0** : on explique au joueur que ses données (collection et niveau) sont sauvegardées et lui
  seront réattribuées en cadeau le 25, après le lancement de la version officielle.
- **Départ de la bêta** : le joueur recommence avec une équipe déjà prête et jouable de la série Classique.
- **Autorisation** : « Dès qu'on est bon je te laisse publier et fusionner. » Vaut pour ce qui précède (compteur,
  fenêtre d'explication, départ de la bêta), une fois vérifié.

## La double jambe lance le combat, ou fait rire ; Marwan, Johnny, Yalouz et Yanis branchés (agent, 10/12/2026)

Deux décisions de Corentin (section précédente), codées ensemble.

**1. La suite de la double jambe** (`src/moteur/suite-action.ts`, `REGLES.monde.action` : `suite`, `combats`, `semblant`).
- **Personnage qui propose un combat, combat disponible** : la double jambe, les relevés, une phrase à lui (1,5 s), puis
  **sa fenêtre s'ouvre, comme quand on lui parle** : mêmes conditions, mêmes choix. Deux choix (« avec mon lutteur » /
  « mon équipe ») : le joueur choisit. Un seul choix, et c'est le combat : lancé tout de suite. Si le personnage a autre
  chose à dire d'abord (un cadeau, une quête mystère), c'est cette fenêtre qui s'ouvre : rien n'est sauté.
- **Liste exacte, tirée du code** : Malik ; les gardiens des ponts (Tengiz, Pedro, Bakary, Jasur, Almaz, Kian, Levan,
  Cocoach de la Route des Nations) ; le Rival ; Toto ; le Coureur ; les cinq fantômes de l'Île des Lutteurs ; le lutteur
  de l'avis de recherche. Non couverts : le personnage du Défi du jour et les lutteurs du Club (« S'entraîner ») : ils
  n'ont pas de modèle 3D, et leurs conditions sont côté écran, pas dans les règles.
- **Combat pas disponible** : rien n'est lancé, aucune récompense, aucun compteur. Il fait semblant de vouloir lutter
  et sa première phrase dit pourquoi : Malik (journée finie), gardien (déjà battu ; pas encore son tour), Toto (pas
  encore la troisième rencontre), fantôme de l'île (déjà battu ; pas son jour ; combat du jour joué ; rattrapages
  finis), avis de recherche (combat du jour joué). Les autres cas : une phrase commune.
- **Ce qu'on voit vraiment aujourd'hui** : le bouton n'apparaît que près d'un personnage qui a son modèle 3D. Parmi
  ceux qui combattent, seuls Malik, Tengiz, Pedro et Cocoach en ont un. Et le défi d'un gardien de pont s'impose à
  3,6 m de lui, avant que la double jambe (3,4 m) soit à portée ; refusé, il renvoie au début du pont. **En pratique,
  Malik est le seul sur qui la double jambe lance un combat.** Question posée à Corentin pour les gardiens.
- **Personnage sans combat** : une garde pour rire de 2,4 s (bras levés, sautillements, changement de jambe avant ;
  `src/monde/poses-semblant.ts`) et une phrase à lui : 2 ou 3 par personne (Eric, Tony, Resul, David, Jo, Quentin,
  Christophe, Cocoach, Marwan, Johnny, Yalouz, Yanis), écrites sur leur rôle dans le jeu, sans rien inventer sur les
  vraies personnes. Ensuite deux « encore toi ? », puis il est lassé (phrase courte, plus de garde). Le compte repart
  quand on change de lieu. Le joueur a la main pendant toute la garde.
- **Sécurités** : le combat ne se lance pas si le joueur est à plus de 7 m, a changé de lieu ou d'écran, ou a une
  fenêtre importante ouverte ; pas de deuxième double jambe pendant la phrase d'avant combat ; la fenêtre ouverte par
  la double jambe se referme si le joueur s'en va.
- **Remplacé** : les « styles » de réaction (`styles`, `reactions`, « vieux maître », « surpris ») et la liste vide
  `combats: []`. Les phrases d'Eric sont réécrites pour la garde pour rire.
- **Tests** : `tests/suite-action.test.ts` (14 tests, un par règle). **Robot** `ACTION=1` : Eric fait semblant
  (garde vue, phrase à l'écran, le joueur a la main), six doubles jambes de suite (ses trois phrases, deux « encore »,
  lassé sans la garde) ; Malik : sa phrase, puis sa fenêtre 1,5 à 1,8 s après, avec ses deux choix, pièces et compteur
  inchangés ; Malik journée finie : il fait semblant, aucune fenêtre. Sans défaut, sans sortie réseau.

**2. Marwan, Johnny, Yalouz, Yanis** : branchés tels quels (`REGLES.monde.modeles`), là où ils apparaissent.
- Marwan et Johnny : la Boutique (`boutique-evenement`, `boutique-evenement-2`) et le stand Nemea de l'Île d'événement.
  Yalouz et Yanis : l'Île de la Montagne et le stand Yalouz de l'Île d'événement.
- **Exception explicite** de Corentin à la règle « pas de logo de tiers » : l'emblème Nemea (Marwan, Johnny) et le
  monogramme « YZ » (Yalouz, Yanis), **pour ces quatre fichiers seulement** (`ecussonsPartenaires`, gardé par un test).
- 16 modèles dans le dépôt, 1,52 Mo. Micka reste dehors (aucune place dans le monde).

**Non vérifié** : la double jambe sur un gardien de pont, le Rival, Toto, le Coureur, un fantôme de l'île ou le lutteur
recherché n'a pas pu être jouée à l'écran (pas de modèle 3D, ou défi qui s'impose avant) : leurs règles sont testées,
pas leur affichage. Le rendu sur un vrai iPhone (Safari). Photos : dossier de travail de l'agent (`agent-action2/photos/`).


## La montre connectée : ce qui est construit (10/12/2026)

- **Règles sans affichage** : `src/moteur/montre.ts` (boîte de messages, lu / non lu, historique borné, déclencheurs
  « une seule fois », but du moment et sa cible, chemin de « Y aller », remise). **Chiffres** : `REGLES.montre`.
  **Tous les textes** : `src/moteur/montre-textes.ts`. **Tests** : `tests/montre.test.ts` (31), un par règle.
- **Remise** : à la première entrée dans le monde (personnage choisi), la scène d'arrivée se joue toute seule, en
  bulles (Darius et Cocoach, 7 répliques, « Suite » / « Passer »). C'est la seule scène qui s'impose : tout le reste
  arrive comme un **message** (le rond bouge un instant, le téléphone vibre s'il sait le faire et si le joueur a gardé
  les vibrations, un petit mot dit qui écrit) et se lit quand le joueur ouvre sa montre.
- **Premier but** : gagner un combat contre Malik, à la Maison du club (le voisin de la piste ; ses combats
  comptent pour la montre même s'ils ne comptent pas dans les victoires du jeu). Tant que ce n'est pas fait, personne
  d'autre n'écrit.
- **Le rond « Montre »** remplace le médaillon de Darius sous la mini-carte : toujours visible une fois la montre
  reçue, il montre le visage de celui qui a écrit et une pastille de non-lus. Joueur inactif : JARVIS vient à sa
  gauche, la flèche se pose, l'œuf de la quête mystère tourne autour de la montre (comme avant autour de Darius).
  La ligne d'objectif en haut de l'écran ouvre aussi la montre.
- **L'écran de la montre** (fenêtre sur le monde, fond « histoire », une des 17 illustrations) : le but du moment
  et « Y aller », les conversations par personnage (visage, non-lus, dernière phrase), l'historique d'une
  conversation, « Relire ». **« Y aller » n'ouvre aucune fenêtre** : il referme la montre et pose la flèche vers le
  lieu (porte du bâtiment, navette ou pont si la cible est ailleurs).
- **Qui écrit, et quand** : Darius et Cocoach (première victoire, sachet à ouvrir, équipe, fusion, boutique, club,
  premier pont, Route des Nations, quête mystère, et chaque scène de l'histoire, réécrite pour le monde) ; Malik (une
  fois par jour s'il reste un entraînement) ; le Rival (quand il se pose quelque part) ; Toto et la Maman de Coco
  (une fois par semaine) ; le Papa de Coco (quand il apparaît) ; Corentin (une fois) ; Resul le facteur (le colis du
  jour) ; le gardien du prochain pont ; JARVIS (premier endroit fermé rencontré, nouveautés du Hall une fois par
  semaine). Un message à la fois, espacés de `ecartMs` (15 s).
- **Joueur qui avait déjà avancé** (une position enregistrée dans le monde et au moins une victoire) : pas de scène
  d'arrivée, un accueil court ; ce qui est déjà vrai pour lui est noté sans message (rien n'est rejoué). À confirmer.
- **Sauvegarde** : champ `montre` (facultatif). Un correspondant ou un texte inconnu (version plus récente) est gardé.
- **Scènes réécrites** : les 54 scènes de `src/page/dialogues.ts` (151 répliques) ont leur version « monde » dans
  `SCENES_MONTRE` (mêmes clés, mêmes anecdotes, lieux à pied au lieu d'onglets) ; `dialogues.ts` n'est pas touché :
  l'ancienne version du jeu garde ses textes. Les 33 guides d'étape de l'histoire (`GUIDES_MONTRE`) et les buts du
  moment (`OBJECTIFS_MONTRE`) nomment un lieu, plus un onglet.
- **Robot** : `MONTRE=1 node outils/apercu-jeu/essai.mjs`. Dans les autres parcours, le robot passe la scène
  d'arrivée dès qu'elle s'affiche.
- **Images à faire générer** (rien n'a été créé ; dessins provisoires) : l'icône de la montre (rond sous la
  mini-carte) ; les visages de la Maman de Coco, du Papa de Coco et de Toto (leur initiale en attendant).
- **À vérifier avec Corentin** : la règle « joueur qui avait déjà avancé » ; le premier but (Malik) ; le rythme des
  messages ; les lieux où se valide chaque étape de l'histoire (`REGLES.montre.histoire`).

## Le lutteur dirigé par le jeu : ce qui est fait et mesuré (10/12/2026)

Demande de Corentin (ci-dessus) : un seul cerveau, 3 niveaux, erreurs de débutant qui ont du sens, 80 % / 60 % / 45 %,
un style par personnage, dans le monde ouvert d'abord. Détail des règles : cahier des charges, « Le lutteur dirigé
par le jeu ».

- **Fait** : `src/moteur/cerveau.ts` (le cerveau), `src/moteur/styles.ts`, chiffres dans `REGLES.cerveau`. Branché
  seulement sur les combats lancés avec l'option `monde`. Hors du monde : 600 combats à graines fixes (classique,
  rapide, enchaînement, infini, automatique × 3 niveaux) donnent exactement le même déroulé qu'avant.
- **Taux de victoire du joueur simulé** (2 000 combats du monde par case, cartes au hasard, graines fixes ;
  ancien ordinateur → cerveau) :

| Adversaire | Joueur au hasard | Joueur à habitudes | Joueur expérimenté | Cible |
|---|---|---|---|---|
| Facile | 60,7 % → 54,1 % | 52,1 % → 52,7 % | 79,8 % → **80,3 %** | 80 % |
| Normal | 49,7 % → 38,7 % | 44,3 % → 35,6 % | 68,8 % → **60,0 %** | 60 % |
| Fort | 32,6 % → 28,4 % | 26,6 % → 22,4 % | 53,8 % → **46,0 %** | 45 % |

- **À savoir** : le joueur « au hasard » (un débutant complet) gagne un peu moins qu'avant contre le facile (54 % au
  lieu de 61 %) : le nouveau facile se trompe comme un débutant, mais ne joue plus « l'action la moins bonne ».
- **Le fort est retenu** : à pleine puissance, le joueur expérimenté ne gagne que 28 % des combats. Pour tenir la
  cible de 45 %, le fort hésite entre deux choix qui se valent presque (`hesitation` 0,33).
- **La Fuite** : laissée éteinte. Mesuré sur 600 combats : si le cerveau fort a le droit de fuir, le joueur
  expérimenté tombe de 46 % à 30 % de victoires. La Fuite au bon moment est donc très forte ; à décider par Corentin.
- **Lire deux tours devant** : pas de gain mesuré (150 combats), 15 à 30 fois plus lent. Laissé éteint.
- **Temps d'une décision** (ordinateur de mesure) : fort 2,8 ms en moyenne, pire cas 17 ms ; normal 1,2 ms ; facile
  0,4 ms. Non mesuré sur un vrai iPhone (compter 3 à 5 fois plus : toujours instantané).
- **Force de chaque style** (joueur expérimenté, 600 combats par case) :

| Style | Ce qu'il fait | Facile | Normal | Fort |
|---|---|---|---|---|
| Équilibré | aucun penchant | 77,8 % | 62,2 % | 47,5 % |
| Attaquant | attaque plus, défend moins, tient moins à son endurance | 78,2 % | 62,7 % | 50,7 % |
| Contreur | contre plus, défend un peu plus, attaque moins | 77,0 % | 59,7 % | 48,7 % |
| Endurant | défend un peu plus, garde sa barre d'endurance | 77,2 % | 61,8 % | 46,3 % |
| Rusé | feinte plus | 77,0 % | 61,2 % | 46,2 % |
| Technicien | cherche ses combos, sort un peu plus son action spéciale | 78,2 % | 63,5 % | 47,0 % |
| Finisseur | sort son action spéciale, attaque un peu plus | 78,5 % | 61,3 % | 47,3 % |

- **Chaque personnage** (600 combats par ligne, sa carte contre une carte au hasard) :

| Adversaire | Style | Niveau | Avec son style | Sans style |
|---|---|---|---|---|
| Malik | Attaquant | facile / normal / fort | 69,2 % / 44,0 % / 29,2 % | 68,7 % / 44,2 % / 25,8 % |
| Enzo Varga, le Rival (grade 1) | Technicien | facile / normal | 92,2 % / 72,8 % | 92,7 % / 74,5 % |
| Enzo Varga, le Rival (grade 2) | Technicien | normal / fort | 72,8 % / 45,3 % | 70,7 % / 45,8 % |
| Toto | Contreur | fort | 21,2 % | 19,8 % |
| Le Coureur | Endurant | normal | 58,2 % | 56,8 % |
| Tengiz (gardien) | Attaquant | facile | 79,7 % | 79,5 % |
| Pedro (gardien) | Rusé | normal | 62,3 % | 63,0 % |
| Bakary (gardien) | Finisseur | normal | 73,0 % | 75,2 % |
| Jasur (gardien) | Rusé | normal | 58,0 % | 57,8 % |
| Almaz (gardien) | Contreur | normal | 49,5 % | 53,8 % |
| Kian (gardien) | Endurant | normal | 50,0 % | 48,0 % |
| Levan (gardien) | Finisseur | fort | 24,7 % | 24,8 % |
| Cocoach | Technicien | facile | 76,2 % | 76,5 % |

- **Questions ouvertes pour Corentin** : autoriser la Fuite au cerveau ; garder un facile qui s'entête (75 %) ; un
  niveau « expert » à pleine puissance pour quelques boss ; montrer le style au joueur ; valider la liste des styles.

## Compteur dans le Hall de la démo, et équipe de départ de la bêta (Corentin, 10/12/2026)

- **Nouvelles consignes de Corentin le même jour** : plus aucune exception (son compte et les comptes d'essai de Claude
  comptent comme les autres) ; le compteur s'affiche **aussi dans le vrai jeu**, près de l'entrée de la bêta ; une
  fenêtre explique au joueur, avant d'entrer, que sa collection et son niveau sont sauvegardés et lui seront
  réattribués en cadeau le 25 (branche `compteur-beta-jeu`, partie de main) ; et la bêta démarre avec une équipe prête
  de la série Classique.
- **Dans le Hall** (branche `compteur-beta-hall`) : un petit afficheur noir et or en haut à droite, de la famille du
  panneau des départs. Le chiffre grimpe de 0 à sa valeur (1,2 s), après l'écran de chargement. Au toucher, la bulle
  « Nombre de joueurs qui ont testé ! » ; elle se referme au toucher suivant, ailleurs, ou seule (3,5 s). Zone à
  toucher : 64 × 44 px, sous l'encoche (zones de sécurité).
- **Le chiffre** : lu dans l'adresse (`?testeurs=128`, écrit par le vrai jeu), validé (entier de 1 à 9 999 999), gardé
  sur l'appareil (`wbc-hall-testeurs`, rangé à part dans la bêta comme le reste), retiré de l'adresse. **Aucun appel
  réseau.** Rien de connu : pas de compteur (c'est le cas de l'aperçu claude.ai, sauf valeur d'essai du robot).
- **Le nom `testeurs` est écrit à deux endroits** tant que main n'est pas refusionné ici : `REGLES.hall.compteur`
  (démo) et `REGLES.betaTesteurs` (vrai jeu). Les changer ensemble.
- **Équipe de départ** : Coach David (Coach) + Cocoach, Quentin, Malik, Christophe, Ameline. Pourquoi : six nations
  différentes, les quatre familles d'action spéciale, des forces variées (145 à 240), et des personnes que le joueur
  croise dans le monde. Donnée **seulement à une partie neuve** (dans `apercu.ts`, là où la partie fictive est créée) ;
  elle vaut aussi pour l'aperçu claude.ai (même partie d'essai). Le mot du hall (« Ton équipe… est prête ») n'apparaît
  qu'à la première visite, tant que l'équipe de départ est en place. Pas de scène d'arrivée sur la piste (la « montre
  connectée » est faite ailleurs).
- **Robot** : `HALL=1` vérifie l'équipe de départ, la ligne du hall, l'absence de compteur sans chiffre, puis avec
  `?testeurs=128` : la montée (de 0 à 128, pas derrière l'écran de chargement), l'adresse nettoyée, la bulle (ouverte,
  refermée de trois façons), le chiffre gardé à la visite suivante, une adresse abîmée sans effet, aucune sortie réseau,
  et la partie commencée non réécrite. `NATIONS`, `MALIK`, `SAC`, `LUTTEURS`, `PONT` passent avec la nouvelle équipe.
  `MERCATO=1` échoue : après son rechargement de page, le robot agit sous l'écran de chargement (à revoir ; pas
  comparé à la branche d'avant).
- **Non vérifié** : un vrai iPhone (Safari) ; le passage réel du vrai jeu à la démo en ligne (le lien avec le chiffre
  n'a été essayé qu'en local, chaque côté séparément).


### Robot « MERCATO=1 » : défaut connu, sans lien avec le compteur (10/12/2026)
- Le parcours Mercato du robot échoue aussi sur la version d'avant le compteur (comparé sur `334821a4`) : il agit
  pendant qu'un écran de chargement est encore là. Le Mercato lui-même marche (photos : échange fait, « rouvre demain »).
- Le robot attend maintenant la fin du chargement après son rechargement ; cela ne suffit pas. À reprendre.

### Nuit du 10/12/2026 : ce qui est parti
- Demande de fusion n° 250 fusionnée sur main (0.125.0 : compteur des testeurs sur l'accueil, fenêtre avant d'entrer) ;
  accord de Corentin : « Dès qu'on est bon je te laisse publier et fusionner ». Le serveur (règle `betaTesteurs`,
  total `testeursBeta`) ne part qu'avec la publication du soir : à contrôler ensuite.
- Page des 60 questions ouvertes : https://claude.ai/artifact/M1cGYY6sXgfwKizGGUKVVa (réponses dans `reponses/corentin`).
- Aperçu en ligne mis à jour (montre, lutteur dirigé par le jeu, compteur du Hall, équipe de départ).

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

## Relevés plus courts, phrase pendant le relevé, départ direct chez Malik, scène d'arrivée pour tous, mystère du rocher (agent, 10/12/2026)

Quatre des réponses de Corentin aux 60 questions (points 1, 6, 7 et 10 de la liste ci-dessus), codées ensemble.

**1. Double jambe sur Malik : le combat part tout de suite avec « Mon lutteur »** (`departDirect`,
`src/moteur/suite-action.ts` ; `REGLES.monde.action.suite.avecMonLutteur`).
- Malik se relève en disant sa phrase ; dès qu'il est debout, le combat part, sans la fenêtre « mon lutteur / mon
  équipe ». Mesuré par le robot : 0,2 s après qu'il est debout.
- **Choix prudent, à confirmer** : si le joueur n'a **pas encore créé son lutteur**, la fenêtre de choix reste comme
  avant (elle s'ouvre dès que Malik est debout). Et si Malik a autre chose à dire d'abord (un cadeau, une quête),
  c'est cette fenêtre qui reste : rien n'est sauté.
- Les autres personnages à combat (gardiens, Rival, Toto, Coureur, fantômes, avis de recherche) gardent leur fenêtre.

**2. Relevés** (`REGLES.monde.releve`, `src/moteur/releve.ts`).

| | Avant | Maintenant |
|---|---|---|
| Le joueur reprend la main | 4,2 s après le bouton | **3,0 s** (calcul ; le robot, sur une machine chargée, lit 3,3 à 3,6 s) |
| Tout est fini | 6,4 s | **4,6 s** (calcul ; robot : 4,9 à 5,2 s) |
| Le personnage dit sa phrase | une fois debout (6,4 s) | **pendant qu'il se relève**, à 2,15 s, quand il commence à rouler |
| Temps du joueur : appui, haut du corps, debout | 0,6 / 0,45 / 0,5 s | 0,4 / 0,35 / 0,25 s |
| Temps du personnage : côté, ventre, quatre pattes, genoux, genou et pied, debout | 0,45 / 0,45 / 0,5 / 0,5 / 0,5 / 0,5 s | 0,35 / 0,35 / 0,25 / 0,4 / 0,35 / 0,25 s |
| Attente sous le joueur | 0,75 s | 0,5 s |
| Retour à sa place en marchant | 2,2 m/s, 0,4 s au moins | 4 m/s, 0,25 s au moins |

- **Pas saccadé** : les grands gestes (rouler sur le côté, passer à plat ventre, se redresser à genoux) gardent 0,35 à
  0,4 s. Le test « le mouvement est continu, sans à-coup » (image par image, à 60 images par seconde) a fixé ces
  planchers : plus court, il échoue. La double jambe elle-même (1,65 s) n'est pas touchée.
- **Le joueur reste là où il s'est relevé** (`placeDebout`). Constat : la double jambe le fait se relever
  **exactement sur la place du personnage**, et le personnage y revient. Il fait donc le pas qu'il faut pour ne pas
  rester dessus : **0,9 m** (leurs deux rayons), vers son point de départ ; il ne retourne plus à son point de départ
  (robot : parti à 1,55 m d'Eric, il reste à 0,90 m de sa place). Il ne reste jamais dans un mur ou un meuble. La vue
  glisse vers lui sans à-coup. **Le personnage, lui, revient toujours à sa place** (son nom, sa fenêtre et sa zone de
  promenade y sont attachés) : à confirmer.
- **Pas codé, à préciser avec Corentin** : « sauf s'il a réussi à sortir l'adversaire durant son action, ce qui lui
  rajoute un point et les lutteurs sont ramenés au centre » (quelle zone ? quel point, pour quoi ?).
- La phrase est écrite au-dessus de là où le personnage se trouve pendant qu'il se relève ; pour une garde pour rire,
  elle reste le temps de la garde.

**3. Montre : tout le monde voit la scène d'arrivée, une fois** (`remettreMontre`, `rattraperAccueil`,
`src/moteur/montre.ts`).
- Un joueur qui avait déjà avancé voit la même scène que les autres (Darius remet la montre) ; ce qu'il a déjà fait
  n'est pas rejoué ensuite (inchangé). L'accueil court n'est plus envoyé ; son texte reste pour les montres qui l'ont
  dans leur historique.
- **Celui qui avait déjà reçu la montre avec l'accueil court** voit la scène à son retour, une fois : elle s'ajoute à
  sa boîte, rien n'est effacé (messages, déclencheurs, y compris ceux que cette version ne connaît pas). La marque
  « scène vue » n'est jamais effacée par la borne des déclencheurs.
- Limite : la scène dit « Ton premier but : gagner un combat, Malik t'attend » ; pour un joueur avancé, le but affiché
  en haut reste le sien (par exemple « Colis du jour »). Question posée à Corentin.

**4. Rocher du bunker caché : le mystère revient** (`REGLES.monde.fermes.textes.bunker`). JARVIS dit le texte
d'avant, retrouvé dans l'historique (commit `719f6533`) : « Un gros rocher, un cocotier planté dessus. Bizarre… on
dirait que ça sonne creux. Rien ne bouge. Pour l'instant. » Il ne parle plus du mode histoire ni du nombre de quêtes.
Le dessin (bunker fermé sous son rocher) et son nom à l'écran (« Bunker fermé ») ne sont pas touchés : question posée.

**Tests** : `tests/releve.test.ts` (19), `tests/suite-action.test.ts` (17), `tests/montre.test.ts` (33),
`tests/ferme.test.ts` (6). **Robot** : `ACTION=1` (phrase vue pendant le relevé, place du joueur, fenêtre de Malik sans
lutteur créé, départ direct avec Mon lutteur : nouvelle partie d'essai `malik-lutteur`) et `MONTRE=1` (joueur avancé,
ancien accueil court).

**Non vérifié** : le rendu en mouvement (le robot ne voit que des images fixes : la fluidité des relevés raccourcis est
à regarder par Corentin sur son téléphone) ; un vrai iPhone ; la double jambe sur un personnage collé à un mur.

## Le lutteur dirigé par le jeu : niveau expert, style montré, joueur simulé qui fuit (agent, 10/12/2026)

Trois décisions de Corentin (réponses aux 60 questions, points 2, 3 et 4 ci-dessus). Tout se passe dans les combats du
monde ouvert ; hors du monde rien ne change (`tests/cerveau-hors-monde.test.ts` : mêmes empreintes, non modifiées).
Détail des règles : cahier des charges, « Le lutteur dirigé par le jeu ».

### 1. Le niveau « expert »
- Le cerveau à pleine puissance : tout ce que sait le fort, **sans retenue** (`hesitation` 0 : toujours son meilleur
  choix) et **sans aucune erreur**. Il ne triche pas et ne fuit pas. Chiffres : `REGLES.cerveau.niveaux.expert`.
- **Réservé à Toto et au dernier gardien de pont** : `REGLES.cerveau.niveauExpert.personnages` (`toto`,
  `fantome-georgie`). « Le dernier gardien » a été lu comme **Levan**, le dernier des trois gardiens du pont de l'Île
  de Sable (le dernier pont gardé). Cocoach, sur la Route des Nations, est écrit après lui dans la liste des ponts,
  mais il laisse passer même quand on perd : il reste « facile ».
- Pour tout le reste du jeu, ces deux combats restent des combats « fort » (récompenses, rapport du combat) : la
  Partie garde `niveau: 'fort'` et porte un drapeau `expert`, noté dans le rapport pour rejouer le combat à l'identique.
- **Choix prudent, à confirmer** : prendre le dos, l'expert le fait comme le fort, 2 fois sur 3
  (`REGLES.cerveau.niveauExpert.chanceDos`) : Corentin n'a rien dit là-dessus.
- **Mesuré** (2 000 combats, cartes au hasard) : contre l'expert, le joueur expérimenté gagne **21,6 %** des combats,
  le joueur à habitudes 13,2 %, le débutant 13,5 %. Contre les deux boss, avec leur carte et leur style (600 combats) :
  **Toto 17,5 %** (au niveau fort, avant : 21,2 %), **Levan 16,5 %** (avant : 24,7 %).
- **À savoir** : en expert, le style de lutte coûte de la force au boss. Sans style, Toto ne laisserait que 9,8 % de
  victoires et Levan 11,3 %. L'expert n'hésite jamais : il suit donc toujours son penchant (contrer, placer son action
  spéciale), et un joueur qui a lu son style sur la fiche peut en profiter. Laissé ainsi : le style est validé par
  Corentin et il est maintenant montré.
- Temps d'une décision : comme le fort (3,9 ms contre 4,0 ms, mesurés côte à côte). Non mesuré sur un vrai iPhone.

### 2. Le style de lutte montré au joueur
- **Où** : sur la fenêtre qui propose le combat dans le monde (la fiche de l'adversaire : sa phrase, la carte « en
  jeu », les boutons « Combattre »). Aucun nouvel écran. Un encart « Style de lutte » : un mot et une phrase. Ce n'est
  pas un bouton (rien à toucher). Vaut pour Malik, le Rival, Toto, le Coureur, les gardiens, l'Île des Lutteurs et
  l'avis de recherche ; pas pour le Défi du jour (ce n'est pas un combat du monde).
- **Les mots et les phrases** (`REGLES.cerveau.styles`, `nom` et `phrase`) : Attaquant « Il attaque sans arrêt et
  défend peu. » ; Contreur « Il attend ton attaque pour la contrer. » ; Endurant « Il ménage son endurance et tient
  jusqu'au bout. » ; Rusé « Il feinte souvent pour te tromper. » ; Technicien « Il enchaîne ses actions pour placer ses
  combos. » ; Finisseur « Il cherche à placer son action spéciale. ». **Les phrases sont de l'agent : à relire par
  Corentin.**
- Le mot montré est celui du style que le cerveau joue vraiment (même calcul : `styleCombatMonde`).
- Robot : `MALIK=1` vérifie le mot (« Attaquant »), la phrase, que l'encart tient dans l'écran de 390 px, visible en
  entier, texte de 14 px, non touchable.

### 3. Le joueur simulé « expérimenté » fuit, et les niveaux sont reréglés
- Au dernier tour d'une période, quand il mène, il prend la Fuite stratégique **si la règle le permet sans rien lui
  coûter** : la Fuite est jouable, c'est sa première de la période (la 2e retire 1 point), et, s'il est menacé de
  passivité (ce tour sans attaque donnerait 1 point à l'adversaire), son avance tient malgré ce point. Sinon il
  défend, comme avant. **Lecture prudente de « si la règle de la Fuite le permet » : à confirmer.** Il fuit 0,3 fois par
  combat en moyenne (beaucoup de périodes finissent avant leur dernier tour : tombé, écart de 10 points).
- L'adversaire ne fuit toujours jamais (`REGLES.cerveau.fuite` éteint ; test sur des combats entiers aux 4 niveaux).
- **Avant / après** (joueur expérimenté contre le cerveau, `npm run niveaux -- 2000`, 2 000 combats par case) :

| Adversaire | Anciens réglages, joueur sans fuite | Anciens réglages, joueur qui fuit | Nouveaux réglages, joueur qui fuit | Cible |
|---|---|---|---|---|
| Facile | 80,3 % | 81,4 % | **80,3 %** | 80 % |
| Normal | 60,0 % | 61,9 % | **60,4 %** | 60 % |
| Fort | 46,0 % | 47,0 % | **45,6 %** | 45 % |
| Expert | — | — | **21,6 %** | aucune |

- La Fuite du joueur rapporte donc peu (1 à 2 points) : au dernier tour, défendre son avance marchait déjà presque
  aussi bien.
- **Ce qui a bougé** (`REGLES.cerveau.niveaux`) : hésitation du facile 0,5 → 0,38 ; du normal 0,3 → 0,26 ; du fort
  0,33 → 0,28 ; s'entêter du normal 38 % → 37 %. **L'entêtement du facile (75 %) n'a pas bougé** (sans réponse).
- **Le tableau complet après reréglage** (ancien ordinateur → cerveau) :

| Adversaire | Joueur au hasard | Joueur à habitudes | Joueur expérimenté | Cible |
|---|---|---|---|---|
| Facile | 60,7 % → 53,0 % | 52,1 % → 51,9 % | 80,6 % → **80,3 %** | 80 % |
| Normal | 49,7 % → 36,1 % | 44,3 % → 33,7 % | 69,9 % → **60,4 %** | 60 % |
| Fort | 32,6 % → 26,9 % | 26,6 % → 23,2 % | 54,4 % → **45,6 %** | 45 % |
| Expert | — → 13,5 % | — → 13,2 % | — → **21,6 %** | aucune |

- **À savoir** : le débutant complet (« au hasard ») gagne 53,0 % contre le facile, au lieu des 54,1 % que Corentin
  avait acceptés : les niveaux sont un peu plus forts pour compenser la Fuite, que le débutant ne joue pas.
- Les tableaux par style et par personnage du cahier des charges ont été remesurés (`npm run styles -- 600`).

### Questions pour Corentin
1. L'expert doit-il prendre le dos à tous les coups, ou 2 fois sur 3 comme le fort (en place) ?
2. Toto et Levan gardent-ils leur style en expert (en place : 17,5 % et 16,5 % de victoires pour le joueur
   expérimenté), ou le perdent-ils pour être vraiment à pleine puissance (9,8 % et 11,3 %) ?
3. Les six phrases d'explication des styles : à valider ou à réécrire.
4. « Le dernier gardien » : bien Levan (Île de Sable) ?




## Avis de recherche avec niveaux et expérience ; le tapis ouvre l'équipe du monde (agent, 10/12/2026)

Réponses 8 et 9 de Corentin aux 60 questions ouvertes.

- **Avis de recherche** : son combat est un combat du monde comme les autres. Le joueur y lutte avec les niveaux du
  monde (Mon lutteur à son niveau avec « Le galon », ou un Lutteur de l'équipe du monde à son niveau de carte ; bonus
  d'équipe du monde et du Coach) et le combat donne l'expérience, partagée comme ailleurs (celui qui lutte 100 %, les
  autres Lutteurs, le Coach et Mon lutteur au bord du tapis 50 %). **Aucun chiffre nouveau** : l'expérience d'un combat
  du monde est la même pour tous (+20 victoire, +8 défaite, `REGLES.monLutteur.experience`), il n'y avait donc pas de
  chiffre manquant. La liste des combats du monde est maintenant dans `REGLES.cartesNiveaux.combats`
  (`estCombatDuMonde`, `src/moteur/cartes-niveaux.ts`) ; l'adversaire, ses pièces (60), sa carte : inchangés.
- **Tapis « Mon équipe »** : « Voir mon équipe » (tapis de la Maison du club) et « Mon équipe » (Eric, au Vestiaire)
  ouvrent l'écran de l'équipe du monde (`fenetreEquipeMondeTapis`, `src/page/ecrans/equipe-monde.ts`) : Mon lutteur, le
  Coach ou Darius, les Lutteurs, leurs niveaux, « Comment ça marche ? ». Même présentation que le sac à dos.
- **Choix prudent de l'agent, à confirmer** : l'équipe des tournois (le tapis à cinq places choisi sur maquette, ses
  onglets 1 à 5, la fiche « carte équipée ») n'est pas retirée du monde ; elle s'ouvre par le bouton « Mon équipe des
  tournois », en bas de l'écran de l'équipe du monde. Sans ce bouton, elle n'était plus réglable depuis le monde.
- **Petite correction en passant** (`choisir`, `src/page/ecrans/combat.ts`) : un appui sur une action pendant que la
  dernière action est rejouée, après la fin du combat, déclenchait une erreur sans effet visible (« Le combat est
  terminé », levée par le lutteur dirigé par le jeu). Cet appui est maintenant sans effet. Trouvé par le robot, qui
  appuie plus vite qu'un joueur ; non vérifié : qu'un joueur puisse la déclencher à la main.
- **Robot** : `AVIS=1` (nouveau) : le tapis ouvre l'équipe du monde, puis l'équipe des tournois par son bouton ; le
  combat de l'avis de recherche est joué (galon de Mon lutteur, bloc « Expérience de l'équipe », expérience notée dans
  la sauvegarde, pièces). Le parcours des lieux (`LIEU=club`, `LIEU=vestiaire`) attend l'équipe du monde derrière
  « Mon équipe », puis le tapis des tournois. Scènes d'essai : `equipe-monde-tapis`, `avis-recherche`.
- **Vu en passant, pas touché** : `MALIK=1 COMBATS=1` note un défaut quand le combat est gagné (« pas 25 pièces de
  plus », 5000 → 5035 : 10 pièces viennent d'ailleurs) ; ce contrôle du robot est trop strict.
  `LIEU=club` et `LIEU=vestiaire` notent « la carte de la fiche est absente ou recouvre ses emplacements » (fiche
  ouverte depuis le tapis des tournois) : déjà là avant ce travail (vérifié sur `3f99742f`), la fiche a l'air juste à l'œil.
- **Pas fait** : « Passer (victoire) » de l'aperçu ne donne pas d'expérience (comme pour les autres combats du
  monde) ; l'écran de l'équipe du monde n'a pas de dessin de tapis à lui (il reprend celui du sac).

### Quatre familles d'actions sur toutes les cartes (10/12/2026, branche locale `travail-familles`)
Décision n° 5 des réponses ci-dessus, mise en place. Détail et chiffres : `CAHIER_DES_CHARGES.md`, « Les 120 lutteurs »,
puce « Quatre familles ».

- **Règle** : les 4 actions de base d'une carte sont de 4 familles différentes (attaque, défense, contre, feinte) ;
  Tricotage et Fuite ne comptent pas (réponse « pas de Tricotage »). Test : `tests/quatre-familles.test.ts`
  (toutes les cartes jouables, à chaque niveau).
- **« L'attaque retirée : fusion »** : compris comme le choix A de la question 4 de l'inventaire (« elle passe dans
  les actions à débloquer par la fusion »). L'attaque sortie prend, dans les déblocages, la place de l'action qui
  entre : chaque carte garde ses 8 actions (aucune étoile perdue), aucun chiffre d'action n'est inventé.
- **Les 34 lutteurs** : Explosif aux jambes (10) Attaque → Relance ; Technicien, feintes et ceintures (6) Attaque →
  Contre ; Explosif, feintes et bras roulés (6) Bras roulé → Relance (« l'Explosif garde la simple jambe ») ; Puissant
  et athlétique (12) Bras roulé → Feinte. Les séries qui les recopient suivent.
- **Trois cartes hors des 120** avaient le même manque (pas de contre) et ont été corrigées de la même façon, par
  prudence dans leurs propres 8 actions : Cocoach (carte secrète, rival, lutteur de test : Simple jambe → Contre),
  Cocoach WBC Game (Simple jambe → Relance), TEAM NEMEA (Bras roulé → Relance). À confirmer par Corentin.
- **Équilibre** (301 500 combats, avant → après) : 66 → 75 cartes sur 120 dans leur fourchette ; les 34 corrigées :
  32 dans leur fourchette, 2 à 1 point près. Réglage par l'endurance seulement (Puissant +3 à +6, Explosif bras
  roulés −7 à −10, Explosif jambes −2 à 0, Technicien −2 à +2 ; quatre Champions du Monde retouchés). Raretés,
  forces, récupérations, identifiants : inchangés.
- **Malik** : dans le monde seulement, une attaque aux jambes à chaque affrontement (German suplex → Double jambe aux
  trois premiers) ; sa carte de collection ne change pas (`REGLES.malik.attaqueJambes`, `defMalik`).
- **À savoir** :
  - le lutteur dirigé par le jeu (`npm run niveaux -- 600`, joueur expérimenté) : facile 77,8 → 73,3 %, normal
    62,2 → 55,2 %, fort 47,5 → 48,8 %. Le cerveau n'a pas été touché : il est à rerégler sur ses cibles (80 / 60 / 45) ;
  - défis du jour (`npx tsx scripts/defis-du-jour.ts 400`) : c25 (46 → 73 %) et c26 (45 → 66 %) deviennent trop
    faciles, c21 revient dans la fourchette ; liste à revoir ;
  - notes de puissance affichées (`src/page/puissances.ts`) : pas recalculées (elles datent d'avant la refonte du combat) ;
  - le style « Explosif, feintes et bras roulés » n'a plus le Bras roulé dans ses actions de base (il se débloque) :
    nom du style à garder ou à changer, au choix de Corentin ;
  - rien n'est publié : branche locale, à fusionner dans `monde-ouvert` après relecture.

## Le lutteur dirigé par le jeu : deuxième reréglage, après les quatre familles d'actions (agent, 10/12/2026)

Les cartes ont changé (34 lutteurs : une attaque, une défense, un contre, une feinte chacun ; endurances reréglées ;
Malik attaque aux jambes dans le monde). Les niveaux du cerveau s'en sont trouvés décalés. Seuls des chiffres de
`REGLES.cerveau.niveaux` ont bougé : aucune carte, aucun chiffre de lutteur, rien hors du monde.

- **Avant / après** (joueur expérimenté, qui fuit quand cela ne lui coûte rien ; `npm run niveaux -- 2000`) :

| Adversaire | Nouvelles cartes, avant reréglage | Après reréglage | Cible |
|---|---|---|---|
| Facile | 74,8 % | **76,4 %** | 80 % (non tenue) |
| Normal | 55,6 % | **60,2 %** | 60 % |
| Fort | 45,4 % | **45,4 %** (inchangé) | 45 % |
| Expert | 19,3 % | **19,3 %** (inchangé) | aucune |

- **Réglages changés** : hésitation du facile 0,38 → 0,6 ; hésitation du normal 0,26 → 0,36 ; entêtement du normal
  37 % → 42 %. Fort et expert : rien. L'adversaire ne fuit toujours jamais.
- **Le facile reste à 76,4 %, à 3,6 points de sa cible.** Sans toucher à son entêtement (75 %), on ne peut pas
  l'atteindre : hésitation 0,9 → 76,4 % ; hésitation 5 (il jouerait presque au hasard) → 77,9 % ; ses autres erreurs
  de débutant montées à 85 % → 75,7 % ; Vision de jeu encore plus mal lue → 74,2 %.
- **Proposition, non appliquée** (le moins possible) : entêtement du facile 75 % → **82 %**, avec l'hésitation 0,6 :
  79,2 %. Autre façon : 84 % en remettant l'hésitation à 0,38 : 79,6 %. (80 % avec l'hésitation 0,6 : 78,0 %, trop
  juste ; 87 % : 82,0 %, trop.)
- **Tableau complet** (ancien ordinateur → cerveau, 2 000 combats par case) :

| Adversaire | Joueur au hasard | Joueur à habitudes | Joueur expérimenté |
|---|---|---|---|
| Facile | 57,3 % → 55,8 % | 49,2 % → 53,8 % | 77,3 % → **76,4 %** |
| Normal | 49,3 % → 41,8 % | 44,4 % → 37,8 % | 69,6 % → **60,2 %** |
| Fort | 31,4 % → 26,7 % | 27,8 % → 22,1 % | 55,5 % → **45,4 %** |
| Expert | — → 15,6 % | — → 13,3 % | — → **19,3 %** |

- **Toto et Levan** (expert, leur carte, 600 combats) : Toto 18,0 % avec son style (9,3 % sans) ; Levan 16,2 %
  (8,7 % sans).
- **À savoir, vu en remesurant chaque personnage** : avec les nouvelles cartes, le Rival est bien plus dur (grade 1
  facile : 93 % → 73 % ; normal : 72 % → 47 % ; grade 2 fort : 39 % → 21 %), Bakary aussi (73 % → 49 %). Cela vient
  de leurs cartes, pas du cerveau : non corrigé ici (consigne : ne pas toucher aux cartes).

### Question pour Corentin
- Le facile : ☐ on monte son entêtement à 82 % pour retrouver 80 % ; ☐ on le laisse à 75 % et on accepte 76 %.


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
