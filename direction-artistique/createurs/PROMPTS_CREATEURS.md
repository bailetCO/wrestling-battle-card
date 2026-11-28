# Cartes des créateurs de contenu : fiches et prompts pour WBC Studio (ChatGPT)

Document de travail (28/11/2026). Les photos de référence restent chez Corentin (jamais dans le dépôt).
À vérifier avant de publier une carte : le créateur a donné son accord pour sa carte et son image.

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

## Prompts (à coller dans WBC Studio, un créateur à la fois, avec sa photo de référence)

### Tengiz

> Crée la carte Champion du Monde d'un lutteur créateur de contenu pour Wrestling Battle Card, dans le style
> habituel du studio (cartoon BD, contours noirs épais, couleurs franches), format horizontal 1536 × 1024,
> sans texte, sans cadre, sans logo.
> Personnage d'après la photo jointe : jeune homme adulte, carrure athlétique large, cheveux bruns foncés
> courts coiffés vers l'avant, barbe brune courte et bien taillée, sourcils marqués, regard assuré.
> Signe distinctif : lunettes de soleil fines à verres miroir, relevées sur le front.
> Tenue : maillot de lutte blanc et rouge aux couleurs de la Géorgie, sans logo.
> Scène « Champion du Monde » : il est sur la plus haute marche du podium d'un grand championnat, médaille
> d'or au cou, confettis dorés, projecteurs, pose fière et calme, une main sur la médaille.
> Fais aussi l'image « présentation » : même personnage, buste de face, fond de salle de lutte flou,
> expression confiante.

### Resul

> Crée la carte Champion du Monde d'un lutteur créateur de contenu pour Wrestling Battle Card, dans le style
> habituel du studio (cartoon BD, contours noirs épais, couleurs franches), format horizontal 1536 × 1024,
> sans texte, sans cadre, sans logo.
> Personnage d'après la photo jointe : jeune homme adulte, silhouette fine et athlétique, cheveux bruns
> ondulés mi-courts, collier de barbe léger le long de la mâchoire et fine moustache, grand sourire franc
> et chaleureux.
> Tenue : maillot de lutte rouge et noir aux couleurs de l'Albanie, sans logo.
> Scène « Champion du Monde » : il brandit une grande coupe argentée d'une main et montre sa médaille d'or
> de l'autre, sur le tapis de lutte bleu d'une finale, projecteurs et confettis, joie communicative.
> Fais aussi l'image « présentation » : même personnage, buste de face, grand sourire, fond de salle flou.

### Christophe

> Crée la carte Champion du Monde d'un lutteur créateur de contenu pour Wrestling Battle Card, dans le style
> habituel du studio (cartoon BD, contours noirs épais, couleurs franches), format horizontal 1536 × 1024,
> sans texte, sans cadre, sans logo.
> Personnage d'après la photo jointe : homme adulte d'environ 40 ans, cheveux bruns foncés courts bien
> coupés, barbe courte de quelques jours, mâchoire carrée, regard concentré d'entraîneur exigeant,
> carrure solide de lutteur.
> Tenue : maillot de lutte bleu, blanc et rouge aux couleurs de la France, sans logo.
> Scène « Champion du Monde » : coach-champion au centre du tapis, il guide deux lutteurs à l'entraînement
> (silhouettes en arrière-plan, sans visage détaillé), puis porte la médaille d'or ; ambiance de salle
> d'entraînement de haut niveau, lumière blanche, poings serrés devant lui.
> Fais aussi l'image « présentation » : même personnage, buste de face, regard concentré, fond de salle flou.

### Quentin

> Crée la carte Champion du Monde d'un lutteur créateur de contenu pour Wrestling Battle Card, dans le style
> habituel du studio (cartoon BD, contours noirs épais, couleurs franches), format horizontal 1536 × 1024,
> sans texte, sans cadre, sans logo.
> Personnage d'après la photo jointe : homme adulte, très musclé et sec, épaules et bras puissants, cheveux
> châtain clair courts, côtés courts, légère barbe de quelques jours, expression de joie explosive.
> Tenue : maillot de lutte bleu marine de l'équipe de France, petit drapeau français sur la poitrine, sans
> autre logo.
> Scène « Champion du Monde » : il hurle de joie, poing levé vers le ciel, au bord du tapis juste après sa
> victoire en finale, médaille d'or, projecteurs et foule floue derrière.
> Fais aussi l'image « présentation » : même personnage, buste de face, sourire déterminé, fond de salle flou.

## Ensuite

1. Corentin crée les 4 fiches dans Firebase (tableau ci-dessus), `image` vide : les codes marchent tout de
   suite, avec la carte de base du Champion du Monde de la nation.
2. Quand le studio a livré les images : les donner à Claude, qui les intégrera dans le jeu (comme Cocoach),
   pour que chaque carte de créateur ait son illustration.
