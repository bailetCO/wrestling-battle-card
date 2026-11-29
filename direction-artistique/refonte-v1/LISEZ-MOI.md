# Refonte visuelle v1 : « Finale olympique en prime time »

Dossier de référence pour intégrer la nouvelle direction artistique dans le jeu (décidée le 28/11/2026 avec Claude, images produites avec ChatGPT).

## Ce qu'il contient
- `fiche-de-style-et-prompts.md` : la direction artistique, les décisions prises, les prompts ChatGPT et la description de chaque écran redessiné. **C'est la référence.**
- `analyse-design.md` : l'analyse experte de la version 0.32 (problèmes à corriger) et les références étudiées (EA FC, Marvel Snap, Pokémon TCG Pocket, Clash Royale).
- `PLAN-INTEGRATION.md` : les 7 étapes d'intégration, avec le message à donner à Claude Code pour chacune.
- `maquette/` : la maquette interactive des 16 écrans (fichiers `.dc.html` du canevas Claude Design). Les chemins d'images pointent vers `public/` (ex. `/ui/cadres/rare.webp`, `/lutteurs/usa/usa-4/rare.webp`). Ces fichiers servent de **modèle visuel** (couleurs, tailles, dispositions, textes, animations CSS) : ils ne s'exécutent pas tels quels dans le jeu (format propre au canevas : `{{trous}}`, `<sc-for>`, `<sc-if>`, `<dc-import>`, classe `DCLogic`). Il faut les **traduire** dans le code du jeu (TypeScript + HTML + `src/page/style.css`).
- Lien de la maquette en ligne (privé, pour Corentin) : https://claude.ai/artifact/5yHhGY7nS6pzmmc1QfHAXe

## Les images (dans `public/ui/`)
- `cadres/` : commune, rare, epique, legendaire, champion (1 cadre par rareté, fenêtre transparente), `dos.webp` (dos de carte), `gabarit.json` (position de la fenêtre, du nom, du médaillon, des infos et de l'étiquette, en %).
- `boosters/` : classique, rare, epique.
- `fonds/` : arene (accueil), tapis (combat, vu de dessus).
- `icones/` : 28 icônes (piece, medaille, boutique, collection, combat = icône VS, club, social, quetes, cadeau, histoire, saison, tournois, classement, reglages, cadenas, notification, parrainage, son, pieces-pile, bourse, sac-pieces, malle-pieces, medailles, ceinture, fusion, puissance, temps, amelioration).
- `arbitre/` : rouge (bras levé, manchette rouge = le joueur marque ou gagne), bleu (l'adversaire).
- Originaux haute définition : dans le Google Drive de Corentin.

## Règles d'or
- Seul l'affichage change : le moteur (`src/moteur/`), ses règles, ses chiffres et ses tests restent intacts.
- Tout le texte est écrit en code (jamais dans les images).
- « $ » devient « pièces » ; « Jeux Olympiques » devient « Les Jeux » (marque protégée, aucun anneau olympique).
- Touche manga réservée aux gros moments (projection 4-5 points, combo, tombé, légendaire au booster) ; points ordinaires = bandeau télé sobre.
- Code couleur : rouge = toi (coin rouge), bleu = adversaire, orange = spécial (zone de passivité), or = légendaire et victoire ; familles d'action : attaque #ff8a5c, défense #7fd18b, contre #c79bff, feinte #ffd166.
- Boutons en volume façon Clash Royale : jaune = action principale, bleu = secondaire, vert = achat / positif, gris = indisponible.
