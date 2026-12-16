# Prompt de lancement : le duel éclair en ligne, dans le Hall

Écrit le 16/12/2026 à la demande de Corentin, pour continuer dans une nouvelle discussion. À copier tel quel.

---

Bonjour ! On continue les combats 3D de Wrestling Battle Card : intégrer le **duel éclair (le Cercle de Poussière)** dans le
**mode Online du Hall**, pour jouer à deux, chacun sur son téléphone. Réponds-moi toujours en français simple, et pose tes questions en QCM.

## 1. Avant tout
- Lis `CLAUDE.md`, puis `docs/studio/JOURNAL-DE-BORD.md` (entrées du 16/12 « Cercle de Poussière » et « Le duel éclair, version 2 »),
  `docs/monde-ouvert/plan-combats-3d.md` (lot 2) et, dans `CAHIER_DES_CHARGES.md`, la partie « Cercle de Poussière, le duel éclair ».
- Tout est sur **main**. Pars de main, sur ta propre branche. Un plan court d'abord, puis une étape à la fois.
- Les maquettes privées : le duel https://claude.ai/artifact/HuftRtNNby8zVkYQqAERXL ; les prises
  https://claude.ai/artifact/P1P8cdYxQU4dVLwrjasbdg.

## 2. Ce qui est fait et validé
- Le duel contre l'ordinateur (Malik) en maquette : validé (« Génial ! »), y compris la garde basse, mains au bassin, dos penché.
- Règles : `src/moteur/duel-eclair.ts` ; chiffres : `REGLES.combat3d.duel` ; tests et robots : `tests/duel-eclair.test.ts`.
- Scène 3D : `src/monde/scene-duel.ts` (caméras, enchaînements, cibles sur le corps), `plage-duel.ts` (le décor), `lutteurs3d.ts`.
- L'écran : `outils/cercle-poussiere/` (index.html, style.css, main.ts). **C'est une maquette** : il faudra en faire un écran du jeu
  (`src/page/ecrans/`), dans le style Or & Émail, sans copier deux fois la logique.
- Rien de tout cela n'est encore appelé par le jeu. Les mouvements sont dans `public/clips/` (chargés à la demande).

## 3. Ce qui existe déjà pour le jeu en ligne
- La porte **Online** du Hall : `src/page/ecrans/hall.ts` (`fenetreOnline`, `lancerOnline`), règles `src/moteur/hall.ts`, textes et tuiles
  `REGLES.hall.online.modes` (combat classé, entre amis, D1 par équipe, classement).
- Le meilleur modèle à suivre : le **combat au chrono à deux** (11/12/2026), temps réel, un téléphone arbitre.
  `src/moteur/tapis-ligne.ts` (`HoteTapis`, `InviteTapis` : l'hôte fait tourner les règles et tire seul le hasard, l'invité envoie ses gestes
  numérotés et reçoit l'état), `src/page/tapis-fil.ts` (le fil : relais, local, robot), `src/page/ecrans/tapis-ligne.ts`,
  réglages `REGLES.combatChrono.ligne`.
- Les salles à code de 4 lettres et la recherche d'adversaire : `src/page/enligne.ts`, `src/page/ecrans/amis.ts` (`lancerClasseDirect`).

## 4. Ce que Corentin a déjà décidé pour le duel en ligne
- Une attaque **brillante** est quasiment impossible à défendre : 4 zones à valider. **Dorée** : 1 à 3 zones. **Ratée** : 1 zone pour contrer, ou 0.
- Se déplacer **avant** que l'attaque parte : les deux tournent, et l'attaque ne part pas (ou part dans le vide).
- Sortie du cercle, passivité (30 % du temps en cumulé, ou 3 défenses de suite sans marquer), endurance, styles, feintes, Grande Prise.

## 5. Ce qui reste à inventer (à me poser en QCM avant de coder)
- Les règles sont écrites pour deux côtés (une attaque a une qualité, elle demande des zones), **mais l'adversaire est encore joué par
  l'ordinateur** : ouverture des zones, signe, attaque et défense du côté 1 sont tirés au sort. Il faut les rendre jouables des deux côtés.
- Qui attaque quand ? Les deux voient-ils une zone s'ouvrir sur l'autre en même temps (le premier qui touche attaque), ou chacun son tour ?
- Le **signe** : l'attaqué doit avoir le temps de tourner. Combien de temps entre le toucher de l'un et la défense de l'autre ?
- Le décalage du réseau : chaque toucher est jugé sur le téléphone de celui qui touche (le moment est le sien), l'hôte vérifie et tranche.
- Feinte à deux : que voit l'autre ? Déconnexion, abandon, revanche : comme le combat au chrono.
- Classé ou seulement entre amis pour commencer ? (conseil : entre amis d'abord, sans récompense).
- Les cartes : la carte de base de chacun (comme le combat au chrono), ou « Mon lutteur » ?

## 6. Pièges connus
- Un changement du serveur (Cloud Functions, règles Firestore) ne marche dans la version de test qu'après la publication du soir.
- Simuler avant de montrer : des robots simples trouvent les stratégies qui gagnent toujours (voir les tests).
- Corentin essaie sur iPhone à chaque étape. Le Mac est parfois chargé : `npm test` peut dépasser 10 minutes, et le test « temps de
  réflexion » peut échouer par lenteur ; le relancer seul.
- Les vidéos d'origine ne vont jamais dans le dépôt. Le German suplex attend ses vidéos.
