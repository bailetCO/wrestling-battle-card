# Coach David (COACHDAVILUTTE) : prompts ChatGPT (02/12/2026)

Nouvelle famille demandée par Corentin : **coach renommé** (mention « Coach · France 🇫🇷 »). Code créateur
`COACHDAVILUTTE`, nom sur la carte « Coach David », nation France (statistiques d'Europe). Carte créateur
(Champion du Monde) + carte de la série Noël (Légendaire puis Champion du Monde), groupe maillot rouge, mardi 8 décembre.

Photos (chez Corentin, jamais dans le dépôt) : 1 deux lutteurs en bleu (David = la personne de GAUCHE, qui
célèbre) · 2 David qui coache, tee-shirt blanc, poing serré · 3 David qui fait une grande projection dans les
vagues (David = le lutteur en slip noir). Aucune marque, aucun sponsor, aucun logo des photos ne doit apparaître.
Le lutteur de droite de la photo 1 et le partenaire projeté de la photo 3 ne sont pas David : on ne garde pas leur visage.

## Consignes communes (une seule fois, avec les 3 photos)
```
Tu vas créer les illustrations des cartes de « Coach David », un coach de lutte renommé, pour Wrestling Battle Card, un jeu mobile de cartes de lutte olympique. Je te joins 3 photos de lui. Sur la photo 1, David est la personne de GAUCHE (cheveux courts, sourire, bras tendu) ; la personne de droite n'est pas lui. Sur la photo 3, David est le lutteur en slip de bain noir qui fait la projection.
- Garde David parfaitement reconnaissable : visage, cheveux courts, sourire, carrure sèche et musclée, âge.
- Style des cartes du jeu : illustration semi-réaliste peinte façon manga sportif, contours nets, couleurs franches, lumière de cinéma.
- Aucune marque, aucun sponsor, aucun logo, aucun texte venant des photos (ni sur les maillots, ni sur les tee-shirts). Les autres personnes (adversaires, partenaire, arbitre, jeunes) sont des personnages inventés, au visage différent des photos.
- Pas de cadre, pas de bandeau, pas de signature : le jeu ajoute le nom, la rareté et les statistiques.
```

## A. Présentation (petits portraits du jeu) — HORIZONTAL 1536 × 1024 (d'après la photo 1)
```
PRÉSENTATION, format HORIZONTAL 1536 × 1024 : David seul (la personne de gauche de la photo 1), qui célèbre sa victoire, grand sourire, bras tendu vers l'avant, en maillot de lutte bleu uni sans motif ni texte, dans une salle de lutte floue éclairée par des projecteurs. Buste et visage bien visibles au centre.
```

## B. Carte créateur, Champion du Monde — HORIZONTAL 1536 × 1024 (d'après la photo 2)
```
Carte CRÉATEUR, niveau CHAMPION DU MONDE, format HORIZONTAL 1536 × 1024 : David au bord du tapis, en tee-shirt blanc uni (sans aucun logo), poing serré, qui coache de toutes ses forces en criant, comme sur la photo 2. Sur le tapis de lutte (disque bleu, anneau orange), son lutteur en maillot rouge est sur le point de faire tomber son adversaire en maillot bleu, dos au tapis ; l'arbitre en tenue blanche, penché, surveille si les deux épaules touchent le sol. Public dans la pénombre, projecteurs. David au premier plan à gauche, l'action au centre-droite ; marge sur les bords.
```

## C. Carte Noël, Légendaire — VERTICAL 1024 × 1536 (d'après la photo 3)
```
Carte de la série NOËL, niveau LÉGENDAIRE, format VERTICAL 1024 × 1536, l'illustration remplit toute la carte. Reprends la scène de la photo 3 : David, en slip de bain noir, fait une grande projection spectaculaire dans les vagues d'une plage ensoleillée, son partenaire en short rouge passe par-dessus son épaule, gerbes d'eau. Ajoute seulement : autour d'eux, quelques jeunes lutteurs en maillot de lutte rouge, debout dans l'eau peu profonde, les yeux écarquillés, impressionnés par la prise ; touches de Noël discrètes (bonnet de père Noël sur la tête de David, guirlande dorée accrochée à un cocotier au bord de la plage). Composition en hauteur : la prise dans la moitié haute (visage de David vers 25 à 40 % de la hauteur), les jeunes et l'eau dans le bas ; rien d'important dans les 8 % du haut.
```

## D. Carte Noël, Champion du Monde — VERTICAL 1024 × 1536 (photos 1 et 3)
```
Carte de la série NOËL, niveau CHAMPION DU MONDE, format VERTICAL 1024 × 1536, l'illustration remplit toute la carte. Au premier plan, David qui célèbre sa victoire comme sur la photo 1 : immense joie, grand sourire, bras tendu, bonnet de père Noël, maillot de lutte bleu uni, médaille d'or au cou, confettis dorés et flocons. Au second plan, comme un souvenir qui se fond dans l'arrière-plan (plus doux, légèrement transparent, lumière dorée), David qui fait la grande projection dans les vagues de la photo 3. L'image doit respirer la joie de David. Visage de David vers 20 à 35 % de la hauteur ; rien d'important dans les 8 % du haut ; bas plus calme.
```

## Intégration (Claude)
- Carte créateur : `public/createurs/coachdavilutte/champion.webp`, `presentation-mini.webp`, `visage.webp` ;
  fiche Firebase `COACHDAVILUTTE` (nom « Coach David », nation `france`).
- Carte Noël : `public/createurs/coachdavilutte/noel/legendaire.webp`, `champion.webp`, `presentation-mini.webp`,
  `visage.webp`, puis `illustree: true` dans `SERIE_NOEL`.
