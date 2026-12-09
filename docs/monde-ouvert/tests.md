# Les tests : monde ouvert, commun, ancien jeu (tri du 10/12/2026)

Demande de Corentin : ne garder en test que ce qui est utile au monde ouvert, sans empêcher l'autre discussion
Claude Code (sur main) de lancer les siens. Donc **aucun fichier n'est retiré** :

- `npm test` : tous les tests (inchangé, pour main) ;
- `npm run test:monde` : les tests utiles au monde ouvert (tous, sauf ceux listés dans `tests/ancien-jeu.txt`).

## Le classement

**1. Propres au monde ouvert** (règles et lieux du monde) : `monde`, `presentoir`, `relief`, `ponts`, `voyage`,
`position`, `mer`, `ciel`, `pnj`, `rival`, `coureur`, `tenues`, `quete-mystere`, `ile-evenement`, `ile-lutteurs`,
`route-nations`, `stands`, `edition-limitee`, `malik`, `arbitre`, `commentateur`, `corentin`, `sac`, `coup-de-pouce`.

**2. Communs aux deux jeux** (presque tout le reste) : les combats (`gameplay2`, `interactions`, `priorite`,
`enchainement`, `ia`, `auto`…), les cartes et la collection, l'économie (boutique, boosters, fusion, objets,
buffs), le club, le pass, les quêtes, les tournois, la saison, les événements, la sauvegarde, le serveur, les
comptes et les amis. Le monde ouvert les utilise tels quels ; et les sections pas encore refaites (Tournois,
Saison, Clan, Profil…) s'ouvrent toujours en fenêtre sur le monde. Les modules qu'on aurait pu croire réservés à
l'ancien accueil (menu des tuiles, vitrine des écrans verrouillés, bannières des tournois, bouton JARVIS, menu
glissant, retour après un combat) sont encore appelés par ces sections : leurs tests restent.

**3. Ancien jeu seulement** (laissés de côté par `test:monde`, voir `tests/ancien-jeu.txt`) :
- `place-bouton` : la place du bouton 🐞 sur les anciens écrans ; son code n'est plus appelé nulle part.
- `style-raccourcis` : la barre de raccourcis de l'ancienne page Boutique, remplacée par les présentoirs.

À refaire à chaque section refaite sur le monde : quand une ancienne page n'est plus ouverte par rien, ses tests
d'affichage passent dans `tests/ancien-jeu.txt` (ses règles, elles, restent testées).
