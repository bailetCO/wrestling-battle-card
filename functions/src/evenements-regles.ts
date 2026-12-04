// Événements cadeau (01/12/2026, demande de Corentin) : pendant une durée choisie (24 h par défaut), tout
// joueur connecté à son compte qui ouvre le jeu reçoit un cadeau, une seule fois. Règles sans dépendance :
// utilisées par le serveur (functions/src/evenements.ts) et par le jeu (affichage, tests).
//
// Un événement est rangé dans Firestore evenements/<id>, écrit seulement par le serveur et lisible par tous
// (pour la bannière de l'accueil) : { cadeau, titre, quantite, carte, debut, fin, arrete }.
// Le cadeau passe par le portefeuille (crédit « evt-<id> ») : le même identifiant ne peut pas être ajouté
// deux fois, donc un joueur ne reçoit jamais deux fois le même événement.

import type { DemandeCredit } from './regles.js';

export type IdCadeau =
  | 'booster-classique' | 'booster-rare' | 'booster-epique'
  | 'buff-1' | 'buff-2' | 'buff-5'
  | 'carte-legendaire' | 'carte-champion'
  | 'pieces' | 'pass' | 'pack-mystere'
  | 'style-noel' | 'carte-noel' | 'booster-noel'; // série Noël (02/12/2026)

// Nom affiché et quantité par défaut (pièces, jours de pass) de chaque cadeau. L'image de la bannière est
// public/ui/evenements/evenement-<id>.webp (créées le 30/11/2026, même style que les publications).
export const CADEAUX: Record<IdCadeau, { nom: string; quantite?: { defaut: number; max: number; unite: string } }> = {
  'booster-classique': { nom: 'Un booster classique' },
  'booster-rare': { nom: 'Un booster rare' },
  'booster-epique': { nom: 'Un booster épique' },
  'buff-1': { nom: 'Un buff +1 %' },
  'buff-2': { nom: 'Un buff +2 %' },
  'buff-5': { nom: 'Un buff +5 %' },
  'carte-legendaire': { nom: 'Une carte légendaire' },
  'carte-champion': { nom: 'Une carte Champion du Monde' },
  pieces: { nom: 'Des pièces', quantite: { defaut: 500, max: 100_000, unite: 'pièces' } },
  pass: { nom: 'Des jours de Pass Lutteur', quantite: { defaut: 3, max: 31, unite: 'jours de pass' } },
  'pack-mystere': { nom: 'Le pack mystère (booster épique, buff +5 % et une carte spéciale)' },
  // Série Noël (02/12/2026, choix de Corentin) : style à poser sur une carte au choix, carte de la série
  // Noël (si possible une nouvelle), et le booster de Noël du 24 décembre (3 cartes Noël).
  'style-noel': { nom: 'Un style Noël à poser' },
  'carte-noel': { nom: 'Une carte de la série Noël' },
  'booster-noel': { nom: 'Le booster de Noël (3 cartes Noël)' },
};
export const ID_CADEAUX = Object.keys(CADEAUX) as IdCadeau[];
export const estCadeau = (x: unknown): x is IdCadeau => typeof x === 'string' && x in CADEAUX;

export const LIMITES_EVENEMENT = { titre: 60, heuresDefaut: 24, heuresMax: 168 } as const;

export interface Evenement { id: string; cadeau: IdCadeau; titre: string; quantite: number; carte: string; debut: string; fin: string; arrete: boolean }
export interface DemandeEvenement { cadeau: IdCadeau; titre: string; quantite: number; carte: string; heures: number }

const ID_CARTE = /^[a-z0-9][a-z0-9-]{0,59}$/;

// Vérifie une demande de l'écran administrateur : renvoie la demande propre ou un message d'erreur.
export function validerEvenement(d: unknown): DemandeEvenement | string {
  if (!d || typeof d !== 'object') return 'Demande vide.';
  const o = d as Record<string, unknown>;
  if (!estCadeau(o.cadeau)) return 'Choisis un cadeau.';
  const cadeau = o.cadeau;
  const titre = typeof o.titre === 'string' ? o.titre.trim().slice(0, LIMITES_EVENEMENT.titre) : '';
  if (!titre) return 'Indique un titre (les joueurs le voient sur la bannière).';
  const heures = o.heures === undefined || o.heures === '' ? LIMITES_EVENEMENT.heuresDefaut : Number(o.heures);
  if (!Number.isInteger(heures) || heures < 1 || heures > LIMITES_EVENEMENT.heuresMax) return `Durée : un nombre d'heures entier entre 1 et ${LIMITES_EVENEMENT.heuresMax}.`;
  const q = CADEAUX[cadeau].quantite;
  let quantite = 1;
  if (q) {
    quantite = o.quantite === undefined || o.quantite === '' ? q.defaut : Number(o.quantite);
    if (!Number.isInteger(quantite) || quantite < 1 || quantite > q.max) return `Quantité : un nombre entier entre 1 et ${q.max} ${q.unite}.`;
  }
  let carte = '';
  if (cadeau === 'pack-mystere') {
    carte = typeof o.carte === 'string' ? o.carte.trim() : '';
    if (!ID_CARTE.test(carte)) return 'Choisis la carte spéciale du pack mystère.';
  }
  return { cadeau, titre, quantite, carte, heures };
}

// L'événement créé à partir d'une demande valide : il commence tout de suite.
export function nouvelEvenement(d: DemandeEvenement, id: string, maintenant: Date): Evenement {
  return { id, cadeau: d.cadeau, titre: d.titre, quantite: d.quantite, carte: d.carte, debut: maintenant.toISOString(), fin: new Date(maintenant.getTime() + d.heures * 3_600_000).toISOString(), arrete: false };
}

export const evenementActif = (e: Pick<Evenement, 'debut' | 'fin' | 'arrete'>, maintenant: Date) =>
  !e.arrete && new Date(e.debut) <= maintenant && maintenant < new Date(e.fin);

// Identifiant du crédit d'un événement : le même pour tous les passages du joueur (une seule fois).
export const idCreditEvenement = (idEvenement: string) => `evt-${idEvenement}`;

// Ce que l'événement crédite au portefeuille du joueur.
export function creditEvenement(e: Pick<Evenement, 'cadeau' | 'titre' | 'quantite' | 'carte'>): DemandeCredit {
  const base: DemandeCredit = { pieces: 0, passJours: 0, motif: `Événement : ${e.titre}`.slice(0, 100), cadeau: e.cadeau };
  switch (e.cadeau) {
    case 'booster-classique': return { ...base, classiques: 1 };
    case 'booster-rare': return { ...base, rares: 1 };
    case 'booster-epique': return { ...base, epiques: 1 };
    case 'buff-1': return { ...base, buffs: { 1: 1 } };
    case 'buff-2': return { ...base, buffs: { 2: 1 } };
    case 'buff-5': return { ...base, buffs: { 5: 1 } };
    case 'carte-legendaire': return { ...base, legendaires: 1 };
    case 'carte-champion': return { ...base, champions: 1 };
    case 'pieces': return { ...base, pieces: e.quantite };
    case 'pass': return { ...base, passJours: e.quantite };
    case 'pack-mystere': return { ...base, epiques: 1, buffs: { 5: 1 }, cartes: [e.carte] };
    case 'style-noel': return { ...base, stylesNoel: 1 };
    case 'carte-noel': return { ...base, cartesNoel: 1 };
    case 'booster-noel': return { ...base, cartesNoel: 3 };
  }
}

// Temps restant affiché sur la bannière : « 23 h 12 », « 45 min », « moins d'une minute ».
export function tempsRestant(fin: string, maintenant: Date): string {
  const ms = new Date(fin).getTime() - maintenant.getTime();
  if (!(ms > 0)) return 'terminé';
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 1) return 'moins d\'une minute';
  const h = Math.floor(minutes / 60), m = minutes % 60;
  if (h >= 48) return `${Math.floor(h / 24)} jours`;
  return h ? `${h} h ${String(m).padStart(2, '0')}` : `${m} min`;
}

// « 500 pièces offertes », « Un booster épique offert »…
export function libelleCadeau(e: Pick<Evenement, 'cadeau' | 'quantite'>): string {
  if (e.cadeau === 'pieces') return `${e.quantite} pièces offertes`;
  if (e.cadeau === 'pass') return `${e.quantite} jour${e.quantite > 1 ? 's' : ''} de Pass offert${e.quantite > 1 ? 's' : ''}`;
  if (e.cadeau === 'pack-mystere') return 'Le pack mystère offert';
  if (e.cadeau === 'booster-noel') return 'Le booster de Noël offert';
  const nom = CADEAUX[e.cadeau].nom;
  return `${nom} offert${nom.startsWith('Une') ? 'e' : ''}`;
}


// ---------- Calendrier de l'Avent (0.63.0, 01/12/2026, choix de Corentin) ----------
// Un événement cadeau par jour du 1er au 24 décembre, synchronisé avec la publication du jour sur les
// réseaux : il s'ouvre tout seul à HEURE_AVENT (heure de Paris) et dure 24 h. Les jours spéciaux (5, 12,
// 19 et 24) ont plusieurs cadeaux : un événement par cadeau. Pièces : 250 les jours « pièces », 500 le 24,
// et 100 pièces en plus sur 10 jours (les 1 000 pièces retirées des jours à 500, réparties ; Corentin).
// Rien à lancer à la main : le serveur (reclamer) et le jeu (bannière) connaissent ce calendrier. Pour en
// arrêter un, l'administrateur touche « Arrêter » (une fiche evenements/<id> arrêtée le remplace).

export const ANNEE_AVENT = 2026;
export const HEURE_AVENT = 6; // heure de Paris (1 h à Saint-Barthélemy)
export const JOURS_SPECIAUX_AVENT = [5, 12, 19, 24] as const;
export const CARTE_PACK_AVENT = 'cocoach'; // carte spéciale du pack mystère du 24 décembre

type CadeauAvent = { cadeau: IdCadeau; quantite?: number; carte?: string };
const P = (quantite: number): CadeauAvent => ({ cadeau: 'pieces', quantite });
const C = (cadeau: IdCadeau): CadeauAvent => ({ cadeau });

export const CALENDRIER_AVENT: Record<number, CadeauAvent[]> = {
  1: [C('booster-classique'), P(100)],
  2: [P(250)],
  3: [C('booster-rare'), P(100)],
  4: [C('booster-classique')],
  5: [C('booster-epique'), C('buff-2'), P(250)],
  6: [C('buff-1'), P(100)],
  7: [C('booster-classique')],
  8: [C('booster-rare'), P(100)],
  9: [C('buff-1')],
  10: [C('buff-2'), P(100)],
  11: [P(250)],
  12: [C('booster-epique'), C('buff-5'), C('carte-legendaire')],
  13: [C('booster-rare'), P(100)],
  14: [C('booster-classique')],
  15: [C('booster-rare'), P(100)],
  16: [C('buff-2')],
  17: [{ cadeau: 'pass', quantite: 3 }, P(100)],
  18: [C('booster-classique')],
  19: [C('booster-epique'), C('carte-legendaire'), { cadeau: 'pass', quantite: 3 }],
  20: [P(250)],
  21: [C('buff-5'), P(100)],
  22: [C('booster-rare')],
  23: [C('booster-epique'), P(100)],
  24: [{ cadeau: 'pack-mystere', carte: CARTE_PACK_AVENT }, C('carte-champion'), P(500), C('booster-noel')], // booster de Noël : 02/12/2026
};

// Date ISO d'une heure de Paris (le décalage avec UTC est calculé pour ce jour-là).
export function heureDeParis(annee: number, mois: number, jour: number, heure: number): string {
  const approx = new Date(Date.UTC(annee, mois - 1, jour, heure));
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
    .formatToParts(approx).filter((x) => x.type !== 'literal').map((x) => [x.type, Number(x.value)]));
  const ecart = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - approx.getTime();
  return new Date(approx.getTime() - ecart).toISOString();
}

// Les événements du calendrier de l'Avent (identifiants avent-AAAA-12-JJ-n, fixes : un joueur ne reçoit
// chaque cadeau qu'une fois).
export function evenementsAvent(annee = ANNEE_AVENT): Evenement[] {
  return Object.entries(CALENDRIER_AVENT).flatMap(([j, cadeaux]) => {
    const jour = Number(j);
    const debut = heureDeParis(annee, 12, jour, HEURE_AVENT);
    const fin = new Date(new Date(debut).getTime() + 24 * 3_600_000).toISOString();
    const special = (JOURS_SPECIAUX_AVENT as readonly number[]).includes(jour);
    return cadeaux.map((x, i) => ({
      id: `avent-${annee}-12-${String(jour).padStart(2, '0')}-${i + 1}`,
      cadeau: x.cadeau, quantite: x.quantite ?? 1, carte: x.carte ?? '', debut, fin, arrete: false,
      titre: `${special ? 'Jour spécial' : 'Avent'} · ${jour} décembre`,
    }));
  });
}

// Événements de la base (admin) + calendrier : une fiche de la base au même identifiant remplace celle du
// calendrier (sert à arrêter un jour de l'Avent).
export function fusionnerEvenements(base: Evenement[], programmes: Evenement[] = evenementsAvent()): Evenement[] {
  const ids = new Set(base.map((e) => e.id));
  return [...base, ...programmes.filter((e) => !ids.has(e.id))];
}

// ---------- Bilan des cadeaux récupérés (03/12/2026, demande de Corentin) ----------
// Tableau de bord de l'administrateur : pour chaque événement commencé, combien de joueurs ont reçu son cadeau
// (crédit evt-<id> dans leur portefeuille), et leurs pseudos. Seuls les joueurs connectés à un compte pendant
// l'événement le reçoivent : ceux qui n'ont pas ouvert le jeu pendant ce temps n'ont rien.

export interface LigneBilan { id: string; titre: string; cadeau: string; debut: string; fin: string; arrete: boolean; enCours: boolean; nb: number; pseudos: string[] }

// Pour chaque événement : les joueurs (identifiants) qui ont son crédit dans leur portefeuille.
export function joueursParEvenement(portefeuilles: { uid: string; credits: string[] }[]): Map<string, string[]> {
  const m = new Map<string, string[]>();
  for (const p of portefeuilles) {
    for (const id of new Set(p.credits)) {
      if (!id.startsWith('evt-')) continue;
      const e = id.slice(4);
      m.set(e, [...(m.get(e) ?? []), p.uid]);
    }
  }
  return m;
}

// Les événements déjà commencés, le plus récent en haut, avec le nombre et les pseudos (ordre alphabétique ;
// « (sans pseudo) » si le joueur n'a pas de fiche de compte).
export function bilanEvenements(evenements: Evenement[], parEvenement: Map<string, string[]>, pseudos: Map<string, string>, maintenant: Date): LigneBilan[] {
  return evenements
    .filter((e) => new Date(e.debut) <= maintenant)
    .sort((a, b) => b.debut.localeCompare(a.debut) || a.titre.localeCompare(b.titre))
    .map((e) => {
      const uids = parEvenement.get(e.id) ?? [];
      const noms = uids.map((u) => pseudos.get(u) || '(sans pseudo)').sort((a, b) => a.localeCompare(b, 'fr'));
      return { id: e.id, titre: e.titre, cadeau: libelleCadeau(e), debut: e.debut, fin: e.fin, arrete: e.arrete, enCours: evenementActif(e, maintenant), nb: uids.length, pseudos: noms };
    });
}

// ---------- Cadeau offert à un joueur par l'administrateur (fiche du joueur, Corentin, 04/12/2026) ----------
// N'importe quel cadeau d'événement (même liste, mêmes quantités), avec un motif que le joueur voit. Passe par
// le portefeuille comme les événements (crédit à identifiant unique, appliqué une fois par le jeu).
export function demandeOffre(d: unknown): DemandeCredit | string {
  if (!d || typeof d !== 'object') return 'Demande vide.';
  const o = d as Record<string, unknown>;
  const motif = typeof o.motif === 'string' ? o.motif.trim().slice(0, 100) : '';
  if (!motif) return 'Indique un motif (le joueur le voit), par exemple « Cadeau de Cocoach ».';
  const e = validerEvenement({ cadeau: o.cadeau, titre: motif.slice(0, LIMITES_EVENEMENT.titre), quantite: o.quantite, carte: o.carte });
  if (typeof e === 'string') return e;
  return { ...creditEvenement(e), motif };
}
