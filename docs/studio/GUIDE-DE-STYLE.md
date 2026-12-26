# Guide de style WBC : « Or & Émail »

Rendu final du jeu, choisi par Corentin le 13/12/2026 parmi trois directions artistiques.
Maquettes de référence : https://claude.ai/artifact/6NpJsbHEeoch8LSGAKQVky (onglet « 2 · Direction artistique »,
planches « 1 · Or & Émail » et « 0 · Le plan de l'écran »).

**Règle d'or** : tout nouvel écran, fenêtre ou bouton suit ce guide. Si un besoin n'est pas couvert, on l'ajoute ici
(entrée datée en bas) avant de coder, pour garder un seul fil directeur.

En une phrase : **de l'émail bleu nuit serti d'or, et un seul bouton orange qui appelle le pouce.**

**17/12/2026** : le menu principal et la navigation passent en « Prime Time » (§ 10), qui deviendra à terme le style de tout le jeu.

---

## 1. Disposition de l'écran du monde (figée)

Choix de Corentin : les boutons du bas de la maquette C, le suivi de mission de la A, la carte de la C.

| Zone | Place | Contenu |
|---|---|---|
| 1 | haut gauche, 104 × 104 | Carte de l'île (carré arrondi) + étiquette du lieu dessous |
| 2 | haut droite | Pièces (+), puis 3 boutons ronds au plus : Coffre · Montre · Menus |
| 3 | sous les zones 1-2, toute la largeur | **Une seule** mission suivie : numéro, distance, titre, but ; « +2 » déplie les autres |
| 4 | le milieu | Le monde, dégagé : noms et « ! » au-dessus des têtes, messages et bulles au centre |
| 5 | bas gauche (pouce gauche) | Sac · Quêtes, tuiles de 72 px |
| 6 | bas droite (pouce droit) | Gros bouton d'action 104 px (Parler, Combattre, Ouvrir…) + Courir 60 px + Véhicule 60 px |

Interdit : empiler plus de 3 éléments dans un coin ; poser une bulle par-dessus la mission ; un bouton sous 44 px.

**État au 13/12/2026 (audit premium, choix 5A)** : la carte ronde (haut droite) et la barre du bas (Menus · Sac · Quêtes)
sont gardées telles quelles, comme annoncé dans le diaporama de l'audit. Le reste suit le plan : en haut à gauche, le lieu,
les pièces et **le ruban de la mission** seul ; à droite, la Montre puis les raccourcis (cadeau, coffre, Noël,
championnat) en ronds sertis. Le passage complet au plan (carte à gauche, tuiles Sac · Quêtes) reste à décider avec Corentin.

**État au 14/12/2026 (choix de Corentin : « tout le plan »)** : l'écran suit maintenant le plan complet de la maquette
« Or & Émail — le monde ». Carte carrée en haut à gauche avec le nom du lieu sur une étiquette d'or ; pièces avec « + »
vert (Boutique) puis les ronds Montre · Menus (et JARVIS quand il a un conseil) ; la mission sur toute la largeur avec son
but écrit dessous ; les raccourcis (cadeau, coffre…) en colonne à droite ; tuiles Sac · Quêtes ; gros bouton orange
d'action (un seul mot : Parler, Entrer, Lutter, Ouvrir… ; `motAction`, mots dans `REGLES.orEmail.ecran.mots`), Courir à sa
gauche, Trottinette au-dessus. **On s'approche, le bouton apparaît, on appuie : la fenêtre s'ouvre** (plus de fenêtre qui
s'ouvre toute seule). La barre du bas (`barre-bas.webp`) n'est plus utilisée. Styles : `or-email.css`, § 3 bis.

## 2. Couleurs

Elles reprennent les variables déjà dans `src/page/style.css` (on garde les noms existants).

| Rôle | Valeur | Variable |
|---|---|---|
| Émail clair (haut d'un panneau) | `#1d4f96` | nouvelle : `--email-haut` |
| Émail (milieu) | `#113772` | nouvelle : `--email` |
| Émail profond (bas, contours du texte) | `#0a2250` | nouvelle : `--email-bas` |
| Fond nuit | `#08193a` | `--nuit` (existe) |
| Or clair (reflet) | `#fff3c4` | nouvelle : `--or-reflet` |
| Or | `#e8b64c` / `#f6d27a` | `--or` (existe) / nouvelle `--or-vif` |
| Or sombre (tranche, ombre dure) | `#9a6a1f` / `#7a5416` | nouvelle : `--or-tranche` |
| Action (bouton principal) | `#ffd08a` → `#f6922a` → `#d9590f` | `--orange` (existe) pour l'aplat |
| Alerte, pastille | `#e5394a` | `--rouge` (existe) |
| Gain, « + » | `#59c06c` | nouvelle : `--gain` |
| Texte | `#ffffff` sur émail ; `#dbe6f7` pour le texte secondaire | `--texte`, `--doux` |

Proportions : 70 % émail, 20 % or, 10 % orange. **L'orange est réservé à l'action principale** de l'écran (un seul bouton
orange visible à la fois) et aux rubans de victoire.

## 3. Lettres

- Police unique : **Roboto Condensed** (déjà embarquée, `src/page/polices/`), graisses 400, 700, 800.
- Titres et boutons : 800, MAJUSCULES pour les boutons et rubans, espacement + 0,04 à 0,08 em.
- Tout texte blanc posé sur le monde porte le **contour émail** (classe `.o` des maquettes : 8 ombres de 2 px en `#0a2250`
  + une ombre portée de 4 px). Jamais de texte blanc sans contour sur le décor.
- Tailles (écran 390 px) : titre d'écran 25-26 ; titre de mission 19 ; bouton principal 16-24 ; texte 13,5-14 ;
  étiquettes 11-12 (jamais en dessous de 11).

## 4. Matières (les 4 briques)

1. **Sertissage or** : un cadre de 2 à 5 px en dégradé or à 160° (`#fff3c4 → #f6d27a → #c8902e → #f6d27a → #9a6a1f`).
2. **Émail** : dégradé vertical `#1d4f96 → #113772 → #0a2250`, reflet intérieur blanc 22 % en haut, ombre intérieure
   28 % en bas.
3. **Tranche** : ombre dure sous chaque objet touchable, `0 4-6px 0 #7a5416` (le bouton « tient » sur la table),
   plus une ombre douce `0 10px 18px rgba(0,0,0,.35)`.
4. **Gemme orange** (action) : dégradé radial `#ffd08a → #f6922a → #d9590f`, reflet blanc en haut, ombre intérieure en bas.

Arrondis : 26 px (carte), 18-22 px (panneaux), 20 px (tuiles), rond pour les boutons d'action et du coin.

## 5. Composants

| Composant | Recette |
|---|---|
| Bouton rond (Coffre, Montre, Menus) | 48 px, sertissage or 3 px, cœur émail, icône peinte 26-32 px |
| Tuile (Sac, Quêtes) | 72 px, sertissage or, l'icône **dépasse du cadre** de 14 px vers le haut, étiquette émail bordée d'or à cheval sur le bas |
| Bouton d'action | 104 px, gemme orange, anneau qui pulse (1,6 s), éclat qui balaie (3,2 s), pictogramme + mot |
| Bouton d'action « Sauter » (14/12/2026) | le même gros bouton, quand rien n'est devant le joueur (dehors, à pied) : pictogramme 40 px (`public/ui/or-email/sauter.webp`, sinon un dessin en traits blancs) + « SAUTER » 14 px ; son anneau ne pulse pas (il ne signale rien de nouveau). Classe `.monde-bulle.saut` |
| Pastille | rouge `#e5394a`, bord or clair 2 px, chiffre blanc 12 px, en haut à droite (-6 px) |
| Compteur de pièces | gélule émail bordée d'or, pièce peinte qui déborde à gauche, « + » vert |
| Carte de mission | sertissage or 2 px, émail, médaillon étoile, « MISSION 1 » en or 11 px, distance en gélule orange, « +2 » |
| Mention « Publicité » (15/12/2026) | partout où une marque partenaire se montre (stand, présentoir, dialogue d'un forain, annonce, Collection, fond de chargement) : gélule émail bordée d'or 1 px, « Publicité · Nemea » en blanc 12 px, près du titre (`.mention-pub`, `src/page/stats-marques.ts`) |
| Étiquette de personnage | gélule émail bordée d'or, rond orange « ! » si quelque chose l'attend, petite flèche or dessous |
| Message (Darius…) | bandeau émail serti d'or au centre de l'écran, portrait rond serti, point rouge « non lu » |
| Écran de victoire | monde flouté et assombri, rayons or qui tournent (40 s), médaillon, **ruban orange** « MISSION ACCOMPLIE », carte de gains, bulle crème de Darius, « suite » en pointillés or, bouton CONTINUER gemme |
| Fête de mission (9A, 13/12/2026) | la fête courte de « Mission accomplie » dans le monde (`.oe-fete`, `feter()`) : voile émail, rayons qui tournent plus vite que l'écran de victoire (16 s, c'est un moment bref), médaillon, ruban orange, titre de la mission, gélule de gain ; s'en va seule après `REGLES.orEmail.fete.dureeMs` (un toucher l'abrège), puis l'appel de Darius tient lieu de bulle et de bouton. L'écran de victoire complet (ligne au-dessus) reste celui de la fin d'un combat |
| Voyage déguisé (11B, 13/12/2026) | le trajet en bateau ou en navette entre deux îles (`.oe-voyage`, `voyageDeguise()`) : l'illustration `voyage-bateau.webp` plein écran, ruban « Cap sur {lieu} », astuce de Darius dans une gélule émail ; le changement de lieu se fait caché derrière, un appui l'abrège |
| Fenêtre (règle générale) | voile nuit 75 %, panneau émail serti d'or 3 px, titre en ruban ou en or, un seul bouton gemme |
| Combat de l'arène (13/12/2026) | score « retransmission » : deux plaques d'émail coloré bordées d'or, **rouge = toi** (`#f0606e → #c8303f → #8a1626`, `--ar-rouge`), **bleu = l'adversaire** (`#6fb0ff → #2f6fd0 → #173f86`, `--ar-bleu`), score dans un écrin émail serti, périodes gagnées en gemmes d'**or (= victoire)** ; au milieu la plaque du chrono, émail nuit sertie d'or. Règle en une ligne + rond « ? » serti (le texte entier se déplie) ; détail du tour replié en gélule |
| Gros plan animé (7C) | dans la case de la technique du combat BD : court film sans son qui remplit la case (`.bd-gros-plan`, ralenti `REGLES.combatBD.grosPlans.vitesse`), dégradé sombre en bas, l'onomatopée (« BAM ! +4 ») reste devant |
| Film de fête (9C) | derrière une carte Légendaire ou Championne pendant sa lueur (`.rev-film`, sous la carte) ; rien d'autre ne change dans l'ouverture |
| Intro en navette (14B) | plein écran (`.oe-intro`) à la première visite du hall, après l'écran de chargement : film, puis ruban « Bienvenue à Saint-Barth » (texte du code), bouton « Passer » en gélule sertie en haut à droite ; fondu de sortie |
| Choix du véhicule (14/12/2026) | rester appuyé sur le bouton Véhicule (`.monde-garage`) : au-dessus du bouton, une gélule émail sertie d'or avec le titre « Choisir mon véhicule » en or 11 px, puis une rangée de ronds de 60 px (sertissage or 3 px, cœur émail, icône peinte qui déborde, nom en étiquette or dessous) ; le véhicule pris a le cœur doré. Apparition : montée de 14 px, 0,25 s ; toucher ailleurs referme |
| Stand de véhicules (14/12/2026) | un stand de foire à auvent rayé émail et blanc (Port de l'Île principale, New York) ; son présentoir montre l'icône peinte du véhicule en grand (`.mp-vehicule`, 150 px), son nom, sa phrase, le prix en gemme ; « Partout ✓ » une fois acheté |
| Cartouche d'un personnage (14/12/2026) | au-dessus de la tête de chaque personnage du monde, comme dans les jeux mobiles en monde ouvert : gélule émail sertie d'or (2 px), le **prénom** en or (`#f6d27a`, 800, 14 px, MAJUSCULES, + 0,04 em, contour émail) et dessous le **rôle** en blanc doux (`#dbe6f7`, 700, 11 px). Elle apparaît quand on s'approche à 12 m et s'efface en douceur sur les 3 derniers mètres ; sous le bandeau de mission, elle glisse juste en dessous au lieu de disparaître. Le signe « ! » se pose au-dessus. Deux cartouches qui se chevauchent deviennent la bulle 💬 habituelle (`.monde-etiquette.pnj`, `or-email.css`) |
| Champ de recherche (17/12/2026, Fusion et Forge) | gélule de 44 px de haut au moins, émail profond (`#0a2250`) serti d'or 2 px, texte blanc 16 px (16 px : le téléphone ne zoome pas), indice « Chercher un nom » en blanc doux ; loupe or à gauche ; un ✕ rond émail serti d'or (36 px) l'efface. Il se place sous les rangées de filtres (pastilles), toute la largeur ; jamais d'orange (`.fusion-recherche`, `.mp-recherche`) |
| Porte Online du Hall (14/12/2026) | au fond du Hall, devant la baie vitrée, centrée sur l'allée dorée : l'illustration `online.webp` (arche émail et or, globe), étiquette « ONLINE » en gélule émail sertie d'or (800, majuscules, contour émail) ; ouverte pour tous, sans cadenas. Sa fenêtre suit la règle générale (voile nuit, panneau émail serti, titre en ruban) : 4 **tuiles de mode** en colonne (icône peinte du jeu qui dépasse à gauche, titre 800, une ligne d'explication, état en petite gélule) : Combat classé, Combat entre amis, D1 par équipe, Classement. Une tuile indisponible (D1 sans championnat) est grisée, son état dit quand ; jamais d'orange dans la fenêtre (l'orange reste à l'action du monde) |
| Combat à l'horizontale : Tapis Libre (17/12/2026, version 2) | le seul écran du jeu tenu à l'horizontale (`outils/tapis-libre/style.css`, classes `.tl-…`). **Haut de l'écran** (version 3, demande de Corentin : le milieu reste libre pour voir le tapis) : dans chaque coin, la **licence** du lutteur (gélule émail sertie d'or de 54 px : portrait carré de 42 px bordé d'or clair sur fond de sa couleur, « LICENCE WBC » en or 9,5 px, son nom 16 px, son endurance en barre verte, orange ou rouge) et, accroché côté tapis, son **score** sur une plaque de 46 px de sa couleur (rouge = toi, bleu = l'adversaire). **Sous la licence**, les actions du lutteur : le nom de sa prise (blanc, 20 px, majuscules, contour émail), ses points (« +2 » en or 27 px, la raison dessous), « Raté » en rouge, « Bloque ! » en bleu ; elles glissent de 8 px et s'effacent seules. **Au centre en haut**, le chrono seul : gélule émail sertie d'or, le bouton pause dedans, l'état de la manche dessous (« 1re période », « Chrono arrêté », « Point en or »). **Infos du combat** (« Luttez ! », « Au centre », « 2e période », « Au sol ») : au milieu de l'écran, 38 px, un peu transparentes (84 %). **Joystick** : en bas à gauche, un socle rond de 112 px (émail translucide serti d'or) et son pouce de 52 px ; il se pose là où le doigt touche. **Trois gros boutons** de 88 px en arc sous le pouce droit (Jambes au coin, Projection au-dessus, Pré-action à gauche), en émail serti d'or : en haut la famille en majuscules, dessous le nom du geste qui partirait. **Voyant** : une couronne de lumière autour du bouton, de la couleur de sa chance : vert `#59c06c`, orange `#f6922a`, rouge `#e5394a` ; aucune quand le geste est impossible (bouton grisé). **Bouton conseillé** : un large halo d'or qui pulse. L'orange « gemme » n'est donc plus sur ces boutons (il reste au bouton du sol, à Lutter et à la Grande Prise prête). **Conseil d'une ligne** : gélule émail sertie d'or, en bas au centre, 14 px. **Défense à la main** (réglage) : deux boutons de 60 px en émail clair serti d'argent (Sprawl, Bloquer), qui n'apparaissent (grossissement de 0,7 à 1, 0,12 s) que pendant un assaut de l'adversaire ; le bon s'entoure de blanc, puis d'or au moment du contre. **Folkstyle** : sur l'accueil, deux boutons « Lutte libre / Folkstyle » dans la même rangée de choix que les niveaux ; sous le chrono, le temps de contrôle en 11 px, rouge clair si tu es en avance, bleu clair si c'est lui ; *le choix de la position* : panneau émail serti d'or au centre, titre or en majuscules, trois boutons émail sertis de 132 × 66 px (le mot en 18 px, une ligne d'explication en 12 px), jamais d'orange ; *le décompte de la mise en danger* : un grand chiffre de 62 px en haut au centre (or si tu tiens, rouge clair si tu es tenu), les points gagnés dessous ; *le cœur de la zone* du dessous : une bande blanche dans la zone dorée de la jauge. **Bulle de l'entraîneur** (entraînement) : panneau émail serti d'or en bas au centre (390 px au plus ; sous le chrono quand la jauge du sol est là), portrait rond de 48 px bordé d'or clair, son nom sur un ruban d'or, la phrase en 14 px, « 3 / 10 » en or, un petit bouton « Passer » en gélule ; le bouton ou le joystick de l'étape s'entoure du halo d'or. **Grande Prise** : sa jauge d'or fait le tour du bouton Projection, à l'intérieur ; pleine, le bouton devient une gemme. **Au-dessus des têtes** : la barre d'équilibre (78 × 10 px, or sur émail nuit ; rouge quand elle est basse) et la barre d'élan d'une attaque ; l'adversaire à prendre : sa barre s'entoure d'or, « ATTAQUE ! » en or, un anneau d'or pulse sous lui sur le tapis. **Jauge du sol** : gélule émail nuit sertie d'or (300 × 30 px), zone dorée, curseur blanc ; le bouton (gemme orange) s'entoure d'or quand le curseur est dans la zone. **Prise réussie** (version 5, graduée sur 3 niveaux : 2 points, 4 points ou contre, Grande Prise ou tombé) : *l'arrêt doré* (arrêt sur image de 0,09 à 0,26 s, salle assombrie, onde d'or `#ffb82e` sur le tapis, éclair or clair au point de chute, image qui tremble de 5 à 16 px ; pas de traits ni de rayons) ; *l'éclaboussure* (giclées or `#ffc23a`, or clair et couleur de celui qui marque, qui retombent en taches et sèchent en 2,4 s ; les points en 92 px, or pour toi, bleu clair pour lui, contour émail, qui claquent au point de chute puis filent vers la licence) ; *le coup de projecteur* à partir de 4 points (les lutteurs éclairés, sans faisceau visible, deux bandes nuit `#020611` de 11 % en haut et en bas, poussière d'or, boutons effacés le temps de regarder). Tout est coupé, sauf la salle assombrie et les points, si le joueur préfère moins d'animations. **Éclats sur le lutteur** (0,8 s) : le corps s'illumine (seul l'avatar brille : pas de colonne ni de rayon de lumière, choix de Corentin), un anneau s'ouvre à ses pieds : or `#ffd166` (réussi), rouge `#ff4654` (raté, subi), bleu `#6fb0ff` (bloqué) ; coupés si le joueur préfère moins d'animations. Téléphone debout : tout l'écran se couche d'un quart de tour. |
| Plan de New York (25/12/2026) | mini-carte de 156 × 104 px (`.mc-…`) : quartier en toutes lettres, arènes et métros en pictos, le joueur en flèche or ; le plan entier s'ouvre au toucher : neuf quartiers nommés, une couleur chacun, boutons ronds émail (+, −, « Me centrer »), légende repliable, gemme « Y aller » |
| Tapis Libre, annonces (25/12/2026) | au centre, à 29 % du haut, au-dessus des lutteurs ; les points « +2 » claquent à droite de l'annonce (dessous si la place manque), jamais par-dessus ; l'éclat d'un corps dure 0,3 s et reste assez faible pour voir la prise |
| Tapis Libre, style Olympique (ancien « Réflexe », 18/12/2026) | huit boutons ronds toujours visibles, en arc autour du pouce droit (`.tl-reflexe`, demande de Corentin du 18/12 après essai sur iPhone) : Impact 2 jambes, le plus gros, au coin ; Sprawl à sa gauche ; Feinte et Matraquage sur l'arc intérieur ; Contrôle jambe, Single leg, Hanché et Contrôle nuque sur l'arc extérieur ; le joystick est fixe ; les boutons qui défendent (Sprawl, Contrôle nuque) sont turquoise, les autres bleus. Voyant de chance autour des attaques (vert, orange, rouge). Défense : le bon bouton s'entoure de blanc, puis d'or, et une plaque turquoise sertie d'or « Maintenant ! » s'allume à gauche de l'arc (`.tl-maintenant`). Compte à rebours en grand chiffre doré au centre ; messages d'échec au centre, titre rouge et une ligne de conseil. Le conseil d'une ligne se range entre le joystick et les boutons. **Rangés par classe** (Corentin, 18/12) : l'Impact 2 jambes au coin ; arc intérieur : ceux qui défendent ou contrôlent (Sprawl, Contrôle nuque, Contrôle jambe) ; arc extérieur : les attaques et les feintes (Single leg, Hanché, Feinte, Matraquage). Attaquer en émail bleu, défendre ou contrôler en émail turquoise, feinter en émail violet (`#6a4bb0` → `#2a1763`). L'arc rétrécit avec la hauteur de l'écran (`--echelle`), jamais sous 66 %. **Au sol** (sol aux boutons) : les mêmes huit boutons restent à leur place et changent de nom ; ceux qui n'ont pas de rôle s'effacent (`.vide`). **Sur le dos** (`.tl.dos`) : les boutons s'estompent, le joystick revient, et une grande flèche dorée cernée de bleu nuit (`.tl-fleche`) s'affiche à droite du joystick, avec un mot (« Tiens-le ! », « Le pont ! ») et une barre : or pour celui du dessus, bleue pour celui du dessous. **Provocation** : une petite pastille bleue sertie d'or sous la licence du joueur (`.tl-provoc`). **Choix du niveau** : une rangée de 13 chiffres (`.tl-treize`), la phrase du niveau dessous. **Glossaire** (`.tl-prises`) : fenêtre large, trois thèmes en haut, la liste à gauche, la fiche à droite (titre doré), « Essayer » en gemme orange ; pendant l'essai, la fiche reste dans un petit panneau à gauche sous la licence (`.tl-essai`), le chrono et les points sont cachés. |

### Dans le code (13/12/2026)

Tout est dans `src/page/or-email.css` (importé en dernier : il l'emporte) et `src/page/or-email.ts`.

| Brique | Variable CSS | Classe prête à poser |
|---|---|---|
| Sertissage or | `--oe-serti` (bord : `border: 3px solid transparent; background: … padding-box, var(--oe-serti) border-box`) | `.oe-serti` (panneau émail serti) |
| Émail | `--oe-email`, reflet `--oe-relief` | `.oe-bouton` (bouton secondaire) |
| Tranche | `--oe-tranche` | — |
| Gemme orange | `--oe-gemme` | `.oe-gemme` (le bouton principal) |
| Contour du texte sur le monde | `--oe-contour` | `.oe-o` |
| Pastille | — | `.oe-pastille` |
| Ruban orange | `--oe-img-ruban` | `.oe-ruban` (texte posé par le code) |
| Images du style | `--oe-img-medaillon`, `--oe-img-ruban`, `--oe-img-rayons`, `--oe-img-cadre`, `--oe-img-cadran`, `--oe-img-voyage-bateau` (posées par `or-email.ts`, le chemin change entre les versions) | — |

Composants déjà en place : le ruban de la mission (`.monde-objectif` : médaillon, « MISSION 3 », distance en gélule
orange, titre, « +N »), les raccourcis sous la Montre (`.monde-raccourcis`), les bulles de dialogue (scènes, personnages
du monde, historique de la Montre : émail serti, nom sur un ruban d'or, texte qui s'écrit), les fenêtres du monde et
`.fenetre`, le rideau doré entre le monde et une section (`rideau()`), le titre du lieu sur le ruban (`annoncerLieu()`).
Les durées (texte qui s'écrit, rideau, titre du lieu) sont dans `REGLES.orEmail` (`src/moteur/config.ts`).

Combat de l'arène : `src/page/or-email-arene.css` (importé juste après `or-email.css`), durées et textes dans
`REGLES.affichageCombat.arene`. Piège du sertissage : dans un fond à plusieurs couches, **une couleur seule n'est
permise que dans la dernière** ; `var(--email) padding-box, var(--oe-serti) border-box` rend le fond entier invalide
(transparent). Écrire `linear-gradient(var(--email), var(--email)) padding-box, var(--oe-serti) border-box`.

## 6. Mouvement

- Apparition : montée de 14 px + grossissement de 0,9 à 1, 0,5 s ; les éléments arrivent l'un après l'autre (0,15 s d'écart).
- Ce qui attend le joueur bouge doucement (pulsation, éclat) ; le reste est immobile.
- Toujours une règle `@media (prefers-reduced-motion: reduce)` qui coupe les animations.
- Films (`public/ui/videos/`, Higgsfield) : courts (3 à 8 s), sans son, moins de 1 Mo, jamais de texte dans l'image ; jamais
  gardés en cache par le jeu hors ligne ; coupés si le joueur préfère moins d'animations ; une erreur de chargement les retire
  sans rien casser.

## 7. Illustrations

- On garde les icônes peintes du jeu (`public/ui/icones`, `public/ui/monde`) ; elles **sortent** des cadres.
- Fonds d'écran : toujours les 17 illustrations de `public/ui/fonds/` (règle de CLAUDE.md).
- Images du style, dans `public/ui/or-email/` (Higgsfield, choisies par Corentin le 13/12/2026) :
  | Fichier | Usage |
  |---|---|
  | `medaillon.webp` | médaillon étoile de la carte de mission et de l'écran de victoire |
  | `ruban.webp` | ruban orange « MISSION ACCOMPLIE » (le texte est posé par le code) |
  | `rayons.webp` | rayons dorés qui tournent derrière une victoire |
  | `trottinette.webp` | bouton Véhicule |
  | `cadre.webp` | cadre de fenêtre (étirable : bordure d'or égale sur les 4 côtés) |
  | `bouton-action.webp` | fond du gros bouton d'action (Parler, Combattre, Ouvrir…) |
  | `cadran.webp` | cadran de la Montre (6C) |
  | `voyage-bateau.webp` | fond du voyage déguisé (11B) : illustration plein écran hors des 17 fonds, choisie dans l'audit premium, gardée par Corentin le 14/12/2026. Il permet aussi d'en générer d'autres pour d'autres événements (Higgsfield, style Or & Émail, sans texte), chacune ajoutée à ce tableau |
  | `saut.webp` | gros bouton orange « Sauter » (lutteur en maillot et casque d'oreilles, en plein saut) ; 14/12/2026, Higgsfield |
  | `grimper.webp` | pictogramme « Grimper » (main qui agrippe un rebord de rocher) |
  | `toit.webp` | bouton « Toit » de New York (immeuble émail et or, château d'eau, flèche orange vers le haut) |
  | `ascenseur.webp` | bouton « Ascenseur » de New York (cabine émail et or, portes ouvertes, flèche orange vers le bas) |
  | `parachute.webp` | bouton Parachute (toile or et bleu nuit) ; aussi le parachute de base |
  | `redescendre.webp` | bouton « Redescendre » pendant le vol (flèche orange, sac de parachute plié) |
  | `online.webp` | porte « Online » du Hall (arche d'embarquement or, globe bleu, éclairs) |
  | `stand-vehicules.webp` | stand de véhicules (kiosque à auvent rayé, trottinette et quad ; enseigne vierge) |
  | `quad.webp` | le quad de Cocoach (bouton Véhicule, fiche du stand) |
  | `parachute-cocoach.webp` | skin exclusif « parachute de Cocoach » (toile rouge et or, étoile) |
  | `skate.webp` | le skate, véhicule secret de New York (planche bleu nuit, liseré et roues or) |
  | `velo.webp` | le vélo de ville du Japon (cadre bleu nuit, panier et détails or) |
  | `buggy.webp` | le buggy tout-terrain de Russie (rouge et or, arceaux, pneus enneigés) |
  | `4x4.webp` | le 4×4 de safari d'Afrique (sable et or, galerie et roue de secours sur le toit) |
  | `pirogue.webp` | la pirogue peinte d'Afrique, véhicule secret (bois, motifs or et bleu, pagaie) |
- Illustrations du combat de cartes (`public/ui/combat/`, 1200×800) : gestes de lutte crédibles. Double-jambe : tête de
  l'attaquant à l'extérieur, contre la hanche, jamais entre les jambes ; le poignet levé de l'arbitre a la couleur de celui
  qui marque ; mêmes visages pour une même action. Leurs films et images de départ : `outils/films-combat/LISEZ-MOI.md`.
- Nouvelle image : fond transparent, style peint « jeu mobile », or chaud et bleu nuit, lumière en haut à gauche, sans texte ;
  donner en référence les icônes du jeu (`public/ui/icones/bouton-sac.webp`, `bouton-coffre.webp`) pour garder le même rendu.

## 8. Ordre de passage dans le jeu

1. Variables de couleurs et classes de base (`.o`, sertissage, émail, gemme) dans `style.css`.
2. Écran du monde (zones 1 à 6).
3. Écran « mission accomplie ».
4. Fenêtres (Montre, Sac, Quêtes, Coffre, Menus).
5. Hall et écrans du jeu de cartes, pour finir.

Chaque étape : tests, robot, photos téléphone, avant de passer à la suivante.

## 9. Le Nexus WBC (monde Online) : « Minuit Doré »

Choix de Corentin le 16/12/2026, parmi 10 maquettes (https://claude.ai/artifact/FGJkLuozW8ADed98Q9kKfY, planche
« Arcade Rétro Premium », mélange A). Le Nexus WBC est le monde virtuel où se retrouvent les joueurs en ligne : un lieu
original, « dans la machine », avec un stand par mode de combat. **Seul ce monde** prend ce style ; le reste du jeu reste
Or & Émail. En une phrase : **la nuit noire de l'arcade, un soleil d'or, et l'or de WBC partout où l'on touche.**

| Rôle | Valeur |
|---|---|
| Fond (sol, nuit) | `#07060f` |
| Ciel (du haut vers l'horizon) | `#05040b` → `#171032` → `#6b3a12`, coupé net à l'horizon |
| Soleil | dégradé `#fff3c4` → `#f6d27a` → `#e8902a`, rayé de bandes du fond en bas, lueur or autour |
| Grille du sol | lignes or `rgba(232,182,76,.45)`, en perspective, une ligne d'horizon or lumineuse |
| Accent (liseré, onglet choisi, barre de niveau) | `#e8b64c` |
| Panneaux | dégradé `#1a1626` → `#0b0912`, bord 1 px or à 35 % ; le stand choisi : bord or 2 px + lueur |
| Bouton d'action (un seul) | dégradé or `#fff3c4` → `#f6d27a` → `#e8902a`, texte `#1a0f02`, ombre dure noire dessous |
| Texte | blanc ; secondaire `#cfc7b2` ; « + » et « en ligne » en vert `--gain` |

- **Titres** : police à l'allure « arcade » (Orbitron, à embarquer comme Roboto Condensed, pas depuis Internet) en
  majuscules, remplie d'un dégradé chromé doré (`#fff` → `#fff3c4` → `#e8b64c` → `#9a6a1f`). Le texte courant reste
  Roboto Condensed.
- **Écran** : en haut, niveau (barre or) et pièces avec « + » ; au centre, le titre NEXUS et le nombre de lutteurs
  connectés ; sur le sol, les stands (nom + une ligne : joueurs en jeu, « Bientôt »…) ; à gauche, une colonne Chat · Émote ·
  Amis ; en bas, la fiche du stand.
- **Fiche d'un stand** : liseré or lumineux en haut, petit sur-titre or (« STAND · DUEL ÉCLAIR »), nom, étiquette
  (« BIENTÔT »), 3 cases de chiffres, un seul bloc de choix du mode (Classé · Entre amis · Ordinateur ; un mode absent est
  grisé), puis le bouton d'action or.
- Règles du guide qui restent vraies : boutons d'au moins 44 px, textes d'au moins 11 px, un seul bouton d'action visible.
- **Le départ (17/12/2026)** : la porte Online du Hall ouvre une fenêtre Minuit Doré (titre chromé or, fond `#1a1626` →
  `#0b0912`), le passeport, puis la **carte d'accès** (billet noir, bandeau braise → violet nuit, codes WBC → NXS chromés
  or) et « Glisse pour te connecter » (rond or). Le tampon « Online » se pose à part des six cases du passeport (bandeau
  noir serti or). Puis la **téléportation** : plein écran nuit, grille d'or qui fonce vers l'horizon, « Connexion au
  Nexus… » chromé or au-dessus de l'horizon, fondu sur la place.
- **Le relief et le décor (17/12/2026)** : la place est un disque noir quadrillé d'or, cerclé d'un filet d'or ; autour,
  des gradins noirs aux arêtes d'or ; au loin, des tours et des pyramides noires aux arêtes d'or, le soleil rayé et un
  ciel violet nuit. Chaque stand sur une estrade (marches noires, nez d'or ; la vedette a une marche de plus). Au sol,
  des tirets d'or vers chaque stand ; un panneau à flèches (émail sombre, filet or, nom crème) ; bancs et bornes à
  globe crème ; un tapis de lutte holographique (cercles d'or) au centre. Dans le Nexus, le monde reste plat et la vue
  de haut se baisse pour montrer l'horizon.
- **La Place ronde (17/12/2026, plan A choisi par Corentin)** : on apparaît sur un socle d'or à deux étages au centre ; le
  tapis holographique devant ; sur l'anneau, les stands face au socle (l'arène du Cercle de Poussière au nord, plus grande),
  les emplacements des modes à venir (socle vide et anneau violet pâle, « Bientôt »), les petits bâtiments (murs d'émail
  sombre, toit à deux pans, porte braise, fenêtres crème) au sud, la porte du Hall tout au sud. Chaque stand affiche son
  illustration en hologramme (public/ui/nexus/), aussi en tête de sa fiche. Les chemins partent du socle, un motif par
  destination, transparents à 55 % : grains de sable or (duel), petites cartes violettes (cartes), chevrons verts (D1),
  points crème (classement), pièces orange (Boutique), tirets cyan (Vestiaire), points gris (Réglages), flèches or (Hall),
  points violet pâle (modes à venir).
- **Les Terrasses (17/12/2026, plan B choisi par Corentin)** : trois étages d'émail sombre aux arêtes d'or : la place (0 m),
  la terrasse en anneau (+3 m) avec les stands, l'arène du Cercle de Poussière au nord (+6 m) ; le village au sud au niveau
  de la place ; des escaliers à marches de 25 cm, nez d'or ; des gradins tout autour (marches de 50 cm) qu'on gravit pour
  voir tout le Nexus. Les chemins passent par les escaliers.
  Six escaliers sur le pourtour extérieur de la terrasse. Derrière l'arène, la **route de lumière** (façon Tron) : un
  tablier sombre à +6 m, bordé de deux lignes cyan `#3ee6ff`, une ligne d'or pointillée au milieu, qui file tout droit vers
  le nord ; au bout, deux piliers lumineux cyan (halo transparent) qui encadrent le soleil.
- **Les chemins (17/12/2026, 2e version)** : des lignes blanches continues `#f4efe0` à 50 %, toutes de la même couleur, plus
  larges (34 cm) vers les lieux principaux (stands de combat ouverts, arène, porte du Hall), fines (14 cm) ailleurs ; elles
  suivent le sol et les escaliers. Le chemin du joueur (ou tout proche, à son étage) passe à 85 % et des éclats blancs filent
  dessus vers la destination. La place est agrandie (20 m de rayon) avec deux tapis holographiques en diagonale.
- **Les lieux secrets** : le Belvédère (plate-forme à rambarde d'or au sommet des gradins, derrière un pilier, son petit
  escalier caché), la Salle des archives (une porte sombre au liseré d'or dans le mur de la terrasse, une lueur au fond),
  le terminal de JARVIS (colonne sombre, écran cyan, petit hologramme cyan qui tourne).
- **Le sol (étape 3, 17/12/2026)** : la grille d'or n'apparaît que dans un cercle de 4 m autour du joueur, à son étage,
  avec un fondu sur 1,6 m (elle reste calée sur le monde) ; ailleurs, un sol noir lisse et brillant qui reflète très
  légèrement le ciel, le soleil, les piliers et le décor (image des reflets prise une fois au chargement).

- **Les intérieurs (17/12/2026)** : devant un petit bâtiment, la fenêtre a deux boutons : « Actions rapides » et
  « Entrer ». **Actions rapides** : un panneau Minuit Doré (même fond et liseré que la fiche d'un stand), sur-titre or
  « ACTIONS RAPIDES », nom du bâtiment, puis des tuiles de 56 px de haut (fond `#1a1626`, bord or 1 px à 35 %, pictogramme
  rond or à gauche, nom blanc, une ligne crème `#cfc7b2` dessous) : d'abord les 2 essentielles, puis « UTILISÉES
  RÉCEMMENT » (petit titre or) et jusqu'à 3 tuiles avec « il y a 2 h » ; tout en bas, le bouton or « Entrer ».
  **Les salles** : murs nuit `#141226`, soubassement d'une couleur propre à chaque salle (or, or bruni, cyan, bordeaux),
  sol noir `#0b0912` ; chaque meuble ouvre ce qu'il montre (présentoirs de la Boutique, miroir et penderie du Vestiaire,
  pupitres de la salle de contrôle des Réglages).
  **Le club clandestin** : sous le village, par une trappe sombre au liseré d'or (une lueur bordeaux monte de dessous) ;
  en bas, une salle basse aux murs nuit, soubassement bordeaux, un tapis de lutte, le tableau des équipes et le bar.

- **Les nouveaux modes dans le Nexus (17/12/2026)** : le Dojo de Malik prend le socle réservé de la terrasse sud-ouest (stand
  normal, chemin principal) ; le Tapis Libre a ses deux modes (Lutte libre, Folkstyle), ouverts à tous. Les écrans lancés gardent leur propre style (Or & Émail) : duel éclair, Tapis Libre. Dans le jeu,
  la carte d'accueil du Tapis Libre a un ✕ rond (44 px, émail serti or, coin haut droit, comme le duel) et la pause un bouton
  « Quitter le tapis » : on revient devant le stand.

- **Les personnages du Nexus (17/12/2026)** : Darius (son modèle 3D, sa fenêtre habituelle avec son portrait) accueille et
  fait visiter ; les coachs en ligne sont des avatars de joueur (les modèles aventurier / aventurière du jeu, jamais le visage
  d'une vraie personne), avec un pseudo de joueur dans leur cartouche (« Kaï_Sprawl ») ; sur les tapis de la place, deux
  mannequins d'entraînement (rouge et bleu) enchaînent les prises en boucle.
  Pendant la visite de Darius, seuls le monde, sa bulle et sa barre de boutons (Minuit Doré, en bas) restent à l'écran : tous les
  autres boutons (cadeau, coffre, JARVIS, menus, gros bouton, bouton de test…) sont cachés et reviennent à la fin.
  Sa bulle se place sous lui (à hauteur de la taille), la pointe vers le haut, texte 14 px, 300 px de large au plus : le centre de
  l'écran reste libre pour ce qu'il montre.

## 10. Le menu principal et la navigation : « Prime Time »

Choix de Corentin le 17/12/2026, parmi 3 maquettes (https://claude.ai/artifact/BQZD1VP4g1eJbZ6tVXqr6H, planche
« Prime Time ») ; plan complet : `docs/monde-ouvert/plan-menu-principal.md` (§ 4 et § 6). L'allure d'une **retransmission
sportive télévisée**. En une phrase : **l'encre d'un plateau télé, du blanc net, et un seul orange : celui du tapis.**

**Étendue** (Corentin, 17/12/2026) : Prime Time habille d'abord le menu principal, la Pause et les écrans Aventure et
En ligne. **À terme, il devient la direction de tout le jeu** : chaque écran repris passe en Prime Time, une entrée datée
ici à chaque fois. En attendant, les écrans pas encore repris gardent Or & Émail (§ 1 à § 8) ; le Nexus garde Minuit
Doré (§ 9) à l'intérieur de son monde.

**Répartition des styles** (Corentin, 18/12/2026, remplace « à terme » ci-dessus) : **Or & Émail seulement pendant qu'on
joue au mode histoire** (le monde, ses dialogues, ses scènes). Dès que le joueur revient au menu et parcourt les onglets,
tout est en **Prime Time** : menus, écrans, fenêtres (JARVIS, Nouveautés…), ouverture des boosters, récompenses. Le
**Nexus** garde Minuit Doré dans son monde et sur sa petite étiquette. Plan : `docs/studio/PLAN-PRIME-TIME-PARTOUT.md`.

### Couleurs (variables `--pt-…`, `src/page/prime-time.css`)

| Rôle | Valeur |
|---|---|
| Fond (encre) | `#0A0E17` (`--pt-encre`) |
| Panneau, tuile | `#151B28` (`--pt-panneau`) ; survol / appui `#1B2232` (`--pt-panneau-2`) |
| Texte | blanc `#FFFFFF` ; doux `#C9D1E0` (`--pt-doux`) ; secondaire `#9AA3B5` (`--pt-gris`) |
| **La seule couleur vive** | orange du tapis `#FF6A1A` (`--pt-orange`), **texte encre dessus** : le bouton d'action, les numéros 01 à 04, l'étiquette de section |
| En direct | rouge `#FF3B47` (`--pt-direct`) : le point « en direct », le bloc « EN DIRECT », le point « nouveau » |
| En ligne | vert `#4BD37B` (`--pt-ligne`) : les amis connectés, rien d'autre |

Pas de dégradé décoratif, pas d'or, pas de sertissage : des aplats et des coins à peine arrondis (6 px pour une tuile,
3 px pour un bouton). Les images sont assombries par un dégradé encre pour que le texte reste lisible (4,5:1).

### Lettres
- **Titres** : **Barlow Condensed**, italique, 800 ou 900, MAJUSCULES, interligne 0,9 à 1 (classe `.pt-titre`).
- **Texte** : **Inter**, 500 à 700. Petites étiquettes : 10-11 px, 700, MAJUSCULES, lettres espacées (+ 0,16 em).
- **Chiffres** : toujours tabulaires (`font-variant-numeric: tabular-nums`) : scores, pièces, compteurs.
- Les deux polices sont rangées dans le jeu (`src/page/polices/`, licence libre OFL), jamais chargées depuis Internet.
- Plus petit texte : 10 px pour une étiquette en majuscules, 11 px sinon.

### Le menu principal (`#accueil`)
Téléphone **couché** (comme le Tapis Libre : tenu debout, la page se couche d'un quart de tour). Plan pour 844 × 390 :
- **En-tête** (34 px) : « WBC. » (Barlow 26 px, le point en orange), « WRESTLING BATTLE CARD » en petite étiquette grise ;
  à droite, **JARVIS** (gélule panneau de 44 px : son visage rond de 34 px bordé de cyan `#5FE0FF` avec une lueur, « JARVIS »
  en Barlow 15 px, « Aide · signaler » en gris 10 px, pastille rouge `--pt-direct` des messages du chat), puis le rond du
  coach (26 px, bord orange 2 px), son nom, et les pièces dans un panneau. Sur le menu, le bouton flottant de JARVIS se
  retire (comme dans le Hall, où JARVIS est dans la scène) : un appui sur la gélule ouvre la même fenêtre JARVIS.
- Les fenêtres du jeu ouvertes sur le menu couché (JARVIS, compte, nouveautés) se couchent en entier avec lui.
- **Trois colonnes** (1,55 / 1 / 0,95), 8 px d'écart :
  1. **Tuile Aventure** (la grande) : illustration plein cadre, assombrie à gauche et en bas ; en haut, l'étiquette orange
     « AVENTURE » et une étiquette translucide (« Chapitre 1 · Saint-Barth ») ; en bas, le titre de la mission (Barlow 44 px),
     une phrase (12 px, 260 px de large au plus), puis le bouton **« Reprendre ▸ »** (orange, texte encre, Barlow 18 px),
     une barre d'avancement fine (4 px, blanc sur blanc 18 %) et le pourcentage. Le premier jour : « Commencer ▸ ».
  2. **Tuile En ligne** : illustration assombrie par le bas ; en haut, le point rouge et « EN LIGNE · EN DIRECT » ; en bas,
     le titre (Barlow 30 px), **deux chiffres vivants** (Barlow 22 px ; les amis en ligne en vert) et le bouton « Jouer en
     ligne » **en contour blanc** (2 px) : un seul bouton orange par écran.
  3. **Quatre tuiles numérotées** empilées (panneau `#151B28`) : le numéro **01 à 04** en orange (Barlow 22 px), le titre
     (Barlow 18 px) et une ligne vivante grise (10,5 px) : Ma collection (cartes, fusions prêtes), Boutique (l'offre du
     moment), Événements (l'événement et son temps restant), Entraînement (les prises). À droite de chaque tuile, une
     vignette de son illustration (38 % de la largeur), fondue dans le panneau.
- **Bandeau « En direct »** (34 px, toute la largeur, panneau) : à gauche le bloc rouge « EN DIRECT » (Barlow 14 px),
  au milieu les nouvelles qui défilent (scores des pôles, Défi du jour ; 11 px, chiffres en blanc), à droite les liens
  **Classements · Nouveautés · Réglages** (11 px, 700, majuscules) ; un point rouge de 6 px signale une nouveauté.
- Sur un petit téléphone (moins de 360 px de haut) : la phrase de la mission et la ligne grise des tuiles se cachent.
- Les touches font au moins 44 px de haut (les tuiles numérotées en ont plus) ; tout est un vrai bouton.

### La Pause (la même dans tous les modes)
Le bouton « Menu » de chaque mode (aventure, Hall, Nexus, Tapis Libre, duel, dojo) ouvre **la même Pause** :
- voile encre à 82 %, le jeu figé derrière (la 3D en pause) ;
- au centre, un panneau `#151B28` de 320 px au plus, coins 6 px ; en haut l'étiquette orange « PAUSE » et le nom du mode
  (Barlow 28 px, majuscules) ;
- **trois boutons pleine largeur**, 52 px de haut, dans cet ordre : **Reprendre** (orange, texte encre : la seule action
  vive), **Réglages** (panneau clair `#1B2232`, texte blanc), **Menu principal** (contour blanc 2 px) ;
- sous les trois boutons, quand le mode en a un, **le retour vers le lieu d'où l'on vient** en lien discret (13 px, gris doux,
  souligné) : « Retour au stand », « Quitter le duel », « Retourner sur l'île » ;
- « Réglages » ouvre, dans le même panneau, le son, les notifications, le compte et les réglages propres au mode (caméra du
  monde, règles du combat…), avec « ‹ Retour ». Un réglage ferme la Pause avant d'ouvrir sa fenêtre (une seule couche), et
  le mode repart quand elle se ferme. Le lien « Réglages » du menu principal ouvre directement ce panneau.
- Couché (Tapis Libre, menu tenu debout), le panneau tourne avec l'écran.
- Les choses propres au mode (carte, sac, quêtes de l'aventure) **ne vont pas** dans la Pause : elles restent dans le mode.

### Petite confirmation
Pour « Quitter le duel ? » et ses semblables : le même panneau que la Pause, une question (Barlow 24 px), une phrase grise,
et deux boutons côte à côte : l'action sûre en orange (« Rester »), l'autre en contour blanc (« Quitter »).

### La règle de navigation (version finale avant le lancement)
- **Un seul écran à la fois.** Ouvrir un écran ferme le précédent. Seules la Pause et une petite confirmation se posent
  au-dessus, et jamais deux à la fois.
- **Un seul chemin vers le menu** : `ouvrirMenuPrincipal()` (`src/page/ecrans/menu-principal.ts`). Aucun mode n'écrit
  `#hall` ou `#monde` en dur pour revenir.
- Une sous-page revient à la page d'avant ; « Menu principal » ramène toujours au menu, d'où qu'on vienne.
- L'ancien accueil du jeu de cartes **n'existe plus** (étape 2, Corentin, 17/12/2026) : son adresse `#menu` mène à l'écran
  Aventure ; ses modes sont dans la rangée « Modes de cartes », ses messages dans le bandeau « En direct » du menu.
- **Plus de barre du bas** (Boutique · Collection · Combat · Club · Social) sur les écrans de cartes : chacun garde son bouton
  « Retour » (page d'avant). La barre des ressources du haut reste.

### L'écran Aventure (`#aventure`, étape 2)
Couché comme le menu. On l'ouvre en touchant la grande tuile Aventure (ailleurs que sur « Reprendre ») ou son lien
« Tous les modes ▸ » (12 px, gris doux, souligné).
- **En-tête** : « ‹ MENU PRINCIPAL » (panneau, Barlow 15 px, 44 px), le titre « AVENTURE » (Barlow 26 px), les pièces.
- **Quatre cartes verticales** côte à côte (8 px d'écart) : illustration plein cadre assombrie par le bas, étiquette en haut,
  titre (Barlow 20-28 px), une ou deux lignes (11 px, gris doux), bouton pleine largeur. **Histoire** (étiquette et bouton
  orange : la seule action vive), **Tapis Libre**, **Lutte de plage**, **Défi du jour** (boutons en contour blanc). Une carte
  fermée (défi réussi ou pas encore ouvert) se désature, son bouton à 55 %.
- **Rangée « Modes de cartes »** : le titre en gris (Barlow 15 px), puis des tuiles qui défilent au doigt (172 × 52 px,
  panneau, icône peinte du jeu 34 px, nom Barlow 15 px, ligne grise 10,5 px) ; une tuile verrouillée à 50 % avec son cadenas
  et sa condition ; pastille rouge `--pt-direct` comme sur le menu.
- **Bande « Les prises »** (bandeau du bas) : bloc gris foncé (au lieu du rouge « En direct »), la phrase, « BIENTÔT » à droite.

### L'écran En ligne (`#enligne`, étape 3)
Même patron que l'écran Aventure. On l'ouvre par « Jouer en ligne » ou en touchant la tuile En ligne du menu.
- **En-tête** : « ‹ MENU PRINCIPAL », « EN LIGNE », puis le point rouge et les chiffres vivants en petite étiquette
  (« 12 JOUEURS EN LIGNE · 3 AMIS ») ; sans réseau, l'étiquette entière se cache.
- **Cinq cartes** : Combat classé (étiquette et bouton orange « Chercher »), Duel éclair, Nexus WBC (« Entrer »), Entre amis,
  et **« À regarder »** plus étroite (72 %), fermée (désaturée, bouton « Bientôt » à 55 %) tant qu'on ne peut pas regarder.
- **Rangée « Aussi en ligne »** : D1 par équipe, Mon Pôle Espoir, Tournoi de Noël (s'il est en cours), Mes amis, Joueurs en
  ligne (même tuile que les modes de cartes).
- **Bande « Classements »** : bloc gris foncé qui se touche, la division et les points, « VOIR ▸ » à droite.
- Sur le menu, la tuile En ligne remplace « points classés / ta division » par les chiffres vivants dès qu'ils arrivent
  (joueurs en blanc, amis en vert `--pt-ligne`).

### Le premier lancement (`#premier`, étape 4)
Juste après le pseudo, couché comme le menu.
- **La question** : en-tête « WBC. », étiquette orange « BIENVENUE, COACH », « AS-TU DÉJÀ FAIT DE LA LUTTE ? » (Barlow 28-42 px),
  une phrase grise, puis **6 réponses** en grille 3 × 2 (panneau, réponse en Barlow 20 px, une ligne grise 11 px) ; la
  réponse déjà choisie porte un bord orange de 2 px (quand on la change depuis Réglages : `#experience`, avec « ‹ Menu principal »).
- **Le premier entraînement** : le Tapis Libre guidé par Cocoach, sans carte d'accueil ; dans sa bulle, « Passer l'étape »
  à gauche de « Passer le tuto » (mêmes gélules que « Passer »).
- **La fin** : à gauche, étiquette « PREMIER ENTRAÎNEMENT », « TU ES PRÊT ! », les gains (booster, pièces) en petits panneaux
  avec leur icône peinte, et le bouton orange « ON LUTTE ! ▸ » ; à droite, le rappel des commandes en 6 panneaux (geste en
  orange, Barlow 16 px ; une ligne en gris doux).

### La boutique (`#boutique`, étape 5)
Couchée comme le menu, sur fond nuit uni. En-tête : « ‹ Retour » (à gauche), « BOUTIQUE » (Barlow 900 italique), le solde
de pièces dans une gélule panneau (à droite).
- **9 onglets** en rangée : À la une, Offre du jour, Boosters, Objets, Buffs, Pièces, Champions, Mercato, À gagner. Onglet
  actif : fond blanc, texte nuit ; les autres : panneau, texte blanc (Barlow 900 italique 18 px). Un seul rayon visible à la fois.
- **À la une** : « LES PLUS POPULAIRES » puis 5 grandes cartes (panneau, étiquette en haut à gauche, visuel de 92 px de haut,
  titre Barlow 20 px, une ligne grise 11 px, bouton contour blanc avec le prix et l'icône pièce, ou « Voir ▸ »).
  Les boosters montrent leur vrai sachet peint (61 px de large).
- **Les autres rayons** : les rayons d'avant (Or & Émail) repeints sous `.pt-boutique` : titre de rayon blanc aligné à gauche,
  sans ruban, panneaux nuit.
- **À gagner** : les skins (véhicules, parachutes) en cartes, avec l'endroit où on les gagne ; rien ne s'achète. Un skin déjà
  gagné le dit (« Gagné ✓ ») et prend un bord vert de 2 px.

### Boosters et récompenses (`#recompenses` et l'ouverture, étape C du plan Prime Time partout, 18/12/2026)
QCM de Corentin : les médailles vont avec les pièces ; tout le reste (styles, cadres, badges, buffs, fragments, pass) dans
« Objets » ; le même résumé après toute ouverture (boîte, boutique, fin de combat).
- **L'ouverture** (`revelerPaquet`, `src/page/ecrans/fin.ts`) garde le sachet, sa déchirure et les cartes de dos puis de face.
  Autour : fond encre avec un halo panneau au centre (pas de rayons dorés), en-tête en petite étiquette grise (« BOOSTER RARE ·
  5 CARTES ») précédée, quand plusieurs récompenses s'enchaînent, de l'étiquette orange « RÉCOMPENSE 2/5 » ; « PASSER » en
  contour blanc (Barlow 16 px, 44 px) ; la consigne dans un panneau (Inter 12 px). Couchée comme le menu (téléphone debout).
  Le sachet et la carte se règlent sur la hauteur utile (`--rev-h`). **Dans le monde du mode histoire, l'ouverture garde Or & Émail.**
- **Le résumé final** : étiquette orange « TES GAINS », le titre (Barlow 26 px), « CONTINUER ▸ » orange (la seule action
  vive) ; dessous, **3 colonnes** (1,5 / 1 / 0,8) en panneaux : **Cartes** (compteur orange, « 2 nouvelles · 6 doubles »,
  mini-cartes marquées « NOUVELLE » en orange ou « DOUBLE » en panneau clair), **Objets** (icône 28 px, nom, ligne grise),
  **Pièces et médailles** (chiffres Barlow 34 px, le total en bas en gris). Une colonne vide le dit en gris.
- **La boîte** (`#recompenses`) : couchée, en-tête Prime Time (« ‹ Retour », « RÉCOMPENSES », pièces). À gauche, la prochaine
  récompense en grand (sachet qui se balance, « À OUVRIR » orange + sa source, son titre en Barlow 30 px, son contenu, bouton
  « TOUT OUVRIR (3) ▸ ») ; à droite, la liste numérotée 01, 02… (source, titre, contenu). Tout s'ouvre à la suite, sans
  revenir à la boîte entre deux, puis un seul résumé ; « Continuer » ramène à la page d'avant. Vide : le cadeau, « RIEN À
  OUVRIR », une phrase et « JOUER ▸ ».

### Le skin gagné avec une carte (25/12/2026)
- **À la révélation et dans le résumé d'un booster** : une plaque `.bouton-skin` sous la carte (44 px au moins, panneau encre,
  bord blanc 2 px, texte 13 px) : « Malik : son skin est à toi » et, à droite, « Le porter » en orange. Portée : « Skin porté :
  Malik ✓ », bord gris, on n'y touche plus. Dans le monde (Or & Émail) : même plaque, bord or, coins de 12 px.
- **Sur la fiche de la carte** : les gélules du skin, puis un bouton secondaire en pleine largeur « Lutter avec Malik ▸ ».

### Mon lutteur (`#lutteur`, étape 1, 18/12/2026, maquette validée par Corentin)
Maquette : https://claude.ai/artifact/WGTdrdyhMPrLHbx7nUnYMf. On l'ouvre en touchant le rond du coach dans l'en-tête du menu.
- Couché, en-tête Prime Time (« ‹ Retour », « MON LUTTEUR », pièces). Deux colonnes (0,95 / 2).
- **À gauche, la scène** : le fond du vestiaire (`fond-mon-lutteur`, assombri par le bas), le lutteur **en pied** dans sa tenue
  portée (`pied-<lutteur|lutteuse>-<tenue>` ; un skin garde son image), en haut « NIVEAU 1 » (chiffre orange Barlow 22 px) et
  « 3 / 4 OBJETS », en bas le pseudo (Barlow 24 px) et l'objet porté (gris 11 px).
- **À droite** : 4 onglets (40 px, l'actif orange) et un panneau qui défile. **Apparence** : lutteur ou lutteuse (deux
  vignettes rondes, la choisie cerclée d'orange) ; **Tenues** : filtres en gélules blanches (Tout · Tenues · Nations · Personnes réelles)
  et grille de vignettes (étiquette PORTÉ orange, GAGNÉ encre, À GAGNER grisée avec sa condition) ; une **tenue de nation** (25/12/2026) :
  le portrait du joueur repeint, sur le dégradé de la nation, petit drapeau en haut à gauche, « 7 / 10 cartes » tant qu'elle manque ; **Célébrations** : les
  3 gestes de victoire en vignettes ; **Profil** : lignes étiquette grise / valeur blanche, « MA CARTE PERSONNAGE ▸ » orange
  et « MON COMPTE » en contour.
- Ce qui n'est pas encore là s'annonce dans un bandeau panneau clair (« Bientôt : … »).

### Les fenêtres communes (étape B, 18/12/2026)
Toutes les fenêtres du jeu passent par `ouvrirFenetre` (combat.ts) : hors du monde du mode histoire, elles prennent la classe
`pt-fenetre` (dans le monde, elles gardent Or & Émail). Même panneau que la Pause : voile encre à 82 %, panneau `#151B28`
centré (560 px au plus, coins 6 px), titre Barlow 28 px blanc, texte Inter 14 px gris doux ; boutons de 48 px : l'action
principale orange (texte encre), les autres en panneau clair, les liens gris soulignés ; champs encre avec un contour orange au
focus ; croix en panneau clair. Les fenêtres qui avaient leur cadre (Nouveautés : bord orange arrondi ; Compte : onglets
colorés) sont ramenées à ce panneau. Les annonces d'événements gardent leur illustration avec le cadre Prime Time. Sur un
écran couché, la fenêtre tourne avec lui (`html.pt-couche`).
- **Liste à déplier** (24/12/2026, fenêtre « Confidentialité ») : pour un texte long, l'essentiel en haut puis un titre par partie
  (`details.conf-partie`) : ligne de 44 px au moins, titre en gras, « + » orange à droite qui devient « – », trait blanc à 14 %.

### Le menu « Tapis Libre par défaut » et les Luttes du monde (étape D, 18/12/2026, validé par Corentin)
Maquette : https://claude.ai/artifact/KRcHueoMzuw6zfHZJx9EUc. **Remplace** la grille du menu décrite plus haut (colonnes
1,3 / 1,05 / 0,95) :
1. **Tuile Tapis Libre** (la grande) : illustration `carte-tapis-libre`, étiquettes « LUTTE OLYMPIQUE » (orange) et « MODE PAR
   DÉFAUT », titre Barlow 44 px, une phrase, **« LUTTER ▸ »**, le seul bouton orange du menu. Toucher la tuile lance aussi le combat.
2. **Au milieu, deux tuiles empilées** (1,15 / 1) : l'**Aventure** (étiquettes grises, titre de la mission Barlow 20-28 px,
   « REPRENDRE ▸ » ou « COMMENCER ▸ » en contour blanc, la barre d'avancement, « Tous les modes ▸ ») ; **En ligne** (point rouge,
   titre Barlow 22 px, les chiffres vivants ; toucher la tuile ouvre l'écran En ligne).
3. **Tuiles numérotées** : **01 Luttes du monde** (cerclée d'orange tant qu'elle est nouvelle), 02 Ma collection, 03 Boutique,
   04 Événements. L'ancienne 04 Entraînement se lance depuis le Tapis Libre.
- **Écran Tapis Libre** (`#tapis`, couché) : le patron de l'écran Aventure (« ‹ Retour », titre, pièces ; quatre cartes
  verticales) : **Contre l'ordinateur** (étiquette et bouton « LUTTER ▸ » orange), **Entre amis** (étiquette « BIENTÔT », carte
  désaturée, bouton éteint), **Entraînement** (« Avec Cocoach », lance l'entraînement guidé), **Défi du jour**. On l'ouvre en
  touchant la grande tuile du menu ou son lien « Entraînement et défis ▸ » ; « Lutter ▸ » lance le combat sans passer par lui.
- **Luttes du monde** (`#luttes`, couché) : filtres en gélules (Toutes · Jouables · À découvrir), compteur « 2 / 12 JOUABLES » à
  droite, puis une rangée de cartes verticales qui défile au doigt (illustration plein cadre assombrie par le bas, pays en
  petite étiquette, nom Barlow 22 px, « comment on gagne » en gris ; étiquette d'état en haut à gauche : JOUABLE orange, BIENTÔT
  JOUABLE blanche, DANS L'AVENTURE encre, carte désaturée ; pastille vidéo ronde en haut à droite quand un épisode WATW existe).
- **Fiche d'une lutte** : trois colonnes (0,95 / 1,35 / 0,9) : le visuel avec ses étiquettes et son nom ; « Comment on gagne »,
  « Dans le jeu », « Pour la débloquer », puis « JOUER ▸ » orange (ou « Pas encore jouable » en panneau) et « DÉFIS DANS
  L'AVENTURE » en contour ; les **épisodes WATW** (épisode long 16:9, format court et carrousel 9:16, « Bientôt » tant qu'ils
  ne sont pas sortis).

### Les anciens écrans habillés (étape D, 18/12/2026, choix de Corentin : « habillage commun d'abord »)
Collection, quêtes, pass, saison, club, classements, tournois, profil, règles, histoire des cartes… : leur `<main>` (classes
`sous-menu`, `menu`, `galerie`) prend `.pt-menu .pt-ecran .pt-ancien` (onglets.ts) et se couche comme le menu. Hors du monde
et du Hall (Or & Émail).
- Une colonne centrée de 820 px au plus, qui défile ; l'**en-tête Prime Time** collé en haut : « ‹ RETOUR » (panneau, Barlow
  15 px), le titre en Barlow 26 px majuscules, le sous-titre gris 12 px à côté, les pièces à droite. La barre des ressources
  d'avant disparaît sur ces écrans.
- Blocs en panneaux `#151B28` (bord `#232B3D`, coins 6 px, sans sertissage doré ; les blocs illustrés gardent leur image),
  titres Barlow ; action principale orange (texte encre), boutons secondaires en panneau clair, liens gris soulignés ;
  alertes avec un trait rouge à gauche.
- **Collection** (Corentin : « si beaucoup de cartes, sur deux lignes ») : les cartes par pages de **2 rangées de 6** (12),
  qu'on fait glisser de côté (`CARTES_PAR_PAGE_PT`, glissant.ts) ; Mon équipe en cartes de 118 px sur une ligne.
- **Famille Collection, mises en page couchées** : Mon équipe compacte (onglets et titre, puis les 5 places de 92 px et le coach
  côte à côte, le bonus dessous ; la collection est ouverte d'emblée) ; Fusion sur 6 colonnes ; la page de la carte Personnage
  en deux colonnes (la carte à gauche, collée en haut ; les blocs à droite) ; les onglets des séries en gélules (l'ouverte en
  blanc).
- **Famille Progression** : les quêtes en panneaux (bord gauche orange pour celle en cours, pastille numérotée orange, verte
  une fois faite) ; les 3 quêtes du jour côte à côte ; boutons d'une quête en contour (le seul orange plein reste l'action
  principale de l'écran) ; le Pass garde ses deux rangées (gratuite en panneau, payante en brun orangé), sa bannière fait
  140 px de haut ; les onglets (Récompenses / Quêtes du pass, classements) en plaques, l'ouvert en blanc.
- Une grille d'ancien écran plus haute que la page : `grid-auto-rows: max-content` (sinon un bloc qui défile s'écrase).
- **Famille Ensemble** : l'en-tête « titre » (Retour en haut à droite dans l'ancien style) prend la forme commune (Retour à
  gauche, titre, sous-titre, pièces) ; les rubans dorés deviennent des titres de bloc ; les jauges : fond encre, remplissage
  orange ; les choix de réglage (Durée…) en plaques, le choisi bordé d'orange ; boutons au texte centré.
- **Famille Compétitions** : la bulle d'aide « ? » est un rond de 30 px en contour gris ; les pastilles d'information sont des
  plaques au liseré gauche de leur couleur ; un podium garde or / argent / bronze en liseré du haut et sur le rang, sur panneau.
- **Combat de cartes couché** : grille en deux colonnes sous un bandeau (coins rouge et bleu en panneaux au liseré de leur
  couleur, score en case encre, tour au centre ; jauges d'endurance dessous) ; à gauche les cartes et « Choisis ton action »
  (liseré orange), à droite les actions en panneau. Les tailles se règlent sur le <main> (container-type : size) car, couché,
  vw et vh sont inversés. Dans le monde du mode histoire, seule la disposition change (Or & Émail garde ses couleurs).
- **Famille Compte et aide** : tuiles de chiffres et de badges en panneaux ; un message d'un personnage (Darius) est un panneau
  au liseré orange, son nom en orange ; les étapes illustrées des Règles sont droites, au liseré de leur couleur.
- **Une page (règles validées par Corentin, 19/12/2026, https://claude.ai/artifact/Q2zjCWbR7XbPcrYyG4AGz9)** : rien ne
  défile (seule une liste longue défile dans sa zone) ; trois colonnes : navigation à gauche (onglets, étapes), contenu au
  centre, actions et infos secondaires à droite ; le bouton orange à droite, sous le pouce ; images à la hauteur de l'écran ;
  chaque écran testé sur 932×430, 667×375 et téléphone debout. Les tailles se règlent sur le <main> (container-type : size).
- Ce n'est qu'un premier habillage : chaque famille est ensuite refaite avec sa propre mise en page.

### L'écran Réglages (`#reglages`, 19/12/2026, maquette validée par Corentin)
Maquette : https://claude.ai/artifact/QGzgYVN2vYtoT5bwq2qXD5 (section 4). Couché, en-tête « ‹ Retour » et « RÉGLAGES ».
Le même écran depuis Mon profil (rubrique Réglages : un lien), le lien « Réglages » du menu principal et la Pause hors combat
(dans le monde, « Tous les réglages » en tête du panneau, puis ceux du monde ; en combat, le panneau du combat ne change pas).
- **Trois colonnes** (17 % / 30 % / le reste, 8 px d'écart). À gauche, **5 onglets** empilés : Son · Affichage · Jeu ·
  Compte · Prises (Barlow 17 px ; l'onglet ouvert en blanc, texte encre ; les autres en panneau clair, texte doux).
- **Son, Affichage, Jeu, Compte** : un panneau sur les deux autres colonnes, les réglages en lignes de 48 px sur deux colonnes
  (panneau clair, coins 4 px). **Interrupteur** : éteint, piste panneau et rond gris ; allumé, piste blanche et rond encre
  (pas d'orange : il reste au seul bouton d'action). Une phrase d'aide (11 px, gris) se met à côté de sa ligne.
- **Essais de l'administrateur** (onglet Jeu, en dernier, lui seul les voit) : un interrupteur par essai, éteint au départ, gardé sur
  l'appareil, avec « (essai) » dans son nom (« Animation des lutteurs »).
- **Prises** (le glossaire du combat de cartes) : au milieu la liste, **seule zone qui défile**, rangée par famille (petite
  étiquette grise : Attaques, Défenses, Contres, Feintes, Hors famille), chaque prise sur une ligne de 40 px avec son coût
  (« −4 », gris, chiffres tabulaires) ; la prise choisie porte un trait orange de 3 px à gauche. À droite la **fiche** sur
  l'illustration de l'entraînement (`ui/fonds/entrainement.webp`) assombrie : nom (Barlow 22-30 px), étiquette orange
  « Famille · N points », un tableau (coût, elle bat, battue par), son caractère (11-11,5 px, gris doux), puis le bouton
  orange pleine largeur « ▶ Essayer » et, dessous, ce qu'il ouvre (10,5 px, gris).

### La gélule « Admin » (18/12/2026, choix de Corentin)
Pour l'administrateur seul, dans l'en-tête du menu, à gauche de JARVIS : même gélule que JARVIS (panneau, 44 px) avec un
bord orange de 2 px, « ADMIN » (Barlow) et « Tableau de bord » en petit ; elle devient « N photos à vérifier » avec une
pastille rouge quand des photos attendent. Elle mène à `#tableau`. Quand elle est là, « WRESTLING BATTLE CARD » se cache.

### Le compteur de performances (administrateur, lot F2, 22/12/2026, choix de Corentin)
Un outil de mesure, pas un élément du jeu : il doit se faire oublier. Petit encart de **deux lignes** dans le combat du
Tapis Libre, en haut à gauche sous la licence, posé sur un aplat encre à 70 % (`rgba(10, 14, 23, .7)`), coins de 3 px.
Texte **Inter 700, 11 px, chiffres tabulaires**, blanc pour les valeurs et `--pt-gris` pour les libellés ; **pas
d'orange** (réservé à l'action) ; une valeur hors objectif passe en rouge `--pt-direct` (images par seconde sous 50,
P95 au-dessus de 33 ms, un calcul de secours ou une prise en échec). Mis à jour deux fois par seconde, jamais à chaque
image ; `pointer-events: none` (il ne prend jamais un appui) ; il tourne avec l'écran du combat. Éteint par défaut,
visible seulement de l'administrateur (et sur l'adresse locale du Mac pour les mesures de Claude).

### Les illustrations du menu (lot `menu-prime-time`, 18/12/2026)
- Rangées dans `public/ui/prime-time/` en .webp (tuiles 1024 × 683, cartes 640 × 960, bandes 1280 × 853, fond 1536 × 1024),
  nommées dans `REGLES.primeTime` (`prime-time/{nom}`). Une image pas encore livrée garde un fond de `public/ui/fonds/` (nom seul).
- **Fond du menu** : derrière tout le menu, sous un voile nuit (55 % en haut, 80 % en bas).
- **Bandes illustrées** (Les prises, Modes de cartes, Classements) : l'image en couverture, centrée, sous un voile nuit qui
  s'éclaircit vers la droite (92 % → 45 %) ; le texte reste au-dessus.
- **Événements** : en décembre, la tuile garde l'illustration du marché de Noël ; le reste de l'année, celle du lot.
- **Bannière de la boutique** (en tête de « À la une ») : 128 px de haut au moins, l'image à droite sous un voile qui part
  de la gauche (95 % → 0 à 70 %) ; étiquette orange, titre Barlow 26 px, une ligne grise, bouton orange « Voir les boosters ▸ ».
  Quand le Marché de Noël est ouvert, il prend sa place.
- **Premier lancement** : Darius derrière la question (calé en haut, pour garder son visage), Cocoach derrière l'écran de fin ;
  voile nuit sur la gauche et en bas (`.pt-fond-image`).

### Le bandeau « En direct » : les messages à toucher
En tête des nouvelles, jusqu'à deux messages qui attendent un geste, repris de l'ancien accueil, par ordre d'importance :
combat entre amis à reprendre, progression non chargée, cadeau du jour, récompenses à ouvrir, installer le jeu, créer un
compte, retrouver un compte. Un point orange de 6 px, le texte blanc, le mot d'action en gras souligné ; un appui fait l'action.

### Le nouvel accueil, lot A (`#accueil`, 23/12/2026 ; **le menu de tous** depuis la 0.141.0, Corentin, 25/12/2026 : « Oui pour tous »)
Dossier WBC-Menu (maquette `Ecrans/01-home.jpg`) ; le menu décrit plus haut devient le
**menu classique**, au choix (Profil › Menu classique ; retour par Réglages › Jeu › « Menu simplifié », visible par tous). Plan pour 844 × 390 : marges 19 px, en-tête 52 px, barre du bas 55 px,
gouttières 12 et 10 px ; les tailles « petit écran » suivent la taille du menu (requêtes de conteneur), couché ou non.
- **En-tête** : « WBC. », trait penché, « WRESTLING BATTLE CARD » (caché sous 760 px de large) ; à droite la gélule JARVIS, la
  gélule Admin, le profil (rond de 28 px bordé d'orange avec l'initiale, point orange s'il y a quelque chose à prendre, le nom,
  une flèche) et la roue dentée des Réglages (44 px). Une partie à reprendre ou une progression pas chargée : **gélule
  « Reprendre »** (bord orange 1 px, fond orange à 14 %, 12 px), la seule chose qui passe avant le reste.
- **Trois panneaux** (colonnes 1,12 / 1, coins 6 px, bord bleu pâle à 26 %) : le **Tapis Libre** sur deux rangées (étiquette
  orange « /// LUTTE OLYMPIQUE », titre Barlow 34-54 px, deux boutons de 46 px : **« Lutter en solo »** orange texte encre et
  « Entre amis » bordé ; le fond du panneau n'ouvre rien) ; **Histoire** et **Luttes du monde**, chacun un seul bouton (titre
  Barlow 24-32 px, une ligne, un lien orange « Ma mission → » / « Explorer → »). L'illustration de l'Histoire est calée par le
  haut (jamais le visage coupé) ; celle des Luttes du monde est entière en hauteur, calée à droite.
- **Barre du bas** (55 px) : Entraînement, Compétition, Cartes, Boutique (dessin au trait 21 px gris bleuté, Inter 700 14 px,
  traits fins entre eux ; le solde de pièces dans une petite gélule à côté de Boutique).
- **Rubriques** (`#rubrique-entrainement`, `-competition`, `-cartes`, `-profil`) : en-tête « ‹ » orange et le titre Barlow 26 px,
  les pièces à droite ; une grille de tuiles en deux colonnes qui défile en hauteur (panneau, icône peinte du jeu 34 px, titre
  Barlow 22 px, ligne grise 12,5 px, chevron) ; une tuile verrouillée ou « Bientôt » à 50 % avec sa raison (cadenas et
  condition). Fond : l'illustration de la section (src/page/fonds.ts) sous un voile encre à 80-92 %. Dans le Profil, les
  messages « À faire » (installer le jeu, le compte) en tête, avec un trait orange à gauche.


---

## Journal du guide

- 13/12/2026 : création, direction « Or & Émail » choisie par Corentin.
- 13/12/2026 : les 6 images du style ajoutées (`public/ui/or-email/`).
- 13/12/2026 (audit premium, vague 1) : variables et briques dans `or-email.css` (§ 5, « Dans le code ») ; ruban de la
  mission et raccourcis (5A) ; une seule bulle de dialogue (4A) ; fenêtres (6A) ; rideau doré (11A) ; titre de lieu (11C) ;
  compteur d'images réservé à l'administrateur, textes du monde à 14 px et contour émail (13A). Le contour s'appelle
  `.oe-o` dans le code (les maquettes disaient `.o`).
- 13/12/2026 (audit premium 8A, 8C) : le combat de l'arène (§ 5, ligne « Combat de l'arène ») : rouge et bleu en émail pour
  les deux coins, or pour les périodes gagnées ; le piège de la couleur seule dans un fond à couches (§ 5, « Dans le code »).
- 13/12/2026 (audit premium, vague 6) : gros plan animé, film de fête, intro en navette (§ 5) et la règle des films (§ 6).
- 13/12/2026 (revue de fin de lot) : la fête de mission (9A) et le voyage déguisé (11B) décrits au § 5 ; `cadran.webp` et
  `voyage-bateau.webp` au § 7. Les durées des fondus de sortie (fête, voyage, intro) passent au CSS par `--oe-sortie`, posée
  depuis `REGLES.orEmail` (un seul chiffre à régler).
- 14/12/2026 : règles des illustrations du combat de cartes (§ 7), double-jambe (02) refait avec Corentin.
- 14/12/2026 : 8 images des 5 idées iPhone (§ 7 : saut, grimper, parachute, redescendre, online, stand de véhicules, quad, parachute de Cocoach), Higgsfield GPT Image 2.6 avec les icônes du jeu en référence.
- 14/12/2026 : le gros bouton d'action devient « Sauter » quand rien n'est devant le joueur (§ 5) : pas de 4e bouton dans le
  coin du pouce droit (choix de Corentin). Icône attendue : `public/ui/or-email/sauter.webp` (fond transparent, style des icônes du jeu).
- 14/12/2026 : le gros bouton d'action devient aussi « Parachute » puis « Redescendre » (§ 5, `pointerdown`), icônes
  `parachute.webp` et `redescendre.webp` avec un dessin au trait en secours. Toile 3D en fuseaux alternés : or et bleu
  (WBC) ou rouge et or (Cocoach), suspentes fines ; la caméra recule pendant le vol.
- 14/12/2026 : la porte Online du Hall et sa fenêtre à 4 tuiles de mode (§ 5), ajoutées avant le code (étape 5 des idées iPhone).
- 14/12/2026 (stand de véhicules) : le choix du véhicule (`.monde-garage`) et le stand de véhicules (§ 5) ; le bouton Véhicule montre l'icône peinte du véhicule pris (trottinette, quad).
- 14/12/2026 : icônes des 5 véhicules à venir (skate, vélo, buggy, 4×4, pirogue), Higgsfield, même rendu que `quad.webp` (§ 7).
- 14/12/2026 : bouton de test réservé à l'administrateur et à l'aperçu (« TEST », vers Darius à New York) : même médaillon rond serti que le bouton Menus (48 px), le visage du personnage dedans, une petite étiquette or en majuscules dessous ; à gauche, à la hauteur des raccourcis. Tout futur raccourci de test suit ce modèle (`.monde-test-darius`, `or-email.css`).
- 14/12/2026 : bouton des toits de New York (`.monde-toit`, « Toit » / « Ascenseur ») : même médaillon que COURIR (60 px, émail, serti or, étiquette or en majuscules), juste au-dessus de lui. Il n'apparaît que devant un grand immeuble ou sur son toit. Icônes provisoires : `grimper.webp` (monter) et `redescendre.webp` (descendre). Remplacées le jour même par `toit.webp` et `ascenseur.webp` (Higgsfield, trottinette du jeu en référence, fond retiré).
- 14/12/2026 : cartouche des personnages (prénom en or + rôle) au-dessus des têtes, et JARVIS en hologramme 3D (son modèle, translucide, lueur cyan, socle lumineux).
- 16/12/2026 : le Nexus WBC, monde Online, en style « Minuit Doré » (§ 9), choisi par Corentin parmi 10 maquettes ; ce style ne vaut que pour ce monde.
- 17/12/2026 : départ vers le Nexus (§ 9) : carte d'accès, tampon « Online », téléportation.
- 17/12/2026 : relief et décor du Nexus (§ 9).
- 17/12/2026 : la Place ronde du Nexus (§ 9).
- 17/12/2026 : les Terrasses du Nexus (§ 9).
- 17/12/2026 : chemins en lignes blanches, place agrandie, sol à grille autour du joueur et reflets (§ 9).
- 17/12/2026 : intérieurs du Nexus, « Actions rapides » / « Entrer », club clandestin (§ 9).
- 17/12/2026 (duel éclair en ligne, `src/page/duel/duel.css`) : l'écran du Cercle de Poussière est maintenant celui du jeu, rangé sous `.cp`.
  Ajouts : le bouton ✕ rond (44 px, émail serti or ; retour sur la carte d'accueil, « quitter » pendant le duel, sous le score) ; le code
  de salle en or (34 px, lettres espacées, contour émail) ; le champ du code (émail profond serti or, majuscules) ; l'éclat doré sur la
  zone que l'autre prépare ; trois boutons sur la carte : le gros bouton orange prend toute la ligne du bas.
- 17/12/2026 : le combat à l'horizontale du Tapis Libre (§ 5) : joystick, gestes en arc, barres d'équilibre et d'élan, jauge de Grande Prise autour du bouton. Ajouté avec la maquette privée (rien dans le jeu).
- 17/12/2026 (version 2 du Tapis Libre, après l'essai iPhone de Corentin) : trois gros boutons à voyants (vert, orange, rouge), bouton conseillé en halo d'or, conseil d'une ligne, jauge du sol, éclats sur le lutteur (or, rouge, bleu), adversaire qui brille (§ 5).
- 17/12/2026 (version 3 du Tapis Libre) : le haut de l'écran en licences (portrait, nom, endurance, score accroché), chrono seul au centre, actions sous la licence de celui qui les fait, infos du combat au milieu de l'écran, un peu transparentes (§ 5).
- 17/12/2026 (version 4 du Tapis Libre) : les boutons de défense n'apparaissent que pendant un assaut ; la bulle de l'entraîneur pour l'entraînement (§ 5).
- 17/12/2026 (version 5 du Tapis Libre) : les effets d'une prise réussie, gradués : l'arrêt doré, l'éclaboussure, le coup de projecteur (§ 5).
- 17/12/2026 (version 6 du Tapis Libre) : plus de rayons de lumière (colonne autour du lutteur, faisceau du projecteur) : seul l'avatar du lutteur s'illumine (§ 5).
- 17/12/2026 (version 7 du Tapis Libre) : les éléments du Folkstyle (choix des règles, temps de contrôle, choix de la position, décompte de la mise en danger, cœur de la zone) (§ 5).
- 17/12/2026 : Dojo de Malik et Tapis Libre dans le Nexus, ✕ du Tapis Libre dans le jeu (§ 9).
- 17/12/2026 : Darius, les coachs en ligne et les robots d'entraînement du Nexus (§ 9).
- 17/12/2026 (Fusion : tri et filtres) : le champ de recherche (§ 5), sous les filtres de l'ancienne page Fusion et de la Forge.
- 17/12/2026 (menu principal) : direction « Prime Time » (§ 10) : couleurs, lettres (Barlow Condensed et Inter rangées dans le jeu), le menu principal, la Pause commune, la petite confirmation et la règle « un seul écran à la fois ». Prime Time deviendra à terme le style de tout le jeu (choix de Corentin).
- 17/12/2026 (menu principal, étape 2) : l'écran Aventure (4 cartes, rangée des modes de cartes, bande « Les prises »), les messages du bandeau « En direct », la fin de l'ancien accueil des cartes et de la barre du bas (§ 10).
- 17/12/2026 (menu principal, étape 3) : l'écran En ligne, sa carte « À regarder » (bientôt) et les chiffres vivants (§ 10).
- 18/12/2026 (menu principal, étape 4) : le premier lancement (question, premier entraînement guidé, fin et rappel des commandes) (§ 10).
- 18/12/2026 (menu principal, étape 5) : la boutique couchée, 9 onglets, « À la une » et « À gagner » (§ 10).
- 18/12/2026 (menu principal, illustrations) : le lot `menu-prime-time` branché (fond, tuiles, cartes, bandes) (§ 10).
- 18/12/2026 (menu principal, illustrations, groupe 4) : bannière de la boutique, fonds du premier lancement (§ 10).
- 18/12/2026 (menu principal) : la gélule « Admin » de l'en-tête (§ 10).
- 18/12/2026 (Corentin) : répartition des styles, Or & Émail seulement pendant le mode histoire ; marges de l'encoche qui tournent avec l'écran couché (§ 10).
- 19/12/2026 (Tapis Libre entre amis, § 10) : le salon et l'attente reprennent l'écran Tapis Libre (en-tête, cartes `pt-av-carte`,
  deux cartes au lieu de quatre, illustration `prime-time/carte-duel-ligne`). Ajouts : le choix à trois boutons d'une carte
  (`.tll-choix` : contour blanc, orange quand il est choisi), le champ du code (`.tll-code` : Barlow 26 px, lettres espacées,
  contour orange quand on écrit, rouge si le code est faux) et le code de la salle en très grand (`.tll-grand`), avec l'état en
  orange dessous. Zones à toucher de 44 px au moins. Styles : fin de `src/page/tapis-libre/tapis-libre.css`.
- 23/12/2026 (nuit) : le nouvel accueil du lot A, en essai derrière une option éteinte (§ 10, « Le nouvel accueil, lot A »).
- 25/12/2026 (carte de fin du Tapis Libre, § 5) : un gain à ouvrir prend le bouton orange (« Ouvrir mon booster ») et « Revanche » passe en bleu ; « Règles », « Entraînement » et « Prises » se cachent, pour garder une seule ligne de boutons.
- 25/12/2026 : le nouvel accueil devient le menu de tous ; l'ancien reste au choix sous le nom « Menu classique » (§ 10).
- 24/12/2026 : la liste à déplier des textes longs (§ 10, fenêtres communes), avec la page « Confidentialité » réécrite.
