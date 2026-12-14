# Films des illustrations de combat

Chaque film de combat part d'une image de **départ** et finit sur l'illustration du jeu
(`public/ui/combat/NN-cote.webp`), qui sert aussi d'image fixe quand le film ne joue pas.

- `sources/NN-cote-depart.webp` : l'image de départ du film (1200×800, même style que l'illustration).
- Fabrication : Higgsfield, modèle **MiniMax H3 Max** (il respecte vraiment l'image de départ et l'image d'arrivée),
  5 s, 480p, environ 7,5 crédits par film. Seedance Mini ne s'en sert que comme inspiration : à éviter ici.
- Pour importer une image dans Higgsfield, donner son adresse publique (raw.githubusercontent.com ou le site du jeu) :
  l'envoi direct de fichier est bloqué depuis les sessions Claude dans le cloud.
- Les films se rangent sans son, 640 px de large, moins de 1 Mo.

Règles vues avec Corentin (14/12/2026) :
- Double-jambe : la tête de l'attaquant est **à l'extérieur, contre la hanche**, jamais entre les jambes.
- Arbitre : le poignet de la main levée a la couleur de celui qui marque (bleu pour le côté bleu), l'autre poignet l'autre couleur.
- Visages : le lutteur bleu est le chauve, le rouge a les cheveux bouclés, sur toutes les illustrations d'une même action.

Films déjà faits (`films/`, pas encore branchés dans le jeu, en pause à la demande de Corentin le 14/12/2026) :
02-rouge, 02-bleu (MiniMax H3 Max, 5 s, départ → arrivée), 03-rouge, 10-rouge, 14-rouge (Grok Video Lite, 3 s,
à partir de l'illustration seule ; anneaux olympiques au fond de 03-rouge, acceptés pour cette fois).
