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
- Pose-moi tes questions sous forme de QCM (choix à cocher) : j'y réponds plus vite (Corentin, 09/12/2026).
- Quand tu as besoin que je dépose une image (dans le dépôt ou sur une page), donne-moi la marche à suivre pas à pas,
  avec le lien s'il y en a un (Corentin, 09/12/2026).
- À la fin de chaque étape : lance les tests, explique comment tester dans le
  navigateur, et fais un commit avec un message clair en français.

## Fonds d'écran
- Toute nouvelle section ou page utilise l'une des 17 illustrations déjà en ligne (public/ui/fonds/,
  choisie dans src/page/fonds.ts), celle qui est en lien avec sa section. En cas de doute sur
  l'illustration à utiliser, demande-moi avant.

## Rendu visuel (Corentin, 13/12/2026)
- Direction artistique bloquée : « Or & Émail ». Tout nouvel écran, fenêtre ou bouton suit `docs/studio/GUIDE-DE-STYLE.md`
  (à lire avant de toucher à l'affichage). Un besoin non couvert s'ajoute d'abord au guide.
- Menu principal et navigation (Corentin, 17/12/2026) : « Prime Time » (guide § 10), qui deviendra à terme le style de tout
  le jeu. Un seul écran à la fois ; « Menu » ouvre partout la même Pause ; un seul chemin vers le menu (`ouvrirMenuPrincipal()`).
- Répartition des styles (Corentin, 18/12/2026) : Or & Émail seulement pendant qu'on joue au mode histoire (le monde, ses
  dialogues et ses scènes) ; tout le reste (menus, onglets, fenêtres, boosters, récompenses, JARVIS) en Prime Time ; le
  Nexus garde son style dans son monde et sur son étiquette. Plan : `docs/studio/PLAN-PRIME-TIME-PARTOUT.md`.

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
  communication WBC et des annonces (skill /publier, étape 4c). Même consigne transmise à la Direction du Studio (studio-commun).

## Prompts d'images à générer (Corentin, 05/12/2026)
- Tout prompt ChatGPT que Corentin doit générer (illustrations, cartes, icônes, fonds…) lui est proposé sous forme
  de page « Pièces à joindre » (artifact claude.ai), comme https://claude.ai/artifact/R7QxbsZmoMVnSCRQhXLXKe :
  une fiche par image ou par personnage, avec un bouton « Copier le prompt », les images à joindre numérotées
  dans l'ordre (bouton « Copier l'image »), une case « Fait » et le filtre « À faire / Tous ».
- Construire la page avec `outils/pieces-a-joindre/construire.py` (mode d'emploi en tête du fichier), la publier
  en artifact (images de `img/` en fichiers joints), donner le lien. Le document de prompts du dépôt reste la
  référence ; la page en est la version pratique pour le téléphone.
- Mettre la page à jour (même lien) quand des fiches sont faites ou qu'il manque une image.
- Précisé le 23/12/2026 (STUDIO-07, T21) : la chaîne d'images (session « Génération d'images ChatGPT (relais) », consignes
  `/Users/coco/Projects/wbc-sync/PASSATION.md`) génère ces images dans ChatGPT à partir des pages « Pièces à joindre — … » et
  des fiches `outils/pieces-a-joindre/lots/*.json`, les vérifie et les livre ; Corentin reçoit la planche et garde le dernier mot.

## Reels motion design (Corentin, 14/12/2026)
- La vidéo bêta 2.0 est la référence : tout nouveau Reel pour @wrestlingbattlecard garde cette DA (plaques or en 3D
  isométrique, vrais plans du jeu, titres en haut, voix JARVIS + musique). Mode d'emploi et outils : `outils/motion-reel/LISEZ-MOI.md`.

## Mises à jour (publication du soir)
- Une fusion sur main ne change que la version de test (…/wrestling-battle-card/test/, réservée au compte
  administrateur). Les joueurs reçoivent la dernière version validée dans le tableau de bord, chaque soir à
  20 h Paris (15 h Saint-Barth en hiver), ou tout de suite avec « Publier maintenant ». Rien de validé = rien de publié.
- Fusion (Corentin, 22/12/2026 soir) : plus de carte de fusion ; quand tout est au vert, la session fusionne elle-même.
  La publication reste un geste à part, après sa validation (/publier, étape 10b).
  Studio Jeu : 0 crédit par défaut, chaque dépense passe par une carte qui donne son prix.
- Après une fusion, vérifier la version de test (son version.json), pas la version des joueurs.
- Le serveur (Cloud Functions, règles Firestore) suit la version des joueurs : une nouveauté qui a besoin
  du serveur ne marche dans la version de test qu'après la publication du soir. Le signaler à Corentin.
- La sauvegarde ne doit jamais effacer ce qu'elle ne connaît pas (champs ajoutés par une version plus
  récente) : garder ce comportement (collection.ts, garderInconnus, et son test).

## Journal de bord du studio (Corentin, 10/12/2026)
- `docs/studio/JOURNAL-DE-BORD.md` : l'identité du studio (Studio Cocoach = marque ; « WBC Studio » = crédit des illustrations), nos façons
  de travailler, les compétences acquises, les erreurs et leurs réparations, les points fragiles, les voies d'amélioration
  et les idées. À lire en arrivant dans une discussion, après ce fichier.
- Y ajoute une entrée datée (on n'efface pas, on corrige en ajoutant) la discussion qui apprend quelque chose ou se
  trompe, et celle qui termine une grosse étape importante. La Direction du Studio relit à son passage du soir (22/12/2026).
- Entrée courte (8 lignes, modèle de la partie 1), leçon remontée en une ligne dans les parties 4 à 7 ; rangé lundi et jeudi (22/12/2026).
- À la fin de chaque gros lot : préparer pour Corentin une « séance iPhone » de 10 minutes (liste courte de points à
  toucher du doigt sur un vrai téléphone).

## Économie de jetons (Corentin, 10/12/2026)
- Une nouvelle discussion par gros lot. En arrivant : ce fichier, `docs/studio/JOURNAL-DE-BORD.md`, et pour le Studio WBC
  `A-LIRE-EN-ARRIVANT.md` du dépôt privé studio-commun (noms, règles, décisions, missions). Les gros
  documents (`CAHIER_DES_CHARGES.md`, `docs/monde-ouvert/archives/`) ne s'ouvrent pas en entier : on y cherche un mot.
- Agents : 2 à la fois au plus (+ relecture en lecture seule pour un travail de nuit), sur Sonnet pour le travail mécanique.
- Vérifications ciblées pendant le travail ; le passage complet (tous les tests, robot, aperçu) une fois, en fin de lot.
- Réponses courtes ; un bilan détaillé seulement en fin de lot.
- Contrôle hebdomadaire du compte : skill `/optimisation`.
