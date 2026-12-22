# Mesure F2 bis (WBC-06), nuit du 22-23/12/2026, vers 4 h 45-5 h (heure du Mac)

Même outil (`outils/mesure-f2/mesurer.mjs`), même séquence de 90 s, même Mac, version construite de la branche de nuit
`claude/lot-f-nuit-d323fc` (WBC-04 + F5 + F4 + F3 + F2 bis), servie comme GitHub Pages (port 5195).

## 1. Trois passages d'affilée (`passage-1.txt` à `passage-3.txt`) : Mac saturé, à ne pas comparer seuls

52,4 à 53,9 i/s, P95 30 à 35 ms, pire 174 à 178 ms, gel de départ 1,9 à 2,8 s ; 19/19 prises, 0 calcul de secours, 10-2.
La charge du Mac est passée de 26 à 113 pendant ces passages (un rendu vidéo tournait : ffmpeg et plusieurs Chromium, sans doute
WATW), la 3D prenait 3,7 à 4,2 ms par image au lieu de 1,4, et l'outil a même mal reconnu la fréquence de l'écran (90 Hz). Ces
chiffres disent surtout que le Mac était occupé.

## 2. Comparaison alternée, à charge comparable (`comparaison-alternee/`)

Version d'hier (F2.5, sans F2 bis, port 5196) et version de nuit (avec F2 bis, port 5195), l'une après l'autre, deux tours
(charge entre 28 et 68).

| | Hier, tour 1 | Nuit, tour 1 | Hier, tour 2 | Nuit, tour 2 |
|---|---|---|---|---|
| Images par seconde | 59,4 | 59,7 | 59,3 | 58,0 |
| 90 s de jeu en | 91,2 s | 91,3 s | 91,2 s | 91,8 s |
| Règles, par image | 0,22 ms | 0,08 ms | 0,22 ms | 0,10 ms |
| 3D, par image | 1,72 ms | 1,62 ms | 1,65 ms | 2,41 ms |
| Pire image, double jambe | 158,7 ms | 35,8 ms | 186,1 ms | 115,4 ms |
| Pire image, simple jambe | 148,9 ms | 50,9 ms | 109,9 ms | 82,3 ms |
| Pire image, tour de hanche | 155,0 ms | 24,0 ms | 95,9 ms | 92,0 ms |
| Pire image, sprawl et contre | 98,2 ms | 120,2 ms | 214,6 ms | 136,5 ms |
| Gel au début de la garde | 1,12 s | 1,42 s | 1,12 s | 1,79 s |

## Ce qu'on peut dire honnêtement

- F2 bis fait bien ce qu'il doit dans les règles : leur calcul par image passe de 0,22 à 0,08-0,10 ms, et hors navigateur la
  séquence de 90 s passe de 4,5 s de calcul à 52 ms (le combat reste identique au bit près : même journal, même score).
- Dans le navigateur, au premier tour, les pires images des prises tombent de 149-159 ms à 24-51 ms. Au second tour, le gain est
  moins net (le Mac était plus chargé pendant la version de nuit : 3D à 2,41 ms) : des pics de plus de 100 ms restent, dans les
  deux versions et dans toutes les tranches, ce qui montre qu'ils viennent de la charge du Mac et pas des prises.
- Le gel au début de la garde (1,1 à 1,8 s cette nuit, 0,7 s hier soir au calme) n'est pas touché par F2 bis : c'est la fiche à
  part proposée (WBC-11, trace Chrome), question J12.
- À refaire sur un Mac au calme (sans rendu vidéo) et sur iPhone, pour des chiffres propres.
