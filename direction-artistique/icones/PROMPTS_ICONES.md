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

## Lots suivants (prompts à préparer quand le lot A est intégré)
- **Lot B** : planche des choix de JARVIS (❓ 🐞 💡 📋), planche des statuts d'événement (🎁 À récupérer,
  ⏳ Chargement, ✓ Récupéré), planche du podium des tournois (or, argent, bronze, drapeau 🚩).
- **Lot C** : bannières 900 × 375 px (Quête de Noël de la semaine, La communauté, Créateur de la semaine,
  Ta collection a changé ailleurs) et tuile « cartes à venir » (Noël et Classique).
- **Lot D** : onglets du Classement (🌐 🤖 🏅 🛡…), jetons des objets gagnés, icônes de l'écran « Débloqué ! ».
