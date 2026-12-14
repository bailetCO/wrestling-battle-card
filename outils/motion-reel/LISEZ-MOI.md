# Reels « motion design » de @wrestlingbattlecard — DA validée

**Décision de Corentin (14/12/2026)** : la vidéo d'annonce de la bêta 2.0 est la référence. Tous les prochains Reels
créés pour @wrestlingbattlecard gardent cette direction artistique (DA) et suivent les étapes ci-dessous.

- Vidéo de référence (43 s, 1080×1920) :
  https://assets.vidiq.com/compositions/1c94a295-8885-422c-bf50-a798607a7c44/sbrinb38imjqa53n6hbjfyqu.mp4
  (lien vidIQ permanent ; publiée le 14/12/2026 à 7 h, heure de Saint-Barth).
- Planche des plans : `reference-beta2.jpg`. Page d'animation d'origine : `modele-beta2.html`.
- Charte des couleurs et polices : `docs/studio/GUIDE-DE-STYLE.md` (« Or & Émail »).

## 1. La DA en 10 règles

1. **Fond** : dégradé émail (#1d4f96 → #113772 → #0a2250 → nuit #08193a), une **grille isométrique dorée** qui
   glisse lentement, et une **pluie de paillettes d'or**.
2. **Images du jeu dans des « plaques » or** : cadre doré à reflets (#fff3c4 → #f6d27a → #c8902e → #9a6a1f),
   tranche #7a5416 dessous, grande ombre. Jamais une capture brute plein écran.
3. **Entrée isométrique** : chaque plaque arrive inclinée en 3D (rotateX 58°, rotateZ −45°), puis se pose à plat
   avec un léger rebond. Elle flotte doucement pendant le plan, et repart en basculant.
4. **Le vrai jeu en mouvement** : de vrais plans du monde 3D (orbite de caméra, 60 à 72 images), filmés dans
   l'aperçu local. Le seul clip IA est le plan d'ouverture (≈ 5 s, isométrique), quand c'est utile.
5. **Titres en haut** : un cartouche émail bordé d'or (titre blanc en capitales, Roboto Condensed 800, 76 px ; sous-titre
   doré 44 px). En haut, parce que le bas est réservé aux **sous-titres automatiques** de vidIQ (style shorts-tiktok).
6. **Bandeau permanent** tout en haut : « @wrestlingbattlecard × @cocoach_wrestling » (pilule nuit, bord or).
7. **Ouverture** : logo WBC qui se redresse de l'isométrique vers la face, avec le grand titre doré en dessous.
8. **Fin** : une mosaïque isométrique des plans qui tourne lentement, le logo, le titre, puis un **bouton orange** d'appel
   à l'action (#ffd08a → #f6922a → #d9590f) et une ligne de réassurance.
9. **Rythme** : une image nouvelle toutes les 2 à 4 s, calée **sur la phrase de JARVIS** qui la commente.
   Les plans se chevauchent de 0,2 s.
10. **Son** : voix de JARVIS (voix « Guillaume » de vidIQ, il vouvoie, chiffres écrits en lettres), plus une musique
    orchestrale épique et festive, baissée sous la voix.
    Zone libre de texte : la bande 1250–1450 px, où tombent les sous-titres. Ne rien y placer d'important au début ni à la fin.

## 2. Les étapes (dans cet ordre)

1. **Script** : une phrase par plan (8 à 18 mots), avec seulement des faits présents dans la doc du jeu
   (CAHIER_DES_CHARGES.md, nouveautés). La dernière phrase appelle à tester le jeu et à suivre le compte.
   Le faire relire par Corentin si le sujet est sensible (partenaires, dates).
2. **Voix d'abord** : `vidiq_voiceover_generate` (voiceId `Qrl71rx6Yg8RvyPYRGCQ`, `scriptLines` = une ligne par plan,
   ≈ 14 crédits). Noter le `startSeconds` et le `durationSeconds` de chaque ligne : ils donnent le minutage.
3. **Tournage des images du jeu** (aperçu local, sans réseau extérieur) :
   - `BETA=1 node outils/apercu-jeu/construire.mjs`, puis `python3 -m http.server 5288 -d outils/apercu-jeu/dist` ;
   - `OUT=<dossier> PLAN=$PWD/outils/motion-reel/plans/monde.mjs node outils/motion-reel/tournage.mjs`
     (orbites autour de l'île, du port, des lutteurs et de New York ; `SEUL=ile,ny` pour une partie seulement) ;
     `plans/hall.mjs` filme le Hall, les guichets, la carte d'embarquement et la carte de l'archipel.
     Un nouveau plan = une ligne `orbite(nom, nb, angleDébut, angleFin, inclinaison, zoomDébut, zoomFin)` sur une
     scène de `outils/apercu-jeu/scenes.ts`. Le style `CINE` cache l'interface du jeu pour un plan « cinéma ».
   - Convertir les PNG en JPG 1080×1920 dans `outils/motion-reel/img/`. Y copier `public/ui/logo.webp`,
     `public/ui/or-email/ruban.webp`, et les illustrations utiles (cartes, `voyage-bateau.webp`…).
4. **Animation** : copier `modele-beta2.html` (par exemple `modele-nemea.html`). Modifier le tableau `P`
   (un plan = `id`, début `a`, fin `b`, image `img` ou séquence `seq`, titres `l`), la durée `D`, puis les blocs titre et fin.
   Les débuts et fins viennent des minutages de la voix (le temps 0 de l'animation = la fin du clip d'ouverture).
5. **Contrôle** : `TEMPS=1.5,5,10,… NODE_PATH=$(npm root -g) MODELE=modele-xxx.html node outils/motion-reel/rendre.cjs`,
   puis regarder une planche des images (texte lisible, rien de coupé, bande des sous-titres libre).
6. **Rendu** : `rendre.cjs` sans `TEMPS`, puis
   `ffmpeg -framerate 30 -i frames/%04d.jpg -c:v libx264 -pix_fmt yuv420p -crf 20 -movflags +faststart sortie.mp4`.
7. **Envoi chez vidIQ** : `vidiq_video_upload` avec `localFile`, lancer la commande donnée, puis rappeler avec `uploadId`.
8. **Musique** : `vidiq_generate_music` (instrumentale, ≈ 45 s, « epic cinematic orchestral… festive », 25 crédits).
   Une même musique peut resservir plusieurs fois.
9. **Assemblage** : `vidiq_compose`, format vertical : scène 1 = le clip d'ouverture (s'il y en a un), scène 2 = le MP4.
   La voix passe par son `mcpJobId`. Musique en `volume` 0.6, `duckTo` 0.25. Sous-titres `shorts-tiktok`.
   Coût : ≈ 1 crédit par tranche de 4 s.
10. **Vérification** : regarder les vignettes du résultat. Si un sous-titre chevauche un titre, remonter le titre
    et refaire l'assemblage.
11. **Validation et publication** : envoyer le lien MP4 et la description à Corentin. Publier
    (`vidiq_instagram_publish_reel`, compte @wrestlingbattlecard) seulement à l'heure qu'il a validée.
    Description : « en collab avec @cocoach_wrestling ».

## 3. Budget et pièges

- **Budget** : la bêta 2.0 a coûté ≈ 97 crédits vidIQ (clip IA 36, voix 14, musique 25, deux assemblages 22).
  Sans clip IA et en réutilisant la musique : ≈ 25 crédits. Toute génération payante se fait avec l'accord de Corentin.
- **Téléchargement impossible** : les liens videogen.vidiq.com ne se téléchargent pas depuis le cloud.
  On assemble donc chez vidIQ (vidiq_compose).
- **Caméra** : un plan qui fixe une colline ou un mur ne sert à rien. Contrôler 2 ou 3 images de chaque orbite avant le rendu.
- **Ne rien montrer qui n'existe pas dans le jeu.** Une destination pas encore jouable (Japon…) se montre au
  guichet du Hall, avec la mention « bientôt ».
