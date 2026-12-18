// Malik au club, en duel éclair (Corentin, 17/12/2026, QCM : le duel remplace son combat de cartes, ouvert à tous). « Lutter » près
// de lui : un souffle de sable, puis le duel au dojo de la Maison du club (src/monde/club-duel.ts), avec « Mon lutteur ». Ses 5 paliers
// du jour deviennent les niveaux du duel (REGLES.combat3d.duel.malik) et sa carte gagne en rareté comme avant. Les gains ne changent
// pas : 25 pièces par victoire, 5 victoires payées par jour (src/moteur/malik.ts), la Montre, l'expérience de Mon lutteur, les quêtes.
// L'écran : ../duel/ecran-duel.ts (le même que la maquette et le duel en ligne).
import { REGLES } from '../../moteur/config';
import { atoutsDeCarte, NIVEAUX_DUEL, type EtatDuel, type StyleDuel } from '../../moteur/duel-eclair';
import { defMalik, finMalik, niveauDuelMalik, palierMalik, restantsMalik } from '../../moteur/malik';
import { debloquerTenues } from '../../moteur/tenues';
import { sauver } from '../collection';
import { defCombattantMonde, finCombatEquipeMonde } from '../equipe-monde';
import { reperesLutteur, texteGain } from '../mon-lutteur';
import { objetRareCombat } from '../objets-rares';
import { noterResultat } from '../stats-joueur';
import { S } from './commun';
import { ouvrirDuelMonde, quiLutte } from './duel-monde';
import { histoire, quete } from './progression';
import { jourDe } from '../club';

const M = REGLES.malik;

/** La carte de Malik pour le prochain duel du jour (ses atouts, son style), et le niveau du duel. null : il est rincé pour aujourd'hui. */
export function duelMalikDuJour(): { niveau: number; atouts: ReturnType<typeof atoutsDeCarte>; style: StyleDuel; victoire: number } | null {
  const jour = jourDe(), p = palierMalik(S.collection.malik, jour);
  if (!p) return null;
  return { niveau: niveauDuelMalik(S.collection.malik, jour), atouts: atoutsDeCarte(defMalik(p.grade)), style: REGLES.cerveau.stylesMonde.personnages.malik as StyleDuel, victoire: M.parJour - restantsMalik(S.collection.malik, jour) + 1 };
}

/** Ce qu'un duel contre Malik change dans la partie : comme son ancien combat de cartes. Rend le message de fin. */
export function finDuelMalik(gagne: boolean, e: EtatDuel): string {
  const c = S.collection, jour = jourDe(), avant = reperesLutteur(c), moi = e.score.points[0], lui = e.score.points[1];
  const tombe = e.echanges.some((x) => x.issue === 'plaque' && x.qui === 0);
  const moiId = quiLutte(), moiDef = moiId ? defCombattantMonde(c, moiId) ?? null : null;
  c.combatsOrdi++;
  noterResultat(c, { gagne, carte: moiId, tombe, jour });
  c.tenues = debloquerTenues(c.tenues, { gagne, tutoriel: false, lieu: S.lieuMonde }).etat;
  if (gagne) { if (moiId) c.derniereVictoire = { lutteur: moiId, adversaire: 'Malik', moi, lui, tombe }; }
  const r = finMalik(c.malik, jour, gagne);
  c.malik = r.etat; c.dollars += r.pieces;
  const reste = restantsMalik(r.etat, jour);
  let texte = gagne
    ? `Victoire contre Malik : +${r.pieces} pièces ! ${reste ? `Encore ${reste} affrontement${reste > 1 ? 's' : ''} aujourd'hui, et il sera plus fort.` : 'C\'était le dernier d\'aujourd\'hui : reviens demain.'}`
    : 'Malik a gagné cette fois. Une défaite ne compte pas : retente ta chance !';
  if (gagne) texte += objetRareCombat(c, jour, Math.random);
  // Mon lutteur a lutté lui-même : il gagne de l'expérience, gagné ou perdu (comme les autres combats du monde).
  if (moiId) { const g = texteGain(finCombatEquipeMonde(c, avant, gagne, moiId).monLutteur); if (g) texte += ` ${g}`; }
  // Les quêtes et le mode histoire : un combat d'entraînement gagné ou perdu, comme avant (la carte de Mon lutteur, comme dans le monde).
  if (moiDef) quete({ type: 'combat', mode: 'rapide', gagne, niveau: null, auto: false, tombe, ecart: moi - lui, points: moi, nation: moiDef.nation, niveauCarte: moiDef.niveau ?? moiDef.rarete, feintes: 0, contres: e.echanges.filter((x) => x.issue === 'contre' && x.qui === 1).length, champion: false, combos: 0 /* les combos des quêtes sont ceux du combat de cartes : une combinaison du duel n'en est pas un */, ruptures: 0, souffle: false, enchainement: false, infini: false, rival: false, tours: e.echanges.length, epuisement: 0, lutteur: moiId!, periodesPerdues: 0 });
  histoire({ type: 'combat', gagne, combos: 0, enchainement: false, infini: false, auto: false });
  sauver(c);
  return texte;
}

/** « Lutter » près de Malik : le duel éclair au dojo, en lutte olympique (la plage au choix). Sans effet quand il est rincé. */
export function ouvrirDuelMalik() {
  ouvrirDuelMonde({
    nom: 'Malik', modele: null, decor: 'club', lieu: 'Maison du club · le dojo', reglements: ['olympique', 'plage'], retour: 'Retour au club',
    prochain: () => { const j = duelMalikDuJour(); return j && { ...j, texte: `Victoire ${j.victoire} sur ${M.parJour} aujourd'hui : +${M.pieces} pièces. Malik est ${NIVEAUX_DUEL[j.niveau].nom.toLowerCase()}.` }; },
    fin: finDuelMalik,
  });
}

// Essais automatiques de l'aperçu : ouvrir le duel contre Malik sans marcher jusqu'au club, lire les pièces et ses victoires du jour.
import { versionApercu } from '../canal';
if (versionApercu) Object.assign(window, { __duelMalik: () => ouvrirDuelMalik(), __malikEtat: () => ({ pieces: S.collection.dollars, malik: S.collection.malik, monde: !S.tapisLigne }) });
