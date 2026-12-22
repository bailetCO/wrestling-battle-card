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

| Date | Qui | Ce qui a été ajouté |
|---|---|---|
| 10/12/2026 | Claude (conversation « monde ouvert »), à la demande de Corentin | Création du journal : identité, équipe, routines, 21 compétences, 24 erreurs et réparations, points fragiles, propositions, idées. Sources : `CLAUDE.md`, `README.md`, `IDEES.md`, `A_FAIRE.md`, cahier des charges, `docs/monde-ouvert/`, `.claude/skills/`, historique git depuis le 05/12/2026, journal de la conversation du 07 au 10/12/2026. À vérifier par Corentin : le nom du studio, et les lignes marquées « à vérifier ». |
| 10/12/2026 | Claude (conversation « monde ouvert ») | Diaporama tiré du journal (12 diapositives) : https://claude.ai/artifact/HweTrog2Ei3boK4rdyDKUj. Le journal est pour l'instant sur la branche `monde-ouvert` seulement ; sa mise sur `main` (avec une ligne dans `CLAUDE.md`) attend l'accord de Corentin. |
| 10/12/2026 | Claude (conversation « monde ouvert »), réponses de Corentin en QCM | Nom : Studio Cocoach (le studio) et WBC Studio (l'atelier d'illustrations). Qui écrit : celle qui apprend ou se trompe, et celle qui termine une grosse étape. Séance iPhone à la fin de chaque gros lot. Le journal va aussi sur `main`, cité dans `CLAUDE.md`. |
| 10/12/2026 | Claude (conversation « monde ouvert ») | **Grosse étape terminée : les réponses de Corentin aux 60 questions sont en place** sur `monde-ouvert` (relevés raccourcis, scène d'arrivée de la montre pour tous, niveau expert pour Toto et Levan, encart « Style de lutte », avis de recherche avec niveaux, quatre familles d'actions pour toutes les cartes, cerveau reréglé : normal 60,2 %, fort 45,4 %, facile 76,4 % pour une cible de 80 %). **Erreur et réparation** : l'encart « Style de lutte » a rallongé la fenêtre de Malik, qui a recouvert le bouton « Double jambe » (l'appui tombait sur « Passer »). Trouvé par le robot `ACTION=1` après la fusion, pas avant : chaque chantier passait seul. Réparé en plaçant le bouton sous la fenêtre. **Leçon** : après avoir fusionné plusieurs chantiers, rejouer tous les parcours du robot sur l'ensemble, et pas seulement ceux du dernier chantier. **Autre leçon** : un changement de cartes (quatre familles) déplace les niveaux de difficulté ; remesurer le cerveau après chaque changement de cartes. |
| 10/12/2026 | Claude (conversation « monde ouvert »), choix de Corentin | **Économie de jetons.** Constat : 9 tâches planifiées faisaient environ 48 passages par jour, et cette discussion, longue de 3 jours avec jusqu'à 5 agents en parallèle, consommait Claude Fable (41 % un jour après la remise à zéro). Décidé : tâches réduites et fusionnées, 2 agents au plus (Sonnet pour le mécanique), vérifications ciblées, une discussion neuve par gros lot, décisions rangées en résumé + archive. Règles dans `CLAUDE.md` ; contrôle chaque semaine avec le skill `/optimisation`. **Leçon** : une routine horaire coûte 24 passages par jour même quand il n'y a rien à lire ; avant d'en créer une, se demander si 4 passages suffisent. |
| 10/12/2026 | Combat 3D annoncé « jouable » à tort | Corentin a demandé s'il pouvait essayer un combat en 3D ; la réponse a été « oui, contre Malik » d'après une ligne du résumé des décisions, sans ouvrir `combat-3d-etat.md` ni l'aperçu. En réalité le combat de Malik s'ouvre sur l'écran de cartes ; seuls l'action dans le monde (double jambe, relevé) et les scènes de poses existent en 3D. Corrigé dans la discussion, résumé des décisions précisé. **Leçon** : avant de dire « on peut l'essayer », ouvrir le document d'état du bloc ou lancer le robot ; une ligne de résumé décrit un projet, pas ce qui est codé. |
| 10/12/2026 | Claude (discussion secondaire du monde ouvert) | **Demande 3D des skins envoyée.** Constaté : la page « Prompts 3D — Créateurs, suite » avait été publiée avec l'ancienne consigne « six pièces » alors que le gabarit était passé à 15 pièces le matin, et le lot d'images d'Eric Blackout n'avait jamais été annoncé sur le fil n° 244 (même cause que l'erreur n° 24). Réparé : page republiée au bon gabarit, les deux lots annoncés. **Règles** : quand une consigne commune change (gabarit), corriger aussi les lots écrits mais pas encore envoyés ; avant de publier une page, regarder si elle existe déjà (`list_artifacts`) ; et ne pas relire une page entière pour la contrôler (une ligne `const FICHES` pèse des dizaines de milliers de jetons) : regarder seulement sa date et son titre, puis la reconstruire. |
| 10/12/2026 | Claude (discussion « carte USA », branche à part) | **Première ville du monde ouvert** (New York, étape 1 : le terrain). Appris : le monde en boule ne courbe que les points dessinés, donc un grand sol plat doit être découpé en petits carreaux (3 m), et un long tablier de pont en tronçons ; ce qui se répète par centaines (immeubles, marques au sol, arbres) se dessine « en série » (un seul objet) pour rester fluide ; le robot d'essai utilise la vue de haut et un monde plat, il faut donc aussi photographier avec la vraie caméra des joueurs (`__robotCamera`). Source : `src/monde/ville3d.ts`, `docs/monde-ouvert/decisions-suite.md`. |
| 10/12/2026 | Claude (discussion « carte USA », branche à part) | **Gros lot terminé : la carte USA (New York) est jouable dans l'aperçu d'essai**, guichet fermé pour les joueurs. Appris : (1) la caméra du monde est loin et haute (19 m derrière, 14 m de haut) avec un angle serré : en ville elle passait par-dessus les immeubles, et la rapprocher fait remplir l'écran par le personnage ; la bonne réparation est de la faire monter à distance égale (`hauteurVue`). (2) Un intérieur ne connaît qu'une sortie : pour reprendre les bâtiments de l'archipel sur une autre carte, il faut retenir la carte d'entrée (`depuis`). (3) Toute nouvelle salle doit être meublée (`src/monde/deco.ts`), sinon les tests des salles échouent. (4) Le combat a beaucoup de hasard : même contre l'ordinateur facile, un bon joueur gagne environ 80 % ; enchaîner 5 victoires sans défaite est donc dur (41 % au mieux) : à garder en tête pour toute épreuve « à la suite ». Erreur de ma part : premier réglage de la tour trop dur, corrigé après simulation ; chiffres encore à confirmer par Corentin. |
| 10/12/2026 | Claude (discussion « carte USA », branche à part) | **Tour des Champions : la grande montée (250 étages) et six lutteurs de la tour dans les maisons.** Appris : (1) une règle reprise telle quelle d'une fiction (« 10 victoires avant 4 défaites ») peut être injouable avec nos chiffres ; la simulation l'a montré avant Corentin (1 à 2 % de réussite), il faut simuler toute série « N victoires avant M défaites » avant de la livrer ; (2) ajouter un personnage dans une maison casse les tests qui comptent les habitants de la maison (marchands, professeurs) : les relancer ; (3) le robot a un point « loin de tout » par salle, à déplacer quand on y pose un meuble. Séance iPhone : registre de la montée dans le hall, combat de classement, un lutteur dans le Club (dialogue, combat, retour la même semaine). |
| 10/12/2026 | Claude (discussion secondaire du monde ouvert) | **Caméra dans les pentes (signalé sur iPhone).** Appris : « la caméra passe sous le sol » était en fait son regard qui traversait une butte ; on le trouve par calcul (balayage de l'île) avant de toucher au code. Erreur évitée de justesse : la première réparation (monter la caméra) passait les tests mais rendait le joueur minuscule ; c'est la photo avant/après qui l'a montré. Règle : une réparation d'affichage n'est finie qu'après une photo, même quand les tests sont verts. Photo du signalement non reçue : dire ce qui a été mesuré et demander confirmation. |
| 10/12/2026 | Claude (discussion « carte USA », branche à part) | **Chambre de l'étage 100 à visiter, 10 habitants et 9 panneaux à New York.** Appris : deux éléments au même endroit dont l'un remplace l'autre (ascenseur fermé / ouvert) : même montage que le rocher et l'entrée du bunker, et les deux tests des salles doivent connaître la paire. Fusion de `monde-ouvert` dans la branche : un conflit sur la caméra (ville d'un côté, relief de l'autre), réglé en gardant la caméra de ville en ville et celle du relief ailleurs. Séance iPhone : ascenseur des chambres fermé puis ouvert, la chambre (lit, fenêtre, carnet), parler à trois habitants, lire un panneau devant un pont. |

| 10/12/2026 | Claude (discussion « carte USA », branche à part) | **Essai de style « Tokyo » (Asakusa), à part du jeu** (`outils/essai-tokyo/`). Appris : (1) le gain visuel vient surtout de formes modelées (toits courbes, arrondis), de couleurs peintes sur les formes et d'une lumière chaude ; cela coûte peu si tout un coin de décor est fusionné en un seul objet par zone de 30 m ; (2) les ombres douces sont de loin le poste le plus cher (temps par image × 2,5 en mesure relative) : à proposer en réglage, pas d'office ; (3) la caméra haute du jeu ne montre jamais le ciel en portrait : inutile de soigner le ciel sans décider d'abord de la caméra ; (4) une mesure prise ici, sans carte graphique, ne donne pas des images par seconde de téléphone : ne l'annoncer que comme comparaison, et faire mesurer sur l'iPhone. Séance iPhone : bouton STYLE dans la rue des boutiques, au sanctuaire et sur la rive ; caméra basse ; tourner le téléphone ; parler à la marchande en paysage ; « Mesurer la fluidité » dans les deux styles, avec et sans ombres. |
| 10/12/2026 | Claude (discussion « carte USA », branche à part) | **Nouveau style validé par Corentin sur l'essai Tokyo (60 images/s sur son iPhone), puis aperçu sur l'archipel et New York** (bouton STYLE de l'aperçu d'essai, `outils/apercu-jeu/style-essai.ts`). Appris : (1) on peut refaire un décor sans toucher au code qui le dessine : on relit ce que le jeu a posé (place, taille, couleur de chaque immeuble ou arbre en série), on le cache et on pose la version modelée au même endroit ; (2) le premier essai pesait 1,4 million de triangles à New York : toujours compter les triangles avant de montrer (`window.__styleBilan`) ; (3) un joueur caché par un arbre : ne pas déplacer la caméra, le montrer en silhouette. Erreur : j'avais d'abord annoncé « la caméra ne plonge plus » alors que l'arbre cachait le joueur ; vu sur la photo, corrigé dans la foulée. Séance iPhone : bouton STYLE sur l'Île principale (place, plage, port), puis à New York (héliport, entrée du parc) ; lire le compteur d'images dans les deux styles. |
| 11/12/2026 | Claude (discussion « carte USA », branche à part) | **Gros lot terminé : New York en plan B + C** (quartiers colorés, cinq arènes et leurs champions, série de cartes « NY » en deux raretés, les champions aux étages 245 à 249 de la tour, métro à six stations). Appris : (1) la règle « deux choix au plus par petite fenêtre » décide de la forme d'un système : un métro à six destinations devient une ligne où l'on choisit une direction, et la fenêtre de la station d'arrivée se rouvre pour enchaîner ; (2) un nouvel élément posé dans la ville casse d'abord les tests de place (« touche un immeuble », « on y entre ») : les lancer avant de regarder l'image ; (3) le robot touche tous les boutons : toute nouvelle action qui lance un combat ou déplace le joueur doit être ajoutée à sa liste des actions à ne pas toucher (`essai.mjs`) ; (4) une discussion du cloud peut écrire à la discussion locale une fois que Corentin a approuvé la carte de confiance, par l'outil d'envoi de message entre sessions (l'adresse « bridge » répond 401). Erreur évitée de peu : nom de fonction déjà pris (`lancerArene`) ; chercher le nom avant d'en créer un. Non vérifié : l'écran de fin après une victoire d'arène (règle testée seulement) ; l'allure des cartes NY (patron ordinaire en attendant les cinq illustrations). |
| 11/12/2026 | Claude (discussion « carte USA », branche à part) | **Métro refait le jour même, à la demande de Corentin** (escalier, gare, contrôleuse, roulette). Appris : (1) pour un choix parmi plusieurs destinations, une roulette avec un seul bouton respecte la règle des deux choix mieux qu'une suite de fenêtres : la proposer d'emblée ; (2) j'avais livré un kiosque provisoire sans demander à quoi le métro devait ressembler : pour un élément que le joueur voit et traverse, poser la question de l'allure avant de coder ; (3) une nouvelle salle doit passer les tests des salles (au moins 5 meubles, soubassement d'une couleur unique, arrivée hors de portée de toute bulle) : les lancer dès que la salle existe ; (4) dans un essai automatique, se placer devant une porte fait parfois entrer tout seul : passer par `voyager` pour changer de lieu de façon sûre. |

### 11/12/2026 — Les 26 décors 3D de l'île principale (discussion « carte USA »)
- Fait : les 26 modèles reçus sont dans le jeu (24 posés, 2 en attente : éléments de piste, rocher). Arbres dessinés en séries.
- Erreur réparée : la navette était posée à l'échelle 1 au lieu de 2,2 (minuscule sur la photo) ; vue seulement grâce aux photos
  rapprochées. Leçon : une photo par décor, de près, avant de dire « c'est bon ».
- Choix : à New York, les maisons de l'île ne remplacent pas les immeubles (liste `enVille`).
- Point fragile : plus d'appels de dessin qu'avant (+28 % en moyenne) ; à surveiller sur iPhone, piste : fusionner les pièces d'un même modèle.
- Astuce d'essai : pour des photos de jour, `__monde.heure(new Date(Date.UTC(2026, 11, 11, 6, 0)))` juste avant la photo.
- Suite (même jour) : éléments de piste posés (un fichier, quatre pièces : `chargerPiece` recentre chaque pièce). Le rocher
  est branché mais aucun lieu n'en plante : dit clairement à Corentin plutôt que « 26 sur 26 posés ».
- Suite (même jour) : décor fourni de l'Île principale (68 → 125 éléments) et règle « vue dégagée » devant les bâtiments.
  Leçon : resserrer un semis casse deux garanties (passer entre deux troncs, cachettes rares libres) ; les tests du monde
  l'ont vu tout de suite. Les rochers dans l'eau n'ont pas de collision (on ne les atteint pas).
- Suite (même jour) : détails du sol de l'Île principale. Erreur évitée de justesse : première version à +100 % d'appels de
  dessin (une série par forme). Réparation : fondre toutes les formes d'un détail en une seule (couleurs dans les sommets),
  formes à très peu de triangles, la bande des chemins en un seul objet. Leçon : mesurer appels et triangles avant de montrer.
- Suite (même jour) : 6 des 7 modèles du sol branchés (le 7e, bordure-chemin, non retenu : dit à Corentin). Astuce : une pièce
  de modèle se dessine en série en la fondant en une seule forme, la couleur de chaque matière copiée dans les sommets.
- Suite (même jour) : sol validé par Corentin, décor et sol étendus aux 6 autres îles. Leçon : « libre autour des points du
  tracé » ne suffit plus quand on plante serré ; il faut tenir compte des segments entre les points (test du tour de l'île).
- 11/12/2026 (discussion « Carte USA du hall ») : thème New York des cartes posé (série `ny`, cadre et pastille en code).
  Astuce : pour photographier des cartes hors du jeu, une page d'essai temporaire servie par Vite suffit ; les miniatures
  y paraissent minuscules (elles ont besoin de leur conteneur du jeu), ne pas s'y fier.
| 10/12/2026 | Claude (discussion secondaire du monde ouvert) | **Gestes d'après vidéos et bouton à trois gestes.** Appris : (1) une planche « image de la vidéo / notre pose » montrée avant de coder évite de régler dans le vide ; Corentin juge sur image, pas sur des chiffres. (2) Des contrôles du robot écrits pour UN geste (double jambe : « le joueur reste à un pas ») deviennent faux dès qu'on en ajoute un autre : les écrire par geste. (3) Avant d'écrire un prompt d'icônes, chercher dans `public/ui/icones/` : les logos d'action existaient déjà et ont servi de modèles de style. Limite dite à Corentin : sans coude ni genou, les prises sont « suggérées » ; à rejuger avec les pantins à 15 pièces. |
| 10/12/2026 | Claude (discussion secondaire du monde ouvert) | **Capture de mouvement : essayée, écartée pour deux lutteurs au contact.** Appris : (1) avant d'acheter, un essai gratuit sur une vraie vidéo vaut mieux que dix comparatifs ; deux essais DeepMotion ont suffi. (2) Pour juger un fichier de mouvement, l'afficher de face ET de côté : de face il paraissait plausible, de côté les deux mannequins étaient à 4 m l'un de l'autre. (3) Les prix lus sur des comparatifs se contredisent : toujours le dire à Corentin. Suite : il décrit lui-même les plans (page « Plans des scènes d'action »). |
| 10/12/2026 | Claude (discussion « combat 3D ») | **Lot Higgsfield dit « jamais envoyé » à tort.** J'ai écrit à Corentin que le lot d'essai du combat 3D n'était pas parti, d'après `combat-3d-etat.md` (« prêt à envoyer »). En réalité la page était publiée et annoncée sur le fil n° 244 depuis le matin, avec le gabarit à 15 pièces. Vu avant de republier (liste des pages, puis lecture du fil), dit à Corentin, documents corrigés. **Leçon** (la même que l'entrée « jouable à tort ») : pour savoir si une demande est partie, lire le fil n° 244 et la liste des pages, pas un document d'état. Par ailleurs : choix de Corentin pour le combat 3D notés dans `decisions-suite.md` ; rien de codé. |
| 11/12/2026 | Claude (discussion « combat 3D ») | **Règles du combat au chrono et ordinateur sur le tapis codés sans affichage** (`combat-chrono.ts`, `cerveau-tapis.ts`, 60 tests), d'après trois QCM de Corentin. **Appris** : les 20 tests de l'ordinateur passaient tous, et pourtant 2 affiches sur 3 ne produisaient aucun échange (deux lutteurs qui se cherchent, se dépassent et repartent sans fin). C'est une mesure de 60 combats entiers qui l'a montré, pas les tests de comportement un par un. **Leçon** : pour tout ce qui met deux ordinateurs face à face, jouer des combats entiers et regarder les chiffres (échanges, durée, passivités) avant de dire « ça marche » ; puis en faire un test (ici : les 49 paires de styles). |
| 11/12/2026 | Claude (discussion « combat 3D ») | **Simulation du combat au chrono** (`npm run tapis`) : 75,5 % / 62,1 % / 47,0 % contre facile / normal / fort (cibles 80 / 60 / 45). **Appris** : j'avais proposé à Corentin de « ralentir le rythme » pour que les périodes aillent au bout de leurs 45 s, et il l'a choisi ; la mesure montre que ce levier ne marche pas (59 à 67 s de combat quelle que soit la reprise). La référence qui manquait : en combat de cartes aussi, une période dure 8 à 9 tours et finit le plus souvent à 10 points d'écart ou par tombé. **Leçon** : avant de proposer un réglage dans un QCM, mesurer la référence (ici le combat de cartes) et vérifier que le levier proposé agit vraiment ; sinon on fait choisir une option qui ne peut pas tenir sa promesse. |

### 11/12/2026 — Mannequin à 15 pièces (discussion secondaire du monde ouvert)
- Appris : le nom du modèle d'un personnage sert aussi à choisir ses phrases (`phrasesSemblant`) ; changer un modèle peut donc
  changer un dialogue. Vérifier `modelePrevu` avant de remplacer un modèle.
- Appris : au club la caméra est fixe ; pour photographier une action de côté, la jouer sur l'île.

### 11/12/2026 — Corps solides et double jambe (discussion secondaire du monde ouvert)
- Erreur : dans `corps-solides.ts`, la jambe droite était lue sous le nom `jambeDroit` au lieu de `jambeDroite` ; le premier
  commit des corps solides est parti avec. Réparation : nom corrigé et test « chaque pièce d'une pose fait bouger son boudin ».
  Leçon : un test par nom de pièce dès qu'un module relit les poses.
- Appris : régler une pose en reconstruisant l'aperçu à chaque essai est trop lent ; un croquis de profil dessiné depuis le
  moteur (`outils/plans-action/croquis.ts`) donne le résultat en une seconde, et la photo dans le jeu sert de contrôle final.

### 11/12/2026 — Premier modèle à squelette dans le monde (discussion secondaire du monde ouvert)
- Appris : un modèle à squelette dont les os portent les 15 noms du gabarit, sans rotation au repos, joue nos poses sans
  rien changer. Trois précautions : préférer l'os quand un maillage porte le même nom (`noeudDe`), ne jamais cacher le
  modèle d'après sa boîte de repos (`frustumCulled`), alléger sans simplifier ni fusionner (sinon le squelette casse).
- Conséquence : la greffe de tête des skins n'a plus de sens avec une seule peau → un skin est le personnage entier.

### 11/12/2026 — Traducteur de squelette (discussion secondaire du monde ouvert)
- Appris : plutôt que d'apprendre au jeu un deuxième squelette, on convertit le fichier une fois, à la fabrication
  (`outils/squelette-meshy/`) : nouvelle pose de repos calculée sur la peau, os réécrits sans rotation. Le jeu et ses poses
  ne changent pas, et le même test contrôle tous les modèles à squelette.
- Point fragile : 600 Ko par personnage détaillé ; à surveiller sur téléphone quand le lot 41 arrive.

### 11/12/2026 — Corps solides : un calcul image par image saute (discussion secondaire du monde ouvert)
- Appris : une correction recalculée à chaque image sans mémoire peut changer de solution d'une image à l'autre (un bras
  qui passe d'un côté puis de l'autre : 2 radians en une image). Mesurer les à-coups, pas seulement les enfoncements.
- Réparation : la mémoire de l'image d'avant et une vitesse maximale ; test à 60 images par seconde.

### 11/12/2026 — Combat au chrono à l'écran (discussion « combat 3D »)
- Grosse étape terminée : le combat contre Malik se joue sur un tapis 3D (manette, touches par famille, jauge de réponse).
  Détail et séance iPhone : `docs/monde-ouvert/decisions-suite.md`, « Combat 3D, étape 5 ».
- Appris : un écran neuf se branche presque sans toucher aux gros fichiers partagés, en préparant le combat comme
  d'habitude (`S.partie`) et en rangeant le résultat au même endroit à la fin : l'arbitre, l'écran de fin et les
  récompenses marchent sans une ligne de plus.
- Erreur : dans une feuille de style, `display: flex` sur un bouton annule l'attribut `hidden` ; « Prendre le dos » restait
  affiché en permanence. Vu sur la première photo du robot, pas par les tests. Réparation : `[hidden] { display: none
  !important }` pour tout l'écran. Leçon : toujours une photo du robot avant d'annoncer un écran.
- Erreur : après une fusion, j'ai envoyé un commit avec des marques de conflit dans `decisions-suite.md` (corrigé au
  commit suivant). Leçon : chercher `<<<<<<<` dans tout le dépôt avant chaque commit de fusion.

### 11/12/2026 — Deux fois le robot avait tort, pas le jeu (discussion secondaire du monde ouvert)
- « Mon équipe » au Vestiaire : le robot cherchait l'ancien patron de carte. « Le joueur ne peut pas repartir » : son
  doigt tombait sur un bouton de geste, affiché parce que l'arraché de tête ne fait plus reculer le joueur.
- Façon de faire : devant un défaut du robot, regarder sa photo et ce qu'il y a sous son doigt avant de toucher au jeu ;
  pour trouver quelle modification le déclenche, remettre l'ancienne version d'un fichier à la fois.

### 11/12/2026 — Combat 3D, étape 6 : le combat au chrono à deux (discussion « combat 3D »)
- Appris : pour essayer un jeu à deux avec le robot, deux onglets ne suffisent pas (le jeu refuse deux onglets du même
  compte) ; il faut deux navigateurs séparés, et un fil d'essai porté par le robot (`essai-ligne.mjs`), qui permet en
  plus d'ajouter du retard et des pertes.
- Appris : un écran écrit pour « le joueur 0 contre l'ordinateur » se partage mieux en donnant à l'écran un « meneur »
  (qui tient l'état, qui reçoit les gestes) qu'en retournant l'état des règles ; pour l'invité, seul l'affichage tourne.
- Point fragile : les relais publics gratuits n'ont jamais été essayés à ce débit ; premier essai réel à surveiller.

### 11/12/2026 — Les personnages 3D à squelette entrent en série (discussion secondaire du monde ouvert)
- Compétence : 22 fichiers Meshy passés par `outils/squelette-meshy/convertir.py` sans retouche de l'outil. Recette du
  personnage léger trouvée (40 % des triangles, texture 512 : sous 300 Ko, différence invisible à la taille du jeu).
- Façon de faire qui a marché : 3 personnages d'abord, photos, accord de Corentin, puis le lot ; une planche photo hors
  du jeu (tous les modèles côte à côte) pour contrôler l'aspect sans reconstruire le jeu à chaque personnage.
- Point fragile : un modèle branché demande ses phrases de garde (test) ; une autre tenue de la même personne passe par
  `memePersonne`. Les textes écrits par Claude sont à faire relire.
- Erreur du robot réparée (même jour) : `TAPIS=1` notait une fois sur deux « les lutteurs ne partent pas face à face »
  parce qu'il lisait les positions 0,6 s après le départ ; elles sont maintenant notées à l'image du départ.

### 11/12/2026 — Le combat du monde change de format : « BD à glisser » (discussion combat 3D)
- Décision de Corentin : le combat 3D au chrono, trop loin du niveau visuel voulu, passe en réserve. Le combat par défaut
  du monde devient un combat à choix en cases de BD (règles du combat de cartes inchangées). Première étape : Malik.
- Façon de faire qui a marché : des maquettes avant tout code (six styles, puis quatre designs du style retenu, sur une
  page claude.ai à onglets) ; Corentin a choisi en quelques messages. Tous les styles écartés sont notés
  (`docs/monde-ouvert/decisions-suite.md`) pour resservir par lieu du monde.
- Compétence : réutiliser le moteur existant (`jouerTour`, `choixCerveau`) sous un nouvel écran a pris une étape, là où
  le temps réel 3D en avait pris six.
- Erreur réparée : l'écran « Le combat va commencer… » recouvrait l'hologramme du début ; il attend maintenant que cet
  écran s'efface. Le bouton JARVIS, déplaçable (style écrit sur l'élément), demande `!important` pour être rangé.
- Point fragile : les noms dans le journal du combat sont ceux des cartes (« Cocoach »), pas le nom affiché du joueur.


### 12/12/2026 — Combat BD : une règle se mesure avant de se valider (discussion « combat 3D »)
- **Appris** : la règle « grosse attaque à préparer » a été codée avant de compter les lutteurs concernés ; 65 sur 120
  n'avaient aucune petite attaque. Réparé par le « coup de base » pour tous. Désormais : toute règle qui ferme des
  actions est comptée sur les 120 lutteurs et simulée avant d'être présentée comme finie.
- **Point fragile** : avec recharges et ouvertures, l'ordinateur ne joue presque plus de grosses attaques (3 à 4 % des
  actions, contre 16 %). Mesures et pistes dans `docs/monde-ouvert/decisions-suite.md`.
- **Compétence** : l'hologramme en pied réutilise les modèles 3D du monde (`src/monde/hologramme.ts`), faute d'images
  2D en pied.

- 12/12/2026 (discussion « Carte USA du hall ») : règle des mondes qui s'ouvrent l'un après l'autre. Leçon : la demande
  dictée était ambiguë (« l'onglet », « l'émission ») ; trois QCM avant de coder ont évité de construire la mauvaise chose
  (visite libre refusée, mi-parcours = pages d'album et non ponts). Astuce : fermer la porte d'un guichet ferme aussi la
  carte du monde (`lieuPermis`), donc pas besoin de verrouiller chaque arène une par une.

### 12/12/2026 — Un seul fichier de mouvements pour tous les personnages à squelette (discussion secondaire du monde ouvert)

- **Appris** : des animations faites sur le squelette d'origine d'un personnage se traduisent sur tous nos modèles
  (`outils/squelette-meshy/animations.py`) : on garde, os par os, l'écart à la pose de repos, et le déplacement du bassin
  en fraction de sa hauteur. Dans le jeu, chaque piste vise son os par son identifiant, pas par son nom (un maillage
  peut porter le même nom qu'un os).
- **Appris** : l'aperçu suit l'heure de Saint-Barth ; pour filmer de jour, le script de film décale l'horloge de la page.
- **Point fragile** : le monde est à l'échelle 1,8 (personnage de 3,2 m) et le joueur va vite : une marche dessinée
  pour 0,7 m/s glisse à 3,6 m/s. À régler par la vitesse du jeu ou par des mouvements à plus grande foulée.

### 12/12/2026 — Combat BD pour tous les adversaires du monde (discussion combat BD)
- Fait : tous les combats du monde passent en BD, chacun avec son personnage 3D (mannequin bleu s'il n'en a pas) ;
  les trois autres comparaisons d'endurance passent en pourcentage (BD seulement). Nouveau robot `BD_PONT=1` (Tengiz).
- Appris : un robot qui lit la sauvegarde doit d'abord passer l'écran de victoire (la sauvegarde se fait après) ;
  et la 3D se charge en différé : attendre qu'elle soit là plutôt que la vérifier tout de suite.

## 12/12/2026 — Histoire guidée validée, accord pour le mot « France » (discussion de pilotage)
- Corentin valide en entier `docs/monde-ouvert/histoire-guidee.md` : guidage « comme Pokémon » (une mission
  principale, 3 secondaires au plus), Saint-Barth en 20 missions, puis le parcours réel de WATW (USA d'abord).
- Accord de Corentin (12/12) : le **mot « France »** peut être utilisé dans le jeu. L'accord ne couvre pas le logo
  France Lutte ni la bande tricolore : ceux-là restent interdits sans accord de la fédération.
- Leçon : l'analyse WATW d'une autre discussion n'était pas dans le dépôt mais dans une page Docs (« Journal WATW –
  Transcription ») ; chercher aussi dans les artifacts avant de dire qu'une source manque.

### 12/12/2026 — Histoire guidée, étape 1 : le guidage « comme Pokémon » (discussion « histoire guidée »)
- Fait : la mission principale (étoile dorée) toujours en haut. Le colis, Noël et les récompenses deviennent des
  pastilles à côté et ne la remplacent plus. Jusqu'à 3 quêtes secondaires suivies (bande repliable), choisies dans
  l'onglet Missions de la montre ou au Tableau des quêtes. Des signes « ! » et « ? » au-dessus des têtes, un point doré
  sur la mini-carte, et l'appel de Darius qui s'ouvre seul à la fin d'une mission. Règles dans `src/moteur/missions.ts`,
  robot `GUIDAGE=1`.
- Appris : une cible qui est dans le même lieu ne passe pas par la flèche de sortie mais par `guide()`. Un robot qui
  vérifie un « Y aller » doit accepter les deux.
- Appris : les scènes de saison (fin de l'histoire, saison 0) passent avant l'appel de Darius, avec 15 s d'écart
  chacune. Pour tester l'appel, une scène d'essai doit les noter comme déjà vues.
- Point fragile : la bande des secondaires occupe le coin haut gauche. Les noms et les signes qui passeraient dessous
  sont cachés (`blocGauche` dans la zone des boutons).

### 13/12/2026 — Histoire guidée, étape 2 : les 20 missions de Saint-Barth (discussion « histoire guidée »)
- Fait : l'histoire « Sur les traces de Cocoach », missions 0 à 18 jouables, 19 et 20 pour l'étape 3. Dialogues,
  primes, appel de Darius, le sac de Cocoach, la vidéo, le quad. Les anciennes quêtes deviennent des Leçons.
  Conversion des sauvegardes sans double prime. Règles dans `src/moteur/traces.ts`, robot `GUIDAGE=1`.
- Erreur et réparation : un `sed` trop large sur `config.ts` a déplacé d'autres objets de la montagne. Ils ont été
  remis en place. Leçon : dans le fichier des chiffres, on remplace une ligne précise, puis on relit `git diff`.
- Appris : le robot passait tout seul les scènes de la montre, donc aussi les dialogues des missions. Il faut exclure
  `.scene-traces`. `__monde.ouvrir` joue l'animation d'un coffre : ce n'est pas une vraie interaction. Pour parler à
  quelqu'un, il faut marcher jusqu'à sa porte (`__porte`).
- Appris : quand deux pas de suite se font avec le même personnage, le dialogue suivant s'ouvrait aussitôt au
  rafraîchissement. Garde : on n'ouvre rien tant qu'un dialogue de mission est à l'écran.
- Point fragile : un personnage demandé par la mission ne doit jamais être caché par une autre règle (`attenduParMission`).

### 13/12/2026 — Histoire guidée, étape 3 : la fin de Saint-Barth (discussion « histoire guidée »)
- Fait : le bunker qui s'ouvre, l'épreuve de Cocoach (Légendaire), le combat de champion (Champion du Monde), le carnet
  WATW dans le Sac, le tampon « Champion », la récompense de « Le sommet » une seule fois, le ticket pour les USA.
  L'histoire de Saint-Barth est jouable de bout en bout. Combat : `lancerCocoachBunker` (combat BD « cocoach »).
- Appris : un nouveau combat du monde se branche à plusieurs endroits de `fin.ts` (jetons, tenues, quêtes, bouton
  « Retenter », revanche) et dans `collection-monde.ts`. Il faut chercher toutes les lignes qui citent `S.toto`, puis
  ajouter le nouveau combat à côté.
- Point fragile : une même récompense donnée par deux chemins (ancienne quête et nouvelle mission) doit se garder des
  deux côtés (`sommetRecu` dans les missions, `dejaChampion` dans `histoire.ts`).

### 13/12/2026 — Histoire guidée : les USA, missions 21 à 31 (discussion « histoire guidée »)
- Fait : l'histoire des USA de bout en bout (vol, lettre de Resul, Manhattan, la Tour, les 3 arènes, le Rival, Cocoach,
  le champion universitaire), dans la même chaîne que Saint-Barth. Nouveaux pas `lieu`, `arene`, `tour`, `duel`.
- Appris : Resul et JARVIS existent sur l'île **et** à New York. La flèche de la montre doit d'abord chercher la cible
  dans le lieu où l'on est (`versCible`), sinon elle renvoie vers l'île.
- Appris : construire l'aperçu (`construire.mjs`) arrête le petit serveur de l'aperçu ; il faut le relancer avant le robot.
- Appris : les bulles de dialogue arrivent une à une ; un robot qui vérifie « qui parle » doit regarder la première
  bulle, pas la liste entière.
- Point fragile : le mode « lutte au sol » cité par l'entraîneur n'existe pas encore dans les règles du combat.

### 13/12/2026 — Lancement de la bêta 2.0 pour tous (discussion « histoire guidée »)
- Fait : le monde ouvert pour tous, l'ancien joueur remis au début du monde (avancée rangée dans `avantBeta2`), le
  message de lancement, le nouveau joueur directement au Hall. Les liens vers la bêta à part sont retirés.
- Erreur et réparation : un champ retiré avec `delete` revenait aussitôt, recopié par `garderInconnus` depuis
  l'ancienne sauvegarde. Leçon : pour vider un champ connu à la lecture, le laisser présent mais vide (`undefined`).
- Appris : le tiroir doit garder la sauvegarde brute (`b`), pas sa version relue : la lecture jette ce qu'elle ne
  comprend pas.
- Appris : un message au lancement doit attendre les fenêtres du Hall (`.hall-voile`), qui ne sont pas des `.voile`.
- Point fragile : la construction de …/beta/ (pages.yml) reste tant que la version des joueurs y renvoie ; à retirer
  après la première publication du soir de la bêta 2.0.


### 13/12/2026 — Refonte visuelle : le rendu final « Or & Émail » est bloqué (discussion « histoire guidée »)
- Fait : 3 dispositions de l'écran du monde, puis 3 directions artistiques (Or & Émail, BD des tropiques, Plateau télé),
  en maquettes sur une page de dessin (https://claude.ai/artifact/6NpJsbHEeoch8LSGAKQVky). Corentin a choisi la
  disposition (boutons du bas de C, suivi de mission de A, carte de C) et la direction **Or & Émail**.
- Fait : `docs/studio/GUIDE-DE-STYLE.md`, la référence de tout nouvel écran (couleurs, lettres, matières, composants,
  mouvement, ordre de passage dans le jeu). Rien n'est encore changé dans le code du jeu.
- Appris : le connecteur Higgsfield arrivé en cours de discussion n'est qu'en lecture seule ; la version qui crée des
  images s'ajoute depuis https://higgsfield.ai/mcp?tab=claude, et n'apparaît que dans une **nouvelle** discussion.
- Erreur et réparation : dans les maquettes, le texte des boutons sortait noir (couleur par défaut des `<button>`) ;
  toujours donner `color` aux boutons.
- Suite : nouvelle discussion avec Higgsfield complet → images du style (médaillon, ruban, rayons, trottinette, cadres),
  puis passage dans le jeu, écran par écran, dans l'ordre du guide.
- 13/12/2026 (suite) : les 6 images « Or & Émail » sont générées avec Higgsfield et rangées dans `public/ui/or-email/`
  (médaillon, rayons, trottinette, cadre venus d'une autre discussion ; ruban et bouton d'action d'ici, faits avec les
  icônes du jeu en référence). Appris : Higgsfield ne peut pas recevoir un fichier envoyé depuis le conteneur
  (upload.higgsfield.ai bloqué) ; il va le chercher lui-même par une adresse publique (version de test, `…/test/ui/…`).
  Appris : deux discussions peuvent générer les mêmes images ; regarder l'historique Higgsfield avant de lancer.

### 13/12/2026 — Audit premium « Or & Émail » : les 6 vagues dans le jeu (discussion « audit premium »)
- Fait : l'audit premium (diaporama https://claude.ai/artifact/WX5VzhHcx6GQfL5dB7YemQ, 14 éléments, 3 choix chacun),
  puis les choix de Corentin mis en place en 6 vagues, sur la branche `claude/kind-volta-60569n`, avec 3 agents
  (Son, Arène, Monde 3D) sur leurs propres branches, fusionnées ici. Suivi : `direction-artistique/audits/2026-12-13.md`.
- Fait : vague 6 « grand spectacle » : gros plans au ralenti dans le combat BD, film de fête des légendaires, arrivée
  en navette au hall ; bande-annonce de 30 s et Reel « Quoi de neuf » de 15 s (fichiers donnés à Corentin, recette
  dans `outils/bande-annonce/`).
- Appris (coût) : Grok Video Lite fait un film de 3 s pour 3 crédits Higgsfield, assez bon pour un gros plan de 640 px ;
  Seedance 2.5 (56 crédits pour 8 s) seulement pour les films vus en grand (intro). Meshy 7 avec squelette : 44 crédits.
- Appris : un squelette Meshy 7 arrive avec un nœud `Armature` à l'échelle 0,01 (os en centimètres) ; le convertisseur
  (`outils/squelette-meshy/convertir.py`) « cuit » maintenant cette échelle dans les os.
- Erreur et réparation : une couleur seule dans un calque de fond qui n'est pas le dernier rend tout le fond transparent
  (12 fonds sertis) ; et la règle `.bloc:not(.admin)` (10C) écrasait les blocs qui ont leur propre fond (Carrière,
  Noël, prochain combat). Leçon : après une règle large, photographier les écrans qui avaient un fond à eux.
- Erreur et réparation : une animation gardée à la fin (`both`) laisse une transformation sur la carte du booster, ce qui
  piégeait le bouton « Partager » (position fixed) au milieu de la carte. Leçon : `backwards` pour une entrée.
- Appris (vague 4) : avec le monde « en boule », un grand triangle de sol s'enfonce au milieu et laisse voir la mer
  (sol turquoise) ; il faut découper les grandes surfaces (`src/moteur/maillage.ts`, triangles de 3,5 m au plus).
- Appris : une revue en deux temps (4 relecteurs indépendants, puis un vérificateur par angle qui essaie de réfuter)
  a trouvé 17 vrais défauts que les tests et les photos n'avaient pas vus, dont un test cassé (Darius sans ses phrases
  « pour rire » une fois son modèle 3D posé). Leçon : relancer **toute** la suite de tests après un changement de
  `config.ts`, pas seulement les tests du sujet.
- Point fragile : les films pèsent environ 2,4 Mo en tout (jamais en cache, chargés seulement quand ils servent) ;
  les silhouettes, la nuit, l'heure dorée et le sol peint (environ 7 000 triangles de plus par île) à juger sur un
  vieux téléphone. L'Île principale garde 56 arbres pour un minimum de 55 dans les tests : une nouvelle maison peut
  faire tomber ce test.
- Idée : refaire un Reel « Quoi de neuf » à chaque mise à jour avec `outils/bande-annonce/` (titres et plans à changer).
- 14/12/2026 (suite) : relecture du travail 3D de la vague 4 (2 angles, puis un vérificateur par angle qui essaie de
  réfuter) : 6 défauts confirmés, tous corrigés (fc31aa74). L'écume en dentelle du bord de plage ne se voyait sur
  aucune île ; le décor d'une île était recalculé 6 à 7 fois à chaque arrivée ; les traces dorées gardaient en
  mémoire la place des promeneurs ; le vieux tapis était trop épais (pieds enfoncés, traces cachées), avec un poteau
  invisible au centre et un tapis roulé qu'on traversait ; `mailleSol` à 0 faisait boucler le découpage du sol ; un
  test de la brume cassait avec un chiffre à virgule. 2282 tests ; robot du guidage : 0 défaut.
- Appris : un ruban construit dans l'ordre du contour d'une île regarde vers le bas. Une matière dessinée d'un seul
  côté y devient invisible vue d'en haut (le ruban de plage était déjà retourné, pas la frange d'écume). Leçon : pour un
  ruban transparent, `DoubleSide`, ou tester la normale comme le ruban de plage.
- Appris : un élément de décor à `r = 0` (« on marche dessus ») arrêtait quand même le joueur à 0,45 m (le rayon du
  personnage) : `collisionner` les saute maintenant. Un objet qui se marche dessus doit rester sous 6 cm (la hauteur des
  traces du guidage).
- Point fragile : le robot de la montre (`MONTRE=1`) attend encore Malik comme premier but, alors que la mission 1 est
  « Le champion de la place » (Quentin). Ses défauts existaient avant ce lot (vérifié sur 4b585b0b) ; deux autres vont
  et viennent selon le minutage. À mettre à jour avec la discussion « histoire guidée ».
- Erreur et réparation (14/12/2026) : ma propre correction des traces dorées oubliait le bord du lieu en vérifiant les
  promeneurs. `collisionner` sans bord ramène tout dans l'ancienne île ronde de 29 m : au-delà, plus aucune trace, sur
  toutes les grandes îles et à New York. Ni les 2282 tests ni le robot du guidage ne l'ont vu ; deux relecteurs
  indépendants de mes corrections l'ont trouvé tous les deux. Réparé avec `dansUnBatiment` (sans bord) et un test qui
  le compare à `collisionner` sur toute la surface des grandes îles. Leçon : faire relire aussi les corrections d'une
  relecture, et ne jamais appeler `collisionner` sans `bordDe(lieu)` (son bord par défaut est l'ancienne île).
- 14/12/2026 (choix de Corentin) : Darius garde ses 3 phrases « pour rire » ; l'illustration du voyage en bateau reste
  (seule exception aux 17 fonds), et Claude peut déjà générer d'autres illustrations pour d'autres événements quand il
  en faut. La scène d'arrivée garde Cocoach, mais son premier but suit l'histoire : Quentin, le champion de la place
  (`REGLES.montre.cibles.accueil` : 'quentin').
- Fait : le robot de la montre (`MONTRE=1`) suit les missions d'histoire (premier but Quentin, tous les messages non lus
  lus, pastille comparée à la sauvegarde) : 0 défaut, deux passages de suite.
- Erreur et réparation (robots) : la page qu'on quitte sauvegarde encore 3 ms après une écriture du robot, juste avant
  le rechargement (la veille de la montre). Les étapes « partie sans montre » échouaient au hasard. Nouveau
  `reglerAuChargement` dans `essai.mjs` : la sauvegarde fictive est réglée au début de la page suivante, avant que le
  jeu ne la lise. Leçon : pour un robot, toujours régler la sauvegarde au chargement, jamais juste avant `reload()`.
- 14/12/2026 (publication préparée, choix de Corentin « Préparer la publication ») : version 0.127.0 et ses 5 lignes
  « Quoi de neuf », 2283 tests réussis, demande de fusion n° 254 vers `main` (Corentin fusionne lui-même). Kit
  communication : nouvelle publication « Bêta 2.0 en Or & Émail (version 0.127) », 6 diapos 1080 × 1350 faites avec de
  vraies photos du jeu (plaque émail sertie d'or, police Roboto Condensed du jeu).
- Compétence (photos du monde) : l'heure du jeu vaut (heure du téléphone modulo 4) × 6. Pour `__monde.heure()` :
  13 h 15 → matin doré, 14 h 45 → soir doré, 15 h 45 → nuit de lune. `__monde.tourner(angle, inclinaison, zoom)` : le
  3ᵉ chiffre est un zoom qui divise la distance de la caméra (1 = normal, 0,85 = un peu plus loin), pas une distance en
  mètres (11 colle la caméra au dos du joueur).

### 14/12/2026 : films des illustrations de combat (essai) et double-jambe redessiné
- Demande fusion 254 fusionnée par Corentin ; « Publier le jeu » réussi sur main, branche remise à jour.
- Essai de 4 films (Grok Video Lite, 3 s, 3 crédits chacun) : rendu bon ; un mur du fond a reçu des anneaux olympiques
  (projection), accepté pour cette fois par Corentin. À surveiller sur chaque film.
- Double-jambe (02) redessiné : la tête de l'attaquant était entre les jambes. Règles dans `outils/films-combat/LISEZ-MOI.md`
  et au guide § 7 (tête contre la hanche, poignet de l'arbitre, mêmes visages).
- Leçon : pour un film qui part d'une image et finit sur une autre, **MiniMax H3 Max** (7,5 crédits) respecte les deux ;
  Seedance 2.0 Mini les prend seulement comme inspiration (2 crédits perdus). L'envoi direct vers Higgsfield est bloqué :
  importer depuis raw.githubusercontent.com (pousser l'image sur la branche d'abord).
- Petite retouche locale (Python, teinte) plutôt qu'une nouvelle génération pour corriger une couleur de poignet.

### 14/12/2026 : erreur de langue
- Erreur : plusieurs réponses à Corentin rendues en anglais en fin de discussion longue. Réparation : **toutes les réponses
  à Corentin sont en français**, sans exception (rappel de Corentin, 14/12/2026), même après un résumé de la discussion.
- Correction de l'écran « Remets ton téléphone droit » (clavier ouvert = faux paysage) : `src/page/orientation.ts`.

### 14/12/2026 — Combats 3D : recherche et 5 maquettes (en attente du choix de Corentin)
- Recherche sur 28 jeux (Shadow Fight 4, Marvel Contest of Champions, WWE Mayhem, WWE Champions, jeux de sumo, Genshin…) et 19 techniques d'animation, puis 5 idées vérifiées sur le vrai code : https://claude.ai/artifact/GMdMgreJmKBKA2kNxZRLiB
- Brique commune à toutes : le « clip à deux » (une prise pour les deux lutteurs, en 3 versions réussie / bloquée / contrée, mains posées par IK). Le code n'a encore ni IK ni lecteur synchronisé à deux personnages.
- Étape 0 conseillée : la « preuve en une prise » (double jambe au club de Saint-Barth, regardée sur iPhone) avant de construire quoi que ce soit.
- Piste nouvelle : filmer les athlètes de Corentin et passer la vidéo dans une IA de capture à deux personnes (QuickMagic, Plask, mimem.ai) pour fabriquer les clips. À tester sur une vraie prise : les corps collés sont le point faible de ces outils.
- Appris : relier le Mac de Corentin à une session cloud demande l'interrupteur « Autoriser les sessions cloud à exécuter des commandes ici » (Réglages, Code, Remote Control) et une confirmation de confiance ; ce lien donne des commandes, pas un navigateur.

### 14/12/2026 — L'écran du monde au plan complet (0.128.0)
- Erreur à retenir : Corentin attendait l'écran de la maquette « Or & Émail — le monde » après la 0.127.0, mais l'audit
  n'avait fait que le choix 5A (une seule mission) et gardé la carte ronde et la barre du bas. Le guide notait « passage
  complet au plan : reste à décider avec Corentin », et personne ne le lui avait demandé. Réparation : un point du guide
  marqué « à décider » se pose à Corentin (QCM) dans la discussion même, avant d'annoncer le lot fini.
- Fait (« tout le plan », « publie et fusionne ») : carte carrée en haut à gauche, pièces + Boutique, ronds Montre ·
  Menus, mission avec son but, tuiles Sac · Quêtes, gros bouton orange d'action (`motAction`), Courir (`gesteCourse`),
  Trottinette au-dessus. Les fenêtres ne s'ouvrent plus toutes seules : on s'approche, on touche « Parler ».
- Appris : photographier le monde demande l'aperçu d'essai (`node outils/apercu-jeu/construire.mjs`, puis
  `#scene=depart`) ; la version normale (`vite preview`) n'a pas les scènes d'essai.

### 14/12/2026 — Cartes Noël de Yalouz et Yanis (discussion « sponsors Yalouz », branche claude/kind-heisenberg-dfxp8g)
- Fait : cartes Noël Légendaire puis Champion de Yalouz et Yanis (groupe maillot WBC, dévoilées le 15/12), nouvelle catégorie
  « sponsor » (« Sponsor · France 🇫🇷 »), skins débloqués par leur carte. Source : `SERIE_NOEL` (config.ts), `tests/noel.test.ts`.
- Constaté (point fragile) : `src/page/puissances.ts` date du 07/12, d'avant la refonte du combat. `npm run puissance` change
  175 lignes. Avec les règles actuelles, le groupe WBC visible va de 69 (Johnny) à 76 (Marwan) en Légendaire : plus que les
  3 points d'écart voulus (le test lit l'ancienne table, il reste vert). Non corrigé ici (hors sujet, urgent) : à proposer.
- Erreur et réparation : une 1re mesure de Yalouz remplaçait ses actions sans changer ses déblocages ; une action en double
  (dans le jeu et débloquée) coûtait moins cher et gonflait la note (72 au lieu de 68). Règle : pour mesurer un autre jeu
  d'actions, changer la carte dans config.ts (actions ET déblocages), puis mesurer.
- Appris : depuis le 10/12, chaque carte jouable a une action de chaque famille (attaque, défense, contre, feinte),
  `tests/quatre-familles.test.ts` ; la « règle de famille » Noël (jamais deux jeux identiques dans une famille) s'y ajoute.
- Appris : mesurer une seule carte comme `npm run puissance` (même graine, ~1 min) : script `.equilibrage/mesure-noel.ts`
  (hors dépôt), recopié de `scripts/puissance.ts`.

### 14/12/2026 — Combats 3D, lot 0 : le socle (lecteur, impact, preuve, fichiers)
- Fait sur la branche, sans toucher au jeu ni publier (une autre discussion finit les cartes de Noël) : lecteur de clips à
  deux avec mains posées (IK) et pieds au sol, sensation d'impact, page « preuve en une prise » (double jambe en 3
  versions), prises rangées dans un petit fichier chargé à la demande, un seul moteur 3D gardé d'une ouverture à l'autre.
- Appris : une planche de photos (6 instants × 3 versions) montre en une image ce qui cloche : cadrage trop serré,
  lutteurs hors champ, corps couchés enfoncés dans le tapis. La caméra recule maintenant selon la largeur de l'écran
  (téléphone debout compris), et un corps couché est remonté au ras du tapis (mais peut rester en l'air, porté).
- Appris : la page de preuve se construit en plusieurs fichiers (un par modèle 3D) pour que l'iPhone ne télécharge que
  les deux lutteurs (`assetsInclude: ['**/*.glb']`, `assetsInlineLimit: 0`).
- Retour de Corentin sur la planche : la défense doit stopper le plongeon puis remettre les deux en garde ; le contre
  ralentit, contourne et finit à genoux, mains sur le dos ; et surtout « les corps ne peuvent pas se fusionner ».
  Appris : une poussée calculée image par image saute quand le contact change de forme ; on la lisse en regardant les
  instants voisins (le plus fort, atténué), puis une petite correction finale garantit qu'aucun corps ne traverse.
  Changer de « meneur » au milieu d'une prise fait aussi sauter : un seul meneur par version (celui qui gagne l'échange).
  Erreur évitée : bien vérifier qui est qui sur les photos (la caméra est de côté, l'attaquant apparaît à droite).
- Décision de Corentin (14/12) : les 4 versions de la double jambe lui plaisent. L'« écrasée » (sprawl puis planche, mains
  sur les épaules) devient la défense ; la « bloquée » sert quand les deux jouent la même famille et que personne ne marque
  (`versionDuDuel`). Fiche de tournage passée à 4 versions par prise (8 vidéos). Appris : deux corps qui peuvent chacun
  soulever l'autre s'envolent en chaîne ; une seule montée par contact.

### 14/12/2026 — Le ruban de mission se range dans son étoile
- Demande de Corentin (notée dans les idées de la discussion monde ouvert) : la bande de la mission principale prenait
  trop de place. L'étoile est maintenant un bouton à elle seule : elle range le ruban ou le déplie ; le reste du ruban
  ouvre toujours les missions. Choix gardé sur l'appareil ; une nouvelle mission se montre dépliée 6 s, une fois.
- Appris : on ne met pas un bouton dans un bouton. Le ruban est devenu un cadre qui tient deux boutons côte à côte.
- **À rappeler à Corentin (il l'a demandé, étape importante)** : le **Lot 1 des combats 3D, le tournage au club**
  (fiche de tournage https://claude.ai/artifact/NswS4SkFHMmpVsqPSgRwwx, 10 prises × 4 versions × 2 angles). Quand il dit
  « vidéos prêtes », lui donner la marche à suivre pas à pas pour les déposer (docs/monde-ouvert/plan-combats-3d.md).

### 14/12/2026 — DA « motion design » des Reels (vidéo bêta 2.0)
- Corentin a validé la vidéo d'annonce de la bêta 2.0 (motion design en 3D isométrique, publiée le 14/12 à 7 h, heure de Saint-Barth) : c'est la DA de tous les prochains Reels de @wrestlingbattlecard.
- Outils et étapes rangés dans `outils/motion-reel/` (LISEZ-MOI.md, modèle HTML, rendu image par image, tournage dans l'aperçu local).
- Appris : on fait la voix en premier, puis on cale chaque plan sur sa phrase. Les sous-titres de vidIQ (shorts-tiktok) tombent vers 1 300–1 400 px : titres en haut, bande libre au début et à la fin. Il a fallu refaire l'assemblage une fois à cause de ça.
- Appris aussi : les règles Firestore en ligne avaient changé hors de GitHub (la lecture de publication/etat était refusée, donc « Valider cette version » échouait). Remises en place en relançant « Mettre en ligne le serveur » avec le commit de la version des joueurs. Point fragile : trouver qui déploie les règles depuis un ordinateur.

### 14/12/2026 — Le bouton Courir devient un vrai interrupteur (branche claude/beautiful-cori-vkhp6x)
- Constaté : le bouton Courir était déjà un interrupteur, mais il écoutait le « click ». Sur iPhone, un toucher posé
  pendant qu'un autre doigt est sur l'écran ne donne **jamais** de « click » : en marchant, Courir ne s'allumait pas.
  Réparation : il bascule au toucher (`pointerdown`), le « click » ne compte qu'au clavier (`appuiBascule`, moteur/monde.ts).
- Leçon : **tout bouton du monde qu'on touche en marchant écoute `pointerdown`, pas `click`.** À appliquer aux boutons
  Sauter, Parachute, Redescendre et Véhicule (étapes 2 à 4).
- Choix de Corentin : pleine course dès le petit glissement ; éteint à chaque ouverture du jeu ; sur la trottinette,
  turbo (pleine vitesse dès le petit glissement, × 1,3 : `REGLES.monde.trottinette.turbo`).
- Vérifié sur iPhone virtuel (deux doigts simulés) : allumé pendant la marche, vitesse × 2,1 pour le même geste, éteint au
  second appui. À toucher sur un vrai iPhone.
- Point fragile constaté : le robot (`outils/apercu-jeu/essai.mjs`) attend encore les fenêtres qui s'ouvrent toutes
  seules (fini depuis la 0.128.0) : il note « la petite fenêtre n'apparaît pas toute seule » partout. À adapter (proposition).

### 14/12/2026 — Sauter et grimper (étape 2 des idées iPhone, branche claude/beautiful-cori-vkhp6x)
- Fait : le gros bouton orange devient « Sauter » quand rien n'est devant ; saut d'1 m, second appui en l'air = grimper
  (dessus à 3 m ou moins), perché puis retombée en quittant le dessus. Règles `src/moteur/saut.ts`, tests `tests/saut.test.ts`.
- Choix tranchés la nuit (Corentin dormait) : pas de saut sur un véhicule ; les arbres se grimpent jusqu'à leurs branches
  basses (2,2 m, sinon aucun arbre ne serait grimpable : ils font 3,2 à 4,6 m) ; pas de cactus, ni de balise de sommet,
  ni de personnage, gardien ou pont ; l'anneau du bouton Sauter ne pulse pas.
- Constaté : tous les rochers des îles font 1 m ou moins (on les saute, on ne les grimpe pas) ; les « murets et barrières »
  du plan n'existent pas encore comme obstacles (les barrières de la piste sont dessinées sans collision).
- Réparé en passant : les murs des immeubles de New York avaient tous 1 m de haut dans les collisions (`solidesVille`) ;
  ils ont maintenant leur vraie hauteur (sinon on aurait sauté par-dessus).
- Prévu pour l'étape 3 : l'état « vol » existe déjà dans `EtatSaut` (le parachute y branchera ses règles).

### 14/12/2026 — Le parachute (étape 3 des idées iPhone, branche claude/beautiful-cori-vkhp6x)
- Fait : bouton « Parachute » en tombant de 6 m ou plus, vol lent dirigé au doigt, « Redescendre », atterrissage.
  Catalogue `REGLES.equipements` (équipements + skins + quêtes, prêt pour le stand de véhicules) et champ de sauvegarde
  `equipements` qui garde l'inconnu. Deux quêtes annexes (Yalouz après la mission 5, Darius au toit de New York).
- Appris : le cœur des sommets bloque la marche ; en l'air on utilise un terrain sans sommets (`bordEnLAir`) et on garde
  l'altitude vraie quand le sol change sous les pieds (`garderAltitude`), sinon le saut du haut d'un sommet ne « tombe » pas.
- Vérifié sur iPhone virtuel : New York, toit → saut → Parachute → vol → Redescendre → posé (photos du scratchpad).
  Le scénario Montagne a montré le bouton Parachute une fois sur deux essais (geste simulé fragile) : à toucher en vrai.
- Fragile : Darius n'est pas sur le toit ; pas d'écran de choix des toiles dans le Sac ; robot non relancé.
- Non fait (bonus) : barrières de la piste de l'Île principale solides et sautables.

### 14/12/2026 — La porte « Online » du Hall (étape 5 des idées iPhone, branche claude/beautiful-cori-vkhp6x)
- Fait : une porte « ONLINE » au fond du Hall, ouverte pour tous ; quatre tuiles (classé, entre amis, D1, classement) qui
  ouvrent les écrans existants ; sortir d'un mode ramène au Hall (`retourAuHall`, `src/page/retour-hall.ts`).
- Appris : les adresses `#amis`, `#classement`, `#championnat` n'ont pas de cadenas dans la navigation ; seuls les menus de
  l'ancien jeu en ont. La porte les ouvre donc sans rien contourner.
- Appris (travail à deux agents dans le même dossier) : pour enregistrer seulement ses changements dans un fichier que
  l'autre modifie aussi (config.ts, documents), on prépare la version « dernier commit + mes ajouts » et on la pose dans
  l'index (`git hash-object -w`, `git update-index --cacheinfo`), sans toucher au fichier de travail.
- Rappel pour Corentin : le classé et la D1 passent par le serveur ; dans la version de test, ils marchent après la
  publication du soir.

## 14/12/2026 — Étape 4 des idées iPhone : le stand de véhicules (et le parachute fiabilisé)
- Fait : stands au Port et à New York (présentoir, 500 pièces), véhicules débloqués par quêtes seulement, achat =
  toutes les cartes ; appui long sur le bouton Véhicule pour choisir ; quad en 3D simple ; skin « trottinette dorée
  de champion » (quête du courtier de New York). Règles : `src/moteur/vehicules.ts`, 11 tests.
- Erreur et réparation : le bouton Parachute ne venait qu'un saut sur deux au sommet de l'Île Montagne. Cause : le haut
  des sommets est presque plat, le joueur retombait avant d'avoir 6 m de vide sous lui. Réparation : on mesure aussi le
  vide devant lui (3, 6, 9 m). Vérifié 4 sur 4 dans l'aperçu.
- Appris (robot de l'aperçu) : modifier la sauvegarde puis recharger ne suffit pas, le jeu la réécrit avant de partir ;
  il faut la poser avant le chargement (`addInitScript`). Et enlever une fenêtre à la main laisse la scène figée :
  rappeler `figer(false)`.


### 15/12/2026 (nuit) — Lot « 5 idées iPhone » fini, en chef d'orchestre
- Les 5 étapes (Courir, Sauter et grimper, Parachute, Stand de véhicules, porte Online) codées sur
  `claude/beautiful-cori-vkhp6x`, une étape par agent (2 à la fois au plus), chaque rendu relu (photos) avant la suivante.
  Plan et réponses de Corentin : `docs/monde-ouvert/plan-5-idees-iphone.md`. 2 336 tests réussis.
- Rapport en diaporama pour Corentin : https://claude.ai/artifact/FKpa8Dtr3J8f5AY1FDVoes (questions à trancher, séance iPhone).
- Appris : deux agents peuvent avancer en même temps sur la même branche s'ils touchent des fichiers différents et
  n'ajoutent que leurs fichiers (jamais `git add -A`) ; un agent qui lance les tests pendant que l'autre écrit voit des
  échecs qui ne sont pas les siens : tester sur une copie propre (fait par l'agent de l'étape 5).
- Appris : nommer l'image avant de coder le bouton (le code cherchait `sauter.webp`, l'image s'appelait `saut.webp`).

### 15/12/2026 — Tous les véhicules dans l'aperçu d'essai
- Pour que Corentin les essaie : dans l'aperçu seulement, un « garage d'essai » (`garageEssai`, src/moteur/vehicules.ts)
  rend les 7 véhicules achetés et utilisables partout ; les 5 « à venir » ont leur phrase, leur icône, leur vitesse et une
  forme 3D simple. Hors aperçu : rien ne change (tests).
- Appris : un réglage qui ne vaut que pour l'essai se met dans le moteur comme une option du garage, jamais en
  « faux déblocage » dans la sauvegarde : rien ne risque de partir chez les joueurs.

### 14/12/2026 — Bouton TEST vers Darius, et la pirogue qui va au large
- Bouton « TEST » (admin et aperçu seulement) : un médaillon au visage de Darius emmène à New York, face à lui (règle
  `raccourciDarius`, testée). Modèle à suivre pour tout raccourci de test (guide de style).
- La pirogue ne va que sur l'eau, jusqu'à 60 m du rivage, sur les côtes des îles et les fleuves de New York ; on la
  met à l'eau et on en descend seulement au bord (src/moteur/pirogue.ts, 7 tests).
- Appris : le monde en « petite planète » (rayon 42 m) cache tout ce qui est à plus de 30 m : au large, l'île passait
  sous l'horizon. Sur la pirogue, le monde s'aplatit en douceur. À retenir pour toute vue lointaine (bateau, avion…).
- Point fragile : face à l'île, la caméra plonge et l'île reste en haut de l'écran, sous le ruban de mission.

### 14/12/2026 — Les toits de New York (pour tous les joueurs) et la chute qui écrase
- Devant les 27 immeubles de 18 m et plus : bouton « Toit » (ascenseur), puis « Ascenseur » pour redescendre ; sans
  parachute ouvert, une chute de 6 m ou plus écrase le coach au sol, il se relève (src/moteur/toits.ts, 6 tests).
- Appris : un bouton ajouté par la scène 3D se place dans l'écran du monde (le parent), pas dans la zone de la scène,
  sinon il flotte au milieu de l'écran. Et dans l'iPhone virtuel, le navigateur « attire » un doigt posé à quelques
  pixels d'un bouton : pour les essais, poser le doigt loin des boutons.
- Corentin ne trouvait pas le médaillon TEST dans l'aperçu : l'iPhone gardait sans doute une ancienne version
  (recharger la page).
- Correction (même jour) : sur les toits, l'étage en retrait, les réservoirs et les cabanons se traversaient (ils
  n'étaient que dessinés). Ils sont solides maintenant ; les réservoirs et cabanons du nouveau style sont calculés par le
  moteur avec la même graine que l'affichage (`graineBoite`, `objetsDeToit`, src/moteur/ville.ts). Appris : un décor
  placé « au hasard » à l'affichage doit tirer son hasard d'une règle du moteur, sinon il ne peut pas avoir de collision.

### 14/12/2026 — Les véhicules reliés à l'histoire (discussion « beautiful-cori »)
- Vérification demandée par Corentin : chaque véhicule doit venir d'une quête cohérente avec le scénario. Avant, seuls
  la trottinette (offerte) et le quad (mission 15) se gagnaient ; les quêtes d'équipement ne donnaient que des allures.
- Fait (QCM) : quête du skate (skateur de Washington Square), quête de la pirogue (pêcheur du Port, lien avec Cocoach),
  4×4 renommé « 4×4 du rallye » (Paris-Dakar, Sénégal, à venir). Règle : une quête annexe qui donne un véhicule le
  débloque (`vehiculesDebloques`, src/moteur/vehicules.ts, testée).
- Appris : un nouveau personnage se pose à côté des autres éléments à toucher ; sinon la bulle choisit le plus proche
  (le pêcheur était d'abord dans la cabane du Port, le skateur trop près du Mur des amis). Vérifier au doigt.

### 14/12/2026 — Les quatre points connus des véhicules (discussion « véhicules »)
- Fait : caméra en pirogue (horizon visible au large : tangage 0,1, recul 1,1 — 0,24/0,85 plongeait encore) ; pirogue
  sur les lacs de Central Park (mise à l'eau, rive, descente) ; icônes définitives Toit / Ascenseur (Higgsfield, trottinette
  du jeu en référence, fond retiré) ; vrai défi du skateur (un tour du Tapis des amis en 45 s, `src/moteur/defi-skate.ts`).
- Appris : une fenêtre ouverte loin de tout personnage (fin d'un défi) doit être `modale`, sinon la bulle de proximité
  la referme aussitôt. Vu seulement à l'essai dans le navigateur, pas par les tests.
- Point fragile : le tour du skate se mesure à l'angle autour du centre ; un `placer` (téléportation) compte comme un
  grand pas. Sans effet en jeu (on roule), mais à savoir pour les essais automatiques.

### 14/12/2026 (soir) — JARVIS en 3D et cartouche des personnages
- Fait : JARVIS a son modèle 3D (Higgsfield `meshy_v7_image_to_3d` avec `enable_rigging`, depuis `pose-accueil.webp`,
  44 crédits ; os Meshy → `outils/squelette-meshy/convertir.py` ; 581 Ko), rendu en hologramme. Cartouche des personnages :
  prénom en or + rôle, à 12 m, fondu, glisse sous le bandeau, le plus proche passe devant.
- Appris : Higgsfield donne accès à Meshy 7 avec squelette automatique : plus besoin de passer par la discussion locale
  pour un nouveau personnage. Et les noms ne se voyaient plus depuis l'écran Or & Émail (0.128) : la Montre, au-dessus du
  bandeau, était fusionnée avec les raccourcis de droite en une seule grande zone interdite ; seuls les boutons sous le
  bandeau comptent désormais. Un `display: flex` en CSS passe par-dessus l'attribut `hidden` : toujours ajouter `[hidden]`.
- 15/12/2026 : Corentin prend Meshy Pro (trimestriel) et range la clé API dans l'environnement (hôte `api.meshy.ai`) : les
  prochains personnages 3D pourront passer par l'API Meshy directement. Les 11 habitants de New York reçoivent un prénom
  qui salue une lutte traditionnelle (liste dans `REGLES.monde.newYork.habitants`).

### 09/12/2026 — Dates de fin des événements, sachets Beach et version 0.124.1 (discussion « Intégration mondiale WBC », branche `amelioration-personnage`)
- Fait : dates de fin modifiables au tableau de bord pour tous les événements (Beach : `reglages/beach.fin` = premier jour
  terminé ; Noël et Nemea : `reglages/evenements.{noel,nemea}` = dernier jour inclus, règle Firestore réservée à l'administrateur) ;
  sachets peints des boosters Beach (classique, rare, épique), icône de l'onglet et fond de l'événement ; version 0.124.1
  (vraies chances Classique 25 / 50 / 75 %, 17 cartes Épiques). Publié pour les joueurs le 09/12 (demandes n° 245 et 246).
- Relève silencieuse des signalements : tâche planifiée « /signalement — relève silencieuse » (4 fois par jour, 8 h, 13 h, 18 h,
  22 h, heure de Paris) qui note chaque passage sur la page « Journal des signalements »
  (https://claude.ai/artifact/4ZyCgmrw1KoKcdx4kYqoNe) et ne prévient le téléphone que s'il y a du nouveau. La version
  « soir et nuit » est éteinte.
- Appris : un correctif décrit dans un document du projet J.A.R.V.I.S n'est pas lisible depuis une discussion du dépôt ; le
  refaire à la main d'après sa description. Et voir l'erreur n° 25 et le point fragile « Publier maintenant ».

### 16/12/2026 — Premier Reel « style Vox » : le tour du monde de la lutte (WATW), branche claude/festive-albattani-cg8856
- Fait : bande-annonce de 1 min 54 pour @cocoach_wrestling, tirée du documentaire WATW (2014-2016), style Vox : papier
  crème, photos scotchées, carte du trajet qui se dessine (26 pays), tampons, cercles au marqueur, carnet manuscrit, chute
  « le carnet rouge… c'était le mien ». Outil réutilisable : `outils/vox-reel/` (modèle, carte, rendu, mixage, mode d'emploi).
- Fait : script en 3 versions + 2 jurys + vérification des faits ; visages redessinés façon film d'animation (Higgsfield,
  Nano Banana Pro, style B choisi par Corentin) ; narrateur vidIQ « Nicolas » ; bruitages Epidemic ; son à -14 LUFS.
- Appris : pour un dialogue en français, faire lire la phrase par le narrateur puis changer le timbre (vidIQ
  `change_voice`) : l'accent reste français, la voix change. Les voix françaises de vidIQ sont peu nombreuses (Guillaume
  est déjà la voix de JARVIS : à éviter pour ne pas mélanger).
- Appris : les hôtes à autoriser dans l'environnement pour cette chaîne : assets.vidiq.com (fichiers voix), pdn.epidemicsound.com
  (bruitages). La bibliothèque de bruitages de vidIQ manque de sons de nature (pluie, mouton, vent) : passer par Epidemic.
- Erreurs réparées : le portrait en buste avait perdu les lunettes de Corentin (redemandé en joignant le portrait en pied
  comme modèle) ; le logo Rinkage avait été retiré par prudence alors que Corentin le voulait (demander avant d'enlever
  une marque) ; un mot écrit à la main posé sur la photo ne se lit pas : il va sur le papier, à côté (`annot.tx/ty`).
- Points fragiles : les images du documentaire appartiennent à ses auteurs (François Lassuye, Titouan Yhuel) : leur
  accord avant publication. Ne jamais nommer les jeunes ; le passage « famille » du carnet ne se publie pas. Rio : en
  spectateurs, jamais « participants ».
- Idées : cloner la voix de Corentin pour les épisodes ; remplacer le carnet dessiné par des photos du vrai carnet.
- Correction (même jour, remarque de Corentin) : le trajet animé sautait de la Bulgarie à l'Ouzbékistan ; la boucle
  Europe de 2014 (Serbie, Hongrie, Slovaquie, Pologne, Lituanie, Lettonie, Estonie, Finlande, Suède, Allemagne) y est
  maintenant (28 étapes dans `carte.mjs`). Liste des pays validée par Corentin (25 pays allumés, « 26 » comme le film).
  Appris : vérifier que le trajet dessiné suit bien toute la liste des pays, pas seulement ceux que la voix cite.
- Bande-annonce validée par Corentin (« j'aime vraiment beaucoup »). Ses médias (≈ 150 Mo) sont sauvegardés dans un
  dépôt privé à part, `bailetCO/studio-watw` (`episodes/00-bande-annonce/`), pour garder le dépôt du jeu léger. Prompt de
  lancement du futur « Studio WATW » (sources Facebook et carnet, plan d'attaque, interface) :
  `docs/studio/PROMPT-STUDIO-WATW.md`. Appris : le dossier de travail d'une discussion s'efface à sa fermeture ;
  sauvegarder les médias d'une vidéo dès qu'elle est validée.
- Clôture de la discussion « Reel Vox WATW » (session_01GpDkw4Ybb9ycNbY4gwCm5q, branche claude/festive-albattani-cg8856) :
  fusionnée par la demande n° 263 (outil `outils/vox-reel/`, prompt du Studio WATW, journal ; rien ne change dans le
  jeu). Rangement fait à la demande de Corentin : brouillon vidé, branche supprimée, discussion archivée. À garder :
  le dépôt privé `bailetCO/studio-watw` (médias) et `docs/studio/PROMPT-STUDIO-WATW.md` (prochaine discussion).
  Questions ouvertes : accord de François Lassuye et Titouan Yhuel avant publication ; prononciation de « Lassuye ».

### 15/12/2026 — Lot 1 des combats 3D : vidéos tournées, prompt de lancement prêt
- Corentin a tourné les vidéos au club (dépôt sur son Drive en cours ; German suplex non filmé). Le prompt de la
  discussion suivante est dans `docs/monde-ouvert/prompt-lot1-videos.md` : reconnaître chaque vidéo d'abord (l'ordre
  d'envoi n'est qu'un indice), puis la planche 3D prise par prise, puis la maquette à valider sur iPhone.
- Le script de planche, resté jusque-là dans un dossier temporaire, est rangé dans le dépôt
  (`outils/preuve-prise/planche.mjs` et `planche.py`). Appris : un outil qui sert deux fois va dans le dépôt.

### 15/12/2026 — Lot 1 des combats 3D : la double jambe relevée sur la vidéo
- Les 4 versions sont refaites d'après les vidéos 7708 (profil) et 1111 (face) ; méthode dans `plan-combats-3d.md`.
- **Erreur trouvée et réparée** : les mains paraissaient posées dans les calculs mais restaient dans le vide à l'écran. Le
  calcul utilisait les mesures de l'ancien pantin, alors que les modèles à squelette ont des bras plus courts, écartés de 30°
  au repos. Réparé : `REGLES.combat3d.clips.gabarit` (mesures relevées dans les modèles). Appris : superposer le squelette de
  calcul au vrai modèle avant de régler des poses, et refaire la mesure pour tout nouveau modèle.
- La caméra montre maintenant un lutteur porté sur l'épaule en entier.
- **Corentin a validé les 4 versions le jour même** : la méthode est bonne pour les autres prises.

### 15/12/2026 — Lot 1 des combats 3D : la simple jambe relevée sur la vidéo

- Les 4 versions sont en 3D (`outils/clips/simple-jambe.ts`), **validées par Corentin le jour même** et ajoutées à la maquette. Les outils communs aux prises
  sont dans `outils/clips/releve.ts` ; `ecrire.ts` range toutes les prises d'un coup.
- Appris : quand le début commun oblige à prendre la même jambe, jouer la version en **miroir** (gauche et droite échangées)
  garde le geste de la vidéo sans casser la branche.
- Appris : un corps qui pivote jambe tenue a besoin d'une pose de passage (la jambe s'ouvre sur le côté) ; sans elle, le pied
  quitte les mains pendant un dixième de seconde, invisible sur les poses clés et visible en mouvement.
- Appris : une main peut changer de prise si l'autre tient ; le test vérifie donc « jamais les deux mains lâchées ».
- Les tests de base (sauts, corps traversés, flottement, branche) tournent maintenant sur **toutes** les prises relevées.
- Appris : mesurer par le calcul si un corps sort de l'écran d'un téléphone debout (la roue sortait, les planches carrées ne le
  montraient pas).
- **Point fragile trouvé en passant (combat en ligne, pas corrigé)** : `tests/enligne.test.ts`, « joueur parti : le jeu joue à sa
  place… », échoue environ une fois sur trois (10 sur 30, déjà avant ce lot, commit `bbdea6ad`). Ligne 550 : l'hôte, qui n'est
  pas parti, est parfois marqué « remplacé ». À vérifier : délai trop court du test, ou vrai défaut.

### 15/12/2026 — Combat en ligne : un joueur resté en ligne pouvait être marqué « remplacé »

- **Vrai défaut, réparé** (le point fragile noté plus haut, `tests/enligne.test.ts`). Le délai avant de jouer à la place de l'ami
  partait du début du tour, sans regarder qui on attendait. Un joueur lent, ou dont le téléphone se réveillait ou avait perdu
  le réseau, remplaçait donc l'ami qui avait déjà joué : action perdue, et moitié des points en cas de victoire classée.
- Réparé dans `src/page/enligne.ts` : le remplacement ne part plus que d'un endroit, `attendreAmi`, quand le combat attend
  vraiment un geste de l'ami. 4 tests à horloge simulée, avec les vrais délais du jeu.
- Il restait ensuite 3 à 5 échecs sur 60, dus au test seul : délai de 40 ms, plus court qu'un calcul sur un ordinateur chargé.
- Appris : un test qui échoue « de temps en temps » peut cacher un vrai défaut ; le rejouer avec une horloge simulée et les
  vrais délais avant de conclure que c'est le test.

### 16/12/2026 — Toutes les prises du lot 1 en 3D (discussion « Combats 3D, lot 1 »)
- Façon de travailler qui marche : un modèle validé par Corentin d'abord (double puis simple jambe), puis un agent par prise
  dans son propre dossier, avec une consigne écrite et des outils de contrôle ; ensuite un relecteur neuf par prise, chargé de
  trouver ce qui ne va pas face à la vidéo (138 défauts relevés), puis un correcteur. Les relecteurs voient ce que les
  auteurs ne voient plus.
- Erreur : les pieds posés sur les talons (vu par Corentin). Cause : la semelle des modèles rebique ; corrigé dans le moteur
  (`src/moteur/appuis.ts`), pas prise par prise.
- Erreur : le tapis suivait les lutteurs, on ne les voyait ni avancer ni reculer. Trouvé par un relecteur ; la caméra suit
  maintenant, le tapis reste.
- Erreur : tous les agents ont écrit « les mains des modèles ne se ferment pas ». Faux : chaque phalange a son os. Leçon :
  ouvrir le fichier du modèle avant d'écrire qu'une chose est impossible.
- Appris : les photos 3D par la carte graphique (`--use-angle=metal`) au lieu du calcul par le processeur chargent beaucoup
  moins le Mac quand plusieurs agents travaillent.

### 16/12/2026 — Les scènes d'un lutteur seul en 3D (discussion « Combats 3D, lot 1 »)

- 22 scènes d'après les vidéos de Corentin : entrées, victoires, défaites, sumo, laamb. Nouveaux mouvements possibles : buste et
  tête qui tournent et s'inclinent, coudes et genoux qui s'ouvrent, poing, index tendu.
- **Leçon** : le pouce se pliait sur le même axe que les doigts et dépassait de tous les poings. Les relecteurs l'ont tous signalé
  sans pouvoir le corriger : un défaut vu par toutes les familles est un défaut du moteur, à réparer une seule fois, au centre.
- **Leçon** : un test « personne ne flotte » écrit pour deux lutteurs refuse un vrai bond. On ne l'a pas assoupli : les solos ont
  leurs propres limites (trois scènes seulement peuvent quitter le tapis, moins de 0,45 s).
- **Panne** : sur le Mac, les programmes non signés (`esbuild`, donc `tsx` et `npm test`, `ffmpeg`, le Chromium de Playwright)
  restaient figés au démarrage, même recopiés. Contourné sans toucher au système : Node
  lit le TypeScript avec le traducteur de `rolldown`, déjà là pour vite (`~/Projects/wbc-lot1-travail/kit/ts.mjs` : suite complète 2433
  sur 2433, en 9 minutes), et les photos passent par Chrome. Cause à vérifier ; un redémarrage du Mac est à essayer.
- **Validé par Corentin le jour même**, avec une correction : les « danses 1, 2, 3 » du laamb n'en faisaient qu'une. On avait coupé un
  plan filmé d'une traite. **Leçon** : un plan sans coupure dans la vidéo est une seule scène, sauf si Corentin dit le contraire.
- **Essai sur iPhone réussi** (Corentin, 16/12 : « ça rend très bien »). Puis la garde, qu'il a décrite mot à mot : immobile en
  boucle, avancer et reculer, tourner. **Leçon** : une scène qui tourne en boucle dans la page recouvrait les photos d'essai ; un
  essai doit d'abord arrêter ce qui joue tout seul, sinon il photographie autre chose.

### 16/12/2026 — Le Cercle de Poussière, étape 1 : le duel éclair (discussion « Combats 3D, lot 2 »)

- Plan du lot 2 validé par Corentin. Étape 1 faite en maquette privée : un duel contre Malik sur la plage, 3 points ou 45 secondes ;
  on touche la zone qu'il découvre, la prise filmée part. Règles sans affichage (`duel-eclair.ts`), scène (`scene-duel.ts`,
  `plage-duel.ts`), et le commun aux deux scènes sorti dans `lutteurs3d.ts` (la maquette des prises est restée la même au pixel près).
- Garde corrigée par Corentin : **paumes vers le sol**, un peu vers les jambes de l'autre. L'avant-bras et la main tournent
  maintenant sur eux-mêmes (`vrilleAvantBras…`, `vrilleMain…`).
- **Leçon (toucher)** : un anneau transparent posé dans un bouton agrandit la zone touchable, même invisible. Tout décor d'un bouton
  prend `pointer-events: none`.
- **Leçon (caméra)** : rester toujours du même côté des deux lutteurs, et tourner autour d'eux ; une caméra qui glisse tout droit
  les traverse.
- **Leçon (arbitre)** : ce qu'on écrit doit se voir. « Les deux épaules plaquées » n'est permis qu'aux prises qui finissent sur le
  dos (pas la ceinture arrière), et un test le mesure sur le corps.
- **À proposer** : sur la double jambe, l'arrêt sur image tombe un peu avant que le corps touche le sol (0,1 s réussie, 0,5 s
  contrée). Le duel compte déjà les points au bon moment ; la prise validée n'a pas été touchée.
- Les outils bloqués du Mac (ffmpeg, esbuild) remarchent depuis la fin d'après-midi, sans redémarrage ; cause inconnue.

### 16/12/2026 — Le duel éclair, version 2 (discussion « Combats 3D, lot 2 »)

- Retours de Corentin après essai : le premier sur le dos perd le point, zones rouge / dorée / brillante, feintes, l'adversaire attaque,
  sortie du cercle, passivité, endurance, stratégies. Tout est dans la maquette (règles : CAHIER, « Cercle de Poussière »).
- **Leçon (simuler avant de montrer)** : la première version des règles finissait un duel en 4 secondes (une brillante valait toujours
  3 points), puis « tourner à chaque attaque » gagnait 100 % des duels. Aucun des deux ne se voyait en lisant le code. Des robots
  simples (celui qui tourne, celui qui attend, le débutant, le bon joueur) sont maintenant des tests.
- **Leçon (arbitre)** : avant de choisir une prise pour un jeu qui compte des points, mesurer qui touche le sol en premier. Un contre filmé
  peut faire passer le gagnant dessous.
- **Leçon (caméra)** : l'attaque qui arrive se montre de trois quarts, les deux corps entiers ; la défense, de face. Derrière l'épaule, le
  dos du joueur cache le geste à lire.
- **Validé par Corentin** (« Génial ! »), avec une dernière correction de la garde : le dos plus penché, les mains à la hauteur du bassin
  (un test le mesure). Suite, dans une nouvelle discussion : le duel dans le mode Online du Hall (`docs/monde-ouvert/prompt-duel-en-ligne.md`).

### 17/12/2026 — Le Nexus WBC derrière la porte Online (discussion « Carte du mode Online dans le Hall »)

- Choix de Corentin : la porte Online ouvre un **monde virtuel original**, le Nexus WBC (esprit « monde dans la machine », sans
  copier aucun film ni jeu), avec un stand par mode. Style **« Minuit Doré »** choisi parmi 10 maquettes
  (https://claude.ai/artifact/FGJkLuozW8ADed98Q9kKfY), ajouté au guide (§ 9) avant le code.
- Fait : la place 3D (`src/monde/nexus.ts`, `nexus3d.ts`), 4 stands (Combat de cartes, Cercle de Poussière, D1 par équipe,
  Classement), la fiche d'un stand (aperçu puis choix du mode : `src/page/ecrans/nexus-fiche.ts`, `nexus.css`), la porte du
  Hall et un bouton « Hall ». Règles : `src/moteur/nexus.ts`, chiffres et textes : `REGLES.hall.online.nexus`, 5 tests.
- **Le Cercle de Poussière reste « Bientôt »** : un mode sans adresse (`ecran: null`) est grisé et n'ouvre rien (test). La
  discussion « Modes de combat 3D » donnera l'adresse du duel en ligne.
- Une partie neuve (pas encore de coach dans le monde) garde l'ancienne fenêtre à 4 tuiles : le monde l'enverrait d'abord au
  Hall. Le Nexus n'est pas noté comme place de reprise (au lancement, on ne se réveille pas dans le Nexus).
- **Leçon (tests)** : un lieu avec `limite` est pris pour une salle par une dizaine de tests (meubles, sortie). Une place
  « à ciel ouvert » (`limite: null`, décor `nexus` sans arbres) a évité de les tordre.
- Leçon (3D) : une matière qui luit trop (`lueur` 1 et plus) devient un aplat jaune fluo en photo ; 0,25 à 0,45 garde l'or.
- À revoir : la caméra du monde regarde vers le bas, le soleil rayé de l'horizon ne se voit presque pas ; les stands sont
  en formes simples en attendant leurs illustrations.
- Aperçu du Nexus (page à part, choix de Corentin, pour ne pas écraser l'aperçu partagé) :
  https://claude.ai/artifact/WAiXyr6VyYeSrVNBQCWP3y. **Leçon (publication)** : une page d'artifact ne passe plus au-dessus de
  23 Mo, et l'aperçu fait 26,8 Mo (modèles 3D intégrés). `outils/apercu-jeu/decouper.py` sort les modèles dans `modeles.js`
  (22,7 Mo) sur une copie ; publier en deux envois (64 Mo au plus par envoi). Vérifié au robot avant (personnage 3D affiché).
- **Correction (17/12, après l'essai de Corentin)** : « on s'est mal compris ». Il avait essayé avec une partie neuve, et je lui
  avais gardé l'ancienne fenêtre à 4 tuiles : il n'était pas transporté. Le Nexus est maintenant **une destination comme SBH,
  ouverte à tous** : carte d'accès Minuit Doré, tampon « Online » (à part des six guichets, il ne compte pas comme un départ à
  SBH), téléportation (tunnel d'or), arrivée sur la place ; une partie neuve n'est plus renvoyée au Hall en route vers le
  Nexus. **Leçon** : ne pas réserver une nouveauté à une partie du public sans le demander ; essayer aussi avec une partie
  neuve (scène d'aperçu `neuf`), c'est souvent ainsi que Corentin teste.
- Relief et décor du Nexus (choix de Corentin, tout coché) : estrades, gradins, monolithes, ciel visible, chemins
  lumineux, panneau indicateur, bancs et bornes (solides), tapis holographique. **Leçons (3D)** : (1) le monde « en boule »
  fait plonger tout ce qui est loin sous l'horizon : dans le Nexus, monde plat ; (2) vue de haut : le haut de l'écran
  regarde le sol à ~40 m, rien de loin ne se voit sans baisser la caméra ; (3) une pancarte à deux faces ne se fait pas
  avec une échelle négative (texte en miroir) : dessiner l'envers avec la flèche dans l'autre sens.
- Illustrations des stands en hologramme 3D : page https://claude.ai/artifact/1kFMAcLxcks39aFsMAjvtR (lot `nexus-stands.json`).
- **Place ronde** (plan A parmi 3 maquettes, https://claude.ai/artifact/FGJkLuozW8ADed98Q9kKfY, 3e planche) : socle
  d'apparition au centre, tapis holo devant, anneau des stands placés par leur angle (`placeSurAnneau`, tests de
  non-chevauchement), Main à Main, Tapis Libre et Ciné-Lutte réservés en « Bientôt » (plan des combats 3D) avec 2 socles sans
  nom, Boutique, Vestiaire (tenues, personnage) et Réglages (son, compte : 2 choix au plus, règle `choixMax`), chemins à
  motif par destination. Les 4 illustrations des stands (générées sur `generations-chrome`) sont dans `public/ui/nexus/`.
  **Leçon (caméra)** : baisser la vue de haut fait entrer la caméra dans ce qui est au sud du joueur ; elle remonte
  maintenant en douceur vers le sud de la place. **Leçon (texte)** : dans l'aperçu, une image chargée en 3D arrive d'abord
  vide puis remplacée : suivre chaque chargement de l'image, pas seulement le premier.
- Le duel en ligne s'ouvrira par `ouvrirDuelEclair()` (pas une adresse #) : à brancher sur le stand quand il sera sur main.
### 16/12/2026 — Le duel éclair à deux, étape A : les règles (discussion « Modes de combat 3D »)

- Réponses de Corentin en QCM : le premier qui touche attaque, signe de 1 s, chaque toucher jugé chez celui qui touche, feinte = un
  signe avec l'éclat doré, entre amis sans gain (le classé quand tous les nouveaux modes seront prêts), « Mon lutteur », largeur des
  zones selon la division de chacun, fin de partie comme le combat au chrono. Adresse de l'écran : `ouvrirDuelEclair()`.
- Fait sans copier la logique : les fonctions du duel prennent `qui` ; `vue(e, qui)` montre le duel à chacun comme s'il était le
  joueur, pour que l'écran de la maquette serve tel quel. Le duel contre Malik ne change pas (ses 26 tests passent sans retouche).
- **Leçon (robots)** : des robots trop parfaits mentent. Avec un doigt sans temps de réaction, deux bons joueurs se bloquaient sans fin
  (une brillante bloquée 8 fois sur 10). Un robot doit avoir un temps pour toucher une zone qui apparaît n'importe où (≈ 0,4 s).
- **Leçon (course)** : quand « le premier qui touche » gagne, tout ce qui accélère l'un est un avantage caché. Le niveau Redoutable
  ouvrait ses zones plus vite : le Maître attaquait toujours le premier. Le rythme est maintenant le même pour les deux ; seule la
  largeur suit la division.

### 16/12/2026 — Le duel éclair à deux, étape B : le réseau (discussion « Modes de combat 3D »)

- `duel-ligne.ts` sur le modèle du combat au chrono : l'hôte tranche, l'invité envoie ses gestes avec ce qu'il voyait. Aucun serveur.
- **Leçon (mesurer à armes égales)** : un premier essai donnait l'invité gagnant 7 fois sur 10, et j'ai cru à un défaut du réseau. La
  vraie cause : les deux robots n'avaient pas le même style (Contreur contre Technicien). Toujours comparer deux joueurs identiques.
- **Leçon (la règle d'abord)** : j'ai essayé de corriger le retard du réseau dans les courses « premier qui touche » ; c'était contraire au
  choix de Corentin (chacun est jugé sur ce qu'il voyait). Retiré. Ce qui manquait vraiment : laisser au geste le temps d'arriver (grâce
  de 0,35 s, et 0,5 s pour rendre la main).

### 17/12/2026 — Le duel éclair à deux, étape C : l'écran (discussion « Modes de combat 3D »)

- La maquette contre Malik et le duel en ligne ont maintenant le même écran (`src/page/duel/`) ; chacun a son « pilote » (les règles
  sur le téléphone, ou le réseau). La maquette ne garde que sa carte (style, niveau de Malik).
- **Leçon (essayer seul ce qui se joue à deux)** : une page d'artifact ne peut joindre aucun relais. Pour que Corentin essaie le duel
  en ligne sur un seul iPhone, l'hôte tourne dans la page, joué par un robot, derrière un faux réseau : c'est le vrai code du jeu.
- **Leçon (essai par l'écran)** : le robot de l'essai touche la zone qui brille à l'écran (`.cp-zone[data-couleur="brillant"]`), comme
  un doigt ; il trouve ce que l'état seul ne montre pas (une zone cachée, un bouton qui ne répond pas).
- L'aperçu complet du jeu dépasse déjà 23 Mo (26,7 Mo avant ce lot) : il ne peut plus être publié en un seul artifact. À signaler.

### 17/12/2026 — Le duel en ligne, retours du premier essai sur iPhone (discussion « Modes de combat 3D »)

- Corentin : « l'ordinateur est trop rapide », « je n'ai pas le temps de défendre », « il faudrait une vibration ». Fait : robot humain par
  niveau, défense en ligne +30 %, retour du toucher (vibration, éclair, son), toucher à côté ignoré, une ratée arrête la défense, contre à
  2 zones, et sa nouvelle idée : la combinaison d'attaque (2 zones dorées après la première pour viser les deux épaules).
- **Leçon (robots calés sur un vrai doigt)** : mes robots touchaient une zone qui apparaît en 0,38 s ; un pouce sur iPhone met plutôt
  0,5 à 0,8 s. Les équilibres mesurés avant étaient trop optimistes. Les robots des tests ont maintenant 0,5 s.
- **Leçon (une étape d'écran = une liste à tenir)** : la nouvelle étape « combo » manquait dans la liste des étapes où le temps avance :
  le duel contre Malik se figeait. Trouvé par l'essai automatique (photo + état), pas par les tests des règles.
- **Leçon (un toucher qui finit tout)** : la combinaison finie au toucher n'était jugée qu'au pas de temps suivant ; un essai qui avance
  de 0 seconde tournait en rond. On juge maintenant au toucher même.

### 15/12/2026 — Mention « Publicité » et compteur des stands des marques (discussion « business club »)
- Fait : mention « Publicité · marque » sur les stands, les forains, l'annonce Nemea, l'onglet Marques & Sponsors et les
  fonds de chargement (`src/page/stats-marques.ts`) ; visites, achats et combats avec un objet de marque comptés ; bilan
  dans le tableau de bord. La page Confidentialité ne promet plus « ni publicité ».
- Accord à part : un oui aux statistiques d'équilibrage ne vaut pas oui pour un bilan de marque. La question est posée au
  premier stand ouvert. Les totaux donnés à une marque sont donc un minimum, pas le total des joueurs.
- Appris : les joueurs entrent par le Hall ; une fenêtre posée seulement dans le menu (`#menu`) n'est plus vue par tous.
  C'est encore le cas de l'accord des statistiques, hors stands. Le robot (`essai.mjs`, YALOUZ et ILE_EVENEMENT) date
  d'avant le gros bouton orange : il n'appuie pas sur « Ouvrir » et signale de faux défauts.

### 17/12/2026 — Le Nexus à étages, étape 1 : les Terrasses (discussion « Carte du mode Online dans le Hall »)

- Plan B « Les Terrasses » choisi parmi 3 maquettes (https://claude.ai/artifact/FGJkLuozW8ADed98Q9kKfY, 4e planche). Zone agrandie
  (bord à 57,5 m), place, terrasse (+3 m), arène (+6 m), village au sud, gradins grimpables (12 marches de 50 cm).
- `hauteurNexus` (la hauteur du sol), `pasNexus` (on ne monte pas plus de 70 cm d'un coup : un mur de terrasse se contourne
  par l'escalier ; on peut sauter en bas ; on glisse le long d'un mur), `parcoursNexus` (les chemins passent par les
  escaliers). Tests : chaque escalier et les gradins se montent à petits pas, chaque chemin va du socle au lieu sans mur.
- **Leçon (moteur)** : le monde ne savait que des collines douces ; pour des étages, il fallait une règle de marche (la
  hauteur d'un pas), posée seulement dans le Nexus. Le bord agrandi passe par un « terrain » rond sans relief, avec un quai.
- Reste (étapes 2 et 3, accord de Corentin) : la lumière qui court sur les chemins, les lieux secrets (belvédère, archives,
  terminal JARVIS), le sol (grille autour du joueur, reflets).
- Ajouts demandés après l'étape 1 : 6 escaliers sur le pourtour extérieur de la terrasse, et la **route de lumière** derrière
  l'arène (tout droit vers le nord, jusqu'à deux piliers bleutés qui encadrent le soleil). Le bord du monde fait une langue
  le long de la route (`contourNexus`) ; test : on va au bout à plat, et pas à côté.
- **Étape 2** : la lumière qui court sur les chemins (`cheminAllume`, `eclatPoint` : vagues espacées de 4 m à 7 m/s, seulement
  à l'étage du joueur) et les 3 lieux secrets (Belvédère à 8,5 m, Salle des archives, terminal de JARVIS), qui parlent quand
  on s'approche. **Leçon (TypeScript)** : une variable `let` lue par la boucle de la scène doit être déclarée avant le premier
  chargement du lieu, sinon le jeu plante au démarrage (vérifié : déclarée ligne 1101, premier chargement ligne 1716).
- Corrections de Corentin puis **étape 3** : place agrandie (rayon 20 m), deux tapis holo en diagonale, chemins en lignes
  blanches continues (larges vers les lieux principaux, fines ailleurs) avec des éclats qui filent dessus, et le sol : grille
  d'or seulement dans un cercle de 4 m autour du joueur (un disque qui le suit, dessiné par un petit programme de carte
  graphique, calé sur le monde), sol noir lisse avec reflets légers (une image du décor prise une fois au chargement).
  **Leçon (essais)** : un défaut vu sur une seule photo peut venir de l'endroit choisi (le bord d'une terrasse) : refaire la
  photo ailleurs avant de corriger.

### 17/12/2026 — Nexus : intérieurs des bâtiments, actions rapides, club clandestin (discussion « Carte du mode Online »)
- Devant la Boutique, le Vestiaire et les Réglages : « Actions rapides » (2 essentielles + 3 récentes avec « il y a 2 h »,
  gardées dans la sauvegarde, champ `nexusRecents`) et « Entrer » (une salle Minuit Doré, un meuble par action).
  Le club clandestin s'ouvre par une trappe dans le village (salle sous la place).
- Appris : un bâtiment qui a à la fois un intérieur et des choix ouvre sa fenêtre et n'a pas de zone d'entrée
  (`ouvreFenetre`, `aUneZone`) ; le reste du monde ne change pas.
- Point fragile : les salles réutilisent les meubles en bois de l'île (teintés) ; des présentoirs vraiment holographiques
  demanderaient de nouveaux meubles dessinés.
- Suite : le stand du Cercle de Poussière ouvre le vrai duel éclair en ligne (« Entre amis », salle à code, sans gain),
  maintenant sur main. Classé et Ordinateur restent « Bientôt ». Un mode peut lancer un écran par son nom (`lance`),
  pas seulement par une adresse. Le ✕ du duel ramène devant le stand, dans le Nexus (au lieu du Hall), sans toucher au
  fichier du duel de l'autre discussion.

### 17/12/2026 — Malik au club en duel éclair (discussion « Modes de combat 3D »)

- Décisions de Corentin (QCM) : le duel remplace le combat de cartes de Malik, pour tous ; au dojo du club ; mêmes gains ; ses paliers
  deviennent les niveaux ; Mon lutteur seulement. Le décor réutilise la vraie salle du monde (`dessinerSalle`), sans rien recopier.
- **Leçon (« personnage » n'est pas une carte)** : le duel notait la victoire avec l'identifiant de Mon lutteur, et le jeu cherchait cette
  « carte » : erreur, et plus de carte de fin. Les combats du monde font `lutteurParDefaut` puis `defCombattantMonde` : on fait pareil.
  Trouvé par l'essai automatique, qui lit maintenant aussi les erreurs de la console.
- **Leçon (caméra dans une salle)** : une caméra de côté calculée pour la plage passe derrière les murs d'une salle. Angle plus large au
  club, et on a essayé les 4 sens de la salle en photo avant d'en garder un.

### 16/12/2026 — Studio WATW, étape 1 : la malle aux souvenirs (branche claude/awesome-ramanujan-tdz938)
- Fait : inventaire des sources ; marche à suivre pour l'export Facebook (sans Messenger, au choix de Corentin) et
  les photos du carnet ; malle choisie : originaux sur le Mac, fiches dans le dépôt privé `studio-watw` (`malle/`).
- Trouvé en ligne : le texte de Corentin publié par son lycée (16/06/2014, 7 photos), un article de presse du
  24/04/2014 (il cite des noms de jeunes : jamais recopiés), les deux versions du documentaire sur la chaîne de
  François Lassuye. Fait confirmé : départ après le 12 mai 2014 pour les France à Nîmes (vice-champion cadets -50 kg),
  champion de France cadets -50 kg en 2015, au retour des États-Unis.
- Appris : Facebook ne montre rien sans connexion ; web.archive.org coupe la connexion depuis le cloud même autorisé ;
  YouTube demande un accord de cookies (passer par l'adresse « oembed », gratuite, pour titre et chaîne). Une autre
  discussion ne peut pas être relue depuis le cloud (appareil de confiance) : demander à Corentin d'y coller une question.
- Point fragile : la chronologie de la page Docs « Journal WATW – Transcription » n'a jamais été vérifiée sur
  Facebook ; les dates 2015-2016 restent à confirmer avec l'export.

### 16/12/2026 (suite) — Studio WATW : 17 anecdotes, plan stratégique, app lot A (branche claude/awesome-ramanujan-tdz938)
- Fait : 17 anecdotes dictées par Corentin (`studio-watw/malle/anecdotes/ANECDOTES.md`), plan stratégique et maquette
  (https://claude.ai/artifact/6Cw6NTERVgFVC5yPbYwbP2), données vidIQ (45 crédits), app « Studio WATW » lot A
  (https://claude.ai/artifact/YansBoprmqxSFMzVUXBVDw, code dans `studio-watw/app/`).
- Décisions de Corentin : saison 1 de 12 épisodes dans l'ordre du voyage + hors-série « Toutes les luttes du monde
  expliquées en 15 minutes » ; un épisode long par semaine, jeudi ~20 h 30 ; 10-14 min au début ; app = page claude.ai
  installée, papier crème, vidéos lourdes sur Firebase Storage, travail « à deux vitesses » ; saison 2 « De Coco à
  Cocoach » ; seuls les anciens de WATW déposeront des fichiers (page de dépôt à part).
- Règle des noms changée (Corentin) : coéquipiers, David Muller, la famille de Corentin peuvent être nommés après accord
  écrit de chacun ; le couple de l'équipe jamais ; le passage du carnet sur la famille d'un coéquipier jamais publié.
- Appris : une page claude.ai peut appeler les connecteurs (vidIQ, Higgsfield), demander à Claude, garder une base de
  données et recevoir des fichiers (32 Mo au plus) ; la dictée y marche hors iPhone seulement (sur iPhone : micro du
  clavier). Les documents trop gros pour un appel se versent avec db_write_files depuis des fichiers locaux.
- Appris : la recherche web des agents ne lit souvent que des extraits (sites bloqués) ; vidIQ donne des chiffres sûrs
  pour la chaîne (Shorts = 88 % des vues, pic d'activité le jeudi 21 h-24 h).
- 16/12/2026, lot B testé (6,5 crédits, accord de Corentin) : vidIQ « 5 titres » a proposé 4 titres faux sur 5 pour
  l'épisode 1 (« le destin brisé d'un champion », « la blessure qui a mis fin à son rêve »…), notés 82-85/100. Appris :
  vidIQ optimise le clic, pas la vérité ; la demande précise maintenant « histoire vraie qui finit bien, rien de faux »
  et l'app barre les titres signalés faux. Higgsfield : `nano_banana_2` + deux tâches de la bande-annonce en références
  donne bien le style B (~1,5 crédit, rendu en moins de 15 s).
- 16/12/2026, lot C : tâche « Studio WATW – Usine » (trig_01Dy3CZfYWoRtxuM7UbMvF48) lancée par l'app (fire_trigger).
  Premier test (« ranger les images ») : la chaîne app → tâche → session → base de l'app marche, mais une tâche créée
  depuis une session cloud n'emporte ni connecteurs (vidIQ, Higgsfield, pages Claude) ni dépôts : Corentin doit les
  ajouter à la main sur claude.ai/code/routines. La session s'est arrêtée proprement (statut « erreur », 0 crédit).
  Découvert aussi : le chef d'orchestre a déjà produit 5 courts « WATW Stories » validés le 13/12 (355 crédits) :
  rangés dans la médiathèque de l'app ; choix de Corentin : une seule usine WATW, l'app.

### 16/12/2026 (fin de séance) — Studio WATW construit (lots A à D), branche claude/awesome-ramanujan-tdz938
- Fait : app « Studio WATW » (https://claude.ai/artifact/YansBoprmqxSFMzVUXBVDw : 5 onglets, idées par Claude à cocher,
  actions payantes avec devis et plafond, contrôle avant « Prêt », accords modifiables, recherche dans la malle) ; page
  « WATW · Dépôt des anciens » (https://claude.ai/artifact/YAqZRZqNo5BHzGZLfjkxxM) ; usine = tâche « Studio WATW - Usine 2 »
  créée par Corentin (trig_0187JbTB1L1R7XbHGTKrGv1c), qui passe toutes les heures et lit ses consignes dans la base de
  l'app (`config/usine`). Code et docs : studio-watw/app/. Les 5 courts « WATW Stories » du chef d'orchestre sont dans la
  médiathèque.
- Appris : une tâche créée par Claude ne garde pas de connecteurs et ne s'édite pas à la main ; une tâche créée par
  Corentin ne peut être lancée ni par Claude ni par une page (« agents can only fire routines they created ») → passage
  horaire. Le formulaire de tâche refuse « Créer » sans déclencheur (pas de mode manuel). Les heures des tâches sont en
  UTC : Corentin vit à Saint-Barth (UTC-4) ; toujours donner et régler les heures en heure SBH.
- Erreur réparée : un rappel « 16 h » programmé en heure de Paris au lieu de Saint-Barth ; reprogrammé à 16 h SBH.
- Reste : premier passage réel de l'usine à vérifier ; étape 1 (export Facebook, export de la page par François, Mac
  relié) ; outil Vox à adapter au 16:9 et au long format avant les épisodes longs ; fusion des branches (studio-watw et
  jeu) par demande de fusion quand Corentin le voudra.

### 16/12/2026 (soir) · Studio WATW : avatar 3D et voix de Coco
- Avatar 3D de Coco (style film d'animation) : portrait Higgsfield nano_banana_2 avec 4 photos + buste dessiné en
  références (1,5 crédit), puis vidéo parlante vidIQ minimax-h3 10 s (60 crédits). Validé par Corentin.
- Voix : pas besoin d'abonnement ElevenLabs, Higgsfield copie une voix (40 crédits la copie) et la fait parler avec le
  moteur ElevenLabs (text2speech_v2, ≈ 0,75 crédit la phrase) ; `voice_change` double une vidéo (2 crédits / 10 s).
  Deux copies comparées sur une même phrase ; retenue : « Coco 2 » (2 min 50 tirées des 12 enregistrements du hors-série).
- Les 12 blocs du hors-série sont enregistrés par Corentin (≈ 11 min 15 de voix), rangés dans studio-watw.
- Erreurs réparées : prix de la copie de voix annoncé « quelques crédits » au lieu de 40 (à l'avenir : vérifier dans
  `transactions` après un premier achat d'un type nouveau et le dire) ; compté 13 blocs au lieu de 12 ; la page de
  dépôt refusait l'audio (accept limité aux images/vidéos), corrigée.
- Leçon : l'envoi de fichiers dans la discussion peut expirer ; la page de dépôt (32 Mo) est la voie de secours.
- Réseau : videogen.vidiq.com ajouté aux sites autorisés (vidéos vidIQ).

### 16/12/2026 (nuit) · Studio WATW : montage complet du hors-série
- Recherche avant illustrations : faits croisés (gouren : serment bras droit plié main levée puis accolade ; schwingen :
  le vainqueur essuie la sciure du dos ; kourach : veste bleue / verte) et photos libres Wikimedia en références
  (`studio-watw/.../references/SOURCES.md`). Corrigé : Europe cadets 2014 = **Samokov** (6-11 mai) ; France cadets libre
  à Nîmes les 23-24 mai 2014.
- Wikimedia limite fort les requêtes (429) : importer les photos chez Higgsfield par `media_import_url`
  (Special:FilePath) plutôt que de les télécharger soi-même ; réutiliser les illustrations déjà faites par leur job_id.
- Filtre de sécurité : un mineur en mawashi seul est refusé (remboursé) ; habiller le personnage.
- L'IA écrit parfois du texte sur les habits (« FRANCE ») : toujours relire chaque image avant usage.
- Voix : Corentin préfère la voix Coco 2 générée (ses enregistrements servent de modèle) ; prix réel ≈ 0,15 crédit par
  tranche d'environ 70 caractères (hors-série complet ≈ 31 crédits). Mots étrangers écrits « à la française » pour la voix.
- Retours de Corentin (à garder) : voix bien au-dessus de la musique (musique −26 dB, bruitages ≈ −22 dB) ; pas de cercle
  rouge qui n'entoure rien ; préférer une illustration parlante à un schéma ; chaque image doit montrer ce que dit la voix.
- Outils : `outils/vox-reel/modele-vox-169.html` (16:9, type `schema`, `data-a`), `caler.py` ; côté studio-watw,
  `montage/outils/construire.py` + `chapitres.py` fabriquent plan et son d'un chapitre à partir de repères (ligne, pause).

### 17/12/2026 (nuit) · Studio WATW : hors-série v2 en un seul film
- Fait : voix 100 % Coco 2 (lignes réécrites sans doute exprimé), avatar au début, après l'intro et à la fin (Intone,
  91 crédits), 49 nouvelles illustrations faites dans des décors cohérents par pays (photos Facebook relevées par la
  session JARVIS locale = références de dessin seulement), 12 clips animés, vols sur la carte entre les pays.
- Erreur et réparation : le modèle Vox gardait tous les plans affichés (juste transparents). Au-delà de ~80 plans la
  mémoire graphique du navigateur sature et l'écran devient vide. Réparé : `display:none` hors du temps du plan, et
  `rendu.cjs` / `images.cjs` attendent le décodage des images visibles. À savoir pour tout long film Vox.
- Vigilance mineurs : un extrait animé de la bande-annonce (sd_neige) finit en gros plan sur le postérieur d'une jeune
  lutteuse ; associé à la phrase « on s'est pelé les miches », c'était inacceptable → remplacé. Regarder les clips
  animés jusqu'à leur dernière image, pas seulement la première.
- Rendu long : par morceaux de 60 s (images → segment mp4 → images effacées) pour ménager le disque.
- Fusion de main : le journal contient lui-même le texte « <<<<<<< » dans une entrée, donc chercher les marques de
  conflit ligne par ligne (`grep -n '^<<<<<<<'`) et ne jamais enchaîner `git add` après un script de réparation qui a pu
  échouer (`&&`, pas `;`). Une fusion a été enregistrée avec les marques, réparée avant l'envoi.

### 17/12/2026 (nuit, suite) · Studio WATW : nouvelle voix du narrateur
- Décision de Corentin : la voix clonée Coco 2 change de timbre d'une ligne à l'autre (« on entend 3 ou 4 personnes »).
  Le récit est désormais lu par une voix française native stable (**Guillaume**, vidIQ / ElevenLabs) ; la voix de
  Corentin ne sert plus qu'à son avatar. Une autre voix ne dit pas « je » à sa place : le narrateur raconte (« Coco »,
  « il », « l'équipe »), seul l'avatar dit « je ».
- Méthode : faire lire **un même extrait du script** à la voix candidate (14 crédits vidIQ) avant tout, puis toute la
  narration en `scriptLines` (un fichier par ligne, 50 lignes au plus par appel, 14 crédits par tranche de 1 000 signes).
- Leçon : mesurer le volume de chaque source de voix (avatar −25 LUFS contre narration −16 : 10 dB d'écart passés
  inaperçus dans la première v2). Les répliques de l'avatar sont maintenant ramenées à −16 LUFS avant le mixage.
- Les repères de pause (pN) dépendent de la voix : les recaler sur le texte (mot qui suit la pause) puis sur le silence
  le plus proche, et contrôler la planche (outil `pauses_narrateur.py` côté studio-watw).

### 17/12/2026 (nuit, fin) · Studio WATW : hors-série prêt sur YouTube, en privé
- Envoyé en privé sur la chaîne (lien dans l'app Studio, Médias → montage v2) : titre « 9 luttes traditionnelles autour du
  monde en 10 minutes », 12 chapitres, mention IA dans la description, miniature 1 ; miniatures 2 et 3 à tester
  (« Tester et comparer », sur ordinateur). Décision de Corentin : rendu public le jour de l'épisode 1, car la fin dit
  « l'épisode 1 est juste là ».
- Points fragiles : vidIQ ne coche pas la case YouTube « contenu modifié ou synthétique » (à faire à la main avant de
  rendre public) ; son adresse d'envoi d'images est bloquée depuis le conteneur (passer par un lien public Higgsfield).
- Leçon : vérifier qu'une promesse du film (« il est juste là ») est vraie le jour de la sortie, et que le titre dit la
  vraie durée (« 15 min » prévu, film de 9 min 32).

### 17/12/2026 (matin) · Studio WATW : modèles « court » et « carrousel »
- Le modèle Vox 16:9 fait aussi le 9:16 (`format: 'vertical'`), sans changer le hors-série (vérifié au pixel près ;
  seul un décalage de moins d'un pixel sur la carte). Option `glisse` (panoramique dans l'image).
- Côté studio-watw : `modeles/court/court.py` (recette JSON → court vertical avec sous-titres automatiques calés sur les
  pauses de la voix) et `modeles/carrousel/` (3 styles : fiche, carnet, planche ; JPEG 1080×1350). Premiers contenus :
  2 courts (sumos, « tomber ») et 3 carrousels, tirés du hors-série, rien de programmé.
- Leçons : en 9:16, garder le bas de l'écran libre (interface des réseaux) ; tampon à fond papier sinon illisible sur
  photo ; titres de 18 signes par ligne au plus ; le script ne donne pas de règle pour la lutte inuite : pas inventée.

### 17/12/2026 (matin, suite) · Studio WATW : corrections de Corentin et présentation de la série
- Corrections : tombé « maintenu au tapis » (le règlement UWW ne chiffre pas la durée ; « 3 secondes » proposé par
  Corentin, remplacé avec son accord par « maintenues au sol ») ; « la danse traditionnelle, au Sénégal » sur le lutteur
  qui danse. Hors-série re-rendu sur ses deux derniers morceaux seulement, renvoyé en privé sur YouTube.
- Vidéo de présentation de la série (50 s, 16:9 + 9:16) : avatar dans 8 décors, 3 passages face caméra Intone.
- Leçons : (1) Higgsfield Intone coûte ~7 crédits/s de vidéo (voix + 2,5 s) et allonge les pauses : passages courts,
  coupes sur les changements de cadrage ; (2) la voix Coco 2 générée d'un bloc a sauté la fin (~400 signes max) :
  vérifier la durée attendue (≈ 15 signes/s) et compter les syllabes ; (3) deux rendus en parallèle ne doivent jamais
  partager un dossier d'images (court.py : un dossier par format).
### 17/12/2026 — Le Tapis Libre, étape 1 : la maquette (discussion « Nouveau mode : combat libre sur le tapis »)

- Corentin a montré la vidéo d'un jeu mobile de lutte libre : on en reprend la façon de jouer (joystick, gestes en boutons, barre
  d'équilibre), jamais le nom, l'écran, les images ni les textes. Ses choix sont dans `plan-combats-3d.md` (lot 5).
- Fait en maquette privée, téléphone à l'horizontale : règles sans affichage (`tapis-libre.ts`), ordinateur à 3 niveaux
  (`tapis-libre-ia.ts`), scène (`scene-tapis-libre.ts`), page (`outils/tapis-libre/`). Rien dans le jeu. Le duel éclair, le Hall et
  l'ancien combat au chrono ne sont pas touchés ; `lutteurs3d.ts` est réutilisé tel quel.
- **Compétence (jouer un seul corps d'un clip à deux)** : chaque lutteur se déplace seul, mais les gardes et les prises sont filmées à
  deux. On prend le corps voulu du clip, on le pose sur le bassin du lutteur, tourné vers l'autre. Une prise qui part : son début
  est joué par l'attaquant seul pendant l'élan, puis la scène à deux reprend au même instant, posée entre les deux (les règles et
  la scène utilisent le même calcul : `placesScene`).
- **Leçon (simuler avant de montrer), encore** : avec les premiers chiffres, un combat durait 1 min 30 ; le joueur qui ne fait que
  des projections gagnait 78 % du temps ; celui qui fuit marquait des points de passivité à l'ordinateur qui lui courait après ;
  celui qui n'attaque jamais faisait jeu égal au niveau 3. Dix joueurs simulés (`tapis-libre-robots.ts`) sont devenus des tests.
- **Leçon (arbitre), encore** : la ceinture arrière filmée finit l'adversaire à plat ventre : 2 points, pas 4. Un test compare les
  points de chaque prise à ce qu'on voit (le dos touche, ou non). Le tour de hanche contré fait tomber le marqueur le premier : pas joué.
- **Leçon (caméra)** : fixe, l'un des deux finit devant l'autre et le cache. Elle tourne doucement autour d'eux pour les garder côte à
  côte, sans jamais changer de côté ; le joystick se lit dans le sens de l'écran.
- **Leçon (téléphone à l'horizontale)** : une page qui exige l'horizontale bloque le joueur si l'application ne tourne pas. Tenu
  debout, tout l'écran est couché d'un quart de tour (taille et rotation posées par la page, doigt recalculé, fenêtres tournées à part).
- Maquette : https://claude.ai/artifact/BqJsbDmLo5aBAstSDc2cw3.
- **Point fragile** : le retournement et le relevé au sol n'ont pas de mouvement filmé (les deux corps roulent ensemble). À tourner.
- **À décider par Corentin après l'essai iPhone** : l'arraché (celui qui lance touche le tapis du dos avant l'autre : 4 points
  aujourd'hui, comme en lutte libre) ; la vitesse, la lisibilité des attaques, la taille des boutons.

### 17/12/2026 — Le Tapis Libre, version 2 (discussion « Nouveau mode : combat libre sur le tapis »)

- Essai de Corentin sur iPhone : on se déplace et les boutons répondent, mais « je me fais contrer ou bloquer à chaque fois » et le sol
  n'était pas compris. Ses demandes et ses choix sont dans `plan-combats-3d.md` (lot 5) ; les règles dans le CAHIER (« Tapis Libre »).
- **Erreur (réglage)** : une double jambe ne passait qu'une fois sur quatre sur un adversaire en équilibre, et rien à l'écran ne disait
  qu'il fallait préparer. Les robots gagnaient parce qu'ils « savaient » ; un joueur qui découvre, non. **Réparation** : un robot
  « débutant » et un robot « suit les conseils » sont devenus des tests (le débutant doit gagner au moins 3 fois sur 4 au niveau 1),
  et l'écran dit quoi faire (voyants, bouton conseillé, phrase d'une ligne, adversaire qui brille).
- **Leçon (interface)** : sept boutons et deux défenses à choisir en une demi-seconde, c'est trop pour une première partie. Trois
  boutons dont le geste dépend de la distance, une défense automatique, et le même jeu en dessous : la profondeur reste (préparer,
  enchaîner tirade de bras et ceinture arrière, gérer l'équilibre), la prise en main devient simple. La défense à la main est un réglage.
- **Leçon (sol)** : deux boutons et une règle de moment cachée, personne ne comprend. Une jauge, un curseur, une zone dorée, un bouton.
- **Leçon (jamais de téléportation)** : toute remise en place se joue (se relever, marcher, signe de l'arbitre), chrono arrêté. Un
  test mesure qu'aucun lutteur ne saute d'une image à l'autre pendant un replacement.
- **Compétence** : la marche des personnages du monde (`animations.ts`, `animateurDe`) sert aussi aux lutteurs et à l'arbitre ; on la
  lance pendant la marche et on l'arrête pour rendre la main aux poses de lutte.
- **Compétence** : les atouts (attaque, défense) d'un lutteur multiplient ses chances ; aujourd'hui le niveau de l'ordinateur, demain
  la carte. L'ordinateur joue avec les mêmes boutons et la même défense que le joueur.
- **Reste** : le premier combat guidé, quand Corentin aura validé ces commandes ; puis le Folkstyle.

### 17/12/2026 — Le Tapis Libre, version 3 : le haut de l'écran (discussion « Nouveau mode : combat libre sur le tapis »)

- Corentin valide la version 2 (« C'est très bien ! ») et demande de dégager la vue du tapis : la plaque du score au centre cachait le
  combat. Fait : une **licence** par lutteur dans chaque coin (portrait, nom, endurance), son score accroché à côté, le chrono seul
  au centre (avec la pause et l'état de la manche, sans « 10 points d'écart »), les **actions sous la licence** de celui qui les fait
  (prise, points, « Raté », « Bloque ! »), les **infos du combat au milieu de l'écran**, un peu transparentes.
- **Leçon (écran de combat)** : ce qui se lit d'un coup d'œil va dans les coins ; le milieu appartient aux lutteurs. Une info a une
  place selon de qui elle parle (un lutteur : son coin ; le combat : le centre).
- Les portraits existent déjà pour les deux modèles 3D (`public/ui/joueur-lutteur-sport.webp`, `public/createurs/rival/visage.webp`).

### 17/12/2026 — Le Tapis Libre, version 4 : la défense pendant l'assaut et l'entraînement (discussion « Nouveau mode : combat libre sur le tapis »)

- Demande de Corentin : les boutons Sprawl et Bloquer ne s'affichent que pendant un assaut de l'adversaire, feinte comprise ; si l'on
  sprawle sur une feinte, l'autre peut passer dans le dos. Fait (`dos` dans les règles : la projection devient la ceinture arrière).
  En échange, celui qui défend à la main ne mord plus « tout seul » à une feinte.
- Le **premier combat guidé** est fait : dix étapes avec Cocoach, le partenaire attend, les gestes du joueur passent à coup sûr.
  Les étapes et ce qui les valide sont des règles sans affichage (`tapis-libre-guide.ts`) : un test fait jouer un joueur qui suit la
  bulle jusqu'au bout, un autre vérifie qu'un retournement raté ne bloque pas l'entraînement.
- **Leçon (tutoriel)** : la bulle ne va pas sur les lutteurs. En bas au centre, entre le joystick et les boutons, elle ne cache rien ;
  elle monte seulement quand la jauge du sol prend sa place.
- **Leçon (test du tutoriel)** : le premier joueur simulé avançait « vers la droite » ; après un replacement les places étaient
  inversées et il sortait du tapis. Se déplacer se dit toujours « vers l'autre », jamais « vers un côté de l'écran ».
- **Reste** : l'essai de Corentin, sa décision sur l'arraché, les vidéos du sol, puis le Folkstyle.

### 17/12/2026 — Le Tapis Libre, version 5 : les effets d'une prise réussie (discussion « Nouveau mode : combat libre sur le tapis »)

- Corentin : « presque parfait » ; il veut des effets plus surprenants et plus travaillés quand une prise passe, d'après ce qui se fait
  de mieux. Recherche : l'arrêt sur image à l'impact des jeux de combat (plus long pour un coup fort, les deux figés), les giclées de
  peinture aux couleurs de l'attaquant de Street Fighter 6 (seulement quand ça réussit), le ralenti de cinéma d'UFC 5. Trois idées
  proposées en QCM, les trois retenues, dosage gradué : l'arrêt doré, l'éclaboussure, le coup de projecteur.
- **Compétence (arrêt sur image)** : la page n'avance plus le combat pendant l'arrêt, mais la scène continue de dessiner : les corps
  restent figés (ils se lisent dans l'état du combat), les effets vivent (ils ont leur propre horloge).
- **Leçon (dosage)** : le même grand effet partout s'use en trois prises. La force des effets est une règle (`niveauEffet`, testée),
  ses chiffres sont dans `REGLES.combat3d.tapisLibre.effets` : on règle sans toucher au code.
- **À faire un jour** : le son (un coup sourd à l'arrêt, une montée pour le projecteur) ; il pèse autant que l'image dans la sensation.

### 17/12/2026 — Le Tapis Libre, version 6 : sans rayons de lumière

- Corentin garde tous les effets de la version 5 sauf les rayons de lumière : la colonne autour du lutteur et le faisceau du
  projecteur sont retirés. Seul l'avatar du lutteur s'illumine (or, rouge, bleu). **Leçon** : un effet qui entoure le lutteur le
  cache ; ce qui doit briller, c'est lui.

### 17/12/2026 — Le Tapis Libre, version 7 : le Folkstyle (discussion « Nouveau mode : combat libre sur le tapis »)

- Le Folkstyle est jouable dans la maquette (choix sur l'accueil), avec les choix de Corentin (voir `plan-combats-3d.md`). Les mêmes
  trois boutons et la même jauge : seules les règles changent, dans le même moteur (`mode`), et la lutte libre reste telle quelle
  (ses tests n'ont pas bougé).
- **Compétence (deux règlements, un moteur)** : ce qui diffère est rangé à part (les points, le sol, la fin de période, la sortie) ;
  le reste est commun. Une période peut maintenant commencer au sol, et un replacement finir au sol.
- **Erreur (simulation)** : au sol, les joueurs simulés touchaient « à l'entrée du curseur dans la zone » ; avec un pas de simulation
  long, le toucher tombait au milieu de la zone, donc dans le cœur : douze renversements par combat, des scores de 30 à 25.
  **Réparation** : ils visent ce qu'ils veulent d'après la place du curseur au pas suivant (`viseSol`), quelle que soit la longueur
  du pas. **Leçon** : un joueur simulé ne doit pas dépendre du pas de la simulation ; sinon on règle le jeu pour un défaut de l'outil.
- **Point fragile** : les scores du Folkstyle restent hauts (autour de 20 à 18 dans un combat serré) : il se passe quelque chose toutes
  les 15 secondes. À régler avec Corentin après son essai (zones du sol, points). Attaquer les jambes sans réfléchir gagne encore
  environ 1 fois sur 2 au niveau 2.
- **Provisoire** : la position de l'arbitre et la bascule de la mise en danger n'ont pas de vidéo (fin de la ceinture arrière, corps
  qui tournent ensemble). À tourner avec le retournement et le relevé.

### 17/12/2026 — Le Tapis Libre rejoint main (version 0.131.1)

- Corentin valide la version 7 (« C'est parfait ») et demande la fusion, pour l'intégrer depuis la discussion du Nexus. Rien ne change
  pour les joueurs : les règles, la scène et la maquette sont dans le dépôt, sans porte dans le jeu.
- Fusion de main avant la demande : trois conflits, tous dans des documents où deux discussions ajoutaient à la même place (cahier,
  guide de style, journal). Les deux textes sont gardés. Aucun conflit dans le code.
- **Pour la discussion du Nexus** : tout part de `src/moteur/tapis-libre.ts` (règles, `tapisNeuf({ mode })`, `avancer`),
  `tapis-libre-ia.ts` (ordinateur), `tapis-libre-guide.ts` (entraînement), `src/monde/scene-tapis-libre.ts` (`lancerTapisLibre`) ;
  la page de la maquette (`outils/tapis-libre/main.ts`, `style.css`, `index.html`) montre comment les relier à un écran.
  L'écran se joue à l'horizontale ; tenu debout, la page se couche d'un quart de tour (`orienter`).

### 17/12/2026 (midi) · Studio WATW : onglet « Formats » dans l'app
- Nouvel onglet entre Médiathèque et Malle : les 2 courts, la présentation de la série (9:16 et 16:9) et les 3 carrousels,
  à regarder, valider (« Je valide », « À refaire » avec note obligatoire, « Marquer publié ») et enregistrer sur
  l'iPhone (lien qui ouvre le fichier seul, puis Partager → Enregistrer). Légendes à copier, mention IA rappelée.
  « Aujourd'hui » signale les formats à valider. Données : `formats/<id>` ; mode d'emploi dans `app/LISEZ-MOI.md`
  (studio-watw).
- Leçons : (1) dans une fenêtre qui défile en colonne, un bloc qui défile à l'horizontale (carrousel) s'écrase à une
  hauteur nulle sans `flex:none` : à vérifier en capture, pas seulement au code ; (2) un message affiché derrière une
  fenêtre ouverte est invisible : l'afficher dans la fenêtre ; (3) 6 onglets tiennent sur un iPhone de 375 px en 10,5 px.
- Rappel : main fusionné dans la branche (Le Tapis Libre), tests relancés : 2585 réussis, 0 échec.

### 17/12/2026 (après-midi) · Studio WATW : le carnet de bord et les planches retrouvés par le père de Corentin
- Reçus : le carnet de bord de Corentin tapé jour par jour (Europe 22/04-12/05/2014, Tachkent 09/2014, Tokyo 12/2014,
  Canada-USA 03/2015, Dakar 10/2015) et 10 planches-photos (une par voyage, de 2014 à Brest 2016). Rangés en référence
  privée dans studio-watw (`malle/sources-pere/`), jamais publiés tels quels.
- Faits : `malle/CHRONOLOGIE.md` (dates croisées, qui était là) ; 37 fiches « carnet » dans la Malle de l'app (lues par
  deux agents Sonnet, relues : aucun prénom, rien d'ajouté) ; la fiche Malle montre une citation exacte du carnet, que
  Corentin valide une par une (« Je valide » / « Pas celle-là »).
- Réglé : Bakou = bac de français ; lutte inuite et « Rocky Balboa » écrits sur les planches ; jeunes sumos avec les
  filles confirmés. Corentin est passé à Lausanne le 24/04/2014 (la règle « jamais en Suisse » vise le Schwingen 2015).
  À trancher : le coude (cassé en février d'après le carnet), l'argent en Ouzbékistan, le 26e pays (25 trouvés).
- Leçons : (1) un agent a ajouté « ma ville » (Nice) qui n'est pas dans le carnet : relire chaque fiche contre la source,
  même avec la consigne « rien d'inventé » ; (2) un nom de fichier peut mentir (« 15 » pour 2014) : se fier au document ;
  (3) la fiche Malle affichait déjà « À vérifier » : capture d'écran avant d'ajouter un champ.

### 17/12/2026 — Nexus : les nouveaux modes branchés (discussion « Carte du mode Online »)
- Stand « Dojo de Malik » (à la place du socle réservé sud-ouest) : le duel éclair contre Malik, mêmes gains (25 pièces, 5 par jour) ;
  s'il a assez lutté, une petite fenêtre le dit. Cercle de Poussière, « Ordinateur » : la lutte de plage contre un des trois
  personnages du sable, tiré au sort (hasard du jeu). Le stand Tapis Libre lance le vrai Tapis Libre (lutte libre ou Folkstyle),
  réservé à l'administrateur et à l'aperçu (`reserve` dans la config) tant que Corentin ne l'ouvre pas.
- **Pour la discussion Tapis Libre** : l'écran et sa logique ont quitté la maquette pour `src/page/tapis-libre/` (`gabarit.ts`,
  `jeu.ts` : `demarrerTapisLibre(page, { scene, mode, quitter })`, `tapis-libre.css` rangé sous `.tl`). `outils/tapis-libre/main.ts`
  ne fait plus que poser l'écran et lancer ; `style.css` n'y garde que la page. Toute modification de l'écran se fait désormais dans
  `src/page/tapis-libre/` : la maquette et le jeu suivent ensemble. Le jeu charge la scène par le module 3D (`scene.ts` réexporte
  `lancerTapisLibre`).
- À faire : les illustrations des stands Dojo et Tapis Libre (page Pièces à joindre, 2 nouvelles fiches) ; « Retour au club » reste
  écrit sur le bouton du duel de Malik quand on vient du Nexus (fichier de la discussion des combats 3D).
- Suite (Corentin) : le Tapis Libre est ouvert à tous les joueurs ; l'illustration du stand Dojo est intégrée (public/ui/nexus/stand-dojo.webp).
  Celle du Tapis Libre viendra de Corentin (fiche sur la page Pièces à joindre).

### 17/12/2026 — Nexus : Darius, les coachs en ligne, les robots (discussion « Carte du mode Online »)
- Darius accueille le joueur à sa première arrivée (`nexusAccueil` dans la sauvegarde) et propose une visite en 6 arrêts ; il reste
  près du socle pour la refaire. Cinq coachs en ligne (avatars de joueur, pseudos) se promènent sur la place : Tapis Libre (libre,
  Folkstyle), duel éclair (plage, olympique), combat de cartes ; la première victoire du jour contre chacun rapporte 10 pièces
  (`nexusPrimes`). Deux mannequins par tapis enchaînent les prises en boucle (vraies animations des combats 3D).
- Le Tapis Libre accepte un adversaire choisi (`nom`, `niveau`, `fin` dans `demarrerTapisLibre`) : modèle 3D, licence, prime.
- Les modèles des personnages du Nexus sont rangés avec eux (`modelePrevu` les lit dans REGLES.hall.online.nexus).
- Retours de Corentin (même jour) : les coachs n'apparaissaient pas (le dessin du Nexus ne posait pas ses personnages : seule leur
  étiquette s'affichait ; corrigé dans `construireNexus`, comme sur les îles). Darius parle maintenant dans sa bulle, au-dessus de sa
  tête, et vient se placer devant le joueur à chaque arrêt (`amener` dans la scène) ; ses boutons sont une petite barre en bas.
- Appris : un nouveau décor (`decor: 'nexus'`) doit dessiner lui-même ses personnages ; vérifier en 3D qu'un personnage ajouté a
  bien son corps, pas seulement son étiquette.
- Visite de Darius : les autres boutons sont cachés pendant la visite (rien ne couvre sa bulle) et reviennent à la fin (classes
  `monde-visite` et `nexus-visite`, nexus.css).
- Visite de Darius : sa bulle passe sous lui, à hauteur de la taille, la pointe vers le haut, texte en 14 px (`dire(…, dessous)`) :
  le centre et le haut de l'écran restent libres pour voir ce qu'il montre.
### 17/12/2026 — Fusion : tri et filtres (signalement de Mathis)

- Mathis (Android, 10/12) n'arrivait pas à classer ses cartes dans la Fusion. **Constat** : il y a deux écrans Fusion, l'ancienne
  page (`#fusion`, ouverte par les quêtes et l'histoire) et la Forge du monde (présentoir « fusion ») ; aucun n'avait de filtre.
- Choix de Corentin (QCM) : filtres sur **les deux** écrans ; rareté actuelle, série, recherche par nom ; **« Tout fusionner »
  ne fusionne que les cartes filtrées** (et le dit) ; la Forge montre aussi les cartes **New York** (oubliées).
- Logique sans affichage : `src/page/fusion-filtres.ts` (tests `tests/fusion-filtres.test.ts`). L'ordre et les noms des séries
  des filtres vivent maintenant dans `src/page/series.ts` (`SERIES_ORDRE`, `NOM_SERIE_FILTRE`), partagés avec Ma collection et
  Mon équipe. Le présentoir sait afficher un champ de recherche (`recherche`, `chercher`) et rester ouvert quand les filtres ne
  laissent rien (`videFiltres`). Guide de style : le champ de recherche (§ 5).
- **Erreur réparée** : dans la Forge, la recherche se validait deux fois (en redessinant, le champ retiré perdait le focus et
  relançait « change ») : « Oups, un problème ». **Leçon** : un champ qui redessine sa fenêtre ne doit réagir qu'une fois.
- **Leçon (petit écran)** : sur iPhone (390 × 664), deux rangées de filtres + la recherche écrasaient les rangées et cachaient le bas
  de la carte : rangées en `flex: none`, carte qui rétrécit avec la hauteur de l'écran. Vérifier aussi 664 px de haut, pas
  seulement la largeur.
- Aperçu à essayer : https://claude.ai/artifact/Lst7vHXjXMSnx4UkFYYdi5 (partie fictive avec des cartes de chaque série).
- **Clôture (22/12/2026)** : fusionné sur main (demande n° 272, version 0.133.1, après fusion de main : conflit de version avec
  la 0.133.0 du Nexus, les deux gardées). Validé par Corentin puis publié pour tous le 17/12 (lancement manuel de « Publier le
  jeu » avec publier=oui, à sa demande, car le bouton de l'application ne marchait pas pour lui) : jeu et serveur OK. Mathis a
  reçu sa réponse. Discussion « Fusion : tri et filtres » terminée et archivée ; rien en attente.
- **Pour les autres discussions** : les filtres de la Fusion passent par `src/page/fusion-filtres.ts` (ne pas les recopier) ; le
  présentoir du monde accepte `recherche` / `chercher` / `videFiltres` (`src/page/ecrans/monde.ts`) ; l'aperçu offre
  `window.__presentoir(cle)` pour ouvrir un présentoir dans les essais. Reste possible (non demandé) : les deux écrans Fusion
  ignorent encore les cartes Marques et Grand Champion.
- Séance iPhone (5 min) : Forge → filtre Rare, puis Noël, chercher un nom avec accent sans l'accent, effacer (✕), « Tout
  fusionner » avec un filtre ; l'ancienne page Fusion (Quêtes → « Aller à la Fusion ») : les mêmes filtres.

### 17/12/2026 (fin d'après-midi) · Studio WATW : 25 pays, revue de la saison 1, leçons des conteurs YouTube
- Décision de Corentin : 25 pays (la France comptée une fois) pour tout ce qui vient ; les vidéos déjà faites gardent
  « 26 ». Consignes de l'usine, plan stratégique et chronologie mis à jour (studio-watw).
- Revue des 13 épisodes avec le carnet et les planches, et recherche web sur 13 chaînes de conteurs (2 agents Sonnet) :
  page privée https://claude.ai/artifact/CJcxRixQHRxhj6hVeW6sCu, copie dans `plan/revue-saison1-2026-12-17/`. Rien
  n'est appliqué aux fiches épisodes avant l'accord de Corentin.
- Leçons : (1) depuis le conteneur, la recherche web marche mais beaucoup de pages refusent la lecture directe : les
  agents l'ont dit au lieu d'inventer, garder cette consigne ; (2) aucune chaîne documentaire de lutte olympique
  trouvée : le créneau est libre.
### 17/12/2026 — Tapis Libre : le son, et les dernières décisions

- QCM de Corentin : l'arraché reste à 4 points ; le Folkstyle n'est pas réglé pour l'instant ; les gestes au sol seront filmés (fiche de
  tournage dans `docs/monde-ouvert/plan-combats-3d.md`, lot 5) ; le son = sifflet, impacts et chutes, public, musique selon le réglage.
- **Compétence** : le son d'un mode se branche sans rien inventer. Les règles disent quoi jouer (`src/moteur/tapis-libre-sons.ts`,
  testées), la page appelle `jouer` (`src/page/son.ts`), et la musique vient du chef d'orchestre : il suffit que l'écran porte une classe
  de combat (`.tl.tl-combat`, ajoutée à `COMBAT` dans `src/page/orchestre.ts`) et la retire à la fin. Le réglage « Musique » existait déjà.
- **Point fragile** : le sifflet et le public sont fabriqués par le navigateur (sons d'arcade ajoutés à `son.ts`). De vrais fichiers
  `public/sons/sifflet.mp3` et `foule.mp3` les remplaceront dès qu'ils existent : les ajouter à `REGLES.son.effets` et au test de `son.ts`.
- Fichiers partagés touchés (ajouts seulement) : `src/page/son.ts` (2 sons), `src/page/orchestre.ts` (1 sélecteur), `src/page/tapis-libre/jeu.ts`.
- Séance iPhone (5 min) : Nexus → stand du Tapis Libre → un combat avec le son du téléphone activé : le sifflet au départ et aux sorties,
  le bruit des prises, le public sur une prise à 4 points, la musique ; couper « Musique » dans les réglages et vérifier qu'elle se tait
  mais que les bruitages restent ; gagner un combat pour entendre la fanfare.


### 17/12/2026 — Menu principal « Prime Time » : étapes 0 et 1 (discussion « Menu Prime Time », branche claude/menu-prime-time)
- Étape 0 : guide de style § 10 « Prime Time » (couleurs, Barlow Condensed et Inter rangées dans `src/page/polices/`, menu,
  Pause, petite confirmation, règle « un seul écran à la fois »). Choix de Corentin : Prime Time deviendra à terme le style de
  tout le jeu.
- Étape 1 : le menu `#accueil` (`src/page/ecrans/menu-principal.ts`), à chaque ouverture du jeu, couché d'un quart de tour quand
  le téléphone est debout ; la Pause commune (`src/page/pause.ts` : Reprendre · Réglages · Menu principal, et un lien discret
  vers le lieu d'où l'on vient) branchée sur l'aventure, le Nexus, le Hall, le Tapis Libre, le duel éclair, Malik et la plage ;
  une seule porte vers le menu, `ouvrirMenuPrincipal()`. « Retour » (adresse vide) ramène à la page d'avant (`base` dans
  navigation.ts, règle `src/moteur/menu-principal.ts`, tests `tests/menu-principal.test.ts`). Le bouton « Menus » de l'aventure
  n'ouvre plus l'ancien accueil des cartes par-dessus le monde (le défaut signalé par Corentin).
- L'ancien accueil des cartes reste à `#menu`, sous-page « Modes de cartes » (lien du bandeau), plein écran, jamais sur le monde.
  Tuile Entraînement : le Tapis Libre lancé depuis le menu (« Quitter le tapis » y ramène). « Jouer en ligne » : le Nexus.
- Illustrations provisoires prises dans `public/ui/fonds/` (`REGLES.primeTime.images`) en attendant le lot menu-prime-time.
- Appris : une remise à zéro des boutons écrite `.pt-menu button` écrase les classes des boutons (le bouton orange et le fond des
  tuiles disparaissaient) : l'écrire avec `:where()`. Le plan du menu (`docs/monde-ouvert/plan-menu-principal.md`) n'est pas
  encore sur main (branche monde-ouvert) : on ne le modifie pas d'ici ; son tableau des 7 modes est fait, voir ci-dessus.
- Demande de Corentin (même jour) : le bouton flottant de JARVIS couvrait la tuile Aventure. Sur le menu, il se retire et JARVIS
  prend place dans l'en-tête (gélule visage + « Aide · signaler », pastille du chat). Réparé au passage : les fenêtres du jeu sur
  le menu couché (téléphone debout) étaient coupées : elles se couchent maintenant en entier.
- Pas encore fait : chiffres vraiment vivants de la tuile En ligne (amis connectés : étape 3), le duel contre Malik ne se fige pas
  pendant la Pause (« Reprendre » referme seulement).

### 17/12/2026 — Menu Prime Time, étape 2 : l'écran Aventure et la fin de l'ancien accueil des cartes
- QCM de Corentin : 4 cartes Histoire · Tapis Libre · Lutte de plage (à la place de Malik) · Défi du jour ; bande « Les prises »
  « Bientôt » ; l'ancien accueil des cartes **supprimé**, ses contenus intégrés en Prime Time ; la barre du bas des écrans de
  cartes **supprimée sans remplacement**.
- `#aventure` (`src/page/ecrans/aventure.ts`) : les 4 cartes, la rangée « Modes de cartes » (`modesDeCartes()` dans accueil.ts :
  combat de cartes, quêtes du jour, pass, Hall, puis tous les modes de l'ancienne fenêtre « Tous les modes », verrous et
  pastilles compris), la bande « Les prises ». Tapis Libre et plage y ramènent (`revenirAventure`, `sortie` du duel du monde).
- `#menu` mène à l'écran Aventure ; une adresse inconnue ramène à la page d'avant. Les messages de l'ancien bandeau (combat entre
  amis à reprendre, progression non chargée, cadeau du jour, récompenses, installer, compte) passent en tête du bandeau « En direct »
  du menu ; ses tâches automatiques (mise à jour, saison, club…) sont lancées par le menu ; les annonces (Noël, communauté…)
  s'ouvrent sur le menu (`#accueil` ajouté à leurs listes d'adresses).
- Appris : un nouveau joueur qui touche « Carrière » part directement dans le combat d'initiation (normal) : pour un robot,
  prendre un écran sans combat (Quêtes).
- À surveiller : la quête « Récompense du jour » dit encore « à récupérer sur l'accueil » (c'est maintenant le bandeau du menu).

### 17/12/2026 — Menu Prime Time, étape 3 : l'écran En ligne
- QCM de Corentin : « Jouer en ligne » mène à l'écran En ligne (le Nexus devient une carte) ; une 5e carte « À regarder »
  annoncée « Bientôt ».
- `#enligne` (`src/page/ecrans/en-ligne.ts`) : Combat classé (recherche directe), Duel éclair (« Quitter » ramène ici), Nexus WBC,
  Entre amis, À regarder (fermée) ; rangée « Aussi en ligne » (D1, Pôle, Tournoi de Noël s'il est affiché, amis, joueurs en
  ligne) ; bande Classements.
- Chiffres vivants (`src/page/en-ligne-chiffres.ts`, règles dans `src/moteur/menu-principal.ts`) : joueurs visibles en ligne
  et amis connectés (moins de `REGLES.presence.actifMin` minutes), relus au plus toutes les `REGLES.primeTime.enLigne.relireS`
  secondes ; rien dans l'aperçu ni sans réseau. Le nombre de joueurs « en recherche » en classé n'existe pas : pas inventé.
- Piège : `display: flex` dans une classe l'emporte sur l'attribut `hidden` : ajouter `[hidden] { display: none }`.

### 18/12/2026 — Menu Prime Time, étape 4 : le premier lancement
- QCM de Corentin : le Tapis Libre d'abord (le combat de cartes guidé de Darius et la carte Personnage viennent plus tard, avec
  le premier écran de cartes) ; la réponse règle le niveau de l'ordinateur et la longueur des explications ; récompense : un
  booster et 50 pièces.
- Après le pseudo : `#premier` (`src/page/ecrans/premier-lancement.ts`) → la question (6 réponses, `REGLES.primeTime.premier`)
  → le Tapis Libre guidé tout de suite (`guideDirect` dans `demarrerTapisLibre` : phrases courtes `court` des étapes, « Passer
  l'étape » avec `sauterEtape`, « Passer le tuto ») → la fin (récompense une seule fois, rappel des commandes) → « On lutte ! » :
  le menu. Sauvegarde : `experienceLutte`, `premierEntrainement`. La réponse se change dans Réglages (`#experience`).
- Le Tapis Libre propose d'abord le niveau de la réponse (sauf contre un coach choisi). Les écrans Prime Time passent désormais
  avant la création de la carte Personnage dans `route()`.
- Pas fait : le niveau des duels (plage, Malik) ne suit pas la réponse : chaque adversaire garde le sien.

### 18/12/2026 — Menu Prime Time, étape 5 : la boutique
- QCM de Corentin : couchée ; tout refaire ; les skins montrés « à gagner ».
- `#boutique` (`src/page/ecrans/boutique.ts`) : 9 onglets, « À la une » (offre du jour, boosters rare et épique, pièces, skins),
  les rayons d'avant repeints en Prime Time, « À gagner » lu dans `REGLES.equipements.objets[].skins`.
- Les rayons et tous les achats sont sortis de `ecranSocialOuBoutique` (club.ts) : `blocBoosters`, `blocBuffs`, `blocPieces`,
  `blocChampions`, `blocMercato` et un seul `brancherBoutique(racine, refaire)` ; l'écran Social ne garde que le social.
- Pièges : `visuelPaquet` renvoie du HTML qui commence par un saut de ligne (tester `trim().startsWith('<')`) ; le `.ruban`
  d'avant se découpe avec `clip-path` (le neutraliser sous un autre style) ; un robot qui donne des pièces doit le faire
  après la création de la carte Personnage, puis recharger.
- Vérifié au robot : achat d'un booster rare (2000 → 1975 pièces, la révélation s'ouvre).

### 18/12/2026 — Menu Prime Time : les illustrations du lot branchées
- QCM de Corentin : placer tout de suite les images déjà livrées, dans une nouvelle demande de fusion après la n° 275.
- 15 images reçues de la discussion JARVIS · Synchronisation (branche `generations-chrome`, `generations/menu-prime-time/`),
  empreintes md5 vérifiées, converties en .webp dans `public/ui/prime-time/` (moins de 1 Mo en tout).
- Placées : le fond du menu, les 5 tuiles (sauf Entraînement, pas dans le lot), Histoire, Tapis Libre et Défi du jour (Aventure),
  Classé et Entre amis (En ligne), les bandes Les prises, Modes de cartes et Classements.
- Choix provisoires : `carte-duel` (prévue pour le duel contre Malik, remplacé par la plage) a servi au Duel éclair en attendant
  `carte-duel-ligne` ; la Lutte de plage garde son fond de plage. En décembre, la tuile Événements garde le marché de Noël
  (consigne du lot), par `imageTuile` (src/moteur/menu-principal.ts).
- Restent à placer à leur arrivée : carte-duel-ligne, carte-nexus, carte-direct, banniere-boutique, premier-lancement,
  premier-match.
- Complément (même jour) : carte-duel-ligne, carte-nexus et carte-direct arrivées et placées (Duel éclair, Nexus WBC,
  À regarder) ; l'écran En ligne est entièrement illustré. `carte-duel` (duel contre Malik) n'a plus de place : non gardée
  dans le jeu. Reste le groupe 4 (banniere-boutique, premier-lancement, premier-match).

### 18/12/2026 — Menu Prime Time : le lot d'illustrations est complet (groupe 4)
- banniere-boutique, premier-lancement et premier-match reçues (md5 conformes) et placées : une bannière en tête de
  « À la une » (cachée quand le Marché de Noël est ouvert, par CSS : `.pt-bt-banniere:not(:empty) + .pt-bt-une`), Darius
  derrière la question du premier lancement, Cocoach derrière l’écran de fin. 20 des 21 images du lot sont dans le jeu
  (`carte-duel` n’a plus de place).
- Piège : un bloc dans une colonne flexible qui défile se fait écraser (`flex-shrink`) et son haut est coupé par
  `overflow: hidden` : lui donner `flex: none`.
- Erreur et réparation (même jour, signalé par Corentin sur son nouveau téléphone) : avec le menu Prime Time, le bouton
  « Tableau de bord » de l'ancien accueil avait disparu ; il ne restait qu'au bout de la rangée « Modes de cartes » de
  l'écran Aventure, introuvable. Réparé : gélule « Admin » dans l'en-tête du menu (choix de Corentin). **Leçon** : quand on
  remplace un écran, lister tout ce qu'il affichait, y compris ce qui n'apparaît que pour l'administrateur.
- Constaté au passage : la version de test ne s'ouvre que dans le navigateur où la version normale a déjà reconnu le
  compte administrateur (mémoire du téléphone propre à chaque navigateur) ; un lien ouvert depuis une autre app (Claude,
  Chrome au lieu de Safari) montre « Version de test réservée ». Le compte de Corentin est bien reconnu (« Créditer un joueur »).

### 18/12/2026 — Menu Prime Time : premiers retours iPhone de Corentin
- Coupure en portrait (menu couché, jeu installé) : les marges de l'encoche restaient « en haut » du contenu, qui est
  tourné ; l'heure et la batterie mangeaient le bord gauche du menu. Réparé : variables `--pt-sa-…` qui tournent avec
  l'écran couché (`prime-time.css`). **Leçon** : un contenu tourné de 90° doit tourner aussi ses marges de sécurité ; le
  robot ne simule pas l'encoche, il faut forcer les variables pour le voir.
- Une page web ne peut pas bloquer la rotation de l'iPhone : le verrou de rotation de l'iPhone le fait (Centre de contrôle).
- Niveau des duels 3D selon la réponse du premier lancement (`niveauDuel3d`, `niveauTapisLibre`) : prise en main douce
  pour tous (Corentin : « il leur faut une prise en main avant de prendre du plaisir ») ; compteur `duels3d` dans la sauvegarde.
- Règle de Corentin : Or & Émail seulement pendant le mode histoire, Prime Time partout ailleurs, le Nexus garde son style.
  Plan pour une nouvelle discussion : `docs/studio/PLAN-PRIME-TIME-PARTOUT.md` (ordre : boosters et récompenses, fenêtres
  communes, puis tous les écrans).

### 18/12/2026 · Studio WATW : correction, Corentin était en Suisse et à Brest
- Erreur du 17/12 : la Suisse (Schwingen, août 2015) et Brest (avril 2016) notés « sans Corentin » dans la chronologie,
  la revue de la saison 1 et deux idées de courts « pendant ce temps ». Corentin y était. Corrigé partout (chronologie,
  page de revue, fiches de l'app, plan stratégique, règle du script du hors-série). Les vidéos déjà faites ne disaient
  rien de faux (elles ne le montraient simplement pas là-bas).
- Cause : une ancienne consigne « Corentin absent ou à confirmer » et l'absence de pages dans le carnet ont été prises
  pour une preuve ; la planche Suisse disait pourtant « nous nous essayons à ce style de lutte ».
- Leçon : un « à confirmer » reste une question pour Corentin (QCM), jamais un fait ; l'absence d'une source ne prouve
  pas l'absence d'une personne.
- Aussi : Corentin a changé de téléphone. Sur iPhone, l'app Studio ne s'ouvre pas dans Chrome (« Ce navigateur n'est pas
  pris en charge ») : passer par l'app Claude ou Safari, avec le compte « Continuer avec Apple » qui possède le Studio.
### 18/12/2026 — Prime Time partout, étape C : boosters et récompenses
- QCM de Corentin : médailles avec les pièces ; styles, cadres, badges, buffs, fragments et pass dans « objets » ; le même
  résumé après toute ouverture (boîte, boutique, fin de combat).
- L'ouverture (`revelerPaquet`) garde le sachet et l'animation, habillée en Prime Time (`.pt-revelation`) et couchée par
  elle-même (`coucherCalque`, fin.ts), même posée sur un écran pas encore repris. Dans le monde (`body.dans-monde`), elle
  garde Or & Émail (règle de Corentin : Or & Émail pendant le mode histoire).
- `#recompenses` refait en écran Prime Time couché ; « Tout ouvrir » enchaîne toutes les récompenses
  (`ouvrirRecompensesALaSuite(fin, true)`, « Récompense 2/5 »), puis un seul résumé en 3 colonnes (`resumePrimeTime`, règle
  `src/moteur/resume-gains.ts` et ses tests). Le monde garde son résumé par récompense.
- Pièges : `or-email.css` habille aussi `.revelation` (rayons dorés en `::before`, gélules de l'en-tête) : il faut le
  neutraliser sous `.pt-revelation` avec un sélecteur aussi précis (prime-time.css est chargé après). Dans `revelerPaquet`,
  une variable `rang` existe déjà (le rang de la carte) : ne pas la masquer.
- Robot : pour injecter une sauvegarde, fermer la page d'abord (elle sauvegarde en partant), puis écrire dans
  `addInitScript` d'une nouvelle page, une seule fois (`sessionStorage`). Les photos d'un écran couché se lisent tournées.
- Pas repris : la bannière d'un événement cadeau en tête de la boîte ; l'écran de fin de combat autour du sachet fermé (étape D).

### 18/12/2026 — Mon lutteur, étape 1 : l'écran (branche claude/mon-lutteur, partie de claude/prime-time-recompenses)
- Corentin veut refaire la création du lutteur comme un jeu complet : avatar à personnaliser, tenues et célébrations à
  débloquer par niveaux et quêtes, profil. Maquette validée : https://claude.ai/artifact/WGTdrdyhMPrLHbx7nUnYMf (5 étapes :
  écran, apparence, célébrations, piste des déblocages, profil).
- Étape 1 : `#lutteur` (`src/page/ecrans/lutteur.ts`, règles `src/moteur/casier.ts`, textes `REGLES.primeTime.lutteur`), ouvert par
  le rond du coach du menu (il menait à `#profil`, qui reste joignable par « Mon compte »). On y range l'existant : personnage
  lutteur/lutteuse, tenues (aventure, sport, beach), skins des personnes réelles, carte Personnage. Les 3 gestes de victoire du
  Tapis Libre (`victoire-poings`, `-bras`, `-appel`) sont montrés comme célébrations ; leur choix viendra à l'étape 3.
- Images : lot `outils/pieces-a-joindre/lots/mon-lutteur.json` (10 images), généré par la session locale du Mac (déjà reçu
  par JARVIS · Synchronisation avant ma demande), md5 vérifiés, convertis en .webp dans `public/ui/prime-time/`.
  **Leçon** : écrire à une session du Mac depuis le cloud demande l'accord de Corentin (carte de confiance), une seule fois.
- Piège : hors du monde, la scène 3D n'est pas lancée, donc `contexteSkins()` ne connaît aucun modèle et ne propose aucun
  skin. `src/page/noms-modeles.ts` liste les modèles rangés sans charger la 3D.
- Pas fait : le casier « Mes tenues » du Vestiaire (monde) garde sa fenêtre ; il ouvrira Mon lutteur plus tard.

### 18/12/2026 — Analyse d'un jeu concurrent, plan réordonné
- Corentin a déposé un zip de captures et vidéos d'un concurrent dans `/Users/coco/Documents/WBC-analyse/` (hors git) ; la
  session locale « JARVIS · Génération automatique prompts » l'a analysé (compte rendu complet sur le Mac, même dossier) et
  m'a envoyé ses notes en 4 messages. Règle suivie : on reprend des mécaniques, jamais leurs visuels, noms ou textes.
- **Façon de travailler apprise** : pour faire voir des fichiers du Mac à une discussion du cloud, Corentin les dépose dans un
  dossier hors git, la session du Mac les lit et renvoie un texte par `send_message`.
- Choix de Corentin et nouvel ordre : `docs/studio/PLAN-PRIME-TIME-PARTOUT.md`, « Mise à jour du 18/12/2026 ».

### 18/12/2026 — Prime Time partout, étape B : les fenêtres communes (branche claude/prime-time-fenetres)
- Toutes les fenêtres passent par `ouvrirFenetre` (combat.ts, une centaine d'appels) : une classe `pt-fenetre` (sauf
  `body.dans-monde`) et un seul bloc de CSS ont suffi pour JARVIS, Nouveautés, cadeau du jour, compte, installer le jeu…
  **Leçon** : chercher la porte commune avant de reprendre les écrans un par un.
- Annonces d'événements (`.annonce-evt`) : cadre Prime Time, illustration gardée, tournent avec l'écran couché.
- Pas fait (question à Corentin) : supprimer son compte (fonction serveur à écrire) et les connexions liées.
- Le même jour : prompt pour la discussion du Tapis Libre (`docs/monde-ouvert/prompt-tapis-libre-nouveau-combat.md`) et
  analyse du combat du jeu de référence (`docs/studio/ANALYSE-COMBAT-REFERENCE.md`), faite par la session du Mac.

### 18/12/2026 — Prime Time partout, étape D (1er lot) : menu « Tapis Libre par défaut » et Luttes du monde
- Idée de Corentin : la lutte olympique (Tapis Libre) par défaut, et les luttes traditionnelles du monde à côté, chacune avec
  son gameplay, sa fiche et ses épisodes WATW ; c'est le petit plus de WBC. Première maquette refusée (« ce n'est pas le menu
  principal ») : **leçon**, toujours partir du vrai écran (capture du robot, vraies illustrations) et montrer « avant / après »
  quand on change un écran existant. Maquette v2 validée : https://claude.ai/artifact/KRcHueoMzuw6zfHZJx9EUc.
- Fait : la grille du menu (Tapis Libre en grand, seul bouton orange ; Aventure et En ligne au milieu ; 01 Luttes du monde),
  `#luttes` (`src/page/ecrans/luttes.ts`, règles `src/moteur/luttes-monde.ts`, `REGLES.primeTime.luttes`) et sa fiche.
- QCM : les 12 luttes gardées ; laamb et sambo ouverts dès le début (« le sympa » compris comme le sambo, à confirmer).
- Piège : une classe CSS nue (`.bientot`) existait déjà dans style.css : préfixer toujours les classes d'un nouvel écran.
- Lot d'images `luttes-du-monde` (11) demandé à la session du Mac. Une autre discussion travaille le Tapis Libre (branche
  `claude/mode-tapis-libre`, style Réflexe) : elle touche aussi config.ts, le guide et le journal.

### 18/12/2026 — Prime Time partout, étape D (2e lot) : l'écran Tapis Libre et les premières illustrations des luttes
- La demande n° 280 (étape C, B, D 1er lot, Mon lutteur) est fusionnée par Claude à la demande de Corentin ; « Publier le
  jeu » a réussi (version de test 0.134.2). Le site du jeu n'est pas joignable depuis le conteneur cloud : faire vérifier
  `test/version.json` par Corentin.
- `#tapis` : quatre cartes sur le patron de l'écran Aventure ; l'entraînement guidé part tout de suite (`guideDirect`).
- Lot `luttes-du-monde` : généré par la session du Mac, poussé une image à la fois par la session de synchronisation ; md5
  comparés à ceux annoncés avant de convertir. Les 11 placées le même jour (`public/ui/luttes/`, tuile
  `public/ui/prime-time/luttes-du-monde.webp`) ; réserve de la synchro : rendu plus « peint réaliste » que les cartes.

### 18/12/2026 — Prime Time partout, étape D (3e lot) : l'habillage commun des anciens écrans
- QCM de Corentin : habillage commun d'abord, listes couchées partout, Collection « sur deux lignes » si beaucoup de cartes.
- Comme pour les fenêtres, une porte commune existait : `maj()` de onglets.ts surveille déjà chaque ancien écran pour sa barre
  des ressources. Il habille maintenant le `<main>` (`.pt-ancien`), ajoute les pièces à l'en-tête et le couche.
- `coucherEcran` défait l'écran couché précédent à chaque appel (sinon une écoute `resize` par écran redessiné).
- À vérifier sur iPhone : le défilement au doigt dans un écran couché (point fragile déjà noté), et les écrans qui faisaient
  `window.scrollTo` (la page ne défile plus : c'est le `<main>` qui défile).
- (Suite, famille Collection) Mon équipe compacte, collection ouverte d'emblée, Fusion sur 6 colonnes, carte Personnage en
  deux colonnes. **Piège** : deux écrans portent le titre « Mon lutteur » (`#lutteur` et `#personnage`) : à réunir.
- (Suite, famille Progression) Quêtes du jour sur 3 colonnes, Pass et saison repeints. **Leçon** : dans une grille de hauteur
  fixe qui déborde, les rangées « auto » se tassent jusqu'à la taille minimale de leur contenu ; un bloc qui défile ou rogne
  (`overflow`) a une taille minimale presque nulle : la bannière du Pass passait sous les récompenses et ses onglets
  faisaient 10 px. Réparé pour tous les anciens écrans d'un coup (`grid-auto-rows: max-content`). Toujours mesurer les
  boîtes au robot (getBoundingClientRect) quand une photo montre un chevauchement.
- (Suite, famille Ensemble) **Écran oublié** : « Combat entre amis » n'était pas dans la liste des anciens écrans habillés ;
  hors Prime Time, tourner le téléphone affichait « Remets ton téléphone droit ». Leçon : faire l'inventaire de **toutes** les
  routes au robot (écran bloqué ou non) plutôt que de se fier à la liste du code. Restent bloqués : choix avant combat
  (`#rapide`, `#arene`) et salle entre amis, pour la famille Combat de cartes. Corentin : « aucun élément coupé ou caché à
  cause du mode horizontal » → contrôle au robot à chaque famille (descendre tout en bas, largeur, deux sens).

### 18/12/2026 — Combat en ligne : garder et mettre à jour plutôt que supprimer
- Corentin : entre amis, on combattra avec son personnage, dans un style choisi ; plus besoin des choix de cartes. J'avais proposé
  de tout retirer tout de suite. Sa question (« supprimer puis réintégrer, ou garder et mettre à jour ? ») a montré l'erreur :
  je retirais des **portes** (classé, classement, invitations, Défier, quêtes) qui resservent telles quelles avec le nouveau combat.
- Maquette avant / après sur les vrais écrans (https://claude.ai/artifact/7eXcS4VoinzjqTnmCBZr88) ; plan B validé : rien ne
  disparaît avant que le remplaçant existe ; tout bascule en une fois le jour du Tapis Libre à deux.
- **Leçon** : avant de retirer une fonction, se demander si elle n'est qu'une porte vers un mode qui change. Une porte se
  rebranche, elle ne se supprime pas. Et montrer la maquette avant / après dès qu'un plan retire quelque chose aux joueurs.

### 18/12/2026 (soir) · Studio WATW : l'épisode 1 « Le petit qui avait peur » est monté (v1, 8 min 07)
- Chaîne complète en une journée : script (2 versions Sonnet, fusion, faits vérifiés ligne à ligne, validé par Corentin),
  38 illustrations par ChatGPT via JARVIS (pages « Pièces à joindre », lots 55 et 56, 0 crédit Higgsfield), voix du
  narrateur Guillaume (112 crédits vidIQ) et 2 phrases de l'avatar en voix Coco 2 (0,6 crédit Higgsfield, portrait
  fixe au lieu d'Intone), montage Vox 16:9 (70 plans : carte et compteur de pays, escalier des podiums, carnet).
- Aperçu 720p dans l'app Studio WATW (Médiathèque) ; à valider par Corentin. Lancement de la saison quand 4 épisodes
  seront prêts.
- Leçons : (1) rendre le film en 3 tronçons parallèles en envoyant les captures directement à ffmpeg : ~20 min pour
  8 min de film, sans remplir le disque ; (2) vérifier chaque repère de pause contre les vraies pauses de la voix avant
  de construire (deux repères visaient une pause inexistante) ; (3) images de référence sans chiffres ni lettres (le
  podium « 1 2 3 » écarté) ; (4) `tail -1` sur plusieurs fichiers échoue et fait croire à un rendu raté : lire les journaux.

### 18/12/2026 (nuit) · Studio WATW : épisode 1, montage v2 (corrections de Corentin)
- Escalier des podiums plus vivant : médailles de bronze qui tombent et rebondissent dans les marches, vignettes de
  Coco à 12, 13 et 14 ans, cartable (« en 5e »), médailles d'argent et d'or grisées avec « ? » sur les marches vides.
  9 badges ChatGPT via JARVIS (lot 58, 0 crédit). Modèle Vox 16:9 : classes `chute` et `pop` dans les schémas.
- Carte : minibus pour la boucle d'Europe, ferry (avec le minibus à bord) d'Ancône à la Grèce, par la mer (`arcBas`).
- L'avatar parle : Higgsfield Intone (84 crédits, accord de Corentin), une seule prise pour les deux phrases,
  coupée dans le grand silence et jouée en images à 30 i/s (`preparer_avatar.py`).
- Titres superposés corrigés (plaque du club de Nice, tampon RÉTABLI).
- Leçons : (1) un commentaire ajouté en fin de ligne JS avait avalé l'instruction suivante (le véhicule ne
  disparaissait plus) : toujours aller à la ligne après un commentaire `//` ; (2) une animation qui démarre au repère
  de la dernière phrase d'un plan finit trop tard (le modèle ajoute 0,5 s) : avancer le repère ; (3) rendre en
  morceaux : ce qui n'attend pas d'images tourne pendant que JARVIS génère, le reste est rendu à l'arrivée.

### 18/12/2026 (nuit) · Erreur : la v2 de l'épisode 1 cachée sous la v1 dans la Médiathèque
- Corentin a rechargé l'app et voyait encore l'ancienne vidéo : la Médiathèque trie par `ordre` décroissant, et la v2
  avait reçu un `ordre` plus petit que la v1. Réparé (v2 en tête, v1 renommée « ancienne version, remplacée par la v2 »).
- Règle (demandée par Corentin) : une nouvelle version prend l'`ordre` le plus grand, l'ancienne est renommée et
  descend, la fiche de l'épisode pointe sur la nouvelle, et on vérifie l'ordre réel (db_list) avant d'annoncer.
  Détail dans `studio-watw/app/LISEZ-MOI.md`.

### 19/12/2026 · Studio WATW : l'avatar de Coco ne parle plus qu'une fois par épisode
- Décision de Corentin : Intone (Higgsfield, ~7 crédits/s) pour la **première phrase parlée** de l'épisode seulement.
  Ensuite on ne fait plus parler l'avatar : on illustre ses propos avec la banque d'images de l'avatar (scènes avec
  fond, ou détourés posés sur le plan avec l'option `perso` du modèle Vox 16:9 : poses qui changent, contour
  d'autocollant, léger rebond à la voix, façon PNGtuber). Banque : 50 images (lots 60 et 61 de JARVIS), objectif une
  petite centaine. Détail : `studio-watw/avatar/LISEZ-MOI.md`.
- Essais écartés : bouche dessinée par ChatGPT (nette, mais « pas terrible » pour Corentin) ; outil libre Wav2Lip
  (bouche floue ou déformée sur un visage 3D barbu).
- Leçons : (1) Wav2Lip n'autorise que l'usage non commercial : vérifier la licence d'un outil libre avant de l'utiliser
  dans une vidéo publiée ; (2) un modèle téléchargé au vieux format « pickle » ne s'ouvre jamais en coupant la
  sécurité (il pourrait exécuter du code) : chercher une copie au format ONNX ou safetensors (que des chiffres) et
  écrire soi-même le petit programme qui s'en sert ; (3) Hugging Face sert ses fichiers depuis plusieurs adresses
  (huggingface.co, us.aws.cdn.hf.co, cas-bridge et cas-server.xethub.hf.co), toutes autorisées depuis le 18/12.
- Suite : l'épisode 2 (Grèce, Olympie) continue dans la discussion « Studio WATW — Épisode 2 (Grèce, Olympie) »,
  qui pilote désormais le Studio WATW (passation : `studio-watw/plan/PASSATION-EPISODE-2.md`).

### 18/12/2026 — Prime Time partout, famille Combat de cartes : le combat se couche
- Corentin a répondu « ne pas y toucher », puis s'est ravisé : le combat de cartes passe à l'horizontale. Maquette faite **sur
  le vrai écran** (une mise en page d'essai posée au robot sur un combat réel), validée telle quelle.
- **Technique** : un écran couché a ses unités vw et vh inversées ; les tailles du combat se règlent en unités du <main>
  (container-type : size, cqw / cqh), et les petits écrans par des container queries.
- Retours iPhone de Corentin corrigés au passage : tuile Aventure du menu (le titre sur deux lignes passait sous les
  étiquettes), carte de Mon lutteur rognée (sa largeur suit maintenant la hauteur visible).

### 18/12/2026 — Prime Time partout, étape D terminée (toutes les familles) ; séance iPhone
- Familles faites dans la journée : Collection, Progression, Ensemble, Compétitions, Combat de cartes (le combat lui-même
  couché), Compte et aide. Chaque famille : photos au robot, repeint, puis contrôle « rien de coupé » (descendre tout en bas,
  largeur, téléphone dans les deux sens) : 29 écrans × 2 sens à la fin.
- Demande de Corentin à garder : **aucun élément coupé ou caché à cause du mode horizontal**. Le robot `bas.mjs` (scratchpad)
  est la vérification ; elle ne voit pas ce qui demande le serveur.
- **Séance iPhone (10 minutes)**, dans la version de test :
  1. Menu : la tuile Aventure (titre, « Reprendre », « Tous les modes ») ; toucher chaque tuile.
  2. Lancer un Entraînement, jouer 3 tours téléphone debout, puis couché ; ouvrir « Détails » et la bulle « ? ».
  3. Finir le combat : la fin de combat et l'ouverture des récompenses.
  4. Mon lutteur : la carte entière ; faire défiler la colonne de droite au doigt.
  5. Collection : faire glisser les pages de 12 cartes ; ouvrir une carte.
  6. Quêtes, Pass, Classement, Tournois : descendre jusqu'en bas de chaque page au doigt.
  7. Combat entre amis : créer une salle (la salle d'attente n'a pas été vue au robot).
  8. Tournoi de Noël et D1 par équipe (demandent le serveur) ; le pôle ouvert.
  9. Tableau de bord avec ses vraies données.


### 18/12/2026 — Tapis Libre : le style Réflexe, étape 1 (le combat debout)

- Demande venue de la discussion « Prime Time partout » : un nouveau système de combat d'après l'analyse d'un jeu de référence
  (`docs/studio/ANALYSE-COMBAT-REFERENCE.md`). Choix de Corentin par QCM : troisième style à côté, 8 boutons, endurance, Grande Prise et
  conseil gardés, sol en option, combat debout d'abord.
- **Façon de faire** : le style est un `Mode` de plus (`'reflexe'`) dans `src/moteur/tapis-libre.ts`, pas un second moteur. Tout ce qui
  le distingue est gardé derrière `e.mode === 'reflexe'` et chiffré dans `REGLES.combat3d.tapisLibre.reflexe`. Les 71 tests de la lutte
  libre et du Folkstyle passent sans retouche.
- **Erreur évitée** : une prise nouvelle (la cheville) ajoutée à `C.attaques` aurait cassé les tests qui parcourent `ATTAQUES` (chaque
  prise doit avoir ses scènes filmées). Elle vit dans `reflexe.attaques`, avec `reflexe.clips` pour la scène jouée en attendant ; les
  écrans passent par `attaqueDe(id)` au lieu de lire `C.attaques`.
- **Ce que les robots ont appris** : avec des élans plus longs, attaquer sans arrêt était la meilleure défense (l'attaque de l'autre
  n'avait jamais le temps de partir : 100 % de victoires). Réparation : une attaque arrêtée laisse l'attaquant ouvert et sans attaque
  1,9 s (`repli` : il peut défendre), et l'ordinateur punit. La défense parfaite ne donne pas de point : un mur qui ne fait que
  défendre gagnait 80 % au niveau 3 avec des contres à 2 points.
- **Point fragile** : la cheville répétée gagne encore 60 % au niveau 2 (30 combats) ; un débutant fait jeu égal au niveau 1. À revoir
  avec les 13 niveaux (étape 4). La cheville et la main posée n'ont pas de prise filmée.
- Séance iPhone (10 min), maquette 8 : choisir « Réflexe » ; le compte à rebours ; toucher Projection de loin (« Trop loin ») ;
  Feinte puis Double jambe quand sa barre est rouge ; attendre son attaque et toucher Sprawl au signal « Maintenant » ; toucher Sprawl
  trop tôt exprès (« Trop tôt ») ; attaquer deux fois de suite (la 2e ne part pas : attaque arrêtée) ; les 8 boutons tombent-ils
  bien sous le pouce ? ; vérifier que Lutte libre et Folkstyle n'ont pas changé.
- **Retour iPhone de Corentin (18/12)** : il veut les boutons disposés comme dans le jeu étudié (en arc autour du pouce), fait ; et le
  chrono et les fiches étaient trop bas, téléphone tenu debout. **Erreur trouvée** : la page couchée d'un quart de tour gardait
  `env(safe-area-inset-top)` pour le haut du jeu, alors que le haut du jeu est alors le bord DROIT du téléphone ; dans l'application,
  cette marge vaut la hauteur de sa barre (une centaine de pixels). Réparation : `--t`, qui vaut `safe-area-inset-right` quand la page
  est couchée (`html.couche .tl`). Non vérifiable au robot (pas de marge de sécurité en navigateur de test) : à confirmer sur l'iPhone.
- **Deuxième retour de Corentin (18/12)** : le haut de l'écran est bien recalé (confirmé sur sa capture). Il fixe lui-même les huit
  boutons : Impact 2 jambes, Sprawl, Single leg, Contrôle jambe, Matraquage, Feinte, Contrôle nuque, Hanché ; joystick fixe. QCM : le
  Contrôle nuque défend aussi le Hanché ; la barre d'équilibre ralentit le sprawl ; le bouton Hanché lance toujours le hanché, les
  autres prises se débloqueront avec le niveau du joueur (même action, autre animation).
- **Changement de règle** : dans ce style, une attaque passe si l'autre ne l'a pas défendue (plus de tirage de chance pour
  l'attaquant). L'ordinateur défend selon `chanceDefenseAuto`. La cheville disparaît (remplacée par le Contrôle jambe, qui ne marque pas).
- **Ce que les robots ont appris** : « Contrôle nuque puis Hanché » en boucle gagnait 100 % jusqu'au niveau 3. Réparation : un contrôle
  raté se paie (ouvert, sans attaque), sa chance et sa durée baissent. Un débutant perdait contre le niveau 1 (chaque attaque non
  défendue marque) : l'ordinateur attaque moins souvent aux petits niveaux (`rythme`).
- **Point fragile** : les scores montent (autour de 20 à 17 entre un bon joueur et le niveau 2). Le Contrôle jambe, le Contrôle nuque
  et le Matraquage n'ont pas de prise filmée (le contrôle n'a qu'une annonce, le matraquage joue la tête claquée).
- **À savoir pour l'essai au robot** : une photo prend plus de temps que la fenêtre de défense ; toucher le bouton AVANT la photo.
- **Troisième retour de Corentin (18/12)** : l'Impact 2 jambes vaut 4 points (l'autre tombe sur le dos) ; et, sur sa suggestion, le
  Sprawl empêche aussi le Hanché (le défenseur est trop bas), avec le risque que l'attaquant passe dans son dos une fois sur deux.
  **Effet mesuré par les robots** : avec l'Impact à 4 points, trois Impacts suffisent pour les 10 points d'écart ; les combats durent 1 à
  2 minutes et finissent presque tous par l'écart. À décider avec lui : monter l'écart, ou laisser ce rythme court.
- **Réponse de Corentin sur l'écart (18/12)** : pas d'écart ; le premier à 10 points gagne la période, deux périodes gagnées sur trois
  gagnent le combat. Fait (`manches`, `gagnerPeriode`). Choix pris par défaut, à lui confirmer : une période dure 2 minutes au plus et
  celui qui mène la gagne ; à égalité, 30 secondes où le premier point la donne. « Premier à 10 » favorise celui qui attaque sans
  arrêt : la défense de l'ordinateur sur un adversaire non préparé a été montée (`auto.base` 0,72).
- **L'ordinateur en 13 niveaux (18/12)** : `reflexe.niveaux` (0 à 12, une phrase chacun), `niveauxDe(mode)` ; la lutte libre et le
  Folkstyle gardent leurs 3 niveaux. **Compétence** : une table de 13 lignes se règle d'abord par une courbe (ici la défense monte vite
  au début, en puissance 0,6), on regarde les robots niveau par niveau, puis on écrit les 13 lignes en clair dans `config.ts`.
  **Point fragile** : un très bon robot (80 % de défenses) gagne encore 2 fois sur 3 au niveau 12 ; l'Impact répété bat les niveaux 0 à
  5 plus d'une fois sur deux. À régler avec les essais de Corentin. Au niveau 0, l'ordinateur ne fait presque rien : un robot qui ne
  marque jamais peut y gagner à l'endurance.
- **Erreur de procédure** : j'ai lancé la fusion de main et mes modifications dans la même commande ; la fusion s'est arrêtée sur un
  conflit (journal de bord, les deux textes gardés) et mes modifications se sont écrites par-dessus. Sans dégât, mais le commit de
  fusion contient aussi les 13 niveaux. Désormais : fusionner main seul, vérifier, puis travailler.
- **Provocation et glossaire des prises (18/12)** : la Provocation est un geste des règles (`'provocation'`), pas un effet d'écran : on
  ne peut ni bouger ni défendre pendant qu'on la joue, et l'ordinateur ne la défend pas non plus. Le glossaire vit dans
  `src/moteur/tapis-libre-glossaire.ts` (fiches, partenaire d'essai, tests) ; l'écran ne fait que l'afficher.
  **Limites** : le partenaire d'essai garde le modèle 3D de l'adversaire (pas un mannequin) ; la défense du Hanché ne s'essaie pas
  encore (le partenaire n'attaque que les jambes) ; la célébration choisie par le joueur n'existe pas encore dans sa sauvegarde, la
  maquette joue les trois à tour de rôle (`celebration` dans les options de `demarrerTapisLibre` quand elle existera).
- Séance iPhone (10 min), maquette 14 : style Réflexe ; choisir un niveau et lire sa phrase ; « Prises » → lire une fiche de chaque
  thème → « Essayer » l'Impact, puis le Hanché (Contrôle nuque d'abord), puis le Sprawl (attendre « Maintenant ») → « Quitter
  l'essai » ; en combat, toucher « Provoc » loin de lui, puis près de lui (il doit en profiter) ; la fiche d'essai gêne-t-elle la vue ?
- **Retour de Corentin (18/12)** : « le combat est vraiment pas mal, les prises correspondent à ce que je veux » ; mais il est encore
  saccadé. Étape « fluidité » ajoutée au plan (`docs/monde-ouvert/plan-combats-3d.md`, lot 5, point 7), avec les causes relevées dans
  la scène et 8 vidéos de plus dans la fiche de tournage (n° 8 à 15). **Limite** : je ne peux pas regarder les vidéos du jeu étudié
  (elles sont sur le Mac) ; l'analyse écrite dit seulement « caméra fixe et large, pas de ralenti pendant l'action, replay après ».
- **Fluidité, première passe (18/12)** : QCM de Corentin : les quatre chantiers (entrée dans les prises, caméra, déplacements, après la
  prise), ralentis pour les grosses prises seulement. **Compétence** : la saccade au départ d'une prise venait de deux repères qui ne
  coïncidaient pas (la place réelle des lutteurs, celle de la scène filmée). On ne la cache pas avec un fondu : on fait coïncider les
  repères. Les règles amènent l'attaquant à la distance du clip pendant l'élan (`distanceEntree`, `avance`), et la scène s'ancre sur
  le défenseur (`lancerScene`). **Erreur évitée** : le clip d'élan avançait déjà tout seul (ancré sur son départ) ; avec l'avancée des
  règles, le lutteur aurait avancé deux fois. Le corps suit maintenant la place des règles. **Limite** : je ne peux pas juger un
  mouvement sur des photos ; seul l'essai de Corentin dira si c'est assez fluide. Le « dans le vide » dépend maintenant de l'écart à
  la distance d'entrée, plus de la portée : les robots fuyards passent toujours leurs tests.
- **Provocation, précision de Corentin (18/12)** : on ne défend pas pendant sa provocation, sauf si l'on touche une autre action : elle
  l'interrompt et part aussitôt (le Sprawl au signal défend donc encore). Le gain de Grande Prise n'est donné que si elle va au bout.

- **Erreur réparée (18/12, signalée par Corentin sur iPhone)** : le bouton Provocation ne se touchait pas, le joystick s'activait à la place.
  La zone du joystick (`.tl-manche`, 46 % de la largeur, 72 % de la hauteur) passait par-dessus : elle vient après le haut de l'écran
  dans la page. Réparation : `.tl-haut { z-index: 2 }`. **Leçon** : mes essais au robot utilisaient le clavier (touche G), jamais le
  doigt ; tout nouveau bouton se vérifie avec un vrai toucher (`p.tap`) et `elementFromPoint` à sa place.
- **Deuxième disposition de boutons (18/12)** : « Défense », en CSS seulement (`data-disposition`, les angles de l'arc sont repris par
  bouton), retenue dans le navigateur. La carte d'accueil débordait en bas à 390 px de haut avec une rangée de plus : la phrase du
  niveau est passée sur la ligne de son titre. En style Réflexe, « Lutter » est le bouton orange (pas d'entraînement guidé à proposer).
- **Le sol en option (18/12)** : un réglage de l'accueil, le sol joué est celui de la lutte libre (la jauge), les règles existaient déjà
  (`solActif`). **Erreur de procédure** : un script de remplacements s'est arrêté au premier texte introuvable sans rien écrire, et j'ai
  lu des chiffres de robots identiques « avec » et « sans » le sol avant de comprendre. Des résultats identiques là où l'on attend une
  différence sont un signal : vérifier que le changement est bien appliqué.
- **Le sol aux boutons du style Réflexe (18/12)** : Corentin garde la jauge pour la lutte libre et veut, en Réflexe, le sol joué aux
  boutons comme dans le jeu étudié. Rôles tirés de l'analyse, validés par QCM ; noms choisis par lui, bouton par bouton (il a demandé
  un QCM avec une proposition et un champ libre : à refaire ainsi pour tout nouveau nom). Le tombé se joue à la flèche et gagne le
  combat. **Façon de faire** : `gesteReflexe` rend l'action du sol quand on est au sol, donc les boutons, le clavier, le signal et le
  conseil marchent sans second jeu de commandes. **Ce que les robots ont appris** : avec un tombé en 2 secondes, les combats duraient
  20 secondes ; il faut 2,6 s tenues, le pont sort en 0,8 s, et l'arbitre relève après une mise sur le dos. **Limites** : aucune
  animation au sol ; un très bon robot fait tomber le niveau 1 à chaque combat ; le glossaire n'a pas encore les fiches du sol.
- **Retour de Corentin (18/12)** : téléphone couché, les boutons se superposaient ; il veut le même écran debout ou couché, l'Impact 2
  jambes en gros bouton, et les autres rangés par classe. **Erreur trouvée** : l'arc des huit boutons a une taille fixe (270 px de
  haut) ; dans l'application, téléphone couché, l'écran ne fait qu'environ 290 px de haut et l'arc montait sur la licence de
  l'adversaire. Mes photos étaient toutes prises à 390 px de haut. Réparation : `--echelle`, calculée par la page selon sa hauteur.
  **Leçon** : vérifier chaque écran à 844 × 390, 740 × 290 et 393 × 760, avec un contrôle des chevauchements par le robot. La
  disposition « Défense » est retirée : une seule disposition, rangée par classe et colorée par classe.
- **Rangement des boutons, précisé par Corentin (18/12)** : arc intérieur, ceux qui défendent ou contrôlent (Sprawl, Contrôle nuque,
  Contrôle jambe) ; arc extérieur, les attaques et les feintes (Single leg, Hanché, Feinte, Matraquage). Trois couleurs par classe.
- **Visibilité (18/12, Corentin valide la disposition des boutons)** : les boutons qui ne servent pas maintenant s'estompent (classe
  `repos`), seuls les utilisables restent pleins ; les pures défenses ne s'allument que sur une attaque.
- **Les fiches du sol dans le glossaire (18/12)** : thème « Au sol », huit fiches ; l'essai commence au sol (`mettreAuSol`, position
  de l'arbitre provisoire) et y revient. Un tombé pendant un essai ne finit rien : on recommence à la même place. Le glossaire ne
  couvre pas encore la Provocation.

### 18/12/2026 — Mon lutteur, étape 2 : le casier
- QCM : le Vestiaire du monde ouvre Mon lutteur (un seul casier dans le jeu) ; les favoris sont rangés en premier.
- Le casier du Vestiaire était une fenêtre à part (monde.ts, `fenetreTenues`) : remplacée par l'ouverture de Mon lutteur,
  avec un « Retour au Vestiaire » qui s'efface si le joueur part autrement (écoute `hashchange`).
- Un objet du casier est devenu un cadre qui tient deux boutons (mettre, étoile) : un bouton dans un bouton n'est pas permis.

### 18/12/2026 — Mon lutteur, étape 3 : l'aperçu 3D en direct
- Réutilisé : le moteur de l'hologramme du combat BD (chargement des modèles, pantins et poses) ; nouveau module à un seul
  lutteur, `src/monde/apercu-lutteur.ts`, exporté par scene.ts pour être publié dans monde.js.
- **Technique** : l'écran se redessine à chaque touche (innerHTML) ; la toile 3D vit dans un support déplacé d'un affichage
  à l'autre, pour ne pas recharger le modèle ; elle s'arrête à la sortie (écoute `hashchange`).
- Photo du robot : les bascules en bas cachaient les pieds en mode Entier ; remontées en haut de la scène.

### 18/12/2026 — Mon lutteur, étape 4 : essai de couleurs, mis de côté
- Les modèles Meshy du joueur n'ont qu'un matériau et une texture : pas de pièce « singlet » ou « chaussures ». Essai :
  ranger chaque pixel de la texture dans une zone d'après sa couleur, puis le repeindre en gardant les ombres. Rendus du
  robot sur le vrai lutteur 3D, montrés en maquette avant toute interface.
- Corentin préfère attendre des modèles faits pour ça (pièces séparées). **Compétence** : prototyper sur le vrai rendu et
  montrer les limites (2D inchangée, teint discret, selon la tenue) avant de construire l'écran a évité un réglage décevant.
- L'essai reste sur `claude/mon-lutteur-etape-4` (non fusionné) ; à reprendre quand les modèles à pièces séparées existeront.



- **Le Réflexe dans le Nexus (18/12, demande de Corentin)** : troisième mode du stand du Tapis Libre, cité dans sa fiche et par Darius.
  Règle nouvelle de la fiche d'un stand : au-delà de trois modes, ils passent en menu glissant (deux visibles et le bord du suivant,
  `modesGlissants`, `.nx-glisse`). Aucun stand n'a encore quatre modes : la règle est testée, pas encore vue en jeu. Fichiers du Nexus
  touchés à sa demande (`config.ts` stand et phrase de Darius, `nexus.ts`, `nexus-fiche.ts`, `nexus.css`, `monde.ts` une ligne).

### 18/12/2026 — Menu glissant des stands : deux modes entiers, rien qui dépasse (session Tapis Libre)
- Corentin, sur photo : les modes restent sur une seule ligne et un mode n'apparaît que s'il est dans la partie affichée ; on fait
  défiler pour les autres. Le « bord du troisième » qui dépassait est retiré : chaque mode prend la moitié de la ligne (`nexus.css`).
- Vérifié sur une photo d'essai avec cinq modes fictifs (deux entiers, puis les suivants en glissant). Pas vu sur un vrai iPhone.

### 18/12/2026 — Retours iPhone de Corentin (lot du soir)
- Fusion : les filtres ne cachaient rien. Le code met l'attribut `hidden` sur les cartes, mais `.fusion-ligne` a
  `display: grid`, qui l'emporte sur `hidden`. **Leçon** : un élément caché par `hidden` qui a son propre `display` doit
  avoir sa règle `[hidden] { display: none; }` (déjà fait pour d'autres blocs).
- Collection : Mon équipe passe derrière un lien « Mon équipe ▸ » (elle sert au coach et au Tournoi par équipe : on ne la
  supprime pas). Dans le monde et le Hall, rien ne change.
- Demandes à suivre (QCM) : combat de cartes sur une seule page, avec le bouton d'action coupé en deux (base / ★ spéciale) ;
  mode histoire en chemin sur deux colonnes ; refonte « une page » de chaque écran ; Mon lutteur étape 5 côté Mon lutteur
  seulement (le branchement dans le Tapis Libre est demandé à sa discussion).

### 19/12/2026 — Mode histoire en chemin
- Maquette faite sur la vraie version de l'écran ; Corentin a corrigé le sens : le chemin part **en haut** à gauche et
  descend (j'avais lu « de bas en haut »). **Leçon** : quand un sens de lecture est décrit, le dessiner en une ligne dans la
  question (« 1 en haut à gauche → 2 → ↓ 3… ») avant de coder, plutôt que de choisir.

### 19/12/2026 — Refonte « une page » : règles et deux premiers écrans
- Retour de Corentin : tout est à l'horizontale, mais il faut défiler partout. Règles posées (guide § 10) et validées sur la
  Carrière et le Classement.
- **Pièges retrouvés** : une règle `:not(a):not(b)` pèse plus lourd qu'elle n'en a l'air (chaque `:not` compte) ; la mettre
  dans `:where()` quand elle sert de valeur par défaut. Des colonnes qui doivent défiler séparément ont besoin d'un
  conteneur chacune (ajouté dans le HTML du Classement : `.cl-centre`, `.cl-cote`).


### 19/12/2026 — Une page, lot 2 : Entraînement, Quêtes du jour, Pass
- **Fait** : les trois écrans tiennent sans défiler sur 932×430, 667×375 et téléphone debout (robot : hauteur du `<main>`
  et photos, y compris avec un joueur avancé qui a toutes les options de l'Entraînement).
- **Appris** : une requête `@container` ne s'applique pas à l'élément conteneur lui-même, seulement à ses enfants. Pour
  régler les colonnes du `<main>` selon sa taille, utiliser des pourcentages (`min(270px, 30%)`) ; garder `@container`
  pour ce qui est dedans. Une colonne alignée en bas (`align-content: end`) rogne le haut quand elle déborde : écrire
  `safe end`. Avec le texte des quêtes tiré au hasard (certaines font 4 lignes), tester plusieurs tirages.

### 19/12/2026 — Entraînement à plusieurs styles (étape 1)
- **Fait** : l'Entraînement propose 5 styles (cartes, lutte libre, Folkstyle, Réflexe, plage) avec leurs réglages, l'essentiel des
  règles et les règles complètes ; les combats 3D partent sans leur carte d'accueil (`direct` dans le Tapis Libre, `niveauFixe`
  pour la plage). Réglages retenus dans la sauvegarde (`entrainement`, src/moteur/entrainement-styles.ts).
- **Appris** : `--pt-ligne` est le vert « en ligne », pas une couleur de bordure : pour un trait discret, `#2a3348`. Les
  règles complètes du Tapis Libre sont lues dans son propre gabarit (DOMParser) plutôt que recopiées : un seul texte à tenir.
- **Reste (étape 2)** : durée et périodes réglables pour les combats 3D (le moteur les prend aujourd'hui dans la config),
  conseils du coach aux cartes, signal ralenti au Réflexe, choix d'un coach du Nexus comme adversaire sur le tapis.

### 19/12/2026 — Entraînement, étape 2 : durées, adversaires du tapis, aides
- **Fait** : durée réglable des combats 3D (`periodesS` dans l'état du Tapis Libre, `dureeS` dans le duel de plage, les durées
  officielles restent dans la config), adversaire du tapis parmi les coachs du Nexus, « Conseils du coach » aux cartes
  (src/moteur/conseil-coach.ts : le choix de l'ordinateur Fort, hasard tiré du numéro du tour pour qu'il ne bouge pas) et
  « Signal ralenti » au Réflexe (fenêtre de défense du joueur seul × 1,6). Vérifié au robot : conseil affiché, sprint d'1 min
  contre Kaï_Sprawl.
- **Appris** : un réglage qui doit suivre un combat se pose *avant* `lancer()` (drapeau `S.conseilsAVenir`, repris à la
  création de la partie), pas après : le premier affichage du combat a lieu pendant `lancer()`. Et le test « pas de $ affiché »
  attrape aussi `$1` dans un remplacement d'expression régulière : passer une fonction.

### 19/12/2026 — Une page : Tournois
- **Fait** : individuel et par équipe côte à côte, l'illustration des tournois en fond de carte, podium à plat, boutons en bas.
- **Piège retrouvé** : la règle « panneau » des blocs (`.pt-ancien .bloc:not(...)` × 7) pèse plus que tout fond posé ensuite ;
  ajouter la classe à sa liste de `:not()` (`tn-carte`) plutôt que d'empiler les sélecteurs.

### 19/12/2026 — Une page : Collection
- **Fait** : séries en colonne à gauche (avec « Mon équipe » et le tri), cartes à droite dans une zone qui défile seule ;
  la position de cette zone est gardée quand l'écran se redessine (`rafraichirSurPlace`).
- **Astuce** : les deux zones (`.col-nav`, `.col-contenu`) sont en `display: contents` hors de ce mode (monde, mode
  « utiliser une carte ») : l'ancienne mise en page reste intacte sans dupliquer le HTML.

### 19/12/2026 — Une page, lot 4 : Fusion, Club, Saison, Social, Profil, Règles (fin de la refonte)
- **Fait** : tous les écrans de la liste tiennent dans l'écran couché (932×430 et 667×375 vérifiés au robot). Seules les longues
  listes défilent dans leur zone (cartes de la Fusion, rubriques longues du Profil, blocs du Social).
- **Appris** : un `sed -n` sur une variable vide attend l'entrée standard et bloque la commande : toujours vérifier que le
  fichier trouvé existe avant de le lire. `column-count` dans une zone de hauteur fixe déborde *de côté* : préférer une grille
  avec des cases qui s'étendent sur deux rangées. Le Profil, trop long (3 750 px), a été rangé en rubriques plutôt que serré.

### 19/12/2026 — Mon lutteur, étape 5 : les célébrations
- **Fait** : choisir sa célébration (ou « à tour de rôle ») et l'essayer en 3D. « Essayer » réutilise le lecteur de prises
  (`lancerClip`, qui sait montrer un lutteur seul) plutôt que l'aperçu de Mon lutteur : les clips de victoire sont faits
  pour le squelette des lutteurs 3D. `lancerClip` est désormais exporté par scene.ts (monde.js).
- **Reste** : le branchement côté Tapis Libre (passer `S.collection.celebration` à `demarrerTapisLibre`), signalé à sa discussion.

### 19/12/2026 — Mon lutteur, étape 6 : piste, boutique de la semaine, fin du pass
- **Fait** (QCM de Corentin : « les deux », « vendre l'existant », fin du pass dans Mon lutteur et sur la tuile) : onglet Piste,
  onglet Boutique (une tenue non gagnée par semaine, jusqu'au dimanche), bandeau de fin du pass, tuile Boutique du menu.
- **À savoir** : le pass n'a pas de tuile dans le menu Prime Time ; sa fin est donc écrite sur la tuile Boutique. Avec 3 tenues,
  la boutique s'épuise vite : elle attend de nouveaux objets (la piste par niveau aussi).
### 19/12/2026 — Tapis Libre : la célébration choisie dans Mon lutteur (session Tapis Libre)
- Branchement demandé par la discussion « Mon lutteur » (étape 5) : `S.collection.celebration` passe à l'option `celebration` du
  Tapis Libre. Elle est jouée à la victoire du joueur (à la place du geste au hasard) et par le bouton Provocation. Sans choix :
  comportement d'avant. Un test le garde. Pas vu sur un vrai iPhone.

### 19/12/2026 — Mon lutteur, étape 7 : profil, tag et couleurs de Mon Club
- **Fait** (QCM de Corentin) : tag de Mon Club (3 à 5 lettres, une fois par semaine, gros mots refusés), 2 couleurs, badge
  partout (Mon lutteur, profil, menu, licence du Tapis Libre, Mon Club, classements) ; la carte Personnage devient l'onglet
  Profil de Mon lutteur (son écran découpé en `contenuPersonnage()` + `brancherPersonnage()`, l'ancien écran y renvoie).
- **Serveur** : les règles Firestore acceptent `tag` et `tagCouleurs` (fonction `tagClub()`) ; tant qu'elles ne sont pas
  publiées (le soir), le classement réessaie sans le tag : rien ne casse, le tag apparaît chez les autres après la publication.
- **À vérifier sur iPhone** : l'aperçu 3D de Mon lutteur paraît parfois couché ou en plein saut sur les photos du robot
  (rendu logiciel) : à regarder en vrai.

### 19/12/2026 — Ajouts Prime Time, paire 1 : fin de combat et fiche d'avant-match
- **Organisation** : deux chantiers en parallèle sans conflit. Un sous-agent (copie séparée du dépôt) a fait la fiche
  d'avant-match dans ses propres fichiers (src/moteur/avant-match.ts, src/page/ecrans/avant-match.ts, src/page/avant-match.css,
  un bloc `avantMatch` à un endroit précis de config.ts, une ligne dans combat.ts et amis.ts) ; pendant ce temps, la fin de
  combat ici (fin.ts, prime-time.css). Fusion sans conflit. À refaire : donner à l'agent des emplacements distincts dans config.ts.
- **Astuce du sous-agent** : la fiche remplace l'écran de chargement des 3 s qui existait déjà ; le combat est prêt dessous.
- **Pas couvert** : les duels de tournoi (tournois, Championnat, Noël) ne passent pas par `lancer()`.

### 19/12/2026 — Ajouts Prime Time, paire 2 : réglages en onglets et classement enrichi
- **Organisation** : le sous-agent a fait l'écran Réglages (nouveaux fichiers, bloc `reglagesEcran` à un endroit distinct de
  config.ts) pendant que le classement se faisait ici ; fusion sans conflit. Leçon de la paire 1 appliquée.
- **Erreur évitée** : 2 tests « en échec » venaient de deux suites de tests lancées en même temps (l'agent et moi) ; relancée
  seule, la suite passe entière. Ne pas lancer la suite complète pendant qu'un agent teste.
- **Point fragile** : les victoires–défaites ont besoin des règles du serveur (publication du soir) ; avant, l'envoi repart sans.
- **À valider par Corentin** : le fond `entrainement.webp` derrière la fiche de l'onglet Prises.

### 19/12/2026 — Ajouts Prime Time, paire 3 : compte (connexions liées, suppression sûre)
- **Ordre de la suppression** : sauvegarde en ligne d'abord, compte de connexion ensuite ; un échec au milieu ne laisse jamais
  un compte vide sans sauvegarde ni l'inverse sans retour possible. La règle `allow delete` des comptes existait déjà.
- **Point fragile** : le robot ne sait pas se connecter (Firebase bloqué ici) ; la fenêtre n'a pas été photographiée. À tester
  par Corentin sur un compte d'essai, jamais sur son vrai compte. Les lignes déjà publiées dans les classements restent sur le serveur.

### 19/12/2026 — Tapis Libre à deux, en ligne : étape 1, le moteur sans écran (session Tapis Libre)
- Fait : `src/moteur/tapis-libre-ligne.ts` (hôte, invité, miroir, messages vérifiés champ par champ), sur le modèle de
  `tapis-ligne.ts` sans le modifier. 16 tests simulent les deux téléphones avec retard et messages perdus (combats entiers dans
  les trois styles, coupures, revanche, messages falsifiés).
- Appris : les annonces du moteur étaient écrites du point de vue du lutteur 0 (« Tu… », couleur or ou rouge). Pour l'invité,
  chaque annonce porte maintenant sa version « vue par l'autre » (`ton1`, `texte1`, `sous1`, posés par `tonDe` et `vu`). Toute
  nouvelle annonce qui dit « Tu » doit passer par `vu(…)`, sinon l'invité lira la phrase de l'autre.
- Erreur évitée de justesse : un remplacement automatique a cassé deux lignes (`s.dessus`, `c.qui`) ; le contrôle des types l'a
  vu tout de suite. Après un remplacement en masse : types, puis les tests du fichier, avant d'aller plus loin.
- Point fragile : le retard du réseau en Réflexe (fenêtre de défense de l'invité allongée du retard mesuré, 0,45 s au plus) est
  réglé sur simulation seulement. À vérifier sur deux vrais téléphones à l'étape 2.

### 19/12/2026 — Tapis Libre à deux, en ligne : étape 2, la salle (session Tapis Libre)
- Fait : le salon « Entre amis » (créer une salle avec son style, ou rejoindre par un code de 5 lettres), l'attente, le tapis à
  deux (`src/page/ecrans/tapis-libre-ligne.ts`), le branchement de l'écran de combat sur un « meneur » (`o.ligne` dans
  `src/page/tapis-libre/jeu.ts`) : les boutons partent par leur nom (`appuyer`), l'écran ne fait plus tourner les règles.
  La carte « Entre amis » de #tapis est ouverte à tous. Le départ attend que les deux scènes 3D soient chargées.
- Essayé : deux navigateurs séparés reliés par le fil du robot (réseau bloqué, seul localhost passe) : salon, code, compte à
  rebours 3-2-1, déplacement et attaque de l'invité vus des deux côtés, fin, revanche, départ par la pause. Aucune erreur.
- Appris : deux onglets du même navigateur ne peuvent pas servir d'essai (le jeu affiche « Reprendre ici » sur le second) ; il
  faut deux navigateurs séparés et le fil du robot (`window.__filEnvoyer` / `__filRecu`), accepté sur localhost.
- Pas essayé : les vrais relais publics (bloqués ici) ni deux vrais téléphones. Le retard réel du réseau, surtout en Réflexe et
  sur la jauge du sol, reste à juger sur deux iPhone.
- Séance iPhone (10 minutes, à deux téléphones) : 1) Tapis Libre, « Entre amis », créer en Lutte libre, donner le code ;
  2) l'ami rejoint : le tapis s'ouvre des deux côtés, chacun à gauche, avec sa tenue ; 3) compte à rebours, puis chacun avance et
  attaque : l'autre le voit sans gros retard ; 4) au sol, viser la jauge des deux côtés ; 5) finir un combat, demander la revanche
  des deux côtés ; 6) refaire une salle en Réflexe : le signal « Maintenant » laisse-t-il le temps de défendre à l'invité ?
  7) couper le Wi-Fi d'un téléphone 5 secondes (« ne répond plus »), puis 15 secondes (« Connexion perdue ») ; 8) quitter par la
  pause : l'autre lit « a quitté le combat ».

### 19/12/2026 — Tapis Libre à deux, étape 3a : ce qui compte et les portes entre amis
- **Décisions (QCM de Corentin)** : quêtes + récompenses ; classé en lutte olympique fait maintenant (étape 3b, à suivre) ;
  tapis et cartes côte à côte ; le style reste au créateur.
- **Trouvé** : il n'existe aucun déblocage des styles (Lutte libre, Folkstyle, Réflexe sont ouverts à tous) : « les styles
  du créateur » = les trois. Les invitations d'amis n'acceptaient que 4 lettres (règle de la base) : élargie à 4 ou 5 ; le défi
  sur le tapis ne marche qu'après la publication du soir (avant : message clair sur le bouton).
- **Retiré** : l'essai « salle chrono » de l'administrateur dans #amis (son code de 5 lettres entrait en collision).
- **Point fragile** : une partie compte sur chaque téléphone séparément (pas d'arbitre serveur) ; plafond du jour par ami.

### 19/12/2026 — Tapis Libre à deux, étape 3b : le classé sur le tapis
- **Décisions (QCM)** : tapis et cartes côte à côte dans le classé ; victoire +30 ; l'ordinateur selon la division.
- **Réutilisé** : la mise en relation du classé aux cartes (`decider`, ../recherche.ts) sur une file à part (`attenteTapis`) ;
  `combatEnLigneClassement` reçoit un barème. L'ordinateur porte enfin le lutteur de Mon lutteur (option `joueur`).
- **Robot** : recherche de 15 s (premier classé), l'ordinateur sur le tapis, puis « Quitter le tapis » : abandon compté
  (1 combat en ligne, 1 défaite). Pas essayé : deux vrais joueurs (serveur bloqué ici, file permise après la publication du soir).
- **Point fragile** : fermer l'appli en plein combat classé sur le tapis ne compte pas d'abandon (aux cartes, oui : faille T3).

### 19/12/2026 — Classé sur le tapis : la faille d'abandon réparée (correction de l'entrée précédente)
- Le point fragile noté à l'étape 3b est réparé : au départ d'un combat classé sur le tapis, une marque est posée sur le téléphone
  (`wbc-classe-tapis`) ; elle s'efface dès que le combat est compté. Appli fermée en plein combat : le lancement suivant compte
  l'abandon (`abandonClasseTapisEnSuspens`, main.ts). Contre l'ordinateur, changer de page compte l'abandon tout de suite.
- Robot : combat contre l'ordinateur, page rechargée en plein combat : 1 combat en ligne, 1 défaite, marque effacée.

### 19/12/2026 — Déblocage des Luttes du monde (0.137.0)
- **Décisions (QCM)** : deux chemins, le premier atteint ouvre la lutte pour toujours ; seule une montée gagnée au classé sur
  le tapis compte ; bulle + fiche + « Nouveau ». Le « premier défi dans l'aventure » n'existait pas encore : remplacé par les
  quêtes du mode histoire.
- **Robot** : joueur très avancé : les 8 luttes s'ouvrent au lancement, 7 « Nouveau » (la 8e, ouverte d'office, est vue) ;
  débutant : la fiche du gouren montre les deux chemins. Le badge « Nouveau » cachait « Bientôt jouable » : descendu dessous.
- **À savoir** : les joueurs déjà avancés verront toutes leurs luttes s'ouvrir d'un coup (une seule bulle « N nouvelles luttes »).

### 19/12/2026 — Épisodes WATW sur les fiches des Luttes du monde (0.137.1)
- **Décisions (QCM)** : le documentaire sur toutes les fiches ; les liens ajoutés par la discussion WATW ou sur demande ;
  « Nouvel épisode » ; une alerte si un épisode publié n'a pas son lien (notification le soir + ligne dans le point de JARVIS).
- **Trouvé** : l'app Studio WATW garde les liens publics d'un épisode dans `reseaux` (vide partout aujourd'hui) ; c'est ce que
  compare la tâche planifiée « Épisodes WATW : liens dans le jeu » (tous les soirs 21 h 13, Sonnet, notification seulement
  s'il manque un lien). Marche à suivre pour la discussion WATW : PROMPT-STUDIO-WATW.md, « Après une publication ».

### 19/12/2026 — Contrôle de fin de lot (consigne des grosses mises à jour)
- **Audit** (agent en lecture seule) : aucune illustration manquante ; quêtes cohérentes ; 4 textes d'aide ignoraient le tapis
  (carte En ligne, aide du classement, tuto Entre amis, JARVIS « Comment jouer avec mes amis ») : complétés en 0.137.2.
- **Gardé tel quel (choix de Corentin)** : la quête du jour « contre un ami » (elle compte tout combat en ligne gagné) et le code
  mort de l'ancienne « salle chrono » (src/page/ecrans/tapis-ligne.ts, injoignable).
- **Kit communication** : carrousel « La lutte en ligne » (version 0.137, 6 images de vraies photos du jeu, 1080×1350), fait par
  un petit script Playwright sur le modèle de docs/monde-ouvert/annonce-beta2/slides.cjs. Leçon : une page bâtie en mémoire
  (setContent) ne charge ni les images ni les polices locales : écrire le fichier puis l'ouvrir en file://.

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
