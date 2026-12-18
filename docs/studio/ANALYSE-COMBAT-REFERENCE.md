# Analyse du combat d'un jeu de référence (concurrent)

Rédigée le 18/12/2026 par la session du Mac de Corentin (« JARVIS · Génération automatique prompts »), à partir de 4 vidéos
(un match classé de 2 min 38, un match de carrière, un entraînement contre un mannequin, les pages d'aide), images extraites
toutes les 0,5 s. Rangée ici par la discussion « Prime Time partout » pour la discussion du Tapis Libre
(`docs/monde-ouvert/prompt-tapis-libre-nouveau-combat.md`). Les captures restent sur le Mac, hors git.

**Règle** : on reprend le **fonctionnement**, jamais leurs visuels, leurs noms, leurs textes ni leurs sons. Les mots anglais
ci-dessous (double leg, sprawl, snap…) sont les termes courants de la lutte : dans WBC, ils prennent nos noms de prises.
Repères : [vu] observé en jeu, [règles] lu dans leur aide, [déduit] conclusion de l'analyste.

## 1. Les commandes
- **Stick** (bas gauche) : se déplacer (avancer, reculer, tourner autour). Réglage « suit le pouce » ou « fixe ». [vu, règles]
- Avec un bouton, la direction du stick choisit une variante : snap + direction (faire glisser l'adversaire sur le côté quand il
  entre), sprawl + stick (arrêter une glissade), tir + direction (sortir la tête quand on est bloqué), feinte + direction. [règles]
- Au sol : le stick donne le sens du roulé pour sortir d'une mise en danger, et tient le tombé dans le sens d'une flèche. [règles]
- **8 boutons en arc** (main droite), 2 gros colorés et 6 petits : [vu, règles]
  - **Tir** (le plus gros) : l'attaque principale (double jambe). Appui long : relever la tête en restant fléchi. Dessous au sol :
    se relever et partir (échappement).
  - **Sprawl** (gros) : LA défense aux jambes (hanches en arrière). Appui long : remonter. Au sol, dessous : contre la
    demi-nelson ; dessus : hanches en arrière, ce qui bat le switch.
  - **Snap** : tirer la tête vers le bas, à portée de bras ; sert aussi à passer derrière quand l'adversaire entre. Au sol, dessus :
    aplatir ; dessous : renversement.
  - **Feinte** : fait « mordre » l'adversaire. Dessous au sol : feinte de relevé.
  - **Simple jambe** : on attrape la jambe, puis on tient un côté avec le stick.
  - **Cheville** : sur la jambe éloignée, demande un angle.
  - **Projection** : depuis un verrouillage du buste, appui long pour soulever et jeter. Au sol, dessus : demi-nelson (mise en
    danger puis tombé). Ramène aussi au tapis un adversaire qui se relève.
  - **Post** : main posée sur l'adversaire pour bloquer et garder la distance.
- Boutons un peu transparents, éteints pendant le compte à rebours et les replays ; celui qu'on vient d'utiliser s'entoure
  brièvement d'un anneau. [vu]
- **Deux dispositions** : classique ; défense (sprawl agrandi, bouton de remontée juste à côté pour enchaîner sans déplacer le
  pouce, feinte en haut en petit glissement). Manette prise en charge. [règles]
- Appui court : attaques, snap, feinte, post. Appui long : sprawl tenu puis lâché, tir tenu (tête), projection tenue (soulever).
- En haut à gauche : pause, et **Provocation**, qui joue la célébration équipée.

## 2. Debout
- Départ sur deux traits au centre (un par lutteur), compte à rebours 3-2-1, coup de sifflet, puis « lutter ». Après chaque
  action, retour au centre. [vu]
- **La distance d'abord** : chaque attaque a une portée (double jambe à longueur de bras). Hors de portée, l'action ne part pas
  et un message dit « trop loin, viens poitrine contre poitrine ». [vu, règles]
- Pas de bouton de prise de main : le contact passe par le snap, le post et le verrouillage du buste (en corps-à-corps), d'où
  la projection par appui long. [règles]
- **La jauge d'équilibre, cœur du système** : une petite barre au-dessus de chaque lutteur (pleine, basse en orange, très basse
  en rouge). Elle baisse quand on se fait snapper, qu'on mord sur une feinte ou qu'on rate un tir. Barre basse = takedown
  facile. Le tutoriel apprend : **préparer (snap ou feinte), puis tirer**. [vu, règles]
- Une attaque réussit selon : la **distance** ; l'**équilibre** adverse (l'avoir fait baisser) ; l'**angle** (surtout la cheville :
  frapper quand son pied éloigné avance, sinon « pas d'angle : rapproche-toi ou reviens en arrière », très fréquent) ; le
  **timing** (contre un adversaire équilibré qui ne vient pas, l'attaque échoue ; elle passe s'il avance ou vient d'être
  déséquilibré). **Pas de jauge d'endurance vue.**
- **Défense** : le sprawl, fenêtre très courte ; le replay d'un échec affiche le retard (« sorti 0,4 s trop tard »). Autres
  contres : snap juste avant que le double jambe touche ; passer derrière un adversaire qui entre ; après un snap, se relever
  dans la demi-seconde. [vu, règles]
- Signal du bon moment : un bandeau rouge « … maintenant » avec le bouton à presser, ou une bulle au-dessus des lutteurs avec la
  touche. Retours : « défendu », le nom du sprawl avec un qualificatif (bien posé, hanches basses), « tir contré » (pas de point,
  le tireur est bloqué). [vu]
- Situations intermédiaires, chacune avec un titre d'environ 1 s : mêlée (les deux emmêlés après une attaque à moitié
  défendue), sortie par le côté, fauchage, glissade par le côté, tête tirée vers le bas, « sorti » (dégagé par l'arrière, bras
  libre pour tirer tout de suite). [vu]

## 3. Transitions et sol
- En classé et en tournoi : **aucune phase au sol**. Après un takedown : +3, un court replay, retour debout au centre. [vu]
- Le sol est une option « bêta » : désactivée par défaut en ligne, activable par l'hôte en partie privée, et soi-même en
  carrière et en match libre ; contre l'ordinateur : activé, désactivé ou tutoriel. [règles, vu]
- Quand il est activé : **dessous** : se relever et partir (échappement +1), switch ou renversement pour passer dessus (+2),
  feinte de relevé, contre de la demi-nelson, une fois sur le dos tenir le pont et rouler dans le sens d'une flèche.
  **Dessus** : aplatir, hanches en arrière (bat le switch), demi-nelson (mise en danger +2 puis tombé), ramener au tapis un
  adversaire qui se relève, tenir le tombé (stick dans le sens de la flèche). Le tombé gagne. [règles]
- Fins d'action sans point : switch raté (dessus trop loin derrière), verrouillage d'entrejambe mal timé (on se sépare), sortie
  du tapis pendant une mêlée.

## 4. À l'écran [vu]
- En haut au centre : deux cartouches de couleur (pseudo, score), le chrono entre les deux, un liseré sous celui qui mène.
- En haut à droite : la règle de fin (« écart de 10 », « premier à 7 ») ; en classé, les points à gagner ou perdre ; en
  carrière, le temps de jeu et les takedowns concédés. Une pastille « passivité » sur le lutteur averti.
- Au-dessus des lutteurs : la barre d'équilibre ; le **nom de l'action en grand** (~1 s) avec une petite ligne d'explication.
- Aides : bandeau rouge « maintenant », bulles d'astuce, traits de départ. **Ni cercle de portée ni flèche debout** ; la flèche
  n'existe qu'au sol.
- Entraînement : un panneau à gauche rappelle le coup travaillé (étapes numérotées, touche, « maintenir », moment où frapper).
- **Replays** : après chaque takedown, au ralenti, sous un autre angle, « touche pour passer » ; après un takedown subi, un
  encart explique comment l'arrêter (touche, retard mesuré). Désactivables. Pas de ralenti pendant l'action.

## 5. Règles de points [règles, vu]
- Takedown +3 (une projection compte comme un takedown) ; pousser hors du tapis (deux pieds dehors) +1 ; « sorti » +1 ; tir
  contré 0. Au sol : échappement +1, renversement +2, mise en danger +2, tombé = victoire.
- **Fin par écart** : 10 points d'avance (15 en tournoi) ; en début de carrière, « premier à 7 ». Durées : classé 1 période de
  1 min 30 ; tournoi 2 × 1 min ; carrière et privé 3 min. Pas de plafond. À la sirène, celui qui mène gagne ; égalité : le
  prochain point gagne.
- Type de victoire : décision (1 à 7 points d'écart), large (8 à 9), par écart (10 et plus).
- **Passivité** : reculer, tourner en rond, attendre au bord s'additionnent sur le match : avertissement, puis +1, +1, +2 pour
  l'adversaire. Avancer et enchaîner de vraies attaques efface le compteur ; reculer pour souffler entre deux attaques ne
  compte pas ; ne faire que défendre pendant 3 attaques adverses sans en tenter une compte aussi.
- **Chrono de tir** : si personne ne marque pendant 30 s, le moins actif a 20 s pour marquer, sinon l'autre prend 1 point.
- Pas de choix de position : départ toujours debout.

## 6. Rythme [vu]
- Un échange dure 2 à 5 s, puis ~3 s de replay et ~1 s de retour au centre : 10 à 12 échanges dans 1 min 30.
- Rapide : une attaque part en moins d'une demi-seconde ; la fenêtre de sprawl se compte en dixièmes de seconde.
- Messages d'erreur en surimpression, avec une ligne qui dit quoi faire : « trop loin », « pas d'angle », « pas de switch »,
  « pas de point », « écrasé », « défendu ».

## 7. L'ordinateur
- Écran de choix : ce qu'il fait (tout, ou un seul type d'action) ; niveau de 0 à 12 (chiffres du vert au rouge, une phrase par
  niveau) ; écart de 10 ou 15 ; sol activé, désactivé ou tutoriel ; arène. [vu]
- D'un niveau à l'autre : probablement la vitesse de réaction et la fréquence des attaques [déduit]. Début de carrière :
  adversaire passif ; entraînement : mannequin immobile.

## 8. Ce qui rend ce combat agréable et lisible (avis de l'analyste)
1. **Une seule jauge**, l'équilibre, au-dessus de chaque lutteur : « fais baisser sa barre (snap, feinte), puis attaque ». On
   comprend sans tutoriel.
2. **Le jeu nomme chaque action et explique chaque échec** : un grand titre, une ligne « ce qu'il fallait faire », un replay qui
   mesure le retard au dixième.
3. **Un rythme court et cadencé** : compte à rebours, échange de 2 à 5 s, replay, retour au centre ; caméra fixe et large ;
   chaque échange est un petit duel lisible.
4. **La défense est un réflexe** : un gros bouton, un bandeau « maintenant » au bon moment ; très satisfaisant.
5. **Des règles qui poussent à attaquer** (passivité, chrono de tir, écart de 10) ; le sol optionnel garde le jeu accessible.
