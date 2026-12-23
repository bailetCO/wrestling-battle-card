---
name: promptcheck
description: Audit visuel complet de Wrestling Battle Card - photographie tous les écrans et fenêtres du jeu en taille téléphone, repère les zones qui mériteraient une amélioration visuelle, recherche ce qui se fait de mieux dans les jeux vidéo (jeux de cartes et jeux mobiles) et propose des améliorations qui restent dans la direction artistique de WBC, classées par impact et par effort. Rapport d'abord ; aucune modification avant l'accord de Corentin. À utiliser quand l'utilisateur dit « /promptcheck », « audit visuel », « vérifie le design », « qu'est-ce qu'on peut embellir ».
---

# /promptcheck : audit visuel de WBC

Créé le 04/12/2026 à la demande de Corentin : vérifier tout le design du jeu, trouver ce qui mérite d'être
embelli, s'inspirer des meilleurs jeux vidéo, **sans jamais sortir de la direction artistique (DA) de WBC**.

Ce skill produit un **rapport**. Rien n'est modifié dans le jeu tant que Corentin n'a pas choisi les
améliorations à faire (CLAUDE.md : une étape à la fois, plan d'abord).

## 0. Les références de la DA (à relire à chaque passage)

- **`docs/studio/GUIDE-DE-STYLE.md` : c'est la référence** (CLAUDE.md, « Rendu visuel », 13/12 et 18/12/2026). Deux styles :
  **« Or & Émail »** seulement pendant qu'on joue au mode histoire (le monde, ses dialogues, ses scènes) ; **« Prime Time »**
  (§ 10, couleurs `--pt-…` de `src/page/prime-time.css`) pour tout le reste : menus, onglets, fenêtres, boosters, récompenses,
  JARVIS ; le Nexus garde son style « Minuit Doré » (§ 9) dans son monde. Plan de passage : `docs/studio/PLAN-PRIME-TIME-PARTOUT.md`.
  Une proposition qui sort du guide se présente comme un ajout au guide, à faire valider d'abord.
- Les documents de la refonte du 28/11 (`direction-artistique/refonte-v1/`) sont plus anciens : utiles pour l'historique et les
  idées ; **en cas de désaccord, le guide de style fait foi** (corrigé le 23/12/2026, STUDIO-07, T7).
  - `fiche-de-style-et-prompts.md` : la DA « Finale olympique en prime time » d'origine.
- `direction-artistique/refonte-v1/LISEZ-MOI.md` : les règles d'or d'origine (à comparer au guide avant de les citer) :
  - code couleur : rouge = toi (coin rouge), bleu = adversaire, orange = spécial, or = légendaire et victoire ;
  - familles d'action : attaque #ff8a5c, défense #7fd18b, contre #c79bff, feinte #ffd166 ;
  - boutons en volume : jaune = action principale, bleu = secondaire, vert = achat, gris = indisponible ;
  - touche manga réservée aux gros moments ; points ordinaires = bandeau télé sobre ;
  - tout le texte est écrit par le code, jamais dans les images ; pas d'anneaux olympiques, « Les Jeux ».
- `direction-artistique/refonte-v1/analyse-design.md` : l'analyse du 28/11 (notes sur 10, références déjà
  étudiées : EA FC, Marvel Snap, Pokémon TCG Pocket, Clash Royale). Comparer : qu'est-ce qui a progressé,
  qu'est-ce qui reste à faire ?
- CLAUDE.md : les 17 fonds (`src/page/fonds.ts`), le patron des cartes (collection Noël, `src/page/carte-serie.ts`).
- Les illustrations des lutteurs et des personnages sont **verrouillées** : on juge tout ce qui les entoure.

## 1. Se mettre à jour

Le hook de synchro dit si `main` a avancé : fusionner `origin/main` avant l'audit, pour juger le vrai jeu.
Puis `npm run build`.

## 2. Tout photographier

1. `npm run captures` (skill `/captures`) : tous les écrans de la liste `ECRANS` de `scripts/captures.mjs`, en
   iPhone 13 (390 px), plus un combat (début, milieu, fin).
2. Compléter avec un script Playwright dans le scratchpad (jamais dans le dépôt) pour ce que `captures`
   ne montre pas :
   - les **fenêtres** : scène de Darius, annonce d'événement, ouverture d'un booster, révélation d'une carte,
     fin de combat (victoire et défaite), récompense du jour, Quoi de neuf, JARVIS, fenêtre Rafraîchir ;
   - les **onglets** des écrans (Collection : séries, Noël, Classique, Personnage ; Pôle : chat, infos,
     Interclub ; Boutique) ;
   - les **états** : écran vide (nouveau joueur), écran plein (joueur avancé, `histoire.etape = 99`),
     chargement, hors connexion, bouton désactivé ;
   - une **grande taille** (iPad, 1024 px) pour vérifier que rien ne flotte au milieu d'un grand vide.
   Réseau simulé (routes Playwright) : aucun appel au vrai serveur, aucune vraie photo de joueur.
3. Les photos restent dans `.captures/` ou le scratchpad : **jamais dans le dépôt GitHub**.

## 3. Regarder chaque écran (soi-même, outil Read sur l'image)

Pour chaque écran, noter de 1 à 10 et relever les zones faibles avec cette grille :

| Critère | Questions |
|---|---|
| Hiérarchie | L'action principale saute-t-elle aux yeux en moins d'une seconde ? Trop de texte ? |
| Cohérence DA | Couleurs, boutons, police, cadres conformes aux règles d'or ? Un écran « application web » oublié ? |
| Mise en valeur des illustrations | L'interface les étouffe-t-elle (petits cadres, fonds plats, trop de cases) ? |
| Plaisir (« juice ») | Ouvrir, gagner, monter de niveau : y a-t-il une mise en scène, une animation, un son ? |
| Icônes | Emojis mélangés aux icônes peintes ? Une icône manque-t-elle (prompt ChatGPT à préparer) ? |
| Fond | L'une des 17 illustrations, en lien avec la section ? Lisibilité du texte par-dessus ? |
| Lisibilité téléphone | Texte trop petit (< 12 px), contraste faible, bouton < 44 px, élément collé au bord, tout tient sans zoom ? |
| États | Écran vide accueillant, chargement visible, erreur expliquée simplement ? |
| Constance | Même composant dessiné de deux façons sur deux écrans (titres, onglets, jauges, pastilles) ? |

Le contrôle automatique de `captures` (débordements, erreurs) complète l'œil, il ne le remplace pas.

## 4. Chercher ce qui se fait de mieux

Pour les zones faibles seulement (pas une recherche générale), chercher sur le web (WebSearch, puis lecture
des pages) comment les meilleurs jeux traitent le même moment. Pistes, à varier d'un passage à l'autre :
- jeux de cartes : Marvel Snap, Pokémon TCG Pocket, Hearthstone, Legends of Runeterra, EA FC Ultimate Team,
  NBA 2K MyTEAM, Clash Royale ;
- jeux mobiles très soignés : Brawl Stars, Supercell en général, Genshin Impact (menus), Stumble Guys ;
- jeux de sport : UFC, WWE 2K (entrées, bandeaux télé), FC (célébrations, cartes TOTW).

Pour chaque idée retenue : le jeu, ce qu'il fait, **pourquoi ça marche**, et le lien de la source.
Ne jamais copier un jeu (nom, personnages, images, look reconnaissable) : on reprend un principe, on le
dessine à la façon WBC.

## 5. Le rapport pour Corentin

Publier le rapport comme page (outil Artifact, skill artifact-design d'abord), en français simple, avec :
1. **Le résumé** : la note globale, 3 forces, 3 priorités.
2. **Le tableau des écrans** : note sur 10, et l'évolution par rapport au dernier audit (ou à l'analyse du 28/11).
3. **Les améliorations proposées**, une fiche chacune :
   - l'écran et la zone (photo actuelle) ;
   - le problème, en une phrase ;
   - la référence (jeu, principe, lien) ;
   - la proposition dans la DA de WBC (couleurs, boutons, matières citées) ;
   - la taille : petite (CSS / texte), moyenne (un écran), grosse (plusieurs écrans ou animation) ;
   - **illustration nécessaire ?** Si oui, le prompt ChatGPT prêt à copier (fiche de style en tête, comme
     dans `fiche-de-style-et-prompts.md`) : c'est Corentin qui produit les images ;
   - l'impact attendu pour le joueur.
4. **L'ordre conseillé** : d'abord gros impact / petite taille.

Les photos du jeu peuvent aller dans la page (pas de données de joueurs : pseudo « Photographe »).
Donner le lien à Corentin, puis lui demander (AskUserQuestion) lesquelles faire maintenant et lesquelles mettre
en attente.

## 6. Après son choix

- Celles mises en attente : dans `IDEES.md` (comme le skill `/note`), avec le lien du rapport.
- Celles à faire : plan court, son accord, puis le travail habituel (chiffres dans `config.ts`, tests,
  `/captures` avant / après, cahier des charges, commit en français). Grosse mise à jour : consignes de CLAUDE.md
  (Kit communication, illustrations).
- Garder une trace du passage dans `direction-artistique/audits/AAAA-MM-JJ.md` (notes et choix, sans photos),
  pour comparer au passage suivant.
