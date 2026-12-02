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
- Précision : calculée à partir de l'endurance, précision = (100 + endurance) / 200, soit de 0,5 à 1. Chance de réussir une action, quelle qu'elle soit : 100 % tant que l'endurance vaut au moins la moitié de l'endurance max du lutteur, puis une baisse régulière, point par point, jusqu'à 40 % à 0 d'endurance (depuis le 28/11/2026 ; du 25 au 28/11/2026 : seuil de 50 d'endurance pour tous ; avant : paliers de 2/3, 1/2 et 1/3). Un repère sur la barre d'endurance marque ce seuil.
- 4 actions.
- 1 action spéciale, active (attaque, contre, défense) ou passive (feinte).

### Les 5 personnages d'origine (styles de base)

| Origine | Style | Points forts | Endurance | 4 actions |
| --- | --- | --- | --- | --- |
| USA | Lutteur de pression, très physique | Attaques aux jambes | Grande barre | Double jambe, sprawl, matraquage, relance |
| Russie | Technicien précis | Contres et relances | Moyenne | Ceinture arrière, parade, contre, feinte |
| Japon | Rapide et explosif | Feintes et attaques surprises | Petite barre | Simple jambe, feinte, esquive, contre |
| Afrique | Puissant et athlétique | Grandes projections | Récupération rapide | Grande projection, sprawl, bras roulé, relance |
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
| Grande projection | Attaque | Big Throw | Brosok s amplitudoy | Ō-nage | Sànni bu mag | Grande projection |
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
| Bakary N’Dale (Sénégal) | Légendaire | Puissant et athlétique | 71 | 240 | 50 % | Grande projection, Sprawl, Bras roulé, Relance |  |
| Amadou Kassaré (Afrique) | Épique | Puissant et athlétique | 68 | 240 | 53 % | Grande projection, Sprawl, Bras roulé, Relance |  |
| Sékou Damaré (Afrique) | Épique | Explosif, feintes et bras roulés | 60 | 180 | 51 % | Simple jambe, Feinte, Esquive, Bras roulé |  |
| Idriss Kévaré (Ghana) | Rare | Explosif, feintes et bras roulés | 56 | 175 | 52 % | Simple jambe, Feinte, Esquive, Bras roulé |  |
| Issa Dambaré (Afrique) | Rare | Défenseur, immense réserve d'énergie | 62 | 155 | 37 % | Bras roulé, Sprawl, Contre, Feinte |  |
| Ousmane Tiraré (Sénégal) | Rare | Défenseur, immense réserve d'énergie | 63 | 155 | 36 % | Bras roulé, Sprawl, Contre, Feinte | oui |
| Koffi Banzaré (Cameroun) | Commune | Explosif, feintes et bras roulés | 51 | 185 | 53 % | Simple jambe, Feinte, Esquive, Bras roulé | oui |
| Moussa Darsané (Côte d'Ivoire) | Commune | Puissant et athlétique | 66 | 240 | 48 % | Grande projection, Sprawl, Bras roulé, Relance | oui |
| Lamine N’Darven (Nigeria) | Commune | Défenseur, immense réserve d'énergie | 61 | 155 | 35 % | Bras roulé, Sprawl, Contre, Feinte | oui |
| Malick Sombaré (Sénégal) | Commune | Puissant et athlétique | 67 | 240 | 49 % | Grande projection, Sprawl, Bras roulé, Relance | oui |

#### Ouzbékistan (arène : 2e)

Illustrations officielles WBC Studio V3.3 pour les 10 lutteurs (intégration mondiale, 29/11/2026, version 0.36.0) : une illustration par niveau dès la rareté de départ, une présentation et un visage pour les petits cadres (`public/lutteurs/ouzbekistan/`). Noms définitifs du studio (identifiants, raretés, chiffres, styles et pays d'origine inchangés). Cadrages par défaut. Import et registre : `outils/importer_studio.py`, `direction-artistique/studio/`.

| Lutteur | Rareté | Style | Endurance | Force | Récupération | 4 actions de base | Départ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Jasur Rakhimel (Ouzbékistan) | Légendaire | Explosif, feintes et bras roulés | 66 | 180 | 49 % | Simple jambe, Feinte, Esquive, Bras roulé |  |
| Dilshod Akhvarel (Ouzbékistan) | Épique | Explosif, feintes et bras roulés | 60 | 185 | 52 % | Simple jambe, Feinte, Esquive, Bras roulé |  |
| Javokhir Rashidov (Ouzbékistan) | Épique | Puissant et athlétique | 71 | 235 | 50 % | Grande projection, Sprawl, Bras roulé, Relance |  |
| Bakhrom Tavren (Ouzbékistan) | Rare | Puissant et athlétique | 68 | 235 | 50 % | Grande projection, Sprawl, Bras roulé, Relance |  |
| Timur Zarvani (Ouzbékistan) | Rare | Technicien précis | 58 | 165 | 36 % | Ceinture arrière, Parade, Contre, Feinte |  |
| Rustam Bekzarel (Ouzbékistan) | Rare | Puissant et athlétique | 68 | 240 | 50 % | Grande projection, Sprawl, Bras roulé, Relance | oui |
| Bekzod Nurakov (Ouzbékistan) | Commune | Explosif, feintes et bras roulés | 56 | 175 | 49 % | Simple jambe, Feinte, Esquive, Bras roulé | oui |
| Sardor Mirzavel (Ouzbékistan) | Commune | Puissant et athlétique | 68 | 230 | 49 % | Grande projection, Sprawl, Bras roulé, Relance | oui |
| Otabek Mirzanel (Ouzbékistan) | Commune | Technicien précis | 55 | 170 | 37 % | Ceinture arrière, Parade, Contre, Feinte | oui |
| Ulugbek Ravzani (Ouzbékistan) | Commune | Technicien précis | 56 | 165 | 37 % | Ceinture arrière, Parade, Contre, Feinte | oui |

#### Kirghizistan (arène : 3e)

Illustrations officielles WBC Studio V3.3 pour les 10 lutteurs (intégration mondiale, 29/11/2026, version 0.36.0) : une illustration par niveau dès la rareté de départ, une présentation et un visage pour les petits cadres (`public/lutteurs/kirghizistan/`). Noms définitifs du studio (identifiants, raretés, chiffres, styles et pays d'origine inchangés). Cadrages par défaut. Import et registre : `outils/importer_studio.py`, `direction-artistique/studio/`.

| Lutteur | Rareté | Style | Endurance | Force | Récupération | 4 actions de base | Départ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Almaz Terekov (Kirghizistan) | Légendaire | Rapide et explosif | 46 | 215 | 65 % | Simple jambe, Feinte, Esquive, Contre |  |
| Erlan Toktosunov (Kirghizistan) | Épique | Équilibré, solide partout | 53 | 165 | 40 % | Attaque, Défense, Feinte, Contre |  |
| Ermek Ak-Toren (Kirghizistan) | Épique | Équilibré, solide partout | 51 | 165 | 44 % | Attaque, Défense, Feinte, Contre |  |
| Aibek Tashven (Kirghizistan) | Rare | Rapide et explosif | 44 | 180 | 61 % | Simple jambe, Feinte, Esquive, Contre |  |
| Nurlan Temirbek (Kirghizistan) | Rare | Défenseur, immense réserve d'énergie | 64 | 150 | 35 % | Bras roulé, Sprawl, Contre, Feinte |  |
| Nursultan Akverek (Kirghizistan) | Rare | Équilibré, solide partout | 52 | 165 | 42 % | Attaque, Défense, Feinte, Contre | oui |
| Temirlan Arzakev (Kirghizistan) | Commune | Défenseur, immense réserve d'énergie | 61 | 150 | 35 % | Bras roulé, Sprawl, Contre, Feinte | oui |
| Aibek Saryven (Kirghizistan) | Commune | Rapide et explosif | 41 | 210 | 64 % | Simple jambe, Feinte, Esquive, Contre | oui |
| Kubat Arkenov (Kirghizistan) | Commune | Défenseur, immense réserve d'énergie | 57 | 155 | 39 % | Bras roulé, Sprawl, Contre, Feinte | oui |
| Azamat Kervan (Kirghizistan) | Commune | Rapide et explosif | 43 | 210 | 61 % | Simple jambe, Feinte, Esquive, Contre | oui |

#### Iran (arène : 4e)

Illustrations officielles WBC Studio pour les 10 lutteurs (28/11/2026) : une illustration par niveau dès la rareté de départ, une présentation et un visage pour les petits cadres (`public/lutteurs/iran/`). Noms définitifs du studio. Import et registre : `outils/importer_studio.py`, `direction-artistique/studio/`.

| Lutteur | Rareté | Style | Endurance | Force | Récupération | 4 actions de base | Départ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Kian Rostavari (Iran) | Légendaire | Lutteur de pression, très physique | 67 | 160 | 31 % | Double jambe, Sprawl, Matraquage, Relance |  |
| Kian Mehravan (Iran) | Épique | Poids lourd, suplex dévastateur | 59 | 240 | 44 % | German suplex, Défense, Matraquage, Contre |  |
| Farhad Zandavar (Iran) | Épique | Poids lourd, suplex dévastateur | 59 | 240 | 45 % | German suplex, Défense, Matraquage, Contre |  |
| Reza Navzaren (Iran) | Rare | Lutteur de pression, très physique | 64 | 155 | 32 % | Double jambe, Sprawl, Matraquage, Relance |  |
| Reza Mousavi (Iran) | Rare | Lutteur de pression, très physique | 64 | 165 | 28 % | Double jambe, Sprawl, Matraquage, Relance |  |
| Arman Navid (Iran) | Rare | Poids lourd, suplex dévastateur | 56 | 230 | 45 % | German suplex, Défense, Matraquage, Contre | oui |
| Reza Mehradin (Iran) | Commune | Technicien précis | 55 | 170 | 38 % | Ceinture arrière, Parade, Contre, Feinte | oui |
| Arash Zandivar (Iran) | Commune | Technicien précis | 57 | 170 | 36 % | Ceinture arrière, Parade, Contre, Feinte | oui |
| Arash Mehravan (Iran) | Commune | Poids lourd, suplex dévastateur | 57 | 235 | 41 % | German suplex, Défense, Matraquage, Contre | oui |
| Reza Kaviranel (Iran) | Commune | Technicien précis | 56 | 170 | 37 % | Ceinture arrière, Parade, Contre, Feinte | oui |

#### Géorgie (arène : 5e)

Illustrations officielles WBC Studio V3.3 pour les 10 lutteurs (intégration mondiale, 29/11/2026, version 0.36.0) : une illustration par niveau dès la rareté de départ, une présentation et un visage pour les petits cadres (`public/lutteurs/georgie/`). Noms définitifs du studio (identifiants, raretés, chiffres, styles et pays d'origine inchangés). Cadrages par défaut. Import et registre : `outils/importer_studio.py`, `direction-artistique/studio/`.

| Lutteur | Rareté | Style | Endurance | Force | Récupération | 4 actions de base | Départ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Levan Kvaratskhelia (Géorgie) | Légendaire | Poids lourd, suplex dévastateur | 62 | 240 | 42 % | German suplex, Défense, Matraquage, Contre |  |
| Davit Kordaneli (Géorgie) | Épique | Poids lourd, suplex dévastateur | 58 | 235 | 46 % | German suplex, Défense, Matraquage, Contre |  |
| Luka Meskari (Géorgie) | Épique | Puissant et athlétique | 72 | 215 | 49 % | Grande projection, Sprawl, Bras roulé, Relance |  |
| Davit Karsheli (Géorgie) | Rare | Poids lourd, suplex dévastateur | 58 | 240 | 42 % | German suplex, Défense, Matraquage, Contre |  |
| Levan Tseradeli (Géorgie) | Rare | Technicien, ceinture et relances | 49 | 155 | 55 % | Ceinture arrière, Feinte, Parade, Relance |  |
| Giorgi Vardaneli (Géorgie) | Rare | Technicien, ceinture et relances | 48 | 160 | 54 % | Ceinture arrière, Feinte, Parade, Relance | oui |
| Giorgi Kvaratskheli (Géorgie) | Commune | Technicien, ceinture et relances | 47 | 160 | 54 % | Ceinture arrière, Feinte, Parade, Relance | oui |
| Luka Makhareli (Géorgie) | Commune | Puissant et athlétique | 67 | 235 | 48 % | Grande projection, Sprawl, Bras roulé, Relance | oui |
| Nika Darsveli (Géorgie) | Commune | Puissant et athlétique | 67 | 240 | 48 % | Grande projection, Sprawl, Bras roulé, Relance | oui |
| Lasha Bakurveli (Géorgie) | Commune | Puissant et athlétique | 66 | 230 | 51 % | Grande projection, Sprawl, Bras roulé, Relance | oui |

#### Turquie (arène : 6e)

Illustrations officielles WBC Studio V3.3 pour les 10 lutteurs (intégration mondiale, 29/11/2026, version 0.36.0) : une illustration par niveau dès la rareté de départ, une présentation et un visage pour les petits cadres (`public/lutteurs/turquie/`). Noms définitifs du studio (identifiants, raretés, chiffres, styles et pays d'origine inchangés). Cadrages par défaut. Import et registre : `outils/importer_studio.py`, `direction-artistique/studio/`.

| Lutteur | Rareté | Style | Endurance | Force | Récupération | 4 actions de base | Départ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Ozan Karaberen (Turquie) | Légendaire | Lutteur de pression, très physique | 64 | 160 | 34 % | Double jambe, Sprawl, Matraquage, Relance |  |
| Emre Yildizhan (Turquie) | Épique | Technicien, feintes et ceintures | 53 | 165 | 43 % | Simple jambe, Attaque, Parade, Feinte |  |
| Burak Demirven (Turquie) | Épique | Lutteur de pression, très physique | 66 | 155 | 30 % | Double jambe, Sprawl, Matraquage, Relance |  |
| Kerem Aydorel (Turquie) | Rare | Lutteur de pression, très physique | 62 | 160 | 32 % | Double jambe, Sprawl, Matraquage, Relance |  |
| Mert Yalderen (Turquie) | Rare | Défenseur, immense réserve d'énergie | 62 | 155 | 35 % | Bras roulé, Sprawl, Contre, Feinte |  |
| Cem Toprakel (Turquie) | Rare | Technicien, feintes et ceintures | 49 | 165 | 44 % | Simple jambe, Attaque, Parade, Feinte | oui |
| Tolga Yildarven (Turquie) | Commune | Lutteur de pression, très physique | 62 | 155 | 31 % | Double jambe, Sprawl, Matraquage, Relance | oui |
| Deniz Akveren (Turquie) | Commune | Technicien, feintes et ceintures | 48 | 155 | 46 % | Simple jambe, Attaque, Parade, Feinte | oui |
| Emir Karatay (Turquie) | Commune | Défenseur, immense réserve d'énergie | 61 | 155 | 35 % | Bras roulé, Sprawl, Contre, Feinte | oui |
| Selim Karaveren (Turquie) | Commune | Défenseur, immense réserve d'énergie | 60 | 160 | 38 % | Bras roulé, Sprawl, Contre, Feinte | oui |

#### Europe (arène : 7e)

Illustrations officielles WBC Studio V3.3 pour les 10 lutteurs (intégration mondiale, 29/11/2026, version 0.36.0) : une illustration par niveau dès la rareté de départ, une présentation et un visage pour les petits cadres (`public/lutteurs/europe/`). Noms définitifs du studio (identifiants, raretés, chiffres, styles et pays d'origine inchangés). Cadrages par défaut. Import et registre : `outils/importer_studio.py`, `direction-artistique/studio/`.

| Lutteur | Rareté | Style | Endurance | Force | Récupération | 4 actions de base | Départ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Mathis Valcourt (Europe) | Légendaire | Technicien, feintes et ceintures | 57 | 160 | 43 % | Simple jambe, Attaque, Parade, Feinte |  |
| Viktor Eisenvar (Europe) | Épique | Poids lourd, suplex dévastateur | 59 | 240 | 43 % | German suplex, Défense, Matraquage, Contre |  |
| Adrian Valdoren (France) | Épique | Équilibré, solide partout | 53 | 160 | 43 % | Attaque, Défense, Feinte, Contre |  |
| Lukas Müller (Europe) | Rare | Équilibré, solide partout | 51 | 165 | 42 % | Attaque, Défense, Feinte, Contre |  |
| Armand Valtoren (Italie) | Rare | Poids lourd, suplex dévastateur | 58 | 230 | 43 % | German suplex, Défense, Matraquage, Contre |  |
| Leon Vossner (Allemagne) | Rare | Technicien, feintes et ceintures | 49 | 165 | 44 % | Simple jambe, Attaque, Parade, Feinte | oui |
| Elias Varden (Suisse) | Commune | Technicien, feintes et ceintures | 49 | 160 | 42 % | Simple jambe, Attaque, Parade, Feinte | oui |
| Erik Nordvahl (France) | Commune | Poids lourd, suplex dévastateur | 55 | 230 | 43 % | German suplex, Défense, Matraquage, Contre | oui |
| Viktor Arden (Belgique) | Commune | Équilibré, solide partout | 52 | 165 | 40 % | Attaque, Défense, Feinte, Contre | oui |
| Lukas Reinhardt (France) | Commune | Équilibré, solide partout | 50 | 170 | 40 % | Attaque, Défense, Feinte, Contre | oui |

#### USA (arène : 8e)

Illustrations officielles WBC Studio pour les 10 lutteurs (28/11/2026) : une illustration par niveau dès la rareté de départ, une présentation et un visage pour les petits cadres (`public/lutteurs/usa/`). Noms définitifs du studio. Import et registre : `outils/importer_studio.py`, `direction-artistique/studio/`.

| Lutteur | Rareté | Style | Endurance | Force | Récupération | 4 actions de base | Départ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Marcus Stonewell (USA) | Légendaire | Lutteur de pression, très physique | 67 | 150 | 31 % | Double jambe, Sprawl, Matraquage, Relance |  |
| Tucker Holloway (USA) | Épique | Lutteur de pression, très physique | 64 | 165 | 31 % | Double jambe, Sprawl, Matraquage, Relance |  |
| Mason Blackridge (USA) | Épique | Défenseur, un mur qui use l'adversaire | 54 | 145 | 42 % | Attaque, Sprawl, Contre, Matraquage |  |
| Jaylen Brooks (USA) | Rare | Défenseur, un mur qui use l'adversaire | 57 | 145 | 36 % | Attaque, Sprawl, Contre, Matraquage |  |
| Caleb Ashford (USA) | Rare | Explosif, enchaîne les attaques aux jambes | 50 | 200 | 42 % | Simple jambe, Attaque, Feinte, Sprawl |  |
| Cameron Ashfield (USA) | Rare | Lutteur de pression, très physique | 65 | 160 | 29 % | Double jambe, Sprawl, Matraquage, Relance | oui |
| Tyler Monroe (USA) | Commune | Défenseur, un mur qui use l'adversaire | 53 | 140 | 39 % | Attaque, Sprawl, Contre, Matraquage | oui |
| Logan Steelvern (USA) | Commune | Explosif, enchaîne les attaques aux jambes | 49 | 200 | 40 % | Simple jambe, Attaque, Feinte, Sprawl | oui |
| Jayden Crosswell (USA) | Commune | Explosif, enchaîne les attaques aux jambes | 51 | 195 | 40 % | Simple jambe, Attaque, Feinte, Sprawl | oui |
| Darren Westford (USA) | Commune | Lutteur de pression, très physique | 61 | 160 | 30 % | Double jambe, Sprawl, Matraquage, Relance | oui |

#### Russie (arène : 9e)

Illustrations officielles WBC Studio pour les 10 lutteurs (28/11/2026) : une illustration par niveau dès la rareté de départ, une présentation et un visage pour les petits cadres (`public/lutteurs/russie/`). Noms définitifs du studio. Import et registre : `outils/importer_studio.py`, `direction-artistique/studio/`.

| Lutteur | Rareté | Style | Endurance | Force | Récupération | 4 actions de base | Départ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Ivan Kotov (Russie) | Légendaire | Lutteur de pression, infatigable | 68 | 175 | 29 % | Double jambe, Matraquage, Sprawl, Relance |  |
| Sergei Volkov (Russie) | Épique | Lutteur de pression, infatigable | 66 | 160 | 32 % | Double jambe, Sprawl, Matraquage, Relance |  |
| Boris Velkarov (Russie) | Épique | Lutteur de pression, infatigable | 63 | 160 | 32 % | Double jambe, Sprawl, Matraquage, Relance |  |
| Pavel Zoravin (Russie) | Rare | Contre-attaquant patient | 51 | 145 | 48 % | Attaque, Esquive, Contre, Feinte |  |
| Anton Zarev (Russie) | Rare | Contre-attaquant patient | 50 | 145 | 50 % | Attaque, Esquive, Contre, Feinte |  |
| Dmitri Karsenov (Russie) | Rare | Technicien précis | 55 | 170 | 40 % | Ceinture arrière, Parade, Contre, Feinte | oui |
| Alexei Volzaren (Russie) | Commune | Technicien précis | 56 | 170 | 35 % | Ceinture arrière, Parade, Contre, Feinte | oui |
| Nikita Belzarin (Russie) | Commune | Contre-attaquant patient | 48 | 145 | 50 % | Attaque, Esquive, Contre, Feinte | oui |
| Timur Velkanov (Russie) | Commune | Technicien précis | 54 | 170 | 41 % | Ceinture arrière, Parade, Contre, Feinte | oui |
| Alexei Voranek (Russie) | Commune | Technicien précis | 56 | 165 | 36 % | Ceinture arrière, Parade, Contre, Feinte | oui |

#### Azerbaïdjan (arène : 10e)

Illustrations officielles WBC Studio V3.3 pour les 10 lutteurs (intégration mondiale, 29/11/2026, version 0.36.0) : une illustration par niveau dès la rareté de départ, une présentation et un visage pour les petits cadres (`public/lutteurs/azerbaidjan/`). Noms définitifs du studio (identifiants, raretés, chiffres, styles et pays d'origine inchangés). Cadrages par défaut. Import et registre : `outils/importer_studio.py`, `direction-artistique/studio/`.

| Lutteur | Rareté | Style | Endurance | Force | Récupération | 4 actions de base | Départ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Elvin Narzade (Azerbaïdjan) | Légendaire | Explosif, enchaîne les attaques aux jambes | 55 | 195 | 43 % | Simple jambe, Attaque, Feinte, Sprawl |  |
| Emin Zardanel (Azerbaïdjan) | Épique | Explosif, enchaîne les attaques aux jambes | 54 | 190 | 41 % | Simple jambe, Attaque, Feinte, Sprawl |  |
| Tural Arazli (Azerbaïdjan) | Épique | Explosif, enchaîne les attaques aux jambes | 53 | 195 | 39 % | Simple jambe, Attaque, Feinte, Sprawl |  |
| Murad Zervanel (Azerbaïdjan) | Rare | Équilibré, solide partout | 48 | 165 | 45 % | Attaque, Défense, Feinte, Contre |  |
| Azad Kerimzal (Azerbaïdjan) | Rare | Équilibré, solide partout | 52 | 165 | 40 % | Attaque, Défense, Feinte, Contre |  |
| Nijat Kazveri (Azerbaïdjan) | Rare | Équilibré, solide partout | 49 | 165 | 44 % | Attaque, Défense, Feinte, Contre | oui |
| Kamran Vezari (Azerbaïdjan) | Commune | Contre-attaquant patient | 51 | 150 | 47 % | Attaque, Esquive, Contre, Feinte | oui |
| Rashad Alverzan (Azerbaïdjan) | Commune | Explosif, enchaîne les attaques aux jambes | 51 | 200 | 39 % | Simple jambe, Attaque, Feinte, Sprawl | oui |
| Orkhan Velzari (Azerbaïdjan) | Commune | Contre-attaquant patient | 48 | 150 | 50 % | Attaque, Esquive, Contre, Feinte | oui |
| Farid Zeyran (Azerbaïdjan) | Commune | Contre-attaquant patient | 50 | 150 | 49 % | Attaque, Esquive, Contre, Feinte | oui |

#### Kazakhstan (arène : 11e)

Illustrations officielles WBC Studio V3.3 pour les 10 lutteurs (intégration mondiale, 29/11/2026, version 0.36.0) : une illustration par niveau dès la rareté de départ, une présentation et un visage pour les petits cadres (`public/lutteurs/kazakhstan/`). Noms définitifs du studio (identifiants, raretés, chiffres, styles et pays d'origine inchangés). Cadrages par défaut. Import et registre : `outils/importer_studio.py`, `direction-artistique/studio/`.

| Lutteur | Rareté | Style | Endurance | Force | Récupération | 4 actions de base | Départ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Arlan Sarybek (Kazakhstan) | Légendaire | Défenseur, un mur qui use l'adversaire | 58 | 140 | 40 % | Attaque, Sprawl, Contre, Matraquage |  |
| Arsen Zhetarov (Kazakhstan) | Épique | Explosif, enchaîne les attaques aux jambes | 52 | 195 | 41 % | Simple jambe, Attaque, Feinte, Sprawl |  |
| Nurlan Bekzaren (Kazakhstan) | Épique | Défenseur, un mur qui use l'adversaire | 55 | 150 | 42 % | Attaque, Sprawl, Contre, Matraquage |  |
| Askar Nurzhanek (Kazakhstan) | Rare | Poids lourd, suplex dévastateur | 59 | 230 | 41 % | German suplex, Défense, Matraquage, Contre |  |
| Aldar Bektemir (Kazakhstan) | Rare | Poids lourd, suplex dévastateur | 55 | 230 | 46 % | German suplex, Défense, Matraquage, Contre |  |
| Alikhan Tursanek (Kazakhstan) | Rare | Explosif, enchaîne les attaques aux jambes | 51 | 195 | 40 % | Simple jambe, Attaque, Feinte, Sprawl | oui |
| Barys Tulegen (Kazakhstan) | Commune | Poids lourd, suplex dévastateur | 55 | 240 | 45 % | German suplex, Défense, Matraquage, Contre | oui |
| Nurlan Zhaksylyk (Kazakhstan) | Commune | Explosif, enchaîne les attaques aux jambes | 49 | 195 | 41 % | Simple jambe, Attaque, Feinte, Sprawl | oui |
| Damir Altayven (Kazakhstan) | Commune | Défenseur, un mur qui use l'adversaire | 53 | 145 | 38 % | Attaque, Sprawl, Contre, Matraquage | oui |
| Bauran Sarybek (Kazakhstan) | Commune | Poids lourd, suplex dévastateur | 55 | 235 | 45 % | German suplex, Défense, Matraquage, Contre | oui |

#### Japon (arène : 12e)

Illustrations officielles WBC Studio pour les 10 lutteurs (28/11/2026) : une illustration par niveau dès la rareté de départ, une présentation et un visage pour les petits cadres (`public/lutteurs/japon/`). Noms définitifs du studio. Import et registre : `outils/importer_studio.py`, `direction-artistique/studio/`.

| Lutteur | Rareté | Style | Endurance | Force | Récupération | 4 actions de base | Départ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Takeshi Kurogane (Japon) | Légendaire | Technicien, ceinture et relances | 53 | 165 | 54 % | Ceinture arrière, Feinte, Parade, Relance |  |
| Kenzo Takemori (Japon) | Épique | Technicien, ceinture et relances | 51 | 165 | 53 % | Ceinture arrière, Feinte, Parade, Relance |  |
| Haru Kazemori (Japon) | Épique | Contre-attaquant insaisissable | 51 | 140 | 48 % | Attaque, Esquive, Contre, Matraquage |  |
| Ren Kazemori (Japon) | Rare | Rapide et explosif | 43 | 180 | 65 % | Simple jambe, Feinte, Esquive, Contre |  |
| Renji Kurozane (Japon) | Rare | Contre-attaquant insaisissable | 50 | 145 | 49 % | Attaque, Esquive, Contre, Feinte |  |
| Kaito Arashino (Japon) | Rare | Technicien, ceinture et relances | 48 | 160 | 55 % | Ceinture arrière, Feinte, Parade, Relance | oui |
| Sora Takemori (Japon) | Commune | Rapide et explosif | 42 | 210 | 61 % | Simple jambe, Feinte, Esquive, Contre | oui |
| Riku Moriyama (Japon) | Commune | Rapide et explosif | 42 | 215 | 61 % | Simple jambe, Feinte, Esquive, Contre | oui |
| Daichi Kazehara (Japon) | Commune | Contre-attaquant insaisissable | 48 | 140 | 50 % | Attaque, Esquive, Contre, Feinte | oui |
| Haruto Mizunari (Japon) | Commune | Rapide et explosif | 41 | 210 | 64 % | Simple jambe, Feinte, Esquive, Contre | oui |

### Decks

- On compose son deck de 4 actions parmi les actions débloquées de la carte (4 de base, plus une par niveau de rareté : jusqu'à 8 pour un Champion du Monde), avec au moins une action de la famille de l'action spéciale.
- L'équilibrage est mesuré avec les 4 actions de base, sans fusion.

### Accueil et menu

- À la première ouverture, le joueur choisit son pseudo de coach (3 à 16 caractères), modifiable ensuite. Il s'affiche dans les combats et ses amis le voient en ligne.
- Phase « Consolider » (26/11/2026) :
  - **Boîte à récompenses** : étapes du mode histoire, paliers de saison, quêtes et niveaux de Mon Club déposent leurs boosters dans une seule boîte, gardée dans la sauvegarde. Tuile « Récompenses » (toute la largeur, compteur), bandeau du menu et bulles d'annonce y mènent ; les écrans concernés montrent un lien « 🎁 N récompenses à ouvrir ». Une récompense quitte la boîte dès qu'on l'ouvre. Les boosters de fin de combat, de tournoi et de la boutique s'ouvrent toujours sur place.
  - **Écran de combat allégé** : chaque bouton d'action montre le nom et le coût (plus les badges ★ spéciale, Combo et la chance si elle baisse). L'effet et le combo s'affichent en appui long (le clic qui suit ne joue pas l'action) ; un bouton « Détails » les affiche en permanence (préférence gardée sur le téléphone) ; une astuce le rappelle tant que l'appui long n'a pas servi. Fenêtre de Vision de jeu : détails toujours visibles.
  - **Événements du tour, l'un après l'autre** (29/11/2026) : un tour est raconté en plusieurs événements, dans l'ordre (par exemple l'amenée réussie et ses points, puis la tentative de tombé ratée), chacun affiché `affichageCombat.evenementMs` (1,8 s) ; un appui sur l'image passe au suivant. Chaque événement a son illustration (`public/ui/combat/NN-rouge|bleu.webp`, le lutteur de cette couleur fait l'action ; liste validée par Corentin : 1 passage arrière, 2 double jambe, 3 souplesse, 4 dans le vent, 5 sortie de zone, 7 bloqué, 8 sprawl, 9 esquive, 10 contre, 11 renversement, 12 feinte, 14 tombé, 15 sauvé, 16 épuisé, 18 second souffle, 19 passivité, 20 glissade, 21 plus frais, 22 blocage). L'image d'une attaque dépend de ses points de base (1 : sortie de zone, 2 : passage arrière, 4 : double jambe, 5 : souplesse). Le jeu pose des insignes sur l'image (`public/ui/insignes/`) : Attaque spéciale, Attaque spéciale ratée, Vision de jeu, Combo et les 5 combos nommés (le nom est écrit par le jeu sur le ruban). Sans image (18 bleue et 21 pas encore faites, lutte, pénalité), l'annonce écrite seule. Fin de période ou de combat : la pause dure le temps de voir tous les événements.
  - **Fusion animée et illustration au choix** (29/11/2026, retours de Corentin) : à une fusion de rareté, la fenêtre montre l'ancienne carte qui s'illumine et tremble, un éclair, puis la nouvelle carte (nouveau cadre, nouvelle illustration) ; environ 2,6 s, un appui termine l'animation. Chaque rareté atteinte débloque son illustration : dans la fenêtre d'une carte de la collection, « Illustration de la carte » propose les illustrations débloquées (de la rareté de départ à la rareté actuelle) ; celle choisie s'affiche partout (collection, choix des cartes, combat, et chez l'ami en combat entre amis en mode collection) ; le cadre et les stats restent ceux de la rareté actuelle. Après une nouvelle fusion de rareté, la nouvelle illustration s'affiche. Tri de la collection : dans chaque section (sauf le tri « Fusions »), les cartes possédées d'abord, de la plus puissante à la moins puissante (puissance à leur rareté actuelle), puis les cartes à gagner, aussi par puissance ; une carte fusionnée reste dans la section de sa rareté de départ en tri « Rareté de base ».
  - **Fin du tutoriel** : un gros bouton « Ton premier vrai combat » lance tout de suite le meilleur lutteur du joueur contre le premier adversaire de la Carrière.
- Simplifications du 26/11/2026 (analyse du projet) :
  - Menu ouvert pas à pas selon le mode histoire (33 quêtes depuis le 28/11/2026 ; voir « Mode histoire » pour la quête de chaque tuile). Au tout début (point 16, 28/11/2026), seulement Combat et Collection : la tuile Récompenses n'apparaît qu'après la 1re victoire en Carrière, ou dès qu'il y a quelque chose à ouvrir. Une tuile qui apparaît porte « Nouveau » jusqu'à la première visite. Les anciennes sauvegardes ne voient rien de « Nouveau ».
  - Réglages et modes avancés ouverts de la même façon (27/11/2026), pour ne pas noyer un débutant : ordinateur Fort à l'étape 9, combat entre amis (section « En ligne » de l'écran Combat) à l'étape 2 (avancé le 02/12/2026 par Corentin : c'est ce qui donne envie de rester et d'inviter ses amis), tutoriel des combos à l'étape 13, format Enchaînement à l'étape 14, durée infinie à l'étape 15, tutoriel du tournoi par équipe à l'étape 4 (réglable : `menu.etapeFonction`). Avant, ces choix n'apparaissent pas du tout (pas de bouton grisé). Les tutoriels courts et les quêtes du jour suivent : une quête qui demande un mode pas encore ouvert n'est jamais tirée. Un joueur déjà avancé voit ce que son étape a ouvert ; un joueur qui a déjà choisi l'ordinateur Fort le garde. Pas de raccourci « tout afficher ».
  - Bas du menu : les liens (Nouveautés, Ma sauvegarde, Installer le jeu, Donner mon avis, Signaler un bug, Confidentialité) regroupés derrière un bouton « Plus ».
  - Noms : l'arène devient la **Carrière** et le combat rapide devient l'**Entraînement** (les adresses et les sauvegardes ne changent pas ; « combat rapide » reste le nom du format en une période, en interclub et entre amis).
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

### Collection

- Ordre des sections (28/11/2026) : en tri par niveau ou par rareté, « Champions du Monde » en premier (les 12 cartes, les cartes montées Champion par fusion comprises), puis « Créateurs » (cartes des codes créateurs), puis les autres niveaux. Dans chaque section, les cartes possédées sont rangées de la plus haute rareté actuelle à la plus basse. Une carte ouverte ou verrouillée s'affiche centrée, avec une croix pour fermer.
- Carrière (28/11/2026) : avant le combat, présentation de l'adversaire (illustration de présentation WBC Studio, avec ses stats et « Voir sa carte » ; sinon sa carte). Boss à réaffronter : vignette, rareté et stats ; boss choisi : sa carte complète.
- Au départ, le joueur possède 5 cartes : la moins rare de chaque nation. La collection compte les exemplaires de chaque carte et son niveau de fusion.
- Boosters : classique (3 cartes, 75 % des boosters) ou rare (5 cartes, 25 %). Les cartes sont tirées parmi les 120, doublons possibles, avec des chances relatives de 50 (commune), 30 (rare), 15 (épique) et 1 (légendaire).
- Ouverture d'un booster : le paquet fermé s'affiche, puis chaque appui sur l'écran révèle une carte (avec « Nouvelle ! » ou « Double » et un éclat aux couleurs de sa rareté) ; à la fin, un récapitulatif montre toutes les cartes obtenues. Un bouton « Tout voir » passe directement au récapitulatif. L'aide « Touche l'écran pour la carte suivante » est en haut, sous le titre, pour ne jamais cacher le bas d'une carte (28/11/2026) ; une carte plus haute que l'écran se fait défiler.
- Arène : 1 booster par victoire ; toutes les 2 défaites d'affilée, un booster de consolation. En ligne (mode collection) : 2 boosters par victoire (une victoire par abandon ne compte qu'après 5 tours).
- **Choix du lutteur avant un combat** (depuis le 28/11/2026, version 0.30.0), sur tous les écrans de choix (Carrière, Entraînement, défis des créateurs, ordinateur en ligne, tournoi individuel, saison, combats en ligne et entre amis) : filtre par rareté (niveau actuel de la carte, fusion comprise : Toutes, Commune, Rare, Épique, Légendaire, Champion ; seulement les raretés présentes) et tri « Par nation » ou « Les plus puissants d'abord ». Les boutons de nation restent. Les choix sont gardés jusqu'à la fermeture du jeu.
- **Puissance** d'une carte (badge ⚡ sur chaque lutteur du choix) : son pourcentage de victoires en combats simulés, à son niveau actuel, contre des adversaires tirés au hasard parmi les 120 lutteurs (400 combats par niveau, moitié ordinateur au hasard, moitié ordinateur fort ; actions par défaut, sans étoiles). Calculée à l'avance par `npm run puissance` (fichier généré `src/page/puissances.ts`), à relancer après un changement de règles ou de chiffres. Une carte créateur a la puissance du Champion du Monde de sa nation.
- Tri de la collection : par rareté de base, par nation, par nombre de fusions (montées de rareté et étoiles) ou par rareté actuelle (fusion comprise). Le choix est gardé.
- La collection et les decks sont gardés dans le navigateur du téléphone, en attendant les comptes joueurs. Un mode test débloque toutes les cartes.

### Social

- Boutique : boosters à acheter en $ (classique 10 $, rare 25 $, épique 63 $ depuis le 28/11/2026).
- Booster épique (28/11/2026) : 8 cartes, dont au moins 1 épique et 3 rares (les 4 autres au hasard, comme d'habitude ; les cartes garanties sont révélées en dernier). Prix : 2,5 fois le booster rare (62,5 $, arrondi à 63 $). Aussi gagné : en bonus des 3 quêtes du jour réussies (à la place du booster rare), pour chaque nation battue en Carrière (en plus des 2 ou 3 boosters), pour un tournoi gagné (à la place du booster rare), et bientôt avec un code créateur. Paquet violet.
- Transfert de lutteur (anciennement « marchand ») : 3 offres par jour (les mêmes pour tous ce jour-là, renouvelées à minuit, heure du téléphone), chacune utilisable une fois. On reçoit une carte contre un double d'une autre carte de même rareté de départ (jamais le dernier exemplaire).
- Transfert entre amis (anciennement « échange ») : une salle avec un code de 4 lettres. Chacun voit les doubles de l'autre et propose un de ses doubles ; le transfert se fait quand les deux acceptent les mêmes cartes. Changer d'offre annule l'accord.
- Liste d'amis : chaque coach affronté en ligne ou avec qui on a fait un transfert y apparaît, avec les victoires, défaites et transferts.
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

- Nouvelles fiches de parcours anonymes (seulement si le joueur a accepté les statistiques et a 15 ans ou plus) : « ouverture » une fois par jour (jours depuis l'arrivée, quête en cours, niveau de compte, jours passés sur cette quête) ; « depart » quand le jeu passe en arrière-plan ou se ferme (écran affiché, secondes de jeu) ; « quete_passee » (quête passée avec ⏭). La page de confidentialité le dit.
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

### Trouver un adversaire (28/11/2026)

- Dans « Combat entre amis », en haut : « ⚡ Trouver un adversaire » (en plus des salles avec code). La recherche met en relation avec un joueur qui cherche aussi : d'abord de la même division en ligne, puis ±1 division après 10 secondes, puis n'importe qui après 20 secondes. Le combat se joue avec les collections, en 3 périodes, et compte pour la division en ligne (+25 / −15) avec les récompenses habituelles en ligne.
- L'adversaire trouvé ne devient pas ami automatiquement : bouton « Ajouter en ami » à la fin du combat.
- Personne après 30 secondes : c'est annoncé clairement (« Aucun joueur disponible : tu affrontes l'ordinateur »), puis combat contre l'ordinateur en 3 périodes (normal jusqu'à Or, fort à partir de Platine), adversaire au hasard. Il compte **à moitié** pour la division en ligne (victoire +12, défaite −7), avec la récompense d'une victoire de Carrière (sans avancer dans la Carrière) ou le booster de consolation. À la fin : « Chercher un joueur en ligne » pour relancer la recherche.
- **Vérification « Dialogues à jour »** (Corentin, 02/12/2026) avant chaque publication : `tests/dialogues-a-jour.test.ts` (scène par étape, chaque mode présenté à son étape d'ouverture, chiffres des textes = config, événement annoncé avec chacune de ses quêtes) et relecture des dialogues touchés (skill /publier, étape 4b).
- **Tout premier combat classé** (Corentin, 02/12/2026) : la recherche ne dure que **15 secondes** (au lieu de 30) pour que le joueur lance vite son premier combat ; ensuite 30 secondes (`classement.premiereRechercheS`). « Premier » : aucun combat en ligne encore compté sur ce téléphone.
- Technique : file d'attente dans la base en direct de Firebase (`attente/<identifiant>` : heure, division, proposition et code de salle). Le plus petit identifiant propose, l'autre accepte ; une proposition sans réponse expire au bout de 6 secondes. Calculs dans `src/page/recherche.ts` (testés).

### Classements (28/11/2026, 2e version)

- Trois classements au lieu d'un (avant : un seul classement par points de tous les combats ; la simulation de 4 profils montrait que même un joueur occasionnel finissait Maître dès le premier mois, et que tout le monde restait Maître ensuite) :
  1. **🌐 En ligne** : division du mois, 🥉 Bronze → 🥈 Argent → 🥇 Or → 💠 Platine → 💎 Diamant → 👑 Maître. Seuls les combats en ligne la font bouger : victoire +25, défaite −15 (jamais sous le début de sa division). Barres de plus en plus longues : 100 pour passer Argent, 150 Or, 200 Platine, 300 Diamant, 400 Maître ; en Maître, les points continuent (pour classer les Maîtres). Une saison = un mois : le 1er, **tout le monde repart en Bronze**. Les joueurs sont classés par leur score du mois (barres passées + barre en cours).
  2. **🤖 Ordinateur fort** (à vie) : nombre de victoires contre l'ordinateur fort, en jouant soi-même (pas en mode auto) : Carrière, entraînement et tournois.
  3. **🏅 Saison sportive** (à vie) : saisons terminées, puis palier en cours (score = saisons terminées × 10 + palier).
- Chaque classement se regarde pour 🌍 Tous (50 premiers, et « Ta place » si on est plus loin), 🤝 Amis ou 🏳️ Pays. Les joueurs à 0 ne sont pas listés. Tuile « Classement » du menu à partir de la quête 10 du mode histoire. On n'apparaît qu'avec un compte (sinon : explication et bouton « Créer mon compte ») ; ce qu'on fait avant compte quand même.
- Fin de combat en ligne : « 🏆 Division en ligne +25 » (ou −15, ou « 🎉 Division en ligne Or atteinte ! ») sous le verdict.
- Fin de saison : il faut avoir joué au moins un combat en ligne dans le mois. Récompense de la division atteinte, cadre de saison à poser sur une carte, badge à côté du pseudo la saison suivante, et 1 booster rare de plus pour le Top 10 du mois (classement en ligne).
- Récompenses de fin de saison (si on a joué ; boîte à récompenses, au premier lancement de la saison suivante) : Bronze 1 booster classique ; Argent 1 booster rare ; Or 2 rares ; Platine 3 rares ; Diamant 3 rares + 1 carte épique au hasard ; Maître 3 rares + 1 carte légendaire au hasard ; 🏆 Top 10 du classement général : +1 booster rare (vérifié en ligne ; hors ligne, la récompense attend). Plus un **cadre de saison** (« Saison 1 · Or »), gardé pour toujours, à poser sur une carte de son choix (fenêtre de la carte dans la Collection, « Cadre de saison » ; « Aucun » pour l'enlever) : la carte prend la lueur de la division et un ruban avec le nom du cadre (aussi dans la grille de la Collection). Le badge de la division (ou 🏆) s'affiche à côté du pseudo toute la saison suivante.
- Passage au nouveau système (28/11/2026) : novembre 2026 se termine avec l'ancienne division (et les anciens points), récompensée comme avant ; le 1er décembre, tout le monde repart en Bronze.
- Anti-triche (aussi dans les règles de Firebase) : un combat en ligne n'est compté que 60 secondes au moins après le précédent, une victoire contre l'ordinateur fort 20 secondes au moins après la précédente.
- En ligne : Firestore `classements/<mois>/joueurs/<identifiant>` (pseudo, pays, badge, points, combats en ligne du mois ; publiée seulement après un combat en ligne) et `palmares/<identifiant>` (pseudo, pays, badge, victoires contre l'ordinateur fort, score de saison sportive). Les règles de sécurité vérifient : écriture de sa propre ligne avec un vrai compte, au plus +25 et −15 points par combat en ligne de plus, 60 secondes par combat, palmarès qui ne fait que monter (20 secondes par victoire contre l'ordinateur fort).
- Pays : choisi par le joueur (liste de pays avec drapeaux) dans « Mon compte » ou dans l'onglet Pays.
- Tous les chiffres sont dans `REGLES.classement` (fichier de configuration).

### Boutique et Social (29/11/2026, demandes de Corentin)

- **Boutique** (onglet Boutique, `#boutique`) : sa propre page, avec offre et cartes du jour, boosters, buffs, pièces, Champions du Monde et le marchand « Transfert de lutteur ». Pièces et médailles restent visibles en haut pendant le défilement.
- **Social** (`#social`) : seulement ce qui concerne les amis : inviter un ami, transfert entre amis, liste d'amis (bientôt : les clans).
- **Transfert entre amis** : les doubles proposés se trient (puissance, rareté, nation, nombre de doubles), en grille de 3 colonnes comme la Collection ; le bouton « Accepter le transfert » est fixé en bas de l'écran, au-dessus des onglets ; avant l'accord, une page montre les deux cartes et leurs statistiques (« Tu donnes » / « Tu reçois »).
- **Collection** : un buff posé se voit sur la carte (pastille « +x % » en haut à gauche, sous la puissance).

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
- Les combats sans le joueur sont simulés par l'ordinateur (au niveau choisi). Le tournoi en cours est gardé dans le téléphone : on peut le reprendre. Abandonner un combat le perd ; abandonner le tournoi perd l'inscription (les médailles gagnées restent). **Quitter un combat** (30/11/2026, audit B5) : le bouton retour du téléphone, un onglet ou un lien pendant un combat contre l'ordinateur ouvre « Quitter le combat ? » (Continuer le combat / Quitter) ; en tournoi, quitter compte le duel comme perdu ; hors tournoi, rien n'est compté. Le navigateur demande aussi confirmation avant de fermer ou recharger la page (quand il le permet). **Page rechargée en plein duel de tournoi** : le duel compte comme perdu (« interrompu ») au lieu de recommencer à 0-0. Pas de fenêtre pour les parties d'essai des tutoriels courts ni pour les combats en ligne (règles de reprise à part).
- Les gains de fin sont montrés dans un booster (rare au vainqueur, « Récompense » sinon), avec les médailles gagnées pendant les combats.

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
- Quêtes uniques (niveau minimum, récompense) : finir le tutoriel (1, 1 booster) ; posséder 30 cartes différentes (1, 1 booster) ; première étoile (2, 20 $) ; ouvrir Mon Club (3, 1 booster rare) ; premier combat auto (3, 10 $) ; premier ami (4, 1 booster) ; remplir les 5 places de Mon Club (5, 1 booster rare) ; bonus de nation de +10 % (5, 2 boosters) ; une carte de chaque nation (6, 1 booster rare) ; légendaire débloquée par les fragments (7, 50 $) ; 60 cartes différentes (8, 2 boosters rares) ; une carte Champion du Monde (10, 100 $) ; un style de carte (10, 2 boosters rares) ; les 120 cartes (12, 1 Champion du Monde au hasard) ; ajoutées le 26/11/2026 : première action de Champion, c'est-à-dire une carte montée Champion du Monde par fusion (3, 1 booster rare) ; réussir les 4 combos différents, sur plusieurs combats (2, 2 boosters) ; faire monter Cocoach au niveau Champion du Monde (4, 2 boosters rares). Les quêtes uniques sur la collection sont validées dès qu'elles apparaissent si c'est déjà le cas.

### Saisons à répétition et cartes Champion du Monde

- Une saison finie, le joueur peut en commencer une nouvelle (écran Saison, bandeau du menu). La 1re saison se termine aux Jeux Olympiques ; les suivantes aux championnats du monde ; les JO reviennent toutes les 4 saisons (saisons 1, 5, 9…), comme dans la vie réelle.
- Fin de saison : en plus de la récompense du dernier palier, des cartes Champion du Monde, au hasard : 5 exemplaires d'une même carte, ou 5 cartes différentes. Une saison avec les JO donne cette récompense deux fois.
- Le nombre de saisons terminées s'affiche à côté du niveau de compte (« 🏆 2 »).
- Les scènes de la saison reviennent à chaque nouvelle saison ; sans JO, les championnats du monde et la fin de saison ont leurs propres scènes.
- 12 cartes Champion du Monde, une par nation, rareté de base « Champion du Monde » (noms inventés, tous différents de ceux des 120 lutteurs : le 26/11/2026, les Champions du Kazakhstan et d'Azerbaïdjan, qui portaient le nom d'un lutteur de leur nation, deviennent Nurbol Zhanuzakov et Ilkin Mammadzade ; style, actions et récupération de la légendaire de leur nation, avec plus d'endurance et de force). Équilibrage par simulation : environ 65 % de victoires (fourchette 62,5 à 67,5 %), contre environ 60 % pour une légendaire.
  - Verrouillées : jamais dans les boosters, ni dans l'arène, ni chez les adversaires. On les obtient en fin de saison, ou dans la boutique (Social) à 200 $ l'exemplaire, autant de fois qu'on veut.
  - Elles sont déjà au niveau Champion du Monde : leurs doubles servent à gagner des étoiles (actions moins chères) et des styles de carte, par la fusion.
  - Dans la collection, elles ont leur propre groupe : tout en bas tant que le joueur n'en possède aucune ; en haut dès la première (seulement avec les tris « Rareté de base » et « Rareté actuelle » ; tout en bas avec les autres tris), avec seulement les cartes possédées et un bouton « Voir plus » pour afficher celles à gagner (comme les autres groupes). Le compte « x/120 cartes » ne les inclut pas.
- Collection : cartes affichées en miniature (3 par ligne sur téléphone) ; dans chaque groupe, seules les cartes possédées sont affichées ; les cartes à gagner sont cachées derrière un bouton « Voir plus (N à gagner) », puis « Voir moins » pour les replier (sauf le groupe « À gagner » du tri par fusions). Une carte à gagner (grisée, avec un cadenas) s'ouvre d'un clic (28/11/2026) : la carte entière en grisé (statistiques et actions) et « Où l'obtenir » (boosters selon la rareté, fragments de légende pour une légendaire, fin de saison ou boutique de Mon Club pour un Champion du Monde), pour que le joueur se fixe un objectif. Le combat rapide contre l'ordinateur reste ouvert dès le début (seul le combat auto attend le niveau 3).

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

- Easter egg : la carte **Cocoach**, Champion du Monde de naissance (style du rival : technicien des feintes et des ceintures, Europe ; endurance 59 (60 avant les rééquilibrages du 28/11/2026), force 175, récupération 44 % ; action de Champion : Changement de niveau). Différente du rival de la durée infinie et du lutteur de test.
- **Première médaille d'or aux JO** : la carte, avec **4 étoiles** posées au hasard sur 4 actions différentes (−1 au coût de chacune), tirées une fois pour toutes.
- **Chaque médaille d'or aux JO suivants** : un exemplaire de plus, qui sert de double pour la fusion (étoiles et styles de carte, règles habituelles : 2 doubles par étoile, 3 étoiles au plus par action).
- Jamais dans les boosters, l'arène, la boutique, les fins de saison ni les quêtes. Jouable partout ; visible dans la collection (groupe Champions du Monde) une fois gagnée.
- Équilibrage (simulation du 27/11/2026, sans ses étoiles) : 65,8 % de victoires, dans la fourchette des Champions du Monde (62,5 à 67,5 %) ; remesuré après la règle de priorité du combo et le rééquilibrage de l'étape 6 : 65,1 %.

### Carte secrète de Darius (27/11/2026)

- Easter egg : la carte **Darius Westrell**, Champion du Monde de naissance (style « Lutteur de pression, très physique », actions de la légendaire des USA, action de Champion : Tour de hanche ; endurance 70, force 165).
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

Chaque joueur crée **son propre lutteur** au début du jeu, guidé par Darius (écran « Ton lutteur », juste après le choix du pseudo).
- **Apparence** : au choix parmi les 48 cartes communes illustrées. Les niveaux gagnés par fusion gardent les illustrations de cette carte.
- **Chiffres et style** : ceux de la commune choisie (endurance, force, récupération, famille spéciale). Rareté de départ : Commune.
- **Nom** : le pseudo du coach (il suit les changements de pseudo). **Nation** : au choix parmi les 12 (noms locaux des actions, bonus de nation des tournois par équipe).
- **Statistiques** : celles de la commune choisie. **La carte Personnage est volontairement plus forte que les autres** (Corentin, 30/11/2026) : le joueur s'y attache, l'améliore et la joue en ligne ; en guerre de clan, l'ordinateur adverse reçoit un buff temporaire pour compenser (voir « Guerre de la semaine »). La baisse de 5 % de la 0.50.0 est abandonnée (`malusStats` = 0).
- **Actions** : 3 au choix parmi les **15 actions ordinaires** (jamais les 5 actions de Champion du Monde : avec elles il gagnait 92 % de ses combats), dont au moins une de la famille de l'action spéciale ; les actions de sa carte d'origine sont signalées « de sa carte », sans obligation (`actionsDeLaCarte` = 0 ; la règle « au moins 2 » de la 0.50.0 est abandonnée). Les actions débloquées par fusion se choisissent aussi parmi les 15 actions ordinaires. Un personnage qui avait des actions de Champion est remis en règle au chargement (ses autres choix gardés, complétés par les actions de sa carte), sa progression gardée.
- Tant qu'il n'a pas ses 4 actions, le personnage n'est pas encore dans la collection (il ne peut pas combattre). Ensuite, il a sa section « Mon lutteur » en haut de la Collection et se règle comme les autres cartes.
- Jamais dans les boosters, les échanges, le marchand ni les fragments.
- **En ligne** (29/11/2026) : jouable dans tous les combats en ligne (collection et cartes de base). Sa « fiche » (commune d'origine, nation, nom, 4 actions, actions débloquées) part avec le choix du lutteur ; l'autre téléphone la vérifie (commune existante, actions valides, pas plus d'actions débloquées que son niveau ; chiffres toujours ceux de la commune) et la reconstruit sous l'identifiant `personnage-ami`, avec son illustration. Les deux joueurs peuvent jouer chacun leur personnage.
- Anciens joueurs : Darius propose la création à l'ouverture du jeu (bouton « Plus tard », reproposé à l'ouverture suivante). Leur tutoriel est considéré comme fini s'ils ont déjà une trace de jeu (victoire, mode histoire commencé, bonus ou quête du tutoriel) : ils choisissent donc directement 4 actions.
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
- Cases obligatoires : « C'est moi sur la photo, et j'accepte qu'elle soit vue par les autres joueurs » ; « J'ai 15 ans ou plus », sinon « Un de mes parents est d'accord ».
- La photo part **en attente** dans Firebase (`photos/<joueur>`). Elle n'est visible que par son propriétaire et les administrateurs ; seul un administrateur peut la passer « acceptée » ou « refusée » (étape 2). Un envoi par minute au plus ; un nouvel envoi remplace le précédent et repart en attente.
- Le bloc « Ma photo » affiche l'état : pas de photo, en vérification, acceptée, pas retenue. Bouton « Retirer ma photo » : la photo est effacée de Firebase.
- **Ordre des photos** (0.58.5, 30/11/2026, demande de Corentin) : la **1re photo** est la photo de profil (présentation : petits cadres, face-à-face, listes, clan) ; la **2e** (facultative) est la photo de la carte. Avec une seule photo, elle sert pour les deux. (Avant : la 1re allait sur la carte.)
- **Filtre « style carte »** (0.58.3, 30/11/2026, choix de Corentin : toujours appliqué) : avant l'envoi, chaque photo prend le style dessiné du jeu (`src/page/photos-style.ts`, réglages `REGLES.photos.style`) : couleurs plus vives et contrastées ; aplats (la luminosité est ramenée à quelques paliers, les couleurs gardent leurs proportions) ; traits d'encre sur les contours ; lumière d'arène (bords assombris, centre un peu chaud). L'aperçu montre la photo stylisée avant l'envoi, et c'est elle que Corentin vérifie. Les photos envoyées avant ce filtre ne changent pas. **Seulement les cartes Personnage** (précision de Corentin, 30/11/2026 ; on verra après le lancement officiel pour les autres cartes) : en plus des photos, l'illustration choisie à la création et celles de ses raretés suivantes prennent le même filtre, sur ma carte, celle de l'adversaire en ligne et les lutteurs de clan, et sur l'aperçu de la création (`src/page/style-carte-affichage.ts` ; gardée pour la partie). **Préparée à l'avance** (0.58.4, demande de Corentin) : toutes les illustrations de ma carte (chaque rareté, présentation, visage) sont stylisées une par une pendant l'écran de chargement du lancement, et celles d'un adversaire dès que sa carte est connue (avant le combat) ; elles s'affichent donc directement au style dessiné. Si une image n'est pas encore prête, elle s'affiche normale puis est remplacée. La carte commune d'origine et toutes les autres cartes gardent leur illustration ; une photo acceptée n'est pas retraitée.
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
  1. ★ Premier combat : gagner un combat en Carrière : 1 booster.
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
- Le marchand et les échanges comparent la rareté de départ.
- Étoiles (une fois Champion du Monde) : chaque fusion de 2 doubles (3 exemplaires) donne une étoile (5 doubles avant le 28/11/2026), qui baisse de 1 le coût d'une action choisie (coût minimum 1). 3 étoiles maximum par action ; on peut continuer jusqu'à ce que toutes les actions débloquées aient 3 étoiles.
- Styles de carte : un Champion du Monde débloque un nouveau style de carte à chaque quart des étoiles possibles (8 actions × 3 = 24 étoiles, soit un style toutes les 6 étoiles), jusqu'à 4 quand toutes les étoiles sont obtenues : Or massif, Nuit étoilée, Couleurs de la nation, Panthéon. Le dernier style débloqué s'affiche ; le joueur peut revenir à n'importe quel style débloqué (ou au cadre classique) depuis la Collection.
- Dans le code, le « grade » est le nombre de niveaux gagnés + 1 (grade 1 = rareté de départ). Une ancienne sauvegarde qui dépasse le maximum est ramenée au maximum.

### Langue

- Le jeu est entièrement en français, noms des actions compris (les mêmes pour toutes les nations ; les anciens noms locaux, comme « Double Leg Takedown », sont retirés).
- Plus tard : un choix de langue sur l'écran d'accueil traduira tout le jeu (noms des actions et descriptions des lutteurs compris ; les noms des lutteurs restent tels quels). On commencera par le français et l'anglais, puis les langues des nations, une par une, avec relecture par quelqu'un qui parle la langue.

### Style graphique

- **Refonte visuelle v1, « Finale olympique en prime time »** (décidée le 28/11/2026, intégrée en 7 étapes ; référence : `direction-artistique/refonte-v1/`, images dans `public/ui/`). Seul l'affichage change : règles, chiffres et tests du moteur restent intacts.
  - Étape 1, les fondations (version 0.34.0) :
    - **Style commun :** fond nuit d'arène (#061127) ; titres Roboto Condensed très gras avec contour sombre ; boutons en volume (jaune = action principale, bleu = secondaire, vert = achat, gris = indisponible ; tranche foncée, le bouton s'enfonce au toucher) ; panneaux sombres bordés ; rubans (bandeaux à bouts découpés).
    - **Barre du haut :** médailles et pièces, avec leurs icônes.
    - **Barre d'onglets du bas :** Boutique, Collection, Combat (au centre, agrandi : l'accueil), Club, Social, avec les icônes de `public/ui/icones/`. Elle s'affiche sur l'accueil et les écrans de rubrique, jamais pendant un combat, en fin de combat, au choix du lutteur ni sur les écrans de départ. Un onglet pas encore ouvert par le mode histoire porte un cadenas et dit à quelle quête il s'ouvre. L'onglet Boutique ouvre la boutique de Social (en attendant l'étape 5). Les scènes de dialogue, les fenêtres, la révélation des boosters et la bulle d'annonce passent au-dessus de la barre (correction 0.37.3 : elle cachait les boutons « Suite / Passer » de la première scène et bloquait les nouveaux joueurs) ; les photos automatiques signalent désormais tout bouton de fenêtre recouvert.
    - **Icônes :** les emojis d'interface (cadenas, cadeau, éclair, coupe, cloche, pièce, médaille) sont remplacés par les icônes du jeu.
  - Étapes 2 à 7 (version 0.35.0, branche `refonte-visuelle`, journal : `direction-artistique/refonte-v1/JOURNAL.md`) :
    - **La carte** : face peinte (cadre de rareté de `public/ui/cadres/`, illustration dans la fenêtre, nom, médaillon de puissance ⚡, nation, style, 3 stats, 4 actions de la couleur de leur famille, étiquette de rareté), version mini (nom, puissance, nation, rareté), reflet en boucle dès Rare, holographique pour le Champion du Monde, inclinaison 3D au toucher (sauf « réduire les animations »). La fiche détaillée (coûts, effets, étoiles, déblocages, action spéciale) s'ouvre en touchant la carte.
    - **L'accueil « lobby »** : fond d'arène, barre du haut (niveau de compte, médailles, pièces), bannière du joueur (vers le profil), boutons ronds (quêtes du jour, récompense du jour, mode histoire, saison), carte vedette (la plus puissante) avec halo, ticket du mode en cours (Carrière), gros bouton LUTTER (écran Combat) entre Équipe (Mon Club) et Tournois.
    - **Combat engagé et chronomètres** (0.64.0, 01/12/2026, demandes de Corentin) : « Combat classé » est affiché au-dessus de « Trouver un adversaire ». Une fois le combat lancé (adversaire trouvé ou ordinateur à la place, ami présent dans la salle, ou bouton « Combattre » en solo : Carrière, Entraînement, Défi), le joueur a **30 s** (`REGLES.chrono.choixCarte`) pour choisir sa carte, avec un chronomètre fixe légèrement transparent ; à zéro, c'est la **dernière carte jouée dans ce mode** (classé, amis, carrière, entraînement, défi), sinon une au hasard. Pendant ce choix, plus de barre d'onglets ni de flèche retour, le bouton retour du téléphone et « Régler les actions » laissent sur le choix (corrige le retour à la salle après avoir réglé une carte contre l'ordinateur) ; seul **« Abandonner le combat »** fait sortir. En combat, **10 s** par action (`REGLES.chrono.action`, **20 s** pour une séquence en Enchaînement) ; à zéro, l'action est choisie comme le ferait l'ordinateur (niveau normal). Pas de chronomètre pendant les tutoriels et les parties d'essai. Points de classement : contre un joueur, victoire +25, **défaite −4, abandon −7** ; contre l'ordinateur (personne trouvé), victoire +12, défaite −7, **abandon −10**. **Seuls les combats classés** (« Trouver un adversaire », y compris l'ordinateur quand personne n'est trouvé) font gagner ou perdre des points de classement ; les salles entre amis (avec un code) ne comptent plus (choix de Corentin, 01/12/2026). Un combat classé repris après un rechargement de la page reste classé. En ligne, abandonner pendant le choix des cartes : la carte par défaut est choisie et le combat s'arrête (perdu par abandon) dès que l'adversaire a choisi la sienne. **Joueur parti en plein combat en ligne** (0.65.0, 01/12/2026) : si un joueur n'a pas joué son tour 20 s après le début du tour (10 s de chronomètre + 10 s de marge ; application fermée ou en arrière-plan), le téléphone de l'autre joue à sa place, comme l'ordinateur de niveau normal (pile ou face compris) ; aux tours suivants, s'il est toujours absent, à la fin du temps du tour (10 s, 20 s pour une séquence). Le choix est calculé à partir du numéro du combat, du tour et du joueur : le même sur les deux téléphones, et le joueur qui revient vérifie chaque tour joué à sa place (un tour falsifié est signalé « désaccord »). Les tours joués à sa place sont publiés dans la présence (`rmp`) et comptent même s'il a joué en retard. À son retour, « En attente de synchronisation… » (affiché 1,5 s, 0.65.4 : avant, il était aussitôt remplacé), puis il reprend directement au tour en cours. Essai réel à deux navigateurs le 01/12/2026 (relais local) : l'hôte continue, l'invité reprend au tour en cours avec le même journal. S'il ne revient pas, le jeu joue jusqu'à la fin du combat (plus de « victoire par forfait » à 2 minutes). Combat classé : un joueur remplacé au moins une fois qui gagne ne reçoit que la moitié des points de victoire (12 au lieu de 25) ; défaite normale.
    - **Retouches 0.65.1** (02/12/2026, retours de Corentin) : (1) le chronomètre d'action **ne s'arrête plus** pendant la Vision de jeu ni pendant le pile ou face : il gagne `REGLES.chrono.fenetre` secondes (5) une fois par fenêtre et par tour ; à zéro, l'action en cours est gardée (Vision de jeu) ou une face est annoncée au hasard (pile ou face) ; en solo et en ligne, pas pendant les tutoriels ni les parties d'essai ; (2) écran Combat (bouton LUTTER de l'accueil), section En ligne : bouton **« Combat classé »** (lance directement la recherche d'un adversaire) au-dessus de « Combat entre amis » ; (3) **Carrière** : la page montre la nation, ses 5 adversaires (les suivants restent cachés « ? ») et l'adversaire, sans les cartes du joueur ; « Combattre » ouvre l'écran à part **« Choisis ta carte »** (contre qui, chronomètre de 30 s, filtres, cartes, « Abandonner le combat »).
    - **Accueil verrouillé** (30/11/2026, demande de Corentin) : l'accueil tient exactement entre le haut de l'écran et la barre d'onglets, sans défilement ni effet élastique ; boutons ronds, carte vedette et boutons du bas suivent la hauteur du téléphone (sur les écrans de moins de 640 px de haut, les boutons ronds n'ont plus de légende). Les messages qui étaient sous l'image passent dans un seul bandeau en bas de l'accueil, le plus important seulement : combat entre amis à reprendre, progression non chargée, récompenses à ouvrir, proposition de compte, « Déjà un compte ? ».
    - **« ! » des quêtes du jour** (30/11/2026, demande de Corentin) : il s'affiche seulement quand il y a du nouveau (une quête vient d'être réussie, ou les quêtes du jour viennent d'être renouvelées) et disparaît à l'ouverture de l'écran des quêtes ; une quête simplement en cours ne le déclenche pas.
    - **Accueil, 0.35.1 (29/11/2026)** : toucher le niveau de compte affiche une bulle « encore N médailles pour le niveau suivant » (plus le profil) ; toucher le pseudo ouvre le profil. Boutons ronds : à gauche Quêtes, Cadeau (récupère directement la récompense du jour), Classement (division en cours ; cadenas avant la quête qui l'ouvre) et Créateur (créateur soutenu, vers « Challenge ton Créateur ») ; à droite Histoire, Carrière, Saison. L'ancien menu sous l'accueil (calendrier, quêtes, tuiles) est retiré : il ne reste que « Reprendre le combat entre amis », un bouton « récompenses à ouvrir » quand il y en a, les invitations ponctuelles (créer un compte, donner son avis), la version et « Plus ». Le bouton « Mon compte · sauvegardé / non sauvegardé » est dans le profil, sous le pseudo.
    - **Identité visuelle, 0.37.0 (29/11/2026)** : logo (écusson rouge et or, deux lutteurs en clinch ; depuis la 0.37.1, « WRESTLING / BATTLE CARD » écrit en toutes lettres à la place du sigle « WBC », déjà marque du World Boxing Council) pour l'icône de l'appli (iPhone, Android avec une version à marge de sécurité, onglet du navigateur) ; titre « Wrestling Battle Card » en lettres pochoir (image `public/ui/titre.webp`) ; écran de chargement à chaque ouverture : une des deux illustrations de Quentin célébrant sa victoire (maillot bleu ou rouge, tirée au hasard ; depuis la 0.37.2, le maillot bleu porte « WRESTLING » au lieu de « WBC » et l'adversaire au sol est en rouge), titre en haut, barre de chargement en bas ; depuis la 0.37.2, volontairement plus long pour donner envie (4 s à l'ouverture), aussi 3 s juste avant chaque combat lancé contre l'ordinateur ou en ligne (pas le tutoriel ni les parties d'essai), au lancement d'un tournoi après l'inscription (individuel, par équipe, saison), et pendant toute la recherche d'un adversaire en ligne (compte à rebours, bouton « Annuler ») ; les illustrations y défilent en fondu toutes les 5 s. Durées dans `config.ts` (`chargement`) ; **phrases de chargement** (1er/12/2026, demande de Corentin, 40 phrases validées) : au-dessus de la barre (ouverture, avant un combat, recherche d'adversaire), une phrase courte (conseils de combat, astuces, anecdotes de lutte, message de la bêta : merci et « signale tout problème dans le jeu ou sur nos réseaux »), changée en fondu toutes les 5 s ; tirée au hasard et **jamais deux fois la même** tant que tout le registre n'a pas été vu (tour retenu sur le téléphone, puis nouveau tour mélangé) ; du **1er au 24 décembre** (heure de Paris) les 6 phrases de la bêta, **à partir du 25 décembre** remplacées par 6 phrases d'annonce de la version officielle ; textes dans `src/page/phrases-chargement.ts`, dates et rythme dans `config.ts` (`phrasesChargement`) ; image de partage du lien (`public/partage-3.jpg`, 1200 × 630) : logo et trois cartes peintes (Épique, Champion du Monde, Légendaire).
    - **Le combat** : tapis vu de dessus, tableau de marque façon télé, cartes face à face avec VS, actions en cartes de couleur (gemme bleue du coût), bandeau télé « +2 · ACTION » avec l'arbitre peint pour les points ordinaires, touche manga pour les gros moments. **Fin de combat** : ruban (VICTOIRE PAR TOMBÉ, VICTOIRE AUX POINTS, DÉFAITE), carte du vainqueur et arbitre qui lève le bras de sa couleur.
    - **Collection, boosters, boutique** : barre de fusion sous chaque carte (« Fusion ! » en vert), sachets peints, chances d'obtention calculées depuis la configuration, ouverture carte par carte (retournement, halo de la rareté, « LÉGENDAIRE ! », pile de dos de carte), section Pièces « bientôt ». Prix inchangés.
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
| Attaque contre feinte | L'attaque l'emporte. Même si l'attaque rate, la feinte est dissipée : aucun effet (ni bonus, ni Vision de jeu, ni effet de matraquage ou d'action spéciale) et elle compte comme ratée pour le combo |
| Défense contre attaque | La défense l'emporte |
| Contre contre défense | Le contre l'emporte |
| Feinte contre contre | La feinte l'emporte |
| Feinte contre défense | La feinte l'emporte : le défenseur perd 10 % de son endurance totale et le feinteur a 2 chances sur 3 de gagner la Vision de jeu |
| Contre contre attaque | Depuis le 25/11/2026 (soir) : seule la précision compte. Un contre qui passe son tirage de précision prend l'attaque, renvoie ses points et l'attaquant subit un déséquilibre ; un contre raté laisse passer l'attaque. (Avant : il fallait plus d'endurance ou plus de force que l'attaquant.) Exceptions : actions spéciales (voir Action spéciale), Changement de niveau (attaque incontrable), Sortie de zone (prise 1 fois sur 2), Relance (moitié des points) |
| Même famille | Le lutteur **plus frais** (au moins 2 fois plus d'endurance que l'autre ; badge « 💨 Plus frais » sur sa barre depuis le 28/11/2026) gagne, sinon personne ne marque. Deux défenses : rien ne se passe, jamais (28/11/2026), pas d'annonce. Depuis le 26/11/2026 : l'action qui termine un combo (Passage dans le dos, Contre-temps, Enchaînement aux jambes, Esquive et contre) et l'attaque spéciale sont prioritaires et ne sont pas bloquées par la même famille (elles gardent leur tirage de précision). Si les deux lutteurs ont une priorité, celui qui a la meilleure chance de réussite du tour l'emporte, puis le plus fort ; à égalité, la règle habituelle |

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
- Esquive : ne fait pas récupérer d'endurance ; une attaque esquivée donne la Vision de jeu 1 fois sur 2.
- Sprawl : 2 points, 4 sur une Double jambe.
- Relance : face à une défense, 2 points ; face à une attaque, ne renvoie que la moitié des points (arrondie au-dessus). La Relance spéciale renvoie tout.
- Défense : inchangée (bloque et fait récupérer).

Nouvelles actions (actions de Champion) : chaque carte en a une, débloquée au niveau Champion du Monde (de naissance, ou par fusion), en plus de ses 8 actions, au coût normal de l'action. Le lutteur de test Cocoach a toutes les actions :

| Action | Famille | Coût | Points | Effet |
| --- | --- | --- | --- | --- |
| Bras tiré | Attaque | 4 | 2 | L'attaque du tour suivant coûte 2 de moins |
| Sortie de zone | Attaque | 3 | 1 | Un contre (non spécial) ne la prend qu'une fois sur 2 |
| Tour de hanche | Attaque | 6 | 4 | Ne rate jamais avec plus de force que l'adversaire |
| Cravate | Contre | 6 | Renvoi | Sur une attaque aux jambes (simple ou double), 5 d'endurance en plus pour l'attaquant |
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

### Avantages

- **Vision de jeu** (appelée « initiative » avant le 29/11/2026) : réservée au lutteur qui a feinté. Après une feinte réussie sur une défense, 2 chances sur 3 d'obtenir la Vision de jeu au tour suivant : le joueur voit 2 actions de l'adversaire, dont celle qu'il a choisie, et peut changer son action ou non.
- **Déséquilibre** : face à un contre réussi, l'attaquant perd 5, 10 ou 15 % de son endurance selon que son attaque valait 2 points, 4 points, ou 5 points et plus.
- **Combo** : trois actions réussies dont deux attaques permettent de tenter un tombé. Réussite : 3 chances sur 5 avec plus d'endurance, 2 sur 5 à égalité, 1 sur 5 avec moins. Si la tentative réussit, le lutteur menacé annonce pile ou face : s'il devine juste, il s'en sort.
- **Récupération** : une défense réussie (sauf l'Esquive) rend 5 % d'endurance sous la moitié de la barre, 10 % au-dessus.
- **Pression** : trois tours d'affilée sans attaque ni contre donnent 1 point de pénalité à l'adversaire.

### Action spéciale

- Affichage en combat : pas de bouton à part. Quand l'action spéciale est disponible, l'action de la famille spéciale brille en orange avec une ★ ; en la touchant, une bulle demande « Activer l'action spéciale ? » (version spéciale, avec son effet et son coût, ou version normale, ou annuler). Cela laisse plus de place à l'écran pour le combat.
- Tout se passe au même tour. Une action spéciale réussit comme une action normale (tirage de précision, puis duel des familles), avec les exceptions ci-dessous.
- **Attaque spéciale** : si elle passe, tentative de tombé (mêmes chances que le combo). Si le lutteur a plus de force que l'adversaire, elle peut percer une défense ou un contre (sauf défense ou contre spéciale) et les faire échouer ; chance de percée = 1 − force de l'adversaire ÷ force de l'attaquant (250 contre 150 : 40 %).
- **Contre spécial** : face à une attaque ou une feinte, il gagne toujours, renvoie tous les points de l'attaque (même sans avantage d'endurance ou de force) et tente le tombé. Face à une défense, il agit comme un contre normal, sans tombé.
- **Défense spéciale** : si elle passe, elle renverse la situation et rapporte 4 points (2 × 2).
- **Feinte spéciale** : si elle passe, l'adversaire glisse et elle rapporte 2 points immédiatement ; au tour suivant, +4 points d'enchaînement si l'attaque ou le contre du lutteur réussit (même un contre sur une défense).
- Disponible à partir du 2e tour, avec 3 tours de recharge entre deux utilisations.
- Coût en 1re période : 1,5 fois l'endurance de l'action de base jusqu'au 4e tour, 2 fois ensuite.
- Coût en 2e période : 1,5 fois si l'endurance dépasse 75 %, sinon 2 fois.
- 3e période : disponible seulement les 5 premiers tours, pour 2 fois l'endurance.
- Une action spéciale réussie réduit de 0,5 fois le coût de la suivante (non cumulable). Un contre spécial face à une défense ne compte pas comme réussi.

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
| Grande projection, german suplex | Attaque | 8 | 5 |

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

### Arène par nation

- L'ordinateur représente une nation à la fois, dans cet ordre (de la plus abordable à la plus forte) : Afrique, Ouzbékistan, Kirghizistan, Iran, Géorgie, Turquie, Europe, USA, Russie, Azerbaïdjan, Kazakhstan, Japon (champ `ordreArene` de NATIONS).
- 5 adversaires par nation, de plus en plus forts : la commune la plus faible, la commune la plus forte, la meilleure rare, la meilleure épique, puis la légendaire en boss. Ordinateur facile pour les 2 premiers, normal pour les 3e et 4e, fort pour le boss.
- Le joueur choisit son lutteur à chaque combat. Après une défaite, il réaffronte le même adversaire, sans recommencer la nation. La progression est sauvegardée.
- +1 médaille par victoire. Nation battue : 2 ou 3 boosters (au hasard), 1 booster épique (depuis le 28/11/2026), 3 médailles, et 1 chance sur 3 de gagner la carte du boss. Le booster de consolation (toutes les 2 défaites d'affilée) est gardé.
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
- Connexion (depuis le 26/11/2026, étape 6) : Firebase (Realtime Database, projet `wrestling-battle-card`, en Europe). Chaque téléphone se connecte de façon anonyme (identifiant tiré au hasard, sans nom ni e-mail) et écrit son état dans `salles/<code>/<identifiant>` ; il reçoit en direct l'état de l'ami. Les règles de sécurité (`firebase/database.rules.json`) : chacun n'écrit que sa place, avec l'heure du serveur, 30 000 caractères au plus ; une salle ne se lit qu'en connaissant son code ; la liste des salles est fermée. En quittant, chacun efface sa place ; un état sans signe de vie depuis 90 secondes est ignoré.
- Secours : si Firebase ne répond pas en 8 secondes, ou si l'ami n'apparaît pas sur Firebase en 20 secondes, le jeu ouvre aussi les anciens relais publics gratuits (MQTT) et publie des deux côtés. Les relais publics ne sont pas privés : n'importe qui connaissant le code peut lire les échanges d'une salle (pas de donnée personnelle échangée).
- Les échanges de lutteurs entre amis (Social) passent par les mêmes salles.
- Correction du 26/11/2026 (essai réel téléphone + ordinateur) : le message « vos deux téléphones ne calculent pas la même chose » apparaissait à tort, car chaque joueur publie son tour puis, juste après, son contrôle ; entre les deux, l'autre téléphone comparait le contrôle du tour d'avant. Le contrôle porte maintenant le numéro du tour, et seuls deux contrôles du même tour sont comparés. Un vrai désaccord (triche) reste affiché jusqu'à la fin du combat. Les envois à Firebase partent un par un, dans l'ordre. Fin d'un combat rapide entre amis : le score s'affiche (« 10 à 8 »), au lieu de « 0 périodes à 0 ».
- En créant la salle, l'hôte choisit le mode : « Cartes de base » (toutes les cartes, sans fusion, sans booster) ou « Avec nos collections » (chacun ses cartes et leurs niveaux, 2 boosters par victoire). Chacun utilise son deck personnalisé s'il en a un. Le pseudo de coach de chacun s'affiche chez l'autre.
- Chaque tour : chacun choisit en secret et n'envoie d'abord qu'une empreinte de son choix ; les choix sont dévoilés quand les deux ont joué, ce qui empêche de changer d'avis après avoir vu l'action de l'autre.
- Vision de jeu : le téléphone du joueur qui ne l'a pas montre 2 actions possibles (dont la vraie) ; celui qui a la Vision de jeu garde ou change son action. Pile ou face : le lutteur menacé annonce sur son téléphone.
- Les deux téléphones calculent le combat avec le même moteur et le même numéro de combat : ils obtiennent le même résultat, vérifié à chaque tour.
- Reprise : chaque téléphone garde son historique ; après un rechargement, le combat reprend où il en était. Si l'ami part plus de 2 minutes, on peut arrêter le combat (victoire par forfait). Abandon et revanche possibles.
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
  - Déconnexion : la collection reste sur le téléphone, qui redevient anonyme.
  - **Connexion plus sûre** (0.37.4, 29/11/2026) :
    - Guide « Un souci pour te connecter avec Google ? » sous le bouton Google : sur iPhone, Google propose parfois une clé d'accès qui échoue (« Cette clé d'accès ne peut pas encore être utilisée ») et « Réessayer » mène à une page « 400 » ; il faut choisir « Essayer une autre méthode » et le mot de passe du compte Google (vécu par Corentin, appli installée sur l'écran d'accueil).
    - Sans compte connecté : « ☁ Déjà un compte ? Récupérer ma progression » sous l'accueil et « J'ai déjà un compte : récupérer ma progression » dans le profil (connexion seule, la collection du compte revient ; si le téléphone a aussi une collection, le joueur choisit).
    - Compte connecté mais collection en ligne non chargée (pas de réseau, session expirée) : message et bouton « Recharger ma progression » sur l'accueil, dans le profil et dans « Mon compte ».
    - « Changer de compte » (profil et « Mon compte ») : la collection est d'abord enregistrée sur le compte actuel (sinon rien ne change), puis le joueur se connecte à l'autre compte, dont la collection est reprise sans question ; un compte sans collection repart d'une collection neuve (choix du pseudo). Sans compte, un avertissement dit que la collection du téléphone sera remplacée et propose d'abord d'en créer un.
    - Compte Google : « Ajouter un mot de passe » envoie l'e-mail « choisir un mot de passe » de Firebase, pour pouvoir aussi se connecter avec e-mail et mot de passe.
  - **Âge** (0.37.2, 29/11/2026) : pour créer un compte (e-mail ou Google, onglet « Créer un compte »), une case « J'ai 15 ans ou plus, ou un de mes parents est d'accord pour que je crée ce compte » doit être cochée ; sinon un message l'explique. Pas de case pour se connecter à un compte existant.
  - **Sauvegarde abîmée** (0.37.2) : si la collection du téléphone ne peut pas être relue, le jeu repart d'une collection neuve mais garde une copie de l'ancienne (`wbc-collection-secours`) et prévient le joueur sur l'accueil (avec un compte : la collection en ligne est reprise, une collection neuve ne l'écrase jamais). Tant que la collection est neuve, chaque lancement réessaie de relire la copie : si une version corrigée y arrive, la collection revient (« Ta collection est de retour ! »).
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
- **Événements cadeau (0.62.0, 01/12/2026, demande de Corentin)** : pendant une durée choisie (24 h par défaut, de 1 à 168 h), tout joueur **connecté à son compte** qui ouvre le jeu reçoit un cadeau, **une seule fois par événement** (crédit `evt-<événement>` du portefeuille en ligne : le serveur refuse le même identifiant deux fois). 11 cadeaux, comme les publications des réseaux : booster classique, rare ou épique ; buff +1, +2 ou +5 % (rangé dans l'inventaire des buffs) ; carte légendaire au hasard ; carte Champion du Monde au hasard (si possible une que le joueur n'a pas) ; des pièces (500 par défaut) ; des jours de Pass Lutteur (3 par défaut) ; **pack mystère** = 1 booster épique + 1 buff +5 % + une **carte spéciale choisie par l'administrateur** à chaque événement (toute carte du jeu, Darius et Cocoach compris ; choix de Corentin). Les boosters et cartes vont dans la boîte à récompenses (« Événement : <titre> »). **Accueil** (0.62.1, demande de Corentin) : bannière compacte **sous le profil du joueur**, affichée **tout le long de l'événement** (image `public/ui/evenements/evenement-<cadeau>.webp`, titre, temps restant, cadeau), les ronds de côté resserrés pour que rien ne se touche ; à droite, le **statut du cadeau** : « Connecte-toi pour l'avoir » (sans compte, ouvre la connexion), « ⏳ Chargement… » (demandé au serveur, pas encore arrivé), « 🎁 À récupérer » (dans la boîte à récompenses, mène à « Récompenses à ouvrir »), « ✓ Déjà récupéré » (ouvert, ou pièces et jours de pass ajoutés directement). Dans « Récompenses à ouvrir », le cadeau d'un événement s'affiche avec la **bannière de son événement** (source « Événement cadeau »). **Administrateur** : bloc « Événement cadeau » du profil (cadeau, titre, durée, quantité, carte du pack), liste des événements en cours avec « Arrêter ». **Technique** : Firestore `evenements/<id>` lisible par tous, écrit seulement par le serveur ; fonctions `evenement` (administrateur, double vérification) et `reclamer` (compte non anonyme) ; règles dans `functions/src/evenements-regles.ts`.
- **Calendrier de l'Avent (0.63.0, 01/12/2026, demande de Corentin)** : 24 événements cadeau **programmés dans le code** (`CALENDRIER_AVENT`, `functions/src/evenements-regles.ts`), synchronisés avec les 24 publications « Avent · Cadeau du jour » des réseaux. Chaque jour du 1er au 24 décembre 2026, ouverture à **6 h heure de Paris** (1 h à Saint-Barth ; corrigé par Corentin le 01/12), durée 24 h, identifiants `avent-2026-12-JJ-n`. **Jours spéciaux** 5, 12, 19 et 24 : plusieurs événements le même jour (un par cadeau). Pièces : 100 ou 250 par jour, **500 seulement le 24**, 2 500 au total (choix de Corentin). Le 24 : pack mystère avec la carte **Cocoach** (4 étoiles), carte Champion du Monde et 500 pièces. Aucun réglage à faire par l'administrateur ; « Arrêter » fonctionne aussi sur un jour programmé. Quand plusieurs cadeaux sont actifs, la bannière de l'accueil affiche « N cadeaux offerts » avec un statut commun.
- **Étape 8b, paiement par carte (0.40.0, 29/11/2026)** : Stripe Checkout (carte, Apple Pay, Google Pay ; le jeu ne voit jamais la carte). Paquets de pièces (choix de Corentin, 100 pièces = 1 €, bonus sur les gros paquets) : 100 pièces 0,99 € · 550 pièces 4,99 € (+10 %) · 1 200 pièces 9,99 € (+20 %) · 2 600 pièces 19,99 € (+30 %) ; Pass Lutteur 4,99 €, valable jusqu'à la fin de la saison (minuit, heure de Paris, le 1er du mois suivant). **Les prix sont décidés par le serveur** (`functions/src/regles.ts`, `PRODUITS`, repris dans `config.ts` pour l'affichage). Compte obligatoire pour acheter (sinon proposition d'en créer un). Fenêtre d'achat avec deux cases obligatoires : livraison immédiate et renonciation au droit de rétractation (contenu numérique, art. L221-28 13°), et « 18 ans ou accord d'un parent ». Le serveur prépare la page de paiement (`creerPaiement`) ; Stripe confirme au serveur (`stripeWebhook`, message signé), qui note le paiement (`paiements/<session>`, une seule fois) et crédite le portefeuille ; retour au jeu `?paiement=ok` (le portefeuille est relu plusieurs fois) ou `?paiement=annule`. Boutique : rubrique « Pièces » avec les 4 paquets ; pass : bouton « Acheter · 4,99 € ». Écran `#legal` (« Plus » et fenêtre d'achat) : mentions légales et conditions générales de vente, avec des informations à compléter par Corentin (SIRET, adresse, TVA, médiateur) avant les vrais paiements. Mode test de Stripe d'abord ; réglages dans `firebase/LISEZ-MOI.md`.
- **Achat test réussi et fenêtre d'achat (0.48.2, 30/11/2026)** : paiement test Stripe validé par Corentin (pièces reçues). Après un achat en euros, quand le serveur l'a crédité, fenêtre « ACHAT RÉUSSI ! » : icône du produit qui rayonne, pluie de pièces, compteur qui défile de l'ancien au nouveau solde (environ 1,5 s), résumé (produit, prix, bonus offert, nouveau solde ; pass : « activé jusqu'au … » et bouton « Voir mon pass ») ; en fermant, le compteur de pièces de l'accueil fait un saut doré. Les cadeaux (admin, clans) gardent la petite annonce. Un crédit est un achat si son motif est « Achat : <produit> ».
- **Étape 8c, Pass Lutteur (0.39.0, 29/11/2026, fait avant 8b à la demande de Corentin)** : une saison par mois calendaire (compte à rebours jusqu'à la fin du mois, tout repart de zéro au 1er). Points de pass pour **tous les joueurs** : victoire +3, défaite +1, quête du jour réussie +5. 30 paliers de 25 points. Rangée **gratuite** (récompense tous les 3 paliers : pièces, boosters, booster rare au 15, booster épique au 30) et rangée du **pass** (une récompense à chaque palier, surtout des boosters : 250 pièces au total depuis le rééquilibrage du 29/11/2026, pour qu'un pass payé 500 pièces ne rapporte pas plus de pièces qu'il n'en coûte ; 2 boosters épiques + 20 pièces au palier 30), prises à la main (« Prendre », « Tout prendre ») et rangées dans « Récompenses à ouvrir ». Avec le pass (4,99 €, `passJusqua` du portefeuille) : rattrapage des paliers déjà atteints, **3 quêtes du jour du pass** (tirées comme les quêtes du jour, différentes d'elles, +10 points) et **3 quêtes de la semaine** (gagner 15 combats, marquer 150 points, ouvrir 5 boosters ; +30 points ; nouvelles chaque lundi). Sans le pass, ces quêtes sont visibles mais verrouillées. Accueil : icône du pass à côté de la bannière du joueur, avec le palier et une pastille des récompenses à prendre. Écran `#pass` : bannière, palier et barre, bouton « Débloquer · 4,99 € » (fenêtre de présentation ; le paiement arrive avec l'étape 8b, en attendant l'administrateur offre des jours de pass), onglets « Récompenses » et « Quêtes du pass ». Achat possible aussi avec des **pièces** : 500 pièces (taux de Corentin : 100 pièces = 1 €, comme les futurs paquets de pièces), valable jusqu'à la fin de la saison en cours (`pass.achete`), deux boutons dans la fenêtre « Débloquer ». Icône du pass **bronze** tant que le pass n'est pas actif, **dorée** quand il l'est. Chiffres dans `config.ts` (`pass`).
- **Étape 8a, fondations (0.38.0, 29/11/2026)** : portefeuille en ligne `portefeuilles/<joueur>` écrit seulement par le serveur (Cloud Functions, région europe-west1, mises en ligne par GitHub avec les règles Firestore : voir `firebase/LISEZ-MOI.md`). Le jeu le lit à chaque passage par l'accueil et le profil (au plus une fois par minute), ajoute chaque crédit une seule fois (pièces) et recopie la fin du pass ; une bulle annonce « 🎁 Tu as reçu … » avec le motif. Le profil affiche « Pass mensuel actif jusqu'au … » (sans effet sur les quêtes avant l'étape 8c). Fonction `crediter`, réservée à l'administrateur : formulaire « Créditer un joueur » dans son profil (e-mail du joueur, pièces de 0 à 100 000, jours de pass de 0 à 366, motif obligatoire) ; sert aux tests avant les vrais paiements, au dépannage et aux cadeaux. Limite : la collection reste gérée dans le téléphone (un tricheur peut modifier la sienne) ; les achats, eux, ne peuvent être créés que par le serveur.

## 8. Points ouverts

- **Audit avant la bêta (30/11/2026)** : sécurité, bugs, textes, progression des joueurs et corrections proposées dans `AUDIT_AVANT_BETA.md` ; suivi des décisions dans `A_FAIRE.md`.
- **Audit du 1er/12/2026 (version 0.64.1, corrections de sécurité)** : rapport complet (sécurité, logique, simulations de joueurs, gameplay et design) remis à Corentin. Corrigé en 0.64.1 : (1) combat en ligne : tout ce que publie l'autre téléphone est vérifié champ par champ (`lirePresence`, enligne.ts) et le niveau de compte n'est affiché que s'il est un nombre entier ; avant, un téléphone modifié pouvait faire exécuter du code chez son adversaire et lire sa connexion ; (2) « Remettre la collection à zéro » : vraie fenêtre, « Annuler » en premier, « Tout effacer » actif seulement après 3 s (avant, deux appuis rapides effaçaient tout) ; **bouton retiré le 02/12/2026 (Corentin) : il ne sert plus** ; (3) fenêtre « Quitter le combat ? » : la fenêtre en cours (Vision de jeu, Pile ou face) est seulement cachée puis réaffichée avec « Continuer le combat » (avant, le combat restait bloqué) ; (4) deux onglets du jeu ouverts : dès que l'autre enregistre, celui-ci n'enregistre plus et affiche « Jeu ouvert ailleurs » avec « Reprendre ici » (rechargement) ; (5) date du téléphone reculée : pas de nouvelle récompense quotidienne (seulement un jour après le dernier réclamé) et les quêtes du jour en cours sont gardées ; (6) classement en ligne : la ligne ne se crée que pour le mois en cours (UTC) ; palmarès : la progression personnage ne descend jamais, 40 au plus à la création, puis +1 par minute au plus. Restent à traiter (proposés) : abandon et forfait en ligne, écran de fin en ligne, mise à jour pendant un tournoi, hasard du Championnat gardé par le serveur, puissance des pôles annoncée par le téléphone, paiements de test fermés côté serveur et clé Stripe, protection générale du navigateur (CSP), équilibre (« toujours Contre », prix du Champion, grosses prises) et premier contact.
- **Visites (0.65.3, 02/12/2026, demande de Corentin)** : mesure d'audience anonyme pour l'administrateur, pour tous les visiteurs, avec ou sans compte (choix de Corentin : sans demander l'accord, comme le permet la CNIL pour une mesure d'audience strictement anonyme ; mention dans « Confidentialité »). Chaque navigateur reçoit un numéro tiré au hasard (20 caractères, gardé dans le navigateur, relié à rien d'autre). À la première ouverture du jeu de la journée (jour UTC), il crée `visites/<jour>/appareils/<numéro>` (`premiere` : première visite de cet appareil) et, la toute première fois, `appareils/<numéro>`. Règles Firestore : création seulement, le jour même, sans connexion ; ni modification ni effacement ; lecture par un administrateur seulement. Tableau de bord, bloc « Visites » : appareils depuis le début, aujourd'hui et hier (dont nouveaux), 7 et 30 jours, barres des 14 derniers jours (nouveaux en orange). Limites : un même joueur sur deux appareils compte deux fois ; vider le navigateur ou la navigation privée font un « nouveau » ; quelqu'un de malveillant pourrait gonfler un peu les chiffres. Fiches à effacer après 13 mois (à faire : nettoyage automatique). **Joueurs en ligne** (même version, demande de Corentin) : tant que le jeu est ouvert et affiché, l'appareil réécrit toutes les 2 minutes `presences/<numéro>` (`vu` = heure du serveur, `combat` = en combat en ligne, classé ou entre amis) ; règles : sans connexion, une fois par minute au plus, champs fixes, lecture administrateur seulement. Tableau de bord, bloc « En ligne maintenant » : joueurs actifs ces 5 dernières minutes (`REGLES.presence`), dont en combat en ligne, avec « Actualiser ».
- **Séries de cartes et style Noël (décisions de Corentin, 02/12/2026, à développer)** :
  - **Maquette validée** (`direction-artistique/noel/`, icônes dans `public/ui/noel/`) : mise en page « façon Pokémon » (placement), style du jeu : badge du type de carte (famille spéciale) en haut à gauche, nom, puissance ⚡ à droite ; illustration cadrée (pleine carte en Légendaire et Champion du Monde, nom translucide) avec la catégorie de poids ; bande nation · style ; stats Force, Récup., Endurance (en or dans le quart supérieur des 120 lutteurs : Force ≥ 210, Récup. ≥ 49 %, Endurance ≥ 62) ; 4 actions, coût aligné sous l'Endurance ; spéciale ★ ; crédit, symbole et n° de série, symbole de rareté. Cadres : commune bronze sombre, rare argent vif, épique vert métal + reflet holo, légendaire or, Champion or rayé + reflet arc-en-ciel.
  - **Style Noël** : neige en 2 couches animées (`neige-fond.webp`, `neige-devant.webp`, fond noir superposé en mode éclaircir) et badge du père Noël lutteur au centre des actions. Il s'applique à **n'importe quelle carte choisie par le joueur**. Obtention : **cadeau d'événement** (créé par l'administrateur ou programmé en code), **quêtes de l'événement**, et **boutique** seulement si l'administrateur l'active (sinon absent de la boutique).
  - **Collection en séries** : onglets en haut de la Collection, une série par onglet (symbole, numérotation, progression). Série de base : un numéro par illustration (120 lutteurs × 5 raretés = **/600**), ordre nation, puis lutteur, puis rareté. Série Noël : **numérotation à part** (❄ 001, 002…), dans l'ordre des cartes ajoutées par le créateur. Une carte habillée d'un style reste dans sa série (affichée habillée) et apparaît aussi **à la fin de la série du style**, parmi les « cartes habillées ». Une carte ne peut pas recevoir le style de sa propre série (déjà appliqué).
  - **Catégories de poids** (lutte libre, catégories olympiques 57, 65, 74, 86, 125 kg ; 2 lutteurs par catégorie et par nation, d'après le gabarit visible sur les illustrations) : affichées sur **toutes les cartes** (fiche détaillée, et nouvelle mise en page). Liste proposée : `direction-artistique/noel/poids-illustrations.txt`, à valider par Corentin.
  - **Séries prévues** (Corentin, 02/12/2026) : **Base** (120 lutteurs × 5 raretés, /600) ; **Personnage** (la carte Personnage a sa propre série ; bientôt une 2e carte Personnage possible) ; **Créateurs** (les cartes créateurs actuelles) ; **Noël** (❄) : **versions Noël des cartes créateurs**, **24 cartes**, nouvelles illustrations de Noël à faire créer. Les 6 créateurs actuels (Cocoach, Quentin, Malik, Resul, Tengiz, Christophe) en Champion du Monde (1 illustration chacun) ; les 18 ajoutés ensuite en Légendaire, avec une 2e illustration Champion débloquée par la fusion : 6 + 18 × 2 = **42 numéros** (❄ 001/042), dans l'ordre d'ajout choisi par Corentin. **Améliorer avec des pièces** (Corentin, 02/12/2026), en plus de la fusion avec des doubles (les cartes Noël apparaissent aussi dans Fusion) : une Légendaire de la série Noël devient Champion du Monde pour **3 000 pièces** ; un Champion du Monde de la série Noël gagne une étoile (−1 au coût d'une action) pour **500, 1 000 puis 1 500 pièces** (1re, 2e, 3e étoile de la même action). Toute l'année (`AMELIORATION_NOEL`), depuis l'onglet ❄ Noël (« Améliorer avec des pièces »), confirmation en deux temps. **Les 18 nouveaux créateurs** (Corentin, 02/12/2026) : 3 groupes de 6, un thème de maillot de lutte par groupe sur l'illustration de Noël, **dévoilés un groupe par semaine** (visibles dans la Collection et gagnables dès ce jour-là ; avant, comptés dans « cartes à venir ») : **maillot rouge le mardi 8 décembre**, **maillot aux couleurs du jeu WBC le mardi 15**, **maillot de Noël le mardi 22** (début de chaque semaine de l'événement, comme les quêtes) (`GROUPES_NOEL` dans config.ts ; chaque carte du groupe porte `groupe`). **Deux catégories de créateurs** (Corentin, 02/12/2026), à préciser à chaque nouvelle carte : **créateur de contenu** (code et carte créateur ; peut aussi entrer dans une collection d'événement ; mention « Créateur » sur la carte) et **lutteur connu** (seulement ajouté à une collection d'événement, sans code ni carte créateur ; mention « Lutteur » ou « Légende de la lutte », choisie pour chacun ; `categorie` et `mention` dans `SERIE_NOEL`). 1er du groupe maillot rouge : **Sofiane**, lutteur connu, mention « Lutteur » (Europe, accord donné) : carte de Noël Légendaire (❄ 007/042) et Champion du Monde (❄ 008/042), illustrations de Corentin (`public/createurs/sofiane/noel/`, dessinées par ChatGPT à partir de ses photos, qui ne sont pas dans le dépôt), dévoilée le 8 décembre. Obtention des cartes de la série Noël : cadeau d'événement, quêtes de l'événement, boutique en pièces, et **booster du 24 décembre**. **Cadre des Champions du Monde de la série Noël** (Corentin, 02/12/2026) : **rouge sang, noir mat, or étincelant** (fond noir mat, bandes rouge sang et or, lueur et étincelles dorées), différent du cadre or rayé des Champions de la série de base (maquette : `direction-artistique/noel/maquette-champion-noel.png`).
  - **Étape 1 faite (données, sans affichage)** : `src/page/series.ts` (série d'une carte, numéro de série, poids, styles du joueur : stock à poser et styles posés, pose une seule fois, jamais le style de sa propre série) ; `CATEGORIES_POIDS`, `POIDS_LUTTEURS`, `SERIE_NOEL`, `TAILLE_SERIE_NOEL` dans config.ts ; sauvegarde `stylesSerie`. **Numérotation de la série de base** : un numéro par illustration qui existe vraiment (une carte commence à sa rareté de départ : une Rare n'a pas d'illustration Commune) : 120 lutteurs = **480** illustrations, puis les 12 Champions du Monde et les cartes à part (Darius, Cocoach) : **/494** au lieu des /600 annoncés. Prompts des illustrations Noël des créateurs : `direction-artistique/noel/PROMPTS_CREATEURS_NOEL.md`.
  - **Étape 2 faite (affichage)** : face de carte « séries » (`src/page/carte-serie.ts`, styles `.cs-*`) pour les cartes de la série Noël et les cartes habillées d'un style ; les autres cartes gardent leur face actuelle. Pleine carte en Légendaire et Champion du Monde ; cadre rouge sang, noir mat, or pour les Champions de la série Noël ; style Noël = 2 couches de neige animées (arrêtées si le téléphone demande moins d'animations) et badge du père Noël. Cartes de la série Noël dans le moteur (`CARTES_NOEL` : statistiques et actions du Champion du Monde de la nation du créateur, celles de la carte secrète pour Cocoach ; illustrations `public/createurs/<nom>/noel/`, portraits découpés dans la carte). Collection : onglets de séries en haut (Série de base avec illustrations obtenues /494, Mon lutteur, Créateurs, ❄ Noël /042) ; onglet Noël : ses cartes, une case « cartes à venir », le bandeau « styles Noël à poser » avec « Habiller une carte » (fenêtre de choix, 2e appui pour confirmer, pose définitive) et la section « Cartes habillées ». Mode développeur : bouton « +1 style Noël et les cartes Noël (test) ».
  - **Étape 3 faite (obtention, Corentin, 02/12/2026)** : événement de Noël du **1er au 24 décembre** (`EVENEMENT_NOEL` dans config.ts, logique `src/page/noel.ts`). **Une quête de Noël par semaine** (récompenses revues par Corentin le 02/12/2026) : 1–7 déc. « Gagne 10 combats » → 1 carte Noël, 1 style Noël, 200 pièces ; 8–14 « Ouvre 6 boosters » → 1 booster de Noël, 200 pièces ; 15–21 « Gagne 5 combats en ligne » → 1 style Noël, 2 boosters épiques, 300 pièces ; 22–24 « Gagne 6 combats » → 1 carte Noël, 2 styles Noël, 1 booster de Noël. Récompense une seule fois, montrée dans l'onglet ❄ Noël de la Collection (objectif, jauge, date de fin, récompense). **Booster de Noël** : **3 cartes de la série Noël**, différentes, en priorité celles que le joueur n'a pas encore. **Carte de la série Noël gagnée** : au hasard, si possible une que le joueur n'a pas encore. **Boutique de Noël en pièces** : style Noël **500 pièces**, carte de la série Noël **1 500 pièces**, visible seulement pendant l'événement **et** si l'administrateur l'a ouverte (tableau de bord, bloc « Boutique de Noël », réglage serveur `reglages/noel`, lu par tous, changé par l'administrateur seulement) ; quand elle est ouverte, elle apparaît **en premier** dans la Boutique, avant l'Offre du jour (Corentin, 02/12/2026 : les boutiques d'événement passent en premier). **Équiper le style Noël depuis la fiche d'une carte** (Corentin, 02/12/2026) : quand le joueur a un style Noël à poser, la fiche de chaque carte qui peut le recevoir affiche « ❄ Équiper le style Noël » (deux appuis : c'est pour toujours) ; une carte habillée affiche « Style de série · ❄ Noël équipé ». **Code créateur dans la Collection** (Corentin, 02/12/2026) : l'onglet « Créateurs » est toujours visible ; d'abord les cartes créateurs gagnées, puis les créateurs débloqués avec « Relever leurs défis », puis le champ du code créateur (comme dans « Challenge ton Créateur »). **Bouton de la quête de l'événement sur l'accueil** (Corentin, 02/12/2026) : pendant l'événement, un petit bouton rond rouge (flocon au bonnet) sous les Quêtes du jour, avec la progression (« Noël 4/10 », « Noël ✓ » une fois réussie), ouvre l'onglet ❄ Noël de la Collection (adresse `#collection-noel`) ; la colonne de gauche se resserre pour garder 4 boutons sans défilement. **Écran d'annonce de l'événement** (Corentin, 02/12/2026) : montré **une seule fois**, à l'accueil (après la scène d'histoire du moment), aux joueurs qui ont passé la 1re étape et ne sont pas encore allés dans l'onglet ❄ Noël : Darius présente la série Noël, les nouveaux venus de la semaine en Légendaires et la date des suivants, le style Noël, la quête de la semaine et sa récompense, la boutique de Noël si elle est ouverte et le booster du 24 (Cocoach le taquine) ; puis 3 cartes Noël à gagner, la quête de la semaine, « Voir l'événement » (onglet Noël) et « Plus tard ». Illustrations de Corentin (02/12/2026) : fond de l'arène de Noël (`ui/fonds/evenement-noel.webp`), bannière de Darius et Cocoach en tenue de Noël en haut de l'écran (`ui/evenements/annonce-noel.webp`), portraits de Noël des bulles (Darius content et malin, Cocoach arrogant et content : `personnages/darius/noel/`, `cocoach/noel/`) ; Cocoach conclut l'annonce. Prompts : `direction-artistique/noel/PROMPTS_ANNONCE_NOEL.md`. **Cadeaux d'événement** (créés par l'administrateur ou programmés) : « Un style Noël », « Une carte de la série Noël », et le **booster de Noël** (3 cartes de la série Noël), offert le **24 décembre** dans le calendrier de l'Avent.
  - **Dos de carte et révélation (Corentin, 02/12/2026)** : le **dos de carte est lié à la série** de la carte (série Noël : `public/ui/noel/dos.webp`, cadre or, noir et rouge, tapis enneigé, flocon au bonnet) ; une série sans dos à elle prend le dos habituel (`ui/cadres/dos.webp`) ; une carte habillée d'un style garde le dos de sa série. **Révélation en 2 touches pour toutes les cartes** (booster ou récompense, doubles compris) : la carte arrive de dos (« Touche la carte pour découvrir sa rareté ») ; 1re touche : **lueur de la couleur de sa rareté** derrière le dos (bronze, argent, vert, or, or arc-en-ciel pour le Champion du Monde ; images `public/ui/revelation/lueur-<rareté>.webp` générées par Corentin), la carte tremble (plus fort en Légendaire et Champion, pas en Commune) ; 2e touche : elle se retourne et montre sa face. La pile des cartes restantes montre le dos de la série de chacune. « Tout voir » montre tout d'un coup.

- Vérifier que le nom Wrestling Battle Card est libre (marque, nom de domaine). Recherche du 29/11/2026 : aucun jeu trouvé sous ce nom exact ; le sigle « WBC » est une marque du World Boxing Council (États-Unis, classes 28 jeux, 35 et 41), d'où le logo écrit en toutes lettres. Registres INPI et EUIPO à consulter, idéalement avec un juriste, avant une promotion payante.
- **Pseudos insultants** (audit S8, 30/11/2026) : refusés à la saisie du pseudo (même filtre de gros mots que le chat et les noms de clan) et par le serveur des clans ; un pseudo venant d'un autre joueur (classements, amis, parrains, adversaire en ligne) qui contient un gros mot s'affiche « Coach ».
- Choix de la langue (traduction du jeu) : reporté (28/11/2026) jusqu'à ce que le jeu soit prêt à être déployé. Plan prêt : anglais d'abord, langue du téléphone détectée + réglage « Langue » sous « Plus » et drapeau sur le premier écran ; lot 1 en 3 étapes (1a système et menus, 1b combat (le récit des tours devient des événements, plus des phrases françaises relues), 1c cartes et le reste), lot 2 tutoriels, règles et quêtes, lot 3 dialogues et nouveautés ; noms des lutteurs inchangés, actions avec leurs noms anglais de la lutte ; traduction faite par Claude sans relecture.
- Dépôt GitHub public : le code est visible de tous. Le passer en privé demanderait un abonnement GitHub payant pour garder GitHub Pages, ou un autre hébergement (Firebase Hosting à l'étape 7).

### Idée mise de côté

- Bonus de collection : posséder toutes les cartes d'une même origine donne un bonus à chaque carte de cette collection.

### Profil : avis et menu « Plus » (30/11/2026)
L'invitation « Ton avis compte ! / Donner mon avis » et le menu **« Plus »** (Mon compte, Inviter un ami, Code créateur, Son et vibrations, Notifications, Nouveautés, Ma sauvegarde, Installer le jeu, Donner mon avis, Signaler un bug, Confidentialité, Mentions légales) ne sont plus sur l'accueil : ils sont dans **Mon profil** (l'invitation en haut, le menu en bas). Demande de Corentin.

### Démo (à partir du 1er/12/2026)
- Accès toujours protégé par le code d'invitation (partagé dans les publications et stories de Corentin).
- Paiements en euros fermés aux joueurs (`REGLES.paiementsOuverts = false`) : les boutons d'achat en euros affichent « Bientôt dispo » (0.61.1) et la fenêtre d'achat « Paiements bientôt disponibles ». L'administrateur garde le paiement de test (Stripe en mode test). À rouvrir au lancement officiel, Stripe en mode réel.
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

