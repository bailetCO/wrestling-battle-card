# Collection de Noël : prompts ChatGPT des badges et icônes (02/12/2026)

Maquette validée par Corentin : cartes « façon Pokémon » (placement), style du jeu. Les prompts
reprennent la fiche de style officielle (direction-artistique/refonte-v1/fiche-de-style-et-prompts.md),
avec les mêmes conventions que les planches d'icônes déjà intégrées : planche en grille, fond gris uni
#808080 (Claude découpe ensuite chaque icône sur fond transparent), objets en volume, gros contours
sombres #0b1020, biseaux, lumière d'en haut à gauche, rendu semi-réaliste peint lisible en tout petit.

Restent dessinés en code (nets à toutes les tailles) : les cadres des 5 raretés de la collection de
Noël, la neige, la plaque « kg », les panneaux translucides, l'éclair de puissance (déjà existant).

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

## Prompt N1 : les 4 badges de type de carte (planche 4 × 1)
```
[coller la fiche de style]
Crée une planche 2048 × 512 px de 4 badges de jeu mobile, alignés en une ligne de 4 cases de 512 × 512 px, un badge centré par case avec une marge d'environ 60 px, fond gris neutre uni #808080, aucune bordure de case dessinée.
Style commun aux 4 badges (même famille, même forme, même éclairage) : médaillon rond épais en volume, comme un jeton de jeu en métal émaillé, cerclé d'un anneau de métal brossé sombre avec un fin liseré or (#E8B64C), gros traits de contour sombres (#0b1020), biseaux, lumière venant d'en haut à gauche, rendu semi-réaliste peint mais très lisible en tout petit (24 px). Le symbole central est blanc cassé, en relief, très épais et simple.
Dans l'ordre, de gauche à droite :
1. ATTAQUE : émail rouge-orange (#F0643C), symbole central = une flèche épaisse pointant vers la droite, avec deux petites traînées de vitesse derrière.
2. DÉFENSE : émail vert (#4FCF7A), symbole central = un bouclier massif, bien planté, impression de mur.
3. CONTRE : émail violet franc et mat (#B07CFF, pas de violet cosmique ni de galaxie), symbole central = une flèche en demi-tour qui repart dans l'autre sens (retournement de l'attaque).
4. FEINTE : émail jaune-or (#FFD24A), symbole central = un zigzag en éclair à trois pointes (mouvement trompeur).
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel.
```

## Prompt N2 : le badge de collection « père Noël lutteur » et le symbole de série (planche 2 × 1)
```
[coller la fiche de style]
Pour ce prompt, UN personnage est demandé (exception à l'interdit).
Crée une planche 1024 × 512 px de 2 éléments de jeu mobile, en une ligne de 2 cases de 512 × 512 px, un élément centré par case avec une marge d'environ 50 px, fond gris neutre uni #808080, aucune bordure de case dessinée.
1. Badge de collection : médaillon rond épais en volume, fond émaillé bleu tapis (#0E2A5A) avec quelques flocons de neige peints, cerclé d'un anneau en or ciselé (#E8B64C) et gros contour sombre (#0b1020). Dedans, le buste d'un père Noël LUTTEUR, rendu semi-réaliste peint comme les illustrations de lutteurs du jeu (pas cartoon, pas chibi) : carrure athlétique de lutteur, longue barbe blanche fournie, bonnet rouge à bordure et pompon blancs, portant un MAILLOT DE LUTTE OLYMPIQUE rouge (#E5394A) à bretelles avec un liseré blanc (pas de manteau), bras croisés, sourire bienveillant et confiant, lumière de projecteur venant d'en haut à gauche. Personnage original, sans marque ni logo. Lisible réduit à 48 px.
2. Symbole de série : un flocon de neige à 6 branches en métal argenté brillant, avec un petit bonnet de père Noël rouge posé au centre ; formes très simples et épaisses, gros contour sombre, lisible réduit à 12 px.
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel.
```

## Prompt N3 : les 5 symboles de rareté (planche 5 × 1)
```
[coller la fiche de style]
Crée une planche 2560 × 512 px de 5 petits symboles de rareté de jeu mobile, en une ligne de 5 cases de 512 × 512 px, un symbole centré par case avec une marge d'environ 90 px, fond gris neutre uni #808080, aucune bordure de case dessinée.
Style commun : petits bijoux en métal massif poli, en volume, biseaux nets, gros contour sombre (#0b1020), lumière venant d'en haut à gauche, même épaisseur de contour pour les 5, très lisibles réduits à 12 px.
Dans l'ordre, de gauche à droite (mêmes matières que les cadres des raretés du jeu) :
1. COMMUNE : un petit disque en bronze / cuivre mat patiné sombre.
2. RARE : un losange en argent poli très brillant, presque chromé, reflet blanc net.
3. ÉPIQUE : deux losanges côte à côte en métal vert émeraude anodisé, liseré lumineux.
4. LÉGENDAIRE : une étoile à 5 branches en or massif ciselé, lueur chaude.
5. CHAMPION DU MONDE : deux étoiles en or massif, avec un fin reflet de foil holographique arc-en-ciel.
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel.
```

## Conseils
- Une planche par message. Si un badge ne ressemble pas aux autres, répondre : « garde exactement le même style, refais seulement le badge n° X ».
- Garder le fond gris #808080 : c'est Claude qui découpe les icônes sur fond transparent (plus propre que la transparence de ChatGPT).
- Envoyer les planches à Claude telles quelles : découpe, intégration dans la maquette, puis dans le jeu.

## Planches reçues (02/12/2026)
Les 3 planches ChatGPT (types, père Noël + série, raretés) ont été découpées par Claude sur fond
transparent dans `public/ui/noel/` : `type-attaque|defense|contre|feinte.webp` (160 px),
`badge-pere-noel.webp` et `serie-noel.webp` (256 px), `rarete-commune|rare|epique|legendaire|champion.webp`
(96 px). Intégrées à la maquette v4 de la collection de Noël ; pas encore utilisées dans le jeu.

## Prompt N4 : pluie de flocons (2 calques animés, 02/12/2026)
Effet voulu : la neige tombe doucement sur la carte, en deux couches qui défilent à des vitesses
différentes (effet de profondeur). Fond NOIR PUR : Claude superpose l'image en mode « éclaircir »
(le noir disparaît, seuls les flocons restent, sans découpe). Chaque calque se raccorde en haut et en bas
pour boucler à l'infini.

### N4a : calque lointain (petits flocons nets)
```
[coller la fiche de style]
Exception : pour ce prompt, le fond est NOIR PUR #000000 uni (pas de gris, pas de dégradé, pas de vignettage).
Crée une texture verticale 1000 × 1400 px de neige qui tombe, vue de face, pour être superposée sur une carte de jeu : uniquement des flocons blancs et bleu très pâle (#EAF4FF) sur le fond noir pur.
Calque LOINTAIN : environ 120 petits flocons (2 à 8 px), nets, ronds ou en petite étoile à 6 branches, répartis de façon irrégulière et naturelle, opacités variées (40 à 100 %), quelques minuscules scintillements en croix.
Laisser une zone plus clairsemée au centre (environ 40 % de la largeur, du tiers haut aux deux tiers bas) pour ne pas cacher l'illustration ; un peu plus dense sur les bords et en haut.
L'image doit être RACCORDABLE verticalement : le bord haut et le bord bas se continuent sans coupure (motif qui boucle quand on le répète vers le bas).
Aucun texte, aucune lettre, aucun chiffre, aucun logo, aucun objet ni décor : seulement la neige sur noir.
```

### N4b : calque proche (gros flocons flous)
```
[coller la fiche de style]
Exception : pour ce prompt, le fond est NOIR PUR #000000 uni (pas de gris, pas de dégradé, pas de vignettage).
Crée une texture verticale 1000 × 1400 px de neige qui tombe, vue de face, pour être superposée sur une carte de jeu : uniquement des flocons blancs sur le fond noir pur.
Calque PROCHE : environ 25 gros flocons (12 à 40 px), doux et légèrement flous comme vus de très près (effet bokeh, flou de profondeur), certains avec la forme de cristal à 6 branches visible, opacités 30 à 80 %, petit halo lumineux autour des plus gros comme sous un projecteur d'arène.
Placer les gros flocons surtout sur les bords et dans les coins, presque aucun au centre (pour ne pas cacher le visage du lutteur).
L'image doit être RACCORDABLE verticalement : le bord haut et le bord bas se continuent sans coupure (motif qui boucle quand on le répète vers le bas).
Aucun texte, aucune lettre, aucun chiffre, aucun logo, aucun objet ni décor : seulement la neige sur noir.
```

## Prompt N5 : le dos de carte de la série Noël (02/12/2026)
Dos habituel (rappel) : cadre en acier bleu aux coins coupés, tapis de lutte vu de dessus (disque bleu,
anneau orange de passivité, petit cercle blanc au centre), motif discret en losanges.
```
[coller la fiche de style]
Crée le DOS d'une carte à collectionner de la série « Noël », image VERTICALE 1060 × 1484 px. La carte occupe toute l'image, sauf une fine bordure de fond gris neutre uni #808080 d'environ 20 px tout autour (pour le découpage). Coins arrondis (rayon d'environ 50 px), comme une vraie carte.
Même construction que le dos habituel du jeu (cadre épais + tapis de lutte vu de dessus au centre), en version Noël :
- CADRE épais en volume : noir mat, bordé d'un double liseré or étincelant (#E8B64C) avec de petites étincelles dorées, et une bande intérieure rouge sang profond ; biseaux, lumière d'en haut à gauche.
- CENTRE : un tapis de lutte vu exactement de dessus, bien centré : grand disque bleu tapis (#0E2A5A à #17396F), anneau orange de passivité (#F2A33A), petit cercle central blanc ; une fine couche de neige poudreuse sur les bords du tapis, quelques flocons qui tombent, légère lueur dorée.
- Dans le petit cercle central : un emblème en relief, un flocon de neige blanc cassé coiffé d'un petit bonnet de père Noël rouge et blanc (le même symbole que la série Noël), métal émaillé, gros contour sombre (#0b1020).
- Fond derrière le tapis : nuit d'arène (#061127) avec un motif discret de losanges et de petits flocons, très sombre, vignettage sur les bords.
- Symétrie parfaite haut/bas et gauche/droite (la carte doit être pareille à l'endroit et à l'envers).
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel, aucun personnage.
```

## Lueurs de révélation des raretés (02/12/2026)
Générées par Corentin avec les prompts donnés dans la conversation (fond noir, zone de carte au centre,
intensité qui monte avec la rareté), installées dans `public/ui/revelation/lueur-<rareté>.webp`
(noir rendu transparent par Claude). Affichées derrière le dos de la carte à la 1re touche.
