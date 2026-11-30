# Cartes des créateurs de contenu : fiches et prompts pour WBC Studio (ChatGPT)

Document de travail (28/11/2026). Les photos de référence restent chez Corentin (jamais dans le dépôt).
Accord des 4 créateurs pour leur pseudo et leur image : confirmé par Corentin le 28/11/2026.

## Ce qu'il faut créer pour chaque créateur

| Créateur | Code créateur | Identifiant de la carte | Nation (statistiques) | Couleurs du maillot |
|---|---|---|---|---|
| Tengiz | `TENGIZ` | `createur-tengiz` | `georgie` (Géorgie) | blanc et rouge (Géorgie) |
| Resul | `RESUL` | `createur-resul` | `europe` (Europe) | rouge et noir (Albanie) |
| Christophe | `CHRISTOPHE` | `createur-christophe` | `europe` (Europe) | bleu, blanc, rouge (France) |
| Quentin | `QUENTIN` | `createur-quentin` | `europe` (Europe) | bleu marine (France) |

Fiche Firebase (Firestore → collection `createurs` → document nommé par le code) :
`nom` (texte, le nom affiché sur la carte), `nation` (texte, ci-dessus), `image` (texte, vide pour l'instant),
`actif` (booléen, true). La carte prend les statistiques et les actions du Champion du Monde de la nation,
au niveau Champion du Monde, et les 4 défis de « Challenge ton Créateur ».

## Format des images demandées au studio

- Carte : **une illustration « Champion du Monde »**, horizontale **1536 × 1024**, sans bandeau, sans cadre,
  sans texte (le jeu écrit le nom et la rareté), même style que les cartes des délégations
  (dessin cartoon façon bande dessinée, contours noirs épais, couleurs franches, ombres simples).
- Plus une **présentation** (même format, le lutteur de face, buste) qui sert aux petits portraits.
- Jamais de logo de marque ni de club réel (vêtements unis), pas de texte sur l'image.

## Prompts (version 2, 28/11/2026 : reproduction fidèle des photos)

Corentin a l'accord des 4 créateurs pour utiliser leur pseudo et leur image. Chaque prompt se colle dans
WBC Studio **avec la photo correspondante jointe**. Les logos de marques et de clubs visibles sur les photos
sont remplacés par des vêtements unis (droits des marques) ; tout le reste est reproduit.

### Consignes communes (à coller en premier, une seule fois)

> Tu vas créer des cartes « créateur de contenu » pour Wrestling Battle Card, à partir de photos réelles que
> je te joins une par une. Pour chaque carte :
> - Reproduis la photo **à l'identique** : même personne (visage, coiffure, barbe, carrure, expression),
>   même pose, même tenue, mêmes accessoires, même décor et même lumière. La personne doit être
>   immédiatement reconnaissable par quelqu'un qui la connaît.
> - Seul le rendu change : le **style manga / anime du jeu**, contours noirs nets, aplats de couleurs franches,
>   ombrages en cel-shading, yeux et expressions légèrement stylisés, rendu propre et lumineux, comme les
>   autres cartes de Wrestling Battle Card.
> - Format **horizontal 1536 × 1024**. La photo est verticale : garde le personnage entier ou en plan
>   américain au centre, et prolonge le décor sur les côtés dans le même style (ne déforme pas le personnage).
> - Aucun texte, aucun cadre, aucun bandeau, aucune signature. Remplace tout logo de marque, de club ou de
>   fédération par un tissu uni de la même couleur.
> - Pour chaque personne, fais **2 images** : 1) la carte Champion du Monde (la scène de la photo) ;
>   2) la « présentation » : même personne, même tenue, buste de face, regard vers nous, fond flou du même décor.

### 1. Tengiz (photo 1)

> Carte de Tengiz. Reproduis fidèlement la photo jointe, en style manga Wrestling Battle Card, format 1536 × 1024.
> - Personne : jeune homme adulte, carrure athlétique large, cheveux brun foncé courts avec une frange
>   courte vers l'avant, barbe brune fournie bien taillée, visage sérieux et sûr de lui.
> - Accessoires : lunettes de soleil fines rectangulaires à verres miroir argentés, montre dorée au poignet gauche.
> - Tenue : sweat col polo kaki / vert olive à manches longues avec trois boutons (sans logo), pantalon noir
>   ample, baskets blanches et noires ; il tient une veste marron sur l'épaule droite, main levée près de l'épaule.
> - Pose : debout de face, en haut d'un escalier en bois, regard droit vers nous, attitude calme et confiante.
> - Décor : grande galerie couverte du XIXe siècle, façades crème, balcons en fer forgé, statues de pierre,
>   lampadaires ronds allumés en lumière chaude, horloge au sommet en arrière-plan.
> - Touche « Champion du Monde » : une médaille d'or autour du cou, petits reflets dorés dans la lumière.

### 2. Resul (photo 2)

> Carte de Resul. Reproduis fidèlement la photo jointe, en style manga Wrestling Battle Card, format 1536 × 1024.
> - Personne : jeune homme adulte, silhouette fine et athlétique, cheveux châtain foncé un peu ondulés avec
>   une mèche sur le front, collier de barbe sur la mâchoire et le menton, fine moustache, grand sourire
>   franc qui montre les dents, yeux rieurs.
> - Tenue : veste de survêtement bleu roi zippée jusqu'au col (sans logo), un badge de compétition au cou
>   avec un cordon bleu clair.
> - Pose : de face, buste et taille ; il tient de la main droite une grande coupe argentée à deux anses sur un
>   socle noir, et montre de la main gauche une médaille d'or ronde accrochée à son cou.
> - Décor : salle de compétition de lutte, tapis bleu-violet au sol, rampes lumineuses bleues et violettes,
>   bâches de couleurs floues derrière.
> - Touche « Champion du Monde » : la médaille brille, quelques confettis dorés dans l'air.

### 3. Christophe (photo 3)

> Carte de Christophe. Reproduis fidèlement la photo jointe, en style manga Wrestling Battle Card, format 1536 × 1024.
> - Personne : homme adulte d'une quarantaine d'années, cheveux brun foncé courts bien coupés, barbe courte
>   de quelques jours, mâchoire carrée, regard concentré levé vers le haut, expression d'entraîneur exigeant.
> - Tenue : t-shirt technique moulant bleu marine (sans logo ni texte).
> - Pose : vue en contre-plongée ; il est au centre, entre deux lutteurs en maillot (un rouge et blanc à gauche,
>   un orange à droite) qui se tiennent les bras au-dessus de lui ; il serre ses deux poings devant sa poitrine
>   et observe leur prise. Les deux lutteurs sont coupés par le cadre, on voit surtout leurs bras et leurs épaules.
> - Décor : salle d'entraînement moderne, plafond clair, néons blancs.
> - Touche « Champion du Monde » : une médaille d'or autour de son cou, lumière un peu plus dorée sur lui.

### 4. Quentin (photo 4)

> Carte de Quentin. Reproduis fidèlement la photo jointe, en style manga Wrestling Battle Card, format 1536 × 1024.
> - Personne : homme adulte très musclé et sec (épaules, bras et avant-bras puissants), cheveux châtain clair
>   courts coiffés vers le haut, côtés courts, barbe très courte, bouche grande ouverte dans un cri de victoire,
>   yeux plissés par la joie.
> - Tenue : maillot de lutte bleu marine de l'équipe de France, avec le petit drapeau français sur la poitrine
>   (garde le drapeau, enlève les autres logos et le texte).
> - Pose : de face, buste ; poing droit levé au-dessus de l'épaule, biceps contracté, main gauche sur la hanche.
> - Décor : grande salle de compétition aux murs clairs, grandes baies vitrées, lumière douce, arrière-plan flou.
> - Touche « Champion du Monde » : une médaille d'or autour du cou, éclats de lumière derrière lui.

### 5. Malik (photo 5, ajouté le 30/11/2026)

Code `MALIK`, carte `createur-malik`, nation `europe` (bannière « France Lutte » sur la photo : à confirmer
par Corentin), maillot bleu roi à motifs camouflage et points jaune-orangé (France).

> Carte de Malik. Reproduis fidèlement la photo jointe, en style manga Wrestling Battle Card, format 1536 × 1024.
> - Personne : jeune homme adulte, très musclé et sec (épaules, bras, cuisses et mollets puissants), peau
>   mate, cheveux brun foncé courts avec un dégradé sur les côtés et un peu de volume sur le dessus, barbe
>   courte bien taillée, sourcils épais, regard concentré tourné vers sa droite, bouche entrouverte.
> - Tenue : maillot de lutte bleu roi avec un motif camouflage bleu foncé et des petits points jaune-orangé
>   en dégradé sur les côtés et le bas, bordures noires (aucun logo ni texte : enlève « GA » et « kdrv ») ;
>   chaussettes noires unies (sans logo) ; chaussures de lutte noires à lacets violets.
> - Pose : debout de face sur le tapis, jambes écartées et genoux légèrement fléchis, prêt au combat ; la
>   main droite pince et tire le bas de son maillot sur le ventre, le bras gauche le long du corps, poing serré.
> - Décor : salle de compétition de lutte, tapis bleu avec l'anneau jaune-orangé, gradins remplis de
>   spectateurs flous derrière, panneaux bleu marine au bord du tapis **sans aucune écriture ni logo**
>   (enlève « France Lutte » et « France »).
> - Touche « Champion du Monde » : une médaille d'or autour du cou, petits reflets dorés dans la lumière.

Présentation (à demander juste après, dans la même discussion) :

> Maintenant l'image 2, la « présentation » : Malik, même tenue, même médaille, en buste de face, regard droit
> vers nous, expression assurée, fond flou de la même salle de compétition. Même style manga Wrestling Battle
> Card, format horizontal 1536 × 1024, visage et épaules bien centrés dans la moitié haute de l'image. Aucun
> texte, aucun cadre, aucun logo.

## Ensuite

1. Corentin crée les 4 fiches dans Firebase (tableau ci-dessus), `image` vide : les codes marchent tout de
   suite, avec la carte de base du Champion du Monde de la nation.
2. Quand le studio a livré les images : les donner à Claude, qui les intégrera dans le jeu (comme Cocoach),
   pour que chaque carte de créateur ait son illustration.
