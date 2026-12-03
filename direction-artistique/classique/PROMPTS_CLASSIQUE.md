# Collection classique : thème et prompts ChatGPT (03/12/2026)

Nouvelle **collection classique** (Corentin, 03/12/2026). Elle prendra à terme la place des images actuelles de
la collection de base (120 lutteurs IA, 12 nations) et accueille d'abord les **12 vraies personnes** déjà
illustrées dans la série Noël. Patron des cartes : celui des séries (`src/page/carte-serie.ts`), **image sur
toute la carte**, avec le **logo du jeu WBC** au centre (à la place du médaillon du père Noël), sans neige.

## Thème (décidé par Corentin)
- **Décor : l'arène WBC**, la même pour tout le monde. Grande salle de championnat de nuit, en « prime time » :
  tapis de lutte bleu avec l'anneau orange, projecteurs venant du haut, foule dans les gradins dans la pénombre,
  écrans géants qui montrent le logo WBC (flou, en arrière-plan). Aucun élément de saison (ni Noël, ni neige,
  ni cadeaux, ni guirlandes).
- **Tenue : le maillot WBC** pour tout le monde. Maillot de lutte (singlet) **rouge profond (#C8202F)** avec deux
  bandes latérales **or (#E8B64C)**, petit logo WBC brodé sur la poitrine, sobre (pas de fourrure, pas de
  flocon : c'est ce qui le distingue du maillot festif du groupe « WBC » de la série Noël). L'adversaire porte
  la même coupe en **bleu (#1F4FA8)**. Aucune autre marque, aucun drapeau de fédération.
- **Rendu** : celui des cartes Noël actuelles (même personne, même style de dessin), ambiance « Finale
  olympique en prime time ». Palette du jeu : nuit #061127, bleu tapis #0E2A5A à #17396F, rouge #E5394A,
  orange #F2A33A en accent, or #E8B64C.
- **Cadrage pleine carte** : format VERTICAL 1024 × 1536, visage et haut du corps dans la moitié haute (tête
  vers 20 à 35 % de la hauteur), rien d'important dans les 8 % du haut (le nom), moitié basse lisible sans
  détail essentiel (panneaux des statistiques et des actions), marge de 5 % sur les côtés.

**Images à joindre** (envoyées par Claude dans la conversation, une personne à la fois) : le logo du jeu
(`public/ui/logo.webp`, une seule fois) et les illustrations Noël actuelles de la personne
(`public/createurs/<nom>/noel/`). Les photos d'origine des personnes restent chez Corentin, jamais dans le dépôt.

## Consignes communes (à coller en premier, une seule fois dans la conversation, avec le logo joint)
```
Tu vas créer la COLLECTION CLASSIQUE de Wrestling Battle Card, un jeu mobile de cartes de lutte olympique. Pour chaque lutteur, je te joins son illustration actuelle (version Noël) : tu la réédites SANS AUCUN élément de Noël.
- Garde la MÊME PERSONNE, parfaitement reconnaissable : visage, coiffure, barbe, carrure, couleur de peau, âge, expression, et le MÊME RENDU (même style de dessin, mêmes contours, même traitement des couleurs et des ombres). Garde la même action et la même pose que l'image jointe, sauf indication contraire.
- Retire TOUT ce qui rappelle Noël : bonnet de père Noël, fourrure blanche, flocons, neige, sapins, guirlandes, cadeaux, boules, écharpes de Noël, hotte. La tête est nue, cheveux visibles.
- DÉCOR : l'arène WBC. Grande salle de championnat de nuit en « prime time » : tapis de lutte bleu (#0E2A5A à #17396F) avec l'anneau orange (#F2A33A), projecteurs venant du haut, foule dans les gradins dans la pénombre, écrans géants flous en arrière-plan qui montrent le logo joint. Aucun élément de saison.
- TENUE : le maillot WBC. Maillot de lutte (singlet) rouge profond (#C8202F) avec deux bandes latérales or (#E8B64C) et le petit logo joint brodé sur la poitrine, sobre. L'adversaire, s'il y en a un, porte la même coupe en bleu (#1F4FA8), visage peu visible. Chaussures de lutte sans marque. Aucune autre marque, aucun drapeau, aucun logo de fédération.
- Format VERTICAL 1024 × 1536, l'illustration remplit TOUTE la carte : visage et haut du corps dans la MOITIÉ HAUTE (tête vers 20 à 35 % de la hauteur), rien d'important dans les 8 % du haut, moitié basse lisible mais sans détail essentiel, marge de 5 % sur les côtés.
- Anatomie stricte : chaque personne a exactement 1 tête, 2 bras et 2 jambes, aucun membre en trop.
- Aucun texte, aucun chiffre, aucun cadre, aucun bandeau, aucune signature (le logo n'apparaît que sur le maillot et, flou, sur les écrans).
- Pour chaque lutteur, fais aussi la PRÉSENTATION : même personne, maillot WBC, buste de face, regard vers nous, fond flou de l'arène WBC, format HORIZONTAL 1536 × 1024.
```

## Les 12 vraies personnes
Un message par personne, avec ses illustrations Noël jointes. Les 6 créateurs ont 1 carte (Champion du Monde) ;
les 6 du groupe rouge en ont 2 (Légendaire et Champion du Monde).

### 1. Cocoach (Champion du Monde)
```
Carte classique de Cocoach (illustration jointe), niveau CHAMPION DU MONDE. Même scène : il soulève au-dessus de sa tête une ceinture de champion rouge et or (avec le logo joint au centre, sans flocon), au centre du tapis, sous une pluie de confettis dorés, sourire de vainqueur. Puis sa PRÉSENTATION.
```

### 2. Quentin (Champion du Monde)
```
Carte classique de Quentin (illustration jointe), niveau CHAMPION DU MONDE. Même scène : il crie sa victoire, poing levé, médaille d'or au cou, sans écharpe, en maillot WBC. Puis sa PRÉSENTATION.
```

### 3. Malik (Champion du Monde)
```
Carte classique de Malik (illustration jointe), niveau CHAMPION DU MONDE. Même scène : en garde basse au centre du tapis, regard intense vers nous, médaille d'or au cou, en maillot WBC. Puis sa PRÉSENTATION.
```

### 4. Resul (Champion du Monde)
```
Carte classique de Resul (illustration jointe), niveau CHAMPION DU MONDE. Même scène, en survêtement de lutte rouge et or aux couleurs WBC (petit logo joint sur la poitrine), debout sur la plus haute marche du podium, poing levé, médaille d'or au cou ; il tient le trophée doré de la compétition à la place du cadeau. Puis sa PRÉSENTATION (en maillot WBC).
```

### 5. Tengiz (Champion du Monde)
```
Carte classique de Tengiz (illustration jointe), niveau CHAMPION DU MONDE. Même scène : il entre dans l'arène en survêtement rouge et or aux couleurs WBC (petit logo joint sur la poitrine, sans fourrure), lunettes de soleil, médaille d'or au cou, un sac de sport noir sur l'épaule à la place de la hotte. Puis sa PRÉSENTATION (en maillot WBC).
```

### 6. Christophe (Champion du Monde)
```
Carte classique de Christophe (illustration jointe), niveau CHAMPION DU MONDE. Même scène : il soulève son adversaire (maillot bleu) en ceinture avant une projection, médaille d'or au cou, regard concentré, en maillot WBC. Puis sa PRÉSENTATION.
```

### 7. Sofiane (Légendaire et Champion du Monde)
```
Cartes classiques de Sofiane (2 illustrations jointes). 1) LÉGENDAIRE : même scène que la 1re image jointe (en garde, regard féroce), en maillot WBC, dans l'arène WBC. 2) CHAMPION DU MONDE : même scène que la 2e image jointe (cri de victoire, bras levé, médaille d'or), en maillot WBC. Puis sa PRÉSENTATION.
```

### 8. TEAM WARRIOR (Légendaire et Champion du Monde)
```
Cartes classiques de TEAM WARRIOR, club de lutte (2 illustrations jointes). Tous les membres du club portent le maillot WBC. 1) LÉGENDAIRE : même scène que la 1re image jointe (le coach de dos qui regarde ses lutteurs s'entraîner), mais sur les tapis de l'arène WBC au lieu de la plage ; sa veste de coach devient un t-shirt technique noir avec le petit logo joint. 2) CHAMPION DU MONDE : même scène que la 2e image jointe (le club soulève un trophée doré, médailles au cou, confettis dorés), dans l'arène WBC. Puis la PRÉSENTATION (le coach, buste de face).
```

### 9. Coach David (Légendaire et Champion du Monde)
```
Cartes classiques de Coach David (2 illustrations jointes). 1) LÉGENDAIRE : il projette son adversaire (maillot bleu) d'un grand souplesse au-dessus du tapis de l'arène WBC (au lieu de la mer), éclats de lumière des projecteurs. 2) CHAMPION DU MONDE : même scène que la 2e image jointe (il pointe du doigt la foule, médaille d'or au cou, sourire), en maillot WBC, dans l'arène WBC. Puis sa PRÉSENTATION.
```

### 10. Jo (Légendaire et Champion du Monde)
```
Cartes classiques de Jo, lutteuse (2 illustrations jointes). 1) LÉGENDAIRE : même pose que la 1re image jointe (en garde, regard concentré), en maillot WBC, sur le tapis de l'arène WBC au lieu du sable. 2) CHAMPION DU MONDE : même pose que la 2e image jointe (poings levés, biceps contractés, cri de victoire, médaille d'or), en maillot WBC, dans l'arène WBC. Cheveux blonds visibles, sans bonnet. Puis sa PRÉSENTATION.
```

### 11. Rifat (Légendaire et Champion du Monde)
```
Cartes classiques de Rifat, jeune lutteur (2 illustrations jointes). Respecte son âge et sa silhouette réels (bras un peu costauds comme sur la 2e image, sans exagération). 1) LÉGENDAIRE : même action que la 1re image jointe (il soulève son adversaire en maillot bleu en ceinture), sur le tapis de l'arène WBC au lieu du sable. 2) CHAMPION DU MONDE : même pose que la 2e image jointe (bras levés, grand sourire, médaille d'or), dans l'arène WBC, confettis dorés. Cheveux noirs courts visibles, sans bonnet. Puis sa PRÉSENTATION.
```

### 12. Améline (Légendaire et Champion du Monde)
```
Cartes classiques d'Améline, lutteuse (2 illustrations jointes). 1) LÉGENDAIRE : même action que la 1re image jointe (attaque simple jambe, l'adversaire en maillot bleu), sur le tapis de l'arène WBC au lieu des vagues. 2) CHAMPION DU MONDE : même pose que la 2e image jointe (main sur le cœur, regard fier vers le haut, médaille d'or), dans l'arène WBC, sous les projecteurs au lieu du feu d'artifice. Cheveux châtains tressés visibles, sans bonnet. Puis sa PRÉSENTATION.
```

## Les 120 lutteurs IA (plus tard, nation par nation)
Ils ne sont basés sur aucune vraie personne. Un prompt type sera rempli automatiquement pour chacun à partir de
ses données (nom, nation, style, rareté, actions) ; on commencera par une nation test pour valider le rendu.
