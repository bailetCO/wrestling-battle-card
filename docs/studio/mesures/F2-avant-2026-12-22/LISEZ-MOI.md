# Mesure F2 « avant » (lot F2.3, 22/12/2026)

La séquence de mesure de 90 s (lot F2.2) jouée deux fois sur la **vraie version construite** du jeu (0.137.3, branche
claude/dev-local, AVANT la correction WBC-04), servie comme GitHub Pages sous `/wrestling-battle-card/`.

- Appareil : Mac de Corentin (Intel Iris Plus Graphics), Chromium sans fenêtre (Playwright), carte graphique active (Metal),
  844 × 390, dpr 1. Outil : `outils/mesure-f2/mesurer.mjs` (mode d'emploi en tête du fichier).
- Relevés complets : `passage-1.txt`, `passage-2.txt` (le jeton de connexion anonyme a été retiré). Photo au milieu de la
  séquence : `passage-1-milieu.png`.

## Le résultat

| | Passage 1 | Passage 2 |
|---|---|---|
| 90 s de jeu en | 192 s réelles (×2,13) | 212 s réelles (×2,36) |
| Images par seconde (moyenne) | 5 | 4,4 |
| Temps par image : médian / P95 / pire | 190 / 397 / 852 ms | 211 / 426 / 1 117 ms |
| Calcul de la 3D par image | 192 ms | 216 ms |
| Prises chargées | 0 sur 19 (19 en erreur 404) | 0 sur 19 (19 en erreur 404) |
| Calculs de secours des poses | 2 799 (179 s en tout) | 2 775 (197 s en tout) |
| Score | 10–2 | 10–2 |

Toutes les tranches sont touchées de la même façon (3,6 à 6,3 images/s, 100 % d'images en retard) : le défaut n'est pas une
prise en particulier, c'est le calcul de secours des poses, image après image, parce qu'aucune prise n'est trouvée.

## La cause (WBC-04, confirmée)

Dans la version construite, la 3D (`monde.js`) cherche les prises à la racine du site (`/clips/double-jambe.json`) au lieu de
`/wrestling-battle-card/clips/double-jambe.json` : 404 pour les 19 prises. Le serveur de développement ne montre pas le défaut
(il charge les sources) : sur lui, toutes les prises sont chargées et le jeu tourne à 60 images/s, 90 s de jeu en 99 s réelles
(×1,10), avec seulement une saccade de 1,2 à 2,4 s au premier usage de chaque prise.

## Comparaison avec la mesure de ChatGPT (site public 0.137.2, navigateur sans carte graphique)

7,04 images/s, intervalle médian 133 ms, pire 462 ms, 52 s de combat jouées en 90 s réelles, fluidité visuelle 1,9/5,
ralentissement vers la 64e seconde. Même ordre de grandeur : le défaut est le même sur le site public.

## Ce qui reste

- Le Mac sans fenêtre n'est pas un téléphone : la séance iPhone (1 + 1 passages) complète cette mesure.
- Après la correction (F2.4 : `base: './'` pour `monde.js`, et la copie des prises dans `outils/apercu-jeu`), la même mesure
  (F2.5) avec le même outil : 3 + 3 passages.

## Correction du 22/12 vers 3 h 15 : la charge du Mac compte beaucoup « avant »

Une mesure de contrôle « avant » (même version, même outil, `passage-controle-0314.txt`), faite quand le Mac était moins chargé,
donne **10,8 images par seconde et 90 s de jeu en 101 s réelles (×1,12)**, avec toujours 19 prises sur 19 en 404 et 3 213
calculs de secours (≈ 97 s en tout). Les deux premiers passages (4,4 à 5 i/s, ×2,13 et ×2,36) avaient tourné pendant que le Mac
était très occupé (charge moyenne sur 15 minutes de 31 : rendu vidéo de l'épisode 4 de WATW, construction et tests en même
temps). Conclusion honnête : avant la correction, la fluidité dépend fortement de la charge de l'appareil (de 4 à 11 images par
seconde sur ce Mac), parce que la 3D recalcule chaque pose à chaque image (≈ 90 à 200 ms) ; après la correction, elle reste à
60 images par seconde (1,5 ms de 3D par image), quelle que soit la charge mesurée cette nuit.
