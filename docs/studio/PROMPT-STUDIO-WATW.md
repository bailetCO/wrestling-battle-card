# Prompt : « Studio WATW », l'usine à vidéos de @cocoach_wrestling

À coller dans une **nouvelle discussion Claude Code** (dépôt `bailetco/wrestling-battle-card`). Préparé le 16/12/2026.

---

Bonjour. Lis d'abord `CLAUDE.md`, puis `docs/studio/JOURNAL-DE-BORD.md` (entrées du 16/12/2026 sur le Reel Vox),
`outils/vox-reel/LISEZ-MOI.md` et `outils/vox-reel/exemple-watw/`.

## Qui je suis et ce qui existe déjà

- Je suis Corentin. De 2014 à 2016, à 15 ans, j'ai fait le tour du monde de la lutte avec le projet **WATW
  (Wrestling Around The World)** : 15 jeunes lutteurs, 26 pays, jusqu'aux JO de Rio (en spectateurs). Le projet a été
  lancé par François Lassuye (vice-président de la FFL à l'époque, professeur de sport).
- Une première vidéo est **validée** : la bande-annonce style Vox (1 min 54, 9:16) qui annonce la série sur mon compte
  **@cocoach_wrestling**. Sa direction artistique est **bloquée** et doit être reprise partout :
  - visages redessinés façon film d'animation Disney/Pixar (Higgsfield, Nano Banana Pro, « style B »), pour l'anonymat
    des jeunes ;
  - mise en page Vox : papier crème, photos scotchées, carte du trajet qui se dessine, tampons, cercles au marqueur,
    carnet manuscrit, sous-titres sur bandeau sombre ;
  - narrateur IA français (vidIQ, voix « Nicolas ») en attendant le **clone de ma voix** (à tester) ; dialogues avec
    `change_voice` ; bruitages Epidemic ; musique sans droits ; son à -14 LUFS.
  - L'outil est `outils/vox-reel/` (modèle HTML rendu image par image, carte, mixage). Il ne fait aujourd'hui que du
    vertical 1080×1920.
- Sources déjà disponibles :
  - la page Docs « Journal WATW – Transcription » : mon carnet rouge retranscrit (22/04 → 12/05/2014 et
    3 → 15/09/2014), plus une chronologie tirée de la page Facebook WATW (2013-2019) ;
  - le documentaire YouTube https://youtu.be/Ruu88ldgno4 (images de François Lassuye et Titouan Yhuel) ;
  - tous les médias de la bande-annonce (illustrations, extraits animés, voix, bruitages, musique, plan de montage,
    vidéo finie) : dans le **dépôt privé `bailetCO/studio-watw`** (`episodes/00-bande-annonce/`, voir son README).
    Ajoute-le à la discussion pour y travailler.

## Ce que je veux

Construire un **vrai studio de production** de vidéos sur mon histoire, publiées sur @cocoach_wrestling (YouTube,
TikTok, Instagram), avec une **interface** pour tout piloter depuis mon iPhone.

### Étape 1 — Réunir toutes les sources (« la malle aux souvenirs »)

1. Fais l'inventaire de ce qu'on a déjà (liste ci-dessus) et de ce qui manque.
2. Donne-moi la marche à suivre pas à pas, avec les liens, pour récupérer :
   - **mes données Facebook 2013-2016** (photos, vidéos, publications, commentaires) : « Télécharger vos informations »
     dans l'Espace comptes Meta, période choisie, format JSON, qualité maximale ;
   - **les données de la page Wrestling Around The World** : si je n'en suis pas administrateur, qui le demander
     (François Lassuye ?) et quoi lui demander exactement ;
   - **les photos de mon carnet rouge** (comment photographier les pages : lumière, cadrage, ordre, nommage) ;
   - tout **nouveau document ou carnet** que je retrouverai plus tard (une méthode qui marche à chaque fois).
3. Propose la meilleure façon de te faire passer des fichiers lourds (export Facebook de plusieurs Go) : dossier de
   mon ordinateur partagé avec la session (Remote Control), envoi par morceaux, autre. Sous forme de QCM.
4. Range tout dans une archive classée par **date, pays, lieu, type** (photo, vidéo, texte, page de carnet), avec une
   fiche par élément et des **drapeaux vie privée** : mineurs, prénoms, passages personnels, image d'un tiers.

### Étape 2 — Le plan d'attaque (document à valider, puis une page de présentation)

1. **Recherche à jour** (sources récentes et données vidIQ, pas de mémoire) des formats qui font le plus de vues,
   d'interactions **et de revenus** en 2026 :
   - YouTube long format (durée idéale, chapitres, publicités en milieu de vidéo, seuils du Programme Partenaire) ;
   - YouTube Shorts, TikTok (Creator Rewards : durée minimale, conditions), Instagram Reels et carrousels ;
   - accroches, rythme, fréquence de publication, meilleures heures, séries vs vidéos isolées ;
   - chaînes de référence du même genre (histoires vraies, sport, voyage, style Vox ou animation) et ce qui marche chez elles.
   Chaque chiffre avec sa source et sa date.
2. **La bible de la série** : découpage en saisons et épisodes (par pays et par étape, dans l'ordre du voyage),
   l'arc de l'histoire, les personnages (anonymisés), les fils rouges (le carnet rouge, la Wrestling Family…), et les
   sujets à ne pas toucher.
3. **Une recette par plateforme** :
   - épisode long YouTube en 16:9 ;
   - versions courtes 9:16 (TikTok, Shorts, Reels) ;
   - extraits et promotions Instagram ;
   - miniatures (score vidIQ) ;
   - titres et descriptions par réseau.
4. **La chaîne de fabrication (l'usine)**, étape par étape, avec l'outil et le coût en crédits de chaque étape :
   - recherche dans la malle, script (3 versions, jurys, vérification des faits) ;
   - storyboard, illustrations Higgsfield, plans animés (Seedance) ;
   - voix (clone), plan Vox, rendu, mixage ;
   - déclinaisons, miniatures, descriptions, publication ;
   - mesure des résultats (vidIQ), et ce qu'on change d'un épisode à l'autre grâce aux chiffres.
   Prévoir l'adaptation de `outils/vox-reel` au 16:9 et au long format.
5. Budget mensuel estimé (Higgsfield, vidIQ, autres) et calendrier des premières semaines.

### Étape 3 — L'interface « Studio WATW »

Une interface pensée d'abord pour l'iPhone, où je peux :

1. **Piloter les séries et les épisodes** :
   - une fiche par épisode avec son état : idée → script → validé → images → voix → montage → prêt → publié,
     pour chaque plateforme ;
   - un bouton pour **lancer l'étape suivante**, avec le coût en crédits affiché et ma validation avant toute dépense ;
   - un bouton « **Nouvelle idée** » d'épisode ou de série, qui me renvoie des propositions sous forme de QCM.
2. **Retrouver toutes nos créations** (la médiathèque) : pour chaque vidéo et chaque format, une fiche avec :
   - la **miniature** ;
   - la **vidéo prête à télécharger** ;
   - pour chaque réseau, le **texte prêt à copier** (titre, description, hashtags, chapitres YouTube) avec un bouton
     « Copier » ;
   - une case « publiée » avec la date, le lien et les statistiques.
3. **Consulter la malle aux souvenirs** par pays et par date, avec les drapeaux vie privée.
4. Voir le **calendrier de publication**.

Questions à me poser en QCM avant de construire, chacune avec ta recommandation :

- **Où vit l'interface ?** Un onglet de l'app JARVIS (déjà reliée aux discussions par le pont `jarvis-pont` et la
  commande « Je lance », voir le skill `/relais`), une page admin du site du jeu, ou un artifact claude.ai.
- **Où stocker les vidéos lourdes ?** Firebase Storage du projet, Google Drive, autre. Attention : les fichiers des
  artifacts sont limités à 32 Mo, GitHub ne convient pas aux vidéos.
- **Comment l'interface déclenche le travail ?** Les outils (Higgsfield, vidIQ) tournent dans une session Claude :
  l'interface dépose une demande, une session l'exécute, puis le résultat revient dans la médiathèque.
- **Quel style pour l'interface ?** « Or & Émail » du jeu (`docs/studio/GUIDE-DE-STYLE.md`), ou papier crème façon Vox.

## Après une publication : le lien dans le jeu (Corentin, 19/12/2026)

Chaque fiche des **Luttes du monde** du jeu (`#luttes`) montre les épisodes WATW de sa lutte. Quand un épisode (ou un court,
un carrousel) est publié :
1. noter ses liens publics dans l'app Studio WATW (champ `reseaux` de l'épisode : YouTube, Instagram, TikTok) ;
2. dans le dépôt du jeu, `src/moteur/config.ts`, `REGLES.primeTime.luttes.liste` : sur la lutte concernée, remplir
   `episodes.long` (YouTube), `episodes.court` (Reels, TikTok ou Shorts), `episodes.carrousel` (Instagram), et ajouter
   l'identifiant de l'épisode de l'app dans `episodes.watw` (ex. `['e06']` pour le sumo). Un épisode sans lutte (e01, le
   départ) va dans `watwSansLutte`. Seules les adresses https YouTube, Instagram et TikTok passent le test ;
3. une demande de fusion, comme d'habitude. Les joueurs voient « Nouvel épisode » sur la carte de la lutte.
Corentin peut aussi le demander dans n'importe quelle discussion (« sumo, épisode long : <lien> »). Filet de sécurité : chaque
soir, une tâche planifiée compare l'app et le jeu et le prévient d'un épisode publié sans lien ; JARVIS le signale aussi.

## Règles à respecter

- **Vie privée :** les coéquipiers étaient mineurs.
  - Jamais de prénom ni de nom : le carnet contient des prénoms, ne jamais les publier.
    Correction de Corentin (16/12/2026) : les coéquipiers, David Muller et la famille de Corentin peuvent être nommés
    après l'accord écrit de chacun (tableau des accords de l'app Studio WATW) ; le couple de l'équipe jamais ; le passage
    du carnet sur la famille d'un coéquipier jamais. Sans accord écrit : « un coéquipier ».
  - Visages toujours redessinés.
  - Le passage « famille » du carnet ne se publie jamais.
  - Demander l'accord des personnes avant de parler d'elles nommément. Seul François Lassuye peut être nommé
    (élargi le 16/12/2026 : voir la correction ci-dessus).
- **Droits :**
  - les images du documentaire appartiennent à François Lassuye et Titouan Yhuel, et les photos Facebook sont
    parfois prises par d'autres : vérifier avant d'utiliser ;
  - pas de logo, d'anneaux ni d'images TV olympiques ;
  - pas de musique commerciale (Content ID).
- **Vérité :** rien d'inventé.
  - À Rio, nous étions spectateurs, jamais participants.
  - Les bons chiffres : 26 pays, 2014-2016, 15 jeunes.
  - Après le 12 mai 2014, l'équipe a continué sans moi (boucle Europe du nord).
- **IA :** signaler le contenu généré par IA comme chaque plateforme le demande (YouTube, TikTok, Meta).
- **Façon de travailler** (`CLAUDE.md`) :
  - français simple, une étape à la fois ;
  - plan court d'abord et j'attends ton accord ; questions en QCM ;
  - le coût en crédits donné avant toute dépense ;
  - 2 agents au plus ;
  - commit en français à chaque étape et entrée dans le journal de bord.

**Commence par l'étape 1 :** l'inventaire, puis la marche à suivre pour récupérer les données Facebook et les photos du
carnet. Ne construis rien avant que j'aie validé le plan.
