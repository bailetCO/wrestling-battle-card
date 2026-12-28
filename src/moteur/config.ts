// TOUS les chiffres du jeu sont ici. Pour rééquilibrer, on modifie ce fichier,
// sans toucher aux règles.

import { PRODUITS } from '../../functions/src/regles';
import type { DefAction, DefLutteur, DefNation, Famille, IdAction, Nation, NiveauCarte, NiveauPropre, Rarete } from './types';
import type { Niveau } from './ia';
import type { NiveauCerveau } from './cerveau';
import type { StyleLutte } from './styles';

// Coût de base en endurance de chaque action (avant fusion et étoiles).
// Depuis le 25/11/2026 (2e version) : le coût suit la puissance. Attaque à 1 point : 3 ; à 2 points : 4 ;
// à 4 points : 6 ; à 5 points : 8. Défense 3 (Sprawl 4), contre 6, feinte 3 (Matraquage 4).
export const ACTIONS: Record<IdAction, DefAction> = {
  attaque_base: { id: 'attaque_base', nom: 'Attaque', famille: 'attaque', cout: 4, points: 2 },
  simple_jambe: { id: 'simple_jambe', nom: 'Simple jambe', famille: 'attaque', cout: 4, points: 2 },
  double_jambe: { id: 'double_jambe', nom: 'Double jambe', famille: 'attaque', cout: 6, points: 4 },
  ceinture_arriere: { id: 'ceinture_arriere', nom: 'Ceinture arrière', famille: 'attaque', cout: 7, points: 5 },
  bras_roule: { id: 'bras_roule', nom: 'Bras roulé', famille: 'attaque', cout: 6, points: 4 },
  grande_projection: { id: 'grande_projection', nom: '1 jambe 2 jambe', famille: 'attaque', cout: 8, points: 4 }, // ex-Grande projection (09/12/2026)
  german_suplex: { id: 'german_suplex', nom: 'German suplex', famille: 'attaque', cout: 8, points: 5 },
  defense: { id: 'defense', nom: 'Défense', famille: 'defense', cout: 3, points: 0 },
  parade: { id: 'parade', nom: 'Parade', famille: 'defense', cout: 3, points: 1 },
  esquive: { id: 'esquive', nom: 'Esquive', famille: 'defense', cout: 3, points: 0 },
  sprawl: { id: 'sprawl', nom: 'Sprawl', famille: 'defense', cout: 4, points: 2 },
  contre: { id: 'contre', nom: 'Contre', famille: 'contre', cout: 6, points: 0 },
  relance: { id: 'relance', nom: 'Relance', famille: 'contre', cout: 5, points: 0 },
  feinte: { id: 'feinte', nom: 'Feinte', famille: 'feinte', cout: 3, points: 0 },
  matraquage: { id: 'matraquage', nom: 'Matraquage', famille: 'feinte', cout: 4, points: 0 },
  // Nouvelles actions (25/11/2026). Toujours les ajouter À LA FIN : le combat en ligne code les
  // actions par leur rang dans cette liste.
  bras_tire: { id: 'bras_tire', nom: 'Tirade de bras', famille: 'attaque', cout: 4, points: 2 },
  sortie_zone: { id: 'sortie_zone', nom: 'Sortie de zone', famille: 'attaque', cout: 3, points: 1 },
  cravate: { id: 'cravate', nom: 'Raffut', famille: 'contre', cout: 6, points: 0 },
  tour_hanche: { id: 'tour_hanche', nom: 'Tour de hanche', famille: 'attaque', cout: 6, points: 4 },
  changement_niveau: { id: 'changement_niveau', nom: 'Changement de niveau', famille: 'feinte', cout: 3, points: 0 },
  // Refonte du combat (Corentin, 09/12/2026) : deux actions que tous les lutteurs peuvent jouer (ACTIONS_POUR_TOUS).
  tricotage: { id: 'tricotage', nom: 'Tricotage', famille: 'feinte', cout: 2, points: 0 },
  fuite: { id: 'fuite', nom: 'Fuite stratégique', famille: 'attaque', cout: 0, points: 0 },
};

// Les actions de base que tout lutteur peut jouer, en plus des 4 actions de sa carte.
export const ACTIONS_POUR_TOUS: IdAction[] = ['tricotage', 'fuite'];

// L'action de Champion de chaque Champion du Monde de naissance, en plus de ses 8 actions.
export const ACTION_CHAMPION: Record<string, IdAction> = {
  'champion-usa': 'changement_niveau',
  'champion-russie': 'sortie_zone',
  'champion-japon': 'bras_tire',
  'champion-iran': 'cravate',
  'champion-georgie': 'tour_hanche',
  'champion-azerbaidjan': 'bras_tire',
  'champion-turquie': 'tour_hanche',
  'champion-ouzbekistan': 'cravate',
  'champion-kazakhstan': 'sortie_zone',
  'champion-kirghizistan': 'changement_niveau',
  'champion-afrique': 'sortie_zone',
  'champion-europe': 'cravate',
};

// Les nations du jeu. Pour en ajouter une : une ligne ici, ses lutteurs dans LIGNES ci-dessous,
// et (facultatif) ses couleurs et son drapeau dans page/portrait.ts. Les modes de jeu s'adaptent seuls.
export const NATIONS: DefNation[] = [
  { id: 'usa', nom: 'USA', ordreArene: 8 },
  { id: 'russie', nom: 'Russie', ordreArene: 9 },
  { id: 'japon', nom: 'Japon', ordreArene: 12 },
  { id: 'iran', nom: 'Iran', ordreArene: 4 },
  { id: 'georgie', nom: 'Géorgie', ordreArene: 5 },
  { id: 'azerbaidjan', nom: 'Azerbaïdjan', ordreArene: 10 },
  { id: 'turquie', nom: 'Turquie', ordreArene: 6 },
  { id: 'ouzbekistan', nom: 'Ouzbékistan', ordreArene: 2 },
  { id: 'kazakhstan', nom: 'Kazakhstan', ordreArene: 11 },
  { id: 'kirghizistan', nom: 'Kirghizistan', ordreArene: 3 },
  { id: 'afrique', nom: 'Afrique', ordreArene: 1 },
  { id: 'europe', nom: 'Europe', ordreArene: 7 },
];

// 120 lutteurs : 12 nations × 10 (4 communes, 3 rares, 2 épiques, 1 légendaire), 3 styles de jeu par
// nation répartis à chaque rareté. Noms fictifs et provisoires.
// Une ligne : identifiant, nom, origine, nation, style, endurance, force, récupération, rareté,
// famille spéciale, 4 actions de base (le deck par défaut), 4 déblocages (dans l'ordre des niveaux
// de rareté, chacun coûte 1 de moins que sa famille), carte débloquée dès le départ.
// Quatre familles (Corentin, 10/12/2026) : les 4 actions de base sont de 4 familles différentes (attaque, défense,
// contre, feinte), pour toutes les cartes du jeu (tests/quatre-familles.test.ts). Les 34 lutteurs qui avaient deux
// attaques en gardent une ; l'autre est passée dans leurs déblocages, à la place de l'action qui est entrée.
// Rareté = rang dans sa nation selon le taux de victoire moyen de deux simulations (ordinateur au
// hasard et ordinateur fort, des deux côtés, contre des adversaires tirés parmi les 120) ;
// fourchettes : légendaire 57,5 à 62,5 %, épique 52,5 à 57,5 %, rare 47,5 à 52,5 %, commune 42,5 à 47,5 %.
// Vérification : npm run simuler.
type Ligne = [string, string, string, Nation, string, number, number, number, Rarete, Famille, string, string, boolean];
const LIGNES: Ligne[] = [
  // ----- USA -----
  ['usa', 'Marcus Stonewell', 'USA', 'usa', 'Lutteur de pression, très physique', 67, 150, 0.31, 'legendaire', 'attaque', 'double_jambe sprawl matraquage relance', 'simple_jambe feinte defense ceinture_arriere', false],
  ['usa-7', 'Tucker Holloway', 'USA', 'usa', 'Lutteur de pression, très physique', 62, 165, 0.31, 'epique', 'attaque', 'double_jambe sprawl matraquage relance', 'simple_jambe defense feinte ceinture_arriere', false],
  ['usa-6', 'Mason Blackridge', 'USA', 'usa', 'Défenseur, un mur qui use l\'adversaire', 57, 145, 0.42, 'epique', 'defense', 'attaque_base sprawl contre matraquage', 'parade defense double_jambe relance', false],
  ['usa-9', 'Jaylen Brooks', 'USA', 'usa', 'Défenseur, un mur qui use l\'adversaire', 58, 145, 0.36, 'rare', 'defense', 'attaque_base sprawl contre matraquage', 'parade defense double_jambe relance', false],
  ['usa-5', 'Caleb Ashford', 'USA', 'usa', 'Explosif, enchaîne les attaques aux jambes', 52, 200, 0.42, 'rare', 'attaque', 'simple_jambe relance feinte sprawl', 'double_jambe esquive attaque_base matraquage', false],
  ['usa-4', 'Cameron Ashfield', 'USA', 'usa', 'Lutteur de pression, très physique', 64, 160, 0.29, 'rare', 'attaque', 'double_jambe sprawl matraquage relance', 'simple_jambe feinte defense ceinture_arriere', true],
  ['usa-defenseur', 'Tyler Monroe', 'USA', 'usa', 'Défenseur, un mur qui use l\'adversaire', 57, 140, 0.39, 'commune', 'defense', 'attaque_base sprawl contre matraquage', 'parade defense double_jambe relance', true],
  ['usa-explosif', 'Logan Steelvern', 'USA', 'usa', 'Explosif, enchaîne les attaques aux jambes', 51, 200, 0.4, 'commune', 'attaque', 'simple_jambe relance feinte sprawl', 'double_jambe esquive attaque_base matraquage', true],
  ['usa-8', 'Jayden Crosswell', 'USA', 'usa', 'Explosif, enchaîne les attaques aux jambes', 51, 195, 0.4, 'commune', 'attaque', 'simple_jambe relance feinte sprawl', 'double_jambe esquive matraquage attaque_base', true],
  ['usa-10', 'Darren Westford', 'USA', 'usa', 'Lutteur de pression, très physique', 63, 160, 0.3, 'commune', 'attaque', 'double_jambe sprawl matraquage relance', 'simple_jambe feinte defense ceinture_arriere', true],
  // ----- Russie -----
  ['russie-pression', 'Ivan Kotov', 'Russie', 'russie', 'Lutteur de pression, infatigable', 68, 175, 0.29, 'legendaire', 'attaque', 'double_jambe matraquage sprawl relance', 'ceinture_arriere defense grande_projection feinte', false],
  ['russie-5', 'Sergei Volkov', 'Russie', 'russie', 'Lutteur de pression, infatigable', 65, 160, 0.32, 'epique', 'attaque', 'double_jambe sprawl matraquage relance', 'feinte simple_jambe defense ceinture_arriere', false],
  ['russie-8', 'Boris Velkarov', 'Russie', 'russie', 'Lutteur de pression, infatigable', 65, 160, 0.32, 'epique', 'attaque', 'double_jambe sprawl matraquage relance', 'simple_jambe feinte ceinture_arriere defense', false],
  ['russie-contre', 'Pavel Zoravin', 'Russie', 'russie', 'Contre-attaquant patient', 51, 145, 0.48, 'rare', 'contre', 'attaque_base esquive contre feinte', 'parade relance simple_jambe matraquage', false],
  ['russie-6', 'Anton Zarev', 'Russie', 'russie', 'Contre-attaquant patient', 53, 145, 0.5, 'rare', 'contre', 'attaque_base esquive contre feinte', 'parade relance simple_jambe matraquage', false],
  ['russie-4', 'Dmitri Karsenov', 'Russie', 'russie', 'Technicien précis', 56, 170, 0.4, 'rare', 'contre', 'ceinture_arriere parade contre feinte', 'bras_roule relance esquive simple_jambe', true],
  ['russie', 'Alexei Volzaren', 'Russie', 'russie', 'Technicien précis', 56, 170, 0.35, 'commune', 'contre', 'ceinture_arriere parade contre feinte', 'bras_roule relance esquive simple_jambe', true],
  ['russie-9', 'Nikita Belzarin', 'Russie', 'russie', 'Contre-attaquant patient', 50, 145, 0.5, 'commune', 'contre', 'attaque_base esquive contre feinte', 'parade simple_jambe relance matraquage', true],
  ['russie-7', 'Timur Velkanov', 'Russie', 'russie', 'Technicien précis', 55, 170, 0.41, 'commune', 'contre', 'ceinture_arriere parade contre feinte', 'bras_roule relance esquive simple_jambe', true],
  ['russie-10', 'Alexei Voranek', 'Russie', 'russie', 'Technicien précis', 56, 165, 0.36, 'commune', 'contre', 'ceinture_arriere parade contre feinte', 'bras_roule relance esquive simple_jambe', true],
  // ----- Japon -----
  ['japon-5', 'Takeshi Kurogane', 'Japon', 'japon', 'Technicien, ceinture et relances', 48, 165, 0.54, 'legendaire', 'contre', 'ceinture_arriere feinte parade relance', 'contre simple_jambe esquive matraquage', false],
  ['japon-8', 'Kenzo Takemori', 'Japon', 'japon', 'Technicien, ceinture et relances', 47, 165, 0.53, 'epique', 'contre', 'ceinture_arriere feinte parade relance', 'contre simple_jambe matraquage esquive', false],
  ['japon-contre', 'Haru Kazemori', 'Japon', 'japon', 'Contre-attaquant insaisissable', 57, 140, 0.48, 'epique', 'contre', 'attaque_base esquive contre matraquage', 'relance parade feinte simple_jambe', false],
  ['japon-4', 'Ren Kazemori', 'Japon', 'japon', 'Rapide et explosif', 53, 180, 0.65, 'rare', 'feinte', 'simple_jambe feinte esquive contre', 'matraquage relance parade attaque_base', false],
  ['japon-6', 'Renji Kurozane', 'Japon', 'japon', 'Contre-attaquant insaisissable', 51, 145, 0.49, 'rare', 'contre', 'attaque_base esquive contre feinte', 'parade relance simple_jambe matraquage', false],
  ['japon-technicien', 'Kaito Arashino', 'Japon', 'japon', 'Technicien, ceinture et relances', 43, 160, 0.55, 'rare', 'contre', 'ceinture_arriere feinte parade relance', 'contre simple_jambe esquive matraquage', true],
  ['japon-10', 'Sora Takemori', 'Japon', 'japon', 'Rapide et explosif', 51, 210, 0.61, 'commune', 'feinte', 'simple_jambe feinte esquive contre', 'matraquage relance attaque_base parade', true],
  ['japon-7', 'Riku Moriyama', 'Japon', 'japon', 'Rapide et explosif', 52, 215, 0.61, 'commune', 'feinte', 'simple_jambe feinte esquive contre', 'matraquage attaque_base relance parade', true],
  ['japon-9', 'Daichi Kazehara', 'Japon', 'japon', 'Contre-attaquant insaisissable', 51, 140, 0.5, 'commune', 'contre', 'attaque_base esquive contre feinte', 'parade relance matraquage simple_jambe', true],
  ['japon', 'Haruto Mizunari', 'Japon', 'japon', 'Rapide et explosif', 51, 210, 0.64, 'commune', 'feinte', 'simple_jambe feinte esquive contre', 'matraquage relance attaque_base parade', true],
  // ----- Iran -----
  ['iran-2', 'Kian Rostavari', 'Iran', 'iran', 'Lutteur de pression, très physique', 67, 160, 0.31, 'legendaire', 'attaque', 'double_jambe sprawl matraquage relance', 'simple_jambe defense feinte ceinture_arriere', false],
  ['iran-10', 'Kian Mehravan', 'Iran', 'iran', 'Poids lourd, suplex dévastateur', 58, 240, 0.44, 'epique', 'attaque', 'german_suplex defense matraquage contre', 'grande_projection sprawl ceinture_arriere relance', false],
  ['iran-1', 'Farhad Zandavar', 'Iran', 'iran', 'Poids lourd, suplex dévastateur', 58, 240, 0.45, 'epique', 'attaque', 'german_suplex defense matraquage contre', 'grande_projection sprawl relance ceinture_arriere', false],
  ['iran-5', 'Reza Navzaren', 'Iran', 'iran', 'Lutteur de pression, très physique', 63, 155, 0.32, 'rare', 'attaque', 'double_jambe sprawl matraquage relance', 'simple_jambe feinte defense ceinture_arriere', false],
  ['iran-8', 'Reza Mousavi', 'Iran', 'iran', 'Lutteur de pression, très physique', 64, 165, 0.28, 'rare', 'attaque', 'double_jambe sprawl matraquage relance', 'simple_jambe defense feinte ceinture_arriere', false],
  ['iran-7', 'Arman Navid', 'Iran', 'iran', 'Poids lourd, suplex dévastateur', 56, 230, 0.45, 'rare', 'attaque', 'german_suplex defense matraquage contre', 'grande_projection sprawl ceinture_arriere relance', true],
  ['iran-9', 'Reza Mehradin', 'Iran', 'iran', 'Technicien précis', 53, 170, 0.38, 'commune', 'contre', 'ceinture_arriere parade contre feinte', 'bras_roule relance esquive simple_jambe', true],
  ['iran-3', 'Arash Zandivar', 'Iran', 'iran', 'Technicien précis', 56, 170, 0.36, 'commune', 'contre', 'ceinture_arriere parade contre feinte', 'bras_roule relance esquive simple_jambe', true],
  ['iran-4', 'Arash Mehravan', 'Iran', 'iran', 'Poids lourd, suplex dévastateur', 54, 235, 0.41, 'commune', 'attaque', 'german_suplex defense matraquage contre', 'grande_projection ceinture_arriere sprawl relance', true],
  ['iran-6', 'Reza Kaviranel', 'Iran', 'iran', 'Technicien précis', 55, 170, 0.37, 'commune', 'contre', 'ceinture_arriere parade contre feinte', 'bras_roule esquive relance simple_jambe', true],
  // ----- Géorgie -----
  ['georgie-2', 'Levan Kvaratskhelia', 'Géorgie', 'georgie', 'Poids lourd, suplex dévastateur', 59, 240, 0.42, 'legendaire', 'attaque', 'german_suplex defense matraquage contre', 'grande_projection sprawl relance ceinture_arriere', false],
  ['georgie-5', 'Davit Kordaneli', 'Géorgie', 'georgie', 'Poids lourd, suplex dévastateur', 56, 235, 0.46, 'epique', 'attaque', 'german_suplex defense matraquage contre', 'grande_projection ceinture_arriere sprawl relance', false],
  ['georgie-1', 'Luka Meskari', 'Géorgie', 'georgie', 'Puissant et athlétique', 58, 215, 0.49, 'epique', 'attaque', 'grande_projection sprawl feinte relance', 'double_jambe bras_roule defense german_suplex', false],
  ['georgie-8', 'Davit Karsheli', 'Géorgie', 'georgie', 'Poids lourd, suplex dévastateur', 55, 240, 0.42, 'rare', 'attaque', 'german_suplex defense matraquage contre', 'sprawl grande_projection ceinture_arriere relance', false],
  ['georgie-9', 'Levan Tseradeli', 'Géorgie', 'georgie', 'Technicien, ceinture et relances', 43, 155, 0.55, 'rare', 'contre', 'ceinture_arriere feinte parade relance', 'contre esquive simple_jambe matraquage', false],
  ['georgie-6', 'Giorgi Vardaneli', 'Géorgie', 'georgie', 'Technicien, ceinture et relances', 45, 160, 0.54, 'rare', 'contre', 'ceinture_arriere feinte parade relance', 'contre esquive simple_jambe matraquage', true],
  ['georgie-3', 'Giorgi Kvaratskheli', 'Géorgie', 'georgie', 'Technicien, ceinture et relances', 42, 160, 0.54, 'commune', 'contre', 'ceinture_arriere feinte parade relance', 'contre simple_jambe esquive matraquage', true],
  ['georgie-10', 'Luka Makhareli', 'Géorgie', 'georgie', 'Puissant et athlétique', 54, 235, 0.48, 'commune', 'attaque', 'grande_projection sprawl feinte relance', 'bras_roule double_jambe defense german_suplex', true],
  ['georgie-7', 'Nika Darsveli', 'Géorgie', 'georgie', 'Puissant et athlétique', 53, 240, 0.48, 'commune', 'attaque', 'grande_projection sprawl feinte relance', 'double_jambe bras_roule german_suplex defense', true],
  ['georgie-4', 'Lasha Bakurveli', 'Géorgie', 'georgie', 'Puissant et athlétique', 54, 230, 0.51, 'commune', 'attaque', 'grande_projection sprawl feinte relance', 'bras_roule double_jambe defense german_suplex', true],
  // ----- Azerbaïdjan -----
  ['azerbaidjan-1', 'Elvin Narzade', 'Azerbaïdjan', 'azerbaidjan', 'Explosif, enchaîne les attaques aux jambes', 53, 195, 0.43, 'legendaire', 'attaque', 'simple_jambe relance feinte sprawl', 'double_jambe esquive attaque_base matraquage', false],
  ['azerbaidjan-10', 'Emin Zardanel', 'Azerbaïdjan', 'azerbaidjan', 'Explosif, enchaîne les attaques aux jambes', 54, 190, 0.41, 'epique', 'attaque', 'simple_jambe relance feinte sprawl', 'double_jambe esquive matraquage attaque_base', false],
  ['azerbaidjan-4', 'Tural Arazli', 'Azerbaïdjan', 'azerbaidjan', 'Explosif, enchaîne les attaques aux jambes', 55, 195, 0.39, 'epique', 'attaque', 'simple_jambe relance feinte sprawl', 'double_jambe esquive attaque_base matraquage', false],
  ['azerbaidjan-9', 'Murad Zervanel', 'Azerbaïdjan', 'azerbaidjan', 'Équilibré, solide partout', 54, 165, 0.45, 'rare', 'defense', 'attaque_base defense feinte contre', 'simple_jambe parade matraquage relance', false],
  ['azerbaidjan-6', 'Azad Kerimzal', 'Azerbaïdjan', 'azerbaidjan', 'Équilibré, solide partout', 54, 165, 0.4, 'rare', 'defense', 'attaque_base defense feinte contre', 'simple_jambe parade relance matraquage', false],
  ['azerbaidjan-3', 'Nijat Kazveri', 'Azerbaïdjan', 'azerbaidjan', 'Équilibré, solide partout', 55, 165, 0.44, 'rare', 'defense', 'attaque_base defense feinte contre', 'simple_jambe parade matraquage relance', true],
  ['azerbaidjan-2', 'Kamran Vezari', 'Azerbaïdjan', 'azerbaidjan', 'Contre-attaquant patient', 52, 150, 0.47, 'commune', 'contre', 'attaque_base esquive contre feinte', 'parade simple_jambe relance matraquage', true],
  ['azerbaidjan-7', 'Rashad Alverzan', 'Azerbaïdjan', 'azerbaidjan', 'Explosif, enchaîne les attaques aux jambes', 51, 200, 0.39, 'commune', 'attaque', 'simple_jambe relance feinte sprawl', 'double_jambe esquive attaque_base matraquage', true],
  ['azerbaidjan-5', 'Orkhan Velzari', 'Azerbaïdjan', 'azerbaidjan', 'Contre-attaquant patient', 51, 150, 0.5, 'commune', 'contre', 'attaque_base esquive contre feinte', 'parade relance simple_jambe matraquage', true],
  ['azerbaidjan-8', 'Farid Zeyran', 'Azerbaïdjan', 'azerbaidjan', 'Contre-attaquant patient', 51, 150, 0.49, 'commune', 'contre', 'attaque_base esquive contre feinte', 'relance parade simple_jambe matraquage', true],
  // ----- Turquie -----
  ['turquie-1', 'Ozan Karaberen', 'Turquie', 'turquie', 'Lutteur de pression, très physique', 65, 160, 0.34, 'legendaire', 'attaque', 'double_jambe sprawl matraquage relance', 'simple_jambe feinte ceinture_arriere defense', false],
  ['turquie-3', 'Emre Yildizhan', 'Turquie', 'turquie', 'Technicien, feintes et ceintures', 57, 165, 0.43, 'epique', 'feinte', 'simple_jambe contre parade feinte', 'attaque_base esquive bras_roule matraquage', false],
  ['turquie-4', 'Burak Demirven', 'Turquie', 'turquie', 'Lutteur de pression, très physique', 66, 155, 0.3, 'epique', 'attaque', 'double_jambe sprawl matraquage relance', 'feinte simple_jambe defense ceinture_arriere', false],
  ['turquie-10', 'Kerem Aydorel', 'Turquie', 'turquie', 'Lutteur de pression, très physique', 62, 160, 0.32, 'rare', 'attaque', 'double_jambe sprawl matraquage relance', 'simple_jambe defense feinte ceinture_arriere', false],
  ['turquie-5', 'Mert Yalderen', 'Turquie', 'turquie', 'Défenseur, immense réserve d\'énergie', 62, 155, 0.35, 'rare', 'defense', 'bras_roule sprawl contre feinte', 'parade relance defense matraquage', false],
  ['turquie-6', 'Cem Toprakel', 'Turquie', 'turquie', 'Technicien, feintes et ceintures', 53, 165, 0.44, 'rare', 'feinte', 'simple_jambe contre parade feinte', 'attaque_base esquive matraquage bras_roule', true],
  ['turquie-7', 'Tolga Yildarven', 'Turquie', 'turquie', 'Lutteur de pression, très physique', 63, 155, 0.31, 'commune', 'attaque', 'double_jambe sprawl matraquage relance', 'simple_jambe feinte ceinture_arriere defense', true],
  ['turquie-9', 'Deniz Akveren', 'Turquie', 'turquie', 'Technicien, feintes et ceintures', 51, 155, 0.46, 'commune', 'feinte', 'simple_jambe contre parade feinte', 'attaque_base esquive bras_roule matraquage', true],
  ['turquie-2', 'Emir Karatay', 'Turquie', 'turquie', 'Défenseur, immense réserve d\'énergie', 62, 155, 0.35, 'commune', 'defense', 'bras_roule sprawl contre feinte', 'parade defense relance matraquage', true],
  ['turquie-8', 'Selim Karaveren', 'Turquie', 'turquie', 'Défenseur, immense réserve d\'énergie', 61, 160, 0.38, 'commune', 'defense', 'bras_roule sprawl contre feinte', 'parade defense matraquage relance', true],
  // ----- Ouzbékistan -----
  ['ouzbekistan-3', 'Jasur Rakhimel', 'Ouzbékistan', 'ouzbekistan', 'Explosif, feintes et bras roulés', 59, 180, 0.49, 'legendaire', 'feinte', 'simple_jambe feinte esquive relance', 'bras_roule double_jambe matraquage sprawl', false],
  ['ouzbekistan-6', 'Dilshod Akhvarel', 'Ouzbékistan', 'ouzbekistan', 'Explosif, feintes et bras roulés', 56, 185, 0.52, 'epique', 'feinte', 'simple_jambe feinte esquive relance', 'double_jambe bras_roule matraquage sprawl', false],
  ['ouzbekistan-1', 'Javokhir Rashidov', 'Ouzbékistan', 'ouzbekistan', 'Puissant et athlétique', 59, 235, 0.5, 'epique', 'attaque', 'grande_projection sprawl feinte relance', 'double_jambe bras_roule defense german_suplex', false],
  ['ouzbekistan-7', 'Bakhrom Tavren', 'Ouzbékistan', 'ouzbekistan', 'Puissant et athlétique', 55, 235, 0.5, 'rare', 'attaque', 'grande_projection sprawl feinte relance', 'double_jambe defense bras_roule german_suplex', false],
  ['ouzbekistan-2', 'Timur Zarvani', 'Ouzbékistan', 'ouzbekistan', 'Technicien précis', 57, 165, 0.36, 'rare', 'contre', 'ceinture_arriere parade contre feinte', 'bras_roule esquive relance simple_jambe', false],
  ['ouzbekistan-10', 'Rustam Bekzarel', 'Ouzbékistan', 'ouzbekistan', 'Puissant et athlétique', 55, 240, 0.5, 'rare', 'attaque', 'grande_projection sprawl feinte relance', 'double_jambe bras_roule defense german_suplex', true],
  ['ouzbekistan-9', 'Bekzod Nurakov', 'Ouzbékistan', 'ouzbekistan', 'Explosif, feintes et bras roulés', 54, 175, 0.49, 'commune', 'feinte', 'simple_jambe feinte esquive relance', 'double_jambe bras_roule matraquage sprawl', true],
  ['ouzbekistan-4', 'Sardor Mirzavel', 'Ouzbékistan', 'ouzbekistan', 'Puissant et athlétique', 54, 230, 0.49, 'commune', 'attaque', 'grande_projection sprawl feinte relance', 'double_jambe defense bras_roule german_suplex', true],
  ['ouzbekistan-5', 'Otabek Mirzanel', 'Ouzbékistan', 'ouzbekistan', 'Technicien précis', 54, 170, 0.37, 'commune', 'contre', 'ceinture_arriere parade contre feinte', 'relance bras_roule esquive simple_jambe', true],
  ['ouzbekistan-8', 'Ulugbek Ravzani', 'Ouzbékistan', 'ouzbekistan', 'Technicien précis', 54, 165, 0.37, 'commune', 'contre', 'ceinture_arriere parade contre feinte', 'bras_roule esquive relance simple_jambe', true],
  // ----- Kazakhstan -----
  ['kazakhstan-2', 'Arlan Sarybek', 'Kazakhstan', 'kazakhstan', 'Défenseur, un mur qui use l\'adversaire', 61, 140, 0.4, 'legendaire', 'defense', 'attaque_base sprawl contre matraquage', 'parade defense double_jambe relance', false],
  ['kazakhstan-3', 'Arsen Zhetarov', 'Kazakhstan', 'kazakhstan', 'Explosif, enchaîne les attaques aux jambes', 54, 195, 0.41, 'epique', 'attaque', 'simple_jambe relance feinte sprawl', 'double_jambe esquive attaque_base matraquage', false],
  ['kazakhstan-5', 'Nurlan Bekzaren', 'Kazakhstan', 'kazakhstan', 'Défenseur, un mur qui use l\'adversaire', 58, 150, 0.42, 'epique', 'defense', 'attaque_base sprawl contre matraquage', 'parade defense double_jambe relance', false],
  ['kazakhstan-1', 'Askar Nurzhanek', 'Kazakhstan', 'kazakhstan', 'Poids lourd, suplex dévastateur', 58, 230, 0.41, 'rare', 'attaque', 'german_suplex defense matraquage contre', 'sprawl grande_projection ceinture_arriere relance', false],
  ['kazakhstan-4', 'Aldar Bektemir', 'Kazakhstan', 'kazakhstan', 'Poids lourd, suplex dévastateur', 54, 230, 0.46, 'rare', 'attaque', 'german_suplex defense matraquage contre', 'grande_projection sprawl relance ceinture_arriere', false],
  ['kazakhstan-6', 'Alikhan Tursanek', 'Kazakhstan', 'kazakhstan', 'Explosif, enchaîne les attaques aux jambes', 52, 195, 0.4, 'rare', 'attaque', 'simple_jambe relance feinte sprawl', 'double_jambe esquive attaque_base matraquage', true],
  ['kazakhstan-7', 'Barys Tulegen', 'Kazakhstan', 'kazakhstan', 'Poids lourd, suplex dévastateur', 53, 240, 0.45, 'commune', 'attaque', 'german_suplex defense matraquage contre', 'grande_projection ceinture_arriere sprawl relance', true],
  ['kazakhstan-9', 'Nurlan Zhaksylyk', 'Kazakhstan', 'kazakhstan', 'Explosif, enchaîne les attaques aux jambes', 50, 195, 0.41, 'commune', 'attaque', 'simple_jambe relance feinte sprawl', 'double_jambe esquive attaque_base matraquage', true],
  ['kazakhstan-8', 'Damir Altayven', 'Kazakhstan', 'kazakhstan', 'Défenseur, un mur qui use l\'adversaire', 56, 145, 0.38, 'commune', 'defense', 'attaque_base sprawl contre matraquage', 'parade defense double_jambe relance', true],
  ['kazakhstan-10', 'Bauran Sarybek', 'Kazakhstan', 'kazakhstan', 'Poids lourd, suplex dévastateur', 52, 235, 0.45, 'commune', 'attaque', 'german_suplex defense matraquage contre', 'grande_projection sprawl ceinture_arriere relance', true],
  // ----- Kirghizistan -----
  ['kirghizistan-1', 'Almaz Terekov', 'Kirghizistan', 'kirghizistan', 'Rapide et explosif', 55, 215, 0.65, 'legendaire', 'feinte', 'simple_jambe feinte esquive contre', 'relance matraquage attaque_base parade', false],
  ['kirghizistan-5', 'Erlan Toktosunov', 'Kirghizistan', 'kirghizistan', 'Équilibré, solide partout', 58, 165, 0.4, 'epique', 'defense', 'attaque_base defense feinte contre', 'simple_jambe parade matraquage relance', false],
  ['kirghizistan-8', 'Ermek Ak-Toren', 'Kirghizistan', 'kirghizistan', 'Équilibré, solide partout', 56, 165, 0.44, 'epique', 'defense', 'attaque_base defense feinte contre', 'simple_jambe parade relance matraquage', false],
  ['kirghizistan-4', 'Aibek Tashven', 'Kirghizistan', 'kirghizistan', 'Rapide et explosif', 54, 180, 0.61, 'rare', 'feinte', 'simple_jambe feinte esquive contre', 'matraquage relance attaque_base parade', false],
  ['kirghizistan-6', 'Nurlan Temirbek', 'Kirghizistan', 'kirghizistan', 'Défenseur, immense réserve d\'énergie', 63, 150, 0.35, 'rare', 'defense', 'bras_roule sprawl contre feinte', 'parade defense relance matraquage', false],
  ['kirghizistan-2', 'Nursultan Akverek', 'Kirghizistan', 'kirghizistan', 'Équilibré, solide partout', 55, 165, 0.42, 'rare', 'defense', 'attaque_base defense feinte contre', 'simple_jambe parade matraquage relance', true],
  ['kirghizistan-9', 'Temirlan Arzakev', 'Kirghizistan', 'kirghizistan', 'Défenseur, immense réserve d\'énergie', 61, 150, 0.35, 'commune', 'defense', 'bras_roule sprawl contre feinte', 'parade defense relance matraquage', true],
  ['kirghizistan-7', 'Aibek Saryven', 'Kirghizistan', 'kirghizistan', 'Rapide et explosif', 52, 210, 0.64, 'commune', 'feinte', 'simple_jambe feinte esquive contre', 'matraquage relance attaque_base parade', true],
  ['kirghizistan-3', 'Kubat Arkenov', 'Kirghizistan', 'kirghizistan', 'Défenseur, immense réserve d\'énergie', 61, 155, 0.39, 'commune', 'defense', 'bras_roule sprawl contre feinte', 'parade defense matraquage relance', true],
  ['kirghizistan-10', 'Azamat Kervan', 'Kirghizistan', 'kirghizistan', 'Rapide et explosif', 51, 210, 0.61, 'commune', 'feinte', 'simple_jambe feinte esquive contre', 'matraquage relance attaque_base parade', true],
  // ----- Afrique -----
  ['afrique-4', 'Bakary N’Dale', 'Sénégal', 'afrique', 'Puissant et athlétique', 58, 240, 0.5, 'legendaire', 'attaque', 'grande_projection sprawl feinte relance', 'double_jambe bras_roule german_suplex defense', false],
  ['afrique', 'Amadou Kassaré', 'Afrique', 'afrique', 'Puissant et athlétique', 56, 240, 0.53, 'epique', 'attaque', 'grande_projection sprawl feinte relance', 'double_jambe bras_roule defense german_suplex', false],
  ['afrique-explosif', 'Sékou Damaré', 'Afrique', 'afrique', 'Explosif, feintes et bras roulés', 56, 180, 0.51, 'epique', 'feinte', 'simple_jambe feinte esquive relance', 'double_jambe bras_roule matraquage sprawl', false],
  ['afrique-5', 'Idriss Kévaré', 'Ghana', 'afrique', 'Explosif, feintes et bras roulés', 54, 175, 0.52, 'rare', 'feinte', 'simple_jambe feinte esquive relance', 'double_jambe bras_roule matraquage sprawl', false],
  ['afrique-defenseur', 'Issa Dambaré', 'Afrique', 'afrique', 'Défenseur, immense réserve d\'énergie', 62, 155, 0.37, 'rare', 'defense', 'bras_roule sprawl contre feinte', 'parade defense relance matraquage', false],
  ['afrique-9', 'Ousmane Tiraré', 'Sénégal', 'afrique', 'Défenseur, immense réserve d\'énergie', 62, 155, 0.36, 'rare', 'defense', 'bras_roule sprawl contre feinte', 'parade relance defense matraquage', true],
  ['afrique-8', 'Koffi Banzaré', 'Cameroun', 'afrique', 'Explosif, feintes et bras roulés', 53, 185, 0.53, 'commune', 'feinte', 'simple_jambe feinte esquive relance', 'double_jambe matraquage bras_roule sprawl', true],
  ['afrique-10', 'Moussa Darsané', 'Côte d\'Ivoire', 'afrique', 'Puissant et athlétique', 53, 240, 0.48, 'commune', 'attaque', 'grande_projection sprawl feinte relance', 'double_jambe bras_roule defense german_suplex', true],
  ['afrique-6', 'Lamine N’Darven', 'Nigeria', 'afrique', 'Défenseur, immense réserve d\'énergie', 62, 155, 0.35, 'commune', 'defense', 'bras_roule sprawl contre feinte', 'parade defense relance matraquage', true],
  ['afrique-7', 'Malick Sombaré', 'Sénégal', 'afrique', 'Puissant et athlétique', 54, 240, 0.49, 'commune', 'attaque', 'grande_projection sprawl feinte relance', 'double_jambe defense bras_roule german_suplex', true],
  // ----- Europe -----
  ['europe-technicien', 'Mathis Valcourt', 'Europe', 'europe', 'Technicien, feintes et ceintures', 57, 160, 0.43, 'legendaire', 'feinte', 'simple_jambe contre parade feinte', 'attaque_base esquive bras_roule matraquage', false],
  ['europe-puissant', 'Viktor Eisenvar', 'Europe', 'europe', 'Poids lourd, suplex dévastateur', 58, 240, 0.43, 'epique', 'attaque', 'german_suplex defense matraquage contre', 'grande_projection sprawl ceinture_arriere relance', false],
  ['europe-4', 'Adrian Valdoren', 'France', 'europe', 'Équilibré, solide partout', 55, 160, 0.43, 'epique', 'defense', 'attaque_base defense feinte contre', 'simple_jambe parade matraquage relance', false],
  ['europe', 'Lukas Müller', 'Europe', 'europe', 'Équilibré, solide partout', 55, 165, 0.42, 'rare', 'defense', 'attaque_base defense feinte contre', 'simple_jambe parade matraquage relance', false],
  ['europe-6', 'Armand Valtoren', 'Italie', 'europe', 'Poids lourd, suplex dévastateur', 57, 230, 0.43, 'rare', 'attaque', 'german_suplex defense matraquage contre', 'grande_projection sprawl ceinture_arriere relance', false],
  ['europe-5', 'Leon Vossner', 'Allemagne', 'europe', 'Technicien, feintes et ceintures', 53, 165, 0.44, 'rare', 'feinte', 'simple_jambe contre parade feinte', 'attaque_base esquive matraquage bras_roule', true],
  ['europe-8', 'Elias Varden', 'Suisse', 'europe', 'Technicien, feintes et ceintures', 52, 160, 0.42, 'commune', 'feinte', 'simple_jambe contre parade feinte', 'attaque_base bras_roule esquive matraquage', true],
  ['europe-9', 'Erik Nordvahl', 'France', 'europe', 'Poids lourd, suplex dévastateur', 54, 230, 0.43, 'commune', 'attaque', 'german_suplex defense matraquage contre', 'grande_projection sprawl ceinture_arriere relance', true],
  ['europe-10', 'Viktor Arden', 'Belgique', 'europe', 'Équilibré, solide partout', 52, 165, 0.4, 'commune', 'defense', 'attaque_base defense feinte contre', 'simple_jambe parade matraquage relance', true],
  ['europe-7', 'Lukas Reinhardt', 'France', 'europe', 'Équilibré, solide partout', 52, 170, 0.4, 'commune', 'defense', 'attaque_base defense feinte contre', 'simple_jambe parade matraquage relance', true],
];

// Action de Champion : chaque carte qui devient Champion du Monde par fusion débloque une nouvelle
// action en plus de ses 8 (comme la 9e action des cartes Champion du Monde de naissance).
// Elle dépend de la rareté de départ et du style : actions simples pour les communes et les rares,
// actions fortes pour les épiques et les légendaires.
export function actionChampionPour(style: string, rarete: Rarete): IdAction {
  const st = style.toLowerCase();
  const a = (...mots: string[]) => mots.some((m) => st.includes(m));
  if (rarete === 'commune' || rarete === 'rare') {
    return a('poids lourd', 'puissant', 'pression', 'défenseur') ? 'sortie_zone' : 'bras_tire';
  }
  if (a('poids lourd', 'puissant', 'ceinture et relances')) return 'tour_hanche';
  if (a('contre-attaquant', 'défenseur', 'équilibré', 'technicien précis')) return 'cravate';
  return 'changement_niveau';
}

export const LUTTEURS: DefLutteur[] = LIGNES.map(([id, nom, origine, nation, style, enduranceMax, force, recuperation, rarete, familleSpeciale, a, d, depart]) => {
  const actions = a.split(' ') as IdAction[];
  return {
    id, nom, origine, nation, style, enduranceMax, force, recuperation, rarete, familleSpeciale, depart,
    actions, actionsPossibles: actions, deblocages: d.split(' ') as IdAction[],
    actionChampion: actionChampionPour(style, rarete),
  };
});

// 12 cartes Champion du Monde de naissance, une par nation (rareté « champion »). Verrouillées :
// jamais dans les boosters ni dans l'arène ; gagnées en fin de saison sportive ou achetées 200 $.
// Elles reprennent le style, les actions et la récupération de la légendaire de leur nation, avec
// plus d'endurance et de force (équilibrage par simulation : environ 65 % de victoires).
// [id, nom, origine, endurance, force, légendaire de référence]
const LIGNES_CHAMPIONS: [string, string, string, number, number, string][] = [
  ['champion-usa', 'Brody Callahan', 'USA', 69, 158, 'usa'],
  ['champion-russie', 'Aleksandr Voronine', 'Russie', 71, 184, 'russie-pression'],
  ['champion-japon', 'Takeru Hoshino', 'Japon', 49, 173, 'japon-5'],
  ['champion-iran', 'Kourosh Rahimzadeh', 'Iran', 70, 160, 'iran-2'],
  ['champion-georgie', 'Nodar Kvachadze', 'Géorgie', 62, 252, 'georgie-2'],
  ['champion-azerbaidjan', 'Ilkin Mammadzade', 'Azerbaïdjan', 56, 195, 'azerbaidjan-1'],
  ['champion-turquie', 'Selim Karadağ', 'Turquie', 66, 168, 'turquie-1'],
  ['champion-ouzbekistan', 'Rustamjon Toshpulatov', 'Ouzbékistan', 64, 180, 'ouzbekistan-3'],
  ['champion-kazakhstan', 'Nurbol Zhanuzakov', 'Kazakhstan', 61, 147, 'kazakhstan-2'],
  ['champion-kirghizistan', 'Bakytbek Asanov', 'Kirghizistan', 59, 226, 'kirghizistan-1'],
  ['champion-afrique', 'Mamadou Diagne', 'Sénégal', 60, 252, 'afrique-4'],
  ['champion-europe', 'Maxime Verdier', 'France', 61, 168, 'europe-technicien'],
];
export const CHAMPIONS: DefLutteur[] = LIGNES_CHAMPIONS.map(([id, nom, origine, enduranceMax, force, ref]) => {
  const l = LUTTEURS.find((x) => x.id === ref)!;
  return { ...l, id, nom, origine, enduranceMax, force, rarete: 'champion', depart: false, actions: [...l.actions], actionsPossibles: [...l.actions], deblocages: [...l.deblocages], actionChampion: ACTION_CHAMPION[id] };
});
export const estChampion = (id: string) => id.startsWith('champion-');

// Carte secrète : Darius Westrell, le mentor du mode histoire (ancien champion du monde poids lourd).
// Champion du Monde de naissance, gagnée seulement en terminant le mode histoire, avec 2 étoiles
// tirées au hasard ce jour-là. Jamais dans les boosters, l'arène, la boutique ni les fins de saison.
// Style de la légendaire des USA (lutteur de pression), plus d'endurance et de force.
export const ID_DARIUS = 'darius';
export const DARIUS: DefLutteur = (() => {
  const l = LUTTEURS.find((x) => x.id === 'usa')!;
  return {
    ...l, id: ID_DARIUS, nom: 'Darius Westrell', origine: 'USA', enduranceMax: 72, force: 165, rarete: 'champion', depart: false,
    actions: [...l.actions], actionsPossibles: [...l.actions], deblocages: [...l.deblocages], actionChampion: 'tour_hanche',
  };
})();
export const ETOILES_DARIUS = 2; // étoiles offertes avec la carte, sur 2 actions différentes

// Lutteur spécial pour les tests : Cocoach, déjà Champion du Monde, avec les meilleures statistiques
// du jeu (le maximum des 132 cartes pour chacune). Hors collection, boosters et arène ; choisissable
// seulement contre l'ordinateur, jamais en ligne.
export const ID_LUTTEUR_TEST = 'cocoach-test';
export const LUTTEUR_TEST: DefLutteur = {
  id: ID_LUTTEUR_TEST, nom: 'Cocoach (test)', origine: 'France', nation: 'europe', style: 'Champion du Monde, lutteur de test',
  enduranceMax: Math.max(...LUTTEURS.map((l) => l.enduranceMax), ...CHAMPIONS.map((l) => l.enduranceMax)),
  force: Math.max(...LUTTEURS.map((l) => l.force), ...CHAMPIONS.map((l) => l.force)),
  recuperation: Math.max(...LUTTEURS.map((l) => l.recuperation), ...CHAMPIONS.map((l) => l.recuperation)),
  rarete: 'legendaire', familleSpeciale: 'feinte',
  actions: ['contre', 'ceinture_arriere', 'parade', 'feinte'],
  deblocages: ['simple_jambe', 'esquive', 'bras_roule', 'matraquage'],
  // Toutes les actions du jeu, pour tester les combos et les nouvelles actions.
  actionsPossibles: Object.keys(ACTIONS) as IdAction[],
};

// Nom affiché d'une action. Le jeu est entièrement en français : toutes les nations utilisent le
// même nom (plus tard, un choix de langue traduira tout le jeu, noms des actions compris).
export function nomLocal(_nation: string, action: IdAction): string {
  return ACTIONS[action].nom;
}

// Qui bat qui (hors cas particulier « contre contre attaque » et « même famille »).
// Le contre bat aussi l'attaque (voir duel dans combat.ts).
export const BAT: Record<Famille, Famille[]> = {
  attaque: ['feinte'],
  defense: ['attaque'],
  contre: ['defense'],
  feinte: ['contre', 'defense'],
};

export type RecompensePass = { dollars?: number; boosters?: number; boostersRares?: number; boostersEpiques?: number };

export const REGLES = {
  // « Or & Émail », audit premium du 13/12/2026 (src/page/or-email.ts, docs/studio/GUIDE-DE-STYLE.md) :
  // - machine : le texte des bulles qui s'écrit ; pasMs entre deux lettres, raccourci pour que tout tienne dans
  //   dureeMaxMs (jamais sous pasMinMs) ; un texte plus court que longueurMin s'affiche d'un coup.
  // - rideau : le volet émail au médaillon entre le monde et une section (Menus, Hall…) : il se ferme en fermeMs,
  //   reste fermé tenuMs le temps que l'écran se dessine, puis s'ouvre en ouvreMs.
  // - titreLieu : le nom du lieu sur un ruban en entrant dans un lieu, dureeMs à l'écran ; pas deux fois le même lieu
  //   à moins de revoirApresMs d'écart (les allers-retours par une porte ne le remontrent pas).
  orEmail: {
    machine: { pasMs: 18, pasMinMs: 6, dureeMaxMs: 1400, longueurMin: 12 },
    // Le ruban de mission (5A) : sa gélule de distance se cache tout près du but (mètres).
    // Toucher l'étoile range le ruban (seule l'étoile reste) ou le déplie (Corentin, 14/12/2026). Rangé, une nouvelle
    // mission se montre dépliée `nouvelleS` secondes, puis le ruban se range de nouveau.
    mission: { distanceCacheeM: 3, nouvelleS: 6 },
    // L'écran du monde au plan complet (Corentin, 14/12/2026 ; guide de style § 1, maquette « Or & Émail — le monde ») :
    // le gros bouton orange d'action porte un seul mot (`mots`), selon ce qui est devant le joueur ; on s'approche, il
    // apparaît, on appuie, la fenêtre s'ouvre (plus de fenêtre qui s'ouvre toute seule). COURIR : un interrupteur (un
    // appui l'allume, un autre l'éteint) ; allumé, le moindre glissement fait courir à pleine vitesse, et sur la
    // trottinette c'est le turbo. Il s'éteint à chaque ouverture du jeu (Corentin, 14/12/2026).
    ecran: { mots: { parler: 'Parler', entrer: 'Entrer', sortir: 'Sortir', traverser: 'Traverser', lutter: 'Lutter', ramasser: 'Ramasser', ouvrir: 'Ouvrir', voir: 'Voir' }, courir: 'Courir', boutique: 'Boutique : acheter des pièces' },
    rideau: { fermeMs: 260, tenuMs: 120, ouvreMs: 380 },
    titreLieu: { dureeMs: 2600, revoirApresMs: 120_000 },
    // - voyage : le voyage déguisé en bateau (audit 11B) : dureeMs à l'écran, le lieu change à partirA de la durée
    //   (caché derrière l'illustration), sortieMs pour le fondu de sortie. Un appui raccourcit.
    voyage: { dureeMs: 2800, partirA: 0.4, sortieMs: 450, cap: 'Cap sur {lieu}', astuce: 'Astuce de Darius' },
    // Le pack d'impact (audit 7A, 13/12/2026 ; repères de la conférence « Juice it or lose it ») : quand un point est
    // marqué, la case se fige (`arretMs`, 60 à 120 ms), un éclair blanc (`eclairMs`), l'écran tremble (`secousseMs`,
    // `secoussePx`), puis les points jaillissent et volent jusqu'au score (`pointsMs`). Mouvements réduits : rien de tout ça.
    impact: { arretMs: 90, eclairMs: 170, secousseMs: 220, secoussePx: 7, pointsMs: 820 },
    // La fête d'une mission accomplie (audit 9A) : rayons dorés, médaillon, ruban, titre de la mission et pièces gagnées,
    // pendant `dureeMs` (un toucher l'abrège) ; puis les pièces volent jusqu'au compteur et Darius appelle.
    // Mouvements réduits : `dureeCalmeMs`, sans animation. `son` : le bruitage joué (src/page/son.ts).
    fete: { dureeMs: 2600, dureeCalmeMs: 1800, sortieMs: 350, ruban: 'Mission accomplie', pieces: 'pièces', son: 'niveau' },
    // Le film de fête (audit premium 9C) : une carte légendaire ou Champion du Monde ouverte dans un booster se révèle
    // devant un fond animé (public/ui/videos/<fichier>.mp4, 5 s, fabriqué avec Higgsfield), dès la lueur de sa rareté.
    filmFete: { niveaux: ['legendaire', 'champion'] as readonly string[], fichier: 'fete-legendaire' },
    // L'intro du premier lancement (audit premium 14B) : avant que JARVIS remette le passeport au Hall, l'arrivée en navette
    // à Saint-Barth (public/ui/videos/<fichier>.mp4, 8 s, fabriquée avec Higgsfield). Le titre (`titre`, écrit par le code)
    // se pose à `titreMs` ; `maxMs` : l'intro s'arrête d'elle-même ; `sortieMs` : son fondu. « Passer » l'abrège.
    intro: { fichier: 'intro-navette', titre: 'Bienvenue à Saint-Barth', passer: 'Passer', titreMs: 5000, maxMs: 12000, sortieMs: 600 },
    // La défaite mérite mieux (audit 9) : sur l'écran de fin, Darius encourage (une phrase, choisie selon le nombre de
    // tours du combat), au-dessus de ce qu'on a quand même gagné (progrès, expérience de l'équipe).
    defaite: [
      'Une défaite, ça s’apprend. Regarde ce qui a marché pour lui, et reviens plus fort.',
      'Même les champions du monde ont perdu des combats. Ce qui compte, c’est le suivant.',
      'Tu as tenu le choc. Garde de l’endurance pour la fin de la période, et ça passera.',
      'Bien lutté, Coach. Ton équipe progresse à chaque combat, gagné ou perdu.',
    ] as readonly string[],
  },

  toursParPeriode: 10,
  periodesPourGagner: 2,
  ecartSuperiorite: 10,

  // Précision = (100 + endurance) / 200. Chance de réussir une action : 3 zones de couleur sur la barre
  // d'endurance (choix de Corentin, 06/12/2026) : verte (au moins `zoneVerte` de l'endurance max) 100 %,
  // orange (au moins `zoneRouge`) `chanceOrange`, rouge (en dessous) `chanceRouge`.
  // Avant : 100 % jusqu'à la moitié de l'endurance max, puis baisse régulière jusqu'à 40 % à 0.
  precision: { zoneVerte: 2 / 3, zoneRouge: 1 / 3, chanceOrange: 0.85, chanceRouge: 0.6 },

  // Feinte réussie : +2 points sur la prochaine attaque ou le prochain contre réussi, pendant 2 tours
  // (le bonus sert une seule fois ; une nouvelle feinte réussie le relance pour 2 tours).
  bonusFeinte: 2,
  toursBonusFeinte: 2,
  bonusDoubleEndurance: 2,

  feinteSurDefense: { perteEndurance: 0.1, chanceInitiative: 2 / 3 },
  matraquage: { perteEndurance: 0.05, malusPrecision: 0.05, tours: 2 },

  // Perte d'endurance de l'attaquant contré, selon la valeur de son attaque.
  desequilibre: [
    { pointsMin: 5, perte: 0.15 },
    { pointsMin: 4, perte: 0.1 },
    { pointsMin: 0, perte: 0.05 },
  ],

  recuperationDefense: { sousMoitie: 0.05, auDessus: 0.1 },

  // Identité de chaque action (25/11/2026).
  // Grosse attaque (5 points ou plus) bloquée par une défense : l'attaquant perd en plus 3 d'endurance.
  // Depuis le 09/12/2026, les grosses attaques sont nommées (`grossesAttaques`) : 1 jambe 2 jambe (4 points) en reste une.
  // Contrée, une grosse attaque déséquilibre toujours de `grosseAttaqueContree` (15 %).
  grosseAttaqueBloquee: { perte: 3 },
  grossesAttaques: ['grande_projection', 'german_suplex'] as IdAction[],
  grosseAttaqueContree: 0.15,
  parade: { perteAttaquant: 3 }, // la Parade bloque l'attaque et fatigue l'attaquant
  esquive: { chanceInitiative: 1 / 2 }, // l'Esquive ne fait pas récupérer, mais peut donner l'initiative
  // Prendre le dos (Corentin, 10/12/2026) : dans les combats du MONDE OUVERT seulement (`actif` : la règle y est en
  // service ; ailleurs elle n'existe pas). Quand une attaque aux jambes (`attaques`) est esquivée, celui qui a esquivé
  // a `dureeMs` millisecondes pour prendre le dos (un bouton éphémère) : `points` points.
  // `condition` (réponse de Corentin, 10/12/2026) : « vision » : seulement si cette esquive lui a donné la Vision de
  // jeu (le tirage 1 fois sur 2 de `esquive.chanceInitiative`, sans second tirage) ; « toujours » : à chaque fois.
  // `chanceOrdi` : la chance que l'adversaire dirigé par l'ordinateur prenne le dos quand c'est lui qui a l'occasion,
  // selon son niveau (facile : jamais).
  priseDeDos: {
    actif: true, points: 2, dureeMs: 1500, attaques: ['simple_jambe', 'double_jambe', 'grande_projection'] as IdAction[],
    condition: 'vision' as 'vision' | 'toujours',
    chanceOrdi: { facile: 0, normal: 1 / 3, fort: 2 / 3 } as Record<'facile' | 'normal' | 'fort', number>,
  },
  relance: { pointsSurDefense: 2, partRenvoyee: 1 / 2, pointsSpecialeSansRenvoi: 3 }, // la Relance marque face à une défense, renvoie moitié face à une attaque
  sprawlSurDoubleJambe: 2, // points en plus quand le Sprawl stoppe une Double jambe
  brasTire: { reductionCout: 2 }, // Bras tiré réussi : l'attaque du tour suivant coûte 2 de moins
  sortieZone: { chanceContre: 1 / 2 }, // un contre (non spécial) ne prend la Sortie de zone qu'une fois sur 2
  // Raffut (ex-Cravate) réussi sur une attaque : 5 d'endurance en moins si elle visait les jambes ; `chanceDos` de
  // passer dans le dos (+`pointsDos`) ; `chanceAttaqueRatee` que la prochaine attaque adverse échoue.
  cravate: { perteEndurance: 5, chanceDos: 4 / 10, pointsDos: 2, chanceAttaqueRatee: 1 / 10 },
  // Refonte du combat (Corentin, 09/12/2026).
  attaqueBase: { perteEnduranceAdverse: 1 }, // l'Attaque réussie fatigue l'adversaire
  tourHanche: { perteEnduranceAdverse: 3 }, // le Tour de hanche réussi étourdit l'adversaire
  ceintureArriere: { chanceTombe: 1 / 10 }, // tentative de tombé (puis le pile ou face)
  germanSuplex: { chanceTombe: 3 / 10 },
  brasRoule: { points: 2, chance: 2 / 3 }, // adversaire dans le rouge : points en plus
  unDeuxJambes: { pointsSurFeinte: 2 }, // 1 jambe 2 jambe face à une feinte : enchaînement au sol
  sprawlPerteEndurance: 2, // le Sprawl à 4 points (Double jambe ou fin de combo stoppée) lui coûte 2 d'endurance
  // Même famille : le plus frais gagne s'il a au moins `ecartFrais` d'endurance de plus (10 %).
  memeFamille: { ecartFrais: 0.1 },
  // Tricotage (feinte, coût 2) : réussi deux fois d'affilée, il marque `points` et coûte ensuite `surcout` de plus
  // jusqu'à la fin de la période. Chaque réussite d'affilée coûte au tricoteur `pertes` d'endurance (1re, 2e, 3e
  // et suivantes) et baisse de 1 le coût de sa Sortie de zone du tour suivant (jusqu'à 0).
  tricotage: { points: 1, surcout: 1, pertes: [2, 5, 10] },
  // Fuite stratégique (coût 0) : évite tout, ne marque pas. Dans une période : à la `point`e, le fuyard perd
  // `pointsPerdus` point (son score ne descend pas sous 0 ; choix de Corentin, 10/12/2026) ; à la `avertissement`e, l'arbitre avertit ; à la `periodePerdue`e, la période est perdue.
  // Dans tout le combat : à la `matchPerdu`e, le combat est perdu.
  fuite: { point: 2, avertissement: 3, periodePerdue: 4, matchPerdu: 8, pointsPerdus: 1 },
  attaquesAuxJambes: ['simple_jambe', 'double_jambe'] as IdAction[],

  // Combos : deux actions réussies à la suite (tour précédent puis tour actuel).
  combos: {
    passageDansLeDos: { avant: 'matraquage', apres: 'ceinture_arriere', points: 2 },
    contreTemps: { avant: 'sprawl' }, // puis n'importe quelle attaque : elle ne peut pas rater
    enchainementJambes: { avant: 'simple_jambe', apres: 'double_jambe', points: 1, reductionCout: 2 },
    esquiveContre: { avant: 'esquive', points: 2, rabaisAttaque: 1 }, // puis un contre qui prend l'attaque : +2 points, et l'attaque du tour suivant coûte 1 de moins
    // Nouveaux combos (09/12/2026).
    brasRouleProjection: { avant: 'bras_roule', apres: 'grande_projection', points: 8 }, // 8 points en tout (10 jusqu'au 10/12/2026, choix de Corentin), et la période se termine
    niveauDouble: { avant: 'changement_niveau', apres: 'double_jambe', perte: 2, perteMax: 8 }, // fatigue l'adversaire ; la perte double à chaque fois, jusqu'à 8 (Corentin, 10/12/2026)
    paradeHanche: { avant: 'parade', apres: 'tour_hanche', seulement: ['defense', 'feinte'] as Famille[] }, // l'adversaire n'a que ça au tour suivant
    feinteSimple: { avant: 'feinte', apres: 'simple_jambe', points: 1 },
    sortieSortie: { avant: 'sortie_zone', apres: 'sortie_zone', points: 1 }, // l'adversaire est averti passif
    feinteContre: { avantFamille: 'feinte', points: 2 }, // 28/11/2026 : une feinte (Feinte, Matraquage, Changement de niveau), puis un contre qui prend l'attaque : +2 points
  },

  // Second souffle : une fois par combat, sous `seuil` d'endurance, l'action « Souffler » (gratuite,
  // elle ne fait rien d'autre) rend `gain` d'endurance ; si l'adversaire attaque ce tour-là, il marque
  // son attaque normalement et `penalite` point de plus.
  souffle: { seuil: 25, gain: 15, penalite: 1 },

  combo: { actions: 3, attaquesMin: 2 },
  pression: { tours: 3, points: 1 },

  // Récupération en combat : tous les 2 tours de chaque période, chaque lutteur récupère
  // part × sa récupération × sa barre d'endurance (25/11/2026 : avant, 5 % de l'endurance actuelle) ;
  // sa chance de réussite est sa précision. Exemple : barre 57, récupération 0,4 → 2,3 d'endurance.
  recuperationReguliere: { tousLesTours: 2, part: 0.1 },

  // Collection : cartes gagnées après une victoire, tirées parmi celles qu'on n'a pas encore.
  collection: {
    // Boosters : classique (3 cartes, 75 % des boosters) ou rare (5 cartes, 25 %).
    // Les cartes sont tirées parmi les 15, doublons possibles, selon le poids de leur rareté.
    // Booster épique (28/11/2026) : 8 cartes, dont au moins 1 épique et 3 rares (les autres au hasard).
    boosters: { classique: { cartes: 3 }, rare: { cartes: 5 }, epique: { cartes: 8, garanties: { epique: 1, rare: 3 } }, chanceRare: 0.25 },
    // Objets de lutteur dans les boosters (Corentin, 06/12/2026) : un objet classique en plus des cartes. Classique :
    // jamais ; rare : 30 % (un objet I) ; épique : 50 % (un objet I, ou II une fois sur trois). Pas de III.
    objetsEnBooster: {
      classique: { chance: 0, chanceNiveauII: 0 },
      rare: { chance: 0.3, chanceNiveauII: 0 },
      epique: { chance: 0.5, chanceNiveauII: 1 / 3 },
    } as Record<'classique' | 'rare' | 'epique', { chance: number; chanceNiveauII: number }>,
    boostersParVictoire: { arene: 1, enLigne: 2 },
    // Plafonds par jour (0.69.6, choix de Corentin) : boosters gagnés en combat classé (8 depuis la 0.70.0) et contre un même ami (3).
    // Carrière (0.69.8, choix de Corentin) : 1 booster pour chacune des 5 premières victoires du jour, puis
    // `dollarsApresPlafond` $ par victoire. Consolation : seulement en classé, booster rare, 3 par jour au plus.
    // `tapis` : « Lutter en solo » au Tapis Libre, 1 booster pour chacune des 3 premières victoires du jour (Corentin, 25/12/2026).
    boostersParJour: { classe: 8, parAmi: 3, carriere: 5, consolation: 3, tapis: 3 }, // classé : 5 → 8 (0.70.0, choix de Corentin)
    dollarsApresPlafondCarriere: 3,
    // Booster de consolation (combat classé seulement depuis la 0.69.8) : un booster rare toutes les 2 défaites d'affilée.
    defaitesPourConsolation: 2,
    poidsRarete: { commune: 50, rare: 30, epique: 15, legendaire: 1, champion: 0 }, // chances relatives (légendaire : très rare ; Champion du Monde : jamais en booster)
    cartesDeDepart: 20, // tirées au hasard parmi les cartes débloquées dès le départ
    // Fragments : un double d'une nation se transforme en 1 fragment de sa légendaire ;
    // assez de fragments débloquent la légendaire (même un joueur malchanceux finit par l'avoir).
    fragmentsPourLegendaire: 20, // 10 → 20 (30/11/2026, audit P3)
    // Ouverture d'un booster (audit visuel du 04/12/2026, étape 3) : le doigt doit parcourir cette part de la
    // largeur du sachet pour le déchirer (un simple appui l'ouvre aussi).
    dechirureBooster: 0.6,
    // Carte du centre de l'accueil qui pivote (Corentin, 04/12/2026, option A) : glisser le doigt d'une largeur
    // de carte la fait tourner de ce nombre de degrés ; on voit son dos à mi-tour, et elle revient de face au
    // lâcher, en pivotDureeRetourMs millisecondes. Un doigt qui bouge de moins de pivotSeuilAppuiPx est un appui.
    pivotDegresParLargeur: 180,
    pivotSeuilAppuiPx: 8,
    pivotDureeRetourMs: 450,
    // Récap sur les petites cartes (Corentin, 07/12/2026) : force, récupération et endurance, chacune comparée
    // aux 120 lutteurs. Au-dessus de la part recapPartFort des cartes (les 25 % les plus forts), le chiffre
    // brille fort ; au-dessus de recapPartLeger (les 25 % suivants), il brille un peu ; sinon il reste normal.
    recapPartFort: 0.75,
    recapPartLeger: 0.5,
    // Marchand du club : offres par jour (il donne une carte contre un double de même rareté).
    // Tutoriel suivi en entier : les boosters du combat d'arène suivant sont multipliés.
    multiplicateurApresTutoriel: 2,
  },

  // Économie : les médailles mesurent la progression (jamais dépensées), les $ se dépensent.
  economie: {
    medaillesParVictoire: { arene: 1, enLigne: 2 },
    medaillesParPalier: 5, // toutes les 5 médailles gagnées…
    dollarsParPalier: 10, // … +10 $
    // Économie resserrée (30/11/2026, audit P1, choix de Corentin) : booster classique 10 → 15.
    prixBooster: { classique: 15, rare: 25, epique: 63 }, // épique : 2,5 × le booster rare (62,5 $, arrondi)
    // Boutique (29/11/2026, refonte v1) : chaque jour, une offre (un booster à −20 %, une fois) et
    // 3 cartes du jour (une commune, une rare, une épique), chacune achetable une fois. Prix d'une carte
    // choisie : plus cher qu'une carte au hasard (booster classique : 10 pour 3 cartes), et toujours
    // moins qu'un Champion du Monde (3 000). Pas de légendaire à l'unité (fragments et Carrière).
    offreDuJour: { reduction: 0.2 },
    cartesDuJour: { commune: 15, rare: 40, epique: 100 },
  },

  // Mon Club : s'ouvre à 10 médailles, puis +1 niveau toutes les 10 médailles de plus (niveau 10 au
  // maximum). Le niveau donne le nombre de places pour les lutteurs recrutés (1 place par niveau).
  // Menu principal ouvert pas à pas : étape du mode histoire (0 = étape 1) où chaque tuile apparaît.
  // (Étapes de chaque tuile : voir menu.etapeTuile plus bas, à jour depuis le 28/11/2026.)
  // Grand tutoriel : un combat express de 2 minutes (4 tours guidés, puis libre jusqu'au 6e tour).
  // enduranceEssai : lutteur d'essai et adversaire des tutoriels courts (assez pour ne rien rater pendant les
  // tours guidés) ; une partie d'essai gagnée rapporte un booster classique, une fois par tutoriel.
  tutoriel: { toursCombat: 6, enduranceEssai: 70 },
  // Premier combat d'un nouveau joueur (06/12/2026) : une période guidée par Darius, avec un lutteur de son équipe
  // (carte Créateur au hasard). Familles jouées par le sparring-partner, tour par tour (le joueur joue celle qui
  // les bat) ; graine du combat (fixe : la victoire est vérifiée par les tests pour chaque lutteur de l'équipe).
  // Prise en main (06/12/2026, Corentin : « fluide et rapide ») : après le premier combat guidé, les N combats
  // suivants (gagnés OU perdus : personne ne reste bloqué) se jouent sans tutoriel, sans Vision de jeu ni
  // fenêtre d'annonce ; la Carrière est mise en avant. Puis Darius conclut et propose d'installer le jeu.
  priseEnMain: { combats: 2 },
  // Le retour d'un joueur (06/12/2026, Corentin : « le parcours du lendemain ») : Darius conseille d'ouvrir ses
  // récompenses après N défaites de Carrière d'affilée s'il en a de fermées ; le bouton « X récompenses à ouvrir »
  // de l'accueil brille à partir de N récompenses en attente.
  rappels: { defaitesCarrierePourConseil: 2, recompensesQuiBrillent: 5 },
  premierCombat: { familles: ['attaque', 'defense', 'feinte', 'attaque', 'defense', 'feinte'] as Famille[], graine: 2026 },

  // Écran de chargement (29/11/2026, voulu par Corentin pour « donner l'eau à la bouche ») :
  // durée à l'ouverture du jeu, juste avant un combat (et au lancement d'un tournoi), et temps
  // de chaque illustration quand elles défilent (recherche d'adversaire en ligne). En millisecondes.
  // Ouverture (03/12/2026, Corentin, inspirée de Clash Royale) : 5 s au total ; logo 2,2 s, extinction vers le noir
  // studioFonduMs, puis la barre de chargement se remplit jusqu'à ouvertureMs.
  // Passage automatique du skill /signalement (03/12/2026) : tâches planifiées toutes les heures, à cette minute
  // (heure de Paris, décalage d'heures entières : même minute partout). Affiché au tableau de bord de l'admin.
  jarvisPassage: { minute: 7, intervalleMin: 60 },
  // Menus glissants (Corentin, 06/12/2026) : nombre d'éléments par page (quêtes du mode histoire, paliers du Pass Lutteur).
  glissant: { quetesHistoire: 5, paliersPass: 6 },
  chargement: { studioMs: 2200, studioFonduMs: 300, ouvertureMs: 5000, // studioMs : écran d'ouverture « STUDIO COCOACH » (02/12/2026)
    avantCombatMs: 3000, defilementMs: 5000 },
  // Phrases des écrans de chargement (1er/12/2026) : à partir de `debut` (jour à Paris), une phrase au-dessus
  // de la barre, changée toutes les `changementMs` ; les phrases de la bêta jusqu'à `finBeta` inclus, puis
  // celles du lancement de la version officielle (src/page/phrases-chargement.ts).
  phrasesChargement: { debut: '2026-12-01', finBeta: '2026-12-24', changementMs: 5000 },

  // Chronomètres des combats (01/12/2026, demande de Corentin) : secondes pour choisir sa carte une fois
  // le combat lancé (sinon la dernière carte jouée dans ce mode, ou une au hasard), pour jouer une action
  // (sinon l'action est choisie comme le ferait l'ordinateur) et pour composer une séquence (Enchaînement).
  // fenetre (02/12/2026, demande de Corentin) : le chrono continue pendant la Vision de jeu et le pile ou
  // face, avec ce nombre de secondes en plus ; à zéro, l'action est gardée / la face tirée au hasard.
  // Joueurs en ligne (02/12/2026) : signal toutes les intervalleS secondes ; actif = vu depuis actifMin minutes.
  presence: { intervalleS: 120, actifMin: 5 },
  // Amis en ligne (Corentin, 04/12/2026) : deux amis mutuels en ligne voient à côté du pseudo ⚔️ combat amical,
  // 🔄 échange de doubles et 💬 message privé. Invitation valable appelS secondes ; liste relue toutes les
  // rafraichirS secondes quand elle est affichée ; messages privés : les messagesGardes derniers de chaque
  // conversation, un toutes les delaiMessageS secondes au plus.
  amisEnLigne: { appelS: 45, rafraichirS: 30, messagesGardes: 50, delaiMessageS: 2 },
  // Fenêtre « Communauté » à l'ouverture (Corentin, 02/12/2026) : nombre de joueurs ayant joué et en ligne,
  // recalculé par le serveur toutes les majMin minutes ; Darius et Cocoach plus contents à chaque palier franchi.
  communaute: { majMin: 10, paliers: [0, 100, 250, 500, 1000, 2500, 5000, 10000] },
  // Compteur « joueurs qui ont testé la bêta 2.0 » (Corentin, 10/12/2026 ; règles : src/moteur/beta-testeurs.ts).
  // Toute personne qui touche l'entrée de la bêta est comptée une seule fois (fiche betaTesteurs/<identifiant>) :
  // Corentin et les comptes d'essai comptent comme les autres. Le serveur recompte avec la Communauté (toutes les
  // communaute.majMin minutes) ; le jeu montre le chiffre près de l'entrée de la bêta et le transmet à la démo dans
  // le lien (…/beta/?testeurs=123).
  // - parametre : nom dans l'adresse (le même que dans la démo, REGLES.hall.compteur) ; max : au-delà, chiffre ignoré ;
  // - sansCompte : true = le serveur compte aussi les joueurs sans compte (un par appareil) ; false = seulement les
  //   vrais comptes (Google ou e-mail), plus difficiles à fabriquer en série ;
  // - monteeMs : durée de la montée du chiffre de 0 à sa valeur ; bulleMs : la bulle se referme seule ;
  // - bulle, rappel, aria : les textes du petit compteur de l'accueil ;
  // - fenetre : la fenêtre montrée au premier appui sur l'entrée de la bêta (ensuite : la ligne « rappel » dans la bulle).
  //   La date (« le 25 décembre ») est à confirmer par Corentin, qui a écrit « le 25 ».
  betaTesteurs: {
    parametre: 'testeurs', max: 9_999_999, sansCompte: true, monteeMs: 1200, bulleMs: 3500,
    bulle: 'Nombre de joueurs qui ont testé !',
    rappel: 'Ta collection et ton niveau sont sauvegardés.',
    aria: 'Joueurs qui ont testé la bêta : {n}',
    fenetre: {
      titre: 'Avant d\'entrer dans la bêta 2.0',
      lignes: [
        'Tes données de joueur (ta collection et ton niveau) sont sauvegardées.',
        'Elles te seront réattribuées en cadeau le 25 décembre, après le lancement de la version officielle.',
      ],
      entrer: 'Entrer dans la bêta',
      rester: 'Rester ici',
    },
  },

  // combatsSansChrono (0.69.7, choix de Corentin) : pas de chrono d'action pendant les 3 premiers combats contre l'ordinateur.
  // action : 10 s jusqu'au 06/12/2026, 15 s depuis (Corentin).
  // urgent, vibration (05/12/2026, refonte du combat) : les dernières secondes « frappent » (chrono rouge,
  // bords rouges, « Choisis vite ! »), avec une vibration de `vibration` millisecondes par seconde (Android).
  // veille (15/12/2026) : combat en ligne, secondes sans activité au bout desquelles on considère que l'application
  // dormait (téléphone verrouillé, autre application) : au réveil, elle laisse à l'ami tout son délai avant de le remplacer.
  chrono: { choixCarte: 30, action: 15, sequence: 20, fenetre: 5, combatsSansChrono: 3, urgent: 5, vibration: 40, veille: 5 },

  // Combat : les événements d'un tour (action, tentative de tombé, insignes…) sont montrés l'un après
  // l'autre, chacun `evenementMs` millisecondes (un appui passe au suivant). 29/11/2026.
  affichageCombat: {
    evenementMs: 1800,
    // Le combat de l'arène en « Or & Émail » (audit premium 8A et 8C, 13/12/2026 ; styles : src/page/or-email-arene.css).
    // - avanceMs : à chaque échange, les deux cartes d'action s'avancent l'une vers l'autre (durée du mouvement, et de
    //   l'entrée des deux grandes cartes au début du combat) ;
    // - impactApresMs : le pack d'impact (or-email.ts, impact() : arrêt sur image, éclair, points qui volent au score)
    //   part quand les deux cartes se sont rejointes ; le score garde l'ancien chiffre jusqu'à l'arrivée des points ;
    // - pasSequenceMs : en Enchaînement, l'écart entre deux duels qui se révèlent (l'impact attend le dernier) ;
    // - ligneMax : la règle tient en une ligne sur un téléphone de 390 px (vérifié par tests/arene-or-email.test.ts) ;
    // - textes : la règle en une ligne (le « ? » ouvre le texte entier) et le titre du détail du tour, replié.
    //   {qui} : « l'ordi » ou « ton ami » ; {n} : le nombre d'actions d'une séquence.
    arene: {
      avanceMs: 460,
      impactApresMs: 520,
      pasSequenceMs: 650,
      ligneMax: 40,
      textes: {
        regleTour: 'Choisis ton action, {qui} aussi.',
        regleSequence: 'Compose ta séquence de {n} actions.',
        reglePeriode: 'Le score repart de zéro.',
        ordi: 'l\'ordi',
        ami: 'ton ami',
        enSavoirPlus: 'En savoir plus',
        detail: 'Le détail du tour',
      },
    },
  },

  // Boutique en euros (étape 8b) : les paquets et leurs prix sont décidés par le serveur, dans
  // functions/src/regles.ts (PRODUITS), pour qu'on ne puisse pas payer moins cher en modifiant le jeu.
  // On les reprend ici pour l'affichage.
  boutiqueEuros: PRODUITS,
  // Démo (1er/12/2026, choix de Corentin) : paiements en euros fermés aux joueurs (« Paiements bientôt
  // disponibles ») tant que Stripe est en mode test. Fermés aussi pour l'administrateur depuis le 03/12/2026.
  // Passer à true pour le lancement officiel, une fois Stripe en mode réel.
  paiementsOuverts: false,

  // Pass Lutteur (étape 8c, 29/11/2026, choix de Corentin : tout le monde progresse, 4,99 €) : une saison
  // par mois. Les points de pass font monter 30 paliers. Rangée gratuite (tous les joueurs) et rangée
  // du pass (acheteurs, avec rattrapage des paliers déjà atteints). Les acheteurs ont aussi 3 quêtes
  // du jour en plus et 3 quêtes de la semaine (seulement des points). Récompenses : mêmes clés que
  // les quêtes (dollars = pièces, boosters, boostersRares, boostersEpiques).
  pass: {
    nom: 'Pass Lutteur',
    prixEuros: PRODUITS.pass.centimes / 100, // prix décidé par le serveur (functions/src/regles.ts)
    // Achat avec des pièces (29/11/2026, choix de Corentin) : 100 pièces = 1 €, donc 500 pièces au départ ;
    // 1 000 pièces depuis le 30/11/2026 (audit P8). Valable jusqu'à la fin de la saison.
    piecesParEuro: 100,
    prixPieces: 1000, // 500 → 1 000 (30/11/2026, audit P8) : le pass en euros redevient intéressant
    paliers: 30,
    pointsParPalier: 35, // 25 → 35 (30/11/2026, audit P8)
    points: { victoire: 3, defaite: 1, queteJour: 5, quetePass: 10, queteSemaine: 30 },
    quetesJour: 3,
    semaine: [
      { id: 'semaine-victoires', but: 15, texte: 'Gagner 15 combats' },
      { id: 'semaine-points', but: 150, texte: 'Marquer 150 points en combat' },
      { id: 'semaine-boosters', but: 5, texte: 'Ouvrir 5 boosters' },
    ],
    gratuit: {
      3: { dollars: 20 }, 6: { boosters: 1 }, 9: { dollars: 30 }, 12: { boosters: 1 }, 15: { boostersRares: 1 },
      18: { dollars: 40 }, 21: { boosters: 2 }, 24: { dollars: 50 }, 27: { boostersRares: 1 }, 30: { boostersEpiques: 1 },
    } as Record<number, RecompensePass>,
    // Rééquilibré le 29/11/2026 (choix de Corentin) : surtout des boosters, 250 pièces au total, pour
    // qu'acheter le pass avec 500 pièces ne rapporte pas plus de pièces qu'il n'en coûte.
    premium: {
      1: { dollars: 10 }, 2: { boosters: 1 }, 3: { dollars: 10 }, 4: { boosters: 1 }, 5: { boostersRares: 1 },
      6: { dollars: 15 }, 7: { boosters: 1 }, 8: { dollars: 15 }, 9: { boosters: 2 }, 10: { boostersEpiques: 1 },
      11: { dollars: 15 }, 12: { boosters: 1 }, 13: { dollars: 20 }, 14: { boosters: 2 }, 15: { boostersRares: 2 },
      16: { dollars: 20 }, 17: { boosters: 2 }, 18: { dollars: 20 }, 19: { boostersRares: 1 }, 20: { boostersEpiques: 1 },
      21: { dollars: 25 }, 22: { boosters: 2 }, 23: { dollars: 25 }, 24: { boostersRares: 1 }, 25: { boostersRares: 2 },
      26: { dollars: 25 }, 27: { boosters: 3 }, 28: { dollars: 30 }, 29: { boostersRares: 2 }, 30: { boostersEpiques: 2, dollars: 20 },
    } as Record<number, RecompensePass>,
  },

  // etapeFonction (27/11/2026) : les réglages et modes avancés apparaissent aussi à l'étape du mode
  // histoire qui les présente (0 = étape 1) : ordinateur fort (étape 9), combat entre amis (étape 2 depuis le 02/12/2026, Corentin : c'est ce qui donne envie de rester et d'inviter ses amis),
  // tutoriel des combos (13), format Enchaînement (14), durée infinie (15). Tutoriels et quêtes suivent.
  menu: {
    // Depuis le 28/11/2026 (Histoire en 33 quêtes) : la tuile ou le mode apparaît quand la quête qui
    // s'en sert devient la quête en cours. Récompenses : après la 1re victoire en Carrière, ou dès qu'il y a
    // quelque chose à ouvrir (point 16 : un menu très simple au tout début).
    etapeTuile: { combat: 0, collection: 0, tournois: 7, club: 4, saison: 23, social: 8, classement: 9, challenges: 8, fusion: 11, recompenses: 1 },
    etapeFonction: { fort: 20, amis: 1, combos: 12, enchainement: 16, infini: 19, equipe: 17 },
  },

  // Classement mensuel (27/11/2026) : points de combat gagnés dans le mois (remis à zéro le 1er, heure
  // universelle). Victoire contre l'ordinateur selon son niveau (facile 1, normal 2, fort 4), +1 par
  // tombé ; victoire en ligne 6 ; tournoi gagné +10. Défaite : 0. Plafond par jour : 80 points (vérifié
  // aussi par les règles de Firebase). Fin du mois : récompense du palier atteint (Bronze, Argent, Or)
  // et bonus pour le Top 10 ; le badge s'affiche à côté du pseudo le mois suivant.
  // Classements (28/11/2026, 2e version) : trois classements au lieu d'un.
  // - Division en ligne (saison classée = le mois) : seuls les combats en ligne la font bouger,
  //   victoire +25, défaite −4 depuis le 01/12/2026 (jamais sous le début de sa division). Barres de plus en plus longues.
  //   Le 1er du mois, tout le monde repart en Bronze. Récompense de fin de saison selon la division,
  //   si on a joué au moins un combat en ligne dans le mois, et un cadre « Saison N · Division ».
  // - Ordinateur fort (à vie) : victoires contre l'ordinateur fort, en jouant soi-même (pas en auto).
  // - Saison sportive (à vie) : saisons terminées, puis palier en cours.
  classement: {
    divisions: [
      { id: 'bronze', nom: 'Bronze', classiques: 1, rares: 0, carte: null },
      { id: 'argent', nom: 'Argent', classiques: 0, rares: 1, carte: null },
      { id: 'or', nom: 'Or', classiques: 0, rares: 2, carte: null },
      { id: 'platine', nom: 'Platine', classiques: 0, rares: 3, carte: null },
      { id: 'diamant', nom: 'Diamant', classiques: 0, rares: 3, carte: 'epique' },
      { id: 'maitre', nom: 'Maître', classiques: 0, rares: 3, carte: 'legendaire' },
    ] as { id: string; nom: string; classiques: number; rares: number; carte: 'epique' | 'legendaire' | null }[],
    barres: [100, 150, 200, 300, 400], // longueur de la barre de chaque division, de Bronze (vers Argent) à Diamant (vers Maître)
    victoireEnLigne: 25,
    defaiteEnLigne: 4, // 01/12/2026 (Corentin) : défaite −4, abandon −7 (3 de plus qu'une défaite)
    abandonEnLigne: 7,
    // Une victoire par abandon de l'adversaire (cartes, en ligne) ne compte qu'après ce nombre de tours VRAIMENT joués (Corentin,
    // QCM J5 du 22/12/2026). Le moteur compte aussi le tour en cours (tourGlobal commence à 1) : tours joués = tourGlobal − 1.
    // Avant le 22/12/2026, « tourGlobal >= 5 » donnait la victoire dès 4 tours joués.
    toursJouesVictoireAbandon: 5,
    // Combat classé aux cartes quitté en plein combat (appli fermée ou laissée en arrière-plan) : « Reprendre » reste possible
    // pendant ce nombre de minutes ; au-delà, l'abandon est compté (−abandonEnLigne, −ordiSiPersonne.abandon contre l'ordinateur)
    // au lancement suivant ou au retour dans l'appli (Corentin, QCM J3 du 22/12/2026, choix (a) pour l'arrière-plan).
    repriseClasseMin: 10,
    // Abandon pendant le choix des cartes (J4) : si le combat n'a toujours pas commencé ce nombre de secondes après le temps du
    // choix (REGLES.chrono.choixCarte), l'adversaire est parti : l'abandon est compté sur place et le joueur revient au menu.
    margeAbandonChoixS: 10,
    // Recherche d'adversaire sans personne de disponible : combat contre l'ordinateur, compté à moitié.
    ordiSiPersonne: { victoire: 12, defaite: 7, abandon: 10 },
    // Le classé sur le tapis (Tapis Libre à deux, étape 3b, Corentin, QCM du 19/12/2026) : la lutte olympique avec son lutteur, à côté
    // du classé aux cartes, même classement. « Plus généreux au début » : victoire +30 (+15 contre l'ordinateur) ; défaites, abandons,
    // boosters du jour et consolation comme aux cartes. Sa propre file d'attente (attenteTapis, règles de la base). Personne après
    // la recherche : l'ordinateur, de plus en plus fort selon la division (`niveauOrdi[division]`, niveaux 0 à 2 du Tapis Libre).
    // src/moteur/classe-tapis.ts.
    tapis: {
      victoire: 30, victoireOrdi: 15,
      niveauOrdi: [0, 0, 1, 1, 2, 2],
      nomOrdi: 'Ordinateur',
      bouton: 'Classé sur le tapis',
      detail: 'La lutte olympique avec ton lutteur · victoire +30',
      recherche: 'Recherche d’un lutteur sur le tapis…',
      rechercheTexte: 'Un joueur de ta division, puis de plus en plus large. Personne après {s} secondes ? Tu luttes contre l’ordinateur (points à moitié).',
      ordiTexte: 'Personne sur le tapis pour l’instant : tu luttes contre l’ordinateur. Victoire +{v}, défaite −{d}.',
      finVictoire: 'Combat classé : +{n} au classement.',
      finDefaite: 'Combat classé : −{n} au classement.',
      finRien: 'Ce combat classé ne compte pas (connexion perdue, ou trop court).',
    },
    // Tout premier combat classé du joueur (Corentin, 02/12/2026) : recherche d'adversaire raccourcie à
    // 15 secondes (au lieu de 30) pour lancer plus vite son premier combat, puis l'ordinateur si personne.
    premiereRechercheS: 15,
    // Durée de la recherche d'un adversaire classé (Corentin, 03/12/2026 : 45 s au lieu de 30), puis l'ordinateur.
    rechercheS: 45,
    // Invitations au combat classé (Corentin, 03/12/2026) : pendant la recherche, les joueurs libres en ligne
    // reçoivent une petite fenêtre « Combattre ». Le premier qui clique est pris (vérifié par Firebase).
    // dureeS : âge maximum d'une invitation montrée ; activeesParDefaut : réglage du Profil au départ.
    invitations: { dureeS: 45, activeesParDefaut: true },
    // Anti-triche (vérifié aussi par les règles de Firebase) : temps minimum entre deux combats comptés.
    // Un combat trop rapproché du précédent n'est pas compté (même règle côté Firebase).
    secondesParCombatEnLigne: 60,
    secondesParVictoireFort: 20,
    premiereSaison: '2026-11', // la saison 1 (pour le nom des cadres)
    top: { places: 10, rares: 1 },
    taille: { monde: 50, pays: 500, amis: 29 }, // nombre de lignes lues (amis : 29 + soi, limite de Firebase)
  },

  // Revenir chaque jour (27/11/2026) : calendrier de 7 jours, une récompense par jour (heure du
  // téléphone). Un jour manqué ne fait rien perdre : on reprend à la case suivante. Après la 7e case,
  // le calendrier recommence. Bonus de retour : après au moins 7 jours sans jouer, 1 booster rare
  // (une fois tous les 30 jours au plus).
  quotidien: {
    calendrier: [
      { dollars: 5 }, { boosters: 1 }, { dollars: 10 }, { boosters: 1 }, { dollars: 15 }, { boosters: 1, dollars: 5 }, { boostersRares: 1 },
    ] as { dollars?: number; boosters?: number; boostersRares?: number }[],
    retour: { joursAbsence: 7, boostersRares: 1, intervalleJours: 30 },
  },

  // Parrainage (27/11/2026) : chaque joueur a son lien perso (il fait aussi entrer dans la bêta).
  // Le nouveau joueur arrivé par ce lien reçoit un booster rare de bienvenue ; le parrain reçoit
  // 1 booster rare quand son ami crée un vrai compte (Google ou e-mail), plus une carte légendaire
  // au hasard au 3e ami. Au plus 10 parrainages récompensés par joueur. Les deux deviennent amis.
  parrainage: { recompensesMax: 10, bonusLegendaireAu: 3 },

  // Défi du créateur (28/11/2026) : pour chaque créateur dont le joueur a entré le code, un combat contre
  // la carte du créateur jouée par l'ordinateur fort (en jouant soi-même, sans le mode auto). Une
  // récompense par créateur et par mois (heure universelle) : des exemplaires de sa carte, des boosters
  // épiques, et la première fois, le cadre « Créateur » à poser sur une carte.
  defiCreateur: { exemplaires: 1, boostersEpiques: 1 },

  // Challenge ton Créateur (28/11/2026, remplace le défi du créateur) : la même série de 4 défis pour
  // chaque créateur, à relever dans l'ordre, contre sa carte (combat classique en 3 périodes, à la main).
  // Tout repart de zéro le 1er du mois. Points : division Challenge du mois (4e onglet du Classement).
  challenges: {
    defis: [
      { titre: 'Le battre', difficulte: 'Facile', niveau: 'normal', points: 1, exemplaires: 1, boosters: 1, rares: 0, epiques: 0, tombe: false, sansPeriodePerdue: false, carteMax: null },
      { titre: 'Le battre contre l\'ordinateur fort', difficulte: 'Moyen', niveau: 'fort', points: 2, exemplaires: 1, boosters: 0, rares: 1, epiques: 0, tombe: false, sansPeriodePerdue: false, carteMax: null },
      { titre: 'Le battre par tombé (ordinateur fort)', difficulte: 'Difficile', niveau: 'fort', points: 3, exemplaires: 1, boosters: 0, rares: 0, epiques: 1, tombe: true, sansPeriodePerdue: false, carteMax: null },
      { titre: 'Le battre sans perdre une période, avec une carte commune ou rare (ordinateur fort)', difficulte: 'Expert', niveau: 'fort', points: 5, exemplaires: 2, boosters: 0, rares: 0, epiques: 2, tombe: false, sansPeriodePerdue: true, carteMax: 'rare' },
    ] as { titre: string; difficulte: string; niveau: 'normal' | 'fort'; points: number; exemplaires: number; boosters: number; rares: number; epiques: number; tombe: boolean; sansPeriodePerdue: boolean; carteMax: 'rare' | null }[],
    boostersEpiquesCode: 1, // en entrant un code
    finDeMois: { seuils: [{ points: 5, rares: 1, epiques: 0 }, { points: 15, rares: 0, epiques: 1 }], top: { places: 10, epiques: 1 } },
    secondesParDefi: 60, // anti-triche (aussi dans les règles de Firebase)
    // Tous les défis de tous les créateurs existants relevés dans le mois (30/11/2026, choix de Corentin) :
    // une fois par mois, une carte Champion du Monde au hasard, 2 boosters épiques et (la 1re fois) le
    // cadre « Chasseur de créateurs ». Les joueurs doivent trouver les codes partagés par les créateurs.
    tousLesCreateurs: { champions: 1, epiques: 2 },
  },

  // Mon Club : ouvre à 10 médailles, puis 1 niveau (et 1 place) toutes les 10 médailles, jusqu'au niveau 10.
  // Chaque niveau à partir du 6e donne aussi 1 booster rare. La saison sportive s'ouvre au niveau 10.
  // 30/11/2026 (audit P7) : 1 niveau toutes les 10 médailles au lieu de 5 (niveau 10 à 100 médailles).
  // 1er/12/2026 (choix de Corentin) : le club continue de monter jusqu'au niveau 50 (`niveauPlafond`),
  // sans rien apporter de plus au club après le niveau 10 (`niveauMax` : places, boosters, saison) ;
  // ses médailles comptent pour la puissance du clan. Médailles par niveau, par tranche (`jusqua` :
  // dernier niveau de la tranche) : 10 jusqu'au 10, 25 jusqu'au 20, 50 jusqu'au 35, 100 jusqu'au 50
  // (niveau 50 à 2 600 médailles).
  club: { medaillesOuverture: 10, medaillesParNiveau: 10, niveauMax: 10, placesParNiveau: 1, niveauTournoiEquipe: 5,
    niveauBooster: 6, boostersRaresParNiveau: 1, niveauSaison: 10,
    niveauPlafond: 50,
    // Effectif du Club (Corentin, 08/12/2026) : 25 places au plus. Les 10 premières : une par niveau, jusqu'au
    // niveau 10 ; puis une de plus tous les `tousLes` niveaux à partir du niveau `depuis` (12, 14… 40).
    placesMax: 25, placesEnPlus: { depuis: 12, tousLes: 2 },
    tranches: [{ jusqua: 10, medailles: 10 }, { jusqua: 20, medailles: 25 }, { jusqua: 35, medailles: 50 }, { jusqua: 50, medailles: 100 }],
  },

  // Mon équipe (étape 3 des idées « façon jeu mobile », Corentin, 04/12/2026) : 5 lutteurs pour les tournois
  // par équipe, en plus de Mon Club, et un coach, la carte jouée dans tous les modes solo (carte Personnage
  // par défaut). Places : `placesDepart` au départ, puis une de plus par quête du mode histoire réussie
  // dans `quetesPlaces` (dans l'ordre). Bonus d'équipe sur les 6 cartes (5 + coach), en % de force :
  // par famille (même nation, même famille d'action spéciale, même série), le palier atteint selon le
  // nombre de cartes en commun (`paliers` : cartes → %) ; les familles s'additionnent. Compte partout.
  equipe: {
    places: 5, placesDepart: 3, quetesPlaces: ['podium', 'nations-3'] as string[],
    // Deux chemins pour la 4e et la 5e place (Corentin, 08/12/2026) : la quête d'histoire, ou ce niveau de Mon Club.
    niveauxClubPlaces: [3, 6],
    // 5 équipes (0.93.0) : niveau de compte qui ouvre chaque équipe (la 1re dès le départ).
    niveauxEquipes: [1, 5, 10, 15, 20],
    paliers: [{ cartes: 2, bonus: 2 }, { cartes: 4, bonus: 4 }, { cartes: 6, bonus: 7 }],
  },

  // Puissance du clan (1er/12/2026, choix de Corentin) : somme des médailles de club de ses membres
  // (30 au plus), chacune plafonnée à celles du niveau 50 (2 600) ; maximum 78 000. Paliers : coffre
  // donné à chaque membre avec les récompenses de la guerre (dimanche midi), et bonus en % sur les
  // chiffres des lutteurs du clan, en guerre de clan seulement.
  puissanceClan: {
    paliers: [
      { puissance: 5000, pieces: 20, rares: 0, epiques: 0, bonusGuerre: 1 },
      { puissance: 15000, pieces: 40, rares: 0, epiques: 0, bonusGuerre: 2 },
      { puissance: 30000, pieces: 60, rares: 0, epiques: 0, bonusGuerre: 3 },
      { puissance: 50000, pieces: 80, rares: 1, epiques: 0, bonusGuerre: 4 },
      { puissance: 78000, pieces: 100, rares: 0, epiques: 1, bonusGuerre: 5 },
    ],
  },

  // Tournois contre l'ordinateur. +1 médaille par combat gagné, en plus des gains de fin.
  tournoi: {
    medaillesParCombatGagne: 1,
    // Tournoi individuel à double tableau (remplace la compétition à 6) : de 6 à 15 lutteurs.
    // Tableau principal (on avance tant qu'on gagne) ; une première défaite avant les 1/2 finales
    // envoie dans le tableau des perdants ; une deuxième défaite élimine.
    // 3e place : chaque perdant de 1/2 finale affronte le vainqueur du tableau des perdants du côté
    // opposé (qualification) ; les deux gagnants jouent la petite finale.
    individuel: {
      inscription: 5,
      minimum: 6, // en dessous, on complète avec des lutteurs de l'ordinateur
      maximum: 15,
      parDefaut: 8,
      medailles: { 1: 10, 2: 6, 3: 3 } as Record<number, number>,
      dollars: { 1: 15, 2: 9, 3: 5 } as Record<number, number>,
    },
    // Ancienne compétition à 6 (deux tableaux de 3, repêchage croisé) : gardée seulement pour finir
    // un tournoi déjà commencé.
    competition: {
      inscription: 5,
      medailles: { 1: 10, 2: 6, 3: 3 } as Record<number, number>,
      dollars: { 1: 15, 2: 9, 3: 5 } as Record<number, number>,
    },
    // Par équipe : 5 duels (lutteur n°1 contre n°1, etc.), la première équipe à 3 victoires gagne.
    equipe: {
      inscription: 10, duels: 5, victoiresPourGagner: 3, medailles: 10, dollars: 30,
      // Bonus de nation : selon le nombre de lutteurs de la même nation dans l'équipe, toute
      // l'équipe (même les lutteurs d'une autre nation) gagne ce pourcentage sur ses statistiques.
      bonusNation: { 3: 0.05, 4: 0.07, 5: 0.1 } as Record<number, number>,
    },
  },

  // Combat automatique : l'ordinateur joue aussi pour le joueur. Ouvert à partir du niveau de
  // compte `niveauCompteMin` ; il joue comme l'ordinateur normal à ce niveau, puis de plus en plus
  // souvent comme l'ordinateur fort, jusqu'à toujours jouer « fort » au niveau `niveauCompteFort`.
  // Au-dessus du niveau `niveauCompteFort`, contre l'ordinateur seulement, l'auto gagne environ 3 fois
  // sur 4 : il joue déjà « fort » et gagne ~80 % contre l'ordinateur normal et ~92 % contre le facile ;
  // contre le fort, son lutteur reçoit un bonus de statistiques (mesuré : +14 % ≈ 75 % de victoires).
  auto: {
    niveauCompteMin: 3, niveauCompteFort: 10, bonusExpert: { facile: 0, normal: 0, fort: 0.15 } as Record<'facile' | 'normal' | 'fort', number>,
    // Retours de Corentin du 28/11/2026 : l'auto seulement en Carrière et en tournoi (suivis à part).
    // Chaque fois qu'un adversaire est battu, il revient plus fort : +2 % d'endurance et de force,
    // jusqu'à +40 % (20 victoires). Compteurs séparés Carrière / tournoi.
    renfortParVictoire: 0.02,
    renfortMax: 0.4,
    // Au plus 5 combats auto par jour pour un même duo (mon lutteur + l'adversaire) ; remis à zéro à minuit.
    parJourParDuo: 5,
  },

  // Les clins d'œil de l'Île principale (Corentin, 09/12/2026 ; règles : src/moteur/corentin.ts).
  // - `perso` : Corentin, le créateur du jeu, dans sa maison de Grand Fond (sous les traits de Cocoach). Il raconte
  //   ses `anecdotes` dans l'ordre, une à chaque demande. Premier jet rédigé d'après ce que Corentin a raconté
  //   (Wrestling Around The World, 2014) : à corriger et compléter par lui.
  // - `bunker` : caché sous un rocher à cocotier. `rocher` : l'élément visible avant la fin du mode histoire ;
  //   `entree` : celui qui le remplace ensuite ; `coco` : Coco, à l'intérieur. Récompenses, une seule fois :
  //   `boosters` boosters `typeBooster` et la carte créateur `carte` (provisoire : Corentin veut une carte
  //   exclusive au bunker, à créer quand son illustration sera prête).
  corentin: {
    perso: 'corentin-createur',
    accueil: 'Bienvenue chez moi, Coach ! Moi, c’est Corentin, le créateur du jeu. Ici, à Grand Fond, je te raconte quelques souvenirs de ma carrière.',
    anecdotes: [
      'En 2014, j’ai fait le tour du monde avec Wrestling Around The World : un grand voyage pour découvrir les luttes traditionnelles.',
      'Pour ce tour du monde, je n’étais pas seul : on était une équipe de 15 jeunes lutteurs français.',
      'Avec nous, il y avait David, le coach, et François, le vice-président. Une sacrée équipe !',
      'D’autres souvenirs arrivent bientôt, Coach. Reviens me voir !',
    ],
    bunker: {
      rocher: 'bunker-rocher', entree: 'bunker', coco: 'bunker-coco',
      // Avant la fin du mode histoire (Corentin, 10/12/2026) : on voit le bunker, fermé, sous son rocher et son
      // cocotier ; on peut se placer devant sa porte, sa fenêtre dit qu'il est fermé (un indice, rien de plus).
      nomFerme: 'Bunker fermé',
      indice: 'Un bunker, à moitié caché sous un gros rocher et son cocotier. La porte blindée est fermée, impossible de l’ouvrir. On dirait qu’elle attend quelque chose… Rien ne bouge. Pour l’instant.',
      texte: 'C’est en cours de construction ! Bravo et félicitations pour ton parcours, merci de faire partie de la team.',
      texteDon: 'Tiens, c’est pour toi : tu l’as bien mérité.',
      texteApres: 'C’est en cours de construction ! Bravo et félicitations pour ton parcours, merci de faire partie de la team. Reviens me voir : ça avance.',
      // Le mot de fin d'histoire (Corentin, 09/12/2026) : un indice, sans signe d'alerte. Il s'affiche sous le titre
      // du Mode histoire terminé, et `messager` le répète sur la place tant que les récompenses ne sont pas prises.
      motFin: 'On raconte qu’un cocotier est tombé derrière le Morne de l’est…', messager: 'quentin',
      texteMessager: 'Bravo, Coach, tu as fini le mode histoire ! Dis… tu as entendu ? On raconte qu’un cocotier est tombé derrière le Morne de l’est. Tu devrais aller voir.',
      boosters: 2, typeBooster: 'epique' as 'classique' | 'rare' | 'epique', carte: 'classique-cocoach',
    },
  },

  // Mode histoire (28/11/2026) : 33 quêtes dans l'ordre de progression d'un nouveau joueur (simulation de
  // 4 profils : occasionnel, social, collectionneur, passionné). Les 5 premières sont faciles, puis on
  // alterne quêtes secondaires (découvrir une fonction) et principales (avancer dans le jeu).
  // Récompenses de chaque quête, par identifiant (voir ETAPES dans src/page/histoire.ts) : $ ou boosters
  // (classiques, rares, épiques) ; carte légendaire ; la dernière donne aussi la carte de Darius.
  // Carte Personnage (29/11/2026, choix de Corentin) : le lutteur du joueur (src/page/personnage.ts).
  // Une nation « compte » pour lui quand ses 5 combats de Carrière sont tous gagnés avec lui (ou
  // rejoués avec lui) : exemplaires pour la fusion (13 en tout : de quoi monter Champion du Monde) et
  // buffs à certaines nations. Ses 25 quêtes (mini mode histoire, dans l'ordre), ses quêtes du jour et
  // de la semaine. Récompenses : pièces ($), boosters classiques, rares, épiques, buffs (+1, +2, +5 %).
  personnage: {
    // Choix de Corentin (30/11/2026, 0.51.0) : la carte Personnage est VOLONTAIREMENT plus forte que
    // les autres (le joueur s'y attache, l'améliore et la joue en ligne). Choix libre de ses actions
    // parmi les 15 actions ordinaires ; jamais d'action de Champion du Monde (avec elles : 92 % de
    // victoires). En 0.50.0 : au moins 2 actions de sa carte et -5 % de statistiques (abandonné).
    actionsDeLaCarte: 0, // actions de sa carte d'origine à garder au minimum
    malusStats: 0, // baisse de ses statistiques (0,05 = -5 %)
    exemplairesParNation: 1,
    // 30/11/2026 (choix de Corentin) : Champion du Monde exactement avec les 12 nations. Sa carte de
    // départ compte comme 1er exemplaire, la 1re nation n'en donne pas : Rare à la 5e nation, Épique à
    // la 8e, Légendaire à la 10e, Champion du Monde à la 12e (fusion : 5, 4, 3, 3 exemplaires).
    exemplairesPremiereNation: 0,
    exemplairesDerniereNation: 2, // la 12e nation
    // Mini-saison du Personnage (1er/12/2026, choix de Corentin) : après les 12 nations de sa Carrière,
    // 4 tournois individuels (double tableau) joués avec lui seul, inscription gratuite. Réussir une étape
    // = finir à `placeMax` ou mieux. Après les Jeux, le cycle recommence (Carrière puis mini-saison).
    // Récompense : buffs et exemplaires du lutteur, plus pièces et boosters ; aux Jeux, le cadre
    // « Champion olympique » (la 1re fois).
    miniSaison: [
      { nom: 'Tournoi qualificatif aux Championnats du monde', court: 'Qualif. Mondiaux', participants: 15, niveau: 'normal', placeMax: 3, recompense: { buff: 1, dollars: 30, boosters: 1 } },
      { nom: 'Championnats du monde', court: 'Mondiaux', participants: 30, niveau: 'fort', placeMax: 3, recompense: { exemplaires: 1, buff: 2, dollars: 60, boosters: 2 } },
      { nom: 'Tournoi qualificatif aux Jeux', court: 'Qualif. Jeux', participants: 15, niveau: 'fort', placeMax: 2, recompense: { buff: 2, dollars: 40, rares: 1 } },
      { nom: 'Les Jeux', court: 'Jeux', participants: 40, niveau: 'fort', placeMax: 1, recompense: { exemplaires: 2, buff: 5, dollars: 100, rares: 2 } },
    ] as { nom: string; court: string; participants: number; niveau: 'normal' | 'fort'; placeMax: number; recompense: { dollars?: number; boosters?: number; rares?: number; epiques?: number; buff?: number; exemplaires?: number } }[],
    buffsNations: { 2: 1, 5: 1, 8: 2, 11: 2, 12: 5 } as Record<number, number>, // n-ième nation comptée → buff (%)
    seuilIconeRouge: 0.75, // part des 25 quêtes réussies pour que l'icône passe du bleu au rouge
    // Les 25 quêtes, dans l'ordre : but à atteindre et récompense (textes dans src/page/personnage-quetes.ts).
    quetes: [
      { id: 'victoire', but: 1, recompense: { dollars: 20 } },
      { id: 'deck', but: 1, recompense: { dollars: 10 } },
      { id: 'carriere', but: 1, recompense: { boosters: 1 } },
      { id: 'points-10', but: 10, recompense: { dollars: 20 } },
      { id: 'entrainement-3', but: 3, recompense: { boosters: 1 } },
      { id: 'combo', but: 1, recompense: { dollars: 30 } },
      { id: 'nations-1', but: 1, recompense: { rares: 1 } },
      { id: 'sans-periode', but: 1, recompense: { boosters: 1 } },
      { id: 'fort', but: 1, recompense: { rares: 1 } },
      { id: 'victoires-10', but: 10, recompense: { dollars: 50 } },
      { id: 'nations-2', but: 2, recompense: { rares: 1 } },
      { id: 'podium', but: 1, recompense: { rares: 1 } },
      { id: 'rival', but: 1, recompense: { buff: 1 } },
      { id: 'nations-4', but: 4, recompense: { epiques: 1 } },
      { id: 'rare', but: 1, recompense: { rares: 1 } },
      { id: 'enchainement', but: 1, recompense: { boosters: 1 } },
      { id: 'tombe', but: 1, recompense: { rares: 1 } },
      { id: 'victoires-25', but: 25, recompense: { buff: 2 } },
      { id: 'nations-6', but: 6, recompense: { epiques: 1 } },
      { id: 'tournoi', but: 1, recompense: { rares: 2 } },
      { id: 'epique', but: 1, recompense: { epiques: 1 } },
      { id: 'victoires-50', but: 50, recompense: { dollars: 100 } },
      { id: 'legendaire', but: 1, recompense: { epiques: 2 } },
      { id: 'nations-12', but: 12, recompense: { epiques: 2 } },
      { id: 'champion', but: 1, recompense: { buff: 5 } },
    ] as { id: string; but: number; recompense: { dollars?: number; boosters?: number; rares?: number; epiques?: number; buff?: number } }[],
    // Quêtes du jour (2) et de la semaine (1, nouvelle chaque lundi), toujours avec le personnage.
    jour: [
      { id: 'j-victoires', but: 2, recompense: { dollars: 10 } },
      { id: 'j-points', but: 15, recompense: { dollars: 10 } },
    ] as { id: string; but: number; recompense: { dollars?: number; boosters?: number; rares?: number } }[],
    // 30/11/2026 (audit P5) : + 1 exemplaire du personnage, seulement une fois Champion du Monde (ses étoiles).
    semaine: { id: 's-victoires', but: 10, recompense: { rares: 1, exemplaires: 1 } },
  },
  // Buffs (lot D, 29/11/2026, choix de Corentin) : améliorent une carte d'un pourcentage (endurance,
  // force, récupération), pour toujours. Le pourcentage s'ajoute à celui de la fusion (une commune
  // Champion du Monde +15 % avec un buff de 5 % : +20 % sur ses chiffres de base). Plafond par carte.
  // Ils comptent dans tous les combats contre l'ordinateur, jamais en ligne (ni l'ordinateur en ligne).
  // Gagnés avec les quêtes du personnage et ses nations ; achetés dans la boutique (100 pièces = 1 €).
  // Équilibrage (30/11/2026, choix de Corentin) : divisés par trois (+3, +6, +15 % devenus +1, +2,
  // +5 %), plafond 5 % au lieu de 15,5 % : un buff de +3 % donnait autant qu'un niveau de fusion.
  // Guerre de clan (30/11/2026, choix de Corentin) : on n'y joue que des cartes Personnage, plus fortes
  // que les autres. Quand l'adversaire est l'équipe de l'ordinateur, elle reçoit un buff temporaire
  // (seulement pour cette guerre) selon le niveau moyen des 5 lutteurs du joueur, pour que le clan
  // gagne environ 60 % des duels (mesuré : joueur moitié « hasard », moitié « fort », actions de la
  // carte ou bien choisies). Les créateurs (ordinateur fort, Champions du Monde) restent les boss du
  // mois, plus durs à battre (choix de Corentin) : pas de buff, pas de malus. Le serveur fixe le buff au début de la guerre et le rejoue avec.
  guerre: {
    buffOrdinateur: [4, 7, 11, 12, 15], // % selon le niveau moyen : commune, rare, épique, légendaire, Champion du Monde
    buffCreateurs: 0, // %
  },
  buffs: {
    tailles: [1, 2, 5] as const, // %
    plafond: 5, // % de buffs au plus sur une même carte
    // 30/11/2026 (choix de Corentin) : prix baissés avec la taille des buffs (avant : 300, 500, 1 000).
    prixPieces: { 1: 100, 2: 200, 5: 450 } as Record<number, number>,
    // Anciennes tailles (avant le 30/11/2026) → nouvelles, pour convertir les sauvegardes.
    anciennes: { 3: 1, 6: 2, 15: 5 } as Record<number, number>,
    diviseurAncien: 3, // buffs déjà posés sur une carte : divisés par 3
  },
  // Objets de lutteur (Corentin, 05/12/2026, src/moteur/objets.ts) : gagnés aux événements, posés sur une
  // carte Lutteur et retirables. Un seul objet par emplacement (maillot, tête, outil) : 3 au plus par carte.
  // Ils comptent partout, en ligne et dans les tournois compris. Niveaux I, II, III (indice 1 à 3).
  objets: {
    niveaux: [1, 2, 3] as const,
    // Maillot (un par famille d'action) : I et II agissent sur l'action d'une case du deck (au choix du joueur,
    // quelle que soit sa famille) ; III sur toutes les actions de la famille du maillot. Depuis le 06/12/2026
    // (choix de Corentin) : quand cette action réussit (tirage de précision passé), elle rend de l'endurance.
    // Avant : elle coûtait 1 ou 2 de moins (trop fort : +8 à +13 points de victoire).
    maillotCase: [0, 0.3, 0.9, 0] as const, // niveau → endurance rendue par l'action de la case choisie (III : 0)
    maillotFamille: [0, 0, 0, 1.1] as const, // niveau → endurance rendue par chaque action de la famille
    ecouteurs: [0, 0.065, 0.12, 0.28] as const, // la zone verte descend de cette part de l'endurance max (06/12/2026)
    casque: [0, 0.05, 0.15, 0.25] as const, // chance de réussite en zone rouge en plus (06/12/2026)
    corde: [0, 0.4, 0.9, 2] as const, // endurance max en plus (à virgule depuis le 06/12/2026)
    poids: [0, 15, 45, 94] as const, // force en plus
    serviette: [0, 0.009, 0.022, 0.047] as const, // récupération en plus (+1, +2, +3 points)
    chaussures: [0, 0.03, 0.06, 0.17] as const, // chance de réussite en plus, en zones orange et rouge (06/12/2026)
    chaussuresFamilles: ['attaque', 'contre'] as readonly string[], // familles d'action qui profitent des chaussures
    maxInventaire: 99, // exemplaires d'un même objet gardés au plus
    // Fusion d'objets à la Forge du monde (Corentin, 08/12/2026, src/moteur/fusion-objets.ts) : `exemplaires`
    // objets identiques du sac + `pieces[niveau]` pièces = 1 objet du niveau au-dessus. Objets classiques seulement.
    fusion: { exemplaires: 3, pieces: { 1: 25, 2: 75 } as Record<number, number> },
    // Boutique d'objets, onglet Classique (Corentin, 06/12/2026) : chaque jour, quelques objets classiques en pièces,
    // les mêmes pour tous ; plus avec le Pass Lutteur. Un achat par objet et par jour. Les III ne s'achètent pas.
    boutique: { parJour: 3, parJourPass: 6, prix: { 1: 30, 2: 80 } as Record<number, number> },
    // Objets Nemea (étape 2 Nemea, plan validé par Corentin) : mêmes effets que les objets classiques, plus un
    // bonus de série selon le nombre d'objets Nemea posés sur la même carte (le palier le plus haut atteint compte,
    // les paliers ne s'additionnent pas).
    serieNemea: [
      { objets: 2, endurance: 1, force: 0 },
      { objets: 4, endurance: 2, force: 5 },
    ] as readonly { objets: number; endurance: number; force: number }[],
    // Objets Noël (Corentin, 06/12/2026) : comme Nemea, mêmes effets que les classiques, plus leur bonus de série.
    serieNoel: [
      { objets: 2, endurance: 1, force: 0 },
      { objets: 4, endurance: 2, force: 5 },
    ] as readonly { objets: number; endurance: number; force: number }[],
    // Objets Yalouz (Corentin, 08/12/2026) : « pareil que Nemea », à la marque Yalouz : mêmes effets, même bonus de série.
    serieYalouz: [
      { objets: 2, endurance: 1, force: 0 },
      { objets: 4, endurance: 2, force: 5 },
    ] as readonly { objets: number; endurance: number; force: number }[],
  },
  // Équilibre des objets (Corentin, 06/12/2026) : chaque objet d'un même niveau vise le même gain de victoires
  // (en points, deux lutteurs forts) ; scripts/equilibrer-objets.ts cherche les chiffres ci-dessus.
  equilibreObjets: { gainVise: [2, 4, 7] as const },
  // Photo du joueur sur sa carte Personnage (étape 1, 30/11/2026) : envoyée depuis le jeu, vérifiée
  // par Corentin avant d'apparaître. Format des illustrations du jeu (3:2, comme 1152 × 768).
  photos: {
    largeur: 960, // pixels, image de la carte
    hauteur: 640,
    largeurPresentation: 600, // pixels, 2e image (présentation dans les petits cadres)
    hauteurPresentation: 400,
    qualite: [0.82, 0.7, 0.58, 0.46], // qualités essayées tant que l'image dépasse le poids maximal
    poidsMax: 180_000, // octets par image (même limite dans les règles Firebase)
    poidsFichierMax: 20_000_000, // octets : fichier choisi sur le téléphone (au-delà, refusé avant traitement)
    cadrageVertical: 0.25, // 0 = haut, 0,5 = milieu : on garde plutôt le haut (la tête) d'une photo en hauteur
    delaiEnvoi: 60, // secondes au moins entre deux envois (même limite dans les règles Firebase)
    // Photos envoyées telles quelles (Corentin, 02/12/2026) : ni filtre ni recadrage, seulement réduites si
    // elles sont très grandes (une fiche Firebase ne dépasse pas 1 Mo). Corentin les télécharge depuis le
    // tableau de bord, les transforme en illustration (style Noël, plus tard « style personnage ») et dépose
    // l'image stylisée, recadrée au format de la carte : c'est elle seule qui apparaît chez les joueurs.
    // Image stylisée déposée par Corentin (02/12/2026) : pas de recadrage, elle couvre toute la carte comme les
    // cartes de la série Noël (800 × 1120, format 5:7) ; seulement réduite pour tenir dans ce cadre.
    pleine: { largeur: 800, hauteur: 1120 },
    original: { coteMax: 2048, cotesSecours: [1600, 1280], qualite: [0.9, 0.82, 0.72, 0.6], poidsMax: 450_000 },
    // Filtre « style carte » (src/page/photos-style.ts, 30/11/2026) : plus appliqué aux photos envoyées (02/12/2026) ;
    // sert encore aux illustrations de la carte Personnage sans photo (style-carte-affichage.ts).
    style: { saturation: 1.3, contraste: 1.1, niveaux: 7, lissage: 3, seuilTrait: 24, encre: 0.8, vignette: 0.4, chaleur: 0.6 },
  },
  // JARVIS dans le jeu (04/12/2026, choix de Corentin) : conversation d'aide avec Claude, depuis la fenêtre
  // JARVIS. Seulement les joueurs avec un compte (l'administrateur sans limite). Prix de Claude Sonnet 5.5
  // en dollars par million de jetons, pour compter la dépense du jour et s'arrêter au plafond.
  jarvisChat: {
    modele: 'claude-sonnet-5-5',
    conversationsParJour: 3,
    messagesParConversation: 8, // messages du joueur
    longueurMessage: 400, // caractères
    longueurReponse: 600, // caractères demandés à JARVIS
    longueurResume: 500,
    plafondJourDollars: 2.2, // ≈ 2 € par jour pour tout le jeu
    prixEntreeParMillion: 2,
    prixSortieParMillion: 10,
    prixCacheParMillion: 0.1,
  },
  // Coup de pouce de Darius (Corentin, 06/12/2026) : sur les écrans de menu, après `inactiviteMs` sans toucher l'écran,
  // un petit rond de Darius clignote (une fois par écran) ; il ouvre un court conseil sur ce que le joueur a à faire.
  // Actif pour tous les joueurs pendant leurs `joursNouveau` premiers jours, puis à réactiver dans le Profil.
  coupDePouce: { inactiviteMs: 5000, joursNouveau: 10 },
  // La montre connectée (Corentin, 10/12/2026 ; règles : montre.ts, textes : montre-textes.ts). Darius la remet à
  // l'arrivée sur la piste ; elle reçoit les messages des personnages et garde le but du moment.
  // - historiqueMax : messages gardés (les plus anciens s'effacent) ; partisMax : déclencheurs retenus.
  // - bulleMax / repliquesMax : longueur d'une bulle (caractères) et d'une scène (bulles), vérifiées par les tests.
  // - premierDelaiMs : attente avant le premier message après l'entrée dans le monde ; ecartMs : au moins ce temps
  //   entre deux arrivées (jamais deux messages d'un coup) ; veilleMs : rythme de la vérification.
  // - vibration : le motif de navigator.vibrate (ms) ; secousseMs : durée de la secousse du rond ; bandeauMs : durée
  //   du petit bandeau « Nouveau message ».
  // - seuils : victoires avant que les gardiens, Cocoach (la Route) et les proches n'écrivent ; pièces pour le
  //   message de la Boutique ; cartes pour celui de l'équipe.
  // - cibles : l'endroit du monde où mène « Y aller » pour chaque message et chaque but (identifiants de lieux.ts) ;
  //   histoire : par quête de l'histoire (src/page/histoire.ts).
  montre: {
    historiqueMax: 60,
    partisMax: 240,
    bulleMax: 120,
    repliquesMax: 7,
    apercuMax: 58,
    premierDelaiMs: 2500,
    ecartMs: 15000,
    veilleMs: 1000,
    vibration: [70, 50, 70],
    secousseMs: 900,
    bandeauMs: 4500,
    seuils: { pont: 1, route: 2, proches: 2, corentin: 3, piecesBoutique: 15, cartesEquipe: 2 },
    cibles: {
      accueil: 'quentin', premierCombat: 'club-malik', // accueil : la mission 1 de l'histoire (Quentin)
      premiereVictoire: 'nations-entree', recompense: 'vestiaire-coffre', cadeau: 'lettres', colis: 'lettres',
      equipe: 'club-tapis', fusion: 'forge-enclume', boutique: 'boutique-boosters', club: 'club-bureau', premierPont: 'port-navette',
      route: 'nations-entree', malik: 'club-malik', maman: 'maman-coco', corentin: 'corentin-createur', nouveautes: 'piste-hall', mondeSuivant: 'piste-hall',
      quete: 'quetes', noel: 'evenement-tournoi-panneau', championnat: 'competition-championnat', carriere: 'nations-entree',
    } as Record<string, string>,
    histoire: {
      carriere: 'nations-entree', deck: 'vestiaire-casiers', entrainement: 'club-malik', 'quete-jour': 'quetes', club: 'club-bureau',
      'nations-1': 'nations-entree', recrutement: 'club-bureau', podium: 'competition-tournois', achat: 'boutique-boosters',
      argent: 'competition-classement', invitation: 'facteur', fusion: 'forge-enclume', combos: 'ecole-david', 'nations-3': 'nations-entree',
      auto: 'nations-entree', tournoi: 'competition-tournois', enchainement: 'ecole-resul', equipe: 'competition-tournois',
      fragment: 'forge-enclume', rival: 'ecole-resul', fort: 'nations-entree', 'nations-6': 'nations-entree', epique: 'forge-enclume',
      'club-10': 'club-tableau', 'en-ligne': 'sociale-amis', or: 'competition-classement', champion: 'forge-enclume',
      'nations-9': 'nations-entree', invaincu: 'competition-tournois', 'nations-12': 'nations-entree', etoile: 'forge-enclume',
      'rival-legendaire': 'ecole-resul', 'rival-champion': 'ecole-resul',
    } as Record<string, string>,
  },
  // Le guidage « comme Pokémon » (Corentin, 12/12/2026 ; règles : src/moteur/missions.ts ; doc :
  // docs/monde-ouvert/histoire-guidee.md, partie 2). `suiviesMax` : quêtes secondaires suivies à la fois ;
  // `ecarteesMax` / `suiviesGardees` : bornes de la sauvegarde ; `distanceSigne` : distance (mètres) jusqu'à laquelle
  // un signe « ! » ou « ? » se voit au-dessus d'une tête (les noms, eux : monde.distanceEtiquette) ; `signeHaut` : de
  // combien de mètres le signe dépasse le nom ; `appelDelaiMs` : l'appel de Darius attend ce temps après le retour au monde.
  missions: { suiviesMax: 3, ecarteesMax: 40, suiviesGardees: 12, distanceSigne: 38, signeHaut: 0.55, appelDelaiMs: 900 },
  // « Sur les traces de Cocoach », les 20 missions de Saint-Barth (Corentin, 12/12/2026 ; règles : src/moteur/traces.ts ;
  // textes : traces-textes.ts). `primes` : pièces gagnées à la fin de chaque mission (indice = numéro de la mission) ;
  // `missionQuad` : la mission qui donne le quad ; `missionVisite` : la mission où Darius invite à New York (le
  // mi-parcours de Saint-Barth est atteint dès qu'elle commence) ; `missionMax` / `faitsMax` : bornes de la sauvegarde.
  traces: {
    primes: [0, 20, 30, 30, 40, 50, 40, 50, 60, 50, 60, 60, 70, 80, 60, 80, 80, 100, 60, 100, 150,
      // Les USA (missions 21 à 31, Corentin, 13/12/2026 : « fais tout jusqu'à la fin de l'histoire US »).
      50, 60, 60, 80, 90, 90, 100, 110, 120, 200, 0] as readonly number[],
    // La dernière mission de chaque destination : Saint-Barth (le champion, au bunker), les USA (le champion universitaire).
    finSbh: 20, finUsa: 31,
    missionQuad: 15, missionVisite: 9, missionMax: 60, faitsMax: 60,
    // Le bunker s'ouvre quand la mission du cocotier tombé (18) est finie : Cocoach y attend (missions 19 et 20).
    missionBunker: 19,
    // Le carnet de voyage WATW que Cocoach confie au champion de Saint-Barth (Corentin, 13/12/2026) : une page par
    // destination du tour du monde (docs/monde-ouvert/histoire-guidee.md, partie 5). Une page se remplit quand son
    // champion est battu ; son anecdote vient de Corentin (en attendant : une de sa maison, REGLES.corentin.anecdotes).
    carnet: {
      titre: 'Carnet de voyage WATW', sousTitre: 'Wrestling Around The World · 2014-2016',
      pages: [
        { id: 'sbh', nom: 'Saint-Barth', anecdote: 'En 2014, j’ai fait le tour du monde avec Wrestling Around The World : un grand voyage pour découvrir les luttes traditionnelles.' },
        { id: 'usa', nom: 'USA', anecdote: 'Mars 2015 : New York, puis l’Ohio et les finales NCAA. La lutte universitaire américaine, c’est un spectacle : des salles pleines, des fanfares, et des lutteurs qui ne lâchent jamais au sol.' },
        { id: 'france', nom: 'France' }, { id: 'suisse', nom: 'Suisse' }, { id: 'italie', nom: 'Italie' },
        { id: 'grece', nom: 'Grèce' }, { id: 'turquie', nom: 'Turquie' }, { id: 'bulgarie', nom: 'Bulgarie' }, { id: 'nord', nom: 'Le train du Nord' },
        { id: 'ouzbekistan', nom: 'Ouzbékistan' }, { id: 'asie', nom: 'Asie centrale' }, { id: 'japon', nom: 'Japon' }, { id: 'azerbaidjan', nom: 'Azerbaïdjan' },
        { id: 'caucase', nom: 'Caucase' }, { id: 'senegal', nom: 'Sénégal' }, { id: 'bretagne', nom: 'Bretagne' }, { id: 'russie', nom: 'Russie' },
        { id: 'mongolie', nom: 'Mongolie' }, { id: 'bresil', nom: 'Brésil : Rio' },
      ] as { id: string; nom: string; anecdote?: string }[],
    },
    // Ce que dit Cocoach à la fin d'un combat au bunker.
    combat: { gagne: 'Pas mal du tout ! Viens me voir : on n’a pas fini, tous les deux.', gagneChampion: 'Tu m’as battu, champion. Viens me voir, j’ai quelque chose pour toi.',
      perdu: 'Pas encore, Coach. Reprends ton souffle et reviens quand tu veux.',
      // Sur le Tapis Libre, perdu par tombé (Corentin, QCM du 23/12/2026) : le conseil qui explique le tombé.
      perduTombe: 'Tu étais à bout de souffle : garde-en pour le sol.',
      duelGagne: 'Bien joué, Coach. Tu as gagné ce combat.', duelPerdu: 'Pas cette fois, Coach. Reviens me voir quand tu veux.' },
    // Après la dernière mission : l'appel de Darius (le ticket pour les USA, le Mondial) et ce que dit Cocoach ensuite.
    fin: { titre: 'Le ticket pour les USA', objectif: 'Darius t’attend au Hall : ton ticket pour New York est prêt. Au bout du voyage : le Mondial, à Rio !', cible: 'piste-hall',
      apres: 'Tu es le champion de Saint-Barth, Coach. Mon carnet est dans ton sac : la prochaine page t’attend à New York.' },
    // Après la dernière mission des USA : l'appel de Darius (la prochaine page du carnet : la France, bientôt).
    appelFinUsa: { titre: 'Prochaine page : la France', objectif: 'Champion des USA ! La prochaine page du carnet, c’est la France, là où WATW a commencé. Le vol arrive bientôt.', cible: null },
    // Les USA : la récompense du champion universitaire (boosters épiques, dans les récompenses à ouvrir).
    championUsa: { epiques: 2 },
    // Les personnages des missions des USA : Enzo et Cocoach à New York (seulement pendant leur mission), l'entraîneur
    // et le champion universitaire dans le hall de la Tour. `lieu` : 'newyork' ou 'tour' ; `texte` : hors mission.
    persosUsa: [
      { id: 'ny-rival', nom: 'Enzo Varga', lieu: 'newyork', x: -22.5, z: 16, cote: 'ouest', texte: 'On se reverra au sommet, Coach.', mission: true },
      { id: 'ny-cocoach', nom: 'Cocoach', lieu: 'newyork', x: 6.5, z: -40, cote: 'sud', texte: 'Central Park, le meilleur endroit pour s’entraîner.', mission: true },
      { id: 'tour-coach', nom: 'Dan Mercer, l’entraîneur universitaire', lieu: 'tour', x: -9.5, z: 0.5, cote: 'est', texte: 'Au sol, Coach. Toujours au sol.', mission: false },
      { id: 'tour-champion', nom: 'Brody Callahan, champion universitaire', lieu: 'tour', x: -3.2, z: -7.6, cote: 'sud', texte: 'Le sommet se mérite, Coach.', mission: false },
    ] as { id: string; nom: string; lieu: 'newyork' | 'tour'; x: number; z: number; cote: 'sud' | 'est' | 'ouest' | 'nord'; texte: string; mission: boolean }[],
    // L'objet que Cocoach a caché sur l'Île Montagne (mission 5) : il n'est montré que pendant que le joueur le cherche.
    trace: { id: 'montagne-trace', nom: 'Un vieux sac de sport', lieu: 'montagne', x: 13, z: 4.5 },
  },
  // Monde ouvert, étape 1 « socle » (Corentin, 07/12/2026) : une île plate, un personnage qui marche quand on
  // glisse le doigt, une caméra qui le suit. Distances en mètres, vitesses en mètres par seconde.
  // - vitesseMarche / vitesseCourse : petit glissement = marche, glissement de `glisserCourse` pixels ou plus = course ;
  //   en dessous de `glisserMin` pixels, le personnage ne bouge pas (un simple appui n'est pas un déplacement).
  // Félicitations et quêtes mystère (Corentin, 08/12/2026 ; règles dans quete-mystere.ts).
  // - Darius (`persoFelicitations`) félicite toutes les `felicitationToutesLes` quêtes d'histoire réussies et donne
  //   un booster `boosterFelicitation`. Lui reparler ensuite lance sa quête mystère (une seule à la fois dans le jeu).
  // - Récompense d'une quête mystère : un booster `boosterQuete` et la carte mystère du personnage.
  // - L'œuf de la quête gravite autour du rond de Darius ; après `oeufInactiviteMs` sans toucher l'écran, JARVIS
  //   le rattrape (au plus tard `oeufRattrapageMs` après) et le range chez lui.
  // - `quetes` : dans l'ordre pour chaque personnage. `compte` : ce qui fait avancer la quête.
  //   histoireEpique = une quête d'histoire réussie (ou, histoire finie, un palier de saison sportive franchi)
  //   avec au moins un lutteur de rareté `rareteMin` (épique) ou plus dans Mon équipe (Corentin, 08/12/2026 : la
  //   série de base, donc les communes, ne sera plus jouable dans l'équipe). 5 easter eggs au plus dans le jeu.
  // - Cadeau de première rencontre : les `persosCadeau` donnent un booster `boosterCadeau` la première fois qu'on
  //   leur parle. Ceux de `propositionImmediate` (le facteur) proposent leur quête juste après ; les autres quand le
  //   joueur revient après les avoir perdus de vue (autre lieu, ou plus loin que `distancePerduDeVue`). Ceux de
  //   `persosEvenement` (le forain) n'ont de cadeau et de quête que pendant un événement.
  // - Autres comptes : defiJourSuite = Défi du jour réussi, plusieurs jours d'affilée ; championsEtoiles = cartes
  //   possédées au niveau Champion du Monde avec au moins `etoilesMin` étoiles ; palierSaison = paliers de la saison
  //   sportive franchis ; quetesEvenement = quêtes de l'événement en cours réussies depuis le départ de la quête.
  //   `remise` : l'élément où la récompense se prend (sinon le personnage). `evenement` : quête perdue si
  //   l'événement finit avant.
  // Malik, l'adversaire d'entraînement du monde ouvert (Corentin, 08/12/2026 ; règles dans src/moteur/malik.ts).
  // `pieces` : gagnées à chaque victoire ; `parJour` : victoires payées par jour (une défaite ne compte pas) ;
  // `paliers` : la force de Malik à chaque affrontement du jour (niveau de l'ordinateur, et niveau de sa carte :
  // 1 Épique, 2 Légendaire, 3 Champion du Monde). Il repart du premier palier le lendemain.
  // `attaqueJambes` (Corentin, 10/12/2026) : dans le monde seulement, Malik a toujours une attaque aux jambes. Si le
  // deck de sa carte n'en a pas (niveau Épique : German suplex), sa première attaque devient celle-ci, à son coût
  // habituel ; sa carte de collection ne change pas. Les attaques aux jambes : `priseDeDos.attaques`.
  malik: {
    perso: 'club-malik', carte: 'classique-malik', pieces: 25, parJour: 5, attaqueJambes: 'double_jambe' as IdAction,
    paliers: [{ niveau: 'facile', grade: 1 }, { niveau: 'normal', grade: 1 }, { niveau: 'fort', grade: 1 }, { niveau: 'fort', grade: 2 }, { niveau: 'fort', grade: 3 }],
  },
  // L'Île des Lutteurs, la ville vivante (Corentin, 08/12/2026 ; règles dans src/moteur/ile-lutteurs.ts). `persos` :
  // les cinq fantômes de la semaine, posés sur l'île ; `pieces` : gagnées à chaque fantôme battu ; `rattrapages` :
  // combats du week-end, en tout, contre les fantômes pas encore battus ; `paliers` : la force du fantôme selon le
  // nombre de victoires de la semaine (comme Malik) ; `pseudos` : les noms des bots (fictifs), tirés chaque lundi.
  ileLutteurs: {
    persos: ['lutteurs-fantome-1', 'lutteurs-fantome-2', 'lutteurs-fantome-3', 'lutteurs-fantome-4', 'lutteurs-fantome-5'],
    pieces: 40, rattrapages: 3,
    paliers: [{ niveau: 'facile', grade: 1 }, { niveau: 'normal', grade: 1 }, { niveau: 'fort', grade: 1 }, { niveau: 'fort', grade: 2 }, { niveau: 'fort', grade: 3 }],
    pseudos: ['Tigre_31', 'LaTenaille', 'Souplesse', 'DoubleJambe', 'Petit_Pont', 'Le_Roc', 'Koala_Lutteur', 'Tapis_Rouge', 'Bras_Roule', 'Ceinture_Avant', 'Mamie_Suplex', 'Zig_Zag'],
  },
  // Le voyage rapide (Corentin, 08/12/2026 ; règles dans src/moteur/voyage.ts). `escales` : les îles que la navette
  // relie. `quai` : l'élément où l'on arrive ; `pont` : le pont à ouvrir d'abord (tous ses fantômes battus) ;
  // `bateau` : l'île n'est desservie que lorsque le bateau des événements est là.
  voyage: { escales: [
    { lieu: 'ile', nom: 'Île principale', quai: 'port-navette' },
    { lieu: 'montagne', nom: 'Île Montagne', quai: 'montagne-navette', pont: 'pont-montagne' },
    { lieu: 'competition', nom: 'Île Compétition', quai: 'competition-navette', pont: 'pont-competition' },
    { lieu: 'sociale', nom: 'Île Sociale', quai: 'sociale-navette', pont: 'pont-sociale' },
    { lieu: 'sable', nom: 'Île du Sable', quai: 'sable-navette', pont: 'pont-sable' },
    { lieu: 'evenement', nom: 'Île d’événement', quai: 'evenement-bateau', bateau: true },
    // L'Île des Lutteurs, la ville vivante (Corentin, 08/12/2026) : la navette y va quand les quatre ponts sont ouverts.
    { lieu: 'lutteurs', nom: 'L’Île des Lutteurs', quai: 'lutteurs-navette', ponts: ['pont-montagne', 'pont-competition', 'pont-sociale', 'pont-sable'] },
  ] as { lieu: string; nom: string; quai: string; pont?: string; ponts?: string[]; bateau?: boolean }[] },
  // Les deux arbitres du monde ouvert (Corentin, 08/12/2026 ; règles dans src/moteur/arbitre.ts, textes dans
  // src/moteur/reglement-lutte.ts). `perso` : l'arbitre des tournois, une question par jour ; `persoLecon` : l'arbitre
  // de l'entraînement, qui apprend le règlement. Bonne réponse : `pieces`, plus `piecesParJour` par jour de série
  // (bonnes réponses d'affilée, jour après jour), au plus `piecesMax`. Tous les `objetTous` jours de série : un objet
  // classique de niveau I, puis de niveau II à partir de `objetNiveauIIDes` jours. `sujetsParPage` : sujets proposés
  // à la fois par l'arbitre de l'entraînement (exception voulue à `monde.choixMax`, comme les 3 réponses du quiz).
  arbitre: { perso: 'competition-arbitre', persoLecon: 'club-arbitre', pieces: 20, piecesParJour: 10, piecesMax: 80, objetTous: 7, objetNiveauIIDes: 28, sujetsParPage: 3 },
  // Le Rival du monde ouvert (Corentin, 09/12/2026 ; règles dans src/moteur/rival.ts). Un seul personnage, qui
  // apparaît devant la dernière nouveauté : une île dont le pont vient de s'ouvrir (`iles`), un événement qui démarre
  // (`evenement`, près du bateau des événements de l'Île principale). Battu : `pieces` et un objet classique de niveau
  // `objetNiveau`. `paliers` : sa carte et son niveau selon le nombre de fois où il a déjà été battu (le dernier
  // palier sert ensuite). En attendant son portrait et sa carte, il emprunte la carte d'un lutteur Classique.
  rivalMonde: {
    nom: 'Enzo Varga', pieces: 40, objetNiveau: 1, // Enzo Varga, le prodige (nom choisi par Corentin, 09/12/2026)
    paliers: [
      { carte: 'classique-axel', niveau: 'facile', grade: 1 }, { carte: 'classique-axel', niveau: 'normal', grade: 1 },
      { carte: 'classique-axel', niveau: 'normal', grade: 2 }, { carte: 'classique-axel', niveau: 'fort', grade: 2 },
    ],
    iles: [
      { id: 'ile-montagne', pont: 'pont-montagne', perso: 'rival-montagne', texte: 'Tiens, tiens… Tu as passé le pont, toi aussi ? Ne crois pas que la montagne t’appartienne, Coach. Ici, le meilleur, c’est moi. Viens me le prouver sur le tapis !' },
      { id: 'ile-competition', pont: 'pont-competition', perso: 'rival-competition', texte: 'Encore toi ! Tu arrives à peine sur l’Île Compétition et tu te vois déjà sur le podium ? Il faudra d’abord me passer dessus. En garde !' },
      { id: 'ile-sociale', pont: 'pont-sociale', perso: 'rival-sociale', texte: 'Tu viens te faire des amis, Coach ? Moi, je suis venu te battre devant tout le monde. On règle ça maintenant !' },
      { id: 'ile-sable', pont: 'pont-sable', perso: 'rival-sable', texte: 'Le sable, c’est mon terrain. Tu as battu trois gardiens pour arriver ici ? Voyons si tu tiens encore debout face à moi !' },
    ],
    evenement: { id: 'evenement', perso: 'rival-evenement', texte: 'Un nouvel événement, et devine qui est arrivé avant toi ? Avant de monter sur ce bateau, montre-moi que tu le mérites, Coach !' },
    conseil: { gagne: 'Pff… Tu as eu de la chance. On se reverra, Coach, et plus vite que tu ne le crois.', perdu: 'Trop facile ! Je reste ici : reviens quand tu seras au niveau.' },
  },
  // Le personnage d'événement qui court d'île en île (Corentin, 09/12/2026 ; règles dans src/moteur/coureur.ts, sa
  // course dans src/moteur/pnj.ts). `evenements` : pour chaque événement, les îles de sa course dans l'ordre, sa carte
  // et son niveau. `pieces` : par île où il est battu ; `quete.pieces` : en plus, quand il est battu partout (la
  // quête cachée). Pour l'instant un seul événement, FICTIF, pour les essais de l'aperçu (rien dans le calendrier) :
  // nom, carte, récompenses et textes sont provisoires.
  // Les objets à collectionner (Corentin, 10/12/2026 ; règles : src/moteur/objets-collection.ts). Sans effet en jeu :
  // ils se collectionnent. Le Sac en garde `sac` au plus ; au-delà, le plus ancien part tout seul au coffre-fort de la
  // Maison du lutteur (un objet de quête, lui, reste dans le Sac). `noms` : le nom de chaque objet.
  collectionObjets: {
    // `sac` : les places du Sac. Elles ne comptent que les objets échangeables chez Ludo (REGLES.brocanteur.accepte) ;
    // un de plus, et le plus ancien part au coffre-fort. Les souvenirs (autres catégories) n'ont pas de limite.
    sac: 10,
    noms: {
      'coco-corde': 'Corde à sauter de Coco', 'coco-casque': 'Casque de Coco', 'coco-ecouteurs': 'Écouteurs de Coco',
      'coco-chaussures': 'Chaussures de lutte de Coco', 'coco-chapeau': 'Chapeau de paille de Coco',
      'coco-maillot': 'Maillot de la salle de Coco', 'coco-lunettes': 'Lunettes connectées de Coco',
      'cache-sifflet': 'Vieux sifflet d’arbitre', 'cache-medaille': 'Médaille en chocolat', 'cache-photo': 'Photo dédicacée d’un champion',
      'cache-carnet': 'Carnet d’entraînement oublié', 'cache-lettre': 'Lettre d’un supporter', 'cache-micro': 'Micro du speaker',
      'cache-bourse': 'Porte-monnaie porte-bonheur', 'cache-ceinture': 'Mini ceinture de champion', 'cache-gourde': 'Gourde cabossée',
      'cache-strap': 'Rouleau de strap',
      'combat-sablier': 'Sablier de combat', 'combat-jeton': 'Jeton de face-à-face', 'combat-coupe': 'Petite coupe de vainqueur',
      'evenement-plan': 'Plan griffonné de Toto', 'evenement-dossard': 'Dossard du Coureur', 'evenement-cadenas': 'Cadenas du bunker',
    } as Record<string, string>,
    // Les catégories des objets rares (Corentin, 10/12/2026 ; règles : src/moteur/objets-rares.ts). La catégorie d'un
    // objet, c'est l'activité qui permet de le gagner. Elle se lit sur son nom de code : un objet de `caches` est
    // toujours de la catégorie `categorieCaches` ; sinon son `prefixe` décide ; sinon `categorieCaches` aussi.
    // `ou` : la phrase « où en trouver » du Sac (Ludo la reprend pour ses tuyaux).
    categories: [
      { id: 'exploration', nom: 'Exploration', prefixe: 'cache-', ou: 'Fouille les îles et les montagnes : de petits objets y sont cachés. Ils reviennent chaque lundi.' },
      { id: 'combats', nom: 'Combats', prefixe: 'combat-', ou: 'Gagne un combat dans le monde : gardien de pont, Malik, Enzo Varga ou un lutteur de l’Île des Lutteurs. Un objet à ta première victoire du jour, quatre par semaine au plus.' },
      { id: 'quetes', nom: 'Quêtes des personnages', prefixe: 'coco-', ou: 'Retrouve l’affaire que la Maman de Coco cherche chaque jour, et rends-la-lui : elle t’en laisse un souvenir.' },
      { id: 'evenements', nom: 'Événements', prefixe: 'evenement-', ou: 'Aide Toto, qui passe chaque semaine sur une île, bats le Coureur des événements sur toutes ses îles, et trouve le bunker de Coco.' },
    ] as { id: string; nom: string; prefixe: string; ou: string }[],
    categorieCaches: 'exploration',
    // Les objets rares gagnés ailleurs que dans une cachette. `combats` : une victoire contre un lutteur du monde
    // (gardien de pont, Malik, le Rival, un lutteur de l'Île des Lutteurs) donne un des `objets`, au hasard :
    // `parJour` par jour et `parSemaine` par semaine au plus. `evenements` : l'objet donné une fois par semaine par
    // Toto (son duel joué, gagné ou perdu), par le Coureur (battu sur toutes ses îles) et, une seule fois, au bunker.
    gains: {
      combats: { parJour: 1, parSemaine: 4, objets: ['combat-sablier', 'combat-jeton', 'combat-coupe'] },
      evenements: { toto: 'evenement-plan', coureur: 'evenement-dossard', bunker: 'evenement-cadenas' },
    },
    // Icône de chaque objet (public/ui/icones). Chapeau et lunettes : provisoires, en attendant leurs illustrations.
    icones: {
      'coco-corde': 'objet-corde', 'coco-casque': 'objet-casque', 'coco-ecouteurs': 'objet-ecouteurs', 'coco-chaussures': 'objet-chaussures',
      'coco-chapeau': 'objet-chapeau-coco', 'coco-maillot': 'objet-maillot-attaque', 'coco-lunettes': 'objet-lunettes-coco',
      'cache-sifflet': 'monde-sifflet', 'cache-medaille': 'medaille', 'cache-photo': 'monde-photo', 'cache-carnet': 'monde-carnet',
      'cache-lettre': 'monde-lettres', 'cache-micro': 'monde-micro', 'cache-bourse': 'bourse', 'cache-ceinture': 'ceinture',
      // Objets rares des combats et des événements : icônes provisoires, en attendant leurs illustrations.
      'combat-sablier': 'temps', 'combat-jeton': 'combat', 'combat-coupe': 'tournois',
      'evenement-plan': 'monde-carte', 'evenement-dossard': 'badge-challenger', 'evenement-cadenas': 'cadenas',
    } as Record<string, string>,
    // Les petits objets cachés sur la carte (Corentin, 09/12/2026) : un par endroit ; ils reviennent tous chaque lundi.
    // Ils rejoignent la collection (le Sac, puis le coffre-fort). Positions vérifiées par un test (sur la terre, libres).
    caches: [
      { id: 'cache-sifflet', lieu: 'ile', x: -39, z: -18 }, { id: 'cache-medaille', lieu: 'ile', x: 51, z: 12 },
      { id: 'cache-photo', lieu: 'montagne', x: -34.5, z: 4.5 }, { id: 'cache-gourde', lieu: 'montagne', x: 31.5, z: 19.5 },
      { id: 'cache-ceinture', lieu: 'competition', x: 15, z: 28.5 }, { id: 'cache-micro', lieu: 'competition', x: 7.5, z: -16.5 },
      { id: 'cache-lettre', lieu: 'sociale', x: -24, z: 25.5 }, { id: 'cache-bourse', lieu: 'sociale', x: 13.5, z: 19.5 },
      { id: 'cache-strap', lieu: 'sable', x: -18, z: -3 }, { id: 'cache-carnet', lieu: 'lutteurs', x: -15, z: 18 },
    ],
    // Les cachettes de montagne, réservées aux objets rares (Corentin, 10/12/2026) : des endroits stratégiques sur
    // les sommets, à découvrir en grimpant. `endroit` : « sommet » (sur la plate-forme du haut, à côté du point de
    // vue), « replat » (à mi-pente, sur le deuxième sentier d'un grand sommet), « derriere » (au pied du sommet, du
    // côté opposé aux sentiers). Pour l'instant ce ne sont que des emplacements (aucun objet n'y est posé) : un test
    // vérifie que chacun est libre et qu'on y arrive à pied. Les objets rares et leur tirage restent à brancher.
    // (`lieu`, `x`, `z` d'abord : outils/agrandir-ile.py sait ainsi les déplacer avec leur île.)
    cachettesRares: [
      { lieu: 'ile', x: 43, z: -11.1, sommet: 'Morne de l\'est', endroit: 'sommet' }, { lieu: 'ile', x: 51.1, z: -8.7, sommet: 'Morne de l\'est', endroit: 'replat' },
      { lieu: 'ile', x: 37.2, z: 1.2, sommet: 'Morne de l\'est', endroit: 'derriere' },
      { lieu: 'ile', x: -19.5, z: 17.2, sommet: 'Morne du sud', endroit: 'sommet' }, { lieu: 'ile', x: -26.8, z: 19, sommet: 'Morne du sud', endroit: 'derriere' },
      { lieu: 'montagne', x: 1.5, z: -8.1, sommet: 'Le Sommet', endroit: 'sommet' }, { lieu: 'montagne', x: 13.4, z: -2.1, sommet: 'Le Sommet', endroit: 'replat' },
      { lieu: 'montagne', x: -19.1, z: -6, sommet: 'Le Sommet', endroit: 'derriere' },
      { lieu: 'competition', x: -2.5, z: -49.6, sommet: 'Le Volcan', endroit: 'sommet' }, { lieu: 'competition', x: 2.2, z: -43.4, sommet: 'Le Volcan', endroit: 'replat' },
      { lieu: 'competition', x: 2.5, z: -56.8, sommet: 'Le Volcan', endroit: 'derriere' },
      { lieu: 'competition', x: -8.5, z: -26.1, sommet: 'Les Pitons', endroit: 'sommet' }, { lieu: 'competition', x: -2.8, z: -30.8, sommet: 'Les Pitons', endroit: 'derriere' },
      { lieu: 'sociale', x: 0, z: -35.4, sommet: 'Falaise du nord', endroit: 'sommet' }, { lieu: 'sociale', x: 18, z: -32, sommet: 'Falaise du nord', endroit: 'derriere' },
      { lieu: 'sable', x: -9, z: -2.3, sommet: 'Le Rocher', endroit: 'sommet' }, { lieu: 'sable', x: -14.2, z: -4.8, sommet: 'Le Rocher', endroit: 'derriere' },
      { lieu: 'lutteurs', x: -32, z: 19.9, sommet: 'Le Volcan', endroit: 'sommet' }, { lieu: 'lutteurs', x: -36.3, z: 26.9, sommet: 'Le Volcan', endroit: 'replat' },
      { lieu: 'lutteurs', x: -30.1, z: 9.9, sommet: 'Le Volcan', endroit: 'derriere' },
      { lieu: 'evenement', x: -18.5, z: 3.2, sommet: 'Le Rocher', endroit: 'sommet' }, { lieu: 'evenement', x: -19, z: -0.9, sommet: 'Le Rocher', endroit: 'derriere' },
    ] as { lieu: string; sommet: string; endroit: 'sommet' | 'replat' | 'derriere'; x: number; z: number }[],
  },
  // Le brocanteur (Corentin, 09/12/2026 ; règles : src/moteur/brocanteur.ts). Il change d'étal chaque semaine (un des
  // `etals`, dans un lieu ouvert au joueur). L'échange (Corentin, QCM du 10/12/2026) : il ne prend que les objets
  // rares des catégories `accepte` (Exploration, Combats), `parCategorie` de chaque, choisis par le joueur dans son
  // Sac ou dans son coffre-fort (Ludo puise aussi dans le coffre) ; seuls ces objets partent, contre quatre objets de lutteur de niveau `niveau`, un par emplacement. Les
  // autres catégories (Quêtes des personnages, Événements) forment la « collection souvenir » : rangées à part,
  // hors des places du Sac, jamais échangées.
  brocanteur: {
    nom: 'Ludo, le brocanteur', perso: 'brocanteur', niveau: 3,
    accepte: ['exploration', 'combats'] as string[], parCategorie: 4,
    etals: [
      { lieu: 'ile', x: 18, z: -9 }, { lieu: 'montagne', x: -4.5, z: 18 }, { lieu: 'competition', x: -15, z: -15 },
      { lieu: 'sociale', x: -7.5, z: -9 }, { lieu: 'sable', x: -1.5, z: -6 }, { lieu: 'lutteurs', x: -3, z: -6 },
    ],
    // `{n}` : le nombre d'objets par catégorie (`parCategorie`) ; `{total}` : le nombre d'objets de l'échange ;
    // `{manque}` : ce qu'il manque, par catégorie (« 1 d’Exploration et 3 de Combats ») ; `{ou}` : la phrase « où en
    // trouver » de la catégorie la plus en retard ; `{a}` et `{max}` : les places prises du Sac, sur combien.
    textes: {
      bonjour: 'Approche, Coach ! Moi, c’est Ludo, le frère de Coco. Lui, il perd ses affaires ; moi, je récupère celles des autres.',
      regle: 'Je prends les objets rares d’Exploration et de Combats, du Sac comme du coffre-fort : {n} de chaque, à toi de choisir. En échange : quatre objets de niveau III.',
      manque: 'Il te manque encore {manque}.',
      pret: 'Tu as ce qu’il me faut, Coach ! Choisis {n} objets d’Exploration et {n} de Combats : je te donne quatre objets de niveau III, un maillot, un pour la tête, un outil et des chaussures.',
      merci: 'Affaire conclue ! Tes autres objets rares n’ont pas bougé.',
      choisir: 'Choisir mes {total} objets',
      // Son tuyau (src/moteur/brocanteur.ts) : ce qu'il ne prend pas et pourquoi, puis où chercher ce qu'il manque.
      tuyau: 'Un tuyau, Ludo ?',
      tuyauRefus: 'Les souvenirs des personnages et des événements, je n’y touche pas : on te les a donnés à toi, garde-les dans ta vitrine.',
      tuyauManque: 'Il te manque {manque}. Mon tuyau : {ou}',
      tuyauPret: 'Tu as déjà de quoi faire affaire : choisis tes {total} objets !',
      // L'écran de choix (src/page/ecrans/ludo-choix.ts).
      choixTitre: 'L’échange de Ludo',
      choixNote: 'Touche les objets que tu donnes à Ludo : {n} d’Exploration et {n} de Combats. Ceux marqués « coffre » sont dans ton coffre-fort.',
      choixCoffre: 'coffre',
      choixPourMoi: 'Choisir pour moi', choixEchanger: 'Échanger', choixAnnuler: 'Plus tard',
      choixAide: '« Choisir pour moi » prend d’abord dans ton coffre-fort, puis tes doubles, puis tes objets les plus anciens.',
      confirmeTitre: 'Marché conclu ?',
      confirme: 'Tu donnes ces {total} objets à Ludo. Tu reçois quatre objets utilisables de niveau III : un maillot, un pour la tête, un outil et des chaussures.',
      confirmeOui: 'Oui, échanger', confirmeNon: 'Changer mon choix',
      refus: 'Ce choix ne va pas : il me faut {n} objets d’Exploration et {n} de Combats, pris dans ton Sac ou dans ton coffre-fort.',
      // Le Sac (src/page/ecrans/sac-rares.ts).
      sacEchange: 'À échanger chez Ludo', sacPret: 'Tu as de quoi faire affaire : va voir Ludo, le brocanteur !',
      sacRegle: 'Ludo, le brocanteur, prend {n} objets d’Exploration et {n} de Combats, que tu choisis, contre quatre objets utilisables de niveau III.',
      // `{coffre}` : combien d'objets à échanger attendent au coffre-fort (comptés dans la progression).
      sacCoffre: 'Ludo compte aussi ton coffre-fort : {coffre} de ces objets y sont rangés.', sacCoffreUn: 'Ludo compte aussi ton coffre-fort : un de ces objets y est rangé.',
      sacPlaces: 'Places du Sac : {a} / {max}. Quand elles sont toutes prises, le plus ancien objet part au coffre-fort de ta maison.',
      souvenirs: 'Collection souvenir',
      souvenirsNote: 'Les objets des personnages et des événements se gardent : Ludo ne les prend pas, et ils n’occupent aucune place du Sac. Ils ne servent pas en combat.',
    },
  },
  // Le Papa de Coco (Corentin, 09/12/2026 ; règles : src/moteur/papa-coco.ts). Toujours une caméra sur lui. Il vient
  // après une carrière ou une saison terminée, sur l'île où se trouve le joueur (`emplacements` : un par île ;
  // `ileParDefaut` sinon), raconte une de ses `anecdotes` (dans l'ordre), puis donne rendez-vous à la Maison de Coco
  // (`maison`) : `booster` et un objet de niveau `objetNiveau`. `cadeaux` : le nombre de cadeaux en tout (un par
  // anecdote) ; ensuite il raconte sans cadeau. `connu` : sa question, posée une fois avec l'anecdote n° `apres`.
  papaCoco: {
    nom: 'Papa de Coco', maison: 'papa-maison', ileParDefaut: 'ile', cadeaux: 5, objetNiveau: 1,
    booster: 'rare' as 'classique' | 'rare' | 'epique',
    emplacements: { ile: 'papa-ile', montagne: 'papa-montagne', competition: 'papa-competition', sociale: 'papa-sociale', sable: 'papa-sable' },
    anecdotes: [
      'Je n’ai pas raté une compétition de mon fils depuis ses 5 ans jusqu’à ses 21 ans ! Et j’ai tout filmé.',
      'Je suis son premier fan… mais ne lui dis pas, c’est un secret.',
      'Le sport c’est bien, mais les études aussi : il faut trouver le bon équilibre pour performer dans les deux.',
      'Si tu te donnes à fond et que tu vis ton projet, alors tu es sur le bon chemin.',
      'Dis-moi, Coach… comment tu as connu Coco ?',
    ],
    connu: {
      apres: 4, choix: ['Sur les réseaux', 'Avec l’app WBC', 'Dans la vraie vie'],
      reponses: ['Ah, les réseaux ! Il y passe des heures, à tout expliquer.', 'Le jeu ! Il y a mis tout son cœur, tu sais.', 'En vrai ? Alors tu sais déjà qu’il ne tient pas en place !'],
    },
    textes: {
      accueil: 'Attends, ne bouge pas, je filme ! Bravo, Coach, quel parcours ! Moi, c’est le papa de Coco.',
      ecoute: 'Merci, Papa de Coco !',
      rendezvous: 'Passe me voir à la Maison de Coco : j’ai quelque chose pour toi.',
      aurevoir: 'Allez, je range la caméra. Continue comme ça, Coach : je reviendrai filmer ton prochain exploit !',
      maison: 'Te voilà, Coach ! Souris, ça tourne… Tiens, c’est pour toi : tu l’as bien mérité.',
      cadeau: 'Recevoir son cadeau', merci: 'Cadeau du Papa de Coco',
    },
  },
  // Toto, le meilleur ami de Coco (Corentin, 10/12/2026 ; règles : src/moteur/toto.ts). Chaque semaine, sur une des
  // `iles` (ouverte au joueur, à tour de rôle), il a perdu une affaire empruntée à Coco : un objet de lutteur Nemea de
  // niveau `objetNiveau` (`objetNiveauRare` une semaine sur `rareToutesLes`), pris dans `objets` à tour de rôle (les
  // chaussures d'abord). `cachettes` par île : là où on le trouve, là où l'affaire traîne, là où il cherche ensuite.
  // `dojo` : sa place au dojo du Club, pour le duel (`duel` : carte modèle, niveau de jeu, grade) ; le coach du joueur
  // y porte l'affaire de Coco. Battu : le joueur la garde. Vainqueur : il la reprend, `pieces` de consolation.
  // `{affaire}` dans les textes : le nom de l'affaire de la semaine.
  toto: {
    nom: 'Toto', dojo: 'toto-dojo', nomObjetPerdu: 'Une affaire de Coco', pieces: 30, cachettes: 3, objetNiveau: 2, objetNiveauRare: 3, rareToutesLes: 4,
    iles: ['ile', 'montagne', 'competition', 'sociale', 'sable'] as readonly string[],
    objets: ['chaussures', 'corde', 'casque', 'ecouteurs', 'serviette', 'poids'] as const,
    noms: {
      chaussures: 'les chaussures de Coco', corde: 'la corde à sauter de Coco', casque: 'le casque de Coco',
      ecouteurs: 'les écouteurs de Coco', serviette: 'la serviette de Coco', poids: 'les haltères de Coco',
    } as Record<string, string>,
    duel: { carte: 'classique-stephan', niveau: 'fort' as 'facile' | 'normal' | 'fort', grade: 2 },
    textes: {
      annonce: 'Coach ! Catastrophe… J’ai emprunté {affaire} sans rien dire, juste pour essayer. Et impossible de remettre la main dessus ! C’est tombé quelque part sur cette île. Tu m’aides à chercher ? Moi, je fouille de mon côté !',
      aider: 'Je t’aide à chercher',
      cherche: 'Toujours rien de mon côté… Continue de chercher sur l’île, Coach ! Si Coco se réveille de sa sieste avant qu’on ait tout retrouvé, c’est la fin des haricots !',
      trouve: 'Tu as retrouvé {affaire} ! Toto cherche encore, ailleurs sur l’île : va vite le prévenir.',
      rendu: 'Quoi ?! Tu as retrouvé {affaire} ? Tu me sauves la vie, Coach ! Dis… avant de tout rendre à Coco, ça te dirait d’essayer ? Rejoins-moi au dojo du Club, sur l’île principale !',
      rendezVous: 'Rendez-vous au dojo',
      defi: 'Te voilà ! Allez, équipe-toi et monte sur le tapis : un petit duel, toi contre moi. Tu combats avec {affaire} !',
      gagne: 'Ouh là… j’ai la tête qui tourne. Bravo, Coach ! Et merci pour le coup de main d’aujourd’hui. Bon, je file ! (Encore étourdi, Toto est parti sans reprendre {affaire}.)',
      perdu: 'Bien essayé, Coach ! Ne lâche rien. Je rapporte tout à Coco… La semaine prochaine, on se recroisera peut-être ! (Toto a repris {affaire}.)',
    },
  },
  // La Maman de Coco (Corentin, 10/12/2026 ; règles : src/moteur/maman-coco.ts). Elle se tient près de la Maison de
  // Corentin, toute la semaine, chaque semaine. Chaque jour, elle cherche un des 7 objets perdus de son fils (un objet
  // différent chaque jour de la semaine) ; il est caché dans une de ses 4 cachettes (tirée au hasard du jour parmi
  // celles d'une île ouverte). Le joueur le ramasse (Sac), le lui rapporte : `pieces`, et une copie de l'objet
  // rejoint sa collection. Les 7 objets de la semaine rendus : `semaine` (un booster épique).
  // Cachettes : `lieu` (île ou intérieur), position ; chaque objet en garde au moins une sur l'île principale ou
  // dans un de ses intérieurs (test). Textes : l'humour d'une maman qui range le bazar de son fils.
  mamanCoco: {
    nom: 'Maman de Coco', perso: 'maman-coco', pieces: 40, semaine: { booster: 'epique' as 'classique' | 'rare' | 'epique' },
    ordre: ['corde', 'casque', 'ecouteurs', 'chaussures', 'chapeau', 'maillot', 'lunettes'] as const,
    objets: {
      corde: {
        nom: 'sa corde à sauter', cachettes: [{ lieu: 'club', x: -6, z: 3.6 }, { lieu: 'ecole', x: 4.6, z: 2.6 }, { lieu: 'montagne', x: 2.4, z: 24.6 }, { lieu: 'competition', x: 21.8, z: 6 }],
        demande: 'Sa corde à sauter ! Il saute à la corde tous les matins « pour le cardio », qu’il dit… et il la laisse traîner partout. Va voir du côté des salles d’entraînement, Coach.',
      },
      casque: {
        nom: 'son casque', cachettes: [{ lieu: 'vestiaire', x: 2.6, z: 2.6 }, { lieu: 'ile', x: -19.5, z: 5.7 }, { lieu: 'sociale', x: -12, z: 7.5 }, { lieu: 'competition', x: 17.7, z: -28.5 }],
        demande: 'Son casque de lutte ! Les oreilles, Coach, les oreilles ! Je lui dis toujours de le mettre. Il doit être près d’un vestiaire ou d’un tapis.',
      },
      ecouteurs: {
        nom: 'ses écouteurs', cachettes: [{ lieu: 'sociale', x: 12, z: 7.8 }, { lieu: 'ile', x: -35.2, z: -0.8 }, { lieu: 'sable', x: -9, z: 4.5 }, { lieu: 'lutteur', x: 5.6, z: -5.6 }],
        demande: 'Ses écouteurs… Il écoute sa musique « de motivation » à fond, et après il ne m’entend plus l’appeler pour manger. Cherche là où l’on se pose : un café, le port, un coin tranquille.',
      },
      chaussures: {
        nom: 'ses chaussures de lutte', cachettes: [{ lieu: 'ile', x: -2.4, z: 9.6 }, { lieu: 'vestiaire', x: -2.6, z: -2.8 }, { lieu: 'club', x: 6.8, z: 2 }, { lieu: 'lutteurs', x: 12, z: -12.8 }],
        demande: 'Ses chaussures de lutte ! Une seule paire, et il les sème à chaque entraînement. Regarde près des tapis : il les enlève toujours au bord.',
      },
      chapeau: {
        nom: 'son chapeau de paille', cachettes: [{ lieu: 'ile', x: -8.2, z: 20.9 }, { lieu: 'sable', x: -12, z: 8.4 }, { lieu: 'sociale', x: -10.5, z: 30.8 }, { lieu: 'evenement', x: 7.5, z: 18.8 }],
        demande: 'Son chapeau de paille ! Il l’a acheté « pour l’image », et il le pose sur le sable dès qu’il voit la mer. Fais le tour des plages, Coach.',
      },
      maillot: {
        nom: 'son maillot de la salle', cachettes: [{ lieu: 'club', x: -2, z: 3.8 }, { lieu: 'ile', x: 3.3, z: 9.3 }, { lieu: 'evenement', x: -5.4, z: 6.6 }, { lieu: 'ile', x: 4.8, z: 22.6 }],
        demande: 'Son maillot de la salle… Il dit qu’il porte bonheur, alors il ne le lave jamais. Suis l’odeur, Coach : près d’un coin d’entraînement, d’un tapis de combat ou de la plage.',
      },
      lunettes: {
        nom: 'ses lunettes connectées', cachettes: [{ lieu: 'sociale', x: 21, z: 9.9 }, { lieu: 'montagne', x: 6.6, z: 24.9 }, { lieu: 'corentin', x: -2.6, z: -2 }, { lieu: 'lutteurs', x: -29.2, z: -6.3 }],
        demande: 'Ses lunettes connectées, celles qui filment ses séances ! Il les a sûrement posées là où la vue est belle, pour « faire un plan ». Ou chez lui, sous un coussin.',
      },
    },
    textes: {
      bonjour: 'Bonjour, Coach ! Moi, c’est la maman de Coco. Mon fils est un champion… sauf pour ranger ses affaires.',
      trouve: 'Tu l’as trouvé ? Oh, merci ! Donne-le-moi avant qu’il le reperde.',
      merci: 'Merci, Coach ! Je le range… enfin, je le range jusqu’à demain. Tiens, pour ta peine. Et garde ce petit souvenir.',
      fait: 'C’est tout pour aujourd’hui, Coach. Reviens demain : il aura sûrement perdu autre chose.',
      semaine: 'Les sept affaires de la semaine, toutes retrouvées ! Tu mérites une médaille. À défaut, prends ce booster.',
      cherche: 'Toujours pas trouvé ? Il ne doit pas être bien loin. Avec Coco, ce n’est jamais bien loin… mais jamais rangé.',
    },
  },
  coureur: {
    nom: 'Le Coureur', pieces: 30, quete: { pieces: 200 },
    evenements: {
      'essai-extreme': { nom: 'Entraînement extrême', iles: ['ile', 'montagne', 'competition', 'sociale', 'sable'], carte: 'classique-micka', niveau: 'normal', grade: 1 },
    },
    textes: {
      defi: 'Ouf… tu m’as rattrapé, Coach ! Tu cours bien. Mais est-ce que tu luttes aussi bien que tu cours ? Viens, on règle ça sur le tapis !',
      gagne: 'Bien joué ! Mais je ne m’arrête jamais : rattrape-moi sur la prochaine île !',
      perdu: 'Trop lent, Coach ! Je continue mon tour : rattrape-moi quand tu veux.',
      fini: 'Tu m’as battu sur toutes les îles… Respect, Coach. La quête cachée est à toi !',
    },
  },
  // Les tenues du personnage du joueur (Corentin, 09/12/2026 ; règles dans src/moteur/tenues.ts). `liste` : dans
  // l'ordre du casier. `beach.lieux` : les lieux du monde où une victoire débloque la tenue Beach Wrestling.
  tenues: {
    liste: ['aventure', 'sport', 'beach'], defaut: 'aventure', casier: 'vestiaire-tenues',
    beach: { lieux: ['sable', 'pont-sable'] }, // le pont du Sable compte en attendant les combats sur l'île (Corentin, 09/12/2026)
    noms: { aventure: 'Tenue d’aventure', sport: 'Tenue de sport', beach: 'Tenue Beach Wrestling' },
    conditions: { aventure: '', sport: 'Gagne un combat après le tutoriel.', beach: 'Bats un gardien du pont du Sable, ou gagne un combat sur l’Île du Sable.' },
  },
  // Les skins du joueur (Corentin, 10/12/2026 ; règles dans src/moteur/skins.ts) : dans le monde, le joueur peut
  // prendre l'apparence 3D d'une personne réelle du jeu. `liste` : dans l'ordre de l'écran ; `personne` : son code
  // dans les cartes (`personneDe`) ; `modele` : le fichier src/monde/modeles/<modele>.glb (un skin dont le fichier
  // n'est pas encore livré n'est pas proposé) ; `sexe` : le personnage du joueur qui peut le porter.
  // Un skin n'est proposé que si le joueur possède une carte de la personne, n'importe laquelle ; il est gratuit.
  // Toutes les personnes réelles, sponsors compris ; Team Warrior (une équipe) n'a pas de skin. Eric a deux skins.
  // `cartesAPlusieurs` : les cartes dont l'illustration montre plusieurs personnes (Corentin, 10/12/2026) : le skin va
  // à la personne que le NOM de la carte désigne ; si le nom désigne les deux, les deux skins ; si le nom désigne une
  // équipe (« TEAM NEMEA », comme Team Warrior), aucun skin. Carte → les personnes que son nom désigne.
  // Le buste des bulles de dialogue ne change pas : il reste celui du lutteur ou de la lutteuse.
  skins: {
    // `tete` (Corentin, 10/12/2026) : 'joueur' = le skin ne change que le corps, le joueur garde sa propre tête ;
    // 'skin' = le personnage entier de la personne.
    // Depuis le 11/12/2026 : 'skin'. Les nouveaux modèles ont un squelette, leur tête n'est plus une pièce détachable.
    tete: 'skin' as 'joueur' | 'skin',
    liste: [
      { id: 'cocoach', personne: 'cocoach', modele: 'cocoach', sexe: 'lutteur', nom: 'Cocoach' },
      { id: 'coachdavilutte', personne: 'coachdavilutte', modele: 'coachdavilutte', sexe: 'lutteur', nom: 'Coach David' },
      { id: 'quentin', personne: 'quentin', modele: 'quentin', sexe: 'lutteur', nom: 'Quentin' },
      { id: 'malik', personne: 'malik', modele: 'malik', sexe: 'lutteur', nom: 'Malik' },
      { id: 'christophe', personne: 'christophe', modele: 'christophe', sexe: 'lutteur', nom: 'Christophe' },
      { id: 'resul', personne: 'resul', modele: 'resul', sexe: 'lutteur', nom: 'Resul' },
      { id: 'tengiz', personne: 'tengiz', modele: 'tengiz', sexe: 'lutteur', nom: 'Tengiz' },
      { id: 'tony', personne: 'tony', modele: 'tony', sexe: 'lutteur', nom: 'Tony' },
      { id: 'eric', personne: 'eric', modele: 'eric', sexe: 'lutteur', nom: 'Eric' },
      { id: 'eric-blackout', personne: 'eric', modele: 'eric-blackout', sexe: 'lutteur', nom: 'Eric, tenue Blackout' },
      { id: 'pedro', personne: 'pedro', modele: 'pedro', sexe: 'lutteur', nom: 'Pedro' },
      { id: 'micka', personne: 'micka', modele: 'micka', sexe: 'lutteur', nom: 'Micka' },
      { id: 'jo', personne: 'jo', modele: 'jo', sexe: 'lutteuse', nom: 'Jo' },
      { id: 'ameline', personne: 'ameline', modele: 'ameline', sexe: 'lutteuse', nom: 'Améline' },
      { id: 'manon', personne: 'manon', modele: 'manon', sexe: 'lutteuse', nom: 'Manon' },
      { id: 'aldric', personne: 'aldric', modele: 'aldric', sexe: 'lutteur', nom: 'Aldric' },
      { id: 'axel', personne: 'axel', modele: 'axel', sexe: 'lutteur', nom: 'Axel' },
      { id: 'virgil', personne: 'virgil', modele: 'virgil', sexe: 'lutteur', nom: 'Virgil' },
      { id: 'rifat', personne: 'rifat', modele: 'rifat', sexe: 'lutteur', nom: 'Rifat' },
      { id: 'sofiane', personne: 'sofiane', modele: 'sofiane', sexe: 'lutteur', nom: 'Sofiane' },
      { id: 'stephan', personne: 'stephan', modele: 'stephan', sexe: 'lutteur', nom: 'Stephan' },
      { id: 'stickiflo', personne: 'stickiflo', modele: 'stickiflo', sexe: 'lutteur', nom: 'StickiFlo' },
      { id: 'marwan', personne: 'marwan', modele: 'marwan', sexe: 'lutteur', nom: 'Marwan' },
      { id: 'johnny', personne: 'johnny', modele: 'johnny', sexe: 'lutteur', nom: 'Johnny' },
      { id: 'yalouz', personne: 'yalouz', modele: 'yalouz', sexe: 'lutteur', nom: 'Yalouz' },
      { id: 'yanis', personne: 'yanis', modele: 'yanis', sexe: 'lutteur', nom: 'Yanis' },
    ] as { id: string; personne: string; modele: string; sexe: 'lutteur' | 'lutteuse'; nom: string }[],
    sansSkin: ['teamwarrior'],
    // Au Tapis Libre contre l'ordinateur, sans skin ni tenue choisie : la tenue de sport du casier (Corentin, 25/12/2026).
    tenueTapis: 'sport',
    // L'image du skin à l'écran (dossier public) : le visage de la carte Classique de la personne, sauf exception.
    image: 'createurs/{personne}/classique/visage.webp',
    images: { stickiflo: 'createurs/stickiflo/noel/visage.webp', marwan: 'createurs/marwan/noel/visage.webp', johnny: 'createurs/johnny/noel/visage.webp',
      yalouz: 'createurs/yalouz/noel/visage.webp', yanis: 'createurs/yanis/noel/visage.webp' } as Record<string, string>, // Yalouz et Yanis : leur carte Noël (14/12/2026)
    textes: { titre: 'Skins', aide: 'Tu possèdes la carte : le skin est à toi.', mettre: 'Mettre', porte: 'Porté', aucun: 'Mon personnage',
      fiche: 'Skin · tu as cette carte : ton lutteur peut prendre son apparence, au Tapis Libre et dans le monde.', porter: 'Porter le skin', enlever: 'Reprendre mon personnage',
      // Corentin, 25/12/2026 : le skin annoncé à l'ouverture d'un booster, et le combat lancé depuis la fiche de la carte.
      annonce: '{nom} : son skin est à toi', lePorter: 'Le porter', estPorte: 'Skin porté : {nom} ✓', lutter: 'Lutter avec {nom} ▸',
      autrePersonnage: { lutteur: 'Son skin se porte avec le lutteur : change de personnage dans Mon lutteur, onglet Apparence.', lutteuse: 'Son skin se porte avec la lutteuse : change de personnage dans Mon lutteur, onglet Apparence.' } },
    cartesAPlusieurs: { 'noel-jo-prozis': ['jo'], 'noel-cocoach-wbc': ['cocoach'], 'noel-jo-nemea': [] } as Record<string, string[]>,
    // Les tenues de nation (Corentin, QCM du 25/12/2026 ; règles : src/moteur/tenues-nation.ts) : toutes les cartes d'une nation
    // réunies donnent sa tenue, gratuite, qui ne change que l'apparence. C'est la tenue de sport du joueur (`tenue`), repeinte :
    // `couleurs` : le maillot, les bandes, le liseré. Des couleurs seulement : ni drapeau, ni logo, ni nom de fédération.
    nations: {
      tenue: 'sport',
      couleurs: {
        usa: ['#2447a6', '#d0263a', '#f4f4f4'], russie: ['#f1f1f1', '#2a5fb0', '#d42f2f'], japon: ['#f1f1f1', '#c51f35', '#c51f35'],
        iran: ['#1f8a3c', '#f4f4f4', '#da0000'], georgie: ['#9b1020', '#f4f4f4', '#f4f4f4'], azerbaidjan: ['#0092bc', '#e4002b', '#00af66'],
        turquie: ['#d3122a', '#f4f4f4', '#f4f4f4'], ouzbekistan: ['#0099b5', '#f4f4f4', '#1eb53a'], kazakhstan: ['#00afca', '#fec50c', '#fec50c'],
        kirghizistan: ['#e8112d', '#ffd400', '#ffd400'], afrique: ['#14804a', '#f2c230', '#d33a2c'], europe: ['#1a49a8', '#f5c518', '#f5c518'],
      } as Record<string, readonly [string, string, string]>,
      noms: {
        usa: 'Tenue des USA', russie: 'Tenue de la Russie', japon: 'Tenue du Japon', iran: 'Tenue de l’Iran', georgie: 'Tenue de la Géorgie',
        azerbaidjan: 'Tenue de l’Azerbaïdjan', turquie: 'Tenue de la Turquie', ouzbekistan: 'Tenue de l’Ouzbékistan', kazakhstan: 'Tenue du Kazakhstan',
        kirghizistan: 'Tenue du Kirghizistan', afrique: 'Tenue de l’Afrique', europe: 'Tenue de l’Europe',
      } as Record<string, string>,
      // Ce qui se repeint dans l'image du modèle, dans l'ordre maillot (marine), bandes (rouge), liseré (orange). `teinte` : de … à
      // (degrés) ; `vivacite` et `clarte` : de … (rien) à … (repeint en entier) ; `reference` : la clarté qui donne la couleur exacte ;
      // `douceur` : sous 1, les zones très sombres de l'image s'éclaircissent. La lutteuse : son image a deux marines, l'un presque noir.
      parties: { tous: [
        { teinte: [195, 260], vivacite: [0.25, 0.5], clarte: [0.04, 0.1], reference: 0.3, douceur: 1 },
        { teinte: [345, 12], vivacite: [0.6, 0.75], clarte: [0.3, 0.45], reference: 0.75, douceur: 1 },
        { teinte: [20, 48], vivacite: [0.78, 0.9], clarte: [0.55, 0.7], reference: 0.95, douceur: 1 },
      ], 'aventuriere-sport': [
        { teinte: [195, 338], vivacite: [0.2, 0.32], clarte: [0.03, 0.07], reference: 0.33, douceur: 0.4 },
        { teinte: [345, 14], vivacite: [0.6, 0.75], clarte: [0.3, 0.45], reference: 0.8, douceur: 1 },
        { teinte: [14, 48], vivacite: [0.72, 0.8], clarte: [0.55, 0.7], reference: 0.95, douceur: 1 },
      ] } as Record<string, readonly { teinte: readonly [number, number]; vivacite: readonly [number, number]; clarte: readonly [number, number]; reference: number; douceur: number }[]>,
      ombre: [0.3, 1.15], // les plis et les ombres de l'image : de la couleur assombrie à éclaircie
      // Le logo WBC garde son rouge et son or (seul le tissu autour change) : [gauche, haut, droite, bas], en parts de l'image.
      logos: { 'aventurier-sport': [0.38, 0.62, 0.5, 0.74], 'aventuriere-sport': [0.19, 0.82, 0.33, 0.95], portrait: [0.42, 0.68, 0.85, 1] } as Record<string, readonly [number, number, number, number]>,
      textes: {
        progres: '{n} / {total} cartes', gagnee: 'Nation complète',
        fiche: '{nom} : réunis les {total} cartes de la nation ({n} / {total}).',
        ficheGagnee: 'Nation complète : ton lutteur peut porter ses couleurs, au Tapis Libre et dans le monde.',
        porter: 'Porter la tenue', enlever: 'Reprendre mon personnage', annonce: '{nom} : elle est à toi', estPortee: '{nom} portée ✓',
        aide: 'Réunis les 10 cartes d’une nation pour porter ses couleurs.',
      },
    },
  },
  // « Mon lutteur » dans le monde ouvert (Corentin, 10/12/2026 ; règles dans src/moteur/mon-lutteur.ts). Dans le monde,
  // le personnage du joueur n'a pas de rareté : c'est son NIVEAU qui fait sa puissance. Hors du monde (Carrière,
  // combats classés, collection, serveur), rien ne change : la carte Personnage garde `REGLES.personnage`.
  // - `depart` : ses chiffres au niveau 1 (à peu près une Commune faible). `plafonds` : le maximum de chaque chiffre.
  // - `pas` : pour chaque chiffre, il faut `points` points placés pour gagner `gain`. Les trois chiffres ne pèsent pas
  //   pareil en combat (1 d'Endurance vaut à peu près 3 % de Récupération ou 50 de Force) : les pas sont réglés pour
  //   qu'un point vaille à peu près autant partout. `pointsParNiveau` : points reçus à chaque niveau gagné.
  //   29 niveaux × 2 = 58 points ; il en faudrait 66 pour tout mettre au plafond. `pointsParIle` : points en plus par
  //   île finie (0 : une île finie donne de l'expérience, pas de points).
  //   Chiffres de la maquette (150 / 36 % / 46, plafonds 240 / 60 % / 66, +3 / +1 % / +1 par point) abandonnés après
  //   simulation : 11 % de victoires au niveau 1 et 75 à 80 % au niveau 30 (tout en Endurance), bien au-dessus d'une
  //   Légendaire. Premiers chiffres retenus (plafonds 230 / 55 % / 57, Récup. 3 points = +1 %, Endurance 10 points
  //   = +1) : 41 % au niveau 1, 55 à 61 % au niveau 30. Corentin (10/12/2026, 2e réglage) veut le niveau 30 AU-DESSUS
  //   d'une Légendaire (62 %) : avec les chiffres ci-dessous, 41 % au niveau 1, 65 à 70 % au niveau 30 selon la
  //   répartition (équilibrée : 66,5 %).
  //   3e réglage (cartes à niveaux, 10/12/2026) : une Légendaire à son plafond (niveau 25) fait 66,2 %, et fusionnée
  //   en Champion du Monde au niveau 30, 68,5 % : Mon lutteur (65 à 70 %) n'était plus devant. Plafonds 230 / 57 % / 59
  //   -> 230 / 58 % / 60, Endurance 6 points = +1 -> 4 points = +1 : 69,4 à 71,8 % au niveau 30 (équilibrée 70,1 %),
  //   toujours 41 % au niveau 1. Mesure : `npx tsx scripts/simuler-cartes-niveaux.ts`.
  // - `experience` : ce que rapporte chaque source. `courbe` : il faut `premier` d'expérience pour le niveau 2, puis
  //   `pas` de plus à chaque niveau (niveau 30 : 6 960 en tout).
  // - `iles` : une île est « finie » quand son pont est libre (tous ses gardiens battus).
  // - `reprise` : peut-on reprendre ses points une fois validés ? Oui, gratuitement, quand on veut (Corentin, 10/12/2026).
  // - `galonTousLes` : un galon de plus sur le cadre de sa carte tous les N niveaux.
  // Équilibre mesuré par `npx tsx scripts/simuler-mon-lutteur.ts` (résultats : docs/monde-ouvert/decisions-suite.md).
  monLutteur: {
    niveauMax: 30,
    depart: { force: 150, recuperation: 0.45, endurance: 54 },
    plafonds: { force: 230, recuperation: 0.58, endurance: 60 },
    pas: { force: { points: 1, gain: 5 }, recuperation: { points: 2, gain: 0.01 }, endurance: { points: 4, gain: 1 } },
    pointsParNiveau: 2,
    pointsParIle: 0,
    experience: { victoire: 20, defaite: 8, queteJour: 50, quetePersonnage: 50, ileFinie: 200 },
    courbe: { premier: 100, pas: 10 },
    iles: ['pont-montagne', 'pont-competition', 'pont-sociale', 'pont-sable'],
    reprise: true,
    galonTousLes: 10,
    noms: { force: 'Force', recuperation: 'Récupération', endurance: 'Endurance' },
    courts: { force: 'Force', recuperation: 'Récup.', endurance: 'Endur.' },
    sources: { victoire: 'Victoire', defaite: 'Défaite', queteJour: 'Quête du jour', quetePersonnage: 'Quête d’un personnage', ileFinie: 'Île finie' },
    textes: {
      conseil: 'Tu ne pourras pas tout monter au maximum. Choisis ton style de lutte.',
      confirmation: 'Tu valides ces points ? Tu pourras les reprendre quand tu veux.',
      reprendre: 'Reprendre mes points',
      confirmationReprise: 'Tous tes points placés reviennent dans ta réserve et ton lutteur retrouve ses chiffres de départ, le temps que tu les replaces. Tu confirmes ?',
      repris: 'Points repris : à toi de les replacer.',
      places: 'Points placés : ton lutteur est plus fort !',
      aide: 'Dans le monde, ton lutteur n’a pas de rareté : c’est son niveau qui fait sa force. Il gagne de l’expérience à chaque combat du monde qu’il lutte lui-même, à chaque quête et à chaque île finie. À chaque niveau, tu reçois des points à placer toi-même ; tu peux les reprendre et les replacer quand tu veux. Hors du monde (Carrière, combats classés), ta carte Personnage garde sa rareté.',
      skin: 'Le rond irisé : ce lutteur porte un skin de combattant (un style posé sur sa carte).',
      jouables: 'ton lutteur, ton coach et ton équipe monteront sur le tapis en 3D. Le rond irisé = il porte un skin.',
    },
  },
  // Les cartes à niveaux du monde ouvert (Corentin, 10/12/2026 ; règles : src/moteur/cartes-niveaux.ts). Dans le monde
  // seulement : chaque carte a un NIVEAU, sur la même courbe d'expérience que Mon lutteur (`monLutteur.courbe`).
  // `plafonds` : le niveau le plus haut selon la rareté du moment (fusion comprise). `partage` : la part de l'expérience
  // d'un combat du monde (`monLutteur.experience.victoire` / `defaite`) : `lutte` pour la carte (ou Mon lutteur) qui
  // lutte, `equipe` pour les autres lutteurs de l'équipe et le coach, `monLutteurAuBord` pour Mon lutteur s'il ne lutte pas.
  // `gains` : ce qu'un niveau apporte tout seul (+`forceParNiveau` de Force par niveau ; +`gain` de Récupération tous
  // les `tousLes` niveaux ; +`gain` d'Endurance tous les `tousLes` niveaux). `coach` : +`bonus` % de Force pour l'équipe
  // tous les `tousLes` niveaux du coach, `max` % au plus. `coachs` : les six personnes dont les cartes portent la mention
  // « Coach » ; toutes les autres cartes sont des Lutteurs. `prefixes` : ce qui précède le nom de la personne dans
  // l'identifiant d'une carte (une personne, plusieurs skins, un seul niveau) ; `personnesAPart` : cartes à plusieurs
  // personnes, comptées à part en attendant la décision. `lutteurs` : les places de Lutteurs de l'équipe du monde.
  // `darius` : sans carte Coach, Darius tient la place (`id` : la clé de son niveau ; `carte` : son illustration
  // actuelle, en attendant l'image « tenue de coach WBC »).
  // La Tour des Champions universitaires (Corentin, 10/12/2026 ; règles : src/moteur/tour.ts). À New York, à Midtown.
  // Inspirée des championnats universitaires américains : on y enchaîne les combats et l'on grimpe d'étage en étage.
  // Trois épreuves, à choisir dans le hall de la tour :
  //  - « tableau » : un tableau de 5 combats d'affilée, comme un tournoi (une défaite : éliminé) ;
  //  - « etages » : 30 étages, un combat par étage, un champion (boss) tous les 5 étages ; une défaite fait
  //    redescendre au dernier palier atteint ;
  //  - « sansFilet » : la montée d'une traite, l'Endurance ne revient qu'en partie entre deux combats ; une défaite
  //    renvoie au rez-de-chaussée, et le jeu garde le record.
  // Chaque combat est un combat du monde : il donne l'expérience au lutteur et à son équipe (REGLES.cartesNiveaux).
  // CHIFFRES À CONFIRMER PAR CORENTIN (premier réglage par simulation : scripts/simuler-tour.ts).
  tour: {
    nom: 'Tour des Champions universitaires', court: 'Tour des Champions',
    lieu: 'tour', batiment: 'usa-tour',
    // Sa place à New York (Midtown, à côté de l'arène ronde) : le centre, la taille, la porte, la place gardée.
    place: { x: -31.5, z: 45, l: 10, p: 8, h: 34, cote: 'sud', libre: [15, 12] },
    // Son hall : la salle, et ses quatre épreuves (un élément chacune ; `mode` : l'épreuve).
    hall: { l: 24, p: 20, epreuves: [
      { id: 'tour-tableau', mode: 'tableau', nom: 'Le tableau des champions', x: -7.5, z: -5, l: 2.5, p: 0.25, h: 2 },
      { id: 'tour-etages', mode: 'etages', nom: 'L’ascenseur des 30 étages', x: 0, z: -7.5, l: 1.9, p: 0.5, h: 1.9 },
      { id: 'tour-filet', mode: 'sansFilet', nom: 'L’escalier sans filet', x: 7.5, z: -5, l: 1.8, p: 0.7, h: 0.6 },
      { id: 'tour-montee', mode: 'montee', nom: 'Le registre de la grande montée', x: -5, z: 3.5, l: 1.9, p: 0.55, h: 1.4 },
    ], accueil: { id: 'tour-accueil', nom: 'L’hôtesse de la tour', x: 4, z: 4.5 } },
    etages: 30, palier: 5,
    // La force des adversaires, par tranche de 5 étages : la force de l'ordinateur, le niveau de fusion de la carte
    // et sa rareté. `boss` : le champion du dernier étage de la tranche, un lutteur des États-Unis.
    tranches: [
      { niveau: 'facile', grade: 1, rarete: 'commune', boss: { niveau: 'facile', grade: 1, rarete: 'rare' } },
      { niveau: 'facile', grade: 1, rarete: 'rare', boss: { niveau: 'normal', grade: 1, rarete: 'rare' } },
      { niveau: 'normal', grade: 1, rarete: 'rare', boss: { niveau: 'normal', grade: 2, rarete: 'epique' } },
      { niveau: 'normal', grade: 2, rarete: 'rare', boss: { niveau: 'fort', grade: 2, rarete: 'epique' } },
      { niveau: 'fort', grade: 2, rarete: 'epique', boss: { niveau: 'fort', grade: 3, rarete: 'epique' } },
      { niveau: 'fort', grade: 3, rarete: 'epique', boss: { niveau: 'fort', grade: 5, rarete: 'legendaire' } },
    ],
    nationBoss: 'usa',
    // La grande montée (Corentin, 10/12/2026) : 250 étages, sur le modèle des tours de combat des dessins animés.
    //  - Le premier combat (étage 1) classe le joueur : selon l'écart de points, il est envoyé à un étage plus haut.
    //  - Jusqu'à l'étage 190 : une victoire fait monter de 10 étages, une défaite en fait descendre de 10 (jamais sous
    //    l'étage 10). Les pièces d'une victoire grandissent avec l'étage. À l'étage 100 : sa chambre dans la tour.
    //  - À l'étage 200 : plus de pièces, la gloire (parfois un objet). Il faut `victoires` victoires avant `defaites`
    //    défaites pour défier un maître d'étage ; sinon, retour à l'étage 190. Sans combat pendant `delaiJours` jours,
    //    retour à l'étage 190 aussi.
    //  - Les maîtres d'étage (étages 230 à 250) : des Légendaires. En battre un, c'est prendre son étage ; un maître
    //    défie directement le maître de l'étage au-dessus. Le dernier étage : champion de la tour.
    montee: {
      etages: 250, pas: 10, plancher: 10, gloire: 200, retour: 190,
      classement: [{ ecart: 8, etage: 50 }, { ecart: 4, etage: 30 }, { ecart: 0, etage: 10 }],
      victoires: 10, defaites: 4, delaiJours: 90,
      maitres: { de: 230, a: 250, niveau: 'fort', grade: 5, rarete: 'legendaire' },
      chambre: { etage: 100, pieces: 200 },
      pieces: { parEtage: 1, sommet: 1000 }, objet: { chance: 0.25, niveau: 1 },
      // La force des adversaires : jusqu'à quel étage, la force de l'ordinateur, le niveau de fusion, la rareté.
      forces: [
        { jusqua: 40, niveau: 'facile', grade: 1, rarete: 'commune' },
        { jusqua: 90, niveau: 'facile', grade: 1, rarete: 'rare' },
        { jusqua: 140, niveau: 'normal', grade: 1, rarete: 'rare' },
        { jusqua: 190, niveau: 'normal', grade: 2, rarete: 'epique' },
        { jusqua: 229, niveau: 'normal', grade: 3, rarete: 'epique' },
      ],
    },
    // Les lutteurs de la tour qu'on croise dans les maisons (Corentin, 10/12/2026) : un par maison. Chacun dit à quel
    // étage de la grande montée on le trouve et raconte une anecdote. Une fois par semaine, il accepte un combat :
    // des pièces, et parfois un objet. Ils ne se montrent que si la carte USA est ouverte.
    // Les cinq arènes de quartier de New York (Corentin, 11/12/2026). Un champion par arène (`arene` : l'identifiant de
    // REGLES.monde.newYork.quartiers[].arene). Ordre libre ; la force monte avec les victoires (`forces` : du 1er champion
    // battu au 5e, comme les paliers de la tour). Première victoire : `pieces.arene` et sa carte Épique (série « NY ») ;
    // les cinq : `pieces.toutes`, et la grande montée s'ouvre. Une seule revanche dans l'arène (`pieces.revanche`), puis
    // le champion attend à son étage de la grande montée (`etage` : celui du premier, un par étage), où il est maître
    // d'étage ; l'y battre donne sa carte Légendaire. `style` : son style de lutte (REGLES.cerveau.styles) ;
    // `styleCarte` : la mention de sa carte ; `epique`, `legendaire` : le lutteur dont la carte reprend les chiffres.
    arenes: {
      forces: [
        { niveau: 'facile', grade: 1 }, { niveau: 'normal', grade: 1 }, { niveau: 'normal', grade: 2 }, { niveau: 'fort', grade: 2 }, { niveau: 'fort', grade: 3 },
      ],
      pieces: { arene: 100, toutes: 500, revanche: 80 },
      etage: 245,
      champions: [
        { id: 'tyrell-banks', nom: 'Tyrell Banks', arene: 'arene-harlem', quartier: 'Harlem', style: 'attaquant', styleCarte: 'Attaquant, il frappe le premier', epique: 'usa-7', legendaire: 'usa',
          mot: 'À Harlem, on attaque d’abord. On discute après.' },
        { id: 'grace-whitman', nom: 'Grace Whitman', arene: 'arene-upper', quartier: 'l’Upper East Side', style: 'technicien', styleCarte: 'Technicienne, la prise parfaite', epique: 'japon-8', legendaire: 'japon-5',
          mot: 'Une prise propre vaut mieux que dix prises fortes.' },
        { id: 'jake-morrow', nom: 'Jake Morrow', arene: 'arene-midtown', quartier: 'Midtown', style: 'equilibre', styleCarte: 'Équilibré, solide partout', epique: 'kirghizistan-5', legendaire: 'kirghizistan-1',
          mot: 'Je n’ai pas de point faible. Cherche, tu verras.' },
        { id: 'lena-santoro', nom: 'Lena Santoro', arene: 'arene-village', quartier: 'Greenwich Village', style: 'ruse', styleCarte: 'Rusée, feintes et contre-pieds', epique: 'ouzbekistan-6', legendaire: 'ouzbekistan-3',
          mot: 'Tu regardais ma main gauche ? Dommage.' },
        { id: 'victor-stern', nom: 'Victor Stern', arene: 'arene-wall-street', quartier: 'Wall Street', style: 'finisseur', styleCarte: 'Finisseur, il termine les combats', epique: 'iran-10', legendaire: 'georgie-2',
          mot: 'Je ne commence pas les combats. Je les termine.' },
      ],
      textes: {
        defi: '« {mot} » Bats-moi ici, dans mon arène, et ma carte est à toi.',
        revanche: 'Tu m’as battu une fois, et ma carte Épique est déjà à toi. Je t’offre une revanche, une seule, ici même : elle te rapportera {pieces} pièces.',
        tour: 'Deux fois, ça suffit pour cette arène. Je t’attends à l’étage {n} de la Tour des Champions.',
        defier: 'Le défier', equipe: 'Faire intervenir mon équipe',
        gagne: '{nom} : « Bien lutté. » +{pieces} pièces. Tu gagnes sa carte : {carte} !',
        toutes: ' Les cinq arènes sont à toi : +{pieces} pièces, et le registre de la grande montée t’est ouvert !',
        revancheGagnee: '{nom} : « Encore toi... On se revoit à l’étage {n} de la tour. » +{pieces} pièces. (Sa carte Épique, tu l’as gagnée à ta première victoire.)',
        suiteToutes: 'Les cinq arènes sont à toi : le registre de la grande montée t’est ouvert !',
        perdu: '{nom} : « Reviens quand tu seras prêt. Mon arène ne bouge pas. »',
        monteeFermee: 'Le registre est fermé : bats d’abord les champions des cinq arènes de New York ({n} sur {total}).',
        legendaire: ' {nom} te remet sa carte Légendaire !',
      },
    },
    habitants: {
      pieces: 80, objet: { chance: 0.25, niveau: 1 },
      liste: [
        { id: 'tour-lutteur-club', lieu: 'club', carte: 'usa-5', etage: 60, x: 10.5, z: 7.5, anecdote: 'Mon premier jour, j’ai pris l’ascenseur jusqu’à l’étage 50 avec mon sac sur le dos. Je suis redescendu de dix étages le soir même.' },
        { id: 'tour-lutteur-boutique', lieu: 'boutique', carte: 'usa-9', etage: 80, x: 6.5, z: 3.5, anecdote: 'À l’étage 80, le public lance des pièces sur le tapis quand le combat lui plaît. J’achète mes chaussures avec.' },
        { id: 'tour-lutteur-lutteur', lieu: 'lutteur', carte: 'usa-4', etage: 110, x: -5, z: 1.5, anecdote: 'À l’étage 100, on reçoit la clé d’une chambre. La mienne donne sur Central Park : je n’ai jamais aussi mal dormi, à cause de la vue.' },
        { id: 'tour-lutteur-vestiaire', lieu: 'vestiaire', carte: 'usa-6', etage: 150, x: 5.5, z: -3.5, anecdote: 'Entre les étages 100 et 190, tout le monde se connaît. On se serre la main dans l’ascenseur, on se plaque dix minutes plus tard.' },
        { id: 'tour-lutteur-forge', lieu: 'forge', carte: 'usa-7', etage: 190, x: -5.5, z: 2.5, anecdote: 'J’ai touché l’étage 200 trois fois. Trois fois, quatre défaites m’ont renvoyé à l’étage 190. La quatrième sera la bonne.' },
        { id: 'tour-lutteur-ecole', lieu: 'ecole', carte: 'usa', etage: 250, x: 6.5, z: -6, anecdote: 'Là-haut, plus personne ne te paie. Tu luttes pour garder ton étage, et pour le silence qu’il y a au-dessus des nuages.' },
      ],
      textes: {
        etage: 'Tu me trouveras à l’étage {n} de la Tour des Champions.', maitre: 'Je suis maître d’étage : je garde l’étage {n} de la Tour des Champions.',
        dispo: 'Cette semaine, je veux bien t’affronter ici.', attente: 'On a déjà lutté cette semaine. Reviens la semaine prochaine.',
        defier: 'Le défier', equipe: 'Faire intervenir mon équipe',
        gagne: '{nom} : « Bien lutté. On se revoit dans la tour. » +{pieces} pièces.', perdu: '{nom} : « Reviens la semaine prochaine, plus fort. »', objet: ' Objet gagné : {objet} !',
      },
    },
    // La chambre de l'étage 100 (grande montée) : une pièce à visiter, en plus de la prime. On y monte par l'ascenseur
    // des chambres du hall, fermé tant qu'on n'a pas la clé. `l`, `p` : la taille de la pièce.
    chambre: {
      lieu: 'tour-chambre', nom: 'Ma chambre · étage 100', l: 14, p: 12,
      porte: { id: 'tour-chambre-porte', ferme: 'tour-chambre-fermee', nom: 'L’ascenseur des chambres', x: 10.4, z: 3.4, l: 1.6, p: 1.6 },
      lit: { id: 'tour-chambre-lit', nom: 'Mon lit', x: -4.6, z: -3.6 },
      vue: { id: 'tour-chambre-vue', nom: 'La fenêtre', x: 0, z: -4.4 },
      carnet: { id: 'tour-chambre-carnet', nom: 'Mon carnet de la tour', x: 4.4, z: -4.6 },
      textes: {
        fermee: 'L’ascenseur des chambres. Il faut une clé : la tour en remet une aux lutteurs qui atteignent l’étage 100 de la grande montée.',
        lit: 'Ton lit, à l’étage 100. Les draps sont tirés au carré. Ici, personne ne te plaque : repose-toi, la montée continue demain.',
        vue: 'Par la fenêtre, tout New York. Central Park fait une tache verte, les taxis sont des points jaunes. Tout en haut, au-dessus des nuages : l’étage des maîtres.',
        carnet: 'Ton carnet de la tour. Grande montée : {montee} Combats livrés dans la montée : {n}. Tableau : {titres}. Sans filet : {record}.',
        tableau: '{n} titre(s)', recordOui: 'record à l’étage {n}', recordNon: 'pas encore de record',
      },
    },
    pieces: { etage: 10, boss: 60, sommet: 300 },
    // Le tableau : ses 5 tours, la force de chacun (comme l'étage donné de la tour), ses pièces.
    tableau: { tours: ['Premier tour', 'Deuxième tour', 'Quart de finale', 'Demi-finale', 'Finale'], etages: [2, 7, 12, 17, 22], pieces: { combat: 15, titre: 150 } },
    // Sans filet : la part d'Endurance qui revient après chaque victoire, et celle qu'on a toujours au départ d'un combat.
    sansFilet: { recuperation: 0.5, enduranceMin: 0.5, pieces: { etage: 15 } },
    textes: {
      accueil: 'Bienvenue à la Tour des Champions universitaires. Ici, on enchaîne les combats et l’on grimpe d’étage en étage. Choisis ton épreuve.',
      tableau: 'Le tableau : 5 combats d’affilée, comme un tournoi. Une défaite et tu es éliminé : il faut repartir du premier tour.',
      etages: 'Les 30 étages : un combat par étage, un champion tous les 5 étages. Une défaite te fait redescendre au dernier palier.',
      montee: 'La grande montée : 250 étages. Une victoire te fait monter de 10 étages, une défaite t’en fait descendre de 10. Plus tu es haut, plus une victoire rapporte. À l’étage 200, on ne lutte plus pour les pièces mais pour devenir maître d’étage.',
      classementAFaire: 'Ton premier combat te classe : gagne largement, et tu commences plus haut.',
      classe: 'Combat de classement gagné : tu es envoyé à l’étage {n}. +{pieces} pièces.', classePerdu: 'Combat de classement perdu : tu restes à l’étage 1. Retente ta chance.',
      monteeGagne: 'Victoire à l’étage {de} : tu montes à l’étage {n}. +{pieces} pièces.', monteePerdu: 'Défaite à l’étage {de} : tu redescends à l’étage {n}.', monteePlancher: 'Défaite à l’étage {de} : tu restes à l’étage {n}.',
      chambre: 'Étage 100 : la tour t’offre ta chambre, et {pieces} pièces de bienvenue.',
      gloire: 'Te voilà à l’étage 200. Ici, plus de pièces : {v} victoires avant {d} défaites, et tu pourras défier un maître d’étage.',
      gloireGagne: 'Victoire à l’étage 200 : {v} sur {total}.', gloirePerdu: 'Défaite à l’étage 200 : {d} sur {total}.',
      defiPret: 'Dix victoires : tu peux défier le maître de l’étage {n}.', renvoye: 'Quatre défaites : tu es renvoyé à l’étage {n}. Remonte !',
      absent: 'Tu n’as pas lutté depuis {jours} jours : la tour t’a renvoyé à l’étage {n}.',
      maitreBattu: 'Le maître de l’étage {n} est battu : cet étage est à toi !', maitrePerdu: 'Le maître de l’étage {n} garde son étage.',
      champion: 'Étage 250 : tu es le champion de la Tour des Champions universitaires ! +{pieces} pièces.',
      etatMontee: 'Tu es à l’étage {n}.', etatGloire: 'Étage 200 : {v} victoires sur {vt}, {d} défaites sur {dt}.', etatMaitre: 'Tu es maître de l’étage {n}.', etatChampion: 'Tu es le champion de la tour, à l’étage 250.',
      etiquetteClassement: 'Combat de classement', etiquetteMontee: 'Étage {n} sur 250', etiquetteMaitre: 'Maître de l’étage {n}',
      sansFilet: 'Sans filet : tu montes d’une traite, et ton Endurance ne revient qu’en partie entre deux combats. Une défaite, et c’est le rez-de-chaussée.',
      etage: 'Étage {n} sur {total}', boss: 'Champion de l’étage {n}', sommetAtteint: 'Tu as atteint le sommet de la tour !',
      prochain: 'Prochain combat : {tour} contre {nom}.', record: 'Ton record sans filet : étage {n}.', pasDeRecord: 'Pas encore de record sans filet.',
      titres: 'Tableaux gagnés : {n}.', enduranceDepart: 'Tu repars avec {p} % de ton Endurance.',
      combattre: 'Combattre', equipe: 'Faire intervenir mon équipe', abandonner: 'Redescendre (abandonner la montée)',
      monte: 'Étage {n} gagné : tu montes. +{pieces} pièces.', bossBattu: 'Champion de l’étage {n} battu : palier atteint ! +{pieces} pièces.',
      sommet: 'Tu es au sommet de la Tour des Champions universitaires ! +{pieces} pièces.',
      chute: 'Battu à l’étage {n} : tu redescends à l’étage {palier}.',
      tourGagne: '{tour} gagné. +{pieces} pièces. Le tour suivant t’attend.', titre: 'Tableau gagné : tu es champion de la tour ! +{pieces} pièces.',
      elimine: 'Éliminé au {tour} : le tableau repart du premier tour.',
      filetMonte: 'Étage {n} gagné, sans filet. +{pieces} pièces.', filetChute: 'Battu à l’étage {n} : retour au rez-de-chaussée.',
      filetRecord: 'Nouveau record sans filet : étage {n} !', filetSommet: 'Tu as monté toute la tour sans filet ! +{pieces} pièces.',
    },
  },
  cartesNiveaux: {
    plafonds: { commune: 10, rare: 15, epique: 20, legendaire: 25, champion: 30 },
    partage: { lutte: 1, equipe: 0.5, monLutteurAuBord: 0.5 },
    // Les combats du monde : ceux où l'on lutte avec les niveaux du monde et qui donnent l'expérience (même gain pour
    // tous : REGLES.monLutteur.experience). L'avis de recherche en fait partie (Corentin, 10/12/2026).
    combats: ['malik', 'gardien', 'rivalMonde', 'coureur', 'toto', 'ileLutteurs', 'avis', 'tour'],
    gains: { forceParNiveau: 1, recuperation: { tousLes: 10, gain: 0.01 }, endurance: { tousLes: 20, gain: 1 } },
    coach: { tousLes: 10, bonus: 1, max: 3 },
    coachs: ['coachdavilutte', 'tony', 'micka', 'eric', 'aldric', 'pedro'],
    prefixes: ['createur-', 'classique-', 'noel-', 'grand-champion-', 'marque-nemea-'],
    personnesAPart: ['noel-cocoach-wbc', 'noel-jo-nemea', 'noel-jo-prozis'],
    lutteurs: 5,
    darius: { id: 'darius-coach', carte: 'darius', nom: 'Darius', plafond: 30 },
    textes: {
      titre: 'Mon équipe du monde',
      tapis: 'L’équipe qui lutte dans le monde. Touche une carte ou une place pour la changer.',
      tournois: 'Mon équipe des tournois',
      aide: 'Dans le monde, chaque carte a un niveau. Elle gagne de l’expérience à chaque combat du monde : tout pour celle qui lutte, la moitié pour les autres lutteurs de l’équipe, pour le coach et pour ton lutteur s’il regarde. Les cartes restées au Club ne gagnent rien. Chaque niveau donne de la Force, puis de la Récupération et de l’Endurance. La rareté fixe le niveau le plus haut : fusionner une carte le relève. Hors du monde (combats classés, tournois, championnat), rien ne change.',
      coach: 'Le coach reste au bord du tapis : il ne lutte pas, mais il compte pour le bonus d’équipe et donne de la Force à toute l’équipe quand il monte en niveau.',
      darius: 'Tu n’as pas encore de carte Coach : Darius tient la place.',
      rangementTitre: 'Ton équipe du monde est prête',
      rangementDebut: 'Dans le monde, ton équipe a maintenant une place pour ton lutteur, une place de Coach et cinq places de Lutteurs. J’ai rangé tes cartes pour toi, une seule fois :',
      rangementFin: 'Rien n’est retiré : ton équipe des tournois et des combats en ligne n’a pas bougé, et toutes tes cartes sont toujours à toi.',
    },
  },
  // Le commentateur du monde ouvert (Corentin, 09/12/2026 ; règles dans src/moteur/commentateur.ts). `persos` : ses
  // deux places (près de l'arbitre des tournois, à l'entrée de l'Île des Lutteurs). `delaiAvisJours` : l'avis n'est
  // proposé que ce nombre de jours après la première discussion. `messageMin` / `messageMax` : longueur du message.
  // `partage` : la récompense d'un moment fort partagé, une fois par jour (booster rare). `astuces` : une par jour.
  commentateur: {
    persos: ['competition-commentateur', 'lutteurs-commentateur'], delaiAvisJours: 1, messageMin: 10, messageMax: 500,
    partage: { pieces: 20, booster: 'rare' },
    astuces: [
      'regarde ta jauge d’endurance avant d’attaquer. Dans le vert, ton action réussit toujours. Dans le rouge, elle rate souvent !',
      'souffler n’est pas reculer ! Un lutteur qui récupère au bon moment repart plus fort que celui qui s’épuise.',
      'un combo, c’est deux actions qui s’enchaînent pour faire plus mal. Va voir David à l’École des lutteurs, il te montrera.',
      'un objet bien choisi change un combat. Deux objets de la même marque sur une carte, et c’est le bonus de série !',
      'le tombé met fin au combat tout de suite, quel que soit le score. Tant que tu es debout, rien n’est perdu !',
      'connais ton adversaire ! Regarde son style et ses actions avant de monter sur le tapis.',
    ],
  },
  // Stands d'événement du monde ouvert (Corentin, 08/12/2026 ; règles dans src/moteur/stands.ts). Un stand vend les
  // objets de sa marque en pièces, du `debut` à la `fin` inclus (le dernier jour compte). Plusieurs stands peuvent
  // être ouverts en même temps. Yalouz : mêmes objets et mêmes prix que le stand Nemea (I et II ; pas de III).
  stands: {
    yalouz: { marque: 'yalouz', nom: 'Yalouz', debut: '2027-01-01', fin: '2027-01-15', prix: { 1: 40, 2: 100 } as Record<number, number> },
  },
  // Mercato saisonnier (Corentin, 08/12/2026 ; règles dans src/moteur/mercato.ts) : un double de la collection la plus
  // récente contre une carte Classique au même niveau, `parJour` échange(s) par jour.
  mercato: { parJour: 1 },
  // ---------- La collection dans le monde ouvert (Corentin, 10/12/2026 : les 5 idées de la maquette, toutes validées) ----------
  // 1. Le Carnet des lutteurs (règles : src/moteur/carnet.ts). Chaque lutteur a sa fiche : ombre noire tant qu'on ne l'a
  // pas rencontré, puis croisé (on lui a parlé), affronté, battu, carte. Une page par nation (les 120 lutteurs), et une
  // page `pageMonde` pour les lutteurs du monde dont la carte n'est pas dans les 120 (gardiens, Malik).
  // 2. La carte se gagne sur le tapis : la PREMIÈRE victoire contre un lutteur du monde (`sources` : gardien d'un pont,
  // adversaire de la Carrière, fantôme de l'Île des Lutteurs) donne sa carte, une seule fois dans tout le jeu, et
  // seulement s'il la manque au joueur (`seulementSiManquante`). Garde-fou de la maquette : un Légendaire battu donne
  // `fragmentsLegendaire` fragments de sa carte (il en faut REGLES.collection.fragmentsPourLegendaire), pas la carte.
  carnet: {
    pageMonde: { id: 'monde', nom: 'Archipel' },
    carteGagnee: { sources: ['gardien', 'carriere', 'ileLutteurs'], seulementSiManquante: true, fragmentsLegendaire: 5 },
    // Où le joueur a vu le lutteur pour la première fois (la suite de « Vu pour la première fois… »).
    lieux: {
      'pont-montagne': 'au Pont de l’Île Montagne, où il garde le passage',
      'pont-competition': 'au Pont de l’Île Compétition, où il garde le passage',
      'pont-sociale': 'au Pont de l’Île Sociale, où il garde le passage',
      'pont-sable': 'au Pont de l’Île du Sable, où il garde le passage',
      'pont-nations': 'à l’entrée de la Route des Nations',
      carriere: 'sur la Route des Nations, en Carrière',
      lutteurs: 'sur l’Île des Lutteurs, en fantôme',
      club: 'à la Maison du club, sur le Tapis de l’équipe',
      malik: 'à la Maison du club, à l’entraînement',
      avis: 'dans l’archipel, grâce à un avis de recherche',
    } as Record<string, string>,
    // Ce que dit un lutteur (sa fiche du Carnet, et dans le Club) : des phrases par style de lutte, en attendant une
    // phrase par lutteur. La phrase d'un lutteur est toujours la même (elle dépend de son identifiant).
    phrases: {
      attaque: ['Coach, on répète le bras roulé ?', 'Moi, j’avance. Toujours. On y retourne, Coach ?', 'Une attaque franche vaut mieux que dix hésitations.'],
      defense: ['Qu’ils attaquent : je ne bouge pas d’un centimètre.', 'Coach, on travaille la garde ? C’est elle qui gagne les combats.', 'La patience, Coach. L’autre finit toujours par se fatiguer.'],
      contre: ['J’attends la faute, et je punis. C’est tout mon métier.', 'Coach, lance-moi une attaque : je te montre mon contre.', 'Plus il pousse fort, plus il tombe loin.'],
      feinte: ['Regarde mes épaules, Coach… Raté, c’était les jambes !', 'Une bonne feinte, c’est la moitié du point.', 'Coach, on répète les enchaînements ? J’ai une nouvelle idée.'],
    } as Record<string, string[]>,
    textes: {
      croise: 'Tu lui as parlé. Défie-le pour en savoir plus.',
      affronte: 'Il t’a battu. Prends ta revanche pour gagner sa carte.',
      affronteSansCarte: 'Il t’a battu. Prends ta revanche !',
      battu: 'Tu l’as battu.',
      carte: 'Sa carte est à toi.',
      inconnu: 'Tu ne l’as pas encore rencontré. Explore l’archipel : il t’attend quelque part.',
      aide: 'Ton carnet se remplit tout seul. Une fiche s’ouvre quand tu parles à un lutteur ou que tu l’affrontes. Ombre noire : jamais rencontré. Carte grise : croisé ou affronté. Carte en couleur : battu, ou carte dans ta collection.',
      enjeuCarte: 'Bats-le, elle rejoint ta collection.',
      enjeuFragments: 'Un Légendaire ne se donne pas en un combat : bats-le, tu gagnes {n} fragments de sa carte (il en faut {total}).',
      gagneCarte: '{nom} rejoint ta collection.',
      gagneFragments: '+{n} fragments de {nom} ({a} / {total}). Les fragments se changent en carte à la Forge.',
    },
  },
  // 3. Ton club prend vie (règles : src/moteur/club-vivant.ts). Les lutteurs de l'équipe du joueur, puis ceux de
  // l'effectif de son Club, s'échauffent dans la Maison du club : `places` au plus (fluidité sur téléphone). Leurs
  // places sont les personnages `perso` + rang (src/monde/lieux.ts). Un lutteur à qui on n'a jamais parlé salue.
  clubVivant: {
    places: 5, perso: 'club-lutteur-',
    textes: {
      salut: 'Salut, Coach ! Content de porter les couleurs du club. Dis-moi quand on s’y met.',
      equipe: 'dans ton équipe', effectif: 'dans ton Club',
      entrainer: 'S’entraîner avec lui', carte: 'Voir sa carte',
      malikFini: 'Malik est rincé pour aujourd’hui : l’entraînement reprend demain, Coach.',
    },
  },
  // 4. L'Album de l'archipel (règles : src/moteur/album.ts). Une page par île : les lutteurs à battre (les gardiens du
  // pont qui y mène, Malik sur l'Île principale), les personnages à rencontrer (ceux qui y vivent, et Toto quand il s'y
  // cache), les trouvailles (les objets cachés de l'île, REGLES.collectionObjets.caches). Une page complète : un booster
  // `recompense` (une seule fois par page) et le tampon doré. `persos` : un personnage peut avoir plusieurs places (ids).
  album: {
    recompense: 'epique',
    pages: [
      { lieu: 'ile', ponts: [], lutteurs: ['classique-malik'], persos: [
        { nom: 'Darius', ids: ['club-darius'] }, { nom: 'Quentin', ids: ['quentin'] }, { nom: 'Resul', ids: ['facteur'] },
        { nom: 'Eric', ids: ['vestiaire-gardien'] }, { nom: 'Tony', ids: ['forge-forgeron'] }, { nom: 'Maman de Coco', ids: ['maman-coco'] },
        { nom: 'Corentin', ids: ['corentin-createur'] }, { nom: 'Toto', ids: ['toto-ile-0', 'toto-ile-1', 'toto-ile-2'] }] },
      { lieu: 'montagne', ponts: ['pont-montagne'], lutteurs: [], persos: [
        { nom: 'Yalouz', ids: ['montagne-yalouz'] }, { nom: 'Yanis', ids: ['montagne-yanis'] }, { nom: 'Toto', ids: ['toto-montagne-0', 'toto-montagne-1', 'toto-montagne-2'] }] },
      { lieu: 'competition', ponts: ['pont-competition'], lutteurs: [], persos: [
        { nom: 'J.M.', ids: ['competition-commentateur'] }, { nom: 'L’arbitre', ids: ['competition-arbitre'] }, { nom: 'Toto', ids: ['toto-competition-0', 'toto-competition-1', 'toto-competition-2'] }] },
      { lieu: 'sociale', ponts: ['pont-sociale'], lutteurs: [], persos: [
        { nom: 'Toto', ids: ['toto-sociale-0', 'toto-sociale-1', 'toto-sociale-2'] }] },
      { lieu: 'sable', ponts: ['pont-sable'], lutteurs: [], persos: [
        { nom: 'Christophe', ids: ['sable-christophe'] }, { nom: 'Toto', ids: ['toto-sable-0', 'toto-sable-1', 'toto-sable-2'] }] },
      { lieu: 'lutteurs', ponts: [], lutteurs: [], persos: [
        { nom: 'J.M.', ids: ['lutteurs-commentateur'] },
        { nom: 'Un lutteur', ids: ['lutteurs-fantome-1', 'lutteurs-fantome-2', 'lutteurs-fantome-3', 'lutteurs-fantome-4', 'lutteurs-fantome-5'] }] },
      { lieu: 'evenement', ponts: [], lutteurs: [], persos: [
        { nom: 'Jo', ids: ['evenement-jo'] }, { nom: 'Marwan', ids: ['evenement-marwan'] }, { nom: 'Johnny', ids: ['evenement-johnny'] },
        { nom: 'Yalouz', ids: ['evenement-yalouz'] }, { nom: 'Yanis', ids: ['evenement-yanis'] }] },
    ],
    textes: {
      aide: 'Chaque île a sa page : les lutteurs à battre, les personnages à rencontrer, les objets cachés à trouver. Une page complète : un booster épique (une seule fois) et le tampon doré de l’île. Glisse pour tourner les pages.',
      complet: 'Page complète ! Un booster épique t’attend : ouvre-le tout de suite.',
      recu: 'Page complète : booster reçu, tampon doré posé.',
      enCours: 'Page complète : un booster épique et le tampon doré de l’île.',
      fermee: 'Tu n’as pas encore ouvert cette île. Sa page se remplira quand tu y seras.',
    },
  },
  // 5. Les avis de recherche (règles : src/moteur/avis-recherche.ts). Chaque semaine (du lundi au dimanche), un lutteur
  // rare est de passage sur une des `iles` ouvertes au joueur ; il faut au moins `pontsMin` ponts ouverts. Son avis est
  // au Tableau des quêtes, en ombre noire. `indices` habitants (tirés parmi les `informateurs` des îles ouvertes) donnent
  // chacun un indice la première fois qu'on leur parle : son île, sa nation, son style. Trouvé, il accepte un combat par
  // jour (`niveau`, `grade`). Battu : `pieces`, et sa carte s'il est Épique ; un Légendaire (une semaine sur
  // `legendaireToutesLes`) donne `fragmentsLegendaire` fragments (même garde-fou que la carte gagnée sur le tapis).
  avisRecherche: {
    iles: ['ile', 'montagne', 'competition', 'sociale', 'sable'], pontsMin: 1, perso: 'avis-',
    legendaireToutesLes: 4, niveau: 'normal', grade: 1, pieces: 60, fragmentsLegendaire: 10, indices: 3,
    informateurs: [
      { perso: 'quentin', nom: 'Quentin, le champion', ile: 'ile' }, { perso: 'facteur', nom: 'Resul, le facteur', ile: 'ile' },
      { perso: 'vestiaire-gardien', nom: 'Eric, le gardien', ile: 'ile' }, { perso: 'forge-forgeron', nom: 'Tony, le forgeron', ile: 'ile' },
      { perso: 'montagne-yalouz', nom: 'Yalouz', ile: 'montagne' }, { perso: 'montagne-yanis', nom: 'Yanis', ile: 'montagne' },
      { perso: 'competition-commentateur', nom: 'J.M., le commentateur', ile: 'competition' }, { perso: 'sable-christophe', nom: 'Christophe, le guide', ile: 'sable' },
    ],
    nomsIles: { ile: 'l’Île principale', montagne: 'l’Île Montagne', competition: 'l’Île Compétition', sociale: 'l’Île Sociale', sable: 'l’Île du Sable' } as Record<string, string>,
    textes: {
      titre: 'AVIS DE RECHERCHE', inconnu: '? ? ?',
      sousTitre: { epique: 'Un lutteur épique est de passage', legendaire: 'Un lutteur légendaire est de passage' } as Record<string, string>,
      // Les trois indices, dans l'ordre : l'île, la nation, le style.
      indices: ['Je l’ai aperçu cette semaine sur {ile}. Il ne tient pas en place !', 'Un nouveau dans l’archipel ? Oui : il vient de loin. {origine}, si j’ai bien entendu.', 'Je l’ai vu s’échauffer. Son style ? {style}. Méfie-toi, Coach.'],
      aTrouver: 'Indice à trouver : va parler à {nom}.',
      recompenseCarte: 'Récompense : sa carte', recompenseFragments: 'Récompense : {n} fragments de sa carte',
      delai: 'Il repart dans {n} jours', delaiUn: 'Il repart demain', delaiZero: 'Il repart ce soir',
      rencontre: 'Tu m’as trouvé, Coach. {nom}. On m’avait dit que tu fouinais partout… Tu veux ma carte ? Viens la chercher sur le tapis.',
      dejaJoue: 'Un combat par jour, Coach. Reviens demain : je ne bouge pas d’ici avant la fin de la semaine.',
      perdu: 'Pas cette fois, Coach. Reviens demain : je suis encore là jusqu’à dimanche.',
      gagne: 'Bien joué, Coach. Tu l’as méritée. On se reverra peut-être sur un autre tapis.',
      battu: 'Avis classé : tu l’as trouvé et battu. Un nouvel avis sera affiché lundi.',
      ferme: 'Aucun avis pour l’instant. Ouvre un premier pont : les lutteurs de passage viendront avec les voyageurs.',
      aide: 'Chaque lundi, un lutteur rare arrive dans l’archipel. Parle aux habitants : trois d’entre eux ont un indice (son île, sa nation, son style). Trouve-le, puis bats-le : un combat par jour. Épique : tu gagnes sa carte. Légendaire : des fragments de sa carte.',
      voirCarte: 'Voir les indices sur la Carte',
    },
  },
  // Les ponts entre les îles et leurs gardiens fantômes (Corentin, 08/12/2026 ; règles dans src/moteur/ponts.ts).
  // Par pont, les fantômes dans l'ordre où on les rencontre. `carte` : le lutteur qu'ils jouent ; `niveau` : la force
  // de l'ordinateur ; `grade` : le niveau de leur carte (1 Épique, 2 Légendaire, 3 Champion du Monde) ; `pieces` :
  // gagnées en les battant ; `objetNiveau` : ils donnent en plus un objet classique de ce niveau, tiré au hasard.
  ponts: {
    'pont-montagne': { gardiens: [
      // Un seul fantôme, facile : ce pont s'ouvre dès le premier jour (Corentin, 08/12/2026). Pedro et les autres
      // fantômes garderont les ponts suivants.
      { perso: 'fantome-tengiz', nom: 'Tengiz, le gardien', carte: 'classique-tengiz', niveau: 'facile', grade: 1, pieces: 40, objetNiveau: 1,
        texte: 'Halte, Coach. Moi, c’est Tengiz. Personne ne traverse ce pont sans m’avoir battu sur le tapis. En garde !' },
    ] },
    // Les ponts suivants (Corentin, 08/12/2026) : de plus en plus durs. Pedro, puis les champions des premières
    // nations de la Carrière (leur dernier adversaire), en fantômes.
    'pont-competition': { gardiens: [
      { perso: 'fantome-pedro', nom: 'Pedro, le gardien', carte: 'classique-pedro', niveau: 'normal', grade: 1, pieces: 60, objetNiveau: 1,
        texte: 'Olá, Coach. Pedro. Au bout de ce pont, il n’y a que des compétiteurs. Montre-moi que tu en es un : au sol, tout de suite !' },
    ] },
    'pont-sociale': { gardiens: [
      { perso: 'fantome-afrique', nom: 'Bakary, le gardien', carte: 'afrique-4', niveau: 'normal', grade: 1, pieces: 60,
        texte: 'Bakary N’Dale, champion d’Afrique. De l’autre côté, on se fait des amis. Mais d’abord, on se respecte sur le tapis.' },
      { perso: 'fantome-ouzbekistan', nom: 'Jasur, le gardien', carte: 'ouzbekistan-3', niveau: 'normal', grade: 1, pieces: 60, objetNiveau: 1,
        texte: 'Tu as passé Bakary ? Bien. Moi, c’est Jasur Rakhimel. Dernier combat avant l’Île Sociale : ne me déçois pas.' },
    ] },
    'pont-sable': { gardiens: [
      { perso: 'fantome-kirghizistan', nom: 'Almaz, le gardien', carte: 'kirghizistan-1', niveau: 'normal', grade: 1, pieces: 80,
        texte: 'Almaz Terekov. Le sable se mérite, Coach. Nous sommes trois sur ce pont, et je suis le plus gentil.' },
      { perso: 'fantome-iran', nom: 'Kian, le gardien', carte: 'iran-2', niveau: 'normal', grade: 1, pieces: 80,
        texte: 'Kian Rostavari. Tu avances bien. Mais ici, le vent tourne : en garde !' },
      { perso: 'fantome-georgie', nom: 'Levan, le gardien', carte: 'georgie-2', niveau: 'fort', grade: 1, pieces: 80, objetNiveau: 2,
        texte: 'Levan Kvaratskhelia. Personne n’a encore posé le pied sur le sable derrière moi. Tu veux être le premier ? Prouve-le.' },
    ] },
    // La Route des Nations (Corentin, 08/12/2026) : Cocoach barre le passage une seule fois. Le joueur choisit son
    // lutteur dans son équipe ; gagné ou perdu, Cocoach donne un conseil et s'écarte pour de bon (pièces si gagné).
    'pont-nations': { gardiens: [
      { perso: 'route-cocoach', nom: 'Cocoach', carte: 'classique-cocoach', niveau: 'facile', grade: 1, pieces: 40, laissePasser: true, equipe: true,
        texte: 'Stop, Coach ! Derrière moi commence la Route des Nations : douze nations, les meilleurs lutteurs du monde. Avant de te laisser passer, je veux voir ce que vaut ton équipe. Choisis ton lutteur !',
        conseil: {
          gagne: 'Beau combat ! Retiens ceci pour la Route : garde ton endurance dans le vert, une action y réussit toujours. La route est à toi.',
          perdu: 'Ne baisse pas la tête : on apprend plus dans une défaite. Passe à l’École des lutteurs revoir « qui bat qui », puis lance-toi : la route est à toi.',
        } },
    ] },
  },
  // Sur la Route des Nations, Cocoach félicite le joueur à chaque nation battue en Carrière : quelques pièces et une
  // astuce pour la suite (Corentin, 08/12/2026). Une astuce par nation battue, dans l'ordre ; la dernière sert ensuite.
  // L'Île d'événement (Corentin, 08/12/2026, src/moteur/ile-evenement.ts). `bateau` : les événements pendant lesquels le
  // petit bateau attend au Port (l'édition limitée Nemea, hors événement, ne le fait pas venir). `stands` : du plus
  // ancien au plus récent ; les nouveaux remercient les anciens, les anciens annoncent les nouveaux.
  ileEvenement: {
    bateau: ['noel', 'nemea', 'yalouz'],
    stands: [
      { id: 'evenement-stand-noel', nom: 'le Marché de Noël', qui: 'Jo', evenements: ['noel'],
        ferme: 'Marché de Noël : fermé. De retour aux prochaines fêtes !',
        persos: { 'evenement-jo': 'Ho ho ho, Coach ! C’est Jo. J’ai sorti le bonnet et les guirlandes : bienvenue au Marché de Noël. Tout ce qui brille ici repart avec les fêtes, alors ne traîne pas.' } },
      { id: 'evenement-stand-nemea', nom: 'le stand Nemea', qui: 'Marwan et Johnny', evenements: ['nemea', 'nemea-edition'],
        ferme: 'Stand Nemea : fermé. De retour au prochain événement !',
        persos: {
          'evenement-marwan': 'Approche, Coach ! Marwan, du stand Nemea. Ici, tout est noir et rouge, et tout est fait pour gagner.',
          'evenement-johnny': 'Johnny, toujours fidèle au poste ! Le stand Nemea, c’est Marwan et moi : regarde, compare, et repars plus fort.',
        } },
      { id: 'evenement-stand-yalouz', nom: 'le stand Yalouz', qui: 'Yalouz et Yanis', evenements: ['yalouz'],
        ferme: 'Stand Yalouz : fermé. De retour au prochain événement !',
        persos: {
          'evenement-yalouz': 'Bienvenue chez nous, Coach. Moi, c’est Yalouz. On habille les lutteurs de la tête aux pieds : bleu marine, liseré blanc, et du solide. Touche, c’est fait pour durer.',
          'evenement-yanis': 'Salut Coach, c’est Yanis ! Chez Yalouz, on dit qu’un bon équipement, c’est déjà un point de gagné. Deux objets de chez nous sur la même carte, et tu sens la différence.',
        } },
    ],
  },
  routeNations: {
    perso: 'nations-cocoach',
    pieces: 20,
    accueil: 'La Route des Nations est devant toi, Coach. Bats une nation entière et reviens me voir : j’aurai quelques pièces et un conseil pour la suite.',
    attente: 'Continue sur la Route, Coach. Reviens me voir quand tu auras battu une nouvelle nation.',
    astuces: [
      'L’attaque bat la feinte, la feinte bat la défense et le contre, la défense bat l’attaque. Devine ce que prépare l’adversaire !',
      'Surveille ta barre d’endurance : dans le vert, ton action réussit toujours. Dans le rouge, elle rate souvent.',
      'Une feinte réussie donne un bonus à ta prochaine attaque ou à ton prochain contre. Prépare tes gros coups.',
      'Le contre prend l’attaque adverse et renvoie ses points, mais seulement si ton endurance est bonne.',
      'Le dernier adversaire d’une nation est son champion : garde ton meilleur lutteur et tes objets pour lui.',
      'Fais monter tes cartes à la Forge : une carte fusionnée devient plus forte.',
      'Appuie longtemps sur une action pendant le combat : tu verras son effet et son combo.',
      'Ne répète pas toujours la même action : un adversaire fort lit vite ton jeu.',
      'Ton action spéciale peut renverser un combat. Ne la gaspille pas quand ton endurance est dans le rouge.',
      'Entre deux périodes, l’endurance remonte. Finis une période à fond si la pause arrive.',
      'Les objets de la Boutique se fusionnent aussi : trois objets identiques et quelques pièces en donnent un plus fort.',
      'Tu as battu les douze nations. Recommence la Carrière avec d’autres lutteurs : chaque carte a son style.',
    ],
  },
  mystere: {
    persoFelicitations: 'club-darius',
    felicitationToutesLes: 5,
    boosterFelicitation: 'rare',
    boosterQuete: 'epique',
    easterEggsMax: 5,
    oeufInactiviteMs: 10000,
    oeufRattrapageMs: 6000,
    rareteMin: 'epique',
    // `premierContact` : en alerte tant que le joueur ne leur a pas parlé une première fois (Quentin, sur la place).
    premierContact: ['quentin'],
    persosCadeau: ['facteur', 'forge-forgeron', 'vestiaire-gardien', 'boutique-evenement'],
    persosEvenement: ['boutique-evenement'],
    propositionImmediate: ['facteur'],
    boosterCadeau: 'rare',
    // La carte mystère de chaque personnage : la carte du créateur qui l'incarne (Corentin, 08/12/2026). Déjà
    // possédée : une carte légendaire à la place.
    cartes: { facteur: 'classique-resul', 'forge-forgeron': 'classique-tony', 'vestiaire-gardien': 'classique-eric', 'boutique-evenement': 'marque-nemea-marwan' } as Record<string, string>,
    distancePerduDeVue: 14,
    etoilesMin: 3,
    // Ce que dit chaque personnage en donnant son cadeau de première rencontre.
    cadeaux: {
      facteur: 'Ah, c’est toi le nouveau coach ! Moi, c’est Resul. J’ai un colis de bienvenue à ton nom depuis des jours. Signe ici… voilà.',
      'forge-forgeron': 'Un nouveau visage à la Forge. Moi, c’est Tony. Tiens, prends ça : on ne repart jamais d’ici les mains vides.',
      'vestiaire-gardien': 'Bienvenue au Vestiaire, Coach. Moi, c’est Eric : j’ai dirigé une grande académie, la Blackout Academy, et aujourd’hui je veille sur cette salle. Tiens, ce casier était pour toi.',
      'boutique-evenement': 'Approche, approche ! Ici Marwan et Johnny. Pour fêter l’événement, le premier tour est offert par la maison.',
    } as Record<string, string>,
    quetes: [
      { id: 'premier-adversaire', perso: 'club-darius', easterEgg: true, titre: 'Le premier adversaire', but: 3, compte: 'histoireEpique',
        annonce: 'Tu sais contre qui j’ai gagné mon tout premier combat ? Un inconnu, sans médaille, sans palmarès. Il m’a tout appris. Aujourd’hui, à toi de me montrer ce que valent tes meilleurs : avec un lutteur de rareté épique ou plus dans ton équipe, réussis 3 quêtes d’histoire.',
        objectif: 'Réussis 3 quêtes d’histoire avec un lutteur de rareté épique ou plus dans Mon équipe' },
      { id: 'lettre-perdue', perso: 'facteur', easterEgg: true, titre: 'La lettre perdue', but: 3, compte: 'defiJourSuite',
        annonce: 'Attends ! Au fond de ma sacoche, il y a une enveloppe dorée que je n’ai jamais réussi à livrer. Son destinataire ne se montre qu’aux coachs réguliers : réussis le Défi du jour 3 jours d’affilée, et je te la confie.',
        objectif: 'Réussis le Défi du jour 3 jours d’affilée' },
      { id: 'marteau-champion', perso: 'forge-forgeron', easterEgg: true, titre: 'Le marteau du champion', but: 2, compte: 'championsEtoiles',
        annonce: 'Te revoilà. Toute ma vie, j’ai cherché à forger la carte parfaite. Montre-moi deux cartes Champion du Monde à 3 étoiles, et je te donnerai ce que je garde sous l’enclume.',
        objectif: 'Montre à Tony deux cartes Champion du Monde avec au moins 3 étoiles' },
      { id: 'casier-13', perso: 'vestiaire-gardien', remise: 'casier-13', easterEgg: true, titre: 'Le casier n° 13', but: 3, compte: 'palierSaison',
        annonce: 'Te revoilà, Coach. Tu as vu, dehors, derrière le bâtiment ? Le casier n° 13. Personne ne l’a ouvert depuis des années. Franchis 3 paliers de ta saison sportive, et son cadenas sautera tout seul.',
        objectif: 'Franchis 3 paliers de ta saison sportive, puis ouvre le casier n° 13, derrière le Vestiaire' },
      { id: 'invite-surprise', perso: 'boutique-evenement', evenement: true, easterEgg: true, titre: 'L’invité surprise', but: 4, compte: 'quetesEvenement',
        annonce: 'Psst, te revoilà ! Un invité surprise passe pendant l’événement, mais il ne salue que les plus actifs. Réussis 4 quêtes de l’événement avant sa fin, et je te le présente.',
        objectif: 'Réussis 4 quêtes de l’événement en cours avant sa fin' },
    ],
  },
  // - rayonIle : le personnage reste sur l'île (bord de plage compris), à `margeBord` du bord de l'eau.
  // - camera : derrière et au-dessus du personnage (vue de dessus inclinée), elle le rattrape en douceur (`suivi` par seconde).
  //   Zoom de la scène selon ce que fait le joueur (Corentin, 09/12/2026) : normal (1) près d'un élément du décor (à
  //   moins de `distanceBatiment`), `zoomLoin` quand il s'en éloigne (on voit plus large), `zoomDialogue` devant une
  //   fenêtre d'interaction ou de dialogue. Le zoom change en douceur (`vitesseZoom` par seconde). Dans une salle : normal.
  //   `decalageDialogue` : en dialogue, la vue remonte d'autant vers le nord, pour que le joueur et celui à qui il parle
  //   restent visibles sous la fenêtre.
  // - personnage.hauteur : la taille des personnages dans le monde (le joueur, les habitants, les fantômes), réglée
  //   pour environ 1,8 cm à l'écran d'un téléphone au zoom normal (Corentin, 09/12/2026 ; avant : 1,9, environ 1,1 cm).
  //   Ce sont les personnages qui sont grands, pas la caméra qui est proche.
  // - pasMax : un temps d'image plus long (téléphone qui rame, onglet en pause) est coupé à cette durée.
  monde: {
    vitesseMarche: 3.6,
    vitesseCourse: 9.4,
    glisserMin: 8,
    glisserCourse: 55,
    rayonIle: 30,
    // La mini-carte ronde, en haut à droite : ce qu'elle montre autour du joueur (rayon, en mètres du monde), sa taille
    // à l'écran (pixels) et le temps entre deux dessins (millisecondes).
    // `ville` (Corentin, 25/12/2026) : dans une ville (New York, très grande), la mini-carte est plus large (`l` × `h` pixels) et
    // montre bien plus loin : `metres` au nord et au sud du joueur. `repere` : la taille de ses signes (arènes, métro…).
    miniCarte: { rayon: 18, taille: 104, periodeMs: 250, ville: { l: 156, h: 104, metres: 42, repere: 15 } },
    // La Carte en grand (Corentin, 09/12/2026) : on touche la mini-carte, l'île entière s'ouvre ; un bouton recule
    // jusqu'à l'archipel. `styles` : les trois habillages (le premier par défaut), changeables d'un petit bouton sur la
    // Carte et dans le profil. `icones` : l'icône d'une maison (par son lieu). `archipel` : la place de chaque île sur
    // la vue d'ensemble (x, y entre -1 et 1 ; `taille` : sa largeur, en part de l'écran) et sa liaison avec l'île
    // principale. `aFaire` : le nombre de lignes de la liste « À faire ».
    carteGrande: {
      styles: ['maquette', 'parchemin', 'hologramme'], defaut: 'maquette',
      nomsStyles: { maquette: 'Maquette', parchemin: 'Parchemin', hologramme: 'Hologramme' },
      icones: { club: 'club', lutteur: 'personnage-bleu', boutique: 'boutique', vestiaire: 'monde-casier', forge: 'monde-enclume', ecole: 'monde-ecole', corentin: 'createur', bunker: 'cadenas' } as Record<string, string>,
      aFaire: 4,
      archipel: [
        { lieu: 'ile', x: 0, y: 0, taille: 0.4, lien: null },
        { lieu: 'montagne', x: -0.66, y: -0.46, taille: 0.25, lien: 'pont' },
        { lieu: 'competition', x: 0.08, y: -0.8, taille: 0.21, lien: 'pont' },
        { lieu: 'sociale', x: 0.7, y: -0.42, taille: 0.25, lien: 'pont' },
        { lieu: 'sable', x: -0.22, y: 0.66, taille: 0.3, lien: 'pont' },
        { lieu: 'evenement', x: -0.7, y: 0.3, taille: 0.22, lien: 'bateau' },
        { lieu: 'lutteurs', x: 0.6, y: 0.72, taille: 0.3, lien: 'navette' },
      ] as { lieu: string; x: number; y: number; taille: number; lien: 'pont' | 'bateau' | 'navette' | null }[],
    },
    // La carte « USA » du hall : New York (Corentin, 10/12/2026). Pas une île : une grande carte, Manhattan entier en
    // version stylisée, du sud (Battery Park) au nord de Central Park. Règles : src/moteur/ville.ts. Repères : x vers
    // l'est, z vers le sud ; les avenues vont du nord au sud, les rues d'est en ouest (le quadrillage de Manhattan).
    // - `contour` : la côte (l'Hudson à l'ouest, l'East River à l'est, la baie au sud) ; au nord, la ville continue
    //   derrière l'autoroute barrée (`barriere`), mais on n'y va pas.
    // - `avenues` : la place (x) de chaque avenue ; `rues` : une rue tous les `pas` mètres, de `de` à `a` (z).
    //   `largeurRue` : la chaussée ; `trottoir` : entre la chaussée et les murs ; `quai` : la place laissée libre
    //   entre un pâté de maisons et l'eau ; `bordQuai` : jusqu'où le joueur s'approche de l'eau ; `largeurMin` : un
    //   pâté de maisons plus étroit (au bord de l'eau) n'est pas construit ; `lot` : la largeur visée d'un immeuble.
    // - `parc` : Central Park, sans immeubles, avec ses lacs (ronds), ses buttes, ses allées et un arbre tous les
    //   `pasArbres` mètres. `squares` : les petits parcs (un pâté de maisons sans immeuble).
    // - `quartiers` : du nord au sud, chacun jusqu'à la rue `jusqua` ; ses immeubles font de `min` à `max` mètres.
    // - `gratteCiels` : les tours connues, à leur vraie place ; `fleche` : la hauteur de la pointe.
    // - `ponts` (côté est) et `tunnels` (côté ouest) : barrés, on ne quitte pas la ville. `depart` : l'arrivée.
    newYork: {
      nom: 'New York',
      contour: [[-80, -300], [80, -300], [84, -200], [88, -120], [90, -45], [88, 10], [93, 55], [108, 95], [112, 130], [98, 165], [76, 195], [52, 222], [28, 246], [4, 262],
        [-16, 252], [-38, 222], [-60, 180], [-76, 135], [-84, 75], [-88, 0], [-87, -90], [-84, -200]] as [number, number][],
      avenues: [-63, -42, -21, 0, 21, 42, 63, 84, 105],
      rues: { de: -288, a: 252, pas: 18 },
      // Plan « B » (Corentin, 10/12/2026) : moitié moins d'immeubles. Un seul immeuble par pâté (`lot`), des rues plus larges.
      largeurRue: 8, trottoir: 1.5, quai: 4.5, bordQuai: 0.8, largeurMin: 7.5, lot: 10, maille: 3,
      // L'étage en retrait sur le toit d'un grand immeuble (dès `des` m, ou s'il a un nom) : `part` de sa largeur et de
      // sa profondeur, `haut` de sa hauteur. Il est solide : sur le toit, on en fait le tour (Corentin, 14/12/2026).
      retrait: { des: 16, part: 0.62, haut: 0.22, corniche: 0.35, chapeau: 0.25 },
      // La ligne d'horizon : les immeubles sont hauts au milieu de l'île (`milieu`, à `demi` mètres des quais) et face au
      // parc (`parc`, jusqu'à `pres` mètres de son axe), bas vers les quais (`bord`) ; `hasard` : la part de variété.
      horizon: { milieu: 10, demi: 75, bord: 0.9, parc: 0.35, pres: 36, hasard: 0.15 },
      // Le parvis : un gratte-ciel célèbre est seul sur son pâté de maisons, large de `parvis` mètres (ou de son `cote`).
      parvis: 7,
      parc: {
        nom: 'Central Park', x1: -21, x2: 21, z1: -180, z2: -36, pasArbres: 3.8, libreAllee: 3,
        lacs: [{ nom: 'Le Réservoir', x: 1, z: -128, r: 11 }, { nom: 'Le Lac', x: -5, z: -74, r: 6.5 }, { nom: 'Harlem Meer', x: 7, z: -168, r: 4.5 }],
        buttes: [{ nom: 'Great Hill', x: -9, z: -154, rx: 7, rz: 8 }, { nom: 'Butte du Belvédère', x: 4, z: -98, rx: 7, rz: 6 }],
        allees: [
          [[-12, -39], [-13, -60], [-14, -90], [-14.5, -128], [-13, -150], [-3, -160], [-3, -177]], // l'allée de l'ouest
          [[12, -39], [9, -60], [13, -90], [14.5, -128], [13, -150], [4, -158], [-3, -160]], // l'allée de l'est
          [[-18, -54], [-13, -60], [0, -56], [9, -60], [18, -54]], // la traversée du sud
          [[-18, -108], [-14, -108], [-4, -110], [4, -108], [13.5, -110], [18, -108]], // la traversée du milieu (la Grande Pelouse au sud du Réservoir)
          [[0, -39], [0, -56]], // l'entrée du sud
        ] as [number, number][][],
      },
      squares: [
        { nom: 'Battery Park', x: 8, z: 240 }, { nom: 'Battery Park', x: -8, z: 240 }, { nom: 'Washington Square', x: -10, z: 117 },
        { nom: 'Union Square', x: 10, z: 99 }, { nom: 'Madison Square', x: 10, z: 63 }, { nom: 'Bryant Park', x: 10, z: 9 },
        // Plan « B » : huit petits parcs de quartier en plus, du nord au sud.
        { nom: 'Square de Harlem', x: -10, z: -225 }, { nom: 'Square de Harlem Est', x: 52, z: -207 }, { nom: 'Square de l’East Side', x: 52, z: -99 },
        { nom: 'Square du West Side', x: -52, z: -117 }, { nom: 'Square de Chelsea', x: -52, z: 27 }, { nom: 'Square de Midtown Est', x: 73, z: 27 },
        { nom: 'Square du Village', x: 31, z: 153 }, { nom: 'Square du Lower East Side', x: 73, z: 117 },
      ],
      // Plan « C » (Corentin, 11/12/2026) : cinq quartiers, chacun ses couleurs (`facades`, `toit`) et son arène de lutte
      // (`arene` : seule sur son pâté de maisons). Les combats des arènes : étape suivante.
      quartiers: [
        { nom: 'Harlem', jusqua: -180, min: 5, max: 9, facades: [0xb5654a, 0xa45a44, 0xc47a5a], toit: 0x8a4a38,
          arene: { id: 'arene-harlem', nom: 'Arène de Harlem', x: 10.5, z: -225 } },
        { nom: 'Upper West Side et Upper East Side', jusqua: -36, min: 8, max: 15, facades: [0xd0b070, 0xc9a24a, 0xdcc79a], toit: 0xa9863a,
          arene: { id: 'arene-upper', nom: 'Arène de l’Upper East Side', x: 31.5, z: -99 } },
        { nom: 'Midtown', jusqua: 54, min: 13, max: 26, facades: [0x6f8fa8, 0x5b7fa8, 0x8fa6c2], toit: 0x3f6694,
          arene: { id: 'arene-midtown', nom: 'Arène de Midtown', x: 31.5, z: 45 } },
        { nom: 'Chelsea, Greenwich Village et Lower East Side', jusqua: 180, min: 5, max: 10, facades: [0x8a9a62, 0x7a9a52, 0xa3ad7c], toit: 0x5e7a3e,
          arene: { id: 'arene-village', nom: 'Arène du Village', x: 31.5, z: 135 } },
        { nom: 'Financial District', jusqua: 999, min: 12, max: 24, facades: [0x8a7aa8, 0x9a86b5, 0x7a6a98], toit: 0x66508a,
          arene: { id: 'arene-wall-street', nom: 'Arène de Wall Street', x: 10.5, z: 207 } },
      ],
      // Le métro (Corentin, 11/12/2026) : une seule ligne, du nord au sud (l'ordre de `stations`, numérotées de 1 à 6),
      // gratuite. Une entrée de métro au coin sud-est du pâté de chaque arène (`arene`) et de la Tour des Champions
      // (`tour`) : un escalier qui plonge dans le sol (`l` × `p` mètres, `h` : la hauteur de son panneau), à `retrait` du
      // coin. On y entre : dedans, la gare (`gare` : son quai, large de `l`, profond de `p`), et la contrôleuse devant
      // les barrières, qui demande où aller : une roulette de stations et un seul bouton. Une station s'ouvre quand le
      // joueur y est descendu une fois. `trajet` : la durée de l'écran du trajet, en millisecondes.
      metro: {
        nom: 'la ligne des Champions', enseigne: 'METROPOLITAIN', l: 1.1, p: 3, h: 3.4, retrait: 0.05, trajet: 1700,
        gare: { l: 18, p: 9, voies: 5, couleurTour: 0xc9972e },
        controleuse: { id: 'metro-controleuse', nom: 'La contrôleuse', x: 0, recul: 1.3 },
        stations: [
          { id: 'metro-harlem', nom: 'Station Harlem', gare: 'gare-harlem', arene: 'arene-harlem' },
          { id: 'metro-upper', nom: 'Station Upper East Side', gare: 'gare-upper', arene: 'arene-upper' },
          { id: 'metro-midtown', nom: 'Station Midtown', gare: 'gare-midtown', arene: 'arene-midtown' },
          { id: 'metro-tour', nom: 'Station Tour des Champions', gare: 'gare-tour', tour: true },
          { id: 'metro-village', nom: 'Station Village', gare: 'gare-village', arene: 'arene-village' },
          { id: 'metro-wall-street', nom: 'Station Wall Street', gare: 'gare-wall-street', arene: 'arene-wall-street' },
        ] as { id: string; nom: string; gare: string; arene?: string; tour?: boolean }[],
        textes: {
          question: 'Bonjour ! Le métro est gratuit. Tourne la roulette pour choisir ta station ({n} sur {total} sur ton plan).',
          nouvelle: ' Je note cette station sur ton plan !',
          seule: 'Bonjour ! Le métro est gratuit, mais ton plan n’a que cette station. Descends une fois à pied dans une autre station : je t’y emmènerai ensuite.',
          aller: 'Y aller', fermee: 'Pas encore sur ton plan', ici: 'Tu es ici', trajet: 'Prochain arrêt : {nom}',
        },
      },
      // Le plan de la ville (Corentin, 25/12/2026 ; règles : src/moteur/plan-ville.ts) : on touche la mini-carte, toute la ville
      // s'ouvre ; on pince ou on touche + et − pour zoomer. Les zooms se comptent en pixels d'écran par mètre.
      // - `zones` : les quartiers écrits sur le plan et leur couleur. Ils découpent les cinq quartiers du jeu (`quartiers`) avec les
      //   noms de Manhattan ; ils suivent les mêmes rues (`z`) et les avenues (`x`). 999 : jusqu'à l'eau.
      // - `lieux` : les lieux montrés, leur icône (public/ui/icones/) et, si besoin, un nom plus court. `rang` : 1 toujours montré ;
      //   2, 3 et 4 : montré quand le zoom atteint `seuils[rang]`. `iconeArene` : l'icône des cinq arènes.
      // - `zoomMax`, `zoomMoi` (« Me centrer »), `pas` (les boutons + et −) ; `batiments` : à partir de ce zoom, chaque immeuble est dessiné.
      // - `marge` : l'eau autour de la ville (m) ; `nord` : ce qu'on voit après l'autoroute barrée (m).
      // - En pixels : `icone` et `moi` (les signes), `tailles` (les lettres, jamais sous 12), `bordNom` (autour d'un nom), `ecart`
      //   (entre deux noms), `rive` (entre l'eau et le nom d'un quartier), `doigt` (la zone à toucher autour d'un signe).
      plan: {
        zones: [
          { nom: 'Harlem', x1: -999, x2: 999, z1: -999, z2: -180, couleur: '#d9765a' },
          { nom: 'Upper West Side', x1: -999, x2: -21, z1: -180, z2: -36, couleur: '#dcb045' },
          { nom: 'Central Park', x1: -21, x2: 21, z1: -180, z2: -36, couleur: '#4f9a5b' },
          { nom: 'Upper East Side', x1: 21, x2: 999, z1: -180, z2: -36, couleur: '#e39347' },
          { nom: 'Midtown', x1: -999, x2: 999, z1: -36, z2: 54, couleur: '#5d95d6' },
          { nom: 'Chelsea', x1: -999, x2: 42, z1: 54, z2: 108, couleur: '#a3b94f' },
          { nom: 'Greenwich Village', x1: -999, x2: 42, z1: 108, z2: 180, couleur: '#62b27d' },
          { nom: 'Lower East Side', x1: 42, x2: 999, z1: 54, z2: 180, couleur: '#3fa9a6' },
          { nom: 'Financial District', x1: -999, x2: 999, z1: 180, z2: 999, couleur: '#a184d6' },
        ],
        iconeArene: 'badge-challenger',
        lieux: {
          'usa-tour': { nom: 'Tour des Champions', icone: 'podium-or', rang: 1 },
          club: { nom: 'Club', icone: 'club', rang: 2 }, boutique: { icone: 'boutique', rang: 2 }, lutteur: { icone: 'personnage-bleu', rang: 2 },
          vestiaire: { icone: 'monde-casier', rang: 2 }, forge: { icone: 'monde-enclume', rang: 2 }, ecole: { icone: 'monde-ecole', rang: 2 },
          'usa-hall': { nom: 'Héliport · Hall WBC', icone: 'monde-navette', rang: 2 }, 'pont-nations': { icone: 'monde-pont', rang: 2 },
          'competition-championnat': { icone: 'medailles', rang: 2 }, 'competition-tournois': { icone: 'tournois', rang: 2 },
          'competition-classement': { icone: 'classement', rang: 2 }, 'competition-saison': { nom: 'Village de la Saison', icone: 'saison', rang: 2 },
          'sociale-amis': { icone: 'combat-amis', rang: 2 }, 'sociale-chat': { icone: 'chat', rang: 2 }, 'sociale-createurs': { icone: 'createur', rang: 2 },
          quetes: { icone: 'quetes', rang: 3 }, kiosque: { icone: 'pass', rang: 3 }, defi: { icone: 'defi-jour', rang: 3 },
          lettres: { nom: 'Boîte aux lettres', icone: 'monde-lettres', rang: 3 }, 'competition-lettres': { nom: 'Boîte aux lettres', icone: 'monde-lettres', rang: 3 },
          'sociale-lettres': { nom: 'Boîte aux lettres', icone: 'monde-lettres', rang: 3 }, 'sociale-mur-amis': { icone: 'social', rang: 3 },
          'ny-toit': { icone: 'puissance', rang: 3 }, 'stand-vehicules-ny': { icone: 'monde-panneau', rang: 3 },
        } as Record<string, { nom?: string; icone: string; rang: number }>,
        seuils: [0, 0, 0, 1.6, 2.6],
        zoomMax: 7, zoomMoi: 3, pas: 1.6, batiments: 1.3, marge: 6, nord: 10,
        icone: 24, moi: 22, tailles: { quartier: 14, lieu: 12 }, bordNom: 5, ecart: 2, rive: 5, doigt: 24,
      },
      // Une arène : sa largeur, sa profondeur, sa hauteur (un bâtiment bas, reconnaissable, au milieu de son pâté).
      arene: { l: 9, p: 6, h: 5, recul: 1.5 }, // `recul` : la distance entre l'arène et son champion, sur le trottoir
      gratteCiels: [
        { nom: 'Empire State Building', x: 13.5, z: 27, h: 44, fleche: 9, cote: 4.5 },
        { nom: 'Chrysler Building', x: 31, z: 9, h: 36, fleche: 8 },
        { nom: 'Rockefeller Center', x: -8, z: -9, h: 32, fleche: 0 },
        { nom: 'One World Trade Center', x: -31, z: 207, h: 48, fleche: 10 },
        { nom: 'Flatiron Building', x: -14, z: 63, h: 20, fleche: 0, cote: 5 },
      ],
      // Broadway (Corentin, 10/12/2026) : la seule avenue en diagonale. Au sud d'Union Square elle suit l'avenue du
      // milieu ; puis elle coupe le quadrillage par Madison Square (le Flatiron), Times Square et Columbus Circle (le
      // coin sud-ouest du parc), et rejoint une avenue de l'Upper West Side. `libre` : un immeuble à moins de
      // `libre` mètres de son axe n'est pas construit (les petites places triangulaires de Broadway).
      broadway: { nom: 'Broadway', trace: [[0, 99], [-21, -36], [-42, -126]] as [number, number][], libre: 3.3 },
      barriere: { z: -234, epaisseur: 1.5 },
      // La caméra en ville : elle ne recule jamais dans un immeuble. `marge` : la distance gardée devant un mur ;
      // `min` : la part du recul qu'elle garde toujours (collé à un mur, elle regarde presque d'en haut).
      // Quand elle ne peut pas reculer, elle monte d'autant et regarde le joueur d'en haut (hauteurVue).
      camera: { marge: 0.7, min: 0.14 },
      // La barrière de chantier d'un pont ou d'un tunnel, en travers de la rue : à `pont` mètres de la rive devant
      // un pont, à `tunnel` mètres devant un tunnel (la place de son entrée de béton). On ne passe pas derrière.
      barrage: { pont: 0.9, tunnel: 2.6, epaisseur: 0.5 },
      ponts: [{ nom: 'Pont de Brooklyn', z: 198 }, { nom: 'Pont de Williamsburg', z: 126 }, { nom: 'Pont de Queensboro', z: -36 }],
      tunnels: [{ nom: 'Lincoln Tunnel', z: 0 }, { nom: 'Holland Tunnel', z: 162 }],
      // Les panneaux « route barrée » (Corentin, 10/12/2026) : un devant chaque pont, chaque tunnel, et trois devant
      // l'autoroute du nord (`autoroute` : leurs avenues). `recul` : la distance entre le panneau et la barrière (`reculAutoroute` : devant l'autoroute).
      panneaux: {
        recul: 3, reculAutoroute: 5.5, cote: 2.2, autoroute: [-42, 0, 42], l: 0.9, p: 0.3, h: 1.5,
        nom: 'Panneau · {nom}', nomAutoroute: 'Panneau · autoroute du nord',
        pont: '{nom} : route barrée. Le pont est en travaux, personne ne traverse. Demi-tour, Coach : tout ce qu’il te faut est sur l’île.',
        tunnel: '{nom} : route barrée. Le tunnel est fermé pour travaux. Demi-tour, Coach : tout ce qu’il te faut est sur l’île.',
        autoroute_texte: 'Autoroute du nord : route barrée. Au-delà, ce n’est plus la carte. Demi-tour, Coach : la ville est derrière toi.',
      },
      // Les habitants de New York (Corentin, 10/12/2026) : ils parlent de leur quartier et donnent un repère au joueur.
      // Leurs prénoms (Corentin, 15/12/2026) : chacun salue une lutte traditionnelle. Gunnar : glíma (Islande) ; Frankie :
      // Frank Gotch, le catch américain ; Ewen : gouren (Bretagne) ; Bolat : kurès (Kazakhstan) ; Awa : laamb (Sénégal) ;
      // Mehmet : yağlı güreş, la lutte à l'huile (Turquie) ; Haruka : sumo (Japon) ; Sepp : schwingen (Suisse) ; Pouria :
      // Pouria-ye Vali, le patron des lutteurs pahlavani (Iran) ; Oyuna : bökh (Mongolie) ; Santo : El Santo, la lucha libre (Mexique).
      habitants: [
        { id: 'ny-pilote', nom: 'Gunnar, le pilote de l’héliport', x: 14.5, z: 233, cote: 'sud', texte: 'Bienvenue à New York, Coach ! Ici, c’est la pointe sud. Remonte l’avenue vers le nord : les gratte-ciels de Midtown, puis Central Park. Pour rentrer au Hall, reviens me voir à l’hélicoptère.' },
        { id: 'ny-courtier', nom: 'Frankie, le courtier pressé', x: 2.2, z: 207, cote: 'ouest', texte: 'Pas le temps, pas le temps ! Ici, c’est le quartier des affaires. Tu veux aller vite, toi aussi ? Allume ta trottinette électrique, le petit bouton en bas de l’écran.' },
        { id: 'ny-skateur', nom: 'Ewen, le jeune skateur', x: -15.5, z: 112.6, cote: 'sud', texte: 'Washington Square, c’est le meilleur spot de la ville. Les marches, les bancs, la fontaine… Reviens quand tu veux, la planche est à toi.' },
        { id: 'ny-ouvrier', nom: 'Bolat, l’ouvrier du chantier', x: 64, z: 195.8, cote: 'ouest', texte: 'Le pont est fermé, et les autres aussi. Les tunnels ? Pareil. Tant que les travaux durent, on reste sur l’île. Remarque, il y a de quoi faire.' },
        { id: 'ny-etudiante', nom: 'Awa, l’étudiante', x: -8, z: 110.5, cote: 'est', texte: 'Tu vois la grande avenue en biais ? C’est Broadway : la seule qui coupe le quadrillage. Elle monte jusqu’à Times Square, puis longe le parc.' },
        { id: 'ny-supporter', nom: 'Mehmet, le supporter de la tour', x: -25.5, z: 53.6, cote: 'nord', texte: 'La Tour des Champions universitaires, c’est ici ! 250 étages pour la grande montée. Mon cousin est bloqué à l’étage 190 depuis un an. Entre, l’hôtesse t’expliquera.' },
        { id: 'ny-ouvreuse', nom: 'Haruka, l’ouvreuse de théâtre', x: -7.6, z: 40, cote: 'ouest', texte: 'Ce soir, on joue « Le Dernier Plaquage », une comédie musicale sur un lutteur qui a le trac. Salle comble ! Les théâtres, c’est tout le long de Broadway.' },
        { id: 'ny-vendeur', nom: 'Sepp, le vendeur de bretzels', x: -13.2, z: 3.2, cote: 'sud', texte: 'Bretzels chauds ! Tu es à Times Square, Coach : les écrans géants ne s’éteignent jamais. Le club est plus haut, juste avant le parc.' },
        { id: 'ny-taxi', nom: 'Pouria, le chauffeur de taxi', x: 23.2, z: -63, cote: 'ouest', texte: 'Trente ans que je roule ici. Les avenues montent du sud au nord, les rues vont d’une rivière à l’autre : impossible de se perdre. Et si tu te perds, regarde ta montre.' },
        { id: 'ny-joggeuse', nom: 'Oyuna, la joggeuse', x: 1.4, z: -48, cote: 'ouest', texte: 'Je fais le tour du Réservoir tous les matins. Central Park a trois lacs et deux buttes : monte sur celle du Belvédère, la vue vaut le détour.' },
        { id: 'ny-musicien', nom: 'Santo, le musicien de Harlem', x: 2.2, z: -201, cote: 'ouest', texte: 'Ici, c’est Harlem, tout au nord. Plus loin, l’autoroute est barrée : la carte s’arrête là. Reste écouter un morceau, ça ne coûte rien.' },
      ],
      depart: { x: 18.5, z: 238.5 },
      // Les lieux utiles (Corentin, 10/12/2026) : les mêmes éléments que sur l'archipel, avec les mêmes interactions,
      // posés à des endroits réels de New York. `id` : l'élément repris ; `de` : son lieu d'origine dans l'archipel ;
      // `x`, `z` : sa place ; `cote` : le côté de sa porte ; `libre` : la place qu'on lui garde (largeur, profondeur),
      // sans immeuble ; `ou` : l'endroit réel (pour la carte et les documents). C'est la base commune des futures cartes.
      lieux: [
        // Central Park South : le club (un clin d'œil aux grands clubs de sport de la 59e rue), sa porte vers le parc.
        { id: 'club', de: 'ile', x: -9.5, z: -27, cote: 'nord', libre: [13, 12], ou: 'Central Park South' },
        { id: 'boutique', de: 'ile', x: 10.5, z: -9, cote: 'ouest', libre: [15, 12], ou: 'la 5e Avenue' },
        { id: 'lutteur', de: 'ile', x: -31.5, z: 117, cote: 'est', libre: [15, 12], ou: 'Greenwich Village' },
        { id: 'vestiaire', de: 'ile', x: -73, z: 63, cote: 'est', libre: [15, 12], ou: 'les quais de Chelsea' },
        { id: 'forge', de: 'ile', x: -52.5, z: 99, cote: 'est', libre: [15, 12], ou: 'le Meatpacking District' },
        { id: 'ecole', de: 'ile', x: -52.5, z: -207, cote: 'est', libre: [15, 12], ou: 'l’université, à Morningside Heights' },
        // Times Square, de part et d'autre de Broadway : la place du village.
        { id: 'quetes', de: 'ile', x: -6.5, z: 5, cote: 'sud', libre: [15, 12], ou: 'Times Square', centre: [-10.5, 9] },
        { id: 'kiosque', de: 'ile', x: -6.3, z: 11.2, cote: 'ouest', ou: 'Times Square' },
        // Trois boîtes aux lettres sur la même carte : chacune porte le nom de son quartier.
        { id: 'lettres', de: 'ile', x: -3.9, z: 7.6, cote: 'ouest', ou: 'Times Square', nom: 'Boîte aux lettres de Times Square' },
        { id: 'defi', de: 'ile', x: -28, z: 6, cote: 'est', libre: [15, 12], ou: 'Times Square', centre: [-31.5, 9] },
        { id: 'jarvis', de: 'ile', x: -28, z: 12, cote: 'est', ou: 'Times Square' },
        { id: 'facteur', de: 'ile', x: -34, z: 9, cote: 'est', ou: 'Times Square' },
        // La Route des Nations part du siège des Nations unies, au bord de l'East River.
        { id: 'pont-nations', de: 'ile', x: 73.5, z: 9, cote: 'ouest', libre: [15, 12], ou: 'le siège des Nations unies' },
        // La compétition : la grande salle ronde de Midtown, le centre de congrès de l'Hudson, l'Empire State, Union Square.
        { id: 'competition-championnat', de: 'competition', x: -31.5, z: 27, cote: 'est', libre: [15, 12], ou: 'la grande salle de Midtown' },
        { id: 'competition-commentateur', de: 'competition', x: -26, z: 31.5, cote: 'est', ou: 'la grande salle de Midtown' },
        { id: 'competition-arbitre', de: 'competition', x: -26, z: 22.5, cote: 'est', ou: 'la grande salle de Midtown' },
        { id: 'competition-tournois', de: 'competition', x: -73, z: 9, cote: 'est', libre: [15, 12], ou: 'le centre de congrès de l’Hudson' },
        { id: 'competition-lettres', de: 'competition', x: -67.5, z: 13.2, cote: 'est', ou: 'le centre de congrès de l’Hudson', nom: 'Boîte aux lettres des tournois' },
        { id: 'competition-classement', de: 'competition', x: 7.5, z: 27, cote: 'ouest', libre: [6, 12], ou: 'le pied de l’Empire State Building' },
        { id: 'competition-saison', de: 'competition', x: 10.5, z: 99, cote: 'sud', libre: [15, 12], ou: 'Union Square' },
        // Le social : Washington Square, un café du Village, un théâtre de Broadway.
        { id: 'sociale-amis', de: 'sociale', x: -10.5, z: 117, cote: 'sud', libre: [15, 12], ou: 'Washington Square' },
        { id: 'sociale-mur-amis', de: 'sociale', x: -15.2, z: 121.6, cote: 'sud', ou: 'Washington Square' },
        { id: 'sociale-chat', de: 'sociale', x: 10.5, z: 135, cote: 'ouest', libre: [15, 12], ou: 'un café du Village' },
        { id: 'sociale-createurs', de: 'sociale', x: -31.5, z: -9, cote: 'est', libre: [15, 12], ou: 'le quartier des théâtres, sur Broadway' },
        { id: 'sociale-lettres', de: 'sociale', x: -25.6, z: -13, cote: 'est', ou: 'le quartier des théâtres, sur Broadway', nom: 'Boîte aux lettres des théâtres' },
      ] as { id: string; de: string; x: number; z: number; cote: 'nord' | 'sud' | 'est' | 'ouest'; libre?: [number, number]; centre?: [number, number]; ou: string; nom?: string }[],
      // L'arrivée (Corentin, 10/12/2026) : l'héliport de la pointe sud, à côté de Battery Park (il existe vraiment).
      // L'hélicoptère et la borne « Hall WBC » ramènent au Hall d'accueil, comme l'avion et la borne de la piste.
      heliport: {
        helico: { id: 'usa-helico', nom: 'Hélicoptère du Hall WBC', x: 24.3, z: 240.5, taille: 3 },
        borne: { id: 'usa-hall', nom: 'Hall WBC', x: 20.6, z: 245.6, l: 2.4, p: 1.6, h: 2.6 },
        libre: [14, 14] as [number, number],
      },
    },
    // Sauter et grimper (Corentin, 14/12/2026 ; règles : src/moteur/saut.ts) : le gros bouton orange devient « Sauter »
    // quand rien n'est devant le joueur, dehors et à pied. `hauteur` : le saut (m) ; `gravite` (m/s²) ; un second appui
    // en l'air fait grimper sur ce qui est devant, à `portee` m de la main, si son dessus est à `grimperMax` m ou moins
    // (rochers, toits bas, murets, barrières, arbres) ; `vitesseGrimpe` (m/s) ; `poseSurDessus` : on arrive un peu à
    // l'intérieur du bord. Les arbres se grimpent jusqu'à `brancheArbre` m (leurs branches basses), sur un disque élargi
    // de `margeArbre`. `mot` : le mot du bouton ; `image` : son icône (public/ui/or-email/), un dessin la remplace si elle manque.
    saut: { hauteur: 1, gravite: 20, grimperMax: 3, portee: 0.8, vitesseGrimpe: 7, poseSurDessus: 0.35, brancheArbre: 2.2, margeArbre: 0.5, mot: 'Sauter', image: 'ui/or-email/saut.webp' },
    // Le parachute (Corentin, 14/12/2026 ; règles : src/moteur/parachute.ts ; plan : docs/monde-ouvert/plan-5-idees-iphone.md).
    // Le joueur qui l'a et qui tombe dans le vide (au moins `hauteurMin` m au-dessus du sol en dessous de lui) voit le
    // bouton « Parachute ». Ouvert, il plane : il descend de `descente` m/s (un vol long) et avance de `vitesse` m/s là
    // où le doigt le dirige (`vitesseMin` au petit glissement). « Redescendre » le fait descendre de `descenteRapide`
    // m/s jusqu'au sol ; posé, le parachute se range. `camera` : la caméra recule d'autant en vol (on voit la ville).
    // `toile` : la toile dessinée (rayon, hauteur au-dessus des pieds, nombre de fuseaux).
    // `regard` : en l'air, le vide se mesure aussi devant lui, à ces distances (m) : le haut d'un sommet est presque
    // plat, sans cela le bouton n'apparaissait qu'une fois sur deux en sautant du Sommet (src/moteur/parachute.ts, videSous).
    // `toit` : à New York, l'ascenseur du toit est au pied du plus haut immeuble à moins de `rayon` m de (`x`, `z`) et
    // d'au moins `hautMin` m ; il pose le joueur sur son toit, à `bord` m du bord sud (la flèche est au milieu). `recul` :
    // l'ascenseur est sur le trottoir, devant la façade (c'est le One World Trade Center, 48 m).
    parachute: {
      hauteurMin: 6, regard: [3, 6, 9], descente: 1, descenteRapide: 9, vitesse: 8, vitesseMin: 4, camera: 1.6,
      toile: { rayon: 2.4, hauteur: 3.4, fuseaux: 10 },
      mots: { ouvrir: 'Parachute', redescendre: 'Redescendre', toit: 'Monter sur le toit' },
      images: { ouvrir: 'ui/or-email/parachute.webp', redescendre: 'ui/or-email/redescendre.webp' },
      toit: { id: 'ny-toit', nom: 'Ascenseur du toit', x: 8, z: 205, rayon: 45, hautMin: 18, recul: 1.4, bord: 1.3, l: 1.6, p: 1.2, h: 2.6,
        darius: { id: 'ny-darius-toit', nom: 'Darius', ecart: 2.4 } },
      // Le raccourci de test (Corentin, 14/12/2026) : un bouton rond au visage de Darius, à gauche de l'écran du monde,
      // visible seulement pour le compte administrateur et dans l'aperçu d'essai (jamais pour un joueur). Il emmène
      // à New York, devant Darius, au pied de l'ascenseur du toit : sa quête donne le parachute.
      raccourci: { lieu: 'newyork', etiquette: 'Test', aide: 'Test : aller à New York, devant Darius (le parachute)' },
    },
    // Les toits de New York (Corentin, 14/12/2026 ; règles : src/moteur/toits.ts). Devant un immeuble d'au moins `hautMin`
    // mètres (à `portee` m de sa façade au plus), le bouton « Toit » fait monter par l'ascenseur : le joueur arrive sur le
    // toit, à `bord` m du côté où il était. Sur un toit, le bouton « Ascenseur » le fait redescendre au pied de
    // l'immeuble (à `recul` m de la façade). Il peut aussi sauter : avec le parachute ouvert, il plane ; sans parachute
    // ouvert, une chute d'au moins `chute.hauteur` m l'écrase au sol : il reste allongé `chute.dureeMs` ms, puis se relève.
    toits: { hautMin: 18, portee: 2.5, bord: 1.5, recul: 1.2, monter: { mot: 'Toit', aide: 'Monter sur le toit par l’ascenseur', image: 'ui/or-email/toit.webp' },
      descendre: { mot: 'Ascenseur', aide: 'Redescendre par l’ascenseur', image: 'ui/or-email/ascenseur.webp' },
      chute: { hauteur: 6, dureeMs: 1800, releve: 500, mot: 'Aïe ! Sans parachute, ça fait mal… Le coach se relève.' } },
    // La pirogue sur l'eau (Corentin, 14/12/2026 ; règles : src/moteur/pirogue.ts). Elle ne va que sur l'eau : autour
    // de chaque île de l'archipel, et à New York sur l'Hudson, l'East River et la baie. `large` : jusqu'où elle s'éloigne
    // du rivage (m) ; `eau` : elle reste au moins à ce nombre de mètres du bord de la terre ; `embarquer` : on la met à
    // l'eau à moins de ce nombre de mètres du rivage ; `debarquer` : on ne descend qu'à moins de ce nombre de mètres
    // du rivage (jamais au milieu de l'eau). `nord` : à New York, elle ne remonte pas les fleuves plus au nord que la
    // barrière de l'autoroute (z). `flotte` : la hauteur du joueur assis dans la pirogue, par rapport au sol de la terre.
    // `globe` : sur la pirogue, le monde en boule s'aplatit (rayon d'au moins `globe` m, en douceur) : avec la « petite
    // planète » (42 m), l'île passait sous l'horizon dès 30 m au large ; ainsi on la voit de loin.
    // `camera` (Corentin, 14/12/2026) : sur l'eau, la caméra se penche moins (`tangage` au plus) et reste plus près
    // (`zoom` au moins) : loin de tout, elle reculait et montait, et ne montrait plus que l'eau sous la pirogue.
    // `lacs` : les lacs de Central Park (REGLES.monde.newYork.parc.lacs) : on y met la pirogue à `embarquer` m de la
    // rive au plus ; elle reste à `bord` m de la rive ; on en descend à `debarquer` m de la rive au plus, posé sur la
    // rive à `pied` m hors de l'eau ; elle flotte à `flotte` m (l'eau d'un lac est au niveau du sol).
    pirogue: { large: 60, eau: 2.5, embarquer: 6, debarquer: 8, nord: { newyork: -234 } as Record<string, number>, flotte: -0.62, globe: 1500,
      camera: { tangage: 0.1, zoom: 1.1 }, lacs: { bord: 1.1, debarquer: 2.6, pied: 0.8, flotte: 0.05 },
      mots: { approcher: 'Approche-toi de l’eau pour mettre la pirogue à l’eau.', rivage: 'Rapproche-toi du rivage pour descendre de la pirogue.', ailleurs: 'La pirogue ne va que sur l’eau, autour des îles et sur les fleuves.' } },
    // Le défi du skateur (Corentin, 14/12/2026 ; règles : src/moteur/defi-skate.ts) : un tour complet autour du Tapis
    // des amis de Washington Square (centre `x`, `z`), sur le skate prêté, en `duree` s au plus ; l'angle ne compte qu'à
    // plus de `rMin` m du centre ; à plus de `rMax` m, on est sorti du square. `pas` : le bandeau se met à jour (ms).
    defiSkate: { x: -10.5, z: 117, rMin: 4, rMax: 13, duree: 45, pas: 200,
      mots: { depart: 'C’est parti ! Fais le tour du Tapis des amis sur le skate, sans sortir du square.', progres: 'Défi du skateur : {p} % du tour · {s} s',
        temps: 'Trop lent ! Le skateur reprend sa planche. Reviens le voir pour réessayer.', sorti: 'Tu es sorti du square ! Le skateur reprend sa planche. Reviens le voir pour réessayer.',
        loin: 'Le défi est annulé : tu as quitté Washington Square.' } },
    // La trottinette électrique (Corentin, 10/12/2026 ; règles : src/moteur/trottinette.ts) : un bouton du monde,
    // seulement dans une ville, dehors. Le joueur va plus vite : `lente` au petit glissement du doigt (à la place de
    // la marche), `rapide` au grand glissement (à la place de la course). `turbo` : avec COURIR allumé, le moindre
    // glissement donne la pleine vitesse, multipliée par `turbo` (Corentin, 14/12/2026 : 17 × 1,3 ≈ 22 m/s).
    trottinette: { lente: 8, rapide: 17, turbo: 1.3, pas: 5, nom: 'Trottinette', monter: 'Monter sur la trottinette', descendre: 'Descendre de la trottinette',
      quad: { nom: 'Quad', monter: 'Monter sur le quad de Cocoach', descendre: 'Descendre du quad' } },
    // Les véhicules et leur stand (Corentin, 14/12/2026 ; règles : src/moteur/vehicules.ts ; catalogue : REGLES.equipements).
    // `prix` : un véhicule débloqué, acheté au stand, roule sur toutes les cartes. `appuiLongMs` : rester appuyé sur le
    // bouton Véhicule ouvre le choix du véhicule. `destinations` : la destination d'un lieu quand ce n'est ni une ville
    // (USA) ni l'archipel (SBH). `stands` : les deux stands (Port de l'Île principale, New York) ; à New York, il est à
    // `ecartToit` m à l'ouest de l'ascenseur du toit.
    // `vitesses` : petite et grande vitesse (m/s) des véhicules qui n'utilisent pas celles de la trottinette
    // (`trottinette.lente` / `rapide`, aussi pour le quad). Le turbo de COURIR s'applique à tous (`trottinette.turbo`).
    vehicules: { prix: 500, appuiLongMs: 500, destinations: { newyork: 'usa', tour: 'usa' },
      vitesses: { skate: [12, 20], velo: [9, 16], buggy: [10, 19], '4x4': [9, 18], pirogue: [7, 13] } as Record<string, readonly [number, number]>,
      stands: { ile: { id: 'stand-vehicules-ile', x: -33.6, z: 7.4 }, ny: { id: 'stand-vehicules-ny', ecartToit: -4.6 }, nom: 'Stand de véhicules', l: 2.8, p: 1.4, h: 2.4 },
      mots: { voir: 'Voir les véhicules', titre: 'Véhicules', acheter: 'Partout · {prix}', achete: 'Partout ✓', choisir: 'Choisir mon véhicule', vide: 'Aucun véhicule débloqué pour l’instant. Les quêtes de chaque destination t’en font gagner un : reviens me voir !',
        confirmer: '{nom} pour toutes les cartes : {prix} pièces ? Il roulera partout, dehors.', oui: 'Acheter', merci: '{nom} roule maintenant sur toutes les cartes. Reste appuyé sur le bouton du véhicule pour en changer.',
        deja: 'Tu l’as déjà : il roule partout.', pieces: 'Il te manque {manque} pièces.', bloque: 'Débloque-le d’abord par sa quête.', gratuit: 'Gratuit dans sa destination ; ici pour toutes les cartes.' } },
    margeBord: 1,
    // Recul général de 15 % (Corentin, 09/12/2026 : « légèrement trop zoomé dans l'ensemble ») : même angle, et tous
    // les zooms (près d'un élément, loin de tout, en dialogue, dans une salle) reculent d'autant.
    // La caméra « suivi du dos » (Corentin, 10/12/2026 ; règles : src/moteur/camera-suivi.ts). `defaut` : haut (vue
    // d'origine) ou dos (elle reste derrière le joueur ; un DEUXIÈME doigt posé sur l'écran la fait tourner, le
    // premier doigt, où qu'il soit, fait marcher ; l'ancien réglage « libre » se lit comme « dos »).
    // `distance` derrière lui, `hauteur` de son regard, `monte` : de combien elle s'élève quand elle s'incline
    // (`tangage`, en radians, entre `tangageMin` et `tangageMax`). `piedsEcran` : la hauteur des pieds du joueur à
    // l'écran, en part de la hauteur depuis le bas (0,435 : au-dessus des 2/5, son pouce ne le cache plus).
    // `rotation` : vitesse à laquelle elle revient dans son dos quand il marche ; `retour` : quand il lâche le
    // deuxième doigt (même à l'arrêt, et son inclinaison revient aussi) ; `poidsDevant` : part gardée quand
    // il marche presque droit devant. `sensibilite` : radians par pixel de doigt.
    // `garde` : elle reste au moins à cette hauteur au-dessus du sol (relief).
    camera: { recul: 15, hauteur: 19.6, suivi: 6, champ: 55, zoomLoin: 0.8, zoomDialogue: 1.4, decalageDialogue: 3, distanceBatiment: 6, vitesseZoom: 2.5,
      suivi3e: { defaut: 'dos' as 'haut' | 'dos', distance: 17, hauteur: 3, monte: 1.2, tangage: 0.42, tangageMin: 0.08, tangageMax: 1.1, piedsEcran: 0.435,
        rotation: 1.2, retour: 4, poidsDevant: 0.3, sensibilite: 0.008, sensibiliteTangage: 0.005, garde: 1.5,
        // Le regard ne traverse jamais le terrain (signalé par Corentin sur iPhone, 10/12/2026) : si une butte se trouve
        // entre la caméra et le joueur, la caméra monte juste assez pour passer au-dessus. `points` : nombre de points
        // contrôlés le long du regard ; `depuis` : on contrôle à partir de cette part du trajet joueur → caméra (tout
        // près du joueur, c'est le sol sous ses pieds) ; `marge` : mètres gardés au-dessus du terrain à la caméra (elle
        // diminue vers le joueur) ; `tete` : hauteur visée sur le joueur ; `montee`, `descente` : vitesses de la levée (elle
        // monte très vite, en un cinquième de seconde, sans saut d'image ; elle redescend en douceur).
        // Avant de monter, la caméra se rapproche du joueur (sinon, levée de 25 m, il devient minuscule) : par crans de
        // `pas`, jusqu'à `reculMin` de sa distance ; elle s'arrête au premier cran où `leveeMax` mètres de levée suffisent.
        // `viseJoueur` : rapprochée, elle vise le joueur lui-même (1.4 : en plein dès 70 % de rapprochement).
        regard: { points: 32, depuis: 0.12, marge: 1.2, tete: 1.5, montee: 14, descente: 2.5, reculMin: 0.3, pas: 0.05, leveeMax: 2.5, viseJoueur: 1.4 } },
    // Les noms des réglages, dans la fenêtre de la caméra posée dans la Maison de Corentin.
    noms: { haut: 'Vue de haut', dos: 'Dans mon dos (un 2ᵉ doigt la fait tourner)' } },
    // Les salles fermées (audit premium 2A, 13/12/2026 ; règles : src/moteur/cadrage-salle.ts). La salle ne flotte plus
    // dans le vide : la caméra s'arrête avant d'en montrer le dehors, un muret ferme le devant (ouvert à la sortie),
    // le sol se prolonge au-delà, et le fond prend la couleur des murs, un peu assombrie.
    // `seuilEcran` : le seuil de la salle (côté caméra) ne descend pas plus bas que cette part de la hauteur de l'écran,
    // depuis le haut (0,84 : juste au-dessus de la barre des menus, la sortie reste visible). `cote` : mètres de dehors
    // permis sur les côtés, au niveau du joueur. `muret` : hauteur du muret de devant (m) ; `palier` : profondeur du sol
    // prolongé devant la salle (m) ; `palierSombre` : de combien ce sol est plus sombre que celui de la salle (0 à 1) ;
    // `fondSombre` : de combien le fond est plus sombre que le haut des murs.
    salle: { seuilEcran: 0.84, cote: 2.5, muret: 0.7, palier: 12, palierSombre: 0.4, fondSombre: 0.45 },
    // Le guidage dans le décor (audit premium 5C, 13/12/2026 ; règles : src/moteur/guidage-monde.ts). Au-dessus de la
    // destination de la mission suivie (ou de l'élément choisi avec « Y aller »), une colonne de lumière dorée ; du joueur
    // vers elle, un chemin de petites traces lumineuses au sol. `couleur` : leur or.
    // `colonne` : `rayon` et `hauteur` (m ; `hauteurSalle` dans une salle, sous le plafond), `force` : son éclat (0 à 1),
    // qui respire de `respire` (part de l'éclat) toutes les `periode` secondes ; `anneau` : le rayon du rond doré à son pied.
    // Sur un personnage, la lumière part de `dessusTete` m au-dessus de sa tête (on le voit toujours) ; l'anneau reste à ses pieds.
    // `traces` : une tous les `pas` mètres, de `depart` m du joueur jusqu'à `arret` m du but, sur `longueur` m au plus ;
    // `fondu` : mètres pour apparaître et s'effacer ; `taille` : leur diamètre (m) ; `force` : leur éclat ; un reflet
    // de `onde` mètres les parcourt vers le but à `vitesse` m/s (éclat entre `base` et 1). Fixe si l'appareil demande
    // de réduire les animations. `contour` (audit vague 4, n° 7) : une trace qui tombe dans un arbre ou un mur s'écarte
    // sur le côté, de `pas` en `pas` mètres, jusqu'à `max` mètres. La colonne (n° 7) : `teinte`, un or plus profond que
    // les traces, peint tel quel (sans l'exposition de l'image ni la brume) : un vrai trait doré en plein jour.
    guidage: { couleur: 0xf7b947,
      colonne: { rayon: 0.6, hauteur: 18, hauteurSalle: 4.6, force: 0.7, respire: 0.3, periode: 3.6, anneau: 1.25, dessusTete: 0.4, teinte: 0xf2a52a },
      traces: { depart: 1.8, pas: 1.4, longueur: 28, arret: 2.4, fondu: 3.5, taille: 0.75, force: 0.85, base: 0.5, onde: 7, vitesse: 2.4, contour: { pas: 0.8, max: 4.8 } } },
    // Le monde en boule (Corentin, 10/12/2026) : seul le dessin est courbé autour du joueur. `rayons` : le rayon de la
    // boule pour chaque forme (0 = plat) ; `defaut` : la forme proposée d'abord ; `pont` : la forme la plus ronde
    // permise sur un pont (une boule très marquée n'y montre que du ciel).
    // `altitude` (Corentin, 10/12/2026 : les points de vue des sommets) : plus le joueur est haut, plus on voit loin.
    // Au-dessus de `des` mètres (plus haut qu'une colline), la boule s'aplatit : son rayon grandit d'une fois sa
    // taille tous les `par` mètres. Sans cela, du haut d'un sommet, toute l'île passerait sous l'horizon.
    // Le style du monde ouvert (Corentin, 10/12/2026 ; règles : src/moteur/camera-suivi.ts ; dessin : src/monde/style.ts).
    // « nouveau » : couleurs chaudes, ombres fines, mer vivante, sols peints, décors modelés et peints. « simple » :
    // les volumes simples d'avant (pour un téléphone qui peine). `exposition` : la clarté de l'image ; `ombresSimple` :
    // la finesse des ombres du style simple (points de côté) ; `maille` : le décor refait est rangé par carrés de tant
    // de mètres ; `peinture` : la force des taches de peinture des sols.
    // En ville (New York), les immeubles et les arbres sont refaits autour du joueur, carré par carré : un carré est
    // construit quand son centre est à moins de `rayon` mètres, rendu aux volumes simples au-delà de `rayon + marge`
    // (le brouillard cache le reste), un carré tous les `cadence` secondes au plus.
    // `fluidite` : la sécurité. Le jeu compte ses images par seconde par fenêtres de `fenetre` secondes ; `patience`
    // fenêtres de suite sous `seuil` : il descend d'un niveau (jamais l'inverse pendant la partie). Chaque niveau :
    // `rayon` de la ville refaite, finesse des `ombres` (0 : plus d'ombres), `pixels` : finesse de l'image (plafond).
    // `attente` : secondes sans compter après l'arrivée dans un lieu (le téléphone prépare le décor).
    // `sols` (audit 2C, 13/12/2026) : le grain peint des sols, dessiné en code (sans image), lu à la place du point
    // dans le monde. Tailles en mètres (la largeur d'un motif), forces en part de la couleur (0.1 = 10 % plus clair
    // ou plus sombre). `herbe` : des coups de pinceau (`coups`, `force`) et des plaques d'herbe sèche, plus jaune, là
    // où les grandes taches de peinture sont claires (`part` : 0 = aucune, 1 = partout ; `jaune` : leur force). `sable` : un grain fin (`grain`,
    // `force`) et les rides laissées par le vent (`rides` : l'écart entre deux rides, `onde` : leur force).
    // `tapis` : le grain du vinyle (`grain`, `force`) et l'usure, des zones un peu passées (`usure`, `passe`).
    style: { defaut: 'nouveau' as 'nouveau' | 'simple', noms: { nouveau: 'Nouveau style (peint)', simple: 'Style simple (téléphone lent)' },
      exposition: 1.5, ombresSimple: 1024, maille: 40, peinture: 1.15, marge: 25, cadence: 0.12,
      sols: { herbe: { coups: 3.2, force: 0.17, part: 0.3, jaune: 0.42 }, sable: { grain: 0.9, force: 0.16, rides: 0.75, onde: 0.07 },
        tapis: { grain: 0.8, force: 0.12, usure: 5, passe: 0.2 } },
      fluidite: { seuil: 40, fenetre: 2, patience: 3, attente: 6,
        niveaux: [{ rayon: 100, ombres: 2048, pixels: 2 }, { rayon: 75, ombres: 1024, pixels: 2 }, { rayon: 55, ombres: 0, pixels: 1.5 }, { rayon: 40, ombres: 0, pixels: 1 }] } },
    globe: { defaut: 'planete' as 'plat' | 'leger' | 'globe' | 'planete', pont: 'leger' as 'plat' | 'leger' | 'globe' | 'planete', rayons: { plat: 0, leger: 320, globe: 110, planete: 42 },
      altitude: { des: 2, par: 4 },
    noms: { plat: 'Monde plat', leger: 'Légèrement bombé', globe: 'Globe', planete: 'Petite planète' } },
    personnage: { hauteur: 3.2,
      // Le modèle 3D du joueur balance bras et jambes en marchant : amplitudes en radians, `cadence` : radians par mètre parcouru.
      marche: { jambes: 0.5, bras: 0.4, cadence: 2.2 } },
    // Les mouvements des personnages à squelette (Corentin, 12/12/2026 ; règles : src/moteur/animations-monde.ts ;
    // fichier : src/monde/animations/gabarit.glb, le même pour tous). À l'arrêt : `attente`. En dessous de `seuilCourse`
    // (mètres par seconde) : la marche, au-dessus : la course. `vitesse` : celle pour laquelle le mouvement a été
    // dessiné (cadence 1) ; la cadence suit la vitesse du personnage sans sortir des bornes `cadence`. `fondu` :
    // secondes pour passer d'un mouvement à l'autre ; `poidsMax` : le poids du fichier, en octets (un test le garde). Un modèle à pièces rigides garde le balancement ci-dessus.
    animations: { attente: 'idle', marche: { clip: 'walk', vitesse: 1.3 }, course: { clip: 'run', vitesse: 2.5 }, seuilCourse: 6.5,
      cadence: [0.7, 1.5] as [number, number], fondu: 0.2, poidsMax: 450_000,
      // Les gestes (12/12/2026). `salut` : le joueur arrive près d'un personnage, il le salue de la main (`duree` secondes),
      // puis plus avant `pause` secondes. `parle` : tant que sa fenêtre est ouverte ou qu'il dit sa phrase. `hoche` : il
      // hoche la tête quand il a fini de parler.
      salut: { clip: 'wave', duree: 3, pause: 30 }, parle: 'talk', hoche: { clip: 'nod', duree: 1.6 } },
    // Les modèles 3D des créateurs (Corentin, 10/12/2026 ; règles : src/moteur/modeles-monde.ts ; fichiers :
    // src/monde/modeles/<nom>.glb, six pièces rigides). `joueur` : le modèle du joueur. `personnages` : identifiant
    // du personnage dans un lieu → son modèle ; un personnage absent de la liste garde sa silhouette provisoire.
    // Les professeurs « incognito » de l'École et Jo au Marché de Noël portent leur modèle habituel en attendant
    // leur tenue. `objets` : un objet du décor → son modèle et sa hauteur (mètres du monde) ; `ouverture` : l'angle
    // de sa porte ouverte (radians). `pasPnj` : la cadence du balancement d'un personnage qui se promène (radians
    // par seconde ; il marche lentement). `poidsMax` : le poids d'un fichier, en octets (un test le garde).
    // Marwan et Johnny (écusson : l'emblème Nemea), Yalouz et Yanis (monogramme « YZ ») sont branchés tels quels :
    // exception décidée par Corentin le 10/12/2026 à la règle « pas de logo de tiers », pour ces quatre fichiers
    // seulement (`ecussonsPartenaires` ; un test refuse tout autre modèle absent de `personnages`).
    // `sansModele` : modèles livrés mais non rangés dans le jeu (aucun aujourd'hui : Micka, refait le 12/12/2026, est
    // rangé pour son skin, sans personnage du monde : `enReserve`).
    modeles: {
      // Personnages 3D Meshy à squelette (Corentin, 11/12/2026), passés par outils/squelette-meshy/ : le joueur porte le
      // Cocoach corrigé (fichier « cocoach », qui sert aussi de référence au traducteur) ; les 24 personnages livrés
      // remplacent les modèles à pièces, sauf ceux qui attendent une décision (aventuriers, lutteur des pièces). Le mannequin neutre à 15 pièces (outils/mannequin-15/) reste rangé pour les essais.
      // Le joueur est l'aventurier ou l'aventurière (Corentin, 12/12/2026), selon son choix du début ; sa tenue suit
      // l'aventure du Hall où il se trouve, toute seule : `tenueParAventure` (SBH Adventure, l'archipel de Saint-Barth :
      // maillot de bain ; USA : sport ; Japan : base), sinon `tenueDefaut` (en attendant une tenue générale).
      // `aventureParCarte` : le lieu de plein air → son aventure ; tout autre lieu est dans `aventureDefaut` (l'archipel).
      // Un skin choisi par le joueur passe avant. `joueur` : le modèle de repli.
      joueur: 'aventurier-beach',
      tenues: {
        base: { lutteur: 'aventurier', lutteuse: 'aventuriere' },
        sport: { lutteur: 'aventurier-sport', lutteuse: 'aventuriere-sport' },
        plage: { lutteur: 'aventurier-beach', lutteuse: 'aventuriere-beach' },
      } as Record<string, { lutteur: string; lutteuse: string }>,
      tenueDefaut: 'base',
      tenueParAventure: { sbh: 'plage', usa: 'sport', jap: 'base' } as Record<string, string>,
      // Le casier « Mes tenues » reprend la main (Corentin, QCM du 17/12/2026, confirmé le 22/12 : « Oui, partout ») : une
      // tenue choisie au casier s'impose partout ; la tenue d'aventure du casier (celle du début, absente d'ici) veut dire
      // « rien choisi » : la tenue suit le monde. Clé : la tenue du casier (REGLES.tenues.liste) ; valeur : une clé de `tenues`.
      tenueDuCasier: { sport: 'sport', beach: 'plage' } as Record<string, string>,
      aventureParCarte: { newyork: 'usa' } as Record<string, string>,
      aventureDefaut: 'sbh',
      personnages: {
        'vestiaire-gardien': 'eric', 'ecole-eric': 'eric-incognito',
        'forge-forgeron': 'tony', 'ecole-tony': 'tony-incognito',
        facteur: 'resul', 'ecole-resul': 'resul-incognito',
        'ecole-david': 'coachdavilutte',
        'boutique-objets': 'jo', 'evenement-jo': 'jo',
        quentin: 'quentin', 'club-malik': 'malik', 'sable-christophe': 'christophe',
        'competition-commentateur': 'commentateur', 'lutteurs-commentateur': 'commentateur',
        'competition-arbitre': 'arbitre-club', 'club-arbitre': 'arbitre-club',
        // Le Coureur de chaque île (Corentin, 12/12/2026) : le « lutteur des pièces » du lot Meshy.
        'coureur-ile': 'coureur', 'coureur-montagne': 'coureur', 'coureur-competition': 'coureur', 'coureur-sociale': 'coureur', 'coureur-sable': 'coureur',
        'rival-montagne': 'rival', 'rival-competition': 'rival', 'rival-sociale': 'rival', 'rival-sable': 'rival', 'rival-evenement': 'rival',
        'fantome-tengiz': 'tengiz', 'fantome-pedro': 'pedro',
        'nations-cocoach': 'cocoach', 'route-cocoach': 'cocoach',
        // Audit premium 3C (13/12/2026) : Cocoach garde son modèle partout (Bunker, New York) et Corentin, dont la fenêtre
        // montre le même visage, aussi.
        'bunker-coco': 'cocoach', 'ny-cocoach': 'cocoach', 'corentin-createur': 'cocoach',
        // Darius, le guide (audit premium 3C) : modèle fabriqué avec Higgsfield (Meshy 7) depuis son illustration.
        'club-darius': 'darius', 'ny-darius-toit': 'darius', // et à New York, au pied de l'ascenseur du toit (le parachute)
        // JARVIS (Corentin, 14/12/2026) : modèle Higgsfield (Meshy 7, squelette automatique) depuis sa pose d'accueil ; la scène
        // le rend en hologramme (`hologramme`). Île principale et Times Square.
        jarvis: 'jarvis',
        // Les forains du stand (Boutique, Île d'événement) et les équipementiers (Île de la Montagne, Île d'événement).
        'boutique-evenement': 'marwan', 'evenement-marwan': 'marwan',
        'boutique-evenement-2': 'johnny', 'evenement-johnny': 'johnny',
        'montagne-yalouz': 'yalouz', 'evenement-yalouz': 'yalouz',
        'montagne-yanis': 'yanis', 'evenement-yanis': 'yanis',
      } as Record<string, string>,
      objets: { 'casier-13': { modele: 'casier-13', hauteur: 2.6, ouverture: 1.9 } } as Record<string, { modele: string; hauteur: number; ouverture: number }>,
      // L'hologramme de JARVIS : sa texture reste visible, un peu transparente (`opacite`), avec une lueur (`lueur`,
      // `intensite`) et un socle lumineux (`socle` : rayon, en mètres).
      hologramme: { opacite: 0.85, lueur: 0x40e0ff, intensite: 0.25, socle: 0.6 },
      pasPnj: 7,
      poidsMax: 150_000,
      poidsMaxSquelette: 300_000, // un modèle à squelette (peau et os), plus détaillé (Corentin, 11/12/2026)
      // Détail selon le rôle (Corentin, 11/12/2026) : les personnages importants gardent toute leur forme (jusqu'à 650 Ko),
      // les autres modèles à squelette sont allégés (300 Ko). Conversion et allègement : outils/squelette-meshy/.
      poidsMaxDetaille: 650_000,
      detailles: ['darius', 'jarvis', 'aventurier', 'aventuriere', 'aventurier-sport', 'aventuriere-sport', 'aventurier-beach', 'aventuriere-beach', 'cocoach', 'malik', 'rival', 'eric', 'tony', 'resul', 'coachdavilutte', 'eric-incognito', 'tony-incognito', 'resul-incognito'] as string[], // le joueur, les coachs (professeurs de l'École), Malik et les rivaux
      // La même personne sous une autre tenue (modèle → modèle de la personne) : mêmes phrases, où qu'elle soit.
      memePersonne: { 'eric-incognito': 'eric', 'tony-incognito': 'tony', 'resul-incognito': 'resul' } as Record<string, string>,
      ecussonsPartenaires: ['marwan', 'johnny', 'yalouz', 'yanis'],
      sansModele: [] as string[],
      enReserve: ['mannequin-bleu', 'mannequin-rouge', 'micka'], // fichiers gardés dans le jeu sans personnage du monde (mannequins d'essai ; Micka : son skin)
    },
    // Les décors 3D de l'archipel (Corentin, 11/12/2026 ; règles : src/moteur/decors-monde.ts ; fichiers :
    // src/monde/modeles/decors/). Un décor qui a son modèle le montre à la place des formes simples ; les modèles sont
    // aux mesures du jeu (pas de mise à l'échelle), leur façade vers la porte. `objets` : l'élément → son modèle.
    // `fins` : tout élément dont l'identifiant finit ainsi. `arbres` : l'essence → son modèle, et la hauteur d'arbre
    // pour laquelle le modèle est dessiné tel quel (un arbre plus grand est agrandi d'autant). `avion` : l'avion du Hall WBC
    // est réduit d'autant (ses ailes tiennent sur la piste). `pont` : le portique à
    // l'entrée d'un pont. `belvedere` : le mât, la table d'orientation et la borne d'un sommet. `navette` : à quelle
    // distance du quai flotte la navette. `zone` : les arbres sont dessinés par zones de tant de mètres.
    // `poidsMax` : octets par fichier. `enAttente` : modèles reçus, pas encore posés dans le jeu (aucun pour l'instant).
    decors3d: {
      objets: {
        club: 'maison-club', lutteur: 'maison-lutteur', boutique: 'boutique', vestiaire: 'vestiaire', forge: 'forge', kiosque: 'kiosque', ecole: 'ecole',
        corentin: 'maison-corentin', port: 'port', quetes: 'tableau-quetes', lettres: 'boite-lettres', 'bunker-rocher': 'bunker-ferme', bunker: 'bunker-ouvert',
        'piste-avion': 'avion',
      } as Record<string, string>,
      fins: { '-lettres': 'boite-lettres', '-navette': 'navette' } as Record<string, string>,
      arbres: { cocotier: { modele: 'cocotier', haut: 4.6 }, palmier: { modele: 'palmier', haut: 3.4 }, cactus: { modele: 'cactus', haut: 2.6 }, tamarin: { modele: 'tamarinier', haut: 4.5 } } as Record<string, { modele: string; haut: number }>,
      balise: 'balise-sentier', pont: 'portique-pont',
      belvedere: { mat: 'belvedere-mat', table: 'belvedere-table', borne: 'belvedere-borne' },
      navette: 2.2, avion: 0.65, zone: 40, poidsMax: 200_000,
      /** Les seuls décors de l'île repris dans une ville (New York) : là-bas, les maisons restent des immeubles. */
      enVille: ['boite-lettres', 'tableau-quetes'] as readonly string[],
      /** Le rocher des îles de roche : `large` = la largeur du modèle, pour le mettre à la taille de chaque rocher. */
      rocher: { modele: 'rocher', large: 2 },
      /** Les éléments de la piste (un seul fichier, quatre pièces) : la cabane « Hall WBC » (`cabane` = sa taille), la manche
       *  à air, un balisage tous les `pasBalise` mètres de chaque côté, `barrieres` tronçons de barrière en début de piste. */
      piste: { modele: 'piste-elements', cabane: 0.8, pasBalise: 4, barrieres: 2, manche: 0.45 }, // `manche` : où est la manche à air le long de la piste (0 = début, 1 = bout)
      /** Les détails du sol (src/moteur/sol-monde.ts) : pour chaque sorte, son fichier et ses pièces (une par variante). */
      sol: {
        herbe: { modele: 'herbes', pieces: ['Tuft1', 'Tuft2', 'Tuft3'] }, fleur: { modele: 'fleurs', pieces: ['Flowers1', 'Flowers2', 'Flowers3'] },
        coquillage: { modele: 'coquillages', pieces: ['Shell1', 'Shell2', 'Shell3', 'Starfish'] }, palme: { modele: 'palme-tombee', pieces: ['Frond1', 'Frond2'] },
        coco: { modele: 'palme-tombee', pieces: ['Coconut'] }, galet: { modele: 'galets', pieces: ['Pebbles1', 'Pebbles2'] }, bois: { modele: 'galets', pieces: ['Driftwood'] },
        // `bord` et `terre` (le bord des chemins) gardent leur forme simple : le modèle reçu (bordure-chemin) était raide, non retenu.
        buisson: { modele: 'buissons', pieces: ['Bush1', 'Bush2', 'Bush3'] },
      } as Record<string, { modele: string; pieces: string[] }>,
      enAttente: [] as string[],
    },
    // L'action de lutte du joueur dans le monde (Corentin, 10/12/2026 ; règles : src/moteur/action-monde.ts).
    // Près d'un personnage qui a un modèle 3D, un bouton lance l'action du joueur (aujourd'hui une seule : la double
    // jambe). L'animation est une suite de poses clés, jouées en pantin : aucune pièce ne plie, chaque pièce tourne
    // autour de son attache. `distance` : à moins de tant de mètres du personnage, le bouton apparaît.
    // `pieces` : les noms génériques des pièces d'un pantin (un modèle à 15 pièces en ajoutera : avant-bras, tibias…).
    // Les longueurs des poses sont en « tailles » (1 = la hauteur d'un personnage), pour ne pas dépendre du modèle.
    // Une pose : `t` (secondes depuis le début) ; `ecart` : la distance entre les pieds des deux lutteurs (null :
    // celle qu'ils avaient au départ) ; `recul` : le recul du défenseur ; puis pour l'attaquant et le défenseur :
    //   `haut`   : montée du corps (négatif : il s'abaisse) ;
    //   `penche` : inclinaison du corps entier autour des pieds, en radians (positif : vers l'avant ; -1,57 : couché sur le dos) ;
    //   `pieces` : l'angle de chaque pièce par rapport au corps, en radians (positif : vers l'avant). Pièce absente : 0.
    // `phases` : le nom de chaque moment et l'instant où il finit (le dernier donne la durée totale), et la position de
    // chacun à ce moment-là (une position de `releve.positions`) : celle d'où il se relève si l'action s'arrête là.
    // L'action finit au sol : le relevé (plus bas, `releve`) prend la suite.
    // `cadrage` : pendant l'action, la vue se décale du joueur vers le personnage (1 = jusqu'à lui), puis un peu
    // derrière lui (`derriere`, en tailles), là où il tombe.
    // `repliqueMs` : combien de temps la phrase d'un personnage reste affichée au-dessus de lui.
    // La suite de l'action (Corentin, 10/12/2026 ; règles : src/moteur/suite-action.ts). Le personnage dit sa phrase
    // PENDANT qu'il se relève (au moment où il commence à rouler), puis, une fois debout :
    //   - le personnage PROPOSE un combat et il est disponible : sa phrase reste au moins `suite.phraseMs` à l'écran,
    //     puis son combat se lance par le même chemin que son dialogue (sa fenêtre, avec ses choix ; un seul choix :
    //     lancé tout de suite, `suite.choixDirects`). `suite.avecMonLutteur` : les combats qui partent tout de suite
    //     avec « Mon lutteur », sans la fenêtre de choix « mon lutteur / mon équipe » (Malik), si le joueur a créé
    //     son lutteur ; sinon la fenêtre reste. Seulement si le joueur est resté à moins de `suite.portee` mètres.
    //   - sinon (pas de combat, ou combat pas disponible) : il FAIT SEMBLANT de vouloir lutter (`semblant`).
    // `combats.genres` : par sorte de combat, ses phrases d'avant combat et, par raison de refus, la phrase qui dit
    // pourquoi il ne combat pas ; `combats.phrases` : les phrases d'avant combat propres à un personnage ;
    // `combats.refusDefaut` : la phrase d'un refus sans phrase à lui.
    // `semblant` : la garde pour rire. `duree` (secondes), `entree` et `sortie` (le temps de lever et de baisser les
    // bras), `sauts` (nombre de sautillements), `hauteur` (du sautillement, en tailles), `fentes` (changements de
    // jambe avant). `phrases` : par modèle (la personne, où qu'elle soit), ses phrases, dans l'ordre ; `defaut` : pour
    // un personnage sans phrase à lui. Ensuite `encore` fois la variante « encore toi ? » (`encoreToi`), puis il est
    // lassé (`lasse`) : une phrase courte, sans la pose. Le compte repart quand le joueur change de lieu.
    action: {
      distance: 3.4,
      choisie: 'double-jambe',
      // Ce que le bouton d'action propose près d'un personnage (Corentin, 10/12/2026) : les gestes d'ambiance, dans cet ordre.
      // La double jambe reste réservée aux scènes de combat.
      proposees: ['arrache-tete', 'hanche', 'bras-volee'] as string[],
      pieces: ['tete', 'brasGauche', 'brasDroit', 'jambeGauche', 'jambeDroite',
        // en plus, sur un modèle à 15 pièces (sans effet sur un modèle à six pièces) :
        'buste', 'avantBrasGauche', 'avantBrasDroit', 'tibiaGauche', 'tibiaDroit', 'mainGauche', 'mainDroite', 'piedGauche', 'piedDroit',
        // écarter un bras ou une jambe sur le côté (positif : loin du corps), sur tous les modèles :
        'ecarteBrasGauche', 'ecarteBrasDroit', 'ecarteJambeGauche', 'ecarteJambeDroite'],
      cadrage: { vers: 1, derriere: 0.25 },
      // Corps solides (Corentin, 11/12/2026) : pendant une action marquée `solide`, les deux lutteurs ne se traversent
      // plus (src/moteur/corps-solides.ts). Chaque pièce est un boudin (deux bouts et un rayon), mesuré sur le gabarit à
      // 15 pièces et compté en tailles (1 = la hauteur du personnage, 1,70 dans le gabarit).
      // `tolerance` : l'enfoncement accepté (un contact appuyé) ; `tours` : essais pour écarter les corps ;
      // `pasBras` : les pas d'angle essayés pour dégager un bras ; `fidelite` : ce que coûte un bras éloigné de sa pose.
      solide: {
        tolerance: 0.012, tours: 24, pasBras: [0.6, 0.3, 0.15, 0.07], fidelite: 0.01,
        // Rien ne saute d'une image à l'autre : le déplacement glisse à `vitesse` (tailles par seconde) au plus, un bras qui se
        // dégage tourne à `vitesseBras` (radians par seconde) au plus. `portee` : au-delà (tailles), deux lutteurs ne se touchent pas.
        vitesse: 2.4, vitesseBras: 12, portee: 1.6,
        dessus: 0.7, couche: 0.9, auSol: 0.12, // `auSol` : couché plus bas que ça (tailles), le défenseur est par terre ; `couche` : penché de plus que ça (radians), l'attaquant est couché sur l'autre et peut être soulevé ; `dessus` : à partir de quand l'un est « sur » l'autre (part verticale du contact) : au-dessous, on se repousse à plat
        ecarteBras: [-0.2, 1.7], // jusqu'où l'épaule s'ouvre sur le côté quand un bras se dégage (radians)
        pivots: { bassin: 0.559, taille: 0.588, cou: 0.871, epaule: { x: 0.126, y: 0.835 }, coude: 0.165, poignet: 0.147, hanche: { x: 0.053, y: 0.529 }, genou: 0.247, cheville: 0.235 },
        rayons: { bassin: 0.06, buste: 0.07, epaules: 0.036, tete: 0.058, bras: 0.03, avantBras: 0.025, cuisse: 0.044, tibia: 0.032, pied: 0.027 },
        longueurs: { bassin: 0.04, buste: 0.19, tete: 0.035, main: 0.04, pied: 0.07 },
      },
      repliqueMs: 3500,
      suite: { phraseMs: 1500, portee: 7, choixDirects: ['malik', 'gardien', 'rivalMonde', 'toto', 'coureur', 'ileLutteurs', 'avis'] as string[], avecMonLutteur: ['malik', 'gardien', 'rivalMonde', 'toto', 'coureur', 'ileLutteurs', 'avis'] as string[] }, // tous (Corentin, 11/12/2026)
      combats: {
        genres: {
          malik: { phrases: ['Ah, tu veux jouer à ça ? Sur le tapis, Coach !', 'Bien tenté ! Maintenant, à mon tour.'],
            refus: { fini: 'Je suis rincé pour aujourd’hui, Coach… Bon, juste pour rire, alors !' } },
          gardien: { phrases: ['On ne passe pas comme ça. En garde, Coach !'],
            refus: { battu: 'Tu es déjà passé, Coach. Celle-là, c’est pour le plaisir !', pasSonTour: 'Chacun son tour, Coach : bats d’abord celui de devant !' } },
          rival: { phrases: ['Tu oses ? Très bien : réglons ça tout de suite !'], refus: {} },
          toto: { phrases: ['Hé ! Tu vas voir, sur le tapis !'], refus: { pasEncore: 'Hé, doucement ! Retrouve d’abord ce que j’ai perdu.' } },
          coureur: { phrases: ['Tu m’as eu ! D’accord, on lutte !'], refus: {} },
          ile: { phrases: ['Bien vu, Coach : c’est moi aujourd’hui. En garde !'],
            refus: { battu: 'Tu m’as déjà battu cette semaine ! Bon, pour rire, alors.', pasAujourdhui: 'Pas mon jour, Coach ! Mais regarde ma garde…',
              dejaJoue: 'Tu as eu ton combat du jour. Reviens demain !', rattrapageFini: 'Tes rattrapages sont joués. À lundi, Coach !' } },
          avis: { phrases: ['Tu m’as trouvé… Alors on règle ça au tapis !'], refus: { dejaJoue: 'Un combat par jour, Coach. Reviens demain !' } },
        } as Record<string, { phrases: string[]; refus: Record<string, string> }>,
        phrases: {
          'fantome-tengiz': ['Tu attaques un gardien ? En garde, Coach !'],
          'fantome-pedro': ['Olá ! Tu veux aller au sol ? Allons-y !'],
          'route-cocoach': ['Belle entrée ! Montre-moi le reste, Coach.'],
        } as Record<string, string[]>,
        refusDefaut: 'Pas de combat maintenant, Coach. Mais un petit échauffement, je ne dis pas non !',
      },
      semblant: {
        duree: 2.4, entree: 0.25, sortie: 0.3, sauts: 6, hauteur: 0.035, fentes: 3, encore: 2,
        phrases: {
          eric: ['Hé ! Je viens de laver le sol ! Allez, en garde, Coach… doucement, hein.', 'Tu veux lutter ? Attends, je pose mon balai… Voilà. Viens !', 'Garde haute, pieds légers… et on ne salit rien !'],
          tony: ['Avec ces bras-là, tu es sûr de toi ? Allez, viens !', 'Attention, Coach : je tape sur l’enclume toute la journée !', 'En garde ! … Tu me rends mon marteau, après ?'],
          resul: ['Hé, ma sacoche ! Tu veux lutter ? Je finis ma tournée après !', 'En garde, Coach ! Le facteur sonne toujours deux fois.', 'Attention : courrier recommandé… dans les jambes !'],
          coachdavilutte: ['Un combo ? Regarde : gauche, droite… et j’ai oublié la suite !', 'Tu veux un cours particulier ? En garde, Coach !'],
          jo: ['Hé, pas dans le magasin ! … Bon, juste un échange, alors.', 'Attention, Coach : j’ai tous les buffs sous le comptoir !'],
          quentin: ['On attaque le champion de la place ? Allez, viens voir !', 'Pas mal ! À mon tour… Je plaisante. Quoique.', 'En garde, Coach ! Devant tout le village, en plus.'],
          christophe: ['La visite guidée commence par… une garde ! Viens, Coach.', 'Sur le sable, on tombe en douceur. Allez, en garde !'],
          commentateur: ['Oh ! Le Coach attaque le commentateur ! Du jamais vu, mesdames et messieurs !', 'En garde… et je commente en même temps, attention !'],
          'arbitre-club': ['Attention, Coach : c’est moi qui siffle, ici ! Allez, en garde.', 'Passivité de ma part ? Jamais. Viens voir !'],
          cocoach: ['Belle entrée aux jambes ! Garde le dos droit… et viens voir !', 'Tu attaques ton coach ? Je note. En garde !'],
          marwan: ['Approchez, approchez ! Un tour de lutte gratuit, Coach !', 'Hé ! On ne bouscule pas le forain… ou alors on assume !'],
          johnny: ['Fidèle au poste… et en garde ! Viens voir, Coach.', 'Hé, pas devant le stand ! Bon, allez, une seule.'],
          yalouz: ['Tu testes la solidité de la tenue ? Elle tient. À moi !', 'En garde, Coach ! C’est du solide, tu vas voir.'],
          yanis: ['Doucement, Coach, c’est tout neuf ! Allez, en garde.', 'Un bon équipement, c’est déjà un point de gagné… Viens voir !'],
          jarvis: ['Analyse terminée : tes prises passent à travers un hologramme, Coach.', 'Une demande de combat ? Je transmets à l’équipe… Réponse : non.', 'Calcul en cours… 0 % de chances de me faire tomber. En garde !'],
          darius: ['Doucement, Coach ! J’ai encore de beaux restes… En garde !', 'Une prise sur Darius ? Montre-moi ce que tu as appris !', 'Pas de cadeau au dojo, Coach. Allez, en garde !'],
        } as Record<string, string[]>,
        defaut: ['Hé ! Tu veux lutter ? Attention, je me défends !', 'Oh ! En garde, Coach… enfin, je crois que c’est comme ça.'] as string[],
        encoreToi: ['Encore toi ? Bon… en garde, une dernière fois !', 'Encore ? Tu ne te fatigues jamais, Coach !'] as string[],
        lasse: ['Stop, Coach, je n’en peux plus ! On reprend plus tard.', 'Pouce ! Va plutôt essayer ça sur le tapis.'] as string[],
      },
      actions: {
        'double-jambe': {
          nom: 'Double jambe', solide: true,
          phases: [{ id: 'approche', fin: 0.45, attaquant: 'debout', defenseur: 'debout' }, { id: 'plongeon', fin: 0.85, attaquant: 'genou-pied', defenseur: 'debout' },
            { id: 'renversement', fin: 1.46, attaquant: 'en-travers', defenseur: 'dessous' }, { id: 'sol', fin: 1.65, attaquant: 'en-travers', defenseur: 'dessous' }],
          poses: [
            { t: 0, ecart: null, recul: 0, attaquant: { haut: 0, penche: 0, pieces: {} }, defenseur: { haut: 0, penche: 0, pieces: {} } },
            // Les plans décrits par Corentin (11/12/2026, outils/plans-action/donnees.py et ses corrections du même jour),
            // réglés sur le pantin à 15 pièces : 0.45 garde basse ; 0.66 l'impact (pied avant entre ses pieds, tête à côté
            // de la hanche, une main sur chaque jambe par l'extérieur, ses mains à lui sur les épaules) ; 0.85 jambe avant à
            // 90°, jambe arrière qui traîne ; 1.0 la jambe avant continue de pousser et pose le genou (pied et genou au sol
            // entre ses jambes), la jambe arrière vient se poser sur le côté de l'adversaire, en appui, à peine fléchie ;
            // 1.21 la bascule ; 1.46 il se jette sur lui en tournant ; 1.65 poitrine contre poitrine, les deux corps en
            // croix, celui du dessous le retient.
            // Rappel : `penche` fait tourner tout le corps autour des pieds ; l'angle d'un bras ou d'une jambe se compte
            // depuis le tronc. `cote` : décalé sur le côté ; `ecarte…` : bras ou jambe écarté. Outil : outils/plans-action/croquis.ts.
            { t: 0.45, ecart: 1.25, recul: 0, attaquant: { haut: 0.04, penche: 0.7, pieces: { tete: -0.6, buste: 0.2, brasGauche: 1.2, avantBrasGauche: 0.8, brasDroit: 1.2, avantBrasDroit: 0.8, jambeGauche: 1.45, tibiaGauche: 1, piedGauche: 0.25, jambeDroite: 0.6, tibiaDroit: 0.71, piedDroit: 0.81 } },
              defenseur: { haut: -0.04, penche: 0.2, pieces: { tete: -0.15, buste: 0.2, brasGauche: 1.3, avantBrasGauche: 0.4, brasDroit: 1.3, avantBrasDroit: 0.4, jambeGauche: 0.65, tibiaGauche: 0.65, piedGauche: 0.2, ecarteJambeGauche: 0.12, jambeDroite: 0.05, tibiaDroit: 0.32, piedDroit: 0.47, ecarteJambeDroite: 0.12 } } },
            { t: 0.66, ecart: 1.05, recul: 0, attaquant: { haut: 0.04, penche: 0.9, cote: 0.1, pieces: { tete: -0.7, buste: 0.15, brasGauche: 2.05, avantBrasGauche: 0.2, ecarteBrasGauche: -0.1, brasDroit: 2.05, avantBrasDroit: 0.2, ecarteBrasDroit: 0.45, jambeGauche: 2.05, tibiaGauche: 1.1, piedGauche: -0.05, jambeDroite: 0.4, tibiaDroit: 0.54, piedDroit: 1.04 } },
              defenseur: { haut: -0.03, penche: 0.25, pieces: { tete: -0.1, buste: 0.3, brasGauche: 0.95, avantBrasGauche: 0.9, brasDroit: 0.95, avantBrasDroit: 0.9, jambeGauche: 0.7, tibiaGauche: 0.65, piedGauche: 0.2, ecarteJambeGauche: 0.12, jambeDroite: 0.1, tibiaDroit: 0.32, piedDroit: 0.47, ecarteJambeDroite: 0.12 } } },
            { t: 0.85, ecart: 0.88, recul: 0, attaquant: { haut: -0.14, penche: 0.6, cote: 0.1, pieces: { tete: -0.6, buste: 0.1, brasGauche: 1.6, avantBrasGauche: 0.5, ecarteBrasGauche: -0.1, brasDroit: 1.6, avantBrasDroit: 0.5, ecarteBrasDroit: 0.45, jambeGauche: 2.05, tibiaGauche: 1.55, piedGauche: 0.1, jambeDroite: -0.35, tibiaDroit: 0.09, piedDroit: 1.04 } },
              defenseur: { haut: -0.02, penche: 0.3, pieces: { tete: 0.1, buste: 0.3, brasGauche: 0.8, avantBrasGauche: 0.3, brasDroit: 0.8, avantBrasDroit: 0.3, jambeGauche: 0.75, tibiaGauche: 0.65, piedGauche: 0.2, ecarteJambeGauche: 0.12, jambeDroite: 0.15, tibiaDroit: 0.32, piedDroit: 0.47, ecarteJambeDroite: 0.12 } } },
            { t: 1, ecart: 0.82, recul: 0.05, attaquant: { haut: -0.13, penche: 0.55, cote: 0.1, pieces: { tete: -0.5, buste: 0.25, brasGauche: 1.7, avantBrasGauche: 0.45, ecarteBrasGauche: -0.1, brasDroit: 1.7, avantBrasDroit: 0.45, ecarteBrasDroit: 0.45, jambeGauche: 0.9, tibiaGauche: 1.8, piedGauche: -1.2, jambeDroite: 1.55, tibiaDroit: 0.4, piedDroit: -0.6, ecarteJambeDroite: 0.57 } },
              defenseur: { haut: -0.01, penche: 0.35, pieces: { tete: 0.1, buste: 0.2, brasGauche: 1.05, avantBrasGauche: 0.5, brasDroit: 0.75, avantBrasDroit: 1, jambeGauche: 0.75, tibiaGauche: 0.4, piedGauche: 0, ecarteJambeGauche: 0.12, jambeDroite: 0.45, tibiaDroit: 0.49, piedDroit: 0.39, ecarteJambeDroite: 0.12 } } },
            { t: 1.21, ecart: 0.47, recul: 0.15, attaquant: { haut: 0.09, penche: 1, cote: 0.1, pieces: { tete: -0.6, buste: 0.2, brasGauche: 2.3, avantBrasGauche: 0.5, brasDroit: 2.3, avantBrasDroit: 0.5, jambeGauche: 1.2, tibiaGauche: 1.5, piedGauche: -1.2, jambeDroite: 2.1, tibiaDroit: 1.3, piedDroit: 0.2 } },
              defenseur: { haut: -0.03, penche: -0.55, pieces: { tete: 0.3, brasGauche: 0.95, avantBrasGauche: 0.3, brasDroit: 1.45, avantBrasDroit: 0.3, jambeGauche: 0.75, tibiaGauche: 0.4, piedGauche: -0.9, jambeDroite: 0.55, tibiaDroit: 0.4, piedDroit: -0.7 } } },
            { t: 1.46, ecart: -0.25, recul: 0.2, attaquant: { haut: 0.13, penche: 1.25, tourne: 0.9, cote: -0.35, pieces: { tete: -0.4, brasGauche: 2.65, avantBrasGauche: 0.2, ecarteBrasGauche: 0.4, brasDroit: 2.65, avantBrasDroit: 0.2, ecarteBrasDroit: 0.4, jambeGauche: 0.25, tibiaGauche: 0.2, piedGauche: -1.2, jambeDroite: 0.25, tibiaDroit: 0.2, piedDroit: -1.2 } },
              defenseur: { haut: 0.07, penche: -1.5708, pieces: { tete: 0.3, brasGauche: 2, brasDroit: 2.2, avantBrasGauche: 0.5, avantBrasDroit: 0.5, jambeGauche: 0.85, jambeDroite: 0.6, tibiaGauche: 0.9, tibiaDroit: 0.9 } } },
            { t: 1.65, ecart: -0.72, recul: 0.2, attaquant: { haut: 0.05, penche: 1.5, tourne: 1.5708, cote: -0.72, pieces: { tete: -0.3, brasGauche: 2.6, avantBrasGauche: 0.3, ecarteBrasGauche: 0.6, brasDroit: 2.6, avantBrasDroit: 0.3, ecarteBrasDroit: 0.6, jambeGauche: 0, tibiaGauche: 0, piedGauche: -1.2, jambeDroite: 0, tibiaDroit: 0, piedDroit: -1.2 } },
              defenseur: { haut: 0.07, penche: -1.5708, pieces: { tete: 0.2, brasGauche: 1.5, brasDroit: 1.5, avantBrasGauche: 1.3, avantBrasDroit: 1.3, ecarteBrasGauche: 0.2, ecarteBrasDroit: 0.2, jambeGauche: 0.5, jambeDroite: 0.4, tibiaGauche: 0.8, tibiaDroit: 0.7 } } },
          ],
        },
        // Les gestes d'ambiance (Corentin, 10/12/2026) : de petites actions face à un personnage, hors combat (ni points, ni
        // vainqueur), réglées d'après deux vidéos modèles. La suite ne change pas : sa phrase, puis son combat s'il en propose un.
        // `tourne` : l'attaquant pivote sur lui-même (radians ; π = dos à l'autre). Un `penche` au-delà d'un demi-tour est
        // une roulade ou un passage par-dessus : 3π/2 = sur le dos, après un tour en avant.
        // Arraché de tête : tête contre tête, il tire vers le bas en reculant, l'autre plie mains au sol, roule en avant,
        // finit sur le dos ; l'attaquant se redresse, poing levé. Hanché : prise tête et bras, il pivote et entre la hanche,
        // charge, l'autre passe par-dessus jambes en l'air, lui finit un genou au sol. Bras à la volée : garde mains hautes,
        // un bras sous l'aisselle, il enroule, pivote, charge, puis même fin.
        'arrache-tete': {
          nom: 'Arraché de tête', ambiance: true, solide: true,
          phases: [{id: 'prise', fin: 0.4, attaquant: 'debout', defenseur: 'debout'}, {id: 'tire', fin: 0.95, attaquant: 'debout', defenseur: 'debout'}, {id: 'roulade', fin: 1.5, attaquant: 'debout', defenseur: 'dos'}, {id: 'fin', fin: 1.9, attaquant: 'debout', defenseur: 'dos'}],
          poses: [
            {t: 0, ecart: null, recul: 0, attaquant: {haut: 0, penche: 0, pieces: {}}, defenseur: {haut: 0, penche: 0, pieces: {}}},
            {t: 0.4, ecart: 0.55, recul: 0, attaquant: {haut: -0.03, penche: 0.45, pieces: {tete: -0.3, brasGauche: 1.9, brasDroit: 1.9, jambeGauche: 0.85, jambeDroite: 0.1}}, defenseur: {haut: -0.03, penche: 0.45, pieces: {tete: -0.3, brasGauche: 1.9, brasDroit: 1.9, jambeGauche: 0.85, jambeDroite: 0.1}}},
            {t: 0.7, ecart: 0.984, recul: 0.184, attaquant: {haut: -0.04, penche: 0.55, pieces: {tete: -0.2, brasGauche: 1.3, brasDroit: 1.3, jambeGauche: 0.2, jambeDroite: 1.0}}, defenseur: {haut: 0.161, penche: 1.0, pieces: {tete: 0.2, brasGauche: 1.7, brasDroit: 1.7, jambeGauche: 1.25, jambeDroite: 0.85}}},
            {t: 0.95, ecart: 1.122, recul: 0.172, attaquant: {haut: -0.02, penche: 0.35, pieces: {tete: 0.2, brasGauche: 0.9, brasDroit: 0.9, jambeGauche: 0.1, jambeDroite: 0.6}}, defenseur: {haut: 0.526, penche: 1.75, pieces: {tete: 0.5, brasGauche: 2.1, brasDroit: 2.1, jambeGauche: 1.75, jambeDroite: 1.6}}},
            // L'attaquant s'efface d'un pas sur le côté au lieu de reculer (Corentin, 11/12/2026 : il reculait de plus de 2 m) :
            // le défenseur roule le long de lui et finit sur le dos à ses pieds, l'attaquant tourné vers lui.
            {t: 1.2, ecart: 0.3, recul: -0.526, attaquant: {haut: 0, penche: 0.15, cote: 0.26, tourne: -0.5, pieces: {tete: 0.3, brasGauche: 0.5, brasDroit: 0.5, jambeGauche: 0.15, jambeDroite: 0.15}}, defenseur: {haut: 0.894, penche: 3.3, pieces: {tete: 0.6, brasGauche: 2.6, brasDroit: 2.6, jambeGauche: 0.7, jambeDroite: 0.4}}},
            {t: 1.5, ecart: -0.55, recul: -1.03, attaquant: {haut: 0, penche: 0.05, cote: 0.34, tourne: -1.2, pieces: {tete: 0.2, brasGauche: 0.3, brasDroit: 1.2}}, defenseur: {haut: 0.08, penche: 4.712, pieces: {tete: 0.2, brasGauche: 1.6, brasDroit: 1.9, jambeGauche: 0.5, jambeDroite: 0.35}}},
            {t: 1.9, ecart: -0.55, recul: -1.03, attaquant: {haut: 0, penche: 0, cote: 0.34, tourne: -1.2, pieces: {tete: -0.2, brasGauche: 0.4, brasDroit: 3.0}}, defenseur: {haut: 0.08, penche: 4.712, pieces: {tete: 0.2, brasGauche: 1.6, brasDroit: 1.9, jambeGauche: 0.5, jambeDroite: 0.35}}},
          ],
        },
        'hanche': {
          nom: 'Hanché', ambiance: true, solide: true,
          phases: [{id: 'prise', fin: 0.4, attaquant: 'debout', defenseur: 'debout'}, {id: 'entree', fin: 0.9, attaquant: 'debout', defenseur: 'debout'}, {id: 'projection', fin: 1.4, attaquant: 'genou-pied', defenseur: 'dos'}, {id: 'fin', fin: 1.8, attaquant: 'genou-pied', defenseur: 'dos'}],
          poses: [
            {t: 0, ecart: null, recul: 0, attaquant: {haut: 0, penche: 0, pieces: {}}, defenseur: {haut: 0, penche: 0, pieces: {}}},
            {t: 0.4, ecart: 0.55, recul: 0, attaquant: {haut: -0.03, penche: 0.45, pieces: {tete: -0.3, brasGauche: 1.9, brasDroit: 1.9, jambeGauche: 0.85, jambeDroite: 0.1}}, defenseur: {haut: -0.03, penche: 0.45, pieces: {tete: -0.3, brasGauche: 1.9, brasDroit: 1.9, jambeGauche: 0.85, jambeDroite: 0.1}}},
            {t: 0.65, ecart: 0.34, recul: 0, attaquant: {haut: -0.05, penche: 0.3, pieces: {tete: -0.1, brasGauche: 2.2, brasDroit: 1.9, jambeGauche: 0.7, jambeDroite: 0.0}, tourne: 1.728}, defenseur: {haut: -0.02, penche: 0.5, pieces: {tete: 0.1, brasGauche: 1.7, brasDroit: 1.9, jambeGauche: 0.7, jambeDroite: 0.3}}},
            {t: 0.9, ecart: 0.276, recul: 0.076, attaquant: {haut: -0.1, penche: 0.75, pieces: {tete: 0.2, brasGauche: 2.5, brasDroit: 2.3, jambeGauche: 1.2, jambeDroite: 0.3}, tourne: 3.142}, defenseur: {haut: 0.322, penche: 0.9, pieces: {tete: 0.3, brasGauche: 1.4, brasDroit: 2.2, jambeGauche: 0.5, jambeDroite: 0.7}}},
            {t: 1.12, ecart: -0.215, recul: -0.435, attaquant: {haut: -0.16, penche: 1.05, pieces: {tete: 0.3, brasGauche: 2.2, brasDroit: 1.9, jambeGauche: 1.5, jambeDroite: 0.6}, tourne: 3.142}, defenseur: {haut: 1.186, penche: 2.9, pieces: {tete: 0.4, brasGauche: 2.4, brasDroit: 2.4, jambeGauche: 0.8, jambeDroite: 0.3}}},
            {t: 1.4, ecart: -1.13, recul: -1.43, attaquant: {haut: -0.3, penche: 0.4, pieces: {tete: 0.35, brasGauche: 1.3, brasDroit: 1.0, jambeGauche: 1.75, jambeDroite: -0.75}, tourne: 3.142}, defenseur: {haut: 0.08, penche: 4.712, pieces: {tete: 0.2, brasGauche: 1.6, brasDroit: 1.9, jambeGauche: 0.5, jambeDroite: 0.35}}},
            {t: 1.8, ecart: -1.13, recul: -1.43, attaquant: {haut: -0.3, penche: 0.3, pieces: {tete: 0.3, brasGauche: 0.9, brasDroit: 0.6, jambeGauche: 1.65, jambeDroite: -0.85}, tourne: 3.142}, defenseur: {haut: 0.08, penche: 4.712, pieces: {tete: 0.2, brasGauche: 1.6, brasDroit: 1.9, jambeGauche: 0.5, jambeDroite: 0.35}}},
          ],
        },
        'bras-volee': {
          nom: 'Bras à la volée', ambiance: true, solide: true,
          phases: [{id: 'prise', fin: 0.35, attaquant: 'debout', defenseur: 'debout'}, {id: 'entree', fin: 0.9, attaquant: 'debout', defenseur: 'debout'}, {id: 'projection', fin: 1.4, attaquant: 'genou-pied', defenseur: 'dos'}, {id: 'fin', fin: 1.8, attaquant: 'genou-pied', defenseur: 'dos'}],
          poses: [
            {t: 0, ecart: null, recul: 0, attaquant: {haut: 0, penche: 0, pieces: {}}, defenseur: {haut: 0, penche: 0, pieces: {}}},
            {t: 0.35, ecart: 0.75, recul: 0, attaquant: {haut: -0.02, penche: 0.2, pieces: {tete: -0.1, brasGauche: 2.3, brasDroit: 2.3, jambeGauche: 0.55, jambeDroite: -0.1}}, defenseur: {haut: -0.02, penche: 0.2, pieces: {brasGauche: 2.2, brasDroit: 2.2, jambeGauche: 0.5, jambeDroite: -0.05}}},
            {t: 0.55, ecart: 0.45, recul: 0, attaquant: {haut: -0.08, penche: 0.4, pieces: {tete: -0.2, brasGauche: 1.2, brasDroit: 2.5, jambeGauche: 1.0, jambeDroite: 0.0}, tourne: 0.471}, defenseur: {haut: -0.02, penche: 0.3, pieces: {tete: 0.1, brasGauche: 2.3, brasDroit: 1.6, jambeGauche: 0.55, jambeDroite: 0.1}}},
            {t: 0.72, ecart: 0.3, recul: -0.0, attaquant: {haut: -0.12, penche: 0.45, pieces: {tete: 0.0, brasGauche: 2.6, brasDroit: 2.6, jambeGauche: 1.0, jambeDroite: 0.1}, tourne: 1.885}, defenseur: {haut: 0.0, penche: 0.6, pieces: {tete: 0.3, brasGauche: 2.0, brasDroit: 1.2, jambeGauche: 0.75, jambeDroite: 0.45}}},
            {t: 0.9, ecart: 0.276, recul: 0.076, attaquant: {haut: -0.1, penche: 0.75, pieces: {tete: 0.2, brasGauche: 2.5, brasDroit: 2.3, jambeGauche: 1.2, jambeDroite: 0.3}, tourne: 3.142}, defenseur: {haut: 0.322, penche: 0.9, pieces: {tete: 0.3, brasGauche: 1.4, brasDroit: 2.2, jambeGauche: 0.5, jambeDroite: 0.7}}},
            {t: 1.12, ecart: -0.215, recul: -0.435, attaquant: {haut: -0.16, penche: 1.05, pieces: {tete: 0.3, brasGauche: 2.2, brasDroit: 1.9, jambeGauche: 1.5, jambeDroite: 0.6}, tourne: 3.142}, defenseur: {haut: 1.186, penche: 2.9, pieces: {tete: 0.4, brasGauche: 2.4, brasDroit: 2.4, jambeGauche: 0.8, jambeDroite: 0.3}}},
            {t: 1.4, ecart: -1.13, recul: -1.43, attaquant: {haut: -0.3, penche: 0.4, pieces: {tete: 0.35, brasGauche: 1.3, brasDroit: 1.0, jambeGauche: 1.75, jambeDroite: -0.75}, tourne: 3.142}, defenseur: {haut: 0.08, penche: 4.712, pieces: {tete: 0.2, brasGauche: 1.6, brasDroit: 1.9, jambeGauche: 0.5, jambeDroite: 0.35}}},
            {t: 1.8, ecart: -1.13, recul: -1.43, attaquant: {haut: -0.3, penche: 0.3, pieces: {tete: 0.3, brasGauche: 0.9, brasDroit: 0.6, jambeGauche: 1.65, jambeDroite: -0.85}, tourne: 3.142}, defenseur: {haut: 0.08, penche: 4.712, pieces: {tete: 0.2, brasGauche: 1.6, brasDroit: 1.9, jambeGauche: 0.5, jambeDroite: 0.35}}},
          ],
        },
      } as Record<string, { nom: string; ambiance?: boolean; solide?: boolean; phases: { id: string; fin: number; attaquant: string; defenseur: string }[]; poses: { t: number; ecart: number | null; recul: number; attaquant: { haut: number; penche: number; tourne?: number; cote?: number; pieces: Record<string, number> }; defenseur: { haut: number; penche: number; tourne?: number; cote?: number; pieces: Record<string, number> } }[] }>,
    },
    // Se relever après une action de lutte (Corentin, 10/12/2026 ; règles : src/moteur/releve.ts ; les angles des poses :
    // src/monde/poses-releve.ts). UNE chaîne de poses, la même pour tous : `chaine`, du dos jusqu'à debout. Chaque
    // position de fin (`positions`) dit où elle entre dans la chaîne (`rejoint`), après ses temps à elle (`avant`).
    //   - sur le dos : il roule sur le côté, à plat ventre, à quatre pattes, à genoux, un genou et un pied, debout ;
    //   - sur l'adversaire : il s'appuie sur lui pour déplier ses jambes (`appui`), redresse le haut du corps
    //     (`redresse`), debout. Sans adversaire sous lui (`sansAdversaire`), il se relève comme à plat ventre.
    // `temps` : la durée de chaque temps, en secondes (le temps qu'il faut pour y arriver). `appuis` : les temps où
    // il pèse sur l'adversaire : celui du dessous ne bouge pas avant leur fin. `pivot` : le temps où celui qui était
    // sur le dos passe face au sol (il se relève donc dos à l'autre, puis se retourne en revenant).
    // `retour` : une fois debout, le PERSONNAGE revient à sa place en marchant (`vitesse` en mètres par seconde, jamais
    // moins de `min` seconde ; `jambes` : le balancement des jambes, `pas` : le nombre de pas). Le JOUEUR, lui, reste
    // là où il s'est relevé (Corentin, 10/12/2026) : il ne fait que le pas qu'il faut pour ne pas rester debout sur
    // la place du personnage, dans un mur ou dans un meuble (`placeDebout`, src/moteur/releve.ts).
    // Temps raccourcis le 10/12/2026 (avant : 0,45 à 0,6 s par temps, retour à 2,2 m/s ; les grands gestes, rouler et
    // se redresser à genoux, gardent 0,35 à 0,4 s pour ne pas devenir saccadés) : le joueur reprend la main
    // 3,0 s après le bouton (avant 4,2 s), tout est fini à 4,6 s (avant 6,4 s).
    // `enchainements` : les actions suivies d'un enchaînement au sol : l'attaquant ne se relève pas, il garde son
    // animation de base (aucune aujourd'hui).
    // `gabarit` : les proportions d'un pantin, en tailles (hauteur de la hanche et de l'épaule, longueur de la jambe et
    // du bras, demi-largeurs, et l'épaisseur de chaque partie) : elles servent à poser le corps sur le sol à chaque
    // instant, sans qu'un pied ou une main passe dessous.
    releve: {
      chaine: ['dos', 'cote', 'ventre', 'quatre-pattes', 'genoux', 'genou-pied', 'debout'] as string[],
      positions: {
        dos: { avant: [], rejoint: 'dos' },
        cote: { avant: [], rejoint: 'cote' },
        ventre: { avant: [], rejoint: 'ventre' },
        'quatre-pattes': { avant: [], rejoint: 'quatre-pattes' },
        genoux: { avant: [], rejoint: 'genoux' },
        'genou-pied': { avant: [], rejoint: 'genou-pied' },
        debout: { avant: [], rejoint: 'debout' },
        assis: { avant: ['assis'], rejoint: 'genou-pied' },
        'sur-adversaire': { avant: ['sur-adversaire', 'appui', 'redresse'], rejoint: 'debout', sansAdversaire: 'ventre' },
        // Fin de la double jambe (Corentin, 11/12/2026) : l'attaquant est couché en travers de l'autre, poitrine contre
        // poitrine. Celui du dessous se relève d'abord, en s'appuyant sur lui (il s'assoit, puis un genou, puis debout) ;
        // l'attaquant roule sur le ventre, revient à quatre pattes et se relève ensuite.
        'en-travers': { avant: ['en-travers'], rejoint: 'ventre' },
        dessous: { avant: ['dessous', 'assis'], rejoint: 'genou-pied' },
      } as Record<string, { avant: string[]; rejoint: string; sansAdversaire?: string }>,
      temps: { dos: 0.4, cote: 0.35, ventre: 0.35, 'quatre-pattes': 0.25, genoux: 0.4, 'genou-pied': 0.35, debout: 0.25, assis: 0.45, 'sur-adversaire': 0.1, appui: 0.4, redresse: 0.35, 'en-travers': 0.1, dessous: 0.1 } as Record<string, number>,
      appuis: ['sur-adversaire', 'appui'] as string[],
      // Les positions d'où celui du dessous se relève le premier, en s'appuyant sur l'autre, qui roule alors sur le ventre.
      dessousDabord: ['dessous'] as string[],
      pivot: 'cote' as string,
      retour: { id: 'retour', vitesse: 4, min: 0.25, jambes: 0.45, pas: 2 },
      enchainements: [] as string[],
      gabarit: { hanche: 0.53, epaule: 0.78, jambe: 0.49, bras: 0.37, demiHanche: 0.05, demiEpaule: 0.13,
        epaisseur: { pied: 0.04, main: 0.03, hanche: 0.09, epaule: 0.09, tete: 0.07 } },
    },
    // Le personnage du joueur (Corentin, 09/12/2026) : choisi au début de l'aventure, « Lutteur » ou « Lutteuse »
    // (l'aventurier ou l'aventurière). Il peut le changer dans son profil. D'autres tenues viendront plus tard.
    // Les personnages se promènent (Corentin, 09/12/2026 ; règles : src/moteur/pnj.ts). Distances en mètres, vitesse
    // en mètres par seconde, `pause` : secondes d'arrêt entre deux marches (au moins, au plus). Zones : `dehors` et
    // `dedans` (disque autour du point d'apparition), `ile` (rivaux de l'Île des Lutteurs), `tapis` (par personnage),
    // pont : toute la largeur moins `margePont` de chaque côté, `profondeurPont` d'avant en arrière.
    // `fixes` : ceux qui ne bougent pas (JARVIS, sur son socle).
    // `tour` : le personnage d'événement, qui court en faisant le tour de l'île. `rayon` : son cercle (en `points`
    // étapes) ; `circuits` : un tracé à la main pour une île trop construite (x, z). `reposTous` / `demiTourTous` :
    // en moyenne, toutes les combien de secondes il se repose (`repos` secondes) ou change de sens.
    // `souffle` : dans une salle, un personnage respire (sa taille change de `ampli`, toutes les `periode` secondes) et se
    // balance un peu (`penche`, en radians) : la salle a l'air vivante (Corentin, 10/12/2026).
    souffle: { ampli: 0.018, periode: 3.4, penche: 0.022 },
    // Les silhouettes (audit premium 3A, 13/12/2026 ; règles : src/moteur/silhouettes.ts) : un personnage sans modèle
    // 3D n'est plus un « bonhomme provisoire » (capsule et boule) mais une silhouette humaine, le modèle de
    // l'aventurier (`homme`) ou de l'aventurière (`femme` : les personnages de `femmes`), lu une seule fois et partagé.
    // Ses habits prennent la couleur de son rôle (`couleurs`), sa peau et ses cheveux ne changent pas. `roles` : qui a
    // quel rôle (un nom qui finit par « - » vaut pour tous ceux qui commencent ainsi) ; les autres : `defaut`.
    // Les hologrammes (JARVIS, les gardiens fantômes des ponts) restent des hologrammes. Une silhouette ne sert pas de
    // partenaire aux actions de lutte (comme le bonhomme d'avant).
    // `teinte` : comment on repère la peau et les cheveux dans l'image du modèle. Teinte en degrés (0 = rouge), clarté
    // et saturation de 0 à 1. Gardés tels quels : le très sombre (clarté < `sombre`), la peau et le beige (teinte
    // ≤ `teinteMax`, saturation entre `satMin` et `satMax`, clarté ≥ `clarteMin`), les cheveux et le cuir foncé
    // (teinte ≤ `teinteMax`, clarté < `cheveux`, saturation < `satCheveux`). Le reste prend la couleur du rôle,
    // assombrie selon sa clarté d'origine : couleur × (`base` + `gain` × clarté), pour garder plis et ombres.
    silhouettes: { homme: 'aventurier', femme: 'aventuriere', defaut: 'habitant',
      femmes: ['maman-coco', 'ny-etudiante', 'ny-ouvreuse', 'ny-joggeuse', 'grace-whitman', 'lena-santoro', 'tour-accueil', 'metro-controleuse'] as string[],
      roles: {
        lutteur: ['club-lutteur-', 'tour-lutteur-', 'lutteurs-fantome-'],
        champion: ['tyrell-banks', 'grace-whitman', 'jake-morrow', 'lena-santoro', 'victor-stern', 'tour-champion'],
        coach: ['club-darius', 'ny-darius-toit', 'tour-coach', 'bunker-coco', 'ny-cocoach'],
        rival: ['ny-rival'],
        marchand: ['boutique-', 'ny-vendeur'],
        service: ['tour-accueil', 'metro-controleuse', 'ny-ouvreuse', 'ny-pilote', 'ny-taxi'],
        famille: ['papa-', 'maman-coco', 'toto-'],
        createur: ['corentin-createur'],
        mystere: ['avis-'],
        defi: ['defi'],
      } as Record<string, string[]>,
      couleurs: { lutteur: 0xc0392b, champion: 0xe8b64c, coach: 0x1f4fa8, rival: 0x4a2275, marchand: 0x7a5cc9, service: 0x1f8a8a,
        famille: 0x3f9b5a, habitant: 0x7d8ba3, createur: 0x113772, mystere: 0x2a2540, defi: 0xe07b39 } as Record<string, number>,
      teinte: { sombre: 0.16, teinteMax: 55, satMin: 0.1, satMax: 0.62, clarteMin: 0.45, cheveux: 0.36, satCheveux: 0.75, base: 0.5, gain: 0.85 },
      // `marge` : la boule qui sert à ne pas dessiner une silhouette hors de l'écran est agrandie d'autant (elle bouge).
      marge: 1.5 },
    pnj: { vitesse: 1.1, pause: [2, 6], dehors: 2, dedans: 1, ile: 4, tapis: { 'club-malik': 1.8 }, margePont: 0.7, profondeurPont: 0.3, fixes: ['jarvis'],
      tour: { vitesse: 4.5, rayon: 22, points: 32, repos: [2, 5], reposTous: 14, demiTourTous: 25,
        circuits: {
          // L'Île principale : le tour calculé le long de la côte (circuitTerrain), corrigé à la main au Port, qu'il
          // contourne par le nord (la rade est prise par les bateaux).
          ile: [[-60.3, -21.3], [-57.6, -20.2], [-44.4, -14.9], [-42.0, -16.4], [-38.2, -17.7], [-33.5, -15.5], [-30.0, -13.2], [-26.2, -8.2], [-13.6, -1.5], [-10.5, -2.4], [-6.8, -3.8], [-3.4, -5.2], [0.9, -8.6], [5.4, -14.9],
            [10.1, -16.2], [15.6, -19.6], [20.9, -22.0], [27.0, -24.5], [33.2, -26.8], [39.3, -29.2], [42.6, -29.0], [47.5, -25.3], [51.9, -21.1], [55.5, -16.2], [58.5, -10.9], [59.7, -4.9], [59.6, 0.6], [56.2, 6.0],
            [53.1, 10.9], [47.7, 13.0], [41.7, 15.5], [35.8, 17.9], [30.2, 20.1], [26.7, 20.2], [22.0, 16.6], [12.8, 13.4], [9.3, 15.8], [4.9, 19.0], [1.0, 20.1], [-4.2, 17.5], [-9.0, 15.8], [-12.9, 18.6],
            [-20.7, 26.8], [-24.5, 25.3], [-26.2, 19.0], [-29.8, 14.4], [-30.0, 8.9], [-30.9, 4.8], [-36.8, -2.4], [-42.0, -3.9], [-47.4, -2.4], [-51.6, -7.2], [-55.7, -12.0], [-58.3, -17.4]],
          // L'Île Compétition : le tour calculé, corrigé à la main : il ne s'engage pas sur la presqu'île (trop étroite)
          // et passe entre le Village de la Saison et la côte.
          competition: [[-9.9, -57.4], [-5.2, -58.8], [0.2, -59.7], [5.1, -60.2], [9.4, -56.8], [13.4, -53.7], [14.2, -48.9], [15.5, -43.2], [18.5, -37.3], [20.7, -32.2], [21.3, -27], [20.4, -21.9], [20.9, -17.4], [21.5, -12.5], [21.9, -7.6], [23.4, -3.2], [24.9, 1.5], [26.7, 6.4], [27.3, 11.1], [26.4, 16.2], [25.7, 21.6], [24.5, 26.5], [21.9, 31.3], [19.5, 36.3], [17, 41.4], [14.1, 46.2], [11.2, 51.2], [6.9, 47.4], [2.8, 43.3], [-1.2, 39.5], [-5.7, 36.3], [-10.5, 33.9], [-11.9, 32.2], [-10.8, 26.7], [-10.4, 24.6], [-6.4, 22.6], [2.5, 14.7], [3.6, 10.5], [4.9, 4.8], [2.8, -1.4], [-3, -2], [-9, -2], [-14.1, -5.4], [-16.2, -11.2], [-15.6, -13.6], [-17.5, -18.1], [-19.4, -23.5], [-21, -28.8], [-21.1, -33.5], [-20.2, -39], [-19.4, -44.4], [-16.8, -48.6], [-14.1, -53.2]],
          // L'Île Sociale : le tour calculé ; au nord, il passe sur le plateau, derrière la falaise (elle ferme la côte).
          sociale: [[21.1, -27.2], [24.2, -24.6], [27.2, -22.2], [28.8, -18.8], [30.5, -15.1], [32, -11.7], [33.6, -8.1], [33.8, -4.3], [33.8, -0.4], [33.8, 3.4], [33.8, 7.4], [32.4, 10.9], [30.8, 14.4], [29.1, 18], [27.6, 21.5], [24.6, 23.9], [21.5, 26.1], [18.3, 28.3], [15.1, 30.6], [11.4, 31.7], [7.6, 32.2], [3.8, 33], [0, 33.6], [-3.8, 33], [-7.6, 32.2], [-11.4, 31.7], [-15.1, 30.6], [-18.3, 28.3], [-21.5, 26.1], [-24.6, 23.9], [-27.6, 21.5], [-29.1, 18], [-30.8, 14.4], [-32.4, 10.9], [-33.8, 7.4], [-33.8, 3.4], [-33.8, -0.4], [-33.8, -4.3], [-33.6, -8.1], [-32, -11.7], [-30.5, -15.1], [-28.8, -18.8], [-27.2, -22.2], [-24.2, -24.6], [-21.1, -27.2], [-15, -28.2], [-7.5, -28.2], [0, -28.2], [7.5, -28.2], [15, -28.2]], } as Record<string, number[][]> } },
    // Fenêtres d'interaction (hors dialogues) au thème de l'élément (Corentin, 09/12/2026 ; règle : themeFenetre,
    // src/moteur/monde.ts). Les objets prennent leur matière (panneau en bois, lettre par avion, ticket de bateau,
    // coffre, casier en métal) ; les bâtiments une enseigne à leur couleur. `icones` : l'icône du jeu
    // (public/ui/icones) qui remplace l'image du haut ; rien : pas d'icône.
    fenetres: {
      enseigneDefaut: '#17407f',
      enseignes: {
        club: '#17396f', lutteur: '#a8683a', boutique: '#c8303f', vestiaire: '#2f7fd0', forge: '#3a3f4a', kiosque: '#d98a1e', port: '#7a5a3a', ecole: '#2f6b4a',
        'competition-tournois': '#c8102e', 'competition-championnat': '#17396f', 'competition-classement': '#b9872a', 'competition-saison': '#2f8f58',
        'sociale-amis': '#2f7fd0', 'sociale-chat': '#d98a1e', 'sociale-createurs': '#7a5cc9', 'forge-enclume': '#3a3f4a',
        'piste-hall': '#0d6f78', // la borne « Hall WBC » de la piste (src/moteur/hall.ts)
      } as Record<string, string>,
      icones: {
        // Les icônes « monde-… » viennent de la planche du lot monde-icones (outils/importer_icones_monde.py).
        bois: 'monde-panneau', lettre: 'monde-lettres', ticket: 'monde-navette', coffre: 'malle-pieces', casier: 'monde-casier',
        club: 'club', boutique: 'boutique', forge: 'monde-enclume', 'forge-enclume': 'monde-enclume', vestiaire: 'monde-casier', kiosque: 'pass', ecole: 'monde-ecole', lutteur: 'personnage-rouge', quetes: 'quetes',
        port: 'monde-carte', 'pont-village': 'monde-pont', 'pont-vers-village': 'monde-pont', 'pont-vers-arrivee': 'monde-pont', sortie: '',
        'pont-montagne': 'monde-pont', 'pont-nations': 'monde-pont', 'pont-competition': 'monde-pont', 'pont-sociale': 'monde-pont', 'pont-sable': 'monde-pont',
        'competition-pont': 'monde-pont', 'sociale-pont': 'monde-pont', 'sable-pont': 'monde-pont',
        'competition-tournois': 'tournois', 'competition-championnat': 'podium-or', 'competition-classement': 'classement', 'competition-saison': 'saison',
        'sociale-amis': 'combat-amis', 'sociale-chat': 'chat', 'sociale-createurs': 'createur', 'club-bureau': 'stats', 'club-tableau': 'equipe', 'club-tapis': 'equipe',
        'moi-bureau': 'stats', 'moi-tiroir': 'reglages', 'moi-miroir': 'monde-miroir', 'moi-journal': 'monde-journal', 'moi-carnet': 'monde-carnet', 'moi-photo': 'monde-photo',
        'vestiaire-tenues': 'monde-tenue', 'casier-13': 'cadenas', 'piste-hall': 'monde-navette',
      } as Record<string, string>,
    },
    avatars: ['lutteur', 'lutteuse'],
    // Dialogues en bulles (Corentin, 09/12/2026) : la bulle prend la couleur du personnage qui parle. Deux styles :
    // « sombre » (par défaut : la couleur du personnage, foncée) et « vif » (dégradé), au choix dans le profil.
    // Pour chaque personnage : [couleur principale, couleur claire, couleur du liseré et du nom].
    bulles: {
      styles: ['sombre', 'vif'], defaut: 'sombre',
      couleurs: {
        resul: ['#1f4fb0', '#4f8df0', '#ffd23f'], tony: ['#8a4a1c', '#e08a2e', '#ffd08a'], eric: ['#1c6a70', '#3fb3b0', '#f3ead2'],
        jo: ['#a12a3a', '#e8607a', '#ffe1a8'], quentin: ['#24408f', '#5b7fe0', '#ffd23f'], malik: ['#a3232b', '#e0504a', '#ffd9a0'],
        coachdavilutte: ['#2a3a7a', '#6a7fd0', '#ff9c8a'], christophe: ['#b8571a', '#f08a3c', '#ffe0a0'], tengiz: ['#1f6f9c', '#4fb4e0', '#e8f4ff'],
        pedro: ['#4a7a1f', '#9ccf4a', '#fff3b0'], cocoach: ['#7a2230', '#d0506a', '#ffd98a'], marwan: ['#1f6b4a', '#4fbf8a', '#ffe9a8'],
        johnny: ['#9a2a2a', '#e06a5a', '#ffe9a8'], darius: ['#3a3f6a', '#7a84c8', '#e8b64c'], bakary: ['#1f7a52', '#4fc98a', '#ffd23f'], jasur: ['#1a6aa8', '#4fb0e8', '#e8f6ff'], almaz: ['#a32a2a', '#e8604a', '#ffd23f'],
        'arbitre-club': ['#20242c', '#565e6e', '#f2a33a'], rival: ['#3b1a5e', '#7a45b5', '#e8b64c'], commentateur: ['#8f1f2a', '#d8454f', '#ffd24a'],
        yalouz: ['#1d3f8f', '#4f86e0', '#ffd24a'], yanis: ['#14506b', '#3fa3c9', '#ffd24a'], aventurier: ['#b3262b', '#ef5a4c', '#ffe08a'], aventuriere: ['#c2611a', '#f59a3c', '#ffe6a8'], voisine: ['#8c1f3f', '#d0486f', '#ffd9a0'],
        kian: ['#2a7a3a', '#5fc070', '#ffffff'], levan: ['#8a1f2a', '#d8505a', '#ffffff'],
      },
      defaut3: ['#0e2a5a', '#2f62c0', '#e8b64c'],
      joueur: { lutteur: ['#b3262b', '#ef5a4c', '#ffe08a'], lutteuse: ['#c2611a', '#f59a3c', '#ffe6a8'] },
      joueurVif: ['#1f9d57', '#58d67a', '#ffffff'],
    },
    // Portraits de dialogue (Corentin, 09/12/2026) : l'expression d'un personnage suit les mots de sa phrase. On lit
    // la liste de haut en bas : la première expression dont un mot est dans la phrase gagne ; aucun mot : « neutre ».
    // Les mots s'écrivent en minuscules, avec l'apostrophe droite ('). `repli` : l'expression montrée à la place tant
    // que la deuxième planche du personnage (les six expressions ajoutées) n'est pas dans le jeu.
    humeurs: [
      { humeur: 'rire', repli: null, mots: ['ha ha', 'haha', 'hé hé', 'je plaisante', 'pour rire', 'trop drôle'] },
      { humeur: 'fatigue', repli: 'decu', mots: ['rincé', 'épuisé', 'fatigué', 'à bout de souffle', 'je n\'en peux plus'] },
      { humeur: 'encourage', repli: 'neutre', mots: ['ce n\'est pas ça', 'ça arrive', 'repart de zéro', 'fais d\'abord', 'il te reste', 'courage', 'ne lâche', 'tu y es presque', 'la prochaine fois'] },
      { humeur: 'defi', repli: null, mots: ['halte', 'stop, coach', 'personne ne traverse', 'personne n\'a encore', 'montre-moi', 'prouve-le', 'en garde', 'ne me déçois pas', 'me battre', 'c\'est moi qui combats', 'affrontement', 'se mérite', 'on se respecte sur le tapis', 'avant de te laisser passer', 'monte sur le tapis'] },
      { humeur: 'fier', repli: 'content', mots: ['bravo', 'bien joué', 'bien vu', 'tu l\'as fait', 'tu l\'as mérité', 'réussi', 'exact', 'bonne réponse', 'félicit', 'tu avances', 'chapeau'] },
      { humeur: 'malicieux', repli: 'rire', mots: ['chut !', 'incognito', 'connais pas', 'secret', 'mystère', 'œuf', 'cadenas', 'devine', 'à toi de trouver', 'entre nous', 'le plus gentil'] },
      { humeur: 'decu', repli: null, mots: ['a gagné cette fois', 'dommage', 'désolé', 'est fermé', 'est vide', 'rien à prendre', 'plus rien', 'pas aujourd\'hui', 'aucune navette', 'pas encore de navette', 'sont joués', 'tu as eu ton combat'] },
      { humeur: 'surpris', repli: null, mots: ['te voilà', 'te revoilà', 'c\'est toi le nouveau', 'un nouveau visage', 'tu as passé', 'oh !', 'quoi ?', 'déjà ?', 'incroyable', 'ça alors'] },
      { humeur: 'content', repli: null, mots: ['bienvenue', 'cadeau', 'colis', 'tiens,', 'tiens :', 'tiens !', 'j\'ai quelque chose pour toi', 'voici', 'merci', 'est ouvert', 'profites-en', 'booster', 'ravi', 'content de te voir', 'arrive bientôt'] },
      { humeur: 'pensif', repli: 'neutre', mots: ['quel point', 'veux-tu', 'où t\'emmène', 'qui affrontera', 'tout de suite ?', 'voyons', 'hmm', 'laisse-moi réfléchir'] },
      { humeur: 'explique', repli: 'neutre', mots: ['la règle', 'règlement', 'astuce', 'conseil', 'tu es ici', 'la navette relie', 'du lundi au vendredi', 'chaque lundi', 'chaque jour', 'chaque victoire', 'inscriptions', 'édition limitée', 'aujourd\'hui :', 'se dispute', 'ça marche comme ça', 'retiens'] },
    ],
    // Le décor qui arrête le joueur (Corentin, 09/12/2026) : arbres, rochers, sommet. `rayon*` : le rond infranchissable
    // autour de chacun (le tronc et le bas du feuillage, pas toute la ramure). `passage` : la hauteur libre sous le
    // linteau d'une entrée de pont, au-dessus de la tête des personnages.
    decor: { rayonArbre: 0.9, rayonSommet: 9.5, passage: 1.3 },
    // Relief des îles (Corentin, 09/12/2026 ; règles : src/moteur/relief.ts). `colline` : la hauteur d'une colline,
    // où l'on marche ; `sommet` : celle d'un sommet (sauf hauteur propre, `haut`, src/monde/terrains.ts) ;
    // `coeurSommet` : la part du sommet où l'on ne passe pas hors de son sentier (0,75 = on peut monter sur le bas
    // de ses pentes). `platColline` : la part plate du dessus d'une
    // colline. `sommetLarge` : la demi-largeur à partir de laquelle un sommet atteint toute sa hauteur. `retraitCircuit`, `pointsCircuit` : le tour de l'île du personnage d'événement.
    relief: { colline: 1.8, sommet: 9, sommetLarge: 6, coeurSommet: 0.75, platColline: 0.35, retraitCircuit: 3.5, pointsCircuit: 56,
      // Les sentiers des sommets (Corentin, 10/12/2026 ; règles : src/moteur/relief.ts). Chaque sommet se gravit par
      // un sentier (deux quand sa plus petite demi-largeur atteint `deuxDes` mètres) ; hors du sentier, son cœur
      // reste infranchissable. `largeur` : le couloir où l'on marche, autour du sentier (m) ; `plateforme` : le rayon
      // du replat du haut, où l'on tient debout (m), sans dépasser `partPlateforme` de la plus petite demi-largeur
      // du sommet (un petit rocher garde une pente) ; `pied` : où commence le sentier (1 = le bord du sommet) ;
      // `virage` : de combien il tourne autour du sommet en montant (degrés) ; `pas` : l'écart entre deux points du
      // tracé (m) ; `ruban` : la largeur du sentier dessiné (m) ; `balise` : le poteau planté au pied, à cet écart
      // du sentier (m), et son rond infranchissable (`rayonBalise`).
      sentier: { deuxDes: 10, largeur: 2.6, plateforme: 2.6, partPlateforme: 0.32, pied: 1.1, virage: 110, pas: 1, ruban: 1.5, balise: 1.9, rayonBalise: 0.2 },
      // Les arbres des Caraïbes (decorDuLieu) : un essai tous les `pasArbres` mètres ; cocotiers au bord de l'eau,
      // cactus sur les pentes des sommets, palmiers et tamariniers ailleurs. Rien à moins de `libreArbres` d'une
      // maison, d'une porte ou du tour de l'île, ni à moins de `libreChemin` d'un chemin pavé.
      pasArbres: 3.4, libreArbres: 2.3, libreChemin: 2, entreArbres: 3.2,
      // Les cocotiers de la plage : à `dehors` mètres après le bord de la terre, un tous les `pas` mètres (un sur
      // `trou` manque), aucun à moins de `libre` mètres d'un élément (pont, quai…). Le joueur passe entre eux.
      cocotiersPlage: { dehors: 1.3, pas: 6.5, trou: 4, libre: 4.5 },
      // Le décor fourni (Corentin, 11/12/2026), île par île (ici l'Île principale d'abord). `pas`, `entre` : un semis
      // d'arbres plus serré (à la place de pasArbres, entreArbres ; `entre` laisse toujours passer le joueur : deux troncs et lui). `vue` : devant chaque bâtiment, côté porte et côté
      // caméra (le sud), rien de haut sur `profondeur` mètres, sur la largeur du bâtiment plus `marge` de chaque côté :
      // un bâtiment n'est jamais caché par un arbre. `rocherTous` : un arbre du semis sur tant devient un rocher ;
      // `rocherVue` : dans la vue dégagée, une place sur tant reçoit un petit rocher bas (`petit`, son rayon).
      // `rochersMer` : des rochers dans l'eau, à `dehors` mètres après le bord de la terre (après le sable), un tous les
      // `pas` mètres (un sur `trou` manque), aucun à moins de `libre` mètres d'un élément (pont, quai, navette).
      // Les mêmes réglages sur toutes les îles en relief (validé par Corentin sur l'Île principale, 11/12/2026).
      fourni: Object.fromEntries(['ile', 'competition', 'sociale', 'sable', 'lutteurs', 'montagne', 'evenement'].map((id) => [id, { pas: 2.2, entre: 2.8, vue: { marge: 1.6, profondeur: 7 }, rocherTous: 6, rocherVue: 3, petit: 0.5,
        rochersMer: { dehors: 5.2, pas: 3.6, trou: 4, libre: 9 },
        // Les buissons (les seuls détails du sol qu'on contourne) : un essai tous les `pas` mètres, de rayon `rayon`.
        buissons: { pas: 3.4, rayon: 0.5 } }])) as Record<string, { pas: number; entre: number; vue: { marge: number; profondeur: number }; rocherTous: number; rocherVue: number; petit: number; rochersMer: { dehors: number; pas: number; trou: number; libre: number }; buissons: { pas: number; rayon: number } }>,
      // Les détails du sol (Corentin, 11/12/2026 ; src/moteur/sol-monde.ts), île par île : on marche dessus, ils ne
      // gênent jamais. `herbe` : une touffe tous les `pas` mètres sur l'herbe (une place sur `trou` reste nue), une sur
      // `fleur` est une fleur ; rien à moins de `libre` d'un chemin. `bord` : le long des chemins, tous les `pas`
      // mètres de chaque côté, à `ecart` du milieu : de l'herbe rase qui déborde, des galets, une plaque de terre (pour
      // fondre le chemin dans l'herbe). `fondu` : la bande de couleur intermédiaire dessinée sous chaque chemin (m de
      // plus de chaque côté). `plage` : coquillages, galets et bois flotté sur le sable, tous les `pas` mètres, entre
      // `pres` et `loin` mètres après le bord de la terre. `palme` : une palme tombée au pied d'un palmier sur `tous`,
      // à `ecart` mètres du tronc. `zone` : les détails sont dessinés par zones de tant de mètres.
      // Plus de petites choses dehors (audit 2C, 13/12/2026) : des places nues de l'herbe, une sur `caillou` reçoit de
      // petits cailloux, une sur `pousse` une petite plante basse (quatre feuilles). Herbe et plage plus serrées.
      // Les mêmes réglages sur toutes les îles en relief ; sur l'Île du Sable (du sable partout), peu d'herbe et pas de fleurs.
      sol: Object.fromEntries(['ile', 'competition', 'sociale', 'sable', 'lutteurs', 'montagne', 'evenement'].map((id) => [id, { ...{ herbe: { pas: 1.5, trou: 3, fleur: 7, libre: 1.25, caillou: 3, pousse: 2 }, bord: { pas: 1.5, ecart: 1.05 }, fondu: 0.45,
        plage: { pas: 1.8, pres: 0.5, loin: 2.3 }, palme: { tous: 2, ecart: 1.5 }, zone: 60 }, ...(id === 'sable' ? { herbe: { pas: 3.4, trou: 2, fleur: 9999, libre: 1.25, caillou: 2, pousse: 9999 } } : {}) }])) as Record<string, { herbe: { pas: number; trou: number; fleur: number; libre: number; caillou: number; pousse: number }; bord: { pas: number; ecart: number }; fondu: number; plage: { pas: number; pres: number; loin: number }; palme: { tous: number; ecart: number }; zone: number }>,
      // La plage (Corentin, 10/12/2026) : on marche sur tout le sable et on met les pieds dans l'eau. `largeur` : le
      // sable après le bord de la terre (m) ; `eau` : jusqu'où on avance dans l'eau (m) ; `descente` : la hauteur du
      // sol au-dessus de la mer (le sable descend d'autant) ; `fond` : la profondeur au bout (jusqu'aux chevilles).
      plage: { largeur: 2.6, eau: 0.5, descente: 0.88, fond: 0.15 },
      // Les angles arrondis (Corentin, 10/12/2026) : les côtes et les chemins sont des courbes. `passes` : le nombre
      // de fois où l'on coupe les coins ; `part` : la part de chaque côté qu'on coupe à chaque bout.
      arrondi: { passes: 3, part: 0.25 },
      // Le dessus des couches de sol (l'herbe, la bande de sable) est découpé en triangles d'au plus `mailleSol` mètres
      // de côté (audit vague 4 ; src/moteur/maillage.ts) : de trop grands triangles s'enfonçaient avec le monde en boule
      // et la mer se voyait à travers l'herbe. Plus petit : plus juste, mais plus de triangles à dessiner. 0 : pas de découpage.
      mailleSol: 3.5 },
    // Le ciel (Corentin, 10/12/2026), src/moteur/ciel.ts. `dureeJourHeures` : une journée du jeu dure 4 h réelles.
    // `latitude` : celle des Caraïbes (Saint-Barthélemy), pour le vrai trajet du soleil selon la date.
    // `creneaux` (heures du jeu) : le matin commence `aube` avant le lever et dure `matin` après ; le soir commence
    // `soir` avant le coucher et dure `crepuscule` après. `penombre` : le jour s'éteint entre +6° et −6° de hauteur
    // du soleil. `dore` : la lumière est dorée sous 2°, plus du tout au-dessus de 22°. `hauteurMin` : les ombres ne
    // s'allongent plus sous 14°. `lune` : la force de la lune par rapport au soleil.
    // L'heure dorée (audit 1C, 13/12/2026) : `dore` passe de [2, 22] à [2, 28] : la lumière chaude dure un peu plus
    // longtemps le matin et le soir (de l'aube à 9 h environ, de 15 h 30 au coucher, heures du jeu).
    ciel: { dureeJourHeures: 4, latitude: 17.9, creneaux: { aube: 0.5, matin: 2.5, soir: 2.5, crepuscule: 0.5 }, penombre: 6, dore: [2, 28], hauteurMin: 14, lune: 0.3,
      // L'heure dorée (Corentin, audit premium 1C du 13/12/2026 ; dessin : src/monde/scene.ts reglerCiel, règles :
      // src/moteur/heure-doree.ts). Les teintes sont relevées de mémoire sur des vues de Saint-Barthélemy (pas de photo
      // dans le dépôt) :
      //  - le soir, côté Gustavia et Shell Beach (face à l'ouest) : horizon or-orangé saturé (#ffb35c, #ff9a4a près du
      //    soleil), nuages saumon-rose (#f4a3a8), le haut du ciel reste d'un bleu pervenche profond (#4a62a8), la mer
      //    vire au bleu-vert sombre pailleté d'or, les mornes de broussaille sèche prennent un vert olive doré, les
      //    toits rouges (#b8432f) s'allument ;
      //  - le matin, côté Saline et Lorient (face à l'est) : plus pâle et plus doux, horizon or pâle (#ffe0b0) teinté de
      //    rose, haut du ciel bleu lilas (#7d8fc9), nuages pêche (#ffd6c2), lumière plus jaune (#ffc785) que celle du
      //    soir (#ff9a52, plus orange) ;
      //  - en plein jour : lagon turquoise (#3fc1c9), large bleu profond (#0b5f8a), sable crème (#efe3c8), et au loin
      //    une brume laiteuse légère (la brume sèche des Antilles), plus marquée aux heures dorées.
      // `matin`, `soir` : la couleur du fond et de la brume (`ciel`), de la lumière du soleil (`astre`), de la lumière
      // du ciel venue d'en haut (`haut`) et du sol (`bas`), au soleil le plus doré (avant, les deux : ciel 0xf2b48a,
      // astre 0xff9650, haut 0xffd2ae, bas 0x5a4a3a). `dome` : la lumière du ciel gagne cette force au soleil le plus doré
      // (avant : elle perdait 0,15 ; le soleil bas éclaire peu le sol, l'heure dorée était sombre au lieu d'être chaude) ;
      // `soleil` : le soleil gagne cette part de sa force (avant : il perdait 0,25).
      heureDoree: { dome: 0.45, soleil: 0.2,
        matin: { ciel: 0xf7d2b0, astre: 0xffb866, haut: 0xffd9ab, bas: 0x5f5a40 },
        soir: { ciel: 0xf3a873, astre: 0xff8a3d, haut: 0xffb478, bas: 0x664630 },
        // La brume au loin : elle commence `proche` mètres et couvre tout à `loin` mètres au-delà du joueur (la distance
        // de la caméra au joueur s'y ajoute : vue de haut, rien ne s'embrume autour de lui). Le jour, la nuit, et à
        // l'heure dorée (plus proche). `horizon` : la brume prend la couleur de l'horizon (la lueur claire au ras du
        // ciel) pour cette part ; le reste, la couleur du fond.
        brume: { jour: { proche: 24, loin: 130 }, dore: { proche: 6, loin: 92 }, nuit: { proche: 20, loin: 125 }, horizon: 0.55 } },
      // Le ciel vivant (Corentin, 10/12/2026), src/moteur/ciel-vivant.ts : soleil, lune, nuages, étoiles, mouettes,
      // rangés dans la « bande » de ciel qu'on voit au-dessus de l'horizon du monde en boule (0 = sur l'horizon,
      // 1 = en haut de la bande). `bandeMin` : sa hauteur minimale (radians) ; `partBande` : part du ciel visible
      // qu'elle occupe. `astre` : la place du soleil ou de la lune, de `bas` (à l'horizon) à `haut` (à midi), et sa
      // `taille` (demi-angle, radians). `nuages` : leur `nombre`, leur `vitesse` de dérive (radians par seconde :
      // un tour du monde en 20 minutes environ), leur place et leur `taille` (largeur, radians), `formes` différentes.
      // `mouettes` : leur `nombre`, le centre de leur ronde (`azimut`, qui dérive de `derive` rad/s), son `rayon`,
      // un tour en `periode` secondes, `battement` d'ailes par seconde ; elles dorment sous `jourMin` de lumière.
      // `etoiles` : leur `nombre`, par `groupes` qui scintillent en `periode` secondes ; visibles sous `jusqua` de lumière.
      // `couleurs` : le haut du ciel (`zenith`), la lueur de l'horizon (`clair`) et les nuages, la nuit, le jour et
      // au soleil doré (`partDore` : la part de doré au plus).
      vivant: { bandeMin: 0.13, partBande: 0.95, partDore: 0.85,
        astre: { bas: 0.14, haut: 0.74, taille: 0.03 },
        nuages: { nombre: 14, vitesse: 0.005, bas: 0.22, haut: 0.9, taille: [0.1, 0.19], formes: 3 },
        mouettes: { nombre: 5, azimut: 3.3, derive: 0.004, rayon: 0.09, aplati: 1.6, place: 0.42, periode: 16, battement: 1.1, jourMin: 0.3 },
        etoiles: { nombre: 320, groupes: 3, periode: 3.5, eclatMin: 0.45, jusqua: 0.55 },
        // La nuit de lune (audit 1A, 13/12/2026) : un bleu nuit lisible (avant : zenith 0x030817, clair 0x24386e, nuage 0x46557f).
        // L'heure dorée (audit 1C) : `dore` est le soir (avant : zenith 0x5a5fae, clair 0xffd9a8, nuage 0xffc7a2) ;
        // `matin`, le matin, plus pâle et plus rose (voir heureDoree ci-dessus).
        couleurs: { zenith: { nuit: 0x0e2458, jour: 0x3f97df, dore: 0x4a62a8, matin: 0x7d8fc9 }, clair: { nuit: 0x4a6db3, jour: 0xe6f6ff, dore: 0xffb35c, matin: 0xffe0b0 }, nuage: { nuit: 0x5b70a6, jour: 0xffffff, dore: 0xf4a3a8, matin: 0xffd6c2 } } },
      // La nuit de lune (Corentin, audit premium 1A du 13/12/2026 ; règles : src/moteur/nuit.ts ; dessin : src/monde/nuit.ts).
      // Sur téléphone, la nuit était presque noire : elle devient bleue et lisible, le jour ne change pas.
      // `ciel` : la couleur du fond et de la brume en pleine nuit (avant 0x0b1a3c). `dome` : la lumière du ciel la nuit,
      // venue d'en haut (`haut`) et du sol (`bas`), et sa `force` (le jour : 1,1 ; avant la nuit : 0,62). `lune` : la
      // couleur du clair de lune et sa `force` quand elle est levée (avant 0,66 ; le soleil de midi : 2,2), l'éclat de son
      // `halo` dans le ciel (avant 0,1). `mer` : la nuit, la mer prend cette `couleur` bleu nuit, pour cette `part` au plus.
      // `allumage` : les lampes s'allument et le reflet de lune paraît quand la lumière du jour passe sous cette part.
      // `lampes` : une lanterne sur poteau de chaque côté de la porte des bâtiments où l'on entre, à `ecart` mètres du
      // milieu de la porte et `avance` mètres devant la façade (au-delà des porches des modèles 3D), haute de `hauteur` ; son halo (`halo` : sa taille, en
      // mètres) et une flaque de lumière au sol devant la porte (`flaque` : son rayon ; `devant` : à tant de mètres de la
      // façade ; `force` : son éclat ; `dessus` : sa hauteur au-dessus du sol, plus haut qu'un chemin pavé. Audit vague 4
      // n° 5 : elle était cachée sous les chemins et sous les marches des modèles, d'où `devant` 3,2 au lieu de 2,1).
      // `couleur` : la lumière des lampes ; `sans` : les entrées sans lampes (une trappe).
      // `reflet` : le chemin de lune sur la mer, de `debut` à `debut` + `longueur` mètres de la caméra, large de
      // `largeur` ; `force` : son éclat ; `vitesse` : il scintille en glissant doucement (part de sa longueur par seconde).
      nuit: { ciel: 0x1f427f, dome: { haut: 0x8ea8ee, bas: 0x2c4680, force: 1 }, lune: { couleur: 0xb4c8ff, force: 1.4, halo: 0.2 }, allumage: 0.5,
        mer: { couleur: 0x184a8c, part: 0.55 },
        lampes: { ecart: 1.6, avance: 1.35, hauteur: 2.55, halo: 2.6, flaque: 2.8, devant: 3.2, force: 0.8, dessus: 0.09, couleur: 0xffc36a, sans: ['bunker'] as string[] },
        reflet: { debut: 3, longueur: 120, largeur: 10, force: 0.75, vitesse: 0.015 } } },
    // La mer vivante (Corentin, 10/12/2026), src/moteur/mer.ts. `bancs` de `poissons` poissons qui tournent en rond
    // (rayon `rayonBanc`, `vitesse` en m/s) entre `largeBancs` mètres du bord de la terre ; un poisson saute toutes
    // les `saut.toutes` secondes. `bulles` sources de bulles entre `largeBulles` mètres, une bulle dure `dureeBulle` s.
    // `ecart` : deux bancs (ou deux sources) ne sont pas plus proches que ça. `vague` : elle revient toutes les
    // `periode` secondes, part de `large` mètres après le sable et monte de `surSable` mètres sur lui (`montee` :
    // la part du temps où elle monte).
    mer: { bancs: 12, poissons: 5, rayonBanc: 1.5, vitesse: 1.1, largeBancs: [5, 9], saut: { toutes: 9, duree: 0.9, hauteur: 0.8 },
      bulles: 14, largeBulles: [3.4, 5.5], dureeBulle: 3.2, ecart: 4, vague: { periode: 5, large: 1.6, surSable: 0.9, montee: 0.4 },
      // L'eau vivante (audit 1B, 13/12/2026 ; dessin : src/monde/style.ts, nouveau style seulement). `rugosite` : plus
      // elle est basse, plus le soleil fait des éclats nets sur les vaguelettes ; `relief` : combien les vaguelettes
      // penchent la surface (les éclats bougent avec elles). `houle` : de longues lignes lentes qui viennent du large
      // vers l'île, espacées de `longueur` mètres, une toutes les `periode` secondes ; `bandes` : l'écart de clarté entre
      // creux et crêtes ; `crete` : l'éclat blanc du haut de la crête. `ciel` : au loin, la mer reflète la couleur du
      // ciel (part au plus, à l'horizon).
      // `soleil` : le chemin de soleil sur la mer quand il est bas (heure dorée), le même ruban que le chemin de lune
      // (REGLES.monde.ciel.nuit.reflet) : sa `couleur` et sa `force` (au soleil le plus doré).
      // `ecume` : la frange d'écume qui borde toute la plage (là où l'eau touche le sable), de `de` à `a` mètres après
      // le bord de la terre ; son éclat (`force`), la taille du motif de dentelle (`motif`, mètres le long de la côte)
      // et sa lente dérive (`vitesse`, motifs par seconde). La vague qui monte sur le sable porte la même dentelle.
      eau: { rugosite: 0.2, relief: 0.6, houle: { longueur: 8, periode: 7, bandes: 0.09, crete: 0.32 }, ciel: 0.4,
        soleil: { couleur: 0xffb35c, force: 0.85 },
        ecume: { de: 2.05, a: 3.35, force: 0.7, motif: 5, vitesse: 0.035 } } },
    // Les objets de lutte (Corentin, audit premium 2B du 13/12/2026 ; règles : src/moteur/monde.ts, avecObjetsDeLutte ; dessin :
    // src/monde/objets-lutte.ts). Sur chaque île, trois objets phares qui racontent l'endroit : formes simples, aucun
    // texte ni logo. Les personnages mesurent 3,2 m : les objets sont à leur échelle.
    // `modeles` : pour chacun, `place` (le rayon qu'il occupe au sol, m), `bloque` (le rayon qui arrête le joueur ;
    // 0 : on marche dessus) et `haut` (sa hauteur ; un objet haut ne se plante pas devant une maison, côté caméra).
    // `lieux` : île par île, les trois objets et l'élément du lieu près duquel on les cherche (`pres` : son id, ou
    // `depart`). On part du bord de cet élément, côté arrivée du joueur, et on tourne autour, de plus en plus loin
    // (`cherche` : par pas de `pas` m, sur `tours` directions, jusqu'à `loin` m), jusqu'à une place libre : ni sur un
    // chemin, un sentier, le tour de l'île ou la plage, ni contre une maison, une porte, un arbre ou un autre objet
    // (`libre` : la marge gardée autour, m). `couleurs` : les deux couleurs des bannières de chaque île.
    objetsLutte: {
      modeles: {
        sac: { place: 1.3, bloque: 0.9, haut: 3.9 }, // un sac de frappe sous sa potence de bois
        banniere: { place: 1.9, bloque: 1.5, haut: 4.4 }, // une bannière tendue entre deux mâts
        trophee: { place: 1.2, bloque: 1, haut: 3.4 }, // une grande coupe dorée sur un socle de pierre
        // un vieux tapis usé (on marche dessus), et un autre roulé derrière lui (`rouleau` : à `recul` m du centre, long
        // de `long` m, de rayon `r` ; lui arrête le joueur)
        tapis: { place: 2.9, bloque: 0, haut: 0.8, rouleau: { recul: 2.55, long: 2.3, r: 0.42 } },
        pierres: { place: 1.8, bloque: 1.3, haut: 1.3 }, // trois pierres de force, de la plus petite à la plus grosse
        mannequin: { place: 0.9, bloque: 0.6, haut: 3 }, // un mannequin de lutte sur son pied
        cercle: { place: 3.2, bloque: 0, haut: 0.9 }, // un cercle de lutte de plage : des piquets et une corde
      },
      lieux: {
        ile: [{ m: 'sac', pres: 'club' }, { m: 'banniere', pres: 'forge' }, { m: 'pierres', pres: 'quetes' }], // l'île la plus boisée : des objets qui laissent leurs arbres
        sable: [{ m: 'cercle', pres: 'depart' }, { m: 'banniere', pres: 'sable-panneau' }, { m: 'sac', pres: 'papa-sable' }],
        montagne: [{ m: 'pierres', pres: 'depart' }, { m: 'banniere', pres: 'montagne-yalouz' }, { m: 'tapis', pres: 'brocanteur-1' }],
        lutteurs: [{ m: 'mannequin', pres: 'lutteurs-commentateur' }, { m: 'sac', pres: 'lutteurs-panneau' }, { m: 'banniere', pres: 'depart' }],
        competition: [{ m: 'trophee', pres: 'competition-tournois' }, { m: 'banniere', pres: 'competition-championnat' }, { m: 'tapis', pres: 'competition-saison' }],
        sociale: [{ m: 'banniere', pres: 'sociale-amis' }, { m: 'trophee', pres: 'sociale-createurs' }, { m: 'tapis', pres: 'sociale-chat' }],
        evenement: [{ m: 'banniere', pres: 'evenement-stand-nemea' }, { m: 'trophee', pres: 'evenement-tournoi-panneau' }, { m: 'sac', pres: 'evenement-stand-yalouz' }],
      } as Record<string, { m: 'sac' | 'banniere' | 'trophee' | 'tapis' | 'pierres' | 'mannequin' | 'cercle'; pres: string }[]>,
      cherche: { pas: 0.7, tours: 16, loin: 22 }, libre: 0.9, pente: 0.3, // `pente` : écart de hauteur du sol au plus sous un objet (m)
      couleurs: { ile: [0x17396f, 0xe8b64c], sable: [0x1fa3b0, 0xf2d58a], montagne: [0x3f6b3a, 0xc9a25a], lutteurs: [0xb8302a, 0xe8b64c],
        competition: [0xe8b64c, 0x113772], sociale: [0x6a4fb3, 0x2a9d8f], evenement: [0xe07b39, 0xb8302a] } as Record<string, [number, number]>,
    },
    // Le présentoir (src/moteur/presentoir.ts) : il faut glisser le doigt d'au moins `seuilGlisse` pixels pour
    // passer à l'élément voisin.
    presentoir: { seuilGlisse: 36, pointsMax: 8 }, // au-delà de pointsMax articles : « 3 / 17 » à la place des pastilles de position
    // Le classeur de la collection (Corentin, 10/12/2026) : des pages de cartes qu'on tourne, comme un vrai classeur.
    classeur: { colonnes: 3, lignes: 3 },
    rotationMax: 12,
    pasMax: 0.1,
    // Étape 2 (Île principale) : le personnage est un disque de `rayonPerso` qui ne traverse pas les maisons ;
    // la bulle « Entrer » apparaît à `distancePorte` d'une porte ; le nom d'une maison flotte au-dessus d'elle
    // quand le personnage est à moins de `distanceEtiquette`.
    rayonPerso: 0.45,
    distancePorte: 2.2,
    distanceEtiquette: 16,
    // La zone d'entrée devant une porte (Corentin, 10/12/2026 ; règles : src/moteur/entree-zone.ts). Tout près de la
    // porte d'un bâtiment (ou de la sortie d'une salle), un rond de `rayon` mètres apparaît au sol et se remplit en
    // `duree` secondes : au bout, le joueur passe la porte, comme avec le bouton. Hors du rond, la jauge retombe
    // (`retombe` fois plus vite). La porte par laquelle on vient d'arriver ne se réarme que quand le joueur s'en est
    // éloigné de plus de `rayon` + `margeRearme`.
    zoneEntree: { rayon: 1.3, duree: 1, retombe: 3, margeRearme: 0.6 },
    // Le nom d'une entrée de pont dit où il mène (Corentin, 10/12/2026 ; règles : src/moteur/destination-pont.ts).
    pontVers: { etiquette: 'Pont → {ou}', verbe: 'Traverser · {pont}' },
    // Les endroits fermés (Corentin, 10/12/2026 ; règles : src/moteur/ferme.ts). Un petit hologramme de JARVIS apparaît
    // à côté de l'obstacle et dit POURQUOI c'est fermé et QUOI faire pour l'ouvrir. Sa bulle se referme d'un toucher,
    // ou seule après `dureeMs`. `pose` : son image (public/personnages/jarvis/pose-<pose>.webp).
    // Mots remplacés : {gardien}, {ou} (la destination), {reste}, {pont}, {ponts}.
    fermes: { dureeMs: 10000, pose: 'presente' as const,
      textes: {
        pont: { pourquoi: 'Ce pont est gardé : {gardien} barre le passage. Au bout : {ou}.', quoi: 'Avance jusqu’à lui et gagne le combat pour passer ({reste}). Si tu perds, tu peux réessayer tout de suite.' },
        route: { pourquoi: '{gardien} t’attend au milieu de ce chemin : il veut te voir lutter une fois.', quoi: 'Avance jusqu’à lui et fais le combat : gagné ou perdu, il s’écartera et le chemin sera ouvert pour de bon.' },
        // Le rocher du bunker garde son mystère (Corentin, 10/12/2026) : JARVIS dit que « ça sonne creux », pas comment l'ouvrir.
        bunker: { pourquoi: 'Un gros rocher, un cocotier planté dessus. Bizarre… on dirait que ça sonne creux.', quoi: 'Rien ne bouge. Pour l’instant.' },
        ile: { pourquoi: '{ou} n’est pas encore ouverte : son pont est gardé.', quoi: 'Va au {pont}, sur l’Île principale, et bats {gardien} ({reste} à battre). Ensuite, la navette t’y emmènera aussi.' },
        ileLutteurs: { pourquoi: '{ou} : la navette n’y va pas encore. Il faut d’abord avoir ouvert les quatre ponts.', quoi: 'Bats les gardiens des ponts encore fermés ({reste} : {ponts}).' },
        bateau: { pourquoi: 'Le bateau des événements n’est pas au port : aucun événement n’est en cours.', quoi: 'Reviens pendant un événement : le Calendrier du Port donne les dates.' },
      } },
    // Refonte, étape A : la fenêtre d'une section, par-dessus le monde. `haut` : la bande de monde qui reste visible
    // au-dessus d'elle ; `marge` : l'écart avec les bords de l'écran ; `entete` : la hauteur de sa barre (nom et croix).
    // En pixels.
    // `partie` : la place laissée au-dessus de la partie d'écran demandée (barres collées en haut de la section).
    fenetre: { haut: 56, marge: 6, entete: 48, partie: 110 },
    // Finitions de l'étape B (Corentin, 08/12/2026). `choixMax` : pas plus de choix que ça dans une petite fenêtre
    // (au-delà, on crée un autre élément). `etiquette` : hauteur d'un nom, largeur d'une lettre et marges (px), pour
    // savoir si deux noms se chevauchent à l'écran. `fleche` : à quelle distance du personnage (px) se pose la flèche
    // qui montre où aller. `distanceRegard` : un personnage se tourne vers le joueur quand il est plus près que ça (m).
    choixMax: 2,
    // Les personnages qui parlent à deux (Corentin, 10/12/2026) : une seule fenêtre à leurs deux noms, le premier
    // a son buste à gauche de la bulle, le second à droite ; `noms` : le nom écrit sous chaque buste.
    duos: [{ ids: ['boutique-evenement', 'boutique-evenement-2'], nom: 'Marwan et Johnny', noms: ['Marwan', 'Johnny'] }] as { ids: [string, string]; nom: string; noms: [string, string] }[],
    // La sauvegarde de la position (Corentin, 08/12/2026 ; règles : src/moteur/position.ts). Le jeu note où est le
    // joueur à chaque changement de lieu, quand il quitte le monde ou le jeu, et toutes les `toutesLes` secondes s'il
    // s'est éloigné d'au moins `distanceMin` mètres. `indiceMs` : durée du petit signal « Position sauvegardée ».
    // `repli` : le point sûr si le lieu noté n'est plus accessible. `borne` : au-delà, une position notée est fausse.
    position: { toutesLes: 30, distanceMin: 2, indiceMs: 1800, borne: 300, repli: { lieu: 'ile', quai: 'port-navette' } },
    // `bandeau` : la place des boutons du haut de l'écran (px), où un nom ne s'affiche pas : toute la largeur jusqu'à
    // `haut` (Menus, titre, objectif), puis jusqu'à `bas` à gauche de `droite` (Carte, Sac, pièces). L'affichage mesure
    // les vrais boutons quand ils sont là ; ces chiffres servent sinon. `marge` : l'écart gardé autour d'eux.
    // `icone` : largeur d'une icône d'interaction (deux noms serrés) plus l'écart gardé entre deux icônes : elles ne se
    // recouvrent plus (Corentin, iPhone, 10/12/2026).
    etiquette: { hauteur: 30, lettre: 7.8, marges: 22, alerte: 24, icone: 38, bandeau: { haut: 100, bas: 156, droite: 250, marge: 4 },
      // Le cartouche des personnages (Corentin, 14/12/2026 ; règles : src/moteur/monde.ts, `etiquettePnj`) : comme dans
      // les jeux mobiles en monde ouvert, le prénom flotte au-dessus de la tête quand on s'approche (`distance` m) et
      // s'efface en douceur sur les `fondu` derniers mètres. Dessous, un petit rôle : la fin du nom (« Resul, le
      // facteur » → « Resul » / « Le facteur »), sinon `roles` (par identifiant, ou son début avant le premier tiret).
      // Bloqué sous les boutons du haut, il glisse juste en dessous au lieu de disparaître. `hauteur` : en pixels ;
      // `petite` : la largeur d'une lettre du rôle.
      pnj: { distance: 12, fondu: 3, hauteur: 42, petite: 6.2,
        roles: { jarvis: 'Assistant de l’équipe', toto: 'Meilleur ami de Coco', 'montagne-yalouz': 'Sponsor WBC', 'montagne-yanis': 'Sponsor WBC' } as Record<string, string> } },
    fleche: 105,
    distanceRegard: 6,
    // Étape B1 : une récompense prise dans le monde. `ouvertureMs` : le temps que met le coffre ou la boîte aux
    // lettres à s'ouvrir avant que le sachet en jaillisse ; `envolMs` : le vol des pièces vers le compteur ; une pièce
    // dessinée pour `parPiece` pièces gagnées, entre `piecesMin` et `piecesMax` ; `compteurMs` : durée d'affichage
    // du compteur après le vol.
    recompense: { ouvertureMs: 480, envolMs: 750, parPiece: 5, piecesMin: 3, piecesMax: 10, compteurMs: 1600 },
  },
  histoire: {
    nbEtapes: 33,
    combosTacticien: 2, // quête des combos : combos réussis dans un même combat
    recompenses: {
      carriere: { boosters: 1 },
      deck: { dollars: 10 },
      entrainement: { dollars: 10 },
      'quete-jour': { boosters: 1 },
      club: { rares: 1 },
      'nations-1': { rares: 1 },
      recrutement: { boosters: 1 },
      podium: { rares: 1 },
      achat: { dollars: 15 },
      argent: { rares: 1 },
      invitation: { boosters: 1 },
      fusion: { epiques: 1 },
      combos: { boosters: 1 },
      'nations-3': { rares: 2 },
      auto: { dollars: 15 },
      tournoi: { rares: 2 },
      enchainement: { boosters: 1 },
      equipe: { epiques: 1 },
      fragment: { boosters: 1 },
      rival: { rares: 2 },
      fort: { rares: 1 },
      'nations-6': { epiques: 1 },
      epique: { rares: 1 },
      'club-10': { epiques: 1 },
      'en-ligne': { rares: 1 },
      or: { rares: 2 },
      champion: { epiques: 1 },
      'nations-9': { epiques: 2 },
      invaincu: { rares: 1 },
      'nations-12': { legendaire: true },
      etoile: { epiques: 1 },
      'rival-legendaire': { epiques: 2 },
      'rival-champion': { legendaire: true, darius: true },
    } as Record<string, { dollars?: number; boosters?: number; rares?: number; epiques?: number; legendaire?: boolean; darius?: boolean }>,
  },

  // Quêtes journalières : récompenses par difficulté (les quêtes uniques ont la leur), bonus quand
  // les 3 quêtes du jour sont réussies, prix pour changer une quête (une fois par jour).
  quetes: {
    recompenses: {
      facile: { dollars: 5 },
      moyenne: { dollars: 10, medailles: 1 },
      difficile: { boosters: 1, medailles: 2 },
    } as Record<'facile' | 'moyenne' | 'difficile', { dollars?: number; medailles?: number; boosters?: number; boostersRares?: number; boostersEpiques?: number; champion?: boolean }>,
    // Les 3 quêtes du jour réussies (30/11/2026, audit P2) : un booster rare ; la 1re fois de la semaine
    // (semaine du lundi au dimanche), un booster épique à la place (avant : un épique chaque jour).
    bonus: { boostersRares: 1 } as { boostersRares?: number; boostersEpiques?: number },
    bonusSemaine: { boostersEpiques: 1 } as { boostersRares?: number; boostersEpiques?: number },
    prixChangement: 5,
  },

  // Saison sportive (mode histoire 2), ouverte au niveau 10 de Mon Club (club.niveauSaison ; sa tuile
  // apparaît à l'étape 24 du mode histoire) : 6 paliers dans
  // l'ordre. Les compétitions sont des tournois individuels à double tableau : inscription et gains
  // habituels du tournoi individuel, plus la récompense du palier quand l'objectif est atteint.
  saison: {
    // La 1re saison finit aux Jeux ; les suivantes aux championnats du monde, et les JO
    // reviennent toutes les 4 saisons (saisons 1, 5, 9…). Fin de saison : des cartes Champion du
    // Monde (au hasard : plusieurs exemplaires d'une même carte, ou des cartes différentes).
    // 30/11/2026 (audit P9, choix de Corentin) : 2 cartes, 5 les saisons des Jeux (avant : 5, et 10 aux JO).
    joTousLes: 4,
    cartesFinSaison: 2,
    cartesFinSaisonJO: 5,
    // Boutique (Corentin, 04/12/2026) : une Légendaire de la série de base vendue directement en Champion du Monde,
    // 3 000 pièces (comme l'évolution d'une Légendaire Noël en Champion) ; chaque jour, championsParJour des 12
    // Légendaires sont en vente, tirées au hasard (les mêmes pour tous). Les 12 Champions du Monde ne se vendent
    // plus (fin de saison seulement).
    prixChampion: 3000,
    championsParJour: 3,
    paliers: [
      { nom: 'Échanges interclub', victoires: 3, participants: 0, niveau: 'facile', placeMax: 0, boosters: 2, boostersRares: 0, legendaire: false },
      { nom: 'Championnat régional', victoires: 0, participants: 6, niveau: 'normal', placeMax: 1, boosters: 2, boostersRares: 0, legendaire: false },
      { nom: 'Championnat national', victoires: 0, participants: 15, niveau: 'normal', placeMax: 1, boosters: 3, boostersRares: 0, legendaire: false },
      { nom: 'Tournoi international', victoires: 0, participants: 30, niveau: 'mixte', placeMax: 3, boosters: 3, boostersRares: 0, legendaire: false },
      { nom: 'Championnats du monde', victoires: 0, participants: 40, niveau: 'fort', placeMax: 3, boosters: 4, boostersRares: 0, legendaire: false },
      { nom: 'Les Jeux', victoires: 0, participants: 40, niveau: 'fort', placeMax: 1, boosters: 0, boostersRares: 3, legendaire: true },
    ] as { nom: string; victoires: number; participants: number; niveau: 'facile' | 'normal' | 'fort' | 'mixte'; placeMax: number; boosters: number; boostersRares: number; legendaire: boolean }[],
  },

  // Fusion : chaque fusion fait monter la carte d'un niveau de rareté, jusqu'à Champion du Monde
  // (voir NIVEAUX). Atteindre le niveau n demande n exemplaires identiques (Rare 2, Épique 3,
  // Légendaire 4, Champion du Monde 5), l'original compris ; les doubles sont consommés.
  // « grade » = nombre de niveaux gagnés + 1. Le bonus et les actions débloquées suivent le grade.
  fusion: {
    reductionDeblocage: 1, // une action débloquée coûte 1 de moins que le coût de sa famille
    // Exemplaires identiques (l'original compris) pour monter d'un niveau, selon le niveau actuel de la
    // carte (28/11/2026) : plus la carte est commune, plus il en faut (avant : 2, 3, 4, 5, à l'inverse).
    // 30/11/2026 (audit P4) : légendaire → Champion du Monde avec 3 exemplaires au lieu de 2.
    exemplairesParNiveau: { commune: 5, rare: 4, epique: 3, legendaire: 3 },
    doublesParEtoile: 2, // une fois Champion du Monde : 3 exemplaires (2 doubles) pour une étoile, −1 au coût d'une action (avant : 5 doubles)
    etoilesMaxParAction: 3,
    coutMinimum: 1,
    // Prix d'une fusion en pièces (Corentin, 04/12/2026), selon la rareté atteinte ; étoile = une étoile de Champion.
    prixPieces: { rare: 10, epique: 25, legendaire: 60, champion: 150, etoile: 50 } as Record<string, number>,
    stylesCarte: 4, // Champion du Monde : un nouveau style de carte par quart des étoiles obtenues
    // Bonus de stats, indice = grade (grade 1 = carte de base, +1 par niveau gagné). Réduit le 28/11/2026
    // (avant : +5, +10, +15, +25 %) : les cartes montées gagnaient 54 à 59 % contre les cartes de base.
    bonus: [0, 0, 0.03, 0.06, 0.09, 0.15],
  },

  // Ordinateur.
  ia: {
    seuilSouffle: 12, // l'ordinateur prend son second souffle sous 12 d'endurance (ou à 0)
    // Niveaux facile et normal : actions au hasard ; avec l'initiative, chance de changer d'action.
    chanceChangerInitiative: { facile: 1 / 4, normal: 1 / 2 },
    // Niveau facile : en plus du hasard, il fait parfois l'action la moins bonne (un débutant qui
    // se trompe), pour qu'un joueur débutant gagne environ 7 fois sur 10. Jamais d'action spéciale.
    facile: { chanceMaladresse: 0.45 },
    // Niveau fort : avec l'initiative, contre ton action 3 fois sur 4 ; sans l'initiative, joue
    // contre tes habitudes (les familles d'actions que tu as jouées le plus récemment).
    fort: {
      memoireHabitudes: 6, // nombre de tes dernières actions retenues
      poidsHabitude: 0.5, // une famille souvent jouée compte d'autant plus dans ses prévisions (2 avant la refonte du 09/12/2026)
      chanceContrerInitiative: 3 / 4, // avec l'initiative, joue l'action qui contre la tienne
      chanceMeilleureAction: 0.9, // sinon la 2e meilleure, pour rester imprévisible
      valeurTombe: 10, // valeur d'un tombé réussi, comptée en points
      valeurFeinte: 3, // valeur du bonus +2 d'une feinte réussie (1,5 avant la refonte du 09/12/2026)
      valeurRecuperation: 0.6, // valeur de l'endurance récupérée par une défense réussie
      // Prix d'un point d'endurance dépensé, selon l'endurance restante.
      endurance: { seuilHaut: 60, seuilBas: 30, poidsHaut: 0.3, poidsMoyen: 0.5, poidsBas: 0.7, passerSous50: 0.8, tomberAZero: 3 },
    },
  },

  // Le cerveau du lutteur dirigé par le jeu (Corentin, 10/12/2026 ; règles : src/moteur/cerveau.ts, styles :
  // src/moteur/styles.ts). Dans le MONDE OUVERT seulement : partout ailleurs, l'ancien ordinateur ci-dessus.
  // Un seul cerveau pour les trois niveaux : il joue chaque tour à blanc avec le vrai moteur, puis note la situation.
  // Aucun niveau n'a de bonus de chiffres ni ne voit l'action du joueur.
  // Combat au chrono sur le tapis 3D (Corentin, 10/12/2026, QCM ; règles : src/moteur/combat-chrono.ts, décisions :
  // docs/monde-ouvert/decisions-suite.md, « Combat 3D : les chiffres »). Le combat de cartes ne s'en sert pas.
  // Le combat « BD à glisser » (Corentin, 11/12/2026) : le combat par défaut du monde ouvert. Les règles sont celles du
  // combat de cartes ; ici, l'écran : on glisse la case vers une famille, on touche l'action, la case de la technique
  // se joue, et les cases forment la planche du combat. Maquette : docs/monde-ouvert/decisions-suite.md.
  combatBD: {
    // Les combats du monde qui se jouent en BD : tous depuis le 12/12/2026 (Corentin). Les mêmes noms que
    // REGLES.monde.combats ; « tour » couvre aussi les duels de maison et les arènes de quartier de New York.
    // « cocoach » : les deux combats de Cocoach au bunker (missions 19 et 20 de Saint-Barth, src/moteur/traces.ts) ;
    // « duel » : les duels des missions des USA (Enzo, Cocoach, le champion universitaire).
    adversaires: ['malik', 'gardien', 'rivalMonde', 'coureur', 'toto', 'ileLutteurs', 'avis', 'tour', 'cocoach', 'duel'] as readonly string[],
    directions: { attaque: 'haut', defense: 'bas', feinte: 'gauche', contre: 'droite' } as const,
    glisseMinPx: 40, // en dessous, le glissé ne compte pas
    // Règles propres au combat BD (Corentin, 11/12/2026) ; le jeu de cartes classique ne les applique pas.
    // - ecartFraisPoints : même famille des deux côtés, l'emporte celui qui a perdu le moins d'énergie en % de sa
    //   réserve, avec au moins ce nombre de points d'écart (21 % perdu contre 31 % perdu = 10 points).
    // - grosseAttaqueCout : une attaque de ce coût ou plus demande une « ouverture », donnée pour un tour par une
    //   action réussie d'une des familles `ouvertureApres`. Un combo ou une action spéciale s'en passe.
    // - verrouDefenseRatee : la famille que perd au tour suivant celui qui rate sa défense.
    // - verrouContreReussi : la famille que perd au tour suivant l'adversaire d'un contre réussi.
    //   Un seul verrou à la fois par lutteur ; Lutte et Souffler restent toujours jouables.
    // - actionPourTous : l'action que tout lutteur a en combat BD, toujours libre (le « coup de base » ; 12/12/2026).
    // - recharges : après usage, une action attend `tours` tours si son coût de base est au moins `coutMin`
    //   (la première ligne qui convient compte). `rechargeFamille` : toute la famille attend après une de ses actions
    //   (le Contre : on ne l'enchaîne pas). Une période neuve remet tout à zéro.
    regles: {
      ecartFraisPoints: 10, grosseAttaqueCout: 5, ouvertureApres: ['feinte', 'defense'] as string[], ouvertureTours: 1,
      verrouDefenseRatee: 'feinte', verrouContreReussi: 'defense',
      actionPourTous: 'attaque_base',
      recharges: [{ coutMin: 7, tours: 2 }, { coutMin: 5, tours: 1 }],
      rechargeFamille: { contre: 1 } as Record<string, number>,
      // Bonus de la grosse attaque (12/12/2026) : réussie sur une ouverture, elle marque `bonusOuverture` de plus ;
      // une action ne marque jamais plus de `maxPointsAction` en un tour.
      bonusOuverture: 2, maxPointsAction: 8,
      // L'action spéciale se prépare : jouable seulement après une action réussie d'une des familles `specialeApres`
      // (ou le déclencheur de l'atout de style), pendant `ouvertureTours` tours. Sa recharge habituelle reste.
      specialeApres: ['feinte'] as string[],
      // L'atout de chaque style (un seul par lutteur) : `declencheur` prépare aussi la grosse attaque et la spéciale
      // (contre, defense, ou petiteAttaque réussie) ; `dureeEnPlus` : sa préparation dure plus longtemps ;
      // `rechargeEnMoins` : ses recharges sont plus courtes ; `feinteRecharge` : sa feinte réussie enlève des tours
      // à ses recharges en cours. `texte` : la ligne montrée au début du combat.
      atouts: {
        attaquant: { declencheur: 'contre', texte: 'Un contre réussi prépare aussi ta grosse attaque et ta spéciale.' },
        contreur: { declencheur: 'defense', texte: 'Une défense réussie prépare aussi ta spéciale.' },
        finisseur: { declencheur: 'petiteAttaque', texte: 'Une petite attaque réussie prépare aussi ta grosse attaque et ta spéciale.' },
        technicien: { dureeEnPlus: 1, texte: 'Ta préparation dure 2 tours au lieu d\'1.' },
        endurant: { rechargeEnMoins: 1, texte: 'Tes recharges durent 1 tour de moins.' },
        ruse: { feinteRecharge: 1, texte: 'Une feinte réussie enlève 1 tour à tes recharges.' },
      } as Record<string, { declencheur?: 'contre' | 'defense' | 'petiteAttaque'; dureeEnPlus?: number; rechargeEnMoins?: number; feinteRecharge?: number; texte: string }>,
      // L'ordinateur : ce que vaut pour lui, en points, une ouverture prête à servir (il la prépare donc exprès).
      // `envieGrosse` / `envieSpeciale` : la chance qu'il joue sa grosse attaque ouverte, ou sa spéciale préparée, plutôt
      // que le choix prudent de son cerveau (sans cela, il ne s'en sert presque jamais et les combats sont plats).
      ordi: { ouvertureVaut: 1.5, envieGrosse: 0.65, envieSpeciale: 0.5 },
    },
    // L'hologramme en pied du début et de la fin (src/monde/hologramme.ts) : écart entre les deux lutteurs et carrure (m), champ de la
    // caméra (degrés), marge autour d'eux, angle de trois quarts et balancement (radians), flottement (m).
    // Le modèle 3D de l'adversaire est celui de son personnage du monde (REGLES.monde.modeles.personnages). Sans modèle
    // à lui (Toto, fantômes de l'Île des Lutteurs, avis de recherche, Tour), il a ce modèle de lutteur générique.
    persoSecours: 'mannequin-bleu',
    // Le Rival et le Coureur changent d'île : un de leurs personnages du monde, pour leur modèle (le même partout).
    persoRival: 'rival-montagne', persoCoureur: 'coureur-ile',
    hologramme: {
      ecart: 2.2, carrure: 1.5, champ: 30, marge: 1.12, troisQuarts: 1.05, balance: 0.1, balanceVitesse: 0.9, flotte: 0,
      // La fin : l'arbitre (personnage du monde `arbitre`) au milieu, un peu en retrait, lève le bras du gagnant ; le
      // perdant, de l'autre côté, tête et épaules basses. Angles en radians, comme les poses du tapis 3D.
      fin: {
        arbitre: 'club-arbitre', ecart: 2.1, arbitreRecul: -0.3, margeHaut: 1.3, tourne: 0.2, saut: 0.05, sautVitesse: 3,
        brasLeve: 3.0, brasEcarte: 0.3, brasBaisse: -0.5,
        gagnant: { tete: -0.15 } as Record<string, number>,
        perdant: { tete: 0.75, buste: 0.25, brasGauche: 0.1, brasDroit: 0.1 } as Record<string, number>,
      },
    },
    mecheOrdiS: 0, // contre l'ordinateur : pas de mèche, on prend son temps (0 = aucune)
    mecheLigneS: 10, // en ligne : 10 s pour choisir ; pas de réponse = action ratée
    hologrammeMs: 4200, // l'avatar du joueur en hologramme face à l'adversaire, au début et à la fin
    sceneMinMs: 900, // la case de la technique reste au moins ce temps avant qu'on puisse tourner la page
    // L'habillage se décline par lieu du monde et par cadre (arène, dehors…). Pour l'instant un seul : celui du jeu.
    themeDefaut: 'wbc',
    // `salle` (audit 7B, 13/12/2026) : la vraie salle derrière les lutteurs (tapis, projecteurs, public flou) au lieu du
    // bleu vide ; une des illustrations de public/ui/fonds/.
    themes: { wbc: { nom: 'Ton WBC', fond: 'entrainement', salle: 'arene' } } as Record<string, { nom: string; fond: string; salle?: string }>,
    // Les gros plans animés (audit premium 7C, 13/12/2026) : quand TU marques au moins `seuil` points avec l'une de ces
    // prises, la case de la technique montre son ralenti (public/ui/videos/gros-plan-<prise>.mp4, 3 s, fabriqué avec
    // Higgsfield), joué à `vitesse` (1 = vitesse normale). Pas de ralenti si le téléphone demande moins d'animations.
    grosPlans: { seuil: 4, vitesse: 0.8, actions: ['german_suplex', 'ceinture_arriere', 'double_jambe', 'bras_roule', 'grande_projection', 'tour_hanche'] as readonly string[] },
    themeParLieu: {} as Record<string, string>, // ex. { 'usa-…': 'comics', 'japon-…': 'manga' }
    themeParCadre: {} as Record<string, string>, // ex. { arene: 'arene', dehors: 'dehors' }
    // L'humeur de l'avatar hologramme dans le coin de chaque joueur : il vient de marquer (joyeux), d'encaisser
    // (énervé), il est en zone rouge (fatigué), il est mené d'au moins `ecartTriste` points (triste). Sinon : neutre.
    humeur: { ecartTriste: 4, noms: { neutre: 'concentré', joyeux: 'joyeux', enerve: 'énervé', fatigue: 'fatigué', triste: 'triste' } },
    // Les rappels lumineux : une action qui déclencherait un combo, une action jouable en spéciale.
    rappels: { combo: 'Combo', speciale: 'Spéciale', ouverte: 'Ouverte', aPreparer: 'À préparer', verrou: 'Verrouillé', recharge: 'Recharge' },
    textes: {
      marque: 'BAM !', encaisse: 'AÏE !', rien: 'PFF…',
      question: 'Glisse la case : que fais-tu ?', quelle: { attaque: 'Quelle attaque ?', defense: 'Quelle défense ?', feinte: 'Quelle feinte ?', contre: 'Quel contre ?' },
      changer: 'Glisse encore pour changer de famille.', page: 'Touche ou glisse pour tourner la page', recit: 'Le récit du tour',
      debut: 'Le combat commence', victoire: 'Victoire', defaite: 'Défaite', planche: 'La planche du combat', continuer: 'Continuer',
      vide: 'Rien à jouer dans cette famille', verrouillee: 'Famille verrouillée pour ce tour', tour: 'tour', tours: 'tours', atout: 'Ton atout', atoutLui: 'Son atout',
      // La légende écrite sur une case fermée : courte, elle dit pourquoi (Corentin, 12/12/2026).
      blocages: {
        defenseRatee: 'Ta défense a raté', contreAdverse: 'Tu viens d\'être contré', adverse: 'Bloqué par l\'adversaire',
        recharge: 'Recharge : {n} tour', recharges: 'Recharge : {n} tours',
        aPreparer: 'Réussis d\'abord {sources}', energie: 'Pas assez d\'énergie',
        speciale: 'Spéciale', specialeRecharge: 'Recharge : {n} tour', specialeRecharges: 'Recharge : {n} tours', specialeTard: 'Trop tard dans le combat',
        sources: { feinte: 'une feinte', defense: 'une défense', contre: 'un contre', petiteAttaque: 'une petite attaque' } as Record<string, string>, ou: ' ou ',
      },
    },
  },
  // Combats 3D, lot 0, étape 1 (Corentin, 14/12/2026 ; docs/monde-ouvert/plan-combats-3d.md) : les règles communes aux
  // nouveaux combats, sans affichage (src/moteur/combat3d-regles.ts). La recharge par famille selon l'endurance existe
  // déjà : combatChrono.rechargeParPoint.
  // - styles : une règle par style. `cercleM` : diamètre de l'aire ; `jambes` : prises aux jambes permises ;
  //   `victoirePoints` : le premier à ce score gagne (null : au temps) ; `ecart` : écart qui arrête le combat (null : aucun).
  //   `sortie` / `chute` (celui qui sort, celui qui tombe) : 'point' (`points` à l'autre), 'perd' (l'autre gagne tout de
  //   suite) ou 'rien'. `projection` : points de celui qui projette, selon les épaules au tapis (0, 1 ou 2) ; 'gagne' : il
  //   gagne tout de suite (le tombé). Lutte de plage : règle de Corentin du 09/12/2026.
  // - ascendant : la jauge (0 à `max`) qui ouvre la Grande Prise une fois pleine ; ce que rapporte chaque geste.
  // - signal : quand l'autre attaque, l'anneau est or (contrer) ; il est rouge (seulement s'échapper) si le défenseur est
  //   dans le rouge d'endurance et que son ascendant est sous `ascendantMin`. Une grosse prise (au moins `grossePrise`
  //   points) ne se contre presque jamais : l'anneau n'est or qu'une fois sur `chanceOrGrosse` (QCM de Corentin, 14/12).
  //   Libre et gréco : la projection les deux épaules au tapis vaut 5 points, sans tombé direct (QCM, 14/12) ;
  //   laamb : sortir ne compte pas, on reprend.
  // - passeport : un tampon par victoire ; `niveaux` : victoires d'un style pour chacun des 5 niveaux de maîtrise ;
  //   `disciples` : adversaires d'un style à battre avant que son maître accepte le combat.
  combat3d: {
    styles: {
      libre: { nom: 'Lutte libre', cercleM: 9, jambes: true, victoirePoints: null, ecart: 10, sortie: { type: 'point', points: 1 }, chute: { type: 'rien', points: 0 }, projection: [4, 4, 5] },
      greco: { nom: 'Lutte gréco-romaine', cercleM: 9, jambes: false, victoirePoints: null, ecart: 8, sortie: { type: 'point', points: 1 }, chute: { type: 'rien', points: 0 }, projection: [4, 4, 5] },
      plage: { nom: 'Lutte de plage', cercleM: 6, jambes: true, victoirePoints: 3, ecart: null, sortie: { type: 'point', points: 1 }, chute: { type: 'point', points: 1 }, projection: [1, 1, 3] },
      sumo: { nom: 'Sumo', cercleM: 4.55, jambes: true, victoirePoints: null, ecart: null, sortie: { type: 'perd', points: 0 }, chute: { type: 'perd', points: 0 }, projection: ['gagne', 'gagne', 'gagne'] },
      laamb: { nom: 'Laamb', cercleM: 12, jambes: true, victoirePoints: null, ecart: null, sortie: { type: 'rien', points: 0 }, chute: { type: 'perd', points: 0 }, projection: ['gagne', 'gagne', 'gagne'] },
    } as Record<string, { nom: string; cercleM: number; jambes: boolean; victoirePoints: number | null; ecart: number | null; sortie: { type: 'point' | 'perd' | 'rien'; points: number }; chute: { type: 'point' | 'perd' | 'rien'; points: number }; projection: readonly (number | 'gagne')[] }>,
    ascendant: { max: 100, priseReussie: 20, contreReussi: 30, priseSubie: -15, bakk: 15 },
    signal: { ascendantMin: 50, grossePrise: 4, chanceOrGrosse: 0.15 },
    passeport: { niveaux: [1, 3, 6, 10, 15], disciples: 5 },
    // Le Cercle de Poussière (lot 2 ; src/moteur/duel-eclair.ts) : un combat éclair sur la plage, en 3 points ou `dureeS` secondes.
    // Version 2, d'après les retours de Corentin (16/12/2026). Durées en secondes, endurance sur 100 (une carte moyenne).
    // - Attaquer : l'adversaire découvre une zone pendant `ouvertureS` ; elle est rouge (trop tôt) jusqu'à `rouge` (part de
    //   l'ouverture), puis dorée, et dorée brillante à `parfaitS` près autour de `pic` ; `presqueS` après la fermeture : simplement
    //   bloqué. `feinte` : part des ouvertures qui se referment après un éclat doré de `eclatS`, puis la vraie, ailleurs.
    // - Doré : la prise passe avec la chance `passe` du niveau, corrigée par la fatigue (`fatigue`) et la force des cartes.
    //   Brillant : elle passe toujours contre l'ordinateur, et demande `defenses.parfait` zones à un joueur. Les deux épaules (3 points) :
    //   seulement sur un lutteur qui n'est plus en zone verte (un lutteur frais protège son dos), ou par la Grande Prise ; sinon, 1 point. Ratée : `contre` (chance
    //   que l'ordinateur en profite).
    // - Se défendre : des zones à valider l'une après l'autre (`defenses`, selon la taille de la prise quand elle est dorée), chacune
    //   pendant `defenseS` (contre un brillant, `brillantS` fois moins longtemps : presque impossible). `signeS` : il se prépare, on peut encore bouger ; dans les `videS` dernières secondes, il attaque dans le vide.
    // - Prises : leur zone, leur taille, ce qu'elles coûtent. Les scènes où celui qui marque tombe le premier sur le dos ne sont
    //   jamais jouées (Corentin : il perdrait le point). `scenes` : quand la version filmée ne convient pas, la scène qui la remplace
    //   ([prise, version, départ en secondes, rôles échangés]) ; null : elle n'existe pas.
    // - Terrain : de -1 (le joueur a le bord dans le dos) à 1 (l'adversaire) ; au-delà de `bord`, on peut sortir (1 point pour l'autre).
    //   Bloqué, l'attaquant recule de `bloque` ; bloqué en force, c'est le défenseur (`force`) ; une prise qui passe fait gagner `gagne`.
    // - Passivité (1 point pour l'autre) : `part` du temps du duel passée en garde sans attaquer, en cumulé, ou `defenses` attaques
    //   subies de suite sans marquer.
    // - Styles du joueur : mêmes noms que REGLES.cerveau.styles. Ascendant : la jauge de la Grande Prise (pleine à 100).
    duel: {
      // Les règlements (Corentin, 17/12/2026) : la lutte de plage (3 points pour gagner, 45 s ; le sable, et l'option de l'entraînement) et la
      // lutte olympique (lutte libre : 2 points la mise au sol ou le contre, 1 la sortie, 4 les deux épaules, victoire à 10 d'écart, 1 min 30 ;
      // le duel de Malik au club). `style` : les règles de victoire (REGLES.combat3d.styles) ; `points` : ce que vaut chaque événement.
      reglements: {
        plage: { nom: 'Lutte de plage', style: 'plage', dureeS: 45, points: null },
        olympique: { nom: 'Lutte olympique', style: 'libre', dureeS: 90, points: { chute: 2, sortie: 1, plaque: 4 } },
      } as Record<'plage' | 'olympique', { nom: string; style: string; dureeS: number; points: { chute: number; sortie: number; plaque: number } | null }>,
      style: 'plage', dureeS: 45, premiereS: 1, presqueS: 0.25, rouge: 0.36, pic: 0.68, eclatS: 0.16,
      zones: { tete: ['tour-de-hanche'], bras: ['bras-roule'], taille: ['souleve'], jambes: ['double-jambe', 'simple-jambe'] } as Record<'tete' | 'bras' | 'taille' | 'jambes', readonly string[]>,
      prises: {
        'simple-jambe': { taille: 'petite', cout: 12 },
        'double-jambe': { taille: 'moyenne', cout: 15, scenes: { contree: null } },
        'bras-roule': { taille: 'moyenne', cout: 15, scenes: { contree: null } }, // contré, celui qui marque passe dessous, le dos vers le sable
        'tour-de-hanche': { taille: 'grosse', cout: 19, scenes: { ecrasee: ['bras-roule', 'ecrasee', 1.2, false], contree: ['souleve', 'reussie', 0.5, true] } },
        souleve: { taille: 'grosse', cout: 19, scenes: { bloquee: ['double-jambe', 'bloquee', 1.12, false], ecrasee: ['double-jambe', 'ecrasee', 1.12, false], contree: null } },
      } as Record<string, { taille: 'petite' | 'moyenne' | 'grosse'; cout: number; scenes?: Partial<Record<'reussie' | 'bloquee' | 'ecrasee' | 'contree', readonly [string, 'reussie' | 'bloquee' | 'ecrasee' | 'contree', number, boolean] | null>> }>,
      // Quand l'arbitre compte (secondes de clip : le corps touche le sable) ; sinon, au dernier choc de la prise.
      points: { 'double-jambe': { reussie: 3.87 }, 'bras-roule': { ecrasee: 2.95 }, 'poussee-repousser': { reussie: 1.9 } } as Record<string, Partial<Record<string, number>>>,
      fatigue: { verte: 1, orange: 0.85, rouge: 0.6 }, // la chance d'un doré, la largeur du brillant et le temps pour se défendre
      endurance: { parS: 3.4, defense: 1, defenseRatee: 4, ratee: 4, subie: 12, bouger: 9, vide: 12, pression: 8, feinte: 7, grande: 10 },
      // `ratee` : la chance de pouvoir contrer une attaque ratée, avec `contre` zones à valider (au moins 2 : Corentin, 17/12) ; `entreeS` : la
      // caméra se tourne avant la première zone. Un toucher sur une autre zone ne compte pas ; une zone ratée (trop tôt, ou le temps passé)
      // arrête la défense : l'attaque passe (Corentin, 17/12/2026).
      defenses: { parfait: 4, petite: 1, moyenne: 2, grosse: 3, ratee: 0.6, contre: 2, entreS: 0.14, entreeS: 0.4 },
      // La combinaison (Corentin, 17/12/2026) : après la zone qui lance la prise, `zones` zones dorées s'allument sur l'autre, chacune
      // pendant `dureeS`. Toutes validées : la prise vise les deux épaules (3 points, sur un lutteur qui n'est plus en zone verte) ; la
      // première laissée passer sans la toucher : simple mise au sol ; une ratée : l'attaque est ratée. La qualité de l'attaque est la plus
      // basse de ses zones. `ordi` : la chance que Malik réussisse la sienne, selon son niveau.
      combo: { zones: 2, dureeS: 0.8, entreS: 0.15, ordi: [0.2, 0.35, 0.5] as readonly number[] },
      // Malik au club (Corentin, 17/12/2026) : le duel remplace son combat de cartes. Le niveau du duel selon ses victoires du jour (ses
      // 5 paliers, REGLES.malik.paliers, dont il garde la carte) : 1re et 2e : Tranquille, 3e et 4e : Sérieux, 5e : Redoutable.
      malik: [0, 0, 1, 1, 2] as readonly number[],
      // La lutte de plage près du sable (Corentin, 17/12/2026, QCM) : des personnages déjà là proposent un duel de plage (3 points pour gagner),
      // sans gain pour l'instant. `niveau` : index dans `niveaux` ; `modele` : son modèle 3D (le pêcheur n'en a pas encore : l'aventurier) ;
      // `style` : sa façon de lutter ; `lieu` : écrit sur la carte ; `phrase` : ce qu'il dit à la fin.
      plageMonde: {
        'sable-christophe': { niveau: 0, modele: 'christophe', style: 'technicien', lieu: 'Île du Sable · la plage', gagne: 'Bien joué, Coach ! Sur le sable, tu es chez toi.', perdu: 'Le sable, ça s’apprend. On remet ça ?' },
        'port-pecheur': { niveau: 0, modele: 'aventurier', style: 'contreur', lieu: 'Saint-Barth · le port', gagne: 'Hé, pas mal ! Je n’ai plus mes jambes de vingt ans…', perdu: 'Le vieux a encore de la ressource, hein ?' },
        'rival-sable': { niveau: 1, modele: 'rival', style: 'technicien', lieu: 'Île du Sable', gagne: 'Hmpf. Sur le sable, d’accord. Mais ça ne compte pas.', perdu: 'Trop facile. Reviens quand tu sauras lutter pieds nus.' },
      } as Record<string, { niveau: number; modele: string; style: 'attaquant' | 'contreur' | 'technicien'; lieu: string; gagne: string; perdu: string }>,
      videS: 0.35, bougerS: 7, feinterS: 5, reposS: 0.5, apresFeinteS: 0.22,
      initiative: { riposteS: 0.7, auMoinsS: 1.6 }, // après un échange : il riposte vite si le joueur vient d'attaquer sans marquer, ou s'il est mené
      terrain: { bord: 0.65, bloque: 0.4, force: 0.5, passe: 0.7, gagne: 0.3, bouger: 0.5, pivot: 0.6, pression: 0.6, metres: 1.85 },
      passivite: { part: 0.3, defenses: 3, graceS: 3 }, // `graceS` : après une attaque, ces secondes de garde ne comptent pas
      ascendant: { parfait: 45, dore: 30, contre: 40, defense: 25, vide: 10, subie: 10 },
      adaptation: { memoire: 3, parFois: 0.15 }, // il a compris : une zone attaquée souvent s'ouvre moins longtemps, et moins souvent
      styles: {
        attaquant: { nom: 'Presseur', phrase: 'Tu le fais reculer et tu le sors du cercle.', pousse: 1.6, pression: 0.5 },
        contreur: { nom: 'Contreur', phrase: 'Tu défends bien, puis tu punis.', defense: 1.25, contreDore: true, ascendant: 1.5 },
        technicien: { nom: 'Technicien', phrase: 'Tu places de grosses prises au bon moment.', parfait: 1.35, grosse: 0.85 },
      } as Record<'attaquant' | 'contreur' | 'technicien', { nom: string; phrase: string; pousse?: number; pression?: number; defense?: number; contreDore?: boolean; ascendant?: number; parfait?: number; grosse?: number }>,
      // Tranquille (Corentin, 17/12/2026 : « encore trop fort au niveau facile ») : une prise dorée passe presque toujours (95 %, au lieu de
      // 77 % contre la carte de Malik), et il ne contre plus qu'une attaque ratée sur dix.
      niveaux: [
        { nom: 'Tranquille', grade: 1, ouvertureS: 2.2, entreS: [0.6, 1.1], parfaitS: 0.13, passe: 1.05, contre: 0.1, feinte: 0, attaqueS: [2.8, 4.6], signeS: 1.2, defenseS: 1.15, brillantS: 0.5, qualite: { parfait: 0.05, dore: 0.55 }, mord: 0.8, pivot: 0.2 },
        { nom: 'Sérieux', grade: 2, ouvertureS: 1.7, entreS: [0.5, 1], parfaitS: 0.09, passe: 0.7, contre: 0.4, feinte: 0.22, attaqueS: [1.6, 3], signeS: 1, defenseS: 0.92, brillantS: 0.55, qualite: { parfait: 0.14, dore: 0.61 }, mord: 0.65, pivot: 0.35 },
        { nom: 'Redoutable', grade: 3, ouvertureS: 1.28, entreS: [0.4, 0.9], parfaitS: 0.06, passe: 0.56, contre: 0.55, feinte: 0.4, attaqueS: [1, 2.2], signeS: 0.85, defenseS: 0.77, brillantS: 0.6, qualite: { parfait: 0.24, dore: 0.61 }, mord: 0.5, pivot: 0.5 },
      ],
      // À deux, en ligne (Corentin, QCM du 16/12/2026 ; src/moteur/duel-eclair.ts, `duelADeux`). Chacun voit des zones s'ouvrir sur
      // l'autre ; le premier qui touche attaque. L'autre voit le signe pendant `signeS` (il peut tourner), puis valide ses zones. Une
      // feinte se montre comme un signe pendant `feinteS` : s'il réagit (il touche ou tourne), il mord, et la vraie zone s'ouvre pour
      // l'attaquant, déjà dorée, `mordDuree` fois plus longtemps. Largeur des zones : le niveau de la division de chacun (`divisions`,
      // index dans `niveaux` ; un joueur garde celui de sa propre division). La Grande Prise passe à coup sûr, sans signe.
      deux: {
        signeS: 1, feinteS: 0.6, mordDuree: 1.3,
        defense: 1.3, // en ligne, chaque zone de défense dure 30 % de plus qu'avec l'ordinateur (Corentin, 17/12/2026 : « ça va trop vite »)
        brillant: 0.9, // contre une brillante, chaque zone dure encore moins qu'avec l'ordinateur : presque impossible (Corentin)
        graceS: 0.35, // le réseau : à deux, un signe ou une combinaison attend encore ce temps un toucher parti à temps de l'autre téléphone
        // … et une zone de défense, ce temps-là (Corentin, 23/12/2026 : 0,5 au lieu de 0,35). L'aller-retour par le relais prend souvent 0,4 à
        // 0,5 s : en simulation, l'invité arrêtait 13 % des prises, l'hôte 37 % ; avec 0,5, les deux sont à égalité (tests/duel-ligne.test.ts).
        graceDefenseS: 0.5,
        rythme: 1, // le rythme des zones qui s'ouvrent (index dans `niveaux`) est le même pour les deux : sinon le plus fort ouvre plus vite et attaque le premier
        // Le réseau du duel (src/moteur/duel-ligne.ts ; même principe que combatChrono.ligne) : l'hôte fait tourner les règles et
        // tire seul le hasard ; l'invité envoie ses gestes numérotés, avec ce qu'il voyait (l'âge de la zone touchée), et l'hôte tranche.
        ligne: {
          // Messages par seconde. 15 et 20 jusqu'au 23/12/2026 : broker.emqx.io, le premier relais du jeu, jette ce qui dépasse 10 messages
          // par seconde et par téléphone. Ne jamais dépasser 9 (tests/duel-ligne.test.ts).
          envoiHoteHz: 9, envoiInviteHz: 9, pasS: 1 / 60, retardMax: 0.5,
          decalageMax: 0.5, // secondes : un toucher vu plus en retard que ça est ramené à ce retard
          rattrapageS: 0.5, // les deux attaquent presque ensemble : l'hôte peut encore céder la main à l'invité qui a touché avant lui
          sceneMaxS: 9, // une prise ne dure jamais plus : l'hôte reprend sans attendre l'écran de l'invité
          alerteS: 1.5, absenceS: 10, departS: 3, actesMax: 8, faitsMax: 16, tailleMax: 16000,
        },
        divisions: { bronze: 0, argent: 0, or: 1, platine: 1, diamant: 2, maitre: 2 } as Record<string, number>,
      },
    },
    // Le Tapis Libre (lot 5 ; src/moteur/tapis-libre.ts ; Corentin, 17/12/2026) : la lutte libre en 3D, déplacement libre au joystick,
    // trois gros boutons (Jambes, Projection, Pré-action), contre l'ordinateur. Téléphone à l'horizontale. Distances en mètres (un
    // lutteur mesure 1,75 m), temps en secondes, équilibre et endurance sur 100. Les points suivent la lutte libre
    // (REGLES.combat3d.styles.libre : 10 points d'écart). Version 2 du 17/12 (retours de Corentin après son essai sur iPhone).
    tapisLibre: {
      // À deux, en ligne (Corentin, 19/12/2026) : le téléphone qui crée la salle (l'hôte) fait tourner les règles, l'invité envoie
      // son joystick et ses boutons. Règles : src/moteur/tapis-libre-ligne.ts.
      ligne: {
        // Le numéro du dialogue entre les deux téléphones. À augmenter dès que l'état du combat change de forme ou qu'une prise change de
        // nom : deux jeux de versions différentes ne lancent pas le combat, ils le disent. 1 : jusqu'à la 0.137.25 (sans numéro) ;
        // 2 (0.138.0, 24/12/2026) : les positions au sol, les prises qui finissent à plat ventre, le tombé tenu.
        // 3 (0.143.0, 25/12/2026) : la Ceinture en Olympique, l'équité entre l'hôte et l'invité ; 4 (0.144.0) : le combat Olympique en deux
        // périodes, la reprise au sol du Folkstyle. Une version plus ancienne lit « pas la même version ».
        // 5 (0.146.0) : l'accrochage du Contrôle nuque et du Contrôle jambe.
        protocole: 5,
        autreVersion: 'Vos deux jeux n’ont pas la même version. Fermez-les et rouvrez-les tous les deux, puis recommencez.',
        envoiHoteHz: 10, // états du combat envoyés par seconde à l'invité
        // Messages de l'invité par seconde (son joystick, ses boutons). 15 jusqu'au 23/12/2026 : broker.emqx.io, le premier relais du
        // jeu, jette ce qui dépasse 10 messages par seconde et par téléphone. Une commande sur quatre se perdait, par paquets, et le
        // lutteur de l'invité s'arrêtait 43 à 57 fois par minute (mesuré). Ne jamais dépasser 9 (tests/tapis-libre-ligne.test.ts).
        envoiInviteHz: 7.5, jetonsParS: 7.45, jetonsMax: 1.45, // 7,5 messages par seconde au repos (un seul perdu ne coupe pas la marche : 2 × 0,133 s < `commandeMaxS`) ; un bouton ou un virage part au plus vite (jamais plus de 9 dans une seconde)
        // L'équité entre l'hôte et l'invité (25/12/2026), en secondes : voir HoteLibre.egaliser.
        equite: { invite: 0.15, hote: 0.3, solS: 0.3, inviteReflexe: 0, hoteReflexe: 0.15, horsReseauS: 0.1 /* l'attente normale des envois, sans aucun retard de réseau */, besoin: 0.1, duel: 0.4, plus: 0, max: 0.45, attenteS: 0.02 },
        pasS: 1 / 60, // le combat avance par pas de cette durée (comme contre l'ordinateur)
        retardMax: 0.5, // secondes : un téléphone qui a gelé ne rattrape pas plus que ça d'un coup
        alerteS: 1.5, // sans nouvelles de l'autre depuis ce temps : l'écran le dit (« ne répond plus »)
        silenceS: 3, // sans nouvelles de l'invité depuis ce temps : il n'est plus compté là (compte à rebours, revanche)
        // F3 (lot F, 22/12/2026) : le joystick de l'invité ne vaut que ce temps après son arrivée ; au-delà, son lutteur s'arrête
        // (appli suspendue sans prévenir, réseau coupé). Avant : 3 s, et son lutteur sortait du tapis tout seul (1,9 m/s).
        // ≈ 2 à 3 envois : un message perdu ne coupe pas une marche voulue ; comparé à l'enquête : 0,15 à 0,5 s.
        commandeMaxS: 0.3,
        absenceS: 10, // … depuis ce temps : il a quitté le combat, l'autre gagne
        // F3 bis (Corentin, QCM J7 du 22/12/2026) : l'invité quitte l'appli (il l'a dit en partant) ou ne répond plus depuis
        // `alerteS` : l'ordinateur joue à sa place (sa défense devient automatique), jusqu'à son retour ou jusqu'à `absenceS`.
        // Son niveau : un des niveaux de l'ordinateur du Tapis (lutte libre et Folkstyle : 0 à 2 ; style Réflexe : 0 à 12).
        remplacant: { niveau: 1, niveauReflexe: 6 },
        // F3 bis (J8, J9) : celui qui revient après plus de `absenceS` hors de l'appli. Entre amis, le combat ne compte pas ; en
        // classé, c'est un abandon (−7) ; celui qui reste gagne par abandon s'il a reçu le signal du départ (une simple coupure de
        // réseau ne compte pour personne).
        parti: {
          titre: 'Combat interrompu', titreClasse: 'Abandon',
          texte: 'Tu as quitté le jeu trop longtemps : combat interrompu, il ne compte pas.',
          texteClasse: 'Tu as quitté le jeu trop longtemps : c’est un abandon.',
        },
        departS: 3, // compte à rebours une fois les deux joueurs là
        actesMax: 8, // boutons en attente dans un message, au plus
        faitsMax: 24, // derniers événements du combat joints à chaque état (annonces, points, sons)
        tailleMax: 9000, // caractères : un message plus long est ignoré
        fenetrePlusMaxS: 0.6, // style Réflexe : le retard du réseau rendu à la fenêtre de défense de l'invité, au plus
        avanceMaxS: 0.3, // l'invité fait avancer les chronos de l'image reçue de ce temps au plus, en attendant la suivante
        nomMax: 24, texteMax: 40, // longueur des noms et des autres textes venus de l'autre téléphone
        // Ce qui compte (étape 3, Corentin, QCM du 19/12/2026 : quêtes + récompenses ; src/moteur/tapis-deux-compte.ts). Une
        // victoire donne les médailles et les boosters d'une victoire en ligne (plafond du jour par ami), fait avancer les quêtes
        // « en ligne », la quête du jour, les événements et la quête d'histoire « Entre amis ». Connexion perdue : rien ne compte.
        compte: {
          abandonMinS: 60, // une victoire par abandon ne compte qu'après ce temps de combat (sinon : quitter tout de suite = cadeau)
          texteVictoire: 'Victoire comptée : médailles, quêtes, et tes boosters du jour dans ta boîte.',
          texteDefaite: 'Défaite comptée pour tes quêtes.',
          texteRien: 'Ce combat ne compte pas (trop court, ou connexion perdue).',
        },
      },
      style: 'libre', periodes: 2, periodeS: 180,
      // Le tapis : un cercle de 9 m (la zone rouge de passivité fait 1 m de large), le petit cercle d'or au centre. Un pied hors du
      // cercle rouge (le bassin à moins de `piedM` du bord) : 1 point pour l'autre.
      tapis: { rayonM: 4.5, zoneRougeM: 1, centreM: 0.5, piedM: 0.2 },
      // Le bord pendant une prise : toute prise réussie ou contrée, lancée dans le cercle, compte (Corentin, 25/12/2026). `porte` ne sert donc
      // plus au combat, seulement à l'outil des clips et aux tests : l'instant où celui qui la subit a les pieds en l'air. Ses deux pieds sont montés d'au moins `airM` (m) ; un appui de moins de `toucheS` (s de clip) avant la chute ne compte pas. `pasS` : le pas du calcul.
      porte: { airM: 0.04, toucheS: 0.15, pasS: 0.05 },
      depart: { ecartM: 2.2 },
      // Le replacement (sortie, arbitre qui relève, nouvelle période) : le chrono s'arrête, les deux reviennent au centre en marchant
      // (`leverS` : le temps de se relever du sol d'abord), l'arbitre fait signe (`signalS`), puis le chrono et les boutons repartent.
      // `leverDosS` : pareil, quand l'un des deux était sur le dos (il roule d'abord à plat ventre).
      replacement: { vitesseMS: 1.7, leverS: 1.9, leverDosS: 2.3, attenteS: 0.35, signalS: 1.1 },
      // Les positions du combat au sol (Corentin, 24/12/2026 ; src/moteur/sol-positions.ts, affichage : src/monde/sol-positions.ts,
      // scènes : outils/clips/sol.ts). Après une prise à 4 points, il est sur le dos et l'autre se couche en travers ; après une
      // amenée à 2 points, il tombe à plat ventre et l'autre le contrôle de côté. `ventre` : la scène d'une amenée où il tourne
      // pendant la chute. `boucles` : la scène de chaque position (`quatre` : la position de l'arbitre du Folkstyle).
      solPositions: {
        ventre: { 'simple-jambe': 'simple-jambe-ventre', 'double-jambe': 'double-jambe-ventre' } as Record<string, string>,
        boucles: { ventre: 'sol-cote', dos: 'sol-plaque', quatre: 'sol-arbitre' },
        // Les passages d'une position à l'autre : leur scène, la position où ils finissent, de combien la tête a tourné (`tour`, degrés),
        // si l'autre a changé de côté (`cote` : -1) et si les deux ont échangé leurs places. `vitesse` : 1 = la vitesse de la scène.
        mouvements: {
          ceinture: { clip: 'sol-ceinture', fin: 'ventre', tour: 0, cote: -1, echange: false, vitesse: 1 },
          basculer: { clip: 'sol-basculer', fin: 'dos', tour: 0, cote: 1, echange: false, vitesse: 1 },
          sortie: { clip: 'sol-sortie', fin: 'ventre', tour: 0, cote: 1, echange: false, vitesse: 1 },
          ecraser: { clip: 'sol-ecraser', fin: 'dos', tour: 0, cote: 1, echange: false, vitesse: 1 },
          switch: { clip: 'sol-switch', fin: 'ventre', tour: 24, cote: -1, echange: true, vitesse: 1 },
        },
        // Le poids des corps (24/12/2026 ; affichage seulement, ni les règles ni les points ne changent) : la scène d'un essai qui n'a pas
        // passé, selon la position et celui qui essaie (`gestes` : aux boutons, la scène propre à un geste, à plat ventre) ; `effortRate` : de combien
        // sa recharge remonte d'un coup quand il vient de rater (`effortGeste` : pareil, juste après un geste du style Réflexe).
        // `tombe` : la scène du tombé, les épaules clouées.
        efforts: {
          ventre: { dessous: 'sol-pousser', dessus: 'sol-tirer' }, dos: { dessous: 'sol-ponter', dessus: 'sol-peser' }, quatre: { dessous: 'sol-redresser', dessus: 'sol-casser' },
          gestes: { 'sol-pression': 'sol-presser', 'sol-echapper': '', 'sol-switch': '', 'sol-bascule': '', 'sol-ceinture': '' } as Record<string, string>,
        },
        effortRate: 0.4, effortGeste: 0.1, tombe: 'sol-tombe',
        // Se relever au milieu du combat (« Debout ! », Échappement) : le temps des étapes, selon d'où il part.
        // Debout, ils sont à `ecartLeverM` mètres au moins l'un de l'autre.
        leverS: { ventre: 1.7, dos: 2.1, quatre: 1.3 }, ecartLeverM: 1.3,
        // L'attaquant s'installe : personne ne touche la jauge avant `installeS` secondes ; `suiteS` : l'attente après un passage.
        installeS: 0.9, suiteS: 0.3,
        // Lutte libre : projeté sur le dos et pas plaqué, il revient à plat ventre après ces secondes (Corentin, 25/12/2026 : même règle
        // dans les trois styles, « sauf si l'attaquant le bloque »). Le Folkstyle le fait au bout de la mise en danger.
        retourVentreS: 3.6,
        // Le tombé : une fois sur le dos, il y est tenu `tombeS` secondes, le temps que l'arbitre compte ; puis le combat est fini.
        tombeS: 1.6,
        // Un geste au sol qui gagne la période ou le combat : on le voit en entier, puis `verdictS` secondes, avant l'annonce (25/12/2026).
        verdictS: 0.7,
        // Sur le dos (lutte libre) : au cœur de sa zone, celui du dessous sort et se relève d'un coup ; ailleurs dans sa zone, il roule
        // à plat ventre et ça continue au sol.
        sortieDirecte: true,
        // L'affichage. Un corps rejoint sa nouvelle position en `fonduS` secondes, plus `fonduParM` par mètre et `fonduParRad` par radian
        // à parcourir (au plus `fonduMaxS`) ; l'attaquant contourne l'autre en s'écartant de `contourM`, à petits pas (`pasM`, `pasRad`),
        // à genoux (l'instant `parT` de la scène sol-lever) si le chemin dépasse `parDe` (mètres + radians), en `parS` secondes au moins, les genoux pliés dès la première part de `genoux`, dépliés après la seconde.
        // Le relevé : ses `etapes` (secondes de la scène sol-lever), d'où l'on part selon son état ; il se tourne vers l'autre à partir de
        // `tourneDe` (part du relevé) ; `leverRythme` : la durée d'une seconde de scène ; `leverMS` : jamais plus vite vers sa place (m/s). Quand le combat
        // reprend tout de suite (une attaque écrasée), un corps encore au tapis (avant l'étape `deboutDe`) se relève en `deboutS` secondes. `tombeCamera` : la vue pendant le tombé (`hauteur` : devant, derrière) ; `coucheT` : un bassin plus bas que cette
        // part de la taille, à la fin du combat, est encore au tapis.
        // `force` : de combien un lutteur épuisé, puis un lutteur frais, pousse (part du mouvement de la scène).
        affichage: { force: [0.55, 1], fonduS: 0.16, fonduParM: 0.4, fonduParRad: 0.16, fonduParMembre: 0.22, fonduMaxS: 0.85, contourM: 0.25, pasM: 0.45, pasRad: 0.3, parT: 1.65, parDe: 0.9, parS: 0.75, genoux: [0.35, 0.55], etapes: [0, 0.3, 0.6, 0.95, 1.3, 1.65, 2, 2.28, 2.6], tourneDe: 0.35, leverRythme: 0.88, leverMS: 2, deboutS: 0.8, deboutDe: 2, tombeCamera: { hauteur: [0.28, 0.8] as [number, number], loin: 3.7, y: 0.3 }, coucheT: 0.35 },
      },
      // Le corps : on ne se traverse pas ; on court moins vite fatigué.
      distance: { minM: 0.95, maxM: 7 }, vitesseMS: 1.9, recul: { postM: 0.55 },
      // Les trois boutons. Jambes : double jambe jusqu'à `doubleM`, simple jambe au-delà. Pré-action : claquer la tête au contact
      // (jusqu'à `contactM`), tirade de bras de près (jusqu'à `presM`), feinte de loin (jusqu'à `feinteM`). Projection : la suivante
      // de la liste ; après une tirade de bras réussie, la ceinture arrière (il est passé derrière) ; la Grande Prise : `grande`.
      boutons: { doubleM: 1.55, contactM: 1.2, presM: 1.6, feinteM: 3.2, projections: ['tour-de-hanche', 'bras-roule', 'souleve', 'arrache'], apresTirade: 'ceinture-arriere', grande: 'arrache' },
      // L'équilibre (la barre au-dessus de chaque lutteur) : une attaque passe mieux sur un lutteur déséquilibré.
      equilibre: { max: 100, remonteParS: 9, rateeVide: -22, bloquee: -15, projectionBloquee: -28, ecrasee: -30, sprawlVide: -16, postVide: -6, mordu: -32, feinte: -24, tirade: -26, snap: -32, pousse: -12, prepRatee: -8, relever: -10 },
      // L'endurance : trois zones de couleur, comme dans les autres combats ; elle revient en garde, immobile ou presque.
      endurance: { max: 100, remonteParS: 4.5, bougerParS: 1.6, verte: 0.6, orange: 0.3, effet: { verte: 1, orange: 0.88, rouge: 0.68 } },
      // Les attaques. `portee` : la distance (m) entre les deux bassins pour la lancer ; `elanS` : le temps où l'on voit l'attaque
      // partir ; `chance` : la réussite sur un adversaire à l'équilibre plein ; `parEquilibre` : en plus, selon l'équilibre perdu.
      attaques: {
        'simple-jambe': { nom: 'Simple jambe', famille: 'jambes', portee: [0.9, 2.4], elanS: 0.5, cout: 10, chance: 0.24, parEquilibre: 0.45, points: 2 },
        'double-jambe': { nom: 'Double jambe', famille: 'jambes', portee: [0.9, 2.2], elanS: 0.58, cout: 13, chance: 0.22, parEquilibre: 0.5, points: 2 },
        'tour-de-hanche': { nom: 'Tour de hanche', famille: 'projection', portee: [0.8, 1.6], elanS: 0.62, cout: 16, chance: 0.1, parEquilibre: 0.6, points: 4 },
        'bras-roule': { nom: 'Bras roulé', famille: 'projection', portee: [0.8, 1.6], elanS: 0.6, cout: 15, chance: 0.1, parEquilibre: 0.6, points: 4 },
        arrache: { nom: 'Arraché', famille: 'projection', portee: [0.8, 1.6], elanS: 0.66, cout: 18, chance: 0.08, parEquilibre: 0.65, points: 4 },
        // La ceinture arrière filmée finit l'adversaire à plat ventre : une amenée (2 points), pas une projection sur le dos.
        'ceinture-arriere': { nom: 'Ceinture arrière', famille: 'projection', portee: [0.8, 1.6], elanS: 0.62, cout: 14, chance: 0.16, parEquilibre: 0.5, points: 2 },
        souleve: { nom: 'Soulevé', famille: 'projection', portee: [0.8, 1.6], elanS: 0.6, cout: 16, chance: 0.1, parEquilibre: 0.6, points: 4 },
      } as Record<string, { nom: string; famille: 'jambes' | 'projection'; portee: readonly [number, number]; elanS: number; cout: number; chance: number; parEquilibre: number; points: number }>,
      // Les scènes jouées quand la prise n'a pas sa version filmée (le soulevé n'a que sa réussite).
      scenes: { souleve: { bloquee: 'double-jambe', ecrasee: 'double-jambe' } } as Record<string, Partial<Record<'bloquee' | 'ecrasee' | 'contree', string>>>,
      // Les contres joués : seulement ceux où celui qui marque ne tombe pas le premier sur le dos (un test le mesure).
      contres: ['simple-jambe', 'arrache'] as readonly string[],
      // Un lutteur « ouvert » (il a mordu à la feinte, son bras a été tiré, sa tête claquée) : l'attaque suivante passe mieux pendant
      // quelques secondes ; la ceinture arrière encore mieux après la tirade. Très déséquilibré soi-même, on attaque mal.
      ouvert: { chance: 0.15, enchainement: 0.15 }, malus: { equilibreBas: 35, attaqueDesequilibree: 0.12 },
      // La défense automatique (par défaut) : quand l'attaque ne passe pas, le défenseur la bloque ; parfois il l'écrase (jambes), ou
      // la contre s'il est bien en équilibre (2 points).
      // `ecrasee` : il écrase l'attaque et passe derrière, ce qui vaut des points depuis le 25/12/2026 (avant : 0,3 et aucun point ; la part
      // a baissé pour qu'attaquer reste payant, mesuré avec les robots). `passageA` : la part de la scène où le passage est fini.
      auto: { contre: 0.14, ecrasee: 0.1 }, passageA: 0.8,
      // La défense à la main (réglage « expert ») : le bon geste pendant l'élan arrête l'attaque (sprawl contre les jambes, bloquer
      // contre les projections) ; dans la dernière part de l'élan (`orPart`), c'est un contre. Bloquer contre les jambes ne
      // l'arrête qu'une fois sur `postJambes`. Mordre à une feinte (défendre dans `mordS`) coûte plus cher.
      defense: { orPart: 0.35, postJambes: 0.55, sprawlProjection: 0.12, sprawlS: 0.6, postS: 0.45, mordS: 0.55, figeS: 0.55 },
      // Les pré-actions : `chance` de réussir, `ouvertS` : le temps où l'autre reste ouvert, `figeS` : il ne peut rien lancer.
      // `scene` : le morceau du clip joué quand elle réussit (`action`, de `deS` à `jusquaS` secondes de clip). Changer ces secondes :
      // relancer `npx tsx outils/clips/cuire.ts --bassins` (la table des bassins, WBC-06 ; un test le rappelle).
      preparer: {
        feinte: { nom: 'Feinte', elanS: 0.3, chance: 0.55, ouvertS: 1.8, figeS: 0.5, cout: 3 },
        tirade: { nom: 'Tirade de bras', elanS: 0.32, chance: 0.62, ouvertS: 2, figeS: 0.5, cout: 5, scene: { action: 'poussee-bras', deS: 0.5, jusquaS: 2.3 } },
        snap: { nom: 'Tête claquée', elanS: 0.32, chance: 0.68, ouvertS: 2, figeS: 0.85, cout: 5, scene: { action: 'poussee-bas', deS: 0.45, jusquaS: 2.1 } },
      },
      post: { portee: 1.4, cout: 4 }, couts: { sprawl: 5, post: 4, sol: 6 },
      recharges: { attaque: 0.6, defense: 0.35, vide: 0.9 },
      // Les scènes : 20 % plus vite que les vidéos (Corentin, 17/12), et un ralenti quand le corps tombe.
      // Le ralenti est réservé aux grosses prises (Corentin, 18/12/2026, pour la fluidité) : à partir du niveau d'effet `niveauMin` (2 :
      // 4 points, un contre, la Grande Prise).
      vitesse: 1.2, ralenti: { avantS: 0.22, apresS: 0.38, vitesse: 0.35, niveauMin: 2 },
      // L'entrée dans une prise (fluidité, 18/12/2026) : pendant son élan, l'attaquant fonce vers l'autre pour arriver à la distance où
      // la scène filmée commence (au plus `vitesseMS`) ; la prise part de là, sans saut. Si l'autre s'est écarté de plus de
      // `margeM` au-delà de cette distance, l'attaque tombe dans le vide.
      entree: { vitesseMS: 5, margeM: 0.7 },
      // D'un seul tenant (Corentin, 24/12/2026 ; src/moteur/raccords.ts, src/monde/fondus.ts) : affichage seulement. `gardeElanS` : de la garde
      // à l'élan ; `elanPriseS` : de l'élan à sa prise (c'est la même scène qui continue). Le défenseur entre dans la prise quand l'autre
      // est à `entreM` mètres au plus de la distance où elle commence, étalé sur la part `part` de l'élan qui reste (`fonduMinS` au moins) ; devant une
      // feinte, il suit la double jambe jusqu'à sa seconde `feinteS`, comme celui qui la fait. Les contrôles du style Réflexe : le début de la
      // poussée à la tête jusqu'à `nuqueS`. `lancee` : la posture que l'on quitte continue sur sa vitesse, freinée (`frein`, par
      // seconde) ; un membre au plus à `maxRadS` (rad/s) ; plus vite que `sautMS` (m/s) ou `sautRadS`, ou après un trou de `trouS` secondes, c'est un saut : on l'ignore.
      raccords: {
        // La prise mène au sol sans temps mort : `arrivee` : combien de secondes de clip après la chute les corps partent vers leur position au sol
        // (une prise absente attend la fin de sa scène). Chaque instant est mesuré, au milieu d'une plage où les corps ne se traversent pas :
        // tests/tapis-arrivee-sol.test.ts. `arriveeFonduS` : en combien de temps ils quittent le mouvement de la prise.
        arrivee: {
          'tour-de-hanche|reussie': 0.2, 'bras-roule|reussie': 1, 'souleve|reussie': 0.45, 'arrache|reussie': 0.9, 'ceinture-arriere|reussie': 1.05, 'double-jambe|reussie': 0.95,
          'simple-jambe-ventre|reussie': 0.42, 'simple-jambe-tourner-ventre|reussie': 0.42, 'double-jambe-ventre|reussie': 0.25, 'simple-jambe|ecrasee': 0.5, 'double-jambe|ecrasee': 0.35, 'simple-jambe|contree': 0.6, 'arrache|contree': 0.5,
        } as Record<string, number>, arriveeFonduS: 0.3,
        // Une prise bloquée sans scène à elle (src/moteur/emprunt.ts) : il serre en `serreS` secondes jusqu'à la seconde `tient` de sa prise, tire
        // `essais` fois (`monte` secondes de clip de plus), puis lâche à `lacheS` et recule en garde : ses bras se
        // desserrent en `desserreS` secondes ; `elan` : la part du recul faite d'emblée (0 : il démarre lentement, 1 : il part à pleine vitesse).
        emprunt: { souleve: { tient: 1, monte: 0.07, serreS: 0.6, essais: 2, lacheS: 1.75, desserreS: 0.6, elan: 1 } } as Record<string, { tient: number; monte: number; serreS: number; essais: number; lacheS: number; desserreS: number; elan: number }>,
        gardeElanS: 0.2, elanPriseS: 0.1, entreM: 1.3, sortM: 0.1, part: 0.9, fonduMinS: 0.12, feinteS: 0.55, nuqueS: 0.4, provocS: 0.42, lancee: { frein: 8, sautMS: 7, maxRadS: 3, sautRadS: 25, trouS: 0.12 } },
      // Le contact debout (Corentin, 24/12/2026 ; src/moteur/contact-debout.ts, src/monde/contact-debout.ts) : affichage seulement. De près, en
      // garde, les deux s'accrochent : une main sur la nuque de l'autre, l'autre main sur son bras, les têtes collées. `prendM` : ils se
      // prennent à cette distance (m, entre les bassins) tenue `delaiS` secondes, en `prendS` ; ils se lâchent au-delà de `lacheM`, ou dès
      // que l'un des deux fait un geste, en `lacheS`. Les corps se penchent de `min` à `max` (radians) pour que les têtes se touchent à `jeuM`
      // près ; `videM` : pareil sans s'accrocher (ils ne se traversent jamais), `videS` : en combien de temps cela s'installe ; `vite` : jamais plus vite que cela (radians par seconde) ; `regard` : la part que la tête
      // compense. `tendu` : un bras ne se tend jamais plus que cette part ; `brasVite` : il ne
      // tourne jamais plus vite (radians par seconde). `perso` : la part d'une garde
      // personnelle qui disparaît ; `bas` : le bassin descend (m). `nuque` : où va la main droite [depuis le cou, en tailles de corps] ; `biceps` : où va la gauche (`part` :
      // entre l'épaule et le coude) ; `coude` : de quel côté part le coude [dehors, haut, avant] ; `mains` : doigts fermés et poignet plié [gauche, droite]. `lutte` : ils se
      // poussent (penchés de `penche`, tournés de `tourne`, bassin de `haut` mètres), chacun son tour. `front` : front contre
      // front, menton rentré (`tete`), la tête un peu sur le côté (radians). `gestes` : les gestes faits sans lâcher (matraquage et contrôles du
      // Réflexe) : [penche, bassin en mètres, tête] de celui qui tire et de l'autre ; au contrôle jambe, la main gauche va à la `cuisse`.
      contact: {
        prendM: 1.22, lacheM: 1.36, delaiS: 0.1, prendS: 0.35, lacheS: 0.3, tendu: 0.97, brasVite: 11, coude: [0.5, -1, -0.2], min: -0.7, max: 0.3, jeuM: 0.01, videM: 0.005, videS: 0.12, regard: 0.5, vite: 3.5, bas: 0.02, perso: 0.7,
        nuque: { x: 0.075, y: -0.01, z: -0.03 }, biceps: { part: 0.6, jeu: 0.018, dessous: 0.017 }, mains: { doigts: [0.55, 0.45], poignet: [0.1, 0.35] },
        lutte: { penche: 0.035, tourne: 0.07, haut: 0.012, hz: [0.45, 0.31] },
        front: { tete: 0.3, cote: 0.2, tourne: 0.25 }, cuisse: { part: 0.75, jeu: 0.012, vaS: 0.3 },
        gestes: { vif: 16, nuque: { moi: [-0.1, -0.05, 0], lui: [0.22, -0.04, 0.35] }, jambe: { moi: [0.12, -0.13, -0.15], lui: [0.04, 0, 0.1] } },
      },
      // Pendant l'élan, l'attaquant joue le début de sa prise (`part` du tronc commun des issues, `maxS` secondes de clip au plus).
      elan: { part: 0.7, maxS: 0.9 },
      // Les points de la lutte libre. Contre : 2. Grande Prise : 5. Sortie du tapis : 1. Ceinture au sol (`retournement`) : 2. Plaquer celui
      // qu'on vient de projeter sur le dos ne rapporte rien : la projection a déjà compté la mise en danger (Corentin, 25/12/2026).
      points: { contre: 2, passage: 2, grande: 5, sortie: 1, retournement: 2, passivite: 1 },
      // Au sol : une jauge, un curseur qui va et vient (`vitesse` : allers par seconde), une zone dorée par lutteur. Toucher quand le
      // curseur est dans sa zone : celui du dessus ceinture l'autre (2 points) ou le plaque, celui du dessous se relève. La zone s'élargit quand
      // l'autre est déséquilibré, rétrécit avec la fatigue ; celle du dessous grandit avec le temps. Raté : `rateS` d'attente.
      // Sans rien, l'arbitre relève les lutteurs après `maxS`. Tombé : une ceinture ou un plaquage sur un lutteur dans le rouge d'endurance.
      // `reactionIAS` (Corentin, QCM du 23/12/2026, « temps humain, partout ») : au sol, l'ordinateur voit le curseur entrer dans sa
      // zone, puis appuie ce temps-là plus tard, comme un joueur ; trop tard, c'est raté. Avant : il appuyait à l'instant même.
      sol: { maxS: 9, vitesse: 0.95, largeur: { dessus: 0.16, dessous: 0.22 }, releverParS: 0.015, parEquilibre: 0.5, apresRetournement: 0.7, min: 0.07, max: 0.5, rateS: 0.9, tombe: 0.3, retournementsMax: 1, reactionIAS: 0.2, auBordIA: true },
      // La Grande Prise : la jauge monte avec les réussites ; pleine, la prochaine projection passe à coup sûr (5 points).
      grande: { max: 100, amenee: 30, projection: 35, contre: 40, ecrasee: 25, retournement: 20, preparer: 12 },
      // La passivité : sans attaquer pendant `avertiS` secondes debout, un avertissement ; `pointS` de plus, 1 point pour l'autre ;
      // ensuite, l'avertissement suivant revient après `recidiveS` secondes seulement, puis de plus en plus vite (divisé par le nombre de passivités). Une pré-action rend `preparerS` secondes.
      passivite: { avertiS: 30, pointS: 15, recidiveS: 12, fuite: 1.8, loinM: 2.3, preparerS: 8 },
      // Les effets d'une prise réussie (Corentin, 17/12 : « plus surprenant, plus travaillé »), gradués par niveau : 0 pour 1 point,
      // 1 pour 2 points, 2 pour 4 points ou un contre, 3 pour la Grande Prise ou le tombé. L'arrêt doré : tout se fige `arretS`, la
      // salle s'assombrit (`sombre` : la part de lumière en moins, pendant `sombreS`), une onde d'or s'ouvre jusqu'à `ondeM` mètres,
      // l'écran tremble (`secoussePx`, `secousseS`). L'éclaboussure : `gouttes` giclées d'or et de la couleur de celui qui marque.
      // Le coup de projecteur (`projecteur`) : un projecteur sur les lutteurs, des bandes de cinéma, la caméra tourne de `tourDeg`.
      effets: {
        // L'éclat d'un lutteur (réussi, raté, bloqué) : son corps s'illumine `corpsS` secondes, assez peu (`corpsForce`) pour qu'on voie la
        // prise (25/12/2026) ; l'anneau à ses pieds dure `anneauS`.
        eclat: { corpsS: 0.3, corpsForce: 0.7, anneauS: 0.8 },
        arretS: [0, 0, 0.16, 0.26], sombre: [0, 0.3, 0.6, 0.75], sombreS: [0, 0.55, 1.6, 2.2], ondeM: [0, 2.2, 3.4, 4.6], secoussePx: [0, 5, 10, 16], secousseS: [0, 0.25, 0.4, 0.55],
        gouttes: [0, 14, 30, 48], projecteur: [false, false, true, true], tourDeg: [0, 0, 26, 48],
      },
      // La sensation de vitesse d'une prise (essai n° 3, Corentin, 23/12/2026 ; src/moteur/vitesse-geste.ts et src/monde/vitesse-geste.ts) :
      // geste normal, traînée ou étirement. Affichage seulement ; la traînée pour tous (src/page/anim-option.ts). Mesuré le 24/12/2026 sur la séquence ?mesure : en garde et en marche, le point le plus rapide du
      // corps reste sous 1,5 m/s 95 % du temps ; dans la double jambe, le corps entre à 2 à 2,5 m/s et le pied passe à 5,6 m/s.
      vitesseGeste: {
        // L'effet de tous les joueurs (Corentin, 24/12/2026, après essai des trois : « Traînée »).
        joueurs: 'trainee' as 'trainee' | 'etirement',
        // L'effet commence à `seuilMS` (m/s), il est plein à `pleinMS` ; la vitesse est lissée sur `lissageS` ; la force retombe en
        // `retombeS`. Un point qui saute de plus de `sautM` d'un coup (ou va plus vite que `sautMS`) a été replacé : on repart à zéro.
        seuilMS: 0.9, pleinMS: 2.4, lissageS: 0.03, retombeS: 0.15, sautM: 0.5, sautMS: 15,
        // Les os suivis : le tronc d'abord (`etirement.tronc` : combien), puis les membres.
        points: ['Hips', 'Head', 'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand', 'LeftShin', 'RightShin', 'LeftFoot', 'RightFoot'] as readonly string[],
        // La traînée : `echos` copies transparentes du corps entre maintenant et il y a `poseS` secondes, chacune étirée jusqu'à la
        // suivante. `opacite` : celle de la plus proche. `dos` : la peau tournée vers l'arrière du mouvement file jusqu'à la copie d'après
        // (de rien à tout). `derriereM` : la traînée compte comme plus loin de la caméra, d'autant
        // de mètres, pour passer derrière la partie du corps qui la laisse. `images` : poses gardées.
        trainee: { echos: 3, poseS: 0.08, opacite: 0.5, dos: [-0.1, 0.7] as [number, number], derriereM: 0.15, images: 12 },
        // L'étirement : le corps s'allonge de `max` au plus (0,08 : 8 %) dans le sens de son mouvement, autour de son bassin, et s'affine
        // de `affine` × autant ; il suit en `suitS`. Rien sous `piedsM[0]` mètres du tapis (les appuis ne bougent pas), tout au-dessus de
        // `piedsM[1]`. La tête suit sans se déformer.
        etirement: { max: 0.08, affine: 0.4, suitS: 0.05, tronc: 2, piedsM: [0.12, 0.5] as [number, number] },
      },
      // Le style Réflexe (Corentin, 18/12/2026 ; étape 1 : le combat debout ; boutons et rôles revus par Corentin le même jour après
      // essai sur iPhone). Un troisième style à côté de la lutte libre et du Folkstyle : mêmes points que la lutte libre, d'autres
      // commandes. Huit boutons toujours là : Impact 2 jambes, Sprawl, Matraquage, Feinte, Single leg, Contrôle jambe, Hanché,
      // Contrôle nuque (`noms`). La règle : UNE ATTAQUE PASSE SI L'AUTRE NE L'A PAS DÉFENDUE.
      // - La défense est un réflexe : le signal « Maintenant » s'allume à la fin de l'élan adverse ; le bon bouton à ce moment-là
      //   arrête l'attaque (Sprawl contre les jambes, Contrôle nuque contre le hanché). La fenêtre dure `fenetreS` à l'équilibre
      //   plein et rétrécit quand la barre baisse (jusqu'à `fenetreMin` × la fenêtre, barre vide) : on fait baisser sa barre,
      //   puis on attaque. Dans la dernière part `parfait` de la fenêtre : défense parfaite, l'attaquant est grand ouvert.
      //   Sprawler sur un hanché (Corentin, 18/12) : le hanché ne part pas, le défenseur est trop bas ; mais une fois sur `sprawlDos`,
      //   l'attaquant passe dans son dos (ceinture arrière). Le Contrôle nuque, lui, bloque net et punit l'attaquant.
      // - L'ordinateur (défense automatique) défend avec la chance `auto.base` × sa défense ÷ l'attaque de l'autre, × sa barre (de
      //   `auto.min` barre vide à 1 barre pleine), × `auto.ouvert` s'il est contrôlé ou ouvert ; figé, il ne défend pas.
      // - L'Impact 2 jambes part de près comme de loin (`impactM` : sa portée) ; plus loin, le jeu répond « Trop loin ».
      // - Le Hanché ne part que sur un adversaire contrôlé à la nuque (ou dans son dos, ou avec la Grande Prise) : « Pas de contrôle ».
      // - Les contrôles (`controles`) ne marquent pas : le Contrôle jambe (on tient sa jambe) prépare les attaques aux jambes, le
      //   Contrôle nuque (une main sur la nuque, l'autre sur le poignet) prépare le haut du corps. `portee`, `elanS`, `cout`,
      //   `equilibre` : ce que l'autre perd, `tenuS` : le temps où il reste ouvert après une autre attaque que la suite (voir `accroche`).
      // - Le Matraquage (tête et bras tirés fort vers le bas, au contact) et la Feinte allument le signal de sprawl chez
      //   l'adversaire, comme une vraie attaque : s'il sprawle, il a mordu (on peut passer dans son dos).
      // - Les élans sont plus longs (`elan`). Une attaque arrêtée se paie (`puni`) : l'attaquant reste ouvert `ouvertS` secondes
      //   (figé `figeS` ; il ne peut plus attaquer pendant `repliS`, mais il peut défendre), et l'ordinateur en profite plus ou moins
      //   vite selon son niveau (`niveaux[].punit`). Un contrôle raté se paie aussi, `controleRate` fois moins longtemps. Défense parfaite : `parfaitS`, `parfaitEquilibre`.
      // - `seuilBas` : sous cet équilibre, le conseil dit d'attaquer. `erreurS` : un message d'échec au plus toutes les `erreurS`.
      //   `reboursS` : le compte à rebours du départ. `sol` : le combat continue au sol, sauf si le joueur l'éteint (après une amenée, retour au centre).
      // Plus tard (Corentin, 18/12) : d'autres prises se débloquent avec le niveau du joueur, qui pourra changer ses touches (même
      // action, autre animation).
      reflexe: {
        // Les vraies règles (Corentin, 25/12/2026 ; avant : des périodes gagnées à 10 points) : deux périodes de 3 minutes, un seul score,
        // victoire à 10 points d'écart (`STYLES_LUTTE`, comme en lutte libre). À égalité : la plus grosse prise, puis le dernier point ; à
        // 0-0, `orS` secondes de point en or, puis la meilleure endurance.
        periodesS: [180, 180], orS: 30, sol: true, reboursS: 3,
        elan: 1.5, fenetreS: 0.45, fenetreMin: 0.4, parfait: 0.4, sprawlDos: 0.5, impactM: 2.9, seuilBas: 60, erreurS: 0.8, contactM: 1.25,
        // Les points propres à ce style : l'Impact 2 jambes renverse l'autre sur le dos, 4 points (Corentin, 18/12/2026).
        points: { 'double-jambe': 4 } as Record<string, number>,
        // `derriere` : quand l'ordinateur arrête une attaque aux jambes, la part où il passe derrière (2 points) ; un joueur le fait au Sprawl parfait.
        auto: { base: 0.72, min: 0.3, ouvert: 0.45, max: 0.94, derriere: 0.12 },
        // Projeté sur le dos (4 ou 5 points) avec une barre d'équilibre sous `bloqueDos` : il est bloqué en tombant, le tombé se joue tout de
        // suite à la flèche ; sinon il revient aussitôt à plat ventre (Corentin, 25/12/2026). Sans points en plus.
        bloqueDos: 60,
        puni: { ouvertS: 1.9, figeS: 0.3, repliS: 1.9, parfaitS: 2.6, parfaitEquilibre: -20, controleRate: 0.7 },
        // L'ordinateur de ce style : 13 niveaux, de 0 à 12 (Corentin, 18/12/2026), une phrase par niveau. Mêmes réglages que les trois
        // niveaux de la lutte libre (`attaque`, `defense`, `elan`, `attaqueS`, `prepare`, `sol`, `distanceM`), plus `punit` (son envie
        // d'attaquer est multipliée quand l'autre est ouvert) et `rythme` (il attaque moins souvent aux petits niveaux : ici, une
        // attaque non défendue marque toujours). Le niveau 0 attend presque sans attaquer. `niveauDepart` : celui proposé d'abord ;
        // `niveauxDuJeu` : les niveaux donnés aux adversaires du jeu réglés sur 3 niveaux (coachs du Nexus…).
        // Le sol aux boutons (Corentin, 18/12/2026 ; noms choisis par lui) : en style Réflexe, quand le sol est activé, il se joue avec
        // les mêmes boutons que debout, et la même règle : une action passe si l'autre ne l'a pas défendue au signal.
        // DESSOUS : Échapper (bouton Impact : il se relève, aucun point, on reprend debout), Switch (bouton Matraquage : il passe
        // dessus, `points.switch`), Feinte (elle allume le signal « Retenir » de l'autre : s'il mord, il est ouvert), Verrou (bouton
        // Sprawl : au signal, il bloque la Bascule). DESSUS : Bascule (bouton Hanché : elle met l'autre sur le dos, `points.bascule`,
        // puis le tombé se joue à la flèche), Ceinture (bouton Impact, 25/12/2026 : il roule avec lui, `points.ceinture`, et l'autre revient à
        // plat ventre ; `ceintureMax` par passage au sol, puis l'arbitre relève ; même défense que la Bascule), Pression (bouton Matraquage : la barre de l'autre baisse de `pression.equilibre`, chance
        // `pression.chance`), Recul (bouton Sprawl : au signal, il bloque le Switch), Retenir (bouton Contrôle nuque : au signal, il
        // bloque l'Échappée). `elanS` : l'élan de chaque action ; `cout` : son endurance ; `videS` : une défense dans le vide dure
        // `videS` et coûte `videEquilibre`. Sans rien pendant `maxS` secondes, l'arbitre relève les lutteurs.
        // Sur le dos (après une Bascule) : une flèche pour chacun, qui change toutes les `flecheS` secondes. Celui du dessus pousse son
        // joystick dans le sens de la sienne (à `viseCos` près) pour tenir : `tombeS` secondes tenues, c'est le tombé, qui gagne le
        // combat ; sans viser, il tient quand même `tenirSans` fois moins vite. Celui du dessous pousse dans le sens de la sienne
        // pour faire le pont : `pontS` secondes, il est dégagé. Au bout de `dangerMaxS` secondes, l'arbitre arrête la mise en danger.
        // Dégagé ou arrêté par l'arbitre : les lutteurs sont relevés et reviennent au centre (une seule mise sur le dos par passage au sol).
        solBoutons: {
          maxS: 12, elanS: { 'sol-echapper': 0.8, 'sol-switch': 0.75, 'sol-bascule': 0.85, 'sol-ceinture': 0.8, 'sol-feinte': 0.35, 'sol-pression': 0.4 } as Record<string, number>,
          cout: { 'sol-echapper': 8, 'sol-switch': 10, 'sol-bascule': 11, 'sol-ceinture': 10, 'sol-feinte': 3, 'sol-pression': 5 } as Record<string, number>,
          points: { switch: 1, bascule: 2, ceinture: 2 }, // le Switch : 1 point, comme en vrai (2 en Folkstyle ; Corentin, 25/12/2026)
          ceintureMax: 2, pression: { chance: 0.65, equilibre: -30, figeS: 0.5 }, feinte: { ouvertS: 1.8, equilibre: -22 },
          videS: 0.5, videEquilibre: -8, puniS: 1.6,
          flecheS: 0.9, viseCos: 0.6, tombeS: 2.6, tenirSans: 0.1, pontS: 0.8, dangerMaxS: 5,
          noms: { 'sol-echapper': 'Échapper', 'sol-switch': 'Switch', 'sol-feinte': 'Feinte', 'sol-verrou': 'Verrou', 'sol-bascule': 'Bascule', 'sol-ceinture': 'Ceinture', 'sol-pression': 'Pression', 'sol-recul': 'Recul', 'sol-retenir': 'Retenir' } as Record<string, string>,
        },
        // La Provocation (Corentin, 18/12/2026 ; dans les trois styles depuis le 25/12/2026) : le lutteur joue sa célébration en plein combat, `dureeS` secondes. Pendant ce temps il
        // ne bouge pas et ne défend pas ; toucher une autre action (un Sprawl, une attaque) l'interrompt aussitôt et lance cette
        // action. S'il va au bout sans être pris ni l'interrompre, sa jauge de Grande Prise gagne `grande`.
        // `rechargeS` : le temps avant de pouvoir recommencer.
        provocation: { dureeS: 1.8, grande: 15, rechargeS: 6 },
        // L'essai d'une prise du glossaire, contre un partenaire d'entraînement : il ne défend presque pas (`defense`), ses attaques
        // sont lentes (`elan`) et reviennent toutes les `attaqueS` secondes dans les fiches de défense. Pas de score ni de chrono.
        essai: { defense: 0.02, elan: 1.5, attaqueS: 3.4 },
        niveauDepart: 1, niveauxDuJeu: [2, 6, 10],
        niveaux: [
          { nom: 'Niveau 0', phrase: 'Il attend : découvre tes boutons.', attaque: 0.60, defense: 0.50, elan: 1.50, attaqueS: [4.6, 7.0], prepare: 0.08, sol: 0.20, distanceM: 1.90, punit: 1.0, rythme: 0.12 },
          { nom: 'Niveau 1', phrase: 'Il attaque rarement, et lentement.', attaque: 0.67, defense: 0.71, elan: 1.45, attaqueS: [4.3, 6.7], prepare: 0.14, sol: 0.25, distanceM: 1.88, punit: 5.4, rythme: 0.44 },
          { nom: 'Niveau 2', phrase: 'Il commence à défendre.', attaque: 0.74, defense: 0.82, elan: 1.41, attaqueS: [4.1, 6.3], prepare: 0.21, sol: 0.31, distanceM: 1.86, punit: 8.1, rythme: 0.50 },
          { nom: 'Niveau 3', phrase: 'Il attaque un peu plus souvent.', attaque: 0.81, defense: 0.91, elan: 1.36, attaqueS: [3.8, 6.0], prepare: 0.27, sol: 0.36, distanceM: 1.84, punit: 10.5, rythme: 0.56 },
          { nom: 'Niveau 4', phrase: 'Il prépare parfois ses attaques.', attaque: 0.88, defense: 0.99, elan: 1.32, attaqueS: [3.6, 5.6], prepare: 0.34, sol: 0.42, distanceM: 1.82, punit: 12.6, rythme: 0.62 },
          { nom: 'Niveau 5', phrase: 'Il punit tes attaques arrêtées.', attaque: 0.95, defense: 1.06, elan: 1.27, attaqueS: [3.3, 5.2], prepare: 0.40, sol: 0.47, distanceM: 1.80, punit: 14.5, rythme: 0.68 },
          { nom: 'Niveau 6', phrase: 'Un vrai lutteur de club.', attaque: 1.02, defense: 1.13, elan: 1.23, attaqueS: [3.0, 4.9], prepare: 0.47, sol: 0.52, distanceM: 1.77, punit: 16.4, rythme: 0.74 },
          { nom: 'Niveau 7', phrase: 'Il défend bien : prépare avant d’attaquer.', attaque: 1.10, defense: 1.19, elan: 1.18, attaqueS: [2.8, 4.5], prepare: 0.53, sol: 0.58, distanceM: 1.75, punit: 18.1, rythme: 0.80 },
          { nom: 'Niveau 8', phrase: 'Ses attaques partent vite.', attaque: 1.17, defense: 1.24, elan: 1.13, attaqueS: [2.5, 4.2], prepare: 0.59, sol: 0.63, distanceM: 1.73, punit: 19.8, rythme: 0.86 },
          { nom: 'Niveau 9', phrase: 'Il ne te laisse plus souffler.', attaque: 1.24, defense: 1.30, elan: 1.09, attaqueS: [2.3, 3.8], prepare: 0.66, sol: 0.69, distanceM: 1.71, punit: 21.4, rythme: 0.92 },
          { nom: 'Niveau 10', phrase: 'Niveau national.', attaque: 1.31, defense: 1.35, elan: 1.04, attaqueS: [2.0, 3.5], prepare: 0.72, sol: 0.74, distanceM: 1.69, punit: 23.0, rythme: 0.98 },
          { nom: 'Niveau 11', phrase: 'Presque sans faute.', attaque: 1.38, defense: 1.40, elan: 1.00, attaqueS: [1.8, 3.1], prepare: 0.79, sol: 0.80, distanceM: 1.67, punit: 24.5, rythme: 1.04 },
          { nom: 'Niveau 12', phrase: 'Le champion : chaque erreur se paie.', attaque: 1.45, defense: 1.45, elan: 0.95, attaqueS: [1.5, 2.8], prepare: 0.85, sol: 0.85, distanceM: 1.65, punit: 26.0, rythme: 1.10 },
        ],
        noms: { 'double-jambe': 'Impact 2 jambes', 'simple-jambe': 'Single leg', 'tour-de-hanche': 'Hanché', snap: 'Matraquage', feinte: 'Feinte', 'controle-jambe': 'Contrôle jambe', 'controle-nuque': 'Contrôle nuque', sprawl: 'Sprawl' } as Record<string, string>,
        controles: {
          'controle-jambe': { nom: 'Contrôle jambe', portee: 1.8, elanS: 0.4, tenuS: 2.2, cout: 6, equilibre: -16, suite: 'simple-jambe', parade: 'sprawl', contre: false, tientM: 0.9, 
            tenue: { clip: 'jambe-tenue', prendS: 0.25, vite: [0.7, 1.7], gardeS: 1.1, souffle: [0.1, 0.25], suites: { 'simple-jambe': { clip: 'jambe-tenue-single', aS: 0.6, sceneS: 3.5 }, 'double-jambe': { clip: 'double-jambe-soulevee', aS: 0.55 } } } },
          'controle-nuque': { nom: 'Contrôle nuque', portee: 1.5, elanS: 0.36, tenuS: 1.9, cout: 5, equilibre: -14, suite: 'tour-de-hanche', parade: 'nuque', contre: true, tientM: 1.15 },
        } as Record<string, { nom: string; portee: number; elanS: number; tenuS: number; cout: number; equilibre: number; suite: string; parade: 'sprawl' | 'nuque'; contre: boolean; tientM: number; tenue?: { clip: string; prendS: number; vite: [number, number]; gardeS: number; souffle: [number, number]; suites: Record<string, { clip: string; aS: number; sceneS?: number }> } }>,
        // L'accrochage (Corentin, 25/12/2026) : un contrôle au contact prend toujours, sauf si l'autre attaque. Il tient jusqu'à la prise,
        // jusqu'à ce que l'autre se dégage (Sprawl ou Contrôle nuque : `effortS` secondes d'effort), ou `dureeS` secondes au plus.
        // - La prise du contrôle (`suite` : Hanché à la nuque, Single leg à la jambe) passe à coup sûr si l'autre n'a pas défendu ;
        //   pendant son effort, elle se défend comme d'habitude. Dégagé : celui qui tenait n'attaque plus pendant `repliS` et
        //   reste ouvert `ouvertS`.
        // - Jambe tenue : celui qui tient emmène les deux, jusqu'à la sortie (`vitesseMS`). À la nuque (`contre`), les deux poussent :
        //   0,5 à endurance égale, plus ou moins `parEndurance` × l'écart d'endurance (de `forceMin` à 1) ; pousser coûte `coutParS`.
        // - Tenu à la nuque, il contre avec son Hanché s'il a plus d'endurance ; sinon il échoue et attend `echecS`.
        // - `tientM` : la distance où ils se tiennent, rejointe à `serreMS` ; `ecarteM` : le pas de recul de chacun à la fin ; `allure` :
        //   le pas montré à l'écran.
        // - `tenue` (jambe ; Corentin, 25/12/2026 : « une rentrée dans les jambes, et je garde la jambe entre mes jambes en étant debout ») :
        //   l'élan est l'entrée de la Single leg ; puis, dans `clip`, il attrape la jambe à genoux jusqu'à `prendS`, puis se relève jusqu'à
        //   `gardeS`, la jambe entre les siennes (`vite` : secondes de clip par seconde, avant et après `prendS`). `souffle` : de combien il plie sur place, puis en marchant (secondes de clip).
        //   `suites` : les prises qui partent de là sans la lâcher. Pendant leur élan, `clip` jusqu'à `aS` ; puis la scène de la prise repart de sa
        //   seconde `sceneS`, ou (Impact : il attrape la deuxième jambe et le soulève) ce clip continue (`prisesChoisies.tenue`).
        // - L'ordinateur, du niveau 0 au 12 : `vite` : la part des fois où il se dégage tout de suite (après `viteS`, sinon `lentS`) ;
        //   `suiteS` : le temps avant sa prise quand il tient ; `contreP` : la part des fois où il contre, s'il est plus endurant.
        accroche: {
          dureeS: 5, effortS: 0.5, repliS: 1.3, ouvertS: 1, echecS: 0.6, vitesseMS: 1.1, parEndurance: 1.5, forceMin: 0.1, coutParS: 3, serreMS: 1.6, ecarteM: 0.3, allure: 0.6,
          ia: { vite: [0.6, 1], viteS: [0, 0.22], lentS: [0.8, 2.4], suiteS: [2, 0.45], contreP: [0, 0.7] },
        },
      },
      // Le Folkstyle (lutte universitaire des États-Unis ; Corentin, 17/12/2026) : le même combat, les mêmes boutons, d'autres règles.
      // Trois périodes courtes (`periodesS`) ; 15 points d'écart ; à égalité, une mort subite de `mortSubiteS` secondes.
      // Toute amenée au sol vaut 3 points (un contre aussi). Au sol, on ne relève pas les lutteurs : celui du dessous s'échappe
      // (1 point) ou renverse l'autre (2 points : toucher dans le cœur de sa zone, `coeur` : la part du milieu) ; celui du dessus
      // ceinture l'autre et roule avec lui (2 points, il revient à plat ventre) ou, au cœur de sa zone, le renverse sur le dos : tenu
      // `secondesS` secondes, 2, 3 ou 4 points, et le tombé possible (Corentin, 25/12/2026 : deux actions distinctes). Une projection sur le dos met tout de suite en danger ;
      // la Grande Prise aussi, avec `grandeS` secondes d'avance. Pendant le danger, la zone du dessous est réduite (`zone`) ; après
      // chaque danger, celle du dessus rétrécit (`apres`). Tenu jusqu'au bout sur un lutteur dans le rouge : tombé (`tombe`).
      // Le temps de contrôle : `controleS` secondes passées dessus de plus que l'autre : 1 point à la fin.
      // Au début de la 2e période, un tirage au sort dit qui choisit sa position (debout, dessus, dessous) ; l'autre choisit en 3e.
      // Dessus sans rien tenter `solPassif.avertiS` secondes : avertissement ; `pointS` de plus : 1 point pour l'autre.
      // Sortir du tapis ne donne pas de point : un avertissement la première fois, puis 1 point (fuite du tapis).
      folk: {
        periodesS: [90, 60, 60], ecart: 15, mortSubiteS: 60,
        points: { amenee: 3, passage: 3, contre: 3, echappement: 1, renversement: 2, ceinture: 2, danger: [2, 3, 4], controle: 1, passivite: 1, fuite: 1 },
        danger: { secondesS: [2, 3, 4], grandeS: 2, zone: 0.75, apres: 0.6, tombe: 0.6 }, coeur: 0.3, controleS: 30,
        // La jauge du sol : les zones sont plus étroites qu'en lutte libre au début (on ne s'échappe pas tout de suite) ; celle du
        // dessous grandit de `parS` par seconde passée dessous.
        largeur: { dessus: 0.12, dessous: 0.08, parS: 0.018 },
        solPassif: { avertiS: 10, pointS: 6 }, choixIaS: 1.4, choixS: 10, // `choixS` : sans choix de position après ces secondes, on reprend debout
      },
      // Les conseils (voyants des boutons) : la chance d'une attaque est « verte » à partir de `vert`, « orange » à partir de `orange`.
      conseil: { vert: 0.55, orange: 0.36, bordM: 1.1 },
      // L'ordinateur. `attaque`, `defense` : ses atouts (1 : comme le joueur ; une attaque réussit selon attaque de l'un / défense de
      // l'autre ; plus tard, la carte du lutteur) ; `elan` : ses attaques partent plus lentement (lisibles) ; `attaqueS` : le temps
      // entre deux attaques ; `prepare` : la part des attaques qu'il prépare ; `sol` : sa précision à la jauge.
      niveaux: [
        { nom: 'Niveau 1', attaque: 0.7, defense: 0.7, elan: 1.4, attaqueS: [3.5, 6], prepare: 0.25, sol: 0.3, distanceM: 1.9 },
        { nom: 'Niveau 2', attaque: 1.1, defense: 1.08, elan: 1.2, attaqueS: [2.8, 4.8], prepare: 0.5, sol: 0.55, distanceM: 1.8 },
        { nom: 'Niveau 3', attaque: 1.35, defense: 1.3, elan: 1.05, attaqueS: [2.2, 4], prepare: 0.7, sol: 0.75, distanceM: 1.7 },
      ],
      // Le Tapis Libre dans le monde (D1, Corentin, 22/12/2026 : les combats principaux du monde passent au tapis ; règles :
      // src/moteur/tapis-monde.ts). Étape 1 (QCM du 22/12/2026) : le seul combat de Cocoach au bunker (missions 19 et 20).
      // `combats` : les combats du monde joués sur le tapis (les autres restent en combat BD, REGLES.combatBD).
      // `monLutteur` (réponse 2 a) : le niveau de Mon lutteur donne un petit avantage plafonné, dans ces combats seulement (le Tapis
      // Libre du menu, l'Entraînement, le Tapis à deux et le classé restent « adresse seule ») : +`parNiveau` d'attaque et de défense
      // par niveau au-dessus du 1, au plus +`plafond` (atteint au niveau 21). Pour comparer : l'ordinateur au niveau 3 a +35 % et +30 %.
      // `cocoach` : sa force est imposée par la mission, en lutte libre (ni le choix des règles ni celui du niveau) : l'épreuve
      // (mission 19, grade 3) au niveau 2 du tapis (indice 1), le combat de champion (grade `gradeChampion` et plus) au niveau 3.
      // Étape 2 (accords de nuit de Corentin, 23/12/2026 : « D1 étape 2 » ; New York après la séance iPhone : « Oui ») : les grands adversaires
      // passent au tapis : gardiens des ponts, Rival, Toto, Île des Lutteurs, champions des arènes de New York, duels des missions
      // des USA. `folk` : ceux qui se jouent en Folkstyle (les USA) ; les autres en lutte libre. `niveauParBD` : le niveau du
      // tapis (0 à 2) qui remplace celui de l'ordinateur du combat BD, imposé (ni règles ni niveau à choisir). `revancheJamais` :
      // un seul combat par jour ou par semaine (pas de revanche, même perdu, comme le combat BD). `secours` : le modèle 3D d'un
      // adversaire sans modèle à lui sur le tapis (REGLES.combatBD.persoSecours) ; `coachSecours` : le coach du bord du tapis quand
      // l'adversaire est Cocoach lui-même (sinon deux Cocoach). `modelesLegers` : les modèles allégés (hors de
      // REGLES.monde.modeles.detailles) allumés quand même sur le tapis, un par un, après les avoir vus dans les prises et au sol :
      // Tengiz et Pedro, les gardiens des deux premiers ponts (Corentin, 23/12/2026).
      monde: {
        combats: ['cocoach', 'gardien', 'rival', 'toto', 'ile', 'arene', 'duel'] as readonly string[],
        folk: ['arene', 'duel'] as readonly string[],
        niveauParBD: { facile: 0, normal: 1, fort: 2 } as Record<string, number>,
        revancheJamais: ['toto', 'ile'] as readonly string[],
        secours: 'mannequin-bleu', coachSecours: 'coachdavilutte', modelesLegers: ['tengiz', 'pedro'] as readonly string[],
        // Sur le tapis seulement : les mêmes personnes sous un autre nom aux USA (silhouettes dans le monde de New York).
        modeleParPerso: { 'ny-rival': 'rival', 'ny-cocoach': 'cocoach' } as Record<string, string>,
        monLutteur: { parNiveau: 0.005, plafond: 0.1 },
        cocoach: { mode: 'libre' as const, epreuve: 1, champion: 2, gradeChampion: 4, sortie: 'Retour au bunker' },
        textes: {
          avantage: 'Ton lutteur, niveau {n} : +{p} % en attaque et en défense.',
          sansAvantage: 'Ton lutteur, niveau {n} : chaque niveau lui donnera +{pas} % en attaque et en défense (jusqu’à +{max} %).',
        },
      },
      // J11 (Corentin, QCM du 22/12/2026) : à l'ouverture, « Le tapis se déroule… » attend aussi les 39 prises (≈ 450 Ko), pour
      // qu'aucune n'arrive en plein combat ; au plus `prisesMaxS` secondes de plus (un réseau lent n'empêche jamais de jouer : les
      // prises manquantes continuent d'arriver en fond, comme avant).
      // WBC-05 (Corentin, 22/12/2026) : l'écran de chargement n'est jamais sans sortie. Après `sortieS` secondes, « Retour » apparaît
      // sous « Le tapis se déroule… » (le chargement continue) ; si la 3D ne démarre pas, `echec` remplace le texte, avec
      // « Réessayer » et « Retour ». À deux, partir avant le coup d'envoi ne compte rien, pour personne.
      chargement: { prisesMaxS: 4, sortieS: 10,
        echec: { titre: 'Le tapis ne s’ouvre pas', texte: 'Ton téléphone n’arrive pas à afficher la 3D : ferme d’autres applis ou redémarre le navigateur, puis réessaie.',
          texteReseau: 'Le tapis n’a pas pu se charger : vérifie ta connexion internet, puis réessaie.' } },
      // La séquence officielle de mesure (Corentin, 22/12/2026, lot F2.2 ; src/moteur/tapis-libre-mesure.ts) : `dureeS` secondes de
      // lutte libre par pas de `pasS`, les deux lutteurs pilotés par le script, toujours identiques, pour mesurer la fluidité avant et
      // après une correction (WBC-04). Neuf tranches (`tranches`), notées chacune de 1 à 5 par le directeur créatif. Les instants
      // ci-dessous sont comptés depuis le début de leur tranche. `hasard` : le tirage rendu à chaque fois (0 : tout ce qui est tenté
      // réussit, comme dans le premier combat guidé). `gain` : le joystick pousse de `gain` par mètre d'écart avec le point visé.
      // Les gardes personnelles (essai n° 2, Corentin, 23/12/2026 ; src/monde/gardes-perso.ts) : par modèle 3D. Affichage seulement.
      // La garde relevée sur les vidéos reste la base : ces écarts s'y ajoutent, le bassin garde sa place au sol et les pieds restent au
      // tapis (src/moteur/gardes-perso.ts). Longueurs en mètres du tapis, angles en radians, `hz` : tours par seconde, `phase` : en tours.
      // Les pièces (bras, buste, tête…) : mêmes noms et même sens que les poses du jeu. `pieds`, `talons` : [gauche (derrière), droit (devant)].
      gardesPerso: {
        // `fonduS` : elle s'installe en autant de secondes. `sautS` : au-delà, la seconde du clip a sauté (il recommence), ce n'est pas du
        // temps passé. `jambeTendue` : jamais une jambe plus tendue que cette part. `semelle` : les angles du pied (`de`, `a` : pointe vers
        // le bas ; `tranche` : sur le côté) où l'on cherche les points de la semelle qui touchent ; `pointe` : le pied sur sa pointe.
        // `appuisClip` : où la garde commune pose les pieds [vers sa gauche, vers l'avant] depuis l'aplomb du bassin (mesuré dans
        // public/clips/garde-base.json).
        commun: { fonduS: 0.45, sautS: 0.25, jambeTendue: 0.97, semelle: { de: -0.6, a: 1.2, n: 13, tranche: 0.25, pointe: 0.4 }, appuisClip: [[0.2, -0.418], [-0.173, 0.276]] as readonly (readonly [number, number])[] },
        modeles: {
          // La garde haute : Cocoach, le coach. Droit, grand, patient : il attend, les mains hautes devant lui.
          cocoach: {
            haut: 0.09, penche: -0.5, pieds: [[0.17, -0.25], [-0.15, 0.2]], talons: [-0.1, 0],
            pieces: { buste: -0.18, tete: 0.66, brasGauche: 0, brasDroit: 0.2, avantBrasGauche: 0.24, avantBrasDroit: -0.24, ecarteBrasGauche: 0.3, ecarteBrasDroit: 0.34, mainGauche: 0.45, mainDroite: 0.45 },
            mouvements: [
              { quoi: 'haut', amp: 0.006, hz: 0.27, phase: 0 }, { quoi: 'roule', amp: 0.02, hz: 0.19, phase: 0.2 }, { quoi: 'tourneBuste', amp: 0.05, hz: 0.19, phase: 0 },
              { quoi: 'brasDroit', amp: 0.07, hz: 0.31, phase: 0 }, { quoi: 'avantBrasDroit', amp: 0.1, hz: 0.31, phase: 0.55 },
              { quoi: 'brasGauche', amp: 0.05, hz: 0.31, phase: 0.4 }, { quoi: 'avantBrasGauche', amp: 0.08, hz: 0.31, phase: 0.9 },
            ],
          },
          // La garde basse : Pedro, coach de jiu-jitsu brésilien (« au sol, tout de suite ! »). Genoux très fléchis, dos penché, les mains
          // près du tapis ; ramassé comme un ressort, prêt à bondir.
          pedro: {
            haut: -0.24, penche: 0.24, pieds: [[0.27, -0.34], [-0.26, 0.3]], talons: [0.12, 0.16],
            pieces: { buste: 0.12, tete: -0.24, brasGauche: 0.42, brasDroit: 0.62, avantBrasGauche: -0.55, avantBrasDroit: -0.6, ecarteBrasGauche: 0.22, ecarteBrasDroit: 0.22, mainGauche: 0.3, mainDroite: 0.3, vrilleJambeGauche: 0.15, vrilleJambeDroite: 0.15 },
            mouvements: [
              { quoi: 'haut', amp: 0.013, hz: 0.75, phase: 0 }, { quoi: 'penche', amp: 0.025, hz: 0.75, phase: 0.5 }, { quoi: 'talons', amp: 0.05, hz: 0.75, phase: 0.05 },
              { quoi: 'brasDroit', amp: 0.09, hz: 0.75, phase: 0.1 }, { quoi: 'brasGauche', amp: 0.09, hz: 0.75, phase: 0.6 }, { quoi: 'tourneBuste', amp: 0.05, hz: 0.375, phase: 0 },
            ],
          },
          // La garde mobile : Enzo Varga, le Rival, jeune prodige. Léger, sur la pointe des pieds, il ne tient pas en place.
          rival: {
            haut: 0.045, penche: -0.22, pieds: [[0.18, -0.26], [-0.17, 0.2]], talons: [0.2, 0.22],
            pieces: { buste: -0.1, tete: 0.3, brasGauche: -0.2, brasDroit: 0.3, avantBrasGauche: 0.6, avantBrasDroit: -0.05, ecarteBrasGauche: 0.16, ecarteBrasDroit: 0.14, mainGauche: 0.3, mainDroite: 0.3 },
            mouvements: [
              { quoi: 'haut', amp: 0.024, hz: 2.5, phase: 0 }, { quoi: 'talons', amp: 0.13, hz: 2.5, phase: 0 },
              { quoi: 'tourneBuste', amp: 0.17, hz: 0.625, phase: 0.1 }, { quoi: 'tourneTete', amp: -0.14, hz: 0.625, phase: 0.1 }, { quoi: 'inclineBuste', amp: 0.07, hz: 0.625, phase: 0.35 },
              { quoi: 'brasDroit', amp: 0.22, hz: 1.25, phase: 0 }, { quoi: 'avantBrasDroit', amp: 0.3, hz: 1.25, phase: 0.55 },
              { quoi: 'brasGauche', amp: 0.2, hz: 1.25, phase: 0.45 }, { quoi: 'avantBrasGauche', amp: 0.26, hz: 1.25, phase: 0 },
            ],
            pas: { periodeS: 1.6, dureeS: 0.32, hautM: 0.06, talon: 0.25, roule: 0.08, basculeS: 0.35 },
          },
        } as Record<string, { haut: number; penche: number; pieds: readonly (readonly [number, number])[]; talons: readonly number[]; pieces: Record<string, number>;
          mouvements: readonly { quoi: string; amp: number; hz: number; phase: number }[]; pas?: { periodeS: number; dureeS: number; hautM: number; talon: number; roule: number; basculeS: number } }>,
      },
      // WBC-ANIM, étape 1 (prototype à juger, 23/12/2026 ; src/moteur/anim-couches.ts et src/monde/anim-couches.ts) : debout, en
      // garde, une animation calculée par-dessus les clips relevés (inchangés). Affichage seulement : aucune règle ne la lit.
      // Éteinte par défaut, réservée à l'administrateur (src/page/anim-option.ts). Longueurs en mètres du tapis, angles en
      // radians, temps en secondes, `omega` : la raideur d'un ressort (par seconde), `zeta` : son amortissement (1 : sans rebond).
      // Les finitions (WBC-ANIM, étape 2 ; Corentin, 23/12/2026) : une prise réussie se montre de plusieurs façons, chacune à son tour
      // (src/moteur/finitions.ts). Affichage seulement, avec la même option que `animCouches`. La prise relevée sur ses vidéos en premier.
      // `reculS` : en ligne, l'âge d'une scène peut reculer d'autant sans que ce soit une nouvelle scène.
      finitions: { version: 'reussie', reculS: 0.5, clips: { 'simple-jambe': ['simple-jambe', 'simple-jambe-tourner', 'simple-jambe-renverser'], 'simple-jambe-ventre': ['simple-jambe-ventre', 'simple-jambe-tourner-ventre', 'simple-jambe-renverser-ventre'] } as Record<string, readonly string[]> },
      animCouches: {
        // L'option (éteinte par défaut, administrateur seulement ; src/page/anim-option.ts) : le réglage gardé sur l'appareil, et son texte.
        option: { cle: 'wbc-anim-couches', interrupteur: 'Animation des lutteurs (essai)' },
        // La vitesse et l'accélération lues sur la place des lutteurs (lissées) ; une place qui saute de plus de `sautM` : on repart à 0.
        vitesseS: 0.08, accelS: 0.12, sautM: 0.3, vitesseMaxMS: 3,
        // La couche entre et sort en fondu (`poidsS`), pour ne jamais sauter d'une pose à l'autre.
        poidsS: 0.25,
        // Le pivot : le bassin et les pieds suivent le cap avec un léger retard, le buste et la tête d'abord (torsion, au plus `torsionMax`).
        cap: { omega: 15, zeta: 1 }, torsionMax: 0.6, teteMax: 0.3, teteDuBuste: 0.45,
        // En pas chassé, les hanches tournent vers où il va (`parMS` par m/s de côté, au plus `max`) ; le buste reste face à l'autre.
        hanches: { parMS: 0.2, max: 0.32, omega: 8, zeta: 0.9 },
        // Penché dans l'accélération (`parMS2` par m/s²) ; au freinage, en arrière ; un léger rebond à l'arrêt (zeta < 1).
        // 1 bis (ChatGPT, 23/12 vers 3 h 10 : « rebond au freinage −20 % ») : zeta 0,5 → 0,55, le rebond passe de 16 % à 13 %.
        penche: { parMS2: 0.018, avantMax: 0.2, arriereMax: 0.16, omega: 10, zeta: 0.55 },
        roule: { parMS2: 0.012, max: 0.12, omega: 10, zeta: 0.5 },
        // Le bassin descend quand l'autre est proche (`procheM` : de loin à près, jusqu'à `procheMax`), au freinage et quand l'autre
        // fonce sur lui (`approcheParMS` par m/s qui se rapproche), au plus `max`.
        baisse: { procheM: [2.2, 1.0] as [number, number], procheMax: 0.06, freinParMS2: 0.005, approcheParMS: 0.03, max: 0.12, omega: 11, zeta: 0.75 },
        // Le mélange de la garde et de la garde qui avance (entre deux vitesses, au lieu d'un seuil), et la cadence du clip :
        // `cadence[0] + cadence[1] × vitesse / vitesseMS` secondes de clip par seconde (comme avant).
        mouvement: { seuilMS: [0.06, 0.4] as [number, number], tau: 0.12 }, cadence: [0.55, 1.05] as [number, number],
        // La respiration : plus vite et plus fort après l'effort (`effortS` : le temps pour souffler).
        souffle: { hz: [0.3, 0.6] as [number, number], amp: [0.02, 0.045] as [number, number], effortS: 4 },
        // Le combat des mains : de près, les bras montent vers l'autre et les mains cherchent le contact, en petites touches.
        mains: { procheM: [2.0, 1.1] as [number, number], bras: 0.3, avantBras: -0.22, touche: 0.2, hz: [1.3, 1.75] as [number, number] },
        // La feinte, vue par celui qui la reçoit (Corentin, 23/12/2026 : « on peut exagérer son mouvement pour qu'on voit qu'il a été
        // feinté »). `alerte` : l'autre lance un geste, n'importe lequel (le même pour une feinte et une attaque : rien n'est trahi) ; il
        // descend et recule un peu le buste, sans à-coup. `mordu` : la feinte a réussi ; il se jette en défense comme pour un sprawl
        // (`recul` et `baisse` du bassin, `jambe` avant qui recule, bras tendus : `membres`, la pose de bras du sprawl), le tient `tenuS` secondes, puis revient en garde.
        // `omega` et `zeta` : à l'aller, au retour. `relanceS` : il mord de nouveau si son temps « ouvert » remonte d'au moins autant ;
        // `delaiS` : seulement si l'autre vient de lancer un geste (le guide, lui, « ouvre » le partenaire sans feinte : aucun sursaut).
        sursaut: {
          alerte: { baisse: 0.04, penche: -0.08, omega: 13, zeta: 1 },
          mordu: { tenuS: 0.45, relanceS: 0.2, delaiS: 0.6, omega: [16, 8] as [number, number], zeta: [0.75, 1] as [number, number],
            baisse: 0.2, recul: 0.26, jambe: 0.42, buste: 0.18, tete: -0.2,
            membres: { bras: 2.5, avantBras: 0.2, ecarteBras: -0.4, vrilleBras: 0, vrilleAvantBras: 0, main: 0, vrilleMain: 0 } as Record<string, number> },
        },
        // Les pieds : posés, ils accrochent le tapis ; ils font un pas quand le corps s'en éloigne de `seuilM` (un pied à la fois),
        // en `dureeS`, levés de `hautM`, posés là où le corps sera `avanceS` plus tard. Pendant le pas, le bassin glisse de
        // `bassinM` vers le pied posé et creuse de `creuxM`. 1 bis (ChatGPT) : le pas part 10 % plus tôt (`seuilM` 0,17 → 0,153), et dès
        // que la jambe d'appui est tendue à `tenduMax` de sa longueur (défaut relevé : « la jambe arrive presque tendue avant que le pied se replace »).
        // La hauteur où les orteils touchent le tapis (celle des clips, sur la pointe des pieds) : suivie telle quelle pendant les
        // `solEntreeS` premières secondes (le corps se relève), puis elle descend en `solBasS` et remonte en `solS` secondes.
        pieds: { seuilM: 0.153, tenduMax: 0.93, dureeS: 0.2, hautM: 0.07, avanceS: 0.12, bassinM: 0.025, creuxM: 0.018, solS: 1.2, solBasS: 0.1, solEntreeS: 0.6 },
      },
      mesure: {
        dureeS: 90, pasS: 1 / 60, hasard: 0, gain: 3,
        // Lancée par ?mesure (page, relecture du 22/12/2026) : elle attend la fin de l'écran de chargement et de toutes les prises
        // (au plus `attenteMaxS`), regardés tous les `pasMs`, puis `calmeMs` de calme avant de partir.
        ouverture: { attenteMaxS: 30, pasMs: 200, calmeMs: 1000 },
        // Depuis le relevé par étapes (24/12/2026), les prises ont une tranche plus longue, prise sur la garde, la marche et les feintes.
        tranches: [
          { id: 'garde', nom: 'Garde', debutS: 0, finS: 8 },
          { id: 'marche', nom: 'Marche et recul', debutS: 8, finS: 17 },
          { id: 'cercle', nom: 'Déplacements circulaires', debutS: 17, finS: 27 },
          { id: 'feintes', nom: 'Réactivité et feintes', debutS: 27, finS: 36 },
          { id: 'double-jambe', nom: 'Double jambe', debutS: 36, finS: 46 },
          { id: 'simple-jambe', nom: 'Simple jambe', debutS: 46, finS: 57 },
          { id: 'tour-de-hanche', nom: 'Tour de hanche', debutS: 57, finS: 69 },
          { id: 'sprawl-contre', nom: 'Sprawl et contre', debutS: 69, finS: 78 },
          { id: 'sol', nom: 'Passage au sol', debutS: 78, finS: 90 },
        ],
        // Marche et recul : à `avanceS`, le lutteur 0 avance de `ecartM` vers l'autre, qui recule d'autant ; à `reculS`, les deux
        // reviennent à leur place. Joystick au plus `joystick` : une marche, pas une course.
        marche: { avanceS: 1, reculS: 5, ecartM: 1.5, joystick: 0.35 },
        // Les déplacements circulaires : de `debutS` à `finS`, `tours` tours autour du centre du tapis, chacun à `rayonM` du centre
        // (2 m entre eux : la distance de garde). Joystick au plus `joystick`.
        cercle: { debutS: 0.8, finS: 8.8, tours: 1, rayonM: 1, joystick: 0.6 },
        // Les feintes (Pré-action de loin) : l'instant de celle du lutteur 0, puis de celle du lutteur 1.
        feintes: [1.5, 5.5],
        // Les prises, par tranche : qui attaque, quelle prise, et d'où (la distance entre les bassins où son bouton donne cette prise :
        // double jambe jusqu'à `boutons.doubleM`, simple jambe au-delà). À `departS`, l'attaquant s'y place (joystick au plus
        // `joystick`) et lance la prise une fois à `presM` près. La simple jambe est dans `contres` : le sprawl peut la contrer.
        attaques: {
          'double-jambe': { qui: 0, prise: 'double-jambe', distanceM: 1.45 },
          'simple-jambe': { qui: 1, prise: 'simple-jambe', distanceM: 1.9 },
          'tour-de-hanche': { qui: 0, prise: 'tour-de-hanche', distanceM: 1.4 },
          'sprawl-contre': { qui: 1, prise: 'simple-jambe', distanceM: 1.9 },
        } as Record<string, { qui: 0 | 1; prise: string; distanceM: number }>,
        departS: 0, presM: 0.05, joystick: 1,
        // Le sol amené par ces prises : l'arbitre relève les lutteurs après `arbitreS` secondes (au lieu de `sol.maxS`), pour que la
        // prise, le sol et le retour au centre tiennent dans leur tranche.
        arbitre: ['double-jambe', 'simple-jambe', 'tour-de-hanche'] as readonly string[], arbitreS: 1.1,
        // Le sprawl du défenseur part à cette part de l'élan de la simple jambe (après 1 − `defense.orPart` : c'est un contre).
        sprawlPart: 0.8,
        // Passage au sol : à partir de cet instant, le lutteur 0 (dessus) touche dès que le curseur est dans son doré.
        retournementS: 0.3,
      },
    },
    // La sensation d'impact (lot 0, étape 3 ; src/moteur/impact.ts ; mêmes repères que le pack d'impact de l'arène,
    // orEmail.impact, et que combatChrono.ecran.impact) : à chaque instant fort d'un clip (`instants`, en secondes de
    // clip, par prise et par version), l'image se fige `arretMs`, l'écran tremble `secousseMs` (`secoussePx` au plus, en
    // `oscillations` allers-retours), la caméra se rapproche (`zoom` : part en plus, sur `zoomMs`) et la poussière
    // monte (`poussiereMs`). `sols` : la couleur et la quantité de la poussière selon l'arène (tapis, sable, terre).
    // Mouvements réduits (réglage du téléphone) : ni secousse ni zoom, l'arrêt sur image reste.
    impact: {
      arretMs: 90, secousseMs: 260, secoussePx: 7, oscillations: 3, zoom: 0.12, zoomMs: 420, poussiereMs: 700,
      sols: { tapis: { couleur: 0xe9dcc4, quantite: 0.35 }, sable: { couleur: 0xe8cf94, quantite: 1 }, terre: { couleur: 0xa8774a, quantite: 0.8 } } as Record<string, { couleur: number; quantite: number }>,
      // Par prise et par version, écrits d'après outils/clips/<prise>.ts :
      // - instants : les impacts (secondes de clip) ;
      // - ralentis (Corentin, 14/12) : [début, fin, vitesse] ; contrée : double jambe, ½ pendant qu'il le fait passer par-dessus
      //   lui ; simple jambe, pendant la roue ;
      // - vues : la vue plus large (15/12) quand un geste sort de l'écran d'un téléphone debout : [début, fin, largeur
      //   (1 = normale)] ; `vueFonduS` : elle s'ouvre et se referme en douceur.
      vueFonduS: 0.4,
      // <effets : écrit par outils/clips/ecrire.ts>
      instants: {
        'double-jambe': { reussie: [1.42, 3.75], bloquee: [1.58], contree: [1.43, 3.4], ecrasee: [1.58] },
        'simple-jambe': { reussie: [1.3, 5.2], bloquee: [2], contree: [4.9, 6.18], ecrasee: [3.25] },
        'simple-jambe-tourner': { reussie: [1.3, 5.2] },
        'simple-jambe-renverser': { reussie: [1.3, 5.2] },
        'ceinture-arriere': { reussie: [2.1, 4.65], bloquee: [2], contree: [2.05, 4.3], ecrasee: [3.5, 5.7] },
        'arrache': { reussie: [1.55, 4.3], bloquee: [1.55], contree: [1.55, 4.1], ecrasee: [1.55, 5.25] },
        'tour-de-hanche': { reussie: [1, 3.9], bloquee: [1, 2], ecrasee: [1, 3.45, 3.75], contree: [1, 2.8, 4.45] },
        'bras-roule': { reussie: [0.8, 3.95], bloquee: [2.05], ecrasee: [2.75], contree: [3.95] },
        'sprawl': { reussie: [2.15], bloquee: [1.85], contree: [1.95, 3.5], ecrasee: [1.95] },
        'poussee-tirer': { reussie: [] },
        'poussee-rotation': { reussie: [] },
        'poussee-repousser': { reussie: [] },
        'poussee-subir': { reussie: [] },
        'poussee-bras': { reussie: [] },
        'poussee-bas': { reussie: [1.45] },
        'souleve': { reussie: [0.9, 2.18] },
        'garde-base': { reussie: [] },
        'garde-avancer': { reussie: [] },
        'garde-tourner': { reussie: [] },
        'entree-salut': { reussie: [] },
        'entree-bras': { reussie: [] },
        'entree-doigt': { reussie: [] },
        'entree-roue': { reussie: [] },
        'entree-double-roue': { reussie: [] },
        'victoire-bras': { reussie: [] },
        'victoire-sol': { reussie: [] },
        'victoire-poings': { reussie: [0.91] },
        'victoire-appel': { reussie: [] },
        'victoire-acrobatie': { reussie: [1.36] },
        'defaite-dos': { reussie: [1.85, 4.9] },
        'defaite-genoux': { reussie: [0.22, 0.62, 1.02, 1.4, 3.2] },
        'defaite-effondre': { reussie: [2.2, 3, 6.15] },
        'sumo-shiko': { reussie: [2.65, 4.95] },
        'sumo-shiko-haut': { reussie: [2.65, 5.3] },
        'sumo-depart': { reussie: [] },
        'sumo-poussees': { reussie: [] },
        'laamb-entree': { reussie: [] },
        'laamb-danse': { reussie: [] },
        'laamb-frappe': { reussie: [2.52] },
        'sol-cote': { reussie: [] },
        'sol-arbitre': { reussie: [] },
        'sol-plaque': { reussie: [] },
        'sol-ceinture': { reussie: [] },
        'sol-basculer': { reussie: [] },
        'sol-sortie': { reussie: [] },
        'sol-ecraser': { reussie: [] },
        'sol-switch': { reussie: [] },
        'sol-lever': { reussie: [] },
        'sol-tombe': { reussie: [] },
        'sol-pousser': { reussie: [] },
        'sol-tirer': { reussie: [] },
        'sol-presser': { reussie: [] },
        'sol-ponter': { reussie: [] },
        'sol-peser': { reussie: [] },
        'sol-redresser': { reussie: [] },
        'sol-casser': { reussie: [] },
        'simple-jambe-ventre': { reussie: [1.3, 5.2] },
        'simple-jambe-tourner-ventre': { reussie: [1.3, 5.2] },
        'simple-jambe-renverser-ventre': { reussie: [1.3, 5.2] },
        'double-jambe-ventre': { reussie: [1.42, 3.75] },
      } as Record<string, Record<string, number[]>>,
      ralentis: {
        'double-jambe': { contree: [[2.7, 3.3, 0.5]] },
        'simple-jambe': { contree: [[3.1, 3.9, 0.6]] },
        'ceinture-arriere': { contree: [[1.4, 2, 0.6]] },
      } as Record<string, Record<string, [number, number, number][]>>,
      vues: {
        'simple-jambe': { contree: [[3.3, 4.6, 1.25]] },
        'ceinture-arriere': { reussie: [[3.8, 9, 1.2]], ecrasee: [[4.9, 9, 1.22]] },
        'arrache': { reussie: [[3.6, 9, 1.25]], bloquee: [[3.1, 9, 1.12]] },
        'bras-roule': { reussie: [[3.3, 7.5, 1.3]], bloquee: [[1.75, 4.5, 1.22]] },
        'sprawl': { reussie: [[1.6, 3.1, 1.12]], contree: [[1.4, 4.4, 1.25]], bloquee: [[1.5, 3.3, 1.2]], ecrasee: [[1.5, 2.6, 1.08]] },
        'poussee-tirer': { reussie: [[-1, 9, 1.04]] },
        'poussee-rotation': { reussie: [[-1, 9, 1.04]] },
        'poussee-repousser': { reussie: [[-1, 9, 1.04], [1.2, 9, 1.14]] },
        'poussee-subir': { reussie: [[-1, 9, 1.04], [1.6, 9, 1.12]] },
        'poussee-bras': { reussie: [[-1, 9, 1.04]] },
        'poussee-bas': { reussie: [[-1, 9, 1.04]] },
        'garde-base': { reussie: [[-1, 9, 1.2]] },
        'garde-avancer': { reussie: [[-1, 9, 1.28]] },
        'garde-tourner': { reussie: [[-1, 9, 1.2]] },
        'entree-roue': { reussie: [[-1, 2.6, 1.14]] },
        'entree-double-roue': { reussie: [[-1, 4.6, 1.16]] },
        'victoire-appel': { reussie: [[2.2, 3.4, 1.1]] },
        'victoire-acrobatie': { reussie: [[0.6, 1.6, 1.15]] },
        'defaite-dos': { reussie: [[0.9, 9, 1.18]] },
        'defaite-effondre': { reussie: [[1.3, 9, 1.2]] },
        'sumo-shiko': { reussie: [[1.4, 2.7, 1.1], [3.5, 5, 1.1]] },
        'sumo-shiko-haut': { reussie: [[0.1, 5.4, 1.12]] },
      } as Record<string, Record<string, [number, number, number][]>>,
      // </effets>
    },
    // Le lecteur de clips à deux (lot 0, étape 2 ; src/moteur/clip-a-deux.ts). Une prise jouée par les deux lutteurs, en
    // 4 versions : réussie ; bloquée, contrée, écrasée (elles suivent la réussie jusqu'à `branche` secondes, puis leurs
    // propres poses, en tailles et radians).
    // - recalS : en combien de secondes l'attaquant se cale sur la place prévue par le clip (il part de là où il est) ;
    // - mains : la main de qui va sur quelle pièce de l'autre (`part` : 0 au début de la pièce, 1 au bout), entre `de` et
    //   `a` secondes (elle s'y pose et la quitte en `fondu` secondes) ; ik : les pas d'angle essayés, les tours, la
    //   précision voulue (tailles) et les bornes des angles d'un bras ;
    // Les fichiers de prises (lot 0, étape 4 du plan) : un fichier par prise (public/clips/<prise>.json), chargé seulement
    // quand on la joue. `ips` : images par seconde gardées ; `decimales` : précision des angles ; `doigts` : les os qu'on
    // jette (mots cherchés dans leur nom, pour les mouvements filmés du lot 1) ; `ecartDepart` : la garde de départ (en tailles).
    fichiers: { ips: 20, decimales: 3, dossier: 'clips/', ecartDepart: 1.25, doigts: ['doigt', 'pouce', 'finger', 'thumb', 'index', 'middle', 'ring', 'pinky'] },
    // Le compteur de performances de l'administrateur (lot F2, 22/12/2026 ; src/page/mesure-images.ts). `rafraichissementMs` :
    // l'encart se met à jour à ce rythme (pas à chaque image, pour ne pas fausser la mesure) ; `fenetreInstantMs` : les images
    // par seconde « instantanées » comptent les images de cette dernière durée ; `retards` : une image est « en retard » d'au
    // moins 1 (puis 2) image d'écran quand elle dure plus de 1,5 (puis 2,5) périodes d'écran — des seuils ENTRE deux multiples,
    // jamais dessus (relecture du 22/12 : à 33 et 50 ms pile, l'arrondi de l'horloge décidait seul) ; `plafondMs` : au-delà, le
    // combat solo tourne au ralenti (pas de jeu plafonné à 0,1 s dans src/page/tapis-libre/jeu.ts) ; `histogrammeMs` : cases
    // d'1 ms pour la médiane et le P95 (au-delà, « au moins » la dernière) ; `frequencesHz` : les rythmes d'écran reconnus
    // (ProMotion 120, économie d'énergie 30…), déduits des images les plus rapides (`partEcran` : le 5e centile) à
    // `toleranceEcran` près, sinon inconnus.
    diagnostic: { rafraichissementMs: 500, fenetreInstantMs: 1000, retards: [1.5, 2.5] as const, plafondMs: 100, histogrammeMs: 1000, frequencesHz: [120, 90, 60, 30] as const, partEcran: 0.05, toleranceEcran: 0.25 },
    clips: {
      recalS: 0.3,
      ik: { pas: [0.4, 0.15, 0.05, 0.015], tours: 40, precision: 0.015, bornes: { bras: [-0.6, 3.1], avantBras: [0, 2.6], ecarteBras: [-1.4, 1.2] } },
      couche: 1.0, // penché de plus que ça (radians), un corps est couché : s'il est dessous, l'autre repose sur lui
      // Quelle version jouer selon l'issue du duel (Corentin, 14/12/2026) : l'attaque passe → réussie ; la défense
      // gagne → écrasée (sprawl, puis planche sur lui) ; le contre gagne → contrée ; même famille et personne ne marque
      // (CAHIER, « Même famille ») → bloquée (le plongeon stoppé, les deux en garde). Deux défenses : rien ne se joue.
      versionParIssue: { attaque: 'reussie', defense: 'ecrasee', contre: 'contree', memeFamille: 'bloquee' } as Record<string, string>,
      // Une scène d'un lutteur seul (entrée, victoire, défaite, rituel) : ce que la caméra montre, en largeur et en hauteur (mètres).
      solo: { largeur: 3.4, hauteur: 4.9 },
      // Corps solides : la poussée est lissée sur ± `fenetre` secondes (`pas` regards de chaque côté), pour ne jamais sauter.
      solide: { fenetre: 0.3, pas: 9 },
      // Prises relevées sur vidéo (lot 1) : les bras de chaque instant sont moyennés avec ceux des ± `fenetre` secondes (`pas` de chaque côté).
      brasLisses: { fenetre: 0.15, pas: 3 },
      // Les doigts (Corentin, 16/12/2026 : une main qui tient se ferme). De 0 (ouverts) à 1 (poing) : `garde` quand la main est
      // libre, `serre` quand elle tient l'autre, `tapis` à plat au sol. `plis` : l'angle de chaque phalange au poing (radians),
      // `pouce` : lui se couche en travers des doigts ; `vers` : où il pointe au poing (vers le corps, haut, avant, main pendante),
      // `pli` : l'angle de ses deux dernières phalanges.
      doigts: { garde: 0.35, serre: 0.85, tapis: 0, plis: [1.15, 1.35, 0.8], pouce: { vers: [0.3, -0.6, -0.7], pli: 0.3 } },
      // Les pieds (Corentin, 15/12/2026 : « à plat, voire limite sur la pointe, plus que sur les talons » ; src/moteur/appuis.ts).
      // Angles en radians, distances en tailles. `talon` : le talon décollé au repos ; `talonMax` : au plus ; `chevillePlie` : le
      // tibia penché de plus que ça fait monter le talon ; `talonPart` : la part du jeu sous le pied rattrapée par le talon (le
      // reste par la jambe, `jambeMax` au plus, jamais plus tendue que `jambeTendue`) ; un tibia plus droit que `tibiaDroit` (1 : vertical) porte, plus couché que
      // `tibiaCouche` : à genoux ; jusqu'à `jeuPlein` au-dessus du tapis le pied se pose, au-delà de `jeuNul` il est en l'air ;
      // `cotes` : ce que la cheville tourne sur les côtés, au plus ; un pied qui avance (entre `pasVite` tailles par seconde) pendant
      // que l'autre porte se lève de `pasHaut` au plus, le talon `pasTalon` radians par taille de levée : un pas, pas une glissade.
      // `pointeMax` : la cheville ne s'allonge pas plus (la jambe loin devant, il pose d'abord le talon) ;
      // `piedCouche` : plus allongé que ça, un pied au tapis repose sur le cou-de-pied ; `lisse` : jambes moyennées sur ± tant de 60es de seconde.
      appuis: { talon: 0.07, talonMax: 0.8, chevillePlie: 0.5, talonPart: 0.5, jambeMax: 0.16, /* au sol : de combien (radians) une jambe descend au plus pour garder le tapis */ descend: 0.75, jambeTendue: 0.985, tibiaDroit: 0.45, tibiaCouche: 0.2, jeuPlein: 0.09, jeuNul: 0.17, cotes: 0.6, piedCouche: -0.6, pointeMax: 1.15, lisse: 4, pasHaut: 0.045, pasTalon: 5, pasVite: [0.35, 0.95] },
      // Porté et lâché (Corentin, 15/12/2026 : « un joueur porté suit le mouvement et subit la chute »). `retardS` : la tête et les
      // membres d'un corps porté suivent avec ce retard ; `chuteMin` : au-dessus de cette hauteur (tailles), un corps lâché tombe en
      // accélérant ; `rebond` (part de la hauteur, `rebondMax` au plus, `rebondS` secondes) ; `secousse` : le ballottement des
      // pièces `ballotte` (radians par taille de chute, `secousseMax` au plus), qui se calme en `secousseS`.
      physique: { retardS: 0.07, chuteMin: 0.12, rebond: 0.07, rebondMax: 0.035, rebondS: 0.2, secousse: 0.35, secousseMax: 0.2, secousseS: 0.16, periodeS: 0.32, ballotte: ['tete', 'avantBras', 'tibia'] },
      // Les mesures des lutteurs à squelette (moyenne de l'aventurier et de Malik, relevées dans les modèles, en tailles).
      // coudeX, poignetX : au repos, leurs bras sont écartés de 30° ; semelle : du talon à la cheville.
      gabarit: {
        pivots: { bassin: 0.559, taille: 0.634, cou: 0.85, epaule: { x: 0.102, y: 0.777, z: -0.023 }, coude: 0.114, poignet: 0.114, hanche: { x: 0.047, y: 0.506 }, genou: 0.202, cheville: 0.208,
          coudeX: 0.067, poignetX: 0.087, chevilleX: 0.011, semelle: 0.069, semelleAvant: 0.032 },
        rayons: { bassin: 0.06, buste: 0.07, epaules: 0.036, tete: 0.058, bras: 0.03, avantBras: 0.025, cuisse: 0.044, tibia: 0.032, pied: 0.027 },
        longueurs: { bassin: 0.04, buste: 0.12, tete: 0.035, main: 0.048, pied: 0.09 },
      },
      // Les poses relevées de chaque prise : src/moteur/clips-releves.ts (à part : le jeu ne les télécharge pas).
    },
    // Les nouvelles prises (plan « Nouvelles prises et danses » ; Corentin, 25/12/2026) : l'animation montrée quand une prise réussit. Affichage
    // seulement (src/moteur/prises-choisies.ts) : ni les points, ni les chances, ni les secondes ne changent.
    prisesChoisies: {
      // « Voir » : la hauteur montrée et la hauteur visée (en tailles de lutteur) ; celui qui est soulevé garde la tête dans l'image.
      cadreApercu: { hauteur: 1.54, vise: 0.6 },
      // Étape 2 (Corentin, 25/12/2026) : l'onglet « Prises » de Mon lutteur, un choix par bouton, dans la même catégorie seulement. Réservé à
      // l'administrateur jusqu'au déblocage par niveau (étape 4) ; l'adversaire en ligne, lui, voit toujours la prise choisie. `base` : le
      // mouvement d'origine, et les clips que « Voir » enchaîne ; `clips` : les autres, dans l'ordre des cartes.
      boutons: {
        simple: { nom: 'Attaque simple', points: '2 points · 3 en Folkstyle', base: { nom: 'Single leg, Double jambe', texte: 'Selon ton style de lutte.', clips: ['simple-jambe-ventre', 'double-jambe-ventre'] }, clips: ['double-jambe-derriere', 'souplesse-ventre'] },
        impact: { nom: 'Impact', points: '4 points · 3 en Folkstyle', base: { nom: 'Impact 2 jambes, Hanché', texte: 'Selon ton style de lutte.', clips: ['double-jambe', 'tour-de-hanche'] }, clips: ['renversement-arriere', 'double-jambe-entree', 'tour-de-hanche-tete'] },
        grande: { nom: 'Grande Prise', points: '5 points · 3 en Folkstyle', base: { nom: 'Arraché', texte: 'Le mouvement d’origine.', clips: ['arrache'] }, clips: ['suplex', 'bras-tete'] },
      } as Record<'simple' | 'impact' | 'grande', { nom: string; points: string; base: { nom: string; texte: string; clips: string[] }; clips: string[] }>,
      textes: { choisie: 'Choisie', choisir: 'Choisir', voir: 'Voir', image: 'ui/prime-time/prise-{id}.webp',
        aide: 'Seul le mouvement change : mêmes points, mêmes chances. Ton adversaire voit la prise que tu as choisie. Une attaque arrêtée garde son mouvement d’origine.',
        bientot: 'Pour toi seul pour l’instant : les joueurs débloqueront ces prises en montant de niveau. D’autres arriveront, une par une.' },
      // `?prises=essai`, sur le Mac : les deux premières prises, pour les mesures (src/page/anim-option.ts).
      essai: { impact: 'renversement-arriere', grande: 'suplex' } as { impact?: string; grande?: string },
      // Le bouton Impact de chaque style : la prise des règles qu'une animation choisie remplace. `titreGrande` : la scène d'une Grande Prise.
      impact: { reflexe: 'double-jambe', libre: 'tour-de-hanche', folk: 'tour-de-hanche' } as Record<string, string>, titreGrande: 'Grande Prise',
      // L'attaque simple : les scènes des règles, à 2 points (3 en Folkstyle), où l'autre finit à plat ventre ; et le geste qui les lance.
      simple: ['simple-jambe', 'simple-jambe-ventre', 'double-jambe', 'double-jambe-ventre'] as readonly string[],
      // Chaque clip livré (outils/clips/livrees.ts) : la seconde où l'autre tombe (`choc`), et combien de secondes de la prise des règles après
      // la chute les corps partent vers leur position au sol (`arrivee`, mesurée sans corps qui se traversent : tests/prises-livrees.test.ts).
      clips: {
        'renversement-arriere': { nom: 'Renversement arrière', texte: 'Ceinturé, puis renversé.', choc: 2.2, arrivee: 0.3 },
        suplex: { nom: 'Suplex', texte: 'Soulevé, puis jeté en arrière.', choc: 2.5, arrivee: 2.1 },
        'double-jambe-soulevee': { nom: 'Double jambe soulevée', choc: 2.35, arrivee: 0.05, depart: 0.55 },
        'double-jambe-entree': { nom: 'Double jambe soulevée', texte: 'Les deux jambes, puis soulevé.', choc: 2.35, arrivee: 0.05 },
        'tour-de-hanche-tete': { nom: 'Tour de hanche en tête', texte: 'Le tour complet, puis le dos.', choc: 2.2, arrivee: 0.3 },
        'bras-tete': { nom: 'Bras-tête arraché', texte: 'Le pont, puis la bascule.', choc: 2.8, arrivee: 2.1 },
        'souplesse-ventre': { nom: 'Souplesse', texte: 'Soulevé, jeté, à plat ventre.', choc: 3, arrivee: 0.85 },
        'double-jambe-derriere': { nom: 'Double jambe arrière', texte: 'Les deux jambes, puis le dos.', choc: 2.5, arrivee: 0.85 },
      } as Record<string, { nom: string; texte?: string; choc: number; arrivee: number; depart?: number }>,
      // `depuisTenue` : la prise des règles qui, partie d'une jambe déjà tenue (Style Réflexe), se montre toujours avec ce clip, sans option ;
      // l'élan en a déjà joué le début, jusqu'à `depart`.
      depuisTenue: { 'double-jambe': 'double-jambe-soulevee' } as Record<string, string>,
      // `apres` : après la chute, une seconde de la prise des règles en montre autant du clip ; `fonduS` : de l'élan à la prise.
      apres: 1, fonduS: 0.3,
    },
  },
  combatChrono: {
    periodeS: 45, // durée réelle d'une période, en secondes ; le chrono tourne tout le temps
    chronoAfficheS: 180, // ce que le joueur voit : un chrono de 3 minutes qui défile en accéléré
    // Recharge d'une touche : secondes par point de coût, selon la zone d'endurance du lutteur au moment où il joue.
    rechargeParPoint: { verte: 0.5, orange: 0.75, rouge: 1 },
    fenetreS: 2.5, // temps pour répondre à une technique qui part (1,5 → 2,5 : Corentin, 11/12/2026, trop court au doigt)
    fenetrePresS: 2, // … quand elle part de très près (1 → 2, même retour)
    portee: 1.5, // mètres : on ne lance une technique qu'à cette distance au plus
    pres: 1, // mètres : en dessous, c'est « de très près »
    // Durée de l'action jouée à l'écran (personne n'agit ; le chrono tourne). Seule l'action qui réussit se joue ; si
    // aucune ne réussit, rien ne se joue. Durées des scènes validées, toutes raccourcies dans la même proportion
    // (`facteur` : 2,5 s → 1,8 s, Corentin, 11/12/2026). `base` : par famille de l'action qui réussit ; une attaque
    // d'au moins `grosseDes` points est une « grosse attaque ». Approximation en attendant le tableau scène par scène.
    cinematique: { facteur: 0.72, base: { grosseAttaque: 3, attaque: 2.5, defense: 2, contre: 2.5, feinte: 2 }, grosseDes: 4 },
    // La reprise : après un échange (et son action à l'écran), secondes pendant lesquelles personne ne peut lancer ;
    // on se replace. C'est le réglage du rythme (voir `npm run tapis`).
    repriseS: 1 as number,
    // Les familles qu'on peut LANCER : toutes (Corentin, 11/12/2026). L'autre répond avec ce qu'il veut.
    lanceurs: ['attaque', 'defense', 'contre', 'feinte'] as readonly string[],
    tapis: { rayon: 4.5, ecartDepart: 2 }, // cercle de 9 m ; les lutteurs repartent du centre, à 2 m l'un de l'autre
    vitesse: 2, // mètres par seconde, au plus
    // Accélération (Corentin, 11/12/2026, QCM) : après `apresS` secondes de déplacement sans s'arrêter, celui qui court
    // à fond (au moins `pleine` de la vitesse) passe à `vitesse`. Il s'arrête, lance ou répond : il repart de zéro.
    course: { apresS: 1, vitesse: 3, pleine: 0.95, bouge: 0.1 },
    // Poussée au contact (Corentin, 11/12/2026, QCM). Les lutteurs ne se traversent pas : à moins de `contact` mètres, ils
    // se touchent. Celui qui avance sur l'autre le fait reculer s'il pousse plus fort. Sa poussée : force de la carte ×
    // part d'endurance qui lui reste × son élan (1 : il avance droit sur lui ; celui qui ne recule pas résiste au moins à
    // `resistance`). Recul : `vitesse` m/s × (écart des poussées ÷ la plus forte) × son élan. Pousser coûte
    // `enduranceParS` points d'endurance par seconde. Poussé hors du cercle : sortie de zone (sortieAPied).
    poussee: { contact: 0.6, vitesse: 1.5, resistance: 0.6, enduranceParS: 1 },
    reculParPoint: 0.4,
    // Second souffle sur le tapis (Corentin, 11/12/2026) : le lutteur reste `dureeS` secondes sans bouger ni répondre, puis
    // reçoit le gain du Second souffle (REGLES.souffle). Attaqué pendant ce temps : jugé comme en cartes (1 point de plus).
    souffle: { dureeS: 2 },
    // L'écran du combat au chrono (Corentin, 11/12/2026) : qui se combat sur le tapis 3D, la caméra fixe, la manette, et les
    // poses jouées par code (angles en radians, positif : vers l'avant ; noms des pièces : REGLES.monde.action.pieces).
    // Le combat au chrono à deux, en ligne (src/moteur/tapis-ligne.ts). Le téléphone qui crée la salle arbitre.
    ligne: {
      envoiHoteHz: 10, // états du combat envoyés par seconde à l'invité
      // Messages de l'invité par seconde (où il va, ses actions). 15 jusqu'au 23/12/2026 : même limite du relais que pour le Tapis Libre
      // à deux (10 par seconde et par téléphone, le reste est jeté). Ne jamais dépasser 9 (tests/tapis-ligne.test.ts).
      envoiInviteHz: 9,
      pasS: 0.05, // le combat avance par pas de cette durée
      retardMax: 0.5, // secondes : un téléphone qui a gelé ne rattrape pas plus que ça d'un coup
      alerteS: 1.5, // sans nouvelles de l'autre depuis ce temps : l'écran le dit (« ne répond plus »)
      silenceS: 3, // sans nouvelles de l'invité depuis ce temps : son lutteur ne bouge plus
      absenceS: 10, // … depuis ce temps : il a quitté le combat, l'autre gagne
      departS: 3, // compte à rebours une fois les deux joueurs là
      journalFin: 6, // dernières lignes du journal jointes à chaque état
      actesMax: 8, // actions en attente dans un message, au plus
      tailleMax: 6000, // caractères : un message plus long est ignoré
      vue: 'signal' as 'nom' | 'geste' | 'signal', // ce qu'on voit de la technique de l'ami qui part : juste « ! » (Corentin, QCM du 11/12/2026)
      lissage: 12, // l'invité voit les lutteurs glisser vers leur place reçue (par seconde) ; au-delà de `saut` mètres, d'un coup
      saut: 1.5,
    },
    ecran: {
      adversaires: ['malik'] as readonly string[], // les combats du monde qui se jouent sur le tapis (les autres : en cartes)
      camera: { champ: 38, plongee: 0.62, marge: 1.04, viseY: 0.7, decalage: 0.07, tour: 0.7 }, // `tour` : largeur du tour bleu, en mètres ; // `decalage` : part de la hauteur de l'écran dont l'image remonte // degrés ; radians au-dessus de l'horizontale ; marge autour du cercle
      // L'impact d'une action réussie : `arretMs` d'arrêt sur image (pas en ligne), puis `effetMs` de zoom et de secousse.
      impact: { arretMs: 100, effetMs: 260 },
      manette: { rayonPx: 46, mortPx: 6 }, // course du doigt pour la vitesse maximale ; en dessous de `mortPx`, on ne bouge pas
      marche: { cadence: 9, jambes: 0.22 }, // balancement des jambes autour de la garde, en déplacement
      dosMs: 1500, // durée d'affichage du bouton « Prendre le dos »
      finMs: 1800, // attente avant l'écran de fin
      departMs: 1200, // « Prêts ? » : attente après le chargement, avant que le chrono parte
      attenteModelesMs: 6000, // au plus, pour les modèles 3D ; ensuite le combat part avec les silhouettes
      alertePassiviteS: 5, // l'avertissement de passivité s'affiche à ce nombre de secondes de la pénalité
      // La garde de lutte (Corentin, 10/12/2026) : une jambe devant, une derrière, les deux légèrement fléchies.
      garde: { haut: -0.07, penche: 0.12, pieces: { jambeGauche: 0.5, tibiaGauche: 0.55, jambeDroite: -0.3, tibiaDroit: 0.5, buste: 0.32, tete: -0.25, brasGauche: 0.85, avantBrasGauche: 0.75, brasDroit: 0.65, avantBrasDroit: 0.95 } },
      // Il reprend son souffle : mains sur les cuisses, penché.
      souffle: { haut: -0.04, penche: 0.1, pieces: { buste: 0.7, tete: 0.2, brasGauche: 0.75, brasDroit: 0.75, jambeGauche: 0.15, jambeDroite: 0.15, tibiaGauche: 0.25, tibiaDroit: 0.25 } },
      // Sa technique est partie (fenêtre de réponse) : le début du geste, bras tendus vers l'adversaire.
      depart: { haut: -0.12, penche: 0.28, pieces: { jambeGauche: 0.75, tibiaGauche: 0.7, jambeDroite: -0.45, tibiaDroit: 0.4, buste: 0.45, tete: -0.3, brasGauche: 1.35, avantBrasGauche: 0.3, brasDroit: 1.25, avantBrasDroit: 0.4 } },
      // L'action réussie, en attendant les vraies scènes : un geste par famille pour celui qui réussit, au plus fort du geste
      // (`sommet` : part de la durée), et ce que subit l'autre (`chute` : il bascule en arrière, radians).
      gestes: {
        attaque: { sommet: 0.45, avance: 0.5, haut: -0.3, penche: 0.75, chute: 1.35, pieces: { jambeGauche: 1.0, tibiaGauche: 1.1, jambeDroite: -0.5, tibiaDroit: 0.9, buste: 0.5, brasGauche: 1.5, avantBrasGauche: 0.9, brasDroit: 1.5, avantBrasDroit: 0.9 } },
        defense: { sommet: 0.4, avance: -0.25, haut: -0.35, penche: 0.6, chute: -0.5, pieces: { jambeGauche: -0.5, jambeDroite: -0.6, tibiaGauche: 0.2, tibiaDroit: 0.2, buste: 0.6, brasGauche: 1.2, brasDroit: 1.2, avantBrasGauche: 0.4, avantBrasDroit: 0.4 } },
        contre: { sommet: 0.4, avance: 0.2, haut: -0.2, penche: 0.35, chute: 1.2, pieces: { jambeGauche: 0.6, tibiaGauche: 0.6, jambeDroite: -0.3, tibiaDroit: 0.5, buste: 0.3, brasGauche: 1.1, avantBrasGauche: 1.3, brasDroit: 0.4, avantBrasDroit: 1.4 } },
        feinte: { sommet: 0.35, avance: 0.3, haut: -0.25, penche: 0.45, chute: 0.45, pieces: { jambeGauche: 0.8, tibiaGauche: 0.9, jambeDroite: -0.3, tibiaDroit: 0.5, buste: 0.4, brasGauche: 0.6, avantBrasGauche: 1.2, brasDroit: 1.3, avantBrasDroit: 0.3 } },
      } as Record<string, { sommet: number; avance: number; haut: number; penche: number; chute: number; pieces: Record<string, number> }>,
    }, // (0,25 → 0,4 : Corentin, 11/12/2026) mètres par point marqué : celui qui encaisse recule d'autant (il peut sortir du cercle)
    // Passivité au temps (en plus de celle des cartes, 3 échanges sans attaquer) : tant de secondes sans jouer
    // d'attaque donnent des points à l'autre.
    passivite: { secondes: 15, points: 1 },
    sortieAPied: { points: 1 }, // un pied hors du cercle, seul ou poussé : points pour l'autre, retour au centre
    // Récupération en continu : part de (récupération × endurance max) rendue par seconde, selon la distance.
    // Départ : le rythme des cartes (10 % tous les 2 tours, soit 5 fois par période de 45 s). À régler par simulation.
    recuperation: { parSeconde: 0.011, aPortee: 0.75, loin: 1.5 },
    // Ce que voit celui qui doit répondre, selon le niveau de l'adversaire qui attaque.
    vue: { facile: 'nom', normal: 'geste', fort: 'signal', expert: 'signal' } as const,
    // L'ordinateur sur le tapis (Corentin, 11/12/2026 ; règles : src/moteur/cerveau-tapis.ts). Le choix de l'action
    // reste celui du cerveau (cerveau.ts) ; ici : où il va et quand il lance.
    ordi: {
      // Une fois à portée, il attend entre `min` et `max` secondes avant de lancer, selon son niveau.
      attente: { facile: [2, 3], normal: [1, 2], fort: [0.5, 1], expert: [0.5, 1] } as Record<string, readonly [number, number]>,
      vitesse: { facile: 0.6, normal: 0.8, fort: 1, expert: 1 } as Record<string, number>, // part de la vitesse maximale
      // Son temps de réaction quand une technique arrive, entre `min` et `max` secondes (Corentin, 11/12/2026). S'il
      // dépasse la fenêtre (2 s de très près), il ne répond pas à temps : cela arrive au facile.
      reponse: { facile: [1.6, 2.4], normal: [0.5, 1], fort: [0.3, 0.6], expert: [0.2, 0.4] } as Record<string, readonly [number, number]>,
      // Passivité : à `marge` secondes de la pénalité, il va au contact et lance une attaque. `oubli` : chance de ne pas
      // y penser, par niveau (tirée une fois à chaque fois que la pénalité approche). Réglé par `npm run tapis` (11/12/2026).
      passivite: { marge: 4, oubli: { facile: 0.9, normal: 0, fort: 0, expert: 0 } as Record<string, number> },
      // Sa façon de bouger, selon son style de lutte. `presse` : il vient au contact et y reste ; `approche` : il se
      // place juste à portée ; `attend` : il tient le centre et laisse venir (il finit par y aller) ; `entreSort` : il
      // entre, puis ressort hors de portée après chaque échange.
      styles: { equilibre: 'approche', attaquant: 'presse', finisseur: 'presse', contreur: 'attend', endurant: 'attend', ruse: 'entreSort', technicien: 'entreSort' } as Record<string, 'presse' | 'approche' | 'attend' | 'entreSort'>,
      distance: { presse: 0.9, approche: 1.3, attend: 1.3, entreSort: 1.3 }, // mètres de l'adversaire où il veut se tenir
      tolerance: 0.15, // mètres : à cette distance de la place qu'il vise, il ne bouge plus
      patience: 5, // `attend` : secondes sans échange avant d'aller lui-même au contact
      ressort: 1.2, // `entreSort` : secondes passées hors de portée après un échange
      // Souffler : en zone rouge, ces niveaux reculent hors de portée `duree` secondes, puis pas avant `repos` secondes.
      souffle: { niveaux: ['normal', 'fort', 'expert'] as readonly string[], duree: 3, repos: 6, distance: 2.5,
        // Second souffle : ces niveaux s'écartent d'abord (il le prend à `distance` − `marge`) et foncent sur un adversaire qui souffle.
        marge: 0.2, punit: ['normal', 'fort', 'expert'] as readonly string[] },
      // Le bord : à moins de `marge` mètres du bord, ces niveaux reviennent vers le centre ; `pousse` : ces niveaux se
      // placent entre le centre et l'adversaire, pour le faire reculer vers le bord.
      // Pousser (Corentin, 11/12/2026, QCM) : ces niveaux, à portée, avancent sur un adversaire qu'ils dominent (poussée
      // au moins `marge` fois la sienne), tant qu'ils sont en zone verte d'endurance.
      pousse: { niveaux: ['normal', 'fort', 'expert'] as readonly string[], marge: 1.15 },
      bord: { marge: 1, evite: ['normal', 'fort', 'expert'] as readonly string[], pousse: ['fort', 'expert'] as readonly string[] },
    },
  },

  cerveau: {
    // La Fuite stratégique : éteinte, il ne fuit jamais (comportement d'avant, gardé tant que Corentin n'a pas répondu).
    fuite: false,
    toursEquilibreSuite: 24, // la même recherche, plus courte, quand il lit un tour plus loin (`profondeur` 2)
    toursEquilibre: 60, // tours « à blanc » pour trouver le meilleur mélange de choix quand l'adversaire joue bien aussi
    margeChangement: 0.02, // avec la Vision de jeu, il ne change d'action que si la nouvelle est nettement meilleure
    partAdversaireQuiVoit: 0.5, // quand le joueur a la Vision de jeu : part des fois où le cerveau suppose qu'il répond au mieux
    chanceDosJoueur: 0.7, // chance estimée que le joueur saisisse le bouton « Prendre le dos » (pour noter la situation)
    // Noter une situation. L'écart de points (plus les avantages en réserve et l'endurance, comptés en points) donne
    // la chance de gagner la période : `ecartParTour` règle combien un point pèse selon les tours restants.
    ecartParTour: 2.2, toursMin: 0.35,
    dernierMarqueur: 0.5, // à égalité, avoir marqué le dernier vaut un demi-point
    avenirParPoint: 0.04, // chance de gagner une période suivante : par point d'endurance d'avance après la pause
    // Sans le savoir « contexte » (erreur « laisser filer une avance ») : un point vaut toujours pareil.
    sansContexte: { parPoint: 0.03, parPeriode: 0.25 },
    // L'endurance comptée en points : chaque point de barre, et le prix de quitter la zone verte.
    forme: { parPoint: 0.18, zoneOrange: 0.8, zoneRouge: 2, aZero: 4 },
    // Les avantages en réserve pour le tour suivant, comptés en points.
    reserve: {
      bonusFeinte: 0.5, bonusEnchainement: 1, visionDeJeu: 0.6, attaqueIncontrable: 0.3, demiCout: 0.2, rabaisAttaque: 0.1,
      actionBloquee: 0.25, attaqueRatee: 0.4, malusPrecision: 0.1, menacePassivite: 0.25, lutteDAffilee: 0.25,
      comboTroisActions: 0.4, comboPret: 0.4,
    },
    // Ce que l'adversaire peut jouer : une action spéciale ou le second souffle pèsent moins qu'une action normale.
    adversaire: { speciale: 0.5, souffle: 0.3, souffleAZero: 2 },
    // Les trois niveaux, réglés par simulation pour qu'un joueur qui sait jouer gagne 80 % / 60 % / 45 % de ses combats
    // (`npm run niveaux`). Reréglés le 10/12/2026 : le joueur simulé fuit désormais au dernier tour d'une période quand
    // il mène (facile : hésitation 0,5 → 0,38 ; normal : 0,3 → 0,26 et s'entêter 0,38 → 0,37 ; fort : 0,33 → 0,28).
    // L'entêtement du facile (0,75) n'a pas bougé.
    // Reréglés une 2e fois le 10/12/2026, après le passage des cartes aux quatre familles d'actions (facile : hésitation
    // 0,38 → 0,6 ; normal : 0,26 → 0,36 et s'entêter 0,37 → 0,42 ; fort inchangé). Le facile reste à 76,4 % pour une
    // cible de 80 % : sans toucher à son entêtement (0,75), on ne peut pas faire mieux (proposé à Corentin : 0,82). `echantillons` : nombre de fois où chaque tour est joué à blanc ; `lectureHabitudes` : poids
    // des familles que le joueur répète ; `partEquilibre` : part de « l'adversaire joue bien » dans ses prévisions ;
    // `saitEtreVu` : il tient compte de la Vision de jeu du joueur ; `hesitation` : plus elle est grande, plus il
    // s'écarte du meilleur choix (jamais vers un choix nettement mauvais) ; `profondeur` 2 : il lit un tour plus loin.
    // `erreurs` : la fréquence de chaque erreur de débutant, quand la situation s'y prête :
    // - attaquerFatigue : hors de la zone verte, il ne regarde pas sa barre et attaque quand même ;
    // - oublierCombo : il ne joue pas l'action qui terminerait son combo ;
    // - laisserFilerAvance : en tête, il continue d'attaquer au lieu de gérer ;
    // - gaspillerSpeciale : il joue son action spéciale dès qu'il peut ; oublierSpeciale : il n'y pense pas ;
    // - seRepeter : il refait la même action qu'au tour d'avant (un joueur attentif le lit et le punit).
    // `vision` : avec la Vision de jeu, chance de ne pas regarder, puis de croire que la 1re action montrée est la vraie.
    niveaux: {
      facile: {
        echantillons: 1, lectureHabitudes: 0, partEquilibre: 0, saitEtreVu: false, hesitation: 0.6,
        erreurs: { attaquerFatigue: 0.7, oublierCombo: 0.7, laisserFilerAvance: 0.7, gaspillerSpeciale: 0.2, oublierSpeciale: 0.8, seRepeter: 0.75 },
        vision: { ignorer: 0.4, croireLaPremiere: 0.6 },
      },
      normal: {
        echantillons: 2, lectureHabitudes: 0.25, partEquilibre: 0.3, saitEtreVu: false, hesitation: 0.36,
        erreurs: { attaquerFatigue: 0.2, oublierCombo: 0.25, laisserFilerAvance: 0.2, gaspillerSpeciale: 0.1, oublierSpeciale: 0.3, seRepeter: 0.42 },
        vision: { ignorer: 0.1, croireLaPremiere: 0.25 },
      },
      fort: {
        echantillons: 3, lectureHabitudes: 0.5, partEquilibre: 0.5, saitEtreVu: true, hesitation: 0.28,
        erreurs: { attaquerFatigue: 0, oublierCombo: 0, laisserFilerAvance: 0, gaspillerSpeciale: 0, oublierSpeciale: 0, seRepeter: 0 },
        vision: { ignorer: 0, croireLaPremiere: 0 },
      },
      // L'expert (Corentin, 10/12/2026) : le cerveau à pleine puissance. Tout ce que sait le fort, sans aucune
      // retenue (`hesitation` à 0 : toujours son meilleur choix) et sans aucune erreur. Réservé à quelques
      // adversaires du monde ouvert (`niveauExpert`, ci-dessous) ; il n'existe pas hors du monde.
      expert: {
        echantillons: 3, lectureHabitudes: 0.5, partEquilibre: 0.5, saitEtreVu: true, hesitation: 0,
        erreurs: { attaquerFatigue: 0, oublierCombo: 0, laisserFilerAvance: 0, gaspillerSpeciale: 0, oublierSpeciale: 0, seRepeter: 0 },
        vision: { ignorer: 0, croireLaPremiere: 0 },
      },
    } as Record<NiveauCerveau, {
      profondeur?: number; // 2 : il lit un tour plus loin (plus lent)
      echantillons: number; lectureHabitudes: number; partEquilibre: number; saitEtreVu: boolean; hesitation: number;
      erreurs: { attaquerFatigue: number; oublierCombo: number; laisserFilerAvance: number; gaspillerSpeciale: number; oublierSpeciale: number; seRepeter: number };
      vision: { ignorer: number; croireLaPremiere: number };
    }>,
    // Qui lutte au niveau expert : Toto, et le dernier gardien de pont (Levan, le dernier des trois gardiens du pont
    // de l'Île de Sable). `personnages` : les mêmes noms que `stylesMonde.personnages`. `chanceDos` : sa chance de
    // saisir « Prendre le dos » (celle du fort, REGLES.priseDeDos.chanceOrdi : pas de réponse de Corentin sur ce point).
    niveauExpert: { personnages: ['toto', 'fantome-georgie'] as string[], chanceDos: 2 / 3 },
    // Les styles de lutte. Un style pèse sur les choix sans changer ce que le cerveau sait : `familles` : un plus ou
    // un moins par famille d'action ; `speciale`, `combo` : pour une action spéciale, une action qui termine un combo ;
    // `nom`, `phrase` : le mot et la courte explication montrés au joueur sur la fiche de l'adversaire, avant le combat ;
    // `endurance` : combien il tient à sa barre (1 = normal). `uniteStyle` : la taille d'un « plus » (sur la cote du choix).
    uniteStyle: 0.08,
    styles: {
      equilibre: { nom: 'Équilibré', phrase: 'Il fait un peu de tout, sans point faible marqué.', familles: {} },
      attaquant: { nom: 'Attaquant', phrase: 'Il attaque sans arrêt et défend peu.', familles: { attaque: 1, defense: -0.5 }, endurance: 0.85 },
      contreur: { nom: 'Contreur', phrase: 'Il attend ton attaque pour la contrer.', familles: { contre: 1, defense: 0.5, attaque: -0.5 } },
      endurant: { nom: 'Endurant', phrase: 'Il ménage son endurance et tient jusqu’au bout.', familles: { defense: 0.5 }, endurance: 1.4 },
      ruse: { nom: 'Rusé', phrase: 'Il feinte souvent pour te tromper.', familles: { feinte: 1 } },
      technicien: { nom: 'Technicien', phrase: 'Il enchaîne ses actions pour placer ses combos.', familles: {}, combo: 1.5, speciale: 0.5 },
      finisseur: { nom: 'Finisseur', phrase: 'Il cherche à placer son action spéciale.', familles: { attaque: 0.5 }, speciale: 1.5, endurance: 0.9 },
    } as Record<StyleLutte, { nom: string; phrase: string; familles: Partial<Record<Famille, number>>; speciale?: number; combo?: number; endurance?: number }>,
    // Le style de chaque adversaire du monde ouvert. `personnages` : par personnage (Malik, le Rival, Toto, le
    // Coureur, puis les gardiens des ponts par leur identifiant) ; pour les autres (Île des Lutteurs, avis de
    // recherche), le style est déduit de la carte : un mot de son style écrit (`parMot`, le premier trouvé), sinon
    // la famille de son action spéciale (`parFamilleSpeciale`).
    stylesMonde: {
      personnages: {
        malik: 'attaquant', rival: 'technicien', toto: 'contreur', coureur: 'endurant',
        'tyrell-banks': 'attaquant', 'grace-whitman': 'technicien', 'jake-morrow': 'equilibre', 'lena-santoro': 'ruse', 'victor-stern': 'finisseur',
        'fantome-tengiz': 'attaquant', 'fantome-pedro': 'ruse', 'fantome-afrique': 'finisseur', 'fantome-ouzbekistan': 'ruse',
        'fantome-kirghizistan': 'contreur', 'fantome-iran': 'endurant', 'fantome-georgie': 'finisseur', 'route-cocoach': 'technicien',
      } as Record<string, StyleLutte>,
      parMot: [
        { mot: 'technicien', style: 'technicien' }, { mot: 'suplex', style: 'finisseur' }, { mot: 'contre', style: 'contreur' },
        { mot: 'feinte', style: 'ruse' }, { mot: 'endur', style: 'endurant' }, { mot: 'pression', style: 'attaquant' },
      ] as { mot: string; style: StyleLutte }[],
      parFamilleSpeciale: { attaque: 'attaquant', defense: 'endurant', contre: 'contreur', feinte: 'ruse' } as Record<Famille, StyleLutte>,
    },
  },

  tombe: { plusEndurance: 3 / 5, egalite: 2 / 5, moinsEndurance: 1 / 5 },

  // Arène : l'ordinateur représente une nation à la fois (ordre : NATIONS.ordreArene). 5 adversaires
  // de plus en plus forts, la légendaire en boss ; niveau de l'ordinateur selon le rang.
  // Après une défaite, on réaffronte le même lutteur. Nation battue : 2 ou 3 boosters et 3 médailles,
  // et 1 chance sur 3 de gagner la carte du boss (qu'on peut réaffronter ensuite pour retenter).
  // Chaque victoire : +1 médaille (economie.medaillesParVictoire.arene) ; consolation inchangée.
  arene: {
    niveaux: ['facile', 'facile', 'normal', 'normal', 'fort'] as const,
    boostersParNation: [2, 3], // tirés au hasard entre ces deux nombres
    medaillesParNation: 3,
    chanceCarteBoss: 1 / 5, // 1/3 → 1/5 (30/11/2026, audit P3)
  },

  // Combat rapide : une seule période ; victoire à 10 points d'écart, par tombé, ou aux points à la
  // fin de la période. Égalité : mort subite, le premier qui marque gagne (au bout de
  // `mortSubiteMax` tours sans point, on départage comme une période normale).
  rapide: { mortSubiteMax: 10 },

  // Durée infinie : fatigue croissante pour que le combat finisse (26/11/2026, 2e version).
  // - Récupération : tous les 2 tours, puis tous les 3 tours dès le tour `debutFatigue` (20),
  //   tous les 4 tours dès le tour 30… (un tour de plus tous les `palier` tours).
  // - Coût : +1 d'endurance par action dès le tour `debutSurcout` (25), puis +1 de plus tous les
  //   `palier` tours (+2 au tour 35, +3 au tour 45…). Lutte et Souffler restent gratuits.
  // - Dès le tour `debutEpuisement`, 3 tours sans pouvoir payer aucune action = épuisement (tombé).
  //   Sans cette règle, deux lutteurs à bout peuvent lutter l'un contre l'autre sans fin.
  //   Valeur fixe (le réglage par le joueur a été retiré le 26/11/2026).
  // Cocoach, le rival du mode infini : ses 4 actions à chaque niveau (grade 1 = rare … 4 = Champion
  // du Monde), le niveau de l'ordinateur qui le joue, la récompense quand il monte de niveau, et
  // le bonus de statistiques par saison (il repart de Rare à chaque nouvelle saison, +2 % à chaque fois).
  rival: {
    decks: [
      ['simple_jambe', 'ceinture_arriere', 'parade', 'feinte'],
      ['simple_jambe', 'ceinture_arriere', 'contre', 'feinte'],
      ['matraquage', 'ceinture_arriere', 'contre', 'feinte'],
      ['matraquage', 'ceinture_arriere', 'contre', 'changement_niveau'],
    ] as IdAction[][],
    // 30/11/2026 (audit P6, choix de Corentin) : Légendaire joué par l'ordinateur normal (avant : fort,
    // 7 à 12 % de victoires, environ une heure de défaites) ; Champion du Monde reste fort (dernier défi).
    ordinateur: ['normal', 'normal', 'normal', 'fort'] as ('facile' | 'normal' | 'fort')[],
    boostersRaresParMontee: 1,
    bonusParSaison: 0.02,
  },

  infini: { debutFatigue: 20, debutSurcout: 25, palier: 10, debutEpuisement: 30 },

  // Mode Enchaînement (à l'essai : combat rapide et entre amis). Chacun compose en secret une
  // séquence de `actions` actions, comparées une à une. 12 tours par période (4 séquences).
  // Rupture (25/11/2026, 2e version) :
  // - contre réussi au 1er duel : les deux séquences s'arrêtent ; l'adversaire paie quand même
  //   l'endurance de ses actions annulées (celui qui contre ne paie pas les siennes) ;
  // - Matraquage réussi au 2e duel (`chanceFeinteRupture`) : la dernière action de l'adversaire est
  //   annulée (il la paie quand même), celle du lutteur qui a matraqué se joue normalement.
  // Initiative : on voit la dernière action de l'adversaire et on peut changer sa dernière action.
  enchainement: { actions: 3, toursParPeriode: 12, rupturesContre: [1], ruptureFeinte: 2, actionRuptureFeinte: 'matraquage' as IdAction, chanceFeinteRupture: 2 / 3 },

  // Niveau de compte : +1 toutes les 15 médailles, seulement pour montrer l'expérience du joueur.
  compte: { medaillesParNiveau: 15 },

  // Badges du profil (0.93.0, succès à vie, visibles par les amis) : seuil de chaque badge.
  // victoires : victoires en tout ; serie : meilleure série de victoires ; tombes : victoires par tombé ;
  // cartes : cartes différentes trouvées ; division : division en ligne atteinte (2 = Or) ; jours : jours de jeu de suite.
  badges: {
    premiereVictoire: 1, centVictoires: 100, cinqCentsVictoires: 500, serieDeFeu: 10, roiDuTombe: 25,
    collectionneur: 50, division: 2, champion: 1, defiDuJour: 1, fidele: 7,
  },

  // Lutte (à 0 d'endurance) : `chance` de marquer, 1 point (`chanceUnPoint`) ou 2. Au `toursAvantTombe`e tour de Lutte
  // d'affilée, l'adversaire peut tenter le tombé (mêmes chances qu'un combo).
  lutte: { chance: 3 / 10, chanceUnPoint: 0.7, pointsMin: 1, pointsMax: 2, toursAvantTombe: 4 },
  toursSansEnduranceAvantTombe: 3,

  speciale: {
    premierTour: 2,
    toursRecharge: 3,
    coutReduit: 1.5,
    coutPlein: 2,
    periode1DernierTourReduit: 4,
    periode2SeuilEndurance: 0.75,
    periode3DernierTour: 5,
    // Action spéciale réussie : l'action du tour suivant (quelle qu'elle soit) coûte cette part de son coût.
    partCoutApresReussite: 0.5,
    pointsContreSurDefense: 2, // contre spécial face à une défense : amenée au sol
    pointsDefense: 4,
    pointsFeinte: 2,
    // Feinte spéciale réussie : +4 au tour suivant si l'attaque ou le contre suivant réussit.
    bonusEnchainementFeinte: 4,
  },

  // L'équipe de départ de la bêta 2.0 (Corentin, 10/12/2026 : « au lancement de la bêta 2.0 le joueur recommence le
  // jeu avec une équipe déjà prête et jouable de la série Classique » ; règles : src/moteur/depart-beta.ts). Une
  // partie NEUVE de la démo reçoit ces six cartes classiques (une de chaque), rangées dans « Mon équipe » et dans
  // l'équipe du monde : 1 Coach + 5 Lutteurs. Choix : six nations et les quatre familles d'action spéciale
  // (contre, défense, attaque, feinte), deux lutteurs puissants (Malik, Christophe) et trois plus techniques ; des
  // personnes que le joueur croise dans le monde. `message` : la ligne du Hall, à la première visite.
  departBeta: {
    coach: 'classique-coachdavilutte',
    lutteurs: ['classique-cocoach', 'classique-quentin', 'classique-malik', 'classique-christophe', 'classique-ameline'],
    message: 'Ton équipe de la série Classique est prête\u00a0: un Coach et cinq Lutteurs t’attendent.',
  },
  // Le son du jeu (lot son de l'audit premium du 13/12/2026 ; haut-parleurs : src/page/son.ts). Les fichiers sont dans
  // public/sons/ (fabriqués par outils/sons/fabriquer.sh) et ne se téléchargent qu'après le premier toucher. Tous les
  // volumes vont de 0 à 1 et sont multipliés par le volume choisi par le joueur (réglage « Son et vibrations »).
  // - `effets` (12C) : le volume de chaque bruitage en fichier ; sans fichier (hors ligne, premier lancement), le son
  //   d'arcade fabriqué par le navigateur prend le relais. `effetsApresMs` : délai entre le premier toucher et leur
  //   téléchargement (en arrière-plan, pas au démarrage du jeu).
  // - `fonds` (12A ; règles : src/moteur/ambiance-sonore.ts ; chef d'orchestre : src/page/orchestre.ts) : le bruit du
  //   monde, en boucle, pendant qu'on est dans le monde ouvert. `volume` par fond (plage le jour, nuit, salle, ville) ;
  //   `salles` : les lieux où l'on entend la rumeur d'une salle de lutte ; les autres intérieurs (maisons, boutique,
  //   stations…) laissent entendre le dehors, étouffé (`etouffe` : filtre en Hz et volume) ; `villeNuit` : la ville la
  //   nuit, plus calme ; `lieuParDefaut` : le lieu supposé tant que le monde ne l'a pas dit.
  // - `musique` (12B ; même chef d'orchestre) : `volume` des thèmes en boucle, plus bas que les bruitages (le monde et le
  //   Hall : léger, ensoleillé ; le combat : énergique) ; `victoire` : la fanfare jouée une fois à la victoire ;
  //   `prechargerApresMs` : après ce délai de musique du monde, la musique du combat et la fanfare se téléchargent.
  // - `fondu` : durées des fondus d'entrée et de sortie d'une piste en boucle (on change de lieu, d'écran).
  // - `boucle` : `recouvrementMs` = la copie du début ajoutée à la fin de chaque boucle par fabriquer.sh (fondue dans le
  //   début au chargement : ni trou ni clic au raccord) ; `seuilSilence` : en dessous, un échantillon du bord est du
  //   silence ajouté par le décodeur MP3 (retiré).
  // - `veilleMs` : toutes les combien de millisecondes le chef d'orchestre regarde l'écran.
  son: {
    dossier: 'sons/',
    effets: {
      clic: 0.35, action: 0.45, pop: 0.5, marque: 0.8, encaisse: 0.8, bloque: 0.6, rate: 0.5, periode: 0.55, alerte: 0.6,
      tombe: 0.9, victoire: 0.7, defaite: 0.6, niveau: 0.6, palier: 0.6, booster: 0.6, gain: 0.6,
      commune: 0.5, rare: 0.6, epique: 0.65, legendaire: 0.7, champion: 0.8,
    } as Record<string, number>,
    effetsApresMs: 2500,
    fonds: {
      volume: { plage: 0.35, nuit: 0.3, salle: 0.3, ville: 0.3 },
      salles: ['club', 'ecole', 'vestiaire', 'lutteur', 'tour'] as readonly string[],
      etouffe: { filtreHz: 650, volume: 0.6 },
      villeNuit: 0.6,
      lieuParDefaut: 'ile',
    },
    // `fanfareApres` : la fanfare de victoire part après la foule (secondes : plus tard quand l'adversaire est tombé, la
    // foule dure plus longtemps) ; `fanfareTropTardMs` : un fichier arrivé plus tard que ça ne joue pas (la fête est passée).
    musique: { volume: 0.22, victoire: 0.4, prechargerApresMs: 8000, fanfareApres: { tombe: 0.9, points: 0.45 }, fanfareTropTardMs: 2500 },
    fondu: { entreeMs: 1500, sortieMs: 1000 },
    boucle: { recouvrementMs: 50, seuilSilence: 0.0005 },
    // La musique qui monte avec le combat (essai n° 4, Corentin, 23/12/2026 ; src/moteur/musique-combat.ts).
    // La tension (0 à 1) monte avec le temps écoulé sur la durée du combat, jusqu'à `avantLaFin` à égalité ; un combat à sens
    // unique n'en garde que la part `sensUnique`. Dans la période qui peut finir le combat, de `finDebutS` à `finPleinS`
    // secondes de la fin, elle monte à 1 si le score est serré (1 = égalité, 0 = l'écart qui donne la victoire : rien sous
    // `serreMin`, tout à partir de `serrePlein`). Point en or : 1. Ce qu'on entend va de `filtreBasHz` et `volumeBas` (tension
    // 0) à la musique d'origine (tension 1 ; le filtre s'ouvre jusqu'à `filtreHautHz` puis disparaît), par paliers de
    // `palier` ; la tension entendue bouge de `vitesseParS` par seconde au plus (0 à 1 en une quinzaine de secondes).
    // `calculMs` : elle est recalculée à ce rythme ; `retardMaxS` : un jeu gelé ne la fait pas bondir.
    musiqueCombat: {
      avantLaFin: 0.75, sensUnique: 0.3,
      finDebutS: 30, finPleinS: 10, serreMin: 0.5, serrePlein: 0.8,
      vitesseParS: 0.07, palier: 0.05,
      filtreBasHz: 700, filtreHautHz: 16000, volumeBas: 0.6,
      calculMs: 100, retardMaxS: 1,
    },
    veilleMs: 700,
  },
  // Le Hall d'accueil, l'aéroport WBC (Corentin, 10/12/2026 ; règles : src/moteur/hall.ts ; écran :
  // src/page/ecrans/hall.ts). Le point d'accueil du jeu : annonces officielles, mises à jour et modes de jeu.
  // Un guichet = une aventure = un mode de jeu. `couleur` / `fonce` : l'enseigne du guichet et de sa fiche ;
  // `picto` : son pictogramme (dessiné par l'écran, ni drapeau ni logo) ; `code` : les trois lettres du tampon et
  // de la carte d'embarquement ; `court` : le nom sous le tampon ; `disciplines` : ce qu'on y pratique ;
  // `ouverte` : on peut y embarquer (une seule aujourd'hui : le monde ouvert de l'archipel de Saint-Barth).
  // Les mondes qui s'ouvrent l'un après l'autre (Corentin, 12/12/2026 ; règles : src/moteur/mondes.ts). `ordre` : les
  // aventures du Hall, dans l'ordre où elles se débloquent. `pagesMiParcours` : pages de l'album des îles à compléter
  // pour le mi-parcours de Saint-Barth (Darius appelle, le guichet suivant s'ouvre pour une visite guidée). La fin de
  // Saint-Barth : la mission du champion (mission 20, REGLES.traces.finSbh), qui demande aussi les cinq lutteurs de l'Île
  // des Lutteurs battus dans une même semaine, une première fois (Corentin, 22/12/2026, D2 « Les deux » ; avant : l'une
  // ou l'autre selon les versions).
  // `visites` : les étapes de la visite guidée (où Darius emmène le joueur, ce qu'il dit ; une bulle = 120 caractères
  // au plus, comme la montre). `textes` : JARVIS devant le guichet ({nom}, {pages}), et l'annonce de la fin.
  mondes: {
    ordre: ['sbh', 'usa'] as readonly string[],
    pagesMiParcours: 2,
    visites: {
      usa: { etapes: [
        { x: 18.5, z: 238.5, texte: 'Te voilà, Coach ! Bienvenue à New York. Je te fais un tour rapide : reste près de moi.' },
        { x: -13.2, z: 10, texte: 'Times Square. Ici, les écrans ne s’éteignent jamais, et depuis peu on n’y parle que de lutte.' },
        { x: 0, z: -30, texte: 'Central Park. Des lutteurs venus de partout s’y retrouvent : tout un groupe a rejoint la ville.' },
        { x: -31.5, z: 55, texte: 'La Tour des Champions. Les luttes traditionnelles font parler d’elles dans le monde entier !' },
        { x: -31.5, z: 55, texte: 'Je vais bientôt avoir besoin de toi ici, pour découvrir ce qui se passe. Mais pas tout de suite.' },
        { x: -31.5, z: 55, texte: 'Finis d’abord tes missions à Saint-Barth. Je te ramène au Hall : on se retrouve ici après.' },
      ] },
    } as Record<string, { etapes: { x: number; z: number; texte: string }[] }>,
    textes: {
      ferme: 'Rideau baissé, Coach. {nom} ouvrira quand tu auras avancé à Saint-Barth : complète {pages} pages de l’album des îles, et Darius t’appellera.',
      attente: 'Tu as déjà fait le tour avec Darius, Coach. {nom} rouvrira quand tu auras battu Cocoach champion et les cinq lutteurs de l’Île des Lutteurs.',
      fin: 'Tu as fini l’aventure de Saint-Barth, Coach ! Le guichet {nom} est ouvert pour de bon au Hall : Darius t’y attend.',
      suivant: 'Suivant', retour: 'Retour au Hall', guide: 'Darius',
    },
  },
  // Les équipements du joueur (Corentin, 14/12/2026 ; règles : src/moteur/equipements.ts) : parachute et véhicules,
  // chacun avec ses toiles ou ses allures (« skins »). Corentin veut que le joueur cherche les quêtes annexes qui en
  // donnent : ajouter un équipement, une allure ou une quête se fait ici, sans toucher au code.
  // - `objets` : `type` (parachute ou vehicule), `destination` (où un véhicule gagné roule sans être acheté), `skins` :
  //   `couleurs` (toile du parachute : deux fuseaux alternés), `exclusif` (seulement par sa quête), `obtenir` (où l'avoir).
  // - `quetes` : quêtes annexes. `perso` : qui la donne ; `apresMission` : la mission de Saint-Barth à avoir finie ;
  //   `donne` : l'équipement (reçu à la première quête de ce type faite), `skin` : l'allure gagnée.
  equipements: {
    objets: [
      { id: 'parachute', type: 'parachute', nom: 'Parachute', destination: null, skins: [
        { id: 'parachute-wbc', nom: 'toile WBC', image: 'ui/or-email/parachute.webp', couleurs: ['#e8b64c', '#113772'], exclusif: false, obtenir: 'Darius, au pied de l’ascenseur du toit, à New York' },
        { id: 'parachute-cocoach', nom: 'toile de Cocoach', image: 'ui/or-email/parachute-cocoach.webp', couleurs: ['#c8303f', '#f6d27a'], exclusif: true, obtenir: 'Yalouz, sur l’Île Montagne, après « La trace dans la montagne »' },
      ] },
      { id: 'trottinette', type: 'vehicule', nom: 'Trottinette', destination: 'usa', phrase: 'Électrique, pliable, silencieuse. Parfaite pour arriver au tapis avant ton adversaire.', skins: [
        { id: 'trottinette-base', nom: 'trottinette électrique', image: 'ui/or-email/trottinette.webp', couleurs: ['#e8b64c', '#113772'], exclusif: false, obtenir: 'Offerte à New York' },
        { id: 'trottinette-or', nom: 'trottinette dorée de champion', image: 'ui/or-email/trottinette.webp', couleurs: ['#fff3c4', '#c8902e'], exclusif: true, obtenir: 'Le courtier pressé, à New York' },
      ] },
      { id: 'quad', type: 'vehicule', nom: 'Quad', destination: 'sbh', phrase: 'Le quad de Cocoach, réparé par Tony. Il passe partout, sauf sous la douche.', skins: [
        { id: 'quad-cocoach', nom: 'quad de Cocoach', image: 'ui/or-email/quad.webp', couleurs: ['#c8303f', '#f6d27a'], exclusif: false, obtenir: 'Mission 15 de Saint-Barth, « Le quad »' },
      ] },
      // Gagnés par une quête annexe (Corentin, 14/12/2026) : le skate (le skateur de Washington Square, New York) et la
      // pirogue (le pêcheur du Port, Saint-Barth). Une quête annexe qui donne un véhicule le débloque (vehiculesDebloques).
      { id: 'skate', type: 'vehicule', nom: 'Skate', destination: 'usa', phrase: 'Le véhicule secret de New York. Quatre roues, zéro frein, beaucoup de style.', skins: [
        { id: 'skate-base', nom: 'skate de Brooklyn', image: 'ui/or-email/skate.webp', couleurs: ['#e8b64c', '#113772'], exclusif: false, obtenir: 'Le skateur de Washington Square, à New York' },
      ] },
      { id: 'pirogue', type: 'vehicule', nom: 'Pirogue', destination: 'sbh', phrase: 'La pirogue du pêcheur du Port. Sur l’eau, elle file jusqu’au large ; sur la route, elle fait rire.', skins: [
        { id: 'pirogue-base', nom: 'pirogue du pêcheur', image: 'ui/or-email/pirogue.webp', couleurs: ['#8a5a2b', '#e8b64c'], exclusif: false, obtenir: 'Le pêcheur du Port, à Saint-Barth' },
      ] },
      // À venir avec leurs destinations (vision du 11/12) : jamais montrés au stand tant qu'ils ne sont pas débloqués.
      // Dans l'aperçu d'essai seulement, ils sont tous là, déjà achetés (Corentin, 15/12/2026 : pour les tester).
      // Le 4×4 viendra avec le rallye Paris-Dakar (Sénégal) ; une allure « pirogue de Gorée » aussi (Corentin, 14/12/2026).
      { id: 'velo', type: 'vehicule', nom: 'Vélo', destination: 'japon', avenir: true, phrase: 'Au Japon, on va au dojo à vélo. Même les champions de sumo. Surtout eux.', skins: [
        { id: 'velo-base', nom: 'vélo de Tokyo', image: 'ui/or-email/velo.webp', couleurs: ['#e5394a', '#f6d27a'], exclusif: false, obtenir: 'Une quête du Japon (à venir)' },
      ] },
      { id: 'buggy', type: 'vehicule', nom: 'Buggy', destination: 'russie', avenir: true, phrase: 'Il roule dans la neige, la boue et les flaques. Le chauffage, lui, est en option.', skins: [
        { id: 'buggy-base', nom: 'buggy de Sibérie', image: 'ui/or-email/buggy.webp', couleurs: ['#2f6fd0', '#e8b64c'], exclusif: false, obtenir: 'Une quête de Russie (à venir)' },
      ] },
      { id: '4x4', type: 'vehicule', nom: '4×4 du rallye', destination: 'afrique', avenir: true, phrase: 'Le 4×4 du rallye Paris-Dakar. Du sable, des dunes, et l’arrivée au bord du lac Rose.', skins: [
        { id: '4x4-base', nom: '4×4 du rallye', image: 'ui/or-email/4x4.webp', couleurs: ['#d9b26a', '#7a5416'], exclusif: false, obtenir: 'Le rallye Paris-Dakar, au Sénégal (à venir)' },
      ] },
    ] as { id: string; type: 'parachute' | 'vehicule'; nom: string; destination: string | null; phrase?: string; avenir?: boolean; skins: { id: string; nom: string; image: string; couleurs: [string, string]; exclusif: boolean; obtenir: string }[] }[],
    quetes: [
      { id: 'parachute-montagne', perso: 'montagne-yalouz', lieu: 'montagne', titre: 'Le parachute de Cocoach', apresMission: 5, donne: 'parachute', skin: 'parachute-cocoach',
        objectif: 'Sur l’Île Montagne, Yalouz garde quelque chose pour toi.',
        propose: 'Coach ! Cocoach a laissé ça chez nous : son parachute. Il montait au Sommet par le sentier et il sautait, juste pour voir l’archipel d’en haut. Il disait : « Le suivant en aura besoin. » C’est toi, le suivant.',
        prendre: 'Prendre le parachute', merci: 'Monte au Sommet, saute dans le vide, et touche « Parachute ». Yanis dit qu’on voit jusqu’à Saint-Barth. Moi, je dis qu’on voit surtout ses genoux trembler !',
        plus: 'Tu as déjà un parachute ? Alors prends sa toile : rouge et or, avec l’étoile. Personne d’autre ne l’a.' },
      { id: 'parachute-toit', perso: 'ny-darius-toit', lieu: 'newyork', titre: 'Le toit de New York', apresMission: 0, donne: 'parachute', skin: 'parachute-wbc',
        objectif: 'À New York, Darius t’attend au pied de l’ascenseur du toit.',
        propose: 'Coach, regarde là-haut. De ce toit, on voit tout Manhattan. J’ai une toile aux couleurs de WBC pour toi : prends l’ascenseur, saute, et ouvre ton parachute au-dessus des rues.',
        prendre: 'Prendre la toile WBC', merci: 'Pas de panique là-haut : quand tu en as assez, touche « Redescendre ». Je t’attends en bas.',
        plus: 'Tu as déjà un parachute ? Parfait : voilà une toile or et bleu, aux couleurs de WBC.' },
      // Une allure de véhicule par quête annexe (exemple pour en ajouter d'autres) : le courtier pressé de New York.
      { id: 'trottinette-courtier', perso: 'ny-courtier', lieu: 'newyork', titre: 'Le courtier pressé', apresMission: 0, donne: 'trottinette', skin: 'trottinette-or',
        objectif: 'À New York, le courtier pressé du quartier des affaires a une affaire pour toi.',
        propose: 'Toi ! Oui, toi, le coach ! J’ai gagné une trottinette dorée à un tirage au sort, mais je suis trop pressé pour apprendre à freiner. Elle est à toi. Signe ici… non, pas le temps : prends-la.',
        prendre: 'Prendre la trottinette dorée', merci: 'Elle brille tellement que les taxis s’arrêtent. Change d’allure chez moi quand tu veux… si j’ai le temps.',
        plus: 'Tu roules déjà ? Alors voilà une allure qui en jette : la trottinette dorée de champion.' },
      // Le skate (Corentin, 14/12/2026) : un défi du skateur de Washington Square, qui donne son skate.
      { id: 'skate-washington', perso: 'ny-skateur', lieu: 'newyork', titre: 'Le défi du skateur', apresMission: 0, donne: 'skate', skin: 'skate-base',
        objectif: 'À New York, un jeune skateur de Washington Square lance un défi aux lutteurs.',
        propose: 'Hé, le coach ! Ici, on dit que les lutteurs tombent tout le temps. Toi, tu sais tomber sans te faire mal, non ? Alors monte sur ma planche et fais le tour du square. Si tu restes debout, elle est à toi : j’en ai une neuve.',
        prendre: 'Relever le défi', merci: 'Pas une seule chute ! Le skate est à toi. Touche le bouton Véhicule : à New York, il roule gratuitement. Au stand, pour 500 pièces, il roule partout.',
        plus: 'Tu as déjà un skate ? Alors garde celui-là en souvenir de Washington Square.' },
      // La pirogue (Corentin, 14/12/2026) : le pêcheur du Port de l'Île principale, dès l'arrivée à Saint-Barth.
      { id: 'pirogue-pecheur', perso: 'port-pecheur', lieu: 'ile', titre: 'La pirogue du pêcheur', apresMission: 0, donne: 'pirogue', skin: 'pirogue-base',
        objectif: 'Au Port de l’Île principale, un vieux pêcheur cherche à qui confier sa pirogue.',
        propose: 'Bonjour, Coach. Ma pirogue m’a porté quarante ans sur ces eaux, mais mes bras sont fatigués. Cocoach venait pêcher avec moi, avant de partir. Il disait : « Depuis le large, on voit l’île en entier. » Prends-la, et va voir s’il avait raison.',
        prendre: 'Prendre la pirogue', merci: 'Approche-toi de l’eau et touche le bouton Véhicule. Tu peux aller jusqu’au large, mais pas descendre en pleine mer : ramène-la sur une plage. Et au stand du Port, pour 500 pièces, elle te suit sur toutes les cartes.',
        plus: 'Tu as déjà une pirogue ? Alors garde la mienne : elle porte bonheur.' },
    ] as { id: string; perso: string; lieu: string; titre: string; apresMission: number; donne: string; skin: string; objectif: string; propose: string; prendre: string; merci: string; plus: string }[],
    // Changer de toile, chez celui qui l'a donnée : « Prendre la {nom} ». `faite` : ce qu'il dit une fois la quête faite.
    mots: { choisir: 'Prendre la {nom}', choisie: 'Tu voles avec la {nom}.', faite: 'Alors, ce vol ? Tu peux changer de toile quand tu veux : passe me voir.' },
  },
  hall: {
    nom: 'Hall WBC',
    aventures: [
      { id: 'sbh', nom: 'SBH Adventure', court: 'SBH', code: 'SBH', couleur: '#3fe0d0', fonce: '#0d6f78', picto: 'ile', disciplines: 'Monde ouvert', description: 'Le monde ouvert : l’archipel de Saint-Barth, ses îles, ses ponts et ses lutteurs.', ouverte: true },
      { id: 'bra', nom: 'JJB do Brazil Adventure', court: 'JJB do Brazil', code: 'JJB', couleur: '#58d07c', fonce: '#14602f', picto: 'ceinture', disciplines: 'Grappling et JJB', description: 'Des combats de grappling et de JJB.', ouverte: false },
      { id: 'sen', nom: 'Sénégal Adventure', court: 'Sénégal', code: 'SEN', couleur: '#f59a45', fonce: '#7a3a10', picto: 'soleil', disciplines: 'Lutte gréco-romaine et beach wrestling', description: 'De la lutte gréco-romaine et du beach wrestling.', ouverte: false },
      { id: 'jap', nom: 'Japan Adventure', court: 'Japan', code: 'JPN', couleur: '#ff86a0', fonce: '#7a1c38', picto: 'portique', disciplines: 'Lutte féminine et sumo', description: 'De la lutte féminine et du sumo.', ouverte: false },
      { id: 'rus', nom: 'Russian Adventure', court: 'Russian', code: 'RUS', couleur: '#b9a2ff', fonce: '#3d2a86', picto: 'octogone', disciplines: 'MMA', description: 'Du MMA.', ouverte: false },
      { id: 'usa', nom: 'USA Adventure', court: 'USA', code: 'USA', couleur: '#6aaeff', fonce: '#173f86', picto: 'casque', disciplines: 'Lutte libre et folk wrestling', description: 'New York : Manhattan, Central Park, et la Tour des Champions universitaires.', ouverte: false, essai: true },
    ] as { id: string; nom: string; court: string; code: string; couleur: string; fonce: string; picto: string; disciplines: string; description: string; ouverte: boolean; essai?: boolean }[],
    // `essai` (Corentin, 10/12/2026) : une aventure en cours de construction. Son guichet reste fermé pour les joueurs ;
    // il n'ouvre que dans l'aperçu d'essai (ouvrirAventuresEssai, src/moteur/hall.ts).
    // Où l'on arrive, par aventure : le lieu du monde et l'endroit ; ce qui change sur sa carte d'embarquement.
    arrivees: {
      sbh: { lieu: 'ile', x: -37.2, z: -8.4 },
      usa: { lieu: 'newyork', x: 18.5, z: 238.5, vol: { numero: 'WBC 002', porte: 'B2', nomArrivee: 'New York, l’héliport de Manhattan' } },
    } as Record<string, { lieu: string; x: number; z: number; vol?: { numero?: string; porte?: string; siege?: string; nomArrivee?: string; mode?: string } }>,
    // La carte d'embarquement du guichet ouvert : le vol, la porte, le siège, d'où l'on part et où l'on arrive.
    vol: { numero: 'WBC 001', porte: 'A1', siege: '1A', depart: 'WBC', nomDepart: 'Hall d’accueil', nomArrivee: 'Île principale, la piste', mode: 'Monde ouvert' },
    // Ce que disent Darius (le conseil du bas de l'écran) et JARVIS (devant un guichet fermé ; {nom} : l'aventure,
    // {disciplines} : ce qu'on y pratiquera, {ouverte} : l'aventure où l'on peut partir).
    textes: {
      conseilDepart: 'touche le guichet {ouverte} pour partir.',
      conseilRetour: 'ton vol {ouverte} t’attend au guichet. Glisse ta carte pour repartir.',
      ferme: 'Rideau baissé, Coach. {nom} se prépare : {disciplines}. Le jour où elle ouvre, son tampon t’attendra ici. En attendant, un vol part : {ouverte}.',
      bienvenue: 'Bienvenue au Hall WBC, Coach. Voici ton passeport : chaque aventure y pose son tampon. Six guichets, un seul vol aujourd’hui : {ouverte}.',
      borne: 'Retourner au Hall',
    },
    // Les annonces du hall : `aLaUne` annonces officielles du Kit communication (les premières de la liste), plus
    // les `datees` dernières annonces datées déjà sorties ; `majs` mises à jour résumées ; `luesMax` : ce que la
    // sauvegarde retient des annonces déjà lues.
    annonces: { aLaUne: 2, datees: 1, majs: 3, luesMax: 60 },
    // L'embarquement : `seuil` : jusqu'où glisser la carte (part de la course) ; `tamponMs` : le temps de voir le tampon
    // se poser ; `departMs` : le fondu vers l'île.
    embarquement: { seuil: 0.8, tamponMs: 1100, departMs: 500 },
    // La porte « Online » (Corentin, 14/12/2026 ; étape 5 des idées iPhone) : au fond du Hall, ouverte pour tous, même
    // une partie neuve, sans passer par l'histoire. Elle ouvre les modes en ligne existants (rien n'est réécrit) ;
    // `ecran` : l'adresse du jeu ouverte ; `direct` : le combat classé lance tout de suite la recherche d'un adversaire.
    // `retours` : les adresses qui, après un mode ouvert depuis la porte (croix, « Retour », fin de combat), ramènent
    // au Hall plutôt que sur l'île. `place` : la porte sur la scène (mesures du dessin, 300 × 600).
    online: {
      nom: 'Online', titre: 'Online', sous: 'Combats en ligne, sans passer par l’histoire',
      modes: [
        { id: 'classe', titre: 'Combat classé', texte: 'Un coach de ta division, ou l’ordinateur si personne ne répond.', ecran: '#amis', icone: 'classement', direct: true },
        { id: 'amis', titre: 'Combat entre amis', texte: 'Une salle avec un code, ou un ami en ligne.', ecran: '#amis', icone: 'combat-amis' },
        { id: 'd1', titre: 'D1 par équipe', texte: 'Le championnat entre joueurs, par équipe de 5.', ecran: '#championnat', icone: 'equipe' },
        { id: 'classement', titre: 'Classement', texte: 'Tous, Amis, Pays et Challenge du mois.', ecran: '#classement', icone: 'classement-tous' },
      ] as { id: string; titre: string; texte: string; ecran: string; icone: string; direct?: boolean }[],
      d1: { avant: 'Ouvre le {date}', inscriptions: 'Inscriptions ouvertes', tour: 'Championnat en cours', aucun: 'Pas de championnat en cours', fini: 'Championnat terminé', chargement: 'Recherche du championnat…' },
      sansCompte: 'Sans compte, tes points en ligne ne sont gardés que sur ce téléphone.',
      retours: ['#monde', '#menu', '#combat', '', '#'], // jamais le menu principal (#accueil) : « Menu principal » y mène toujours
      place: { x: 118, y: 196, l: 64, h: 78 },
      // Le Nexus WBC (Corentin, 16/12/2026 ; règles : src/moteur/nexus.ts ; style « Minuit Doré » : GUIDE-DE-STYLE § 9).
      // La porte Online ouvre ce monde virtuel au lieu de la fenêtre des tuiles (`actif: false` : la fenêtre revient).
      // Plan « Les Terrasses » (choix de Corentin, 17/12/2026, après la « Place ronde ») : on apparaît sur le socle du
      // centre (`socle`) ; le tapis holographique juste devant ; les stands sur la terrasse (+3 m), l'arène du Cercle de
      // Poussière au nord (+6 m), le village et la porte du Hall au sud, au niveau de la place ; les gradins tout autour.
      // Chaque élément a sa place (`x`, `z`, en mètres) et regarde le socle (le côté le plus proche des quatre).
      // Chaque stand : sa fiche (`sur` : le petit titre or, `texte`, `chiffres` : ses cases, `image` : son illustration
      // dans public/ui/nexus/), ses modes, et le motif de son chemin (`chemin`, voir `chemins`). Un mode dont `ecran` est
      // null est « Bientôt » : grisé, il n'ouvre jamais rien. Les modes à venir (plan des combats 3D : Main à Main, Tapis
      // Libre, Ciné-Lutte) et deux socles sans nom ont déjà leur place, en « Bientôt ». Un mode peut aussi lancer un écran
      // du jeu par son nom (`lance`) : « Entre amis » du Cercle de Poussière ouvre le duel éclair en ligne (`ouvrirDuelEclair()`).
      nexus: {
        actif: true,
        lieu: 'nexus', nom: 'Nexus WBC',
        arrivee: { x: 0, z: 0 },
        socle: { rayon: 3, hauteur: 0.22 },
        // Les étages (plan « Les Terrasses », Corentin, 17/12/2026), en mètres. La place en bas (jusqu'à `terrasse.de`),
        // la terrasse en anneau (`haut`), l'arène au nord (rectangle, `haut`), le village au sud (rectangle, au niveau de
        // la place), l'extérieur au pied des gradins, les gradins (`marches` de `monte` m tous les `marche` m) jusqu'au
        // `bord`. Les escaliers : de `de` à `a` (la hauteur passe de `h0` à `h1`), sur `large` m. On ne monte pas une
        // marche de plus de `seuil` m : il faut prendre l'escalier ; on peut sauter en bas.
        etages: {
          terrasse: { de: 20, a: 31, haut: 3 },
          arene: { x0: -14, x1: 14, z0: -46, z1: -31, haut: 6 },
          village: { x0: -17, x1: 17, z0: 28, z1: 47 },
          gradins: { de: 48, marche: 0.8, monte: 0.5, marches: 12 },
          bord: 57.5, seuil: 0.7,
          // La route de lumière (Corentin, 17/12/2026, « comme dans Tron ») : tout droit vers le nord, de l'arrière de
          // l'arène jusqu'à `fin`, à la hauteur de l'arène, sur `large` m ; au bout, deux piliers bleutés (`piliers`).
          route: { large: 5, fin: -105, piliers: { x: 8, z: -107, h: 28, couleur: 0x3ee6ff } },
          escaliers: [
            { de: [0, -17], a: [0, -20.2], large: 6, h0: 0, h1: 3 }, { de: [0, 17], a: [0, 20.2], large: 6, h0: 0, h1: 3 },
            { de: [-17, 0], a: [-20.2, 0], large: 6, h0: 0, h1: 3 }, { de: [17, 0], a: [20.2, 0], large: 6, h0: 0, h1: 3 },
            { de: [-9, -27.5], a: [-9, -31.2], large: 5, h0: 3, h1: 6 }, { de: [9, -27.5], a: [9, -31.2], large: 5, h0: 3, h1: 6 },
            { de: [0, 27.8], a: [0, 31.8], large: 6, h0: 3, h1: 0 },
            // Les escaliers du pourtour (Corentin, 17/12/2026) : de l'extérieur (au pied des gradins) jusqu'à la terrasse.
            { de: [24.47, -24.47], a: [21.92, -21.92], large: 5, h0: 0, h1: 3 }, { de: [34.6, 0], a: [31, 0], large: 5, h0: 0, h1: 3 }, { de: [24.47, 24.47], a: [21.92, 21.92], large: 5, h0: 0, h1: 3 },
            { de: [-24.47, 24.47], a: [-21.92, 21.92], large: 5, h0: 0, h1: 3 }, { de: [-34.6, 0], a: [-31, 0], large: 5, h0: 0, h1: 3 }, { de: [-24.47, -24.47], a: [-21.92, -21.92], large: 5, h0: 0, h1: 3 },
          ] as { de: [number, number]; a: [number, number]; large: number; h0: number; h1: number }[],
        },
        sortie: { id: 'nexus-sortie', nom: 'Porte du Hall', x: 0, z: 46, l: 3.2, p: 1.2, h: 4.2, bouton: 'Retourner au Hall', chemin: 'hall' },
        stand: { l: 5, p: 3, h: 3 },
        vedette: { l: 7, p: 3.4, h: 3.6 },
        stands: [
          { id: 'nexus-stand-duel', nom: 'Cercle de Poussière', sur: 'Stand · Duel éclair', x: 0, z: -40, vedette: true, image: 'stand-duel', chemin: 'duel',
            texte: 'Le duel éclair sur la plage : touche la zone qui s’ouvre, la prise part. Le premier à 3 points.', chiffres: [['3', 'points'], ['45 s', 'chrono'], ['1 v 1', 'sur la plage']] as [string, string][],
            modes: [
              { id: 'classe', titre: 'Classé', ecran: null as string | null, direct: false },
              // Entre amis : le duel éclair en ligne (salle à code, sans gain), écran de la discussion « Modes de combat 3D ».
              { id: 'amis', titre: 'Entre amis', ecran: null as string | null, direct: false, lance: 'duelEclair' },
              // Ordinateur : la lutte de plage contre un des personnages du sable, tiré au sort (src/page/ecrans/duel-plage.ts).
              { id: 'ordi', titre: 'Ordinateur', ecran: null as string | null, direct: false, lance: 'duelPlage' },
            ] },
          { id: 'nexus-stand-cartes', nom: 'Combat de cartes', sur: 'Stand · Jeu de cartes', x: -23, z: -9, image: 'stand-cartes', chemin: 'cartes',
            texte: 'Le combat de cartes de WBC : contre un coach de ta division, un ami, ou l’ordinateur pour t’entraîner.', chiffres: [] as [string, string][],
            modes: [
              { id: 'classe', titre: 'Classé', ecran: '#amis' as string | null, direct: true },
              { id: 'amis', titre: 'Entre amis', ecran: '#amis' as string | null, direct: false },
              { id: 'ordi', titre: 'Ordinateur', ecran: '#rapide' as string | null, direct: false },
            ] },
          { id: 'nexus-stand-classement', nom: 'Classement', sur: 'Grand tableau', x: 23, z: -9, image: 'stand-classement', chemin: 'classement',
            texte: 'Tous les coachs, tes amis, ton pays et le Challenge du mois.', chiffres: [] as [string, string][],
            modes: [{ id: 'voir', titre: 'Voir le classement', ecran: '#classement' as string | null, direct: false }] },
          { id: 'nexus-stand-d1', nom: 'D1 par équipe', sur: 'Stand · Championnat', x: 23, z: 9, image: 'stand-d1', chemin: 'd1',
            texte: 'Le championnat entre joueurs, par équipe de 5 : inscriptions, tours et classement des équipes.', chiffres: [['5', 'par équipe']] as [string, string][],
            modes: [{ id: 'd1', titre: 'Championnat', ecran: '#championnat' as string | null, direct: false }] },
          { id: 'nexus-stand-main-a-main', nom: 'Main à Main', sur: 'Bientôt · Lot 4', x: -23, z: 9, chemin: 'futur',
            texte: 'Le sumo, le laamb et les luttes à la ceinture, main à main. Bientôt dans le Nexus.', chiffres: [] as [string, string][], modes: [] },
          // Le Tapis Libre (lot 5, sur main le 17/12/2026) : contre l'ordinateur, en lutte libre ou en Folkstyle. Ouvert à tous
          // (Corentin, 17/12/2026). `reserve: true` sur un mode le réserverait à l'administrateur et à l'aperçu d'essai.
          { id: 'nexus-stand-tapis-libre', nom: 'Tapis Libre', sur: 'Stand · Lutte en 3D', x: -14, z: -23, image: 'stand-tapis-libre', chemin: 'tapis',
            texte: 'Déplace ton lutteur sur le tapis, prépare, attaque, lutte au sol. Trois styles : la lutte libre, le Folkstyle, et l’Olympique, où tu défends toi-même au signal. Contre l’ordinateur, téléphone à l’horizontale.', chiffres: [['2 × 3 min', 'libre et Olympique'], ['3', 'périodes en Folkstyle'], ['10 pts', 'd’écart (15 en Folkstyle)']] as [string, string][],
            modes: [
              { id: 'libre', titre: 'Lutte libre', ecran: null as string | null, direct: false, lance: 'tapisLibre', arg: 'libre' },
              { id: 'folk', titre: 'Folkstyle', ecran: null as string | null, direct: false, lance: 'tapisLibre', arg: 'folk' },
              // Le style Olympique, appelé Réflexe jusqu'au 25/12/2026 (son identifiant reste « reflexe » : sauvegardes, jeu en ligne) : huit boutons, la défense au signal, 13 niveaux.
              { id: 'reflexe', titre: 'Olympique', ecran: null as string | null, direct: false, lance: 'tapisLibre', arg: 'reflexe' },
            ] },
          { id: 'nexus-stand-cine-lutte', nom: 'Ciné-Lutte', sur: 'Bientôt · Lot 6', x: 14, z: -23, chemin: 'futur',
            texte: 'Les combats des maîtres, au rythme du tambour. Bientôt dans le Nexus.', chiffres: [] as [string, string][], modes: [] },
          // Le Dojo (17/12/2026) : le duel éclair contre Malik, en lutte olympique, avec ses gains du jour (src/page/ecrans/malik-duel.ts).
          { id: 'nexus-stand-dojo', nom: 'Dojo de Malik', sur: 'Stand · Duel éclair', x: -15, z: 22, image: 'stand-dojo', chemin: 'dojo',
            texte: 'Malik t’attend pour un duel éclair en lutte olympique : 10 points d’écart ou 1 min 30. 25 pièces par victoire, 5 fois par jour.', chiffres: [['25', 'pièces'], ['5', 'par jour']] as [string, string][],
            modes: [{ id: 'malik', titre: 'Contre Malik', ecran: null as string | null, direct: false, lance: 'duelMalik' }] },
          { id: 'nexus-socle-2', nom: 'Prochain mode', sur: 'Emplacement réservé', x: 15, z: 22, petit: true, chemin: 'futur',
            texte: 'Un nouveau mode de combat prendra bientôt cette place.', chiffres: [] as [string, string][], modes: [] },
        ] as { id: string; nom: string; sur: string; x: number; z: number; vedette?: boolean; petit?: boolean; image?: string; chemin: string; texte: string; chiffres: [string, string][]; modes: { id: string; titre: string; ecran: string | null; direct: boolean; lance?: 'duelEclair' | 'duelPlage' | 'duelMalik' | 'tapisLibre'; arg?: string; reserve?: boolean }[] }[],
        // Les petits bâtiments du village (Corentin, 17/12/2026) : devant chacun, deux boutons, « Actions rapides » et
        // « Entrer ». Ses actions : les `essentiels` premières sont toujours proposées ; les autres reviennent dans les
        // actions rapides quand le joueur s'en est servi récemment (src/moteur/nexus-interieurs.ts). Dedans, une salle
        // Minuit Doré (`salle`) où chaque meuble ouvre une de ces actions (src/monde/lieux.ts).
        batiment: { l: 6, p: 5, h: 4.2 },
        batiments: [
          { id: 'nexus-boutique', nom: 'Boutique', x: -11, z: 34, chemin: 'boutique', salle: 'nexus-salle-boutique' },
          { id: 'nexus-vestiaire', nom: 'Vestiaire', x: -11, z: 42, chemin: 'vestiaire', salle: 'nexus-salle-vestiaire' },
          { id: 'nexus-reglages', nom: 'Réglages', x: 11, z: 34, chemin: 'reglages', salle: 'nexus-salle-reglages' },
        ] as { id: string; nom: string; x: number; z: number; chemin: string; salle: string }[],
        // Le club clandestin (Corentin, 17/12/2026) : sous le village, par une trappe à l'écart (pas de chemin, pas de
        // flèche au panneau) ; en bas, la salle où se regroupent les équipes de joueurs.
        club: { id: 'nexus-trappe', nom: 'Trappe', x: 11, z: 42.5, l: 2.6, p: 2.6, h: 0.4, salle: 'nexus-salle-club' },
        // Darius présente le Nexus (Corentin, 17/12/2026) : à la première arrivée, il accueille le joueur sur la place et propose une
        // visite en 6 arrêts. Il parle dans sa bulle, au-dessus de sa tête (comme les personnages du monde) : à chaque arrêt, le
        // joueur est posé et Darius vient se placer devant lui (`pres`). Il reste ensuite près du socle pour la refaire.
        darius: {
          id: 'nexus-darius', nom: 'Darius', x: 4.6, z: 3.4, modele: 'darius',
          pres: { dx: -1.6, dz: -2.2 }, bulleMs: 120000, bulleBas: 196, // sa bulle, sous lui, s'arrête à `bulleBas` px du bas (au-dessus de ses boutons) // pendant la visite, il se tient là, devant le joueur ; sa bulle reste tant qu'on n'a pas touché « Suivant »
          texte: 'Bienvenue dans le Nexus, Coach ! C’est le monde en ligne de WBC : chaque mode de combat a son stand. Tu veux que je te fasse visiter ?',
          boutons: { visiter: 'Fais-moi visiter', plusTard: 'Plus tard', suivant: 'Suivant', fin: 'Merci, Darius' },
          visite: [
            { x: 0, z: 3.2, texte: 'Ici, c’est la place. Tu apparais sur ce socle à chaque connexion. Les lignes blanches au sol mènent partout : suis-en une, elle s’allume et te guide.' },
            { x: -19.6, z: -10.6, texte: 'Sur la terrasse, les stands : le combat de cartes, le classement des coachs et la D1 par équipe. Touche un stand pour voir sa fiche et choisir ton mode.' },
            { x: 0, z: -35.4, texte: 'Tout en haut, l’arène du Cercle de Poussière : le duel éclair, entre amis en ligne ou sur le sable contre l’ordinateur. Derrière, la route de lumière file vers les piliers.' },
            { x: -13.2, z: -18.6, texte: 'Le Tapis Libre : tu déplaces ton lutteur sur tout le tapis, téléphone à l’horizontale. Trois styles t’y attendent : la lutte libre, le Folkstyle et l’Olympique, où tu défends toi-même au signal. Et au sud de la terrasse, le Dojo de Malik t’attend pour un duel en lutte olympique.' },
            { x: 0, z: 35.2, texte: 'En bas, le village : la Boutique, le Vestiaire et les Réglages. Devant chaque bâtiment, « Actions rapides » pour aller vite, ou « Entrer » pour visiter.' },
            { x: 0, z: 3.2, texte: 'Les coachs que tu croises ici te défieront volontiers, chacun dans son mode. Et le Nexus cache quelques secrets… À toi de jouer !' },
          ],
        },
        // Les coachs en ligne (Corentin, 17/12/2026) : cinq avatars de joueurs qui se promènent sur la place, chacun défie dans son
        // mode. `defi` : le mode (duel éclair : `reglement`, `niveau` 0 à 2, `style` ; Tapis Libre : `mode`, `niveau` 0 à 2 ;
        // cartes : l'écran). La première victoire du jour contre chacun rapporte `gain` pièces.
        promeneurs: {
          gain: 10,
          liste: [
            { id: 'nexus-kai', nom: 'Kaï_Sprawl', modele: 'aventurier-sport', x: -12.6, z: 4.2, bouton: 'Tapis Libre',
              texte: 'Yo ! Je suis sur le Tapis Libre depuis ce matin. Tu me fais un combat de lutte libre ?', defi: { type: 'tapis', mode: 'libre', niveau: 1 } },
            { id: 'nexus-lena', nom: 'Léna.Folk', modele: 'aventuriere-sport', x: 12.6, z: -4.2, bouton: 'Folkstyle',
              texte: 'Salut ! Le Folkstyle, c’est ma spécialité : tout se joue au sol. On essaie ?', defi: { type: 'tapis', mode: 'folk', niveau: 0 } },
            { id: 'nexus-sable', nom: 'SableNoir', modele: 'aventuriere-beach', x: 5.2, z: -13, bouton: 'Lutte de plage',
              texte: 'Pieds nus ou rien. Trois points sur le sable, tu tiens le coup ?', defi: { type: 'duel', reglement: 'plage', niveau: 1, style: 'contreur' } },
            { id: 'nexus-olymp', nom: 'Mat_Olymp', modele: 'aventurier', x: -5.2, z: 13, bouton: 'Duel olympique',
              texte: 'Dix points d’écart ou une minute trente : la vraie lutte olympique. Je t’attends.', defi: { type: 'duel', reglement: 'olympique', niveau: 1, style: 'attaquant' } },
            { id: 'nexus-deck', nom: 'Deck_Inès', modele: 'aventuriere', x: -14, z: -3, bouton: 'Combat de cartes',
              texte: 'Moi, je préfère les cartes. Un combat rapide pour voir ta collection ?', defi: { type: 'cartes', ecran: '#rapide' } },
          ] as { id: string; nom: string; modele: string; x: number; z: number; bouton: string; texte: string;
            defi: { type: 'tapis'; mode: 'libre' | 'folk'; niveau: number } | { type: 'duel'; reglement: 'plage' | 'olympique'; niveau: number; style: 'attaquant' | 'contreur' | 'technicien' } | { type: 'cartes'; ecran: string } }[],
          gagne: 'Bien joué ! Tu as gagné {n} pièces, la prime du jour.', dejaGagne: 'Bien joué ! (la prime de {nom} est déjà prise aujourd’hui)', perdu: 'Je t’ai eu cette fois ! Reviens quand tu veux.',
        },
        // Les robots d'entraînement : deux mannequins sur chaque tapis de la place, qui enchaînent les prises en boucle (les vraies
        // animations des combats 3D). `pauseS` : la garde entre deux prises.
        robots: { modeles: ['mannequin-rouge', 'mannequin-bleu'] as [string, string], prises: ['double-jambe', 'simple-jambe', 'tour-de-hanche', 'ceinture-arriere', 'souleve', 'sprawl'], garde: 'garde-base', pauseS: 1.4 },
        interieurs: {
          essentiels: 2, recents: 3, garder: 8, // garder : combien d'actions récentes la sauvegarde retient par bâtiment
          mots: {
            rapides: 'Actions rapides', entrer: 'Entrer', descendre: 'Descendre', sur: 'Actions rapides',
            essentiels: 'Les essentiels', recents: 'Utilisées récemment', vide: 'Tes dernières actions ici s’afficheront sous les essentiels.',
            instant: 'à l’instant', minutes: 'il y a {n} min', heures: 'il y a {n} h', jours: 'il y a {n} j',
            sansSkin: 'Aucun skin pour l’instant : les quêtes d’équipement (parachute, véhicules) en donnent.', skins: 'Mes skins',
          },
          // Une salle par bâtiment (largeur l, profondeur p) ; `actions` : tout ce qu'on y fait, les essentiels d'abord.
          // `ligne` : la petite ligne sous le nom, dans les actions rapides.
          salles: {
            'nexus-boutique': { lieu: 'nexus-salle-boutique', nom: 'Boutique du Nexus', l: 18, p: 13, actions: [
              { id: 'objets', nom: 'Objets', ligne: 'Objets de lutteur', icone: 'objets', action: 'presentoir', arg: 'objets' },
              { id: 'pieces', nom: 'Pièces', ligne: 'Recharger ma bourse', icone: 'pieces', action: 'presentoir', arg: 'pieces' },
              { id: 'mercato', nom: 'Mercato', ligne: 'Échanger un double', icone: 'mercato', action: 'presentoir', arg: 'mercato' },
              { id: 'boosters', nom: 'Boosters', ligne: 'Des cartes neuves', icone: 'boosters', action: 'presentoir', arg: 'boosters' },
              { id: 'offre', nom: 'Offre du jour', ligne: 'Change à minuit', icone: 'offre', action: 'presentoir', arg: 'offre-jour' },
              { id: 'buffs', nom: 'Buffs', ligne: 'Un coup de pouce sur le tapis', icone: 'buffs', action: 'presentoir', arg: 'buffs' },
            ] },
            'nexus-vestiaire': { lieu: 'nexus-salle-vestiaire', nom: 'Vestiaire du Nexus', l: 18, p: 13, actions: [
              { id: 'tenues', nom: 'Mes tenues', ligne: 'Changer de tenue', icone: 'tenues', action: 'tenues' },
              { id: 'perso', nom: 'Mon personnage', ligne: 'Son allure, son nom', icone: 'perso', ecran: '#personnage' },
              { id: 'skins', nom: 'Mes skins', ligne: 'Parachute et véhicules', icone: 'skins', action: 'nexusSkins' },
            ] },
            'nexus-reglages': { lieu: 'nexus-salle-reglages', nom: 'Salle de contrôle', l: 18, p: 13, actions: [
              { id: 'son', nom: 'Le son', ligne: 'Musique, bruitages, vibrations', icone: 'son', action: 'son' },
              { id: 'compte', nom: 'Mon compte', ligne: 'Compte et sauvegarde', icone: 'compte', action: 'compte' },
              { id: 'notifs', nom: 'Notifications', ligne: 'Ce qui me prévient', icone: 'notifs', action: 'notifications' },
              { id: 'vue', nom: 'La vue', ligne: 'La caméra du monde', icone: 'vue', action: 'vue', arg: 'camera' },
            ] },
            'nexus-trappe': { lieu: 'nexus-salle-club', nom: 'Club clandestin', l: 18, p: 13, actions: [
              { id: 'club', nom: 'Mon club', ligne: 'Gérer mon club', icone: 'club', action: 'club' },
              { id: 'equipe', nom: 'Mon équipe', ligne: 'Mes lutteurs du monde', icone: 'equipe', action: 'equipe' },
              { id: 'paliers', nom: 'Paliers du club', ligne: 'Les récompenses du club', icone: 'paliers', action: 'club', arg: 'paliers' },
            ] },
          } as Record<string, { lieu: string; nom: string; l: number; p: number; actions: { id: string; nom: string; ligne: string; icone: string; ecran?: string; action?: string; arg?: string }[] }>,
          bar: 'Bienvenue au club clandestin, coach. Ici, sous le Nexus, les équipes de joueurs se retrouvent loin des regards. Bientôt, tu pourras y rejoindre une équipe en ligne et préparer vos combats ensemble.',
        },
        // Les lieux secrets (Corentin, 17/12/2026) : le Belvédère, tout en haut des gradins derrière un pilier (une
        // plate-forme à `haut` m, son petit escalier caché) ; la Salle des archives, une porte dans le mur de la terrasse,
        // côté place ; le terminal de JARVIS, caché derrière l'arène. Chacun parle quand on s'approche.
        secrets: {
          belvedere: { id: 'nexus-belvedere', nom: 'Belvédère', x: -39, z: -39, l: 4.4, p: 4.4, haut: 8.5, pilier: { x: -35.5, z: -35.5, h: 9 },
            escalier: { de: [-34.4, -43.2] as [number, number], a: [-37.3, -40.2] as [number, number], large: 2.4, h0: 5, h1: 8.5 },
            texte: 'Le Belvédère, le lieu secret le plus haut du Nexus. D’ici, tout se voit : la place, les terrasses, l’arène et la route de lumière qui file vers les piliers. Peu de coachs sont montés jusqu’ici.' },
          archives: { id: 'nexus-archives', nom: 'Salle des archives', x: -19.15, z: -6.8,
            texte: 'La Salle des archives, cachée sous la terrasse. Ici seront gardés les champions de chaque saison du Nexus, en hologrammes. Pour l’instant, le grand tableau garde leurs noms.',
            choix: [{ nom: 'Voir le classement', ecran: '#classement' }] },
          jarvis: { id: 'nexus-terminal', nom: 'Terminal de JARVIS', x: -17, z: -44,
            texte: 'Tu m’as trouvé, Coach. Le Nexus, je l’ai bâti avec Corentin, ligne d’or après ligne d’or, pour que les lutteurs du monde entier se retrouvent au même endroit. Garde le secret… ou amène tes amis.' },
        },
        // Les chemins du socle à chaque lieu.
        chemins: {
          // Des lignes blanches continues (Corentin, 17/12/2026), toutes de la même couleur : plus larges vers les lieux
          // principaux (`principaux` : les stands de combat ouverts, l'arène, la porte du Hall), plus fines ailleurs.
          couleur: 0xf4efe0, opacite: 0.5, largeur: { principal: 0.34, secondaire: 0.14 }, principaux: ['duel', 'cartes', 'classement', 'd1', 'dojo', 'tapis', 'hall'],
          // La lumière qui court (Corentin, 17/12/2026) : quand le joueur est sur un chemin ou à moins de `distance` m, des
          // éclats blancs filent sur la ligne vers la destination, espacés de `ecart` m, à `vitesse` m/s ; la ligne passe à
          // `opaciteActive`.
          eclat: { distance: 1.8, hauteur: 1.5, vitesse: 7, ecart: 4, longueur: 0.9, opaciteActive: 0.85 },
        },
        // Le départ (Corentin, 17/12/2026 : « une vraie destination, comme l'île SBH ») : la porte Online donne un billet,
        // un tampon « Online » se pose dans le passeport au premier départ (`tampon` : sa clé dans la sauvegarde, à part
        // des six guichets), puis la téléportation (`dureeMs`) et l'arrivée sur la place. Ouvert à tous.
        billet: { titre: 'Carte d’accès', vol: 'NX 001', depart: 'WBC', nomDepart: 'Hall WBC', arrivee: 'NXS', nomArrivee: 'Nexus WBC', porte: 'Online', siege: 'Libre', mode: 'En ligne', glisse: 'Glisse pour te connecter', sous: 'Le monde des combats en ligne' },
        tampon: { id: 'nexus', code: 'NXS', court: 'Online' },
        teleportation: { texte: 'Connexion au Nexus…', sous: 'Transfert du coach {coach}', dureeMs: 2600, fonduMs: 700 },
        textes: {
          malikRince: 'Malik a assez lutté pour aujourd’hui. Reviens demain au Dojo : il t’attendra.', voir: 'Voir', bientot: 'Bientôt', entrer: 'Entrer', bientotTexte: 'Ce mode arrive bientôt dans le Nexus.', hall: 'Hall', hallAide: 'Retourner au Hall' },
        // Le relief et le décor de la place (Corentin, 17/12/2026). La place est le disque où l'on marche
        // (REGLES.monde.rayonIle) : un filet d'or en fait le tour, puis les gradins (`gradins` : premier rayon, marches,
        // largeur et hauteur d'une marche). `estrade` : les marches sous chaque stand (la vedette en a une de plus).
        // `monolithes` : tours et pyramides lumineuses au loin. `soleil` : où il se lève, au nord. `camera` : dans le
        // Nexus, le monde reste plat (pas de boule) et la vue de haut se baisse (`hauteur` : part de sa hauteur) pour
        // qu'on voie l'horizon. `plan` : le panneau indicateur ; `bancs`, `bornes` : décor solide ; `tapis` : les deux tapis
        // holographiques de la place, en diagonale (on marche dessus).
        decor: {
          estrade: { marches: 2, hauteur: 0.16, deborde: 1.4 },
          monolithes: [
            { x: -48, z: -62, l: 5, h: 30, forme: 'tour' }, { x: 46, z: -58, l: 6, h: 24, forme: 'tour' }, { x: -20, z: -84, l: 14, h: 18, forme: 'pyramide' },
            { x: 26, z: -90, l: 18, h: 22, forme: 'pyramide' }, { x: -74, z: -20, l: 4, h: 20, forme: 'tour' }, { x: 74, z: -14, l: 5, h: 26, forme: 'tour' },
          ] as { x: number; z: number; l: number; h: number; forme: 'tour' | 'pyramide' }[],
          soleil: { z: -95, y: 7, rayon: 12 },
          camera: { hauteur: 0.4, recul: 1.25, remonteDes: 20, remonteSur: 10 }, // `recul` : la vue de haut s'éloigne (dézoome) ; vers le village (z de 20 à 30 m), elle remonte à sa hauteur normale
          plan: { id: 'nexus-plan', nom: 'Plan du Nexus', x: 4, z: 4, h: 3.6,
            texte: 'Plan du Nexus : le Cercle de Poussière droit devant, derrière le tapis. Le Combat de cartes et le Classement de chaque côté, puis les autres stands sur l’anneau. La Boutique, le Vestiaire et les Réglages en bas, la porte du Hall tout au sud.' },
          bancs: [{ x: -3.4, z: -13.6, angle: -0.9 }, { x: 3.4, z: 13.6, angle: 2.25 }, { x: 9.3, z: 21.5, angle: -2.70 }] as { x: number; z: number; angle: number }[],
          bornes: [{ x: -5.4, z: -20.3 }, { x: 5.4, z: -20.3 }, { x: -5, z: 25.5 }, { x: 5, z: 25.5 }] as { x: number; z: number }[],
          tapis: [{ x: -8.5, z: -8.5, rayon: 4 }, { x: 8.5, z: 8.5, rayon: 4 }] as { x: number; z: number; rayon: number }[], // deux tapis, en diagonale (Corentin, 17/12/2026)
        },
        // Le sol (Corentin, 17/12/2026, étape 3) : la grille d'or n'apparaît que dans un cercle de `grille.rayon` m autour du
        // joueur (fondu sur `fondu` m, une ligne tous les `pas` m) ; ailleurs, un sol noir lisse qui reflète très légèrement
        // le ciel et le décor (`reflet` : métal, rugosité, force ; `taille` : la finesse de l'image des reflets, prise une
        // fois au chargement depuis `hauteur` m au-dessus du socle).
        sol: { grille: { rayon: 4, fondu: 1.6, pas: 1, opacite: 0.75 }, reflet: { metal: 0.85, rugosite: 0.12, force: 1.3, taille: 128, hauteur: 2 } },
        // Les couleurs de la place (Minuit Doré) : fond, ciel, grille, soleil, lueur des stands.
        couleurs: { fond: 0x07060f, ciel: 0x171032, horizon: 0x6b3a12, grille: 0xe8b64c, soleilHaut: '#fff3c4', soleilBas: '#e8902a', stand: 0x1a1626, or: 0xe8b64c },
      },
    },
    // Le compteur « joueurs qui ont testé » (Corentin, 10/12/2026), en haut à droite du hall. Le chiffre vient du
    // vrai jeu, dans l'adresse (…/beta/?testeurs=123 ; `parametre` : le même nom que REGLES.betaTesteurs du vrai jeu) :
    // la démo ne le demande à aucun serveur. `max` : au-delà, le chiffre est ignoré ; `cle` : où il est gardé sur
    // l'appareil pour les visites sans chiffre dans l'adresse ; `monteeMs` : le temps que met le chiffre à grimper de
    // 0 à sa valeur ; `bulleMs` : la bulle se referme seule ; `bulle`, `aria` : ses textes ({n} : le chiffre).
    compteur: { parametre: 'testeurs', max: 9_999_999, cle: 'wbc-hall-testeurs', monteeMs: 1200, bulleMs: 3500, bulle: 'Nombre de joueurs qui ont testé !', aria: 'Joueurs qui ont testé : {n}' },
    // La piste de l'Île principale (clin d'œil à l'aéroport de Saint-Barth : une piste courte qui finit au bord de
    // l'eau, entre la rade du Port et la baie du nord). `de` → `a` : l'axe de la piste (m), `large` : sa largeur ;
    // `avion` : le petit avion posé en début de piste ; `borne` : le petit terminal « Hall WBC » ; `arrivee` : où le
    // joueur apparaît en venant du hall, à côté de l'avion ; `acces` : le bout de chemin qui relie la borne au
    // chemin du Port.
    piste: {
      de: { x: -37.4, z: -14 }, a: { x: -23.6, z: -6 }, large: 4,
      avion: { id: 'piste-avion', nom: 'Avion du Hall WBC', x: -34.4, z: -12.2, taille: 3 },
      borne: { id: 'piste-hall', nom: 'Hall WBC', x: -33.7, z: -6.5, l: 2.4, p: 1.6, h: 2.6 },
      arrivee: { x: -37.2, z: -8.4 },
      acces: [[-31.5, 2.4], [-32.4, -1.2], [-33.7, -4.6]] as [number, number][],
    },
  },
  // Le menu principal « Prime Time » et la navigation unique (Corentin, 17/12/2026 ; guide de style § 10 ; plan :
  // docs/monde-ouvert/plan-menu-principal.md § 4 et § 6 ; règles : src/moteur/menu-principal.ts).
  // `adresse` : le menu ; `cartes` : la sous-page « Modes de cartes » (l'ancien accueil du jeu de cartes, qui n'est plus
  // un menu). `bases` : les écrans d'où l'on part et où « Retour » ramène. `retours` : les adresses qui veulent dire
  // « revenir » (boutons Retour des sections, fin d'un combat) : elles ramènent à la dernière base ; à l'ouverture du jeu,
  // au menu. `couchee` : largeur au-delà de laquelle le menu n'est plus couché d'un quart de tour (téléphone debout).
  // `petitHaut` : en dessous de cette hauteur (couché), les phrases des tuiles se cachent.
  primeTime: {
    adresse: '#accueil',
    cartes: '#menu',
    // Les quatre rubriques du nouvel accueil (lot A, 23/12/2026) sont des bases : « Retour » d'un écran ouvert depuis une
    // rubrique y ramène. Elles ne s'ouvrent que si le nouvel accueil est allumé (accueilNouveau ci-dessous).
    bases: ['#accueil', '#monde', '#hall', '#menu', '#aventure', '#enligne', '#rubrique-entrainement', '#rubrique-competition', '#rubrique-cartes', '#rubrique-profil'] as const,
    retours: ['', '#'] as readonly string[],
    couchee: 600,
    petitHaut: 360,
    // Les illustrations des tuiles : celles du lot outils/pieces-a-joindre/lots/menu-prime-time.json (18/12/2026), rangées
    // dans public/ui/prime-time/. Un nom avec « / » se lit sous public/ui/ ({nom}.webp) ; un nom seul, sous public/ui/fonds/
    // (fonds provisoires des images pas encore livrées : l'entraînement). `noel` : du `du` au `au` (mois-jour), la tuile
    // Événements garde l'illustration du marché de Noël (consigne du lot). `fond` : derrière tout le menu, très sombre.
    // `tapis` : la grande tuile Tapis Libre ; `luttes` : la tuile Luttes du monde (lot luttes-du-monde, 18/12/2026).
    images: { aventure: 'prime-time/aventure', enLigne: 'prime-time/en-ligne', tapis: 'prime-time/carte-tapis-libre', luttes: 'prime-time/luttes-du-monde', collection: 'prime-time/collection', boutique: 'prime-time/boutique', evenements: 'prime-time/evenements' },
    noel: { du: '12-01', au: '12-31', images: { evenements: 'evenement-noel' } as Record<string, string> },
    fond: 'prime-time/fond-menu',
    // Les quatre tuiles numérotées, dans l'ordre (01 à 04) ; `ecran` : l'adresse ouverte, ou `action` : ce que fait le menu.
    // Menu validé par Corentin le 18/12/2026 (https://claude.ai/artifact/KRcHueoMzuw6zfHZJx9EUc) : le Tapis Libre devient la
    // grande tuile (mode par défaut), l'Aventure et En ligne s'empilent au milieu, et « Luttes du monde » prend la place 01.
    // L'Entraînement (les prises avec Cocoach) se lance depuis le Tapis Libre.
    tuiles: [
      { id: 'luttes', titre: 'Luttes du monde', ecran: '#luttes' },
      { id: 'collection', titre: 'Ma collection', ecran: '#collection' },
      { id: 'boutique', titre: 'Boutique', ecran: '#boutique' },
      { id: 'evenements', titre: 'Événements', ecran: '#tournois' },
    ] as readonly { id: 'luttes' | 'collection' | 'boutique' | 'evenements'; titre: string; ecran?: string }[],
    // Le nouvel accueil (lot A du dossier WBC-Menu, 23/12/2026 ; pour tous depuis la 0.141.0, Corentin, 25/12/2026). Trois
    // panneaux au lieu de sept (Tapis Libre, Histoire, Luttes du monde), la barre du bas (Entraînement, Compétition, Cartes,
    // Boutique) et quatre rubriques qui mènent aux écrans actuels. Le menu classique reste au choix : Profil ›
    // Menu classique, Réglages › Jeu, ou `?accueil=ancien` (réglage local `cle` ; `?accueil=nouveau` pour revenir).
    // Règles : src/moteur/accueil-nouveau.ts ; écran : src/page/ecrans/accueil-nouveau.ts.
    // `cible` d'une tuile : une adresse (« #collection ») ou une action du jeu (« action:solo ») ; `bientot` : pas encore ouverte.
    // `fond` : l'illustration de la rubrique, prise dans public/ui/fonds/ par src/page/fonds.ts.
    accueilNouveau: {
      cle: 'wbc-accueil-nouveau',
      parametre: 'accueil',
      textes: {
        tapisEtiquette: 'Lutte olympique', tapisTitre: 'Tapis Libre', solo: 'Lutter en solo', amis: 'Entre amis',
        histoire: 'Histoire', maMission: 'Ma mission', commencer: 'Commencer',
        luttes: 'Luttes du monde', luttesLigne: '{n} disciplines · {j} jouables', explorer: 'Explorer',
        reglages: 'Réglages', menu: '‹ Menu principal', bientot: 'Bientôt', aFaire: 'À faire',
        reprendre: 'Reprendre', recharger: 'Recharger',
        interrupteur: 'Menu simplifié',
      },
      barre: [
        { id: 'entrainement', titre: 'Entraînement', cible: '#rubrique-entrainement' },
        { id: 'competition', titre: 'Compétition', cible: '#rubrique-competition' },
        { id: 'cartes', titre: 'Cartes', cible: '#rubrique-cartes' },
        { id: 'boutique', titre: 'Boutique', cible: '#boutique' },
      ] as readonly { id: 'entrainement' | 'competition' | 'cartes' | 'boutique'; titre: string; cible: string }[],
      profil: '#rubrique-profil',
      rubriques: [
        { id: 'entrainement', adresse: '#rubrique-entrainement', titre: 'Entraînement', fond: 'entrainement', tuiles: [
          { id: 'cocoach', titre: 'Avec Cocoach', ligne: 'Apprendre les prises, pas à pas', ico: 'medaille', cible: 'action:cocoach' },
          { id: 'solo', titre: 'Contre l’ordinateur', ligne: 'Un combat tout de suite, au Tapis Libre', ico: 'ordinateur-fort', cible: 'action:solo' },
          { id: 'partenaire', titre: 'Partenaire', ligne: 'Ouvrir une salle du tapis à deux', ico: 'combat-amis', cible: 'action:partenaire' },
          { id: 'plage', titre: 'Lutte de plage', ligne: 'Un duel sur le sable', ico: 'beach', cible: 'action:plage' },
          { id: 'tapis', titre: 'Tous les modes du Tapis', ligne: 'Défi du jour, entraînement et salle', ico: 'combat', cible: '#tapis' },
          { id: 'prises', titre: 'Les prises', ligne: 'La bibliothèque en 3D', ico: 'enchainement', cible: 'action:prises', bientot: true },
        ] },
        { id: 'competition', adresse: '#rubrique-competition', titre: 'Compétition', fond: 'tournois', tuiles: [
          { id: 'classe', titre: 'Classé', ligne: 'Tapis 3D ou cartes, contre ta division', ico: 'puissance', cible: 'action:classe' },
          { id: 'tournois', titre: 'Tournois', ligne: 'Individuel et par équipe', ico: 'tournois', cible: '#tournois' },
          { id: 'defi', titre: 'Défi du jour', ligne: 'Un adversaire par jour', ico: 'defi-jour', cible: 'action:defi' },
          { id: 'classements', titre: 'Classements', ligne: 'Divisions, amis et pays', ico: 'classement', cible: '#classement' },
          { id: 'nexus', titre: 'Nexus WBC', ligne: 'La place des joueurs en ligne', ico: 'en-ligne', cible: 'action:nexus' },
          { id: 'enligne', titre: 'Autres modes en ligne', ligne: 'Duel éclair, D1, Pôle, amis', ico: 'equipe', cible: '#enligne' },
          { id: 'regarder', titre: 'À regarder', ligne: 'Les combats en direct', ico: 'monde-micro', cible: 'action:regarder', bientot: true },
        ] },
        { id: 'cartes', adresse: '#rubrique-cartes', titre: 'Cartes', fond: 'arene', tuiles: [
          { id: 'collection', titre: 'Ma collection', ligne: '{n} cartes', ico: 'collection', cible: '#collection' },
          { id: 'combat', titre: 'Combat de cartes', ligne: 'Entraînement, en ligne, défis', ico: 'combat', cible: '#combat' },
          { id: 'histoire', titre: 'Histoire des cartes', ligne: 'Le parcours des quêtes', ico: 'histoire', cible: '#histoire' },
          { id: 'fusion', titre: 'Fusion', ligne: 'Améliorer ses cartes', ico: 'fusion', cible: '#fusion' },
          { id: 'carriere', titre: 'Carrière', ligne: 'La tournée des nations', ico: 'carriere', cible: '#arene' },
          { id: 'saison', titre: 'Saison sportive', ligne: 'La progression du club', ico: 'saison', cible: '#saison' },
          { id: 'quetes', titre: 'Quêtes du jour', ligne: 'Objectifs du jour', ico: 'quetes', cible: '#quetes' },
          { id: 'pass', titre: 'Pass du mois', ligne: 'Les paliers et leurs cadeaux', ico: 'pass', cible: '#pass' },
        ] },
        { id: 'profil', adresse: '#rubrique-profil', titre: 'Profil', fond: 'carriere', tuiles: [
          { id: 'lutteur', titre: 'Mon lutteur', ligne: 'Profil, tenues et progression', ico: 'personnage-bleu', cible: '#lutteur' },
          { id: 'cadeau', titre: 'Cadeau du jour', ligne: 'À récupérer', ico: 'cadeau', cible: 'action:cadeau' },
          { id: 'recompenses', titre: 'Récompenses', ligne: 'Boosters et cadeaux à ouvrir', ico: 'bouton-coffre', cible: '#recompenses' },
          { id: 'club', titre: 'Mon club', ligne: 'Tes lutteurs, niveau du club', ico: 'club', cible: '#club' },
          { id: 'pole', titre: 'Mon Pôle Espoir', ligne: 'Championnat par équipe', ico: 'ceinture', cible: '#clan' },
          { id: 'social', titre: 'Amis et social', ligne: 'Amis, pôles, parrainage', ico: 'social', cible: '#social' },
          { id: 'challenges', titre: 'Challenge ton Créateur', ligne: 'Défie les créateurs', ico: 'createur', cible: '#challenges' },
          { id: 'actualites', titre: 'Actualités', ligne: 'Les nouveautés du jeu', ico: 'notification', cible: 'action:nouveautes' },
          { id: 'compte', titre: 'Mon compte', ligne: 'Sauvegarder ou récupérer ma progression', ico: 'sauvegarde', cible: 'action:compte' },
          { id: 'modes', titre: 'Tous les modes', ligne: 'Retrouver les anciens accès', ico: 'bouton-menus', cible: '#aventure' },
          { id: 'ancien', titre: 'Menu classique', ligne: 'Le menu d’avant · retour dans Réglages › Jeu', ico: 'reglages', cible: 'action:ancien' },
        ] },
      ] as readonly { id: 'entrainement' | 'competition' | 'cartes' | 'profil'; adresse: string; titre: string; fond: string; tuiles: readonly { id: string; titre: string; ligne: string; ico: string; cible: string; bientot?: boolean }[] }[],
    },
    textes: {
      marque: 'Wrestling Battle Card',
      aventure: 'Aventure',
      reprendre: 'Reprendre',
      commencer: 'Commencer',
      enLigne: 'En ligne · en direct',
      enLigneTitre: 'Classé & Nexus',
      jouerEnLigne: 'Jouer en ligne',
      amisEnLigne: 'amis en ligne',
      lutteurs: 'lutteurs dans le Nexus',
      direct: 'En direct',
      classements: 'Classements',
      nouveautes: 'Nouveautés',
      reglages: 'Réglages',
      cartes: 'Modes de cartes',
      retourMenu: '‹ Menu principal',
      entrainement: 'Les prises, en 3D, avec Cocoach',
      tapisTitre: 'Tapis Libre', tapisEtiquette: 'Lutte olympique', tapisDefaut: 'Mode par défaut',
      tapisPhrase: 'Un combat tout de suite, contre l’ordinateur, ou pour apprendre les prises avec Cocoach.',
      lutter: 'Lutter',
      luttes: '{n} luttes · {j} jouables',
      jarvis: 'Aide · signaler',
      // La gélule « Admin » de l'en-tête (Corentin, 18/12/2026) : le tableau de bord, pour l'administrateur seul.
      admin: 'Admin', adminDetail: 'Tableau de bord', adminPhotos: '{n} photo(s) à vérifier',
      tousModes: 'Tous les modes ▸',
      coach: 'Coach, compte et aide',
      boutique: '{n} pièces',
      // Mon lutteur, étape 6 (Corentin, 19/12/2026) : la fin du pass du mois sur la tuile Boutique (le pass n'a pas de tuile).
      boutiquePass: '{n} pièces · Pass : fin dans {reste}',
      collection: '{n} cartes',
      evenementsAucun: 'Tournois et Défi du jour',
      chapitreSbh: 'Chapitre 1 · Saint-Barth',
      chapitreUsa: 'Chapitre 2 · New York',
      chapitreSuite: 'La Route des Nations',
      missionSur: 'Mission {n} sur {total}.',
    },
    // L'écran Aventure (étape 2, 17/12/2026, choix de Corentin) : quatre cartes de modes, la rangée des modes de cartes, la
    // bande « Les prises » (bientôt). `image` : un fond provisoire de public/ui/fonds/ ; `jouer` : ce que lance la carte.
    aventure: {
      adresse: '#aventure',
      titre: 'Aventure',
      cartes: [
        { id: 'histoire', etiquette: 'Histoire', image: 'prime-time/carte-histoire', jouer: 'Reprendre' },
        { id: 'tapis', etiquette: 'Combat 3D', titre: 'Tapis Libre', ligne: 'Lutte libre ou Folkstyle, contre l’ordinateur', image: 'prime-time/carte-tapis-libre', jouer: 'Jouer' },
        { id: 'plage', etiquette: 'Sable', titre: 'Lutte de plage', ligne: 'Un duel sur le sable, contre un lutteur de l’île', image: 'evenement-beach', jouer: 'Jouer' },
        { id: 'defi', etiquette: 'Aujourd’hui', titre: 'Défi du jour', image: 'prime-time/carte-defis', jouer: 'Jouer' },
      ] as readonly { id: 'histoire' | 'tapis' | 'plage' | 'defi'; etiquette: string; titre?: string; ligne?: string; image: string; jouer: string }[],
      modes: 'Modes de cartes',
      prises: 'Les prises',
      imagePrises: 'prime-time/bande-prises', imageModes: 'prime-time/carte-modes-cartes', // illustrations du lot (18/12/2026)
      prisesTexte: 'Chaque prise expliquée, avec son animation en 3D',
      bientot: 'Bientôt',
      defiFait: 'Réussi aujourd’hui ✓',
      defiFerme: 'S’ouvre après tes premiers combats',
    },
    // L'écran En ligne (étape 3, 17/12/2026, choix de Corentin) : quatre cartes et « À regarder » (bientôt), la rangée des
    // modes en ligne, la bande Classements. `relireS` : les chiffres vivants (joueurs et amis en ligne) ne sont relus qu'au
    // plus toutes les `relireS` secondes (le serveur ne tourne pas pour rien) ; sans réseau, ils ne s'affichent pas.
    enLigne: {
      adresse: '#enligne',
      titre: 'En ligne',
      relireS: 120,
      cartes: [
        { id: 'classe', etiquette: 'Classé', titre: 'Combat classé', ligne: 'Un coach de ta division, ou l’ordinateur si personne ne répond', image: 'prime-time/carte-classe', jouer: 'Chercher' },
        { id: 'duel', etiquette: 'Duel 3D', titre: 'Duel éclair', ligne: 'Toi contre un ami, chacun sur son téléphone', image: 'prime-time/carte-duel-ligne', jouer: 'Jouer' },
        { id: 'nexus', etiquette: 'Monde 3D', titre: 'Nexus WBC', ligne: 'La place des joueurs en ligne, ses stands et ses coachs', image: 'prime-time/carte-nexus', jouer: 'Entrer' },
        { id: 'amis', etiquette: 'Privé', titre: 'Entre amis', ligne: 'Une salle de combat de cartes, avec un code', image: 'prime-time/carte-amis', jouer: 'Jouer' },
        { id: 'regarder', etiquette: 'Bientôt', titre: 'À regarder', ligne: 'Les combats des pôles et des tournois, en direct', image: 'prime-time/carte-direct', jouer: 'Bientôt', bientot: true },
      ] as readonly { id: 'classe' | 'duel' | 'nexus' | 'amis' | 'regarder'; etiquette: string; titre: string; ligne: string; image: string; jouer: string; bientot?: boolean }[],
      modes: 'Aussi en ligne',
      joueurs: '{n} joueur(s) en ligne',
      amis: '{n} ami(s)',
      classements: 'Classements',
      imageClassements: 'prime-time/bande-classements', // illustration du lot (18/12/2026)
    },
    // Le premier lancement (étape 4, Corentin, 17/12/2026) : une question, puis le premier entraînement guidé du Tapis Libre
    // avec Cocoach, puis la récompense et le rappel des commandes. Chaque réponse règle le niveau de l'ordinateur proposé
    // d'abord au Tapis Libre (`niveau` : 0 facile, 1 moyen, 2 difficile) et la longueur des explications de Cocoach
    // (`court` : la phrase courte de chaque étape). `recompense` : à la fin du premier entraînement (fini ou passé).
    premier: {
      adresse: '#premier',
      modifier: '#experience',
      question: 'As-tu déjà fait de la lutte ?',
      sous: 'Cocoach adapte ton entraînement à ta réponse. Tu pourras la changer dans Réglages.',
      reponses: [
        { id: 'jamais', titre: 'Jamais', ligne: 'Je découvre la lutte', niveau: 0, court: false },
        { id: 'fan', titre: 'Je suis fan', ligne: 'Je regarde, je ne lutte pas', niveau: 0, court: false },
        { id: 'proches', titre: 'Mes proches', ligne: 'De la famille ou des amis luttent', niveau: 0, court: false },
        { id: 'combat', titre: 'Autre sport de combat', ligne: 'Judo, jiu-jitsu, MMA, boxe…', niveau: 1, court: false },
        { id: 'lutte', titre: 'J’ai lutté', ligne: 'J’ai pratiqué, j’ai arrêté', niveau: 1, court: true },
        { id: 'lutteur', titre: 'Je lutte', ligne: 'Je m’entraîne en club', niveau: 2, court: true },
      ] as readonly { id: 'jamais' | 'fan' | 'proches' | 'combat' | 'lutte' | 'lutteur'; titre: string; ligne: string; niveau: number; court: boolean }[],
      recompense: { pieces: 50, booster: 'classique' as const, titre: 'Ton premier entraînement' },
      fin: { sur: 'Premier entraînement', titre: 'Tu es prêt !', bouton: 'On lutte !' },
      // Les duels 3D (plage, Malik, coachs du Nexus) suivent la réponse (Corentin, 18/12/2026), en douceur : pendant la prise
      // en main (`priseEnMain` premiers duels 3D), un débutant (réponse de niveau 0) a l'adversaire un cran plus facile et les
      // autres son niveau propre ; ensuite, seul un lutteur en club (niveau 2) l'a un cran plus fort (jamais au-delà du dernier).
      duels: { priseEnMain: 5, debutantMoins: 1, lutteurPlus: 1 },
      // Illustrations du lot menu-prime-time (18/12/2026) : Darius derrière la question, Cocoach derrière la fin.
      image: 'prime-time/premier-lancement', imageFin: 'prime-time/premier-match',
      // Le rappel des commandes, à la fin du premier entraînement.
      commandes: [
        { geste: 'Pouce gauche', texte: 'Glisse pour te déplacer' },
        { geste: 'Pré-action', texte: 'Prépare : feinte de loin, tirade de près' },
        { geste: 'Jambes', texte: 'Attaque aux jambes quand il brille' },
        { geste: 'Projection', texte: 'Le gros coup, après une pré-action' },
        { geste: 'Au sol', texte: 'Touche quand le curseur est dans le doré' },
        { geste: 'Défense', texte: 'Automatique : garde ta barre d’équilibre haute' },
      ] as readonly { geste: string; texte: string }[],
      changer: 'Mon expérience de la lutte',
    },
    // La boutique (étape 5, Corentin, 17/12/2026 : couchée, refaite en onglets, les skins « à gagner »). Les achats et les
    // prix ne changent pas (REGLES.economie, boutiqueEuros…). `sections` : une partie demandée par un autre écran (le « + » des
    // pièces du monde, le stand Nemea…) ouvre son onglet.
    boutique: {
      adresse: '#boutique',
      titre: 'Boutique',
      onglets: [
        { id: 'une', nom: 'À la une' },
        { id: 'jour', nom: 'Offre du jour' },
        { id: 'boosters', nom: 'Boosters' },
        { id: 'objets', nom: 'Objets' },
        { id: 'buffs', nom: 'Buffs' },
        { id: 'pieces', nom: 'Pièces' },
        { id: 'champions', nom: 'Champions' },
        { id: 'mercato', nom: 'Mercato' },
        { id: 'gagner', nom: 'À gagner' },
      ] as readonly { id: 'une' | 'jour' | 'boosters' | 'objets' | 'buffs' | 'pieces' | 'champions' | 'mercato' | 'gagner'; nom: string }[],
      sections: { '.boutique-jour': 'jour', '[data-boutique-objets]': 'objets', 'section.bloc.boutique': 'boosters', '.boutique-buffs': 'buffs', '.boutique-pieces': 'pieces', '.boutique-champions': 'champions', '.boutique-transferts': 'mercato' } as Record<string, string>,
      // La bannière d'« À la une » (illustration du lot, 18/12/2026) : cachée quand le Marché de Noël est ouvert à sa place.
      banniere: { image: 'prime-time/banniere-boutique', etiquette: 'Chaque jour', titre: 'Nouveautés en boutique', ligne: 'Une offre du jour, des objets qui changent, des boosters à ouvrir.', bouton: 'Voir les boosters' },
      populaires: 'Les plus populaires',
      gagner: 'À gagner',
      gagnerTexte: 'Ces skins ne s’achètent pas : ils se gagnent dans l’aventure.',
      gagnerLutteurs: 'Skins de lutteurs : avoir une carte de la personne, puis la choisir au Vestiaire.',
      gagne: 'Gagné ✓',
    },
    // Boosters et récompenses (étape C de docs/studio/PLAN-PRIME-TIME-PARTOUT.md, Corentin, 18/12/2026) : l'ouverture garde
    // le sachet et son animation, habillée en Prime Time et couchée ; les récompenses s'ouvrent toutes à la suite ; un
    // résumé final en 3 colonnes. QCM : médailles avec les pièces, tout le reste (styles, cadres, buffs…) dans « objets ».
    recompenses: {
      adresse: '#recompenses',
      titre: 'Récompenses',
      aOuvrir: 'À ouvrir',
      toutOuvrir: 'Tout ouvrir',
      ouvrir: 'Ouvrir',
      rien: 'Rien à ouvrir',
      rienTexte: 'Le mode histoire, les quêtes du jour, la saison sportive et Mon Club déposent leurs récompenses ici. Reviens après tes prochains combats !',
      jouer: 'Jouer',
      passer: 'Passer',
      resume: 'Tes gains',
      colonnes: { cartes: 'Cartes', objets: 'Objets', pieces: 'Pièces et médailles' },
      vide: { cartes: 'Pas de carte cette fois', objets: 'Pas d’objet cette fois', pieces: 'Pas de pièces cette fois' },
      continuer: 'Continuer',
    },
    // L'écran « Mon lutteur » (#lutteur, étape 1 du chantier « Mon lutteur », maquette validée par Corentin le 18/12/2026) :
    // couché, 4 onglets. Étape 1 : on y range ce qui existe (personnage, tenues, skins, carte Personnage) ; le teint, les
    // couleurs (étape 2) et le choix de la célébration (étape 3) arrivent ensuite. Règles : src/moteur/casier.ts.
    lutteur: {
      adresse: '#lutteur',
      titre: 'Mon lutteur',
      onglets: [
        { id: 'apparence', nom: 'Apparence' },
        { id: 'tenues', nom: 'Tenues' },
        { id: 'prises', nom: 'Prises' },
        { id: 'celebrations', nom: 'Célébrations' },
        { id: 'piste', nom: 'Piste' },
        { id: 'boutique', nom: 'Boutique' },
        { id: 'profil', nom: 'Profil' },
      ],
      personnage: 'Personnage',
      avatars: { lutteur: 'Lutteur', lutteuse: 'Lutteuse' },
      bientotApparence: 'Bientôt : le teint, la coiffure et les couleurs de ton singlet et de tes chaussures.',
      filtres: { tout: 'Tout', tenues: 'Tenues', nations: 'Nations', personnes: 'Personnes réelles', favoris: 'Favoris' },
      // Étape 2, le casier (Corentin, 18/12/2026) : « Possédé / Tout », la coche de l'objet porté, l'étoile des favoris
      // (rangés en premier), un onglet vide qui mène à la Boutique ; le casier du Vestiaire du monde ouvre cet onglet.
      possede: { possede: 'Possédé', tout: 'Tout' },
      favori: 'Favori', ajouterFavori: 'Ajouter aux favoris', retirerFavori: 'Retirer des favoris',
      vide: {
        favoris: 'Touche l’étoile d’une tenue ou d’un skin gagné pour le ranger ici.',
        personnes: 'Un skin de personne réelle se gagne avec une de ses cartes : ouvre des boosters à la Boutique.',
        autre: 'Rien à montrer ici pour l’instant. Gagne de nouvelles cartes et tenues en jouant, ou passe à la Boutique.',
      },
      boutique: 'Boutique',
      retourVestiaire: 'Retour au Vestiaire',
      // Étape 3, l'aperçu 3D en direct (Corentin, 18/12/2026) : le lutteur en 3D dans la scène de gauche, avec le moteur de
      // l'hologramme du combat BD (src/monde/apercu-lutteur.ts). Bascules Entier / Zoom (la caméra) et Match / Entraînement
      // (la pose : en garde, ou détendu bras le long du corps) ; « Aléatoire » met une tenue ou un skin gagné au hasard
      // (parmi les favoris s'il y en a deux ou plus). `modeleTenue` : tenue du jeu → tenue du modèle 3D (REGLES.monde).
      apercu: {
        cadres: { entier: 'Entier', zoom: 'Zoom' },
        poses: { match: 'Match', entrainement: 'Entraînement' },
        aleatoire: 'Aléatoire',
        modeleTenue: { aventure: 'base', sport: 'sport', beach: 'plage' } as Record<string, string>,
        champ: 28, margeEntier: 1.1, zoomHauteur: 0.46, zoomCentre: 0.78, tourVitesse: 0.35, tourDoigt: 0.012,
        detente: { ecarteBrasGauche: -0.5, ecarteBrasDroit: -0.5, tete: -0.05 } as Record<string, number>,
      },
      conditionSkin: 'Tu as sa carte',
      porte: 'Porté', gagne: 'Gagné', bloque: 'À gagner', mettre: 'Mettre',
      aideSkins: 'Un skin de personne réelle se gagne avec une de ses cartes. Il change ton lutteur en 3D, au Tapis Libre et dans le monde.',
      // Les gestes de victoire déjà animés dans le Tapis Libre (src/monde/scene-tapis-libre.ts, VICTOIRES) : les premières célébrations.
      celebrations: [
        { id: 'victoire-poings', nom: 'Les poings serrés', texte: 'Les deux poings levés, tu cries ta joie.' },
        { id: 'victoire-bras', nom: 'Le bras levé', texte: 'Un bras vers le ciel, fier et calme.' },
        { id: 'victoire-appel', nom: 'L’appel au public', texte: 'Bras ouverts, tu fais lever la salle.' },
        // La danse du laamb (Corentin, 25/12/2026) dure 14 s : au Tapis Libre, elle commence à `debutS`, quand il lève les bras,
        // brandit le poing et fouette l'air ; « Essayer » la montre en entier. `tourneDeg` : dans le clip il danse de côté ; on le
        // remet face à celui qu'il regarde (l'adversaire quand il provoque, la caméra quand il a gagné).
        { id: 'laamb-danse', nom: 'La danse du laamb', texte: 'La danse des lutteurs du Sénégal, poing brandi.', debutS: 4, tourneDeg: 85 },
      ] as readonly { id: string; nom: string; texte: string; debutS?: number; tourneDeg?: number }[],
      bientotCelebrations: 'Elles jouent à la fin de tes victoires au Tapis Libre. Bientôt, tu choisiras la tienne et tu en gagneras d’autres.',
      // Étape 5 (Corentin, 19/12/2026) : choisir sa célébration et l'essayer (côté Mon lutteur ; le Tapis Libre la jouera au bouton Provocation).
      celebrationTour: { nom: 'À tour de rôle', texte: 'Chacune son tour, à chaque provocation.' },
      essayer: 'Essayer', essaiTitre: 'Ta célébration', fermer: 'Fermer',
      // Étape 6 (Corentin, 19/12/2026, QCM) : la piste de tout ce qui se gagne (la piste par niveau viendra avec de nouveaux
      // objets), la boutique de la semaine (les tenues pas encore gagnées, une par semaine, jusqu'au dimanche soir) et la fin du pass.
      piste: { titre: 'Ta piste', compte: '{g} / {t} gagnés', gagne: 'Gagné', aGagner: 'À gagner', offerte: 'Offerte',
        types: { tenue: 'Tenue', skin: 'Personne réelle', nation: 'Tenue de nation', celebration: 'Célébration' },
        bientot: 'Bientôt : une piste par niveau de compte, avec de nouveaux objets à chaque palier.' },
      boutiqueSemaine: { titre: 'La boutique de la semaine', jusqua: 'Jusqu’au {date}', acheter: 'Acheter · {prix} pièces',
        manque: 'Il te manque {n} pièces.', achetee: 'Tenue achetée : elle est dans ton casier.', aussi: 'Elle se gagne aussi : {condition}',
        rien: 'Tu as déjà toutes les tenues. De nouveaux objets arriveront ici bientôt.', mettre: 'La mettre' },
      prixTenues: { sport: 250, beach: 400 } as Partial<Record<'aventure' | 'sport' | 'beach', number>>,
      finPass: '{nom} · fin dans {reste}', voirPass: 'Voir le pass',
      // Étape 7 (Corentin, 19/12/2026, QCM) : le tag de Mon Club devant le pseudo (3 à 5 lettres ou chiffres, gratuit, un
      // changement par semaine, gros mots refusés) et les 2 couleurs du club (badge du tag, licence du Tapis Libre, écran Mon
      // Club). Règles : src/moteur/identite-club.ts. La carte Personnage devient l'onglet Profil.
      identite: {
        tagMin: 3, tagMax: 5, joursEntreChangements: 7,
        palette: [
          ['#ff6a1a', 'Orange'], ['#e5394a', 'Rouge'], ['#ffc25a', 'Or'], ['#4bd37b', 'Vert'], ['#3f8ce0', 'Bleu'],
          ['#8f5be8', 'Violet'], ['#f2f4f8', 'Blanc'], ['#1b2232', 'Nuit'],
        ] as readonly (readonly [string, string])[],
        couleursDepart: ['#ff6a1a', '#1b2232'] as readonly [string, string],
        titre: 'Mon Club', tag: 'Tag du club', placeholder: 'ABC', valider: 'Valider le tag',
        aide: 'De 3 à 5 lettres ou chiffres, devant ton pseudo. Tu peux le changer une fois par semaine.',
        couleur1: 'Couleur principale', couleur2: 'Couleur du bord',
        erreurs: { longueur: 'Le tag fait de 3 à 5 lettres ou chiffres.', caracteres: 'Seulement des lettres (sans accent) et des chiffres.',
          mot: 'Ce tag n’est pas accepté.', attendre: 'Tu pourras le changer à nouveau dans {n} jour{s}.' },
        enregistre: 'Tag enregistré : [{tag}].',
      },
      choixCelebrations: 'Choisis ta célébration et essaie-la : ton lutteur la jouera au Tapis Libre, au bouton Provocation. D’autres se gagneront bientôt.',
      niveau: 'Niveau',
      objets: 'objets',
      carte: 'Ma carte Personnage',
      compte: 'Mon compte',
      pasDeCarte: 'Pas encore de carte Personnage',
      victoires: 'avec ta carte Personnage',
      quete: 'Quête',
      // Lot « Mon lutteur » (generations/mon-lutteur/, 18/12/2026) : le lutteur en pied par tenue (un skin garde son image),
      // le fond du vestiaire ; les vignettes des célébrations sont ui/prime-time/celebration-<id>.webp.
      pied: 'ui/prime-time/pied-{avatar}-{tenue}.webp',
      fond: 'ui/prime-time/fond-mon-lutteur.webp',
    },
    // Le mode histoire en chemin (maquette, Corentin, 19/12/2026) : 6 quêtes par page sur deux colonnes, reliées par une
    // flèche de haut en bas ; à droite, la quête choisie (celle en cours au départ) en détail, avec Darius.
    histoire: { parPage: 6, page: 'Quêtes {a} à {b}', enCours: 'En cours', faite: 'Réussie', passee: 'Passée', verrou: 'À venir', principale: '★ Quête principale', secondaire: 'Quête secondaire' },
    // L'écran Réglages (#reglages, Corentin, 19/12/2026 ; maquette : https://claude.ai/artifact/QGzgYVN2vYtoT5bwq2qXD5, section 4) :
    // couché, les onglets à gauche ; le même écran depuis Mon profil, la Pause (hors combat) et le menu principal. L'onglet
    // Prises : le glossaire des actions du combat de cartes (src/moteur/glossaire-cartes.ts). `essaiTutos` : les tutoriels
    // courts que « Essayer » ouvre, dans l'ordre de préférence (le premier ouvert qui fait jouer l'action) ; sans tutoriel,
    // un combat d'Entraînement au niveau Facile. `fond` : l'illustration derrière la fiche (public/ui/fonds/).
    reglagesEcran: {
      adresse: '#reglages',
      titre: 'Réglages',
      onglets: [
        { id: 'son', nom: 'Son' },
        { id: 'affichage', nom: 'Affichage' },
        { id: 'jeu', nom: 'Jeu' },
        { id: 'compte', nom: 'Compte' },
        { id: 'prises', nom: 'Prises' },
      ] as readonly { id: 'son' | 'affichage' | 'jeu' | 'compte' | 'prises'; nom: string }[],
      son: 'Son', vibrations: 'Vibrations', volume: 'Volume et essai du son',
      bulles: 'Bulles de dialogue en couleurs vives', styleCarte: 'Style de la carte', avatar: 'Mon personnage',
      avatars: { lutteur: 'Lutteur', lutteuse: 'Lutteuse', aucun: 'À choisir' },
      conseils: 'Conseils de Darius', invitations: 'Invitations au combat classé',
      invitationsNote: 'Une petite fenêtre « Combattre » s’affiche quand un joueur cherche un adversaire classé (jamais pendant un combat, un dialogue ou une récompense).',
      notifications: 'Notifications', langue: 'Langue', francais: 'Français', anglais: 'English · bientôt',
      experience: 'Mon expérience de la lutte',
      version: 'Version', versionTexte: 'Bêta {v}', support: 'Aide et support (JARVIS)', avis: 'Contact : donner mon avis',
      profil: 'Mon profil › Compte', profilNote: 'Connexion, sauvegarde en ligne, pseudo, pays et créateur soutenu.',
      ouvrir: 'Ouvrir les réglages', resumeProfil: 'Son, affichage, jeu, compte, et le glossaire des prises.',
      groupes: { attaque: 'Attaques', defense: 'Défenses', contre: 'Contres', feinte: 'Feintes', hors: 'Hors famille' } as Record<'attaque' | 'defense' | 'contre' | 'feinte' | 'hors', string>,
      familles: { attaque: 'Attaque', defense: 'Défense', contre: 'Contre', feinte: 'Feinte' } as Record<'attaque' | 'defense' | 'contre' | 'feinte', string>,
      hors: 'Hors famille',
      cout: 'Coût en endurance', bat: 'Elle bat', battuePar: 'Battue par', pourTous: 'Pour tous les lutteurs',
      rien: 'Rien', aucune: 'Aucune', evite: 'Elle évite tout, sans marquer : elle ne bat rien et rien ne la bat.',
      memeFamille: 'Contre une action de sa famille : elles s’annulent, sauf si l’un est bien plus frais.',
      essayer: '▶ Essayer', essaiTuto: 'Ouvre le tutoriel « {t} »', essaiCombat: 'Un combat d’Entraînement, niveau Facile',
      essaiTutos: ['arene', 'combos', 'infini', 'enchainement'] as readonly string[],
      fond: 'entrainement',
      tous: 'Tous les réglages',
    },
    // L'écran Tapis Libre (#tapis, étape D, maquette validée par Corentin le 18/12/2026) : quatre cartes comme l'écran Aventure.
    // « Lutter ▸ » du menu lance le combat tout de suite ; toucher la tuile (ou « Entraînement et défis ▸ ») ouvre cet écran.
    // `bientot` : la carte est montrée, son bouton éteint (le Tapis Libre à deux n'existe pas encore).
    // La carte de fin de combat sur une page (Corentin, 19/12/2026, maquette https://claude.ai/artifact/QGzgYVN2vYtoT5bwq2qXD5) :
    // le résultat à gauche, les gains au milieu, les progrès (prochaines récompenses) à droite, Menu / Continuer / Rejouer en bas.
    // Mon compte (19/12/2026, maquette https://claude.ai/artifact/QGzgYVN2vYtoT5bwq2qXD5) : les connexions liées et la suppression sûre.
    compte: {
      liees: 'Connexions liées', google: 'Google', email: 'E-mail et mot de passe', apple: 'Apple', liee: '✓ Liée', ajouter: 'Ajouter', bientot: 'Bientôt',
      supprimer: 'Supprimer mon compte', titreSuppression: 'Supprimer ton compte ?', perdus: 'Tu perdras pour toujours :',
      plutot: 'Plutôt me déconnecter', mot: 'SUPPRIMER', taper: 'Tape {mot} pour confirmer', confirmer: 'Supprimer définitivement',
      enCours: 'Suppression…', fait: 'Ton compte est supprimé. Le jeu repart de zéro.',
    },
    fin: { menu: 'Menu', continuer: 'Continuer', rejouer: 'Rejouer', continuerCarriere: 'Continuer la Carrière', journal: 'Le combat tour par tour' },
    // L'Entraînement (Corentin, 19/12/2026, maquette validée : https://claude.ai/artifact/FN8mDYogdkdRYxstfrEz7V) : les styles de
    // combat à gauche, les réglages du style choisi sur son illustration (fond : une des illustrations de public/ui/fonds/), le
    // résumé des règles et « Combattre » à droite. Les réglages sont retenus (src/moteur/entrainement-styles.ts).
    entrainement: {
      groupes: { cartes: 'Cartes', tapis: 'Sur le tapis · 3D', plage: 'Sur le sable · 3D' } as Record<'cartes' | 'tapis' | 'plage', string>,
      styles: [
        { id: 'cartes', nom: 'Combat de cartes', sous: 'Lutte olympique', groupe: 'cartes', fond: 'entrainement' },
        { id: 'libre', nom: 'Lutte libre', sous: 'Tapis Libre', groupe: 'tapis', fond: 'tapis' },
        { id: 'folk', nom: 'Folkstyle', sous: 'Tapis Libre', groupe: 'tapis', fond: 'tapis' },
        { id: 'reflexe', nom: 'Olympique', sous: 'Tapis Libre', groupe: 'tapis', fond: 'tapis' },
        { id: 'plage', nom: 'Lutte de plage', sous: 'Le cercle de sable', groupe: 'plage', fond: 'evenement-beach' },
      ] as readonly { id: 'cartes' | 'libre' | 'folk' | 'reflexe' | 'plage'; nom: string; sous: string; groupe: 'cartes' | 'tapis' | 'plage'; fond: string }[],
      // L'essentiel des règles de chaque style 3D (les règles complètes : la fiche du Tapis Libre, src/page/tapis-libre/gabarit.ts).
      // Celles du combat de cartes sont écrites avec les chiffres du jeu (src/page/ecrans/entrainement.ts).
      regles: {
        libre: ['Deux périodes de 3 minutes ; 10 points d’écart ou un tombé : victoire.', 'Jambes : 2 points. Projection : 4 points, presque jamais sans pré-action.', 'Pré-action (feinte, tirade de bras, tête claquée) : il est ouvert, attaque !', 'Un pied hors du cercle rouge : 1 point pour l’autre.'],
        folk: ['Trois périodes : 1 min 30, 1 min, 1 min ; 15 points d’écart ou un tombé.', 'Amener au sol : toujours 3 points.', 'Dessous : t’échapper, 1 point ; le renverser, 2 points.', 'Le temps passé dessus compte : 30 secondes de plus, 1 point.'],
        reflexe: ['Deux périodes de 3 minutes ; 10 points d’écart ou un tombé : victoire.', 'Une attaque passe si l’autre ne l’a pas défendue.', 'Tu défends toi-même : Sprawl au signal « Maintenant ».', 'Plus le niveau monte, plus son signal de défense est bon.'],
        plage: ['Un combat court dans un cercle de sable.', 'Attaque quand sa zone devient dorée ; brillante, elle passe à coup sûr.', 'Le sortir du cercle ou le faire tomber : des points.', 'Choisis ton style sur la carte du combat avant de lutter.'],
      } as Record<'libre' | 'folk' | 'reflexe' | 'plage', readonly string[]>,
      libelles: {
        difficulte: 'Difficulté', niveaux: ['Facile', 'Normal', 'Fort'] as readonly string[], niveauReflexe: 'Niveau',
        format: 'Format', duree: 'Durée', adversaire: 'Adversaire', hasard: 'Au hasard', choisir: 'Choisir…',
        defense: 'Ta défense', defenses: ['Automatique', 'À la main'] as readonly string[],
        sol: 'Le sol', sols: ['Sans', 'Avec'] as readonly string[],
        aide: 'Aide', aides: ['Sans aide', 'Guidé par Cocoach'] as readonly string[],
        essentiel: '{style} : l’essentiel', completes: 'Règles complètes', combattre: 'Combattre · {style}',
        choisirTitre: 'Choisis ton adversaire', choisirNote: 'Il joue avec l’ordinateur du niveau choisi.',
        gainsTroisD: 'Pour le plaisir : ce combat ne rapporte rien.',
        conseil: 'Conseil du coach', aides3: ['Sans aide', 'Conseils du coach'] as readonly string[],
        aidesReflexe: ['Normal', 'Signal ralenti'] as readonly string[],
      },
      // Étape 2 (19/12/2026) : les durées proposées pour chaque style 3D (null : la durée officielle du style, dans
      // REGLES.combat3d), l'aide « signal ralenti » du style Olympique (la fenêtre de défense du joueur multipliée) et les adversaires
      // du tapis (les coachs du Nexus, REGLES.hall.online.nexus.promeneurs ; '' : l'ordinateur, sans visage choisi).
      durees: {
        libre: [['2 × 3 min', null], ['1 × 3 min', [180]], ['Sprint · 1 min', [60]]],
        folk: [['3 périodes', null], ['3 × 1 min', [60, 60, 60]], ['1 × 2 min', [120]]],
        reflexe: [['2 × 3 min', null], ['1 × 3 min', [180]], ['Sprint · 1 min', [60]]],
      } as Record<'libre' | 'folk' | 'reflexe', readonly (readonly [string, readonly number[] | null])[]>,
      dureesPlage: [['45 s', null], ['1 min 30', 90], ['3 min', 180]] as readonly (readonly [string, number | null])[],
      aideSignal: 1.6,
      adversairesTapis: [['', 'L’ordinateur'], ['aventurier-sport', 'Kaï_Sprawl'], ['aventuriere-sport', 'Léna.Folk'], ['aventuriere-beach', 'SableNoir'], ['aventurier', 'Mat_Olymp']] as readonly (readonly [string, string])[],
      // Les adversaires de la plage (des personnages du sable, REGLES.combat3d.duel.plageMonde) et leurs noms.
      plage: [['sable-christophe', 'Christophe'], ['port-pecheur', 'Le pêcheur'], ['rival-sable', 'Le rival']] as readonly (readonly [string, string])[],
    },
    // La fiche de l'adversaire avant le match (Corentin, 19/12/2026, maquette validée : https://claude.ai/artifact/QGzgYVN2vYtoT5bwq2qXD5,
    // section 2) : juste avant un combat de cartes, les deux portraits face à face, le badge du club et le pseudo de chacun,
    // le mode sous le « VS », et l'enjeu en une phrase. Le combat part seul au bout de `dureeMs` (ou tout de suite avec
    // « Lutter »). Pas pendant un tutoriel, une partie d'essai, un combat auto ni un combat du monde ouvert.
    // Règles : src/moteur/avant-match.ts ; écran : src/page/ecrans/avant-match.ts.
    avantMatch: {
      dureeMs: 3000,
      vs: 'VS', titreEnjeu: 'L’enjeu', lutter: 'Lutter ▸', ordinateur: 'Ordi', ami: 'Ami',
      // L'ordinateur porte le blason de sa nation : son code à 3 lettres, et son nom pour les phrases (« finir la Turquie »).
      nations: {
        usa: ['USA', 'les USA'], russie: ['RUS', 'la Russie'], japon: ['JPN', 'le Japon'], iran: ['IRI', 'l’Iran'],
        georgie: ['GEO', 'la Géorgie'], azerbaidjan: ['AZE', 'l’Azerbaïdjan'], turquie: ['TUR', 'la Turquie'],
        ouzbekistan: ['UZB', 'l’Ouzbékistan'], kazakhstan: ['KAZ', 'le Kazakhstan'], kirghizistan: ['KGZ', 'le Kirghizistan'],
        afrique: ['AFR', 'l’Afrique'], europe: ['EUR', 'l’Europe'],
      } as Record<string, readonly [string, string]>,
      // Le mode, sous le « VS ». {nation} : le nom court de la nation (« Turquie »).
      modes: {
        carriere: 'Carrière · {nation}', revanche: 'Revanche · {nation}', perso: 'Personnage · {nation}', entrainement: 'Entraînement',
        classe: 'Classé', amis: 'Entre amis', defiCreateur: 'Défi du créateur', defiJour: 'Défi du jour', interclub: 'Championnat par équipe',
        combat: 'Combat',
      },
      // L'enjeu, en une phrase. {nation} : « la Turquie » ; {reste} : les adversaires encore à battre après lui ;
      // {chance} : « 1 chance sur 5 » (REGLES.arene.chanceCarteBoss).
      enjeux: {
        boss: 'Bats-le pour finir {nation}',
        carriere: 'Bats-le : encore {reste} après lui pour finir {nation}',
        revanche: 'Revanche : {chance} de gagner sa carte',
        perso: 'Ta carte Personnage refait {nation} : bats-le pour avancer',
        entrainement: 'Entraînement : pour progresser',
        classe: 'Combat classé : des points de classement en jeu',
        amis: 'Entre amis : pour l’honneur',
        defiCreateur: 'Défi du créateur : bats sa carte',
        defiJour: 'Défi du jour : réussis-le pour sa récompense',
        interclub: 'Championnat par équipe : chaque victoire compte pour ton club',
        combat: 'Bats-le !',
      },
      // La ligne d'info sous chaque pseudo.
      infos: { niveau: 'Niv. {n}', style: 'style {style}' },
    },
    tapis: {
      adresse: '#tapis',
      titre: 'Tapis Libre',
      // L'écran « Combat entre amis » (étape 3) : le tapis d'abord, les salles de cartes ensuite.
      entreAmis: {
        titre: 'Sur le tapis, avec ton lutteur',
        texte: 'Le combat en 3D à deux : Lutte libre, Folkstyle ou Olympique. Une victoire rapporte médailles et boosters, et fait avancer tes quêtes.',
        bouton: 'Créer ou rejoindre une salle ▸',
        cartes: 'Aux cartes : créer une salle',
        code: 'Code de la salle (4 lettres pour les cartes, 5 pour le tapis)',
        // Un code mal formé (F5, 22/12/2026 : l'ancien message ne parlait que de 4 lettres, alors que le tapis en a 5).
        codeFaux: 'Le code fait 4 lettres pour les cartes, 5 pour le tapis (des lettres seulement).',
        // Rejoindre avec un code (F5, 22/12/2026) : l'invité cherche la salle ; sans personne au bout de `introuvableS` secondes,
        // l'écran le dit et la recherche continue (l'ami peut encore ouvrir sa salle). Même délai et mêmes textes aux cartes et
        // sur le tapis (src/page/ecrans/connexion-salle.ts, texteRechercheSalle). `adversaireAbsent` : au classé (pas de code tapé).
        introuvableS: 12,
        recherche: 'Recherche de la salle…',
        introuvable: 'Salle introuvable pour l’instant. Vérifie le code avec ton ami.',
        adversaireAbsent: 'Ton adversaire n’est pas encore là…',
        // WBC-08 (Corentin, 22/12/2026, choix a) : « Inviter » dans une salle entre amis (tapis et cartes) envoie un lien
        // `?salle=CODE` par le menu de partage du téléphone (sinon, le lien est copié). L'ami qui le touche entre directement dans
        // la salle, après la création de son lutteur s'il n'a jamais joué (src/page/lien-salle.ts). `{code}` : le code de la salle.
        invitation: {
          bouton: 'Inviter ▸',
          note: 'Ton ami touche le lien : il arrive directement dans la salle.',
          texteTapis: 'Viens lutter contre moi sur le tapis de Wrestling Battle Card ! Touche le lien pour entrer dans ma salle {code}.',
          texteCartes: 'Viens jouer aux cartes contre moi dans Wrestling Battle Card ! Touche le lien pour entrer dans ma salle {code}.',
          copie: 'Lien copié : colle-le dans un message à ton ami.',
          echec: 'Le partage ne marche pas ici : donne-lui le code {code}.',
        },
      },
      // « Défier » un ami (étape 3 du Tapis Libre à deux, Corentin, 19/12/2026 : tapis et cartes côte à côte).
      defi: {
        titre: 'Défier {nom}',
        tapis: 'Sur le tapis', tapisDetail: 'Avec ton lutteur, en Lutte libre',
        cartes: 'Aux cartes', cartesDetail: 'Avec vos collections',
        pasEncore: 'Le défi sur le tapis arrive avec la mise à jour de ce soir. En attendant : crée une salle et donne le code.',
      },
      lienMenu: 'Entraînement et défis',
      cartes: [
        { id: 'ordi', etiquette: 'Lutte olympique', titre: 'Contre l’ordinateur', ligne: 'Choisis son niveau et tes règles : lutte libre ou Folkstyle', image: 'prime-time/carte-tapis-libre', jouer: 'Lutter' },
        { id: 'amis', etiquette: 'À deux', titre: 'Entre amis', ligne: 'Le Tapis Libre à deux, chacun sur son téléphone, avec son lutteur', image: 'prime-time/carte-duel-ligne', jouer: 'Inviter' }, // ouvert à tous (Corentin, 19/12/2026)
        { id: 'entrainement', etiquette: 'Avec Cocoach', titre: 'Entraînement', ligne: 'Les gestes du combat, pas à pas, avec Cocoach', image: 'prime-time/bande-prises', jouer: 'S’entraîner' },
        { id: 'defi', etiquette: 'Aujourd’hui', titre: 'Défi du jour', ligne: '', image: 'prime-time/carte-defis', jouer: 'Relever' },
      ] as readonly { id: 'ordi' | 'amis' | 'entrainement' | 'defi'; etiquette: string; titre: string; ligne: string; image: string; jouer: string; bientot?: boolean }[],
    },
    // Les Luttes du monde (#luttes, validées par Corentin le 18/12/2026 ; maquette https://claude.ai/artifact/KRcHueoMzuw6zfHZJx9EUc).
    // La lutte olympique (Tapis Libre) est le mode par défaut ; chaque lutte traditionnelle aura son gameplay sur le même moteur
    // (discussion du Tapis Libre). `acces` : 'jeu' déjà jouable ; 'depart' jouable dès le début, gratuitement (laamb et sambo,
    // choix de Corentin) ; 'aventure' débloquée par son premier défi dans l'aventure ; `mode` : ce qui la lance aujourd'hui (rien :
    // son gameplay n'existe pas encore, « Bientôt jouable »). `episodes` : les liens des vidéos du studio WATW (YouTube long,
    // format court, carrousel), ajoutés épisode après épisode ; vides tant que l'épisode n'est pas sorti. Règles :
    // src/moteur/luttes-monde.ts.
    luttes: {
      adresse: '#luttes',
      titre: 'Luttes du monde',
      intro: 'La lutte olympique, et toutes les luttes traditionnelles rencontrées pendant le tour du monde WATW.',
      filtres: { tout: 'Toutes', jouables: 'Jouables', decouvrir: 'À découvrir' },
      etats: { jouable: 'Jouable', bientot: 'Bientôt jouable', aventure: 'Dans l’aventure', plusTard: 'À venir' },
      compte: '{j} / {n} jouables',
      gagne: 'Comment on gagne', jeu: 'Dans le jeu', debloquer: 'Pour la débloquer',
      jouer: 'Jouer', defis: 'Défis dans l’aventure', bloquee: 'Pas encore jouable', classe: 'Classé sur le tapis', histoireLien: 'Mode histoire',
      debloquerJeu: 'Déjà jouable.', debloquerDepart: 'Jouable dès le début, gratuitement : son combat arrive bientôt.',
      // Déblocage (Corentin, QCM du 19/12/2026) : le premier des deux chemins atteint ouvre la lutte, pour toujours (redescendre de
      // division ne la referme pas). Seule une montée de division gagnée au classé sur le tapis compte. src/moteur/luttes-monde.ts.
      debloquerDeux: 'Atteins la division {division} au classé sur le tapis, ou réussis la quête « {quete} » du mode histoire.',
      debloquee: 'Débloquée : son combat arrive bientôt.',
      nouvelle: 'Nouvelle lutte débloquée : {nom} !', nouvelles: '{n} nouvelles luttes débloquées !', nouvelleSous: 'Touche ici pour la découvrir',
      nouveau: 'Nouveau',
      debloquerAventure: 'Réussis son premier défi dans l’aventure ({ou}).', debloquerPlusTard: 'Elle arrive dans une prochaine mise à jour.',
      episodes: 'Épisodes WATW', episodesSous: 'Le tour du monde de la lutte, 2014-2016',
      episode: { long: 'L’épisode du pays', court: 'Le format court', carrousel: 'Le carrousel' },
      plateformes: { long: 'YouTube · épisode long', court: 'Reels · TikTok · Shorts', carrousel: 'Instagram' },
      bientotEpisode: 'Bientôt',
      // Les épisodes WATW (Corentin, QCM du 19/12/2026) : le documentaire du tour du monde sur toutes les fiches en attendant les
      // épisodes ; chaque lien publié s'ajoute à sa lutte (`episodes`, avec `watw` : les identifiants des épisodes de l'app Studio
      // WATW, e01…e12, hs). Un épisode publié qui n'est lié à aucune lutte va dans `watwSansLutte`. Seules les adresses YouTube,
      // Instagram et TikTok sont acceptées (test). Le soir, une vérification prévient Corentin d'un épisode publié sans lien ici.
      documentaire: { titre: 'Le documentaire du tour du monde', lien: 'https://youtu.be/Ruu88ldgno4', sous: 'YouTube · le film du voyage' },
      nouvelEpisode: 'Nouvel épisode',
      watwSansLutte: [] as readonly string[],
      liste: [
        { id: 'olympique', nom: 'Lutte olympique', pays: 'Le monde entier', acces: 'jeu', mode: 'tapis', ou: '', fond: 'prime-time/carte-tapis-libre',
          gagne: 'Le tombé, ou le plus de points à la fin du combat', jeu: 'Le Tapis Libre : debout, transitions, sol' },
        { id: 'plage', nom: 'Lutte de plage', pays: 'Brésil', acces: 'jeu', mode: 'plage', ou: '', fond: 'evenement-beach',
          gagne: 'Sortir l’autre du cercle de sable, ou le faire tomber', jeu: 'Un cercle de sable, un combat court' },
        { id: 'laamb', fond: 'luttes/laamb', nom: 'Laamb', pays: 'Sénégal', acces: 'depart', ou: 'Afrique',
          gagne: 'Faire toucher le sol au dos de l’autre, ou à ses quatre appuis', jeu: 'Lutte sur sable, entrée en danse et en musique' },
        { id: 'sambo', fond: 'luttes/sambo', nom: 'Sambo', pays: 'Russie', acces: 'depart', ou: 'Russie',
          gagne: 'Une projection parfaite, ou une clé au sol', jeu: 'Veste, projections et clés aux jambes' },
        { id: 'universitaire', fond: 'luttes/universitaire', classe: 'argent', histoire: 'nations-1', quete: 'Première nation', nom: 'Lutte universitaire', pays: 'USA', acces: 'aventure', ou: 'New York',
          gagne: '15 points d’écart, ou le tombé', jeu: 'Le sol compte : temps de contrôle, choix de position' },
        { id: 'sumo', fond: 'luttes/sumo', classe: 'or', histoire: 'podium', quete: 'Premier tournoi', nom: 'Sumo', pays: 'Japon', acces: 'aventure', ou: 'Japon',
          gagne: 'Sortir l’autre du cercle, ou lui faire toucher le sol', jeu: 'Un cercle, des poussées, une manche très courte' },
        { id: 'huile', fond: 'luttes/huile', classe: 'platine', histoire: 'nations-3', quete: 'Conquête', nom: 'Lutte à l’huile', pays: 'Turquie', acces: 'aventure', ou: 'Turquie et Mongolie',
          gagne: 'Mettre l’autre sur le dos, le ventre vers le ciel', jeu: 'Les prises glissent : il faut saisir au bon moment' },
        { id: 'bokh', fond: 'luttes/bokh', classe: 'platine', histoire: 'tournoi', quete: 'Champion du tournoi', nom: 'Bökh', pays: 'Mongolie', acces: 'aventure', ou: 'Turquie et Mongolie',
          gagne: 'Faire toucher le sol au dos, au genou ou au coude de l’autre', jeu: 'Ni cercle ni chrono, la danse de l’aigle' },
        { id: 'culotte', fond: 'luttes/culotte', classe: 'diamant', histoire: 'nations-6', quete: 'Mi-parcours', nom: 'Lutte à la culotte', pays: 'Suisse', acces: 'aventure', ou: 'Suisse et Bretagne',
          gagne: 'Mettre les deux épaules de l’autre dans la sciure', jeu: 'Chacun tient l’autre par la culotte' },
        { id: 'gouren', fond: 'luttes/gouren', classe: 'diamant', histoire: 'club-10', quete: 'Un grand club', nom: 'Gouren', pays: 'Bretagne', acces: 'aventure', ou: 'Suisse et Bretagne',
          gagne: 'Les deux épaules de l’autre au sol en même temps', jeu: 'Prise à la chemise, combat debout seulement' },
        { id: 'kurash', fond: 'luttes/kurash', classe: 'or', histoire: 'nations-9', quete: 'Presque au bout', nom: 'Kurash', pays: 'Ouzbékistan', acces: 'aventure', ou: 'Asie centrale',
          gagne: 'Une projection nette sur le dos', jeu: 'Prise à la veste, tout se joue debout' },
        { id: 'chidaoba', fond: 'luttes/chidaoba', classe: 'maitre', histoire: 'nations-12', quete: 'Tour du monde', nom: 'Chidaoba', pays: 'Caucase', acces: 'aventure', ou: 'Caucase',
          gagne: 'Une projection, au rythme de la musique', jeu: 'Prise à la veste, des musiciens donnent la cadence' },
      ] as readonly { id: string; nom: string; pays: string; acces: 'jeu' | 'depart' | 'aventure'; mode?: 'tapis' | 'plage'; ou: string; fond?: string; gagne: string; jeu: string;
        /** Le déblocage (19/12/2026) : la division atteinte au classé sur le tapis, ou la quête du mode histoire (id et titre). */
        classe?: string; histoire?: string; quete?: string; episodes?: { long?: string; court?: string; carrousel?: string; watw?: readonly string[] } }[],
    },
    // La Pause, la même dans tous les modes (guide § 10).
    pause: { titre: 'Pause', reprendre: 'Reprendre', reglages: 'Réglages', menu: 'Menu principal', retour: '‹ Retour', son: 'Son', notifications: 'Notifications', compte: 'Mon compte',
      // Le diagnostic de l'administrateur (lot F2.1d, 22/12/2026) : une page DANS la Pause (Réglages › Diagnostic), jamais pour
      // les joueurs. `allume`/`eteint` : l'interrupteur du compteur ; `effet` : il prend effet au prochain combat.
      diagnostic: {
        titre: 'Diagnostic', phrase: 'Réservé à l’administrateur : rien n’est envoyé, rien n’est sauvegardé.',
        allume: 'Compteur : allumé', eteint: 'Compteur : éteint', effet: 'Change au prochain combat.',
        copier: 'Copier le diagnostic', copie: 'Copié : colle-le dans la discussion.', refuse: 'Copie refusée : touche le texte, sélectionne tout et copie-le.',
        partager: 'Partager', eteintTexte: 'Compteur éteint : allume-le ci-dessus, puis lance un combat.',
        // La séquence de mesure (lot F2.2b, 22/12/2026) : 90 s de jeu identiques à chaque passage (src/moteur/tapis-libre-mesure.ts).
        // `mesureJeu` : {reel} devient le temps réel en secondes.
        mesurer: 'Lancer la séquence de mesure (90 s)', mesurerPhrase: 'Les deux lutteurs suivent un script : tes doigts ne changent rien. Garde l’écran allumé pendant 90 s.',
        mesureFin: 'Mesure terminée', mesureSur: 'Séquence de mesure', mesureJeu: '90 s de jeu en {reel} s réelles.',
        mesureCopier: 'Le bilan est dans le diagnostic : « Copier le diagnostic ».',
        mesureAttente: 'Elle part dès que le jeu a fini de se charger.',
      },
    },
  },
} as const;

// ---------- Decks ----------

export const TAILLE_DECK = 4;

// Un deck est valide s'il a 4 actions différentes, toutes dans la liste du lutteur,
// dont au moins une de sa famille spéciale. Renvoie la raison sinon.
export function verifierDeck(def: DefLutteur, actions: IdAction[]): string | null {
  if (actions.length !== TAILLE_DECK) return `Il faut exactement ${TAILLE_DECK} actions.`;
  if (new Set(actions).size !== actions.length) return 'Chaque action ne peut être prise qu\'une fois.';
  if (actions.some((a) => !def.actionsPossibles.includes(a))) return 'Une action ne fait pas partie de la liste de ce lutteur.';
  if (!actions.some((a) => ACTIONS[a].famille === def.familleSpeciale)) {
    return 'Il faut au moins une action de la famille de l\'action spéciale.';
  }
  return null;
}

// Buff temporaire (guerre de clan) : endurance, force et récupération augmentées de `pct` %.
export function avecBuffTemporaire(def: DefLutteur, pct: number): DefLutteur {
  if (!pct) return def;
  const k = 1 + pct / 100;
  return { ...def, enduranceMax: Math.round(def.enduranceMax * k), force: Math.round(def.force * k), recuperation: Math.round(def.recuperation * k * 100) / 100 };
}

// Le buff de l'équipe adverse de la guerre de clan, selon son type et les grades (1 à 5) des 5
// lutteurs du joueur.
export function buffAdverseGuerre(type: 'clan' | 'createurs' | 'ordinateur', grades: number[]): number {
  if (type === 'createurs') return REGLES.guerre.buffCreateurs;
  if (type !== 'ordinateur' || !grades.length) return 0;
  const t = REGLES.guerre.buffOrdinateur;
  const moy = Math.round(grades.reduce((a, g) => a + Math.min(5, Math.max(1, g || 1)), 0) / grades.length);
  return t[moy - 1];
}

// Copie du lutteur avec un autre deck (si le deck n'est pas valide, on garde celui par défaut).
export function avecDeck(def: DefLutteur, actions: IdAction[] | undefined): DefLutteur {
  if (!actions || verifierDeck(def, actions)) return def;
  return { ...def, actions: [...actions] };
}

// ---------- Grades ----------

// Coût d'une action pour ce lutteur (débloquée ou améliorée par des étoiles), sinon celui de sa famille.
export function coutAction(def: DefLutteur, a: IdAction): number {
  return def.couts?.[a] ?? ACTIONS[a].cout;
}

// Actions débloquées à ce grade (grade 2 : la 1re action de la liste, etc.).
// Les niveaux de carte, du plus bas au plus haut.
export const NIVEAUX: NiveauCarte[] = ['commune', 'rare', 'epique', 'legendaire', 'champion'];
const rangDe = (def: DefLutteur) => NIVEAUX.indexOf(def.rarete);

// Grade maximal d'une carte : commune 5 (4 fusions), rare 4, épique 3, légendaire 2.
// Carte à rareté fixe (série Beach, 07/12/2026) : un seul grade.
export const gradeMaxDe = (def: DefLutteur) => (def.rareteFixe ? 1 : NIVEAUX.length - rangDe(def));
const borner = (def: DefLutteur, grade: number) => Math.max(1, Math.min(gradeMaxDe(def), Math.floor(grade)));

// Niveau de rareté atteint par la carte à ce grade.
export const niveauCarte = (def: DefLutteur, grade = 1): NiveauCarte => NIVEAUX[rangDe(def) + borner(def, grade) - 1];

// Actions débloquées : le niveau atteint en fixe le nombre (Commune 0, Rare 1, Épique 2,
// Légendaire 3, Champion du Monde 4 = toutes). Une épique en a donc 2 dès le départ.
export const actionsDebloquees = (def: DefLutteur, grade: number) => def.deblocages.slice(0, rangDe(def) + borner(def, grade) - 1);

// Champion du Monde : nombre d'étoiles possibles en tout (3 par action débloquée) et
// styles de carte débloqués (un par quart des étoiles, jusqu'à 4).
export function etoilesPossibles(def: DefLutteur): number {
  const toutes = new Set([...def.actions, ...def.deblocages, ...(def.actionChampion ? [def.actionChampion] : [])]);
  return toutes.size * REGLES.fusion.etoilesMaxParAction;
}
export function stylesDebloques(def: DefLutteur, grade: number, nbEtoiles: number): number {
  if (borner(def, grade) < gradeMaxDe(def)) return 0;
  const n = REGLES.fusion.stylesCarte;
  return Math.min(n, Math.floor((nbEtoiles * n) / etoilesPossibles(def)));
}

// Copie du lutteur à son grade (1 = carte de base) : statistiques augmentées, actions débloquées
// (au coût de leur famille − 1), et étoiles (−1 par étoile sur une action, coût minimum 1).
// À appliquer sur la carte de base, avant de choisir le deck.
// `buff` : buffs posés sur la carte (%), ajoutés au bonus de fusion (jamais en ligne).
export function avecGrade(def: DefLutteur, grade: number, etoiles: Partial<Record<IdAction, number>> = {}, buff = 0): DefLutteur {
  const F = REGLES.fusion;
  const g = borner(def, grade);
  const propreNiveau = def.parNiveau?.[niveauCarte(def, g)];
  if (propreNiveau) def = { ...def, ...propreNiveau, actions: [...propreNiveau.actions], actionsPossibles: [...propreNiveau.actionsPossibles], deblocages: [...propreNiveau.deblocages] };
  const b = F.bonus[g] + buff / 100;
  const debloquees = actionsDebloquees(def, g);
  // Les actions du deck, celles débloquées, puis les actions en plus propres à la carte (nouvelle
  // action d'un Champion du Monde, toutes les actions pour le lutteur de test).
  const base = [...def.actions, ...debloquees.filter((x) => !def.actions.includes(x))];
  // Au niveau Champion du Monde (de naissance ou par fusion) : l'action de Champion en plus.
  const champion = niveauCarte(def, g) === 'champion' && def.actionChampion && !base.includes(def.actionChampion) ? [def.actionChampion] : [];
  const avecChampion = [...base, ...champion];
  const possibles = [...avecChampion, ...def.actionsPossibles.filter((x) => !avecChampion.includes(x))];
  const couts: Partial<Record<IdAction, number>> = {};
  for (const x of possibles) {
    let c = ACTIONS[x].cout - (debloquees.includes(x) ? F.reductionDeblocage : 0);
    if (g === gradeMaxDe(def)) c -= Math.min(F.etoilesMaxParAction, etoiles[x] ?? 0);
    c = Math.max(F.coutMinimum, c);
    if (c !== ACTIONS[x].cout) couts[x] = c;
  }
  return {
    ...def,
    enduranceMax: Math.round(def.enduranceMax * (1 + b)),
    force: Math.round(def.force * (1 + b)),
    recuperation: Math.round(def.recuperation * (1 + b) * 100) / 100,
    actionsPossibles: possibles,
    couts,
    niveau: niveauCarte(def, g),
  };
}

// Bonus de nation d'une équipe : la nation la plus représentée et le pourcentage gagné (0 sans bonus).
export function bonusNation(ids: string[]): { nation: Nation | null; nombre: number; bonus: number } {
  return bonusNationDe(ids.map((id) => trouverLutteur(id).nation));
}
// Même calcul à partir des nations (le serveur de la guerre de clan n'a que les cartes, pas leurs identifiants).
export function bonusNationDe(nations: Nation[]): { nation: Nation | null; nombre: number; bonus: number } {
  const compte = new Map<Nation, number>();
  for (const n of nations) compte.set(n, (compte.get(n) ?? 0) + 1);
  let nation: Nation | null = null, nombre = 0;
  for (const [n, k] of compte) if (k > nombre) { nation = n; nombre = k; }
  const bonus = REGLES.tournoi.equipe.bonusNation[nombre] ?? 0;
  return { nation: bonus ? nation : null, nombre, bonus };
}

// Statistiques augmentées d'un pourcentage (bonus de nation), comme pour la fusion.
export function avecBonus(def: DefLutteur, bonus: number): DefLutteur {
  if (!bonus) return def;
  return {
    ...def,
    enduranceMax: Math.round(def.enduranceMax * (1 + bonus)),
    force: Math.round(def.force * (1 + bonus)),
    recuperation: Math.round(def.recuperation * (1 + bonus) * 100) / 100,
  };
}

// Nombre d'exemplaires identiques pour atteindre ce grade (l'original compris), selon le niveau
// d'où part la carte : Commune → Rare 5, Rare → Épique 4, Épique → Légendaire 3, Légendaire → Champion du Monde 2.
export const exemplairesPourGrade = (def: DefLutteur, grade: number) => {
  const depart = niveauCarte(def, grade - 1);
  return depart === 'champion' ? 1 : REGLES.fusion.exemplairesParNiveau[depart];
};

// Cocoach, le rival du mode infini (combat rapide, durée infinie). Il commence en carte rare et
// monte d'un niveau à chaque défaite (Épique, Légendaire, Champion du Monde), puis gagne des
// étoiles. Ce n'est pas le lutteur de test (Cocoach, id « cocoach-test »).
// Quatre familles (10/12/2026) : son Contre entre dans ses actions de base, sa Simple jambe devient son 1er déblocage
// (il l'a donc toujours dès le niveau Rare). Pareil pour la carte Cocoach et le lutteur de test.
export const ID_RIVAL = 'cocoach-rival';
export const COCOACH_RIVAL: DefLutteur = {
  id: ID_RIVAL, nom: 'Cocoach', origine: 'France', nation: 'europe', style: 'Rival, technicien des feintes et des ceintures',
  rarete: 'rare', enduranceMax: 58, force: 168, recuperation: 0.44, familleSpeciale: 'feinte',
  actions: ['contre', 'ceinture_arriere', 'parade', 'feinte'], actionsPossibles: ['contre', 'ceinture_arriere', 'parade', 'feinte'],
  deblocages: ['simple_jambe', 'matraquage', 'esquive', 'bras_roule'], actionChampion: 'changement_niveau',
};

// Carte secrète : Cocoach, le rival devenu ami. Champion du Monde de naissance, avec le style, les
// actions et la récupération du rival. Gagnée à la 1re médaille d'or aux JO avec 4 étoiles tirées au
// hasard sur 4 actions différentes ; chaque nouvelle médaille d'or aux JO en donne un exemplaire de plus
// (un double pour la fusion : étoiles et styles de carte, comme les autres Champions du Monde).
// Différente du rival de la durée infinie (ID_RIVAL) et du lutteur de test (« Cocoach (test) »).
export const ID_COCOACH = 'cocoach';
export const COCOACH: DefLutteur = {
  ...COCOACH_RIVAL, id: ID_COCOACH, nom: 'Cocoach', style: 'Technicien des feintes et des ceintures', rarete: 'champion',
  enduranceMax: 59, force: 175, depart: false,
  actions: [...COCOACH_RIVAL.actions], actionsPossibles: [...COCOACH_RIVAL.actions], deblocages: [...COCOACH_RIVAL.deblocages],
};
export const ETOILES_COCOACH = 4; // étoiles offertes avec la carte, sur 4 actions différentes

// ---------- Séries de cartes et style Noël (étape 1 des séries, 02/12/2026, décisions de Corentin) ----------

// Catégories de poids de la lutte libre (catégories olympiques), affichées sur toutes les cartes. Chaque
// nation a 2 lutteurs par catégorie, placés d'après le gabarit visible sur leurs illustrations (liste
// validée par Corentin le 02/12/2026, modifiable : direction-artistique/noel/poids-illustrations.txt).
export const CATEGORIES_POIDS = [57, 65, 74, 86, 125] as const;
export const POIDS_LUTTEURS: Record<string, number> = { 'usa-5': 57, 'usa-explosif': 57, 'usa-defenseur': 65, 'usa-8': 65, 'usa-9': 74, 'usa-10': 74, 'usa-6': 86, 'usa-4': 86, usa: 125, 'usa-7': 125, 'russie-6': 57, russie: 57, 'russie-9': 65, 'russie-4': 65, 'russie-contre': 74, 'russie-10': 74, 'russie-pression': 86, 'russie-8': 86, 'russie-5': 125, 'russie-7': 125, japon: 57, 'japon-10': 57, 'japon-contre': 65, 'japon-7': 65, 'japon-technicien': 74, 'japon-9': 74, 'japon-4': 86, 'japon-6': 86, 'japon-5': 125, 'japon-8': 125, 'iran-6': 57, 'iran-9': 57, 'iran-5': 65, 'iran-3': 65, 'iran-7': 74, 'iran-8': 74, 'iran-2': 86, 'iran-1': 86, 'iran-10': 125, 'iran-4': 125, 'georgie-9': 57, 'georgie-3': 57, 'georgie-6': 65, 'georgie-10': 65, 'georgie-4': 74, 'georgie-1': 74, 'georgie-8': 86, 'georgie-7': 86, 'georgie-5': 125, 'georgie-2': 125, 'azerbaidjan-10': 57, 'azerbaidjan-7': 57, 'azerbaidjan-8': 65, 'azerbaidjan-2': 65, 'azerbaidjan-4': 74, 'azerbaidjan-1': 74, 'azerbaidjan-9': 86, 'azerbaidjan-5': 86, 'azerbaidjan-6': 125, 'azerbaidjan-3': 125, 'turquie-6': 57, 'turquie-3': 57, 'turquie-5': 65, 'turquie-2': 65, 'turquie-8': 74, 'turquie-9': 74, 'turquie-10': 86, 'turquie-7': 86, 'turquie-1': 125, 'turquie-4': 125, 'ouzbekistan-9': 57, 'ouzbekistan-6': 57, 'ouzbekistan-7': 65, 'ouzbekistan-5': 65, 'ouzbekistan-3': 74, 'ouzbekistan-10': 74, 'ouzbekistan-2': 86, 'ouzbekistan-8': 86, 'ouzbekistan-4': 125, 'ouzbekistan-1': 125, 'kazakhstan-2': 57, 'kazakhstan-5': 57, 'kazakhstan-3': 65, 'kazakhstan-8': 65, 'kazakhstan-9': 74, 'kazakhstan-6': 74, 'kazakhstan-4': 86, 'kazakhstan-1': 86, 'kazakhstan-10': 125, 'kazakhstan-7': 125, 'kirghizistan-7': 57, 'kirghizistan-10': 57, 'kirghizistan-1': 65, 'kirghizistan-4': 65, 'kirghizistan-2': 74, 'kirghizistan-8': 74, 'kirghizistan-5': 86, 'kirghizistan-9': 86, 'kirghizistan-3': 125, 'kirghizistan-6': 125, 'afrique-8': 57, 'afrique-explosif': 57, 'afrique-5': 65, 'afrique-9': 65, afrique: 74, 'afrique-7': 74, 'afrique-defenseur': 86, 'afrique-10': 86, 'afrique-4': 125, 'afrique-6': 125, 'europe-5': 57, 'europe-4': 57, 'europe-technicien': 65, 'europe-8': 65, 'europe-7': 74, europe: 74, 'europe-10': 86, 'europe-9': 86, 'europe-puissant': 125, 'europe-6': 125 };

// Série Noël (❄) : versions Noël des cartes créateurs, dans l'ordre d'ajout choisi par Corentin. Les 6
// créateurs actuels en Champion du Monde (1 illustration chacun) ; les suivants (jusqu'à 24 cartes) en
// Légendaire, avec une 2e illustration Champion après fusion : 6 + 18 × 2 = 42 numéros quand la série
// est complète. `illustree` : l'illustration de Noël existe déjà dans le jeu (sinon la carte est prévue,
// pas encore distribuée).
// Les 18 nouveaux créateurs (Corentin, 02/12/2026) : 3 groupes de 6, chacun avec son thème de maillot de lutte
// sur l'illustration de Noël, dévoilés un mardi, début de chaque semaine de l'événement (visibles et gagnables ce jour-là) : maillot rouge le 8 décembre,
// maillot aux couleurs du jeu (WBC) le 15, maillot de Noël le 22. Chaque carte du groupe porte `groupe`.
// Thème de carte (Corentin, 03/12/2026) : les lutteurs d'un même groupe de maillot partagent le même décor,
// chacun avec sa propre scène. Repris dans les prompts ChatGPT (direction-artistique/noel/PROMPTS_CREATEURS_NOEL.md).
// Le groupe bleu (les 6 créateurs d'origine, déjà publiés) garde ses illustrations : pas de thème imposé.
export const GROUPES_NOEL = [
  { id: 'rouge', devoile: '2026-12-08', maillot: 'maillot de lutte rouge', court: 'maillot rouge',
    theme: 'Lutte sur sable à La Réunion 🇷🇪 : plage de sable noir et blanc, cocotiers décorés de guirlandes, lagon turquoise ; en variante, une plateforme de lutte posée sur l\'eau où le lutteur projette son adversaire dans le lagon sur une attaque double jambes' },
  { id: 'wbc', devoile: '2026-12-15', maillot: 'maillot de lutte aux couleurs de Wrestling Battle Card', court: 'maillot WBC',
    theme: 'Marché de Noël WBC : chaque lutteur tient le stand d\'un sponsor ou partenaire (Nemea, Yalouz, Rinkage…) ; d\'autres stands décalés sur la gauche, et au fond à gauche une patinoire au logo WBC usé au centre, où des lutteurs maladroits tentent le patin à glace et tombent ; logo du partenaire sur son stand (avec son accord) ; en Champion du Monde, la foule s\'arrache ses articles et il a un grand sourire' },
  { id: 'noel', devoile: '2026-12-22', maillot: 'maillot de lutte sur le thème de Noël', court: 'maillot de Noël',
    theme: 'La forêt du bûcheron (carte StickiFlo) : grande forêt enneigée, sapin géant abattu, cadeaux à son pied et dans quelques branches, traîneau du père Noël au fond ; une des cartes montre son lutteur dans le traîneau' },
] as const;
export type GroupeNoel = (typeof GROUPES_NOEL)[number]['id'];
export const PAR_GROUPE_NOEL = 6;
// Familles de la série Noël (Corentin, 02/12/2026) : un 2e critère à côté de la nation (la nation affichée reste
// le pays). Chaque famille a son type d'attaque spéciale. Bleu = les 6 créateurs d'origine (maillot bleu) ;
// les autres = les groupes de dévoilement. Plus tard : bonus de famille dans un club ou un pôle, comme une nation.
// Couleurs de l'étiquette « ❄ Famille · +3 % » (Corentin, 02/12/2026) : dégradé de fond et couleur du texte.
export const FAMILLES_NOEL: Record<string, { nom: string; speciale: 'attaque' | 'defense' | 'feinte' | 'contre'; couleurs: { fond: [string, string]; texte: string } }> = {
  bleu: { nom: 'Bleu', speciale: 'defense', couleurs: { fond: ['#0d3a8c', '#2a6fdb'], texte: '#fff' } },
  rouge: { nom: 'Rouge', speciale: 'attaque', couleurs: { fond: ['#8a0010', '#d23a4a'], texte: '#fff' } },
  wbc: { nom: 'WBC game', speciale: 'feinte', couleurs: { fond: ['#c9921e', '#f2c14e'], texte: '#0b1430' } },
  noel: { nom: 'Noël', speciale: 'contre', couleurs: { fond: ['#0f5a30', '#1f8a4c'], texte: '#fff' } },
};
// Deux catégories de « créateurs » (Corentin, 02/12/2026), à préciser à chaque nouvelle carte :
// - 'contenu' : créateur de contenu, avec son code et sa carte créateur ; il peut aussi entrer dans une
//   collection d'événement (mention « Créateur » sur la carte) ;
// - 'lutteur' : lutteur connu, seulement ajouté à une collection d'événement (pas de code ni de carte
//   créateur) ; mention choisie pour chacun : « Lutteur » ou « Légende de la lutte » ;
// - 'equipe' : club ou équipe (ex. TEAM WARRIOR), comme un créateur de contenu (code et carte créateur,
//   collection d'événement) ; mention « Team » sur la carte.
// - 'coach' : coach renommé (ex. Coach David, COACHDAVILUTTE), comme un créateur de contenu ; mention « Coach ».
// - 'sponsor' : marque partenaire (ex. Yalouz et Yanis, codes YALOUZ et YANIS) ; mention « Sponsor » sur la carte (07/12/2026).
export type CategorieCreateur = 'contenu' | 'lutteur' | 'equipe' | 'coach' | 'sponsor';
export type MentionLutteur = 'Lutteur' | 'Lutteuse' | 'Légende de la lutte'; // Lutteuse : Jo (03/12/2026)
// Nations d'affichage des créateurs (Corentin, 02/12/2026) : un créateur peut venir d'un pays qui n'est pas
// une des 12 nations du jeu (ex. La Réunion). Le pays est écrit sur sa carte ; ses statistiques et ses
// actions restent celles du Champion du Monde de sa nation de jeu (`nation`). Pas de filtre de Collection.
export const NATIONS_CREATEURS: Record<string, string> = { reunion: 'Réunion 🇷🇪', france: 'France 🇫🇷', polenord: 'Pôle Nord 🎅🏻' };
// Nation de jeu (statistiques, actions) d'une nation de créateur ; une fiche Firebase peut écrire « reunion ».
export const NATION_DE_JEU: Record<string, string> = { reunion: 'europe', france: 'europe', polenord: 'europe' };
// Mention écrite sur la carte : la catégorie, puis le pays s'il n'est pas une nation du jeu.
export const mentionCarte = (categorie: string, pays?: string) => (pays && NATIONS_CREATEURS[pays] ? `${categorie} · ${NATIONS_CREATEURS[pays]}` : categorie);
export const SERIE_NOEL: { id: string; createur: string; nation: string; rarete: 'champion' | 'legendaire'; illustree: boolean; groupe?: GroupeNoel; categorie: CategorieCreateur; mention?: MentionLutteur; pays?: string; modele: string; style?: string; renfort?: number; actions?: IdAction[]; deblocages?: IdAction[]; attente?: string }[] = [ // style : texte du style écrit sur la carte, s'il change de celui du modèle (ex. au féminin)
  { id: 'noel-cocoach', nation: 'europe', createur: 'Cocoach', rarete: 'champion', illustree: true, categorie: 'contenu', modele: 'cocoach' },
  { id: 'noel-quentin', nation: 'europe', createur: 'Quentin', rarete: 'champion', illustree: true, categorie: 'contenu', modele: 'champion-kirghizistan' },
  { id: 'noel-malik', nation: 'europe', createur: 'Malik', rarete: 'champion', illustree: true, categorie: 'contenu', modele: 'champion-kazakhstan' },
  { id: 'noel-resul', nation: 'europe', createur: 'Resul', rarete: 'champion', illustree: true, categorie: 'contenu', modele: 'champion-russie' },
  { id: 'noel-tengiz', nation: 'georgie', createur: 'Tengiz', rarete: 'champion', illustree: true, categorie: 'contenu', modele: 'champion-georgie' },
  { id: 'noel-christophe', nation: 'europe', createur: 'Christophe', rarete: 'champion', illustree: true, categorie: 'contenu', modele: 'champion-afrique' },
  // Groupe « maillot rouge » (dévoilé le 8 décembre) : Sofiane, lutteur connu (accord donné, Corentin, 02/12/2026).
  // Illustrations de Noël (Légendaire et Champion du Monde) livrées le 02/12/2026, refaites le 03/12/2026 dans le
  // décor du groupe rouge (La Réunion : double jambe sur la plateforme du lagon, puis victoire sur la plage).
  { id: 'noel-sofiane', nation: 'europe', createur: 'Sofiane', rarete: 'legendaire', illustree: true, groupe: 'rouge', categorie: 'lutteur', mention: 'Lutteur', modele: 'azerbaidjan-1' },
  // TEAM WARRIOR (club CLOD 974, La Réunion) : club / équipe, maillot rouge du club (02/12/2026).
  { id: 'noel-teamwarrior', nation: 'europe', createur: 'TEAM WARRIOR', rarete: 'legendaire', illustree: true, groupe: 'rouge', categorie: 'equipe', pays: 'reunion', modele: 'japon-5' },
  // Coach David (COACHDAVILUTTE), coach renommé, France (02/12/2026) : illustrations livrées le même jour.
  { id: 'noel-coachdavilutte', nation: 'europe', createur: 'Coach David', rarete: 'legendaire', illustree: true, groupe: 'rouge', categorie: 'coach', pays: 'france', modele: 'ouzbekistan-3' },
  // Jo, lutteuse connue, France (Corentin, 03/12/2026) : décor du groupe rouge, la lutte sur sable à La Réunion
  // (Légendaire : en garde dans un cercle tracé dans le sable ; Champion : victoire sur la plateforme flottante).
  { id: 'noel-jo', nation: 'europe', createur: 'Jo', rarete: 'legendaire', illustree: true, groupe: 'rouge', categorie: 'lutteur', mention: 'Lutteuse', pays: 'france', modele: 'usa', style: 'Lutteuse de pression' },
  // Rifat, jeune lutteur français (Corentin, 03/12/2026, accord des parents) : décor du groupe rouge, plage de La Réunion
  // (Légendaire : il soulève son adversaire en ceinture ; Champion : médaille d'or, bras levés devant la foule).
  { id: 'noel-rifat', nation: 'europe', createur: 'Rifat', rarete: 'legendaire', illustree: true, groupe: 'rouge', categorie: 'lutteur', mention: 'Lutteur', pays: 'france', modele: 'europe-technicien', style: 'Technicien des ceintures' },
  // Améline, lutteuse française (Corentin, 03/12/2026) : décor du groupe rouge, La Réunion (Légendaire : simple jambe
  // dans les vagues ; Champion : médaille d'or, main sur le cœur, feu d'artifice sur le lagon).
  { id: 'noel-ameline', nation: 'europe', createur: 'Améline', rarete: 'legendaire', illustree: true, groupe: 'rouge', categorie: 'lutteur', mention: 'Lutteuse', pays: 'france', modele: 'kirghizistan-1', style: 'Lutteuse rapide et explosive' },
  // Groupe « maillot de Noël » (dévoilé le 22 décembre) : StickiFlo, lutteur connu, « le bûcheron fou » (accord donné,
  // Corentin, 03/12/2026), nation affichée Pôle Nord 🎅🏻 ; modèle : le poids lourd géorgien au suplex dévastateur.
  { id: 'noel-stickiflo', nation: 'europe', createur: 'StickiFlo', rarete: 'legendaire', illustree: true, groupe: 'noel', categorie: 'lutteur', mention: 'Lutteur', pays: 'polenord', modele: 'georgie-2' },
  // Groupe « maillot WBC » (dévoilé le 15 décembre) : Johnny et Marwan, fondateurs de Nemea, au stand Nemea du marché de
  // Noël WBC (Corentin, 06/12/2026 ; images générées par la session Chrome, validées le 06/12). Aucun Légendaire libre :
  // comme StickiFlo, ils partagent un modèle de la collection classique (Rifat, Jo), avec une action de feinte (famille
  // WBC) et des actions différentes l'un de l'autre (règle de la famille).
  // renfort (Corentin, 06/12/2026) : puissance d'au moins 66 en Légendaire et 72 en Champion, 3 points d'écart au plus
  // entre les deux cartes : Johnny +6 % (force, endurance, récupération), en plus du bonus Noël.
  { id: 'noel-johnny', nation: 'europe', createur: 'Johnny', rarete: 'legendaire', illustree: true, groupe: 'wbc', categorie: 'contenu', modele: 'iran-2', renfort: 0.06 },
  { id: 'noel-marwan', nation: 'europe', createur: 'Marwan', rarete: 'legendaire', illustree: true, groupe: 'wbc', categorie: 'contenu', modele: 'kazakhstan-2', style: 'Feinteur et contreur' },
  // Yalouz père (code YALOUZ) et son fils Yanis (code YANIS), sponsors Yalouz (Corentin, 07/12/2026) : ils prennent les
  // places de Cocoach WBC Game et TEAM NEMEA (easter egg) au stand Yalouz du marché de Noël WBC (images générées par la
  // session Chrome, 14/12/2026). Aucun Légendaire libre : ils reprennent les modèles des deux cartes easter egg (jamais
  // dévoilées), avec leurs propres actions : une de chaque famille (attaque, défense, contre, feinte), aucun jeu déjà pris
  // dans la famille WBC. Puissance mesurée le 14/12/2026 (règles du combat d'après la refonte) : Yalouz sans renfort → 70
  // puis 74 ; Yanis +6 % → 70 puis 75 (Johnny 69 puis 74, Marwan 76 puis 79 avec les mêmes règles).
  { id: 'noel-yalouz', nation: 'europe', createur: 'Yalouz', rarete: 'legendaire', illustree: true, groupe: 'wbc', categorie: 'sponsor', pays: 'france', modele: 'afrique-4', style: 'Puissant, suplex et feintes',
    actions: ['german_suplex', 'defense', 'relance', 'feinte'], deblocages: ['grande_projection', 'double_jambe', 'bras_roule', 'sprawl'] },
  { id: 'noel-yanis', nation: 'europe', createur: 'Yanis', rarete: 'legendaire', illustree: true, groupe: 'wbc', categorie: 'sponsor', pays: 'france', modele: 'turquie-1', renfort: 0.06, style: 'Explosif, jambes et feintes',
    actions: ['simple_jambe', 'feinte', 'sprawl', 'relance'], deblocages: ['double_jambe', 'matraquage', 'ceinture_arriere', 'defense'] },
  // Cocoach, vendeur de la marque WBC Game au marché de Noël (Corentin, 06/12/2026) : 3e carte du groupe WBC, Légendaire
  // puis Champion. Chiffres du modèle turquie-1 (partagé avec Améline en classique) mais ses propres actions de
  // technicien des feintes et des ceintures (les actions du modèle sont celles de Johnny : interdit dans une même
  // famille) ; celles du modèle se débloquent ensuite. Illustrée quand ses images seront validées.
  { id: 'noel-cocoach-wbc', nation: 'europe', createur: 'Cocoach', rarete: 'legendaire', illustree: true, groupe: 'wbc', categorie: 'contenu', modele: 'turquie-1', renfort: 0.09, style: 'Technicien des feintes et des ceintures',
    actions: ['relance', 'ceinture_arriere', 'parade', 'feinte'], deblocages: ['double_jambe', 'sprawl', 'matraquage', 'simple_jambe'] },
  // Cocoach WBC Game et TEAM NEMEA (Corentin, 07/12/2026) : retirées de la série Noël, gardées pour un futur easter egg
  // (`attente`, jamais dévoilées aux joueurs ; images et chiffres conservés). Leurs places vont à Yalouz et Yanis.
  // Corrigé le 14/12/2026 (Corentin) : Cocoach WBC Game est finalement dévoilée le 15 décembre avec le groupe WBC (vidéo
  // « Prozis et Cocoach »). Elle partage le modèle turquie-1 avec Yanis (renfort et actions différents). Seule TEAM
  // NEMEA reste gardée pour l'easter egg, rangée en dernier pour ne pas trouer la numérotation.
  // « JO & PROZIS » (Corentin, 06/12/2026) : Jo au stand gourmand sponsorisé par Prozis (Légendaire : Améline parmi les
  // clients goûte les produits ; Champion : Améline l'aide à vendre). attente : jamais dévoilée aux joueurs tant que
  // Corentin n'a pas confirmé l'accord de Prozis pour son logo (retirer le champ à ce moment-là).
  // Accord de Prozis confirmé par Corentin le 14/12/2026 : dévoilée le 15 décembre avec le groupe WBC.
  { id: 'noel-jo-prozis', nation: 'europe', createur: 'JO & PROZIS', rarete: 'legendaire', illustree: true, groupe: 'wbc', categorie: 'lutteur', mention: 'Lutteuse', pays: 'france', modele: 'russie-pression', renfort: 0.08, style: 'Lutteuse de pression, infatigable',
    actions: ['double_jambe', 'feinte', 'defense', 'relance'], deblocages: ['sprawl', 'matraquage', 'ceinture_arriere', 'grande_projection'] },
  // Jo vendeuse, deux profils (Corentin, 06/12/2026) : « TEAM NEMEA » au stand de vêtements Nemea (Légendaire avec
  // Améline, Champion avec Johnny et Marwan), carte d'équipe. Modèle afrique-4 (partagé avec Coach David en classique),
  // ses propres actions (double jambe, sprawl, feinte, relance ; avant les quatre familles du 10/12/2026 : bras roulé à
  // la place de la relance, il est passé dans ses déblocages), renfort de 5 % (puissance 71 et 75 mesurées avec
  // l'ancien deck) ; celles du modèle se débloquent ensuite.
  { id: 'noel-jo-nemea', nation: 'europe', createur: 'TEAM NEMEA', rarete: 'legendaire', illustree: true, groupe: 'wbc', categorie: 'equipe', pays: 'france', modele: 'afrique-4', renfort: 0.05, style: 'Puissante et athlétique',
    actions: ['double_jambe', 'sprawl', 'feinte', 'relance'], deblocages: ['grande_projection', 'bras_roule', 'german_suplex', 'defense'], attente: 'easter egg' },
];
// Améliorer les cartes de la série Noël avec des pièces (Corentin, 02/12/2026), en plus de la fusion :
// Légendaire → Champion du Monde pour 3 000 pièces ; une étoile (−1 au coût d'une action) pour 500, 1 000
// puis 1 500 pièces (1re, 2e, 3e étoile de la même action). Toute l'année, pas seulement pendant l'événement.
// Style Noël offert à la carte Personnage (Corentin, 03/12/2026) : pendant ces jours (Paris), la carte Personnage
// de chaque joueur reçoit d'office le style Noël (neige et badge du père Noël), sans utiliser un style gagné,
// photo ou pas. Les anciens joueurs le découvrent par une fenêtre de Darius ; « Sans style » le range.
export const STYLE_NOEL_PERSONNAGE = { debut: '2026-12-01', fin: '2026-12-31' };
export const AMELIORATION_NOEL = { prixChampion: 3000, prixEtoiles: [500, 1000, 1500] };
export const TAILLE_SERIE_NOEL = 24; // cartes prévues dans la série Noël (les 18 suivantes en Légendaire)

// Événement de Noël (02/12/2026, choix de Corentin) : du 1er au 24 décembre (jours de Paris). Une quête par
// semaine (récompense : un style Noël à poser ou une carte de la série Noël), et la boutique de Noël en
// pièces, visible seulement quand l'administrateur l'active (tableau de bord).
// Récompense d'une quête de Noël : cartes Noël, styles Noël, pièces, boosters de Noël, boosters épiques.
export interface RecompenseNoel { cartes?: number; styles?: number; pieces?: number; boostersNoel?: number; boostersEpiques?: number }
export const EVENEMENT_NOEL = {
  debut: '2026-12-01', fin: '2026-12-24',
  prixStyle: 500, prixCarte: 1500,
  // Booster de Noël en boutique (Corentin, 03/12/2026) : très cher exprès, pour que les cartes Noël se gagnent
  // surtout en jouant ; un seul achat par jour.
  prixBooster: 10000,
  semaines: [
    { id: 'noel-s1', debut: '2026-12-01', fin: '2026-12-07', titre: 'Gagne 10 combats', type: 'victoires', but: 10, recompense: { cartes: 1, styles: 1, pieces: 200 } },
    { id: 'noel-s2', debut: '2026-12-08', fin: '2026-12-14', titre: 'Ouvre 6 boosters', type: 'boosters', but: 6, recompense: { boostersNoel: 1, pieces: 200 } },
    { id: 'noel-s3', debut: '2026-12-15', fin: '2026-12-21', titre: 'Gagne 5 combats en ligne', type: 'enLigne', but: 5, recompense: { styles: 1, boostersEpiques: 2, pieces: 300 } },
    { id: 'noel-s4', debut: '2026-12-22', fin: '2026-12-24', titre: 'Gagne 6 combats', type: 'victoires', but: 6, recompense: { cartes: 1, styles: 2, boostersNoel: 1 } },
  ] as { id: string; debut: string; fin: string; titre: string; type: 'victoires' | 'boosters' | 'enLigne'; but: number; recompense: RecompenseNoel }[],
  // Booster de Noël (Corentin, 02/12/2026) : 3 cartes de la série Noël, différentes et si possible nouvelles.
  cartesBooster: 3,
  // Cartes Noël dans les boosters de la boutique et des récompenses (Corentin, 02/12/2026) : une chance par
  // booster (pas par carte) qu'une de ses cartes soit remplacée par une carte Noël dévoilée, en priorité une
  // que le joueur n'a pas. Du début de l'événement jusqu'au 31 décembre inclus (jours de Paris).
  dansBoosters: { fin: '2026-12-31', chances: { classique: 0.01, rare: 0.03, epique: 0.05 } },
  // Jetons de Noël (0.95.0, plan validé par Corentin le 05/12/2026) : la monnaie de l'événement. Gagnés avec les
  // quêtes « Gagne 5 combats avec… » (toutes visibles en même temps) et le défi du jour ; dépensés au Marché de
  // Noël (qui remplace la boutique de Noël en pièces). Après la fin de l'événement, les jetons qui restent sont
  // changés en pièces (`piecesParJeton` chacun).
  // Objets de lutteur pendant Noël (Corentin, 05/12/2026, src/page/objets-noel.ts) : en plus des récompenses
  // habituelles. Un joueur qui a déjà réussi reçoit l'objet à sa prochaine visite de l'accueil.
  // Depuis le 06/12/2026 (Corentin) : ce sont des objets Noël (« noel-… », bonus de série) ; les objets classiques
  // déjà reçus restent au joueur, chaque récompense n'est donnée qu'une fois.
  objets: {
    quetesJetons: { 'jn-perso': 'noel-corde-1', 'jn-noel': 'noel-casque-1', 'jn-classique': 'noel-poids-1', 'jn-japon': 'noel-maillot-attaque-1', 'jn-usa': 'noel-maillot-defense-1', 'jn-iran': 'noel-maillot-contre-1', 'jn-epique': 'noel-ecouteurs-2', 'jn-legendaire': 'noel-serviette-2', 'jn-feinte': 'noel-maillot-feinte-2', 'jn-contre': 'noel-maillot-contre-2' } as Record<string, string>,
    semaines: { 'noel-s1': 'noel-maillot-attaque-3', 'noel-s2': 'noel-casque-3', 'noel-s3': 'noel-ecouteurs-3', 'noel-s4': 'noel-corde-3' } as Record<string, string>,
    defiDuJour: 1, // niveau de l'objet Noël tiré au hasard (d'après la date) pour un défi du jour réussi
    marche: { 1: 150, 2: 350 } as Record<number, number>, // prix en jetons des objets Noël au Marché de Noël (les III ne s'achètent pas)
  },
  jetons: {
    piecesParJeton: 2,
    marche: { style: 150, carte: 400, booster: 1200, buff: 120 }, // prix en jetons (booster : un par jour ; buff : un buff +1 %)
    quetes: [
      { id: 'jn-perso', titre: 'ta carte Personnage', type: 'personnage', valeur: '', but: 5, jetons: 120 },
      { id: 'jn-noel', titre: 'une carte de la série Noël', type: 'serie', valeur: 'noel', but: 5, jetons: 150 },
      { id: 'jn-classique', titre: 'une carte classique', type: 'serie', valeur: 'classique', but: 5, jetons: 120 },
      { id: 'jn-japon', titre: 'une carte du Japon', type: 'nation', valeur: 'japon', but: 5, jetons: 100 },
      { id: 'jn-usa', titre: 'une carte des États-Unis', type: 'nation', valeur: 'usa', but: 5, jetons: 100 },
      { id: 'jn-iran', titre: 'une carte d\'Iran', type: 'nation', valeur: 'iran', but: 5, jetons: 100 },
      { id: 'jn-epique', titre: 'une carte Épique', type: 'niveau', valeur: 'epique', but: 5, jetons: 100 },
      { id: 'jn-legendaire', titre: 'une carte Légendaire ou mieux', type: 'niveau', valeur: 'legendaire', but: 5, jetons: 150 },
      { id: 'jn-feinte', titre: 'une spéciale Feinte', type: 'speciale', valeur: 'feinte', but: 5, jetons: 100 },
      { id: 'jn-contre', titre: 'une spéciale Contre', type: 'speciale', valeur: 'contre', but: 5, jetons: 100 },
    ] as { id: string; titre: string; type: 'personnage' | 'serie' | 'nation' | 'niveau' | 'speciale'; valeur: string; but: number; jetons: number }[],
  },
};

// Tournoi de Noël (03/12/2026, choix de Corentin) : événement en ligne créé par l'administrateur. Chaque joueur
// inscrit sa carte Personnage ; à la fin des inscriptions, le serveur tire un tableau (double tableau, comme le
// tournoi individuel) commun à tous ; chacun joue SA route contre les cartes Personnage des autres, jouées par
// l'ordinateur. Classé après tous ses combats : place, puis points marqués, puis tours de combat (moins = mieux).
// Récompenses : le premier quart du classement (inscrits ÷ 4, arrondi au-dessus), plus la participation.
// Championnat par équipe entre joueurs (étape 4, Corentin, 04/12/2026) : événement programmé par
// l'administrateur (src/page/championnat.ts, serveur functions/src/championnat.ts). Inscriptions, puis un tour par
// période (`tourJours` par défaut ; réglable au tableau de bord pour tester vite). Jusqu'à `toutesRencontresJusqua`
// équipes : tout le monde se rencontre (un match par tour) ; au-delà : tableau à double élimination (tableau des
// perdants). Un match : chaque joueur joue ses 5 duels contre l'équipe adverse jouée par l'ordinateur ; le plus
// de duels gagnés passe (égalité : tombés, puis points). Blessure : à partir de `desDefaites` défaites d'un
// lutteur, `chance` puis `parDefaite` de plus par défaite ; blessé = `force` % au tour suivant.
export const CHAMPIONNAT = {
  nom: 'D1 par équipe 🇫🇷', // nom choisi par Corentin (04/12/2026)
  inscription: 30, // pièces
  maximum: 64, minimum: 2,
  toutesRencontresJusqua: 7,
  niveau: 'fort' as Niveau, // l'ordinateur qui joue l'équipe adverse
  inscriptionsJours: 5, tourJours: 7,
  match: { medailles: 10, pieces: 30 }, // chaque match gagné
  places: {
    1: { epiques: 2, pieces: 300 }, 2: { epiques: 1, pieces: 100 }, 3: { rares: 1, pieces: 50 }, 4: { rares: 1, pieces: 50 },
  } as Record<number, { epiques?: number; rares?: number; pieces?: number }>,
  participation: { pieces: 20 } as { epiques?: number; rares?: number; pieces?: number },
  blessure: { desDefaites: 3, chance: 0.15, parDefaite: 0.1, force: -10 },
  changements: 3, // remplacements au plus par championnat
  // Coach (Corentin, 04/12/2026) : ses victoires en combat classé en ligne (contre un joueur) pendant la D1
  // départagent les égalités de matchs gagnés, et classent les meilleurs coachs (Top 3 récompensé).
  coachs: {
    1: { epiques: 1, pieces: 200 }, 2: { rares: 1, pieces: 100 }, 3: { rares: 1, pieces: 50 },
  } as Record<number, { epiques?: number; rares?: number; pieces?: number }>,
  visibleApres: 72, // heures : résultats visibles après la fin
};

// Demandes de cartes au pôle (étape 5, Corentin, 04/12/2026) : une demande par joueur et par jour dans le chat
// du pôle ; la rareté permise dépend du jour (heure de Paris, 0 = dimanche … 6 = samedi), jamais un Champion du
// Monde ni la carte Personnage. Celui qui donne (un de ses doubles) reçoit des pièces de JARVIS, 10 dons par jour
// au plus. Une demande reste ouverte `heures` heures.
export const DONS_POLE = {
  quantite: { commune: 10, rare: 5, epique: 2, legendaire: 1 } as Record<string, number>,
  pieces: { commune: 5, rare: 10, epique: 25, legendaire: 50 } as Record<string, number>,
  raretesParJour: {
    0: ['commune', 'rare', 'epique', 'legendaire'], 1: ['commune', 'rare'], 2: ['commune', 'rare'], 3: ['commune', 'rare', 'epique'],
    4: ['commune', 'rare'], 5: ['commune', 'rare'], 6: ['commune', 'rare', 'epique', 'legendaire'],
  } as Record<number, string[]>,
  donsParJour: 10,
  heures: 24,
};

// Échange d'un Champion du Monde (étape 5, Corentin, 04/12/2026) : seulement contre un autre Champion du Monde, au
// pôle comme entre amis ; chacun des deux joueurs paie ce prix en pièces au moment de l'échange.
export const PRIX_ECHANGE_CHAMPION = 500;

// Fenêtre « Rafraîchir » obligatoire (étape 7, Corentin, 04/12/2026) : au retour dans le jeu après une absence
// (téléphone verrouillé, autre appli) de plus de `absenceMin` minutes, ou après une coupure de connexion de plus
// de `coupureSec` secondes. Aussi à une nouvelle version et quand un autre appareil a joué (voir rafraichir.ts).
export const RAFRAICHIR = { absenceMin: 5, coupureSec: 60 };

// Entraînement du jour et Stage de la semaine du pôle (étape 6, Corentin, 04/12/2026). Chaque jour (heure de Paris,
// 0 = dimanche … 6 = samedi) une quête pour tout le pôle ; on peut continuer après le but, jusqu'à `plafond` fois le
// but. À minuit : ceux qui ont fini la quête reçoivent `tous`, les 3 premiers (le plus de points ; à égalité, le
// premier arrivé) reçoivent leur récompense de podium à la place. Même chose sur la semaine (lundi → dimanche) avec
// le Stage, un thème par semaine, en boucle.
export type QuetePole = 'victoires' | 'dons' | 'transferts' | 'fusions' | 'enLigne' | 'tournoiEquipe' | 'victoiresNation' | 'victoiresEnLigne';
export interface RecompensePole { pieces?: number; rares?: number; epiques?: number }
export const ENTRAINEMENT_POLE = {
  jours: {
    1: { quete: 'victoires', but: 3 }, 2: { quete: 'dons', but: 3 }, 3: { quete: 'transferts', but: 1 }, 4: { quete: 'fusions', but: 1 },
    5: { quete: 'enLigne', but: 2 }, 6: { quete: 'tournoiEquipe', but: 1 }, 0: { quete: 'victoires', but: 5 },
  } as Record<number, { quete: QuetePole; but: number }>,
  plafond: 3,
  tous: { pieces: 20 } as RecompensePole,
  podium: { 1: { epiques: 1, pieces: 100 }, 2: { rares: 1, pieces: 60 }, 3: { rares: 1, pieces: 40 } } as Record<number, RecompensePole>,
};
export const STAGE_POLE = {
  themes: [
    { id: 'nation', nom: 'Stage de nation', quete: 'victoiresNation', but: 15 },
    { id: 'solidarite', nom: 'Stage solidarité', quete: 'dons', but: 25 },
    { id: 'technique', nom: 'Stage technique', quete: 'fusions', but: 5 },
    { id: 'competition', nom: 'Stage compétition', quete: 'victoiresEnLigne', but: 20 },
  ] as { id: string; nom: string; quete: QuetePole; but: number }[],
  plafond: 3,
  tous: { pieces: 50 } as RecompensePole,
  podium: { 1: { epiques: 2, pieces: 300 }, 2: { epiques: 1, pieces: 150 }, 3: { rares: 1, pieces: 100 } } as Record<number, RecompensePole>,
};

export interface RecompenseTournoi { cartesNoel?: number; stylesNoel?: number; pieces?: number; epiques?: number }
export const TOURNOI_NOEL = {
  minimum: 6, // moins d'inscrits : le tableau est complété par des Champions du Monde (jamais classés)
  maximum: 64,
  niveau: 'fort' as Niveau, // l'ordinateur qui joue les cartes des autres
  // Valeurs boutique : carte Noël 1 500 pièces, style Noël 500 ; booster de Noël = 3 cartes Noël.
  places: {
    1: { cartesNoel: 3, stylesNoel: 1, pieces: 500 }, // un booster de Noël + un style + 500 pièces
    2: { cartesNoel: 2, stylesNoel: 1 },
    3: { cartesNoel: 1, stylesNoel: 1, pieces: 300 },
  } as Record<number, RecompenseTournoi>,
  premierQuart: { cartesNoel: 1 } as RecompenseTournoi, // 4e jusqu'à la fin du premier quart
  participation: { epiques: 1 } as RecompenseTournoi, // tout joueur classé (tous ses combats joués)
  resultatsVisibles: 48, // heures : bannière des résultats après la fin des combats
  recompenseVisible: 7 * 24, // heures : bannière tant que la récompense n'est pas récupérée
};

// Cartes à part : jouables partout, mais jamais distribuées au hasard.
export const CARTES_SPECIALES: DefLutteur[] = [DARIUS, COCOACH];

// Cartes de la série Noël (étape 2, 02/12/2026), avec leur nom et leur rareté ; statistiques et actions : `modele`.
// Seules les cartes déjà illustrées existent dans le jeu.
// Modèle de chaque carte de la série Noël (Corentin, 02/12/2026) : statistiques et actions d'une vraie carte
// de sa rareté (un Champion du Monde de nation pour une carte Champion, un lutteur Légendaire pour une carte
// Légendaire), et un modèle différent pour chacune (styles de lutte variés). Le joueur règle ensuite ses actions.
// Bonus de la série Noël (Corentin, 02/12/2026) : +3 % d'endurance, de force et de récupération sur toutes ses
// cartes, partout (en ligne aussi), en plus des buffs (hors de leur plafond). Inclus dans leurs statistiques.
export const BONUS_SERIE_NOEL = 0.03;
// Puissance demandée pour les nouvelles cartes Noël (Corentin, 06/12/2026) : au moins 66 en Légendaire et 72 en
// Champion du Monde, et 3 points d'écart au plus entre les cartes d'un même groupe (contrôlé par les tests).
export const PUISSANCE_NOEL = { legendaire: 66, champion: 72, ecartMax: 3 };
const avecBonusNoel = (d: DefLutteur): DefLutteur => ({ ...d,
  force: Math.round(d.force * (1 + BONUS_SERIE_NOEL)),
  enduranceMax: Math.round(d.enduranceMax * (1 + BONUS_SERIE_NOEL)),
  recuperation: Math.round(d.recuperation * (1 + BONUS_SERIE_NOEL) * 1000) / 1000 });
// Renfort d'une carte (champ renfort de SERIE_NOEL) : pourcentage en plus sur force, endurance et récupération.
const avecRenfort = (d: DefLutteur, r = 0): DefLutteur => (r ? { ...d, force: Math.round(d.force * (1 + r)), enduranceMax: Math.round(d.enduranceMax * (1 + r)), recuperation: Math.round(d.recuperation * (1 + r) * 1000) / 1000 } : d);
export const CARTES_NOEL: DefLutteur[] = SERIE_NOEL.filter((c) => c.illustree).map((c) => {
  const base = c.modele === 'cocoach' ? COCOACH : [...CHAMPIONS, ...LUTTEURS].find((x) => x.id === c.modele)!;
  return avecRenfort(avecBonusNoel({ ...base, id: c.id, nom: c.createur, origine: mentionCarte(c.categorie === 'lutteur' ? (c.mention ?? 'Lutteur') : c.categorie === 'equipe' ? 'Team' : c.categorie === 'coach' ? 'Coach' : c.categorie === 'sponsor' ? 'Sponsor' : 'Créateur', c.pays), rarete: c.rarete, depart: false, ...(c.style ? { style: c.style } : {}),
    familleNoel: c.groupe ?? 'bleu', familleSpeciale: FAMILLES_NOEL[c.groupe ?? 'bleu'].speciale,
    actions: [...(c.actions ?? base.actions)], actionsPossibles: [...(c.actions ?? base.actionsPossibles)], deblocages: [...(c.deblocages ?? base.deblocages)] }), c.renfort);
});

// Collection classique (Corentin, 03/12/2026) : les 12 personnes de la série Noël, en arène WBC et maillot WBC
// (illustrations dans createurs/<code>/classique/), avec un AUTRE modèle que leur carte Noël (tableau validé le
// 03/12/2026), sans le bonus de Noël. Ordre = numérotation ; le total s'ajuste à chaque ajout.
// 3 niveaux (Corentin, 07/12/2026) : toutes les cartes classiques arrivent en Épique et montent Légendaire puis
// Champion du Monde ; à chaque niveau, les chiffres et les actions du modèle de ce niveau (`epique`, `legendaire`,
// `modele` = Champion du Monde), tous de la même nation. Une carte déjà possédée garde son niveau (migration
// « classique3 » de la sauvegarde). Nouvelles personnes sans carte Noël (07/12/2026) : `nom`, `categorie`,
// `mention`, `pays` ; `cachee` : visible seulement par l'administrateur (ni dans l'onglet ni dans les boosters des
// joueurs) jusqu'à ce que Corentin l'ouvre.
export interface EntreeClassique {
  id: string; noel?: string; modele: string; legendaire: string; epique: string; style?: string;
  nom?: string; categorie?: CategorieCreateur | 'mma'; mention?: MentionLutteur; pays?: string; cachee?: boolean;
}
export const SERIE_CLASSIQUE: EntreeClassique[] = [
  { id: 'classique-cocoach', noel: 'noel-cocoach', modele: 'champion-japon', legendaire: 'japon-5', epique: 'japon-8' },
  { id: 'classique-quentin', noel: 'noel-quentin', modele: 'champion-usa', legendaire: 'usa', epique: 'usa-6' },
  { id: 'classique-malik', noel: 'noel-malik', modele: 'champion-iran', legendaire: 'iran-2', epique: 'iran-10' },
  { id: 'classique-resul', noel: 'noel-resul', modele: 'champion-azerbaidjan', legendaire: 'azerbaidjan-1', epique: 'azerbaidjan-4' },
  { id: 'classique-tengiz', noel: 'noel-tengiz', modele: 'champion-turquie', legendaire: 'turquie-1', epique: 'turquie-4' },
  { id: 'classique-christophe', noel: 'noel-christophe', modele: 'champion-ouzbekistan', legendaire: 'ouzbekistan-3', epique: 'ouzbekistan-1' },
  { id: 'classique-sofiane', noel: 'noel-sofiane', modele: 'georgie-2', legendaire: 'georgie-2', epique: 'georgie-5' },
  { id: 'classique-teamwarrior', noel: 'noel-teamwarrior', modele: 'russie-pression', legendaire: 'russie-pression', epique: 'russie-5' },
  { id: 'classique-coachdavilutte', noel: 'noel-coachdavilutte', modele: 'afrique-4', legendaire: 'afrique-4', epique: 'afrique-explosif' },
  { id: 'classique-jo', noel: 'noel-jo', modele: 'kazakhstan-2', legendaire: 'kazakhstan-2', epique: 'kazakhstan-3' },
  { id: 'classique-rifat', noel: 'noel-rifat', modele: 'iran-2', legendaire: 'iran-2', epique: 'iran-1' },
  { id: 'classique-ameline', noel: 'noel-ameline', modele: 'turquie-1', legendaire: 'turquie-1', epique: 'turquie-3' },
  // Nouvelles personnes (07/12/2026), nation France, un modèle par niveau choisi d'après leur style.
  { id: 'classique-tony', nom: 'Sensei Tony', categorie: 'coach', pays: 'france', modele: 'champion-europe', legendaire: 'europe-technicien', epique: 'europe-4' }, // jiu-jitsu brésilien
  { id: 'classique-micka', nom: 'Micka', categorie: 'coach', pays: 'france', modele: 'champion-kirghizistan', legendaire: 'kirghizistan-1', epique: 'kirghizistan-5' }, // sambo
  { id: 'classique-eric', nom: 'Eric', categorie: 'coach', pays: 'france', modele: 'champion-kazakhstan', legendaire: 'kazakhstan-2', epique: 'kazakhstan-5' }, // grappling, défenseur
  { id: 'classique-aldric', nom: 'Aldric', categorie: 'coach', pays: 'france', modele: 'champion-usa', legendaire: 'usa', epique: 'usa-7', cachee: true }, // boxe, pression
  { id: 'classique-virgil', nom: 'Virgil Augen', categorie: 'mma', pays: 'france', modele: 'champion-azerbaidjan', legendaire: 'azerbaidjan-1', epique: 'azerbaidjan-10', cachee: true }, // explosif
  { id: 'classique-axel', nom: 'Axel Sola', categorie: 'mma', pays: 'france', modele: 'champion-afrique', legendaire: 'afrique-4', epique: 'afrique', cachee: true }, // athlétique, amenées
  { id: 'classique-stephan', nom: 'Stephan', categorie: 'lutteur', mention: 'Lutteur', pays: 'france', modele: 'champion-georgie', legendaire: 'georgie-2', epique: 'georgie-1' }, // équipe de France de lutte
  { id: 'classique-manon', nom: 'Manon Fiorot', categorie: 'mma', pays: 'france', modele: 'champion-ouzbekistan', legendaire: 'ouzbekistan-3', epique: 'ouzbekistan-6', style: 'Explosive, feintes et bras roulés', cachee: true },
  { id: 'classique-pedro', nom: 'Pedro', categorie: 'coach', pays: 'france', modele: 'champion-turquie', legendaire: 'turquie-1', epique: 'turquie-3' }, // jiu-jitsu brésilien
];
// Cartes classiques dans les boosters ordinaires (Corentin, 03/12/2026) : toute l'année, une chance par booster qu'une
// de ses cartes soit remplacée par une carte classique, en priorité une que le joueur n'a pas.
// Chances montées le 07/12/2026 (Corentin) : classique 25 %, rare 50 %, épique 75 % (avant 20/40/55).
export const CHANCES_CLASSIQUE = { classique: 0.25, rare: 0.5, epique: 0.75 }; // 25/50/75 % (Corentin, 07/12/2026 ; avant 20/40/55)
// Niveau de départ des cartes classiques avant le 07/12/2026 (migration de la sauvegarde : elles gardent leur niveau).
export const ANCIEN_DEPART_CLASSIQUE: Record<string, 'champion' | 'legendaire'> = {
  'classique-cocoach': 'champion', 'classique-quentin': 'champion', 'classique-malik': 'champion', 'classique-resul': 'champion',
  'classique-tengiz': 'champion', 'classique-christophe': 'champion', 'classique-sofiane': 'legendaire', 'classique-teamwarrior': 'legendaire',
  'classique-coachdavilutte': 'legendaire', 'classique-jo': 'legendaire', 'classique-rifat': 'legendaire', 'classique-ameline': 'legendaire',
};
const propre = (id: string): NiveauPropre => {
  const m = [...CHAMPIONS, ...LUTTEURS].find((x) => x.id === id)!;
  return { enduranceMax: m.enduranceMax, force: m.force, recuperation: m.recuperation, actions: [...m.actions], actionsPossibles: [...m.actionsPossibles],
    deblocages: [...m.deblocages], familleSpeciale: m.familleSpeciale, ...(m.actionChampion ? { actionChampion: m.actionChampion } : {}) };
};
const mentionClassique = (c: EntreeClassique) => {
  const noel = c.noel ? SERIE_NOEL.find((x) => x.id === c.noel)! : null;
  const cat = noel?.categorie ?? c.categorie ?? 'contenu';
  const mention = noel?.mention ?? c.mention;
  return mentionCarte(cat === 'lutteur' ? (mention ?? 'Lutteur') : cat === 'equipe' ? 'Team' : cat === 'coach' ? 'Coach' : cat === 'sponsor' ? 'Sponsor' : cat === 'mma' ? 'MMA Champion' : 'Créateur', noel?.pays ?? c.pays);
};
export const CARTES_CLASSIQUE: DefLutteur[] = SERIE_CLASSIQUE.map((c) => {
  const noel = c.noel ? SERIE_NOEL.find((x) => x.id === c.noel)! : null;
  const ep = [...CHAMPIONS, ...LUTTEURS].find((x) => x.id === c.epique)!;
  const champion = [...CHAMPIONS, ...LUTTEURS].find((x) => x.id === c.modele)!;
  return { ...ep, ...propre(c.epique), id: c.id, nom: noel?.createur ?? c.nom!, origine: mentionClassique(c), rarete: 'epique', depart: false,
    style: c.style ?? champion.style, parNiveau: { legendaire: propre(c.legendaire), champion: propre(c.modele) } };
});

// Édition Grand Champion (Corentin, 07/12/2026) : les champions de MMA de la Team Boxing Squad. Carte au niveau
// Champion du Monde (pas de fusion de rareté) : chiffres et actions de leur modèle de Champion du Monde (le même que leur
// carte classique), + BONUS_GRAND_CHAMPION. (Essai du 07/12/2026 : la moyenne des 12 Champions + 5 % ne collait pas aux
// actions des modèles, puissance 38 à 79 ; le modèle + 5 % donne 71 à 75, au niveau des meilleurs Champions du Monde, 60 à 72.)
// Pour l'instant visible seulement par l'administrateur (onglet « Grand Champion » de la Collection) ; moyens de les
// gagner (quêtes, boutique, événement) à venir.
export const BONUS_GRAND_CHAMPION = 0.05;
export const SERIE_GRAND_CHAMPION: { id: string; nom: string; modele: string; style?: string }[] = [
  { id: 'grand-champion-virgil', nom: 'Virgil Augen', modele: 'champion-azerbaidjan' },
  { id: 'grand-champion-axel', nom: 'Axel Sola', modele: 'champion-afrique' },
  { id: 'grand-champion-manon', nom: 'Manon Fiorot', modele: 'champion-ouzbekistan', style: 'Explosive, feintes et bras roulés' },
];
export const CARTES_GRAND_CHAMPION: DefLutteur[] = SERIE_GRAND_CHAMPION.map((c) => {
  const m = CHAMPIONS.find((x) => x.id === c.modele)!;
  const k = 1 + BONUS_GRAND_CHAMPION;
  return { ...m, id: c.id, nom: c.nom, origine: mentionCarte('MMA Champion', 'france'), rarete: 'champion', depart: false, style: c.style ?? m.style,
    enduranceMax: Math.round(m.enduranceMax * k), force: Math.round(m.force * k), recuperation: Math.round(m.recuperation * k * 100) / 100,
    actions: [...m.actions], actionsPossibles: [...m.actionsPossibles], deblocages: [...m.deblocages] };
});
// Team Boxing Squad (Corentin, 07/12/2026, accord du club) : leurs cartes Créateur portent le badge de l'équipe à la
// place du badge Créateur ; leurs cartes Grand Champion, la version dorée.
export const TEAM_BOXING_SQUAD = ['createur-aldric', 'createur-manon', 'createur-virgil', 'createur-axel', 'grand-champion-virgil', 'grand-champion-axel', 'grand-champion-manon'];

// Collection « Marques & Sponsors » (Corentin, 05/12/2026) : cartes des marques partenaires, avec leur accord
// (Nemea : accord donné, visuels à faire valider avant la publication). Illustrations de WBC Studio, pleine carte, une
// par rareté (public/marques/<id sans « marque- »>/). Statistiques et actions d'un lutteur Épique de la série de base
// (`modele`, choisi par Corentin). Rareté de départ Épique, puis Légendaire et Champion du Monde par la fusion.
// Fondateurs (Corentin, 06/12/2026, accord des deux fondateurs pour leur image) : les représentants de la marque,
// prénom seul et mention « Nemea Creator », badge « Fondateur Nemea » sur la carte, un peu plus forts que leur modèle
// (BONUS_FONDATEUR).
export const SERIE_MARQUES: { id: string; nom: string; marque: string; modele: string; fondateur?: boolean }[] = [
  { id: 'marque-nemea-darius', nom: 'Le Stand de Darius', marque: 'Nemea', modele: 'europe-puissant' }, // poids lourd, suplex
  { id: 'marque-nemea-cocoach', nom: 'Nemea Stand', marque: 'Nemea', modele: 'turquie-3' }, // technicien, feintes et ceintures
  { id: 'marque-nemea-marwan', nom: 'Marwan', marque: 'Nemea', modele: 'ouzbekistan-6', fondateur: true }, // explosif, feintes et bras roulés
  { id: 'marque-nemea-johnny', nom: 'Johnny', marque: 'Nemea', modele: 'georgie-1', fondateur: true }, // puissant et athlétique
];
export const BONUS_FONDATEUR = { endurance: 1 }; // en plus des chiffres du modèle
export const estFondateur = (id: string) => SERIE_MARQUES.some((c) => c.id === id && c.fondateur);
export const CARTES_MARQUES: DefLutteur[] = SERIE_MARQUES.map((c) => {
  const base = LUTTEURS.find((x) => x.id === c.modele)!;
  return { ...base, id: c.id, nom: c.nom, origine: c.fondateur ? `${c.marque} Creator` : `Sponsor · ${c.marque}`, rarete: 'epique', depart: false,
    enduranceMax: base.enduranceMax + (c.fondateur ? BONUS_FONDATEUR.endurance : 0),
    actions: [...base.actions], actionsPossibles: [...base.actionsPossibles], deblocages: [...base.deblocages] };
});
// Événement Nemea (Corentin, 05/12/2026) : du `debut` à la `fin` (jours de Paris, inclus). La collection, ses cartes
// et les fonds de chargement Nemea apparaissent au `debut` (avant : seulement pour l'administrateur, en aperçu) ; les
// cartes gagnées restent ensuite. Quêtes toutes visibles en même temps, chacune réussie une fois : 1 exemplaire de sa
// carte (5 quêtes par carte : de quoi la monter Champion du Monde par la fusion, 3 exemplaires puis 2 de plus).
// Types : victoires, combats en ligne joués, victoires en ligne, victoires par tombé, boosters ouverts, fusions
// (étoiles comprises), victoires avec une carte de la collection Marques & Sponsors.
export type QueteMarque = 'victoires' | 'enLigne' | 'victoiresEnLigne' | 'tombes' | 'boosters' | 'fusions' | 'carteMarque';
export const EVENEMENT_NEMEA = {
  debut: '2026-12-26',
  fin: '2027-01-01',
  quetes: [
    { id: 'nemea-c1', carte: 'marque-nemea-cocoach', titre: 'Gagne 5 combats', type: 'victoires', but: 5 },
    { id: 'nemea-c2', carte: 'marque-nemea-cocoach', titre: 'Joue 3 combats en ligne', type: 'enLigne', but: 3 },
    { id: 'nemea-c3', carte: 'marque-nemea-cocoach', titre: 'Fais 1 fusion', type: 'fusions', but: 1 },
    { id: 'nemea-c4', carte: 'marque-nemea-cocoach', titre: 'Ouvre 3 boosters', type: 'boosters', but: 3 },
    { id: 'nemea-c5', carte: 'marque-nemea-cocoach', titre: 'Gagne 3 combats avec une carte Nemea', type: 'carteMarque', but: 3 },
    { id: 'nemea-d1', carte: 'marque-nemea-darius', titre: 'Gagne 10 combats', type: 'victoires', but: 10 },
    { id: 'nemea-d2', carte: 'marque-nemea-darius', titre: 'Gagne 5 combats en ligne', type: 'victoiresEnLigne', but: 5 },
    { id: 'nemea-d3', carte: 'marque-nemea-darius', titre: 'Gagne 3 combats par tombé', type: 'tombes', but: 3 },
    { id: 'nemea-d4', carte: 'marque-nemea-darius', titre: 'Ouvre 6 boosters', type: 'boosters', but: 6 },
    { id: 'nemea-d5', carte: 'marque-nemea-darius', titre: 'Gagne 5 combats avec une carte Nemea', type: 'carteMarque', but: 5 },
    // Fondateurs (06/12/2026) : quêtes plus longues.
    { id: 'nemea-m1', carte: 'marque-nemea-marwan', titre: 'Gagne 15 combats', type: 'victoires', but: 15 },
    { id: 'nemea-m2', carte: 'marque-nemea-marwan', titre: 'Joue 6 combats en ligne', type: 'enLigne', but: 6 },
    { id: 'nemea-m3', carte: 'marque-nemea-marwan', titre: 'Fais 2 fusions', type: 'fusions', but: 2 },
    { id: 'nemea-m4', carte: 'marque-nemea-marwan', titre: 'Gagne 5 combats par tombé', type: 'tombes', but: 5 },
    { id: 'nemea-m5', carte: 'marque-nemea-marwan', titre: 'Gagne 8 combats avec une carte Nemea', type: 'carteMarque', but: 8 },
    { id: 'nemea-j1', carte: 'marque-nemea-johnny', titre: 'Ouvre 10 boosters', type: 'boosters', but: 10 },
    { id: 'nemea-j2', carte: 'marque-nemea-johnny', titre: 'Gagne 20 combats', type: 'victoires', but: 20 },
    { id: 'nemea-j3', carte: 'marque-nemea-johnny', titre: 'Gagne 8 combats en ligne', type: 'victoiresEnLigne', but: 8 },
    { id: 'nemea-j4', carte: 'marque-nemea-johnny', titre: 'Gagne 6 combats par tombé', type: 'tombes', but: 6 },
    { id: 'nemea-j5', carte: 'marque-nemea-johnny', titre: 'Gagne 10 combats avec une carte Nemea', type: 'carteMarque', but: 10 },
  ] as { id: string; carte: string; titre: string; type: QueteMarque; but: number }[],
  // Objets Nemea (étape 3 Nemea, choix de Corentin le 06/12/2026).
  objets: {
    // Objet donné par chaque quête, en plus de l'exemplaire de la carte : les 2 premières quêtes de chaque carte
    // un objet I, les 2 suivantes un objet II, la plus dure un objet III.
    quetes: {
      'nemea-c1': 'nemea-corde-1', 'nemea-c2': 'nemea-casque-1', 'nemea-c3': 'nemea-ecouteurs-2', 'nemea-c4': 'nemea-maillot-feinte-2', 'nemea-c5': 'nemea-chaussures-3',
      'nemea-d1': 'nemea-poids-1', 'nemea-d2': 'nemea-serviette-1', 'nemea-d3': 'nemea-maillot-attaque-2', 'nemea-d4': 'nemea-corde-2', 'nemea-d5': 'nemea-casque-3',
      'nemea-m1': 'nemea-maillot-defense-1', 'nemea-m2': 'nemea-ecouteurs-1', 'nemea-m3': 'nemea-poids-2', 'nemea-m4': 'nemea-maillot-contre-2', 'nemea-m5': 'nemea-maillot-feinte-3',
      'nemea-j1': 'nemea-chaussures-1', 'nemea-j2': 'nemea-maillot-attaque-1', 'nemea-j3': 'nemea-serviette-2', 'nemea-j4': 'nemea-chaussures-2', 'nemea-j5': 'nemea-poids-3',
    } as Record<string, string>,
    defiDuJour: 1, // niveau de l'objet Nemea tiré d'après la date pour un défi du jour réussi pendant l'événement
    stand: { 1: 40, 2: 100 } as Record<number, number>, // prix en pièces au stand Nemea (pendant l'événement ; pas de III)
    // Après l'événement : le stand « édition limitée » (Corentin, 08/12/2026 ; remplace l'objet Nemea du week-end).
    // Ouvert à partir de `depuis`, sauf pendant l'événement. Chaque semaine `aLaffiche` objets, au prix du stand
    // multiplié par `prixFois` ; un jour sur deux `enVente[0]` s'achètent (les autres « en rupture »), l'autre jour
    // `enVente[1]` ; `parRotation` achat de chaque objet par semaine. Règles : src/moteur/edition-limitee.ts.
    editionLimitee: { depuis: '2027-01-02', prixFois: 2, aLaffiche: 3, enVente: [1, 2], parRotation: 1 },
  },
};

// Série « Beach Wrestling Summer » (Corentin, 07/12/2026) : saison de janvier, 24 vraies personnes du jeu, chacune en
// 5 cartes SÉPARÉES (commune, rare, épique, légendaire, champion), chaque carte à rareté FIXE (pas de montée de rareté par
// la fusion ; le Champion gagne des étoiles comme les autres). Illustration sur toute la carte et cadre « Summer » qui
// change avec la rareté (src/page/carte-serie.ts). Chiffres et actions : ceux d'un vrai lutteur de cette rareté
// (`modeles`, même nation pour les 5 cartes d'une personne ; épique et légendaire = les modèles de sa carte classique,
// champion = le Champion du Monde de cette nation ; commune et rare : variées entre personnes d'une même nation).
// Pas de bonus de chiffres. Ordre de la liste = numérotation (001/120, personne puis rareté).
// `cachee` : suit la carte classique de la personne (visible seulement par l'administrateur tant qu'elle est cachée).
export const RARETES_BEACH: NiveauCarte[] = ['commune', 'rare', 'epique', 'legendaire', 'champion'];
export interface EntreeBeach {
  nom: string; // code de la personne (dossier des images, id des cartes : beach-<nom>-<rarete>)
  modeles: Record<NiveauCarte, string>;
  classique?: string; // carte classique de la personne (nom, mention, pays, `cachee`)
  noel?: string; // ou sa carte Noël (StickiFlo)
  nomAffiche?: string; mention?: string; // sinon (fondateurs Nemea)
}
const plage = (nom: string, commune: string, rare: string, epique: string, legendaire: string, champion: string, autre: Partial<EntreeBeach> = {}): EntreeBeach =>
  ({ nom, modeles: { commune, rare, epique, legendaire, champion }, classique: `classique-${nom}`, ...autre });
export const SERIE_BEACH: EntreeBeach[] = [
  plage('cocoach', 'japon-10', 'japon-6', 'japon-8', 'japon-5', 'champion-japon'),
  plage('quentin', 'usa-8', 'usa-5', 'usa-6', 'usa', 'champion-usa'),
  plage('malik', 'iran-9', 'iran-5', 'iran-10', 'iran-2', 'champion-iran'),
  plage('resul', 'azerbaidjan-2', 'azerbaidjan-9', 'azerbaidjan-4', 'azerbaidjan-1', 'champion-azerbaidjan'),
  plage('tengiz', 'turquie-7', 'turquie-10', 'turquie-4', 'turquie-1', 'champion-turquie'),
  plage('christophe', 'ouzbekistan-9', 'ouzbekistan-7', 'ouzbekistan-1', 'ouzbekistan-3', 'champion-ouzbekistan'),
  plage('sofiane', 'georgie-3', 'georgie-8', 'georgie-5', 'georgie-2', 'champion-georgie'),
  plage('teamwarrior', 'russie', 'russie-contre', 'russie-5', 'russie-pression', 'champion-russie'),
  plage('coachdavilutte', 'afrique-8', 'afrique-5', 'afrique-explosif', 'afrique-4', 'champion-afrique'),
  plage('jo', 'kazakhstan-7', 'kazakhstan-1', 'kazakhstan-3', 'kazakhstan-2', 'champion-kazakhstan'),
  plage('rifat', 'iran-3', 'iran-8', 'iran-1', 'iran-2', 'champion-iran'),
  plage('ameline', 'turquie-9', 'turquie-5', 'turquie-3', 'turquie-1', 'champion-turquie'),
  plage('tony', 'europe-8', 'europe', 'europe-4', 'europe-technicien', 'champion-europe'),
  plage('micka', 'kirghizistan-9', 'kirghizistan-4', 'kirghizistan-5', 'kirghizistan-1', 'champion-kirghizistan'),
  plage('eric', 'kazakhstan-9', 'kazakhstan-4', 'kazakhstan-5', 'kazakhstan-2', 'champion-kazakhstan'),
  plage('aldric', 'usa-10', 'usa-4', 'usa-7', 'usa', 'champion-usa'),
  plage('virgil', 'azerbaidjan-7', 'azerbaidjan-6', 'azerbaidjan-10', 'azerbaidjan-1', 'champion-azerbaidjan'),
  plage('axel', 'afrique-10', 'afrique-defenseur', 'afrique', 'afrique-4', 'champion-afrique'),
  plage('stephan', 'georgie-10', 'georgie-9', 'georgie-1', 'georgie-2', 'champion-georgie'),
  plage('manon', 'ouzbekistan-4', 'ouzbekistan-2', 'ouzbekistan-6', 'ouzbekistan-3', 'champion-ouzbekistan'),
  plage('pedro', 'turquie-2', 'turquie-6', 'turquie-3', 'turquie-1', 'champion-turquie'),
  plage('stickiflo', 'georgie-7', 'georgie-6', 'georgie-5', 'georgie-2', 'champion-georgie', { classique: undefined, noel: 'noel-stickiflo' }),
  plage('johnny', 'georgie-4', 'georgie-8', 'georgie-1', 'georgie-2', 'champion-georgie', { classique: undefined, nomAffiche: 'Johnny', mention: 'Nemea Creator' }),
  plage('marwan', 'ouzbekistan-5', 'ouzbekistan-10', 'ouzbekistan-6', 'ouzbekistan-3', 'champion-ouzbekistan', { classique: undefined, nomAffiche: 'Marwan', mention: 'Nemea Creator' }),
];
export const idBeach = (nom: string, r: NiveauCarte) => `beach-${nom}-${r}`;
export const entreeBeach = (id: string): EntreeBeach | undefined => SERIE_BEACH.find((e) => id.startsWith(`beach-${e.nom}-`) && RARETES_BEACH.includes(id.slice(`beach-${e.nom}-`.length) as NiveauCarte));
// Carte Beach cachée aux joueurs : celle d'une personne dont la carte classique est encore cachée.
export const beachCachee = (id: string) => { const e = entreeBeach(id); return !!e?.classique && !!SERIE_CLASSIQUE.find((x) => x.id === e.classique)?.cachee; };
// Images peintes déjà dans public/beach/<nom>/<rarete>.webp (« nom-rarete ») ; les autres : image de repli (portrait.ts).
export const ILLUSTRATIONS_BEACH_FAITES: string[] = ['cocoach-champion', 'cocoach-commune', 'cocoach-epique', 'cocoach-legendaire', 'cocoach-rare', 'christophe-champion', 'christophe-commune', 'malik-champion', 'malik-commune', 'malik-epique', 'malik-legendaire', 'malik-rare', 'quentin-champion', 'quentin-commune', 'quentin-epique', 'quentin-legendaire', 'quentin-rare', 'resul-champion', 'resul-commune', 'resul-epique', 'resul-legendaire', 'resul-rare', 'tengiz-champion', 'tengiz-commune', 'tengiz-epique', 'tengiz-legendaire', 'tengiz-rare', 'christophe-epique', 'christophe-legendaire', 'christophe-rare', 'coachdavilutte-champion', 'coachdavilutte-commune', 'coachdavilutte-epique', 'coachdavilutte-legendaire', 'coachdavilutte-rare', 'sofiane-champion', 'sofiane-commune', 'sofiane-epique', 'sofiane-legendaire', 'sofiane-rare', 'jo-champion', 'jo-commune', 'jo-epique', 'jo-legendaire', 'jo-rare', 'rifat-commune', 'rifat-epique', 'rifat-legendaire', 'rifat-rare', 'rifat-champion', 'ameline-champion', 'ameline-commune', 'ameline-epique', 'ameline-legendaire', 'ameline-rare', 'eric-commune', 'eric-epique', 'eric-legendaire', 'micka-champion', 'micka-commune', 'micka-epique', 'micka-legendaire', 'micka-rare', 'tony-champion', 'tony-commune', 'tony-epique', 'tony-legendaire', 'tony-rare', 'aldric-champion', 'aldric-commune', 'aldric-epique', 'aldric-legendaire', 'aldric-rare', 'eric-champion', 'eric-rare', 'manon-champion', 'manon-commune', 'manon-epique', 'manon-legendaire', 'manon-rare', 'stephan-commune', 'stephan-epique', 'stephan-legendaire', 'stephan-rare', 'virgil-champion', 'virgil-commune', 'virgil-epique', 'virgil-legendaire', 'virgil-rare', 'johnny-champion', 'johnny-commune', 'johnny-epique', 'johnny-legendaire', 'johnny-rare', 'marwan-champion', 'pedro-champion', 'pedro-commune', 'pedro-epique', 'pedro-legendaire', 'pedro-rare', 'stephan-champion', 'stickiflo-champion', 'stickiflo-commune', 'stickiflo-epique', 'stickiflo-legendaire', 'stickiflo-rare', 'axel-champion', 'axel-commune', 'axel-epique', 'axel-legendaire', 'axel-rare', 'marwan-commune', 'marwan-epique', 'marwan-legendaire', 'marwan-rare', 'teamwarrior-champion', 'teamwarrior-commune', 'teamwarrior-epique', 'teamwarrior-legendaire', 'teamwarrior-rare'];
// Cadres peints déjà dans public/ui/beach/cadre-<rarete>.webp ; les autres : cadre dessiné en code. Badge peint :
// public/ui/beach/badge-beach.webp (BADGE_BEACH_PEINT), sinon le logo WBC.
export const CADRES_BEACH_PEINTS: NiveauCarte[] = ['commune', 'rare', 'epique', 'legendaire', 'champion'];
export const BADGE_BEACH_PEINT = true;
// Sachets peints des 3 boosters Beach (Corentin, 08/12/2026 : un par booster, à générer avec ChatGPT) :
// public/ui/boosters/beach-<type>.webp pour chaque type listé ici ; sinon le sachet ordinaire du même type.
export const SACHETS_BEACH_PEINTS: ('classique' | 'rare' | 'epique')[] = ['classique', 'rare', 'epique']; // peints le 08/12/2026
export const CARTES_BEACH: DefLutteur[] = SERIE_BEACH.flatMap((e) => {
  const cl = e.classique ? SERIE_CLASSIQUE.find((x) => x.id === e.classique)! : null;
  const noel = e.noel ? SERIE_NOEL.find((x) => x.id === e.noel)! : null;
  const nom = cl ? (cl.noel ? SERIE_NOEL.find((x) => x.id === cl.noel)!.createur : cl.nom!) : noel ? noel.createur : e.nomAffiche!;
  const origine = cl ? mentionClassique(cl) : noel ? mentionCarte(noel.mention ?? 'Lutteur', noel.pays) : e.mention!;
  return RARETES_BEACH.map((r): DefLutteur => {
    const m = [...CHAMPIONS, ...LUTTEURS].find((x) => x.id === e.modeles[r])!;
    return { ...m, ...propre(m.id), id: idBeach(e.nom, r), nom, origine, rarete: r, depart: false, rareteFixe: true, style: cl?.style ?? m.style };
  });
});
// Série « NY » (Corentin, 11/12/2026) : les cinq champions de quartier de New York, deux cartes chacun. L'Épique se
// gagne dans son arène (première victoire), la Légendaire à son étage de la grande montée. Chiffres et actions : ceux
// d'un vrai lutteur de cette rareté (REGLES.tour.arenes.champions : `epique`, `legendaire`). Pas de bonus de chiffres.
export const RARETES_NY: NiveauCarte[] = ['epique', 'legendaire'];
export const idNY = (champion: string, r: NiveauCarte) => `ny-${champion}-${r}`;
export const CARTES_NY: DefLutteur[] = REGLES.tour.arenes.champions.flatMap((c) => RARETES_NY.map((r): DefLutteur => {
  const m = LUTTEURS.find((x) => x.id === (r === 'epique' ? c.epique : c.legendaire))!;
  return { ...m, ...propre(m.id), id: idNY(c.id, r), nom: c.nom, origine: `Champion de ${c.quartier}`, nation: 'usa', rarete: r, depart: false, rareteFixe: true, style: c.styleCarte };
}));
// Événement de janvier (jours de Paris). Début le 1er janvier 2027 ; PAS de date de fin fixe : l'administrateur
// termine l'événement depuis le tableau de bord (Firestore reglages/beach, src/page/beach-en-ligne.ts). Avant le
// début : seulement l'administrateur voit la série (aperçu). Les cartes gagnées restent ensuite.
export type QueteBeach = 'victoires' | 'enLigne' | 'victoiresEnLigne' | 'tombes' | 'boosters' | 'fusions' | 'carteBeach';
export const EVENEMENT_BEACH = {
  debut: '2027-01-01',
  // 1) Boosters ordinaires : une chance par booster qu'une carte soit remplacée par une carte Beach (rareté tirée avec ces
  // poids ; jamais de Champion), en priorité une que le joueur n'a pas ; elle s'ouvre en dernier.
  dansBoosters: {
    chances: { classique: 0.25, rare: 0.5, epique: 0.75 }, // Corentin, 07/12/2026
    poids: {
      classique: { commune: 60, rare: 30, epique: 9, legendaire: 1, champion: 0 },
      rare: { commune: 40, rare: 40, epique: 16, legendaire: 4, champion: 0 },
      epique: { commune: 10, rare: 35, epique: 40, legendaire: 15, champion: 0 },
    } as Record<'classique' | 'rare' | 'epique', Record<NiveauCarte, number>>,
  },
  // 2) Quêtes : visibles à partir de leur jour (`des`), chacune réussie une fois : une carte Beach de cette rareté au
  // hasard (en priorité une que le joueur n'a pas).
  quetes: [
    { id: 'beach-q1', des: '2027-01-01', titre: 'Gagne 3 combats', type: 'victoires', but: 3, rarete: 'commune' },
    { id: 'beach-q2', des: '2027-01-01', titre: 'Ouvre 3 boosters', type: 'boosters', but: 3, rarete: 'commune' },
    { id: 'beach-q3', des: '2027-01-01', titre: 'Joue 2 combats en ligne', type: 'enLigne', but: 2, rarete: 'rare' },
    { id: 'beach-q4', des: '2027-01-08', titre: 'Gagne 6 combats', type: 'victoires', but: 6, rarete: 'rare' },
    { id: 'beach-q5', des: '2027-01-08', titre: 'Gagne 3 combats avec une carte Beach', type: 'carteBeach', but: 3, rarete: 'rare' },
    { id: 'beach-q6', des: '2027-01-08', titre: 'Gagne 2 combats par tombé', type: 'tombes', but: 2, rarete: 'epique' },
    { id: 'beach-q7', des: '2027-01-15', titre: 'Gagne 4 combats en ligne', type: 'victoiresEnLigne', but: 4, rarete: 'epique' },
    { id: 'beach-q8', des: '2027-01-15', titre: 'Fais 2 fusions', type: 'fusions', but: 2, rarete: 'epique' },
    { id: 'beach-q9', des: '2027-01-15', titre: 'Gagne 6 combats avec une carte Beach', type: 'carteBeach', but: 6, rarete: 'legendaire' },
    { id: 'beach-q10', des: '2027-01-22', titre: 'Ouvre 10 boosters', type: 'boosters', but: 10, rarete: 'epique' },
    { id: 'beach-q11', des: '2027-01-22', titre: 'Gagne 15 combats', type: 'victoires', but: 15, rarete: 'legendaire' },
    { id: 'beach-q12', des: '2027-01-22', titre: 'Gagne 10 combats avec une carte Beach', type: 'carteBeach', but: 10, rarete: 'champion' },
  ] as { id: string; des: string; titre: string; type: QueteBeach; but: number; rarete: NiveauCarte }[],
  // 3) Trois boosters Beach à la boutique (pièces, Corentin 07/12/2026) : des cartes Beach (rareté tirée avec ces poids,
  // en priorité une carte manquante ; Beach épique : au moins une Épique ou mieux) et des bonus, chacun un objet de
  // lutteur classique (niveau II avec la chance `objetNiveauII`) ou un buff (taille tirée avec `buffs`).
  boosters: {
    classique: { prix: 80, cartes: 1, bonus: 2, garantieEpique: 0, objetNiveauII: 0, poids: { commune: 55, rare: 30, epique: 12, legendaire: 3, champion: 0 } },
    rare: { prix: 200, cartes: 3, bonus: 4, garantieEpique: 0, objetNiveauII: 0.25, poids: { commune: 36, rare: 35, epique: 18, legendaire: 6, champion: 5 } },
    epique: { prix: 400, cartes: 5, bonus: 6, garantieEpique: 1, objetNiveauII: 0.5, poids: { commune: 25, rare: 30, epique: 25, legendaire: 12, champion: 8 } },
  } as Record<'classique' | 'rare' | 'epique', { prix: number; cartes: number; bonus: number; garantieEpique: number; objetNiveauII: number; poids: Record<NiveauCarte, number> }>,
  chanceBuff: 0.4, // part des bonus qui sont des buffs (le reste : des objets de lutteur)
  buffs: { 1: 75, 2: 22, 5: 3 } as Record<1 | 2 | 5, number>, // poids des tailles de buff (+1 %, +2 %, +5 %)
};

export function trouverLutteur(id: string): DefLutteur {
  if (id === ID_RIVAL) return COCOACH_RIVAL;
  const lutteur = id === ID_LUTTEUR_TEST ? LUTTEUR_TEST : LUTTEURS.find((l) => l.id === id) ?? CHAMPIONS.find((l) => l.id === id) ?? CARTES_NY.find((l) => l.id === id) ?? CARTES_NOEL.find((l) => l.id === id) ?? CARTES_CLASSIQUE.find((l) => l.id === id) ?? CARTES_GRAND_CHAMPION.find((l) => l.id === id) ?? CARTES_MARQUES.find((l) => l.id === id) ?? CARTES_BEACH.find((l) => l.id === id) ?? CARTES_SPECIALES.find((l) => l.id === id);
  if (!lutteur) throw new Error(`Lutteur inconnu : ${id}`);
  return lutteur;
}

// Défi du jour (0.96.0, plan validé par Corentin le 05/12/2026) : un défi par jour (jours de Paris). Une
// carte prêtée (le joueur n'a pas besoin de l'avoir), un adversaire, le niveau de l'ordinateur et une
// condition de victoire. Un jour sur deux, un défi de la liste de Claude (DEFIS_JOUR, vérifiés par
// simulation : scripts/defis-du-jour.ts) ; les autres jours, un défi fabriqué par le jeu. Liste épuisée :
// les défis de Claude reviennent plus durs (« Défi du jour – Spécial »), en alternance avec ceux du jeu.
// Récompense : moins d'essais = plus de récompense ; le premier essai ne compte pas (paliers par essai :
// 1er et 2e essai 100 %, puis 75 %, 50 %, 25 %). Semaine : médailles et pièces ; week-end : un booster
// (épique à 100 %, rare à 75 %, classique sinon) ; pendant l'événement de Noël, des jetons en plus.
export type ConditionDefi = { type: 'victoire' } | { type: 'tombe' } | { type: 'ecart'; points: number } | { type: 'sansPeriodePerdue' };
export interface DefDefiJour { id: string; titre: string; carte: string; adversaire: string; niveau: 'normal' | 'fort'; condition: ConditionDefi }
export const DEFI_JOUR = {
  debut: '2026-12-05', // premier jour (défi de Claude n° 1)
  paliersEssais: [1, 1, 0.75, 0.5, 0.25], // part de la récompense selon l'essai réussi (au-delà : le dernier)
  semaine: { medailles: 6, pieces: 120 },
  weekEnd: { booster100: 'epique', booster75: 'rare', boosterSinon: 'classique' } as const,
  jetonsEvenement: 80,
};
// Liste de Claude (05/12/2026) : 30 défis vérifiés en combat complet (taux de réussite d'un bon joueur en
// commentaire, entre 25 et 65 %). Liste épuisée le 2027-02-03 : JARVIS le signale dans le tableau de bord.
export const DEFIS_JOUR: DefDefiJour[] = [
  { id: 'c01', titre: "Échauffement : Mert Yalderen (rare) contre Cameron Ashfield (rare)", carte: 'turquie-5', adversaire: 'usa-4', niveau: 'normal', condition: { type: 'sansPeriodePerdue' } }, // 41 %
  { id: 'c02', titre: "Premier test : Mert Yalderen (rare) contre Javokhir Rashidov (épique)", carte: 'turquie-5', adversaire: 'ouzbekistan-1', niveau: 'normal', condition: { type: 'sansPeriodePerdue' } }, // 44 %
  { id: 'c03', titre: "Garde haute : Cameron Ashfield (rare) contre Sergei Volkov (épique)", carte: 'usa-4', adversaire: 'russie-5', niveau: 'normal', condition: { type: 'sansPeriodePerdue' } }, // 49 %
  { id: 'c04', titre: "Sans trembler : Kubat Arkenov (commune) contre Ren Kazemori (rare)", carte: 'kirghizistan-3', adversaire: 'japon-4', niveau: 'fort', condition: { type: 'victoire' } }, // 47 %
  { id: 'c05', titre: "Le tacticien : Riku Moriyama (commune) contre Adrian Valdoren (épique)", carte: 'japon-7', adversaire: 'europe-4', niveau: 'normal', condition: { type: 'sansPeriodePerdue' } }, // 50 %
  { id: 'c06', titre: "Rester froid : Emin Zardanel (épique) contre Lasha Bakurveli (commune)", carte: 'azerbaidjan-10', adversaire: 'georgie-4', niveau: 'normal', condition: { type: 'ecart', points: 4 } }, // 43 %
  { id: 'c07', titre: "Patience : Azamat Kervan (commune) contre Caleb Ashford (rare)", carte: 'kirghizistan-10', adversaire: 'usa-5', niveau: 'normal', condition: { type: 'ecart', points: 4 } }, // 36 %
  { id: 'c08', titre: "Contrôle total : Erlan Toktosunov (épique) contre Viktor Arden (commune)", carte: 'kirghizistan-5', adversaire: 'europe-10', niveau: 'fort', condition: { type: 'tombe' } }, // 49 %
  { id: 'c09', titre: "Face au mur : Alikhan Tursanek (rare) contre Dmitri Karsenov (rare)", carte: 'kazakhstan-6', adversaire: 'russie-4', niveau: 'fort', condition: { type: 'sansPeriodePerdue' } }, // 27 %
  { id: 'c10', titre: "La bonne lecture : Issa Dambaré (rare) contre Ozan Karaberen (légendaire)", carte: 'afrique-defenseur', adversaire: 'turquie-1', niveau: 'fort', condition: { type: 'victoire' } }, // 37 %
  { id: 'c11', titre: "Vision de jeu : Burak Demirven (épique) contre Kubat Arkenov (commune)", carte: 'turquie-4', adversaire: 'kirghizistan-3', niveau: 'fort', condition: { type: 'ecart', points: 4 } }, // 26 %
  { id: 'c12', titre: "Sang-froid : Selim Karaveren (commune) contre Ulugbek Ravzani (commune)", carte: 'turquie-8', adversaire: 'ouzbekistan-8', niveau: 'fort', condition: { type: 'sansPeriodePerdue' } }, // 37 %
  { id: 'c13', titre: "Le pressing : Erik Nordvahl (commune) contre Emre Yildizhan (épique)", carte: 'europe-9', adversaire: 'turquie-3', niveau: 'normal', condition: { type: 'sansPeriodePerdue' } }, // 39 %
  { id: 'c14', titre: "Coup de maître : Farid Zeyran (commune) contre Alexei Volzaren (commune)", carte: 'azerbaidjan-8', adversaire: 'russie', niveau: 'fort', condition: { type: 'victoire' } }, // 45 %
  { id: 'c15', titre: "Jamais lâcher : Haruto Mizunari (commune) contre Armand Valtoren (rare)", carte: 'japon', adversaire: 'europe-6', niveau: 'fort', condition: { type: 'ecart', points: 4 } }, // 37 %
  { id: 'c16', titre: "Le grand écart : Takeshi Kurogane (légendaire) contre Jaylen Brooks (rare)", carte: 'japon-5', adversaire: 'usa-9', niveau: 'fort', condition: { type: 'ecart', points: 4 } }, // 65 %
  { id: 'c17', titre: "Dernier souffle : Otabek Mirzanel (commune) contre Nurlan Bekzaren (épique)", carte: 'ouzbekistan-5', adversaire: 'kazakhstan-5', niveau: 'fort', condition: { type: 'victoire' } }, // 54 %
  { id: 'c18', titre: "Sur le fil : Pavel Zoravin (rare) contre Reza Kaviranel (commune)", carte: 'russie-contre', adversaire: 'iran-6', niveau: 'normal', condition: { type: 'ecart', points: 4 } }, // 38 %
  { id: 'c19', titre: "David contre Goliath : Dmitri Karsenov (rare) contre Levan Kvaratskhelia (légendaire)", carte: 'russie-4', adversaire: 'georgie-2', niveau: 'fort', condition: { type: 'victoire' } }, // 49 %
  { id: 'c20', titre: "Sans faute : Sora Takemori (commune) contre Timur Velkanov (commune)", carte: 'japon-10', adversaire: 'russie-7', niveau: 'normal', condition: { type: 'ecart', points: 4 } }, // 44 %
  { id: 'c21', titre: "La remontada : Emre Yildizhan (épique) contre Murad Zervanel (rare)", carte: 'turquie-3', adversaire: 'azerbaidjan-9', niveau: 'normal', condition: { type: 'ecart', points: 4 } }, // 68 %
  { id: 'c22', titre: "Le mur : Ousmane Tiraré (rare) contre Javokhir Rashidov (épique)", carte: 'afrique-9', adversaire: 'ouzbekistan-1', niveau: 'normal', condition: { type: 'sansPeriodePerdue' } }, // 45 %
  { id: 'c23', titre: "Feu sacré : Kenzo Takemori (épique) contre Arash Zandivar (commune)", carte: 'japon-8', adversaire: 'iran-3', niveau: 'normal', condition: { type: 'ecart', points: 6 } }, // 48 %
  { id: 'c24', titre: "Ordinateur fort : Dmitri Karsenov (rare) contre Giorgi Vardaneli (rare)", carte: 'russie-4', adversaire: 'georgie-6', niveau: 'normal', condition: { type: 'ecart', points: 6 } }, // 47 %
  { id: 'c25', titre: "Domination : Mason Blackridge (épique) contre Elvin Narzade (légendaire)", carte: 'usa-6', adversaire: 'azerbaidjan-1', niveau: 'normal', condition: { type: 'ecart', points: 4 } }, // 52 %
  { id: 'c26', titre: "Démonstration : Dmitri Karsenov (rare) contre Sardor Mirzavel (commune)", carte: 'russie-4', adversaire: 'ouzbekistan-4', niveau: 'fort', condition: { type: 'victoire' } }, // 46 %
  { id: 'c27', titre: "Le chrono : Pavel Zoravin (rare) contre Aibek Saryven (commune)", carte: 'russie-contre', adversaire: 'kirghizistan-7', niveau: 'normal', condition: { type: 'ecart', points: 6 } }, // 45 %
  { id: 'c28', titre: "Le piège : Timur Velkanov (commune) contre Alexei Voranek (commune)", carte: 'russie-7', adversaire: 'russie-10', niveau: 'normal', condition: { type: 'ecart', points: 6 } }, // 42 %
  { id: 'c29', titre: "Le sommet : Erik Nordvahl (commune) contre Sergei Volkov (épique)", carte: 'europe-9', adversaire: 'russie-5', niveau: 'normal', condition: { type: 'tombe' } }, // 49 %
  { id: 'c30', titre: "Le boss final : Kamran Vezari (commune) contre Erik Nordvahl (commune)", carte: 'azerbaidjan-2', adversaire: 'europe-9', niveau: 'fort', condition: { type: 'ecart', points: 6 } }, // 43 %
];

// ---------- Réactions (0.97.0, plan validé par Corentin le 05/12/2026) ----------
// Un visage (Darius, Cocoach, JARVIS) et une phrase, envoyés en combat (contre l'ordinateur ou en ligne) et dans les
// chats (général, pôle, amis). Dans un chat, une réaction disparaît au bout d'une heure. 8 offertes dès le départ,
// les autres se gagnent (niveau de compte ou badge du profil).
export type GainReaction = { niveau: number } | { badge: string };
export interface DefReaction { id: string; qui: 'darius' | 'cocoach' | 'jarvis'; visage: string; phrase: string; gain?: GainReaction }
export const REACTIONS = {
  dureeChatMs: 3_600_000, // une réaction de chat disparaît après 1 h
  dureeBulleMs: 3000, // la bulle reste 3 s à l'écran pendant un combat
  delaiCombatMs: 3000, // une réaction toutes les 3 s au plus en combat
  ordiRepondProba: 0.5, // l'ordinateur répond à une réaction une fois sur deux
  ordiRepondDelaiMs: 1500,
  liste: [
    // Offertes dès le départ
    { id: 'darius-bravo', qui: 'darius', visage: 'personnages/darius/expressions/content.webp', phrase: 'Bien joué !' },
    { id: 'darius-attention', qui: 'darius', visage: 'personnages/darius/expressions/mefiant.webp', phrase: 'Attention à toi…' },
    { id: 'darius-plan', qui: 'darius', visage: 'personnages/darius/expressions/malin.webp', phrase: 'J\'ai un plan.' },
    { id: 'cocoach-allez', qui: 'cocoach', visage: 'cocoach/expressions/vainqueur.webp', phrase: 'On lâche rien !' },
    { id: 'cocoach-oups', qui: 'cocoach', visage: 'cocoach/expressions/vaincu.webp', phrase: 'Oups…' },
    { id: 'cocoach-gg', qui: 'cocoach', visage: 'cocoach/expressions/content.webp', phrase: 'Beau combat !' },
    { id: 'jarvis-rire', qui: 'jarvis', visage: 'personnages/jarvis/visage-rire.webp', phrase: 'Ha ha !' },
    { id: 'jarvis-wow', qui: 'jarvis', visage: 'personnages/jarvis/visage-etonne.webp', phrase: 'Impressionnant !' },
    // À gagner
    { id: 'darius-facile', qui: 'darius', visage: 'personnages/darius/expressions/arrogant.webp', phrase: 'Trop facile.', gain: { niveau: 5 } },
    { id: 'cocoach-tout', qui: 'cocoach', visage: 'cocoach/expressions/arrogant.webp', phrase: 'C\'est tout ?', gain: { niveau: 10 } },
    { id: 'jarvis-calcul', qui: 'jarvis', visage: 'personnages/jarvis/visage-malin.webp', phrase: 'Calcul terminé.', gain: { niveau: 15 } },
    { id: 'darius-respect', qui: 'darius', visage: 'personnages/darius/expressions/vaincu.webp', phrase: 'Respect.', gain: { niveau: 20 } },
    { id: 'darius-champion', qui: 'darius', visage: 'personnages/darius/expressions/vainqueur.webp', phrase: 'Champion !', gain: { badge: 'cent_victoires' } },
    { id: 'cocoach-vois', qui: 'cocoach', visage: 'cocoach/expressions/mefiant.webp', phrase: 'Je te vois venir…', gain: { badge: 'roi_du_tombe' } },
    { id: 'jarvis-fier', qui: 'jarvis', visage: 'personnages/jarvis/visage-fier.webp', phrase: 'Analyse : excellent.', gain: { badge: 'defi_du_jour' } },
    { id: 'jarvis-hmm', qui: 'jarvis', visage: 'personnages/jarvis/visage-reflechit.webp', phrase: 'Hmm… intéressant.', gain: { badge: 'fidele' } },
  ] as DefReaction[],
};

// Bêta 2.0 du monde ouvert (Corentin, 10/12/2026), pour tous les joueurs, vers la démo (…/beta/) :
// - carteAccueil : au centre de l'accueil, l'illustration de la bêta remplace la carte (Mon lutteur / carte vedette) ;
// - banniereAccueil : la bannière « Nouveau · Bêta 2.0 » (essayée puis retirée le même jour, Corentin : « pas fan »).
// Lancement de la bêta 2.0 (Corentin, 13/12/2026) : le message montré une fois à un joueur existant, à son retour.
export const ANNONCE_BETA2 = {
  titre: 'Bêta 2.0',
  texte: 'La bêta 2.0 est officiellement lancée, en phase de test ! L’aventure de Saint-Barth, sur le point d’être aboutie, t’attend : tout commence au Hall avec Darius. Ta collection de cartes est gardée.',
  bouton: 'C’est parti !',
};
export const BETA_MONDE_OUVERT = { carteAccueil: false, banniereAccueil: false }; // bêta 2.0 lancée pour tous (13/12/2026) : plus de lien vers la bêta à part
