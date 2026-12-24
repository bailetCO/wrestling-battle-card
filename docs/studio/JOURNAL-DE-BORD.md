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

Ajout du 22/12/2026 (Corentin, QCM) : **pour que le journal grossisse moins vite**
- **Entrée courte** : 8 lignes au plus (environ 1 Ko). Le détail (ce qui a été fait, chiffres, fichiers touchés) va dans la
  demande de fusion ou la passation de studio-commun ; l'entrée donne le lien.
- **Modèle fixe** (on saute les rubriques vides) : `### JJ/MM/AAAA — <discussion> (<branche>)`, puis `- Fait :` une ligne et
  son lien · `- Appris :` · `- Erreur et réparation :` · `- Règle de Corentin :` (ses mots, entre guillemets) · `- À vérifier :`.
- **Leçon remontée** : une leçon importante s'écrit aussi tout de suite, en une ligne datée, dans la bonne partie
  (4 façons de travailler, 5 compétences, 6 erreurs, 7 points fragiles, 9 idées).
- **Rangement le lundi et le jeudi** : voir la partie 10.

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
22. **Combat au sol (0.138.0)** : après une projection, il reste sur le dos et l'autre vient en travers ; « Plaquer » et « Sortir » ; après une
amenée, il finit à plat ventre ; la roulade avance sur le tapis ; on se relève par étapes. Et une prise tout près du bord : 1 point, retour au centre.
    **Le poids des corps (0.138.1)** : au sol, touche hors du doré exprès, dessous puis dessus : l'autre est soulevé et rappuie.
23. **Les trois gardes** : un combat contre Cocoach, Pedro, le Rival. **La musique** : un combat serré jusqu'au bout, avec le son.
24. **Vitesse des gestes** : Réglages › Jeu, essayer Normal, Traînée, Étirement (un combat chacun), et dire lequel garder.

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

## 10. Mises à jour du journal

**Historique rangé (22/12/2026, Studio · Organisation ; décision n° 29 de Corentin, question 10 « Ranger les deux »).** Le
tableau de cette partie et les entrées datées jusqu'au 19/12/2026 (lignes 367 à 2174 d'avant le rangement, 200 Ko) sont
dans `docs/studio/archives/journal-de-bord-jusqu-au-2026-12-22.md`, mot pour mot : ne pas l'ouvrir en entier, y chercher un
mot avec `grep -n`. **Règle de roulement** : quand ce journal dépasse 60 Ko, les entrées les plus anciennes partent dans une
nouvelle archive datée (on coupe par position, on copie sans retaper, on prouve) ; une archive n'est jamais modifiée après
coup. Les nouvelles entrées s'ajoutent à la fin, comme avant.

**Corrigé le 22/12/2026 au soir (Corentin, QCM : rangement « chaque Lundi et Jeudi »).** On n'attend plus les 60 Ko. Chaque lundi
et chaque jeudi, la tâche du Mac « ranger-journal-de-bord » prépare le rangement : les entrées du haut de cette partie qui ont
plus de 3 jours partent mot pour mot dans `docs/studio/archives/journal-de-bord-AAAA-MM.md` (un fichier par mois ; chaque
rangement s'ajoute à la fin, rien de déjà écrit n'y change), après que leurs leçons ont été remontées en une ligne dans les
parties 4 à 9 ; trois preuves, puis une demande de fusion que Corentin valide par sa carte. Premier rangement de ce genre, fait
à la main parce que le journal dépassait 60 Ko : les entrées du 16 au 22/12 (lignes 388 à 612) sont dans
`journal-de-bord-2026-12.md` ; seule l'entrée du lot F (discussion en cours) reste ici.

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
- Ajout du 23/12 : 0.137.7 chez les joueurs le 23/12 à 0 h 24 UTC, « Publier le jeu » lancé à la main (exécution 51207680683).
- À reporter dans la skill /publier (étape 10b) et sa copie de studio-commun (`competences/publier`) : les deux ensemble.
- Reporté le 22/12/2026 au soir par Studio · Organisation (#332) : /publier étape 10b et sa copie de studio-commun, identiques.

### 22/12/2026 — D1, étape 1 : Cocoach au bunker sur le Tapis Libre (claude/d1-tapis-libre-609e09)
- Fait : missions 19 et 20, le combat de Cocoach se joue sur le Tapis Libre (lutte libre, force imposée, gains inchangés),
  l'avantage plafonné du niveau de Mon lutteur (config.ts, `tests/tapis-monde.test.ts`) ; version de test 0.137.8.
- Règle de Corentin : QCM du soir, « Combats du monde », « +0,5 % par niveau », Cocoach « Imposée par la mission ».
- Appris : le Tapis Libre se règle déjà par `AdversaireTapis` (coachs du Nexus) ; deux options suffisent (atouts, imposé).
- Erreur et réparation : scènes du robot non appliquées (partie 6, n° 29) ; nouveau mode `BUNKER=1` (victoire forcée).
- À vérifier : la séance iPhone de Corentin (gel de départ WBC-11, sensation de l'avantage), avant les étapes 2 et 3.
- Ajout du 23/12 : les textes du bunker parlent du tapis (QCM, choix recommandés) ; corrige le point « niveau Légendaire » de la partie 7.

### 22/12/2026 — Séance iPhone du lot F rangée dans la partie 7 (claude/seance-iphone-journal)
- Fait : les 7 points de la séance iPhone du lot F (description de #329) et celui de D1 recopiés dans la partie 7,
  liste « Séance iPhone en attente » ; précision ajoutée à la règle de la séance iPhone (partie 1).
- Appris : une séance iPhone écrite seulement dans une demande de fusion n'est relue par aucune discussion.
- Règle de Corentin : « la séance iphone sera récupérer par les autres discussion ? (existante et future) », puis « Oui, ajoute-les ».

### 22/12/2026 — WBC-11 : le gel de départ du Tapis Libre venait du son (claude/wbc11-gel-depart)
- Fait : trace Chrome et sonde du dessin dans l'outil de mesure (`TRACE=1`), repères `wbc:` dans le jeu ; le haut-parleur
  s'ouvre pendant « Le tapis se déroule… » (`preparerSon`) ; version 0.137.9. Mesures : `docs/studio/mesures/wbc11-2026-12-22/`.
- Appris : le gel (615-668 ms) était l'ouverture du haut-parleur au premier son (coup d'envoi), 593 ms d'un bloc ; chez un
  joueur qui a touché les menus, il s'ouvre avant. Après : pire image du départ 18 à 44 ms, chargement pas plus long, 10-2.
- Règle de Corentin : « Oui, lance-la » (correction de WBC-11, le 22/12 au soir).
- Appris aussi : mesurer avant de croire. Les hypothèses de la fiche (dessin, ombres, textures) étaient fausses.
- À vérifier : la séance iPhone (point 9 de la partie 7).

### 23/12/2026 — D1, séance iPhone de l'étape 1 : le sol du Tapis Libre (claude/d1-sol-humain)
- Fait : l'ordinateur au sol réagit en temps humain (0,2 s, appui au bord de sa zone), lutte libre et Folkstyle, partout ; le tombé
  expliqué dans les Règles et par Cocoach après un tombé au bunker (`tests/tapis-sol-ia.test.ts`).
- Règle de Corentin : « test tout marche » ; QCM « Temps humain, partout », « Au bord, libre + Folkstyle », « Accepter plus facile ».
- Appris : un QCM de réglage montre les chiffres de chaque niveau touché, pas seulement du niveau en cause (le niveau 2 a bougé le plus).
- À vérifier : Cocoach champion sur iPhone après ce réglage ; le Folkstyle (niveaux 2 et 3 plus faciles) à juger à l'étape 2 (USA).

### 23/12/2026 — Nuit, documents périmés et méthodes (claude/nuit-docs-ba5fd4)
- Fait : corrections datées : plan Prime Time (compte fait en 0.135.20), partie 7 (tenue du casier dans main, point 8 fait,
  séance du 19/12 en points 10 à 18), publication de la 0.137.7 ; registre de studio-commun à jour (commit `1503c59`).
- À vérifier : le journal dépasse 60 000 octets ; le rangement du jeudi 24/12 s'en charge.
- Ajout : STUDIO-07, les textes périmés des méthodes corrigés (T4 à T10 : /fin-etape, /publier, /captures, /promptcheck,
  /nouveau-lutteur, /verifier-cahier, /avant-lancement ; T21 : CLAUDE.md) ; état dans `competences/textes-perimes.md` (studio-commun).
- Ajout : le son se prépare pendant la barre de chargement (0.137.12) : premier toucher 17 à 67 ms au lieu de 0,9 à 1,5 s (Mac chargé) ;
  appris : préparé pendant le logo, il retardait tout le chargement. Étude WBC-RELAIS : `missions/WBC-RELAIS.md` (studio-commun).

### 23/12/2026 — Rangement de decisions-suite.md (claude/rangement-decisions-suite-23-12)
- Fait : `docs/monde-ouvert/decisions-suite.md` 40 415 → 25 301 octets : les décisions du 7 au 10/12 et la liste « En attente » du
  10/12 sont mot pour mot dans `docs/monde-ouvert/archives/decisions-suite-resume-du-2026-12-07-au-2026-12-10.md` (trois preuves, n° 339).
- À vérifier : ces décisions ne se lisent plus ligne à ligne dans le résumé : les chercher dans l'archive (`grep -n`).

### 23/12/2026 — Nuit, menu lot A : le nouvel accueil derrière une option éteinte (claude/nuit-accueil-46188c, 0.137.14)
- Fait : trois panneaux, barre du bas, quatre rubriques vers les écrans actuels ; option `?accueil=nouveau` (admin : Réglages › Jeu).
  Tableau et preuves : `docs/studio/MENU-LOT-A.md` ; recette `outils/menu-lot-a/recette.mjs` (14/14, 11 tailles, hors ligne).
- Appris : la version construite lancée en local parle au vrai serveur (compteur « 1 joueur en ligne ») ; la recette coupe
  maintenant tout réseau extérieur (`contexte.route`). Preuve « option éteinte = rien ne change » : photos main et branche à 0 pixel près.

### 23/12/2026 (nuit) — D1, étape 2 : les grands adversaires sur le Tapis Libre (claude/d1-etape2)
- Fait : gardiens, Rival, Toto, Île des Lutteurs, arènes de New York et duels des USA (Folkstyle) sur le tapis, socle commun
  `src/page/ecrans/monde-tapis.ts`, gains copiés branche par branche de fin.ts ; robot `MONDE_TAPIS=1` ; demande de fusion ouverte.
- Règle de Corentin : accords de nuit « D1 étape 2 » (à juger, rien fusionné), « Vert et invisible ».
- Erreur et réparation : à l'étape 1, Cocoach avait sur le tapis le modèle 3D du Rival (« rival » n'est pas Cocoach) ; corrigé, et
  un autre coach au bord du tapis quand l'adversaire est Cocoach.
- Appris : sous très forte charge du Mac (127), l'appui tactile de Playwright attend la page plus de 30 s : attente de 3 min dans le robot.
- À vérifier : la séance iPhone de Corentin sur les six combats (niveaux, modèles génériques, Folkstyle à New York).
- Ajout : contrôles de ChatGPT (réunion 6) dans le robot, tout vert : défaite puis revanche, pas de gain en double, Île sans revanche.
- Ajout (matin) : Corentin « fusionne Saint-Barth d'abord, garde New York sur la branche » : Saint-Barth fusionné seul (0.137.15),
  New York reste sur #343 ; le robot n'essaie Enzo que si les duels sont allumés dans la configuration.

### 23/12/2026 — /captures réparé, CLAUDE.md rangé (claude/dev-local)
- Fait : `scripts/captures.mjs` crée son lutteur, photographie couché (844 × 390) 32 écrans, le nouvel accueil et un combat entier ;
  plus aucun appel au vrai serveur. `CLAUDE.md` 8 363 → 7 989 octets, version d'avant mot pour mot dans `docs/studio/archives/CLAUDE-2026-12-23.md`.
- Erreur et réparation : on croyait seule l'étape « combat » cassée ; en fait 21 photos sur 23 montraient « Créer mon lutteur », et
  chaque passage demandait un compte anonyme au serveur. Le rapport signale maintenant deux photos identiques.
- Appris : un rapport tout vert ne prouve rien tant qu'on n'a pas vu le contrôle se déclencher : celui des bords ne voyait plus aucun
  défaut (relecture). Essayer un contrôle avec un défaut posé exprès, et regarder la planche entière au moins une fois.
- Règle de Corentin : « je valide toute tes question et prend le choix de tes recommendation » (choix 19 et 20 de la nuit).

### 23/12/2026 — Nuit, WBC-ANIM étape 1 : prototype d'animation à juger (claude/nuit-anim-9804fc, rien fusionné)
- Fait : trois couches en garde derrière `?anim=couches` ; audit `docs/studio/WBC-ANIM-AUDIT.md` ; combat identique (5 400 pas), 60 i/s ; ChatGPT 5,7 → 7,7 sur 10.
- Appris : l'horloge de Playwright suit le vrai temps tant qu'on ne l'arrête pas (`pauseAt`) ; les gardes sont sur la pointe des pieds
  (une cinématique inverse garde la hauteur de contact du clip) ; le gabarit est à plat : `retargetClip` y déforme (39°), inutile chez nous.
- Ajout (matin) : Corentin garde le prototype ; il entre dans la version de test (0.137.16) derrière Réglages › Jeu › « Animation des
  lutteurs (essai) », administrateur seulement, éteinte. À vérifier par lui : la fluidité sur iPhone (Diagnostic de la Pause, sans puis avec).
- Appris : pour prouver que deux versions dessinent la même chose, figer le hasard, l'horloge et l'ordre des téléchargements (`FIXE=1`,
  `outils/anim-cote-a-cote/`) et comparer ce qui part à la carte graphique ; un passage témoin (la même version deux fois) est indispensable.

### 23/12/2026 — Matin, WBC-ANIM étape 2 : la simple jambe à trois finitions (claude/anim-simple-jambe)
- Fait : « Tourner » et « Renverser » s'ajoutent à la prise d'aujourd'hui (« Faucher »), chacune à son tour, sous la même option éteinte.
  Affichage seulement : combat identique sur 3 600 relevés.
- Appris : composer une finition prend moins de temps quand elle garde le début et la fin de prises déjà relevées (même durée, mêmes
  instants forts) : seul le milieu est à inventer, et les règles n'ont rien à savoir.
- Ajout (séance iPhone) : Corentin garde les trois ; elles entrent dans la version de test (0.137.18), option éteinte.
- Appris : un diagnostic qui se tait quand une option est éteinte prête à confusion : il écrit maintenant « allumée » ou « éteinte ».
- Erreur et réparation (relecture) : le test des places de fin oubliait le corps couché (0,64 m d'écart) ; il passe par `bassinsCalcules`.

### 23/12/2026 — Séance iPhone de la 0.137.17, puis publication (claude/dev-local)
- Fait : Corentin a rempli la page « Séance iPhone du 23/12 » : 26 points répondus sur 27, aucun « Problème ». Il a validé la 0.137.17 dans
  le tableau de bord ; publication lancée par la discussion (sa règle du 22/12).
- Mesuré (un passage) : 59,9 images/s, garde « pire » 34 ms (but : 100), 0 ms de ralenti : WBC-11 est réglé sur un vrai iPhone
  (`docs/studio/mesures/iphone-0.137.17-2026-12-23/`).
- Ses choix : nouvel accueil « Pareil » (ni plus clair ni moins clair) ; simple jambe « Garder les trois » ; Tokyo « Ça me plaît ».
- Appris : une page à cocher (boutons, notes, « Copier mes réponses ») rend toute la séance en un seul message.
- À vérifier : l'animation des lutteurs, pas encore essayée ; son « Je n'ai rien remarqué » sur les feintes est donc à redemander.

### 23/12/2026 — D1, New York sur le Tapis Libre, en Folkstyle (claude/d1-etape2, 0.137.19)
- Fait : arènes de quartier et duels des missions 28 à 30 sur le tapis, après le « Oui » de Corentin ; aucun chiffre changé.
- Erreur et réparation : le « 57 % » du Folkstyle niveau 3, annoncé et écrit au cahier des charges, venait de 40 combats seulement ;
  remesuré (40 %) et corrigé.
- Outil : robot `MONDE_TAPIS=ny` (Tyrell, Enzo, Cocoach, Brody ; `SEUL=` pour un seul), scènes d'aperçu `usa-arene`, `usa-cocoach`, `usa-brody`.
- À vérifier : New York sur l'iPhone de Corentin ; les quatre autres arènes et la seule revanche, pas jouées par le robot.

### 23/12/2026 — Soir, séance iPhone de la 0.137.19 : la carte de New York ne se montrait pas (claude/dev-local, 0.137.20)
- Trouvé par Corentin : après sa victoire à New York, il voit l'expérience de son lutteur mais pas la carte Épique. Le code l'ajoutait bien ;
  rien ne la montrait au retour (oubli présent depuis les arènes du 11/12). Réparé : la fenêtre « Carte gagnée » des gardiens de pont.
- Appris : le robot comptait la carte dans la sauvegarde sans regarder si le joueur la voit. Une récompense se vérifie à l'écran.
- Erreur et réparation : ma première version passait les contrôles du robot, mais la photo montrait la carte mélangée à la fête de la mission.
  Le retour montre maintenant une fenêtre à la fois : fête, carte, expérience, appel de Darius ; le robot contrôle cet ordre.
- Mesuré (un passage), animation allumée : 60 images/s, pire 37 ms, 0,34 ms par image (`docs/studio/mesures/iphone-0.137.19-anim-2026-12-23/`).
- Ses choix : Folkstyle clair, difficulté juste, Tokyo fluide, les trois finitions gardées ; la feinte ressemble à une pénalité : sursaut à retirer.

### 23/12/2026 — Soir, WBC-ANIM : le sursaut des feintes est retiré (claude/anim-simple-jambe, 0.137.21)
- Fait : Corentin, option allumée, lit une feinte comme « une pénalité ou une perte de contrôle » : le feinté ne sursaute plus (condition
  de la réunion n° 3). Option éteinte : jeu identique. Mesures et tableau : `docs/studio/WBC-ANIM-AUDIT.md`, § 10.
- Appris : ce qu'il décrit (bras tendus, jambe avant qui recule) est surtout le geste de celui qui feinte, présent aussi sans l'option :
  avant de retirer un effet sur un retour, mesurer d'où vient chaque mouvement décrit.
- Erreur et réparation : le sursaut durait 0,4 s, la feinte 0,3 s ; il était coupé net (bassin : 7 cm en 4 images). Retiré avec lui.
- Corrigé (le soir même) : il regardait le feinté (« B, il la reçoit ») et ne voulait pas retirer le sursaut mais l'améliorer : il revient
  exagéré en 0.137.23 (§ 11). Leçon : « on dirait un défaut » n'est pas « enlève-le » ; demander retirer ou améliorer, film à l'appui.

### 23/12/2026 — Tapis à deux : l'invité ne perd plus ses commandes (claude/relais-invite-9, 0.137.22)
- Fait : `envoiInviteHz` 15 → 9. Le relais broker.emqx.io jette ce qui dépasse 10 messages par seconde et par téléphone : 18 à 27 % des
  commandes perdues avant, 0 après (`docs/studio/mesures/relais-invite-9-2026-12-23/`). Deux tests simulent cette limite.
- Règle de Corentin : « Corrige le relais ».
- Appris : un relais public a une limite de débit ; compter les messages partis et arrivés, pas seulement le délai.
- À vérifier : sur deux iPhone. Même limite dépassée au duel éclair et au combat au chrono : corrigée en 0.137.24 (entrée suivante).

### 23/12/2026 — Duel éclair et chrono en ligne : sous la limite du relais (claude/relais-duel-chrono, 0.137.24)
- Fait (« Oui, corrige-les ») : duel, hôte 15 → 9 et invité 20 → 9 ; chrono, invité 15 → 9. Messages perdus au duel : 28 % (hôte) et 43 %
  (invité) avant, 0 après (`docs/studio/mesures/relais-duel-chrono-2026-12-23/`). Un test par mode ; outil : `outils/mesure-relais/`.
- Appris : le chrono en ligne n'a plus d'entrée dans le jeu depuis la 0.136.1. Vérifier qu'un mode s'ouvre avant d'en parler comme d'un
  mode joué : je l'avais annoncé à Corentin comme un mode en ligne ordinaire.
- Vu aussi : au duel, l'invité avait trop peu de temps pour se défendre de loin. Décidé et corrigé en 0.137.25 (entrée suivante).
- À vérifier : sur deux iPhone.

### 23/12/2026 — Duel éclair en ligne : 0,5 seconde pour la défense de l'invité (claude/duel-defense-invite, 0.137.25)
- Fait (« Oui, 0,5 seconde ») : l'attente d'une défense venue de l'autre téléphone passe de 0,35 à 0,5 s (`graceDefenseS`). Sur le vrai
  relais, l'invité arrête 38 % des prises au lieu de 12 % (hôte : 47 et 41 %) : `docs/studio/mesures/duel-defense-2026-12-23/`.
- Appris : un délai réglé sans réseau se vérifie au délai mesuré ; un test joue maintenant 60 duels à 0,18 s et compare les deux côtés.
- À savoir : avec un trajet de 0,25 s, l'invité reste désavantagé (simulation). À vérifier : sur deux iPhone, en 4G.

### 24/12/2026 — Combat 3D : le sol selon la situation et quatre essais réunis (claude/dev-local, 0.138.0)
- Fait : au sol, les corps suivent la règle (dos, ventre, roulade, relevé, tombé tenu), sortie pendant une prise ; trois gardes, musique qui
  monte, vitesse d'un geste (éteinte), simple jambe. Détail : cahier des charges, « Les lutteurs se replacent selon la situation ».
- Règle de Corentin : « l'action est arrêter et le point est donner à celui encore entièrement dans le cercle, sauf au sol ».
- Appris : cinq essais en parallèle se réunissent sans conflit si une base commune donne d'abord à chacun son fichier et son bloc de réglages.
- Erreur et réparation : un corps se retournait d'un coup quand son but tournait pendant un fondu (l'angle le plus court change de côté au
  demi-tour) ; l'écart se suit d'une image à l'autre (`tests/tapis-sol-affichage.test.ts`). Bras : toujours `REGLES.combat3d.clips.gabarit`.
- Outil : `outils/atelier-sol/` filme une situation du sol sans jouer un combat. À vérifier : tout sur un vrai iPhone (partie 7, points 22 à 24).

### 24/12/2026 — Le poids des corps au sol (claude/dev-local, 0.138.1)
- Fait (« Oui, lance », conseil de ChatGPT) : un essai raté au sol se voit. Celui du dessous pousse, l'autre est soulevé juste après lui
  (épaules : 3 cm avant, 20 à 24 après), rappuie ; frais, on pousse plus haut ; au tombé, le corps lâche. Affichage seulement.
- Appris : l'affichage peut lire un essai raté dans l'état (la recharge qui remonte d'un coup) sans toucher aux règles ni au message en
  ligne. Soulever un corps ne suffit pas : ses jambes doivent descendre d'autant (`garderAppuis`), sinon il flotte.
- Erreur et réparation : mes tests ne suivaient que le bassin ; la relecture a trouvé un pied qui sautait de 32 cm en une image. Le test
  suit maintenant toutes les pièces du corps, sur les vrais fichiers des scènes, frais et épuisé, des deux côtés.
- Outil : scénarios `poids-*` de l'atelier du sol. À vérifier : sur un vrai iPhone (partie 7, point 22).
