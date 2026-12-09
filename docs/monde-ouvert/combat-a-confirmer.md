# Refonte du combat : les choix à confirmer par Corentin

La refonte du combat (liste de Corentin du 9 décembre 2026, `combat-changements-2026-12-09.md`) a été codée
pendant la nuit du 9 au 10 décembre. Quand une règle pouvait se lire de deux façons, le choix le plus logique a
été pris (consigne de Corentin) et noté ici. **Rien n'est figé** : chaque ligne se change en un chiffre ou
quelques lignes, avec son test (`tests/refonte-combat.test.ts`).

**Relu avec Corentin le 10 décembre (QCM)** — confirmés tels quels : lignes 2, 3, 9, 12, 25, 28. Changés par lui :
ligne 15 (2e fuite : le fuyard perd 1 point, jamais sous 0), ligne 20 (le combo vaut 8 points, toujours fin de
période), ligne 22 (la perte double jusqu'à 8 : 2, 4, 8, 8…). Les autres lignes restent à relire.

## Actions

1. **Ceinture arrière (5 points pour 7)** : elle n'est pas une « grosse attaque ». Les grosses attaques restent
   la liste nommée : 1 jambe 2 jambe et German suplex (3 d'endurance perdus si bloquées, 15 % si contrées).
2. **Ceinture arrière, « l'adversaire ne peut pas utiliser son contre »** : toute la famille contre est bloquée
   au tour suivant (Contre, Relance, Raffut), pas seulement l'action « Contre ».
3. **Tombé 1/10 (Ceinture arrière) et 3/10 (German suplex)** : cette chance remplace la chance habituelle
   (celle qui dépend de l'endurance) ; ensuite le pile ou face reste, comme pour tout tombé.
4. **Parade, 1 point** : elle marque dès qu'elle passe son tirage de précision, même battue par une feinte ou un
   contre. Exceptions : deux défenses face à face (il ne se passe rien) et une Fuite adverse (qui évite tout).
5. **Sprawl, 4 points « sur une Double jambe ou combos »** : « combos » = l'attaque adverse qui terminait un
   combo. Dans les deux cas il coûte 2 d'endurance de plus.
6. **Contre réussi** : il bloque « Contre » et « Relance » au tour suivant, pas le Raffut (la liste disait
   « contre ou relance »).
7. **Esquive** : elle bloque Défense et Parade seulement quand elle a évité une attaque.
8. **Relance spéciale** : 3 points à coup sûr quand il n'y a aucune attaque à renvoyer (face à une défense, une
   feinte, un contre).
9. **Raffut** : les deux tirages (4/10 passer dans le dos, 1/10 prochaine attaque adverse ratée) se font sur
   toute attaque contrée, pas seulement sur les attaques aux jambes.
10. **Bras roulé, adversaire « dans le rouge »** : rouge = la zone rouge de sa barre (moins d'un tiers).
11. **Changement de niveau** : la Vision de jeu est donnée à chaque réussite, à coup sûr.

## Tricotage et Fuite stratégique (pour tous les lutteurs)

12. **Tricotage** : c'est une feinte complète (bonus de feinte, effets d'une feinte sur une défense). Après la
    1re réussite, chaque réussite d'affilée marque 1 point (2e, 3e, 4e…), use le tricoteur (2, puis 5, puis 10,
    puis 10…) et augmente son coût de 1 jusqu'à la fin de la période.
13. **Sortie de zone après un Tricotage** : elle coûte 1 de moins par Tricotage réussi d'affilée (jusqu'à 0).
    Tricotage raté : elle revient à son coût normal (3).
14. **Fuite stratégique** : elle n'a pas de famille (elle ne gagne ni ne perd contre rien), elle évite tout, même
    une action spéciale. Elle compte comme un tour sans attaque pour la passivité.
15. **Fuite, « perd 1 point »** à la 2e de la période : ~~l'adversaire marque 1 point~~ → **le fuyard perd
    1 point** (son score ne descend pas sous 0). Choix de Corentin, 10/12.
16. **Fuite, 4e de la période** : en combat à une seule période (combat rapide, durée infinie), la période
    perdue est le combat perdu.
17. **L'ordinateur ne fuit jamais** (ni en combat, ni en automatique). Il tricote.
18. **Lutte** : quand il ne reste que la Fuite à jouer (plus assez d'endurance), la Lutte s'ouvre, et la Fuite
    reste possible.

## Combos

19. **Noms des nouveaux combos** : « Feinte puis Simple jambe », « Bras roulé puis 1 jambe 2 jambe »,
    « Changement de niveau puis Double jambe », « Parade puis Tour de hanche », « Double sortie de zone »,
    « Tricotage ». À renommer si tu as mieux.
20. **Bras roulé puis 1 jambe 2 jambe** : **8 points** (Corentin, 10/12 ; 10 dans sa liste). Le combo vaut ses points en tout (pas 10 en plus des 4 de l'attaque),
    et la période se termine tout de suite. En durée infinie (pas de période) : seulement les 10 points.
21. **Esquive et relance** : le rabais (attaque à −1) vaut pour le tour suivant seulement.
22. **Changement de niveau puis Double jambe** : la perte double à chaque fois dans le même combat
    (2, 4, 8), **plafonnée à 8** (Corentin, 10/12).
23. **Parade puis Tour de hanche** : l'adversaire garde aussi le Tricotage (une feinte) et la Fuite.
24. **Feinte puis Simple jambe** : seulement après l'action « Feinte » (pas après un Matraquage ou un
    Changement de niveau).

## Règles générales

25. **Tombé automatique à 0 d'endurance** (3 tours à 0) : remplacé par la règle des 4 Luttes d'affilée
    (l'adversaire peut tenter le tombé). Il est gardé en durée infinie, où il sert à finir le combat.
26. **Attaque spéciale qui perce** : chance = (100 + endurance) ÷ 200 (la « précision » affichée sur la barre).
27. **Action spéciale réussie** : c'est l'action du tour suivant, quelle qu'elle soit, qui coûte la moitié.
28. **Format Enchaînement** : une action bloquée ne l'est qu'à la 1re place de la séquence quand on la compose ;
    si une action de la séquence devient bloquée en cours de route, elle est remplacée par une Lutte (comme une
    action qu'on ne peut plus payer).
29. **Événement « Double sortie de zone »** : l'adversaire « averti passif » = 1 point pour toi ; son compteur de
    passivité n'est pas touché.

## Ce qui a bougé autour des règles

30. **Ordinateur fort** : il connaît les nouvelles règles. Il lit moins fort tes habitudes (poids 0,5 au lieu de
    2) et tient davantage aux feintes : c'était nécessaire pour qu'il reste nettement meilleur que le hasard
    (71 % de victoires contre le hasard ; 80 % avant la refonte, 63 % juste après sans réglage).
31. **Personnage** : quand sa carte n'a pas de contre, il reçoit maintenant la Relance (5) au lieu du Contre
    (6), puisque la règle donne « l'action la moins chère de la famille ».
32. **Tutoriel du format Enchaînement** : le combo montré devient « Feinte puis Simple jambe » (avec la Ceinture
    arrière à 5 points, l'ancien combo finissait le combat dès la 1re séquence).
33. **Illustration « PROJECTION ! »** : gardée pour le German suplex ; la Ceinture arrière (5 points) reste une
    « AMENÉE ! ».
34. **Combat en ligne et serveur** : le Tricotage et la Fuite sont ajoutés à la fin de la liste des actions (le
    code des actions en ligne ne bouge pas). Deux joueurs doivent avoir la même version pour s'affronter : à la
    publication, tout le monde passe aux nouvelles règles en même temps.
35. **Équilibrage** : les endurances des 120 lutteurs et des Champions du Monde ont été recalées par simulation
    (tableau avant/après dans le bilan). Les défis du jour de la liste de Claude ont été recalés aussi (détail : `combat-equilibrage-2026-12-10.md`).
