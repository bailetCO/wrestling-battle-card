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
