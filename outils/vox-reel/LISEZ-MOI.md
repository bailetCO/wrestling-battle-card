# Reel « style Vox » : mode d'emploi

Outil de la première vidéo « Le tour du monde de la lutte » (WATW, 2014-2016), faite en décembre 2026.
Style Vox : papier crème, photos scotchées, titres surlignés, carte du monde qui se dessine, tampons,
cercles au marqueur, carnet manuscrit. Format 9:16 (1080×1920), 30 images/s.

Différent des Reels du jeu (`outils/motion-reel/`, plaques or en 3D) : ici, c'est le format « histoire vraie ».

## Les fichiers

| Fichier | Rôle |
|---|---|
| `modele-vox.html` | Le modèle : lit un plan (`?plan=…/mon-plan.js`) et dessine l'image à l'instant t (`window.render(t)`). |
| `carte.mjs` | Fabrique la carte du monde et le trajet (`carte-donnees.js`). À relancer seulement si le trajet change. |
| `rendu.cjs` | Prend toutes les images de la vidéo (30 par seconde) avec le navigateur Playwright. |
| `images.cjs` | Prend quelques images à des instants choisis : pour vérifier un plan sans tout rendre. |
| `mixage.py` | Mélange la voix (phrase par phrase), la musique (morceaux recollés) et les bruitages ; la musique baisse sous la voix. |
| `fonts/` | Polices (Archivo Black pour les titres, Libre Baskerville, IBM Plex Mono, Caveat pour l'écriture à la main). |

Les fichiers fabriqués (`carte-donnees.js`, `carte.svg`, `carte.json`) et les aperçus (`apercus/`) ne vont pas dans le dépôt.

## Fabriquer la carte (une fois)

```bash
cd outils/vox-reel
npm i --no-save d3-geo topojson-client world-atlas
node carte.mjs        # -> carte-donnees.js
```

Le trajet (étapes, années, codes pays) est en tête de `carte.mjs` (`ETAPES`, `IDS`).

## Écrire un plan

Un plan est un fichier JS qui remplit `window.PLAN` :

```js
window.PLAN = {
  duree: 108,                                  // secondes
  media: 'file:///chemin/vers/img/',           // dossier des images
  carte: 'file:///chemin/vers/carte-donnees.js',
  plans: [ /* les plans, de a (début) à b (fin), en secondes */ ],
  st: [[0.2, 3.1, 'Sous-titre affiché de 0,2 s à 3,1 s']]
};
```

Types de plans :

- `photo` : une image scotchée. `img`, ou `seq:['seq/dossier', nbImages]` pour un extrait animé (JPG 30 i/s).
  Options : `y`, `w`, `zoom:[début, fin]`, `foyer:[x, y]` (point vers lequel on zoome, de 0 à 1), `rot`.
- `citation` : une image et une phrase entre guillemets. `texte` (avec `[mot]` surligné), `auteur`.
- `carte` : le trajet. `etapes:[de, à]` (numéros d'étapes, au moins deux), `zoom`, `centreY`, `dezoom`, `compteur` (nombre de pays affiché), `toutes`,
  `sansCompteur:true` (cache le nombre de pays).
- `liste` : une fiche tapée à la machine avec un élément barré en rouge. `entete`, `items`, `barre` (l'élément à barrer), `barreA` (quand).
- `carnet` : le carnet rouge, texte écrit à la main peu à peu. `date`, `texte`, `ecritD` (durée d'écriture ; `.45` = page déjà écrite),
  `ajout` (texte rouge), `ajoutA`.
- `fin` : la carte de fin. `sur`, `titreFin`, `episode`, `compte`, `finY` (hauteur du bloc), `finTaille` (taille du titre).
  Pour un portrait au-dessus, ajouter en même temps un plan `photo` (avec `h` pour une image en hauteur).
- `deco` : rien que les options communes (un 2e tampon, une plaque de plus…) par-dessus un autre plan.

Options valables pour tous les plans :

- `titre:['ligne 1', '[surligné]']` et `titreY`, `hlA` (quand le surlignage passe) ;
- `plaque` (étiquette noire) et `plaqueY` ;
- `tampon:['Texte', 'année']`, `tamponA`, `tamponY` ;
- `annot:{x, y, r, txt, a, tx, ty}` : cercle rouge au marqueur et mot écrit à la main ; `tx`, `ty` placent le mot
  (en pixels), de préférence sur le papier, hors de la photo, pour qu'il se lise ;
- photos : `coupe:true` (arrive sans glisser, pour un « cut » sec), `reste:true` (ne s'efface pas à la fin),
  `zoomFin` (instant où le zoom s'arrête : image figée ensuite), `h` (hauteur, pour une image en portrait) ;
- plusieurs photos qui finissent au même instant s'empilent : effet « collage » (`rot` pour les incliner).

Astuce : écrire `"DES JEUX ?"` (espace insécable) pour que le « ? » ne parte pas seul à la ligne.

## Rendre la vidéo

```bash
URL="file://$PWD/outils/vox-reel/modele-vox.html?plan=file:///chemin/mon-plan.js"
node outils/vox-reel/images.cjs "$URL" /tmp/verif 0,5,12.5      # vérifier quelques instants
node outils/vox-reel/rendu.cjs  "$URL" /tmp/images              # toutes les images
ffmpeg -framerate 30 -i /tmp/images/%05d.jpg -i mix.wav -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a aac -b:a 192k -shortest video.mp4
```

(Playwright est déjà installé dans les sessions cloud ; sinon lancer avec `NODE_PATH=$(npm root -g)`.)

## Le son

`python3 mixage.py sons.json mix.wav` : la voix phrase par phrase (un fichier par phrase, placé à son instant),
la musique en morceaux recollés (pour couper la musique sur un gag, ou reprendre après un silence), les bruitages.
`fonduFin` éteint tout le son à la fin. Le résultat est réglé à -14 LUFS.

Astuce de calage : `ffmpeg -i l04.mp3 -af silencedetect=n=-38dB:d=0.12 -f null -` donne les pauses d'une phrase,
pour faire tomber les images et les sous-titres pile sur les mots.

## La chaîne complète (vidéo WATW, décembre 2026)

1. Script : 3 versions écrites en parallèle, 2 jurys, fusion, puis vérification des faits (dates, pays, chiffres).
2. Images : chaque plan clé de la vidéo d'origine redessiné façon film d'animation (Higgsfield, Nano Banana Pro,
   en joignant la photo d'origine), pour garder l'anonymat des jeunes ; quelques plans animés (Seedance), découpés
   en images JPG dans `img/seq/`.
3. Voix : narrateur IA en français (vidIQ, voix « Nicolas »), une phrase par fichier. Pour un dialogue, faire lire la
   phrase par le narrateur puis changer le timbre (vidIQ `change_voice`) : l'accent français reste.
4. Bruitages : bibliothèque Epidemic (recherche par Higgsfield), coupés court avec ffmpeg.
5. Plan (`plans/xxx.js`), images de contrôle (`images.cjs`), rendu (`rendu.cjs`), mixage (`mixage.py`), assemblage ffmpeg.

## Format horizontal YouTube (16:9) — décembre 2026

- `modele-vox-169.html` : même modèle en 1920×1080 (titres en haut à gauche, photo centrée sous le titre, option `x`
  pour placer une photo, `tamponX`). Rendu : `VOX_W=1920 VOX_H=1080 node rendu.cjs "<url>" <dossier>` (idem `images.cjs`).
- Nouveau type de plan `schema` : une fiche blanche avec un dessin SVG (`svg`, repère 1600×760) qui se trace tout seul.
  Classes : `tr` (trait qui se dessine ; `r`, `v`, `b`, `j` = rouge, vert, bleu, jaune), `plein` (forme pleine),
  `text` (titre), `text.m` (écriture à la main rouge), `text.mo` (machine). `data-a="2.5"` = instant d'apparition
  (s après le début du plan) ; `traceD` = durée sur laquelle les traits s'enchaînent ; `entete` = petite ligne en haut.
- `caler.py voix.m4a <n° de bloc> TEXTE-A-LIRE.txt` : donne l'instant de début de chaque phrase d'un bloc, calé sur les
  pauses de la voix (sans transcription automatique). À affiner à l'écoute.
- Exemple : `studio-watw/episodes/hs-luttes-du-monde/montage/ch02-turquie.js` (+ `-sons.json`).

## Format vertical avec le modèle 16:9 (17/12/2026)
`modele-vox-169.html` sait aussi faire du 9:16 : `format: 'vertical'` dans le plan (1080×1920 ; rendu avec
`VOX_W=1080 VOX_H=1920`, valeurs par défaut de `rendu.cjs`). Titres, sous-titres, tampons et plaques sont replacés pour
laisser libres le haut et le bas de l'écran (interface des Shorts / Reels / TikTok). Option `glisse: [x0, x1]` :
panoramique horizontal dans l'image (utile pour parcourir une illustration 16:9 dans un cadre vertical).
Sans `format`, rien ne change (hors-série vérifié au pixel près). Les courts du Studio WATW sont fabriqués par
`studio-watw/modeles/court/court.py`, qui écrit le plan à partir d'une recette.

## Ajouts du 18/12/2026 (épisode 1 du Studio WATW)
- Dans un `schema`, des images : `<image href="file://…png" x y width height data-a="2.5"/>` (fond transparent) ;
  classe `pop` = apparaît en gonflant puis se pose ; classe `chute` = tombe d'en haut et rebondit ; classe `gris` =
  grisée (une médaille pas encore gagnée). Les classes `pop` et `chute` marchent aussi sur `text` et `rect`.
- Dans un `vol`, `icone: 'chemin/vers/image.png'` (et `iconeL`, largeur en px) remplace l'avion : un minibus, un
  ferry… L'image ne tourne pas ; elle se retourne quand le trajet va vers la gauche.
- Dans un `vol` : l'icône s'efface quand l'étiquette d'arrivée apparaît ; `arcBas: true` fait creuser le trajet vers le bas
  (un bateau qui passe par la mer au lieu de survoler la terre).
- `perso` (sur n'importe quel plan) : un personnage détouré posé sur le plan, façon PNGtuber. `{poses: [[image, t], …],
  cote: 'droite'|'gauche', x, bas, h, a, env}` : les poses changent aux temps t (en s depuis le début du plan) avec un
  petit écrasement-étirement ; contour blanc d'autocollant et ombre ; entrée par le bas qui rebondit ; `env` = volume de
  la voix à 30 i/s (0 à 1) pour un léger rebond quand il parle ; respiration et balancement. Utilisé pour l'avatar de
  Coco (Studio WATW), qu'on ne fait plus parler après sa première phrase.
