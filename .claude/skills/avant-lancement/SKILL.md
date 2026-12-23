---
name: avant-lancement
description: Liste de contrôle avant d'ouvrir Wrestling Battle Card à de nouveaux joueurs (communauté, public) - outils de test et triche, comptes, sauvegarde, serveur, signalements et JARVIS, version de test, relais publics, mineurs, qualité, vie privée. Produit d'abord un rapport ; les corrections ne se font qu'après validation de l'utilisateur. À utiliser quand l'utilisateur dit « /avant-lancement », « on va montrer le jeu », « on ouvre aux joueurs », ou avant la première publication vers un public plus large que des amis.
---

# /avant-lancement : le jeu est-il prêt pour de nouveaux joueurs ?

**Choix de l'utilisateur : d'abord le rapport, puis les corrections après sa validation.**
Ne rien modifier pendant le contrôle.

Demander d'abord **à qui** le jeu va être montré, car les exigences changent :
- **amis proches** (premiers essais) : les outils de test peuvent rester, il faut surtout
  prévenir les testeurs de ce qui ne marche pas encore ;
- **communauté** (club de lutte, réseaux sociaux) : plus de triche visible, sauvegarde expliquée ;
- **public** (lancement) : tout doit être vert.

## La liste de contrôle

Réécrite le 23/12/2026 (STUDIO-07, T10) : le jeu a maintenant des comptes, une sauvegarde en ligne, un serveur, des
signalements, JARVIS, une version de test et le jeu en ligne par relais. Exemple de rapport complet : `AUDIT_AVANT_BETA.md`
(30/11/2026). Suivi des corrections : `A_FAIRE.md`.

Pour chaque point : ✅ prêt, ⚠️ à surveiller, ❌ à corriger avant ce public. Donner la preuve
(commande lancée, fichier et ligne, photo).

### 1. Outils de test et triche
- Bonus de pseudo (`BONUS_PSEUDO` dans `src/page/test.ts`), outils de test (`outilsTestVisibles`), mode développeur
  (`src/page/dev.ts`), lutteur de test Cocoach, « passer l'étape » : réservés au compte administrateur ? Le dépôt est public :
  n'importe qui peut lire le code.
- Section « Outils de test (à retirer avant le lancement public) » du cahier des charges (chercher le mot, ne pas l'ouvrir en entier).
- Jeu en ligne : chaque téléphone calcule son combat et le relais transmet les messages sans vérification (cartes :
  `src/page/enligne.ts` ; Tapis à deux et classé sur le tapis : `src/moteur/tapis-libre-ligne.ts`). Qu'est-ce qu'un tricheur
  pourrait faire, en classé surtout ?

### 2. Comptes
- Compte facultatif : sans compte, le joueur est « anonyme » sur son téléphone ; avec, Google ou e-mail (`src/page/compte.ts`).
- Création : case « 15 ans ou plus, ou accord d'un parent » ; suppression du compte (fenêtre Compte, mot SUPPRIMER) qui efface
  aussi la sauvegarde en ligne ; « Connexions liées » justes.

### 3. Sauvegarde
- Sur le téléphone (`localStorage`, `src/page/collection.ts`) et en ligne (Firestore `comptes/<uid>`, lisible par son seul
  propriétaire : `firebase/firestore.rules`). Que perd un joueur sans compte qui change de téléphone ou vide son navigateur ?
- Une sauvegarde abîmée ou plus ancienne est-elle reprise sans perte (`depuisSauvegarde`, champ `version`) ? Une sauvegarde
  n'efface jamais ce qu'elle ne connaît pas (`garderInconnus` et son test, CLAUDE.md).

### 4. Serveur
- Cloud Functions (`functions/src/`), règles Firestore et Realtime Database (`firebase/`) : qui peut écrire quoi
  (portefeuilles, résultats, récompenses, classements : le serveur seul) ? Aucun secret dans le dépôt.
- Le serveur suit la version des joueurs (publication du soir) : une nouveauté qui en a besoin ne marche pas dans la version
  de test avant. Paiements Stripe : mode test tant que les mentions légales ne sont pas complètes (`A_FAIRE.md`).

### 5. Signalements et JARVIS du jeu
- Bouton de signalement (`src/page/ecrans/avis.ts`, `src/page/mes-signalements.ts`) : que contient un signalement (capture,
  texte), qui le lit (administrateur, skill `/signalement`), combien de temps on le garde ?
- JARVIS dans le jeu (`src/page/jarvis-chat.ts`, `functions/src/jarvis-chat.ts`) : il appelle Claude (Anthropic) par le
  serveur ; ce que le joueur écrit sort donc du jeu. Règles et limites : `functions/src/jarvis-chat-regles.ts`. Le dire aux joueurs.
- Chat général, messages privés, clans (`functions/src/chat-general*.ts`, `messages-prives.ts`) : filtres et pause d'un joueur.

### 6. Version de test et version des joueurs
- La version de test (…/wrestling-battle-card/test/) reste réservée au compte administrateur ? Les joueurs ne reçoivent que la
  version validée par Corentin (publication du soir, ou workflow « Publier le jeu » après sa validation).
- Ce qui est seulement dans la version de test (options éteintes, essais) ne se voit pas chez les joueurs.

### 7. Relais publics (jeu en ligne)
- `RELAIS` dans `src/page/enligne.ts` (broker.emqx.io, puis broker.hivemq.com) : relais publics, **lisibles par d'autres**
  (pseudo, choix de combat, codes de salle). Étude et solutions : `missions/WBC-RELAIS.md` du dépôt privé studio-commun.
  Avant un public large : solution choisie par Corentin, ou au moins l'avertissement aux joueurs.

### 8. Mineurs
- Âge demandé une fois ; moins de 15 ans : filtre plus strict au chat et aux messages privés (ni âge, ni ville, ni école,
  ni rendez-vous) ; rien qui pousse à donner une donnée personnelle.
- Photo de la carte Personnage : vérifiée par l'administrateur avant d'être visible ? Où va-t-elle (stylisation, stockage) ?
- Sources : chercher « 15 ans » et « Moins de 15 ans » dans le cahier des charges.

### 9. Qualité et présentation
- `npm run verifier-types`, `npm test`, `npm run build` : tout passe ? Taille du jeu (gzip).
- Skill `/captures` : aucun défaut, aucune erreur dans la console ; écrans Prime Time vus téléphone couché.
- `npm run simuler` (équilibrage), `npm run verifier-cahier` (cahier et jeu disent la même chose).
- Titre, icône, couleur de thème (`index.html`) ; le jeu s'ouvre en 4G sur un petit téléphone ; le premier lancement
  (`#premier`) dit quoi faire. Séance iPhone en attente (journal de bord, partie 7) : faite ?

### 10. Vie privée et légal
- Quelles données sortent du téléphone, et vers qui (serveur Firebase, Anthropic pour JARVIS, relais publics, Stripe) ?
  Une page « confidentialité / à propos » qui le dit ; mentions légales (`#legal`).
- Noms des lutteurs inventés (aucun vrai lutteur), polices sous licence libre (`src/page/polices/`), aucun drapeau ni logo
  dans les images du jeu public.
- Points ouverts du cahier (nom du jeu libre : marque, domaine).

### 11. Relecture par ChatGPT
Avant de donner le rapport à Corentin, le soumettre à ChatGPT (projet « studio WBC ») : sur le Mac, par une fiche de réunion
déposée pour la discussion qui tient ChatGPT (ne pas ouvrir ChatGPT soi-même si le navigateur est partagé). Claude contrôle
toujours ce que ChatGPT avance ; en cas de désaccord, garder la solution la plus prudente et noter le désaccord dans le rapport.

## Le rapport

En français simple :
1. Le public visé et le verdict en une phrase (« prêt pour les amis, pas encore pour la communauté »).
2. Un tableau des points ❌ et ⚠️ : problème, pourquoi c'est gênant **pour un joueur**, correction
   proposée, effort (petit / moyen / gros).
3. Les points ✅ en une ligne chacun.
4. La question : « Lesquelles veux-tu que je corrige ? »

## Après la validation

Corriger seulement les points choisis, un à la fois, avec un test pour chacun quand c'est possible.
Pour les outils de test, **ne pas les supprimer** du code : les garder derrière le mode
développeur, pour pouvoir continuer à tester (sauf avis contraire de l'utilisateur).
Mettre à jour la section « Outils de test » du cahier des charges, puis terminer avec `/fin-etape`.
Proposer `/publier` ensuite.
