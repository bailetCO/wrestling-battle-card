// « Mes signalements » (page Support, 02/12/2026) : le joueur relit les signalements qu'il a envoyés, leur
// statut et la note de suivi (écrite par JARVIS ou Corentin). Règle Firestore : chacun ne lit que les siens
// (champ uid posé par le serveur). Les captures et l'e-mail ne sont pas redemandés.

import { FIREBASE, connexion } from './firebase';
import type { StatutSignalement } from '../../functions/src/signalements-regles';

const RACINE = `projects/${FIREBASE.projectId}/databases/(default)/documents`;
const CHAMPS = ['theme', 'texte', 'statut', 'note', 'envoye', 'uid'];

export interface MonSignalement { id: string; theme: string; texte: string; statut: StatutSignalement; note: string; envoye: number }

type Champs = Record<string, { stringValue?: string; timestampValue?: string }>;

export function lireMonSignalement(nom: string, f: Champs): MonSignalement | null {
  const statut = f.statut?.stringValue as StatutSignalement | undefined;
  if (!statut || !['nouveau', 'en-cours', 'traite'].includes(statut)) return null;
  return {
    id: nom.split('/').pop() ?? '', theme: f.theme?.stringValue ?? '', texte: f.texte?.stringValue ?? '', statut,
    note: f.note?.stringValue ?? '', envoye: Date.parse(f.envoye?.timestampValue ?? '') || 0,
  };
}

// Les 20 derniers signalements du joueur, les plus récents d'abord.
export async function lireMesSignalements(): Promise<MonSignalement[]> {
  const s = await connexion();
  const r = await fetch(`https://firestore.googleapis.com/v1/${RACINE}:runQuery`, {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${s.jeton}` },
    body: JSON.stringify({ structuredQuery: {
      select: { fields: CHAMPS.map((fieldPath) => ({ fieldPath })) },
      from: [{ collectionId: 'signalements' }],
      where: { fieldFilter: { field: { fieldPath: 'uid' }, op: 'EQUAL', value: { stringValue: s.uid } } },
      limit: 20,
    } }),
  });
  if (!r.ok) throw new Error(`Lecture impossible (${r.status})`);
  const l = ((await r.json()) as { document?: { name: string; fields?: Champs } }[]).flatMap((x) => {
    const v = x.document ? lireMonSignalement(x.document.name, x.document.fields ?? {}) : null;
    return v ? [v] : [];
  });
  return l.sort((a, b) => b.envoye - a.envoye);
}
