# Modèles 3D à demander pour les adversaires du Tapis Libre (D1)

Écrit le 23/12/2026. **Décision de Corentin (23/12/2026)** : on garde le lutteur générique (`mannequin-bleu`) pour les
adversaires sans modèle, et on prépare cette liste. Rien n'est lancé : **0 crédit tant qu'il n'a pas vu un prix.**

## En résumé

- **12 modèles à demander** : 6 à Saint-Barth, 6 à New York.
- **6 peuvent partir dès l'accord sur le prix** (leur fiche 4 vues existe) : Toto et les cinq champions de quartier.
- **6 ont d'abord besoin d'une fiche 4 vues** (image ChatGPT, 0 crédit) : Bakary, Jasur, Almaz, Kian, Levan, Brody Callahan.
- **Tengiz et Pedro ne sont pas à demander** : leur modèle est déjà dans le jeu, allumé sur le tapis (voir plus bas).

## Déjà allumés : Tengiz et Pedro (0 crédit)

Corentin, 23/12/2026 : « Oui » (allumer leurs vrais modèles sur le tapis). Fait en version 0.137.17 :
`REGLES.combat3d.tapisLibre.monde.modelesLegers`. Seuls les gardiens de leurs deux ponts sont concernés ; les lutteurs de l'Île qui
portent leur carte gardent le lutteur générique.

Correction : le rapport de la nuit du 23/12 disait leurs modèles « rangés mais pas articulés ». C'est faux. Ils ont un squelette
et les 15 articulations du gabarit. La liste `REGLES.monde.modeles.detailles` indique seulement la finesse (15 000 triangles au lieu
de 6 000), pas l'articulation.

Vus dans la séquence de mesure du tapis (90 s, `?mesure`), en attaque et en défense : double jambe, simple jambe, tour de hanche,
contre, retournement au sol. Les corps suivent partout. **Défaut connu** : la cape de Tengiz reste raide, elle se plisse en garde et
pointe quand il est au sol. Pas regardés un par un : arraché, bras roulé, ceinture arrière.

## La liste

Images : `G:` = branche `origin/generations-chrome`, dossier `generations/` ; `P:` = `public/` (dans le jeu).

### Priorité 1 : Saint-Barth (déjà sur le tapis dans la version de test)

| Nom | Où il apparaît | Image de référence | Ce qui manque | Fichier attendu |
|---|---|---|---|---|
| **Toto** | un duel par semaine, au dojo du Club ; aussi vu sur les cinq îles | `G:monde-createurs/toto.png` (fiche 4 vues) ; visage : `G:monde-expressions/toto-expressions.png` | rien | `toto.glb` |
| **Bakary N’Dale** | Pont de l'Île Sociale (1er gardien) ; Île des Lutteurs | `P:createurs/bakary/expressions/neutre.webp` ; `G:afrique-4/presentation.png` | fiche 4 vues | `bakary.glb` |
| **Jasur Rakhimel** | Pont de l'Île Sociale (2e gardien) ; Île des Lutteurs | `P:createurs/jasur/expressions/neutre.webp` ; `P:lutteurs/ouzbekistan/ouzbekistan-3/legendaire.webp` | fiche 4 vues | `jasur.glb` |
| **Almaz Terekov** | Pont de l'Île du Sable (1er gardien) ; Île des Lutteurs | `P:createurs/almaz/expressions/neutre.webp` ; `P:lutteurs/kirghizistan/kirghizistan-1/legendaire.webp` | fiche 4 vues | `almaz.glb` |
| **Kian Rostavari** | Pont de l'Île du Sable (2e gardien) ; Île des Lutteurs | `P:createurs/kian/expressions/neutre.webp` ; `P:lutteurs/iran/iran-2/legendaire.webp` | fiche 4 vues | `kian.glb` |
| **Levan Kvaratskhelia** | Pont de l'Île du Sable (3e gardien) ; Île des Lutteurs | `P:createurs/levan/expressions/neutre.webp` ; `P:lutteurs/georgie/georgie-2/legendaire.webp` | fiche 4 vues | `levan.glb` |

Pourquoi eux d'abord : un gardien battu disparaît de son pont, mais les cinq adversaires de l'Île des Lutteurs, eux,
changent chaque semaine et sont tirés parmi les cartes de ces cinq gardiens, de Tengiz et de Pedro. Sept modèles suffisent donc pour toute l'île, sous n'importe
quel pseudo (petit réglage à ajouter : la carte donne le modèle).

### Priorité 2 : New York (attend la demande #349)

| Nom | Où il apparaît | Image de référence | Ce qui manque | Fichier attendu |
|---|---|---|---|---|
| **Tyrell Banks** | arène de Harlem (aussi une mission) | `G:monde-champions-ny/tyrell-banks.png` (fiche 4 vues) | rien | `tyrell-banks.glb` |
| **Grace Whitman** | arène de l'Upper East Side | `G:monde-champions-ny/grace-whitman.png` (fiche 4 vues) | rien | `grace-whitman.glb` |
| **Jake Morrow** | arène de Midtown | `G:monde-champions-ny/jake-morrow.png` (fiche 4 vues) | rien | `jake-morrow.glb` |
| **Lena Santoro** | arène de Greenwich Village | `G:monde-champions-ny/lena-santoro.png` (fiche 4 vues) | rien | `lena-santoro.glb` |
| **Victor Stern** | arène de Wall Street | `G:monde-champions-ny/victor-stern.png` (fiche 4 vues) | rien | `victor-stern.glb` |
| **Brody Callahan** | hall de la Tour, une mission | aucune image à lui | un portrait, puis une fiche 4 vues | `brody-callahan.glb` |

Les autres adversaires du tapis ont déjà leur modèle : Cocoach et le Rival (Enzo Varga), à Saint-Barth comme à New York.

## Ordre conseillé

1. **Toto seul, en essai** : on juge la ressemblance et le comportement au sol avant de payer la suite.
2. Les fiches 4 vues des cinq gardiens (ChatGPT, 0 crédit), puis leurs modèles.
3. Les cinq champions de New York, une fois #349 jugée ; Brody en dernier (une seule mission).

## Ce qu'il faut demander

- Un personnage en pied, pose en A, mains vides, squelette automatique Meshy ; conversion par `outils/squelette-meshy/convertir.py`,
  puis allègement (300 Ko au plus, environ 6 000 triangles : le format de Tengiz et de Pedro).
- **Une tenue près du corps** : ni cape, ni sac, ni objet tenu ; l'essai de Tengiz montre que le tissu flottant se déforme en garde.
  À retirer des fiches dans la demande : le sac de Toto, la serviette de Tyrell, le vêtement noué de Lena, la cape de Victor.
- **Ni drapeau ni emblème national** sur la tenue des gardiens : leurs images actuelles en portent ; prendre le maillot WBC.
- Toto est une vraie personne : il a donné son accord pour son image (Corentin, 10/12/2026). Les autres sont inventés.
- Le prix n'est pas connu ici : il s'affiche sur une carte, avant tout lancement.
