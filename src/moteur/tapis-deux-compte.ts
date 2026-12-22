// Le Tapis Libre à deux, en ligne : ce qu'un combat terminé fait compter (étape 3, Corentin, QCM du 19/12/2026 : « quêtes +
// récompenses »). Sans affichage ; l'écran (src/page/ecrans/tapis-libre-ligne.ts) applique le bilan. Chiffres et textes :
// REGLES.combat3d.tapisLibre.ligne.compte.
import { REGLES } from './config';

export type RaisonFinLigne = 'combat' | 'abandon' | 'coupure';

export interface FinTapisDeux {
  gagne: boolean;
  raison: RaisonFinLigne;
  dureeS: number; // temps de combat depuis le départ de cette partie
}

export interface BilanTapisDeux {
  recompense: boolean; // médailles + boosters d'une victoire en ligne
  quetes: boolean; // le combat compte pour les quêtes (du jour, événements, histoire)
  texte: string; // la phrase ajoutée à la carte de fin
}

/** Ce que compte la fin d'un combat à deux. Connexion perdue : rien. Abandon : seule la victoire compte, après un vrai combat. */
export function bilanTapisDeux(f: FinTapisDeux): BilanTapisDeux {
  const C = REGLES.combat3d.tapisLibre.ligne.compte;
  if (f.raison === 'coupure') return { recompense: false, quetes: false, texte: C.texteRien };
  if (f.raison === 'abandon') {
    const ok = f.gagne && f.dureeS >= C.abandonMinS;
    return { recompense: ok, quetes: false, texte: ok ? C.texteVictoire : f.gagne ? C.texteRien : '' };
  }
  return f.gagne ? { recompense: true, quetes: true, texte: C.texteVictoire } : { recompense: false, quetes: true, texte: C.texteDefaite };
}

/** La clé d'une partie, pour ne la compter qu'une fois (revanches comprises : chaque partie a son numéro). */
export const cleTapisDeux = (code: string, partie: number) => `tapis2-${code}-${partie}`;
