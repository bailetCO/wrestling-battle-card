# L'application iPhone (prototype, 25/12/2026)

Le même jeu, enfermé dans une application avec Capacitor 9. Plan complet : `docs/studio/PLAN-APP-STORE.md`.
Le code du jeu n'est pas modifié : ce dossier le construit et le copie dans l'application.

- `npm ci`, puis `npm run preparer` : construit le jeu (`www/`, jamais dans le dépôt) et le copie dans `ios/`.
- L'essai se fait sur un Mac de GitHub (`.github/workflows/app-iphone.yml`), à chaque envoi de la branche `claude/app-iphone` :
  iPhone simulé, serveurs du jeu coupés, captures à télécharger dans « Artifacts ». Aucune clé, rien n'est envoyé à Apple.
- Le Mac de Corentin (Intel) ne peut pas ouvrir Xcode 27.

## Provisoire, à confirmer avant de l'enregistrer chez Apple

- Identifiant `com.studiococoach.wrestlingbattlecard` : ne se change plus après.
- Nom sous l'icône : « Battle Card ».
- Icône : agrandie depuis 512 px ; Apple demande 1024 px, il faudra l'original.

## À adapter dans le jeu (étape 3 du plan)

- Dans l'application, l'adresse du jeu est `localhost`. Le jeu se croit donc sur un ordinateur de développement :
  `acces()` (`src/page/ecrans/amis.ts`) et `porteOuverte()` (`src/page/perf-admin.ts`, outils réservés à l'administrateur).
- Les liens d'invitation (`lien-salle.ts`, `clan.ts`, `parrainage.ts`) partent de l'adresse de la page : ils doivent pointer vers le site.
- Connexion Google, notifications et vibrations passent par le navigateur : à remplacer par celles de l'iPhone.
- Achats Stripe (`src/page/ecrans/achat.ts`) : à retirer de l'application.
- Premier écran : le conseil « Sur iPhone : ajoute le jeu à ton écran d'accueil » n'a pas de sens dans l'application, à masquer.
