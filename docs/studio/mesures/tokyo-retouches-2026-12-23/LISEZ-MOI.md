# Essai « Tokyo » : retouches de D5 (23/12/2026, nuit, 3 h à 3 h 30 heure de Saint-Barth)

Décision D5 de Corentin (`docs/monde-ouvert/decisions-suite.md`, n° 47) : « À finir », puis il juge. Branche
`claude/nuit-tokyo-ba5fd4`, **à juger, pas fusionnée**. La page d'essai n'est pas dans le jeu des joueurs.

## Ce qui a changé (`outils/essai-tokyo/`)
- **Immeuble d'angle** (modèle reçu) : le gris neutre de sa texture (416 m² sur 650) est repeint en plâtre beige au chargement
  (`beige`, `monde.ts`) ; 18 vitres posées au-dessus des rebords du modèle (façades sud et est, 3 étages), la plupart allumées
  (`vitresImmeuble`, `formes.ts`).
- **Boutiques** : les bouts et le dos des deux rangées habillés (plâtre, cadre de bois, petites fenêtres, gouttières ; au sud une
  enseigne sans écriture, une lanterne et une plante ; `habillageBoutiques`).
- **Dessinés par le code, sans dépense** : sanctuaire (marches, claire-voie, corde sacrée et papiers, cloche, deux renards,
  plaquettes de vœux) ; koban (socle, bas en carreaux, auvent, porte vitrée, cadres, enseigne et insigne, lampe rouge sur potence,
  panneau d'avis, antenne) ; bancs (lattes espacées, dossier incliné, pieds de fonte, accoudoirs, dalle) ; maisons (fenêtres
  derrière et sur un côté, gouttières, climatiseur, réservoir d'eau sur certains toits hauts).

## Mesure (Mac, Chromium sans fenêtre, 1920×1080, finesse 1, mesure intégrée de 10 s ; Mac chargé)
`mesure-avant.txt`, `mesure-apres.txt` : 3 tours en alternance. Images par seconde (allée jeu / allée basse / carrefour jeu /
carrefour basse) : tour 1 avant 33 · 33 · 41 · 39, après 31 · 31 · 40 · 39 ; tour 3 avant 23 · 25 · 30 · 28, après 22 · 26 · 29 · 30.
Le tour 2 « après » (11 · 3 · 13 · 39) tombe pendant un pic de charge du Mac (il remonte à 39 dans la même minute) : écarté.
**Pas d'écart mesurable au-delà du bruit (2 images/s au plus)**, pour 27 à 35 % de triangles en plus (155 000 → 198 000 dans
l'allée) et 2 ou 3 appels de dessin en plus. Jamais mesuré sur iPhone : c'est le premier point de la séance.

## Les outils
- `outils/essai-tokyo/photos.mjs` : photos (12 vues des deux caméras + 7 détails), mesure, images d'une orbite.
- `outils/essai-tokyo/mp4.swift` : assemble les images en MP4 sans ffmpeg (AVFoundation du Mac).
