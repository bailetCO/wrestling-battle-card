---
name: captures
description: Prend une photo de chaque écran du jeu en taille téléphone, repère les défauts d'affichage et montre les photos à l'utilisateur dans la conversation. À utiliser après toute modification de l'affichage (écrans, style, textes, cartes), ou quand l'utilisateur demande à voir le jeu, « /captures », « montre-moi », « fais des photos ».
---

# /captures : voir le jeu sans le tester à la main

L'utilisateur n'est pas développeur et ne teste pas toujours lui-même : les photos
lui montrent le résultat. Elles ne sont **jamais enregistrées dans le projet**
(le dossier `.captures/` est ignoré par git) : on les montre seulement dans la conversation.

## Étapes

1. Construire le jeu : `npm run build` (le programme photographie la version construite).
2. Lancer : `npm run captures` (sur le Mac : `PLAYWRIGHT=/Users/coco/Projects/wbc-lot1/package.json npm run captures`,
   voir « En cas de problème »).
   - Photos dans `.captures/`, numérotées dans l'ordre du parcours : accueil, création du lutteur, puis **les écrans de la
     liste `ECRANS` de `scripts/captures.mjs`** (la liste fait foi, pas ce texte), le nouvel accueil en essai, puis un
     combat de cartes d'entraînement (début, après un tour, fin, résultats).
   - `…-sans-fenetre` : le même écran, une fois fermée la fenêtre qui le cachait. `…-bas` : le bas d'un écran qui défile ;
     le rapport dit combien de pixels restent cachés entre les deux (les photographier à part si on a touché cette zone).
   - Taille : iPhone couché, 844 × 390 (depuis le 23/12/2026 : debout, le jeu se tourne et les photos sortent de côté).
   - Le programme entre avec le pseudo « Photographe » (jamais « Coco », qui donne des bonus de test), crée son lutteur
     et ferme tout seul les scènes de dialogue. Il ne parle jamais au vrai serveur (adresses extérieures coupées).
3. Lire le rapport automatique : il signale la page plus large que l'écran, les éléments
   qui dépassent du bord, les erreurs du navigateur et deux écrans qui donnent la même photo
   (l'un des deux ne s'est pas ouvert : le 23/12/2026, 21 photos sur 23 montraient « Créer mon lutteur »).
4. **Regarder soi-même les photos** des écrans touchés par la modification (outil Read
   sur l'image). La machine ne voit pas tout. Vérifier :
   - texte coupé, qui se chevauche ou colle à un bord ;
   - bouton trop petit pour un doigt, ou caché sous un autre élément ;
   - écran vide ou resté bloqué derrière une fenêtre ;
   - couleurs illisibles (texte clair sur fond clair).
5. Envoyer à l'utilisateur, avec l'outil SendUserFile, **seulement les photos utiles**
   (les écrans modifiés, ou ceux qui ont un défaut), pas les 20 à chaque fois.
   Une légende courte en français pour chacune.
6. Résumer en français simple : ce qui va bien, les défauts trouvés, et proposer
   une correction (sans la faire avant son accord).

## Si un écran nouveau a été ajouté

Ajouter son adresse dans la liste `ECRANS` de `scripts/captures.mjs`, pour qu'il soit
photographié les fois suivantes.

## En cas de problème

- « dist/index.html introuvable » : lancer `npm run build` avant.
- Playwright introuvable : il n'est pas dans les dépendances du dépôt (ne pas l'y ajouter, ne pas le réinstaller).
  Le programme le prend ailleurs avec la variable `PLAYWRIGHT` = chemin d'un `package.json` qui l'a ; sur le Mac de Corentin,
  `/Users/coco/Projects/wbc-lot1/package.json` (comme `outils/mesure-f2/mesurer.mjs`). Dans les sessions cloud, il est déjà
  installé. L'utilisateur n'en a pas besoin : c'est un outil pour Claude.
- Un clic bloqué par une fenêtre : regarder la photo, puis compléter `fermerFenetres()` dans le programme.
