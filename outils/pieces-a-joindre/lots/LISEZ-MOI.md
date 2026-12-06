# Lots de prompts à générer

Un lot regroupe les prompts d'une même demande d'images, dans le format de `construire.py` (page « Pièces à
joindre »), avec deux champs en plus pour une session Claude qui génère les images toute seule :
- `sortie` (une image) ou `sorties` (plusieurs images, une par niveau : `epique`, `legendaire`, `champion`,
  `presentation`) : où enregistrer chaque image générée (dans le dépôt, branche `generations-chrome`) ;
- `joindreAussi` : les images déjà générées du même lot à joindre en plus des `pieces` (ex. planche N1 pour N2).

Pièces qui commencent par `@page/` (photos de vraies personnes) : **jamais dans le dépôt**. Les prendre sur la page
« Pièces à joindre » du lot (bouton « Copier l'image »), dont le lien est noté ci-dessous.

Ordre : les fiches se génèrent dans l'ordre du fichier. Une image par fiche, une fiche par message ChatGPT.
La session qui génère ne modifie rien d'autre du dépôt et ne fait pas de demande de fusion : la session du jeu
vérifie chaque image, la découpe et l'intègre.

Lots :
- `nemea-objets.json` : 3 planches d'objets Nemea (06/12/2026), page https://claude.ai/artifact/9bAAWgmEQ4xjZNurAL4MLq ;
- `nemea-fondateurs.json` : Marwan et Johnny, fondateurs de Nemea (06/12/2026) : carte Nemea « Fondateur »
  (Épique, Légendaire, Champion du Monde, présentation) et carte Créateur (Champion du Monde), page
  https://claude.ai/artifact/LVG74JshKJ2qvS4ENRBGiP (photos `@page/photo-marwan.png`, `@page/photo-johnny.png`).
