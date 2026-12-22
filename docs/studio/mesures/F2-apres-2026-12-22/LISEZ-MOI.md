# Mesure F2 « après » (lot F2.5, 22/12/2026, vers 3 h)

La même séquence de mesure de 90 s, avec le même outil (`outils/mesure-f2/mesurer.mjs`) et sur le même Mac, que la mesure
« avant » (`../F2-avant-2026-12-22/`), mais sur la version construite AVEC la correction WBC-04 (branche claude/lot-f-suite,
commit 79761398 : `base: './'` pour monde.js), servie comme GitHub Pages sous `/wrestling-battle-card/`. Trois passages.

## Avant / après

| | Avant (2 passages) | Après (3 passages) |
|---|---|---|
| 90 s de jeu en | 192 et 212 s réelles (×2,13 et ×2,36) | 90,6 s réelles, trois fois (×1,01) |
| Images par seconde (moyenne) | 5 et 4,4 | 59,8 · 59,7 · 59,7 |
| Temps par image : médian / P95 | 190-211 / 397-426 ms | 16,5 / 17,5 ms |
| Pire image | 852 et 1 117 ms | 90 · 92 · 87 ms (hors départ) ; ≈ 0,7 s au tout début de la garde |
| Calcul de la 3D par image | 192 et 216 ms | 1,4 à 1,75 ms |
| Prises chargées | 0 sur 19 (19 en 404) | 19 sur 19 |
| Calculs de secours des poses | ≈ 2 800 | 0 |
| Score | 10–2 | 10–2 |

Toutes les tranches tournent à 59,3-60 images par seconde ; 0,2 à 0,5 % d'images en retard. Les seules réponses en erreur sont
deux réglages du serveur absents (Firestore reglages/beach et reglages/evenements, 404) et la synchronisation d'horloge de la
connexion anonyme (400) : sans lien avec WBC-04, déjà présents avant.

## Ce qui reste : WBC-06 (« F2 bis »)

- Un gel d'environ 0,7 s dans la première seconde de la garde (premières images de la 3D) : premier rendu, préparation des
  modèles ou des ombres, à qualifier.
- De petits à-coups de 80 à 90 ms la première fois que chaque prise sert (double jambe, simple jambe, tour de hanche, sprawl) :
  sous les 100 ms de l'objectif de ChatGPT, mais visibles à l'œil attentif.
- Sur le serveur de développement, ces premiers usages coûtaient 1,2 à 2,4 s : c'était surtout le chargement à la demande des
  sources par le serveur, absent de la version construite.

## Conditions

Mac de Corentin (Intel Iris Plus Graphics), Chromium sans fenêtre (Playwright), carte graphique active, 844 × 390, dpr 1. Pendant
la mesure, des assistants travaillaient en tâche de fond (lecture de fichiers) : la charge du Mac n'était pas nulle, comme
pour la mesure « avant ». Reste à faire : la séance iPhone (3 + 3 passages après la publication de la correction).
