// Illustrations manga des créateurs de contenu (28/11/2026), écrites à la main (pas par le studio).
// Fichiers dans public/createurs/<code en minuscules>/ : champion.webp (carte verticale 1024×1536 en pleine carte,
// 05/12/2026), presentation-mini.webp (600×400, cadres carrés : le haut du corps)
// et visage.webp (200×200, portraits ronds). Le cadrage choisit la partie montrée sur la carte.
// La clé est l'identifiant de la carte : createur-<code en minuscules>.
// Pour ajouter un créateur : déposer ses 3 images, puis ajouter une ligne ci-dessous.
import type { IllustrationsStudio } from './illustrations-studio';

const createur = (code: string, cadrage: string, cadrageVignette: string): IllustrationsStudio =>
  ({ dossier: `createurs/${code}/`, niveaux: ['champion'], cadrage, cadrageVignette });

export const ILLUSTRATIONS_CREATEURS: Record<string, IllustrationsStudio> = {
  'createur-tengiz': createur('tengiz', '50% 30%', '50% 0%'),
  'createur-resul': createur('resul', '50% 30%', '55% 0%'),
  'createur-christophe': createur('christophe', '50% 30%', '50% 0%'),
  'createur-quentin': createur('quentin', '50% 30%', '50% 0%'),
  'createur-malik': createur('malik', '50% 30%', '50% 0%'), // image verticale (05/12/2026)
  'createur-cocoach': createur('cocoach', '50% 2%', '50% 0%'), // images verticales (28/11/2026)
  'createur-teamwarrior': createur('teamwarrior', '50% 30%', '50% 10%'), // club CLOD 974 (02/12/2026)
  'createur-coachdavilutte': createur('coachdavilutte', '50% 30%', '40% 10%'), // Coach David, coach renommé (02/12/2026)
  'createur-marwan': createur('marwan', '50% 25%', '35% 15%'), // fondateur Nemea, maillot Nemea (06/12/2026)
  'createur-johnny': createur('johnny', '50% 25%', '50% 15%'), // fondateur Nemea, maillot Nemea (06/12/2026)
  // Nouveaux créateurs (06/12/2026, accord de chacun pour son image) : 4 coachs et 2 champions de MMA.
  'createur-tony': createur('tony', '50% 25%', '45% 10%'), // Sensei Tony, coach de jiu-jitsu brésilien, kimono noir au dragon
  'createur-micka': createur('micka', '50% 25%', '50% 10%'), // coach de sambo, projection
  'createur-eric': createur('eric', '50% 25%', '50% 15%'), // coach de grappling, bras croisés
  'createur-aldric': createur('aldric', '50% 25%', '50% 20%'), // coach de boxe et MMA, pattes d'ours
  'createur-virgil': createur('virgil', '50% 25%', '50% 20%'), // Virgil Augen, champion de MMA
  'createur-axel': createur('axel', '50% 25%', '50% 20%'), // Axel Sola, champion de MMA
  'createur-manon': createur('manon', '50% 25%', '50% 20%'), // Manon Fiorot, championne de MMA (07/12/2026)
  'createur-pedro': createur('pedro', '50% 25%', '50% 15%'), // Pedro, coach de jiu-jitsu brésilien (07/12/2026)
  // Édition Grand Champion (07/12/2026) : createurs/<code>/grand-champion/ (carte 1024 × 1536, présentation, visage).
  'grand-champion-virgil': createur('virgil/grand-champion', '50% 25%', '45% 15%'),
  'grand-champion-axel': createur('axel/grand-champion', '50% 25%', '45% 15%'),
  'grand-champion-manon': createur('manon/grand-champion', '50% 25%', '45% 15%'),
  // Série Noël (02/12/2026) : illustrations verticales pleine carte (800 × 1120) dans createurs/<code>/noel/.
  'noel-cocoach': createur('cocoach/noel', '50% 20%', '50% 0%'),
  'noel-quentin': createur('quentin/noel', '50% 20%', '50% 0%'),
  'noel-malik': createur('malik/noel', '50% 20%', '50% 0%'),
  'noel-resul': createur('resul/noel', '50% 15%', '50% 0%'),
  'noel-tengiz': createur('tengiz/noel', '50% 15%', '50% 0%'),
  'noel-christophe': createur('christophe/noel', '50% 20%', '50% 0%'),
  // Nouveaux créateurs de la série Noël (Légendaire puis Champion du Monde) : legendaire.webp et champion.webp.
  'noel-coachdavilutte': { ...createur('coachdavilutte/noel', '50% 25%', '35% 30%'), niveaux: ['legendaire', 'champion'] }, // maillot rouge, 8 décembre
  'noel-teamwarrior': { ...createur('teamwarrior/noel', '50% 30%', '50% 10%'), niveaux: ['legendaire', 'champion'] }, // maillot rouge, 8 décembre
  'noel-sofiane': { ...createur('sofiane/noel', '50% 20%', '50% 0%'), niveaux: ['legendaire', 'champion'] }, // maillot rouge, 8 décembre
  'noel-jo': { ...createur('jo/noel', '50% 20%', '50% 0%'), niveaux: ['legendaire', 'champion'] }, // lutteuse, maillot rouge, 8 décembre (03/12/2026)
  'noel-rifat': { ...createur('rifat/noel', '50% 20%', '50% 0%'), niveaux: ['legendaire', 'champion'] }, // lutteur, maillot rouge, 8 décembre (03/12/2026)
  'noel-ameline': { ...createur('ameline/noel', '50% 20%', '50% 0%'), niveaux: ['legendaire', 'champion'] }, // lutteuse, maillot rouge, 8 décembre (03/12/2026)
  'noel-stickiflo': { ...createur('stickiflo/noel', '50% 25%', '50% 10%'), niveaux: ['legendaire', 'champion'] }, // maillot de Noël, 22 décembre
  'noel-johnny': { ...createur('johnny/noel', '50% 20%', '50% 15%'), niveaux: ['legendaire', 'champion'] }, // fondateur Nemea, maillot WBC, 15 décembre (06/12/2026)
  'noel-marwan': { ...createur('marwan/noel', '50% 20%', '35% 15%'), niveaux: ['legendaire', 'champion'] }, // fondateur Nemea, maillot WBC, 15 décembre (06/12/2026)
  'noel-yalouz': { ...createur('yalouz/noel', '50% 20%', '60% 15%'), niveaux: ['legendaire', 'champion'] }, // sponsor Yalouz, maillot WBC, 15 décembre (14/12/2026)
  'noel-yanis': { ...createur('yanis/noel', '50% 20%', '50% 15%'), niveaux: ['legendaire', 'champion'] }, // sponsor Yalouz, maillot WBC, 15 décembre (14/12/2026)
  'noel-cocoach-wbc': { ...createur('cocoach-wbc/noel', '50% 20%', '50% 0%'), niveaux: ['legendaire', 'champion'] }, // stand gourmand WBC Game, 15 décembre (06/12/2026)
  'noel-jo-nemea': { ...createur('jo-nemea/noel', '50% 20%', '50% 0%'), niveaux: ['legendaire', 'champion'] }, // TEAM NEMEA, Jo et Améline puis Johnny et Marwan, 15 décembre (06/12/2026)
  'noel-jo-prozis': { ...createur('jo-prozis/noel', '50% 20%', '50% 0%'), niveaux: ['legendaire', 'champion'] }, // JO & PROZIS, avec Améline ; cachée tant que l'accord de Prozis n'est pas confirmé (06/12/2026)
};

// Collection classique (03/12/2026, étape 2) : arène WBC, maillot WBC, nouvelles poses, images validées par
// Corentin dans createurs/<code>/classique/ (direction-artistique/classique/PROMPTS_CLASSIQUE.md). Clé : la carte
// classique (classique-<code>, SERIE_CLASSIQUE dans config.ts ; étape 3, cartes dans le jeu).
// 3 niveaux pour toutes (07/12/2026) : epique.webp, legendaire.webp, champion.webp.
const CLASSIQUES = ['cocoach', 'quentin', 'malik', 'resul', 'tengiz', 'christophe', 'sofiane', 'teamwarrior', 'coachdavilutte', 'jo', 'rifat', 'ameline',
  'tony', 'micka', 'eric', 'aldric', 'virgil', 'axel', 'stephan', 'manon', 'pedro'];
export const ILLUSTRATIONS_CLASSIQUE: Record<string, IllustrationsStudio> = Object.fromEntries(CLASSIQUES.map((n) =>
  [`classique-${n}`, { ...createur(`${n}/classique`, '50% 20%', '50% 0%'), niveaux: ['epique', 'legendaire', 'champion'] }]));

// Série de base au modèle classique (Corentin, 04/12/2026) : les 36 épiques et légendaires de la série de base reçoivent
// de nouvelles illustrations classiques (arène et maillot WBC), une scène différente par image
// (direction-artistique/classique/PROMPTS_BASE_CLASSIQUE.md). Clé : l'identifiant de la carte ; une carte absente
// garde ses images du studio. Fichiers dans lutteurs/<nation>/<id>/classique/ (cartes 800 × 1120).
const baseClassique = (nation: string, id: string, niveaux: IllustrationsStudio['niveaux'], cadrage = '50% 20%'): IllustrationsStudio =>
  ({ dossier: `lutteurs/${nation}/${id}/classique/`, niveaux, cadrage, cadrageVignette: '50% 0%' });
const EPIQUE: IllustrationsStudio['niveaux'] = ['epique', 'legendaire', 'champion'];
const LEGENDAIRE: IllustrationsStudio['niveaux'] = ['legendaire', 'champion'];
export const ILLUSTRATIONS_BASE_CLASSIQUE: Record<string, IllustrationsStudio> = {
  // Nation test USA (04/12/2026).
  'usa': baseClassique('usa', 'usa', LEGENDAIRE),
  'usa-7': baseClassique('usa', 'usa-7', EPIQUE),
  'usa-6': baseClassique('usa', 'usa-6', EPIQUE),
  // Russie (04/12/2026, présentation de Sergei ajoutée le 05/12/2026).
  'russie-pression': baseClassique('russie', 'russie-pression', LEGENDAIRE),
  'russie-5': baseClassique('russie', 'russie-5', EPIQUE),
  'russie-8': baseClassique('russie', 'russie-8', EPIQUE, '50% 72%'), // épique en poirier : la tête est en bas
  // Japon (04/12/2026).
  'japon-5': baseClassique('japon', 'japon-5', LEGENDAIRE),
  'japon-8': baseClassique('japon', 'japon-8', EPIQUE),
  'japon-contre': baseClassique('japon', 'japon-contre', EPIQUE),
  // Iran (04/12/2026).
  'iran-2': baseClassique('iran', 'iran-2', LEGENDAIRE),
  'iran-10': baseClassique('iran', 'iran-10', EPIQUE),
  'iran-1': baseClassique('iran', 'iran-1', EPIQUE),
  // Géorgie (04/12/2026).
  'georgie-2': baseClassique('georgie', 'georgie-2', LEGENDAIRE),
  'georgie-5': baseClassique('georgie', 'georgie-5', EPIQUE, '50% 4%'), // épique : le visage est tout en haut de l'image
  'georgie-1': baseClassique('georgie', 'georgie-1', EPIQUE),
  // Azerbaïdjan (04/12/2026).
  'azerbaidjan-1': baseClassique('azerbaidjan', 'azerbaidjan-1', LEGENDAIRE),
  'azerbaidjan-10': baseClassique('azerbaidjan', 'azerbaidjan-10', EPIQUE),
  'azerbaidjan-4': baseClassique('azerbaidjan', 'azerbaidjan-4', EPIQUE),
  // Turquie (04/12/2026).
  'turquie-1': baseClassique('turquie', 'turquie-1', LEGENDAIRE),
  'turquie-3': baseClassique('turquie', 'turquie-3', EPIQUE, '50% 4%'), // épique : le visage est tout en haut de l'image
  'turquie-4': baseClassique('turquie', 'turquie-4', EPIQUE),
  // Ouzbékistan (05/12/2026).
  'ouzbekistan-3': baseClassique('ouzbekistan', 'ouzbekistan-3', LEGENDAIRE),
  'ouzbekistan-6': baseClassique('ouzbekistan', 'ouzbekistan-6', EPIQUE),
  'ouzbekistan-1': baseClassique('ouzbekistan', 'ouzbekistan-1', EPIQUE),
  // Kazakhstan (05/12/2026).
  'kazakhstan-2': baseClassique('kazakhstan', 'kazakhstan-2', LEGENDAIRE),
  'kazakhstan-3': baseClassique('kazakhstan', 'kazakhstan-3', EPIQUE, '50% 4%'), // épique : le visage est tout en haut de l'image
  'kazakhstan-5': baseClassique('kazakhstan', 'kazakhstan-5', EPIQUE),
  // Kirghizistan (05-06/12/2026).
  'kirghizistan-1': baseClassique('kirghizistan', 'kirghizistan-1', LEGENDAIRE),
  'kirghizistan-8': baseClassique('kirghizistan', 'kirghizistan-8', EPIQUE),
  'kirghizistan-5': baseClassique('kirghizistan', 'kirghizistan-5', EPIQUE),
  // Afrique (06/12/2026, images générées par la session Chrome).
  'afrique-4': baseClassique('afrique', 'afrique-4', LEGENDAIRE),
  'afrique': baseClassique('afrique', 'afrique', EPIQUE),
  'afrique-explosif': baseClassique('afrique', 'afrique-explosif', EPIQUE),
  // Europe (06/12/2026, images générées par la session Chrome).
  'europe-technicien': baseClassique('europe', 'europe-technicien', LEGENDAIRE),
  'europe-puissant': baseClassique('europe', 'europe-puissant', EPIQUE),
  'europe-4': baseClassique('europe', 'europe-4', EPIQUE),
};

// Collection Marques & Sponsors (05/12/2026) : illustrations pleine carte (800 × 1200) dans marques/<marque>-<nom>/,
// une par rareté (epique : ouverture du stand, legendaire : temps calme, champion : la finale).
const marque = (dossier: string): IllustrationsStudio => ({ dossier: `marques/${dossier}/`, niveaux: ['epique', 'legendaire', 'champion'], cadrage: '50% 30%', cadrageVignette: '50% 0%' });
export const ILLUSTRATIONS_MARQUES: Record<string, IllustrationsStudio> = {
  'marque-nemea-darius': marque('nemea-darius'),
  'marque-nemea-cocoach': marque('nemea-cocoach'),
  // Fondateurs Nemea (06/12/2026, session de génération locale, lot nemea-fondateurs).
  'marque-nemea-marwan': marque('nemea-marwan'),
  'marque-nemea-johnny': marque('nemea-johnny'),
};
