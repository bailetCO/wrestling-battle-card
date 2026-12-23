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
   son rythme (combat des mains) ; quand l'autre lance un geste (feinte, attaque), **sursaut** : bassin plus bas, buste en arrière.

Garanties : la couche ne fait que **lire** l'état du combat (les tests vérifient qu'elle ne touche pas à ce qu'elle lit) ; le combat
est vérifié identique au bit près dans le navigateur (`outils/anim-cote-a-cote/comparer.mjs`, § 5).

## 5. Mesures

Les chiffres de la nuit (coût par image, images par seconde, identité du combat) sont dans le rapport de la nuit
(`rapport-nuit-anim.md`, dossier de notes du pilote) et dans la demande de fusion. Méthode :
- **Identité du combat** : `filmer.mjs` relève à chaque image l'instant de la séquence et une empreinte de l'état ; `comparer.mjs`
  vérifie qu'aux mêmes instants, les deux passages (sans et avec la couche) ont le même état ; puis le score final (10-2).
- **Coût** : le temps passé dans la couche (`scene.mesures().couches`) pendant la séquence de 90 s jouée en temps réel.
- **Film** : horloge simulée de Playwright, 32 ms de jeu par image, deux passages synchrones assemblés côte à côte (`assembler.sh`).

## 6. Risques et suites

- **iPhone** : la couche fait des calculs simples (deux ressorts, deux jambes) ; à vérifier sur un vrai téléphone (séance iPhone).
- Les clips de lutte ne bougent ni le dos ni les épaules : la couche y ajoute la respiration ; un vrai dos demanderait de nouveaux
  champs dans les clips (relevé vidéo) ou un buste calculé.
- Étape suivante prévue (pas cette nuit) : la simple jambe à trois finitions.
