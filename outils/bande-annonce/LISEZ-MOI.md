# Bande-annonce et Reel « Quoi de neuf » (audit premium 14A, 14C, 13/12/2026)

Deux vidéos verticales 9:16 (1080 × 1920, 30 images/s) pour Instagram et TikTok, montées à partir du vrai jeu :
- `bande` : la bande-annonce de 30 s (musique du combat, 129 temps par minute) ;
- `reel` : le « Quoi de neuf » de 15 s d'une mise à jour (musique du monde, 99 temps par minute).

Les vidéos ne vont **jamais** dans le dépôt : elles se donnent à Corentin en fichier. Le dossier de travail
(`BANDE`, par défaut `/tmp/wbc-bande`) garde les photos, les titres et les vidéos produites.

## Les étapes

1. **L'aperçu du jeu** : `node outils/apercu-jeu/construire.mjs`, puis
   `mkdir -p outils/apercu-jeu/dist/ui/videos && cp public/ui/videos/*.mp4 outils/apercu-jeu/dist/ui/videos/`
   (les films ne sont pas dans les paquets d'images), puis `python3 -m http.server 5288 -d outils/apercu-jeu/dist`.
2. **Les photos** : `BANDE=… node outils/bande-annonce/captures.mjs` (monde de jour avec et sans interface, combat BD,
   booster truqué vers une légendaire). Regarder les photos avant de monter.
3. **Les titres** : `BANDE=… node outils/bande-annonce/titres.mjs`. Les textes sont dans `titres.json`
   (`[nom, ruban, pastille, "fin" pour la carte de fin]`) : ruban orange et pastille émail sertie d'or du guide de style,
   police Roboto Condensed du jeu. Le texte est toujours écrit par le code, jamais dans une image.
4. **L'image** : `BANDE=… python3 outils/bande-annonce/monter.py bande` (ou `reel`), 2 à 3 minutes.
   Le plan est dans `plan-bande.json` / `plan-reel.json` : chaque plan dure un nombre de **temps** de la musique
   (`temps`, `premier` : mesurés sur la musique), donc les coupes tombent sur le rythme. Types de plan :
   - `plein` : une photo plein écran qui descend, monte ou avance (`mouv` : `bas`, `haut`, `zoom`) ;
   - `telephone` : une photo du jeu dans un cadre d'or, sur l'émail et les rayons qui tournent ;
   - `clip` : un film vertical plein écran (`intro`, `fete` ; `large` pour un film un peu plus étroit) ;
   - `bande` : un film en largeur (gros plans) au milieu, bordé d'or ;
   - `fin` : l'émail et les rayons seuls (la carte de fin est un titre `fin`).
   Options : `titres` (un ou plusieurs, ils apparaissent en rebondissant), `flash` (éclair blanc à la coupe),
   `debut` et `vitesse` pour les films.
5. **Le son** : `BANDE=… python3 outils/bande-annonce/mixer.py bande` : la musique du jeu (fondu de fin) et les
   bruitages du jeu posés au début des plans choisis (point marqué, booster, légendaire, victoire). Résultat :
   `$BANDE/bande-wbc.mp4` (environ 18 Mo) ou `$BANDE/reel-wbc.mp4` (environ 8 Mo).

## Les films

Par défaut, les films viennent du jeu (`public/ui/videos/`, 640 px, plus petits). Pour une meilleure image, donner
les films Higgsfield d'origine (1280 × 704 et 720 × 1280) dans un dossier `BRUTS`, nommés `brut-<nom>.mp4`
(`brut-intro`, `brut-fete`, `brut-german_suplex`…). On peut les retélécharger depuis l'historique Higgsfield.

## Pour un nouveau Reel « Quoi de neuf »

Changer les titres `q-…` de `titres.json` et les plans de `plan-reel.json` (une photo ou un film par nouveauté),
refaire les étapes 2 à 5. Tant que la mise à jour n'est pas publiée, la carte de fin dit « Bientôt dans le jeu ».
