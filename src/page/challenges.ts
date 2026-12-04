// Challenge ton Créateur (28/11/2026), sans affichage. Chaque créateur débloqué par son code a la même
// série de 4 défis (REGLES.challenges.defis), à relever dans l'ordre contre sa carte Champion du Monde
// (combat classique en 3 périodes, en jouant soi-même). Le 1er défi donne sa carte (la 1re fois).
// Le 1er du mois, tout repart de zéro ; les points du mois (division Challenge) attendent leur
// récompense de fin de mois (seuils de points, Top 10 et badge « Challenger »).
// Cocoach est le premier créateur : code COCOACH, intégré au jeu (pas de fiche Firebase), avec une
// carte « créateur » à part de sa carte secrète des Jeux.

import { noterSemaine } from './semaine';
import { maintenant as heureJeu } from './heure'; // 0.70.2, T8
import { CHAMPIONS, NIVEAUX, REGLES, type Hasard } from '../moteur';
import { joindreGains, joindreObjets, nbExemplaires, objetCadre, ouvrirBooster, type Booster, type Collection } from './collection';
import { enregistrerCreateur, type Createur } from './createurs';

const C = REGLES.challenges;
export const DEFIS = C.defis;
export const COCOACH_CREATEUR: Createur = { code: 'COCOACH', nom: 'Cocoach', nation: 'europe', image: '' };
export const cadreCreateur = (code: string) => `createur:${code}`;
export const CADRE_CHASSEUR = 'chasseur:createurs';

export interface EtatChallenges {
  mois: string; // « 2026-12 »
  faits: Record<string, number>; // code → nombre de défis relevés ce mois-ci (dans l'ordre)
  points: number; // points du mois (division Challenge)
  derniere: number; // heure (ms) du dernier défi relevé (anti-triche)
  enAttente: { mois: string; points: number }[]; // mois terminés pas encore récompensés
  badge: string; // dernier mois où le joueur était dans le Top 10 (badge « Challenger »)
  tous?: string; // dernier mois où tous les défis de tous les créateurs ont été relevés (récompense donnée)
}
export const challengesVides = (): EtatChallenges => ({ mois: '', faits: {}, points: 0, derniere: 0, enAttente: [], badge: '' });

// Nouveau mois : les défis repartent de zéro ; un mois avec des points attend sa récompense.
export function majChallenges(c: Collection, mois: string) {
  const k = c.challenges;
  if (k.mois === mois) return;
  if (k.mois && k.points > 0 && !k.enAttente.some((e) => e.mois === k.mois)) k.enAttente.push({ mois: k.mois, points: k.points });
  k.mois = mois;
  k.faits = {};
  k.points = 0;
}

// Entrer un code : le créateur est débloqué, avec un booster épique. null : code déjà entré.
export function debloquerCreateur(c: Collection, cr: Createur, hasard: Hasard): Booster[] | null {
  if (c.createurs.some((x) => x.code === cr.code)) return null;
  enregistrerCreateur(cr);
  c.createurs.push(cr);
  c.createurSoutenu = cr.code;
  return Array.from({ length: C.boostersEpiquesCode }, () => ouvrirBooster(c, hasard, 'epique'));
}

// Le prochain défi à relever avec ce créateur ce mois-ci (0 à 3), ou null s'ils sont tous relevés.
export function prochainDefi(c: Collection, code: string, mois: string): number | null {
  majChallenges(c, mois);
  const n = c.challenges.faits[code] ?? 0;
  return n < DEFIS.length ? n : null;
}

export interface ResultatDefi { gagne: boolean; tombe: boolean; periodesPerdues: number; niveauCarte: string }

// Le combat remplit-il les conditions du défi ?
export function defiReussi(i: number, r: ResultatDefi): boolean {
  const d = DEFIS[i];
  if (!d || !r.gagne) return false;
  if (d.tombe && !r.tombe) return false;
  if (d.sansPeriodePerdue && r.periodesPerdues > 0) return false;
  if (d.carteMax && NIVEAUX.indexOf(r.niveauCarte as never) > NIVEAUX.indexOf(d.carteMax)) return false;
  return true;
}

// Défi relevé : récompenses, points du mois et (défi 4, la 1re fois) le cadre « Créateur ».
// null : pas le bon défi, conditions non remplies, ou trop rapproché du précédent.
export function releverDefi(c: Collection, code: string, i: number, r: ResultatDefi, mois: string, hasard: Hasard, maintenant = heureJeu()): { boosters: Booster[]; points: number; cadre: boolean; carte: boolean } | null {
  const cr = c.createurs.find((x) => x.code === code);
  if (!cr || prochainDefi(c, code, mois) !== i || !defiReussi(i, r)) return null;
  if (maintenant - c.challenges.derniere < C.secondesParDefi * 1000) return null;
  const d = DEFIS[i];
  const k = c.challenges;
  k.faits[code] = i + 1;
  k.points += d.points;
  k.derniere = maintenant;
  noterSemaine(c, 'challenge', d.points, maintenant); // classement de la semaine
  const def = enregistrerCreateur(cr);
  const carte = nbExemplaires(c, def.id) === 0;
  c.exemplaires[def.id] = nbExemplaires(c, def.id) + d.exemplaires;
  const boosters: Booster[] = [{ type: 'recompense', cartes: Array<string>(d.exemplaires).fill(def.id), nouvelles: carte ? [def.id] : [] }];
  for (let n = 0; n < d.boosters; n++) boosters.push(ouvrirBooster(c, hasard, 'classique'));
  for (let n = 0; n < d.rares; n++) boosters.push(ouvrirBooster(c, hasard, 'rare'));
  for (let n = 0; n < d.epiques; n++) boosters.push(ouvrirBooster(c, hasard, 'epique'));
  const cadre = i === DEFIS.length - 1 && !c.classement.cadres.includes(cadreCreateur(code));
  if (cadre) c.classement.cadres.push(cadreCreateur(code));
  return { boosters: cadre ? joindreObjets(boosters, [objetCadre('Créateur')]) : boosters, points: d.points, cadre, carte };
}

// Premier défi d'un créateur réussi = sa carte, toujours (Corentin, 02/12/2026). Rattrapage : un joueur qui a
// réussi au moins un défi d'un créateur (ce mois-ci, ou tous ses défis un mois : son cadre) sans avoir sa
// carte la reçoit dans sa boîte à récompenses. Renvoie un booster par carte rattrapée.
export function rattraperCartesCreateurs(c: Collection): { nom: string; booster: Booster }[] {
  const out: { nom: string; booster: Booster }[] = [];
  for (const cr of c.createurs) {
    const fait = (c.challenges.faits[cr.code] ?? 0) >= 1 || c.classement.cadres.includes(cadreCreateur(cr.code));
    if (!fait) continue;
    const def = enregistrerCreateur(cr);
    if (nbExemplaires(c, def.id) > 0) continue;
    c.exemplaires[def.id] = 1;
    out.push({ nom: cr.nom, booster: { type: 'recompense', cartes: [def.id], nouvelles: [def.id] } });
  }
  return out;
}

// Créateurs débloqués parmi ceux qui existent (noms publics), pour le compteur « x / n ».
export const createursDebloques = (c: Collection, existants: string[]) => existants.filter((code) => c.createurs.some((x) => x.code === code)).length;

// Tous les défis de tous les créateurs existants relevés ce mois-ci : la récompense du mois (une fois par
// mois). null si ce n'est pas (encore) le cas ou si elle est déjà donnée.
export function recompenseTousLesCreateurs(c: Collection, existants: string[], mois: string, hasard: Hasard): { boosters: Booster[]; cadre: boolean } | null {
  majChallenges(c, mois);
  const k = c.challenges;
  if (!existants.length || k.tous === mois) return null;
  if (!existants.every((code) => c.createurs.some((x) => x.code === code) && (k.faits[code] ?? 0) >= DEFIS.length)) return null;
  k.tous = mois;
  const T = C.tousLesCreateurs;
  const champions = Array.from({ length: T.champions }, () => CHAMPIONS[Math.floor(hasard() * CHAMPIONS.length)].id);
  const nouvelles = [...new Set(champions.filter((id) => !(c.exemplaires[id] > 0)))];
  for (const id of champions) c.exemplaires[id] = (c.exemplaires[id] ?? 0) + 1;
  const boosters: Booster[] = [{ type: 'recompense', cartes: champions, nouvelles }, ...Array.from({ length: T.epiques }, () => ouvrirBooster(c, hasard, 'epique'))];
  const cadre = !c.classement.cadres.includes(CADRE_CHASSEUR);
  if (cadre) c.classement.cadres.push(CADRE_CHASSEUR);
  return { boosters: cadre ? joindreObjets(boosters, [objetCadre('Chasseur de créateurs')]) : boosters, cadre };
}

// Fin d'un mois : récompense selon les points, plus le Top 10 (badge « Challenger »).
export function cloturerChallenges(c: Collection, mois: string, top: boolean, hasard: Hasard): { titre: string; boosters: Booster[] } | null {
  const i = c.challenges.enAttente.findIndex((e) => e.mois === mois);
  if (i < 0) return null;
  const { points } = c.challenges.enAttente.splice(i, 1)[0];
  const F = C.finDeMois;
  const rares = F.seuils.filter((s) => points >= s.points).reduce((n, s) => n + s.rares, 0);
  const epiques = F.seuils.filter((s) => points >= s.points).reduce((n, s) => n + s.epiques, 0) + (top ? F.top.epiques : 0);
  if (top) c.challenges.badge = mois;
  const boosters = [
    ...Array.from({ length: rares }, () => ouvrirBooster(c, hasard, 'rare')),
    ...Array.from({ length: epiques }, () => ouvrirBooster(c, hasard, 'epique')),
  ];
  const objets = top ? [{ icone: 'badge-challenger', titre: 'Badge Challenger', texte: 'Top 10 des Challenges : à côté de ton pseudo' }] : [];
  return { titre: `Challenges du mois : ${points} point${points > 1 ? 's' : ''}${top ? ' · Top 10, badge Challenger' : ''}`, boosters: joindreObjets(joindreGains(boosters, { medailles: 0, dollars: 0 }), objets) };
}

