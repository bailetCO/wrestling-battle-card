# Règles de sécurité Firebase

Ces fichiers disent à Firebase qui a le droit de lire et d'écrire quoi. Ils ne s'appliquent
pas tout seuls : il faut les coller dans la console Firebase (projet `wrestling-battle-card`)
après chaque modification.

- `database.rules.json` → Realtime Database, onglet **Règles** : remplacer tout le texte, puis **Publier**. (28/11/2026 : ajout de la file d'attente `attente` pour « Trouver un adversaire ».)
  Salles des combats et échanges entre amis : `salles/<code>/<joueur>`. Chaque joueur (connexion
  anonyme) n'écrit que sa propre place, avec son état (30 000 caractères au plus) et l'heure
  donnée par le serveur. On ne peut lire une salle qu'en connaissant son code ; la liste des
  salles n'est lisible par personne.
  Tapis à deux, essai du 23/12/2026 (`sallesTapis/<code>`, éteint par défaut) : seuls les deux joueurs de la salle lisent et écrivent,
  chacun son message (9 000 caractères au plus). À coller avant la séance sur deux iPhone : `docs/studio/FIL-FIREBASE.md`, partie 4.
- `firestore.rules` → Firestore Database, onglet **Règles** : remplacer tout le texte, puis **Publier**.
  (28/11/2026 : palmarès, champ facultatif `carrieres` = carrières terminées, pour départager le classement de saison. Tant que ces règles ne sont pas publiées, le jeu envoie la ligne sans ce champ.)
  Avis et signalements de bug (`avis`) : dépôt seulement, champs et tailles contrôlés, un envoi
  par minute et par joueur (fiche `limites/<joueur>`, heure du serveur). Personne ne lit depuis le jeu :
  Corentin les lit dans la console (Firestore Database, onglet Données).
  Comptes joueurs (`comptes/<joueur>`) : la sauvegarde de la collection ; seul son propriétaire,
  connecté avec Google ou un e-mail (pas en anonyme), la lit et l'écrit.
  Classement mensuel (`classements/<mois>/joueurs/<joueur>`) : lisible par tous les joueurs connectés ;
  chacun n'écrit que sa ligne, avec un vrai compte. Les règles vérifient le plafond de 80 points par
  jour (jour du serveur, heure universelle) : les points ne montent que de ce que les jours écoulés
  permettent, et ne baissent jamais.
  Parrainage (`parrainages/<filleul>`) : un nouveau joueur avec un vrai compte désigne son parrain,
  une seule fois. Amitiés (`amities/<joueur>_<ami>`) : un joueur existant qui ouvre le lien d'un ami
  le prévient. Lisibles par les joueurs connectés, jamais modifiées ni effacées.
  Compteur de la bêta 2.0 (`betaTesteurs/<joueur>`, 10/12/2026) : une fiche par identifiant (heure du serveur, vrai
  compte oui/non), créée une seule fois par son propriétaire, jamais modifiée ; la liste ne se lit pas. Le total est
  compté par le serveur (`compterJoueurs`) dans `reglages/communaute` (`testeursBeta`). Rien à régler dans la console.

## Comptes joueurs : réglages à faire une fois dans la console Firebase

1. Authentication → Sign-in method : activer **E-mail/Mot de passe** (pas besoin du « lien par e-mail »).
2. Authentication → Sign-in method : activer **Google** ; ouvrir « Configuration du SDK Web » et
   copier l'**ID client Web** dans `googleClientId` (fichier `src/page/firebase.ts`).
3. Authentication → Settings → Domaines autorisés : vérifier que `bailetco.github.io` est dans la liste.
4. Google Cloud Console → API et services → Identifiants → l'ID client Web ci-dessus :
   ajouter `https://bailetco.github.io` dans « Origines JavaScript autorisées ».
5. Coller les nouvelles règles `firestore.rules` (Firestore Database → Règles → Publier).

Les vieilles salles ne sont pas effacées automatiquement (il faudrait l'offre payante) : chaque
joueur efface sa place en quittant, et un état sans signe de vie depuis 90 secondes est ignoré.

## Notifications : envoyer un rappel ou une annonce (28/11/2026)

Les joueurs qui ont accepté les notifications sont inscrits automatiquement. Pour leur écrire :

1. Console Firebase → menu de gauche **Exécuter** (ou « Engage ») → **Messaging**.
2. **Créer votre première campagne** (ou « Nouvelle campagne ») → **Messages Firebase Notifications** → Créer.
3. **Titre** (ex. « 🎁 Ta récompense du jour t'attend ! ») et **Texte** (ex. « Reviens chercher ta case du calendrier, le 7e jour c'est un booster rare. »). Image : facultative.
4. **Cible** : « Application » → choisir l'application web **Wrestling Battle Card**.
5. **Planification** :
   - Annonce : « Maintenant ».
   - Rappel quotidien : « Planifié » → « Récurrent » → « Quotidien », à 18 h 00 (heure de Paris), sans date de fin. Cocher « Fuseau horaire du destinataire » si proposé.
6. Options supplémentaires : rien d'obligatoire. **Examiner** → **Publier**.

Pour essayer sur ton seul téléphone d'abord : à l'étape 3, bouton « Envoyer un message test » (il faut le jeton du téléphone : ouvre le jeu avec `?dev` à la fin de l'adresse, puis « Plus » → « Notifications » : le jeton s'affiche, à copier).
Ne pas envoyer plus d'une notification par jour : c'est ce qui est promis aux joueurs.

## Codes créateurs : ajouter un créateur (28/11/2026)

Un code donne au joueur la carte Champion du Monde du créateur (avec son nom et son image) et un booster épique, une fois par joueur.

1. Console Firebase → **Firestore Database** → onglet **Données**.
2. Si elle n'existe pas encore : **Commencer une collection**, identifiant `createurs`.
3. **Ajouter un document** :
   - **ID du document** : le code, en MAJUSCULES, 3 à 20 lettres ou chiffres, sans espace (ex. `LUTTEMAG`) ;
   - champ `nom` (string) : le nom affiché sur la carte, 30 caractères au plus (ex. `Lutte Mag`) ;
   - champ `nation` (string) : le style de la carte, celui du Champion du Monde de cette nation, parmi `usa`, `russie`, `japon`, `iran`, `georgie`, `azerbaidjan`, `turquie`, `ouzbekistan`, `kazakhstan`, `kirghizistan`, `afrique`, `europe` ;
   - champ `image` (string, facultatif) : le lien d'une image carrée du créateur, qui commence par `https://` (laisser vide : portrait dessiné) ;
   - champ `actif` (boolean) : `true`. Le passer à `false` désactive le code (ceux qui l'ont déjà gardent leur carte).
4. Enregistrer : le code marche tout de suite, sans mise à jour du jeu.

Combien de joueurs chaque code a amenés : collection `soutiens` (une fiche par joueur et par code, avec le champ `code`) ; dans l'onglet Données, filtrer sur `code` (« Ajouter un filtre », `code` == `LUTTEMAG`) pour compter.
Penser aussi à coller les nouvelles règles `firestore.rules`.


## Serveur (Cloud Functions) et portefeuille : étape 8a (29/11/2026)

Depuis l'étape 8a, **GitHub met en ligne tout seul** les programmes du serveur (dossier `functions/`)
et les **règles Firestore** (`firebase/firestore.rules`) à chaque fusion dans `main` qui les touche
(`.github/workflows/firebase.yml`). Plus besoin de coller les règles Firestore à la main.
Les règles de la Realtime Database (`database.rules.json`) se collent toujours à la main
(console Firebase → Realtime Database → Règles → tout remplacer par le fichier → Publier). Dernier
changement : 04/12/2026, amis en ligne (`amisUid` : amitiés mutuelles, `appelsAmis` : invitations entre amis). Avant : 03/12/2026, invitations au combat classé (`invitations`, `invitationsPrises`).

Réglages à faire **une fois** (sans eux, GitHub saute la mise en ligne du serveur, sans erreur) :

1. **Formule Blaze** : console Firebase → en bas à gauche « Spark » → « Mettre à niveau » → Blaze →
   créer un compte de facturation (type Entreprise, carte bancaire) → budget d'alerte **5 €**.
2. **Droits du robot Firebase** : https://console.cloud.google.com/iam-admin/iam?project=wrestling-battle-card
   → ligne `firebase-adminsdk-…@wrestling-battle-card.iam.gserviceaccount.com` → crayon → ajouter les
   rôles **Éditeur**, **Administrateur Cloud Functions**, **Utilisateur du compte de service** et
   **Administrateur de Secret Manager** (clés Stripe ; sans lui, toute la mise en ligne des fonctions échoue) → Enregistrer.
3. **Clé secrète dans GitHub** : console Firebase → ⚙ Paramètres du projet → Comptes de service →
   « Générer une nouvelle clé privée » → ouvrir le fichier `.json`, tout copier → GitHub → Settings →
   Secrets and variables → Actions → New repository secret : nom `FIREBASE_SERVICE_ACCOUNT`, coller.
   Puis **supprimer le fichier**. Ne jamais envoyer cette clé à personne.

Ce qui est en ligne :
- **Fonction `crediter`** (région europe-west1) : réservée à l'administrateur (compte de Corentin,
  e-mail vérifié, empreinte dans `functions/src/regles.ts`). Ajoute des pièces et/ou des jours de pass
  au portefeuille d'un joueur retrouvé par son e-mail. Formulaire dans le profil de l'administrateur.
- **Portefeuille** `portefeuilles/<joueur>` : `{ credits: [{ id, pieces, passJours, motif, date }], passJusqua, maj }`,
  écrit seulement par le serveur ; le joueur le lit. Le jeu ajoute chaque crédit une seule fois
  (liste `creditsAppliques` de la collection) et recopie la fin du pass.

## Paiements par carte avec Stripe : étape 8b (29/11/2026)

Deux programmes du serveur : `creerPaiement` (le jeu demande une page de paiement ; le prix est fixé par
le serveur, `functions/src/regles.ts`, `PRODUITS`) et `stripeWebhook` (Stripe confirme un paiement ;
le message est vérifié, le paiement noté dans `paiements/<session>` une seule fois, et le portefeuille
du joueur crédité). Tant que la clé Stripe n'est pas dans GitHub, seuls `crediter` et les règles sont
mis en ligne.

Réglages, d'abord en **mode test** (fausses cartes, pas d'argent réel) :

1. **Compte Stripe** : https://dashboard.stripe.com/register → pays France, type « Entrepreneur
   individuel », SIRET, pièce d'identité, IBAN (pour recevoir l'argent ; pas besoin pour le mode test).
2. **Clé secrète de test** : Stripe → interrupteur « Mode test » en haut à droite activé → Développeurs →
   Clés API → « Clé secrète » (commence par `sk_test_`) → Révéler → copier. GitHub → Settings → Secrets
   and variables → Actions → New repository secret : nom `STRIPE_SECRET_KEY`, coller.
3. **Relancer la mise en ligne du serveur** : GitHub → Actions → « Mettre en ligne le serveur » →
   « Run workflow ». Les paiements sont alors en ligne (mais les confirmations de Stripe seront refusées
   tant que l'étape 4 n'est pas faite).
4. **Adresse de confirmation (webhook)** : Stripe (mode test) → Développeurs → Webhooks → « Ajouter une
   destination » → événements `checkout.session.completed` et `checkout.session.async_payment_succeeded`
   → type « Point de terminaison webhook » → adresse :
   `https://europe-west1-wrestling-battle-card.cloudfunctions.net/stripeWebhook` → créer. Ouvrir la
   destination → « Secret de signature » → Révéler (commence par `whsec_`) → copier. GitHub → nouveau
   secret `STRIPE_WEBHOOK_SECRET`, coller. Relancer « Mettre en ligne le serveur » (étape 3).
5. **Essayer** : dans le jeu, Boutique → Pièces → 100 pièces → cocher les deux cases → Payer → carte
   `4242 4242 4242 4242`, date future, code 123 → retour au jeu, la bulle « 🎁 Tu as reçu 100 pièces ! »
   arrive en quelques secondes.

**Passer en vrai** (après les essais, et une fois les mentions légales complétées,
`src/page/ecrans/legal.ts`) : refaire les étapes 2 et 4 avec le mode test **désactivé** (clé `sk_live_…`,
nouveau webhook et nouveau `whsec_…`), remplacer les deux secrets GitHub, relancer l'étape 3.

## Quota de calcul de Google (04/12/2026)

Quand tous les programmes du serveur partent en même temps, Google peut en refuser une partie
(« Quota exceeded for total allowable CPU »). Le programme « Mettre en ligne le serveur » réessaie alors tout
seul, 3 fois au plus, avec 2 minutes d'écart (Firebase ne renvoie que ce qui a changé ou échoué). S'il est
encore rouge après le 3e essai, relancer les tâches échouées depuis l'onglet Actions de GitHub.

## JARVIS dans le jeu : la clé Anthropic (04/12/2026)

La fonction `jarvisChat` fait parler JARVIS avec Claude Sonnet 5.5. Elle a besoin d'une clé API Anthropic, rangée
comme secret du serveur (jamais dans le jeu ni dans le dépôt) :
1. Sur https://platform.claude.com, créer une clé API (« API keys »). Dans « Limits », mettre aussi une limite de
   dépense mensuelle (par exemple 30 $) : c'est la sécurité en plus du plafond du jeu (REGLES.jarvisChat).
2. Sur GitHub : dépôt, Settings, Secrets and variables, Actions, « New repository secret », nom `ANTHROPIC_API_KEY`,
   valeur = la clé.
3. Relancer « Mettre en ligne le serveur » (onglet Actions, Run workflow).
Sans ce secret, la mise en ligne range une valeur provisoire : JARVIS répond alors « pas encore branché ».

## Mise à jour du soir et « Publier maintenant » (01/12/2026)

Depuis la 0.91.0, une fusion dans `main` ne met à jour que la **version de test**
(https://bailetco.github.io/wrestling-battle-card/test/, réservée au compte administrateur). Chaque soir
à **20 h (heure de Paris)**, GitHub publie pour tous la dernière version validée dans le tableau de bord
(« Valider cette version »), et met le serveur en ligne au même moment s'il a changé.
Le serveur n'est donc plus mis en ligne à chaque fusion.

**« Publier maintenant »** (tableau de bord de la version de test) a besoin d'un jeton GitHub, rangé
**une fois** dans les secrets (sans lui, le bouton valide la version, qui part à 20 h) :

1. GitHub → photo en haut à droite → **Settings** → tout en bas à gauche **Developer settings** →
   **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. Nom : `Publier maintenant`. Expiration : 1 an (noter la date pour le renouveler).
3. **Repository access** : « Only select repositories » → `bailetCO/wrestling-battle-card` (seulement lui).
4. **Permissions** → Repository permissions → **Actions : Read and write**. Rien d'autre.
5. **Generate token** → copier le jeton (il ne sera plus jamais affiché).
6. Dépôt → Settings → Secrets and variables → Actions → **New repository secret** : nom
   `JETON_PUBLICATION`, coller le jeton → Add secret. Ne jamais l'envoyer à personne, ni dans une conversation.
7. Il arrive sur le serveur à la publication suivante (20 h, ou lancer « Publier le jeu » à la main
   dans l'onglet Actions avec « oui »).

Lancer une publication à la main : dépôt → **Actions** → « Publier le jeu » → **Run workflow** → « oui »
(publie la dernière version validée) ou « non » (met seulement à jour la version de test).
