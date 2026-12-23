# Tapis Libre sur l'iPhone de Corentin, animation des lutteurs allumée, version 0.137.19 (23/12/2026)

Même séquence de 90 s que le midi (`…/test/?mesure&anim=couches`, Safari), collée par Corentin dans la discussion. Un seul passage
de chaque côté, sur deux versions différentes (0.137.17 et 0.137.19). Texte brut : `passage-1.txt`.

| | Sans l'animation (0.137.17, midi) | Avec l'animation (0.137.19) |
|---|---|---|
| Images par seconde | 59,9 | 60 |
| Pire image des 90 s | 59 ms | 37 ms |
| Garde, pire image | 34 ms | 29 ms |
| 95 % des images sous | 17,5 ms | 19,5 ms |
| Images en retard d'une image d'écran | 0,5 % | 0,2 % |
| Calcul 3D par image | 2,11 ms | 2,39 ms (dont 0,34 ms pour l'animation des deux lutteurs) |
| Ralenti du combat | 0 ms | 0 ms |

À retenir : sur cet iPhone, l'animation ne coûte pas de fluidité visible. Elle n'a pas encore été essayée dans un vrai combat.

Essai Tokyo, le même jour (page d'essai, capture de Corentin) : nouveau style, finesse 2, 59 images/s en moyenne, 56 dans les pires
moments, 168 762 triangles, 62 appels de dessin, image de 804×1516 points. Sa réponse : « Fluide ».
