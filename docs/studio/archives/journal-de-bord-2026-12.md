# Journal de bord : archive des rangements de décembre 2026 (mot pour mot)
Source : `docs/studio/JOURNAL-DE-BORD.md`. Chaque rangement (lundi et jeudi, règle de Corentin du 22/12/2026) ajoute ses entrées à la fin, sous un repère « Rangement du … » ; ce qui est déjà écrit ici ne change jamais.
Ne pas lire en entier : chercher un mot avec `grep -n`. Le résumé et les entrées récentes sont dans `docs/studio/JOURNAL-DE-BORD.md` ; l'archive d'avant est `journal-de-bord-jusqu-au-2026-12-22.md`.

## Rangement du 22/12/2026 (soir) : lignes 388 à 612 du journal (main 8e7c1fcb), copiées sans rien retaper par Studio · Organisation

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

