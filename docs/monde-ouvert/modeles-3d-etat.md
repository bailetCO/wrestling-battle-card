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

## Inventaire

Légende : fiche image = le dessin de référence existe ; fiche 3D = le prompt Higgsfield est écrit ; envoyé = annoncé à
la session locale ; livré ; branché = visible dans le jeu.

### Personnages

| Élément | Fiche image | Fiche 3D | Envoyé | Livré | Branché |
|---|---|---|---|---|---|
| Gardien du Vestiaire (premier essai) | oui | oui | oui | oui | **oui** (`src/monde/modeles/gardien.glb`) |
| 16 créateurs (Christophe, David, Cocoach, Eric, Jo, Johnny, Malik, Marwan, Micka, Pedro, Quentin, Resul, Tengiz, Tony, Yalouz, Yanis) | oui (`generations/monde-createurs/<nom>-v2.png`) | oui (« Créateurs du monde ») | oui | **oui** (08/12) | non |
| Casier n° 13 | oui | oui | oui | oui | non |
| Aventurier (joueur garçon) | oui (`monde-avatars/aventurier.png`) | oui (`3d-ile-essai`) | non | non | non |
| Aventurière, tenues sport et beach (4) | oui (`monde-avatars/`) | **oui, nouveau** (`3d-persos-2`) | non | non | non |
| Rival (Enzo Varga), commentateur, arbitre du club | oui | **oui, nouveau** (`3d-persos-2`) | non | non | non |
| Eric, Tony, Resul incognito | oui | **oui, nouveau** (`3d-persos-2`) | annoncés le 08/12, jamais livrés | non | non |
| Jo en tenue de Noël, arbitre des tournois, Maman de Coco v2, Ludo le brocanteur | **non** (fiche 4 vues absente de `generations-chrome`) | non | non | non | non |
| Papa de Coco, Toto, Darius, le Coureur, Corentin, Coco, Bakary, Jasur, Almaz, Kian, Levan, JARVIS | **non** (pas de fiche 4 vues) | non | non | non | non |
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

Fiches 4 vues, 1536 × 1024, fond uni #EDEFF3, même mise en page que les autres : Jo en tenue de Noël
(`monde-jo-noel`, lot `monde-evenement.json`, déjà écrite), l'arbitre des tournois (`monde-arbitre-tournois`, déjà
écrite), la Maman de Coco v2 et Ludo le brocanteur (lot `monde-maman-coco.json`, déjà écrites) ; à écrire : Papa de
Coco, Toto, Darius, le Coureur, Corentin, Coco, les cinq rivaux de l'Île des Lutteurs.
