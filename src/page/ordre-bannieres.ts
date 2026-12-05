// Ordre des bannières d'événements de l'accueil (Corentin, 05/12/2026), sans affichage :
// 1. un cadeau ou une récompense à récupérer ; 2. un tournoi où le joueur n'est pas encore inscrit ;
// 3. les événements en cours (inscrit, combats à jouer, résultats à suivre) ; 4. ceux déjà récupérés ou finis.
// À état égal, l'ordre d'origine est gardé (cadeau, tournoi de Noël, D1 par équipe).

export type EtatBanniere = 'a-recuperer' | 'inscription' | 'en-cours' | 'recupere';

export const RANG_BANNIERE: Record<EtatBanniere, number> = { 'a-recuperer': 0, inscription: 1, 'en-cours': 2, recupere: 3 };

// Action attendue d'un tournoi (Noël ou D1) → état de sa bannière. `fini` : tournoi terminé.
export function etatTournoi(action: string | null | undefined, fini: boolean): EtatBanniere {
  if (action === 'recompense') return 'a-recuperer';
  if (action === 'inscription') return 'inscription';
  return fini && !action ? 'recupere' : 'en-cours';
}

export interface Banniere { html: string; etat: EtatBanniere }

// Les bannières non vides, triées (tri stable).
export function trierBannieres(liste: Banniere[]): Banniere[] {
  return liste.filter((b) => b.html).map((b, i) => ({ b, i }))
    .sort((x, y) => RANG_BANNIERE[x.b.etat] - RANG_BANNIERE[y.b.etat] || x.i - y.i).map((x) => x.b);
}
