# Lots de prompts à générer

Un lot regroupe les prompts d'une même demande d'images, dans le format de `construire.py` (page « Pièces à
joindre »), avec deux champs en plus pour une session Claude qui génère les images toute seule :
- `sortie` : où enregistrer l'image générée (dans le dépôt, branche `generations-chrome`) ;
- `joindreAussi` : les images déjà générées du même lot à joindre en plus des `pieces` (ex. planche N1 pour N2).

Ordre : les fiches se génèrent dans l'ordre du fichier. Une image par fiche, une fiche par message ChatGPT.
La session qui génère ne modifie rien d'autre du dépôt et ne fait pas de demande de fusion : la session du jeu
vérifie chaque image, la découpe et l'intègre.

Lots : `nemea-objets.json` (3 planches d'objets Nemea, 06/12/2026).
