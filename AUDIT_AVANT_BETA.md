# Audit avant la bêta (30/11/2026, version 0.51.0)

Contrôle complet demandé par Corentin la veille de l'ouverture de la bêta : sécurité, bugs en jouant,
histoire et textes, progression des joueurs, liste /avant-lancement. **Rien n'a été modifié pendant
le contrôle.** Les corrections se font après validation de Corentin, une à une, avec un test quand
c'est possible. Suivi des décisions et des corrections : `A_FAIRE.md`, section « Audit avant la bêta ».

**Verdict** : prêt pour une bêta, à condition de faire les corrections rapides de la partie 6 (environ
une demi-journée). Aucun problème bloquant : personne ne reste coincé, l'argent, les portefeuilles et
les sauvegardes sont protégés.

## 1. Ce qui est prêt ✅

- 528 tests réussis, jeu et serveur construits sans erreur ; 33 photos d'écrans sans défaut ; cahier des
  charges identique au jeu pour les 120 lutteurs (`npm run verifier-cahier`).
- 0.51.0 en ligne (jeu et serveur mis à jour sans erreur).
- Outils de test (bonus « Coco », « passer l'étape », lutteur de test) réservés au compte administrateur.
- Paiements Stripe (mode test) : signature vérifiée, crédités une seule fois, prix fixé par le serveur.
  Portefeuilles, résultats et récompenses de guerre : écrits seulement par le serveur. Sauvegardes en
  ligne lisibles seulement par leur propriétaire. Aucun secret dans le dépôt (la configuration web de
  Firebase est publique par nature). GitHub Actions : droits minimaux.
- Doubles appuis rapides (achats, inscriptions, actions en combat) : comptés une seule fois. Téléphone
  tourné, écran de 320 px : on peut jouer.
- Modes joués sans problème : création du lutteur, tutoriel, 4e action, histoire et scènes, Entraînement,
  Carrière, Enchaînement, Cocoach en durée infinie, tournois individuel et par équipe, Saison, défis des
  créateurs, combat auto, Collection, Boutique, Récompenses, Quêtes, Pass, Mon Club ; Classement, Clan et
  Social sans compte (message clair) ; Profil, Son, Règles.
- Histoire cohérente : 33 quêtes dans un ordre logique, chaque fonction apparaît au bon moment, Cocoach
  passe de rival à ami de façon crédible. Tous les seuils affichés correspondent à `config.ts`.
- Équilibrage des 120 lutteurs : 86 dans la fourchette, 13 à 1 point près, 14 trop forts, 7 trop faibles,
  4 dépendent trop du niveau ; Champions du Monde : 8/14 dans leur fourchette.

## 2. Sécurité et triche

| # | Problème | Ce qu'un tricheur peut faire | Correction | Effort |
|---|---|---|---|---|
| S1 | Le code d'invitation de chaque clan est rangé dans le document du clan, lisible par tout joueur connecté (`functions/src/clans-regles.ts:21,94`, `firebase/firestore.rules:245-247`) | Entrer dans n'importe quel clan sans accord du Coach (action `rejoindre`), le remplir, lire le chat, revenir après exclusion | Garder le code seulement dans `clanCodes` ; le donner aux membres par le serveur | petit |
| S2 | Classements : points annoncés par le téléphone ; le nombre de combats `enLigne` n'est plafonné qu'à la création de la ligne (`firestore.rules:144-150`, `:170-174`, `:196-201`) | Un script : +25 points par minute, 1er en quelques heures | Plafonner aussi `enLigne` par jour à chaque mise à jour | petit |
| S3 | Une ligne de classement est regroupée par `idCoach`, texte libre (`firestore.rules:136`, `src/page/classement.ts:225-231`) | Faire disparaître un vrai joueur du classement en prenant son `idCoach` | Regrouper par compte (uid) | petit |
| S4 | Aucune limite d'appels sur la fonction `clan` (`demander`, `profil`) | Spam de demandes d'entrée, saturation du serveur, facture | Limite par minute et par joueur, comme le chat | petit |
| S5 | Nom du lutteur non échappé dans `alt=` et `aria-label=` (`src/page/portrait.ts:603,609,612`) | Petit code (16 caractères au plus) lancé chez les autres (clan, verdict en ligne) | `echap(def.nom)` aux 3 endroits | petit |
| S6 | Guerre de clan : le serveur renvoie au téléphone les numéros de hasard (`clans.ts:124`) ; durée de guerre jamais contrôlée | Calculer hors ligne une suite de coups gagnante : 5/5 à chaque guerre, récompenses du top 10 volées | Tout de suite : durée minimale. Vraie correction : hasard gardé par le serveur, tour par tour | petit, puis gros |
| S7 | Grade et étoiles des cartes annoncés par le téléphone (guerre : `verif-guerre.ts:98` ; en ligne, mode « collection » : `enligne.ts:488-491`) | Jouer des cartes au niveau maximum, même non possédées | Sauvegarde contrôlée par le serveur ; pour la bêta, mettre en avant le mode « base » en ligne | gros |
| S8 | Pas de filtre de gros mots sur les pseudos des classements, parrainages, amitiés (`firestore.rules:136,213,221`) | Pseudo insultant dans le classement public | Filtrer ces pseudos (serveur ou affichage) | moyen |
| S9 | Combats par relais publics (`enligne.ts:36-37,705-720`) ; file `attente` lisible | Voir pseudos et codes de salle, perturber une salle | Le dire aux testeurs ; à terme, Firebase seulement | moyen |
| S10 | Remboursement Stripe : les pièces déjà données ne sont pas reprises (`functions/src/paiements.ts`) | Se faire rembourser après avoir dépensé | Surveiller à la main pendant la bêta | – |
| S11 | Faux parrainages avec plusieurs comptes e-mail (10 récompenses au plus) | Gonfler sa propre collection | Aucun effet sur les autres : à surveiller | – |

## 3. Bugs trouvés en jouant (aucun bloquant)

Photos et programmes de test : dossier de travail de la session (`audit-modes/`), non enregistré.

| # | Problème | Pour un joueur | Correction | Effort |
|---|---|---|---|---|
| B1 | Tournoi individuel → « Contre l'ordinateur » avec Mon Club vide : écran « Oups, un problème » ; les boutons −/+ ne marchent plus. Même défaut lu dans la Saison (paliers 2 et suivants) | Après avoir libéré tous ses lutteurs | Message clair, blocage propre | petit |
| B2 | La bulle « Quête réussie » reste 7 s sur le booster de fin de combat | En touchant le booster, il part vers les Quêtes et rate l'ouverture (cartes gardées) | Déplacer ou raccourcir la bulle | petit |
| B3 | Recharger sur « Ta 4e action » (ou juste après la création) renvoie au menu ; « Ton premier vrai combat » est perdu | Ne sait pas où choisir sa 4e action | Rouvrir l'écran tout seul | petit |
| B4 | Recherche en ligne : pas de bascule sur l'ordinateur après 30 s quand la connexion échoue (encore « on réessaie » à 58 s) | Roue qui tourne sans fin | Basculer comme promis | petit |
| B5 | Retour ou rechargement en plein combat : combat perdu sans message ; en tournoi, il recommence à 0-0 | En tournoi, recharger permet de retenter un combat perdu | Prévenir avant de quitter ; en tournoi, combat compté perdu | moyen |
| B6 | Bouton de quête « Aller à la boutique » mène à Social (`src/page/quetes.ts:82`) | Cherche la boutique | `#boutique` | petit |
| B7 | Affichage : badge « Niv. X » gribouillé en combat ; haut des cartes coupé en combat, phrase d'aide coupée ; puissance du personnage « · » ; noms longs coupés (« … ») ; retour du défi de Cocoach vers Social au lieu de Challenges ; « sa carte ! : ta récompense ! » ; deux illustrations superposées pendant la recherche en ligne ; carte vedette du menu qui change à chaque ouverture (voulu ?) | Finition | Retouches | petit |

## 4. Histoire et textes

À corriger :
- T1. Darius se présente deux fois (`src/page/dialogues.ts:25`, scène h0) alors que le joueur l'a déjà vu
  (création du lutteur, tutoriel). Proposition : « Te voilà prêt, Coach ! Comme promis, on attaque les
  choses sérieuses… » ; présentation au premier écran de création (`ecrans/personnage.ts:75`).
- T2. Cocoach se dit « légendaire » trop tôt (`dialogues.ts:151`, scène h31). Proposition : « Tu m'as eu une
  fois, d'accord. Mais chaque défaite me rend plus fort : bats-moi jusqu'à ce que je sois légendaire, et on
  en reparle. »
- T3. Quête « Esprit d'équipe » (`histoire.ts:85`, `dialogues.ts:95-96`) : dire qu'il faut Mon Club niveau 5
  avec 5 lutteurs.
- T4. « Les 4 combos » alors qu'il y en a 5 (`src/page/tutos.ts:53`).
- T5. « Combo » employé pour une série de 3 actions (`src/page/aide.ts:118`) : « Une série de 3 actions
  réussies d'affilée… ».
- T6. Quoi de neuf 0.50.0 contredit la 0.51.0 (affichées ensemble) (`nouveautes.ts:23`).
- T7. Onglet Infos du clan : ajouter le bonus de l'ordinateur en guerre (`ecrans/clan-infos.ts:39-41`).

Détails : réplique de Cocoach répétée mot pour mot (`dialogues.ts:121` et `:163`) ; « Deux fois que tu me
prives de l'or » à chaque or (`:213`) ; « Champion du tournoi ! » décalé (`:95`) ; « Deal ? » (`:205`) et
« ça aurait de la gueule » (`:197`) ; « niveau 3 » à préciser en « niveau de compte 3 » (`histoire.ts:76`) ;
Lukas Müller « un lutteur du club » avant l'ouverture du club (`ecrans/personnage.ts:166`) ; « Ton lutteur
est monté Rare » (`ecrans/personnage.ts:252`) ; « coach » sans majuscule (`aide.ts:155`,
`ecrans/personnage.ts:270`) ; phrase en double dans la Boutique avec chiffres écrits en dur
(`ecrans/club.ts:233` et `:259`) ; commentaires périmés dans `config.ts` (lignes ~406, 409, 469-471).

Légal : mentions légales et CGV avec « [À COMPLÉTER] » (SIRET, adresse, TVA, médiateur) ; Stripe est en
mode test, donc à compléter avant les vrais paiements (déjà dans `A_FAIRE.md`). L'adresse
WrestlingBatleCard@gmail.com (un seul « t ») est bien le choix de Corentin.

## 5. Progression des joueurs (simulation)

Hypothèses : combat ≈ 18 tours ≈ 2 min 30 menus compris ; Carrière : 80 %, 85 %, 54 %, 56 %, 35 % de
victoires selon l'adversaire (≈ 9 combats par nation). Styles : occasionnel 10 min/jour (Carrière,
quêtes 3 jours sur 10) ; régulier 30 min/jour (histoire, Carrière, quêtes 7 jours sur 10) ; passionné
2 h/jour (dont 1/3 en ligne) ; collectionneur 45 min/jour (boosters, fragments, jamais d'euros).
Valeurs du milieu sur 120 joueurs simulés : ordres de grandeur.

| Étape | Occasionnel | Régulier | Passionné | Collectionneur |
|---|---|---|---|---|
| Tutoriel fini, lutteur à 4 actions | 6 min · J1 | 6 min · J1 | J1 | J1 |
| Mon Club ouvert | J3 | J1 | J1 | J1 |
| Tournoi par équipe (club niveau 5) | J7 | J3 | J1 | J2 |
| Saison sportive ouverte | J28 | J8 | J3 | J5 |
| Personnage Rare / Épique / Légendaire | J22 / J30 / J35 | J7 / J9 / J10 | J2 / J3 / J4 | J4 / J6 / J7 |
| Personnage Champion du Monde | J41 | J12 | J4 | J8 |
| 1re carte légendaire | J5 | J2 | J1 | J1 |
| 1re carte Champion du Monde (fusion) | J7 | J3 | J1 | J5 |
| Collection complète (120 cartes) | J29 | J10 | J4 | J7 |
| Fin de l'histoire (33 quêtes) | J57 | J16 | J5 | J10 |
| Pass gratuit (30 paliers) | ~16 en 30 jours | J22 | J8 | J16 |
| Divisions en ligne | – | – | Or J3, Maître J18 | – |

Problèmes et propositions (à valider, rien n'est changé) :
- P1. Trop de pièces : collection complète en un mois même à 10 min/jour. Pistes : quêtes du jour du
  personnage 5 pièces au lieu de 10 ; 5 pièces toutes les 5 médailles au lieu de 10 ; booster classique à 15.
- P2. Un booster épique chaque jour pour les 3 quêtes du jour : le remplacer par un rare, l'épique une
  fois par semaine.
- P3. Légendaires trop faciles : 30 fragments au lieu de 10 ; carte du champion en revanche 1 fois sur 10
  au lieu de 1 sur 3.
- P4. Légendaire → Champion du Monde avec un seul double : 3 exemplaires au lieu de 2.
- P5. Personnage : démarrage lent pour l'occasionnel (3 semaines avant la 1re montée), puis plus rien à
  gagner (Champion du Monde dès la 10e nation selon la simulation, une seule étoile pour toujours).
  Pistes : 2 exemplaires à la 1re nation ; 1 exemplaire par nation à chaque nouvelle Carrière ou en
  récompense de la quête de la semaine. À vérifier : le cahier dit Champion du Monde à la 12e nation.
- P6. Mur de fin d'histoire : Cocoach Légendaire/Champion joué par l'ordinateur fort, 7 à 12 % de
  victoires (≈ 1 h de défaites pour les quêtes 32-33). Pistes : ordinateur normal, chiffres plus bas, ou
  quête 33 « passable ».
- P7. Mon Club trop rapide (niveau 10 vers J5 pour un régulier) : 15 médailles par niveau au lieu de 5.
- P8. Pass fini en 8 jours (passionné), et à 500 pièces il retire l'intérêt du pass à 4,99 € : 40 points par
  palier au lieu de 25 ; 1 500 pièces au lieu de 500.
- P9. Saisons sportives : 5 cartes Champion du Monde à chaque saison, rejouable sans limite : 1 ou 2 cartes
  (ou 5 seulement pour les saisons des Jeux).
- P10. Ouverture de la saison : un commentaire de `config.ts` dit « quand le mode histoire est fini », le
  jeu l'ouvre au niveau 10 du club (tuile à l'étape 24). Quelle règle est la bonne ?
- Les Jeux : 1er sur 40 environ 1 fois sur 9 avec un personnage Champion du Monde ; rien d'impossible.

## 6. Corrections proposées avant l'ouverture

**Faites en 0.52.0 (30/11/2026, « tout le point 6 », choix de Corentin)** : S1 (code dans `clanSecrets`, action `monCode`), S2 (plafond de 30 combats par jour à chaque mise à jour), S3 (seules mes anciennes lignes cachées), S4 (30 actions/minute, 10 demandes/heure), S5 (noms échappés), S6 (2 s par tour au moins), B1, B2 (bulle en haut, 5 s), B3, B4, B6, T1 à T7 et une partie des détails (répliques de Cocoach, « Marché conclu ? », « de l'allure », « Coach », « passe au niveau », Lukas « prêté par Darius », phrase en double de la Boutique, « niveau de compte 3 »).

Rapides (≈ une demi-journée) : S1, S2, S3, S4, S5, durée minimale de guerre (S6) ; B1, B2, B3, B4, B6 ;
T1 à T7 et les détails de textes.

Après la bêta : économie (P1 à P9, à trancher tôt), mur de Cocoach (P6), S6 et S7 complets (vérification
par le serveur), B5.

## 7. Économie resserrée (0.54.0) : avant / après

Recommandations P1 à P9 appliquées (choix de Corentin, 30/11/2026), et Cocoach Légendaire joué par
l'ordinateur normal. Même simulation (120 joueurs par style, valeur du milieu) :

| Étape | Occasionnel avant → après | Régulier | Passionné | Collectionneur |
|---|---|---|---|---|
| Mon Club niveau 10 | J13 → J22 | J4 → J7 | J2 → J2 | J3 → J5 |
| Personnage Champion du Monde | J41 → J28 | J12 → J10 | J4 → J4 | J8 → J7 |
| 1re carte Champion du Monde | J7 → J13 | J3 → J9 | J1 → J4 | J5 → J7 |
| Fin de l'histoire | J57 → J50 | J16 → J14 | J5 → J5 | J10 → J9 |
| Collection complète | J29 → J31 | J10 → J13 | J4 → J4 | J7 → J8 |
| Pass gratuit (30 paliers) | jamais → jamais | J22 → J28 | J8 → J10 | J16 → J22 |
| Boosters ouverts en 30 jours | 226 → 204 | 430 → 357 | 1 136 → 942 | 350 → 322 |

Constat : le club, les cartes Champion du Monde et le pass ralentissent ; le personnage et la fin de
l'histoire arrivent un peu plus tôt (voulu). Mais la collection reste complète en 1 à 2 semaines : la
grosse source de cartes est **le booster gagné à chaque victoire** (Carrière : 1 par victoire, en ligne :
2), plus que les achats. Levier suivant proposé à Corentin : `boostersParVictoire`.

