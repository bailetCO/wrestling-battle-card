# WBC-11 · gel de départ du Tapis Libre (22/12/2026, 23 h 40 à 23 h 57, heure de Saint-Barth)

Version : 0.137.8, puis 0.137.9 (branche `claude/wbc11-gel-depart`), construite (`npm run build`), servie sur le Mac
(`outils/mesure-f2/mesurer.mjs`, Chromium sans fenêtre, carte graphique du Mac). Mac au calme : charge 2 à 6 (un chiffre).
Fiche : `missions/WBC-11.md` dans studio-commun.

## La cause

Le gel vient du **son**, pas de la 3D. Au coup d'envoi, l'arbitre fait signe : c'est le premier son du combat. Si le
haut-parleur du jeu (le « contexte audio » du navigateur) n'est pas encore ouvert, il s'ouvre à ce moment-là, et ça bloque la
page d'un coup (**593 ms** dans le profil du processeur, sur les 776 ms de la longue tâche).

- La trace Chrome (`TRACE=1`) montre une seule longue tâche au départ (776 ms), sans dessin ni carte graphique.
- La sonde du dessin (`avant-sonde.txt`) : l'image qui suit a attendu 783 ms, mais le jeu n'y a passé que 15 ms, et WebGL 0,2 ms.
- Le profil du processeur pointe la fonction qui ouvre le haut-parleur (`contexte()` de `src/page/son.ts`), appelée par le
  bruitage du coup d'envoi.
- Contre-épreuve (`avant-premier-toucher-sonde.txt`) : avec un « premier toucher » simulé pendant le chargement, comme un vrai
  joueur qui a touché les menus, plus aucun gel au départ. Les 0,7 s passent pendant le chargement.

**Pour les joueurs :** d'habitude, le haut-parleur s'ouvre au premier toucher dans les menus, donc bien avant le combat. Le
gel touchait surtout la mesure (`?mesure` ouvre le Tapis sans toucher) et tout combat ouvert avant le moindre toucher. Les
hypothèses de la fiche (programmes de dessin, ombres, textures, squelettes) sont écartées au départ de la garde : 0 programme
préparé après le début du combat. Les 9 programmes se préparent pendant le chargement.

## La correction (0.137.9)

Le haut-parleur s'ouvre pendant « Le tapis se déroule… », une fois l'écran dessiné (`preparerSon()`, `src/page/son.ts` et
`src/page/tapis-libre/jeu.ts`). Rien ne change si le son est coupé, ni s'il est déjà ouvert.

## Avant / après (3 passages chacun, sans TRACE)

| | Avant (0.137.8) | Après (0.137.9) |
|---|---|---|
| Pire image des 10 premières secondes (garde) | 668 · 615 · 655 ms | **19 · 44 · 18 ms** |
| Images par seconde pendant la garde | 56,2 · 56,6 · 56,4 | 60 · 59,9 · 60 |
| Séquence partie après l'ouverture | 7,5 · 7,4 · 7,4 s | 6,9 · 7,3 · 7,0 s |
| 90 s de jeu en | 90,5 s | 90,0 s |
| Score | 10-2 (×3) | 10-2 (×3) |
| Prises | 19/19 | 19/19 |

- Les critères de la fiche sont tenus : aucun gel de plus de 100 ms après l'apparition des lutteurs (au plus 44 ms pendant la
  garde ; sur tout le combat, une image de 49,6 ms vers 70-80 s dans 1 passage sur 3, sans lien avec le son, toujours sous la
  cible de 50 ms du Mac) ; le chargement n'est pas plus long ; même score, et les règles n'ont pas changé.
- Les passages « après » portent sur la construction du 22/12 à 23 h 50, correction comprise, faite avant le passage du numéro à
  0.137.9 : leurs diagnostics affichent encore 0.137.8.
- La contre-épreuve du « premier toucher » est un essai ponctuel (un script à part, non gardé) : un `pointerdown` envoyé à la
  page dès qu'elle est chargée, puis la sonde du dessin.
- Passage enregistré après la correction (`apres-sonde.txt`) : la longue tâche (645 ms) tombe 1,1 s **avant** la fin du
  chargement, derrière « Le tapis se déroule… ».
- À mesurer sur iPhone (séance de Corentin) : ouvrir l'adresse `?mesure` de la version de test et lire la tranche « Garde ».

## Les outils

- `TRACE=1 node outils/mesure-f2/mesurer.mjs …` : la trace Chrome (`passage-N-trace.json`, environ 60 Mo, pas gardée ici) et la
  sonde du dessin (`passage-N-sonde.txt`, `outils/mesure-f2/sonde-gl.mjs`).
- `node outils/mesure-f2/lire-trace.mjs <trace> [seuil-ms]` : les longues tâches et ce qu'elles font.
- Les repères du jeu (`performance.mark`, sans affichage) : `wbc:tapis-premier-rendu`, `wbc:tapis-fin-chargement`,
  `wbc:tapis-garde` (première image du combat), `wbc:tapis-commandes` (premier pas des règles).
