# La grande aventure : la vision complète du jeu (validée par Corentin, 11/12/2026)

Maquette à cocher : https://claude.ai/artifact/YURWDLEjt233838YyPhb8p (version 2, tout validé).
Ce document est la référence de l'histoire et du plan d'ensemble. Toute discussion qui travaille sur une destination,
un mode de combat ou une quête le lit avant de proposer quoi que ce soit.

## Le fil rouge
- Le joueur est sélectionné pour représenter sa nation et découvrir toutes les formes de lutte (olympique,
  traditionnelle, locale, lutte dans le MMA, grappling).
- Chaque destination enseigne une forme de lutte et se termine par son champion. Le battre donne un tampon sur le
  passeport et le ticket de la destination suivante.
- Tous les tampons ouvrent le Mondial, le tournoi final : chaque tour s'y dispute dans la forme de lutte d'une
  destination différente. Tant qu'il manque des destinations, le Mondial est annoncé « bientôt » au Hall.
- Une destination ajoutée par mise à jour = un tampon de plus.

## Le début : l'aéroport
- Compte ou sans compte, choix du genre, puis Darius dans le Hall : félicitations, sélection, mission.
- Le mystère Cocoach : parti sur SBH depuis un moment pour y développer la lutte, plus de nouvelles. Le joueur va
  voir et découvre que Cocoach a mis en place tout un système de lutte olympique à travers les Caraïbes.
- Darius offre le premier ticket (SBH Adventure) et le passeport vide, et montre la page du Mondial.
- Le Rival, sélectionné par une autre nation, prend le même avion ; on le recroise dans chaque destination.

## Le socle commun de chaque destination
- Bâtiments utiles (club, boutique, forge, vestiaire et casier, boîte aux lettres, tableau des quêtes) ; outils du
  joueur (montre, sac, carte, passeport) ; bords de carte naturels, jamais de mur invisible.
- Déroulé : arrivée (accueil local) → apprentissage (maître local, nouveau mode) → trois épreuves → champion →
  tampon et ticket ; quêtes secondaires autour.
- Un véhicule par destination, débloqué par une quête dédiée, tôt (après la première épreuve) : quad (SBH),
  trottinette (USA) et skate secret (USA), vélo (Japon), buggy (Russie), Afrique à choisir (4×4 de safari ou
  pirogue). Le véhicule reste dans sa destination.
- Carnet des luttes (une page par forme de lutte, histoire vraie et règles) ; un souvenir par destination pour qui
  finit toutes les quêtes secondaires.

## Les destinations
| Destination | Forme de lutte | Nouveau mode | Thème | Champion |
|---|---|---|---|---|
| SBH Adventure | Lutte olympique | Combat de base | Découverte, « Sur les traces de Cocoach » | Cocoach, dans son bunker |
| USA, New York | Lutte universitaire | Lutte au sol (temps de contrôle) | Tour de combat, arènes de clubs (universités inventées) | Champion universitaire, sommet de la tour |
| Japon, Tokyo | Sumo, lutte féminine à l'honneur | Sumo et pousse-pousse | Énigmes, restaurants (statut de sumo temporaire : plus lourd, plus lent) | Une championne |
| Russie | MMA, grappling, sambo en porte d'entrée | MMA (sol, soumissions, puis coups stylisés), grappling | Arènes de montagne, froid, ours, plus grande salle du jeu | À définir |
| Afrique (pays précis, Sénégal proposé) | Luttes traditionnelles, laamb | Lutte sur sable, lutte sur plateforme flottante | Safari, animaux apprivoisables | Le roi des arènes |

- Russie, coups : le MMA sort d'abord avec sol et soumissions ; les frappes stylisées arrivent dans une seconde
  mise à jour (âge conseillé des magasins d'applications).
- Russie, ours : combat dur comme un boss, en lutte seulement (le faire tomber ou le sortir de zone), sans coups.
- Afrique, compagnon : tous les animaux sont apprivoisables, un seul suit le joueur à la fois, partout ; chacun
  apporte un petit avantage hors combat. Apprivoisement en trois étapes, une par jour au plus.
- Japon : les adversaires de la route principale sont des lutteuses ; sumo en une manche très courte.

## Les règles communes
- Ordre imposé (SBH, USA, Japon, Russie, Afrique), visite libre : en visite, message clair (« pas de combat dans
  les modes de cette destination tant que la précédente n'est pas finie ») ; quêtes secondaires possibles avec les
  modes déjà acquis.
- Voyage vers une destination non débloquée : 500 pièces l'aller-retour, 300 l'aller ou le retour simple. Gratuit
  une fois la destination débloquée. Le joueur ne peut jamais rester coincé faute de pièces.
- Nouveaux modes : directement en 3D, réservés à leur destination (exception : le Mondial les réunit). Le combat
  de cartes reste le mode de SBH et des combats entre amis.
- Scènes de combat : chaque zone qui lance un combat a sa scène (environ six par destination, chaque zone
  rattachée à la plus proche). Eau en bordure : tomber à l'eau = un point pour l'adversaire, retour au centre.
  Remplace la décision du 10/12 « sortie de zone seulement en combat de cartes ».
- Arbitres : trois niveaux par destination (rue, club, officiel), tenues locales ; trio d'arbitres au Mondial.

## Destinations futures : lots de nations reliées par un train
Un lot = un tampon, un champion, deux pays. Train gratuit à l'intérieur d'un lot.
- Turquie + Mongolie : les grandes fêtes de lutte (lutte à l'huile, bökh) ; mode « tournoi de fête ».
- Iran + Inde : les maisons de force (luttes cousines) ; mode « entraînement à l'ancienne ».
- Suisse + Bretagne : les luttes à la prise (culotte, gouren) ; mode « lutte à la prise ».
- Brésil : à part pour l'instant (jiu-jitsu, lutte de plage).

## Ordre des travaux
1. Finir le combat 3D de base (tout en dépend). 2. Réécrire l'histoire de SBH, sur le papier puis dans le jeu.
3. USA : lutte au sol. 4. Japon, Russie, Afrique, une à la fois. 5. Le Mondial.

## SBH : « Sur les traces de Cocoach », tri des 33 quêtes (proposition, à valider)
Les 33 quêtes actuelles (`src/page/histoire.ts`) gardent leur ordre et leurs objectifs : les ouvertures déjà calées
(ponts Montagne q.3, Compétition q.8, Sociale q.10, Sable q.14 ; Boutique q.9, Forge q.12, Village olympique q.24)
ne bougent pas. Ce qui change : l'habillage (pourquoi on le fait) et cinq quêtes.

| Acte | Quêtes | Habillage |
|---|---|---|
| 1. L'arrivée | 1 à 3 | Île principale. Malik, formé par Cocoach, donne le premier combat et les premiers indices. Fin : pont de la Montagne. |
| 2. Les élèves | 4 à 9 | Le club sans entraîneur à reprendre, les élèves de Cocoach gardent les ponts. Pont Compétition, boutique. |
| 3. Le réseau | 10 à 14 | Île Sociale, Forge, Sable. Le Rival cherche Cocoach aussi. On découvre les clubs des Caraïbes. |
| 4. La maison | 15 à 24 | Grand Fond, la maison de Cocoach, ses parents. Le quad. Fin : le Village olympique, son grand projet. |
| 5. Le champion | 25 à 33 | Le bunker s'ouvre. Cocoach teste le joueur, puis le combat de champion : tampon, ticket USA, révélation du Mondial. |

Quêtes modifiées ou ajoutées :
- Avant la quête 1 : nouvelle scène « L'arrivée » (aéroport, mission de Darius).
- Quête 20 « Le rival » : aujourd'hui « battre Cocoach, ton rival ». Cocoach étant introuvable, l'adversaire devient
  le Rival (l'envoyé d'une autre nation).
- Quêtes 32 et 33 (Cocoach Légendaire, puis Champion du Monde) : gardées, placées dans le bunker ; la 33 est le
  combat de champion de SBH.
- Nouvelle quête de l'acte 4 : « Le quad » (véhicule de SBH).
- Après la 33 : le tampon, le ticket pour les USA.
- Quêtes en ligne (10 « Classé », 11, 25, 26 « Division Or ») : déjà « passables » ; elles ne doivent jamais bloquer
  l'histoire.
- Quêtes « nations » (6, 14, 22, 28, 30 : battre 1, 3, 6, 9 puis 12 nations en Carrière) : à décider (voir questions).

## Réponses de Corentin du 11/12/2026 (après lecture des 33 quêtes)
- **Carrière** : dans les autres destinations, les arènes remplacent la Carrière. À SBH, la Carrière est raccourcie
  et devient une quête secondaire, qui ne prend pas beaucoup de temps au joueur. Proposition de Claude, à
  confirmer : 3 nations au lieu de 12 ; les quêtes « nations » 6, 14, 22, 28 et 30 sortent de la ligne principale
  et sont remplacées par des combats contre les élèves de Cocoach (gardiens des ponts, arène de SBH).
- **Le Rival** : l'envoyé d'une autre nation (le Rival du monde ouvert), qui revient dans chaque destination.
  **Cocoach réapparaît en Russie**, en prétextant qu'il est venu y perfectionner son style.
- **Véhicules de l'Afrique** : le 4×4 de safari (principal) et la pirogue (véhicule secret, comme le skate aux USA).

- **Carrière raccourcie de SBH** : 3 nations (confirmé par Corentin, 11/12).
- **Cocoach en Russie** : un allié du joueur (confirmé, 11/12). Il n'est donc pas le champion de la Russie.

## Questions ouvertes
- Champion de la Russie : à inventer (Cocoach est un allié).

## Mise à jour du 12/12/2026 : histoire guidée et parcours WATW (proposition, à valider)
Voir `histoire-guidee.md`. Corentin demande une histoire guidée « comme Pokémon » (une mission principale, 3
secondaires au plus) et, après Saint-Barth, le parcours réel de Wrestling Around The World (2014-2016), qui
remplacerait l'ordre USA, Japon, Russie, Afrique et les lots de nations ci-dessus. Le champion de l'Afrique
(Sénégal) s'appelle **Roky** (Corentin, 12/12). Les idées de Corentin sur les 24 personnages récurrents sont dans
la page « Les personnages du monde » (https://claude.ai/artifact/JCWHzZEua6nZjEFV1JxP4e) et résumées dans
`histoire-guidee.md`, partie 6.
