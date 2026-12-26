# Modèles 3D : où on en est (10/12/2026)

Réponse courte à « les modèles 3D ont-ils été envoyés à générer ? » : **seulement les 16 créateurs et le casier n° 13**
(livrés le 8 décembre). Le lot de l'île (page publiée le 10 décembre) n'a **jamais été annoncé** à la session locale :
le dernier message du fil n° 244 date du 9 décembre à 3 h 28 et n'en parle pas. Rien n'est parti pour les bâtiments, la
végétation, le bunker, l'avion ni les combats. Les lots sont maintenant écrits (voir `outils/pieces-a-joindre/lots/LISEZ-MOI.md`).

Décision de Corentin (10/12) : le rendu de base des modèles livrés lui convient (pas de contour, pas d'aplats, pas de
tête illustrée). On lance la génération.

## Ce qu'on a mesuré sur les modèles livrés

| Modèle | Poids | Triangles | Textures | Squelette / animation |
|---|---|---|---|---|
| `gardien.glb` (dans le jeu) | 126 Ko | 3 278 | aucune | non / non |
| `resul.glb` | 349 Ko | 1 937 | 1 écusson PNG 390 × 351 (222 Ko) | non / non |
| `jo.glb` | 247 Ko | 1 978 | 1 écusson PNG 270 × 243 (113 Ko) | non / non |
| `cocoach.glb` | 209 Ko | 1 907 | 1 écusson PNG 198 × 198 (81 Ko) | non / non |
| `casier-13.glb` | 274 Ko | 522 | 2 décalques PNG (230 Ko) | non / non |

- Fabrication (d'après le manifeste de livraison) : « Supercomputer + Blender », c'est-à-dire des volumes simples
  assemblés par programme sur un gabarit commun, **pas** une reconstruction à partir de l'image. Six pièces nommées
  (Body, Head, LeftArm, RightArm, LeftLeg, RightLeg), 12 à 16 couleurs unies, aucun squelette.
- Pourquoi on ne reconnaît pas les visages : nos prompts demandaient « couleurs unies, aucune texture, environ
  3 000 triangles ». Le visage se réduit à quelques facettes et deux carrés pour les yeux, identiques pour tous.
- Poids : plus de la moitié d'un fichier est l'écusson en PNG. Essai avec `gltf-transform` (réglages sûrs, les six
  pièces gardées : `optimize --compress quantize --texture-compress webp --join false --flatten false --palette false
  --simplify false --instance false`) : `resul.glb` passe de 357 Ko à 108 Ko, même image à l'écran. **Non branché** :
  à faire au moment de brancher les 16 créateurs (les 16 fichiers font 4 Mo en tout ; au même taux, environ 1,2 Mo ; un seul modèle a été essayé).
- Essais de rendu faits puis écartés par Corentin (photos dans le dossier de travail de l'agent) : aplats à paliers,
  contour sombre, tête grossie, tête illustrée. Le code a été retiré (commit annulé).

## Branchement des créateurs (10/12/2026)

Les 17 fichiers livrés ont été récupérés (page « Modèles 3D — Créateurs du monde »), leur empreinte md5 vérifiée
contre le manifeste, puis allégés et branchés là où le personnage apparaît.

**Le réglage d'allègement a changé.** La commande essayée plus haut (`optimize --compress quantize …`) donne la même
image au repos mais **casse les articulations** : la quantification déplace le nœud « Head », « LeftArm »… au milieu
de sa pièce, et le bras tourne autour de son coude. Le bon réglage est dans `outils/pieces-a-joindre/alleger-glb.mjs`
(chaque maillage descend d'abord dans un nœud enfant ; le nœud nommé garde son pivot). Vérifié pour chaque fichier :
pivots identiques à l'origine au millimètre, et image comparée à l'origine sous quatre angles, au repos et en pose de
marche (écart moyen de 0,01 sur 255, quelques pixels de bord). Extensions exigées : `KHR_mesh_quantization` et
`EXT_texture_webp`, lues par le chargeur de Three.js sans décodeur à ajouter (le jeu utilise déjà le WebP partout).

| Modèle | Avant | Après | Écusson (vu à l'œil) | Branché sur |
|---|---|---|---|---|
| `eric` | 436 Ko | 120 Ko | écusson WBC | Eric, le gardien (Vestiaire) ; Professeur E. (École) |
| `tony` | 396 Ko | 123 Ko | écusson WBC | Tony, le forgeron (Forge) ; Professeur T. (École) |
| `resul` | 349 Ko | 109 Ko | écusson WBC | Resul, le facteur (Île principale) ; Professeur R. (École) |
| `coachdavilutte` | 175 Ko | 89 Ko | écu doré sans texte | David (École) |
| `jo` | 247 Ko | 100 Ko | écu doré sans texte | Jo (Boutique) ; Jo au Marché de Noël (Île d'événement) |
| `quentin` | 200 Ko | 95 Ko | écusson WBC | Quentin (Île principale) |
| `malik` | 282 Ko | 100 Ko | écusson WBC | Malik (Maison du club) |
| `christophe` | 191 Ko | 97 Ko | écu doré sans texte | Christophe, le guide (Île du Sable) |
| `tengiz` | 195 Ko | 92 Ko | broche dorée | Tengiz, le gardien (Pont de l'Île Montagne) |
| `pedro` | 192 Ko | 98 Ko | écu rouge et or | Pedro, le gardien (Pont de l'Île Compétition) |
| `cocoach` | 209 Ko | 97 Ko | écu aux deux lutteurs | le joueur ; Cocoach (Route des Nations, avant et après son combat) |
| `casier-13` | 274 Ko | 59 Ko | plaque « 13 », logo WBC | le Casier n° 13 (derrière le Vestiaire, Île principale) |
| `marwan` | 187 Ko | 93 Ko | **emblème Nemea** | Marwan, le forain (Boutique ; stand Nemea de l'Île d'événement) |
| `johnny` | 225 Ko | 100 Ko | **emblème Nemea** | Johnny, le forain (Boutique ; stand Nemea de l'Île d'événement) |
| `yalouz` | 178 Ko | 93 Ko | **monogramme YZ** | Yalouz (Île de la Montagne ; stand Yalouz de l'Île d'événement) |
| `yanis` | 165 Ko | 90 Ko | **monogramme YZ** | Yanis (Île de la Montagne ; stand Yalouz de l'Île d'événement) |
| `micka` | 288 Ko | 101 Ko | écu doré sans texte | **non branché** : Micka n'a pas de personnage dans le monde |

- **Dans le dépôt** : les 16 fichiers branchés, 1,52 Mo en tout (`src/monde/modeles/`). Micka n'y est pas.
- **Marwan, Johnny, Yalouz, Yanis** (branchés le 10/12/2026, deuxième passe) : Corentin a choisi « les brancher tels
  quels », en connaissance de cause. Exception explicite à la règle « pas de logo de tiers », pour ces quatre fichiers
  seulement (`REGLES.monde.modeles.ecussonsPartenaires`, gardée par un test). Fichiers allégés le matin, revérifiés
  avant de les ranger (`mesurer-glb.mjs` : six pièces, 1 900 à 2 000 triangles, écusson WebP de 6 à 16 Ko ; test des
  pivots). Vus à l'écran dans leurs quatre lieux (Boutique, Île de la Montagne, deux stands de l'Île d'événement).
  `gardien.glb` (le premier essai, 126 Ko) est retiré : Eric porte maintenant son modèle livré, au Vestiaire comme à l'École.
- **Chargement** : un modèle n'est lu que la première fois qu'un lieu en a besoin (`src/monde/modeles.ts`). Dans le
  jeu en ligne, chaque modèle est un fichier à part (`monde-<nom>-….js`, 81 à 169 Ko) publié à côté de `monde.js`, qui
  lui-même maigrit (les deux anciens modèles n'y sont plus). Dans l'aperçu, tout est dans la page (+1,17 Mo).
- **Qui a quel modèle** : `REGLES.monde.modeles` (`src/moteur/config.ts`), règles dans `src/moteur/modeles-monde.ts`,
  tests dans `tests/modeles-monde.test.ts` (14 tests). Un personnage dont le fichier manque garde sa silhouette.
- **Marche et réactions** : tous balancent bras et jambes en se promenant, se tournent vers le joueur, et subissent la
  double jambe comme Eric (bouton, chute, relevé). Ensuite : son combat se lance s'il en propose un (Malik), sinon il
  fait semblant de vouloir lutter, avec ses phrases à lui (`src/moteur/suite-action.ts`).
- **En attendant leur tenue** : les professeurs « incognito » de l'École et Jo au Marché de Noël portent leur modèle
  habituel (les modèles incognito et la tenue de Noël ne sont pas livrés).
- **Casier n° 13** : 2,6 m de haut (un personnage : 3,2), façade tournée vers l'endroit d'où on lui parle ; quand il
  s'ouvre (récompense de la quête mystère), c'est sa porte qui tourne sur sa charnière.

## Inventaire

Légende : fiche image = le dessin de référence existe ; fiche 3D = le prompt Higgsfield est écrit ; envoyé = annoncé à
la session locale ; livré ; branché = visible dans le jeu.

### Personnages

| Élément | Fiche image | Fiche 3D | Envoyé | Livré | Branché |
|---|---|---|---|---|---|
| Gardien du Vestiaire (premier essai) | oui | oui | oui | oui | retiré le 10/12 (remplacé par le modèle livré d'Eric) |
| 11 créateurs : Christophe, David, Cocoach, Eric, Jo, Malik, Pedro, Quentin, Resul, Tengiz, Tony | oui (`generations/monde-createurs/<nom>-v2.png`) | oui (« Créateurs du monde ») | oui | **oui** (08/12) | **oui** (10/12, `src/monde/modeles/<nom>.glb`) |
| 4 créateurs : Johnny, Marwan (tenue Nemea), Yalouz, Yanis (tenue Yalouz) | oui | oui | oui | **oui** (08/12) | **oui** (10/12, tels quels : exception de Corentin pour leurs écussons) |
| Micka | oui | oui | oui | **oui** (08/12) | non : pas de personnage dans le monde |
| Casier n° 13 | oui | oui | oui | oui | **oui** (10/12) |
| Aventurier (joueur garçon) | oui (`monde-avatars/aventurier.png`) | oui (`3d-ile-essai`) | non | non | non |
| Aventurière, tenues sport et beach (4) | oui (`monde-avatars/`) | **oui, nouveau** (`3d-persos-2`) | non | non | non |
| Rival (Enzo Varga), commentateur, arbitre du club | oui | **oui, nouveau** (`3d-persos-2`) | non | non | non |
| Eric, Tony, Resul incognito | oui | **oui, nouveau** (`3d-persos-2`) | annoncés le 08/12, jamais livrés | non | non |
| Jo en tenue de Noël, arbitre des tournois, Maman de Coco v2, Ludo le brocanteur | **non** (fiche 4 vues absente de `generations-chrome`) | non | non | non | non |
| Papa de Coco, Toto, Darius, le Coureur, Corentin, Coco, Bakary, Jasur, Almaz, Kian, Levan, JARVIS | **non** (pas de fiche 4 vues) | non | non | non | non |
| Eric en tenue Blackout (skin de sa carte) | oui (`generations/monde-createurs/eric-blackout.png`, 10/12) | oui, prêt (`3d-eric-blackout`) | non | non | non |
| 9 créateurs en tenue de sport : Aldric, Améline, Axel, Manon, Rifat, Sofiane, Stephan, Virgil, StickiFlo (skins du joueur) | oui (`generations/monde-createurs/<nom>-sport.png`, 10/12 ; vu le 25/12) | oui, prêt (`3d-createurs-3`) | non | non | non |
| Lutteur d'essai rouge / bleu (combat) | oui (`combat-3d/lutteur-*.png`) | **oui, nouveau** (`3d-combat`, un seul modèle teint) | non | non | non |
| « Mon lutteur » (lutteurs du sac à dos) | non (à décider : le lutteur d'essai teint aux couleurs de la carte ?) | non | non | non | non |

### Île principale et décor

| Élément | Fiche image | Fiche 3D | Envoyé | Livré | Branché |
|---|---|---|---|---|---|
| Maison du club | ambiance seulement | oui (`3d-ile-essai`) | non | non | non |
| Cocotier, palmier, tamarinier, cactus, rocher | non (décrits en mots) | oui (`3d-ile-essai`) | non | non | non |
| Bunker fermé, bunker ouvert | oui (`monde-carte/bunker-*.png`) | **oui, nouveau** (`3d-ile-2`) | non | non | non |
| Belvédère (table d'orientation, borne, mât), balise de sentier | non | **oui, nouveau** (`3d-ile-2`) | non | non | non |
| Petit avion, éléments de la piste | non | **oui, nouveau** (`3d-ile-2`) | non | non | non (la piste n'est pas encore sur l'île) |
| Maison du lutteur, Boutique, Vestiaire, Forge, Kiosque, École, Maison de Corentin, port, navette, portique de pont, boîte aux lettres, tableau des quêtes | ambiance seulement | **oui, nouveau** (`3d-ile-2`) | non | non | non |
| Bateau des événements, sommets | non | non | non | non | non |

### Autres îles, intérieurs, combat

| Élément | Fiche image | Fiche 3D | Envoyé | Livré | Branché |
|---|---|---|---|---|---|
| Île Compétition (Salle des tournois, Stade, Tour du Classement, Village de la Saison), Île Sociale (Tapis des amis, Mur, Café, Scène), panneaux des îles, stands de l'Île d'événement | vues d'ensemble des îles seulement (`generations/monde-ouvert/`) | non (à écrire après le retour des bâtiments de l'île principale) | non | non | non |
| Meubles des intérieurs (59 meubles, `src/monde/meubles.ts` et `deco.ts`, branche `worktree-agent-ab73397530f90e76e`) | non | non (à écrire quand la branche est fusionnée : même identifiant, mêmes dimensions) | non | non | formes simples |
| Tapis de combat | oui (`combat-3d/tapis.png`) | pas besoin : un disque plat et sa texture, dessinés par le jeu | – | – | non |
| 20 techniques de combat | oui (20 planches 3 étapes) | une seule, en essai (`3d-combat`, Double jambe) | non | non | non |
| Hall d'aéroport | maquette 3 retenue : décor illustré | pas de 3D prévue | – | – | – |

## Images qui manquent (à demander à ChatGPT)

Pour les adversaires du Tapis Libre, la liste à jour (23/12/2026) est dans `modeles-3d-adversaires.md` : elle fait foi (Toto a sa
fiche 4 vues depuis).

Fiches 4 vues, 1536 × 1024, fond uni #EDEFF3, même mise en page que les autres : Jo en tenue de Noël
(`monde-jo-noel`, lot `monde-evenement.json`, déjà écrite), l'arbitre des tournois (`monde-arbitre-tournois`, déjà
écrite), la Maman de Coco v2 et Ludo le brocanteur (lot `monde-maman-coco.json`, déjà écrites) ; à écrire : Papa de
Coco, Toto, Darius, le Coureur, Corentin, Coco, les cinq rivaux de l'Île des Lutteurs.
