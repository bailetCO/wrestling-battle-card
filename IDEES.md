# Idées en attente

Tenu par la compétence `/note` : les idées de Corentin mises en attente (ou abandonnées), avec leur plan court.
Les idées « à faire » sont réalisées puis décrites dans le cahier des charges.

## En attente

### Monde ouvert : corrections et améliorations notées sur iPhone (Corentin, 14/12/2026) — après le versement des branches en cours
À faire quand les discussions en cours (combats 3D, Yalouz et Yanis) ont fini et versé leur branche. Capture d'origine :
mission 4 « Le premier pont » sur le pont de l'Île Montagne.
- **FAIT (0.128.3, 14/12/2026)** ~~À corriger : la bande de mission principale prend trop de place.~~ Toucher l'étoile replie la mission dans l'étoile ;
  la retoucher la déplie. L'état replié est gardé (sauvegarde ou réglage), et une nouvelle mission se montre dépliée une fois.
- **À corriger : le bouton Courir ne fait pas courir.** Aujourd'hui il faut le tenir ET glisser le doigt
  (`REGLES.monde`, commentaire « COURIR »). Attendu : un appui active la course, le joueur court dès qu'il avance ;
  un nouvel appui la coupe.
- **Nouveau : bouton Sauter.** Le joueur saute par-dessus les petits éléments. Un second appui en l'air = **grimper**
  sur les éléments plus grands (rochers, murets, toits bas). Chiffres (hauteur, portée, ce qui se grimpe) dans `config.ts`.
- **Nouveau : le parachute 🪂.** En hauteur (montagne, grand bâtiment), sauter dans le vide fait apparaître le bouton
  Parachute : le joueur plane au-dessus de la ville. Pendant le vol, le bouton Sauter devient **Redescendre** : un appui
  et il atterrit, le parachute se range, il remarche, court et saute normalement.
- **Nouveau (ou à vérifier) : un stand de véhicules.** Un petit stand pour acheter les véhicules débloquables (quad,
  trottinette, skate, vélo, buggy, 4×4, pirogue…) et les utiliser sur toutes les cartes. Plusieurs véhicules : on change
  en restant appuyé sur le bouton du véhicule à l'écran, ou dans le menu ou les réglages déjà prévus. À relier à
  `histoire-guidee.md` (un véhicule gagné par quête dans chaque destination). **Décidé (Corentin, 14/12/2026) : le
  stand vend seulement les véhicules déjà débloqués par les quêtes.**
- **Nouveau : une zone « Online » au Hall.** Le joueur combat directement en ligne (classé et les autres modes en ligne)
  sans passer par l'histoire, comme dans les jeux où le mode en ligne et le mode histoire sont indépendants. À relier
  au guidage : les quêtes en ligne restent secondaires dans l'histoire.

### Menu principal, modes rangés en cartes, premier match (Corentin, 17/12/2026) — à lancer quand les autres chantiers sont fusionnés
Plan complet : `docs/monde-ouvert/plan-menu-principal.md` (analyse du jeu concurrent SKRAP, 5 étapes, publication sur l'App Store).
Décidé : menu à l'horizontale, affiché à chaque ouverture avec « Reprendre l'aventure » ; tuiles Aventure et En ligne,
puis Ma collection, Boutique, Événements, Entraînement. À décider au lancement : l'ordre des étapes 2 à 5.
Version finale avant lancement : une seule navigation, « Menu » = Pause puis menu principal partout (plan, section 6).

### Outils 3D à essayer : performance et vie du monde (Corentin, 17/12/2026) — rappel vendredi 18/12, 20 h (heure de SBH)
**Décidé (Corentin, 17/12/2026, soir) : on les installe après le menu principal Prime Time** (moins de conflits).
Tirés du Short « Claude Code crée des jeux triple A avec ces 10 dépôts GitHub » (@damyx_ai, 14/12/2026). La vidéo nomme 5 dépôts
sur 10 ; la plupart sont pour Godot ou en C++, donc on ne garde que ceux qui ont une version web compatible avec Three.js.
On ne change pas de moteur.
- **Recast Navigation** (github.com/recastnavigation/recastnavigation ; version web : recast-navigation-js) : les habitants
  (New York, Hall, îles) trouvent leur chemin, contournent les murs et ne se cognent pas en foule ; des personnages qui suivent
  le joueur. La piste la plus utile. À tester d'abord sur une seule carte, en mesurant le poids ajouté.
- **Effekseer** (github.com/effekseer/Effekseer ; version web : EffekseerForWebGL) : effets spéciaux (Grande Prise, chutes,
  étoiles, récompenses). Les effets se créent dans un logiciel sur ordinateur. À comparer avec un outil plus léger avant de choisir.
- **Allègement des modèles 3D** (gltfpack et meshoptimizer ; textures compressées KTX2) : des personnages et décors qui chargent
  plus vite et prennent moins de mémoire sur iPhone. Ce n'est pas un des 5 dépôts nommés : c'est l'équivalent web du thème
  « modèles 3D plus rapides » qu'elle ne nomme pas.
- Écartés : Terrain3D et Voxel Tools (Godot seulement, et pas notre style). Jolt Physics (version web JoltPhysics.js) : seulement
  si les chutes enregistrées de Tapis Libre ne suffisent pas, car elle est lourde pour un téléphone.

### Jouer en paysage (Corentin, 14/12/2026) — plus tard
- **Mode paysage au choix** : un réglage dans les paramètres (« Portrait / Paysage ») ; le jeu adapte ses écrans au
  téléphone couché. Aujourd'hui le jeu se joue en portrait seulement (écran « Remets ton téléphone droit », corrigé le
  14/12/2026 pour ne plus bloquer quand le clavier s'ouvre). Plan court quand on s'y met : liste des écrans à adapter
  (monde, combat, collection, menus), mise en page paysage écran par écran, photos téléphone couché, réglage gardé
  dans la sauvegarde.

### Monde ouvert : idées tirées d'une vidéo de jeux mobiles (Corentin, 10/12/2026)
- **Véhicules entre les îles** : conduire un jet-ski (ou autre) d'île en île ; le chargement de l'île d'arrivée se fait
  en pleine mer, sans que le joueur s'en aperçoive.
- **Plongée sous l'eau** : explorer les fonds pour trouver des objets rares ; un autre type de jeu pour ceux qui aiment
  découvrir.
- **Action du joueur sur les personnages** : le joueur choisit une action de lutte, utilisable partout sur les
  personnages ; chacun réagit selon son style, et celui qui proposait un combat le lance directement. Premier essai en
  cours : la double jambe sur le gardien du Vestiaire.
- Relevé aussi : météo différente par région, événements au hasard, danser avec d'autres joueurs.

### Combat 3D : les suites (Corentin, 09/12/2026) — après que le combat 3D debout fonctionne
- **La lutte au sol** : ajouter la partie au sol au combat 3D.
- **La lutte gréco-romaine** : un mode sans attaque aux jambes.
- **La lutte sur sable** : victoire en 3 points. 1 point pour une sortie ou une chute (3e appui au sol, sauf les mains).
  Projection directe sur le dos : 3 points si les deux épaules sont ensablées, 1 point si une seule épaule l'est
  (l'adversaire s'est repris de justesse).

### Audit visuel du 04/12/2026 (skill /promptcheck)
Rapport : https://claude.ai/artifact/NwSaW2dqdMd5WNb29cYhVA. Toutes les améliorations choisies sont faites
(textes courts et bouton « ? » en 0.87.0, vitrine des écrans verrouillés le 04/12/2026).
