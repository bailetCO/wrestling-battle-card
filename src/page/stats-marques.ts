// Marques partenaires (15/12/2026) : mention « Publicité » et compteur des stands. Sans affichage du jeu (les textes
// HTML sont de petites étiquettes) ; envoi des fiches : ecrans/stats.ts ; lecture : tableau de bord.
// Trois fiches de parcours anonymes, envoyées seulement avec l'accord « marques » du joueur (15 ans ou plus) :
// - « marque_stand » : « nemea|monde » ou « nemea|boutique » = stand ouvert (une visite toutes les 5 minutes au plus) ;
// - « marque_achat » : identifiant de l'objet acheté au stand ;
// - « marque_combat » : « nemea|2 » = combat fini avec une carte qui porte 2 objets de la marque.
import { EMPLACEMENTS, marqueObjet, type ObjetsCarte } from '../moteur';

export type MarquePartenaire = 'nemea' | 'yalouz';
export const MARQUES_PARTENAIRES: Record<MarquePartenaire, string> = { nemea: 'Nemea', yalouz: 'Yalouz' };
export const EVENEMENTS_MARQUES = ['marque_stand', 'marque_achat', 'marque_combat'] as const;

// ---------- Mention « Publicité » ----------

export const textePub = (m: MarquePartenaire) => `Publicité · ${MARQUES_PARTENAIRES[m]}`;
export const mentionPub = (m: MarquePartenaire) => `<span class="mention-pub">${textePub(m)}</span>`;

// La marque d'un personnage ou d'un comptoir du monde (« evenement-yalouz », « evenement-stand-nemea », « montagne-yanis »).
const PERSONNES: Record<string, MarquePartenaire> = { nemea: 'nemea', marwan: 'nemea', johnny: 'nemea', yalouz: 'yalouz', yanis: 'yalouz' };
export const marqueDuPerso = (id: string | undefined): MarquePartenaire | null =>
  (id && /^(evenement|montagne)-/.test(id) ? PERSONNES[id.split('-').pop()!] ?? null : null);
// La marque d'un stand ouvert (« nemea », « nemea-edition », « yalouz ») ou d'un présentoir (« stand-nemea »).
export const marqueDuStand = (id: string | undefined): MarquePartenaire | null => {
  const m = /^(?:stand-)?(nemea|yalouz)(?:-edition)?$/.exec(id ?? '');
  return m ? (m[1] as MarquePartenaire) : null;
};

// ---------- Compteur ----------

export const ECART_VISITE_MS = 5 * 60_000;
const dernieres = new Map<MarquePartenaire, number>();
// Vrai si cette ouverture du stand est une nouvelle visite : revenir au stand après un achat n'en est pas une.
export function nouvelleVisite(m: MarquePartenaire, maintenant: number): boolean {
  const avant = dernieres.get(m);
  if (avant !== undefined && maintenant - avant < ECART_VISITE_MS) return false;
  dernieres.set(m, maintenant);
  return true;
}

// Les marques portées par une carte : « nemea|2 ».
export function marquesPortees(ob: ObjetsCarte | null | undefined): string[] {
  if (!ob) return [];
  return (Object.keys(MARQUES_PARTENAIRES) as MarquePartenaire[]).flatMap((m) => {
    const n = EMPLACEMENTS.filter((e) => marqueObjet(ob[e]) === m).length;
    return n ? [`${m}|${n}`] : [];
  });
}

export interface BilanMarque {
  marque: MarquePartenaire;
  visites: number; visiteurs: number; // visiteurs : joueurs différents
  achats: number; acheteurs: number;
  combats: number; porteurs: number; // combats finis avec un objet de la marque, et joueurs différents
  objets: [string, number][]; // objets les plus achetés
  jours: [string, number][]; // visites par jour, du plus ancien au plus récent
}
export function analyserMarques(fiches: readonly { uid: string; jour: string; evenement: string; valeur: string }[]): BilanMarque[] {
  return (Object.keys(MARQUES_PARTENAIRES) as MarquePartenaire[]).map((marque) => {
    const visiteurs = new Set<string>(), acheteurs = new Set<string>(), porteurs = new Set<string>();
    const objets = new Map<string, number>(), jours = new Map<string, number>();
    let visites = 0, achats = 0, combats = 0;
    for (const f of fiches) {
      if (f.evenement === 'marque_achat') {
        if (marqueObjet(f.valeur) !== marque) continue;
        achats++; acheteurs.add(f.uid); objets.set(f.valeur, (objets.get(f.valeur) ?? 0) + 1);
      } else if (f.valeur.split('|')[0] !== marque) continue;
      else if (f.evenement === 'marque_stand') { visites++; visiteurs.add(f.uid); jours.set(f.jour, (jours.get(f.jour) ?? 0) + 1); }
      else if (f.evenement === 'marque_combat') { combats++; porteurs.add(f.uid); }
    }
    return { marque, visites, visiteurs: visiteurs.size, achats, acheteurs: acheteurs.size, combats, porteurs: porteurs.size,
      objets: [...objets].sort((a, b) => b[1] - a[1]), jours: [...jours].sort((a, b) => a[0].localeCompare(b[0])) };
  });
}
