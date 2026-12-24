# Duel éclair en ligne : attendre la défense 0,5 s au lieu de 0,35 (23/12/2026)

L'hôte attend un toucher de défense parti à temps de l'autre téléphone. 0,35 s ne couvrait pas l'aller-retour par le relais (environ 0,18 s par
trajet, plus l'attente du prochain envoi). Décision de Corentin : « Oui, 0,5 seconde » (`REGLES.combat3d.duel.deux.graceDefenseS`).

Vrai relais, joueurs simulés, 5 salles par attente, en même temps, 8 minutes (`outils/mesure-relais/duel-et-chrono.ts`) :

| Prises arrêtées | Attente 0,35 s (55 duels) | Attente 0,5 s (48 duels) |
|---|---|---|
| Hôte | 41 % (43 sur 104) | 47 % (50 sur 107) |
| Invité | **12 %** (14 sur 115) | **38 %** (36 sur 94) |
| Duels gagnés par l'invité | 21 sur 55 | 21 sur 48 |

- Seule la défense change. Le signe d'attaque et la combinaison gardent 0,35 s (`graceS`) : en simulation, les allonger n'apporte rien de plus.
- Contrepartie : une zone de défense laissée passer est perdue 0,15 s plus tard.
- **Limite** : avec un trajet de 0,25 s, l'invité reste désavantagé en simulation (15 % des prises arrêtées, contre 37 % pour l'hôte).
- Vrai jeu, deux écrans (`outils/apercu-jeu/essai-duel.mjs`, `RETARD=180`) : duel complet et revanche, scores d'accord, aucune erreur.
- Non mesuré : deux vrais iPhone, la 4G.
