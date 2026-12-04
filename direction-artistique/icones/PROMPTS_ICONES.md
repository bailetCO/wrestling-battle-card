# Icônes, badges et sachets à générer avec ChatGPT (analyse du 04/12/2026, version 0.78.0)

Suite du tour du 03/12/2026. Ces éléments sont aujourd'hui affichés avec un emoji, un dessin fait en code ou un
remplaçant provisoire. Les boutons eux-mêmes restent faits en code : ils restent nets sur tous les téléphones,
et leur texte change.

## Mode d'emploi
- Coller la **fiche de style** (ci-dessous) au début de chaque prompt, à la place de `[coller la fiche de style]`.
- **Une image par message** dans ChatGPT. Joindre les images de référence indiquées (fichiers du jeu).
- Planches d'icônes : **fond gris uni #808080**. Claude découpe chaque élément sur fond transparent et le réduit
  au format du jeu (icônes : 192 × 192 px, WebP, comme `public/ui/icones/`).
- Envoyer les images validées à Claude en PNG taille d'origine (ou dans le Drive, dossier `12_Integration_Claude`).
- Après réception : Claude branche les images dans le jeu (remplace l'emoji ou le dessin), prend les photos et
  met à jour le kit communication si besoin.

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

---

## Lot A : le plus visible (3 images) — ✅ intégré le 04/12/2026
Sachet `public/ui/boosters/recompense.webp`, badge `public/ui/personnage/badge-personnage.webp`, icônes
`chat.webp`, `equipe-wbc.webp`, `sauvegarde.webp` (192 px, découpées du fond gris). Branchés dans le jeu : toutes les
récompenses, cartes Personnage, chat (JARVIS, Support, onglets de Social, messages « Équipe WBC »), accueil et compte.

### A1. Le sachet « Récompense »
- **Où** : à l'ouverture de toutes les récompenses (récompense du jour, quêtes, pass, mode histoire, cadeaux
  d'événement…). C'est le premier objet que voit un nouveau joueur.
- **Aujourd'hui** : un rectangle doré à rayures dessiné en code, qui fait « carton » à côté des vrais sachets.
- **Fichier** : `public/ui/boosters/recompense.webp`, 512 × 768 px, fond transparent (même gabarit que
  `classique.webp`, `rare.webp`, `epique.webp`, `noel.webp`).
- **Joindre** : `public/ui/boosters/rare.webp` (sachet de référence).
```
[coller la fiche de style]
Crée UNIQUEMENT un sachet de cartes à collectionner, vu de face, légèrement incliné, PNG 1024 × 1536 px (ratio 2:3), fond transparent autour du sachet.
Exactement le même gabarit que le sachet joint : bords dentelés soudés en haut et en bas, une bande lisse et VIDE en haut (de 8 % à 18 % de la hauteur) et une bande lisse et VIDE en bas (de 78 % à 92 % de la hauteur), car le nom du jeu et le mot « Récompense » seront écrits par-dessus en code.
Matière : foil or chaud (#E8B64C) très brillant, reflets blancs nets, comme l'emballage d'une récompense de champion.
Illustration au centre (entre les deux bandes) : une médaille d'or et une ceinture de champion rouge et or posées sur un tapis de lutte bleu, éclairées par un projecteur venant du haut, quelques confettis dorés et un halo chaud.
Aucun lutteur. Aucun texte, aucune lettre, aucun chiffre, aucun logo réel, pas d'anneaux olympiques.
```

### A2. Le badge « Player » des cartes Personnage
- **Où** : au centre des cartes Personnage illustrées (la sienne et celles des amis, onglet « Personnage » de la
  Collection), avec la mention « Player Collection » écrite en code juste à côté.
- **Aujourd'hui** : le logo WBC en remplaçant.
- **Fichier** : `public/ui/personnage/badge-personnage.webp`, 512 × 512 px, fond transparent (affiché à environ
  19 % de la largeur de la carte, comme le badge père Noël et le badge WBC).
- **Joindre** : `public/ui/noel/badge-pere-noel.webp` et `public/ui/classique/badge-wbc.webp` (même famille de
  badges).
- Remplace le prompt donné le 04/12 au matin (qui demandait un ruban « PLAYER » écrit : le texte est déjà écrit
  en code, et ChatGPT déforme souvent les lettres).
```
[coller la fiche de style]
Pour ce prompt, UNE silhouette de lutteur est demandée (exception à l'interdit).
Crée UNIQUEMENT un badge emblème rond, en volume, PNG 1024 × 1024 px, fond transparent, même famille que les deux badges joints (même épaisseur, même anneau, même éclairage).
Médaillon rond épais : fond émaillé bleu nuit (#0E2A5A) avec un léger reflet holographique, cerclé d'un anneau d'or ciselé (#E8B64C) et d'un gros contour sombre (#0b1020), biseaux, lumière venant d'en haut à gauche.
Au centre, en relief blanc cassé et or : la silhouette d'un lutteur olympique en garde (jambes fléchies, bras en avant, vu de trois-quarts), simple et épaisse, sans visage détaillé, entourée en bas par une couronne de laurier dorée.
Au-dessus du lutteur, une petite étoile dorée à cinq branches : le badge du joueur.
Lisible réduit à 48 px. Aucun texte, aucune lettre, aucun chiffre, aucun ruban écrit, aucun logo réel.
```

### A3. Planche de 3 icônes : Chat, Équipe WBC, Sauvegarde
- **Où et aujourd'hui** :
  1. **Chat général** : bouton « Chat général » de JARVIS (badge rond et page Support), onglet « Chat » de Social.
     Aujourd'hui l'emoji 💬. Fichier `public/ui/icones/chat.webp`.
  2. **Équipe WBC** : devant le nom de vos messages dans le chat (message officiel, épinglé ou non). Aujourd'hui
     une simple ★. Fichier `public/ui/icones/equipe-wbc.webp`.
  3. **Sauvegarde** : bouton « Déjà un compte ? Récupérer ma progression » de l'accueil (tous les nouveaux
     joueurs), et « Mon compte ». Aujourd'hui l'emoji ☁. Fichier `public/ui/icones/sauvegarde.webp`.
- **Fichiers** : 192 × 192 px chacun après découpe.
- **Joindre** : `public/ui/icones/social.webp` et `public/ui/icones/notification.webp` (icônes du jeu, pour le style).
```
[coller la fiche de style]
Crée une planche 1536 × 512 px de 3 icônes de jeu mobile, alignées en une ligne de 3 cases de 512 × 512 px, une icône centrée par case avec une marge d'environ 60 px, fond gris neutre uni #808080, aucune bordure de case dessinée.
Style commun aux 3 icônes (même famille que les icônes jointes) : objets en volume, formes épaisses, gros contour sombre (#0b1020), biseaux, ombre franche, lumière venant d'en haut à gauche, rendu semi-réaliste peint mais très lisible en tout petit (affichées à 20 px).
Dans l'ordre, de gauche à droite :
1. CHAT : deux bulles de discussion qui se chevauchent, la grande devant en bleu coin (#5FB0FF) brillant, la petite derrière en blanc cassé ; dans la grande bulle, trois gros points blancs en relief (quelqu'un écrit). Un petit éclat lumineux bleu sur le bord, comme l'hologramme d'un assistant.
2. ÉQUIPE WBC : un écusson en forme de bouclier, émail bleu nuit (#0E2A5A) cerclé d'or (#E8B64C), avec au centre une grande étoile dorée à cinq branches en relief et un petit laurier doré en bas : le badge officiel de l'équipe du jeu.
3. SAUVEGARDE : un nuage bleu clair (#5FB0FF) épais et brillant, avec devant lui une petite carte à collectionner au dos bleu tapis et une flèche circulaire dorée (#E8B64C) qui tourne autour : « ta collection est sauvegardée et se retrouve sur tous tes appareils ».
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel.
```

---

## Lot B : JARVIS, événements, tournois (3 images) — ✅ intégré le 04/12/2026
Icônes `question`, `signaler`, `idee`, `signalements`, `statut-a-recuperer`, `statut-chargement`, `statut-recupere`,
`podium-or`, `podium-argent`, `podium-bronze`, `bonus-nation` (192 px). Branchées : fenêtre JARVIS, page Support, bannière
d'événement, classement des tournois, bonus de nation (tournois et combat).

### B1. Planche des 4 choix de JARVIS
- **Où** : page Support et fenêtre du badge rond de JARVIS (« J'ai une question », « Signaler un problème »,
  « Proposer une idée », « Mes signalements »). Aujourd'hui les emojis ❓ 🐞 💡 📋.
- **Fichiers** : `public/ui/icones/question.webp`, `signaler.webp`, `idee.webp`, `signalements.webp` (192 px).
- **Joindre** : `public/ui/icones/chat.webp` (même famille).
```
[coller la fiche de style]
Crée une planche 2048 × 512 px de 4 icônes de jeu mobile, alignées en une ligne de 4 cases de 512 × 512 px, une icône centrée par case avec une marge d'environ 60 px, fond gris neutre uni #808080, aucune bordure de case dessinée.
Style commun (même famille que l'icône jointe) : objets en volume, gros contour sombre #0b1020, biseaux, ombre franche, lumière venant d'en haut à gauche, rendu semi-réaliste peint, avec une touche holographique bleu clair (#5FB0FF) comme l'assistant JARVIS du jeu. Lisible réduit à 28 px.
De gauche à droite :
1. QUESTION : une bulle de dialogue bleu clair épaisse et brillante, avec à l'intérieur un point d'interrogation en relief blanc (seul signe autorisé, dessiné comme un objet, pas comme une lettre).
2. SIGNALER UN PROBLÈME : une coccinelle stylisée rouge (#E5394A) et noire, vue de dessus, sous une loupe de métal chromé.
3. IDÉE : une ampoule allumée, filament doré (#E8B64C), halo chaud, culot en métal brossé.
4. MES SIGNALEMENTS : un porte-bloc en cuir sombre avec une feuille et trois cases cochées vertes.
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel.
```

### B2. Planche des 3 statuts du cadeau d'événement
- **Où** : à droite de la bannière d'événement de l'accueil (« À récupérer », « Chargement… », « Déjà récupéré »).
  Aujourd'hui les emojis 🎁 ⏳ ✓. Affichées en tout petit (16 à 20 px).
- **Fichiers** : `public/ui/icones/statut-a-recuperer.webp`, `statut-chargement.webp`, `statut-recupere.webp`.
- **Joindre** : `public/ui/icones/cadeau.webp` (icône cadeau du jeu).
```
[coller la fiche de style]
Crée une planche 1536 × 512 px de 3 icônes de jeu mobile, alignées en une ligne de 3 cases de 512 × 512 px, une icône centrée par case avec une marge d'environ 70 px, fond gris neutre uni #808080, aucune bordure de case dessinée.
Style commun (même famille que l'icône jointe) : formes très simples et très épaisses, gros contour sombre #0b1020, biseaux, ombre franche, lumière venant d'en haut à gauche. Elles seront affichées à 16 px : un seul objet par icône, silhouette immédiatement reconnaissable.
De gauche à droite :
1. À RÉCUPÉRER : un cadeau rouge (#E5394A) au ruban doré, le couvercle légèrement soulevé, une lumière dorée qui s'échappe et deux étincelles.
2. CHARGEMENT : un sablier en or (#E8B64C) et verre, le sable bleu clair (#5FB0FF) en train de couler, légèrement penché comme s'il tournait.
3. DÉJÀ RÉCUPÉRÉ : un médaillon rond vert émeraude (#2FBF71) en émail avec une grosse coche blanche en relief au centre, liseré or.
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel.
```

### B3. Planche du podium des tournois et du bonus de nation
- **Où** : Tournois (classement final : 1er, 2e, 3e) et combat (pastille « Bonus de nation »). Aujourd'hui les emojis
  🥇 🥈 🥉 🚩.
- **Fichiers** : `public/ui/icones/podium-or.webp`, `podium-argent.webp`, `podium-bronze.webp`, `bonus-nation.webp`.
- **Joindre** : `public/ui/icones/medaille.webp` (médaille du jeu).
```
[coller la fiche de style]
Crée une planche 2048 × 512 px de 4 icônes de jeu mobile, alignées en une ligne de 4 cases de 512 × 512 px, une icône centrée par case avec une marge d'environ 60 px, fond gris neutre uni #808080, aucune bordure de case dessinée.
Style commun (même famille que la médaille jointe) : objets en volume, gros contour sombre #0b1020, biseaux, ombre franche, lumière venant d'en haut à gauche, rendu semi-réaliste peint, lisible réduit à 24 px.
De gauche à droite :
1. MÉDAILLE D'OR : médaille ronde en or (#E8B64C) très brillante, gravée de deux lutteurs stylisés face à face, ruban rouge et bleu.
2. MÉDAILLE D'ARGENT : la même médaille, en argent poli presque chromé, même ruban.
3. MÉDAILLE DE BRONZE : la même médaille, en bronze cuivré patiné, même ruban.
4. BONUS DE NATION : un fanion triangulaire en tissu rouge (#E5394A) qui flotte au vent, sur un petit mât doré, avec une étoile dorée et une flèche vers le haut brodées dessus (sans aucun drapeau de pays réel).
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel, aucun drapeau de pays réel.
```

---

## Lot C : bannières et tuiles (6 images, une par message) — ✅ intégré le 04/12/2026
Branchées : quête de Noël de la semaine (Collection › Noël), fenêtre de la communauté, bloc « Cette semaine » du
Classement, message « Ta collection a changé ailleurs », tuiles « cartes à venir » (Noël et Classique).

### C1. Bannière « Quête de Noël de la semaine »
- **Où** : Collection › onglet ❄ Noël. Aujourd'hui un cadre au dégradé rouge et bleu, sans image.
- **Fichier** : `public/ui/noel/quete-semaine.webp`, 900 × 375 px, fond plein. Le texte reste écrit par le jeu à gauche.
- **Joindre** : une image de `public/personnages/darius/noel/` (Darius en tenue de Noël).
```
[coller la fiche de style]
Pour ce prompt, UN personnage est demandé (exception à l'interdit) : le personnage joint, Darius en tenue de Noël.
Crée une bannière horizontale 1800 × 750 px (ratio 12:5), fond plein, SANS AUCUN TEXTE : le jeu écrira le titre de la quête par-dessus sur la moitié gauche.
Moitié gauche : calme et sombre (nuit d'arène #061127 avec une neige fine qui tombe et un léger halo rouge de Noël), sans détail important.
Moitié droite : Darius en buste, souriant, qui tend un parchemin de quête roulé noué d'un ruban rouge ; derrière lui, un sapin décoré flou et des guirlandes lumineuses dans les gradins d'une arène de lutte.
Lumière de projecteur venant du haut, vignettage sombre sur les bords.
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel.
```

### C2. Bannière « La communauté Wrestling Battle Card »
- **Où** : fenêtre qui s'ouvre une fois par jour sur l'accueil (nombre de joueurs, en ligne, partager). Pas d'image
  en tête aujourd'hui.
- **Fichier** : `public/ui/evenements/communaute.webp`, 900 × 375 px, fond plein.
- **Joindre** : `public/personnages/darius/champion.webp` et `public/createurs/cocoach/champion.webp`.
```
[coller la fiche de style]
Pour ce prompt, des personnages sont demandés (exception à l'interdit) : les deux personnages joints, Darius et Cocoach.
Crée une bannière horizontale 1800 × 750 px (ratio 12:5), fond plein, SANS AUCUN TEXTE.
Une arène de lutte pleine à craquer vue depuis le bord du tapis : au premier plan, Darius et Cocoach de trois-quarts, bras levés pour saluer la foule ; dans les gradins, des dizaines de silhouettes de supporters floues, beaucoup tiennent un téléphone allumé (petites lumières bleues), quelques écharpes rouges et bleues.
Lumière de projecteurs venant du haut, halos et bokeh, ambiance de fête, vignettage sombre sur les bords. Le centre reste assez calme : la bannière est affichée en petit (340 px de large).
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel, pas de marque de téléphone.
```

### C3. Bannière « Cette semaine » du Classement (le créateur à gagner)
- **Où** : Classement, premier bloc (top 5 de la semaine : un créateur gagné). Aujourd'hui 🏆 et du texte.
- **Fichier** : `public/ui/evenements/createur-semaine.webp`, 900 × 375 px, fond plein. Texte du jeu à gauche.
- **Joindre** : `public/ui/cadres/legendaire.webp` et `public/ui/fonds/classement.webp`.
```
[coller la fiche de style]
Crée une bannière horizontale 1800 × 750 px (ratio 12:5), fond plein, SANS AUCUN TEXTE : le jeu écrira par-dessus sur la moitié gauche, qui doit rester sombre et calme (nuit d'arène #061127).
Moitié droite : un podium à 5 marches en métal brossé, éclairé par un projecteur ; au-dessus de la plus haute marche flotte une carte à collectionner au cadre doré (comme le cadre joint), face cachée, avec une lueur dorée qui s'en échappe, et à côté une petite horloge en or discrète (la semaine se termine).
Halo doré, quelques confettis, vignettage sombre, ambiance du fond joint.
Aucun personnage reconnaissable, aucun texte, aucune lettre, aucun chiffre, aucun logo réel.
```

### C4. Image « Ta collection a changé ailleurs » (deux appareils)
- **Où** : message qui met le jeu en pause quand on a joué avec le même compte sur un autre appareil. Aujourd'hui
  du texte seul.
- **Fichier** : `public/ui/compte/deux-appareils.webp`, 600 × 400 px, fond transparent.
- **Joindre** : `public/personnages/jarvis/pose-presente.webp`.
```
[coller la fiche de style]
Pour ce prompt, UN personnage est demandé (exception à l'interdit) : le personnage joint, JARVIS.
Crée une image 1200 × 800 px (ratio 3:2), fond transparent, SANS TEXTE.
JARVIS (hologramme bleu en costume) en buste à gauche, l'air rassurant, tend une main ouverte vers deux téléphones posés à droite. Entre les deux téléphones, une flèche circulaire dorée (#E8B64C) relie leurs écrans, qui montrent chacun une petite carte à collectionner au dos bleu : « ta collection voyage d'un appareil à l'autre ».
Lumière bleue holographique, ombres douces, lisible en petit (affichée à 240 px de large).
Aucun texte, aucune lettre, aucun chiffre sur les écrans, aucun logo réel ni marque de téléphone.
```

### C5. Tuile « cartes à venir » de la série Noël
- **Où** : Collection › onglet ❄ Noël, fin de la grille. Aujourd'hui une case vide en pointillés avec ❄.
- **Fichier** : `public/ui/noel/a-venir.webp`, 500 × 700 px (format des cartes), fond plein. Le nombre et « cartes à
  venir » restent écrits par le jeu au centre.
- **Joindre** : `public/ui/noel/dos.webp` (dos des cartes Noël).
```
[coller la fiche de style]
Crée une image verticale 1000 × 1400 px (ratio 5:7), fond plein : une carte à collectionner encore emballée dans du papier cadeau rouge de Noël, avec un grand ruban doré noué en nœud, posée de face, dont on devine le dos bleu (celui joint) par une petite déchirure dans un coin.
Le centre de la carte (de 35 % à 65 % de la hauteur) reste uni et assez sombre : le jeu y écrira un nombre et « cartes à venir ».
Neige fine autour, lumière de projecteur venant du haut, vignettage sombre.
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel.
```

### C6. Tuile « cartes à venir » de la collection Classique
- **Où** : Collection › onglet Classique, fin de la grille (cartes classiques pas encore dévoilées avec leur carte
  Noël). Aujourd'hui une case « ★ n cartes à venir ».
- **Fichier** : `public/ui/classique/a-venir.webp`, 500 × 700 px, fond plein.
- **Joindre** : `public/ui/classique/badge-wbc.webp` et `public/ui/classique/serie-classique.webp`.
```
[coller la fiche de style]
Crée une image verticale 1000 × 1400 px (ratio 5:7), fond plein : une carte à collectionner de la collection classique, encore cachée sous un voile de velours bleu nuit (#0E2A5A) bordé d'un galon doré, posée de face sur un présentoir de musée ; on devine en relief, sous le voile, le badge rond joint.
Le centre de la carte (de 35 % à 65 % de la hauteur) reste uni et assez sombre : le jeu y écrira un nombre et « cartes à venir ».
Un faisceau de projecteur vient du haut, quelques reflets dorés, vignettage sombre, ambiance élégante et rétro (style de la série classique jointe).
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel.
```

---

## Lot D : récompenses, modes et classement (3 images) — ✅ intégré le 04/12/2026
Branchées : jetons Fragment de légende, Cadre, Badge de division, Badge Challenger (animation des récompenses) ;
écran « DÉBLOQUÉ ! » (Enchaînement, Championnat par équipe, Combat entre amis, Ordinateur fort) ; onglets « En ligne » et
« Ordinateur fort » du Classement.

### D1. Planche des jetons d'objets gagnés
- **Où** : animation des récompenses et récapitulatif. Aujourd'hui des icônes réutilisées qui ne disent pas ce qu'on
  gagne (Fragment de légende → amélioration, Cadre → ceinture, Badge de division → couronne, Badge Challenger →
  créateur).
- **Fichiers** : `public/ui/icones/fragment.webp`, `cadre.webp`, `badge-division.webp`, `badge-challenger.webp`.
- **Joindre** : `public/ui/icones/medaille.webp` et `public/ui/icones/cadeau.webp`.
```
[coller la fiche de style]
Crée une planche 2048 × 512 px de 4 icônes de jeu mobile, alignées en une ligne de 4 cases de 512 × 512 px, une icône centrée par case avec une marge d'environ 60 px, fond gris neutre uni #808080, aucune bordure de case dessinée.
Style commun (même famille que les icônes jointes) : objets en volume, gros contour sombre #0b1020, biseaux, ombre franche, lumière venant d'en haut à gauche, rendu semi-réaliste peint, lisible réduit à 48 px.
De gauche à droite :
1. FRAGMENT DE LÉGENDE : un éclat de cristal doré (#E8B64C) taillé, comme un morceau cassé d'une carte légendaire en or, avec une lueur chaude et quelques étincelles.
2. CADRE : un cadre de carte à collectionner vide en métal chromé et or, vu de trois-quarts, l'intérieur sombre et vide.
3. BADGE DE DIVISION : un écusson de poitrine brodé en forme de bouclier, bordé d'or, avec deux lutteurs stylisés en silhouette face à face au centre.
4. BADGE CHALLENGER : une épinglette ronde en émail rouge (#E5394A) et or, avec un éclair blanc épais au centre et une petite couronne de laurier autour.
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel.
```

### D2. Planche des modes de l'écran « DÉBLOQUÉ ! »
- **Où** : l'écran plein écran « DÉBLOQUÉ ! » qui présente chaque nouveau mode. Aujourd'hui plusieurs modes
  partagent la même icône (VS, Social, coupe, éclair). Sert aussi pour l'onglet « Ordinateur fort » du Classement.
- **Fichiers** : `public/ui/icones/enchainement.webp`, `equipe.webp`, `combat-amis.webp`, `ordinateur-fort.webp`.
- **Joindre** : `public/ui/icones/tournois.webp` et `public/ui/icones/combat.webp`.
```
[coller la fiche de style]
Crée une planche 2048 × 512 px de 4 icônes de jeu mobile, alignées en une ligne de 4 cases de 512 × 512 px, une icône centrée par case avec une marge d'environ 60 px, fond gris neutre uni #808080, aucune bordure de case dessinée.
Style commun (même famille que les icônes jointes) : objets en volume, gros contour sombre #0b1020, biseaux, ombre franche, lumière venant d'en haut à gauche, rendu semi-réaliste peint, lisible réduit à 48 px.
De gauche à droite :
1. ENCHAÎNEMENT : trois petites cartes d'action en éventail (rouge, bleue, orange), reliées par une flèche dorée qui passe de l'une à l'autre.
2. CHAMPIONNAT PAR ÉQUIPE : un trophée en or à deux anses, avec trois petits écussons ronds de couleurs différentes accrochés à son socle.
3. COMBAT ENTRE AMIS : deux mains qui se serrent (une avec un poignet rouge, une avec un poignet bleu) au-dessus d'un petit tapis de lutte rond.
4. ORDINATEUR FORT : la tête d'un robot sportif en métal sombre aux yeux rouges lumineux, avec un bandeau de lutteur rouge sur le front, air déterminé (pas cartoon).
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel.
```

### D3. Icône « En ligne » du Classement
- **Où** : Classement, onglet « En ligne » (les autres onglets réutilisent des icônes existantes, et « Ordinateur
  fort » vient de D2). Aujourd'hui l'emoji 🌐.
- **Fichier** : `public/ui/icones/en-ligne.webp`.
- **Joindre** : `public/ui/icones/classement.webp`.
```
[coller la fiche de style]
Crée UNIQUEMENT une icône de jeu mobile en volume, PNG 512 × 512 px, fond gris neutre uni #808080 (même famille que l'icône jointe : formes épaisses, gros contour sombre #0b1020, biseaux, ombre franche, lumière venant d'en haut à gauche).
Sujet : un globe terrestre bleu (#5FB0FF) stylisé, sans continents détaillés, traversé par deux arcs lumineux, un rouge et un bleu, qui se rejoignent en un éclair doré au sommet : deux joueurs qui s'affrontent en ligne de part et d'autre du monde.
Lisible réduit à 22 px. Aucun texte, aucune lettre, aucun chiffre, aucun logo réel.
```

---

## Lot E : onglets du Classement et des séries (2 images) — ✅ intégré le 04/12/2026

### E1. Planche des 3 séries de la Collection — ✅ intégré le 04/12/2026
- **Où** : Collection, onglets des séries. Aujourd'hui « Classique » et « Série de base » sans image, « ❄ Noël » avec un
  emoji. (Personnage et Créateurs reprennent déjà `personnage-rouge` et `createur`.)
- **Fichiers** : `public/ui/icones/serie-classique.webp`, `serie-noel.webp`, `serie-base.webp`.
- **Joindre** : `public/ui/classique/badge-wbc.webp` et `public/ui/icones/collection.webp`.
```
[coller la fiche de style]
Crée une planche 1536 × 512 px de 3 icônes de jeu mobile, alignées en une ligne de 3 cases de 512 × 512 px, une icône centrée par case avec une marge d'environ 60 px, fond gris neutre uni #808080, aucune bordure de case dessinée.
Style commun (même famille que les icônes jointes) : objets en volume, gros contour sombre #0b1020, biseaux, ombre franche, lumière venant d'en haut à gauche, rendu semi-réaliste peint, lisible réduit à 22 px.
De gauche à droite :
1. SÉRIE CLASSIQUE : un écusson rond rétro bleu nuit (#0E2A5A) bordé d'or, avec deux lutteurs stylisés en relief doré (dans l'esprit du badge joint, sans aucune lettre).
2. SÉRIE NOËL : une carte à collectionner rouge vue de trois-quarts, barrée d'un ruban doré noué, avec un gros flocon de neige blanc brillant devant.
3. SÉRIE DE BASE : une petite pile de trois cartes à collectionner au dos bleu, légèrement décalées, bord doré.
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel.
```

### E2. Planche des 3 portées du Classement (Tous, Amis, Pays) — ✅ intégré le 04/12/2026
(Deuxième version du 04/12/2026 : les mains se tapent, étoile au point de contact.)
- **Où** : Classement, petits onglets sous le choix du classement. Aujourd'hui 🌍 Tous, 🤝 Amis, drapeau Pays.
- **Fichiers** : `public/ui/icones/classement-tous.webp`, `classement-amis.webp`, `classement-pays.webp`.
- **Joindre** : `public/ui/icones/classement.webp` et `public/ui/icones/en-ligne.webp`.
```
[coller la fiche de style]
Crée une planche 1536 × 512 px de 3 icônes de jeu mobile, alignées en une ligne de 3 cases de 512 × 512 px, une icône centrée par case avec une marge d'environ 60 px, fond gris neutre uni #808080, aucune bordure de case dessinée.
Style commun (même famille que les icônes jointes) : objets en volume, gros contour sombre #0b1020, biseaux, ombre franche, lumière venant d'en haut à gauche, rendu semi-réaliste peint, lisible réduit à 22 px.
De gauche à droite :
1. TOUS : un petit globe bleu (#5FB0FF) posé derrière un podium doré à trois marches.
2. AMIS : deux mains qui se tapent dans la main (high five), un poignet rouge et un poignet bleu, petite étoile dorée au point de contact.
3. PAYS : un drapeau neutre sans motif national (tissu blanc et doré) sur un mât doré planté dans un petit socle.
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel, aucun vrai drapeau de pays.
```

---

## Lot F : icônes de profil par niveau de compte (5 images) — ✅ générées le 04/12/2026
Idée de Corentin (04/12/2026) : l'avatar rond du joueur change avec son niveau de compte. Paliers : départ, 2, 3, 5,
7, 10, 13, 15, 20, 25, 30, 35, 40. Niveau 5 : visage de son personnage ; 10, 20, 30, 40 : un créateur ; 15, 25, 35 :
une carte classique (visages découpés en rond dans les cartes existantes, rien à générer). Les 5 paliers « libres »
sont des médaillons, de plus en plus précieux :

| Palier | Sujet | Cadre | Fichier |
|---|---|---|---|
| Départ | maillot de lutte rouge | acier brossé | `public/ui/profil/niveau-depart.webp` |
| 2 | chaussons de lutte bleus | acier, liseré cuivre | `public/ui/profil/niveau-2.webp` |
| 3 | médaille de bronze | bronze | `public/ui/profil/niveau-3.webp` |
| 7 | ceinture de champion | argent, laurier | `public/ui/profil/niveau-7.webp` |
| 13 | trophée en or | or, laurier, étincelles | `public/ui/profil/niveau-13.webp` |

Format : 256 × 256 px, WebP transparent (fond gris retiré). Branchement dans le jeu : à faire par la session
`amelioration-personnage` (fonction pas encore codée).

Prompt commun (un message par palier, fiche de style collée avant, `public/ui/icones/medaille.webp` joint) :
```
Crée UNE icône d'avatar de jeu mobile, PNG 1024 × 1024 px : un médaillon ROND qui remplit presque toute l'image, posé sur un fond gris neutre uni #808080 (le gris ne doit apparaître qu'autour du rond).
Style (même famille que l'icône jointe) : objet en volume, gros contour sombre #0b1020, biseaux, ombre franche, lumière d'en haut à gauche, rendu semi-réaliste peint, lisible réduit à 40 px.
Cadre du médaillon : [voir tableau].
Fond intérieur : [bleu tapis #17396F, ou nuit d'arène #0E2A5A / #061127 pour les paliers élevés].
Sujet au centre : [voir tableau].
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel, aucun personnage.
```
