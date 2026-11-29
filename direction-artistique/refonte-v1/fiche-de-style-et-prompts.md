# Wrestling Battle Card : fiche de style et prompts ChatGPT (v1, 28/11/2026)

## Fiche de style (à coller au début de CHAQUE prompt)
```
FICHE DE STYLE — Wrestling Battle Card
Jeu mobile de cartes à collectionner de lutte olympique.
Direction : « Finale olympique en prime time ». Interface de jeu mobile en volume, lisible et généreuse (formes épaisses, biseaux, ombres franches, comme les grands jeux mobiles), mais rendu SEMI-RÉALISTE PEINT, cohérent avec des illustrations de lutteurs semi-réalistes : lumière de cinéma, matières crédibles, profondeur.
Palette : bleu tapis de lutte (#0E2A5A à #17396F), nuit d'arène presque noire (#061127), rouge coin (#E5394A), bleu coin (#5FB0FF), orange zone de passivité (#F2A33A) en accent, or (#E8B64C) réservé au légendaire et à la victoire.
Matières : mousse de tapis de lutte, métal brossé, chrome, cuir, foil holographique.
Lumière : projecteurs d'arène venant du haut, halos doux, vignettage sombre sur les bords.
INTERDITS : aucun texte, aucune lettre, aucun chiffre, aucun logo ni marque réelle (pas d'anneaux olympiques, pas de logo de fédération), aucun personnage sauf si demandé, pas de style cartoon ou chibi, pas de violet cosmique, pas de filigrane.
```

## Gabarit de la carte (pour tous les cadres)
- Format portrait 5:7, 1000 × 1400 px.
- Fenêtre d'illustration HORIZONTALE 3:2 en haut : de x = 60 à 940, de y = 150 à 737 (880 × 587 px), remplie de magenta pur #FF00FF (découpée ensuite en code).
- Bandeau de nom en haut (y = 30 à 140), surface lisse vide.
- Médaillon rond vide en haut à gauche, à cheval sur le cadre (puissance ⚡).
- Zone d'informations sous la fenêtre (y = 760 à 1250), surface sombre unie légèrement texturée, vide.
- Étiquette de rareté vide, centrée en bas (y = 1270 à 1370).
- Tout le texte (nom, chiffres, rareté) est ajouté en code.

## Matières par rareté
| Rareté | Matière |
|---|---|
| Commune | bronze / cuivre mat, patiné, biseau simple (décision 28/11) |
| Rare | argent poli très brillant, presque chromé, reflets blancs nets, petits rivets (décision 28/11) |
| Épique | métal anodisé violet-prune, liseré lumineux, quelques étincelles |
| Légendaire | or massif ciselé, motif de laurier discret, lueur chaude |
| Champion du Monde | rouge et or, style ceinture de champion, plaque découpée en haut, liserés holographiques (décision 28/11 : garder la version ChatGPT) |

## Prompt 1 : fond d'accueil (arène)
```
[coller la fiche de style]
Crée une image verticale 1080 × 1920 px : fond d'écran d'accueil d'un jeu mobile.
Une salle de lutte olympique vide, vue en trois-quarts plongée, comme un diorama éclairé au centre de l'écran : un tapis de lutte bleu avec son cercle central, l'anneau orange de la zone de passivité et la bordure de protection bleue.
Trois projecteurs puissants éclairent le tapis depuis le haut ; autour, des gradins plongés dans la pénombre et flous, quelques éclats de lumière bokeh.
Le tapis occupe le centre de l'image (entre 30 % et 70 % de la hauteur). Le tiers bas est plus sombre et calme (un gros bouton sera posé dessus), le haut est sombre (barre de monnaies).
Aucun lutteur, aucun arbitre, aucun texte, aucun logo.
```

## Prompt 2 : fond de combat (tapis vu de dessus)
```
[coller la fiche de style]
Crée une image verticale 1080 × 1920 px : le tapis de lutte vu exactement du dessus, pour l'écran de combat d'un jeu mobile.
Au centre, le cercle central blanc et la grande zone bleue, entourés de l'anneau orange de passivité, puis de la bordure de protection bleu foncé. Un coin rouge en haut à gauche et un coin bleu en bas à droite, discrets.
Texture réaliste de mousse de tapis, légères traces d'usure, éclairage de projecteur au centre et vignettage sombre sur les bords.
Image calme et peu contrastée : des cartes et des chiffres seront posés par-dessus.
Aucun personnage, aucun texte, aucun logo, aucune marque au sol.
```

## Prompt 3 : planche des 5 cadres (validation de la famille)
```
[coller la fiche de style]
Crée une planche horizontale montrant 5 cadres vides de cartes à collectionner, côte à côte, de face, sur fond gris neutre uni, même forme et mêmes proportions, seule la matière change.
Gabarit de chaque cadre : format portrait 5:7 ; en haut un bandeau de nom lisse et vide ; dessous une grande fenêtre HORIZONTALE (format 3:2) remplie de magenta pur #FF00FF ; un médaillon rond vide en haut à gauche, à cheval sur le bord ; sous la fenêtre une zone sombre unie et vide pour des informations ; en bas, une petite étiquette vide centrée.
Les 5 matières, de gauche à droite :
1. Commune : acier brossé gris-bleu, mat, biseau simple.
2. Rare : argent bleuté poli, reflets nets, petits rivets.
3. Épique : métal anodisé violet-prune, liseré lumineux, quelques étincelles.
4. Légendaire : or massif ciselé, motif de laurier discret, lueur chaude.
5. Champion du Monde : noir laqué et or, haut du cadre découpé comme la plaque d'une ceinture de champion, reflet holographique subtil.
Bords épais et lisibles même en tout petit. Aucun texte, aucun chiffre, aucun symbole dans les zones vides.
```

## Prompt 4 : un cadre en haute définition (à répéter pour chaque rareté)
```
[coller la fiche de style]
D'après la planche validée, crée UNIQUEMENT le cadre [RARETÉ], en haute définition, image PNG 1000 × 1400 px, fond transparent autour du cadre.
Respecte exactement ce gabarit :
- bandeau de nom lisse et vide en haut (de y = 30 à y = 140) ;
- fenêtre horizontale remplie de magenta pur #FF00FF, de x = 60 à x = 940 et de y = 150 à y = 737 ;
- médaillon rond vide en haut à gauche, à cheval sur le bord ;
- zone sombre unie et vide de y = 760 à y = 1250 ;
- étiquette vide centrée en bas, de y = 1270 à y = 1370.
Matière : [MATIÈRE DE LA RARETÉ, copiée du tableau].
Garde exactement la même forme que sur la planche. Aucun texte, aucun chiffre, aucun symbole.
```

## Conseils ChatGPT
- Une image par message ; si une image est bonne, dire « garde tout, change seulement… ».
- Si le fond transparent ou la fenêtre magenta sont ratés, ce n'est pas grave : Claude recadre et découpe.
- Envoyer à Claude les images validées (PNG, taille d'origine).

## Retours sur la première production ChatGPT (28/11)
- Fond de combat (tapis vu de dessus) : validé ; orange très saturé, à atténuer en code sous les cartes.
- Fond d'accueil (arène aux projecteurs) : validé, conforme à la direction ; bas sombre idéal pour le bouton « Lutter ».
- Planche des 5 cadres : famille cohérente, bonne montée en gamme. À corriger : commune et rare trop proches (même acier bleuté) ; Champion du Monde sorti rouge et or au lieu de noir et or (rouge = coin du joueur, risque de confusion, décision de l'utilisateur) ; fenêtre au format 4:3 au lieu de 3:2 (perte d'environ 5 % de chaque côté des illustrations, acceptable) ; basse définition (prompt 4 pour la HD).
- Maquette en code réalisée avec ces cadres (Design canvas « Maquette carte v1 ») : carte, 5 raretés, collection avec barres de fusion, boutons en volume, barre d'onglets.

## Décisions (28/11)
- Commune en bronze / cuivre mat, rare en argent très brillant (logique EA FC : bronze, argent, puis violet, or, rouge et or).
- Champion du Monde : on garde le rouge et or de la planche (ceinture de champion).
- Prompt 4 lancé rareté par rareté, en joignant la planche validée et en exigeant une fenêtre 3:2.

## Cadres HD reçus (28/11)
- 5 cadres 1060 × 1484 px, fond transparent, fenêtres proches du 3:2 (commune, rare, épique, légendaire) ; champion avec fenêtre légèrement plus large.
- Nettoyage par Claude : restes blancs et magenta retirés des fenêtres (légendaire, champion).
- La commune est ressortie en acier bleuté au lieu du bronze : Claude l'a recolorée en bronze par traitement d'image (à valider, ou à régénérer dans ChatGPT).
- Intégrés dans la maquette (Design canvas « Maquette carte v1 »).
- Commune recolorée en bronze : validée par l'utilisateur (28/11).

## Écran de combat v1 (maquette, 28/11)
- Fond : tapis vu de dessus, assombri ; tableau de marque façon télé (cartouche rouge « Toi », emblème période / tour cerclé d'orange, cartouche bleu « Ordi »), barres d'endurance rouge / bleue.
- Les deux cartes face à face (liseré lumineux rouge / bleu) avec « VS ».
- Main de 4 cartes d'action en volume : couleur de famille, icône, gemme de coût d'endurance, effet en pastille ; la carte choisie se soulève.
- Révélation : les deux actions côte à côte avec leur issue.
- Moment ordinaire : bandeau sobre façon télé (« +2 · SIMPLE JAMBE »). Moment fort : touche manga (lignes de vitesse, « TOMBÉ ! » à l'encre, flash blanc, tremblement d'écran).
- Écran de combat v1 validé par l'utilisateur (28/11).

## Accueil v1 (maquette, 28/11)
- Fond d'arène aux projecteurs ; la carte vedette du joueur posée au centre du tapis avec un halo doré qui respire.
- En haut : niveau de compte (blason + barre), médailles, monnaie avec « + » ; bannière joueur (avatar, pseudo, division).
- Boutons ronds sur les côtés : quêtes du jour (pastille rouge), récompense du jour, mode histoire, saison (verrouillée).
- Ticket du mode en cours (Carrière · adversaire 1/5) au-dessus d'un énorme bouton jaune LUTTER, encadré par « Équipe » (bleu) et « Tournois » (rouge).
- Barre d'onglets : Boutique, Collection, Combat (agrandi, actif), Club, Social.

## Boosters v1 (maquette, 28/11)
- Boutique : 3 boosters qui flottent (Classique 3 cartes 10 $, Rare 5 cartes 25 $, Épique 8 cartes 63 $ dont 1 épique et 3 rares garanties), prix en bouton vert, tableau des chances par carte (commune 52 %, rare 31 %, épique 16 %, légendaire 1 %, d'après poidsRarete).
- Ouverture : carte par carte, apparition en retournement, rayons et halo de la couleur de la rareté ; « LÉGENDAIRE ! » à l'encre pour une légendaire ; pile des cartes restantes (dos de carte = tapis vu de dessus) ; récapitulatif du tirage.
- Paquets et dos de carte dessinés en code en attendant ChatGPT (prompts 5 et 6).

## Prompt 5 : les 3 boosters (une image par type)
```
[coller la fiche de style]
Crée l'image d'un booster de cartes à collectionner (sachet en aluminium scellé), vu de face, légèrement incliné, PNG 800 × 1280 px, fond transparent.
Haut et bas du sachet sertis (bandes crantées). Une bande horizontale lisse et vide en haut (logo ajouté plus tard) et une bande vide en bas (nom du booster ajouté plus tard).
Au centre, illustration semi-réaliste peinte : [ILLUSTRATION], lumière de projecteur, tapis de lutte bleu à anneau orange en arrière-plan.
Matière et couleurs du sachet : [MATIÈRE].
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel ; lutteurs fictifs, non reconnaissables.
```
| Booster | [ILLUSTRATION] | [MATIÈRE] |
|---|---|---|
| Classique | un lutteur en maillot rouge qui avance en garde basse, vu de trois-quarts | aluminium bleu tapis avec reflets bronze cuivré, finition satinée |
| Rare | deux lutteurs en corps à corps, l'un en maillot rouge, l'autre en bleu | aluminium argent poli très brillant, reflets chromés blancs |
| Épique | un lutteur en maillot bleu qui soulève son adversaire en projection, lignes de mouvement | aluminium violet-prune holographique, petites étincelles lumineuses |

## Prompt 6 : le dos de carte
```
[coller la fiche de style]
Crée le dos d'une carte à collectionner, PNG 1060 × 1484 px, mêmes proportions et même contour que les cadres de cartes validés (coins coupés en biais), fond transparent autour.
Cadre en acier bleu nuit sobre. Au centre, un tapis de lutte vu exactement du dessus, stylisé et graphique : grand disque bleu, anneau orange de la zone de passivité, petit cercle central blanc, bordure bleu foncé ; léger reflet de projecteur.
Motif discret de losanges en relief sur le fond autour du tapis.
Aucun texte, aucune lettre, aucun logo.
```
- Boosters ChatGPT reçus (28/11) : Classique (bleu et bronze, lutteur en garde), Rare (argent, corps à corps), Épique (violet holographique, projection). Intégrés dans la maquette ; nom du jeu et du booster écrits en code dans les bandes vides. Point d'attention : le même visage de lutteur revient sur les 3 sachets.
- Décision (28/11) : on garde le même lutteur sur les 3 sachets, comme visage des boosters.

## Prompt 7 : planche d'icônes de navigation (4 × 4)
```
[coller la fiche de style]
Crée une planche carrée 2048 × 2048 px de 16 icônes de jeu mobile, rangées dans une grille régulière de 4 colonnes × 4 lignes (cases de 512 × 512 px), une icône centrée par case avec une marge d'environ 60 px, fond gris neutre uni #808080, aucune bordure de case dessinée.
Style commun à toutes les icônes : objets en volume, gros traits de contour sombres (#0b1020), biseaux, lumière venant d'en haut à gauche, rendu semi-réaliste peint mais très lisible en tout petit (48 px), palette du jeu (bleu tapis, orange, rouge, bleu clair, or).
Dans l'ordre, ligne par ligne :
1. Boutique : un sac de sport ouvert d'où dépassent des cartes. 2. Collection : un éventail de trois cartes. 3. Combat : un disque de tapis de lutte bleu vu de dessus avec l'anneau orange. 4. Club : un blason en forme de bouclier bleu et or.
5. Social : deux silhouettes de lutteurs côte à côte. 6. Quêtes : une planchette de coach à pince avec une liste cochée. 7. Récompense du jour : un coffret cadeau avec ruban orange. 8. Mode histoire : un livre ouvert.
9. Saison : un calendrier avec une petite flamme. 10. Tournois : un trophée doré. 11. Classement : une couronne de laurier dorée. 12. Réglages : un engrenage métallique.
13. Cadenas fermé en acier. 14. Notification : une cloche dorée. 15. Parrainage : une enveloppe avec une étoile. 16. Son : un haut-parleur.
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel.
```

## Prompt 8 : planche de ressources et monnaie (4 × 3)
```
[coller la fiche de style]
Crée une planche 2048 × 1536 px de 12 objets de jeu mobile, en grille régulière de 4 colonnes × 3 lignes (cases de 512 × 512 px), un objet centré par case, fond gris neutre uni #808080, même style que la planche d'icônes (volume, gros contours sombres, biseaux, lumière d'en haut à gauche, lisible en 48 px).
Dans l'ordre :
1. La monnaie du jeu : une pièce d'or épaisse frappée d'un petit tapis de lutte vu de dessus (anneau orange en relief). 2. Une petite pile de ces pièces. 3. Une bourse de sport en cuir remplie de pièces. 4. Un sac de sport débordant de pièces.
5. Une malle de vestiaire ouverte pleine de pièces. 6. Une médaille d'or à ruban rouge et bleu. 7. Une pile de trois médailles (or, argent, bronze). 8. Une ceinture de champion rouge et or.
9. Fusion : deux cartes qui se fondent en une avec des étincelles dorées. 10. Puissance : un éclair jaune épais. 11. Temps : un sablier doré. 12. Amélioration : une grosse flèche verte vers le haut.
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel.
```
Les icônes des 4 familles d'action (attaque, défense, contre, feinte) restent dessinées en code, pour garder leur code couleur.
- Dos de carte ChatGPT reçu (28/11) : tapis vu de dessus sur fond en losanges, sans contour de carte. Claude l'a découpé à la silhouette des cadres (coins coupés, sans le médaillon) et lui a ajouté le liseré d'acier du cadre d'origine. Intégré dans l'ouverture des boosters.
- Décision (28/11) : la monnaie s'appelle « Pièces » (remplace le $), dessinée comme une pièce d'or frappée du tapis de lutte. Les médailles restent la monnaie de progression.
- Planches d'icônes reçues (28/11) : 16 icônes de navigation et 12 ressources, découpées par Claude (fond transparent, 28 PNG). Intégrées dans la maquette : barre du haut (médaille, pièce), boutons ronds (quêtes, cadeau, histoire, cadenas), barre d'onglets (boutique, collection, combat, club, social), boutons Équipe et Tournois, prix des boosters, éclair de puissance des cartes. Pas encore utilisées : classement, réglages, notification, parrainage, son, pile / bourse / sac / malle de pièces, médailles, ceinture, fusion, temps, amélioration.
- Nouvelle icône Combat « VS » (V rouge, S bleu, tapis en perspective, éclat d'impact) reçue et intégrée (barres d'onglets, centre de l'écran de combat) ; elle remplace le disque de tapis, trop proche de la pièce.

## Combat v2 et fin de combat (maquette, 28/11)
- Icône « VS » entre les deux cartes.
- Troisième toucher après le tombé : écran de fin. Victoire : ruban doré « VICTOIRE PAR TOMBÉ », carte du vainqueur avec rayons dorés, récompenses en tuiles (médaille +1, pièces +10, booster ×1), barre de progression de la carrière, gros bouton CONTINUER. Défaite (lien « Voir la défaite ») : ruban gris, carte de l'adversaire, pièces, avancée du booster de consolation (1 défaite sur 2).

## Combat v3 (maquette, 28/11)
- Cartes des lutteurs agrandies (146 px de large au lieu de 112), icône VS qui les chevauche.
- Touche manga étendue aux gros moments, chacun avec son effet : grande projection (+4, lignes de vitesse en diagonale, « +4 » blanc ombré rouge), combo (« COMBO ×3 ! » orange, rayons orange), tombé (rayons blancs, « TOMBÉ ! », flash) ; tremblement d'écran sur les trois. Le moment ordinaire garde le bandeau télé sobre.
- Fin de combat enrichie : score final et manière (tombé, période, tour), arbitre qui lève le bras du vainqueur (emplacement réservé, illustration à faire avec ChatGPT), détail des points en pastilles aux couleurs des familles d'action, récompenses, progression.

## Prompt 9 : l'arbitre de fin de combat
```
[coller la fiche de style]
Crée une illustration semi-réaliste peinte, PNG 800 × 1100 px, fond transparent : un arbitre de lutte olympique fictif, vu de face jusqu'aux genoux, en chemise rayée noir et blanc réglementaire, un brassard rouge au poignet gauche et un brassard bleu au poignet droit, qui lève haut le bras droit (geste de désignation du vainqueur), l'autre bras le long du corps, expression neutre et solennelle. Lumière de projecteur venant d'en haut. Aucun texte, aucun logo, personnage non reconnaissable.
```
- Arbitre reçu en 2 versions (28/11) : bras levé avec la manchette rouge (le joueur marque ou gagne) et bras levé avec la manchette bleue (l'adversaire). Version rouge détourée par Claude (damier incrusté retiré). Intégré : à côté du bandeau des points ordinaires, et en fin de combat à côté de la carte du vainqueur (bras levé au-dessus de la carte ; arbitre à gauche pour une victoire, à droite pour une défaite).

## Boutique v1 (maquette, 28/11)
- Barre du haut (médailles, pièces qui diminuent à chaque achat).
- Offre du jour : booster épique −20 % (50 pièces au lieu de 63), sachet qui flotte devant des rayons violets, minuteur (sablier).
- Cartes du jour façon Clash Royale : cadeau gratuit (booster classique), Tyler Monroe commune ×3 (30 pièces), Cameron Ashfield rare ×1 (80 pièces), chacune avec sa barre de progression vers la fusion ; bouton qui passe à « PRIS ».
- Boosters : classique, rare, épique (prix actuels), qui mènent à l'ouverture.
- Pièces : bourse, sac de sport, malle (quantités proposées 100 / 500 / 1 200, prix [PRIX] à décider : argent réel ou non, question ouverte).
- Barre d'onglets avec Boutique active.
- Prix des cartes à l'unité et remise de l'offre : propositions de maquette, à valider.
- Décision (28/11) : les paquets de pièces (bourse, sac, malle) seront vendus contre de l'argent réel plus tard (achats intégrés), après la bêta ; d'ici là la section affiche « BIENTÔT ». Prérequis à prévoir : compte payeur, boutique d'application ou paiement web, règles des stores et de protection des mineurs.

## Club, Social, Mode histoire, Quêtes du jour (maquette, 28/11)
- Mon Club : blason du club, niveau et barre de médailles vers le niveau suivant ; équipe de 10 places (lutteurs recrutés en mini-cartes, place libre « + Recruter » qui pulse, places verrouillées avec cadenas et niveau) ; paliers du club en route verticale (niveau 4 : +1 place, niveau 5 : tournoi par équipe, niveau 10 : saison sportive).
- Social : parrainage (enveloppe, pastilles des 3 amis, 3e ami = légendaire, bouton vert « Envoyer mon lien ») ; liste d'amis en lignes claires (avatar, point en ligne, bilan, boutons Défier (VS) et Transfert) ; marchand du jour (tu donnes un double / tu reçois une carte, bouton Échanger).
- Mode histoire : Darius le mentor en médaillon avec une bulle de dialogue ; route verticale des quêtes (quête principale dorée, secondaires bleues, récompense de chacune) ; gros bouton ALLER EN CARRIÈRE.
- Quêtes du jour : calendrier de récompense sur 7 jours (J7 = booster rare), bouton Récupérer ; 3 quêtes avec icône, barre de progression, récompenses (pièces, médaille), boutons Jouer et Changer (5 pièces) ; bonus des 3 quêtes = booster épique.
- Navigation de la maquette reliée : boutons ronds de l'accueil vers Quêtes et Histoire, onglets vers Boutique, Collection, Club, Social.

## Tournois, Saison sportive, Classement (maquette, 28/11)
- Tournois : tournoi individuel mis en avant (cadre doré, schéma du double tableau avec la ceinture au bout, podium 1er / 2e / 3e en tuiles or / argent / bronze avec gains, boutons « S'inscrire · 5 pièces » et « En ligne · bientôt ») ; tournoi par équipe verrouillé (Mon Club niveau 5 avec 5 lutteurs).
- Saison sportive : bandeau de fin de saison (ceinture, 5 cartes Champion du Monde) ; route verticale des 6 paliers de bas en haut (Échanges interclub → Les Jeux), paliers faits en vert, palier en cours doré ; bouton « JOUER LE PALIER 3 ». Le nom « Jeux Olympiques » est remplacé par « Les Jeux » et aucun anneau olympique n'est dessiné (marque protégée).
- Classement : 4 onglets (Division en ligne, Ordi fort, Saison sportive, Challenge) ; carte du joueur avec blason de division et barre vers la division suivante ; échelle des 6 divisions en blasons métal (Bronze, Argent, Or, Platine, Diamant, Maître) ; filtres Monde / Pays / Amis ; lignes du classement, celle du joueur surlignée en or.
- Accueil relié : bannière du joueur → Classement, bouton rond Saison (désormais icône calendrier rouge) → Saison, bouton Tournois → Tournois.
- Décision (28/11) : le dernier palier de la saison s'appelle « Les Jeux » (au lieu de « Jeux Olympiques », marque protégée), à renommer aussi dans le jeu ; aucun anneau olympique.

## Règles, Tutoriel, Compte (maquette, 28/11)
- Règles : 3 panneaux inclinés façon Marvel Snap (gagne 2 périodes sur 3, choisis en secret, gère ton endurance) ; schéma « Qui bat qui » avec les 4 familles en pastilles colorées et des flèches (le contre qui prend l'attaque en pointillé violet) ; « Pour aller plus loin » en accordéon (combos, action spéciale, tombé, à ne pas oublier, modes de jeu).
- Tutoriel : 3 étapes avec Darius en bulle de dialogue, un visuel par étape (éventail de 3 cartes, les 4 familles et ce qu'elles battent, l'affiche Logan VS Arash), points de progression, bouton SUIVANT puis LANCER LE COMBAT EXPRESS, lien Passer.
- Compte : profil (avatar, pseudo, niveau, division, changer de pseudo), 4 statistiques en tuiles, encadré orange de sauvegarde (Google ou e-mail, devient « sauvegardée ✓ »), réglages en interrupteurs (son, musique, notifications, vibrations), langue (Français, English bientôt), version bêta et contact.
