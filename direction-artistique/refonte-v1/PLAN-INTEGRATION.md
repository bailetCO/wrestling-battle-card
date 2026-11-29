# Plan d'intégration de la refonte visuelle (7 étapes)

Validé par Corentin le 28/11/2026. Une étape à la fois, dans l'ordre. Copier le message de l'étape dans Claude Code, valider son plan court, tester, puis passer à la suivante.

---

## Étape 1 : les fondations

```
Nouvelle étape : refonte visuelle du jeu, étape 1 sur 7 (les fondations).
Lis d'abord direction-artistique/refonte-v1/LISEZ-MOI.md, puis fiche-de-style-et-prompts.md et PLAN-INTEGRATION.md du même dossier. Les images sont déjà dans public/ui/ et la maquette de référence dans direction-artistique/refonte-v1/maquette/.
Pour cette étape :
1. Prépare le style commun dans src/page/style.css d'après la maquette : nouvelle palette (nuit d'arène #061127, bleu tapis, rouge #e5394a, bleu #5fb0ff, orange #f2a33a, or), titres en Roboto Condensed très gras avec contour sombre (classe wbc-o de la maquette), boutons en volume (jaune principal, bleu secondaire, vert achat, gris indisponible, avec tranche foncée et enfoncement au toucher), rubans (bandeaux à bouts découpés), panneaux sombres bordés, barre du haut (médailles, pièces) et barre d'onglets du bas (Boutique, Collection, Combat agrandi, Club, Social) avec les icônes de public/ui/icones/.
2. Remplace les emojis d'interface par les icônes de public/ui/icones/ partout où c'est simple.
3. Renomme la monnaie « $ » en « pièces » dans tout ce qui s'affiche (textes, boutons, prix, aide, tutoriels) ; garde les noms de variables si les changer est risqué. Renomme « Jeux Olympiques » en « Les Jeux » dans l'affichage.
4. Ne change aucune règle ni aucun chiffre du moteur ; les tests doivent tous passer.
Propose-moi d'abord un plan court, attends mon accord. À la fin : tests, captures (npm run captures) pour vérifier sur téléphone, explique-moi comment tester, et fais un commit clair en français.
```

## Étape 2 : la carte

```
Refonte visuelle, étape 2 sur 7 : la carte. Référence : direction-artistique/refonte-v1/ (LISEZ-MOI.md, fiche-de-style-et-prompts.md, maquette/Carte.dc.html et maquette/Main.dc.html).
Remplace l'affichage des cartes de lutteurs par la nouvelle carte :
- Face de carte : cadre de rareté (public/ui/cadres/<rareté>.webp), illustration du lutteur placée dans la fenêtre (object-fit: cover), positions de public/ui/cadres/gabarit.json ; nom dans le bandeau, puissance avec l'icône éclair dans le médaillon, nation et 3 stats (endurance, force, récupération) et les 4 actions colorées dans la zone d'infos, nom de la rareté dans l'étiquette. Version mini (collection, combat) : nom, puissance, nation et rareté seulement.
- Reflet qui passe en boucle à partir de rare, holographique pour Champion du Monde, et légère inclinaison 3D quand on touche ou survole la carte.
- La fiche détaillée (réglage des actions, déblocages, action spéciale, boutons) devient un écran ou une fenêtre séparée qui s'ouvre en touchant la carte.
- Dos de carte : public/ui/cadres/dos.webp.
Remplace l'ancienne carte partout où elle apparaît. Plan court d'abord, puis tests, captures, explication et commit en français.
```

## Étape 3 : l'accueil et la navigation

```
Refonte visuelle, étape 3 sur 7 : l'accueil. Référence : direction-artistique/refonte-v1/maquette/Accueil.dc.html et la fiche de style.
Refais l'écran d'accueil en « lobby » : fond public/ui/fonds/arene.webp, barre du haut (niveau de compte, médailles, pièces), bannière du joueur (avatar, pseudo, division) qui ouvre le classement, boutons ronds sur les côtés (quêtes du jour avec pastille, récompense du jour, mode histoire, saison), la carte vedette du joueur au centre du tapis avec un halo doré, le ticket du mode en cours, le gros bouton jaune LUTTER (avec Équipe à gauche et Tournois à droite) et la barre d'onglets. Les réglages et l'aide restent accessibles (menu ou bouton discret). Garde le déblocage progressif actuel des rubriques (étapes du mode histoire) : une rubrique pas encore ouverte s'affiche verrouillée. Plan court d'abord, puis tests, captures, explication et commit en français.
```

## Étape 4 : le combat et sa fin

```
Refonte visuelle, étape 4 sur 7 : l'écran de combat et la fin de combat. Référence : direction-artistique/refonte-v1/maquette/Combat.dc.html et la fiche de style. Ne change aucune règle du moteur.
- Fond : public/ui/fonds/tapis.webp assombri. Tableau de marque façon télé : cartouche rouge « Toi » (score), emblème central période/tour cerclé d'orange, cartouche bleu « adversaire ». Barres d'endurance rouge et bleue (garde le repère de la moitié et la réussite en %).
- Les deux cartes mini face à face (liseré rouge / bleu) avec l'icône VS (public/ui/icones/combat.webp) entre elles.
- Les actions du joueur en cartes d'action en volume (couleur de famille, icône, gemme bleue du coût, effet en pastille), la carte choisie se soulève ; l'action spéciale disponible brille en orange avec une étoile.
- Révélation : les deux actions côte à côte avec leur issue. Points ordinaires : bandeau télé sobre (« +2 · SIMPLE JAMBE ») avec l'arbitre au bras rouge ou bleu (public/ui/arbitre/) selon qui marque. Gros moments seulement (prise à 4 ou 5 points, combo, tombé) : touche manga (gros texte à l'encre, lignes de vitesse ou rayons, tremblement d'écran ; flash blanc pour le tombé). Respecte « réduire les animations » du téléphone.
- Fin de combat : ruban (VICTOIRE PAR TOMBÉ / AUX POINTS / DÉFAITE), score final et manière, carte du vainqueur avec l'arbitre qui lève le bras de sa couleur, détail des points en pastilles, récompenses en tuiles avec icônes, progression (carrière, booster de consolation), bouton CONTINUER. Remplace les bonshommes dessinés en code.
Plan court d'abord, puis tests, captures (début, milieu, fin de combat), explication et commit en français.
```

## Étape 5 : collection, fusion, boosters et boutique

```
Refonte visuelle, étape 5 sur 7. Référence : maquette/Collection.dc.html, maquette/Booster.dc.html, maquette/Boutique.dc.html et la fiche de style.
- Collection : grille de cartes mini avec, sous chaque carte, une barre de progression vers la fusion (verte avec « Fusion ! » quand c'est possible), tri en boutons en volume.
- Boosters : vrais sachets (public/ui/boosters/), nom du jeu et du booster écrits en code dans les bandes vides, chances d'obtention affichées (calculées depuis la config). Ouverture carte par carte : la carte apparaît en se retournant avec halo et rayons de la couleur de sa rareté, « LÉGENDAIRE ! » à l'encre pour une légendaire, pile des cartes restantes en dos de carte, récapitulatif du tirage.
- Boutique : offre du jour, cartes du jour avec barre de fusion, boosters, et section Pièces (bourse, sac, malle) marquée « BIENTÔT » (achats en argent réel prévus après la bêta, rien à brancher). Ne change pas les prix actuels du jeu ; si la maquette propose un prix qui n'existe pas dans la config, demande-moi.
Plan court d'abord, puis tests, captures, explication et commit en français.
```

## Étape 6 : club, social, histoire, quêtes, tournois, saison, classement

```
Refonte visuelle, étape 6 sur 7. Référence : maquette/Club, Social, Histoire, Quetes, Tournois, Saison et Classement (.dc.html) et la fiche de style.
Redessine ces écrans avec les éléments communs (rubans, panneaux, boutons en volume, icônes) :
- Mon Club : blason, niveau et barre de médailles, équipe en places (lutteurs, place libre qui pulse, places verrouillées avec le niveau), paliers du club en route verticale.
- Social : parrainage, liste d'amis en lignes claires (Défier, Transfert), marchand du jour (tu donnes / tu reçois).
- Mode histoire : Darius en médaillon avec bulle de dialogue, route verticale des quêtes (principale dorée, secondaires bleues, récompenses), gros bouton d'action.
- Quêtes du jour : calendrier de récompense sur 7 jours, 3 quêtes avec barre et récompenses, changer (5 pièces), bonus des 3 quêtes.
- Tournois : double tableau illustré, podium en tuiles or/argent/bronze, tournoi par équipe verrouillé si besoin.
- Saison sportive : route des 6 paliers de bas en haut, dernier palier « Les Jeux ».
- Classement : 4 onglets, carte du joueur avec blason de division, échelle des 6 divisions en blasons de métal, filtres Monde / Pays / Amis, ligne du joueur surlignée.
Garde toutes les règles et données actuelles. Plan court d'abord, puis tests, captures, explication et commit en français.
```

## Étape 7 : règles, tutoriel, compte et passe finale

```
Refonte visuelle, étape 7 sur 7. Référence : maquette/Regles, Tutoriel et Compte (.dc.html) et la fiche de style.
- Règles : 3 panneaux inclinés (gagne 2 périodes sur 3, choisis en secret, gère ton endurance), schéma « Qui bat qui » avec les 4 familles en pastilles et des flèches (contre qui prend l'attaque en pointillé violet), le reste en accordéon. Garde tous les textes de règles actuels (dans l'accordéon).
- Tutoriels : Darius en bulle de dialogue, un visuel par étape, points de progression, bouton SUIVANT.
- Compte : profil, statistiques en tuiles, encadré de sauvegarde, réglages en interrupteurs, langue, version et contact.
Puis passe finale sur tout le jeu : captures de tous les écrans sur téléphone, contrastes et tailles de toucher (44 px minimum), poids des images, aucune image cassée, mode développeur et outils de test toujours présents.
Plan court d'abord, puis tests, captures, explication et commit en français.
```
