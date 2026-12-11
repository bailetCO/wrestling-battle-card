# Scènes du combat « BD à glisser » : prompts du lot pilote (11/12/2026)

Document de référence pour la session qui génère les images (ChatGPT) et les clips (Higgsfield).
Décisions de Corentin : style manga du jeu ; un lutteur rouge (le joueur) et un lutteur bleu (l'adversaire) ; quatre
types de scène selon qui lutte ; illustration pour les actions ordinaires, clip pour les gros moments ; d'abord un
pilote de 3 scènes. Rien de ce document n'est encore branché dans le jeu : l'écran montre des cases provisoires.

## 1. Le style (à coller en tête de chaque prompt d'image)

> Illustration manga semi-réaliste, entre réalisme et anime (esprit Baki, Hajime no Ippo), comme les cartes du jeu
> Wrestling Battle Card. Lutte olympique (lutte libre), anatomie juste et musclée, traits d'encre nets, ombres
> tranchées, couleurs franches, éclairage de salle dramatique. Case de bande dessinée verticale, cadrage serré sur les
> deux lutteurs en pleine action, lignes de vitesse discrètes dans le sens du mouvement. Décor : salle de lutte, tapis
> bleu à cercle orange, fond sombre et flou. Aucun texte, aucune bulle, aucune onomatopée, aucun logo, aucune marque,
> pas de bordure. Tenues : maillots de lutte une pièce et chaussures de lutte, rien d'autre.

À éviter : visages de personnes réelles, anneaux olympiques, sang, coups (la lutte n'a ni coups de poing ni coups de
pied), prises dangereuses ou interdites, poses suggestives.

## 2. Les quatre personnages de référence (à générer en premier)

Même style, même lumière, même cadrage pour les quatre : en pied, de trois quarts, en garde de lutte, fond gris uni.
Chacun a un visage et une allure bien différents, pour qu'on les reconnaisse d'une case à l'autre.
Ces quatre images servent ensuite d'« images à joindre » pour chaque scène.

| Fichier | Personnage | Prompt (après le bloc de style) |
|---|---|---|
| `ref-rouge-garcon.webp` | Le rouge, garçon | Fiche de personnage : lutteur d'une vingtaine d'années, maillot de lutte rouge uni à liseré or, chaussures rouges. Cheveux bruns courts en bataille, regard déterminé, sourcils épais, mâchoire carrée. Gabarit moyen, sec et explosif. |
| `ref-rouge-fille.webp` | La rouge, fille | Fiche de personnage : lutteuse d'une vingtaine d'années, maillot de lutte rouge uni à liseré or, chaussures rouges. Cheveux noirs attachés en queue de cheval haute, regard vif et concentré, taches de rousseur légères. Gabarit athlétique, épaules solides. |
| `ref-bleu-garcon.webp` | Le bleu, garçon | Fiche de personnage : lutteur d'une vingtaine d'années, maillot de lutte bleu roi uni à liseré blanc, chaussures bleues. Crâne rasé sur les côtés, cheveux blonds courts dessus, barbe de trois jours, regard froid. Gabarit plus massif, cou large. |
| `ref-bleu-fille.webp` | La bleue, fille | Fiche de personnage : lutteuse d'une vingtaine d'années, maillot de lutte bleu roi uni à liseré blanc, chaussures bleues. Cheveux châtain clair en deux tresses serrées, regard dur, pommettes hautes. Gabarit puissant, jambes fortes. |

## 3. Les quatre types de scène

Chaque scène existe en quatre versions, selon qui lutte. Le rouge est toujours le joueur, le bleu l'adversaire.

| Code | Le rouge | Le bleu | Images à joindre |
|---|---|---|---|
| `gg` | garçon | garçon | `ref-rouge-garcon`, `ref-bleu-garcon` |
| `fg` | fille | garçon | `ref-rouge-fille`, `ref-bleu-garcon` |
| `gf` | garçon | fille | `ref-rouge-garcon`, `ref-bleu-fille` |
| `ff` | fille | fille | `ref-rouge-fille`, `ref-bleu-fille` |

Dans les prompts ci-dessous, remplacer **[ROUGE]** et **[BLEU]** par « le lutteur rouge » / « la lutteuse rouge » et
« le lutteur bleu » / « la lutteuse bleue », et ajouter : « Les deux personnages sont exactement ceux des deux images
jointes : mêmes visages, mêmes coiffures, mêmes maillots. »

**Ordre conseillé** : faire d'abord les trois scènes en `gg`, me les montrer (ou les déposer), valider le style avec
Corentin, puis décliner en `fg`, `gf`, `ff`.

## 4. Les trois scènes pilotes

Format des images : vertical 4:5, 1024 × 1280 au moins, export `.webp` (qualité 80, moins de 200 Ko si possible).

| Scène | Fichier (remplacer `xx` par le code du type) | Prompt (après le bloc de style et la phrase sur les images jointes) |
|---|---|---|
| Double jambe réussie | `double_jambe-reussie-xx.webp` | [ROUGE] vient de plonger sous les bras de [BLEU] : épaule contre son bassin, les deux bras refermés derrière ses genoux, il le soulève et le renverse vers l'arrière. [BLEU] décolle du tapis, bras en l'air, surpris. Vue de côté légèrement en contre-plongée, instant juste avant la chute. |
| Double jambe bloquée par un sprawl | `double_jambe-bloquee-xx.webp` | [ROUGE] a plongé vers les jambes de [BLEU], mais [BLEU] a jeté ses jambes loin en arrière (sprawl) : hanches écrasées sur les épaules de [ROUGE], poitrine sur son dos, il le plaque au tapis. [ROUGE] est à plat ventre, bras tendus, l'attaque est arrêtée net. Vue de trois quarts en plongée. |
| Ceinture arrière réussie (gros moment, avec clip) | `ceinture_arriere-reussie-xx.webp` | [ROUGE] est passé dans le dos de [BLEU], bras verrouillés autour de sa taille, et l'arrache du sol en se cambrant vers l'arrière : [BLEU] est en l'air, à l'horizontale, jambes au-dessus des têtes. Instant le plus haut de la projection, vue de côté, forte contre-plongée, lumière de projecteur derrière eux. |

## 5. Le clip du gros moment (Higgsfield)

Un seul clip dans le pilote : la ceinture arrière réussie. Image de départ : `ceinture_arriere-reussie-xx.webp`.

> Animation manga, caméra presque fixe avec une légère poussée vers l'avant. Le lutteur rouge, verrouillé dans le dos
> du lutteur bleu, se cambre et le projette par-dessus lui ; le bleu décrit un arc et retombe sur le tapis, un nuage
> de poussière se soulève à l'impact. Mouvement rapide et puissant, lignes de vitesse, pas de changement de plan, pas
> de texte, les personnages et les maillots restent identiques à l'image de départ.

- Durée : 2 à 3 secondes. Format vertical 4:5. Sans son (le jeu joue ses propres sons).
- Export : `.mp4` (H.264), 720 × 900, moins de 1 Mo si possible ; fichier `ceinture_arriere-reussie-xx.mp4`.
- Le clip doit commencer sur l'image fixe (ou très près) : le jeu affiche l'image, puis lance le clip par-dessus.

## 6. Où déposer les fichiers

Dans `public/ui/scenes-bd/` (le dossier existe), sur la branche `claude/combat-3d-review-u1noi9`, avec les noms exacts
ci-dessus. Les quatre références vont dans le même dossier. Prévenir ensuite la discussion « combat 3D » : elle
branche les images et le clip dans l'écran (`src/page/ecrans/combat-bd.ts`) et vérifie le poids.

## 7. Liste à cocher du pilote

- [ ] 4 personnages de référence
- [ ] 3 scènes en `gg` — à valider par Corentin avant la suite
- [ ] 3 scènes en `fg`, `gf`, `ff` (9 images)
- [ ] 1 clip ceinture arrière en `gg` — à valider (rendu, poids) avant les trois autres
- [ ] 3 clips ceinture arrière en `fg`, `gf`, `ff`

## 8. Après le pilote (pour mémoire, rien à produire maintenant)

- Une case par action et par résultat (réussie, bloquée ou contrée), dans les quatre types.
- Clips réservés aux gros moments : grande projection, tombé, action spéciale.
- Le jeu devra savoir si le lutteur du joueur et l'adversaire sont un garçon ou une fille pour choisir le type de scène
  (à brancher : aujourd'hui les règles du combat ne le savent pas).
- Déclinaisons par lieu du monde (USA, Japon…) et par cadre (arène, dehors) : le décor et l'habillage changeront, les
  personnages rouge et bleu restent.
