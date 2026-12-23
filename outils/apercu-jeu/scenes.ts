// Les scènes d'essai de l'aperçu (Corentin, 08/12/2026) : des points de sauvegarde qui amènent tout droit à un lieu ou
// à une situation du monde ouvert, pour vérifier une chose précise sans refaire tout le chemin.
// Aperçu seulement : ce fichier n'est pas dans le jeu. Il ne touche que la partie fictive de l'aperçu.
// - Une adresse par scène : « #scene=<id> » (le robot d'essai et la liste ci-dessous s'en servent).
// - La liste : « #scenes », ou Menus → « Scènes d'essai ».
// Ajouter une scène : une ligne dans SCENES (un lieu, l'élément devant lequel arriver, et le réglage de la partie).
import { REGLES, carteAvis, semaineDe, aventureOuverte, commentateurVide, embarquer, estCarteCoach, experiencePourAtteindre, personneDe, fantomeDuJour, gardiensDuPont, ileVide, lundiDe } from '../../src/moteur';
import { ID_PERSONNAGE, actionsAuto, communesIllustrees, etatPersonnage } from '../../src/page/personnage';
import { habillageClassique, serieDe } from '../../src/page/series';
import { jourDe } from '../../src/page/club';
import { carnetVide, noterFin, pagesAlbum, tracesVides } from '../../src/moteur';
import { LIEUX } from '../../src/monde/lieux';
import { possede, type Collection } from '../../src/page/collection';
import { placesEquipe } from '../../src/page/mon-equipe';

export interface Scene {
  id: string;
  nom: string;
  detail: string;
  lieu?: string; // le lieu où arriver (rien : le départ habituel)
  objet?: string; // l'élément devant lequel arriver (rien : l'entrée du lieu)
  depuis?: string; // la grande carte d'où le joueur est entré dans ce lieu (New York)
  ou?: { x: number; z: number }; // un point précis du lieu où arriver (une grande carte sans élément à cet endroit)
  regler?: (c: Collection) => void; // le réglage de la partie fictive
  apres?: 'booster'; // une fois dans le monde : ouvrir un booster d'essai
  neuf?: boolean; // repartir d'une partie fictive toute neuve
  sansFin?: boolean; // l'aventure de Saint-Barth n'est pas finie (les autres scènes : finie, New York est ouvert)
}

const ouvrir = (c: Collection, ...ponts: string[]) => { c.ponts = { ...(c.ponts ?? {}), ...Object.fromEntries(ponts.map((p) => [p, gardiensDuPont(p).length])) }; };
const fermer = (c: Collection, pont: string) => { c.ponts = { ...(c.ponts ?? {}), [pont]: 0 }; };
const cartes = (c: Collection) => Object.keys(c.exemplaires).filter((id) => possede(c, id) && !id.startsWith('personnage') && id !== c.equipe?.coach);
const ile = (id: string, nom: string, pont: string): Scene => ({ id, nom, detail: 'Le pont est ouvert, on arrive à l’entrée de l’île.', lieu: id, regler: (c) => ouvrir(c, pont) });
const fantome = (pont: string, perso: string, nom: string): Scene => ({ id: perso, nom: `Devant ${nom}`, detail: 'Le gardien n’est pas encore battu : son défi s’affiche.', lieu: pont, objet: perso, regler: (c) => fermer(c, pont) });

// Mon lutteur (10/12/2026) : la partie fictive reçoit sa carte Personnage, au niveau voulu. `points` : placés sur
// Force, Récupération, Endurance. `annonce` : le dernier niveau déjà annoncé. `coach` : c'est lui le coach du sac
// (sinon une autre carte, comme sur la maquette). Un lutteur de l'équipe porte un skin (le style Noël posé).
function monLutteur(c: Collection, niveau: number, xp: number, points: [number, number, number], annonce: number, coach: boolean) {
  const source = communesIllustrees()[0];
  c.coach ||= 'Testeur';
  c.personnage ??= etatPersonnage(source.id, source.nation, actionsAuto(source.id));
  c.exemplaires[ID_PERSONNAGE] = Math.max(1, c.exemplaires[ID_PERSONNAGE] ?? 0);
  c.ponts = {}; // aucune île finie : le niveau ne vient que de l'expérience réglée ici
  c.monLutteur = { xp: experiencePourAtteindre(niveau) + xp, points: { force: points[0], recuperation: points[1], endurance: points[2] }, annonce };
  const equipe = (c.equipe?.lutteurs ?? []).filter((id) => id !== ID_PERSONNAGE);
  const autre = cartes(c).find((id) => !equipe.includes(id)) ?? null;
  c.equipe = { lutteurs: equipe, coach: coach ? ID_PERSONNAGE : autre };
  const skin = equipe.find((id) => serieDe(id) !== 'noel' && !habillageClassique(id) && serieDe(id) !== 'marques' && serieDe(id) !== 'beach');
  if (skin) c.stylesSerie = { ...c.stylesSerie, poses: { ...c.stylesSerie.poses, [skin]: 'noel' } };
}

// L'équipe du monde (cartes à niveaux, 10/12/2026) : Mon lutteur, un Coach (une carte Coach donnée à la partie
// fictive, ou Darius) et des Lutteurs à des niveaux variés, dont un à son plafond.
function equipeDuMonde(c: Collection, coach: boolean) {
  monLutteur(c, 12, 140, [8, 6, 6], 12, true);
  const CARTE_COACH = 'classique-tony';
  if (coach) c.exemplaires[CARTE_COACH] = Math.max(1, c.exemplaires[CARTE_COACH] ?? 0);
  const lutteurs = cartes(c).filter((id) => !estCarteCoach(id)).slice(0, placesEquipe(c));
  const niveaux = [10, 7, 4, 2, 1];
  c.equipeMonde = { coach: coach ? CARTE_COACH : null, lutteurs, vu: true,
    xp: { ...Object.fromEntries(lutteurs.map((id, i) => [personneDe(id), experiencePourAtteindre(niveaux[i] ?? 1) + 35 * i])), [coach ? personneDe(CARTE_COACH) : REGLES.cartesNiveaux.darius.id]: experiencePourAtteindre(coach ? 12 : 10) + 60 } };
}

// New York : le joueur y arrive après l'archipel, sa montre déjà reçue et la scène d'arrivée de Darius déjà vue.
const montreDejaRecue = (c: Collection): void => { const jour = jourDe(); c.montre = { recue: jour, messages: [], partis: { accueil: jour } }; };
// Une partie lancée pour le guidage : montre reçue, 5 victoires, l'histoire à « Ton style » (étape 1). `vue` : la scène
// de l'étape est déjà vue (sinon Darius appelle pour l'annoncer).
const guidage = (c: Collection, vue: boolean): void => {
  const jour = jourDe();
  c.montre = { recue: jour, messages: [], partis: { accueil: jour, premiereVictoire: jour, 'histoire@h0': jour, 'histoire@hfin': jour, 'histoire@s0': jour, ...(vue ? { 'histoire@h1': jour } : {}) } };
  c.victoires = Math.max(5, c.victoires ?? 0);
  c.histoire = { ...c.histoire, etape: 1 };
  c.scenesVues = [...new Set([...(c.scenesVues ?? []).filter((k) => k !== 'h1'), 'h0', 'hfin', 's0', ...(vue ? ['h1'] : [])])];
  delete c.missions;
  // Les missions de Saint-Barth (12/12/2026) : à Quentin (mission 1) ; sans `vue`, le départ vient de finir et Darius appelle.
  c.traces = { ...tracesVides(), mission: vue ? 1 : 0, converti: true };
};
// Une partie arrivée à la mission `n` de Saint-Barth (pas `pas`), ponts ouverts jusque-là, montre reçue.
const traces = (n: number, pas = 0) => (c: Collection): void => {
  guidage(c, true);
  c.traces = { ...tracesVides(), mission: n, pas, converti: true };
  c.ponts = {};
  for (const [pont, m] of [['pont-montagne', 4], ['pont-competition', 7], ['pont-sociale', 10], ['pont-sable', 12]] as const) if (n > m) ouvrir(c, pont);
};

// Les mondes qui s'ouvrent l'un après l'autre (src/moteur/mondes.ts). `pagesCompletes` : n pages de l'Album de
// l'archipel remplies (le mi-parcours de Saint-Barth : 2) ; `saintBarthFini` : l'aventure finie, New York ouvert.
const pagesCompletes = (c: Collection, n: number): void => {
  const e = c.carnet ?? carnetVide();
  for (const p of pagesAlbum().filter((x) => x.lieu !== 'ile' && x.lieu !== 'evenement').slice(0, n)) {
    for (const id of p.lutteurs) e.fiches[id] = { d: 0, c: 1, v: 1 };
    e.persos = [...new Set([...e.persos, ...p.persos.map((x) => x.ids[0])])];
    e.trouvailles = [...new Set([...e.trouvailles, ...p.trouvailles])];
  }
  c.carnet = e;
};
const saintBarthFini = (c: Collection): void => { c.mondes = noterFin(c.mondes, 'sbh', jourDe()).etat; };

export const SCENES: Scene[] = [
  // Le guidage « comme Pokémon » (12/12/2026) : une partie lancée (5 victoires, quête « Ton style » de l'histoire), la montre
  // déjà reçue. `guidage` : rien à annoncer ; `guidage-appel` : la mission précédente vient de finir, Darius appelle.
  { id: 'guidage', nom: 'Guidage · mission principale et quêtes suivies', detail: 'L’étoile dorée en haut, les quêtes secondaires suivies dessous (repliables), les pastilles, les signes « ! » au-dessus des têtes.', lieu: 'ile',
    regler: (c) => guidage(c, true) },
  // « Sur les traces de Cocoach » (12/12/2026) : les missions de Saint-Barth qui ont un élément nouveau dans le monde.
  { id: 'traces-sac', nom: 'Missions · le sac de Cocoach (mission 5)', detail: 'Sur l’Île Montagne, près du sentier du Sommet : le vieux sac de sport, à toucher (une scène, puis le « ? » sur Yanis).', lieu: 'montagne', objet: 'montagne-trace',
    regler: traces(5, 1) },
  { id: 'traces-video', nom: 'Missions · la vidéo de Cocoach (mission 14)', detail: 'Dans la maison de Grand Fond : le Papa de Coco montre la vidéo du dernier entraînement (image provisoire).', lieu: 'corentin', objet: 'papa-maison',
    regler: traces(14, 1) },
  { id: 'traces-bunker', nom: 'Missions · l’épreuve de Cocoach (mission 19)', detail: 'Le bunker ouvert : Cocoach se présente (dialogue), puis propose le combat sur le Tapis Libre (« Combattre Cocoach »).', lieu: 'bunker', objet: 'bunker-coco',
    regler: traces(19) },
  { id: 'traces-champion', nom: 'Missions · le champion de Saint-Barth (mission 20)', detail: 'Le combat de champion gagné : Cocoach confie son carnet WATW (image provisoire), Darius appelle pour le ticket des USA.', lieu: 'bunker', objet: 'bunker-coco',
    // D2 (22/12/2026) : l'Île des Lutteurs déjà faite (une semaine complète), la « Dernière épreuve » passe toute seule.
    regler: (c) => { traces(20, 2)(c); c.traces = { ...c.traces!, faits: ['cocoach:3', 'cocoach:4', 'ile-lutteurs'] }; } },
  { id: 'traces-fin', nom: 'Missions · Saint-Barth fini (le carnet et le tampon)', detail: 'Saint-Barth gagné : dans le Sac, le tampon SBH porte l’étoile « Champion » et le Carnet de voyage WATW a sa page Saint-Barth.', lieu: 'ile',
    regler: (c) => { traces(20)(c); c.traces = { ...c.traces!, mission: 21, faits: ['cocoach:3', 'cocoach:4', 'sommet-recu'] }; saintBarthFini(c); c.hall = { vu: true, annoncesLues: [], ...c.hall, tampons: { ...c.hall?.tampons, sbh: jourDe() } }; } },
  // Les USA (missions 21 à 31) : l'arrivée, la tour, un duel, le champion universitaire, la fin.
  { id: 'usa-resul', nom: 'USA · la lettre de Resul (mission 22)', detail: 'Times Square : Resul apporte la lettre de Darius (lutte universitaire, WATW en 2015), puis JARVIS présente la ville.', lieu: 'newyork', objet: 'facteur',
    regler: (c) => { traces(22)(c); saintBarthFini(c); } },
  { id: 'usa-tour', nom: 'USA · le maître du sol (mission 24)', detail: 'Dans le hall de la Tour des Champions : Dan Mercer, l’entraîneur universitaire, demande de monter deux étages.', lieu: 'tour', objet: 'tour-coach',
    regler: (c) => { traces(24)(c); saintBarthFini(c); } },
  { id: 'usa-rival', nom: 'USA · Enzo à New York (mission 28)', detail: 'Times Square : Enzo Varga barre la route de la Tour (« Combattre »).', lieu: 'newyork', objet: 'ny-rival',
    regler: (c) => { traces(28, 1)(c); saintBarthFini(c); } },
  { id: 'usa-arene', nom: 'USA · Tyrell Banks à Harlem (mission 25)', detail: 'Devant l’arène de Harlem : le champion propose le combat sur le Tapis Libre, en Folkstyle (« Le défier »).', lieu: 'newyork', objet: 'tyrell-banks',
    regler: (c) => { monLutteur(c, 12, 140, [8, 6, 6], 16, false); traces(25)(c); saintBarthFini(c); } }, // avec « Mon lutteur » (niveau 16, déjà annoncé) : l'expérience se montre au retour
  { id: 'usa-cocoach', nom: 'USA · Cocoach dans Central Park (mission 29)', detail: 'Cocoach teste le joueur sur le Tapis Libre, en Folkstyle (« Combattre ») ; un autre coach se tient au bord.', lieu: 'newyork', objet: 'ny-cocoach',
    regler: (c) => { traces(29, 1)(c); saintBarthFini(c); } },
  { id: 'usa-brody', nom: 'USA · Brody Callahan (mission 30)', detail: 'Dans le hall de la Tour : le combat de champion sur le Tapis Libre, en Folkstyle (« Combattre »).', lieu: 'tour', objet: 'tour-champion',
    regler: (c) => { traces(30, 1)(c); saintBarthFini(c); } },
  { id: 'usa-champion', nom: 'USA · le champion des USA (mission 31)', detail: 'Brody Callahan battu : la page du carnet et le tampon des USA (image provisoire), Darius annonce la France.', lieu: 'tour', objet: 'tour-champion',
    regler: (c) => { traces(31)(c); saintBarthFini(c); c.traces = { ...c.traces!, faits: ['sommet-recu', 'duel:brody-callahan'] }; } },
  { id: 'traces-quad', nom: 'Missions · le quad (mission 16)', detail: 'Le quad de Cocoach réparé : le bouton « Quad » en bas à droite, sur l’île principale. Enzo attend sur l’Île Compétition.', lieu: 'ile',
    regler: traces(16) },
  { id: 'guidage-appel', nom: 'Guidage · l’appel de Darius', detail: 'Une mission vient de finir : la montre vibre, la fenêtre « Appel de Darius » s’ouvre seule, avec « Y aller ».', lieu: 'ile',
    regler: (c) => guidage(c, false) },
  { id: 'monde-appel', nom: 'Mondes · Darius appelle (mi-parcours de Saint-Barth)', detail: 'Deux pages de l’album complètes : la montre sonne, Darius explique comment le rejoindre. Au Hall, le guichet USA est ouvert.', lieu: 'ile',
    regler: (c) => { montreDejaRecue(c); c.victoires = Math.max(3, c.victoires ?? 0); delete c.mondes; pagesCompletes(c, 2); }, sansFin: true },
  { id: 'monde-visite', nom: 'Mondes · la visite guidée de New York', detail: 'On arrive à l’héliport : Darius fait le tour (Times Square, Central Park, la Tour), puis ramène au Hall. Le guichet se referme.', lieu: 'newyork',
    regler: (c) => { montreDejaRecue(c); delete c.mondes; pagesCompletes(c, 2); }, sansFin: true },
  { id: 'monde-attente', nom: 'Mondes · le Hall après la visite', detail: 'La visite est faite, Saint-Barth n’est pas fini : le guichet USA est refermé, JARVIS dit quoi faire.',
    regler: (c) => { delete c.mondes; pagesCompletes(c, 2); c.mondes = { visites: { usa: jourDe() }, finis: {} }; }, sansFin: true },
  { id: 'equipe-monde', nom: 'Équipe du monde · un Coach et des niveaux', detail: 'Ouvre le Sac : Sensei Tony au bord du tapis, les Lutteurs avec leur niveau et leur barre d’expérience.',
    regler: (c) => equipeDuMonde(c, true) },
  { id: 'equipe-monde-darius', nom: 'Équipe du monde · Darius tient la place', detail: 'Ouvre le Sac : sans carte Coach, Darius est le coach (niveau 10, +1 % de Force).',
    regler: (c) => equipeDuMonde(c, false) },
  { id: 'equipe-monde-rangement', nom: 'Équipe du monde · le rangement doux', detail: 'En arrivant : la fenêtre qui explique comment l’équipe a été rangée, une seule fois.',
    regler: (c) => { monLutteur(c, 12, 140, [8, 6, 6], 12, true); delete c.equipeMonde; } },
  { id: 'equipe-monde-gardien', nom: 'Équipe du monde · devant Tengiz', detail: 'Choisis un Lutteur de l’équipe : à la fin du combat, l’expérience de chacun s’affiche.', lieu: 'pont-montagne', objet: 'fantome-tengiz',
    regler: (c) => { equipeDuMonde(c, true); fermer(c, 'pont-montagne'); } },
  { id: 'equipe-monde-tapis', nom: 'Équipe du monde · le tapis « Mon équipe »', detail: 'Maison du club, devant le tapis : « Voir mon équipe » ouvre l’équipe du monde.', lieu: 'club', objet: 'club-tapis',
    regler: (c) => equipeDuMonde(c, true) },
  { id: 'avis-recherche', nom: 'Avis de recherche · devant le lutteur recherché', detail: 'Il se cache sur l’Île principale : le combat se joue avec les niveaux du monde et donne l’expérience.', lieu: 'ile', objet: 'avis-ile',
    regler: (c) => { equipeDuMonde(c, true); const semaine = semaineDe(jourDe()); c.avis = { semaine, carte: carteAvis(semaine), ile: 'ile', informateurs: [], indices: [], trouve: true, joue: '', battu: false }; } },
  { id: 'mon-lutteur', nom: 'Mon lutteur · niveau 12, 2 points à placer', detail: 'Ouvre le Sac : le bloc Mon lutteur, la pastille de skin, la fenêtre des points.',
    regler: (c) => monLutteur(c, 12, 140, [8, 6, 6], 12, false) },
  { id: 'mon-lutteur-niveau', nom: 'Mon lutteur · niveau 13 à annoncer', detail: 'En arrivant : la fenêtre « Niveau 13 ! » et ses 2 points à placer.',
    regler: (c) => monLutteur(c, 13, 0, [8, 8, 6], 12, false) },
  { id: 'mon-lutteur-gardien', nom: 'Mon lutteur · devant Tengiz', detail: 'Mon lutteur est le coach du sac : il combat le gardien avec les chiffres de son niveau, et gagne de l’expérience.', lieu: 'pont-montagne', objet: 'fantome-tengiz',
    regler: (c) => monLutteur(c, 12, 195, [8, 8, 6], 12, true) },
  { id: 'mon-lutteur-max', nom: 'Mon lutteur · niveau maximum', detail: 'Niveau 30, tous les points placés.',
    regler: (c) => monLutteur(c, REGLES.monLutteur.niveauMax, 0, [16, 24, 18], REGLES.monLutteur.niveauMax, false) },
  { id: 'depart', nom: 'Île principale · le départ', detail: 'Le point de départ habituel.' },
  { id: 'port', nom: 'Île principale · le Port', detail: 'Devant le quai de la navette (Carte et Calendrier).', lieu: 'ile', objet: 'port-navette' },
  { id: 'club', nom: 'Maison du club · le dojo', detail: 'À l’intérieur du club.', lieu: 'club' },
  { id: 'boutique', nom: 'Boutique', detail: 'À l’intérieur : boosters, objets, pièces, transferts, forains.', lieu: 'boutique' },
  { id: 'forge', nom: 'Forge', detail: 'À l’intérieur : l’enclume et le forgeron.', lieu: 'forge' },
  { id: 'vestiaire', nom: 'Vestiaire', detail: 'À l’intérieur : casiers, Coffre des récompenses, gardien.', lieu: 'vestiaire' },
  { id: 'ecole', nom: 'École des lutteurs', detail: 'À l’intérieur : les quatre professeurs.', lieu: 'ecole' },
  { id: 'lutteur', nom: 'Maison du lutteur', detail: 'À l’intérieur : miroir, bureau, carnet, journal.', lieu: 'lutteur' },
  { id: 'malik', nom: 'Devant Malik (entraînement)', detail: 'Coach ou équipe avant le combat.', lieu: 'club', objet: 'club-malik' },
  { id: 'darius', nom: 'Devant Darius (le dojo)', detail: 'Le guide dans son modèle 3D (audit premium 3C).', lieu: 'club', objet: 'club-darius' },
  { id: 'malik-lutteur', nom: 'Devant Malik, avec Mon lutteur', detail: 'Le joueur a créé son lutteur : la double jambe sur Malik lance le combat tout de suite.', lieu: 'club', objet: 'club-malik',
    regler: (c) => monLutteur(c, 3, 0, [2, 1, 1], 3, false) },
  { id: 'arbitre-lecons', nom: 'Devant l’arbitre de l’entraînement', detail: 'Les leçons du règlement.', lieu: 'club', objet: 'club-arbitre' },
  { id: 'arbitre-question', nom: 'Devant l’arbitre des tournois', detail: 'La question du jour (pas encore répondue).', lieu: 'competition', objet: 'competition-arbitre',
    regler: (c) => { ouvrir(c, 'pont-competition'); delete c.arbitre; } },
  { id: 'nexus', nom: 'Nexus WBC · la place des stands (porte Online du Hall)', detail: 'Style Minuit Doré : sol noir quadrillé d’or, soleil rayé, quatre stands (le Cercle de Poussière en « Bientôt ») et la porte du Hall.', lieu: 'nexus', regler: montreDejaRecue },
  { id: 'newyork', nom: 'New York · l’héliport de Battery Park (carte USA)', detail: 'L’arrivée : l’hélicoptère et la borne du Hall WBC. Manhattan en volumes simples, Broadway, la trottinette (bouton en bas à droite).', lieu: 'newyork', regler: montreDejaRecue },
  { id: 'newyork-tour', nom: 'New York · devant la Tour des Champions universitaires', detail: 'À Midtown, devant le porche rouge : on entre dans le hall de la tour.', lieu: 'newyork', ou: { x: -31.5, z: 52.5 }, regler: montreDejaRecue },
  { id: 'tour', nom: 'Tour des Champions · le hall (partie neuve)', detail: 'Les quatre épreuves : le tableau, les 30 étages, sans filet, la grande montée (250 étages). On ressort à New York.', lieu: 'tour', depuis: 'newyork',
    regler: (c) => { montreDejaRecue(c); delete c.tour; } },
  { id: 'tour-avance', nom: 'Tour des Champions · étage 9, tableau en demi-finale, sans filet en cours', detail: 'Étage 9 (un champion à l’étage 10), tableau au 4e tour, montée sans filet à l’étage 4 avec 60 % d’Endurance, record 6.', lieu: 'tour', depuis: 'newyork',
    regler: (c) => { montreDejaRecue(c); c.tour = { etage: 9, sommet: false, tableau: { rang: 3, graine: 42 }, titres: 1, filet: { etage: 4, endurance: 0.6, graine: 7 }, record: 6 }; } },
  { id: 'tour-montee', nom: 'Tour des Champions · la grande montée, étage 200', detail: 'Devant le registre : étage 200, 9 victoires et 2 défaites (la 10e victoire ouvre le défi du maître de l’étage 230).', lieu: 'tour', depuis: 'newyork', objet: 'tour-montee',
    regler: (c) => { montreDejaRecue(c); c.tour = { etage: 9, sommet: false, tableau: null, titres: 1, filet: null, record: 6, montee: { etage: 200, classe: true, v: 9, d: 2, maitre: 0, chambre: true, n: 31, vu: new Date().toISOString().slice(0, 10) } }; } },
  { id: 'tour-chambre', nom: 'Tour des Champions · ma chambre de l’étage 100', detail: 'La pièce gagnée à l’étage 100 de la grande montée : le lit, la fenêtre, le carnet. On en ressort dans le hall.', lieu: 'tour-chambre',
    regler: (c) => { montreDejaRecue(c); c.tour = { etage: 9, sommet: false, tableau: null, titres: 1, filet: null, record: 6, montee: { etage: 120, classe: true, v: 0, d: 0, maitre: 0, chambre: true, n: 14, vu: new Date().toISOString().slice(0, 10) } }; } },
  { id: 'newyork-pont', nom: 'New York · un pont barré', detail: 'Devant le pont de Brooklyn : la barrière, le panneau « route barrée », un ouvrier du chantier.', lieu: 'newyork', ou: { x: 60, z: 198 }, regler: montreDejaRecue },
  { id: 'tour-lutteur', nom: 'Maison du club · un lutteur de la tour', detail: 'Il dit son étage, son anecdote, et accepte un combat par semaine (pièces, parfois un objet).', lieu: 'club', objet: 'tour-lutteur-club',
    regler: (c) => { montreDejaRecue(c); if (c.tour) delete c.tour.duels; } },
  { id: 'newyork-parc', nom: 'New York · Central Park', detail: 'À l’entrée sud du parc : les allées, les lacs, les buttes.', lieu: 'newyork', ou: { x: 0, z: -33 }, regler: montreDejaRecue },
  { id: 'tenues', nom: 'Vestiaire · Mes tenues', detail: 'Tenue de sport gagnée (à annoncer), tenue Beach encore fermée.', lieu: 'vestiaire', objet: 'vestiaire-tenues',
    regler: (c) => { c.tenues = { debloquees: ['aventure', 'sport'], portee: 'aventure', aAnnoncer: [] }; } },
  { id: 'skins', nom: 'Vestiaire · Mes tenues, avec des skins', detail: 'Cartes de Tony, Eric, StickiFlo et Jo : Tony et Eric proposés (modèle rangé, lutteur) ; StickiFlo attend son modèle, Jo est pour la lutteuse.', lieu: 'vestiaire', objet: 'vestiaire-tenues',
    regler: (c) => { c.avatar = 'lutteur'; c.toutDebloque = false; delete c.skin; for (const id of ['classique-tony', 'beach-eric-rare', 'noel-stickiflo', 'classique-jo']) c.exemplaires[id] = Math.max(1, c.exemplaires[id] ?? 0);
      for (const id of Object.keys(c.exemplaires)) if (/^(classique|noel|beach|grand-champion|marque-nemea)-/.test(id) && !['classique-tony', 'beach-eric-rare', 'noel-stickiflo', 'classique-jo'].includes(id)) delete c.exemplaires[id]; } },
  { id: 'commentateur', nom: 'Devant le commentateur · première fois', detail: 'Il se présente et donne l’astuce du jour.', lieu: 'competition', objet: 'competition-commentateur',
    regler: (c) => { ouvrir(c, 'pont-competition'); delete c.commentateur; } },
  { id: 'commentateur-avis', nom: 'Devant le commentateur · l’avis', detail: 'Déjà rencontré hier : il demande ton avis (étoiles et message).', lieu: 'competition', objet: 'competition-commentateur',
    regler: (c) => { ouvrir(c, 'pont-competition'); c.commentateur = { ...commentateurVide(), premier: '2026-01-01' }; } },
  { id: 'commentateur-partage', nom: 'Devant le commentateur · carte et partage', detail: 'Avis déposé : il remet la carte Légendaire, puis propose de partager un moment fort.', lieu: 'competition', objet: 'competition-commentateur',
    regler: (c) => { ouvrir(c, 'pont-competition'); c.commentateur = { ...commentateurVide(), premier: '2026-01-01', avis: 'attente', note: 5, message: 'Super jeu !' }; } },
  ile('montagne', 'Île Montagne', 'pont-montagne'),
  ile('competition', 'Île Compétition', 'pont-competition'),
  ile('sociale', 'Île Sociale', 'pont-sociale'),
  ile('sable', 'Île du Sable', 'pont-sable'),
  { id: 'lutteurs', nom: 'L’Île des Lutteurs', detail: 'La ville vivante : les quatre ponts sont ouverts, la navette y va.', lieu: 'lutteurs',
    regler: (c) => ouvrir(c, 'pont-montagne', 'pont-competition', 'pont-sociale', 'pont-sable') },
  { id: 'lutteurs-cadeau', nom: 'Île des Lutteurs : le dernier lutteur', detail: 'Quatre lutteurs battus cette semaine : il en reste un, et le cadeau.', lieu: 'lutteurs',
    regler: (c) => {
      const jour = jourDe(), du = fantomeDuJour(jour) ?? 4;
      ouvrir(c, 'pont-montagne', 'pont-competition', 'pont-sociale', 'pont-sable');
      c.ileLutteurs = { ...ileVide(lundiDe(jour)), battus: [0, 1, 2, 3, 4].filter((i) => i !== du) };
    } },
  { id: 'evenement', nom: 'Île d’événement', detail: 'Le bateau des événements est toujours là dans l’aperçu.', lieu: 'evenement' },
  { id: 'nations', nom: 'Route des Nations', detail: 'À l’entrée de la route, devant Cocoach.', lieu: 'pont-nations' },
  fantome('pont-montagne', 'fantome-tengiz', 'Tengiz, le gardien'),
  fantome('pont-competition', 'fantome-pedro', 'Pedro, le gardien'),
  fantome('pont-sociale', 'fantome-afrique', 'Bakary, le gardien'),
  fantome('pont-sable', 'fantome-kirghizistan', 'le premier gardien du Sable'),
  { id: 'carte-equipe', nom: 'Carte gagnée · une place dans l’équipe', detail: 'Un booster s’ouvre : une carte nouvelle se propose à l’équipe.', lieu: 'ile', apres: 'booster',
    regler: (c) => { c.equipe = { coach: c.equipe?.coach ?? null, lutteurs: (c.equipe?.lutteurs ?? []).slice(0, 2) }; } },
  { id: 'carte-club', nom: 'Carte gagnée · équipe complète', detail: 'Un booster s’ouvre : une carte nouvelle se propose au Club.', lieu: 'ile', apres: 'booster',
    regler: (c) => { const l = cartes(c), n = placesEquipe(c); c.equipe = { coach: c.equipe?.coach ?? null, lutteurs: l.slice(0, n) }; c.medailles = Math.max(c.medailles ?? 0, 30); c.club = l.slice(n, n + 1); } },
  { id: 'rival', nom: 'Devant le Rival · Île Montagne', detail: 'Le pont de l’Île Montagne vient de s’ouvrir : le Rival attend à l’arrivée et défie.', lieu: 'montagne', objet: 'rival-montagne',
    regler: (c) => { c.ponts = {}; ouvrir(c, 'pont-montagne'); c.rivalMonde = { vues: ['noel', 'nemea', 'yalouz'].map((e) => `evenement-${e}`), ou: null, battu: false, victoires: 0 }; } }, // les événements en cours sont déjà connus
  { id: 'rival-evenement', nom: 'Devant le Rival · un événement démarre', detail: 'Déjà battu une fois : il revient près du bateau des événements, un peu plus fort.', lieu: 'ile', objet: 'rival-evenement',
    regler: (c) => { c.ponts = {}; c.rivalMonde = { vues: ['evenement-essai'], ou: 'evenement-essai', battu: false, victoires: 1 }; } },
  // Événement FICTIF d'essai (« Entraînement extrême ») : le Coureur fait le tour de l'île ; battu, il file sur la suivante.
  { id: 'coureur', nom: 'Événement d’essai · le Coureur', detail: 'Il court autour de l’Île principale : rattrape-le (il s’arrête quand tu es près de lui). Battu, il file sur l’Île Montagne.', lieu: 'ile',
    regler: (c) => { ouvrir(c, ...REGLES.voyage.escales.flatMap((e) => (e.pont ? [e.pont] : []))); c.coureur = { evenement: 'essai-extreme', battus: 0 }; } },
  { id: 'coureur-defi', nom: 'Événement d’essai · le Coureur rattrapé', detail: 'Devant lui : son défi s’affiche.', lieu: 'ile', objet: 'coureur-ile',
    regler: (c) => { ouvrir(c, ...REGLES.voyage.escales.flatMap((e) => (e.pont ? [e.pont] : []))); c.coureur = { evenement: 'essai-extreme', battus: 0 }; } },
  { id: 'coureur-dernier', nom: 'Événement d’essai · la dernière île', detail: 'Battu sur quatre îles : il court sur l’Île du Sable. Une victoire de plus et la quête cachée est gagnée.', lieu: 'sable',
    regler: (c) => { ouvrir(c, ...REGLES.voyage.escales.flatMap((e) => (e.pont ? [e.pont] : []))); c.coureur = { evenement: 'essai-extreme', battus: 4 }; } },
  // Les clins d'œil de l'Île principale (src/moteur/corentin.ts).
  { id: 'corentin', nom: 'Maison de Corentin · Grand Fond', detail: 'Corentin, le créateur du jeu, raconte une anecdote à chaque demande.', lieu: 'corentin', objet: 'corentin-createur',
    regler: (c) => { delete c.corentin; } },
  { id: 'bunker-rocher', nom: 'Bunker caché · avant la fin de l’histoire', detail: 'Derrière le Morne de l’est : un rocher, un cocotier dessus. Rien ne s’ouvre.', lieu: 'ile', objet: 'bunker-rocher',
    regler: (c) => { c.histoire = { ...c.histoire, etape: Math.min(c.histoire.etape, REGLES.histoire.nbEtapes - 1) }; delete c.corentin; } },
  { id: 'bunker', nom: 'Bunker caché · histoire finie', detail: 'Le cocotier est tombé, la trappe est ouverte : entrer, puis parler à Coco (2 boosters épiques et sa carte, une seule fois).', lieu: 'ile', objet: 'bunker',
    regler: (c) => { c.histoire = { ...c.histoire, etape: REGLES.histoire.nbEtapes }; delete c.corentin; } },
  { id: 'bunker-coco', nom: 'Dans le bunker · devant Coco', detail: 'Coco félicite le joueur et lui remet ses récompenses.', lieu: 'bunker', objet: 'bunker-coco',
    regler: (c) => { c.histoire = { ...c.histoire, etape: REGLES.histoire.nbEtapes }; delete c.corentin; } },
  { id: 'tous-les-ponts', nom: 'Tous les ponts ouverts', detail: 'La navette dessert toutes les îles : essayer la Carte.', lieu: 'ile', objet: 'port-navette',
    regler: (c) => ouvrir(c, ...REGLES.voyage.escales.flatMap((e) => (e.pont ? [e.pont] : []))) },
  { id: 'aucun-pont', nom: 'Aucun pont ouvert', detail: 'Tous les fantômes sont de retour sur leurs ponts.', lieu: 'ile', regler: (c) => { c.ponts = {}; } },
  { id: 'avatar', nom: 'Le choix du personnage', detail: 'Lutteur ou Lutteuse : la question du début de l’aventure.', regler: (c) => { delete c.avatar; } },
  { id: 'beta2-retour', nom: 'Bêta 2.0 · le retour d’un ancien joueur', detail: 'Une partie d’avant le lancement : le monde repart du début (Hall, Darius), le message de la bêta 2.0 s’ouvre une fois, les cartes restent.', lieu: 'ile', sansFin: true,
    regler: (c) => { c.scenesVues = c.scenesVues.filter((k) => k !== 'beta2' && k !== 'beta2-annonce'); delete c.avantBeta2; traces(9)(c); c.ponts = {}; ouvrir(c, 'pont-competition'); } },
  { id: 'neuf', nom: 'Repartir d’une partie fictive neuve', detail: 'Efface la partie d’essai de l’aperçu (jamais le vrai jeu).', neuf: true },
];

export const sceneDe = (id: string | undefined): Scene | null => SCENES.find((s) => s.id === id) ?? null;

/** Règle la partie fictive pour la scène, et note la position d'arrivée. */
export function appliquerScene(s: Scene, c: Collection): void {
  if (!s.neuf) c.avatar ??= 'lutteur'; // les scènes arrivent après le choix du personnage (sauf la scène « avatar »)
  // Elles arrivent aussi après le Hall d'accueil : le passeport porte déjà le tampon de l'aventure ouverte.
  if (!s.neuf) c.hall = embarquer(c.hall, aventureOuverte().id, jourDe()).hall;
  // Et après la fin de Saint-Barth : New York est ouvert (sauf les scènes des mondes qui s'enchaînent).
  if (!s.neuf && !s.sansFin) saintBarthFini(c);
  s.regler?.(c);
  const lieu = s.lieu ? LIEUX[s.lieu] : null;
  if (!lieu) { delete c.position; return; }
  const o = s.objet ? lieu.objets.find((b) => b.id === s.objet) : null;
  const ou = o ? o.porte : s.ou ?? lieu.depart;
  c.position = { lieu: lieu.id, x: Math.round(ou.x * 10) / 10, z: Math.round(ou.z * 10) / 10, ...(s.depuis ? { depuis: s.depuis } : {}) };
}

/** La liste des scènes, par-dessus le jeu : un bouton par scène. */
export function ouvrirScenes(): void {
  document.querySelector('.apercu-scenes')?.remove();
  const v = document.createElement('div');
  v.className = 'apercu-scenes';
  v.setAttribute('role', 'dialog');
  v.setAttribute('aria-label', 'Scènes d’essai');
  v.style.cssText = 'position:fixed;inset:0;z-index:9999;overflow:auto;padding:calc(16px + env(safe-area-inset-top)) 14px 24px;background:#061127;color:#eef2f8;font:500 15px/1.35 system-ui,-apple-system,sans-serif;';
  const bouton = 'display:block;width:100%;min-height:56px;margin:0 0 8px;padding:10px 14px;text-align:left;border:1px solid #e8b64c;border-radius:14px;background:#0e2a5a;color:#eef2f8;font:inherit;cursor:pointer;';
  v.innerHTML = `<h2 style="margin:0 0 4px;color:#ffe08a;font-size:20px">Scènes d’essai</h2>
    <p style="margin:0 0 14px;opacity:.85">Choisis une scène : l’aperçu t’y emmène directement. Seule la partie fictive de l’aperçu est modifiée.</p>
    ${SCENES.map((s) => `<button type="button" data-scene="${s.id}" style="${bouton}"><b style="display:block;color:#ffe08a">${s.nom}</b><span style="font-size:13px;opacity:.85">${s.detail}</span></button>`).join('')}
    <button type="button" data-fermer-scenes style="${bouton}text-align:center;border-color:#5fb0ff">Fermer</button>`;
  v.querySelectorAll<HTMLButtonElement>('[data-scene]').forEach((b) => b.addEventListener('click', () => { location.hash = `#scene=${b.dataset.scene}`; location.reload(); }));
  v.querySelector('[data-fermer-scenes]')!.addEventListener('click', () => { v.remove(); if (location.hash === '#scenes') location.hash = '#monde'; });
  document.body.append(v);
}
