// Le premier combat guidé du Tapis Libre (Corentin, 17/12/2026) : un entraînement de deux minutes avec l'entraîneur. Une bulle
// explique chaque geste ; le partenaire attend que le joueur réussisse, et ses gestes passent à coup sûr. Aucun affichage ici : les
// étapes, ce qui les valide, ce que fait le partenaire. La page montre la bulle et entoure d'or le bouton de l'étape.
import { REGLES } from './config';
import type { Hasard } from './hasard';
import { capVers, distance, gesteDuBouton, peutLancer, type Bouton, type Commande, type EtatTapis, type Evenement } from './tapis-libre';

const C = REGLES.combat3d.tapisLibre;
/** Une étape : ce que dit l'entraîneur, et ce qu'il faut toucher (entouré d'or à l'écran). */
export interface EtapeGuide { id: string; texte: string; bouton: Bouton | 'sol' | 'joystick' | null; /** La phrase courte, pour ceux qui ont déjà lutté (premier lancement, 17/12/2026). */ court?: string }
export const ETAPES: readonly EtapeGuide[] = [
  { id: 'bouger', texte: 'Glisse ton pouce gauche sur l’écran pour te déplacer. Approche-toi de ton partenaire.', bouton: 'joystick', court: 'Pouce gauche : approche-toi.' },
  { id: 'preparer', texte: 'On n’attaque pas sans préparer. Touche Pré-action : de loin, c’est une feinte.', bouton: 'preparer', court: 'Pré-action : feinte de loin.' },
  { id: 'jambes', texte: 'Il a mordu : il brille, il est ouvert. Touche Jambes tout de suite !', bouton: 'jambes', court: 'Il brille : Jambes !' },
  { id: 'sol', texte: 'Au sol, tu es dessus. Touche le gros bouton quand le curseur passe dans le doré : 2 points.', bouton: 'sol', court: 'Le gros bouton dans le doré : 2 points.' },
  { id: 'retour', texte: 'L’arbitre relève les lutteurs. Le chrono s’arrête, on revient au centre, il fait signe, et on repart.', bouton: null, court: 'L’arbitre vous relève, on repart du centre.' },
  { id: 'pres', texte: 'De près, la Pré-action change : tirade de bras, puis tête claquée au contact. Approche-toi et touche-la.', bouton: 'preparer', court: 'De près : la Pré-action devient tirade de bras.' },
  { id: 'projection', texte: 'Tu peux passer dans son dos : touche Projection ! Une projection ne passe presque jamais sans pré-action.', bouton: 'projection', court: 'Dans son dos : Projection !' },
  { id: 'sol2', texte: 'Encore au sol. Le gros bouton dans le doré : 2 points ; sinon l’arbitre vous relève. Dessous, le même bouton te relève.', bouton: 'sol', court: 'Dessus : 2 points dans le doré. Dessous : il te relève.' },
  { id: 'defense', texte: 'À lui d’attaquer. Ta défense est automatique : elle tient si ta barre d’équilibre est haute. Tu peux aussi t’écarter.', bouton: 'joystick', court: 'Défense automatique : garde ton équilibre.' },
  { id: 'fin', texte: 'Dernière chose : un pied hors du cercle rouge donne 1 point à l’autre. Tu es prêt. Bon combat !', bouton: null, court: 'Pied hors du cercle : 1 point pour lui. Bon combat !' },
];
export interface Guide { rang: number; /** Secondes passées dans l'étape. */ depuis: number; fini: boolean; /** Ce que l'étape a déjà vu (le sol, son attaque). */ vu: boolean; attaqueDans: number }
const rangDe = (id: string) => ETAPES.findIndex((x) => x.id === id);

/** Le début de l'entraînement : les deux partenaires à bonne distance, le partenaire lent à attaquer. */
export function guideNeuf(e: EtatTapis): Guide {
  e.l[0].pos = { x: -1.9, z: 0 }; e.l[1].pos = { x: 1.9, z: 0 }; e.elan = [1, 1.9];
  return { rang: 0, depuis: 0, fini: false, vu: false, attaqueDans: 1.5 };
}
/** Le hasard de l'entraînement : les gestes du joueur passent, l'attaque du partenaire est bloquée. */
export const hasardGuide = (g: Guide): Hasard => () => (ETAPES[g.rang].id === 'defense' ? 0.99 : 0);
/** Ce que fait le partenaire : il attend ; à l'étape de la défense, il s'approche et attaque aux jambes. Au sol, il ne fait rien. */
export function commandePartenaire(g: Guide, e: EtatTapis): Commande {
  if (ETAPES[g.rang].id !== 'defense' || e.phase !== 'debout' || g.depuis < 2.5) return { x: 0, z: 0 };
  const d = distance(e), cap = capVers(e, 1), avance = Math.max(-1, Math.min(1, (d - 1.8) * 2)), id = gesteDuBouton(e, 1, 'jambes');
  return { x: Math.sin(cap) * avance, z: Math.cos(cap) * avance, geste: g.attaqueDans <= 0 && d <= 2.3 && peutLancer(e, 1, id) ? id : null };
}
const aller = (g: Guide, id: string) => { g.rang = rangDe(id); g.depuis = 0; g.vu = false; g.attaqueDans = 1.5; };

/** À appeler après chaque pas du combat, avec ce qui vient de se passer. Rend vrai si l'étape a changé. Modifie le combat : le chrono
 *  ne descend pas, personne n'est passif, le partenaire reste ouvert le temps qu'il faut. */
export function avancerGuide(g: Guide, e: EtatTapis, ev: readonly Evenement[], dt: number): boolean {
  if (g.fini) return false;
  const etape = ETAPES[g.rang].id, moi = e.l[0], lui = e.l[1], avant = g.rang;
  g.depuis += dt; g.attaqueDans -= dt;
  e.temps = C.periodeS; e.orPoint = false; moi.calme = lui.calme = 0; moi.endurance = Math.max(moi.endurance, C.endurance.max * 0.7); lui.endurance = C.endurance.max;
  if (Math.abs(e.score[0] - e.score[1]) >= 9) e.score = [0, 0]; // un entraînement ne se gagne pas
  const marque = ev.some((x) => x.type === 'points' && x.qui === 0 && x.texte !== 'Sortie du tapis'), ouvrir = (dos: boolean) => { if (e.phase === 'debout') { lui.ouvert = Math.max(lui.ouvert, 1.2); lui.ouvertPar ??= 'feinte'; lui.dos = dos; lui.equilibre = Math.min(lui.equilibre, 60); } };
  if (etape === 'bouger') { if (distance(e) <= 2.6) aller(g, 'preparer'); }
  else if (etape === 'preparer' || etape === 'pres') { if (lui.ouvert > 0) aller(g, etape === 'preparer' ? 'jambes' : 'projection'); }
  else if (etape === 'jambes' || etape === 'projection') { ouvrir(etape === 'projection'); if (marque) aller(g, etape === 'jambes' ? 'sol' : 'sol2'); }
  else if (etape === 'sol' || etape === 'sol2') {
    if (e.phase === 'sol') { g.vu = true; lui.equilibre = Math.min(lui.equilibre, 15); } // la zone dorée est large : on apprend
    if (etape === 'sol' && ev.some((x) => x.type === 'points' && x.qui === 0 && (x.texte === 'Retournement' || x.texte === 'Mise en danger'))) aller(g, 'retour');
    // Le sol s'est fini sans retournement : on reprend l'attaque (étape 1), ou l'on passe à la suite (étape 2).
    else if (g.vu && e.phase !== 'sol' && e.phase !== 'scene') aller(g, etape === 'sol' ? 'jambes' : 'defense');
  } else if (etape === 'retour') { if (e.phase === 'debout') aller(g, 'pres'); }
  else if (etape === 'defense') {
    if (ev.some((x) => x.type === 'scene' && x.qui === 1)) g.vu = true;
    if (ev.some((x) => x.type === 'annonce' && x.qui === 1 && x.texte === 'Dans le vide') || (g.vu && e.phase === 'debout')) aller(g, 'fin');
    else if (e.phase === 'debout' && !lui.geste && g.attaqueDans < -4) g.attaqueDans = 0.5;
  } else if (g.depuis >= 5) g.fini = true;
  return g.rang !== avant || g.fini;
}

/** « Passer l'étape » (premier lancement) : l'étape suivante, ou la fin du guide après la dernière. */
export function sauterEtape(g: Guide): void {
  if (g.fini) return;
  if (g.rang >= ETAPES.length - 1) { g.fini = true; return; }
  g.rang++; g.depuis = 0; g.vu = false;
}
/** La phrase de l'étape : la courte pour ceux qui ont déjà lutté, s'il y en a une. */
export const texteEtape = (rang: number, court: boolean): string => (court && ETAPES[rang].court) || ETAPES[rang].texte;
