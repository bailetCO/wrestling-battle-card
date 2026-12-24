# WBC-ANIM · Audit des squelettes et des clips (étape 1, nuit du 23/12/2026)

Mission : `studio-commun/missions/WBC-ANIM.md` (décision n° 28). Prototype sur la branche `claude/nuit-anim-9804fc`, **à juger,
rien fusionné**. Version examinée : main du 23/12/2026 (0.137.9). Mesures refaites par les outils de `outils/anim-cote-a-cote/`.

## 1. Ce qui fait bouger les lutteurs aujourd'hui

Deux systèmes cohabitent, sur les mêmes os :

| | Les prises et la garde (Tapis Libre) | Les mouvements du monde (marche, course…) |
|---|---|---|
| Fichiers | `public/clips/*.json` : **37 clips**, 1,5 Mo, 20 images/s, téléchargés à la demande | `src/monde/animations/gabarit.glb` : **6 mouvements** (walk 1 s, run 0,7 s, idle 4 s, wave, nod, talk), 30 images/s |
| Forme | des **angles par pièce** (35 pièces nommées : `jambeGauche`, `tibiaDroit`, `tourneBuste`…) + 5 valeurs du corps (hauteur, penché, cap, côté, roulis), pour les deux lutteurs d'un coup | des rotations d'os classiques (Three.js `AnimationMixer`), 53 pistes |
| Joués par | `poserPantin` (`src/monde/modeles.ts`) : chaque pièce tourne son os sur un seul axe | `animateurDe` (`src/monde/animations.ts`) : chaque piste sur l'os du même nom |
| Dans le Tapis Libre | garde (`garde-base`, `garde-avancer`), toutes les prises, victoires, défaites | seulement la marche du replacement (et celle de l'arbitre) |

Les 15 os pilotés par les clips de lutte : tête, bras, avant-bras, mains, cuisses, tibias, pieds, et le buste (« Body »).
**Jamais animés par les clips de lutte** : `Spine01`, `Spine`, le cou, les épaules, les orteils. Le dos est donc d'un bloc pendant
la lutte ; c'est une piste pour plus tard (la respiration du prototype passe justement par `Spine01` et `Spine`).

Les versions par prise : réussie, bloquée, contrée, écrasée (4 × 8 prises), une seule pour les gardes, entrées, victoires, défaites.

## 2. Les squelettes (31 modèles à squelette, 3 à pièces rigides)

| Point | Constat |
|---|---|
| Origine | Meshy, auto-rig « SmartRig » : racine `SmartRigArmature`, puis `Hips` |
| Nombre d'os | de 24 (Darius, JARVIS : sans doigts) à 75 (Jo) ; les os du corps sont **les mêmes noms partout** |
| Pose de repos | **0 os sur 1 855 avec une rotation de repos** : toutes les rotations locales de repos sont nulles, dans tous les modèles et dans le gabarit |
| Proportions | elles changent : cuisse 0,32 à 0,37, tibia 0,35 à 0,40 (unités du modèle) ; tous les modèles sont mis à 1,75 m dans le jeu |
| Sans squelette | `mannequin-bleu`, `mannequin-rouge` (15 pièces rigides : le fond de la salle), `casier-13` (objet) |
| Poids | 15 000 triangles pour les lutteurs principaux, 6 000 pour les plus légers ; un seul maillage, textures WebP |

## 3. L'essai de recalage (`SkeletonUtils.retargetClip`)

Outil : `node outils/anim-cote-a-cote/recalage.mjs` (sans navigateur ; résultat complet dans le rapport de la nuit).

- Le gabarit est un fichier **à plat** : ses 53 os n'ont pas de parents (chaque os est une racine de la scène). Il ne porte que des
  rotations locales, prévues pour être posées sur l'os du même nom. Comme les poses de repos sont toutes nulles, la méthode actuelle
  (piste → os du même nom) **est déjà un recalage exact**, pour les 31 modèles.
- Vérifié aussi (remarque de ChatGPT : des noms identiques et des repos nuls ne suffisent pas) : la **hiérarchie** des os du corps
  est la même dans les 31 modèles (seule la racine de Darius et de JARVIS s'appelle `Armature` au lieu de `SmartRigArmature`) ;
  **aucune rotation ni échelle** sur les racines, sur `Hips` ni sur aucun os ; les **axes locaux** sont donc tous alignés (repos
  nuls) ; il ne manque que des doigts sur certains modèles (3 à 11 modèles selon le doigt). Seules les **longueurs** des segments
  changent (ligne « Proportions » ci-dessus).
- `retargetClip` copie l'orientation des os **dans le monde**. Sur ce gabarit à plat, il déforme la marche : **38,9°** d'écart au pire
  os, **10 à 12 cm** sur la hauteur des pieds, pour tous les modèles. Il ne faut donc **pas** l'utiliser sur nos fichiers actuels.
- Son coût : **5 à 162 ms par mouvement et par modèle** sur le Mac (une fois, au chargement). Sur iPhone, compter 3 à 4 fois plus.
- Quand il servira : pour des mouvements venus d'ailleurs (Mixamo, Cascadeur, Kimodo), qui ont leur propre pose de repos. Il faudra
  alors (a) garder la hiérarchie des os dans le fichier source, (b) donner `localOffsets` pour les os dont les axes diffèrent, (c) faire
  le recalage **à l'avance** (outil, comme `outils/squelette-meshy/animations.py`), jamais dans le téléphone.
- Ce qui manque vraiment : les proportions diffèrent d'un modèle à l'autre, donc les mêmes angles ne posent pas les pieds au même
  endroit. C'est le rôle de la cinématique inverse des pieds (§ 4), pas du recalage.

## 4. Le prototype (adresse `?anim=couches`, éteint par défaut)

Fichiers : `src/moteur/anim-couches.ts` (les nombres, 9 tests dans `tests/anim-couches.test.ts`), `src/monde/anim-couches.ts`
(les os), 8 lignes dans `src/monde/scene-tapis-libre.ts`, les chiffres dans `REGLES.combat3d.tapisLibre.animCouches`. Seulement
debout, en garde ; les prises, le sol, la fin et le replacement ne changent pas.

1. **Animation enregistrée** : les deux clips de garde sont **mélangés** selon la vitesse (au lieu de passer de l'un à l'autre à un
   seuil) ; la garde qui avance est jouée à l'envers en reculant, comme avant.
2. **Animation calculée** : penché dans l'accélération, en arrière au freinage avec un léger rebond ; **pivot** : le bassin suit le
   cap avec un léger retard et, en pas chassé, tourne vers où il va, pendant que le buste et la tête restent face à l'autre ;
   **pieds** : posés, ils accrochent le tapis (plus de glissade) et font un pas quand le corps s'en éloigne (un pied à la fois, levés
   de 7 cm) ; cinématique inverse à deux os (cuisse, tibia), la semelle garde son orientation ; le **bassin** descend, glisse vers le
   pied posé et creuse pendant le pas ; la **respiration** soulève le buste, plus vite et plus fort après l'effort.
3. **Interaction** : la garde descend quand l'autre est proche ou fonce ; de près, les bras montent vers lui et chaque main touche à
   son rythme (combat des mains) ; quand l'autre lance un geste (feinte, attaque), **sursaut** : bassin plus bas, buste en arrière
   (**retiré le 23/12/2026 au soir**, § 10).

Garanties : la couche ne fait que **lire** l'état du combat (les tests vérifient qu'elle ne touche pas à ce qu'elle lit) ; le combat
est vérifié identique au bit près dans le navigateur (`outils/anim-cote-a-cote/comparer.mjs`, § 5).

## 5. Mesures (nuit du 23/12/2026, Mac de Corentin, Chromium sans fenêtre, carte graphique du Mac)

Le Mac était très chargé par les autres discussions de nuit (charge de 40 à 196) : les chiffres de fluidité sont prudents.

| Mesure | Avant | Après (`?anim=couches`, version finale) |
|---|---|---|
| Combat (séquence de 90 s, relevé à **chaque pas** des règles, `PAS_MS=16`) | 5 400 pas | les mêmes 5 400 : **0 différence**, même état final, **10-2** |
| Images par seconde, en temps réel, mesurées par paires (avant puis après, même charge) | 60,0 i/s (Mac calme) ; 55,9 (pic de charge) | **59,9 i/s** ; 59,8 ; tranches debout 59,5 à 60 i/s ; P95 18,5 ms |
| Coût de la couche | — | **0,21 à 0,38 ms** par image pour les deux lutteurs (16,7 ms disponibles) ; rien de plus à dessiner |
| Glissement du pied d'appui (debout, sans geste, 40 s) | 29,4 cm/s | **4,6 à 4,9 cm/s** (−84 %) |
| Hauteur des orteils du pied d'appui | 6,1 cm en moyenne (au plus bas 5,2) | 6,3 cm (au plus bas 5,2) : pas plus enfoncés |
| Pas des pieds | — | 1,4 par lutteur et par seconde debout (pas de piétinement) |

Les petites baisses d'images par seconde viennent de la charge du Mac : dans la première paire, c'est la version **sans** la couche qui
est tombée à 55,9 i/s pendant un pic de charge.

Constat en chemin : les gardes des clips sont **sur la pointe des pieds** (orteils 5 à 6 cm plus bas que ne le permet la cheville au
repos). Une première version remettait la cheville à sa hauteur de repos et enfonçait les orteils de 2 à 5 cm : corrigée (le pied
posé garde la hauteur de contact du clip, lissée sur 1,2 s ; seul son glissement est retiré). La sonde (`?sondePieds`) le vérifie.

Méthode :
- **Identité du combat** : `filmer.mjs` relève à chaque image l'instant de la séquence et une empreinte de l'état ; `comparer.mjs`
  vérifie qu'aux mêmes instants, les deux passages (sans et avec la couche) ont le même état ; puis le score final.
- **Coût et fluidité** : `outils/mesure-f2/mesurer.mjs` (séquence de 90 s en temps réel), qui donne aussi le temps de la couche.
- **Film** : horloge simulée de Playwright arrêtée (`pauseAt`) puis avancée de 32 ms par image (deux images du jeu), deux passages
  synchrones mis côte à côte par `assembler.sh` (1920×1080, 30 i/s).

## 6. Risques et suites

- **iPhone** : la couche fait des calculs simples (quelques ressorts, deux jambes par lutteur) : 0,5 à 1 ms estimés (3 à 4 fois le
  Mac). À vérifier sur un vrai téléphone (séance iPhone, § 8). Les petits objets créés à chaque image sont remplacés (§ 8).
- Les clips de lutte ne bougent ni le dos ni les épaules : la couche y ajoute la respiration ; un vrai dos demanderait de nouveaux
  champs dans les clips (relevé vidéo) ou un buste calculé.
- Étape suivante prévue (pas cette nuit) : la simple jambe à trois finitions.

## 7. Avis de la nuit (ils ne valent pas décision : Corentin juge)

- **ChatGPT, réunion n° 1** (version 1) : 5,7 → 7,3 sur 10 ; grille 17 → 22 sur 30 ; les trois couches gardées ; trois réglages
  prudents conseillés (pas 10 % plus tôt, rebond au freinage −20 %, sursaut −20 %) ; défaut principal : « la jambe arrive presque
  tendue avant que le pied se replace ». Appliqués en **1 bis**, avec un garde-fou : un pas dès que l'ancrage tend la jambe d'appui
  à 93 % de sa longueur (jamais quand c'est le clip qui la tend).
- **ChatGPT, réunion n° 2** (1 bis) : **7,7 sur 10**, 23 sur 30 ; aucun défaut bloquant pour la simple jambe à trois finitions ;
  restent le coût sur iPhone et les raccords entre la garde et les prises ; plus aucun réglage cette nuit.
- **ChatGPT, réunion n° 3** (grille officielle de la réunion 0, partie C ; vidéo de 60 s avec 12 s de ralenti ×0,5) : **17 → 22 sur
  30**, aucun critère en recul (pieds ancrés 2 → 4, bassin et poids 2 → 4, transitions 3 → 4 ; garde orientée, contacts et réalisme
  technique inchangés). **Retenu sous condition** : aucune baisse mesurable sur iPhone. Sursaut gardé à −20 %, sous réserve de ce
  que Corentin comprend quand l'autre feinte (question posée sans l'orienter). Prochaines marges : les contacts et les prises.
- **Relecture indépendante** (lecture seule) : rien de bloquant (le combat n'est jamais écrit ; sans `?anim=couches`, la scène fait
  exactement comme avant). Corrigé : les pieds qui se soulevaient 0,25 s au début d'un geste (dernière baisse du bassin gardée), la
  remise au repos des tibias et du buste avant la première garde (repos lu dans la pose d'origine du squelette), un NaN possible
  avec un clip pas encore chargé ; deux tests de la cinématique inverse ajoutés. Restent (mineurs, si le prototype est adopté) :
  les petits objets créés à chaque image, et un pas de clip qui saute si la couche rend la main faute de clip chargé.

## 8. Étape 1 dans la version de test, derrière une option éteinte (Corentin, 23/12/2026 au matin)

Ses choix : le prototype est gardé (question 7a), il va dans la version de test derrière une option **éteinte** (8a), le dos et les
épaules feront une étape à part (10a). Le sursaut pendant les feintes (9) reste à −20 % tant qu'il n'a pas répondu
(il a répondu le soir : retiré, § 10).

- **L'interrupteur** : Réglages › Jeu › « Animation des lutteurs (essai) », visible de l'administrateur seulement (son téléphone ouvre
  le jeu par l'icône, sans barre d'adresse). Le réglage est gardé sur l'appareil (`wbc-anim-couches`), rien dans la sauvegarde. Il
  prend effet au prochain combat ouvert, dans tous les Tapis Libres (contre l'ordinateur, le monde, entre amis, classé). Un joueur
  ordinaire ne l'a jamais, même avec l'adresse ou le réglage (`src/page/anim-option.ts`, `tests/anim-option.test.ts`).
- **La scène** ne lit plus l'adresse : la page lui donne l'option. Éteinte, la couche n'est pas créée.
- **Le Diagnostic de la Pause** dit toujours son état (depuis la 0.137.18) : « Animation des lutteurs (essai) : allumée · … ms par image »
  ou « éteinte dans ce combat », et `anim=1` ou `anim=0` dans la dernière ligne : deux mesures ne se confondent plus.
- **Plus d'objets créés à chaque image** : postures, vecteurs, ressorts et réponses sont remplis de nouveau ; les deux gardes sont
  relues sans passer par des objets intermédiaires (`corpsFichier`, `gardeDans`). Seule l'entrée en garde crée une pose neuve (la scène
  garde l'ancienne pendant son fondu).
- **Un défaut trouvé par la relecture, corrigé** : au retour d'une prise ou du sol, les pieds restaient en l'air jusqu'à 3 s (la hauteur du
  tapis était lissée depuis un corps encore couché). Elle suit maintenant le clip pendant 0,6 s, puis descend vite et remonte
  lentement (`solEntreeS`, `solBasS`, `solS`). Deux tests jouent la couche sur un vrai squelette et voient l'ancien défaut.

**Preuve « option éteinte = jeu identique »** (main 0.137.15 contre cette branche 0.137.16, séquence de mesure de 90 s, un relevé à
chaque pas de 16 ms ; `FIXE=1`, `outils/anim-cote-a-cote/filmer.mjs` et `comparer.mjs`) :

| Comparé | Relevés | Différents |
|---|---|---|
| L'état du combat (règles), pas par pas | 5 400 | **0** |
| Tout ce qui est dessiné (places, os, caméra, lumières, nombre de triangles envoyés à la carte graphique), pas par pas | 5 400 | **0** |
| L'image de l'écran (640 × 640), une toutes les 0,8 s, pixel par pixel | 114 | 20, de 2 niveaux sur 255 au plus |
| Témoin : main contre main, les trois mêmes comparaisons | 5 400 · 5 400 · 114 | **0 · 0 · 19**, de 2 niveaux sur 255 au plus |
| Option **allumée** : l'état du combat, pas par pas | 5 400 | **0** |

Les 20 images qui diffèrent ne viennent pas de cette branche : la version des joueurs comparée à elle-même en donne 19, du même ordre
(invisible à l'œil), alors que ce qui est envoyé à la carte graphique est identique. C'est la carte graphique qui arrondit autrement
d'un passage à l'autre.

**Objets créés par image** (30 s de la séquence, partie 3D, `objets.mjs`) : main 72,7 Ko ; option éteinte 73,0 Ko (même chose, à la
précision de la mesure) ; option allumée avant ce travail 97,4 Ko, **maintenant 60,7 Ko** : moins que l'animation d'aujourd'hui.

**Pas vérifié** : la fluidité sur un vrai iPhone (Corentin : l'interrupteur, puis Pause › Diagnostic, une fois sans, une fois avec).

## 9. Étape 2 : la simple jambe à trois finitions (23/12/2026)

**Jugée par Corentin le 23/12/2026 (séance iPhone, sur la vidéo) : « Garder les trois ».** Dans la version de test depuis la 0.137.18,
option toujours éteinte. Il n'a pas encore essayé l'option sur son iPhone : la fluidité et le sursaut des feintes (−20 %) restent à juger
(fait le soir même : § 10).

La simple jambe réussie se montre de trois façons, chacune à son tour dans un combat. Même option que l'étape 1 (éteinte par défaut,
administrateur seulement) : éteinte, on ne voit que la première, comme aujourd'hui.

| Finition | Ce qu'on voit | D'où elle vient |
|---|---|---|
| **Faucher** | il lève la jambe, se colle à l'autre et balaie la jambe d'appui | la prise d'aujourd'hui, relevée sur les vidéos de Corentin |
| **Tourner** | la cuisse serrée, il pèse de l'épaule et recule en tournant ; l'autre s'assoit puis bascule sur le dos | composée ici |
| **Renverser** | il repasse dessous, prend la deuxième jambe, le soulève et tombe avec lui | composée ici ; la fin reprend celle de la double jambe relevée |

- **Règles inchangées** : elles ne connaissent que « simple-jambe » (mêmes chances, points, durée de 6,1 s, instants forts à 1,3 et
  5,2 s). Vérifié sur 60 s de combat, pas à pas : 3 600 relevés, 0 différent entre les trois finitions.
- **Option éteinte = jeu identique** (étape 1 contre étape 2, 90 s, tous les 16 ms) : 5 400 états du combat et 5 400 envois à la carte
  graphique, 0 différent.
- **Où** : la liste est dans `REGLES.combat3d.tapisLibre.finitions` ; le choix, dans `src/moteur/finitions.ts` ; les poses, dans
  `outils/clips/simple-jambe-finitions.ts` (cuites en `public/clips/simple-jambe-tourner.json` et `-renverser.json`, 37 Ko chacune,
  chargées seulement option allumée). Un clip absent : on montre la prise d'aujourd'hui.
- **La vidéo** : `outils/anim-cote-a-cote/assembler-trois.sh` ; `?mesure&anim=couches&finition=0|1|2` choisit la première montrée.
- **Un défaut trouvé par la relecture, corrigé avant la fusion** : à la fin, le défenseur était montré à 0,46 m (« Tourner ») et 0,64 m
  (« Renverser ») de sa place dans les règles, et aurait glissé en se relevant ; le test ne comptait pas l'inclinaison du corps. La place et
  l'orientation du couple sont recalées pendant la chute (22° de plus, poses inchangées) : 0,14 m au plus, mesuré par le calcul des règles.
- **Limites** : les deux nouvelles sont composées à la main, pas relevées sur une vidéo de lutte ; elles ne se voient que quand la prise
  réussit ; l'éclair de l'impact cache le moment où le dos touche le tapis (il est le même pour toutes les prises).

## 10. Le sursaut des feintes, retiré par erreur (23/12/2026 au soir, 0.137.21)

> **Corrigé au § 11** : Corentin ne voulait pas le retirer, il voulait l'améliorer. Les mesures ci-dessous restent justes.

**Décision.** Option allumée sur son iPhone, à « Que comprends-tu ? », Corentin a choisi « On dirait une pénalité ou une perte de
contrôle » et écrit : « le lutteur feinter baisse son corps et tend légèrement ses bras, il recule en arrière la jambe avant puis la
ramène avcant de revenir en garde ». C'était la condition de la réunion n° 3 (§ 7) : le sursaut s'enlève. Le reste des trois couches
ne bouge pas (la respiration s'accélère toujours un peu après un geste de l'autre).

**D'où vient ce qu'il décrit ?** Mesuré sur la séquence officielle (les deux feintes, une image toutes les 16 ms, place des os), option
éteinte, allumée avec le sursaut, allumée sans. Écarts en centimètres avec l'instant juste avant la feinte :

| Qui | Ce qui bouge | Éteinte | Avec le sursaut | Sans |
|---|---|---|---|---|
| Celui **qui feinte** | pied avant : part de 21 à 23 cm vers l'autre, puis recule de 27 cm | oui | oui | oui |
| Celui **qui feinte** | mains tendues vers l'autre | 37 | 37 | 37 |
| Celui **qui est feinté** | pied avant : avance ou recule | 0 à 3 | 0 à 0,5 | 0 |
| Celui **qui est feinté** | pied avant : se lève sur place | 0 | **8** à la 1re feinte, 1 à la 2e | 0 |
| Celui **qui est feinté** | bassin, de haut en bas en 0,06 s | 0,3 | **6 à 7** | 0,3 |
| Celui **qui est feinté** | mains | 1 à 2 | 5 en arrière | 1 |

- **Il regardait celui qui est feinté** (sa réponse du 23/12 au soir, sur une image A/B : « B, il la reçoit »). Le retrait du sursaut porte
  donc bien sur ce qu'il a vu ; le geste de celui qui feinte ne change pas.
- **Le sursaut avait un vrai défaut** : réglé sur 0,4 s, il était coupé net à 0,3 s (la fin de la feinte). À la 1re feinte, le corps partait
  5 cm en arrière, puis le bassin tombait de 7 cm en quatre images, les mains revenaient de 8 cm vers l'avant et le pied avant se levait de
  8 cm sur place. C'est sans doute ce qu'il décrit (« baisse son corps », « tend légèrement ses bras », la jambe avant), même si le pied
  avant, mesuré, ne reculait pas.
- **Le geste de la feinte**, chez celui qui feinte, tend aussi les bras et recule la jambe avant : c'est le début de la double jambe, joué en
  avant puis à l'envers en 0,3 s (`poseGeste`, `scene-tapis-libre.ts`), le même option éteinte. Ce n'est pas lui qui est en cause.
- **La piste suivante, si le feinté lui paraît encore pénalisé** : l'éclair rouge. Au bout de la feinte, les règles font clignoter tout le corps
  du feinté en rouge et baissent son équilibre (« il a mordu », `ouvrir`, `tapis-libre.ts`), option allumée ou non. Il reste tel quel.

**L'autre condition, « aucune baisse mesurable sur iPhone »** : tenue sur la séquence de 90 s (un passage avec, 60 images par seconde ; un
sans, 59,9 ; l'animation prend 0,34 ms par image) : `docs/studio/mesures/iphone-0.137.19-anim-2026-12-23/`. Pas encore essayée dans un
vrai combat.

**Preuves** : voir la demande de fusion n° 356. Un test vérifie que le corps ne réagit plus à un geste de l'autre (il échoue sur l'ancien code).

## 11. Le sursaut revient, exagéré : on voit qu'il a été feinté (23/12/2026 au soir, 0.137.23)

**Décision.** Corentin, tapé dans Studio · Organisation (registre, n° 66) : « Je ne voulais pas retirer le mouvement du sursaut du
défenseur, je voulais juste l'améliorer un petit peu. On peut exagérer son mouvement pour qu'on voit qu'il a été feinté. » Le geste de
celui qui feinte ne change pas, l'éclair rouge non plus ; l'option reste éteinte.

**Ce qu'on voit maintenant** (couche 3, `animCouches.sursaut`) :

| Moment | Avant (0.137.19) | Maintenant |
|---|---|---|
| L'autre lance un geste, feinte ou attaque | bassin 4 cm plus bas, buste en arrière | pareil, en souplesse : **l'alerte**, la même dans les deux cas (rien ne trahit la feinte) |
| La feinte a réussi (il a mordu) | plus rien : le corps retombait d'un coup | **il se jette en défense, comme pour un sprawl** : bassin 20 cm plus bas et 26 cm en arrière, jambe avant qui recule (jusqu'à 42 cm), bras tendus |
| Ensuite | — | il le tient 0,45 s, puis revient en garde, pas à pas |
| La feinte est manquée | le corps retombait | l'alerte s'efface doucement |

- **Plus de coupure** : le mouvement suit deux ressorts et non plus la durée du geste de l'autre. Un test vérifie que sa vitesse ne change
  jamais de plus de 7 % de l'amplitude d'une image à l'autre.
- **Les bras vont vers la pose du sprawl du jeu** (`membres`) : tendre les bras de la garde faisait une boucle au coude, parce que
  l'avant-bras y est vrillé.
- **Seulement après un geste de l'autre** (`delaiS`) : le guide de l'entraînement « ouvre » le partenaire sans feinte, il ne sursaute pas.
- **Attaque en pleine réaction** : essayée (double jambe 0,4 s après la feinte), la prise s'engage sans saut visible.
- **Piste gardée** : si le feinté paraît encore pénalisé, l'éclair rouge et la baisse d'équilibre, qui viennent des règles (§ 10).

**Le film avant / après** (vitesse réelle, puis ralenti ×0,25) se refait avec `filmer.mjs` et `assembler-telephone.sh`
(`outils/anim-cote-a-cote/`). **À juger par Corentin** : le film, puis son iPhone.
