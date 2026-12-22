# Reprise : les modes de combat 3D (après le 17/12/2026)

Écrit à la fin de la discussion « Modes de combat 3D » (branche `claude/modes-combat-3d`, archivée), pour la discussion qui reprendra.
Tout ce qui suit est sur main (demandes n° 266 et 268) et publié pour les joueurs en 0.131.0.

## Ce qui est fait
- **Duel éclair à deux, en ligne** : règles (`src/moteur/duel-eclair.ts`, `duelADeux`, `vue`), réseau (`src/moteur/duel-ligne.ts`), écran
  `ouvrirDuelEclair()` (`src/page/ecrans/duel-eclair.ts`), appelé par le stand du Cercle de Poussière au Nexus (autre discussion).
- **Écran partagé** du duel (`src/page/duel/ecran-duel.ts`, `duel.css`, pilotes solo et en ligne), aussi utilisé par la maquette
  `outils/cercle-poussiere/` (https://claude.ai/artifact/HuftRtNNby8zVkYQqAERXL).
- **Combinaison d'attaque**, défense (une ratée arrête la défense, toucher à côté ignoré, contre à 2 zones), retour du toucher (vibration,
  éclair, son), défense en ligne +30 %.
- **Malik au club en duel éclair** (`src/page/ecrans/malik-duel.ts`, `duel-monde.ts`), décor du dojo (`src/monde/club-duel.ts`), lutte
  olympique par défaut et plage au choix (`REGLES.combat3d.duel.reglements`), mêmes gains qu'avant, plus facile en Tranquille.
- **Lutte de plage** chez Christophe, le vieux pêcheur et Enzo (`duel-plage.ts`, `REGLES.combat3d.duel.plageMonde`), sans gain.
- Essais automatiques : `outils/apercu-jeu/essai-duel.mjs` (deux navigateurs), `essai-malik.mjs` (et `PLAGE=port-pecheur`).

## Reste à faire (à poser en QCM à Corentin)
1. Les récompenses : tampon au passeport, série de jours, 5 disciples avant le maître, gains de la lutte de plage.
2. Le Kit communication et les slides d'annonce : présenter le duel de Malik, la lutte de plage, le duel en ligne.
3. « S'entraîner avec lui » (un lutteur du club contre Malik) : encore un combat de cartes ; le passer en duel ou non.
4. Le bouton « Publier maintenant » du tableau de bord ne lance pas le programme « Publier le jeu » (le 17/12, lancé à la main sur GitHub).
5. Un modèle 3D pour le vieux pêcheur (en attendant : « aventurier »).
6. Les autres styles (sumo, laamb…) ; le German suplex attend les vidéos de Corentin.
7. Après la refonte de l'interface (discussion « WBC Monde ouvert - principal ») : vérifier que l'écran du duel (`main.cp`, `S.tapisLigne`)
   et le retour au monde marchent toujours.

## Pièges connus
- Les robots des tests doivent avoir un temps de réaction humain (0,5 s) ; comparer deux joueurs identiques (même style).
- « personnage » n'est pas une carte : passer par `lutteurParDefaut` / `defCombattantMonde` (voir le journal du 17/12).
- L'aperçu complet du jeu dépasse 23 Mo : il ne peut plus être publié en un seul artifact.
