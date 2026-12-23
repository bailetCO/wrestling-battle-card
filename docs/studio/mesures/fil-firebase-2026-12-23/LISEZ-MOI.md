# Fil Firebase contre relais public (23/12/2026, 8 h 18 à 8 h 49, heure de Saint-Barth)

Tableau et conclusions : `docs/studio/FIL-FIREBASE.md`, partie 2. Outils : `outils/fil-firebase/` (mode d'emploi en tête de chaque fichier).
Chromium sans fenêtre, 844 × 390, un navigateur neuf par téléphone. La charge du Mac est en tête de chaque relevé.

- `firebase-1` et `-2` : avant les corrections de la relecture ; `firebase-3` : après ; `firebase-4` et `-5` : après la fusion de main (0.137.15).
  Le fil n'a pas changé dans le déroulement normal d'un combat. `firebase-3` : le trou de 7 s (écran de l'invité à 7 images par seconde).
- `relais-1` à `-4` : broker.emqx.io, le premier relais du jeu, réglages d'aujourd'hui.
- `relais-9-par-seconde` : `envoiInviteHz` passé de 15 à 9 le temps de la mesure (modification jetée).
- `temoin-sans-trajet` : la base imitée sans trajet ajouté, sur un Mac très chargé : ce que coûtent les navigateurs eux-mêmes.
- `debit-relais.txt` : combien de messages chaque relais laisse passer, selon le débit.
- `ecran-attente.png`, `ecran-mesure.png` : ce que l'administrateur voit quand l'essai est allumé.
- « 1 refus » dans les relevés Firebase est normal : en partant, le jeu efface sa place, puis le serveur veut l'effacer aussi.
