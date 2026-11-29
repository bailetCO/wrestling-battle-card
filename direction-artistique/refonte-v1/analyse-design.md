# Wrestling Battle Card : analyse experte du design (version 0.32, 28/11/2026)

Analyse faite sur les vrais écrans du jeu, capturés au format iPhone 13 (accueil, menu, combat, collection, fusion, tournois, club, social, histoire, quêtes, règles, tutoriel, combat entre amis, fin de combat). Les illustrations des lutteurs sont considérées comme verrouillées : on juge tout ce qui les entoure.

## Le diagnostic en une phrase
Aujourd'hui le jeu ressemble à une application web bien rangée, pas encore à un jeu. Les illustrations sont de niveau « jeu premium » (peinture semi-réaliste, lumière de cinéma, ambiance de salle de lutte), mais l'interface autour est plate, faite de rectangles bleu marine identiques, de boutons orange et de beaucoup de texte. Les illustrations sont la plus grande force du jeu, et l'interface les étouffe.

## Notes par domaine (sur 10)
| Domaine | Note | En bref |
|---|---|---|
| Lisibilité et technique (téléphone, accessibilité) | 7 | Solide : rien ne déborde, contrastes corrects, police intégrée |
| Idée de départ de la charte (tapis, coins rouge/bleu) | 7 | Excellente idée, mal exploitée |
| Code couleur des actions | 7 | Clair et utile (attaque, défense, contre, feinte) |
| Cartes à collectionner | 4 | Fiche technique plutôt qu'objet de collection |
| Écran de combat | 3 | Le cœur du jeu est le moins spectaculaire |
| Accueil et menu | 4 | Tableau de bord, le bouton « Jouer » est caché en bas |
| Cohérence avec les illustrations | 3 | Deux mondes visuels qui ne se parlent pas |
| Récompenses et boosters (le « plaisir d'ouvrir ») | 3 | Paquets en simples rectangles, aucune mise en scène |
| Icônes | 3 | Mélange d'emojis et de pictos au trait |

## Ce qui marche (à garder)
1. **La charte « tapis de lutte »** : fond bleu du tapis, coin rouge (toi) et coin bleu (adversaire), orange de la zone de passivité pour le spécial. C'est une idée forte et propre à la lutte olympique, aucun autre jeu de cartes ne l'a.
2. **Les 4 couleurs d'actions** (attaque orange, défense verte, contre violet, feinte jaune) et le schéma « Qui bat qui » : c'est la base d'un langage visuel de jeu.
3. **Les onomatopées** (« BLOQUÉ ! », « PLUS FRAIS ! ») : bonne intuition de « juice », à restyler.
4. **Le reflet animé des cartes rares** : bon début pour montrer la rareté.
5. **La police condensée des titres** : sportive, lisible ; à garder pour l'interface.
6. **La construction mobile** : tout tient sur téléphone, rien ne dépasse.

## Les 10 problèmes principaux

### 1. Deux styles qui se contredisent
Les illustrations sont semi-réalistes, peintes et sombres ; l'interface est plate, façon site web ; la fin de combat montre des bonshommes dessinés en code (arbitre en bâtons) ; les onomatopées sont de style BD. Le joueur ne sait pas dans quel univers il est. **Il faut choisir une direction unique qui part des illustrations**, puisqu'elles sont verrouillées.

### 2. Trop de texte, pas assez d'images
Presque chaque écran commence par un paragraphe de règles (Fusion : 15 lignes ; Collection, Carrière, Combat : idem). Les bons jeux montrent au lieu d'expliquer : un visuel, un chiffre, une icône, et le détail dans un bouton « i » ou un appui long.

### 3. Pas de hiérarchie : tout se ressemble
Même bloc arrondi bleu marine, même bouton orange partout. L'écran Quêtes du jour a 5 boutons orange de même poids. Le joueur ne voit pas ce qui compte. Il faut 3 niveaux : une action principale par écran (gros, brillant, animé), des actions secondaires (contour), des liens discrets.

### 4. L'accueil est un tableau de bord, pas un « lobby »
Le menu commence par le profil, des compteurs « 0 médaille / 0 $ » en grosses boîtes, puis la récompense du jour, puis les quêtes. Les deux grandes portes du jeu (Combat, Collection) n'arrivent qu'après défilement. Dans Clash Royale, Marvel Snap ou EA FC, on voit en un coup d'œil : la monnaie en petit en haut, un héros ou une carte en grand au centre, et un énorme bouton JOUER en bas.

### 5. La carte est une fiche technique, pas un objet de collection
Sur une carte : nom, illustration petite et à l'horizontale (environ un tiers de la hauteur), barres de stats, 4 actions, 5 pastilles de déblocage, le texte du spécial, puis 3 boutons à l'intérieur même de la carte. On mélange **la carte** (ce qu'on collectionne, ce qu'on admire) et **la fiche** (ce qu'on règle). Il faut séparer :
- **Face de carte** : format portrait, illustration sur 60 à 70 % de la surface, cadre selon la rareté, bandeau de nom, drapeau, 2 ou 3 chiffres clés en badges, pierre de rareté.
- **Fiche détaillée** : s'ouvre en touchant la carte ; stats, actions, déblocages, boutons.

### 6. La rareté se voit à peine
Une commune et une rare ne diffèrent que par la couleur d'une bordure de 5 pixels et des petits losanges. Or la rareté est le moteur de l'envie dans un jeu de cartes. Il faut une montée nette : commune (matière mate, acier), rare (argent, reflet), épique (violet, reflet animé, petites particules), légendaire (or, lumière, particules), Champion du Monde (holographique, illustration en pleine carte, unique). Cela colle à ta décision : un cadre commun par rareté, la rareté dans une étiquette en bas, seule l'illustration change.

### 7. L'écran de combat est le moins spectaculaire du jeu
C'est le cœur du jeu, et c'est un panneau beige avec du texte et deux petites vignettes. Pas de tapis, pas de lumière, les illustrations sont minuscules, les 4 actions sont des boutons de liste. Pistes :
- Fond : le vrai tapis vu de dessus (cercle central, zone orange de passivité), éclairé comme une finale.
- Tableau de marque façon diffusion olympique (rouge / bleu, chrono des tours, périodes).
- Écran « VS » d'entrée avec les deux illustrations en grand.
- Les 4 actions en **cartes d'action** dans la main (couleur de famille, icône, coût en endurance dans une gemme) ; révélation simultanée avec retournement.
- Onomatopées et effets d'impact dans le style choisi (pinceau, éclats, lignes de vitesse).

### 8. Les icônes : emojis mélangés à des pictos
🎁 💵 🔒 🏅 👤 ✉️ 📱 côtoient des icônes au trait. Les emojis changent d'aspect selon le téléphone et font « bricolé ». Il faut un jeu d'icônes maison (médaille, monnaie, booster, cadenas, quête, club, tournoi, ami, etc.) dans un seul style. Le « $ » comme monnaie est aussi à repenser (une pièce ou un jeton au nom du jeu).

### 9. Les boosters et récompenses ne font pas rêver
Les paquets de la boutique sont des rectangles colorés en code. Or ouvrir un booster est LE moment de plaisir d'un jeu de collection (Pokémon TCG Pocket a bâti tout son succès dessus). Il faut : des paquets illustrés (un par type), une animation d'ouverture, une révélation carte par carte avec éclat selon la rareté.

### 10. Les écrans vides ou fermés sont des murs de texte
Mon Club, Saison sportive, Récompenses : un cadenas et un paragraphe. C'est l'occasion de donner envie : une image floutée de ce qui attend, une barre de progression visuelle, une récompense montrée.

Petit point technique : quand une image ne charge pas, le texte « Portrait de… » s'affiche à la place (vu dans Fusion et Collection). Il faut une silhouette de secours.

## Direction proposée : « Finale olympique en prime time »
Partir des illustrations et les prolonger dans l'interface :
- **Ambiance** : arène sombre, projecteurs, tapis bleu éclairé au centre ; profondeur (dégradés, vignettage, lumière), plus de plats.
- **Matières** : métal brossé, foil, tissu de maillot ; les cartes sont des objets physiques qui brillent.
- **Couleurs** : rouge et bleu des coins comme couleurs système (toi / adversaire), orange de la zone de passivité comme couleur d'accent et de spécial, or réservé aux légendaires et aux victoires. Le bleu marine actuel devient plus profond et presque noir pour faire ressortir les illustrations.
- **Typographie** : une police d'affichage athlétique plus marquée pour les titres et les scores (à choisir), Roboto Condensed gardée pour l'interface.
- **Effets** : les onomatopées passent d'un style BD à un style « impact de diffusion sportive ».

**Décision (28/11) : réaliste, avec une petite touche manga sur les gros moments.**
- Base réaliste partout : interface, cartes, écran de combat, tableau de marque façon diffusion télé.
- Touche manga réservée aux moments forts, pour qu'elle garde son impact : tombé, attaque spéciale, combo terminé, grosse prise (4 ou 5 points), victoire ou défaite, carte légendaire ou Champion du Monde au booster.
- Forme de la touche manga : lignes de vitesse, éclats d'impact, onomatopée à l'encre ou au pinceau, flash et léger tremblement d'écran ; durée courte (moins d'une seconde), puis retour au réalisme.
- Actions ordinaires (points simples, défense, feinte) : effets sobres de diffusion sportive (bandeau, chiffre qui s'envole, couleur de la famille d'action).

## Ce qu'il faut demander à ChatGPT, et ce qu'il faut garder en code
**ChatGPT (images)** : logo, cadres de carte par rareté (sans texte), dos de carte, paquets de boosters, fonds (arène, tapis vu de dessus, collection, boutique), jeu d'icônes, monnaie, médailles et badges de division, éléments d'écran VS, illustrations d'écrans fermés, scènes de victoire et de défaite.
**Code (Claude)** : boutons, barres, textes, chiffres, mise en page, animations. Raison : ChatGPT écrit mal le texte dans les images, ne respecte pas les dimensions exactes, et une interface en code reste légère, nette sur tous les écrans et traduisible plus tard.
Règles de production : fonds transparents (PNG), aucun texte dans les images, mêmes réglages de lumière et de palette dans tous les prompts, une « fiche de style » commune collée au début de chaque prompt.

## Ordre de travail conseillé
1. Références et fiche de style (direction, palette, matières, police).
2. La carte : face de carte + 5 cadres de rareté + dos.
3. L'écran de combat.
4. L'accueil (lobby).
5. Boosters et ouverture.
6. Icônes, monnaie, badges.
7. Écrans secondaires (collection, boutique, club, fin de combat).

## Références à étudier en priorité
- **Marvel Snap** : rareté et effets des cartes, plaisir tactile.
- **EA FC Ultimate Team** : cartes sportives par niveau (bronze, argent, or), habillage télé.
- **Pokémon TCG Pocket** : ouverture de boosters, cartes holographiques.
- **Clash Royale** : accueil et bouton Jouer.
- **WWE SuperCard** : seul gros jeu de cartes de lutte (catch), à regarder pour ce qu'il faut faire et éviter.
- **NBA 2K MyTEAM** : cartes de sportifs réalistes et mise en scène.
- **Hearthstone** : matières, plateau de jeu vivant.

## Références analysées (28/11) : EA FC Companion, Marvel Snap, Pokémon TCG Pocket
### EA FC (le plus proche de notre ton)
- Fond bleu nuit / sarcelle avec lumière douce en voile : premium, calme, fait ressortir les cartes. Évolution naturelle de notre bleu tapis.
- Rareté = matière (bronze, argent, or), lisible même en miniature. Carte spéciale noir et or à silhouette découpée pour le plus haut niveau.
- Note globale en gros en haut à gauche, drapeau en bas : on lit la carte en une seconde, même minuscule (écran équipe).
- Barre de monnaies petite, en haut à droite, avec pièce maison. Listes : vignette de carte à gauche, infos à droite, chevron.
- Paquets en métal brillant gravé du logo, une matière par type.
### Marvel Snap (le « juice »)
- Badges en coin (coût en cercle bleu, puissance en hexagone orange).
- Combat : avatars des deux joueurs en cartouches inclinés en haut, compteur de tour au centre dans un emblème, carte jouée agrandie avec traînée lumineuse.
- Règles expliquées en 3 panneaux courts inclinés, pas en paragraphes.
- Cadres débloquables (« Border unlock ») : progression cosmétique d'une même carte.
- Decks en boîtes 3D sur socle lumineux ; collection en grille de cartes pleines.
- À éviter : violet cosmique saturé et style comics, trop loin de nos illustrations.
### Pokémon TCG Pocket (le plaisir de collection)
- Interface claire presque invisible : la carte est la seule chose colorée.
- Boosters illustrés (personnage + nom de série), aperçu des cartes possibles, lien « chances d'obtention ».
- Cartes holographiques qui s'inclinent en 3D avec reflets et étincelles.
- Plateau de combat circulaire vu de dessus, carte active au centre : très proche de notre idée de tapis vu de dessus.
- Barre de navigation en bas (5 icônes) ; vitrine de cartes favorites sur le profil.
- À éviter : pastel clair, contraire à notre ambiance d'arène.
### Ce qu'on retient pour Wrestling Battle Card
1. Fond : voile lumineux sombre façon EA FC, adapté à l'arène (bleu tapis + projecteurs).
2. Carte : lecture EA FC (puissance ⚡ en gros en haut à gauche, drapeau, rareté en bas) + badges en coin façon Snap + reflet holographique incliné façon Pocket (déjà amorcé dans le code).
3. Rareté par matière : acier, argent, violet, or, puis noir et or pour Champion du Monde ; niveaux de fusion = cadres débloqués façon Snap.
4. Combat : tapis circulaire vu de dessus (Pocket), cartouches rouge / bleu inclinés en haut et emblème du tour au centre (Snap).
5. Boosters : paquets illustrés (Pocket) en matière de rareté (EA FC), avec chances d'obtention.
6. Navigation : barre d'onglets en bas (Pocket), monnaies en petit en haut à droite (EA FC).
7. Règles et tutoriels : panneaux courts et visuels (Snap).

## Référence analysée (28/11) : Clash Royale (DA appréciée par l'utilisateur)
- Accueil : arène en diorama 3D éclairée au centre, énorme bouton « Combat » jaune en bas, barre d'onglets à 5 icônes (onglet actif agrandi et titré), barre de 3 monnaies avec « + », boutons ronds sur les côtés avec minuteurs, bannière joueur (nom + trophées).
- Boutons épais en volume : face claire, tranche foncée, texte blanc cerné de noir, petit reflet. Code couleur : jaune = action principale, bleu = secondaire, vert = social / positif, violet = événement.
- Titres en bandeaux et banderoles (avec bouton « i »), parchemin pour les sections spéciales ; fonds texturés en losanges, une couleur par rubrique (boutique sarcelle, cosmétiques violet, collection bleu).
- Cartes : la forme du cadre change avec la rareté (rectangle, liseré orange, lueur violette, hexagone légendaire), badge de coût en haut à gauche, bandeau « Niveau » en bas, barre de progression sous la carte avec flèche verte quand l'amélioration est possible.
- Boutique : offres où le personnage déborde du cadre, minuteurs « Fin dans », cadeau gratuit mis en avant ; paquets de monnaie en objets de plus en plus gros (sac, seau, baril, charrette, tas) ; mascotte « Négociant » avec accessoires.
- Pastilles rouges de notification, point vert « en ligne », listes sociales claires avec avatar, blason de clan, trophées.
### Décision de direction (hybride)
On prend la structure et la « sensation de jeu » de Clash Royale (volumes, boutons épais, bandeaux, onglets, lisibilité, progression visible) mais pas son rendu cartoon : matières et lumière semi-réalistes, palette d'arène sombre, pour rester cohérent avec les illustrations verrouillées.
Correspondances directes : barre de progression sous la carte = fusion (flèche verte quand une fusion est possible) ; paquets de monnaie en objets sportifs (sac de sport, etc.) ; Darius ou Cocoach en mascotte de boutique.
### Contrainte technique découverte
Les illustrations des lutteurs sont à l'horizontale (3:2, 1152 × 768, une scène par rareté). La carte reste au format portrait, mais avec une fenêtre d'illustration horizontale en haut (comme une carte Pokémon), pour ne rien couper.
