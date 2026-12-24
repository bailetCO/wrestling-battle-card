# Duel éclair et combat au chrono en ligne : les envois passent sous la limite du relais (23/12/2026)

Le relais broker.emqx.io jette ce qui dépasse 10 messages par seconde et par téléphone. Outil : `outils/mesure-relais/duel-et-chrono.ts` (les
vraies règles du dialogue, deux connexions par salle, des joueurs simulés, sans écran). 3 passages de 2 minutes avant et 3 après, en
alternance ; à chaque passage, 3 salles de duel et 1 salle de chrono.

| | Avant | Après |
|---|---|---|
| Duel, réglage (hôte / invité, par seconde) | 15 / 20 | **9 / 9** |
| Duel, messages de l'hôte perdus | 27 à 28 % | **0 %** |
| Duel, messages de l'invité perdus | 43 % | **0 %** |
| Duel, attentes de plus de 0,3 s, par minute et par sens | 50 à 60 | **2 à 7** |
| Chrono, réglage de l'invité (hôte inchangé : 10) | 15 | **9** |
| Chrono, messages de l'invité perdus | 27 % | **0 à 1 %** |
| Chrono, attentes de l'invité de plus de 0,3 s, par minute | 50 à 54 | **4 à 6** |
| Délai habituel d'un message | 176 à 266 ms | 177 à 187 ms |

- Vrai jeu, deux écrans (`outils/apercu-jeu/essai-duel.mjs`, `RETARD=180`, fil imité) : duel complet et revanche, scores d'accord, aucune erreur.
- **Le combat au chrono en ligne n'a plus d'entrée dans le jeu** depuis la 0.136.1 (`ouvrirSalleTapis` n'est appelé nulle part) : réglage
  corrigé par sécurité, sans effet pour les joueurs.
- **À décider (non corrigé)** : dans la simulation, au délai mesuré (0,18 s), l'invité arrête 13 % des prises, l'hôte 37 %. L'hôte attend sa
  défense 0,35 s (`graceS`) ; l'aller-retour prend souvent plus. Avec 0,5 s : 35 % et 36 %. Sur le vrai relais, trop peu de duels pour conclure.
- Non mesuré : deux vrais iPhone, la 4G.
