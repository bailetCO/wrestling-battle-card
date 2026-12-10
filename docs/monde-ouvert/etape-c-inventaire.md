# Étape C : les sections au design du monde ouvert — inventaire (10/12/2026)

Demande de Corentin : après un choix dans le monde, le joueur ne doit plus tomber sur une page « basique » de
l'ancien jeu (une longue page qui défile de haut en bas). Chaque section devient un élément posé sur l'écran du
monde, comme l'ouverture d'un booster : l'écran est verrouillé tant qu'on est dedans, chaque élément garde son
fonctionnement, mais au design du monde ouvert. Une section floue : on demande à Corentin et on décompose.

Mesures prises dans l'aperçu (téléphone 390 × 844 ; un écran de fenêtre = 738 px de haut).

| N° | Section (adresse) | Où dans le monde | Hauteur | Onglets | Boutons | Constat |
|---|---|---|---|---|---|---|
| 1 | Boutique (`#boutique`) | Boutique (6 choix), stands de l'île d'événement | 5,4 écrans | 4 séries | 33 | Très longue : 10 rubriques empilées. Les choix du monde visent déjà une rubrique précise. |
| 2 | Collection / Mon équipe (`#collection`) | Vestiaire, Club | 1,4 écran | 5 équipes | 13 | Presque à la bonne taille. |
| 3 | Club (`#club`) | Bureau et Tableau du club | 3 écrans | — | 16 | Deux rubriques : mes lutteurs, paliers. |
| 4 | Forge (`#fusion`) | Enclume | 6,9 écrans | — | 52 | Très longue liste de cartes. |
| 5 | Profil (`#profil`) | Bureau du lutteur | 5,9 écrans | — | 53 | Dix rubriques : stats, badges, réactions, compte, pseudo, pays, réglages, créateur… **Floue : à décomposer avec Corentin.** |
| 6 | Miroir (`#personnage`) | Miroir | 1 écran | — | 1 | Tient en un écran. |
| 7 | Carnet de route (`#histoire`) | Carnet de route | 1,5 écran | — | 36 | Liste des quêtes de l'histoire. |
| 8 | Appareil photo (`#photo`) | Appareil photo | 1 écran | — | 1 | Tient en un écran. |
| 9 | Quêtes (`#quetes`) | Tableau des quêtes | 2,2 écrans | — | 5 | Récompense du jour + quêtes. |
| 10 | Pass (`#pass`) | Kiosque du Pass | 1,7 écran | 2 | 5 | Récompenses / quêtes du pass. |
| 11 | Règles (`#regles`) | École, Professeur E. | 1,4 écran | — | 2 | Texte long. |
| 12 | Mentions légales (`#legal`) | Journal | 3,3 écrans | — | 0 | Texte légal : doit rester lisible en entier. |
| 13 | Aide et support (`#support`) | JARVIS | 1 écran | — | 5 | Tient en un écran. |
| 14 | Tournois (`#tournois`) | Salle des tournois | 1,9 écran | — | 7 | Deux tournois. |
| 15 | Championnat (`#championnat`) | Stade | (réseau) | — | — | Vide dans l'aperçu (demande le serveur). |
| 16 | Classement (`#classement`) | Tour du Classement | 2 écrans | 6 | 7 | Six classements. **À décomposer avec Corentin.** |
| 17 | Saison sportive (`#saison`) | Village de la Saison | 2,1 écrans | — | 2 | Paliers de la saison. |
| 18 | Tapis des amis (`#amis`) | Tapis des amis | 2 écrans | — | 6 | Trouver un adversaire, créer / rejoindre une salle. |
| 19 | Café des lutteurs (`#social`) | Café | 1,7 écran | 2 | 5 | Amis, chat, pôle, transfert. **À décomposer avec Corentin.** |
| 20 | Créateurs (`#challenges`) | Scène des Créateurs | 1 écran | — | 1 | Tient en un écran. |
| 21 | Tournoi de Noël (`#tournoi-noel`) | Tapis du Tournoi de Noël | (réseau) | — | — | Vide dans l'aperçu (demande le serveur). |
| 22 | Route des Nations (`#arene`) | Pont des Nations | 1,4 écran | — | 4 | Carrière nation par nation. |

Déjà au design du monde (rien à faire) : cadeau du jour, récompenses de la boîte aux lettres, carte de
l'archipel, calendrier des bateaux, défi du jour, gardiens, rival, coureur, Malik, tenues, tutoriels, anecdotes,
fusion d'objets, parrainage, son, notifications, nouveautés.

## Méthode proposée (à valider par Corentin)
1. **Un cadre commun** : un panneau posé sur le monde (comme l'ouverture d'un booster), sans défilement de page ;
   le contenu est découpé en « volets » d'un écran chacun (on passe de l'un à l'autre par des pastilles ou en
   glissant), avec le titre du lieu d'où l'on vient.
2. **D'abord les sections simples**, pour valider le cadre : Miroir, Appareil photo, Aide, Créateurs.
3. **Puis une section à la fois**, dans cet ordre : Boutique (une rubrique par choix), Collection / équipe, Club,
   Forge, Quêtes, Pass, Tournois, Saison, Tapis des amis, Route des Nations, Carnet de route, Règles, Mentions légales.
4. **Les floues, avec un QCM avant** : Profil, Classement, Café des lutteurs.

## Avancement (10/12/2026)

- Boutique : **faite en entier** (Boosters, Champions, Buffs, Offres du jour, Objets, stands d'événement, Pièces, Mercato).
- Faits : Collection et équipe, Forge et Club, Quêtes et Pass. À suivre : les sections à préciser avec Corentin (Profil, Classement, Café des lutteurs).

## Fiche d'une carte (fait le 10/12)

- Fiche « carte équipée » sur l'écran du monde (`fiche-monde.ts`, `fenetreFiche` dans `monde.ts`) : ouverte depuis le tapis de l'équipe. Reste à l'ouvrir aussi depuis « Ma collection » quand celle-ci sera en présentoir à ruban + bouton classeur.

## Ma collection (fait le 10/12)

- Présentoir à ruban `collection` (presentoirs.ts) + classeur (`fenetreClasseur`, monde.ts). Casiers et « Ma collection » branchés.
- **Pas encore replacé depuis l'ancienne page Collection** (à décider avec Corentin) : code créateur, cartes des amis, inventaire des objets, amélioration d'une carte (quête de Noël), habiller un style de série, fusion des doubles.

## Forge (fait le 10/12)

- Présentoirs `fusion`, `fusion-etoile`, `fragments` (presentoirs.ts). L'Enclume ne renvoie plus vers `#fusion`.
- Non repris de l'ancienne page : l'animation de fusion (doubles qui glissent, éclair). La carte montée s'ouvre en sachet de récompense.
- Tony (fusion des objets) : inchangé, c'est déjà une fenêtre.

## Mon Club (fait le 10/12)

- `club-monde.ts` (dessin), `fenetreClub` (monde.ts), présentoir `club-choix`. Bureau et Tableau du club branchés (action `club`).
- Non repris : le bloc du clan (lecture en ligne) qui s'affichait en haut de l'ancienne page Club.

## Outils de l'ancienne Collection (fait le 10/12)

- Râtelier des objets (Forge, présentoirs `ratelier`, `ratelier-carte`, `ratelier-case`), Mur des amis (Île Sociale, présentoir
  `cartes-amis`, en classeur), fenêtre du code créateur (`fenetreCodeMonde`, action `codeCreateur`), Casier des îles (Vestiaire,
  caché quand l'Île Sociale est ouverte).
- Reste : le personnage devant la Scène des Créateurs, qui ouvrira la fenêtre du code (QCM : lequel ?).

## Pass Lutteur (fait le 10/12)

- `pass-monde.ts` (dessin du chemin et des quêtes du pass), `fenetrePass` (monde.ts), présentoir `pass-palier` (presentoirs.ts),
  action `pass` sur le Kiosque du Pass (île principale).
- Le paiement en euros reste dans l'ancien écran (`#pass`), proposé seulement hors aperçu d'essai et quand les paiements sont ouverts.

## Quêtes du jour (fait le 10/12)

- `quetes-monde.ts` (dessin), `fenetreQuetes` (monde.ts), action `quetes` sur le Tableau des quêtes (île principale).
- « Y aller » ouvre encore l'écran de la quête dans la fenêtre « section » (Entraînement, Tournois…) : ces écrans ne sont pas refaits.

## Maman de Coco, Sac de 5 et coffre-fort (fait le 10/12)
- Maman de Coco près de la Maison de Corentin : un objet perdu par jour (7 objets, 4 cachettes chacun), à ramasser et à lui rendre.
- Récompense : 40 pièces + l'objet en souvenir ; la semaine complète donne un booster Épique.
- Sac : section « Mes trouvailles n / 5 ». Coffre-fort dans la Maison du lutteur (présentoir).
- Reste : images de la Maman, du chapeau de paille et des lunettes (icônes provisoires) ; objets cachés ; brocanteur.

## Objets cachés et brocanteur (fait le 09/12)
- 10 petits objets cachés sur les îles, qui reviennent chaque lundi. Sac porté à 10 objets.
- Le Sac sépare « objets rares » (à échanger chez le brocanteur) et « objets utilisables » (à poser sur un lutteur).
- Ludo le brocanteur change d'étal chaque semaine ; depuis le 10/12 : 8 objets choisis (4 d'Exploration, 4 de Combats) = quatre objets de niveau III (un par emplacement) ; les souvenirs sont rangés à part.
- Coffre-fort : toucher un objet le reprend dans le Sac.
- Reste : images du brocanteur (fiches prêtes), icônes des objets cachés (provisoires), gourde et strap sans icône.
