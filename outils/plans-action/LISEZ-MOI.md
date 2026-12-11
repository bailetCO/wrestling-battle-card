# Plans des scènes d'action

Page de travail pour Corentin (artifact privé) : https://claude.ai/artifact/8ta9yCPhSn8WJ1QixY9h6t

Chaque scène d'action (double jambe, arraché de tête, hanché, bras à la volée) est découpée en 5 ou 6 plans. Pour
chaque plan : l'image de la vidéo modèle et notre pose, puis la description détail par détail (pieds, hanches, dos,
bras, tête de chacun, contact entre les deux) et une remarque libre. Corentin corrige, ajoute des plans ou des scènes,
puis « Copier » : le texte collé dans la discussion sert à régler les poses (`REGLES.monde.action.actions`).

- `donnees.py` : les descriptions de départ (écrites par Claude d'après les planches « vidéo / notre pose »).
- `gabarit.html` : la page (les changements sont gardés sur le téléphone ; `/*DONNEES*/[]` reçoit les scènes).
- Les images ne sont pas dans le dépôt (extraits de vidéos d'autres créateurs) : elles sont découpées des planches
  hors dépôt et publiées avec la page. Pour reconstruire : découper une image par plan (`img/<scène>-<n>.jpg`),
  mettre son chemin dans `image` de chaque plan, injecter les scènes en JSON dans le gabarit.
- Mettre la page à jour au même lien quand une scène s'ajoute (les changements de Corentin restent : ils sont
  rangés par scène et par plan).

## Régler une action d'après un croquis de profil (11/12/2026)

- `croquis-double-jambe.json` : chaque plan en angles vus de profil (dos, buste, tête, cuisse et tibia de chaque jambe, bras et
  avant-bras), avec la distance entre les deux bassins (`dz`). « sol » à la place d'un tibia : il est calculé pour que le pied touche le sol.
- `npx tsx outils/plans-action/croquis.ts outils/plans-action/croquis-double-jambe.json` : écrit `lignes.txt` (les lignes de pose à
  coller dans `REGLES.monde.action.actions`) et `boudins.json` ; `python3 outils/plans-action/croquis-dessin.py` en fait `profil.png`
  (en haut la pose écrite, en bas après les corps solides). Une seconde par essai, sans reconstruire le jeu.
- Toujours finir par une photo dans le vrai jeu.
