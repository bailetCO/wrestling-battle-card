# Système de combat : les changements demandés par Corentin (9 décembre 2026)

Texte copié depuis la page « Système de combat » (https://claude.ai/artifact/8QhKwYNKP5nMpCCTSTvZLP, bouton
« Copier mes changements »), tel que Corentin l'a collé dans la discussion. **Rien n'est encore codé** : chaque
changement doit être relu, les points ambigus tranchés par QCM, puis codé règle par règle avec ses tests
(et une passe d'équilibrage, skill /equilibrage).

## Actions

- **Attaque** : baisse de 1 l'endurance adverse. (nouveau)
- **Simple jambe** :
  - Le Matraquage adverse n'est pas disponible pour l'adversaire à son prochain choix d'action à jouer (réapparaît au
    tour suivant, sauf s'il se prend une deuxième attaque Simple jambe). (nouveau)
  - Attaque aux jambes : une Cravate réussie contre elle fait perdre 5 d'endurance en plus.
  - Retiré : « Le Matraquage adverse ne baisse pas sa précision. »
- **Ceinture arrière** : attaque, coût 7, points 5 (avant : coût 6, points 4).
  - L'adversaire ne peut pas utiliser son contre à sa prochaine action. (nouveau)
  - Tentative de tombé 1/10. (nouveau)
- **Bras roulé (bras à la volée)** : si l'adversaire a son endurance dans le rouge, peut marquer 2 points
  supplémentaires (chance 2/3). (nouveau)
- **Grande projection → renommée « 1 jambe 2 jambe »** : attaque, coût 8, points 4 (avant : 8, 5).
  - Grosse attaque (5 points) : bloquée par une défense, l'attaquant perd 3 d'endurance de plus.
  - Contrée : déséquilibre de 15 % d'endurance (au lieu de 5 ou 10 %).
  - Si l'adversaire feinte : plus 2 points, enchaînement au sol. (nouveau)
- **German suplex** :
  - Grosse attaque (5 points) : bloquée par une défense, l'attaquant perd 3 d'endurance de plus (le blocage de la
    défense marche si son endurance est supérieure à celle de l'attaquant). (changé)
  - Contrée : déséquilibre de 15 % d'endurance (au lieu de 5 ou 10 %).
  - Tentative de tombé 3/10. (nouveau)
- **Bras tiré → renommé « Tirade de bras »**.
- **Sortie de zone** :
  - Un contre (non spécial) ne la prend qu'1 fois sur 2.
  - Si le tricotage a réussi au tour d'avant, son coût diminue de 1 (jusqu'à 0 max) ; si le tricotage échoue, la
    chaîne casse et son coût passe à 3. L'endurance de celui qui fait le tricotage diminue à chaque réussite
    (-2 / -5 / -10). (nouveau)
- **Tour de hanche** :
  - Ne rate jamais si le lutteur a plus de force que l'adversaire.
  - Étourdit l'adversaire (l'adversaire perd 3 d'endurance). (nouveau)
- **Parade** : défense, coût 3, points 1 (avant : points 0).
- **Esquive** :
  - Ne fait pas récupérer d'endurance.
  - Une attaque esquivée donne la Vision de jeu 1 fois sur 2.
  - L'adversaire ne peut pas faire de parade ou de défense classique au prochain tour. (nouveau)
- **Sprawl** :
  - Marque 2 points quand il stoppe une attaque ; 4 points sur une Double jambe ou combos (mais perd 2
    d'endurance). (changé)
  - Réussi : rend 5 % d'endurance sous la moitié de la barre, 10 % au-dessus.
- **Contre** :
  - Seule la précision compte : réussi, il prend l'attaque et renvoie ses points.
  - L'attaquant contré subit un déséquilibre (5, 10 ou 15 % d'endurance).
  - L'adversaire ne peut pas faire de contre ou relance au prochain tour. (nouveau)
- **Relance** : contre, coût 5 (avant : 6), points « renvoi ÷ 2 ».
  - Face à une défense : marque 2 points.
  - Face à une attaque : ne renvoie que la moitié des points (arrondie au-dessus).
  - La Relance spéciale renvoie tout. Et marque 3 points (2 points d'amenée au sol puis 1 point de sortie) à coup sûr
    si l'adversaire n'a aucun point à renvoyer. (changé)
- **Cravate → renommée « Raffut »** :
  - Réussie sur une attaque aux jambes (Simple ou Double jambe) : 5 d'endurance en moins pour l'attaquant.
  - Possibilité de passer dans le dos et marquer 2 points : 4/10. (nouveau)
  - L'adversaire échoue sa prochaine attaque : chance 1/10. (nouveau)
- **Matraquage** :
  - Baisse de 5 points la chance de réussite des attaques de l'adversaire pendant 2 tours.
  - Fait perdre 5 % d'endurance à l'adversaire.
  - Réussi : bonus de feinte (+2 points sur la prochaine attaque ou le prochain contre, durant 2 tours). (changé)
  - L'emporte face au tricotage. (nouveau)
- **Changement de niveau** :
  - Pas de bonus de +2 points.
  - L'attaque du tour suivant ne peut pas être contrée (sauf par un contre spécial).
  - Donne la Vision de jeu. (nouveau)
- **Lutte (à bout de forces)** :
  - Seule action possible à 0 d'endurance : 3 chances sur 10 de marquer 1 (70 %) ou 2 (30 %) points. (changé ; avant :
    1 chance sur 10)
  - Si exécutée 4 tours d'affilée, l'adversaire peut nous faire tomber. (nouveau)
- **AJOUTER : Fuite stratégique** (famille : attaque ; coût et points non remplis) :
  - Utilisée 2 fois : perd 1 point.
  - Utilisée 4 fois (avertissement de l'arbitre à la 3e fois) : période perdue.
  - Utilisée 8 fois dans le combat : match perdu.

## Combos

- **Passage dans le dos → renommé « Passage arrière amenée au sol »**.
- **Esquive et contre → renommé « Esquive et relance »** : +2 points ; l'attaque suivante coûte un de moins. (nouveau)
- **Bras roulé → Grande projection** : fin de la période, l'adversaire marque 10 points grâce au combo. (nouveau)
- **Changement de niveau → Double jambe** : fatigue l'adversaire, -2 d'endurance (de base), puis à chaque combo
  Changement de niveau → Double jambe validé, la valeur de l'endurance qui baisse double. (nouveau)
- **Parade → Tour de hanche** : l'adversaire, au prochain tour, ne peut choisir que défense ou feinte. (nouveau)
- **Feinte → Simple jambe** : +1 point de combo. (nouveau)
- **Sortie de zone → Sortie de zone** : adversaire averti passif, tu gagnes 1 point. (nouveau)

## Duels

- **Attaque contre feinte** : l'attaque l'emporte. Si l'attaque rate, la feinte est validée et elle compte comme
  valide pour le combo. (changé ; avant : même si l'attaque rate, la feinte est dissipée, aucun effet, ratée pour le combo)
- **Défense contre attaque** : la défense l'emporte. « À vérifier les conditions de l'attaque. » (note de Corentin)
- **Même famille** :
  - Le lutteur « plus frais » (plus d'endurance) gagne ; sinon personne ne marque. (changé ; avant : au moins 2 fois
    plus d'endurance)
  - Deux défenses : il ne se passe jamais rien. L'arbitre fait signe de lutter. (changé)
  - L'action qui termine un combo et l'attaque spéciale sont prioritaires : elles ne sont pas bloquées par la même famille.
  - Deux priorités : la meilleure chance de réussite l'emporte, puis le plus fort.

## Action spéciale

- **Règles communes** :
  - Disponible à partir du 2e tour, 3 tours de recharge entre deux utilisations.
  - Coût en 1re période : 1,5 fois le coût de l'action jusqu'au 4e tour, 2 fois ensuite.
  - Coût en 2e période : 1,5 fois si l'endurance dépasse 75 %, sinon 2 fois.
  - 3e période : seulement les 5 premiers tours, pour 2 fois le coût.
  - Une action spéciale réussie réduit de 2 fois le coût d'endurance (max 0) de la prochaine action. (changé ; avant :
    réduit de 0,5 fois le coût de la suivante)
- **Attaque spéciale** :
  - Si elle passe : tentative de tombé (mêmes chances que le combo).
  - Avec plus de force que l'adversaire, elle peut percer une défense ou un contre (sauf spéciaux) : chance =
    précision. (changé ; avant : 1 − force adverse ÷ force de l'attaquant)
- **Contre spécial** :
  - Face à une attaque ou une feinte : gagne toujours, renvoie tous les points et tente le tombé.
  - Face à une défense : agit comme un contre normal, sans tombé. Et marque 2 points d'amenée au sol. (changé)
- **Feinte spéciale** :
  - Si elle passe : l'adversaire glisse au sol, 2 points tout de suite. (précisé)
  - Au tour suivant : +4 points si l'attaque ou le contre joué réussit. (précisé)

## Points à trancher avant de coder (relevés par Claude)

1. **« Tricotage »** : le mot n'existe pas dans le jeu. Est-ce la Sortie de zone jouée plusieurs tours de suite, ou
   une nouvelle action ?
2. **Fuite stratégique** : coût, points, et ce qu'elle fait quand elle réussit (ne sont pas remplis). Les compteurs
   (2, 4, 8 fois) : par période ou sur tout le combat ?
3. **Grande projection renommée « 1 jambe 2 jambe »** avec 4 points : garde-t-elle les règles de « grosse attaque
   (5 points) » ? Et le combo « Bras roulé → Grande projection » garde-t-il son nom ?
4. **Combo Bras roulé → Grande projection : « l'adversaire marque 10 points »** : est-ce bien l'adversaire, ou celui
   qui réussit le combo ? (10 points = presque une supériorité technique.)
5. **German suplex** : « le blocage de la défense marche si son endurance est supérieure à celle de l'attaquant » :
   sinon l'attaque passe ?
6. **Même famille, « plus frais »** : n'importe quel écart d'endurance suffit (1 point de plus) ?
7. **Action spéciale réussie « réduit de 2 fois le coût »** : la prochaine action est gratuite, ou son coût est
   divisé par 2 ?
8. **Raffut (ex-Cravate)** : le nom change partout (cartes, tutoriels, textes de Darius) ?
9. **Lutte (à bout de forces)** : « l'adversaire peut nous faire tomber » au 4e tour : avec quelle chance ?
10. **Défense contre attaque : « à vérifier les conditions de l'attaque »** : que faut-il vérifier ?
11. **Parade à 1 point** : elle marque 1 point à chaque parade réussie ?
12. Les renommages (Tirade de bras, Raffut, Passage arrière amenée au sol, Esquive et relance, 1 jambe 2 jambe)
    touchent les 120 cartes, les tutoriels et les textes : à faire en une fois, avec la consigne des grosses mises à jour.

## Réponses de Corentin aux 12 points (QCM du 9 décembre 2026)

1. **Tricotage** : NOUVELLE ACTION. Famille feinte, coût 2. Réussie deux fois d'affilée : marque 1 point (c'est un
   combo). Quand ce combo a réussi, le coût de l'action augmente de 1 ; il revient à 2 à chaque période.
   (À rapprocher de ce qu'il a écrit sous Sortie de zone et Matraquage : « Matraquage l'emporte face au tricotage » ;
   le texte sous Sortie de zone « si le tricotage a réussi au tour d'avant son coût diminue de 1… si le tricotage
   échoue… coût passe à 3… -2/-5/-10 » reste à relire avec lui : il ne colle pas tout à fait avec cette réponse.)
2. **Fuite stratégique** : évite tout, coût 0, ne marque pas.
3. **Compteurs de la Fuite** : 2 fois (1 point perdu) et 4 fois (période perdue, avertissement à la 3e) se comptent
   par période ; 8 fois (match perdu) sur tout le combat.
4. **Combo Bras roulé → Grande projection** : c'est celui qui réussit le combo qui marque 10 points, et la période
   se termine.
5. **1 jambe 2 jambe (ex-Grande projection)**, 4 points : garde les règles de grosse attaque.
6. **German suplex** : si le défenseur a moins d'endurance que l'attaquant, la défense ne bloque pas, l'attaque passe.
7. **Même famille, « plus frais »** : il faut au moins 10 % d'endurance de plus ; sinon personne ne marque.
8. **Action spéciale réussie** : la prochaine action coûte la moitié.
9. **Nouveaux noms** : partout (cartes, tutoriels, Darius, aides, cahier). Les identifiants internes ne changent pas.
10. **Lutte 4 tours d'affilée** : l'adversaire peut faire tomber avec les mêmes chances qu'un combo.
11. **Parade** : 1 point dès qu'elle réussit, même face à une feinte ou un contre.
12. **Défense contre attaque** : rien à changer (c'était un rappel).

Complément (QCM suivant) — **Tricotage : « les deux ensemble »**. En plus de la nouvelle action : après un Tricotage
réussi, la Sortie de zone coûte 1 de moins (jusqu'à 0) ; raté, la chaîne casse et elle coûte 3 ; celui qui tricote
perd 2, puis 5, puis 10 d'endurance à chaque réussite. **Ordre de travail : les îles d'abord, le combat ensuite, par lots.**
