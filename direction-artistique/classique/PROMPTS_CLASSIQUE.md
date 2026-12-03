# Collection classique : thème et prompts ChatGPT (03/12/2026)

**Étape 1 (images des 12 vraies personnes) : TERMINÉE le 03/12/2026, 12/12 validées.** **Étape 2 (modèle de carte dans le code) : FAITE le 03/12/2026** : `faceSerie(..., { theme: 'classique' })`, logo WBC rond au centre, « Classic Collection », cadre Champion doré habituel, images dans `ILLUSTRATIONS_CLASSIQUE`. **Étape 3 (entrée dans le jeu) : FAITE le 03/12/2026** : cartes `classique-<nom>`, numéros 001/018, boosters 1/3/5 %, onglet « Classique » (règle complète dans le cahier des charges).

Nouvelle **collection classique** (Corentin, 03/12/2026). Elle prendra à terme la place des images actuelles de
la collection de base (120 lutteurs IA, 12 nations) et accueille d'abord les **12 vraies personnes** déjà
illustrées dans la série Noël. Patron des cartes : celui des séries (`src/page/carte-serie.ts`), **image sur
toute la carte**, avec le **logo du jeu WBC** au centre (à la place du médaillon du père Noël), sans neige.

**Jeu différent de la carte Noël** (Corentin, 03/12/2026) : les actions et les statistiques (force, récupération,
endurance) d'une carte classique ne sont pas celles de la carte Noël de la même personne. Proposition, à valider
à l'étape 3 : les actions suivent l'action dessinée sur l'illustration classique (ex. Malik en double jambe →
double jambe dans ses actions), les chiffres viennent d'un autre modèle de la même rareté, et l'équilibre est
vérifié par simulation (puissance comparable à la carte Noël).

## Thème (décidé par Corentin)
- **Décor : l'arène WBC**, la même pour tout le monde. Grande salle de championnat de nuit, en « prime time » :
  tapis de lutte bleu avec l'anneau orange, projecteurs venant du haut, foule dans les gradins dans la pénombre,
  écrans géants qui montrent le logo WBC (flou, en arrière-plan). Aucun élément de saison (ni Noël, ni neige,
  ni cadeaux, ni guirlandes).
- **Tenue : le maillot WBC** pour tout le monde (rouge par défaut ; bleu accepté au cas par cas, ex. Quentin). Maillot de lutte (singlet) **rouge profond (#C8202F)** avec deux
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

**Pose différente de la carte Noël** (Corentin, 03/12/2026, à partir de la 2e personne) : l'image Noël jointe sert
de référence pour la personne et le rendu, mais la pose et l'action changent. Chaque prompt ci-dessous décrit la
nouvelle pose.

### 1. Cocoach (Champion du Monde) : FAIT, validé le 03/12/2026
Images dans `public/createurs/cocoach/classique/` (ceinture WBC levée au-dessus de la tête ; pose gardée, c'était
avant la consigne de la pose différente).

### 2. Quentin (Champion du Monde) : carte validée
```
Carte classique de Quentin (illustration jointe = référence pour la personne et le rendu). NOUVELLE POSE, différente de l'image jointe : debout au centre du tapis, bras croisés sur la poitrine, sourire confiant, regard droit vers nous, médaille d'or au cou, sans écharpe, en maillot WBC ; confettis dorés et projecteurs derrière lui. Niveau CHAMPION DU MONDE. Puis sa PRÉSENTATION.
```

Validée le 03/12/2026 avec un maillot WBC **bleu** et or (Corentin garde le bleu pour Quentin, déjà en bleu sur
sa carte Noël). Carte, présentation et visage dans `public/createurs/quentin/classique/`.

### 3. Malik (Champion du Monde) : carte validée
```
Carte classique de Malik (illustration jointe = référence pour la personne et le rendu). NOUVELLE POSE, différente de l'image jointe : il plonge sur une attaque DOUBLE JAMBES, très bas et dynamique, la tête contre le flanc de son adversaire (maillot bleu, visage peu visible, vu entier), les bras serrés autour de ses cuisses ; son visage concentré bien visible dans la moitié haute ; médaille d'or au cou, maillot WBC. Niveau CHAMPION DU MONDE. Puis sa PRÉSENTATION.
```

Validée le 03/12/2026 telle quelle (quelques guirlandes et cadeaux discrets restent dans le fond, gardés par
Corentin). Carte, présentation et visage dans `public/createurs/malik/classique/`.

### 4. Resul (Champion du Monde) : carte validée
```
Carte classique de Resul (illustration jointe = référence pour la personne et le rendu). NOUVELLE POSE, différente de l'image jointe : en maillot WBC (plus de survêtement), un genou posé au centre du tapis, il embrasse sa médaille d'or, le poing serré, les yeux fermés d'émotion ; confettis dorés et projecteurs. Niveau CHAMPION DU MONDE. Puis sa PRÉSENTATION.
```

Carte (médaille embrassée, à genoux) et présentation reçues le 03/12/2026, dans `public/createurs/resul/classique/` ; validée le 03/12/2026.

### 5. Tengiz (Champion du Monde) : carte validée
```
Carte classique de Tengiz (illustration jointe = référence pour la personne et le rendu). NOUVELLE POSE, différente de l'image jointe : en maillot WBC (plus de survêtement ni de sac), en garde de lutte face à nous au bord de l'anneau orange, regard dur ; il vient de remonter ses lunettes de soleil sur son front ; médaille d'or au cou. Niveau CHAMPION DU MONDE. Puis sa PRÉSENTATION.
```

Carte (en garde, lunettes sur le front), présentation et visage reçus le 03/12/2026, dans `public/createurs/tengiz/classique/` ; validée le 03/12/2026.

### 6. Christophe (Champion du Monde) : carte validée
```
Carte classique de Christophe (illustration jointe = référence pour la personne et le rendu). NOUVELLE POSE, différente de l'image jointe : debout au centre du tapis, l'arbitre (de dos, visage non visible) lui lève le bras en signe de victoire, l'autre poing serré, il crie sa joie ; médaille d'or au cou, maillot WBC ; confettis dorés, foule debout derrière. Niveau CHAMPION DU MONDE. Puis sa PRÉSENTATION.
```

Pose changée le 03/12/2026 (la pose à genoux était trop proche de Resul). Carte (maillot bleu, bras levé par l'arbitre), présentation (maillot rouge) et visage dans `public/createurs/christophe/classique/`. Validée le 03/12/2026 : Corentin garde les deux couleurs telles quelles.

### 7. Sofiane (Légendaire et Champion du Monde) : cartes validées
```
Cartes classiques de Sofiane (2 illustrations jointes = référence pour la personne et le rendu), en maillot WBC, NOUVELLES POSES différentes des images jointes. 1) LÉGENDAIRE : il pousse son adversaire (maillot bleu, visage peu visible) vers le bord de l'anneau orange, front contre front, mains sur sa nuque, regard féroce. 2) CHAMPION DU MONDE : il soulève à deux mains le trophée doré de la compétition au-dessus de sa tête, grand sourire, médaille d'or au cou, confettis dorés. Puis sa PRÉSENTATION.
```

Cartes (Légendaire : front contre front ; Champion : trophée levé), présentation et visage reçus le 03/12/2026 (2e essai : bonnet de Noël retiré, présentation seule), dans `public/createurs/sofiane/classique/` ; validées le 03/12/2026.

### 8. TEAM WARRIOR (Légendaire et Champion du Monde) : cartes validées
```
Cartes classiques de TEAM WARRIOR, club de lutte (2 illustrations jointes = référence pour les personnes et le rendu). Tous les lutteurs du club portent le maillot WBC ; le coach porte un t-shirt technique noir avec le petit logo joint. NOUVELLES POSES différentes des images jointes. 1) LÉGENDAIRE : le coach, un genou au sol au bord du tapis de l'arène WBC, donne ses consignes à deux de ses lutteurs qui l'écoutent, concentrés, face à nous. 2) CHAMPION DU MONDE : photo d'équipe sur le podium, tous avec une médaille d'or au cou, le coach au centre bras croisés et souriant, confettis dorés. Puis la PRÉSENTATION (le coach, buste de face).
```

Cartes (Légendaire : consignes du coach ; Champion : photo d'équipe et trophée), présentation et visage validés le 03/12/2026, dans `public/createurs/teamwarrior/classique/` (images presque carrées : les côtés sont recadrés).

### 9. Coach David (Légendaire et Champion du Monde) : cartes validées
```
Cartes classiques de Coach David (2 illustrations jointes = référence pour la personne et le rendu), en maillot WBC, NOUVELLES POSES différentes des images jointes. 1) LÉGENDAIRE : au sol sur le tapis, il contrôle son adversaire (maillot bleu, visage peu visible) sur le dos, en pont, regard concentré vers l'arbitre hors champ. 2) CHAMPION DU MONDE : debout, il applaudit la foule, sourire chaleureux, médaille d'or au cou, sous les projecteurs. Puis sa PRÉSENTATION.
```

Reprise complète le 03/12/2026 (1er essai : visage trop proche de Christophe). NOUVELLE discussion ChatGPT, joindre le logo (`public/ui/logo.webp`), la carte Noël Champion et la présentation d'origine de David (`public/createurs/coachdavilutte/presentation-mini.webp`) :
```
Tu vas créer 3 images de Coach David pour la COLLECTION CLASSIQUE de Wrestling Battle Card (jeu mobile de cartes de lutte olympique). Images jointes : le logo du jeu, et 2 images de référence de David.
VISAGE (le plus important) : EXACTEMENT celui des 2 images de référence, parfaitement reconnaissable : homme d'environ 45 ans, visage fin et allongé, pommettes marquées, grand sourire avec rides du sourire, cheveux courts bruns légèrement dégarnis sur les tempes, barbe de 3 jours poivre et sel, silhouette sèche et athlétique. Pas de visage carré, pas de barbe épaisse, ne le rajeunis pas. Même rendu (style de dessin, contours, couleurs, ombres) que les références.
TENUE : maillot de lutte WBC BLEU (#1F4FA8) avec deux bandes latérales or (#E8B64C) et le petit logo joint brodé sur la poitrine. Chaussures de lutte sans marque. Aucune autre marque, aucun drapeau. L'adversaire porte la même coupe en rouge (#C8202F), visage peu visible.
DÉCOR : l'arène WBC de nuit : tapis bleu avec l'anneau orange (#F2A33A), projecteurs, foule dans la pénombre, écrans géants flous qui montrent le logo joint. AUCUN élément de Noël.
Règles : 1 tête, 2 bras, 2 jambes par personne ; aucun texte, chiffre, cadre ni bandeau.
Image 1, CARTE LÉGENDAIRE, format VERTICAL 1024 × 1536 : au sol, il plaque son adversaire allongé SUR LE DOS, les deux épaules collées au tapis, son buste en travers de la poitrine de l'adversaire, un bras sous sa nuque ; David relève la tête et regarde l'arbitre hors champ, concentré. Son visage dans la moitié haute.
Image 2, CARTE CHAMPION DU MONDE, format VERTICAL 1024 × 1536 : debout, il applaudit la foule, grand sourire, médaille d'or au cou, confettis dorés. Son visage dans la moitié haute.
Image 3, PRÉSENTATION, format HORIZONTAL 1536 × 1024 : une seule image, buste de face, regard vers nous, sourire, fond flou de l'arène. Sans cadre, sans texte, sans vignette.
Fais les 3 images l'une après l'autre, en gardant le même visage.
```

Images de la reprise reçues le 03/12/2026 (maillot bleu ; écusson de lutteurs à la place du logo WBC sur le maillot), dans `public/createurs/coachdavilutte/classique/` ; validées le 03/12/2026 (écusson gardé).

### 10. Jo (Légendaire et Champion du Monde) : cartes validées
```
Cartes classiques de Jo, lutteuse (2 illustrations jointes = référence pour la personne et le rendu), en maillot WBC, cheveux blonds visibles sans bonnet, NOUVELLES POSES différentes des images jointes. 1) LÉGENDAIRE : elle plonge sur une attaque DOUBLE JAMBES, basse et explosive, contre son adversaire (maillot bleu, visage peu visible, vue entière), regard déterminé. 2) CHAMPION DU MONDE : elle brandit sa médaille d'or vers la foule d'une main, l'autre poing serré, cri de joie. Puis sa PRÉSENTATION.
```

Prompt complet (règle du 03/12/2026 : une NOUVELLE discussion ChatGPT par personne, avec le logo `public/ui/logo.webp`, la carte Noël Légendaire et la présentation Noël jointes) :
```
Tu vas créer 3 images de Jo (lutteuse) pour la COLLECTION CLASSIQUE de Wrestling Battle Card (jeu mobile de cartes de lutte olympique). Images jointes : le logo du jeu, et 2 images de référence de Jo.
VISAGE (le plus important) : EXACTEMENT celui des images de référence, parfaitement reconnaissable : femme d'environ 30 ans, longs cheveux blonds ondulés (lâchés ou en queue de cheval), yeux bleus, visage fin, lèvres fines, regard intense, silhouette très musclée et athlétique, genouillère blanche au genou droit. Même rendu (style de dessin, contours, couleurs, ombres) que les références.
TENUE : maillot de lutte WBC ROUGE (#C8202F) avec deux bandes latérales or (#E8B64C) et le petit logo joint brodé sur la poitrine (le logo WBC, pas un autre écusson). Chaussures de lutte sans marque. Aucune autre marque, aucun drapeau. L'adversaire porte la même coupe en BLEU (#1F4FA8), visage peu visible.
DÉCOR : l'arène WBC de nuit : tapis bleu avec l'anneau orange (#F2A33A), projecteurs, foule dans la pénombre, écrans géants flous qui montrent le logo joint. AUCUN élément de Noël (ni bonnet, ni fourrure, ni flocon, ni sapin, ni cadeau, ni plage).
Règles : 1 tête, 2 bras, 2 jambes par personne ; aucun texte, chiffre, cadre ni bandeau.
Image 1, CARTE LÉGENDAIRE, format VERTICAL 1024 × 1536 : elle plonge sur une attaque DOUBLE JAMBES, très basse et explosive, les bras serrés autour des cuisses de son adversaire (vu entier), regard déterminé. Son visage dans la moitié haute.
Image 2, CARTE CHAMPION DU MONDE, format VERTICAL 1024 × 1536 : elle brandit sa médaille d'or vers la foule d'une main, l'autre poing serré, cri de joie, confettis dorés. Son visage dans la moitié haute.
Image 3, PRÉSENTATION, format HORIZONTAL 1536 × 1024 : une seule image, buste de face, bras croisés, regard vers nous, léger sourire confiant, fond flou de l'arène. Sans cadre, sans texte, sans vignette.
Fais les 3 images l'une après l'autre, en gardant le même visage.
```

Images reçues le 03/12/2026 (écusson de lutteurs à la place du logo WBC, comme Coach David), dans `public/createurs/jo/classique/` ; validées le 03/12/2026 (écusson gardé).

### 11. Rifat (Légendaire et Champion du Monde) : cartes validées
```
Cartes classiques de Rifat, jeune lutteur (2 illustrations jointes = référence pour la personne et le rendu), en maillot WBC, cheveux noirs courts visibles sans bonnet. Respecte son âge et sa silhouette réels (bras un peu costauds comme sur la 2e image, sans exagération). NOUVELLES POSES différentes des images jointes. 1) LÉGENDAIRE : il attaque en SIMPLE JAMBE, un genou au sol, les deux mains sur la jambe de son adversaire (maillot bleu, visage peu visible, vu entier, en déséquilibre sur un pied). 2) CHAMPION DU MONDE : il montre fièrement sa médaille d'or à la caméra, grand sourire, l'autre main sur la poitrine. Puis sa PRÉSENTATION.
```

Prompt complet (règle du 03/12/2026 : une NOUVELLE discussion ChatGPT par personne, avec le logo `public/ui/logo.webp`, la carte Noël Légendaire et la présentation Noël jointes) :
```
Tu vas créer 3 images de Rifat (jeune lutteur) pour la COLLECTION CLASSIQUE de Wrestling Battle Card (jeu mobile de cartes de lutte olympique). Images jointes : le logo du jeu, et 2 images de référence de Rifat.
VISAGE (le plus important) : EXACTEMENT celui des images de référence, parfaitement reconnaissable : adolescent d'environ 16 ans (respecte son âge réel, ne le vieillis pas), cheveux noirs courts, sourcils épais, yeux sombres, visage fin, silhouette jeune et sèche avec des bras un peu costauds, sans exagération. Même rendu (style de dessin, contours, couleurs, ombres) que les références.
TENUE : maillot de lutte WBC ROUGE (#C8202F) avec deux bandes latérales or (#E8B64C) et le petit logo joint brodé sur la poitrine (le logo WBC, pas un autre écusson). Chaussures de lutte sans marque. Aucune autre marque, aucun drapeau. L'adversaire porte la même coupe en BLEU (#1F4FA8), visage peu visible.
DÉCOR : l'arène WBC de nuit : tapis bleu avec l'anneau orange (#F2A33A), projecteurs, foule dans la pénombre, écrans géants flous qui montrent le logo joint. AUCUN élément de Noël (ni bonnet, ni fourrure, ni flocon, ni sapin, ni cadeau, ni plage).
Règles : 1 tête, 2 bras, 2 jambes par personne ; aucun texte, chiffre, cadre ni bandeau.
Image 1, CARTE LÉGENDAIRE, format VERTICAL 1024 × 1536 : il attaque en SIMPLE JAMBE, un genou au sol, les deux mains sur la jambe de son adversaire (vu entier, en déséquilibre sur un pied). Son visage dans la moitié haute.
Image 2, CARTE CHAMPION DU MONDE, format VERTICAL 1024 × 1536 : il montre fièrement sa médaille d'or à la caméra, grand sourire, l'autre main sur la poitrine, confettis dorés. Son visage dans la moitié haute.
Image 3, PRÉSENTATION, format HORIZONTAL 1536 × 1024 : une seule image, buste de face, bras croisés, regard vers nous, léger sourire, fond flou de l'arène. Sans cadre, sans texte, sans vignette.
Fais les 3 images l'une après l'autre, en gardant le même visage.
```

Images reçues le 03/12/2026 (présentation Noël retouchée jointe ; écusson de lutteurs comme David et Jo), dans `public/createurs/rifat/classique/` ; validées le 03/12/2026 (écusson gardé).

### 12. Améline (Légendaire et Champion du Monde) : cartes validées
```
Cartes classiques d'Améline, lutteuse (2 illustrations jointes = référence pour la personne et le rendu), en maillot WBC, cheveux châtains tressés visibles sans bonnet. NOUVELLES POSES différentes des images jointes. 1) LÉGENDAIRE : elle projette son adversaire (maillot bleu, visage peu visible, vu entier) par-dessus sa hanche, l'adversaire en l'air, regard concentré. 2) CHAMPION DU MONDE : les deux bras levés en V vers les projecteurs, cri de joie, médaille d'or au cou, confettis dorés. Puis sa PRÉSENTATION.
```

Prompt complet (règle du 03/12/2026 : une NOUVELLE discussion ChatGPT par personne, avec le logo `public/ui/logo.webp`, la carte Noël Légendaire et la présentation Noël jointes) :
```
Tu vas créer 3 images de Améline (lutteuse) pour la COLLECTION CLASSIQUE de Wrestling Battle Card (jeu mobile de cartes de lutte olympique). Images jointes : le logo du jeu, et 2 images de référence de Améline.
VISAGE (le plus important) : EXACTEMENT celui des images de référence, parfaitement reconnaissable : jeune femme d'environ 25 ans, cheveux châtain foncé attachés en arrière (tresse ou queue serrée), yeux marron, visage rond aux pommettes marquées, sourire discret, silhouette très musclée et puissante. Même rendu (style de dessin, contours, couleurs, ombres) que les références.
TENUE : maillot de lutte WBC ROUGE (#C8202F) avec deux bandes latérales or (#E8B64C) et le petit logo joint brodé sur la poitrine (le logo WBC, pas un autre écusson). Chaussures de lutte sans marque. Aucune autre marque, aucun drapeau. L'adversaire porte la même coupe en BLEU (#1F4FA8), visage peu visible.
DÉCOR : l'arène WBC de nuit : tapis bleu avec l'anneau orange (#F2A33A), projecteurs, foule dans la pénombre, écrans géants flous qui montrent le logo joint. AUCUN élément de Noël (ni bonnet, ni fourrure, ni flocon, ni sapin, ni cadeau, ni plage).
Règles : 1 tête, 2 bras, 2 jambes par personne ; aucun texte, chiffre, cadre ni bandeau.
Image 1, CARTE LÉGENDAIRE, format VERTICAL 1024 × 1536 : elle projette son adversaire (vu entier) par-dessus sa hanche, l'adversaire en l'air, regard concentré. Son visage dans la moitié haute.
Image 2, CARTE CHAMPION DU MONDE, format VERTICAL 1024 × 1536 : les deux bras levés en V vers les projecteurs, cri de joie, médaille d'or au cou, confettis dorés. Son visage dans la moitié haute.
Image 3, PRÉSENTATION, format HORIZONTAL 1536 × 1024 : une seule image, buste de face, bras croisés, regard vers nous, sourire discret, fond flou de l'arène. Sans cadre, sans texte, sans vignette.
Fais les 3 images l'une après l'autre, en gardant le même visage.
```

Le 03/12/2026, ChatGPT a refusé la projection (« contenus violents »). Image 1 de remplacement, dans la même discussion :
```
On change la pose de l'image 1 pour une scène sportive calme. Image 1, CARTE LÉGENDAIRE, format VERTICAL 1024 × 1536 : Améline et son adversaire debout face à face en position de lutte, en équilibre, chacune tient le poignet et la nuque de l'autre (prise de garde classique de la lutte olympique, comme au début d'un combat) ; Améline au premier plan, de trois quarts, regard concentré et déterminé ; l'adversaire de dos ou de profil, visage peu visible. Ambiance d'une compétition sportive officielle, fair-play. Son visage dans la moitié haute. Puis fais l'image 2 et l'image 3 comme demandé.
```

Images reçues et validées le 03/12/2026 (Légendaire : garde face à face ; écusson gardé), dans `public/createurs/ameline/classique/`.

## Les 120 lutteurs IA (plus tard, nation par nation)
Ils ne sont basés sur aucune vraie personne. Un prompt type sera rempli automatiquement pour chacun à partir de
ses données (nom, nation, style, rareté, actions) ; on commencera par une nation test pour valider le rendu.
