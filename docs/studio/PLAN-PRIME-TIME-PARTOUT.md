# Plan : Prime Time partout (après le menu principal)

Rédigé le 18/12/2026 par la discussion « Menu principal Prime Time », à partir des retours de Corentin sur iPhone.
À lire par la discussion qui reprend ce lot, après `CLAUDE.md` et `docs/studio/JOURNAL-DE-BORD.md`.

## La règle (Corentin, 18/12/2026)

- **Or & Émail seulement pendant qu'on joue au mode histoire** : le monde ouvert, ses dialogues, ses scènes.
- **Tout le reste en Prime Time** : menus, onglets, écrans, fenêtres, ouverture des boosters, récompenses, JARVIS.
- **Le Nexus** garde son style (Minuit Doré, guide § 9) dans son monde et sur sa petite étiquette.
- Écrans **couchés** comme le menu (`coucherEcran`, guide § 10) : un seul écran, qui ne bouge pas quand on tourne le téléphone.
- Guide de style § 10 « Répartition des styles ». Tout besoin non couvert s'ajoute d'abord au guide.

## Ce qui existe déjà en Prime Time

- Le menu principal, la Pause, les écrans Aventure, En ligne, Boutique, le premier lancement, la gélule Admin.
- Les outils : `src/page/prime-time.css` (variables `--pt-…`, marges d'encoche `--pt-sa-…` qui tournent avec l'écran),
  `coucherEcran(el)` et `revenir()` (`src/page/ecrans/menu-principal.ts`), `ouvrirPause` (`src/page/pause.ts`).
  Les rayons d'avant se repeignent sous une classe parente (exemple : `.pt-boutique .bloc …`).

## Ordre choisi par Corentin : C, puis B, puis D

### Étape C : boosters et récompenses

Constaté sur iPhone :
- l'ouverture d'un booster (`revelerPaquet`, `src/page/ecrans/fin.ts`) fonctionne à l'horizontale, mais l'interface autour
  est l'ancienne ;
- la page « Récompenses » (`#recompenses`, `ecranRecompenses`, `src/page/ecrans/progression.ts`) est dans l'ancien style
  et s'affiche debout.

Demandé :
1. **Garder l'image et l'animation du sachet**, mais l'intégrer dans la direction Prime Time : fond nuit, étiquettes,
   boutons « Passer » et consigne au style Prime Time, écran couché.
2. **Enchaîner les récompenses** : depuis le menu (« N récompenses à ouvrir »), ouvrir tous les boosters et toutes les
   récompenses à la suite, sans revenir à la page résumé entre deux.
3. **Un résumé final en Prime Time**, une fois tout ouvert : l'écran coupé en **3 colonnes : cartes / objets / pièces**.
   À demander à Corentin en QCM : où vont les médailles, les styles et les autres gains (dans « objets » ?).

**Fait le 18/12/2026** (branche `claude/prime-time-recompenses`) : guide de style § 10 « Boosters et récompenses ».
QCM de Corentin : médailles avec les pièces, tout le reste dans « objets », le même résumé après toute ouverture. Pas repris :
la bannière d'un événement cadeau en tête de la boîte (l'ancienne page la montrait) ; l'écran de fin de combat autour du
sachet fermé reste dans l'ancien style (étape D, combat de cartes).

### Étape B : fenêtres communes

- **JARVIS** (`fenetreJarvis`, `src/page/ecrans/avis.ts`) : sa fenêtre et ses sous-fenêtres (signaler, discuter, chat
  général, question, idée) en Prime Time quand on l'ouvre hors du mode histoire.
- **Nouveautés** (`fenetreNouveautes`, `src/page/ecrans/beta.ts`).
- Les autres fenêtres qui s'ouvrent depuis le menu : cadeau du jour, compte, installer le jeu, annonces d'événements.
- Fenêtre posée sur un écran couché : elle tourne déjà avec lui (`html.pt-couche body > .voile`) ; garder ce comportement.

### Étape D : tous les écrans

Adresses encore dans l'ancien style (relevé du 18/12/2026, `src/page/ecrans/navigation.ts`) :
`#collection`, `#collection-noel`, `#galerie`, `#fusion`, `#personnage`, `#quetes`, `#pass`, `#saison`, `#recompenses`,
`#club`, `#clan`, `#social`, `#amis`, `#classement`, `#tournois`, `#tournoi-noel`, `#championnat`, `#challenges`,
`#histoire` (le menu des chapitres de cartes), `#combat` et `#arene` (combat de cartes), `#profil`, `#photo`, `#regles`,
`#support`, `#legal`, `#tableau` (administrateur), `#tutoriel`, `#rapide`.

À découper en plusieurs étapes, par familles (proposition à valider par Corentin) :
1. Collection (collection, galerie, fusion, personnage) ;
2. Progression (quêtes, pass, saison, récompenses) ;
3. Ensemble (club, Pôle, social, amis) ;
4. Compétitions (classement, tournois, championnat, challenges) ;
5. Combat de cartes (histoire des cartes, combat, arène, fin de combat) ;
6. Compte et aide (profil, photo, règles, support, mentions légales), puis le tableau de bord.

Pour chaque écran : couché, en-tête Prime Time (« ‹ Retour » / titre / pièces), un écran à la fois, et la barre des
ressources d'avant retirée là où l'en-tête Prime Time la remplace.

## Points connus, pas encore traités

- Le duel contre Malik ne se fige pas pendant la Pause.
- La quête « Récompense du jour » parle encore de « l'accueil ».
- Le défilement au doigt dans un écran couché reste à vérifier sur iPhone.
