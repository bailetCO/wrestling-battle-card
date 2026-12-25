# Menu, lot A : le nouvel accueil (nuit du 23/12/2026)

> **Depuis la 0.141.0 (25/12/2026), c'est le menu de tous** (Corentin : « Oui pour tous », sans attendre l'essai à l'aveugle).
> Le réglage local `wbc-accueil-nouveau` ne sert plus qu'à retenir le **menu classique** (« 0 ») : Profil › Menu classique, ou
> `?accueil=ancien`. Retour : Réglages › Jeu › « Menu simplifié » (visible par tous), ou `?accueil=nouveau`. Pour refaire du
> classique le menu de tous : `nouveauMenuChoisi` dans `src/moteur/accueil-nouveau.ts`. La suite raconte la nuit du 23/12.

Source : dossier `WBC-Menu/Pour-Claude/` (00-POUR-CLAUDE.md, 01-Navigation.md, 03-Recette.md, écrans 01 à 17, prototype).
Accord de Corentin (QCM du 23/12, 1 h 45) : « Lot A derrière une option », « Lot A par rapport à D1 : En parallèle ».
Branche `claude/nuit-accueil-46188c`, partie de main en 0.137.9.

## 1. Ce qui existe (inspection en lecture seule)

- **Accueil actuel** (`#accueil`, `src/page/ecrans/menu-principal.ts`, guide § 10 étape D) : sept panneaux, à savoir la grande
  tuile Tapis Libre (« Lutter ▸ », « Entraînement et défis ▸ »), Aventure (« Reprendre ▸ », « Tous les modes ▸ »), En ligne,
  puis les tuiles 01 Luttes du monde, 02 Ma collection, 03 Boutique et 04 Événements. En bas, le bandeau « En direct » (deux
  messages à toucher, nouvelles qui défilent, Classements · Nouveautés · Réglages).
- **Navigation** (`src/page/ecrans/navigation.ts`, règles `src/moteur/menu-principal.ts`) : une adresse par écran ; « Retour »
  (adresse vide) ramène à la dernière *base* (`REGLES.primeTime.bases`). Un seul chemin vers le menu : `ouvrirMenuPrincipal()`.
- **Navigation ou effet** : ouvrir une adresse ne fait que montrer un écran. Ont un **effet** : Lutter (lance le Tapis Libre),
  Reprendre (entre dans le monde), le Défi du jour, la Lutte de plage, le Nexus, le Cadeau du jour (donne la récompense) et
  « Combat classé » de l'écran En ligne (lance la recherche tout de suite, `lancerClasseDirect`).
- **Tests existants** : `tests/menu-principal.test.ts`, `habillage-prime-time.test.ts`, `fenetres-prime-time.test.ts`, `menu.test.ts`.

## 2. Tableau des destinations

« Ancien » : où est la destination aujourd'hui. « Nouvel accès » : où elle est sur le nouvel accueil. Tous les accès mènent
aux **écrans actuels** du jeu, par la même fonction ou la même adresse. Test : U = test automatique
(`tests/accueil-nouveau.test.ts`), R = recette Playwright sur la version construite (`outils/menu-lot-a/recette.mjs`).

| Destination actuelle | Nouvel accès | Condition | Retour | Test |
|---|---|---|---|---|
| Tapis Libre, « Lutter ▸ » (`ouvrirTapisLibre`) | Accueil › **Lutter en solo** (bouton orange) | aucune ; la carte d'accueil du tapis reste | Pause › Menu principal (`ouvrirMenuPrincipal`) | U, R |
| Salles entre amis `#amis` (tapis à deux, code, cartes) | Accueil › **Entre amis** | carte Personnage d'abord, sauf invitation au tapis (WBC-09) | « ‹ Retour » de `#amis` (va à `#combat`, comme aujourd'hui) | U, R |
| Code à 4 lettres (cartes) ou 5 (tapis) | Entre amis › champ du code | vérification serveur inchangée ; rien n'est envoyé à la 4e lettre | idem | R |
| Salon du Tapis Libre à deux | Entre amis › « Tapis Libre à deux » ; Entraînement › Partenaire | aucune | retour à la rubrique | R |
| Aventure, « Reprendre ▸ » (`reprendreAventure`) | Accueil › **Histoire** (un seul bouton : « Ma mission », « Commencer » le premier jour) | la sauvegarde n'est jamais réécrite à l'ouverture | Pause › Menu principal | U, R |
| Luttes du monde `#luttes` | Accueil › **Luttes du monde** (un seul bouton) | olympique et plage jouables, les autres selon quête ou division (inchangé) | « ‹ Retour » | U, R |
| Écran Tapis Libre `#tapis` (4 cartes) | Entraînement › Tous les modes du Tapis | aucune | « ‹ Retour » → la rubrique | U, R |
| Entraînement avec Cocoach | Entraînement › **Avec Cocoach** (même appel que l'écran Tapis Libre) | aucune | fin du tuto → la rubrique | R |
| Contre l'ordinateur | Entraînement › Contre l'ordinateur | aucune | Pause › la rubrique | R |
| Lutte de plage (écran Aventure) | Entraînement › Lutte de plage | aucune ; adversaire tiré par la fonction de hasard du jeu | fin → la rubrique | R |
| Les prises (bibliothèque 3D) | Entraînement › Les prises | **Bientôt** (tuile éteinte, comme la bande de l'écran Aventure) | — | U |
| Combat classé (tapis et cartes) | Compétition › **Classé** → `#amis`, à la hauteur « Combat classé » | **aucune recherche ne part** : deux boutons distincts, tapis et cartes | « ‹ Retour » de `#amis` | U, R |
| Tournois `#tournois` | Compétition › Tournois | verrou actuel (quête) affiché | « ‹ Retour » → rubrique | U, R |
| Défi du jour | Compétition › Défi du jour | fait ou pas encore ouvert : tuile éteinte avec la raison | fin du défi | U, R |
| Classements `#classement` | Compétition › Classements | verrou actuel affiché | → rubrique | U, R |
| Nexus WBC (`arriverAuNexus`) | Compétition › Nexus WBC | point d'apparition du Nexus inchangé | Pause › Menu principal | R |
| Écran En ligne `#enligne` (Duel éclair, D1, Pôle, Mes amis, Joueurs en ligne, Tournoi de Noël) | Compétition › Autres modes en ligne | aucune | « ‹ Menu principal » (l'écran En ligne est lui-même une base) | U, R |
| À regarder | Compétition › À regarder | **Bientôt** (éteinte) | — | U |
| Ma collection `#collection` | Cartes › Ma collection (nombre de cartes) | carte Personnage d'abord (inchangé) | → rubrique | U, R |
| Combat de cartes `#combat` | Cartes › Combat de cartes | idem | → rubrique | U, R |
| Histoire des cartes `#histoire` (33 quêtes) | Cartes › Histoire des cartes | séparée du récit 3D | → rubrique | U, R |
| Fusion `#fusion` | Cartes › Fusion | verrou actuel (quête) | → rubrique | U, R |
| Carrière `#arene`, Saison `#saison` | Cartes › Carrière, Saison sportive | Saison : club niveau requis (affiché) | → rubrique | U, R |
| Quêtes `#quetes`, Pass `#pass` | Cartes › Quêtes du jour, Pass du mois (pastilles reprises) | aucune | → rubrique | U, R |
| Boutique `#boutique` | Barre du bas › **Boutique** (le solde à côté) | rien n'est acheté à l'ouverture | « ‹ Retour » | U |
| Mon lutteur `#lutteur` | Profil › Mon lutteur | s'ouvre sans carte Personnage (WBC-09) | → rubrique | U, R |
| Cadeau du jour (message du bandeau) | Profil › Cadeau du jour ; point orange sur le profil | seulement s'il est disponible, sinon éteint « Déjà récupéré » | — | U, R |
| Récompenses `#recompenses` | Profil › Récompenses (compteur) | aucune | → rubrique | U, R |
| Club `#club`, Pôle `#clan`, Social `#social`, Challenge `#challenges` | Profil › Mon club, Mon Pôle Espoir, Amis et social, Challenge ton Créateur | verrous actuels affichés | → rubrique | U, R |
| Nouveautés (lien du bandeau) | Profil › **Actualités** (à la demande, plus de texte qui défile) | point rouge s'il y en a de nouvelles | fenêtre fermée | U, R |
| Compte (créer, retrouver) | Profil › Mon compte ; messages « À faire » en tête du Profil | récupération possible dès la première ouverture (inchangé) | fenêtre fermée | U, R |
| Installer le jeu | Profil › « À faire » | comme avant (premier jour, pas installé) | — | R |
| Tous les anciens accès `#aventure` (alias `#menu`) | Profil › **Tous les modes** | aucune ; les liens déjà partagés (`#menu`) marchent | « ‹ Menu principal » | U |
| Réglages `#reglages` | En-tête › roue dentée | aucune | « ‹ Retour » | U |
| JARVIS (aide, signalement) | En-tête › gélule JARVIS (la même) | aucune | fenêtre fermée | U |
| Tableau de bord (admin) | En-tête › gélule Admin (la même) | administrateur reconnu sur ce téléphone | — | U |
| Combat entre amis à reprendre ; progression pas chargée | En-tête › gélule orange « Reprendre » / « Recharger » | seulement quand ça arrive (priorité) | — | U |
| **L'ancien accueil** | Profil › **Menu classique** (éteint l'option) ; Réglages › Jeu (admin) | — | — | U, R |

## 3. Cas particuliers vérifiés

- **Liens profonds** : `?salle=…` (invitation) passe avant l'accueil, comme avant ; `#menu` mène à `#aventure` ; les rubriques
  ne s'ouvrent que si l'option est allumée (sinon, le menu principal).
- **Salle active** : la reprise d'un combat entre amis passe en tête (gélule orange de l'en-tête), un appui la reprend ; aucun
  second salon n'est créé.
- **Deux histoires** : le récit 3D (tuile Histoire, `reprendreAventure`) et l'histoire des cartes (Cartes › Histoire des cartes)
  restent séparés.
- **Tutoriel, premier lancement, Darius** : inchangés (le nouvel accueil n'apparaît qu'après le pseudo ; chaque écran garde sa
  porte vers la création de la carte Personnage).
- **Sans réseau** : le nouvel accueil n'attend aucun chiffre du serveur ; rien n'est lu en ligne à son ouverture.
- **Cache hors connexion** : rien de nouveau à charger (le code et les styles sont dans le jeu ; images déjà en ligne).
- **Téléphone tenu debout** : le nouvel accueil se couche d'un quart de tour, comme l'actuel (la maquette portrait de
  17-portrait.jpg reste un choix pour Corentin).

## 4. Ce qui est fait cette nuit, ce qui reste

- Fait : l'accueil à trois panneaux, la barre du bas, quatre rubriques, l'option (`?accueil=nouveau` / `?accueil=ancien`, réglage
  local `wbc-accueil-nouveau`, interrupteur administrateur dans Réglages › Jeu), les tests et la recette.
- Reste (lots suivants, pas cette nuit) : **B** salle entre amis simplifiée et états de reprise ; **C** rappel de mission et
  filtres du catalogue ; **D** commandes bloquées et chargement des poses (Controle/Combat) ; **E** finition interactive
  (entraînement seulement, accord distinct). Les deux exercices « Finir une simple jambe » et « En mouvement » de la maquette
  restent au prototype.

## 5. Preuves de la nuit

- **Option éteinte = ancien accueil identique** : la version de main (0.137.13) et celle de la branche, construites et ouvertes
  hors ligne avec le même joueur, donnent des photos de l'accueil **identiques à 0 pixel près** (844 × 390, 390 × 844,
  568 × 320) ; même code HTML du menu.
- **Poids** : la version construite passe de 24 442 783 à 24 466 193 octets (+23 Ko, 0,1 %) ; rien n'est chargé en plus à
  l'ouverture quand l'option est éteinte (pas d'image nouvelle, pas d'appel au serveur).
- **Recette** (`outils/menu-lot-a/recette.mjs`, hors ligne) : 14 parcours sur 14, 0 défaut sur 11 tailles d'écran.
- **Tests** : `tests/accueil-nouveau.test.ts` (12 tests) ; relecture indépendante sans défaut bloquant.
- **Réunion ChatGPT n° 1** (vers 3 h 15) : fidèle à environ 90 % à la maquette, 8,5/10 (l'ancien : 5,5/10). Appliqué : mission
  en court (« Mission 1/20 · Le départ »), pièce devant le solde, étiquette « LUTTE OLYMPIQUE » plus lisible, tuiles éteintes
  plus lisibles et « Bientôt » distinct d'un verrou, « Autres modes en ligne », « Menu classique ». Désaccord noté : ChatGPT
  proposait « Options du Tapis Libre » ; gardé « Tous les modes du Tapis » (l'écran n'a pas d'options, le plus prudent).
  Raccourci vers le classé : pas maintenant, à décider après l'essai à l'aveugle (si 2 personnes sur 5 hésitent).

## 6. Revenir à l'état d'avant

L'option est éteinte par défaut : rien ne change pour les joueurs. Sur un appareil où elle est allumée : Profil › Ancien
classique, ou `?accueil=ancien`, ou Réglages › Jeu (admin). Pour retirer le code : annuler la fusion de la branche
(`git revert -m 1 <fusion>`), aucune donnée de sauvegarde n'est touchée (le réglage est hors de la sauvegarde).
