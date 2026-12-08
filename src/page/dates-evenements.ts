// Dates de fin des événements à dates fixes (Corentin, 08/12/2026 : « pour tous les événements je peux modifier la date
// de fin »). Firestore reglages/evenements = { noel: 'AAAA-MM-JJ' | '', nemea: 'AAAA-MM-JJ' | '' } : le DERNIER jour de
// l'événement choisi par l'administrateur depuis le tableau de bord ('' : la date prévue dans config.ts). Lu par tous
// (sans connexion) ; la dernière valeur lue est gardée sur l'appareil, pour le jeu hors ligne.
// La date choisie remplace `fin` dans EVENEMENT_NOEL / EVENEMENT_NEMEA : tous les écrans et règles qui lisent `fin`
// la suivent (prolonger ou terminer plus tôt). Beach (sans date de fin) garde son propre réglage : beach-en-ligne.ts.
// Règle Firestore : seul l'administrateur écrit reglages/evenements, seulement ces champs (vides ou AAAA-MM-JJ).

import { EVENEMENT_NEMEA, EVENEMENT_NOEL } from '../moteur';
import { FIREBASE, connexion } from './firebase';

export type IdEvenementDate = 'noel' | 'nemea';
const EVENEMENTS: Record<IdEvenementDate, { debut: string; fin: string }> = { noel: EVENEMENT_NOEL, nemea: EVENEMENT_NEMEA };
// Les dates prévues (config.ts), gardées avant tout changement.
export const FIN_PREVUE: Record<IdEvenementDate, string> = { noel: EVENEMENT_NOEL.fin, nemea: EVENEMENT_NEMEA.fin };
export const NOM_EVENEMENT: Record<IdEvenementDate, string> = { noel: 'Noël', nemea: 'Nemea' };
export const IDS_EVENEMENTS_DATES = Object.keys(EVENEMENTS) as IdEvenementDate[];

const DOC = `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/reglages/evenements`;
const CLE = 'wbc-fins-evenements';
export const jourValide = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);

// Applique les dernières dates choisies (absente ou invalide : la date prévue). Renvoie les dates en vigueur.
export function appliquerFins(fins: Partial<Record<IdEvenementDate, unknown>>): Record<IdEvenementDate, string> {
  for (const id of IDS_EVENEMENTS_DATES) {
    const f = fins[id];
    EVENEMENTS[id].fin = jourValide(f) && f >= EVENEMENTS[id].debut ? f : FIN_PREVUE[id];
  }
  return finsActuelles();
}
export const finsActuelles = (): Record<IdEvenementDate, string> => ({ noel: EVENEMENT_NOEL.fin, nemea: EVENEMENT_NEMEA.fin });
// Date choisie par l'administrateur (null : la date prévue).
export const finChoisie = (id: IdEvenementDate) => (EVENEMENTS[id].fin === FIN_PREVUE[id] ? null : EVENEMENTS[id].fin);

let lues: Partial<Record<IdEvenementDate, string>> = {};

// Au lancement : la valeur gardée sur l'appareil tout de suite, puis celle du serveur.
export function chargerFinsEvenements(): Promise<Record<IdEvenementDate, string>> {
  try { lues = JSON.parse(localStorage.getItem(CLE) ?? '{}') ?? {}; appliquerFins(lues); } catch { /* stockage indisponible */ }
  return fetch(DOC).then(async (r) => {
    if (!r.ok) return finsActuelles();
    const d = (await r.json()) as { fields?: Partial<Record<IdEvenementDate, { stringValue?: string }>> };
    const fins: Partial<Record<IdEvenementDate, string>> = {};
    for (const id of IDS_EVENEMENTS_DATES) { const v = d.fields?.[id]?.stringValue; if (jourValide(v)) fins[id] = v; }
    garder(fins);
    return finsActuelles();
  }).catch(() => finsActuelles());
}

function garder(fins: Partial<Record<IdEvenementDate, string>>) {
  lues = fins;
  appliquerFins(fins);
  try { localStorage.setItem(CLE, JSON.stringify(fins)); } catch { /* stockage indisponible */ }
}

// Administrateur : change le dernier jour d'un événement (null : revenir à la date prévue).
export async function changerFinEvenement(id: IdEvenementDate, dernierJour: string | null): Promise<void> {
  if (dernierJour !== null && (!jourValide(dernierJour) || dernierJour < EVENEMENTS[id].debut)) throw new Error(`Date invalide : choisis un jour à partir du ${EVENEMENTS[id].debut}.`);
  const fins: Partial<Record<IdEvenementDate, string>> = { ...lues };
  if (dernierJour) fins[id] = dernierJour; else delete fins[id];
  const s = await connexion();
  const fields = Object.fromEntries(IDS_EVENEMENTS_DATES.map((k) => [k, { stringValue: fins[k] ?? '' }]));
  const r = await fetch(DOC, { method: 'PATCH', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify({ fields }) });
  if (!r.ok) throw new Error(`Changement refusé (${r.status}) : la règle Firestore « reglages/evenements » n'est peut-être pas encore en ligne (après la publication du soir).`);
  garder(fins);
}
