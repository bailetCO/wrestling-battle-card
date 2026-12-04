# Sofiane : cartes de Noël refaites dans le thème du groupe Rouge (03/12/2026)

Sofiane (lutteur connu, mention « Lutteur », groupe maillot rouge dévoilé le 8 décembre) avait ses 2 images
dans une salle décorée pour Noël. Corentin (03/12/2026) : on les refait dans le **thème de carte du groupe
Rouge**, la lutte sur sable à La Réunion 🇷🇪 (`GROUPES_NOEL`, `PROMPTS_CREATEURS_NOEL.md`).
Son style de jeu (modèle : Légendaire d'Azerbaïdjan) est fait d'attaques aux jambes : la double jambe lui va.

**À joindre** : ses 2 images de Noël actuelles (`public/createurs/sofiane/noel/legendaire.webp` et
`champion.webp`, envoyées par Claude) pour garder la même personne et le même rendu. Ses photos restent
chez Corentin, jamais dans le dépôt.

Coller d'abord les **consignes communes** de `direction-artistique/noel/PROMPTS_CREATEURS_NOEL.md`, puis :

```
Nouvelle version des 2 cartes de Noël de SOFIANE (ses 2 images actuelles sont jointes) : garde EXACTEMENT la même personne (visage, barbe, coupe, carrure, couleur de peau) et le même rendu, le même maillot de lutte ROUGE uni à liseré blanc et le bonnet de père Noël. Seul le DÉCOR change : on quitte la salle pour LA RÉUNION.

Décor commun (thème du groupe) : lutte sur sable à La Réunion, plage de sable clair au bord d'un lagon turquoise, cocotiers décorés de guirlandes lumineuses et de boules de Noël rouges et or, montagnes vertes de l'île au loin, lumière chaude de fin d'après-midi, quelques cadeaux emballés posés dans le sable. Aucun texte, aucun logo.

Image 1, niveau LÉGENDAIRE (vertical 1024 × 1536, pleine carte) : une plateforme de lutte en bois flottant sur le lagon, à quelques mètres de la plage. Sofiane réussit une attaque DOUBLE JAMBES explosive : il a ceinturé les deux jambes de son adversaire (maillot bleu, visage peu visible) et le soulève pour le projeter dans l'eau turquoise, grande gerbe d'eau, gouttes dans la lumière, public sur la plage et les cocotiers en fond. Le visage de Sofiane, concentré et puissant, reste bien visible dans la moitié haute de l'image.

Image 2, niveau CHAMPION DU MONDE (vertical 1024 × 1536, pleine carte) : même personne, même tenue, debout sur le sable de la plage au coucher du soleil, il célèbre sa victoire le poing levé, médaille d'or au cou, cri de joie ; derrière lui, le lagon et la plateforme, l'adversaire qui remonte trempé, des confettis dorés et des pétales de fleurs, cocotiers illuminés, foule en fête sur la plage.

Image 3, PRÉSENTATION (horizontal 1536 × 1024) : même personne, même tenue, buste de face, sourire, regard vers nous, fond flou de la plage de Noël réunionnaise.
```

Après la génération : envoyer les 3 images à Claude, qui remplace `legendaire.webp`, `champion.webp`,
`presentation-mini.webp` et `visage.webp` dans `public/createurs/sofiane/noel/`.
