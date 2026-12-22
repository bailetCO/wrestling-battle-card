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

// ---------- F3 bis (Corentin, QCM J7 à J9 du 22/12/2026 ; relecture du 22/12) : qui a fini comment ----------

/** Ce qu'un téléphone sait de la fin d'un combat à deux. `finPar` : le motif dit par l'hôte (src/moteur/tapis-libre-ligne.ts) ;
 *  `commencee` : la partie avait atteint le combat (pas seulement le compte à rebours) ; `hotePerdu` (invité) : plus aucune
 *  nouvelle de l'hôte ; `hoteCache` (invité) : l'hôte avait dit quitter l'appli ; `revenuTard` (invité) : ce téléphone est revenu
 *  sur l'appli après plus de `absenceS` en pleine partie. */
export interface VueFinLigne {
  hote: boolean; classe: boolean; commencee: boolean;
  finPar: 'combat' | 'quitte' | 'depart' | 'coupure' | 'parti' | null;
  vainqueurEstMoi: boolean; hotePerdu: boolean; hoteCache: boolean; revenuTard: boolean;
}
/** `parti` : c'est ce joueur qui a quitté l'appli trop longtemps (J8 : « combat interrompu » ; J9, en classé : abandon). */
export interface ResultatLigne { gagne: boolean; raison: RaisonFinLigne; parti?: boolean }

/**
 * Le résultat d'un combat à deux, vu de ce téléphone. Celui qui part plus de 10 s : en classé, un abandon (−7) ; entre amis, rien.
 * Celui qui reste : en classé, une victoire par abandon s'il sait que l'autre a quitté l'appli (signal, ou l'hôte revenu trop tard) ;
 * sinon une coupure (rien pour personne). Rien ne coûte de points avant le coup d'envoi (compte à rebours).
 */
export function resultatLigne(v: VueFinLigne): ResultatLigne {
  const interrompu: ResultatLigne = { gagne: false, raison: v.classe ? 'abandon' : 'coupure', parti: true };
  const departDeLAutre: ResultatLigne = { gagne: true, raison: v.classe ? 'abandon' : 'coupure' };
  const r: ResultatLigne = (() => {
    if (v.hote) {
      if (v.finPar === 'parti') return interrompu;
      if (v.finPar === 'depart') return departDeLAutre;
      if (v.finPar === 'coupure') return { gagne: true, raison: 'coupure' };
      return { gagne: v.vainqueurEstMoi, raison: v.finPar === 'quitte' ? 'abandon' : 'combat' };
    }
    if (v.hotePerdu) return v.revenuTard ? interrompu : v.classe && v.hoteCache ? departDeLAutre : { gagne: false, raison: 'coupure' };
    if (v.finPar === 'depart') return interrompu;
    if (v.finPar === 'coupure') return v.revenuTard ? interrompu : { gagne: false, raison: 'coupure' };
    if (v.finPar === 'parti') return departDeLAutre;
    return { gagne: v.vainqueurEstMoi, raison: v.finPar === 'quitte' ? 'abandon' : 'combat' };
  })();
  // Avant le coup d'envoi, partir ne coûte rien (comme quitter pendant le compte à rebours) et ne rapporte rien à l'autre
  // (WBC-05 : « Retour » pendant le chargement du tapis ; sinon l'un partirait et l'autre gagnerait sans avoir lutté).
  return !v.commencee && r.raison === 'abandon' ? { ...r, raison: 'coupure' } : r;
}
