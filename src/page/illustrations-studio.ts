// FICHIER GÉNÉRÉ par outils/importer_studio.py : ne pas modifier à la main.
// Réglages (cadrages, écarts de nom, personnages spéciaux) : direction-artistique/studio/reglages.json,
// puis relancer le script avec --ecrire.
import type { NiveauCarte } from '../moteur';

export interface IllustrationsStudio {
  dossier: string; // sous public/, sans la base du site
  niveaux: NiveauCarte[]; // une image grand format par niveau affiché
  cadrage: string; // carte ouverte (object-position CSS)
  cadrageVignette: string; // présentation dans les cadres carrés (mini-cartes, face-à-face)
}

// Lutteurs de collection. Fichiers : <niveau>.webp, presentation-mini.webp, visage.webp.
export const ILLUSTRATIONS_STUDIO: Record<string, IllustrationsStudio> = {
  'iran-1': { dossier: 'lutteurs/iran/iran-1/', niveaux: ['epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '53% 0%' },
  'iran-10': { dossier: 'lutteurs/iran/iran-10/', niveaux: ['epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '50% 0%' },
  'iran-2': { dossier: 'lutteurs/iran/iran-2/', niveaux: ['legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '50% 0%' },
  'iran-3': { dossier: 'lutteurs/iran/iran-3/', niveaux: ['commune', 'rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '50% 0%' },
  'iran-4': { dossier: 'lutteurs/iran/iran-4/', niveaux: ['commune', 'rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '56% 0%' },
  'iran-5': { dossier: 'lutteurs/iran/iran-5/', niveaux: ['rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '41% 0%' },
  'iran-6': { dossier: 'lutteurs/iran/iran-6/', niveaux: ['commune', 'rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '35% 0%' },
  'iran-7': { dossier: 'lutteurs/iran/iran-7/', niveaux: ['rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '50% 0%' },
  'iran-8': { dossier: 'lutteurs/iran/iran-8/', niveaux: ['rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '44% 0%' },
  'iran-9': { dossier: 'lutteurs/iran/iran-9/', niveaux: ['commune', 'rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '65% 0%' },
  'japon': { dossier: 'lutteurs/japon/japon/', niveaux: ['commune', 'rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '42% 0%' },
  'japon-10': { dossier: 'lutteurs/japon/japon-10/', niveaux: ['commune', 'rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '44% 0%' },
  'japon-4': { dossier: 'lutteurs/japon/japon-4/', niveaux: ['rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '56% 0%' },
  'japon-5': { dossier: 'lutteurs/japon/japon-5/', niveaux: ['legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '50% 0%' },
  'japon-6': { dossier: 'lutteurs/japon/japon-6/', niveaux: ['rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '44% 0%' },
  'japon-7': { dossier: 'lutteurs/japon/japon-7/', niveaux: ['commune', 'rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '56% 0%' },
  'japon-8': { dossier: 'lutteurs/japon/japon-8/', niveaux: ['epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '35% 0%' },
  'japon-9': { dossier: 'lutteurs/japon/japon-9/', niveaux: ['commune', 'rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '56% 0%' },
  'japon-contre': { dossier: 'lutteurs/japon/japon-contre/', niveaux: ['epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '50% 0%' },
  'japon-technicien': { dossier: 'lutteurs/japon/japon-technicien/', niveaux: ['rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '50% 0%' },
  'russie': { dossier: 'lutteurs/russie/russie/', niveaux: ['commune', 'rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '50% 0%' },
  'russie-10': { dossier: 'lutteurs/russie/russie-10/', niveaux: ['commune', 'rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '35% 0%' },
  'russie-4': { dossier: 'lutteurs/russie/russie-4/', niveaux: ['rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '44% 0%' },
  'russie-5': { dossier: 'lutteurs/russie/russie-5/', niveaux: ['epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '50% 0%' },
  'russie-6': { dossier: 'lutteurs/russie/russie-6/', niveaux: ['rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '50% 0%' },
  'russie-7': { dossier: 'lutteurs/russie/russie-7/', niveaux: ['commune', 'rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '35% 0%' },
  'russie-8': { dossier: 'lutteurs/russie/russie-8/', niveaux: ['epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '35% 0%' },
  'russie-9': { dossier: 'lutteurs/russie/russie-9/', niveaux: ['commune', 'rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '56% 0%' },
  'russie-contre': { dossier: 'lutteurs/russie/russie-contre/', niveaux: ['rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '50% 0%' },
  'russie-pression': { dossier: 'lutteurs/russie/russie-pression/', niveaux: ['legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '44% 0%' },
  'usa': { dossier: 'lutteurs/usa/usa/', niveaux: ['legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '29% 0%' },
  'usa-10': { dossier: 'lutteurs/usa/usa-10/', niveaux: ['commune', 'rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '41% 0%' },
  'usa-4': { dossier: 'lutteurs/usa/usa-4/', niveaux: ['rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '44% 0%' },
  'usa-5': { dossier: 'lutteurs/usa/usa-5/', niveaux: ['rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '47% 0%' },
  'usa-6': { dossier: 'lutteurs/usa/usa-6/', niveaux: ['epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '35% 0%' },
  'usa-7': { dossier: 'lutteurs/usa/usa-7/', niveaux: ['epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '50% 0%' },
  'usa-8': { dossier: 'lutteurs/usa/usa-8/', niveaux: ['commune', 'rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '50% 0%' },
  'usa-9': { dossier: 'lutteurs/usa/usa-9/', niveaux: ['rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '41% 0%' },
  'usa-defenseur': { dossier: 'lutteurs/usa/usa-defenseur/', niveaux: ['commune', 'rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '35% 0%' },
  'usa-explosif': { dossier: 'lutteurs/usa/usa-explosif/', niveaux: ['commune', 'rare', 'epique', 'legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '50% 0%' },
};

// Personnages spéciaux hors collection (personnages actifs) : carte verticale (aussi en pleine
// illustration), presentation-mini.webp, visage.webp et expressions/<humeur>.webp (dialogues).
export const PERSONNAGES_STUDIO: Record<string, IllustrationsStudio> = {
  'darius': { dossier: 'personnages/darius/', niveaux: ['champion'], cadrage: '50% 8%', cadrageVignette: '50% 0%' },
};
