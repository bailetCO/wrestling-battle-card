// La montre connectée (Corentin, 10/12/2026) : TOUS ses textes sont ici, et seulement ici.
// Les règles (qui écrit, quand, une seule fois) sont dans montre.ts ; les chiffres dans REGLES.montre (config.ts).
//
// Les scènes de Darius et Cocoach de l'ancienne version (src/page/dialogues.ts, qui reste telle quelle pour le jeu
// hors du monde) sont réécrites ici pour le monde ouvert : mêmes clés (h0 à h32, hfin, hdarius, hcocoach, s0 à s6…),
// même caractère, mêmes anecdotes et mêmes informations ; les onglets et les menus sont remplacés par les lieux du
// monde, où l'on va à pied. Règles d'écriture (vérifiées par tests/montre.test.ts) :
// - une bulle = REGLES.montre.bulleMax caractères au plus (environ deux à trois lignes sur iPhone) ;
// - une scène = REGLES.montre.repliquesMax bulles au plus ; tutoiement, phrases courtes, pas de jargon ;
// - aucun mot d'onglet ni de menu : on nomme le lieu.
// Dans un texte : {gardien}, {ile}, {lieu} (un lieu complet : « sur l’Île Montagne »), {quete} sont remplacés par la
// règle qui envoie le message.

/** Qui peut écrire sur la montre. */
export type Correspondant = 'darius' | 'cocoach' | 'jarvis' | 'malik' | 'rival' | 'toto' | 'maman' | 'papa' | 'corentin' | 'facteur' | 'gardien';
/** L'expression du visage (celles des planches de Darius et de Cocoach ; les autres gardent leur visage). */
export type HumeurMontre = 'neutre' | 'content' | 'malin' | 'vaincu' | 'vainqueur' | 'arrogant' | 'mefiant';
/** Une bulle. `ami` : Cocoach devenu un ami (cercle doré). */
export interface BulleMontre { qui: Correspondant; texte: string; humeur?: HumeurMontre; ami?: boolean }
export type SceneMontre = readonly BulleMontre[];

const d = (texte: string, humeur?: HumeurMontre): BulleMontre => ({ qui: 'darius', texte, ...(humeur ? { humeur } : {}) });
const c = (texte: string, humeur?: HumeurMontre): BulleMontre => ({ qui: 'cocoach', texte, ...(humeur ? { humeur } : {}) });
const ami = (texte: string, humeur?: HumeurMontre): BulleMontre => ({ ...c(texte, humeur), ami: true });
const de = (qui: Correspondant, texte: string): BulleMontre => ({ qui, texte });

/** Le nom affiché de chaque correspondant, et son rôle (sous son nom, dans la liste des conversations). */
export const CORRESPONDANTS: Record<Correspondant, { nom: string; role: string }> = {
  darius: { nom: 'Darius', role: 'Directeur technique, ancien champion du monde' },
  cocoach: { nom: 'Cocoach', role: 'Gardien de la Route des Nations' },
  jarvis: { nom: 'JARVIS', role: 'Assistant du jeu' },
  malik: { nom: 'Malik', role: 'Ton partenaire d’entraînement' },
  rival: { nom: 'Enzo Varga', role: 'Ton rival' },
  toto: { nom: 'Toto', role: 'Le meilleur ami de Coco' },
  maman: { nom: 'Maman de Coco', role: 'Elle cherche toujours quelque chose' },
  papa: { nom: 'Papa de Coco', role: 'Fier de toi' },
  corentin: { nom: 'Corentin', role: 'Le créateur du jeu' },
  facteur: { nom: 'Resul, le facteur', role: 'Lutteur le matin, facteur la journée' },
  gardien: { nom: 'Les gardiens des ponts', role: 'Ils t’attendent sur leur pont' },
};

/** Les mots de l'écran de la montre. */
export const MOTS_MONTRE = {
  titre: 'Ma montre',
  etiquette: 'Montre',
  objectif: 'Ton but du moment',
  yAller: 'Y aller',
  yAllerFait: 'C’est parti : suis la flèche !',
  dejaSurPlace: 'Tu y es déjà : regarde autour de toi.',
  sansCible: 'Pas de flèche pour celui-ci : lis le message, tout y est.',
  conversations: 'Conversations',
  vide: 'Aucun message pour l’instant.',
  nouveau: 'Nouveau',
  retour: 'Retour',
  suite: 'Suite',
  passer: 'Passer',
  fin: 'Compris !',
  finAccueil: 'C’est parti !',
  relire: 'Relire',
  aide: 'Ta montre reçoit les messages de Darius, de Cocoach et des gens de l’archipel. Le but du moment est en haut : « Y aller » pose une flèche vers le bon endroit. Un message lu reste dans la conversation, tu peux le relire.',
  recu: 'Nouveau message',
} as const;

// ---------- L'arrivée et les moments clés du monde ----------

/**
 * Les messages du monde. Un message qui a plusieurs versions (un message du jour, par exemple) en change d'une
 * fois sur l'autre. La première bulle sert d'aperçu dans la liste.
 */
export const MESSAGES_MONTRE: Record<string, readonly SceneMontre[]> = {
  // Une mission de Saint-Barth est finie (src/moteur/traces.ts) : l'appel de Darius, gardé dans la montre.
  mission: [[
    d('Mission accomplie : « {fini} ». Bravo, Coach !{prime}', 'content'),
    d('Prochaine mission : {titre}. {objectif}'),
  ]],
  // Première arrivée sur la piste : Darius et Cocoach accueillent le joueur, remise de la montre, premier but.
  accueil: [[
    d('Bienvenue sur l’île, Coach ! Moi, c’est Darius, le directeur technique. Ancien champion du monde, poids lourd.', 'content'),
    c('Darius recrute n’importe qui, maintenant ? Moi, c’est Cocoach. Retiens bien ce nom.', 'arrogant'),
    d('Ne l’écoute pas, il dit ça à tous les nouveaux. Tiens, c’est pour toi : une montre connectée.', 'malin'),
    d('On t’écrira dessus : moi, Cocoach, les lutteurs de l’archipel. Elle garde aussi ton but du moment.'),
    c('Je t’écrirai aussi. Surtout quand tu perdras. Je dis ça, je dis rien.', 'malin'),
    // Le premier but suit la mission 1 de l'histoire (Corentin, 14/12/2026 : Cocoach reste dans cette scène).
    d('Ton premier but : Quentin, le champion de la place, t’attend au village. Va le voir !', 'content'),
    d('Ouvre ta montre et touche « Y aller » : une flèche te montre le chemin. À toi de jouer !'),
  ]],
  // L'ancien accueil court du joueur qui avait déjà avancé. Il n'est plus envoyé (Corentin, 10/12/2026 : tout le monde
  // voit la scène d'arrivée) ; le texte reste pour les montres qui l'ont déjà dans leur historique.
  retrouvailles: [[
    d('Te revoilà, Coach ! Du nouveau pour toi : une montre connectée. Garde-la au poignet.', 'content'),
    d('On t’y écrit, et elle garde ton but du moment. « Y aller » pose une flèche vers le bon endroit.'),
    c('J’ai déjà ton numéro. Prépare-toi à lire mes exploits.', 'malin'),
  ]],
  premiereVictoire: [[
    d('Première victoire, bravo Coach ! Tu vois, tu sais déjà lutter.', 'vainqueur'),
    d('Moi, j’ai perdu mon premier tournoi au premier tour. Ce qui compte, c’est le prochain combat.', 'vaincu'),
    c('Malik, c’était l’échauffement. La Route des Nations, c’est autre chose. Et c’est moi qui garde l’entrée.', 'arrogant'),
    d('Ton nouveau but est dans la montre. Regarde-la de temps en temps : elle sait toujours où aller.', 'content'),
  ]],
  recompense: [[
    d('Tu as gagné un sachet de cartes, Coach ! Il t’attend au Coffre des récompenses, dans le Vestiaire.', 'content'),
    d('Ouvre-le vite : de nouvelles cartes, c’est de nouveaux lutteurs pour ton équipe.'),
  ]],
  equipe: [[
    d('Tu as de nouvelles cartes : il est temps de composer ton équipe. Cinq lutteurs et un coach.', 'content'),
    d('Va au Tapis de l’équipe, dans la Maison du club. Même nation ou même série : bonus pour toute l’équipe.', 'malin'),
    c('Prends tes cinq meilleurs… ou tes cinq moins mauvais.', 'malin'),
  ]],
  fusion: [[
    d('Tu as des doubles, Coach ? Ne les jette jamais : ils valent de l’or.', 'malin'),
    d('À l’Enclume de la Forge, plusieurs exemplaires d’une carte fusionnent : elle monte de niveau.'),
    d('Elle apprend aussi de nouvelles actions. Va voir, une fusion est prête.', 'content'),
  ]],
  boutique: [[
    c('Tu as des pièces plein les poches et tu ne dépenses rien ? La Boutique vend des boosters, Coach.', 'malin'),
    c('Plus le booster est cher, meilleures sont les cartes. Moi, je les prends par dix. Je dis ça, je dis rien.', 'arrogant'),
  ]],
  club: [[
    d('Dix médailles, Coach ! Mon Club ouvre ses portes. Un coach a besoin d’une maison.', 'vainqueur'),
    d('Va au Bureau du club, dans la Maison du club : tu y recrutes les lutteurs de ta collection.', 'content'),
    c('Un club ? Le mien a déjà dix places. Mais bon, il faut bien commencer quelque part.', 'malin'),
  ]],
  // Les mondes qui s'ouvrent l'un après l'autre (12/12/2026) : au mi-parcours, Darius appelle et explique le chemin.
  mondeSuivant: [[
    d('Coach, c’est Darius. Tu connais bien l’archipel maintenant. J’ai quelque chose à te montrer, ailleurs.', 'malin'),
    d('Rejoins-moi : va sur la piste de l’Île principale, touche le Hall WBC, à côté de l’avion.', 'content'),
    d('Au Hall, le guichet {monde} vient d’ouvrir pour toi. Glisse ta carte d’embarquement : je t’attends là-bas.', 'content'),
  ]],
  premierPont: [[
    d('Tu as passé ton premier pont ! Une nouvelle île, de nouveaux lutteurs. L’archipel s’ouvre, Coach.', 'vainqueur'),
    d('Un pont ouvert le reste : la navette du port t’y ramène d’un toucher. Bats chaque gardien une seule fois.', 'malin'),
    c('Un pont. Il en reste d’autres, et chaque gardien défend le sien. Ne te relâche pas.', 'mefiant'),
  ]],
  route: [[
    c('Coach. La Route des Nations commence derrière moi : douze nations, les meilleurs lutteurs du monde.', 'arrogant'),
    c('Avant de passer, je veux voir ce que vaut ton équipe. Viens, je t’attends à l’entrée, au bout du village.', 'malin'),
    d('Le dernier adversaire d’une nation est son champion. Observe-le : il a toujours une habitude à exploiter.', 'malin'),
  ]],
  // Malik attend pour l'entraînement (un message par jour).
  malik: [
    [de('malik', 'Salut Coach ! Le tapis est libre et je suis chaud. Un combat d’entraînement, sans pression : tu viens ?'),
      de('malik', 'Chaque victoire te rapporte des pièces. Et à chaque fois que tu me bats, je me relève plus fort.')],
    [de('malik', 'Coach, le tapis de la Maison du club est libre. Viens voir où tu en es : je t’attends !')],
    [de('malik', 'Je t’attends à la Maison du club. Viens tenter tes prises sur moi, en duel éclair : c’est fait pour ça, l’entraînement.')],
    [de('malik', 'Le tapis s’ennuie sans toi. Moi aussi, un peu. Quelques combats aujourd’hui, comme d’habitude ?')],
  ],
  // Le Rival provoque, devant la dernière nouveauté.
  rival: [
    [de('rival', 'Tiens, tiens. Tu as une montre, toi aussi ? Alors lis bien : je suis {lieu}, et je t’attends.'),
      de('rival', 'Ici, le meilleur, c’est moi. Viens me prouver le contraire sur le tapis. Si tu oses.')],
    [de('rival', 'Encore en balade, Coach ? Pendant ce temps, moi, je m’entraîne. Rendez-vous {lieu}.'),
      de('rival', 'Des pièces et un objet pour le vainqueur. Donc pour moi.')],
    [de('rival', 'J’ai compté tes victoires. Il en manque une : la mienne. Je suis {lieu}. Ne traîne pas.')],
  ],
  // Toto, une fois par semaine : il a (encore) perdu une affaire de Coco.
  toto: [
    [de('toto', 'Coach ! C’est Toto. J’ai un petit souci… enfin, un gros. Tu peux passer me voir {lieu} ?'),
      de('toto', 'Promis, cette fois, ce n’est presque pas ma faute.')],
    [de('toto', 'Coucou, c’est encore Toto. Tu ne vas pas me croire. Viens {lieu}, je t’explique tout.')],
  ],
  // La Maman de Coco, une fois par semaine.
  maman: [
    [de('maman', 'Bonjour Coach, c’est la maman de Coco. Mon fils a encore semé ses affaires dans tout l’archipel.'),
      de('maman', 'Si tu en trouves une, rapporte-la-moi près de la Maison de Corentin. Il y a quelques pièces pour toi.')],
    [de('maman', 'Nouvelle semaine, nouvelles affaires perdues. Coco ne changera jamais. Tu m’aides à les retrouver ?')],
  ],
  papa: [
    [de('papa', 'Coach, c’est le papa de Coco. J’ai appris ce que tu as fait : chapeau ! Je suis {lieu}.'),
      de('papa', 'Passe me voir, j’ai une histoire à te raconter. Et peut-être un petit quelque chose.')],
  ],
  corentin: [[
    de('corentin', 'Salut Coach, c’est Corentin. C’est moi qui ai imaginé cet archipel. Content que tu t’y promènes !'),
    de('corentin', 'Ma maison est sur l’Île principale. Passe quand tu veux : j’ai des anecdotes sur le jeu à te raconter.'),
  ]],
  // Le facteur : le colis du jour (le cadeau du jour, à la Boîte aux lettres).
  colis: [
    [de('facteur', 'Salut Coach, c’est Resul ! Un colis à ton nom vient d’arriver. Il est dans la Boîte aux lettres, sur la place.')],
    [de('facteur', 'Tournée finie, et toujours en maillot ! Ton colis du jour t’attend à la Boîte aux lettres.')],
    [de('facteur', 'Coach, ta Boîte aux lettres déborde. Enfin, il y a un colis. Viens le chercher avant demain !')],
  ],
  // Les gardiens des ponts : le pont peut être tenté.
  'gardien:fantome-tengiz': [[
    de('gardien', 'Coach. Ici Tengiz, gardien du pont de l’Île Montagne. On m’a dit que tu avais gagné un combat.'),
    de('gardien', 'Personne ne traverse sans m’avoir battu. Ce pont est le premier de la route. Viens essayer.'),
  ]],
  gardien: [[
    de('gardien', 'Coach, ici {gardien}. Tu as ouvert un pont ? Le mien mène à {ile}, et il est toujours fermé.'),
    de('gardien', 'Bats-moi une fois sur le tapis, et il reste ouvert pour toujours. Je t’attends.'),
  ]],
  // La quête mystère : un personnage a quelque chose à confier ; puis la quête est réussie.
  mystere: [[
    d('Coach, quelqu’un te cherche sur l’île. Il a une quête mystère à te confier, mais chut…', 'malin'),
    d('Touche « Y aller » : la flèche te mène à lui. Il y a une belle récompense au bout.', 'content'),
  ]],
  mystereReussie: [[
    d('« {quete} » : quête mystère réussie, Coach ! Je savais que tu irais au bout.', 'vainqueur'),
    d('Retourne voir celui qui te l’a confiée : ta récompense t’attend.', 'content'),
  ]],
  // JARVIS : un endroit fermé (la première fois), et les nouveautés du Hall.
  ferme: [[
    de('jarvis', 'Ici JARVIS. Cet endroit est fermé pour l’instant, Coach. Rien de cassé : il s’ouvre en jouant.'),
    de('jarvis', 'Devant un endroit fermé, j’apparais toujours pour te dire pourquoi, et quoi faire pour l’ouvrir.'),
  ]],
  nouveautes: [
    [de('jarvis', 'Ici JARVIS. Il y a du nouveau au Hall WBC : des annonces que tu n’as pas encore lues.'),
      de('jarvis', 'Le Hall est au bout de la piste, à côté de l’avion. Je t’y attends.')],
    [de('jarvis', 'JARVIS au rapport : de nouvelles annonces t’attendent au Hall WBC, au bout de la piste.')],
  ],
};

// ---------- Les scènes de l'histoire et de la saison, réécrites pour le monde ----------

/** Mêmes clés que src/page/dialogues.ts (SCENES) : une scène arrive quand son étape devient l'étape en cours. */
export const SCENES_MONTRE: Record<string, SceneMontre> = {
  h0: [
    d('Premier objectif, Coach : gagner un combat en Carrière. Elle commence sur la Route des Nations.', 'content'),
    c('C’est moi qui garde l’entrée. Montre-moi ton équipe, et on verra si tu passes. Retiens bien mon nom.', 'arrogant'),
  ],
  h1: [
    d('Un combat de Carrière gagné, bravo ! Un bon coach choisit les actions de ses lutteurs.', 'content'),
    d('Va aux Casiers du Vestiaire, ouvre une de tes cartes et règle ses actions.'),
    d('Bonne nouvelle : le combat en ligne est ouvert ! Classé sur l’Île Compétition, entre amis sur l’Île Sociale.', 'malin'),
    c('En ligne ? Viens me chercher, si tu oses.', 'arrogant'),
  ],
  h2: [
    d('L’entraînement, c’est parfait pour essayer une action ou un lutteur, sans rien risquer.'),
    d('Malik t’attend au tapis de la Maison du club. Gagne un combat d’entraînement contre lui.', 'content'),
  ],
  h3: [
    d('Chaque jour, trois quêtes t’attendent au Tableau des quêtes, sur la place. Pièces et boosters à la clé.', 'malin'),
    d('Réussis-en une aujourd’hui : c’est la meilleure habitude à prendre.', 'content'),
  ],
  h4: [
    d('Tu prends le rythme, Coach. Un coach a besoin d’une maison : il est temps de bâtir ton club.', 'content'),
    d('Objectif : 10 médailles. Chaque victoire t’en rapporte une. À 10, le Bureau du club s’ouvre.'),
    c('Un club ? Le mien a déjà dix places. Mais bon, il faut bien commencer quelque part.', 'malin'),
  ],
  h5: [
    d('Ton club est ouvert, je suis fier de toi. Maintenant, le grand voyage : le tour du monde des styles de lutte.', 'content'),
    d('Objectif : battre une nation entière sur la Route des Nations, champion compris.'),
    d('Le champion est joué par l’ordinateur fort. Observe-le : il a toujours une habitude à exploiter.', 'malin'),
    c('Le premier champion, c’est le plus facile. Profite, ça ne va pas durer.', 'arrogant'),
  ],
  h6: [
    d('Une nation au tapis ! Ton club a des places libres.', 'vainqueur'),
    d('Au Bureau du club, recrute un lutteur de ta collection : tu le verras s’entraîner dans le dojo.', 'content'),
  ],
  h7: [
    d('Place au tournoi : il faut enchaîner les combats sans craquer. La Salle des tournois est sur l’Île Compétition.'),
    d('Objectif : finir sur le podium. Tu perds un combat ? Le tableau des perdants te laisse une seconde chance.'),
    c('Moi, j’ai gagné mon premier tournoi. Un podium, c’est pour les débutants. Je dis ça, je dis rien.', 'arrogant'),
    d('Moi, j’ai perdu le mien au premier tour. Ce qui compte, c’est le prochain combat.', 'vaincu'),
  ],
  h8: [
    d('Sur le podium ! Tes pièces servent aussi à acheter des boosters.', 'content'),
    d('La Boutique est au village : va voir le marchand de boosters et offre-toi un sachet.'),
  ],
  h9: [
    d('Passons au classé pour de bon : chaque victoire en ligne fait monter ta division, de Bronze à Maître.'),
    d('Chaque mois, tout le monde repart en Bronze. Objectif : la division Argent. Tout se joue sur l’Île Compétition.'),
    d('Tu joues seul ? Passe cette quête dans ton Carnet de route : tu la réussiras plus tard.'),
    c('Tu verras mon nom tout en haut de la Tour du Classement. Essaie de ne pas trop le regarder.', 'malin'),
  ],
  h10: [
    d('La lutte, ça se partage ! Va voir Resul, le facteur, sur la place : il porte ton invitation à un ami.', 'content'),
    d('Ton ami reçoit un booster rare de bienvenue. Tu joues seul ? Tu peux passer cette quête.'),
  ],
  h11: [
    d('Un bon lutteur, ça se construit. Réunis des exemplaires d’une même carte et fusionne-les à la Forge.', 'malin'),
    d('La carte monte de niveau et apprend de nouvelles actions. Objectif : ta première fusion, à l’Enclume.'),
    d('Plus une carte est commune, plus il en faut. Garde tes doubles, ils valent de l’or.', 'malin'),
    c('Mes cartes, je les ai toutes fusionnées. Tu as du retard, Coach.', 'arrogant'),
  ],
  h12: [
    d('En combat, le bouton s’allume en vert quand un combo est possible. Réussis-en deux dans le même combat.', 'malin'),
    d('Mon préféré : sprawl, puis double jambe. À l’École des lutteurs, David t’apprend les combos.', 'content'),
  ],
  h13: [
    d('Ta carte a déjà pris du galon. Retour sur la Route des Nations : trois nations, trois champions.', 'content'),
    d('Chaque nation battue t’offre un booster épique : de quoi préparer les suivantes.'),
    c('Trois nations ? Pas mal… pour un début.', 'mefiant'),
  ],
  h14: [
    d('Depuis le niveau 3, le bouton « Auto » fait jouer l’ordinateur à ta place, en combat.', 'malin'),
    d('Gagne un combat en auto sur la Route des Nations : pratique quand tu veux avancer vite.'),
  ],
  h15: [
    d('Un podium, c’est bien. Une victoire, c’est mieux. Cette fois, il faut gagner la finale du tournoi.', 'arrogant'),
    d('Aux Mondiaux, j’ai gagné mes cinq combats en pensant à un seul à la fois. Fais pareil.'),
    c('Je l’ai gagné du premier coup, ce tournoi. Mais vas-y, je regarde.', 'arrogant'),
  ],
  h16: [
    d('Nouvel exercice : le format Enchaînement. Tu prépares tes actions par trois, d’avance.'),
    d('À l’École des lutteurs, le professeur R. te l’explique. Gagne un combat dans ce format, en jouant toi-même.'),
  ],
  h17: [
    d('Tu as gagné un tournoi seul : place au travail d’équipe ! Il te faut un club de niveau 5 et cinq lutteurs.', 'vainqueur'),
    d('Objectif : gagner un tournoi par équipe, sur l’Île Compétition. Compose ton équipe au Tapis de l’équipe.'),
    d('Même nation, même spéciale ou même série : bonus pour toute l’équipe.', 'malin'),
    c('Mon équipe t’attend. Prépare tes cinq meilleurs… ou tes cinq moins mauvais.', 'malin'),
  ],
  h18: [
    d('Une astuce de vieux coach : à l’Enclume de la Forge, un double peut devenir un fragment de légende.', 'malin'),
    d('Avec assez de fragments, la légendaire de sa nation est à toi. Transforme un double en fragment.'),
  ],
  h19: [
    c('Assez parlé, Coach. En durée infinie, pas de chrono : il faut faire tomber l’adversaire.', 'arrogant'),
    c('Et c’est moi qui t’attends sur le tapis. Je commence en carte rare, pour être sympa.', 'malin'),
    d('Objectif : battre Cocoach, en jouant toi-même. Méfie-toi de ses feintes.', 'mefiant'),
    d('Souviens-toi : chaque fois que tu le bats, il revient plus fort.'),
  ],
  h20: [
    d('Cocoach au tapis ! L’ordinateur fort, maintenant : il lit tes habitudes, alors varie tes actions.', 'vainqueur'),
    d('Les champions de la Route des Nations jouent à ce niveau. Bats-en un toi-même, sans le mode auto.'),
  ],
  h21: [
    d('Tu as déjà fait un sacré bout de chemin. Les nations suivantes sont plus fortes : fais monter tes cartes.', 'content'),
    d('Objectif : battre 6 nations sur la Route. La moitié du tour du monde !'),
    c('Six nations… Tu commences à m’inquiéter, Coach.', 'mefiant'),
  ],
  h22: [
    d('Choisis un lutteur que tu aimes jouer et fusionne-le à la Forge jusqu’au niveau Épique.'),
    d('C’est lui qui te le rendra le mieux.', 'content'),
  ],
  h23: [
    d('Ton club grandit. Au niveau 10, une vraie saison sportive s’ouvre : interclub, championnats… et les Jeux.', 'content'),
    d('Objectif : monter le club au niveau 10. Chaque médaille compte. Le Tableau du club montre tes paliers.'),
    c('Niveau 10 ? Mon club y est depuis longtemps. Dépêche-toi.', 'mefiant'),
  ],
  h24: [
    d('Le vrai test, c’est un adversaire en chair et en os. Va au Tapis des amis, sur l’Île Sociale.', 'malin'),
    d('Invite un ami et bats-le. Tu joues seul ? Tu peux passer cette quête.'),
  ],
  h25: [
    d('En ligne, vise plus haut : la division Or. En fin de saison, chaque division rapporte ses récompenses.', 'arrogant'),
    c('L’Or ? Moi, je suis déjà en Platine. Rattrape-moi si tu peux.', 'arrogant'),
  ],
  h26: [
    d('Le sommet d’une carte : Champion du Monde. Fusionne une carte jusque-là, à la Forge.'),
    d('Elle débloque toutes ses actions, et son action de Champion.', 'content'),
  ],
  h27: [
    d('Neuf nations, c’est le dernier virage. Les trois dernières sont les plus fortes du monde.', 'mefiant'),
    d('Prends ton temps, prépare tes meilleures cartes.'),
    c('Plus que trois après ça… et ce ne sont pas les plus tendres.', 'mefiant'),
  ],
  h28: [
    d('Nouvelle épreuve : gagner un tournoi individuel sans perdre un seul combat.', 'arrogant'),
    d('Le tableau principal, de bout en bout. La Salle des tournois t’attend sur l’Île Compétition.'),
  ],
  h29: [
    d('Tu es invaincu en tournoi, Coach. Il ne reste plus que le tour du monde à boucler.', 'content'),
    d('Douze nations, douze champions. Une carte légendaire t’attend au bout de la Route.'),
    c('Le tour du monde ? Je l’ai fait deux fois. Mais je veux bien t’attendre à l’arrivée.', 'arrogant'),
  ],
  h30: [
    d('Une carte Champion du Monde peut encore progresser : à la Forge, ses doubles donnent des étoiles.', 'malin'),
    d('Une étoile rend une action moins chère. Donne une première étoile à une action.'),
  ],
  h31: [
    c('Tu m’as eu une fois, d’accord. Mais chaque défaite me rend plus fort.', 'vainqueur'),
    c('Bats-moi jusqu’à ce que je sois légendaire, et on en reparle.', 'arrogant'),
    d('Il frappe plus fort : varie tes actions, garde de l’endurance. Tu as tout ce qu’il faut.', 'mefiant'),
  ],
  h32: [
    c('Champion du Monde. Toutes mes actions, le changement de niveau compris. C’est le sommet, Coach.', 'arrogant'),
    d('Dernier objectif : le battre à son meilleur niveau. Tu auras fait le tour de ce que je pouvais t’apprendre.'),
    c('Et si tu gagnes… une carte légendaire t’attend. Je l’ai choisie moi-même.', 'malin'),
    d('Et moi aussi, j’aurai une petite surprise pour toi. Allez, va le chercher.', 'malin'),
  ],
  hfin: [
    d('Coach, ton club a atteint le niveau 10 : tu as fait tes preuves. Place à une vraie saison sportive !', 'content'),
    d('Interclub, régional, national, international, championnats du monde… et au bout, les Jeux.', 'content'),
    d('Tout se passe au Village de la Saison, sur l’Île Compétition. Je serai à tes côtés à chaque étape.'),
    c('Les Jeux ? On s’y retrouvera. Sur le podium, il n’y a qu’une seule marche tout en haut.', 'mefiant'),
  ],
  hdarius: [
    d('Tu l’as fait, Coach. Cocoach Champion du Monde, au tapis. Je suis tellement fier de toi.', 'vainqueur'),
    d('Le jour de mon titre mondial, mon entraîneur m’a dit : « Maintenant, c’est à toi de transmettre. »', 'content'),
    d('Aujourd’hui, c’est mon tour. Voici ma carte : Darius Westrell, Champion du Monde, avec deux étoiles.', 'content'),
    d('Elle est aux Casiers du Vestiaire. Fais-la lutter avec ton cœur.'),
    c('Attends… Darius t’a donné SA carte ? Il ne l’avait jamais donnée à personne.', 'mefiant'),
  ],
  hcocoach: [
    c('… L’or des Jeux. Pour toi. Je n’arrive pas à y croire.', 'vaincu'),
    d('Cocoach, viens. Ça fait des années que tu cours après ce coach. Dis-lui ce que tu as sur le cœur.'),
    c('Depuis ton premier jour, j’ai tout fait pour te battre. Et toi, tu n’as jamais lâché.', 'mefiant'),
    ami('Alors voilà : ma carte. Cocoach, Champion du Monde, avec quatre étoiles. Tu l’as méritée, Coach.', 'content'),
    ami('Mais ne crois pas que c’est fini. Maintenant, on est amis… et je vais te challenger encore plus fort.', 'malin'),
    d('Un rival qui devient un ami, c’est la plus belle médaille de la lutte. Je suis fier de vous deux.', 'content'),
  ],
  s0: [
    d('Une saison commence toujours par les échanges interclub : des combats rapides, une seule période.'),
    d('Objectif : gagner trois combats contre d’autres clubs, au Village de la Saison. Ensuite, le régional !'),
  ],
  s1: [
    d('Le championnat régional : six lutteurs, un seul titre. Gagne-le pour monter au national.'),
    c('Mon lutteur est inscrit aussi. Le régional, c’est chez moi.', 'arrogant'),
    d('Chez lui ou pas, le tapis est le même pour tout le monde. On y va !', 'arrogant'),
  ],
  s2: [
    d('Champion régional ! Au national, ils seront quinze, et ils ont tous gagné leur région.', 'content'),
    d('Tu es à ta place parmi eux. Objectif : le titre. Seul le vainqueur part à l’international.'),
  ],
  s3: [
    d('Ton premier tournoi international : trente lutteurs, des styles jamais vus.', 'mefiant'),
    d('Avant le mien, je n’ai pas dormi de la nuit. Le trac, c’est normal.', 'vaincu'),
    d('Objectif : monter sur le podium. Ça suffit pour te qualifier aux championnats du monde.'),
    c('Ma place aux Mondiaux, je l’ai déjà. Je t’attends là-bas… si tu y arrives.', 'arrogant'),
  ],
  s4: [
    d('Les championnats du monde. Quarante lutteurs, les meilleurs de chaque nation, l’ordinateur au niveau fort.', 'content'),
    d('J’en garde mes plus beaux souvenirs. Objectif : un podium, et tu décroches ton billet pour les Jeux.', 'content'),
    c('Cette fois, je ne te laisserai rien.', 'mefiant'),
  ],
  s5: [
    d('Les Jeux. Tous les quatre ans, une vie de travail pour quelques combats. Profite de chaque seconde.'),
    c('Toi et moi, en finale. C’est écrit.', 'malin'),
    d('Objectif : la médaille d’or. Tu as tout ce qu’il faut, Coach. Va la chercher.', 'arrogant'),
  ],
  s4b: [
    d('Les championnats du monde, le sommet de la saison. Quarante lutteurs, l’ordinateur au niveau fort.', 'mefiant'),
    d('Objectif : monter sur le podium pour boucler la saison en beauté.'),
    c('Les Jeux, ce n’est pas pour cette année. Alors les Mondiaux, je les veux.', 'arrogant'),
  ],
  s6b: [
    d('Podium mondial : saison bouclée ! Des cartes Champion du Monde t’attendent, tu les as bien méritées.', 'vainqueur'),
    c('Profite bien. La saison prochaine, je reviens plus fort.', 'vaincu'),
    d('Repose-toi, Coach. Une nouvelle saison commence quand tu veux. Les Jeux reviennent tous les quatre ans.', 'content'),
  ],
  s6: [
    d('Champion des Jeux ! Je savais que ce jour viendrait.', 'vainqueur'),
    d('Ce que j’ai vécu sur le podium, tu le vis aujourd’hui. Savoure.', 'content'),
    c('… Bien joué, Coach. Mais la prochaine fois, c’est moi.', 'vaincu'),
    d('Profite bien. Demain, on retourne à l’entraînement. Ensemble.', 'malin'),
  ],
  s0_ami: [
    d('Une nouvelle saison commence par les échanges interclub : des combats rapides, une seule période.'),
    ami('On remet ça, Coach ? Trois victoires en interclub. Le premier qualifié pour le régional paie le resto.', 'content'),
  ],
  s1_ami: [
    d('Le championnat régional : six lutteurs, un seul titre. Gagne-le pour monter au national.'),
    ami('J’ai inscrit mon meilleur lutteur. Ami ou pas, je ne te ferai aucun cadeau sur le tapis.', 'malin'),
  ],
  s2_ami: [
    d('Champion régional ! Au national, ils seront quinze. Objectif : le titre, pour partir à l’international.', 'vainqueur'),
    ami('Bien joué ! Tes entraînements commencent à payer. On se retrouve au national ?', 'content'),
  ],
  s3_ami: [
    d('L’international : trente lutteurs, des styles du monde entier. Un podium, et tu vas aux Mondiaux.'),
    ami('J’ai repéré deux ou trois lutteurs à surveiller. Je te le dis… mais seulement après le tournoi.', 'malin'),
  ],
  s4_ami: [
    d('Les championnats du monde, l’ordinateur au niveau fort. Objectif : un podium, et ton billet pour les Jeux.', 'mefiant'),
    ami('Les Mondiaux ! Toi et moi sur le même podium, ça aurait de l’allure, non ?', 'vainqueur'),
  ],
  s5_ami: [
    d('Les Jeux, encore une fois. Objectif : l’or. Rien que l’or.', 'arrogant'),
    ami('La dernière fois, tu m’as eu. Cette fois, je suis prêt. Que le meilleur gagne, mon ami.', 'malin'),
  ],
  s4b_ami: [
    d('Les championnats du monde, le sommet de la saison. Objectif : monter sur le podium.'),
    ami('Pas de Jeux cette année : rendez-vous en haut du podium mondial. Marché conclu ?', 'content'),
  ],
  s6b_ami: [
    d('Podium mondial : saison bouclée ! Des cartes Champion du Monde t’attendent.', 'vainqueur'),
    ami('Joli travail, Coach. Repose-toi bien… la saison prochaine, je reviens avec de nouvelles idées.', 'content'),
  ],
  s6_ami: [
    d('Encore l’or des Jeux ! Tu entres dans la légende, Coach.', 'vainqueur'),
    ami('Encore l’or… Tu ne me laisses rien ! Tiens, un autre exemplaire de ma carte : à la Forge, il donne des étoiles.', 'vaincu'),
    ami('Et dans quatre ans, c’est mon tour. Promis !', 'vainqueur'),
  ],
};

// ---------- Le but du moment ----------

/** Le but du moment, hors histoire : `court` (une ligne, en haut du monde) et `texte` (ce qu'en dit Darius). {n} : un nombre. */
export const OBJECTIFS_MONTRE = {
  premierCombat: { court: 'Premier combat : Malik, au club', texte: 'Ton premier but : gagner un combat. Malik t’attend au tapis de la Maison du club, au village.' },
  cadeau: { court: 'Colis du jour : Boîte aux lettres', texte: 'Ton colis du jour t’attend, Coach ! Il est dans la Boîte aux lettres, sur la place.' },
  recompense: { court: '{n} récompense(s) au Vestiaire', texte: 'Tu as {n} récompense(s) à ouvrir, Coach ! Elles t’attendent au Coffre du Vestiaire.' },
  noelCombat: { court: 'Tournoi de Noël : ton combat', texte: 'Tu es inscrit au Tournoi de Noël : ton prochain combat t’attend sur l’Île d’événement. Prends le bateau au port.' },
  noelRecompense: { court: 'Tournoi de Noël : ta récompense', texte: 'Le Tournoi de Noël est fini : ta récompense t’attend sur l’Île d’événement.' },
  noelInscription: { court: 'Tournoi de Noël : inscris-toi', texte: 'Les inscriptions au Tournoi de Noël sont ouvertes, sur l’Île d’événement. Des cartes de Noël à gagner !' },
  championnat: { court: 'Championnat : {n} duel(s) à jouer', texte: 'Ton équipe est engagée au Championnat : {n} duel(s) à jouer cette semaine, au Stade de l’Île Compétition.' },
  quete: { court: 'Quête du jour en cours', texte: 'Ta quête du jour : {quete}. Les trois quêtes sont au Tableau des quêtes, sur la place.' },
  route: { court: 'Carrière : Route des Nations', texte: 'Tout est à jour, bravo Coach ! La Route des Nations t’attend : chaque nation battue fait grimper ton équipe.' },
} as const;

/** Le guide de chaque quête de l'histoire, réécrit pour le monde (clé : l'identifiant de l'étape, src/page/histoire.ts). */
export const GUIDES_MONTRE: Record<string, string> = {
  carriere: 'Va à l’entrée de la Route des Nations, au bout du village. Cocoach teste ton équipe, puis la Carrière commence.',
  deck: 'Aux Casiers du Vestiaire, touche une de tes cartes, puis règle les actions qu’elle emportera en combat.',
  entrainement: 'Malik t’attend au tapis de la Maison du club : un duel éclair, l’idéal pour essayer tes prises. Gagne un combat.',
  'quete-jour': 'Le Tableau des quêtes est sur la place : trois quêtes par jour, des pièces et des boosters. Réussis-en une.',
  club: 'Chaque victoire rapporte des médailles. À 10 médailles, le Bureau du club s’ouvre, dans la Maison du club.',
  'nations-1': 'Sur la Route des Nations, chaque nation a 5 adversaires. Le dernier, son champion, joue au niveau fort.',
  recrutement: 'Au Bureau du club, choisis un lutteur de ta collection pour une de tes places.',
  podium: 'Sur l’Île Compétition, inscris-toi à la Salle des tournois. Une défaite ? Le tableau des perdants te repêche.',
  achat: 'À la Boutique du village, le marchand de boosters échange tes pièces contre des sachets de cartes.',
  argent: 'Sur l’Île Compétition, chaque victoire en ligne remplit ta barre de division. Tu joues seul ? Passe cette quête.',
  invitation: 'Resul, le facteur, est sur la place : il porte ton invitation à un ami. Tu joues seul ? Passe cette quête.',
  fusion: 'À l’Enclume de la Forge, réunis des exemplaires d’une même carte et fusionne-les : elle monte d’un niveau.',
  combos: 'En combat, le bouton s’allume en vert quand un combo est possible. David, à l’École, te les apprend.',
  'nations-3': 'Continue sur la Route des Nations : chaque nation battue rapporte des boosters, dont un épique.',
  auto: 'En combat, le bouton « Auto » fait jouer l’ordinateur pour toi (dès le niveau 3). Gagne ainsi sur la Route.',
  tournoi: 'À la Salle des tournois de l’Île Compétition, gagne la finale. Une défaite n’élimine pas tout de suite.',
  enchainement: 'À l’École des lutteurs, le professeur R. t’apprend le format Enchaînement : trois actions préparées d’avance.',
  equipe: 'Il faut un club de niveau 5 et 5 lutteurs sur le Tapis de l’équipe. Puis gagne le tournoi par équipe.',
  fragment: 'À l’Enclume de la Forge, un double d’une nation peut devenir un fragment de sa légendaire.',
  rival: 'Durée infinie : pas de chrono, il faut faire tomber Cocoach. Le professeur R., à l’École, t’explique.',
  fort: 'L’ordinateur fort lit tes habitudes : varie tes actions. Bats un champion de nation, sans le mode auto.',
  'nations-6': 'La moitié du tour du monde ! Les nations suivantes sont plus fortes : fais monter tes meilleures cartes.',
  epique: 'À la Forge, fusionne les exemplaires d’un lutteur que tu aimes jusqu’au niveau Épique.',
  'club-10': 'Le Tableau du club montre tes paliers. Au niveau 10, la saison sportive s’ouvre sur l’Île Compétition.',
  'en-ligne': 'Au Tapis des amis de l’Île Sociale, crée une salle et donne son code à ton ami. Seul ? Passe cette quête.',
  or: 'Gagne des combats en ligne jusqu’à la division Or. Tu peux passer cette quête et la réussir plus tard.',
  champion: 'À la Forge, fusionne une carte jusqu’au sommet : Champion du Monde. Elle débloque toutes ses actions.',
  'nations-9': 'Plus que trois nations après celles-là : les plus fortes. Prépare tes meilleures cartes.',
  invaincu: 'À la Salle des tournois, gagne tous tes combats du tableau principal, finale comprise.',
  'nations-12': 'Douze nations, douze champions. Au bout de la Route : une carte légendaire que tu n’as pas encore.',
  etoile: 'À la Forge, les doubles d’une carte Champion du Monde donnent des étoiles : une action coûte moins cher.',
  'rival-legendaire': 'Chaque fois que tu bats Cocoach, il monte d’un niveau. Bats-le au niveau Légendaire, toi-même.',
  'rival-champion': 'Dernier défi : Cocoach Champion du Monde, avec toutes ses actions. Une légendaire et une surprise au bout.',
};

// ---------- Les missions (guidage « comme Pokémon », Corentin, 12/12/2026 ; règles : missions.ts) ----------

/** Les textes du guidage : la bande du haut, la liste des missions, les secondaires et l'appel de Darius. */
export const MOTS_MISSIONS = {
  onglet: 'Missions',
  principale: 'Mission principale',
  mission: 'Mission',
  plusSuivies: '{n} autres quêtes suivies, dans la Montre',
  ouvrir: 'ouvrir mes missions',
  ranger: 'Ranger la mission (seule l’étoile reste)',
  deranger: 'Afficher la mission',
  secondaires: 'Quêtes secondaires suivies',
  autres: 'Autres quêtes',
  aucune: 'Aucune autre quête pour l’instant : elles arrivent en parlant aux gens de l’archipel.',
  suivre: 'Suivre',
  nePlusSuivre: 'Ne plus suivre',
  plein: 'Tu suis déjà {n} quêtes : retire-en une d’abord.',
  suivie: 'Quête suivie : {titre}.',
  retiree: 'Tu ne suis plus : {titre}.',
  replier: 'Replier les quêtes secondaires',
  deplier: 'Montrer les quêtes secondaires',
  aide: 'L’étoile dorée, c’est ta mission principale : elle fait avancer l’histoire. Les étoiles argentées, ce sont les quêtes secondaires que tu suis (3 au plus) ; elles ne bloquent jamais l’histoire. Au-dessus des têtes : « ! » doré pour la mission principale, « ! » argenté pour une secondaire, « ? » quand il faut revenir voir quelqu’un.',
  appel: 'Appel de Darius',
  appelBravo: 'Mission accomplie, Coach !',
  appelSuite: 'Prochaine mission : {titre}.',
  appelPremier: 'Ta mission, Coach : {titre}.',
  ecouter: 'Écouter Darius',
  plusTard: 'Plus tard',
  pastilles: 'À récupérer',
} as const;

/** Les quêtes secondaires du monde : `titre` (une ligne) et `texte` (ce qu'il faut faire). {mots} remplacés. */
export const SECONDAIRES_MISSIONS = {
  mystereProposee: { titre: 'Quête mystère : {titre}', texte: 'Quelqu’un a une quête mystère pour toi. Va lui parler.' },
  mystereEnCours: { titre: 'Quête mystère : {titre}', texte: '{objectif}.' },
  mystereReussie: { titre: 'Quête mystère : {titre}', texte: 'Réussie ! Retourne voir celui qui te l’a confiée : ta récompense t’attend.' },
  gardien: { titre: 'Le pont de {ile}', texte: '{gardien} garde le pont de {ile}. Bats-le pour passer.' },
  malik: { titre: 'L’entraînement de Malik', texte: 'Malik t’attend au tapis de la Maison du club : encore {n} victoire(s) payée(s) aujourd’hui.' },
  quete: { titre: 'Quête du jour', texte: '{quete}. Les trois quêtes sont au Tableau des quêtes, sur la place.' },
  defi: { titre: 'Défi du jour', texte: '{adversaire} t’attend pour le Défi du jour, près des vestiaires.' },
  maman: { titre: 'L’objet de la Maman de Coco', texte: 'La Maman de Coco cherche un objet aujourd’hui. Va la voir à Grand Fond.' },
  rival: { titre: 'Le Rival', texte: 'Le Rival t’attend {lieu}. Va le défier.' },
  toto: { titre: 'Toto', texte: 'Toto t’attend {lieu}, toujours prêt à combattre.' },
  papa: { titre: 'Le Papa de Coco', texte: 'Le Papa de Coco t’attend {lieu}.' },
  avis: { titre: 'L’avis de recherche', texte: 'Le lutteur de l’avis de recherche a été vu dans l’archipel. Trouve-le et bats-le.' },
  coureur: { titre: 'Le Coureur', texte: 'Le Coureur est passé dans l’archipel. Rattrape-le !' },
  ileLutteurs: { titre: 'L’Île des Lutteurs', texte: 'Cinq lutteurs t’attendent cette semaine, un par jour : bats-les tous (encore {reste}).' },
  lecon: { titre: 'Leçon : {titre}', texte: '{objectif}.' },
  equipement: { titre: '{titre}', texte: '{objectif}' }, // quêtes annexes des équipements (src/moteur/equipements.ts)
} as const;
