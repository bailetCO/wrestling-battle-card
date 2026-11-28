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
