# Icônes des objets de lutteur (mise à jour « Objets », 05/12/2026)

Plan validé par Corentin le 05/12/2026. Les 3 niveaux (O1, O3, O4) sont intégrés depuis le 05/12/2026 (0.103.5). Dès qu'une planche arrive, Claude
la découpe, réduit chaque objet (128 × 128 px, fond transparent) et le met dans le jeu sous le nom prévu.

## Mode d'emploi
- Coller la **fiche de style** de `direction-artistique/icones/PROMPTS_ICONES.md` au début du prompt, à la
  place de `[coller la fiche de style]`.
- **Une planche par message** dans ChatGPT. Joindre les images de référence indiquées (fichiers du jeu).
- Fond **gris uni #808080** (Claude découpe chaque objet sur fond transparent).
- **Une image par niveau** (Corentin, 05/12/2026) : le niveau I est la planche O1 ; les planches O3 (niveau II) et
  O4 (niveau III) montrent le **même objet qui évolue** : le joueur doit voir d'un coup d'œil qu'il est plus puissant.
  Le chiffre romain (I, II, III) reste **écrit par le jeu** dans une pastille dorée : aucune lettre, aucun chiffre
  dans l'image. Tant qu'une planche manque, le jeu montre l'image du niveau I.
- **Garder la même place pour chaque objet** que dans la planche O1 (même ordre, même angle, même silhouette
  générale) : seule la « montée en puissance » change.
- Envoyer les images validées à Claude en PNG taille d'origine (ou Drive, dossier `12_Integration_Claude`).

---

## O1. Planche des 9 objets de lutteur, niveau I — ✅ intégrée le 05/12/2026 (0.103.2)
- **Où** : fiche d'une carte (Collection), onglet « Objets », pastilles sur les cartes, stand du Marché de Noël,
  fenêtre « Nouvel objet ! ». Affichées de 24 à 48 px : silhouettes simples et très lisibles.
- **Fichiers** (après découpe) : `public/ui/icones/objet-maillot-attaque.webp`, `objet-maillot-defense.webp`,
  `objet-maillot-contre.webp`, `objet-maillot-feinte.webp`, `objet-ecouteurs.webp`, `objet-casque.webp`,
  `objet-corde.webp`, `objet-poids.webp`, `objet-serviette.webp`.
- **Joindre** : `public/ui/icones/buff-2.webp` et `public/ui/icones/jeton-noel.webp` (pour le rendu).
```
[coller la fiche de style]
Crée une planche 1536 × 1536 px de 9 objets de jeu mobile, en 3 rangées de 3 cases de 512 × 512 px, un objet centré par case avec une marge d'environ 70 px, fond gris neutre uni #808080, aucune bordure de case dessinée.
Style commun : objets de vestiaire de lutte olympique en volume, même famille que les images jointes, gros contour sombre (#0b1020), matières franches (tissu technique brillant, plastique, métal, caoutchouc), biseaux, ombre franche, lumière venant d'en haut à gauche, vue de trois quarts, très lisibles en petit (affichés à 24 px). Chaque objet a une silhouette différente.
Dans l'ordre, de gauche à droite et de haut en bas :
1. MAILLOT ATTAQUE : maillot de lutte (singlet) posé à plat, orange vif (#ff8a5c), bandes latérales blanches, petite flamme stylisée sur la poitrine.
2. MAILLOT DÉFENSE : le même maillot, vert (#7fd18b), bandes latérales blanches, petit bouclier stylisé sur la poitrine.
3. MAILLOT CONTRE : le même maillot, violet (#c79bff), bandes latérales blanches, petites flèches qui tournent stylisées sur la poitrine.
4. MAILLOT FEINTE : le même maillot, jaune (#ffd166), bandes latérales blanches, petit éclair stylisé sur la poitrine.
5. ÉCOUTEURS : paire d'écouteurs sans fil de sport orange (#F2A33A) avec leur petit boîtier ouvert, petites ondes sonores stylisées.
6. CASQUE : casque audio d'athlète arceau doré (#E8B64C), coussinets rouges (#E5394A), posé de trois quarts.
7. CORDE À SAUTER : corde à sauter enroulée, poignées rouges (#E5394A), câble gris acier, légère trace de vitesse.
8. POIDS LESTÉ : bracelet lesté de cheville bleu tapis (#17396F) à sangle et boucle dorée, aspect lourd.
9. SERVIETTE MOUILLÉE : serviette éponge bleu ciel pliée, quelques gouttes d'eau qui tombent, aspect frais.
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel, aucune marque.
```

## O2. Bannière du stand « Objets » au Marché de Noël — ✅ intégrée le 05/12/2026 (0.103.3)
- **Où** : ligne « Objets de lutteur » du Marché de Noël (Boutique). Aujourd'hui : l'icône du maillot Attaque.
- **Fichier** : `public/ui/noel/stand-objets.webp`, 512 × 512 px.
- **Joindre** : `public/ui/fonds/evenement-noel.webp`, `public/ui/noel/serie-noel.webp`.
```
[coller la fiche de style]
Crée une illustration carrée 1024 × 1024 px pour un jeu mobile : un petit stand en bois du Marché de Noël WBC, toit enneigé, guirlande lumineuse, avec sur son comptoir des maillots de lutte de quatre couleurs (orange, vert, violet, jaune) pliés, un casque audio doré, une corde à sauter rouge et une serviette bleu ciel. Même univers et même rendu que les images jointes, gros contours sombres, lumière chaude du marché, fond nuit bleu (#061127) avec quelques flocons. Aucun texte, aucune lettre, aucun chiffre, aucun logo réel, aucun personnage.
```

---

## Progression des niveaux (à respecter dans O3 et O4)
| Niveau | Idée | Matières | Effets |
|---|---|---|---|
| I (O1) | équipement de club | tissu, plastique, métal simple | un petit éclat |
| II (O3) | équipement de compétition | finitions **argent chromé**, coutures renforcées, détails en plus | **halo bleu clair** léger, 2 ou 3 étincelles |
| III (O4) | équipement de champion | finitions **or massif**, emblème en relief qui brille, matière premium | **aura lumineuse** de la couleur de l'objet, particules, traînée d'énergie |

## O3. Planche des 9 objets, niveau II (compétition) — ✅ intégrée le 05/12/2026 (0.103.5)
- **Fichiers** (après découpe) : les mêmes noms que O1 avec **`-2`** : `objet-maillot-attaque-2.webp`, …,
  `objet-serviette-2.webp`.
- **Joindre** : la planche O1 (niveau I, celle que tu as déjà) et `public/ui/divisions/argent.webp`.
```
[coller la fiche de style]
Crée une planche 1536 × 1536 px de 9 objets de jeu mobile, en 3 rangées de 3 cases de 512 × 512 px, un objet centré par case avec une marge d'environ 70 px, fond gris neutre uni #808080, aucune bordure de case dessinée.
C'est le NIVEAU 2 des 9 objets de la première image jointe : exactement les mêmes objets, dans le même ordre, le même angle de vue et la même silhouette générale, mais en version « équipement de compétition », visiblement plus puissante que la première image. Même style : objets en volume, gros contour sombre (#0b1020), biseaux, ombre franche, lumière venant d'en haut à gauche, très lisibles en petit.
Montée en puissance commune : finitions en argent chromé brillant (comme la médaille d'argent jointe), coutures et renforts visibles, un ou deux détails techniques en plus, un léger halo bleu clair (#5FB0FF) autour de l'objet et deux ou trois petites étincelles.
Dans l'ordre :
1. MAILLOT ATTAQUE orange : bandes latérales argent chromé, flamme de la poitrine en métal argenté, un liseré argent au col et aux jambes.
2. MAILLOT DÉFENSE vert : bandes argent chromé, bouclier de la poitrine en métal argenté plus grand, liseré argent.
3. MAILLOT CONTRE violet : bandes argent chromé, flèches de la poitrine en métal argenté, liseré argent.
4. MAILLOT FEINTE jaune : bandes argent chromé, éclair de la poitrine en métal argenté, liseré argent.
5. ÉCOUTEURS : boîtier orange avec coque argent chromé et petite lumière bleue, écouteurs à embout argent, ondes sonores plus nombreuses.
6. CASQUE : arceau argent chromé au lieu d'or, coussinets rouges plus épais en cuir matelassé, petite diode bleue sur l'oreillette.
7. CORDE À SAUTER : poignées rouges à bagues argent chromé, câble acier plus épais, traînée de vitesse bleue.
8. POIDS LESTÉ : bracelet bleu plus épais, plaques de métal argenté visibles dans les poches, boucle argent chromé.
9. SERVIETTE MOUILLÉE : serviette bleu ciel plus épaisse, liseré argent, gouttes plus nombreuses et brillantes, légère vapeur fraîche.
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel, aucune marque.
```

## O4. Planche des 9 objets, niveau III (champion) — ✅ intégrée le 05/12/2026 (0.103.5)
- **Fichiers** (après découpe) : les mêmes noms avec **`-3`** : `objet-maillot-attaque-3.webp`, …,
  `objet-serviette-3.webp`.
- **Joindre** : la planche O1, la planche O3 (niveau II) et `public/ui/divisions/or.webp`.
```
[coller la fiche de style]
Crée une planche 1536 × 1536 px de 9 objets de jeu mobile, en 3 rangées de 3 cases de 512 × 512 px, un objet centré par case avec une marge d'environ 70 px, fond gris neutre uni #808080, aucune bordure de case dessinée.
C'est le NIVEAU 3, le niveau maximum, des 9 objets des images jointes (niveau 1 puis niveau 2) : exactement les mêmes objets, dans le même ordre, le même angle de vue et la même silhouette générale, mais en version « équipement de champion », nettement plus puissante et précieuse que le niveau 2. Même style : objets en volume, gros contour sombre (#0b1020), biseaux, ombre franche, lumière venant d'en haut à gauche, très lisibles en petit.
Montée en puissance commune : finitions en or massif brillant (comme la médaille d'or jointe), emblème en relief qui brille, matière premium, une aura lumineuse de la couleur principale de l'objet autour de lui, quelques particules d'énergie et une petite traînée lumineuse.
Dans l'ordre :
1. MAILLOT ATTAQUE orange vif : bandes latérales or, flamme en or qui brûle vraiment sur la poitrine, aura orange (#ff8a5c), braises.
2. MAILLOT DÉFENSE vert : bandes or, bouclier en or massif sur la poitrine, aura verte (#7fd18b), petit dôme de lumière.
3. MAILLOT CONTRE violet : bandes or, flèches en or qui tournent avec une traînée, aura violette (#c79bff).
4. MAILLOT FEINTE jaune : bandes or, éclair en or électrique, aura jaune (#ffd166), petits arcs électriques.
5. ÉCOUTEURS : boîtier en or et orange (#F2A33A), écouteurs dorés, ondes sonores lumineuses dorées tout autour.
6. CASQUE : arceau en or massif décoré, coussinets rouge profond (#E5394A) en cuir premium, aura dorée et notes de lumière.
7. CORDE À SAUTER : poignées rouges et or, câble doré, traînée de feu en cercle autour de la corde.
8. POIDS LESTÉ : bracelet bleu tapis (#17396F) bordé d'or, plaques d'or massif, aura bleue puissante, petites ondes de choc au sol.
9. SERVIETTE MOUILLÉE : serviette bleu ciel bordée d'or, gouttes qui brillent comme des cristaux, aura de fraîcheur bleu glacier et petits flocons.
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel, aucune marque.
```

## O5. Chaussures de lutte, niveaux I, II et III (nouvel emplacement, 05/12/2026)
- **Où** : 4e emplacement des cartes (« Chaussures »), mêmes endroits que les autres objets. Effet : chance de
  réussite des attaques +2, +4 ou +6 points. En attendant, icônes provisoires dessinées par Claude.
- **Fichiers** (après découpe) : `objet-chaussures.webp` (I), `objet-chaussures-2.webp` (II), `objet-chaussures-3.webp` (III).
- **Joindre** : les planches O1 (niveau I), O3 (niveau II) et O4 (niveau III) que tu as déjà.
```
[coller la fiche de style]
Crée une planche 1536 × 512 px de 3 objets de jeu mobile, en une ligne de 3 cases de 512 × 512 px, un objet centré par case avec une marge d'environ 70 px, fond gris neutre uni #808080, aucune bordure de case dessinée.
Le même objet aux 3 niveaux : une paire de CHAUSSURES DE LUTTE montantes (tige haute qui couvre la cheville, lacets, semelle fine et souple), vue de trois quarts, posées côte à côte. Même style exactement que les trois planches jointes (niveau 1, niveau 2, niveau 3) : objets en volume, gros contour sombre (#0b1020), biseaux, ombre franche, lumière venant d'en haut à gauche, très lisibles en petit.
1. NIVEAU 1 (comme la première planche jointe) : chaussures bleu tapis (#17396F) avec une bande latérale rouge (#E5394A), lacets blancs, semelle blanche, un petit éclat.
2. NIVEAU 2 (comme la deuxième planche jointe) : les mêmes chaussures en version compétition : finitions argent chromé (œillets, bande latérale, renfort du talon), coutures renforcées, léger halo bleu clair (#5FB0FF), deux ou trois étincelles.
3. NIVEAU 3 (comme la troisième planche jointe) : les mêmes chaussures en version champion : finitions or massif, bande latérale dorée qui brille, petites ailes stylisées au talon, aura dorée et orange (#F2A33A), particules d'énergie et petite traînée de vitesse.
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel, aucune marque.
```

---

## N1, N2, N3. Planches des 10 objets Nemea, niveaux I, II, III (étape 4 Nemea, 06/12/2026)
- **Où** : objets Nemea (0.106.0), mêmes endroits que les autres objets. En attendant : l'image de l'objet classique
  dans un cadre noir et rouge. **Nemea doit valider les visuels** avant la publication aux joueurs.
- **Prompts complets** (fiche de style comprise) : `outils/pieces-a-joindre/lots/nemea-objets.json`, le « lot » à
  donner tel quel à une session Claude qui génère les images automatiquement. Page pratique pour le téléphone :
  https://claude.ai/artifact/9bAAWgmEQ4xjZNurAL4MLq
- **Disposition** : 1536 × 1536, fond gris #808080, rangées de 4, 4 et 2 objets (maillots Attaque, Défense, Contre,
  Feinte ; écouteurs, casque, corde, poids ; serviette, chaussures).
- **Joindre** : la planche de référence du niveau (`direction-artistique/icones/references/objets-niveau-N.png`,
  les objets classiques dans la même disposition), l'emblème Nemea sans texte (`references/nemea-embleme.png`) ;
  N1 : une carte Nemea (couleurs) ; N2 : la planche N1 générée ; N3 : les planches N1 et N2 générées.
- **Sortie attendue** : `generations/nemea-objets/n1.png`, `n2.png`, `n3.png`. Claude découpe ensuite les 30 objets
  (`public/ui/icones/objet-nemea-<nom>[-2|-3].webp`) et passe `NEMEA_ILLUSTRE` à true dans `src/page/objets.ts`.

## X1, X2, X3. Planches des 10 objets Noël, niveaux I, II, III (Corentin, 06/12/2026)
- **Où** : objets Noël (collection comme Nemea, avec bonus de série), qui remplacent les objets classiques dans les
  récompenses de Noël et ont leur onglet dans la boutique d'objets pendant Noël. En attendant : l'image de l'objet
  classique dans un cadre de Noël.
- **Prompts complets** : `outils/pieces-a-joindre/lots/noel-objets.json` (lot pour la génération automatique), page
  pratique : https://claude.ai/artifact/YASPLcueRftETTn67vuTPT.
- **Disposition** : comme N1 à N3 (1536 × 1536, fond gris #808080, rangées de 4, 4 et 2).
- **Joindre** : la planche de référence du niveau (`references/objets-niveau-N.png`), l'annonce de Noël (couleurs) ;
  X2 : la planche X1 générée ; X3 : les planches X1 et X2.
- **Sortie attendue** : `generations/noel-objets/n1.png`, `n2.png`, `n3.png`, découpées ensuite en
  `public/ui/icones/objet-noel-<nom>[-2|-3].webp`.
