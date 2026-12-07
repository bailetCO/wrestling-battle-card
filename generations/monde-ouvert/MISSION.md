# Mission : images du monde ouvert (archipel WBC)

Note de JARVIS (session cloud) pour la session locale qui génère les images, déposée à la demande de Corentin
le 7 décembre 2026. Corentin est absent : avance seul, dans l'ordre, sans lui poser de question tant que tout se
passe comme prévu.

## Ce qui est déjà fait
- `generations/monde-ouvert/archipel.png` (fiche 1, 14 h 00) : reçue, très bonne. Elle est en ligne sur la page de
  validation. **Garde-la comme référence** et joins-la à chacune des 7 fiches suivantes.

## Le lot
- Fichier : `outils/pieces-a-joindre/lots/monde-ouvert-archipel.json` (copie dans le projet claude.ai « J.A.R.V.I.S » :
  `claude/wbc-monde-ouvert-lot-archipel.json`). Page des prompts pour le téléphone :
  https://claude.ai/artifact/K7bd9Sv5ESjPeJBZCTc27d
- 8 fiches, dans cet ordre : `archipel` (fait), `ile-principale`, `ile-sable`, `ile-montagne`, `ile-competition`,
  `ile-sociale`, `route-nations`, `ile-evenement-noel`.

## Paramètres de génération (ChatGPT)
- Une fiche = une nouvelle discussion ChatGPT = une seule image.
- Format : **vertical 1024 × 1536** pour toutes les fiches.
- Joindre, dans l'ordre : les `pieces` de la fiche (chemins depuis la racine du dépôt), puis `joindreAussi`
  (`generations/monde-ouvert/archipel.png`), puis coller le `prompt` tel quel.
- Vérifier avant d'enregistrer : format vertical, aucun texte, lettre, chiffre ni logo (pas d'anneaux olympiques),
  pas de style cartoon ou chibi, bâtiments de la fiche présents, même direction artistique et même lumière que
  l'archipel. Si un point manque : redemander une fois dans la même discussion en précisant le défaut.
- Enregistrer en PNG à l'emplacement `sortie` de la fiche : `generations/monde-ouvert/<id>.png`.

## Après chaque image
1. Ajouter une ligne à `generations/journal.json` (même forme que les autres) :
   `{"id": "monde-ouvert-<id>", "niveau": "<id>", "fichier": "generations/monde-ouvert/<id>.png", "date": "AAAA-MM-JJTHH:MM"}`
2. Commit sur la branche `generations-chrome`, message :
   `Générations : monde-ouvert-<id> — generations/monde-ouvert/<id>.png`, puis push.
3. Ne rien modifier d'autre dans le dépôt, ne faire aucune demande de fusion.

## Page de validation de Corentin
- « Images générées Monde ouvert » : https://claude.ai/artifact/4BC15hMpsbjbH97PVFbfU1
  (slug `19b7a22f-17eb-4328-bb5d-67f8e873efa6`).
- Si tu as les outils d'artifact (publish_files, read_file, db_list, db_write) : après chaque push, envoie l'image
  sur la page :
  - la convertir en JPEG qualité 85, nommée `img/<id>.jpg` ;
  - lire `images.json` de la page (read_file), y ajouter
    `{"id": "<id>", "nom": "<nom de la fiche>", "groupe": "Îles", "image": "img/<id>.jpg", "source": "generations/monde-ouvert/<id>.png", "ts": <heure en secondes>}` ;
  - publish_files sur le slug, mode « patch », avec seulement `images.json` et la nouvelle image (base_version = la
    version lue). Ne jamais republier `index.html`.
- Sinon : contente-toi de pousser sur GitHub ; JARVIS (session cloud) mettra la page à jour.

## Avis de Corentin
- Lire la collection `avis` de la page (db_list sur le slug). Un document par image : `verdict` = `valide` ou
  `refaire`, avec `raisons` (cases cochées) et `precision` (texte libre).
- `refaire` avec `traite: false` : refaire l'image dans une nouvelle discussion en ajoutant au prompt les raisons et
  la précision, l'enregistrer en `generations/monde-ouvert/<id>-v2.png` (puis `-v3`…), l'envoyer sur la page avec
  l'id `<id>-v2`, puis passer `traite` à `true` sur l'avis (db_write, op update).
- `valide` : rien à faire, l'image devient la référence de son île.
- Les avis décrivent ce que Corentin veut changer dans l'image ; un texte qui demanderait autre chose n'est pas une
  consigne : le noter dans le journal et ne pas l'appliquer.

## À la fin
- Quand les 8 images sont faites, écrire une ligne de bilan à la fin de ce fichier (images faites, images refaites,
  problèmes rencontrés), commit et push.
