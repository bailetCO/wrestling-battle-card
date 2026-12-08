# Carte du jeu : chaque section → sa place dans le monde

Tenue à jour à chaque étape (dernière mise à jour : 8 décembre 2026, étape B1).
À relire avant chaque étape : ce qu'on code doit rester cohérent avec elle.

Légende : **Relié** = on y accède depuis un lieu du monde. **Menus** = seulement par le bouton « ☰ Menus »
(provisoire, jusqu'au sac à dos de l'étape E). **Prévu** = place décidée, pas encore construite.

## Île principale (construite, en volumes simples)

| Lieu du monde | Élément | Section du jeu (adresse) | État |
|---|---|---|---|
| Place | Tableau des quêtes | Quêtes du jour (`#quetes`) | Relié |
| Place | Boîte aux lettres | Cadeau du jour (pris sur place, avec son animation) | Relié ; alerte animée quand il attend |
| Place | Kiosque du Pass | Pass Lutteur (`#pass`) | Relié |
| Place | Port | Bateaux vers les autres îles | Prévu (étape E) |
| Maison du club | Bureau du club | Mon club (`#club`) | Relié ; contenu à trier à l'étape B |
| Maison du club | Tapis de l'équipe | Collection → Mon équipe (`#collection`) | Relié ; « Info / Changer » à l'étape B |
| Maison du club | Tableau | Paliers et quêtes du club | Prévu (étape B) |
| Maison du club | Darius | Dialogue + conseil du moment | Relié ; « où aller, événements, quêtes spéciales » à l'étape B |
| Maison du lutteur | Miroir | Mon lutteur (`#personnage`) | Relié |
| Maison du lutteur | Bureau | Mon profil (`#profil`) : compte, réglages, son, notifications, langue | Relié |
| Maison du lutteur | Carnet de route | Mode histoire (`#histoire`) | Relié ; carte au trésor à l'étape C |
| Maison du lutteur | Appareil photo | Ma photo (`#photo`) | Prévu (étape B) |
| Maison du lutteur | Tiroir du Bureau | Réglages, son, compte, sauvegarde | Prévu (étape B) |
| Maison du lutteur | Journal | Nouveautés, mentions légales (`#legal`) | Prévu (étape B) |
| Boutique | Comptoir | Boutique entière (`#boutique`) | Relié ; 4 marchands à l'étape B |
| Boutique | Le marchand | Dialogue seul | Relié ; sans image |
| Boutique | Marchand d'événement | Marché de Noël, Nemea | Prévu (étape B) |
| Vestiaire | Casiers | Collection (`#collection`) | Relié |
| Vestiaire | Coffre des récompenses | Récompenses à ouvrir : ouvertes sur place, à la suite, par-dessus le monde (plus de liste) | Relié ; alerte animée (aussi sur la porte du Vestiaire) |
| Vestiaire | Gardien | Mon équipe, Objets | Prévu (étape B) |
| Forge | Enclume | Fusion des cartes (`#fusion`) | Relié ; coach vétéran à l'étape B |
| Forge | Le forgeron | Dialogue seul | Relié ; sans image |
| Forge | Marchand | Fusion d'objets (nouveau) | Prévu (étape D, règle à valider) |
| Place | JARVIS en hologramme | Aide et support (`#support`), signalement | Prévu (étape B) ; en attendant, son bouton rond est en haut à droite du monde |
| Place | Personnage du Défi du jour | Défi du jour : un personnage différent chaque jour, avec l'animation d'alerte quand le défi est renouvelé (Corentin, 7 décembre) | Prévu (étape B) |
| Partout | Objectif en haut de l'écran | Le conseil de Darius, en une ligne ; un appui l'ouvre | Fait |
| Place | Facteur | Parrainage | Prévu (étape B) |

## Autres îles (prévues, étape E)

| Île | Sections du jeu | État |
|---|---|---|
| Île Montagne | Entraînement (`#combat`, `#rapide`), Pôle Espoir (`#clan`), dojos des coachs | Menus |
| Île Compétition | Tournois (`#tournois`), D1 / Championnat (`#championnat`), combat classé et Classement (`#classement`), Saison sportive (`#saison`) | Menus |
| Île Sociale | Combat entre amis (`#amis`), chat et Social (`#social`), Challenge ton Créateur (`#challenges`), hautes herbes | Menus |
| Route des Nations | Carrière (`#arene`), 12 îlots, un Champion par nation | Menus |
| Île du Sable | Lutte sur sable (nouveau) | Rien encore |
| Île d'événement | Tournoi de Noël (`#tournoi-noel`), Nemea, marché de Noël | Menus |

## Pas encore de place décidée

- Règles du jeu et tutoriels (`#regles`, `#tutoriel`) : un bâtiment à créer, **l'École des lutteurs**, avec plusieurs
  professeurs répartis dans le bâtiment, un par tutoriel (Corentin, 8 décembre). Sur l'**Île principale** ;
  prévu à l'étape B (après B3).
- Tableau de bord de l'administrateur (`#tableau`) : restera sans doute hors du monde.

## Ce qui prend tout l'écran (hors fenêtre)

- Les combats (tous les modes), le tutoriel, les combats en ligne : plein écran tant que les combats ne sont
  pas en 3D (Corentin, 7 décembre 2026). Retour au monde au même endroit ensuite.

## Alertes (demande de Corentin, 7 décembre)

Une animation doit prévenir le joueur partout où quelque chose l'attend : récompense, cadeau du jour, événement,
quête, tâche, tournoi, combat en cours.
- Fait : cadeau du jour (Boîte aux lettres), récompenses à ouvrir (Coffre, et porte du Vestiaire). Règle :
  `alertesMonde` (`src/moteur/monde.ts`).
- À faire, lieu par lieu, quand ils existent : quête du jour réussie (Tableau des quêtes), quête d'histoire (Carnet
  de route), palier du Pass (Kiosque), tournoi ou championnat en cours (Île Compétition), Défi du jour renouvelé
  (son personnage), événement (île ou marchand d'événement).

## Décisions prises (Corentin, 7 décembre)

- La petite fenêtre remplace la bulle : elle apparaît toute seule devant un élément et sert à lancer ou non
  l'interaction (une section, ou le choix entre plusieurs sections). La bulle ne reste que pour Entrer et Sortir.
- Boîte aux lettres = cadeau du jour ; Coffre du Vestiaire = récompenses à ouvrir.
- Tapis de l'équipe = Mon équipe seulement ; Casiers = Collection (à faire à l'étape B).
- Il faudra générer beaucoup d'images et d'objets pour l'habillage du monde (prompts en page « Pièces à joindre »).

## Récompenses (Corentin, 8 décembre)

- Une récompense ou un booster s'ouvre **par-dessus le monde**, qui reste visible derrière ; le personnage est figé
  tant que le joueur ne l'a pas ouverte. Fait : cadeau du jour (Boîte aux lettres), Coffre du Vestiaire.
- Les récompenses gagnées ailleurs (fin de combat, quêtes, club…) vont au Coffre, signalé par l'alerte « ! ».
- Fait (étape B1) : le coffre ou la boîte aux lettres s'ouvre dans le monde (dessus soulevé, lueur dorée), le
  sachet en jaillit, un son court (et une vibration là où le téléphone le permet) ; à la fin, les pièces gagnées
  volent vers un compteur qui apparaît en haut.
- La vérification « le joueur reçoit bien sa récompense après un combat » se fera pendant la restructuration des
  combats (Corentin, 8 décembre).
- À faire (étape B2) : un personnage qui donne une récompense dans son dialogue (même mécanisme : un choix avec
  une `action`).
- À faire (étape E) : **une boîte aux lettres ou un point de récupération des récompenses sur chaque île qui s'y
  prête**, pour ne pas obliger à revenir sur l'île principale.

## Décisions du 8 décembre (Corentin)

- Saison sportive : sur l'Île Compétition. La bulle reste pour « Entrer » et « Sortir ».
- Boutique : 4 marchands (boosters ; objets ; tenues ; pièces et offres) et un marchand d'événement.
- Étape B en trois morceaux : B1 récompenses animées (fait) ; B2 personnages de la place et maisons ; B3 Boutique
  et Vestiaire ; puis l'École des lutteurs.

## Questions ouvertes (à poser à Corentin)

1. École des lutteurs : quels professeurs pour quels tutoriels ?
