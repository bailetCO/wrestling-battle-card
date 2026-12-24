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

## Passage au journal par semaine, 24/12/2026 : lignes 48 à 55 (règles d'écriture) puis 468 à 714 (partie 10) du journal (main d01e3021), copiées sans rien retaper par Studio · Organisation

Ajout du 22/12/2026 (Corentin, QCM) : **pour que le journal grossisse moins vite**
- **Entrée courte** : 8 lignes au plus (environ 1 Ko). Le détail (ce qui a été fait, chiffres, fichiers touchés) va dans la
  demande de fusion ou la passation de studio-commun ; l'entrée donne le lien.
- **Modèle fixe** (on saute les rubriques vides) : `### JJ/MM/AAAA — <discussion> (<branche>)`, puis `- Fait :` une ligne et
  son lien · `- Appris :` · `- Erreur et réparation :` · `- Règle de Corentin :` (ses mots, entre guillemets) · `- À vérifier :`.
- **Leçon remontée** : une leçon importante s'écrit aussi tout de suite, en une ligne datée, dans la bonne partie
  (4 façons de travailler, 5 compétences, 6 erreurs, 7 points fragiles, 9 idées).
- **Rangement le lundi et le jeudi** : voir la partie 10.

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
