# Journal de la refonte visuelle (étapes 2 à 7)

Série lancée le 29/11/2026 sur la branche `refonte-visuelle` (créée depuis main après la fusion de l'étape 1, version 0.34.0, 430 tests réussis). Les étapes s'enchaînent sans accord intermédiaire (exception demandée par Corentin). Le moteur (`src/moteur/`) et ses tests ne changent pas ; le mode développeur, le bonus Coco et « Passer le combat » restent.

Pour reprendre après une interruption : lire ce journal, regarder la dernière étape notée « faite », continuer à la suivante.

## Étape 2 : la carte

### Plan
- Nouvelle face de carte (`carte.ts`) : cadre de rareté `public/ui/cadres/<rareté>.webp` posé sur l'illustration (dans la fenêtre, object-fit: cover), positions de `gabarit.json` recopiées dans le code ; nom dans le bandeau, médaillon de puissance (icône éclair + note de `puissances.ts`), zone d'infos (nation, style, 3 stats, 4 actions avec la couleur de leur famille), étiquette de rareté. Tailles de texte en unités du conteneur (cqw) pour que la même carte marche en grand et en petit.
- Version mini (collection, choix de cartes, échanges) : nom, puissance, nation, rareté.
- Reflet qui passe en boucle dès Rare, holographique pour Champion du Monde ; légère inclinaison 3D au toucher ou au survol (sauf « réduire les animations »).
- La fiche détaillée (actions avec coûts et effets, étoiles, déblocages, action spéciale) passe sous la carte dans un volet « Fiche détaillée » qui s'ouvre en touchant la carte ; les boutons (Lutter, Régler les actions…) restent sous la carte.
- Dos de carte : `public/ui/cadres/dos.webp` (révélation des boosters).
- Préfixe `cf-` pour les nouvelles classes (la classe `cl-nom` sert déjà au classement).

### Fait (étape 2)
- `faceCarte()` dans `src/page/carte.ts` : cadre peint + illustration dans la fenêtre + nom + médaillon de puissance (icône éclair et note de `puissances.ts`) + nation, style, 3 stats et 4 actions colorées + étiquette de rareté. Mini : nom, puissance, nation, rareté.
- `carteHTML()` (toutes les grandes cartes du jeu : choix du lutteur, fenêtres, adversaires, fusion, échanges) : la face, puis le volet « Fiche détaillée » qui s'ouvre en touchant la carte, puis les boutons.
- Mini cartes (`miniCarteLutteur`, grille de la collection) : la mini face ; cartes à gagner en gris.
- Reflet en boucle dès Rare, holographique pour Champion du Monde, inclinaison 3D au doigt ou à la souris (écouteur unique pour tout le jeu) ; rien de tout ça si le téléphone demande de réduire les animations.
- La pastille ⚡ par-dessus les cartes au choix du lutteur est masquée : la puissance est maintenant dans le médaillon.
- Vérifications : 430 tests, types, construction, 20 captures sans problème signalé.

### Diffère encore de la maquette
- Le cadre Rare a une zone d'infos claire (argent) : j'ai posé un panneau sombre dans la zone d'infos de toutes les cartes pour que les chiffres restent lisibles.
- Le dos de carte (`dos.webp`) n'est pas encore utilisé : il arrive avec l'ouverture des boosters (étape 5).
- Les styles de carte du Champion du Monde (Or massif, Nuit étoilée…) ne changent plus que l'emblème, petit, en haut à droite de l'illustration : le cadre peint est le même pour tous les styles.
- Les illustrations encore dessinées en code (nations sans illustration officielle) gardent leur scène dessinée dans la fenêtre.

### Questions pour Corentin
- Styles de carte du Champion du Monde : faut-il un cadre peint différent par style (5 images à produire dans ChatGPT), ou l'emblème suffit-il ?
