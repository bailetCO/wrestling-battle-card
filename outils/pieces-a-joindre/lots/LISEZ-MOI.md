# Lots de prompts à générer

Un lot regroupe les prompts d'une même demande d'images, dans le format de `construire.py` (page « Pièces à
joindre »), avec deux champs en plus pour une session Claude qui génère les images toute seule :
- `sortie` (une image) ou `sorties` (plusieurs images, une par niveau : `epique`, `legendaire`, `champion`,
  `presentation`) : où enregistrer chaque image générée (dans le dépôt, branche `generations-chrome`) ;
- `joindreAussi` : les images déjà générées du même lot à joindre en plus des `pieces` (ex. planche N1 pour N2).

Pièces qui commencent par `@page/` (photos de vraies personnes) : **jamais dans le dépôt**. Les prendre sur la page
« Pièces à joindre » du lot (bouton « Copier l'image »), dont le lien est noté ci-dessous.

Ordre : les fiches se génèrent dans l'ordre du fichier. Une image par fiche, une fiche par message ChatGPT.
La session qui génère ne modifie rien d'autre du dépôt et ne fait pas de demande de fusion : la session du jeu
vérifie chaque image, la découpe et l'intègre.

Lots :
- `nemea-objets.json` : 3 planches d'objets Nemea (06/12/2026), page https://claude.ai/artifact/9bAAWgmEQ4xjZNurAL4MLq ;
- `nemea-fondateurs.json` : Marwan et Johnny, fondateurs de Nemea (06/12/2026) : carte Nemea « Fondateur »
  (Épique, Légendaire, Champion du Monde, présentation) et carte Créateur (Champion du Monde), page
  https://claude.ai/artifact/LVG74JshKJ2qvS4ENRBGiP (photos `@page/photo-marwan.png`, `@page/photo-johnny.png`).
- `nemea-scenes.json` : Marwan et Johnny en scènes (06/12/2026), à générer **après** `nemea-fondateurs.json` (même
  visage) : 7 expressions chacun pour les dialogues, 4 bannières d'annonce (seul, à deux, avec Cocoach) et 7 fonds
  d'écran verticaux (jeu, accueil, téléphone), page https://claude.ai/artifact/5HzZzQ3cHPY5w2g7S65Mea (mêmes photos `@page/`).
- `noel-objets.json` : les 10 objets de lutteur en version Noël (06/12/2026), 3 planches (niveaux I, II, III), à
  générer dans l'ordre (chaque planche joint les précédentes), page https://claude.ai/artifact/YASPLcueRftETTn67vuTPT.
- `noel-wbc-nemea.json` : Johnny et Marwan en version Noël, groupe « maillot WBC » (dévoilé le 15 décembre) : Légendaire puis
  Champion du Monde au stand Nemea du marché de Noël WBC (06/12/2026), page https://claude.ai/artifact/NUejJ8Edxoshi99W9hwm88
  (mêmes photos `@page/`). Sorties : `generations/noel-johnny/` et `generations/noel-marwan/`.
- `noel-wbc-cocoach.json` : Cocoach au stand gourmand WBC Game (crêpes et sucreries, version 2), 3e carte du groupe « maillot WBC » (06/12/2026) : Légendaire
  puis Champion du Monde, même marché de Noël, page https://claude.ai/artifact/8i6cNbJak5S9AxWw1QrrMg (aucune photo).
  Sorties : `generations/noel-cocoach-wbc/`.
- `noel-wbc-jo.json` (version 2 : « TEAM NEMEA » avec Améline puis Johnny et Marwan, « JO & PROZIS » avec Améline) : Jo vendeuse, 4e et 5e cartes du groupe « maillot WBC » (06/12/2026) : stand de vêtements Nemea, puis
  stand gourmand Prozis ; chacune Légendaire puis Champion. Pièces `@page/` (logo et produits Prozis) : à prendre sur la
  page https://claude.ai/artifact/XfTpCZYpwopVGQP7FptEwd. Sorties : `generations/noel-jo-nemea/` et `generations/noel-jo-prozis/`.
- `nouveaux-createurs.json` (06/12/2026) : Tony, Micka, Eric, Aldric, Virgil, Axel (cartes Créateur), puis les 7 avec Stephan
  (cartes Classique en 3 niveaux : Épique, Légendaire, Champion du Monde ; chacune joint sa carte Créateur déjà générée), puis Virgil et Axel (édition Grand Champion : cage, ceinture dorée, noir et or, victoire écrasante).
  Fiches `retouche-createur-*` (Tony, Micka ; faites et validées le 06/12/2026 ; Eric et Aldric validés sans retouche) : refaire les images déjà générées, plus peintes, contours plus marqués
  (demande de Corentin) ; elles remplacent les fichiers du même nom. Virgil et Axel : le prompt Créateur demande déjà ce rendu.
  Fiches `classique-<nom>-niveaux` : les 12 cartes Classique déjà dans le jeu passent en 3 niveaux (Corentin, 06/12/2026) ;
  Épique et Légendaire à générer à partir de leur Champion du Monde (`public/createurs/<nom>/classique/champion.webp`).
  Photos `@page/` sur la page https://claude.ai/artifact/V4FRziqTE4ZA81psX8RQ1v. Sorties : `generations/createur-<nom>/`,
  `generations/classique-<nom>/`, `generations/grand-champion-<nom>/`.
  Fiches `createur-manon`, `classique-manon`, `grand-champion-manon` (07/12/2026) : Manon Fiorot, combattante de MMA, France
  (photos `@page/photo-manon-*.jpg` sur la même page). Sorties : `generations/createur-manon/`, `classique-manon/`, `grand-champion-manon/`.
  Fiches `createur-pedro`, `classique-pedro` (07/12/2026) : Pedro, coach de jiu-jitsu brésilien, France (photos `@page/photo-pedro-*.jpg`).
  Fiches `badge-boxing-squad`, `badge-boxing-squad-grand-champion` (07/12/2026) : badge d'équipe Boxing Squad (Aldric, Manon, Virgil, Axel),
  pièces `@page/boxing-squad-*.jpg` (logo du club, jamais dans le dépôt). Sorties : `generations/badges/`.
- `monde-personnages.json` (08/12/2026, branche `monde-ouvert`) : 9 personnages de l'île principale du monde ouvert
  (5 marchands, forgeron, gardien du Vestiaire, facteur, annonceur du Défi du jour), une fiche personnage chacun
  (4 vues en pied sur fond uni, pour fabriquer leur modèle 3D), page https://claude.ai/artifact/QamefDVaqkzHj5k6EgmyNB
  (aucune photo). Sorties : `generations/monde-personnages/`.
- `monde-createurs.json` (08/12/2026, branche `monde-ouvert`) : 14 créateurs qui deviennent des personnages du monde
  ouvert (Resul facteur, Tony forgeron, Eric gardien, Jo vendeuse de soins, Marwan et Johnny forains de Noël, Malik,
  Quentin, Tengiz, Pedro, David, Christophe, Mika, Cocoach), une fiche personnage chacun (4 vues en pied), à partir
  de leurs illustrations déjà dans le jeu (aucune photo), page https://claude.ai/artifact/XSgBdyvGfn27wqaJgFbJ6b.
  **Version 2 (08/12/2026)** : 16 fiches `monde-<nom>-v2` (Yalouz et Yanis ajoutés), tenues de sport officielles aux
  couleurs du jeu avec logos (WBC pour tous, Nemea et Yalouz pour les sponsors, Blackout Academy pour Eric). Les
  fiches de la version 1 (resul, tony, eric déjà générées) sont abandonnées. Pièces `@page/` (logo Blackout Academy,
  illustrations de Yalouz et Yanis) : sur la page. Sorties : `generations/monde-createurs/<nom>-v2.png`.
- `monde-toto.json` (10/12/2026, branche `monde-ouvert`) : Toto, le meilleur ami de Coco (accord d'image donné) : fiche
  personnage 4 vues, 6 expressions, carte de lutteur Champion du Monde + présentation (duel), et les Chaussures de Coco
  édition spéciale Nemea. Photos `@page/photo-toto-N.jpg` (recadrées sur lui seul, jamais dans le dépôt) sur la page
  https://claude.ai/artifact/HvZA2pnF3tXHp7mLEB41ca. Sorties : `generations/monde-createurs/toto.png`,
  `generations/monde-expressions/toto-expressions.png`, `generations/lutteur-toto/`, `generations/monde-objets/`.

## Circuit 3D (Corentin, 08/12/2026)

Une session locale, sur le Mac de Corentin, génère sur Higgsfield. On lui envoie un lot par un artifact intitulé
exactement « Prompts 3D — <nom du lot> », dont l'index.html contient sur une seule ligne `const FICHES=[…];`
(fiches : `id` unique « 3d-<lot>-<nom> », `outil` « 3d-render », « 3d-figure », « 3d-scene » ou « auto », `prompt`,
`pieces` sous `img/`, `sortie`, `attendu`). Elle livre dans un artifact « Modèles 3D — <nom du lot> »
(`modeles/<sortie>`, `manifest.json` avec md5 et statut, à relire jusqu'à ce que toutes les fiches aient un statut).
Retouche : republier la page avec un nouvel id suffixé -v2, -v3.
- Lot « Créateurs du monde » (08/12/2026) : 16 créateurs en GLB (Yalouz et Yanis compris ; Resul, Tony, Eric en -v2 avec leur fiche 4 vues), sur le modèle du gardien du Vestiaire, page
  https://claude.ai/artifact/DJCW842HGsrGe1PvPD7Vs3.
- Lot « Île principale, premier essai » (`3d-ile-essai.json`, 10/12/2026) : 8 GLB pour commencer à voir le monde en vrai
  volume : l'aventurier (joueur garçon, d'après sa fiche 4 vues), la Maison du club, cocotier, palmier, tamarinier,
  cactus, rocher. Page construite par `construire-3d.py`, https://claude.ai/artifact/B1aTv8eCoL4YGcwGkG3xoi.
  Le 10/12 : le rocher au cocotier a quitté ce lot (7 fiches), il est devenu le bunker fermé du lot suivant.
- Lot « Île principale, suite » (`3d-ile-2.json`, 10/12/2026) : 20 GLB : bunker fermé et ouvert (d'après leurs fiches),
  table d'orientation, borne et mât du belvédère, balise de sentier, petit avion, éléments de la piste, puis les
  bâtiments (Maison du lutteur, Boutique, Vestiaire, Forge, Kiosque du Pass, École, Maison de Corentin, port, navette,
  portique de pont, boîte aux lettres, tableau des quêtes). Bâtiments à 3 000 triangles : plus détaillés que les
  personnages (demande de Corentin).
- Lot « Combat 3D, essais » (`3d-combat.json`, 10/12/2026) : 3 fiches pour savoir ce que l'outil sait faire : le lutteur
  d'essai en 15 pièces articulées, le même avec un squelette et une animation « Garde », puis une prise à deux
  (« DoubleJambe ») d'après sa planche. Le tapis n'est pas à générer (le jeu le dessine avec `generations/combat-3d/tapis.png`).
- Lot « Personnages, suite » (`3d-persos-2.json`, 10/12/2026) : 11 personnages qui ont une fiche 4 vues et pas de modèle
  (joueuse, 4 tenues du joueur, rival, commentateur, arbitre du club, 3 professeurs incognito), même prompt que le lot
  « Créateurs du monde » (rendu validé par Corentin le 10/12).
- Lot « Tokyo, essai de style » (`3d-tokyo-essai.json`, 10/12/2026) : 18 GLB pour l'essai de nouveau style visuel (quartier d'Asakusa) : porte à lanterne, temple, pagode, torii, trois boutiques, immeuble d'angle, mobilier de rue, bateau, trois arbres. Nouveauté : décors de dessin animé peints (couleurs par sommets ou une texture de 512 px au plus), poids maximum par fiche (4,4 Mo au total). Page : https://claude.ai/artifact/Xq7UZTHRBf4QzB2BufYphw.
- Une pièce peut finir par « #k/n » (la k-ième des n vues d'une planche, découpée par `construire-3d.py`). Mesurer un
  GLB reçu (triangles, textures, squelette, animations) : `node outils/pieces-a-joindre/mesurer-glb.mjs fichier.glb`.
  État de tout ce qui doit exister en 3D : `docs/monde-ouvert/modeles-3d-etat.md`.
- `beach-summer.json` (07/12/2026) : série **Beach Wrestling Summer** de janvier. D'abord les 5 cadres (Commune, puis les 4 autres qui
  joignent le cadre Commune généré, centre vert #00FF00 à détourer) et le badge, puis 24 personnes × 5 cartes (Commune, Rare, Épique,
  Légendaire, Champion du Monde), une image par fiche. Visages : leurs cartes déjà dans le jeu. Photos de pose `@page/pose-NN.png`
  (photos de beach wrestling servant UNIQUEMENT de modèle de posture, jamais dans le dépôt) sur la page
  https://claude.ai/artifact/TDPExUxGvvxf5juxakWDTM. Sorties : `generations/beach/` (cadres, badge) et `generations/beach-<nom>/<rareté>.png`.
  **Sans attendre de validation** (accord de Corentin, 07/12/2026) : tout générer d'affilée. Les images sont montrées dans la galerie
  https://claude.ai/artifact/UcuKjcrU56JSPccFNE6FvB ; une image que Corentin marque « Modifier » (collection `avis` de cette page,
  `traite: false`) est à refaire avec sa remarque.
  Fiches `refaire-beach-<nom>-<rareté>-v2` (en fin de lot, 07/12/2026 : Quentin Épique, Resul Épique et Rare, Eric Épique, Jo Légendaire, Rifat Épique et Légendaire, Tony Épique) : joindre aussi
  l'image déjà générée (`joindreAussi`) ; sortie `generations/beach-<nom>/<rareté>-v2.png` (la plus récente remplace l'ancienne dans le jeu).
  Fiches `beach-fond`, `beach-icone` et `beach-sachet-classique`, `-rare`, `-epique` (08/12/2026, en fin de lot) : le fond d'écran de
  l'événement, l'icône de l'onglet Beach et un sachet par booster Beach (à faire dans ChatGPT, choix de Corentin). Sorties :
  `generations/beach/fond.png`, `icone.png`, `sachet-classique.png`, `sachet-rare.png`, `sachet-epique.png`.
- `yalouz.json` (07/12/2026) : Yalouz père et Yanis, sponsors (marque Yalouz, accord donné pour leur image et leurs produits).
  D'abord les 2 cartes Créateur (référence du visage pour tout le reste), puis par personne : Classique (3 niveaux), Noël (stand
  Yalouz du marché de Noël WBC, Légendaire et Champion), carte de l'événement Yalouz (Épique, Légendaire, Champion), 5 cartes Beach
  Wrestling Summer ; enfin les scènes de l'événement : 7 expressions chacun, 4 bannières d'annonce, 7 fonds d'écran verticaux.
  Consigne de Corentin : produits Yalouz au cœur de l'image pour l'événement (cartes, bannières, fonds), simple rappel de la marque
  (petit logo YZ) sur les autres cartes. **Aucun logo France Lutte** tant que la fédération n'a pas donné son accord.
  Pièces `@page/` (photos et produits) sur la page https://claude.ai/artifact/MDT9oYwMDRxX51Fo2BGogZ.
  Sorties : `generations/createur-<nom>/`, `classique-<nom>/`, `noel-<nom>/`, `marque-yalouz-<nom>/`, `beach-<nom>/`,
  `yalouz-<nom>/expressions/`, `yalouz-annonces/`, `yalouz-fonds/` (`<nom>` : `yalouz` ou `yanis`).

## Message pour la session locale (de la session « Monde ouvert », 08/12/2026, à la demande de Corentin)

1. **Images ChatGPT, lot `monde-createurs.json` (branche `monde-ouvert`)** : reprendre en **version 2**. 17 fiches :
   16 créateurs `monde-<nom>-v2` et l'objet `monde-casier-13`. Les fiches de la version 1 (resul, tony, eric déjà
   générées) sont abandonnées : Corentin veut des tenues de sport officielles aux couleurs du jeu, avec logos.
   Pièces `@page/` (logo Blackout Academy, illustrations de Yalouz et Yanis) : sur la page
   https://claude.ai/artifact/XSgBdyvGfn27wqaJgFbJ6b. Sorties : `generations/monde-createurs/<nom>-v2.png` et
   `generations/monde-createurs/casier-13.png`.
2. **3D Higgsfield, « Prompts 3D — Créateurs du monde »** : en pause (liste de fiches vide). Ne rien générer. Le lot
   sera republié, avec de nouveaux identifiants, quand Corentin aura validé les nouvelles fiches 4 vues.
3. Rien d'autre à modifier dans le dépôt ; la session « Monde ouvert » intègre les résultats.
- `yalouz-objets.json` (08/12/2026) : les 10 objets de lutteur à la marque Yalouz, 3 planches (niveaux I, II, III), à
  générer dans l'ordre (chaque planche joint les précédentes), page https://claude.ai/artifact/3G51654UDqUmxSGzLPxoSa.
  Couleurs de la marque : bleu marine, liserés blancs, rouge, hachures bleu clair, monogramme YZ blanc. Pièces `@page/`
  (logo YZ recadré sur le seul monogramme, photo des maillots) sur cette page. **Ni bande tricolore ni mot « France »**
  (pas d'accord de la fédération). Sorties : `generations/yalouz-objets/y1.png`, `y2.png`, `y3.png`.
- `monde-avatars.json` (08/12/2026, branche `monde-ouvert`) : les deux avatars par défaut du joueur, fille et garçon, en
  mode aventurier (fiches 4 vues, pour leur modèle 3D). Sorties : `generations/monde-avatars/aventuriere.png` et
  `aventurier.png`.
- `monde-evenement.json` (08/12/2026, branche `monde-ouvert`) : Jo en tenue de Noël, marchande du Marché de Noël de
  l'Île d'événement (fiche 4 vues, pour son modèle 3D). Sortie : `generations/monde-createurs/jo-noel.png`.
- `monde-incognito.json` (08/12/2026) : Eric, Tony et Resul en professeurs « incognito » de l'École des lutteurs (fiches
  4 vues), page https://claude.ai/artifact/YWUwEt49SoKnu12DhULAgU. Sorties : `generations/monde-createurs/<nom>-incognito.png`.
- `monde-expressions.json` (08/12/2026, branche `monde-ouvert`) : expressions et poses des 13 personnages qui parlent déjà
  dans le monde (Resul, Tony, Eric, Jo, Quentin, Malik, David, Christophe, Tengiz, Pedro, Cocoach, Marwan, Johnny). Deux
  fiches chacun : planche de 6 expressions en buste (grille 3 × 2 de cases 512 × 512 : neutre, content, surpris, défi,
  déçu, rire ; fond #041E4E) et planche de 3 poses en pied (bras croisés, salut, garde de lutte ; fond #EDEFF3). La
  première pièce de chaque fiche est la fiche personnage déjà générée (`generations/monde-createurs/<nom>-v2.png`, branche
  `generations-chrome`) : même tenue. Page https://claude.ai/artifact/2XfVSrKMn8LktGwgTiNPuJ. Sorties :
  `generations/monde-expressions/<nom>-expressions.png` et `<nom>-poses.png`. Depuis le 09/12, une troisième fiche par personnage : « 6 expressions de plus » (explique, malicieux,
  fier, encourage, fatigué, pensif), sortie `<nom>-expressions-2.png`, à faire après la première planche (elle est jointe en image 1). Depuis le 09/12 aussi : 10 personnages sans planche (Darius, Bakary, Jasur, Almaz, Kian, Levan,
  Yalouz, Yanis, aventurier, aventurière), deux planches d'expressions chacun (20 fiches). La session du jeu découpe les planches
  d’expressions avec `python3 outils/importer_expressions.py` (puis complète `EXPRESSIONS_MONDE` dans `src/moteur/monde.ts`).


- `combat-3d.json` (09/12/2026, branche `monde-ouvert`) : dessins de référence du combat en 3D. Le tapis vu de dessus,
  deux lutteurs d'essai (maillot rouge, maillot bleu, fiches 4 vues), puis une planche technique en 3 étapes pour chacune
  des 20 actions (à faire après les deux lutteurs : leurs fiches sont à joindre en premier). Page
  https://claude.ai/artifact/8zboxyvYv5eSknbyVunfEk. Sorties : `generations/combat-3d/`.
- `monde-icones.json` : une planche de 16 icônes pour les fenêtres d'interaction du monde ouvert (09/12/2026), grille
  4 × 4 sur fond bleu nuit, page https://claude.ai/artifact/ESPnEqG2JhJXGCNd6pAWp6. Ordre des cases dans la note de la fiche.

- `monde-rival.json` (09/12/2026, branche `monde-ouvert`) : Enzo Varga, le Rival du monde ouvert (personnage inventé, nom et
  look choisis par Corentin) : fiche personnage 4 vues, puis deux planches de 6 expressions. Sorties attendues :
  `generations/monde-createurs/rival.png`, `generations/monde-expressions/rival-expressions.png` et `rival-expressions-2.png`.
- `secret-cocoach.json` (09/12/2026, branche `monde-ouvert`) : les 3 cartes exclusives de Cocoach, rareté **Secret** (la plus rare) :
  « Coco dans le bunker », « Coco bâtisseur », « Coco tour du monde » ; une illustration pleine carte et un cadre peint
  (centre vert #00FF00) par carte, page https://claude.ai/artifact/CD1W6DiD7uygKghSyg4fLz (aucune photo).
  Sorties : `generations/secret-cocoach/`.
- `monde-maman-coco.json` : la Maman de Coco du monde ouvert (10/12/2026) : fiche personnage, 6 expressions, et les
  2 objets de Coco sans image (chapeau de paille, lunettes connectées), page https://claude.ai/artifact/S62S5ZhnofghyYrhrpoNgc
  Page à part : le lot `monde-expressions.json` a besoin d'images absentes de la branche monde-ouvert.
  **Version 2 (09/12/2026)** : fiches `monde-maman-coco-v2` et `expressions-maman-coco-v2`, avec le vrai visage de la
  maman de Corentin (accord donné). Photos `@page/photo-maman-1.jpg` à `-4.jpg` : sur la page, jamais dans le dépôt.
  Les images de la version 1 (maman inventée) sont abandonnées. Sorties : `generations/monde-createurs/maman-coco-v2.png`,
  `generations/monde-expressions/maman-coco-v2-expressions.png`.
  **Brocanteur (09/12/2026)** : fiches `monde-brocanteur` et `expressions-brocanteur`, avec le visage de Ludo, le frère de
  Corentin (accord donné). Photos `@page/photo-ludo-1.jpg` à `-4.jpg` : sur la même page. Sorties :
  `generations/monde-createurs/brocanteur.png`, `generations/monde-expressions/brocanteur-expressions.png`.
- `monde-carte.json` : les décors de la Carte en grand du monde ouvert (09/12/2026) : 3 fonds (Maquette, Parchemin,
  Hologramme), 2 planches des 7 îles (maquette, encre) et 1 planche de 16 ornements, page
  https://claude.ai/artifact/71jRGw2VGjcT1b1oA8SDUZ (aucune photo). Sorties : `generations/monde-carte/`.
  Complété le même jour par le groupe « Boutons du monde » : 16 icônes (dont la gourde et le strap), le cadre de la
  mini-carte, l'habillage des barres et cartouches. Puis le bunker en deux versions (`bunker-ferme` à faire avant
  `bunker-ouvert`, qui la joint). 11 images en tout.

- `monde-eric-blackout.json` (10/12/2026, branche `monde-ouvert`) : Eric d'après ses vraies photos (accord donné), en tenue
  Blackout Academy (T-shirt de compression noir à manches gris clair, short de combat noir, pieds nus, bras tatoués) :
  une fiche 4 vues pour un NOUVEAU modèle 3D (un skin d'Eric). La marque de l'équipementier visible sur les photos
  n'est pas reproduite : seul l'écusson Blackout. Photos `@page/photo-eric-1.jpg` à `-5.jpg` et `@page/boa-logo.jpg` :
  sur la page https://claude.ai/artifact/LBK8uu7Re7YHnXqTBmjUxM, jamais dans le dépôt.
  Sortie : `generations/monde-createurs/eric-blackout.png`.
  Ensuite seulement : lot 3D `3d-eric-blackout.json` (une fiche, sortie `eric-blackout.glb`), à publier en
  « Prompts 3D — Eric Blackout » avec `construire-3d.py` quand la fiche 4 vues est validée par Corentin.
- `monde-createurs-3.json` (10/12/2026, branche `monde-ouvert`) : les 9 personnes réelles du jeu sans modèle 3D (Aldric,
  Améline, Axel, Manon, Rifat, Sofiane, Stephan, Virgil, StickiFlo), chacune dans la tenue de sa discipline (lutte :
  maillot rouge et or ; MMA : short de combat ; boxe : short de boxe ; logo WBC seul), fiche 4 vues d'après leurs
  cartes déjà dans le jeu (aucune photo), page https://claude.ai/artifact/Yad4E3WCpQy3dVCWhbVKxr.
  Sorties : `generations/monde-createurs/<nom>-sport.png`. Team Warrior (une équipe) n'a pas de modèle.
  Ensuite seulement : lot 3D `3d-createurs-3.json` (9 fiches, sorties `<nom>.glb`), à publier en
  « Prompts 3D — Créateurs, suite » avec `construire-3d.py` quand les fiches 4 vues sont sur `generations-chrome`.
  **Envoyé le 10/12/2026** (discussion secondaire) : les 9 fiches sont arrivées et vérifiées ; page
  « Prompts 3D — Créateurs, suite » https://claude.ai/artifact/AmeRUcG6iH4L9wgMf9iyyA, **au gabarit à 15 pièces
  articulées** (écrit dans chaque fiche, comme `3d-eric-blackout.json`), annoncée sur le fil n° 244. Le lot d'images
  `monde-eric-blackout.json` a été annoncé dans le même message (il ne l'avait jamais été).
- `usa-new-york.json` : carte USA, New York (10/12/2026) : l'hôtesse de la Tour des Champions universitaires (fiche pour son
  modèle 3D), une planche de 4 icônes (tour, trottinette, hélicoptère, route barrée), l'illustration d'annonce
  « USA Adventure », page https://claude.ai/artifact/RAgmLqqDxX54rr6saFDHTQ.
- `ny-badge-dos.json` : badge « New York Collection » et dos de carte de la série New York (11/12/2026), page
  https://claude.ai/artifact/8oJe65fXqqbkK1fxgmdBbd (aucune photo). Sorties : `generations/ny/badge.png`, `generations/ny/dos.png`.
- `gestes-boutons.json` (10/12/2026, discussion secondaire) : les illustrations des 3 boutons de gestes du monde ouvert
  (Arraché de tête, Hanché, Bras à la volée) et un « geste surprise », une planche 2 × 2 dans le style des logos
  d'action. Page https://claude.ai/artifact/1NkbbP9BNxx9uuVWXyAhtZ. Sortie : `generations/gestes-boutons/planche-1.png`.
  En attendant : pictogrammes en traits (`src/page/pictos-geste.ts`).
- `3d-eric-blackout.json` : **envoyé le 10/12/2026 au soir** (discussion secondaire). La fiche 4 vues
  `generations/monde-createurs/eric-blackout.png` est arrivée et Corentin l'a validée ; page « Prompts 3D — Eric
  Blackout » https://claude.ai/artifact/Qz9yVwsjaSVkN2FKC5wzsg (gabarit à 15 pièces), annoncée sur le fil n° 244.
  **Reçue et posée le 10/12/2026** : `public/ui/icones/geste-*.webp` (`outils/importer_gestes.py`).
- `histoire-sbh.json` (12/12/2026, branche `claude/kind-volta-60569n`, histoire guidée étape 2) : la vidéo du dernier
  entraînement de Cocoach (mission 14) et la fiche véhicule du quad (mission 15), page
  https://claude.ai/artifact/6jmviSP1sERj8xFW8fYAo3 (aucune photo). Sorties : `generations/histoire-sbh/`.
- `3d-quad.json` (12/12/2026) : le quad de Cocoach en 3D, à fabriquer **après** la fiche `histoire-quad-fiche`.
  Sortie : `generations/modeles-3d/quad.glb` (session locale, annoncé sur le fil n° 244).
- `nexus-stands.json` : les 4 stands du Nexus WBC en hologramme 3D, fond transparent (17/12/2026), page
  https://claude.ai/artifact/1kFMAcLxcks39aFsMAjvtR. Sorties : `public/ui/nexus/stand-*.webp` (fiche du stand + écran du stand en 3D).
- `joueur-noa.json` (17/12/2026, branche `monde-ouvert`) : carte Personnage d'un joueur, Noa (accord donné, 15 ans ou plus) :
  une illustration Winter Collection fidèle à ses photos (scène de la photo 2 : pose et salle ; visage de la photo 1 ; partenaire de dos,
  les autres personnes retirées), suivant `direction-artistique/photos/STUDIO_ILLUSTRATION_JOUEUR.md`. Photos `@page/` sur
  la page https://claude.ai/artifact/Pw2kxrfL499LKsR41awTaK. Sortie : `generations/joueurs/noa.png`. Corentin la dépose
  ensuite sur sa carte depuis le tableau de bord (« Déposer l'image stylisée » puis « Accepter »).
- `menu-prime-time.json` (17/12/2026, branche `monde-ouvert`) : les 21 illustrations du nouveau menu principal, direction
  « Prime Time » (retransmission sportive télévisée), et de ses écrans Aventure, En ligne, Boutique et premier lancement
  (plan : `docs/monde-ouvert/plan-menu-principal.md`). Aucune photo de vraie personne. Page
  https://claude.ai/artifact/FZZzbWTSvfStXGF7Jwo2aq. Sorties : `generations/menu-prime-time/<id>.png`.
