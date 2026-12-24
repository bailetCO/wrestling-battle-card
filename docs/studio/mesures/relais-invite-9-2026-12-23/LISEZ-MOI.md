# L'invité du Tapis à deux : 15 puis 9 messages par seconde (23/12/2026, 20 h 38 à 20 h 57, heure de Saint-Barth)

Vrai jeu construit (0.137.21, réglage 15, et le même avec 9), deux navigateurs sur le Mac, 60 secondes de combat par passage, en alternance,
par le vrai relais broker.emqx.io, noms neutres. Outil : `outils/fil-firebase/mesurer.ts` (demande n° 350, en brouillon), copié à part.

| | Avant (15), 7 passages | Après (9), 7 passages |
|---|---|---|
| Commandes de l'invité perdues en route (comptées une par une, 4 passages) | 18 à 27 % | **0 %** |
| Arrêts de l'invité (plus de 0,3 s sans commande), par minute | 45 à 56 | **6 à 26** |
| Délai des commandes, en général | 177 à 262 ms | 178 à 260 ms |

- **Les arrêts qui restent** viennent surtout du navigateur du Mac, pas du relais : 7 à 13 trous par minute existent déjà au départ. Au passage
  de contrôle, chacun tombe pendant un gel d'affichage de durée voisine. Ces gels existent aussi avant la correction. Les autres sont des
  messages arrivés en retard.
- **Contrepartie** : à 9 par seconde, un bouton touché attend jusqu'à 0,12 s avant de partir, au lieu de 0,08 s. Avant, il pouvait se perdre et
  repartir plus tard.
- Non mesuré : deux vrais iPhone, la 4G.
