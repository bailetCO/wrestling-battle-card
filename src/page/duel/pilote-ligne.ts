// Le pilote du duel en ligne : l'écran (ecran-duel.ts) parle à l'hôte ou à l'invité du dialogue (src/moteur/duel-ligne.ts). Le
// dialogue avance à part, à chaque image (la salle : src/page/ecrans/duel-eclair.ts), même entre deux duels.
import type { EtatDuel } from '../../moteur/duel-eclair';
import type { GesteDuel, HoteDuel, InviteDuel } from '../../moteur/duel-ligne';
import type { PiloteDuel } from './ecran-duel';

const maintenant = () => performance.now() / 1000;
/** `gestes` : la file des gestes de l'hôte, jouée par la salle à la prochaine image. */
export function piloteLigne(hote: HoteDuel | null, invite: InviteDuel | null, gestes: GesteDuel[]): PiloteDuel {
  return {
    enLigne: true,
    etat: (): EtatDuel => (hote ? hote.vu() : invite!.vu(maintenant()))!,
    avancer: () => { /* le dialogue avance à chaque image, dans la salle */ },
    geste: (g) => { if (hote) gestes.push(g); else invite!.jouer(g, maintenant()); },
    faits: () => (hote ? hote.faits() : invite!.faits()),
    sceneFinie: () => { if (hote) hote.sceneFinie(); else invite!.sceneFinie(maintenant()); },
  };
}
