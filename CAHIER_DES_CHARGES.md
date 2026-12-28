# Cahier des charges – Wrestling Battle Card

Porteur du projet : Corentin Bailet (Cocoach_Wrestling)

## 1. Concept

Jeu vidéo de cartes à collectionner sur le thème de la lutte olympique, jouable en ligne depuis un navigateur. Les joueurs collectionnent des cartes de lutteurs et s'affrontent dans des combats tactiques où chaque joueur choisit son action en même temps que l'adversaire.

C'est un concept inédit : il existe très peu de jeux de lutte en ligne.

## 2. Public visé

- En priorité : la communauté de Corentin (lutteurs, pratiquants, abonnés Instagram et TikTok).
- Ensuite : le grand public, attiré par la jouabilité simple et la collection de cartes.
- Le jeu doit être compris en quelques minutes, sans connaître la lutte.

## 3. Personnages

- Personnages fictifs inspirés de lutteurs et de styles réels (pas de vrais noms ni de vraies photos, pour éviter les problèmes de droit à l'image).
- Chaque personnage a un style, une nationalité inspirée, des statistiques et des points forts selon les types d'attaque.
- Exemples de styles : technicien, explosif, lutteur de pression, défenseur, contre-attaquant.
- Niveaux de rareté à prévoir : commun, rare, épique, légendaire.

### Structure d'une carte

- Endurance : de 0 à 100, avec une vitesse de récupération entre les périodes.
- Force : de 10 à 250.
- Précision : calculée à partir de l'endurance, précision = (100 + endurance) / 200, soit de 0,5 à 1. **Depuis le 06/12/2026 (0.105.0, choix de Corentin) : 3 zones de couleur sur la barre d'endurance.** Zone **verte** (au moins 2/3 de l'endurance max) : action toujours réussie ; zone **orange** (de 1/3 à 2/3) : 85 % ; zone **rouge** (moins d'1/3) : 60 % (`REGLES.precision`). Deux repères sur la barre séparent les zones ; le fond de la barre est teinté (rouge, orange, vert) et le remplissage garde la couleur du coin ; zone orange : rayures, zone rouge : rayures qui clignotent ; petite alerte sonore à chaque changement de zone vers le bas. Le matraquage retire 5 points à la chance du tour. (Avant le 06/12/2026 : 100 % jusqu'à la moitié de l'endurance max, puis baisse régulière jusqu'à 40 % à 0 ; du 25 au 28/11/2026 : seuil de 50 d'endurance pour tous ; avant : paliers de 2/3, 1/2 et 1/3.)
- 4 actions de base, **une de chaque famille** : une attaque, une défense, un contre, une feinte (Corentin, 10/12/2026 ; voir « Quatre familles » dans « Les 120 lutteurs »).
- 1 action spéciale, active (attaque, contre, défense) ou passive (feinte).

### Les 5 personnages d'origine (styles de base)

| Origine | Style | Points forts | Endurance | 4 actions |
| --- | --- | --- | --- | --- |
| USA | Lutteur de pression, très physique | Attaques aux jambes | Grande barre | Double jambe, sprawl, matraquage, relance |
| Russie | Technicien précis | Contres et relances | Moyenne | Ceinture arrière, parade, contre, feinte |
| Japon | Rapide et explosif | Feintes et attaques surprises | Petite barre | Simple jambe, feinte, esquive, contre |
| Afrique | Puissant et athlétique | Grandes projections | Récupération rapide | 1 jambe 2 jambe, sprawl, feinte, relance |
| Europe | Équilibré et polyvalent, idéal pour débuter | Défense | Moyenne | Attaque, défense, feinte, contre |

Une même action peut porter un nom différent selon l'origine du lutteur (par exemple Double Leg Takedown chez l'Américain, Proxod chez le Russe). La mécanique reste identique, seuls le nom et l'animation changent ; une icône sur la carte indique la famille de l'action. Noms locaux à valider par Corentin.

### Noms locaux des actions

| Action | Famille | USA (anglais) | Russie (russe) | Japon (japonais) | Afrique (wolof) | Europe (français) |
| --- | --- | --- | --- | --- | --- | --- |
| Attaque de base | Attaque | Basic Shot | Ataka | Kōgeki | Song | Attaque |
| Simple jambe | Attaque | Single Leg | Proxod v odnu nogu | Kataashi takkuru | Benn tànk | Simple jambe |
| Double jambe | Attaque | Double Leg Takedown | Proxod | Ryōashi takkuru | Ñaari tànk | Double jambe |
| Ceinture arrière | Attaque | Rear Body Lock | Obkhvat szadi | Ushiro-dori | Geñ ginnaaw | Ceinture arrière |
| Bras roulé (bras à la volée) | Attaque | Arm Throw | Brosok cherez spinu | Ude-maki-nage | Sànni loxo | Bras roulé |
| 1 jambe 2 jambe | Attaque | Big Throw | Brosok s amplitudoy | Ō-nage | Sànni bu mag | 1 jambe 2 jambe |
| German suplex | Attaque | German Suplex | Progib | Jāman suprekkusu | Sànni ginnaaw | Suplex allemand |
| Défense | Défense | Defense | Zashchita | Bōgyo | Aar | Défense |
| Parade | Défense | Block | Blok | Uke | Tëj | Parade |
| Esquive | Défense | Dodge | Ukhod | Kawashi | Rëcc | Esquive |
| Sprawl | Défense | Sprawl | Otbros nog | Supurōru | Tëral | Sprawl |
| Contre | Contre | Counter | Kontrpriyom | Kaeshi-waza | Delloo | Contre |
| Relance | Contre | Re-Shot | Povtornaya ataka | Sai-kōgeki | Dellu song | Relance |
| Feinte | Feinte | Fake | Finta | Feinto | Nax | Feinte |
| Matraquage | Feinte | Snap Down | Sbivanie | Hatakikomi | Dóor-dóor | Matraquage |

### Les 120 lutteurs

12 nations de 10 lutteurs : USA, Russie, Japon, Iran, Géorgie, Azerbaïdjan, Turquie, Ouzbékistan, Kazakhstan, Kirghizistan (sélection inspirée des championnats du monde 2025, à confirmer), plus l'Afrique et l'Europe, gardées. Noms inventés (jamais ceux de vrais lutteurs) et portraits dessinés en code : provisoires, à remplacer par Corentin.

- Par nation : 4 communes, 3 rares, 2 épiques, 1 légendaire (au total 48, 36, 24 et 12). 3 styles de jeu par nation, répartis à chaque rareté.
- Rareté fixée par simulation (`npm run simuler`) : chaque lutteur affronte des adversaires tirés au hasard parmi les 120, avec l'ordinateur au hasard puis l'ordinateur fort (des deux côtés). Dans chaque nation, le classement par taux de victoire moyen donne la rareté ; l'endurance est ajustée pour que chacun tombe dans sa fourchette : légendaire 57,5 à 62,5 %, épique 52,5 à 57,5 %, rare 47,5 à 52,5 %, commune 42,5 à 47,5 %. Ces fourchettes ont été relevées de 2,5 points (avant : 55 à 60, etc.) pour que leur moyenne pondérée fasse 50 %, sinon l'équilibrage ne peut pas aboutir. Mesure du 25/11/2026 (432 000 combats) : 104 lutteurs dans leur fourchette, 15 à 1 point près, 1 à 1,2 point (Ren Kazemori). Mesure du 26/11/2026, après les changements de règles suivants (90 000 combats, `npm run simuler`) : 74 dans leur fourchette, 19 à 1 point près, 17 trop forts, 10 trop faibles ; moyennes par rareté : commune 45,9 %, rare 50,2 %, épique 55,3 %, légendaire 59,6 %. 18 lutteurs dépendent trop du niveau de jeu (plus de 25 points d'écart entre l'ordinateur au hasard et l'ordinateur fort), surtout les styles « Défenseur, immense réserve d'énergie » (70 % contre le hasard, 23 % contre le fort) et « Explosif, enchaîne les attaques aux jambes » (36 % et 65 %). Rééquilibrage du 26/11/2026 (soir), après la règle de priorité du combo et de l'attaque spéciale (qui avait fait tomber à 51 lutteurs dans leur fourchette, 32 trop forts, 20 trop faibles) : endurance seule, réglée par petites étapes sur 1 500 combats par lutteur (87 cartes modifiées, presque toutes de 1 à 3 points ; force, récupération, decks et raretés inchangés). Contrôle sur d'autres combats (2 500 par lutteur, 300 000 combats) : 96 dans leur fourchette, 15 à 1 point près, 9 un peu plus loin (au plus 2,9 points) ; moyennes par rareté : commune 44,8 %, rare 50,2 %, épique 55,0 %, légendaire 59,1 %, Champions du Monde 65,5 % (tous entre 61,3 et 68,4 %). Toujours 21 lutteurs qui dépendent trop du niveau de jeu (à traiter par le deck, pas par l'endurance).
- Rééquilibrage du 28/11/2026 (point faible n° 10). Mesure de départ (100 500 combats : 600 au hasard et 150 contre l'ordinateur fort par lutteur) : 84 dans leur fourchette, 17 à 1 point près, 12 trop forts, 7 trop faibles, **22 dépendent trop du niveau de jeu**, presque tous de 4 styles, chaque fois à cause d'une action de leur deck de base. Décision : changer le deck de ces styles (31 cartes), l'action retirée devenant un déblocage quand la nouvelle en était un :
  - « Défenseur, immense réserve d'énergie » (9 cartes) : Attaque → Feinte, endurance −14 (ils gagnaient grâce à l'endurance contre un débutant, mais un bon joueur les lisait) ;
  - « Explosif, enchaîne les attaques aux jambes » (10) : Double jambe → Attaque (la Double jambe devient leur 1er déblocage), endurance −1 (ils s'épuisaient avec la Double jambe en jouant au hasard) ;
  - « Technicien, feintes et ceintures » (6) : Ceinture arrière → Attaque, endurance −1 ;
  - « Contre-attaquant patient » (6) : Relance → Feinte (la Relance devient un déblocage), endurance −4.
  Ces changements déplacent les autres cartes (elles les affrontent) : quatre tours de petites retouches d'endurance (cartes à plus de 2,5 points de leur fourchette seulement ; Darius inchangé, à la demande de Corentin ; les petits écarts restent, pour garder des cartes plus fortes ou plus faibles à découvrir). Résultat (mesure finale, 100 500 combats) : 88 dans leur fourchette, 15 à 1 point près, 13 trop forts, 4 trop faibles, **0 carte qui dépend trop du niveau** ; 2 cartes seulement à plus de 2,5 points de leur fourchette (8 avant), aucune à plus de 5 (3 avant) ; moyennes par rareté : commune 44,8 %, rare 50,5 %, épique 55,7 %, légendaire 61,2 % ; Champions du Monde entre 63 et 70 % (11 sur 14 à 1 point près de leur fourchette ; à cette précision, la mesure elle-même varie d'environ 2 points). Conséquence : le niveau de jeu compte un peu moins (en combat automatique, un compte niveau 10 gagne 46 % contre l'ordinateur fort, contre 34 % au niveau 3).
- Rééquilibrage du 28/11/2026 (2e), après la nouvelle règle de précision (seuil à la moitié de l'endurance max au lieu de 50 pour tous) : elle avantageait les petites endurances (+5 points en moyenne sous 52) et pénalisait les grosses (−7 points à 60 et plus) ; seulement 38 cartes restaient dans leur fourchette. Sept tours de retouches d'endurance (Darius inchangé), et un 5e style au deck changé, « Contre-attaquant insaisissable » (2 cartes du Japon : Relance → Feinte, la Relance devient un déblocage, endurance −3 puis retouchée). Résultat (100 500 combats) : 83 dans leur fourchette, 25 à 1 point près, aucune à plus de 2,5 points (3 entre 1,5 et 2,5) ; moyennes par rareté : commune 45,6 %, rare 50,2 %, épique 55,9 %, légendaire 60,4 % ; Champions du Monde entre 61,1 et 68,8 % (Darius 65,6 %). 3 cartes dépendent encore un peu trop du niveau (Cem Toprakel, Koffi Banzaré, Mathis Valcourt : 26 à 28 points d'écart) et Cocoach (carte secrète « exigeante », qui récompense les bons joueurs) : laissées telles quelles, à la demande de Corentin.
- Rééquilibrage du 10/12/2026, après la refonte du combat (branche `monde-ouvert`). Mesure juste après les nouvelles règles (100 500 combats) : 22 cartes dans leur fourchette, 40 trop fortes, 46 trop faibles ; 4 Champions du Monde sur 14 dans la leur. Retouches d'endurance seulement (108 cartes touchées, 5 points d'écart en moyenne ; Darius inchangé), refaites après le passage du combo Bras roulé puis 1 jambe 2 jambe à 8 points. Résultat : **89 dans leur fourchette, 9 à 1 point près, 9 trop fortes, 13 trop faibles, aucune ne dépend trop du niveau de jeu** ; 12 Champions sur 14 ; moyennes par rareté 45 / 50 / 55 / 60 % (dernier bilan avant la refonte : 83 dans la fourchette, 25 à 1 point près). Les plus gros mouvements : le style « Puissant et athlétique » (Bras roulé + 1 jambe 2 jambe) perd 15 à 19 d'endurance, que le combo vaille 10 ou 8 points ; les styles aux petites endurances (explosifs, techniciens) en gagnent 8 à 10.
- **Quatre familles (Corentin, 10/12/2026, branche `monde-ouvert`)** : les 4 actions de base de chaque carte sont de 4 familles différentes (attaque, défense, contre, feinte). Les deux actions pour tous (Tricotage, Fuite stratégique) ne comptent pas. 34 des 120 lutteurs avaient deux attaques et il leur manquait une famille ; ils gardent une attaque, et **l'attaque sortie n'est pas perdue : elle passe dans les actions à débloquer par la fusion**, à la place de l'action qui entre (les 8 actions de la carte restent les mêmes, les étoiles déjà posées aussi) :
  - « Explosif, enchaîne les attaques aux jambes » (10 cartes : USA, Azerbaïdjan, Kazakhstan) : Attaque → **Relance** (ils gardent la Simple jambe) ;
  - « Technicien, feintes et ceintures » (6 : Turquie, Europe) : Attaque → **Contre** ;
  - « Explosif, feintes et bras roulés » (6 : Ouzbékistan, Afrique) : Bras roulé → **Relance** (choix de Corentin : l'Explosif garde la Simple jambe ; le Bras roulé devient un déblocage) ;
  - « Puissant et athlétique » (12 : Géorgie, Ouzbékistan, Afrique) : Bras roulé → **Feinte** (ils gardent le 1 jambe 2 jambe ; le combo Bras roulé puis 1 jambe 2 jambe demande maintenant de débloquer le Bras roulé).
  Les séries qui recopient ces lutteurs suivent (Champions du Monde d'Azerbaïdjan, d'Ouzbékistan, d'Afrique et d'Europe, Classique, Grand Champion, Marques, Beach, Noël). Trois cartes à part, corrigées de la même façon : **Cocoach** (carte secrète, rival de la durée infinie, lutteur de test : Simple jambe → Contre, la Simple jambe devient son 1er déblocage), **Cocoach WBC Game** (Noël : Simple jambe → Relance) et **TEAM NEMEA** (Noël : Bras roulé → Relance). Un test vérifie toutes les cartes jouables, à chacun de leurs niveaux (`tests/quatre-familles.test.ts`). Le joueur reste libre de composer son deck (règle des Decks inchangée).
  Équilibre (mesures de 301 500 combats : 1 800 au hasard et 450 contre l'ordinateur fort par carte). Avant : 66 des 120 dans leur fourchette, 22 à 1 point près, 17 trop forts, 15 trop faibles ; 11 Champions sur 14. Juste après le changement d'actions, sans autre réglage : 48 dans leur fourchette ; le style « Puissant et athlétique » perdait 10 points de victoire en moyenne (sans son Bras roulé), « Explosif, feintes et bras roulés » en gagnait 14 (la Relance le rend bien plus solide contre un bon joueur). Réglage par l'**endurance seulement** (force, récupération et raretés inchangées), chaque carte ramenée vers son taux d'avant, dans la fourchette de sa rareté : Puissant et athlétique +3 à +6 d'endurance ; Explosif, feintes et bras roulés −7 à −10 ; Explosif aux jambes −2 à 0 ; Technicien, feintes et ceintures −2 à +2 ; Champions d'Azerbaïdjan 59 → 56, d'Ouzbékistan 83 → 64, d'Afrique 58 → 60, d'Europe 63 → 61. Résultat : **75 des 120 dans leur fourchette, 12 à 1 point près, 17 trop forts, 16 trop faibles, aucune ne dépend trop du niveau de jeu** ; les 34 cartes corrigées : 32 dans leur fourchette, 2 à 1 point près ; Champions 9 sur 14 (les 4 corrigés sont dans la leur) ; moyennes par rareté 44,9 / 49,6 / 56,1 / 60,1 %. Restent à refaire : les notes de puissance affichées (`npm run puissance`, déjà en retard depuis la refonte du combat) et la vérification des défis du jour.
- Cartes de base contre cartes montées par fusion (outil `npm run fusion`, 26/11/2026) : chaque carte de base d'un niveau affronte des cartes plus faibles montées à ce même niveau ; les deux camps ont leurs actions débloquées et un deck optimisé (l'ordinateur essaie toutes les compositions de 4 actions et garde la meilleure), ordinateur fort des deux côtés. Résultat après rééquilibrage : les cartes montées gagnent un peu plus souvent (58,7 % au niveau légendaire, 55,8 % en épique, 51,4 % en rare), grâce au bonus de fusion (+5 à +15 % de statistiques) et à leurs actions débloquées moins chères. Quelques cartes de base restent nettement au-dessus des cartes montées (Garrett Kessler 71 %, Luka Meskari et Amadou Kassaré 68 %).
  - Mesure du 28/11/2026 (après la Carrière renforcée et la priorité du combo), % de victoires des cartes montées en Rare / Épique / Légendaire : 54 / 55 / 59 % avec l'ancien bonus ; 49 / 46 / 56,5 % avec +3 % par niveau ; 44 / 40 / 42 % sans bonus. Corentin choisit le bonus réduit (+3 % par niveau, +6 % pour le 4e).
- Débloqués dès le départ : les 4 communes et la rare la moins forte de chaque nation (60 cartes). Un nouveau joueur en reçoit 20, tirées au hasard ; une ancienne sauvegarde est complétée jusqu'à 20 cartes différentes.
- À débloquer : les 2 autres rares, les 2 épiques et la légendaire, par les boosters, l'arène et le mode histoire.
- Ajouter une nation ou un lutteur : une ligne dans NATIONS et une ligne par lutteur dans config.ts (et, si on veut, ses couleurs et son drapeau dans page/portrait.ts ; sans cela, des couleurs neutres et un drapeau en trois bandes). Le portrait est tiré automatiquement de l'identifiant. Les modes de jeu n'ont pas à changer.
- Noms locaux des actions : définis pour les 5 nations d'origine ; les 7 nouvelles affichent pour l'instant le nom français (à compléter et valider).

Légendaires (cartes « championnes ») : dans les boosters avec une chance très faible (poids 1 contre 50 pour les communes, environ 1 carte sur 100) ; par les fragments (dans Fusion, un double d'une nation devient 1 fragment de sa légendaire ; 10 fragments la débloquent) ; et dans l'arène (boss légendaire de chaque nation, 1 chance sur 3, étape suivante).

#### Afrique (arène : 1e)

Illustrations officielles WBC Studio V3.3 pour les 10 lutteurs (intégration mondiale, 29/11/2026, version 0.36.0) : une illustration par niveau dès la rareté de départ, une présentation et un visage pour les petits cadres (`public/lutteurs/afrique/`). Noms définitifs du studio (identifiants, raretés, chiffres, styles et pays d'origine inchangés). Cadrages par défaut. Import et registre : `outils/importer_studio.py`, `direction-artistique/studio/`.

| Lutteur | Rareté | Style | Endurance | Force | Récupération | 4 actions de base | Départ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Bakary N’Dale (Sénégal) | Légendaire | Puissant et athlétique | 58 | 240 | 50 % | 1 jambe 2 jambe, Sprawl, Feinte, Relance |  |
| Amadou Kassaré (Afrique) | Épique | Puissant et athlétique | 56 | 240 | 53 % | 1 jambe 2 jambe, Sprawl, Feinte, Relance |  |
| Sékou Damaré (Afrique) | Épique | Explosif, feintes et bras roulés | 56 | 180 | 51 % | Simple jambe, Feinte, Esquive, Relance |  |
| Idriss Kévaré (Ghana) | Rare | Explosif, feintes et bras roulés | 54 | 175 | 52 % | Simple jambe, Feinte, Esquive, Relance |  |
| Issa Dambaré (Afrique) | Rare | Défenseur, immense réserve d'énergie | 62 | 155 | 37 % | Bras roulé, Sprawl, Contre, Feinte |  |
| Ousmane Tiraré (Sénégal) | Rare | Défenseur, immense réserve d'énergie | 62 | 155 | 36 % | Bras roulé, Sprawl, Contre, Feinte | oui |
| Koffi Banzaré (Cameroun) | Commune | Explosif, feintes et bras roulés | 53 | 185 | 53 % | Simple jambe, Feinte, Esquive, Relance | oui |
| Moussa Darsané (Côte d'Ivoire) | Commune | Puissant et athlétique | 53 | 240 | 48 % | 1 jambe 2 jambe, Sprawl, Feinte, Relance | oui |
| Lamine N’Darven (Nigeria) | Commune | Défenseur, immense réserve d'énergie | 62 | 155 | 35 % | Bras roulé, Sprawl, Contre, Feinte | oui |
| Malick Sombaré (Sénégal) | Commune | Puissant et athlétique | 54 | 240 | 49 % | 1 jambe 2 jambe, Sprawl, Feinte, Relance | oui |

#### Ouzbékistan (arène : 2e)

Illustrations officielles WBC Studio V3.3 pour les 10 lutteurs (intégration mondiale, 29/11/2026, version 0.36.0) : une illustration par niveau dès la rareté de départ, une présentation et un visage pour les petits cadres (`public/lutteurs/ouzbekistan/`). Noms définitifs du studio (identifiants, raretés, chiffres, styles et pays d'origine inchangés). Cadrages par défaut. Import et registre : `outils/importer_studio.py`, `direction-artistique/studio/`.

| Lutteur | Rareté | Style | Endurance | Force | Récupération | 4 actions de base | Départ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Jasur Rakhimel (Ouzbékistan) | Légendaire | Explosif, feintes et bras roulés | 59 | 180 | 49 % | Simple jambe, Feinte, Esquive, Relance |  |
| Dilshod Akhvarel (Ouzbékistan) | Épique | Explosif, feintes et bras roulés | 56 | 185 | 52 % | Simple jambe, Feinte, Esquive, Relance |  |
| Javokhir Rashidov (Ouzbékistan) | Épique | Puissant et athlétique | 59 | 235 | 50 % | 1 jambe 2 jambe, Sprawl, Feinte, Relance |  |
| Bakhrom Tavren (Ouzbékistan) | Rare | Puissant et athlétique | 55 | 235 | 50 % | 1 jambe 2 jambe, Sprawl, Feinte, Relance |  |
| Timur Zarvani (Ouzbékistan) | Rare | Technicien précis | 57 | 165 | 36 % | Ceinture arrière, Parade, Contre, Feinte |  |
| Rustam Bekzarel (Ouzbékistan) | Rare | Puissant et athlétique | 55 | 240 | 50 % | 1 jambe 2 jambe, Sprawl, Feinte, Relance | oui |
| Bekzod Nurakov (Ouzbékistan) | Commune | Explosif, feintes et bras roulés | 54 | 175 | 49 % | Simple jambe, Feinte, Esquive, Relance | oui |
| Sardor Mirzavel (Ouzbékistan) | Commune | Puissant et athlétique | 54 | 230 | 49 % | 1 jambe 2 jambe, Sprawl, Feinte, Relance | oui |
| Otabek Mirzanel (Ouzbékistan) | Commune | Technicien précis | 54 | 170 | 37 % | Ceinture arrière, Parade, Contre, Feinte | oui |
| Ulugbek Ravzani (Ouzbékistan) | Commune | Technicien précis | 54 | 165 | 37 % | Ceinture arrière, Parade, Contre, Feinte | oui |

#### Kirghizistan (arène : 3e)

Illustrations officielles WBC Studio V3.3 pour les 10 lutteurs (intégration mondiale, 29/11/2026, version 0.36.0) : une illustration par niveau dès la rareté de départ, une présentation et un visage pour les petits cadres (`public/lutteurs/kirghizistan/`). Noms définitifs du studio (identifiants, raretés, chiffres, styles et pays d'origine inchangés). Cadrages par défaut. Import et registre : `outils/importer_studio.py`, `direction-artistique/studio/`.

| Lutteur | Rareté | Style | Endurance | Force | Récupération | 4 actions de base | Départ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Almaz Terekov (Kirghizistan) | Légendaire | Rapide et explosif | 55 | 215 | 65 % | Simple jambe, Feinte, Esquive, Contre |  |
| Erlan Toktosunov (Kirghizistan) | Épique | Équilibré, solide partout | 58 | 165 | 40 % | Attaque, Défense, Feinte, Contre |  |
| Ermek Ak-Toren (Kirghizistan) | Épique | Équilibré, solide partout | 56 | 165 | 44 % | Attaque, Défense, Feinte, Contre |  |
| Aibek Tashven (Kirghizistan) | Rare | Rapide et explosif | 54 | 180 | 61 % | Simple jambe, Feinte, Esquive, Contre |  |
| Nurlan Temirbek (Kirghizistan) | Rare | Défenseur, immense réserve d'énergie | 63 | 150 | 35 % | Bras roulé, Sprawl, Contre, Feinte |  |
| Nursultan Akverek (Kirghizistan) | Rare | Équilibré, solide partout | 55 | 165 | 42 % | Attaque, Défense, Feinte, Contre | oui |
| Temirlan Arzakev (Kirghizistan) | Commune | Défenseur, immense réserve d'énergie | 61 | 150 | 35 % | Bras roulé, Sprawl, Contre, Feinte | oui |
| Aibek Saryven (Kirghizistan) | Commune | Rapide et explosif | 52 | 210 | 64 % | Simple jambe, Feinte, Esquive, Contre | oui |
| Kubat Arkenov (Kirghizistan) | Commune | Défenseur, immense réserve d'énergie | 61 | 155 | 39 % | Bras roulé, Sprawl, Contre, Feinte | oui |
| Azamat Kervan (Kirghizistan) | Commune | Rapide et explosif | 51 | 210 | 61 % | Simple jambe, Feinte, Esquive, Contre | oui |

#### Iran (arène : 4e)

Illustrations officielles WBC Studio pour les 10 lutteurs (28/11/2026) : une illustration par niveau dès la rareté de départ, une présentation et un visage pour les petits cadres (`public/lutteurs/iran/`). Noms définitifs du studio. Import et registre : `outils/importer_studio.py`, `direction-artistique/studio/`.

| Lutteur | Rareté | Style | Endurance | Force | Récupération | 4 actions de base | Départ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Kian Rostavari (Iran) | Légendaire | Lutteur de pression, très physique | 67 | 160 | 31 % | Double jambe, Sprawl, Matraquage, Relance |  |
| Kian Mehravan (Iran) | Épique | Poids lourd, suplex dévastateur | 58 | 240 | 44 % | German suplex, Défense, Matraquage, Contre |  |
| Farhad Zandavar (Iran) | Épique | Poids lourd, suplex dévastateur | 58 | 240 | 45 % | German suplex, Défense, Matraquage, Contre |  |
| Reza Navzaren (Iran) | Rare | Lutteur de pression, très physique | 63 | 155 | 32 % | Double jambe, Sprawl, Matraquage, Relance |  |
| Reza Mousavi (Iran) | Rare | Lutteur de pression, très physique | 64 | 165 | 28 % | Double jambe, Sprawl, Matraquage, Relance |  |
| Arman Navid (Iran) | Rare | Poids lourd, suplex dévastateur | 56 | 230 | 45 % | German suplex, Défense, Matraquage, Contre | oui |
| Reza Mehradin (Iran) | Commune | Technicien précis | 53 | 170 | 38 % | Ceinture arrière, Parade, Contre, Feinte | oui |
| Arash Zandivar (Iran) | Commune | Technicien précis | 56 | 170 | 36 % | Ceinture arrière, Parade, Contre, Feinte | oui |
| Arash Mehravan (Iran) | Commune | Poids lourd, suplex dévastateur | 54 | 235 | 41 % | German suplex, Défense, Matraquage, Contre | oui |
| Reza Kaviranel (Iran) | Commune | Technicien précis | 55 | 170 | 37 % | Ceinture arrière, Parade, Contre, Feinte | oui |

#### Géorgie (arène : 5e)

Illustrations officielles WBC Studio V3.3 pour les 10 lutteurs (intégration mondiale, 29/11/2026, version 0.36.0) : une illustration par niveau dès la rareté de départ, une présentation et un visage pour les petits cadres (`public/lutteurs/georgie/`). Noms définitifs du studio (identifiants, raretés, chiffres, styles et pays d'origine inchangés). Cadrages par défaut. Import et registre : `outils/importer_studio.py`, `direction-artistique/studio/`.

| Lutteur | Rareté | Style | Endurance | Force | Récupération | 4 actions de base | Départ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Levan Kvaratskhelia (Géorgie) | Légendaire | Poids lourd, suplex dévastateur | 59 | 240 | 42 % | German suplex, Défense, Matraquage, Contre |  |
| Davit Kordaneli (Géorgie) | Épique | Poids lourd, suplex dévastateur | 56 | 235 | 46 % | German suplex, Défense, Matraquage, Contre |  |
| Luka Meskari (Géorgie) | Épique | Puissant et athlétique | 58 | 215 | 49 % | 1 jambe 2 jambe, Sprawl, Feinte, Relance |  |
| Davit Karsheli (Géorgie) | Rare | Poids lourd, suplex dévastateur | 55 | 240 | 42 % | German suplex, Défense, Matraquage, Contre |  |
| Levan Tseradeli (Géorgie) | Rare | Technicien, ceinture et relances | 43 | 155 | 55 % | Ceinture arrière, Feinte, Parade, Relance |  |
| Giorgi Vardaneli (Géorgie) | Rare | Technicien, ceinture et relances | 45 | 160 | 54 % | Ceinture arrière, Feinte, Parade, Relance | oui |
| Giorgi Kvaratskheli (Géorgie) | Commune | Technicien, ceinture et relances | 42 | 160 | 54 % | Ceinture arrière, Feinte, Parade, Relance | oui |
| Luka Makhareli (Géorgie) | Commune | Puissant et athlétique | 54 | 235 | 48 % | 1 jambe 2 jambe, Sprawl, Feinte, Relance | oui |
| Nika Darsveli (Géorgie) | Commune | Puissant et athlétique | 53 | 240 | 48 % | 1 jambe 2 jambe, Sprawl, Feinte, Relance | oui |
| Lasha Bakurveli (Géorgie) | Commune | Puissant et athlétique | 54 | 230 | 51 % | 1 jambe 2 jambe, Sprawl, Feinte, Relance | oui |

#### Turquie (arène : 6e)

Illustrations officielles WBC Studio V3.3 pour les 10 lutteurs (intégration mondiale, 29/11/2026, version 0.36.0) : une illustration par niveau dès la rareté de départ, une présentation et un visage pour les petits cadres (`public/lutteurs/turquie/`). Noms définitifs du studio (identifiants, raretés, chiffres, styles et pays d'origine inchangés). Cadrages par défaut. Import et registre : `outils/importer_studio.py`, `direction-artistique/studio/`.

| Lutteur | Rareté | Style | Endurance | Force | Récupération | 4 actions de base | Départ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Ozan Karaberen (Turquie) | Légendaire | Lutteur de pression, très physique | 65 | 160 | 34 % | Double jambe, Sprawl, Matraquage, Relance |  |
| Emre Yildizhan (Turquie) | Épique | Technicien, feintes et ceintures | 57 | 165 | 43 % | Simple jambe, Contre, Parade, Feinte |  |
| Burak Demirven (Turquie) | Épique | Lutteur de pression, très physique | 66 | 155 | 30 % | Double jambe, Sprawl, Matraquage, Relance |  |
| Kerem Aydorel (Turquie) | Rare | Lutteur de pression, très physique | 62 | 160 | 32 % | Double jambe, Sprawl, Matraquage, Relance |  |
| Mert Yalderen (Turquie) | Rare | Défenseur, immense réserve d'énergie | 62 | 155 | 35 % | Bras roulé, Sprawl, Contre, Feinte |  |
| Cem Toprakel (Turquie) | Rare | Technicien, feintes et ceintures | 53 | 165 | 44 % | Simple jambe, Contre, Parade, Feinte | oui |
| Tolga Yildarven (Turquie) | Commune | Lutteur de pression, très physique | 63 | 155 | 31 % | Double jambe, Sprawl, Matraquage, Relance | oui |
| Deniz Akveren (Turquie) | Commune | Technicien, feintes et ceintures | 51 | 155 | 46 % | Simple jambe, Contre, Parade, Feinte | oui |
| Emir Karatay (Turquie) | Commune | Défenseur, immense réserve d'énergie | 62 | 155 | 35 % | Bras roulé, Sprawl, Contre, Feinte | oui |
| Selim Karaveren (Turquie) | Commune | Défenseur, immense réserve d'énergie | 61 | 160 | 38 % | Bras roulé, Sprawl, Contre, Feinte | oui |

#### Europe (arène : 7e)

Illustrations officielles WBC Studio V3.3 pour les 10 lutteurs (intégration mondiale, 29/11/2026, version 0.36.0) : une illustration par niveau dès la rareté de départ, une présentation et un visage pour les petits cadres (`public/lutteurs/europe/`). Noms définitifs du studio (identifiants, raretés, chiffres, styles et pays d'origine inchangés). Cadrages par défaut. Import et registre : `outils/importer_studio.py`, `direction-artistique/studio/`.

| Lutteur | Rareté | Style | Endurance | Force | Récupération | 4 actions de base | Départ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Mathis Valcourt (Europe) | Légendaire | Technicien, feintes et ceintures | 57 | 160 | 43 % | Simple jambe, Contre, Parade, Feinte |  |
| Viktor Eisenvar (Europe) | Épique | Poids lourd, suplex dévastateur | 58 | 240 | 43 % | German suplex, Défense, Matraquage, Contre |  |
| Adrian Valdoren (France) | Épique | Équilibré, solide partout | 55 | 160 | 43 % | Attaque, Défense, Feinte, Contre |  |
| Lukas Müller (Europe) | Rare | Équilibré, solide partout | 55 | 165 | 42 % | Attaque, Défense, Feinte, Contre |  |
| Armand Valtoren (Italie) | Rare | Poids lourd, suplex dévastateur | 57 | 230 | 43 % | German suplex, Défense, Matraquage, Contre |  |
| Leon Vossner (Allemagne) | Rare | Technicien, feintes et ceintures | 53 | 165 | 44 % | Simple jambe, Contre, Parade, Feinte | oui |
| Elias Varden (Suisse) | Commune | Technicien, feintes et ceintures | 52 | 160 | 42 % | Simple jambe, Contre, Parade, Feinte | oui |
| Erik Nordvahl (France) | Commune | Poids lourd, suplex dévastateur | 54 | 230 | 43 % | German suplex, Défense, Matraquage, Contre | oui |
| Viktor Arden (Belgique) | Commune | Équilibré, solide partout | 52 | 165 | 40 % | Attaque, Défense, Feinte, Contre | oui |
| Lukas Reinhardt (France) | Commune | Équilibré, solide partout | 52 | 170 | 40 % | Attaque, Défense, Feinte, Contre | oui |

#### USA (arène : 8e)

Illustrations officielles WBC Studio pour les 10 lutteurs (28/11/2026) : une illustration par niveau dès la rareté de départ, une présentation et un visage pour les petits cadres (`public/lutteurs/usa/`). Noms définitifs du studio. Import et registre : `outils/importer_studio.py`, `direction-artistique/studio/`.

| Lutteur | Rareté | Style | Endurance | Force | Récupération | 4 actions de base | Départ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Marcus Stonewell (USA) | Légendaire | Lutteur de pression, très physique | 67 | 150 | 31 % | Double jambe, Sprawl, Matraquage, Relance |  |
| Tucker Holloway (USA) | Épique | Lutteur de pression, très physique | 62 | 165 | 31 % | Double jambe, Sprawl, Matraquage, Relance |  |
| Mason Blackridge (USA) | Épique | Défenseur, un mur qui use l'adversaire | 57 | 145 | 42 % | Attaque, Sprawl, Contre, Matraquage |  |
| Jaylen Brooks (USA) | Rare | Défenseur, un mur qui use l'adversaire | 58 | 145 | 36 % | Attaque, Sprawl, Contre, Matraquage |  |
| Caleb Ashford (USA) | Rare | Explosif, enchaîne les attaques aux jambes | 52 | 200 | 42 % | Simple jambe, Relance, Feinte, Sprawl |  |
| Cameron Ashfield (USA) | Rare | Lutteur de pression, très physique | 64 | 160 | 29 % | Double jambe, Sprawl, Matraquage, Relance | oui |
| Tyler Monroe (USA) | Commune | Défenseur, un mur qui use l'adversaire | 57 | 140 | 39 % | Attaque, Sprawl, Contre, Matraquage | oui |
| Logan Steelvern (USA) | Commune | Explosif, enchaîne les attaques aux jambes | 51 | 200 | 40 % | Simple jambe, Relance, Feinte, Sprawl | oui |
| Jayden Crosswell (USA) | Commune | Explosif, enchaîne les attaques aux jambes | 51 | 195 | 40 % | Simple jambe, Relance, Feinte, Sprawl | oui |
| Darren Westford (USA) | Commune | Lutteur de pression, très physique | 63 | 160 | 30 % | Double jambe, Sprawl, Matraquage, Relance | oui |

#### Russie (arène : 9e)

Illustrations officielles WBC Studio pour les 10 lutteurs (28/11/2026) : une illustration par niveau dès la rareté de départ, une présentation et un visage pour les petits cadres (`public/lutteurs/russie/`). Noms définitifs du studio. Import et registre : `outils/importer_studio.py`, `direction-artistique/studio/`.

| Lutteur | Rareté | Style | Endurance | Force | Récupération | 4 actions de base | Départ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Ivan Kotov (Russie) | Légendaire | Lutteur de pression, infatigable | 68 | 175 | 29 % | Double jambe, Matraquage, Sprawl, Relance |  |
| Sergei Volkov (Russie) | Épique | Lutteur de pression, infatigable | 65 | 160 | 32 % | Double jambe, Sprawl, Matraquage, Relance |  |
| Boris Velkarov (Russie) | Épique | Lutteur de pression, infatigable | 65 | 160 | 32 % | Double jambe, Sprawl, Matraquage, Relance |  |
| Pavel Zoravin (Russie) | Rare | Contre-attaquant patient | 51 | 145 | 48 % | Attaque, Esquive, Contre, Feinte |  |
| Anton Zarev (Russie) | Rare | Contre-attaquant patient | 53 | 145 | 50 % | Attaque, Esquive, Contre, Feinte |  |
| Dmitri Karsenov (Russie) | Rare | Technicien précis | 56 | 170 | 40 % | Ceinture arrière, Parade, Contre, Feinte | oui |
| Alexei Volzaren (Russie) | Commune | Technicien précis | 56 | 170 | 35 % | Ceinture arrière, Parade, Contre, Feinte | oui |
| Nikita Belzarin (Russie) | Commune | Contre-attaquant patient | 50 | 145 | 50 % | Attaque, Esquive, Contre, Feinte | oui |
| Timur Velkanov (Russie) | Commune | Technicien précis | 55 | 170 | 41 % | Ceinture arrière, Parade, Contre, Feinte | oui |
| Alexei Voranek (Russie) | Commune | Technicien précis | 56 | 165 | 36 % | Ceinture arrière, Parade, Contre, Feinte | oui |

#### Azerbaïdjan (arène : 10e)

Illustrations officielles WBC Studio V3.3 pour les 10 lutteurs (intégration mondiale, 29/11/2026, version 0.36.0) : une illustration par niveau dès la rareté de départ, une présentation et un visage pour les petits cadres (`public/lutteurs/azerbaidjan/`). Noms définitifs du studio (identifiants, raretés, chiffres, styles et pays d'origine inchangés). Cadrages par défaut. Import et registre : `outils/importer_studio.py`, `direction-artistique/studio/`.

| Lutteur | Rareté | Style | Endurance | Force | Récupération | 4 actions de base | Départ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Elvin Narzade (Azerbaïdjan) | Légendaire | Explosif, enchaîne les attaques aux jambes | 53 | 195 | 43 % | Simple jambe, Relance, Feinte, Sprawl |  |
| Emin Zardanel (Azerbaïdjan) | Épique | Explosif, enchaîne les attaques aux jambes | 54 | 190 | 41 % | Simple jambe, Relance, Feinte, Sprawl |  |
| Tural Arazli (Azerbaïdjan) | Épique | Explosif, enchaîne les attaques aux jambes | 55 | 195 | 39 % | Simple jambe, Relance, Feinte, Sprawl |  |
| Murad Zervanel (Azerbaïdjan) | Rare | Équilibré, solide partout | 54 | 165 | 45 % | Attaque, Défense, Feinte, Contre |  |
| Azad Kerimzal (Azerbaïdjan) | Rare | Équilibré, solide partout | 54 | 165 | 40 % | Attaque, Défense, Feinte, Contre |  |
| Nijat Kazveri (Azerbaïdjan) | Rare | Équilibré, solide partout | 55 | 165 | 44 % | Attaque, Défense, Feinte, Contre | oui |
| Kamran Vezari (Azerbaïdjan) | Commune | Contre-attaquant patient | 52 | 150 | 47 % | Attaque, Esquive, Contre, Feinte | oui |
| Rashad Alverzan (Azerbaïdjan) | Commune | Explosif, enchaîne les attaques aux jambes | 51 | 200 | 39 % | Simple jambe, Relance, Feinte, Sprawl | oui |
| Orkhan Velzari (Azerbaïdjan) | Commune | Contre-attaquant patient | 51 | 150 | 50 % | Attaque, Esquive, Contre, Feinte | oui |
| Farid Zeyran (Azerbaïdjan) | Commune | Contre-attaquant patient | 51 | 150 | 49 % | Attaque, Esquive, Contre, Feinte | oui |

#### Kazakhstan (arène : 11e)

Illustrations officielles WBC Studio V3.3 pour les 10 lutteurs (intégration mondiale, 29/11/2026, version 0.36.0) : une illustration par niveau dès la rareté de départ, une présentation et un visage pour les petits cadres (`public/lutteurs/kazakhstan/`). Noms définitifs du studio (identifiants, raretés, chiffres, styles et pays d'origine inchangés). Cadrages par défaut. Import et registre : `outils/importer_studio.py`, `direction-artistique/studio/`.

| Lutteur | Rareté | Style | Endurance | Force | Récupération | 4 actions de base | Départ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Arlan Sarybek (Kazakhstan) | Légendaire | Défenseur, un mur qui use l'adversaire | 61 | 140 | 40 % | Attaque, Sprawl, Contre, Matraquage |  |
| Arsen Zhetarov (Kazakhstan) | Épique | Explosif, enchaîne les attaques aux jambes | 54 | 195 | 41 % | Simple jambe, Relance, Feinte, Sprawl |  |
| Nurlan Bekzaren (Kazakhstan) | Épique | Défenseur, un mur qui use l'adversaire | 58 | 150 | 42 % | Attaque, Sprawl, Contre, Matraquage |  |
| Askar Nurzhanek (Kazakhstan) | Rare | Poids lourd, suplex dévastateur | 58 | 230 | 41 % | German suplex, Défense, Matraquage, Contre |  |
| Aldar Bektemir (Kazakhstan) | Rare | Poids lourd, suplex dévastateur | 54 | 230 | 46 % | German suplex, Défense, Matraquage, Contre |  |
| Alikhan Tursanek (Kazakhstan) | Rare | Explosif, enchaîne les attaques aux jambes | 52 | 195 | 40 % | Simple jambe, Relance, Feinte, Sprawl | oui |
| Barys Tulegen (Kazakhstan) | Commune | Poids lourd, suplex dévastateur | 53 | 240 | 45 % | German suplex, Défense, Matraquage, Contre | oui |
| Nurlan Zhaksylyk (Kazakhstan) | Commune | Explosif, enchaîne les attaques aux jambes | 50 | 195 | 41 % | Simple jambe, Relance, Feinte, Sprawl | oui |
| Damir Altayven (Kazakhstan) | Commune | Défenseur, un mur qui use l'adversaire | 56 | 145 | 38 % | Attaque, Sprawl, Contre, Matraquage | oui |
| Bauran Sarybek (Kazakhstan) | Commune | Poids lourd, suplex dévastateur | 52 | 235 | 45 % | German suplex, Défense, Matraquage, Contre | oui |

#### Japon (arène : 12e)

Illustrations officielles WBC Studio pour les 10 lutteurs (28/11/2026) : une illustration par niveau dès la rareté de départ, une présentation et un visage pour les petits cadres (`public/lutteurs/japon/`). Noms définitifs du studio. Import et registre : `outils/importer_studio.py`, `direction-artistique/studio/`.

| Lutteur | Rareté | Style | Endurance | Force | Récupération | 4 actions de base | Départ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Takeshi Kurogane (Japon) | Légendaire | Technicien, ceinture et relances | 48 | 165 | 54 % | Ceinture arrière, Feinte, Parade, Relance |  |
| Kenzo Takemori (Japon) | Épique | Technicien, ceinture et relances | 47 | 165 | 53 % | Ceinture arrière, Feinte, Parade, Relance |  |
| Haru Kazemori (Japon) | Épique | Contre-attaquant insaisissable | 57 | 140 | 48 % | Attaque, Esquive, Contre, Matraquage |  |
| Ren Kazemori (Japon) | Rare | Rapide et explosif | 53 | 180 | 65 % | Simple jambe, Feinte, Esquive, Contre |  |
| Renji Kurozane (Japon) | Rare | Contre-attaquant insaisissable | 51 | 145 | 49 % | Attaque, Esquive, Contre, Feinte |  |
| Kaito Arashino (Japon) | Rare | Technicien, ceinture et relances | 43 | 160 | 55 % | Ceinture arrière, Feinte, Parade, Relance | oui |
| Sora Takemori (Japon) | Commune | Rapide et explosif | 51 | 210 | 61 % | Simple jambe, Feinte, Esquive, Contre | oui |
| Riku Moriyama (Japon) | Commune | Rapide et explosif | 52 | 215 | 61 % | Simple jambe, Feinte, Esquive, Contre | oui |
| Daichi Kazehara (Japon) | Commune | Contre-attaquant insaisissable | 51 | 140 | 50 % | Attaque, Esquive, Contre, Feinte | oui |
| Haruto Mizunari (Japon) | Commune | Rapide et explosif | 51 | 210 | 64 % | Simple jambe, Feinte, Esquive, Contre | oui |

### Decks

- On compose son deck de 4 actions parmi les actions débloquées de la carte (4 de base, plus une par niveau de rareté : jusqu'à 8 pour un Champion du Monde), avec au moins une action de la famille de l'action spéciale.
- L'équilibrage est mesuré avec les 4 actions de base, sans fusion.

### Accueil et menu

- À la première ouverture, le joueur choisit son pseudo de coach (3 à 16 caractères), modifiable ensuite. Il s'affiche dans les combats et ses amis le voient en ligne.
- Phase « Consolider » (26/11/2026) :
  - **Boîte à récompenses** : étapes du mode histoire, paliers de saison, quêtes et niveaux de Mon Club déposent leurs boosters dans une seule boîte, gardée dans la sauvegarde. Tuile « Récompenses » (toute la largeur, compteur), bandeau du menu et bulles d'annonce y mènent ; les écrans concernés montrent un lien « 🎁 N récompenses à ouvrir ». Une récompense quitte la boîte dès qu'on l'ouvre. Depuis le 18/12/2026 (Prime Time, Corentin) : « Tout ouvrir » ouvre toutes les récompenses à la suite (« Récompense 2/5 »), sans revenir à la boîte entre deux, puis un seul résumé en 3 colonnes (cartes / objets / pièces et médailles) ; ce résumé suit aussi toute autre ouverture hors du monde. Les boosters de fin de combat, de tournoi et de la boutique s'ouvrent toujours sur place.
  - **Écran de combat allégé** : chaque bouton d'action montre le nom et le coût (plus les badges ★ spéciale, Combo et la chance si elle baisse). L'effet et le combo s'affichent en appui long (le clic qui suit ne joue pas l'action) ; un bouton « Détails » les affiche en permanence (préférence gardée sur le téléphone) ; une astuce le rappelle tant que l'appui long n'a pas servi. Fenêtre de Vision de jeu : détails toujours visibles.
  - **Événements du tour, l'un après l'autre** (29/11/2026) : un tour est raconté en plusieurs événements, dans l'ordre (par exemple l'amenée réussie et ses points, puis la tentative de tombé ratée), chacun affiché `affichageCombat.evenementMs` (1,8 s) ; un appui sur l'image passe au suivant. Chaque événement a son illustration (`public/ui/combat/NN-rouge|bleu.webp`, le lutteur de cette couleur fait l'action ; liste validée par Corentin : 1 passage arrière, 2 double jambe, 3 souplesse, 4 dans le vent, 5 sortie de zone, 7 bloqué, 8 sprawl, 9 esquive, 10 contre, 11 renversement, 12 feinte, 14 tombé, 15 sauvé, 16 épuisé, 18 second souffle, 19 passivité, 20 glissade, 21 plus frais, 22 blocage). L'image d'une attaque dépend de ses points de base (1 : sortie de zone, 2 : passage arrière, 4 : double jambe, 5 : souplesse). Le jeu pose des insignes sur l'image (`public/ui/insignes/`) : Attaque spéciale, Attaque spéciale ratée, Vision de jeu, Combo et les 5 combos nommés (le nom est écrit par le jeu sur le ruban). Sans image (18 bleue et 21 pas encore faites, lutte, pénalité), l'annonce écrite seule. Fin de période ou de combat : la pause dure le temps de voir tous les événements.
  - **Fusion animée et illustration au choix** (29/11/2026, retours de Corentin) : à une fusion de rareté, la fenêtre montre l'ancienne carte qui s'illumine et tremble, un éclair, puis la nouvelle carte (nouveau cadre, nouvelle illustration) ; environ 2,6 s, un appui termine l'animation. Chaque rareté atteinte débloque son illustration : dans la fenêtre d'une carte de la collection, « Illustration de la carte » propose les illustrations débloquées (de la rareté de départ à la rareté actuelle) ; celle choisie s'affiche partout (collection, choix des cartes, combat, et chez l'ami en combat entre amis en mode collection) ; le cadre et les stats restent ceux de la rareté actuelle. Après une nouvelle fusion de rareté, la nouvelle illustration s'affiche. Tri de la collection : dans chaque section (sauf le tri « Fusions »), les cartes possédées d'abord, de la plus puissante à la moins puissante (puissance à leur rareté actuelle), puis les cartes à gagner, aussi par puissance ; une carte fusionnée reste dans la section de sa rareté de départ en tri « Rareté de base ».
  - **Fin du tutoriel** : un gros bouton « Ton premier vrai combat » lance tout de suite le meilleur lutteur du joueur contre le premier adversaire de la Carrière.
- Simplifications du 26/11/2026 (analyse du projet) :
  - Menu ouvert pas à pas selon le mode histoire (33 quêtes depuis le 28/11/2026 ; voir « Mode histoire » pour la quête de chaque tuile). Au tout début (point 16, 28/11/2026), seulement Combat et Collection : la tuile Récompenses n'apparaît qu'après la 1re victoire en Carrière, ou dès qu'il y a quelque chose à ouvrir. Une tuile qui apparaît porte « Nouveau » jusqu'à la première visite. Les anciennes sauvegardes ne voient rien de « Nouveau ».
  - Réglages et modes avancés ouverts de la même façon (27/11/2026), pour ne pas noyer un débutant : ordinateur Fort à l'étape 9, combat entre amis (section « En ligne » de l'écran Combat) à l'étape 2 (avancé le 02/12/2026 par Corentin : c'est ce qui donne envie de rester et d'inviter ses amis), tutoriel des combos à l'étape 13, format Enchaînement à l'étape 14, durée infinie à l'étape 15, tutoriel du tournoi par équipe à l'étape 4 (réglable : `menu.etapeFonction`). Avant, ces choix n'apparaissent pas du tout (pas de bouton grisé). Les tutoriels courts et les quêtes du jour suivent : une quête qui demande un mode pas encore ouvert n'est jamais tirée. Un joueur déjà avancé voit ce que son étape a ouvert ; un joueur qui a déjà choisi l'ordinateur Fort le garde. Pas de raccourci « tout afficher ».
  - Bas du menu : les liens (Nouveautés, Ma sauvegarde, Installer le jeu, Donner mon avis, Signaler un bug, Confidentialité) regroupés derrière un bouton « Plus ».
  - Noms : l'arène devient la **Carrière** et le combat rapide devient l'**Entraînement** (les adresses et les sauvegardes ne changent pas ; « combat rapide » reste le nom du format en une période, en interclub et entre amis).
  - **Entraînement à plusieurs styles** (Corentin, 19/12/2026, maquette validée : https://claude.ai/artifact/FN8mDYogdkdRYxstfrEz7V) : à gauche les styles (Combat de cartes ; Lutte libre, Folkstyle et Réflexe sur le Tapis Libre ; Lutte de plage), au centre les réglages du style choisi sur son illustration, à droite l'essentiel des règles, « Règles complètes » (l'écran Règles pour les cartes, la fiche du jeu pour les autres) et « Combattre ». Réglages : cartes = difficulté, format, durée, adversaire (au hasard ou choisi dans la liste) ; lutte libre et Folkstyle = difficulté, défense automatique ou à la main (et, en lutte libre, l'entraînement guidé par Cocoach) ; Réflexe = niveau de 0 à 12 et le sol ; plage = adversaire (Christophe, le pêcheur, le rival) et difficulté, prise telle quelle. Les combats 3D partent tout de suite, sans leur carte d'accueil, et « Retour » ramène à l'Entraînement. Gains inchangés : ceux de l'Entraînement pour les cartes, rien pour les combats 3D. Les réglages sont retenus dans la sauvegarde (`entrainement`). **Étape 2 (19/12/2026)** : la durée se règle (lutte libre : 2 × 3 min, 1 × 3 min, sprint d'1 min ; Folkstyle : 3 périodes officielles, 3 × 1 min, 1 × 2 min ; Olympique : 2 × 3 min, 1 × 3 min, sprint d'1 min depuis le 25/12/2026, le sol allumé par défaut ; plage : 45 s, 1 min 30, 3 min) ; l'adversaire du tapis se choisit parmi l'ordinateur et les coachs du Nexus (Kaï_Sprawl, Léna.Folk, SableNoir, Mat_Olymp ; sans leur prime) ; les aides : « Conseils du coach » au combat de cartes (l'action que jouerait l'ordinateur Fort à ta place s'entoure d'or, étiquette « Conseil », pas pendant un tour guidé ni en auto) et « Signal ralenti » au Réflexe (ta fenêtre de défense × 1,6, l'adversaire n'en profite pas). Chiffres dans `REGLES.primeTime.entrainement`.
  - Le réglage d'épuisement disparaît : valeur fixe, tour 30.
  - Combat auto seulement contre un lutteur déjà battu en jouant soi-même (voir Combat automatique).
  - Grand tutoriel raccourci (environ 2 minutes) ; tutoriels courts ouverts tout seuls à la première visite d'un mode.
  - Espace administrateur retiré des Tournois (il deviendra un outil à part).
- Menu principal en 4 coins : Combat (arène contre l'ordinateur, ou en ligne contre un ami), Collection (cartes débloquées et manquantes, réglage des actions), Fusion, Club (amis, échanges de doubles, marchand).
- Section Combat : bouton « Règles » en haut à gauche (règlement simple, avec un schéma « qui bat qui » ; les chiffres viennent de la configuration) et bouton « Tutoriel » en haut à droite.
- Tutoriel (raccourci le 26/11/2026, environ 2 minutes) : 2 écrans (bienvenue, familles d'actions), puis un combat express de 6 tours avec Lukas Müller contre Logan Steelvern. Pendant les 4 premiers tours, le coach annonce l'action de l'adversaire et seule l'action conseillée est jouable (défense, feinte, attaque, défense spéciale) ; ensuite le joueur joue librement les 2 derniers tours. Collection, fusion, Mon Club et les modes se découvrent ensuite avec le mode histoire et les tutoriels courts. Avant : 5 écrans et une période entière. Le combat guidé ne rapporte pas de booster.
- À la fin du tutoriel : retour au menu ou combat contre l'ordinateur. Un tutoriel suivi en entier double les boosters du combat d'arène suivant en cas de victoire ; le bonus est utilisé par ce combat, gagné ou perdu (pas par un abandon).
- Tutoriels courts (ajoutés le 26/11/2026), un par style de jeu : les combos, le format Enchaînement, la durée infinie, l'arène, le tournoi individuel, le tournoi par équipe et le combat entre amis. Chacun : 2 ou 3 écrans (règles et stratégie), puis une partie d'essai du mode (sauf le combat entre amis, qui ne se joue pas seul). Ils sont regroupés dans le menu Combat (« Tutoriels courts ») et proposés sur l'écran de chaque mode (combat rapide : combos, Enchaînement, infini ; arène ; tournois ; entre amis).
  - Partie d'essai : lutteur d'essai équilibré avec un deck qui montre le style. Depuis le 27/11/2026, elle commence par des **tours guidés**, comme le grand tutoriel : seule l'action conseillée est jouable, et l'ordinateur joue en face l'action qui la fait réussir (le coach ne dévoile pas l'action adverse). Ensuite, la suite du combat se joue librement, avec quelques conseils.
    - Combos (3 périodes) : Sprawl puis Simple jambe (Contre-temps), un tour de respiration (Sprawl contre une défense : personne ne marque, ce qui coupe la série de réussites et évite une tentative de tombé qui finirait l'essai), puis Matraquage et Ceinture arrière (Passage dans le dos).
    - Enchaînement : séquence 1 Matraquage, Ceinture arrière (combo), Parade ; séquence 2 Contre en 1re action, qui brise la chaîne adverse.
    - Durée infinie : contre Cocoach au niveau Rare, ordinateur normal (quel que soit son niveau réel) : Parade, Simple jambe, Feinte.
    - Carrière : Défense, Feinte, Attaque, Contre (les 4 règles de base).
    - Le lutteur d'essai et son adversaire ont 70 d'endurance (`tutoriel.enduranceEssai`) : rien ne rate pendant les tours guidés. Un test rejoue chaque tour guidé contre tous les lutteurs communs et vérifie qu'il réussit.
    - Une partie d'essai gagnée rapporte un **booster classique, une fois par tutoriel** ; pas de progression ni de quête. En durée infinie, Cocoach ne monte pas de niveau. Arène : ordinateur facile. Tournois d'essai : gratuits, 6 lutteurs pour l'individuel, l'équipe de Mon Club pour l'équipe, sans aucun gain ; refusés si un tournoi est en cours.
  - Un tutoriel n'est proposé que si le joueur a accès au style de jeu : sinon le bouton est grisé avec la raison (le tournoi par équipe demande Mon Club au niveau voulu avec 5 lutteurs).

### Coup de pouce de Darius (06/12/2026)
- Sur les écrans de menu (ceux qui ont la barre d'onglets du bas), après **5 secondes** sans toucher l'écran
  (`REGLES.coupDePouce.inactiviteMs`), un petit rond doré avec le visage de Darius clignote : sur l'accueil, juste au-dessus de la carte « Mon lutteur » ; ailleurs, en bas à droite.
  Il ne vient **qu'une fois par écran** (il revient quand on change d'écran) et disparaît dès qu'on touche ailleurs.
- Jamais pendant un combat, le tutoriel, un combat en ligne, ni par-dessus une fenêtre ou une scène déjà ouverte.
- Un appui ouvre une bulle de Darius qui dit, en une phrase, la chose la plus utile à faire, dans cet ordre :
  cadeau du jour, récompenses à ouvrir, Tournoi de Noël (combat ou récompense), Championnat (duels à jouer),
  quête en cours du mode histoire, inscription au Tournoi de Noël, quête du jour, sinon la Carrière.
  Boutons « Plus tard » et celui qui y mène ; « Compris » si le joueur est déjà sur le bon écran.
- Actif pour **tous les joueurs pendant leurs 10 premiers jours** (`joursNouveau`) : depuis leur premier jour de jeu,
  ou, pour les joueurs d'avant, depuis le premier jour où leur téléphone voit le coup de pouce. Ensuite, il se
  rallume (ou se coupe) dans **Profil → Réglages → Conseils de Darius** (réglage gardé sur le téléphone).
- Règles : `src/page/coup-de-pouce.ts` (tests : `tests/coup-de-pouce.test.ts`) ; affichage : `src/page/ecrans/coup-de-pouce.ts`.

### Collection

- Ordre des sections (28/11/2026) : en tri par niveau ou par rareté, « Champions du Monde » en premier (les 12 cartes, les cartes montées Champion par fusion comprises), puis « Créateurs » (cartes des codes créateurs), puis les autres niveaux. Dans chaque section, les cartes possédées sont rangées de la plus haute rareté actuelle à la plus basse. Une carte ouverte ou verrouillée s'affiche centrée, avec une croix pour fermer ; la fenêtre commence sous la zone protégée du haut de l'iPhone (heure, batterie, encoche) et finit au-dessus de la barre d'accueil, pour que la croix reste toujours accessible (0.90.1, Corentin, 05/12/2026).
- Carrière (28/11/2026) : avant le combat, présentation de l'adversaire (illustration de présentation WBC Studio, avec ses stats et « Voir sa carte » ; sinon sa carte). Boss à réaffronter : vignette, rareté et stats ; boss choisi : sa carte complète.
- Au départ, le joueur possède 5 cartes : la moins rare de chaque nation. La collection compte les exemplaires de chaque carte et son niveau de fusion.
- Boosters : classique (3 cartes, 75 % des boosters) ou rare (5 cartes, 25 %). Les cartes sont tirées parmi les 120, doublons possibles, avec des chances relatives de 50 (commune), 30 (rare), 15 (épique) et 1 (légendaire).
- Ouverture d'un booster : le paquet fermé s'affiche, puis chaque appui sur l'écran révèle une carte (avec « Nouvelle ! » ou « Double » et un éclat aux couleurs de sa rareté) ; à la fin, un récapitulatif montre toutes les cartes obtenues. Un bouton « Tout voir » passe directement au récapitulatif. L'aide « Touche l'écran pour la carte suivante » est en haut, sous le titre, pour ne jamais cacher le bas d'une carte (28/11/2026) ; une carte plus haute que l'écran se fait défiler.
- Carrière (0.69.8, choix de Corentin, point 7 de la file JARVIS) : **1 booster pour chacune des 5 premières victoires du jour** (revanches des boss comprises ; `REGLES.collection.boostersParJour.carriere`), puis **+3 pièces** par victoire (`dollarsApresPlafondCarriere`) ; compteur « Boosters du jour en Carrière : x/5 » sous le paquet. Les boosters « nation battue » et le bonus du tutoriel restent en plus, hors plafond. **Consolation** (0.69.8) : seulement en **combat classé** (contre un joueur ou l'ordinateur quand personne n'est trouvé ; pas sur un abandon), **booster rare** toutes les 2 défaites d'affilée, **3 par jour au plus** ; plus de consolation en Carrière. En ligne (mode collection) : 2 boosters par victoire (une victoire par abandon ne compte qu'après 5 tours). **Plafonds par jour** (0.69.6, choix de Corentin, façon Clash Royale) : en **combat classé**, les boosters des victoires s'arrêtent à **8 par jour** (5 avant la 0.70.0) (contre un joueur ou l'ordinateur quand personne n'est trouvé ; compteur « Boosters du jour en classé : x/8 » avant le combat et sous le paquet ; depuis la 0.70.0, tous les compteurs du jour — Carrière, classé, consolation — sont aussi en bloc « Boosters du jour » à la fin de l'écran Quêtes du jour) ; **entre amis**, **3 boosters par jour contre un même adversaire** (faille T7, ferme à boosters). Au-delà, la victoire rapporte encore ses médailles. Remise à zéro chaque jour (heure de Paris). Les combats déjà récompensés sont gardés en mémoire sur les **200** derniers (B-F).
- **Choix du lutteur avant un combat** (depuis le 28/11/2026, version 0.30.0), sur tous les écrans de choix (Carrière, Entraînement, défis des créateurs, ordinateur en ligne, tournoi individuel, saison, combats en ligne et entre amis) : filtre par rareté (niveau actuel de la carte, fusion comprise : Toutes, Commune, Rare, Épique, Légendaire, Champion ; seulement les raretés présentes) et tri « Par nation » ou « Les plus puissants d'abord ». Les boutons de nation restent. Les choix sont gardés jusqu'à la fermeture du jeu.
- **Puissance** d'une carte (badge ⚡ sur chaque lutteur du choix) : son pourcentage de victoires en combats simulés, à son niveau actuel, contre des adversaires tirés au hasard parmi les 120 lutteurs (400 combats par niveau, moitié ordinateur au hasard, moitié ordinateur fort ; actions par défaut, sans étoiles). Calculée à l'avance par `npm run puissance` (fichier généré `src/page/puissances.ts`), à relancer après un changement de règles ou de chiffres. Une carte créateur a la puissance du Champion du Monde de sa nation. Les cartes Noël ont leur propre note (03/12/2026, ajoutées à la fin du calcul sans recalculer les autres) ; sur les cartes séries et pleine image (Noël, carte Personnage stylisée), la puissance s'affiche dans un **médaillon doré** en haut à droite (esquisse choisie par Corentin, 03/12/2026), sur la grande carte comme sur la mini.
- Tri de la collection : par rareté de base, par nation, par nombre de fusions (montées de rareté et étoiles) ou par rareté actuelle (fusion comprise). Le choix est gardé.
- La collection et les decks sont gardés dans le navigateur du téléphone, en attendant les comptes joueurs. Un mode test débloque toutes les cartes.

### Social

- Boutique : boosters à acheter en $ (classique 10 $, rare 25 $, épique 63 $ depuis le 28/11/2026).
- Booster épique (28/11/2026) : 8 cartes, dont au moins 1 épique et 3 rares (les 4 autres au hasard, comme d'habitude ; les cartes garanties sont révélées en dernier). Prix : 2,5 fois le booster rare (62,5 $, arrondi à 63 $). Aussi gagné : en bonus des 3 quêtes du jour réussies (à la place du booster rare), pour chaque nation battue en Carrière (en plus des 2 ou 3 boosters), pour un tournoi gagné (à la place du booster rare), et bientôt avec un code créateur. Paquet violet.
- **Mercato saisonnier** (branche monde-ouvert, 08/12/2026 ; remplace le « Transfert de lutteur » et ses 3 offres par jour) : un double d'une carte de la collection la plus récente (aujourd'hui : Noël) contre une carte choisie dans la collection Classique (hors cartes cachées) ; on garde toujours au moins un exemplaire de la carte donnée ; la carte Classique arrive **au niveau du double** (Légendaire ou Champion du Monde) : nouvelle, elle arrive à ce niveau ; possédée plus bas, elle monte à ce niveau ; possédée à ce niveau ou plus haut, on reçoit un exemplaire en plus ; **un échange par jour** (`REGLES.mercato.parJour`). Règles : `src/moteur/mercato.ts`, tests : `tests/mercato.test.ts`.
- Transfert entre amis (anciennement « échange ») : une salle avec un code de 4 lettres. Chacun voit les doubles de l'autre et propose un de ses doubles ; le transfert se fait quand les deux acceptent les mêmes cartes. Changer d'offre annule l'accord.
- Liste d'amis : chaque coach affronté en ligne ou avec qui on a fait un transfert y apparaît, avec les victoires, défaites et transferts.
- **Amis en ligne (Corentin, 04/12/2026)** : dans Social › Mes amis, à côté du pseudo d'un **ami mutuel** (chacun dans la liste de l'autre), des **icônes seules** : **⚔️ combat amical** et **🔄 échange de doubles** quand l'ami est en ligne et libre (🟢 devant son pseudo ; 🟠 = en combat : pas d'invitation possible), et **💬 message privé** (avec un compte ; pastille rouge = message non lu). Pas de combat classé entre amis.
  - **Invitation** : toucher ⚔️ ou 🔄 ouvre la salle (combat avec les collections, ou salle de transfert) et envoie l'invitation à cet ami. Chez lui, une petite fenêtre « ⚔️ X te défie en combat amical ! Accepter / ✕ » (ou « 🔄 X te propose un échange de doubles ») : il entre dans la salle **sans code à taper**. Valable 45 secondes. **Jamais pendant un combat** ni une autre fenêtre (même règle que les invitations au combat classé) ; ✕ prévient l'autre « X ne peut pas maintenant ».
  - **Message privé** : fenêtre de conversation (les **50 derniers messages** gardés), même filtre que le chat général (plus strict pour les moins de 15 ans), un joueur mis en pause dans le chat l'est aussi ici ; « Signaler » sous un message de l'ami (part chez l'administrateur) ; « Bloquer et retirer de mes amis » (l'amitié n'est plus mutuelle : plus d'invitation ni de message). L'ami reçoit « 💬 X t'a écrit un message. Lire ».
  - **Voir le profil** (👤, Corentin, 04/12/2026) : à côté de 💬, pour un ami mutuel avec un compte. Fenêtre : pseudo, niveau du compte, sa carte Personnage en grand (avec sa photo acceptée), et le bilan entre vous (victoires et défaites pour toi, transferts). Chaque joueur avec un compte et au moins un ami publie son profil (pseudo, niveau, fiche de sa carte) à l'ouverture de l'accueil, au plus une fois par jour ou dès qu'il change (`messagePrive`, action `publierProfil`, rangé dans `profilsAmis/<uid>`, illisible directement). Le serveur ne le rend qu'à un **ami mutuel** (action `profil`). Profil pas encore publié : « il apparaîtra quand ton ami ouvrira le jeu à jour ».
  - **Ordre de l'onglet Amis** (04/12/2026) : « Mes amis » en premier, puis l'invitation, le pôle et le transfert entre amis.
  - **Fiche d'un joueur pour l'administrateur** (Corentin, 04/12/2026) : l'administrateur ouvre la fiche de n'importe quel joueur depuis la liste « Joueurs avec un compte » du tableau de bord (toucher le pseudo), le chat général (lien « Profil » à côté de « Muet 24 h ») et Mes amis (👤). Le serveur lui rend le profil de tout joueur (même double vérification que ses autres pouvoirs). Bloc **« 🎁 Offrir un cadeau »** : n'importe quel cadeau d'événement (même liste et mêmes quantités que les événements cadeau : boosters, buffs, cartes, pièces, jours de pass, pack mystère, cadeaux de Noël) avec un motif que le joueur voit. Fonction `crediter` avec `uid` et `cadeau` (règles `demandeOffre`, testées) ; le joueur le reçoit dans sa boîte à récompenses à sa prochaine visite de l'accueil. L'ancien bloc « Créditer un joueur » par e-mail (Profil) reste.
  - **Mutuel** : quand je vois un ami en ligne, le jeu note le lien `amisUid/<moi>/<lui>` (base en direct) ; mutuel quand les deux liens existent. Firebase refuse une invitation (`appelsAmis/<lui>/<moi>`) si l'amitié n'est pas mutuelle ; le serveur (fonction `messagePrive`) vérifie aussi les deux liens. La fiche « en ligne » porte `occupe` (en combat). Un joueur caché de la liste des joueurs en ligne (Profil) n'apparaît pas en ligne pour ses amis.
  - **Technique** : règles `functions/src/amis-regles.ts` (testées : `tests/amis-en-ligne.test.ts`), données `src/page/amis-en-ligne.ts`, écrans `src/page/ecrans/amis-en-ligne.ts`, serveur `functions/src/messages-prives.ts` ; Firestore `conversations/<uidA_uidB>` et `messages/` (lus par les deux membres, écrits par le serveur). Chiffres : `REGLES.amisEnLigne` (45 s, relecture 30 s, 50 messages, 2 s entre deux messages).
- Sans serveur, ces transferts reposent sur la confiance entre amis ; Firebase les sécurisera.
- Pour les tests : un bouton « Ouvrir un booster (test) » dans la Collection.

### Revenir chaque jour (27/11/2026)

- Récompense du jour : un bloc « 🎁 Récompense du jour » en haut du menu, juste sous l'objectif du mode histoire (depuis le 28/11/2026, l'objectif est la première chose qu'on voit sous l'en-tête), tant qu'elle n'est pas récupérée, avec un calendrier de 7 cases (J1 à J7, cases faites cochées, case du jour entourée) et un bouton « Récupérer » qui ouvre la récompense comme un booster.
- Calendrier : J1 5 $, J2 1 booster, J3 10 $, J4 1 booster, J5 15 $, J6 1 booster + 5 $, J7 1 booster rare ; puis il recommence. Un jour manqué ne fait rien perdre : on reprend à la case suivante. Jours du téléphone (minuit, comme les quêtes du jour).
- Bonus de retour : après au moins 7 jours sans jouer, Darius accueille le joueur (« Content de te revoir, Coach … ! ») avec 1 booster rare dans la boîte à récompenses, une fois tous les 30 jours au plus.
- Notifications (28/11/2026) : proposées une seule fois, après la première récompense du jour (« Veux-tu un rappel quand ta récompense du jour est prête ? » : « 🔔 Oui, me prévenir » ou « Plus tard »), avant les scènes de l'histoire ; ensuite le réglage reste sous « Plus » → « Notifications » (activer, ne plus recevoir, explication si elles sont bloquées). Android : partout ; iPhone : seulement si le jeu est installé sur l'écran d'accueil (le jeu explique comment). Le jeu ne fait que s'inscrire (Firebase Cloud Messaging) ; c'est Corentin qui envoie, depuis la console Firebase : un rappel quotidien automatique et ses annonces (mode d'emploi dans `firebase/LISEZ-MOI.md`). Pas de notification personnalisée (il faudrait un serveur payant). Toucher une notification ouvre le jeu.
- Chiffres dans `REGLES.quotidien`.

### Inviter un ami : parrainage (27/11/2026)

- Bouton « 📨 Inviter un ami » : en haut de Social, dans le Classement (onglet Amis) et sous « Plus » en bas du menu. Il ouvre le menu de partage du téléphone (sinon, le lien est copié) avec un texte et le lien perso du joueur : `…/?parrain=<identifiant de coach>&de=<pseudo>`.
- Le lien perso fait entrer dans la bêta fermée sans code d'invitation.
- Nouveau joueur arrivé par ce lien : « Coach X t'invite ! » sur l'écran du pseudo, 1 booster rare de bienvenue dans la boîte à récompenses, et le parrain devient son ami. Un seul parrain par joueur.
- Le parrain est récompensé quand son ami crée un vrai compte (Google ou e-mail) : 1 booster rare par ami, plus une carte légendaire au hasard au 3e ami ; au plus 10 parrainages récompensés (les suivants deviennent quand même amis). Il le découvre au lancement suivant ou en ouvrant Social (bulle « Coach Y a rejoint le jeu grâce à toi ! »).
- Joueur qui jouait déjà et ouvre le lien d'un ami : pas de parrainage, mais les deux deviennent amis (chacun dans la liste d'amis de l'autre, donc dans le classement Amis).
- En ligne : Firestore `parrainages/<filleul>` (créé une seule fois, avec un vrai compte) et `amities/<joueur>_<ami>`. Le parrain ne cherche ces fiches que s'il a déjà partagé son lien.
- Chiffres dans `REGLES.parrainage`.

### Tableau de bord des abandons (point 18, 28/11/2026)

- Nouvelles fiches de parcours anonymes (seulement si le joueur a accepté les statistiques et a 15 ans ou plus) : « ouverture » une fois par jour (jours depuis l'arrivée, quête en cours, niveau de compte, jours passés sur cette quête ; depuis la 0.69.6, bug B-D : le jour n'est marqué « compté » que si la fiche peut partir, et la fiche du jour est faite dès que le joueur donne son accord) ; « depart » quand le jeu passe en arrière-plan ou se ferme (écran affiché, secondes de jeu) ; « quete_passee » (quête passée avec ⏭). La page de confidentialité le dit.
- Écran caché `#tableau` (adresse du jeu suivie de #tableau), lisible seulement par un administrateur : document `admins/<identifiant>` créé à la main dans la console Firebase (l'écran affiche l'identifiant à utiliser). Il montre : joueurs suivis, retours après 1, 7 et 30 jours, joueurs arrêtés (7 jours sans jouer) et la quête où ils se sont arrêtés, quêtes les plus longues (jours en moyenne), quêtes passées, dernier écran avant de partir, quête en cours de tous les joueurs, durée moyenne d'une session.
- Calculs dans `src/page/tableau.ts` (sans affichage, testés).

### Codes créateurs (28/11/2026)

- Pour les créateurs de contenu lutte (YouTube, TikTok, Instagram, clubs, athlètes). Champ « Code créateur » dans la zone « Challenge ton Créateur » (depuis le 28/11/2026 ; avant : en bas de Social), et « Plus » → « Code créateur » y mène.
- Chaque code s'entre une fois par joueur (un joueur peut entrer les codes de plusieurs créateurs) : il reçoit la **carte du créateur**, Champion du Monde (statistiques, actions et action de Champion du Champion du Monde de la nation choisie pour ce créateur ; le nom du créateur, son image s'il en a une, origine « Créateur »), et **un booster épique**, révélés comme un booster. Le « créateur soutenu » est le dernier code entré (« Tu soutiens … » dans Social).
- **Illustrations manga des créateurs** (depuis le 28/11/2026, version 0.28.0), faites d'après leurs photos avec leur accord : Tengiz, Resul, Christophe, Quentin (depuis la version 0.29.0) et Cocoach (carte créateur, images verticales, version 0.31.2 ; `public/createurs/<code>/` : carte, présentation, visage ; liste dans `src/page/illustrations-createurs.ts`). Elles passent avant l'image notée dans Firebase. Un créateur sans illustration garde un portrait dessiné.
- Codes créés par Corentin dans la console Firebase, sans mise à jour du jeu : Firestore `createurs/<CODE>` (nom, nation, image, actif). Un code désactivé ne marche plus, mais ceux qui l'ont utilisé gardent leur carte. Chaque soutien est noté (`soutiens/<joueur>_<CODE>`) pour compter les joueurs amenés par chaque créateur. Mode d'emploi : `firebase/LISEZ-MOI.md`.
- Les cartes des créateurs sont gardées dans la sauvegarde (avec la fiche du créateur), comme les cartes secrètes : jamais dans les boosters.
- **Challenge ton Créateur** (28/11/2026, remplace le défi du créateur) : nouvelle tuile du menu « Challenge ton Créateur » (avec Social, quête 9 du mode histoire). Le champ du code créateur y est (il quitte Social ; « Plus » → « Code créateur » y mène). Un code **débloque le créateur** et donne un booster épique ; sa carte Champion du Monde se gagne en relevant son 1er défi (ceux qui l'avaient déjà la gardent).
- **Instagram des créateurs** (30/11/2026, Corentin) : dans « Challenge ton Créateur », chaque créateur a un petit bouton rond (appareil photo, à côté de 🃏) qui ouvre son compte Instagram dans un nouvel onglet, sans plier ses défis. Comptes dans `INSTAGRAM_CREATEURS` (`src/page/createurs.ts`), adresses sans paramètres de partage : Cocoach cocoach_wrestling, Christophe christophe_clavier, Quentin quentinsticki, Resul resuladili, Tengiz tengiz_dalakishvili, Malik kdrv_74. Un créateur sans compte enregistré n'a pas de bouton.
- **Chasse aux créateurs et codes secrets** (30/11/2026, choix de Corentin) : le code qu'un créateur partage est l'identifiant de sa fiche Firebase (`createurs/<CODE SECRET>`), et la fiche porte son **nom public** dans le champ `id` (ex. MALIK : sa carte, ses défis, son Instagram). Le jeu ne peut plus lister les fiches (règles : lecture d'une fiche par son code seulement) ; la liste publique des créateurs actifs (sans code) vient de la fonction serveur `createurs`. Une fiche sans `id` garde son code comme nom public (anciennes fiches). Dans « Challenge ton Créateur », bloc **« 🔎 Chasse aux créateurs x / n »** : créateurs débloqués sur tous ceux qui existent (Cocoach compris), sans dévoiler les autres, et nombre de créateurs dont les 4 défis sont relevés ce mois-ci. **Récompense du mois** quand tous les défis de tous les créateurs existants sont relevés : 1 carte Champion du Monde au hasard, 2 boosters épiques et, la 1re fois, le cadre « Chasseur de créateurs » (`REGLES.challenges.tousLesCreateurs`), une fois par mois, dans la boîte à récompenses.
- Page Challenges (version 0.31.3) : chaque créateur est un bloc dépliable. En-tête : présentation de sa carte, nom, défis faits ce mois-ci (« 2/4 », ✓ si tous faits), un petit bouton 🃏 qui ouvre sa carte joueur en grand (sans plier ni déplier) et une flèche ; toucher l'en-tête cache ou montre ses 4 défis. Tous les blocs sont dépliés à l'ouverture de la page.
  - **Cocoach** est le premier créateur : code **COCOACH**, intégré au jeu (pas de fiche Firebase). Sa carte « créateur » (statistiques du Champion du Monde d'Europe, comme tout créateur) est à part de sa carte secrète des Jeux Olympiques.
  - **La même série de 4 défis pour chaque créateur**, à relever dans l'ordre, contre sa carte, en combat classique de 3 périodes, en jouant soi-même (pas de mode auto) : 1. le battre (ordinateur normal, Facile, 1 point) : sa carte la 1re fois, sinon 1 exemplaire, + 1 booster ; 2. le battre contre l'ordinateur fort (Moyen, 2 points) : 1 exemplaire + 1 booster rare ; 3. le battre par tombé, ordinateur fort (Difficile, 3 points) : 1 exemplaire + 1 booster épique ; 4. le battre sans perdre une période avec une carte commune ou rare, ordinateur fort (Expert, 5 points) : 2 exemplaires + 2 boosters épiques, et la 1re fois le cadre « Créateur · Nom ».
  - Le 1er de chaque mois, tous les défis repartent de zéro. Un défi n'est compté qu'une minute au moins après le précédent.
  - **Division Challenge** (4e onglet du Classement, « 🎯 Challenge », Tous / Amis / Pays) : points des défis relevés dans le mois. Fin du mois : 1 booster rare dès 5 points, 1 booster épique dès 15 points, et pour le Top 10 un booster épique de plus et le badge « 🎯 Challenger » à côté du pseudo le mois suivant. En ligne : Firestore `challenges/<mois>/joueurs/<identifiant>` (au plus +5 points par envoi, 60 secondes au moins entre deux envois, jamais en baisse).
  - Chiffres dans `REGLES.challenges` ; logique dans `src/page/challenges.ts` (testée).

### Médailles et $

- Deux monnaies : les médailles mesurent la progression (jamais dépensées) ; les $ se dépensent (boosters, inscriptions aux tournois).
- Médailles : +1 par victoire contre l'ordinateur, +2 par victoire en ligne (dans les deux modes de salle ; boosters seulement avec nos collections).
- Toutes les 5 médailles gagnées : +10 $.
- Les médailles et les $ gagnés sont rangés dans le premier booster de la récompense, et révélés comme des cartes (médaille d'or, billet), puis dans le récapitulatif. Une récompense sans cartes s'ouvre quand même, dans un booster « Récompense ».
- Les récompenses en boosters restent (arène, en ligne, consolation, bonus du tutoriel).
- Médailles et $ s'affichent en haut du menu et de Social. Au départ : 0 médaille, 0 $.
- **Barre des ressources partout** (étape 1 des idées « façon jeu mobile », Corentin, 04/12/2026) : niveau de compte (avec sa jauge ; un toucher dit combien de médailles manquent), médailles et pièces (le + ouvre la Boutique) forment une barre **fixée en haut** de l'accueil et de tous les écrans qui ont la barre d'onglets du bas (Boutique, Collection, Club, Social, Tournois, Pass…), visible même quand on fait défiler ; elle se cache aux mêmes moments que les onglets (combat, fin de combat, écrans de départ). Elle remplace les porte-monnaie propres à chaque écran.
- **Accueil réorganisé** (étape 2 des idées « façon jeu mobile », Corentin, 04/12/2026) : à droite du profil, **3 boutons carrés** : Amis (écran Social), Nouveautés (cloche : les 3 dernières nouveautés) et Réglages (engrenage : Profil, menu « Plus » ouvert) ; la pastille du **Pass** passe sous ces 3 boutons. Le profil affiche la division en court (« Bronze · 0 pts »). Les ronds montrent un **minuteur** (⏱) : Quêtes du jour (jusqu'à minuit, heure de Paris), Noël (fin de la quête de la semaine), Cadeau du jour quand il est déjà pris ; minuteurs cachés sur les écrans très bas. Au-dessus des boutons du bas, une **jauge de récompense** : médailles gagnées vers le prochain palier (« +10 dans N médailles »). Calcul des temps : `src/page/temps-restant.ts` (testé).
- **Mon équipe et le coach** (étape 3 des idées « façon jeu mobile », Corentin, 04/12/2026) : en haut de la Collection, **5 lutteurs d'équipe** (en plus de Mon Club, qui garde ses places, ses niveaux, ses boosters, la saison et la puissance du pôle) et un **coach**. Places : **3 au départ**, la 4e avec la quête « Premier tournoi » et la 5e avec « Conquête » du mode histoire (`REGLES.equipe`). Le bouton **« Voir toute ma collection »** sous l'équipe dévoile les onglets de la collection. La fiche d'une carte propose « Mettre dans mon équipe » / « Retirer » et « Choisir comme coach » (le coach ne peut pas être aussi dans l'équipe). **Coach** : la carte Personnage par défaut (sinon la première carte possédée hors de l'équipe) ; il joue **tous les modes solo sans écran de choix** : Carrière, entraînement, défis créateurs, combat classé contre l'ordinateur, tournoi individuel (il s'inscrit), et en ligne en mode « vos collections » (il part tout de suite, sauf si le combat automatique peut encore être coché) ; en mode « cartes de base », le choix reste libre. **Tournoi par équipe** (contre l'ordinateur, interclub de la saison) : les 5 lutteurs de Mon équipe (il faut toujours Mon Club au niveau 5). **Bonus d'équipe** (en force) sur les 6 cartes (équipe + coach) : par famille (**même nation, même famille d'action spéciale, même série**), palier 1 à 2 cartes **+2 %**, palier 2 à 4 cartes **+4 %**, palier 3 à 6 cartes **+7 %** ; les familles s'additionnent (21 % au plus). Il compte **partout** : le coach en solo et en ligne (annoncé à l'autre téléphone, borné), les 5 lutteurs en tournoi par équipe ; l'équipe de l'ordinateur a aussi le sien et remplace l'ancien bonus de nation, gardé seulement pour le Championnat par équipe du pôle (vérifié par le serveur). Le verrouillage d'une équipe inscrite et les blessures viennent à l'étape 4. Logique : `src/page/mon-equipe.ts` (testée). **Retirer / Changer** (Corentin, 04/12/2026) : sur la fiche d'une carte de l'équipe, « Retirer de mon équipe » est un bouton **rouge**, avec à côté **« Changer »** : la fiche se ferme, l'écran descend aux cartes de la collection et un bandeau fixe guide le choix de la remplaçante (1er appui : la carte est mise en surbrillance ; 2e appui sur la même : l'échange est validé, elle prend la même place ; « Annuler » sort du choix). Une carte non possédée, déjà dans l'équipe ou le coach est refusée avec un message. Changer de série dans la Collection garde la position de l'écran. **Fenêtre de choix** (« + Ajouter » et « + Coach », signalement d'un joueur, 04/12/2026) : le 1er toucher sur une carte la montre **en grand** (statistiques, actions, pastilles) par-dessus la liste, avec le bouton « Ajouter à mon équipe » (ou « Choisir comme coach ») ; toucher à côté de la carte, la croix ou « Retour au choix » ramène à la liste.
- **« Infos / Utiliser »** (0.92.0, 05/12/2026, demande de Corentin, façon Clash Royale) : dans la Collection, le 1er toucher sur une carte possédée hors de l'équipe et du coach ne montre que deux boutons sous la carte, **« Infos »** (la fiche de la carte) et **« Utiliser »** ; toucher ailleurs les referme. Les cartes de l'équipe et le coach ouvrent directement leur fiche ; une carte à gagner, sa fiche verrouillée. Dans la fiche d'une carte hors de l'équipe, un seul bouton **« Utiliser »** remplace « Mettre dans mon équipe » et « Choisir comme coach » (choix de Corentin). « Utiliser » : « Sélectionne une carte à remplacer », les places de l'équipe et le coach bougent, la carte choisie est rappelée en bas de l'écran avec « Annuler » ; toucher une carte de l'équipe la remplace à la même place, une place vide reçoit la carte, le coach est remplacé ; la carte remplacée retourne simplement dans la collection (choix de Corentin). Équipe engagée dans le championnat : message 🔒 habituel. Règle sans affichage : `utiliserCarte` (src/page/mon-equipe.ts), testée.
- **« Infos / Changer » dans Mon équipe** (07/12/2026, demande de Corentin) : toucher le coach ou un lutteur de l'équipe montre deux boutons sous la carte, **« Infos »** (sa fiche) et **« Changer »** (la liste des cartes qui peuvent prendre sa place ; pour le coach, les cartes de l'équipe en font partie). La liste a en haut, toujours visibles pendant le défilement, le titre, une croix ✕ qui la ferme et revient à la Collection, et deux rangées de filtres : **Collection** (Base, Classique, Créateurs, Noël, Mon lutteur, Marques, Grand Champion : seulement celles présentes) puis **Rareté** (de Commune à Champion du Monde) ; les filtres restent choisis pendant la partie. La liste contient toutes les cartes possédées, de toutes les collections (Noël, Classique, Marques, Grand Champion compris ; signalement de Corentin, 07/12/2026), et les boutons de filtre passent à la ligne pour être tous visibles. Une place vide « + Ajouter » ouvre directement la liste. Équipe engagée dans le championnat : la fiche s'ouvre directement, comme avant. Les autres écrans de choix (Carrière, tournois, en ligne…) n'ont pas ces filtres : l'équipe ou le coach actuel y est placé tout seul (choix de Corentin).
- **Récap sur les petites cartes** (07/12/2026, demande de Corentin) : partout où une carte apparaît en petit (Collection, cartes gagnées, listes de choix, accueil…), le dernier tiers de la carte montre, sur un voile un peu transparent qui laisse voir l'illustration : ligne 1, les chiffres de force, récupération (en %) et endurance, chacun dans une case ; ligne 2, une bulle par action, à la couleur de sa famille (attaque orange, défense verte, contre violet, feinte jaune), avec son coût en endurance. Chaque chiffre est comparé aux 120 lutteurs : dans les 25 % les plus forts il brille fort (or, halo qui pulse), dans les 25 % suivants il brille un peu, sinon il reste normal (parts dans `config.ts`, `recapPartFort` et `recapPartLeger` ; règle `src/page/recap-carte.ts`, testée). Ancien modèle de carte (cadre et fenêtre) : le récap prend la place de la nation dans le cadre sombre du bas. Une carte qui a un badge de collection (Noël, Classique, Créateur, Team Boxing Squad, Grand Champion, Mon lutteur, Marques) le montre à droite, juste sous la bulle de puissance (07/12/2026, soir : avant, en haut à gauche). Dessin validé par Corentin (07/12/2026) : chaque chiffre est écrit sur une plaque peinte (icône à gauche : poing pour la force, goutte et flèche ronde pour la récupération, cœur pour l'endurance ; cadre acier, doré pâle ou or brillant selon l'éclat), et chaque coût sur une bulle peinte (pierre de la couleur de la famille, anneau doré) ; images dans `public/ui/recap/`. Sur les cartes à illustration pleine, le récap laisse voir l'image : plaques légèrement transparentes (un peu à un chiffre normal, moins à un chiffre élevé, pas du tout à un chiffre exceptionnel), bulles un peu transparentes, voile du fond plus léger.
- **Carrière allégée** (07/12/2026, demande de Corentin) : juste sous la carte de l'adversaire à battre viennent le coach proposé (avec « Changer »), « Combattre avec … » et le combat auto. La liste des boss à réaffronter n'est plus en dessous : elle est sur un second panneau, qu'on ouvre en glissant vers la gauche (ou avec « Boss à réaffronter › ») ; on revient à l'adversaire actuel en glissant vers la droite (ou « ‹ Adversaire actuel »). Deux points sous le panneau montrent où l'on est. Sans boss battu, l'écran n'a qu'un panneau.
- **D1 par équipe 🇫🇷**, championnat entre joueurs (étape 4, Corentin, 04/12/2026 ; nom dans `CHAMPIONNAT.nom`) : événement **programmé par l'administrateur** au tableau de bord (titre, ouverture, durée des inscriptions — 5 jours par défaut —, durée d'un tour — 7 jours par défaut, en minutes pour tester vite ; 2 ou 3 par an). **Inscription : 30 pièces**, avec Mon équipe (5 lutteurs + coach, grades, étoiles, decks et bonus d'équipe), verrouillée jusqu'à l'élimination ou la fin ; **3 changements** au plus (n'importe quel lutteur, pris en compte au tour suivant, Mon équipe suit). Moins de 2 équipes : championnat annulé, inscription remboursée. **Compléter avec ordi** (administrateur, avant la fin des inscriptions) : ajoute N équipes de l'ordinateur (🤖 + nom de ville) d'un niveau au choix — facile (communes de la série de base), moyen (rares et épiques), fort (légendaires et Champions du Monde) — ou les retire toutes ; leurs 5 duels sont joués par le serveur, ordinateur contre ordinateur ; elles sont classées normalement mais ne prennent jamais de récompense (la récompense de leur place passe au joueur suivant). **Jusqu'à 7 équipes** : tout le monde se rencontre, un match par tour, classement final (victoires, puis **victoires du coach en combat classé en ligne pendant la D1**, puis duels gagnés, tombés, points). **À partir de 8** : tableau à **double élimination** (éliminée à la 2e défaite : au moins 2 matchs pour chacun ; nombre impair : une équipe exemptée, qualifiée sans jouer ; la finale oppose la dernière invaincue à la gagnante du tableau des perdants ; tours nommés 1/16, 1/8, 1/4, 1/2, finale) ; classement : finale, puis ordre inverse d'élimination. **Match** : chaque joueur joue ses **5 duels** contre l'équipe adverse jouée par l'ordinateur (niveau fort) ; le plus de duels gagnés l'emporte (égalité : tombés, puis points, puis tirage au sort) ; un duel pas joué à temps (ou abandonné) est perdu. Le serveur tire les numéros de hasard et **rejoue chaque duel** à partir des seuls choix du joueur. **Match gagné : +10 médailles et +30 pièces**. **Récompenses finales** : 1er 2 boosters épiques + 300 pièces ; 2e 1 épique + 100 ; 3e et 4e 1 booster rare + 50 ; les autres 20 pièces (à récupérer, ajoutées au portefeuille par le serveur). **Coach verrouillé** avec l'équipe (il ne compte pas dans les 3 changements ; dans Mon équipe, le toucher ouvre sa fiche avec « C'est ton coach du championnat : il reste le même jusqu'à la fin de ton championnat », 0.92.1, signalement 5PtWuhqA de Corentin, 05/12/2026) : ses victoires en combat classé en ligne contre un joueur (avec la carte coach, pendant les tours, une par minute au plus) départagent les égalités de matchs gagnés et forment le **classement des meilleurs coachs** (équipes inscrites, au moins une victoire ; égalité : place de l'équipe) : 1er 1 booster épique + 200 pièces, 2e 1 booster rare + 100, 3e 1 booster rare + 50, ajoutés à la même récompense à récupérer. **Blessures** (championnat seulement) : dès sa 3e défaite, un lutteur qui perd son duel a 15 % de chances de se blesser (+10 % par défaite suivante) : −10 % de force à son duel du tour suivant (remplacé, la blessure disparaît). Le calendrier avance tout seul toutes les 15 minutes ; **JARVIS annonce dans le chat** les résultats de chaque tour. **Annonce de Darius** (04/12/2026) : quand les inscriptions sont ouvertes, une scène de Darius (une fois par championnat, sur l'accueil, aux joueurs qui ont ouvert Tournois et ne sont pas inscrits) présente le titre, la date limite, l'inscription, le rythme des tours, les blessures, les changements et les récompenses ; l'aide de JARVIS a une question « C'est quoi la D1 par équipe ? ». Écran `#championnat` (bouton « En ligne » du tournoi par équipe dans Tournois). **Cartes de créateurs** (signalement du 05/12/2026, version 0.89.2) : les cartes débloquées par un code créateur sont acceptées ; le serveur relit la liste des créateurs actifs (au plus toutes les 10 minutes) et fabrique leurs cartes comme le jeu (`ajouterCarteCreateur`, src/moteur/createur.ts). Une carte vraiment inconnue est refusée avec son identifiant (« Carte inconnue (…) : remplace-la dans Mon équipe. »). Règles : `src/page/championnat.ts` (testées, communes au serveur `functions/src/championnat.ts`), chiffres `CHAMPIONNAT`.

### Trouver un adversaire (28/11/2026)

- Dans « Combat entre amis », en bas (WBC-07, Corentin, 22/12/2026 : d'abord le tapis à deux, « Rejoindre ton ami » avec un code, puis les cartes entre amis ; avant, il était en haut) : « ⚡ Trouver un adversaire » (en plus des salles avec code). La recherche met en relation avec un joueur qui cherche aussi : d'abord de la même division en ligne, puis ±1 division après 10 secondes, puis n'importe qui après 20 secondes. Le combat se joue avec les collections, en 3 périodes, et compte pour la division en ligne (+25 / −15) avec les récompenses habituelles en ligne.
- L'adversaire trouvé ne devient pas ami automatiquement : bouton « Ajouter en ami » à la fin du combat.
- Personne après 45 secondes (30 avant le 03/12/2026, `classement.rechercheS`) : c'est annoncé clairement (« Aucun joueur disponible : tu affrontes l'ordinateur »), puis combat contre l'ordinateur en 3 périodes (normal jusqu'à Or, fort à partir de Platine), adversaire au hasard. Il compte **à moitié** pour la division en ligne (victoire +12, défaite −7), avec la récompense d'une victoire de Carrière (sans avancer dans la Carrière) ou le booster rare de consolation (0.69.8). À la fin : « Chercher un joueur en ligne » pour relancer la recherche.
- **Premier défi d'un créateur réussi = sa carte, toujours** (Corentin, 02/12/2026). Rattrapage à l'accueil : un joueur qui a réussi au moins un défi d'un créateur (ce mois-ci, ou tous ses défis un mois) sans avoir sa carte la reçoit dans sa boîte à récompenses (« Défi réussi : la carte de … »).
- **Vérification « Dialogues à jour »** (Corentin, 02/12/2026) avant chaque publication : `tests/dialogues-a-jour.test.ts` (scène par étape, chaque mode présenté à son étape d'ouverture, chiffres des textes = config, événement annoncé avec chacune de ses quêtes) et relecture des dialogues touchés (skill /publier, étape 4b).
- **Tout premier combat classé** (Corentin, 02/12/2026) : la recherche ne dure que **15 secondes** (au lieu de 45) pour que le joueur lance vite son premier combat ; ensuite 45 secondes (`classement.premiereRechercheS`, `classement.rechercheS`). « Premier » : aucun combat en ligne encore compté sur ce téléphone.
- **Invitations au combat classé** (Corentin, 03/12/2026) : quand un joueur lance la recherche, il envoie une invitation à **tous les joueurs libres en ligne**. Chez eux, une petite fenêtre s'affiche en haut de l'écran : « ⚔️ *Pseudo* (*division*) cherche un adversaire classé ! **Combattre** » (✕ pour l'ignorer). Elle n'apparaît **jamais** pendant un dialogue, une récompense, une fenêtre ouverte, un écran de chargement, un combat, une salle, une recherche ou le tutoriel, ni avant d'avoir débloqué le combat entre amis ; elle disparaît quand l'invitation a plus de 45 secondes (`classement.invitations.dureeS`). **Premier arrivé** : le premier qui touche « Combattre » rejoint la salle du joueur (écran de chargement, puis combat classé normal) ; c'est Firebase lui-même qui n'accepte qu'une inscription (`invitationsPrises/<joueur>`, règles de la base en direct). Les suivants restent sur la page où ils étaient, avec le message « Un autre lutteur a été plus rapide ». Avant de partir vers un autre adversaire de la file, vers l'ordinateur ou d'annuler, le joueur qui cherche verrouille son invitation (si quelqu'un l'a prise juste avant, c'est lui qu'il affronte). Réglage dans **Profil** : « Invitations au combat classé », activé par défaut (`classement.invitations.activeesParDefaut`). Code : `src/page/invitations-classe.ts`, `src/page/ecrans/invitations-classe.ts`. Écran de chargement de la recherche : 5 illustrations prévues (les 2 de Quentin + 3 nouvelles de Corentin : groupe de lutteurs écoutant leur coach, jeune lutteur de 10 ans émerveillé qui entre dans une salle de compétition, Cocoach dans un hamac sous les cocotiers avec ses chaussures Nemea accrochées et des jeunes en beach wrestling), toutes avec des **chaussures Nemea** ; en ligne depuis le 03/12/2026 (`FONDS_RECHERCHE` dans `src/page/chargement.ts`, fichiers `public/ui/chargement/coach-salle.webp`, `jeune-competition.webp`, `cocoach-plage.webp`, 941 × 1672). Les autres écrans de chargement gardent les 2 illustrations de Quentin.
- Technique : file d'attente dans la base en direct de Firebase (`attente/<identifiant>` : heure, division, proposition et code de salle). Le plus petit identifiant propose, l'autre accepte ; une proposition sans réponse expire au bout de 6 secondes. Calculs dans `src/page/recherche.ts` (testés).

### Classements (28/11/2026, 2e version)

- Trois classements au lieu d'un (avant : un seul classement par points de tous les combats ; la simulation de 4 profils montrait que même un joueur occasionnel finissait Maître dès le premier mois, et que tout le monde restait Maître ensuite) :
  1. **🌐 En ligne** : division du mois, 🥉 Bronze → 🥈 Argent → 🥇 Or → 💠 Platine → 💎 Diamant → 👑 Maître. Seuls les combats en ligne la font bouger : victoire +25, défaite −15 (jamais sous le début de sa division). Barres de plus en plus longues : 100 pour passer Argent, 150 Or, 200 Platine, 300 Diamant, 400 Maître ; en Maître, les points continuent (pour classer les Maîtres). Une saison = un mois : le 1er, **tout le monde repart en Bronze**. Les joueurs sont classés par leur score du mois (barres passées + barre en cours).
  2. **🤖 Ordinateur fort** (à vie) : nombre de victoires contre l'ordinateur fort, en jouant soi-même (pas en mode auto) : Carrière, entraînement et tournois.
  3. **🏅 Saison sportive** (à vie) : saisons terminées, puis palier en cours (score = saisons terminées × 10 + palier).
- Chaque classement se regarde pour 🌍 Tous (50 premiers, et « Ta place » si on est plus loin), 🤝 Amis ou 🏳️ Pays. Les joueurs à 0 ne sont pas listés. Tuile « Classement » du menu à partir de la quête 10 du mode histoire. On n'apparaît qu'avec un compte (sinon : explication et bouton « Créer mon compte ») ; ce qu'on fait avant compte quand même.
- **Fin de saison annoncée** (0.69.6, B-B) : la saison suit le mois en heure universelle (UTC) ; l'écran Classement affiche « Fin de la saison : jeudi 31 décembre à 20 h (heure de ton téléphone) », calculé selon le fuseau du téléphone (20 h la veille à Saint-Barth, 1 h du matin le 1er à Paris en hiver).
- Fin de combat en ligne : « 🏆 Division en ligne +25 » (ou −15, ou « 🎉 Division en ligne Or atteinte ! ») sous le verdict.
- Fin de saison : il faut avoir joué au moins un combat en ligne dans le mois. Récompense de la division atteinte, cadre de saison à poser sur une carte, badge à côté du pseudo la saison suivante, et 1 booster rare de plus pour le Top 10 du mois (classement en ligne).
- Récompenses de fin de saison (si on a joué ; boîte à récompenses, au premier lancement de la saison suivante) : Bronze 1 booster classique ; Argent 1 booster rare ; Or 2 rares ; Platine 3 rares ; Diamant 3 rares + 1 carte épique au hasard ; Maître 3 rares + 1 carte légendaire au hasard ; 🏆 Top 10 du classement général : +1 booster rare (vérifié en ligne ; hors ligne, la récompense attend). Plus un **cadre de saison** (« Saison 1 · Or »), gardé pour toujours, à poser sur une carte de son choix (fenêtre de la carte dans la Collection, « Cadre de saison » ; « Aucun » pour l'enlever) : la carte prend la lueur de la division et un ruban avec le nom du cadre (aussi dans la grille de la Collection). Le badge de la division (ou 🏆) s'affiche à côté du pseudo toute la saison suivante.
- Passage au nouveau système (28/11/2026) : novembre 2026 se termine avec l'ancienne division (et les anciens points), récompensée comme avant ; le 1er décembre, tout le monde repart en Bronze.
- Anti-triche (aussi dans les règles de Firebase) : un combat en ligne n'est compté que 60 secondes au moins après le précédent, une victoire contre l'ordinateur fort 20 secondes au moins après la précédente.
- Anti-triche 0.70.2 (03/12/2026, choix de Corentin, failles T4, T6, T8 et T10 du rapport d'analyse) :
  - T6, plafonds par jour des classements (règles Firebase) : Challenge du mois 60 points par jour du mois ; classement de la semaine 750 points en ligne et 60 en Challenge par jour écoulé de la semaine ; palmarès à vie 150 victoires contre l'ordinateur fort, 50 points de saison et 100 points de carte Personnage par jour depuis l'ouverture du jeu (1er novembre 2026).
  - T8, heure du serveur : le jour des récompenses (cadeau quotidien, quêtes et boutique de Noël, Pass, boosters du jour, Challenge, semaine) suit l'heure du serveur, lue au lancement. Hors ligne, l'heure du téléphone, mais jamais plus de 36 h après la dernière heure du serveur connue.
  - T4, Championnat par équipe : une rencontre gagnée 5/5 doit avoir duré 1,5 fois plus longtemps que le minimum ordinaire ; le serveur compte les 5/5 de suite (alertes/<joueur>) et le tableau de bord les signale à partir de 3.
  - T10 : les visites et les « joueurs en ligne » ne s'écrivent qu'avec la session invisible de l'appareil.
- En ligne : Firestore `classements/<mois>/joueurs/<identifiant>` (pseudo, pays, badge, points, combats en ligne du mois ; publiée seulement après un combat en ligne) et `palmares/<identifiant>` (pseudo, pays, badge, victoires contre l'ordinateur fort, score de saison sportive). Les règles de sécurité vérifient : écriture de sa propre ligne avec un vrai compte, au plus +25 et −15 points par combat en ligne de plus, 60 secondes par combat, palmarès qui ne fait que monter (20 secondes par victoire contre l'ordinateur fort).
- Pays : choisi par le joueur (liste de pays avec drapeaux) dans « Mon compte » ou dans l'onglet Pays.
- Tous les chiffres sont dans `REGLES.classement` (fichier de configuration).

### Boutique et Social (29/11/2026, demandes de Corentin)

- **Boutique** (onglet Boutique, `#boutique`) : sa propre page, avec offre et cartes du jour, boosters, buffs, pièces, Champions du Monde et le marchand « Transfert de lutteur ». Pièces et médailles restent visibles en haut pendant le défilement.
  - **Légendaires en Champion du Monde** (Corentin, 04/12/2026, à la place des 12 Champions du Monde, qui n'ont pas d'illustration peinte) : chaque jour, **3 des 12 Légendaires de la série de base** (modèle classique, déjà illustrées) sont en vente, tirées au hasard (les mêmes pour tous ce jour-là, `championsDuJour`), **directement au niveau Champion du Monde** (son illustration Champion), à **3 000 pièces**. Pas encore possédée : 1 exemplaire, Champion. Déjà Légendaire : elle passe Champion, ses doubles restent. Déjà Champion : un double de plus (étoiles). Présentées comme les cartes du jour. Chiffres : `saison.prixChampion`, `saison.championsParJour`. Les 12 Champions du Monde ne se gagnent plus qu'en fin de saison sportive.
- **Social** (`#social`) : onglet « Amis » (inviter un ami, pôle, transfert entre amis, liste d'amis) et onglet « Chat » (chat général, voir plus bas).
- **Transfert entre amis** : les doubles proposés se trient (puissance, rareté, nation, nombre de doubles), en grille de 3 colonnes comme la Collection ; le bouton « Accepter le transfert » est fixé en bas de l'écran, au-dessus des onglets ; avant l'accord, une page montre les deux cartes et leurs statistiques (« Tu donnes » / « Tu reçois »).
- **Profil › Statistiques** (04/12/2026) : « Cartes (toutes collections) » additionne les compteurs des onglets Classique, Noël et Série de base (mêmes chiffres que la Collection), avec le détail de chacune et les doubles de toutes les collections.
- **Collection** : un buff posé se voit sur la carte (pastille « +x % » en haut à gauche, sous la puissance).

### Chat général tenu par JARVIS (04/12/2026, demande de Corentin)

- **Où** : onglet « Chat » de Social (onglets « Amis | Chat »), ouvert aussi depuis JARVIS (badge rond et page Support, bouton « Chat général »).
- **Pastille** : le nombre de nouveaux messages depuis la dernière visite du chat (sauf les siens), sur l'onglet « Chat » et sur le badge rond de JARVIS ; vérifié toutes les 2 minutes.
- **En haut** : les infos d'événement de JARVIS (Tournoi de Noël et son décompte, quête de Noël de la semaine, prochaines cartes Noël), puis les messages épinglés.
- **Qui écrit** : tout joueur avec un compte (les visiteurs sans compte lisent seulement). 300 caractères, un message toutes les 3 secondes, les 100 derniers gardés (les épinglés restent).
- **Filtre pour tous** : gros mots, liens, réseaux sociaux, numéros, e-mails. **Moins de 15 ans** (âge demandé une fois) : ni âge, ni ville ou école, ni « ajoute-moi » ou rendez-vous ailleurs.
- **JARVIS** répond sous un message qui pose une question sur le jeu, avec les réponses écrites de la page Support (pas d'IA payante).
- **Modération** : « Signaler » sous un message ; masqué au 3e joueur (« Message masqué par JARVIS »), l'administrateur est prévenu. L'administrateur publie en « Équipe WBC » (épinglé ou non), épingle/désépingle, supprime, rend muet 24 h ou pour toujours, rétablit un message masqué. Chacun peut supprimer ses propres messages.
- **Annonces de JARVIS (04/12/2026, demande de Corentin)** : les publications Instagram du Kit communication arrivent dans le chat, écrites par JARVIS avec **un texte court à son ton** (300 caractères au plus), **leur image** (la première image d'un carrousel, `public/annonces/`) et, s'il y a lieu, **un bouton vers l'écran du jeu** concerné (Collection, Tournoi de Noël, Combat…). **Épinglage** : les **3 dernières annonces** restent en haut du chat, **5 jours au plus** ; une plus ancienne redevient un message normal dès qu'une nouvelle arrive. Les messages épinglés à la main ne changent pas. On ne peut pas signaler une annonce (c'est JARVIS).
  - **Programmées** : publications 1 à 8, collection classique, Tournoi de Noël, série Noël (4 familles), annonce de la bêta, événements cadeau 24 h. Au tableau de bord (bloc « Annonces de JARVIS dans le chat », aperçu de l'image et du texte), l'administrateur choisit une publication, **une date et une heure** (heure de son téléphone, 90 jours au plus à l'avance) et touche **« Programmer »** : le serveur la fait annoncer par JARVIS à ce moment-là (vérifié toutes les 15 minutes). Il peut changer la date, annuler, ou **« Annoncer maintenant »** (deux appuis). La liste des publications montre celles programmées (📅) et déjà parues (✓). Une annonce ne paraît qu'une fois ; pour la republier, supprimer d'abord son message dans le chat.
  - **Toutes seules** (heure de France) : le **calendrier de l'Avent** chaque jour du 1er au 25 décembre à **18 h**, et le **cadeau de l'Avent** du 1er au 24 décembre à **6 h** (l'heure où le cadeau s'ouvre dans le jeu). Si un envoi échoue, il est repris au passage suivant, le même jour.
  - Pas encore : les bannières du jeu, le forum WhatsApp, la planche « Le jeu en 6 écrans » et les messages aux partenaires (pas des publications Instagram).
  - **Technique** : liste et textes dans `src/page/annonces-chat.ts` (testés par `tests/annonces-chat.test.ts`) ; actions `annonce`, `programmer` et `programmees` de la fonction `chat` (administrateur) ; programmation gardée dans `annoncesProgrammees/<annonce>` (serveur seulement) ; tâche `annoncerChat` (toutes les 15 minutes) qui envoie les annonces programmées et datées, puis range les épinglés. Le jeu n'accepte qu'une image du dossier des annonces et un lien vers un écran du jeu.

- **Correctif 0.80.2 de JARVIS (04/12/2026)** : la liste des joueurs qui ont signalé un message est rangée à part (`chatSignales/<id>`, illisible par les joueurs) ; le message ne garde que le nombre de signalements. Les pseudos contenant « cocoach » ou « darius » sont réservés à l'administrateur.

### Clans (étape C1, 29/11/2026)

> **Noms affichés (Corentin, 1er/12/2026, version 0.61.2)** : pour ne plus confondre club et clan, le **clan** s'appelle
> **Pôle Espoir** dans tout le jeu (« Mon Pôle Espoir », « Chat du pôle »…) : comme dans la vraie lutte, il réunit les
> lutteurs de plusieurs clubs et sélectionne les meilleurs pour représenter la région. L'**Interclub** et la **guerre de
> clan** deviennent le **Championnat par équipe** (onglet « Championnat » ; l'Interclub = « l'équipe du Championnat » ;
> la guerre d'un joueur = « sa rencontre » ; points de guerre = points de championnat). Seuls les textes changent : les
> règles ci-dessous (inscriptions, rencontres, points, récompenses, puissance) restent les mêmes, ainsi que les noms
> internes du code. Les « échanges interclub » de la Saison sportive gardent leur nom (c'est une autre compétition).
> **Classement par puissance** : dans Classement, onglet « Pôles Espoir » (ex-« Clans »), 4e onglet **« Puissance »** :
> les 50 pôles les plus puissants (nom, membres, palier et bonus, puissance), et le mien en bas s'il est plus loin. Le
> serveur écrit à chaque changement d'un pôle une petite fiche `puissanceClans/<id>` (nom, puissance, nombre de membres),
> lisible par les joueurs connectés, écrite seulement par le serveur ; elle se met à jour quand un membre ouvre l'écran
> du pôle (sa fiche et ses médailles sont alors renvoyées).

- **Entrer dans un clan** : il faut un compte (connexion Google) et avoir créé son lutteur (sa carte s'affiche à côté du joueur dans la liste des membres). Un seul clan à la fois. Section « Clan » dans Social : créer un clan (nom unique de 3 à 20 caractères, lettres, chiffres, espaces, apostrophes et tirets, gros mots refusés) ; chercher un clan par le début de son nom et **demander à entrer** (annulable) ; ou ouvrir le **lien d'invitation** du clan (`?clan=CODE`, 6 caractères) : on entre directement. Une bulle « Invitation dans un clan » mène à Social quand on arrive par ce lien. **Une fois dans un clan** (rejoint ou créé), la section « Clan » disparaît de Social : le clan s'ouvre depuis **Mon Club**, section « Mon clan » au-dessus du niveau du club (nom, membres, « Ouvrir mon clan », « Inviter dans mon clan ») ; le retour de l'écran du clan mène à Mon Club (Corentin, 30/11/2026).
- **30 membres au plus.** Rôles : **Coach** (le créateur), **Coach adjoint** (nommé ou retiré par le Coach), **Élève** (membre depuis plus d'un jour), **Stagiaire** (nouveau). Le Coach et les adjoints acceptent ou refusent les demandes et changent le lien d'invitation ; le Coach exclut n'importe quel membre, un adjoint seulement les Élèves et Stagiaires (exclure et quitter : second appui). Si le Coach part, le rôle passe au plus ancien adjoint, sinon au plus ancien membre ; un clan vide disparaît (son nom redevient libre).
- **Écran du clan** (`#clan`) : nom du clan et mon rôle, onglets **Chat** (étape C2), **Clan** (demandes, membres avec rôle et lutteur, lien d'invitation, quitter), **Interclub** (étape C3) et **Infos**. Ma fiche (pseudo, lutteur) est mise à jour quand je l'ouvre.
- **Technique** : tout ce qui modifie un clan passe par la fonction du serveur `clan` (functions/src/clans.ts, une transaction par action) ; les règles sont dans functions/src/clans-regles.ts (testées). Les joueurs lisent seulement (firebase/firestore.rules) : clans/<id> (connectés), clans/<id>/demandes/<uid> (l'auteur, le Coach et les adjoints), clanNoms/<clé> (connectés), joueursClan/<uid> (soi-même) ; clanCodes/<code> n'est lu que par le serveur. La fonction est mise en ligne par GitHub avec les autres (.github/workflows/firebase.yml).
- **Chat du clan** (étape C2, 29/11/2026, onglet Chat) : **réservé aux 15 ans et plus** (question posée une fois sur le téléphone, déjà répondue si l'accord des statistiques dit « 15 ans ou plus » ; c'est une déclaration du joueur, le jeu ne peut pas la vérifier). Messages de 300 caractères au plus ; les 100 derniers sont gardés ; un message toutes les 3 secondes au plus ; refusés : gros mots, liens, réseaux sociaux (Snapchat, Instagram, Discord…), numéros de téléphone (8 chiffres ou plus). Les messages sont relus toutes les 5 secondes tant que l'onglet est ouvert. Tout membre peut **signaler** un message (collection `signalements`, lue par l'administrateur dans la console Firebase) ; l'auteur, le Coach et les adjoints peuvent le **supprimer** (second appui). Réglage « Masquer le chat » (sur le téléphone). **Transfert** : « Proposer un double en transfert » envoie un message spécial avec le code d'une salle de transfert, ouverte aussitôt ; un autre membre touche « Je prends » et rejoint la salle (les deux doivent être connectés en même temps ; le transfert se fait comme entre amis). Écrit seulement par la fonction du serveur `clan` (actions message, supprimerMessage, signaler) ; lu seulement par les membres du clan.
- **Demander une carte au pôle** (étape 5, Corentin, 04/12/2026) : dans le chat du pôle, chaque membre peut demander **une carte par jour** (heure de Paris). Rareté permise selon le jour : lundi, mardi, jeudi, vendredi **commune ou rare** ; mercredi **jusqu'à épique** ; samedi et dimanche **jusqu'à légendaire** ; jamais un Champion du Monde ni la carte Personnage ; toutes les séries (base, Noël, classique). On demande jusqu'à **10 communes, 5 rares, 2 épiques ou 1 légendaire** ; la demande reste ouverte 24 h (jauge « 2 / 5 reçues » et noms des donneurs). Les autres membres qui en ont un **double** touchent « Donner » (deux touches) : la carte arrive chez le demandeur (boîte à récompenses, « Don de … »), et **JARVIS verse au donneur 5 / 10 / 25 / 50 pièces** selon la rareté, **10 dons par jour** au plus. Tout passe par le serveur (action `demanderCarte` / `donnerCarte` de la fonction « clan », crédits du portefeuille). Chiffres `DONS_POLE`, règles `src/page/dons-pole.ts` (testées). **Choix de la carte** (04/12/2026, idée de Corentin inspirée de Clash Royale, au style WBC) : dans le chat, « 🃏 Demander une carte » et « 🔄 Échanger un double » ouvrent la fenêtre « Choisir ta carte » à deux onglets : **Demande** (bandeau « Aujourd'hui, tu peux demander : 10 communes ou 5 rares », filtres par rareté permise, grille de **mes cartes** avec la jauge de leur prochaine fusion, verte quand elle est possible ; on touche une carte puis « Demander ») et **Échanger** (grille de mes doubles, tri rareté / doubles / nation, Champions marqués 500 pièces ; « Proposer en transfert » envoie le message et ouvre la salle). Écran : `src/page/ecrans/choix-carte-pole.ts`.
- **Échange de Champion du Monde** (étape 5, Corentin, 04/12/2026) : les doubles de Champion du Monde (12 Champions de nation et Champions de la série Noël) entrent dans la salle de transfert, au pôle comme entre amis, mais un Champion ne s'échange **que contre un autre Champion**, et **chacun paie 500 pièces** (`PRIX_ECHANGE_CHAMPION`) au moment de l'échange ; sans assez de pièces, le transfert ne peut pas être accepté.
- **Entraînement du jour et Stage de la semaine** (étape 6, Corentin, 04/12/2026) : deux quêtes communes à tout le pôle, affichées en haut de l'onglet Pôle Espoir (quête, ma jauge, classement des 5 premiers et ma place, temps restant, récompenses) et expliquées dans l'onglet Infos.
  - **Annonce de Darius** (04/12/2026) : une scène, une seule fois, sur l'accueil ou à l'ouverture de Mon pôle, aux membres d'un pôle : la quête du jour, le stage de la semaine, leurs récompenses et le plafond ; l'aide de JARVIS a sa question. Répliques : `repliquesD1` et `repliquesPole` dans `src/page/annonces.ts`, vérifiées par `tests/dialogues-a-jour.test.ts`.
  - **Entraînement du jour** (jusqu'à minuit, heure de Paris) : lundi gagner 3 combats ; mardi donner 3 cartes au pôle ; mercredi faire 1 transfert ; jeudi faire 1 fusion ; vendredi jouer 2 combats en ligne ; samedi terminer 1 tournoi par équipe ; dimanche gagner 5 combats. Fini : 20 pièces ; podium : 1er 1 booster épique + 100 pièces, 2e 1 booster rare + 60, 3e 1 booster rare + 40.
  - **Stage de la semaine** (lundi → dimanche minuit), un thème par semaine, chacun son tour : **Stage de nation** (gagner 15 combats avec un lutteur de la nation de la semaine, qui change à chaque retour du thème), **Stage solidarité** (donner 25 cartes au pôle), **Stage technique** (5 fusions), **Stage compétition** (gagner 20 combats en ligne). Fini : 50 pièces ; podium : 1er 2 boosters épiques + 300 pièces, 2e 1 booster épique + 150, 3e 1 booster rare + 100.
  - On peut continuer après le but, jusqu'à 3 fois le but ; classement : le plus de points, à égalité le premier arrivé ; seuls ceux qui ont fini sont récompensés (podium pour les 3 premiers, sinon la récompense « pour tous »). La tâche serveur `recompenserPole` (chaque nuit à 0 h 05) verse les récompenses (boîte à récompenses) et JARVIS annonce le podium dans le chat du pôle. Points tenus par le serveur (`entrainementsPole/<pôle>_<jour ou lundi>_<j|s>`, action `progresPole` de la fonction « clan ») ; les dons sont comptés par le serveur lui-même. Chiffres `ENTRAINEMENT_POLE`, `STAGE_POLE` ; règles `src/page/entrainement-pole.ts` (testées).
- **Prix des fusions** (Corentin, 04/12/2026) : chaque fusion coûte des pièces en plus des doubles, selon la rareté atteinte : **10 vers Rare, 25 vers Épique, 60 vers Légendaire, 150 vers Champion du Monde, 50 pour une étoile** (`REGLES.fusion.prixPieces`). Le prix est affiché sur chaque bouton de l'écran Fusion ; « Tout fusionner » fait les fusions que les pièces permettent et affiche le total. **Fusion** a aussi son entrée dans **Modes** (groupe Progresser), avec le nombre de fusions prêtes.
- **Interclub et guerre de clan** (étape C3, 30/11/2026, onglet Interclub ; choix de Corentin) :
  - **Trois temps chaque semaine** (Corentin, 30/11/2026, heure de Paris) : **préparation** du lundi 0 h au **mardi minuit** (on inscrit ou désinscrit son lutteur) ; **combats** du mercredi 0 h au **dimanche midi** (l'Interclub est **verrouillé** jusqu'à la semaine suivante, ses membres jouent leur guerre) ; **résultats** du dimanche midi au lundi (classement et récompenses du clan affichés). **L'Interclub repart de zéro chaque lundi** : chacun réinscrit son lutteur.
  - **Lutteurs de l'Interclub** : le personnage de chaque membre inscrit (« Inscrire mon lutteur à l'Interclub »), **10 au plus**, pendant la préparation seulement. Tant qu'il reste de la place, il entre tout seul ; sinon il devient **volontaire** et le Coach ou un adjoint le fait entrer (« Faire entrer »). Un membre retire son lutteur ; le Coach et les adjoints peuvent retirer celui de n'importe qui. Quand un lutteur est retiré pendant la préparation, le plus ancien volontaire prend sa place ; un membre qui quitte le clan sort de l'Interclub sans remplaçant automatique (le Coach en choisit un pendant la préparation).
  - **Guerre de la semaine** (combats du mercredi 0 h au dimanche midi) : **seuls les membres de l'Interclub la jouent** (10 au plus : les joueurs actifs s'y placent, et le Coach choisit ses 10 lutteurs ; Corentin, 30/11/2026), **une guerre chacun par semaine**, et **10 guerres au plus par clan et par semaine** ; il faut au moins 5 lutteurs dans l'Interclub. Le joueur choisit 5 lutteurs et leur ordre (les autres sont remplaçants). Adversaire : **en priorité** 5 lutteurs de l'Interclub d'un **autre clan** inscrit cette semaine (le serveur cherche parmi tous les clans dont l'Interclub est inscrit, pas un échantillon), tirés au hasard et joués par l'**ordinateur fort** ; s'il n'y en a aucun, une équipe de l'ordinateur (comme le tournoi par équipe), au niveau **normal**. **La dernière semaine du mois** (celle dont le dimanche est le dernier du mois), l'adversaire est **l'équipe des créateurs** : les 5 cartes créateur existantes (Cocoach et les créateurs actifs de la collection « createurs », 5 tirés au hasard s'il y en a plus), cartes Champion du Monde jouées par l'ordinateur fort (Corentin, 30/11/2026) ; s'il y a moins de 5 créateurs, adversaire habituel. Le choix des 4 créateurs qui accompagnent Cocoach est le même toute la semaine (le jeu et le serveur font le même tirage) : cette semaine-là, l'onglet Interclub montre **les 5 cartes à affronter**, juste au-dessus de la guerre de la semaine. Les **5 duels sont toujours joués** (pas d'arrêt à 3 victoires), sans combat auto, **sans buffs** ni renfort ; **contre l'équipe de l'ordinateur**, elle reçoit un **buff temporaire** fixé par le serveur au début de la guerre selon le niveau moyen des 5 lutteurs du joueur (commune +4 %, rare +7 %, épique +11 %, légendaire +12 %, Champion du Monde +15 % ; `REGLES.guerre`), pour que le clan gagne environ 60 % des duels (Corentin, 30/11/2026 ; mesuré avec un joueur moyen) ; il est affiché en haut de la guerre (« adversaires +x % ») ; pas de buff contre un autre clan ; ni contre les créateurs, gardés comme **boss du mois** plus durs à battre (le clan ne gagne que 34 à 56 % des duels contre eux ; Corentin, 30/11/2026) ; le bonus de nation compte comme au tournoi par équipe. Abandonner termine la guerre : les duels restants sont perdus. +1 médaille par duel gagné, comme en tournoi ; pas de récompense de fin sur le moment.
  - **Points** : chaque duel gagné = 1 point ; guerre gagnée (3 duels ou plus) = 2 points de plus (0 à 7 points). Le résultat part au serveur à la fin ; il est refusé en dehors des combats (après dimanche midi : la guerre ne compte plus, le jeu prévient pendant la guerre), si la semaine a changé, si le joueur n'est pas dans l'Interclub, s'il a déjà joué cette semaine (même dans un autre clan), si les 10 guerres du clan sont jouées, ou si les lutteurs ne sont pas 5 lutteurs différents de l'Interclub. **Guerre vérifiée par le serveur** (30/11/2026, choix de Corentin) : au début de la guerre (« Partir en guerre », action `debutGuerre`), le serveur fixe les deux équipes et tire lui-même les numéros de hasard des 5 duels ; il les garde, et une guerre déjà commencée cette semaine revient telle quelle (pas de nouveau tirage, même sur un autre appareil). À la fin, le téléphone envoie seulement les choix du joueur à chaque tour ; le serveur **rejoue chaque duel** avec les vraies règles du jeu (le même moteur que le jeu : coups de l'ordinateur, hasard et résultat recalculés) et compte lui-même les duels gagnés. Un choix impossible (action absente du jeu de la carte, endurance insuffisante, « Lutte » ou « Souffler » quand ce n'est pas permis), un combat inachevé ou un duel abandonné compte comme perdu. Le serveur est remis en ligne automatiquement quand les règles du jeu changent.
  - **Récompenses** chaque dimanche à 12 h 05, juste après les combats (programme du serveur `recompenserGuerres`) ; l'onglet affiche alors la place du clan : clans classés par points (à égalité : moins de participants, puis le premier à avoir marqué) ; chaque participant reçoit **50 pièces et un booster rare**, plus **un booster épique** si son clan est dans les **10 premiers**, et **un autre** pour le **1er**. Elles arrivent dans le portefeuille en ligne : le jeu les ajoute à la prochaine visite de l'accueil, les boosters dans la boîte à récompenses (« Guerre de clan »).
  - **Technique** : actions `proposerLutteur`, `retirerLutteur`, `choisirLutteur`, `adversaire`, `guerre` de la fonction `clan` ; points de la semaine dans guerresClans/<semaine>_<clan> (lus par les joueurs connectés, écrits par le serveur) ; dernière semaine jouée dans joueursClan/<uid>. Les crédits du portefeuille peuvent maintenant contenir des boosters rares et épiques.
- **Onglet Infos** du clan (30/11/2026) : tout le fonctionnement des clans (clan et rôles, chat, Interclub et semaine de guerre, adversaires, points, récompenses de la semaine et du mois, classement), écrit à partir des chiffres des règles.
- **Classement des clans** (étape C4, 30/11/2026 ; choix de Corentin) : onglet **🛡 Clans** de l'écran Classement (fond « Classement »). Trois vues : **Cette semaine** (en direct ; places finales dès dimanche midi), **Semaine dernière**, **Ce mois-ci**. Les **50 premiers clans** (rang, nom, points, participants ; couronne au 1er, top 10 mis en valeur) ; mon clan est surligné, et ajouté en bas avec son rang s'il est plus loin ; sans clan : lien vers Social.
  - **Mois** : une semaine compte dans le mois de son **dimanche** (la semaine du 30 novembre au 6 décembre compte pour décembre). Total du mois = somme des points des guerres du mois (égalités départagées comme la semaine).
  - **Récompenses du mois** (le dernier dimanche du mois à 12 h 05, après celles de la semaine), pour chaque membre du clan ayant joué au moins une guerre dans le mois : **1er** : 2 cartes Champion du Monde, 3 boosters épiques, 400 pièces ; **2e** : 1 carte Champion du Monde, 2 boosters épiques, 300 pièces ; **3e** : 1 carte légendaire, 2 boosters épiques, 200 pièces ; **4e à 10e** : 1 booster épique, 150 pièces (cartes, boosters et pièces : choix de Corentin, équilibre proposé par Claude). Les cartes offertes sont si possible des cartes que le joueur n'a pas encore. Elles arrivent par le portefeuille en ligne, dans la boîte à récompenses.
  - **Technique** : total du mois dans guerresClansMois/<mois>_<clan> (écrit par le serveur à chaque guerre, lu par les joueurs connectés) ; index de la base (firebase/firestore.indexes.json) pour trier par points ; rang de mon clan par une requête de comptage. Chiffres des récompenses : functions/src/clans-regles.ts (RECOMPENSES_MOIS).

### Mon Club

- Tuile du menu, verrouillée jusqu'à 10 médailles. Ensuite, un niveau de plus toutes les 10 médailles (5 avant le 30/11/2026) : niveau 1 à 10, 2 à 20, 3 à 30, 4 à 40, 5 à 50… jusqu’au niveau 10 à 100 médailles (maximum ; jusqu'au 26/11/2026, le maximum était le niveau 5). Les médailles ne sont jamais dépensées.
- Une place par niveau (10 places au niveau 10). À partir du niveau 6, chaque nouveau niveau donne aussi 1 booster rare, à ouvrir dans Mon Club (annoncé par une bulle et par le bandeau du menu ; donné une seule fois, y compris pour un ancien joueur qui a déjà les médailles). Le niveau 10 ouvre la saison sportive. On y recrute ses propres lutteurs ; ce n'est qu'une place dans l'équipe : la carte reste utilisable partout. On peut libérer une place.
- Il faut un club de niveau 5 (5 lutteurs) pour le tournoi par équipe. Avec plus de 5 lutteurs, l'écran d'inscription les montre tous : les 5 premiers combattent, les autres sont remplaçants (on les fait monter avec les flèches).

### Tournois

- Tuile « Tournois » du menu. Contre l'ordinateur pour l'instant ; en ligne plus tard (avec Firebase).
- Depuis le 28/11/2026 : en tournoi (individuel et compétitions de la saison sportive), on ne choisit que parmi les lutteurs de **Mon Club**. Club vide : « Ajoute des cartes à ton club pour jouer en tournoi », avec un bouton vers Mon Club. (Le tournoi par équipe utilisait déjà Mon Club ; l'interclub garde toutes les cartes.)
- Chaque combat gagné dans un tournoi rapporte +1 médaille, même si le tournoi est perdu ; les médailles de fin s'ajoutent.
- **Boutons « En ligne » de l'écran Tournois** (Corentin, 04/12/2026) : grisés hors événement. Tournoi individuel : disponible pendant un événement de tournoi individuel en ligne (aujourd'hui le Tournoi de Noël, des inscriptions jusqu'à la fin de l'affichage du résultat ou tant que la récompense attend), il ouvre son écran. Tournoi par équipe : disponible pendant le Championnat par équipe de la semaine (du lundi au dimanche midi, heure de Paris), il ouvre l'onglet Championnat du pôle ; grisé le dimanche après-midi (résultats). Logique : `src/page/tournois-en-ligne.ts`.
- Tournoi individuel à double tableau (inscription 5 $) : le joueur choisit un de ses lutteurs et le nombre de participants, de 6 à 15 (en dessous de 6, on complète avec des lutteurs de l'ordinateur). Les adversaires sont tirés au hasard, les places aussi.
  - Tableau principal de 8, 16, 32 ou 64 places selon le nombre de lutteurs : tant qu'un lutteur gagne, il avance jusqu'à la finale. Les places vides sont des exemptions : le lutteur tiré au sort en face passe directement au tour suivant (jamais deux places vides face à face).
  - Tableau des perdants : une première défaite avant les 1/2 finales y envoie. Il a deux côtés : A pour les perdants du haut du tableau principal, B pour ceux du bas. Dans chaque côté, les perdants d'un même tour s'affrontent ; les vainqueurs retrouvent ensuite les perdants du tour suivant (en ordre inverse, pour éviter de revoir le même adversaire), jusqu'à un vainqueur par côté. Une deuxième défaite élimine.
  - Finale : les deux vainqueurs des 1/2 finales. Le vainqueur est 1er, le perdant 2e.
  - 3e place : les deux perdants des 1/2 finales ne s'affrontent pas. Chacun joue une qualification pour la 3e place contre le vainqueur du tableau des perdants du côté opposé (perdant de la 1/2 finale du haut contre vainqueur du côté B, et inversement). Les deux gagnants jouent la petite finale : le vainqueur est 3e, le perdant 4e ; les deux perdants des qualifications sont 5es ex aequo. Un vainqueur du tableau des perdants ne peut donc pas faire mieux que 3e. Si un côté du tableau des perdants est vide (exemptions), le perdant de 1/2 finale opposé passe directement en petite finale.
  - Les autres sont classés selon le tour du tableau des perdants où ils sont éliminés (ex aequo dans un même tour).
- Gains du tournoi individuel : 1er 10 médailles, 15 $ et un booster épique (rare avant le 28/11/2026) ; 2e 6 médailles et 9 $ ; 3e 3 médailles et 5 $.
- Création par les administrateurs : l'écran d'aperçu a été retiré du jeu le 26/11/2026 ; ce sera un outil à part (pour toi et les clubs partenaires), avec les comptes en ligne (Firebase).
- L'ancienne compétition à 6 (deux tableaux de 3, repêchage croisé) est remplacée par le tournoi individuel ; une compétition déjà commencée peut être finie.
- Tournoi par équipe (inscription 10 $, Mon Club niveau 5 avec 5 lutteurs) : le joueur ordonne ses 5 lutteurs ; ils affrontent dans l'ordre les 5 lutteurs d'un club adverse. La première équipe à 3 victoires gagne : 10 médailles, 30 $ et un booster épique (rare avant le 28/11/2026). Défaite : aucun gain de fin.
- Bonus de nation (tournoi par équipe) : si l'équipe compte 3 lutteurs d'une même nation, toute l'équipe gagne +5 % d'endurance, de force et de récupération ; 4 lutteurs : +7 % ; 5 lutteurs : +10 %. Une fois sur deux, le club adverse est une « Sélection » nationale (3 à 5 lutteurs d'une même nation) qui profite du même bonus. Le bonus de chaque camp s'affiche à l'inscription, dans l'écran du tournoi et pendant le combat.
- Les combats sans le joueur sont simulés par l'ordinateur (au niveau choisi). Le tournoi en cours est gardé dans le téléphone : on peut le reprendre. Abandonner un combat le perd ; abandonner le tournoi perd l'inscription (les médailles gagnées restent). **Quitter un combat** (30/11/2026, audit B5) : le bouton retour du téléphone, un onglet ou un lien pendant un combat contre l'ordinateur ouvre « Quitter le combat ? » (Continuer le combat / Quitter) ; en tournoi, quitter compte le duel comme perdu ; hors tournoi, rien n'est compté. Le navigateur demande aussi confirmation avant de fermer ou recharger la page (quand il le permet). **Page rechargée en plein duel de tournoi** : le duel compte comme perdu (« interrompu ») au lieu de recommencer à 0-0. Pas de fenêtre pour les parties d'essai des tutoriels courts ni pour les combats en ligne (règles de reprise à part). **Retour après un combat terminé** (04/12/2026, signalement duRSYYzt) : un combat fini qui n'est plus à l'écran (ex. Pass ouvert depuis l'annonce de fin) est oublié, et la flèche retour ramène à l'accueil (avant, le joueur restait bloqué sur le Pass ; `src/page/retour-accueil.ts`).
- Les gains de fin sont montrés dans un booster (rare au vainqueur, « Récompense » sinon), avec les médailles gagnées pendant les combats.

### Tournoi de Noël en ligne (03/12/2026, choix de Corentin)

- Événement en ligne créé par l'administrateur (Profil, bloc « Administration : tournoi en ligne » ; raccourci « 🏆 Tournoi en ligne → Ouvrir le bloc tournoi » dans le tableau de bord depuis le 03/12/2026, qui ouvre le Profil directement sur ce bloc) : titre, ouverture des inscriptions, fin des inscriptions, fin des combats (heures de France). Premier tournoi : inscriptions dès la mise en ligne de la 0.71.0 jusqu'au samedi 5 décembre 10 h, combats jusqu'au dimanche 6 décembre 20 h.
- **Inscription** (gratuite, compte obligatoire, carte Personnage créée) : le joueur inscrit sa carte Personnage ; le serveur la lit dans `personnagesPublics` et la fige. Il peut la mettre à jour jusqu'à la fin des inscriptions.
- **Tableau** : à la fin des inscriptions, le serveur tire l'ordre des inscrits et le numéro de hasard. Le tableau (double tableau, comme le tournoi individuel) est le **même pour tous** ; moins de 6 inscrits : complété par des Champions du Monde (jamais classés) ; 64 inscrits au plus.
- **Combats** : chaque joueur joue sa route avec sa carte Personnage contre les cartes Personnage des autres inscrits, jouées par l'ordinateur (niveau fort, sans buff ni renfort) ; les combats entre deux autres lutteurs sont simulés. Quitter un combat ou recharger la page le compte comme perdu. Les choix du joueur partent au serveur, qui **rejoue** chaque combat : un résultat inventé est refusé (compté perdu).
- **Les inscrits** (Corentin, 03/12/2026) : un joueur inscrit voit la liste des inscrits (nom de la carte et pseudo du coach ; jamais l'identifiant de compte) ; il peut les **ajouter en ami** et, s'il est dans un pôle, les **inviter dans son pôle** (tout membre peut inviter ; 20 invitations par jour ; une invitation en attente par pôle et par joueur ; valable 7 jours). L'invité la voit dans Social › Pôle Espoir et l'accepte ou la refuse. Le pseudo et l'identifiant de coach sont enregistrés à l'inscription (« Mettre à jour ma carte » pour un joueur inscrit avant).
- **Tournoi d'entraînement** (03/12/2026, pendant les inscriptions, pour une carte Personnage complète) : bouton « S'entraîner ». Tableau de 8 cartes : la sienne et jusqu'à 7 cartes Personnage de joueurs venus aujourd'hui, complété par des Champions du Monde. Mêmes combats, même double tableau et même classement que le vrai tournoi ; tout se passe sur le téléphone, sans serveur ni récompense, autant de fois que voulu. Les autres cartes sont jouées par l'ordinateur ; les Champions ajoutés sont classés à leur place, sans tombés, points ni périodes ; à égalité de place, les joueurs passent devant eux.
- **Résultat du Tournoi** : un joueur y entre quand il a joué **tous** ses combats. Classement (Corentin, 03/12/2026) : sa place dans le tableau, puis le nombre de **tombés** (combats gagnés par tombé, plus = mieux), puis le total de **points marqués** en combat (plus = mieux), puis le nombre de **périodes jouées** (moins = mieux : le joueur a fini ses combats vite ; un abandon compte 3 périodes), puis le nombre de tours de combat (compté en périodes et en tours et non en secondes, pour que le serveur puisse le vérifier).
- **Récompenses** (`TOURNOI_NOEL` dans config.ts), après la fin des combats, avec le bouton « Récupérer » : le premier quart du classement (inscrits ÷ 4, arrondi au-dessus) : 1er un booster de Noël (3 cartes Noël) + 1 style Noël + 500 pièces ; 2e 2 cartes Noël + 1 style Noël ; 3e 1 carte Noël + 1 style Noël + 300 pièces ; 4e jusqu'à la fin du premier quart 1 carte Noël. Chaque joueur classé : 1 booster épique (participation). Créditées une seule fois (crédit `tournoi-<id>` du portefeuille).
- **Accueil** : la bannière d'événement devient un carrousel (on glisse du doigt d'un événement à l'autre, des points dessous). **Ordre des bannières** (Corentin, 05/12/2026, version 0.89.2) : d'abord les cadeaux et récompenses **à récupérer** (connexion ou chargement compris), puis les tournois où le joueur **n'est pas encore inscrit**, puis les événements **en cours** (inscrit, combats ou match à jouer, résultats à suivre), enfin ceux **déjà récupérés** ou finis ; à état égal : cadeau, tournoi de Noël, D1 par équipe (`src/page/ordre-bannieres.ts`, testé). Bannière du tournoi : décompte de la fin des inscriptions, puis de la fin des combats, puis « À récupérer » tant que la récompense n'est pas récupérée (résultats visibles 48 h, récompense 7 jours). Icône ronde « Tournoi » sous celle de Noël, avec une pastille tant qu'il reste une action (s'inscrire, combattre, récupérer) ; la récompense du jour passe en haut de la colonne de droite. Darius annonce chaque étape une fois.
- **Bannière du Grand Championnat par équipe** (Corentin, 04/12/2026) : dans le même carrousel, après celle du Tournoi de Noël (les deux événements restent accessibles). Illustration de Corentin (`public/ui/evenements/championnat-d1.webp` : tapis, bancs rouge et bleu, trophée). Elle se montre dès l'ouverture des inscriptions et pendant les tours, puis seulement tant qu'une récompense attend le joueur. Ligne du haut : « Inscriptions · ⏱ … », puis le nom du tour et son décompte, puis « Résultats ». Bouton : « S'inscrire », « Jouer mon match » (tant que les 5 duels du tour ne sont pas joués), « À récupérer », sinon « Voir » ; elle ouvre l'écran du Championnat. Le championnat est lu au passage par l'accueil (au plus une fois par minute, joueurs connectés). Logique : `src/page/championnat-accueil.ts` (4 tests).

- **Combat lancé = combat compté (correctif 0.80.2, 04/12/2026)** : avant de lancer un combat de sa route, le jeu prévient le serveur (action `commencer`, il faut internet). Le serveur refuse un résultat pour un combat qui n'a pas été commencé. Si le joueur quitte et relance le même combat sans avoir envoyé de résultat, ce combat compte comme perdu et sa route avance.

### Saison sportive (mode à part)

- Depuis le 26/11/2026, c'est un mode à part : tuile « Saison sportive » du menu, sur toute la largeur, verrouillée avec la raison tant que Mon Club n'est pas au niveau 10. Elle se joue en même temps que le mode histoire (avant, elle s'ouvrait après l'étape 12 du mode histoire). Un joueur qui l'avait déjà ouverte garde sa progression, mais doit atteindre le niveau 10 pour y rejouer ; l'écran verrouillé lui rappelle où il en est. Mode histoire fini et club pas encore au niveau 10 : le bandeau du menu invite à faire monter Mon Club.
- **Carrière et saison (28/11/2026)** : la Carrière recommence à chaque nouvelle saison sportive, à la 1re nation, dans un ordre de nations remélangé (la 1re carrière garde l'ordre d'origine). Chaque nouvelle carrière redonne les mêmes récompenses (boosters de nation, médailles). Les cartes et le renforcement des adversaires sont gardés. Le **dernier palier** de la saison (Jeux Olympiques, ou championnats du monde hors saison olympique) demande d'avoir fini la Carrière de la saison : sinon « Termine d'abord ta Carrière de cette saison (X/12 nations battues) ». Un joueur sans saison ouverte (Mon Club avant le niveau 10) garde sa carrière en cours. Carrières terminées : 2e critère du classement « Saison sportive » (à égalité de saison, le plus de carrières passe devant), affichées dans le profil ; envoyées dans Firestore `palmares` (champ `carrieres`, après publication des nouvelles règles). Les quêtes du mode histoire sur les nations restent validées quand la Carrière recommence.
- 6 paliers, à valider dans l'ordre (écran « Saison sportive », bandeau du menu) :

| Palier | Format | Ordinateur | Objectif | Récompense du palier |
| --- | --- | --- | --- | --- |
| 1. Échanges interclub | Combats rapides (1 période) contre des lutteurs d'autres nations | Facile | 3 victoires | 2 boosters |
| 2. Championnat régional | 6 lutteurs, double tableau | Normal | 1re place | 2 boosters |
| 3. Championnat national | 15 lutteurs, double tableau | Normal | 1re place | 3 boosters |
| 4. Tournoi international | 30 lutteurs, double tableau | Normal ou fort selon le combat | Podium (top 3) | 3 boosters |
| 5. Championnats du monde | 40 lutteurs, double tableau | Fort | Podium (top 3) | 4 boosters |
| 6. Jeux Olympiques | 40 lutteurs, double tableau | Fort | Médaille d'or | 1 légendaire (une que le joueur n'a pas) + 3 boosters rares |

- Les compétitions se paient comme un tournoi individuel (5 $) et rapportent les gains habituels (+1 médaille par combat gagné, médailles et $ selon la place, booster rare au vainqueur), en plus de la récompense du palier. Une compétition ratée peut être retentée (nouvelle inscription). Les combats interclub rapportent comme un combat rapide (+1 médaille par victoire).
- Les tableaux vont jusqu'à 64 places (1/32 de finale) ; les places vides sont des exemptions tirées au sort.
- Récompenses des modes histoire : le booster s'ouvre carte par carte avec son récapitulatif ; une fois revenu sur l'écran du mode histoire ou de la saison, les cartes de la dernière récompense ne sont plus affichées.

### Quêtes journalières

- Chaque jour (à minuit, heure du téléphone), 3 quêtes tirées parmi celles du niveau de compte : une facile, une moyenne, une difficile. Tant qu'il reste des quêtes uniques à faire pour son niveau, l'une d'elles remplace la quête facile. Une quête non finie disparaît à minuit.
- Récompenses : facile 5 $ ; moyenne 10 $ + 1 médaille ; difficile 1 booster + 2 médailles ; les 3 quêtes du jour réussies (depuis le 30/11/2026 : 1 booster rare, épique la 1re fois de la semaine) : 1 booster épique en bonus (rare avant le 28/11/2026). Les quêtes uniques ont leur propre récompense.
- Bouton « Aller à la quête » (27/11/2026) : sous chaque quête pas encore faite, un bouton mène à l'écran où la faire (Carrière, Entraînement, boutique de Social, Collection, Fusion, Tournois, Mon Club, Combat entre amis, tutoriel). Pour les quêtes contre l'ordinateur fort, en format Enchaînement ou en durée infinie, l'Entraînement s'ouvre avec ce réglage déjà choisi. Le bloc « Quêtes du jour » du menu reste compact et ouvre l'écran des quêtes.
- Changer une quête : une seule fois par jour, 5 $, contre une autre quête de même difficulté. Les quêtes uniques ne peuvent pas être changées.
- Affichage : encart « Quêtes du jour » dans le menu (progression), écran « Quêtes du jour » (récompenses, changement, boosters à ouvrir), bulle quand une quête est réussie.
- Quêtes répétables (niveau minimum) :
  - faciles : lancer un combat dans l'arène (1), gagner 1 combat contre l'ordinateur (1), jouer 1 combat rapide (1), ouvrir 1 booster (1), réussir 3 feintes (1), réussir 2 contres qui marquent (1), régler les actions d'un lutteur (2) ;
  - moyennes : gagner 3 combats contre l'ordinateur (1), gagner avec un lutteur d'une nation tirée au hasard (1), marquer 20 points au total (1), gagner par tombé (2), gagner un combat rapide par 10 points d'écart (2), gagner 2 combats en auto (3), faire une fusion (3 ; proposée seulement si une fusion est prête ou presque, à 1 double près, depuis le 28/11/2026), avancer de 2 adversaires dans l'arène (4) ;
  - difficiles : gagner contre l'ordinateur fort en jouant soi-même (2), gagner avec une carte commune contre l'ordinateur normal ou fort (3), podium d'un tournoi individuel (4), gagner un tournoi individuel (5), gagner un duel d'un tournoi par équipe (5), battre le champion d'une nation dans l'arène (6), gagner un combat en ligne contre un ami (6), gagner 3 combats d'affilée contre l'ordinateur fort (8 ; une défaite contre le fort remet la série à zéro).
  - ajoutées le 26/11/2026 : jouer 1 combat en format Enchaînement (facile, 1) ; réussir 3 combos (moyenne, 1) ; briser 2 fois la chaîne adverse (moyenne, 2) ; gagner un combat après avoir pris son second souffle (moyenne, 2) ; gagner un combat en durée infinie (difficile, 3) ; gagner 3 combats en format Enchaînement (difficile, 3). Combos, chaînes brisées et souffle ne comptent pas en combat auto. Puis : battre Cocoach (moyenne, 2) ; tenir 30 tours en durée infinie (moyenne, 2) ; gagner un combat en durée infinie qui dure 40 tours ou plus (difficile, 4 ; avant le 26/11/2026 : « avec l'épuisement réglé au tour 40 ou plus »).
- Quêtes uniques (niveau minimum, récompense) : finir le tutoriel (1, 1 booster) ; posséder 30 cartes différentes (1, 1 booster) ; première étoile (2, 20 $) ; ouvrir Mon Club (3, 1 booster rare) ; premier combat auto (3, 10 $) ; premier ami (4, 1 booster) ; remplir les 5 places de Mon Club (5, 1 booster rare) ; bonus de nation de +10 % (5, 2 boosters) ; une carte de chaque nation (6, 1 booster rare) ; légendaire débloquée par les fragments (7, 50 $) ; 60 cartes différentes (8, 2 boosters rares) ; une carte Champion du Monde (10, 100 $) ; un style de carte (10, 2 boosters rares) ; les 120 cartes (12, 1 Champion du Monde au hasard) ; ajoutées le 26/11/2026 : première action de Champion, c'est-à-dire une carte montée Champion du Monde par fusion (3, 1 booster rare) ; réussir les 4 combos différents, sur plusieurs combats (2, 2 boosters) ; faire monter Cocoach au niveau Champion du Monde (4, 2 boosters rares). Les quêtes uniques sur la collection sont validées dès qu'elles apparaissent si c'est déjà le cas. Depuis le 06/12/2026 (correctif 0.108.1 de l'atelier de nuit, appliqué en 0.120.1) : « première étoile » n'est tirée qu'avec une carte au niveau maximum, et « première action de Champion » qu'avec une carte à une fusion du Champion du Monde (ou déjà Champion) : sans cela, ces quêtes impossibles bloquaient toute la file des uniques. « Une carte Champion du Monde » compte aussi une carte montée Champion par fusion (bouton vers la Fusion). Depuis la 0.120.2 (rapport de nuit 0.108.2) : la quête « bonus de nation de +10 % » devient « bonus d'équipe au plus haut palier » (6 cartes d'une même nation, spéciale ou série dans Mon équipe, coach compris : +7 %) ; la quête du jour « Gagner avec un coach de… » tire sa nation parmi celles des cartes du joueur ; la D1 et le pôle signalent les places de Mon équipe à ouvrir et les quêtes de pôle pas encore ouvertes ; le Défi du jour affiche l'objet d'événement gagné.

### Saisons à répétition et cartes Champion du Monde

- Une saison finie, le joueur peut en commencer une nouvelle (écran Saison, bandeau du menu). La 1re saison se termine aux Jeux Olympiques ; les suivantes aux championnats du monde ; les JO reviennent toutes les 4 saisons (saisons 1, 5, 9…), comme dans la vie réelle.
- Fin de saison : en plus de la récompense du dernier palier, des cartes Champion du Monde, au hasard : 5 exemplaires d'une même carte, ou 5 cartes différentes. Une saison avec les JO donne cette récompense deux fois.
- Le nombre de saisons terminées s'affiche à côté du niveau de compte (« 🏆 2 »).
- Les scènes de la saison reviennent à chaque nouvelle saison ; sans JO, les championnats du monde et la fin de saison ont leurs propres scènes.
- 12 cartes Champion du Monde, une par nation, rareté de base « Champion du Monde » (noms inventés, tous différents de ceux des 120 lutteurs : le 26/11/2026, les Champions du Kazakhstan et d'Azerbaïdjan, qui portaient le nom d'un lutteur de leur nation, deviennent Nurbol Zhanuzakov et Ilkin Mammadzade ; style, actions et récupération de la légendaire de leur nation, avec plus d'endurance et de force). Équilibrage par simulation : environ 65 % de victoires (fourchette 62,5 à 67,5 %), contre environ 60 % pour une légendaire.
  - Verrouillées : jamais dans les boosters, ni dans l'arène, ni chez les adversaires. On les obtient en fin de saison sportive seulement (plus en boutique depuis le 04/12/2026, choix de Corentin ; ceux qui les ont les gardent).
  - Elles sont déjà au niveau Champion du Monde : leurs doubles servent à gagner des étoiles (actions moins chères) et des styles de carte, par la fusion.
  - Dans la collection, elles ont leur propre groupe : tout en bas tant que le joueur n'en possède aucune ; en haut dès la première (seulement avec les tris « Rareté de base » et « Rareté actuelle » ; tout en bas avec les autres tris), avec les cartes possédées d'abord, puis celles à gagner, dans le menu glissant (comme les autres groupes). Le compte de cartes (accueil, Collection, « Cartes trouvées ») les inclut : voir « Mes stats ».
- Collection : cartes affichées en miniature (3 par ligne sur téléphone). **Menu glissant** (0.116.0, Corentin, 06/12/2026) :
  chaque groupe (familles, Classique, Noël, cartes habillées, cartes des amis) est une bande qu'on fait glisser à gauche
  ou à droite, par pages de 2 rangées de 3 cartes (`src/page/ecrans/glissant.ts`), avec des flèches ‹ › et un compteur
  « 2/8 » ; les cartes possédées d'abord, puis celles à gagner (grisées) ; plus de bouton « Voir plus ». Un groupe d'une
  seule page reste une grille simple. La page vue est gardée quand l'écran se redessine. Onglet Marques & Sponsors : les
  blocs carte + quêtes se suivent dans le même menu glissant, un par page.
  **Étape 2 (0.117.1, 06/12/2026)**, même menu glissant ailleurs (nombre par page dans `config.ts`, `glissant`) :
  - **Mode histoire** : les 33 quêtes par pages de 5, ouvert sur la page de la quête en cours (« 3/7 ») ;
  - **Pass Lutteur** (onglet Récompenses) : les 30 paliers par pages de 6, ouvert sur la page du prochain palier ;
  - **Règles** (« Toutes les règles en détail ») : « Les modes de jeu », un mode par page ;
  - **Boutique** : une barre de raccourcis collée sous la barre du haut (Offre du jour, Objets, Boosters, Buffs,
    Pièces, Champions, Transferts) ; chaque bouton amène sa partie, titre juste sous la barre (`brancherRaccourcis`,
    `src/page/ecrans/defiler.ts`) ; un bouton dont la partie est absente ce jour-là est caché.
- **Aller à une section** (0.116.0) : un bouton qui mène à une section (« Voir » du Marché de Noël, « Ouvrir le stand »
  Nemea) aligne son titre juste sous la barre collée en haut, même si la page s'allonge encore après
  (`src/page/ecrans/defiler.ts`) ; le réalignement s'arrête dès que le joueur touche l'écran. Une carte à gagner (grisée, avec un cadenas) s'ouvre d'un clic (28/11/2026) : la carte entière en grisé (statistiques et actions) et « Où l'obtenir » (boosters selon la rareté, fragments de légende pour une légendaire, fin de saison ou boutique de Mon Club pour un Champion du Monde), pour que le joueur se fixe un objectif. Le combat rapide contre l'ordinateur reste ouvert dès le début (seul le combat auto attend le niveau 3).

### Scènes de dialogue (modes histoire)

- À chaque étape du mode histoire et à chaque palier de la saison, une petite scène façon BD (2 à 4 bulles) présente l'objectif. Elle s'affiche une fois, au menu ou dans l'écran du mode, et peut être revue (« Revoir la scène »).
- Personnages : **Darius** (Darius Westrell), le mentor, ancien champion du monde poids lourd américain devenu directeur technique, et **Cocoach**, le coach rival qu'on recroise jusqu'aux Jeux Olympiques. Darius remplace Philippe depuis le 27/11/2026 (même histoire, nouveau personnage).
- Ton de Darius : bienveillant et motivant ; chaque scène donne un objectif clair (« Objectif : … ») ; il raconte parfois une anecdote de sa carrière quand le dialogue s'y prête.
- Portrait de Darius : illustrations officielles WBC Studio (28/11/2026), 7 expressions comme Cocoach (`public/personnages/darius/expressions/`) ; chaque réplique du mentor a la sienne (textes inchangés).
- Scènes : une par quête (33 depuis le 28/11/2026 : 2 à 4 bulles pour les quêtes principales, une phrase de Darius pour les secondaires), une quand le mode histoire est terminé (Darius offre sa carte), une à l'ouverture de la saison, une par palier de la saison (6) et une finale (champion olympique).

### Moments à partager (27/11/2026)

- À certains moments, un bouton « 📸 Partager » crée une **affiche façon manga** (format story, 1080 × 1920) : grand titre penché (« TOMBÉ ! », « LÉGENDAIRE ! »…), la carte du lutteur dans le cadre de sa rareté, une phrase sur l'exploit, « Coach <pseudo> », le nom et le lien du jeu.
- Moments : victoire par **tombé** contre l'ordinateur ; **exploits** (nation battue en Carrière, Cocoach battu à un nouveau niveau, podium ou titre en tournoi individuel et dans la saison sportive, médaille d'or olympique) ; **carte légendaire** obtenue pour la première fois ; **carte secrète** (Darius, Cocoach) débloquée. Jamais pendant un tutoriel ou une partie d'essai.
- Le bouton ouvre le menu de partage du téléphone (WhatsApp, Instagram, Messenger, SMS…) avec l'image et un texte prêt, suivi du **lien simple** du jeu (sans code d'invitation). Sans menu de partage (ordinateur), l'image est téléchargée.
- Pas encore : le combat entre amis (son écran de fin est à part).

### Cocoach : expressions, rival puis ami (27/11/2026)

- Caractère : compétiteur, taquin, stratège ; il défie le joueur et le pousse à se dépasser.
- Dialogues : chaque réplique de Cocoach a une expression (Neutre, Content, Malin, Vaincu, Vainqueur, Arrogant, Méfiant), montrée par son portrait (`public/cocoach/expressions/`). Sans expression : Neutre.
- Rival jusqu'à la première médaille d'or aux Jeux Olympiques : ton moqueur, cercle du portrait rouge.
- Le jour de cette médaille, une scène à part (montrée une fois) : vaincu, il reconnaît le joueur, lui offre sa carte et devient un **ami qui le challenge**. Ensuite, les scènes de la saison ont une version « ami » (complice mais toujours compétitif) et son cercle devient doré.
- Le rival de la durée infinie prend l'illustration de son niveau (Rare, Épique, Légendaire, Champion du Monde) ; l'encart du rival à l'Entraînement montre son illustration de présentation (bras croisés).
- Illustrations de carte : définitives depuis le 27 novembre 2026, grand format (1024 × 1536, `public/cocoach/cartes/`). Leur bandeau de rareté imprimé en bas reste hors du cadre de la carte (cadrage sur le haut de l'image), pour ne pas doubler la rareté écrite par le jeu. Expressions : 512 × 512. Fiche personnage, planche de contrôle et anciennes images : `direction-artistique/cocoach/` (jamais affichées dans le jeu).
- Le lutteur de test du mode développeur s'appelle désormais « Cocoach (test) ».
- À faire lors de la fusion de la branche graphique (`integration-graphique-v1`) : elle contient d'anciennes images de Cocoach, à remplacer par celles-ci ; les cartes verticales ne doivent pas dessiner leur propre étiquette de rareté par-dessus le bandeau de Cocoach.

### Cartes secrètes : présentation (27/11/2026)

- Cartes « pleine illustration » (style des cartes « full art ») : sur les cartes de Darius et de Cocoach, l'illustration couvre toute la carte ; le nom, les statistiques, les actions et les déblocages passent par-dessus, sur des pavés sombres translucides pour rester lisibles. Images : `public/personnages/darius/champion.webp` (le même fichier que la carte) et `public/cocoach/cartes/champion-pleine.webp` (sans le bandeau de rareté, qui passait sous les boutons).
- Collection : le groupe Champions du Monde compte les 12 Champions à part et ajoute les cartes secrètes gagnées (« 2/12 · 2 secrètes ») ; une carte secrète non gagnée n'apparaît pas.
- Emblème du style « Ceinture » (et des autres styles) des cartes Champion du Monde : plus transparent, pour ne plus cacher les chiffres.

### Carte secrète de Cocoach (27/11/2026)

- Easter egg : la carte **Cocoach**, Champion du Monde de naissance (style du rival : technicien des feintes et des ceintures, Europe ; endurance 59 (60 avant les rééquilibrages du 28/11/2026), force 175, récupération 44 % ; action de Champion : Changement de niveau). Actions de base depuis les quatre familles (10/12/2026) : Contre, Ceinture arrière, Parade, Feinte (la Simple jambe est devenue son 1er déblocage). Différente du rival de la durée infinie et du lutteur de test.
- **Première médaille d'or aux JO** : la carte, avec **4 étoiles** posées au hasard sur 4 actions différentes (−1 au coût de chacune), tirées une fois pour toutes.
- **Chaque médaille d'or aux JO suivants** : un exemplaire de plus, qui sert de double pour la fusion (étoiles et styles de carte, règles habituelles : 2 doubles par étoile, 3 étoiles au plus par action).
- Jamais dans les boosters, l'arène, la boutique, les fins de saison ni les quêtes. Jouable partout ; visible dans la collection (groupe Champions du Monde) une fois gagnée.
- Équilibrage (simulation du 27/11/2026, sans ses étoiles) : 65,8 % de victoires, dans la fourchette des Champions du Monde (62,5 à 67,5 %) ; remesuré après la règle de priorité du combo et le rééquilibrage de l'étape 6 : 65,1 %.

### Carte secrète de Darius (27/11/2026)

- Easter egg : la carte **Darius Westrell**, Champion du Monde de naissance (style « Lutteur de pression, très physique », actions de la légendaire des USA, action de Champion : Tour de hanche ; endurance 72 depuis le 06/12/2026 (70 avant), force 165).
- Gagnée **uniquement** en terminant le mode histoire (étape 18), en plus de la légendaire offerte. Jamais dans les boosters, l'arène, la boutique, les fins de saison ni les quêtes. Un seul exemplaire.
- Elle arrive avec **2 étoiles**, posées au hasard sur 2 de ses actions différentes (−1 au coût de chacune), tirées une fois pour toutes le jour où on la gagne.
- Jouable partout (carrière, entraînement, tournois, Mon Club, combat entre amis). Elle n'apparaît dans la collection (groupe Champions du Monde) qu'une fois gagnée.
- Équilibrage (simulation du 27/11/2026, sans ses étoiles) : 64,9 % de victoires, dans la fourchette des Champions du Monde (62,5 à 67,5 %) ; remesuré après la règle de priorité du combo et le rééquilibrage de l'étape 6 : 67,0 % (toujours dans la fourchette, près du haut).
- Illustrations officielles WBC Studio (28/11/2026) : l'illustration Champion originale CH01, sans bandeau (le jeu écrit lui-même la rareté), sa présentation et son visage pour les petits cadres. Ses illustrations Épique et Légendaire restent au studio : la carte est toujours Champion du Monde. Anciennes images provisoires gardées dans `direction-artistique/darius/ancien/`.
- Un seul Darius : la carte épique `usa-7` est Tucker Holloway, avec ses propres illustrations.

### Outils de test (à retirer avant le lancement public)

- Mode histoire et saison : un bouton « ⏭ Passer à l'étape suivante (test) » / « Passer au palier suivant (test) » valide la quête ou le palier en cours comme s'il était réussi, avec sa récompense et sa scène de dialogue, pour parcourir toute l'histoire.
- Lutteur de test **Cocoach (test)** (nommé « Cocoach » avant le 27/11/2026) : déjà Champion du Monde, avec les meilleures statistiques du jeu (le maximum des 120 lutteurs pour l'endurance, la force et la récupération, plus le bonus de Champion du Monde). Il apparaît en tête des listes de choix contre l'ordinateur (arène, combat rapide, tournoi individuel, saison), mais pas dans la collection, les boosters, l'arène adverse ni Mon Club, et il ne peut pas être choisi en ligne.
- Collection, réglages de test : « +10 médailles », « +50 $ », mode test (toutes les cartes), ouvrir un booster.
- Bonus du pseudo « Coco » (1000 $) et bouton « Passer le combat et gagner » : réservés au mode développeur (`?dev`) depuis la bêta (26/11/2026), car n'importe quel testeur pourrait choisir ce pseudo.
- Depuis la 0.37.1 (29/11/2026), tous ces outils demandent le mode développeur, lui-même réservé au compte administrateur de Corentin (voir « Mode développeur » plus bas) : ils restent dans le code pour continuer à tester.

### Salle en ligne : retour d'un joueur

- Si un joueur quitte la salle puis la rejoint avec le code (il arrive alors comme invité, même s'il l'avait créée), les deux joueurs se retrouvent avec le même rôle. Le jeu le détecte et rétablit tout seul un hôte et un invité (départage par un jeton tiré au hasard) ; celui qui change de rôle rechoisit son lutteur, et le combat démarre normalement. S'il devient l'hôte, la salle repasse en mode de base, sans combat rapide.

### Combat automatique

- À partir du niveau de compte 3, un bouton « ⚡ Combat auto » apparaît à côté de chaque bouton de combat contre l'ordinateur (arène, combat rapide, tournois, revanche, adversaire suivant). Avant, il est affiché verrouillé.
- L'ordinateur choisit alors les actions du lutteur du joueur (avec ses 4 actions réglées) et joue tout le combat d'un coup : le joueur arrive directement sur la page de fin (verdict, score, journal tour par tour), avec le booster, les médailles et les $ s'il doit en gagner.
- Force de l'auto selon le niveau de compte : au niveau 3, il joue comme l'ordinateur normal ; ensuite, chaque décision est prise de plus en plus souvent comme l'ordinateur fort, jusqu'à toujours jouer « fort » au niveau 10.
- Au-dessus du niveau 10, contre l'ordinateur, l'auto gagne environ 3 combats sur 4 : contre l'ordinateur fort, son lutteur reçoit +14 % d'endurance, de force et de récupération (mesuré : environ 75 % de victoires) ; contre le normal (environ 80 %) et le facile (environ 92 %), il dépasse déjà 3 sur 4 sans bonus. En ligne, jamais de bonus.
- En ligne : chaque joueur peut cocher « Combat automatique » avant de choisir son lutteur. Le combat se joue en automatique seulement si les deux l'ont coché (sinon, combat normal). Les deux téléphones calculent le même combat, l'ordinateur jouant pour chacun selon son niveau de compte.
- Depuis le 26/11/2026, l'auto n'est permis que contre un lutteur déjà battu au moins une fois en jouant soi-même (liste gardée dans la sauvegarde ; les combats en ligne ne comptent pas). Partout contre l'ordinateur : Carrière, Entraînement, tournois, interclub, revanche, adversaire suivant. Sinon, le bouton est grisé : « Auto : bats-le d'abord à la main ». À l'Entraînement et en interclub, où l'adversaire est tiré au hasard, l'auto le tire parmi les lutteurs déjà battus à la main ; contre Cocoach, il faut l'avoir battu à la main. Exception : le combat auto entre amis reste comme avant (l'adversaire n'est pas connu avant le choix).
- Une victoire en automatique compte pour tout (médailles, boosters, mode histoire), sauf l'étape 9 du mode histoire (« Battre l'ordinateur fort »), à gagner à la main.
- **Depuis le 28/11/2026 (version 0.33.0), l'auto a un but** (remplace la règle du 26/11/2026 ci-dessus, sauf entre amis) :
  - Il n'existe plus qu'en **Carrière** (adversaire en cours, adversaire suivant, revanche, boss à réaffronter) et en **tournoi** (individuel, compétitions de la saison, par équipe). Plus d'auto à l'Entraînement ni en interclub.
  - Carrière et tournois sont suivis **à part**. En Carrière : il faut avoir battu cet adversaire à la main en Carrière. En tournoi : à la main dans n'importe quel tournoi. Les anciennes sauvegardes gardent leurs adversaires déjà battus à la main, dans les deux modes.
  - Une **défaite en auto** bloque l'auto contre cet adversaire (dans ce mode) jusqu'à la prochaine victoire à la main contre lui. Bouton : « Auto : perdu en auto : rebats-le à la main ».
  - Au plus **5 combats auto par jour pour un même duo** (mon lutteur + l'adversaire), remis à zéro à minuit.
  - **Renforcement** : chaque victoire contre un adversaire (à la main ou en auto) le rend plus fort la fois suivante dans ce mode : +2 % d'endurance et de force (pas la récupération), au plus +40 % (20 victoires). Compteurs séparés Carrière / tournoi, gardés d'une carrière à l'autre. Les stats affichées avant le combat (présentation, carte, boss) sont les stats renforcées, avec « 💪 Renforcé : +X % ».

### Carte Personnage (lot A, 29/11/2026)

Chaque joueur crée **son propre lutteur** au début du jeu, guidé par Darius (écran « Ton lutteur », après le premier combat d'un nouveau joueur, voir ci-dessous).
- **Premier combat d'un nouveau joueur** (06/12/2026, Corentin : les 5 premières minutes doivent être fluides et rapides) : après le pseudo, Darius demande du renfort (« un de mes lutteurs s'est blessé à l'entraînement »). Le joueur prend un lutteur de **l'équipe de Darius** : une carte Créateur de la collection Classique tirée au hasard, parmi celles qui ont une attaque, une défense et une feinte. Il joue **une période de 6 tours** contre le sparring-partner de Darius (le premier adversaire de la Carrière, ou la première carte commune qui a les 3 familles). Chaque tour est écrit à l'avance (`premierCombat.familles`, graine `premierCombat.graine`) : la bulle « Darius » annonce l'action de l'adversaire et seule l'action qui la bat est jouable. Un test vérifie que le joueur gagne la période avec chacun des lutteurs de l'équipe, sans pile ou face. Pendant les tours guidés, ni la question « Activer l'action spéciale ? » (quand le conseil n'est pas une spéciale) ni la fenêtre Vision de jeu ne s'ouvrent. Ensuite, Darius reprend la carte prêtée (elle n'est pas donnée) et explique comment la gagner : trouver le code du Créateur sur son Instagram, puis le battre dans la tuile **Challenges** dès qu'elle s'ouvre (choix de Corentin, 06/12/2026). Puis : « Tu as de l'avenir. Ouvre ta salle, puis un club, puis un pôle », et la création du lutteur. Fonds des deux scènes : la salle d'entraînement, puis l'illustration « Tu as de l'avenir » (`avenir.webp`). Ce combat compte comme le tutoriel fini (quête « Finir le tutoriel »). Le grand tutoriel (bouton « Tutoriel » de l'écran Combat) ne change pas. Code : `src/page/premier-combat.ts`, `lancerPremierCombat` dans `src/page/ecrans/tutoriel.ts`.
- **Prise en main** (06/12/2026, Corentin) : après le premier combat guidé et la création du lutteur, les **2 combats suivants** (`priseEnMain.combats`) se jouent sans rien autour, **qu'ils soient gagnés ou perdus** (personne ne reste bloqué). Pendant ce temps :
  - Darius donne l'objectif en 2 bulles (scène h0 raccourcie) : gagner un combat en Carrière ;
  - sur l'accueil, la tuile Carrière brille doucement, le bouton « LUTTER » mène à la Carrière, et aucune pastille « ! » ne s'affiche ;
  - ni le tutoriel de la Carrière (2 pages et partie d'essai : il n'est plus montré à un joueur qui a fait le premier combat), ni aucun autre tutoriel automatique, ni la fenêtre Vision de jeu, ni les annonces de l'accueil (communauté, JARVIS, événements, D1, pôle, écrans « Débloqué ! », scènes suivantes du mode histoire). Seule la demande d'accord des statistiques reste.
  - Ensuite, Darius conclut en une bulle (« Tu as pris le coup de main ») et la fenêtre « Installer le jeu » s'ouvre, avec « Plus tard ». Tant que le jeu n'est pas installé, un bouton bleu « Installer le jeu sur ton téléphone » apparaît en bas de l'accueil quand il n'y a pas de récompense à ouvrir. Puis tout reprend son cours.
  - Juste après « Installer le jeu » (ou tout de suite si le jeu est déjà installé), un joueur sans compte voit **une fois** « Garde ta progression » (Créer un compte, J'ai déjà un compte, Jouer quand même).
  - **Son premier jour de jeu** (jour du premier combat guidé, heure de Paris, `premierJour`) :
    - pas de fenêtre « Bon retour, tu n'es pas connecté » à chaque ouverture du jeu : elle revient dès le lendemain ;
    - **une seule fenêtre par retour à l'accueil**, la Communauté comprise : elle ne passe que s'il n'y a rien d'autre à montrer.
  - Les joueurs d'avant le 06/12/2026 ne sont pas concernés (`priseEnMain` et `premierJour` à null). Code : `src/page/prise-en-main.ts`.
- **Ordre des annonces de l'accueil** (06/12/2026) : l'événement en cours (Noël, puis Nemea) passe avant la D1 et l'entraînement du pôle, car il ne dure qu'un temps et rapporte des récompenses.
- **Le retour d'un joueur** (06/12/2026, Corentin : « le parcours du lendemain ») :
  - **Le lendemain de son premier jour** (ou plus tard), une fois, avant les autres fenêtres : Darius l'accueille (« De retour sur le tapis ! ») et lui montre son cadeau du jour et ses récompenses à ouvrir. Boutons « Prendre mon cadeau » (la récompense du jour s'ouvre), « Ouvrir mes récompenses », « Plus tard ». Rien à prendre : pas de fenêtre. Les joueurs d'avant ne sont pas concernés.
  - **Une fenêtre à la fois** : « Bon retour, tu n'es pas connecté » ne s'ouvre qu'à une ouverture du jeu où l'accueil n'a rien montré d'autre (sinon, à la prochaine). Un joueur connecté garde sa petite bulle, et l'alerte si sa sauvegarde a échoué.
  - **Un seul message d'accueil par ouverture** (WBC-10, Corentin, 22/12/2026, choix a ; `src/page/accueil-unique.ts`) : un message ne s'ouvre que sur un écran vraiment libre (aucune fenêtre ni scène, ni la fenêtre « Rafraîchir », ni l'écran de chargement). Une seule fenêtre d'accueil par ouverture du jeu, la première venue (l'annonce de la bêta, « Bon retour » en fenêtre, la décision sur la photo) ; les autres attendent la prochaine ouverture. « Débloqué ! » tombé pendant l'ouverture compte comme elle ; l'ouverture finit quand le joueur quitte le menu, ou au bout de 45 s. Pendant l'ouverture, les petites bulles passent après les fenêtres, une par une.
  - **Aide avant le mur** : après **2 défaites de Carrière d'affilée** (`REGLES.rappels.defaitesCarrierePourConseil`, Carrière du Personnage comprise), s'il a des récompenses fermées, Darius lui conseille sur l'écran de fin de les ouvrir puis de choisir sa meilleure carte, avec un bouton « Ouvrir mes récompenses ». Une victoire de Carrière remet la série à zéro.
  - **Bouton qui brille** : à partir de **5 récompenses à ouvrir** (`REGLES.rappels.recompensesQuiBrillent`), le bouton « X récompenses à ouvrir » de l'accueil brille doucement.
- **Apparence** : au choix parmi les 48 cartes communes illustrées. Les niveaux gagnés par fusion gardent les illustrations de cette carte.
- **Chiffres et style** : ceux de la commune choisie (endurance, force, récupération, famille spéciale). Rareté de départ : Commune.
- **Nom** : le pseudo du coach (il suit les changements de pseudo). **Nation** : au choix parmi les 12 (noms locaux des actions, bonus de nation des tournois par équipe).
- **Statistiques** : celles de la commune choisie. **La carte Personnage est volontairement plus forte que les autres** (Corentin, 30/11/2026) : le joueur s'y attache, l'améliore et la joue en ligne ; en guerre de clan, l'ordinateur adverse reçoit un buff temporaire pour compenser (voir « Guerre de la semaine »). La baisse de 5 % de la 0.50.0 est abandonnée (`malusStats` = 0).
- **Actions** (06/12/2026, choix de Corentin : le joueur ne les choisit plus à la création) : le jeu lui donne **une action de chaque famille** (attaque, défense, contre, feinte), celle de sa carte d'origine ; si sa carte n'en a pas dans une famille, l'action la moins chère de cette famille (`actionsAuto`). La création n'a plus que deux choix : l'apparence et la nation. Jamais d'action de Champion du Monde (avec elles il gagnait 92 % de ses combats). Il peut ensuite régler ses actions dans la Collection parmi les **15 actions ordinaires**, dont au moins une de la famille de l'action spéciale ; les actions débloquées par fusion se choisissent aussi parmi elles. Un personnage qui avait des actions de Champion est remis en règle au chargement. Avant le 06/12/2026 : 3 actions au choix, puis une 4e à choisir à la fin du tutoriel ; un personnage resté à 3 actions est **complété d'office** au chargement (l'action automatique d'une famille qui lui manque) et entre dans la collection.
- Il a sa section « Mon lutteur » en haut de la Collection et se règle comme les autres cartes.
- Jamais dans les boosters, les échanges, le marchand ni les fragments.
- **En ligne** (29/11/2026) : jouable dans tous les combats en ligne (collection et cartes de base). Sa « fiche » (commune d'origine, nation, nom, 4 actions, actions débloquées) part avec le choix du lutteur ; l'autre téléphone la vérifie (commune existante, actions valides, pas plus d'actions débloquées que son niveau ; chiffres toujours ceux de la commune) et la reconstruit sous l'identifiant `personnage-ami`, avec son illustration. Les deux joueurs peuvent jouer chacun leur personnage.
- Anciens joueurs : Darius propose la création à l'ouverture du jeu (bouton « Plus tard », reproposé à l'ouverture suivante). Leur tutoriel est considéré comme fini s'ils ont déjà une trace de jeu (victoire, mode histoire commencé, bonus ou quête du tutoriel) (sans effet sur la création depuis le 06/12/2026 : les actions sont données d'office).
- Sauvegarde : `personnage` (carte commune d'origine, nation, actions, déblocages) et `tutorielFini`. Logique dans `src/page/personnage.ts`, écrans dans `src/page/ecrans/personnage.ts`.
- **Écran « Mon lutteur »** (`#personnage`, lots B et C, 29/11/2026) : rond sur l'accueil (icône bleue, rouge à partir de 75 % des 25 quêtes, `seuilIconeRouge` ; pastille « ! » s'il y a une action à choisir), lien depuis la section « Mon lutteur » de la Collection. Il montre la carte, son niveau et ses exemplaires (jauge de la prochaine fusion), ses 12 nations, ses quêtes, ses quêtes du jour et de la semaine, et les buffs gagnés.
- **Nations** (lot C) : une nation compte pour lui quand ses 5 combats de Carrière sont tous gagnés avec lui. Bandeau de rappel sur l'écran Carrière ; si la nation a été commencée avec lui, choisir une autre carte demande un second appui (« Cette nation ne comptera plus pour ton lutteur »). Les nations déjà battues (carrière en cours, ou toutes après une carrière finie) se **rejouent** avec lui depuis son écran : les 5 mêmes adversaires, aux niveaux de la Carrière, une médaille par victoire, pas de booster. Chaque nation qui compte (une seule fois) : 1 exemplaire (aucun pour la 1re, sa carte de départ comptant comme le 1er ; 2 pour la 12e), soit 13 en tout avec la carte de départ : **Rare à la 5e nation, Épique à la 8e, Légendaire à la 10e, Champion du Monde à la 12e** (fusion 5, 4, 3, 3 exemplaires ; vérifié et réglé le 30/11/2026, choix de Corentin). La quête de la semaine ne donne son exemplaire qu'une fois Champion du Monde (étoiles). Buffs en fin de nation : 2e +1 %, 5e +1 %, 8e +2 %, 11e +2 %, 12e +5 %.
- **Fusion** : comme une commune (mêmes exemplaires, même bonus). À chaque niveau gagné, Darius fait choisir une **nouvelle action** parmi celles qu'il n'a pas (8 au plus) ; elle coûte 1 de moins, comme toute action débloquée.
- **25 quêtes** dans l'ordre (mini mode histoire), toutes avec le personnage : 1 gagner un combat (20 pièces) · 2 régler ses actions (10) · 3 gagner en Carrière (1 booster) · 4 marquer 10 points dans un combat (20) · 5 gagner 3 entraînements (1 booster) · 6 réussir un combo (30) · 7 ★ battre 1 nation (1 booster rare) · 8 gagner en 3 périodes sans en perdre une (1 booster) · 9 battre l'ordinateur fort (1 rare) · 10 gagner 10 combats (50) · 11 ★ 2 nations (1 rare) · 12 podium d'un tournoi individuel (1 rare) · 13 ★ battre Cocoach le rival (buff +1 %) · 14 ★ 4 nations (1 épique) · 15 niveau Rare (1 rare) · 16 gagner en Enchaînement (1 booster) · 17 gagner par tombé (1 rare) · 18 gagner 25 combats (buff +2 %) · 19 ★ 6 nations (1 épique) · 20 gagner un tournoi individuel (2 rares) · 21 niveau Épique (1 épique) · 22 gagner 50 combats (100) · 23 niveau Légendaire (2 épiques) · 24 ★ les 12 nations (2 épiques) · 25 ★ Champion du Monde (buff +5 %). Un événement ne valide qu'une quête ; celles qui portent sur l'état (victoires, nations, niveau) se valident tout de suite si c'est déjà fait. Boosters dans la boîte à récompenses (source « Ton lutteur »), pièces et buffs tout de suite.
- **Du jour et de la semaine** : gagner 2 combats avec lui (10 pièces) et marquer 15 points avec lui (10 pièces), chaque jour ; gagner 10 combats avec lui (1 booster rare), chaque semaine (à partir du lundi).
- **Buffs** : gagnés avec les quêtes du personnage et ses nations (et achetés en boutique, voir « Buffs ») ; rangés dans l'inventaire (`buffs` de la sauvegarde).
- Chiffres dans `REGLES.personnage` (`config.ts`), logique dans `src/page/personnage-quetes.ts`.
- À venir : lot E (buffs en euros, par Stripe).

### Photo du joueur sur sa carte Personnage (étape 1, 30/11/2026)
- Écran « Mon lutteur » → bloc **Ma photo** → écran **Ma photo** (adresse #photo, même fond que « Mon lutteur »).
- **Dès la création** (précision de Corentin, 30/11/2026) : Darius l'annonce au choix de l'apparence, puis l'écran « Ton lutteur est né » propose « Mettre ma photo » (ou « Me connecter pour mettre ma photo »). Le bloc « Ma photo » est aussi dans « Mon lutteur » avant la 4e action (tutoriel pas fini).
- Réservé aux joueurs **connectés à un vrai compte** (Google ou e-mail) ; sinon le bouton ouvre « Mon compte ».
- Le joueur envoie **1 ou 2 photos** : la carte, et en option une 2e pour les petits cadres (sans 2e photo, la première sert partout).
- Le jeu **recadre** chaque photo au format des illustrations (3:2 ; toute la largeur, plutôt le haut d'une photo en hauteur pour garder la tête) et l'**allège** (960 × 640 pour la carte, 600 × 400 pour la 2e ; 180 Ko au plus chacune). Chiffres : `REGLES.photos`.
- Cases obligatoires : « C'est moi sur la photo, et j'accepte qu'elle soit vue par les autres joueurs » ; « J'ai 15 ans ou plus », sinon « Un de mes parents est d'accord ». **Remplacé le 24/12/2026** (0.139.1, Corentin : « Fermer aux mineurs », en attendant la fin de la mission conformité) : « J'ai 18 ans ou plus », et « C'est moi sur la photo. J'accepte qu'elle soit transformée avec ChatGPT, et que l'illustration soit vue par les autres joueurs ». Sans la première case, pas d'envoi, même avec l'accord d'un parent ; le serveur refuse aussi (`majeur` dans les règles Firebase, donc aussi pour une ancienne version du jeu). L'écran, « Mon lutteur » et Darius le disent avant. Les illustrations déjà acceptées restent. Tableau de bord : une photo envoyée avant cette règle porte un avertissement (« Ne passe pas cette photo dans ChatGPT sans être sûr de son âge »).
- La photo part **en attente** dans Firebase (`photos/<joueur>`). Elle n'est visible que par son propriétaire et les administrateurs ; seul un administrateur peut la passer « acceptée » ou « refusée » (étape 2). Un envoi par minute au plus ; un nouvel envoi remplace le précédent et repart en attente.
- Le bloc « Ma photo » affiche l'état : pas de photo, en vérification, acceptée, pas retenue. Bouton « Retirer ma photo » : la photo est effacée de Firebase.
- **Ordre des photos** (0.58.5, 30/11/2026, demande de Corentin) : la **1re photo** est la photo de profil (présentation : petits cadres, face-à-face, listes, clan) ; la **2e** (facultative) est la photo de la carte. Avec une seule photo, elle sert pour les deux. (Avant : la 1re allait sur la carte.)
- **Créateurs gagnés aux classements** (Corentin, 02/12/2026) : semaine du lundi au **dimanche midi** (heure de France). Trois classements de la semaine par joueur : **points gagnés en combat classé** (victoires et défaites, jamais sous zéro), **points des défis créateurs**, **progression de la carte Personnage** (`src/page/semaine.ts`, publiés dans `semaines/<semaine>/joueurs/<uid>`, compte obligatoire). Chaque dimanche à 12 h 05 (fonction `recompenserGuerres`), le **top 5 de chaque classement** gagne un créateur ; les **membres des pôles du top 5** du Championnat de la semaine aussi, et le dernier dimanche du mois les **membres des pôles du top 3 du mois**. Le gain (crédit `createurs` du portefeuille, un par joueur et par classement) débloque dans le jeu **un créateur que le joueur n'a pas encore** (au hasard parmi les créateurs actifs : sa carte et un booster épique, comme son code), ou un booster épique s'il les a tous ; rangé dans la boîte à récompenses et annoncé. Écran Classement : bloc « 🏆 Cette semaine » avec mes trois scores et la règle. Logique serveur : `functions/src/createurs-gagnes.ts`.
- **Adversaire de l'ordinateur en combat classé** (Corentin, 02/12/2026) : quand personne n'est trouvé, l'ordinateur pioche son lutteur dans **une seule pioche, sans priorité** : les cartes de la **collection du joueur** (sauf celle qu'il joue et sa carte Personnage), à **son niveau atteint** (rareté, étoiles ; sans buffs), et les **cartes Personnage des joueurs venus dans la journée** (jour de Paris), avec leur image stylisée s'ils en ont une. Sans réseau : la collection seule. Chaque joueur qui a créé son lutteur dépose sa fiche (format du combat entre amis : source, nation, actions, déblocages, pseudo de coach, grade) dans `personnagesPublics/<uid>`, une fois par jour ou quand son lutteur change (lue par les joueurs connectés, écrite seulement par son joueur). Logique : `src/page/adversaires-ordi.ts`.
- **Écran d'ouverture « STUDIO COCOACH »** (Corentin, 02/12/2026, comme à l'ouverture des grands jeux mobiles) : dès l'ouverture du jeu, avant l'écran de chargement, le logo animé de Corentin (médaille d'or au lutteur qui s'allume, puis un reflet ; `public/ui/studio-cocoach-hd.webp`, 900 × 900 ; animation faite par le jeu : allumage en 1,1 s puis reflet doré) sur fond bleu nuit, bords adoucis. Il s'efface après `REGLES.chargement.studioMs` (2,2 s depuis l'ouverture de la page) ou d'un appui ; le chargement continue derrière (`index.html`, `src/page/studio.ts`). **Ouverture refaite (03/12/2026, demande de Corentin, d'après la vidéo d'ouverture de Clash Royale)** : ouverture complète en **5 s** (`REGLES.chargement.ouvertureMs`). Écran noir du début réduit : le logo est demandé en premier par le navigateur et s'allume en 0,25 s, avec un **halo doré** qui s'élargit derrière lui puis s'atténue ; il reste jusqu'à 2,2 s, s'éteint vers le noir en 0,3 s (`studioFonduMs`), puis l'écran de chargement apparaît net (sans fondu croisé). L'écran de chargement a une **grosse barre sur toute la largeur en bas**, qui se remplit en or avec le **pourcentage écrit dedans** (rapide au début, plus lente à la fin, 100 % juste avant l'accueil ; calcul `pourcentChargement` dans `src/page/chargement.ts`), et la phrase de chargement juste au-dessus, plus grande et contournée de noir pour bien se lire sur l'illustration. Avant un combat, même barre avec son pourcentage (3 s) ; pendant la recherche d'adversaire, même barre, qui va et vient sans pourcentage (durée inconnue).
- **Fenêtre « Communauté » à l'ouverture** (Corentin, 02/12/2026) : juste après « Quoi de neuf » (elle attend que sa fenêtre soit fermée), **une fois par jour** (jour de Paris) et de nouveau **dès qu'un palier est franchi** (titre « 🎉 On vient de passer les N joueurs ! »), pour les joueurs qui ont passé la 1re étape, jamais pendant un combat. Deux chiffres : **joueurs ayant joué** (un appareil = un joueur) et **en ligne maintenant** (au moins 1 : toi compris). Darius et Cocoach, de plus en plus contents selon le palier atteint (0, 100, 250, 500, 1 000, 2 500, 5 000, 10 000 : `REGLES.communaute.paliers`), encouragent à parler du jeu ; boutons « 📣 Partager le jeu » (lien d’invitation, comme le parrainage), « 📷 Suivre le jeu sur Instagram » (compte du jeu, nouvel onglet ; phrase : « Un abonnement, un like, un partage : c’est le meilleur moyen de soutenir le créateur du jeu ») et « Plus tard ». **Joueurs en ligne** (Corentin, 02/12/2026) : bouton « 👀 Voir les joueurs en ligne » sous les chiffres : liste des joueurs vus ces 5 dernières minutes (pseudo, niveau), chacun avec « Ajouter en ami » (ami ajouté à ma liste, comme le parrainage). **Tout le monde apparaît par défaut** ; « Me cacher de la liste des joueurs en ligne » dans le Profil (fiche effacée). Fiche `joueursEnLigne/<uid>` (pseudo, identifiant de coach, niveau, vu), réécrite avec la présence ; logique `src/page/joueurs-en-ligne.ts`. Écran **Combat** : badge « 🟢 N en ligne » (même nombre), qui ouvre la liste. Les nombres viennent de la fiche publique `reglages/communaute`, recalculée toutes les 10 minutes par le serveur (fonction `compterJoueurs`) ; les fiches des appareils restent lisibles seulement par l'administrateur. Répliques : `src/page/communaute.ts`.
- **Tableau de bord : combats en ligne classés** (Corentin, 02/12/2026) : nombre de combats classés **lancés au total**, dont **joueur contre joueur** (adversaire trouvé ; le reste contre l'ordinateur), et **terminés** (allés à leur terme ou par abandon, nombre d'abandons précisé). Une fiche par combat dans `combatsClasses/<id>` (type, heure de lancement, issue notée une fois ; rien de personnel), créée par le jeu : un combat entre deux joueurs compte une fois (identifiant tiré du code de la salle). Comptés à partir de la version qui l'ajoute ; un combat quitté sans fin (jeu fermé, réseau coupé) est lancé mais pas terminé. Logique : `src/page/combats-classes.ts`.
- **Signaler un problème (bouton 🐞, Corentin, 02/12/2026)** : un petit bouton rond 🐞, discret et semi-transparent, sur **chaque écran** (combat et fenêtres compris) ; **place automatique** (0.69.2, signalement de Corentin du 02/12/2026) : à chaque changement d'écran, il se pose sur la première place libre (aucun bouton, texte ou image dessous) : bas gauche, bas droit, puis les bords en remontant, sinon la place la moins couverte (`src/page/place-bouton.ts`) ; masquable dans le Profil (« Masquer le bouton 🐞 »). Un appui **photographie l'écran affiché** (le jeu prend la capture lui-même : rien d'autre ne peut être envoyé ; bibliothèque html-to-image, chargée à ce moment-là) puis ouvre « Signaler un problème » : **thème** (Affichage ; Combat et règles ; Cartes et collection ; Boutique, pièces et récompenses ; En ligne, amis, pôles ; Textes et dialogues ; Autre), **commentaire** (5 à 1 000 caractères) ; **e-mail de réponse** (0.69.2) : avec un compte, celui du compte, affiché et non modifiable (le serveur garde l'adresse de la connexion, `emailRetenu`) ; sans compte, le champ (15 ans et plus) et un lien « Créer mon compte », la capture du jeu, et en option **une capture d'écran du téléphone** (format d'écran vérifié : rapport hauteur/largeur entre 1,6 et 2,4, sinon refusée ; réduite à 450 Ko). Le jeu joint version, écran, appareil, taille d'écran et dernier combat. Ouvert à **tous les joueurs** (même sans compte), un signalement toutes les 2 minutes. Envoi au serveur (fonction `signaler`) : enregistré dans `signalements/<id>` (lu seulement par l'administrateur ; il ne peut changer que le statut et la note), notification **ntfy** sur le téléphone de Corentin. Tableau de bord : bloc « Signalements » (captures, thème, texte, informations ; « En cours », « Traité » ; **« 📋 Copier pour Claude »** (0.69.1, 02/12/2026, demande de Corentin) : copie tout le signalement en texte (id, statut, thème, date, pseudo, version, écran, appareil, sujets, commentaire, note, dernier combat coupé à 3 000 caractères), **sans l'e-mail ni les captures**, à coller dans n'importe quelle discussion Claude ; la capture s'envoie à part si besoin). « En cours » et « Traité » sont visibles par le joueur dans la page Support, « Mes signalements » (0.69.3), avec la note : la note est donc écrite pour le joueur (ex. « Corrigé en 0.69.3, merci ! ») ; JARVIS ne lit que les signalements « nouveau ». **Qui décide de la publication** (Corentin, 02/12/2026) : un signalement envoyé par l'administrateur (Corentin) est une consigne : il est traité et **publié directement** (fusion sans validation de plus). Un signalement d'un joueur : statut suivi dans le tableau de bord, correction préparée, puis **validation de Corentin avant la fusion** ; si la fusion est refusée, lui demander s'il faut corriger la consigne ou supprimer le signalement. **JARVIS** lit les signalements par une porte sécurisée (fonction `signalements`, en-tête `X-Jarvis-Key`) : `GET ?statut=nouveau` (captures en base64), `POST {id, statut, note}` ; il étudie, propose une correction et une **diapo correctif**, puis marque « traité ». Réglages privés (console Firebase, jamais dans le dépôt) : `reglagesPrives/serveur` avec `ntfy` (sujet) et `jarvis` (clé). Règles partagées : `functions/src/signalements-regles.ts`. L'ancien « Signaler un bug » (texte seul) passe par ce même formulaire. **Sujets à améliorer** (Corentin, 02/12/2026) : le joueur coche **1 à 3 sujets** qu'il aimerait voir s'améliorer (combats, cartes et collection, mode histoire, jeu en ligne, pôles et amis, récompenses et boutique, événements, graphismes et affichage, rapidité du jeu : `SUJETS_AMELIORATION`) ; le tableau de bord en fait le total (« Ce que les joueurs veulent voir s'améliorer ») et les montre sur chaque signalement.
- **Page Support avec JARVIS** (0.69.3, Corentin, 02/12/2026, maquette C avec A et B, **sans IA payante**) : écran `#support` (fond léger), ouvert depuis le Profil (Réglages, « Aide et support (JARVIS) », et « Plus »). JARVIS (pose en pied qui change selon la situation, bulle de texte, visages à côté des réponses ; images `public/personnages/jarvis/`) propose 4 choix : **J'ai une question sur le jeu** (8 questions fréquentes, réponses écrites à l'avance) ; **Signaler un problème** : (A) **choix rapides** (écran qui s'affiche mal, combat, carte, pièces et récompenses, en ligne, texte, autre) qui choisissent le thème, puis (B) les **problèmes connus** de ce thème avec leur solution, filtrés par les mots du joueur (« Dis-m'en un peu plus », accents et majuscules ignorés) ; chaque solution a « C'est réglé » et « Toujours pas : envoyer un signalement » (formulaire 🐞 prérempli avec le thème et le problème ; sans capture automatique, la capture du téléphone est demandée, avec l'astuce du bouton 🐞) ; « Mon problème n'est pas dans la liste » ouvre le même formulaire ; **Proposer une idée** : formulaire avec le thème **« Une idée pour le jeu »** (`idee`), le seul où la capture n'est pas obligatoire ; **Mes signalements** : les 20 derniers envoyés par ce joueur (thème, date, texte, état « Bien reçu », « JARVIS l'étudie », « Traité », et la note de suivi) ; règle Firestore : chacun ne lit que les siens (`uid`), sans captures ni e-mail. Le formulaire 🐞 montre aussi, pendant que le joueur écrit, les 2 problèmes connus qui ressemblent le plus à sa description. Questions et problèmes connus : `src/page/support.ts`, tenus à jour par JARVIS-admin (skill `/jarvis`).
- **Bouton JARVIS et annonce** (Corentin, 02/12/2026) : le bouton rond (ex-bouton 🐞) montre le **visage de JARVIS** et reste sur **chaque écran**. Un appui ouvre **tout de suite** une **petite fenêtre JARVIS** par-dessus l'écran (0.89.3, signalement akbKfKrI : la photo de l'écran n'est plus prise à l'appui, ce qui bloquait 2 à 4 s sur iPhone ; elle est prise seulement si le joueur signale un problème, fenêtre JARVIS fermée, pour photographier l'écran dessous) : « Signaler un problème sur cet écran » (formulaire avec cette capture), « J'ai une question sur le jeu » et « Mes signalements » (page Support, à la bonne section), « Proposer une idée » (formulaire d'idée). **Sur l'accueil seulement**, le joueur peut le **faire glisser** où il veut : au lâcher, il se colle au bord gauche ou droit le plus proche, sans sortir de l'écran ni couvrir les onglets du bas ; la place est gardée sur le téléphone (en proportion de l'écran) ; un mouvement de moins de 8 pixels reste un simple appui. Sur les autres écrans, il se place automatiquement **dans un coin du bas** (droite, sinon gauche), juste au-dessus des onglets, et le bas de chaque écran garde une marge pour qu'il ne cache jamais la fin d'un texte (audit visuel du 04/12/2026). Masquable dans le Profil (« Masquer le bouton JARVIS »). **Annonce** : une fenêtre où JARVIS se présente (pose « présente », 3 phrases, « Découvrir JARVIS » vers la page Support, « Plus tard »), **une seule fois** (« Plus tard » compris), sur l'accueil après les autres fenêtres et avant l'annonce de l'événement, après le tutoriel et la 1re étape du mode histoire ; pas montrée à qui a déjà ouvert la page Support ou la fenêtre JARVIS. Règles : `src/page/bouton-jarvis.ts`.
- **Signalements traités par JARVIS, accord de Corentin, questions dans le jeu** (03/12/2026, demande de Corentin) :
  - **Formulaire** : la capture d'écran et les « sujets à améliorer » sont **facultatifs** (au plus 3 sujets).
  - **Accord de Corentin** : le signalement ou l'idée d'un joueur **ne déclenche aucune action** (serveur, GitHub,
    Claude) tant que Corentin ne l'a pas approuvé. Dans le tableau de bord, chaque signalement de joueur porte
    « ✅ Approuver pour JARVIS » ou « 🚫 Refuser » (2e appui ; le refus le clôt avec un mot poli pour le joueur).
    Le serveur ne montre à JARVIS (sa porte à clé) que les signalements de l'administrateur et ceux approuvés, et
    refuse d'en suivre un autre.
  - **Administrateur** reconnu par le serveur (champ `admin`, double vérification : e-mail vérifié et fiche
    `admins/<uid>`), jamais par le pseudo. Ses signalements sont traités automatiquement par le skill
    `/signalement`, publiés et fusionnés, en gras (🛡️ Admin) dans la demande de publication.
  - **Passage automatique** : une tâche planifiée lance `/signalement` toutes les heures, jour et nuit (à 7 minutes
    après l'heure, heure de Paris ; les 30 minutes demandées pour 16 h à 4 h sont refusées par le système, minimum
    une heure). Le bloc « Questions de JARVIS » du tableau de bord affiche le **temps avant le prochain passage**
    (« ⏱️ Prochain passage de JARVIS : dans 23 min (à 05:07) », mis à jour toutes les 15 s ; `REGLES.jarvisPassage`) ; sans rien de nouveau, il s'arrête sans rien modifier.
  - **Questions de JARVIS** (`questionsJarvis/`, lues et répondues seulement par l'administrateur) : quand
    `/signalement` a besoin d'une validation ou d'une précision, il envoie une question à choix (2 à 6 choix +
    « Autre » avec une case pour écrire). Dans le jeu de Corentin, une **fenêtre prioritaire** (au-dessus de
    toutes les autres, jamais pendant un combat) s'ouvre à l'ouverture du jeu et toutes les 5 minutes ; pour la
    quitter sans répondre, il faut **appuyer deux fois** sur « Retour » ou « Suivant ». Les questions restent
    dans le bloc **« Questions de JARVIS »** du tableau de bord, où la réponse se change tant que JARVIS ne l'a
    pas prise. Quand la modification est **en ligne**, la même fenêtre affiche « ✅ … version 0.x.y » avec
    « Recharger le jeu ». Notification ntfy sur son téléphone pour chaque question et chaque mise en ligne.
  - **Bouton à confirmer** : partout où un bouton demande un 2e appui (« Appuie encore… »), il devient orange
    et pulse au 1er appui.
  - **Tableau de bord, « Cartes Personnage illustrées »** : la mini-collection des cartes Personnage qui
    portent une image stylisée (rendu final, pseudo, date) ; une carte touchée s'affiche en grand. Seule
    l'image publique est lue, jamais la sauvegarde du joueur.
- **Photos envoyées telles quelles, puis stylisées par Corentin** (Corentin, 02/12/2026, à partir de la version suivante) : le jeu ne modifie plus la photo du joueur (ni filtre « style carte », ni recadrage) ; il la réduit seulement si elle est très grande (grand côté 2 048 pixels au plus, 450 Ko au plus, en jpeg : une fiche Firebase ne dépasse pas 1 Mo ; `REGLES.photos.original`). Une ou deux photos (`photo1`, `photo2`). Dans le tableau de bord, chaque photo se **télécharge** (« ⬇ Télécharger la photo 1 », nom de fichier `pseudo-photo-1.jpg`) pour être transformée dans une discussion ChatGPT dédiée (style Noël ; plus tard un « style personnage ») ; **fidèle à la photo** (Corentin, 05/12/2026 : même pose, même visage, même action, **vrai lieu** redessiné avec la touche du thème ; seul le style change ; s'il y a plusieurs personnes, Corentin choisit à chaque photo ; consignes et fiche par photo : `direction-artistique/photos/STUDIO_ILLUSTRATION_JOUEUR.md`) ; Corentin **dépose l'image stylisée** telle quelle, **sans recadrage** (format portrait comme les cartes Noël, 800 × 1120 au plus, `REGLES.photos.pleine`) et **Accepte** : seule l'image stylisée part dans `photosPubliques` et apparaît chez les joueurs ; sans elle, « Accepter » reste grisé et la carte garde son illustration. **Photos déjà acceptées** : listées dans le tableau de bord (bloc dépliable, celles sans image stylisée d'abord), à télécharger et à remplacer par une image stylisée (« Mettre sur sa carte ») ; celles d'avant le 02/12/2026 ont été filtrées et recadrées à l'envoi, l'originale n'a pas été gardée. **Renvoi demandé aux anciens joueurs** (Corentin, 02/12/2026 : qualité trop faible) : à l'ouverture du jeu, Darius prévient **une fois** chaque joueur dont la photo a été acceptée avant le 02/12/2026 (et pas encore stylisée) que les photos deviennent de vraies illustrations de carte (en ce moment, le style Noël) et lui demande de la renvoyer telle quelle (« Renvoyer ma photo » / « Plus tard ») ; le verrou « nouvelle photo après une montée de rareté » est levé pour lui ; « Mon lutteur » le rappelle (« Renvoyer ma photo »). Sa photo actuelle reste sur sa carte en attendant. Le joueur lit « En préparation : elle est vérifiée, puis transformée en illustration de carte ». **Affichage** : l'image stylisée couvre **toute la carte**, à toutes les raretés, avec la mise en page des séries (comme la série Noël : `pleine` dans `photosPubliques`, `pleineCarte` dans l'apparence) ; elle sert aussi pour les petits cadres. Les anciennes photos (3:2) gardent l'affichage habituel. Règles Firebase : originales 450 000 octets au plus, date `stylisee` écrite seulement par un administrateur. **Patron de carte retenu pour la suite** (Corentin, 02/12/2026) : celui de la série Noël (illustration sur toute la carte, mise en page des séries), avec un thème différent à chaque nouvelle collection.
- **Carte Personnage collectionnable** (Corentin, 04/12/2026) : une fois son image stylisée acceptée, le joueur peut cocher « Rendre ma carte collectionnable » (bloc « Ma photo », **décochée au départ**, décochable à tout moment). **Moins de 15 ans** : la case n'enregistre rien tant qu'un administrateur ne l'a pas autorisé, après l'accord des parents (boutons « Autoriser la carte collectionnable » / « Retirer » sur la photo acceptée, dans le tableau de bord). Sa fiche publique `cartesJoueurs/<uid>` (identifiant de coach, pseudo, fiche de la carte, grade, `actif`, date ; `autorise` posé seulement par un administrateur) est réécrite à l'accueil quand sa carte change. **Ses amis** la voient dans l'onglet **« Personnage »** de la Collection (ancien « Mon lutteur » : ma carte, puis « Cartes de mes amis »), **toujours à jour**, **vue seulement** (pas jouable pour l'instant), avec son image stylisée ; sans image, ou case décochée : elle disparaît. Règles Firebase : seul le joueur écrit sa fiche (pas `autorise`), image publique obligatoire, 15 ans et plus ou autorisation ; lue par les joueurs connectés. **Modèle « personnage »** : toute carte Personnage avec une image stylisée porte le badge Player au centre (logo WBC en attendant le badge dessiné par Corentin) et « Player Collection » ; avec le style Noël posé, badge du père Noël et neige, toujours « Player Collection ». Page Confidentialité mise à jour.
- **Style Noël offert à la carte Personnage** (Corentin, 03/12/2026, version 0.73.0) : du 1er au 31 décembre (jours de Paris, `STYLE_NOEL_PERSONNAGE`), la carte Personnage de chaque joueur reçoit d'office le **style Noël** (neige qui tombe et badge du père Noël), **photo ou pas**, **sans utiliser un style gagné** (le stock ne bouge pas). Nouveau joueur : la carte naît habillée, sans fenêtre. Ancien joueur : le style est posé à sa prochaine ouverture du jeu, puis une **fenêtre de Darius, une seule fois**, dévoile la nouvelle carte (« Ta carte passe en mode Noël ! ❄ », « Voir ma carte » / « Super ! »). **Retour à l'ancienne version** : « Mon lutteur » → bloc « Style de la carte » (« ❄ Noël » / « Sans style »), comme dans la fiche de la Collection ; le style reste à la carte pour toujours et se remet quand le joueur veut. Un style rangé n'est jamais reposé de force (`offrirStylePersonnage`, src/page/series.ts).
- **Filtre « style carte »** (0.58.3, 30/11/2026, choix de Corentin : toujours appliqué ; **plus appliqué aux photos envoyées depuis le 02/12/2026**, il sert encore aux illustrations de la carte Personnage sans photo) : avant l'envoi, chaque photo prend le style dessiné du jeu (`src/page/photos-style.ts`, réglages `REGLES.photos.style`) : couleurs plus vives et contrastées ; aplats (la luminosité est ramenée à quelques paliers, les couleurs gardent leurs proportions) ; traits d'encre sur les contours ; lumière d'arène (bords assombris, centre un peu chaud). L'aperçu montre la photo stylisée avant l'envoi, et c'est elle que Corentin vérifie. Les photos envoyées avant ce filtre ne changent pas. **Seulement les cartes Personnage** (précision de Corentin, 30/11/2026 ; on verra après le lancement officiel pour les autres cartes) : en plus des photos, l'illustration choisie à la création et celles de ses raretés suivantes prennent le même filtre, sur ma carte, celle de l'adversaire en ligne et les lutteurs de clan, et sur l'aperçu de la création (`src/page/style-carte-affichage.ts` ; gardée pour la partie). **Préparée à l'avance** (0.58.4, demande de Corentin) : toutes les illustrations de ma carte (chaque rareté, présentation, visage) sont stylisées une par une pendant l'écran de chargement du lancement, et celles d'un adversaire dès que sa carte est connue (avant le combat) ; elles s'affichent donc directement au style dessiné. Si une image n'est pas encore prête, elle s'affiche normale puis est remplacée. La carte commune d'origine et toutes les autres cartes gardent leur illustration ; une photo acceptée n'est pas retraitée.
- **Tableau de bord administrateur** (30/11/2026) : bouton « Tableau de bord » sur l'accueil, visible seulement par l'administrateur. **Rôle administrateur = double vérification** (0.58.2, choix de Corentin), pour le tableau de bord comme pour « Créditer un joueur », dans le jeu, sur le serveur (`estAdminComplet`) et dans les règles Firestore (`admin()`) : (1) e-mail Google vérifié reconnu (empreinte dans `ADMINS`) ET (2) fiche `admins/<identifiant>` créée à la main dans la console Firebase, avec un champ `email` égal à cet e-mail. Personne ne peut créer cette fiche depuis le jeu ou le serveur. E-mail reconnu sans fiche : le profil affiche « Administration : une étape à faire » avec l'identifiant et l'e-mail à saisir, avec le nombre de photos en attente. Le tableau de bord montre aussi la **liste des joueurs qui ont créé un compte** : pseudo, cartes, victoires, étape de l'Histoire, dernière sauvegarde ; les plus récemment actifs d'abord ; recherche par pseudo. Seuls ces champs sont lus (jamais la sauvegarde complète ni l'e-mail).
- **Vérification (étape 2)** : tableau de bord (#tableau, administrateurs seulement), bloc « Photos à vérifier » en haut : chaque photo en attente (la plus ancienne d'abord) avec le pseudo, la date, l'âge déclaré (moins de 15 ans : accord d'un parent coché).
  - **Accepter** : la photo passe « acceptée » et une copie part dans `photosPubliques/<joueur>`, lisible par tous les joueurs connectés (affichage sur les cartes : étape 4).
  - **Refuser** : un motif au choix parmi 4 (`MOTIFS_REFUS`) ; les images sont effacées, le motif reste.
  - **Le joueur est prévenu une fois**, à l'ouverture du jeu, par une fenêtre de Darius : acceptée (« Voir mon lutteur ») ou refusée avec le motif (« Envoyer une autre photo » / « Plus tard »).
  - **Après un refus, le joueur peut renvoyer une nouvelle photo** (précision de Corentin, 30/11/2026), une minute au moins après la précédente ; le bouton du bloc devient « Envoyer une autre photo ». Elle repart en vérification.
  - « Retirer ma photo » efface aussi la copie publique.
- **Darius à chaque montée de rareté (étape 3)** : juste après le choix de la nouvelle action (rare, épique, légendaire, Champion du Monde ; pas tant qu'une autre action reste à choisir), un écran « Niveau <rareté> ! » où Darius raconte une anecdote et propose une nouvelle photo : « Envoyer une photo » (ou « Me connecter » sans compte) / « Plus tard ». Textes validés par Corentin (`PROPOSITIONS_RARETE`, src/page/photos.ts) :
  - Rare : « Mon premier vrai combat, j'avais tellement le trac que j'ai salué l'arbitre au lieu de mon adversaire ! Toi, tu progresses vite. Une photo de ta dernière compétition pour fêter ça ? »
  - Épique : « À ton âge, je m'entraînais à 6 h du matin avant l'école. Ce genre de travail paie, regarde ta carte ! Montre-moi le lutteur derrière, envoie une nouvelle photo. »
  - Légendaire : « Ma première médaille internationale, je l'ai gagnée sur une prise que je ratais toujours à l'entraînement. Rien n'est impossible ! Une photo de toi en compétition pour marquer le coup ? »
  - Champion du Monde : « Champion du Monde ! J'en ai eu les larmes aux yeux le jour où c'est arrivé. Tu mérites ta plus belle photo sur cette carte : envoie-la-moi ! »
- **Affichage (étape 4)** : une photo acceptée remplace l'illustration de la carte Personnage **à tous les niveaux de rareté** (le cadre reste celui de la rareté) ; la 2e photo (sinon la première) sert dans les petits cadres et les vignettes.
  - **Ma carte** : la photo est relue à chaque ouverture du jeu (et gardée sur le téléphone pour s'afficher tout de suite) ; elle apparaît aussitôt après l'annonce « Ta photo est validée ». « Retirer ma photo » rend l'illustration tout de suite.
  - **Adversaire en ligne** : sa photo est retrouvée grâce à son compte dans la salle (garanti par les règles Firebase).
  - **Guerre de clan** : le serveur envoie les propriétaires des 5 lutteurs du clan adverse (`uids`) ; mes 5 lutteurs sont déjà connus. Chaque lutteur montre la photo de son propriétaire.
  - **Listes du Pôle Espoir** (correction de Corentin, 1er/12/2026) : dans les membres, l'équipe du Championnat, les volontaires et le choix des 5 lutteurs, la vignette du lutteur de chaque joueur montre sa photo de profil acceptée (la 2e photo, sinon la seule envoyée) au lieu de l'illustration choisie à la création. Elle s'affiche d'abord avec l'illustration, puis la photo la remplace dès qu'elle est lue (mémorisée pour la partie).
  - Sans photo acceptée, la carte garde son illustration habituelle.
- Plus tard : filtre « style carte ».

### Buffs (lot D, 29/11/2026)

- Un buff améliore une carte d'un pourcentage (endurance, force, récupération), **pour toujours** : impossible de le retirer ou de le déplacer ; il reste sur la carte quand ses doubles servent à une fusion ou à un échange. Tailles : +1, +2, +5 %. Plafond : **+5 % par carte** (plusieurs buffs s'additionnent tant qu'ils tiennent dessous). Équilibrage du 30/11/2026 (choix de Corentin) : avant, +3, +6, +15 % et plafond 15,5 % ; un buff de +15 % valait 3 à 4 niveaux de fusion. Les sauvegardes sont converties au chargement (+3 → +1, +6 → +2, +15 → +5 ; buffs posés divisés par 3).
- Le pourcentage **s'ajoute** au bonus de fusion (une commune Champion du Monde, +15 %, avec un buff de 5 % : +20 % sur ses chiffres de base).
- Ils comptent dans tous les combats contre l'ordinateur (Carrière, entraînement, tournois, interclub, saison, défis des créateurs), **jamais en ligne** (ni contre l'« ordinateur en ligne », qui compte pour le classement). Le badge de puissance ne change pas ; un badge « +x % » montre le buff sur la carte.
- Pose : dans la Collection, toucher une carte, rubrique « Buffs » (buff déjà posé, buffs de l'inventaire qui tiennent sous le plafond) ; le premier appui prévient que c'est définitif, le second pose.
- Boutique (Social, rubrique « Buffs ») : +1 % 100 pièces, +2 % 200 pièces, +5 % 450 pièces (depuis le 30/11/2026 ; avant 300, 500, 1 000 ; 100 pièces = 1 €). Gagnés aussi avec les quêtes du personnage (+1, +2, +5 %) et ses nations (2e, 5e, 8e, 11e, 12e).
- Chiffres dans `REGLES.buffs` (`config.ts`), logique dans `src/page/buffs.ts`. Icônes de Corentin (0.43.1) : `public/ui/icones/buff-1|2|5.webp` (petit, moyen, grand buff), `personnage-bleu|rouge.webp`.

### Mode histoire

- Depuis le 28/11/2026 : un parcours de **33 quêtes** (avant : 18 étapes), dans l'ordre où un nouveau joueur découvre le jeu. L'ordre vient d'une simulation de 4 profils de nouveaux joueurs sur 60 jours (occasionnel : 5 combats par jour, 5 jours sur 7 ; social : 6 combats et 4 combats en ligne ; collectionneur : 10 combats et achats de boosters ; passionné : 25 combats). Repères pour l'occasionnel : 1re victoire en Carrière J1, Mon Club J3, 1re nation J3, 1re fusion J10, 3 nations J10, Mon Club niveau 10 J14, 1er tournoi gagné J18, 6 nations J21, Carrière finie J36.
- Les 5 premières quêtes sont faciles (premier jour). Ensuite, une **quête secondaire** (découvrir une fonction : deck, quêtes du jour, boutique, combos, auto, fragments…) alterne avec une **quête principale** (★, avancer dans le jeu : Carrière, tournois, divisions, Mon Club, Cocoach), jamais deux secondaires de suite.
- Objectif toujours visible (point 17, 28/11/2026) : l'objectif en cours (avec une jauge quand il y en a une : médailles, nations battues, niveau de Mon Club) est affiché en haut du menu, sous l'en-tête, et en fin de combat (sous la récompense, avec un bouton pour y aller) ; la bulle « Quête réussie » annonce aussi le prochain objectif. Une fois le mode histoire fini : Mon Club niveau 10 (pour ouvrir la saison), puis le palier de la saison sportive, puis une quête du jour pas finie, puis « Monter ta division en ligne ». De plus, l'écran « Mode histoire » montre les quêtes faites, la quête en cours (type, guide pas à pas, bouton vers le bon écran, récompense) et les quêtes verrouillées.
- Les quêtes se débloquent dans l'ordre. Une quête ne se valide qu'une fois en cours, sauf celles qui portent sur l'état du jeu (Mon Club ouvert ou niveau 10, nations battues, division, fusions, étoile, lien d'invitation déjà partagé, lutteur déjà recruté) : validées tout de suite si c'est déjà fait, et enchaînées.
- Les quêtes qui demandent un ami ou le jeu en ligne (division Argent, lien d'invitation, combat en ligne, division Or) ont un bouton « Passer cette quête » : le joueur avance à la suivante, et la quête passée reste à réussir quand il veut (⏭ dans la liste), avec sa récompense.
- Les menus et modes apparaissent quand la quête qui s'en sert devient la quête en cours : Mon Club (quête 5), Tournois (8), Social et la boutique (9), Classement et combat entre amis (10), Fusion (12), combos (13), Enchaînement (17), tournoi par équipe (18), durée infinie (20), ordinateur fort (21), saison sportive (24).
- Récompenses (chiffres dans `REGLES.histoire.recompenses`) : petites pour les secondaires ($ ou un booster), plus grosses pour les principales (boosters rares ou épiques, cartes légendaires). Une bulle annonce chaque quête réussie ; les boosters vont dans la boîte à récompenses, les $ sont ajoutés tout de suite. Le mode histoire ne donne pas de médailles.
  1. ★ Premier combat : gagner un combat en Carrière : 1 booster. **Victoire garantie** (0.69.7, choix de Corentin, onboarding) : tant que cette quête n'est pas faite, le combat de Carrière (ni rapide, ni partie d'essai) est joué avec l'option du moteur `rateTout` : l'ordinateur choisit ses actions comme d'habitude mais rate toutes ses actions, luttes et tombés, ne marque pas sur la passivité du joueur, ne gagne ni par épuisement du joueur ni une période à égalité. 100 % de victoires mesurées, même en jouant au hasard. Rien ne l'annonce au joueur. Le rapport de combat le garde (`options.debutant`) pour rejouer à l'identique.
  2. Régler les actions d'un de ses lutteurs : 10 $.
  3. Gagner un combat d'entraînement : 10 $.
  4. Réussir une quête du jour : 1 booster. Validée aussitôt si une quête du jour est déjà réussie au moment d'arriver à cette étape (version 0.31.4 : avant, un joueur qui avait déjà fini ses 3 quêtes du jour restait bloqué jusqu'au lendemain).
  5. ★ Ouvrir Mon Club (10 médailles ; jauge des médailles) : 1 booster rare.
  6. ★ Battre une nation complète en Carrière, champion compris : 1 booster rare.
  7. Recruter un lutteur dans Mon Club : 1 booster.
  8. ★ Finir sur le podium d'un tournoi individuel : 1 booster rare.
  9. Acheter un booster (ou une carte) dans la boutique (Social) : 15 $.
  10. ★ Atteindre la division Argent en ligne (peut être passée) : 1 booster rare.
  11. Envoyer son lien d'invitation à un ami (peut être passée, puis réussie plus tard) : 1 booster.
  12. ★ Faire sa première fusion (ou première étoile) : 1 booster épique.
  13. Réussir 2 combos dans un même combat (pas en auto ; gagner n'est pas obligatoire) : 1 booster.
  14. ★ Battre 3 nations en Carrière : 2 boosters rares.
  15. Gagner un combat en mode auto : 15 $.
  16. ★ Gagner un tournoi individuel : 2 boosters rares.
  17. Gagner un combat en format Enchaînement (pas en auto) : 1 booster.
  18. ★ Gagner un tournoi par équipe : 1 booster épique.
  19. Transformer un double en fragment de légende : 1 booster.
  20. ★ Battre Cocoach, le rival (entraînement, durée infinie ; pas en auto) : 2 boosters rares.
  21. Battre l'ordinateur fort en jouant soi-même (n'importe quel combat) : 1 booster rare.
  22. ★ Battre 6 nations en Carrière : 1 booster épique.
  23. Monter une carte jusqu'au niveau Épique par fusion : 1 booster rare.
  24. ★ Monter Mon Club au niveau 10 (ouvre la saison sportive) : 1 booster épique.
  25. Gagner un combat en ligne contre un ami (peut être passée) : 1 booster rare.
  26. ★ Atteindre la division Or en ligne (peut être passée) : 2 boosters rares.
  27. Obtenir une carte Champion du Monde par fusion : 1 booster épique.
  28. ★ Battre 9 nations en Carrière : 2 boosters épiques.
  29. Gagner un tournoi individuel sans passer par le tableau des perdants : 1 booster rare.
  30. ★ Terminer la Carrière (12 nations) : 1 carte légendaire que le joueur n'a pas.
  31. Donner une première étoile à une action (la carte de Darius ne compte pas) : 1 booster épique.
  32. ★ Battre Cocoach au niveau Légendaire ou plus : 2 boosters épiques.
  33. ★ Le sommet : battre Cocoach Champion du Monde : 1 carte légendaire que le joueur n'a pas, et la carte secrète de Darius.
- Anciennes sauvegardes (18 étapes) : le joueur reprend à la première nouvelle quête qui correspond à une ancienne étape pas encore faite ; les quêtes placées avant sont considérées comme faites (sans récompense), celles qui portent sur l'état du jeu se valident seules. Les menus et modes qu'il avait déjà gardent ouverts (liste « ouverts » de la sauvegarde). Les scènes des quêtes passées sont marquées comme vues. Conversion une seule fois (repère « histoire33 »).
- Quand la saison est ouverte et que l'histoire n'est pas finie, l'accueil montre les deux bandeaux : la saison, puis la quête du mode histoire en cours.
- Le tutoriel présente les modes de jeu et se termine sur le mode histoire ; la page des règles décrit tous les modes.


### Fusion, niveaux de rareté et étoiles

- Une carte a une rareté de départ (celle du booster) et un niveau, qui monte par fusion : Commune → Rare → Épique → Légendaire → Champion du Monde. Champion du Monde ne s'obtient que par fusion. Une commune peut donc monter 4 fois, une rare 3, une épique 2, une légendaire 1.
- Monter d'un niveau demande des exemplaires identiques (l'original compris ; les doubles sont consommés), selon le niveau d'où part la carte (28/11/2026) : Commune → Rare 5, Rare → Épique 4, Épique → Légendaire 3, Légendaire → Champion du Monde 2. Plus une carte est commune, plus il en faut. (Avant : l'inverse, 2, 3, 4 puis 5 ; la simulation de 200 nouveaux joueurs donnait une 1re fusion dès le 1er booster ; avec les nouveaux chiffres, vers 23 boosters, 1re épique par fusion vers 33, 1er Champion du Monde par fusion vers 72.)
- Bonus de statistiques compté par niveau gagné (réglage du 28/11/2026, avant : +5 % par niveau et +10 % pour le 4e) : +3 % pour chacun des 3 premiers niveaux gagnés, +6 % pour le 4e (+15 % au total pour une commune devenue Champion du Monde ; +3 % pour une légendaire devenue Champion du Monde).
- Actions : le niveau de la carte fixe le nombre d'actions débloquées, dans un ordre fixe propre à la carte et affiché sur la carte : Commune 0, Rare 1, Épique 2, Légendaire 3, Champion du Monde 4 (toutes). Une carte rare ou plus a donc déjà des actions débloquées dès le booster, et tout Champion du Monde a accès à toutes ses actions. Une action débloquée coûte 1 d'endurance de moins que le coût de sa famille. En combat, on joue toujours avec 4 actions choisies parmi celles débloquées (au moins une de la famille spéciale).
- La carte prend le cadre de son niveau ; Champion du Monde a un cadre rouge et or façon ceinture de champion.
- Écran Fusion (28/11/2026) : grille compacte de 3 colonnes, comme la collection. Bouton « Tout fusionner (N cartes) » : fait d'un coup toutes les fusions de rareté possibles (pas les étoiles, qui se choisissent une par une), puis montre la liste. Étoile : toucher une action la choisit seulement (avertissement si l'action n'est pas dans les 4 actions réglées) ; un bouton « Confirmer l'étoile sur X » fait la fusion.
- Filtres de la Fusion (17/12/2026, signalement d'un joueur ; ancienne page et Forge du monde) : rareté actuelle (fusion comprise : Toutes, Commune, Rare, Épique, Légendaire, Champion), série (Base, Classique, Noël, Beach, New York…, et les séries futures d'elles-mêmes), recherche par nom (accents et majuscules ignorés) ; seulement les raretés et séries présentes ; l'ordre reste « prêtes d'abord ». Choix gardés jusqu'à la fermeture du jeu. Avec un filtre actif, « Tout fusionner » ne fusionne que les cartes filtrées, et l'écran le dit. La Forge montre aussi les cartes New York.
- Le marchand et les échanges comparent la rareté de départ.
- Étoiles (une fois Champion du Monde) : chaque fusion de 2 doubles (3 exemplaires) donne une étoile (5 doubles avant le 28/11/2026), qui baisse de 1 le coût d'une action choisie (coût minimum 1). 3 étoiles maximum par action ; on peut continuer jusqu'à ce que toutes les actions débloquées aient 3 étoiles.
- Styles de carte : un Champion du Monde débloque un nouveau style de carte à chaque quart des étoiles possibles (8 actions × 3 = 24 étoiles, soit un style toutes les 6 étoiles), jusqu'à 4 quand toutes les étoiles sont obtenues : Or massif, Nuit étoilée, Couleurs de la nation, Panthéon. Le dernier style débloqué s'affiche ; le joueur peut revenir à n'importe quel style débloqué (ou au cadre classique) depuis la Collection.
- Dans le code, le « grade » est le nombre de niveaux gagnés + 1 (grade 1 = rareté de départ). Une ancienne sauvegarde qui dépasse le maximum est ramenée au maximum.

### Langue

- Le jeu est entièrement en français, noms des actions compris (les mêmes pour toutes les nations ; les anciens noms locaux, comme « Double Leg Takedown », sont retirés).
- Plus tard : un choix de langue sur l'écran d'accueil traduira tout le jeu (noms des actions et descriptions des lutteurs compris ; les noms des lutteurs restent tels quels). On commencera par le français et l'anglais, puis les langues des nations, une par une, avec relecture par quelqu'un qui parle la langue.

### Style graphique

- **Refonte visuelle v1, « Finale olympique en prime time »** (décidée le 28/11/2026, intégrée en 7 étapes ; référence : `direction-artistique/refonte-v1/`, images dans `public/ui/`). Seul l'affichage change : règles, chiffres et tests du moteur restent intacts.
- **Illustrations ChatGPT, lots A à E (04/12/2026, 0.80.0)** : analyse du visuel puis prompts (`direction-artistique/icones/PROMPTS_ICONES.md`, fiche de style commune) ; Corentin génère, Claude découpe les planches (fond gris retiré, 192 px WebP) et branche. Lot A : sachet « Récompense » peint, badge Player des cartes Personnage, icônes Chat, Équipe WBC, Sauvegarde. Lot B : JARVIS et Support (question, signaler, idée, mes signalements), statuts du cadeau d'événement, médailles du classement de tournoi, fanion du bonus de nation. Lot C : bannières (quête de Noël de la semaine, communauté, « Cette semaine » du Classement), image « Ta collection a changé ailleurs », tuiles « cartes à venir » (Noël, Classique). Lot D : jetons Fragment, Cadre, Badge de division, Badge Challenger ; modes Enchaînement, Championnat par équipe, Combat entre amis, Ordinateur fort ; onglet En ligne. Lot E : onglets Tous, Amis, Pays du Classement et des séries de la Collection. Les émojis restent dans les phrases (nouveautés, notifications).
  - Étape 1, les fondations (version 0.34.0) :
    - **Style commun :** fond nuit d'arène (#061127) ; titres Roboto Condensed très gras avec contour sombre ; boutons en volume (jaune = action principale, bleu = secondaire, vert = achat, gris = indisponible ; tranche foncée, le bouton s'enfonce au toucher) ; panneaux sombres bordés ; rubans (bandeaux à bouts découpés).
    - **Barre du haut :** médailles et pièces, avec leurs icônes.
    - **Barre d'onglets du bas :** Boutique, Collection, Combat (au centre, agrandi : l'accueil), Club, Social, avec les icônes de `public/ui/icones/`. Elle s'affiche sur l'accueil et les écrans de rubrique, jamais pendant un combat, en fin de combat, au choix du lutteur ni sur les écrans de départ. Un onglet pas encore ouvert par le mode histoire porte un cadenas et dit à quelle quête il s'ouvre. L'onglet Boutique ouvre la boutique de Social (en attendant l'étape 5). Les scènes de dialogue, les fenêtres, la révélation des boosters et la bulle d'annonce passent au-dessus de la barre (correction 0.37.3 : elle cachait les boutons « Suite / Passer » de la première scène et bloquait les nouveaux joueurs) ; les photos automatiques signalent désormais tout bouton de fenêtre recouvert.
    - **Icônes :** les emojis d'interface (cadenas, cadeau, éclair, coupe, cloche, pièce, médaille) sont remplacés par les icônes du jeu.
  - Étapes 2 à 7 (version 0.35.0, branche `refonte-visuelle`, journal : `direction-artistique/refonte-v1/JOURNAL.md`) :
    - **La carte** : face peinte (cadre de rareté de `public/ui/cadres/`, illustration dans la fenêtre, nom, médaillon de puissance ⚡, nation, style, 3 stats, 4 actions de la couleur de leur famille, étiquette de rareté), version mini (nom, puissance, nation, rareté), reflet en boucle dès Rare, holographique pour le Champion du Monde, inclinaison 3D au toucher (sauf « réduire les animations »). La fiche détaillée (coûts, effets, étoiles, déblocages, action spéciale) s'ouvre en touchant la carte.
    - **L'accueil « lobby »** : fond d'arène, barre du haut (niveau de compte, médailles, pièces), bannière du joueur (vers le profil), boutons ronds (quêtes du jour, récompense du jour, mode histoire, saison), carte vedette (la plus puissante) avec halo — **remplacée par la carte Personnage** dès qu'elle a ses 4 actions (03/12/2026, Corentin : titre « MON LUTTEUR », lien vers « Mon lutteur », pastille « ! » s'il y a une action à choisir ; le rond « Lutteur » de la colonne de droite devient alors le rond **« Saison sportive »**, avec cadenas tant que la saison n'est pas ouverte, pour ne pas avoir deux boutons « Mon lutteur »), ticket du mode en cours (Carrière), gros bouton LUTTER (écran Combat) entre **Modes** (fenêtre « Tous les modes » ; Corentin, 02/12/2026 : remplace « Équipe », qui faisait doublon avec l’onglet Club de la barre du bas, et le rond « Modes » de la colonne de gauche disparaît) et Tournois.
    - **Combat engagé et chronomètres** (0.64.0, 01/12/2026, demandes de Corentin) : « Combat classé » est affiché au-dessus de « Trouver un adversaire ». Une fois le combat lancé (adversaire trouvé ou ordinateur à la place, ami présent dans la salle, ou bouton « Combattre » en solo : Carrière, Entraînement, Défi), le joueur a **30 s** (`REGLES.chrono.choixCarte`) pour choisir sa carte, avec un chronomètre fixe légèrement transparent ; à zéro, c'est la **dernière carte jouée dans ce mode** (classé, amis, carrière, entraînement, défi), sinon une au hasard. Pendant ce choix, plus de barre d'onglets ni de flèche retour, le bouton retour du téléphone et « Régler les actions » laissent sur le choix (corrige le retour à la salle après avoir réglé une carte contre l'ordinateur) ; seul **« Abandonner le combat »** fait sortir. En combat, **15 s** par action (10 s jusqu'au 06/12/2026 ; `REGLES.chrono.action`, **20 s** pour une séquence en Enchaînement) ; à zéro, l'action est choisie comme le ferait l'ordinateur (niveau normal). Pas de chronomètre pendant les tutoriels et les parties d'essai. Points de classement : contre un joueur, victoire +25, **défaite −4, abandon −7** ; contre l'ordinateur (personne trouvé), victoire +12, défaite −7, **abandon −10**. **Quitter depuis l'accueil** (« Quitter ce combat », après avoir fermé l'appli) un combat classé déjà commencé et pas terminé compte comme un abandon (−7), annoncé sur le bouton (0.69.5, faille T3) ; salle d'attente ou combat entre amis : rien. **Correction F4 (lot F, 22/12/2026)** : depuis le 17/12 (fin de l'ancien accueil des cartes), ce bouton n'était plus joignable, et l'abandon aux cartes contre un joueur ne coûtait en fait aucun point : sur un abandon, le moteur n'a pas de vainqueur et la fin du combat ne comptait la défaite que s'il y en avait un ; la reprise d'une salle effaçait aussi la marque « combat classé commencé ». Maintenant : « Abandonner » (combat ou choix des cartes) compte −7 ; la reprise garde la marque ; dans une salle reprise (combat classé commencé, adversaire absent), la sortie devient « Abandonner ce combat (−7 points de classement) », deux appuis, compté −7, comme sur l'écran « Connexion… ». Règles : `src/page/engagement.ts` (`issueClasseCartes`, `sessionReprise`). **Règles F4 bis (Corentin, QCM J3 à J6 du 22/12/2026 ; `src/page/ecrans/abandon-classe.ts`, `src/page/abandon-memoire.ts`)** : (J3) un combat classé contre un joueur quitté en plein combat (appli fermée, ou laissée en arrière-plan : choix (a)) peut être **repris pendant 10 minutes** (`REGLES.classement.repriseClasseMin`) après le dernier passage dans le combat, appli ouverte (heure gardée dans la session, `vu`) ; le menu affiche « Combat classé en cours (encore N min pour le reprendre) : Reprendre ». Au-delà, l'**abandon (−7)** est compté une fois : au lancement suivant, au retour dans l'appli (avant la fenêtre « Rafraîchir »), ou en touchant « Reprendre » trop tard ; une bulle l'annonce (« Combat classé compté comme abandon : −7 points », gardée jusqu'après un rechargement). Lancer un autre combat compte aussi l'abandon d'un combat classé commencé jamais repris. (J4) « Abandonner » pendant le choix des cartes coûte −7 ; si l'adversaire est parti sans choisir sa carte, le combat ne commencerait jamais : 10 s après le temps du choix (`REGLES.classement.margeAbandonChoixS`), l'abandon est compté sur place (une fois) et le joueur revient au menu. (J5) L'adversaire de celui qui abandonne ne gagne (+25, boosters, liste d'amis) qu'après **5 tours vraiment joués** (`REGLES.classement.toursJouesVictoireAbandon` ; le moteur compte aussi le tour en cours : avant, c'était dès 4 tours joués). (J6) **Classé contre l'ordinateur** (personne trouvé) : le combat commencé (après le choix de la carte) est noté sur le téléphone ; « Abandonner », l'abandon pendant le choix de la carte et le **bouton retour** (la fenêtre « Quitter le combat ? » l'annonce) coûtent **−10 tout de suite** ; appli fermée en plein combat : −10 au lancement suivant ; laissée plus de **5 minutes** en arrière-plan (assez pour que la fenêtre « Rafraîchir » l'annule ; choix (b) de Corentin, 22/12/2026) : −10 au retour, compté avant la fenêtre. Si « Rafraîchir » annule le combat pour une autre raison (nouvelle version, connexion revenue), rien n'est compté, comme pour tous les combats contre l'ordinateur (étape 7). **Seuls les combats classés** (« Trouver un adversaire », y compris l'ordinateur quand personne n'est trouvé) font gagner ou perdre des points de classement ; les salles entre amis (avec un code) ne comptent plus (choix de Corentin, 01/12/2026). Un combat classé repris après un rechargement de la page reste classé. En ligne, abandonner pendant le choix des cartes : la carte par défaut est choisie et le combat s'arrête (perdu par abandon) dès que l'adversaire a choisi la sienne. **Joueur parti en plein combat en ligne** (0.65.0, 01/12/2026) : si un joueur n'a pas joué son tour 25 s après le début du tour (15 s de chronomètre + 10 s de marge ; application fermée ou en arrière-plan), le téléphone de l'autre joue à sa place, comme l'ordinateur de niveau normal (pile ou face compris) ; aux tours suivants, s'il est toujours absent, à la fin du temps du tour (15 s, 20 s pour une séquence). **Un joueur qui a fait sa part et qui attend l'autre n'est jamais remplacé** (15/12/2026) : s'il a déjà choisi, son délai repart du dernier geste de l'autre joueur ; et un téléphone qui dormait (`REGLES.chrono.veille`, 5 s sans activité) ou qui avait perdu le réseau laisse de nouveau tout son délai à l'ami avant de jouer à sa place. Le choix est calculé à partir du numéro du combat, du tour et du joueur : le même sur les deux téléphones, et le joueur qui revient vérifie chaque tour joué à sa place (un tour falsifié est signalé « désaccord »). Les tours joués à sa place sont publiés dans la présence (`rmp`) et comptent même s'il a joué en retard. À son retour, « En attente de synchronisation… » (affiché 1,5 s, 0.65.4 : avant, il était aussitôt remplacé), puis il reprend directement au tour en cours. Essai réel à deux navigateurs le 01/12/2026 (relais local) : l'hôte continue, l'invité reprend au tour en cours avec le même journal. S'il ne revient pas, le jeu joue jusqu'à la fin du combat (plus de « victoire par forfait » à 2 minutes). Combat classé : un joueur remplacé au moins une fois qui gagne ne reçoit que la moitié des points de victoire (12 au lieu de 25) ; défaite normale.
    - **Retouches 0.65.1** (02/12/2026, retours de Corentin) : (1) le chronomètre d'action **ne s'arrête plus** pendant la Vision de jeu ni pendant le pile ou face : il gagne `REGLES.chrono.fenetre` secondes (5) une fois par fenêtre et par tour ; à zéro, l'action en cours est gardée (Vision de jeu) ou une face est annoncée au hasard (pile ou face) ; en solo et en ligne, pas pendant les tutoriels ni les parties d'essai ; (2) écran Combat (bouton LUTTER de l'accueil), section En ligne : bouton **« Combat classé »** (lance directement la recherche d'un adversaire) au-dessus de « Combat entre amis » ; (3) **Carrière** : la page montre la nation, ses 5 adversaires (les suivants restent cachés « ? ») et l'adversaire, sans les cartes du joueur ; « Combattre » ouvre l'écran à part **« Choisis ta carte »** (contre qui, chronomètre de 30 s, filtres, cartes, « Abandonner le combat »).
    - **Débutants sans chrono** (0.69.7, choix de Corentin) : pas de chronomètre d'action pendant les **3 premiers combats contre l'ordinateur** (`REGLES.chrono.combatsSansChrono`, compteur `combatsOrdi` de la sauvegarde ; une sauvegarde d'avant la 0.69.7 avec au moins une victoire compte comme déjà 3). Le chrono du combat en ligne ne change pas.
    - **Refonte de l'écran de combat** (0.92.0, 05/12/2026, maquette validée par Corentin) : fond de page **arène** (`ui/fonds/arene.webp`), le **tapis de lutte** (`ui/fonds/tapis.webp`) dans la zone d'affichage des actions, encadré d'orange. Le chronomètre d'action se place **sous le « VS »**, entre les deux barres d'endurance, avec un anneau qui se vide (ailleurs, choix de la carte ou fenêtre Vision de jeu / pile ou face ouverte, il reste en haut de l'écran). Les **`REGLES.chrono.urgent` (5) dernières secondes** : le chrono grossit et devient rouge, chaque seconde « frappe » (le chiffre surgit en grand puis se pose), petite vibration du téléphone (`REGLES.chrono.vibration` ms, Android seulement), bords de l'écran rouges, actions qui s'allument, et une pastille **« Choisis vite ! »** transparente et non cliquable rebondit au croisement des 4 actions.
    - **Carte du centre qui pivote** (04/12/2026, Corentin, option A) : on fait glisser le doigt sur la carte (vedette ou Personnage) et elle tourne sur elle-même en suivant le doigt, sans bouger du centre du tapis ; à mi-tour on voit son dos (celui de sa série), et au lâcher elle revient de face par le plus court chemin, avec un petit rebond. Un simple appui l'ouvre toujours ; le défilement vertical n'est pas gêné. Chiffres dans `config.ts` (`collection.pivotDegresParLargeur` : 180° pour une largeur de carte, `pivotSeuilAppuiPx` : 8 px, `pivotDureeRetourMs` : 450 ms) ; logique dans `src/page/pivot-carte.ts` (4 tests). Avec « réduire les animations », la carte ne pivote pas.
    - **Accueil verrouillé** (30/11/2026, demande de Corentin) : l'accueil tient exactement entre le haut de l'écran et la barre d'onglets, sans défilement ni effet élastique ; boutons ronds, carte vedette et boutons du bas suivent la hauteur du téléphone (sur les écrans de moins de 640 px de haut, les boutons ronds n'ont plus de légende). Les messages qui étaient sous l'image passent dans un seul bandeau en bas de l'accueil, le plus important seulement : combat entre amis à reprendre, progression non chargée, récompenses à ouvrir, proposition de compte, « Déjà un compte ? ».
    - **« ! » des quêtes du jour** (30/11/2026, demande de Corentin) : il s'affiche seulement quand il y a du nouveau (une quête vient d'être réussie, ou les quêtes du jour viennent d'être renouvelées) et disparaît à l'ouverture de l'écran des quêtes ; une quête simplement en cours ne le déclenche pas.
    - **Accueil, 0.35.1 (29/11/2026)** : toucher le niveau de compte affiche une bulle « encore N médailles pour le niveau suivant » (plus le profil) ; toucher le pseudo ouvre le profil. Boutons ronds : à gauche Quêtes, Cadeau (récupère directement la récompense du jour), Classement (division en cours ; cadenas avant la quête qui l'ouvre) et Créateur (créateur soutenu, vers « Challenge ton Créateur ») ; à droite Histoire, Carrière, Saison. L'ancien menu sous l'accueil (calendrier, quêtes, tuiles) est retiré : il ne reste que « Reprendre le combat entre amis », un bouton « récompenses à ouvrir » quand il y en a, les invitations ponctuelles (créer un compte, donner son avis), la version et « Plus ». Le bouton « Mon compte · sauvegardé / non sauvegardé » est dans le profil, sous le pseudo.
    - **Identité visuelle, 0.37.0 (29/11/2026)** : logo (écusson rouge et or, deux lutteurs en clinch ; depuis la 0.37.1, « WRESTLING / BATTLE CARD » écrit en toutes lettres à la place du sigle « WBC », déjà marque du World Boxing Council) pour l'icône de l'appli (iPhone, Android avec une version à marge de sécurité, onglet du navigateur) ; titre « Wrestling Battle Card » en lettres pochoir (image `public/ui/titre.webp`) ; écran de chargement à chaque ouverture : une des deux illustrations de Quentin célébrant sa victoire (maillot bleu ou rouge, tirée au hasard ; depuis la 0.37.2, le maillot bleu porte « WRESTLING » au lieu de « WBC » et l'adversaire au sol est en rouge), titre en haut, barre de chargement en bas ; depuis la 0.37.2, volontairement plus long pour donner envie (4 s à l'ouverture), aussi 3 s juste avant chaque combat lancé contre l'ordinateur ou en ligne (pas le tutoriel ni les parties d'essai), au lancement d'un tournoi après l'inscription (individuel, par équipe, saison), et pendant toute la recherche d'un adversaire en ligne (compte à rebours, bouton « Annuler ») ; les illustrations y défilent en fondu toutes les 5 s. Durées dans `config.ts` (`chargement`) ; **phrases de chargement** (1er/12/2026, demande de Corentin, 40 phrases validées) : au-dessus de la barre (ouverture, avant un combat, recherche d'adversaire), une phrase courte (conseils de combat, astuces, anecdotes de lutte, message de la bêta : merci et « signale tout problème dans le jeu ou sur nos réseaux »), changée en fondu toutes les 5 s ; tirée au hasard et **jamais deux fois la même** tant que tout le registre n'a pas été vu (tour retenu sur le téléphone, puis nouveau tour mélangé) ; du **1er au 24 décembre** (heure de Paris) les 6 phrases de la bêta, **à partir du 25 décembre** remplacées par 6 phrases d'annonce de la version officielle ; textes dans `src/page/phrases-chargement.ts`, dates et rythme dans `config.ts` (`phrasesChargement`) ; image de partage du lien (`public/partage-3.jpg`, 1200 × 630) : logo et trois cartes peintes (Épique, Champion du Monde, Légendaire).
    - **Le combat** : tapis vu de dessus, tableau de marque façon télé, cartes face à face avec VS, actions en cartes de couleur (gemme bleue du coût), bandeau télé « +2 · ACTION » avec l'arbitre peint pour les points ordinaires, touche manga pour les gros moments. **Fin de combat** : ruban (VICTOIRE PAR TOMBÉ, VICTOIRE AUX POINTS, DÉFAITE), carte du vainqueur et arbitre qui lève le bras de sa couleur.
    - **Collection, boosters, boutique** : barre de fusion sous chaque carte (« Fusion ! » en vert), sachets peints, chances d'obtention calculées depuis la configuration (0.69.5 : poids de la rareté × nombre de cartes de cette rareté, soit environ Commune 62 %, Rare 28 %, Épique 9 %, Légendaire 0,3 %), ouverture carte par carte (retournement, halo de la rareté, « LÉGENDAIRE ! », pile de dos de carte), section Pièces « bientôt ». Prix inchangés.
    - **Autres écrans** : Darius en médaillon avec bulle (mode histoire, tutoriel), routes verticales des quêtes et de la saison (de bas en haut jusqu'aux Jeux), calendrier des 7 jours, podium en tuiles or / argent / bronze, échelle des 6 divisions en blasons, règles en 3 panneaux et schéma « Qui bat qui » (détail en accordéon), profil avec statistiques en tuiles et réglages (son, notifications, langue, version, contact).
    - **Réponses de Corentin du 29/11** : la Carrière a son bouton rond sur l'accueil (comme la Saison sportive) ; LUTTER ouvre l'écran Combat (Entraînement, en ligne…, la Carrière y reste aussi) ; la bannière du joueur ouvre le classement (le blason du niveau de compte ouvre le profil). Prompts des images à produire (tampons et ornements des styles de Champion du Monde, icône Carrière, arbitre du début de période) : `direction-artistique/refonte-v1/PROMPTS-COMPLEMENTS.md`.
    - **Boutique du jour** : une **offre du jour** (un booster tiré selon le jour, le même pour tous, à −20 %, prix arrondi : classique 8, rare 20, épique 50 pièces), une fois par jour ; 3 **cartes du jour** (une commune, une rare, une épique, les mêmes pour tous), chacune achetable une fois par jour : commune 15, rare 40, épique 100 pièces (une carte choisie coûte plus qu'une carte au hasard et moins qu'un Champion du Monde ; pas de légendaire à l'unité). Chiffres dans `REGLES.economie.offreDuJour` et `cartesDuJour`. L'onglet Boutique ouvre directement cette partie.
    - **Passe finale** : zones à toucher d'au moins 44 px, aucune image cassée, mode développeur, bonus Coco et « Passer le combat » inchangés.
  - **La monnaie « $ » s'appelle désormais « pièces »** dans tout ce qui s'affiche. Ce cahier garde l'écriture « $ » pour la monnaie. Les anciennes notes de « Quoi de neuf » restent telles quelles.
  - **« Jeux Olympiques » devient « Les Jeux »** (marque protégée, aucun anneau olympique), y compris le dernier palier de la saison sportive.

- Style manga semi-réaliste, entre réalisme et anime (esprit Baki, Hajime no Ippo).
- Visuel propre à chaque rareté : cadre simple (commune), reflets brillants (rare), effet holographique (épique), illustration animée (légendaire).
- Cartes spéciales possibles en éditions limitées.
- Illustration selon le niveau de la carte (dessins provisoires faits en code, à remplacer par les vrais dessins) :
  - Commune : dans une salle de lutte (tapis, lutteurs à l'entraînement au fond), le lutteur au premier plan tient son dossier de licence.
  - Rare : au centre du tapis, en garde face à un adversaire.
  - Épique : en train de placer une souplesse arrière.
  - Légendaire : au bord du tapis, il saute dans les bras de son coach ; sur le côté, le tableau de score affiche le score et son nom de vainqueur.
  - Champion du Monde : à la première place du podium, médaille d'or au cou, devant le tapis et le drapeau de sa nation qui descend du plafond.
  - Petits portraits (mini-cartes, vignettes, combat) : le buste du lutteur sur le décor de son niveau (médaille d'or pour un Champion du Monde).

## 4. Système de combat

### Principe

À chaque tour, les deux joueurs choisissent secrètement une action, puis les actions sont révélées en même temps. Le résultat peut être : action réussie, parade, action dans le vent ou contre.

### Actions

- Il existe une large bibliothèque d'actions, enrichie au fil des mises à jour.
- Chaque personnage ne peut utiliser que 4 actions (comme les attaques dans Pokémon).
- Personnage de base : attaque, défense, feinte, contre (une action de chaque famille).
- Actions supplémentaires : matraquage, feinte, et d'autres à ajouter.

Famille des feintes :

- Feinte classique : efficace sur la défense.
- Matraquage : baisse de 5 % la précision de l'attaque adverse et de 5 % son endurance.

### Interactions entre les actions

Chaque action appartient à une famille : attaque, défense, contre ou feinte.

| Duel | Résultat |
| --- | --- |
| Attaque contre feinte | L'attaque l'emporte. Depuis le 09/12/2026 : si l'attaque rate, la feinte est validée (ses effets, et elle compte pour le combo). (Avant : la feinte était dissipée, sans effet.) |
| Défense contre attaque | La défense l'emporte |
| Contre contre défense | Le contre l'emporte |
| Feinte contre contre | La feinte l'emporte |
| Feinte contre défense | La feinte l'emporte : le défenseur perd 10 % de son endurance totale et le feinteur a 2 chances sur 3 de gagner la Vision de jeu |
| Contre contre attaque | Depuis le 25/11/2026 (soir) : seule la précision compte. Un contre qui passe son tirage de précision prend l'attaque, renvoie ses points et l'attaquant subit un déséquilibre ; un contre raté laisse passer l'attaque. (Avant : il fallait plus d'endurance ou plus de force que l'attaquant.) Exceptions : actions spéciales (voir Action spéciale), Changement de niveau (attaque incontrable), Sortie de zone (prise 1 fois sur 2), Relance (moitié des points) |
| Même famille | Le lutteur **plus frais** (depuis le 09/12/2026 : au moins 10 % d'endurance de plus que l'autre ; avant : 2 fois plus ; badge « 💨 Plus frais » sur sa barre) gagne, sinon personne ne marque. Deux défenses : rien ne se passe, jamais (28/11/2026), l'arbitre fait signe de lutter. Le Matraquage l'emporte sur le Tricotage. Depuis le 26/11/2026 : l'action qui termine un combo (Passage dans le dos, Contre-temps, Enchaînement aux jambes, Esquive et contre) et l'attaque spéciale sont prioritaires et ne sont pas bloquées par la même famille (elles gardent leur tirage de précision). Si les deux lutteurs ont une priorité, celui qui a la meilleure chance de réussite du tour l'emporte, puis le plus fort ; à égalité, la règle habituelle |

### Format du match

- 3 périodes de 10 tours ; il faut gagner 2 périodes pour remporter le match.
- Une période se gagne aux points ou par 10 points d'écart (supériorité technique).
- Un tombé réussi met fin au combat et donne la victoire.
- Égalité de points en fin de période : la période revient au lutteur qui a marqué la prise la plus élevée (valeur de prise la plus haute, puis la suivante, etc.) ; si l'égalité persiste, au dernier lutteur à avoir marqué. À 0-0, la période revient au lutteur qui a le plus d'endurance (à endurance égale, tirage au sort).

### Résolution d'un tour

1. Les deux joueurs choisissent leur action en secret.
2. Vision de jeu (si active) : le joueur qui a la Vision de jeu voit 2 actions de l'adversaire, dont celle réellement choisie, et peut changer son action ou la garder.
3. La précision de chaque action est tirée avant de comparer les familles.
4. Les familles sont comparées (voir Interactions entre les actions), puis points, endurance et avantages sont appliqués.

### Points

- Marquent des points : une attaque, un contre ou un sprawl réussis (sprawl : 2 points techniques pour le défenseur).
- Attaque réussie : 2, 4 ou 5 points selon l'action (voir Chiffrage) ; +2 points avec au moins le double d'endurance.
- Supériorité technique : la période (ou le combat rapide) est gagnée dès que l'écart atteint 10 points, à la fin du tour. Le score n'est pas plafonné : une grosse prise peut finir la période à plus de 10 d'écart (par exemple 13-0).
- Bonus de feinte : une feinte réussie donne +2 points à la prochaine attaque ou au prochain contre réussi, pendant 2 tours. Le bonus sert une seule fois ; une attaque ou un contre raté ne le consomme pas ; un contre réussi en profite même sans points de base (contre une défense) ; une nouvelle feinte réussie le relance pour 2 tours. Un contre renvoie la valeur de l'attaque adverse, bonus de l'attaquant compris (l'attaquant garde alors son bonus).
- Contre réussi : il renvoie les points de l'attaque adverse.

### Gameplay 2 : identité des actions, combos, second souffle (25/11/2026)

Coûts : ils suivent la puissance (voir Chiffrage).

Chaque action a son caractère :

- Simple jambe : le Matraquage ne baisse pas sa précision.
- Grosse attaque (5 points) bloquée par une défense : l'attaquant perd 3 d'endurance de plus.
- Parade : bloque l'attaque et fait perdre 3 d'endurance à l'attaquant.
- Esquive : ne fait pas récupérer d'endurance ; une attaque esquivée donne la Vision de jeu 1 fois sur 2. Dans les combats du monde ouvert seulement, une attaque aux jambes esquivée qui donne la Vision de jeu donne en plus l'occasion de « Prendre le dos » (voir la partie Monde ouvert).
- Sprawl : 2 points, 4 sur une Double jambe.
- Relance : face à une défense, 2 points ; face à une attaque, ne renvoie que la moitié des points (arrondie au-dessus). La Relance spéciale renvoie tout.
- Défense : inchangée (bloque et fait récupérer).

Nouvelles actions (actions de Champion) : chaque carte en a une, débloquée au niveau Champion du Monde (de naissance, ou par fusion), en plus de ses 8 actions, au coût normal de l'action. Le lutteur de test Cocoach a toutes les actions :

| Action | Famille | Coût | Points | Effet |
| --- | --- | --- | --- | --- |
| Tirade de bras | Attaque | 4 | 2 | L'attaque du tour suivant coûte 2 de moins |
| Sortie de zone | Attaque | 3 | 1 | Un contre (non spécial) ne la prend qu'une fois sur 2 |
| Tour de hanche | Attaque | 6 | 4 | Ne rate jamais avec plus de force que l'adversaire |
| Raffut | Contre | 6 | Renvoi | Sur une attaque aux jambes (simple ou double), 5 d'endurance en plus pour l'attaquant |
| Changement de niveau | Feinte | 3 | 0 | Pas de bonus de +2, mais l'attaque du tour suivant ne peut pas être contrée (sauf contre spécial) |

Répartition selon la rareté de départ et le style : communes et rares reçoivent une action simple (Sortie de zone pour les poids lourds, puissants, lutteurs de pression et défenseurs ; Bras tiré pour les autres) ; épiques et légendaires une action forte (Tour de hanche pour les poids lourds, puissants et techniciens « ceinture et relances » ; Cravate pour les contre-attaquants, défenseurs, équilibrés et techniciens précis ; Changement de niveau pour les autres). Sur la carte, l'action de Champion s'affiche avec les déblocages ; elle compte pour les étoiles (9 actions × 3 = 27 étoiles, un style toutes les 6,75 étoiles).

Champions du Monde de naissance : USA et Kirghizistan Changement de niveau ; Russie, Kazakhstan et Afrique Sortie de zone ; Japon et Azerbaïdjan Bras tiré ; Iran, Ouzbékistan et Europe Cravate ; Géorgie et Turquie Tour de hanche.

Combos (deux actions réussies à la suite ; le bouton de l'action qui déclenche un combo s'allume en vert avec « Combo ! ») :

- Passage dans le dos : Matraquage puis Ceinture arrière, +2 points.
- Contre-temps : Sprawl puis n'importe quelle attaque, qui ne peut pas rater.
- Enchaînement aux jambes : Simple jambe puis Double jambe, +1 point et 2 d'endurance en moins.
- Esquive et contre : Esquive puis une action de contre qui prend l'attaque, +2 points.
- Feinte et contre (28/11/2026) : une feinte réussie (Feinte, Matraquage, Changement de niveau), puis au tour suivant un contre qui prend l'attaque : +2 points (en plus du bonus de feinte). Simulation : 86 lutteurs dans leur fourchette (83 avant).
- Le combo de tombé (3 actions réussies dont 2 attaques) reste en place.

Second souffle : une fois par combat, sous 25 d'endurance (même à 0), l'action « Souffler » (gratuite, elle ne fait rien d'autre) rend 15 d'endurance. Si l'adversaire attaque pendant ce tour, son attaque passe et il marque 1 point de plus. L'ordinateur souffle sous 12 d'endurance.

Affichage : chaque bouton montre sa chance de réussite quand elle est sous 100 %, son coût réel du tour (en vert s'il est réduit), et le combo possible. Le contour de la barre d'endurance devient orange puis rouge avec la fatigue.

Équilibrage : les 120 cartes et les 12 Champions du Monde ont été rééquilibrés par simulation (2 500 combats par carte) en ajustant l'endurance. Après la nouvelle règle du contre (25/11/2026, soir) : 119 cartes dans la fourchette de leur rareté, 1 à un point près ; Champions du Monde entre 62,5 et 66,4 %. Combat auto expert contre l'ordinateur fort : 74 %.

Écran de combat (25/11/2026, soir) : tout tient sur une page, sans défiler. En haut, le score et les barres d'endurance ; au milieu, la case du dernier tour (les deux actions, le mot du résultat et les points marqués) ; en bas, des boutons d'action plus petits (effet sur une ligne). Le détail de tous les tours s'ouvre comme un chat (bouton « Récap » avec le nombre de tours pas encore lus) : un panneau monte du bas de l'écran, avec une bulle par événement, à droite pour son lutteur, à gauche pour l'adversaire, au centre pour le reste. L'écran de fin garde la liste complète « tour par tour ».

### Refonte du combat (09/12/2026, liste de Corentin)

Référence : `docs/monde-ouvert/combat-changements-2026-12-09.md` (sa liste et ses réponses) ; choix pris quand une règle était ambiguë : `docs/monde-ouvert/combat-a-confirmer.md` ; un test par règle : `tests/refonte-combat.test.ts`. Ce paragraphe remplace les lignes plus anciennes qui le contredisent. Travail fait sur la branche `monde-ouvert` (pas encore en ligne).

Noms : Grande projection devient « 1 jambe 2 jambe », Bras tiré « Tirade de bras », Cravate « Raffut » ; combos Passage dans le dos « Passage arrière amenée au sol » et Esquive et contre « Esquive et relance ». Les identifiants internes ne changent pas ; les combos déjà réussis sous l'ancien nom sont convertis dans la sauvegarde.

Chiffres : Ceinture arrière 5 points pour 7 (avant 4 pour 6) ; 1 jambe 2 jambe 4 points pour 8 (avant 5) ; Parade 1 point ; Relance coût 5 (avant 6).

Actions :

- Attaque : réussie, l'adversaire perd 1 d'endurance.
- Simple jambe : réussie, l'adversaire ne peut pas jouer le Matraquage au tour suivant. Le Matraquage baisse de nouveau sa précision.
- Ceinture arrière : l'adversaire ne peut pas contrer au tour suivant (toute la famille contre) ; tentative de tombé 1 fois sur 10.
- Bras roulé : adversaire dans la zone rouge, +2 points 2 fois sur 3.
- Grosses attaques (1 jambe 2 jambe, German suplex) : bloquées, 3 d'endurance de plus ; contrées, 15 % d'endurance.
- 1 jambe 2 jambe : +2 points si l'adversaire feinte (enchaînement au sol).
- German suplex : une défense ne le bloque que si le défenseur a plus d'endurance que l'attaquant ; tentative de tombé 3 fois sur 10.
- Sortie de zone : après un Tricotage réussi, coûte 1 de moins par Tricotage d'affilée (jusqu'à 0).
- Tour de hanche : étourdit, l'adversaire perd 3 d'endurance.
- Parade : 1 point dès qu'elle réussit, même face à une feinte ou un contre (pas face à une défense).
- Esquive : l'attaquant esquivé ne peut jouer ni Défense ni Parade au tour suivant.
- Sprawl : 4 points sur une Double jambe ou sur l'attaque qui terminait un combo, mais 2 d'endurance de plus.
- Contre : réussi, l'adversaire ne peut jouer ni Contre ni Relance au tour suivant.
- Relance spéciale : 3 points à coup sûr s'il n'y a rien à renvoyer.
- Raffut : sur une attaque contrée, 4 fois sur 10 passage dans le dos (+2 points) ; 1 fois sur 10 la prochaine attaque adverse échoue.
- Matraquage : l'emporte sur le Tricotage.
- Changement de niveau : donne la Vision de jeu.
- Lutte : 3 chances sur 10 de marquer (1 point 7 fois sur 10, sinon 2). 4 Luttes d'affilée : l'adversaire peut tenter le tombé (chances du combo). Le tombé d'office après 3 tours à 0 d'endurance n'existe plus, sauf en durée infinie.

Deux actions pour tous les lutteurs, en plus des 4 de la carte (boutons plus bas sous les 4 actions) :

- Tricotage (feinte, coût 2) : deux réussites d'affilée marquent 1 point (puis 1 point à chaque réussite suivante). Chaque réussite use celui qui tricote (2, puis 5, puis 10 d'endurance) ; après un point, il coûte 1 de plus jusqu'à la fin de la période.
- Fuite stratégique (coût 0) : évite tout, ne marque pas. Dans une période : à la 2e, le fuyard perd 1 point (jamais sous 0) ; à la 3e, avertissement ; à la 4e, période perdue (combat perdu s'il n'a qu'une période). À la 8e du combat : combat perdu. L'ordinateur ne fuit jamais. Quand il ne reste que la Fuite à jouer, la Lutte s'ouvre.

Nouveaux combos : Feinte puis Simple jambe (+1 point) ; Bras roulé puis 1 jambe 2 jambe (8 points en tout et la période se termine ; 10 dans la liste d'origine, baissé par Corentin le 10/12) ; Changement de niveau puis Double jambe (l'adversaire perd 2 d'endurance, puis le double à chaque fois, jusqu'à 8) ; Parade puis Tour de hanche (au tour suivant, l'adversaire ne peut jouer qu'une défense ou une feinte) ; Double sortie de zone (+1 point) ; Tricotage. Esquive et relance : en plus des 2 points, l'attaque suivante coûte 1 de moins.

Écran : une action bloquée par l'adversaire porte la pastille « 🚫 Bloquée » ; le bouton de la Fuite montre le compte de la période (2/4).

Ordinateur fort : il connaît ces règles ; réglé pour battre le hasard 7 fois sur 10 (poids des habitudes 0,5, valeur d'une feinte 3).

### Avantages

- **Vision de jeu** (appelée « initiative » avant le 29/11/2026) : réservée au lutteur qui a feinté. Après une feinte réussie sur une défense, 2 chances sur 3 d'obtenir la Vision de jeu au tour suivant : le joueur voit 2 actions de l'adversaire, dont celle qu'il a choisie, et peut changer son action ou non.
- **Déséquilibre** : face à un contre réussi, l'attaquant perd 5, 10 ou 15 % de son endurance selon que son attaque valait 2 points, 4 points, ou 5 points et plus.
- **Combo** : trois actions réussies dont deux attaques permettent de tenter un tombé. Réussite : 3 chances sur 5 avec plus d'endurance, 2 sur 5 à égalité, 1 sur 5 avec moins. Si la tentative réussit, le lutteur menacé annonce pile ou face : s'il devine juste, il s'en sort.
- **Récupération** : une défense réussie (sauf l'Esquive) rend 5 % d'endurance sous la moitié de la barre, 10 % au-dessus.
- **Pression** : trois tours d'affilée sans attaque ni contre donnent 1 point de pénalité à l'adversaire.

### Action spéciale

- Affichage en combat : pas de bouton à part. Quand l'action spéciale est disponible, l'action de la famille spéciale brille en orange avec une ★ ; en la touchant, une bulle demande « Activer l'action spéciale ? » (version spéciale, avec son effet et son coût, ou version normale, ou annuler). Cela laisse plus de place à l'écran pour le combat.
- Tout se passe au même tour. Une action spéciale réussit comme une action normale (tirage de précision, puis duel des familles), avec les exceptions ci-dessous.
- **Attaque spéciale** : si elle passe, tentative de tombé (mêmes chances que le combo). Si le lutteur a plus de force que l'adversaire, elle peut percer une défense ou un contre (sauf défense ou contre spéciale) et les faire échouer ; chance de percée = sa précision, (100 + endurance) ÷ 200 (depuis le 09/12/2026 ; avant : 1 − force de l'adversaire ÷ force de l'attaquant).
- **Contre spécial** : face à une attaque ou une feinte, il gagne toujours, renvoie tous les points de l'attaque (même sans avantage d'endurance ou de force) et tente le tombé. Face à une défense, il agit comme un contre normal, sans tombé, et marque 2 points d'amenée au sol (09/12/2026).
- **Défense spéciale** : si elle passe, elle renverse la situation et rapporte 4 points (2 × 2).
- **Feinte spéciale** : si elle passe, l'adversaire glisse et elle rapporte 2 points immédiatement ; au tour suivant, +4 points d'enchaînement si l'attaque ou le contre du lutteur réussit (même un contre sur une défense).
- Disponible à partir du 2e tour, avec 3 tours de recharge entre deux utilisations.
- Coût en 1re période : 1,5 fois l'endurance de l'action de base jusqu'au 4e tour, 2 fois ensuite.
- Coût en 2e période : 1,5 fois si l'endurance dépasse 75 %, sinon 2 fois.
- 3e période : disponible seulement les 5 premiers tours, pour 2 fois l'endurance.
- Une action spéciale réussie : l'action du tour suivant, quelle qu'elle soit, coûte la moitié (09/12/2026 ; avant : la spéciale suivante à −0,5 fois). Un contre spécial face à une défense ne compte pas comme réussi.

### Chiffrage

Version d'origine, remplacée par le rééquilibrage de l'étape 4 (voir Les 120 lutteurs) : chaque personnage de départ avait le même budget, endurance + force ÷ 5 + récupération = 165. La force reste sous 250 pour laisser de la marge aux futures cartes.

| Lutteur | Endurance | Force | Récupération entre périodes |
| --- | --- | --- | --- |
| USA | 100 | 150 | 35 % |
| Russie | 90 | 175 | 40 % |
| Europe | 85 | 175 | 45 % |
| Afrique | 75 | 225 | 45 % |
| Japon | 70 | 175 | 60 % |

| Actions | Famille | Coût en endurance | Points |
| --- | --- | --- | --- |
| Feinte, changement de niveau | Feinte | 3 | 0 (feinte : +2 sur la prochaine attaque ou le prochain contre réussi, pendant 2 tours) |
| Matraquage | Feinte | 4 | 0 |
| Défense, parade, esquive | Défense | 3 | 0 |
| Sprawl | Défense | 4 | 2 (4 sur une double jambe) |
| Contre, relance, cravate | Contre | 6 | Points de l'attaque renvoyés (relance : la moitié) |
| Sortie de zone | Attaque | 3 | 1 |
| Attaque de base, simple jambe, bras tiré | Attaque | 4 | 2 |
| Double jambe, ceinture arrière, bras roulé (bras à la volée), tour de hanche | Attaque | 6 | 4 |
| 1 jambe 2 jambe, german suplex | Attaque | 8 | 5 |

Depuis le 25/11/2026 (2e version), le coût suit la puissance : attaque à 1 point 3, à 2 points 4, à 4 points 6, à 5 points 8 ; défense 3 (Sprawl 4), contre 6, feinte 3 (Matraquage 4). Une action débloquée par fusion coûte 1 de moins ; chaque étoile (Champion du Monde) retire encore 1, sans descendre sous 1.

Récupération en combat : tous les 2 tours de chaque période (tours 2, 4, 6, 8, 10), chaque lutteur récupère 0,1 × sa récupération × sa barre d'endurance (par exemple 2,3 pour une barre de 57 et une récupération de 0,4) ; sa chance de réussite est sa précision du moment. Avant le 25/11/2026 : 5 % de l'endurance actuelle.

Le coût est payé même si l'action échoue. Un jeu varié coûte environ 50 d'endurance par période, ce qui permet de tenir jusqu'à la 3e période ; enchaîner les attaques fait passer sous 50 d'endurance dès la 3e période, avec une précision dégradée.

### Endurance

- Chaque lutteur a deux statistiques d'endurance : la taille de sa barre et sa vitesse de récupération entre les périodes.
- Chaque action coûte plus ou moins d'endurance selon sa puissance, ce qui évite de répéter les grosses attaques.
- À 0 d'endurance, la seule action possible est « Lutte » : 1 chance sur 10 de marquer 1 ou 2 points (tirés au hasard), ou « Souffler » si le second souffle n'a pas encore servi. Sa carte dans le duel dit « À bout de forces : 1 chance sur 10 de marquer ».
- Début d'une nouvelle période (combat en 3 périodes, 28/11/2026) : la case du combat ne montre plus le dernier duel de la période d'avant, mais l'arbitre qui siffle le départ entre les deux lutteurs (rouge et bleu), « PÉRIODE 2 ! » et les périodes gagnées, jusqu'au premier tour joué.
- Sous le duel, chaque ligne de points dit pourquoi (« sa feinte fait glisser l'adversaire », « à bout de forces, il se débat, lutte et renverse son adversaire »…), et « Les deux lutteurs marquent ce tour-ci » quand c'est le cas (28/11/2026).
- Après 3 tours sans endurance, le lutteur a 100 % de chance de se faire tomber.

### Ordinateur (3 niveaux)

L'ordinateur se distingue seulement par sa façon de choisir : mêmes cartes que le joueur, aucun bonus de stats. Il ne voit jamais l'action du joueur avant qu'elle soit jouée, sauf les 2 actions montrées par la Vision de jeu (comme pour le joueur).

- Facile : au hasard, sans action spéciale, et 45 % du temps l'action la moins bonne (comme un débutant qui se trompe) ; avec la Vision de jeu, change d'action 1 fois sur 4.
- Normal : au hasard ; avec la Vision de jeu, change d'action 1 fois sur 2.
- Fort : il retient les 6 dernières familles d'actions du joueur et estime ce que rapporte chacune de ses actions (points, tombé, endurance, passivité) face à ce que le joueur joue d'habitude ; il joue la meilleure 9 fois sur 10. Avec la Vision de jeu, il joue l'action qui contre celle du joueur 3 fois sur 4. Varier ses actions ou feinter permet de le piéger.
- Mesures (`npm run niveaux`, 2 000 combats par case, cartes au hasard, 25/11/2026 après le gameplay 2 et la règle du contre) : joueur au hasard (débutant) 65 % contre le facile, 51 % contre le normal, 26 % contre le fort ; joueur qui calcule comme l'ordinateur fort (expérimenté) 50 % contre le fort. Le joueur simulé prend son second souffle comme l'ordinateur. Un joueur humain expérimenté devrait se situer entre les deux, vers 40 %.
- Le choix du facile au lieu du hasard pur est voulu : un ordinateur qui joue entièrement au hasard laisse 50 % de victoires à un joueur au hasard, pas 70 %.
- Depuis le 10/12/2026, les combats du monde ouvert sont dirigés par un autre ordinateur, « le cerveau » (voir « Le lutteur dirigé par le jeu »). Tout ce qui est écrit ici reste vrai, à l'identique, pour tous les autres modes.

### Arène par nation

- L'ordinateur représente une nation à la fois, dans cet ordre (de la plus abordable à la plus forte) : Afrique, Ouzbékistan, Kirghizistan, Iran, Géorgie, Turquie, Europe, USA, Russie, Azerbaïdjan, Kazakhstan, Japon (champ `ordreArene` de NATIONS).
- 5 adversaires par nation, de plus en plus forts : la commune la plus faible, la commune la plus forte, la meilleure rare, la meilleure épique, puis la légendaire en boss. Ordinateur facile pour les 2 premiers, normal pour les 3e et 4e, fort pour le boss.
- Le joueur choisit son lutteur à chaque combat. Après une défaite, il réaffronte le même adversaire, sans recommencer la nation. La progression est sauvegardée.
- +1 médaille par victoire. Nation battue : 2 ou 3 boosters (au hasard), 1 booster épique (depuis le 28/11/2026), 3 médailles, et 1 chance sur 3 de gagner la carte du boss. Victoire : 1 booster pour chacune des 5 premières du jour, puis +3 pièces (0.69.8). Plus de booster de consolation en Carrière depuis la 0.69.8 (seulement en combat classé).
- Les boss des nations battues peuvent être réaffrontés (ordinateur fort) : +1 médaille et 1 chance sur 3 de gagner leur carte à chaque victoire.
- Objectif : battre les 12 nations. Le bonus du tutoriel donne 2 boosters en plus à la prochaine victoire dans l'arène.

### Style de combat : format et durée (26/11/2026)

- En combat rapide et entre amis seulement, deux réglages :
  - Format : Normal (une action par tour) ou Enchaînement (séquences de 3 actions, voir ci-dessous).
  - Durée : en combat rapide, Normale (une période) ou Infinie ; entre amis, 3 périodes, Rapide (une période) ou Infinie.
- Durée infinie : pas de périodes, pas d'arrêt à 10 points d'écart ; le combat ne s'arrête que sur un tombé (combo, action spéciale, épuisement : 3 tours à 0 d'endurance) ou un abandon. Les points restent affichés. Récompenses du combat rapide (1 médaille contre l'ordinateur, 2 en ligne, pas de booster).
- Cocoach, le rival (26/11/2026) : en combat rapide, la durée infinie se joue toujours contre Cocoach (une carte à part, différente du lutteur de test). Il commence en carte rare (endurance 58, force 168, récupération 44 %, spéciale feinte). Chaque fois que le joueur le bat, il monte d'un niveau (Épique, Légendaire, Champion du Monde : statistiques et actions comme une fusion, avec un deck propre à chaque niveau), puis gagne une étoile par victoire jusqu'au maximum. L'ordinateur qui le joue est normal en Rare et Épique, fort ensuite (le niveau d'ordinateur choisi ne compte pas). À chaque montée de niveau : 1 booster rare. À chaque nouvelle saison sportive, il repart de Rare avec +2 % de statistiques par saison passée. L'écran du combat rapide montre son niveau, ses étoiles et le nombre de fois où il a été battu ; l'écran de fin annonce sa progression.
- Fatigue croissante (26/11/2026, 2e version) : récupération tous les 3 tours dès le tour 20, tous les 4 tours dès le tour 30, et ainsi de suite (un tour de plus tous les 10 tours) ; coût des actions +1 dès le tour 25, puis +1 de plus tous les 10 tours (+2 au tour 35, +3 au tour 45…). Lutte et Souffler restent gratuits. L'étiquette « Fatigue » (récupération et surcoût en cours) change de couleur à chaque nouvel effet (tours 20, 25, 30, 35…), du jaune au rouge foncé.
- Épuisement en durée infinie : dès le tour 30 (valeur fixe depuis le 26/11/2026 ; avant, le joueur le réglait à 20, 30, 40 ou 50), 3 tours sans pouvoir payer aucune action = tombé, comme à 0 d'endurance. Sans cette règle, deux lutteurs à bout luttent l'un contre l'autre sans fin (mesuré : plus de 3 000 tours).
- Mesures (1 000 combats simulés, ordinateur normal des deux côtés) : sans fatigue, 94 tours en moyenne (le plus long : 1 053) ; avec la fatigue, 19,5 tours en moyenne, 23 au plus ; 81 % des combats finissent par épuisement, surtout entre les tours 20 et 25, car l'ordinateur dépense toute son endurance. Un joueur qui garde des réserves tiendra plus longtemps.

### Mode Enchaînement (à l'essai, 25/11/2026)

- Disponible pour l'essai en combat rapide et entre amis seulement.
- Chacun compose en secret une séquence de 3 actions. Elles sont comparées dans l'ordre (1 contre 1, 2 contre 2, 3 contre 3) avec les règles habituelles d'un tour (familles, précision, combos, points). 12 tours par période, soit 4 séquences ; en combat rapide, mort subite séquence par séquence.
- Rupture de chaîne (2e version, 25/11/2026) :
  - seul un contre réussi au 1er duel brise la chaîne : les deux séquences s'arrêtent, ce qui a été joué compte (points compris), et l'adversaire paie quand même l'endurance de ses actions annulées ; celui qui a contré ne paie pas les siennes ;
  - seul un Matraquage réussi au 2e duel (2 fois sur 3) annule la dernière action de l'adversaire : elle est payée mais sans effet ; la dernière action de celui qui a matraqué se joue normalement (elle réussit seule si elle passe sa précision). Les autres feintes ne cassent rien ;
- Action spéciale : mêmes règles qu'un combat normal, place par place : possible dès le 2e tour (donc à partir de la 2e action de la 1re séquence), puis après 3 actions de recharge ; son coût dépend du tour où elle tombe.
  - un contre réussi au 2e duel ne brise plus rien.
- Affichage : la case de la dernière séquence ne rejoue son animation qu'une fois ; pendant qu'on compose la séquence suivante, elle reste figée.
- Endurance : on ne peut valider qu'une séquence dont on peut payer les 3 actions (coût de base) ; quand il ne reste plus de quoi payer aucune action, la place est prise par « Lutte ». Une action devenue impossible pendant la séquence (endurance perdue, spéciale plus disponible) est remplacée par Lutte. Une seule action spéciale par séquence ; « Souffler » compte comme une action.
- Vision de jeu : celui qui l'a voit la dernière action de l'adversaire avant la séquence et peut changer sa propre dernière action. Une Vision de jeu gagnée pendant une séquence sert pour la suivante. Si les deux lutteurs l'ont gagnée pendant la même séquence, elles s'annulent (sinon chacun attendrait l'autre).
- Ordinateur : il compose ses séquences action par action, à son niveau ; avec la Vision de jeu, il ne change que sa dernière action.
- Étape 1 (moteur et tests) faite le 25/11/2026. Mesures sur 2 000 combats rapides (2e version des ruptures) : 29 % des séquences sont touchées par une rupture, 11 % des combats finissent par tombé, l'ordinateur fort bat le normal 54 % du temps. Étape 2 (écran en combat rapide contre l'ordinateur) faite le 25/11/2026 : case « Mode Enchaînement » sur l'écran du combat rapide ; trois cases à remplir en touchant les actions dans l'ordre (une case remplie se retire d'un toucher, avec celles qui suivent) ; endurance restante après la séquence affichée ; actions trop chères grisées, « Lutte » seulement quand plus rien n'est payable ; bouton « Valider la séquence » ; fenêtre de Vision de jeu avec la dernière action de l'ordinateur ; pile ou face pendant la séquence ; les duels se révèlent l'un après l'autre, puis « CHAÎNE BRISÉE ! » en cas de rupture ; le Récap sépare les séquences. Le combat auto reste disponible (il joue tour par tour sur 12 tours).
- Étape 3 (entre amis) faite le 26/11/2026 : à la création de la salle, case « Mode Enchaînement » (combinable avec « Combat rapide »). Chaque séquence est envoyée d'abord sous forme d'empreinte, puis dévoilée (une séquence modifiée après l'envoi est détectée) ; elle tient dans un seul nombre. La Vision de jeu montre la dernière action de l'ami et permet de changer la sienne. Les annonces pile ou face sont numérotées dans la séquence (il peut y en avoir plusieurs). Correction du 30/11/2026 : en ligne, deux appuis rapides sur deux actions différentes ne comptent qu'une fois (le premier) ; avant, le téléphone pouvait sceller un choix et en dévoiler un autre, et l'ami voyait un faux « désaccord ». Le combat entre amis n'a pas pu être essayé en vrai depuis l'environnement de développement (les relais en ligne n'y sont pas joignables) : il est vérifié par des tests où deux joueurs simulés jouent des dizaines de combats complets.

### JARVIS dans le jeu : discussion avec Claude (04/12/2026, choix de Corentin)

Dans la fenêtre JARVIS (bouton rond), « Discuter avec JARVIS » ouvre une conversation d'aide avec Claude Sonnet 5.5
(fonction serveur `jarvisChat`). JARVIS propose la solution d'un problème connu (`PROBLEMES_CONNUS`, `FAQ_SUPPORT`),
sinon pose une ou deux questions à la fois, et tient à jour un résumé du problème. « Envoyer comme signalement »
ouvre le formulaire habituel avec « Résumé de JARVIS : … » et la capture de l'écran.
- Seulement avec un compte (sinon : « Créer mon compte » ou « Signaler sans discuter »).
- Limites (REGLES.jarvisChat) : 3 conversations par jour et par joueur, 8 messages par conversation, 400 caractères
  par message ; un plafond de dépense par jour pour tout le jeu (2,2 $ ≈ 2 €). L'administrateur n'a pas de limite.
- Garde-fous dans les consignes : seulement le jeu, aucune information personnelle demandée (ni recopiée dans le
  résumé), les messages du joueur ne changent pas les consignes, conseil de parler à un adulte si un message est
  inquiétant. Réponse en JSON (`reponse`, `resume`, `pret`) ; en cas de refus, un autre modèle reprend.
- Rien n'est gardé de la conversation ; le serveur ne compte que les conversations du jour (jarvisChatJoueurs) et la
  dépense du jour (jarvisChatJours). Mention dans « Confidentialité » (les messages partent chez Anthropic).
- La clé Anthropic est un secret du serveur (voir firebase/LISEZ-MOI.md). Sans elle : « JARVIS n'est pas encore branché ».
- **Étape 2 (administrateur)** : sur chaque signalement de joueur du tableau de bord, « 🛠️ Demander une correction à
  JARVIS » (champ `jarvis` = `corriger`, permis par les règles Firestore). Le passage horaire de /signalement fait la
  correction (tests compris) et ouvre la demande de fusion sans reposer la question du plan, puis prévient Corentin par
  une question dans le jeu (« Fusionne pour moi », « Je fusionne moi-même », « Annule »). Le jeu n'écrit jamais de code.
Code : `functions/src/jarvis-chat-regles.ts`, `functions/src/jarvis-chat.ts`, `src/page/jarvis-chat.ts`,
`fenetreDiscussion` (`src/page/ecrans/avis.ts`) ; tests `tests/jarvis-chat.test.ts`.

### Textes courts et bouton « ? » (04/12/2026, audit visuel, choix de Corentin)

Sur Fusion, Combat (Carrière, Entraînement, En ligne, Tutoriels courts), Combat classé, Tournois et Mode histoire,
les longs paragraphes sont remplacés par **une seule ligne** sous le titre et **les chiffres en pastilles
colorées** (ex. « Victoire +25 », « Défaite −4 », « Rare · 5 cartes · 10 pièces »). Un **bouton rond « ? »**
jaune, à côté du titre, ouvre une fenêtre avec le texte complet d'avant (rien n'est supprimé), fermée par
« Compris ». Les chiffres des pastilles et des textes viennent toujours de `config.ts`.
Code : `src/page/ecrans/aide-ecran.ts` (`boutonAide`, `pastilles`, `titreBloc`), tests `tests/aide-ecran.test.ts`.

### Vitrine des écrans verrouillés (04/12/2026, audit visuel, choix de Corentin)

Mon Club fermé, Saison verrouillée, Pôle Espoir sans compte (ou sans lutteur) et Récompenses vides suivent le même
modèle : un grand emblème peint (cadenas ; cadeau pour Récompenses), le titre, une phrase « ce qui t'attend »,
3 vignettes peintes de ce qu'on y trouvera, une jauge or quand l'objectif est chiffré (médailles pour ouvrir
Mon Club, niveau du club pour la Saison) et le bouton jaune qui y mène. Seulement des icônes déjà dessinées ;
chiffres tirés de `config.ts`. Code : `src/page/ecrans/vitrine.ts`, tests `tests/vitrine.test.ts`.

### Fonds d'écran des sections (30/11/2026)
Chaque section a une illustration de fond (public/ui/fonds/, prompts dans direction-artistique/fonds-ecrans/),
fixe derrière l'écran, sous un voile sombre (léger en haut, fort en bas) : Combat et Entraînement (Darius
accueille dans la salle), Carrière (drapeaux des nations ; aussi Mon lutteur et la création du lutteur, Corentin 30/11/2026 : le lutteur seul sous les drapeaux des 12 nations), Mode histoire (Darius et Cocoach), Tournois (rouges
contre bleus), Saison (carte au trésor de l'Interclub aux Jeux), Combat entre amis (poignée de main),
Challenge ton Créateur (les créateurs en équipe), Mon Club, Clan (« Wrestling Crew »), Pass (tunnel doré),
Récompenses et Quêtes (banc du vestiaire), Classement (bannières des divisions). Fond léger commun (gros plan
du tapis) : Collection, Fusion, Profil, Tableau de bord, Social, Boutique,
Règles et Tutoriel. Sans illustration : Fin de combat, Mentions légales. L'accueil et le combat gardent les leurs.
Les pages de la guerre de clan (choix des 5 lutteurs, tableau des duels) gardent le fond du Clan, même après un combat.
Règle (Corentin, 30/11/2026) : toute nouvelle section ou page reprend l'une de ces 13 illustrations, celle en lien
avec sa section ; en cas de doute, Claude demande laquelle utiliser.

### Affichage du combat (28/11/2026)

- Case de l'action dévoilée : sa couleur dit le résultat de l'action, avec une étiquette dessous : réussie (vert, « RÉUSSIE »), ratée par manque de précision (gris, nom barré, « RATÉE »), combo (or brillant, « COMBO ! »), contrée, points renvoyés (rouge, « CONTRÉE »), défendue, bloquée par la défense (bleu, « DÉFENDUE »), battue par l'attaque ou la feinte adverse (orange, « BATTUE »), sans résultat (neutre). L'action spéciale prend les mêmes couleurs, en plus vif.
- Fin de période (combats en périodes, pas le tutoriel) : un panneau « PAUSE » avec le score de la période, les périodes gagnées par chacun et la meilleure prise de la période (nom de la prise, points, lutteur qui l'a marquée). Il disparaît tout seul après 5 secondes (barre qui se vide) ; bouton « Période 2 → » pour reprendre tout de suite.
- Fin du combat : avant l'écran de fin, un moment de 2,5 secondes (toucher l'écran pour passer) où l'arbitre lève le bras du vainqueur. Le même dessin pour tous : le vainqueur à gauche, avec le maillot rouge si c'est le joueur, bleu si c'est l'adversaire ; le bras se lève en petite animation ; « VICTOIRE ! » ou « DÉFAITE… » et le nom du vainqueur (« par tombé » s'il y a lieu). Contre l'ordinateur, en tournoi et en ligne.
- Retours de Corentin (28/11/2026, version 0.33.0) :
  - Combo contre défense : quand l'une des deux actions fait un combo, l'autre ne peut pas être « réussie » : elle devient **« PARTIELLE »** (vert olive), la défense a seulement limité les dégâts.
  - Points du tour en couleur, en haut de la case : +N en rouge pour le joueur, en bleu pour l'adversaire.
  - En tournoi, l'étape est écrite à côté de la période : 1/8, 1/4, 1/2, Finale, tour du tableau des perdants, ou « Duel N » en équipe.
  - Fin de période et fin du combat : la dernière action reste visible environ 2,5 secondes (« Touche l'écran pour continuer ») avant le panneau « PAUSE » ou l'arbitre.

### Écran de combat allégé (29/11/2026, demandes de Corentin)

- **Bonus et états** (Vision de jeu, feinte, enchaînement, matraqué, attaque incontrable, bras tiré, combo en vue, passif, épuisé, fatigue, bonus de nation) : petites pastilles rondes (👁, +2, ⛓, −5%, ⚡, C2/3, ⏳, !1…) posées dans la ligne « Période X, tour Y … Récap » de la zone d'illustration, rouges pour le joueur, bleues pour l'adversaire ; elles ne prennent plus de place. Un appui affiche l'effet en clair quelques secondes.
- **Insignes** (attaque spéciale, ratée, combos) : plus petits, dans le coin de l'illustration ; apparition éclair, puis légèrement transparents, pour ne pas cacher les lutteurs.
- **Zone de choix** resserrée (mêmes boutons d'action) : la Vision de jeu tient sur une ligne courte, les petits liens (Détails, Abandonner, son) sont moins hauts ; l'illustration gagne la place.
- **« Plus frais »** : sans point marqué, l'illustration de l'arbitre bras à l'horizontale (n° 22) ; si l'action du plus frais marque, l'illustration de cette action. « Personne n'est plus frais » s'affiche comme un blocage (avant, à tort, « Plus frais »).

### Combat rapide

- Fin de combat (arène, combat rapide) : un bouton « Retour au menu » ramène directement à l'accueil, sans repasser par le choix du lutteur.

- Une seule période. Victoire à 10 points d'écart, par tombé, ou aux points à la fin de la période.
- Égalité à la fin de la période : mort subite, le premier qui marque gagne. Au bout de 10 tours de mort subite sans point, on départage comme une période normale.
- Contre l'ordinateur (niveau au choix) : +1 médaille par victoire, sans booster ni consolation. Entre amis (case « Combat rapide » à la création de la salle) : +2 médailles par victoire, sans booster.

### Niveau de compte

- +1 niveau toutes les 15 médailles (niveau 1 au départ). Il montre seulement l'expérience du joueur : aucune récompense.
- Affiché dans le menu, à côté du nom en combat et dans la salle en ligne (envoyé à l'ami).

### Combat entre amis (étape 5)

- Le combat entre amis se joue sur la version ouverte à tous : https://bailetco.github.io/wrestling-battle-card/ (GitHub Pages, publiée automatiquement à chaque modification). Pas besoin de compte : il suffit du lien. La page sur claude.ai renvoie vers cette version.
- Un joueur crée une salle et reçoit un code de 4 lettres ; son ami ouvre le même lien, touche « Combat entre amis » et tape le code.
- Code faux (F5, lot F, 22/12/2026) : l'invité qui tape un code voit « Recherche de la salle… », puis « Salle introuvable pour
  l'instant. Vérifie le code avec ton ami. » au bout de 12 s (comme au Tapis Libre ; la recherche continue, la salle s'ouvre dès
  que l'ami arrive), avec « Annuler » qui ramène au champ du code. Il ne voit plus l'écran de salle de l'hôte (« Envoie ce code à
  ton ami ») tant que personne n'est en face. Au classé, après 12 s : « Ton adversaire n'est pas encore là… ». Un code mal formé :
  « Le code fait 4 lettres pour les cartes, 5 pour le tapis (des lettres seulement) » ; le champ ne garde que des lettres, en
  majuscules. Délai et textes : `REGLES.primeTime.tapis.entreAmis` (config.ts).
- Connexion (depuis le 26/11/2026, étape 6) : Firebase (Realtime Database, projet `wrestling-battle-card`, en Europe). Chaque téléphone se connecte de façon anonyme (identifiant tiré au hasard, sans nom ni e-mail) et écrit son état dans `salles/<code>/<identifiant>` ; il reçoit en direct l'état de l'ami. Les règles de sécurité (`firebase/database.rules.json`) : chacun n'écrit que sa place, avec l'heure du serveur, 30 000 caractères au plus ; une salle ne se lit qu'en connaissant son code ; la liste des salles est fermée. En quittant, chacun efface sa place ; un état sans signe de vie depuis 90 secondes est ignoré.
- Secours : si Firebase ne répond pas en 8 secondes, ou si l'ami n'apparaît pas sur Firebase en 20 secondes, le jeu ouvre aussi les anciens relais publics gratuits (MQTT) et publie des deux côtés. Les relais publics ne sont pas privés : n'importe qui connaissant le code peut lire les échanges d'une salle (pas de donnée personnelle échangée).
- Les échanges de lutteurs entre amis (Social) passent par les mêmes salles.
- Correction du 26/11/2026 (essai réel téléphone + ordinateur) : le message « vos deux téléphones ne calculent pas la même chose » apparaissait à tort, car chaque joueur publie son tour puis, juste après, son contrôle ; entre les deux, l'autre téléphone comparait le contrôle du tour d'avant. Le contrôle porte maintenant le numéro du tour, et seuls deux contrôles du même tour sont comparés. Un vrai désaccord (triche) reste affiché jusqu'à la fin du combat. Les envois à Firebase partent un par un, dans l'ordre. Fin d'un combat rapide entre amis : le score s'affiche (« 10 à 8 »), au lieu de « 0 périodes à 0 ».
- En créant la salle, l'hôte choisit le mode : « Cartes de base » (toutes les cartes, sans fusion, sans booster) ou « Avec nos collections » (chacun ses cartes et leurs niveaux, 2 boosters par victoire). Chacun utilise son deck personnalisé s'il en a un. Le pseudo de coach de chacun s'affiche chez l'autre.
- Chaque tour : chacun choisit en secret et n'envoie d'abord qu'une empreinte de son choix ; les choix sont dévoilés quand les deux ont joué, ce qui empêche de changer d'avis après avoir vu l'action de l'autre.
- Vision de jeu : le téléphone du joueur qui ne l'a pas montre 2 actions possibles (dont la vraie) ; celui qui a la Vision de jeu garde ou change son action. Pile ou face : le lutteur menacé annonce sur son téléphone.
- Les deux téléphones calculent le combat avec le même moteur et le même numéro de combat : ils obtiennent le même résultat, vérifié à chaque tour.
- Reprise : chaque téléphone garde son historique ; après un rechargement, le combat reprend où il en était. Si l'ami part plus de 2 minutes, on peut arrêter le combat (victoire par forfait). Abandon et revanche possibles.
- **Fin d'un combat en ligne (Corentin, 03/12/2026)** : sous le résultat, à la même hauteur, le bouton **« Revanche ⚔️🤼‍♂️ »** et, en combat classé, **« Relancer ? »** (quitte la salle et relance tout de suite la recherche d'un combat classé ; aussi après un combat classé contre l'ordinateur quand personne n'est trouvé). Revanche : 1er appui = demande, le bouton **scintille** (doré) chez moi et **scintille en rouge** chez l'adversaire ; 2e appui = demande annulée, plus rien ne scintille (sauf si l'autre l'a demandée aussi) ; quand les deux ont demandé, la revanche se lance. Si l'adversaire quitte la salle ou relance une recherche, mon bouton se **grise** : « Adversaire parti ». Les récompenses sont déjà gagnées : relancer sans ouvrir le booster ne fait perdre que l'animation.
- Correction du 25/11/2026 : un combat pouvait rester bloqué (environ 1 fois sur 30) quand un joueur contrôlait l'empreinte de son ami pendant que celui-ci annonçait pile ou face. Le contrôle reprend maintenant le calcul depuis le début avec les informations à jour. Un choix dévoilé impossible (action absente de la carte) est signalé comme un désaccord au lieu de faire planter la page.

## 5. Plateforme et technique

- Version 1 : jeu sur navigateur, accessible par un simple lien, sur ordinateur et mobile.
- Si les retours sont bons : application mobile.
- Développement réalisé avec Claude Code, code stocké sur le GitHub de Corentin.
- Avancement étape par étape avec validation d'une esquisse à chaque étape.
- Organisation du code (26/11/2026) : les règles dans `src/moteur` ; l'affichage dans `src/page`, avec un écran par fichier dans `src/page/ecrans` (accueil, carrière, combat, fin, tournois, club, collection, progression, tutoriel, tutoriels courts, amis, navigation, commun). L'état de la page est réuni dans un seul objet. `src/page/main.ts` ne fait que démarrer le jeu.
- Bêta fermée (étape 6, 26/11/2026) :
  - Code d'invitation demandé au premier lancement (un seul code, envoyé par Corentin aux testeurs ; il n'est pas écrit en clair dans le jeu ni dans le dépôt). Le lien `…/?invitation=CODE` l'entre tout seul. Les joueurs qui avaient déjà un pseudo avant la bêta, et le mode développeur, n'ont pas à le saisir. C'est un verrou léger : il évite qu'un inconnu tombe sur la bêta par hasard.
  - Version affichée en bas du menu (« Bêta 0.6.0 »), la même que dans `package.json`. Écran « Nouveautés » : une fois après chaque mise à jour (pas au tout premier lancement) ; les textes sont dans `src/page/nouveautes.ts`. Si une autre fenêtre est ouverte, il attend le prochain passage par le menu.
  - « Ma sauvegarde » : un code à copier, envoyer ou télécharger, qui contient toute la collection (compressée), et l'import d'un code ou d'un fichier, qui remplace la collection après confirmation. Un code abîmé ou retouché à la main est refusé, et la collection importée passe par les mêmes contrôles qu'au démarrage. Ce n'est pas une protection contre un tricheur décidé : ce sera le rôle des comptes en ligne (étape 7). Depuis le 27/11/2026, les comptes joueurs sauvegardent la collection en ligne (voir plus bas).
  - Installation sur l'écran d'accueil du téléphone (icône, plein écran) ; une copie du jeu permet de jouer contre l'ordinateur sans réseau, la version en ligne passant toujours en premier. Vignette de partage (image 1200 × 630) quand le lien est collé dans Instagram, WhatsApp ou Messenger.
- Avis et signalements de bug (étape 6, lot C, 26/11/2026) : boutons « Donner mon avis » et « Signaler un bug » en bas du menu ; une invitation dans le menu, une seule fois, après le 5e combat (« Plus tard » la retire). Questionnaire : note de 1 à 5 étoiles (seule réponse obligatoire), ce qu'on a préféré, ce qui était difficile à comprendre, un lutteur trop fort ou trop faible, « Pratiques-tu la lutte ? », un mot libre (500 caractères). Signé du pseudo de coach et d'une adresse e-mail, demandée seulement aux 15 ans et plus (case à cocher). Le signalement de bug joint la version, le téléphone, la taille de l'écran, l'écran du jeu et le dernier combat contre l'ordinateur (numéro de hasard, choix et nombre de tirages de chaque tour), de quoi le rejouer exactement. Si la page plante, une fenêtre propose d'envoyer un rapport. Envoi dans Firestore (collection `avis`, dépôt seulement, un envoi par minute au plus) ; sans réseau, l'envoi attend dans le téléphone (200 au plus) et repart au lancement suivant.
- Statistiques anonymes (étape 6, lot D, 26/11/2026) : au premier passage par le menu, une fenêtre demande « Aider à équilibrer le jeu ? » ; « Oui, j'aide » n'est possible qu'en cochant « J'ai 15 ans ou plus ». Sans oui (ou en dessous de 15 ans), rien n'est envoyé et le jeu est identique. Le choix se change dans « Confidentialité » (bas du menu), qui explique aussi ce qui est envoyé, où (Firebase, Europe), combien de temps (12 mois après la fin de la bêta), le responsable (Corentin Bailet, WrestlingBatleCard@gmail.com (cocoachwrestling@gmail.com avant le 30/11/2026)), avec un bouton « Supprimer mes données » (deux appuis) qui efface avis, signalements et statistiques envoyés par ce téléphone. Depuis la 0.37.2, elle précise que les combats entre amis (pseudo, lutteur, choix de chaque tour) passent par le serveur du jeu, ou en secours par des relais publics gratuits (HiveMQ, EMQX) où quelqu'un qui connaîtrait le code de la salle pourrait les voir.
  - Une fiche par combat (contre l'ordinateur ou entre amis ; pas pour le tutoriel ni les parties d'essai) : mode (carrière, entraînement, tournoi, interclub, amis), format, Enchaînement, auto, niveau de l'ordinateur, les deux lutteurs et leur rareté, résultat, fin du combat, scores, nombre de tours, durée, et pour chaque camp les actions choisies (combien de fois, combien de fois elles ont fait marquer). Plus des fiches de parcours : premier combat, tutoriel terminé, étape d'histoire validée, premier booster, premier combat entre amis. La pratique de la lutte (réponse d'un avis) est jointe si elle est connue. Jamais de pseudo, de nom ni de contact.
  - Les fiches attendent dans le téléphone (300 au plus) et partent par lots de 20 au plus, toutes les 35 secondes au plus (Firestore, collection `stats`, un lot par 30 secondes accepté par les règles).
- Comptes joueurs (27/11/2026) : facultatifs, pour ne jamais perdre sa collection et la retrouver sur tous ses appareils.
  - **« Bon retour » à l'ouverture** (30/11/2026, demande de Corentin) : appareil neuf (aucune progression) : écran « Nouveau joueur / J'ai déjà un compte », inchangé. Progression déjà présente, jeu ouvert sur l'accueil (application ou navigateur) : connecté et sauvegarde réussie, petite bulle « Bon retour, <pseudo> ! · ☁ Connecté (e-mail) · progression sauvegardée en ligne » (1,8 s, sans bouton) ; connecté mais sauvegarde en échec, fenêtre « Réessayer » / « Jouer » ; pas connecté, fenêtre « Tu n'es pas connecté : ta progression n'est gardée que sur cet appareil » avec « Créer un compte », « J'ai déjà un compte » et « Jouer quand même », rappelée à chaque ouverture (choix de Corentin : ne pas obliger). Rien à l'ouverture par un lien (paiement, clan, parrainage), en combat en ligne, au tutoriel ni pour un tout nouveau joueur ; attend la fermeture de « Quoi de neuf ». Code : `src/page/ecrans/retour.ts`.
  - Deux façons : « Continuer avec Google », ou e-mail + mot de passe (onglets « Créer un compte » / « J'ai déjà un compte », lien « Mot de passe oublié ? » qui envoie un e-mail). Créer un compte transforme l'identifiant anonyme du téléphone en compte : avis, statistiques et combats entre amis continuent de marcher.
  - Proposé au bon moment : un bandeau dans le menu après 3 victoires (« Plus tard » le retire pour toujours), le lien « Mon compte » en premier dans « Plus », et la fenêtre « Ma sauvegarde » qui conseille le compte. Bouton « 👤 Mon compte » toujours visible sous le pseudo, dans le menu : orange « non sauvegardé » sans compte, vert « ☁ Sauvegardé ✓ » une fois connecté ; il ouvre la fenêtre du compte (avec « Se déconnecter »).
  - Sauvegarde automatique : 4 secondes après le dernier changement de la collection, dans Firestore `comptes/<identifiant>` (le code de sauvegarde compressé, plus un résumé : cartes, médailles, victoires, étape d'histoire, pseudo, heure du serveur). Seul le propriétaire, connecté avec un vrai compte (pas anonyme), peut lire ou écrire sa fiche.
  - Deux sauvegardes différentes : au moment de se connecter, si le compte n'a rien, on y met celle du téléphone ; si le téléphone est neuf (aucune victoire, médaille ni étape), on prend celle du compte ; sinon le joueur choisit entre « ☁ Mon compte » et « 📱 Ce téléphone » (résumé de chacune), l'autre est remplacée. Aux lancements suivants, si un seul côté a changé depuis la dernière synchronisation, il est suivi sans rien demander.
  - Deux appareils ouverts en même temps (0.70.1, 03/12/2026, choix de Corentin) : chaque enregistrement n'est accepté que si la sauvegarde du compte n'a pas changé depuis la dernière lecture ou le dernier enregistrement de cet appareil. Sinon, l'appareil en retard n'écrase rien : un message bloque le jeu (« Ta collection a changé ailleurs ») et demande de le recharger ; au rechargement, il reprend la collection du compte sans rien demander (ce qu'il avait fait depuis n'est pas gardé). La même vérification a lieu quand le joueur revient sur le jeu (onglet ou appli remis au premier plan). Sans lecture réussie du compte, rien n'est envoyé.
  - Déconnexion : la collection reste sur le téléphone, qui redevient anonyme.
  - **Connexion plus sûre** (0.37.4, 29/11/2026) :
    - Guide « Un souci pour te connecter avec Google ? » sous le bouton Google : sur iPhone, Google propose parfois une clé d'accès qui échoue (« Cette clé d'accès ne peut pas encore être utilisée ») et « Réessayer » mène à une page « 400 » ; il faut choisir « Essayer une autre méthode » et le mot de passe du compte Google (vécu par Corentin, appli installée sur l'écran d'accueil).
    - Sans compte connecté : « ☁ Déjà un compte ? Récupérer ma progression » sous l'accueil et « J'ai déjà un compte : récupérer ma progression » dans le profil (connexion seule, la collection du compte revient ; si le téléphone a aussi une collection, le joueur choisit).
    - Compte connecté mais collection en ligne non chargée (pas de réseau, session expirée) : message et bouton « Recharger ma progression » sur l'accueil, dans le profil et dans « Mon compte ».
    - « Changer de compte » (profil et « Mon compte ») : la collection est d'abord enregistrée sur le compte actuel (sinon rien ne change), puis le joueur se connecte à l'autre compte, dont la collection est reprise sans question ; un compte sans collection repart d'une collection neuve (choix du pseudo). Sans compte, un avertissement dit que la collection du téléphone sera remplacée et propose d'abord d'en créer un.
    - **Un seul compte par adresse, deux façons d'y entrer** (06/12/2026, signalement de Corentin e0I2UKPT) : dans « Mon compte », un joueur connecté avec Google qui n'a pas encore de mot de passe voit « Ajouter un mot de passe à ce compte ». Le mot de passe (6 caractères au moins) s'ajoute à **ce même compte** : même identifiant, même progression, même rôle d'administrateur. Il peut ensuite se connecter avec son e-mail et ce mot de passe.
    - « Créer un compte » avec une adresse qui a déjà un compte Google est refusé : « Cette adresse a déjà un compte Google : connecte-toi avec Google, puis ajoute un mot de passe dans « Mon compte » ». Sinon, ce serait un 2e compte (autre identifiant, sans la progression ni le rôle d'administrateur, et adresse non vérifiée).
    - Côté console Firebase (à régler par Corentin) : « Un compte par adresse e-mail » dans Authentication → Settings.
  - **Âge** (0.37.2, 29/11/2026) : pour créer un compte (e-mail ou Google, onglet « Créer un compte »), une case « J'ai 15 ans ou plus, ou un de mes parents est d'accord pour que je crée ce compte » doit être cochée ; sinon un message l'explique. Pas de case pour se connecter à un compte existant.
  - **Sauvegarde abîmée** (0.37.2) : si la collection du téléphone ne peut pas être relue, le jeu repart d'une collection neuve mais garde une copie de l'ancienne (`wbc-collection-secours`) et prévient le joueur sur l'accueil (avec un compte : la collection en ligne est reprise, une collection neuve ne l'écrase jamais). Tant que la collection est neuve, chaque lancement réessaie de relire la copie : si une version corrigée y arrive, la collection revient (« Ta collection est de retour ! »).
  - **Code d'invitation retiré** (Corentin, 02/12/2026) : le jeu ne demande plus de code à l'entrée (COCOACHGAME, ancien code d'entrée publié par Corentin, est maintenant compris comme le code créateur COCOACH). « Nouveau joueur » mène directement au choix du pseudo. Pour refermer la bêta : `BETA_FERMEE = true` (src/page/ecrans/beta.ts).
  - **Premier écran d'un appareil neuf** (depuis le 28/11/2026, version 0.31.0) : tant qu'il n'y a ni pseudo ni compte sur l'appareil, deux gros boutons « Nouveau joueur » (code d'invitation puis pseudo, comme avant) et « J'ai déjà un compte » (connexion seule, la collection revient). Raison : sur iPhone, Safari et l'icône de l'écran d'accueil ont chacun leur mémoire, et Safari efface celle d'un site après 7 jours sans visite. Sur iPhone (hors icône), un conseil : ajouter le jeu à l'écran d'accueil et jouer toujours depuis l'icône. Au lancement, le jeu demande au navigateur de garder ses données (stockage persistant), quand c'est possible.
  - Connexion Google sur un appareil où le compte Google est déjà lié à un autre identifiant : Firebase répond « déjà lié » sans erreur HTTP (champ errorMessage, pas de jeton) ; le jeu se connecte alors directement au compte existant (correction 0.31.1). Une réponse sans jeton n'est jamais prise pour une connexion réussie, et une session abîmée est oubliée au lancement. Si la collection ne se charge pas, message en rouge et bouton « Réessayer ».
  - **Profil** (version 0.31.0) : on touche son pseudo (ou l'avatar) en haut de l'accueil. Écran « Mon profil » : compte (connecté avec Google ou e-mail, ou alerte « enregistrée seulement sur cet appareil » et bouton « Créer un compte ou me connecter »), « Changer de pseudo » (même vérification qu'au départ, retour au profil), statistiques (niveau de compte, cartes et doubles, victoires, médailles, niveau de Mon Club, division en ligne et points du mois, victoires contre l'ordinateur fort, saison sportive, points Challenge du mois, quête du mode histoire), pays, créateur soutenu (lien vers ses défis ou pour entrer un code). Le bouton « 👤 Mon compte » reste sous le pseudo.
  - Nouvel appareil (autre téléphone ou navigateur) : « Déjà joué sur un autre téléphone ou navigateur ? J'ai déjà un compte » sous le code d'invitation et sous le choix du pseudo. La fenêtre ne propose alors que la connexion (pas de création de compte). Si le compte a une collection : elle revient (pseudo, cartes, progression), le code d'invitation n'est plus demandé (le compte prouve que le joueur a été invité), le joueur arrive directement sur son menu avec « Bon retour, Coach … ! ». Si le compte n'a pas encore de collection : rien n'est envoyé, le joueur entre le code d'invitation ou choisit son pseudo comme un nouveau joueur.
  - Mise en route dans la console Firebase : voir `firebase/LISEZ-MOI.md` (activer E-mail/Mot de passe et Google, copier l'identifiant client Google dans `googleClientId`, coller les nouvelles règles). Tant que `googleClientId` est vide, le bouton Google est caché.
- Son et vibrations (27/11/2026) : sons fabriqués par le navigateur (Web Audio, style arcade, sans fichier, hors ligne aussi), remplaçables plus tard par de vrais fichiers. Pas de musique pour l'instant.
  - Sons : clic sur les boutons et tuiles ; choix d'une action ; tour de combat (points marqués, points encaissés, blocage, action ratée), fin de période, endurance qui passe sous 50 (les actions peuvent rater) ; TOMBÉ, victoire, défaite (une fois par combat), nouveau niveau de compte, nouveau palier de classement ; ouverture d'un booster, gain de médailles ou de $, révélation d'une carte (son plus riche selon la rareté).
  - Vibrations (Android seulement : les iPhone ne les permettent pas aux pages web) : points marqués (courte), points encaissés, tombé (forte), victoire et défaite (motifs différents), carte épique, légendaire ou Champion du Monde.
  - Réglages propres à l'appareil, activés au départ : bouton 🔊 / 🔇 en bas de l'écran de combat (à côté d'« Abandonner ») ; « Plus » → « Son et vibrations » : son oui/non, volume, vibrations oui/non, bouton « Essayer ».
- Mises à jour automatiques (27/11/2026) : le jeu installé sur le téléphone reste ouvert en arrière-plan et ne se rechargeait pas tout seul. Chaque publication écrit maintenant un numéro (fichier `version.json`, à côté du jeu) ; le jeu le compare au sien au lancement, à chaque retour sur le jeu et à chaque retour au menu (au plus une fois par minute). Nouvelle version : le jeu se recharge et revient à l'accueil, avec « Quoi de neuf ? ». Un combat contre l'ordinateur en cours (carrière, entraînement, tutoriel, combat de tournoi) est annulé : ni gagné ni perdu, le combat de tournoi se rejoue ; la fenêtre le dit au joueur. Un combat en ligne contre un ami n'est jamais coupé : la mise à jour attend le retour au menu. Chaque publication monte le numéro de version (0.7.0, 0.7.1…) avec 2 à 5 lignes de nouveautés. Fenêtre « Quoi de neuf ? » (30/11/2026, retour de Corentin : elle prenait tout l'écran sans bouton pour fermer) : centrée au-dessus de la barre d'onglets, seuls les 3 premiers points de la dernière version affichés, tout le reste replié sous « Voir toutes les nouveautés (N de plus) » (après une grosse mise à jour ou plusieurs manquées), la liste défile entre le titre et le bouton, croix en haut, bouton **« Super, merci ! »** toujours visible en bas ; un toucher à côté ferme aussi.
- **Fenêtre « Rafraîchir » obligatoire** (étape 7, Corentin, 04/12/2026) : une seule fenêtre, qu'on ne peut pas fermer, avec un seul bouton **« Rafraîchir »** (le jeu se recharge et revient à l'accueil). Elle s'ouvre quand le jeu peut être en retard : **nouvelle version** en ligne (elle remplace le rechargement silencieux d'avant) ; **retour dans le jeu après plus de 5 minutes ailleurs** (téléphone verrouillé, autre appli) ; **connexion revenue après une coupure de plus d'1 minute** ; **partie jouée sur un autre appareil** (« Ta collection a changé ailleurs », tout de suite, même en combat). Jamais au milieu d'un combat en ligne : elle attend le retour au menu ; un combat contre l'ordinateur en cours est annulé (ni gagné ni perdu), comme pour une mise à jour. Si plusieurs raisons arrivent, la plus importante est affichée (autre appareil, puis version, connexion, absence). Chiffres `RAFRAICHIR` (config) ; `src/page/rafraichir.ts` (testé).
- Mise à jour du soir (01/12/2026, demande de Corentin) : deux versions du jeu. La **version de test** (https://bailetco.github.io/wrestling-battle-card/test/) est mise à jour à chaque fusion sur main ; elle est réservée au compte administrateur (les autres voient « Version de test réservée » et un bouton « Aller au jeu », sans que le jeu démarre), n'a pas de copie hors ligne à elle et ne met jamais en relation avec les vrais joueurs (« Trouver un adversaire » mène directement à l'ordinateur). L'administrateur partage sa sauvegarde entre les deux versions. Dans le tableau de bord de la version de test, **« Valider cette version »** note son numéro dans Firebase (publication/etat, écrit seulement par l'administrateur). Chaque soir à **20 h (heure de Paris)**, GitHub publie pour tout le monde la dernière version validée (jeu, et serveur s'il a changé) ; rien de validé = rien ne change. **« Publier maintenant »** valide et publie tout de suite (corrections urgentes), grâce au jeton GitHub JETON_PUBLICATION (firebase/LISEZ-MOI.md). La sauvegarde de la version normale garde telles quelles les informations qu'elle ne connaît pas (ajoutées par la version de test). Choix de la version publiée : scripts/decider-publication.sh.
- Mode développeur (26/11/2026) : les outils de test (médailles, $, boosters et doubles de test, toutes les cartes, Cocoach de test, passer une étape ou un palier) ne sont visibles qu'en ajoutant `?dev` à l'adresse du jeu, une fois (le téléphone s'en souvient) ; `?nodev` les retire. Sans mode développeur, une collection « tout débloqué » est désactivée. **Depuis la 0.37.1 (29/11/2026), réservé au compte administrateur** : il faut être connecté au compte de Corentin (e-mail vérifié ; seule une empreinte de l'adresse est dans le code, `src/page/dev.ts`), puis ajouter `?dev` ; un ancien `?dev` gardé sur un téléphone ne suffit plus. Le profil affiche « Compte administrateur » et l'état des outils de test. Limite : contrôle fait dans le téléphone (pas une protection contre un tricheur qui modifie le jeu chez lui).
- Essai réel du combat entre amis : fiche `ESSAI_ENTRE_AMIS.md` (deux téléphones, environ 20 minutes).

## 6. Feuille de route

1. Moteur de règles du combat (sans graphisme), testé.
2. Premier combat jouable dans le navigateur, contre l'ordinateur.
3. Cartes et interface style manga : 15 lutteurs (3 styles par nation), portraits provisoires, cadres de rareté.
4. Collection, niveau « fort » de l'ordinateur et rééquilibrage des lutteurs.
5. Combat entre amis en ligne.
6. Mise en ligne, tests avec la communauté et équilibrage.
7. Comptes joueurs et sauvegarde de la collection.
8. Monétisation et application mobile.

## 7. Modèle économique

- **Économie resserrée (0.54.0, 30/11/2026, recommandations de l'audit choisies par Corentin)** : ces chiffres remplacent ceux écrits ailleurs dans ce cahier. Booster classique **15 pièces** (avant 10). Les 3 quêtes du jour : **1 booster rare**, et **1 booster épique la 1re fois de la semaine** (avant : épique chaque jour). Légendaire par les fragments : **20 fragments** (avant 10) ; carte du boss en Carrière et en revanche : **1 chance sur 5** (avant 1 sur 3). Légendaire → Champion du Monde : **3 exemplaires** (avant 2). Mon Club : **1 niveau toutes les 10 médailles** (niveau 10, et la saison sportive, à 100 médailles ; avant 55). Pass : **35 points par palier** (avant 25), achat **1 000 pièces** (avant 500). Fin de saison sportive : **2 cartes Champion du Monde, 5 les saisons des Jeux** (avant 5, et 10 aux JO). Carte Personnage : **+1 exemplaire avec la quête de la semaine une fois Champion du Monde** (ses étoiles) ; les « 2 exemplaires à la 1re nation » de la 0.54.0 sont remplacés le 30/11/2026 par « Champion du Monde exactement à la 12e nation » (choix de Corentin). Cocoach **Légendaire joué par l'ordinateur normal** (avant fort ; Champion du Monde reste fort). La saison sportive s'ouvre au **niveau 10 de Mon Club** (tuile à l'étape 24 du mode histoire). Simulation avant/après dans `AUDIT_AVANT_BETA.md`.

- Premiers mois : jeu entièrement gratuit pour tester et recueillir des avis.
- Ensuite, quand il y aura plus de personnages : boosters de cartes payants et améliorations payantes.
- Veiller à ce que le jeu reste équitable pour les joueurs gratuits.

- Choix de Corentin (29/11/2026, micro-entreprise) : vente de pièces (boosters avec chances affichées), pass mensuel (+3 quêtes par jour et des quêtes hebdomadaires avec plus de boosters et de pièces), pubs récompensées (5 par jour au plus, chacune la moitié d'un booster classique : 5 pièces). Ordre : 8a fondations, 8b achat de pièces (Stripe, pages légales), 8c pass mensuel, 8d pubs récompensées, 8e appli Android.
- **Événements cadeau (0.62.0, 01/12/2026, demande de Corentin)** : pendant une durée choisie (24 h par défaut, de 1 à 168 h), tout joueur **connecté à son compte** qui ouvre le jeu reçoit un cadeau, **une seule fois par événement** (crédit `evt-<événement>` du portefeuille en ligne : le serveur refuse le même identifiant deux fois). 11 cadeaux, comme les publications des réseaux : booster classique, rare ou épique ; buff +1, +2 ou +5 % (rangé dans l'inventaire des buffs) ; carte légendaire au hasard ; carte Champion du Monde au hasard (si possible une que le joueur n'a pas) ; des pièces (500 par défaut) ; des jours de Pass Lutteur (3 par défaut) ; **pack mystère** = 1 booster épique + 1 buff +5 % + une **carte spéciale choisie par l'administrateur** à chaque événement (toute carte du jeu, Darius et Cocoach compris ; choix de Corentin). Les boosters et cartes vont dans la boîte à récompenses (« Événement : <titre> »). **Accueil** (0.62.1, demande de Corentin) : bannière compacte **sous le profil du joueur**, affichée **tout le long de l'événement** (image `public/ui/evenements/evenement-<cadeau>.webp`, titre, temps restant, cadeau), les ronds de côté resserrés pour que rien ne se touche ; à droite, le **statut du cadeau** : « Connecte-toi pour l'avoir » (sans compte, ouvre la connexion), « ⏳ Chargement… » (demandé au serveur, pas encore arrivé) ; tant qu'il s'affiche, le jeu **réessaie tout seul** (10 s, 20 s, 30 s… puis chaque minute) en relisant toujours le portefeuille, même quand le serveur répond « déjà donné » ; dès le 3e essai, le statut devient un bouton « ⏳ Chargement… Réessayer » (04/12/2026 : avant, il fallait recharger le jeu), « 🎁 À récupérer » (dans la boîte à récompenses, mène à « Récompenses à ouvrir »), « ✓ Déjà récupéré » (ouvert, ou pièces et jours de pass ajoutés directement). Dans « Récompenses à ouvrir », le cadeau d'un événement s'affiche avec la **bannière de son événement** (source « Événement cadeau »). **Administrateur** : bloc « Événement cadeau » du profil (cadeau, titre, durée, quantité, carte du pack), liste des événements en cours avec « Arrêter ». **Technique** : Firestore `evenements/<id>` lisible par tous, écrit seulement par le serveur ; fonctions `evenement` (administrateur, double vérification) et `reclamer` (compte non anonyme) ; règles dans `functions/src/evenements-regles.ts`.
  - **Cadeaux récupérés, tableau de bord** (03/12/2026, demande de Corentin) : bloc « 🎁 Cadeaux d'événement récupérés » du tableau de bord de l'administrateur. Pour chaque événement déjà commencé (calendrier de l'Avent compris), le plus récent en haut : titre, cadeau, dates (heure de Paris), « en cours » ou « arrêté », et le **nombre de joueurs qui ont reçu le cadeau** ; bouton **« Voir les pseudos »** qui dévoile la liste (ordre alphabétique, pseudo du compte). Rappel : seul un joueur **connecté à son compte qui ouvre le jeu pendant l'événement** reçoit le cadeau ; s'il ne vient pas pendant ce temps (ex. événement d'1 h), il ne le reçoit pas, même plus tard. Technique : action « bilan » de la fonction `evenement` (administrateur, double vérification) qui compte les crédits `evt-<id>` des portefeuilles et lit les pseudos dans `comptes/` ; calcul dans `bilanEvenements` (`functions/src/evenements-regles.ts`).
- **Calendrier de l'Avent (0.63.0, 01/12/2026, demande de Corentin)** : 24 événements cadeau **programmés dans le code** (`CALENDRIER_AVENT`, `functions/src/evenements-regles.ts`), synchronisés avec les 24 publications « Avent · Cadeau du jour » des réseaux. Chaque jour du 1er au 24 décembre 2026, ouverture à **6 h heure de Paris** (1 h à Saint-Barth ; corrigé par Corentin le 01/12), durée 24 h, identifiants `avent-2026-12-JJ-n`. **Jours spéciaux** 5, 12, 19 et 24 : plusieurs événements le même jour (un par cadeau). Pièces : 100 ou 250 par jour, **500 seulement le 24**, 2 500 au total (choix de Corentin). Le 24 : pack mystère avec la carte **Cocoach** (4 étoiles), carte Champion du Monde et 500 pièces. Aucun réglage à faire par l'administrateur ; « Arrêter » fonctionne aussi sur un jour programmé. Quand plusieurs cadeaux sont actifs, la bannière de l'accueil affiche « N cadeaux offerts » avec un statut commun. **Changement de jour** (Corentin, 02/12/2026) : le cadeau reçu la veille ne compte jamais pour celui du jour (chaque jour a son identifiant) ; à 6 h, la bannière passe au cadeau du jour et le demande aussitôt au serveur, même hors de l'accueil ; au retour sur le jeu après une mise en veille du téléphone, la bannière et le cadeau sont relus tout de suite ; une demande restée sans réponse est refaite au bout de 2 minutes.
- **Étape 8b, paiement par carte (0.40.0, 29/11/2026)** : Stripe Checkout (carte, Apple Pay, Google Pay ; le jeu ne voit jamais la carte). Paquets de pièces (choix de Corentin, 100 pièces = 1 €, bonus sur les gros paquets) : 100 pièces 0,99 € · 550 pièces 4,99 € (+10 %) · 1 200 pièces 9,99 € (+20 %) · 2 600 pièces 19,99 € (+30 %) ; Pass Lutteur 4,99 €, valable jusqu'à la fin de la saison (minuit, heure de Paris, le 1er du mois suivant). **Les prix sont décidés par le serveur** (`functions/src/regles.ts`, `PRODUITS`, repris dans `config.ts` pour l'affichage). Compte obligatoire pour acheter (sinon proposition d'en créer un). Fenêtre d'achat avec deux cases obligatoires : livraison immédiate et renonciation au droit de rétractation (contenu numérique, art. L221-28 13°), et « 18 ans ou accord d'un parent ». Le serveur prépare la page de paiement (`creerPaiement`) ; Stripe confirme au serveur (`stripeWebhook`, message signé), qui note le paiement (`paiements/<session>`, une seule fois) et crédite le portefeuille ; retour au jeu `?paiement=ok` (le portefeuille est relu plusieurs fois) ou `?paiement=annule`. Boutique : rubrique « Pièces » avec les 4 paquets ; pass : bouton « Acheter · 4,99 € ». Écran `#legal` (« Plus » et fenêtre d'achat) : mentions légales et conditions générales de vente, avec des informations à compléter par Corentin (SIRET, adresse, TVA, médiateur) avant les vrais paiements. Mode test de Stripe d'abord ; réglages dans `firebase/LISEZ-MOI.md`.
- **Achat test réussi et fenêtre d'achat (0.48.2, 30/11/2026)** : paiement test Stripe validé par Corentin (pièces reçues). Après un achat en euros, quand le serveur l'a crédité, fenêtre « ACHAT RÉUSSI ! » : icône du produit qui rayonne, pluie de pièces, compteur qui défile de l'ancien au nouveau solde (environ 1,5 s), résumé (produit, prix, bonus offert, nouveau solde ; pass : « activé jusqu'au … » et bouton « Voir mon pass ») ; en fermant, le compteur de pièces de l'accueil fait un saut doré. Les cadeaux (admin, clans) gardent la petite annonce. Un crédit est un achat si son motif est « Achat : <produit> ».
- **Étape 8c, Pass Lutteur (0.39.0, 29/11/2026, fait avant 8b à la demande de Corentin)** : une saison par mois calendaire (compte à rebours jusqu'à la fin du mois, tout repart de zéro au 1er). Points de pass pour **tous les joueurs** : victoire +3, défaite +1, quête du jour réussie +5. 30 paliers de 25 points. Rangée **gratuite** (récompense tous les 3 paliers : pièces, boosters, booster rare au 15, booster épique au 30) et rangée du **pass** (une récompense à chaque palier, surtout des boosters : 250 pièces au total depuis le rééquilibrage du 29/11/2026, pour qu'un pass payé 500 pièces ne rapporte pas plus de pièces qu'il n'en coûte ; 2 boosters épiques + 20 pièces au palier 30), prises à la main (« Prendre », « Tout prendre ») et rangées dans « Récompenses à ouvrir ». Avec le pass (4,99 €, `passJusqua` du portefeuille) : rattrapage des paliers déjà atteints, **3 quêtes du jour du pass** (tirées comme les quêtes du jour, différentes d'elles, +10 points) et **3 quêtes de la semaine** (gagner 15 combats, marquer 150 points, ouvrir 5 boosters ; +30 points ; nouvelles chaque lundi). Sans le pass, ces quêtes sont visibles mais verrouillées. Accueil : icône du pass à côté de la bannière du joueur, avec le palier et une pastille des récompenses à prendre. Écran `#pass` : bannière, palier et barre, bouton « Débloquer · 4,99 € » (fenêtre de présentation ; le paiement arrive avec l'étape 8b, en attendant l'administrateur offre des jours de pass), onglets « Récompenses » et « Quêtes du pass ». Achat possible aussi avec des **pièces** : 500 pièces (taux de Corentin : 100 pièces = 1 €, comme les futurs paquets de pièces), valable jusqu'à la fin de la saison en cours (`pass.achete`), deux boutons dans la fenêtre « Débloquer ». Icône du pass **bronze** tant que le pass n'est pas actif, **dorée** quand il l'est. Chiffres dans `config.ts` (`pass`).
- **Étape 8a, fondations (0.38.0, 29/11/2026)** : portefeuille en ligne `portefeuilles/<joueur>` écrit seulement par le serveur (Cloud Functions, région europe-west1, mises en ligne par GitHub avec les règles Firestore : voir `firebase/LISEZ-MOI.md`). Le jeu le lit à chaque passage par l'accueil et le profil (au plus une fois par minute), ajoute chaque crédit une seule fois (pièces) et recopie la fin du pass ; une bulle annonce « 🎁 Tu as reçu … » avec le motif. Le profil affiche « Pass mensuel actif jusqu'au … » (sans effet sur les quêtes avant l'étape 8c). Fonction `crediter`, réservée à l'administrateur : formulaire « Créditer un joueur » dans son profil (e-mail du joueur, pièces de 0 à 100 000, jours de pass de 0 à 366, motif obligatoire) ; sert aux tests avant les vrais paiements, au dépannage et aux cadeaux. Limite : la collection reste gérée dans le téléphone (un tricheur peut modifier la sienne) ; les achats, eux, ne peuvent être créés que par le serveur.

## 8. Points ouverts

- **Audit avant la bêta (30/11/2026)** : sécurité, bugs, textes, progression des joueurs et corrections proposées dans `AUDIT_AVANT_BETA.md` ; suivi des décisions dans `A_FAIRE.md`.
- **Audit du 1er/12/2026 (version 0.64.1, corrections de sécurité)** : rapport complet (sécurité, logique, simulations de joueurs, gameplay et design) remis à Corentin. Corrigé en 0.64.1 : (1) combat en ligne : tout ce que publie l'autre téléphone est vérifié champ par champ (`lirePresence`, enligne.ts) et le niveau de compte n'est affiché que s'il est un nombre entier ; avant, un téléphone modifié pouvait faire exécuter du code chez son adversaire et lire sa connexion ; (2) « Remettre la collection à zéro » : vraie fenêtre, « Annuler » en premier, « Tout effacer » actif seulement après 3 s (avant, deux appuis rapides effaçaient tout) ; **bouton retiré le 02/12/2026 (Corentin) : il ne sert plus** ; (3) fenêtre « Quitter le combat ? » : la fenêtre en cours (Vision de jeu, Pile ou face) est seulement cachée puis réaffichée avec « Continuer le combat » (avant, le combat restait bloqué) ; (4) deux onglets du jeu ouverts : dès que l'autre enregistre, celui-ci n'enregistre plus et affiche « Jeu ouvert ailleurs » avec « Reprendre ici » (rechargement) ; (5) date du téléphone reculée : pas de nouvelle récompense quotidienne (seulement un jour après le dernier réclamé) et les quêtes du jour en cours sont gardées ; (6) classement en ligne : la ligne ne se crée que pour le mois en cours (UTC) ; palmarès : la progression personnage ne descend jamais, 40 au plus à la création, puis +1 par minute au plus. Restent à traiter (proposés) : abandon et forfait en ligne, écran de fin en ligne, mise à jour pendant un tournoi, hasard du Championnat gardé par le serveur, puissance des pôles annoncée par le téléphone, paiements de test fermés côté serveur et clé Stripe, protection générale du navigateur (CSP), équilibre (« toujours Contre », prix du Champion, grosses prises) et premier contact.
- **Page « Confidentialité » réécrite (0.139.1, 24/12/2026, Corentin : « La page seulement »)** : l'essentiel en 5 points, puis 10 parties à déplier : ce qui part tout seul, ce que tu choisis d'envoyer, ce que les autres voient, les combats en ligne, les entreprises qui reçoivent des données, où et combien de temps, moins de 18 ans, effacer, tes droits, les marques. Textes dans `src/page/confidentialite.ts` ; un test échoue si le jeu appelle un service qui n'y est pas nommé, ou si une suppression change. Ce n'est pas un avis juridique : la raison légale de chaque collecte sera ajoutée avec le professionnel, avant le lancement officiel.
- **Visites (0.65.3, 02/12/2026, demande de Corentin)** : mesure d'audience anonyme pour l'administrateur, pour tous les visiteurs, avec ou sans compte (choix de Corentin : sans demander l'accord, comme le permet la CNIL pour une mesure d'audience strictement anonyme ; mention dans « Confidentialité »). Chaque navigateur reçoit un numéro tiré au hasard (20 caractères, gardé dans le navigateur, relié à rien d'autre). À la première ouverture du jeu de la journée (jour UTC), il crée `visites/<jour>/appareils/<numéro>` (`premiere` : première visite de cet appareil) et, la toute première fois, `appareils/<numéro>`. Règles Firestore : création seulement, le jour même, sans connexion ; ni modification ni effacement ; lecture par un administrateur seulement. Tableau de bord, bloc « Visites » : appareils depuis le début, aujourd'hui et hier (dont nouveaux), 7 et 30 jours, barres des 14 derniers jours (nouveaux en orange). Limites : un même joueur sur deux appareils compte deux fois ; vider le navigateur ou la navigation privée font un « nouveau » ; quelqu'un de malveillant pourrait gonfler un peu les chiffres. Fiches à effacer après 13 mois (à faire : nettoyage automatique). **Joueurs en ligne** (même version, demande de Corentin) : tant que le jeu est ouvert et affiché, l'appareil réécrit toutes les 2 minutes `presences/<numéro>` (`vu` = heure du serveur, `combat` = en combat en ligne, classé ou entre amis) ; règles : sans connexion, une fois par minute au plus, champs fixes, lecture administrateur seulement. Tableau de bord, bloc « En ligne maintenant » : joueurs actifs ces 5 dernières minutes (`REGLES.presence`), dont en combat en ligne, avec « Actualiser ».
- **Séries de cartes et style Noël (décisions de Corentin, 02/12/2026, à développer)** :
  - **Maquette validée** (`direction-artistique/noel/`, icônes dans `public/ui/noel/`) : mise en page « façon Pokémon » (placement), style du jeu : badge du type de carte (famille spéciale) en haut à gauche, nom, puissance ⚡ à droite ; illustration cadrée (pleine carte en Légendaire et Champion du Monde, nom translucide) avec la catégorie de poids ; bande nation · style ; stats Force, Récup., Endurance (en or dans le quart supérieur des 120 lutteurs : Force ≥ 210, Récup. ≥ 49 %, Endurance ≥ 62) ; 4 actions, coût aligné sous l'Endurance ; spéciale ★ ; crédit, symbole et n° de série, symbole de rareté. Cadres : commune bronze sombre, rare argent vif, épique vert métal + reflet holo, légendaire or, Champion or rayé + reflet arc-en-ciel.
  - **Style Noël** : neige en 2 couches animées (`neige-fond.webp`, `neige-devant.webp`, fond noir superposé en mode éclaircir) et badge du père Noël lutteur au centre des actions. Il s'applique à **n'importe quelle carte choisie par le joueur**. Obtention : **cadeau d'événement** (créé par l'administrateur ou programmé en code), **quêtes de l'événement**, et **boutique** seulement si l'administrateur l'active (sinon absent de la boutique).
  - **Collection en séries** : onglets en haut de la Collection, une série par onglet (symbole, numérotation, progression). Ordre des onglets, du plus récent au plus ancien (Corentin, 03/12/2026) : Classique, Noël, Mon lutteur, Créateurs, Série de base ; la Collection s'ouvre sur la collection de l'événement en cours (Noël jusqu'au 24 décembre), sinon sur le premier onglet. **Série de base au modèle classique** (Corentin, 03/12/2026) : les 24 épiques et 12 légendaires de la série de base prennent le modèle classique partout (logo WBC, « Classic Collection ») en gardant leur illustration ; elles sont rangées dans l'onglet Classique (groupe « Série de base », numéros 019 à 114, total /114) et ne sont plus dans l'onglet Série de base (/398). Elles restent des cartes de la série de base pour le reste (boosters, fusion). Les cartes au modèle classique gardent toujours leur habillage : le style Noël ne s'y pose pas, et un style déjà posé sur l'une d'elles revient dans le stock du joueur. Série de base : un numéro par illustration (120 lutteurs × 5 raretés = **/600**), ordre nation, puis lutteur, puis rareté. Série Noël : **numérotation à part** (❄ 001, 002…), dans l'ordre des cartes ajoutées par le créateur. Une carte habillée d'un style reste dans sa série (affichée habillée) et apparaît aussi **à la fin de la série du style**, parmi les « cartes habillées ». Une carte ne peut pas recevoir le style de sa propre série (déjà appliqué).
  - **Catégories de poids** (lutte libre, catégories olympiques 57, 65, 74, 86, 125 kg ; 2 lutteurs par catégorie et par nation, d'après le gabarit visible sur les illustrations) : affichées sur **toutes les cartes** (fiche détaillée, et nouvelle mise en page). Liste proposée : `direction-artistique/noel/poids-illustrations.txt`, à valider par Corentin.
  - **Séries prévues** (Corentin, 02/12/2026) : **Base** (120 lutteurs × 5 raretés, /600) ; **Personnage** (la carte Personnage a sa propre série ; bientôt une 2e carte Personnage possible) ; **Créateurs** (les cartes créateurs actuelles) ; **Noël** (❄) : **versions Noël des cartes créateurs**, **24 cartes**, nouvelles illustrations de Noël à faire créer. Les 6 créateurs actuels (Cocoach, Quentin, Malik, Resul, Tengiz, Christophe) en Champion du Monde (1 illustration chacun) ; les 18 ajoutés ensuite en Légendaire, avec une 2e illustration Champion débloquée par la fusion : 6 + 18 × 2 = **42 numéros** (❄ 001/042), dans l'ordre d'ajout choisi par Corentin. **Statistiques et actions des cartes Noël** (Corentin, 02/12/2026) : chaque carte prend celles d'une vraie carte de sa rareté (`modele` dans `SERIE_NOEL` : un Champion du Monde de nation pour une carte Champion, un lutteur Légendaire pour une carte Légendaire), un modèle différent par carte pour varier les styles (actions en double permises dans la série, jamais dans une même famille, Corentin, 04/12/2026 ; les 12 Légendaires étant tous pris par les séries Noël et Classique, StickiFlo partage le modèle géorgien de la carte classique de Sofiane, seule exception) : Cocoach (sa carte secrète), Quentin (Kirghizistan, rapide et explosif), Malik (Kazakhstan, défenseur), Resul (Russie, pression), Tengiz (Géorgie, suplex), Christophe (Afrique, puissant), Sofiane (Légendaire d'Azerbaïdjan, attaques aux jambes), TEAM WARRIOR (Légendaire du Japon, ceinture et relances), Coach David (Légendaire d'Ouzbékistan, feintes et bras roulés). Le joueur règle ensuite ses actions. **Familles de la série Noël** (Corentin, 02/12/2026) : un 2e critère à côté de la nation (la nation affichée reste le pays), chacune avec son type d'attaque spéciale : **Bleu** = les 6 créateurs d'origine → Défense ; **Rouge** (8 décembre) → Attaque ; **WBC game** (15 décembre) → Feinte ; **Noël** (22 décembre) → Contre (`FAMILLES_NOEL`, `familleNoel` sur la carte, pastille « ❄ Rouge · +3 % », de la couleur de sa famille : Bleu en bleu, Rouge en rouge, WBC game en or (texte foncé), Noël en vert sapin, `couleurs` dans `FAMILLES_NOEL`). Les statistiques et actions restent celles du modèle (chaque deck de départ contient une action de la spéciale). À clarifier plus tard : une famille Noël débloque, dans un club ou un pôle, le même bonus qu'une nation (deux critères par carte, comme les types Pokémon). **Bonus de la série Noël** (Corentin, 02/12/2026) : toutes ses cartes ont **+3 %** d'endurance, de force et de récupération (`BONUS_SERIE_NOEL`), partout, en ligne aussi, en plus des buffs (hors de leur plafond), inclus dans leurs statistiques et signalé par une pastille « ❄ +3 % » sur la carte. **Améliorer avec des pièces** (Corentin, 02/12/2026), en plus de la fusion avec des doubles (les cartes Noël apparaissent aussi dans Fusion) : une Légendaire de la série Noël devient Champion du Monde pour **3 000 pièces** ; un Champion du Monde de la série Noël gagne une étoile (−1 au coût d'une action) pour **500, 1 000 puis 1 500 pièces** (1re, 2e, 3e étoile de la même action). Toute l'année (`AMELIORATION_NOEL`), depuis l'onglet ❄ Noël (« Améliorer avec des pièces »), confirmation en deux temps. **Les 18 nouveaux créateurs** (Corentin, 02/12/2026) : 3 groupes de 6, un thème de maillot de lutte par groupe sur l'illustration de Noël, **dévoilés un groupe par semaine** (visibles dans la Collection et gagnables dès ce jour-là ; avant, comptés dans « cartes à venir ») : **maillot rouge le mardi 8 décembre**, **maillot aux couleurs du jeu WBC le mardi 15**, **maillot de Noël le mardi 22** (début de chaque semaine de l'événement, comme les quêtes) (`GROUPES_NOEL` dans config.ts ; chaque carte du groupe porte `groupe`). **Thème de carte par groupe** (Corentin, 03/12/2026) : les lutteurs d'un même maillot partagent le même décor, chacun avec sa propre scène (champ `theme` de `GROUPES_NOEL`, repris dans `direction-artistique/noel/PROMPTS_CREATEURS_NOEL.md`) : **Rouge** = la lutte sur sable à La Réunion 🇷🇪 (plage, cocotiers décorés, lagon ; variante : plateforme flottante, attaque double jambes qui projette l'adversaire dans l'eau ; Sofiane refait dans ce thème le 03/12/2026 (double jambe sur la plateforme, victoire sur la plage), prompt `direction-artistique/createurs/SOFIANE.md`) ; **WBC game** = le marché de Noël WBC (chaque lutteur tient le stand d'un sponsor ou partenaire, autres stands à gauche, au fond à gauche une patinoire au logo WBC usé où des lutteurs maladroits tombent ; logo du partenaire sur son stand avec son accord ; en Champion du Monde, la foule s'arrache ses articles, lui tout sourire ; partenaires choisis carte par carte) ; **Noël** = la forêt du bûcheron de StickiFlo (sapin géant abattu, cadeaux, traîneau du père Noël ; une carte montre son lutteur dans le traîneau). Le groupe bleu, déjà publié, garde ses illustrations.   **Quatre catégories de créateurs** (Corentin, 02/12/2026), à préciser à chaque nouvelle carte : **coach renommé** (ex. **Coach David**, code COACHDAVILUTTE, France 🇫🇷, cartes faites le 02/12/2026 : carte créateur et carte Noël Légendaire ❄ 011/042 puis Champion ❄ 012/042, groupe maillot rouge du mardi 8 décembre ; code et carte créateur, collection d'événement, mention « Coach » ; prompts : `direction-artistique/createurs/COACH_DAVID.md`) ; l'onglet Créateurs de la Collection range les cartes par famille : Créateurs, Teams, Coachs renommés ; **club / équipe** (ex. **TEAM WARRIOR**, club CLOD 974 de La Réunion, cartes faites le 02/12/2026 : carte créateur `createur-teamwarrior` (code TEAMWARRIOR, fiche Firebase à créer) et carte Noël `noel-teamwarrior`, Légendaire ❄ 009/042 puis Champion ❄ 010/042, « Noël sous les cocotiers », groupe maillot rouge du mardi 8 décembre ; nation **Réunion 🇷🇪** (nation d'affichage des créateurs, `NATIONS_CREATEURS` : écrite sur la carte, « Team · Réunion 🇷🇪 » ; statistiques et actions du Champion d'Europe ; pas dans les filtres de la Collection, aucun lutteur de la série de base n'en est ; la fiche Firebase peut écrire `nation: reunion`, reconnue grâce à `NATION_DE_JEU`) ; code et carte créateur comme un créateur de contenu, peut entrer dans une collection d'événement, mention « Team » ; prompts : `direction-artistique/createurs/TEAM_WARRIOR.md`) ; **créateur de contenu** (code et carte créateur ; peut aussi entrer dans une collection d'événement ; mention « Créateur » sur la carte) et **lutteur connu** (seulement ajouté à une collection d'événement, sans code ni carte créateur ; mention « Lutteur » ou « Légende de la lutte », choisie pour chacun ; `categorie` et `mention` dans `SERIE_NOEL`). 1er du groupe maillot rouge : **Sofiane**, lutteur connu, mention « Lutteur » (Europe, accord donné) : carte de Noël Légendaire (❄ 007/042) et Champion du Monde (❄ 008/042), illustrations de Corentin (`public/createurs/sofiane/noel/`, dessinées par ChatGPT à partir de ses photos, qui ne sont pas dans le dépôt), dévoilée le 8 décembre. **Jo**, lutteuse connue, mention « Lutteuse · France 🇫🇷 » (Corentin, 03/12/2026) : groupe maillot rouge, carte de Noël Légendaire (en garde dans un cercle tracé dans le sable) puis Champion du Monde (victoire, médaille d'or, sur la plateforme de lutte flottante du lagon, l'adversaire à l'eau), dans le décor du groupe rouge, **la lutte sur sable à La Réunion** ; statistiques du Légendaire des États-Unis (pression, double jambe), style écrit « Lutteuse de pression » (raccourci le 03/12/2026 pour tenir sur la carte) ; illustrations de Corentin (ChatGPT), `public/createurs/jo/noel/`, dévoilée le 8 décembre. **Rifat**, jeune lutteur, mention « Lutteur · France 🇫🇷 » (Corentin, 03/12/2026, accord de ses parents) : groupe maillot rouge, carte de Noël Légendaire (il soulève son adversaire en ceinture sur le sable) puis Champion du Monde (médaille d'or, bras levés devant la foule au coucher du soleil), décor de La Réunion ; statistiques d'un Légendaire d'Europe (feintes et ceintures ; style écrit « Technicien des ceintures », plus court pour tenir sur la carte) ; illustrations de Corentin (ChatGPT), `public/createurs/rifat/noel/`, dévoilée le 8 décembre. **Améline**, lutteuse, mention « Lutteuse · France 🇫🇷 » (Corentin, 03/12/2026) : groupe maillot rouge, carte de Noël Légendaire (attaque simple jambe dans les vagues) puis Champion du Monde (médaille d'or, main sur le cœur, feu d'artifice sur le lagon), décor de La Réunion ; statistiques du Légendaire du Kirghizistan, style écrit au féminin « Lutteuse rapide et explosive » (mêmes actions que la carte de Quentin, chiffres différents : Corentin accepte que deux cartes Noël aient les mêmes actions, jamais le même modèle) ; illustrations de Corentin (ChatGPT), `public/createurs/ameline/noel/`, dévoilée le 8 décembre. 1er du groupe maillot de Noël : **StickiFlo**, lutteur connu, mention « Lutteur », nation affichée **Pôle Nord 🎅🏻** (`NATIONS_CREATEURS`, nation de jeu Europe), « le bûcheron fou » (accord donné, Corentin, 03/12/2026) : carte de Noël Légendaire (❄ 019/042, il abat le plus grand sapin de la forêt devant les créateurs, Cocoach mort de rire) et Champion du Monde (❄ 020/042, tous assis sur le tronc ouvrent les cadeaux), statistiques et actions du Légendaire de Géorgie (poids lourd, suplex), illustrations `public/createurs/stickiflo/noel/`, prompts `direction-artistique/createurs/STICKIFLO.md`, dévoilée le 22 décembre. Obtention des cartes de la série Noël : cadeau d'événement, quêtes de l'événement, boutique en pièces, **booster du 24 décembre**, et **les boosters ordinaires** (Corentin, 02/12/2026) : du 1er au **31 décembre** inclus, chaque booster classique, rare ou épique a **1 %, 3 % ou 5 %** de chances (une fois par booster, pas par carte) qu'une de ses cartes soit remplacée par une carte Noël dévoilée, en priorité une que le joueur n'a pas ; elle s'ouvre en dernier (`EVENEMENT_NOEL.dansBoosters`). Ces chances sont écrites sous « Chances d'obtention » dans la boutique, et Darius l'annonce. **Cadre des Champions du Monde de la série Noël** (Corentin, 02/12/2026) : **rouge sang, noir mat, or étincelant** (fond noir mat, bandes rouge sang et or, lueur et étincelles dorées), différent du cadre or rayé des Champions de la série de base (maquette : `direction-artistique/noel/maquette-champion-noel.png`).
  - **Étape 1 faite (données, sans affichage)** : `src/page/series.ts` (série d'une carte, numéro de série, poids, styles du joueur : stock à poser et styles posés, pose une seule fois, jamais le style de sa propre série) ; `CATEGORIES_POIDS`, `POIDS_LUTTEURS`, `SERIE_NOEL`, `TAILLE_SERIE_NOEL` dans config.ts ; sauvegarde `stylesSerie`. **Numérotation de la série de base** : un numéro par illustration qui existe vraiment (une carte commence à sa rareté de départ : une Rare n'a pas d'illustration Commune) : 120 lutteurs = **480** illustrations, puis les 12 Champions du Monde et les cartes à part (Darius, Cocoach) : **/494** au lieu des /600 annoncés. Prompts des illustrations Noël des créateurs : `direction-artistique/noel/PROMPTS_CREATEURS_NOEL.md`.
  - **Étape 2 faite (affichage)** : face de carte « séries » (`src/page/carte-serie.ts`, styles `.cs-*`) pour les cartes de la série Noël et les cartes habillées d'un style ; les autres cartes gardent leur face actuelle. Pleine carte en Légendaire et Champion du Monde ; cadre rouge sang, noir mat, or pour les Champions de la série Noël ; style Noël = 2 couches de neige animées (arrêtées si le téléphone demande moins d'animations) et badge du père Noël. Cartes de la série Noël dans le moteur (`CARTES_NOEL` : statistiques et actions du Champion du Monde de la nation du créateur, celles de la carte secrète pour Cocoach ; illustrations `public/createurs/<nom>/noel/`, portraits découpés dans la carte). Collection : onglets de séries en haut (Série de base avec illustrations obtenues /494, Mon lutteur, Créateurs, ❄ Noël /042) ; onglet Noël : ses cartes, une case « cartes à venir », le bandeau « styles Noël à poser » avec « Habiller une carte » (fenêtre de choix, 2e appui pour confirmer, pose définitive) et la section « Cartes habillées ». Mode développeur : bouton « +1 style Noël et les cartes Noël (test) ».
  - **Étape 3 faite (obtention, Corentin, 02/12/2026)** : événement de Noël du **1er au 24 décembre** (`EVENEMENT_NOEL` dans config.ts, logique `src/page/noel.ts`). **Une quête de Noël par semaine** (récompenses revues par Corentin le 02/12/2026) : 1–7 déc. « Gagne 10 combats » → 1 carte Noël, 1 style Noël, 200 pièces ; 8–14 « Ouvre 6 boosters » → 1 booster de Noël, 200 pièces ; 15–21 « Gagne 5 combats en ligne » → 1 style Noël, 2 boosters épiques, 300 pièces ; 22–24 « Gagne 6 combats » → 1 carte Noël, 2 styles Noël, 1 booster de Noël. Récompense une seule fois, montrée dans l'onglet ❄ Noël de la Collection (objectif, jauge, date de fin, récompense). **Booster de Noël** : **3 cartes de la série Noël**, différentes, en priorité celles que le joueur n'a pas encore. Il s'ouvre dans **son propre sachet** rouge et or (`ui/boosters/noel.webp`, illustration de Corentin du 03/12/2026, même gabarit que les sachets de la boutique), « NOËL » écrit par le jeu dans la bande. **Carte de la série Noël gagnée** : au hasard, si possible une que le joueur n'a pas encore. **Boutique de Noël en pièces** : style Noël **500 pièces**, carte de la série Noël **1 500 pièces**, **booster de Noël 10 000 pièces, un par jour** (Corentin, 03/12/2026 : très cher exprès, pour que les cartes Noël se gagnent surtout en jouant), visible seulement pendant l'événement **et** si l'administrateur l'a ouverte (tableau de bord, bloc « Boutique de Noël », réglage serveur `reglages/noel`, lu par tous, changé par l'administrateur seulement) ; quand elle est ouverte, elle apparaît **en premier** dans la Boutique, avant l'Offre du jour (Corentin, 02/12/2026 : les boutiques d'événement passent en premier). **Style d'événement posé** (Corentin, 02/12/2026) : poser un style d'événement le **consomme** (pour une autre carte, il faut en gagner un autre) ; la carte le garde pour toujours, et il devient **un de ses styles** : dans sa fiche, « ❄ Noël » à côté de ses styles de Champion du Monde débloqués (Ceinture, Or massif…), ou « Sans style » pour une carte pas encore Champion ; choisir un style de Champion range le style Noël, « ❄ Noël » le remet (`ranges` dans `stylesSerie`). Un style habille la carte sans remplacer son **illustration** : le joueur garde le choix de l'illustration (une par rareté atteinte) avec un style posé (Corentin, 02/12/2026). **Équiper le style Noël depuis la fiche d'une carte** (Corentin, 02/12/2026) : quand le joueur a un style Noël à poser, la fiche de chaque carte qui peut le recevoir affiche « ❄ Équiper le style Noël » (deux appuis : c'est pour toujours) ; une carte habillée affiche « Style de série · ❄ Noël équipé ». **Code créateur dans la Collection** (Corentin, 02/12/2026) : l'onglet « Créateurs » est toujours visible ; d'abord les cartes créateurs gagnées, puis les créateurs débloqués avec « Relever leurs défis », puis le champ du code créateur (comme dans « Challenge ton Créateur »). **Bouton de la quête de l'événement sur l'accueil** (Corentin, 02/12/2026) : pendant l'événement, un petit bouton rond rouge (flocon au bonnet) sous les Quêtes du jour, avec la progression (« Noël 4/10 », « Noël ✓ » une fois réussie), ouvre l'onglet ❄ Noël de la Collection (adresse `#collection-noel`) ; la colonne de gauche se resserre pour garder 4 boutons sans défilement. **Écran d'annonce de l'événement** (Corentin, 02/12/2026) : montré **une seule fois**, à l'accueil (après la scène d'histoire du moment), aux joueurs qui ont passé la 1re étape et ne sont pas encore allés dans l'onglet ❄ Noël : Darius présente la série Noël, les nouveaux venus de la semaine en Légendaires et la date des suivants, le style Noël, la quête de la semaine et sa récompense, la boutique de Noël si elle est ouverte et le booster du 24 (Cocoach le taquine) ; puis 3 cartes Noël à gagner, la quête de la semaine, « Voir l'événement » (onglet Noël) et « Plus tard ». Illustrations de Corentin (02/12/2026) : fond de l'arène de Noël (`ui/fonds/evenement-noel.webp`), bannière de Darius et Cocoach en tenue de Noël en haut de l'écran (`ui/evenements/annonce-noel.webp`), portraits de Noël des bulles (Darius content et malin, Cocoach arrogant et content : `personnages/darius/noel/`, `cocoach/noel/`) ; Cocoach conclut l'annonce. Prompts : `direction-artistique/noel/PROMPTS_ANNONCE_NOEL.md`. **Cadeaux d'événement** (créés par l'administrateur ou programmés) : « Un style Noël », « Une carte de la série Noël », et le **booster de Noël** (3 cartes de la série Noël), offert le **24 décembre** dans le calendrier de l'Avent. **Toutes les récompenses de Noël** (Corentin, 03/12/2026 : quêtes de Noël, Tournoi de Noël, 24 décembre, événements et Boutique de Noël, y compris une carte Noël seule, les styles Noël et les pièces) s'ouvrent dans ce sachet de Noël ; un booster épique gagné en plus garde son sachet « ÉPIQUE » et s'ouvre après. **Compte Instagram des personnes réelles** (Corentin, 03/12/2026) : chaque carte d'une personne réelle (série Noël, cartes Créateurs) peut avoir un lien vers son compte Instagram, affiché ou non selon son choix. Avec un lien, sa fiche dans la Collection (gagnée ou pas encore) montre un petit bouton « Voir son Instagram » qui ouvre le compte dans un nouvel onglet ; sans lien, pas de bouton. L'administrateur pose, change ou retire le lien d'une carte existante dans le tableau de bord (bloc « Instagram des cartes ») ; seule une adresse `instagram.com/pseudo` (ou `@pseudo`) est acceptée. Réglage serveur `reglages/instagram` (lu par tous, changé par l'administrateur seulement) : les pseudos ne sont jamais écrits dans le dépôt.
  - **Dos de carte et révélation (Corentin, 02/12/2026)** : le **dos de carte est lié à la série** de la carte (série Noël : `public/ui/noel/dos.webp`, cadre or, noir et rouge, tapis enneigé, flocon au bonnet) ; une série sans dos à elle prend le dos habituel (`ui/cadres/dos.webp`) ; une carte habillée d'un style garde le dos de sa série. **Révélation en 2 touches pour toutes les cartes** (booster ou récompense, doubles compris) : la carte arrive de dos (« Touche la carte pour découvrir sa rareté ») ; 1re touche : **lueur de la couleur de sa rareté** derrière le dos (bronze, argent, vert, or, or arc-en-ciel pour le Champion du Monde ; images `public/ui/revelation/lueur-<rareté>.webp` générées par Corentin), la carte tremble (plus fort en Légendaire et Champion, pas en Commune) ; 2e touche : elle se retourne et montre sa face. La pile des cartes restantes montre le dos de la série de chacune. « Tout voir » montre tout d'un coup.
  - **Collection classique (Corentin, 03/12/2026)** : elle remplacera à terme les images de la série de base ; d'abord les 12 vraies personnes de la série Noël, puis les 120 lutteurs nation par nation. Thème : **arène WBC** (tapis bleu, anneau orange, projecteurs, écrans au logo WBC), **maillot WBC** (rouge et or, bleu gardé pour certains), une **pose différente** de la carte Noël, image sur toute la carte ; prompts et suivi : `direction-artistique/classique/PROMPTS_CLASSIQUE.md`. **Étape 1 faite** : les images des 12 personnes, validées (`public/createurs/<nom>/classique/`). **Étape 2 faite (modèle de carte)** : même face de carte que la série Noël (`faceSerie`, option `theme: 'classique'`) avec le **logo WBC rond au centre** à la place du père Noël, « **Classic Collection** », un petit logo WBC devant le numéro (`public/ui/classique/`), **sans neige ni pastille de famille**, et le **cadre Champion doré habituel** ; images classiques dans `ILLUSTRATIONS_CLASSIQUE`. **Étape 3 faite (les cartes entrent dans le jeu)** : 12 cartes `classique-<nom>` (`SERIE_CLASSIQUE`, `CARTES_CLASSIQUE` dans `config.ts`), même nom, rareté et mention que la carte Noël, mais les **chiffres, actions et spéciale d'un autre modèle** (tableau validé : Cocoach = Champion du Japon, Quentin = USA, Malik = Iran, Resul = Azerbaïdjan, Tengiz = Turquie, Christophe = Ouzbékistan ; Sofiane = Géorgie 2, TEAM WARRIOR = Russie pression, Coach David = Afrique 4, Jo = Kazakhstan 2, Rifat = Iran 2, Améline = Turquie 1), **sans le bonus de Noël**. **Numérotation à part** (une par illustration, dans l'ordre de la liste), le **total s'ajuste à chaque carte ajoutée** (aujourd'hui 001/018). Onglet **« Classique »** dans la Collection. **Obtention : toute l'année dans les boosters** classique, rare et épique (**25 %, 50 %, 75 %** par booster depuis le 07/12/2026, avant 20 %, 40 %, 55 % puis 1 %, 3 %, 5 % ; `CHANCES_CLASSIQUE`) ; elle remplace une carte tirée et s'ouvre en dernier (avant une éventuelle carte Noël) ; en priorité une carte que le joueur n'a pas. Une Légendaire devient Champion du Monde par la **fusion ou avec des pièces**, comme Noël (3 000 pièces, puis étoiles 500 / 1 000 / 1 500). Dos de carte habituel. **Les cartes Noël ne changent pas.** **Dévoilement** (Corentin, 04/12/2026) : une carte classique est dévoilée **le même jour que sa carte Noël** (`classiqueDevoilee`) ; avant, elle n'est ni dans l'onglet Classique (case « ★ n cartes à venir », sauf si le joueur l'a déjà) ni dans les boosters.

- Vérifier que le nom Wrestling Battle Card est libre (marque, nom de domaine). Recherche du 29/11/2026 : aucun jeu trouvé sous ce nom exact ; le sigle « WBC » est une marque du World Boxing Council (États-Unis, classes 28 jeux, 35 et 41), d'où le logo écrit en toutes lettres. Registres INPI et EUIPO à consulter, idéalement avec un juriste, avant une promotion payante.
- **Pseudos insultants** (audit S8, 30/11/2026) : refusés à la saisie du pseudo (même filtre de gros mots que le chat et les noms de clan) et par le serveur des clans ; un pseudo venant d'un autre joueur (classements, amis, parrains, adversaire en ligne) qui contient un gros mot s'affiche « Coach ».
- Choix de la langue (traduction du jeu) : reporté (28/11/2026) jusqu'à ce que le jeu soit prêt à être déployé. Plan prêt : anglais d'abord, langue du téléphone détectée + réglage « Langue » sous « Plus » et drapeau sur le premier écran ; lot 1 en 3 étapes (1a système et menus, 1b combat (le récit des tours devient des événements, plus des phrases françaises relues), 1c cartes et le reste), lot 2 tutoriels, règles et quêtes, lot 3 dialogues et nouveautés ; noms des lutteurs inchangés, actions avec leurs noms anglais de la lutte ; traduction faite par Claude sans relecture.
- Dépôt GitHub public : le code est visible de tous. Le passer en privé demanderait un abonnement GitHub payant pour garder GitHub Pages, ou un autre hébergement (Firebase Hosting à l'étape 7).

### Idée mise de côté

- Bonus de collection : posséder toutes les cartes d'une même origine donne un bonus à chaque carte de cette collection.

### Réactions (0.97.0, plan validé par Corentin le 05/12/2026)
- Une réaction = un **visage** (Darius, Cocoach ou JARVIS, images déjà dans le jeu) et une **phrase**. **16 réactions** (`REACTIONS.liste`) : **8 offertes** dès le départ, **8 à gagner** (niveau de compte 5, 10, 15, 20 ; badges « 100 victoires », « Roi du tombé », « Défi du jour », « Fidèle »). Le Profil montre « Mes réactions » (gagnées, et ce qu'il faut pour les autres).
- **En combat** (contre l'ordinateur et en ligne, pas pendant le tutoriel) : lien « 💬 Réagir » sous les actions ; la réaction s'affiche 3 s dans une bulle (à gauche pour moi, à droite pour l'adversaire), une toutes les 3 s au plus. Contre l'ordinateur, il **répond une fois sur deux** (réaction au hasard, 1,5 s après ; sans effet sur le combat). En ligne, la réaction passe par la présence du duel (`rx`). Case **« Couper les réactions »** de l'adversaire (gardée dans la sauvegarde : `reactionsMuettes`).
- **Dans les chats** (général, pôle, amis) : bouton 😀 à côté de « Envoyer ». Le serveur n'accepte que les réactions de la liste (pas de texte libre) ; le message a pour texte la phrase (les anciennes versions l'affichent comme un message). Une réaction de chat **disparaît au bout d'une heure** (le serveur efface aussi celles du chat général). Le délai entre deux messages s'applique. Le serveur ne vérifie pas qu'une réaction a été gagnée (simple cosmétique).
- Chiffres et liste : `REACTIONS` ; règles partagées : `functions/src/reactions-regles.ts` ; jeu : `src/page/reactions.ts`, `src/page/ecrans/reactions-combat.ts`.

### Défi du jour (0.96.0, plan validé par Corentin le 05/12/2026)
- **Un défi par jour** (jours de Paris), le même pour tous, en haut de l'écran **Combat** (après les 3 premiers combats contre l'ordinateur). Darius prête une carte (pas besoin de l'avoir, sans buff ni bonus d'équipe) contre un adversaire, ordinateur normal ou fort, **en combat complet (3 périodes)**, avec une condition : gagner, gagner par tombé, gagner avec N points d'écart, gagner sans perdre une période.
- **Sources mélangées** : un jour sur deux (à partir du 05/12/2026), un défi de la **liste de Claude** (30 défis, `DEFIS_JOUR`, vérifiés par simulation : un bon joueur, joué par l'ordinateur fort, en réussit chacun entre 25 et 65 % du temps ; `npx tsx scripts/defis-du-jour.ts` pour revérifier ou `--chercher` pour en proposer d'autres). Les autres jours, un **défi fabriqué par le jeu** (tiré de la date : une carte rare ou épique contre une carte de rareté égale ou plus basse, ordinateur normal). **Liste épuisée le 03/02/2027** : le compte administrateur voit sur la tuile le nombre de défis restants et la date (« demande une nouvelle liste à Claude » quand elle est vide) ; ensuite, les défis de Claude reviennent en **« Défi du jour – Spécial »** (ordinateur fort, condition un cran plus dure ; tuile rouge, Darius méfiant), en alternance avec ceux du jeu.
- **Récompense** : semaine **6 médailles + 120 pièces** ; week-end **un booster** (épique, rare ou classique selon l'essai) ; pendant l'événement de Noël, **+80 jetons**. **Moins d'essais = plus de récompense, et le premier essai ne compte pas** : 1er et 2e essai 100 %, 3e 75 %, 4e 50 %, puis 25 %. Chaque lancement compte un essai ; un défi réussi est fini jusqu'au lendemain. Il compte pour le badge « Défi du jour ». Ni Carrière, ni quête de Carrière, ni jetons des quêtes par carte (carte prêtée).
- Chiffres : `DEFI_JOUR` ; règles : `src/page/defi-jour-regles.ts` ; écran : `src/page/ecrans/defi-jour.ts`. Sauvegarde : `defiJour` (jour, essais, réussi).

### Jetons de Noël et Marché de Noël (0.95.0, plan validé par Corentin le 05/12/2026)
- **Jetons de Noël** ❄ : la monnaie de l'événement (du 1er au 24 décembre). Ils se gagnent avec **10 quêtes « Gagne 5 combats avec… »**, toutes visibles en même temps (Collection, onglet ❄ Noël, sous la quête de la semaine) : ta carte Personnage (120 jetons), une carte de la série Noël (150), une carte classique (120), une carte du Japon, des États-Unis, d'Iran (100 chacune), une carte Épique ou mieux (100), une Légendaire ou mieux (150), une spéciale Feinte, une spéciale Contre (100 chacune). Une victoire compte pour toutes les quêtes que la carte jouée remplit (contre l'ordinateur, sauf tutoriel et parties d'essai, et en ligne ; une fois par combat). Quête réussie : bulle « +N jetons de Noël ! ». Le défi du jour pourra aussi en donner (étape 4).
- **Marché de Noël** (Boutique, à la place de la boutique de Noël en pièces, toujours ouvert par l'administrateur) : **tout en jetons**. Style Noël 150, carte de la série Noël 400, booster de Noël 1 200 (un par jour), buff +1 % 120. L'évolution et les étoiles des cartes Noël dans la Collection restent en pièces.
- **Fin de l'événement** : le premier passage sur l'accueil après le 24 décembre change les jetons restants en pièces (**2 pièces par jeton**, une seule fois, bulle « +N pièces »).
- Chiffres : `EVENEMENT_NOEL.jetons` ; logique : `src/page/noel.ts` ; écrans : `src/page/ecrans/marche-noel.ts`. Sauvegarde : `noel.jetons`, `noel.quetesJetons`, `noel.jetonsFaites`, `noel.jetonsConvertis`. Icône provisoire (pièce rouge à flocon) en attendant G2 « jeton-noel ».

### Mon équipe : 5 équipes (0.94.0, plan validé par Corentin le 05/12/2026)
- Onglets **1 à 5** au-dessus de « Mon équipe » (Collection). L'équipe 1 est ouverte dès le départ ; les équipes 2 à 5 s'ouvrent aux **niveaux de compte 5, 10, 15 et 20** (`REGLES.equipe.niveauxEquipes`). Un onglet fermé montre le cadenas et son niveau ; le toucher l'explique.
- **Chaque équipe a ses 5 lutteurs et son coach** (places ouvertes par le mode histoire, communes à toutes). L'onglet doré est l'**équipe en cours**, utilisée partout : coach des modes solo et du combat en ligne, tournois par équipe, bonus d'équipe, bouton « Utiliser » de la Collection. Une nouvelle équipe commence vide, avec le coach par défaut (la carte Personnage).
- **Championnat** : l'équipe est choisie à l'inscription (onglets dans le bloc d'inscription ; « Mettre à jour mon équipe » envoie l'équipe en cours). **Seule l'équipe inscrite est verrouillée** (🏆 sur son onglet) ; les autres restent libres. Les changements du championnat suivent l'équipe inscrite, même si une autre est en cours. Un joueur inscrit avant la 0.94.0 a l'équipe 1 inscrite.
- Sauvegarde : `equipe` (l'équipe en cours), `equipes` (les équipes rangées), `equipeActive`, `equipeChampionnat`. Logique : `src/page/mon-equipe.ts`.

### Profil : mes stats et badges (0.93.0, plan validé par Corentin le 05/12/2026)
- **Mes stats** (sous l'en-tête de « Mon profil ») : victoires, **série actuelle** 🔥 (victoires de suite, remise à 0 à la première défaite ; une égalité ne compte pas), **meilleure série**, cartes trouvées (06/12/2026 : sur **toutes les cartes que tout joueur peut gagner** : 120 lutteurs, 12 Champions du Monde, Darius et Cocoach, Noël, Classique, et Marques & Sponsors une fois l'événement ouvert ; pas les cartes Créateur par code ni la carte Personnage ; le total suit tout seul les nouvelles collections, `cartesATrouver` dans `src/page/collection.ts` ; même total pour le compteur de l'accueil et de la Collection ; le badge « Collection complète » et la quête « Posséder les 120 cartes » restent sur les 120 lutteurs), **division max** (meilleure division en ligne atteinte), **carte préférée** (la carte avec le plus de victoires). Notées à la fin de chaque combat compté : contre l'ordinateur (pas le tutoriel ni les parties d'essai, une fois par combat) et en ligne (une fois par combat, victoire ou défaite). Logique : `src/page/stats-joueur.ts`, sauvegarde `stats` (absente : à zéro).
- **12 badges à vie**, en couleur une fois gagnés, gris sinon ; toucher un badge explique comment l'obtenir. Seuils dans `REGLES.badges` : Première victoire (1), 100 victoires, 500 victoires, Série de feu (10 victoires de suite), Roi du tombé (25 victoires par tombé), Collectionneur (50 cartes différentes), Collection complète (les 120 lutteurs), Division Or (en ligne), Champion (une carrière terminée), Clan (avoir fait partie d'un clan), Défi du jour (un défi réussi, étape 4), Fidèle (7 jours de jeu de suite). Images peintes de la planche G1 (Corentin, ChatGPT, intégrée le 05/12/2026, 0.103.1) : `public/ui/badges/<id>.webp`, 192 px, fond transparent.
- **Visibles par les amis** : les stats et les badges gagnés sont ajoutés au profil publié (`profilsAmis/<uid>`, validé par le serveur, `functions/src/amis-regles.ts`) et affichés dans la fiche « Voir le profil » (« Ses stats », « Ses badges »). Un ami resté sur une ancienne version n'a que son pseudo, son niveau et sa carte Personnage. Le serveur suit la version des joueurs : la fiche des amis ne montre les stats qu'après la publication du soir.

### Profil : avis et menu « Plus » (30/11/2026)
L'invitation « Ton avis compte ! / Donner mon avis » et le menu **« Plus »** (Mon compte, Inviter un ami, Code créateur, Son et vibrations, Notifications, Nouveautés, Ma sauvegarde, Installer le jeu, Donner mon avis, Signaler un bug, Confidentialité, Mentions légales) ne sont plus sur l'accueil : ils sont dans **Mon profil** (l'invitation en haut, le menu en bas). Demande de Corentin.

### Démo (à partir du 1er/12/2026)
- Accès toujours protégé par le code d'invitation (partagé dans les publications et stories de Corentin).
- Paiements en euros fermés aux joueurs (`REGLES.paiementsOuverts = false`) : les boutons d'achat en euros affichent « Bientôt dispo » (0.61.1) et la fenêtre d'achat « Paiements bientôt disponibles ». Depuis le 03/12/2026 (signalement de Corentin), fermés **aussi pour l'administrateur** : partout un bouton grisé « Bientôt disponible » ; le Pass Lutteur reste achetable avec **1 000 pièces** (bouton à côté), les paquets de pièces restent seulement grisés. À rouvrir au lancement officiel, Stripe en mode réel.
- Fenêtre « Oups, un problème » : plus affichée pour les erreurs venant des extensions ou navigateurs intégrés (portefeuilles crypto, `webkit.messageHandlers`…), cf. signalement du 30/11/2026.

### Retours de Corentin du 1er/12/2026 (veille de la démo)
- **Boutique ouverte dès le début** : l'onglet Boutique n'attend plus la quête 9 (il s'ouvrait avec Social) ; la quête 9 « La boutique » reste une simple quête d'achat de booster.
- **Boutons de validation fixés en bas** : sur les écrans de choix (création du lutteur, 4e action, nouvelle action, envoi de la photo), dès que le choix est valide, la rangée de boutons reste collée en bas de l'écran, au-dessus de la barre d'onglets.
- **Ma photo, recadrage à la main** : après le choix d'une photo, une fenêtre « Place ta photo » : la photo glisse derrière un cadre fixe au format de la carte (3:2), ce qui dépasse est assombri et ne sera pas gardé ; une réglette l'agrandit (jusqu'à 3 fois). Le même cadrage sert pour la carte et le profil.
- **Ma photo verrouillée après validation** : une fois la photo acceptée, nouvelle photo seulement après une montée de rareté de la carte (grade noté à l'acceptation, `photoGrade` dans la sauvegarde). Après un refus, nouvel envoi possible ; « Retirer ma photo » toujours possible. Darius demande une photo **à l'entraînement** (Commune, Rare) ou **en compétition** (Épique, Légendaire, Champion du Monde) ; textes de montée de rareté ajustés en conséquence.
- **Salle en ligne** : la salle garde ses règles (mode, durée, format). Si le responsable (l'hôte) part et revient avec le code, le joueur resté dans la salle (arrivé le premier) devient responsable et garde les règles. Le responsable peut changer les règles (3 périodes / Rapide / Infinie, Classique / Enchaînement, Vos collections / Cartes de base) tant qu'aucun lutteur n'est choisi.
- **Saison sportive** : étape visible « Terminer la Carrière » (x/12 nations, bouton « Aller à la Carrière ») juste avant le dernier palier (les Jeux en saison olympique, les championnats du monde sinon) ; c'est elle qui ouvre ce dernier palier (règle inchangée, maintenant visible).
- **Classement de saison sportive** : affiché « S1 · P2 · Nation 7/12 » (saison en cours, palier en cours, nations battues dans la Carrière en cours). À palier égal, départage par les nations de la Carrière en cours (champ `nations` du palmarès, 0 à 12).
- **Haut de l'écran** : bande opaque fixe sous l'heure et la caméra frontale (zone protégée de l'écran) : rien ne passe plus dessous en faisant défiler.
- **Portrait uniquement** : l'application installée reste en portrait (manifeste) ; Android verrouille le portrait quand il le peut ; sinon, téléphone tourné en paysage, un écran « Remets ton téléphone droit » recouvre le jeu (l'iPhone ne permet pas de bloquer la rotation d'une page).
- **Accueil allégé** : 3 ronds de chaque côté, descendus et répartis dans la hauteur (gauche : Quêtes du jour, Récompense du jour, Modes ; droite : Histoire, Carrière, Lutteur). Le rond **« Modes »** ouvre « Tous les modes » rangés par catégorie : Progresser (Mode histoire, Carrière, Saison sportive, Mon lutteur), Compétitions (Tournois, Classement, Challenge ton Créateur ; le Pass reste sur l'accueil, ce n'est pas un mode), Ensemble (Combat entre amis, Mon club, Mon clan, Social), Administration (Tableau de bord, administrateur seulement ; ses photos en attente s'affichent en pastille sur le rond « Modes »). Un mode verrouillé apparaît grisé avec ce qui l'ouvre.
- **Carrière du Personnage** (1er/12/2026, demande de Corentin) : une 2e Carrière jouable seulement avec la carte Personnage, depuis « Mon lutteur » (pas depuis l'accueil). Les 12 nations dans un ordre fixe, une à la fois, 5 combats chacune (mêmes adversaires et niveaux que la Carrière classique), une médaille par victoire, sans booster. Une nation battue compte pour lui (exemplaires, buffs, quêtes du personnage). Une fois les 12 nations battues (sa « mini-saison »), toutes se rejouent librement (une médaille par victoire, sans recompter). Indépendante : ne compte ni pour la Carrière classique, ni pour la saison sportive, ni pour le classement. La Carrière classique ne fait plus avancer le personnage ; les nations déjà comptées avant restent acquises.
- **Mini-saison du Personnage** (1er/12/2026, choix de Corentin) : cachée jusqu'aux 12 nations de sa Carrière, puis dans « Sa Carrière » : 4 tournois individuels (double tableau) joués avec lui seul, inscription gratuite, dans l'ordre : Tournoi qualificatif aux Championnats du monde (15 lutteurs, ordinateur normal, top 3), Championnats du monde (30, fort, podium), Tournoi qualificatif aux Jeux (15, fort, top 2), Les Jeux (40, fort, médaille d'or). Étape ratée : on la recommence. Récompenses (`REGLES.personnage.miniSaison`) : buffs et exemplaires du lutteur, plus pièces et boosters ; aux Jeux, le cadre « Champion olympique » (la 1re fois). Pendant la mini-saison, les 12 nations se rejouent librement. **Jeux gagnés : le cycle recommence** (sa Carrière repart de la 1re nation, puis la mini-saison) ; les nations déjà comptées (exemplaires, buffs) ne rapportent plus d'exemplaire.
- **Classement « Progression personnage »** (onglet du Classement, à vie) : cycles terminés, puis nations du cycle (0 à 12), puis étapes de la mini-saison ; affiché « Nation 7/12 » tant que la mini-saison du cycle n'est pas débloquée, puis l'étape (« Qualif. Mondiaux », « Mondiaux »…) ; à partir du 2e cycle, un badge « 🥇×n » (Jeux gagnés), ex. « Nation 3/12 · 🥇×1 ». Champ `perso` du palmarès. La Carrière du Personnage ne compte dans aucun autre classement.
- **Mon Club, niveaux 11 à 50** (1er/12/2026, choix de Corentin) : le club continue de monter jusqu'au niveau 50, sans rien apporter de plus au club après le niveau 10 (places, boosters rares et saison inchangés). Médailles par niveau : 10 jusqu'au niveau 10, 25 jusqu'au 20, 50 jusqu'au 35, 100 jusqu'au 50 (niveau 50 à 2 600 médailles). Chiffres : `REGLES.club.tranches`, `niveauPlafond`.
- **Puissance du clan** : somme des médailles de club de ses membres (30 au plus), chacune plafonnée à 2 600 (médailles gagnées jusqu'au niveau 50 du club) ; maximum 78 000. Chaque membre l'envoie avec son profil de clan ; le serveur la plafonne. Affichée dans l'écran du clan (jauge, palier, prochain palier).
- **Paliers de puissance** (`REGLES.puissanceClan.paliers`) : 5 000 / 15 000 / 30 000 / 50 000 / 78 000. Coffre chaque semaine (avec les récompenses de la guerre, dimanche midi) pour chaque membre : 20, 40, 60 pièces ; 80 pièces + 1 booster rare (palier 4) ; 100 pièces + 1 booster épique (palier 5). Bonus en guerre de clan seulement : +1 à +5 % sur l'endurance, la force et la récupération des lutteurs du clan (et du clan adverse selon sa propre puissance), fixé par le serveur au début de la guerre et appliqué par le jeu et par le serveur quand il rejoue les duels.
- Limite connue : les médailles sont déclarées par le téléphone du joueur (comme les niveaux de cartes, point S7 de l'audit) ; plafond de 2 600 par joueur.
- **Jauge de puissance par palier** (1er/12/2026) : 5 parts égales, une par palier, remplies selon l'avancée ; sous chaque part, le seuil et le bonus en guerre ; paliers atteints en orange. Affichée dans l'écran du clan et dans le bloc « Mon clan » de Mon Club (avec la puissance du clan). Mon Club affiche aussi « Ta puissance pour ton clan : x / 2 600 ».

## Récompenses animées et écran « Débloqué ! » (0.70.0, 03/12/2026, choix de Corentin)

- **Toute récompense obtenue passe par l'animation d'ouverture** (`revelerPaquet`) : en plus des cartes, des médailles et des pièces, un paquet peut contenir des **objets** (`Booster.objets` : buff, style Noël, cadre, badge, jours de pass, fragment), révélés un par un comme une carte (jeton violet), puis listés dans le récapitulatif. Les pièces portent leur **motif** (`motifDollars` : « Récompense de quête », « Récompense du tournoi », « 5 boosters du jour déjà gagnés en Carrière »…) au lieu de « Palier de 5 médailles ».
- Passent maintenant par la boîte à récompenses ou l'animation : pièces des étapes du mode histoire ; pièces et médailles des quêtes du jour et des paliers du Pass ; pièces et buffs des quêtes de ton lutteur, buff d'une nation battue avec lui, cadre « Champion olympique » ; cadre de saison et badge du classement ; badge Challenger ; cadres « Créateur » et « Chasseur de créateurs » ; styles et pièces des quêtes de Noël ; cadeaux d'événement et de clan (pièces, buffs, styles Noël, jours de pass) ; style Noël et buff achetés ; Pass débloqué avec des pièces ; double transformé en fragment ; carte reçue par transfert avec un ami.
- Gardent leur propre fenêtre animée (choix de Corentin) : FUSION !, LÉGENDE ! (fragments), TRANSFERT ! (marchand), Champion du Monde de Noël, ACHAT RÉUSSI (achats en euros).
- **Écran « Débloqué ! »** : quand une tuile du menu (Tournois, Mon Club, Saison, Social, Classement, Challenges, Fusion) ou un mode (ordinateur fort, entre amis, combos, Enchaînement, durée infinie, Championnat par équipe) s'ouvre, une animation plein écran l'annonce **une seule fois** au retour au menu, avec « Y aller » et « Plus tard / Suivant » (`deblocagesVus` dans la sauvegarde ; une sauvegarde d'avant la 0.70.0 n'annonce pas ce qui était déjà ouvert). Rien n'est annoncé par-dessus une ouverture de booster, un dialogue ou une fenêtre.
- **Combat classé : 8 boosters par jour** (5 avant). **Quêtes du jour** : bloc « Boosters du jour » en fin d'écran (Carrière x/5, classé x/8, consolation x/3, rappel des 3 par ami).

## Audit visuel du 04/12/2026 : étape 1
- **Prix d'achat** (Boutique de Noël, Champions du Monde) : un bouton **vert** avec l'icône de pièce quand le joueur
  peut payer ; sinon un bouton **gris** et, dessous, « Il te manque N pièces ». Règle des couleurs de la direction
  artistique : vert = achat, gris = indisponible.
- **Icônes peintes à la place des emojis** dans les écrans des joueurs (Challenge ton Créateur, Profil, quêtes du
  mode histoire, « Revoir la scène », classement, championnat, Interclub, carrière, événements, tournoi de Noël) :
  cadenas, cadeau, coupe, bulle, couronne et bras de force sont ceux de `public/ui/icones/`.
- Le lien « Voir la division Challenge » devient un bouton bleu (secondaire).


## Audit visuel du 04/12/2026 : étape 2
- **Fin de combat** :
  - sous l'arbitre, un **bandeau télé du score final** : ton lutteur en rouge à gauche, l'adversaire en bleu à
    droite, les périodes gagnées (ou les points en combat rapide), et la mention « fin par tombé » ou « mort subite » ;
  - puis **trois jauges qui se remplissent** (sauf tutoriel et parties d'essai) : **Médailles** (vers le prochain
    palier de pièces), **Quêtes du jour** (réussies sur 3, et la prochaine à faire), **Pass Lutteur** (points vers le
    palier suivant). Chaque jauge montre ce que ce combat a rapporté (« +1 », « +8 points », « +1 réussie ») et mène à
    son écran. Même une défaite fait avancer le Pass. Calcul : `src/page/progres-fin.ts`.
  - boutons : action principale en **jaune** (Revanche, Adversaire suivant…), **Accueil en bleu** ; en Carrière,
    « Retour à la Carrière » en bleu et « Accueil » en lien.
- **Un seul modèle d'onglets** (Classement, Social, Pôle, Collection, Pass, choix des cartes du pôle) : des pilules
  sur une ligne qui défile, l'onglet choisi en jaune, les autres en bleu nuit.

## Audit visuel du 04/12/2026 : étape 3
- **Fusion mise en scène** (fenêtre « FUSION ! ») : les doubles (dos de la carte) glissent vers la carte depuis
  tout autour, la lueur derrière passe de la couleur de l'ancienne rareté (bronze, argent, violet, or, rouge) à la
  nouvelle, flash or, la nouvelle carte arrive, puis deux pastilles : le gain de stats (« +3 % ») en or et la
  nouvelle action, de la couleur de sa famille. Sons : booster au début, son de la nouvelle rareté au flash. Un
  appui passe l'animation. Le prix sous « Fusionner » montre l'icône de pièce peinte.
- **Booster à déchirer** : à l'ouverture, le joueur fait glisser son doigt sur le haut du sachet (ligne pointillée) ;
  une ligne lumineuse suit le doigt ; à partir de `collection.dechirureBooster` (60 %) de la largeur, le haut du
  sachet s'envole et les cartes arrivent. Un simple appui l'ouvre aussi (même animation). Les cartes d'un booster
  sont révélées de la moins rare à la plus rare, les cartes secrètes tout à la fin (`src/page/ouverture-booster.ts`).

## Audit visuel du 05/12/2026 : étape A (0.98.0)
Rapport : https://claude.ai/artifact/QRetbRbsPC3YVRNfCQorBP (trace : direction-artistique/audits/2026-12-05.md).
- **Boosters toujours en couleur** (Boutique) : un booster trop cher garde son sachet peint en couleur ; seul le
  bouton de prix passe en gris, avec « encore N pièces » en petit dessous (règle « gris = indisponible »).
- **Marché de Noël sans « non »** : une offre trop chère garde un bouton vert atténué, avec une petite jauge dorée
  « jetons / prix » (ex. « 120 / 150 ») ; plus aucun texte rouge « Il te manque ».
- **Classement** : les 6 onglets tiennent dans l'écran, en 2 rangées de 3, avec des noms courts (En ligne,
  Challenge, Ordi fort, Saison, Lutteur, Pôles) ; sous-titre en une ligne « Tes classements du mois et à vie. ».
- **Mon équipe** : titre « Équipe N · X lutteurs sur 5 » ; l'explication (équipes, places ouvertes, coach) passe
  derrière le bouton jaune « ? » ; le panneau du Coach est bleu nuit à liseré or.

## Audit visuel du 05/12/2026 : étape B (0.99.0)
- **Bouton Réagir** : un rond bleu (bouton secondaire) toujours au même endroit, à gauche sous le tableau des scores,
  côté coin rouge du joueur (`.reac-rond`). Il ouvre le même panneau (réactions + « Couper les réactions »). Chaque
  bulle de réaction joue un petit son « pop » (`son.ts`, réglages son de l'appareil).
- **Menu Combat illustré** : Carrière, Entraînement, En ligne et Tutoriels courts deviennent des tuiles illustrées
  comme le Défi du jour, sur les fonds déjà en ligne (choix de Corentin) : Carrière = « carriere », Entraînement =
  « entrainement », En ligne = « amis », Tutoriels courts = « tapis ».
- **Stats en trophées** (Profil) : chaque chiffre a une icône peinte à gauche et un chiffre très gras. Sous les
  badges, « Prochain badge : nom · a/but » avec une jauge dorée : le badge à compteur pas encore gagné dont le
  joueur est le plus près (`prochainBadge`, `src/page/stats-joueur.ts`). Seulement dans son propre profil.

## Audit visuel du 05/12/2026 : étape C (0.100.0)
- **Planche d'icônes G2** (Corentin, ChatGPT) découpée sur fond transparent, 192 px : `public/ui/icones/jeton-noel.webp`
  (le jeton de Noël partout : Marché, quêtes de jetons, soldes), `defi-jour.webp` (titre de la tuile Défi du jour et
  badge « Défi du jour » en attendant la planche G1), `reactions.webp` (bouton rond Réagir en combat et bouton des
  réactions dans les chats), `stats.webp` (titre « Mes stats » du profil).
- **Emojis remplacés** (choix de Corentin : seulement ceux qui ont une icône évidente) : 💬 et 😀 des réactions,
  ❄ du jeton, 📘 des boutons de tutoriels courts (icône « histoire »). Les autres emojis restent pour l'instant ;
  la flamme 🔥 de la série attend la planche G1 (badge « Série de feu »).

## Cartes Créateur au patron des séries (0.101.0, Corentin, 05/12/2026)
- Les 8 cartes Créateur (`createur-*` : Tengiz, Resul, Christophe, Quentin, Malik, Cocoach, TEAM WARRIOR, Coach David)
  quittent l'ancien cadre rouge et or (image dans une fenêtre) : elles prennent la mise en page des séries
  (`src/page/carte-serie.ts`), illustration sur toute la carte, comme le veut le patron des cartes.
- Thème de la collection : « Creator Collection » sous le badge du centre (logo WBC en attendant le badge Créateur).
  Avec le style Noël posé : père Noël et neige, mais toujours « Creator Collection ».
- Images : en attendant les nouvelles illustrations verticales (prompts dans
  `direction-artistique/createurs/PROMPTS_PLEINE_CARTE.md`), les images horizontales actuelles sont recadrées.
  Cocoach a déjà une image verticale.

## Dates de fin des événements (Corentin, 08/12/2026)

- **Tous les événements** : l'administrateur peut changer leur date de fin depuis le tableau de bord, pour les **prolonger** ou
  les **terminer plus tôt** ; tous les joueurs suivent la nouvelle date (boutique, boosters, quêtes, stands, annonces).
- **Noël et Nemea** (dates prévues dans `config.ts`) : bloc « Dates de fin des événements » : choisir le **dernier jour**,
  « Terminer aujourd'hui », ou « Revenir à la date prévue ». Firestore `reglages/evenements = { noel, nemea }` (dernier jour,
  vide = date prévue) ; règle : seul l'administrateur l'écrit, seulement ces deux champs, vides ou AAAA-MM-JJ, jamais avant le
  début de l'événement. La dernière valeur lue est gardée sur l'appareil (jeu hors ligne). `src/page/dates-evenements.ts`.
- **Beach** (sans date de fin prévue) : son propre bloc (voir la série Beach).
- Un **nouvel événement** à dates fixes s'ajoute à cette liste (`dates-evenements.ts` et la règle Firestore).
- Comme toute règle Firestore, elle n'est active qu'après la publication du soir.

## Collection « Marques & Sponsors » et événement Nemea (0.102.0, plan validé par Corentin le 05/12/2026)
- Nouvelle collection pour les marques partenaires, avec leur accord écrit. Premier partenaire : **Nemea**
  (accord donné ; visuels à faire valider par Nemea avant la publication aux joueurs).
- 2 cartes, rareté de départ **Épique**, puis **Légendaire** et **Champion du Monde** par la fusion, une illustration
  par rareté (ouverture du stand, temps calme, finale), pleine carte, cadre noir, blanc et rouge, logo Nemea au centre
  et « Sponsor Collection » (`SERIE_MARQUES` dans `config.ts`, images dans `public/marques/`) :
  - **Le Stand de Darius** : statistiques et actions de Viktor Eisenvar (poids lourd, suplex dévastateur) ;
  - **Nemea Stand** (Cocoach) : statistiques et actions d'Emre Yildizhan (technicien, feintes et ceintures).
  Pas de bonus de série ; pas de style Noël (elles gardent leur habillage). Numérotation à part : 6 illustrations.
- **Événement Nemea** du 26 décembre 2026 au 1er janvier 2027 inclus (jours de Paris, `EVENEMENT_NEMEA`) :
  10 quêtes visibles en même temps, 5 par carte ; chaque quête réussie (une seule fois) donne 1 exemplaire de sa
  carte, dans la boîte des récompenses. 5 exemplaires = de quoi monter la carte Champion du Monde.
  - Nemea Stand : gagne 5 combats, joue 3 combats en ligne, fais 1 fusion, ouvre 3 boosters, gagne 3 combats avec une
    carte Nemea.
  - Le Stand de Darius : gagne 10 combats, gagne 5 combats en ligne, gagne 3 combats par tombé, ouvre 6 boosters,
    gagne 5 combats avec une carte Nemea.
- Visibilité : l'onglet « Marques & Sponsors » de la Collection, les cartes et les fonds de chargement Nemea
  apparaissent le 26 décembre (avant : aperçu pour l'administrateur seulement). Une carte gagnée reste pour toujours.
  Pendant l'événement, la Collection s'ouvre sur cet onglet, et Darius l'annonce une fois (écran d'annonce, fond de
  la salle de compétition).
- **Écran de chargement** : à l'ouverture du jeu, un des fonds Nemea au hasard (Cocoach au début d'une
  compétition, Darius à la fin, et depuis 0.114.0 les 7 fonds de Marwan et Johnny : deux chacun au stand, le duo
  à l'arène et au stand, le trio avec Cocoach) ; pendant la recherche d'adversaire, ils s'ajoutent aux 5
  illustrations qui défilent. **Seulement pendant l'événement** (du 26/12 au 01/01) ; **après l'événement**
  (Corentin, 06/12/2026, 0.116.2), les fonds Nemea rejoignent pour toujours la liste des fonds actifs, mélangés
  aux autres : ouverture du jeu (avec les 2 de Quentin), juste avant un combat, recherche d'adversaire
  (`phaseNemea` dans `src/page/chargement.ts` : caché, événement, après).
- Tout se passe sur le téléphone du joueur : rien de nouveau sur le serveur.

## Série Beach Wrestling Summer (Corentin, 07/12/2026)
- **Série** `beach` « Beach Wrestling Summer », étiquette **« Summer Collection »** sur les cartes. **24 personnes** : les 21 de la
  collection classique (même nom, mention, pays ; les personnes encore cachées en classique, aujourd'hui Aldric, Virgil, Axel et
  Manon, restent visibles par l'administrateur seulement), StickiFlo (nom, mention et pays de sa carte Noël), Johnny et Marwan
  (« Nemea Creator »). **5 cartes séparées par personne**, une par rareté (120 cartes, `beach-<nom>-<rareté>`), numérotées 001/120,
  onglet **« Beach »** dans la Collection.
- **Rareté fixe** : une carte Beach ne monte jamais de rareté par la fusion (`rareteFixe`, un seul grade) ; seule la carte Champion
  du Monde gagne des étoiles. Pas de style Noël sur ces cartes.
- **Statistiques** : celles d'une vraie carte de la même rareté, sans bonus (`SERIE_BEACH.modeles`) : Épique et Légendaire = les
  modèles de la carte classique de la personne ; Champion = le Champion du Monde de sa nation ; Commune et Rare = des cartes variées
  de la même nation.
- **Habillage** : illustration sur toute la carte à toutes les raretés, jusqu'au bord ; un **cadre posé par-dessus qui change avec
  la rareté** : peint (`public/ui/beach/cadre-<rareté>.webp`, listé dans `CADRES_BEACH_PEINTS`) ou, en attendant, dessiné :
  sable et corde (Commune), sable et turquoise (Rare), vagues turquoise et coquillages (Épique), or et soleil (Légendaire), or et
  coucher de soleil avec un reflet qui passe (Champion du Monde ; immobile si « réduire les animations »). Badge Beach au centre
  (`public/ui/beach/badge-beach.webp`, logo WBC en attendant), sans neige. Images : `public/beach/<nom>/<rareté>.webp` ; en
  attendant, l'image la plus haute de la carte classique de la personne (Noël pour StickiFlo, Créateur pour Johnny et Marwan).
- **Événement** : à partir du **1er janvier 2027** (jours de Paris), **sans date de fin fixe** : depuis le tableau de bord,
  l'administrateur le termine aujourd'hui, choisit son **dernier jour** (pour le terminer plus tard ou le **prolonger**), ou le
  remet **sans date de fin** (Corentin, 08/12/2026) (Firestore `reglages/beach = { fin }`, `fin` = lendemain du dernier jour ; règle : seul l'administrateur l'écrit, champ `fin` vide ou AAAA-MM-JJ, accord de Corentin
  du 08/12/2026, active après la publication du soir). Avant le début, seul l'administrateur voit la série et
  les boosters Beach (aperçu). Les cartes gagnées restent ensuite. Le 1er janvier, il chevauche le dernier jour de Nemea (quêtes
  seulement) : pas de gêne.
- **Obtention** (pendant l'événement) :
  - **boosters ordinaires** : une chance par booster d'y trouver une carte Beach, **25 % (classique), 50 % (rare), 75 % (épique)** ;
    rareté tirée avec des poids (jamais de Champion du Monde), en priorité une carte manquante, une au plus, ouverte en dernier ;
  - **12 quêtes** de l'événement, ouvertes semaine après semaine (1er, 8, 15 et 22 janvier) : chacune donne une carte Beach d'une
    rareté donnée au hasard ; la dernière (« Gagne 10 combats avec une carte Beach ») donne un **Champion du Monde** ;
  - **trois boosters Beach** à la Boutique : **Beach** (1 carte + 2 bonus, 80 pièces), **Beach rare** (3 cartes + 4 bonus,
    200 pièces), **Beach épique** (5 cartes + 6 bonus, 400 pièces, au moins une Épique). Chaque bonus : un buff (40 % : +1 %,
    parfois +2 % ou +5 %) ou un objet de lutteur classique (niveau II : 25 % dans le rare, 50 % dans l'épique). Chances par
    carte affichées dans la Boutique ; Champion du Monde : **5 %** par carte dans le Beach rare, **8 %** dans le Beach épique
    (Corentin, 08/12/2026), jamais dans le Beach classique. Prix validés : 80, 200 et 400 pièces. Chiffres : `EVENEMENT_BEACH` (config).
    **Un sachet peint par booster Beach** (`public/ui/boosters/beach-<type>.webp`, listé dans `SACHETS_BEACH_PEINTS`, générés le
    08/12/2026 : sable doré, turquoise et argent, coucher de soleil violet et or). Icône de l'onglet Beach : `ui/icones/beach.webp`.
- **Annonce** : Darius présente l'événement une fois (dès le début), avec les chances en booster, les boosters Beach et chaque
  quête ; Cocoach le taquine. Fond : l'arène de plage au coucher du soleil (`ui/fonds/evenement-beach.webp`, 08/12/2026).

## Objets de lutteur (0.103.0, plan validé par Corentin le 05/12/2026)
- **Trois emplacements par carte Lutteur, un objet chacun** : un **maillot**, des **écouteurs ou un casque**, et un
  **outil d'entraînement** (corde à sauter, poids lesté ou serviette mouillée, un seul des trois). 3 objets au plus
  par carte. Chaque objet a **3 niveaux** (I, II, III), écrits par le jeu dans une pastille dorée.
- **Effets** (chiffres dans `REGLES.objets`) :
  - **Maillot** (un par famille d'action : Attaque, Défense, Contre, Feinte, soit 12 maillots) : niveau I −1 et
    niveau II −2 d'endurance sur **la case d'action choisie par le joueur** (1 à 4, quelle que soit sa famille ;
    si le deck change, le maillot reste sur la case) ; niveau III −1 sur **toutes les actions de la famille du
    maillot**. Un objet ne fait jamais passer un coût sous **2** (un coût déjà plus bas ne bouge pas).
  - *(Effets ci-dessous remplacés le 06/12/2026 : voir « Équilibre des objets et zones d'endurance (0.105.0) ».)*
  - **Écouteurs** I/II/III : la précision baisse 5/10/15 % moins quand l'endurance baisse.
    **Casque** I/II/III : chance de réussite minimale +3/+6/+9 points.
  - **Corde à sauter** : endurance +1/+2/+3. **Poids lesté** : force +5/+10/+15. **Serviette mouillée** :
    récupération +1/+2/+3 points.
- **Retirables** : un objet posé se retire (ou se remplace) à tout moment et revient dans l'inventaire.
- **Ils comptent partout** : contre l'ordinateur, en ligne entre amis (mode collection, envoyés avec la carte) et
  dans le Championnat par équipe (vérifiés par le serveur : seuls des objets connus sont acceptés). Comme le grade
  et les étoiles, ils sont déclarés par le jeu du joueur. Pas encore dans le Tournoi de Noël (carte Personnage).
- **Où les voir** : fiche de la carte (Collection, bloc « Objets » : Poser, Changer, Retirer ; choix de la case
  pour un maillot I ou II), onglet **Objets** de la Collection (inventaire et cartes équipées, visible dès le
  premier objet), petites pastilles rondes sur les miniatures, statistiques et coûts de la carte mis à jour.
- **Pendant Noël** (`EVENEMENT_NOEL.objets`) — depuis 0.112.0, ces récompenses sont des **objets Noël** (voir « Objets Noël ») :
  - les 10 quêtes « Gagne 5 combats avec… » donnent un objet en plus des jetons : Personnage corde I, Noël
    casque I, Classique poids I, Japon maillot Attaque I, États-Unis maillot Défense I, Iran maillot Contre I,
    Épique écouteurs II, Légendaire serviette II, spéciale Feinte maillot Feinte II, spéciale Contre maillot
    Contre II ;
  - les quêtes de la semaine donnent un objet III : semaine 1 maillot Attaque III, 2 casque III, 3 écouteurs III,
    4 corde III ;
  - le défi du jour réussi donne un objet I tiré d'après la date (le même pour tous ce jour-là) ;
  - le **Marché de Noël** vend les objets I (150 jetons) et II (350 jetons) ; les III ne s'achètent pas.
- **Rattrapage** : au passage sur l'accueil, le jeu donne une seule fois les objets des récompenses déjà
  réussies, même avant cette version (quêtes, quêtes de la semaine, défi du jour du jour même), puis ouvre la
  fenêtre « Nouvel objet ! » (« Voir mes objets » ouvre l'onglet Objets).
- Logique : `src/moteur/objets.ts` (effets, codes en ligne), `src/page/objets.ts` (inventaire, poser, retirer),
  `src/page/objets-noel.ts` (récompenses, Marché) ; écrans : `src/page/ecrans/objets.ts`. Sauvegarde : `objets`
  (inventaire), `objetsCartes` (objets posés), `objetsRecus` (récompenses déjà données), `objetsNouveaux`.
- Icônes provisoires (formes simples, `public/ui/icones/objet-*.webp`) en attendant la planche O1
  (`direction-artistique/icones/PROMPTS_OBJETS.md`).

### Boutique « Objets de lutteur » (0.110.0, Corentin, 06/12/2026)
- Un bloc **Objets de lutteur** dans la Boutique (sous l'Offre du jour), avec **un onglet par collection d'objets**.
  Un onglet n'est actif que pendant son événement ; hors de son événement il est grisé, avec ses dates.
  - **Classique** (toute l'année) : chaque jour, des objets classiques **I et II** tirés d'après la date (les mêmes
    pour tous) : **3 objets, 6 avec le Pass Lutteur** (les 3 premiers sont les mêmes). **I = 30 pièces, II = 80
    pièces**, chacun **une fois par jour** ; les III ne s'achètent pas (`REGLES.objets.boutique`, sauvegarde
    `boutique.objets`, logique `src/page/boutique-objets.ts`).
  - **Nemea** : le stand Nemea pendant l'événement (26/12 → 01/01), puis le stand « édition limitée » (voir « Objets Nemea »).
  - **Noël** : pendant l'événement de Noël, quand le Marché est ouvert, les objets I et II en jetons de Noël (prix
    du Marché). La ligne « Objets de lutteur » du Marché de Noël (« Voir ») ouvre cet onglet.
- Écran : `src/page/ecrans/boutique-objets.ts`.

### Objets Noël (0.112.0, Corentin, 06/12/2026)
- Une collection de **30 objets Noël** (`noel-<objet>`, `OBJETS_NOEL`) : les mêmes 10 objets en 3 niveaux, **mêmes effets
  que les objets classiques**, nommés « … Noël I/II/III », avec un **bonus de série** comme Nemea
  (`REGLES.objets.serieNoel` : 2 objets Noël sur une carte = endurance +1 ; 4 = endurance +2 et force +5 ; le palier
  le plus haut compte). Chaque collection a son propre bonus : 2 objets Nemea + 2 objets Noël sur une carte donnent
  les deux bonus de 2 objets.
- Ils **remplacent les objets classiques dans les récompenses de Noël** : quêtes « Gagne 5 combats avec… », quêtes de
  la semaine (objets III), défi du jour (objet Noël I) et Marché de Noël (I 150 jetons, II 350 jetons, dans l'onglet
  Noël de la boutique d'objets). Les objets classiques **déjà reçus restent** au joueur ; une récompense déjà donnée
  ne l'est pas une 2e fois.
- Collection, onglet Objets : section « Objets Noël » pendant l'événement ou dès le premier objet Noël ; la fiche d'une
  carte affiche le bonus de série atteint (badge ❄ Noël).
- Images (lot `outils/pieces-a-joindre/lots/noel-objets.json`, planches X1 à X3) : les trois niveaux sont découpés :
  niveau I en 0.112.1 (`public/ui/icones/objet-noel-<nom>.webp`, rouge, fourrure blanche, houx), niveaux II et III en
  0.113.0 (`objet-noel-<nom>-2|-3.webp`, argenté puis doré et scintillant). `NOEL_NIVEAUX_ILLUSTRES`
  (`src/page/objets.ts`) vaut [1, 2, 3] ; un niveau absent de cette liste garderait l'image de l'objet classique dans
  un cadre rouge et vert sapin. Un test vérifie que chaque niveau illustré a ses images.

### Objets dans les boosters (0.111.0, Corentin, 06/12/2026)
- En plus de ses cartes, un booster peut contenir **un objet de lutteur classique** (`REGLES.collection.objetsEnBooster`) :
  - booster **classique** : jamais ;
  - booster **rare** : **30 %**, un objet **I** ;
  - booster **épique** : **50 %**, un objet **I**, ou **II une fois sur trois** ; jamais de III.
- L'objet (au hasard parmi les 10 du niveau) va dans l'inventaire et se révèle après les cartes, puis dans le
  récapitulatif. Tous les boosters rares et épiques comptent : achetés, offre du jour, gagnés en combat. Les chances
  sont écrites dans la Boutique (« Chances d'obtention »). Logique : `objetEnBooster` (`src/page/collection.ts`).

## Badges peints (0.103.1, 05/12/2026)
- Planche G1 de Corentin découpée sur fond transparent, 192 × 192 px : `public/ui/badges/<id du badge>.webp` (12 fichiers, un par badge de `BADGES`, `src/page/stats-joueur.ts`). Elles remplacent les icônes provisoires dans « Mon profil » et la fiche des autres joueurs ; les badges pas encore gagnés restent en gris.

## Images des objets (0.103.2, 05/12/2026)
- Planche O1 de Corentin (niveau I) découpée sur fond transparent, 128 px : `public/ui/icones/objet-<nom>.webp`.
- **Une image par niveau** (Corentin) : niveaux II et III = `objet-<nom>-2.webp` et `-3.webp` (planches O3 et O4, `direction-artistique/icones/PROMPTS_OBJETS.md`), le même objet qui monte en puissance (argent et halo bleu, puis or et aura). Tant qu'un niveau n'est pas dans `NIVEAUX_ILLUSTRES` (`src/page/objets.ts`), il montre l'image du niveau I. Le chiffre I/II/III reste dans la pastille dorée écrite par le jeu. Un test vérifie que chaque objet a son image.
- Stand « Objets » du Marché de Noël (planche O2, 0.103.3) : `public/ui/noel/stand-objets.webp` (512 px), en vignette sur la ligne « Objets de lutteur » du Marché (la fenêtre d'achat est remplacée par l'onglet Noël de la boutique d'objets, 0.110.0).

## Cartes Créateur en pleine carte : images (0.103.4, 05/12/2026)
- Illustrations verticales 1024 × 1536 de Corentin pour Tengiz, Resul, Christophe, Quentin, TEAM WARRIOR et Coach David (`public/createurs/<code>/champion.webp`, cadrage `50% 30%` dans `src/page/illustrations-createurs.ts`). Malik : image verticale le même jour (0.103.5).
- Badge « Creator Collection » peint (`public/ui/createurs/badge-createur.webp`, 256 px) : `BADGE_CREATEUR` (`src/page/carte-serie.ts`), à la place du logo WBC au centre des cartes Créateur.
- 0.103.5 : planches O3 (niveau II) et O4 (niveau III) intégrées (`objet-<nom>-2.webp`, `-3.webp`), `NIVEAUX_ILLUSTRES = [1, 2, 3]` ; carte Créateur de Malik en pleine carte.

## Chaussures : 4e emplacement d'objet (0.104.0, Corentin, 05/12/2026)
- Nouvel emplacement **Chaussures** (`pieds`) : chaque carte Lutteur porte au plus 4 objets (maillot, tête, outil,
  chaussures). Objet **Chaussures** à 3 niveaux : chance de réussite des **attaques** +2, +4, +6 points
  (`REGLES.objets.chaussures`), ajoutée à la chance calculée (jamais au-delà de 100 %), seulement pour les actions de la
  famille Attaque (`avecChaussures`, moteur, ordinateur et écran de combat).
- Partout comme les autres objets (en ligne : 4e partie du code `ob`, les anciens codes à 3 parties restent valides).
- Obtention : Marché de Noël (I et II, mêmes prix que les autres objets) et tirage du défi du jour (niveau I).
- Images : icônes provisoires ; prompt **O5** (3 niveaux) dans `direction-artistique/icones/PROMPTS_OBJETS.md`.
- Simulation (fort contre fort, 20 × 20 cartes, 3 200 combats) : sans objet 48,6 % ; chaussures I 48,1 %, II 48,2 %,
  III 48,7 % : effet presque nul (comme le casque), car la chance de réussite est de 100 % tant que l'endurance reste
  au-dessus de la moitié. À revoir avec le rééquilibrage des objets.
- Collection d'objets **Nemea** : faite en 0.106.0 (voir « Objets Nemea »). Restent : quêtes de l'événement Nemea,
  défi du jour, stand en pièces, puis stand « édition limitée » après l'événement.

## Équilibre des objets et zones d'endurance (0.105.0, Corentin, 06/12/2026)
- **Règle des 3 zones** (voir Système de combat, Précision) : verte 100 %, orange 85 %, rouge 60 %.
- **Un niveau = une puissance** : chaque objet d'un même niveau vise le même gain de victoires, quelle que soit sa
  sorte : **I ≈ +2, II ≈ +4, III ≈ +7 points** (choix de Corentin : gains « plus forts »), mesuré en combats
  automatiques, deux ordinateurs forts, 20 × 20 cartes, mêmes tirages avec et sans l'objet
  (`REGLES.equilibreObjets.gainVise`). Le script `npm run equilibrer-objets` cherche les chiffres de chaque objet
  (`-- --verifier` : mesure seulement) ; à relancer pour chaque nouvel objet (collection Nemea).
- **Rôles des objets** (chiffres dans `REGLES.objets`, niveaux I / II / III) :
  - **Maillot** (choix de Corentin) : il ne baisse plus le coût ; quand l'action de **la case choisie** (I, II)
    réussit son tirage de précision, elle **rend de l'endurance** : +0,3 / +0,9 ; III : **toutes les actions de la
    famille** du maillot rendent +1,1. (Avant : −1 / −2 sur la case, −1 sur la famille, soit +8 à +13 points de
    victoire, beaucoup trop fort.)
  - **Écouteurs** : la zone verte descend de 6,5 / 12 / 28 % de l'endurance max (jamais sous la zone rouge).
  - **Casque** : chance de réussite en zone rouge +5 / +15 / +25 points.
  - **Chaussures** : chance de réussite des **attaques et des contres** en zones orange et rouge +3 / +6 / +17
    points (les attaques seules plafonnaient à +3 points de victoire, même à 100 %).
  - **Corde à sauter** : endurance max +0,4 / +0,9 / +2 (à virgule ; affichage arrondi au dixième).
  - **Poids lesté** : force +15 / +45 / +94. **Serviette mouillée** : récupération +0,9 / +2,2 / +4,7 points
    (récupération arrondie au millième).
- Mesure de vérification (12 combats par paire, 4 800 combats par mesure ; précision environ ±1 point) :
  maillot +2,1 / +3,9 / +7,0 ; casque +1,9 / +3,9 / +6,9 ; écouteurs +2,2 / +4,2 / +6,9 ; chaussures +1,8 / +3,9 /
  +7,3 ; corde +1,9 / +4,6 / +6,8 ; poids +2,0 / +4,1 / +7,2 ; serviette +2,2 / +3,9 / +7,1.
- **Rééquilibrage des lutteurs** après la règle des 3 zones (06/12/2026, 100 500 combats
  par mesure) : juste après le changement de règle, 67/120 cartes dans leur fourchette (ancienne règle : 86/120).
  Avec la nouvelle règle, 1 point d'endurance vaut environ 3,5 points de victoire (contre 1,6 avant). Trois tours
  de retouches d'endurance (cartes hors fourchette seulement ; Darius et Cocoach inchangés) : **99/120 dans leur
  fourchette**, 16 à 1 point près, 3 trop forts, 2 trop faibles, 1 seule à plus de 2,5 points ; moyennes par
  rareté : commune 45,0 %, rare 50,2 %, épique 55,3 %, légendaire 60,1 % ; Champions du Monde 64,6 % en moyenne
  (10/14 dans leur fourchette, 2 à 1 point près). **Darius tombait à 57,7 %** (65,6 % avant) : à la demande de Corentin,
  endurance 70 → 72 : **65,0 %**. Dépendent trop du niveau : Bekzod Nurakov, Mathis Valcourt et Cocoach.
- En ligne : chaque téléphone rejoue le combat avec son moteur. Un combat entre la version de test et la version des
  joueurs (ancienne règle) se déroulerait différemment des deux côtés : pas de combat en ligne depuis la version de
  test avant la publication du soir.

## Objets Nemea (0.106.0, étape 2 Nemea, plan validé par Corentin, 06/12/2026)
- **30 objets Nemea** : les 10 sortes d'objets (4 maillots, écouteurs, casque, corde, poids, serviette, chaussures)
  × 3 niveaux, avec **exactement les mêmes effets** que les objets classiques. Identifiants : `nemea-casque-2`,
  `nemea-maillot-contre-1`… (`OBJETS_NEMEA`, `src/moteur/objets.ts`). Nom affiché : « Casque Nemea II ».
- **Bonus de série** (selon le nombre d'objets Nemea posés sur la même carte ; seul le palier le plus haut compte,
  `REGLES.objets.serieNemea`) : **2 objets → endurance +1** ; **4 objets → endurance +2 et force +5**. Il compte
  partout (ordinateur, en ligne, tournois, équipes), comme les objets.
- Mesure (deux ordinateurs forts, 20 × 20 cartes, 3 200 combats ; casque + corde, puis les 4 emplacements) : le
  bonus de 2 objets vaut **+2 à +3,5 points de victoire**, celui de 4 objets **+2,5 à +3 points** (les gains se
  tassent quand la carte est déjà très équipée) : à peu près un objet de niveau I en plus.
- **Affichage** : cadre noir et rouge sur l'icône, badge « Nemea » et ligne « Série Nemea (n objets) : … » sur la
  fiche de la carte (bloc Objets). Onglet Objets : une section « Objets Nemea » qui présente la règle, visible à
  partir du 26/12/2026 (aperçu pour l'administrateur avant), ou dès qu'un objet Nemea est possédé.
- **Images** (0.109.0) : planches N1 à N3 (noir, blanc, rouge Nemea, à faire valider par Nemea), découpées en 30 icônes
  `public/ui/icones/objet-nemea-<nom>[-2|-3].webp` (`NEMEA_ILLUSTRE` dans `src/page/objets.ts`). Le cadre Nemea a un
  fond clair (les objets sont noirs) et un anneau rouge.
- Les objets Nemea ne sont **ni au Marché de Noël ni au défi du jour de Noël** (`OBJETS_CLASSIQUES`) ; ils se
  gagnent à l'événement Nemea (voir ci-dessous).
- Correction : retirer l'avant-dernier objet d'une carte effaçait aussi ses chaussures (elles n'étaient pas
  comptées) ; elles restent maintenant posées.

### Gagner les objets Nemea (0.107.0, étape 3 Nemea, choix de Corentin le 06/12/2026)
Chiffres dans `EVENEMENT_NEMEA.objets`, code dans `src/page/objets-nemea.ts`.
- **Quêtes Nemea** : chaque quête donne, en plus de l'exemplaire de sa carte, un objet Nemea. Pour chaque carte, les
  2 premières quêtes donnent un objet **I**, les 2 suivantes un objet **II**, la plus dure un objet **III** :
  - Nemea Stand (Cocoach) : Corde I, Casque I, Écouteurs II, Maillot Feinte II, Chaussures III ;
  - Darius : Poids lesté I, Serviette mouillée I, Maillot Attaque II, Corde II, Casque III.
  L'objet arrive à l'accueil avec la fenêtre « Nouvel objet ! » ; il est donné une seule fois (rattrapage comme pour
  Noël, `objetsRecus`). La récompense est écrite à côté de chaque quête, dans l'onglet Marques & Sponsors.
- **Défi du jour** réussi pendant l'événement : un objet Nemea **I** tiré d'après la date (le même pour tous ce jour-là).
- **Stand Nemea** (Boutique, « Objets de lutteur », onglet **Nemea**, depuis 0.110.0 ; le bouton « Ouvrir le stand »
  de l'onglet Marques & Sponsors y mène ; pendant l'événement ; aperçu pour l'administrateur avant, sans achat possible) : les 20 objets Nemea I et II, **I = 40 pièces, II = 100 pièces**, sans
  limite (jusqu'à 99 exemplaires). Les III ne s'achètent pas.
- **Après l'événement : stand « édition limitée »** (Corentin, 08/12/2026 ; remplace l'objet Nemea du week-end, un
  week-end sur deux, prévu avant). À partir du 2 janvier 2027, hors événement Nemea, l'onglet Nemea des objets de
  lutteur (et les forains Marwan et Johnny dans la Boutique du monde, choix « Édition limitée Nemea ») montre
  **3 objets Nemea par semaine** (I ou II, les mêmes pour tous, changés le lundi), au **prix doublé** (80 et
  200 pièces). **Un jour sur deux, 1 est en vente et 2 sont « en rupture »** (affichés, grisés, impossibles à
  acheter) ; **l'autre jour, 2 en vente et 1 en rupture** ; ceux qui sont en vente tournent de jour en jour. **Un
  exemplaire de chaque objet par semaine.** Pendant l'événement, le stand normal reprend, aux prix normaux. Chiffres :
  `EVENEMENT_NEMEA.objets.editionLimitee` ; règles : `src/moteur/edition-limitee.ts` ; achats de la semaine :
  `editions.nemea` dans la sauvegarde ; tests : `tests/edition-limitee.test.ts`. Dans l'aperçu d'essai du monde
  ouvert seulement, le stand est visible avant le 2 janvier pour l'essayer. Yalouz aura le même stand quand son
  événement existera.

### Fondateurs de Nemea : Marwan et Johnny (0.108.0, Corentin, 06/12/2026)
- Les deux fondateurs de la marque (accord donné pour leur image) rejoignent la collection Marques & Sponsors :
  **Marwan** et **Johnny**, prénom seul, mention **« Nemea Creator »**, badge **« Fondateur Nemea »** sur la carte
  (sous « Sponsor Collection »). Rareté de départ Épique, puis Légendaire et Champion du Monde par la fusion.
- Statistiques : celles d'un Épique de la série de base, **un peu plus fortes** (`BONUS_FONDATEUR` : endurance +1) :
  Marwan = Dilshod Akhvarel (explosif, feintes et bras roulés), Johnny = Luka Meskari (puissant et athlétique).
  Simulation (ordinateur fort contre les 24 Épiques) : Marwan 55,7 % (modèle 53,1 %), Johnny 54,4 % (modèle 50,8 %).
- **5 quêtes chacun** pendant l'événement Nemea, plus longues que celles de Darius et Cocoach, chacune donne un
  exemplaire et un objet Nemea (I, I, II, II, III) :
  - Marwan : gagne 15 combats (Maillot Défense I), joue 6 combats en ligne (Écouteurs I), fais 2 fusions (Poids II),
    gagne 5 combats par tombé (Maillot Contre II), gagne 8 combats avec une carte Nemea (Maillot Feinte III) ;
  - Johnny : ouvre 10 boosters (Chaussures I), gagne 20 combats (Maillot Attaque I), gagne 8 combats en ligne
    (Serviette II), gagne 6 combats par tombé (Chaussures II), gagne 10 combats avec une carte Nemea (Poids III).
  Darius les présente dans l'annonce de l'événement.
- **Cartes Créateur** : codes **MARWAN** et **JOHNNY** (nom de carte « Marwan », « Johnny »), Instagram
  @yezzamarwane et @bur_johnny ; nation **France** (Corentin, 06/12/2026) : statistiques de la collection Créateurs
  (Champion du Monde d'Europe, comme Coach David : endurance 60, force 168, récupération 0,43, simple jambe,
  attaque de base, parade, feinte), mention « Créateur · France 🇫🇷 ». Fiches Firebase `createurs/MARWAN` et
  `createurs/JOHNNY` créées par Corentin le 06/12/2026 (nom « Marwan » / « Johnny », nation `france`, `id` MARWAN /
  JOHNNY), **désactivées** (`actif` = false) jusqu'au début de l'événement : Corentin passe `actif` à true le 26/12
  (effet immédiat, sans mise à jour du jeu). Désactivées, elles n'apparaissent nulle part (code refusé, absentes de
  l'équipe des créateurs et du compteur « créateurs débloqués »).
- **Images** (0.113.0) : générées par la session locale (lot `outils/pieces-a-joindre/lots/nemea-fondateurs.json`),
  dans `public/marques/nemea-marwan/` et `nemea-johnny/` (Épique au stand, Légendaire avec les jeunes lutteurs,
  Champion du Monde en finale ; présentation et visage), branchées dans `ILLUSTRATIONS_MARQUES`. Une carte pas encore
  illustrée prendrait les images de son modèle (`apparenceDe`, `src/page/portrait.ts`), jamais une carte noire. Les
  photos restent hors du dépôt. Nemea valide les visuels avant le 26/12.
- **Images des cartes Créateur** (0.113.1) : Champion du Monde en maillot Nemea (Marwan contrôle au sol, Johnny
  vainqueur, bras levé), dans `public/createurs/marwan/` et `johnny/` (champion, présentation, visage), branchées
  dans `ILLUSTRATIONS_CREATEURS`.
- **Scènes** (0.114.0, Corentin, 06/12/2026 ; lot `outils/pieces-a-joindre/lots/nemea-scenes.json`) :
  - Marwan et Johnny parlent dans les dialogues (« Fondateur de Nemea », cercle blanc cassé, nom en rouge Nemea),
    avec 7 expressions chacun (neutre, content, malin, vainqueur, surpris, encourageant, déçu) dans
    `public/personnages/<qui>/expressions/` ; une humeur qu'ils n'ont pas montre leur portrait neutre.
  - Annonce de l'événement : bannière du duo (les deux ouvrent le rideau du stand) ; Darius ouvre, Cocoach présente sa
    carte, Marwan et Johnny présentent la leur et ses quêtes, Johnny explique les récompenses.
  - Collection, onglet Marques & Sponsors : la bannière de Marwan, puis celle de Johnny, en haut du bloc de quêtes de
    leur carte. La bannière avec Cocoach sert au Kit communication.
  - Les 7 fonds verticaux : écrans de chargement (ci-dessus) et fonds de téléphone du Kit communication.
  - Mise à jour d'une image régénérée et validée : `python3 outils/importer_nemea.py` (même nom de fichier, rien
    d'autre à changer). Nemea valide les visuels avant le 26/12.


### Nouveaux créateurs : 4 coachs et 2 champions de MMA (0.121.1, Corentin, 06/12/2026)
- Six personnes ont donné leur accord pour leur image : **Sensei Tony** (code **TONY**, coach de jiu-jitsu brésilien),
  **Micka** (**MICKA**, coach de sambo), **Eric** (**ERIC**, coach de grappling), **Aldric** (**ALDRIC**, coach de boxe et
  MMA), **Virgil Augen** (**VIRGIL**, champion de MMA) et **Axel Sola** (**AXEL**, champion de MMA). Nation **France**.
- **Cartes Créateur** (Champion du Monde, statistiques de la collection Créateurs : Champion du Monde d'Europe, comme
  Coach David). Mention **« Coach · France 🇫🇷 »** pour les 4 coachs, **« MMA Champion · France 🇫🇷 »** pour Virgil et
  Axel (`COACHS_CREATEURS`, `MMA_CREATEURS` dans `src/moteur/createur.ts`).
- **Images** : générées par la session locale (lot `outils/pieces-a-joindre/lots/nouveaux-createurs.json`, une scène
  différente pour chacun), validées par Corentin le 06/12/2026 sur la page « Images générées WBC » (Tony et Micka après
  une retouche « plus peinte, contours plus marqués » ; Eric, Aldric et la présentation de Micka dans leur version plus peinte en 0.121.2, validée le 07/12/2026), dans `public/createurs/<code>/` (carte 1024 × 1536,
  présentation 600 × 400, visage 200 × 200), branchées dans `ILLUSTRATIONS_CREATEURS`. Photos des personnes : jamais
  dans le dépôt.
- **Fiches Firebase** `createurs/<CODE>` à créer par Corentin (nom affiché, nation `france`, `id` = code, `actif`) :
  tant qu'une fiche n'existe pas ou reste désactivée, la carte n'apparaît nulle part.
- **À venir** (même lot de prompts) : leurs cartes **Classique** en 3 niveaux (Épique, Légendaire, Champion du Monde ;
  plus **Stephan**, lutteur de l'équipe de France), les niveaux Épique et Légendaire des 12 cartes Classique déjà dans
  le jeu, et l'**édition Grand Champion** de Virgil et Axel : statistiques = moyenne des Champions du Monde + 5 %,
  obtenue par quêtes exclusives, boutique exclusive ou événement ; look cage, ceinture dorée, noir et or, victoire
  écrasante.
- **Manon Fiorot** (Corentin, 07/12/2026, accord donné pour son image) : combattante de MMA, France, code **MANON**
  (fiche Firebase créée par Corentin), mention « MMA Champion · France 🇫🇷 ». Carte Créateur, Classique en 3 niveaux et
  édition Grand Champion, comme Virgil et Axel ; images à générer (même lot de prompts), puis à intégrer.
- **Pedro** (Corentin, 07/12/2026) : coach de jiu-jitsu brésilien, France, code **PEDRO**, mention « Coach · France 🇫🇷 ».
  Carte Créateur et Classique en 3 niveaux ; images à générer (même lot de prompts), puis à intégrer.
- **Badge « Team Boxing Squad »** (Corentin, 07/12/2026) : sur les cartes Créateur d'Aldric, Manon, Virgil et Axel, à la
  place du badge Créateur ; une version Grand Champion plus spectaculaire (noir et or, lauriers) sur leurs cartes Grand
  Champion. Accord du club confirmé par Corentin (07/12/2026). Emblème du club sans texte (le jeu écrit le nom) ; images à générer (lot `nouveaux-createurs.json`).

### Collection Classique en 3 niveaux, édition Grand Champion, Team Boxing Squad (0.122.0, Corentin, 07/12/2026)
- **Classique en 3 niveaux** : les 21 cartes classiques (les 12 personnes de la série Noël, plus Sensei Tony, Micka, Eric,
  Aldric, Virgil Augen, Axel Sola, Stephan, Manon Fiorot et Pedro) ont une illustration Épique, Légendaire et Champion
  du Monde (`public/createurs/<code>/classique/`). Elles sortent des boosters en **Épique** et montent par la fusion
  (Légendaire → Champion du Monde aussi avec des pièces, comme avant). À chaque niveau, la carte prend les chiffres et
  les actions d'un modèle de ce niveau, tous de la même nation (`SERIE_CLASSIQUE` : `epique`, `legendaire`, `modele`
  = Champion du Monde ; `parNiveau` dans `avecGrade`). Les 12 premières gardent leur modèle de Champion du Monde.
- **Cartes déjà possédées** : elles gardent leur niveau (migration « classique3 » de la sauvegarde : grade +2 pour une
  ancienne carte de départ Champion du Monde, +1 pour une ancienne Légendaire), et leurs étoiles.
- **Nouvelles personnes** (France) : mention « Coach » (Tony, Micka, Eric, Aldric, Pedro), « MMA Champion » (Virgil,
  Axel, Manon), « Lutteur » (Stephan). Cartes **cachées** aux joueurs (`cachee`, visibles seulement par
  l'administrateur dans l'onglet Classique, jamais dans les boosters des joueurs) : Aldric, Virgil, Axel et Manon,
  jusqu'à ce que Corentin les ouvre. Ouvertes : Tony, Micka, Eric, Stephan et Pedro. Numérotation : 3 numéros par
  carte, dans l'ordre de la série (001 à 063), puis la série de base habillée.
- **Édition Grand Champion** (Virgil, Axel, Manon) : cartes au niveau Champion du Monde, chiffres et actions de leur
  modèle de Champion du Monde + `BONUS_GRAND_CHAMPION` (5 %) : puissance 71 à 75, au niveau des meilleurs Champions du
  Monde (60 à 72). Illustration sur toute la carte, jusqu'au bord, sous un cadre doré fin posé par-dessus (0.122.1). La moyenne des 12 Champions + 5 % avait été essayée : elle ne collait pas aux actions des modèles
  (Axel à 38) ; à confirmer par Corentin. Cadre noir et or ;
  images dans `public/createurs/<code>/grand-champion/`. Onglet « Grand Champion » de la Collection **visible
  seulement par l'administrateur** ; les moyens de les gagner (quêtes exclusives, boutique exclusive, événement)
  viendront dans une prochaine étape.
- **Team Boxing Squad** (accord du club) : sur les cartes Créateur d'Aldric, Manon, Virgil et Axel, le badge de l'équipe
  remplace le badge Créateur et la mention « Team Boxing Squad » remplace « Creator Collection » ; sur leurs cartes
  Grand Champion, le badge doré, plus grand (`TEAM_BOXING_SQUAD`). Cartes Créateur de Manon (MANON) et Pedro (PEDRO),
  et nouvelles versions plus peintes de Virgil et Axel.

## Monde ouvert (en construction, branche monde-ouvert, Corentin, 07/12/2026)
- **Lancement de la bêta 2.0 pour tous (Corentin, 13/12/2026 ; `docs/monde-ouvert/decisions-suite.md`)** : le jeu
  s'ouvre sur le monde ouvert pour tous les joueurs (`mondeOuvert`), plus seulement l'administrateur et l'aperçu. Le jeu
  de cartes reste joignable par « Menus » et les bâtiments ; « Tous les modes » a une rubrique « Monde ouvert » (monde,
  Hall). **Joueur existant**, une seule fois (repère `beta2`, `lancerBeta2` dans `src/page/collection.ts`) : l'histoire
  et l'avancée du monde repartent du début (missions, guidage, montre, ponts, mondes, Hall, position, carnet et album,
  personnages rencontrés, Toto, Papa et Maman de Coco, Île des Lutteurs, Rival du monde, Corentin, commentateur, Tour,
  métro : `CHAMPS_MONDE_BETA2`). Il garde cartes, pièces, médailles, objets, club, classement, tenues, équipe du monde et
  Leçons ; les bâtiments déjà ouverts le restent ; une mission déjà faite ne redonne pas sa prime. L'ancienne avancée
  est rangée telle quelle dans `avantBeta2` (retour en arrière possible). À son retour, une fois le passeport du Hall
  fermé, le message `ANNONCE_BETA2` s'ouvre une fois (repère `beta2-annonce`). **Nouveau joueur** : après son pseudo,
  directement dans le monde, au Hall (mission 0), sans message. La bêta à part (…/beta/) n'a plus de lien dans le jeu
  (carte et bannière de l'accueil, bloc du profil) ; sa construction reste dans `pages.yml` tant que la version des
  joueurs la propose encore. Tests : `tests/beta2.test.ts` ; aperçu : scène `beta2-retour`, robot `GUIDAGE=1` (partie 20).
- Projet validé par Corentin le 07/12/2026 : le jeu passe en monde ouvert, un archipel en 3D où chaque fonctionnalité
  actuelle devient un lieu (décisions, diaporama et plan technique en 15 étapes dans le projet claude.ai « J.A.R.V.I.S »,
  documents `claude/wbc-monde-ouvert-*`). Images de référence : lot `outils/pieces-a-joindre/lots/monde-ouvert-archipel.json`.
- **Étape 1, socle** : écran `#monde`, réservé à l'administrateur (« Tous les modes » → Administration → Monde ouvert).
  Une île plate (plage, herbe, tapis de lutte au centre, arbres pour se repérer), un personnage provisoire (capsule bleue)
  qui marche quand on glisse le doigt n'importe où (petit glissement = marche, grand = course) ; **le bouton Courir** (Corentin, 14/12/2026)
  est un interrupteur : un appui l'allume, un autre l'éteint ; il réagit dès que le doigt le touche, même quand l'autre
  pouce fait déjà marcher le coach. Allumé, le moindre glissement fait courir à pleine vitesse (9,4 m/s) ; sur la
  trottinette, c'est le **turbo** : pleine vitesse dès le petit glissement, et 30 % de plus (17 × 1,3 ≈ 22 m/s). Il est
  éteint à chaque ouverture du jeu (il reste allumé au retour d'un combat). **Sauter et grimper** (Corentin, 14/12/2026) :
  quand rien n'est devant le joueur, dehors et à pied (jamais dans une salle, ni sur la trottinette ou le quad), le
  gros bouton orange devient **« Sauter »** (il réagit au toucher, même pendant la marche). Un appui : un saut d'**1 m** ;
  pendant le saut, ce qui est plus bas que ses pieds ne l'arrête plus (buissons, petits rochers). **Un second appui en
  l'air** : il grimpe sur ce qui est devant lui si le dessus est à **3 m** ou moins (rochers, toits bas, kiosques et
  stands, tableaux, arbres jusqu'à leurs branches basses à 2,2 m ; jamais un cactus, un personnage, un gardien ni un
  pont ; à New York, les immeubles sont trop hauts). Il y reste perché, peut ressauter de là-haut, et retombe en
  quittant le dessus. Pendant le saut, il prend la pose de course ; la caméra suit en douceur. Réglages :
  `REGLES.monde.saut` ; règles : `src/moteur/saut.ts` ; tests : `tests/saut.test.ts`. **Le parachute** (Corentin, 14/12/2026) : quand
  le joueur qui a un parachute tombe dans le vide d'au moins **6 m** (sauter du haut d'un sommet à sentier, ou du toit de
  New York), le gros bouton devient **« Parachute »** (le vide se mesure sous lui et à 3, 6 et 9 m devant : au sommet,
  presque plat, le bouton vient dès le saut vers la pente). Ouvert : il descend lentement (**1 m/s**) et le doigt le dirige
  (environ **8 m/s**) ; la caméra recule ; le bouton devient **« Redescendre »** (descente rapide, 9 m/s), puis il atterrit
  et le parachute se range. Sans parachute ouvert, une chute d'au moins **6 m** l'**écrase au sol** : il reste allongé (environ 2 s), puis se relève (« Aïe ! »).
  **Les toits de New York** (Corentin, 14/12/2026, pour tous les joueurs) : devant chaque immeuble d'au moins **18 m** (27 immeubles), à 2,5 m de sa façade au plus, le bouton **« Toit »** (au-dessus de COURIR) fait monter par l'ascenseur, sur le toit, du côté où il était ; sur le toit, le bouton **« Ascenseur »** le fait redescendre au pied de l'immeuble. Pour redescendre, il peut aussi sauter : parachute ouvert, il plane ; sinon il s'écrase. Sur le toit, l'**étage en retrait** (dès 16 m) est solide : on en fait le tour ; avec le nouveau style, les **réservoirs d'eau** et les **cabanons** aussi (le cabanon, bas, se grimpe). L'ascenseur pose le joueur entre l'étage en retrait et le bord, jamais dans un réservoir ; sur les gratte-ciel étroits (Empire State, Flatiron), sur le dessus de l'étage en retrait. Réglages : `REGLES.monde.toits` ; règles : `src/moteur/toits.ts` ; tests : `tests/toits.test.ts`. Pas de trottinette ni de quad en l'air. Icônes : `ui/or-email/toit.webp` (Toit) et `ascenseur.webp` (Ascenseur). **Toit de New York** :
  porte « Ascenseur du toit » au pied du plus haut gratte-ciel (48 m) ; Darius attend à côté. **Obtention** : deux quêtes
  annexes (liste des quêtes) : Yalouz sur l'Île Montagne après la mission 5 (toile rouge et or de Cocoach), et Darius au
  toit de New York (toile or et bleu WBC). **Raccourci de test** (Corentin, 14/12/2026) : pour le compte administrateur et dans l'aperçu d'essai seulement, un médaillon « TEST » au visage de Darius, à gauche de l'écran du monde, fait le voyage jusqu'à New York et pose le joueur face à Darius (un pas en avant pour lui parler) ; jamais visible pour un joueur (règle : `raccourciDarius`, testée). La première faite donne le parachute ; la seconde, l'autre toile ; on change de
  toile en reparlant à celui qui l'a donnée. Catalogue des équipements et skins (prêt pour les véhicules) :
  `REGLES.equipements` ; réglages : `REGLES.monde.parachute` ; règles : `src/moteur/parachute.ts`,
  `src/moteur/equipements.ts` ; tests : `tests/parachute.test.ts`, `tests/equipements.test.ts`. **Le stand de véhicules** (Corentin,
  14/12/2026) : deux stands (Port de l'Île principale, toit de New York). Il ne montre que les véhicules **débloqués par
  les quêtes** (trottinette : New York ouvert ; quad : après la mission 15 ; **skate** : quête annexe « Le défi du
  skateur », un jeune skateur de Washington Square à New York ; **pirogue** : quête annexe « La pirogue du pêcheur », le
  vieux pêcheur du Port de l'Île principale, dès l'arrivée à Saint-Barth — Corentin, 14/12/2026) ; une quête annexe qui
  donne un véhicule le débloque (`vehiculesDebloques`). Les véhicules « à venir » (vélo, buggy, **4×4 du rallye** —
  rallye Paris-Dakar, Sénégal) ne sont jamais montrés ; une allure « pirogue de Gorée » viendra avec le Sénégal.
  Débloqué = gratuit dans sa destination (trottinette et skate : USA ; quad et pirogue : Saint-Barth). Acheté (**500 pièces**) =
  utilisable sur **toutes les cartes**, dehors seulement (jamais dans une salle ni sur un pont). **Appui long** (500 ms)
  sur le bouton du véhicule : fenêtre « Choisir mon véhicule » ; appui court : monter ou descendre ; l'image du bouton
  suit le véhicule choisi. Skin exclusif : la trottinette dorée de champion (quête du courtier de New York). Sauvegarde :
  `equipements.partout`, `equipements.vehicule`. Réglages : `REGLES.monde.vehicules` ; règles : `src/moteur/vehicules.ts` ;
  tests : `tests/vehicules.test.ts`. **La pirogue sur l'eau** (Corentin, 14/12/2026) : elle ne va **que sur l'eau** (jamais sur
  la terre) : autour de chaque île de l'archipel, et à New York sur l'Hudson, l'East River et la baie (pas plus au nord que
  la barrière de l'autoroute). On la met à l'eau à **6 m** du rivage au plus (sinon : « Approche-toi de l'eau ») ; elle
  s'éloigne jusqu'à **60 m** du rivage ; on n'en descend qu'à **8 m** du rivage au plus, jamais au milieu de l'eau (sinon :
  « Rapproche-toi du rivage ») ; on revient alors sur la plage ou le quai. Elle flotte sur l'eau. Sur la pirogue, le monde
  en boule s'aplatit en douceur (rayon d'au moins 1 500 m) pour que l'île reste visible du large. Après un voyage, on
  arrive à pied. **Lacs de Central Park** (14/12/2026) : la pirogue va aussi sur les lacs du parc ; on la met à l'eau à 6 m de la rive au plus, elle reste dans le lac (1,1 m du bord), on n'en descend que près de la rive (2,6 m du bord au plus ; sinon « Rapproche-toi du rivage »), posé à 0,8 m sur la berge. **Caméra en pirogue** : la caméra reste haute et assez loin (tangage 0,1 au plus, recul 1,1 au moins) pour que l'horizon et l'île restent visibles au-dessus du bandeau de mission. Réglages : `REGLES.monde.pirogue` (`lacs`, `camera`) ; règles : `src/moteur/pirogue.ts` ; tests : `tests/pirogue.test.ts`. **Le défi du skateur** (14/12/2026) : « Relever le défi » prête le skate (le joueur est posé dessus) ; il doit faire **un tour complet** du Tapis des amis (Washington Square), à plus de 4 m de son centre, en **45 s**, sans s'éloigner à plus de 13 m (sinon « Tu es sorti du square ! »). Un bandeau montre le % du tour et les secondes. Gagné : quête faite, skate débloqué, fenêtre de remerciement du skateur ; raté (temps, sortie, départ de New York) : il reprend sa planche et on peut réessayer. Réglages : `REGLES.monde.defiSkate` ; règles : `src/moteur/defi-skate.ts` ; tests : `tests/defi-skate.test.ts`. **Aperçu d'essai** (Corentin, 15/12/2026) : seulement dans l'aperçu (jamais pour les
  joueurs ni pour le compte administrateur de la version de test), les **7 véhicules** (les 5 « à venir » compris) sont
  déjà achetés, utilisables partout, montrés « achetés » au stand ; chacun a sa vitesse (`REGLES.monde.vehicules.vitesses` :
  skate 12/20, vélo 9/16, buggy 10/19, 4×4 9/18, pirogue 7/13 m/s ; trottinette et quad 8/17 ; turbo de Courir pour tous),
  sa forme 3D simple et son icône `ui/or-email/<id>.webp` (`garageEssai`). La pirogue roule sur terre dans l'aperçu. Le personnage ne quitte pas l'île, se
  tourne vers où il va ; la caméra, derrière et au-dessus, le suit en douceur. Compteur d'images par seconde en haut à
  droite pour mesurer la fluidité. Chiffres : `REGLES.monde` ; logique sans affichage : `src/moteur/monde.ts`
  (tests : `tests/monde.test.ts`) ; 3D : `src/monde/scene.ts` (Three.js), construite à part dans `monde.js` et chargée
  seulement à l'ouverture du monde (le fichier du jeu ne grossit pas).
- **Étape 2, Île principale** (07/12/2026) : l'île en volumes simples, d'après l'image de référence de l'archipel :
  place centrale (dallage, tapis), chemins pavés vers chaque porte, 9 lieux décrits en données dans
  `src/monde/ile-principale.ts` (position, taille, porte, écran ouvert) : Maison du club (`#club`), Maison du lutteur
  (`#profil`), Tableau des quêtes (`#quetes`), Boîte aux lettres (`#recompenses`), Boutique (`#boutique`), Vestiaire
  (`#collection`), Forge (`#fusion`), Kiosque du Pass (`#pass`), Port (bateaux à l'étape 4). Le personnage ne traverse
  pas les maisons (il glisse le long des murs) ; le nom d'une maison flotte au-dessus d'elle quand on s'approche
  (`distanceEtiquette`) ; **le cartouche des personnages** (Corentin, 14/12/2026) : au-dessus de la tête de chaque personnage, son prénom en or et dessous un petit rôle (la fin de son nom, « Resul, le facteur » → « Resul » / « Le facteur », sinon `REGLES.monde.etiquette.pnj.roles`) ; il apparaît à 12 m et s'efface en douceur sur les 3 derniers mètres ; sous le bandeau de mission, il glisse juste en dessous au lieu de disparaître ; deux personnages qui se gênent : le plus proche garde son cartouche, l'autre se cache (règles : `etiquettePnj`, `glisserSousBoutons`, `etiquettesSerreesPnj`, src/moteur/monde.ts ; tests : `tests/etiquette-pnj.test.ts`). **JARVIS en 3D** (14/12/2026) : son modèle (Higgsfield, Meshy 7, squelette automatique) en hologramme (translucide, lueur cyan, socle lumineux ; `REGLES.monde.modeles.hologramme`), sur l'Île principale et à Times Square. **Les habitants de New York ont un prénom** (Corentin, 15/12/2026) : chacun salue une lutte traditionnelle (Gunnar : glíma ; Frankie : Frank Gotch, catch ; Ewen : gouren ; Bolat : kurès ; Awa : laamb ; Mehmet : lutte à l'huile ; Haruka : sumo ; Sepp : schwingen ; Pouria : pahlavani ; Oyuna : bökh ; Santo : lucha libre) ; devant une porte (`distancePorte`), la bulle « Entrer · <nom> » ouvre l'écran actuel. Essais
  sur l'aperçu d'essai séparé du jeu (`outils/apercu-monde/`), où la bulle annonce seulement l'écran.
- **Étape 3, vrais écrans et intérieurs** (07/12/2026) : les lieux sont décrits dans `src/monde/lieux.ts` (l'île et
  l'intérieur de 5 bâtiments : Maison du club, Maison du lutteur, Boutique, Vestiaire, Forge). Quatre interactions,
  annoncées par la bulle : « Entrer » (téléporte dans la salle du bâtiment), « Sortir » (paillasson vert, retour devant
  la porte), « Parler » (boîte de dialogue d'un personnage), et un verbe d'usage (« Acheter · Comptoir », « Fusionner ·
  Enclume », « Lire · Tableau des quêtes »…) qui ouvre l'écran actuel du jeu. Au retour d'un écran, le joueur retrouve
  le monde au même endroit. Bouton « ↩ Monde » sur tous les écrans du jeu (hors combat) et bouton « ☰ Menus » dans le
  monde ; conseil de Darius après 5 s sans toucher l'écran. Aperçu d'essai avec le vrai jeu et une partie fictive,
  coupé du serveur : `outils/apercu-jeu/`.
- **Intérieurs vivants** (Corentin, 10/12/2026 : « le bâtiment est petit à l'intérieur, il n'y a pas de déco, les
  personnages sont rangés en ligne, ce n'est pas vivant »). Les sept salles sont agrandies (× 1,6 à × 1,8 en largeur
  et en profondeur) : Maison du club 28 × 22 m (avant 16 × 12), École des lutteurs 22 × 18, Forge 22 × 16, Vestiaire
  22 × 16, Boutique 24 × 16, Maison du lutteur 20 × 16 (toutes les cinq : avant 12 × 10), Maison de Corentin 16 × 16
  (avant 9 × 10). Le bunker garde sa taille. Murs de 5 m (les personnages mesurent 3,20 m), un soubassement de couleur
  propre à chaque salle, parquet ou dalles. On arrive près de la porte (à 4 m du mur du sud).
  - **Décoration** : une bibliothèque de 59 meubles en formes simples (`src/monde/meubles.ts`), posés par des données
    (`src/monde/deco.ts` : le modèle, la place, le côté où il regarde, la couleur). Chaque salle a son décor : le dojo
    (grand tapis de 9 m, vitrine à trophées, podium, sacs de frappe, espalier, cordes, haltères, bancs), l'école (tableau
    noir, quatre pupitres, tapis d'exercice, mannequin, bibliothèque), la forge (foyer rougeoyant, enclume, établi,
    panneau d'outils, meule, tonneau de trempe), le vestiaire (mur de casiers, bancs, lavabo, patères), la boutique (un
    comptoir et une étagère par marchand, table des nouveautés, stand rayé des forains), la maison du lutteur (lit,
    canapé, bibliothèque, haltères), la maison de Corentin (bureau à deux écrans, chevalet, maquette de l'île).
    Fenêtres avec leur tache de lumière, cadres, plantes, tapis. Les meubles qu'on utilise (bureau, miroir, coffre,
    casiers, enclume…) ont leur dessin et un **liseré doré au sol**. Des modèles 3D (GLB) remplaceront ces formes : même
    identifiant, mêmes dimensions.
  - **Personnages** : plus personne en ligne. Chacun est près du meuble de son rôle (les marchands derrière leur
    comptoir : on leur parle par-dessus ; le professeur des règles au tableau noir ; David sur le tapis ; Tony entre le
    foyer et l'enclume) et respire doucement (`REGLES.monde.souffle`).
  - **Praticable** : les meubles arrêtent le joueur (mêmes collisions que les maisons) ; on atteint à pied chaque
    personnage, chaque meuble utile, chaque objet à ramasser et la sortie (`tests/deco-salles.test.ts`). La sortie : un
    grand paillasson vert fléché, deux montants dorés à lanterne verte, deux plantes. Pas de linteau : vu d'en haut, il
    cacherait le joueur. L'enclume se prend par le côté, pour la même raison. Dans une salle, la vue reste celle de haut.
- **Refonte « tout dans le monde », étape A : la fenêtre d'interaction** (07/12/2026) : le joueur ne quitte plus le
  monde. Toucher la bulle d'un meuble, d'un panneau ou d'un personnage ouvre une petite fenêtre par-dessus le monde :
  son nom, l'illustration existante de sa section (les personnages sans image n'en ont pas encore ; Darius a son
  portrait et donne son conseil du moment), la liste de ses choix (`choixDe`), une croix. Un choix affiche la section
  actuelle du jeu dans une fenêtre par-dessus le monde (barre avec le nom du lieu et une croix ; pièces et médailles
  en haut de la fenêtre). La croix, ou le bouton « Retour » d'une section, ramène au monde au même endroit. Plus de
  barre d'onglets ni de bouton « ↩ Monde » ; « ☰ Menus » ouvre les menus dans la fenêtre (jusqu'au sac à dos, étape
  E). Fenêtre ouverte, le personnage ne bouge pas. Entrer et Sortir agissent tout de suite, sans fenêtre. Un combat
  prend tout l'écran tant que les combats ne sont pas en 3D (Corentin, 07/12/2026), puis on retrouve le monde au même
  endroit. Règles : `ouvreFenetre`, `choixDe`, `affichageMonde` (`src/moteur/monde.ts`) ; tailles :
  `REGLES.monde.fenetre` ; affichage : `src/page/ecrans/monde.ts`.
- **Finitions de l'étape A** (Corentin, 07/12/2026) : la petite fenêtre **remplace la bulle** : elle apparaît toute
  seule quand le joueur arrive devant un élément, sans figer le personnage, et disparaît quand il s'éloigne ; sa croix
  l'écarte jusqu'à ce qu'il revienne. Un seul appui ouvre donc une section. La bulle ne reste que pour « Entrer » et
  « Sortir ». La **Boîte aux lettres** donne le cadeau du jour sur place (`choixDisponibles` : il n'est plus proposé une
  fois pris) ; les récompenses à ouvrir sont au Coffre du Vestiaire. **Alertes** : un signe « ! » animé sur le nom des
  éléments où quelque chose attend (cadeau du jour, récompenses à ouvrir ; vu de l'île, sur la porte du bâtiment
  concerné) : `alertesMonde`. **Objectif** : une ligne en haut du monde (`objectifMonde`, même priorité que le conseil
  de Darius, sans parler de l'accueil) ; un appui ouvre le conseil de Darius. Le bouton JARVIS est visible dans le
  monde, en haut à droite. Zones à toucher d'au moins 44 px ; fenêtres qui montent en glissant, boutons qui s'enfoncent
  (coupé si le téléphone demande moins d'animations).
- **Récompenses par-dessus le monde** (Corentin, 08/12/2026) : dans le monde, une récompense ou un booster (sachet à
  déchirer, cartes, récapitulatif) s'affiche par-dessus le monde, qui reste visible derrière, assombri. Le personnage
  est figé et rien d'autre ne répond tant que le joueur ne l'a pas ouverte ; il reprend ensuite la main au même
  endroit. Un seul appui sur « Prendre mon cadeau du jour » fait apparaître le sachet. Le **Coffre du Vestiaire**
  ouvre sur place, à la suite, toutes les récompenses qui attendent (`action: 'recompenses'`, proposé seulement s'il y
  en a : `choixDisponibles`) ; chacune quitte la boîte dès son ouverture. Les récompenses gagnées ailleurs (fin de
  combat, quêtes, club…) continuent d'arriver au Coffre, signalé par l'alerte. Quand une section est ouverte en
  fenêtre, l'animation garde son fond habituel. Prévu : un point de récupération sur chaque île qui s'y prête.
- **Étape B1, récompenses animées** (Corentin, 08/12/2026) : quand le joueur prend une récompense sur place, l'élément
  (Boîte aux lettres, Coffre) **s'ouvre dans le monde** pendant `REGLES.monde.recompense.ouvertureMs` (il sursaute, son
  dessus se soulève, une lueur dorée en sort), avec un son court et une vibration (si le téléphone le permet et si les
  réglages l'autorisent) ; le **sachet jaillit** ensuite de cet endroit. Un deuxième appui pendant l'ouverture ne fait
  rien. À la fermeture, si des pièces ont été gagnées, un **compteur** apparaît en haut et des pièces volent vers lui
  (`piecesEnVol` : une pièce dessinée pour `parPiece` pièces gagnées, entre `piecesMin` et `piecesMax`), puis il
  s'efface. Sans animation si le téléphone demande moins d'animations (le compteur s'affiche quand même).
- **Étapes B2 et B3, personnages et marchands** (Corentin, 08/12/2026) : un personnage parle (son texte s'affiche dans
  sa petite fenêtre) et propose des choix. Un choix ouvre une section, **directement à la bonne partie** (`partie` : le
  rayon d'un marchand), ou fait une action sur place : relever le Défi du jour, ouvrir une petite fenêtre du jeu (son,
  compte, notifications, invitation d'un ami, nouveautés), écrire à JARVIS. Pendant qu'une fenêtre du jeu est ouverte
  par-dessus le monde, le personnage est figé.
  - **Place** : le personnage du **Défi du jour** porte le nom de l'adversaire du jour ; il annonce le défi, le lance
    (le défi n'est plus proposé une fois réussi, ni avant les premiers combats) et porte l'alerte tant que le défi
    n'a pas été tenté. **JARVIS** en hologramme (question, problème, aide). **Le facteur** (inviter un ami).
  - **Maison du club** : le Tapis n'ouvre que Mon équipe ; le Tableau ouvre les paliers du club.
  - **Maison du lutteur** : le Bureau ouvre le profil et les réglages (son, compte et sauvegarde, notifications) ;
    Appareil photo (ma photo) ; Journal (nouveautés, mentions légales).
  - **Boutique** : quatre marchands, un par rayon (Boosters ; Objets et buffs ; Offres et pièces ; Transferts), et
    un Stand d'événement dont les choix n'existent que pendant l'événement (`evenement`).
  - **Vestiaire** : le gardien (Mon équipe, Ma collection).
  - **Compteur de pièces** toujours visible sous l'objectif ; les pièces gagnées volent vers lui et le personnage
    saute de joie.
  - Prévu ensuite : l'**École des lutteurs** sur l'Île principale (règles et tutoriels, coachs Eric, Tony, David et
    Resul) ; la Saison sportive ira sur l'Île Compétition.
- **Finitions de l'étape B** (Corentin, 08/12/2026) : une petite fenêtre propose **deux choix au plus**
  (`REGLES.monde.choixMax` ; au-delà, un autre élément : le Tiroir des réglages à côté du Bureau) ; avec deux choix,
  chacun s'affiche comme une **bannière** (l'illustration de ce qu'il ouvre). Deux **noms qui se chevauchent** à
  l'écran deviennent chacun une icône d'interaction (`etiquettesSerrees`), sinon le nom s'affiche. Les personnages
  **se tournent vers le joueur** à moins de `distanceRegard`. Le **bouton JARVIS** n'apparaît dans le monde que
  joueur inactif, à gauche du rond de la montre (qui a remplacé celui de Darius, 10/12/2026) ; en même temps, une **flèche** autour du personnage
  montre l'élément en alerte le plus proche (`cibleAlerte` ; pas de flèche sans alerte, ni devant l'élément). Tout
  disparaît dès que le joueur touche l'écran. Le quatrième marchand s'appelle le **Mercato saisonnier** (sa règle
  d'échange entre saisons reste à écrire). Dans l'aperçu d'essai, « Mon compte » n'ouvre qu'un message (coupé du
  serveur).
- **Montre connectée** (Corentin, 10/12/2026 ; `REGLES.montre`, règles dans `src/moteur/montre.ts`, textes dans
  `src/moteur/montre-textes.ts`) : à sa première entrée dans le monde, le joueur voit la **scène d'arrivée** (Darius
  et Cocoach, en bulles, « Suite » / « Passer ») : Darius lui remet une montre et son premier but, gagner un combat
  contre Malik à la Maison du club. La montre est un **rond sous la mini-carte** (à la place du médaillon de Darius),
  toujours visible : visage de celui qui a écrit, pastille des messages non lus ; un message qui arrive le fait
  bouger un instant et vibrer le téléphone (si le joueur a gardé les vibrations). Son écran montre (onglet Missions, 12/12/2026) la **mission
  principale** avec « Y aller » (la montre se referme et une flèche mène au lieu, à pied : aucune fenêtre ne s'ouvre),
  puis les **conversations** par personnage et leur historique (`historiqueMax` 60 messages gardés). Écrivent :
  Darius, Cocoach, JARVIS (premier endroit fermé, nouveautés), Malik (une fois par jour), le Rival, Toto et la Maman
  de Coco (une fois par semaine), le Papa de Coco, Corentin, le facteur (colis du jour), le gardien du prochain pont.
  Chaque message « une seule fois » ne revient jamais ; un seul message à la fois, espacés de `ecartMs` (15 s) ;
  rien n'arrive pendant un combat, une récompense ou une fenêtre. Les scènes de l'histoire sont réécrites pour le
  monde (des lieux, plus d'onglets) et se lisent sur la montre. **Tout le monde voit la scène d'arrivée, une fois**
  (Corentin, 10/12/2026), même un joueur qui avait déjà avancé dans le monde : pour lui, ce qu'il a déjà fait n'est
  pas rejoué ensuite. Celui qui avait déjà reçu la montre avec l'ancien accueil court voit la scène à son retour, une
  fois ; rien de sa montre n'est effacé (`rattraperAccueil`, `src/moteur/montre.ts`).
- **Guidage « comme Pokémon »** (Corentin, 12/12/2026 ; `docs/monde-ouvert/histoire-guidee.md`, partie 2 ;
  `REGLES.missions`, règles dans `src/moteur/missions.ts`, textes `MOTS_MISSIONS` et `SECONDAIRES_MISSIONS`) : le joueur
  a toujours **une seule mission principale** en haut de l'écran (étoile dorée) : le premier combat, puis la quête de
  l'histoire, sinon la Route des Nations. **Rien ne la remplace** : le colis du jour, les récompenses à ouvrir, le
  Tournoi de Noël et le Championnat deviennent des **pastilles** dessous (un appui : « Y aller »). Dessous encore,
  **jusqu'à 3 quêtes secondaires suivies** (étoiles argentées), **repliables** d'un appui (le choix est gardé) ; un appui
  sur une quête pose la flèche. Tant que le joueur n'a rien choisi, le jeu suit d'office les premières disponibles
  (dans l'ordre : une quête mystère, le pont suivant, Malik, la quête du jour, le Défi du jour, la Maman de Coco, le
  Rival, Toto, le Papa de Coco, l'avis de recherche, le Coureur) ; le joueur en suit une autre ou en retire une dans
  la montre (onglet **Missions**) ou au Tableau des quêtes (onglet **Missions** ; le bouton Quêtes du bas l'ouvre) ;
  une quête retirée n'est plus reprise d'office. Aucune secondaire avant le premier combat gagné. **Signes au-dessus
  des têtes** : « ! » doré (mission principale, et la porte ou le pont qui y mène), « ! » argenté (secondaire suivie),
  « ? » (revenir voir quelqu'un ; QCM du 12/12 : seulement quand l'histoire le demande) ; visibles jusqu'à
  `distanceSigne` mètres, jamais sous les boutons du haut. Sur la mini-carte, la mission principale est un point doré.
  **Appel de Darius** : à la fin de chaque mission de l'histoire, la montre vibre et la fenêtre « Appel de Darius »
  s'ouvre seule (portrait, « Mission accomplie, Coach ! », la mission suivante, « Y aller ») ; « Écouter Darius » joue
  sa scène, « Plus tard » la laisse non lue dans la montre. La sauvegarde du guidage garde ce qu'elle ne connaît pas.
  **Ruban rangé** (Corentin, 14/12/2026) : toucher l'**étoile** du ruban de la mission principale le range (seule
  l'étoile reste, le monde se voit mieux) ; la retoucher le déplie. Toucher le reste du ruban ouvre toujours les missions.
  Le choix est gardé sur l'appareil (même après un rechargement) ; ruban rangé, une **nouvelle mission** se montre
  dépliée `REGLES.orEmail.mission.nouvelleS` secondes (6), une seule fois, puis le ruban se range de nouveau
  (`vueRubanMission`, `basculerRubanMission` dans `src/moteur/missions.ts` ; test dans `tests/missions.test.ts`).
- **Les 20 missions de Saint-Barth** (Corentin, 13/12/2026 ; `docs/monde-ouvert/histoire-guidee.md` ; `REGLES.traces`,
  règles dans `src/moteur/traces.ts`, textes dans `src/moteur/traces-textes.ts`) : la mission principale suit désormais
  l'histoire « Sur les traces de Cocoach », de Quentin (mission 1) au bunker. Chaque mission est une suite de pas :
  parler à quelqu'un (dialogue illustré) ou faire quelque chose (passer un pont, gagner, toucher le sac de Cocoach sur
  la montagne, visiter New York, battre le Rival, finir une ancienne quête). Chaque mission finie donne sa prime
  (`primes`) et l'appel de Darius. Certaines ouvrent un lieu (club, tournois, fusion, équipe). À la mission
  `missionQuad` (15), le Papa de Coco donne le **quad de Cocoach** : il roule partout sur l'île, ponts compris. Les 33
  anciennes quêtes deviennent des **Leçons** secondaires. **Conversion** : un joueur qui avait déjà commencé reprend à
  la mission 1 en gardant tout ce qui est ouvert ; une mission dont tout était déjà fait ne redonne pas sa prime.
- **La fin de Saint-Barth** (Corentin, 13/12/2026 ; `REGLES.traces`) : la mission 18 ouvre le bunker. Mission 19,
  « L'épreuve de Cocoach » : Cocoach se présente, puis il faut le battre au niveau Légendaire, en jouant soi-même.
  Mission 20, « Le champion de Saint-Barth » : le combat de champion contre Cocoach Champion du Monde, puis Cocoach
  confie son **carnet de voyage WATW** (dans le Sac : une page par destination du tour du monde, remplie quand son
  champion est battu). Récompenses : une carte légendaire que le joueur n'a pas et la carte de Darius (celles de
  l'ancienne quête « Le sommet », jamais deux fois), le tampon SBH « Champion » du passeport. Saint-Barth est alors
  fini : le guichet des USA s'ouvre et Darius appelle (le ticket pour New York, le Mondial à Rio). Les 5 lutteurs de
  l'Île des Lutteurs ne finissent plus Saint-Barth : ils restent une quête secondaire.
  **Corrigé le 22/12/2026 (Corentin, D2 « Les deux »)** : la fin de Saint-Barth demande le champion **et** les cinq
  lutteurs de l'Île des Lutteurs battus dans une même semaine, au moins une fois, dans n'importe quel ordre. Dans la
  mission 20, une étape « Dernière épreuve » suit le combat de champion, avant le carnet : déjà faite (une semaine
  complète, même avant cette règle), elle passe toute seule ; sinon, « Y aller » mène au premier lutteur de la semaine
  pas encore battu (l'île se rejoint par la navette), sans signe au-dessus des têtes. La semaine complète est retenue
  pour toujours (fait `ile-lutteurs` des missions). Un joueur qui avait déjà fini la mission 20 garde Saint-Barth fini.
  Règles : `src/moteur/traces.ts` (tâche `ile`), `traces-textes.ts` ; tests : `tests/traces.test.ts`.
  **Le combat de Cocoach au bunker sur le Tapis Libre** (Corentin, 22/12/2026, D1 étape 1 ; QCM du soir : avantage « combats
  du monde », « +0,5 % par niveau », Cocoach « imposé par la mission ») : l'épreuve (mission 19) et le combat de champion
  (mission 20) se jouent sur le Tapis Libre, en lutte libre, au lieu du combat BD : le lutteur du joueur (sa tenue du casier)
  contre Cocoach. Sa force est imposée par la mission : niveau 2 du tapis pour l'épreuve, niveau 3 pour le champion ; la carte
  d'accueil « Contre Cocoach » garde Règles, Entraînement, Lutter et le choix de la défense, sans choix des règles ni du niveau.
  Le niveau de Mon lutteur donne un petit avantage plafonné, dans les combats du monde sur le tapis seulement (le Tapis Libre du
  menu, l'Entraînement, le Tapis à deux et le classé restent « adresse seule ») : +0,5 % en attaque et en défense par niveau
  au-dessus du 1, au plus +10 % (niveau 21), annoncé sur la carte d'accueil. Les gains ne changent pas : gagné, la mission
  avance au retour dans le monde, et la victoire compte pour le mode histoire et les anciennes quêtes de Cocoach ; gagné ou
  perdu, les quêtes du jour, le profil et les tenues ; ni pièces ni expérience de Mon lutteur, comme avant. Perdu :
  « Revanche » ou ✕ ; gagné : pas de revanche, ✕ ramène devant Cocoach. Quitter en plein combat ne compte pas. Les autres
  combats du monde restent en combat BD. Réglages : `REGLES.combat3d.tapisLibre.monde` ; règles : `src/moteur/tapis-monde.ts` ;
  écran : `src/page/ecrans/cocoach-tapis.ts` ; tests : `tests/tapis-monde.test.ts` ; robot : `BUNKER=1`.
  **D1, étape 2 : les grands adversaires sur le Tapis Libre** (accords de nuit de Corentin, 23/12/2026 : « D1 étape 2 » ; puis
  « fusionne Saint-Barth d'abord, garde New York sur la branche ») : les gardiens des ponts, le Rival, Toto et les lutteurs de
  l'Île des Lutteurs (0.137.15), puis les champions des arènes de New York et les duels des missions des USA (0.137.19, en Folkstyle ;
  Corentin, 23/12/2026 : « Oui » à « New York passe aussi sur le Tapis Libre, dans la version de test ? »)
  se jouent sur le Tapis Libre, comme Cocoach au bunker. **Cocoach devant la Route des Nations reste en combat BD** : il fait
  choisir une carte de l'équipe, un choix sans effet sur le tapis (règle « Le plus prudent »). Règles et niveau
  imposés (le niveau du tapis vient de celui de l'ordinateur du combat BD : facile → 1, normal → 2, fort → 3), lutte libre à
  Saint-Barth, **Folkstyle aux USA** (arènes de New York, duels des missions), l'avantage plafonné de Mon lutteur, pas de revanche
  après une victoire, ni du tout pour Toto et l'Île des Lutteurs (un combat par semaine, un par jour), ni pour un gardien qui laisse
  passer. L'adversaire a le modèle 3D de son personnage du monde s'il est allumé sur le tapis (les modèles détaillés, plus Tengiz et
  Pedro depuis la version 0.137.17 : `modelesLegers`), sinon le lutteur générique ; quand c'est Cocoach,
  un autre coach se tient au bord du tapis (correction de l'étape 1 : Cocoach avait le modèle du Rival). Gains inchangés : ceux de
  chaque combat BD (pièces, objets, ponts libérés, carte mystère, cartes d'arène, missions, carnet des lutteurs, expérience de Mon
  lutteur et de l'équipe, quêtes, mode histoire). Restent en combat BD (petits défis) : l'avis de recherche, le Coureur, la Tour et
  ses duels de maison ; Malik et la plage en duel éclair. Réglages : `REGLES.combat3d.tapisLibre.monde` ; règles :
  `src/moteur/tapis-monde.ts` ; écran : `src/page/ecrans/monde-tapis.ts` ; robot : `MONDE_TAPIS=1`.
  **Textes pour le tapis** (Corentin, QCM du 23/12/2026 ; corrige « au niveau Légendaire » et « Champion du Monde » plus haut,
  gardés) : objectif de la mission 19 « Bats Cocoach sur le tapis du bunker, en lutte libre. » ; Cocoach, à la mission 20, « Le
  vrai combat : cette fois, je ne retiens rien. Celui qui gagne est le champion de Saint-Barth. » ; objectif du combat de
  champion « Le combat de champion : bats Cocoach à pleine puissance, sur le tapis du bunker. » (`traces-textes.ts`).
- **L'histoire des USA** (13/12/2026 ; `REGLES.traces` : `finSbh`, `finUsa`, `persosUsa`, `championUsa`,
  `appelFinUsa`) : les missions 21 à 31 suivent celles de Saint-Barth, dans la même chaîne. Acte 6 « New York » : le vol
  (arriver à New York), la lettre de Resul (Resul puis JARVIS), Manhattan (l'étudiante, puis le métro de Midtown).
  Acte 7 « La Tour » : Dan Mercer, l'entraîneur universitaire de la Tour (monter à l'étage 3, puis revenir le voir),
  puis les trois arènes (Tyrell Banks, Jake Morrow, Victor Stern). Acte 8 « Le champion » : le duel contre le Rival
  Enzo Varga à Times Square, le test de Cocoach dans Manhattan, puis Brody Callahan, le champion universitaire (combat
  de champion). Mission 31 : il donne la page USA du carnet WATW, le tampon USA « Champion » et 2 boosters épiques ;
  les USA sont finis et Darius annonce la France (page suivante, pas encore construite). Les duels se jouent
  en jouant soi-même (`duelTraces`), et se retentent à volonté (en combat BD ; sur le Tapis Libre, en Folkstyle, depuis
  la 0.137.19). Les missions des USA n'apparaissent que si l'aventure des USA est sortie ; sinon la mission principale
  reste la Route des Nations.
- **Félicitations de Darius et quête mystère** (Corentin, 08/12/2026 ; `REGLES.mystere`, règles dans
  `src/moteur/quete-mystere.ts`) : toutes les `felicitationToutesLes` (5) quêtes d'histoire réussies, Darius de la
  Maison du club est en alerte et donne un booster rare (un seul, même si plusieurs paliers ont été franchis).
  Lui reparler ensuite lance sa **quête mystère** : une seule à la fois dans tout le jeu, 2 à 5 paliers, rappelée en
  haut du Tableau des quêtes. Première quête, easter egg n° 1 : « Le premier adversaire », réussir 3 quêtes
  d'histoire avec un lutteur de rareté épique ou plus dans Mon équipe (histoire finie : un palier de saison sportive
  franchi compte). Tant qu'elle est en cours, un **œuf scintillant** gravite autour du rond de la montre ; après `oeufInactiviteMs` (10 s) sans toucher l'écran, JARVIS le rattrape et le range : l'œuf
  devient un de ses deux choix (à la place de « Aide et support ») et JARVIS prévient le joueur à sa reprise.
  Quête réussie : le personnage est en alerte et remet un booster épique et sa carte mystère (Darius : sa carte ;
  déjà possédée : une carte légendaire). 5 easter eggs au plus dans le jeu (`easterEggsMax`) ; les quatre autres
  (facteur, forgeron, gardien, forain) sont codées (08/12/2026, `REGLES.mystere.quetes`) : « La lettre perdue »
  (Défi du jour 3 jours d'affilée), « Le marteau du champion » (2 cartes Champion du Monde à 3 étoiles ou plus),
  « Le casier n° 13 » (3 paliers de la saison sportive, récompense à prendre dans le casier caché derrière le
  Vestiaire, verrouillé jusque-là), « L'invité surprise » (4 quêtes de l'événement en cours ; perdue si l'événement
  finit). Ces personnages (`persosCadeau`) donnent un booster rare à la première rencontre ; le facteur
  propose sa quête aussitôt (`propositionImmediate`), les autres quand le joueur revient après les avoir perdus de
  vue (`distancePerduDeVue`, ou changement de lieu). Choix « Plus tard » : le personnage retrouve sa fenêtre
  habituelle jusqu'au changement de lieu. Leur carte mystère est la carte du créateur qui les incarne
  (`REGLES.mystere.cartes` : Resul, Tony, Eric en Classique, Marwan en Nemea) ; déjà possédée : une carte légendaire. Détails dans
  docs/monde-ouvert/CARTE.md.
- **Fusion d'objets à la Forge du monde** (Corentin, 08/12/2026) : chez Tony, le forgeron, choix « Fusionner des
  objets ». **3 objets identiques du sac + 25 pièces = 1 objet de niveau II ; 3 objets II identiques + 75 pièces =
  1 objet de niveau III.** Résultat certain, rien au-dessus du niveau III, confirmation avant de fusionner. Seuls
  les **objets classiques** fusionnent (pas les séries d'événement Nemea et Noël) ; les objets posés sur une carte ne
  comptent pas. Seulement dans le monde ouvert, pas dans les menus habituels. Chiffres : `REGLES.objets.fusion` ;
  règles : `src/moteur/fusion-objets.ts` ; tests : `tests/fusion-objets.test.ts`.
- **Ponts et fantômes du monde** (Corentin, 08/12/2026) : les îles sont reliées au village par des ponts. Au milieu d'un pont, 1 à 3 fantômes barrent le passage : s'approcher lance un dialogue puis un combat impossible à refuser (coach du joueur contre la carte du fantôme). Victoire : le fantôme disparaît pour de bon, pièces gagnées (et un objet classique pour certains) ; défaite : retour au début du pont, nouvel essai libre. Premier pont, vers l'Île Montagne : un seul fantôme, Tengiz (facile, 40 pièces et un objet de niveau I) ; Pedro et les autres garderont les ponts suivants. Chiffres dans `REGLES.ponts`, règles dans `src/moteur/ponts.ts`. Détail dans `docs/monde-ouvert/CARTE.md`.
- **Route des Nations et Cocoach** (Corentin, 08/12/2026) : un chemin part de l'est du village, sous l'École des lutteurs. Au milieu, **Cocoach** barre le passage une seule fois : dialogue puis combat impossible à refuser. Le joueur **choisit son lutteur dans son équipe** (équipe vide : son coach) et affronte la carte Classique de Cocoach (ordinateur facile). **Gagné ou perdu, Cocoach donne un conseil et s'écarte pour de bon** ; 40 pièces seulement si le combat est gagné, pas de nouveau combat. Au bout du chemin, l'entrée de la Route ouvre la **Carrière**. Ensuite Cocoach attend près de l'entrée : à **chaque nation battue en Carrière**, il félicite le joueur une fois, avec **20 pièces par nation** et **une astuce de jeu** (une par nation, 12 en tout). Chiffres et textes : `REGLES.ponts['pont-nations']` et `REGLES.routeNations` ; règles : `src/moteur/ponts.ts` et `src/moteur/route-nations.ts`.
- **Refuser ou passer un combat du monde** (Corentin, 09/12/2026) : toute fenêtre de dialogue qui propose un combat (fantôme de pont, Cocoach, Rival, coureur, Île des Lutteurs, Malik, Défi du jour) porte une **petite croix « Refuser »** en haut à droite de la bulle des choix. Le combat n'est alors pas lancé et le joueur n'avance pas : devant un fantôme de pont, il repart du début du pont. Cette règle remplace « combat impossible à refuser ». Provisoire, **dans l'aperçu d'essai seulement** : un bouton « Passer (victoire) » donne la victoire et ses récompenses sans jouer le combat (sauf le Défi du jour), tant que le mode combat n'a pas son nouveau modèle.
- **Boutons du monde** (Corentin, 09/12/2026) : en haut à gauche, les informations (nom du lieu, pièces, objectif) ; en haut à droite, une **mini-carte ronde** centrée sur le joueur (sol, chemins, bâtiments, personnages, et en orange les endroits « à faire », ramenés sur le bord quand ils sont loin) : la toucher ouvre la Carte ; le signe du jour ou de la nuit est posé sur son bord. En bas, sous le pouce, une barre de trois boutons : **Menus, Sac** (pastille : objets rares portés sur 10) **et Quêtes**. Réglages : `REGLES.monde.miniCarte`.
- **Mini-flèche de la mini-carte** (Corentin, 10/12/2026) : sur la mini-carte, une petite flèche orange part du point du joueur et montre la direction où son personnage regarde (nord en haut). Règle : `directionMiniCarte` (`src/moteur/monde.ts`).
- **Carte en grand** (Corentin, 09/12/2026) : toucher la mini-carte ouvre la Carte. Vue **Île** : le plan de l'île entière avec sa vraie côte, ses chemins, ses maisons, ses passages, les personnages, « tu es ici », et en orange ce qui est à faire ; dessous, la liste **« À faire »** (4 lignes au plus, la plus urgente en premier : cadeau du jour, récompenses à ouvrir, Défi du jour, personnage qui attend, arbitre, Malik), chacune avec un bouton **« Y aller »** qui referme la carte et pose une flèche vers l'endroit, jusqu'à ce que le joueur y soit. Vue **Archipel** (recul maximum) : toutes les îles et leurs liens (pont, navette, bateau des événements) ; toucher une île ouverte y emmène, une île fermée dit pourquoi (« Ouvre d'abord son pont »). Un quai ouvre directement la vue Archipel. **Trois styles** : Maquette (par défaut), Parchemin, Hologramme ; un petit bouton en haut de la carte passe de l'un à l'autre, le choix est gardé et se change aussi dans le Profil. La mini-carte montre la vraie côte de l'île. Réglages : `REGLES.monde.carteGrande`.
- **On marche partout** (Corentin, 09/12/2026) : sur une île, aucune zone n'est fermée à cause d'un événement à venir. Un élément qui change avec le temps (le bunker) existe en **deux versions visibles, fermée puis ouverte**, au même endroit : le joueur peut explorer toute l'île, en faire le tour, et comprend que quelque chose changera un jour. Seuls arrêtent le joueur : le décor (arbres, rochers, sommets), la mer, et un gardien de pont tant qu'il n'est pas battu.
- **Toto** (Corentin, 10/12/2026 ; scénario revu le même jour), le meilleur ami de Coco. Chaque semaine (lundi → dimanche), sur **une seule île** ouverte au joueur, différente de la semaine d'avant (île principale, Montagne, Compétition, Sociale, Sable, à tour de rôle), il a **perdu** une affaire « empruntée » à Coco. Aucun signe ne le montre : il faut le chercher. L'histoire de la semaine : 1) le joueur trouve Toto, qui avoue avoir emprunté puis perdu l'affaire de Coco et demande de l'aide ; 2) l'affaire traîne ailleurs sur l'île (elle n'est posée et visible que pendant cette étape) : le joueur la trouve et la **ramasse** ; pendant ce temps Toto cherche dans un autre coin de l'île ; 3) le joueur retrouve Toto et la lui montre : Toto le remercie et lui propose de l'essayer **au dojo du Club** (île principale) ; 4) au dojo, Toto **défie** le joueur (duel de lutte libre, niveau fort, grade 2) : le joueur combat avec **son coach, équipé de l'affaire de Coco** le temps du combat (elle prend la place de l'objet du même emplacement). **Gagné** : Toto, encore étourdi, félicite, remercie pour le coup de main et repart **sans reprendre** l'affaire : le joueur la garde (un objet de lutteur **Nemea de niveau II**, et de **niveau III une semaine sur quatre**, l'édition spéciale de Coco). **Perdu** : Toto encourage le joueur, reprend l'affaire et laisse un petit lot de consolation (30 pièces) ; « la semaine prochaine, on se recroisera peut-être ». Un seul duel par semaine, pas de revanche. L'affaire change chaque semaine, à tour de rôle : chaussures (la première), corde à sauter, casque, écouteurs, serviette, haltères. Tant que le duel n'est pas joué, l'affaire ramassée n'est pas dans la collection du joueur : il la porte seulement. À venir (décidé, pas encore fait) : d'autres lieux de rendez-vous pour le duel (plage de lutte sur sable, carrière, combat classé qui ne compte pas). Règles : `src/moteur/toto.ts` ; chiffres et textes : `REGLES.toto`.
- **Caméra de suivi et monde en boule** (Corentin, 10/12/2026 ; règles dans `src/moteur/camera-suivi.ts`, chiffres dans
  `REGLES.monde.camera.suivi3e` et `REGLES.monde.globe`). Deux caméras (revu le 10/12/2026 après l'essai sur iPhone) : « Vue de
  haut » (l'ancienne) et « Dans mon dos » (par défaut : la caméra se place derrière le lutteur et y revient toute seule). **Le
  premier doigt posé, où qu'il soit, fait marcher ; seul un deuxième doigt posé en même temps fait tourner et monter la caméra** ;
  dès qu'il est lâché, elle revient dans le dos du lutteur (même à l'arrêt) et reprend son inclinaison. Un ancien réglage « je
  tourne au doigt » gardé dans une sauvegarde se lit « Dans mon dos ». **Cadrage** : les pieds du lutteur sont à 43,5 % de la
  hauteur de l'écran en partant du bas (`piedsEcran`, entre 42 et 45 %), au-dessus des 2/5 : le pouce ne le cache plus. **La caméra ne traverse jamais le terrain, ni son regard** (Corentin, iPhone, 10/12/2026 ; `suivi3e.regard`) : si une butte la sépare du lutteur, elle se rapproche de lui (jusqu'à 30 % de sa distance), puis monte juste assez pour passer au-dessus ; elle le vise alors lui-même, et revient en douceur. Quatre formes du monde : plat, légèrement
  bombé, globe, petite planète (par défaut). Seul le dessin est courbé : les règles, les distances et la carte restent celles d'un
  monde plat. Dans les maisons : toujours vue de haut et sol plat. Sur les ponts : au plus « légèrement bombé ». Le réglage se fait
  sur la **Caméra de Corentin**, posée dans sa maison (« Régler la caméra », « Changer la forme du monde ») ; il est gardé dans la
  sauvegarde (`vueMonde`).
- **Style du monde (Corentin, 10/12/2026)** : le monde ouvert a deux styles, au choix du joueur sur la Caméra de Corentin
  (« Régler le monde », puis « Changer le style du monde ») : le **nouveau style** (par défaut : couleurs chaudes, ombres fines, mer vivante, sols
  peints, décors modelés et peints) et le **style simple** (les volumes d'avant, plus léger pour un téléphone qui peine).
  Le choix est gardé dans la sauvegarde ; le lieu se redessine tout de suite, le joueur ne bouge pas. En ville (New York), les
  immeubles et les arbres sont refaits autour du joueur, carré par carré, et rendus aux volumes simples plus loin (le
  brouillard cache le reste). **Sécurité fluidité** : si le jeu passe sous 40 images par seconde pendant 6 secondes, il
  s'allège tout seul d'un niveau (ville refaite moins loin, ombres moins fines puis éteintes, image moins fine), sans
  jamais remonter pendant la partie ; quatre niveaux (`REGLES.monde.style.fluidite`). Chiffres :
  `REGLES.monde.style` ; règles : `src/moteur/camera-suivi.ts` ; dessin : `src/monde/style.ts`, `src/monde/peint.ts`.
- **Endroits fermés : JARVIS explique** (Corentin, 10/12/2026 ; règles dans `src/moteur/ferme.ts`, textes dans `REGLES.monde.fermes`, affichage dans `src/page/ecrans/holo-jarvis.ts`). Quand le joueur bute sur un endroit fermé ou touche son bouton, un **petit hologramme de JARVIS** apparaît à côté de l'obstacle avec une bulle : **pourquoi** c'est fermé, et **quoi faire** pour l'ouvrir. La bulle se referme d'un toucher, ou seule après 10 secondes. Cas recensés : **pont gardé** (à l'arrivée sur le pont : qui le garde, combien de gardiens restent, où il mène) ; **Route des Nations** (Cocoach laisse passer après un combat, gagné ou perdu) ; **rocher du bunker** (il garde son mystère, Corentin, 10/12/2026 : « Un gros rocher, un cocotier planté dessus. Bizarre… on dirait que ça sonne creux. Rien ne bouge. Pour l'instant. » ; JARVIS ne dit pas comment l'ouvrir) ; **île pas encore reliée**, touchée sur la Carte de l'archipel (quel pont ouvrir, qui battre) ; **Île des Lutteurs** (les ponts qui restent à ouvrir) ; **Île d'événement sans bateau** (revenir pendant un événement). Les autres refus gardent leur réponse dite par un personnage (stand d'événement fermé, Défi du jour avant les premiers combats, fantôme de l'Île des Lutteurs qui ne combat pas aujourd'hui).
- **Les ponts disent où ils mènent** (Corentin, 10/12/2026 ; règles dans `src/moteur/destination-pont.ts`, texte dans `REGLES.monde.pontVers`). Le nom qui flotte au-dessus d'une entrée de pont donne sa destination : « **Pont → Île du Sable** » sur l'Île principale, « **Pont → Île principale** » sur les îles ; le bouton dit « Traverser · Pont → Île du Sable ». À chaque entrée de pont, un **panneau de bois taillé en flèche** pointe vers le pont. Vrai pour les quatre ponts, par leurs deux bouts (un test le vérifie pour tout pont ajouté). La Route des Nations garde son nom, qui dit déjà où elle mène.
- **Zone d'entrée devant une porte** (Corentin, 10/12/2026 ; règles dans `src/moteur/entree-zone.ts`, chiffres dans `REGLES.monde.zoneEntree`). Le bouton « Entrer · Forge » reste. En plus, quand le joueur est devant la porte, un **rond** apparaît au sol (1,3 m de rayon) ; s'il marche dessus, le rond **se remplit comme une jauge en 1 seconde**, puis le joueur est transporté dans le bâtiment (même effet que le bouton). S'il sort du rond, la jauge retombe (trois fois plus vite). Même chose sur le paillasson vert « Sortir » d'une salle. **On ne rentre pas aussitôt en ressortant** : la porte par laquelle on vient d'arriver ne se réarme que lorsque le joueur s'en est éloigné une fois (plus de 1,9 m). Une fenêtre ouverte arrête la jauge. Les ponts et les bateaux gardent leur bouton seul.
- **Ciel vivant** (Corentin, 10/12/2026 ; règles dans `src/moteur/ciel-vivant.ts`, dessin dans `src/monde/ciel.ts`, chiffres dans `REGLES.monde.ciel.vivant`). En caméra « Dans mon dos », le ciel n'est plus vide : un **dégradé** (plus clair à l'horizon, plus foncé en haut, selon le jour, le soleil doré ou la nuit), le **soleil** le jour et la **lune** la nuit, placés du côté d'où vient la lumière (les ombres partent à l'opposé), 14 **nuages** taillés en facettes qui dérivent lentement, des **étoiles** qui scintillent la nuit, 5 **mouettes** qui tournent au loin le jour. Tout est dessiné par le code (aucune image), environ 1 500 triangles, sans traitement d'image. Le monde étant dessiné en boule, le ciel n'est pas courbé : il est rangé dans la « bande » de ciel visible au-dessus de l'horizon de la boule (le soleil y est bas le matin et le soir, haut à midi). En vue de haut et dans les maisons, on ne voit pas le ciel : il n'est pas dessiné.
- **Papa de Coco** (Corentin, 09/12/2026) : toujours une caméra sur lui. Il apparaît après un grand accomplissement, **une carrière terminée ou une saison terminée**, et attend sur l'île où se trouve le joueur (île principale, Montagne, Compétition, Sociale ou Sable ; sinon l'île principale), avec un signe d'alerte, sans barrer le passage. Il raconte **une anecdote** (5, dans l'ordre ; la cinquième est une question, « Comment tu as connu Coco ? », à trois réponses, posée une seule fois), puis donne rendez-vous à la **Maison de Coco** : là, il offre **un booster rare et un objet** de niveau I tiré au hasard. **Un cadeau par anecdote, 5 au plus** ; ensuite il revient à chaque accomplissement raconter une anecdote, sans rendez-vous ni cadeau. Un seul accomplissement est fêté à la fois ; les suivants attendent leur tour. Réglages : `REGLES.papaCoco`.
- **Île d'événement** (Corentin, 08/12/2026) : on la rejoint par un **petit bateau au Port** de l'Île principale, qui n'est là que pendant un événement (Noël, Nemea, Yalouz ; l'édition limitée Nemea, hors événement, ne le fait pas venir ; toujours là dans l'aperçu d'essai). Sur l'île : une boîte aux lettres, le panneau du **Tournoi de Noël** (il ouvre l'écran du tournoi), le bateau du retour, et **un stand par événement**, côte à côte : le **Marché de Noël** tenu par **Jo en tenue de Noël**, le **stand Nemea** (Marwan et Johnny), le **stand Yalouz** (Yalouz et Yanis). Les forains ne sont là que si leur stand est ouvert ; fermé, le comptoir reste, vide, avec son panneau « De retour au prochain événement ». Chaque forain n'ouvre que le rayon de son stand. **Entre stands ouverts, les nouveaux remercient ceux qui étaient là avant eux et les anciens annoncent les nouveaux** (ordre d'arrivée : Noël, Nemea, Yalouz). Les forains de la Boutique (Marwan et Johnny) **restent aussi à la Boutique** (choix de Corentin : « les deux »). Textes et réglages : `REGLES.ileEvenement` ; règles : `src/moteur/ile-evenement.ts` ; tests : `tests/ile-evenement.test.ts`. Le Tournoi de Noël a besoin du serveur : il n'est pas jouable dans l'aperçu d'essai.
- **Ponts et îles Compétition, Sociale et du Sable** (Corentin, 08/12/2026) : trois nouveaux ponts partent de l'Île principale, de plus en plus durs. **Pont de l'Île Compétition** (au nord depuis le 09/12/2026) : Pedro en fantôme (ordinateur normal, 60 pièces et un objet de niveau I). **Pont de l'Île Sociale** (nord-est) : deux fantômes, les champions d'Afrique et d'Ouzbékistan de la Carrière, Bakary N'Dale puis Jasur Rakhimel (normal, 60 pièces chacun, un objet de niveau I au dernier). **Pont de l'Île du Sable** (sud) : trois fantômes, les champions du Kirghizistan, d'Iran et de Géorgie, Almaz Terekov, Kian Rostavari puis Levan Kvaratskhelia (80 pièces chacun, le dernier en ordinateur fort, un objet de niveau II au dernier). Sur l'**Île Compétition** : la Salle des tournois, le Stade du Championnat, la Tour du Classement, le Village de la Saison sportive. Sur l'**Île Sociale** : le Tapis des amis, le Café des lutteurs (chat), la Scène des Créateurs (Challenge ton Créateur). Sur l'**Île du Sable** : le panneau « Arrive bientôt » et Christophe, le guide de l'île. Sur l'**Île Montagne** : Yalouz et Yanis donnent des conseils. Pendant les essais, tous les ponts sont accessibles d'emblée ; le verrouillage par l'histoire viendra ensuite. L'îlot du vieux sage est reporté. Chiffres : `REGLES.ponts` ; lieux : `src/monde/lieux.ts`.
- **Le sac à dos, l'effectif du Club et l'équipe** (Corentin, 08/12/2026). Trois étages : la **Collection** (toutes mes cartes), l'**effectif de Mon Club** (les lutteurs que j'y ai recrutés) et le **sac à dos** (mon coach et mon équipe, que je porte dans le monde). Dans le monde, le bouton « Sac », à côté de « Carte », montre le coach et l'équipe ; un appui sur une carte ou sur une place vide ouvre l'effectif du Club, et le lutteur choisi prend la place : **on n'échange que contre un lutteur du Club**, et la carte sortie retourne au Club à la place de celle qui entre (une place vide : la carte quitte simplement le Club). Tant que le Club n'est pas ouvert, on choisit librement dans la Collection. Cette règle **ne vaut que dans le monde** : l'écran Collection reste libre (à analyser plus tard). **Effectif du Club : 25 places au plus**, par le niveau du Club : une par niveau jusqu'au niveau 10, puis une tous les 2 niveaux du niveau 12 au niveau 40. **Équipe** : un coach et 3 lutteurs au départ ; la 4e et la 5e place s'ouvrent par **deux chemins**, la quête d'histoire (« Premier tournoi », « Conquête ») ou le niveau du Club (3 et 6). **Carte gagnée** dans le monde : s'il reste une place dans l'équipe, le jeu propose de l'y ajouter (« Ajouter à mon équipe » ou « Plus tard ») ; sinon, s'il reste une place au Club, de l'y mettre (« Mettre au Club ») ; sinon elle reste simplement dans la Collection. Un paquet qui donne plusieurs cartes nouvelles les propose l'une après l'autre. **Avant un combat du monde** (fantôme de pont, Malik) : « Commencer avec mon coach » ou « Faire intervenir mon équipe » (on choisit alors un lutteur de l'équipe) ; Cocoach garde son choix d'équipe. Chiffres : `REGLES.club.placesMax`, `placesEnPlus`, `REGLES.equipe.niveauxClubPlaces` ; règles : `src/page/sac.ts`, `src/page/mon-equipe.ts`, `src/page/collection.ts`.
- **L'Île des Lutteurs, la ville vivante** (Corentin, 08/12/2026). Une dernière île qui change avec le temps. **Accès** : par la navette, une fois les quatre ponts ouverts (Montagne, Compétition, Sociale, Sable) ; le Calendrier du Port et la Carte de l'archipel l'annoncent. **Codé** : l'île, son quai, sa boîte aux lettres, son panneau (il rappelle la règle et le compte de la semaine) et **les cinq fantômes de la semaine** (règles : `src/moteur/ile-lutteurs.ts`). Cinq fantômes sont présents toute la semaine et changent chaque lundi ; pour l'instant ce sont des bots (pseudo fictif et habillage tirés au hasard parmi les fantômes des ponts), plus tard les avatars des amis et du club du joueur (pseudo affiché, chacun peut refuser d'apparaître). **Du lundi au vendredi**, un seul fantôme accepte le combat chaque jour, dans un ordre secret tiré au hasard chaque semaine : le joueur fait le tour pour le trouver, sans indice (les autres répondent « pas aujourd'hui »). **Un seul combat par jour** : perdu, la journée est passée. **Le week-end**, rattrapage : 3 combats en tout (gagnés ou perdus), contre les fantômes pas encore battus, au choix. Force comme Malik : elle monte à chaque victoire de la semaine (tranquille, sérieux, à fond, puis carte Légendaire, puis Champion du Monde). Le joueur combat avec son coach ou une carte de son équipe. **Gains** : 40 pièces par fantôme battu ; les cinq battus dans la semaine : une **carte mystère** (une carte au hasard de la collection Classique : les cartes Classique, et les Épiques et Légendaires de la série de base) et un booster de l'événement en cours ou passé (aujourd'hui le booster de Noël), à ouvrir à la boîte aux lettres de l'île. Pas de revanche, pas de jetons d'événement. **À planifier** : l'avant-première des cartes d'un événement futur. Ensuite : le rendez-vous de la semaine, le décor de saison, puis les vrais joueurs (serveur, hors de la branche d'essai). Chiffres : `REGLES.ileLutteurs`, `REGLES.voyage.escales` (accès).
- **Taille des personnages et zoom de la scène** (Corentin, 09/12/2026) : les personnages (le joueur, les habitants, les fantômes) font environ 1,8 cm de haut sur un téléphone au zoom normal (avant : 1,1 cm). Ce sont eux qui sont plus grands : la caméra n'est pas rapprochée, on voit autant de décor qu'avant. Le zoom de la scène suit le joueur : **normal** près d'un élément du décor (et dans une salle), **x 0,8** (plus large) quand il s'éloigne de tout, **x 1,4** pendant une interaction ou un dialogue ; il change en douceur. En dialogue, la vue remonte un peu pour que le joueur et celui à qui il parle restent visibles sous la fenêtre. Les noms des éléments restent entiers au bord de l'écran. Chiffres : `REGLES.monde.camera`, `REGLES.monde.personnage`.
- **Portraits de dialogue** (Corentin, 09/12/2026) : comme les modèles 3D ne rendent pas les traits du visage, la fenêtre de dialogue montre l'illustration du personnage (buste, 104 px, coins arrondis) avec une expression parmi six : neutre, content, surpris, défi, déçu, rire. L'expression est choisie d'après la phrase (mots-clés, `humeurDuTexte`) ; un fantôme de pont a toujours l'air de défi. Neuf personnages ont leurs planches (Christophe, Coach Davi, Eric, Jo, Malik, Quentin, Resul, Tengiz, Tony : `EXPRESSIONS_MONDE`) ; les autres gardent leur petit visage rond, en attendant leurs planches. Les planches viennent de ChatGPT (grille 3 × 2), découpées par `outils/importer_expressions.py`.
- **Portraits de dialogue : mots-clés et douze expressions** (Corentin, 09/12/2026) : l'expression est choisie par une liste de mots-clés rangée par expression, dans `REGLES.monde.humeurs` (on peut y ajouter un mot sans toucher au code). On lit la liste de haut en bas, la première expression dont un mot est dans la phrase gagne : rire, fatigué, encourage, défi, fier, malicieux, déçu, surpris, content, pensif, explique ; aucun mot : neutre. Six expressions s'ajoutent aux six premières : **explique** (règles, astuces, horaires), **malicieux** (secret, quête mystère, « chut »), **fier** (bravo, réussi, bonne réponse), **encourage** (erreur, « ça arrive », « il te reste »), **fatigué** (« rincé »), **pensif** (il pose une question). Elles demandent une deuxième planche par personnage (`<nom>-expressions-2.png`, personnages déclarés dans `EXPRESSIONS_SUITE`) ; tant qu'elle n'est pas là, le personnage montre l'expression de repli (explique, encourage, pensif → neutre ; fier → content ; malicieux → rire ; fatigué → déçu).
- **Dialogues en bulles** (Corentin, 09/12/2026, validé) : quand un personnage parle, sa phrase est dans une bulle de discussion avec sa petite pointe, son buste détouré (sans fond) posé sur la bulle à gauche et qui dépasse en haut. Les choix du joueur sont dans une deuxième bulle, sa bulle de réponse, avec le buste de son personnage à droite. **La bulle prend la couleur du personnage qui parle** (une couleur par personnage, `REGLES.monde.bulles.couleurs` ; personnage sans couleur : bleu nuit et doré). Deux styles : **sombre** (par défaut : la couleur du personnage, foncée, liseré clair) et **vif** (dégradé de couleurs franches, liseré blanc, bulle de réponse verte), à choisir dans Profil → Réglages (« Bulles de dialogue en couleurs vives »). Les portraits sont détourés à l'import (`outils/importer_expressions.py`). Un personnage sans planche garde son visage rond sur la bulle ; un bâtiment sans personnage garde l'ancienne fenêtre.
- **Personnage du joueur** (Corentin, 09/12/2026) : au début de l'aventure (première entrée dans le monde), une fenêtre « Qui es-tu, Coach ? » propose **Lutteur** ou **Lutteuse**, côte à côte, chacun avec son portrait (l'aventurier, l'aventurière). Un joueur qui a déjà commencé reçoit la question à sa prochaine entrée dans le monde ; tant qu'il n'a pas choisi, elle revient. Le choix se change dans Profil → Réglages (« Mon personnage »). Il décide du buste de la bulle de réponse et de sa couleur, et les personnages peuvent accorder leurs phrases (« il » / « elle », `selonAvatar`). Plus tard : d'autres tenues à débloquer, et le modèle 3D qui suit le choix. Gardé dans la sauvegarde (`avatar`, `bulles`).
- **Rôle d'un personnage** (Corentin, 09/12/2026) : dans les bulles, le rôle d'un personnage (« le facteur », « l'entraînement ») n'est présenté qu'à la première rencontre, sur un onglet à sa couleur posé au-dessus de la bulle ; le titre de la bulle est son nom seul (« Resul »). Aux rencontres suivantes, seul le nom reste. Deux rôles d'un même personnage (Resul le facteur, Resul le professeur) sont présentés chacun une fois. Gardé dans la sauvegarde (`rencontres`).
- **Décor infranchissable** (Corentin, 09/12/2026) : le joueur ne traverse ni les arbres, ni les rochers, ni le flanc d'un sommet hors de son sentier (voir « Sentiers et points de vue ») ; il glisse autour. Tout le décor planté vient d'une seule liste (`decorDuLieu`, `src/moteur/monde.ts`) qui sert au dessin et aux collisions : un élément de décor ajouté à cette liste arrête le joueur d'office. Les entrées de pont (poteaux et linteau) sont plus hautes que les personnages : la tête ne touche plus la barre. Chiffres : `REGLES.monde.decor`.
- **Vitesse de déplacement dans le monde** (Corentin, 08/12/2026) : marche à 3 m/s (au lieu de 2,2), course à 7,5 m/s (au lieu de 5,5), et la course se déclenche dès 55 pixels de glissement (au lieu de 70). À revoir avec les modèles 3D (l'animation de marche suit la vitesse). Chiffres : `REGLES.monde.vitesseMarche`, `vitesseCourse`, `glisserCourse`.
- **Îles agrandies** (Corentin, 10/12/2026) : l'île principale, puis les six autres îles où l'on marche dehors (Montagne, Compétition, Sociale, Sable, Île des Lutteurs, Île d'événement), sont 1,5 fois plus grandes (côte, reliefs, chemins), et leurs bâtiments, personnages, ponts, quais, panneaux, cachettes, objets cachés et étals sont replacés aux mêmes endroits de la carte, donc 1,5 fois plus espacés ; la taille des bâtiments, des personnages et du tapis de l'Île d'événement ne change pas, ni les ponts, ni les salles. Les chemins arrivent toujours devant les portes ; sur l'Île Montagne, le chemin en anneau passe à 7,5 m de la côte (au lieu de 5). Pour que les trajets ne soient pas pénibles : marche à 3,6 m/s et course à 9,4 m/s (environ +25 %). Outil : `outils/agrandir-ile.py` (une seule fois par île).
- **Les noms et les boutons du haut** (Corentin, 08/12/2026) : un nom du monde ne passe jamais sous les boutons du haut de l'écran (Menus, objectif, Carte, Sac, pièces) ; là, il est caché, et revient dès que son élément redescend à l'écran (la flèche d'aide continue de montrer un élément en alerte). Règle : `etiquetteSousBoutons` (`src/moteur/monde.ts`), chiffres : `REGLES.monde.etiquette.bandeau`. 
- **Sauvegarde automatique de la position** (Corentin, 08/12/2026). Le jeu note tout seul où est le joueur dans le monde (lieu et endroit) : à chaque changement de lieu, quand il quitte le monde (combat) ou le jeu (autre application, écran éteint), et toutes les 30 secondes s'il s'est éloigné d'au moins 2 mètres. Un petit signal « Position sauvegardée », en bas à gauche, prévient le joueur (changement de lieu et note régulière). **Au retour dans le jeu, il réapparaît au même endroit** ; sur un pont, les fantômes battus le restent, il se retrouve donc **devant le fantôme suivant**. Si le lieu n'est plus accessible (bateau des événements reparti, pont pas ouvert, lieu inconnu de la version), il réapparaît au **quai de l'Île principale**. La position fait partie de la sauvegarde du joueur : elle suivra son compte sur un autre appareil une fois le monde relié au serveur (pas sur la branche d'essai). Chiffres : `REGLES.monde.position` ; règles : `src/moteur/position.ts`.
- **Voyage rapide : la navette, la Carte de l'archipel et le Calendrier des bateaux** (Corentin, 08/12/2026). Une navette (un bateau) relie les îles. Elle dessert une île **dès que le joueur a ouvert son pont** (tous ses fantômes battus) : le pont ne se marche qu'une fois. L'Île principale est toujours desservie ; l'Île d'événement seulement quand le bateau des événements est là. On voyage d'un toucher sur la **Carte de l'archipel**, qu'on ouvre de trois façons : le bouton « Carte » toujours à l'écran, le quai « Navette » de chaque île, ou le Port de l'Île principale. La Carte ne propose jamais l'île où l'on est déjà, et annonce les îles pas encore desservies. Le joueur arrive devant le quai de l'île choisie. Au Port, le **Calendrier des bateaux** annonce les navettes disponibles, celles qui le seront bientôt (pont à ouvrir), et les passages du bateau des événements : ceux en cours (avec leur dernier jour) et les prochains (avec leurs dates). Réglages : `REGLES.voyage` ; règles : `src/moteur/voyage.ts`.
- **Fenêtres d'interaction au thème de l'élément** (Corentin, 09/12/2026). Hors dialogues (qui restent en bulles), la fenêtre d'un élément du monde prend son thème. **Objets : leur matière** : panneau et tableau en bois (planches, clous), boîte aux lettres en lettre par avion (liseré rouge et bleu), navette, bateaux et ponts en ticket de bateau, coffre en bois sombre et or, casiers en porte de métal. **Bâtiments : une enseigne** à la couleur du bâtiment (Boutique rouge, Club bleu, Forge fer, Vestiaire bleu ciel, Kiosque orange…). L'image du haut est retirée et remplacée par une **icône du jeu** quand il en existe une qui convient (`REGLES.monde.fenetres.icones`) ; sinon pas d'icône. Un personnage n'a pas de thème. Règle : `themeFenetre` (`src/moteur/monde.ts`) ; couleurs et icônes : `REGLES.monde.fenetres`.
- **Les tenues du joueur dans le monde ouvert** (Corentin, 09/12/2026). Trois tenues : **aventure** (celle du départ), **sport** (gagnée à la première victoire après le tutoriel, tout combat compte, hors tutoriel et parties d'essai) et **Beach Wrestling** (gagnée à la première victoire d'un combat lancé sur l'Île du Sable ou contre un gardien du pont du Sable, en attendant les combats sur l'île ; `REGLES.tenues.beach.lieux`). Une tenue gagnée est annoncée au retour dans le monde. On change de tenue au casier **« Mes tenues » du Vestiaire** : les tenues gagnées se mettent d'un appui, les autres disent comment les gagner. Le buste du joueur dans les bulles de dialogue suit la tenue portée (image `ui/joueur-<personnage>-<tenue>.webp` ; tant qu'elle n'est pas dessinée, le buste de départ). Réglages : `REGLES.tenues` ; règles : `src/moteur/tenues.ts`.
  - **La tenue choisie s'impose partout** (Corentin, QCM du 17/12/2026, confirmé le 22/12/2026 : « Oui, partout »). Le personnage 3D du joueur porte la tenue choisie au casier, quel que soit le monde : « Tenue de sport » = l'aventurier ou l'aventurière en sport, « Tenue Beach Wrestling » = en maillot de bain. La « Tenue d'aventure » (celle du début) veut dire **rien choisi** : la tenue suit le monde (maillot de bain à Saint-Barth, sport à New York, tenue de base au Japon). Un skin porté passe toujours avant. Le personnage change dès l'appui dans « Mon lutteur », sans quitter le monde ; la même tenue sert dans la scène du combat BD (le Tapis Libre a son propre lutteur). Réglage : `REGLES.monde.modeles.tenueDuCasier` ; règle : `modeleAventurier` (`src/moteur/modeles-monde.ts`) ; test : `tests/modeles-monde.test.ts`.
- **Les skins du joueur dans le monde ouvert** (Corentin, 10/12/2026). Un skin est l'apparence 3D d'une **personne réelle** du jeu, que le joueur porte à la place de son personnage. Un skin n'est proposé que si le joueur **possède une carte de la personne, n'importe laquelle** (Créateur, Classique, Noël, Summer, marque, Grand Champion). **Carte dont l'illustration montre plusieurs personnes** (Corentin, 10/12/2026) : elle donne le skin de la personne que le **nom de la carte** désigne ; si le nom désigne les deux, les deux skins ; si le nom désigne une équipe, aucun (« JO & PROZIS » : Jo ; « Cocoach » au stand WBC : Cocoach ; « StickiFlo » : StickiFlo ; « TEAM NEMEA » et « TEAM WARRIOR » : aucun ; `REGLES.skins.cartesAPlusieurs`) ; il est **gratuit**. Les skins sont **filtrés par le personnage choisi** au début (lutteuse : Jo, Améline, Manon ; lutteur : tous les autres). Toutes les personnes réelles ont un skin, sponsors compris (Marwan, Johnny, Yalouz, Yanis) ; **Team Warrior** (une équipe) n'en a pas ; **Eric** en a deux (tenue officielle, tenue Blackout Academy). Yalouz et Yanis ont une carte Noël, qui donne leur skin. Un skin dont le modèle 3D n'est pas encore rangé dans le jeu n'est pas proposé. Le skin ne change que le personnage en 3D : **le buste des bulles de dialogue reste celui du joueur**. Si le skin porté n'est plus permis, le joueur retrouve son personnage. Le skin porté est sauvegardé (`skin`). **Où on le change** : au casier « Mes tenues » du Vestiaire, une rangée « Skins » sous les tenues (elle n'apparaît que si un skin est proposé) : « Mon personnage » puis une vignette par skin, d'un appui ; le personnage 3D change tout de suite, sans quitter le monde, et il est repris au retour dans le jeu. Et **sur la fiche d'une carte de la personne**, partout (dans le monde et, depuis le 25/12/2026, dans le menu Cartes) : « Porter le skin … », puis « Reprendre mon personnage ». À ne pas confondre avec le « skin de combattant » d'une carte (pastille irisée et hologramme), qui est un style posé sur la carte. Réglages : `REGLES.skins` ; règles : `src/moteur/skins.ts`.
  - **Les cartes gagnées et le Tapis Libre** (0.147.0 ; Corentin, QCM du 25/12/2026, étapes 1 et 2 sur 4). Le skin porté est aussi le lutteur de **« Lutter en solo »**, dans les trois styles (Lutte libre, Folkstyle, Olympique) ; sans skin, c'est la tenue choisie au casier (sport ou plage), et sinon la tenue de sport (`REGLES.skins.tenueTapis`). La photo de la licence, en haut du combat, est celle de la personne. **Un skin change l'apparence, jamais la force** (réponse 3A). Si le joueur porte le skin de Cocoach, un autre coach est au bord du tapis. **À l'ouverture d'un booster**, une carte neuve qui donne un skin l'annonce sous la carte et dans le résumé (« Malik : son skin est à toi », bouton « Le porter ») ; un skin réservé à l'autre personnage n'est pas annoncé. **Sur la fiche de la carte**, ouverte hors du monde, « Lutter avec Malik ▸ » met le skin et ouvre le Tapis Libre ; en quittant, on revient à la Collection. Un combat 3D en cours n'est jamais effacé par un écran qui se redessine tout seul (sauvegarde, photo, cadeau). Règles : `modeleTapisSolo`, `photoTapisSolo`, `skinsAnnonces` (`src/moteur/skins.ts`) ; test : `tests/skins.test.ts`. **Étape 3** (0.151.0, réponse 2A) : **« Lutter en solo » rapporte 1 booster pour chacune des 3 premières victoires du jour** (`REGLES.collection.boostersParJour.tapis`), dans les trois styles et à tous les niveaux ; ensuite, et sur une défaite, rien. Le compteur « Boosters du jour au Tapis Libre : x/3 » est sur la carte d'accueil, sur la carte de fin et dans les Quêtes du jour. Le booster se met dans la boîte à récompenses dès la victoire : « Ouvrir mon booster » l'ouvre tout de suite, sinon il attend. « Contre l'ordinateur » (rubrique Entraînement) et « Tapis Libre » (Aventure) lancent ce même combat, donc le même gain. Aucun booster sur l'écran d'entraînement avec réglages (« Pour le plaisir »), pendant le guide de Cocoach, ni contre un adversaire du monde (qui a ses propres gains). Règles : `boosterTapisSolo`, `sortirBoostersTapis` (`src/page/collection.ts`) ; test : `tests/boosters-tapis.test.ts`. **Étape 4, première partie** (0.153.0, réponse 4A) : **les 10 cartes d'une nation donnent sa tenue**, gratuite, pour le lutteur comme pour la lutteuse ; l'apparence seulement. Elle se porte comme un skin (un seul à la fois), au Tapis Libre, entre amis et dans le monde. C'est la tenue de sport repeinte aux couleurs de la nation (maillot, bandes, liseré : `REGLES.skins.nations`), sans drapeau ni logo de fédération ; le logo WBC reste. Mon lutteur › Tenues, filtre « Nations » : les 12 sont montrées, avec « 7 / 10 cartes » tant que la nation n'est pas complète ; la fiche d'une carte le dit aussi ; la carte qui complète la nation l'annonce à l'ouverture du booster. Une nation qui n'est plus complète (une carte partie) ne donne plus sa tenue : le joueur retrouve son personnage. En ligne, la nation voyage à part du modèle : une version d'avant montre la tenue de sport. Règles : `src/moteur/tenues-nation.ts` ; test : `tests/tenues-nation.test.ts`. À venir : les 10 modèles 3D de personnes réelles qui manquent.
- **Menu simplifié pour tous** (0.141.0, Corentin, 25/12/2026 : « Oui pour tous »). Trois panneaux : **Tapis Libre** (« Lutter en solo », « Entre amis »), **Histoire**, **Luttes du monde** ; en bas **Entraînement, Compétition, Cartes, Boutique** ; en haut JARVIS, le profil (cadeau du jour, récompenses, club, amis, actualités, compte ; un point orange quand quelque chose attend) et les Réglages. Aucun mode retiré. L'ancien menu, décrit à la ligne suivante, devient le **menu classique**, au choix de chaque joueur et par appareil : Profil › Menu classique ; retour par Réglages › Jeu › « Menu simplifié ». Détail : `docs/studio/MENU-LOT-A.md`.
- **Menu « Tapis Libre par défaut » et Luttes du monde** (Corentin, 18/12/2026). Le Tapis Libre (lutte olympique) est le mode par défaut : grande tuile du menu, « Lutter ▸ » lance le combat. L'Aventure et En ligne sont au milieu ; les tuiles numérotées sont 01 Luttes du monde, 02 Ma collection, 03 Boutique, 04 Événements. **Luttes du monde** (`#luttes`) : 12 luttes (olympique, plage, laamb, sambo, universitaire, sumo, à l'huile, bökh, à la culotte, gouren, kurash, chidaoba), chacune avec une fiche (comment on gagne, ce qui change dans le jeu, comment la débloquer, Jouer, défis dans l'aventure, épisodes du studio WATW : long YouTube, court, carrousel). Accès : la lutte olympique et la lutte de plage sont déjà jouables ; le **laamb et le sambo sont ouverts dès le début, gratuitement** ; les autres s'ouvrent quand leur premier défi de l'aventure est réussi. Une lutte ouverte dont le combat n'existe pas encore affiche « Bientôt jouable ». Liste, textes et liens : `REGLES.primeTime.luttes` ; règles : `src/moteur/luttes-monde.ts`. **Écran Tapis Libre** (`#tapis`) : quatre cartes, Contre l'ordinateur (le Tapis Libre habituel, choix du niveau et des règles), Entre amis (bientôt), Entraînement (l'entraînement guidé avec Cocoach, lancé tout de suite) et Défi du jour ; ouvert par la grande tuile du menu ou « Entraînement et défis ▸ », tandis que « Lutter ▸ » lance le combat directement. Textes : `REGLES.primeTime.tapis`.
- **Écran « Mon lutteur »** (`#lutteur`, Corentin, 18/12/2026, étape 1 d'un chantier en 5 étapes). On l'ouvre en touchant le rond du coach dans l'en-tête du menu principal. Couché, en Prime Time : à gauche le lutteur en pied dans sa tenue (ou l'image du skin porté) devant un vestiaire, son niveau de compte et le nombre d'objets gagnés ; à droite 4 onglets. **Apparence** : lutteur ou lutteuse (un skin réservé à l'autre personnage est retiré). **Tenues** : toutes les tenues (gagnées ou avec leur condition) puis les skins proposés, filtres Tout / Tenues / Personnes réelles ; un appui met une tenue (et retire le skin) ou un skin ; un seul objet est porté. Hors du monde, les skins proposés se calculent d'après la liste des modèles rangés dans le jeu. **Célébrations** : les 3 gestes de victoire du Tapis Libre (poings serrés, bras levé, appel au public), pas encore à choisir. **Profil** : pseudo, niveau, nation, quête et victoires de la carte Personnage, liens vers la carte Personnage et Mon compte. Textes : `REGLES.primeTime.lutteur` ; règles : `src/moteur/casier.ts`.
- **Caméra du monde** (Corentin, 09/12/2026) : la vue a reculé de 15 % dans toutes les situations (près d'un bâtiment ou d'un personnage, loin de tout, dans une salle, en dialogue), sans changer d'angle ni la taille des personnages par rapport au décor. Réglage : `REGLES.monde.camera` (recul 15, hauteur 19,6).
- **Les personnages se promènent** (Corentin, 09/12/2026). Tous les personnages du monde marchent au hasard autour de leur point d'apparition : quelques pas (1,1 m par seconde), une pause de 2 à 6 secondes, puis ils repartent. Aucun ne quitte sa zone, dont la taille dépend de son type : un **gardien de pont** va et vient sur toute la largeur de son pont (sans quitter sa ligne, et le pont reste barré tant qu'il n'est pas battu) ; un **rival de l'Île des Lutteurs** a un disque de 4 m ; **Malik** reste sur son tapis (1,8 m) ; les autres ont 2 m dehors et 1 m dans une salle. Quand le joueur approche (distance du regard) ou lui parle, le personnage **s'arrête et le regarde** ; il repart quand le joueur s'éloigne. Son nom et son point d'interaction le suivent ; bloqué par un mur ou un élément, il fait une pause et choisit un autre endroit. À chaque arrivée dans un lieu, chacun repart de son point d'apparition. JARVIS, sur son socle, ne bouge pas. Réglages : `REGLES.monde.pnj` ; règles : `src/moteur/pnj.ts`.
- **L'action de lutte du joueur dans le monde** (Corentin, 10/12/2026 ; premier essai). Le personnage du joueur est affiché avec un modèle 3D (celui de Cocoach ; l'ancien dessin reste en secours si le modèle ne charge pas). Il a **une action de lutte choisie** ; pour l'instant une seule : la **double jambe**. À moins de **3,4 m** d'un personnage qui a un modèle 3D (depuis le 10/12/2026 : tous les créateurs branchés, voir « Les créateurs en 3D » plus bas), un bouton **« Double jambe »** apparaît au-dessus de la barre du bas (ce n'est pas un choix de fenêtre : la limite de deux choix par fenêtre ne change pas). On le touche : le joueur prend sa distance, plonge aux jambes et renverse le personnage sur le dos. L'action dure **1,65 s** en quatre moments (approche, plongeon, renversement, au sol) et finit au sol ; puis les deux **se relèvent** (voir le point suivant). **Les poses suivent une vidéo modèle** (« Correct Double Leg », Corentin, 10/12/2026), image par image : garde basse (dos à 45°, mains basses), pas de pénétration (pied avant loin entre les pieds de l'autre), genou au sol (hanches très basses, jambe arrière allongée, dos redressé, tête contre la hanche, bras autour des genoux), poussée (il remonte, le défenseur se plie par-dessus son épaule), bascule (les hanches du défenseur tombent en arrière), au sol. La durée reste de 1,65 s ; le renversement finit à 1,46 s. Les commandes sont figées jusqu'à ce que le joueur soit relevé et la vue suit les deux lutteurs. Ce qui suit est décrit au point « La suite de la double jambe ». L'action ne donne et ne coûte rien. **Prévu, pas encore fait** : le joueur choisira son action, utilisable sur tous les personnages. Réglages et textes : `REGLES.monde.action` ; règles : `src/moteur/action-monde.ts` ; tests : `tests/action-monde.test.ts`.
- **La suite de la double jambe** (Corentin, 10/12/2026 : « l'action se déclenche, l'autre personne se relève et lance une phrase juste avant de lancer le combat ; il est possible d'attaquer les PNJ qui ne lancent pas de combat : dans ce cas ils réagissent drôlement et font semblant de vouloir lutter »). **Le personnage dit sa phrase pendant qu'il se relève** (Corentin, 10/12/2026 : plus « une fois debout ») : au moment où il commence à rouler, au-dessus de là où il est. Puis, une fois debout :
  - **Le personnage propose un combat, et ce combat est disponible** : sa phrase est déjà dite (elle reste au moins **1,5 s** à l'écran), et **son combat se lance par le même chemin que son dialogue** : sa fenêtre s'ouvre, avec les mêmes conditions et les mêmes choix (« Commencer avec mon lutteur » / « Faire intervenir mon équipe ») ; quand la fenêtre n'a qu'un seul choix et que c'est le combat, il est lancé tout de suite. **Depuis le 11/12/2026 (Corentin) : le combat de tout combattant part tout de suite après l'action, comme si le joueur avait touché « Commencer le combat », avec son lutteur par défaut, même sans lutteur créé (`avecMonLutteur` : tous) ; seule exception, un personnage qui a autre chose à dire d'abord (cadeau, quête). Ce qui suit décrit la règle d'avant.** **Malik** (Corentin, 10/12/2026) : son combat **part tout de suite avec « Mon lutteur »**, sans la fenêtre de choix « mon lutteur / mon équipe » (`REGLES.monde.action.suite.avecMonLutteur`). **Si le joueur n'a pas encore créé son lutteur, la fenêtre de choix reste** (choix prudent, à confirmer par Corentin) ; et si Malik a autre chose à dire d'abord (un cadeau, une quête), c'est cette fenêtre qui reste : rien n'est sauté. Rien ne se lance si le joueur est parti (à plus de **7 m**, dans un autre lieu, sur un autre écran). La double jambe ne donne rien et ne touche à aucun compteur : récompenses et compteurs restent ceux du combat.
  - **Qui propose un combat** (liste tirée du code) : **Malik** (tant qu'il lui reste un affrontement du jour, 5 par jour), les **gardiens des ponts** (Tengiz, Pedro, Bakary, Jasur, Almaz, Kian, Levan, et Cocoach à l'entrée de la Route des Nations : seulement le prochain gardien à battre de son pont, jamais un gardien déjà battu), le **Rival** (là où il attend, tant qu'il n'est pas battu), **Toto** (son duel au dojo, à la troisième rencontre, une fois par semaine), le **Coureur** (sur l'île où il court), les **cinq fantômes de l'Île des Lutteurs** (celui du jour, un combat par jour ; le week-end, les rattrapages), le **lutteur de l'avis de recherche** (un combat par jour). Aujourd'hui, seuls Malik, Tengiz, Pedro et Cocoach ont un modèle 3D (le bouton n'apparaît que près d'un personnage qui a son modèle) ; et le défi d'un gardien de pont s'impose à **3,6 m** de lui, avant que la double jambe (3,4 m) soit à portée : en pratique, **Malik** est le seul sur qui la double jambe lance aujourd'hui un combat. Les autres sont prêts pour le jour où ils auront leur modèle.
  - **Son combat n'est pas disponible** (journée de Malik finie, gardien déjà battu ou pas encore son tour, fantôme dont ce n'est pas le jour, combat du jour déjà joué…) : rien n'est lancé ; il réagit comme un personnage sans combat, et sa première phrase dit pourquoi (« Je suis rincé pour aujourd'hui, Coach… Bon, juste pour rire, alors ! »).
  - **Le personnage n'a pas de combat** (Eric, Tony, Resul, David, Jo, Quentin, Christophe, Cocoach sur la Route des Nations, Marwan, Johnny, Yalouz, Yanis…) : il **fait semblant de vouloir lutter**. Debout à sa place, face au joueur, il prend une **garde pour rire** pendant **2,4 s** (buste penché, les deux bras levés devant lui, il sautille et change de jambe avant ; six pièces rigides, rien ne plie) et dit une phrase amusante **à lui** (2 ou 3 par personne, dans l'ordre ; la même personne garde ses phrases dans tous ses lieux ; 3,5 s à l'écran). Le joueur garde la main pendant ce temps. **À force** : après ses phrases, deux fois la variante **« encore toi ? »** (toujours avec la garde), puis il est **lassé** : une phrase courte, sans la garde (« Stop, Coach, je n'en peux plus ! On reprend plus tard. »). Le compte repart quand le joueur change de lieu. Un personnage sans phrase à lui a les phrases communes.
  - Réglages et textes : `REGLES.monde.action` (`suite`, `combats`, `semblant`) ; règles : `src/moteur/suite-action.ts` ; pose : `src/monde/poses-semblant.ts` ; tests : `tests/suite-action.test.ts` ; essai : `ACTION=1` du robot.
- **Les créateurs en 3D** (Corentin, 10/12/2026). Les créateurs livrés en modèle 3D remplacent leur silhouette provisoire là où ils apparaissent : **Eric** (gardien du Vestiaire, et Professeur E. à l'École), **Tony** (Forge, Professeur T.), **Resul** (le facteur, Professeur R.), **David** (École), **Jo** (Boutique, Marché de Noël), **Quentin** (place du village), **Malik** (Maison du club), **Christophe** (Île du Sable), **Tengiz** et **Pedro** (gardiens de pont), **Cocoach** (Route des Nations ; c'est aussi le modèle du joueur). Tous ont la taille du joueur (3,2 m du monde), se tournent vers lui quand il approche, **balancent bras et jambes en se promenant** et subissent la double jambe comme Eric (voir « La suite de la double jambe »). Les professeurs « incognito » et Jo au Marché de Noël portent leur modèle habituel en attendant leur tenue. Le **Casier n° 13** a aussi son modèle (2,6 m, façade tournée vers le joueur ; quand il s'ouvre, sa porte tourne sur sa charnière). **Repli** : un personnage dont le modèle manque ou ne se lit pas garde sa silhouette (le casier : son meuble en formes simples). **Chargement** : un modèle n'est lu que la première fois qu'un lieu en a besoin ; en ligne, chaque modèle est un petit fichier à part, publié à côté de `monde.js`. **Marwan, Johnny, Yalouz et Yanis** (Corentin, 10/12/2026 : « les brancher tels quels ») : Marwan et Johnny, les forains, dans la Boutique et au stand Nemea de l'Île d'événement ; Yalouz et Yanis, les équipementiers, sur l'Île de la Montagne et au stand Yalouz de l'Île d'événement. Leur écusson est l'emblème Nemea (Marwan, Johnny) ou le monogramme « YZ » (Yalouz, Yanis) : **exception explicite** à la règle « pas de logo de tiers », pour ces quatre fichiers seulement (`REGLES.monde.modeles.ecussonsPartenaires`). **Pas branché** : Micka (pas de personnage dans le monde). Qui a quel modèle : `REGLES.monde.modeles` ; règles : `src/moteur/modeles-monde.ts` ; tests : `tests/modeles-monde.test.ts` ; fichiers et poids : `docs/monde-ouvert/modeles-3d-etat.md`.
- **Les mouvements des personnages à squelette** (Corentin, 12/12/2026). Un personnage dont le modèle 3D a un squelette ne balance plus ses pièces et ne sautille plus : il joue un vrai mouvement. **À l'arrêt** : l'attente (il respire, bras le long du corps). **En déplacement** : la marche en dessous de **6,5 m/s**, la course au-dessus (le joueur marche à 3,6 m/s et court à 9,4 m/s ; les personnages qui se promènent marchent). La **cadence** du mouvement suit la vitesse (1 = la vitesse pour laquelle il a été dessiné : marche 1,3 m/s, course 2,5 m/s), entre **0,7** et **1,5** ; on passe d'un mouvement à l'autre en **0,2 s**. **La même marche pour tous** : un seul fichier de mouvements (`src/monde/animations/gabarit.glb`, six mouvements : marche, course, attente, saluer, hocher la tête, parler) sert à tous les modèles à squelette. Pendant une action de lutte, un relevé, la garde pour rire ou sur la trottinette, les poses habituelles gardent la main. Un modèle à pièces rigides garde son balancement. **Limite connue** : le joueur va plus vite que ses pas, ses pieds glissent sur le sol. **Les gestes** (12/12/2026) : quand le joueur arrive à moins de 6 m d'un personnage, celui-ci le **salue de la main** (3 s), une fois, puis plus avant **30 s** ; tant que sa fenêtre de dialogue est ouverte ou qu'il dit sa phrase, il **parle avec les mains** ; quand il a fini de parler, il **hoche la tête** (1,6 s). Le joueur, lui, ne fait pas de geste. Réglages : `REGLES.monde.animations` ; règles : `src/moteur/animations-monde.ts` ; tests : `tests/animations-monde.test.ts` ; outil : `outils/squelette-meshy/animations.py`.
- **Les trois gestes du bouton d'action** (Corentin, 10/12/2026, d'après deux vidéos modèles). Près d'un personnage qui a un modèle 3D, le bouton d'action n'est plus un bouton « Double jambe » : c'est un **rang de trois boutons ronds à pictogramme**, un par geste, dans cet ordre : **Arraché de tête** (il tire la tête de l'autre vers le bas, l'autre fait une roulade avant et finit sur le dos, le joueur reste debout ; 1,9 s), **Hanché** (prise tête et bras, il entre la hanche en tournant le dos, charge, l'autre passe jambes en l'air ; 1,8 s) et **Bras à la volée** (bras sous l'aisselle, il enroule, pivote et charge ; 1,8 s). **Un toucher sur un bouton lance le geste** (`REGLES.monde.action.proposees`). Pas de texte sur les boutons : une illustration par geste (blanc : le joueur ; doré : l'autre ; `public/ui/icones/geste-<id>.webp`, lot `outils/pieces-a-joindre/lots/gestes-boutons.json`), avec un dessin en traits en secours si l'image ne se charge pas ; un geste qui n'a pas encore son illustration montre un point d'interrogation (« surprise ») ; le nom du geste reste lu par les lecteurs d'écran. Ce sont des gestes d'ambiance : **aucun point, aucun vainqueur** ; d'autres gestes viendront. **La suite ne change pas** (choix de Corentin) : le personnage se relève en disant sa phrase, puis son combat se lance s'il en propose un et qu'il est disponible (Malik, gardiens de pont…), sinon il fait semblant de vouloir lutter. La **Double jambe** quitte le bouton du monde : elle reste définie pour les scènes de combat. Après un hanché ou un bras à la volée, le joueur a tourné le dos à son point de départ : il se relève dans ce sens et le garde ; après la roulade de l'arraché de tête, l'autre se relève depuis « sur le dos » sans refaire le tour. Limite connue : les modèles à 6 pièces n'ont ni coude ni genou (prises « suggérées ») ; les poses seront reprises avec les pantins articulés à 15 pièces.
- **Se relever après une action de lutte** (Corentin, 10/12/2026). Une seule **chaîne de temps**, la même pour tout le monde : sur le dos → il roule **sur le côté** → **à plat ventre** → **à quatre pattes** → **à genoux** → **un genou au sol et un pied d'appui** → **debout**. Chaque position de fin entre dans la chaîne à sa place : *sur le dos* (celui qui a subi la double jambe) fait les six temps ; *sur le côté*, *à plat ventre*, *à quatre pattes*, *à genoux*, *un genou et un pied* reprennent la chaîne à partir de leur temps ; *assis* ramène un pied sous lui (il rejoint « un genou et un pied ») ; *debout* (action arrêtée avant la chute) se redresse seulement. **Celui qui finit sur l'adversaire** (l'attaquant) a ses temps à lui : il **s'appuie sur l'adversaire**, les mains sur lui, pour **déplier ses jambes**, puis **redresse le haut du corps** jusqu'à être debout ; si l'adversaire n'est plus sous lui, il se relève comme à plat ventre. **Ordre** : l'attaquant se relève d'abord ; celui du dessous ne bouge pas tant que l'autre pèse sur lui (0,5 s), puis se relève à son tour. Une fois debout, **le personnage revient à sa place en marchant** (4 m par seconde ; il se retourne). **Le joueur, lui, reste là où il s'est relevé** (Corentin, 10/12/2026) : il ne recule plus jusqu'à son point de départ. Comme la double jambe le fait se relever exactement sur la place du personnage, qui y revient, il fait seulement **le pas qu'il faut pour ne pas rester dessus** (0,9 m : leurs deux rayons), et il ne reste jamais dans un mur ou un meuble. *À préciser avec Corentin, pas codé* : « sauf s'il a réussi à sortir l'adversaire durant son action, ce qui lui rajoute un point et les lutteurs sont ramenés au centre ». **Le joueur reprend la main dès qu'il est relevé**, sans attendre le personnage : **3,0 s** après avoir touché le bouton (avant le 10/12/2026 : 4,2 s) ; le personnage finit seul (**4,6 s** en tout ; avant : 6,4 s) ; il **dit sa phrase pendant qu'il se relève** (à 2,15 s, quand il commence à rouler) ; le bouton d'action ne revient que lorsqu'il est debout. Durée de chaque temps (raccourcies le 10/12/2026 ; les grands gestes gardent plus de temps pour ne pas devenir saccadés, un test le vérifie image par image) : sur le côté 0,35 s, à plat ventre 0,35 s, à quatre pattes 0,25 s, à genoux 0,4 s, un genou et un pied 0,35 s, debout 0,25 s ; appui 0,4 s, haut du corps 0,35 s (avant : 0,45 à 0,6 s chacun). Si l'action s'arrête en route, chacun se relève de la position où il en était ; si le joueur change de lieu, tout le monde est debout tout de suite. **Prévu, pas encore utilisé** : une action suivie d'un **enchaînement au sol** (liste `enchainements`, vide) ne lance pas de relevé : l'attaquant garde son animation de base. Le corps est posé sur le sol à chaque instant (ni pied ni main dessous). Les pièces des modèles ne plient pas : « à genoux » et « un genou au sol » sont rendus jambes droites, en attendant les modèles à 15 pièces. Réglages : `REGLES.monde.releve` ; règles : `src/moteur/releve.ts` ; poses : `src/monde/poses-releve.ts` ; tests : `tests/releve.test.ts`.
  - **Fin de la double jambe** (Corentin, 11/12/2026). L'attaquant se jette sur l'autre : poitrine contre poitrine, les deux corps en croix, celui du dessous le retient. Ici c'est **celui du dessous qui se relève d'abord**, en s'appuyant sur l'attaquant : il s'assoit, pose un genou, puis se lève. L'attaquant roule sur le ventre dès que l'autre commence à s'asseoir, repasse à quatre pattes, puis se relève à son tour ; le joueur reprend la main à ce moment-là. Pour les autres fins d'action, la règle ne change pas (l'attaquant d'abord).
- **Le Rival** (Corentin, 09/12/2026). Un seul personnage, nouveau, qui n'est attaché à aucune île : **Enzo Varga, le prodige** (jeune surdoué arrogant, cheveux noirs plaqués en arrière, veste de survêtement violette et or, sourire en coin ; portrait et expressions à venir). Il apparaît devant la **dernière nouveauté** du joueur : une **île qui vient de s'ouvrir** (tous les gardiens de son pont battus ; il attend à l'arrivée sur l'île) ou un **événement qui démarre** (il attend près du bateau des événements, sur l'Île principale ; l'édition limitée Nemea ne compte pas). Un signe d'alerte le signale. Il défie le joueur sans barrer le passage (coach, ou un lutteur de l'équipe). **Perdu** : il reste là, on peut retenter tout de suite ou plus tard. **Gagné** : il s'en va, et le joueur gagne **40 pièces et un objet classique de niveau I**. À la nouveauté suivante, battu ou non, il se déplace devant elle. Plusieurs nouveautés d'un coup : il va à la dernière. Il devient plus fort à chaque fois qu'il est battu (facile, normal, normal en carte de niveau 2, fort en carte de niveau 2, puis il reste à ce niveau). En attendant sa carte, il se bat avec les chiffres d'une carte Classique, sous son nom. Le mot « rival » lui est réservé dans le monde ouvert : les cinq adversaires de la semaine de l'Île des Lutteurs s'appellent des « lutteurs » (Corentin, 09/12/2026). À ne pas confondre avec Cocoach, rival du mode infini. Sauvegarde : `rivalMonde`. Réglages : `REGLES.rivalMonde` ; règles : `src/moteur/rival.ts`.
- **Le personnage d'événement qui court d'île en île** (Corentin, 09/12/2026). Un personnage de ce genre par événement. Pendant son événement, il **court en faisant le tour complet de l'île** (4,5 m par seconde : plus vite que la marche du joueur, moins vite que sa course) ; de temps en temps il **se repose** (2 à 5 secondes, environ toutes les 14 secondes) ou **change de sens** (environ toutes les 25 secondes) ; il contourne les bâtiments, les arbres et les rochers. Quand le joueur le **rattrape** (distance du regard), il s'arrête et accepte le combat (coach, ou un lutteur de l'équipe). **Perdu** : il reprend son tour sur la même île. **Gagné** : des pièces (30), et il **file sur l'île suivante**, dans un ordre fixe (Île principale, Montagne, Compétition, Sociale, Sable). **Battu sur toutes les îles : la quête cachée de l'événement est gagnée** (200 pièces de plus) et il disparaît. Un signe d'alerte le signale sur l'île où il court. **Pour l'instant : un seul événement, fictif (« Entraînement extrême »), réservé aux scènes d'essai de l'aperçu** ; rien ne le lance dans le vrai jeu ni dans le calendrier, et son nom (« Le Coureur »), sa carte, ses textes et ses récompenses sont provisoires. Sauvegarde : `coureur`. Réglages : `REGLES.coureur` et `REGLES.monde.pnj.tour` ; règles : `src/moteur/coureur.ts` (la quête) et `src/moteur/pnj.ts` (la course).
- **Forme et relief des îles** (Corentin, 09/12/2026). Chaque île prend la forme d'une île des Caraïbes, d'après les maquettes validées (`outils/maquette-iles`) : Île principale = Saint-Barthélemy, Montagne = Saba, Compétition = Martinique, Sociale = Marie-Galante, Sable = Anguilla, Lutteurs = Guadeloupe, événement = Pinel. **La plage** (Corentin, 10/12/2026) : le joueur marche sur toute la terre et sur tout le sable (2,6 m après le bord de la terre) ; le sable descend en pente douce jusqu'à la mer, et il peut faire un pas dans l'eau (0,5 m, jusqu'aux chevilles), puis il est arrêté en douceur. Il passe entre les cocotiers de la plage. Sur un pont ou un quai, il reste à leur hauteur. Réglages : `REGLES.monde.relief.plage`. **Angles arrondis** (Corentin, 10/12/2026) : la côte de chaque île, son sable et ses chemins pavés sont des courbes douces (les coins du tracé de la maquette sont coupés 3 fois) ; la courbe reste à moins de 2,5 m de la maquette, les bouts des chemins ne bougent pas. Réglages : `REGLES.monde.relief.arrondi`.
- **Le ciel du monde ouvert** (Corentin, 10/12/2026). Le soleil suit **la date et l'heure du téléphone**. **Une journée du jeu dure 4 h réelles** (six journées de jeu par jour : minuit du jeu à 0 h, 4 h, 8 h, 12 h, 16 h et 20 h ; midi du jeu deux heures après). Le soleil est le **vrai soleil des Caraïbes** à la date du jour : il se lève à l'est, passe au sud (presque au zénith en été) et se couche à l'ouest ; en décembre la journée dure environ 11 h du jeu et le soleil monte à 49°, en juin environ 13 h et presque au zénith. **Quatre créneaux** : **matin** (d'une demi-heure avant le lever à 2 h 30 après), **jour**, **soir** (de 2 h 30 avant le coucher à une demi-heure après), **nuit** (heures du jeu). **Ombres** : les mêmes repères sur toutes les îles (nord, sud, est, ouest) ; elles partent à l'opposé du soleil (vers l'ouest le matin, vers le nord à midi, vers l'est le soir), s'allongent quand il est bas (jamais sous 14° de hauteur, pour ne pas être sans fin) et raccourcissent quand il monte. Lumière dorée quand le soleil est bas, ciel et mer qui s'assombrissent à la nuit ; la nuit, c'est la lune (à l'opposé du soleil) qui éclaire, plus faiblement ; le soleil et la lune se relaient quand la lumière est à zéro, sans saut. Dans une salle, l'éclairage ne change pas. **L'icône du moment** (🌅 matin, ☀️ jour, 🌇 soir, 🌙 nuit) est affichée à droite de l'écran du monde ; à chaque changement de créneau, elle tourne et annonce le moment (« Le jour se lève », « Le soleil est haut », « Le soir tombe », « La nuit est là »). Réglages : `REGLES.monde.ciel` ; règles : `src/moteur/ciel.ts` ; tests : `tests/ciel.test.ts`.
- **La mer vivante** (Corentin, 10/12/2026). Autour de chaque île en relief : **la vague** monte sur le sable puis se retire, toutes les 5 secondes, avec son écume (elle n'atteint jamais la terre) ; **des bulles** remontent tout près de la plage (14 sources, entre 3,4 et 5,5 m du bord de la terre) : chacune grossit puis éclate ; **des bancs de poissons** (12 bancs de 5) tournent en rond un peu plus loin que là où le joueur a pied (entre 5 et 9 m), on voit leur ombre sous la surface, et l'un d'eux **saute hors de l'eau** de temps en temps (toutes les 9 secondes par banc). Tout est toujours au même endroit (pas de hasard) ; un banc à plus de 45 m du joueur n'est pas animé ; l'écume et les bulles s'assombrissent la nuit. Réglages : `REGLES.monde.mer` ; règles : `src/moteur/mer.ts` ; tests : `tests/mer.test.ts`.
- **Le présentoir : les sections au design du monde ouvert** (étape C de la refonte, Corentin, 10/12/2026). Après un choix, le joueur n'est plus renvoyé vers une longue page de l'ancien jeu : la section s'affiche **sur l'écran du monde**, comme l'ouverture d'un booster. Le monde s'assombrit (ses boutons et ses noms sont cachés), **un seul élément est montré en grand au centre**, ses voisins dépassent sur les côtés ; on **glisse le doigt** (au moins 36 px) ou on touche une flèche pour passer au suivant ; sous l'élément : son nom, son contenu, son prix en bouton (grisé, avec « encore X pièces », si le joueur n'a pas assez) et des pastilles de position. On commence par l'élément le plus cher que le joueur peut s'offrir. Les explications longues sont **derrière le bouton « ? »**. L'écran reste verrouillé tant que la fenêtre est ouverte ; la croix ramène au monde. Chaque élément garde son fonctionnement. **Première section faite : les Boosters de la Boutique** (classique, rare, épique ; chances par carte en pastilles ; après l'achat, le sachet s'ouvre comme d'habitude puis on revient au présentoir). **Puis trois autres rayons de la Boutique** : les **Champions** (les cartes proposées, niveau en pastille), les **Buffs** (ce que le joueur possède déjà est rappelé sous le nom) et les **Offres du jour** (remise et nombre de cartes du jour en pastilles ; une offre déjà prise est grisée). Un achat refusé ouvre une petite fenêtre avec « Retour ». **Toute la Boutique est maintenant en présentoirs** (plus aucun choix n'ouvre l'ancienne page) : les **Objets** de lutteur du jour (un achat par objet, « Acheté » ensuite) ; les **stands d'événement** (Stand Nemea, Édition limitée Nemea avec ses objets « En rupture », Stand Yalouz, Marché de Noël payé en **jetons de Noël** : le solde affiché en haut est alors celui des jetons) ; les **Pièces** (achat en euros : bouton grisé « Bientôt disponible » tant que les paiements ne sont pas ouverts) ; le **Mercato saisonnier en deux étapes** : on choisit le double de Noël à donner (« Donner ce double »), puis la carte Classique reçue parmi celles proposées (« Échanger »), une question demande de confirmer, et la carte reçue se révèle comme une récompense. Un rayon qui n'a rien à montrer (stand fermé, échange du jour déjà fait, aucun double) le dit en une phrase. Au-delà de 8 éléments, les pastilles de position deviennent un compteur (« 3 / 17 »). **Mon équipe : « le tapis »** (Corentin, 10/12/2026, choisi sur maquette) : « Mon équipe » ne s'ouvre plus dans l'ancienne page mais sur le monde. Les 5 lutteurs sont posés autour d'un tapis de lutte (une place vide dit « Ajouter », une place fermée dit comment l'ouvrir), le coach est dessous, les bonus d'équipe sont en pastilles (le détail derrière le « ? »), les équipes 1 à 5 en onglets. Toucher un lutteur ou le coach montre « Fiche » et « Changer ». « Changer » (ou une place vide) ouvre un **présentoir à ruban** : la carte en grand, un ruban de petits portraits en bas pour aller vite, les filtres Collection et Rareté en haut, le bouton « Le mettre à sa place » ; sa croix ramène au tapis. Une équipe engagée dans le championnat reste verrouillée. **Les deux forains parlent à deux** (Corentin, 10/12/2026) : qu'on s'approche de Marwan ou de Johnny, c'est la même fenêtre « Marwan et Johnny », avec le buste de Marwan à gauche de la bulle et celui de Johnny à droite, dans toutes leurs fenêtres (stand fermé, stand ouvert, cadeau, quête) ; les duos sont listés dans `REGLES.monde.duos`. Quand plusieurs personnages sont dans la même bulle, **le nom de chacun est écrit sous son illustration** (« Marwan » sous Marwan, « Johnny » sous Johnny), à la place du nom commun. Les autres sections suivront une par une (`docs/monde-ouvert/etape-c-inventaire.md`). Réglages : `REGLES.monde.presentoir` ; règles : `src/moteur/presentoir.ts` ; tests : `tests/presentoir.test.ts`. Deux sortes de relief : les **collines**, où l'on marche (le sol monte et redescend en pente douce, dessus plat, 1,8 m) ; les **sommets**, qu'on contourne (jusqu'à 9 m, moins pour un petit ; on peut monter sur le bas de leurs pentes, leur cœur est infranchissable). Les personnages, les noms et la caméra suivent la hauteur du sol ; une maison posée sur une pente a un soubassement de pierre. Les arbres sont ceux des Caraïbes : **cocotiers** au bord de l'eau, **cactus** sur les pentes des sommets, **palmiers** et **tamariniers** ailleurs ; ils laissent libres les maisons, les portes, les chemins et le tour de l'île, ne poussent ni au bord de l'eau ni au pied d'un sommet, et deux arbres laissent toujours passer le joueur (3,2 m). Le tour de l'île du personnage d'événement longe la côte. **Toutes les îles sont branchées.** **Île d'événement** (îlet Pinel) : le bateau accoste sur la plage du sud ; au centre, une place pavée avec le tapis du tournoi ; les trois stands sont en arc au nord (Marché de Noël à l'ouest, Stand Nemea au fond entre les deux buttes, Stand Yalouz à l'est) ; un rocher à contourner à l'ouest. **Cocotiers de plage** : sur chaque île, des cocotiers bordent la plage, plantés sur le sable juste après le bord de la terre (le joueur ne peut pas les toucher), jamais près d'un pont ou d'un quai. **Curiosités** : sur les îles Sociale, du Sable et des Lutteurs, deux panneaux à lire attendent au bout d'un chemin (un détail sur l'île) : ils donnent une raison d'explorer. **Île Sociale** (Marie-Galante) : ronde et douce ; on arrive par le sud, le Tapis des amis et le Café se font face au centre, la Scène des Créateurs est sur le plateau du nord, fermé par une falaise qu'on ne franchit pas ; curiosités : l'arbre à palabres (ouest) et le point de vue (butte de l'est). **Île du Sable** (Anguilla) : longue et fine ; on arrive au milieu de la côte sud, la navette est à l'ouest, le panneau « Lutte sur sable » et Christophe au centre, à l'est du Rocher (à contourner) ; le chemin continue vers l'est jusqu'au chantier de l'arène puis la pointe de l'île ; seuls arbres : des cocotiers, et des cactus au pied du Rocher. **Île des Lutteurs** (Guadeloupe) : deux ailes reliées par un passage étroit où arrive la navette ; J.M. est à l'entrée de l'aile est, où les cinq lutteurs de la semaine sont dispersés autour d'un chemin en boucle ; l'aile ouest est la montagne : le point de vue du col, puis un chemin qui contourne le volcan jusqu'à la source chaude. **Île Compétition** (Martinique) : une île en longueur ; on arrive par la pointe sud (pont, navette, boîte aux lettres) et un chemin remonte toute l'île : la Salle des tournois au centre (J.M. et l'arbitre devant), le Village de la Saison dans la baie de l'ouest, puis le passage entre les Pitons et le Volcan (deux sommets à contourner) jusqu'au Stade du Championnat ; la Tour du Classement est sur la presqu'île de l'est. Le personnage d'événement fait le tour de l'île sans s'engager sur la presqu'île. **Île Montagne** (Saba) : un volcan de 16 m au centre, qu'on ne gravit pas ; un chemin pavé en anneau en fait le tour ; le pont, la navette, la boîte aux lettres et le panneau sont au sud, Yalouz dans le creux du village au sud-ouest, Yanis au sud-est ; cactus au pied du volcan, cocotiers sur la côte. **Île principale** : le village et la place (tapis de lutte) sont sur le plateau du centre, devant la Maison du club ; le Port est dans la rade de l'ouest ; les ponts partent des pointes (Montagne à l'ouest, Compétition au nord, Sociale au nord-est, Route des Nations à l'est, Sable au sud). Des **chemins pavés** partent de la place et mènent au port, à chaque pont et à chaque maison, en suivant le relief ; aucun arbre ne pousse dessus. Au Port : la Navette à gauche, le ponton et le grand bateau au milieu, le bateau des événements à droite ; le tour de l'île du personnage d'événement contourne le Port par le nord. Réglages : `REGLES.monde.relief` ; formes : `src/monde/terrains.ts` ; règles : `src/moteur/relief.ts` ; tests : `tests/relief.test.ts`. **La fiche d'une carte (« carte équipée », QCM du 10/12)** : depuis le tapis de l'équipe, « Fiche » ouvre la carte sur l'écran du monde, sans ancienne page : la carte au centre, ses 4 emplacements d'objets autour d'elle (un rond par type d'objet ; on le touche pour poser, changer ou retirer), son buff en pastille dessous, sa progression vers la prochaine fusion, puis les boutons (régler les actions, style et cadre, fiche détaillée, place dans l'équipe). Toucher la carte ouvre sa fiche détaillée ; la croix ramène d'où l'on vient (`src/page/ecrans/fiche-monde.ts`, test dans `tests/presentoir.test.ts`). **Ma collection (QCM du 10/12)** : les Casiers du Vestiaire et « Ma collection » ouvrent la collection en **présentoir à ruban** (affichage principal) : toutes les cartes du jeu, celles du joueur d'abord (les plus fortes en tête), celles qui manquent ensuite, grisées ; trois rangées de filtres (collection, rareté, « Mes cartes / Il me manque ») ; « Voir la fiche » ouvre la fiche « carte équipée », dont la croix ramène au même endroit. Un **petit bouton à carreaux** range les mêmes cartes en **classeur** : 9 cartes par page (3 × 3, `REGLES.monde.classeur`), on tourne les pages par les flèches ou en glissant ; toucher une carte ouvre sa fiche (règles : `pageClasseur` dans `src/moteur/presentoir.ts`). Le choix ruban ou classeur est gardé tant que le jeu reste ouvert. **La Forge (10/12)** : l'Enclume ouvre deux présentoirs à la place de l'ancienne page Fusion. « Fusionner mes cartes » : une carte au centre, sa prochaine montée (« Vers Rare · 1/4 doubles »), le bouton « Fusionner · prix » (fermé tant qu'il manque des doubles : « Encore 3 doubles ») ; les cartes prêtes sont en tête ; « Tout fusionner » est le premier élément quand au moins deux montées de rareté sont payables (question avant de faire). Une carte Champion du Monde propose « Étoile » : un second présentoir montre ses actions (coût avant → après), et l'étoile n'est posée qu'après confirmation. « Fragments de légende » : une légendaire par nation, « +1 fragment » avec un double, puis « Débloquer la légende ». La carte montée s'ouvre comme une récompense. Mêmes règles et mêmes prix qu'avant (`fusionner`, `enFragment`, `debloquerLegendaire`). **Mon Club (QCM du 10/12 : « un mélange des deux »)** : le présentoir ne s'y prête pas (une grille de places), donc deux écrans dessinés pour lui. **Le mur des places** (Bureau du club, « Gérer mon club ») : le blason, le niveau et la barre de médailles en haut ; les 25 places en grille de 5 (un lutteur, une place libre « + », une place fermée avec le niveau qui l'ouvre) ; une place libre ouvre le choix à ruban (« Recruter ») ; un lutteur touché montre « Fiche », « Changer » et « Libérer » ; en bas « Paliers du club » et les récompenses à ouvrir (ou la puissance du pôle). **Le chemin du club** (Tableau du club, ou « Paliers du club ») : les paliers de bas en haut, franchis en vert, le club en or à sa place ; sa croix ramène au mur. Club fermé : une petite fenêtre dit à combien de médailles il s'ouvre. Mêmes règles qu'avant (`recruter`, `libererPlace`, `REGLES.club`). Le bloc du clan de l'ancienne page n'est pas repris ici (il a sa place sur l'Île Sociale). **Quêtes du jour (QCM du 10/12 : « le tableau d'affiches »)** : le Tableau des quêtes de la place n'ouvre plus l'ancienne page. Les 3 quêtes sont épinglées sur un tableau (difficulté, texte, avancée, récompense ; une quête réussie est barrée) ; en haut, la semaine de la récompense du jour (J1 à J7, lecture seule) ; dessous, le bonus des 3 quêtes, la quête mystère en cours, puis les boosters du jour. Toucher une affiche montre « y aller » (l'écran où faire la quête, avec le bon réglage) et « Changer (5 pièces) » quand c'est permis. Mêmes règles qu'avant (`quetesDuJour`, `changerQuete`, `REGLES.quetes`). **Pass Lutteur (QCM du 10/12 : « un mélange des deux »)** : le Kiosque du Pass n'ouvre plus l'ancienne page. **Le chemin du pass** : en haut le palier atteint, la barre de points et le temps restant de la saison ; deux onglets, « Récompenses » (avec le nombre de récompenses à prendre) et « Quêtes du pass » ; puis les paliers en colonne qui monte, 6 par page (`REGLES.glissant.paliersPass`, flèches pour monter et descendre ; on arrive sur la page du prochain palier), la récompense gratuite à gauche, celle du pass à droite (cadenas tant que le pass n'est pas débloqué), le numéro au milieu (vert une fois atteint, or quand il y a quelque chose à prendre). En bas : « Tout prendre (N) » quand il y a plusieurs récompenses à prendre, sinon « Débloquer le pass · 1 000 pièces » (une question avant de payer ; jamais de paiement en euros dans l'aperçu d'essai), sinon « Pass actif jusqu'au… ». **Un palier touché s'ouvre en grand** comme un présentoir à ruban : ses deux récompenses côte à côte (« À récupérer », « Prise ✓ », « Pass à débloquer », « Palier pas atteint »), le bouton « Récupérer » (prend les deux d'un coup quand elles sont prêtes ; elles s'ouvrent comme un sachet), le ruban des 30 paliers ; sa croix ramène au chemin. L'onglet « Quêtes du pass » montre les quêtes du jour du pass et celles de la semaine (fermées sans le pass) et comment tout le monde gagne des points. Mêmes règles qu'avant (`reclamer`, `acheterPassPieces`, `REGLES.pass`) ; dessin : `src/page/ecrans/pass-monde.ts`. **Les outils de l'ancienne Collection, chacun à sa place (QCM du 10/12)** : **le Râtelier des objets**, dans la Forge, à gauche de l'Enclume (« Mes objets ») : un présentoir à ruban, un objet en grand (effet, emplacement, combien en attendent dans le râtelier, les cartes qui en portent) ; « Poser sur une carte » ouvre le choix de la carte (« Poser ici », « Remplacer », « Déjà posé »), puis, pour un maillot, le choix de la case ; la fiche de la carte s'ouvre ensuite, avec l'objet posé. **Le Mur des amis**, sur l'Île Sociale, au nord du Tapis des amis : les cartes Personnage des amis rangées en classeur (on touche une carte pour la voir en grand), à regarder seulement. **Le code créateur** : une fenêtre sur le monde avec le champ du code et les créateurs déjà débloqués (mêmes règles qu'avant). **Le Casier des îles**, au Vestiaire : tant que l'Île Sociale n'est pas ouverte, il propose « Entrer un code créateur » et « Cartes de mes amis » ; il disparaît quand l'île est ouverte.
- **La maison de Corentin** (Corentin, 09/12/2026). Une petite maison à **Grand Fond**, sur l'Île principale : un clin d'œil aux joueurs. On y retrouve **Corentin, le créateur du jeu** (sous les traits de Cocoach), qui raconte des anecdotes de sa carrière : son accueil à la première visite, puis **une anecdote par demande**, dans l'ordre, et il recommence au début après la dernière. Premier jet des textes (Wrestling Around The World, 2014 : le tour du monde des luttes traditionnelles, avec 15 jeunes lutteurs français, David le coach et François le vice-président) : à corriger et compléter par Corentin. Sauvegarde : `corentin`. Textes : `REGLES.corentin` ; règles : `src/moteur/corentin.ts`.
- **Sentiers et points de vue des sommets** (Corentin, 10/12/2026). On peut **monter sur chaque sommet** des îles pour voir de plus haut. **Un sentier** pour un petit sommet, **deux** pour un grand (dès 10 m de demi-largeur : `REGLES.monde.relief.sentier.deuxDes`). Le sentier part d'une **balise** (un poteau avec une planche) au pied du sommet, monte en tournant autour, et arrive sur une **plate-forme** plate tout en haut. **Hors du sentier, le flanc du sommet reste infranchissable** : on ne coupe pas à travers. Le sentier est un couloir de 2,6 m de large, dessiné au sol par un ruban de terre claire ; s'il en sort, le joueur glisse le long du bord, sans saut. On ne peut jamais rester bloqué : de n'importe quel point d'un sentier, on redescend à pied (test). Rien ne pousse sur un sentier. Sur la plate-forme, un **point de vue** (une rose des vents au sol, des bornes, un mât et son drapeau) ouvre une petite fenêtre qui **nomme le sommet** et dit ce qu'on voit. En mode « planète », le monde s'aplatit à mesure qu'on monte (`REGLES.monde.globe.altitude`), pour voir l'île et la mer d'en haut. **Les sommets ont été agrandis** (plus larges, plus hauts), sans déplacer aucun bâtiment, chemin, pont ni quai :
  - Île principale : Morne de l'est, 10,5 × 9 m et 9 m de haut → 14 × 11,5 m et 15 m de haut, 2 sentiers (ouest et nord-est) ; Morne du sud, 6 × 4,5 m et 6,75 m → 7,5 × 5,5 m et 8,25 m, 1 sentier (nord).
  - Île Montagne : Le Sommet, 16,5 × 15 m et 16 m → 21 × 19 m et 24 m, 2 sentiers (sud et est-nord-est). Il devient gravissable.
  - Île Compétition : Le Volcan, 10,5 × 9 m et 9 m → 12 × 10,5 m et 15 m, 2 sentiers (sud et est) ; Les Pitons, 7,5 × 7,5 m et 9 m → 9 × 9 m et 12 m, 1 sentier (est).
  - Île Sociale : Falaise du nord, 19,5 × 4,5 m et 6,75 m → 19,5 × 6 m et 9 m, 1 sentier (sud).
  - Île du Sable : Le Rocher, 6 × 4,5 m et 6,75 m → 7,5 × 5,5 m et 8,25 m, 1 sentier (sud-est).
  - Île des Lutteurs : Le Volcan, 9 × 10,5 m et 9 m → 11 × 12,5 m et 15 m, 2 sentiers (est et sud).
  - Île de l'événement : Le Rocher, 4,5 × 4,5 m et 6,75 m → 5,5 × 5,5 m et 8,25 m, 1 sentier (est). **Personnages 3D à squelette branchés (Corentin, 11/12/2026)** : 19 des 24 personnages Meshy sont dans le jeu, passés par `outils/squelette-meshy/` : Cocoach (fichier `cocoach` : Cocoach de la Route et des Nations, et son skin), Malik, le Rival (ses cinq apparitions), Eric, Tony, Resul, David (« détaillés », 650 Ko au plus : le joueur, les professeurs de l'École, Malik, les rivaux), et, allégés à 300 Ko, Christophe, Jo, Johnny, Marwan, Pedro, Quentin, Tengiz, Yanis, le commentateur et l'arbitre (nouveaux). À l'École, Eric et Tony portent leur tenue incognito (`memePersonne` : mêmes phrases). En attente : le lutteur des pièces. **Le joueur est l'aventurier ou l'aventurière (Corentin, 12/12/2026)**, selon son choix du début (Lutteur / Lutteuse ; pas encore choisi : l'aventurier), à la place de Cocoach. **Sa tenue suit l'aventure du Hall, toute seule** : maillot de bain dans SBH Adventure (Saint-Barth : tout l'archipel, îles, ponts, salles), sport dans USA Adventure (New York, Tour et gares comprises : la carte d'un lieu est le lieu de plein air où il se trouve), tenue de base dans Japan Adventure et dans les autres aventures en attendant une tenue générale (`REGLES.monde.modeles.tenues`, `tenueParAventure`, `aventureParCarte`, `aventureDefaut`, `tenueDefaut` ; règles : `modeleAventurier`, `carteDuLieu`). Un skin choisi par le joueur passe avant. Les six fichiers sont « détaillés » (650 Ko au plus). **Un skin est le personnage entier, tête comprise** (Corentin, 11/12/2026 ; `REGLES.skins.tete` = `'skin'`) : les nouveaux modèles ont un squelette (une seule peau), leur tête ne se détache plus. (Du 10 au 11/12/2026, le joueur gardait sa propre tête posée sur le cou du skin : réglage `'joueur'`, encore possible pour les modèles à pièces.) **Modèle du joueur, provisoire** : le Cocoach « équilibré » à squelette de la discussion locale (`cocoach-equilibre`, 15 os du gabarit, allégé à 241 Ko ; limite `REGLES.monde.modeles.poidsMaxSquelette` = 300 Ko pour un modèle à squelette, 150 Ko pour les autres), à remplacer par sa version corrigée sous le même nom. **Détail selon le rôle** (Corentin, 11/12/2026) : un personnage important garde toute sa forme, jusqu'à 650 Ko (`poidsMaxDetaille`, liste `detailles` : Eric, premier personnage 3D validé, 614 Ko) ; les autres modèles à squelette sont allégés à 300 Ko. Les personnages livrés par la discussion locale (squelette « Meshy » : os tournés au repos, autres noms) passent par le traducteur `outils/squelette-meshy/convertir.py`, qui les remet au gabarit à 15 pièces sans changer leur forme : le jeu joue leurs poses sans rien modifier. Un nom ne passe pas non plus sous le bouton Montre (à droite, sous le rond Carte) : il est caché tant qu'il le toucherait (Corentin, 11/12/2026). Deux icônes d'interaction (noms serrés) ne se recouvrent jamais : elles s'écartent de côté (`REGLES.monde.etiquette.icone`).

**Corps solides (Corentin, 11/12/2026).** Pendant une action marquée « solide » (la double jambe, puis depuis le 11/12/2026 les trois gestes du bouton : arraché de tête, hanché, bras à la volée), les deux lutteurs ne se traversent plus. Chaque pièce du corps a un volume. Si les corps se touchent, l'attaquant est arrêté au contact : il recule, glisse sur le côté ou monte sur l'autre, par le plus court chemin, jamais dans le sol ni à travers l'adversaire. Un bras qui traverse l'autre tourne à l'épaule et au coude jusqu'à se poser dessus. Les jambes ont le droit de se croiser, et les bras d'entourer les jambes (c'est la prise). Le défenseur ne bouge pas. Deuxième temps prévu : un essai de vraie physique pour la chute du défenseur. Un bras ou une jambe peut aussi s'écarter sur le côté : dans la double jambe, l'attaquant pose une main sur chaque jambe en passant par l'extérieur. **Bras dégagé par l'extérieur** : un bras qui traverse peut aussi ouvrir l'épaule sur le côté (`ecarteBras`, de −0,2 à 1,7 radian), en plus de l'épaule d'avant en arrière et du coude ; image seule, il ne reste jamais enfoncé de plus de 0,01 taille au-delà de la tolérance pendant toute la double jambe. **Rien ne saute** : d'une image à l'autre, le déplacement de l'attaquant glisse à 1,2 taille par seconde au plus et un bras qui se dégage tourne à 12 radians par seconde au plus (`vitesse`, `vitesseBras`) ; le prix : un enfoncement très bref (quelques images) reste possible. **Relevé solide** : pendant le relevé d'une action solide, les deux ne se traversent pas non plus. C'est l'attaquant qui cède : il est soulevé ou poussé de côté par celui qui s'assoit ou se redresse, jamais enfoncé dans le sol ; les bras des deux se posent. Le relevé prend la suite de l'action sans saut ; une fois les deux séparés (au-delà de `portee`, 1,6 taille, ou sans contact), plus rien n'est changé. Dès que le joueur a repris la main, il n'est plus poussé. **Qui cède** : deux lutteurs debout qui se rentrent dedans reculent, l'attaquant ne décolle pas ; il n'est soulevé que s'il est couché sur l'autre (penché de plus de 0,9 radian) ou si l'autre est couché par terre sous lui (plus bas que 0,12 taille). Quand c'est le défenseur qui passe par-dessus (projection), c'est lui qui est soulevé (`leve`), l'attaquant ne bouge pas. On ne repousse jamais l'attaquant à travers l'autre, de quel côté qu'il soit. Vitesse de suivi : 2,4 tailles par seconde. Limite connue des trois gestes : leurs poses ont été écrites pour des corps qui se traversent ; en mouvement, pendant l'entrée au contact (très rapide), les bustes peuvent encore se croiser un court instant (jusqu'à 0,10 taille), à régler avec les poses. **Arraché de tête** (11/12/2026) : à la fin, l'attaquant s'efface d'un pas sur le côté au lieu de reculer (il reculait de 2,2 m) ; le défenseur roule le long de lui et finit sur le dos à ses pieds, l'attaquant tourné vers lui, à 0,1 m de son point de départ.

  (Les tailles sont des demi-largeurs : est-ouest × nord-sud.) Données : `src/monde/terrains.ts` (`sentiers` : la direction du pied de chaque sentier) ; règles : `src/moteur/relief.ts` ; chiffres : `REGLES.monde.relief.sentier` ; tests : `tests/sentiers.test.ts`. Modèles 3D à prévoir : le belvédère (plate-forme) et la balise de sentier ; en attendant, des formes simples.
- **Cachettes rares des sommets** (Corentin, 10/12/2026). Des **objets rares pourront apparaître sur les montagnes**, à des endroits stratégiques : **en haut** (sur la plate-forme), **à mi-pente** sur le sentier des grands sommets (un replat), et **derrière** le sommet, au pied, loin de tout sentier. 22 emplacements, sur les 9 sommets : `REGLES.collectionObjets.cachettesRares`. Un test vérifie que chacun est sur la terre, libre, hors du flanc infranchissable, et qu'on y arrive à pied (`tests/cachettes-rares.test.ts`). **Pas encore branché** : ce ne sont que des emplacements. Il reste à décider quels objets rares y apparaissent (noms, images), à quel rythme, et à les relier aux trouvailles et à la sauvegarde.
- **Le bunker caché** (Corentin, 09/12/2026 ; fermé puis ouvert : 10/12/2026). Derrière le Morne de l'est, sur l'Île principale, au même endroit du début à la fin. **Avant la fin du mode histoire : le bunker fermé**, à moitié caché sous un **gros rocher surmonté d'un cocotier**, porte blindée close, voyant rouge. Le joueur peut **se placer devant** : une fenêtre « Bunker fermé » dit que la porte est fermée et qu'elle attend quelque chose (un seul bouton, on n'entre pas). Quand le joueur a **fini le mode histoire** (ses 33 quêtes) : **le bunker ouvert**, le rocher a roulé sur le côté, le **cocotier est tombé au sol**, la porte est ouverte, voyant vert : on entre. Le chemin à pied jusqu'à la porte, depuis l'arrivée sur l'île, est vérifié par un test (le Morne de l'est, agrandi, ne le bouche pas). Deux modèles 3D sont à prévoir (fermé, ouvert) ; en attendant, deux dessins en formes simples. À l'intérieur, **Coco** annonce : « C'est en cours de construction ! Bravo et félicitations pour ton parcours, merci de faire partie de la team », et remet ses récompenses, **une seule fois** : **2 boosters épiques** et la **carte créateur Cocoach** (si le joueur l'a déjà : une carte légendaire à la place, comme pour une carte mystère). Aucun signe d'alerte ne le signale : il reste à découvrir, avec un seul indice, le **mot de fin d'histoire** : « On raconte qu'un cocotier est tombé derrière le Morne de l'est… », affiché sous le titre du Mode histoire terminé et répété par **Quentin**, sur la place, tant que les récompenses ne sont pas prises. La carte offerte est **provisoirement la carte Classique de Cocoach** : Corentin veut une **carte exclusive au bunker**, à créer quand son illustration sera prête. Réglages : `REGLES.corentin.bunker` ; règles : `src/moteur/corentin.ts` ; tests : `tests/corentin.test.ts`.
- **Le commentateur du monde ouvert** (Corentin, 09/12/2026). Il s'appelle **J.M.** : un personnage toujours enthousiaste, à deux endroits : à côté de l'arbitre des tournois (Île Compétition) et à l'entrée de l'Île des Lutteurs. Il donne **une astuce de combat par jour** (la même pour tous). **L'avis** : à partir du lendemain de la première discussion (`delaiAvisJours`), il propose de laisser un avis sur le jeu, **une seule fois** : une note de 1 à 5 étoiles et un message (au moins 10 lettres ; un avis sans note ou vide n'est pas envoyé). L'avis reste « en attente » ; **tout avis validé par Corentin** donne une **carte mystère Légendaire** (au hasard parmi les Légendaires de la série de base), remise par le commentateur à la visite suivante, à ouvrir à la boîte aux lettres. Un avis refusé (insulte, hors sujet) ne donne rien, et on ne dit rien au joueur. **Le partage** : une fois l'avis déposé, il propose de partager un moment fort, au choix du joueur (ma dernière victoire, ma meilleure carte, mon niveau de coach) : l'affiche du jeu et le menu de partage du téléphone. Récompense à l'ouverture du partage, **une fois par jour** : 20 pièces et un booster rare (boîte aux lettres) ; on peut partager encore, sans récompense. Un signe d'alerte le signale quand l'avis est à proposer ou la carte à remettre. Réglages : `REGLES.commentateur` ; règles : `src/moteur/commentateur.ts`. **Pas encore branché** (demande le serveur, hors de la branche monde-ouvert) : l'envoi de l'avis à Corentin (notification dans sa boîte aux lettres, signal à l'app JARVIS) et sa validation ; dans l'aperçu d'essai, l'avis est validé tout seul à la visite suivante.
- **Les deux arbitres du monde ouvert** (Corentin, 08/12/2026). **L'arbitre des tournois**, devant la Salle des tournois de l'Île Compétition, pose **une question par jour** sur le vrai règlement de la lutte (la même pour tous les joueurs, trois réponses proposées). Bonne réponse : 20 pièces, puis 10 de plus par jour de série (bonnes réponses d'affilée, jour après jour), au plus 80 pièces ; tous les 7 jours de série, un objet classique de niveau I en plus (de niveau II à partir de 28 jours). Mauvaise réponse, ou un jour sans répondre : rien, et la série repart de zéro. Une seule réponse par jour ; quand on lui reparle ensuite, il rappelle la question et explique la règle. **L'arbitre du club**, au dojo de la Maison du club, apprend le règlement : neuf sujets, proposés trois par trois, chaque leçon propose la suivante. Les trois réponses du quiz et les quatre boutons des sujets sont une exception voulue à la limite de deux choix par fenêtre. Les questions et les leçons (`src/moteur/reglement-lutte.ts`) sont **à relire par Corentin** et à revoir quand le règlement change. Chiffres : `REGLES.arbitre` ; règles : `src/moteur/arbitre.ts`.
- **Malik, l'adversaire d'entraînement du monde** (Corentin, 08/12/2026) : dans la Maison du club. Le joueur
  l'affronte avec son coach contre la carte Classique de Malik. **25 pièces par victoire, 5 victoires payées par
  jour** ; seule une victoire compte (une défaite ne retire rien, on peut retenter). Il est plus fort à chaque
  victoire du jour : ordinateur facile, normal, fort, fort + carte Légendaire, fort + carte Champion du Monde ; remis
  à zéro le lendemain. Chiffres dans `REGLES.malik`, règles dans `src/moteur/malik.ts`, tests `tests/malik.test.ts`.
  **Attaque aux jambes** (Corentin, 10/12/2026) : dans le monde seulement, Malik a toujours une attaque aux jambes.
  Aux trois premiers affrontements (carte Épique), sa German suplex devient une **Double jambe** (coût habituel) ; aux
  deux derniers il l'a déjà. Sa carte de collection ne change pas (`REGLES.malik.attaqueJambes`, `defMalik`).
  Ces combats ne comptent pas pour la Carrière ni pour les jetons (quêtes : comme un combat rapide). Malik et la
  Maison du club sont en alerte tant qu'il reste des affrontements à gagner aujourd'hui.
  **Duel éclair** (Corentin, 17/12/2026, QCM) : son combat de cartes est **remplacé par le duel éclair** (Cercle de Poussière), pour tous.
  Un seul bouton, « Lutter » : un fondu, puis le duel au **dojo de la Maison du club** (la vraie salle du monde, son tapis, trois membres
  du club qui regardent). On lutte avec « Mon lutteur » (sinon le premier lutteur de l'équipe du monde). Ses 5 paliers deviennent les
  niveaux du duel : 1re et 2e victoires du jour Tranquille, 3e et 4e Sérieux, 5e Redoutable (`REGLES.combat3d.duel.malik`), sa carte
  gagne en rareté comme avant. **Mêmes gains** : 25 pièces, 5 victoires payées par jour, la Montre, l'objet rare, l'expérience de Mon
  lutteur, les quêtes (comme un combat rapide). Écran : `src/page/ecrans/malik-duel.ts`. « S'entraîner avec lui » (un lutteur du club)
  reste un combat de cartes contre Malik.
  **Règlement** (Corentin, 17/12/2026) : au club, le duel se joue par défaut en **lutte olympique** (lutte libre) : mise au sol ou contre
  2 points, sortie du cercle 1, les deux épaules 4, victoire à **10 points d'écart**, sinon le plus de points au bout d'**1 min 30**
  (égalité : point en or). La **lutte de plage** (3 points pour gagner, 45 s) reste au choix sur la carte de Malik, et c'est la règle sur
  le sable (`REGLES.combat3d.duel.reglements`).
  **Lutte de plage près du sable** (Corentin, 17/12/2026) : Christophe (Île du Sable), le vieux pêcheur (port de Saint-Barth ; modèle
  « aventurier » en attendant le sien) et Enzo Varga (quand il est sur l'Île du Sable) proposent « Lutte de plage » : un duel éclair de plage
  sur le décor de plage, sans gain pour l'instant, chacun avec sa phrase de fin (`REGLES.combat3d.duel.plageMonde`, `duel-plage.ts`).
- **Quentin, le champion de la place** : en alerte tant que le joueur ne lui a pas parlé une première fois
  (`REGLES.mystere.premierContact`).
- **Mercato saisonnier** (codé le 08/12/2026) : un double d'une carte de la collection la plus récente (aujourd'hui : Noël) contre une carte choisie dans la collection Classique (hors cartes cachées) ; on garde toujours au moins un exemplaire de la carte donnée ; la carte Classique arrive **au niveau du double** (Légendaire ou Champion du Monde) : nouvelle, elle arrive à ce niveau ; possédée plus bas, elle monte à ce niveau ; possédée à ce niveau ou plus haut, on reçoit un exemplaire en plus ; **un échange par jour** (`REGLES.mercato.parJour`). Règles : `src/moteur/mercato.ts`, tests : `tests/mercato.test.ts`. L'ancien transfert a disparu de la Boutique ; dans le monde, le marchand « Mercato saisonnier » ouvre ce rayon.
- **Stand Yalouz** (branche monde-ouvert, codé le 08/12/2026) : du **1er au 15 janvier 2027 inclus**, les objets à la
  marque Yalouz (les mêmes 30 que Nemea : mêmes effets, même bonus de série, `REGLES.objets.serieYalouz`) ; le stand
  vend les niveaux I et II aux prix du stand Nemea (40 et 100 pièces, `REGLES.stands.yalouz`), pas de III ; ils ne
  fusionnent pas. Onglet « Yalouz » des Objets de la Boutique ; dans le monde, les forains proposent « Stand Yalouz ».
  Plusieurs stands peuvent être ouverts en même temps : les sponsors déjà là annoncent les nouveaux (codé chez les
  forains), les nouveaux remercient les anciens (règle `voisinsDuStand`, dialogues de Yalouz et Yanis à écrire avec
  l'Île d'événement). Jamais plus de 2 stands proposés par un forain. Règles : `src/moteur/stands.ts`, tests :
  `tests/stands.test.ts`. Chaque objet Yalouz a son image (planches Y1 à Y3 découpées le 08/12/2026,
  `outils/importer_objets_yalouz.py`), sur fond clair dans un cadre bleu marine à liseré blanc ; Yalouz doit valider
  ces visuels avant la publication aux joueurs. Dans l'aperçu d'essai, le stand est ouvert en avance.
- **Règle générale (décidée le 08/12/2026)** : certains personnages donnent une récompense à la fin de leur
  premier dialogue (adversaires des hautes herbes, boss de la Carrière, personnages d'événement, Darius quand le
  joueur progresse) ; leur reparler ensuite ouvre une **quête mystère** (dont 5 **easter eggs** au plus dans le jeu),
  réussie en avançant de 2 à 5 paliers (histoire, niveau, défis, quêtes).
- **Règles prévues pour le monde ouvert** (Corentin, 07/12/2026 ; pas encore codées, le jeu actuel ne change pas) :
  - Équipe : toute carte possédée sauf la série de base (les 120 lutteurs des nations : adversaires et cartes de
    collection). Une même personne peut exister dans plusieurs séries (Créateur, Noël, Classique…) avec des
    statistiques et des actions différentes : jamais deux versions de la même personne dans l'équipe.
  - Équipe façon Pokémon : 5 lutteurs + coach ; sac et cartes de l'équipe accessibles en se baladant ; dojo de l'équipe
    dans la Maison du club, où l'on retrouve son équipe en personnages 3D pour régler ses cartes.
  - Actions : une action de chaque famille (attaque, défense, contre, feinte) et l'action spéciale comme 5e action, de
    la famille de la carte. À chaque montée de rareté, la nouvelle action remplace l'action de sa propre famille, ou le
    joueur garde l'ancienne ; l'action remplacée ou refusée n'est plus jouable.
  - Vieux sage : une petite salle de sport miteuse, cachée (easter egg), où l'on réapprend une action oubliée contre
    un objet rare.
  - Cartes : collection Classique gagnée en Carrière (défi bonus après le Champion d'une nation), puis dans les hautes
    herbes ; boosters du monde limités aux lutteurs de la série de base déjà battus.
  - Guidage façon Pokémon (objectif, signes au-dessus des personnages, flèche, carte) et easter eggs cachés dans les
    dialogues (objets, cartes, duels spéciaux).
### Les mondes qui s'ouvrent l'un après l'autre (Corentin, 12/12/2026)
- **Le principe.** Les mondes (les aventures du Hall) se débloquent dans un ordre : Saint-Barth (SBH), puis New York
  (USA), puis les suivants quand ils existeront. Il faut au moins le **mi-parcours** d'un monde pour débloquer la carte
  du suivant. Règles : `src/moteur/mondes.ts` ; chiffres et textes : `REGLES.mondes` ; tests : `tests/mondes.test.ts`.
- **Mi-parcours de Saint-Barth** : **2 pages complètes** de l'Album de l'archipel. Darius **appelle** alors le joueur
  sur sa montre et lui **explique comment le rejoindre** (la piste de l'Île principale, le Hall WBC à côté de l'avion,
  le guichet USA Adventure). Le guichet du monde suivant s'ouvre, et l'onglet « New York » apparaît dans la Collection.
- **La visite guidée.** À l'arrivée, Darius fait un tour rapide (New York : l'héliport, Times Square, Central Park, la
  Tour des Champions), dit qu'il aura bientôt besoin du joueur ici (un groupe de lutteurs a rejoint la ville, les
  luttes traditionnelles font parler d'elles dans le monde entier), puis le **ramène au Hall** pour qu'il retourne finir
  ses missions. Pendant la visite, le joueur ne se promène pas seul et aucune mission n'est active.
- **Guichet refermé.** Après la visite, le guichet du monde suivant est fermé (JARVIS dit quoi faire) jusqu'à la fin de
  l'aventure en cours.
- **Fin de l'aventure de Saint-Barth** : battre les **cinq lutteurs de l'Île des Lutteurs** dans la semaine, une
  première fois. Le guichet du monde suivant rouvre pour de bon : arènes, Tour des Champions, quêtes. Le message de
  fin de combat l'annonce. **Depuis le 22/12/2026** : la mission du champion ET l'Île des Lutteurs (voir « La fin de
  Saint-Barth », plus haut).
- **Une aventure pas encore sortie** (USA Adventure aujourd'hui : seulement dans l'aperçu d'essai) reste « Bientôt »
  pour les joueurs, quelle que soit leur avancée.

### Le Hall d'accueil, l'aéroport WBC (monde ouvert, Corentin, 10/12/2026)
- **Ce que c'est.** Le point d'accueil du jeu : un grand hall d'aéroport aux couleurs de WBC, qui regroupe les **annonces
  officielles**, les **mises à jour** et les **modes de jeu**. Ce n'est pas un lieu en 3D : c'est une **scène à toucher**
  (maquette 3 choisie par Corentin), vue en perspective, sans personnage à déplacer. Adresse `#hall` ; il vient avec le
  monde ouvert (administrateur et aperçu d'essai, comme `#monde`). Règles : `src/moteur/hall.ts`, chiffres et textes :
  `REGLES.hall`, écran : `src/page/ecrans/hall.ts`, tests : `tests/hall.test.ts`.
- **Six guichets, un par aventure** (trois de chaque côté du hall). Un seul est ouvert :
  | Guichet | Code | Ce qu'on y pratique | État |
  |---|---|---|---|
  | SBH Adventure | SBH | Le monde ouvert : l'archipel de Saint-Barth | Ouvert |
  | JJB do Brazil Adventure | JJB | Grappling et JJB | Bientôt |
  | Sénégal Adventure | SEN | Lutte gréco-romaine et beach wrestling | Bientôt |
  | Japan Adventure | JPN | Lutte féminine et sumo | Bientôt |
  | Russian Adventure | RUS | MMA | Bientôt |
  | USA Adventure | USA | Lutte libre et folk wrestling | Bientôt |
  Chaque guichet a sa couleur et son pictogramme (ni drapeau ni logo : une île, une ceinture nouée, un soleil sur le
  sable, un portique, un octogone, un casque de lutte). Ouvrir une aventure plus tard : passer `ouverte` à vrai dans
  `REGLES.hall.aventures`.
- **Le guichet ouvert.** Il montre le passeport et la **carte d'embarquement** (vol WBC 001, du Hall d'accueil à l'Île
  principale, porte A1, siège 1A, le nom du coach). Le joueur **glisse** la carte (un simple toucher ne suffit pas ;
  glissée à moins de 80 %, elle revient) : le tampon se pose, le talon se déchire, et il arrive sur l'Île principale
  **à côté de l'avion**, sur la piste.
- **Un guichet fermé.** Sa fiche prend la couleur de son enseigne, dit « Bientôt » et ce qu'on y pratiquera ; JARVIS
  explique (« Rideau baissé, Coach… ») et renvoie vers le guichet ouvert. Rien n'est gagné ni perdu.
- **La porte « Online »** (Corentin, 14/12/2026 ; étape 5 des idées iPhone). Au fond du hall, devant la baie vitrée,
  une grande porte d'embarquement « ONLINE » (illustration `online.webp`). Elle est **ouverte pour tous, tout de
  suite**, même pour une partie neuve, sans passer par l'histoire ni par un guichet : dans l'histoire, les quêtes en
  ligne restent secondaires. Elle ouvre une fenêtre à quatre tuiles, dans l'ordre : **Combat classé** (la recherche
  d'un adversaire se lance tout de suite), **Combat entre amis** (salle avec un code), **D1 par équipe** (grisée sans
  championnat à jouer, avec la date d'ouverture du prochain quand elle est connue) et **Classement**. Chaque tuile ouvre
  l'écran existant du mode, sans ses cadenas du menu de l'ancien jeu ; en sortir (croix, « Retour », fin du combat)
  ramène au hall, pas sur l'île. Sans compte, une ligne le rappelle avec « Mon compte ». Une victoire en ligne compte
  comme d'habitude (médailles, classement, quêtes secondaires en ligne). Le serveur suit la version des joueurs : ce
  qui en dépend (classé, D1) ne marche dans la version de test qu'après la publication du soir. Règles :
  `src/moteur/hall.ts` (`tuilesOnline`, `etatD1`, `retourAuHall`), textes : `REGLES.hall.online`, tests :
  `tests/hall-online.test.ts`.
- **Le passeport de coach.** Six cases, une par aventure. Le **tampon** d'une aventure est posé au **premier
  embarquement**, avec sa date (« SBH · 10 déc. ») ; il garde ensuite cette première date. JARVIS remet le passeport à
  la première visite du hall. On le retrouve dans le hall (bouton « Passeport ») et dans le **Sac**.
- **Les annonces du hall** (le panneau des départs, la borne, le bouton « Annonces »). Le hall ne réécrit rien : il
  montre les annonces de JARVIS du chat général (`src/page/annonces-chat.ts` : les 2 premières du Kit communication
  et la dernière annonce datée déjà sortie) et les 3 dernières mises à jour (`src/page/nouveautes.ts`), résumées en une
  ligne ; « Tout lire » ouvre la fenêtre des nouveautés du jeu. Une **pastille** compte ce qui reste à lire : annonces
  pas encore ouvertes au hall (retenues dans la sauvegarde) et mises à jour pas encore vues.
- **Où arrive le joueur au lancement.** **Nouvelle partie : le hall**, puis l'embarquement, l'arrivée sur l'île et la
  suite habituelle (choix du personnage, accueil de Darius…). **Ensuite, il reprend là où il était.** Un joueur
  **d'avant le hall** (sa sauvegarde garde une place dans le monde ouvert) n'est pas renvoyé au hall : il reprend là où
  il était et reçoit le tampon SBH, daté du jour où le jeu le lui donne.
- **Revenir au hall.** Par la **piste de l'Île principale** (l'avion ou le petit terminal « Hall WBC » : « Retourner au
  Hall »), ou par Menus (« Tous les modes » → Hall WBC). Du hall, « Menus » → « Retourner sur l'île » ramène là où il
  était ; glisser sa carte au guichet fait arriver par la piste.
- **La piste de l'Île principale.** Un clin d'œil à l'aéroport de Saint-Barth : une piste courte qui finit au bord de
  l'eau, entre la rade du Port et la baie du nord, avec un petit avion posé et un petit terminal, reliés au chemin du
  Port. Rien n'a été déplacé ; elle apparaît sur la Carte et la mini-carte. Positions : `REGLES.hall.piste`.
- **Sauvegarde.** Un champ de plus, facultatif : `hall` (hall déjà vu, tampons et leur date, annonces lues). Une
  sauvegarde plus ancienne se lit sans erreur ; un tampon d'une aventure inconnue (version plus récente) est gardé.
- **Image du hall.** Le décor est dessiné en code. Une illustration déposée dans `public/ui/hall/hall.webp` le remplace
  toute seule ; le jeu continue d'écrire lui-même les enseignes, les cadenas et le panneau des départs.
- **Le compteur « joueurs qui ont testé »** (Corentin, 10/12/2026). Un petit afficheur d'aéroport en haut à droite du
  hall (noir et or, comme le panneau des départs) : on voit juste le chiffre, qui **grimpe de 0 à sa valeur** à
  l'arrivée (1,2 s, une fois par ouverture ; il attend la fin de l'écran de chargement ; pas d'animation si l'appareil
  demande moins de mouvements). Au toucher : une bulle « **Nombre de joueurs qui ont testé !** », qui se referme au
  toucher suivant, en touchant ailleurs, ou seule après 3,5 s. **D'où vient le chiffre** : le vrai jeu compte les
  joueurs et le glisse dans l'adresse de la démo (`…/beta/?testeurs=128`) ; le hall le lit (un entier de 1 à
  9 999 999, tout le reste est ignoré), le **garde sur l'appareil** pour les visites suivantes, puis le retire de
  l'adresse. **La démo n'appelle aucun serveur.** Sans chiffre connu (aperçu claude.ai, première visite sans passer
  par le vrai jeu) : **pas de compteur**, jamais de zéro. Réglages et textes : `REGLES.hall.compteur` ; règles :
  `src/moteur/hall.ts` (`compteurHall`, `sansCompteur`, `compteurQuiGrimpe`).
- **L'équipe de départ de la bêta** (Corentin, 10/12/2026 : « au lancement de la bêta 2.0 le joueur recommence le jeu
  avec une équipe déjà prête et jouable de la série Classique »). Une **partie neuve** de la démo reçoit six cartes
  de la série Classique (niveau Épique, une de chaque), déjà rangées : **Coach David** au bord du tapis, et cinq
  Lutteurs : **Cocoach, Quentin, Malik, Christophe, Ameline**. Six nations, les quatre familles d'action spéciale
  (contre, défense, attaque, feinte), deux lutteurs puissants et trois plus techniques ; +9 % de Force (bonus
  d'équipe : même série). « Mon équipe » et l'équipe du monde sont rangées pareil ; les cartes de départ ordinaires
  sont gardées. À la première visite du hall, une ligne sous le passeport : « Ton équipe de la série Classique est
  prête : un Coach et cinq Lutteurs t'attendent. » **Une partie de bêta déjà commencée n'est jamais touchée**, ni la
  vraie partie du joueur (la démo range tout à part, `outils/apercu-jeu/rangement.ts`). Liste : `REGLES.departBeta` ;
  règles : `src/moteur/depart-beta.ts`, `src/page/depart-beta.ts` ; tests : `tests/depart-beta.test.ts`.

### Maman de Coco et objets à collectionner (monde ouvert, Corentin, 10/12/2026)
- **La Maman de Coco** se tient près de la Maison de Corentin, sur l'île principale. Chaque jour, elle demande de
  retrouver une affaire que son fils a perdue. Il y en a 7, une par jour de la semaine : corde à sauter, casque,
  écouteurs, chaussures de lutte, chapeau de paille, maillot de la salle d'entraînement, lunettes pour filmer ses séances.
- Chaque affaire a **4 cachettes en tout**. Celle du jour est tirée parmi les lieux déjà ouverts au joueur (île
  principale et ses maisons, îles dont le pont est libre). Seule la cachette du jour est visible.
- On ramasse l'objet (il va dans le Sac), puis on le rapporte à la Maman : **40 pièces + l'objet en souvenir** (objet de
  collection). Les 7 affaires rendues dans la même semaine : un booster Épique en plus.
- **Objets à collectionner** : aucun effet en combat. Deux familles (10/12/2026, voir « Ludo : ce qu'il échange » plus bas) :
  les **objets à échanger** (Exploration, Combats) occupent les places du Sac, **10 au plus** (5 jusqu'au 09/12) ; un de
  plus, et le plus ancien d'entre eux part tout seul au **coffre-fort de la Maison du lutteur**. La **collection souvenir**
  (Quêtes des personnages, Événements) est rangée à part : aucune place, pas de limite. L'objet de quête du jour ne part jamais au coffre.
- Le coffre-fort s'ouvre en présentoir : chaque sorte trouvée, combien au coffre, combien dans le Sac, et « Vider mon Sac ».
- Chiffres et textes : `REGLES.mamanCoco` et `REGLES.collectionObjets` (config.ts). Règles : `src/moteur/maman-coco.ts`,
  `src/moteur/objets-collection.ts`. Tests : `tests/maman-coco.test.ts`.
- L'objet de quête ne prend pas de place dans le Sac. Au coffre-fort, toucher un objet le reprend dans le Sac.
- **Petits objets cachés** (09/12/2026) : 10 objets posés à des endroits discrets des îles (2 sur l'île principale),
  à ramasser **une fois par semaine chacun** (ils reviennent tous le lundi) ; ils rejoignent la collection. Liste et positions : `REGLES.collectionObjets.caches`.
- **Le brocanteur** (09/12/2026) : Ludo, le frère de Coco. Il **change de lieu chaque semaine** (6 étals : île
  principale, Montagne, Compétition, Sociale, Sable, Lutteurs ; toujours dans un lieu ouvert au joueur).
  Il échange **8 objets rares choisis par le joueur** (4 d'Exploration et 4 de Combats, voir « Ludo : ce qu'il échange »
  plus bas) contre **quatre objets de lutteur de niveau III**, un par emplacement (maillot, tête, outil, chaussures),
  tirés au hasard parmi les objets classiques.
  (Jusqu'au 10/12/2026 : un Sac plein de 10 objets, quels qu'ils soient, tous repris.)
  À l'écran, deux mots distincts : **objets rares** (objets de collection : objets cachés, objets des combats, souvenirs)
  et **objets utilisables** (objets de lutteur à 3 niveaux, posés sur une carte). Le Sac montre les deux listes, séparées. Règles : `src/moteur/brocanteur.ts`, chiffres et textes : `REGLES.brocanteur`,
  tests : `tests/brocanteur.test.ts`.
- **Catégories des objets rares** (10/12/2026) : chaque objet rare a une catégorie, **l'activité qui permet de le
  gagner**. Quatre catégories :
  - **Exploration** : les petits objets cachés sur les îles et dans les montagnes (toute nouvelle cachette s'y range toute seule) ;
  - **Combats** : une victoire contre un lutteur du monde (gardien de pont, Malik, Enzo Varga, un lutteur de l'Île des
    Lutteurs) donne un objet rare (Sablier de combat, Jeton de face-à-face ou Petite coupe de vainqueur, au hasard) :
    **1 par jour** (la première victoire du jour), **4 par semaine au plus** (3 jusqu'au 10/12/2026) ;
  - **Quêtes des personnages** : les souvenirs de la Maman de Coco (1 par jour) ;
  - **Événements** : le duel de Toto joué, gagné ou perdu (Plan griffonné de Toto, 1 par semaine), le Coureur des
    événements battu sur toutes ses îles (Dossard du Coureur, 1 par événement), le bunker de Coco (Cadenas du bunker, une seule fois).
- La catégorie se lit sur le nom de code de l'objet : rien de plus dans la sauvegarde, les objets déjà possédés
  retrouvent leur catégorie. Le Sac ne note en plus que le compte des objets rares gagnés en combat (jour et semaine).
- **Le Sac range les objets rares par catégorie** : pour chacune, combien il en porte et une phrase « où en trouver ».
- **Ludo : ce qu'il échange** (QCM de Corentin, 10/12/2026) :
  - Ludo **n'accepte que les objets rares d'Exploration et de Combats** (`REGLES.brocanteur.accepte`). L'échange demande
    **4 objets d'Exploration ET 4 de Combats** (`parCategorie`), **choisis par le joueur** parmi ceux de son Sac.
    **Seuls les 8 objets choisis partent** ; la récompense ne change pas (quatre objets de niveau III, un par emplacement).
  - Les objets de **Quêtes des personnages** et d'**Événements** forment la **Collection souvenir** : ils se
    collectionnent seulement (vitrine du Sac, coffre-fort), ne partent jamais chez Ludo, et auront un rôle plus tard.
  - **Places du Sac** : les 10 places ne comptent que les objets à échanger. Un objet à échanger de plus : le plus
    ancien objet à échanger part au coffre-fort. La Collection souvenir n'a **pas de limite** et rien n'en part tout
    seul (« Vider mon Sac », au coffre-fort, range les deux familles ; un souvenir se reprend toujours du coffre).
  - **Chez Ludo** : il dit ce qu'il prend et ce qu'il manque par catégorie (« Il te manque encore 1 objet d'Exploration
    et 3 de Combats »). « Un tuyau, Ludo ? » : il dit ce qu'il ne prend pas et pourquoi (les souvenirs), puis où
    chercher la catégorie la plus en retard. Quand rien ne manque : « Choisir mes 8 objets » ouvre l'**écran de choix** :
    deux rangées (Exploration, Combats), on touche les objets pour en cocher 4 de chaque (compteurs « 2 / 4 »),
    « Échanger » ne s'allume qu'une fois le choix complet, « Choisir pour moi » coche le coffre, puis les doubles, puis
    les plus anciens ; une confirmation montre les 8 objets, puis la fenêtre de récompense s'ouvre.
  - **Dans le Sac** : un bloc « À échanger chez Ludo » (progression « Exploration 3 / 4 · Combats 1 / 4 », places
    prises, puis les deux catégories) et, à part, un bloc « Collection souvenir » (personnages, événements).
  - **Ludo puise aussi dans le coffre-fort** (QCM de Corentin, 10/12/2026) : pour l'échange, il compte les objets
    d'Exploration et de Combats du **Sac ET du coffre-fort** ; le joueur n'a plus à reprendre ses objets au coffre.
    Les compteurs (dialogue, Sac, écran de choix) valent Sac + coffre. L'écran de choix montre aussi les objets du
    coffre, avec une petite marque « coffre » (au plus 4 par sorte). « Choisir pour moi » prend d'abord dans le
    coffre, puis les doubles du Sac, puis les plus anciens. L'échange retire l'objet du Sac s'il y a été choisi, sinon
    du coffre. Les souvenirs, dans le Sac comme au coffre, ne bougent jamais.
  - **Sauvegarde** : rien de nouveau n'y est écrit. Le Sac reste une seule liste ; la famille d'un objet se lit sur sa
    catégorie. Un ancien Sac qui mélange tout est donc réparti tout seul, sans rien perdre.
  - **Rythme** : les objets de Combats (1 par jour, **4 par semaine**, décidé par Corentin le 10/12/2026) fixent le
    rythme : **un échange par semaine**, en quatre jours de victoire (avant le 10/12 : jusqu'à 2 par semaine pour un
    joueur qui faisait tout).
- Chiffres, noms et phrases : `REGLES.collectionObjets.categories` et `.gains`, `REGLES.brocanteur` (`accepte`,
  `parCategorie`, `textes`). Règles : `src/moteur/objets-rares.ts`, `objets-collection.ts`, `brocanteur.ts`. Écrans :
  `src/page/ecrans/sac-rares.ts`, `ludo-choix.ts`. Tests : `tests/objets-rares.test.ts`, `tests/brocanteur.test.ts`.

### La collection dans le monde ouvert (Corentin, 10/12/2026 ; maquette validée « 5 idées »)
La collection existante (présentoir à ruban, classeur, fiche d'une carte) ne change pas. Cinq nouveautés s'y ajoutent.
- **Le Carnet des lutteurs.** Une fiche par lutteur : les 120 lutteurs (une page par nation) et une page « Archipel »
  pour les lutteurs du monde hors des 120 (Tengiz, Pedro, Cocoach, Malik), soit 124 fiches. Une fiche a **quatre temps** :
  croisé (on lui a parlé), affronté, battu, carte (elle est dans la collection). Tant qu'on ne l'a ni croisé ni affronté
  et qu'on n'a pas sa carte : une ombre « ? ? ? ». Carte grise : croisé ou affronté. Carte en couleur : battu, ou carte
  possédée. La fiche montre le nombre de discussions, de combats, de victoires et de défaites, la phrase du lutteur, et
  où on l'a vu la première fois. Le Carnet suit : les gardiens des ponts, Malik, les fantômes de l'Île des Lutteurs
  (le lutteur de leur carte), les adversaires de la Carrière, le lutteur de l'avis de recherche, les lutteurs du Club.
  Il ne suit pas Enzo Varga, Toto, le Coureur ni le Défi du jour (ils jouent une carte sous leur propre nom).
- **La carte se gagne sur le tapis.** La **première victoire** contre un lutteur du monde (gardien d'un pont, adversaire
  de la Carrière, fantôme de l'Île des Lutteurs) donne **sa carte, si le joueur ne l'a pas** (une seule fois par
  lutteur). Un **Légendaire** donne **5 fragments** de sa carte à la place (il en faut 20). Un Champion du Monde : rien.
  Malik ne donne pas sa carte. Avant le combat, la carte est montrée « En jeu » dans la fenêtre du lutteur ; après, la
  fenêtre « Victoire · Carte gagnée » la montre, puis la fenêtre « Nouvelle carte » habituelle propose de la ranger.
  Les boosters ne changent pas.
- **Ton club prend vie.** Les lutteurs dont le joueur a la carte sont dans la Maison du club, autour du Tapis de
  l'équipe : son équipe d'abord, puis l'effectif du Club, **5 au plus**. Leur parler : « S'entraîner avec lui »
  (un affrontement contre Malik, joué avec ce lutteur), « Voir sa carte », « Mon équipe ».
- **L'Album de l'archipel.** Une page par île (7 pages) : les lutteurs à battre (gardiens du pont qui y mène ; Malik
  sur l'Île principale), les personnages rencontrés (les habitants, et Toto quand il s'y cache), les trouvailles (les
  petits objets cachés de l'île). Un lutteur compte quand il est battu, un personnage quand on lui a parlé, une
  trouvaille quand on l'a ramassée (elle reste comptée même après l'échange chez le brocanteur). **Page complète : un
  booster Épique**, une seule fois par page, envoyé au Coffre des récompenses, et le tampon doré de l'île. La Carte de
  l'archipel montre le pourcentage de chaque île ouverte et le total de l'album.
- **Les avis de recherche.** Dès qu'un premier pont est ouvert : chaque lundi, un lutteur **Épique** se cache sur une île
  ouverte au joueur (une semaine sur quatre : un **Légendaire**). Trois habitants des îles ouvertes ont chacun un
  indice (son île, sa nation, son style). Le trouver, puis le battre : **un combat par jour**, force « normal ».
  Victoire : **60 pièces et sa carte** (Légendaire : **10 fragments**). Il repart le dimanche soir.
  **C'est un combat du monde comme les autres** (Corentin, 10/12/2026) : le joueur lutte avec les niveaux du monde
  (Mon lutteur à son niveau, ou un Lutteur de l'équipe du monde à son niveau de carte, bonus d'équipe du monde et du
  Coach compris), et le combat donne l'expérience de tout combat du monde (+20 victoire, +8 défaite, partagée dans
  l'équipe du monde). Avant : ni niveaux ni expérience.
- **Où les trouver.** Le Carnet et l'Album : au Vestiaire (élément « Carnet des lutteurs »), dans le Sac (bouton), et
  l'Album depuis la Carte de l'archipel. L'avis de recherche : l'affiche à côté du Tableau des quêtes, sur l'Île principale.
- Chiffres et textes : `REGLES.carnet`, `REGLES.clubVivant`, `REGLES.album`, `REGLES.avisRecherche` (config.ts). Règles :
  `src/moteur/carnet.ts`, `club-vivant.ts`, `album.ts`, `avis-recherche.ts`. Lien avec la sauvegarde :
  `src/page/carnet-monde.ts` (champs `carnet` et `avis`, lus avec tolérance). Écrans : `src/page/ecrans/collection-monde.ts`.
  Tests : `tests/carnet.test.ts`, `album.test.ts`, `avis-recherche.test.ts`, `club-vivant.test.ts`, `carnet-monde.test.ts`.

### Mon lutteur dans le monde ouvert : niveau, expérience, points (Corentin, 10/12/2026)
- **Dans le monde ouvert seulement**, la carte Personnage du joueur (« Mon lutteur ») n'a plus de rareté : c'est son
  **niveau** (1 à 30) qui fait sa force. **Hors du monde** (Carrière, combats classés, en ligne, tournois, Collection
  classique, serveur), rien ne change : sa rareté, ses fusions et ses buffs comptent comme avant (`REGLES.personnage`).
- **Expérience** : victoire dans un combat du monde **+20**, défaite **+8** quand Mon lutteur lutte lui-même ;
  **la moitié (+10 / +4) quand une autre carte de l'équipe du monde lutte et qu'il regarde du bord du tapis**
  (cartes à niveaux, 10/12/2026 ; avant : rien) ; un combat abandonné ne donne rien ; quête du jour finie **+50** ; quête d'un personnage du monde
  (Maman de Coco, félicitations, quête mystère) **+50** ; île finie (son pont libéré : Montagne, Compétition, Sociale,
  Sable) **+200**, quel que soit le lutteur qui a battu le gardien. Niveau 2 : 100 d'expérience, puis 10 de plus à
  chaque niveau (niveau 30 : 6 960 en tout).
- **Points** : **2 points par niveau gagné** (58 au niveau 30), à placer soi-même. **Force** : 1 point = +5, de 150
  à 230. **Récupération** : 2 points = +1 %, de 45 % à 58 %. **Endurance** : 4 points = +1, de 54 à 60 (3e réglage,
  10/12/2026 ; avant : 57 %, 6 points = +1, 59). Il faudrait
  66 points pour tout monter : le joueur choisit son style. Une île finie ne donne pas de point (seulement de
  l'expérience). **Points reprenables** (Corentin, 10/12/2026) : le bouton « Reprendre mes points » remet tous les
  points placés dans la réserve, gratuitement, quand on veut, après une confirmation ; le joueur les replace ensuite.
- **En combat dans le monde** (gardiens, Malik, rival, Coureur, lutteurs de l'île, Toto), quand le joueur joue son
  lutteur : ses chiffres sont ceux de son niveau (ni fusion ni buff) ; ses actions, son deck et ses objets restent les
  siens ; le bonus d'équipe du monde et le bonus du coach s'ajoutent (sauf chez Toto, comme avant ; voir « Cartes à
  niveaux »).
- **Équilibre mesuré** (`npx tsx scripts/simuler-mon-lutteur.ts`, même méthode que la puissance des cartes) : niveau 1
  = 41 % de victoires (une commune faible : 39 % ; moyenne des communes : 46 %) ; niveau 30 = de 69,4 % à 71,8 % selon
  la répartition, 70,1 % en répartition équilibrée : **au niveau maximum, Mon lutteur est au-dessus d'une Légendaire à
  son plafond** (niveau 25 : 66,2 % ; fusionnée en Champion du Monde, niveau 30 : 68,5 % ; mesure
  `npx tsx scripts/simuler-cartes-niveaux.ts`), c'est la récompense d'avoir tout fait (Corentin, 10/12/2026 ; le
  premier réglage s'arrêtait entre 55 % et 61 %, le deuxième entre 65 % et 70 %). Les chiffres d'exemple de la maquette (150 / 36 % / 46, plafonds
  240 / 60 % / 66) donnaient 11 % au niveau 1 et près de 80 % au niveau 30 : ils ont été remplacés.
- **Carte « Le galon »** (dans le monde : sac à dos, choix du lutteur) : illustration sur toute la carte, cadre orange
  avec un galon de plus dans les coins tous les 10 niveaux, écusson « NIV. » à la place du médaillon de puissance,
  barre d'expérience, pas de rareté. Cadre, écusson et barre sont dessinés en code en attendant les illustrations.
  **En combat du monde** (Corentin, 10/12/2026) : quand Mon lutteur est sur le tapis, sa carte du face-à-face et celle
  de l'écran de victoire montrent ce cadre et son niveau, à la place de « Commune » et du médaillon de puissance.
  Hors du monde, sa carte habituelle.
- **Sac à dos, « la fiche en tête »** : le bloc Mon lutteur en haut (niveau, expérience, trois chiffres, pastille
  « N points à placer »), puis le Coach et l'équipe du monde avec leurs niveaux (voir « Cartes à niveaux »), puis les objets. Le bloc ouvre
  l'écran des points (un « + » par chiffre, « Remettre à zéro » avant de valider, « Valider », confirmation, et
  « Reprendre mes points » quand des points sont déjà placés) et la carte en grand. Sans carte Personnage : un bouton « Créer mon lutteur ».
- **Annonces** : l'écran de fin d'un combat du monde dit l'expérience gagnée ; au retour dans le monde, une petite
  fenêtre la rappelle, et un niveau gagné propose « Placer mes points » ou « Plus tard » (annoncé une seule fois).
- **Skin de combattant en hologramme** : un lutteur du sac ou du choix qui porte un style posé sur sa carte (style de
  série affiché, ou style d'une carte Champion) montre une **pastille irisée** « Skin » ; la toucher ouvre sa carte
  en grand avec une silhouette bleutée translucide qui tourne (animation légère, figée si le téléphone demande moins
  d'animations). Aucun nouveau moyen d'obtenir un skin.
- **Sauvegarde** : champ facultatif `monLutteur` (expérience, points placés, dernier niveau annoncé). Une ancienne
  sauvegarde se lit sans erreur (niveau 1, 0 point) ; l'expérience des îles se déduit des ponts ouverts (jamais comptée
  deux fois) ; les champs inconnus sont gardés.
- Chiffres et textes : `REGLES.monLutteur`. Règles : `src/moteur/mon-lutteur.ts` ; lien avec la sauvegarde :
  `src/page/mon-lutteur.ts` ; carte : `src/page/carte-galon.ts` ; écrans : `src/page/ecrans/mon-lutteur.ts` ;
  tests : `tests/mon-lutteur.test.ts`.

### Prendre le dos après une esquive aux jambes (monde ouvert seulement, Corentin, 10/12/2026)
- **Où** : dans les combats lancés depuis le monde ouvert seulement (Malik, les gardiens des ponts, les lutteurs de
  l'Île des Lutteurs, l'avis de recherche, le Rival, Toto, le Coureur). Carrière, combats classés, entre amis, en
  ligne, tournois, championnat, combat rapide, tutoriels : **rien ne change**, la règle n'y existe pas.
- **Quand** : une attaque aux jambes (**Simple jambe**, **Double jambe**, **1 jambe 2 jambe**, en version normale ou
  spéciale) est **esquivée** (l'action Esquive l'évite ; une attaque qui rate toute seule ne compte pas, ni une
  attaque arrêtée par une Parade, une Défense ou un Sprawl), **et cette esquive a donné la Vision de jeu** à celui
  qui esquive (le tirage 1 fois sur 2 de l'Esquive, qui existe déjà : aucun second tirage ; réponse de Corentin du
  10/12/2026). Sans la Vision de jeu : pas d'occasion. Réglage `condition` (« vision » ; « toujours » : à chaque fois).
- **Quoi** : celui qui a esquivé voit un petit bouton « Prendre le dos +2 » dans la case du tour, pendant
  **1,5 seconde** ; un liseré se vide pendant ce temps, puis le bouton disparaît seul. Touché à temps : **+2 points**
  tout de suite (ligne du récit « … passe dans le dos de … après son esquive », score mis à jour, image du passage
  arrière). Pas touché, ou l'action suivante choisie avant : rien.
- **Ce qui ne change pas** : les effets de l'Esquive (Vision de jeu 1 fois sur 2, l'attaquant ne peut ni parer ni
  défendre au tour suivant, pas de récupération) et tout le reste du tour.
- **L'ordinateur** qui esquive a la même occasion, à la même condition (la Vision de jeu). Il la saisit selon son
  niveau : **facile jamais, normal 1 fois sur 3, fort 2 fois sur 3** (réponse de Corentin du 10/12/2026). Le joueur
  le voit : ligne du récit, +2 au score adverse, image du passage arrière en bleu.
- **Écart de 10 points** (réponse de Corentin du 10/12/2026) : si ces 2 points font 10 d'écart, la période s'arrête
  **tout de suite** par supériorité technique (le combat, si c'était la période décisive), pour le joueur comme pour
  l'ordinateur, par la même règle qu'en fin de tour ; la pause de fin de période s'affiche comme d'habitude.
- **Cas limites** : pas d'occasion quand le tour a déjà fini la période ou le combat ; pas de bouton dans un combat
  joué en automatique.
- **Combat rejoué** : la prise de dos est notée dans le rapport du combat (après quel tour, par qui, au bout de
  combien de millisecondes) ; le combat se rejoue à l'identique. Un combat hors du monde a exactement le même
  rapport et le même déroulé qu'avant.
- Chiffres : `REGLES.priseDeDos` (`actif`, `points` 2, `dureeMs` 1500, `attaques`, `condition` « vision »,
  `chanceOrdi` facile 0, normal 1/3, fort 2/3 ; l'expert du monde ouvert : 2/3, `REGLES.cerveau.niveauExpert.chanceDos`). Règle :
  `src/moteur/combat.ts` (`occasionDos`, `prendreLeDos`, `ordiPrendLeDos`, `finParEcart`) ; l'option `monde` du combat est éteinte
  par défaut et posée par les lanceurs du monde (`src/page/ecrans/combat.ts`). Tests : `tests/prise-de-dos.test.ts`.

### Combat « BD à glisser » (monde ouvert, Corentin, 11/12/2026) — le combat par défaut du monde

- **Décision** : le combat 3D au chrono n'atteindra pas le niveau visuel voulu avec nos outils. Le combat du monde
  devient un combat à choix en cases de bande dessinée, habillage « ton WBC ». Pour l'instant : **Malik**
  (`REGLES.combatBD.adversaires`) ; les autres combats du monde restent en cartes en attendant.
- **Les règles ne changent pas** : ce sont celles du combat de cartes (les deux choisissent, `jouerTour` juge : points,
  endurance, précision, périodes, tombé). L'ordinateur est celui des cartes, au niveau de l'adversaire du monde.
  Plus tard : quelques combats d'histoire écrits à la main en plus (choix « un mélange »).
- **Le geste** : on glisse la case centrale vers une famille (haut : attaque, bas : défense, gauche : feinte, droite :
  contre ; glissé d'au moins 40 px), ou on touche l'étiquette. Les actions de la famille s'affichent en petites cases :
  on en touche une. Lutte, Second souffle et Fuite stratégique restent en petits boutons sous la case.
- **Le déroulé** : 1 l'avatar du joueur en hologramme face à l'adversaire (2,6 s, après l'écran « Le combat va
  commencer… ») ; 2 le choix ; 3 la case de la technique (les deux actions, « BAM ! +n » si je marque, « AÏE ! +n » si
  j'encaisse, « PFF… » sinon, et les lignes du journal du tour) ; on touche pour tourner la page ; à la fin, de nouveau
  l'hologramme (Victoire / Défaite), puis **la planche du combat** (une case par tour : les deux actions et le score),
  puis l'écran de fin habituel (récompenses, retour au monde).
- **Les avatars hologrammes** (Corentin, 11/12/2026) : chaque joueur a son avatar en hologramme dans son coin, à côté
  de son nom, de ses points et de son endurance. Il a une humeur, montrée par sa couleur, son mouvement et un petit
  visage : **joyeux** (il vient de marquer ; ou il a gagné), **énervé** (il vient d'encaisser), **fatigué** (zone
  rouge), **triste** (mené de 4 points ou plus ; ou il a perdu), sinon concentré. Dans cet ordre de priorité.
  Provisoire : la vignette de la carte teintée ; les vraies expressions dessinées sont à produire.
- **Les lutteurs en 3D, en pied** (Corentin, 12/12/2026) : montrés avec leur modèle normal, sans teinte d'hologramme
  (`src/monde/hologramme.ts`, réglages `REGLES.combatBD.hologramme`). **Au début** : les deux lutteurs en garde, face
  à face, le skin du joueur à gauche, le personnage adverse à droite. **À la fin** : l'arbitre du club, au milieu, lève
  le bras du gagnant ; le perdant, de l'autre côté, baisse la tête. Si la 3D ne vient pas, les portraits restent.
  **Tous les combats du monde** passent en BD (Corentin, 12/12/2026 ; liste `REGLES.combatBD.adversaires` : Malik,
  gardiens des ponts, rival de la montagne, coureur de l'île, Toto, lutteurs fantômes de l'île, avis de recherche,
  tour) : chacun montre le personnage 3D qu'on croise dans le monde ; un adversaire sans modèle (avis, tour) prend
  le mannequin bleu (`persoSecours`).
- **Endurance en pourcentage** (Corentin, 12/12/2026, combat BD seulement) : en plus de la fraîcheur, les trois autres
  comparaisons d'endurance comparent la part d'endurance qui reste (endurance / maximum), pas les points bruts : le
  bonus de l'attaque à deux fois plus d'endurance, la chance de tombé et la défense contre le German suplex.
  Les coins gardent le visage avec l'humeur.
- **Combos et spéciales visibles** (même jour) : l'action qui déclencherait un combo porte l'étiquette « Combo » et
  pulse en orange ; l'action jouable en spéciale porte « ★ Spéciale » et scintille en or. La famille qui en cache une
  a une pastille lumineuse (orange, or, ou les deux), visible avant de glisser. Dans la case de la technique : « Combo ! »
  ou « ★ Spéciale » en grand.
- **Pas de mèche contre l'ordinateur** (on prend son temps). En ligne (à faire) : 10 s, la même case chez les deux,
  choix cachés ; pas de réponse = action ratée.
- **Habillage par lieu** : un thème par lieu du monde ou par cadre (arène, dehors…), choisi par `themeCombatBD`
  (`themeParLieu`, `themeParCadre`) ; pour l'instant un seul thème, « wbc ».
- **Provisoire** : les grandes cases dessinées n'existent pas encore (illustration du lieu, portrait de l'adversaire et
  logos des actions à la place). « Prendre le dos » n'est pas encore proposé dans ce format.
- **Règles propres au combat BD** (Corentin, QCM du 11/12/2026 ; chiffres dans `REGLES.combatBD.regles`). Le jeu de
  cartes classique ne les applique pas.
  - **Plus frais, en énergie perdue** : quand les deux jouent la même famille, on compare l'énergie perdue par chacun
    en pourcentage de sa propre réserve. L'emporte celui qui en a perdu le moins, avec au moins **10 points d'écart**
    (21 % perdu contre 31 % perdu). Moins de 10 points : personne ne marque.
  - **Grosse attaque à préparer** : une attaque de coût 5 ou plus est verrouillée tant qu'il n'y a pas d'**ouverture**.
    L'ouverture vient d'une feinte ou d'une défense réussie au tour d'avant et dure un tour. Les attaques de coût 4 ou
    moins restent libres. Un combo ou une action spéciale se passent d'ouverture.
  - **Défense ratée** : pas de feinte au tour suivant.
  - **Contre réussi** : l'adversaire ne peut pas défendre au tour suivant. Ce verrou remplace, en combat BD, l'ancien
    blocage du Contre (« ni contrer ni relancer »).
  - **Un seul verrou à la fois** : ces deux verrous ne s'ajoutent pas à un blocage déjà posé par une action.
  - **À l'écran** : cadenas sur la famille verrouillée ; les grosses attaques fermées restent visibles, grisées, avec
    l'étiquette « À préparer » ; quand l'ouverture est là, elles portent l'étiquette turquoise « Ouverte » et la famille
    Attaque a une pastille turquoise.
  - **Coup de base** (QCM du 12/12/2026) : en combat BD, tout lutteur a l'action Attaque (coût 4, 2 points), toujours
    libre. Sans elle, 65 lutteurs sur 120 n'avaient aucune attaque jouable sans préparation.
  - **Recharge** (même QCM) : après usage, une action de coût 5 ou 6 attend **1 tour**, une action de coût 7 ou 8 attend
    **2 tours** ; les actions de coût 4 ou moins n'attendent pas. Après un contre, réussi ou non, **toute la famille
    Contre attend 1 tour**. Une période neuve remet les recharges à zéro. La recharge ferme aussi la version spéciale.
    À l'écran : l'action reste visible, grisée.
  - **Légende des cases fermées** (Corentin, 12/12/2026) : toute action que le joueur ne peut pas jouer reste visible
    dans sa famille, grisée, avec une phrase courte qui dit pourquoi : « Ta défense a raté », « Tu viens d'être
    contré », « Bloqué par l'adversaire », « Recharge : 1 tour », « Réussis d'abord une feinte ou une défense »,
    « Pas assez d'énergie » (`REGLES.combatBD.textes.blocages`).
  - **Action perdante** (Corentin, 12/12/2026) : en combat BD, l'action qui perd le duel ne marque rien et n'applique
    aucun effet. La Parade battue par un contre ou une feinte ne prend pas son point (le jeu classique garde sa règle).
  - **Bonus d'ouverture** (QCM du 12/12/2026) : une grosse attaque réussie sur une ouverture marque **2 points de
    plus**. **Plafond** : en combat BD, une action ne marque jamais plus de **8 points** d'un coup.
  - **Action spéciale à préparer** (même QCM) : elle n'est jouable qu'après une **feinte réussie** (ou le déclencheur
    de l'atout de style), pendant 1 tour ; la jouer consomme la préparation. Sa recharge de 3 tours reste. Fermée, elle
    a sa case grisée dans sa famille, avec la légende (« Réussis d'abord une feinte », « Recharge : 2 tours »).
  - **Atout de style** (même QCM ; `REGLES.combatBD.regles.atouts`) : chaque lutteur a un atout selon son style,
    rappelé d'une ligne au début du combat.
    - Attaquant : un contre réussi prépare aussi la grosse attaque et la spéciale.
    - Contreur : une défense réussie prépare aussi la spéciale.
    - Finisseur : une petite attaque réussie prépare aussi la grosse attaque et la spéciale.
    - Technicien : sa préparation dure 2 tours au lieu d'1.
    - Endurant : ses recharges durent 1 tour de moins.
    - Rusé : une feinte réussie enlève 1 tour à ses recharges en cours.
    - Équilibré : pas d'atout.
  - **L'ordinateur** respecte ces règles. Quand il tient une grosse attaque ouverte ou une spéciale préparée, il la
    joue souvent (`ordi.envieGrosse` 65 %, `ordi.envieSpeciale` 50 %) plutôt que le choix prudent de son cerveau.
- Le tapis 3D au chrono reste dans le code, en réserve (le robot l'essaie encore avec `TAPIS=1`).

### Combat au chrono sur le tapis 3D (monde ouvert, Corentin, 10/12/2026)

Règles choisies par Corentin en QCM le 10/12/2026. **Codées sans affichage** (`src/moteur/combat-chrono.ts`, chiffres dans
`REGLES.combatChrono`, tests `tests/combat-chrono.test.ts`) : le tapis, les touches et les animations ne sont pas encore
faits. Le combat de cartes ne change pas.

- **Le temps** : plus de tours. 3 périodes de 45 secondes réelles ; le joueur voit un chrono de 3 minutes qui défile
  4 fois plus vite. Le chrono tourne tout le temps, aussi pendant la fenêtre de réponse et pendant l'action. Une
  technique partie avant la fin du temps va au bout (à confirmer).
- **Victoire** : comme en cartes. 2 périodes gagnées sur 3 ; 10 points d'écart arrêtent la période ; à égalité au
  temps écoulé, le départage des cartes.
- **Lancer** : les lutteurs se déplacent sur un tapis rond (9 m, à confirmer). On lance une technique seulement à
  portée (1,5 m). **Toutes les actions peuvent être lancées**, défenses et contres compris (Corentin, 11/12/2026).
- **Répondre** : l'autre a 2,5 s (2 s si la technique part de moins de 1 m ; 1,5 s et 1 s jusqu'au 11/12/2026, trop court pour Corentin). L'échange est alors jugé comme un tour de
  cartes. Sans réponse à temps : l'attaque passe comme contre une action ratée, sans coût d'endurance pour lui.
- **Ce que voit celui qui répond** : contre un adversaire facile, le nom de la technique ; normal, le début du geste ;
  fort et expert, un simple signal.
- **Recharge d'une touche** : son coût × 0,5 s en zone verte, 0,75 s en orange, 1 s en rouge (zone du lutteur au
  moment où il joue). Les autres touches restent prêtes.
- **Endurance** : elle revient en continu, plus vite hors de portée de l'adversaire (chiffres à régler par simulation).
- **Sortie de zone** : un pied hors du cercle, en marchant ou poussé (celui qui encaisse recule de 0,4 m par point
  marqué ; 0,4 m depuis la simulation du 11/12/2026, choix de Corentin) : 1 point pour l'autre, retour des deux au centre. L'action « Sortie de zone » reste (son point, puis
  retour au centre).
- **L'action à l'écran** (Corentin, 11/12/2026) : seule l'action qui réussit se joue ; si aucune ne réussit, rien ne se
  joue. Les durées des scènes validées sont toutes raccourcies dans la même proportion (2,5 s → 1,8 s) : 1,44 s pour une
  défense ou une feinte, 1,8 s pour une attaque ou un contre, 2,16 s pour une grosse attaque (4 points et plus). Le
  tableau scène par scène viendra avec l'affichage. Personne n'agit pendant ce temps ; le chrono tourne.
- **Passivité** (Corentin, 11/12/2026) : 15 secondes sans jouer d'attaque (1 minute au chrono affiché) donnent 1 point
  à l'autre ; celle des cartes reste aussi (3 échanges de suite sans attaquer).
- **L'ordinateur sur le tapis** (Corentin, 11/12/2026 ; `src/moteur/cerveau-tapis.ts`, `REGLES.combatChrono.ordi`,
  `tests/cerveau-tapis.test.ts`). Le choix de l'action reste celui du cerveau des combats du monde.
  - Il se déplace selon son style et son niveau : l'Attaquant et le Finisseur viennent au contact ; l'Équilibré se place
    juste à portée ; le Contreur et l'Endurant tiennent le centre et laissent venir (5 s, puis ils y vont) ; le Rusé et le
    Technicien entrent puis ressortent après chaque échange. Le facile va à 60 % de la vitesse, le normal à 80 %. La vitesse de déplacement est de 2 m par seconde au plus, pour tous (2,5 jusqu'au 11/12/2026 ; choix de Corentin : plus dur de fuir ou de contourner).
  - À portée, il hésite avant de lancer : facile 2 à 3 s, normal 1 à 2 s, fort et expert 0,5 à 1 s (l'expert lançait presque tout de suite jusqu'au 11/12/2026 : celui qui lance le premier se découvre, cela le rendait plus facile à battre).
    Quand une technique arrive, son temps de réaction dépend de son niveau : facile 1,6 à 2,4 s (de très près, où la
    fenêtre ne dure que 2 s, il lui arrive donc de ne pas répondre à temps), normal 0,5 à 1 s, fort 0,3 à 0,6 s, expert
    0,2 à 0,4 s.
  - Il évite la passivité : à 4 s de la pénalité des 15 s, ou après 2 échanges sans attaquer, il va au contact et
    lance une attaque. Le facile l'oublie presque toujours (9 fois sur 10) ; les autres jamais.
  - En zone rouge, normal, fort et expert reculent 3 s hors de portée pour souffler (pas plus d'une fois toutes les
    9 s) ; le facile jamais. Il ne joue jamais la Fuite stratégique.
  - Le bord : le facile n'y fait pas attention ; le normal évite de sortir ; le fort et l'expert évitent le bord et se
    placent entre le centre et le joueur pour le pousser dehors.
- **La reprise** : après un échange et son action à l'écran, personne ne peut lancer pendant 1 s ; on se replace.
- **Mesure** (`npm run tapis`, 11/12/2026, 1 000 combats par niveau, joueur simulé qui sait jouer, cartes au hasard) :
  73,7 % de victoires contre le facile (cible 80 %), 62,8 % contre le normal (60 %), 48,3 % contre le fort (45 %),
  39,6 % contre l'expert (mesure refaite à 2 m par seconde). Un combat dure environ 1 minute, 8 à 9 échanges par période ; une période sur trois va au
  bout de ses 45 s, les autres s'arrêtent à 10 points d'écart ou par un tombé, comme en combat de cartes.
- **Second souffle sur le tapis** (Corentin, 11/12/2026 ; `REGLES.combatChrono.souffle`) : une touche, une fois par combat, sous
  25 d'endurance comme en cartes, hors d'un échange. Le lutteur reste 2 s sans bouger, sans lancer, sans répondre et sans
  récupération continue, puis reçoit ses 15 d'endurance d'un coup. Si l'adversaire lance une technique pendant ce temps,
  il n'y a pas de fenêtre de réponse : l'échange est jugé tout de suite comme en cartes (il reçoit quand même son
  endurance, et une attaque rapporte 1 point de plus à l'adversaire). Une période qui finit pendant le souffle ne le dépense pas.
- **Lutte sur le tapis** : l'action de secours, comme en cartes. La touche n'existe que si plus aucune action n'est payable ;
  elle sert à lancer ou à répondre, ne recharge pas, et l'échange est jugé comme en cartes (3 chances sur 10 de marquer 1
  ou 2 points). Elle ne se joue pas à l'écran comme une action réussie.
- **L'ordinateur** joue les deux. Normal, fort et expert s'écartent à 2,5 m avant de prendre leur Second souffle, et foncent
  attaquer un adversaire qui souffle ; le facile le prend sur place quand son cerveau le choisit et ne punit pas. Tous
  lancent la Lutte quand ils ne peuvent plus rien payer.
- **Mesure après ces ajouts** (`npm run tapis -- 1000`) : facile 78,6 %, normal 65,0 %, fort 48,1 %, expert 32,7 %. Par
  combat, chacun prend son Second souffle environ une fois sur deux et se fait attaquer pendant une fois sur quatre ;
  la Lutte reste rare (moins de 0,2 par combat).
- **L'écran du combat au chrono** (Corentin, 11/12/2026 ; `REGLES.combatChrono.ecran`, `src/page/ecrans/combat-tapis.ts`,
  `src/monde/tapis.ts`, poses dans `src/moteur/poses-tapis.ts`). Première version, contre Malik seulement
  (`ecran.adversaires`) : son combat ne s'ouvre plus sur l'écran de cartes mais sur le tapis.
  - **Le tapis** : un cercle de lutte (centre jaune, zone orange, tour bleu) posé sur l'illustration « entraînement »,
    caméra fixe de côté, les deux lutteurs toujours à l'écran. Chaque lutteur a le modèle 3D que le jeu lui connaît (le
    skin du joueur, le personnage de l'adversaire) ; sans modèle, une silhouette rouge ou bleue.
  - **Le départ** : après l'écran de chargement, quand les deux modèles sont là (6 s au plus), « Prêts ? » puis « Luttez ! » :
    le chrono ne tourne pas avant.
  - **Déplacement** : le doigt posé sur le tapis fait manette (46 px de course pour la vitesse maximale) ; à droite de
    l'écran = à droite du tapis, vers le bas = vers soi. Au clavier : les flèches.
  - **Touches** : une rangée de familles (Attaque, Défense, Contre, Feinte, et « Secours » pour le Second souffle, la Lutte
    et la Fuite stratégique, visible seulement quand l'une d'elles est disponible) ; toucher une famille ouvre ses
    actions au-dessus (nom, points, temps de recharge restant ; l'action spéciale a son étoile). Une famille sans action
    prête est estompée ; pendant une fenêtre de réponse, les familles prêtes clignotent.
  - **Fenêtre de réponse** : une jauge qui se vide (« Réponds ! ») ; au-dessus de l'adversaire, ce qu'on sait de sa
    technique selon son niveau : son nom, sa famille, ou « ! ».
  - **En haut** : noms, scores, périodes gagnées, chrono de 3 minutes, endurance des deux (verte, orange, rouge). Sous le
    score, « Attaque ! Passivité dans N s » à 5 s de la pénalité. Les dernières lignes du combat passent au-dessus des touches.
  - **Les poses**, par code en attendant les vraies scènes : la garde de lutte (une jambe devant, une derrière, les deux
    fléchies), le balancement des jambes en déplacement, les bras tendus quand une technique part, la pose du Second
    souffle, et pour l'action réussie un geste par famille pendant que l'autre bascule.
  - **Prendre le dos** : le bouton s'affiche 1,5 s après une esquive aux jambes, comme en cartes.
  - **La fin** : le résultat est rangé comme celui d'un combat de cartes ; l'arbitre puis l'écran de fin habituel
    (pièces de Malik, retour au monde). La croix en haut à droite abandonne le combat (perdu, rien n'est compté).
  - Essai automatique : `TAPIS=1 node outils/apercu-jeu/essai.mjs`.
- **Accélération (Corentin, 11/12/2026).** Les lutteurs vont à 2 m/s ; après 1 seconde de déplacement sans s'arrêter,
  celui qui court à fond passe à 3 m/s. Il s'arrête (ou une technique part) : il repart à 2 m/s.
- **Poussée au contact (Corentin, 11/12/2026).** Les lutteurs ne se traversent pas : à 0,6 m, ils se touchent. Celui qui
  avance sur l'autre le fait reculer s'il pousse plus fort. La poussée vaut la force de la carte × la part d'endurance
  qui reste × l'élan (celui qui ne recule pas résiste au moins à 60 %). Le recul va jusqu'à 1,5 m/s, selon l'écart des
  deux poussées. Pousser coûte 1 point d'endurance par seconde. Poussé hors du cercle : sortie de zone (1 point, retour
  au centre). L'ordinateur pousse dès le niveau normal, quand il domine d'au moins 15 % et qu'il est en zone verte.
- **Les touches (Corentin, 11/12/2026).** On touche une famille : ses actions s'ouvrent juste au-dessus, en ronds à
  icône (le logo de l'action, son nom, ses points, les secondes de recharge). L'action touchée part et la famille se
  referme. Quand une technique adverse part : un « ! » saute au-dessus de la tête de l'adversaire et les familles qui
  peuvent répondre brillent fort. À portée, sans rien en cours, les familles prêtes brillent doucement.
- **Fluidité (Corentin, 11/12/2026, lot 1-2-3).**
  - **Action favorite** (revue par Corentin le 11/12/2026) : chaque famille a sa favorite, la dernière action jouée
    de cette famille (au début, la première de la liste). Le rond de la favorite est **toujours affiché juste
    au-dessus de sa famille** : on le touche, elle part. Toucher la famille ouvre **toutes** ses actions, empilées
    au-dessus (la favorite en bas) ; retoucher la famille les referme. Plus d'appui long.
  - **Recharge** : un cercle sombre qui se vide sur le rond de l'action, sur la favorite comme dans la
    liste ouverte. Plus de secondes écrites.
  - **Impact** : au sommet du geste de l'action réussie, 0,1 s d'arrêt sur image (pas en ligne), un zoom, une secousse
    et un éclair (doré pour moi, rouge contre moi) ; un son quand je marque, quand je bloque, quand j'encaisse, quand
    je lance, et une alerte quand la technique adverse part.
- **À deux, en ligne (étape 6).** Le téléphone qui crée la salle
  arbitre : lui seul fait tourner les règles et tire le hasard. L'invité envoie où il va et ses actions (9 fois par
  seconde au plus : le relais jette ce qui dépasse 10), et reçoit l'état complet du combat (10 fois par seconde). Une action de l'invité est numérotée et répétée
  jusqu'à ce que l'hôte l'ait reçue ; elle n'est jouée qu'une fois. Compte à rebours de 3 secondes quand les deux
  joueurs sont là. Un invité muet depuis 3 secondes ne bouge plus ; depuis 10 secondes, il a quitté le combat et
  l'autre gagne (de même si l'hôte ne répond plus pendant 10 secondes, côté invité). Un message illisible, trop long
  ou trafiqué est ignoré. Chiffres : `REGLES.combatChrono.ligne` ; code : `src/moteur/tapis-ligne.ts`.
  - **La salle (mode caché, essai).** Dans « Combat entre amis », l'administrateur (et lui seul) voit « Créer une salle
    chrono » : le tapis s'ouvre avec un code de **5 lettres** (une salle de cartes en a 4). L'ami tape ce code dans
    « Rejoindre ton ami » : 5 lettres ouvrent le tapis. Compte à rebours 3, 2, 1 quand les deux sont là.
  - Cartes de base pour les deux : chacun lutte avec son lutteur du monde (sinon son coach, sinon une carte de base
    qu'il possède), dans sa version de base, sans fusion ni objets. Aucune récompense, rien n'est compté.
    (Corentin, 11/12/2026 : gardé ainsi pour l'essai ; à revoir quand le mode s'ouvrira aux joueurs.)
  - Chacun se voit à gauche de l'écran : pour l'invité, le tapis est montré d'un demi-tour. De la technique de l'ami
    qui part, on ne voit qu'un signal « ! » (Corentin, QCM du 11/12/2026). L'ami a pour l'instant le modèle 3D de Malik.
  - La croix quitte le combat : l'autre gagne. Écran de fin simple : Victoire, Défaite ou Connexion perdue, périodes
    et points, retour à « Combat entre amis ».
  - **Maison du club** : pour l'administrateur, le Tapis de l'équipe propose aussi « Combat au chrono avec un ami
    (essai) », qui ouvre « Combat entre amis ». Les joueurs ne voient que « Voir mon équipe ».
  - **Coupure** : sans nouvelles de l'autre depuis 1,5 s, l'écran affiche « … ne répond plus… on attend » ; le combat
    reprend tout seul si le lien revient avant 10 s. Une page rechargée quitte le combat.
  - Les messages passent par les relais publics du combat entre amis (pas de serveur du jeu).
    Essai automatique à deux joueurs : `node outils/apercu-jeu/essai-ligne.mjs` (`QUITTE=1`, `RETARD=300`, `PERTE=0.2`).
- Pas encore fait : le choix de la caméra dans un réglage, les vraies scènes d'action, les autres adversaires sur le tapis,
  en ligne : le choix de sa carte, le vrai modèle 3D de l'ami, la revanche, la reprise après une page rechargée.

### Le lutteur dirigé par le jeu : le cerveau et les styles (monde ouvert, Corentin, 10/12/2026)

- **Où** : seulement dans les combats du monde ouvert (option `monde` du combat ; pas le combat en enchaînement). Tous les autres modes gardent l'ancien ordinateur, exactement (test sur 600 combats à graines fixes : même déroulé qu'avant).
- **Un seul cerveau** pour les 3 niveaux, et pour le niveau « expert » de quelques boss. Avant de choisir, il joue le tour « à blanc » avec les vraies règles du combat, pour chacune de ses actions face à chacune des actions possibles de l'adversaire, puis note la situation obtenue (sa chance de gagner le combat). Il connaît donc toutes les règles du combat sans les recopier : points, écart de 10 points, tombé, endurance et zones, précision, combos, actions spéciales, passivité, Luttes d'affilée, second souffle, sortie de zone, bras tiré, bonus de fin de période, prise de dos.
- **Ce qu'il regarde dans une situation** : le score et les périodes gagnées ; le nombre de tours restants (une avance pèse plus en fin de période : en tête au dernier tour il défend, mené il tente sa grosse attaque) ; son endurance et celle de l'adversaire, avec ce que coûte chaque zone ; ce qu'il a « en réserve » (bonus de feinte, combo prêt, Vision de jeu, action bloquée, menace de passivité, Luttes d'affilée) ; l'occasion de prendre le dos.
- **Ce qu'il devine de l'adversaire** : il ne voit jamais l'action du joueur. Il mélange les habitudes du joueur (ses 6 dernières familles d'actions) et ce qu'un bon joueur ferait à sa place. Avec la Vision de jeu, il ne reçoit que les 2 actions montrées, sans savoir laquelle est la vraie. Le fort sait aussi quand c'est le joueur qui a la Vision de jeu.
- **Il ne triche pas** : mêmes cartes, mêmes chiffres, mêmes règles que le joueur, à tous les niveaux.
- **La Fuite** : il ne fuit jamais, à aucun niveau (`REGLES.cerveau.fuite` éteint ; confirmé par Corentin le 10/12/2026). Le joueur, lui, garde sa Fuite stratégique.
- **Les 3 niveaux** viennent du même cerveau :
  - **Fort** : aucune erreur de débutant. Il lit bien, mais ne joue pas toujours son meilleur choix (plus deux choix se valent, plus il hésite entre les deux) : c'est ce réglage qui laisse 45 % de victoires au joueur expérimenté.
  - **Normal** : il lit moins bien (moins de tirages, lit peu les habitudes) et fait parfois les erreurs du facile.
  - **Facile** : des erreurs de débutant qui ont un sens, chacune seulement dans la situation où elle existe : s'entêter (refaire la même action qu'au tour d'avant), attaquer fatigué (dans l'orange ou le rouge), oublier de finir un combo, laisser filer une avance (attaquer encore en tête), gaspiller son action spéciale dès qu'il peut ou l'oublier, mal utiliser la Vision de jeu (ne pas regarder, ou croire que la 1re action montrée est la vraie). Entre deux erreurs, il joue correctement.
- **Expert** (Corentin, 10/12/2026) : le cerveau à pleine puissance. Il sait tout ce que sait le fort, **sans retenue** (il joue toujours son meilleur choix : `hesitation` 0) et **sans aucune erreur** (ni erreur de débutant, ni erreur de Vision de jeu). Il ne triche toujours pas et ne fuit pas. **Réservé à Toto et au dernier gardien de pont** (Levan, le dernier des trois gardiens du pont de l'Île de Sable ; liste : `REGLES.cerveau.niveauExpert.personnages`). Il n'existe pas hors du monde ; pour tout le reste du jeu (récompenses, rapport du combat), ces deux combats restent des combats « fort ». Prendre le dos : comme le fort, 2 fois sur 3 (`REGLES.cerveau.niveauExpert.chanceDos` ; pas de réponse de Corentin sur ce point). Mesuré (cartes aux quatre familles d'actions) : le joueur expérimenté gagne **19,3 %** des combats contre l'expert (cartes au hasard), un débutant 15,6 %.
- **Fréquence des erreurs** (`REGLES.cerveau.niveaux`), facile / normal : s'entêter 75 % / 42 % ; attaquer fatigué 70 % / 20 % ; oublier un combo 70 % / 25 % ; laisser filer une avance 70 % / 20 % ; oublier l'action spéciale 80 % / 30 % ; la gaspiller 20 % / 10 % ; ne pas regarder la Vision de jeu 40 % / 10 % ; croire la 1re action montrée 60 % / 25 %. Fort et expert : 0 partout. Hésitation (plus elle est grande, plus il s'écarte de son meilleur choix) : facile 0,6 ; normal 0,36 ; fort 0,28 ; expert 0.
- **Mesures** (`npm run niveaux -- 2000`, 2 000 combats du monde par case, cartes au hasard, graines fixes ; avant = l'ancien ordinateur, après = le cerveau) : taux de victoire du joueur simulé.

| Adversaire | Joueur au hasard | Joueur à habitudes | Joueur expérimenté | Cible |
|---|---|---|---|---|
| Facile | 57,3 % → 55,8 % | 49,2 % → 53,8 % | 77,3 % → **76,4 %** | 80 % (non tenue, voir plus bas) |
| Normal | 49,3 % → 41,8 % | 44,4 % → 37,8 % | 69,6 % → **60,2 %** | 60 % |
| Fort | 31,4 % → 26,7 % | 27,8 % → 22,1 % | 55,5 % → **45,4 %** | 45 % |
| Expert | — → 15,6 % | — → 13,3 % | — → **19,3 %** | aucune (pleine puissance) |

  (Mesuré le 10/12/2026 avec les cartes aux quatre familles d'actions, après le deuxième reréglage.)

  **Reréglage du 10/12/2026** (décision de Corentin : le joueur expérimenté simulé fuit au dernier tour d'une période quand il mène). Taux du joueur expérimenté contre le cerveau, 2 000 combats par case :

| Adversaire | Anciens réglages, joueur sans fuite | Anciens réglages, joueur qui fuit | Nouveaux réglages, joueur qui fuit | Cible |
|---|---|---|---|---|
| Facile | 80,3 % | 81,4 % | **80,3 %** | 80 % |
| Normal | 60,0 % | 61,9 % | **60,4 %** | 60 % |
| Fort | 46,0 % | 47,0 % | **45,6 %** | 45 % |

  Ce qui a bougé : l'hésitation du facile 0,5 → 0,38, du normal 0,3 → 0,26, du fort 0,33 → 0,28 ; s'entêter du normal 38 % → 37 %. L'entêtement du facile (75 %) n'a pas bougé (pas de réponse de Corentin). `npm run niveaux -- 2000 --sans-fuite` remesure avec l'ancien joueur simulé.

  **Deuxième reréglage du 10/12/2026** (les cartes sont passées aux quatre familles d'actions : 34 lutteurs changés, endurances reréglées ; l'adversaire est devenu plus dur au facile et au normal). Joueur expérimenté contre le cerveau, 2 000 combats par case :

| Adversaire | Nouvelles cartes, avant reréglage | Après reréglage | Cible |
|---|---|---|---|
| Facile | 74,8 % | **76,4 %** | 80 % |
| Normal | 55,6 % | **60,2 %** | 60 % |
| Fort | 45,4 % | **45,4 %** (inchangé) | 45 % |
| Expert | 19,3 % | **19,3 %** (inchangé) | aucune |

  Ce qui a bougé : hésitation du facile 0,38 → 0,6 ; hésitation du normal 0,26 → 0,36 et son entêtement 37 % → 42 %. Fort et expert : rien. **Le facile ne tient pas sa cible** : sans toucher à son entêtement (75 %, pas de réponse de Corentin), on ne dépasse pas 76,4 % avec un réglage raisonnable (hésitation 0,9 : 76,4 % ; hésitation 5, autant dire au hasard : 77,9 % ; erreurs de débutant à 85 % : 75,7 %). Proposé à Corentin, non appliqué : entêtement du facile 75 % → 82 % (avec l'hésitation 0,6 : 79,2 %) ; ou 84 % en remettant l'hésitation à 0,38 : 79,6 %.

  Le joueur « expérimenté » simulé calcule la meilleure réponse aux habitudes de l'adversaire, lit honnêtement la Vision de jeu (les 2 actions montrées), tente sa grosse attaque quand il est mené, et prend le dos 85 fois sur 100. **Au dernier tour d'une période, quand il mène, il prend la Fuite stratégique** si la règle de la Fuite le permet sans rien lui coûter : c'est sa première fuite de la période (la 2e retire 1 point), et, s'il est menacé de passivité (ce tour sans attaque donnerait 1 point à l'adversaire), il garde son avance malgré ce point ; sinon il défend (`fuitEnTete`, `scripts/outils-mesure.ts` ; tests : `tests/joueur-simule.test.ts`). Il fuit 0,3 fois par combat en moyenne. L'adversaire, lui, ne fuit jamais.
- **Lire deux tours devant** : essayé (`profondeur: 2`), pas de gain mesuré sur 150 combats, et 15 à 30 fois plus lent. Laissé éteint ; le réglage existe.
- **Temps de réflexion** (`npx tsx scripts/temps-cerveau.ts`, sur l'ordinateur de mesure) : fort 2,8 ms en moyenne, 99 décisions sur 100 sous 7,5 ms, pire cas 17 ms ; normal 1,2 ms ; facile 0,4 ms. L'expert réfléchit aussi vite que le fort (même nombre de tirages ; mesuré côte à côte sur 100 combats : 3,9 ms contre 4,0 ms). Un téléphone est 3 à 5 fois plus lent : cela reste sous un dixième de seconde. Non mesuré sur un vrai iPhone.
- **Un style de lutte par adversaire du monde** (`REGLES.cerveau.styles`, `REGLES.cerveau.stylesMonde`, règle : `src/moteur/styles.ts`). Le style donne un penchant, il ne rend ni plus fort ni plus bête (un attaquant défend quand même son avance au dernier tour). **Le style est montré au joueur** (Corentin, 10/12/2026) sur la fiche de l'adversaire, c'est-à-dire la fenêtre qui propose le combat dans le monde (Malik, le Rival, Toto, le Coureur, les gardiens, l'Île des Lutteurs, l'avis de recherche) : sous sa phrase, un encart « Style de lutte », un mot et une courte phrase. Ce n'est pas un bouton. Le mot montré est toujours celui du style que le cerveau joue. Les six mots et leurs phrases (`REGLES.cerveau.styles`, `nom` et `phrase`) : **Attaquant** « Il attaque sans arrêt et défend peu. » ; **Contreur** « Il attend ton attaque pour la contrer. » ; **Endurant** « Il ménage son endurance et tient jusqu'au bout. » ; **Rusé** « Il feinte souvent pour te tromper. » ; **Technicien** « Il enchaîne ses actions pour placer ses combos. » ; **Finisseur** « Il cherche à placer son action spéciale. » (Le style « Équilibré » n'est porté par aucun adversaire ; s'il l'était : « Il fait un peu de tout, sans point faible marqué. ») Le style est noté dans le rapport du combat, qui se rejoue à l'identique.

| Style | Ce qu'il fait | Facile | Normal | Fort | Expert |
|---|---|---|---|---|---|
| Équilibré | aucun penchant | 74,5 % | 60,3 % | 44,3 % | 19,8 % |
| Attaquant | attaque plus, défend moins, tient moins à son endurance | 73,7 % | 60,7 % | 43,5 % | 28,5 % |
| Contreur | contre plus, défend un peu plus, attaque moins | 74,0 % | 60,7 % | 46,2 % | 41,5 % |
| Endurant | défend un peu plus, garde sa barre d'endurance | 74,5 % | 60,5 % | 45,8 % | 19,2 % |
| Rusé | feinte plus | 74,3 % | 60,7 % | 45,3 % | 24,8 % |
| Technicien | cherche ses combos, sort un peu plus son action spéciale | 74,3 % | 60,0 % | 44,0 % | 19,8 % |
| Finisseur | sort son action spéciale, attaque un peu plus | 74,7 % | 59,0 % | 45,7 % | 22,2 % |

  (taux de victoire du joueur expérimenté, qui fuit en tête au dernier tour, `npm run styles -- 600`, 600 combats par case, mesuré le 10/12/2026 après le deuxième reréglage, cartes aux quatre familles : aux trois niveaux, tous les styles restent à moins de 2 points du style équilibré. **À savoir : en expert, le style pèse bien plus**, parce que l'expert n'hésite jamais et suit donc toujours son penchant : un expert contreur laisse 41,5 % de victoires au lieu de 19,8 %. Toto (contreur) et Levan (finisseur) gardent leur style ; question posée à Corentin.)
- **Les personnages** : Malik attaquant ; Enzo Varga (le Rival) technicien ; Toto contreur ; le Coureur endurant ; les gardiens Tengiz attaquant, Pedro rusé, Bakary finisseur, Jasur rusé, Almaz contreur, Kian endurant, Levan finisseur ; Cocoach technicien. Les autres (Île des Lutteurs, avis de recherche) : style déduit de la carte, d'abord d'un mot de son style écrit (technicien, suplex, contre, feinte, endurance, pression), sinon de la famille de son action spéciale.

| Adversaire | Style | Niveau | Avec son style | Sans style |
|---|---|---|---|---|
| Malik | Attaquant | facile / normal / fort | 67,0 % / 47,3 % / 30,0 % | 69,5 % / 45,3 % / 26,3 % |
| Enzo Varga, le Rival (grade 1) | Technicien | facile / normal | 72,8 % / 47,0 % | 72,8 % / 47,7 % |
| Enzo Varga, le Rival (grade 2) | Technicien | normal / fort | 41,0 % / 20,8 % | 41,3 % / 21,8 % |
| Toto | Contreur | **expert** | 18,0 % | 9,3 % |
| Le Coureur | Endurant | normal | 63,0 % | 61,8 % |
| Tengiz (gardien) | Attaquant | facile | 76,8 % | 76,0 % |
| Pedro (gardien) | Rusé | normal | 66,7 % | 63,3 % |
| Bakary (gardien) | Finisseur | normal | 49,2 % | 48,5 % |
| Jasur (gardien) | Rusé | normal | 60,7 % | 56,8 % |
| Almaz (gardien) | Contreur | normal | 59,0 % | 59,0 % |
| Kian (gardien) | Endurant | normal | 48,8 % | 49,5 % |
| Levan (gardien) | Finisseur | **expert** | 16,2 % | 8,7 % |
| Cocoach | Technicien | facile | 73,8 % | 74,0 % |

  (600 combats par ligne, mesuré le 10/12/2026 après le deuxième reréglage, cartes aux quatre familles, le joueur expérimenté avec une carte au hasard contre la carte du personnage ; les écarts entre personnages viennent de leurs cartes et de leur niveau, peu du style, sauf en expert. **À savoir : avec les nouvelles cartes, le Rival est bien plus dur** (grade 1 facile : 93 % → 73 % ; grade 2 fort : 39 % → 21 %) et Bakary aussi (73 % → 49 %) : cela vient de leurs cartes, pas du cerveau.)
- Code : `src/moteur/cerveau.ts` (le cerveau), `src/moteur/styles.ts`, `REGLES.cerveau` ; branchement `src/page/partie.ts` (`choixOrdi`, `reactionOrdi`) et `src/page/ecrans/combat.ts` (le style du personnage). Tests : `tests/cerveau.test.ts` (un test par savoir), `tests/cerveau-expert.test.ts` (le niveau expert, un test par règle), `tests/joueur-simule.test.ts` (la Fuite du joueur simulé), `tests/styles-lutte.test.ts` (dont le mot et la phrase montrés au joueur), `tests/cerveau-hors-monde.test.ts` (rien ne change hors du monde ; combat du monde rejoué à l'identique).

### Cartes à niveaux et équipe du monde (Corentin, 10/12/2026)
Les 12 choix de Corentin sur la maquette. **Tout ceci vaut dans le monde ouvert seulement** : combats classés, entre
amis, tournois, championnat, guerre de clan, Carrière, puissance des cartes et serveur ne changent pas.
- **Chaque carte a un niveau dans le monde.** La rareté du moment (fusion comprise) fixe le niveau le plus haut :
  Commune **10**, Rare **15**, Épique **20**, Légendaire **25**, Champion du Monde **30**. Même courbe d'expérience que
  Mon lutteur (100 pour le niveau 2, puis 10 de plus à chaque niveau ; 1 260 au niveau 10, 6 960 au niveau 30). Au
  plafond, l'expérience en trop n'est pas gardée.
- **Gain par niveau, automatique** : **+1 Force** par niveau, **+1 % de Récupération** tous les 10 niveaux,
  **+1 Endurance** tous les 20 niveaux (rien à placer).
- **Fusion dans le monde** : elle relève le plafond (la carte change de rareté) et débloque ses actions ; **son bonus
  en % ne s'ajoute pas** aux chiffres dans le monde. Étoiles, fragments, doubles et boosters : inchangés. Les buffs
  posés sur une carte comptent dans le monde comme ailleurs (non tranché par Corentin : comportement d'avant gardé).
- **Équipe du monde** : **Mon lutteur** (une place à lui, en tête) + **1 Coach** + **5 Lutteurs**. Elle est **à part
  de « Mon équipe »** (qui reste l'équipe des tournois, du championnat vérifié par le serveur et des combats en
  ligne) : la changer ne touche ni « Mon équipe » ni le Club. Les places de Lutteurs s'ouvrent comme celles de
  « Mon équipe » (mode histoire, Club). Les Lutteurs se choisissent dans l'effectif du Club et les cartes de
  « Mon équipe » (toute la Collection tant que le Club est fermé).
- **Coachs et Lutteurs** : sont Coachs seulement les cartes des six personnes qui portent la mention « Coach » :
  **Coach David, Sensei Tony, Micka, Eric, Aldric, Pedro** (toutes leurs cartes : Créateur, Classique, Noël, Summer).
  Toutes les autres cartes sont des Lutteurs. Une carte Coach ne se pose qu'à la place de Coach ; un Lutteur ne s'y
  pose pas.
- **Le Coach** reste au bord du tapis : il **ne lutte pas**, il compte pour le bonus d'équipe du monde, il prend sa
  part d'expérience, et il donne **+1 % de Force à l'équipe tous les 10 niveaux** (3 % au plus). Ce bonus et le bonus
  d'équipe du monde (calculé sur le Coach et les Lutteurs, mêmes paliers que partout) s'appliquent à celui qui lutte.
- **Sans carte Coach : Darius tient la place**, offert par défaut (aucune carte n'est donnée). Il monte en niveau
  comme un Coach (même expérience, même bonus de Force, jusqu'au niveau 30) ; il ne compte pas pour le bonus d'équipe.
  Son image « tenue de coach WBC » n'existe pas encore : l'illustration actuelle de Darius est utilisée.
- **Partage de l'expérience** à chaque combat du monde (gardiens, Malik, rival, Coureur, lutteurs de l'île, Toto, et
  l'avis de recherche depuis le 10/12/2026 ; la liste : `REGLES.cartesNiveaux.combats`) :
  la carte qui lutte **100 %** (+20 victoire, +8 défaite) ; les autres Lutteurs de l'équipe du monde, le Coach, et
  Mon lutteur s'il ne lutte pas : **50 %** (+10 / +4). Les cartes restées au Club : rien.
- **Qui lutte** : devant un adversaire du monde, « Commencer avec mon lutteur » envoie Mon lutteur (sinon le premier
  Lutteur de l'équipe du monde) ; « Faire intervenir mon équipe » propose Mon lutteur puis les Lutteurs, jamais le Coach.
- **Une personne, plusieurs skins** : les cartes d'une même personne (Créateur, Classique, Noël, Summer, Grand
  Champion, Marques) partagent **un seul niveau** ; chaque skin garde ses chiffres, ses actions et son plafond ; une
  personne n'a **qu'une place** dans l'équipe du monde. Les cartes à plusieurs personnes (TEAM NEMEA, JO & PROZIS,
  Cocoach WBC Game) comptent à part en attendant la décision.
- **Rangement doux** : la première fois, l'équipe du monde est faite à partir de « Mon équipe » (carte Personnage à
  la place de Mon lutteur, première carte Coach à la place de Coach, les autres en Lutteurs, une carte par personne).
  Darius l'explique dans une fenêtre, **une seule fois** (« Voir mon équipe » / « Compris »). Rien n'est retiré.
- **Le tapis « Mon équipe » du monde ouvre l'équipe du monde** (Corentin, 10/12/2026 ; avant : l'équipe des
  tournois). « Voir mon équipe » (tapis de la Maison du club) et « Mon équipe » (Eric, au Vestiaire) montrent Mon
  lutteur, le Coach (ou Darius) et les Lutteurs, avec leurs niveaux, comme dans le sac à dos ; toucher une carte ou
  une place ouvre le choix. L'équipe des tournois (le tapis à cinq places, ses onglets 1 à 5) reste accessible par le
  bouton « Mon équipe des tournois », en bas de cet écran.
- **Écrans** : dans le sac à dos, le Coach (niveau, bonus de Force, prochain palier) et les Lutteurs, chacun avec une
  pastille « niv. » et une barre d'expérience (bleue au plafond), un « Comment ça marche ? » dépliable ; à la fin d'un
  combat du monde, le bloc « Expérience de l'équipe » (un nom, un rôle, un niveau, une barre et un gain par ligne).
- **Sauvegarde** : champ facultatif `equipeMonde` (Coach, Lutteurs, expérience par personne, rangement, « vu »).
  Valeurs vérifiées à la lecture ; ce que la version ne connaît pas dans ce champ est gardé.
- Chiffres et textes : `REGLES.cartesNiveaux`. Règles : `src/moteur/cartes-niveaux.ts` ; lien avec la sauvegarde :
  `src/page/equipe-monde.ts` ; écrans : `src/page/ecrans/equipe-monde.ts`, `sac.ts`, `fin.ts` ; mesure :
  `scripts/simuler-cartes-niveaux.ts` ; tests : `tests/cartes-niveaux.test.ts`.

### La Tour des Champions universitaires (carte USA, New York ; Corentin, 10/12/2026)

Un bâtiment de Midtown (aucun nom ni logo d'une vraie fédération). Son hall propose quatre épreuves. Le joueur y lutte avec
son lutteur ou une carte de son équipe du monde ; chaque combat donne de l'expérience comme les autres combats du monde.
Règles : `src/moteur/tour.ts` ; chiffres et textes : `REGLES.tour` ; tests : `tests/tour.test.ts`, `tests/tour-montee.test.ts`.
Tous les chiffres ci-dessous sont **à confirmer** après essais (simulations : `scripts/simuler-tour.ts`, `scripts/simuler-montee.ts`).

- **Le tableau des champions** : 5 combats d'affilée, une défaite élimine ; 15 pièces par combat gagné, 150 pour le titre.
- **Les 30 étages** : un champion des États-Unis tous les 5 étages ; une défaite renvoie au début du palier ;
  10 pièces par étage, 60 par champion, 300 au sommet.
- **Sans filet** : on monte sans s'arrêter, l'Endurance ne revient qu'à moitié entre deux combats (jamais moins de la moitié
  au départ) ; 15 pièces par étage ; le record est gardé.
- **La grande montée (250 étages)**, inspirée des tours de combat des dessins animés (mécanique seulement, aucun nom repris) :
  - Un **combat de classement** : gagné, il envoie à l'étage 10, 30 ou 50 selon l'écart de points (0, 4 ou 8 points d'avance).
    Perdu, il est à refaire.
  - **Étages 10 à 190** : une victoire fait monter de 10 étages, une défaite en fait descendre 10 (jamais sous l'étage 10).
    Une victoire rapporte 1 pièce par étage (étage 150 : 150 pièces).
  - **Étage 100** : la clé d'une chambre, 200 pièces, une seule fois. La chambre est une **pièce à visiter** : dans le hall,
    « L'ascenseur des chambres » est fermé sans la clé (il dit comment l'obtenir) et y monte avec. On y trouve le lit, la
    fenêtre sur New York et le carnet de la tour (où en est le joueur dans les quatre épreuves). La clé est gardée même si
    l'on redescend sous l'étage 100.
  - **Étage 200** : plus de pièces, on lutte pour la gloire. **10 victoires avant 4 défaites** donnent le droit de défier un
    maître d'étage ; à la 4e défaite, retour à l'étage 190, compteurs remis à zéro. Plus de **90 jours** sans lutter : retour à
    l'étage 190 aussi. Chaque victoire a 1 chance sur 4 de donner un objet classique de niveau 1.
  - **21 maîtres d'étage**, des étages 230 à 250 (des cartes Légendaires, toujours les mêmes ; le dernier est le Légendaire
    des États-Unis). Battre un maître, c'est prendre son étage ; un maître défie ensuite l'étage au-dessus et ne redescend plus.
  - **Étage 250** : champion de la tour, 1 000 pièces, une seule fois.
  - Force des adversaires : ordinateur facile jusqu'à l'étage 90, normal jusqu'à l'étage 229 (cartes de niveau 1 à 3),
    fort pour les maîtres (cartes de niveau 5).
- **Les lutteurs de la tour dans les maisons** : six lutteurs américains, un par maison (Club, Boutique, Maison du lutteur,
  Vestiaire, Forge, École). Chacun dit à quel étage on le trouve et raconte une anecdote. **Une fois par semaine chacun**
  (du lundi au dimanche, gagné ou perdu), on peut l'affronter, à la force de son étage : 80 pièces pour une victoire, et
  1 chance sur 4 d'un objet classique de niveau 1. Ils ne sont visibles que si la carte USA est ouverte au joueur.

### Le plan de New York, « plan B » (Corentin, 11/12/2026)

Règles : `src/moteur/ville.ts` ; chiffres : `REGLES.monde.newYork` ; tests : `tests/ville.test.ts`.

- **Moitié moins d'immeubles** : un seul immeuble par pâté de maisons (`lot`), soit 170 au lieu de 338. Les rues et les
  avenues font 8 m de large (`largeurRue`).
- **Treize petits parcs** (`squares`) : les cinq d'origine et huit parcs de quartier, du nord au sud. On entre dans chacun.
- **Un parvis par gratte-ciel célèbre** : chacun des cinq est seul sur son pâté (`parvis`, ou son `cote`).
- **La ligne d'horizon** (`horizon`) : les immeubles sont hauts au milieu de l'île et face à Central Park, bas vers les quais.
- **Cinq quartiers, cinq couleurs** (« plan C ») : Harlem (brique), Upper West et East Side (ocre), Midtown (bleu),
  Chelsea / Village / Lower East Side (vert), Financial District (mauve) — façades et toits (`quartiers`).
- **Une arène de lutte par quartier** (`quartiers[].arene`, `arene`) : seule sur son pâté de maisons, en or sur la carte.
  Pour l'instant un décor ; les combats des champions, l'ouverture de la grande montée et le métro sont à venir
  (décisions : `docs/monde-ouvert/decisions-suite.md`).

### Les cinq arènes de quartier et la série « NY » (Corentin, 11/12/2026)

Règles : `src/moteur/tour.ts` ; chiffres et textes : `REGLES.tour.arenes` ; cartes : `CARTES_NY` ; tests : `tests/arenes.test.ts`.

- **Cinq champions, un par arène**, debout devant son arène : Tyrell Banks (Harlem, attaquant), Grace Whitman (Upper East
  Side, technicienne), Jake Morrow (Midtown, équilibré), Lena Santoro (Greenwich Village, rusée), Victor Stern (Wall
  Street, finisseur). Jake Morrow est le seul adversaire du monde ouvert à montrer « Équilibré » (exception voulue). Personnages inventés. Le joueur lutte avec son lutteur ou une carte de son équipe.
- **Ordre libre, force qui monte** : le 1er champion battu est « facile », puis « normal », « normal, carte de niveau 2 »,
  « fort, niveau 2 », et le 5e « fort, niveau 3 », quel que soit le quartier. Le champion lutte avec sa carte Épique.
- **Première victoire** : 100 pièces et **sa carte Épique** (une seule fois). **Les cinq arènes** : 500 pièces de plus.
  Sa carte se montre au retour dans la ville, dans la fenêtre « Carte gagnée » des gardiens de pont (23/12/2026) ; sa Légendaire aussi.
  Au retour, une fenêtre à la fois : la fête de la mission, la carte, l'expérience, puis l'appel de Darius.
  Une défaite ne coûte rien : on retente.
- **Une seule revanche** dans l'arène (80 pièces, **à confirmer**), à la force du moment. Ensuite le champion donne
  rendez-vous **à son étage de la grande montée** : 245 (Harlem), 246, 247, 248, 249 (Wall Street). Il y est maître
  d'étage, avec sa carte **Légendaire** ; l'y battre donne cette carte, une seule fois. L'étage 250 reste au Légendaire
  des États-Unis.
- **La grande montée ne s'ouvre qu'après les cinq arènes**, pour tous les joueurs : le registre du hall dit où en est
  le joueur (« 2 sur 5 »). La progression déjà faite dans la grande montée est gardée, mais le registre reste fermé
  jusqu'aux cinq victoires. (Change la règle d'avant, où le registre était ouvert à tous.)
- **Série « NY »** : dix cartes (cinq champions, Épique et Légendaire), à rareté fixe. Chiffres et actions : ceux d'un
  lutteur des 120 de la même rareté, sans bonus (comme la série Beach). Patron de carte retenu : le panorama « du matin
  au soir » (`direction-artistique/serie-ny/`) ; en attendant ses illustrations, les cartes s'affichent avec le patron ordinaire.
- **Thème des cartes New York** (Corentin, 11/12/2026 : les 5 illustrations validées) : patron des séries, illustration
  sur toute la carte (une par champion, la même pour l'Épique et la Légendaire, `public/ny/<champion>.webp`), cadre
  néon dessiné en code (violet et bleu pour l'Épique, or et orange pour la Légendaire), pastille jaune « NY » au centre
  des actions, mention « New York Collection », numéro de série de 001/010 à 010/010 (ordre de `CARTES_NY`). Filtre
  « New York » dans les listes de cartes. Une carte New York garde toujours son habillage (pas de style Noël).
  Collection : un onglet « New York » (Épiques puis Légendaires, cartes gagnées d'abord), visible dès qu'une carte
  New York est gagnée. Badge peint (au centre des actions et sur la miniature, à la place de la pastille « NY ») et dos de carte
  New York (`public/ui/ny/`) : posés le 11/12/2026.

### Le métro de New York (Corentin, 11/12/2026)

- Une seule ligne, « la ligne des Champions », **gratuite**, six stations numérotées du nord au sud : 1 Harlem,
  2 Upper East Side, 3 Midtown, 4 Tour des Champions, 5 Village, 6 Wall Street.
- **L'entrée, dans la rue** : au coin sud-est du pâté de chaque arène et de la tour, un escalier qui plonge dans le
  sol, rambardes vertes, deux lampadaires à globe rouge, le panneau « METROPOLITAIN » et le numéro de la station. Le
  joueur se présente devant l'escalier : bulle « Descendre · Station … ».
- **La gare** : un quai, des barrières qui ferment l'accès aux voies, les rails, le mur de carreaux blancs, la plaque
  au nom et au numéro de la station. Chaque gare a la couleur de son quartier (la tour : doré).
- **La contrôleuse**, devant les barrières, demande où aller : une **roulette** montre les six stations ; on la fait
  tourner du doigt et un seul bouton, « Y aller », valide (jamais plus d'un choix). Une station pas encore sur le plan
  est grisée avec un cadenas : le bouton se grise aussi.
- **Une station entre au plan du joueur quand il y est descendu une fois** (sauvegarde : `metro`). Avec une seule
  station, la contrôleuse explique qu'il faut descendre à pied dans une autre.
- **Le trajet** : écran noir « Prochain arrêt : … » (durée : `trajet`), puis le joueur ressort dans la rue, devant
  l'escalier de la station choisie.
- Règles : `src/moteur/metro.ts` ; chiffres et textes : `REGLES.monde.newYork.metro` ; dessin : `src/monde/metro3d.ts` ;
  tests : `tests/metro.test.ts`. La contrôleuse est une silhouette provisoire (son image reste à faire).

### Les habitants et les panneaux de New York (Corentin, 10/12/2026)

- **Dix habitants** (`REGLES.monde.newYork.habitants`) : chacun parle de son quartier et donne un repère (le pilote de
  l'héliport, un courtier, un ouvrier du chantier, une étudiante, un supporter de la tour, une ouvreuse de théâtre, un
  vendeur de bretzels à Times Square, un chauffeur de taxi, une joggeuse de Central Park, un musicien de Harlem).
  Ils ne proposent ni combat ni quête. Aucune marque ni personne réelle.
- **Neuf panneaux « route barrée »** (`REGLES.monde.newYork.panneaux`) : un devant chacun des trois ponts et des deux
  tunnels, trois devant l'autoroute du nord. Ils disent pourquoi on ne passe pas.

## Sponsors Yalouz et marché de Noël WBC (Corentin, 07/12/2026)
- **Marché de Noël WBC (groupe « maillot WBC », 15 décembre)** : on garde Johnny, Marwan et JO & PROZIS (toujours cachée
  tant que Prozis n'a pas donné son accord). **Cocoach WBC Game et TEAM NEMEA** sont retirées de la série et gardées pour un
  futur **easter egg** (`attente: 'easter egg'` dans `SERIE_NOEL` : jamais dévoilées aux joueurs, images et chiffres conservés).
  Leurs places vont aux deux sponsors Yalouz.
- **Yalouz** (marque française de vêtements de sport et de lutte, accord donné pour leur image et leurs produits) : **Yalouz
  père** (code créateur **YALOUZ**) et son fils **Yanis** (code **YANIS**), mention « Sponsor · France 🇫🇷 ». Cartes Créateur,
  Classique (3 niveaux), Noël (stand Yalouz du marché), Beach Wrestling Summer, et leur **événement Yalouz** la 2e semaine de
  janvier (du 11 au 17, annonce de teasing dès le 2) avec cartes d'événement, quêtes, fonds d'écran et bannières.
  Sur l'événement, les **produits Yalouz sont au cœur de l'image** ; sur les autres cartes, un simple rappel de la marque
  (petit logo YZ). **Aucun logo France Lutte** tant que la fédération n'a pas donné son accord. Prompts : lot
  `outils/pieces-a-joindre/lots/yalouz.json`.
- **Cartes Noël de Yalouz et Yanis** (faites le 14/12/2026, dévoilées le mardi 15 décembre avec Johnny et Marwan) : groupe
  « maillot WBC », famille WBC game, Légendaire puis Champion du Monde (❄ 025 et 026/042 pour Yalouz, 027 et 028/042 pour
  Yanis, juste après Marwan ; les cartes easter egg passent après eux). Nouvelle catégorie de créateur **« sponsor »** :
  mention « Sponsor · France 🇫🇷 » sur la carte. Scènes : au stand Yalouz du marché de Noël WBC (Légendaire : Yalouz
  habille Yanis d'une doudoune YZ / Yanis montre un t-shirt YZ ; Champion : la foule s'arrache les articles), images de la
  session Chrome (`generations/noel-yalouz/`, `generations/noel-yanis/`), dans `public/createurs/<code>/noel/`.
  **Modèles** : plus aucun Légendaire libre dans la série ; ils reprennent ceux des deux cartes easter egg dont ils
  prennent la place (jamais dévoilées) : Yalouz le Légendaire d'Afrique « Puissant, suplex et feintes » (German suplex,
  Défense, Relance, Feinte), Yanis le Légendaire de Turquie « Explosif, jambes et feintes » (Simple jambe, Sprawl, Relance,
  Feinte, renfort +6 %) : une action de chaque famille, une feinte chacun, aucun jeu déjà pris dans la famille WBC.
  Puissance mesurée avec les règles actuelles : Yalouz 70 puis 74, Yanis 70 puis 75 (Johnny 69 puis 74). Leur carte
  débloque leur **skin** du monde (modèles 3D `yalouz` et `yanis`, image : le visage de la carte Noël).
- **JO & PROZIS et Cocoach WBC Game dévoilées** (Corentin, 14/12/2026) : l'accord de Prozis est donné ; JO & PROZIS et
  Cocoach WBC Game sortent de l'attente et sont dévoilées le mardi 15 décembre avec le groupe maillot WBC (6 cartes :
  Johnny, Marwan, Yalouz, Yanis, Cocoach WBC Game ❄ 029/030, JO & PROZIS ❄ 031/032). Seule **TEAM NEMEA** reste gardée
  pour l'easter egg, rangée en dernier (❄ 033/034). Cocoach WBC Game et Yanis partagent le modèle de Turquie (chiffres et
  actions différents) : 2e exception à « un modèle par carte » dans la série, après StickiFlo.

## Bannière de la bêta 2.0 sur l'accueil (0.124.2, Corentin, 10/12/2026)
- Une bannière « Nouveau · Bêta 2.0 — Le monde ouvert » (bouton « Tester → ») s'affiche **pour tous les joueurs**, en
  **première** place des bannières de l'accueil (avant les cadeaux et tournois, qu'on voit en glissant). Elle mène à la démo
  (…/beta/), une partie d'essai à part : la vraie partie n'est pas touchée. Image : le fond « avenir ».
- Se retire en mettant `BETA_MONDE_OUVERT.banniereAccueil` à `false` (config.ts). Le bloc « Nouveauté » du profil reste
  réservé à l'administrateur (lien à partager).

## La bêta 2.0 au centre de l'accueil (0.124.3, Corentin, 10/12/2026)
- La bannière « Nouveau · Bêta 2.0 » (0.124.2) est retirée (Corentin : « pas fan »). À la place, **au centre de l'accueil**,
  l'illustration de la bêta (le fond « avenir ») au format d'une carte, avec la pastille « BÊTA 2.0 » et la légende « LE MONDE
  OUVERT », remplace la carte « Mon lutteur » / « Ta carte vedette ». La toucher ouvre la démo (…/beta/). Pour tous les joueurs.
- Réglages (config.ts) : `BETA_MONDE_OUVERT.carteAccueil` (la carte, `true`) et `banniereAccueil` (la bannière, `false`).

## Compteur « joueurs qui ont testé la bêta » et fenêtre avant d'entrer (Corentin, 10/12/2026)
- **Qui compte** : toute personne qui entre dans la bêta depuis le jeu (l'illustration de l'accueil, ou tout autre lien
  vers …/beta/), **une seule fois** (un joueur = 1, même s'il revient). **Aucune exception** : Corentin et les comptes
  d'essai comptent comme les autres. Un joueur **sans compte** compte aussi, une fois par appareil (son identifiant
  invisible) ; réglage `REGLES.betaTesteurs.sansCompte` (`false` : seulement les vrais comptes, Google ou e-mail).
- **Comment** : le jeu dépose une fiche `betaTesteurs/<identifiant>` qui ne contient que l'heure du serveur et « vrai
  compte : oui / non » (aucun nom, aucun e-mail). Les règles du serveur n'acceptent que la fiche de celui qui l'envoie,
  une seule fois, jamais modifiée. Le **serveur** recompte les fiches toutes les 10 minutes (programme
  `compterJoueurs`, celui de la Communauté) et range le total dans `reglages/communaute` (`testeursBeta`), que lui seul
  peut écrire : un joueur ne peut ni gonfler le chiffre ni le remettre à zéro.
- **Dans le jeu** : une petite pastille « 👥 128 » à côté de l'illustration de la bêta (pas dedans : la toucher n'ouvre
  pas la bêta). Le chiffre **grimpe** de 0 à sa valeur (1,2 s, une fois par ouverture du jeu ; pas d'animation si le
  téléphone demande moins de mouvements). Un appui ouvre une bulle « **Nombre de joueurs qui ont testé !** », refermée
  par un autre appui ou seule après 3,5 s. **Rien n'est affiché tant qu'aucun chiffre n'est connu** (ni à zéro).
- **Vers la démo** : le chiffre est glissé dans le lien (`…/beta/?testeurs=128`) ; la démo l'affiche dans son Hall sans
  appeler aucun serveur. Le joueur qui vient d'être compté s'ajoute tout de suite au chiffre qu'il voit.
- **Jamais d'attente** : l'entrée dans la bêta n'attend pas le serveur. Sans réseau (ou serveur pas encore à jour), la
  démo s'ouvre avec le dernier chiffre connu, et la fiche du joueur repart à la prochaine ouverture du jeu.
- **Fenêtre avant d'entrer** : au **premier** appui sur l'entrée de la bêta, une fenêtre « Avant d'entrer dans la bêta
  2.0 » : « Tes données de joueur (ta collection et ton niveau) sont sauvegardées. Elles te seront réattribuées en
  cadeau le 25 décembre, après le lancement de la version officielle. » Boutons « Entrer dans la bêta » et « Rester
  ici ». Les fois suivantes, on entre tout de suite ; le rappel discret « Ta collection et ton niveau sont
  sauvegardés. » est dans la bulle du compteur. (Le mois, « décembre », est à confirmer : Corentin a écrit « le 25 ».)
- Chiffres et textes : `REGLES.betaTesteurs` (config.ts). Règles : `src/moteur/beta-testeurs.ts` ; réseau et mémoire :
  `src/page/beta-testeurs.ts` ; affichage : `src/page/ecrans/beta-testeurs.ts` ; serveur : `functions/src/communaute.ts`,
  `firebase/firestore.rules` (`betaTesteurs`) ; tests : `tests/beta-testeurs.test.ts`.
- **Mise en ligne** : la règle et le programme du serveur partent avec la publication du soir (ou « Publier
  maintenant »). Avant, dans la version de test : pas de compteur, la fiche est refusée et attend.

### Les décors 3D de l'île principale (monde ouvert, Corentin, 11/12/2026)

- Les maisons et objets de l'île principale sont dessinés avec des modèles 3D (26 reçus ; le rocher attend qu'un lieu en plante) : chaque décor garde sa
  place, sa porte et sa taille de passage ; seul son dessin change. Si un modèle manque, l'ancienne forme simple revient.
- Les arbres (cocotier, palmier, cactus, tamarinier) sont dessinés en séries, par zones de 40 m.
- Les boîtes aux lettres et les navettes des autres îles utilisent les mêmes modèles. À New York, les maisons restent des
  immeubles ; seuls la boîte aux lettres et le tableau des quêtes y sont repris.
- La piste : cabane « Hall WBC », manche à air, balisages tous les 4 m de chaque côté, deux barrières derrière l'avion.
- Tous les réglages (quel modèle pour quel élément, tailles, poids maximum d'un fichier) sont dans `REGLES.monde.decors3d`.

### Décor fourni et bâtiments jamais cachés (Île principale, Corentin, 11/12/2026)

- L'Île principale est plus fournie : autant d'arbres, mieux répartis, des rochers parmi eux, et des rochers dans l'eau au large du sable.
- Un bâtiment n'est jamais caché par le décor : devant lui, côté porte et côté caméra, aucun arbre sur 7 mètres (au plus un
  petit rocher bas). Le joueur passe toujours entre deux arbres, et les cachettes d'objets rares restent libres.
- Réglages dans `REGLES.monde.relief.fourni`. Validé par Corentin et étendu à toutes les îles en relief (pas New York).

### Les détails du sol (Île principale, Corentin, 11/12/2026)

- Le sol porte des petits détails : touffes d'herbe et fleurs sur la zone verte, coquillages, étoiles de mer, galets et bois
  flotté sur le sable, palmes tombées et noix de coco au pied des palmiers.
- Le bord des chemins est adouci : l'herbe déborde, avec quelques galets et plaques de terre, sur une bande de couleur intermédiaire.
- Le joueur marche sur tous ces détails. Seuls les buissons se contournent ; ils ne cachent aucun bâtiment et laissent toujours passer.
- Réglages dans `REGLES.monde.relief.sol`. Validé par Corentin et étendu à toutes les îles en relief ; sur l'Île du Sable, peu d'herbe et pas de fleurs.

## Combats 3D : règles par style (lot 0, en préparation, Corentin, 14/12/2026)
Plan : `docs/monde-ouvert/plan-combats-3d.md`. Règles sans affichage : `src/moteur/combat3d-regles.ts` ; chiffres :
`REGLES.combat3d`. Pas encore dans le jeu.
- **Lutte libre** : cercle de 9 m ; sortie = 1 point à l'autre ; projection 4 points, 5 si les deux épaules touchent
  (pas de tombé direct, QCM du 14/12) ; 10 points d'écart arrêtent le combat.
- **Gréco-romaine** : pareil, sans prises aux jambes ; 8 points d'écart.
- **Lutte de plage** (09/12) : 3 points pour gagner ; sortie ou chute = 1 point à l'autre ; projection sur le dos 3 points
  si les deux épaules touchent, 1 si une seule.
- **Sumo** : cercle de 4,55 m ; sortir ou toucher le sol fait perdre.
- **Laamb** : une mise au sol gagne tout de suite ; sortir du cercle ne compte pas, on reprend.
- **Jauge d'ascendant** (0 à 100) : prise réussie +20, contre réussi +30, prise subie −15, bàkk +15 ; pleine, elle ouvre
  la Grande Prise, qui la vide.
- **Signal** quand l'autre attaque : or (contrer ou esquiver) ; rouge (seulement s'échapper) si épuisé (endurance rouge)
  et ascendant sous 50. Une grosse prise (4 points ou plus) ne se contre presque jamais : or une fois sur 0,15.
- **Passeport** : un tampon par victoire ; maîtrise d'un style en 5 niveaux (1, 3, 6, 10, 15 victoires) ; le maître
  n'accepte le combat qu'après ses 5 disciples battus.
- **Clip à deux** (14/12, refait d'après les vidéos de Corentin et validé par lui le 15/12) : une prise est jouée par
  les deux lutteurs sur la même horloge, en 4 versions, avec les mains posées sur l'adversaire ou au tapis. Double jambe :
  **réussie** : il prend les deux jambes, soulève l'autre sur son épaule, le renverse sur le dos et le suit ; **écrasée** :
  sprawl, l'attaquant tombe à quatre pattes, le défenseur passe dans son dos ; **contrée** : le défenseur l'enferme, s'assoit,
  le fait passer par-dessus lui (ralenti de moitié) et finit dessus ; **bloquée** : sprawl, puis les deux se relèvent en
  garde. Simple jambe (relevée sur vidéo et validée par Corentin le 15/12, pas encore jouée en combat) :
  **réussie** : il prend une jambe, se relève avec, la cale sur sa hanche, fauche l'autre et le met sur le dos en restant
  debout ; **écrasée** : sprawl, l'attaquant à quatre pattes, le défenseur passe derrière lui ; **contrée** : la jambe tenue,
  le défenseur fait la roue pour se libérer (ralentie à 0,6), puis soulève l'attaquant et le met sur le dos ; **bloquée** :
  sprawl, puis les deux se relèvent en garde. **Toutes les prises du lot 1** (16/12, relevées sur les vidéos, validées par
  Corentin le jour même, pas encore jouées en combat) : ceinture arrière, arraché, tour de hanche, bras roulé et sprawl en 4 versions
  (au sprawl, c'est le défenseur qui plonge dans les jambes), plus six gestes de poussée debout en une version (pousser puis
  tirer, rotation, repousser, subir, tirer le bras, tirer en bas). **Appuis et poids** (`.clips.appuis`, `.clips.physique`) :
  un pied qui porte est à plat ou sur la pointe, jamais sur le talon ; un pied qui se déplace fait un petit pas levé ; un
  corps porté suit avec un léger retard, sa chute accélère, puis il rebondit un peu. **Mains** (`.clips.doigts`) : elles se
  ferment sur ce qu'elles tiennent, à plat au tapis, à demi fermées en garde ; au poing, le pouce se couche en travers des
  doigts (`src/monde/doigts.ts`). Le tapis ne bouge pas : la caméra et la lumière suivent les lutteurs.
  **Garde** (décrite par Corentin le 16/12, pas encore jouée en combat) : face à face, immobile, jambe avant fléchie, jambe
  arrière prête à pousser, le dos bien penché, les deux bras repliés devant soi, mains ouvertes à hauteur du bassin, paumes vers le sol et un peu vers les jambes de l'adversaire, regard sur lui
  (`garde-base`, en boucle) ; deux déplacements, qui commencent et finissent dans cette garde : avancer et reculer en pas
  chassés (`garde-avancer`), tourner l'un autour de l'autre (`garde-tourner`). Les pieds ne se croisent jamais.
  **Scènes solo** (validées par Corentin le 16/12, pas encore jouées en jeu) : un lutteur seul, une version,
  3 à 7,5 s, d'après ses vidéos. Cinq **entrées** (salut, bras levés, doigt au ciel, roue, double roue), cinq **victoires** (bras
  levés, grand écart, poings au ciel, appel au public, acrobatie), trois **défaites** (sur le dos, à genoux, effondré), quatre de
  **sumo** (shiko, shiko haut, départ, poussées des paumes) et trois de **laamb** (entrée ; la danse, d'une seule traite, 14 s ; la frappe au sol). Cadrage :
  `.clips.solo`. **Quelle version selon le duel**
  (Corentin, 14/12) : l'attaque passe → réussie ; la défense gagne → écrasée ; le contre gagne → contrée ; même famille
  et personne ne marque → bloquée ; deux défenses → rien (`versionDuDuel`, `REGLES.combat3d.clips.versionParIssue`). **Corps solides** : les deux corps ne se traversent
  jamais ; celui qui gagne l'échange mène, celui qu'il touche suit (poussé, ou soulevé s'il n'est plus debout), sans à-coup ;
  un corps couché repose sur le tapis. **Impact** : l'image se fige un
  instant, l'écran tremble, la caméra se rapproche, la poussière (tapis, sable ou terre) jaillit ; en mode « animations
  réduites », ni tremblement ni rapprochement (la pause et la poussière restent). Chaque prise est un petit fichier téléchargé la première fois qu'on la joue
  (`REGLES.combat3d.clips`, `.impact`, `.fichiers`).
- **Cercle de Poussière, le duel éclair** (lot 2, version 2 du 16/12, d'après les retours de Corentin ; maquette privée, pas encore
  dans le jeu) : contre Malik, sur la plage de l'Île du Sable, en lutte de plage : le premier à **3 points**, ou **45 secondes** ; à
  égalité, **point en or**.
  - **Attaquer** : Malik découvre une zone, jamais deux fois de suite la même. Elle est **rouge** (trop tôt), puis **dorée** (la prise passe
    souvent : de 95 % en Tranquille (Corentin, 17/12/2026) à 56 % en Redoutable, moins si on est fatigué), puis **dorée brillante** (elle passe toujours). Tête → tour de
    hanche ; bras → bras roulé ; taille → soulevé ; jambes → double jambe, puis simple jambe.
  - **Le premier sur le dos perd le point** (Corentin) : aucune scène où celui qui marque tombe le premier sur le dos n'est jouée (un
    test le mesure). L'arraché et la ceinture arrière ne sont donc plus dans le duel ; le **soulevé** (fin de la simple jambe contrée,
    rôles échangés) les remplace.
  - **Points** : mis au sol, contré ou sorti du cercle : 1. Les deux épaules plaquées : 3, avec la **combinaison réussie** sur un lutteur qui
    n'est plus en zone verte d'endurance, ou avec la Grande Prise (un lutteur frais protège son dos).
  - **La combinaison** (Corentin, 17/12/2026) : après la zone qui lance la prise, 2 zones dorées s'allument sur l'autre, l'une après l'autre.
    Toutes validées : la prise vise les deux épaules. La première laissée passer sans la toucher : simple mise au sol. Une touchée trop tôt,
    ou laissée passer après la première : l'attaque est ratée. Une autre zone touchée ne compte pas. La qualité de l'attaque est la plus
    basse de ses zones. En ligne, l'autre voit le signe pendant toute la combinaison ; Malik fait aussi les siennes, selon son niveau.
  - **Se défendre** : Malik se prépare (l'écran rougit), puis des zones apparaissent l'une après l'autre sur le joueur : **4** contre une
    attaque brillante, **1 à 3** contre une dorée (petite, moyenne, grosse prise), **2 ou 0** s'il a raté (pour le contrer, au moins
    2 zones : Corentin, 17/12/2026). Toutes validées : bloqué ; toutes brillantes : contré. Une autre zone touchée ne compte pas ; **une
    zone ratée** (trop tôt, ou laissée passer) **arrête la défense : sa prise passe** (contre une attaque ratée : simplement bloquée).
  - **Tourner** : les deux se déplacent. Pendant qu'il se prépare, son attaque est annulée ; au tout dernier moment, elle part dans le vide. Puis il faut attendre (7 s de garde) avant de tourner de nouveau.
  - **Le bord** : bloquer et réussir ses prises fait reculer l'autre. Au bord, le cercle rougit : une zone « Pousse ! » pour le sortir
    (1 point), ou « Pivote ! » pour se sauver et échanger les places.
  - **Passivité** (1 point pour l'autre) : 30 % du temps du duel passé en garde sans attaquer, en cumulé (les 3 secondes qui suivent une attaque ne comptent pas) ; ou trois
    attaques subies de suite sans marquer.
  - **Endurance** : trois zones de couleur comme dans les autres combats ; chaque geste coûte, elle revient en garde.
  - **Feintes** : aux niveaux Sérieux et Redoutable, une zone rouge montre un éclat doré, disparaît, et la vraie s'ouvre ailleurs. Le joueur
    peut feinter aussi : l'autre mord et se découvre, ou il attaque plus tôt.
  - **Il comprend** : une zone attaquée plusieurs fois s'ouvre moins souvent et moins longtemps.
  - **Grande Prise** : une jauge monte avec les réussites ; pleine, une grosse prise qui passe à coup sûr, 3 points.
  - **Trois styles** : Presseur (fait reculer plus fort), Contreur (défend plus facilement et contre plus tôt), Technicien (brillant plus
    large, grosses prises moins chères). **Les cartes comptent** : force, endurance et récupération de « Mon lutteur » et de la carte de
    Malik (Épique, Légendaire, Champion du Monde selon sa force).
  - Règles : `src/moteur/duel-eclair.ts` (écrites pour deux côtés : en ligne, les zones de défense seront celles de l'autre joueur),
    chiffres : `REGLES.combat3d.duel`.
  - **À deux, en ligne** (Corentin, QCM du 16/12/2026 ; règles faites, réseau et écran à venir ; entre amis, sans gain ; le classé viendra
    quand tous les nouveaux modes seront prêts) : chacun voit des zones s'ouvrir sur l'autre, au même rythme ; **le premier qui touche
    attaque**. L'autre voit le signe **1 seconde** (il peut tourner : l'attaque est annulée, ou part dans le vide au dernier moment), puis
    valide ses zones (4 contre une brillante, encore plus courtes qu'avec l'ordinateur ; 1 à 3 contre une dorée ; 0 ou 1 contre une
    ratée). **Feinte** : l'autre voit un signe et l'éclat doré ; s'il réagit (il touche ou tourne), il mord : il perd son tour pour tourner,
    et la vraie zone s'ouvre pour l'attaquant, déjà dorée. La Grande Prise passe à coup sûr. Chacun joue « Mon lutteur ». **Largeur des
    zones selon la division** de chacun (Bronze et Argent : Tranquille ; Or et Platine : Sérieux ; Diamant et Maître : Redoutable), même
    contre un joueur d'une autre division. Chaque toucher est jugé sur le téléphone de celui qui touche, l'hôte vérifie et tranche.
    Déconnexion, abandon, revanche : comme le combat au chrono à deux. En ligne, chaque zone de défense dure 30 % de plus (Corentin,
    17/12/2026), et l'hôte attend encore **0,5 seconde** un toucher parti à temps de l'autre téléphone (Corentin, 23/12/2026 ; 0,35
    avant : trop court pour l'aller-retour par le relais). Chaque téléphone envoie 9 messages par seconde au plus. Chaque toucher compté donne un retour : vibration (Android ; petit « tic » sur iPhone avec iOS 18), éclair vert (validé),
    or (parfait) ou rouge (raté) sur la zone, et un petit son. Écran : `ouvrirDuelEclair()` (créer une salle de 5 lettres ou entrer le code
    d'un ami, choisir son style ; ✕ pour quitter : l'autre gagne ; revanche quand les deux la demandent).
- **Tapis Libre, la lutte libre en déplacement libre** (lot 5, version 2 du 17/12/2026, d'après les retours de Corentin après son essai
  sur iPhone ; maquette privée, pas encore dans le jeu ; téléphone **à l'horizontale**). Inspiré d'un jeu mobile de lutte vu en vidéo :
  on en reprend la façon de jouer, rien d'autre.
  - **Le combat** : deux périodes de 3 minutes. **10 points d'écart** : victoire tout de suite. À la fin du temps : le plus de points ;
    à égalité, la plus grosse prise, puis le dernier point ; à 0-0, **point en or**. Un **tombé** : victoire.
  - **Se déplacer** : un joystick (à gauche). Les deux lutteurs se font toujours face ; on ne se traverse pas, et l'on ne pousse pas
    l'autre en marchant sur lui. Le tapis : 9 m, zone rouge de 1 m, cercle d'or au centre.
  - **La sortie** : un pied hors du cercle rouge : **1 point pour l'autre** (les deux dehors en même temps : personne). **Une prise réussie
    ou un contre, lancés dans le cercle, comptent** même s'ils finissent dehors : la prise va au bout, puis retour au centre (Corentin, QCM
    du 25/12/2026 ; avant, il fallait que l'autre ait déjà les pieds en l'air). **Une attaque arrêtée** (bloquée, ou écrasée avec passage
    derrière) garde la règle du 24/12/2026 : l'action s'arrête, 1 point pour celui qui est encore dans le cercle. **Au sol**, sortir ne
    donne aucun point. Lutte libre et Olympique : on reprend debout, au centre. **Folkstyle : on reprend au sol, au centre, dans la même
    position** (Corentin, QCM du 25/12/2026) ; le travail continue où il en était : temps passé dessous, mises en danger déjà faites,
    avertissement. En Folkstyle, la fuite du tapis debout garde sa règle (avertissement, puis 1 point).
  - **Le replacement** (sortie, arbitre qui relève les lutteurs, nouvelle période, scène finie trop près du bord) : **le chrono s'arrête**,
    les deux **reviennent au centre en marchant** (jamais de téléportation ; du sol, ils se relèvent d'abord), **l'arbitre fait signe de
    lutter**, puis le chrono et les boutons repartent ensemble. Le coup d'envoi se fait de la même façon.
  - **L'arbitre** : toujours sur le tapis, à 3 m des lutteurs, toujours derrière eux pour la caméra (jamais devant).
  - **Trois gros boutons** (à droite), le geste dépend de la distance :
    **Jambes** (double jambe de près, simple jambe de plus loin : **2 points**) ;
    **Projection** (de près ; tour de hanche, bras roulé, soulevé, arraché, chacune à son tour : **4 points**, le dos de l'autre
    touche le tapis ; après une tirade de bras réussie : la ceinture arrière, 2 points, elle finit à plat ventre) ;
    **Pré-action** (tête claquée au contact, tirade de bras de près, feinte de loin).
  - **La pré-action réussie** : l'autre perd de l'équilibre, reste figé un instant et « **ouvert** » deux secondes : l'attaque
    suivante passe mieux (la ceinture arrière encore mieux après la tirade de bras). Ratée : on perd un peu d'équilibre.
  - **L'équilibre** (barre au-dessus de chaque lutteur) : une attaque passe mieux sur un lutteur déséquilibré, surtout les projections,
    qui ne passent presque jamais sans préparation. Il baisse quand on rate ou qu'on subit une pré-action ; il remonte en garde.
  - **La défense est automatique** : une attaque qui ne passe pas est bloquée ; parfois écrasée (jambes : le défenseur **passe derrière,
    2 points**, 3 en Folkstyle ; Corentin, 25/12/2026, avant : aucun point), parfois **contrée (2 points)** si le défenseur est bien en équilibre (simple jambe, arraché : les seuls contres filmés où
    celui qui marque ne tombe pas le premier sur le dos). On peut aussi s'écarter pendant l'élan : l'attaque part dans le vide.
  - **Réglage « À la main » (experts)**, à choisir avant le combat : deux boutons de plus, **Sprawl** (contre les jambes) et **Bloquer**
    (contre les projections). **Ils n'apparaissent que pendant un assaut de l'adversaire**, feinte comprise (elle se montre comme une
    attaque aux jambes : c'est le piège), et un court instant après. Le bon geste pendant l'élan arrête l'attaque à coup sûr et l'on
    reste debout (25/12/2026) ; au dernier moment (barre dorée) : contre, ou passage derrière contre une double jambe (2 points, 3 en Folkstyle). Le bon bouton s'allume. Défendre sur une feinte, c'est mordre à coup sûr ; **sprawler sur
    une feinte offre son dos** : la projection de l'autre devient la ceinture arrière, avec plus de chances (« Passe dans son dos ! »).
    En échange, un lutteur qui défend à la main ne mord jamais tout seul à une feinte : seulement s'il défend dessus.
  - **Les voyants** : chaque bouton porte la lumière de sa chance (**verte**, **orange**, **rouge** ; grise : impossible) et le nom du
    geste qui partirait. Le **bouton conseillé s'entoure d'or**, une **phrase d'une ligne** dit quoi faire (« Feinte, puis attaque »,
    « Il est ouvert : attaque ! », « Attention au bord »…), et **l'adversaire à prendre brille** (anneau d'or sous lui, « Attaque ! »).
  - **Les éclats** : le corps du lutteur s'illumine un instant (seul son avatar brille, sans rayon de lumière autour de lui) : **or**
    quand on réussit ou qu'on marque, **rouge** quand on rate ou qu'on subit, **bleu** (le bouclier) quand on bloque.
  - **Une prise réussie se voit** (inspiré des jeux de combat : l'arrêt sur image à l'impact, les éclaboussures de couleur, le ralenti de
    cinéma), en trois effets **gradués** : rien de plus pour 1 point ; petit pour 2 points ; fort pour 4 points ou un contre ; maximal
    pour la Grande Prise et le tombé. **L'arrêt doré** : au moment où le corps touche le tapis, tout se fige un court instant (de 0,09
    à 0,26 s), la salle s'assombrit, une onde d'or part du point de chute, l'image tremble, et les deux lutteurs s'illuminent (aucun rayon de lumière).
    **L'éclaboussure** : des giclées d'or et de la couleur de celui qui marque (rouge : toi ; bleu : lui) jaillissent et retombent en
    taches sur le tapis ; les points claquent en grand au point de chute, puis filent vers sa licence. **Le coup de projecteur**
    (4 points et plus) : les deux lutteurs sont éclairés (sans faisceau visible), deux bandes de cinéma, la caméra tourne autour de la chute au ras du
    tapis, de la poussière d'or monte ; les boutons s'effacent le temps de regarder. Chiffres : `REGLES.combat3d.tapisLibre.effets`.
  - **Au sol**, après une amenée, une projection, un contre ou une attaque écrasée : **une jauge**. Un curseur va et vient ; on touche
    quand il passe dans sa zone dorée. Celui du dessus le **ceinture** et le roule (**2 points**, une fois, puis l'arbitre relève) ; celui du
    dessous **se relève** (pas de point, on reprend debout sur place). La zone s'élargit quand l'autre est déséquilibré, rétrécit avec la
    fatigue ; celle du dessous grandit avec le temps. Raté : un temps d'attente, et la zone change de place. Sans action, l'arbitre les
    relève après 9 secondes. **Tombé** : un retournement sur un lutteur dans le rouge d'endurance peut finir le combat.
    **Ajout du 23/12/2026 (Corentin, QCM après sa séance iPhone)** : le tombé est expliqué dans les Règles de la lutte libre (« Le
    tombé. Dessus, retourne un adversaire épuisé (souffle dans le rouge) : une fois sur trois, c'est le tombé. Garde ton souffle pour
    ne pas te faire plaquer. ») ; au bunker, Cocoach le redit après une défaite par tombé (« Tu étais à bout de souffle : garde-en pour
    le sol. », `REGLES.traces.combat.perduTombe`).
    **Les lutteurs se replacent selon la situation** (Corentin, 24/12/2026 ; règles : `src/moteur/sol-positions.ts`, scènes :
    `outils/clips/sol.ts`, affichage : `src/monde/sol-positions.ts`, chiffres : `REGLES.combat3d.tapisLibre.solPositions`, tests :
    `tests/tapis-sol-positions.test.ts`). Avant, ils restaient dans la dernière pose de la prise.
    - **Prise à 4 points** : il tombe sur le dos et y reste 3,6 s au plus s'il n'est pas plaqué ; l'attaquant vient se coucher en travers, un bras sur la tête, l'autre sur le
      bassin. Dessus, toucher dans le doré le plaque : **aucun point** (la projection a déjà compté la mise en danger ; Corentin, QCM du 25/12/2026, avant : 2 points), mais une chance de tombé s'il est à bout de souffle ; sinon il revient aussitôt à plat ventre et le combat continue au sol. Dessous, le doré le fait
      rouler à plat ventre et le combat continue au sol ; le cœur du doré (la bande blanche) le relève directement.
    - **Prise à 2 points** : l'attaquant le lâche, il se tourne en tombant (épaules et bras d'abord, le bassin ensuite) et finit à plat
      ventre, tenu sur le côté.
    - **La ceinture en pont** (Corentin, 25/12/2026) : l'attaquant l'enserre à la taille, monte sur un vrai pont, l'autre passe par-dessus
      lui et ils reviennent comme au départ, à plat ventre ; ils avancent d'environ 0,6 m.
    - **Se relever** se fait par étapes, à partir de l'état du corps : à plat ventre, sur les mains, à quatre pattes, à genoux, une jambe,
      debout. Il faut 1,7 s depuis le ventre, 2,1 s depuis le dos ; quand l'arbitre relève : 1,9 et 2,3 s.
    - **Même règle dans les trois styles** (Corentin, 25/12/2026, après un test entre amis) : une prise à 2 points le met à plat ventre ; une
      projection le met sur le dos, puis il **revient à plat ventre**, sauf si l'attaquant le bloque. Lutte libre : 3,6 s pour le plaquer.
      Folkstyle : la mise en danger. Olympique : bloqué si sa barre d'équilibre était sous 60 à la chute (jeu de la flèche, sans points en plus).
    - **Deux actions différentes au sol** (Corentin, 25/12/2026) : la **ceinture** roule l'autre et revient à la position de départ
      (2 points) ; la **bascule** (Folkstyle, Olympique) le met sur le dos pour chercher le tombé. En Folkstyle : la zone dorée ceinture, son
      cœur (la bande blanche) bascule. En Olympique : bouton Impact, bouton Hanché. Un geste qui gagne le combat se voit en entier.
    - **Les égalités** (25/12/2026) : deux gestes au même instant ne donnent plus l'avantage au premier lutteur de la liste (l'hôte, en
      ligne) ; deux lutteurs dehors en même temps : aucun point. En Folkstyle, les secondes de mise en danger déjà tenues comptent si l'on sort
      du tapis (puis on reprend au sol) ; sans choix de position après 10 s, on reprend debout.
    - Folkstyle : la bascule met sur le dos, se dégager ramène à plat ventre, le renversement échange les places. Réflexe sans le sol :
      les deux se relèvent vite, sans attendre.
    - **Le tombé se voit** : à plat ventre, il est d'abord basculé sur le dos ; l'autre l'y tient 1,6 s, le temps que l'arbitre compte
      (chrono arrêté, plus personne ne peut rien faire), puis le combat est fini (`solPositions.tombeS`). La caméra se rapproche, puis
      l'image coupe franchement vers le centre, où l'arbitre lève le bras du gagnant.
    - **Le poids des corps** (Corentin, « Oui, lance », 24/12/2026 ; affichage seulement : ni les règles, ni les points, ni les chances ne
      changent ; `solPositions.efforts`, tests : `tests/tapis-poids-des-corps.test.ts`). Un essai raté au sol se voit pendant 1,4 s : celui
      du dessous pousse (sur ses mains, en pont, ou en redressant le buste), tout le corps de l'attaquant est soulevé juste après lui, il
      écarte ses appuis puis rappuie ; et quand c'est l'attaquant qui rate, l'autre résiste. Frais, on pousse plus haut qu'épuisé
      (`affichage.force`). Pendant la tenue du tombé, les épaules restent clouées et le corps finit par lâcher (`solPositions.tombe`).
    - **À deux, en ligne** : les deux téléphones doivent avoir la même version (`tapisLibre.ligne.protocole`). Sinon, le combat ne part pas
      et l'écran d'attente le dit.
    - Mesuré entre ordinateurs (500 combats par case, avant puis après) : mêmes scores à 2 points près, combats plus longs de 12 à 27
      secondes, et **moins de tombés** : lutte libre de 10 à 4 % (niveau 1) et de 19 à 12 % (niveau 3), Folkstyle de 9 à 3 % et de 51 à
      33 %. **Décision de Corentin (24/12/2026)** : garder ainsi, la chance du tombé ne change pas (`sol.tombe`, `folk.danger.tombe`) ;
      à revoir s'il le demande après son essai sur iPhone.
  - **Endurance** : trois zones de couleur ; chaque geste coûte, bouger aussi ; elle revient en garde. Fatigué, on va moins vite et on
    rate plus.
  - **Grande Prise** : la jauge monte avec les réussites (autour du bouton Projection) ; pleine, la projection (l'arraché) passe à coup
    sûr : **5 points**.
  - **Passivité** : 30 secondes debout sans attaquer : avertissement ; 15 de plus : 1 point pour l'autre, puis l'avertissement revient de
    plus en plus vite. Celui qui recule est compté plus vite ; celui qui court après un fuyard n'est pas compté.
  - **Les scènes** : les prises filmées (lot 1), jouées **20 % plus vite**, avec un **ralenti quand le corps tombe**. À la fin, l'arbitre
    lève le bras du gagnant, puis le gagnant et le perdant jouent chacun leur scène (victoire, défaite).
  - **L'ordinateur** : trois niveaux. Il joue avec les mêmes trois boutons et la même défense automatique ; ses **atouts** (attaque,
    défense) montent avec le niveau, il prépare plus souvent ses attaques et vise mieux la jauge. Le niveau 1 est fait pour apprendre.
    Les atouts seront plus tard ceux de la carte du lutteur (son type ouvrira des gestes, son niveau augmentera ses chances).
    **Temps humain au sol** (Corentin, QCM du 23/12/2026 : « Temps humain, partout », « Au bord, libre + Folkstyle », « Accepter plus
    facile ») : en lutte libre et en Folkstyle, partout (menu, Entraînement, classé, monde), l'ordinateur voit le curseur entrer dans sa
    zone et appuie 0,2 s plus tard, comme un joueur ; si le curseur va sortir de sa zone avant, il appuie juste avant (il ne rate pas à
    cause du délai). Avant, il appuyait à l'instant même. Mesuré (un débutant simulé contre les niveaux 1, 2, 3) : lutte libre 95, 77,5
    et 37,5 % de victoires (avant 88, 58 et 25 %), Folkstyle 100, 80 et 57 % (avant 98, 57 et 23 %) : les niveaux 2 et 3 sont plus
    faciles, accepté par Corentin. Réglages : `REGLES.combat3d.tapisLibre.sol.reactionIAS`, `auBordIA` ; tests : `tests/tapis-sol-ia.test.ts`.
    Mesure refaite avant New York (23/12/2026, 1 000 à 2 000 combats par case au lieu de 40, même débutant simulé) : lutte libre 93, 67 et 36 %,
    Folkstyle 98, 75 et 40 % ; le « 57 % » au niveau 3 venait d'un échantillon trop petit. En Folkstyle, le niveau 3 est un peu plus
    facile qu'en lutte libre pour un débutant (40 contre 36 %), plus nettement pour un joueur qui suit les conseils de l'écran (39 contre
    25 %) ou un bon joueur (63 contre 53 %). Aucun chiffre du jeu changé.
  - **L'entraînement (premier combat guidé)**, proposé d'abord tant qu'il n'a pas été fait : l'entraîneur Cocoach explique dans une
    bulle, en dix étapes, et le bouton à toucher s'entoure d'or : se déplacer ; la feinte ; l'attaque aux jambes sur un adversaire
    ouvert ; la jauge du sol ; le retour au centre ; la pré-action de près ; la projection dans le dos ; encore le sol ; la défense
    (le partenaire attaque) ; le bord du tapis. Le partenaire attend que le joueur réussisse ; les gestes du joueur passent à coup
    sûr, l'attaque du partenaire est bloquée ; le chrono ne descend pas et l'entraînement ne se gagne pas. Un retournement raté ne
    bloque pas : on reprend l'attaque. On peut le passer. Règles : `src/moteur/tapis-libre-guide.ts`.
  - **Le style Olympique** (nom donné par Corentin le 25/12/2026 ; avant : « style Réflexe », encore employé plus bas et dans le code) (Corentin, 18/12/2026 ; étape 1 : le combat debout ; chiffres : `REGLES.combat3d.tapisLibre.reflexe`). Un
    **troisième style** à côté de la lutte libre et du Folkstyle, qui ne changent pas. On s'inspire du fonctionnement d'un combat de
    référence (`docs/studio/ANALYSE-COMBAT-REFERENCE.md`), jamais de ses visuels, de ses textes ni de ses sons. Choix de Corentin (QCM) :
    8 boutons ; on garde l'endurance, la Grande Prise et le conseil d'une ligne ; le sol en option (allumé par défaut depuis le 25/12/2026). **Boutons, noms et rôles fixés par
    Corentin le 18/12 après son essai sur iPhone.**
    - **Le combat : les vraies règles** (Corentin, QCM du 25/12/2026 ; avant : des périodes gagnées à 10 points, 2 sur 3) : **deux périodes
      de 3 minutes, un seul score, 10 points d'écart : victoire tout de suite** ; un tombé aussi. À la fin du temps, le plus de points ;
      à égalité, la plus grosse prise, puis le dernier point ; à 0-0, 30 secondes de point en or, puis la meilleure endurance.
      Compte à rebours 3, 2, 1 au départ. Sans le sol : après une amenée, les points, puis retour au centre en marchant.
    - **La règle** : une attaque passe si l'autre ne l'a pas défendue. Le joueur défend lui-même, au signal ; l'ordinateur défend
      selon une chance (son niveau, sa barre d'équilibre, s'il est tenu).
    - **Huit boutons toujours là, en arc autour du pouce droit** (demande de Corentin) ; le joystick est fixe :
      - **Impact 2 jambes** (le plus gros, au coin) : part de près comme de loin (jusqu'à 2,9 m) ; l'autre tombe sur le dos, **4 points**, s'il ne sprawle pas ;
        plus loin, le jeu répond « Trop loin ».
      - **Sprawl** : il arrête une attaque aux jambes, touché au signal. Sur un Hanché, touché au signal, il l'empêche aussi (le défenseur
        est trop bas), sans punir l'attaquant ; mais une fois sur deux celui-ci passe dans le dos (ceinture arrière, 2 points).
      - **Single leg** : la simple jambe, d'un peu plus loin, 2 points.
      - **Contrôle jambe** : on entre dans les jambes et on garde la jambe entre les siennes, debout, sans faire tomber (voir « L'accrochage ») ; la suite : Single leg ou Impact.
      - **Matraquage** (au contact) : on s'accroche à la tête et au bras et on tire fort vers le bas ; sa barre baisse beaucoup.
      - **Feinte** : sa barre baisse s'il mord. Le Matraquage et la Feinte **allument le signal de sprawl chez l'adversaire**, comme
        une vraie attaque : s'il sprawle, il a mordu, et on peut passer dans son dos.
      - **Contrôle nuque** : une main sur la nuque, l'autre sur le poignet (voir « L'accrochage ») ; la suite : Hanché. **Il défend aussi** : touché au signal pendant le Hanché de l'autre, il le bloque.
      - **Hanché** (le tour de hanche, 4 points) : il ne part que sur un adversaire contrôlé à la nuque (« Pas de contrôle »), dans son
        dos (la ceinture arrière) ou avec la Grande Prise.
    - **L'accrochage** (Corentin, message et QCM du 25/12/2026 ; `reflexe.accroche`). Avant, un contrôle réussissait une fois sur deux ou
      trois : il en fallait souvent 3 à 5 avant un Hanché.
      - Au contact, un Contrôle nuque ou un Contrôle jambe prend toujours, sauf si l'autre est en train d'attaquer. Il tient jusqu'à la
        prise, jusqu'à ce que l'autre se dégage, ou 5 secondes au plus.
      - **Se dégager** : Sprawl ou Contrôle nuque, dès que l'autre vient ou qu'il tient ; un effort d'une demi-seconde. Celui qui tenait
        n'attaque plus pendant 1,3 s et reste ouvert 1 s.
      - **La prise qui suit** (nuque : Hanché, 4 points ; jambe : Single leg, 2 points) passe à coup sûr si l'autre n'a pas défendu
        l'accrochage. Lancée pendant son effort, elle se défend au signal, comme d'habitude.
      - **Jambe tenue** : celui qui tient dirige les deux avec son joystick ; il peut emmener l'autre hors du tapis (1 point).
        À l'image (Corentin, 25/12/2026, après essai) : une vraie entrée dans les jambes, même quand ils étaient accrochés debout, puis il se
        relève avec la jambe de l'autre entre les siennes (`controles.controle-jambe.tenue`).
        - **Single leg** finit l'action : 2 points, à coup sûr si l'autre n'a pas défendu.
        - **Impact 2 jambes** : il attrape la deuxième jambe, le soulève et le met sur le dos : 4 points. L'autre peut encore l'arrêter au
          Sprawl, au signal (QCM). Le nom affiché est alors « Double jambe soulevée ».
        - Dégagé, défendu ou 5 secondes passées : ils reviennent en garde.
      - **Accrochés à la nuque** : les deux poussent avec leur joystick ; le plus endurant pousse plus fort. Pousser fatigue.
      - **Le contre** : tenu à la nuque, on lance son propre Hanché seulement si on a plus d'endurance que l'autre (il peut le défendre au
        signal) ; sinon il échoue et fatigue. Pas de contre quand la jambe est tenue.
      - L'ordinateur se dégage tout de suite 6 fois sur 10 au niveau 0, toujours au niveau 12, et enchaîne en 2 s à 0,45 s.
    - **La barre d'équilibre ralentit la défense** : le signal « Maintenant » dure 0,45 s barre pleine, et jusqu'à 0,18 s barre vide.
      On fait baisser sa barre (Matraquage, Feinte, contrôles), puis on attaque.
    - **Le signal** : quand il attaque, le bon bouton s'entoure de blanc, puis « Maintenant » s'allume. Trop tôt, mauvais bouton ou rien :
      l'attaque passe, et le jeu dit pourquoi (« Trop tôt », avec le temps d'avance). Tout à la fin de la fenêtre : défense parfaite,
      pas de point, mais l'attaquant est grand ouvert. **Avec le sol** (25/12/2026), un Sprawl parfait passe derrière : 2 points. Les élans sont 1,5 fois plus longs pour qu'on voie l'attaque partir.
    - **Une attaque arrêtée se paie** : l'attaquant reste ouvert 1,9 s et ne peut plus attaquer pendant ce temps (il peut défendre).
      Un contrôle raté aussi, un peu moins longtemps. L'ordinateur en profite plus ou moins vite selon son niveau.
    - **L'ordinateur en 13 niveaux, de 0 à 12** (Corentin, 18/12 ; `reflexe.niveaux`), une phrase par niveau, choisi sur l'accueil
      (une rangée de 13 chiffres, la phrase dessous ; le niveau 1 est proposé d'abord). D'un niveau à l'autre : il défend mieux,
      attaque plus souvent et plus vite, prépare davantage, et punit plus vite une attaque arrêtée. Le niveau 0 attend presque sans
      attaquer (pour découvrir les boutons) ; le 12 est « le champion ». La lutte libre et le Folkstyle gardent leurs 3 niveaux. Un
      adversaire du jeu réglé sur 3 niveaux (coach du Nexus) prend ici les niveaux 2, 6 et 10. Robots (24 combats) : un débutant
      gagne toujours au niveau 0, 3 fois sur 4 au niveau 1, presque jamais au-delà du 6 ; un très bon joueur gagne encore 2 fois sur
      3 au niveau 12.
    - **La Provocation** (Corentin, 18/12 ; `reflexe.provocation`) : un petit bouton sous la licence du joueur. Le lutteur joue sa
      célébration (une de `REGLES.primeTime.lutteur.celebrations` ; la maquette les joue à tour de rôle) pendant 1,8 s. Il ne bouge pas
      et ne défend pas pendant ce temps, **sauf s'il touche une autre action** (un Sprawl au signal, une attaque) : elle interrompt la
      provocation et part aussitôt. Menée au bout sans l'interrompre : sa jauge de Grande Prise gagne 15. Une fois toutes les 6 secondes.
      **Aussi en Lutte libre et en Folkstyle** (Corentin, QCM du 25/12/2026) : même règle, mêmes chiffres. Une attaque lancée sur celui
      qui danse passe à coup sûr, s'il ne l'interrompt pas. Robots (150 combats par niveau) : danser sans arrêt gagne toujours moins
      souvent que lutter (Lutte libre, niveau 2 : 45 % en dansant de près, 16 % de loin, 55 % sans danser). L'ordinateur ne provoque
      pas. Reste à faire : le Duel éclair et la lutte de plage (autre moteur).
    - **Le glossaire des prises** (Corentin, 18/12 ; `src/moteur/tapis-libre-glossaire.ts`) : le bouton « Prises » de l'accueil ouvre
      une fenêtre à trois thèmes (Attaquer, Préparer, Défendre), une fiche par bouton : ce qu'il fait, trois étapes, comment s'en
      défendre. **« Essayer »** lance la prise contre un partenaire d'entraînement : il ne défend presque pas, il n'y a ni score ni
      chrono, et **la fiche reste affichée** à gauche de l'écran. Dans la fiche du Sprawl, le partenaire attaque les jambes toutes les
      3,4 s pour qu'on s'exerce au signal. « Quitter l'essai » ramène à la fiche. **Un quatrième thème, « Au sol »** (18/12) : neuf fiches, quatre dessous
      (Échapper, Switch, Feinte, Verrou) et cinq dessus (Bascule, Ceinture, Pression, Recul, Retenir). Leur essai commence directement au
      sol, à la bonne place, et y revient après chaque essai (échappée, tombé, arbitre) ; dans les fiches Verrou, Recul et Retenir,
      le partenaire tente l'action à défendre. En style Réflexe, « Prises » remplace
      « Entraînement » (qui reste l'entraînement de la lutte libre).
    - **Les boutons rangés par classe** (Corentin, 18/12, après avoir essayé deux dispositions : une seule est gardée). L'**Impact 2
      jambes**, le plus gros, au coin. Arc intérieur, juste après lui : ceux qui défendent ou contrôlent, **Sprawl**, **Contrôle
      nuque**, **Contrôle jambe** (émail turquoise). Arc extérieur : les attaques, **Single leg** et **Hanché** (émail bleu, comme
      l'Impact), et les feintes, **Feinte** et **Matraquage** (émail violet). **Seuls les boutons utilisables sont bien affichés** (Corentin, 18/12) : un bouton qui ne sert pas maintenant (trop loin,
      pas de contrôle, lutteur occupé, attaque arrêtée) s'estompe à 30 % et se grise, pour laisser voir le tapis et les lutteurs ;
      il reste touchable, le jeu répond pourquoi. Le Sprawl (et au sol Verrou, Recul, Retenir) ne s'affiche en plein que lorsqu'une
      attaque arrive. **Le même écran téléphone debout ou couché** : la taille de
      l'arc suit la hauteur de l'écran (de 66 % à 100 %), les boutons ne montent jamais sur les licences.
    - **Le sol en option, aux boutons** (Corentin, 18/12 ; `reflexe.solBoutons` ; noms choisis par lui). « Le sol : Non / Oui » sur
      l'accueil (**Oui par défaut**, Corentin, QCM du 25/12/2026 ; avant : Non ; le choix du joueur est retenu sur le téléphone). La jauge reste le sol de la **lutte libre** ; en style Réflexe, le sol se
      joue avec les mêmes boutons que debout, qui changent de nom, et la même règle : une action passe si l'autre ne l'a pas
      défendue au signal « Maintenant ».
      - **Dessous** : **Échapper** (bouton Impact : il se relève, aucun point, on reprend debout), **Switch** (bouton Matraquage : il
        passe dessus, **1 point** en Olympique, 2 en Folkstyle : comme en vrai ; Corentin, QCM du 25/12/2026), **Feinte** (elle allume le signal « Retenir » de l'autre : s'il mord, il est ouvert), **Verrou**
        (bouton Sprawl : au signal, il bloque la Bascule et la Ceinture).
      - **Dessus** : **Bascule** (bouton Hanché : elle met l'autre sur le dos, 2 points), **Ceinture** (bouton Impact, 25/12/2026 : il
        roule, 2 points, et l'on reste au sol ; après deux, l'arbitre relève), **Pression** (bouton Matraquage : la barre
        de l'autre baisse), **Recul** (bouton Sprawl : au signal, il bloque le Switch), **Retenir** (bouton Contrôle nuque : au
        signal, il bloque l'Échappée). Les boutons sans rôle s'effacent.
      - **Sur le dos** (après une Bascule) : une flèche s'affiche pour chacun et change toutes les 0,9 s. Celui du dessus pousse son
        joystick dans le sens de la sienne pour tenir : **2,6 secondes tenues, c'est le tombé, qui gagne le combat**. Celui du
        dessous pousse dans le sens de la sienne pour faire le pont : 0,8 seconde, il est dégagé. Au bout de 5 secondes, l'arbitre
        arrête. Dégagé ou arrêté : les lutteurs sont relevés et reviennent au centre.
      - Une action arrêtée se paie (1,6 s sans attaquer). Sans rien tenter pendant 12 secondes, l'arbitre relève les lutteurs.
      - L'ordinateur joue le sol avec les mêmes boutons et suit sa flèche plus ou moins bien selon son niveau.
      - Les gestes au sol ont leurs scènes écrites à la main depuis le 24/12/2026 (voir « Les lutteurs se replacent selon la situation ») ;
        les vidéos n° 1 à 7 et 16 à 20 pourront les remplacer.
    - **Dans le Nexus** (Corentin, 18/12) : le style Réflexe est le troisième mode du stand du Tapis Libre (fiche du stand et phrase
      de Darius mises à jour). **Règle des fiches de stand** : jusqu'à trois modes, ils tiennent côte à côte ; au-delà, ils passent
      en **menu glissant** (sur une seule ligne, on ne voit que deux modes entiers à la fois, rien ne dépasse ; on fait défiler sur le côté pour les autres (Corentin, 18/12/2026)).
    - **Plus tard** (Corentin, 18/12) : les autres prises (bras roulé, soulevé, arraché…) se débloquent quand le joueur monte de niveau ;
      il pourra changer ses touches : même action, autre animation.
    - À venir : les vraies prises au sol (vidéos), les autres styles sur ce moteur. Le Contrôle
      jambe, le Contrôle nuque et le Matraquage n'ont pas encore de prise filmée.
  - **La fluidité** (Corentin, 18/12/2026, après son essai : « encore saccadé » ; pour les trois styles). **L'entrée dans une prise** :
    pendant son élan, l'attaquant fonce vers l'autre (5 m/s au plus) et arrive à la distance où la scène filmée commence ; la scène
    est posée sur le défenseur, dans l'axe réel des deux : plus de saut au départ. Si l'autre s'est écarté de plus de 0,7 m au-delà
    de cette distance, l'attaque tombe dans le vide (`entree`). **Le ralenti sur la chute et l'arrêt sur image** sont réservés aux
    grosses prises (4 points, contre, Grande Prise, tombé) ; une prise à 2 points se joue d'une traite. **La caméra** reste large et
    à sa place pendant une prise ordinaire, ne tourne debout que si les deux sortent d'une zone de 0,32 radian, et suit doucement ;
    elle ne passe de côté et au ras du tapis que pour une grosse prise. **Les déplacements** : la garde qui avance est jouée à
    l'envers quand le lutteur recule, sa cadence suit sa vitesse. **Après une prise** : le lutteur se relève en passant par sa garde,
    plus par une pose debout raide. **L'affichage** : entre deux pas des règles (1/60 s), les lutteurs sont montrés à leur place du
    moment. Reste à filmer pour aller plus loin : les déplacements en garde, le relevé, les contrôles (fiche de tournage, n° 8 à 15).
    **Sans à-coup au premier usage d'une prise** (WBC-06, 22/12/2026) : les places des deux lutteurs au début et à la fin de chaque
    scène (57 instants) sont calculées à l'avance (`src/moteur/bassins-cuits.ts`, `npx tsx outils/clips/cuire.ts --bassins`) au lieu
    de l'être pendant le combat ; les secondes des scènes des pré-actions sont dans `preparer.<id>.scene`. Le combat ne change pas.
    **Les 39 prises avant le combat** (19 à l'origine ; J11, Corentin, QCM du 22/12/2026) : à l'ouverture, « Le tapis se déroule… » attend les deux
    gardes puis aussi les 39 prises (2 gardes, le pivot, 7 attaques, le sprawl, 3 poussées, 4 célébrations, 2 défaites et, depuis le
    24/12/2026, 2 chutes à plat ventre, 9 positions et passages au sol, 7 essais ratés et le tombé ; ≈ 450 Ko),
    pour qu'aucune n'arrive en plein combat, **au plus 4 s de plus** (`REGLES.combat3d.tapisLibre.chargement.prisesMaxS`) ; au-delà,
    le combat s'ouvre et les prises manquantes continuent d'arriver en fond. Dans tous les modes (seul, à deux, mesure).
    **Une garde à eux** (essai n° 2 des « Vidéos Vision IA », Corentin, 24/12/2026 ; affichage seulement ; `src/moteur/gardes-perso.ts`,
    `src/monde/gardes-perso.ts`, `REGLES.combat3d.tapisLibre.gardesPerso`) : trois lutteurs se tiennent chacun à leur façon, **Cocoach
    haute** (droit, patient, les mains hautes), **Pedro basse** (genoux fléchis, prêt à bondir), **le Rival mobile** (sur la pointe des
    pieds). Les pieds restent posés sur le tapis. Les autres gardent la garde commune ; mêmes règles, mêmes distances.
    **La vitesse d'un geste** (24/12/2026 ; `src/moteur/vitesse-geste.ts`, `REGLES.combat3d.tapisLibre.vitesseGeste`) : la **Traînée** pour
    tous les joueurs (choix de Corentin après essai) : un flou suit le corps pendant un geste rapide ; rien en garde, ni avec « réduire les
    animations ». Le réglage d'essai à trois positions a disparu.
    **L'attaque d'un seul tenant** (Corentin, 24/12/2026 : « l'enchaînement des prises » ; affichage seulement ; `src/moteur/raccords.ts`,
    `src/monde/fondus.ts`, `REGLES.combat3d.tapisLibre.raccords`) : l'élan finit exactement là où la prise commence, et l'adversaire y entre en même
    temps que l'attaquant (il se figeait, puis sautait d'environ 60 cm). Une feinte le fait réagir comme une vraie attaque, et l'issue
    (réussie, bloquée, écrasée, contrée) n'est jamais annoncée. S'il recule assez pour que l'attaque tombe dans le vide, il revient en garde.
    **Le contact debout** (même message : « mains au cou, poignets tenus, têtes collées » ; affichage seulement ; `src/moteur/contact-debout.ts`,
    `src/monde/contact-debout.ts`, `REGLES.combat3d.tapisLibre.contact`) : à **1,22 m** ou moins, tous les deux en garde, ils **s'accrochent** (une main
    sur la nuque de l'autre, l'autre main sur son bras, front contre front) et se poussent ; ils se lâchent au-delà de **1,36 m** ou dès qu'un geste
    part. Les têtes ne se traversent plus. L'accroche ne donne aucun avantage : mêmes points, mêmes chances, mêmes distances.
    Accrochés, le Matraquage et les contrôles du style Réflexe se font **sans lâcher** : la nuque est tirée vers le bas, ou une main descend sur la
    cuisse. De plus loin, le Contrôle nuque et le Contrôle jambe ont leur geste (on voyait un sprawl à la place).
    **De la prise au sol, d'un seul tenant** (Corentin, 24/12/2026, même message ; affichage seulement ; `arriveeSol` dans `src/moteur/raccords.ts`,
    `raccords.arrivee`) : une fois l'autre tombé, les deux corps partent vers leur position au sol sans attendre la fin de la scène, chacun à l'instant
    réglé pour sa prise ; ils ne se traversent plus (13 cm avant, 3 cm au plus). Points, chances et durées ne changent pas.
    **Le Soulevé bloqué** (`src/moteur/emprunt.ts`, `raccords.emprunt`) : dans les règles, il garde la durée et les places finales de la double jambe
    bloquée, mais on voit la vraie prise : il serre, tire deux fois, lâche et recule. La sortie du tapis s'y juge sur les places que l'on voit.
    **Une célébration coupée par un geste** (style Réflexe) : les bras redescendent en 0,42 s (`raccords.provocS`).
    **Jamais sans sortie** (WBC-05, Corentin, 22/12/2026 ; `REGLES.combat3d.tapisLibre.chargement`, `src/page/tapis-libre/garde-chargement.ts`) :
    au bout de **10 s** encore en chargement (`sortieS`), un bouton « Retour » apparaît sous « Le tapis se déroule… » (le
    chargement continue). Si la 3D ne démarre pas (téléphone qui refuse WebGL, scène en erreur), le texte devient « Le tapis ne
    s'ouvre pas » et « Ton téléphone n'arrive pas à afficher la 3D : ferme d'autres applis ou redémarre le navigateur, puis
    réessaie. », avec « Réessayer » (gemme) et « Retour » (émail) ; si c'est le fichier du tapis qui n'arrive pas, la phrase
    parle de la connexion. Dans tous les modes (seul, contre l'ordinateur, entraînement, à deux, mesure). À deux, « Retour »
    quitte la salle ; avant le coup d'envoi, rien ne compte (voir le Tapis Libre à deux).
  - **Le Tapis Libre à deux, en ligne** (Corentin, QCM du 19/12/2026 ; étape 1 : le moteur, sans écran ; règles :
    `src/moteur/tapis-libre-ligne.ts`, chiffres : `REGLES.combat3d.tapisLibre.ligne`, tests : `tests/tapis-libre-ligne.test.ts`).
    - **Qui fait quoi.** Le téléphone qui crée la salle (l'hôte) fait tourner les règles du Tapis Libre et tire seul le hasard.
      L'invité envoie son joystick et ses boutons ; chaque bouton est numéroté et répété jusqu'à réception, et n'est joué qu'une fois.
      L'hôte renvoie l'état complet du combat 10 fois par seconde, avec les 24 derniers événements (annonces, points, sons).
    - **Chacun se voit à gauche.** L'invité regarde le combat en miroir : son lutteur est à gauche, son joystick va dans le sens de son
      écran, et les annonces lui parlent à lui (« Tu as mordu » pour l'un, « Il a mordu » pour l'autre, avec la bonne couleur).
    - **Le style** est choisi par le créateur (lutte libre, Folkstyle ou Réflexe, avec ou sans sol). À deux, tout le monde est à
      égalité (mêmes atouts, même élan). En lutte libre et en Folkstyle la défense est automatique ; en Réflexe chacun défend au signal.
    - **Le départ** : compte à rebours de 3 secondes une fois les deux joueurs là ; rien ne se joue avant.
    - **Le retard du réseau.** En Réflexe, le retard mesuré de l'invité est rendu à sa fenêtre de défense (0,6 s au plus) : son signal
      s'allume plus tôt. Au sol (jauge à viser), c'est ce que l'invité a visé sur son écran qui compte.
      **L'équité** (25/12/2026, après un test entre amis où l'hôte gagnait trop ; `ligne.equite`) : l'élan des attaques de l'invité a déjà un
      peu commencé quand elles arrivent (en Olympique : seulement si les deux attaquent ensemble), celui de l'hôte dure un peu plus, selon le retard mesuré (rien sans retard ; en Olympique, le Sprawl parfait de l'invité se juge comme celui de l'hôte) ; les boutons de
      l'invité partent tout de suite ; son lutteur suit son joystick sans attendre l'hôte et l'adversaire glisse sans à-coups. Les deux joueurs doivent avoir la même version (`ligne.protocole` : 4).
    - **Les coupures** : invité muet 1,5 s, l'écran le dit ; son dernier joystick ne vaut que 0,3 s (`commandeMaxS`) : au-delà, son lutteur s'arrête, et s'il cache l'appli son téléphone envoie aussitôt « joystick lâché » (F3, lot F, 22/12/2026 : avant, 3 s, et son lutteur sortait du tapis tout seul, point offert à l'hôte) ; l'hôte qui revient sur l'appli reprend le combat où il était, sans bond ; 10 s, il a quitté et l'autre gagne. Si
      c'est l'hôte qui se tait 10 s, l'invité lit « connexion perdue ». Celui qui quitte pendant le combat perd.
      **F3 bis (Corentin, QCM J7 à J9 du 22/12/2026)** : (J7) l'invité qui quitte l'appli (son téléphone le dit aussitôt : `cache`)
      ou qui ne répond plus depuis 1,5 s n'est plus arrêté : **l'ordinateur joue à sa place** (`REGLES…ligne.remplacant` : niveau 1
      en lutte libre et Folkstyle, 6 en Réflexe, défense automatique en Réflexe), et l'écran de l'hôte dit « … ne répond plus ·
      L'ordinateur joue à sa place » ; il reprend la main dès son retour (sa dernière commande vaut toujours 0,3 s, J7 bis). Si
      c'est l'hôte qui part, le combat attend (son téléphone fait tourner les règles), et il le dit aussi à l'invité. (J8) Celui qui
      revient après plus de 10 s hors de l'appli en plein combat lit « Tu as quitté le jeu trop longtemps : combat interrompu, il ne
      compte pas. » (carte « Combat interrompu » ; `REGLES…ligne.parti`) ; s'il est l'hôte, le combat s'arrête là. (J9, choix (a))
      En **classé**, c'est un **abandon** (−7, carte « Abandon ») ; celui qui reste gagne par abandon (après 60 s de combat)
      seulement si son téléphone a reçu le signal du départ ; une simple coupure de réseau reste « connexion perdue » : rien ne
      compte pour personne. COMMENT le combat a fini est décidé par l'hôte et envoyé à l'invité (`finPar` : fin normale, bouton
      quitter, départ, coupure, hôte parti) ; une seule règle en tire le résultat sur les deux téléphones (`resultatLigne`,
      src/moteur/tapis-deux-compte.ts) : un combat qui finit normalement pendant l'absence compte normalement, un bouton
      « Abandonner » touché par l'autre pendant l'absence reste son abandon, et partir pendant le compte à rebours ne coûte rien.
      **Avant le coup d'envoi** (chargement du tapis, compte à rebours ; WBC-05, 22/12/2026) : partir ne coûte rien et ne
      rapporte rien à l'autre (ni victoire par abandon, ni récompense), en classé comme entre amis.
      L'hôte qui revient (moins de 10 s) laisse le temps à l'invité de se faire entendre avant de le croire muet ; l'invité qui
      revient laisse 3 s à l'hôte avant de le croire perdu.
    - **La revanche** part quand les deux la demandent (nouveau compte à rebours) ; jamais après un départ.
    - **Rien n'est cru sur parole** : un message trop long, un bouton inconnu ou un état mal formé est ignoré ; les noms sont coupés.
    - **Gains** : rien pendant l'essai (étapes 1 et 2) ; depuis l'étape 3a, voir « Ce qui compte » plus bas.
    - **La salle (étape 2, 19/12/2026 ; `src/page/ecrans/tapis-libre-ligne.ts`).** La carte « Entre amis » de l'écran Tapis Libre
      est ouverte à tous : elle mène au **salon**, deux cartes côte à côte. « Créer une salle » : on choisit le style (lutte libre,
      Folkstyle, Réflexe ; en Réflexe, une case « le combat continue au sol »), puis le code de 5 lettres s'affiche en grand, à
      donner à son ami. **« Inviter ▸ »** (WBC-08, Corentin, 22/12/2026, choix a ; aussi dans une salle de cartes entre amis, tant
      que l'ami n'est pas là ; jamais au classé) : le menu de partage du téléphone envoie un message et le lien `?salle=CODE`
      (sans menu de partage, le lien est copié ; sinon, la salle dit de donner le code). L'ami qui touche le lien entre
      directement dans la salle (5 lettres : le tapis ; 4 : les cartes) ; s'il n'a jamais joué, il crée d'abord son compte, et
      il est conduit dans la salle en arrivant au menu (le code attend dans la session, une seule fois ; `src/page/lien-salle.ts`).
      « Rejoindre » : on écrit le code. Dès que les deux se voient, le tapis s'ouvre chez chacun, avec **son
      lutteur de Mon lutteur** (tenue ou skin), le tag de son club sur sa licence et sa célébration ; le compte à rebours (3, 2, 1,
      « Luttez ! ») part quand les deux écrans sont prêts. Pas de pause à deux : le bouton pause propose les règles et « Quitter le
      combat (ton ami gagne) ». **Carte de fin** : Victoire, Défaite ou Connexion perdue, « Sur abandon » si l'un a quitté, et le
      bouton « Revanche » (« Revanche demandée… », « Ton ami veut sa revanche ! ») ; elle part quand les deux l'ont touché. Les
      messages passent par les relais publics déjà utilisés par le combat entre amis (rien sur notre serveur).
      Débit (23/12/2026) : le premier relais jette ce qui dépasse 10 messages par seconde et par téléphone. L'invité en envoie 9 au
      plus (avant : 15, une commande sur quatre perdue) ; l'hôte, 10 au plus (`REGLES.combat3d.tapisLibre.ligne`).
      Reste à faire : le branchement des autres entrées « en ligne » (étape 3, discussion Prime Time).
    - **Ce qui compte (étape 3a, Corentin, QCM du 19/12/2026 : « quêtes + récompenses »** ; `src/moteur/tapis-deux-compte.ts`,
      `REGLES.combat3d.tapisLibre.ligne.compte`). Chaque partie (revanches comprises) compte une fois. Victoire : les médailles et
      boosters d'une victoire en ligne (plafond du jour par ami, dans la boîte « Entre amis »), la quête d'histoire « Entre amis ».
      Victoire ou défaite : quêtes « en ligne », quête du jour, Pass, événements (Noël, Néméa, Beach) et pôle. Victoire par abandon :
      seulement après 60 s de combat, et pas pour les quêtes. Connexion perdue : rien ne compte. Pas de carte dans ce combat : les
      quêtes qui demandent une nation ou un niveau de carte ne bougent pas.
    - **Les portes (étape 3a, QCM : « les deux côte à côte »).** « Combat entre amis » (#amis) propose « Sur le tapis, avec ton
      lutteur » (le salon du Tapis à deux) au-dessus des salles de cartes, qui restent ; un code de 5 lettres y ouvre le Tapis à
      deux (l'ancien essai « salle chrono » de l'administrateur n'y est plus). « Défier » un ami demande : sur le tapis (Lutte libre)
      ou aux cartes ; l'appel porte alors un code de 5 lettres (règle de la base élargie à 4 ou 5 lettres : effective après la
      publication du soir). Le style reste choisi par le créateur de la salle (aucun style n'est à débloquer aujourd'hui).
      Le classé en lutte olympique : étape 3b, ci-dessous.
    - **Le classé sur le tapis (étape 3b, Corentin, QCM du 19/12/2026** ; `src/moteur/classe-tapis.ts`, `REGLES.classement.tapis`,
      écran `src/page/ecrans/recherche-tapis.ts`). Dans « Combat classé » (#amis), deux boutons côte à côte : « Classé sur le tapis »
      (la lutte olympique, en Lutte libre, avec son lutteur de Mon lutteur) et « Classé aux cartes » ; un seul classement. Barème
      « plus généreux au début » : victoire +30 (+15 contre l'ordinateur), défaite −4, abandon −7 (contre l'ordinateur −7 et −10,
      comme aux cartes) ; boosters du classé (8 par jour, partagés avec les cartes) et consolation (booster rare toutes les 2
      défaites). Recherche : la même durée et la même mise en relation que les cartes, dans sa propre file (`attenteTapis`, règle de
      la base : effective après la publication du soir ; avant, la recherche finit contre l'ordinateur). Personne : l'ordinateur du
      Tapis Libre, niveau 1 en Bronze et Argent, 2 en Or et Platine, 3 en Diamant et Maître ; les quêtes comptent alors comme
      contre l'ordinateur (comme aux cartes). Quitter un combat commencé : un abandon ; fermer l'appli en plein combat aussi (noté sur le
      téléphone au départ du combat, compté au lancement suivant, comme la faille T3 des cartes ; 0.136.3) ; la laisser plus de 10 s
      en arrière-plan aussi (F3 bis, J9). Connexion perdue : rien ne compte. Victoire
      par abandon de l'autre : seulement après 60 s de combat. La version de test ne met jamais en relation avec les joueurs.
- **Déblocage des Luttes du monde (Corentin, QCM du 19/12/2026, 0.137.0** ; `src/moteur/luttes-monde.ts`, `src/page/luttes-deblocage.ts`,
  `REGLES.primeTime.luttes`). Les 8 luttes « de l'aventure » s'ouvrent par le **premier des deux chemins** atteint, pour toujours
  (redescendre de division ne les referme pas ; sauvegarde : `luttesOuvertes`, `luttesVues`). **Classé sur le tapis** (seule une
  montée de division gagnée au classé sur le tapis compte) : Argent = lutte universitaire ; Or = sumo et kurash ; Platine = lutte
  à l'huile et bökh ; Diamant = lutte à la culotte et gouren ; Maître = chidaoba. **Mode histoire** : Première nation =
  universitaire ; Premier tournoi = sumo ; Conquête = huile ; Champion du tournoi = bökh ; Mi-parcours = culotte ; Un grand club =
  gouren ; Presque au bout (9 nations) = kurash ; Tour du monde = chidaoba. Vérifié après chaque quête du mode histoire, après une
  montée au classé sur le tapis et au lancement du jeu (joueurs déjà avancés). Annonce : une bulle « Nouvelle lutte débloquée »
  qui mène à sa fiche ; « Nouveau » sur sa carte tant que sa fiche n'a pas été ouverte. Débloquée, une lutte passe « Bientôt
  jouable » jusqu'à ce que son combat existe. Fiche d'une lutte fermée : les deux chemins, et les liens « Classé sur le tapis »
  et « Mode histoire ».
- **Épisodes WATW sur les fiches (Corentin, QCM du 19/12/2026, 0.137.1).** Chaque fiche de lutte montre d'abord le documentaire du
  tour du monde (YouTube), puis l'épisode du pays, le format court et le carrousel quand ils sont publiés (`episodes` de la lutte,
  avec `watw` : les identifiants des épisodes de l'app Studio WATW ; un épisode sans lutte dans `watwSansLutte`). Adresses
  acceptées : https YouTube, Instagram, TikTok (test). « Nouvel épisode » sur la carte d'une lutte tant que ses liens n'ont pas
  été vus sur sa fiche (sauvegarde : `episodesVus`). Les liens s'ajoutent par la discussion WATW ou sur demande ; filet de
  sécurité : une tâche planifiée chaque soir (21 h 13) prévient Corentin d'un épisode publié sans lien, et JARVIS le signale.
  - **Le son du Tapis Libre** (Corentin, QCM du 17/12/2026 ; règles : `src/moteur/tapis-libre-sons.ts`, une règle = un test). **Le sifflet
    de l'arbitre** quand il fait signe de lutter, quand il arrête le combat (sortie, retour au centre, passivité, fuite du tapis) et à la
    fin. **Les impacts et les chutes** : une prise qui part, une prise arrêtée, une prise ratée ; mes points sonnent clair, ceux que
    j'encaisse sonnent lourd ; le tombé et la Grande Prise ont le gros bruit de chute. **Le public** réagit aux belles prises (4 points,
    contre, Grande Prise, mise en danger, tombé), un instant après l'impact. **La musique** du combat joue pendant le combat et se tait
    à la fin (le public puis la fanfare pour une victoire) : elle suit le réglage « Musique » du joueur, actif par défaut. **Elle monte
    avec le combat** (essai n° 4, Corentin, 24/12/2026 ; `src/moteur/musique-combat.ts`, `REGLES.son.musiqueCombat`) : étouffée au coup
    d'envoi, elle s'ouvre avec le temps, surtout si le score est serré ; elle monte encore dans les 30 dernières secondes d'un
    combat serré, pleine dans les 10 dernières et au point en or ; un combat à sens unique reste en retrait. Le sifflet et
    le public sont pour l'instant fabriqués par le navigateur, en attendant de vrais enregistrements. Les points font vibrer le téléphone.
  - **Décisions du 17/12/2026 (Corentin)** : **l'arraché reste à 4 points**, même si le dos du lanceur touche le tapis en premier ; **le
    Folkstyle n'est pas réglé pour l'instant** (scores hauts, autour de 20 à 18 dans un combat serré : Corentin veut d'abord y jouer) ; **les
    gestes au sol seront filmés** par Corentin (fiche de tournage : `docs/monde-ouvert/plan-combats-3d.md`, lot 5).
  - **Le Folkstyle** (lutte universitaire des États-Unis ; choix « Lutte libre / Folkstyle » sur l'accueil ; mêmes boutons, même jauge,
    autres règles ; la lutte libre ne change pas) :
    - **Le combat** : trois périodes courtes (1 min 30, 1 min, 1 min). **15 points d'écart** : victoire. À égalité à la fin : **mort
      subite** d'une minute (le premier qui marque) ; encore à égalité : le temps de contrôle, puis le dernier point.
    - **Toute amenée au sol vaut 3 points** (jambes ou projection ; un contre aussi). Une **projection sur le dos** met en plus l'autre
      **en danger tout de suite** ; la Grande Prise aussi, avec 2 secondes d'avance (au moins 2 points de plus, 4 si elle est tenue).
    - **Au sol, on ne relève pas les lutteurs.** Celui du **dessus** touche dans le doré pour **basculer** l'autre, puis le tient :
      **2 secondes : 2 points ; 3 secondes : 3 ; 4 secondes : 4** (la mise en danger). Tenue jusqu'au bout sur un lutteur dans le rouge
      d'endurance : **tombé**. Après chaque mise en danger, sa zone rétrécit.
    - Celui du **dessous** touche dans le doré : il **s'échappe**, **1 point**, on reprend debout sur place. Au **cœur** du doré (une
      bande blanche, un tiers de la zone) : il **renverse** l'autre, **2 points**, et passe dessus. **En danger**, toucher dans le doré
      le **dégage** : l'autre ne marque que ce qu'il a déjà tenu. Sa zone part petite et grandit avec le temps passé dessous.
    - **Le temps de contrôle** : le temps passé dessus est compté (affiché sous le chrono), sauf pendant que l'autre, échappé, se relève. **30 secondes de plus que l'autre : 1 point**
      à la fin du combat.
    - **La position** : avant la 2e période, un **tirage au sort** dit qui choisit : **debout, dessus ou dessous** ; l'autre choisit
      avant la 3e. Le chrono attend. Dessus ou dessous : les deux se rejoignent au centre en marchant, et la période commence au sol.
    - **Passivité au sol** : dessus sans rien tenter 10 secondes : avertissement ; 6 de plus : 1 point pour l'autre.
    - **Sortir du tapis** ne donne pas de point : un avertissement la première fois, puis **1 point** à chaque fois (fuite du tapis).
    - Une mise en danger en cours à la fin d'une période compte pour ce qui a été tenu.
    - Provisoire : la position de l'arbitre (un lutteur à quatre pattes, l'autre derrière) a sa scène écrite à la main (`sol-arbitre`), en
      attendant une vidéo. Chiffres : `REGLES.combat3d.tapisLibre.folk`.
  - À venir : l'arrivée dans le monde, puis en ligne.
  - Provisoire : le retournement et le relevé au sol sont écrits à la main (24/12/2026), en attendant des mouvements filmés.
  - Règles : `src/moteur/tapis-libre.ts` (les deux côtés suivent les mêmes règles), ordinateur : `tapis-libre-ia.ts`, joueurs simulés :
    `tapis-libre-robots.ts` (`npx tsx scripts/tapis-libre.ts`), chiffres : `REGLES.combat3d.tapisLibre`.

- **Combat en ligne : garder et mettre à jour** (Corentin, 18/12/2026) : le combat de cartes en ligne (classé, salles entre amis, invitations, bouton ⚔️ Défier, classement « En ligne », quêtes en ligne) **reste en place** tant que son remplaçant n'existe pas. Le jour où le Tapis Libre à deux est prêt (codé par cette discussion, après Prime Time), chaque porte bascule dessus : « Entre amis » avec son personnage, le style choisi parmi ceux **débloqués par le créateur de la salle** ; le classé avec son personnage **en lutte olympique** ; classement, quêtes (histoire Argent, Or, Entre amis ; quête du jour ; événements Noël, Néméa, Beach, pôle) et invitations comptent alors le nouveau combat ; les choix de cartes (« Avec nos collections », « Cartes de base ») disparaissent ce jour-là, en une fois. 

- **Mon lutteur, étape 2 : le casier** (Corentin, 18/12/2026). Onglet Tenues : filtres Tout, Tenues, Personnes réelles,
  ★ Favoris ; bascule « Possédé / Tout » (Possédé : seulement ce qui est gagné) ; l'objet porté a sa coche « ✓ Porté » ;
  une étoile sur chaque objet gagné le met en favori (les favoris passent en tête du casier ; un objet à gagner ne peut pas
  être favori) ; un onglet vide dit pourquoi et propose la Boutique (sauf Favoris). Les favoris sont gardés dans la
  sauvegarde (`casierFavoris`, 60 au plus). Le casier « Mes tenues » du Vestiaire du monde ouvre cet écran sur l'onglet
  Tenues ; « Retour au Vestiaire » y ramène.

- **Mon lutteur, étape 3 : l'aperçu 3D en direct** (Corentin, 18/12/2026). Dans la scène de Mon lutteur, le lutteur du
  joueur en 3D (son skin, sinon son personnage dans la tenue portée), qui tourne lentement ; on le tourne au doigt.
  Bascules : Entier / Zoom (tout le corps, ou le haut du corps) et Match / Entraînement (en garde, ou bras le long du corps).
  « Aléatoire » met au hasard une tenue ou un skin gagné, autre que celui porté, parmi les favoris s'il y en a au moins
  deux, sinon parmi tout ce qui est gagné. Sans 3D (appareil trop ancien), l'image du lutteur reste.

- **Mon lutteur, étape 5 : les célébrations** (Corentin, 19/12/2026, côté Mon lutteur seulement). Onglet Célébrations : « À tour de rôle » (par défaut) et les trois gestes de victoire du Tapis Libre (les poings serrés, le bras levé, l'appel au public) ; toucher une carte la met (« Porté »), « ▶ Essayer » ouvre une fenêtre où le lutteur porté la joue en 3D, en boucle, jusqu'à « Fermer ». Le choix est gardé dans la sauvegarde (`celebration`, absent = à tour de rôle). Le Tapis Libre la jouera au bouton Provocation : branchement à faire côté Tapis Libre (option `celebration` de `demarrerTapisLibre`, déjà prête).
- **La danse du laamb, 4e célébration** (Corentin, QCM du 25/12/2026) : offerte à tous. Le clip dure 14 s ; au Tapis Libre elle commence à son temps fort (`debutS`) et regarde droit devant (`tourneDeg`) : l'adversaire en provocation, la caméra à la victoire. « Essayer » la montre en entier. Sa vignette est une photo du jeu en attendant l'illustration (fiche dans `outils/pieces-a-joindre/lots/mon-lutteur.json`).
- **Choisir ses animations d'attaque** (Corentin, QCM du 25/12/2026 ; étape 1, 0.145.0 : renversement arrière et suplex ; étape 2, 0.150.0 : l'onglet **Prises** de Mon lutteur, réservé à l'administrateur jusqu'au déblocage par niveau, avec pour Impact et Grande Prise le mouvement d'origine ou un autre, et « Voir » en 3D à deux ; il remplace l'interrupteur « Nouvelles prises (essai) » ; étape 3, une prise à la fois : **double jambe soulevée**, 0.152.0, puis **bras à la volée**, 0.154.0, au choix sur Impact ; puis **bras-tête arraché**, 0.155.0, au choix sur Grande Prise ; puis **double jambe arrière** (double jambe, passage derrière), 0.156.0, dans une nouvelle rangée « Attaque simple » : la Single leg en Olympique, la simple et la double jambe à 2 points en Libre et Folkstyle ; partie d'une jambe déjà tenue, la Single leg garde son mouvement ; puis **souplesse** (soulevé par derrière, jeté, l'autre retombe à plat ventre), 0.157.0, dans la même rangée « Attaque simple », à 2 points comme les autres (Corentin, 28/12/2026) ; le même jour, le **tour de hanche en tête** (le bras autour du cou, un tour complet, un genou au tapis) prend la place du bras à la volée sur Impact ; d'abord appelé « bras à la volée » par erreur, nom corrigé par Corentin, 0.157.1) : le joueur choisit dans son profil l'animation de chaque bouton, dans la même catégorie. **L'apparence seulement** : mêmes points, portée, coût et chance ; **le nom affiché suit toujours le mouvement que l'on voit**, même à points égaux (Corentin, 25/12/2026 ; `nomVu`) ; l'adversaire en ligne voit la vraie prise ; une animation manquante revient à celle d'origine. Les techniques 3D des vidéos : **renversement arrière 4 points** (impact), **bras-tête arraché 5 points** (Grande Prise), défense sur single leg (défenses) ; en Folkstyle, toute amenée reste à 3.
- **Mon lutteur, étape 6 : piste, boutique de la semaine, fin du pass** (Corentin, 19/12/2026, QCM). Onglet **Piste** : tout ce qui se gagne pour son lutteur (tenues, personnes réelles, célébrations offertes), gagné ou non, avec la condition et le compte « 8 / 9 gagnés » ; la piste par niveau de compte viendra avec de nouveaux objets. Onglet **Boutique** : chaque semaine (jusqu'au dimanche), une des tenues pas encore gagnées est à vendre en pièces (Sport 250, Beach 400 : `REGLES.primeTime.lutteur.prixTenues`) ; achetée, elle va au casier (pas portée d'office) ; quand tout est gagné, la boutique l'annonce. **Fin du pass** : un bandeau « Pass Lutteur · fin dans … » en haut de Mon lutteur (vers l'écran Pass) et sur la tuile Boutique du menu (« … pièces · Pass : fin dans 12 j »), le pass n'ayant pas de tuile. Règles : src/moteur/piste-lutteur.ts.
- **Mon lutteur, étape 7 : profil, tag et couleurs de Mon Club** (Corentin, 19/12/2026, QCM). L'onglet **Profil** de Mon lutteur réunit l'identité de Mon Club et la carte Personnage (ses quêtes, sa progression, sa Carrière à lui) : l'ancien écran `#personnage` y renvoie (sauf pour créer son lutteur). **Sans carte Personnage** (WBC-09, Corentin, 22/12/2026, choix a) : Mon lutteur et son onglet Profil (« Pas encore de carte Personnage », « Ma carte Personnage ▸ »), le compte, Tapis Libre, Luttes du monde et les mentions légales s'ouvrent sans elle, comme « Combat entre amis » atteint par une invitation à une salle du tapis ; les écrans du jeu de cartes la font toujours créer d'abord (`ouvertSansCartePersonnage`, src/moteur/menu-principal.ts). **Tag** : 3 à 5 lettres ou chiffres, en majuscules, devant le pseudo ; gratuit, un changement par semaine (le premier tout de suite, remettre le même ne compte pas) ; les gros mots sont refusés. **Couleurs** : 2 couleurs (principale, bord) dans une palette de 8. Le badge du tag est affiché dans Mon lutteur, le profil, le menu, la licence du Tapis Libre (liseré aux couleurs du club), l'écran Mon Club (liserés et jauge) et les classements (vu par les autres : il faut les règles du serveur, publiées le soir ; d'ici là, la ligne repart sans tag). Règles : src/moteur/identite-club.ts ; serveur : `tagClub()` dans firebase/firestore.rules.
- **Fin de combat et avant-match (ajouts Prime Time, paire 1, Corentin, 19/12/2026, maquette https://claude.ai/artifact/QGzgYVN2vYtoT5bwq2qXD5).** **Fiche de l'adversaire** avant chaque combat de cartes (Carrière, revanche de boss, Entraînement, classé, entre amis, défis, Championnat par équipe ; pas en tutoriel, essai, auto, monde ouvert ni duels de tournoi) : les deux cartes face à face, « VS » et le mode, tag et nom de chacun (l'ordinateur porte le code de sa nation), l'enjeu en une phrase, « Lutter ▸ » qui part seul au bout de 3 s (`REGLES.primeTime.avantMatch`, src/moteur/avant-match.ts). **Carte de fin de combat sur une page** : le résultat (type de victoire, score) à gauche, les gains au milieu, les progrès (médailles, quêtes, pass : les prochaines récompenses) à droite, Menu / Continuer / Rejouer en bas ; le combat tour par tour s'ouvre dans une fenêtre.
- **Réglages en onglets et classement enrichi (ajouts Prime Time, paire 2, Corentin, 19/12/2026).** **Écran Réglages** (`#reglages`, ouvert depuis le menu, le profil, la Pause hors combat et le Hall) en onglets Son · Affichage · Jeu · Compte · Prises ; dans le monde, la Pause garde ses réglages propres avec « Tous les réglages » en tête. **Onglet Prises** : glossaire des actions rangées par famille (coût en endurance, ce qu'elle bat, battue par, son caractère ; la Fuite hors famille), et « ▶ Essayer » qui ouvre le premier tutoriel court ouvert jouant cette action, sinon l'Entraînement au niveau Facile (src/moteur/glossaire-cartes.ts, textes `REGLES.primeTime.reglagesEcran`). **Classement en ligne** : la division (déduite des points) et les victoires–défaites de la saison de chaque joueur, envoyées au serveur (champs `victoires`, `defaites`, remis à zéro à chaque saison) ; tant que les règles du serveur ne sont pas publiées, l'envoi repart sans ces champs.
- **Compte : connexions liées et suppression sûre (ajouts Prime Time, paire 3, Corentin, 19/12/2026).** Rubrique « Connexions liées » : Google et e-mail/mot de passe cochés d'après le compte, Apple « Bientôt ». **Supprimer mon compte** : une fenêtre propose d'abord « Plutôt me déconnecter », liste ce qui sera perdu (cartes, pièces et médailles, Mon lutteur, classements et amis), puis demande d'écrire SUPPRIMER. La sauvegarde en ligne est effacée d'abord (si elle échoue, rien n'est supprimé), puis le compte de connexion, puis la collection du téléphone ; Firebase peut demander de se reconnecter avant (`REGLES.primeTime.compte`, src/page/compte.ts).
- **Mode histoire en chemin** (Corentin, 19/12/2026, maquette https://claude.ai/artifact/N9ETJPt2pTsGn43kLSFMmq). Hors du
  monde et du Hall, l'écran du mode histoire tient sur une page : 6 quêtes par page sur deux colonnes, reliées par une flèche
  qui part en haut à gauche, va à droite, descend, repart à gauche, descend (orange sur le chemin parcouru) ; à droite, Darius
  et la quête choisie (celle en cours au départ) : objectif, progression, bouton, récompense, « Revoir la scène », « Passer ».
  « ‹ Quêtes 7 à 12 › » change de page. Règles : `src/moteur/chemin-histoire.ts` ; chiffres : `REGLES.primeTime.histoire`.

