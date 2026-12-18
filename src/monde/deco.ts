// Monde ouvert : la décoration des salles, en données (Corentin, 10/12/2026 : « le bâtiment est petit à l'intérieur,
// il n'y a pas de déco, les personnages sont rangés en ligne, ce n'est pas vivant »). Aucun affichage ici : la liste
// des meubles (leur taille, s'ils arrêtent le joueur), puis, salle par salle, la couleur des murs et du sol et la
// place de chaque meuble. Le dessin de chaque meuble est dans src/monde/meubles.ts.
// Déplacer un meuble = changer ses chiffres ici ; tests/deco-salles.test.ts vérifie que tout reste praticable.
//
// Des modèles 3D (fichiers GLB) remplaceront plus tard ces formes simples : chaque meuble garde donc un identifiant
// clair et ses dimensions. Les tailles du catalogue sont « à taille humaine » (une personne d'1,90 m) ; dans le monde,
// tout est grossi de GRAND (les personnages y mesurent 3,20 m).

import { REGLES } from '../moteur/config';
import type { Batiment, Lieu } from '../moteur/monde';

/** De combien un meuble du catalogue est grossi dans le monde (les personnages mesurent 3,20 m au lieu d'1,90 m). */
export const GRAND = 1.6;

// l : largeur, p : profondeur, h : hauteur (mètres, taille humaine). `solide` : le joueur le contourne.
// `rond` : un disque de diamètre l. `mural` : accroché au mur, à la hauteur `alt` ; `sol` : posé à plat, on marche dessus.
export interface Modele { nom: string; l: number; p: number; h: number; solide?: boolean; rond?: boolean; mural?: boolean; alt?: number; sol?: boolean }

export const MEUBLES = {
  // ----- Sport -----
  'tapis-lutte': { nom: 'Tapis de lutte rond (bleu, cercle orange)', l: 4, p: 4, h: 0.03, rond: true, sol: true },
  'sac-frappe': { nom: 'Sac de frappe sur potence', l: 0.7, p: 0.7, h: 2.3, solide: true, rond: true },
  halteres: { nom: 'Râtelier d’haltères', l: 1.5, p: 0.55, h: 0.95, solide: true },
  barre: { nom: 'Barre de musculation et ses disques', l: 1.7, p: 0.45, h: 0.45, solide: true },
  mannequin: { nom: 'Mannequin de lutte', l: 0.6, p: 0.6, h: 1.7, solide: true, rond: true },
  espalier: { nom: 'Espalier (échelle de gym au mur)', l: 1.3, p: 0.15, h: 2.5, mural: true, alt: 0 },
  corde: { nom: 'Corde à grimper', l: 0.3, p: 0.5, h: 2.9, mural: true, alt: 0 },
  podium: { nom: 'Podium à trois marches', l: 1.8, p: 0.7, h: 0.6, solide: true },
  'vitrine-trophees': { nom: 'Vitrine à trophées', l: 1.9, p: 0.5, h: 1.9, solide: true },
  // ----- Sièges, tables, rangements -----
  banc: { nom: 'Banc en bois', l: 1.8, p: 0.5, h: 0.5, solide: true },
  chaise: { nom: 'Chaise', l: 0.5, p: 0.5, h: 0.95, solide: true },
  pupitre: { nom: 'Pupitre d’école et son banc', l: 1.5, p: 1, h: 0.8, solide: true },
  bureau: { nom: 'Bureau (lampe, papiers)', l: 1.9, p: 0.75, h: 0.8, solide: true },
  commode: { nom: 'Commode à tiroirs', l: 1.1, p: 0.55, h: 0.95, solide: true },
  comptoir: { nom: 'Comptoir de marchand', l: 2.2, p: 0.75, h: 1.05, solide: true },
  etagere: { nom: 'Étagère de marchandises', l: 1.9, p: 0.45, h: 2.1, solide: true },
  bibliotheque: { nom: 'Bibliothèque', l: 1.9, p: 0.45, h: 2.1, solide: true },
  casiers: { nom: 'Rangée de casiers', l: 2.2, p: 0.55, h: 2.05, solide: true },
  coffre: { nom: 'Coffre en bois cerclé', l: 1, p: 0.8, h: 0.75, solide: true },
  'coffre-fort': { nom: 'Coffre-fort en acier', l: 0.9, p: 1, h: 0.8, solide: true },
  penderie: { nom: 'Penderie ouverte (tenues sur cintres)', l: 1.4, p: 0.85, h: 2.05, solide: true },
  caisse: { nom: 'Caisse en bois', l: 0.8, p: 0.8, h: 0.8, solide: true },
  caisses: { nom: 'Pile de trois caisses', l: 1.5, p: 0.8, h: 1.4, solide: true },
  tonneau: { nom: 'Tonneau', l: 0.7, p: 0.7, h: 1, solide: true, rond: true },
  panier: { nom: 'Panier à linge', l: 0.6, p: 0.6, h: 0.7, solide: true, rond: true },
  'table-presentoir': { nom: 'Table de présentation (boosters, pièces)', l: 1.7, p: 0.9, h: 0.9, solide: true },
  'stand-forain': { nom: 'Stand de forain à auvent rayé', l: 2.8, p: 1, h: 2.5, solide: true },
  // ----- Maison -----
  lit: { nom: 'Lit', l: 1.3, p: 2.2, h: 0.6, solide: true },
  canape: { nom: 'Canapé', l: 2, p: 0.85, h: 0.9, solide: true },
  'table-basse': { nom: 'Table basse', l: 1.1, p: 0.6, h: 0.45, solide: true },
  'table-journal': { nom: 'Guéridon et son journal', l: 0.75, p: 0.75, h: 0.7, solide: true },
  lampadaire: { nom: 'Lampadaire', l: 0.4, p: 0.4, h: 1.9, solide: true, rond: true },
  plante: { nom: 'Plante en pot', l: 0.55, p: 0.55, h: 1.5, solide: true, rond: true },
  miroir: { nom: 'Grand miroir sur pied', l: 1.6, p: 0.3, h: 2.1, solide: true },
  lutrin: { nom: 'Meuble bas et grand carnet ouvert', l: 1.9, p: 0.55, h: 1.4, solide: true },
  'trepied-photo': { nom: 'Appareil photo sur trépied', l: 0.55, p: 0.55, h: 1.45, solide: true, rond: true },
  'tapis-sol': { nom: 'Tapis de sol rectangulaire', l: 3, p: 2, h: 0.02, sol: true },
  'poste-creation': { nom: 'Bureau du créateur (deux écrans)', l: 2.2, p: 0.8, h: 1.45, solide: true },
  chevalet: { nom: 'Chevalet et dessin de carte', l: 0.8, p: 0.7, h: 1.8, solide: true },
  'maquette-ile': { nom: 'Maquette de l’île sur sa table', l: 1.5, p: 1.5, h: 1, solide: true },
  lavabo: { nom: 'Lavabo et son miroir', l: 1.3, p: 0.5, h: 1.9, solide: true },
  // ----- Forge -----
  enclume: { nom: 'Enclume sur son billot', l: 1.4, p: 0.8, h: 0.95, solide: true },
  foyer: { nom: 'Foyer de forge (braises, hotte, cheminée)', l: 2.4, p: 1.4, h: 3, solide: true },
  etabli: { nom: 'Établi (étau, outils)', l: 2.2, p: 0.75, h: 0.95, solide: true },
  ratelier: { nom: 'Râtelier des objets de lutteur', l: 1.9, p: 0.5, h: 2, solide: true },
  meule: { nom: 'Meule à aiguiser', l: 1, p: 0.5, h: 1, solide: true },
  lingots: { nom: 'Pile de lingots', l: 0.8, p: 0.5, h: 0.35, solide: true },
  charbon: { nom: 'Tas de charbon', l: 0.9, p: 0.9, h: 0.45, solide: true, rond: true },
  // ----- Au mur -----
  fenetre: { nom: 'Fenêtre (et sa tache de lumière au sol)', l: 1.5, p: 0.1, h: 1.3, mural: true, alt: 1.15 },
  'tableau-noir': { nom: 'Tableau noir d’école', l: 3.2, p: 0.12, h: 1.4, mural: true, alt: 0.85 },
  'tableau-affichage': { nom: 'Tableau d’affichage en liège', l: 2.5, p: 0.25, h: 2, solide: true },
  cadre: { nom: 'Cadre', l: 0.8, p: 0.06, h: 0.65, mural: true, alt: 1.55 },
  affiche: { nom: 'Affiche', l: 0.7, p: 0.04, h: 1, mural: true, alt: 1.3 },
  banderole: { nom: 'Banderole', l: 3.2, p: 0.05, h: 0.6, mural: true, alt: 2.35 },
  horloge: { nom: 'Horloge', l: 0.5, p: 0.08, h: 0.5, mural: true, alt: 2.2 },
  'etagere-murale': { nom: 'Étagère murale (coupes, livres)', l: 1.4, p: 0.28, h: 0.5, mural: true, alt: 1.6 },
  pateres: { nom: 'Patères et serviettes', l: 1.6, p: 0.15, h: 0.9, mural: true, alt: 1.1 },
  'panneau-outils': { nom: 'Panneau d’outils', l: 1.8, p: 0.08, h: 1, mural: true, alt: 1.25 },
  'lampe-murale': { nom: 'Lampe murale', l: 0.3, p: 0.3, h: 0.4, mural: true, alt: 2.1 },
} as const satisfies Record<string, Modele>;
export type IdMeuble = keyof typeof MEUBLES;

export type Face = 'sud' | 'nord' | 'est' | 'ouest';
// Un meuble posé : son modèle, sa place (le centre), le côté vers lequel il regarde, sa taille (`e` : 1 par défaut)
// et sa couleur principale s'il en change (`teinte`). `alt` : hauteur d'accroche (remplace celle du modèle).
export interface Pose { m: IdMeuble; x: number; z: number; face: Face; e?: number; teinte?: number; alt?: number }
// Les couleurs d'une salle : `mur` (le haut des murs), `bas` (le soubassement), `sol`, et `motif` (un sol à carreaux
// ou à dalles : la couleur du deuxième carreau).
export interface DecoSalle { mur: number; bas: number; sol: number; motif?: number; poses: Pose[] }

const modele = (m: IdMeuble): Modele => MEUBLES[m];
/** La place prise au sol par un meuble posé (ses côtés suivent les murs) : largeur sur x, profondeur sur z. */
export function emprise(q: Pose): { l: number; p: number; h: number } {
  const M = modele(q.m), k = GRAND * (q.e ?? 1), couche = q.face === 'est' || q.face === 'ouest';
  return { l: (couche ? M.p : M.l) * k, p: (couche ? M.l : M.p) * k, h: M.h * k };
}

// Outils pour poser un meuble : au sol (centre donné), ou contre un mur (dos au mur, il regarde la pièce).
type Plus = Pick<Pose, 'e' | 'teinte' | 'alt'>;
const pose = (m: IdMeuble, x: number, z: number, face: Face = 'sud', plus: Plus = {}): Pose => ({ m, x, z, face, ...plus });
const murs = (l: number, p: number) => {
  const dos = (m: IdMeuble, plus: Plus) => (MEUBLES[m].p * GRAND * (plus.e ?? 1)) / 2;
  return {
    nord: (m: IdMeuble, x: number, plus: Plus = {}): Pose => pose(m, x, -p / 2 + dos(m, plus), 'sud', plus),
    ouest: (m: IdMeuble, z: number, plus: Plus = {}): Pose => pose(m, -l / 2 + dos(m, plus), z, 'est', plus),
    est: (m: IdMeuble, z: number, plus: Plus = {}): Pose => pose(m, l / 2 - dos(m, plus), z, 'ouest', plus),
  };
};

// Deux plantes de part et d'autre de la porte : l'entrée se repère de loin.
const entree = (p: number): Pose[] => [pose('plante', -3.2, p / 2 - 0.75), pose('plante', 3.2, p / 2 - 0.75)];

const NX = { cyan: 0x3ee6ff, bordeaux: 0x8e2436 }; // les accents des salles du Nexus
const T = { bleu: 0x17396f, bleuClair: 0x5fb0ff, rouge: 0xe5394a, vert: 0x3fae6b, or: 0xe8b64c, orange: 0xf2a33a, violet: 0x7a5cc9, creme: 0xf4e3c1, sarcelle: 0x2a9d8f, gris: 0x6b7280 };

// La décoration de chaque salle, d'après sa taille (l, p). Le fond est au nord (z négatif), la sortie au sud.
const SALLES: Record<string, (l: number, p: number) => DecoSalle> = {
  // Le dojo : le grand tapis au centre, le coin bureau au fond à gauche, la musculation à droite, les bancs du public.
  club: (l, p) => { const M = murs(l, p); return { mur: 0xe9e2d0, bas: 0x17396f, sol: 0xb08a5a, poses: [
    pose('chaise', -10.5, -9.9),
    M.nord('vitrine-trophees', 0.5), pose('podium', 6.5, -10.3), M.nord('banderole', 3, { teinte: T.bleu }),
    M.nord('fenetre', -7.5), M.nord('fenetre', 11), M.nord('horloge', -12.6), M.nord('cadre', -2.6, { teinte: T.rouge }),
    M.nord('halteres', 11.5), M.est('espalier', -7.4), M.est('corde', -4.4), M.est('corde', -3.3), pose('barre', 11.3, -5.2),
    pose('sac-frappe', 12.4, 0.5, 'ouest'), pose('sac-frappe', 12.4, 3.6, 'ouest', { teinte: T.bleu }),
    M.ouest('banc', 5.6), M.ouest('banc', -4.6), pose('banc', -7, 10.4, 'nord'), pose('banc', 7, 10.4, 'nord'),
    pose('plante', -13.3, -10.3), pose('plante', -13.3, 10.2), pose('plante', 13.3, 10.2), ...entree(p),
    pose('mannequin', -6.5, -0.6), pose('tapis-sol', -7, 7, 'sud', { e: 0.8, teinte: T.vert }), pose('barre', -7, 7.3),
    M.ouest('cadre', -8.6, { teinte: T.or }), M.ouest('affiche', 8.6, { teinte: T.rouge }), M.est('affiche', 7.4, { teinte: T.bleu }),
  ] }; },
  // L'école : la classe à gauche (tableau noir, pupitres), le tapis d'exercice à droite, le coin lecture près de l'entrée.
  ecole: (l, p) => { const M = murs(l, p); return { mur: 0xe3efd9, bas: 0x3fae6b, sol: 0xc9a877, poses: [
    M.nord('tableau-noir', -5), M.nord('horloge', -1.2), M.nord('fenetre', 5.5), M.nord('fenetre', 8.8),
    pose('bureau', -9.2, -7.9),
    pose('tapis-sol', -5.2, -2, 'sud', { e: 1.5, teinte: 0xa9d3a0 }),
    pose('pupitre', -7.2, -3.4), pose('pupitre', -3.2, -3.4), pose('pupitre', -7.2, -0.6), pose('pupitre', -3.2, -0.6),
    pose('tapis-lutte', 5.5, -1), pose('mannequin', 2.6, -7.6),
    M.ouest('bibliotheque', 3.6), M.est('espalier', -6), M.est('corde', 3.6), M.est('banc', 5.9),
    pose('plante', 10.3, 8.3), pose('plante', -10.3, 8.3), ...entree(p),
    M.ouest('cadre', -6, { teinte: T.vert }), M.ouest('cadre', -2, { teinte: T.orange }), M.est('affiche', 0.6, { teinte: T.vert }),
  ] }; },
  // Le hall de la Tour des Champions universitaires : le tapis au centre, trois épreuves au fond, le registre de la grande montée près de l'entrée, les bancs du public.
  tour: (l, p) => { const M = murs(l, p); return { mur: 0xf1ead9, bas: 0x8c1d2b, sol: 0xc8b48a, motif: 0xb9a57c, poses: [
    pose('tapis-lutte', 0, -1), M.nord('banderole', 0, { teinte: T.rouge }), M.nord('fenetre', -8.5), M.nord('fenetre', 8.5), M.nord('horloge', -4.2),
    M.ouest('banc', 2), M.ouest('banc', 6), M.est('banc', 0), M.ouest('cadre', -2.5, { teinte: T.or }), M.est('affiche', -4.5, { teinte: T.bleu }), M.est('cadre', 6.5, { teinte: T.rouge }),
    pose('plante', -11, -9), pose('plante', 11, -9), pose('plante', -11, 9), pose('plante', 11, 9), ...entree(p),
  ] }; },
  // La forge : le foyer rougeoyant au fond, l'enclume au centre, l'établi et ses outils à gauche, les réserves à droite.
  forge: (l, p) => { const M = murs(l, p); return { mur: 0x5a524c, bas: 0x35302e, sol: 0x7a7067, motif: 0x6d645c, poses: [
    M.nord('foyer', 4.6), pose('charbon', 0.9, -7.1), pose('tonneau', -3.4, -5, 'sud', { teinte: T.bleuClair }),
    M.ouest('etabli', -1.5), M.ouest('panneau-outils', -1.5, { alt: 1.6 }), pose('lingots', -10.2, 1.6, 'est'),
    pose('meule', 8, -2.5, 'ouest'), pose('caisses', 9.5, -7.2), M.est('etagere', 3, { teinte: T.gris }),
    pose('tonneau', 10, 6.9), pose('caisse', -10.2, 6.8),
    M.nord('fenetre', -2.2), M.nord('lampe-murale', -10), M.nord('lampe-murale', 9.6), M.est('lampe-murale', -3.5), M.ouest('lampe-murale', 4.6),
  ] }; },
  // Le vestiaire : le mur de casiers au fond, deux bancs au milieu, le coin toilette à droite, les serviettes à gauche.
  vestiaire: (l, p) => { const M = murs(l, p); return { mur: 0xdcecf7, bas: 0x5fb0ff, sol: 0xd6dde3, motif: 0xc3ccd4, poses: [
    pose('banc', 2.5, -1.2), pose('banc', -1.6, 1.4),
    M.ouest('casiers', -4, { teinte: T.orange }), M.est('lavabo', -5.6), M.ouest('pateres', 0.4), pose('panier', -10.2, 0.6),
    pose('plante', 10.3, 7.3), pose('plante', -10.3, 7.3), ...entree(p),
    M.nord('fenetre', 8.6, { alt: 1.6 }), M.nord('fenetre', -8.6, { alt: 1.6 }), M.nord('banderole', 0, { teinte: T.bleu, alt: 2.4 }),
    M.est('horloge', 0.6), M.est('affiche', 6, { teinte: T.bleu }),
    pose('tapis-sol', 0, -4, 'sud', { e: 1.2, teinte: T.bleu }),
  ] }; },
  // La boutique : chaque marchand derrière son comptoir, ses étagères dans le dos ; la table des nouveautés au centre ;
  // le stand rayé des forains près de l'entrée.
  boutique: (l, p) => { const M = murs(l, p); return { mur: 0xf6e7c8, bas: 0xe5394a, sol: 0xb9895a, poses: [
    pose('comptoir', -5.2, -4.7, 'sud', { teinte: T.rouge }), M.nord('etagere', -5.2, { teinte: T.rouge }),
    pose('comptoir', 4.8, -4.7, 'sud', { teinte: T.or }), M.nord('etagere', 4.8, { teinte: T.or }),
    pose('comptoir', -8.7, -0.5, 'est', { teinte: T.vert }), M.ouest('etagere', -0.5, { teinte: T.vert }),
    pose('comptoir', 8.7, 0.5, 'ouest', { teinte: T.violet }), M.est('etagere', 0.5, { teinte: T.violet }),
    M.ouest('stand-forain', 5),
    pose('tapis-sol', 0, 1.2, 'sud', { e: 1.5, teinte: T.rouge }), pose('table-presentoir', 0, -1.2),
    M.nord('fenetre', -0.3), M.nord('fenetre', 10.4), M.nord('fenetre', -10.6),
    pose('caisses', 10.2, 6.9), pose('tonneau', 7.9, 7.1), M.est('etagere', 4.2, { teinte: T.bleuClair }),
    M.est('affiche', -4, { teinte: T.rouge }), M.ouest('affiche', -4.6, { teinte: T.or }), ...entree(p),
  ] }; },
  // La maison du lutteur : la chambre au fond à droite, le salon au centre, le coin sport près de l'entrée.
  // La chambre de l'étage 100 de la tour : le lit à gauche, la grande fenêtre au fond, le carnet à droite, un coin salon.
  'tour-chambre': (l, p) => { const M = murs(l, p); return { mur: 0xe8e2f0, bas: 0x4b3a78, sol: 0x9c7a55, poses: [
    M.nord('fenetre', 0), M.nord('fenetre', -2.6), M.nord('fenetre', 2.6), M.nord('lampe-murale', -5.6), M.nord('cadre', 5.9, { teinte: T.or }),
    pose('tapis-sol', 0, -1.2, 'sud', { teinte: T.violet }), pose('canape', 3.6, 1.4, 'ouest', { teinte: T.bleu }), pose('table-basse', 1.6, 1.4, 'est'),
    pose('lampadaire', -6, -5), M.ouest('commode', 1.5), M.est('etagere-murale', -1.5, { alt: 1.9 }), M.ouest('cadre', -2, { teinte: T.rouge }),
    pose('plante', 6, 4.8), pose('plante', -6, 4.8), ...entree(p),
  ] }; },
  lutteur: (l, p) => { const M = murs(l, p); return { mur: 0xf1dcc0, bas: 0xc98f62, sol: 0xa9794d, poses: [
    pose('chaise', 4.2, -7.4), pose('lit', 8.9, -6.2), pose('tapis-sol', 6.3, -3.4, 'sud', { e: 0.6, teinte: T.rouge }),
    pose('tapis-sol', -1.6, 0.4, 'sud', { teinte: T.bleu }), pose('canape', -3.6, 0.4, 'est', { teinte: T.rouge }), pose('table-basse', -1.3, 0.4, 'est'),
    pose('lampadaire', -3.6, -2.1), M.ouest('bibliotheque', -5), pose('halteres', -9.5, 6.7, 'est'),
    pose('plante', 9.3, 7.3), pose('plante', -9.4, -7.4), ...entree(p),
    M.nord('fenetre', 6.3), M.nord('cadre', -0.7, { teinte: T.or }), M.ouest('cadre', 1, { teinte: T.bleu }), M.est('cadre', -3.2, { teinte: T.rouge }),
    M.est('etagere-murale', 4.6, { alt: 1.9 }),
  ] }; },
  // La maison de Corentin : l'atelier du créateur (ses écrans, son chevalet, la maquette de l'île) et un coin salon.
  corentin: (l, p) => { const M = murs(l, p); return { mur: 0xf4e3c1, bas: 0x2a9d8f, sol: 0xb98f62, poses: [
    M.nord('poste-creation', 4), pose('chaise', 4, -5.9, 'nord'), pose('chevalet', 6.9, -2.4, 'ouest', { teinte: T.rouge }),
    M.ouest('bibliotheque', -3.2), pose('tapis-sol', -5, 1, 'sud', { e: 0.9, teinte: T.sarcelle }), pose('canape', -6.9, 1, 'est', { teinte: T.sarcelle }), pose('table-basse', -4.8, 1, 'est'),
    pose('maquette-ile', 3.6, 1.4), pose('lampadaire', -7.2, 3.4), pose('caisses', 6.6, 6.2), pose('plante', -7.3, -7.3), ...entree(p),
    M.nord('fenetre', -5.5), M.nord('fenetre', -0.2),
    M.est('cadre', 1.2, { teinte: T.rouge }), M.est('cadre', 3.4, { teinte: T.bleu }), M.est('affiche', -5.4, { teinte: T.or }), M.ouest('cadre', 5.6, { teinte: T.violet }),
  ] }; },
  // Le bunker : béton et métal, quelques caisses. Tout est placé par rapport aux murs (sa taille peut changer).
  bunker: (l, p) => { const M = murs(l, p); return { mur: 0x56606b, bas: 0x3a424c, sol: 0x6f747b, motif: 0x666b72, poses: [
    pose('caisses', -l / 2 + 1.5, -p / 2 + 0.9), pose('tonneau', l / 2 - 0.9, -p / 2 + 0.9, 'sud', { teinte: T.gris }),
    M.nord('lampe-murale', 0), M.ouest('lampe-murale', 0), M.est('lampe-murale', 0),
  ] }; },
  // Les salles du Nexus WBC (Corentin, 17/12/2026), style Minuit Doré : murs nuit, sol noir, un soubassement par salle
  // (src/monde/nexus.ts, GUIDE-DE-STYLE § 9). La Boutique : étagères d'or au fond, vitrine, tapis d'or.
  'nexus-salle-boutique': (l, p) => { const M = murs(l, p); return { mur: 0x141226, bas: 0xd4a43c, sol: 0x0b0912, poses: [
    M.nord('etagere', -5.4, { teinte: T.or }), M.nord('etagere', 5.4, { teinte: T.or }), M.nord('banderole', 0, { teinte: T.or, alt: 2.6 }),
    M.est('vitrine-trophees', 1.5, { teinte: T.or }), M.est('lampe-murale', -3), M.ouest('lampe-murale', -3), M.ouest('affiche', -3, { teinte: NX.cyan }),
    pose('tapis-sol', 0, 0.4, 'sud', { e: 1.3, teinte: T.or }), ...entree(p),
  ] }; },
  // Le Vestiaire : bancs face à face, patères, tapis cyan.
  'nexus-salle-vestiaire': (l, p) => { const M = murs(l, p); return { mur: 0x141226, bas: 0x9a6a1f, sol: 0x0b0912, poses: [
    pose('banc', -3.5, 0.2, 'est'), pose('banc', 3.5, 0.2, 'ouest'), M.ouest('pateres', 0), M.est('pateres', 0),
    pose('tapis-sol', 0, -1.5, 'sud', { teinte: NX.cyan }), M.ouest('lampe-murale', -4), M.est('lampe-murale', -4), ...entree(p),
  ] }; },
  // La salle de contrôle des Réglages : le grand écran au fond, les pupitres devant.
  'nexus-salle-reglages': (l, p) => { const M = murs(l, p); return { mur: 0x141226, bas: 0x2fc9e0, sol: 0x0b0912, poses: [
    M.nord('tableau-noir', 0, { teinte: 0x0d2a36, alt: 1.3 }), M.nord('horloge', -5.4, { alt: 2.7 }), M.ouest('etagere-murale', 0),
    M.ouest('bibliotheque', 2.5, { teinte: T.gris }), M.est('lampe-murale', -3), M.ouest('lampe-murale', -3),
    pose('tapis-sol', 0, 0, 'sud', { teinte: NX.cyan }), ...entree(p),
  ] }; },
  // Le club clandestin : salle basse, canapé et table, tonneau et caisses, banderole bordeaux.
  'nexus-salle-club': (l, p) => { const M = murs(l, p); return { mur: 0x141226, bas: NX.bordeaux, sol: 0x0b0912, poses: [
    pose('canape', -4.5, -5.6, 'sud', { teinte: NX.bordeaux }), pose('table-basse', -4.5, -3.6, 'est'), pose('tonneau', 8.2, -2),
    pose('caisses', 7.6, -5.6), M.nord('banderole', 2.4, { teinte: NX.bordeaux }), M.nord('lampe-murale', -4.5), M.ouest('affiche', 3, { teinte: T.or }), ...entree(p),
  ] }; },
};

// Une salle sans décoration écrite : des murs clairs, un parquet.
const SALLE_NUE: DecoSalle = { mur: 0xe8dcc8, bas: 0x8a6a4a, sol: 0xb08a5a, poses: [] };

/** La décoration d'une salle (ses couleurs, ses meubles). Un meuble qui dépasserait des murs est laissé de côté. */
// Les six gares du métro de New York : quai de dalles claires, soubassement à la couleur de la station, deux bancs.
{
  const Q = REGLES.monde.newYork.quartiers, G = REGLES.monde.newYork.metro;
  for (const g of G.stations) {
    const couleur = Q.find((q) => q.arene.id === g.arene)?.toit ?? G.gare.couleurTour;
    SALLES[g.gare] = (l, p) => { const W = murs(l, p); return { mur: 0xf4f1ea, bas: couleur, sol: 0xd6d1c4, motif: 0xc9c3b4, poses: [W.ouest('banc', -1.5), W.est('banc', -1.5), W.ouest('affiche', 1.2), W.est('affiche', 1.2), W.ouest('horloge', -3), W.est('lampe-murale', -3), W.ouest('plante', 3.4), W.est('plante', 3.4)] }; };
  }
}

export function decoDe(lieu: Pick<Lieu, 'id' | 'limite'>): DecoSalle {
  if (!lieu.limite || !SALLES[lieu.id]) return SALLE_NUE;
  const { l, p } = lieu.limite, d = SALLES[lieu.id](l, p);
  return { ...d, poses: d.poses.filter((q) => { const e = emprise(q); return Math.abs(q.x) + e.l / 2 <= l / 2 + 1e-9 && Math.abs(q.z) + e.p / 2 <= p / 2 + 1e-9; }) };
}
/** Tous les meubles écrits pour une salle, même ceux qui dépassent (pour les tests). */
export const posesEcrites = (lieu: Pick<Lieu, 'id' | 'limite'>): Pose[] => (lieu.limite && SALLES[lieu.id] ? SALLES[lieu.id](lieu.limite.l, lieu.limite.p).poses : []);

/** Les meubles qui arrêtent le joueur, sous la forme que les collisions connaissent (src/moteur/monde.ts). */
export function solidesDe(lieu: Pick<Lieu, 'id' | 'limite'>): Batiment[] {
  return decoDe(lieu).poses.filter((q) => (modele(q.m).solide ?? false)).map((q, k) => {
    const e = emprise(q);
    return { id: `deco-${lieu.id}-${k}-${q.m}`, nom: modele(q.m).nom, ecran: null, x: q.x, z: q.z, l: e.l, p: e.p, h: e.h, porte: { x: q.x, z: q.z }, ...(modele(q.m).rond ? { rond: true } : {}) };
  });
}

// Les éléments des salles (ceux de src/monde/lieux.ts, qui ouvrent une fenêtre) : le meuble qui les dessine.
// Un élément absent de cette liste garde la boîte en bois au liseré doré.
export const MEUBLE_DE: Record<string, { m: IdMeuble; teinte?: number }> = {
  'club-bureau': { m: 'bureau' }, 'club-tableau': { m: 'tableau-affichage' },
  'moi-miroir': { m: 'miroir' }, 'moi-bureau': { m: 'bureau' }, 'moi-tiroir': { m: 'commode' }, 'moi-carnet': { m: 'lutrin' },
  'moi-photo': { m: 'trepied-photo' }, 'moi-journal': { m: 'table-journal' }, 'moi-coffre': { m: 'coffre-fort' },
  'vestiaire-casiers': { m: 'casiers' }, 'vestiaire-casier-iles': { m: 'casiers', teinte: 0x2f6fb5 }, 'vestiaire-coffre': { m: 'coffre' }, 'vestiaire-tenues': { m: 'penderie' }, 'vestiaire-carnet': { m: 'lutrin' },
  'forge-enclume': { m: 'enclume' }, 'forge-ratelier': { m: 'ratelier' },
  'corentin-camera': { m: 'trepied-photo', teinte: 0xc8102e },
  // Les salles du Nexus WBC : présentoirs, miroir et casiers, pupitres de contrôle, tableau et bar du club.
  'nxb-boosters': { m: 'table-presentoir', teinte: 0xe8b64c }, 'nxb-objets': { m: 'table-presentoir', teinte: 0x3ee6ff }, 'nxb-pieces': { m: 'table-presentoir', teinte: 0xf6d27a }, 'nxb-mercato': { m: 'comptoir', teinte: 0x7a5cc9 },
  'nxv-miroir': { m: 'miroir' }, 'nxv-penderie': { m: 'penderie' }, 'nxv-casiers': { m: 'casiers', teinte: 0x3ee6ff },
  'nxr-son': { m: 'poste-creation' }, 'nxr-compte': { m: 'poste-creation' }, 'nxr-notifs': { m: 'bureau' }, 'nxr-vue': { m: 'trepied-photo', teinte: 0x3ee6ff },
  'nxc-tableau': { m: 'tableau-affichage' }, 'nxc-bar': { m: 'comptoir', teinte: 0x8e2436 },
  // Le hall de la Tour des Champions universitaires : une épreuve par meuble.
  'tour-tableau': { m: 'tableau-affichage' }, 'tour-etages': { m: 'vitrine-trophees', teinte: 0xf2a93b }, 'tour-filet': { m: 'podium', teinte: 0x8c1d2b }, 'tour-montee': { m: 'lutrin' }, 'tour-chambre-lit': { m: 'lit', teinte: 0x4b3a78 }, 'tour-chambre-carnet': { m: 'lutrin' },
};
