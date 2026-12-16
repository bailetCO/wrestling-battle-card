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
- `carte` : le trajet. `etapes:[de, à]` (numéros d'étapes), `zoom`, `centreY`, `dezoom`, `compteur` (nombre de pays affiché), `toutes`.
- `liste` : une fiche tapée à la machine avec un élément barré en rouge. `entete`, `items`, `barre` (l'élément à barrer), `barreA` (quand).
- `carnet` : le carnet rouge, texte écrit à la main peu à peu. `date`, `texte`, `ecritD` (durée d'écriture), `ajout` (texte rouge), `ajoutA`.
- `fin` : la carte de fin. `sur`, `titreFin`, `episode`, `compte`.

Options valables pour tous les plans :

- `titre:['ligne 1', '[surligné]']` et `titreY`, `hlA` (quand le surlignage passe) ;
- `plaque` (étiquette noire) et `plaqueY` ;
- `tampon:['Texte', 'année']`, `tamponA`, `tamponY` ;
- `annot:{x, y, r, txt, a}` : cercle rouge au marqueur et mot écrit à la main, sur l'image.

Astuce : écrire `"DES JEUX ?"` (espace insécable) pour que le « ? » ne parte pas seul à la ligne.

## Rendre la vidéo

```bash
URL="file://$PWD/outils/vox-reel/modele-vox.html?plan=file:///chemin/mon-plan.js"
node outils/vox-reel/images.cjs "$URL" /tmp/verif 0,5,12.5      # vérifier quelques instants
node outils/vox-reel/rendu.cjs  "$URL" /tmp/images              # toutes les images
ffmpeg -framerate 30 -i /tmp/images/%05d.jpg -i mix.wav -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a aac -b:a 192k -shortest video.mp4
```

(Playwright est déjà installé dans les sessions cloud ; sinon lancer avec `NODE_PATH=$(npm root -g)`.)
