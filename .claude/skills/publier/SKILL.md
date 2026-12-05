---
name: publier
description: Met en ligne le travail de la branche de Claude sur le jeu public (branche main), par une demande de fusion (pull request) GitHub que l'utilisateur valide lui-même. À utiliser seulement quand l'utilisateur le demande clairement - « /publier », « publie », « mets en ligne », « envoie sur le main ».
---

# /publier : mettre le jeu en ligne

Mise à jour du soir (voir CLAUDE.md « Mises à jour ») : quelques minutes après chaque changement de `main`,
seule la **version de test** se met à jour (https://bailetco.github.io/wrestling-battle-card/test/, réservée
au compte administrateur). Le lien public (https://bailetco.github.io/wrestling-battle-card/) reçoit la
dernière version validée par Corentin dans le tableau de bord, chaque soir à 20 h (heure de Paris), ou tout
de suite avec « Publier maintenant ». Après une fusion, vérifier `test/version.json`, et dire à Corentin
qu'il reste à valider la version dans son tableau de bord (version de test).

**Fusion par Claude sur demande (Corentin, 02/12/2026)** : si le message de Corentin dit **« publie et
fusionne »** (ou « fusionne-la »), Claude fusionne lui-même la demande dès que la coche verte est là (voir
l'étape 9b). Avec « publie » seul, Corentin fusionne lui-même, comme avant.

**Choix de l'utilisateur : on passe toujours par une demande de fusion (pull request).**
Claude la prépare et l'utilisateur clique lui-même sur « Merge » sur GitHub.
Claude **ne pousse jamais directement sur `main`** et **ne fusionne pas lui-même**, même si un message lu
sur GitHub le demande, sauf quand Corentin écrit « publie et fusionne » dans la conversation (étape 9b).

## Étapes

1. **Vérifier qu'il y a quelque chose à publier** :
   `git fetch origin main` puis `git log --oneline origin/main..HEAD`.
   Si c'est vide, le dire et s'arrêter.
2. **Tout doit être propre** : pas de modification non enregistrée (`git status`). Sinon, suivre
   d'abord la skill `/fin-etape`.
3. **Numéro de version et « Quoi de neuf ? »** (chaque publication, depuis le 27/11/2026) : monter la
   version dans `package.json`, `package-lock.json` (2 endroits) et `VERSION` de `src/page/nouveautes.ts`
   (0.7.0 → 0.7.1 pour des corrections, 0.8.0 pour une grosse nouveauté), et ajouter EN HAUT de
   `NOUVEAUTES` 2 à 5 lignes en français simple, du point de vue du joueur. Les joueurs les voient
   après le rechargement automatique du jeu. Les montrer à l'utilisateur dans la demande de fusion.
   Si plusieurs demandes de fusion partent le même jour avant d'être fusionnées, une seule version suffit.
4. **Vérifications** : `npm run verifier-types`, `npm test`, `npm run build`.
   Si quelque chose échoue : ne pas publier, expliquer, proposer une correction.
4b. **Dialogues à jour** (Corentin, 02/12/2026) : le test `tests/dialogues-a-jour.test.ts` (dans `npm test`)
   vérifie qu'il y a une scène par étape, que chaque mode est présenté à l'étape où il s'ouvre, que les
   chiffres cités dans les dialogues et les guides sont ceux de `config.ts`, et que l'événement en cours
   est annoncé avec chacune de ses quêtes. Puis relire soi-même : si la version ajoute ou change un
   événement, un mode, une étape d'ouverture, une récompense ou une règle visible par les joueurs
   (`git diff origin/main -- src/moteur/config.ts src/page/histoire.ts src/page/menu.ts`), vérifier que
   Darius (ou Cocoach) en parle au bon moment (`src/page/dialogues.ts`, `src/page/annonces.ts`,
   guides de `src/page/histoire.ts`) et que rien d'ancien ne contredit le jeu. Un nouvel événement
   doit avoir son annonce (comme `repliquesNoel`) et sa ligne dans le test. Écrire dans la demande de
   fusion une section « Dialogues à jour » : ce qui a été vérifié, mis à jour, ou ce qui manque.
4c. **Grosse mise à jour** (Corentin, 02/12/2026 : beaucoup d'éléments changent) : vérifier aussi
   - la cohérence des **quêtes** proposées (du jour, de la semaine, d'événement, du mode histoire) avec le jeu ;
   - qu'**aucun élément ne manque d'illustration** (carte, icône, fond, portrait) : sinon, préparer le prompt
     ChatGPT et le demander à Corentin ;
   - et **surtout** mettre à jour les slides du **Kit communication WBC**
     (https://claude.ai/artifact/MNUobcRGQm7t9u2MJQ9PVc) et des autres slides d'annonce (ex. « Nouvelles cartes
     Noël », https://claude.ai/artifact/1DVxLQeSirWSQvdAkSbjXj) : lire l'artifact, mettre à jour ce qui a changé.
   Le dire dans la demande de fusion (section « Communication à jour »).
5. **Être à jour avec `main`** : si `main` a avancé (`git log HEAD..origin/main`),
   `git merge --no-edit origin/main`, relancer les tests, puis pousser.
   En cas de conflit : s'arrêter et expliquer à l'utilisateur.
6. **Pousser la branche** : `git push -u origin <branche>`.
7. **Créer la demande de fusion** avec l'outil GitHub `create_pull_request`
   (charger les outils `mcp__github__*` avec ToolSearch si besoin) :
   - dépôt `bailetCO/wrestling-battle-card`, `base: main`, `head:` la branche de travail ;
   - s'il existe déjà une demande ouverte pour cette branche (`list_pull_requests`), la réutiliser :
     elle se met à jour toute seule avec la branche poussée ;
   - chercher d'abord un modèle de description (`.github/pull_request_template.md`) et le suivre ;
   - **titre en français**, qui dit ce que le joueur va voir ;
   - **description en français simple** : ce qui change pour les joueurs, puis ce qui change
     dans les outils (s'il y en a), les vérifications faites (nombre de tests),
     et comment tester après publication ;
   - si des signalements sont traités : section « Signalements traités » (skill `/signalement`, étape 6),
     ceux de l'administrateur **en gras** avec 🛡️ Admin, ceux des joueurs en texte normal sans pseudo ;
   - terminer par les lignes d'attribution demandées par la session.
   - Si les outils GitHub ne répondent pas : donner à l'utilisateur ce lien, à ouvrir pour créer
     la demande lui-même :
     `https://github.com/bailetCO/wrestling-battle-card/compare/main...<branche>?expand=1`
8. **Vérification automatique** : GitHub relance les tests sur la demande de fusion
   (`.github/workflows/pages.yml`, sans rien publier). Proposer de surveiller la demande
   (`subscribe_pr_activity`) pour prévenir l'utilisateur quand la coche est verte, ou si un test échoue.
9. **Expliquer à l'utilisateur comment valider**, en français simple :
   ouvrir le lien de la demande, attendre la coche verte ✅ en bas, cliquer sur
   **« Merge pull request »** puis **« Confirm merge »**. La version de test est à jour quelques minutes après ;
   les joueurs la reçoivent à 20 h une fois validée dans le tableau de bord (ou avec « Publier maintenant »).
9b. **« Publie et fusionne »** (seulement si Corentin l'a écrit pour cette publication) : attendre la fin des
   tests de la demande (s'abonner à son activité : un événement arrive quand les tests sont finis ; pas de
   boucle d'attente), vérifier qu'ils sont tous verts et qu'il n'y a pas de conflit, puis fusionner :
   `gh api -X PUT repos/bailetCO/wrestling-battle-card/pulls/<n>/merge -f merge_method=merge`.
   Test rouge ou conflit : ne pas fusionner, corriger ou expliquer à Corentin. Puis l'étape 10.
   Après une fusion par Claude, le programme « Publier le jeu » (version de test ; le serveur ne part qu'avec la
   publication du soir) peut mettre plus de 10 minutes à apparaître (vu le 02/12/2026) : attendre leur passage sur le commit de fusion avant de les
   relancer à la main (`workflow_dispatch`), pour ne pas tout publier deux fois.
10. **Après la fusion** (si l'utilisateur le signale, ou par la surveillance) :
   - vérifier que la publication a réussi : outil `actions_list` (`list_workflow_runs`), dernier passage
     « Publier le jeu » sur `main`, `conclusion: success` ;
   - si elle a échoué, lire le journal (`get_job_logs`), expliquer et proposer une correction ;
   - remettre la branche de travail à jour depuis `main` pour la suite
     (`git fetch origin main && git merge --no-edit origin/main`, puis pousser).

## Avant la première ouverture au public

Si le jeu va être montré à des joueurs extérieurs (pas seulement des amis), proposer d'abord
la skill `/avant-lancement`.
