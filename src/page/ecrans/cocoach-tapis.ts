// Cocoach au bunker sur le Tapis Libre (D1, étape 1 ; Corentin, QCM du 22/12/2026 : 1 a, 2 a, 4 a ; plan :
// docs/monde-ouvert/plan-d1-tapis-libre.md). L'épreuve (mission 19) et le combat de champion (mission 20) de Saint-Barth se jouent
// sur le tapis, en lutte libre, au lieu du combat BD : mon lutteur (sa tenue du casier) contre Cocoach.
// - Sa force est imposée par la mission (REGLES.combat3d.tapisLibre.monde.cocoach) : ni le choix des règles ni celui du niveau.
// - Mon lutteur a le petit avantage plafonné de son niveau (src/moteur/tapis-monde.ts), annoncé sur la carte d'accueil.
// - Les gains ne changent pas : ceux de son combat BD (src/page/ecrans/fin.ts, branche « cocoachBunker »). Gagné, la mission avance
//   au retour dans le monde et la victoire compte pour le mode histoire (une victoire, et Cocoach battu) ; gagné ou perdu, les
//   quêtes, le profil, les tenues et la prise en main. Ni pièces ni expérience de Mon lutteur, comme avant.
// - Perdu : « Revanche », ou ✕ pour rentrer. Gagné : pas de revanche. Quitter en plein combat ne compte pas.
import { COCOACH_RIVAL, ID_RIVAL, REGLES, faitCocoach, noterFaitTraces } from '../../moteur';
import { atoutsMonLutteur, phraseAvantage, reglageCocoachTapis } from '../../moteur/tapis-monde';
import { debloquerTenues } from '../../moteur/tenues';
import { victoireFort } from '../classement';
import { noterBattuMain, sauver } from '../collection';
import { jourDe } from '../club';
import { defCombattantMonde } from '../equipe-monde';
import { ficheMonLutteur } from '../mon-lutteur';
import { compterCombatPriseEnMain } from '../prise-en-main';
import { noterResultat } from '../stats-joueur';
import { S } from './commun';
import { quiLutte } from './duel-monde';
import { histoire, quete } from './progression';
import { monModele } from './tapis-libre-ligne';
import { ouvrirTapisLibre } from './tapis-libre';

/** Le niveau de l'ordinateur du combat BD de Cocoach à ce grade (il compte pour les quêtes et le mode histoire, comme avant). */
const niveauBD = (grade: number) => REGLES.rival.ordinateur[Math.max(1, Math.min(grade, REGLES.rival.decks.length)) - 1];

/**
 * Ce qu'un combat sur le tapis contre Cocoach au bunker change dans la partie : comme son combat BD. `grade` : 3 (l'épreuve,
 * mission 19) ou 4 (le combat de champion, mission 20) ; `score` : mes points, les siens. Rend la phrase de fin de Cocoach.
 */
export function finTapisCocoach(grade: number, gagne: boolean, score: [number, number], raison: string): string {
  const c = S.collection, jour = jourDe(), T = REGLES.traces.combat, niveau = niveauBD(grade), tombe = raison === 'tombe';
  const moiId = quiLutte(), moiDef = moiId ? defCombattantMonde(c, moiId) ?? null : null;
  c.combatsOrdi++;
  noterResultat(c, { gagne, carte: moiId, tombe, jour });
  c.tenues = debloquerTenues(c.tenues, { gagne, tutoriel: false, lieu: S.lieuMonde }).etat;
  if (gagne && moiId) c.derniereVictoire = { lutteur: moiId, adversaire: COCOACH_RIVAL.nom, moi: score[0], lui: score[1], tombe };
  compterCombatPriseEnMain(c);
  if (gagne) {
    // L'épreuve (ou le combat de champion) est réussie : la mission avance au retour dans le monde.
    histoire({ type: 'victoire', nation: COCOACH_RIVAL.nation, niveau, auto: false, carriere: false });
    if (c.traces) c.traces = noterFaitTraces(c.traces, faitCocoach(grade));
    histoire({ type: 'rival', grade, auto: false }); // la victoire compte aussi pour les anciennes quêtes de Cocoach
    noterBattuMain(c, ID_RIVAL);
    // Classement « Ordinateur fort » (à vie) : le combat de champion (ordinateur fort), gagné à la main, comme le combat BD.
    if (niveau === 'fort') victoireFort(c);
  }
  // Les quêtes et le mode histoire : un combat rapide gagné ou perdu contre Cocoach, comme son combat BD.
  if (moiDef) quete({ type: 'combat', mode: 'rapide', gagne, niveau, auto: false, tombe, ecart: score[0] - score[1], points: score[0], nation: moiDef.nation, niveauCarte: moiDef.niveau ?? moiDef.rarete, feintes: 0, contres: 0, champion: false, combos: 0, ruptures: 0, souffle: false, enchainement: false, infini: false, rival: true, tours: 0, epuisement: 0, lutteur: moiId!, periodesPerdues: 0 });
  histoire({ type: 'combat', gagne, combos: 0, enchainement: false, infini: false, auto: false });
  sauver(c);
  // Perdu par tombé : Cocoach explique (Corentin, QCM du 23/12/2026).
  return `Cocoach : « ${gagne ? (grade >= 4 ? T.gagneChampion : T.gagne) : tombe ? T.perduTombe : T.perdu} »`;
}

/** « Combattre Cocoach » (ou « Le combat de champion ») au bunker : le Tapis Libre, en lutte libre, par-dessus le monde. */
export function ouvrirCocoachTapis(grade: number): void {
  const r = reglageCocoachTapis(grade), niveauLutteur = ficheMonLutteur(S.collection).niveau;
  let gagne = false; // une seule victoire comptée par combat ouvert (le tapis ne propose plus de revanche après une victoire)
  ouvrirTapisLibre(r.mode, {
    modele: 'rival', joueur: monModele(), nom: COCOACH_RIVAL.nom, niveau: r.niveau,
    atouts: atoutsMonLutteur(niveauLutteur), impose: { phrase: phraseAvantage(niveauLutteur) }, sortie: REGLES.combat3d.tapisLibre.monde.cocoach.sortie,
    fin: (g, raison, score) => {
      if (gagne) return '';
      gagne = g;
      return finTapisCocoach(grade, g, score ?? [0, 0], raison ?? '');
    },
  });
}
