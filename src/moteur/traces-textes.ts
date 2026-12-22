// Les textes des missions : les 20 de Saint-Barth (puis celles des USA, de 21 à 31), « Sur les traces de Cocoach » (Corentin, 12/12/2026 ;
// docs/monde-ouvert/histoire-guidee.md, partie 4). Règles : traces.ts. Une réplique : 120 caractères au plus ; un
// dialogue : 7 répliques au plus (vérifié par les tests). `qui` : un élément du monde (son visage), ou « darius ».
// Les cibles : éléments du monde (src/monde/lieux.ts, ile-principale.ts), ou « gardien:<pont> », « rival », « ludo ».
import type { MissionSbh } from './traces';

export const MISSIONS_SBH: readonly MissionSbh[] = [
  { n: 0, acte: 0, titre: 'Le départ', pas: [
    { type: 'faire', tache: { type: 'arrivee' }, cible: 'piste-hall', objectif: 'Prends l’avion pour Saint-Barth, au bout de la piste du Hall.' },
  ] },
  // ----- Acte 1 : l'arrivée -----
  { n: 1, acte: 1, titre: 'Le champion de la place', pas: [
    { type: 'parler', perso: 'quentin', objectif: 'Va voir Quentin, sur la place du village.', dialogue: [
      { qui: 'quentin', texte: 'Te voilà enfin, Coach ! Moi, c’est Quentin, le champion de la place.' },
      { qui: 'quentin', texte: 'Tu cherches Cocoach ? Tout le monde le cherche. Il est parti sans prévenir, il y a des semaines.' },
      { qui: 'quentin', texte: 'Son élève, Malik, s’entraîne toujours au dojo. Lui en sait peut-être plus. Va le voir !' },
    ] },
  ] },
  { n: 2, acte: 1, titre: 'Le premier combat', pas: [
    { type: 'faire', tache: { type: 'victoire' }, cible: 'club-malik', objectif: 'Au dojo, affronte Malik et gagne ton premier combat.' },
    { type: 'parler', perso: 'club-darius', rendre: true, objectif: 'Raconte ta victoire à Darius, au dojo.', dialogue: [
      { qui: 'darius', texte: 'Bravo, Coach ! Malik ne se laisse pas battre facilement.' },
      { qui: 'club-malik', texte: 'Cocoach m’a laissé un mot avant de partir : « Celui qui me bat suivra mes traces. »' },
      { qui: 'darius', texte: 'Un premier indice… Garde ta montre sur toi : je t’écrirai à chaque nouvelle piste.' },
    ] },
  ] },
  { n: 3, acte: 1, titre: 'Ton équipe', pas: [
    { type: 'parler', perso: 'vestiaire-gardien', objectif: 'Va voir Eric, le gardien du Vestiaire.', dialogue: [
      { qui: 'vestiaire-gardien', texte: 'Ici Eric. Cocoach avait un casier ici, le n° 13. Fermé à clé, comme toujours.' },
      { qui: 'vestiaire-gardien', texte: 'Toi aussi, tu as ton casier maintenant. Règle le style de tes lutteurs avant de partir.' },
    ] },
    { type: 'faire', tache: { type: 'ancienne', id: 'deck' }, cible: 'vestiaire-casiers', objectif: 'Règle les actions d’un de tes lutteurs (Collection, puis « Régler les actions »).' },
  ] },
  { n: 4, acte: 1, titre: 'Le premier pont', pas: [
    { type: 'faire', tache: { type: 'pont', id: 'pont-montagne' }, cible: 'gardien:pont-montagne', objectif: 'Bats Tengiz, le gardien du pont de l’Île Montagne.' },
  ] },
  // ----- Acte 2 : les élèves -----
  { n: 5, acte: 2, titre: 'La trace dans la montagne', pas: [
    { type: 'parler', perso: 'montagne-yalouz', objectif: 'Sur l’Île Montagne, va voir Yalouz.', dialogue: [
      { qui: 'montagne-yalouz', texte: 'Cocoach ? Il montait s’entraîner ici chaque matin, avant le lever du soleil.' },
      { qui: 'montagne-yanis', texte: 'La dernière fois, il a caché quelque chose sur les hauteurs. Il riait : « Pour le suivant. »' },
      { qui: 'montagne-yalouz', texte: 'Cherche bien près du sentier. Reviens nous montrer ce que tu trouves !' },
    ] },
    { type: 'faire', tache: { type: 'toucher', id: 'montagne-trace' }, cible: 'montagne-trace', objectif: 'Trouve ce que Cocoach a caché sur l’Île Montagne.', dialogue: [
      { qui: 'darius', texte: 'Un vieux sac de sport… Dedans : une gourde cabossée et une carte de l’archipel, annotée.' },
      { qui: 'darius', texte: 'Un mot est entouré trois fois : « Grand Fond ». C’est ton deuxième indice, Coach.' },
    ] },
    { type: 'parler', perso: 'montagne-yanis', rendre: true, objectif: 'Montre ta trouvaille à Yanis.', dialogue: [
      { qui: 'montagne-yanis', texte: 'Sa gourde ! Il ne s’en séparait jamais. Grand Fond, c’est à l’est de l’île principale.' },
      { qui: 'montagne-yanis', texte: 'Mais d’abord, son club n’a plus d’entraîneur. Darius voudrait te voir au dojo.' },
    ] },
  ] },
  { n: 6, acte: 2, titre: 'Le club sans entraîneur', ouvre: ['club'], pas: [
    { type: 'parler', perso: 'club-darius', objectif: 'Va voir Darius, au dojo.', dialogue: [
      { qui: 'darius', texte: 'Depuis que Cocoach est parti, son club tourne au ralenti. Les lutteurs n’ont plus de coach.' },
      { qui: 'darius', texte: 'Reprends-le. Gagne des combats : à 10 médailles, Mon Club est à toi.' },
    ] },
    { type: 'faire', tache: { type: 'ancienne', id: 'club' }, cible: 'club-bureau', objectif: 'Ouvre Mon Club : gagne des combats jusqu’à 10 médailles.' },
  ] },
  { n: 7, acte: 2, titre: 'Le pont des compétiteurs', ouvre: ['tournois'], pas: [
    { type: 'faire', tache: { type: 'pont', id: 'pont-competition' }, cible: 'gardien:pont-competition', objectif: 'Bats Pedro, le gardien du pont de l’Île Compétition.' },
  ] },
  { n: 8, acte: 2, titre: 'Le premier tournoi', pas: [
    { type: 'parler', perso: 'competition-commentateur', objectif: 'Sur l’Île Compétition, va voir J.M., le commentateur.', dialogue: [
      { qui: 'competition-commentateur', texte: 'Mesdames et messieurs, un nouveau coach dans la salle ! Cocoach a gagné ici dix fois d’affilée.' },
      { qui: 'competition-commentateur', texte: 'Montre-nous ce que tu vaux : un podium, et toute l’île parlera de toi !' },
    ] },
    { type: 'faire', tache: { type: 'ancienne', id: 'podium' }, cible: 'competition-tournois', objectif: 'Finis sur le podium d’un tournoi individuel.' },
  ] },
  { n: 9, acte: 2, titre: 'L’appel de Darius', pas: [
    { type: 'faire', tache: { type: 'visite', monde: 'newyork' }, cible: 'piste-hall', objectif: 'Darius t’attend au Hall : une visite de New York, puis retour.' },
  ] },
  // ----- Acte 3 : le réseau -----
  { n: 10, acte: 3, titre: 'Le pont de la Sociale', pas: [
    { type: 'faire', tache: { type: 'pont', id: 'pont-sociale' }, cible: 'gardien:pont-sociale', objectif: 'Bats les gardiens du pont de l’Île Sociale.' },
  ] },
  { n: 11, acte: 3, titre: 'La ceinture de Cocoach', ouvre: ['fusion'], pas: [
    { type: 'parler', perso: 'forge-forgeron', objectif: 'Va voir Tony, à la Forge.', dialogue: [
      { qui: 'forge-forgeron', texte: 'La ceinture de Cocoach ? C’est moi qui l’ai forgée. Il me l’a rapportée juste avant de partir.' },
      { qui: 'forge-forgeron', texte: 'Derrière la boucle, il a gravé une date et un mot : « famille ». Ton troisième indice, Coach.' },
      { qui: 'forge-forgeron', texte: 'À ton tour de forger : apporte-moi des doubles, on fait ta première fusion.' },
    ] },
    { type: 'faire', tache: { type: 'ancienne', id: 'fusion' }, cible: 'forge-enclume', objectif: 'Fais ta première fusion à la Forge.' },
  ] },
  { n: 12, acte: 3, titre: 'Le pont du Sable', pas: [
    { type: 'faire', tache: { type: 'pont', id: 'pont-sable' }, cible: 'gardien:pont-sable', objectif: 'Bats les gardiens du pont de l’Île du Sable.' },
  ] },
  { n: 13, acte: 3, titre: 'Le tournoi de la plage', pas: [
    { type: 'parler', perso: 'sable-christophe', objectif: 'Sur l’Île du Sable, va voir Christophe, le guide.', dialogue: [
      { qui: 'sable-christophe', texte: 'Cocoach ? Je sais où il a grandi. Mais ce chemin-là, je ne le montre qu’à un champion.' },
      { qui: 'sable-christophe', texte: 'Gagne un tournoi individuel, et je t’y emmène.' },
    ] },
    { type: 'faire', tache: { type: 'ancienne', id: 'tournoi' }, cible: 'competition-tournois', objectif: 'Gagne un tournoi individuel.' },
    { type: 'parler', perso: 'sable-christophe', rendre: true, objectif: 'Retourne voir Christophe, champion !', dialogue: [
      { qui: 'sable-christophe', texte: 'Champion ! Une promesse est une promesse : la maison de Cocoach est à Grand Fond.' },
      { qui: 'sable-christophe', texte: 'À l’est de l’île principale, au bord des rochers noirs. Ses parents y habitent toujours.' },
    ] },
  ] },
  // ----- Acte 4 : la maison -----
  { n: 14, acte: 4, titre: 'La maison de Grand Fond', pas: [
    { type: 'parler', perso: 'maman-coco', objectif: 'À Grand Fond, va voir la Maman de Coco.', dialogue: [
      { qui: 'maman-coco', texte: 'Tu cherches mon fils ? Entre, entre ! Il parlait de toi, tu sais : « le prochain coach ».' },
      { qui: 'maman-coco', texte: 'Son papa a filmé son dernier entraînement, dans le jardin. Va le voir dans la maison.' },
    ] },
    { type: 'parler', perso: 'papa-maison', objectif: 'Dans la maison, regarde la vidéo avec le Papa de Coco.', image: 'video-cocoach', dialogue: [
      { qui: 'papa-maison', texte: 'Regarde : c’est le soir où il est parti. Il s’entraîne seul, comme un fou.' },
      { qui: 'papa-maison', texte: 'Là, au bord du tapis : son vieux carnet de voyage. Il ne l’a jamais ouvert devant nous.' },
      { qui: 'papa-maison', texte: 'Et là, il regarde la caméra. Comme s’il savait que quelqu’un suivrait ses traces.' },
      { qui: 'darius', texte: 'Un carnet de voyage… C’est ton quatrième indice, Coach.' },
    ] },
  ] },
  { n: 15, acte: 4, titre: 'Le quad', pas: [
    { type: 'parler', perso: 'papa-maison', objectif: 'Parle encore au Papa de Coco.', dialogue: [
      { qui: 'papa-maison', texte: 'Dans le garage, il y a son vieux quad. En panne depuis des années.' },
      { qui: 'papa-maison', texte: 'Ludo, le brocanteur, trouve toujours les pièces qu’il faut. Va le voir !' },
    ] },
    { type: 'parler', perso: 'ludo', objectif: 'Trouve Ludo, le brocanteur, à son étal de la semaine.', dialogue: [
      { qui: 'ludo', texte: 'Des pièces de quad ? J’ai tout ce qu’il faut, mon grand. Pour Cocoach, c’est cadeau.' },
      { qui: 'ludo', texte: 'Porte tout ça à Tony, à la Forge. Lui saura le remonter.' },
    ] },
    { type: 'parler', perso: 'forge-forgeron', rendre: true, objectif: 'Apporte les pièces à Tony, à la Forge.', dialogue: [
      { qui: 'forge-forgeron', texte: 'Le quad de Cocoach ! Donne-moi une minute… et voilà, il ronronne comme au premier jour.' },
      { qui: 'forge-forgeron', texte: 'Il est à toi. Avec lui, tu iras deux fois plus vite sur toutes les îles.' },
    ] },
  ] },
  { n: 16, acte: 4, titre: 'Le Rival', ouvre: ['equipe'], pas: [
    { type: 'faire', tache: { type: 'rival' }, cible: 'rival', objectif: 'Enzo Varga te barre la route, sur l’Île Compétition : bats-le.' },
  ] },
  { n: 17, acte: 4, titre: 'Le grand projet', pas: [
    { type: 'parler', perso: 'club-darius', objectif: 'Va voir Darius, au dojo.', dialogue: [
      { qui: 'darius', texte: 'Enzo battu ! Maintenant, le grand projet de Cocoach : un Village olympique, ici, à Saint-Barth.' },
      { qui: 'darius', texte: 'Pour le lancer, il faut une vraie équipe. Gagne un tournoi par équipe, et l’île y croira.' },
    ] },
    { type: 'faire', tache: { type: 'ancienne', id: 'equipe' }, cible: 'competition-tournois', objectif: 'Gagne un tournoi par équipe (Mon Club au niveau 5, 5 lutteurs dans Mon équipe).' },
  ] },
  // ----- Acte 5 : le champion -----
  { n: 18, acte: 5, titre: 'Le cocotier tombé', pas: [
    { type: 'parler', perso: 'quentin', objectif: 'Quentin a une nouvelle : va le voir, sur la place.', dialogue: [
      { qui: 'quentin', texte: 'Coach ! Cette nuit, un cocotier est tombé derrière le Morne de l’est.' },
      { qui: 'quentin', texte: 'Sous ses racines, il y a une porte en métal. Et des traces de pas toutes fraîches…' },
    ] },
    { type: 'faire', tache: { type: 'toucher', id: 'bunker-rocher' }, cible: 'bunker-rocher', objectif: 'Va voir le rocher au cocotier, derrière le Morne de l’est.', dialogue: [
      { qui: 'darius', texte: 'Une trappe blindée, à moitié sous le sable. Et sur la poignée, une serviette de lutte : celle de Cocoach.' },
    ] },
  ] },
  { n: 19, acte: 5, titre: 'L’épreuve de Cocoach', pas: [
    { type: 'parler', perso: 'bunker-coco', objectif: 'Descends dans le bunker : quelqu’un t’attend.', dialogue: [
      { qui: 'bunker-coco', texte: 'Alors c’est toi, le coach qui suit mes traces depuis la place du village ?' },
      { qui: 'bunker-coco', texte: 'Oui, c’est moi, Cocoach. Je me suis caché ici pour préparer quelque chose de grand.' },
      { qui: 'bunker-coco', texte: 'Avant de te le montrer, je dois savoir ce que tu vaux. Sur le tapis, maintenant !' },
    ] },
    { type: 'faire', tache: { type: 'cocoach', grade: 3, ancienne: 'rival-legendaire' }, cible: 'bunker-coco', objectif: 'Bats Cocoach au niveau Légendaire, dans le bunker (en jouant toi-même).' },
  ] },
  { n: 20, acte: 5, titre: 'Le champion de Saint-Barth', pas: [
    { type: 'parler', perso: 'bunker-coco', rendre: true, objectif: 'Retourne voir Cocoach, au bunker.', dialogue: [
      { qui: 'bunker-coco', texte: 'Pas mal du tout, Coach. Tu as tenu. Mais un champion, c’est autre chose.' },
      { qui: 'bunker-coco', texte: 'Le vrai combat : moi, au niveau Champion du Monde. Celui qui gagne est le champion de Saint-Barth.' },
    ] },
    { type: 'faire', tache: { type: 'cocoach', grade: 4, ancienne: 'rival-champion' }, cible: 'bunker-coco', objectif: 'Le combat de champion : bats Cocoach Champion du Monde, au bunker.' },
    // La fin de Saint-Barth, c'est le champion ET l'Île des Lutteurs (Corentin, 22/12/2026, D2 « Les deux ») : déjà faite
    // avant (une semaine complète), cette étape passe toute seule ; sinon, elle attend avant le carnet de Cocoach.
    // « ileLutteurs » : mot-clé résolu par la page (le premier lutteur de la semaine pas encore battu, comme la quête de l'île).
    { type: 'faire', tache: { type: 'ile' }, cible: 'ileLutteurs', objectif: 'Dernière épreuve : bats les cinq lutteurs de l’Île des Lutteurs dans la même semaine.' },
    { type: 'parler', perso: 'bunker-coco', rendre: true, image: 'carnet-watw', objectif: 'Va voir Cocoach : il a quelque chose pour toi.', dialogue: [
      { qui: 'bunker-coco', texte: 'Tu m’as battu. Tu es le champion de Saint-Barth, Coach.' },
      { qui: 'bunker-coco', texte: 'Tiens : mon vieux carnet de voyage. Wrestling Around The World, 2014. Toutes les luttes du monde sont dedans.' },
      { qui: 'bunker-coco', texte: 'Refais ce voyage, page après page, tampon après tampon. Chaque champion te donnera sa page.' },
      { qui: 'bunker-coco', texte: 'Et au bout du voyage, il y a Rio. C’est là que se jouera le Mondial.' },
      { qui: 'darius', texte: 'Coach, ton ticket pour les USA t’attend au Hall. New York, c’est la prochaine page !' },
      { qui: 'bunker-coco', texte: 'Wrestling family, Coach. On se reverra sur la route.' },
    ] },
  ] },
  // ===== Les USA : « Le rêve américain » (Corentin, 13/12/2026 ; histoire-guidee.md, parties 5 et 6 : le déroulé
  // d'une grande destination, comme une arène Pokémon). New York, la lutte universitaire. =====
  // ----- Acte 6 : New York -----
  { n: 21, acte: 6, titre: 'Le vol pour New York', pas: [
    { type: 'faire', tache: { type: 'lieu', lieu: 'newyork' }, cible: 'piste-hall', objectif: 'Ton ticket est prêt : prends l’avion pour New York, au bout de la piste du Hall.' },
  ] },
  { n: 22, acte: 6, titre: 'La lettre de Resul', pas: [
    { type: 'parler', perso: 'facteur', objectif: 'Resul t’attend à Times Square avec une lettre.', dialogue: [
      { qui: 'facteur', texte: 'Bienvenue à New York, Coach ! J’ai une lettre pour toi. De Darius.' },
      { qui: 'darius', texte: 'Ici, la lutte se vit à l’université : des salles pleines, et des combats qui se gagnent au sol.' },
      { qui: 'darius', texte: 'En mars 2015, WATW est passé par ici : New York, l’Ohio, les finales NCAA. Refais ce chemin.' },
      { qui: 'facteur', texte: 'JARVIS est juste à côté. Il connaît la ville par cœur !' },
    ] },
    { type: 'parler', perso: 'jarvis', objectif: 'Va voir JARVIS, à Times Square.', dialogue: [
      { qui: 'jarvis', texte: 'Manhattan est grand, Coach. Le métro t’emmène d’un quartier à l’autre en un instant.' },
      { qui: 'jarvis', texte: 'Au centre, la Tour des Champions universitaires. Tout lutteur américain rêve d’en atteindre le sommet.' },
      { qui: 'jarvis', texte: 'Awa, une étudiante, lutte pour l’équipe du campus, au nord de Times Square. Elle te fera visiter.' },
    ] },
  ] },
  { n: 23, acte: 6, titre: 'Manhattan', pas: [
    { type: 'parler', perso: 'ny-etudiante', objectif: 'Va voir l’étudiante, au nord de Times Square.', dialogue: [
      { qui: 'ny-etudiante', texte: 'Tu es le coach venu des îles ? Moi, je lutte pour l’équipe de mon université. Je te fais visiter !' },
      { qui: 'ny-etudiante', texte: 'Ici, tout le monde prend le métro. Descends à la station Midtown : c’est le cœur de la ville.' },
    ] },
    { type: 'faire', tache: { type: 'lieu', lieu: 'gare-midtown' }, cible: 'metro-midtown', objectif: 'Descends dans le métro, à la station Midtown.' },
  ] },
  // ----- Acte 7 : les épreuves -----
  { n: 24, acte: 7, titre: 'Le maître du sol', pas: [
    { type: 'parler', perso: 'tour-coach', objectif: 'Entre dans la Tour des Champions : l’entraîneur universitaire t’attend.', dialogue: [
      { qui: 'tour-coach', texte: 'Bienvenue dans la Tour, Coach. Ici, on lutte à l’américaine : celui qui contrôle au sol gagne.' },
      { qui: 'tour-coach', texte: 'Un lutteur universitaire ne lâche jamais. Monte deux étages, et je te dirai si tu as l’étoffe.' },
    ] },
    { type: 'faire', tache: { type: 'tour', etage: 3 }, cible: 'tour-etages', objectif: 'Monte deux étages de la Tour des Champions (épreuve des étages).' },
    { type: 'parler', perso: 'tour-coach', rendre: true, objectif: 'Retourne voir l’entraîneur, dans le hall de la Tour.', dialogue: [
      { qui: 'tour-coach', texte: 'Pas mal ! Tu tiens au sol. Maintenant, va gagner le respect des quartiers.' },
      { qui: 'tour-coach', texte: 'Trois champions comptent à Manhattan : Harlem, Midtown et Wall Street. Bats-les tous les trois.' },
    ] },
  ] },
  { n: 25, acte: 7, titre: 'Le champion de Harlem', pas: [
    { type: 'faire', tache: { type: 'arene', id: 'tyrell-banks' }, cible: 'tyrell-banks', objectif: 'Bats Tyrell Banks, devant son arène de Harlem (métro : station Harlem).' },
  ] },
  { n: 26, acte: 7, titre: 'Le champion de Midtown', pas: [
    { type: 'faire', tache: { type: 'arene', id: 'jake-morrow' }, cible: 'jake-morrow', objectif: 'Bats Jake Morrow, devant son arène de Midtown.' },
  ] },
  { n: 27, acte: 7, titre: 'Le champion de Wall Street', pas: [
    { type: 'faire', tache: { type: 'arene', id: 'victor-stern' }, cible: 'victor-stern', objectif: 'Bats Victor Stern, devant son arène de Wall Street, tout au sud.' },
  ] },
  // ----- Acte 8 : le champion universitaire -----
  { n: 28, acte: 8, titre: 'Le Rival à New York', pas: [
    { type: 'parler', perso: 'ny-rival', objectif: 'Enzo Varga t’attend à Times Square.', dialogue: [
      { qui: 'ny-rival', texte: 'Tu croyais m’avoir semé à Saint-Barth ? Moi aussi, j’ai pris l’avion, Coach.' },
      { qui: 'ny-rival', texte: 'Le sommet de la Tour, c’est pour moi. Avant d’y monter, il faudra me battre.' },
    ] },
    { type: 'faire', tache: { type: 'duel', id: 'enzo-ny', carte: 'classique-axel', grade: 3, niveau: 'fort' }, cible: 'ny-rival', objectif: 'Bats Enzo Varga, à Times Square.' },
  ] },
  { n: 29, acte: 8, titre: 'Cocoach te teste', pas: [
    { type: 'parler', perso: 'ny-cocoach', objectif: 'Quelqu’un t’attend dans Central Park.', dialogue: [
      { qui: 'ny-cocoach', texte: 'Je t’avais dit qu’on se reverrait sur la route, Coach !' },
      { qui: 'ny-cocoach', texte: 'Tu as le respect des quartiers. Mais le champion de la Tour ne fait pas de cadeaux.' },
      { qui: 'ny-cocoach', texte: 'Montre-moi que tu es prêt : un combat, ici, dans le parc.' },
    ] },
    { type: 'faire', tache: { type: 'duel', id: 'cocoach-ny', carte: 'cocoach-rival', grade: 4, niveau: 'fort' }, cible: 'ny-cocoach', objectif: 'Bats Cocoach, dans Central Park.' },
    { type: 'parler', perso: 'ny-cocoach', rendre: true, objectif: 'Retourne voir Cocoach, dans Central Park.', dialogue: [
      { qui: 'ny-cocoach', texte: 'Tu es prêt. Brody Callahan, le champion universitaire, t’attend dans la Tour. Va !' },
    ] },
  ] },
  { n: 30, acte: 8, titre: 'Le champion universitaire', pas: [
    { type: 'parler', perso: 'tour-champion', objectif: 'Brody Callahan t’attend dans le hall de la Tour.', dialogue: [
      { qui: 'tour-champion', texte: 'Brody Callahan, champion universitaire. Tu viens des îles ? Voyons ce que vaut ta lutte.' },
      { qui: 'tour-champion', texte: 'Ici, on ne gagne pas aux points par chance. On gagne en tenant l’adversaire au sol.' },
    ] },
    { type: 'faire', tache: { type: 'duel', id: 'brody-callahan', carte: 'champion-usa', grade: 1, niveau: 'fort' }, cible: 'tour-champion', objectif: 'Le combat de champion : bats Brody Callahan, dans la Tour.' },
  ] },
  { n: 31, acte: 8, titre: 'Le champion des USA', pas: [
    { type: 'parler', perso: 'tour-champion', rendre: true, image: 'carnet-watw', objectif: 'Va voir Brody Callahan : il a quelque chose pour toi.', dialogue: [
      { qui: 'tour-champion', texte: 'Tu m’as battu à la régulière. Respect, Coach.' },
      { qui: 'tour-champion', texte: 'Le tampon des USA est à toi. Et cette page de ton carnet, signée de ma main.' },
      { qui: 'ny-cocoach', texte: 'Deux pages, Coach. Le voyage ne fait que commencer. Wrestling family !' },
      { qui: 'darius', texte: 'Champion des USA ! Prochaine page : la France, là où WATW a commencé. Le vol arrive bientôt.' },
    ] },
  ] },
];
