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
Précisé le 22/12/2026 (séance du lot F) : la liste s'écrit donc aussi dans la partie 7 (« Séance iPhone en attente »), pas
seulement dans la demande de fusion, sinon aucune discussion ne la retrouve.

**Les règles d'écriture** :
- Une entrée **datée** par ajout (JJ/MM/AAAA), avec sa **source** (fichier, commit, ou « dit par Corentin »).
- **On n'efface pas.** Si une entrée est fausse ou dépassée, on ajoute une ligne « Corrigé le … : … ».
- **Aucun fait inventé.** Pas sûr ? Écrire « à vérifier ».
- Séparer ce qui est **constaté** de ce qui est **proposé** (le mot « proposition » est écrit).
- Français simple, pas de jargon sans explication. Chaque ajout se note aussi dans la partie 10.

**Le journal par semaine (Corentin, 24/12/2026)** : ce fichier reste court, le détail va dans la page de la semaine.
- **Où écrire** : une entrée par sujet terminé, à la fin de `docs/studio/journal/AAAA-SNN.md` (NN = numéro de la semaine, `date +%G-S%V`).
  La page n'existe pas encore ? La créer sur le modèle de la précédente. Deux entrées en conflit : garder les deux.
- **Modèle** (5 lignes au plus, on saute les lignes vides, sauf la dernière) :
  `### JJ/MM · <le sujet en français simple> (<version>, <lien de la demande>)`, puis `- Pour le joueur :` (ou `- Pour le studio :`) ·
  `- Décision :` (les mots de Corentin, entre guillemets) · `- Erreur réparée :` · `- Leçon :` · `- Reste à vérifier :` (« rien » si c'est le cas).
- **Ce qu'on n'écrit pas** : les essais ratés sans leçon, les détails de code, les noms de branches, les mesures déjà notées ailleurs, le
  récit des échanges. Un lien mène au détail technique (demande de fusion, `docs/studio/mesures/`).
- **Page publique** (dépôt du jeu) : rien de personnel, aucun secret.
- **Ici** : une leçon importante s'écrit aussi en une ligne dans la bonne partie (4 à 7, 9) ; un point à essayer sur iPhone, dans la partie 7.
- **Chaque lundi**, la tâche du Mac « ranger-journal-de-bord » écrit le résumé de la semaine finie (partie 10) et ouvre la page suivante.
- « Partie 10 », dans un texte d'avant le 24/12/2026, veut dire ces entrées détaillées. L'ancienne règle est dans l'archive de décembre.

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
- **Mesurer avant de proposer un réglage de difficulté** (23/12/2026, D1) : `serie()` de `src/moteur/tapis-libre-robots.ts` (un
  débutant simulé contre chaque niveau) chiffre chaque variante en 1 à 2 minutes ; le « temps humain strict » décrit d'abord à
  Corentin aurait rendu l'ordinateur bien trop faible (Folkstyle niveau 3 : 23 → 93 %).
  Au moins 1 000 combats par case : à 40 combats, le débutant gagnait 57 % en Folkstyle niveau 3 ; à 2 000, 40 % (0.137.19).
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

Ajout du 22/12/2026 (rangement ; « l. N » = ligne de `docs/studio/archives/journal-de-bord-2026-12.md`) :
- **Mesurer la fluidité** : noter la charge du Mac (`uptime`) avec chaque mesure et refaire un contrôle au calme avant d'annoncer
  un chiffre ; Mac chargé : alterner ancienne et nouvelle version dans les mêmes conditions (l. 179-181, 187-189).
- **Mesurer avec Playwright sans fenêtre** (`channel: 'chromium'`, carte graphique du Mac) : le navigateur intégré tombe à
  ~1 image/s quand la discussion n'est pas à l'écran, et SwiftShader (rendu logiciel) est inutilisable (l. 124, 155-158).
- **Relecture adverse par un assistant** après les tests : elle trouve de vrais défauts que les tests ne voient pas (9 sur F2.2,
  un sur F5) ; le test qui échoue d'abord montre si la correction touche bien le cas visé (l. 152-154, 185-186).
- **Lire l'heure sur le Mac** (`date`) avant de l'écrire dans un carnet (l. 189).
- **Changer de discussion** après 2 ou 3 gros chantiers : trop longue, elle ne peut même plus faire compter une autorisation
  (l. 206-208).
- **Branche « documents seulement »** : la fusionner souvent, ou verser ses documents sur main par une petite demande de
  fusion ; sinon elle prend du retard sur main (l. 217-218).
- **Reels publiés par vidIQ** : vidéo dans la bibliothèque, puis brouillon, puis publication avec l'accord de Corentin sur le
  brouillon le jour même ; une publication programmée prévoit donc un « oui » le jour J (l. 44-46).

Ajout du 24/12/2026 (passage au journal par semaine ; « l. N » = ligne de `docs/studio/archives/journal-de-bord-2026-12.md`) :
- **Prouver que deux versions dessinent la même chose** : figer le hasard, l'horloge et l'ordre des téléchargements (`FIXE=1`,
  `outils/anim-cote-a-cote/`), et faire un passage témoin, la même version deux fois (l. 415).
- **Essayer un contrôle avec un défaut posé exprès** : un rapport tout vert ne prouve rien tant qu'on ne l'a pas vu se déclencher (l. 405).
- **Plusieurs essais en parallèle** : une base commune donne d'abord à chacun son fichier et son bloc de réglages (l. 486).
- **Une séance iPhone = une page à cocher**, avec un bouton pour copier les réponses (l. 433).
- **Avant de retirer un effet sur un retour de Corentin**, demander « retirer ou améliorer ? », film à l'appui (l. 459).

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

Ajout du 22/12/2026 (rangement ; « l. N » = ligne de `docs/studio/archives/journal-de-bord-2026-12.md`), toutes **en rodage** :
- Fiche d'un personnage : ses cartes dessinées par le jeu et son modèle 3D seul qui tourne, pour un diaporama ou un Reel
  (`outils/fiche-perso/`, 16/12 ; l. 64-66).
- Mixage voix + musique sur le Mac avec ffmpeg (voix calée par plan, musique baissée, -14 LUFS) : aucun crédit d'assemblage
  (16/12 ; l. 72-76).
- Nouveau personnage 3D par l'API Meshy, puis `outils/squelette-meshy/convertir.py` (14/12 ; l. 54-55).
- Séquence de mesure de 90 s rejouée à l'identique (`src/moteur/tapis-libre-mesure.ts`, Pause › Réglages › Diagnostic ou
  `?mesure`), sur les 9 tranches de 10 s de la grille de ChatGPT (22/12 ; l. 143-145, 147-158).
- Instants des règles calculés d'avance (`src/moteur/bassins-cuits.ts`, `npx tsx outils/clips/cuire.ts --bassins` ; un test dit
  si la table est périmée) : combat identique au bit près, 4,5 s de calcul ramenées à 52 ms (22-23/12 ; l. 171-175).
- Trouver la cause d'un gel : `TRACE=1` de `outils/mesure-f2/mesurer.mjs` (trace Chrome + sonde WebGL image par image),
  `lire-trace.mjs`, repères `wbc:` du jeu, puis un profil du processeur ; le gel de départ venait du son, pas de la 3D
  (WBC-11, 22/12 ; `docs/studio/mesures/wbc11-2026-12-22/`).
- **Placer un gel inévitable** (23/12/2026) : pendant une barre réglée sur l'horloge, jamais pendant un écran qui attend un minuteur
  (le logo) : sinon tout ce qui suit est retardé (son au premier toucher, `docs/studio/mesures/son-premier-toucher-2026-12-23/`).

Ajout du 24/12/2026 (passage au journal par semaine ; « l. N » = ligne de `docs/studio/archives/journal-de-bord-2026-12.md`) :
- **Jeu en ligne** : un seul téléphone (l'hôte) décide comment le combat a fini (l. 289) ; le relais public jette ce qui dépasse
  10 messages par seconde et par téléphone, compter les messages partis et arrivés (l. 465) ; un délai se règle au délai mesuré (l. 479).
- **Horloge de Playwright** : elle suit le vrai temps tant qu'on ne l'arrête pas (`pauseAt`) (l. 411).
- **Nouvelle finition d'une prise** : garder le début et la fin déjà relevés, inventer seulement le milieu (l. 421).
- **Filmer le sol sans jouer un combat** : `outils/atelier-sol/` (l. 489).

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

Ajout du 22/12/2026 (rangement ; « l. N » = ligne de `docs/studio/archives/journal-de-bord-2026-12.md`) :
- **26** (18/12) Trois refontes d'écran du monde fusionnées sans repasser le robot (`essai.mjs`) : environ 70 faux défauts, il ne
  gardait plus rien. Réparé (0 défaut sur la 0.134.0). Règle proposée : qui change un écran du monde repasse le tour complet du
  robot et l'adapte dans la même demande de fusion (l. 91-99).
- **27** (22-23/12) Un chiffre de fluidité « avant » déjà donné à ChatGPT a dû être corrigé : mesuré sur un Mac chargé (4,4 i/s
  contre 10,8 au calme). Règle : partie 4, « Mesurer la fluidité » (l. 179-181).
- **28** (22/12) /relais existait en trois copies, dont deux chargées ensemble. Réparé : un seul texte (dépôt = compte =
  studio-commun), plugin claude.ai désactivé par Corentin (décision n° 48 de studio-commun). Règle proposée : une méthode = un
  seul texte, ses copies se comparent par empreinte (l. 138-140).
- Même leçon que le n° 11 (22-23/12) : les à-coups au premier usage d'une prise venaient des règles, pas de la 3D (l. 171-175).
- **29** (22/12, D1 étape 1) Les scènes du robot (`allerScene`) ne s'appliquaient plus (le jeu remplace l'adresse avant le rechargement) : les missions de `GUIDAGE=1` n'étaient plus essayées. Réparé (page neuve avec la scène dans l'adresse), et la scène du champion suit D2.

Ajout du 24/12/2026 (passage au journal par semaine ; « l. N » = ligne de `docs/studio/archives/journal-de-bord-2026-12.md`) :
- **30** (23/12) 21 photos sur 23 de /captures montraient « Créer mon lutteur », et chaque passage demandait un compte anonyme au vrai
  serveur. Réparé : le rapport signale deux photos identiques, plus aucun appel au serveur (l. 403).
- **31** (23/12) La carte gagnée à New York était dans la sauvegarde, jamais montrée. Règle : une récompense se vérifie à l'écran (l. 446).
- **32** (23/12) « 57 % » annoncé à Corentin sur 40 combats seulement ; remesuré, 40 %. Règle : dire sur combien de combats (l. 438).
- **33** (23/12) Le combat au chrono en ligne présenté comme jouable alors qu'il n'a plus d'entrée depuis la 0.136.1. Règle : ouvrir un mode
  avant d'en parler (l. 471).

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

Ajout du 22/12/2026 (rangement ; « l. N » = ligne de `docs/studio/archives/journal-de-bord-2026-12.md`) :
- **« Mon lutteur » ouvert depuis le casier du Vestiaire** : recouvert par le bandeau « Menus » du monde, qui cache son bouton
  Retour ; trouvé par le robot, pas corrigé au 22/12 (l. 108-110).
- **Tenue choisie au casier** qui s'impose au personnage 3D : seulement sur `monde-ouvert` (commit `46fcc457`), pas dans main ;
  tenue « générale » encore à dessiner (l. 111-116).
  Corrigé le 23/12/2026 : dans main depuis la 0.137.7 (D4, commit `1c61d281`, `tenueDuCasier`), chez les joueurs depuis le 23/12.
- **Monde sur iPhone** : chargement jamais mesuré, pieds qui glissent (l. 115-116).
- **Tapis à deux, vrais iPhone** : classé sur le tapis (file `attenteTapis`) et défi par code de 5 lettres jamais essayés entre
  vrais joueurs (l. 16-20) ; commande de l'invité valable 0,3 s, à mesurer sur un vrai relais (l. 193-194). Mesuré le 23/12 sur le Mac : voir l'entrée « l'invité ne perd plus ses commandes ».
- **Mac sans sauvegarde Time Machine** (prévue début janvier) (l. 136-137).
- **Robot `GUIDAGE=1`** (22/12, D1 étape 1) : défauts déjà là, non corrigés : bouton « Quad » (il voit « Trottinette ») et message « Bêta 2.0 ». L'objectif de la mission 19 parle encore du « niveau Légendaire » (combat BD) alors que le combat se joue sur le tapis : texte à revoir avec Corentin.
  Corrigé le 23/12/2026 : les textes des missions 19 et 20 parlent maintenant du tapis (choix de Corentin, QCM).

**Séance iPhone en attente** (ajout du 22/12/2026, lot F ; source : description de la demande de fusion #329). Sur la version de
test, avec un vrai iPhone ; un point vérifié par Corentin sort de cette liste (règle de la partie 1), avec une ligne dans la partie 10.
Séance faite par Corentin le 23/12/2026 (0.137.17) : points 1 à 16, 18 et 19 vérifiés et sortis d'ici (partie 10 ; 4G sans chiffre). Restent :
17. **Compte d'essai seulement** : « Supprimer mon compte » (« Plutôt me déconnecter », puis SUPPRIMER).
19 bis. **Son** : la musique d'une autre appli n'est pas coupée tant qu'on n'a pas touché le jeu.
20. **Animation des lutteurs (essai)** : un vrai combat avec l'option (la séquence de mesure est faite le 23/12 au soir, partie 10), et
regarder les feintes : celui qui se fait feinter se jette en défense, bras tendus, puis revient en garde (0.137.23).
21. **Essai Tokyo** : le chiffre de ESSAI › « Mesurer la fluidité » (l'essai lui plaît, le chiffre n'est pas noté).
23. **Les trois gardes** : un combat contre Cocoach, Pedro, le Rival. **La musique** : un combat serré jusqu'au bout, avec le son.
27. **De la prise au sol (0.140.0)** : Tapis Libre, réussis un Tour de hanche, un Bras roulé, un Soulevé : le passage au sol se fait-il d'un seul
mouvement ? **Soulevé bloqué** : il serre, tire, lâche. **Réflexe** : célèbre, puis attaque avant la fin.
28. **Menu simplifié (0.141.0)** : le retrouver à l'ouverture ; Profil › Menu classique, puis Réglages › Jeu › « Menu simplifié » pour
revenir. Téléphone tenu debout : reste-t-il une bande sombre vide au bout du menu, comme sur l'ancien le 25/12 ?
29. **Provocation et danse du laamb (0.142.0)** : en Lutte libre puis en Folkstyle, le bouton « Provoc » sous la licence ; la danse
    choisie dans Mon lutteur › Célébrations, en combat et après une victoire.
30. **Le sol et le combat à deux (0.143.0)** : dans chaque style, arrête une attaque aux jambes (points ?), puis Ceinture et Bascule. À deux
    téléphones : trois combats par style, puis changez d'hôte. Celui qui rejoint se sent-il à égalité ? New York : le plan est-il clair ?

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

Ajout du 22/12/2026 (rangement ; « l. N » = ligne de `docs/studio/archives/journal-de-bord-2026-12.md`) : idées laissées par les discussions closes. Le combat de chaque Lutte du
monde (laamb et sambo d'abord), la lutte au sol, la gréco et la plage (l. 16-20) ; voir et rencontrer les vrais joueurs
connectés dans le Nexus, un Classé pour le Cercle de Poussière (l. 36-38) ; le Reel « Pedro, le gardien », à publier si
Corentin le veut (l. 86-87).

---

## 10. Semaine par semaine

Les grosses tâches seulement, 10 lignes au plus par semaine ; le détail est derrière le lien. La plus récente en haut.

### Semaine 53, du 28/12/2026 au 03/01/2027 (en cours) : [le détail](journal/2026-S53.md)
- **Prises au choix** (à l'essai) : la Souplesse, et le Tour de hanche en tête à la place du Bras à la volée (0.157.0, nom corrigé en 0.157.1).

### Semaine 52, du 21 au 27/12/2026 (en cours) : [le détail](journal/2026-S52.md)
- **Tapis Libre** : fluide, plus de gel au départ ni de blocage au chargement (0.137.5 à 0.137.9).
- **Monde ouvert** : les grands combats de Saint-Barth et de New York se jouent sur le Tapis Libre (0.137.8 à 0.137.20).
- **Combat au sol** : les lutteurs se placent selon la situation, trois gardes, musique qui monte (0.138.0).
- **En ligne** : plus de messages perdus, l'invité peut se défendre au duel éclair (0.137.22 à 0.137.25).
- **Menu simplifié** pour tous (0.141.0) ; le menu classique reste au choix. En essai, éteinte : animation des lutteurs (0.137.16 à 0.137.23).
- **Studio** : Studio WBC lancé avec sa bibliothèque privée ; fusion directe quand tout est au vert ; journal par semaine.
- **Combat debout** : les lutteurs s'accrochent, l'attaque part d'un seul mouvement, nouvelle règle du bord (0.139.0) ; la prise mène au sol sans coupure (0.140.0).
- **Chez les joueurs** : 0.138.1 depuis le 24/12 ; combat au sol et poids des corps essayés sur iPhone (« C'est bon », point 22 sorti).

### Avant la semaine 52
- Du 16 au 24/12/2026, entrées d'origine mot pour mot : [archive de décembre](archives/journal-de-bord-2026-12.md).
- Jusqu'au 19/12/2026 : [archive d'avant](archives/journal-de-bord-jusqu-au-2026-12-22.md) (200 Ko : y chercher un mot, ne pas l'ouvrir en entier).
