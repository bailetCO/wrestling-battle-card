// La lutte de plage près du sable (Corentin, 17/12/2026, QCM) : Christophe (Île du Sable), le vieux pêcheur (port de Saint-Barth) et Enzo
// Varga (Île du Sable) proposent un duel éclair de plage : 3 points pour gagner, 45 secondes, sur le décor de plage. Sans gain pour
// l'instant (les récompenses viendront). Chiffres : REGLES.combat3d.duel.plageMonde ; l'écran : duel-monde.ts.
import { REGLES } from '../../moteur/config';
import { ATOUTS_MOYENS, type EtatDuel } from '../../moteur/duel-eclair';
import { LIEUX } from '../../monde/lieux';
import { ouvrirDuelMonde } from './duel-monde';

const P = REGLES.combat3d.duel.plageMonde;
/** Ce personnage propose-t-il la lutte de plage ? */
export const proposePlage = (id: string): boolean => id in P;
/** Son nom, tel que le monde l'écrit (« Christophe, le guide » → « Christophe »). */
const nomDe = (id: string): string => (Object.values(LIEUX).flatMap((l) => l.objets).find((b) => b.id === id)?.nom ?? 'Ton adversaire').split(',')[0];

/** « Lutte de plage » près d'un de ces personnages : le duel sur le sable. */
/** `niveau` : celui choisi à l'Entraînement (19/12/2026), pris tel quel ; sinon celui du personnage, ajusté à la prise en main. */
export function ouvrirDuelPlage(id: string, sortie?: () => void, niveau?: number, dureeS?: number) {
  const p = P[id];
  if (!p) return;
  const nom = nomDe(id);
  ouvrirDuelMonde({
    nom, modele: p.modele, decor: 'plage', lieu: p.lieu, reglements: ['plage'], retour: 'Retour', ...(sortie ? { sortie } : {}),
    ...(niveau !== undefined ? { niveauFixe: true } : {}), ...(dureeS ? { dureeS } : {}),
    prochain: () => ({ niveau: niveau ?? p.niveau, atouts: ATOUTS_MOYENS, style: p.style, texte: `Pour le plaisir : ${nom.replace(/^Le /, "le ")} lutte sur le sable.` }),
    fin: (gagne: boolean, _e: EtatDuel) => `${nom} : « ${gagne ? p.gagne : p.perdu} »`,
  });
}

// Essais automatiques de l'aperçu : ouvrir un duel de plage sans marcher jusqu'au personnage.
import { versionApercu } from '../canal';
if (versionApercu) Object.assign(window, { __duelPlage: (id: string) => ouvrirDuelPlage(id) });
