# Page « Système de combat »

Une page (artifact claude.ai) qui regroupe le système de combat : actions et effets, combos, duels, action spéciale,
effets passifs, et des propositions à cocher. Corentin y ajoute, modifie ou supprime, puis copie le résumé de ses
changements dans la discussion.

- `donnees.js` : le relevé (d'après `src/moteur/config.ts`, `src/moteur/combat.ts` et le cahier des charges § 4).
- `page.tpl.html` : la page ; `index.html` = la page avec les données dedans (c'est elle qu'on publie).
- Reconstruire : remplacer `/*DONNEES*/` de `page.tpl.html` par le contenu de `donnees.js`.
- Les changements de Corentin restent dans son navigateur (clé `wbc-systeme-combat-v1`) : garder les identifiants.
