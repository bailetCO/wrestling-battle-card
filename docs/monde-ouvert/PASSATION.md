# Monde ouvert : dossier de passation (7 décembre 2026)

Pour la session Claude Code qui reprend le chantier. Écrit par JARVIS (session précédente), à la demande
de Corentin. À tenir à jour à la fin de chaque étape.

À lire aussi, dans ce dossier :
- `decisions.md` et `decisions-suite.md` : tout ce que Corentin a décidé.
- `plan-technique.md` : le plan validé, en 17 étapes.
- `refonte-fenetres.md` : sa dernière demande (« tout dans le monde »), la mission en cours.

## 1. Règle d'or (aucune exception)

Mots de Corentin : « Tant que ce projet n'est pas validé et a abouti, il ne faut pas changer, ni modifier le
projet principal Wrestling Battle Card », et l'essayer « sans toucher l'application qui est déjà en ligne ni
interagir avec les prochaines versions de l'autre application ».

- Code uniquement sur la branche `monde-ouvert`. Rien sur main, aucune demande de fusion, jamais `/publier`.
- CLAUDE.md demande de fusionner origin/main dans sa branche quand main avance : c'est permis (main n'est
  pas modifié), tests relancés ensuite. L'inverse est interdit.
- Aucun impact sur le jeu en ligne, sa version de test, ni le serveur (Firebase).
- Les essais se font sur l'aperçu séparé : le vrai jeu avec une partie fictive (coach « Testeur », tout
  débloqué, 5 000 pièces), coupé du serveur par `outils/apercu-jeu/garde-reseau.ts`.
- Les essais automatiques bloquent en plus tout le réseau extérieur (voir `outils/apercu-jeu/essai.mjs`).
  Incident du 7 décembre : un essai lancé avant ces protections a joint le vrai serveur une fois. Ne jamais
  retirer ni contourner ces blocages.
- Les achats en euros (pièces, Pass) restent désactivés dans l'aperçu (accord de Corentin).
- Demander « Je lance ? » avant d'envoyer sur GitHub et avant de mettre à jour l'aperçu.

## 2. Où en est le code

Fait sur `monde-ouvert` (étapes 1 à 3 du plan, validées par Corentin sur son iPhone 12 Pro) :
- Monde 3D avec Three.js, construit à part (`monde.js`, extension `moduleMonde` de `vite.config.ts`), chargé
  seulement sur `#monde`. Dans le jeu : réservé à l'administrateur. Dans l'aperçu : ouvert.
- Règles sans affichage : `src/moteur/monde.ts` ; chiffres : `REGLES.monde` dans `src/moteur/config.ts` ;
  tests : `tests/monde.test.ts`.
- Lieux en données : `src/monde/ile-principale.ts` (bâtiments, couleurs, départ) et `src/monde/lieux.ts`
  (île + intérieurs : club, lutteur, boutique, vestiaire, forge).
- Affichage : `src/monde/scene.ts` (`lancerMonde`), écran `src/page/ecrans/monde.ts`, routes dans
  `src/page/ecrans/navigation.ts`, styles `monde-*` dans `src/page/style.css`.
- Interactions actuelles : Entrer/Sortir (change de scène), Parler (boîte de dialogue), Utiliser (ouvre
  aujourd'hui l'ancien écran en plein écran, avec un bouton « ↩ Monde » pour revenir).
- Le doigt : événements tactiles natifs sur toute la zone, avec `preventDefault` (sinon le personnage ne
  bouge pas dans la page d'aperçu sur iPhone). Ne pas revenir en arrière là-dessus.
- Aperçu : `outils/apercu-jeu/` (`construire.mjs`, `apercu.ts`, `garde-reseau.ts`, `paquets.ts`,
  `images.py` qui range les images en paquets `p-*.txt`). L'ancien `outils/apercu-monde/` ne sert plus.

## 3. La mission : la refonte « tout dans le monde »

L'ancien jeu (menus, onglets) ne sert plus que de référence : quels menus existent, quelles actions sont
possibles. Le joueur ne quitte plus vraiment le monde. Refonte presque complète, en réutilisant les
fonctions et les illustrations existantes. Plan validé par Corentin, une étape à la fois :

**A. La fenêtre d'interaction.** Toucher la bulle ouvre une petite fenêtre par-dessus le monde, qui reste
visible derrière : nom du lieu ou du personnage, illustration existante, liste des choix. Un choix ouvre sa
section dans cette même fenêtre, avec une croix pour revenir au monde. Plus de barre d'onglets ni d'écran
plein. D'abord, chaque choix affiche la section actuelle du jeu dans la fenêtre (tout est relié tout de
suite) ; le redessin vient à l'étape C.

**B. Les quatre bâtiments réaménagés**, selon la liste de Corentin (`refonte-fenetres.md`) :
- Maison du club : Bureau (niveau du club, inscriptions des tournois par équipe), Tableau (paliers et quêtes
  du club, menu glissant), Tapis (mes lutteurs, « Info » / « Changer »), Darius (conseil, où aller,
  événements, quêtes spéciales).
- Maison du lutteur : Miroir (mon lutteur, sa carte ; plus tard le style 3D), Bureau (profil), Carnet de
  route (carte au trésor avec une croix et des étapes : le mode histoire).
- Boutique : **4 marchands** (validé) : Boosters et offre du jour ; Objets et buffs ; Champions et
  transferts ; Pièces. Plus un marchand d'événement, temporaire, au style de l'événement.
- Forge : coach vétéran à l'enclume (fusion des cartes) ; un marchand pour la fusion d'objets (étape D).
- Intermédiaires proposés pour ce qui n'est pas encore relié (proposition de JARVIS, pas contestée) :
  appareil photo près du Miroir (Ma photo) ; tiroir du Bureau (réglages, son, compte, sauvegarde) ; journal
  sur le Bureau (nouveautés, mentions légales) ; JARVIS en hologramme sur la place (support, signalement) ;
  facteur près de la Boîte aux lettres (parrainage) ; Boîte aux lettres (récompense du jour) ; vendeur du
  Kiosque (Pass Lutteur) ; casiers et gardien du Vestiaire (Collection, Mon équipe, Objets). Carrière,
  tournois, D1, classé, Saison, Pôle, amis, chat, créateurs, Noël, Nemea : sur les autres îles (étape E).

**C. Les fenêtres redessinées** en vraies fenêtres « monde » : club, tapis de l'équipe, carte au trésor,
marchands.

**D. La fusion d'objets** (nouveau mode). Proposition de JARVIS, **pas encore validée par Corentin : lui
redemander avant de coder** :
- I → II : 3 objets identiques + 25 pièces. II → III : 3 objets identiques + 75 pièces.
- Identiques = même objet et même série (les objets Nemea et Noël fusionnent entre eux et gardent leur
  bonus de série).
- Résultat certain, rien au-dessus de III. Seuls les objets du sac comptent (pas ceux posés sur une carte).
- À vérifier : aujourd'hui les objets III ne s'achètent pas ; la fusion ouvre un chemin vers eux (9 objets
  I). Contrôler l'équilibre (`scripts/equilibrer-objets.ts`, `REGLES.equilibreObjets`).

**E. Retour au plan** : les 7 îles et le bateau, bouton sprint, mini-carte (un appui l'ouvre en grand :
position, objectifs), menu « sac à dos » (Équipe, Sac, Carte, Quêtes, Réglages) à la place du bouton Menus,
guidage, bancs et pêche, easter eggs, puis la suite de `plan-technique.md`.

## 4. Tester avant de montrer (demande expresse de Corentin)

Il veut éviter les corrections prévisibles. Avant de lui montrer quoi que ce soit :
1. `npm test` : tout passe (1048 tests au 7 décembre).
2. `node outils/apercu-jeu/construire.mjs`.
3. `python3 -m http.server 5288 -d outils/apercu-jeu/dist &` puis `node outils/apercu-jeu/essai.mjs`
   (taille iPhone, tactile, réseau bloqué). Compléter le script avec ce que l'étape ajoute : chaque
   bâtiment, chaque fenêtre, chaque choix, la croix, le retour au monde, le déplacement au doigt.
4. Regarder les photos : rien de coupé, caché ou illisible ; « sorties » et « erreurs » vides.
5. Corriger, puis refaire 1 à 4.
Point connu au 7 décembre : l'essai liste environ 25 fichiers « manquants » (demandés en direct avant que
les paquets d'images ne répondent : titre, icônes de la barre, plaques du récap, version.json). Pas encore
vérifié s'ils s'affichent quand même ; à regarder sur les photos, et à corriger dans paquets.ts ou images.py
si une image manque à l'écran.

Ensuite seulement : ce qui a changé, ce qui a été testé, les photos, ce qui reste imparfait (franchement),
et comment essayer.

## 5. L'aperçu de Corentin

- Lien (toujours le même) : https://claude.ai/artifact/TFeZA9tQ2LkHK3kqMrkJQY
  (identifiant d4992964-6ff9-456e-8f20-40facf56e781).
- Mise à jour : publier `outils/apercu-jeu/dist/` sur ce même lien, en mode « patch ». Quand les images
  n'ont pas changé, `index.html` suffit ; sinon aussi `packs.json` et les `p-*.txt`. Lire d'abord la
  version en ligne pour donner la bonne version de base.
- Si la session ne peut pas publier sur ce lien : le dire à Corentin, ne pas créer une autre page sans son
  accord.

## 6. Avec Corentin

- Il n'est pas développeur : français simple, réponses courtes (il lit sur téléphone).
- Plan court d'abord, accord, puis une étape à la fois. Règle ambiguë : poser la question.
- Terminer chaque réponse par la liste « Reste à faire ».
- Dire tout de suite ses erreurs, et comment les réparer.

## 7. En attente chez Corentin

- Valider ou corriger la règle de fusion d'objets (étape D).
- Valider ou modifier les 7 images d'îles : https://claude.ai/artifact/4BC15hMpsbjbH97PVFbfU1 (ce sont des
  maquettes de référence, pas les décors finaux ; garder la cohérence entre maisons, îles et personnages).
- Liste d'easter eggs à lui proposer, dont la cachette du vieux sage et son objet rare.
- Répartition des 21 lutteurs Classique entre les 12 Champions ; premier booster du monde ; créateurs par île.
- Facultatif : protéger la branche dans GitHub ; effacer la fiche « Testeur » dans Firebase
  (`joueursEnLigne`), laissée par l'incident.

## 8. Autres liens

- Diaporama validé : https://claude.ai/artifact/33ca4d9NqFp11vsCqy5fCU
- Pièces à joindre (prompts de l'archipel) : https://claude.ai/artifact/K7bd9Sv5ESjPeJBZCTc27d
- Images générées : branche `generations-chrome`, `generations/monde-ouvert/` (voir MISSION.md là-bas).
