# Le jeu sur l'App Store : le plan (25/12/2026)

**État au 25/12/2026** : plan validé par Corentin. Étape 1 : inscription refusée par l'app à la vérification d'identité, demande envoyée à
Apple, rien de payé. Étape 2 commencée : prototype dans `app-iphone/`, essayé sur un iPhone simulé, sans changer le code du jeu.

Règles d'Apple relues à la source le 25/12/2026 :
[App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/),
[exigences d'envoi](https://developer.apple.com/app-store/submissions/),
[Capacitor](https://capacitorjs.com/docs/getting-started/environment-setup).

## La façon de faire conseillée

Garder un seul jeu : le même code, enfermé dans une vraie application iPhone avec **Capacitor** (gratuit). Le site continue
d'exister. Les fichiers du jeu sont dans l'application, qui s'ouvre donc sans attendre le réseau.

## Ce que Corentin fait lui-même

1. **Compte développeur Apple** : s'inscrire et payer par carte (99 $ par an, pas de bon). Claude ne crée pas de compte et ne saisit ni mot
   de passe ni moyen de paiement.
2. ~~Installer Xcode 27 sur son Mac~~ : **impossible, corrigé le 25/12/2026**. Son Mac a un processeur Intel et Xcode 27 ne s'ouvre que sur
   les puces Apple ([forum d'Apple](https://developer.apple.com/forums/thread/829619)). Voir la partie « Où fabriquer l'application ».
3. **Contrats, impôts et banque** dans App Store Connect, seulement si le jeu vend quelque chose.
4. **Statut de commerçant** en Europe (loi DSA) : Apple le demande, et affiche alors des coordonnées sur la page du jeu. À décider avec
   sa micro-entreprise.

## Ouvrir le compte développeur, pas à pas (vérifié chez Apple le 25/12/2026)

Téléphone ou ordinateur : les deux marchent ([Apple](https://developer.apple.com/help/account/membership/program-enrollment/)). Conseillé :
l'iPhone, avec l'app gratuite « Apple Developer », parce qu'il faut photographier sa pièce d'identité. Garder le même appareil du début à la fin.

1. Avant : identification à deux facteurs active, iCloud connecté, et nom, prénom, adresse et téléphone exacts dans le compte Apple (pas de
   surnom ni de nom de marque : cela retarde l'accord ; pas de boîte postale).
2. App « Apple Developer » → « Compte » → se connecter → « S'inscrire ».
3. Nom légal, photo de la pièce d'identité, type « Individuel », puis lire et accepter le contrat.
4. Payer l'abonnement d'un an (99 $, prix local affiché), renouvelé tout seul ; il s'annule dans Réglages.

- **Individuel** : c'est le cas prévu pour une entreprise d'une seule personne. Le nom légal est affiché comme vendeur sur l'App Store.
- **Organisation** : il faut une société avec un numéro D-U-N-S, un site et un e-mail à son nom ; Apple refuse les simples noms commerciaux.
- **Le bon** : le solde des cartes cadeaux Apple ne paie pas cette adhésion
  ([Apple](https://developer.apple.com/help/account/membership/enrolling-in-the-app/)). Pour un autre bon, demander à Apple avant de payer.
- **À vérifier** : Apple écrit que l'inscription par l'app peut manquer dans certaines régions, sans liste. Si elle est refusée depuis
  Saint-Barthélemy, passer par le [site](https://developer.apple.com/programs/enroll/).

## Ce que le jeu doit changer

| Sujet | Aujourd'hui | Règle d'Apple | Travail |
|---|---|---|---|
| Achats (pièces, pass) | carte bancaire par Stripe | 3.1.1 : achats intégrés d'Apple pour tout ce qui est numérique | **version 1 sans aucun achat en argent**, puis achats intégrés |
| Boosters | chances affichées | 3.1.1 : chances données avant l'achat | vérifier l'écran, rien de plus en version 1 |
| Connexion | Google, e-mail | 4.8 : un autre service qui protège l'e-mail | ajouter « Se connecter avec Apple », ouvrir Google hors de la fenêtre du jeu |
| Suppression du compte | dans les réglages | 5.1.1(v) : possible dans l'application | **à compléter** (corrigé le 25/12/2026) : le bouton existe, mais il n'efface que la sauvegarde et la connexion |
| « Un simple site » | jeu dans le navigateur | 4.2 : plus qu'un site emballé | jeu embarqué, plein écran, notifications d'iPhone, vibrations |
| Notifications | celles du navigateur | celles d'Apple | un module à brancher |
| Mises à jour | chaque soir | chaque version passe par Apple | garder les deux rythmes ; prévoir quelques jours pour la première |
| Poids | 212 Mo de fichiers | — | alléger portraits et images avant l'envoi |
| Âge, vie privée | page Confidentialité à jour | questionnaires d'âge et de données | à remplir ensemble ; mineurs : l'avis du professionnel du droit avance à part (étape 5) |
| Marques | « Wrestling Battle Card », « Olympique » | 5.2 : droits sur les noms | les anneaux et le nom des Jeux sont protégés : garder « style Olympique » dans le jeu, l'éviter dans le titre et les images |

À partir d'avril 2027, Apple demande une application faite avec Xcode 27, pour iOS 15 ou plus récent.

## Le plan détaillé : qui, quoi, dans quel ordre, combien (validé le 25/12/2026)

| Ordre | Étape | Corentin | Claude | Coût | Fini quand |
|---|---|---|---|---|---|
| 1 | Compte développeur | s'inscrit, signe, paie | guide pas à pas | 99 $ par an (prix local affiché avant de payer) | Apple confirme l'adhésion |
| 2 | Prototype | donne son accord, essaie sur son iPhone | emballe le jeu avec Capacitor, sans changer le site | 0 € | le jeu s'ouvre depuis une icône, sans réseau |
| 3 | Mise en règle | relit les textes | connexion Apple, suppression complète du compte, blocage dans tous les chats, achats retirés de l'application, notifications, vibrations, poids réduit | 0 € | chaque ligne du tableau des règles est vérifiée |
| 4 | TestFlight | invite les amis, relève leurs avis | envoie la version, corrige | 0 € | une version essayée sans blocage |
| 5 | Droit et mineurs | choisit et consulte le professionnel | prépare le dossier, applique son avis | sur devis | avis reçu et appliqué |
| 6 | Fiche App Store | valide nom, textes, images ; remplit âge, vie privée, statut de commerçant | prépare tout, prêt à copier | 0 € | fiche complète |
| 7 | Envoi et sortie | appuie sur « Envoyer », puis « Publier » | répond aux remarques d'Apple | 0 € | le jeu est sur l'App Store |
| 8 | Version 2, achats | contrats, impôts, banque ; programme « petites entreprises » | achats intégrés d'Apple | 15 % des ventes avec ce programme | un achat d'essai réussi |

L'étape 5 avance à part et ne bloque pas la sortie (décision du 25/12/2026). TestFlight avec des amis extérieurs passe aussi par un premier contrôle d'Apple.

### Où fabriquer l'application

- **Conseillé : les Mac de GitHub.** Gratuits pour un dépôt public comme celui du jeu, avec Xcode 27
  ([GitHub](https://docs.github.com/en/actions/reference/runners/github-hosted-runners)). La version arrive sur l'iPhone par TestFlight :
  il faut donc le compte payant dès le prototype. Les clés Apple vont dans les secrets de GitHub, déposées par Corentin, jamais dans le dépôt.
- **Secours : Xcode Cloud**, 25 heures par mois comprises dans l'adhésion ([Apple](https://developer.apple.com/xcode-cloud/)).
- **Plus tard, si besoin : un Mac récent.** Mac mini reconditionné vu à 1 179 € chez Apple le 25/12/2026.
- Xcode 26 sur le Mac actuel ne serait qu'un dépannage : à partir d'avril 2027, Apple exige le kit iOS 27, donc Xcode 27.

### Ce que l'application ne pourra pas faire

- Recevoir la mise à jour du soir en téléchargeant du nouveau code (règle 2.5.2) : chaque nouveauté passe par une version envoyée à Apple. Le site
  garde son rythme. Le serveur doit donc accepter en même temps la version du site et une version plus ancienne de l'application.
- Renvoyer vers le site pour payer par carte (règle 3.1.3 ; exception pour les États-Unis).

### Règle ajoutée : messages entre joueurs (1.2)

Apple demande un filtre, un bouton pour signaler, **la possibilité de bloquer un joueur**, et un contact visible. Filtre et signalement existent,
et on peut bloquer un ami dans les messages privés. À vérifier à l'étape 3 : bloquer un inconnu dans le chat général et le chat du pôle.

## Décisions de Corentin (25/12/2026, QCM)

- **Bon** : pas de bon ; l'adhésion se paie par carte.
- **Fabrication** : les Mac de GitHub.
- **Version 1** : aucun achat en argent réel.
- **Sortie publique** : dès qu'Apple accepte, sans attendre l'avis du professionnel du droit sur les mineurs (Claude conseillait d'attendre).
  L'étape 5 ne bloque donc plus la sortie ; l'envoi de photo reste fermé avant 18 ans.

## Questions à trancher (à l'étape 6)

- Sortie dans quels pays d'abord ? (conseillé : France, puis les autres)
- Nom affiché sous l'icône : « WBC » ou « Battle Card » ?
