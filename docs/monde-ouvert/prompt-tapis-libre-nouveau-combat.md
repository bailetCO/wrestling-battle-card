# Prompt : Tapis Libre, un nouveau système de combat inspiré du jeu concurrent

Rédigé le 18/12/2026 par la discussion « Prime Time partout », à la demande de Corentin. À coller dans la discussion qui
s'occupe du combat du Tapis Libre (ou dans une nouvelle discussion).

---

Bonjour ! Lis CLAUDE.md, puis docs/studio/JOURNAL-DE-BORD.md (parties 2, 4, 6 et 7, et les entrées du Tapis Libre).

## Ce que veut Corentin

Corentin a étudié en détail un jeu de lutte concurrent (captures et vidéos sur son Mac). **Il adore le fonctionnement de son
combat** et veut qu'on le mette en place dans notre Tapis Libre, comme **un nouveau style de combat**. Ce système doit
devenir **la base solide de tous nos combats de lutte traditionnelle** : la lutte libre, le folk et, plus tard, les autres
styles (lutte de plage, laamb, gouren…). Chacun gardera ses règles propres posées sur ce même moteur.

Règles de création, à respecter partout :
- On reprend **le fonctionnement** : commandes, rythme, lisibilité, enchaînement debout → transition → sol. **Jamais** leurs
  visuels, leurs noms de prises ou de modes, leurs textes ni leurs sons.
- **Nos noms de prises**, ceux du jeu : `REGLES.tapisLibre` et `src/moteur/tapis-libre.ts` (simple jambe, double jambe,
  tour de hanche, bras roulé, arraché, ceinture arrière, soulevé…). Une prise nouvelle prend un nom de vraie lutte en français.
- Nos visuels (lutteurs 3D du monde, tapis WBC), notre direction artistique et nos sons.
- Les règles (points, périodes, écart de fin) **peuvent changer** : on garde ce qui rend le combat agréable et on écrit nos
  propres règles dans `config.ts`.

## Ce qu'on sait déjà du combat concurrent (première analyse)
- Pendant le match : pause en haut à gauche, avec un bouton **Provocation** juste à côté (une célébration jouée en plein
  combat) ; le score au centre, dans deux cartouches aux couleurs des deux lutteurs, avec le chrono ; la règle de fin rappelée en
  haut à droite (« écart de X points ») ; en partie classée, les points à gagner ou à perdre affichés en petit.
- Des **messages d'erreur** par-dessus l'action quand une attaque est mal lancée (« trop loin », « pas d'angle »).
- Les réglages proposent : stick qui **suit le pouce** ou **fixe** ; **deux dispositions de boutons** (classique et
  défense) ; replay instantané oui/non ; effets de takedown (tous, les miens seulement, aucun).
- Le glossaire des prises est rangé par thème : bases, contres, haut et bas, au sol, debout, points, chrono et passivité,
  finir le match, attaques. Chaque prise a une fiche (étapes, « comment la défendre ») et un bouton « Essayer » contre un
  mannequin. Pendant l'essai, la fiche reste affichée.
- Contre l'ordinateur : niveau de 0 à 12 avec une phrase par niveau, règle d'écart de points, phase au sol (activée,
  désactivée ou tutoriel), choix de l'arène.

**L'analyse détaillée du combat** (commandes, debout, transitions, sol, jauges, points, rythme, ordinateur) est faite à
partir des vidéos par la session du Mac. Elle est rangée dans `docs/studio/ANALYSE-COMBAT-REFERENCE.md` (récupère
`origin/main` ou la branche `claude/mon-lutteur`). Si le fichier n'y est pas encore, demande-la à Corentin.

## Ce que j'attends de toi, dans l'ordre
1. **Comprendre l'existant** : le Tapis Libre actuel (`src/moteur/tapis-libre.ts`, `src/page/tapis-libre/jeu.ts`,
   `src/monde/scene-tapis-libre.ts`, `REGLES.tapisLibre` dont `folk`), son ordinateur (`tapis-libre-ia.ts`) et ses tests.
2. **Comparer** avec l'analyse : ce qu'on a déjà, ce qui manque, ce qui est différent. Fais-le court, sous forme de tableau.
3. **Proposer un plan court à Corentin** (CLAUDE.md : une étape à la fois, ses questions en QCM). Je propose ce découpage, à
   ajuster :
   - a. **Le moteur commun** : un « style de combat » = des commandes + des règles. On le branche à côté de la lutte libre et
     du folk, sans les casser. Leurs règles deviennent des réglages de ce moteur.
   - b. **Les commandes** : stick qui suit le pouce ou fixe, disposition classique ou défense, retour visuel des fenêtres
     d'attaque et de contre, messages d'erreur courts par-dessus l'action.
   - c. **Debout et transitions** au rythme de l'analyse, avec nos prises.
   - d. **Le sol** et les points.
   - e. **L'ordinateur** en 13 niveaux (0 à 12), avec une phrase par niveau ; la phase au sol activable ou non.
   - f. **Le bouton Provocation**, qui joue la célébration choisie du joueur (aujourd'hui les 3 gestes de victoire :
     `REGLES.primeTime.lutteur.celebrations`). Corentin l'a validé le 18/12/2026.
   - g. **Le glossaire des prises** avec « Essayer » contre un mannequin, la fiche restant affichée pendant l'essai.
   - h. Ensuite seulement, les autres styles traditionnels sur ce moteur. **Validé par Corentin le 18/12/2026** : le Tapis
     Libre devient le mode par défaut du menu, et les « Luttes du monde » s'ajoutent à côté. Les deux premières, jouables dès
     le début : **le laamb (Sénégal) et le sambo (Russie)**. Puis la lutte universitaire, le sumo, la lutte à l'huile, le bökh,
     la lutte à la culotte, le gouren, le kurash et le chidaoba, débloqués par leur premier défi dans l'aventure. Détails et
     maquette : `docs/studio/PLAN-PRIME-TIME-PARTOUT.md` (fin du fichier).
4. **Les images et animations** qui manquent (prises nouvelles, poses, mannequin) : prépare le lot et demande-le à la
   session du Mac, comme d'habitude (`outils/pieces-a-joindre/lots/`, branche `generations-chrome`).

## À ne pas casser
- Le combat en ligne du Tapis Libre (`tapis-ligne.ts`), le Défi du jour, le niveau des duels selon la réponse du premier
  lancement (`niveauTapisLibre`), les sons du Tapis Libre.
- Le Tapis Libre est un écran **Prime Time couché** (guide de style § 10) ; « Menu » ouvre la même Pause partout.
- Tous les chiffres dans `config.ts` ; le hasard par une seule fonction ; les règles sans affichage, avec leurs tests.

À la fin de chaque étape : tests, photos au robot, explication en français simple pour Corentin, commit, et une entrée au
journal de bord.
