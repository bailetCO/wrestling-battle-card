# Scènes de combat 3D validées par Corentin (10/12/2026)

Les 89 scènes de la page https://claude.ai/artifact/Ej3jcLBXWFbhphDAicg3fQ : 82 validées telles quelles, 7 corrigées par
Corentin (marquées « corrigée »). Chaque scène se joue en quatre temps ; Rouge est celui qui fait l'action du titre.
C'est la référence pour les animations des modèles 3D en combat. Les dessins de la page (pantins) sont indicatifs :
le texte fait foi.

Règle née de ces scènes (confirmée par Corentin le 10/12/2026, codée) : pour « Attaque aux jambes vs Esquive », dans
les combats du monde ouvert seulement, si son esquive lui a donné la Vision de jeu, Bleu peut prendre le dos et
marquer 2 points avec un petit bouton éphémère (1,5 s). Détail : `CAHIER_DES_CHARGES.md`, « Prendre le dos après une esquive aux jambes ».

## Attaques réussies

### Attaque vs action ratée ou feinte (corrigée)
`att-attaque-base` · Attaque réussie · 2 points · 2.5 s
1. Les deux lutteurs sont en garde, face à face.
2. Rouge avance et saisit Bleu au bras et à la nuque.
3. Il le tire vers l'avant et vers le bas : Bleu plie et pose les mains. Rouge recule ses jambes et appuie des deux mains sur les épaules de Bleu.
4. Bleu est à plat ventre, Rouge passe derrière lui et le contrôle.
Effet de jeu : Bleu perd 1 d'endurance.

### Simple jambe vs action ratée ou feinte
`att-simple-jambe` · Attaque réussie · 2 points · 2.5 s
1. Les deux lutteurs sont en garde, face à face.
2. Rouge baisse son niveau, plonge et saisit UNE jambe à deux bras, tête contre la hanche.
3. Il se relève en soulevant la jambe : Bleu sautille sur un pied.
4. Rouge fait tomber Bleu sur le dos et reste sur lui.
Effet de jeu : Bleu ne pourra pas matraquer au tour suivant.

### Double jambe vs action ratée ou feinte
`att-double-jambe` · Attaque réussie · 4 points · 2.5 s
1. Les deux lutteurs sont en garde, face à face.
2. Rouge plonge et enserre les DEUX jambes derrière les genoux, épaule dans le ventre.
3. Il pousse vers l'avant : Bleu bascule en arrière.
4. Bleu tombe sur le dos, Rouge arrive sur lui.

### Ceinture arrière vs action ratée ou feinte (corrigée)
`att-ceinture-arriere` · Attaque réussie · 5 points · 3 s
1. Les deux lutteurs sont en garde, face à face.
2. Rouge passe dans le dos de Bleu et le ceinture à la taille.
3. Il le soulève légèrement : les pieds de Bleu quittent le tapis.
4. Il le balaie d'une jambe pour le jeter au sol devant lui et garde le contrôle.
Effet de jeu : Tentative de tombé 1 fois sur 10. Bleu ne pourra pas contrer au tour suivant.

### Bras roulé vs action ratée ou feinte (corrigée)
`att-bras-roule` · Attaque réussie · 4 points (+2, deux fois sur trois, si Bleu est dans le rouge) · 2.5 s
1. Les deux lutteurs sont au contact, mains sur la nuque et le bras.
2. Rouge saisit un bras, pivote dos à Bleu et l'enroule sur son épaule.
3. Rouge se baisse et roule vers l'avant : Bleu passe par-dessus lui en s'enroulant.
4. Bleu retombe sur le dos, Rouge reste sur lui.

### 1 jambe 2 jambe vs action ratée (corrigée)
`att-1-jambe-2-jambe` · Attaque réussie (grosse attaque) · 4 points · 3 s
1. Rouge plonge et saisit d'abord UNE jambe.
2. Il change aussitôt de prise et enserre les DEUX jambes.
3. Il se redresse et soulève Bleu en le poussant de la tête dans les côtes, sur le côté : ses pieds décollent nettement.
4. Il le jette sur le côté : Bleu retombe sur le dos et Rouge arrive sur lui.

### German suplex vs action ratée ou feinte
`att-german-suplex` · Attaque réussie (grosse attaque) · 5 points · 3 s
1. Rouge est passé dans le dos de Bleu et le ceinture à la taille.
2. Il le décolle du tapis en se redressant.
3. Rouge se cambre en pont vers l'arrière : Bleu passe par-dessus lui.
4. Bleu arrive les épaules sur le tapis, Rouge tient son pont.
Effet de jeu : Tentative de tombé 3 fois sur 10.

### Tirade de bras vs action ratée ou feinte (corrigée)
`att-tirade-de-bras` · Attaque réussie · 2 points · 2.5 s
1. Rouge saisit un bras de Bleu à deux mains : poignet et triceps.
2. Il tire sèchement le bras de Bleu en diagonale (il le croise vers le côté opposé pour prendre le dos) : Bleu est emporté vers l'avant.
3. Rouge passe dans son dos et le ceinture.
4. Il l'amène à quatre pattes et le contrôle.
Effet de jeu : La prochaine attaque de Rouge coûte 2 de moins.

### Sortie de zone vs action ratée ou feinte
`att-sortie-de-zone` · Attaque réussie · 1 point · 2 s
1. Les deux lutteurs sont en garde, près du bord du tapis.
2. Rouge, bas sur ses appuis, pousse Bleu poitrine contre poitrine.
3. Bleu recule pas à pas vers le bord.
4. Bleu pose un pied hors de la zone de combat.

### Tour de hanche vs action ratée ou feinte (corrigée)
`att-tour-de-hanche` · Attaque réussie · 4 points · 2.5 s
1. Les deux lutteurs sont au contact.
2. Rouge saisit la tête et le bras en verrouillant ses mains derrière la nuque, pivote et place sa hanche devant Bleu.
3. Il bascule Bleu par-dessus sa hanche : Bleu s'enroule autour de lui.
4. Bleu tombe sur le dos, Rouge le tient tête et bras.
Effet de jeu : Bleu est étourdi : 3 d'endurance en moins. Ne peut pas rater si Rouge est plus fort.

### Attaque (après Changement de niveau) vs Contre
`att-incontrable` · Le contre ne prend pas, l'attaque passe · Les points de l'attaque · 2.5 s
1. Au tour d'avant, Rouge a changé de niveau : Bleu a encore les mains basses.
2. Rouge plonge avant que Bleu soit replacé.
3. Bleu tente son contre trop tard : Rouge est déjà sous lui et le renverse.
4. Rouge finit sa prise (on joue la fin de l'attaque choisie).

### Sortie de zone vs Contre (1 fois sur 2)
`sortie-echappe-contre` · Le contre arrive trop tard · 1 point · 2 s
1. Les deux lutteurs sont en garde, près du bord.
2. Rouge pousse, Bleu cherche à pivoter pour contrer.
3. Bleu n'a pas le temps : il recule encore.
4. Bleu a un pied dehors avant que son contre ne prenne.

### German suplex vs Défense (défenseur moins frais)
`german-passe-defense` · La défense ne tient pas · 5 points · 3 s
1. Bleu se met en défense, mais Rouge a plus d'endurance : il passe dans son dos.
2. Bleu résiste un instant, Rouge le décolle quand même.
3. Rouge se cambre en pont : Bleu passe par-dessus.
4. Bleu arrive les épaules sur le tapis.
Effet de jeu : Tentative de tombé 3 fois sur 10.

### 1 jambe 2 jambe vs Feinte
`1j2j-sur-feinte` · Attaque réussie, puis enchaînement au sol · 4 points + 2 · 3 s
1. Bleu feinte en haut ; Rouge ne se laisse pas prendre.
2. Rouge plonge sous la feinte et enserre les jambes.
3. Il soulève Bleu et le dépose sur le dos.
4. Rouge enchaîne au sol et colle les épaules de Bleu (+2).

## Défenses qui tiennent

### Attaque aux jambes vs Défense
`def-defense-jambes` · Attaque bloquée · Aucun point · 2 s
1. Les deux lutteurs sont en garde, face à face.
2. Rouge baisse son niveau et plonge aux jambes.
3. Bleu reste solide en garde basse, mains sur les épaules de Rouge : il bloque.
4. Bleu repousse Rouge, qui reste un genou au sol.
Effet de jeu : Bleu récupère 5 % d'endurance (10 % s'il est au-dessus de la moitié). 1 jambe 2 jambe bloquée : Rouge perd 3 d'endurance de plus.

### Attaque en haut du corps vs Défense
`def-defense-haut` · Attaque bloquée · Aucun point · 2 s
1. Les deux lutteurs sont en garde, face à face.
2. Rouge avance, bras tendus, pour saisir.
3. Bleu bloque des deux mains sur les épaules, bien bas sur ses appuis.
4. Bleu repousse Rouge, qui recule d'un pas.
Effet de jeu : Bleu récupère 5 % d'endurance (10 % s'il est au-dessus de la moitié). German suplex bloqué : Rouge perd 3 d'endurance de plus.

### Attaque aux jambes vs Parade
`def-parade-jambes` · Attaque parée · 1 point pour Bleu · 2 s
1. Les deux lutteurs sont en garde, face à face.
2. Rouge plonge aux jambes.
3. Bleu écarte ses bras d'un geste vif des deux mains.
4. Rouge reste un genou au sol, Bleu a gardé la distance.
Effet de jeu : Rouge perd 3 d'endurance. Bleu récupère 5 % d'endurance (10 % s'il est au-dessus de la moitié).

### Attaque en haut du corps vs Parade
`def-parade-haut` · Attaque parée · 1 point pour Bleu · 2 s
1. Les deux lutteurs sont en garde, face à face.
2. Rouge tend les bras pour saisir.
3. Bleu écarte ses bras vers l'extérieur, des deux mains.
4. Rouge est renvoyé à distance.
Effet de jeu : Rouge perd 3 d'endurance. Bleu récupère 5 % d'endurance (10 % s'il est au-dessus de la moitié).

### Attaque aux jambes vs Esquive (corrigée)
`def-esquive-jambes` · Attaque esquivée · Aucun point · 2 s
1. Les deux lutteurs sont en garde, face à face.
2. Rouge plonge vers l'avant.
3. Bleu fait un pas de côté en pivotant : Rouge passe dans le vide.
4. Rouge finit à quatre pattes, Bleu est déjà retourné vers lui.
Effet de jeu : Bleu gagne la Vision de jeu 1 fois sur 2. Rouge ne pourra ni parer ni défendre au tour suivant. Pas de récupération.
Monde ouvert seulement, et seulement si Bleu a gagné la Vision de jeu sur cette esquive (c'est cela, « Bleu bien positionné ») : Bleu a 1,5 s pour toucher le bouton « Prendre le dos » ; s'il le fait, il passe dans le dos de Rouge et marque 2 points (Simple jambe, Double jambe, 1 jambe 2 jambe, versions spéciales comprises). Si Bleu est dirigé par l'ordinateur : jamais au niveau facile, 1 fois sur 3 au niveau normal, 2 fois sur 3 au niveau fort. Si ces 2 points font 10 d'écart, la période s'arrête tout de suite.

### Attaque en haut du corps vs Esquive
`def-esquive-haut` · Attaque esquivée · Aucun point · 2 s
1. Les deux lutteurs sont en garde, face à face.
2. Rouge avance pour saisir.
3. Bleu s'efface d'un pas de côté : Rouge est emporté par son élan.
4. Rouge se rattrape plus loin, Bleu est dans son dos, en garde.
Effet de jeu : Bleu gagne la Vision de jeu 1 fois sur 2. Rouge ne pourra ni parer ni défendre au tour suivant. Pas de récupération.

### Attaque aux jambes vs Sprawl
`def-sprawl-jambes` · Attaque écrasée · 2 points pour Bleu (4 sur une Double jambe ou une fin de combo) · 2.5 s
1. Les deux lutteurs sont en garde, face à face.
2. Rouge plonge aux jambes.
3. Bleu jette ses deux jambes loin en arrière, hanches vers le sol.
4. Rouge est écrasé à plat ventre sous le poids de Bleu, mains sur son dos.
Effet de jeu : Le sprawl à 4 points coûte 2 d'endurance à Bleu. Bleu récupère 5 % d'endurance (10 % s'il est au-dessus de la moitié).

### Attaque en haut du corps vs Sprawl
`def-sprawl-haut` · Attaque écrasée · 2 points pour Bleu (4 sur une fin de combo) · 2.5 s
1. Les deux lutteurs sont en garde, face à face.
2. Rouge avance pour saisir.
3. Bleu recule les hanches et pèse sur la nuque et les épaules de Rouge.
4. Rouge finit à quatre pattes, Bleu au-dessus de lui.
Effet de jeu : Bleu récupère 5 % d'endurance (10 % s'il est au-dessus de la moitié).

### Action ratée vs Défense, Esquive ou Sprawl
`def-dans-le-vide` · Rien à bloquer · Aucun point · 1.5 s
1. Les deux lutteurs sont en garde, face à face.
2. Rouge rate son action : elle part dans le vent.
3. Bleu reste solide en défense, il n'a rien à bloquer.
4. Les deux se replacent ; Bleu a soufflé un peu.
Effet de jeu : Défense et Sprawl : Bleu récupère 5 ou 10 % d'endurance. Esquive : rien.

### Feinte, Contre ou action ratée vs Parade
`parade-point` · La Parade marque quand même · 1 point pour Bleu · 2 s
1. Les deux lutteurs sont en garde, face à face.
2. Rouge feinte, tente un contre, ou rate son action.
3. Bleu écarte ses bras d'un geste net : sa parade est propre.
4. L'arbitre accorde 1 point à Bleu (Rouge garde l'effet de sa feinte ou de son contre).

## Contres

### Attaque aux jambes vs Contre
`ctr-contre-jambes` · Attaque contrée · Bleu marque les points de l'attaque de Rouge · 2.5 s
1. Rouge plonge aux jambes.
2. Bleu absorbe l'attaque, hanches en arrière, et saisit Rouge au passage.
3. Il retourne l'élan de Rouge contre lui et le fait basculer.
4. Rouge est sur le dos, Bleu sur lui.
Effet de jeu : Rouge est déséquilibré : il perd 5, 10 ou 15 % d'endurance selon la valeur de son attaque. Rouge ne pourra ni contrer ni relancer au tour suivant.

### Attaque en haut du corps vs Contre
`ctr-contre-haut` · Attaque contrée · Bleu marque les points de l'attaque de Rouge · 2.5 s
1. Rouge avance pour saisir.
2. Bleu saisit son bras au passage et pivote.
3. Il se sert de l'élan de Rouge et le fait passer par-dessus sa hanche.
4. Rouge tombe sur le dos, Bleu reste sur lui.
Effet de jeu : Rouge est déséquilibré : il perd 5, 10 ou 15 % d'endurance selon la valeur de son attaque. Rouge ne pourra ni contrer ni relancer au tour suivant.

### Attaque aux jambes vs Relance
`ctr-relance-jambes` · Attaque bloquée puis relancée · Bleu marque la moitié des points de l'attaque (arrondie au-dessus) · 2.5 s
1. Rouge plonge aux jambes.
2. Bleu bloque l'attaque, mains sur les épaules.
3. Rouge est resté bas : Bleu enchaîne aussitôt et tourne autour de lui.
4. Bleu est passé dans le dos de Rouge et le contrôle.
Effet de jeu : Rouge est déséquilibré : il perd 5, 10 ou 15 % d'endurance selon la valeur de son attaque.

### Attaque en haut du corps vs Relance
`ctr-relance-haut` · Attaque bloquée puis relancée · Bleu marque la moitié des points de l'attaque (arrondie au-dessus) · 2.5 s
1. Rouge avance pour saisir.
2. Bleu bloque des deux mains.
3. Rouge est déséquilibré : Bleu attaque à son tour, aux jambes.
4. Rouge tombe sur le dos, Bleu sur lui.
Effet de jeu : Rouge est déséquilibré : il perd 5, 10 ou 15 % d'endurance selon la valeur de son attaque.

### Attaque aux jambes vs Raffut
`ctr-raffut-jambes` · Attaque contrée · Bleu marque les points de l'attaque de Rouge · 2.5 s
1. Rouge plonge tête en avant.
2. Bleu pose une main ferme sur sa tête et recule les hanches : Rouge est stoppé.
3. Bleu enserre la tête et un bras de Rouge sous son aisselle.
4. Il le fait tourner au sol et garde le contrôle de la tête.
Effet de jeu : Rouge est déséquilibré : il perd 5, 10 ou 15 % d'endurance selon la valeur de son attaque. Sur une Simple ou une Double jambe : 5 d'endurance de plus. 1 fois sur 10, la prochaine attaque de Rouge échouera.

### Attaque en haut du corps vs Raffut
`ctr-raffut-haut` · Attaque contrée · Bleu marque les points de l'attaque de Rouge · 2.5 s
1. Rouge avance pour saisir.
2. Bleu tend le bras, main sur la tête de Rouge : la saisie est cassée.
3. Bleu tire la tête vers le bas et pèse sur la nuque.
4. Rouge finit à quatre pattes, Bleu au-dessus de lui.
Effet de jeu : Rouge est déséquilibré : il perd 5, 10 ou 15 % d'endurance selon la valeur de son attaque. 1 fois sur 10, la prochaine attaque de Rouge échouera.

### Attaque vs Raffut : passage dans le dos (4 fois sur 10)
`raffut-dos` · Attaque contrée, puis Bleu passe derrière · Points de l'attaque + 2 · 3 s
1. Bleu a stoppé l'attaque d'une main sur la tête.
2. Il tient la tête de Rouge, qui est à quatre pattes.
3. Bleu lâche la tête et tourne autour de Rouge.
4. Bleu est dans le dos de Rouge et le contrôle (+2).

### Défense vs Relance
`relance-sur-defense` · La défense est surprise · 2 points pour Bleu · 2.5 s
1. Rouge se ferme en défense et attend.
2. Bleu en profite : il plonge sur une jambe.
3. Il soulève la jambe de Rouge, qui sautille.
4. Rouge tombe, Bleu sur lui.

### Défense vs Contre ou Raffut
`contre-sur-defense` · Le contre prend le dessus, sans rien à renvoyer · Aucun point (sauf bonus de feinte en attente) · 2 s
1. Rouge se ferme en défense.
2. Les deux attendent : personne n'attaque.
3. Bleu avance et prend le contrôle des mains de Rouge.
4. Rouge recule d'un pas : Bleu a pris le centre.
Effet de jeu : Contre réussi : Rouge ne pourra ni contrer ni relancer au tour suivant.

### Action ratée vs Contre, Relance ou Raffut
`contre-dans-le-vide` · Rien à contrer · Aucun point (sauf bonus de feinte en attente) · 1.5 s
1. Les deux lutteurs sont en garde, face à face.
2. Rouge rate son action : il plonge trop court.
3. Bleu, prêt à contrer, n'a rien à prendre.
4. Rouge se relève, les deux se replacent.
Effet de jeu : Contre spécial face à une attaque ou une feinte RATÉE : le moteur lance quand même une tentative de tombé (voir questions).

## Feintes

### Feinte vs Défense
`fnt-feinte-defense` · Feinte réussie · Aucun point · 2 s
1. Les deux lutteurs sont en garde, face à face.
2. Rouge fait semblant d'attaquer en haut, d'un geste vif des épaules et des mains.
3. Bleu réagit, se redresse et se découvre.
4. Rouge est revenu en garde, prêt à attaquer ; Bleu s'est fatigué pour rien.
Effet de jeu : Bonus de feinte : +2 points sur la prochaine attaque ou le prochain contre réussi de Rouge (2 tours). Bleu perd 10 % d'endurance ; Rouge gagne la Vision de jeu 2 fois sur 3.

### Feinte vs Contre ou action ratée
`fnt-feinte` · Feinte réussie · Aucun point · 2 s
1. Les deux lutteurs sont en garde, face à face.
2. Rouge fait semblant d'attaquer en haut.
3. Bleu se jette pour contrer : il n'attrape que le vide.
4. Rouge a reculé d'un pas, en garde, prêt à attaquer.
Effet de jeu : Bonus de feinte : +2 points sur la prochaine attaque ou le prochain contre réussi de Rouge (2 tours).

### Matraquage vs Défense
`fnt-matraquage-defense` · Feinte réussie · Aucun point · 2.5 s
1. Les deux lutteurs sont au contact.
2. Rouge harcèle Bleu : petite saisie sèche sur la nuque.
3. Il enchaîne sur le bras, puis encore la nuque : la tête de Bleu plonge.
4. Bleu, agacé, baisse sa garde.
Effet de jeu : Bleu perd 5 % d'endurance et 5 % de précision sur ses attaques pendant 2 tours. Bonus de feinte : +2 points sur la prochaine attaque ou le prochain contre réussi de Rouge (2 tours). Bleu perd 10 % d'endurance ; Rouge gagne la Vision de jeu 2 fois sur 3.

### Matraquage vs Contre ou action ratée
`fnt-matraquage` · Feinte réussie · Aucun point · 2.5 s
1. Les deux lutteurs sont au contact.
2. Rouge harcèle Bleu : petite saisie sèche sur la nuque.
3. Il enchaîne sur le bras : la tête de Bleu plonge.
4. Bleu veut contrer, mais Rouge est déjà reparti : il attrape le vide.
Effet de jeu : Bleu perd 5 % d'endurance et 5 % de précision sur ses attaques pendant 2 tours. Bonus de feinte : +2 points sur la prochaine attaque ou le prochain contre réussi de Rouge (2 tours).

### Changement de niveau vs Défense
`fnt-changement-de-niveau-defense` · Feinte réussie · Aucun point · 2 s
1. Les deux lutteurs sont en garde, face à face.
2. Rouge plie brusquement les genoux, comme s'il allait plonger.
3. Bleu, trompé, baisse les mains pour protéger ses jambes.
4. Rouge se redresse aussitôt : Bleu a encore les mains basses.
Effet de jeu : La prochaine attaque de Rouge ne pourra pas être contrée (sauf contre spécial) et Rouge gagne la Vision de jeu. Pas de bonus de +2. Bleu perd 10 % d'endurance ; Rouge gagne la Vision de jeu 2 fois sur 3.

### Changement de niveau vs Contre ou action ratée
`fnt-changement-de-niveau` · Feinte réussie · Aucun point · 2 s
1. Les deux lutteurs sont en garde, face à face.
2. Rouge plie brusquement les genoux, comme s'il allait plonger.
3. Bleu baisse les mains pour le cueillir.
4. Rien ne vient : Bleu se jette dans le vide, Rouge s'est redressé.
Effet de jeu : La prochaine attaque de Rouge ne pourra pas être contrée (sauf contre spécial) et Rouge gagne la Vision de jeu. Pas de bonus de +2.

### Tricotage vs Défense
`fnt-tricotage-defense` · Feinte réussie · Aucun point · 2.5 s
1. Les deux lutteurs sont au contact.
2. Rouge « tricote » : ses bras passent dessus puis dessous ceux de Bleu.
3. Il change de côté, très vite, sans attaquer.
4. Rouge a pris l'intérieur et repousse Bleu d'un pas.
Effet de jeu : Le Tricotage use Rouge : 2 d'endurance (puis 5, puis 10 s'il enchaîne). Bonus de feinte : +2 points sur la prochaine attaque ou le prochain contre réussi de Rouge (2 tours). Bleu perd 10 % d'endurance ; Rouge gagne la Vision de jeu 2 fois sur 3.

### Tricotage vs Contre ou action ratée
`fnt-tricotage` · Feinte réussie · Aucun point · 2.5 s
1. Les deux lutteurs sont au contact.
2. Rouge « tricote » : ses bras passent dessus puis dessous ceux de Bleu.
3. Il change de côté, très vite.
4. Bleu tente de contrer une attaque qui ne vient pas : il attrape le vide.
Effet de jeu : Le Tricotage use Rouge : 2 d'endurance (puis 5, puis 10 s'il enchaîne). Bonus de feinte : +2 points sur la prochaine attaque ou le prochain contre réussi de Rouge (2 tours).

## Même famille et actions ratées

### Attaque vs Attaque : le plus frais passe
`double-attaque-frais` · Double attaque, Rouge (plus frais) l'emporte · Les points de l'attaque de Rouge · 2.5 s
1. Les deux lutteurs sont en garde, face à face.
2. Les deux partent en même temps : épaule contre épaule.
3. Rouge, plus frais, garde ses appuis ; Bleu est stoppé et bascule.
4. Rouge finit sa prise (on joue la fin de l'attaque gagnante).
Effet de jeu : Plus frais = au moins 10 % d'endurance de plus. Un combo ou une attaque spéciale passe devant, même sans être plus frais.

### Contre vs Contre : le plus frais prend le dessus
`double-contre-frais` · Deux contres, Rouge (plus frais) l'emporte · Aucun point (sauf bonus de feinte en attente) · 2 s
1. Les deux lutteurs sont en garde, face à face.
2. Les deux attendent l'attaque de l'autre.
3. Rouge, plus frais, avance et prend le contrôle des mains.
4. Bleu recule d'un pas.

### Feinte vs Feinte : le plus frais trompe l'autre
`double-feinte-frais` · Deux feintes, Rouge (plus frais) l'emporte · Aucun point · 2 s
1. Les deux lutteurs sont en garde, face à face.
2. Les deux feintent en même temps : Rouge en haut, Bleu en bas.
3. Rouge, plus frais, est le plus vif : c'est Bleu qui réagit et se découvre.
4. Rouge est en garde, prêt à attaquer.
Effet de jeu : Rouge garde l'effet de sa feinte (bonus +2, ou celui de son action).

### Matraquage vs Tricotage
`matraquage-bat-tricotage` · Le Matraquage l'emporte toujours · Aucun point · 2.5 s
1. Les deux lutteurs sont au contact.
2. Bleu commence à tricoter des bras.
3. Rouge casse le tricotage d'une saisie sèche sur la nuque.
4. Bleu baisse la tête et la garde.
Effet de jeu : Bleu perd 5 % d'endurance et 5 % de précision sur ses attaques pendant 2 tours. 

### Attaque vs Attaque : personne ne passe
`neutre-attaques` · Double attaque, aucun n'est plus frais · Aucun point · 2 s
1. Les deux lutteurs sont en garde, face à face.
2. Les deux plongent en même temps : épaule contre épaule.
3. Ils restent accrochés, tête contre tête, sans avantage.
4. Ils se repoussent et reviennent en garde.

### Défense vs Défense
`neutre-defenses` · Personne n'attaque · Aucun point · 2 s
1. Les deux lutteurs sont en garde, face à face.
2. Les deux se ferment en défense et attendent.
3. L'arbitre fait signe de lutter.
4. Ils reviennent en garde.

### Contre vs Contre : personne ne bouge
`neutre-contres` · Deux contres, aucun n'est plus frais · Aucun point · 2 s
1. Les deux lutteurs sont en garde, face à face.
2. Les deux attendent l'attaque de l'autre.
3. Personne ne se lance : ils se jaugent.
4. Ils s'écartent et reprennent leur distance.

### Feinte vs Feinte : personne n'est trompé
`neutre-feintes` · Deux feintes, aucun n'est plus frais · Aucun point · 2 s
1. Les deux lutteurs sont en garde, face à face.
2. Les deux feintent en même temps : Rouge en haut, Bleu en bas.
3. Aucun ne mord à la feinte de l'autre.
4. Ils reviennent en garde.

### Action ratée vs action ratée
`rate-double` · Les deux actions partent dans le vent · Aucun point · 2 s
1. Les deux lutteurs sont en garde, face à face.
2. Rouge plonge trop court ; Bleu se jette dans le vide.
3. Les deux se rattrapent, déséquilibrés.
4. Ils se replacent, loin l'un de l'autre.

### Action ratée vs Lutte ou Souffler
`rate-seul` · L'action part dans le vent · Aucun point pour Rouge · 1.5 s
1. Les deux lutteurs sont en garde, face à face.
2. Rouge lance son action, mais trop court.
3. Il se rattrape, un genou au sol.
4. Il se relève ; Bleu n'a pas été inquiété.

### Attaque gênée par le Raffut vs toute action
`attaque-genee` · L'attaque échoue d'office · Aucun point pour Rouge · 2 s
1. Rouge est encore sonné par le Raffut du tour d'avant : il se tient la tête.
2. Il attaque quand même, sans précision.
3. Son attaque s'arrête court.
4. Il se replace.

## Combos

### Matraquage puis Ceinture arrière
`combo-passage-arriere` · Combo « Passage arrière amenée au sol » · 5 points + 2 · 3 s
1. Tour d'avant : Rouge a matraqué, la tête de Bleu est basse.
2. Rouge en profite et passe dans son dos.
3. Il le ceinture et le soulève.
4. Il le ramène au sol devant lui, en contrôle.
Effet de jeu : Tentative de tombé 1 fois sur 10 (Ceinture arrière).

### Sprawl puis une attaque
`combo-contre-temps` · Combo « Contre-temps » : l'attaque ne peut pas rater · Les points de l'attaque · 2.5 s
1. Tour d'avant : Rouge a écrasé l'attaque de Bleu par un sprawl.
2. Rouge se relève le premier ; Bleu est encore un genou au sol.
3. Rouge attaque aussitôt (ici une double jambe).
4. Il finit sa prise (on joue la fin de l'attaque choisie).

### Simple jambe puis Double jambe
`combo-jambes` · Combo « Enchaînement aux jambes » · 4 points + 1 · 3 s
1. Tour d'avant : Rouge a saisi une jambe.
2. Bleu sautille sur un pied pour se dégager.
3. Rouge replonge et enserre cette fois les deux jambes.
4. Bleu tombe sur le dos, Rouge sur lui.
Effet de jeu : La Double jambe coûte 2 d'endurance de moins.

### Bras roulé puis 1 jambe 2 jambe
`combo-bras-roule-1j2j` · Combo : fin de la période · 8 points en tout · 3 s
1. Tour d'avant : Rouge a projeté Bleu par un bras roulé.
2. Bleu se relève à peine : Rouge replonge aux jambes.
3. Il le soulève haut, les pieds de Bleu décollent.
4. Il le dépose sur le dos : l'arbitre arrête la période.
Effet de jeu : La période se termine tout de suite (pas en durée infinie).

### Changement de niveau puis Double jambe
`combo-niveau-double` · Combo : Bleu s'épuise · 4 points · 2.5 s
1. Tour d'avant : Rouge a changé de niveau, Bleu a les mains basses.
2. Rouge plonge pour de bon aux deux jambes.
3. Il pousse : Bleu bascule en arrière.
4. Bleu tombe lourdement sur le dos.
Effet de jeu : Bleu perd 2 d'endurance, puis 4, puis 8 aux combos suivants. L'attaque ne peut pas être contrée.

### Parade puis Tour de hanche
`combo-parade-hanche` · Combo : Bleu est coincé au tour suivant · 4 points · 3 s
1. Tour d'avant : Rouge a paré la saisie de Bleu.
2. Rouge enchaîne : il saisit tête et bras et pivote.
3. Il bascule Bleu par-dessus sa hanche.
4. Bleu tombe sur le dos, Rouge le tient.
Effet de jeu : Au tour suivant, Bleu ne peut jouer qu'une défense ou une feinte. Bleu perd 3 d'endurance.

### Feinte puis Simple jambe
`combo-feinte-simple` · Combo · 2 points + 1 (et +2 de bonus de feinte) · 2.5 s
1. Tour d'avant : Rouge a feinté, Bleu s'est redressé.
2. Rouge plonge sur la jambe découverte.
3. Il se relève en soulevant la jambe.
4. Bleu tombe, Rouge sur lui.

### Sortie de zone puis Sortie de zone
`combo-double-sortie` · Combo « Double sortie de zone » · 1 point + 1 · 2.5 s
1. Tour d'avant : Bleu a déjà posé un pied dehors.
2. Retour près du bord : Rouge repart aussitôt.
3. Il pousse encore, Bleu recule.
4. Bleu ressort : l'arbitre l'avertit pour passivité.

### Tricotage puis Tricotage
`combo-tricotage` · Combo « Tricotage » · 1 point · 2.5 s
1. Tour d'avant : Rouge a déjà tricoté.
2. Il continue : dessus, dessous.
3. Encore un changement de côté.
4. Rouge a pris l'intérieur et fait reculer Bleu : l'arbitre donne 1 point.
Effet de jeu : Rouge perd 5 d'endurance (puis 10). Son Tricotage coûte 1 de plus jusqu'à la fin de la période.

### Attaque vs Contre (après une Esquive)
`combo-esquive-relance` · Combo « Esquive et relance » pour Bleu · Points de l'attaque + 2 · 2.5 s
1. Tour d'avant : Bleu a esquivé l'attaque de Rouge.
2. Rouge revient et attaque encore.
3. Bleu, bien placé, le prend à contretemps et le fait basculer.
4. Rouge tombe sur le dos, Bleu sur lui.
Effet de jeu : La prochaine attaque de Bleu coûte 1 de moins.

### Attaque vs Contre (après une Feinte)
`combo-feinte-contre` · Combo « Feinte et contre » pour Bleu · Points de l'attaque + 2 (et +2 de bonus de feinte) · 2.5 s
1. Tour d'avant : Bleu a feinté, Rouge s'est découvert.
2. Rouge, trompé, attaque trop vite.
3. Bleu l'attendait : il retourne son élan contre lui.
4. Rouge est sur le dos, Bleu sur lui.

### 3 actions réussies d'affilée, dont 2 attaques
`combo-tombe` · Combo : Rouge tente le tombé · Aucun point de plus · 2.5 s
1. Rouge vient de réussir sa 3e action : Bleu est au sol sur le dos.
2. Rouge se couche sur lui et colle ses épaules au tapis.
3. L'arbitre se met à plat ventre pour regarder les épaules.
4. Pile ou face : voir les fiches « Tombé ».
Effet de jeu : Chance : 3 sur 5 avec plus d'endurance, 2 sur 5 à égalité, 1 sur 5 avec moins.

## Actions spéciales

### Attaque spéciale ★ vs action ratée ou feinte
`spe-attaque` · Attaque spéciale réussie · Les points de l'attaque · 3 s
1. Rouge se concentre : son action brille (★).
2. Il lance son attaque, plus vite et plus fort que d'habitude.
3. Bleu est projeté sur le dos (on joue la scène de l'attaque choisie).
4. Rouge reste sur lui et tente le tombé.
Effet de jeu : Tentative de tombé. L'action suivante de Rouge coûte la moitié.

### Attaque spéciale ★ vs Défense (Rouge plus fort)
`spe-percee-defense` · L'attaque perce la défense · Les points de l'attaque · 3 s
1. Rouge lance son attaque spéciale (★).
2. Bleu bloque, mains sur les épaules.
3. Rouge, plus fort, pousse à travers le blocage : Bleu bascule.
4. Bleu est sur le dos, Rouge tente le tombé.
Effet de jeu : Chance de percer = (100 + endurance) ÷ 200. Si la percée échoue : scène de la défense.

### Attaque spéciale ★ vs Contre (Rouge plus fort)
`spe-percee-contre` · L'attaque perce le contre · Les points de l'attaque · 3 s
1. Rouge lance son attaque spéciale (★).
2. Bleu absorbe et cherche à retourner l'attaque.
3. Rouge, plus fort, continue de pousser : le contre lâche.
4. Bleu est sur le dos, Rouge tente le tombé.
Effet de jeu : Si la percée échoue : scène du contre.

### Attaque vs Contre spécial ★
`spe-contre-attaque` · Le contre spécial prend toujours l'attaque · Bleu marque tous les points de l'attaque · 3 s
1. Bleu se concentre : son contre brille (★).
2. Rouge attaque.
3. Bleu le cueille à contretemps et le renverse d'un bloc.
4. Rouge est sur le dos, Bleu colle ses épaules : tentative de tombé.
Effet de jeu : Tentative de tombé. La Relance spéciale renvoie tous les points (pas la moitié).

### Feinte vs Contre spécial ★
`spe-contre-feinte` · Le contre spécial ne mord pas à la feinte · Aucun point (sauf bonus en attente) · 3 s
1. Bleu se concentre : son contre brille (★).
2. Rouge feinte en haut.
3. Bleu ne réagit pas à la feinte et plonge sous les bras de Rouge.
4. Rouge est sur le dos, Bleu tente le tombé.
Effet de jeu : Tentative de tombé.

### Défense vs Contre spécial ★ (Contre ou Raffut)
`spe-contre-defense` · Amenée au sol, sans tombé · 2 points pour Bleu · 2.5 s
1. Bleu se concentre (★) ; Rouge se ferme en défense.
2. Bleu plonge sur une jambe.
3. Il soulève la jambe de Rouge.
4. Rouge est amené au sol : pas de tentative de tombé.
Effet de jeu : Ne compte pas comme une action spéciale réussie (pas de demi-coût ensuite).

### Défense, feinte, contre ou action ratée vs Relance spéciale ★
`spe-relance-sans-renvoi` · Amenée au sol puis sortie · 3 points pour Bleu · 3 s
1. Bleu se concentre : sa relance brille (★).
2. Sans attaque à renvoyer, il plonge lui-même aux jambes.
3. Rouge est amené au sol (2 points).
4. Bleu le relève et le pousse hors de la zone (1 point).

### Attaque (ou action ratée) vs Défense spéciale ★
`spe-defense` · Renversement · 4 points pour Bleu · 3 s
1. Bleu se concentre : sa défense brille (★).
2. Rouge plonge aux jambes.
3. Bleu bloque l'attaque en jetant ses jambes en arrière.
4. Il retourne Rouge sur le dos : la situation est renversée.
Effet de jeu : Le moteur donne aussi les 4 points quand Rouge a raté son action (voir questions).

### Feinte spéciale ★ vs Défense, Contre ou action ratée
`spe-feinte` · L'adversaire glisse · 2 points · 2.5 s
1. Rouge se concentre : sa feinte brille (★).
2. Il feinte en haut, très appuyé.
3. Bleu réagit trop fort, glisse et tombe sur les fesses.
4. Bleu se relève ; Rouge est déjà prêt à enchaîner.
Effet de jeu : +4 points au tour suivant si l'attaque ou le contre de Rouge réussit.

## Tombé

### Tentative de tombé : ratée
`tombe-rate` · Bleu se dégage tout de suite · Aucun point · 2 s
1. Rouge est sur Bleu et cherche à coller ses épaules.
2. Bleu fait le pont : ses épaules décollent.
3. Bleu se retourne à quatre pattes et s'échappe.
4. Les deux reviennent en garde.

### Tentative de tombé : pile ou face gagné par Bleu
`tombe-sauve` · Bleu s'en sort de justesse · Aucun point · 3 s
1. Rouge colle les épaules de Bleu ; l'arbitre regarde de près.
2. Pile ou face : Bleu annonce, la pièce lui donne raison.
3. Au dernier moment, Bleu fait le pont et décolle une épaule.
4. Il se retourne et s'échappe.

### Tentative de tombé : TOMBÉ
`tombe` · Victoire de Rouge par tombé · Fin du combat · 3 s
1. Rouge colle les épaules de Bleu ; l'arbitre regarde de près.
2. Pile ou face : la pièce donne tort à Bleu.
3. Les deux épaules touchent : l'arbitre frappe le tapis.
4. Rouge se relève, l'arbitre lève son bras.

## Lutte, souffle, fuite, arbitre

### Lutte (à bout de forces) vs toute action
`lutte-marque` · La Lutte marque (3 fois sur 10) · 1 point (7 fois sur 10) ou 2 · 2.5 s
1. Rouge est à bout de forces, mains sur les genoux.
2. Il s'accroche à Bleu et pèse sur lui de tout son poids.
3. À force de se débattre, il le fait plier au sol.
4. Rouge passe derrière : il a renversé la situation.
Effet de jeu : Si Bleu réussit une action en même temps, on joue d'abord la scène de Bleu.

### Lutte (à bout de forces) vs toute action
`lutte-rien` · La Lutte ne donne rien · Aucun point · 2 s
1. Rouge est à bout de forces, mains sur les genoux.
2. Il s'accroche à Bleu et pèse sur lui.
3. Bleu le repousse sans mal.
4. Rouge reste courbé, essoufflé.

### 4e Lutte d'affilée vs toute action
`lutte-4` · Bleu peut tenter le tombé · Aucun point · 2.5 s
1. Rouge lutte depuis 4 tours : il ne tient plus debout.
2. Bleu plonge aux jambes sans résistance.
3. Rouge tombe sur le dos.
4. Bleu colle ses épaules : tentative de tombé.

### Souffler vs action sans attaque
`souffle` · Second souffle · Aucun point · 2 s
1. Rouge est fatigué, garde basse.
2. Il pose les mains sur les genoux et respire.
3. Il se redresse, mains sur les hanches : +15 d'endurance.
4. Il revient en garde.
Effet de jeu : Une fois par combat, sous 25 d'endurance.

### Attaque vs Souffler
`souffle-puni` · L'attaque passe et marque 1 point de plus · Points de l'attaque + 1 · 2.5 s
1. Bleu souffle, mains sur les genoux.
2. Rouge en profite et attaque.
3. Bleu, surpris, bascule sans défense.
4. Bleu est au sol (on joue la fin de l'attaque choisie).
Effet de jeu : Bleu récupère quand même ses 15 d'endurance.

### Fuite stratégique vs toute action
`fuite` · Rouge évite tout · Aucun point · 2 s
1. Les deux lutteurs sont en garde, face à face.
2. Rouge recule franchement pendant que Bleu lance son action.
3. Rouge est près du bord : l'action de Bleu part dans le vide.
4. Les deux se replacent, loin l'un de l'autre.
Effet de jeu : Évite même une action spéciale. Compte comme un tour sans attaque.

### Fuite stratégique vs Fuite stratégique
`fuite-double` · Les deux reculent · Aucun point · 2 s
1. Les deux lutteurs sont en garde, face à face.
2. Les deux reculent en même temps.
3. L'arbitre les rappelle au centre.
4. Ils reviennent en garde.

### 2e ou 3e Fuite de la période
`fuite-sanction` · L'arbitre sanctionne Rouge · 2e fuite : Rouge perd 1 point. 3e : avertissement · 2.5 s
1. Rouge a encore fui jusqu'au bord.
2. L'arbitre arrête le combat et le montre du bras.
3. 2e fuite : il lui retire 1 point (jamais sous 0).
4. 3e fuite : avertissement, la prochaine coûte la période.

### 4e Fuite de la période, ou 8e du combat
`fuite-defaite` · Période perdue, ou disqualification · Période ou combat pour Bleu · 3 s
1. Rouge fuit une fois de trop.
2. L'arbitre arrête le combat et le montre du bras.
3. Il sanctionne Rouge, tête basse.
4. Il lève le bras de Bleu : période gagnée (ou combat, à la 8e fuite).

### 3 tours sans attaque ni contre
`passivite` · Pénalité de passivité · 1 point pour Bleu · 2.5 s
1. Rouge reste fermé, sans rien tenter depuis 3 tours.
2. L'arbitre arrête et montre Rouge du bras.
3. Il donne 1 point à Bleu.
4. Le combat reprend en garde.

### Action annulée (mode Enchaînement)
`annulee` · La chaîne de Rouge est brisée · Aucun point pour Rouge · 1.5 s
1. Les deux lutteurs sont en garde, face à face.
2. Rouge commence son action.
3. Il s'arrête net : sa chaîne a été brisée au duel d'avant.
4. Il revient en garde (Bleu joue son action normalement).

### Épuisé depuis 3 tours (durée infinie seulement)
`epuisement` · Rouge se fait tomber · Fin du combat · 3 s
1. Rouge n'a plus d'endurance depuis 3 tours.
2. Il tombe à genoux, mains au sol.
3. Bleu le retourne et colle ses épaules.
4. L'arbitre lève le bras de Bleu : tombé.
