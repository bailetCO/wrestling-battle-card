# À faire (liste de Corentin, mise à jour le 30/11/2026)

Liste de travail entre les sessions. Une ligne cochée = fait et publié.

## Demandes du 29/11/2026 (soir)

### Corrections d'affichage
- [x] (publié en 0.44.0) Collection : un buff posé se voit sur la carte, en haut à gauche, sans l'ouvrir.
- [x] (publié en 0.44.0) Boutique : pièces et médailles restent affichées en haut pendant le défilement.
- [x] (publié en 0.44.0) Social : garder seulement ce qui concerne les amis (la boutique et le marchand « Transfert de lutteur » partent dans l'onglet Boutique) ; proposer d'inviter dans son clan (pas Mon Club, qui reste local).

### Transfert entre amis
- [x] (publié en 0.44.0) Cartes proposées triables, en grille de 3 colonnes comme la Collection.
- [x] (publié en 0.44.0) Bouton « Accepter le transfert » fixé en bas de l'écran (reste visible au défilement).
- [x] (publié en 0.44.0) Avant validation : page qui montre les deux cartes et leurs statistiques.

### Combat (fait par la session « Intégration mondiale WBC » ; Corentin prévient l'autre session de ne pas y toucher)
- [ ] ~~Deux illustrations dans le même tour~~ : annulé pour l'instant (Corentin, 29/11/2026).
- [x] (publié en 0.44.0) « Plus frais » sans point marqué : illustration n° 22 (arbitre bras à l'horizontale) ; s'il marque, l'illustration de son action.
- [x] (publié en 0.44.0) Zone de choix des actions plus petite (texte jaune réduit, mêmes cases), texte jaune : seulement les informations du joueur.
- [x] (publié en 0.44.0) Insignes de bonus et combos : plus petits, apparition éclair puis légèrement transparents, sans cacher les lutteurs.
- [x] (publié en 0.44.0) Bonus accumulés (sous la barre d'endurance) : petites pastilles qui ne réduisent pas la zone de combat ; un appui montre l'effet.

### Clans (gros chantier en ligne)
- [x] (C1 publié en 0.44.0, serveur en ligne depuis la 0.45.0) Section Clan dans Social : créer, rejoindre (recherche par nom + demande, ou invitation), inviter, afficher son clan. Condition : avoir créé son personnage (il s'affiche à côté du joueur dans la liste des membres).
- [x] (C2 chat publié en 0.45.0 ; C3 Interclub publié en 0.47.0 ; onglet Infos en 0.48.0) Onglets : Chat (discussion et échanges) · Clan (membres et rôles : Coach = créateur, Élève = membre depuis plus d'un jour, Stagiaire = nouveau) · Interclub (les 0 à 10 lutteurs du clan, la guerre en cours, y participer).
- [x] (C3, publié en 0.47.0) Lutteurs du clan : seulement des cartes Personnage, ajoutées par les membres, 10 au plus (volontaires choisis par le Coach et les adjoints quand c'est plein), 5 nécessaires pour lancer.
- [x] (C3, publié en 0.47.0) Guerre de clan chaque semaine = tournoi par équipe ; 1 participation par membre ; tournoi gagné = combats gagnés + 2 points ; perdu = combats gagnés. Les 5 duels toujours joués ; ordinateur normal, fort contre un autre clan (Corentin, 30/11/2026).
- [x] (30/11/2026, pas encore publié) Guerre de clan vérifiée : le serveur tire les numéros de hasard au début de la guerre et rejoue chaque duel à partir des choix du joueur (30 guerres simulées : même résultat que le téléphone ; tricheries refusées).
- [x] (30/11/2026) Test instable « deux téléphones » : vraie cause trouvée, un petit bug du jeu en ligne. Deux appuis rapides sur deux actions différentes faisaient sceller le 1er choix et dévoiler le 2e (faux « désaccord » chez l'ami). Corrigé : seul le 1er appui compte ; test de non-régression ajouté (40 passages sans échec, l'ancien code échoue 4 fois sur 5).
- [ ] Guerre de clan : vrai essai à plusieurs comptes (5 lutteurs dans l'Interclub), puis vérifier les récompenses du premier dimanche midi (6 décembre) et du premier mois (dimanche 27 décembre).
  - [x] (06/12/2026) Essai complet sur un faux serveur (2 pôles, 5 joueurs) : tirage de l'adversaire, résultats recomptés à l'identique, 5 tricheries refusées, récompenses de la semaine et coffres crédités une seule fois. Corrigé : un renvoi du résultat affiche « déjà joué ». Reste : contrôle des vrais crédits du 6 décembre (après 12 h 05) et du mois (27 décembre).
- [x] (C4, dans la demande de publication 0.48.0) Classement : onglet « Clans », clans classés par points (semaine en cours, semaine dernière, mois) ; récompenses du mois pour le top 10 (cartes Champion du Monde aux 2 premiers, légendaire au 3e).
- Choix de Corentin (29/11/2026) : 30 membres au plus ; le Coach et les Coachs adjoints (promus par le Coach) acceptent, invitent, excluent ; chat = messages et transferts de cartes, avec « Signaler », suppression d'un message par le Coach, 100 derniers messages gardés ; guerre contre des équipes de l'ordinateur (au hasard, ou 5 lutteurs piochés dans un autre clan existant) ; chaque membre choisit ses 5 lutteurs parmi ceux du clan au début de son tournoi ; récompenses en fin de semaine (au choix de Claude) ; chaque membre ajoute son propre personnage (un par membre). Plan validé le 29/11/2026 (C1 fondations, C2 chat, C3 guerre de clan, C4 classement). Récompenses de fin de semaine : chaque participant 50 pièces + 1 booster rare ; top 10 des clans + 1 booster épique ; 1er clan + 1 booster épique de plus. Compte obligatoire. Chat : filtre de gros mots, ni liens ni numéros, réglage « Masquer le chat » ; chat réservé aux 15 ans et plus (Corentin, 29/11/2026).

### Images
- [x] (publié en 0.44.0) Emblèmes des divisions de Corentin (public/ui/divisions/*.webp) à la place des emojis dans le Classement, le profil et l'accueil ; les emojis restent dans les phrases des notifications.

## Demandes du 30/11/2026
- [x] (publié en 0.48.1) Accueil verrouillé : plus de défilement, tout tient sur un écran ; messages du bas dans un seul bandeau.
- [x] (publié en 0.48.2) Paiement test Stripe réussi ; animation et résumé après un achat (fenêtre « Achat réussi ! »).
- [x] (publié en 0.48.2) « ! » des quêtes du jour seulement quand il y a du nouveau (quête réussie, quêtes renouvelées).
- [x] (publié en 0.48.3) Adresse de contact du jeu : WrestlingBatleCard@gmail.com (un seul « t », choix de Corentin).
- [ ] Avant les vrais paiements : Corentin crée sa micro-entreprise (prompt pas à pas donné le 30/11/2026), puis donne SIRET, adresse postale, mention de TVA et médiateur ; compléter mentions légales et CGV (test qui bloque s'il reste un « [À COMPLÉTER] ») ; puis passer Stripe en mode réel. D'ici là, Stripe reste en mode test.

## Audit avant la bêta (30/11/2026) : détails dans AUDIT_AVANT_BETA.md
Rapport fait, rien de corrigé. Corrections après validation de Corentin, une à une.

### À décider par Corentin
- [x] Quelles corrections faire avant l'ouverture : « tout le point 6 » (Corentin, 30/11/2026).
- [x] (0.54.0) Économie : toutes les recommandations P1 à P9 (Corentin, 30/11/2026). Levier suivant (booster par victoire) : pas encore.
- [x] (0.54.0) Mur de fin d'histoire : Cocoach Légendaire joué par l'ordinateur normal.
- [x] Ouverture de la saison sportive : niveau 10 du club (commentaire corrigé).
- [x] Prix des buffs : 100 / 200 / 450 pièces (Corentin, 30/11/2026).
- [x] Personnage Champion du Monde à la 12e nation (vérifié : c'était la 10e ; réglé le 30/11/2026, choix de Corentin).

### Corrections rapides proposées
- [x] (0.52.0) S1 code d'invitation des clans lisible par tous · S2 classements sans plafond de combats · S3 classement regroupé par idCoach · S4 limite d'appels de la fonction clan · S5 nom du lutteur non échappé · S6 durée minimale de guerre.
- [x] (0.52.0) B1 tournoi ou saison avec Mon Club vide (« Oups ») · B2 bulle de quête sur le booster · B3 4e action perdue au rechargement · B4 recherche en ligne sans bascule sur l'ordinateur · B6 bouton de quête vers Social au lieu de Boutique.
- [x] (0.52.0) Textes T1 à T7 (Darius qui se présente deux fois, Cocoach « légendaire » trop tôt, quête Esprit d'équipe, 4/5 combos, mot combo, Quoi de neuf 0.50/0.51, bonus de l'ordinateur dans Infos du clan) et détails.
- [x] (étape A, 0.55.0) B7 retouches d'affichage (badge Niv., haut des cartes en combat, puissance « · » du personnage, noms coupés, retour du défi de Cocoach, ponctuation, fondu de la recherche en ligne) ; prix des buffs 100 / 200 / 450.

### Après la bêta
- [ ] S6 et S7 complets : hasard de la guerre gardé par le serveur ; grades des cartes contrôlés par le serveur.
- [x] (30/11/2026) S8 filtre des pseudos : refusés à la saisie et par le serveur des clans, affichés « Coach » s'ils viennent d'un autre joueur (classements, amis, parrains, adversaire en ligne).
- [ ] S9 combats seulement par Firebase · S10 remboursements Stripe.
- [x] (étape B, 30/11/2026) B5 combat quitté (retour, rechargement) : « Quitter le combat ? » ; en tournoi, compté perdu.
- [ ] Rééquilibrer 14 lutteurs trop forts, 7 trop faibles, 4 qui dépendent du niveau (mesure du 30/11/2026).

> Corrections du point 6 publiées en 0.52.0 (30/11/2026) ; code d'invitation du clan vérifié par Corentin dans son clan.

## Demandes du 30/11/2026 (suite)
- [ ] **Illustrations personnalisées de la carte Personnage** (demande de Corentin, 30/11/2026, à planifier) : le joueur propose 1 ou 2 images pour sa carte (envoi d'images depuis le jeu) ; elles sont **vérifiées** avant d'apparaître (modération par Corentin) ; avec une seule image, elle sert pour les deux illustrations (carte et présentation). Une carte personnalisée **garde son illustration** tant que le joueur n'en envoie pas une nouvelle ; ce n'est **pas à chaque fusion** mais **à chaque montée de rareté** que le jeu propose d'envoyer une nouvelle image (précision du 30/11/2026). Cette proposition passe par **Darius** : il raconte une anecdote, ou demande au joueur une photo de lui en compétition, ou de sa dernière compétition. À prévoir : stockage des images (Firebase Storage), file de modération, cadrage automatique, règles (taille, format, contenu), affichage chez les autres joueurs (en ligne, clans).
  - [x] Étape 1 (30/11/2026) : envoi de 1 ou 2 photos depuis « Mon lutteur » (comptes connectés seulement, accord du joueur, accord d'un parent avant 15 ans), en attente dans Firebase. Choix de Corentin : photo telle quelle dans le cadre de la rareté ; seuls les joueurs connectés à un compte peuvent envoyer. Pas besoin d'activer Firebase Storage (photos allégées rangées dans Firestore).
  - [x] Étape 2 (30/11/2026) : vérification par Corentin dans le tableau de bord (accepter / refuser avec motif), fenêtre de Darius au joueur ; après un refus, le joueur peut renvoyer une photo.
  - [x] Étape 3 (30/11/2026) : Darius propose une nouvelle photo à chaque montée de rareté, après le choix de la nouvelle action (4 textes validés par Corentin).
  - [x] Étape 4 (30/11/2026) : affichage de la photo acceptée partout (ma carte, adversaire en ligne, lutteurs de la guerre de clan ; le serveur envoie les propriétaires du clan adverse).
  - [x] (dans la demande de publication 0.58.3) **Filtre « style carte »** : toujours appliqué avant l'envoi (couleurs vives, aplats, traits d'encre, lumière d'arène) ; les photos déjà envoyées ne changent pas (choix de Corentin, 30/11/2026). Aussi sur les illustrations de la carte Personnage (création et raretés) ; seulement les cartes Personnage.
  - [ ] Après le lancement officiel : décider si le filtre « style carte » s'applique à toutes les cartes du jeu (Corentin).
- [x] (0.56.0) Chasse aux créateurs : compteur x / n, récompense du mois (Champion du Monde + 2 épiques + cadre), codes secrets côté serveur.
- [ ] Corentin (plus tard, choix du 30/11/2026 : on garde les anciens codes pour l'instant) : donner à chaque créateur un code secret dans Firebase (nouvelle fiche avec l'ID = code secret, mêmes champs + `id` = nom public, ex. MALIK ; puis supprimer l'ancienne) et le leur transmettre. Guide pas à pas : `CAHIER_DES_CHARGES.md`, « Chasse aux créateurs et codes secrets ».
- [x] (0.52.1) Bouton Instagram de chaque créateur dans Challenge ton Créateur.
- [x] (0.53.0) « Bon retour » à l'ouverture : état de la connexion et de la sauvegarde ; inviter à se connecter si ce n'est pas le cas.
- [ ] Nouveau créateur **Malik** (code MALIK, nation europe à confirmer) : prompts dans direction-artistique/createurs/PROMPTS_CREATEURS.md (n° 5) ; fiche Firebase créée par Corentin, images intégrées, publication en 0.51.1.

## En attente avant ces demandes
1. ~~Mesurer l'équilibrage du personnage et des buffs~~ : fait (0.50.0 et 0.51.0 ; personnage volontairement plus fort, buffs divisés par trois).
2. Essai du personnage en ligne avec deux vrais téléphones.
3. Lot E : buffs en euros (2,99 / 4,99 / 9,99 €) par Stripe (serveur à modifier ; présenter le plan d'abord). Avant les vrais paiements : compléter mentions légales et CGV (SIRET, adresse, TVA, médiateur).
4. ~~Anomalies de l'intégration mondiale~~ : traitées le 30/11/2026 (11 noms changés, 66 images refaites plus nettes, 11 visages recadrés, maquette corrigée ; voir direction-artistique/studio/anomalies-integration-mondiale.md).
5. ~~Avant une ouverture plus large : liste /avant-lancement~~ : faite le 30/11/2026 (AUDIT_AVANT_BETA.md).
6. Côté Corentin : révoquer l'accès « OAuth 2.0 Playground » du compte Google ; garder ou supprimer la branche restauration-avant-mondiale-0.35.1.
