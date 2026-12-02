# Écran d'annonce de l'événement de Noël : prompts ChatGPT (02/12/2026)

Demande de Corentin : un fond d'écran pour l'annonce de l'événement, et Darius et Cocoach en version Noël.
Même famille que les fonds d'écran (`../fonds-ecrans/PROMPTS_FONDS.md`) et les portraits actuels des
dialogues (`public/personnages/darius/expressions/`, `public/cocoach/expressions/`).

Images à joindre (envoyées par Claude dans la conversation, aussi dans le dépôt) :
- Darius : `public/personnages/darius/expressions/content.webp`, `malin.webp`, et sa carte `public/personnages/darius/champion.webp`
- Cocoach : `public/cocoach/expressions/arrogant.webp`, `content.webp`, et `public/cocoach/cartes/presentation.webp`

## A. Fond de l'écran d'annonce (fichier rendu : `public/ui/fonds/evenement-noel.webp`)
```
Jeu mobile de cartes à collectionner de lutte olympique, « Wrestling Battle Card ».
Style : semi-réaliste peint, comme une affiche de film sportif : lumière de cinéma, projecteurs venant du haut, halos doux, matières crédibles, profondeur, vignettage sombre sur les bords.
Palette : bleu tapis de lutte (#0E2A5A à #17396F), nuit d'arène presque noire (#061127), rouge (#E5394A), or (#E8B64C), un peu d'orange (#F2A33A).
Format : image VERTICALE 1080 × 1920 px (téléphone).
Scène : une arène de lutte olympique de nuit, décorée pour Noël, vue depuis le bord du tapis : le tapis réglementaire (disque bleu, anneau orange, petit cercle blanc) couvert d'une fine couche de neige poudreuse sur ses bords, un grand sapin lumineux doré au fond, des guirlandes or et rouge dans les gradins, des cadeaux emballés rouge et or au bord du tapis, des flocons qui tombent dans les faisceaux des projecteurs. Aucun personnage.
Composition : le décor intéressant entre 10 % et 45 % de la hauteur ; toute la moitié basse plus sombre et calme (des bulles de dialogue, des cartes et des boutons seront posés dessus) ; le haut assez sombre.
INTERDITS : aucun texte, aucune lettre, aucun chiffre ; aucun logo ni marque réelle (pas d'anneaux olympiques) ; pas de style cartoon ; pas de filigrane.
```

## B. Portraits de Noël pour les dialogues (4 images carrées)
À coller une fois en premier :
```
Je vais te demander des versions NOËL des portraits de deux personnages d'un jeu mobile de lutte olympique. Pour chacun, je joins son portrait actuel.
- Garde EXACTEMENT le même personnage, le même cadrage (buste de face, tête dans le haut de l'image), le même style de dessin (contours, aplats, ombres), la même veste de survêtement, le même fond uni bleu nuit (#0B1E57), et la même expression que l'image jointe.
- Ajoute seulement une touche de Noël : un bonnet de père Noël rouge et blanc, un peu de travers, et une écharpe tricotée rouge et blanche autour du cou (ouverte sur la fermeture éclair de la veste). Rien d'autre ne change.
- Format CARRÉ 1024 × 1024. Aucun texte, aucun logo.
```
Puis un message par image, avec le portrait correspondant joint :
1. `Darius, expression « content » (portrait joint).` → `darius/noel/content.webp`
2. `Darius, expression « malin » (portrait joint).` → `darius/noel/malin.webp`
3. `Cocoach, expression « arrogant » (portrait joint).` → `cocoach/noel/arrogant.webp`
4. `Cocoach, expression « content » (portrait joint).` → `cocoach/noel/content.webp`

## C. (Facultatif) Darius et Cocoach ensemble, bannière de l'annonce (fichier : `public/ui/evenements/annonce-noel.webp`)
```
[coller le bloc de style du prompt A, en remplaçant le format par : image HORIZONTALE 1536 × 1024 px]
Personnages joints : Darius (grand lutteur poids lourd, crâne rasé, barbe, veste de survêtement bleu marine aux bandes rouge et blanc) et Cocoach (coach plus fin, cheveux bruns bouclés, fine moustache et bouc, veste de survêtement noire aux bandes jaunes). Garde-les parfaitement reconnaissables, dans le style de leurs images jointes.
Scène : tous les deux au bord du tapis de l'arène de Noël (décor du prompt A), en bonnet de père Noël et écharpe rouge et blanche. Darius, souriant et chaleureux, tend un cadeau emballé rouge et or vers nous ; Cocoach, bras croisés, sourire en coin, fait mine de ne pas être impressionné. Flocons qui tombent dans la lumière des projecteurs.
Composition : les deux personnages à mi-corps, au centre ; un peu d'espace sombre en haut.
INTERDITS : aucun texte, aucune lettre, aucun chiffre ; aucun logo ni marque réelle ; pas de filigrane.
```

## Intégration (Claude)
- A : `public/ui/fonds/evenement-noel.webp`, puis `FOND_ANNONCE` dans `src/page/ecrans/annonce-evenement.ts`.
- B : découpe et 512 × 512 dans `public/personnages/darius/noel/` et `public/cocoach/noel/`, puis les expressions dans
  `PORTRAITS_NOEL` (`src/page/portrait.ts`) : les dialogues de l'événement les utilisent alors.
- C : en haut de l'écran d'annonce.
