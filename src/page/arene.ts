// Arène par nation, sans affichage : ordre des nations, adversaires, progression et récompenses.

import { LUTTEURS, NATIONS, REGLES, type DefNation, type Hasard, type Niveau } from '../moteur';
import { boosterCarriere, gagnerMedailles, joindreGains, joindreObjets, ouvrirBooster, type Booster, type Collection } from './collection';

const A = REGLES.arene;
export const PAR_NATION = A.niveaux.length;

const ordreOrigine = (): DefNation[] => [...NATIONS].sort((a, b) => a.ordreArene - b.ordreArene);
// Ordre des nations de la carrière en cours : remélangé à chaque nouvelle carrière (28/11/2026) ;
// la 1re carrière garde l'ordre d'origine.
export function nationsArene(c?: Collection): DefNation[] {
  const base = ordreOrigine();
  if (!c?.ordreCarriere.length) return base;
  const rang = (n: DefNation) => { const i = c.ordreCarriere.indexOf(n.id); return i < 0 ? 999 + n.ordreArene : i; };
  return base.sort((a, b) => rang(a) - rang(b));
}

// Nouvelle carrière (à chaque nouvelle saison sportive) : on repart de la 1re nation, dans un ordre
// remélangé. Les cartes et le renforcement des adversaires sont gardés.
export function nouvelleCarriere(c: Collection, hasard: Hasard) {
  const ids = ordreOrigine().map((n) => n.id);
  for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(hasard() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  c.ordreCarriere = ids;
  c.arene = 0;
}

// Les 5 adversaires d'une nation, du plus abordable au boss : la commune la plus faible, la commune
// la plus forte, la meilleure rare, la meilleure épique, puis la légendaire. (Dans config.ts, les
// lutteurs de chaque nation sont rangés par rareté, du plus fort au plus faible.)
export function adversairesDe(nation: string): string[] {
  const de = (r: string) => LUTTEURS.filter((l) => l.nation === nation && l.rarete === r);
  const communes = de('commune');
  return [communes[communes.length - 1], communes[0], de('rare')[0], de('epique')[0], de('legendaire')[0]]
    .filter(Boolean).map((l) => l.id);
}

export interface EtapeArene {
  nation: DefNation | null; // null : arène terminée
  rang: number; // 0 à 4 dans la nation
  adversaire: string | null;
  niveau: Niveau;
  nationsBattues: DefNation[];
}

export function etapeArene(c: Collection): EtapeArene {
  const ordre = nationsArene(c);
  const i = Math.floor(c.arene / PAR_NATION);
  const rang = c.arene % PAR_NATION;
  const nation = ordre[i] ?? null;
  return {
    nation, rang,
    adversaire: nation ? adversairesDe(nation.id)[rang] : null,
    niveau: A.niveaux[rang] as Niveau,
    nationsBattues: ordre.slice(0, Math.min(i, ordre.length)),
  };
}

export const areneTerminee = (c: Collection) => c.arene >= nationsArene(c).length * PAR_NATION;

// La carte du boss : 1 chance sur 3. Rangée dans un booster « récompense » pour être révélée.
function tenterCarteBoss(c: Collection, nation: string, hasard: Hasard): Booster[] {
  if (hasard() >= A.chanceCarteBoss) return [];
  const boss = adversairesDe(nation)[PAR_NATION - 1];
  const nouvelle = (c.exemplaires[boss] ?? 0) === 0;
  c.exemplaires[boss] = (c.exemplaires[boss] ?? 0) + 1;
  return [{ type: 'recompense', cartes: [boss], nouvelles: nouvelle ? [boss] : [] }];
}

// Victoire contre l'adversaire en cours : +1 médaille ; on passe au suivant. Au 5e, la nation est
// battue : 2 ou 3 boosters, 3 médailles, et peut-être la carte du boss. `bonus` : boosters du
// bonus de tutoriel (0 sans bonus).
export function victoireArene(c: Collection, hasard: Hasard, bonus = 0): { boosters: Booster[]; nationBattue: DefNation | null; carteBoss: boolean } {
  const e = etapeArene(c);
  if (!e.nation) return { boosters: [], nationBattue: null, carteBoss: false };
  c.victoires++;
  c.arene++;
  let medailles = REGLES.economie.medaillesParVictoire.arene;
  const boosters: Booster[] = Array.from({ length: bonus }, () => ouvrirBooster(c, hasard));
  const jour = boosterCarriere(c, hasard); // 5 boosters du jour, puis des pièces (0.69.8)
  boosters.push(...jour.boosters);
  let carte: Booster[] = [];
  const battue = e.rang === PAR_NATION - 1;
  if (battue) {
    const [mini, maxi] = A.boostersParNation;
    const n = mini + Math.floor(hasard() * (maxi - mini + 1));
    for (let k = 0; k < n; k++) boosters.push(ouvrirBooster(c, hasard));
    boosters.push(ouvrirBooster(c, hasard, 'epique')); // nation battue : 1 booster épique en plus (28/11/2026)
    medailles += A.medaillesParNation;
    carte = tenterCarteBoss(c, e.nation.id, hasard);
    if (areneTerminee(c)) c.carrieres++; // dernière nation battue : carrière terminée
  }
  const g = gagnerMedailles(c, medailles);
  const plafond = `${REGLES.collection.boostersParJour.carriere} boosters du jour déjà gagnés en Carrière`;
  return { boosters: [...carte, ...joindreObjets(joindreGains(boosters, g), [], jour.dollars, plafond)], nationBattue: battue ? e.nation : null, carteBoss: carte.length > 0 };
}

// Revanche contre le boss d'une nation déjà battue : +1 médaille, et 1 chance sur 3 d'avoir sa carte.
export function victoireBossRejoue(c: Collection, nation: string, hasard: Hasard): { boosters: Booster[]; carteBoss: boolean } {
  c.victoires++;
  const carte = tenterCarteBoss(c, nation, hasard);
  const jour = boosterCarriere(c, hasard); // 5 boosters du jour, puis des pièces (0.69.8)
  const g = gagnerMedailles(c, REGLES.economie.medaillesParVictoire.arene);
  const plafond = `${REGLES.collection.boostersParJour.carriere} boosters du jour déjà gagnés en Carrière`;
  return { boosters: [...carte, ...joindreObjets(joindreGains(jour.boosters, g), [], jour.dollars, plafond)], carteBoss: carte.length > 0 };
}
