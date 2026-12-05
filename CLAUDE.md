# Wrestling Battle Card

Jeu de cartes de lutte olympique jouable dans le navigateur.
Les règles complètes sont dans CAHIER_DES_CHARGES.md : c'est la référence.

## Choix techniques
- TypeScript + Vite, sans framework lourd au départ.
- La logique du combat (règles, points, endurance, précision) vit dans un dossier
  à part, sans aucun code d'affichage, et chaque règle a ses tests automatiques.
- Tous les chiffres (endurance, force, coûts, points, probabilités) sont dans un
  seul fichier de configuration, pour pouvoir les ajuster sans toucher au code.
- Le hasard passe par une seule fonction, pour pouvoir rejouer un combat à l'identique.

## Façon de travailler
- Je ne suis pas développeur : explique en français simple ce que tu fais.
- Une étape à la fois. Propose d'abord un plan court, attends mon accord.
- Si une règle du cahier des charges est ambiguë, pose-moi la question au lieu de deviner.
- À la fin de chaque étape : lance les tests, explique comment tester dans le
  navigateur, et fais un commit avec un message clair en français.

## Fonds d'écran
- Toute nouvelle section ou page utilise l'une des 13 illustrations déjà en ligne (public/ui/fonds/,
  choisie dans src/page/fonds.ts), celle qui est en lien avec sa section. En cas de doute sur
  l'illustration à utiliser, demande-moi avant.

## Patron des cartes (Corentin, 02/12/2026)
- Le patron retenu pour les cartes est celui de la collection Noël : illustration sur toute la carte, mise en
  page des séries (src/page/carte-serie.ts), avec un thème différent à chaque nouvelle collection. Les images
  stylisées des joueurs (carte Personnage) suivent ce patron, sans recadrage.

## Plusieurs sessions Claude en parallèle
- Je travaille parfois dans deux discussions Claude Code en même temps, chacune sur sa branche.
- À chaque message, le hook `scripts/synchro.sh` (.claude/settings.json) récupère l'état de GitHub et
  signale ce qui est nouveau. Si main a avancé : fusionne origin/main dans ta branche avant de
  travailler (tests relancés). Si une autre branche active touche les mêmes fichiers que toi : préviens-moi.
- Ne modifie jamais la branche de travail d'une autre session ; tout passe par main (demande de fusion).

## Grosses mises à jour (Corentin, 02/12/2026)
- Quand beaucoup d'éléments changent : vérifier la cohérence des dialogues et des quêtes, qu'aucun élément ne manque
  d'illustration (sinon, prompt ChatGPT à demander à Corentin), et surtout mettre à jour les slides du Kit
  communication WBC et des annonces (skill /publier, étape 4c). Même consigne transmise à JARVIS (son journal).

## Mises à jour (publication du soir)
- Une fusion sur main ne change que la version de test (…/wrestling-battle-card/test/, réservée au compte
  administrateur). Les joueurs reçoivent la dernière version validée dans le tableau de bord, chaque soir à
  20 h (heure de Paris), ou tout de suite avec « Publier maintenant ». Rien de validé = rien de publié.
- Après une fusion, vérifier la version de test (son version.json), pas la version des joueurs.
- Le serveur (Cloud Functions, règles Firestore) suit la version des joueurs : une nouveauté qui a besoin
  du serveur ne marche dans la version de test qu'après la publication du soir. Le signaler à Corentin.
- La sauvegarde ne doit jamais effacer ce qu'elle ne connaît pas (champs ajoutés par une version plus
  récente) : garder ce comportement (collection.ts, garderInconnus, et son test).
