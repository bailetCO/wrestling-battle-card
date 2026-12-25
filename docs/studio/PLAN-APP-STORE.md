# Le jeu sur l'App Store : le plan (25/12/2026, à valider par Corentin)

Rien n'est commencé dans le code. Règles d'Apple relues à la source le 25/12/2026 :
[App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/),
[exigences d'envoi](https://developer.apple.com/app-store/submissions/),
[Capacitor](https://capacitorjs.com/docs/getting-started/environment-setup).

## La façon de faire conseillée

Garder un seul jeu : le même code, enfermé dans une vraie application iPhone avec **Capacitor** (gratuit). Le site continue
d'exister. Les fichiers du jeu sont dans l'application, qui s'ouvre donc sans attendre le réseau.

## Ce que Corentin fait lui-même

1. **Compte développeur Apple** : s'inscrire (99 $ par an) et utiliser son bon. Claude ne crée pas de compte et ne saisit ni mot
   de passe ni moyen de paiement. Lire les conditions du bon avant : je n'ai pas trouvé de page d'Apple qui l'explique.
2. **Installer Xcode 27** depuis l'App Store du Mac (absent aujourd'hui ; il reste environ 22 Go, il faudra sans doute faire de la place).
3. **Contrats, impôts et banque** dans App Store Connect, seulement si le jeu vend quelque chose.
4. **Statut de commerçant** en Europe (loi DSA) : Apple le demande, et affiche alors des coordonnées sur la page du jeu. À décider avec
   sa micro-entreprise.

## Ce que le jeu doit changer

| Sujet | Aujourd'hui | Règle d'Apple | Travail |
|---|---|---|---|
| Achats (pièces, pass) | carte bancaire par Stripe | 3.1.1 : achats intégrés d'Apple pour tout ce qui est numérique | **version 1 sans aucun achat en argent**, puis achats intégrés |
| Boosters | chances affichées | 3.1.1 : chances données avant l'achat | vérifier l'écran, rien de plus en version 1 |
| Connexion | Google, e-mail | 4.8 : un autre service qui protège l'e-mail | ajouter « Se connecter avec Apple », ouvrir Google hors de la fenêtre du jeu |
| Suppression du compte | dans les réglages | 5.1.1(v) : possible dans l'application | déjà fait, à essayer sur l'application |
| « Un simple site » | jeu dans le navigateur | 4.2 : plus qu'un site emballé | jeu embarqué, plein écran, notifications d'iPhone, vibrations |
| Notifications | celles du navigateur | celles d'Apple | un module à brancher |
| Mises à jour | chaque soir | chaque version passe par Apple | garder les deux rythmes ; prévoir quelques jours pour la première |
| Poids | 212 Mo de fichiers | — | alléger portraits et images avant l'envoi |
| Âge, vie privée | page Confidentialité à jour | questionnaires d'âge et de données | à remplir ensemble ; mineurs : après la relecture par un professionnel du droit |
| Marques | « Wrestling Battle Card », « Olympique » | 5.2 : droits sur les noms | les anneaux et le nom des Jeux sont protégés : garder « style Olympique » dans le jeu, l'éviter dans le titre et les images |

À partir d'avril 2027, Apple demande une application faite avec Xcode 27, pour iOS 15 ou plus récent.

## Les étapes

1. **Prototype** : le jeu dans une application, sur le simulateur puis sur son iPhone (Xcode suffit, sans compte payant).
2. **Version 1** : sans achat, connexion Apple, notifications, poids réduit.
3. **TestFlight** : les amis l'installent par un lien, avant toute sortie.
4. **Fiche App Store** : icône, captures, texte, réponses d'âge et de vie privée.
5. **Envoi à Apple**, corrections s'il y en a, puis sortie.
6. **Version 2** : les achats intégrés.

## Questions à trancher

- Version 1 sans achat en argent ? (conseillé : oui)
- Sortie dans quels pays d'abord ? (conseillé : France, puis les autres)
- Nom affiché sous l'icône : « WBC » ou « Battle Card » ?
