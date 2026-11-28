# Intégrer une délégation WBC Studio (procédure, version pilote)

Testée sur Marcus Stonewell (usa), 28 novembre 2026.

## Ce qui va où
- **PNG originaux** : restent dans le Google Drive du studio. Jamais dans le dépôt.
- **Images du jeu** : `public/lutteurs/<nation>/<id>/`, en WebP, fabriquées par le script :
  - `<niveau>.webp` : 1152 × 768, une par niveau atteignable (dès la rareté de départ) ;
  - `presentation-mini.webp` : 600 × 400, pour les petits cadres (collection, vignettes, face-à-face).
  - Les fiches REF ne sont jamais copiées.
- **Registre** : `direction-artistique/studio/registre-illustrations.json` (empreintes des PNG
  sources, scénarios, cadrages, date). C'est la trace de ce qui a été importé.
- **Fichier lu par le jeu** : `src/page/illustrations-studio.ts`, généré par le script.

## Étapes
1. Simulation (n'écrit rien) :
   `python3 outils/importer_studio.py LIVRAISON.zip --ids id1,id2`
   Lire les ERREUR (bloquantes) et ALERTE (noms différents, métadonnées incomplètes…).
2. Renommer les lutteurs validés par Corentin dans `src/moteur/config.ts` et le cahier des charges
   (le script ne renomme jamais).
3. Écriture : la même commande avec `--ecrire`.
4. Cadrage : si une tête est coupée, changer `cadrage` (carte) ou `cadrage_vignette` (petits cadres)
   dans le registre, puis relancer avec `--ecrire --remplacer`.
5. Vérifier : `npm test`, `npm run build`, photos sur téléphone, puis commit sur la branche dédiée.

## Protections du script
Empreintes des archives et des images, identifiant connu et unique, rareté de départ identique,
pas d'image sous la rareté de départ, scénarios = registre de répartition, format 1536 × 1024,
pas de double import sans `--remplacer`, jamais de déformation, aucune écriture s'il reste une erreur.
Les personnages actifs (cartes verticales, expressions) sont laissés de côté : phase à part.
