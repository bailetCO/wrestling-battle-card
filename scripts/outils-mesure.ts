// Outils de mesure de l'ordinateur : les joueurs simulés et un combat du monde ouvert joué de bout en bout.
// Sert à `npm run niveaux` (taux de victoire par niveau) et à `npm run styles` (force de chaque style).
//
// Trois joueurs simulés :
// - « hasard » : un débutant, il joue au hasard ;
// - « habitudes » : il a une famille d'actions préférée qu'il joue 1 fois sur 2 ;
// - « expérimenté » : un joueur qui sait jouer. Il note chaque action comme l'ancien ordinateur fort (points,
//   endurance, combos, habitudes de l'adversaire), il se sert honnêtement de la Vision de jeu (il voit 2 actions sans
//   savoir laquelle est la vraie), il sait finir une période (au dernier tour, en tête, il prend la Fuite stratégique
//   quand elle ne lui coûte rien, sinon il défend ; mené, il tente gros) et il saisit presque toujours le bouton
//   « Prendre le dos ».
// Aucun joueur simulé ne connaît l'action de l'ordinateur. L'adversaire, lui, ne fuit jamais.

import { ACTIONS, LUTTEURS, REGLES } from '../src/moteur/config';
import { actionsHorsFuite, actionsJouables, apercuInitiative, creerCombat, jouerTour, occasionDos, ordiPrendLeDos, peutJouerSpeciale, prendreLeDos, souffleDispo, toursPeriode } from '../src/moteur/combat';
import { choixCerveau, reactionCerveau, type NiveauCerveau } from '../src/moteur/cerveau';
import { choixAleatoire, choixFort, choixOrdinateur, reactionOrdinateur, reagirInitiative, valeurAction, type Niveau } from '../src/moteur/ia';
import { creerHasard, choisirParmi, type Hasard } from '../src/moteur/hasard';
import type { StyleLutte } from '../src/moteur/styles';
import type { Choix, DefLutteur, EtatCombat, Famille, IdAction, Joueur } from '../src/moteur/types';

export type Profil = 'hasard' | 'habitudes' | 'experimente';
export const PROFILS: Profil[] = ['hasard', 'habitudes', 'experimente'];
export const NOM_PROFIL: Record<Profil, string> = { hasard: 'au hasard', habitudes: 'à habitudes', experimente: 'expérimenté' };

// Chance que le joueur simulé appuie à temps sur « Prendre le dos » (1,5 seconde).
const CHANCE_DOS: Record<Profil, number> = { hasard: 0.4, habitudes: 0.5, experimente: 0.85 };
// Le joueur expérimenté fuit au dernier tour d'une période quand il mène (Corentin, 10/12/2026). `fuir: false` :
// l'ancien joueur simulé, qui défendait seulement (pour comparer : `npm run niveaux -- 2000 --sans-fuite`).
const FIN_PERIODE = { fuir: true };
export const reglerProfil = (r: Partial<typeof FIN_PERIODE>) => Object.assign(FIN_PERIODE, r);

// La Fuite stratégique du joueur expérimenté : au dernier tour d'une période, quand il mène et que la règle de la
// Fuite le permet sans rien lui coûter. C'est-à-dire : la Fuite est jouable ; c'est sa première de la période (la 2e
// retire 1 point, la 3e vaut un avertissement, la 4e perd la période) ; et, s'il est menacé de passivité (ce tour
// sans attaque donnerait un point à l'adversaire), son avance reste entière après ce point.
export function fuitEnTete(e: EtatCombat, j: Joueur): boolean {
  if (!FIN_PERIODE.fuir || e.rapide || e.tour < toursPeriode(e)) return false;
  const l = e.joueurs[j], adv = e.joueurs[j === 0 ? 1 : 0], ecart = l.score - adv.score;
  if (ecart <= 0 || (l.fuitesPeriode ?? 0) > 0 || !actionsJouables(e, j).includes('fuite')) return false;
  const passivite = l.toursSansAttaque >= REGLES.pression.tours - 1;
  return !passivite || ecart > REGLES.pression.points;
}

export type Candidat = { action: IdAction; speciale: boolean };
const candidats = (e: EtatCombat, j: Joueur): Candidat[] => {
  const jouables = actionsHorsFuite(e, j);
  return [...jouables.map((action) => ({ action, speciale: false })), ...jouables.filter((a) => peutJouerSpeciale(e, j, a)).map((action) => ({ action, speciale: true }))];
};
// La meilleure action du joueur expérimenté face à une liste d'actions adverses possibles (notes de l'ancien ordinateur fort).
export function meilleure(e: EtatCombat, j: Joueur, adverses: Candidat[], filtre: (c: Candidat) => boolean = () => true): Choix | null {
  const liste = candidats(e, j).filter(filtre);
  if (!liste.length || !adverses.length) return null;
  let best = liste[0], note = -Infinity;
  for (const c of liste) { const v = valeurAction(e, j, c, adverses); if (v > note) { note = v; best = c; } }
  return best;
}

// Le choix secret du joueur simulé.
export function choixJoueur(e: EtatCombat, j: Joueur, h: Hasard, profil: Profil, prefere: Famille): Choix {
  const l = e.joueurs[j], adv = e.joueurs[j === 0 ? 1 : 0];
  // Expérimenté, dernier tour d'une période, en tête : la Fuite stratégique évite tout (avant même de penser à souffler).
  if (profil === 'experimente' && fuitEnTete(e, j)) return { action: 'fuite' };
  if (souffleDispo(e, j) && l.endurance < REGLES.ia.seuilSouffle) return { action: 'souffle' };
  if (profil === 'hasard') return choixAleatoire(e, j, h);
  if (profil === 'habitudes') {
    const favoris = actionsHorsFuite(e, j).filter((a) => ACTIONS[a].famille === prefere);
    if (favoris.length && h() < 0.5) return { action: choisirParmi(h, favoris), speciale: false };
    return choixAleatoire(e, j, h);
  }
  // Expérimenté : au dernier tour d'une période, il joue le score.
  if (!e.rapide && e.tour >= toursPeriode(e) && actionsHorsFuite(e, j).length) {
    const ecart = l.score - adv.score;
    const adverses = candidats(e, j === 0 ? 1 : 0);
    if (ecart > 0) {
      // Il mène et la Fuite lui coûterait quelque chose (ci-dessus) : une défense.
      const d = meilleure(e, j, adverses, (c) => ACTIONS[c.action].famille === 'defense' && !c.speciale);
      if (d) return d;
    } else if (ecart < 0) {
      // Il est mené : l'attaque (ou l'action spéciale) qui peut rapporter assez.
      const a = meilleure(e, j, adverses, (c) => c.speciale || ACTIONS[c.action].points >= Math.min(4, -ecart));
      if (a) return a;
    }
  }
  return choixFort(e, j, h);
}

// Avec la Vision de jeu, le joueur simulé voit 2 actions de l'ordinateur (dont la vraie) et peut changer la sienne.
export function reactionJoueur(e: EtatCombat, j: Joueur, choix: Choix, vues: (IdAction | 'lutte' | 'souffle')[], h: Hasard, profil: Profil): Choix {
  if (profil !== 'experimente') return reagirInitiative(e, j, choix, h, 'normal');
  if (choix.action === 'lutte' || choix.action === 'souffle' || choix.action === 'fuite') return choix;
  const adverses = vues.filter((a): a is IdAction => a !== 'lutte' && a !== 'souffle').map((action) => ({ action, speciale: false }));
  return meilleure(e, j, adverses) ?? choix;
}

// Qui dirige l'adversaire : l'ancien ordinateur (src/moteur/ia.ts) ou le cerveau (src/moteur/cerveau.ts).
// (Le niveau « expert » n'existe que pour le cerveau : l'ancien ordinateur le joue comme son fort.)
export interface Ordi { cerveau: boolean; niveau: NiveauCerveau; style?: StyleLutte | null }

export interface ResultatCombat { vainqueur: Joueur | null; tours: number; tombe: boolean; etat: EtatCombat; msDecisions: number[] }

// Un combat du monde ouvert, de bout en bout : le joueur simulé (0) contre l'ordinateur (1).
export function combatMonde(graine: number, profil: Profil, ordi: Ordi, cartes?: [DefLutteur, DefLutteur], chrono = false): ResultatCombat {
  const h = creerHasard(graine); // le hasard du combat et de l'ordinateur (une seule source, comme dans le jeu)
  const hj = creerHasard((graine * 31 + 17) >>> 0); // le joueur simulé a le sien
  const a = cartes?.[0] ?? choisirParmi(hj, LUTTEURS), b = cartes?.[1] ?? choisirParmi(hj, LUTTEURS);
  const prefere = choisirParmi(hj, ['attaque', 'defense', 'contre', 'feinte'] as Famille[]);
  let e = creerCombat(a, b, { monde: true });
  const ancien: Niveau = ordi.niveau === 'expert' ? 'fort' : ordi.niveau;
  const ms: number[] = [];
  let garde = 0;
  while (!e.termine && garde++ < 400) {
    const t0 = chrono ? performance.now() : 0;
    let lui = ordi.cerveau ? choixCerveau(e, 1, h, ordi.niveau, ordi.style ?? null) : choixOrdinateur(e, 1, h, ancien);
    if (chrono) ms.push(performance.now() - t0);
    let moi = choixJoueur(e, 0, hj, profil, prefere);
    const vuesJoueur = apercuInitiative(e, 0, lui.action, h);
    if (vuesJoueur) moi = reactionJoueur(e, 0, moi, vuesJoueur, hj, profil);
    if (e.joueurs[1].initiative && moi.action !== 'fuite') {
      const vues = apercuInitiative(e, 1, moi.action, h)!;
      const t1 = chrono ? performance.now() : 0;
      lui = ordi.cerveau ? reactionCerveau(e, 1, lui, vues, h, ordi.niveau, ordi.style ?? null) : reactionOrdinateur(e, 1, lui, moi, h, ancien);
      if (chrono) ms.push(performance.now() - t1);
    }
    e = jouerTour(e, moi, lui, h);
    const dos = occasionDos(e);
    if (dos === 0) { if (hj() < CHANCE_DOS[profil]) e = prendreLeDos(e, 0, 400); }
    else if (dos === 1 && ordiPrendLeDos(e, 1, h, ordi.niveau)) e = prendreLeDos(e, 1, 0);
  }
  return { vainqueur: e.vainqueur, tours: e.tourGlobal - 1, tombe: e.finPar === 'tombe', etat: e, msDecisions: ms };
}

// Taux de victoire du joueur simulé sur `n` combats (graines fixes : 1000, 1001…).
export function tauxVictoire(n: number, profil: Profil, ordi: Ordi, cartes?: [DefLutteur, DefLutteur], depart = 1000): number {
  let gagnes = 0;
  for (let i = 0; i < n; i++) if (combatMonde(depart + i, profil, ordi, cartes).vainqueur === 0) gagnes++;
  return gagnes / n;
}
