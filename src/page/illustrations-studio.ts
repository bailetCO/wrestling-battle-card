// FICHIER GÉNÉRÉ par outils/importer_studio.py : ne pas modifier à la main.
// Pour régler un cadrage : changer « cadrage » ou « cadrage_vignette » dans
// direction-artistique/studio/registre-illustrations.json, puis relancer le script avec --remplacer.
import type { NiveauCarte } from '../moteur';

export interface IllustrationsStudio {
  dossier: string; // sous public/, sans la base du site
  niveaux: NiveauCarte[]; // une image grand format par niveau, dès la rareté de départ
  cadrage: string; // carte ouverte (object-position CSS)
  cadrageVignette: string; // présentation dans les cadres carrés et ronds
}

export const ILLUSTRATIONS_STUDIO: Record<string, IllustrationsStudio> = {
  'usa': { dossier: 'lutteurs/usa/usa/', niveaux: ['legendaire', 'champion'], cadrage: '50% 25%', cadrageVignette: '35% 0%' },
};
