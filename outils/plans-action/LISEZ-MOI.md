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
