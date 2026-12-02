// Comptage des combats en ligne classés (tableau de bord, Corentin, 02/12/2026). Une fiche par combat dans
// Firestore combatsClasses/<id> : type « joueur » (adversaire trouvé : une seule fiche pour les deux joueurs,
// identifiant tiré du code de la salle) ou « ordinateur » (personne trouvé), heure de lancement, puis l'issue
// (« fin » : combat allé à son terme ; « abandon »). Lue seulement par l'administrateur. Un envoi raté ne
// gêne jamais le jeu.

import { FIREBASE, connexion } from './firebase';

const RACINE = `projects/${FIREBASE.projectId}/databases/(default)/documents`;
export type TypeClasse = 'joueur' | 'ordinateur';
export type IssueClasse = 'fin' | 'abandon';

export const idCombatJoueur = (code: string) => `j-${code.replace(/[^A-Za-z0-9]/g, '').slice(0, 20)}`;
export const idCombatOrdinateur = (uid: string, ms = Date.now()) => `o-${uid.replace(/[^A-Za-z0-9]/g, '').slice(0, 28)}-${ms}`;

async function ecrire(writes: unknown[]): Promise<void> {
  try {
    const s = await connexion();
    await fetch(`https://firestore.googleapis.com/v1/${RACINE}:commit`, {
      method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` }, body: JSON.stringify({ writes }),
    });
  } catch { /* pas de réseau : ce combat ne sera pas compté */ }
}

// Combat lancé. Pour un combat entre joueurs, le second joueur trouve la fiche déjà créée : refusé, rien ne change.
export function noterLancement(id: string, type: TypeClasse) {
  void ecrire([{ update: { name: `${RACINE}/combatsClasses/${id}`, fields: { type: { stringValue: type } } }, currentDocument: { exists: false },
    updateTransforms: [{ fieldPath: 'debut', setToServerValue: 'REQUEST_TIME' }] }]);
}

// Combat terminé (une seule fois : la première issue notée reste).
export function noterFin(id: string | null | undefined, issue: IssueClasse) {
  if (!id) return;
  void ecrire([{ update: { name: `${RACINE}/combatsClasses/${id}`, fields: { issue: { stringValue: issue } } }, updateMask: { fieldPaths: ['issue'] }, currentDocument: { exists: true },
    updateTransforms: [{ fieldPath: 'fin', setToServerValue: 'REQUEST_TIME' }] }]);
}

// ---------- Tableau de bord ----------

export interface ComptesClasses { lances: number; joueurs: number; ordinateur: number; termines: number; abandons: number }

async function compter(jeton: string, filtre?: unknown): Promise<number> {
  const r = await fetch(`https://firestore.googleapis.com/v1/${RACINE}:runAggregationQuery`, {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${jeton}` },
    body: JSON.stringify({ structuredAggregationQuery: { aggregations: [{ alias: 'n', count: {} }], structuredQuery: { from: [{ collectionId: 'combatsClasses' }], ...(filtre ? { where: filtre } : {}) } } }),
  });
  if (!r.ok) throw new Error(`Lecture impossible (${r.status})`);
  const rep = (await r.json()) as { result?: { aggregateFields?: { n?: { integerValue?: string } } } }[];
  return Number(rep[0]?.result?.aggregateFields?.n?.integerValue ?? 0);
}
const egal = (champ: string, valeur: string) => ({ fieldFilter: { field: { fieldPath: champ }, op: 'EQUAL', value: { stringValue: valeur } } });

export async function lireComptesClasses(): Promise<ComptesClasses> {
  const s = await connexion();
  const [lances, joueurs, fin, abandons] = await Promise.all([
    compter(s.jeton), compter(s.jeton, egal('type', 'joueur')), compter(s.jeton, egal('issue', 'fin')), compter(s.jeton, egal('issue', 'abandon')),
  ]);
  return { lances, joueurs, ordinateur: lances - joueurs, termines: fin + abandons, abandons };
}
