# Mesure de fin de lot · règles du lot F (22/12/2026, 14 h 27)

Version : branche `claude/lot-f-regles-9146fe` (J11 compris : « Le tapis se déroule… » attend les 19 prises), construite
(`npm run build`), servie sur le Mac (`outils/mesure-f2/mesurer.mjs`, 2 passages, Chromium sans fenêtre, carte graphique du Mac,
Mac au calme : charge 5). Rapports complets : `passage-1.txt`, `passage-2.txt`.

| | Passage 1 | Passage 2 | F2 « après » (21/12, soir) |
|---|---|---|---|
| Séquence partie après l'ouverture | 7,5 s | 7,6 s | 7,5 à 7,6 s |
| Images par seconde | 60 | 60 | 59,7 à 59,8 |
| 90 s de jeu en | 90,6 s | 90,5 s | 90,6 s |
| Prises | 19/19 | 19/19 | 19/19 |
| Pire image hors début de garde | 28 ms | 36 ms | 87 à 92 ms |
| Gel au début de la garde | 656 ms | 645 ms | ≈ 0,7 s |

- Les à-coups au premier usage d'une prise (80 à 90 ms hier) tombent à 28-36 ms au pire : les prises sont chargées avant le combat.
- Le temps avant la séquence ne bouge pas ici : les prises sont sur le Mac. Sur un téléphone, J11 peut ajouter jusqu'à 4 s à
  « Le tapis se déroule… » (plafond), à vérifier pendant la séance iPhone.
- Le gel au début de la garde reste (WBC-11, fiche dans studio-commun, `missions/WBC-11.md`).
