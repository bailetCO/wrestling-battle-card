// Demandes de cartes au pôle et échange de Champion du Monde (étape 5, choix de Corentin du 04/12/2026), sans
// affichage : utilisé par le jeu ET par le serveur (functions/src/clans.ts), pour que les deux disent la même chose.
//
//   • Chaque membre du pôle peut demander UNE carte par jour dans le chat. La rareté permise dépend du jour
//     (heure de Paris) : lundi, mardi, jeudi, vendredi commune ou rare ; mercredi jusqu'à épique ; samedi et
//     dimanche jusqu'à légendaire. Jamais un Champion du Monde, jamais la carte Personnage. Toutes les séries
//     (base, Noël, classique) sont permises. Nombre d'exemplaires demandés : selon la rareté (DONS_POLE.quantite).
//   • Les autres membres donnent un de leurs doubles (« Donner ») : la carte arrive chez le demandeur, et JARVIS
//     verse des pièces au donneur (DONS_POLE.pieces), 10 dons par jour au plus.
//   • Un Champion du Monde ne s'échange que contre un autre Champion du Monde, et chacun paie 500 pièces.

import { CARTES_CLASSIQUE, CARTES_NOEL, CHAMPIONS, DONS_POLE, LUTTEURS, PRIX_ECHANGE_CHAMPION, type DefLutteur } from '../moteur';

export const FUSEAU_DONS = 'Europe/Paris';

// Jour à Paris : la date (« 2026-12-04 ») et le jour de la semaine (0 = dimanche … 6 = samedi).
export function jourDons(ms: number): { jour: string; semaine: number } {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: FUSEAU_DONS, year: 'numeric', month: 'numeric', day: 'numeric' })
    .formatToParts(new Date(ms)).filter((x) => x.type !== 'literal').map((x) => [x.type, Number(x.value)]));
  const d = new Date(Date.UTC(p.year, p.month - 1, p.day));
  return { jour: d.toISOString().slice(0, 10), semaine: d.getUTCDay() };
}

// Raretés qu'on peut demander ce jour-là.
export const raretesDuJour = (ms: number): string[] => DONS_POLE.raretesParJour[jourDons(ms).semaine] ?? [];

// Cartes qu'on peut demander ou donner au pôle (sans Champion du Monde ni Personnage).
const SERIES: DefLutteur[] = [...LUTTEURS, ...CARTES_NOEL, ...CARTES_CLASSIQUE];
export const carteDemandable = (id: unknown): DefLutteur | null => {
  if (typeof id !== 'string') return null;
  const l = SERIES.find((x) => x.id === id);
  return l && l.rarete !== 'champion' ? l : null;
};

// Une demande en cours, telle que gardée dans le message du chat.
export interface DemandeCarte { carte: string; rarete: string; voulu: number; recus: number; fin: number; donneurs?: string[] }

// Vérifie une demande : la carte et le jour. Renvoie la demande à écrire, ou la raison du refus.
export function nouvelleDemande(carte: unknown, ms: number): DemandeCarte | string {
  const l = carteDemandable(carte);
  if (!l) return 'Cette carte ne peut pas être demandée (jamais un Champion du Monde ni ta carte Personnage).';
  if (!raretesDuJour(ms).includes(l.rarete)) return `Aujourd'hui, on peut demander : ${texteRaretes(raretesDuJour(ms))}.`;
  return { carte: l.id, rarete: l.rarete, voulu: DONS_POLE.quantite[l.rarete] ?? 1, recus: 0, fin: ms + DONS_POLE.heures * 3600_000 };
}

// Peut-on encore donner à cette demande ? null si oui, sinon la raison.
export function peutDonner(d: DemandeCarte, demandeur: string, donneur: string, ms: number, donsDuJour: number): string | null {
  if (demandeur === donneur) return 'Tu ne peux pas donner à ta propre demande.';
  if (d.recus >= d.voulu) return 'Cette demande est déjà complète.';
  if (ms >= d.fin) return 'Cette demande est terminée.';
  if (donsDuJour >= DONS_POLE.donsParJour) return `Tu as déjà fait ${DONS_POLE.donsParJour} dons aujourd'hui : reviens demain !`;
  return null;
}

export const piecesDuDon = (rarete: string) => DONS_POLE.pieces[rarete] ?? 0;

const NOMS: Record<string, string> = { commune: 'commune', rare: 'rare', epique: 'épique', legendaire: 'légendaire' };
export function texteRaretes(r: string[]): string {
  const n = r.map((x) => NOMS[x] ?? x);
  return n.length > 1 ? `${n.slice(0, -1).join(', ')} ou ${n[n.length - 1]}` : n[0] ?? 'rien';
}

// ---------- Échange de Champion du Monde ----------
// Les Champions qu'on peut mettre dans la salle de transfert (cartes fixes connues de tous les téléphones).
export const CHAMPIONS_ECHANGEABLES: DefLutteur[] = [...CHAMPIONS, ...CARTES_NOEL.filter((l) => l.rarete === 'champion')];
export const estChampionEchangeable = (id: string) => CHAMPIONS_ECHANGEABLES.some((l) => l.id === id);

// Un échange proposé : null s'il est permis, sinon la raison. Un Champion ne part que contre un Champion.
export function echangePermis(donne: string, recoit: string): string | null {
  const a = estChampionEchangeable(donne), b = estChampionEchangeable(recoit);
  if (a !== b) return 'Un Champion du Monde s\'échange seulement contre un autre Champion du Monde.';
  return null;
}
// Prix de l'échange pour chacun des deux joueurs.
export const prixEchange = (donne: string, recoit: string) => (estChampionEchangeable(donne) && estChampionEchangeable(recoit) ? PRIX_ECHANGE_CHAMPION : 0);
