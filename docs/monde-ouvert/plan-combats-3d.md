# Plan : les 5 mécaniques de combat 3D (Corentin, 14/12/2026)

Corentin valide les 5 idées et leur intégration (ou le remplacement des combats actuels). Maquettes :
https://claude.ai/artifact/GMdMgreJmKBKA2kNxZRLiB. But : faire de WBC le meilleur jeu de lutte grâce à ses combats.
Contrainte : les vidéos au club ne peuvent se faire que **dans la semaine**, pas tout de suite. Rien de ce qui suit ne
les attend pour démarrer.

Une « soirée » = une étape de travail avec Claude, terminée par les tests, un commit et une explication.

**Ajout du 22/12/2026 (réponse D1 de Corentin, studio-commun n° 43)** : les combats principaux du monde passent au Tapis Libre,
les autres modes deviennent des petits défis ou des missions secondaires. Cela change le tableau ci-dessous (le Tapis-Échiquier
ne devient plus le combat du monde). Plan proposé, en attente de ses réponses : `plan-d1-tapis-libre.md`.

## Qui remplace quoi

| Aujourd'hui | Demain | Quand |
|---|---|---|
| Défis lancés dans le monde (actions sur les personnages) | **Idée 3 · Cercle de Poussière** : combat éclair sur place | Lot 2 |
| Combat de cartes BD (cases, glissés, vidéos gros-plan) | **Idée 4 · Tapis-Échiquier** : même moteur, affiché sur un tapis en diorama | Lot 3 |
| Rien pour le sumo, le laamb, les luttes à la ceinture | **Idée 2 · Main à Main** | Lot 4 |
| Combat au chrono sur le tapis (rangé le 11/12, réservé à Malik) | **Idée 1 · Tapis Libre**, aussi en ligne entre amis | Lot 5 |
| Combats des maîtres (aujourd'hui des combats BD normaux) | **Idée 5 · Ciné-Lutte au tambour** | Lot 6 |

L'ancien affichage reste en secours tant que le nouveau n'est pas validé sur iPhone (même moteur, même sauvegarde).
**Décision de Corentin (QCM du 14/12/2026)** : une fois le Tapis-Échiquier validé, le combat BD est **remplacé complètement** (il disparaît). Avant le lot 0 : d'abord la fiche de tournage.

## Lot 0 · Le socle commun, sans vidéo (cette semaine, 5 à 7 soirées)

1. **Le lecteur de clips à deux.** Il lance les deux lutteurs à la même image, les cale sur un point commun et
   « recale » l'attaquant en 0,3 s. Il ajoute l'IK simple (mains posées sur l'adversaire, pieds collés au tapis). Les tests
   restent sans affichage. Fichiers : `src/monde/animations.ts` (à étendre), nouveau `src/moteur/clip-a-deux.ts`.
2. **La sensation d'impact.** Image figée 80 ms, tremblement, caméra qui se rapproche, poussière ou sable selon l'arène.
   Les réglages existent déjà dans `REGLES.combatChrono.ecran` : on les met en commun.
3. **La preuve en une prise, version « poses ».** On fabrique la double jambe en 3 versions (réussie, bloquée, contrée), à
   partir des poses par phase déjà réglées (`REGLES.monde.action.actions`). Elle est jouée sur deux personnages à squelette
   au club de Saint-Barth. **Tu la regardes sur ton iPhone** : c'est le premier rendez-vous de validation.
4. **Alléger et charger à la demande.** Les mouvements sont enregistrés sans les doigts, à 20 images par seconde, dans
   des fichiers à part, chargés prise par prise (comme Genshin). Un seul moteur d'affichage 3D est réutilisé, pour
   ménager l'iPhone.

   **Étapes 1 à 4 faites le 14/12/2026** (sans affichage dans le jeu, rien de publié) :
   - lecteur : `src/moteur/clip-a-deux.ts` (versions, recalage, mains posées, pieds au sol ; un corps couché ne passe
     jamais sous le tapis) ;
   - impact : `src/moteur/impact.ts` (`REGLES.combat3d.impact` : arrêt, secousse, zoom, poussière par sol) ;
   - preuve : `src/monde/scene-clip.ts` + page `outils/preuve-prise/` (`node outils/preuve-prise/construire.mjs`) ;
   - fichiers : `src/moteur/clip-fichier.ts`, `public/clips/double-jambe.json` (23 Ko, 20 images/s ; refait par
     `npx tsx outils/clips/cuire.ts`, un test vérifie qu'il est à jour) ; la scène les charge à la première demande.
   Retour de Corentin sur la planche (14/12, QCM) : bloquée = plongeon stoppé puis les deux en garde ; contrée = ralenti ½
   pendant le contournement, fin à plat ventre / à genoux mains sur le dos ; corps solides (pas de moteur physique complet).
   Fait : `solidifier` et `pousseeLisse` (clip-a-deux.ts), `horloge` avec ralentis (impact.ts), tests associés.
   Essai demandé (14/12) : 4e version « écrasée » (sprawl, l'attaquant à plat ventre, le défenseur en planche, mains sur
   ses épaules). Si Corentin la préfère, elle remplace la bloquée ; sinon on la retire et l'on garde la bloquée.
   **Décision (14/12)** : les 4 plaisent. L'écrasée devient la défense ; la bloquée sert quand les deux jouent la même
   famille et que personne ne marque (`versionDuDuel`). Chaque nouvelle prise aura donc 4 versions (à filmer au lot 1).
   Reste : le regard de Corentin sur iPhone (rendez-vous de validation), puis le lot 1.
5. **Les règles communes** dans `config.ts`, avec leurs tests :
   - la jauge d'ascendant et la Grande Prise ;
   - le signal or (contrer) ou rouge (s'échapper) ;
   - la recharge par famille selon l'endurance ;
   - le passeport de tournée ;
   - **une règle par style**. Lutte de plage : victoire à 3 points, 1 point pour une sortie ou une chute, et pour une
     projection sur le dos 3 points si les deux épaules touchent, 1 seul si une seule touche (ta règle du 09/12). Sumo :
     sortir fait perdre. Laamb : une mise au sol gagne. Gréco : pas de jambes.

   Une simulation `/equilibrage` vérifie qu'aucun style ne casse le jeu.

   **Fait le 14/12/2026** : `src/moteur/combat3d-regles.ts`, `REGLES.combat3d`, `tests/combat3d-regles.test.ts`
   (réponses de Corentin : laamb, sortie = on reprend ; libre et gréco, deux épaules = 5 points ; écart 10 / 8 ; une grosse
   prise ne se contre presque jamais). La simulation `/equilibrage` viendra quand les styles seront jouables.

## Lot 1 · Le tournage au club (dans la semaine, quand tu peux)

> **Rappel demandé par Corentin (14/12/2026) : étape importante, à lui rappeler** à chaque discussion qui reprend les
> combats 3D, jusqu'à ce qu'il dise « vidéos prêtes ».

**15/12/2026 : vidéos tournées** (Google Drive, `WBCStudioV3/12_Integration_Claude/VideoReferenceCombat3D` ; toutes de face
puis toutes de profil ; German suplex non filmé). Prompt de lancement de la discussion suivante :
`docs/monde-ouvert/prompt-lot1-videos.md`. Planche d'une prise : `outils/preuve-prise/planche.mjs` + `planche.py`.

**15/12/2026 : inventaire validé par Corentin** (temps de la vidéo de profil ; deux téléphones filment en même temps,
l'attaquant est en blanc). « — » : rien à faire, vidéo manquante ou autre usage.

| Prise | Profil / face | Réussie | Écrasée | Contrée | Bloquée |
|---|---|---|---|---|---|
| Double jambe | 7708 / 1111 | 0:09 | 0:34, 0:47 | 0:58, 1:14, 1:23 | 0:23 |
| Simple jambe | 7709 / 1112 | 0:04 | 0:33, 0:46 | 1:16 | 0:19 |
| Ceinture arrière | 7710 / 1113 | 0:03 | 0:46, 1:14, 1:23 | 1:50 | 0:18 |
| Arraché | 7711 / 1114 | 0:08 | 0:33 | 0:50 | 0:24 |
| Tour de hanche | 7712 / — | 0:03 | 0:26, 0:39 | 1:06 | 0:18 |
| Bras roulé | 7713 / — | 0:04 | 0:28 | 0:39 | 0:20 |
| Sprawl | 7714 / 1117 | 0:17 | 0:32, 0:42, 0:50, 1:04 | 1:15 | 0:25 |

Face = profil + : 1111 2,66 s ; 1112 1,94 ; 1113 2,05 ; 1114 −4,64 ; 1117 −4,67 ; 1118 −2,69 ; 1120 −2,88. Poussée hors du
cercle (7715 / 1118) : 0:05 pousser puis tirer, 0:10 rotation, 0:27 repousser, 0:32 se faire pousser, 0:35 tirade de bras,
0:42 tirage vers le bas. Garde à deux : 7716 / 1120, 7717. Seul : 7718 / 1121 entrées sur le tapis ; 7719 / 1122
célébrations et défaites ; 7720 / 1123 sumo ; 7721 / 1124 danses ; 7722 / 1125 entrée de laamb. Inutiles : 1115, 1116.

**Double jambe en 3D d'après la vidéo : validée par Corentin le 15/12/2026** (les 4 versions ; maquette privée :
https://claude.ai/artifact/P1P8cdYxQU4dVLwrjasbdg), simple jambe validée le même jour.

**16/12/2026 : toutes les prises du lot 1 sont dans la même maquette** (34 scènes), à la demande de Corentin. Faites par des
agents (un par prise), relues par d'autres face aux vidéos, corrigées, puis revues. **Validées par Corentin le 16/12/2026**
(« tout est validé »). Restaient incertains : les fins de la ceinture arrière réussie et écrasée (hors du cadre des vidéos), le tour de hanche et le
bras roulé (filmés de profil seulement : la profondeur est déduite). Contrôle d'ensemble : `tests/prises-lot1.test.ts`.

**16/12/2026 : 22 scènes solo ajoutées à la même maquette** (onglet « Scènes solo ») : 5 entrées, 5 victoires, 3 défaites, 4 sumo,
5 laamb. Même méthode, un agent par famille puis un relecteur. **Validées par Corentin le 16/12/2026** (« masterclass, je valide »),
avec une correction : les danses 1, 2 et 3 du laamb sont une seule et même danse. Elles sont réunies (`laamb-danse`, 14 s, un seul plan
de la vidéo) et la 4e s'appelle « Frappe au sol » (`laamb-frappe`) : 20 scènes solo en tout. À savoir : l'acrobatie de
victoire est filmée sur le partenaire en rouge, mais jouée par le lutteur bleu ; la branche et la bouteille des danses de laamb, ainsi
que les expressions du visage, ne sont pas montrées ; les longues attentes des vidéos sont raccourcies ; le 3e lever du shiko n'est
pas repris. Si un jour ces scènes s'enchaînent avec d'autres : couper net, car certains angles finissent avec un tour de plus.

**16/12/2026 : essai sur iPhone réussi** (Corentin : « ça rend très bien »). **La garde est faite** (onglet « Garde » de la même
maquette), d'après sa description et la vidéo des poussées (7715 / 1118 : 27 à 29 s, 40 à 41,5 s ; posture vérifiée sur 7717) :
`garde-base`, `garde-avancer`, `garde-tourner` (`outils/clips/`), en boucle. Les prises gardent leur propre garde de départ, déjà
validée : au lot 2, passer de l'une à l'autre en fondu. **Le german suplex attend ses vidéos** : il s'ajoutera plus tard, rien ne
l'attend. Sans ffmpeg, les images d'une vidéo s'extraient avec Chrome (`extraire.mjs`, kit hors dépôt).

Méthode validée, à refaire pour chaque prise :
1. extraire 10 images par seconde, profil et face (hors dépôt) ;
2. relever les poses en degrés dans `outils/clips/<prise>.ts` (chaque corps placé par son bassin) ;
3. `npx tsx outils/clips/ecrire.ts` (les range dans `clips-releves.ts`, les effets dans `config.ts`) puis `npx tsx outils/clips/cuire.ts` ;
4. photographier la 3D aux mêmes instants que la vidéo, la mettre dessous, corriger. La planche reste privée.

**Fiche de tournage** (à ouvrir sur le téléphone, une case par vidéo) : https://claude.ai/artifact/NswS4SkFHMmpVsqPSgRwwx

**Simple jambe en 3D d'après la vidéo : validée par Corentin le 15/12/2026** (4 versions, même maquette que la double jambe).
Réglages à connaître : l'écrasée et la contrée prennent l'autre jambe sur la vidéo, elles sont jouées en miroir pour garder le
même début dans les 4 versions ; la roue de la contrée est ralentie (0,6) ; la fin de la contrée reprend le porté de la double
jambe, rôles échangés ; la vue s'élargit pendant la roue (`impact.vues`) pour que les pieds restent à l'écran du téléphone.
Pour ajouter une prise à la maquette : un bouton dans `outils/preuve-prise/index.html`, ses 4 phrases dans `main.ts`. Prochaine : la ceinture arrière.

- **Les 10 prises d'abord** : double jambe, simple jambe, ceinture arrière, arraché (bras-tête), tour de hanche, bras roulé,
  german suplex, sprawl (la défense), le contre sur double jambe, la sortie du cercle (poussée).
- **Chaque prise en 4 versions** : réussie, écrasée (la défense), contrée, bloquée (même famille, personne ne marque). Plus la garde (10 s de mouvement en garde) et les
  rituels d'entrée (salut, et si possible un shiko de sumo et un bàkk de laamb, une seule personne à la fois).
- **Comment filmer.** Téléphone fixe sur un pied, à 3 ou 4 m, de côté, en plein cadre. Bonne lumière, 60 images par
  seconde si possible. Un lutteur en rouge et l'autre en bleu (des maillots bien différents). Chaque prise filmée 2 fois,
  de face et de profil. 3 à 8 secondes par prise, debout au départ et à la fin.
- **Mains bien visibles.** C'est le point faible de ces outils : ils perdent les mains quand les corps sont très collés.
- Tu déposes les vidéos (je te donnerai la marche à suivre pas à pas).

**Puis, sans toi** : je passe 2 prises dans 2 ou 3 outils de capture (QuickMagic a un essai gratuit de 15 s par jour ;
Plask, mimem.ai). Je compare avec la version « poses » du lot 0. On garde la meilleure méthode pour toutes les prises.
Si aucun outil ne gère bien les corps collés, on garde les poses du lot 0, nettoyées à la main à partir de tes vidéos
image par image (l'outil `outils/plans-action/` le fait déjà).

## Lot 2 · Idée 3, le Cercle de Poussière (4 à 6 soirées)

- La plage de Saint-Barth et Malik d'abord : « Défier », le cercle d'or qui se trace, 3 passants en ronde.
- Un combat éclair de 3 échanges : tu touches une partie du corps de l'adversaire (4 zones invisibles accrochées aux os),
  ou tu glisses sur le bouton.
- Les signes qui trahissent l'adversaire (ses hanches qui baissent avant sa double jambe).
- Le passeport (un tampon par victoire), la série de jours, les 5 disciples avant le maître.
- Pendant le duel : finesse d'image baissée, ombres sur les deux lutteurs seulement, pour rester fluide.
- Puis 1 soirée par nouveau lieu (Dakar, Japon, Central Park…).

**Plan détaillé, validé par Corentin le 16/12/2026** (branche `claude/lot2-cercle`, partie du lot 1 et de main) :
1. **Le duel, en maquette privée** : toi contre Malik sur l'Île du Sable, 3 points ou 45 secondes, tu touches une zone, la prise part.
   Règles `src/moteur/duel-eclair.ts`, scène `src/monde/scene-duel.ts` et `plage-duel.ts`, page `outils/cercle-poussiere/`
   (`node outils/cercle-poussiere/construire.mjs`). **Faite le 16/12/2026, à essayer par Corentin** (maquette privée) :
   https://claude.ai/artifact/HuftRtNNby8zVkYQqAERXL
2. **Les signes et la défense** : les gestes de Malik annoncent son attaque ; on contre (or) ou on s'échappe (rouge).
3. **Dans le monde**, en version d'essai : « Défier », le cercle d'or, 3 passants en ronde.
4. **Les récompenses** : tampon au passeport, série de jours, 5 disciples avant le maître.
5. **La fluidité**, puis l'essai sur iPhone.

**Version 2 du duel (16/12/2026), d'après les retours de Corentin**, faite dans la même maquette (règles : CAHIER, « Cercle de
Poussière ») : prises où l'attaquant tombe le premier sur le dos retirées, zones rouge / dorée / brillante, feintes, attaques de Malik et
défense, esquive, sortie du cercle, passivité, endurance, trois styles, adaptation, Grande Prise, cartes. L'étape 2 du plan est donc
comprise. Le mode en ligne (demandé par Corentin) viendra après : chaque attaque a déjà une qualité, et l'autre joueur un nombre de
zones à valider. **Validée par Corentin le 16/12/2026**, garde corrigée (mains au bassin, dos penché). **Prochaine étape, à sa demande :
le duel dans le mode Online du Hall** (prompt de lancement : `docs/monde-ouvert/prompt-duel-en-ligne.md`), avant « Défier » dans le monde.

**Adresse de l'écran du duel en ligne (choisie le 16/12/2026, discussion « Modes de combat 3D », branche `claude/modes-combat-3d`)** :
`ouvrirDuelEclair()` dans `src/page/ecrans/duel-eclair.ts` (sans argument : ouvre l'accueil du duel, créer une salle ou entrer un
code). La tuile du Hall (discussion « Carte du mode Online dans le Hall ») l'appelle telle quelle ; tant que l'écran n'est pas sur main,
la tuile peut rester « bientôt ».

**Duel en ligne, plan validé par Corentin (16/12/2026, QCM)** : A) les règles à deux et les robots ; B) le réseau, sur le modèle du
combat au chrono (pas de changement du serveur) ; C) l'écran `ouvrirDuelEclair()`, Or & Émail, aperçu iPhone.
**Étape A faite le 16/12/2026** : `duelADeux`, `vue`, `niveauDeDivision` (`duel-eclair.ts`, mêmes fonctions qu'en solo avec `qui`),
réglages `REGLES.combat3d.duel.deux`, tests et robots `tests/duel-deux.test.ts`. Mesures (robots, 120 à 200 duels) : deux bons joueurs,
37 s en moyenne, 1 duel sur 6 au temps ; une brillante bloquée 1 fois sur 3 par un bon joueur ; « tourner à chaque signe » 42 %,
« feinter dès que possible » 57 %, « toucher dès que ça s'ouvre » et « ne jamais attaquer » 0 %. À savoir : à niveau de jeu égal, un
Bronze bat un Maître 9 fois sur 10 (chacun garde la largeur de sa division : choix de Corentin, à revoir s'il le souhaite).
**Étape B faite le 16/12/2026** : `src/moteur/duel-ligne.ts` (`HoteDuel`, `InviteDuel`, messages, `jouerGeste`), réglages
`REGLES.combat3d.duel.deux.ligne`, tests `tests/duel-ligne.test.ts` (fil simulé : retard, pertes). Le fil est celui du combat au chrono
(`tapis-fil.ts`, sujet `duel`) : aucun changement du serveur. L'invité joint à chaque geste ce qu'il voyait (la zone et son âge) ; l'hôte
le juge à cet âge (jamais plus de 0,5 s de retard), attend encore 0,35 s un geste parti à temps (signe, défense), et rend la main à
l'invité s'ils ont attaqué presque ensemble et qu'il avait touché le premier. Une prise attend la fin sur les deux écrans (9 s au plus).
Mesure (robots de même niveau, 80 duels) : l'hôte gagne 53 à 61 % des duels jusqu'à 0,2 s de retard dans chaque sens.
**Étape C faite le 17/12/2026** : l'écran du jeu `ouvrirDuelEclair()` (`src/page/ecrans/duel-eclair.ts`) : créer une salle (code de
5 lettres) ou entrer un code, choisir son style, le duel, la fin, la revanche, le ✕ pour quitter. L'écran est partagé avec la maquette
(`src/page/duel/ecran-duel.ts`, `duel.css`, pilotes `pilote-solo.ts` et `pilote-ligne.ts`) : la logique n'existe qu'une fois. La scène 3D
part dans `monde.js` (`src/monde/scene.ts` exporte `lancerDuel`). Rien ne l'appelle encore dans le jeu : la tuile du Hall (autre
discussion) le fera. Essai à deux navigateurs : `node outils/apercu-jeu/essai-duel.mjs` (l'aperçu charge l'écran, `window.__duelEclair`).
Maquette mise à jour (même lien) avec un bouton « En ligne (essai) » : le téléphone joue l'invité, un robot l'hôte, à travers un faux
réseau (0,12 s de retard, 1 message sur 20 perdu). Limites : l'ami apparaît avec le modèle de Malik ; il faut deux vrais téléphones et
la version de test en ligne pour essayer les relais.
**Retours de Corentin sur l'essai en ligne (17/12/2026)** : le robot était trop rapide, la défense trop courte, pas de retour au toucher.
Fait le même jour (QCM) : robot « humain » selon le niveau ; défense en ligne +30 % ; vibration, éclair de couleur et son ; un toucher à
côté ne compte pas, une zone ratée arrête la défense ; contrer demande 2 zones ; la **combinaison d'attaque** (2 zones après la première,
pour les deux épaules, partout). Mesures (robots au temps de réaction d'un vrai doigt, 0,5 s) : deux bons joueurs, 45 s en moyenne,
une brillante bloquée 1 fois sur 4 ; « tourner à chaque signe » 49 %, « feinter dès que possible » 59 %.

**« Défier » dans le monde, plan validé par Corentin (17/12/2026, QCM)** : le duel éclair **remplace le combat de cartes de Malik** au
club, ouvert à tous ; fondu puis la scène du duel ; mêmes gains qu'avant (25 pièces, 5 victoires payées par jour, la Montre) ; ses
5 paliers deviennent les niveaux (1re et 2e victoires : Tranquille, 3e et 4e : Sérieux, 5e : Redoutable) ; « Mon lutteur » seulement ;
le duel se joue **au club**, sur un décor du dojo. Étapes : 1) le décor du club ; 2) brancher Malik ; 3) essai complet, aperçu iPhone.
**Étape 1 faite le 17/12/2026** : `src/monde/club-duel.ts` (la vraie salle du dojo du monde, dessinée par `dessinerSalle`, le tapis bleu,
le cercle d'or, Darius, l'arbitre et une lutteuse du club qui regardent), `lancerDuel(c, { decor: 'club' })`. Angle de vue plus large
au club, et la salle tournée d'un quart de tour : la caméra de côté ne passe ni derrière un mur ni contre un meuble.
**Étape 2 faite le 17/12/2026** : Malik branché (`ouvrirDuelMalik`, `src/page/ecrans/malik-duel.ts`) ; son bouton « Lutter », sa phrase
(le duel, son niveau), ses gains d'avant ; `niveauDuelMalik` (`src/moteur/malik.ts`). Essai : `node outils/apercu-jeu/essai-malik.mjs`.
Reste ouvert : « S'entraîner avec lui » (un lutteur du club contre Malik) est encore un combat de cartes.
**Règlements (Corentin, 17/12/2026, QCM)** : lutte olympique par défaut au club (2 / 1 / 4 points, 10 d'écart, 1 min 30), plage en option ;
sur le sable, Christophe, le vieux pêcheur (modèle « aventurier » en attendant le sien) et Enzo Varga proposent la lutte de plage, sans
gain pour l'instant. **Étape A faite** : `reglement` dans `duel-eclair.ts`, `REGLES.combat3d.duel.reglements`, le choix chez Malik.
**Étape B faite (17/12/2026)** : `duel-monde.ts` (l'écran d'un duel contre un personnage du monde, partagé par Malik et la plage),
`duel-plage.ts`, choix « Lutte de plage » chez Christophe, le pêcheur, Enzo (`rival-sable`). Essai : `PLAGE=port-pecheur node
outils/apercu-jeu/essai-malik.mjs`.

## Lot 3 · Idée 4, le Tapis-Échiquier (6 à 9 soirées) : remplace l'affichage du combat BD

- Ajouter la **position** aux règles du combat (debout au centre, au bord, débordé, au sol). C'est un vrai changement du
  moteur (`src/moteur/combat.ts`) : tests, puis simulation `/equilibrage`. Ça prend 2 à 3 soirées à lui seul.
- Le diorama : on part de `src/monde/hologramme.ts`, qui sait déjà afficher les deux lutteurs et l'arbitre. On y ajoute
  les cases, le glissé du pion et la petite carte du combat.
- Les médaillons de prises et la « seconde chance » pendant la scène.
- La bibliothèque de prises du lot 1, avec une astuce pour en fabriquer moins : une prise se joue aussi en miroir, et ses
  versions bloquée et contrée partagent la même réaction.
- Les cartes, les quêtes, la collection et l'équilibrage ne changent pas.

## Lot 4 · Idée 2, Main à Main (6 à 9 soirées)

- La lutte de mains : pousser, tirer et tourner au pouce, avec le disque d'équilibre et le point doré.
- **Sumo au Japon** : le tachi-ai au départ, et sortir du cercle fait perdre.
- **Laamb au Sénégal** : la prise au pagne et à la ceinture, et une mise au sol fait gagner.
- Le carnet de tournée garde la « garde » de chaque adversaire battu.
- Il faut des illustrations, qui seront proposées sur une page « Pièces à joindre » : l'arène de sumo, l'arène de laamb, et
  les lutteurs en tenue de sumo et de laamb.

## Lot 5 · Idée 1, le Tapis Libre (10 à 14 soirées) : remplace le combat au chrono

- On reprend l'écran du tapis déjà présent sur main (`src/page/ecrans/combat-tapis.ts`, `src/monde/tapis.ts`), PAS la
  vieille branche.
- On y ajoute l'accrochage (l'anneau d'or), le signal or ou rouge, l'esquive qui annule une prise, la Grande Prise filmée
  et le ralenti de fin.
- On l'ouvre à tous les adversaires, puis en ligne entre amis (`tapis-ligne.ts` existe déjà). Ce qui touche au serveur ne
  marche dans la version de test qu'après la publication du soir.
- Puis la lutte au sol (ta demande du 09/12) et le folkstyle « dessus / dessous ».

**17/12/2026 : nouvelle direction pour le Tapis Libre** (discussion « Nouveau mode : combat libre sur le tapis », branche
`claude/mode-tapis-libre`). Corentin a envoyé la vidéo d'un jeu mobile de lutte libre : on en reprend la façon de jouer (joystick,
boutons de gestes, barre d'équilibre), à notre façon, sans rien copier. Ses choix (QCM) : téléphone à l'horizontale ; nom « Tapis
Libre » ; les 7 gestes de la vidéo plus nos prises filmées, tous ouverts pour tester (ensuite : le type du lutteur ouvre des gestes,
son niveau augmente ses chances) ; règles de la vraie lutte libre, Folkstyle à l'étape 2 ; lutte au sol, endurance, Grande Prise,
ralenti sur les chutes, scènes 20 % plus rapides, bras levé puis scène du gagnant et du perdant.
Étape 1 faite : maquette privée (https://claude.ai/artifact/BqJsbDmLo5aBAstSDc2cw3, même lien à chaque version ; `outils/tapis-libre/`,
`node outils/tapis-libre/construire.mjs`, on ne publie que les fichiers utiles : le script, le style, les 6 modèles de la salle et les prises jouées), règles `src/moteur/tapis-libre.ts`,
scène `src/monde/scene-tapis-libre.ts`, `tests/tapis-libre.test.ts`. L'ancien combat au chrono (`combat-chrono.ts`,
`combat-tapis.ts`) n'est pas touché. Règles : CAHIER, « Tapis Libre ». À filmer un jour : le retournement et le relevé au sol.

**17/12/2026, version 2 après l'essai iPhone de Corentin.** Ses retours : un pied hors du cercle rouge = 1 point ; jamais de
téléportation (retour au centre en marchant, chrono arrêté, l'arbitre fait signe) ; l'arbitre toujours visible, au fond ; il se faisait
bloquer à chaque fois et ne comprenait pas le sol ; il veut des voyants, des couleurs, des éclats sur le lutteur. Ses choix (QCM) :
défense automatique, avec un réglage « À la main » à deux boutons guidés pour les experts ; trois gros boutons (Jambes, Projection,
Pré-action : feinte de loin, tirade de bras de près, tête claquée au contact) ; jauge à viser au sol ; un premier combat guidé,
l'adversaire qui brille, un conseil en une ligne. Tout est fait dans la maquette, sauf le **premier combat guidé** (étape suivante,
quand ces commandes seront validées). Ensuite : le Folkstyle.

**17/12/2026, versions 3 et 4.** Version 3 (validée : « C'est pas mal ») : le haut de l'écran en licences dans les coins, chrono seul
au centre, actions sous la licence, infos du combat au milieu. Version 4, à sa demande : les boutons de défense à la main n'apparaissent
que pendant un assaut de l'adversaire, feinte comprise, et sprawler sur une feinte offre son dos (ceinture arrière) ; puis le **premier
combat guidé** (l'entraînement en dix étapes avec Cocoach, `src/moteur/tapis-libre-guide.ts`). Ensuite : le Folkstyle.

**17/12/2026, versions 5 à 7.** Versions 5 et 6 : les effets d'une prise réussie, gradués (l'arrêt doré, l'éclaboussure, le coup de
projecteur), puis sans rayons de lumière (seul l'avatar du lutteur s'illumine). Version 7 : le **Folkstyle** (choix de Corentin en
QCM : périodes courtes 1 min 30 / 1 min / 1 min ; sol complet : échappement 1, renversement 2, mise en danger 2-3-4, temps de
contrôle ; tirage au sort pour le choix de la position ; toute amenée à 3 points, la projection met tout de suite en danger). Dans le
même moteur (`mode: 'folk'`), chiffres dans `REGLES.combat3d.tapisLibre.folk`. Ensuite : les cartes, le monde, le son, le jeu en ligne.

### Le style Réflexe (18/12/2026) : un nouveau système de combat, base des styles traditionnels

Demande : `docs/monde-ouvert/prompt-tapis-libre-nouveau-combat.md` ; analyse : `docs/studio/ANALYSE-COMBAT-REFERENCE.md` (branche
`claude/mon-lutteur`). Choix de Corentin (QCM du 18/12) : troisième style à côté des deux autres ; 8 boutons ; on garde l'endurance, la
Grande Prise, le conseil d'une ligne ; le sol en option ; on commence par le combat debout.

1. **Le combat debout** : fait le 18/12 (maquette 8, https://claude.ai/artifact/BqJsbDmLo5aBAstSDc2cw3), à essayer sur iPhone.
2. **Les commandes** : fait le 18/12. Le joystick est fixe (choix de Corentin) ; une seule disposition, rangée par classe (maquette 21 ; la disposition « Défense » essayée le 18/12 est retirée).
3. **Le sol en option, aux boutons** : fait le 18/12 (maquette 20). Dessous : Échapper, Switch, Feinte, Verrou ; dessus : Bascule, Pression, Recul, Retenir ; le tombé à la flèche. La jauge reste le sol de la lutte libre. Les gestes filmés : à faire avec les vidéos.
4. **L'ordinateur en 13 niveaux**, une phrase par niveau : fait le 18/12 (maquette 13).
5. **Le bouton Provocation** : fait le 18/12.
6. **Le glossaire des prises**, avec « Essayer » contre un partenaire : fait le 18/12 (maquette 14).
7. **La fluidité** (demande de Corentin du 18/12 après essai : « le combat est encore saccadé »). D'où viennent les saccades,
   relevées dans `src/monde/scene-tapis-libre.ts` :
   - **l'entrée dans une prise** : la scène filmée part d'un écart fixe entre les deux ; les corps « sautent » de leur vraie place à
     celle du clip en 0,22 s (très visible pour un Impact lancé de loin) ;
   - **la caméra** change de place à chaque prise (de trois quarts à de côté, plus près), puis revient ;
   - **les changements de vitesse** : arrêt sur image, scène 20 % plus vite, ralenti sur la chute ;
   - **après une prise** : le lutteur passe du sol à une pose debout raide, puis marche bras le long du corps, puis reprend sa garde ;
   - **les déplacements** : deux clips de garde seulement (sur place, en avançant) ; reculer et tourner jouent l'avancée, les pieds glissent ;
   - **les gestes sans animation** : Contrôle jambe, Contrôle nuque (une annonce seulement) ; le Matraquage est une scène coupée ;
   - **l'affichage** : les règles avancent par pas de 1/60 s sans lissage entre deux pas (visible sur un écran à 120 images par seconde).
   Ce qui se fait sans nouvelle vidéo : a) l'attaquant fonce vraiment vers le défenseur pendant l'élan, et la scène s'ancre sur le
   défenseur ; b) une caméra large et stable pendant les échanges ; c) le relevé et le retour en garde sans pose raide ; d) la garde
   qui recule et qui tourne (clip joué à l'envers, cadence réglée sur la vitesse) ; e) le lissage entre deux pas des règles ;
   f) ralentis et arrêts réservés aux grosses prises, ou déplacés dans un replay. Le reste demande les vidéos ci-dessous.
   **Fait le 18/12 (maquette 15), sans nouvelle vidéo** : a, b, c, d (la garde recule ; tourner attend sa vidéo), e, f (grosses
   prises seulement). À juger par Corentin sur iPhone : le mouvement ne se vérifie pas sur des photos.
8. Ensuite : lutte libre, Folkstyle et les autres styles posés sur ce moteur.

**18/12, après l'essai de Corentin** : boutons en arc, joystick fixe, et les huit boutons renommés et redéfinis par lui : Impact 2
jambes, Sprawl, Single leg, Contrôle jambe, Matraquage, Feinte, Contrôle nuque (prépare et défend), Hanché. Règle : une attaque passe si
l'autre ne l'a pas défendue ; la barre d'équilibre raccourcit le signal. Plus tard : des prises débloquées par le niveau du joueur, qui
choisit l'animation de chaque touche.

À filmer en plus : le contrôle jambe, le contrôle nuque et le matraquage (gestes provisoires ou absents).

### Fiche de tournage : les gestes au sol du Tapis Libre (17/12/2026, à filmer par Corentin)

Mêmes conditions qu'au lot 1 : deux téléphones en même temps (un de profil, un de face), sur le tapis, **celui qui agit est en blanc**,
l'autre en rouge. Pour chaque prise : rester immobile 2 secondes, faire le geste, tenir la fin 2 secondes. Une vidéo par ligne, les
versions à la suite dans la même vidéo, en annonçant la version à voix haute.

| N° | Geste | Qui est en blanc | Versions à filmer |
|---|---|---|---|
| 1 | **Position de l'arbitre** (départ du Folkstyle) | celui du dessus | la mise en place (le dessous à quatre pattes, le dessus se place), 3 s immobiles, puis le départ au sifflet |
| 2 | **Relevé** (échappée) | celui du dessous | réussi (il se relève et fait face) ; retenu (le dessus le ramène au sol) |
| 3 | **Retournement** (renversement) | celui du dessous | réussi (il passe dessus) ; raté (le dessus garde le contrôle) |
| 4 | **Bascule** (lutte libre, 2 points) | celui du dessus | réussie (le dos de l'autre passe face au tapis) ; bloquée (le dessous s'aplatit) |
| 5 | **Mise en danger tenue** | celui du dessus | tenue 5 secondes dos au tapis ; puis le dessous se dégage (pont, retour à plat ventre) |
| 6 | **Tombé** | celui du dessus | les deux épaules au tapis, tenues 2 secondes |
| 7 | **L'arbitre relève les lutteurs** | les deux | du sol, les deux se relèvent et se remettent en garde face à face |

**Vidéos en plus pour le style Réflexe et pour la fluidité (18/12/2026)** : mêmes conditions.

| N° | Geste | Qui est en blanc | Versions à filmer |
|---|---|---|---|
| 8 | **Contrôle jambe** | celui qui attrape | il attrape une jambe et la tient 2 s sans faire tomber, puis lâche ; puis la même chose enchaînée avec une double jambe |
| 9 | **Contrôle nuque** | celui qui contrôle | une main sur la nuque, l'autre sur le poignet, tenu 2 s, puis lâche ; puis enchaîné avec un tour de hanche |
| 10 | **Matraquage** | celui qui tire | tête et bras tirés fort vers le bas, l'autre se redresse ; puis la même chose avec l'autre qui sprawle pour rien |
| 11 | **Impact de loin** | l'attaquant | départ à 3 m : deux pas d'élan, puis la double jambe qui renverse sur le dos ; une fois réussie, une fois sprawlée |
| 12 | **Déplacements en garde** | les deux | seul puis à deux, 5 s chacun : reculer, pas chassés à gauche, pas chassés à droite, tourner autour de l'autre dans les deux sens |
| 13 | **Se relever** | les deux | du ventre puis du dos : se relever et revenir en garde face à l'autre, sans s'arrêter debout |
| 14 | **Attaque dans le vide** | l'attaquant | une double jambe qui ne trouve personne (l'autre a reculé), puis retour en garde |
| 15 | **Feinte** | l'attaquant | une fausse entrée aux jambes, courte, puis retour en garde ; puis avec l'autre qui sprawle pour rien |

**Vidéos en plus pour le sol aux boutons du style Réflexe (18/12/2026)** : au sol, départ en position de l'arbitre (le dessous à
quatre pattes, le dessus contre lui).

| N° | Geste | Qui est en blanc | Versions à filmer |
|---|---|---|---|
| 16 | **Pression** (aplatir) | celui du dessus | il écrase le dessous à plat ventre et le tient 2 s ; puis le dessous se remet à quatre pattes |
| 17 | **Bascule** (demi-nelson) | celui du dessus | réussie : il retourne le dessous sur le dos ; contrée : le dessous serre le coude et reste à plat ventre |
| 18 | **Feinte** au sol (feinte de relevé) | celui du dessous | il fait mine de se relever et revient à quatre pattes ; puis la même chose avec le dessus qui se jette pour le ramener |
| 19 | **Switch arrêté par le Recul** | celui du dessous | il tente de renverser, le dessus recule ses hanches et garde le dessus |
| 20 | **Pont et sortie** | celui du dessous | sur le dos, il fait le pont, roule sur un côté et revient à plat ventre ; une fois à gauche, une fois à droite |

Ensuite : déposer les vidéos dans le même dossier que celles du lot 1 et dire « vidéos du sol prêtes ». Même méthode qu'au lot 1 pour
les passer en 3D (`outils/clips/`). En attendant, le jeu garde les gestes provisoires.

## Lot 6 · Idée 5, Ciné-Lutte au tambour (5 à 7 soirées, plus la fabrication) : les combats des maîtres

- On commence par une seule branche : le maître de laamb à Dakar, avec sa boucle de garde, 2 prises en 3 versions et le sabar.
- Les scènes sont filmées par le jeu lui-même (gratuit, même rendu). Les crédits Higgsfield servent seulement aux plans
  signatures des maîtres : environ 70 par carte. **Je te demande ton accord avant chaque dépense.**
- La vidéo de victoire à partager (10 à 15 s, verticale).

## Rendez-vous sur iPhone (rien ne passe sans ton accord)

1. La preuve en une prise, version « poses » (fin du lot 0).
2. Les mêmes prises issues de tes vidéos, côte à côte avec la version « poses » (fin du lot 1).
3. Un combat éclair complet sur la plage (lot 2).
4. Un combat de cartes en diorama (lot 3).

Chaque fois : une « séance iPhone » de 10 minutes et une liste courte de points à toucher.

## À chaque lot

- Tous les chiffres vont dans `config.ts`, avec leurs tests. Le hasard passe par la fonction unique.
- Captures avant et après. Mise à jour du cahier des charges et des dialogues (Darius présente chaque nouveau mode à son
  étape), des quêtes, et du Kit communication.
- Publication par demande de fusion, que tu valides.

## Durée totale estimée

Environ 40 à 55 soirées pour les 6 lots. Le lot 2 se joue déjà au bout d'environ 10 à 13 soirées, en comptant le socle
commun.
