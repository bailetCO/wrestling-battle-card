# Fil Firebase du Tapis à deux : l'essai (WBC-RELAIS, 23/12/2026)

Décision de Corentin (23/12/2026, question 16) : essayer Firebase à la place des relais publics, le mesurer sur deux iPhone, puis
trancher. Ici : ce qui est prêt, ce que ça coûte, les règles à poser, la séance. **Éteint par défaut : pour les joueurs, rien ne change.**

## 1. Ce qui est prêt

- Un nouveau « fil » (`src/page/fil-firebase.ts`) : mêmes messages que le relais, par la base en direct de Firebase (en Belgique).
  Il est dans un fichier à part, téléchargé seulement quand l'essai est allumé (131 Ko compressés).
- On l'allume dans la **version de test** avec `?fil=firebase` au bout de l'adresse ; `?fil=relais` garde le relais, mais le mesure ;
  `?fil=non` éteint tout. Jamais dans le jeu public, jamais en classé. **Les deux téléphones doivent avoir le même réglage** : sinon
  ils ne se trouvent pas (pas de secours par relais, comme décidé après la réunion).
- Après un combat, le salon « Entre amis » affiche la mesure (aller-retour, coupures, données).
- Vie privée : seuls les deux joueurs de la salle lisent leurs messages (aujourd'hui, sur le relais, tous ceux qui ont le code) ;
  chacun efface sa place et son dernier message en partant, et le serveur le fait si le téléphone coupe.

## 2. Mesures sur le Mac

Vrai jeu construit, deux navigateurs sur le Mac, 60 secondes de combat en 3D par passage, en alternance. **Le Mac était chargé** (d'autres
discussions travaillaient) : on compare les deux colonnes, on ne prend pas les chiffres pour ceux d'un iPhone. Le relais est le vrai.
**Firebase est imité** : la vraie bibliothèque et les vraies règles, sur une base locale, avec le trajet ajouté (75 ms, mesuré
depuis ce Mac de Saint-Barth jusqu'à la vraie base : elle répond en 150 ms).

| | Firebase (5 passages) | Relais d'aujourd'hui (4 passages) | Relais, invité calmé à 9 envois/s (1 passage) |
|---|---|---|---|
| Commandes de l'invité, délai en général | 183 à 262 ms | 159 à 187 ms | 148 ms |
| … dans les mauvais moments (95 %) | 257 à 754 ms | 315 à 338 ms | 238 ms |
| Commandes perdues en route | aucune | **1 sur 4** | aucune |
| Fois où l'invité s'arrête (plus de 0,3 s sans commande), par minute | 2 à 17 | **43 à 57** | 2 |
| Envois par seconde : hôte / invité | 9 / 10 à 13 | 9 / 11 à 13 | 9 / 8 |
| Reçu par les deux téléphones, par minute | 1,6 à 1,7 Mo | 1,3 Mo | 1,3 Mo |

- **Firebase n'est pas plus rapide** : à peu près le même délai que le relais, vu de Saint-Barth. Il ne perd rien. Ses passages les plus
  mauvais (13 et 17 arrêts, 551 et 754 ms) sont ceux où le Mac était le plus chargé ; sans aucun trajet ajouté, on en compte 20.
- **Un trou de 7 secondes** au 3ᵉ passage Firebase : l'écran de l'invité ne dessinait presque plus (7 images par seconde). Pas revu aux
  deux passages suivants, faits exprès, sans aucune connexion refaite. Cause non prouvée : à surveiller pendant la séance.
- **Découverte sur le jeu d'aujourd'hui** : le premier relais, broker.emqx.io, laisse passer **10 messages par seconde et par téléphone, et
  jette le reste**. L'invité en envoie jusqu'à 15 : une commande sur quatre se perd, par paquets, et son lutteur s'arrête presque
  une fois par seconde. À 9 envois par seconde, le défaut disparaît, sans rien changer d'autre et sans dépenser. Cette
  correction n'est pas dans cette demande : elle touche le jeu actuel.

Relevés : `docs/studio/mesures/fil-firebase-2026-12-23/`.

## 3. Ce que ça coûterait

Prix lus à la source le 23/12/2026 : [prix](https://firebase.google.com/pricing), [facturation](https://firebase.google.com/docs/database/usage/billing),
[limites](https://firebase.google.com/docs/database/usage/limits).

- **Gratuit** : 360 Mo téléchargés par jour (la page des prix ; la page de facturation dit encore « 10 Go par mois »). **Ensuite : 1 $
  le Go.** Ce que les téléphones envoient n'est pas facturé, ce qu'ils reçoivent l'est, chiffrement compris.
- **Une minute de combat : environ 2 Mo** (1,7 mesuré, plus le chiffrement et un peu de marge). Un combat de lutte libre complet (2 × 3 minutes) : environ 12 Mo, soit 1,2 centime
  de dollar. La part gratuite couvre environ **180 minutes de combat par jour, 30 combats complets**, tous joueurs réunis. Le
  combat de cartes entre amis et « amis en ligne » passent déjà par la même base et prennent un peu de cette part.

| Combats complets par jour | Par mois (30 jours) |
|---|---|
| 30 | 0 $ |
| 100 | environ 25 $ |
| 500 | environ 170 $ |
| 1 000 | environ 350 $ |

- **Un pic de joueurs** : une base accepte environ 1 000 écritures par seconde (repère de Google) et 64 Mo écrits par minute. Un
  combat en fait 25 par seconde au plus : **environ 40 combats en même temps, 80 joueurs**. Au-delà, il faut plusieurs bases (possible
  avec le forfait Blaze, à programmer). 40 combats pendant une heure : environ 5 Go, 5 $.
- **Pas de plafond de dépense** : Google le dit, les alertes de budget préviennent, elles ne coupent rien, et ses nouveaux plafonds
  ne couvrent pas cette base ([source](https://firebase.google.com/docs/projects/billing/avoid-surprise-bills)). N'importe quel
  compte anonyme peut créer des salles : à limiter avant une vraie ouverture.
- Piste si on garde Firebase : raccourcir ou compresser les états (2,4 Ko, dix fois par seconde). Pas fait ici.

## 4. Les règles à poser (Corentin, une fois, 5 minutes, sur ordinateur)

Rien n'a été envoyé au vrai serveur. Le bloc ajouté s'appelle `sallesTapis` ; les autres règles du fichier n'ont pas changé.

1. Ouvre les [règles actuelles](https://console.firebase.google.com/project/wrestling-battle-card/database/wrestling-battle-card-default-rtdb/rules).
   Copie tout le texte dans une note « règles d'avant » : c'est le retour en arrière.
2. Ouvre le [nouveau fichier](https://github.com/bailetCO/wrestling-battle-card/blob/claude/fil-firebase/firebase/database.rules.json) et
   touche « Copy raw file » (les deux petits carrés, en haut à droite du texte).
3. Reviens à la console, efface tout, colle, puis **Publier**. Si la console montre une erreur en rouge, ne publie pas : photo.
4. Ouvre le jeu normal et vérifie que « Combat entre amis » (cartes) crée une salle. Sinon : recolle la note et publie.

## 5. La séance sur deux iPhone (15 minutes)

**Avant** : les règles sont posées et l'essai est dans la version de test (il y arrive par une fusion, option éteinte : ta décision).
Les deux iPhone sont connectés à **ton compte administrateur**, le seul que la version de test accepte. Le même compte sert sur les
deux : pendant la séance, n'ouvre pas de booster et n'achète rien.

1. Sur les **deux** iPhone, dans Safari : `https://bailetco.github.io/wrestling-battle-card/test/?fil=firebase#tapis`
2. iPhone A : carte « Entre amis », bouton « Inviter », puis « Créer ». Sous le code, tu dois lire « Essai : fil Firebase ». iPhone B : tape le code.
   Si tu lis « Le serveur refuse la salle » plus de 10 secondes alors que A attend : photo, et on arrête là.
3. **Combat 1, les deux en Wi-Fi**, 2 minutes. B marche sans arrêt, attaque, défend. Quitte par la Pause de A : la mesure
   s'affiche sur A. **Photo.**
4. **Combat 2, les deux en 4G** (Wi-Fi coupé), 2 minutes. **Photo.**
5. **Combat 3, la coupure** : pendant le combat, B passe du Wi-Fi à la 4G. Le combat doit reprendre seul en moins de 10 secondes.
6. Les deux iPhone : même adresse avec `?fil=relais`. Refais les combats 1 et 2. **Deux photos.**
7. Les deux iPhone : même adresse avec `?fil=non`. L'essai est éteint.

**À noter** (les photos suffisent pour les trois premières lignes)

| | Firebase Wi-Fi | Firebase 4G | Relais Wi-Fi | Relais 4G |
|---|---|---|---|---|
| Aller-retour en général (ms) | | | | |
| … dans les mauvais moments (ms) | | | | |
| Coupures de plus de 0,3 s, par minute | | | | |
| Ton avis sur B, le téléphone invité : fluide / gênant / injouable | | | | |

**Ce qui dit oui ou non.** La règle des commandes est 0,3 s au plus dans un sens, donc 0,6 s aller-retour.

| | OUI | NON |
|---|---|---|
| Aller-retour en général | 400 ms ou moins | plus de 600 ms |
| … dans les mauvais moments | 600 ms ou moins | plus de 900 ms |
| Coupures de plus de 0,3 s | 5 par minute ou moins | plus de 15 par minute |
| Wi-Fi vers 4G en plein combat | reprend en moins de 10 s | combat perdu |
| Ton avis sur B | fluide | injouable |

- **OUI** : toutes les lignes dans la colonne OUI, en Wi-Fi et en 4G. On prépare la suite (partie 6).
- **NON** : une seule ligne dans la colonne NON, et le relais fait mieux au même endroit. On garde le relais.
- **Entre les deux** : on refait la séance un autre jour avant de décider.

## 6. Ce qui reste ouvert

- **Jamais essayé sur le vrai Firebase.** Tout a tourné sur une base imitée, écrite pour l'occasion, qui lit le vrai fichier de règles. Le vrai
  serveur peut se comporter autrement sur deux points : une écriture qui touche deux endroits à la fois (prendre sa place), et ce qu'il
  fait d'une écoute quand la place disparaît. L'étape 2 de la séance vérifie le premier.
- Si l'invité perd sa connexion, quelqu'un qui connaît le code peut prendre sa place pendant la coupure. Le relais actuel est plus
  ouvert encore ; à fermer avant une vraie ouverture.
- Si le téléphone s'éteint pendant la demi-seconde où il entre, sa place peut rester dans la base (quelques octets, sans nom).
- Avant d'ouvrir aux joueurs : passer tout le monde le même jour, limiter les salles par compte, et prévoir plusieurs bases.

## 7. Refaire les mesures

`outils/fil-firebase/mesurer.ts` (deux navigateurs), `faux-firebase.ts` (la base imitée), `debit-relais.ts` (la limite des
relais). Mode d'emploi en tête de chaque fichier. Tests : `tests/fil-firebase.test.ts`.
