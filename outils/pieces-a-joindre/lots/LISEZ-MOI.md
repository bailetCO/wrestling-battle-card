# Lots de prompts à générer

Un lot regroupe les prompts d'une même demande d'images, dans le format de `construire.py` (page « Pièces à
joindre »), avec deux champs en plus pour une session Claude qui génère les images toute seule :
- `sortie` : où enregistrer l'image générée (dans le dépôt, branche `generations-chrome`) ;
- `joindreAussi` : les images déjà générées du même lot à joindre en plus des `pieces` (ex. planche N1 pour N2).

Ordre : les fiches se génèrent dans l'ordre du fichier. Une image par fiche, une fiche par message ChatGPT.
La session qui génère ne modifie rien d'autre du dépôt et ne fait pas de demande de fusion : la session du jeu
vérifie chaque image, la découpe et l'intègre.

Lots : `nemea-objets.json` (3 planches d'objets Nemea, 06/12/2026).
- `monde-ouvert-archipel.json` (07/12/2026) : le monde ouvert de WBC, 8 images verticales 1024 × 1536 : l'archipel entier
  (image de référence, à faire en premier), puis les 7 îles, chacune avec l'archipel joint. Page des prompts
  https://claude.ai/artifact/K7bd9Sv5ESjPeJBZCTc27d ; page de validation https://claude.ai/artifact/4BC15hMpsbjbH97PVFbfU1.
  Sorties : `generations/monde-ouvert/<id>.png`. Mode d'emploi complet : `generations/monde-ouvert/MISSION.md`.
