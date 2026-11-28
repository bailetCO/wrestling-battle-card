# Intégrer une délégation WBC Studio

Version 2 (28 novembre 2026) : testée sur les 9 lutteurs de collection USA.

## Ce qui va où
- **PNG originaux** : restent dans le Google Drive du studio. Jamais dans le dépôt.
- **Images du jeu** : `public/lutteurs/<nation>/<id>/`, en WebP, fabriquées par le script :
  - `<niveau>.webp` : 1152 × 768, une par niveau atteignable (dès la rareté de départ) ;
  - `presentation-mini.webp` : 600 × 400, pour les mini-cartes de collection, le face-à-face et la fin de combat ;
  - `visage.webp` : 200 × 200, visage et épaules découpés dans la présentation, pour les petites
    vignettes rondes ou carrées (34 à 52 px).
  - Les fiches REF ne sont jamais copiées.
- **Registre** : `direction-artistique/studio/registre-illustrations.json`. Pour chaque lutteur : nom
  du studio et nom du jeu, empreintes des PNG sources, scénarios, cadrages, poids des fichiers, date.
- **Réglages à la main** : `direction-artistique/studio/reglages.json`
  - `noms` : écarts de nom validés par Corentin (ex. usa-10 : Darius Westford au studio, Darren
    Westford dans le jeu) ;
  - `cadrages` : le visage de chaque présentation (`x`, `y` : centre, en part de la largeur et de
    la hauteur ; `taille` : côté du carré, en part de la hauteur) et, si besoin, `scene` (position
    de l'image sur la carte, par défaut `50% 25%`).
- **Fichier lu par le jeu** : `src/page/illustrations-studio.ts`, généré par le script. Aucun autre
  code à toucher pour une nouvelle délégation.

## Étapes pour une délégation
1. **Simulation et planche** (n'écrit rien) :
   `python3 outils/importer_studio.py LIVRAISON.zip --planche /tmp/planche.png`
   Lire les ERREUR (bloquantes) et les ALERTE. Regarder la planche : un visage par lutteur dans
   un rond, puis chaque illustration dans le cadre réel de la carte.
2. **Cadrages** : ajouter chaque lutteur dans `reglages.json` (visage). Relancer la simulation
   jusqu'à ce que tous les visages soient entiers dans les ronds.
3. **Noms** : renommer les lutteurs validés dans `src/moteur/config.ts` (le nom seulement) et dans
   le cahier des charges ; chercher l'ancien nom partout (`grep`), y compris les textes du tutoriel.
   Un écart de nom voulu va dans `reglages.json` > `noms`. Le script ne renomme jamais.
4. **Écriture** : la même commande avec `--ecrire` (et `--remplacer` pour refaire un lutteur).
5. **Vérifier** : `npm test`, `npm run build`, `npm run captures`, photos des cartes sur téléphone,
   puis commit sur la branche dédiée.

## Protections du script
Empreintes des archives (manifeste) et des images (métadonnées), identifiant connu et unique,
rareté de départ identique, aucune image sous la rareté de départ, scénarios = registre de
répartition, format 1536 × 1024, écart de nom non validé signalé, même image en double refusée,
pas de double import sans `--remplacer`, jamais de déformation, qualité de compression mesurée
(alerte sous 32 dB), aucune écriture tant qu'il reste une erreur. En remplacement, les images qui
ne servent plus sont retirées. Les personnages actifs (cartes verticales, expressions) sont
laissés de côté : phase à part.

## Côté jeu
- Carte ouverte : l'illustration du niveau atteint (fusion comprise).
- Petits cadres : `portrait()` (présentation) ou `vignette()` (visage), dans `src/page/ecrans/commun.ts`.
- Images chargées seulement quand elles s'affichent (`loading="lazy"`).
- Les sauvegardes ne contiennent que les identifiants : un renommage ne les touche pas.
