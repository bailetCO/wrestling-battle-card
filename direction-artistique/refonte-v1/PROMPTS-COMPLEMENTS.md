# Prompts ChatGPT : images complémentaires de la refonte (29/11/2026)

À chaque prompt, coller d'abord la **fiche de style** de `fiche-de-style-et-prompts.md` (bloc « FICHE DE STYLE — Wrestling Battle Card »). Une image par message. Envoyer ensuite les images validées à Claude (PNG, taille d'origine) : il les découpe, les compresse en WebP et les branche dans le jeu.

---

## 1. Styles de carte du Champion du Monde : tampons et éléments de style

Le cadre Champion du Monde reste le même (`public/ui/cadres/champion.webp`). Chaque style débloqué par les étoiles ajoute **deux images posées par-dessus la carte** :
- un **tampon** (sceau rond) posé en bas à droite de l'illustration ;
- un **élément de style** : un ornement qui habille les deux coins du haut du cadre.

Les 4 styles à débloquer : Or massif, Nuit étoilée, Couleurs de la nation, Panthéon. (Le style 0, « Ceinture », est le cadre de base, sans ajout.)

### Prompt 1a : un tampon (à répéter pour chaque style)
```
[coller la fiche de style]
Crée UNIQUEMENT un tampon (sceau rond) pour une carte à collectionner, vu de face, PNG 600 × 600 px, fond transparent.
Forme : disque épais en relief, bord cranté, lisible même en tout petit (il sera affiché à 60 px de large).
Matière et motif : [MATIÈRE DU STYLE].
Au centre, un symbole simple : [SYMBOLE DU STYLE].
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel, aucun anneau olympique.
```

### Prompt 1b : l'élément de style (à répéter pour chaque style)
```
[coller la fiche de style]
Crée UNIQUEMENT deux ornements de coin (coin haut gauche et coin haut droit, symétriques) à poser sur le cadre d'une carte à collectionner au format portrait 5:7, PNG 1060 × 1484 px, fond transparent : tout le reste de l'image doit être transparent, seuls les deux coins du haut sont dessinés (environ 220 × 220 px chacun).
Les ornements suivent la courbe d'un cadre épais rouge et or façon ceinture de champion.
Matière et motif : [MATIÈRE DU STYLE].
Aucun texte, aucune lettre, aucun chiffre, aucun logo réel.
```

| Style | [MATIÈRE DU STYLE] | [SYMBOLE DU STYLE] |
|---|---|---|
| Or massif | or massif poli, reflets chauds, ciselures fines | une couronne de laurier |
| Nuit étoilée | métal bleu nuit presque noir, petites étoiles argentées, léger halo violet | une étoile filante |
| Couleurs de la nation | émail coloré bordé d'or (couleurs laissées neutres : rouge, blanc et bleu sombres, Claude les teintera en code selon la nation) | deux lutteurs stylisés en silhouette, face à face |
| Panthéon | marbre blanc veiné d'or, colonnes antiques stylisées | une colonne grecque surmontée d'une flamme |

Fichiers attendus (8 images) : `tampon-or.png`, `tampon-nuit.png`, `tampon-nation.png`, `tampon-pantheon.png`, `coins-or.png`, `coins-nuit.png`, `coins-nation.png`, `coins-pantheon.png`.

---

## 2. Icône « Carrière » pour l'accueil

Sur l'accueil, la Carrière a maintenant son bouton rond, comme la Saison sportive. En attendant, il utilise l'icône de la ceinture de champion (`ceinture.webp`). Une icône dédiée serait plus claire :

```
[coller la fiche de style]
Crée UNIQUEMENT une icône de jeu mobile en volume, PNG 512 × 512 px, fond transparent, même style que des icônes de médaille, de coupe et de cadeau en relief (formes épaisses, contour sombre, ombre franche).
Sujet : un globe terrestre stylisé sur lequel est plantée une petite rangée de fanions colorés (sans drapeaux réels reconnaissables), avec une ceinture de champion rouge et or enroulée à sa base : l'idée du tour du monde des nations.
Lisible même en tout petit (affichée à 44 px). Aucun texte, aucune lettre, aucun chiffre, aucun logo réel.
```
Fichier attendu : `carriere.png`.

---

## 3. L'arbitre qui lance la période

En combat, le début de chaque période montre encore un arbitre dessiné en code. Il faut une image peinte dans le même style que `public/ui/arbitre/rouge.webp` et `bleu.webp` (même arbitre, même maillot rayé noir et blanc).

```
[coller la fiche de style]
Crée UNIQUEMENT un personnage : l'arbitre de lutte olympique déjà dessiné (maillot rayé noir et blanc, pantalon noir, chaussures noires, manchette rouge au poignet gauche et manchette bleue au poignet droit), vu de face, en pied, PNG 600 × 1050 px, fond transparent.
Pose : il lance la période. Il a un sifflet aux lèvres, le bras droit tendu vers l'avant, paume ouverte vers le bas, comme pour donner le départ entre deux lutteurs, l'autre bras le long du corps. Expression concentrée.
Rendu semi-réaliste peint, lumière de projecteur venant du haut, ombre douce sous les pieds.
Aucun lutteur, aucun texte, aucun logo, aucune marque.
```
Fichier attendu : `arbitre-depart.png`.
