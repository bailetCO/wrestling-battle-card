# Idées en attente

Tenu par la compétence `/note` : les idées de Corentin mises en attente (ou abandonnées), avec leur plan court.
Les idées « à faire » sont réalisées puis décrites dans le cahier des charges.

## En attente

### Audit visuel du 04/12/2026 (skill /promptcheck)
Rapport : https://claude.ai/artifact/NwSaW2dqdMd5WNb29cYhVA. Corentin a choisi de faire les 3 petites, la fin de
combat, les onglets, la fusion et le booster ; ces deux-là attendent.
- **Murs de texte** · moyenne : sous le titre, une seule ligne ; les chiffres en pastilles (« Victoire +25 »…) ;
  le détail derrière un bouton rond « ? » (Fusion, Combat, Tournois, Combat classé, Mode histoire).
- **Vitrine des écrans verrouillés** · moyenne : un modèle commun (fond de la section, cadenas peint, 3 vignettes
  de ce qu'on y trouvera, jauge or, bouton jaune) pour Mon Club fermé, Saison, Pôle sans compte, Récompenses vides.

### À faire après le Tournoi de Noël (noté le 03/12/2026)
Corentin a choisi de faire d'abord les idées du tournoi ; celles-ci suivent, dans cet ordre conseillé.
- **Ordre des collections** · petite : onglets du plus récent au plus ancien (Classique, Noël, Mon lutteur,
  Créateurs, Série de base) ; à confirmer : l'onglet ouvert par défaut.
- **Carte de l'accueil qui pivote** · petite : on la touche et elle tourne sur elle-même en suivant le doigt, sans
  bouger du centre du tapis. À trancher : montrer le dos et revenir de face au lâcher (conseillé), ou rester
  où on la lâche, ou petite inclinaison seulement. Un simple appui ouvre toujours la carte.
- **Boutique, Champions du Monde** · petite à moyenne : vraies illustrations au lieu des anciens portraits dessinés,
  3 Champions au hasard chaque jour (les mêmes pour tous), prix plus haut (aujourd'hui 200 pièces ; conseillé
  3 000, comme une Légendaire Noël → Champion). À trancher : parmi les 12 Champions du Monde ou parmi les 120
  lutteurs en version Champion ; le prix.
- **Social** · moyenne : « Mes amis » en premier ; bouton « Voir le profil » (pseudo, niveau, carte Personnage) ;
  il faut une petite lecture serveur de la carte d'un ami. Montrée seulement aux amis.
- **Collection classique + série de base** · grosse : les 24 épiques et 12 légendaires de la série de base (96
  illustrations déjà faites) prennent le modèle classique (logo WBC, Classic Collection, numéro) en gardant
  leur illustration ; total 018 → environ 114. À trancher : mêmes cartes habillées (conseillé) ou nouvelles
  cartes à gagner.

### JARVIS dans le jeu (noté le 02/12/2026) · grosse
- **Joueur** : dans la fenêtre 🐞, « Discuter avec JARVIS » : il pose des questions pour comprendre le
  problème, connaît les problèmes déjà connus et leurs solutions, guide le joueur, puis joint le résumé au
  signalement.
- **Administrateur** : sur chaque signalement, « Demander une correction à JARVIS » crée une demande ; une
  session Claude Code (tâche programmée) fait la correction avec les tests et ouvre la demande de fusion ;
  Corentin est prévenu (ntfy) et fusionne (ou « publie et fusionne »). Le jeu n'écrit pas de code lui-même
  (pas de clé GitHub dans le serveur du jeu).
- **Il faut** : une clé API Anthropic (payante, limite par joueur et par jour), des garde-fous (le jeu
  seulement, aucune donnée personnelle demandée), une mention dans « Confidentialité » (mineurs).
- **Raison de l'attente** : choix de Corentin (02/12/2026), après les idées plus petites.
