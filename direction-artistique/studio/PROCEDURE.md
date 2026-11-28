# Intégrer des illustrations WBC Studio dans le jeu

Version 3 (28 novembre 2026), utilisée pour les 10 lutteurs USA et Darius Westrell.
Outil : `outils/importer_studio.py` (Python 3 et Pillow). Tests de l'outil : `npm run tester-import`.

## Ce que Corentin transmet
Pour chaque délégation, **une seule archive** suffit :
- `WBC_<DELEGATION>_INTEGRATION_V<n>.zip`, avec :
  - `manifeste_<DELEGATION>.json` (liste des archives et leurs empreintes SHA256) ;
  - `01_Exports/<id>_<Nom>.zip` : une archive par lutteur (`metadata.json`, `reference.png`,
    `presentation.png` et une image par niveau dès la rareté de départ : `commune.png` … `champion.png`) ;
  - `02_Registres_<DELEGATION>/` : registres de répartition et de profils (CSV séparés par `;`).
- Ou, pour un lutteur corrigé : **son archive seule** (`<id>_<Nom>.zip`).
- Plusieurs délégations peuvent être données d'un coup : chaque archive est contrôlée à part.

Formats acceptés : exports 3.1 à 3.3 (dimensions écrites `[1536, 1024]` ou `1536x1024`,
métadonnées avec ou sans empreintes d'images, registres présents ou non). Rien n'est rejeté pour
une simple différence de format ; un contrôle impossible devient une ALERTE, pas une erreur.

Formats d'images attendus :
- lutteur de collection : 1536 × 1024 (horizontal), sans bandeau ni cadre ;
- personnage actif (ex. Darius) : `illustrations/*.png` en 1024 × 1536, `expressions/<humeur>.png`
  en 1024 × 1024 (7 expressions : neutre, content, malin, vaincu, vainqueur, arrogant, mefiant).

Informations à donner en plus, seulement si besoin :
- un **nom du jeu différent** du nom du studio (sinon le nom du studio est repris tel quel) ;
- un **personnage spécial** nouveau (hors collection) : son identifiant et les niveaux de carte affichés.

## Ce qui va où
- **PNG originaux** : restent dans le Drive du studio. Jamais dans le dépôt.
- **Images du jeu** (WebP, proportions gardées, jamais étirées) :
  - collection : `public/lutteurs/<nation>/<id>/` → `<niveau>.webp` (1152 × 768),
    `presentation-mini.webp` (600 × 400), `visage.webp` (200 × 200) ;
  - personnages spéciaux : `public/personnages/<id>/` → `<niveau>.webp` (1024 × 1536, aussi en
    pleine illustration), `presentation-mini.webp` (400 × 600), `visage.webp`, `expressions/<humeur>.webp` (512 × 512).
  - Fiches REF, cartes finales à bandeau, niveaux non affichés : jamais copiés (empreintes notées).
- **Registre** : `direction-artistique/studio/registre-illustrations.json` (noms studio et jeu,
  historique des noms, empreintes des sources, scénarios, cadrages, poids, date).
- **Réglages à la main** : `direction-artistique/studio/reglages.json` (`noms`, `cadrages`, `speciaux`).
- **Fichier lu par le jeu** : `src/page/illustrations-studio.ts`, généré. Aucun autre code à toucher.

## Procédure pour une délégation (ex. Russie)
1. **Noms** : `npm run importer -- WBC_RUSSIE_INTEGRATION_V1.zip` (simulation, gratuite).
   Chaque nom différent est signalé (ALERTE). Après accord de Corentin, renommer dans
   `src/moteur/config.ts` (le nom seulement) et dans le cahier des charges ; chercher l'ancien nom
   partout (`grep`), tutoriel compris.
2. **Cadrages** : `npm run importer -- WBC_RUSSIE_INTEGRATION_V1.zip --planche /tmp/planche.png`.
   Regarder la planche : un visage par lutteur dans un rond, puis chaque image dans le cadre réel de
   la carte. Régler `reglages.json > cadrages > <id> > visage` (x, y : centre ; taille : côté du carré,
   en part du petit côté) jusqu'à ce que chaque visage soit entier.
3. **Simulation finale** : plus aucune ERREUR, ALERTES comprises et acceptées.
4. **Écriture** : `npm run importer -- WBC_RUSSIE_INTEGRATION_V1.zip --ecrire --rapport /tmp/rapport.md`.
5. **Vérifier** : `npm run verifier-types`, `npm test`, `npm run build`, `npm run captures`, photos des
   cartes sur téléphone ; puis commit sur une branche dédiée.
6. **Publier** : skill `/publier` (nouvelle version et « Quoi de neuf ? »).

## Protections
- Empreintes : archive ↔ manifeste, image ↔ métadonnées (quand elles existent).
- Identifiant connu et unique ; aucune création de lutteur ; un identifiant présent dans deux archives est refusé.
- Personnages protégés refusés : Cocoach (toutes ses variantes) et les Champions du Monde des nations (`champion-*`).
- Rareté de départ identique au jeu ; aucune image sous la rareté de départ ; scénarios = registre de répartition.
- Ressources manquantes, formats faux, même image utilisée deux fois : refusés.
- Qualité de compression mesurée (alerte sous 32 dB).
- **Réexécutable** : un lutteur déjà à jour n'est pas retouché ; une image identique n'est pas réécrite ;
  de nouvelles images pour un lutteur déjà importé demandent `--remplacer` ; un nom changé au studio
  avec les mêmes images met seulement le registre à jour (historique gardé).
- **Retour arrière** : chaque écriture garde un point de retour dans `.importations/` ;
  `npm run importer -- --annuler` revient à l'état d'avant la dernière écriture (à répéter pour remonter
  plus loin). Le commit Git reste le point de retour principal.
- Un lutteur de collection livré comme « personnage actif » est mis de côté (ALERTE) : ce passage
  demandera une étape dédiée (son identifiant et ses illustrations de collection seront gardés).

## Côté jeu
- Carte : l'illustration du niveau atteint (fusion comprise) ; la rareté est écrite par le jeu.
- Petits cadres : `portrait()` (présentation) et `vignette()` (visage) dans `src/page/ecrans/commun.ts`.
- Dialogues : `portraitPersonnage(qui, humeur)` ; chaque réplique peut avoir une `humeur`.
- Images chargées seulement quand elles s'affichent (`loading="lazy"`).
- Les sauvegardes ne contiennent que les identifiants : un renommage ne les touche pas.
