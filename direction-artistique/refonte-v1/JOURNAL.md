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

## Étape 3 : l'accueil et la navigation

### Plan
- En haut de l'accueil, un « lobby » sur le fond `ui/fonds/arene.webp` : barre du haut (blason du niveau de compte et sa jauge, médailles, pièces avec un « + » vers la boutique), bannière du joueur (avatar, pseudo, division et points du mois), boutons ronds à gauche (quêtes du jour avec pastille, récompense du jour) et à droite (mode histoire, saison sportive verrouillée tant que le club n'est pas au niveau 10), la carte vedette (la plus puissante du joueur) au centre du tapis avec un halo doré qui respire, le ticket du mode en cours (Carrière · nation · adversaire n/5), puis le gros bouton jaune LUTTER entre « Équipe » (bleu) et « Tournois » (rouge). La barre d'onglets du bas (étape 1) reste.
- Tout le reste du menu actuel reste dessous : objectif du mode histoire, récompense du jour, quêtes, compte, avis, autres rubriques et le pied de page (réglages, aide, mode développeur). Les rubriques pas encore ouvertes restent verrouillées comme avant.

### Fait (étape 3)
- `heroLobby()` dans `src/page/ecrans/accueil.ts` et ses styles `.lb-*`. Le bouton rond « Récompense du jour » descend jusqu'au calendrier (bouton Récupérer) ; s'il n'y a rien à récupérer, il affiche « Déjà reçue ! ».
- Les tuiles Combat et Tournois du menu sont remplacées par LUTTER et Tournois du lobby (la tuile Tournois revient seulement si un tournoi est en cours, avec « En cours »).
- Correction au passage : la mini carte prenait un fond blanc (la classe `mini` existait déjà pour les boutons d'action du combat) ; renommée `cf-mini`.
- Vérifications : 430 tests, types, construction, 20 captures sans problème signalé.

### Diffère encore de la maquette
- LUTTER ouvre l'écran « Combat » (choix du mode : Carrière, Entraînement, en ligne…), pas directement la Carrière ; le ticket violet, lui, ouvre directement la Carrière. Choix prudent : aucun mode ne devient plus difficile d'accès.
- La bannière du joueur ouvre le profil (demandé par Corentin le 28/11), pas le classement comme dans la maquette.
- « Équipe » ouvre Mon Club (verrouillé avec un cadenas tant que Mon Club n'est pas ouvert).
- Les réglages et l'aide restent dans « Plus », en bas de l'accueil, après les rubriques.

### Questions pour Corentin
- LUTTER : ouvrir le choix du mode (actuel) ou lancer directement la Carrière ?
- Bannière du joueur : garder le profil, ou ouvrir le classement comme dans la maquette (le profil resterait accessible ailleurs) ?

## Étape 4 : le combat et sa fin

### Plan
- Fond du combat : `ui/fonds/tapis.webp` assombri. Tableau de marque façon télé : cartouche rouge (toi, score), emblème central (période, tour) cerclé d'orange, cartouche bleu (adversaire). Barres d'endurance rouge et bleue (repère de la moitié et réussite en % gardés).
- Début du combat : les deux cartes mini face à face (liseré rouge et bleu) avec l'icône VS.
- Actions du joueur en cartes d'action en volume : couleur de la famille, icône, gemme bleue du coût, effet en pastille ; l'action spéciale disponible brille en orange avec son étoile.
- Révélation : les deux actions côte à côte (liseré rouge et bleu). Points ordinaires : bandeau télé sobre « +2 · NOM DE L'ACTION » avec l'arbitre au bras rouge ou bleu. Gros moments (projection à 4-5 points, combo, tombé, contre…) : la touche manga actuelle (onomatopée à l'encre, rayons, secousse).
- Fin de combat : ruban VICTOIRE PAR TOMBÉ / VICTOIRE AUX POINTS / DÉFAITE, carte du vainqueur avec l'arbitre peint qui lève le bras de sa couleur ; l'arbitre dessiné en code est remplacé par l'image peinte.

### Fait (étape 4)
- `combat.ts` : fond, face-à-face en cartes, familles sur les boutons d'action, `bandeauTele()` pour les points ordinaires. `arbitre.ts` : `imageArbitre()` (images peintes) ; le dessin de début de période reste dessiné (pas d'image peinte pour ce moment). `fin.ts` : ruban, carte du vainqueur et arbitre.
- `npm run captures` photographie maintenant aussi l'écran des résultats après l'arbitre (21 photos).
- Vérifications : 430 tests, types, construction, 21 captures sans problème signalé.
- Aucune règle touchée ; mode développeur, « Passer le combat » et le bonus Coco sont toujours là.

### Diffère encore de la maquette
- La carte d'action ne « se soulève » qu'au toucher (le choix lance le tour aussitôt, comme avant).
- Pas de flash blanc ajouté pour le tombé : la secousse et les rayons existants restent.
- Les récompenses de fin de combat gardent leur présentation actuelle (boosters à ouvrir, médailles) ; le détail des points reste dans « Le combat tour par tour ».
- Le début de période garde l'arbitre dessiné en code (il n'existe pas d'image peinte de l'arbitre qui siffle le départ).

### Questions pour Corentin
- Faut-il une image peinte de l'arbitre qui lance la période (entre les deux lutteurs) pour remplacer le dernier dessin en code ?

## Étape 5 : collection, fusion, boosters et boutique

### Plan
- Collection : sous chaque carte mini, une barre de progression vers la prochaine fusion (doubles disponibles / nécessaires), verte avec « Fusion ! » quand c'est possible, dorée « Max » quand il n'y a plus rien à fusionner ; tri en boutons en volume.
- Boosters : les vrais sachets peints (`ui/boosters/`), « WRESTLING BATTLE CARD » et le nom du booster écrits en code ; tableau des chances par carte calculé depuis la configuration (`poidsRarete`).
- Ouverture : la carte apparaît en se retournant, halo et rayons de sa rareté, « LÉGENDAIRE ! » à l'encre pour une légendaire, pile des cartes restantes en dos de carte (`ui/cadres/dos.webp`) avec leur nombre, récapitulatif inchangé.
- Boutique : boosters en sachets avec prix en bouton vert (icône pièce) ou gris si pas assez de pièces ; section « Pièces » (bourse, sac, malle) marquée BIENTÔT, sans rien de branché. Prix actuels inchangés (10, 25, 63 pièces ; Champions du Monde 200).

### Fait (étape 5)
- `collection.ts` : `barreFusion()` ; `club.ts` : sachets, `tableauChances()`, section Pièces ; `fin.ts` : `visuelPaquet()` en sachets peints (les paquets de récompense gardent le dessin), ouverture avec la face seule (toucher l'écran passe bien à la carte suivante : la face n'est plus un bouton dans l'ouverture), « LÉGENDAIRE ! », pile de dos.
- Vérifié à la main dans le navigateur : achat d'un booster rare puis ouverture carte par carte (photos).
- Vérifications : 430 tests, types, construction, 21 captures sans problème signalé.

### Diffère encore de la maquette
- Pas d'« offre du jour » (−20 %) ni de « cartes du jour » à 30 et 80 pièces : ces prix n'existent pas dans la configuration du jeu (règle : ne pas inventer de prix). La boutique garde ses boosters, ses Champions du Monde et les transferts.
- Les transferts restent dans Social, comme avant.

### Questions pour Corentin
- Veux-tu une « offre du jour » (quel booster, quelle réduction ?) et des « cartes du jour » à acheter à l'unité (quels prix par rareté ?) ? La maquette propose −20 % sur le booster épique (63 → 50) et des cartes à 30 (commune) et 80 pièces (rare).

## Étape 6 : club, social, histoire, quêtes, tournois, saison, classement

### Plan
- Éléments communs partout (panneaux sombres bordés, rubans, boutons en volume, icônes), et pour chaque écran le changement le plus visible de la maquette :
  - Mode histoire : Darius en médaillon avec sa bulle (le guide de la quête en cours) ; route verticale des quêtes reliées par un trait, principales dorées, secondaires bleues, quête en cours surlignée en orange.
  - Quêtes du jour : calendrier de la récompense sur 7 jours en haut (lecture seule, le bouton « Récupérer » reste sur l'accueil) ; quêtes en panneaux avec barre, récompense, changer (5 pièces), bonus des 3.
  - Tournois : podium en tuiles or / argent / bronze avec icônes médaille et pièce.
  - Saison sportive : la route des paliers se lit de bas en haut, le dernier palier (Les Jeux) en or.
  - Classement : échelle des 6 divisions en blasons de métal (division actuelle mise en avant), onglet actif en jaune, ligne du joueur surlignée.
  - Mon Club : place libre qui pulse ; Social : amis et offres du marchand en lignes claires.
- Aucune donnée ni règle ne change.

### Fait (étape 6)
- `progression.ts` (Darius, `calendrierSemaine()`, routes `route-histoire` et `route-saison`), `tournois.ts` (tuiles du podium), `classement.ts` (échelle des divisions), styles de l'étape 6 dans `style.css`.
- Vérifications : 430 tests, types, construction, 21 captures sans problème signalé ; photos de Mon Club, Mode histoire, Quêtes du jour, Tournois et Classement comparées à la maquette.

### Diffère encore de la maquette
- Mon Club : pas encore de blason dessiné ni de « paliers du club en route verticale » ; le blason reste le bouclier chiffré actuel.
- Social : les amis n'ont pas encore les boutons « Défier » et « Transfert » sur leur ligne (les transferts restent dans leur bloc).
- Tournois : pas de « double tableau illustré » ; le tableau des matchs garde sa présentation en listes.
- Classement : les filtres Monde / Pays / Amis gardent leurs boutons actuels (ils ne s'affichent qu'avec un compte).

## Étape 7 : règles, tutoriel, compte et passe finale

### Plan
- Règles : 3 panneaux inclinés (gagne 2 périodes sur 3, choisis en secret, gère ton endurance), schéma « Qui bat qui » (les 4 familles en pastilles, flèches ; le contre qui prend l'attaque en pointillé violet), tiré mot pour mot des règles actuelles ; toutes les règles détaillées gardées dans un accordéon.
- Tutoriel : Darius en bulle de dialogue, points de progression, bouton SUIVANT.
- Compte (écran « Mon profil ») : statistiques en tuiles, encadré de sauvegarde, réglages (son et vibrations, notifications), langue, version, contact.
- Passe finale : captures de tous les écrans, zones à toucher d'au moins 44 px, poids des images, aucune image cassée, mode développeur et outils de test présents.

### Fait (étape 7)
- `tutoriel.ts` : `resumeRegles()` (panneaux et schéma), Darius dans le tutoriel ; `profil.ts` : bloc Réglages (son, notifications, langue, version, contact = « Donner mon avis ») ; statistiques en tuiles.
- Passe finale : un audit automatique sur 19 écrans (pseudo Coco) a trouvé une centaine de zones à toucher trop petites (boutons « lien », pastilles de tri, en-têtes d'accordéon, petits boutons de fusion, barre du haut de l'accueil) : toutes portées à 44 px. Il reste un seul lien dans une phrase (« Voir la division Challenge », 41 px), laissé tel quel. Aucune image cassée, aucune erreur dans la console. Images de l'interface : 1,7 Mo au total, la plus lourde 145 Ko (cadre Champion du Monde).
- Mode développeur (`?dev`), bonus Coco et « Passer le combat et gagner (test) » vérifiés dans le navigateur.
- Version 0.35.0 avec « Quoi de neuf » (4 lignes), cahier des charges mis à jour (section Style graphique).
- Vérifications : 430 tests, types, construction, cahier, 21 captures sans problème signalé.

### Diffère encore de la maquette
- Compte : pas de vrais « interrupteurs » à bascule ; chaque réglage ouvre sa fenêtre actuelle (son, notifications), qui contient déjà ses cases à cocher.
- Tutoriel : pas de visuel propre à chaque étape (le texte de chaque écran reste celui du tutoriel actuel).
- Langue : seulement « Français » (la traduction est un autre chantier, point 9).

## Bilan de la série (étapes 2 à 7)
- Les 6 étapes sont faites, chacune dans son commit, sur la branche `refonte-visuelle` (pas fusionnée dans main).
- Moteur intact : aucun fichier de `src/moteur/` ni aucun test du moteur modifié ; 430 tests réussis à chaque étape.
- Questions en attente (détail dans chaque étape ci-dessus) :
  1. Styles de carte du Champion du Monde : un cadre peint par style, ou l'emblème suffit ?
  2. LUTTER : ouvrir le choix du mode (actuel) ou lancer directement la Carrière ?
  3. Bannière du joueur sur l'accueil : profil (actuel) ou classement (maquette) ?
  4. Image peinte de l'arbitre qui lance la période ?
  5. Boutique : « offre du jour » et « cartes du jour » (quels prix ?) ?

## Après la série : réponses de Corentin (29/11/2026)
1. Styles du Champion du Monde : le cadre reste le même ; il faut des tampons et des éléments de style à produire dans ChatGPT → prompts dans `PROMPTS-COMPLEMENTS.md` (section 1). À brancher quand les images arriveront.
2. Carrière : bouton rond sur l'accueil, comme la Saison sportive (icône ceinture en attendant l'icône dédiée, prompt section 2) ; le ticket violet est retiré. LUTTER ouvre l'écran Combat (Entraînement, en ligne…) ; la Carrière y reste aussi, par prudence.
3. Bannière du joueur : ouvre le classement, comme la maquette ; le profil s'ouvre par le blason du niveau de compte (en haut à gauche).
4. Arbitre du début de période : prompt dans `PROMPTS-COMPLEMENTS.md` (section 3).
5. Boutique : offre du jour (booster tiré selon le jour, −20 %, une fois par jour) et 3 cartes du jour (commune 15, rare 40, épique 100 pièces, une fois chacune par jour). Chiffres dans `REGLES.economie`, logique dans `src/page/club.ts`, 4 tests (`tests/boutique-du-jour.test.ts`), ajouté au « Quoi de neuf » de la 0.35.0.

## Styles du Champion du Monde : images peintes (29/11/2026)
- Corentin a généré les 8 images (tampon + coins) pour Or massif, Nuit étoilée, Couleurs de la nation et Panthéon (prompts : PROMPTS-COMPLEMENTS.md, originaux dans complements/).
- Le cadre Champion du Monde ne change pas : les coins se posent sur le haut du cadre, le tampon en bas à droite de l'illustration. L'ancien emblème dessiné en code est retiré.
- « Couleurs de la nation » : l'image peinte reste visible et le jeu pose dessus la couleur de la nation de la carte (mélange « couleur », le relief est gardé).
- Icône Carrière (29/11/2026) : globe à fanions et ceinture, générée par Corentin, remplace la ceinture sur le bouton rond Carrière de l'accueil (public/ui/icones/carriere.webp).
- Arbitre du début de période (29/11/2026) : deux images peintes de Corentin (sifflet, main rouge levée / main bleue levée) remplacent le dessin en code ; main rouge aux périodes impaires, bleue aux paires ; arbitre à gauche, texte à droite pour tenir dans la case du combat. L'étape 6 des images complémentaires est terminée.

---

# Refonte visuelle 2 : terminer les écarts avec la maquette (06/12/2026)

Série demandée par Corentin le 06/12/2026, sur la branche `refonte-visuelle-2` (créée depuis main 0.120.1, 899 tests réussis). Mêmes règles que la première série : étapes enchaînées sans accord intermédiaire, moteur (`src/moteur/`) et ses tests intacts, mode développeur, bonus Coco et « Passer le combat » gardés, une question au lieu de deviner. À la fin : branche poussée sans fusion dans main, résultat transmis aux autres sessions Claude du projet pour l'intégration.

Pour reprendre après une interruption : lire cette partie du journal, regarder la dernière étape notée « faite », continuer à la suivante.

Point de départ des photos (`npm run captures` sur main) : les seuls problèmes signalés viennent de l'environnement de test (les serveurs en ligne, Firebase, ne sont pas joignables depuis la machine de Claude : « ERR_TUNNEL_CONNECTION_FAILED ») et de la photo du combat (« aucun bouton Lutter avec… », le script ne connaît pas encore le bouton « Combattre avec… » de l'entraînement). Ce sont eux que l'étape 7 corrige ou écarte ; aucun autre problème ne doit apparaître.

## Les écarts à terminer (relevés dans la première série)
1. Tutoriel : un visuel propre à chaque étape.
2. Compte : de vrais interrupteurs à bascule pour les réglages.
3. Mon Club : blason peint et paliers du club en route verticale.
4. Social : boutons « Défier » et « Transfert » sur la ligne de chaque ami.
5. Tournois : double tableau illustré.
6. Combat : la carte d'action choisie se soulève ; flash blanc pour le tombé.
7. Passe finale : photos de tous les écrans (et photo du combat réparée), tailles de toucher, images.

## Étape 1 (série 2) : le tutoriel, un visuel par étape

### Plan
- Écran 1 « Bienvenue, Coach ! » : Lukas Müller (le lutteur du combat express) en trois cartes mini, rare, épique et légendaire, en éventail ; le médaillon de chaque carte montre sa puissance qui monte (51, 57, 70). Aucun nouveau texte.
- Écran 2 « Le combat » : il a déjà son visuel (le schéma des 4 familles).
- Juste avant « Jouer le combat express » : les deux lutteurs du combat face à face (Lukas Müller liseré rouge, Logan Steelvern liseré bleu) avec l'icône VS.

### Fait (étape 1)
- `visuelTuto()` dans `src/page/ecrans/tutoriel.ts`, styles `.tuto-visuel` / `.tv-*` en fin de `style.css` ; les cartes arrivent en glissant (pas d'animation si le téléphone demande de réduire les animations).
- Vérifications : 1 023 tests réussis, types, construction, 31 photos : aucun problème nouveau (seulement les deux du point de départ).

### Diffère encore de la maquette
- La maquette met le titre et le texte dans la bulle de Darius ; le jeu garde la bulle courte de Darius et le panneau de texte en dessous (texte du tutoriel inchangé).
- La maquette montre trois lutteurs différents (commune, épique, légendaire) ; j'ai pris le même lutteur à trois raretés, ce qui montre mieux la fusion et utilise le lutteur du combat express (Lukas Müller n'a pas d'image en commune).

## Étape 2 (série 2) : le compte, réglages en interrupteurs

### Plan
- Écran « Mon profil » (`#profil`), bloc Réglages : Son, Vibrations et Conseils de Darius deviennent de vrais interrupteurs à bascule (vert = activé), qui s'appliquent d'un toucher. Le volume et le bouton « Essayer » restent dans leur fenêtre (ligne « Volume et essai du son › »). Notifications garde sa fenêtre (il faut l'autorisation du téléphone).
- « Invitations au combat classé » : la case à cocher devient un interrupteur.
- Langue, version, aide et contact : inchangés.

### Fait (étape 2)
- `bascule()` et `basculer()` dans `src/page/ecrans/profil.ts` (boutons `role="switch"`, lisibles par les lecteurs d'écran) ; styles `i.bascule` en fin de `style.css`.
- La ligne Vibrations n'apparaît que si le téléphone sait vibrer (pas sur iPhone), comme dans la fenêtre du son.
- Vérifications : 1 023 tests réussis, types, construction, 31 photos : aucun problème nouveau. Essayé dans le navigateur : toucher « Son » coupe le son, et la fenêtre du son l'affiche bien coupé.

### Diffère encore de la maquette
- Langue : la maquette affiche « English · bientôt » ; je ne l'ai pas ajouté (ce serait annoncer une traduction).
- L'encadré de sauvegarde garde ses boutons actuels (« Créer un compte », « J'ai déjà un compte… ») au lieu de « Avec Google » / « Avec mon e-mail » : la fenêtre de compte propose déjà les deux.

### Questions pour Corentin
- Afficher « English · bientôt » à côté de « Français » ? (seulement si la traduction est vraiment prévue)

## Étape 3 (série 2) : Mon Club, blason peint et paliers du club

### Plan
- Le bouclier doré dessiné en code est remplacé par le blason peint du club (`ui/icones/club.webp`) avec le niveau écrit dessus.
- Nouvelle section « Paliers du club » (ruban or), en route verticale qui se lit de bas en haut, comme la Saison sportive : Tournoi par équipe (niveau 5), 1 booster rare par niveau (6 à 10), Saison sportive et toutes les places (niveau 10), Niveau maximum (50, puissance du pôle). Palier atteint en vert ✓, palier en cours en orange, les suivants grisés, le dernier en or. Tous les chiffres viennent de `REGLES.club` (rien d'écrit en dur).
- Le texte « Mes lutteurs » et les places ne changent pas.

### Fait (étape 3)
- `paliersClub()` dans `src/page/ecrans/club.ts` ; styles `.club-blason .cb-ecu`, `.paliers-club` en fin de `style.css` (réutilise la route de la Saison sportive).
- Vérifié avec deux joueurs de test : niveau 7 (palier « booster rare » en cours) et niveau 16.
- Vérifications : 1 023 tests réussis, types, construction, 31 photos : aucun problème nouveau.

### Diffère encore de la maquette
- La maquette met les paliers à la place du long texte « Mes lutteurs » ; j'ai gardé ce texte (c'est un texte de jeu), les paliers le répètent en plus visuel.
- Pas de nom de club personnalisé (« Club de Coco ») dans le cadre du niveau : le titre de l'écran le dit déjà.

### Questions pour Corentin
- Maintenant que les paliers sont en route, veux-tu raccourcir le paragraphe « Mes lutteurs » (par exemple : « Une place par niveau. Le lutteur reste utilisable partout : c'est seulement sa place dans l'équipe. ») ?

## Étape 4 (série 2) : Social, « Défier » et « Transfert » sur la ligne de chaque ami

### Plan
- Les lignes de « Mes amis » deviennent claires (panneau bleu pâle, texte foncé), comme la maquette.
- Les petites icônes emoji (⚔️ 🔄 👤 💬) deviennent des boutons en volume : « Défier » orange (icône VS) et « Transfert » bleu (icône collection) sur toute la largeur, puis profil et message en petits boutons ronds (icônes peintes, point rouge si message non lu). La pastille 🟢/🟠 devient un point de couleur.
- Aucune règle ne change : les boutons apparaissent dans les mêmes cas qu'avant (ami mutuel, libre en ligne ; `actionsAmi` dans functions/src/amis-regles.ts).

### Fait (étape 4)
- `src/page/ecrans/amis-en-ligne.ts` (contenu des boutons) et styles `.mes-amis …`, `.ia-*`, `.ami-statut` en fin de `style.css`.
- Vérifié avec un joueur de test qui a deux amis. Les boutons n'apparaissent qu'avec la connexion en ligne (Firebase), impossible à joindre depuis la machine de Claude : je les ai posés à la main dans la page pour vérifier leur rendu (photo). À revérifier sur un vrai téléphone avec un ami en ligne.
- Vérifications : 1 023 tests réussis, types, construction, 31 photos : aucun problème nouveau.

### Diffère encore de la maquette
- La maquette montre « Défier » et « Transfert » pour tous les amis ; le jeu ne les montre que si l'ami est en ligne et libre (sinon ils ne marcheraient pas).
- « Marchand du jour » et parrainage : déjà refaits à la première série, inchangés.

## Étape 5 (série 2) : Tournois, le double tableau illustré

### Plan
- Dans le bloc « Tournoi individuel », un petit schéma « Double tableau » comme la maquette : le tableau principal (ton lutteur en rouge, les autres en bleu) qui monte vers la finale dorée et la ceinture peinte (`ui/icones/ceinture.webp`), le tableau des perdants en dessous, et la phrase de l'aide du tournoi (« Tu avances tant que tu gagnes… »).
- Le tableau des matchs pendant un tournoi garde sa présentation (listes).

### Fait (étape 5)
- `schemaDoubleTableau()` dans `src/page/ecrans/tournois.ts`, styles `.double-tableau`, `.dt-*` en fin de `style.css` (dessiné en code, aucune image nouvelle).
- Vérifications : 1 023 tests réussis, types, construction, 31 photos : aucun problème nouveau.

### Diffère encore de la maquette
- La maquette ne garde que deux boutons (« S'inscrire · 5 » et « En ligne · bientôt ») ; le jeu garde ses boutons actuels (contre l'ordinateur, Tournoi de Noël en ligne, tutoriel) et ses tuiles du podium.
- Le tableau des matchs d'un tournoi en cours n'est pas encore dessiné en arbre (il reste en listes) : c'est un plus gros chantier, à faire seulement si tu le veux.

### Questions pour Corentin
- Veux-tu aussi le tableau des matchs d'un tournoi en cours dessiné en arbre (comme un vrai tableau de compétition) ?

## Étape 6 (série 2) : le combat, carte d'action qui se soulève et flash du tombé

### Plan
- Carte d'action : sous le doigt, elle se soulève nettement (plus haut qu'avant, légèrement agrandie) avec une lueur dorée.
- Tombé : un flash blanc très court sur tout l'écran, en plus du son, de la vibration, de la secousse et du « TOMBÉ ! » à l'encre. Rien si le téléphone demande de réduire les animations.
- Photo du combat réparée dans `npm run captures` : avec la carte Personnage, « Combattre avec… » lance le combat tout de suite (il n'y a plus de « Lutter avec… » à toucher).

### Fait (étape 6)
- `flashTombe()` dans `src/page/ecrans/combat.ts` (appelée par `reagirAuTour` au tombé) ; styles `.flash-tombe` et le soulèvement des actions en fin de `style.css`.
- `scripts/captures.mjs` : la série de photos contient de nouveau le combat (début, après un tour, fin, résultats) : 34 photos au lieu de 31.
- Aucune règle touchée : rien dans `src/moteur/` ni dans les tests.
- Vérifications : 1 023 tests réussis, types, construction, 34 photos : il ne reste que les erreurs de réseau de la machine de Claude.

### Diffère encore de la maquette
- J'avais essayé de garder la carte soulevée pendant la question « Activer l'action spéciale ? », mais cette fenêtre recouvre les actions : on ne la voyait pas, j'ai retiré cet essai. La carte se soulève donc seulement pendant qu'on la touche (le choix lance le tour aussitôt, comme avant).

## Étape 7 (série 2) : passe finale

### Plan
- Fusionner main (0.120.2) dans la branche, tout revérifier.
- Tailles de toucher des écrans touchés (profil, club, social, tournois, tutoriel), poids des images, erreurs de la console, mode développeur et outils de test.

### Fait (étape 7)
- main fusionnée dans `refonte-visuelle-2` (aucun conflit) ; 1 025 tests réussis après la fusion.
- Audit des zones à toucher sur les 5 écrans touchés : tout fait au moins 44 px, sauf le bouton rond « ? » de l'aide des tournois (34 px, il existait avant cette série) : son dessin ne change pas, mais il se touche maintenant sur 44 px (zone invisible autour).
- Images : aucune image nouvelle dans cette série (tout est dessiné en code ou reprend les icônes déjà en ligne).
- Console : les seules erreurs sont celles du réseau de la machine de Claude (les serveurs en ligne ne sont pas joignables d'ici) ; aucune erreur du jeu.
- Mode développeur, bonus Coco et « Passer le combat et gagner (test) » : code non touché (`data-passer-combat` toujours là).
- Moteur : aucun fichier de `src/moteur/` ni des tests modifié par cette série.
- Vérifications : tests, types, construction, 34 photos.

## Bilan de la série 2
- 7 étapes faites, chacune dans son commit, sur la branche `refonte-visuelle-2` (pas fusionnée dans main).
- Fichiers touchés : `src/page/ecrans/` (tutoriel, profil, club, amis-en-ligne, tournois, combat), `src/page/style.css` (styles ajoutés à la fin, marqués « Refonte 2 »), `scripts/captures.mjs`, ce journal.
- Pas de changement de version ni de « Quoi de neuf » : à faire au moment de l'intégration dans main (pour éviter un conflit de numéro avec les autres sessions).
- Questions en attente :
  1. Compte : afficher « English · bientôt » à côté de « Français » ?
  2. Mon Club : raccourcir le paragraphe « Mes lutteurs » maintenant que les paliers sont en route ?
  3. Tournois : dessiner aussi en arbre le tableau des matchs d'un tournoi en cours ?
- À vérifier sur un vrai téléphone : les boutons « Défier » / « Transfert » d'un ami en ligne (impossible à voir depuis la machine de Claude, sans accès aux serveurs en ligne).

## Réponses de Corentin (06/12/2026) : oui aux trois questions

### Fait
1. Compte : « English · bientôt » apparaît à côté de « Français » (pastille grise ; Français en jaune, c'est la langue choisie). Rien n'est branché : la traduction reste à faire.
2. Mon Club : le paragraphe « Mes lutteurs » est raccourci à « Une place par niveau. Le lutteur reste utilisable partout : c'est seulement sa place dans l'équipe. » Le reste (tournoi par équipe, boosters, saison, niveau maximum) est dans les paliers du club.
3. Tournois : le tableau principal d'un tournoi individuel en cours est dessiné en arbre, avec une colonne par tour, du 1er tour à gauche jusqu'à la ceinture. On le fait glisser de côté sur téléphone. Ton lutteur est en rouge, le prochain combat est entouré en orange, le vainqueur de chaque match a un trait doré, le perdant est grisé. `arbreTableau()` dans `src/page/ecrans/tournois.ts`, styles `.arbre-tableau` / `.at-*`. Le tableau des perdants et les finales restent en listes (le tableau des perdants a des croisements qui ne se lisent pas bien en arbre sur un petit écran).
- Vérifié avec un tournoi de 13 lutteurs (3 exemptés).
- Vérifications : 1 025 tests réussis, types, construction, 34 photos : aucun problème nouveau.
