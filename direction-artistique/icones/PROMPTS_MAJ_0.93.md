# Images de la mise à jour 0.93 (profil, 5 équipes, jetons et Marché, défi du jour, réactions) — 05/12/2026

Plan validé par Corentin le 05/12/2026. En attendant ces images, le jeu utilise des images déjà en ligne
(icônes, divisions, insignes, visages de Darius, Cocoach et JARVIS). Dès qu'elles arrivent, Claude les découpe,
les réduit et les branche à la place.

## Mode d'emploi
- Coller la **fiche de style** de `direction-artistique/icones/PROMPTS_ICONES.md` au début de chaque prompt,
  à la place de `[coller la fiche de style]`.
- **Une image par message** dans ChatGPT. Joindre les images de référence indiquées (fichiers du jeu).
- Planches : **fond gris uni #808080** (Claude découpe chaque élément sur fond transparent).
- Envoyer les images validées à Claude en PNG taille d'origine (ou Drive, dossier `12_Integration_Claude`).

---

## G1. Planche des 12 badges du profil (succès à vie) — ✅ intégrée le 05/12/2026 (0.103.1)
- **Où** : « Mon profil » et la fiche des autres joueurs, section « Badges ». Gris tant qu'ils ne sont pas gagnés.
- **Aujourd'hui** : icônes provisoires (divisions, insignes de combat).
- **Fichiers** : `public/ui/badges/<nom>.webp`, 192 × 192 px après découpe (noms : premiere_victoire, cent_victoires, cinq_cents_victoires, serie_de_feu, roi_du_tombe, collectionneur, collection_complete, division_or, champion, clan, defi_du_jour, fidele).
- **Joindre** : `public/ui/divisions/or.webp`, `public/ui/icones/ceinture.webp`, `public/ui/insignes/combo.webp`.
```
[coller la fiche de style]
Crée une planche 2048 × 1536 px de 12 badges de jeu mobile, en 3 rangées de 4 cases de 512 × 512 px, un badge centré par case avec une marge d'environ 60 px, fond gris neutre uni #808080, aucune bordure de case dessinée.
Style commun : médailles et écussons en volume, même famille que les images jointes, gros contour sombre (#0b1020), métal brossé, émail coloré, biseaux, ombre franche, lumière venant d'en haut à gauche, très lisibles en petit (affichés à 48 px). Chaque badge a une silhouette différente (rond, bouclier, étoile, hexagone…) pour se reconnaître d'un coup d'œil.
Dans l'ordre, de gauche à droite et de haut en bas :
1. PREMIÈRE VICTOIRE : médaille de bronze ronde avec un poing levé en relief.
2. 100 VICTOIRES : médaille d'argent avec une couronne de laurier et un gros symbole « cent » remplacé par trois petites étoiles en relief (aucun chiffre).
3. 500 VICTOIRES : médaille d'or massive, laurier doré, rayons de lumière.
4. SÉRIE DE FEU : écusson rouge coin (#E5394A) avec une flamme orange vive en relief (série de 10 victoires).
5. ROI DU TOMBÉ : écusson bleu coin (#5FB0FF) avec une couronne dorée posée au-dessus de deux épaules plaquées sur un tapis de lutte stylisé (silhouette simple).
6. COLLECTIONNEUR : petit éventail de trois cartes à collectionner au dos bleu tapis, cerclé d'argent.
7. COLLECTION COMPLÈTE : éventail de cinq cartes dont une holographique, cerclé d'or.
8. DIVISION OR : bouclier doré avec une couronne en relief, rubans bleus.
9. CHAMPION (carrière terminée) : ceinture de champion de lutte en cuir et or, plaque centrale ornée.
10. CLAN : bannière de clan en tissu bleu nuit, frangée d'or, avec un bouclier croisé de deux étoiles.
11. DÉFI DU JOUR : sablier doré et bleu posé sur un tapis de lutte, petite étincelle.
12. FIDÈLE : calendrier en métal avec sept cases dont la dernière brille (7 jours de suite), sans aucun chiffre.
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel.
```

## G2. Planche de 4 icônes : Jeton de Noël, Défi du jour, Réactions, Stats — ✅ intégrée le 05/12/2026 (0.100.0)
- **Où** :
  1. **Jeton de Noël** : la monnaie de l'événement (Marché de Noël, quêtes par carte, défi du jour).
     Fichier `public/ui/icones/jeton-noel.webp`.
  2. **Défi du jour** : tuile de l'écran Combat et accueil. Fichier `public/ui/icones/defi-jour.webp`.
  3. **Réactions** : le bouton des réactions en combat et dans les chats. Fichier `public/ui/icones/reactions.webp`.
  4. **Stats** : section « Mes stats » du profil. Fichier `public/ui/icones/stats.webp`.
- **Fichiers** : 192 × 192 px chacun après découpe.
- **Joindre** : `public/ui/icones/medaille.webp` et `public/ui/icones/chat.webp`.
```
[coller la fiche de style]
Crée une planche 2048 × 512 px de 4 icônes de jeu mobile, alignées en une ligne de 4 cases de 512 × 512 px, une icône centrée par case avec une marge d'environ 60 px, fond gris neutre uni #808080, aucune bordure de case dessinée.
Style commun (même famille que les icônes jointes) : objets en volume, formes épaisses, gros contour sombre (#0b1020), biseaux, ombre franche, lumière venant d'en haut à gauche, rendu semi-réaliste peint très lisible en tout petit (affichées à 20 px).
Dans l'ordre :
1. JETON DE NOËL : une épaisse pièce de jeu ronde en métal rouge coin (#E5394A) cerclée d'or, au centre un flocon de neige blanc en relief, un peu de givre sur le bord, un éclat brillant.
2. DÉFI DU JOUR : un sablier doré et bleu tapis (#17396F) devant un petit éclair orange (#F2A33A), sensation de défi chronométré.
3. RÉACTIONS : une grosse bulle de discussion blanche contenant un visage rond qui rit (simple, sans personnage réel), avec une petite bulle cœur rouge à côté.
4. STATS : un petit podium à trois marches en métal brossé, avec un graphique en barres montantes bleu coin (#5FB0FF) derrière et une flèche dorée qui monte.
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel.
```

## G3. Bannière du Marché de Noël
- **Où** : en haut de l'écran « Marché de Noël » (boutique de l'événement, payée en jetons).
- **Fichier** : `public/ui/noel/marche.webp`, 1200 × 500 px (affichée en 12/5, comme la bannière des récompenses).
- **Joindre** : `public/ui/noel/neige-fond.webp`, `public/ui/icones/boutique.webp`.
```
[coller la fiche de style]
Crée une bannière horizontale 1200 × 500 px pour le « Marché de Noël » d'un jeu de lutte olympique : un étal de marché de Noël en bois sombre, posé au bord d'un tapis de lutte bleu (#17396F) dans une arène de nuit, guirlandes lumineuses dorées, flocons qui tombent, sur l'étal des sachets de cartes à collectionner emballés en cadeau rouge et or, des cartes posées en éventail, une pile de jetons ronds rouges à flocon blanc, et une petite enseigne de bois vierge (sans texte). Lumière chaude des guirlandes contre la nuit bleue de l'arène, vignettage sombre sur les bords, centre un peu dégagé pour lisibilité.
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel, aucun personnage.
```

## G4. Bannière du Défi du jour (Darius)
- **Où** : en haut de l'écran « Défi du jour » et tuile de l'écran Combat.
- **Fichier** : `public/ui/evenements/defi-jour.webp`, 1200 × 500 px.
- **Joindre** : `public/personnages/darius/champion.webp` et `public/personnages/darius/expressions/malin.webp`
  (Darius, à garder ressemblant).
```
[coller la fiche de style]
Crée une bannière horizontale 1200 × 500 px : Darius (le coach du jeu, à garder exactement ressemblant aux images jointes : même visage, même survêtement) est à gauche, à mi-corps, l'air malin, un tableau tactique de lutte à la main ; à droite, un tapis de lutte vu un peu de haut avec deux silhouettes de lutteurs (rouge et bleu) figées dans une position de lutte, des flèches tactiques dorées dessinées à la craie sur le tapis, et un grand sablier lumineux qui flotte au-dessus. Ambiance d'arène de nuit, projecteurs, vignettage sombre, la moitié droite assez calme pour qu'on puisse écrire par-dessus.
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel.
```

## G5. Variante « Défi du jour – Spécial »
- **Où** : le défi plus dur que le jeu repropose quand la liste de Claude est épuisée.
- **Fichier** : `public/ui/evenements/defi-special.webp`, 1200 × 500 px.
- **Joindre** : la bannière G4 validée.
```
[coller la fiche de style]
Reprends exactement la bannière jointe (même cadrage, même Darius) en version « défi spécial » : l'ambiance passe au rouge et or, le sablier devient doré et entouré d'éclairs orange (#F2A33A), Darius a l'air plus sérieux et déterminé, des étincelles et une lueur rouge (#E5394A) montent du tapis. Plus intense, mais toujours lisible.
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel.
```

## G6. Planche des 8 réactions à gagner
- **Où** : réactions gagnées (pass, événements, Marché de Noël), en combat et dans les chats. Les 8 réactions de
  départ utilisent les visages déjà dans le jeu (Darius, Cocoach, JARVIS) et des petites phrases.
- **Fichiers** : `public/ui/reactions/<nom>.webp`, 256 × 256 px après découpe.
- **Joindre** : `public/personnages/darius/visage.webp`, `public/cocoach/expressions/content.webp`,
  `public/personnages/jarvis/portrait.webp` (à garder ressemblants).
```
[coller la fiche de style]
Crée une planche 2048 × 1024 px de 8 « réactions » de jeu mobile (comme des autocollants), en 2 rangées de 4 cases de 512 × 512 px, une réaction centrée par case, fond gris neutre uni #808080, aucune bordure de case dessinée.
Chaque réaction : un buste ou un visage très expressif dans un médaillon rond épais (contour sombre #0b1020, liseré blanc), lisible à 64 px, style semi-réaliste peint cohérent avec les images jointes (personnages à garder ressemblants).
Dans l'ordre :
1. Darius avec un bonnet de Noël, éclat de rire.
2. Darius qui applaudit, fier.
3. Darius, sourcil levé, l'air de dire « vraiment ? ».
4. Cocoach (image jointe) qui fait un clin d'œil et un pouce levé.
5. Cocoach qui se tient la tête à deux mains (oups !).
6. JARVIS (image jointe, hologramme bleu) qui salue d'une main, lumineux.
7. JARVIS qui réfléchit, une main au menton, petits éclats bleus autour.
8. Un arbitre de lutte (maillot rayé noir et blanc) qui lève le bras pour donner la victoire, sans visage reconnaissable.
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel.
```

## G7. Cadenas des équipes 2 à 5 (optionnel)
- **Où** : onglets 2 à 5 de « Mon équipe », tant que le niveau du compte n'est pas atteint.
- **Aujourd'hui** : l'icône cadenas du jeu (`public/ui/icones/cadenas.webp`) suffit ; à faire seulement si tu
  veux des onglets plus riches.
- **Fichier** : `public/ui/icones/equipe-verrou.webp`, 192 × 192 px.
```
[coller la fiche de style]
Crée une icône 512 × 512 px sur fond gris neutre uni #808080 : trois petites cartes à collectionner au dos bleu tapis (#17396F) rangées côte à côte, avec un gros cadenas doré (#E8B64C) en métal devant, en volume, gros contour sombre (#0b1020), ombre franche, lumière venant d'en haut à gauche, lisible à 20 px.
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel.
```
