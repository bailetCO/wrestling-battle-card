# Carte du jeu : chaque section → sa place dans le monde

Tenue à jour à chaque étape (dernière mise à jour : 7 décembre 2026, après l'étape A de la refonte).
À relire avant chaque étape : ce qu'on code doit rester cohérent avec elle.

Légende : **Relié** = on y accède depuis un lieu du monde. **Menus** = seulement par le bouton « ☰ Menus »
(provisoire, jusqu'au sac à dos de l'étape E). **Prévu** = place décidée, pas encore construite.

## Île principale (construite, en volumes simples)

| Lieu du monde | Élément | Section du jeu (adresse) | État |
|---|---|---|---|
| Place | Tableau des quêtes | Quêtes du jour (`#quetes`) | Relié |
| Place | Boîte aux lettres | Récompenses à ouvrir (`#recompenses`) | Relié (voir question 1) |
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
| Vestiaire | Coffre des récompenses | Récompenses à ouvrir (`#recompenses`) | Relié (doublon, voir question 1) |
| Vestiaire | Gardien | Mon équipe, Objets | Prévu (étape B) |
| Forge | Enclume | Fusion des cartes (`#fusion`) | Relié ; coach vétéran à l'étape B |
| Forge | Le forgeron | Dialogue seul | Relié ; sans image |
| Forge | Marchand | Fusion d'objets (nouveau) | Prévu (étape D, règle à valider) |
| Place | JARVIS en hologramme | Aide et support (`#support`), signalement | Prévu (étape B) ; aujourd'hui par Bureau → Mon profil |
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

- Cadeau du jour (calendrier de 7 jours) et Défi du jour : aujourd'hui sur l'accueil du jeu, donc par Menus.
- Règles du jeu et tutoriel (`#regles`, `#tutoriel`).
- Tableau de bord de l'administrateur (`#tableau`) : restera sans doute hors du monde.

## Ce qui prend tout l'écran (hors fenêtre)

- Les combats (tous les modes), le tutoriel, les combats en ligne : plein écran tant que les combats ne sont
  pas en 3D (Corentin, 7 décembre 2026). Retour au monde au même endroit ensuite.

## Questions ouvertes (à poser à Corentin)

1. La Boîte aux lettres et le Coffre du Vestiaire ouvrent la même section. La passation prévoit « Boîte aux
   lettres = récompense du jour » : le cadeau du jour irait donc à la Boîte, et les récompenses au Coffre ?
2. Le Tapis de l'équipe et les Casiers ouvrent tous deux la Collection : à séparer à l'étape B (Tapis = Mon
   équipe seulement, Casiers = Collection).
3. Où vont les Règles du jeu, le tutoriel et le Défi du jour ?
4. La Saison sportive : Île Compétition (proposé ici) ou ailleurs ?
