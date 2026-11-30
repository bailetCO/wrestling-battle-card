// Illustrations manga des créateurs de contenu (28/11/2026), écrites à la main (pas par le studio).
// Fichiers dans public/createurs/<code en minuscules>/ : champion.webp (carte, 1152×768, ou verticale
// 1024×1536 comme Cocoach), presentation-mini.webp (600×400, cadres carrés : le haut du corps)
// et visage.webp (200×200, portraits ronds). Le cadrage choisit la partie montrée sur la carte.
// La clé est l'identifiant de la carte : createur-<code en minuscules>.
// Pour ajouter un créateur : déposer ses 3 images, puis ajouter une ligne ci-dessous.
import type { IllustrationsStudio } from './illustrations-studio';

const createur = (code: string, cadrage: string, cadrageVignette: string): IllustrationsStudio =>
  ({ dossier: `createurs/${code}/`, niveaux: ['champion'], cadrage, cadrageVignette });

export const ILLUSTRATIONS_CREATEURS: Record<string, IllustrationsStudio> = {
  'createur-tengiz': createur('tengiz', '50% 15%', '50% 0%'),
  'createur-resul': createur('resul', '50% 15%', '55% 0%'),
  'createur-christophe': createur('christophe', '50% 45%', '50% 0%'),
  'createur-quentin': createur('quentin', '50% 15%', '50% 0%'),
  'createur-malik': createur('malik', '50% 12%', '50% 0%'), // 30/11/2026
  'createur-cocoach': createur('cocoach', '50% 2%', '50% 0%'), // images verticales (28/11/2026)
};
