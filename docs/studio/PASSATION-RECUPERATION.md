# Passation — discussion « Récupération du projet Wrestling Battle Card » (21-22/12/2026)

À lire en arrivant, après CLAUDE.md, par la discussion qui reprend ce travail. Tout ce qui est dit ici a été vérifié dans la
discussion d'origine ; ce qui ne l'a pas été est marqué « à vérifier ».

## 1. Où est le travail

- **Copie de travail** : `/Users/coco/Projects/wbc-dev` (worktree du dépôt), branche **`claude/dev-local`**, partie de main
  0.137.2 (56e93ec2), main refusionnée le 22/12 (doc seulement). Le clone d'origine `/Users/coco/Projects/wrestling-battle-card`
  reste sur la branche d'images `generations-chrome` : ne pas y travailler.
- **Serveur de jeu local** : `.claude/launch.json` (non suivi par git) lance `vite --port 5180 --strictPort --host` ; le jeu est
  joignable sur `http://localhost:5180` et, depuis un iPhone sur le même réseau, sur `http://<IP du Mac>:5180` (ce jour-là
  172.20.10.2, partage de connexion d'un iPhone). À cette adresse réseau : « Entre amis » est désactivé (acces() = 'ailleurs'),
  la connexion Google risque d'être refusée, la clé Firebase accepte l'adresse (vérifié).
- **Rien n'est publié.** Pas de demande de fusion ouverte. Corentin a autorisé (22/12) l'envoi de la branche sur GitHub pour la
  sauvegarder, pas sa fusion.

## 2. Ce qui est fait (commits sur claude/dev-local)

| Commit | Contenu |
|---|---|
| 80c23ac5 | WBC-01 : le joystick ne reste plus bloqué (src/page/tapis-libre/manche.ts, tests/manche-tapis.test.ts) |
| 020451af | Salle entre amis : l'écran « Connexion… » n'est plus une impasse (src/page/ecrans/connexion-salle.ts) |
| c9210169 | Relecture : second contact sur le joystick, test de salle branché sur la page |
| 9f5c2dd2 | Lot F1 : la pause (et les choix au sol, le tutoriel) répondent au second doigt (src/page/appui-fiable.ts) |
| 7ef37d27 | Lot F2.1a : statistiques d'images (src/page/mesure-images.ts, REGLES.combat3d.diagnostic) |
| 0c5b4074 | Lot F2.1b : compteurs 3D (prises en échec, calculs de secours, rendu ; TapisLance.mesures?()) |
| ef39b2c9 | Lot F2.1c : encart du compteur admin pendant le combat (src/page/perf-admin.ts, ?perf / ?noperf) |
| 0ef7f985 | Relecture de F2.1 : mesures justes (retards en images d'écran manquées, fréquence d'écran, plafond, remises à zéro) |
| 43fb0a5e | Lot F2.1d : Pause › Réglages › Diagnostic, « Copier le diagnostic » (src/page/diagnostic-pause.ts, presse-papiers.ts) |

Méthode suivie à chaque fois : test qui reproduit d'abord, correction, vérification dans le jeu (navigateur intégré, 844 × 390),
suite complète des tests, puis **relecture adverse par une équipe d'assistants** (Workflow) qui a trouvé de vrais défauts à chaque
fois. Dernier passage complet : 2 846 / 2 847. Le seul échec est `tests/cerveau.test.ts` « temps de réflexion » (seuil de 30 ms) :
il dépend de la charge du Mac, il passe relancé seul ; `cerveau.ts` n'a pas changé.

Séance iPhone de Corentin (iPhone 18 Pro, iOS 27.2, Safari, serveur de développement) : 8 gestes du joystick sur 8 réussis ; elle
a révélé la pause impossible au second doigt (corrigée en F1). Page de séance : https://claude.ai/artifact/LVYc3A3Hnri5CgToLzjC8W

## 3. Décisions de Corentin (21-22/12/2026)

- **Lot F (fiabilité) complet avant le nouveau menu (lot A)**, étape par étape, avec validation à chaque étape.
- F1 : pause immédiate au second doigt (pas d'appui long).
- F2 : mesurer avant ET après la correction WBC-04 ; ChatGPT mesure aussi de son côté. Réglages recommandés acceptés : compteur
  éteint par défaut, allumé depuis la Pause, visible seulement de l'administrateur, aussi sur la version des joueurs ; ouvert sur
  l'adresse locale du Mac ; séquence en lutte libre où l'adversaire réussit la simple jambe ; iPhone 1+1 passages avant, 3+3 après ;
  la première fusion emportera aussi F1. **Copier aussi les prises dans l'aperçu et la bêta (outils/apercu-jeu) dans ce lot.**
- ChatGPT : autorisé à créer des joueurs anonymes sur le site public (fait : TestWBCF2, TestWBCBis) et **autorisé (22/12) à faire
  passer un combat entre ses deux joueurs anonymes par le relais public broker.emqx.io** (essai multijoueur).
- **Pilote du Studio WBC validé (22/12)** avec les quatre recommandations : transformer le Régisseur Openspace en direction ;
  une bibliothèque commune à part (dépôt privé « studio-commun ») ; commencer par le jeu, WATW après l'épisode 4 ; décisions sur
  l'écran « Aujourd'hui » de JARVIS. Garanties : retour possible à l'organisation actuelle pendant le pilote, aucune discussion
  supprimée, aucune dépense sans budget validé ; suppressions, dépenses et publications gardent chacune leur accord.
- **Priorité du 22/12 au soir : libérer de la place sur le Mac** (disque plein à 97 %), traité dans la discussion d'origine.

## 4. Ce qui reste à faire, dans l'ordre

1. **Pilote Studio WBC, phase 1 (fondation)** : plan et diaporama https://claude.ai/artifact/3dFAQhP33TpdVAhLCNWEMK. Annuaire
   de l'équipe, une version par compétence (/relais existe en deux versions chargées ensemble), registre des missions, boîte de
   décisions, archivage des assistants morts (sans rien supprimer). Création du dépôt studio-commun = action sur GitHub : la faire
   valider avant. WATW : son interlocuteur est désormais la discussion « Studio WATW · épisode 4, séquence pilote »
   (local_f5056668-967b-46d2-9b67-0bfb5bc56244) ; l'app Studio WATW reste sa référence de suivi ; budgets propres à chaque studio
   (WATW : 190 crédits vidIQ et 150 Higgsfield par épisode).
2. **Lot F2 (le pilote du Studio)** :
   - F2.2a/b : la séquence officielle de 90 s rejouable (src/moteur/tapis-libre-mesure.ts, graine fixe, dé forcé à 0 comme
     hasardGuide pour les prises réussies) et son lancement depuis la Pause admin ou ?mesure.
   - F2.3 : mesure AVANT. Le serveur de dev ne montre pas le bug (il charge les sources) : construire la vraie version et la servir
     SOUS /wrestling-battle-card/ comme GitHub Pages. Mesurer avec Playwright Chromium sans affichage : le navigateur intégré de
     l'app est ralenti à environ 1 image/s quand la fenêtre de la discussion n'est pas à l'écran.
   - F2.4 : correction WBC-04 = ajouter `base: './'` au build() de `moduleMonde` (vite.config.ts) ; d'après l'étude, change
     exactement 3 adresses (prises lutteurs3d.ts:14, photos des stands nexus3d.ts, images de boutons scene.ts) ; + test des prises,
     + vérification du monde.js construit, + copie des prises dans outils/apercu-jeu.
   - F2.5 : mesure APRÈS, comparaison, entrée au journal, séance iPhone, puis /publier avec l'accord de Corentin.
   - Le plan détaillé de F2 (9 livraisons) est dans le résultat de l'étude du 22/12 ; l'essentiel est résumé ici.
3. **F3** : invité en arrière-plan : l'hôte garde sa dernière direction jusqu'à 3 s (tapis-libre-ligne.ts:268-270, silenceS) ;
   envoyer un neutre immédiat quand la page se cache + expiration côté hôte (comparer 150/200/250 ms).
4. **F4** : faille d'abandon en classé aux cartes : `connecter()` (src/page/ecrans/amis.ts) réécrit la session sans `jeu`, et
   « Quitter la salle » d'ecranSalle ne compte pas l'abandon. À vérifier d'abord avec l'entrée du journal « 19/12 — Classé sur le
   tapis : la faille d'abandon réparée » (c'est peut-être le tapis seulement). Règle sportive à faire valider par Corentin.
5. **F5** : un code de cartes erroné (4 lettres) crée une salle au lieu de dire « salle introuvable » (le tapis, lui, le dit).
6. Ensuite le **lot A** (nouvel accueil derrière une option admin), puis B. Analyse du dossier Pour-Claude :
   https://claude.ai/artifact/DgQPaiCYQJwv845wV8BHX2 ; défauts du test joueur : https://claude.ai/artifact/BbVRkCD7xt2EhEqAHT7p21
   (écran du combat qui glisse de 43 px à cause de `.tl-bandes` → `overflow: clip` ; barre de confirmation qui cache la carte à la
   création du lutteur ; bulle de Darius « Touche Carrière » hors contexte ; message « 4 lettres » faux ; tableau de bord qui
   explique aux joueurs comment devenir administrateur).

## 5. ChatGPT

- Discussion « Audit du jeu », projet ChatGPT « studio WBC ». Claude y écrit par le navigateur intégré quand Corentin y est
  connecté (Entrée envoie : séparer les paragraphes par Maj+Entrée ; vérifier le texte avant « Envoyer »).
- Rôle : direction créative, critique indépendante, mesures visuelles. Sa mesure « avant » sur le site public (0.137.2,
  navigateur sans carte graphique) : 7,04 i/s, intervalle médian 133 ms, pire 462 ms, 52 s de combat jouées en 90 s réelles,
  fluidité visuelle 1,9/5, ralentissement vers la 64e seconde (amenée au sol). Dossier WBC-Mesures-Avant-F2.zip dans la discussion.
- Sa grille de notation (1 à 5 par tranche de la séquence) et son format de fiche de mission sont à reprendre tels quels.

## 6. Points d'attention

- Le disque du Mac est presque plein : éviter les grosses constructions en double pendant le tri.
- L'inventaire de l'écosystème du 22/12 (7 aiguilleurs, 6 « JARVIS », 12 journaux, 8 files de validation, emplacements des
  secrets repérés mais jamais ouverts) est résumé dans le diaporama ; le détail est dans les résultats des équipes d'assistants
  de la discussion d'origine.
- Le connecteur GitHub de Claude (MCP) est cassé ; `gh` fonctionne (compte bailetCO).
