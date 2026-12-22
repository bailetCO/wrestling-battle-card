// WBC-05 (Corentin, 22/12/2026) : l'écran « Le tapis se déroule… » n'est jamais sans sortie.
// - Au bout de `sortieS` secondes encore en chargement, « Retour » apparaît sous le texte ; le chargement continue derrière.
// - Si la 3D ne démarre pas (WebGL refusé, module ou scène en erreur), le texte laisse la place à un message clair,
//   avec « Réessayer » et « Retour ».
// L'écran est celui du tapis (gabarit.ts, `#charge`) : il garde le style du Tapis Libre (guide de style, § 5 et § 9).
import { REGLES } from '../../moteur/config';

/** D'où vient l'échec : la 3D du téléphone, ou le fichier du tapis qui n'arrive pas (réseau). */
export type CauseEchec = '3d' | 'reseau';

export interface GardeChargement {
  /** La 3D n'a pas démarré : le message, « Réessayer » et « Retour ». */
  echec: (erreur?: unknown, cause?: CauseEchec) => void;
  /** Le tapis se ferme (ou se rouvre) : le minuteur s'arrête, les boutons ne font plus rien. */
  arreter: () => void;
}

/**
 * Surveille l'écran de chargement de `page` (le `main.tl` de gabarit.ts). `retour` : quitter (le menu, le stand, la salle) ;
 * `reessayer` : rouvrir le tapis. `sortieMs` : pour les essais (sinon celui de la configuration).
 */
export function garderChargement(page: HTMLElement, o: { retour: () => void; reessayer: () => void },
  sortieMs = REGLES.combat3d.tapisLibre.chargement.sortieS * 1000): GardeChargement {
  const C = REGLES.combat3d.tapisLibre.chargement.echec;
  const el = (n: string) => page.querySelector<HTMLElement>(`#${n}`)!;
  const boutons = el('charge-boutons'), bRetour = el('charge-retour'), bReessayer = el('charge-reessayer');
  let fini = false;
  const minuteur = setTimeout(() => { if (!fini && page.dataset.etape === 'charge') boutons.hidden = false; }, sortieMs);
  const arreter = () => { fini = true; clearTimeout(minuteur); };
  const quand = (b: HTMLElement, faire: () => void) => b.addEventListener('click', () => { if (fini) return; arreter(); faire(); });
  quand(bRetour, o.retour);
  quand(bReessayer, o.reessayer);
  return {
    echec: (erreur, cause = '3d') => {
      if (fini) return;
      clearTimeout(minuteur);
      if (erreur !== undefined) console.error('[tapis] la 3D ne démarre pas', erreur);
      page.dataset.etape = 'charge'; page.dataset.echec = cause;
      el('charge-texte').hidden = true;
      const titre = el('charge-titre'), texte = el('charge-echec');
      titre.textContent = C.titre; titre.hidden = false;
      texte.textContent = cause === 'reseau' ? C.texteReseau : C.texte; texte.hidden = false;
      bReessayer.hidden = false; boutons.hidden = false;
    },
    arreter,
  };
}
