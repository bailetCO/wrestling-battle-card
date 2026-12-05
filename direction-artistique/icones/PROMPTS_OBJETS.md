# Icônes des objets de lutteur (mise à jour « Objets », 05/12/2026)

Plan validé par Corentin le 05/12/2026. En attendant ces images, le jeu utilise des **icônes provisoires**
dessinées par Claude (formes simples : `public/ui/icones/objet-*.webp`). Dès que les vraies arrivent, Claude
les découpe, les réduit (128 × 128 px, fond transparent) et les met à la place, sous les mêmes noms.

## Mode d'emploi
- Coller la **fiche de style** de `direction-artistique/icones/PROMPTS_ICONES.md` au début du prompt, à la
  place de `[coller la fiche de style]`.
- **Une planche par message** dans ChatGPT. Joindre les images de référence indiquées (fichiers du jeu).
- Fond **gris uni #808080** (Claude découpe chaque objet sur fond transparent).
- Le niveau (I, II, III) est **écrit par le jeu** dans une pastille dorée : aucune lettre, aucun chiffre dans
  l'image. Une seule image par sorte d'objet (et par famille pour les maillots), pour les 3 niveaux.
- Envoyer les images validées à Claude en PNG taille d'origine (ou Drive, dossier `12_Integration_Claude`).

---

## O1. Planche des 9 objets de lutteur
- **Où** : fiche d'une carte (Collection), onglet « Objets », pastilles sur les cartes, stand du Marché de Noël,
  fenêtre « Nouvel objet ! ». Affichées de 24 à 48 px : silhouettes simples et très lisibles.
- **Fichiers** (après découpe) : `public/ui/icones/objet-maillot-attaque.webp`, `objet-maillot-defense.webp`,
  `objet-maillot-contre.webp`, `objet-maillot-feinte.webp`, `objet-ecouteurs.webp`, `objet-casque.webp`,
  `objet-corde.webp`, `objet-poids.webp`, `objet-serviette.webp`.
- **Joindre** : `public/ui/icones/buff-2.webp` et `public/ui/icones/jeton-noel.webp` (pour le rendu).
```
[coller la fiche de style]
Crée une planche 1536 × 1536 px de 9 objets de jeu mobile, en 3 rangées de 3 cases de 512 × 512 px, un objet centré par case avec une marge d'environ 70 px, fond gris neutre uni #808080, aucune bordure de case dessinée.
Style commun : objets de vestiaire de lutte olympique en volume, même famille que les images jointes, gros contour sombre (#0b1020), matières franches (tissu technique brillant, plastique, métal, caoutchouc), biseaux, ombre franche, lumière venant d'en haut à gauche, vue de trois quarts, très lisibles en petit (affichés à 24 px). Chaque objet a une silhouette différente.
Dans l'ordre, de gauche à droite et de haut en bas :
1. MAILLOT ATTAQUE : maillot de lutte (singlet) posé à plat, orange vif (#ff8a5c), bandes latérales blanches, petite flamme stylisée sur la poitrine.
2. MAILLOT DÉFENSE : le même maillot, vert (#7fd18b), bandes latérales blanches, petit bouclier stylisé sur la poitrine.
3. MAILLOT CONTRE : le même maillot, violet (#c79bff), bandes latérales blanches, petites flèches qui tournent stylisées sur la poitrine.
4. MAILLOT FEINTE : le même maillot, jaune (#ffd166), bandes latérales blanches, petit éclair stylisé sur la poitrine.
5. ÉCOUTEURS : paire d'écouteurs sans fil de sport orange (#F2A33A) avec leur petit boîtier ouvert, petites ondes sonores stylisées.
6. CASQUE : casque audio d'athlète arceau doré (#E8B64C), coussinets rouges (#E5394A), posé de trois quarts.
7. CORDE À SAUTER : corde à sauter enroulée, poignées rouges (#E5394A), câble gris acier, légère trace de vitesse.
8. POIDS LESTÉ : bracelet lesté de cheville bleu tapis (#17396F) à sangle et boucle dorée, aspect lourd.
9. SERVIETTE MOUILLÉE : serviette éponge bleu ciel pliée, quelques gouttes d'eau qui tombent, aspect frais.
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel, aucune marque.
```

## O2. (Facultatif) Bannière du stand « Objets » au Marché de Noël
- **Où** : ligne « Objets de lutteur » du Marché de Noël (Boutique). Aujourd'hui : l'icône du maillot Attaque.
- **Fichier** : `public/ui/noel/stand-objets.webp`, 512 × 512 px.
- **Joindre** : `public/ui/fonds/evenement-noel.webp`, `public/ui/noel/serie-noel.webp`.
```
[coller la fiche de style]
Crée une illustration carrée 1024 × 1024 px pour un jeu mobile : un petit stand en bois du Marché de Noël WBC, toit enneigé, guirlande lumineuse, avec sur son comptoir des maillots de lutte de quatre couleurs (orange, vert, violet, jaune) pliés, un casque audio doré, une corde à sauter rouge et une serviette bleu ciel. Même univers et même rendu que les images jointes, gros contours sombres, lumière chaude du marché, fond nuit bleu (#061127) avec quelques flocons. Aucun texte, aucune lettre, aucun chiffre, aucun logo réel, aucun personnage.
```
