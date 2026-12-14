// Les équipements du joueur (Corentin, 14/12/2026 ; plan : docs/monde-ouvert/plan-5-idees-iphone.md) : le parachute,
// et bientôt les véhicules du stand (étape 4). Règles sans affichage ; catalogue, quêtes et textes : REGLES.equipements.
// - Chaque équipement a ses allures (« skins ») ; certaines sont exclusives (seulement par leur quête annexe).
// - Une quête annexe donne une allure ; la première quête faite d'un type donne aussi l'équipement lui-même.
//   Parachute : Yalouz (Île Montagne, après la mission 5) donne la toile de Cocoach ; Darius (New York, au pied de
//   l'ascenseur du toit) donne la toile WBC. Dans un ordre ou dans l'autre, la première donne le parachute.
// - L'allure choisie est gardée par type ; une allure gagnée est mise d'office si rien n'était choisi.
// - La sauvegarde ne perd jamais ce qu'elle ne connaît pas (champs ajoutés par une version plus récente).
import { REGLES } from './config';

const E = REGLES.equipements;
export type TypeEquipement = 'parachute' | 'vehicule';
export type Equipement = (typeof E.objets)[number];
export type SkinEquipement = Equipement['skins'][number];
export type QueteEquipement = (typeof E.quetes)[number];

/** `possede` : les équipements ; `skins` : les allures gagnées ; `choisi` : l'allure en usage, par équipement ;
 *  `quetes` : les quêtes annexes faites. Les champs inconnus sont gardés tels quels. */
export interface EtatEquipements { possede: string[]; skins: string[]; choisi: Record<string, string>; quetes: string[];
  /** Les véhicules achetés au stand : ils roulent sur toutes les cartes (src/moteur/vehicules.ts). */ partout?: string[];
  /** Le véhicule choisi (rester appuyé sur le bouton Véhicule). */ vehicule?: string;
  [inconnu: string]: unknown }
export const equipementsVides = (): EtatEquipements => ({ possede: [], skins: [], choisi: {}, quetes: [] });

export const equipement = (id: string): Equipement | undefined => E.objets.find((o) => o.id === id);
export const skinDe = (id: string): SkinEquipement | undefined => E.objets.flatMap((o) => o.skins).find((s) => s.id === id);
/** L'équipement d'une allure. */
export const equipementDuSkin = (skin: string): Equipement | undefined => E.objets.find((o) => o.skins.some((s) => s.id === skin));
export const queteEquipement = (id: string): QueteEquipement | undefined => E.quetes.find((q) => q.id === id);

const liste = (x: unknown, connus: (s: string) => boolean): string[] => (Array.isArray(x) ? [...new Set(x.filter((v): v is string => typeof v === 'string' && connus(v)))] : []);

/** Lecture d'une sauvegarde : ce qui est reconnu est vérifié ; le reste (une version plus récente) est gardé. */
export function lireEquipements(x: unknown): EtatEquipements | undefined {
  if (!x || typeof x !== 'object') return undefined;
  const o = x as Record<string, unknown>;
  const e: EtatEquipements = { ...o, possede: liste(o.possede, (v) => !!equipement(v)), skins: liste(o.skins, (v) => !!skinDe(v)), choisi: {}, quetes: liste(o.quetes, (v) => !!queteEquipement(v)) };
  if (o.partout !== undefined) e.partout = liste(o.partout, (v) => equipement(v)?.type === 'vehicule');
  if (o.vehicule !== undefined) { if (typeof o.vehicule === 'string' && equipement(o.vehicule)?.type === 'vehicule') e.vehicule = o.vehicule; else delete e.vehicule; }
  if (o.choisi && typeof o.choisi === 'object') {
    for (const [k, v] of Object.entries(o.choisi as Record<string, unknown>)) {
      if (typeof v === 'string' && e.skins.includes(v) && equipementDuSkin(v)?.id === k) e.choisi[k] = v;
      else if (!equipement(k) && typeof v === 'string') e.choisi[k] = v; // un équipement d'une version plus récente
    }
  }
  return e;
}

export const possede = (e: EtatEquipements | undefined, id: string): boolean => !!e?.possede.includes(id);
/** L'allure en usage d'un équipement (celle choisie, sinon la première gagnée), ou null s'il n'en a aucune. */
export function skinChoisi(e: EtatEquipements | undefined, id: string): SkinEquipement | null {
  const o = equipement(id);
  if (!o || !e) return null;
  const choisi = e.choisi[id];
  return o.skins.find((s) => s.id === choisi && e.skins.includes(s.id)) ?? o.skins.find((s) => e.skins.includes(s.id)) ?? null;
}

/** Les quêtes annexes qu'un personnage peut donner maintenant (`mission` : la mission de Saint-Barth en cours). */
export function queteDisponible(e: EtatEquipements | undefined, perso: string, mission: number): QueteEquipement | null {
  return E.quetes.find((q) => q.perso === perso && mission > q.apresMission && !e?.quetes.includes(q.id)) ?? null;
}
/** Toutes les quêtes annexes disponibles (pour la liste des quêtes secondaires). */
export const quetesDisponibles = (e: EtatEquipements | undefined, mission: number): QueteEquipement[] =>
  E.quetes.filter((q) => mission > q.apresMission && !e?.quetes.includes(q.id));

/** La quête est faite : son allure est gagnée (et mise si rien n'était choisi) ; l'équipement est reçu s'il manquait.
 *  `nouveau` : l'équipement vient d'être reçu (sinon seule l'allure s'ajoute). Une quête déjà faite ne donne rien. */
export function finirQuete(e0: EtatEquipements | undefined, id: string): { etat: EtatEquipements; nouveau: boolean; skin: SkinEquipement | null } {
  const e = e0 ?? equipementsVides(), q = queteEquipement(id);
  if (!q || e.quetes.includes(id)) return { etat: e, nouveau: false, skin: null };
  const nouveau = !e.possede.includes(q.donne);
  const etat: EtatEquipements = {
    ...e,
    quetes: [...e.quetes, id],
    possede: nouveau ? [...e.possede, q.donne] : e.possede,
    skins: e.skins.includes(q.skin) ? e.skins : [...e.skins, q.skin],
    choisi: e.choisi[q.donne] ? e.choisi : { ...e.choisi, [q.donne]: q.skin },
  };
  return { etat, nouveau, skin: skinDe(q.skin) ?? null };
}

/** Choisir une allure gagnée (sinon rien ne change). */
export function choisirSkin(e: EtatEquipements | undefined, skin: string): EtatEquipements | undefined {
  const o = equipementDuSkin(skin);
  if (!e || !o || !e.skins.includes(skin)) return e;
  return { ...e, choisi: { ...e.choisi, [o.id]: skin } };
}

/** Les autres allures gagnées d'un équipement (à proposer chez celui qui les a données). */
export const autresSkins = (e: EtatEquipements | undefined, id: string): SkinEquipement[] => {
  const o = equipement(id), en = skinChoisi(e, id);
  return o && e ? o.skins.filter((s) => e.skins.includes(s.id) && s.id !== en?.id) : [];
};
