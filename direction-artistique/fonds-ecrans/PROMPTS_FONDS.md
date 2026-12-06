# Fonds d'écran des sections : prompts ChatGPT (30/11/2026)

Idées de Corentin, mises en forme par Claude dans la direction artistique du jeu
(voir `../refonte-v1/fiche-de-style-et-prompts.md`). Même famille que le fond d'accueil (arène)
et les écrans de chargement (Quentin) : semi-réaliste peint, lumière de cinéma.

Les images à joindre se trouvent dans le dépôt (dossier `public/`) ; Corentin les a aussi dans le Drive.
Une fois créées, déposer les images dans le Drive (dossier `12_Integration_Claude`), Claude les intègre.

## Bloc de style (à coller en tête de CHAQUE prompt)

```
Jeu mobile de cartes à collectionner de lutte olympique, « Wrestling Battle Card ».
Style : semi-réaliste peint, comme une affiche de film sportif : lumière de cinéma, projecteurs venant du haut, halos doux, matières crédibles, profondeur, vignettage sombre sur les bords.
Palette : bleu tapis de lutte (#0E2A5A à #17396F), nuit d'arène presque noire (#061127), rouge coin (#E5394A), bleu coin (#5FB0FF), orange de la zone de passivité (#F2A33A) en accent, or (#E8B64C) réservé à la victoire.
Tapis de lutte réglementaire : grand disque bleu, cercle central blanc, anneau orange de passivité, bordure de protection bleu foncé (sauf indication contraire).
Lutteurs en maillot de lutte (singlet) uni rouge ou bleu, chaussures de lutte, corps athlétiques crédibles, visages fictifs non reconnaissables (sauf personnages joints).
Format : image VERTICALE 1080 × 1920 px (téléphone). Le sujet principal entre 15 % et 60 % de la hauteur ; le tiers bas plus sombre et calme (des listes et des boutons seront posés dessus) ; le haut assez sombre (barre de monnaies).
INTERDITS : aucun texte, aucune lettre, aucun chiffre sauf demande explicite ; aucun logo ni marque réelle (pas d'anneaux olympiques, pas de logo de fédération ou d'équipementier) ; pas de style cartoon ou chibi ; pas de filigrane.
```

## Les prompts

| N° | Section(s) du jeu | Fichier à rendre | Images à joindre |
|---|---|---|---|
| A | Combat (menu) et Entraînement | `entrainement.webp` | `public/personnages/darius/champion.webp` |
| B | Mode histoire | `histoire.webp` | Darius `champion.webp` + `public/createurs/cocoach/champion.webp` |
| C | Carrière | `carriere.webp` | aucune |
| D | Compétition / Tournois | `tournois.webp` | aucune |
| E | Saison sportive | `saison.webp` | aucune |
| F | Combat entre amis | `amis.webp` | aucune |
| G | Challenge ton Créateur | `createurs.webp` | les 5 `champion.webp` de `public/createurs/` |
| H | Fond léger commun (Collection, Fusion, Mon lutteur, Création du lutteur, Profil / Tableau de bord, Social, Boutique, Règles / Tutoriel) | `leger.webp` | `public/ui/fonds/tapis.webp` |
| I | Mon Club | `club.webp` | aucune |
| J | Clan | `clan.webp` | aucune |
| K | Pass | `pass.webp` | aucune |
| L | Récompenses et Quêtes du jour | `recompenses.webp` | aucune |
| M | Classement | `classement.webp` | les 7 emblèmes de `public/ui/divisions/` |

Fin de combat et Mentions légales : on garde comme aujourd'hui.

### A. Combat (menu) et Entraînement
```
[bloc de style]
Une salle d'entraînement de lutte, vue en légère plongée depuis l'entrée. Au premier plan à gauche, le coach de l'image jointe (Darius : même visage, même carrure, même survêtement bleu marine) accueille le joueur d'un sourire bienveillant et lui montre le tapis d'un large geste du bras.
Au centre, un grand tapis de lutte bleu à anneau orange où deux ou trois paires de lutteurs (maillots rouges et bleus) s'entraînent : prise de garde, pénétration sur les jambes, sprawl.
Décor : murs de briques peints, espaliers, cordes à grimper, sacs de frappe, néons et grandes verrières qui laissent entrer une lumière chaude ; ambiance de travail et d'énergie.
Le tiers bas (bord du tapis, sol de la salle) reste sombre et calme. Aucun texte.
```

### B. Mode histoire
```
[bloc de style]
À l'extérieur, devant l'entrée d'une salle de lutte (bâtiment de briques avec grande porte vitrée éclairée de l'intérieur, on devine un tapis bleu à travers les vitres), en fin de journée, lumière dorée de coucher de soleil.
Deux personnages discutent, debout, de trois-quarts, sur le parvis : à gauche Darius (image jointe 1 : même visage, même carrure, survêtement bleu marine), le mentor bienveillant, une main sur l'épaule ; à droite Cocoach (image jointe 2 : même visage, même coiffure, même tenue), le rival, sourire en coin, sac de sport sur l'épaule. Complicité et défi.
Les deux personnages entre 20 % et 60 % de la hauteur ; le bas de l'image (trottoir, marches) sombre et calme. Aucun texte, aucune enseigne écrite.
```

### C. Carrière
```
[bloc de style]
Une salle d'entraînement de lutte vue de face, symétrique. Sur le mur du fond, une rangée de grands drapeaux suspendus, éclairés par des spots : États-Unis, Russie, Japon, Iran, Géorgie, Azerbaïdjan, Turquie, Ouzbékistan, Kazakhstan, Kirghizistan, une bannière aux couleurs de l'Afrique (motif panafricain vert, jaune, rouge) et une bannière bleue étoilée pour l'Europe.
Au centre du tapis de lutte bleu à anneau orange, un seul lutteur en maillot rouge, sûr de lui, debout, les mains sur les hanches, regard droit vers le spectateur, éclairé par un projecteur.
Le tiers bas (avant du tapis) sombre et calme. Aucun texte, aucune lettre sur les drapeaux.
```

### D. Compétition / Tournois
```
[bloc de style]
Une salle de compétition de lutte, vue de face en légère plongée : un tapis central bleu à anneau orange sous des projecteurs puissants, des gradins pleins et flous dans la pénombre, éclats bokeh.
Deux équipes de cinq lutteurs se font face de part et d'autre du tapis, alignés côte à côte : à gauche l'équipe en maillots ROUGES, à droite l'équipe en maillots BLEUS. Regards tendus, poings serrés, tension avant le match par équipe.
Le tiers bas (bord du tapis, table d'arbitrage sans écriture) sombre et calme. Aucun texte, aucun tableau de score.
```

### E. Saison sportive
```
[bloc de style]
Une carte au trésor de la saison de lutte, vue légèrement en perspective, peinte sur un vieux parchemin posé sur un tapis de lutte bleu (anneau orange visible sur les bords).
Un chemin en pointillés rouges serpente de bas en haut à travers six bulles rondes illustrées, de la plus modeste à la plus prestigieuse :
1 (en bas) un petit gymnase de club ; 2 une salle régionale ; 3 un grand palais des sports national ; 4 un globe terrestre ; 5 une arène mondiale illuminée ; 6 (en haut) une flamme dans une vasque dorée, symbole des Jeux, entourée de lauriers, qui rayonne.
Une flèche en pointillés suit l'ordre des étapes ; petites touches de carte au trésor (rose des vents, montagnes dessinées), sans écriture.
Les bulles entre 10 % et 85 % de la hauteur, assez petites pour laisser respirer. Aucun texte, aucun chiffre, pas d'anneaux olympiques.
```

### F. Combat entre amis
```
[bloc de style]
Sur un tapis de lutte bleu à anneau orange, sous un projecteur, deux lutteurs se serrent la main au centre avant le combat : l'un en maillot rouge à gauche, l'autre en maillot bleu à droite. Grands sourires, complicité d'amis, mais regards déterminés, prêts à en découdre.
Plan taille, vu de trois-quarts ; salle d'entraînement chaleureuse floue derrière.
Le tiers bas sombre et calme. Aucun texte.
```

### G. Challenge ton Créateur
```
[bloc de style]
Photo d'équipe peinte : cinq lutteurs posent ensemble, fiers, au centre d'un tapis de lutte JAUNE à bordure ROUGE (pas de bleu sur ce tapis), sous les projecteurs.
Au centre, Cocoach (image jointe 1), et autour de lui Tengiz, Resul, Christophe et Quentin (images jointes 2 à 5) : reproduis fidèlement chacun (visage, coiffure, barbe, carrure, couleurs de maillot de sa carte). Bras croisés ou mains sur les épaules des voisins, ambiance « équipe ».
Groupe entre 20 % et 60 % de la hauteur ; le tiers bas (tapis jaune) plus sombre et calme. Aucun texte, aucun logo sur les maillots.
```

### H. Fond léger commun
```
[bloc de style]
Fond d'écran discret et peu contrasté pour des écrans remplis de cartes et de listes : le tapis de lutte de l'image jointe, vu du dessus, en très gros plan sur une partie de l'anneau orange et de la bordure bleue, qui traverse l'image en grande courbe douce.
Très sombre (nuit bleu marine #061127 dominant), texture de mousse à peine visible, léger halo de projecteur en haut, motif discret de losanges en relief sur les zones sombres.
Aucun personnage, aucun objet, aucun texte. L'image doit rester lisible derrière du texte blanc.
```

### I. Mon Club
```
[bloc de style]
Une grande salle de lutte de club, vue en plongée depuis une mezzanine. Sur le mur du fond, une grande banderole bleu nuit et or sur laquelle est écrit en grandes lettres blanches, bien lisibles : « MON CLUB ».
Sur un grand tapis bleu à anneau orange (ou deux tapis côte à côte), plusieurs groupes de lutteurs (maillots rouges et bleus) s'entraînent : un groupe d'échauffement en cercle, une paire en lutte au sol, une paire en projection, un coach qui donne des conseils.
Le tiers bas sombre et calme. Aucun autre texte.
```

### J. Clan
```
[bloc de style]
Devant l'entrée d'une salle de lutte, le soir : une grande double porte en métal ouverte, la lumière chaude de la salle s'en échappe. Au-dessus de la porte, une enseigne lumineuse sur laquelle est écrit en lettres bien lisibles : « WRESTLING CREW ».
Plusieurs petits groupes de lutteurs entrent ensemble, vus de dos et de trois-quarts, sacs de sport à l'épaule, survêtements et maillots rouges et bleus, ambiance de bande soudée.
Le tiers bas (parvis, marches) sombre et calme. Aucun autre texte.
```

### K. Pass
```
[bloc de style]
Le couloir des vestiaires qui mène à une grande arène, vu depuis l'intérieur du tunnel : au bout, l'ouverture éblouissante sur le tapis illuminé et les projecteurs. Le long du couloir, des tapis de lumière dorée au sol et des casiers entrouverts d'où brillent des maillots et des médailles dorées.
Ambiance premium et privilégiée, reflets or (#E8B64C) sur le bleu nuit.
Le tiers bas sombre et calme. Aucun personnage, aucun texte.
```

### L. Récompenses et Quêtes du jour
```
[bloc de style]
Un vestiaire de lutte chaleureux, banc en bois au premier plan. Sur le banc : une planchette de coach à pince avec une liste cochée (sans écriture lisible), un coffret cadeau entrouvert avec un ruban orange d'où s'échappe une lumière dorée, quelques cartes à collectionner éparpillées face cachée (dos bleu au motif de tapis), une médaille dorée posée sur une serviette.
Casiers bleus en arrière-plan, lumière douce de fin de séance.
Les objets entre 25 % et 60 % de la hauteur ; le tiers bas sombre et calme. Aucun texte, aucun chiffre.
```

### M. Classement
```
[bloc de style]
Le « temple de la renommée » d'une arène de lutte : une grande salle sombre et solennelle avec, au centre, un podium à trois marches (or au centre, argent à gauche, bronze à droite) sous un projecteur.
Du plafond pendent sept grandes bannières verticales, une par division, chacune ornée d'un des sept emblèmes joints, dans l'ordre de gauche à droite : bronze, argent, or, platine, diamant, maître, top ; la bannière « top » est la plus haute et la plus éclairée.
Le tiers bas sombre et calme. Aucun personnage, aucun texte.
```

### N. Scène « Tu as de l'avenir » (premier combat d'un nouveau joueur, 06/12/2026)
Fichier à rendre : `avenir.webp` (`public/ui/fonds/`). Image à joindre : `public/personnages/darius/champion.webp`. **Fait le 06/12/2026** (en ligne).
En attendant, la scène utilise le fond du club (`FOND_AVENIR` dans `src/page/premier-combat.ts`).
```
[bloc de style]
Fin de journée, sur le seuil d'une petite salle de lutte modeste (porte grande ouverte, un tapis bleu usé à l'intérieur, lumière chaude). Au premier plan, de dos et de trois-quarts, le coach de l'image jointe (Darius : même visage, même carrure, même survêtement bleu marine) pose une main fière sur l'épaule d'un jeune coach (vu de dos, silhouette simple, sans visage visible) et lui montre l'horizon de son autre bras tendu.
Devant eux, un chemin lumineux qui monte en trois étapes, de plus en plus grandes et éclairées : d'abord un club de lutte (bâtiment moyen aux fenêtres éclairées, drapeaux rouges et bleus), puis, au loin, un grand pôle d'entraînement moderne et illuminé, presque une arène, avec un halo doré au-dessus, sous un ciel de crépuscule bleu nuit et orange.
Sentiment : un avenir qui s'ouvre, de l'ambition, de la fierté. Les deux personnages entre 25 % et 60 % de la hauteur ; le tiers bas (sol, marches) sombre et calme, des bulles de dialogue y seront posées. Aucun texte, aucune enseigne écrite.
```
