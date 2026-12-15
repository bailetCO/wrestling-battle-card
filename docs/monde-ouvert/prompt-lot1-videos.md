# Prompt de lancement : lot 1 des combats 3D (les vidéos du club)

Écrit le 15/12/2026 à la demande de Corentin, pour ouvrir une nouvelle discussion alignée. À copier tel quel.

---

Bonjour ! On lance le **lot 1 des combats 3D** de Wrestling Battle Card : transformer les vidéos que j'ai tournées
au club en scènes 3D pour nos deux lutteurs. Réponds-moi toujours en français simple. Mes questions et mes choix passent
par des QCM.

## 1. Avant tout (lecture et branche)

- Lis CLAUDE.md, puis `docs/studio/JOURNAL-DE-BORD.md` (entrées du 14/12 sur les combats 3D). Lis ensuite
  `docs/monde-ouvert/plan-combats-3d.md` : lot 0 fait, lot 1 = maintenant.
- Le code du lot 0 n'est **pas encore sur main**. Il est sur la branche `claude/kind-volta-60569n` : lecteur de clips à
  deux, mains posées, pieds au sol, corps solides, impact et ralentis, page de preuve, fichiers de prises.
  - Fusionne `origin/claude/kind-volta-60569n` dans ta propre branche dès le départ, et ne modifie jamais cette branche.
  - Lance ensuite `npm test`.
- Les fichiers à connaître :
  - `src/moteur/clip-a-deux.ts` : versions, `versionDuDuel`, `solidifier`, `pousseeLisse`, `piedsAuSol`.
  - `src/moteur/impact.ts` : `horloge` et ralentis.
  - `src/moteur/clip-fichier.ts`.
  - `REGLES.combat3d` dans `src/moteur/config.ts` : les poses clés, les mains, le meneur, les instants forts et les
    ralentis de la double jambe servent de modèle.
  - `outils/clips/cuire.ts`, qui donne `public/clips/<prise>.json`.
  - `src/monde/scene-clip.ts` et la page `outils/preuve-prise/`.
  - Pour régler une pose d'après un profil : `outils/plans-action/`, avec `croquis.ts` et son LISEZ-MOI.
- Les rôles dans le moteur et dans la scène 3D :
  - les 4 versions sont réussie, écrasée (= la défense), contrée et bloquée (= même famille, personne ne marque) ;
  - dans la scène 3D, l'attaquant est « aventurier-sport » (haut blanc) et le défenseur est « malik » (rouge) ;
  - caméra de côté : l'attaquant apparaît à droite.
  - **Attention** : sur mes vidéos, l'attaquant devait porter le maillot rouge. Vérifie qui attaque sur chaque vidéo et
    ne confonds pas avec les couleurs de la 3D.

## 2. Récupérer mes vidéos

- **Cette discussion tourne sur mon Mac** (app Claude, Claude Code en local) : le connecteur Google Drive est bloqué par
  Google (« claude.ai n'a pas terminé la procédure de validation », 15/12/2026).
- Les vidéos sont dans le dossier `~/Movies/VideoReferenceCombat3D`, que j'ai téléchargé de mon Drive
  (`WBCStudioV3/12_Integration_Claude/VideoReferenceCombat3D`). S'il est ailleurs, demande-moi où.
- **Les outils** :
  - il faut `ffmpeg` et `ffprobe` ; s'ils manquent, propose-moi de les installer (Homebrew : `brew install ffmpeg`) ;
  - pour les planches 3D, il faut Playwright et Chromium (`npx playwright install chromium`).
  - Ne lance une installation qu'après mon accord.
- Les vidéos montrent des membres du club. Règles :
  - elles restent **hors du dépôt GitHub** : ne les copie jamais dans le dossier du jeu, travaille dans un dossier à côté ;
  - aucune image n'est publiée en dehors des pages privées que tu me montres.
- Avant de commencer, `git fetch` et vérifie que tu es à jour.

## 3. Reconnaître chaque vidéo (avant toute 3D)

- **L'ordre d'envoi**, qui est aussi l'ordre de tournage :
  1. toutes les vidéos **de face**, pour toutes les techniques ;
  2. puis toutes les vidéos **de profil**, pour les mêmes techniques.
- **Dans chaque angle, l'ordre de la fiche de tournage** (https://claude.ai/artifact/NswS4SkFHMmpVsqPSgRwwx) :
  1. Double jambe ;
  2. Simple jambe ;
  3. Ceinture arrière ;
  4. Arraché (bras-tête) ;
  5. Tour de hanche ;
  6. Bras roulé ;
  7. German suplex : **pas filmé, ni de face ni de profil** ;
  8. Sprawl ;
  9. Poussée hors du cercle ;
  10. Garde à deux : une seule vidéo par angle, sans prise ;
  11. puis, peut-être, des vidéos d'un lutteur seul : salut, célébration, shiko, bàkk.
- **Pour chaque prise, les versions** dans l'ordre réussie, écrasée, contrée, bloquée.
- **Le compte attendu** : environ 33 vidéos par angle (8 prises × 4 versions + la garde), mais il peut y en avoir une
  en trop ou une en moins. **L'ordre n'est donc qu'un indice : c'est le contenu qui décide.**
- **Méthode :**
  - Fais un inventaire de chaque fichier avec `ffprobe` : nom, date d'enregistrement (`creation_time`), durée, images
    par seconde, sens de l'image. Trie par date d'enregistrement.
  - Fais une planche de 6 à 8 images par vidéo avec `ffmpeg` et regarde-la toi-même.
  - Pour chaque vidéo, décide : l'angle (face ou profil), la prise, la version, qui attaque, et ton niveau de confiance.
  - Fais les paires : chaque vidéo de face avec sa jumelle de profil.
  - Signale ce qui manque, ce qui est en double et ce qui est raté (coupé, lutteur hors champ, flou).
- **Ce que tu me montres :** une page privée « Inventaire des vidéos » (artifact, guide de style Or & Émail), avec :
  - une fiche par vidéo : une vignette, ce que tu as reconnu, et un drapeau sur ce qui est douteux ;
  - puis tes doutes en QCM.
- **Ne devine jamais.** Rien ne passe à la 3D tant que je n'ai pas validé l'inventaire.

## 4. Interpréter les vidéos en scène 3D, puis la planche

- On commence par **une seule prise, la double jambe**, pour valider la méthode. Je compare avec la version « poses » du
  lot 0. Ensuite, les autres prises une par une.
- **La méthode :**
  - La vidéo **de profil** donne les angles du corps, car la caméra du jeu est de côté.
  - La vidéo **de face** donne les rotations et les écarts sur le côté.
  - Écris les poses clés de chaque version dans `REGLES.combat3d.clips.actions[<prise>]`, comme pour la double jambe :
    les poses clés, les mains posées, le meneur, les instants forts et les ralentis de `REGLES.combat3d.impact`.
  - Puis `npx tsx outils/clips/cuire.ts`. Le test de synchro des fichiers doit passer.
- **L'estimation de pose automatique** (par exemple MediaPipe, à installer avec pip) peut aider à mesurer les angles.
  - Essaie-la sur une vidéo, et garde-la seulement si elle suit bien les corps collés.
  - Sinon, règle les poses à l'œil, image par image, comme au lot 0.
  - Les outils en ligne (QuickMagic, Plask…) demandent un compte : propose-les-moi en QCM seulement si la qualité ne
    suffit pas.
- **La planche**, comme au lot 0 :
  - Commande : `node outils/preuve-prise/construire.mjs`, servir `dist` sur le port 5290, puis
    `node outils/preuve-prise/planche.mjs <prise> <dossier> <instants>` et
    `python3 outils/preuve-prise/planche.py <dossier> <prise>`.
  - Elle montre une ligne par version et une colonne par instant.
  - Ajoute au-dessus de chaque instant l'image de ma vidéo de profil au même moment, pour comparer d'un coup d'œil.
  - Regarde-la toi-même avant de me la montrer. Corrige :
    - un corps enfoncé ou qui flotte ;
    - des corps qui se traversent ;
    - des mains dans le vide ;
    - un lutteur hors champ ;
    - une erreur sur qui attaque.
  - Arrête le serveur que tu as lancé, et seulement lui.

## 5. La maquette de chaque prise, puis mon accord

- Étends la page de preuve (`outils/preuve-prise/`) à toutes les prises :
  - un choix de la prise, puis ses 4 versions ;
  - à publier en artifact privé avec `publish_files` en mode replace, seulement les fichiers utiles (la page, son code,
    les 2 modèles 3D, les `clips/*.json`) ;
  - la page actuelle est https://claude.ai/artifact/MZWFnFgZpzmX95w9SrW1xN : mets-la à jour au même lien si tu peux.
- Je regarde chaque prise sur mon iPhone. Pour chacune, tu me demandes en QCM :
  - « Validée » ;
  - « À corriger », avec ce que je dis ;
  - « À refilmer ».
- **Rien d'autre avant mon accord** :
  - pas de production des clips du jeu ;
  - pas d'intégration dans les combats (Tapis-Échiquier, Cercle de Poussière) ;
  - pas de crédit Higgsfield dépensé.
- Une fois tout validé, on passera à la production (lots 2 et 3 du plan).
- Le German suplex reste à faire plus tard (version « poses », ou un nouveau tournage).

## 6. Les règles qui ne changent pas

- **Une étape à la fois.** Propose-moi d'abord un plan court et attends mon accord.
- **À la fin de chaque étape :**
  - les tests et `npm run verifier-types` ;
  - comment tester sur iPhone ;
  - un commit en français, poussé sur ta branche.
- **Chiffres et hasard** : tous les chiffres dans `config.ts` ; le hasard passe seulement par `src/moteur/hasard.ts`.
- **Ce que tu ne fais pas sans mon accord** :
  - jamais main ;
  - pas de demande de fusion ni de publication sans mon « publie » ;
  - pas de version montée sans me demander.
- **Agents** : 2 à la fois au plus, sur Sonnet, pour le travail mécanique.
- **Documents à tenir à jour** :
  - `docs/monde-ouvert/plan-combats-3d.md` (lot 1) ;
  - `CAHIER_DES_CHARGES.md` (section « Combats 3D ») ;
  - une entrée datée dans le journal de bord quand tu apprends quelque chose ou te trompes.
- **À la fin du lot** : une courte « séance iPhone » pour moi.

**Première réponse attendue** : ton plan court (accès aux vidéos, inventaire, première prise), puis tes questions en
QCM.
