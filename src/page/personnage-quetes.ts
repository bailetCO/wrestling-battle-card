// Quêtes de la carte Personnage (lot B, 29/11/2026) : 25 quêtes dans l'ordre (un mini mode histoire),
// 2 quêtes du jour et 1 de la semaine, toujours avec le personnage. Et les nations qui comptent pour
// lui (lot C) : exemplaires et buffs. Sans affichage ; chiffres dans REGLES.personnage (config.ts).

import { ACTIONS, NATIONS, NIVEAUX, REGLES, niveauCarte, trouverLutteur, type Hasard, type IdAction, type Niveau } from '../moteur';
import { PAR_NATION, adversairesDe, etapeArene } from './arene';
import { gagnerMedailles, gradeDe, joindreGains, joindreObjets, objetBuff, objetCadre, ouvrirBooster, type Booster, type Collection } from './collection';
import { ID_PERSONNAGE, deblocagesPossibles, enregistrerPersonnage, personnageComplet, type EtatPersonnage } from './personnage';
import type { EvenementQuete } from './quetes';
import { jourDe } from './club';
import { semaineDe } from './pass';
import { creerIndividuel, type Individuel } from './tournoi';

const P = REGLES.personnage;
type Recompense = { dollars?: number; boosters?: number; rares?: number; epiques?: number; buff?: number; exemplaires?: number }; // exemplaires : de la carte Personnage

// Le niveau actuel du personnage (commune… champion), ou -1 s'il n'est pas encore dans la collection.
function rangNiveau(c: Collection): number {
  if (!personnageComplet(c.personnage)) return -1;
  return NIVEAUX.indexOf(niveauCarte(trouverLutteur(ID_PERSONNAGE), gradeDe(c, ID_PERSONNAGE)));
}

type Combat = Extract<EvenementQuete, { type: 'combat' }>;
const avecLui = (ev: EvenementQuete): ev is Combat => ev.type === 'combat' && ev.lutteur === ID_PERSONNAGE;
const gagneAvecLui = (ev: EvenementQuete): ev is Combat => avecLui(ev) && ev.gagne;

// Chaque quête : son texte, et sa façon d'avancer. `etat` : la valeur se lit dans le jeu (victoires,
// nations, niveau) ; `cumul` : chaque événement ajoute ; sinon, un seul événement doit atteindre le but.
interface DefQuetePerso {
  titre: string;
  objectif: string;
  etat?: (c: Collection, p: EtatPersonnage) => number;
  ev?: (ev: EvenementQuete) => number;
  cumul?: boolean;
}

const niveauAtteint = (niv: number) => (c: Collection) => (rangNiveau(c) >= niv ? 1 : 0);

const DEFS: Record<string, DefQuetePerso> = {
  victoire: { titre: 'Première victoire', objectif: 'Gagne un combat avec ton lutteur.', ev: (e) => (gagneAvecLui(e) ? 1 : 0) },
  deck: { titre: 'Son style à toi', objectif: 'Règle les actions de ton lutteur dans la Collection.', ev: (e) => (e.type === 'deck' && e.lutteur === ID_PERSONNAGE ? 1 : 0) },
  carriere: { titre: 'Premier pas en Carrière', objectif: 'Gagne un combat en Carrière avec ton lutteur.', ev: (e) => (gagneAvecLui(e) && e.mode === 'arene' ? 1 : 0) },
  'points-10': { titre: 'Tableau d\'affichage', objectif: 'Marque 10 points dans un même combat avec ton lutteur.', ev: (e) => (avecLui(e) ? e.points : 0) },
  'entrainement-3': { titre: 'À l\'entraînement', objectif: 'Gagne 3 combats d\'entraînement avec ton lutteur.', ev: (e) => (gagneAvecLui(e) && e.mode === 'rapide' ? 1 : 0), cumul: true },
  combo: { titre: 'Premier combo', objectif: 'Réussis un combo avec ton lutteur (en jouant toi-même).', ev: (e) => (avecLui(e) && !e.auto && (e.combos ?? 0) > 0 ? 1 : 0) },
  'nations-1': { titre: '★ Une nation au tapis', objectif: 'Bats une nation entière dans la Carrière de ton lutteur (« Mon lutteur », 5 combats).', etat: (_c, p) => p.nations.length },
  'sans-periode': { titre: 'Sans trembler', objectif: 'Gagne un combat en 3 périodes sans en perdre une, avec ton lutteur.', ev: (e) => (gagneAvecLui(e) && e.mode !== 'rapide' && !e.infini && e.periodesPerdues === 0 ? 1 : 0) },
  fort: { titre: 'Contre le meilleur', objectif: 'Bats l\'ordinateur fort avec ton lutteur, en jouant toi-même.', ev: (e) => (gagneAvecLui(e) && !e.auto && e.niveau === 'fort' ? 1 : 0) },
  'victoires-10': { titre: '10 victoires', objectif: 'Gagne 10 combats avec ton lutteur.', etat: (_c, p) => p.victoires },
  'nations-2': { titre: '★ Deux nations', objectif: 'Bats 2 nations avec ton lutteur.', etat: (_c, p) => p.nations.length },
  podium: { titre: 'Sur le podium', objectif: 'Finis sur le podium d\'un tournoi individuel avec ton lutteur.', ev: (e) => (e.type === 'tournoi' && e.lutteur === ID_PERSONNAGE && e.place <= 3 ? 1 : 0) },
  rival: { titre: '★ Cocoach au tapis', objectif: 'Bats Cocoach, le rival (entraînement, durée infinie), avec ton lutteur, en jouant toi-même.', ev: (e) => (gagneAvecLui(e) && !e.auto && !!e.rival ? 1 : 0) },
  'nations-4': { titre: '★ Quatre nations', objectif: 'Bats 4 nations avec ton lutteur.', etat: (_c, p) => p.nations.length },
  rare: { titre: 'Niveau Rare', objectif: 'Fais monter ton lutteur au niveau Rare par fusion.', etat: niveauAtteint(1) },
  enchainement: { titre: 'Enchaîneur', objectif: 'Gagne un combat en format Enchaînement avec ton lutteur, en jouant toi-même.', ev: (e) => (gagneAvecLui(e) && !e.auto && !!e.enchainement ? 1 : 0) },
  tombe: { titre: 'Tombé !', objectif: 'Gagne un combat par tombé avec ton lutteur.', ev: (e) => (gagneAvecLui(e) && e.tombe ? 1 : 0) },
  'victoires-25': { titre: '25 victoires', objectif: 'Gagne 25 combats avec ton lutteur.', etat: (_c, p) => p.victoires },
  'nations-6': { titre: '★ Six nations', objectif: 'Bats 6 nations avec ton lutteur.', etat: (_c, p) => p.nations.length },
  tournoi: { titre: 'Champion de tournoi', objectif: 'Gagne un tournoi individuel avec ton lutteur.', ev: (e) => (e.type === 'tournoi' && e.lutteur === ID_PERSONNAGE && e.place === 1 ? 1 : 0) },
  epique: { titre: 'Niveau Épique', objectif: 'Fais monter ton lutteur au niveau Épique par fusion.', etat: niveauAtteint(2) },
  'victoires-50': { titre: '50 victoires', objectif: 'Gagne 50 combats avec ton lutteur.', etat: (_c, p) => p.victoires },
  legendaire: { titre: 'Niveau Légendaire', objectif: 'Fais monter ton lutteur au niveau Légendaire par fusion.', etat: niveauAtteint(3) },
  'nations-12': { titre: '★ Le tour du monde', objectif: 'Bats les 12 nations avec ton lutteur.', etat: (_c, p) => p.nations.length },
  champion: { titre: '★ Champion du Monde', objectif: 'Fais monter ton lutteur au niveau Champion du Monde.', etat: niveauAtteint(4) },
};

export interface QuetePerso { id: string; titre: string; objectif: string; but: number; recompense: Recompense }
export const QUETES_PERSO: QuetePerso[] = P.quetes.map((q) => ({ ...q, titre: DEFS[q.id].titre, objectif: DEFS[q.id].objectif }));
export const NB_QUETES_PERSO = QUETES_PERSO.length;

// Avancée de la quête en cours (pour la jauge), et si elle est réussie.
export function avanceePerso(c: Collection, i = c.personnage?.quete ?? 0): { valeur: number; but: number } | null {
  const p = c.personnage;
  const q = QUETES_PERSO[i];
  if (!p || !q) return null;
  const d = DEFS[q.id];
  const valeur = d.etat ? d.etat(c, p) : p.progres;
  return { valeur: Math.min(valeur, q.but), but: q.but };
}

// Part des 25 quêtes réussies (l'icône passe au rouge à partir de 75 %).
export const partQuetesPerso = (c: Collection) => (c.personnage ? c.personnage.quete / NB_QUETES_PERSO : 0);
export const iconeRouge = (c: Collection) => partQuetesPerso(c) >= P.seuilIconeRouge;

// Le texte d'une récompense.
export function texteRecompensePerso(r: Recompense): string {
  const pl = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;
  return [
    r.dollars ? `${r.dollars} pièces` : '',
    r.boosters ? pl(r.boosters, 'booster') : '',
    r.rares ? `${pl(r.rares, 'booster')} rare${r.rares > 1 ? 's' : ''}` : '',
    r.epiques ? `${pl(r.epiques, 'booster')} épique${r.epiques > 1 ? 's' : ''}` : '',
    r.buff ? `1 buff +${r.buff} %` : '',
    r.exemplaires ? `${pl(r.exemplaires, 'exemplaire')} de ton lutteur` : '',
  ].filter(Boolean).join(' + ');
}

// Donne une récompense : pièces et buffs tout de suite, boosters à ouvrir.
export function donnerPerso(c: Collection, r: Recompense, hasard: Hasard): Booster[] {
  c.dollars += r.dollars ?? 0;
  if (r.buff) c.buffs[String(r.buff)] = (c.buffs[String(r.buff)] ?? 0) + 1;
  // Exemplaires de la carte Personnage (quête de la semaine, 30/11/2026) : pour ses fusions et ses étoiles.
  const ex = personnageComplet(c.personnage) ? r.exemplaires ?? 0 : 0;
  if (ex) c.exemplaires[ID_PERSONNAGE] = (c.exemplaires[ID_PERSONNAGE] ?? 0) + ex;
  const boosters: Booster[] = [
    ...(ex ? [{ type: 'recompense' as const, cartes: Array.from({ length: ex }, () => ID_PERSONNAGE), nouvelles: [] }] : []),
    ...Array.from({ length: r.boosters ?? 0 }, () => ouvrirBooster(c, hasard, 'classique')),
    ...Array.from({ length: r.rares ?? 0 }, () => ouvrirBooster(c, hasard, 'rare')),
    ...Array.from({ length: r.epiques ?? 0 }, () => ouvrirBooster(c, hasard, 'epique')),
  ];
  // 0.70.0 : pièces et buff révélés à l'ouverture (avant : donnés sans animation).
  return joindreObjets(boosters, r.buff ? [objetBuff(r.buff)] : [], r.dollars ?? 0, 'Récompense de ton lutteur');
}

export interface GainPerso { titre: string; texte: string; boosters: Booster[] }

// Quêtes du jour et de la semaine, remises à zéro au bon moment.
function remettreAZero(p: EtatPersonnage, jour: string) {
  if (p.jour.jour !== jour) p.jour = { jour, progres: P.jour.map(() => 0), faites: P.jour.map(() => false) };
  const s = semaineDe(jour);
  if (p.semaine.semaine !== s) p.semaine = { semaine: s, progres: 0, faite: false };
}

// Un événement du jeu : avance les quêtes du personnage. Rend les quêtes réussies (récompenses données).
export function noterPersonnage(c: Collection, ev: EvenementQuete, hasard: Hasard, jour = jourDe()): GainPerso[] {
  const p = c.personnage;
  if (!personnageComplet(p)) return [];
  const gains: GainPerso[] = [];
  if (gagneAvecLui(ev)) p.victoires++;
  // Jour et semaine.
  remettreAZero(p, jour);
  P.jour.forEach((q, i) => {
    if (p.jour.faites[i]) return;
    const plus = q.id === 'j-victoires' ? (gagneAvecLui(ev) ? 1 : 0) : q.id === 'j-points' && avecLui(ev) ? ev.points : 0;
    p.jour.progres[i] = (p.jour.progres[i] ?? 0) + plus;
    if (p.jour.progres[i] >= q.but) {
      p.jour.faites[i] = true;
      gains.push({ titre: q.id === 'j-victoires' ? `Du jour : gagner ${q.but} combats avec ton lutteur` : `Du jour : marquer ${q.but} points avec ton lutteur`, texte: texteRecompensePerso(q.recompense), boosters: donnerPerso(c, q.recompense, hasard) });
    }
  });
  if (!p.semaine.faite && gagneAvecLui(ev)) {
    p.semaine.progres++;
    if (p.semaine.progres >= P.semaine.but) {
      p.semaine.faite = true;
      // L'exemplaire de la semaine : seulement une fois Champion du Monde (pour ses étoiles), pour qu'il
      // monte de niveau avec les 12 nations (30/11/2026).
      const r = gradeDe(c, ID_PERSONNAGE) >= 5 ? P.semaine.recompense : { ...P.semaine.recompense, exemplaires: 0 };
      gains.push({ titre: `De la semaine : gagner ${P.semaine.but} combats avec ton lutteur`, texte: texteRecompensePerso(r), boosters: donnerPerso(c, r, hasard) });
    }
  }
  // Les 25 quêtes, dans l'ordre (plusieurs peuvent se valider d'un coup : nations, victoires, niveau).
  while (p.quete < NB_QUETES_PERSO) {
    const q = QUETES_PERSO[p.quete];
    const d = DEFS[q.id];
    if (!d.etat) {
      const v = d.ev ? d.ev(ev) : 0;
      p.progres = d.cumul ? p.progres + v : Math.max(p.progres, v);
    }
    const a = avanceePerso(c)!;
    if (a.valeur < q.but) break;
    p.quete++;
    p.progres = 0;
    gains.push({ titre: q.titre.replace(/^★ /, ''), texte: texteRecompensePerso(q.recompense), boosters: donnerPerso(c, q.recompense, hasard) });
    ev = { type: 'etat' }; // l'événement ne compte que pour une quête ; les suivantes regardent l'état
  }
  return gains;
}

// ---------- Nations (lot C) ----------

// La n-ième nation qui compte pour le personnage : exemplaires (un booster « récompense » à révéler) et buff.
export function compterNation(c: Collection, nation: string): { boosters: Booster[]; buff: number; exemplaires: number } | null {
  const p = c.personnage;
  if (!personnageComplet(p) || p.nations.includes(nation)) return null;
  p.nations.push(nation);
  const n = p.nations.length;
  const exemplaires = n >= NATIONS.length ? P.exemplairesDerniereNation : n === 1 ? P.exemplairesPremiereNation : P.exemplairesParNation;
  c.exemplaires[ID_PERSONNAGE] = (c.exemplaires[ID_PERSONNAGE] ?? 0) + exemplaires;
  const buff = P.buffsNations[n] ?? 0;
  if (buff) c.buffs[String(buff)] = (c.buffs[String(buff)] ?? 0) + 1;
  const boosters: Booster[] = exemplaires ? [{ type: 'recompense', cartes: Array.from({ length: exemplaires }, () => ID_PERSONNAGE), nouvelles: [] }] : [];
  return { boosters: joindreObjets(boosters, buff ? [objetBuff(buff)] : []), buff, exemplaires };
}

// Victoire en Carrière (progression) contre l'adversaire n° `rang` (0 à 4) de `nation`, avec la carte
// `lutteur`. La nation compte pour le personnage si ses 5 combats sont gagnés avec lui.
export function suivreCarriere(c: Collection, nation: string, rang: number, lutteur: string) {
  const p = c.personnage;
  if (!personnageComplet(p)) return null;
  const avec = lutteur === ID_PERSONNAGE;
  if (rang === 0) p.carriere = { nation, propre: avec };
  else if (p.carriere?.nation === nation) p.carriere.propre = p.carriere.propre && avec;
  else p.carriere = { nation, propre: false }; // nation commencée avant (ancienne sauvegarde) : ne compte pas
  if (rang < PAR_NATION - 1) return null;
  const ok = p.carriere.propre;
  p.carriere = null;
  return ok ? compterNation(c, nation) : null;
}

// Nation de la Carrière en cours commencée avec le personnage (à finir avec lui pour qu'elle compte).
export function nationLanceeAvecLui(c: Collection): string | null {
  const p = c.personnage;
  const e = etapeArene(c);
  return p?.carriere?.propre && e.nation && p.carriere.nation === e.nation.id && e.rang > 0 ? e.nation.id : null;
}

// ---------- Carrière du Personnage (1er/12/2026, demande de Corentin) ----------
// Une 2e Carrière, jouable seulement avec la carte Personnage, depuis « Mon lutteur » : les 12 nations
// dans un ordre fixe, une à la fois, 5 combats chacune (mêmes adversaires et niveaux que la Carrière
// classique). Une nation battue compte pour lui (exemplaires, buffs, quêtes). Une fois les 12 nations
// battues (sa « mini-saison »), toutes se rejouent librement (une médaille par victoire).
// Indépendante : ne compte ni pour la Carrière classique, ni pour la saison sportive, ni pour le
// classement. (Avant le 1er/12/2026, une nation comptait si ses 5 combats de la Carrière classique
// étaient gagnés avec lui : les nations déjà comptées restent acquises.)
export const ordreCarrierePerso = (): string[] => [...NATIONS].sort((a, b) => a.ordreArene - b.ordreArene).map((n) => n.id);
export const carrierePersoFinie = (c: Collection) => !!c.personnage && ordreCarrierePerso().every((n) => c.personnage!.cycleNations.includes(n));
// La prochaine nation de sa Carrière (null : les 12 sont battues).
export function prochaineNationPerso(c: Collection): string | null {
  const p = c.personnage;
  if (!personnageComplet(p)) return null;
  return ordreCarrierePerso().find((n) => !p.cycleNations.includes(n)) ?? null;
}
// Nations qu'il peut rejouer : toutes, une fois sa Carrière finie.
export function nationsARejouer(c: Collection): string[] {
  return personnageComplet(c.personnage) && carrierePersoFinie(c) ? ordreCarrierePerso() : [];
}

// Commence une nation : la prochaine de sa Carrière, ou (Carrière finie) n'importe laquelle.
export function commencerRejeu(c: Collection, nation: string): string | null {
  const p = c.personnage;
  if (!personnageComplet(p)) return 'Crée d\'abord ton lutteur.';
  if (nation !== prochaineNationPerso(c) && !nationsARejouer(c).includes(nation)) return 'Termine d\'abord les nations précédentes de sa Carrière.';
  p.rejeu = { nation, rang: 0 };
  return null;
}

// Le prochain adversaire du rejeu (le niveau de l'ordinateur suit celui de la Carrière).
export function adversaireRejeu(c: Collection): { id: string; niveau: Niveau; nation: string; rang: number } | null {
  const r = c.personnage?.rejeu;
  if (!r) return null;
  return { id: adversairesDe(r.nation)[r.rang], niveau: REGLES.arene.niveaux[r.rang] as Niveau, nation: r.nation, rang: r.rang };
}

// Victoire dans le rejeu : une médaille (pas de booster) ; au 5e combat, la nation compte pour lui.
export function victoireRejeu(c: Collection, hasard: Hasard): { boosters: Booster[]; finie: boolean; nation: ReturnType<typeof compterNation> } {
  void hasard;
  const p = c.personnage;
  const r = p?.rejeu;
  if (!p || !r) return { boosters: [], finie: false, nation: null };
  c.victoires++;
  const g = gagnerMedailles(c, REGLES.economie.medaillesParVictoire.arene);
  r.rang++;
  if (r.rang < PAR_NATION) return { boosters: joindreGains([], g), finie: false, nation: null };
  p.rejeu = null;
  if (!p.cycleNations.includes(r.nation)) p.cycleNations.push(r.nation); // nation du cycle en cours
  const n = compterNation(c, r.nation); // 1re fois seulement : exemplaires, buff, quêtes
  return { boosters: [...(n?.boosters ?? []), ...joindreGains([], g)], finie: true, nation: n };
}

// ---------- Mini-saison du Personnage (1er/12/2026, choix de Corentin) ----------
// Après les 12 nations du cycle : qualification aux Mondiaux, Mondiaux, qualification aux Jeux, Jeux.
// Tournois individuels avec lui seul, inscription gratuite. Les Jeux gagnés : le cycle recommence.
export const ETAPES_MINI = P.miniSaison;
export const CADRE_OLYMPIQUE = 'jeux:or';
// L'étape de la mini-saison à jouer (null : les 12 nations du cycle ne sont pas encore battues).
export const etapeMiniSaison = (c: Collection): number | null => (personnageComplet(c.personnage) && carrierePersoFinie(c) ? c.personnage.mini : null);

// Tournoi de l'étape en cours (null si la mini-saison n'est pas ouverte).
export function creerMiniSaison(c: Collection, graine: number): Individuel | null {
  const i = etapeMiniSaison(c);
  if (i === null) return null;
  const e = ETAPES_MINI[i];
  return creerIndividuel(ID_PERSONNAGE, e.participants, graine, { minimum: e.participants, maximum: e.participants, nom: e.nom, niveaux: e.niveau, perso: i });
}

// Fin d'un tournoi de la mini-saison : étape réussie (place assez bonne) → récompense et étape suivante ;
// après les Jeux, nouveau cycle (Carrière du Personnage depuis la 1re nation).
export function noterMiniSaison(c: Collection, etape: number, place: number, hasard: Hasard): { reussie: boolean; boosters: Booster[]; finCycle: boolean; cadre: boolean } {
  const p = c.personnage;
  const rien = { reussie: false, boosters: [], finCycle: false, cadre: false };
  if (!personnageComplet(p) || etapeMiniSaison(c) !== etape) return rien;
  const e = ETAPES_MINI[etape];
  if (place > e.placeMax) return rien;
  const boosters = donnerPerso(c, e.recompense, hasard);
  p.mini++;
  let finCycle = false, cadre = false;
  if (p.mini >= ETAPES_MINI.length) {
    finCycle = true;
    p.cycle++;
    p.mini = 0;
    p.cycleNations = [];
    p.rejeu = null;
    if (!c.classement.cadres.includes(CADRE_OLYMPIQUE)) { c.classement.cadres.push(CADRE_OLYMPIQUE); cadre = true; }
  }
  return { reussie: true, boosters: cadre ? joindreObjets(boosters, [objetCadre('Champion olympique')]) : boosters, finCycle, cadre };
}

// Score du classement « Progression personnage » : cycles terminés, puis nations du cycle (0 à 12),
// puis étapes de la mini-saison réussies (0 à 3).
export const scorePerso = (c: Collection) => {
  const p = c.personnage;
  if (!personnageComplet(p)) return 0;
  return p.cycle * 20 + p.cycleNations.length + (carrierePersoFinie(c) ? p.mini : 0);
};
// Affichage (1er/12/2026, demande de Corentin) : « Nation 7/12 » tant que la mini-saison du cycle n'est
// pas débloquée, puis l'étape (« Qualif. Mondiaux »…) ; à partir du 2e cycle, un badge « 🥇×n » (Jeux gagnés).
export function textePerso(score: number): string {
  const jeux = Math.floor(score / 20), reste = score % 20;
  const n = NATIONS.length;
  return `${reste < n ? `Nation ${reste}/${n}` : ETAPES_MINI[reste - n]?.court ?? 'Jeux'}${jeux ? ` · 🥇×${jeux}` : ''}`;
}

// ---------- Fusion : une nouvelle action au choix à chaque niveau gagné ----------
// (parmi les 15 actions ordinaires : jamais une action de Champion du Monde)

// Actions débloquées par fusion qui restent à choisir (0 si rien à faire).
export function actionsAChoisir(c: Collection): number {
  const p = c.personnage;
  if (!personnageComplet(p)) return 0;
  return Math.max(0, gradeDe(c, ID_PERSONNAGE) - 1 - p.deblocages.length);
}

export function choisirDeblocage(c: Collection, action: IdAction): string | null {
  const p = c.personnage;
  if (!personnageComplet(p)) return 'Crée d\'abord ton lutteur.';
  if (!actionsAChoisir(c)) return 'Aucune nouvelle action à choisir : fusionne d\'abord ton lutteur.';
  if (!(action in ACTIONS) || p.actions.includes(action) || p.deblocages.includes(action)) return 'Choisis une action que ton lutteur n\'a pas encore.';
  if (!deblocagesPossibles(p).includes(action)) return 'Les actions de Champion du Monde sont réservées aux Champions du Monde.';
  p.deblocages = [...p.deblocages, action];
  enregistrerPersonnage(p, c.coach);
  return null;
}
