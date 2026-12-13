# Guide de style WBC : « Or & Émail »

Rendu final du jeu, choisi par Corentin le 13/12/2026 parmi trois directions artistiques.
Maquettes de référence : https://claude.ai/artifact/6NpJsbHEeoch8LSGAKQVky (onglet « 2 · Direction artistique »,
planches « 1 · Or & Émail » et « 0 · Le plan de l'écran »).

**Règle d'or** : tout nouvel écran, fenêtre ou bouton suit ce guide. Si un besoin n'est pas couvert, on l'ajoute ici
(entrée datée en bas) avant de coder, pour garder un seul fil directeur.

En une phrase : **de l'émail bleu nuit serti d'or, et un seul bouton orange qui appelle le pouce.**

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
| Pastille | rouge `#e5394a`, bord or clair 2 px, chiffre blanc 12 px, en haut à droite (-6 px) |
| Compteur de pièces | gélule émail bordée d'or, pièce peinte qui déborde à gauche, « + » vert |
| Carte de mission | sertissage or 2 px, émail, médaillon étoile, « MISSION 1 » en or 11 px, distance en gélule orange, « +2 » |
| Étiquette de personnage | gélule émail bordée d'or, rond orange « ! » si quelque chose l'attend, petite flèche or dessous |
| Message (Darius…) | bandeau émail serti d'or au centre de l'écran, portrait rond serti, point rouge « non lu » |
| Écran de victoire | monde flouté et assombri, rayons or qui tournent (40 s), médaillon, **ruban orange** « MISSION ACCOMPLIE », carte de gains, bulle crème de Darius, « suite » en pointillés or, bouton CONTINUER gemme |
| Fenêtre (règle générale) | voile nuit 75 %, panneau émail serti d'or 3 px, titre en ruban ou en or, un seul bouton gemme |

## 6. Mouvement

- Apparition : montée de 14 px + grossissement de 0,9 à 1, 0,5 s ; les éléments arrivent l'un après l'autre (0,15 s d'écart).
- Ce qui attend le joueur bouge doucement (pulsation, éclat) ; le reste est immobile.
- Toujours une règle `@media (prefers-reduced-motion: reduce)` qui coupe les animations.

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
- Nouvelle image : fond transparent, style peint « jeu mobile », or chaud et bleu nuit, lumière en haut à gauche, sans texte ;
  donner en référence les icônes du jeu (`public/ui/icones/bouton-sac.webp`, `bouton-coffre.webp`) pour garder le même rendu.

## 8. Ordre de passage dans le jeu

1. Variables de couleurs et classes de base (`.o`, sertissage, émail, gemme) dans `style.css`.
2. Écran du monde (zones 1 à 6).
3. Écran « mission accomplie ».
4. Fenêtres (Montre, Sac, Quêtes, Coffre, Menus).
5. Hall et écrans du jeu de cartes, pour finir.

Chaque étape : tests, robot, photos téléphone, avant de passer à la suivante.

---

## Journal du guide

- 13/12/2026 : création, direction « Or & Émail » choisie par Corentin.
- 13/12/2026 : les 6 images du style ajoutées (`public/ui/or-email/`).
