# WBC Monde ouvert : décisions de Corentin, suite (7 décembre 2026, après-midi)

Complète decisions.md et plan-technique.md.

## État
- Étapes 1 (socle), 2 (Île principale) et 3 (vrais écrans derrière les portes) faites sur la branche monde-ouvert et validées par Corentin sur l'aperçu d'essai.
- Aperçu d'essai (même lien) : https://claude.ai/artifact/TFeZA9tQ2LkHK3kqMrkJQY. Depuis l'étape 3, il contient le vrai jeu avec une partie fictive (coach « Testeur », tout débloqué, 5 000 pièces), coupé du serveur : garde réseau dans la page (outils/apercu-jeu/garde-reseau.ts) et images rangées en paquets (outils/apercu-jeu/images.py, paquets.ts). Construction : node outils/apercu-jeu/construire.mjs, puis publication de dist/ (index.html, packs.json, p-*.txt).
- Incident du 7 décembre (16 h 10) : un essai automatique de JARVIS, lancé avant la garde réseau, a pu joindre le vrai serveur une fois (session anonyme, une fiche de visite du jour, une fiche « en ligne » au pseudo « Testeur », visible 5 minutes au plus). Corrigé : la garde bloque tout autre site, et les essais bloquent aussi le réseau de leur côté.

## Images : ce ne sont que des maquettes, cohérence obligatoire
- Les images ChatGPT de l'archipel et des îles sont des maquettes de référence, pas les décors finaux.
- Garder la cohérence de génération de chaque maison, de chaque île et de chaque personnage, pour éviter les incohérences entre les scènes : une « bible visuelle » (fiche par maison et par personnage : forme, couleurs, matières, vues de face et de profil), l'image de l'archipel jointe à chaque génération, et les mêmes fiches réutilisées pour les modèles 3D.

## Nouvelles interactions demandées
- S'asseoir sur les bancs ou les chaises, à côté de personnages avec qui on peut interagir.
- Pêcher pour le plaisir ; une prise réussie donne des objets du jeu.
- Un bouton sprint pour se déplacer plus vite sur les îles.
- Une mini-carte ; un appui l'ouvre en grand : carte du jeu, position du joueur, objectifs en cours et objectifs à venir.

## Distinguer les actions (demande de Corentin)
- Entrer dans un bâtiment = nouvelle scène à l'intérieur, avec des éléments en lien avec lesquels interagir.
- Parler = boîte de dialogue.
- Toujours un moyen visible de revenir au monde.

## Rappels de règles déjà prises
- Équipe du monde : 5 lutteurs + coach, toute carte possédée sauf la série de base, une seule version par personne ; sac et équipe accessibles partout ; dojo de l'équipe dans la Maison du club.
- Actions : une par famille + la spéciale en 5e ; à la montée de rareté, la nouvelle action remplace celle de sa famille ou est refusée ; vieux sage caché (easter egg) pour réapprendre contre un objet rare.
