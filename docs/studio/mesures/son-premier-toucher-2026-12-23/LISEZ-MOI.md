# Son au premier toucher (23/12/2026, nuit, 2 h à 2 h 40 heure de Saint-Barth)

Suite de WBC-11 (`../wbc11-2026-12-22/`). Version mesurée : 0.137.10 (« avant ») et la même avec la correction (« après »),
construites (`npm run build`), servies par l'outil lui-même sur le Mac (`outils/mesure-son/premier-toucher.mjs`, Chromium sans
fenêtre, 844 × 390, un navigateur neuf par passage, rien ne sort du Mac). **Mac très chargé** pendant toutes les mesures (le
studio vidéo et d'autres discussions travaillaient) : charge 46 à 89 au premier tour, puis 55 à 78. Les chiffres absolus sont
donc gonflés ; on compare « avant » et « après » mesurés en alternance, dans les mêmes conditions.

## Le problème

Un nouveau joueur ouvre le jeu ; à son premier toucher dans les menus, le jeu ouvre le haut-parleur (le « contexte audio » du
navigateur, `brancherDeblocage` de `src/page/son.ts`). Cette ouverture bloque la page d'un coup : **0,8 s sur le Mac calme**
(WBC-11), 0,9 à 1,5 s ici sous forte charge. Le premier toucher du joueur fige donc l'écran.

## La correction

`preparerSonAuChargement()` (`src/page/son.ts`, appelée par `src/page/main.ts`) ouvre le haut-parleur pendant la **barre de
chargement** du jeu, si le son est allumé : on attend que le logo STUDIO COCOACH soit parti et que la barre soit dessinée. La
barre avance selon l'horloge : le gel la fait sauter en avant, sans rallonger le chargement. Le premier toucher ne fait plus que
« relancer » le haut-parleur et jouer un son vide (ce que demandent les iPhone), comme avant. Test : `tests/son-chargement.test.ts`.

**Essai 1, abandonné** (`essai1-*.txt`) : préparer le haut-parleur dès l'écran d'ouverture, pendant le logo. Le toucher ne
gelait plus, mais le gel tombait pendant le logo et **retardait tout le chargement** (fin à 8,4 à 9,5 s au lieu de 5,7 à 9,5 s
avant) : le logo ne peut pas s'effacer pendant que la page est bloquée, et la barre ne part qu'après lui.

## Avant / après (correction retenue, 4 passages chacun, en alternance)

| | Avant | Après |
|---|---|---|
| Pire image dans les 2 s après le premier toucher | 1 450 · 1 417 · 900 · 950 ms | **67 · 67 · 33 · 17 ms** |
| Ouverture du haut-parleur | dans le toucher : 0,9 à 1,5 s | pendant la barre (2,5 à 4,1 s après l'ouverture) : 0,9 à 1,6 s |
| Fin de l'écran de chargement | 7,2 · 8,5 · 5,7 · 5,7 s | 7,0 · 7,3 · 5,8 · 5,7 s (pas plus long) |
| Pire image pendant l'ouverture | 517 · 900 · 383 · 333 ms | 1 267 · 967 · 900 · 883 ms (le gel est passé dans la barre) |
| Erreurs de la page | 0 | 0 |

Premier essai isolé, avant toute retouche de l'outil : avant 833 ms (ouverture du haut-parleur 818 ms dans le toucher), après 83 ms.

## Ce qui reste à voir

- **Sur un vrai iPhone** (séance de Corentin) : ouvrir le jeu, attendre le menu, toucher l'écran : pas de gel ; le son marche
  ensuite (clics, musique). Et si une autre appli joue de la musique : ouvrir le jeu sans toucher l'écran ne doit pas la couper.
- Le coût de l'ouverture sur iPhone n'est pas connu (jamais mesuré) : c'est la barre qui l'absorbe maintenant.

## L'outil

`PLAYWRIGHT=/Users/coco/Projects/wbc-lot1/package.json node outils/mesure-son/premier-toucher.mjs <dossier dist> <étiquette> [passages] [port]`
(mode d'emploi en tête du fichier). Chaque ligne `{…}` d'un relevé est un passage : endroit touché, état du haut-parleur avant et
après, pire image, longues tâches, temps de l'événement du toucher, création et relance du haut-parleur, fin du logo et du chargement.
