# Cartes Créateur en pleine carte : prompts ChatGPT (05/12/2026)

> **05/12/2026 (0.103.4)** : ✅ intégrées : Tengiz, Resul, Christophe, Quentin, TEAM WARRIOR, Coach David et le badge
> Créateur. **Reste : Malik** (son image actuelle horizontale est encore recadrée).

Corentin, 05/12/2026 : les 8 cartes Créateur (« Champion du Monde », onglet Créateurs) quittent l'ancien cadre
rouge et or (image dans une petite fenêtre) pour le patron des séries (`src/page/carte-serie.ts`) : illustration
sur toute la carte, thème « Creator Collection ». Fait dans le code en 0.101.0.

**En attendant les nouvelles images**, le jeu recadre les images actuelles (horizontales 1152 × 768) dans la carte
verticale : une partie de l'image est coupée (côtés de l'équipe CLOD 974, lutteurs derrière Coach David).
Cocoach a déjà une image verticale (1024 × 1536) : rien à refaire pour lui.

**Quand une image est prête** : la déposer à la place de `public/createurs/<code>/champion.webp` (verticale,
800 × 1120 en webp) ; ajuster son cadrage dans `src/page/illustrations-createurs.ts` si besoin.

| Créateur | Fichier | Image actuelle à joindre |
|---|---|---|
| Tengiz | `public/createurs/tengiz/champion.webp` | la même |
| Resul | `public/createurs/resul/champion.webp` | la même |
| Christophe | `public/createurs/christophe/champion.webp` | la même |
| Quentin | `public/createurs/quentin/champion.webp` | la même |
| Malik | `public/createurs/malik/champion.webp` | la même |
| TEAM WARRIOR | `public/createurs/teamwarrior/champion.webp` | la même |
| Coach David | `public/createurs/coachdavilutte/champion.webp` | la même |
| (badge) | `public/ui/createurs/badge-createur.webp` | `public/ui/classique/badge-wbc.webp` (pour le style) |

## Consignes communes (à coller une seule fois, en premier)
```
Tu vas refaire les cartes CRÉATEUR de Wrestling Battle Card, un jeu mobile de cartes de lutte olympique (direction artistique « Finale olympique en prime time » : nuit #061127, bleu tapis #0E2A5A à #17396F, rouge #E5394A, orange #F2A33A en accent, or #E8B64C). Pour chaque carte, je te joins son illustration actuelle, en format horizontal : tu la refais en format VERTICAL pour qu'elle remplisse toute la carte.
- Garde la MÊME SCÈNE, les MÊMES PERSONNES, parfaitement reconnaissables (visage, coiffure, barbe, carrure, couleur de peau, âge, expression, tenue) et le MÊME RENDU (même style de dessin, mêmes contours, même traitement des couleurs et des ombres). Ne change ni la tenue, ni le décor, ni l'action : recompose seulement l'image en hauteur.
- Format VERTICAL 1024 × 1536, l'illustration remplit TOUTE la carte : visage et haut du corps dans la MOITIÉ HAUTE (tête vers 20 à 35 % de la hauteur), rien d'important dans les 8 % du haut (le nom y est écrit), moitié basse lisible mais sans détail essentiel (les statistiques et les actions s'y affichent), marge de 5 % sur les côtés.
- Anatomie stricte : chaque personne a exactement 1 tête, 2 bras et 2 jambes, aucun membre en trop.
- Aucun texte ajouté, aucun chiffre, aucun cadre, aucun bandeau, aucune signature. Aucune marque, aucun anneau olympique.
```

## Un message par carte (image actuelle jointe)
- **Tengiz** : `Tengiz : même scène (le grand escalier du palais, médaille d'or au cou, veste sur l'épaule), en hauteur : Tengiz en pied, plus grand dans l'image, son visage vers 25 % de la hauteur ; l'escalier et les colonnes remplissent le haut et les côtés.`
- **Resul** : `Resul : même scène (sourire, survêtement bleu, coupe dans la main, médaille), en hauteur : buste et coupe dans la moitié haute, la coupe à côté de son visage, sans la couper.`
- **Christophe** : `Christophe : même scène (bras levé par l'arbitre, regard vers le haut, médaille au cou), en hauteur : son visage vers 30 % de la hauteur, la main levée entière dans le haut de l'image, sans la couper.`
- **Quentin** : `Quentin : même scène (cri de victoire, bras plié, maillot bleu, médaille d'or), en hauteur : visage vers 25 %, le bras levé entier dans l'image.`
- **Malik** : `Malik : même scène (pose de force, maillot bleu, médaille d'or, salle et public derrière), en hauteur : Malik du haut de la tête aux genoux, visage vers 22 %.`
- **TEAM WARRIOR** : `TEAM WARRIOR : même scène (la bannière CLOD 974, le coach bras croisés devant, les jeunes lutteurs et lutteuses en maillot rouge), en hauteur : la bannière en haut (sous les 8 % du haut), le coach au centre, visage vers 35 % ; les jeunes répartis en deux rangées serrées autour de lui, TOUS dans l'image (aucun coupé sur les côtés), en gardant exactement les mêmes personnes.`
- **Coach David** : `Coach David : même scène (il crie et serre le poing au bord du tapis, deux lutteurs au sol et l'arbitre derrière), en hauteur : David au premier plan, visage vers 25 % ; les lutteurs et l'arbitre plus petits, derrière lui dans la moitié haute, entièrement visibles.`

## Badge Créateur (à la place provisoire du logo WBC au centre des cartes)
```
Crée un BADGE rond pour le centre des cartes « Creator Collection » de Wrestling Battle Card, dans le même style que le badge joint (logo WBC rond, contours nets, volume doré). Médaillon rond or (#E8B64C) au bord épais, fond bleu nuit (#0E2A5A) ; au centre, une silhouette de deux lutteurs qui s'affrontent devant un bouton « lecture » (triangle) stylisé, rouge (#E5394A) avec un reflet orange (#F2A33A), pour dire « créateur de vidéos de lutte ». Aucun texte, aucune lettre, aucun chiffre, aucune marque. Fond transparent, format carré 1024 × 1024, le badge centré avec une petite marge.
```
Fichier : `public/ui/createurs/badge-createur.webp` (256 × 256), puis `BADGE_CREATEUR` dans `src/page/carte-serie.ts`.
