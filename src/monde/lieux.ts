// Monde ouvert, étape 3b : les lieux (l'Île principale et l'intérieur de ses bâtiments), en données, sans affichage.
// Entrer dans un bâtiment téléporte dans sa salle ; dedans, chaque élément (meuble, personnage) ouvre un écran actuel
// du jeu ou un dialogue ; le paillasson fait ressortir devant la porte. Repères d'une salle : centre (0, 0), le fond
// au nord (z négatif), la sortie au sud (vers la caméra). Tailles en mètres.

import { idObjetToto, idToto } from '../moteur/toto';
import { arrondir, circuitTerrain, plateforme } from '../moteur/relief';
import { TERRAINS } from './terrains';
import { HABITANTS_TOUR, nomObjetCollection, objetsCaches, toutesLesCachettes, tousLesEtals, trouverLutteur } from '../moteur';
import type { Batiment, Lieu } from '../moteur/monde';
import { REGLES } from '../moteur/config';
import { gardiensDuPont } from '../moteur/ponts';
import { BATIMENTS, CHEMINS, DEPART, maison, perso } from './ile-principale';
import { construireChambreTour, construireGares, construireHallTour, construireNewYork } from './new-york';
import { construireNexus, construireSallesNexus } from './nexus';

const sortie = (p: number): Batiment => maison('sortie', 'Sortie', null, 0, p / 2 - 0.2, 1.8, 0.4, 0.05, 'nord', { sortie: true, plat: true });
// L'Île Montagne : un chemin en anneau fait le tour du volcan, à mi-chemin de la côte, et un bout de chemin y mène
// depuis le pont.
const anneau = circuitTerrain(TERRAINS.montagne, 44, 7.5).map((p): [number, number] => [Math.round(p.x * 10) / 10, Math.round(p.z * 10) / 10]);
const CHEMINS_MONTAGNE: [number, number][][] = [[...anneau, anneau[0]], [[3, 37.3], [3, 33]]];

// L'Île Compétition : un chemin remonte toute l'île depuis le pont, avec un bout vers chaque lieu.
const CHEMINS_COMPETITION: [number, number][][] = [
  [[12, 54.5], [12, 46.5], [12.8, 36], [12.8, 21], [7.5, 13.5], [7.2, 4.5], [11.6, 0], [6.9, -7.5], [6.8, -21], [10.5, -30.9]], // du pont au Stade, par la Salle des tournois
  [[12, 46.5], [3.8, 45.5]], // la navette
  [[6.9, -7.5], [-3.2, -7.5]], // le Village de la Saison
  [[10.5, -30.9], [18, -29.4], [26.1, -33]], // la Tour du Classement, sur la presqu'île
];

// Les autres îles : un chemin part de l'arrivée et mène à chaque lieu et à chaque curiosité.
const CHEMINS_SOCIALE: [number, number][][] = [
  [[0, 35.2], [0, 18], [0, 1.5], [0, -12.9]], // du pont à la Scène des Créateurs
  [[-13.9, 1.5], [13.9, 1.5]], // du Tapis des amis au Café
  [[0, 30], [15, 30.7]], // la navette
  [[-6, 1.5], [-12, -8.2], [-27, -12.2]], // l'arbre à palabres
  [[6, 1.5], [10.5, 10.5], [19.5, 16.5], [25.5, 14.8]], // le point de vue
];
const CHEMINS_SABLE: [number, number][][] = [
  [[-22.5, 9.4], [-22.5, 5.1], [-12, 7.5], [-1.5, 5.4], [3, 1.4]], // du pont au panneau, en passant au sud du Rocher
  [[3, 1.4], [13.5, 1.2], [24, -5.2], [36, -9.8]], // le chantier de l'arène
  [[36, -9.8], [46.5, -12], [57, -14.5]], // la pointe
  [[-22.5, 5.1], [-30, 11.2], [-36, 14.8]], // la navette
];
// L'Île d'événement : du bateau au tapis du tournoi, puis un bout de chemin vers chaque stand.
const CHEMINS_EVENEMENT: [number, number][][] = [
  [[0, 21.1], [0, 5.7]], // du bateau au tapis du tournoi
  [[-3.9, 0.2], [-12, -2.4]], // le Marché de Noël
  [[0, -2.7], [0, -10.7]], // le Stand Nemea
  [[3.4, 3.9], [13.5, 3], [13.5, -2.4]], // le Stand Yalouz
  [[0, 11.2], [9, 11.2]], // le panneau du tournoi
];
const CHEMINS_LUTTEURS: [number, number][][] = [
  [[-3.8, 1], [-3, -3], [0.8, -4.8]], // de la navette au passage
  [[-3, -3], [7.5, -2.2], [18, -0.8], [30, -0.8], [37.5, -3.8], [34.5, -12.8], [22.5, -18.8], [15.8, -15], [11.2, -4.5], [7.5, -2.2]], // la boucle des cinq lutteurs
  [[-3, -3], [-10.5, -4.7], [-15.8, -3.3], [-21, -2.2], [-28.5, -5.4], [-33, -7.7]], // le col, par le panneau et la boîte aux lettres
  [[-21, -2.2], [-19.5, 9], [-18.8, 21], [-21.8, 33], [-24.8, 39.8], [-30, 39.6]], // la source chaude, derrière le volcan
];

// Un panneau à lire, planté au bord d'un chemin (une curiosité de l'île).
function panneau(id: string, nom: string, x: number, z: number, texte: string): Batiment {
  return { ...maison(id, nom, null, x, z, 3.2, 0.5, 2.4, 'sud', {}), objet: true, dialogue: { qui: nom, texte } };
}

// On arrive près de la porte, à 4 m du mur du sud (salles agrandies, Corentin 10/12/2026 : avant, à 1 m du centre).
function salle(id: string, nom: string, l: number, p: number, objets: Batiment[]): Lieu {
  return { id, nom, limite: { l, p }, objets: [...objets, sortie(p)], depart: { x: 0, z: p / 2 - 4 }, dehors: { lieu: 'ile', objet: id } };
}
// Un marchand derrière son comptoir : on lui parle de l'autre côté du meuble, à `pas` mètres de lui.
const derriere = (b: Batiment, pas: number): Batiment => {
  const dx = b.porte.x - b.x, dz = b.porte.z - b.z, d = Math.hypot(dx, dz) || 1;
  return { ...b, porte: { x: b.x + (dx / d) * pas, z: b.z + (dz / d) * pas } };
};

// Ce que propose le stand d'événement (ses deux forains proposent la même chose).
const STAND_EVENEMENT: NonNullable<Batiment['choix']> = [
  { nom: 'Marché de Noël', action: 'presentoir', arg: 'stand-noel', evenement: 'noel' },
  { nom: 'Stand Nemea', action: 'presentoir', arg: 'stand-nemea', evenement: 'nemea' },
  // Hors événement : les restes du dernier événement Nemea, prix doublé, certains en rupture (src/moteur/edition-limitee.ts).
  { nom: 'Édition limitée Nemea', action: 'presentoir', arg: 'stand-nemea-edition', evenement: 'nemea-edition' },
  // Stand Yalouz (1er au 15 janvier 2027) : il peut être ouvert en même temps qu'un autre stand (src/moteur/stands.ts).
  { nom: 'Stand Yalouz', action: 'presentoir', arg: 'stand-yalouz', evenement: 'yalouz' }];

const PONT = { l: 5, p: 40 };
// Un pont : une longue passerelle nord-sud (on avance vers le haut de l'écran). Au sud, le retour vers l'île de départ ;
// au nord, l'île d'arrivée ; entre les deux, ses gardiens fantômes, qui barrent toute la largeur tant qu'ils ne sont
// pas battus (src/moteur/ponts.ts). `zs` : la place de chaque gardien, du premier (au sud) au dernier.
// `jusqua` peut aussi être un élément tout fait (l'entrée de la Route des Nations ouvre la Carrière) ; `autres` :
// des personnages posés sur le pont.
function pont(id: string, nom: string, depuis: { lieu: string; objet: string; nom: string }, jusqua: { lieu: string; objet: string; nom: string } | Batiment, zs: number[], autres: Batiment[] = []): Lieu {
  const l = PONT.l, p = PONT.p;
  const bout = (idBout: string, vers: { lieu: string; objet: string; nom: string }, z: number, cote: 'nord' | 'sud'): Batiment =>
    maison(idBout, vers.nom, null, 0, z, 2.4, 0.4, 0.05, cote, { plat: true, vers: { lieu: vers.lieu, objet: vers.objet }, verbe: `Aller · ${vers.nom}` });
  return { id, nom, decor: 'pont', limite: { l, p }, depart: { x: 0, z: p / 2 - 5 }, objets: [
    bout('pont-vers-village', depuis, p / 2 - 0.2, 'nord'), 'id' in jusqua ? jusqua : bout('pont-vers-arrivee', jusqua, -p / 2 + 0.2, 'sud'),
    ...gardiensDuPont(id).map((g, i) => maison(g.perso, g.nom, null, 0, zs[i], l, 0.9, 1.8, 'sud', { gardien: true, ...(g.laissePasser ? { vivant: true } : {}), dialogue: { qui: g.nom, texte: g.texte }, choix: [{ nom: g.equipe ? 'Choisir mon lutteur' : 'Combattre', action: 'gardien' }] })),
    ...autres,
  ] };
}

// L'Île d'événement (08/12/2026, src/moteur/ile-evenement.ts) : un comptoir par événement, ses forains devant. Les
// forains d'un stand fermé ne sont pas là (la page les cache) ; le comptoir reste, avec son panneau.
const I = REGLES.ileEvenement.stands;
const CHOIX_STAND: Record<string, NonNullable<Batiment['choix']>> = {
  'evenement-stand-noel': STAND_EVENEMENT.filter((c) => c.evenement === 'noel'),
  'evenement-stand-nemea': STAND_EVENEMENT.filter((c) => c.evenement === 'nemea' || c.evenement === 'nemea-edition'),
  'evenement-stand-yalouz': STAND_EVENEMENT.filter((c) => c.evenement === 'yalouz'),
};
const PLACE_STAND: Record<string, { x: number; z: number; noms: string[] }> = {
  'evenement-stand-noel': { x: -12, z: -4.5, noms: ['Jo, au Marché de Noël'] },
  'evenement-stand-nemea': { x: 0, z: -12.8, noms: ['Marwan, le forain', 'Johnny, le forain'] },
  'evenement-stand-yalouz': { x: 13.5, z: -4.5, noms: ['Yalouz', 'Yanis'] },
};
const standsIle = (): Batiment[] => I.flatMap((s) => {
  const p = PLACE_STAND[s.id], forains = Object.entries(s.persos);
  return [
    { ...maison(s.id, s.nom.charAt(0).toUpperCase() + s.nom.slice(1), null, p.x, p.z, 5, 2, 2.4, 'sud', {}), objet: true, dialogue: { qui: s.nom, texte: s.ferme } },
    // les forains de part et d'autre du comptoir, pour laisser son panneau accessible
    ...forains.map(([id, texte], i) => perso(id, p.noms[i] ?? id, p.x + (forains.length === 1 ? -2.2 : i ? 2.2 : -2.2), p.z + 2.6, 'sud', texte, CHOIX_STAND[s.id])),
  ];
});

// Les chemins pavés tournent en courbe douce (angles arrondis, Corentin 10/12/2026) ; leurs bouts ne bougent pas.
const courbes = (chemins: readonly (readonly (readonly number[])[])[]) => chemins.map((c) => arrondir(c as readonly [number, number][], false));

export const LIEUX: Record<string, Lieu> = {
  evenement: { id: 'evenement', nom: 'Île d’événement', limite: null, terrain: TERRAINS.evenement, chemins: courbes(CHEMINS_EVENEMENT), place: { x: 0, z: 1.5, rayon: 4.2, tapis: 2.8 }, depart: { x: 0, z: 15.8 }, objets: [
    maison('evenement-bateau', 'Bateau du retour', null, 0, 22.8, 3.4, 1.2, 3, 'nord', { vers: { lieu: 'ile', objet: 'port-bateau' }, verbe: 'Embarquer · Île principale' }),
    maison('evenement-lettres', 'Boîte aux lettres', null, 9.8, 15, 1, 1, 1.6, 'sud', { choix: [{ nom: 'Ouvrir mes récompenses', action: 'recompenses' }] }),
    // Le tapis du centre : le Tournoi de Noël.
    { ...maison('evenement-tournoi', 'Tapis du Tournoi de Noël', null, 9, 9.8, 3.2, 0.5, 2.4, 'sud', { choix: [{ nom: 'Voir le Tournoi de Noël', ecran: '#tournoi-noel' }] }), id: 'evenement-tournoi-panneau', objet: true, dialogue: { qui: 'Tournoi de Noël', texte: 'Le Tournoi de Noël se dispute sur le grand tapis de l’île, pendant les fêtes. Inscriptions et tableau ici.' } },
    ...standsIle(),
  ] },
  'pont-montagne': pont('pont-montagne', 'Pont de l’Île Montagne', { lieu: 'ile', objet: 'pont-montagne', nom: 'Île principale' }, { lieu: 'montagne', objet: 'pont-village', nom: 'Île Montagne' }, [0]),
  // La Route des Nations (08/12/2026) : un chemin à l'est du village. Cocoach barre le passage une fois (combat avec un
  // lutteur de l'équipe, gagné ou perdu il s'écarte) ; au bout, l'entrée de la Route ouvre la Carrière. Ensuite Cocoach
  // attend près de l'entrée et félicite le joueur à chaque nation battue (src/moteur/route-nations.ts).
  'pont-nations': pont('pont-nations', 'Route des Nations', { lieu: 'ile', objet: 'pont-nations', nom: 'Île principale' },
    maison('nations-entree', 'Route des Nations', '#arene', 0, -PONT.p / 2 + 0.2, 2.4, 0.4, 0.05, 'sud', { plat: true, verbe: 'Entrer sur la Route' }), [0],
    [perso(REGLES.routeNations.perso, 'Cocoach', 1.7, -15, 'ouest', REGLES.routeNations.attente, [{ nom: 'Parler à Cocoach', action: 'nations' }])]),
  // Les trois ponts suivants et leurs îles (08/12/2026). Chaque île ouvre des écrans qui existent déjà.
  'pont-competition': pont('pont-competition', 'Pont de l’Île Compétition', { lieu: 'ile', objet: 'pont-competition', nom: 'Île principale' }, { lieu: 'competition', objet: 'competition-pont', nom: 'Île Compétition' }, [0]),
  'pont-sociale': pont('pont-sociale', 'Pont de l’Île Sociale', { lieu: 'ile', objet: 'pont-sociale', nom: 'Île principale' }, { lieu: 'sociale', objet: 'sociale-pont', nom: 'Île Sociale' }, [5, -6]),
  'pont-sable': pont('pont-sable', 'Pont de l’Île du Sable', { lieu: 'ile', objet: 'pont-sable', nom: 'Île principale' }, { lieu: 'sable', objet: 'sable-pont', nom: 'Île du Sable' }, [8, 0, -8]),
  competition: { id: 'competition', nom: 'Île Compétition', limite: null, terrain: TERRAINS.competition, chemins: courbes(CHEMINS_COMPETITION), depart: { x: 12, z: 48 }, objets: [
    maison('competition-pont', 'Pont du village', null, 12, 56.2, 3.4, 1.2, 3, 'nord', { vers: { lieu: 'pont-competition', objet: 'pont-vers-arrivee' }, verbe: 'Traverser · Pont du village' }),
    // Le quai de la navette (voyage rapide, src/moteur/voyage.ts).
    maison('competition-navette', 'Navette', null, 3.8, 47.2, 2.4, 1.2, 1.4, 'nord', { choix: [{ nom: 'Carte de l’archipel', action: 'carte' }] }),
    // Le Rival (src/moteur/rival.ts) : il n'est là que quand cette île est la dernière nouveauté du joueur.
    perso('papa-competition', 'Papa de Coco', 12, 40.5, 'sud', 'Attends, je filme !'),
    // Toto (src/moteur/toto.ts) : ses trois cachettes ; la page n'en montre qu'une, la semaine où il est sur cette île.
    perso('toto-competition-0', 'Toto', -12.8, -37.5, 'sud', 'Chuuut !'),
    perso('toto-competition-1', 'Toto', 0.8, 30, 'sud', 'Chuuut !'),
    perso('toto-competition-2', 'Toto', 9.8, -8.2, 'sud', 'Chuuut !'),
    perso('rival-competition', 'Enzo Varga, le rival', 7.5, 40.5, 'sud', 'Tiens, tiens…', [{ nom: 'Combattre', action: 'rivalMonde' }]),
    // Le lutteur de l'avis de recherche (src/moteur/avis-recherche.ts) : il n'est là que la semaine où il se cache sur cette île.
    perso('avis-competition', '? ? ?', 15.8, -6.2, 'sud', '…', [{ nom: 'Combattre', action: 'avis' }]),
    // Le personnage d'événement (src/moteur/coureur.ts) : il court autour de l'île pendant son événement.
    { ...perso('coureur-competition', 'Le Coureur', 24, 18, 'ouest', 'Ouf… tu m’as rattrapé !', [{ nom: 'Combattre', action: 'coureur' }]), coureur: true },
    maison('competition-lettres', 'Boîte aux lettres', null, 16.5, 43.5, 1, 1, 1.6, 'sud', { choix: [{ nom: 'Ouvrir mes récompenses', action: 'recompenses' }] }),
    maison('competition-tournois', 'Salle des tournois', '#tournois', 15, 0, 6, 5, 4, 'ouest', { verbe: 'Voir les tournois' }),
    // L'arbitre des tournois : une question par jour sur le vrai règlement (règles : src/moteur/arbitre.ts).
    // Le commentateur : une astuce de combat par jour, l'avis sur le jeu, les moments forts à partager (règles : src/moteur/commentateur.ts).
    perso('competition-commentateur', 'J.M., le commentateur', 3.6, 8.2, 'sud', 'Quel plaisir de te voir, Coach ! Ici, je commente tous les combats.'),
    perso('competition-arbitre', 'L’arbitre des tournois', 11.4, 9.6, 'sud', 'Je suis l’arbitre des tournois. Chaque jour, une question sur le règlement de la lutte.'),
    maison('competition-championnat', 'Stade du Championnat', '#championnat', 10.5, -34.5, 6, 5, 4, 'sud', { verbe: 'Voir le Championnat' }),
    maison('competition-classement', 'Tour du Classement', '#classement', 29.2, -33, 4, 4, 5.5, 'ouest', { verbe: 'Voir le Classement' }),
    maison('competition-saison', 'Village de la Saison sportive', '#saison', -6.8, -7.5, 5, 4, 3.5, 'est', { verbe: 'Voir la Saison' }),
  ] },
  // L'Île Sociale (Marie-Galante) : on arrive par le sud ; le Tapis des amis et le Café se font face au centre, la
  // Scène des Créateurs est sur le plateau du nord. Deux curiosités à trouver : l'arbre à palabres et le point de vue.
  sociale: { id: 'sociale', nom: 'Île Sociale', limite: null, terrain: TERRAINS.sociale, chemins: courbes(CHEMINS_SOCIALE), depart: { x: 0, z: 30 }, objets: [
    maison('sociale-pont', 'Pont du village', null, 0, 36.9, 3.4, 1.2, 3, 'nord', { vers: { lieu: 'pont-sociale', objet: 'pont-vers-arrivee' }, verbe: 'Traverser · Pont du village' }),
    // Le quai de la navette (voyage rapide, src/moteur/voyage.ts).
    maison('sociale-navette', 'Navette', null, 15, 32.4, 2.4, 1.2, 1.4, 'nord', { choix: [{ nom: 'Carte de l’archipel', action: 'carte' }] }),
    // Le Rival (src/moteur/rival.ts) : il n'est là que quand cette île est la dernière nouveauté du joueur.
    perso('papa-sociale', 'Papa de Coco', -0.8, 26.2, 'sud', 'Attends, je filme !'),
    // Toto (src/moteur/toto.ts) : ses trois cachettes ; la page n'en montre qu'une, la semaine où il est sur cette île.
    perso('toto-sociale-0', 'Toto', -17.2, 18.8, 'sud', 'Chuuut !'),
    perso('toto-sociale-1', 'Toto', -12.8, -19.5, 'sud', 'Chuuut !'),
    perso('toto-sociale-2', 'Toto', 25.5, -6, 'sud', 'Chuuut !'),
    perso('rival-sociale', 'Enzo Varga, le rival', -5.2, 26.2, 'sud', 'Tiens, tiens…', [{ nom: 'Combattre', action: 'rivalMonde' }]),
    // Le lutteur de l'avis de recherche (src/moteur/avis-recherche.ts) : il n'est là que la semaine où il se cache sur cette île.
    perso('avis-sociale', '? ? ?', -6.8, -17.5, 'sud', '…', [{ nom: 'Combattre', action: 'avis' }]),
    // Le personnage d'événement (src/moteur/coureur.ts) : il court autour de l'île pendant son événement.
    { ...perso('coureur-sociale', 'Le Coureur', 33, 0, 'ouest', 'Ouf… tu m’as rattrapé !', [{ nom: 'Combattre', action: 'coureur' }]), coureur: true },
    maison('sociale-lettres', 'Boîte aux lettres', null, -9, 25.5, 1, 1, 1.6, 'sud', { choix: [{ nom: 'Ouvrir mes récompenses', action: 'recompenses' }] }),
    maison('sociale-amis', 'Tapis des amis', '#amis', -18, 1.5, 6, 5, 4, 'est', { verbe: 'Combattre un ami' }),
    // Le mur des cartes des amis (Corentin, 10/12/2026) : leurs cartes Personnage, à regarder, à côté du Tapis.
    maison('sociale-mur-amis', 'Mur des amis', null, -18, 10.5, 3.2, 0.5, 2.4, 'sud', { choix: [{ nom: 'Cartes de mes amis', action: 'presentoir', arg: 'cartes-amis' }] }),
    maison('sociale-chat', 'Café des lutteurs', '#social', 18, 1.5, 6, 5, 4, 'ouest', { verbe: 'Discuter' }),
    maison('sociale-createurs', 'Scène des Créateurs', '#challenges', 0, -16.5, 6, 5, 4.5, 'sud', { verbe: 'Défier un Créateur' }),
    panneau('sociale-palabres-panneau', 'L’arbre à palabres', -27, -13.5, 'L’arbre à palabres. Après l’entraînement, les lutteurs s’y retrouvent pour refaire le match… et chacun l’a gagné, bien sûr.'),
    panneau('sociale-vue-panneau', 'Point de vue', 25.5, 13.5, 'D’ici, on voit toute l’île : le Tapis des amis à l’ouest, le Café juste en bas, et la Scène des Créateurs là-haut, sur le plateau.'),
  ] },
  // L'Île du Sable (Anguilla) : « Arrive bientôt ». Christophe, le guide de l'île, l'annonce. Une île longue et fine :
  // on arrive au milieu de la côte sud, le chantier de l'arène est à l'est, la pointe tout au bout.
  sable: { id: 'sable', nom: 'Île du Sable', decor: 'sable', limite: null, terrain: TERRAINS.sable, chemins: courbes(CHEMINS_SABLE), depart: { x: -22.5, z: 5.1 }, objets: [
    maison('sable-pont', 'Pont du village', null, -22.5, 11.1, 3.4, 1.2, 3, 'nord', { vers: { lieu: 'pont-sable', objet: 'pont-vers-arrivee' }, verbe: 'Traverser · Pont du village' }),
    // Le quai de la navette (voyage rapide, src/moteur/voyage.ts).
    maison('sable-navette', 'Navette', null, -36, 16.5, 2.4, 1.2, 1.4, 'nord', { choix: [{ nom: 'Carte de l’archipel', action: 'carte' }] }),
    // Le Rival (src/moteur/rival.ts) : il n'est là que quand cette île est la dernière nouveauté du joueur.
    perso('papa-sable', 'Papa de Coco', -28.5, 7.5, 'sud', 'Attends, je filme !'),
    // Toto (src/moteur/toto.ts) : ses trois cachettes ; la page n'en montre qu'une, la semaine où il est sur cette île.
    perso('toto-sable-0', 'Toto', -42, 7.5, 'sud', 'Chuuut !'),
    perso('toto-sable-1', 'Toto', 9.8, -8.2, 'sud', 'Chuuut !'),
    perso('toto-sable-2', 'Toto', 45.8, -14.2, 'sud', 'Chuuut !'),
    perso('rival-sable', 'Enzo Varga, le rival', -28.5, 3, 'sud', 'Tiens, tiens…', [{ nom: 'Combattre', action: 'rivalMonde' }]),
    // Le lutteur de l'avis de recherche (src/moteur/avis-recherche.ts) : il n'est là que la semaine où il se cache sur cette île.
    perso('avis-sable', '? ? ?', 15.8, -6.2, 'sud', '…', [{ nom: 'Combattre', action: 'avis' }]),
    // Le personnage d'événement (src/moteur/coureur.ts) : il court autour de l'île pendant son événement.
    { ...perso('coureur-sable', 'Le Coureur', 18, -10.5, 'ouest', 'Ouf… tu m’as rattrapé !', [{ nom: 'Combattre', action: 'coureur' }]), coureur: true },
    { ...maison('sable-panneau', 'Lutte sur sable', null, 3, 0, 3.2, 0.5, 2.4, 'sud', {}), objet: true, dialogue: { qui: 'Lutte sur sable', texte: 'Arrive bientôt ! La lutte sur sable se prépare sur cette île.' } },
    perso('sable-christophe', 'Christophe, le guide', 9, -2.2, 'ouest', 'Bienvenue sur l’Île du Sable, Coach ! Moi, c’est Christophe, le guide de l’île. Tu as battu les trois gardiens du pont : chapeau. Ici, on préparera bientôt la lutte sur sable. Reviens me voir, je te ferai visiter.'),
    panneau('sable-chantier-panneau', 'Chantier de l’arène', 36, -11.2, 'Chantier de l’arène. Ici, face à la mer, on montera bientôt l’arène de lutte sur sable.'),
    panneau('sable-pointe-panneau', 'La pointe de l’île', 57, -15.8, 'La pointe de l’île. On raconte qu’au lever du soleil, les anciens venaient s’y entraîner, pieds nus dans le sable.'),
  ] },
  // L'Île des Lutteurs, la ville vivante (Corentin, 08/12/2026) : on y vient par la navette, une fois les quatre ponts
  // ouverts. Chaque lundi, cinq fantômes de lutteurs s'y installent pour la semaine (règles : src/moteur/ile-lutteurs.ts).
  // Leurs noms (les pseudos de la semaine) et leurs paroles sont écrits par l'écran du monde, comme le texte du panneau.
  // La forme de la Guadeloupe : la navette arrive au passage entre les deux ailes ; les cinq lutteurs sont dispersés sur
  // l'aile est, autour d'un chemin en boucle ; l'aile ouest est la montagne (le col, la source chaude derrière le volcan).
  lutteurs: { id: 'lutteurs', nom: 'L’Île des Lutteurs', limite: null, terrain: TERRAINS.lutteurs, chemins: courbes(CHEMINS_LUTTEURS), depart: { x: 0.8, z: -4.8 }, objets: [
    maison('lutteurs-navette', 'Navette', null, -3.8, 2.7, 2.4, 1.2, 1.4, 'nord', { choix: [{ nom: 'Carte de l’archipel', action: 'carte' }] }),
    maison('lutteurs-lettres', 'Boîte aux lettres', null, -15.8, -5.2, 1, 1, 1.6, 'sud', { choix: [{ nom: 'Ouvrir mes récompenses', action: 'recompenses' }] }),
    { ...maison('lutteurs-panneau', 'Panneau de l’île', null, -10.5, -6, 3.2, 0.5, 2.4, 'sud', {}), objet: true, dialogue: { qui: 'Panneau de l’île', texte: 'Bienvenue sur l’Île des Lutteurs ! Chaque lundi, cinq lutteurs s’installent ici pour la semaine.' } },
    perso('lutteurs-commentateur', 'J.M., le commentateur', 4.5, -7.5, 'sud', 'Quel plaisir de te voir, Coach ! Ici, je commente tous les combats.'),
    ...([[15, -22.5], [30, -18], [40.5, -3], [22.5, 2.2], [17.2, -8.2]] as const).map(([x, z], i) => ({ ...perso(`lutteurs-fantome-${i + 1}`, 'Lutteur', x, z, 'sud', 'Salut, Coach.'), fantome: true })),
    panneau('lutteurs-col-panneau', 'Point de vue du col', -33, -9, 'Du col, on voit les deux ailes de l’île : à l’ouest la montagne, à l’est la plaine où s’installent les cinq lutteurs de la semaine.'),
    panneau('lutteurs-source-panneau', 'La source chaude', -30, 38.2, 'Au pied du volcan, l’eau sort chaude de la roche. Les lutteurs viennent y délasser leurs épaules après le combat du jour.'),
  ] },
  // L'Île Montagne (08/12/2026) : pour l'instant le sol, sa boîte aux lettres et un panneau ; ses lieux (Entraînement,
  // Pôle Espoir, dojos des coachs) arrivent ensuite.
  montagne: { id: 'montagne', nom: 'Île Montagne', decor: 'montagne', limite: null, terrain: TERRAINS.montagne, chemins: courbes(CHEMINS_MONTAGNE), depart: { x: 3, z: 33 }, objets: [
    maison('pont-village', 'Pont du village', null, 3, 39, 3.4, 1.2, 3, 'nord', { vers: { lieu: 'pont-montagne', objet: 'pont-vers-arrivee' }, verbe: 'Traverser · Pont du village' }),
    // Le quai de la navette (voyage rapide, src/moteur/voyage.ts).
    maison('montagne-navette', 'Navette', null, 15.8, 36, 2.4, 1.2, 1.4, 'nord', { choix: [{ nom: 'Carte de l’archipel', action: 'carte' }] }),
    // Le Rival (src/moteur/rival.ts) : il n'est là que quand cette île est la dernière nouveauté du joueur.
    perso('papa-montagne', 'Papa de Coco', -0.8, 30.8, 'sud', 'Attends, je filme !'),
    // Toto (src/moteur/toto.ts) : ses trois cachettes ; la page n'en montre qu'une, la semaine où il est sur cette île.
    perso('toto-montagne-0', 'Toto', -21.8, 3, 'sud', 'Chuuut !'),
    perso('toto-montagne-1', 'Toto', 0.8, -24, 'sud', 'Chuuut !'),
    perso('toto-montagne-2', 'Toto', 16.5, 14.2, 'sud', 'Chuuut !'),
    perso('rival-montagne', 'Enzo Varga, le rival', -5.2, 30.8, 'sud', 'Tiens, tiens…', [{ nom: 'Combattre', action: 'rivalMonde' }]),
    // Le lutteur de l'avis de recherche (src/moteur/avis-recherche.ts) : il n'est là que la semaine où il se cache sur cette île.
    perso('avis-montagne', '? ? ?', 6.8, -22, 'sud', '…', [{ nom: 'Combattre', action: 'avis' }]),
    // Le personnage d'événement (src/moteur/coureur.ts) : il court autour de l'île pendant son événement.
    { ...perso('coureur-montagne', 'Le Coureur', 36, 0, 'ouest', 'Ouf… tu m’as rattrapé !', [{ nom: 'Combattre', action: 'coureur' }]), coureur: true },
    maison('montagne-lettres', 'Boîte aux lettres', null, -6.8, 25.5, 1, 1, 1.6, 'sud', { choix: [{ nom: 'Ouvrir mes récompenses', action: 'recompenses' }] }),
    // Yalouz et Yanis, les équipementiers, donnent des conseils au joueur (Corentin, 08/12/2026).
    perso('montagne-yalouz', 'Yalouz', -15, 19.5, 'est', 'Un conseil d’équipementier, Coach : regarde ce que tu poses sur tes cartes. Un objet au bon endroit vaut mieux que trois objets au hasard. Et deux objets de la même marque sur une carte, ça donne un bonus de série.'),
    perso('montagne-yanis', 'Yanis', 12, 21, 'ouest', 'Yanis, de chez Yalouz ! Mon conseil : entraîne-toi ici avant chaque gros combat. L’endurance, c’est la clé : dans le vert, ton action réussit toujours. Dans le rouge, tu joues à pile ou face.'),
    { ...maison('montagne-panneau', 'Panneau de l’île', null, 9.8, 27.8, 3.2, 0.5, 2.4, 'sud', {}), objet: true, dialogue: { qui: 'Panneau de l’île', texte: 'Bienvenue sur l’Île Montagne ! L’Entraînement, le Pôle Espoir et les dojos des coachs ouvriront bientôt ici.' } },
  ] },
  ile: { id: 'ile', nom: 'Île principale', limite: null, terrain: TERRAINS.ile, chemins: courbes(CHEMINS), objets: BATIMENTS, depart: DEPART },
  // Salles agrandies et meublées (Corentin, 10/12/2026) : les meubles de décor sont dans src/monde/deco.ts.
  club: salle('club', 'Maison du club · le dojo', 28, 22, [
    maison('club-bureau', 'Bureau du club', null, -10.5, -8.2, 3.2, 1.3, 1.3, 'sud', { choix: [{ nom: 'Gérer mon club', action: 'club' }] }),
    // Le Tapis n'ouvre que « Mon équipe » ; la Collection entière est aux Casiers du Vestiaire (Corentin, 07/12/2026).
    maison('club-tapis', 'Tapis de l’équipe', null, 2.5, -3.5, 9, 9, 0.05, 'sud', { rond: true, plat: true, choix: [{ nom: 'Voir mon équipe', action: 'equipe' },
      // Combat au chrono à deux (essai, mode caché) : ce choix n'existe que pour l'administrateur (écran du monde, standsOuverts).
      { nom: 'Combat au chrono avec un ami (essai)', ecran: '#amis', evenement: 'tapis-ami' }] }),
    maison('club-tableau', 'Tableau du club', null, -13.8, 0, 0.4, 4, 3.2, 'est', { choix: [{ nom: 'Voir les paliers du club', action: 'club', arg: 'paliers' }] }),
    // Malik, l'adversaire d'entraînement (règles : src/moteur/malik.ts) ; son texte est écrit par l'écran du monde.
    perso('club-malik', 'Malik, l’entraînement', 3.8, -4.4, 'est', 'Moi, c’est Malik. Monte sur le tapis quand tu veux, Coach.', [{ nom: 'Affronter Malik avec mon coach', action: 'malik' }, { nom: 'Faire intervenir mon équipe', action: 'malikEquipe' }]),
    // L'arbitre de l'entraînement apprend le règlement de la lutte (sujets : src/moteur/reglement-lutte.ts).
    perso('club-arbitre', 'L’arbitre du club', -3.4, -3, 'est', 'Je suis l’arbitre du club. Quel point du règlement de la lutte veux-tu apprendre ?'),
    // Toto (src/moteur/toto.ts) : il n'est là que pour son duel de la semaine, quand le joueur a retrouvé l'affaire de Coco.
    perso('toto-dojo', 'Toto', 8.5, 5.5, 'ouest', 'Te voilà !'),
    perso('club-darius', 'Darius', -5, -8.6, 'sud', 'Bienvenue au dojo. C’est ici que ton équipe s’entraîne. Et tends l’oreille en voyage : on raconte qu’un vieux sage tient une salle miteuse, quelque part dans l’archipel…'),
    // Les lutteurs du joueur (src/moteur/club-vivant.ts) : ceux dont il a la carte, dans son équipe ou l'effectif du Club.
    perso('club-lutteur-0', 'Lutteur du club', 0.8, -6.2, 'sud', '…'),
    perso('club-lutteur-1', 'Lutteur du club', 5.2, -0.8, 'sud', '…'),
    perso('club-lutteur-2', 'Lutteur du club', -1.2, -0.4, 'sud', '…'),
    perso('club-lutteur-3', 'Lutteur du club', 7.6, -6.6, 'sud', '…'),
    perso('club-lutteur-4', 'Lutteur du club', 1.5, -2.2, 'ouest', '…'),
  ]),
  lutteur: salle('lutteur', 'Maison du lutteur', 20, 16, [
    maison('moi-miroir', 'Miroir', '#personnage', -6.5, -7.75, 2.6, 0.5, 3.4, 'sud', { verbe: 'Me regarder' }),
    // Deux choix au plus par élément (Corentin, 08/12/2026) : le Bureau (profil, compte) et le Tiroir (réglages).
    maison('moi-bureau', 'Bureau', null, 1.8, -7.35, 3.2, 1.3, 1.3, 'sud', { choix: [
      { nom: 'Ouvrir mon profil', ecran: '#profil' }, { nom: 'Mon compte et ma sauvegarde', action: 'compte' }] }),
    maison('moi-tiroir', 'Tiroir des réglages', null, -2.9, -7.55, 1.8, 0.9, 1.5, 'sud', { choix: [
      { nom: 'Son et vibrations', action: 'son' }, { nom: 'Notifications', action: 'notifications' }] }),
    maison('moi-carnet', 'Carnet de route', '#histoire', 9.55, 0, 0.9, 3, 2.2, 'ouest', { verbe: 'Lire' }),
    maison('moi-photo', 'Appareil photo', '#photo', -9.3, -2, 0.9, 0.9, 2.3, 'est', { verbe: 'Prendre ma photo' }),
    maison('moi-journal', 'Journal', null, 7, 4.6, 1.2, 1.2, 1.1, 'ouest', { choix: [{ nom: 'Lire les nouveautés', action: 'nouveautes' }, { nom: 'Mentions légales', ecran: '#legal' }] }),
    // Le coffre-fort (Corentin, 10/12/2026) : les objets à collectionner ; le Sac s'y vide (src/moteur/objets-collection.ts).
    maison('moi-coffre', 'Coffre-fort', null, -9.2, 4.2, 1.4, 1.6, 1.3, 'est', { choix: [{ nom: 'Ouvrir mon coffre-fort', action: 'presentoir', arg: 'coffre-fort' }] }),
  ]),
  // Étape B3 : quatre marchands, chacun son rayon de la Boutique, et le marchand d'événement.
  boutique: salle('boutique', 'Boutique', 24, 16, [
    // Chaque marchand est derrière son comptoir (deco.ts) : on lui parle par-dessus (`derriere`).
    derriere(perso('boutique-boosters', 'Boosters', -5.2, -6.3, 'sud', 'Des sachets tout frais, Coach ! Classiques, rares, épiques.', [
      { nom: 'Boosters', action: 'presentoir', arg: 'boosters' }, { nom: 'Légendaires en Champion', action: 'presentoir', arg: 'champions' }]), 3),
    derriere(perso('boutique-objets', 'Jo · Objets et buffs', -10.3, -0.5, 'est', 'Moi, c’est Jo. Objets de lutteur et buffs : de quoi faire la différence sur le tapis.', [
      { nom: 'Objets', action: 'presentoir', arg: 'objets' }, { nom: 'Buffs', action: 'presentoir', arg: 'buffs' }]), 3),
    derriere(perso('boutique-pieces', 'Offres et pièces', 4.8, -6.3, 'sud', 'L’offre change chaque jour à minuit. Passe me voir souvent !', [
      { nom: 'Offre du jour', action: 'presentoir', arg: 'offre-jour' }, { nom: 'Pièces', action: 'presentoir', arg: 'pieces' }]), 3),
    // Le Mercato saisonnier (Corentin, 08/12/2026) : un double de Noël contre une carte Classique (src/moteur/mercato.ts).
    derriere(perso('boutique-transferts', 'Mercato saisonnier', 10.3, 0.5, 'ouest', 'Bienvenue au Mercato ! Un double de Noël qui traîne ? Je l’échange contre la carte Classique de ton choix.', [
      { nom: 'Voir le Mercato', action: 'presentoir', arg: 'mercato' }]), 3),
    // Le stand d'événement est tenu par deux forains, côte à côte : Marwan et Johnny (Noël, Nemea). Yalouz et Yanis les
    // remplaceront pendant l'événement Yalouz. La quête mystère du stand est confiée par le premier.
    perso('boutique-evenement', 'Marwan, le forain', -8, 4, 'est', 'Marwan et Johnny, les forains ! On n’ouvre le stand que pendant les événements. Reviens nous voir à ce moment-là !', STAND_EVENEMENT),
    perso('boutique-evenement-2', 'Johnny, le forain', -8, 6, 'est', 'Marwan et Johnny, les forains ! On n’ouvre le stand que pendant les événements. Reviens nous voir à ce moment-là !', STAND_EVENEMENT),
  ]),
  vestiaire: salle('vestiaire', 'Vestiaire', 22, 16, [
    maison('vestiaire-casiers', 'Casiers', null, 0, -7.5, 11.2, 0.9, 3.3, 'sud', { choix: [{ nom: 'Ouvrir ma collection', action: 'presentoir', arg: 'collection' }] }),
    // Le Carnet des lutteurs et l'Album de l'archipel (Corentin, 10/12/2026 ; écrans : src/page/ecrans/collection-monde.ts).
    maison('vestiaire-carnet', 'Carnet des lutteurs', null, 5.5, 3.5, 1.2, 1, 1.1, 'est', { choix: [{ nom: 'Ouvrir le Carnet', action: 'carnet' }, { nom: 'Album de l’archipel', action: 'album' }] }),
    // Les récompenses gagnées ailleurs (combats, quêtes) attendent ici ; elles s'ouvrent à la suite, par-dessus le monde.
    // Le Casier des îles (Corentin, 10/12/2026) : les outils rangés sur une île pas encore ouverte (l'Île Sociale : code
    // créateur, cartes des amis), en attendant. Il disparaît quand l'île est ouverte (monde.ts, aCacher).
    maison('vestiaire-casier-iles', 'Casier des îles', null, -10.2, 3.8, 1.4, 1.6, 3.2, 'est', { choix: [{ nom: 'Entrer un code créateur', action: 'codeCreateur' }, { nom: 'Cartes de mes amis', action: 'presentoir', arg: 'cartes-amis' }] }),
    maison('vestiaire-coffre', 'Coffre des récompenses', null, 9.4, -2.5, 1.4, 1.6, 1.2, 'ouest', { choix: [{ nom: 'Ouvrir mes récompenses', action: 'recompenses' }] }),
    // Le casier du joueur : ses tenues (règles : src/moteur/tenues.ts).
    maison('vestiaire-tenues', 'Mes tenues', null, 10.2, 3.5, 1.4, 2.2, 3.3, 'ouest', { choix: [{ nom: 'Changer de tenue', action: 'tenues' }] }),
    perso('vestiaire-gardien', 'Eric, le gardien', -6.5, -2, 'est', 'Ici Eric. Cette salle, je la tiens propre et belle : tout est rangé, Coach. Ton équipe est prête ?', [
      { nom: 'Mon équipe', action: 'equipe' }, { nom: 'Ma collection', action: 'presentoir', arg: 'collection' }]),
  ]),
  // L'École des lutteurs (Corentin, 08/12/2026) : quatre professeurs ouvrent les règles et les tutoriels du jeu. Eric,
  // Tony et Resul ont déjà un poste ailleurs dans le village : ici ils enseignent « incognito », avec un autre look
  // (à venir avec leurs modèles) et un discours pour rire.
  ecole: salle('ecole', 'École des lutteurs', 22, 18, [
    perso('ecole-eric', 'Professeur E., les règles', -5, -7.2, 'sud', 'Chut ! Tu ne m’as pas vu ici, Coach. Le gardien du Vestiaire ? Connais pas. Moi, je suis le professeur E., incognito. Vite, les règles, avant qu’on me reconnaisse !', [
      { nom: 'Lire les règles', ecran: '#regles' }]),
    perso('ecole-tony', 'Professeur T., les bases', 0.6, -6.4, 'sud', 'Un forgeron ? Où ça ? Ces bras-là, c’est… la craie, Coach. Je suis le professeur T., strictement incognito. Dépêchons-nous : le combat de base, pas à pas !', [
      { nom: 'Tutoriel de base', ecran: '#tutoriel' }]),
    perso('ecole-david', 'David, les combos', 5.8, -1.2, 'ouest', 'Moi, c’est David, et je ne me cache pas, moi ! Un combo, c’est deux actions qui s’enchaînent pour faire plus mal. Je te montre ?', [
      { nom: 'Apprendre les combos', action: 'tuto', tuto: 'combos' }]),
    perso('ecole-resul', 'Professeur R., niveau avancé', -7.5, 3.6, 'est', 'Le facteur ? Jamais entendu parler. La sacoche, c’est pour mes copies, Coach. Professeur R., incognito total. Vite, un cours avant ma tournée… euh, ma récré !', [
      { nom: 'Format Enchaînement', action: 'tuto', tuto: 'enchainement' }, { nom: 'Durée infinie', action: 'tuto', tuto: 'infini' }]),
  ]),
  // La maison de Corentin et le bunker caché (src/moteur/corentin.ts). Leurs textes sont choisis par la page.
  corentin: salle('corentin', 'Maison de Corentin', 16, 16, [
    perso('corentin-createur', 'Corentin, le créateur', 2.6, -3.8, 'ouest', 'Bienvenue chez moi, Coach !', [{ nom: 'Une anecdote', action: 'anecdote' }]),
    perso('papa-maison', 'Papa de Coco', -2.4, -6.2, 'sud', 'Attends, je filme !'),
    // La caméra de Corentin (10/12/2026) : le réglage de la vue du monde (src/moteur/camera-suivi.ts).
    maison('corentin-camera', 'Caméra de Corentin', null, -6.6, 4.6, 0.9, 0.9, 2.3, 'est', { choix: [{ nom: 'Régler la caméra', action: 'vue', arg: 'camera' }, { nom: 'Régler le monde', action: 'vue', arg: 'monde' }] }),
  ]),
  bunker: { ...salle('bunker', 'Bunker', 10, 10, [
    perso('bunker-coco', 'Cocoach', 2.4, -2, 'ouest', 'C’est en cours de construction !'),
  ]), dehors: { lieu: 'ile', objet: 'bunker' } },
  forge: salle('forge', 'Forge', 22, 16, [
    // L'enclume se prend par le côté : vu d'en haut, le joueur ne la cache pas.
    maison('forge-enclume', 'Enclume', null, 0, -2.4, 1.3, 2.2, 1.5, 'ouest', { choix: [{ nom: 'Fusionner mes cartes', action: 'presentoir', arg: 'fusion' }, { nom: 'Fragments de légende', action: 'presentoir', arg: 'fragments' }] }),
    // Le Râtelier des objets (Corentin, 10/12/2026) : l'inventaire des objets de lutteur, à poser sur une carte.
    maison('forge-ratelier', 'Râtelier des objets', null, -6.5, -7.6, 3, 0.8, 3.2, 'sud', { choix: [{ nom: 'Mes objets', action: 'presentoir', arg: 'ratelier' }] }),
    perso('forge-forgeron', 'Tony, le forgeron', 3.4, -3.8, 'ouest', 'Moi, c’est Tony. Avec ces bras-là, j’assemble n’importe quoi. Apporte-moi tes doubles : cinq communes font une rare. Plus la carte est rare, moins il en faut. Et trois objets identiques, je t’en fais un meilleur.', [{ nom: 'Fusionner des objets', action: 'fusionObjets' }]),
  ]),
};

// Les cachettes des objets perdus de Coco (Corentin, 10/12/2026 ; règles : src/moteur/maman-coco.ts) : un petit objet à
// ramasser par cachette, sur les îles et dans les maisons. Une seule est montrée à la fois : celle du jour.
for (const { id, objet, c } of toutesLesCachettes()) {
  const nom = nomObjetCollection(`coco-${objet}`);
  LIEUX[c.lieu].objets.push({ ...maison(id, nom, null, c.x, c.z, 0.5, 0.5, 0.35, 'sud', { rond: true, choix: [{ nom: 'Ramasser', action: 'ramasser' }] }), objet: true, trouvaille: true });
}
// Le sac de Cocoach, caché sur l'Île Montagne (mission 5 de Saint-Barth, src/moteur/traces.ts) : la page ne le montre
// que pendant que le joueur le cherche.
{
  const t = REGLES.traces.trace;
  LIEUX[t.lieu].objets.push({ ...maison(t.id, t.nom, null, t.x, t.z, 0.5, 0.5, 0.35, 'sud', { rond: true, choix: [] }), objet: true, trouvaille: true, dialogue: { qui: t.nom, texte: 'Un vieux sac de sport, coincé sous une pierre. Il attend quelqu’un depuis longtemps.' } });
}
// L'affaire de Coco perdue par Toto (src/moteur/toto.ts) : elle peut traîner à chacune de ses cachettes ; la page n'en
// montre qu'une, et seulement pendant que le joueur la cherche.
for (const ile of REGLES.toto.iles) {
  for (let k = 0; k < REGLES.toto.cachettes; k++) {
    const c = LIEUX[ile].objets.find((o) => o.id === idToto(ile, k));
    if (c) LIEUX[ile].objets.push({ ...maison(idObjetToto(ile, k), REGLES.toto.nomObjetPerdu, null, c.x, c.z, 0.5, 0.5, 0.35, 'sud', { rond: true, choix: [{ nom: 'Ramasser', action: 'ramasser' }] }), objet: true, trouvaille: true });
  }
}
// Les petits objets cachés (Corentin, 09/12/2026 ; règles : src/moteur/objets-collection.ts) : à ramasser une fois chacun.
for (const c of objetsCaches()) {
  LIEUX[c.lieu].objets.push({ ...maison(c.id, nomObjetCollection(c.id), null, c.x, c.z, 0.5, 0.5, 0.35, 'sud', { rond: true, choix: [{ nom: 'Ramasser', action: 'ramasser' }] }), objet: true, trouvaille: true });
}
// Les étals du brocanteur (règles : src/moteur/brocanteur.ts) : un seul est montré, celui de la semaine.
for (const { id, e } of tousLesEtals()) {
  LIEUX[e.lieu].objets.push({ ...maison(id, REGLES.brocanteur.nom, null, e.x, e.z, 0.9, 0.9, 1.8, 'sud', { rond: true, choix: [{ nom: REGLES.brocanteur.textes.choisir.replace('{total}', String(REGLES.brocanteur.accepte.length * REGLES.brocanteur.parCategorie)), action: 'brocanteurEchanger' }] }), trouvaille: true });
}

// Les points de vue des sommets (Corentin, 10/12/2026 ; règles : src/moteur/relief.ts). En haut de chaque sommet,
// au bout de son sentier, une rose des vents gravée au sol de la plate-forme (on marche dessus) : sa fenêtre nomme
// le sommet et dit ce qu'on voit d'ici. Un texte par sommet (un test vérifie qu'aucun n'est oublié).
export const VUES_SOMMETS: Record<string, Record<string, string>> = {
  ile: {
    "Morne de l'est": 'Le Morne de l’est, le plus haut point de l’île. D’ici, on voit le village sur son plateau, la rade du port tout à l’ouest… et, juste en bas, côté mer, un drôle de rocher à cocotier.',
    'Morne du sud': 'Le Morne du sud. À tes pieds, la Boutique et le Kiosque du Pass ; plus loin, le pont de l’Île du Sable qui file sur la mer.',
  },
  montagne: { 'Le Sommet': 'Le Sommet, le toit de l’archipel. Par temps clair, on devine toutes les îles autour. Respire, Coach : tu l’as gravi.' },
  competition: {
    'Le Volcan': 'Le Volcan de l’Île Compétition. En bas, le Stade du Championnat et la Tour du Classement : les champions montent ici regarder le chemin parcouru.',
    'Les Pitons': 'Les Pitons. D’ici, on surveille le Village de la Saison sportive et toute la baie de l’ouest.',
  },
  sociale: { 'Falaise du nord': 'La Falaise du nord. Devant, rien que la mer et le vent du large. Derrière toi, le plateau et la Scène des Créateurs.' },
  sable: { 'Le Rocher': 'Le Rocher, le seul relief de l’Île du Sable. On voit les deux plages d’un seul coup d’œil, d’une pointe à l’autre.' },
  lutteurs: { 'Le Volcan': 'Le Volcan de l’Île des Lutteurs. À l’est, la plaine des cinq lutteurs de la semaine ; au sud, la vapeur de la source chaude.' },
  evenement: { 'Le Rocher': 'Le Rocher de l’îlet. Toute la fête est à tes pieds : le tapis du tournoi, les stands et le bateau du retour.' },
};
// La carte « USA » du hall : New York (src/monde/new-york.ts), avec les lieux utiles repris de l'archipel. Ajoutée en
// dernier : un élément repris garde son identifiant, et l'archipel reste le premier trouvé.
LIEUX[REGLES.hall.online.nexus.lieu] = construireNexus(); // le Nexus WBC, derrière la porte Online du Hall
for (const s of construireSallesNexus()) LIEUX[s.id] = s; // ses salles : Boutique, Vestiaire, Réglages, club clandestin
LIEUX.newyork = construireNewYork(LIEUX);
LIEUX.tour = construireHallTour();
LIEUX[REGLES.tour.chambre.lieu] = construireChambreTour();
for (const g of construireGares()) LIEUX[g.id] = g; // les six gares du métro de New York
for (const [id, t] of Object.entries(TERRAINS)) {
  let rang = 0;
  for (const b of t.reliefs) {
    const pf = plateforme(b);
    if (!pf) continue;
    const nom = `Point de vue · ${b.nom.replace(/'/g, '’')}`;
    // Posé à plat : il ne prend pas de place sur la plate-forme, et sa fenêtre s'ouvre dès qu'on arrive en haut.
    LIEUX[id].objets.push({ ...maison(`${id}-belvedere-${rang++}`, nom, null, pf.x, pf.z, 1.8, 1.8, 0.6, 'sud', { rond: true, plat: true }), porte: { x: pf.x, z: pf.z },
      objet: true, dialogue: { qui: nom, texte: VUES_SOMMETS[id]?.[b.nom] ?? `${b.nom}. D’ici, on voit toute l’île.` } });
  }
}

// Les lutteurs de la Tour des Champions dans les maisons (Corentin, 10/12/2026 ; règles : src/moteur/tour.ts) : un par
// maison, au nom de sa carte. Son texte et ses choix sont écrits par l'écran du monde ; cachés tant que la carte USA est fermée.
for (const h of HABITANTS_TOUR) LIEUX[h.lieu]?.objets.push(perso(h.id, `${trouverLutteur(h.carte).nom}, lutteur de la tour`, h.x, h.z, 'sud', '…'));
