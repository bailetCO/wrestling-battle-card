// Combat au chrono, pour le tapis 3D (Corentin, 10/12/2026). Règles seulement : aucun affichage ici.
//
// Le combat de cartes (combat.ts) ne change pas. Ici, les lutteurs se déplacent sur un tapis rond ; l'un LANCE une
// technique quand il est à portée, l'autre a une courte fenêtre pour RÉPONDRE ; l'échange est alors jugé par les
// règles du combat de cartes (jouerTour), comme un tour. Il n'y a plus de tours comptés : une période dure
// REGLES.combatChrono.periodeS secondes, et le chrono tourne tout le temps (fenêtre de réponse et action comprises).
// Tous les chiffres : REGLES.combatChrono. Décisions : docs/monde-ouvert/decisions-suite.md, « Combat 3D : les chiffres ».

import { ACTIONS, REGLES } from './config';
import {
  actionsHorsFuite, actionsJouables, coutDuTour, coutSpeciale, creerCombat, finirPeriodeAuTemps, jouerTour,
  peutJouerSpeciale, pointHorsTour, prendreLeDos, souffleDispo, soufflerHorsTour, zoneEndurance,
} from './combat';
import type { Hasard } from './hasard';
import type { NiveauCerveau } from './cerveau';
import type { Choix, DefLutteur, EtatCombat, Face, IdAction, Joueur } from './types';

const C = REGLES.combatChrono;
const autre = (j: Joueur): Joueur => (j === 0 ? 1 : 0);
const LES_DEUX: Joueur[] = [0, 1];

export interface Point { x: number; z: number } // en mètres ; le centre du tapis est en (0, 0)
export type PhaseChrono = 'libre' | 'fenetre' | 'cinematique';

export interface EtatChrono {
  combat: EtatCombat; // scores, endurance, périodes : l'état du combat de cartes
  reste: number; // secondes réelles qui restent dans la période
  pos: [Point, Point];
  recharges: [Record<string, number>, Record<string, number>]; // secondes avant de rejouer chaque touche
  // Une technique est partie : `attaquant` l'a lancée, l'autre a encore `reste` secondes pour répondre.
  echange: { attaquant: Joueur; choix: Choix; reste: number; duree: number } | null;
  cinematique: number; // secondes pendant lesquelles l'action se joue à l'écran : personne n'agit
  // Le dernier échange jugé : l'action qui a réussi (la seule qui se joue à l'écran) et sa durée ; null : aucune.
  joue: { gagnant: Joueur; choix: Choix; duree: number } | null;
  sansAttaque: [number, number]; // secondes depuis la dernière attaque jouée par chacun (passivité au temps)
  reprise: number; // secondes avant de pouvoir lancer de nouveau, après un échange (on se replace)
  course: [number, number]; // secondes de déplacement sans s'arrêter (accélération : REGLES.combatChrono.course)
  souffle: [number, number]; // Second souffle en cours : secondes qui restent à souffler, immobile (0 : il ne souffle pas)
}

const depart = (): [Point, Point] => [{ x: -C.tapis.ecartDepart / 2, z: 0 }, { x: C.tapis.ecartDepart / 2, z: 0 }];

export function creerCombatChrono(a: string | DefLutteur, b: string | DefLutteur): EtatChrono {
  return { combat: creerCombat(a, b, { monde: true }), reste: C.periodeS, pos: depart(), recharges: [{}, {}], echange: null, cinematique: 0, joue: null, sansAttaque: [0, 0], reprise: 0, course: [0, 0], souffle: [0, 0] };
}

export const distanceLutteurs = (e: EtatChrono): number => Math.hypot(e.pos[0].x - e.pos[1].x, e.pos[0].z - e.pos[1].z);
export const horsDuTapis = (p: Point): boolean => Math.hypot(p.x, p.z) > C.tapis.rayon;

export function phaseChrono(e: EtatChrono): PhaseChrono {
  return e.echange ? 'fenetre' : e.cinematique > 0 ? 'cinematique' : 'libre';
}

// Le chrono montré au joueur : 3 minutes qui défilent en accéléré pendant les 45 secondes réelles.
export function chronoAffiche(e: EtatChrono): { secondes: number; texte: string } {
  const secondes = Math.max(0, Math.ceil((e.reste * C.chronoAfficheS) / C.periodeS - 1e-9));
  return { secondes, texte: `${Math.floor(secondes / 60)}:${String(secondes % 60).padStart(2, '0')}` };
}

// Ce que voit celui qui doit répondre : le nom de la technique, le début du geste, ou un simple signal.
export const vueDeLAttaque = (niveauAdverse: NiveauCerveau): 'nom' | 'geste' | 'signal' => C.vue[niveauAdverse];

const cle = (c: Choix): string => (c.speciale ? `${c.action}*` : c.action);
export const rechargeRestante = (e: EtatChrono, j: Joueur, c: Choix): number => e.recharges[j][cle(c)] ?? 0;

// Durée de recharge d'une touche si elle est jouée maintenant : son coût × les secondes par point de la zone d'endurance.
export function dureeRecharge(e: EtatChrono, j: Joueur, c: Choix): number {
  const l = e.combat.joueurs[j];
  if (!estAction(c.action)) return 0; // la Lutte est gratuite : elle ne recharge pas
  const id = c.action;
  const cout = c.speciale ? coutSpeciale(e.combat, j, id) : coutDuTour(e.combat, j, id);
  return cout * C.rechargeParPoint[zoneEndurance(l.endurance, l.def.enduranceMax, l.def)];
}

const estAction = (a: Choix['action']): a is IdAction => a !== 'lutte' && a !== 'souffle';
// La Lutte : l'action de secours, seulement quand plus aucune action n'est payable (comme en cartes).
export const lutteDispo = (e: EtatChrono, j: Joueur): boolean => actionsHorsFuite(e.combat, j).length === 0;
const jouable = (e: EtatChrono, j: Joueur, c: Choix, avecFuite: boolean): boolean => {
  if (c.action === 'lutte') return lutteDispo(e, j);
  if (!estAction(c.action)) return false;
  if (c.speciale) return peutJouerSpeciale(e.combat, j, c.action);
  return (avecFuite ? actionsJouables(e.combat, j) : actionsHorsFuite(e.combat, j)).includes(c.action);
};

// Pourquoi ce lutteur ne peut pas lancer cette technique maintenant (null : il peut).
export function refusLancer(e: EtatChrono, j: Joueur, c: Choix): string | null {
  if (e.combat.termine) return 'Le combat est terminé.';
  if (phaseChrono(e) !== 'libre') return 'Une action est déjà en cours.';
  if (e.reprise > 0) return 'Les lutteurs se replacent.';
  if (e.souffle[j] > 0) return 'Il reprend son souffle.';
  if (c.action === 'souffle' || (estAction(c.action) && !C.lanceurs.includes(ACTIONS[c.action].famille))) return 'Cette action ne se lance pas.';
  if (distanceLutteurs(e) > C.portee) return 'Trop loin de l\'adversaire.';
  if (rechargeRestante(e, j, c) > 0) return 'Cette touche recharge encore.';
  if (!jouable(e, j, c, false)) return 'Action impossible maintenant.';
  return null;
}

// Lancer une technique : la fenêtre de réponse s'ouvre pour l'adversaire (plus courte de très près).
export function lancer(etat: EtatChrono, j: Joueur, c: Choix): EtatChrono {
  const refus = refusLancer(etat, j, c);
  if (refus) throw new Error(refus);
  const e = structuredClone(etat);
  // L'adversaire souffle : il ne peut pas répondre, l'échange est jugé à l'image suivante.
  const duree = e.souffle[autre(j)] > 0 ? 0 : distanceLutteurs(e) < C.pres ? C.fenetrePresS : C.fenetreS;
  jouee(e, j, c);
  e.echange = { attaquant: j, choix: c, reste: duree, duree };
  return e;
}

export function refusRepondre(e: EtatChrono, j: Joueur, c: Choix): string | null {
  if (!e.echange || e.echange.attaquant === j) return 'Rien à quoi répondre.';
  if (e.souffle[j] > 0) return 'Il reprend son souffle.';
  if (rechargeRestante(e, j, c) > 0) return 'Cette touche recharge encore.';
  if (!jouable(e, j, c, true)) return 'Action impossible maintenant.';
  return null;
}

// Second souffle : une fois par combat, sous le seuil d'endurance, hors d'un échange (null : il peut).
export function refusSouffler(e: EtatChrono, j: Joueur): string | null {
  if (e.combat.termine) return 'Le combat est terminé.';
  if (phaseChrono(e) !== 'libre') return 'Une action est déjà en cours.';
  if (e.souffle[j] > 0) return 'Il reprend déjà son souffle.';
  if (!souffleDispo(e.combat, j)) return 'Second souffle indisponible.';
  return null;
}

// Il s'arrête pour souffler : immobile et sans réponse pendant REGLES.combatChrono.souffle.dureeS secondes.
export function souffler(etat: EtatChrono, j: Joueur): EtatChrono {
  const refus = refusSouffler(etat, j);
  if (refus) throw new Error(refus);
  const e = structuredClone(etat);
  e.souffle[j] = C.souffle.dureeS;
  return e;
}

// Une touche vient d'être jouée : elle recharge ; une attaque remet à zéro le compteur de passivité.
function jouee(e: EtatChrono, j: Joueur, c: Choix) {
  if (estAction(c.action)) e.recharges[j][cle(c)] = dureeRecharge(e, j, c);
  if (estAction(c.action) && ACTIONS[c.action].famille === 'attaque') e.sansAttaque[j] = 0;
}

// Durée à l'écran de l'action qui a réussi : la durée de sa scène validée, raccourcie (REGLES.combatChrono.cinematique).
export function dureeAction(c: Choix): number {
  if (!estAction(c.action)) return 0;
  const K = C.cinematique, a = ACTIONS[c.action];
  const base = a.famille === 'attaque' && a.points >= K.grosseDes ? K.base.grosseAttaque : K.base[a.famille];
  return Math.round(base * K.facteur * 100) / 100;
}

export interface OptionsChrono { choisirFace?: (joueur: Joueur, etat: EtatCombat) => Face }

// Répondre dans la fenêtre : l'échange est jugé tout de suite.
export function repondre(etat: EtatChrono, j: Joueur, c: Choix, hasard: Hasard, options: OptionsChrono = {}): EtatChrono {
  const refus = refusRepondre(etat, j, c);
  if (refus) throw new Error(refus);
  const e = structuredClone(etat);
  jouee(e, j, c);
  juger(e, c, hasard, options);
  return e;
}

// Nouvelle période (ou combat fini) : chrono remis, lutteurs au centre, touches prêtes.
function apresChangement(e: EtatChrono, periodeAvant: number) {
  if (e.combat.termine || e.combat.periode !== periodeAvant) {
    e.reste = e.combat.termine ? 0 : C.periodeS;
    e.pos = depart();
    e.recharges = [{}, {}];
    e.echange = null;
    e.sansAttaque = [0, 0];
    e.reprise = 0;
    e.souffle = [0, 0]; // un souffle coupé par la fin de la période n'est pas dépensé
  }
  if (!e.combat.termine) e.combat.tour = 1; // plus de tours comptés : la période ne finit qu'au temps ou à l'écart
}

// Sortie de zone à pied (seul ou poussé) : points pour l'autre, retour des deux au centre.
function sortiesDeZone(e: EtatChrono) {
  for (const j of LES_DEUX) {
    if (e.combat.termine || !horsDuTapis(e.pos[j])) continue;
    const periode = e.combat.periode;
    e.combat = pointHorsTour(e.combat, autre(j), C.sortieAPied.points, 'sortie de zone');
    e.pos = depart();
    apresChangement(e, periode);
  }
}

// L'échange est jugé par les règles du combat de cartes. `reponse` null : pas de réponse à temps.
function juger(e: EtatChrono, reponse: Choix | null, hasard: Hasard, options: OptionsChrono) {
  const { attaquant, choix } = e.echange!;
  const def = autre(attaquant);
  e.echange = null;
  const periode = e.combat.periode;
  const etatAvantPeriodes = [e.combat.joueurs[0].periodesGagnees, e.combat.joueurs[1].periodesGagnees];
  const scoreAvant = [e.combat.joueurs[0].score, e.combat.joueurs[1].score];
  // Sans réponse : une action de remplacement qui ne coûte rien et échoue (de préférence une défense).
  // Il soufflait : son Second souffle est joué comme en cartes (gain, et 1 point pour l'autre si c'est une attaque).
  const soufflait = !reponse && e.souffle[def] > 0 && souffleDispo(e.combat, def);
  if (soufflait) reponse = { action: 'souffle' };
  e.souffle[def] = 0;
  const possibles = actionsHorsFuite(e.combat, def);
  const rep: Choix = reponse ?? { action: possibles.find((a) => ACTIONS[a].famille === 'defense') ?? possibles[0] ?? 'lutte' };
  const choisis: [Choix, Choix] = attaquant === 0 ? [choix, rep] : [rep, choix];
  e.combat.tour = 1;
  e.combat = jouerTour(e.combat, choisis[0], choisis[1], hasard,
    { choisirFace: options.choisirFace, ...(reponse ? {} : { sansReponse: def }) });
  const memePeriode = !e.combat.termine && e.combat.periode === periode;
  // Seule l'action qui a réussi se joue à l'écran (celle de l'attaquant d'abord, si les deux ont réussi).
  // Période ou combat fini par cet échange : l'état du tour est remis à zéro, on retient celui qui a marqué le plus.
  const gains = LES_DEUX.map((j) => (memePeriode ? e.combat.joueurs[j].score - scoreAvant[j] : 0));
  const reussi = (j: Joueur): boolean => estAction(choisis[j].action) && (memePeriode
    ? e.combat.joueurs[j].derniereReussie === choisis[j].action
    : e.combat.joueurs[j].periodesGagnees > etatAvantPeriodes[j]);
  const gagnant = [attaquant, def].find((j) => reussi(j)) ?? null;
  e.joue = gagnant === null ? null : { gagnant, choix: choisis[gagnant], duree: dureeAction(choisis[gagnant]) };
  e.cinematique = e.joue?.duree ?? 0;
  e.reprise = C.repriseS;
  apresChangement(e, periode);
  if (!memePeriode || gagnant === null) return;
  // L'action « Sortie de zone » qui marque : retour au centre. Sinon celui qui encaisse recule selon les points marqués.
  if (choisis[gagnant].action === 'sortie_zone' && gains[gagnant] > 0) { e.pos = depart(); return; }
  if (gains[gagnant] > 0) {
    const a = e.pos[gagnant], d = e.pos[autre(gagnant)];
    const n = Math.hypot(d.x - a.x, d.z - a.z) || 1, recul = C.reculParPoint * gains[gagnant];
    e.pos[autre(gagnant)] = { x: d.x + ((d.x - a.x) / n) * recul, z: d.z + ((d.z - a.z) / n) * recul };
    sortiesDeZone(e);
  }
}

// Prendre le dos après une esquive aux jambes (règle du monde, combat.ts) : même bouton, même délai.
export function prendreLeDosChrono(etat: EtatChrono, j: Joueur, delaiMs: number): EtatChrono {
  const e = structuredClone(etat);
  const periode = e.combat.periode;
  e.combat = prendreLeDos(e.combat, j, delaiMs);
  apresChangement(e, periode);
  return e;
}

/** Ce que vaut la poussée d'un lutteur au contact : la force de sa carte × la part d'endurance qui lui reste. */
export function puissancePoussee(e: EtatChrono, j: Joueur): number {
  const l = e.combat.joueurs[j];
  return l.def.force * Math.max(0, l.endurance) / l.def.enduranceMax;
}

// Les lutteurs se touchent : ils ne se traversent pas, et celui qui avance en poussant plus fort fait reculer l'autre.
function contact(e: EtatChrono, faits: [Point, Point], dt: number) {
  const P = C.poussee;
  let dx = e.pos[1].x - e.pos[0].x, dz = e.pos[1].z - e.pos[0].z, d = Math.hypot(dx, dz);
  if (d >= P.contact) return;
  if (d < 1e-6) { dx = 1; dz = 0; d = 1; }
  const u = { x: dx / d, z: dz / d }; // du joueur 0 vers le joueur 1
  const vmax = (j: Joueur) => (e.course[j] >= C.course.apresS ? C.course.vitesse : C.vitesse);
  // L'élan de chacun vers l'autre : 1 s'il avance droit sur lui à fond, négatif s'il recule.
  const elan: [number, number] = [(faits[0].x * u.x + faits[0].z * u.z) / vmax(0), -(faits[1].x * u.x + faits[1].z * u.z) / vmax(1)];
  const poussee = LES_DEUX.map((j) => (elan[j] < 0 ? 0 : puissancePoussee(e, j) * Math.max(elan[j], P.resistance))) as [number, number];
  const manque = P.contact - d;
  const bouger = (j: Joueur, m: number) => { const s = j === 0 ? -1 : 1; e.pos[j] = { x: e.pos[j].x + u.x * m * s, z: e.pos[j].z + u.z * m * s }; };
  // D'abord, chacun est repoussé de ce qu'il a avancé (à parts égales si aucun n'avançait) : ils se touchent, sans plus.
  const a0 = Math.max(0, elan[0]), a1 = Math.max(0, elan[1]), somme = a0 + a1;
  bouger(0, manque * (somme > 0 ? a0 / somme : 0.5));
  bouger(1, manque * (somme > 0 ? a1 / somme : 0.5));
  // Puis celui qui avance en poussant plus fort gagne du terrain : l'autre recule, lui suit et se fatigue.
  const fort: Joueur = poussee[0] >= poussee[1] ? 0 : 1, faible = autre(fort);
  if (!(elan[fort] > 0 && poussee[fort] > poussee[faible])) return;
  const recul = P.vitesse * ((poussee[fort] - poussee[faible]) / poussee[fort]) * Math.min(1, elan[fort]) * dt;
  bouger(faible, recul);
  bouger(fort, -recul);
  const l = e.combat.joueurs[fort];
  l.endurance = Math.max(0, l.endurance - P.enduranceParS * dt);
}

// Le temps passe de `dt` secondes. `vitesses` : où chaque lutteur veut aller (mètres par seconde ; limité à
// REGLES.combatChrono.vitesse). On ne se déplace pas pendant une fenêtre de réponse ni pendant une action.
export function avancer(etat: EtatChrono, dt: number, vitesses: [Point, Point], hasard: Hasard, options: OptionsChrono = {}): EtatChrono {
  if (etat.combat.termine || !(dt > 0)) return etat;
  const e = structuredClone(etat);
  const phase = phaseChrono(e);
  if (phase === 'libre') {
    const faits: [Point, Point] = [{ x: 0, z: 0 }, { x: 0, z: 0 }]; // la vitesse réelle de chacun
    for (const j of LES_DEUX) {
      if (e.souffle[j] > 0) { e.course[j] = 0; continue; } // il souffle : il ne bouge pas
      const v = vitesses[j], n = Math.hypot(v.x, v.z);
      if (n < C.vitesse * C.course.bouge) { e.course[j] = 0; continue; }
      // Il court depuis assez longtemps, à fond : il accélère.
      const lance = e.course[j] >= C.course.apresS && n >= C.vitesse * C.course.pleine;
      const k = (n > C.vitesse ? C.vitesse / n : 1) * (lance ? C.course.vitesse / C.vitesse : 1);
      e.course[j] += dt;
      faits[j] = { x: v.x * k, z: v.z * k };
      e.pos[j] = { x: e.pos[j].x + faits[j].x * dt, z: e.pos[j].z + faits[j].z * dt };
    }
    contact(e, faits, dt);
  } else e.course = [0, 0];
  // Récupération en continu, plus vite hors de portée (mesurée avant de bouger : la distance du début du pas).
  const facteur = distanceLutteurs(etat) > C.portee ? C.recuperation.loin : C.recuperation.aPortee;
  for (const j of LES_DEUX) {
    const l = e.combat.joueurs[j];
    // (Pendant un Second souffle, pas de récupération continue : il reçoit son gain d'un coup, à la fin.)
    // (Ni pour celui dont la Lutte est partie : elle doit rester sa seule action possible jusqu'au jugement.)
    const lutteEnCours = e.echange?.attaquant === j && e.echange.choix.action === 'lutte';
    if (e.souffle[j] <= 0 && !lutteEnCours) l.endurance = Math.min(l.def.enduranceMax, l.endurance + C.recuperation.parSeconde * facteur * l.def.recuperation * l.def.enduranceMax * dt);
    for (const k of Object.keys(e.recharges[j])) {
      const r = e.recharges[j][k] - dt;
      if (r > 0) e.recharges[j][k] = r; else delete e.recharges[j][k];
    }
  }
  // Second souffle : au bout de son temps, sans avoir été dérangé, il reçoit son endurance.
  if (!e.echange) for (const j of LES_DEUX) {
    if (e.souffle[j] <= 0) continue;
    e.souffle[j] = Math.max(0, e.souffle[j] - dt);
    if (e.souffle[j] <= 0) e.combat = soufflerHorsTour(e.combat, j);
  }
  if (e.cinematique <= 0 && !e.echange) e.reprise = Math.max(0, e.reprise - dt);
  e.cinematique = Math.max(0, e.cinematique - dt);
  e.reste = Math.max(0, e.reste - dt);
  // Passivité au temps : trop longtemps sans jouer d'attaque, des points pour l'autre.
  for (const j of LES_DEUX) {
    e.sansAttaque[j] += dt;
    if (e.combat.termine || e.echange || e.sansAttaque[j] < C.passivite.secondes) continue;
    const periode = e.combat.periode;
    e.sansAttaque[j] = 0;
    e.combat = pointHorsTour(e.combat, autre(j), C.passivite.points, 'passivité adverse');
    apresChangement(e, periode);
  }
  if (e.echange) {
    e.echange.reste -= dt;
    if (e.echange.reste <= 0) juger(e, null, hasard, options); // pas de réponse à temps
  } else if (phase === 'libre') sortiesDeZone(e);
  // Temps écoulé : la période s'arrête. Une technique déjà partie va au bout (on attend la réponse ou la fin de sa fenêtre).
  if (!e.combat.termine && e.reste <= 0 && !e.echange) {
    const periode = e.combat.periode;
    e.combat = finirPeriodeAuTemps(e.combat, hasard);
    e.cinematique = 0;
    apresChangement(e, periode);
  }
  return e;
}
