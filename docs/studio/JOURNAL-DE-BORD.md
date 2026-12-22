# Journal de bord du studio — Wrestling Battle Card

Créé le 10/12/2026 à la demande de Corentin : « comme si on montait un studio de jeux vidéo », pour noter nos
compétences, nos erreurs et leurs réparations, les voies d'amélioration et les idées pour l'avenir, et pour que
toutes les conversations Claude gardent la même identité.

---

## 1. À quoi sert ce journal, comment s'en servir

**Pour Corentin** : un seul endroit pour voir ce que le studio sait faire, ce qui a raté et ce qu'on a appris.

**Pour une conversation Claude qui arrive sans contexte**, lire dans cet ordre :
1. `CLAUDE.md` (les règles de travail, elles priment sur tout).
2. Ce journal : parties 2 (identité), 4 (façons de travailler), 6 (erreurs) et 7 (points fragiles).
3. Selon le chantier : `CAHIER_DES_CHARGES.md` (les règles du jeu, la référence) ; pour le monde ouvert,
   `docs/monde-ouvert/POUR-LES-IA.md` puis `PASSATION.md`, `decisions.md` et `decisions-suite.md`.
   L'historique complet des décisions est dans `docs/monde-ouvert/archives/` : on y cherche par mot, sans l'ouvrir en entier.
4. `IDEES.md` et `A_FAIRE.md` (ce qui attend).

**Ce journal ne remplace pas** le cahier des charges (règles du jeu), ni `decisions-suite.md` (décisions de
Corentin, datées), ni le journal de JARVIS (ses actions au jour le jour). Il garde ce qui est utile *au studio* :
la méthode, les leçons, l'identité.

**Quand le mettre à jour** :
- à la fin d'une étape, si on a appris quelque chose (nouvelle compétence, nouvel outil, nouvelle routine) ;
- dès qu'une erreur réelle est trouvée et réparée (partie 6) ;
- quand Corentin fixe un principe de création ou une règle de travail ;
- quand un point « non vérifié » est enfin vérifié (partie 7).

**Qui écrit** (Corentin, 10/12/2026) : la conversation qui apprend quelque chose ou qui se trompe, et celle qui
termine une grosse étape importante. JARVIS relit.
Corrigé le 22/12/2026 (Studio WBC, n° 29) : « JARVIS relit » = la Direction du Studio, à son passage du soir. Pour le
Studio WBC, lire aussi `A-LIRE-EN-ARRIVANT.md` du dépôt privé studio-commun. Historique : `docs/studio/archives/`.

**Séance iPhone** (Corentin, 10/12/2026) : à la fin de chaque gros lot, Claude prépare une liste courte de points à
toucher du doigt sur un vrai iPhone (10 minutes) ; ce qui est vérifié sort de la partie 7.

**Les règles d'écriture** :
- Une entrée **datée** par ajout (JJ/MM/AAAA), avec sa **source** (fichier, commit, ou « dit par Corentin »).
- **On n'efface pas.** Si une entrée est fausse ou dépassée, on ajoute une ligne « Corrigé le … : … ».
- **Aucun fait inventé.** Pas sûr ? Écrire « à vérifier ».
- Séparer ce qui est **constaté** de ce qui est **proposé** (le mot « proposition » est écrit).
- Français simple, pas de jargon sans explication. Chaque ajout se note aussi dans la partie 10.

---

## 2. Identité du studio

### Le nom
- **Constaté** : le jeu s'ouvre sur un écran « **STUDIO COCOACH** » (logo animé de Corentin, depuis le 02/12/2026).
  Sources : `src/page/studio.ts`, `index.html` (image `public/ui/studio-cocoach-hd.webp`), `REGLES.chargement.studioMs`.
- **Constaté aussi** : le README parle des « illustrations officielles **WBC Studio** » (les 120 lutteurs, version 0.36.0).
- **Décidé par Corentin (10/12/2026)** : les deux noms. **Studio Cocoach** = le studio ; **WBC Studio** = son atelier
  d'illustrations.

### Ce qu'on fabrique
- **Wrestling Battle Card (WBC)** : un jeu de cartes à collectionner sur la **lutte olympique**, jouable dans le
  navigateur, sur téléphone d'abord. Les deux joueurs choisissent leur action en même temps. Version du code
  au 10/12/2026 : 0.125.0 (`src/page/nouveautes.ts`).
- **Le monde ouvert** (chantier en cours, branche `monde-ouvert`) : au lieu d'un accueil à boutons, le joueur
  promène son coach dans un archipel des Caraïbes en 3D ; chaque section du jeu s'ouvre sur le monde.
- « C'est un concept inédit : il existe très peu de jeux de lutte en ligne » (cahier des charges, partie 1).

### Pour qui
- D'abord la communauté de Corentin (lutteurs, pratiquants, abonnés Instagram et TikTok), ensuite le grand public.
- « Le jeu doit être compris en quelques minutes, sans connaître la lutte » (cahier des charges, partie 2).

### Le ton
- Avec Corentin : français simple, réponses courtes (il lit sur téléphone), chaque réponse finit par « Reste à
  faire » (`PASSATION.md`, partie 6).
- JARVIS : « clair, posé, efficace » ; il appelle Corentin « Monsieur » ; il prépare et propose, **Corentin décide**
  (`.claude/skills/jarvis/SKILL.md`).
- Dans le jeu : Darius (le mentor), Cocoach (rival puis ami), JARVIS (support, hologramme dans le monde).

### La direction artistique
- **Refonte visuelle « Finale olympique en prime time »** (décidée le 28/11/2026) : fond nuit d'arène, titres
  Roboto Condensed très gras, boutons en volume (jaune = action principale, bleu = secondaire, vert = achat).
  Source : cahier des charges, « Style graphique » ; `direction-artistique/refonte-v1/`.
- **Patron des cartes** (Corentin, 02/12/2026) : celui de la collection Noël, illustration sur toute la carte,
  un thème différent par collection ; images des joueurs sans recadrage (`src/page/carte-serie.ts`).
- **Fonds d'écran** : toute nouvelle page utilise l'une des 17 illustrations en ligne (`public/ui/fonds/`,
  `src/page/fonds.ts`) ; en cas de doute, demander. Exception acceptée pour les décors du monde ouvert (`decisions.md`).
- **Personnages** : fictifs, inspirés de styles réels ; pas de vrais noms ni de vraies photos pour les 120 lutteurs
  (cahier des charges, partie 3). Les créateurs ont donné leur accord pour leurs personnages (dit par Corentin, `decisions.md`).
- **Monde ouvert** : 3D stylisée proche des illustrations WBC (08/12/2026). De loin, le modèle 3D ; dans les
  dialogues, l'illustration (6 expressions par personnage). Corentin garde le **rendu de base** des modèles 3D (10/12/2026).
- **Interdits** : aucun logo de tiers, pas de photo de vraie personne, pas de mention de la fédération sans son
  accord (`POUR-LES-IA.md`, partie 6).

### Les principes de création qui reviennent chez Corentin
| Principe | Date | Source |
|---|---|---|
| Compris en quelques minutes, sans connaître la lutte | — | cahier des charges, partie 2 |
| Téléphone d'abord (iPhone 12 Pro, portrait, Safari) ; boutons d'au moins 44 px ; rien ne déborde | 07/12/2026 | `PASSATION.md`, `POUR-LES-IA.md` |
| « Un jeu 10/10 sur téléphone, pas seulement du code qui marche » ; Claude doit le contredire si une idée nuit au jeu | 07/12/2026 | `PASSATION.md`, partie 7 |
| Tester avant de montrer, pour éviter les corrections prévisibles | 07/12/2026 | `PASSATION.md`, partie 4 |
| Les explications longues vont derrière un « ? » | 04/12/2026 | cahier des charges, « Textes courts » |
| Le jeu doit être intuitif : le joueur sait à peu près où aller, comme dans un jeu d'aventure, tout en restant beau | 07/12/2026 | `decisions.md` |
| Toujours un moyen visible de revenir au monde ; le monde reste visible derrière les fenêtres | 07/12/2026 | `decisions-suite.md` |
| Cohérence des images : une « bible visuelle » par maison et par personnage | 07/12/2026 | `decisions-suite.md` |
| Récompenser les curieux : easter eggs (surprises cachées) pour ceux qui lisent les dialogues | 07/12/2026 | `decisions.md` |
| Donner envie de revenir chaque jour et chaque semaine | 08/12/2026 | `decisions-suite.md`, « ville vivante » |
| Si une section est floue : demander et décomposer | 10/12/2026 | `decisions-suite.md` |
| Fidélité à la vraie lutte : Corentin, coach, relit les questions de règlement et corrige les scènes de combat | 08 et 10/12/2026 | `decisions-suite.md`, `scenes-combat-validees.md` |

---

## 3. L'équipe et les rôles

| Qui | Rôle | Source |
|---|---|---|
| **Corentin** | Auteur du jeu, coach de lutte. Il décide de tout, valide les publications, génère les images (ChatGPT, Higgsfield). Pas développeur. | `CLAUDE.md`, `PASSATION.md` |
| **JARVIS** | Son assistant : tient son journal (tableau de bord), fait le point, traite les signalements des joueurs, prépare la communication. Rien n'est publié sans feu vert. | `.claude/skills/jarvis/SKILL.md` |
| **Conversation « monde ouvert »** | Développeur principal et responsable qualité du monde ouvert (rôle donné le 07/12/2026). Branche `monde-ouvert`. | `PASSATION.md` |
| **Conversation sur `main`** | Le jeu en ligne (versions 0.x, corrections, événements). | `CLAUDE.md`, `tests.md` |
| **Session locale (Mac de Corentin)** | Génère les images et modèles 3D ; les dépose sur la branche `generations-chrome`. | `decisions.md`, `decisions-suite.md` |
| **Sous-agents** | Des Claude lancés pour une tâche précise, chacun sur une branche à part ; leur travail est relu puis fusionné. | `decisions-suite.md` (10/12/2026) |

**Règles de cohabitation** (`CLAUDE.md`, `scripts/synchro.sh`) :
- À chaque message, un script regarde GitHub et signale ce qui est nouveau. Si `main` a avancé : le fusionner
  dans sa branche avant de travailler, puis relancer les tests.
- Ne jamais modifier la branche d'une autre conversation ; tout passe par `main`, par une demande de fusion.
- **Règle d'or du monde ouvert** (Corentin, 07/12/2026) : rien sur `main`, rien qui touche le jeu en ligne ni le
  serveur, tant que le chantier n'est pas validé. Exceptions accordées au cas par cas par Corentin (ex. le
  compteur de la bêta, 0.125.0 : « Dès qu'on est bon je te laisse publier et fusionner », 10/12/2026).

**Créateurs et partenaires cités dans le dépôt** (prénoms ou noms de scène seulement) :
- Créateurs qui ont leur personnage dans le monde : Eric, Tony, Resul, David, Jo, Quentin, Malik, Christophe,
  Tengiz, Pedro, Marwan, Johnny, Yanis… (`POUR-LES-IA.md`). D'autres sont cités dans `decisions.md` (répartition par île).
- Marques et événements : Nemea, Yalouz (`src/page/marques.ts`, `decisions-suite.md`).
- Famille de Corentin, avec leur accord dit par lui : la Maman et le Papa de Coco, Ludo le brocanteur (`decisions-suite.md`).
- Testeurs finaux prévus : Corentin et deux amis (`PASSATION.md`).


Ajout du 22/12/2026 (Studio WBC) : rôles, noms et droits sont tenus dans l'annuaire `agents/README.md` du dépôt privé
studio-commun. Studio WBC = toute l'équipe ; « Studio Cocoach » = la marque ; « WBC Studio » = le crédit des illustrations
(Atelier d'images en interne). Une discussion du cloud sans ce dépôt ne le lit pas.
---

## 4. Nos façons de travailler (les routines qui marchent)

**Avec Corentin**
- **Une étape à la fois** : plan court, accord, puis on code (`CLAUDE.md`).
- **Questions en QCM** (choix à cocher), il répond plus vite (09/12/2026). Variante : une page de questions
  (ex. les 60 questions ouvertes du 10/12/2026, 58 réponses).
- **Règle ambiguë = question.** La nuit, en autonomie : prendre le choix le plus logique et le noter dans une
  liste « à confirmer » (`combat-a-confirmer.md`), relue ensuite avec lui.
- **Maquette d'abord** quand le design n'est pas évident (ex. Mon lutteur, caméra, boutons du monde).
- **Dire tout de suite ses erreurs**, et comment les réparer ; dire franchement ce qui reste imparfait (`PASSATION.md`).

**Dans le code**
- **Les règles à part de l'affichage** : dossier `src/moteur/`, sans code d'écran.
- **Tous les chiffres dans un seul fichier** : `src/moteur/config.ts` (objet `REGLES`).
- **Un test par règle** : 214 fichiers de tests ; 1 815 tests verts au dernier passage (10/12/2026, après la fusion de la 0.125.0).
- **Le hasard passe par une seule fonction** (`src/moteur/hasard.ts`) : un combat se rejoue à l'identique.
- **La sauvegarde n'efface jamais ce qu'elle ne connaît pas** (`collection.ts`, `garderInconnus`, et son test).
- **Les lieux du monde sont des données** (`src/monde/lieux.ts`, `deco.ts`) : on ajoute un lieu sans toucher au moteur.

**Pour vérifier**
- **L'aperçu d'essai** : le vrai jeu avec une partie fictive (coach « Testeur »), coupé du serveur, toujours au
  même lien (`outils/apercu-jeu/`).
- **Le robot d'essai** (`outils/apercu-jeu/essai.mjs`) : il joue seul en taille iPhone, **réseau bloqué**,
  contrôle les images cassées, ce qui déborde, les boutons trop petits, et s'arrête au premier défaut.
  Un mode par sujet (`LIEU=`, `SAC=1`, `PONT=1`, `MALIK=1`…).
- **Les scènes d'essai** : des points de départ nommés pour arriver tout droit au bon endroit (`scenes.ts`).
- **La simulation** : des milliers de combats joués par l'ordinateur pour régler les chiffres, avec un avant/après
  (`scripts/simuler.ts`, skill `/equilibrage`).
- **Le contrôle du cahier** : `npm run verifier-cahier` compare le cahier des charges et le jeu.
- **Les photos** : `/captures` photographie chaque écran en taille téléphone.

**Pour les images**
- **Pages « Pièces à joindre »** (05/12/2026) : une fiche par image, bouton « Copier le prompt », images à joindre
  numérotées, case « Fait » (`outils/pieces-a-joindre/construire.py`).
- Corentin génère, Claude découpe les planches et les branche (`outils/importer_*.py`).

**Pour publier**
- Une fusion sur `main` ne change que la **version de test**. Les joueurs reçoivent la dernière version validée
  **chaque soir à 20 h** (heure de Paris), ou tout de suite avec « Publier maintenant » (`.github/workflows/pages.yml`).
- Le serveur suit la version des joueurs : une nouveauté qui a besoin du serveur ne marche en test qu'après la
  publication du soir. Le signaler à Corentin.
- **Grosses mises à jour** (02/12/2026) : vérifier dialogues et quêtes, les illustrations manquantes, et mettre à
  jour les slides du Kit communication.

**Les recettes du studio** (`.claude/skills/`) : `/fin-etape`, `/captures`, `/equilibrage`, `/nouveau-lutteur`,
`/publier`, `/verifier-cahier`, `/retours-testeurs`, `/avant-lancement`, `/promptcheck` (audit visuel), `/note`
(tri des idées), `/jarvis`, `/maj`, `/signalement`, `/relais`.

**À plusieurs**
- **Sous-agents sur branches à part**, relus puis fusionnés un par un ; on ne lance pas en même temps deux agents
  qui touchent la même scène 3D ; **on ne pousse jamais une fusion non vérifiée** (tests + robot d'abord).


Ajout du 22/12/2026 (Studio WBC) : méthodes, plugins et routines au catalogue `competences/README.md` de studio-commun.
Adopté le 22/12 : heures de Saint-Barth ; deux cartes (fusion, puis publication) ; Studio Jeu à 0 crédit par défaut ;
plafonds : ce journal 60 Ko, decisions-suite 40 Ko, 20 Ko par fichier de studio-commun (alerte de `scripts/synchro.sh`).
---

## 5. Compétences acquises

Niveaux : **acquis** (fait plusieurs fois, testé) · **en rodage** (marche, encore jeune) · **fragile** (marche mal ou jamais vérifié en vrai).
Les dates « depuis » sont celles écrites dans les sources ; « — » = date non trouvée.

| Compétence | Depuis | Où c'est | Niveau |
|---|---|---|---|
| Moteur de combat testé, rejouable à l'identique | étape 1 (—) | `src/moteur/combat.ts`, `hasard.ts`, `tests/` | acquis |
| Équilibrage par simulation (120 lutteurs, avant/après) | 25/11/2026 | `scripts/simuler.ts`, `/equilibrage` | acquis |
| Cartes illustrées, raretés, collections à thème | 29/11/2026 (0.36.0) | `src/page/carte.ts`, `carte-serie.ts` | acquis |
| Découpe et branchement des planches d'images | 04/12/2026 | `outils/importer_*.py` | acquis |
| Pages « Pièces à joindre » pour les prompts | 05/12/2026 | `outils/pieces-a-joindre/` | acquis |
| Publication du soir et version de test | — | `.github/workflows/pages.yml`, `scripts/decider-publication.sh` | acquis |
| Travail à plusieurs conversations (synchro à chaque message) | 30/11/2026 | `scripts/synchro.sh` | acquis |
| Combat entre amis en ligne (deux téléphones rejouent le même combat) | étape 5 (—) | `src/page/enligne.ts`, `firebase.ts` | en rodage (« essai avec deux vrais téléphones » encore dans `A_FAIRE.md`) |
| Comptes, sauvegarde en ligne, sauvegarde abîmée récupérée | 0.37.2 | `src/page/compte.ts`, `collection.ts` | acquis |
| Clans et guerre de clan vérifiée par le serveur | 29–30/11/2026 | `functions/`, `A_FAIRE.md` | en rodage (essai à plusieurs vrais comptes à faire) |
| Sécurité : audits avant ouverture | 30/11 et 01/12/2026 | `AUDIT_AVANT_BETA.md`, cahier (0.64.1) | en rodage (points S6, S7, S9, S10 reportés après la bêta) |
| Signalements des joueurs traités par JARVIS | 02/12/2026 | `/signalement`, `/jarvis` | en rodage |
| Monde 3D sur téléphone (Three.js : îles en relief, mer, ciel, jour et nuit) | 07/12/2026 | `src/monde/scene.ts`, `relief.ts` | en rodage |
| Aperçu d'essai coupé du serveur | 07/12/2026 | `outils/apercu-jeu/garde-reseau.ts` | acquis |
| Robot d'essai (rapide depuis le 09/12 : île 20 min → 66 s) | 07/12/2026 | `outils/apercu-jeu/essai.mjs` | en rodage (faux défauts sous forte charge) |
| Sections « sur le monde » (présentoir, tapis, mur du club, tableau des quêtes, chemin du Pass) | 09–10/12/2026 | `src/page/ecrans/presentoirs.ts`… | en rodage |
| Modèles 3D des créateurs (six pièces rigides, chargés seulement où il faut) | 08–10/12/2026 | `src/moteur/modeles-monde.ts` | en rodage (visages peu reconnaissables, choix assumé) |
| Animation en pantin (double jambe, relevé) | 10/12/2026 | `src/moteur/action-monde.ts`, `releve.ts` | fragile (premier essai, un seul personnage vu à l'écran) |
| Adversaire dirigé par un « cerveau » à 3 niveaux, réglé par simulation (80 / 60 / 45 %) | 10/12/2026 | `src/moteur/cerveau.ts` | en rodage (à rerégler après les réponses du 10/12) |
| Sous-agents en parallèle, fusion contrôlée | 10/12/2026 | `decisions-suite.md` | en rodage (jusqu'à 8 conflits sur une fusion) |
| Combat 3D en temps réel | — | `combat-3d-etat.md` | pas commencé (plan et 89 scènes validées seulement) |

---

## 6. Erreurs et réparations

Uniquement des erreurs réelles retrouvées dans les sources. « Journal conv. » = journal de la conversation
« monde ouvert » (ses résumés successifs, 07 au 10/12/2026).

| # | Date | Ce qui s'est passé | Pourquoi | Réparation | Règle qu'on en tire | Source |
|---|---|---|---|---|---|---|
| 1 | 07/12/2026 | Un essai automatique de JARVIS a joint **le vrai serveur** une fois (fiche « Testeur » visible 5 min). | Essai lancé avant que la protection réseau existe. | La page d'aperçu bloque tout autre site ; le robot bloque aussi le réseau de son côté. | Ne jamais retirer ces blocages. Protéger d'abord, essayer ensuite. | `decisions-suite.md` (État), `PASSATION.md` |
| 2 | 08/12/2026 | L'aperçu demandait un fichier chez Google (« Mon compte et ma sauvegarde »). | L'écran de compte charge la connexion Google. | Sortie bloquée et repérée par le robot ; un message à la place dans l'aperçu. | Le robot liste toute sortie réseau : « sorties » doit rester vide. | journal conv. |
| 3 | 10/12/2026 | L'aperçu (bêta) **partageait la mémoire du navigateur avec le vrai jeu** sur le même site. | Même adresse de site = même rangement local. | Rangement séparé (`outils/apercu-jeu/rangement.ts`, clés `beta2:`), test, garde-fou dans la publication. | Deux versions sur le même site : vérifier qu'elles ne lisent pas la même sauvegarde. | journal conv. ; `tests/rangement-beta.test.ts` |
| 4 | 30/11/2026 | Test « deux téléphones » qui échouait de temps en temps. | Vrai bug du jeu : deux appuis rapides validaient un choix et en montraient un autre. | Seul le 1er appui compte ; test ajouté (40 passages sans échec). | Un test capricieux cache parfois un vrai bug : chercher la cause avant de l'ignorer. | `A_FAIRE.md` |
| 5 | 01/12/2026 | Un téléphone modifié pouvait faire exécuter du code chez son adversaire en ligne. | Ce que publiait l'autre téléphone n'était pas vérifié. | Tout est vérifié champ par champ (0.64.1). | Ne jamais faire confiance à ce qui vient d'un autre appareil. | cahier des charges, « Audit du 1er/12/2026 » |
| 6 | 01/12/2026 | « Remettre la collection à zéro » : deux appuis rapides effaçaient tout. | Pas de vraie confirmation. | Vraie fenêtre, bouton actif après 3 s ; bouton retiré le 02/12. | Toute action qui efface demande une confirmation lente. | cahier des charges, idem |
| 7 | 09/12/2026 | Corentin voulait un personnage plus grand ; Claude a **rapproché la caméra** (tout l'écran zoomé). | Demande mal comprise. | Caméra remise, personnages agrandis. | Reformuler la demande avant de coder un réglage visuel ; montrer une photo avant/après. | journal conv. (« erreur d'interprétation ») |
| 8 | 09/12/2026 | Annonce « 86 lutteurs dans la fourchette avant la refonte » : le vrai chiffre était 83. | Chiffre cité de mémoire. | Corrigé dans les documents. | Un chiffre annoncé se relit dans la source. | journal conv. |
| 9 | 09/12/2026 | Claude a dit que la fenêtre d'un forain s'ouvrait pour l'autre. C'était faux. | Vraie cause : le robot attendait un mauvais nom. | Robot corrigé, dit à Corentin. | Avant d'accuser le jeu, vérifier le robot. | journal conv. |
| 10 | 08–10/12/2026 | Nombreux **faux défauts** du robot (boutons de la navette, « Nouvelle carte », délais sous forte charge…). | Chaque essai refaisait ses réglages ; contrôles trop liés au temps. | Scènes d'essai nommées, attentes sur condition, relance seule pour confirmer. | Un défaut vu une fois sous charge se relance seul avant d'être cru… ou écarté. | journal conv. ; `decisions-suite.md` (scènes d'essai) |
| 11 | 09/12/2026 | Le robot mettait 20 min pour l'île : Corentin trouvait les tests trop longs. | Une lecture attendait 30 s à chaque élément ; image trop lourde sans carte graphique ; combats joués en entier. | Île en 66 s : image légère, attentes sur condition, combats passés. | Mesurer où part le temps avant d'optimiser ; la cause n'était pas celle supposée. | `decisions-suite.md`, commit `e9ce99f8` |
| 12 | 10/12/2026 | Sur les îles agrandies, le joueur restait bloqué dans un rond de 29 m : port, ponts et bunker inatteignables. | Ancienne limite des îles rondes oubliée. | Seule la côte arrête le joueur ; test ajouté. | Quand on change une taille, chercher toutes les limites qui en dépendaient. | `decisions-suite.md`, commit `68a1f852` |
| 13 | 09/12/2026 | Des éléments cachés (Rival parti, bateau absent) étaient quand même dessinés. | Bug ancien : la boucle prenait tout, pas seulement le visible. | Boucle sur les éléments visibles. | — | `decisions-suite.md` (ligne « Corrigé au passage ») |
| 14 | 08/12/2026 | Barre des onglets de la Boutique derrière les cartes (signalé par Corentin). | Ordre des couches et fond transparent. | Test écrit d'abord, puis correction. | Bug d'affichage signalé = d'abord un test qui échoue, puis la réparation. | `decisions-suite.md`, `tests/style-raccourcis.test.ts` |
| 15 | 08/12/2026 | Le bouton JARVIS tournait par-dessus sa propre fenêtre (signalé par Corentin). | Le minuteur ne savait pas qu'une fenêtre était ouverte. | Corrigé, contrôle ajouté au robot. | Chaque défaut signalé par Corentin devient un contrôle du robot. | commit `e67d1b8d` |
| 16 | 09/12/2026 | Le visage généré de la Maman de Coco « ne ressemble pas » à sa maman. | Prompt écrit sans ses photos. | Image gardée pour un autre personnage (« voisine ») ; prompts refaits d'après photos. | Pour une personne réelle (avec son accord) : partir de ses photos, faire valider avant de brancher. | `decisions-suite.md` |
| 17 | 08/12/2026 | Tenues des créateurs sans « design de marque » : lots à refaire. | Fiches trop sobres. | Lots mis en pause puis refaits en version 2. | Valider une fiche d'essai avant de lancer un lot entier. | journal conv. |
| 18 | 08/12/2026 | 26 questions et 9 leçons de règlement écrites **de mémoire**, sans vérifier à la source. | Pas d'accès au règlement officiel. | Dit à Corentin ; relecture par lui (coach) demandée. | Tout contenu « vraie lutte » est relu par Corentin avant d'être tenu pour juste. | journal conv. ; `decisions-suite.md` |
| 19 | 10/12/2026 | Les chiffres de la maquette « Mon lutteur » donnaient un lutteur beaucoup trop faible ; l'agent les a remplacés. | Chiffres posés sans simulation. | Chiffres recalculés par simulation, écart signalé à Corentin, 2e réglage après ses réponses. | Aucun chiffre de maquette ne part dans le jeu sans simulation ; tout écart est dit. | `decisions-suite.md` (Mon lutteur) ; journal conv. |
| 20 | 09/12/2026 | Après la refonte du combat, l'ordinateur fort tombait de 80 % à 63 % ; le tutoriel finissait dès la 1re séquence. | Nouvelles règles non « apprises » par l'ordinateur ; enchaînement devenu trop fort. | Ordinateur reréglé (71 %), tutoriel changé. | Après un changement de règles : resimuler l'ordinateur et rejouer les tutoriels. | journal conv. ; `decisions-suite.md` |
| 21 | 09/12/2026 | Deux fonctions effacées par erreur ; un fichier de données reformaté par erreur (deux fois). | Modification par script trop large. | Fonctions remises, fichier restauré depuis git. | Après une modification par script : relire la différence avant de continuer. | journal conv. |
| 22 | 10/12/2026 | Des marques de conflit étaient restées dans le cahier des charges ; deux blocs du robot collés après une fusion. | Fusions d'agents sur les mêmes fichiers. | Nettoyé ; tests et robot relancés avant d'enregistrer. | Après chaque fusion : chercher les marques de conflit, puis tests + robot, puis seulement pousser. | journal conv. |
| 23 | 10/12/2026 | Un agent lancé sur un `main` déjà dépassé (bannière retirée entre-temps). | `main` avait avancé pendant le lancement. | Message à l'agent pour repartir du `main` à jour. | Rafraîchir GitHub juste avant de lancer un agent. | journal conv. |
| 24 | 10/12/2026 | Le lot 3D de l'île n'avait jamais été annoncé à la session locale : rien n'avait été généré. | Page publiée sans prévenir sur le fil de suivi (n° 244). | Inventaire complet écrit (`modeles-3d-etat.md`), lots relancés. | Une demande à une autre session n'existe que si elle est annoncée là où cette session regarde. | `decisions-suite.md` |
| 25 | 08–09/12/2026 | Les notes de version 0.124.0 annonçaient 20 / 40 / 55 % de chances de carte Classique ; le jeu donnait 25 / 50 / 75 %. | Chiffres repris d'un commentaire périmé de `config.ts`, pas de la valeur réelle `CHANCES_CLASSIQUE`. | Version 0.124.1 : notes, annonce JARVIS du chat et réplique de Darius corrigées ; commentaire remis à jour. | Un chiffre affiché aux joueurs se relit dans la valeur de `config.ts`, jamais dans un commentaire ; un commentaire qui cite un chiffre se met à jour avec lui. | commit `5f214dd`, [bailetCO/wrestling-battle-card#246](https://github.com/bailetCO/wrestling-battle-card/pull/246) |


Ajout du 22/12/2026 : le fil de suivi n° 244 (erreur n° 24) est abandonné ; ne plus s'en servir. Les demandes entre
discussions passent par le registre `missions/README.md` de studio-commun.
---

## 7. Points fragiles connus / non vérifié

Seulement ce que les sources disent, au 10/12/2026.

- **Vrai iPhone** : le chantier de la nuit du 10/12 n'a été essayé que dans Chrome (robot). « Non vérifié : le rendu
  sur un vrai iPhone (Safari) » revient dans plusieurs entrées de `decisions-suite.md`. Les étapes 1 à 3 du
  monde, elles, ont été validées par Corentin sur son iPhone 12 Pro (`PASSATION.md`).
- **Caméra de suivi** : peut traverser un arbre ou un mur ; pas encore essayée au doigt sur un vrai téléphone.
- **Test capricieux « joueur parti »** (combat en ligne) : échoue parfois quand la machine est chargée, passe
  seul (23/23). Cause non cherchée (journal conv.). Voir l'erreur n° 4 : à ne pas ignorer trop longtemps.
- **Robot `MERCATO=1`** : échoue (il agit pendant l'écran de chargement) ; le Mercato lui-même marche. « À reprendre ».
  `YALOUZ`, `EDITION`, `CAMERA=1`, `POSITION=1` : défauts notés, non étudiés (journal conv.).
- **Robot sous forte charge** : faux défauts de délai (`ACTION=1`).
- **Double jambe** : non vue à l'écran sur les gardiens de pont, le Rival, Toto, le Coureur (règles testées, pas l'affichage).
- **Compteur de la bêta** : le passage réel du vrai jeu à la démo en ligne n'a été essayé qu'en local ; la partie
  serveur ne part qu'avec la publication du soir, à contrôler ensuite.
- **Refonte du combat** : sur 35 choix « à confirmer », 9 relus avec Corentin ; les autres restent à relire (`combat-a-confirmer.md`).
- **Règlement de lutte** (26 questions, 9 leçons) : relecture par Corentin — à vérifier si elle est faite.
- **Temps de décision du cerveau** : non mesuré sur un vrai iPhone.
- **Guerre de clan** : essai à plusieurs vrais comptes, et contrôle des récompenses du mois (27 décembre) à faire (`A_FAIRE.md`).
- **Vrais paiements** : Stripe reste en mode test tant que les mentions légales ne sont pas complètes (`A_FAIRE.md`).
- **Sécurité reportée après la bêta** : S6, S7, S9, S10 (`A_FAIRE.md`). Équilibrage : 14 lutteurs trop forts, 7 trop
  faibles (mesure du 30/11 ; la refonte du 09/12 a recalé les endurances — état actuel à vérifier).
- **Règles du monde qui changent le jeu hors du monde** (25 places au Club…) : à relire au moment de la fusion, et à annoncer.
- **Poids des modèles 3D** : compression mesurée (357 Ko → 108 Ko sur un modèle), pas encore généralisée — à vérifier.
- **« Publier maintenant »** (09/12/2026) : le bouton a validé la 0.124.1 sans lancer la publication, car la clé
  `JETON_PUBLICATION` manquait dans GitHub (journal de « Mettre en ligne le serveur »). Contournement : lancer « Publier le jeu »
  à la main (`workflow_dispatch`, `publier=oui`), qui publie la dernière version **validée par Corentin**. Des lancements à la main
  ont eu lieu le 14/12 : clé rangée depuis ou non, **à vérifier** (`firebase/LISEZ-MOI.md`).
- **Historique git** : la copie de travail ne remonte qu'au 05/12/2026 ; les erreurs plus anciennes viennent des documents.

---

## 8. Voies d'amélioration du studio

**Tout ce qui suit est une proposition**, à valider par Corentin. Rien n'est décidé.

**Méthode**
- *Proposition* : une « séance iPhone » à la fin de chaque gros lot (10 minutes, liste de points à toucher du
  doigt), pour vider la colonne « non vérifié » au lieu de la laisser grossir.
- *Proposition* : limiter le nombre d'agents en parallèle sur les mêmes fichiers (les fusions du 10/12 ont eu
  jusqu'à 8 conflits), ou découper les gros fichiers partagés (`scene.ts`, `essai.mjs`, `style.css`).
- *Proposition* : chaque rapport d'agent finit par trois listes fixes : « vérifié à l'écran », « vérifié par test
  seulement », « non vérifié ».
- *Proposition* : avant tout réglage visuel, redire la demande en une phrase et montrer une photo avant/après (erreur n° 7).

**Outils**
- *Proposition* : réparer les modes du robot en panne (`MERCATO`, `YALOUZ`, `EDITION`, `CAMERA`, `POSITION`) avant
  d'en ajouter d'autres ; un robot qui échoue « pour rien » finit par ne plus être écouté.
- *Proposition* : chercher la cause du test « joueur parti » (même démarche que l'erreur n° 4).
- *Proposition* : le robot relance tout seul une fois un défaut de délai, et le marque « à confirmer ».
- *Proposition* : un contrôle automatique « aucune marque de conflit dans le dépôt » avant chaque envoi (erreur n° 22).

**Qualité**
- *Proposition* : un budget de poids et de fluidité pour la 3D sur téléphone (taille des modèles, images par
  seconde), mesuré à chaque étape.
- *Proposition* : une « bible visuelle » réellement rangée dans le dépôt (une fiche par personnage et par maison),
  demandée par Corentin le 07/12/2026 — à vérifier où elle en est.
- *Proposition* : finir la relecture des 26 choix de combat restants et du règlement par QCM courts.

**Communication**
- *Proposition* : un seul endroit où les sessions s'annoncent les demandes (erreur n° 24), rappelé dans `CLAUDE.md`.
- *Proposition* : ranger ce journal dans le dépôt (par exemple `docs/studio/JOURNAL-DE-BORD.md`) et le citer dans
  `CLAUDE.md`, pour que chaque conversation le lise ; JARVIS y ajoute ses leçons depuis son propre journal.
- *Proposition* : une revue du journal par semaine (5 lignes : appris, raté, réparé, à essayer, idée).

---

## 9. Idées pour l'avenir

Celles déjà notées dans les sources. Statut : **décidée** (Corentin a dit oui) · **en attente** (notée, plan à faire) · **simple idée**.

**Le jeu**
| Idée | Statut | Source |
|---|---|---|
| Combat 3D en temps réel (tapis, touches, cinématiques ; 89 scènes validées dont 7 corrigées par Corentin) | décidée, pas commencée | `combat-3d-etat.md`, `scenes-combat-validees.md` |
| Lutte au sol, lutte gréco-romaine, lutte sur sable (victoire en 3 points) | en attente (après le combat 3D debout) | `IDEES.md` |
| Quatre familles d'actions pour toutes les cartes, après simulation | décidée (10/12/2026) | `decisions-suite.md` |
| Niveau « expert » pour Toto et le dernier gardien ; style de l'adversaire montré avant le combat | décidée (10/12/2026) | `decisions-suite.md` |
| Types de carte (lutte libre, gréco-romaine, féminine, beach) | en attente | `decisions-suite.md` |
| Filtre « style carte » sur toutes les cartes | en attente (après le lancement officiel) | `A_FAIRE.md` |
| Rééquilibrage des lutteurs trop forts ou trop faibles | en attente | `A_FAIRE.md` |
| Vrais paiements, puis application mobile (étape 8) | en attente (micro-entreprise d'abord) | `README.md`, `A_FAIRE.md` |

**Le monde ouvert**
| Idée | Statut | Source |
|---|---|---|
| Version officielle annoncée aux joueurs pour « le 25 décembre » ; la bêta 2.0 s'ouvre par la carte au centre de l'accueil | décidée (10/12/2026) | `decisions-suite.md` |
| Profil, Classement, Café des lutteurs dessinés pour le monde | décidée (maquettes choisies) | `POUR-LES-IA.md` |
| Remplacer les formes simples par de vrais modèles 3D détaillés (bâtiments, meubles, décor) | décidée, en cours | `decisions-suite.md` |
| Dialogues avec les deux avatars en 3D animée | en attente (après les modèles 3D) | `decisions-suite.md` |
| Une dernière ville vivante selon le calendrier, animée par cinq « fantômes » (avatars d'amis et du club) | en attente (rythme validé ; demande de lire le serveur) | `decisions-suite.md` |
| Tutoriel du tout premier lancement | en attente (après les modèles 3D) | `decisions-suite.md` |
| Île Casino (4 salles, jetons) | mise de côté par Corentin (09/12/2026) | `decisions-suite.md` |
| Véhicules entre les îles (jet-ski), plongée sous l'eau | simple idée | `IDEES.md` |
| Météo par région, événements au hasard, danser avec d'autres joueurs | simple idée | `IDEES.md` |
| S'asseoir sur les bancs, pêcher, le vieux sage caché | en attente | `decisions-suite.md`, `decisions.md` |
| Visages 3D plus reconnaissables | en attente (« après la publication officielle et un mois de retours ») | `decisions-suite.md` |
| Cinq autres « aventures » dans le Hall (six guichets, un seul ouvert) | simple idée (contenu à vérifier) | `POUR-LES-IA.md` |

**La communauté**
| Idée | Statut | Source |
|---|---|---|
| Tests finaux par Corentin et deux amis | décidée | `PASSATION.md` |
| 10 jours de Pass gratuits pour les joueurs de la bêta | décidée (08/12/2026) | `PASSATION.md` |
| Donner un code secret à chaque créateur | en attente | `A_FAIRE.md` |
| Essai de la guerre de clan à plusieurs vrais comptes | en attente | `A_FAIRE.md` |
| Autres joueurs visibles dans le monde | « pas au début » | `decisions.md` |

---

## 10. Mises à jour du journal

**Historique rangé (22/12/2026, Studio · Organisation ; décision n° 29 de Corentin, question 10 « Ranger les deux »).** Le
tableau de cette partie et les entrées datées jusqu'au 19/12/2026 (lignes 367 à 2174 d'avant le rangement, 200 Ko) sont
dans `docs/studio/archives/journal-de-bord-jusqu-au-2026-12-22.md`, mot pour mot : ne pas l'ouvrir en entier, y chercher un
mot avec `grep -n`. **Règle de roulement** : quand ce journal dépasse 60 Ko, les entrées les plus anciennes partent dans une
nouvelle archive datée (on coupe par position, on copie sans retaper, on prouve) ; une archive n'est jamais modifiée après
coup. Les nouvelles entrées s'ajoutent à la fin, comme avant.

### 22/12/2026 — Clôture de la discussion « Ajouts Prime Time et Tapis Libre à deux, étape 3 » (rien ne change dans le jeu)
- **Fait et fusionné (19/12/2026)** : les 5 ajouts Prime Time (#306 à #308 : fin de combat une page, fiche avant-match,
  classements enrichis, réglages en onglets avec glossaire des prises, compte) ; Tapis Libre à deux étape 3 (#310 : ce qui
  compte, tapis et cartes côte à côte, Défier sur le tapis ; #312 : classé sur le tapis +30 ; #313 : abandon si l'appli est
  fermée) ; Luttes du monde (#314 : déblocage par le classé sur le tapis ou le mode histoire ; #315 : épisodes WATW, documentaire,
  « Nouvel épisode ») ; contrôle de fin de lot (#316 : 4 aides complétées). Kit communication : carrousel 0.137 en tête.
- **Laissé en place pour les autres** : la tâche planifiée « Épisodes WATW : liens dans le jeu » (chaque soir 21 h 13, Sonnet,
  notification seulement s'il manque un lien) ; la ligne du brief de JARVIS (même contrôle) ; la marche à suivre de la
  discussion WATW (PROMPT-STUDIO-WATW.md, « Après une publication »).
- **Reste à faire, pour une prochaine discussion** : le combat de chaque Lutte du monde (laamb et sambo d'abord, moteur du
  Tapis Libre) ; la lutte au sol, la gréco et la plage (IDEES.md) ; le code mort de l'ancienne « salle chrono »
  (src/page/ecrans/tapis-ligne.ts, gardé par choix de Corentin) ; la quête du jour « contre un ami » qui compte tout combat
  en ligne gagné (gardée telle quelle). À vérifier sur deux iPhone : le classé sur le tapis entre vrais joueurs (file
  `attenteTapis`) et le défi sur le tapis (code de 5 lettres), qui dépendent des règles du serveur publiées le soir.

### 22/12/2026 — Clôture de la discussion « Carte du mode Online dans le Hall » (archivée)
- **Tout est sur main** (versions 0.130.0 à 0.133.0, publiées et validées par Corentin). La branche `claude/carte-online-hall` n'a
  plus rien d'avance sur main. Aucune action de Corentin n'est en attente de cette discussion.
- **Ce qu'elle a fait** : le Nexus WBC derrière la porte Online du Hall (billet, tampon « Online », téléportation ; style Minuit
  Doré, GUIDE-DE-STYLE § 9) ; les Terrasses à trois étages, les lignes de lumière, le sol à grille et reflets, la route de lumière,
  les lieux secrets ; les intérieurs des bâtiments (« Actions rapides » / « Entrer ») et le club clandestin ; les stands branchés
  sur le duel éclair en ligne, la lutte de plage, le Dojo de Malik et le Tapis Libre ; Darius qui accueille et fait visiter (bulle
  sous lui, autres boutons cachés pendant la visite) ; cinq coachs en ligne à défier (prime de 10 pièces par jour chacun) ; les
  mannequins qui luttent sur les tapis de la place.
- **Où reprendre** : réglages dans `REGLES.hall.online.nexus` (config.ts) ; règles dans `src/moteur/nexus.ts`,
  `nexus-interieurs.ts`, `nexus-pnj.ts` ; lieu et salles dans `src/monde/nexus.ts` ; dessin 3D dans `src/monde/nexus3d.ts` ;
  écrans dans `src/page/ecrans/` (`monde.ts` : fiche des stands, actions rapides, visite de Darius, défis des coachs ;
  `nexus-fiche.ts`, `nexus-rapide.ts`, `tapis-libre.ts`) ; tests `tests/nexus*.test.ts`. L'écran du Tapis Libre est unique et partagé
  avec sa maquette : `src/page/tapis-libre/`.
- **Idées laissées pour plus tard** : voir les vrais joueurs connectés dans le Nexus (et interagir : émote, chat, duel, cadeau,
  échange) ; un Classé pour le Cercle de Poussière ; l'illustration du Tapis Libre à refaire si Corentin veut un sprawl complet
  (question posée par JARVIS · Synchronisation) ; le bouton « Retour au club » du duel de Malik s'affiche aussi depuis le Nexus.

### 18/12/2026 — Reel « Les véhicules arrivent » publié
- Envoyé à @wrestlingbattlecard le vendredi 18/12 à 7 h (heure de Saint-Barth), avec la description validée le 14/12 et le
  « oui » de Corentin le jour même (post vidIQ ea8e9115…). En ligne : https://www.instagram.com/reel/DhFn4rHT1Ek/ (Instagram a mis
  plusieurs minutes à le traiter : vidIQ affiche « submitted » tout ce temps, sans erreur ; ne pas republier).
- Appris : l'outil vidIQ `vidiq_instagram_publish_reel` a disparu entre la programmation et le jour J ; il est remplacé par
  `vidiq_video_upload` (la vidéo entre dans la bibliothèque) → `vidiq_social_post_draft_create` → `vidiq_social_post_publish`,
  qui demande l'accord de Corentin sur le brouillon lui-même. Une publication programmée doit donc prévoir un « oui » le jour J.

### 22/12/2026 — Clôture de la discussion « véhicules » (branche claude/beautiful-cori-vkhp6x)
- Tout le travail du jeu est sur main depuis la 0.129.1 (15/12) : véhicules reliés à l'histoire (skate, pirogue, 4×4 du
  rallye), pirogue sur les lacs de Central Park et caméra en mer, boutons Toit / Ascenseur, défi du skateur, JARVIS en
  hologramme 3D, cartouche prénom + rôle au-dessus des personnages, prénoms des habitants de New York.
- Reel « Les véhicules arrivent » publié le 18/12 (lien plus haut). Section « Monde ouvert 0.129 » ajoutée en tête du Kit
  communication WBC.
- Pour la suite : la clé API Meshy est rangée dans l'environnement (1 100 crédits/mois, `api.meshy.ai`) ; un nouveau
  personnage 3D se fait par l'API Meshy puis `outils/squelette-meshy/convertir.py` (voir l'entrée du 14/12 soir).
- Rien en attente de Corentin. Discussion archivée.


### 16/12/2026 — Diaporama « Pedro, le gardien »
- Diaporama de présentation de Pedro (privé) : https://claude.ai/artifact/7dZUxfEAFZQ5nfwvEGkRJx — qui il est, ses 12
  expressions, ses illustrations (Créateur, Classique, Beach), ses 9 cartes dessinées par le jeu, sa place dans le monde
  (fantôme du pont de l'Île Compétition) et son modèle 3D (le pêcheur au chapeau de paille). Dernière diapo : une vidéo
  motion design de 20 s proposée, à faire si Corentin valide.
- Nouvel outil réutilisable pour tout personnage : `outils/fiche-perso/` (cartes telles que le jeu les dessine + modèle 3D
  seul qui tourne ; `construire.mjs`, puis `photos.mjs`). Appris : le modèle 3D de Pedro est volontairement un pêcheur
  (docs/monde-ouvert/CARTE.md : « il pêche sous les cocotiers »), ce n'est pas une erreur de modèle.
- Diaporama validé (16/12) → Reel « Pedro, le gardien » : 20 s, vertical, sans voix (aucun crédit), modèle
  `outils/motion-reel/modele-pedro.html`. Plans : le pont (image du jeu qui avance), Pedro qui tourne sur son socle
  (fantôme bleuté puis réel, filmé avec `outils/fiche-perso/`), son défi, ses cartes en éventail, « Bats-le ».
  Appris : sur un pont, la caméra du jeu est fixe vue d'en haut (`tourner` n'y fait rien) ; le tour du modèle seul la
  remplace bien.
- Voix et musique (16/12) : voix « Coco 2 » de Higgsfield (text2speech_v2 elevenlabs, voice_id element
  03af24e7-f804-4e21-acc4-e67826df365a, 0,3 crédit la phrase, 5 phrases = 1,5 crédit) et musique de la bêta 2.0 reprise
  (vidIQ job_605965bf-9c98-4e91-ae65-d14ffff3a171, lien S3 téléchargeable). Appris : les deux liens se téléchargent
  depuis le cloud (cloudfront Higgsfield et S3), donc le mixage se fait ici avec ffmpeg (voix calée par plan, musique
  baissée sous la voix, -14 LUFS) : aucun crédit vidIQ d'assemblage.

### 22/12/2026 — Clôture de la discussion « kind-volta » (combats 3D lot 0, étoile de mission, Pedro)
- Fait ici et déjà sur main par d'autres demandes : combats 3D lot 0 (lecteur de clips à deux, 4 versions par prise, corps
  solides), étoile qui range la mission principale (0.128.3), prompt du lot 1 (repris par la discussion « lot1-videos »).
- Fait ici, en plus, sans rien changer au jeu : l'outil `outils/fiche-perso/` (cartes d'un personnage dessinées par le jeu
  + son modèle 3D seul qui tourne ; sert à tout diaporama ou Reel de personnage), le diaporama de Pedro
  (https://claude.ai/artifact/7dZUxfEAFZQ5nfwvEGkRJx) et son Reel de 20 s (voix Coco 2, musique de la bêta 2.0 ;
  modèle `outils/motion-reel/modele-pedro.html`). Le MP4 n'est pas dans le dépôt (`*.mp4` ignoré) : refaire avec
  `rendre.cjs` puis le mixage décrit plus haut. Pas publié sur Instagram : à décider par Corentin.
- Reste ouvert, pour une autre discussion : publication du Reel de Pedro (heure, description « en collab avec
  @cocoach_wrestling », sous-titres vidIQ si voulus).

### 18/12/2026 — Le robot du monde remis à niveau après trois refontes d'écran (discussion secondaire du monde ouvert)

- **Erreur d'équipe** : l'écran du monde au plan complet (gros bouton orange), puis le menu Prime Time (pause du monde,
  boutique couchée) ont été fusionnés sans repasser `outils/apercu-jeu/essai.mjs` : il donnait environ 70 faux défauts et
  s'arrêtait en route. Un robot en retard ne garde plus rien.
- **Réparé** : le robot appuie sur le gros bouton comme un joueur (`voir()`, appelé par `va()` ; l'aperçu expose
  `window.__devant`), attend la fête « Mission accomplie », ignore le bouton « Sauter », contrôle la pause du monde et
  la boutique couchée. Tour complet : 0 défaut sur la 0.134.0.
- **Vrai défaut trouvé au passage** : le « + » des pièces faisait 26 × 26 au doigt ; zone à toucher portée à 44 × 44.
- **Règle proposée** : qui change un écran du monde repasse le tour complet du robot avant de fusionner, et l'adapte
  dans la même demande de fusion.

### 22/12/2026 — Passation : la discussion secondaire du monde ouvert s'arrête (« Monde ouvert – suivi studio »)

- **Dans main avant cette note** : personnages 3D à squelette, Coureur, aventurier et aventurière avec leur tenue selon le
  monde, marche / course / attente et gestes (saluer, parler, hocher la tête).
- **Envoyé avec cette note (0.137.3, accord de Corentin)** : le « + » des pièces à 44 × 44 au doigt ; le robot
  `outils/apercu-jeu/essai.mjs` remis à niveau (gros bouton orange, pause, boutique couchée, appel de Darius après une
  mission, casier du Vestiaire devenu « Mon lutteur »).
- **Défaut du jeu trouvé par le robot, pas corrigé** : ouvert depuis le casier du Vestiaire, « Mon lutteur » est recouvert
  par le bandeau « Menus » du monde (`.monde-entete`, `majEntete` dans `src/page/ecrans/monde.ts`), qui cache son bouton
  Retour ; la croix du bandeau ramène au monde. Le robot le signale tant qu'il est là.
- **Pas dans main, seulement dans `monde-ouvert`** : la tenue choisie qui s'impose au personnage 3D du monde (QCM du 17/12,
  commit `46fcc457`). Garder la règle (`tenueDuCasier`, `modeleAventurier`), la brancher dans `src/page/ecrans/lutteur.ts` :
  l'ancienne fenêtre du casier n'existe plus. Et, écrits par d'autres discussions : `docs/monde-ouvert/plan-menu-principal.md`,
  les lots d'images `joueur-noa` et `menu-prime-time`, des notes dans `IDEES.md`. Ne pas supprimer cette branche.
- **En attente de Corentin** : la tenue ci-dessus ; le dessin de la tenue « générale » (demandée à la discussion locale le
  17/12, rien de dépensé à cette date) ; un essai du monde sur iPhone (chargement jamais mesuré, pieds qui glissent).

### 22/12/2026 — Récupération du projet, lot F (fiabilité) et plan du Studio WBC (branche claude/dev-local)
- Copie de travail propre `/Users/coco/Projects/wbc-dev` (worktree, branche claude/dev-local, partie de main 0.137.2) : le clone
  d'origine restait sur la branche d'images generations-chrome (0.107 + 573 commits d'images).
- Fait, non encore fusionné : joystick qui ne reste plus bloqué (WBC-01, reproduit 0-4 puis 8/8 gestes sur iPhone), écran
  « Connexion… » qui n'est plus une impasse, pause au second doigt (F1), compteur de performances administrateur et diagnostic
  copiable dans la Pause (F2.1a-d). Chaque lot relu par une équipe d'assistants : de vrais défauts trouvés à chaque fois.
- Appris : le navigateur intégré de l'app tourne à ~1 image/s quand la discussion n'est pas à l'écran (mesurer avec Playwright) ;
  le serveur de dev ne montre pas WBC-04 (il charge les sources) ; Safari iPhone n'envoie pas de « click » pour un second doigt
  tant qu'un autre est posé (d'où surAppui) ; des seuils de saccade pile sur 33/50 ms dépendent de l'arrondi de l'horloge.
- Corentin a validé le pilote du Studio WBC (diaporama https://claude.ai/artifact/3dFAQhP33TpdVAhLCNWEMK, fait avec ChatGPT).
- Passation complète : `docs/studio/PASSATION-RECUPERATION.md`.

### 22/12/2026 — Studio WBC, phase 1 (fondation) : bibliothèque commune, tri du Mac, rangement (branche claude/dev-local)
- Dépôt privé **bailetCO/studio-commun** créé avec l'accord de Corentin : annuaire, méthodes, missions, décisions (celles des
  21-22/12, datées), passations, protocoles (garde-fous, fiche de mission et grille de fluidité de ChatGPT reprises telles
  quelles), fiche de la mission WBC-F2. Le dépôt « studio » existant est celui des réseaux (chef d'orchestre) : rien à voir.
- Tri du Mac (disque à 93 %), avec l'accord de Corentin lot par lot : installateurs, Android Studio de 2020 et les jeux à la
  Corbeille (≈ 21 Go, il la vide lui-même) ; cache npm vidé ; 32 Go de vidéos rangés dans iCloud Drive › « Vidéos du Mac »
  (anciens emplacements notés dans le dossier). Deezer (11 Go) et iMovie (22 Go) : pas à pas donné à Corentin. Aucune sauvegarde
  Time Machine : prévue début janvier. Photos : taille inconnue (dossier protégé), sans doute le plus gros.
- Rangement : /relais avait trois copies (dépôt, compte du Mac, plugin claude.ai), deux chargées ensemble ; un seul texte
  désormais (dépôt = compte = studio-commun), le plugin en double est à retirer par Corentin. Fréquences vérifiées dans les
  routines cloud : JARVIS – Relais une fois par jour (≈ 14 h), relève silencieuse des signalements 4 fois par jour ; textes de
  /relais, /signalement et /promptcheck (17 fonds) corrigés. Archivées (jamais supprimées) : « Cloner le dépôt studio-watw »,
  « Partenaires · Pack Partenaire ». L'ancien « Openspace · Régisseur » (cloud) est à archiver par Corentin.
- Appris : la grille de ChatGPT découpe les 90 s en 9 tranches de 10 s (garde, marche, cercles, feintes, double jambe, simple
  jambe, tour de hanche, sprawl et contre, sol) : la séquence de mesure F2.2 suit exactement ces tranches. Les routines cloud se
  lisent avec RemoteTrigger (list), pas avec les tâches planifiées locales (aucune sur ce Mac).

### 22/12/2026 — Lot F2.2 : la séquence de mesure de 90 s (branche claude/dev-local)
- Fait : 90 s de lutte libre écrites à l'avance (src/moteur/tapis-libre-mesure.ts), les deux lutteurs pilotés par le script,
  identiques à chaque passage, sur les 9 tranches de 10 s de la grille de ChatGPT ; score final 10-2. Lancement par Pause ›
  Réglages › Diagnostic ou par ?mesure (administrateur ou Mac) ; à la fin, la Pause s'ouvre seule sur le Diagnostic, avec le
  bilan tranche par tranche. Corentin a validé l'arbitre qui relève plus tôt, seulement dans la séquence.
- Relecture adverse : 9 défauts réels corrigés (bilan impossible à copier sur téléphone à la fin, temps réel qui comptait la
  veille de l'écran et l'arrêt doré, ?mesure qui menait à l'écran Aventure, démarrait pendant le chargement et restait dans
  l'adresse, compteur resté allumé, lancement par-dessus un classé, porte de ?mesure sans test).
- Appris : Playwright sans fenêtre, réglages par défaut (`channel: 'chromium'`), passe par la carte graphique du Mac (Metal) et
  tourne en temps réel ; avec SwiftShader (rendu logiciel), 0,2 image/s, inutilisable. Premier essai complet sur le serveur de
  développement (toutes les prises chargées) : 60 i/s en régime normal, mais une saccade de 1,2 à 2,4 s au premier usage de
  chaque prise (garde, feintes, double et simple jambe), à surveiller dans la mesure « avant » (F2.3).

### 22-23/12/2026 (nuit) — Relais de nuit : lot F (F5, F4, F3, F2 bis), pièces du Studio, réunions ChatGPT (branche claude/lot-f-nuit-d323fc)
- Contexte : Corentin dort ; il a demandé de finir les corrections du lot F et la conception du Studio pilote avec ChatGPT, puis un
  compte rendu en diaporama (Claude) et en motion design avec voix (ChatGPT, abonnement). La discussion d'avant avait atteint sa
  limite de mémoire : relais par une nouvelle discussion, dans son propre worktree, coupé de claude/lot-f-suite (WBC-04 et
  mesures). Carnet minute par minute : studio-commun, passations/nuit-2026-12-22.md.
- Fait : F5 (code de salle faux : l'invité cherche la salle, « Salle introuvable » après 12 s, comme au Tapis), F4 (l'abandon en
  classé aux cartes ne coûtait jamais de points : −7 enfin compté, une seule fois ; marque « combat commencé » gardée à la
  reconnexion ; sortie d'une salle reprise = abandon annoncé), F3 (Tapis à deux : l'invité qui cache l'appli envoie « joystick
  lâché », sa commande ne vaut que 0,3 s, l'hôte qui revient reprend sans bond). Chaque fois : test qui échoue d'abord, tests
  voisins, relecture adverse par un assistant. Les détails de règle sportive restent des QCM (studio-commun,
  passations/qcm-jeu-matin-2026-12-23.md).
- F2 bis (WBC-06, commit 605205df) : les à-coups de 40 à 100 ms au premier usage d'une prise venaient des RÈGLES (place des deux
  lutteurs calculée en direct au début et à la fin de chaque scène), pas de la 3D : 57 instants calculés d'avance dans
  src/moteur/bassins-cuits.ts (outil : npx tsx outils/clips/cuire.ts --bassins ; un test dit si la table n'est plus à jour).
  Combat identique au bit près (journal, score 10-2, places) ; hors navigateur, la séquence de 90 s passe de 4,5 s de calcul à
  52 ms. Le gel d'≈ 0,7 s au départ n'en vient pas : à tracer à part.
- ChatGPT (réunion F2) : WBC-04 validé techniquement sur Mac, note visuelle 4 → 7,3/10, demande de validation sportive du
  sprawl (vidéo « après », 01:20), critères pour le gel de départ (acceptable seulement pendant le chargement).
- Appris :
  - Une mesure de fluidité « avant correction » dépend énormément de la charge du Mac (4,4 i/s chargé, 10,8 au calme) : noter la
    charge (`uptime`) avec chaque mesure et refaire un contrôle au calme avant d'annoncer un chiffre. On a dû corriger un
    chiffre déjà donné à ChatGPT.
  - Le navigateur intégré n'envoie que des fichiers de 10 Mo au plus : réduire une vidéo avec /Users/coco/Outils/ffmpeg/ffmpeg
    (h264 à ≈ 560 kb/s : 90 s ≈ 7 Mo). Pour écrire un long message à ChatGPT sans risque d'envoi par Entrée : un événement
    « coller » (paste) sur son éditeur, puis relire le texte avant « Envoyer ». Les fichiers .md se joignent aussi.
  - Une relecture adverse trouve des défauts que les tests ne voient pas (F5 : un code collé coupé à 5 lettres avant le filtre) ;
    et une première correction peut ne pas corriger le cas visé : le test l'a montré tout de suite.
  - Quand le Mac est chargé (un rendu vidéo de WATW a fait monter la charge de 26 à 113 pendant la mesure finale), une mesure
    seule ne prouve rien : alterner, dans les mêmes conditions, l'ancienne et la nouvelle version (docs/studio/mesures/
    F2bis-apres-2026-12-23/comparaison-alternee). Lire l'heure sur le Mac (`date`) avant de l'écrire dans un carnet.
- Fin de nuit : suite complète 2 932 tests verts (un test attendait la version construite, relancé après). Diaporama du compte
  rendu (11 diapos, relu par ChatGPT) : https://claude.ai/artifact/KuPMHEB3cqJqzFSjo92QGW ; motion design avec voix fait par
  ChatGPT avec l'abonnement (1 min 28 s, 0 crédit), dans sa discussion « Audit du jeu ».
- Points fragiles : 0,3 s pour la commande de l'invité est à mesurer sur un vrai relais (pics de réseau > 0,2 s) ; la règle de
  l'abandon d'un combat classé jamais repris attend Corentin ; le gel d'≈ 0,7 s du départ du combat n'est pas expliqué.

### 22/12/2026 — Trois entrées reprises de la branche monde-ouvert (rangement des journaux)

Copiées mot pour mot depuis `origin/monde-ouvert` par Studio · Organisation (décision n° 29, question 10) : elles n'étaient pas
sur `main`. La fusion de `monde-ouvert` (son code) reste une mission à part.

### 17/12/2026 — Pilotage du monde ouvert : fin de la discussion « Monde ouvert – principal »
- Fait : Tapis Libre (lancé d'après une vidéo d'un jeu de lutte), duel éclair en ligne, Nexus, filtres de la Fusion
  (signalement de Mathis), carte Personnage de Noa, analyse du concurrent SKRAP → plan du menu principal
  (`docs/monde-ouvert/plan-menu-principal.md`), direction **Prime Time** choisie parmi 3 maquettes, lot de 21 illustrations
  (`menu-prime-time.json`) confié à JARVIS sur le Mac. Joueurs en 0.133.1.
- Leçon : une discussion du cloud ne peut pas écrire à une session qui tourne sur le Mac ; donner à Corentin le texte à
  coller. Une discussion trop longue ne peut même plus faire compter une autorisation : changer de discussion plus tôt
  (après 2 ou 3 gros chantiers).

### 22/12/2026 — Pilotage du monde ouvert : fin de la discussion (relais pris)
- Fait le 17/12 au soir : section 6 du plan du menu (`docs/monde-ouvert/plan-menu-principal.md`), « une seule navigation » :
  « Menu » ouvre partout la même Pause (Reprendre · Réglages · Menu principal), un seul écran à la fois, tableau des 7 modes.
  Outils 3D (Recast, Effekseer, allègement) reportés **après le menu** (`IDEES.md`). Discussion « WBC – Menu principal Prime
  Time » créée ; depuis, les branches `claude/menu-prime-time*` et « Prime Time partout » ont pris le relais.
- Non fait par cette discussion : la fusion de main dans `monde-ouvert` (conflit dans `src/page/ecrans/monde.ts`, du code du jeu :
  laissé à la discussion qui reprendra la branche ; la branche ne porte que des documents).
- Leçon : une branche « documents seulement » qui reste ouverte longtemps prend du retard sur main ; la fusionner souvent, ou
  verser ses documents sur main par une petite demande de fusion.

### 22/12/2026 — Fin de la discussion « combat BD » (branche claude/combat-3d-review-u1noi9)
- Discussion close, relais pris par les autres discussions. Tout son travail est dans monde-ouvert (dernier apport :
  46fcade4, combat BD pour tous les adversaires du monde, endurance en pourcentage). Rien en attente sur la branche.
- Points laissés ouverts, à reprendre seulement s'ils restent utiles avec le futur combat 3D : modèle 3D de Toto, des
  avis de recherche et de la tour (mannequin bleu en attendant) ; images pilotes des scènes (validées « pour
  l'instant » par Corentin le 12/12).

### 22/12/2026 — Rangement des journaux (Studio · Organisation, décision n° 29, question 10)

- Journal de bord : 257 Ko → environ 60 Ko ; entrées jusqu'au 19/12 dans `docs/studio/archives/`, mot pour mot (trois preuves).
  decisions-suite : même méthode. Alerte de taille ajoutée à `scripts/synchro.sh` ; /optimisation remis au calendrier.

### 22/12/2026 — Règles du lot F : abandon en classé, Tapis à deux, chargement, défauts WBC-05 à 10 (branche claude/lot-f-regles-9146fe)
- Discussion lancée par la discussion « Récupération » à partir de `claude/lot-f-vers-test` (0.137.5), sans jamais y pousser.
  Choix de Corentin : studio-commun, `decisions/2026-12-22.md` n° 24 à 27 ; une étape à la fois, avec son accord.
- Étape 1 (F4 bis, J3 à J6) : « Reprendre » un classé aux cartes pendant 10 min (`REGLES.classement.repriseClasseMin`),
  puis −7 au lancement suivant, au retour dans l'appli (Corentin a choisi (a) : l'arrière-plan compte comme une appli fermée)
  ou en touchant « Reprendre » trop tard ; la victoire par abandon après 5 tours VRAIMENT joués (le moteur compte aussi le tour
  en cours : avant, c'était dès 4) ; classé contre l'ordinateur : −10 au bouton retour (fenêtre annoncée) et au lancement
  suivant si l'appli a été fermée. Trouvé en vérifiant J4 : l'adversaire parti avant de choisir sa carte laissait celui qui
  abandonne bloqué sur « Abandon envoyé », sans −7 ; corrigé (40 s, puis abandon compté et menu). Aussi : lancer un autre
  classé effaçait l'ancien combat jamais repris sans rien compter.
- Appris : en développement, le jeu met environ 15 s à démarrer dans le navigateur intégré (des centaines de fichiers chargés
  un par un) : attendre la fin du chargement avant de juger un essai au lancement. L'anti-triche du classement (60 s entre
  deux combats en ligne comptés) fait ignorer un second abandon compté dans la même minute : à savoir pour les essais.
- Relecture adverse (un assistant, lecture seule) : 6 défauts réels corrigés avant le commit. Le plus sournois : l'anti-triche
  de 60 s du classement ignorait un second abandon compté dans la même minute, alors que le message l'annonçait (les pertes
  par abandon passent désormais toujours). Aussi : le minuteur de J4 n'était pas lié à la manche (une revanche aurait été
  éjectée), une sortie de la salle avant 40 s oubliait l'abandon, « Quitter le combat ? » pouvait compter −10 après une fin
  normale, et la fenêtre restée ouverte bloquait ensuite le bouton retour.
- Point fragile : un classé contre l'ordinateur laissé entre 5 et 10 min en arrière-plan est annulé par « Rafraîchir »
  (règle de l'étape 7 : ni gagné ni perdu) ; question posée à Corentin.
- Point fragile : sur Android ou un ordinateur, la page peut continuer de tourner en arrière-plan ; un combat peut alors finir
  avant le retour du joueur, et c'est son résultat normal qui compte au lieu de l'abandon. Sur iPhone, la page s'arrête.
- Étape 2 (F3 bis, J7 à J9, et le choix (b) pour le classé contre l'ordinateur) : au Tapis à deux, l'ordinateur joue à la place de
  l'invité qui quitte l'appli (il le dit en partant) ou ne répond plus depuis 1,5 s, défense automatique en Réflexe, jusqu'à son
  retour ; celui qui revient après plus de 10 s lit le texte de Corentin (« combat interrompu, il ne compte pas ») ; en classé,
  c'est un abandon (−7), et l'autre gagne par abandon seulement s'il a reçu le signal du départ. Classé aux cartes contre
  l'ordinateur : 5 min d'absence (assez pour « Rafraîchir ») = −10. Réponses de Corentin notées dans studio-commun (n° 30).
- Appris (relecture adverse, 4 défauts réels) : déduire « tu es parti » de sa seule durée d'absence donnait de faux abandons (le
  combat avait pu finir normalement, ou l'autre abandonner, pendant l'absence) et des résultats différents sur les deux
  téléphones. Réparation de fond : celui qui fait tourner les règles (l'hôte) décide COMMENT le combat a fini et l'envoie
  (`finPar`), une seule règle sans affichage en tire le résultat des deux côtés. À retenir pour tout jeu en ligne : un seul
  arbitre pour le motif de fin, jamais deux devinettes.
- Étape 3 (J11) : « Le tapis se déroule… » attend aussi les 19 prises, au plus 4 s de plus (`chargement.prisesMaxS`). En
  développement, les prises viennent des sources : l'attente réelle ne se voit que sur la version construite (passage de fin de lot).
- Étape 4 (WBC-05) : la 3D refusée (WebGL) laissait « Le tapis se déroule… » sans aucun bouton (erreur rattrapée par personne).
  Désormais : message « Le tapis ne s'ouvre pas », « Réessayer » et « Retour », et « Retour » après 10 s de chargement, dans tous
  les modes. Trouvé en chemin : à deux, partir avant le coup d'envoi pouvait donner une victoire par abandon à l'autre ; rien ne
  compte plus avant le coup d'envoi. Le Tapis Libre garde ses boutons Or & Émail (guide, § 9), pas Prime Time.
- Étape 5a (WBC-07, choix (a)) : « Combat entre amis » montre d'abord le tapis à deux, « Rejoindre », les cartes, puis le classé
  en bas (seul accès au classé sur le tapis : rien supprimé). Le formulaire est visé par sa classe, plus par « le premier form ».
- Étape 5b (WBC-08, choix (a)) : « Inviter ▸ » dans les salles entre amis (tapis et cartes) : menu de partage avec le lien
  `?salle=CODE`, sinon copié ; l'ami qui le touche entre directement dans la salle (après la création de son compte s'il est
  nouveau). Pas essayé jusqu'au bout avec un nouveau joueur : ça créait un compte sur le vrai serveur depuis le Mac (séance iPhone).
- Point fragile : sur iPhone, un lien s'ouvre dans Safari, pas dans le jeu posé sur l'écran d'accueil (rangements séparés) : un
  ami qui joue par l'icône verra l'accueil d'un nouveau joueur dans Safari. Le code affiché reste l'autre chemin.
- Étape 5c (WBC-09, choix (a)) : sans carte Personnage, presque tout écran hors menu renvoyait à sa création (les écrans Prime
  Time ajoutés après le 17/12 étaient rangés après cette porte). Désormais Mon lutteur, le compte, Tapis Libre, Luttes du monde
  et l'invitation au tapis s'ouvrent sans elle ; le jeu de cartes la demande toujours. Une règle sans affichage, testée.
- Étape 5d (WBC-10, choix (a)) : la fenêtre « Rafraîchir » (classe blocage-appareil) n'était pas vue comme une fenêtre : l'annonce
  de la bêta s'ouvrait dessous et comptait comme lue. Une seule règle « écran libre » et une seule fenêtre d'accueil par ouverture
  (src/page/accueil-unique.ts) ; les bulles de l'ouverture en file. Appris : quand plusieurs messages vérifient « rien à l'écran »
  chacun à sa façon, l'un finit par oublier une sorte de fenêtre : une seule liste pour tous.
- Étape 6 : fiche `missions/WBC-11.md` écrite dans studio-commun (gel de départ : trace Chrome à ajouter à l'outil de mesure,
  repères dans le jeu, critères de ChatGPT) ; rien de corrigé. À mesurer sur la version qui contient J11.
- Fin de lot : tous les tests (3031/3034 sous un Mac saturé, charge ~300 : le test de vitesse du cerveau passe au calme ; un vrai
  défaut trouvé et corrigé, une fonction nommée « $ » que le test de la monnaie prenait pour un prix). Version construite, Mac au
  calme : 60 i/s, 19/19 prises, pire image 28-36 ms hors départ (80-90 ms hier : J11 charge les prises avant), gel de départ
  645-656 ms (WBC-11). Mesures : docs/studio/mesures/lot-f-regles-2026-12-22/.
- Publication : #329 fusionnée sur la carte de Corentin (« Je lance (fusion) »), version de test contrôlée (0.137.6, 8e7c1fcb) ;
  Corentin a validé la 0.137.6 lui-même (le navigateur intégré n'est pas connecté au compte administrateur : jamais de mot de
  passe tapé par Claude), puis la session a lancé le workflow de publication (règle ci-dessous). Appris : la publication
  programmée « de 20 h » part avec des heures de retard chez GitHub (21/12 : vers 1 h et 2 h 15 à Paris) ; ne pas annoncer
  « demain 20 h » sans regarder si celle du soir est déjà passée.

### 22/12/2026 — Règle de Corentin : après sa validation de la version de test, la session lance la publication

- Corentin, 22/12/2026 au soir : « dès que je valide la version test, la conversation qui travaille dessus me propose le lien
  pour faire fonctionner le workflow ou le fait d'elle-même. Je ne peux pas faire publier directement sur le jeu. »
- Concrètement : après sa validation dans le tableau de bord (vérifiable sans compte : document Firestore `publication/etat`,
  champ `versionValide`), soit lui donner le lien https://github.com/bailetCO/wrestling-battle-card/actions/workflows/pages.yml
  (« Run workflow », publier = oui), soit lancer `gh workflow run pages.yml --repo bailetCO/wrestling-battle-card --ref main
  -f publier=oui` ; puis contrôler le `version.json` des joueurs et lui en rendre compte, en français.
- Première application : la 0.137.6, le 22/12 à 22 h 24 (heure de Paris).
- À reporter dans la skill /publier (étape 10b) et sa copie de studio-commun (`competences/publier`) : les deux ensemble.
