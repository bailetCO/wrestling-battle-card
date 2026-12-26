// L'écran du Tapis Libre (combats 3D, lot 5) : le même dans la maquette privée (outils/tapis-libre/) et dans le jeu
// (src/page/ecrans/tapis-libre.ts, depuis le stand du Nexus). Logique : ./jeu.ts ; styles : ./tapis-libre.css.
// Le ✕ « Retour » de la carte et « Quitter le tapis » ne se montrent que dans le jeu.
export const GABARIT_TAPIS = `<main class="tl" id="page" data-etape="charge" data-mode="debout">
  <div class="tl-scene" id="scene"></div>
  <div class="tl-danger" id="danger"></div>
  <!-- Une prise réussie : l'éclair de l'arrêt doré, les bandes de cinéma du coup de projecteur, les points qui claquent. -->
  <div class="tl-eclair" id="eclair" aria-hidden="true"></div>
  <div class="tl-bandes" id="bandes" aria-hidden="true"><i></i><i></i></div>
  <p class="tl-claque" id="claque" aria-hidden="true"></p>

  <!-- En haut : la licence de chaque lutteur dans son coin (portrait, nom, endurance), son score à côté, ses actions dessous ;
       au centre, le chrono et l'état de la manche. -->
  <header class="tl-haut" aria-label="Score">
    <div class="tl-licence tl-toi">
      <div class="tl-fiche"><span class="tl-photo" aria-hidden="true"></span><p><small>Licence WBC</small><b id="nom-toi">Toi</b><span class="tl-souffle" id="souffle0" role="meter" aria-label="Ton endurance" aria-valuemin="0" aria-valuemax="100"><i></i></span></p></div>
      <b class="tl-points" id="points0" aria-label="Tes points">0</b>
      <p class="tl-action" id="action0" aria-live="polite"></p>
      <!-- La Provocation (la célébration du joueur, en plein combat). -->
      <button type="button" class="tl-provoc" id="provoc" aria-label="Provocation"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 20v-6l4-3V6a2 2 0 0 1 4 0v4l4-2a2 2 0 0 1 2 3l-4 4v5z" fill="none" stroke="#f6d27a" stroke-width="2" stroke-linejoin="round"/></svg><span>Provoc</span></button>
    </div>
    <div class="tl-chrono"><button type="button" class="tl-pause" id="pause" aria-label="Pause"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke="#f6d27a" stroke-width="4" stroke-linecap="round"/></svg></button><p class="tl-temps"><b id="temps">3:00</b><small id="periode">1re période</small><small class="tl-controle" id="controle"></small></p></div>
    <div class="tl-licence tl-lui">
      <div class="tl-fiche"><span class="tl-photo" aria-hidden="true"></span><p><small>Licence WBC</small><b id="nom-lui">Niveau 1</b><span class="tl-souffle tl-souffle-lui" id="souffle1" role="meter" aria-label="Endurance de l’adversaire" aria-valuemin="0" aria-valuemax="100"><i></i></span></p></div>
      <b class="tl-points" id="points1" aria-label="Ses points">0</b>
      <p class="tl-action" id="action1" aria-live="polite"></p>
    </div>
  </header>

  <!-- Au-dessus de chaque lutteur : son équilibre, et l'élan de son attaque (la fin dorée : le moment du contre). -->
  <div class="tl-tete tl-tete-toi" id="tete0" aria-hidden="true"><span class="tl-elan"><i></i><u></u></span><span class="tl-equilibre"><i></i></span><em>Équilibre</em></div>
  <div class="tl-tete tl-tete-lui" id="tete1" aria-hidden="true"><strong id="alerte"></strong><span class="tl-elan"><i></i><u></u></span><span class="tl-equilibre"><i></i></span></div>

  <p class="tl-annonce" id="annonce" aria-live="polite"></p>
  <!-- Folkstyle : le décompte de la mise en danger, et le choix de la position au début d'une période. -->
  <p class="tl-compte" id="compte" aria-live="polite"></p>
  <div class="tl-position" id="position" role="group" aria-labelledby="titre-position">
    <p id="titre-position">Choisis ta position</p>
    <div><button type="button" data-position="debout"><b>Debout</b><small>Face à face</small></button><button type="button" data-position="dessus"><b>Dessus</b><small>Mets-le en danger</small></button><button type="button" data-position="dessous"><b>Dessous</b><small>Échappe-toi : 1 point</small></button></div>
  </div>

  <!-- L'entraînement : la bulle de l'entraîneur, sous le chrono. -->
  <aside class="tl-guide" id="guide" aria-live="polite">
    <span class="tl-guide-photo" aria-hidden="true"></span>
    <p><b>Cocoach</b><span id="guide-texte"></span></p>
    <small id="guide-rang">1 / 10</small>
    <button type="button" id="guide-etape" hidden>Passer l’étape</button>
    <button type="button" id="guide-passer">Passer</button>
  </aside>

  <div class="tl-manche" id="manche" aria-label="Déplacement"><div class="tl-socle" id="socle"><i id="pouce"></i></div></div>

  <div class="tl-gestes" id="gestes" role="group" aria-label="Gestes">
    <button type="button" class="tl-geste tl-gros" data-bouton="jambes" style="--a:0;--r:0"><u></u><small>Jambes</small><span></span></button>
    <button type="button" class="tl-geste tl-gros" data-bouton="projection" id="projection" style="--a:90;--r:1"><i></i><u></u><small>Projection</small><span></span></button>
    <button type="button" class="tl-geste tl-gros" data-bouton="preparer" style="--a:180;--r:1"><u></u><small>Pré-action</small><span></span></button>
    <button type="button" class="tl-geste tl-def tl-expert" data-geste="post" style="--a:124;--r:2"><span>Bloquer</span></button>
    <button type="button" class="tl-geste tl-def tl-expert" data-geste="sprawl" style="--a:146;--r:2"><span>Sprawl</span></button>
  </div>
  <!-- Style Réflexe : huit boutons toujours là, en arc autour du pouce droit, rangés par classe (Corentin, 18/12/2026) : l'Impact 2 jambes
       au coin ; sur l'arc intérieur, ceux qui défendent ou contrôlent (Sprawl, Contrôle nuque, Contrôle jambe) ; sur l'arc extérieur, les
       attaques et les feintes (Single leg, Hanché, Feinte, Matraquage).
       Le signal « Maintenant » à gauche de l'arc. -->
  <div class="tl-reflexe" id="gestes-r" role="group" aria-label="Gestes">
    <p class="tl-maintenant" id="maintenant" aria-live="assertive"><strong>Maintenant !</strong><em id="maintenant-bouton"></em></p>
    <button type="button" class="tl-geste tl-gros" data-r="impact" data-classe="attaquer" style="--a:0;--r:0"><u></u><span>Impact 2 jambes</span></button>
    <button type="button" class="tl-geste tl-moyen tl-def" data-r="sprawl" data-classe="controler" style="--a:172;--r:1"><u></u><span>Sprawl</span></button>
    <button type="button" class="tl-geste" data-r="nuque" data-classe="controler" style="--a:128;--r:1"><u></u><span>Contrôle nuque</span></button>
    <button type="button" class="tl-geste" data-r="jambe" data-classe="controler" style="--a:86;--r:1"><u></u><span>Contrôle jambe</span></button>
    <button type="button" class="tl-geste" data-r="single" data-classe="attaquer" style="--a:178;--r:2"><u></u><span>Single leg</span></button>
    <button type="button" class="tl-geste" data-r="hanche" data-classe="attaquer" id="projection-r" style="--a:152;--r:2"><i></i><u></u><span>Hanché</span></button>
    <button type="button" class="tl-geste" data-r="feinte" data-classe="feinter" style="--a:126;--r:2"><u></u><span>Feinte</span></button>
    <button type="button" class="tl-geste" data-r="matraquage" data-classe="feinter" style="--a:100;--r:2"><u></u><span>Matra&shy;quage</span></button>
  </div>
  <!-- Style Réflexe, sur le dos : la flèche à suivre au joystick, et la barre du tombé (dessus) ou du pont (dessous). -->
  <div class="tl-fleche" id="fleche" aria-live="polite"><svg aria-hidden="true" viewBox="0 0 64 64"><path d="M32 6 54 30H40v28H24V30H10z" fill="#ffd166" stroke="#0a2250" stroke-width="3" stroke-linejoin="round"/></svg><b id="fleche-texte"></b><span><i id="fleche-barre"></i></span></div>
  <div class="tl-sol" id="sol" role="group" aria-label="Au sol">
    <div class="tl-jauge" id="jauge" aria-hidden="true"><u id="jauge-zone"></u><b id="jauge-coeur"></b><i id="jauge-curseur"></i></div>
    <button type="button" class="tl-geste tl-gros tl-sol-bouton" id="sol-bouton"><span>Ceinture</span></button>
  </div>
  <p class="tl-aide" id="aide"></p>

  <div class="tl-voile" id="voile"></div>
  <section class="tl-carte" id="carte">
    <button type="button" class="tl-quitter" id="quitter" aria-label="Retour" hidden>✕</button>
    <p class="tl-sur" id="sur">Lutte libre</p>
    <h1 id="titre">Tapis Libre</h1>
    <p class="tl-texte" id="texte"></p>
    <div class="tl-choix tl-modes" id="modes" role="group" aria-label="Les règles"></div>
    <div class="tl-reglages">
      <div><p class="tl-etiquette" id="nom-niveau">L’ordinateur</p><div class="tl-choix" id="niveaux" role="group" aria-labelledby="nom-niveau"></div></div>
      <!-- Style Réflexe : 13 niveaux, de 0 à 12, et la phrase du niveau choisi. -->
      <div class="tl-niveaux-r" id="boite-niveaux-r"><p class="tl-etiquette tl-niveau-ligne" id="nom-niveau-r"><span>L’ordinateur · niveau <b id="niveau-r">1</b></span><em id="phrase-niveau"></em></p><div class="tl-choix tl-treize" id="niveaux-r" role="group" aria-labelledby="nom-niveau-r"></div>
        <div class="tl-disposition"><p class="tl-etiquette" id="nom-sol">Le sol</p><div class="tl-choix tl-deux" id="sols" role="group" aria-labelledby="nom-sol"></div></div></div>
      <div><p class="tl-etiquette" id="nom-defense">Ta défense</p><div class="tl-choix tl-deux" id="defenses" role="group" aria-labelledby="nom-defense"></div></div>
    </div>
    <p class="tl-phrase" id="phrase-defense"></p>
    <div class="tl-boutons" id="boutons"><button type="button" class="tl-secondaire" id="ouvrir-regles">Règles</button><button type="button" class="tl-secondaire" id="entrainer">Entraînement</button><button type="button" class="tl-secondaire" id="ouvrir-prises">Prises</button><button type="button" class="tl-gemme" id="lancer">Lutter</button><button type="button" class="tl-gemme" id="gain" hidden></button></div>
  </section>
  <dialog class="tl-fenetre" id="menu" aria-labelledby="titre-menu">
    <h2 id="titre-menu">Pause</h2>
    <div class="tl-pile"><button type="button" class="tl-gemme" id="reprendre">Reprendre</button><button type="button" class="tl-secondaire" id="regles-pause">Règles</button><button type="button" class="tl-secondaire" id="abandon">Recommencer</button><button type="button" class="tl-secondaire" id="quitter-pause" hidden>Quitter le tapis</button></div>
  </dialog>
  <!-- Style Réflexe : le glossaire des prises (une fiche par bouton, par thème), et la fiche qui reste affichée pendant l'essai. -->
  <dialog class="tl-fenetre tl-prises" id="prises" aria-labelledby="titre-prises">
    <h2 id="titre-prises">Les prises</h2>
    <div class="tl-choix" id="themes" role="group" aria-label="Thèmes"></div>
    <div class="tl-prises-corps"><div class="tl-prises-liste" id="liste-prises" role="group" aria-label="Prises"></div><article class="tl-fiche-prise" id="fiche-prise"></article></div>
    <div class="tl-boutons"><button type="button" class="tl-secondaire" id="fermer-prises">Fermer</button><span></span><button type="button" class="tl-gemme" id="essayer">Essayer</button></div>
  </dialog>
  <aside class="tl-essai" id="essai" aria-live="polite"><p class="tl-essai-titre"><b id="essai-nom"></b><button type="button" id="essai-quitter">Quitter l’essai</button></p><ol id="essai-etapes"></ol></aside>
  <dialog class="tl-fenetre tl-regles" id="regles" aria-labelledby="titre-regles">
    <h2 id="titre-regles">Comment on gagne</h2>
    <ul id="regles-libre">
      <li><b>Le combat.</b> Deux périodes de 3 minutes. 10 points d’écart : victoire tout de suite. Un tombé : victoire aussi.</li>
      <li><b>Les voyants.</b> Chaque bouton a une lumière : <em class="v">verte</em>, ça passe souvent ; <em class="o">orange</em>, une fois sur deux ; <em class="r">rouge</em>, rarement. Le bouton conseillé s’entoure d’or.</li>
      <li><b>Pré-action.</b> Feinte de loin, tirade de bras de près, tête claquée au contact. Réussie, il est « ouvert » : attaque tout de suite.</li>
      <li><b>Jambes.</b> Double jambe de près, simple jambe de plus loin : 2 points.</li>
      <li><b>Projection.</b> De près : 4 points. Elle ne passe presque jamais sans pré-action.</li>
      <li><b>La défense.</b> Elle est automatique : garde ton équilibre et ton endurance. Tu peux aussi t’écarter : il attaque dans le vide.</li>
      <li><b>Au sol.</b> Touche quand le curseur passe dans la zone dorée. Dessus : ceinture, tu roules avec lui (2 points). Dessous : tu te relèves.</li>
      <li><b>Sur le dos.</b> Après une projection, il est sur le dos pendant 3 à 4 secondes. Dessus : plaque-le pour chercher le tombé (pas de points en plus : ta projection les a déjà donnés). Pas de tombé : il revient à plat ventre. Dessous : le doré te remet à plat ventre, la bande blanche te relève d’un coup.</li>
      <li><b>Le tombé.</b> Dessus, ceinture ou plaque un adversaire épuisé (souffle dans le rouge) : une fois sur trois, c’est le tombé. Garde ton souffle pour ne pas te faire plaquer.</li>
      <li><b>Le tapis.</b> Un pied hors du cercle rouge : 1 point pour l’autre. Une prise réussie, lancée dedans, va au bout et compte, même si elle finit dehors. Au sol, sortir ne donne rien : on reprend debout, au centre. 30 secondes sans attaquer : passivité.</li>
      <li><b>La Grande Prise.</b> Sa jauge monte avec tes réussites. Pleine : ta projection passe à coup sûr, 5 points.</li>
      <li><b>Provocation.</b> Le bouton sous ta licence : tu joues ta célébration. Tu ne défends pas pendant ce temps, sauf si tu touches une autre action : elle l’interrompt. Au bout, ta Grande Prise monte.</li>
    </ul>
    <ul id="regles-reflexe" hidden>
      <li><b>Le combat.</b> Deux périodes de 3 minutes. 10 points d’écart : victoire tout de suite. Un tombé : victoire aussi. À égalité : la plus grosse prise, puis le dernier point. À 0 à 0 : 30 secondes de point en or, puis la meilleure endurance.</li>
      <li><b>Le tapis.</b> Un pied hors du cercle rouge : 1 point pour l’autre. Une prise réussie, lancée dedans, va au bout et compte. Au sol, sortir ne donne rien : on reprend debout, au centre.</li>
      <li><b>La règle.</b> Une attaque passe si l’autre ne l’a pas défendue. Tout se joue au bon moment.</li>
      <li><b>Impact 2 jambes.</b> De près comme de loin : il tombe sur le dos, 4 points, s’il ne sprawle pas. <b>Single leg</b> : 2 points, d’un peu plus loin.</li>
      <li><b>Sprawl.</b> Il attaque tes jambes : touche Sprawl au signal <em class="o">« Maintenant »</em>. Trop tôt, ça ne marche pas. Avec le sol, un Sprawl parfait te fait passer derrière lui : 2 points.</li>
      <li><b>Sa barre.</b> Plus sa barre d’équilibre est basse, plus son signal est court : il défend mal. Fais-la baisser, puis attaque.</li>
      <li><b>Matraquage et Feinte.</b> Ils font baisser sa barre et allument son signal de sprawl : s’il sprawle, il a mordu.</li>
      <li><b>Contrôle jambe.</b> Tu entres dans ses jambes et tu gardes sa jambe entre les tiennes : c’est toi qui diriges. Single leg passe à coup sûr s’il ne s’est pas dégagé ; Impact 2 jambes le soulève (4 points), mais il peut sprawler. Ou emmène-le hors du tapis.</li>
      <li><b>Contrôle nuque et Hanché.</b> Vous êtes accrochés : le plus endurant pousse plus fort. Hanché passe à coup sûr s’il ne s’est pas dégagé : 4 points. Contre son Hanché : Contrôle nuque au signal (le Sprawl l’empêche aussi, mais il peut passer dans ton dos).</li>
      <li><b>Accroché ?</b> Touche Sprawl ou Contrôle nuque : tu te dégages en une demi-seconde. Tenu à la nuque avec plus d’endurance que lui, tu peux contrer : Hanché. Sans rien faire, on se lâche après 5 secondes.</li>
      <li><b>Au sol.</b> Le combat continue après une amenée (« Le sol : Non » sur l’accueil pour l’éteindre). Tes boutons changent de nom. Dessous : Échapper (tu te relèves), Switch (1 point), Feinte, Verrou. Dessus : Ceinture (2 points, il revient à plat ventre), Bascule (2 points, sur le dos), Pression, Recul, Retenir.</li>
      <li><b>Sur le dos.</b> Après une Bascule, ou une projection quand sa barre est basse, une flèche s’affiche : pousse ton joystick dans son sens. Dessus, tu tiens : 2,6 secondes, c’est le tombé, tu gagnes le combat. Dessous, tu fais le pont pour sortir.</li>
      <li><b>Provocation.</b> Le bouton sous ta licence : tu joues ta célébration. Tu ne défends pas pendant ce temps, sauf si tu touches une autre action : elle l’interrompt. Au bout, ta Grande Prise monte.</li>
      <li><b>Attaque arrêtée.</b> Celui qui se fait arrêter reste ouvert un instant et ne peut plus attaquer : à l’autre d’en profiter.</li>
    </ul>
    <ul id="regles-folk" hidden>
      <li><b>Le combat.</b> Trois périodes : 1 min 30, 1 min, 1 min. 15 points d’écart : victoire tout de suite. Un tombé : victoire aussi.</li>
      <li><b>L’amenée au sol.</b> Jambes ou projection : toujours 3 points. Passer derrière une attaque écrasée aussi. Une projection sur le dos met en plus l’autre en danger tout de suite.</li>
      <li><b>Dessus.</b> Touche dans le doré : ceinture, tu roules avec lui, 2 points, et il revient à plat ventre. Au <em>cœur</em> du doré (la bande blanche) : tu le bascules sur le dos. Tenu 2 secondes, 2 points ; 3 secondes, 3 ; 4 secondes, 4.</li>
      <li><b>Dessous.</b> Touche dans le doré : tu t’échappes, 1 point. Au <em>cœur</em> du doré (la bande blanche) : tu le renverses, 2 points, et tu passes dessus.</li>
      <li><b>En danger.</b> Touche dans le doré pour te dégager : il ne marque que ce qu’il a déjà tenu.</li>
      <li><b>Le temps de contrôle.</b> Le temps passé dessus est compté. 30 secondes de plus que l’autre : 1 point à la fin.</li>
      <li><b>La position.</b> Avant la 2e période, un tirage au sort dit qui choisit : debout, dessus ou dessous. L’autre choisit avant la 3e.</li>
      <li><b>On ne relève pas.</b> Au sol, l’arbitre laisse lutter. Dessus sans rien tenter : avertissement, puis 1 point pour l’autre.</li>
      <li><b>Le tapis.</b> Sortir debout : un avertissement, puis 1 point pour l’autre à chaque fois. Une prise réussie, lancée dedans, compte. Sortir au sol : rien, on reprend au centre dans la même position. À égalité à la fin : mort subite.</li>
      <li><b>Provocation.</b> Le bouton sous ta licence : tu joues ta célébration. Tu ne défends pas pendant ce temps, sauf si tu touches une autre action : elle l’interrompt. Au bout, ta Grande Prise monte.</li>
    </ul>
    <button type="button" class="tl-gemme" id="fermer-regles">Compris</button>
  </dialog>
  <div class="tl-charge" id="charge" role="status">
    <div class="tl-charge-corps">
      <p id="charge-texte"><span>Le tapis se déroule…</span></p>
      <h2 id="charge-titre" hidden></h2>
      <p class="tl-texte" id="charge-echec" hidden></p>
      <div class="tl-charge-boutons" id="charge-boutons" hidden>
        <button type="button" class="tl-gemme" id="charge-reessayer" hidden>Réessayer</button>
        <button type="button" class="tl-secondaire" id="charge-retour">Retour</button>
      </div>
    </div>
  </div>
</main>`;
